// ─── Synthesis Agent ───────────────────────────────────────────────────────────
// Combines structured data findings + document excerpts into a coherent,
// evidence-grounded natural-language answer.
//
// Two modes:
//   LLM mode  — calls Kilo Gateway (anthropic/claude-sonnet-4.5 by default)
//               when KILO_API_KEY is set in the environment.
//   Fallback   — deterministic template compositor; no external calls, no cost.
//               Used automatically when KILO_API_KEY is absent.

import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import type { ConfidenceBreakdown, IntentCategory } from "../agent-types";
import type { DataAgentResult } from "./data-agent";
import type { DocAgentResult } from "./doc-agent";

export interface SynthesisResult {
  answer: string;
  suggestedFollowUps: string[];
  usedLLM: boolean;
  model?: string;
}

// ─── Follow-up suggestions (static per intent) ───────────────────────────────

const FOLLOW_UPS: Record<IntentCategory, string[]> = {
  enrollment: [
    "Which site has the highest screen failure rate?",
    "What is the enrollment status at the on-hold site (S004)?",
    "How many months remain to reach the enrollment target at current rate?",
  ],
  "site-performance": [
    "What is the risk level of S004 and why is it on hold?",
    "Which sites have outstanding EDC queries older than 30 days?",
    "Show me all protocol deviations at S006.",
  ],
  "adverse-events": [
    "Are the ILD/pneumonitis events at or below the DSMB stopping threshold?",
    "Which AEs required dose modifications in the XB-447 arm?",
    "What are the SAE reporting timelines required by the protocol?",
  ],
  "protocol-deviations": [
    "What is the CAPA status for the dosing error at S004?",
    "How many critical deviations have occurred in the last 6 months?",
    "What does the protocol say about eligibility deviation reporting?",
  ],
  "regulatory-compliance": [
    "What are the FDA's expedited SAE reporting timelines?",
    "Does ICH-GCP require risk-based monitoring?",
    "What constitutes a SUSAR under IND safety reporting rules?",
  ],
  "safety-monitoring": [
    "When is the next DSMB interim analysis scheduled?",
    "How many ILD events have occurred vs. the DSMB stopping threshold?",
    "What are the DSMB's safety stopping rules for this trial?",
  ],
  general: [
    "What is the current enrollment status of ONCO-301?",
    "Which site is performing best on enrollment?",
    "Are there any open critical protocol deviations?",
  ],
};

// ─── Evidence prompt builder ──────────────────────────────────────────────────

function buildEvidencePrompt(
  question: string,
  intent: IntentCategory,
  dataResult: DataAgentResult | null,
  docResult: DocAgentResult | null,
  confidence: ConfidenceBreakdown
): string {
  const sections: string[] = [];

  sections.push(
    `You are ClinicalMind, an expert clinical trial operations assistant for the ONCO-301 Phase III NSCLC trial.`
  );
  sections.push(
    `Answer ONLY using the evidence blocks below. Cite source IDs (e.g. [SITES], [DOC-P-006]) inline when you use them.`
  );
  sections.push(
    `Do NOT invent numbers, dates, subject IDs, or clinical details that are not present in the evidence.`
  );
  sections.push(
    `If the evidence is insufficient to answer the question, say so clearly and explain what data would be needed.`
  );
  sections.push(`Format your answer in clear sections using markdown. Be concise and precise.`);

  if (dataResult && dataResult.findings.length > 20) {
    sections.push(`\n=== STRUCTURED TRIAL DATA ===`);
    sections.push(dataResult.findings);
    sections.push(
      `Sources: ${dataResult.sources.map((s) => `[${s.table ?? "data"}]`).join(", ")}`
    );
  }

  if (docResult && docResult.chunks.length > 0) {
    sections.push(`\n=== PROTOCOL / REGULATORY DOCUMENT EXCERPTS ===`);
    for (const chunk of docResult.chunks) {
      sections.push(
        `[${chunk.chunkId}] ${chunk.source} — ${chunk.section}:\n"${chunk.content}"`
      );
    }
  }

  sections.push(`\n=== CONFIDENCE CONTEXT ===`);
  sections.push(
    `Overall confidence: ${confidence.label} (${Math.round(confidence.overall * 100)}%)`
  );
  if (confidence.caveats.length > 0) {
    sections.push(`Caveats: ${confidence.caveats.join(" | ")}`);
    sections.push(
      `Reflect any relevant caveats at the end of your answer under a "Caveats" heading.`
    );
  }

  sections.push(`\n=== QUESTION ===`);
  sections.push(question);

  return sections.join("\n");
}

// ─── LLM synthesis via Kilo Gateway ──────────────────────────────────────────

