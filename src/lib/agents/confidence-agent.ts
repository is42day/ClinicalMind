// ─── Confidence Agent ──────────────────────────────────────────────────────────
// Evaluates the quality and completeness of the assembled evidence before
// synthesis. Produces a structured confidence score with labelled caveats.

import type { ConfidenceBreakdown, IntentCategory } from "../agent-types";
import type { DataAgentResult } from "./data-agent";
import type { DocAgentResult } from "./doc-agent";

// How many doc chunks we expect per intent for a "complete" answer
const EXPECTED_DOC_CHUNKS: Record<IntentCategory, number> = {
  enrollment: 1,
  "site-performance": 2,
  "adverse-events": 2,
  "protocol-deviations": 2,
  "regulatory-compliance": 3,
  "safety-monitoring": 2,
  general: 1,
};

export function confidenceAgent(
  intent: IntentCategory,
  dataResult: DataAgentResult | null,
  docResult: DocAgentResult | null
): ConfidenceBreakdown {
  const caveats: string[] = [];

  // ── Data completeness (0–1) ──────────────────────────────────────────────
  let dataCompleteness = 0;
  if (dataResult && dataResult.findings.length > 50) {
    dataCompleteness = Math.min(
      1,
      dataResult.sources.length > 0 ? 0.5 + dataResult.sources.length * 0.1 : 0.3
    );
  }
  if (!dataResult || dataResult.findings.length < 50) {
    caveats.push("Limited structured data was retrieved for this question.");
    dataCompleteness = 0.2;
  }

  // ── Source alignment (0–1) ───────────────────────────────────────────────
  let sourceAlignment = 0.5; // neutral baseline
  const expectedChunks = EXPECTED_DOC_CHUNKS[intent] ?? 1;
  const actualChunks = docResult?.chunks.length ?? 0;

  if (actualChunks >= expectedChunks) {
    sourceAlignment = 0.9;
  } else if (actualChunks > 0) {
    sourceAlignment = 0.5 + (actualChunks / expectedChunks) * 0.4;
  } else {
    sourceAlignment = 0.3;
    caveats.push("No supporting document sections were found; answer relies on structured data only.");
  }

  // Check if data + docs both have content → agreement signal
  if (dataResult && docResult && docResult.chunks.length > 0) {
    // Both sources present – high alignment
    sourceAlignment = Math.min(1, sourceAlignment + 0.1);
  }

  // ── Query specificity (0–1) ──────────────────────────────────────────────
  let querySpecificity = 0.7; // default: reasonable
  if (intent === "general") {
    querySpecificity = 0.4;
    caveats.push(
      "The question is broad. Narrowing to a specific site, time period, or metric will improve answer precision."
    );
  }
  if (intent === "regulatory-compliance" && !dataResult?.sources.length) {
    querySpecificity = 0.6;
    caveats.push(
      "Regulatory questions rely primarily on guidance documents; current data values were not applicable."
    );
  }

  // ── Intent-specific adjustments ──────────────────────────────────────────
  if (intent === "safety-monitoring") {
    caveats.push(
      "ILD/pneumonitis rate estimate uses a simplified denominator (assumes 1:1 randomisation). Formal analysis should use actual arm-level data."
    );
    querySpecificity = Math.min(querySpecificity, 0.75);
  }

  if (intent === "adverse-events") {
    caveats.push(
      "AE counts reflect recorded events in the POC dataset; actual trial EDC may contain additional events not yet reconciled."
    );
  }

  if (intent === "protocol-deviations") {
    const openDevsHint = dataResult?.findings.includes("Pending CAPA");
    if (openDevsHint) {
      caveats.push(
        "Several deviations are pending CAPA closure. Final compliance status may change as CAPAs are resolved."
      );
    }
  }

  // ── Overall score ─────────────────────────────────────────────────────────
  const overall =
    Math.round(
      (dataCompleteness * 0.4 + sourceAlignment * 0.35 + querySpecificity * 0.25) * 100
    ) / 100;

  const label: ConfidenceBreakdown["label"] =
    overall >= 0.75 ? "High" : overall >= 0.5 ? "Medium" : "Low";

  if (overall < 0.5) {
    caveats.push(
      "Overall confidence is low. Verify this answer against primary source data before acting on it."
    );
  }

  return {
    dataCompleteness: Math.round(dataCompleteness * 100) / 100,
    sourceAlignment: Math.round(sourceAlignment * 100) / 100,
    querySpecificity: Math.round(querySpecificity * 100) / 100,
    overall,
    label,
    caveats,
  };
}
