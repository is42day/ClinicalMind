// ─── Query Orchestrator API Route ─────────────────────────────────────────────
// POST /api/query
// Orchestrates the five-agent pipeline and returns a fully-grounded response.
// When KILO_API_KEY is set, the Synthesis Agent uses the Kilo Gateway LLM.
// When absent, it falls back to the deterministic template compositor.

import { NextResponse } from "next/server";
import type { QueryRequest, QueryResponse, AgentStep } from "@/lib/agent-types";
import { routerAgent } from "@/lib/agents/router-agent";
import { dataAgent } from "@/lib/agents/data-agent";
import { docAgent } from "@/lib/agents/doc-agent";
import { confidenceAgent } from "@/lib/agents/confidence-agent";
import { synthesisAgent } from "@/lib/agents/synthesis-agent";

export async function POST(request: Request): Promise<NextResponse> {
  let body: QueryRequest;
  try {
    body = (await request.json()) as QueryRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { question } = body;
  if (!question || typeof question !== "string" || question.trim().length === 0) {
    return NextResponse.json({ error: "question is required" }, { status: 400 });
  }

  const steps: AgentStep[] = [];

  // ── Step 1: Router Agent ───────────────────────────────────────────────────
  const routerStart = Date.now();
  const routing = routerAgent(question);
  steps.push({
    agent: "router",
    label: "Intent Classification",
    input: question,
    output: `Intent: ${routing.intent} | Data tables: [${routing.dataTables.join(", ")}] | Needs docs: ${routing.needsDocs}`,
    durationMs: Date.now() - routerStart,
    status: "done",
  });

  // ── Step 2: Data Agent ─────────────────────────────────────────────────────
  const dataStart = Date.now();
  const dataResult = routing.needsData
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

  // ── Step 3: Document Agent ─────────────────────────────────────────────────
  const docStart = Date.now();
  const docResult = routing.needsDocs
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

  // ── Step 4: Confidence Agent ───────────────────────────────────────────────
  const confStart = Date.now();
  const confidence = confidenceAgent(routing.intent, dataResult, docResult);
  steps.push({
    agent: "confidence-agent",
    label: "Confidence Assessment",
    input: `Data sources: ${dataResult?.sources.length ?? 0} | Doc chunks: ${docResult?.chunks.length ?? 0}`,
    output: `Overall: ${confidence.label} (${Math.round(confidence.overall * 100)}%) | Data completeness: ${Math.round(confidence.dataCompleteness * 100)}% | Source alignment: ${Math.round(confidence.sourceAlignment * 100)}% | Caveats: ${confidence.caveats.length}`,
    durationMs: Date.now() - confStart,
    status: "done",
  });

  // ── Step 5: Synthesis Agent (async — may call Kilo Gateway) ───────────────
  const synthStart = Date.now();
  const synthesis = await synthesisAgent(
    question,
    routing.intent,
    dataResult,
    docResult,
    confidence
  );
  const { answer, suggestedFollowUps, usedLLM, model } = synthesis;
  steps.push({
    agent: "synthesis-agent",
    label: usedLLM
      ? `Answer Synthesis via Kilo Gateway (${model ?? "LLM"})`
      : "Answer Synthesis (deterministic fallback)",
    input: `Combining ${dataResult?.sources.length ?? 0} data sources + ${docResult?.chunks.length ?? 0} doc chunks`,
    output: `Answer generated (${answer.length} chars) with ${suggestedFollowUps.length} follow-up suggestions. LLM: ${usedLLM}`,
    durationMs: Date.now() - synthStart,
    status: "done",
  });

  // ── Assemble all sources ───────────────────────────────────────────────────
  const allSources = [
    ...(dataResult?.sources ?? []),
    ...(docResult?.sources ?? []),
  ];

  const response: QueryResponse = {
    answer,
    intent: routing.intent,
    confidence,
    sources: allSources,
    reasoning: steps,
    suggestedFollowUps,
    generatedAt: new Date().toISOString(),
    usedLLM,
    model,
  };

  return NextResponse.json(response);
}
