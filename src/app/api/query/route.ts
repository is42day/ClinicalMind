// ─── Query Orchestrator API Route ─────────────────────────────────────────────
// POST /api/query
// Orchestrates the five-agent pipeline and returns a fully-grounded response.
// When KILO_API_KEY is set, the Synthesis Agent uses the Kilo Gateway LLM.
// When absent, it falls back to the deterministic template compositor.
//
// Error handling:
// - Wraps each agent in try-catch to prevent pipeline cascade failures
// - Synthesis agent has a 30-second timeout to prevent hung requests
// - All errors are logged and included in the response reasoning

import { NextResponse } from "next/server";
import type { QueryRequest, QueryResponse, AgentStep } from "@/lib/agent-types";
import { routerAgent } from "@/lib/agents/router-agent";
import { dataAgent } from "@/lib/agents/data-agent";
import { docAgent } from "@/lib/agents/doc-agent";
import { confidenceAgent } from "@/lib/agents/confidence-agent";
import { synthesisAgent } from "@/lib/agents/synthesis-agent";

const SYNTHESIS_TIMEOUT_MS = 30_000; // 30 seconds for LLM calls

// Helper: timeout wrapper for async operations
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)
    ),
  ]);
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: QueryRequest;
  try {
    body = (await request.json()) as QueryRequest;
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Failed to parse request body";
    console.error("[API /query] JSON parsing error:", errorMsg);
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { question } = body;
  if (!question || typeof question !== "string" || question.trim().length === 0) {
    return NextResponse.json({ error: "question field is required and must be a non-empty string" }, { status: 400 });
  }

  const steps: AgentStep[] = [];

  // ── Step 1: Router Agent ───────────────────────────────────────────────────
  let routing;
  try {
    const routerStart = Date.now();
    routing = routerAgent(question);
    steps.push({
      agent: "router",
      label: "Intent Classification",
      input: question,
      output: `Intent: ${routing.intent} | Data tables: [${routing.dataTables.join(", ")}] | Needs docs: ${routing.needsDocs}`,
      durationMs: Date.now() - routerStart,
      status: "done",
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Unknown error in router agent";
    console.error("[API /query] Router agent error:", errorMsg, err);
    steps.push({
      agent: "router",
      label: "Intent Classification",
      input: question,
      output: `Error: ${errorMsg}`,
      durationMs: 0,
      status: "error",
    });
    return NextResponse.json(
      { error: "Intent classification failed. Please try rephrasing your question." },
      { status: 500 }
    );
  }

  // ── Step 2: Data Agent ─────────────────────────────────────────────────────
  let dataResult = null;
  try {
    const dataStart = Date.now();
    dataResult = routing.needsData
      ? dataAgent(routing.rephrased, routing.intent, routing.dataTables)
      : null;
    steps.push({
      agent: "data-agent",
      label: "Structured Data Retrieval",
      input: `Tables: [${routing.dataTables.join(", ")}] | Intent: ${routing.intent}`,
      output: dataResult
        ? `Retrieved ${dataResult.sources.length} data source(s). ${dataResult.findings.split("\n").length} findings.`
        : "Skipped (not needed for this intent).",
      durationMs: Date.now() - dataStart,
      status: "done",
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Unknown error in data agent";
    console.error("[API /query] Data agent error:", errorMsg, err);
    steps.push({
      agent: "data-agent",
      label: "Structured Data Retrieval",
      input: `Tables: [${routing.dataTables.join(", ")}]`,
      output: `Error: ${errorMsg} — proceeding without structured data`,
      durationMs: 0,
      status: "error",
    });
    dataResult = null; // Continue with null result
  }

  // ── Step 3: Document Agent ─────────────────────────────────────────────────
  let docResult = null;
  try {
    const docStart = Date.now();
    docResult = routing.needsDocs
      ? docAgent(routing.rephrased, routing.intent, routing.docKeywords)
      : null;
    steps.push({
      agent: "doc-agent",
      label: "Document Corpus Search",
      input: `Keywords: [${routing.docKeywords.join(", ")}] | Intent: ${routing.intent}`,
      output: docResult
        ? `Found ${docResult.chunks.length} relevant document section(s): ${docResult.chunks
            .map((c) => `${c.chunkId} (${c.source})`)
            .join(", ")}`
        : "Skipped (not needed for this intent).",
      durationMs: Date.now() - docStart,
      status: "done",
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Unknown error in doc agent";
    console.error("[API /query] Doc agent error:", errorMsg, err);
    steps.push({
      agent: "doc-agent",
      label: "Document Corpus Search",
      input: `Keywords: [${routing.docKeywords.join(", ")}]`,
      output: `Error: ${errorMsg} — proceeding without document sources`,
      durationMs: 0,
      status: "error",
    });
    docResult = null; // Continue with null result
  }

  // ── Step 4: Confidence Agent ───────────────────────────────────────────────
  let confidence;
  try {
    const confStart = Date.now();
    confidence = confidenceAgent(routing.intent, dataResult, docResult);
    steps.push({
      agent: "confidence-agent",
      label: "Confidence Assessment",
      input: `Data sources: ${dataResult?.sources.length ?? 0} | Doc chunks: ${docResult?.chunks.length ?? 0}`,
      output: `Overall: ${confidence.label} (${Math.round(confidence.overall * 100)}%) | Data completeness: ${Math.round(confidence.dataCompleteness * 100)}% | Source alignment: ${Math.round(confidence.sourceAlignment * 100)}% | Caveats: ${confidence.caveats.length}`,
      durationMs: Date.now() - confStart,
      status: "done",
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Unknown error in confidence agent";
    console.error("[API /query] Confidence agent error:", errorMsg, err);
    steps.push({
      agent: "confidence-agent",
      label: "Confidence Assessment",
      input: `Data sources: ${dataResult?.sources.length ?? 0} | Doc chunks: ${docResult?.chunks.length ?? 0}`,
      output: `Error: ${errorMsg} — using default low confidence`,
      durationMs: 0,
      status: "error",
    });
    confidence = {
      dataCompleteness: 0.2,
      sourceAlignment: 0.3,
      querySpecificity: 0.5,
      overall: 0.3,
      label: "Low" as const,
      caveats: ["Pipeline encountered errors during confidence assessment"],
    };
  }

  // ── Step 5: Synthesis Agent (async — may call Kilo Gateway) ───────────────
  let synthesis;
  try {
    const synthStart = Date.now();
    // Wrap synthesis in timeout to prevent hung requests
    synthesis = await withTimeout(
      synthesisAgent(question, routing.intent, dataResult, docResult, confidence),
      SYNTHESIS_TIMEOUT_MS,
      "Synthesis agent"
    );
    steps.push({
      agent: "synthesis-agent",
      label: synthesis.usedLLM
        ? `Answer Synthesis via Kilo Gateway (${synthesis.model ?? "LLM"})`
        : "Answer Synthesis (deterministic fallback)",
      input: `Combining ${dataResult?.sources.length ?? 0} data sources + ${docResult?.chunks.length ?? 0} doc chunks`,
      output: `Answer generated (${synthesis.answer.length} chars) with ${synthesis.suggestedFollowUps.length} follow-up suggestions. LLM: ${synthesis.usedLLM}`,
      durationMs: Date.now() - synthStart,
      status: "done",
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Unknown error in synthesis agent";
    console.error("[API /query] Synthesis agent error:", errorMsg, err);
    steps.push({
      agent: "synthesis-agent",
      label: "Answer Synthesis (ERROR — using fallback)",
      input: `Combining ${dataResult?.sources.length ?? 0} data sources + ${docResult?.chunks.length ?? 0} doc chunks`,
      output: `Error: ${errorMsg}`,
      durationMs: 0,
      status: "error",
    });
    // Fallback: generate a minimal answer from available sources
    synthesis = {
      answer:
        dataResult?.findings || docResult?.chunks[0]?.excerpt
          ? `Unable to synthesize a full answer due to a processing error (${errorMsg}). Here is the available information:\n\n${dataResult?.findings ?? ""}`
          : `I encountered an error while processing your question (${errorMsg}). Please try again or rephrase your question.`,
      suggestedFollowUps: [],
      usedLLM: false,
      model: undefined,
    };
  }

  // ── Assemble all sources ───────────────────────────────────────────────────
  const allSources = [
    ...(dataResult?.sources ?? []),
    ...(docResult?.sources ?? []),
  ];

  const response: QueryResponse = {
    answer: synthesis.answer,
    intent: routing.intent,
    confidence,
    sources: allSources,
    reasoning: steps,
    suggestedFollowUps: synthesis.suggestedFollowUps,
    generatedAt: new Date().toISOString(),
    usedLLM: synthesis.usedLLM ?? false,
    model: synthesis.model,
  };

  return NextResponse.json(response);
}