async function llmSynthesize(
  prompt: string
): Promise<{ text: string; model: string }> {
  const apiKey = process.env.KILO_API_KEY;
  const model = process.env.KILO_MODEL ?? "anthropic/claude-sonnet-4.5";

  if (!apiKey) throw new Error("KILO_API_KEY not set");

  const kilo = createOpenAI({
    baseURL: "https://api.kilo.ai/api/gateway",
    apiKey,
  });

  const { text } = await generateText({
    model: kilo.chat(model),
    prompt,
    temperature: 0,
    maxTokens: 1200,
  });

  return { text, model };
}

// ─── Deterministic fallback (no LLM) ─────────────────────────────────────────

function deterministicSynthesize(
  question: string,
  intent: IntentCategory,
  dataResult: DataAgentResult | null,
  docResult: DocAgentResult | null,
  confidence: ConfidenceBreakdown
): string {
  const parts: string[] = [];

  parts.push(buildDirectAnswer(intent, question));

  if (dataResult && dataResult.findings.length > 30) {
    parts.push("**From structured trial data:**");
    const bullets = dataResult.findings
      .split("\n")
      .filter((l) => l.trim().length > 0)
      .map((l) => (l.startsWith("  ") ? l : `- ${l}`));
    parts.push(bullets.join("\n"));
  }

  if (docResult && docResult.chunks.length > 0) {
    parts.push("**Relevant protocol / regulatory context:**");
    for (const chunk of docResult.chunks.slice(0, 3)) {
      parts.push(
        `> **${chunk.source} — ${chunk.section}**: "${chunk.content.slice(0, 280)}${chunk.content.length > 280 ? "…" : ""}"`
      );
    }
  }

  if (confidence.caveats.length > 0) {
    parts.push("**Caveats:**");
    parts.push(confidence.caveats.map((c) => `- ${c}`).join("\n"));
  }

  return parts.filter(Boolean).join("\n\n");
}

function buildDirectAnswer(intent: IntentCategory, question: string): string {
  const q = question.toLowerCase();
  switch (intent) {
    case "enrollment":
      return "**Enrollment Status — ONCO-301**\nHere is a summary of the current enrollment position, derived from the site enrollment table and monthly accrual timeline.";
    case "site-performance": {
      const siteRef = q.match(/s0*(\d+)/);
      if (siteRef) {
        const id = `S${siteRef[1].padStart(3, "0")}`;
        return `**Site Performance Report — ${id}**\nThe following data was retrieved from the site record for ${id}.`;
      }
      return "**Site Performance Overview**\nBelow is a cross-site summary drawn from the site master table, ranked by key performance indicators.";
    }
    case "adverse-events":
      return "**Adverse Event Summary — ONCO-301**\nThe following reflects all recorded adverse events in the trial database, with particular attention to serious events and DSMB-relevant safety signals.";
    case "protocol-deviations":
      return "**Protocol Deviation Summary**\nThe following findings are based on the protocol deviation log. Open and Pending-CAPA items are highlighted.";
    case "regulatory-compliance":
      return "**Regulatory & GCP Compliance Guidance**\nThe following answer is grounded in relevant sections of the FDA guidance, ICH E6(R2), and the trial protocol.";
    case "safety-monitoring":
      return "**Safety Monitoring / DSMB Overview**\nThe following summarises safety signals relevant to the Data Safety Monitoring Board, cross-referenced with the DSMB Charter stopping rules.";
    default:
      return "**Trial Overview — ONCO-301**\nHere is a general summary of the trial status based on available structured data.";
  }
}

// ─── Public entry point ───────────────────────────────────────────────────────

export async function synthesisAgent(
  question: string,
  intent: IntentCategory,
  dataResult: DataAgentResult | null,
  docResult: DocAgentResult | null,
  confidence: ConfidenceBreakdown
): Promise<SynthesisResult> {
  const followUps = FOLLOW_UPS[intent] ?? FOLLOW_UPS.general;
  const hasKey = Boolean(process.env.KILO_API_KEY);

  if (hasKey) {
    try {
      const prompt = buildEvidencePrompt(
        question,
        intent,
        dataResult,
        docResult,
        confidence
      );
      const { text, model } = await llmSynthesize(prompt);
      return { answer: text, suggestedFollowUps: followUps, usedLLM: true, model };
    } catch (err) {
      // Log the error server-side and fall through to deterministic fallback
      console.error("[synthesis-agent] LLM call failed, using deterministic fallback:", err);
      // Re-throw so the API route can reflect the error in the reasoning trace
      // instead of silently returning a deterministic response labelled as LLM
      throw err;
    }
  }

  // Deterministic fallback
  const answer = deterministicSynthesize(
    question,
    intent,
    dataResult,
    docResult,
    confidence
  );
  return { answer, suggestedFollowUps: followUps, usedLLM: false };
}
