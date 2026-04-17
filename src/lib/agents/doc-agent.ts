// ─── Document Agent ────────────────────────────────────────────────────────────
// Retrieves relevant document chunks from the corpus using keyword search.
// Returns grounded text excerpts + citations.

import { searchDocuments, type DocumentChunk } from "../clinical-documents";
import type { DataSource, IntentCategory } from "../agent-types";

export interface DocAgentResult {
  findings: string;
  sources: DataSource[];
  chunks: DocumentChunk[];
}

// Intent-to-keyword mapping for targeted retrieval
const INTENT_KEYWORDS: Record<IntentCategory, string[]> = {
  enrollment: ["enrollment screening randomisation eligibility inclusion exclusion baseline"],
  "site-performance": ["site risk monitoring hold activation deviation GCP"],
  "adverse-events": ["adverse event SAE CTCAE severity reporting serious relatedness"],
  "protocol-deviations": [
    "protocol deviation minor major critical CAPA non-compliance reporting",
  ],
  "regulatory-compliance": [
    "FDA ICH GCP SUSAR IND expedited reporting compliance audit",
  ],
  "safety-monitoring": ["DSMB stopping rules interim analysis ILD pneumonitis safety"],
  general: ["trial protocol site enrollment safety"],
};

export function docAgent(
  question: string,
  intent: IntentCategory,
  keywords: string[]
): DocAgentResult {
  // Build a combined query from the original question + intent keywords
  const intentKws = INTENT_KEYWORDS[intent]?.join(" ") ?? "";
  const extraKws = keywords.join(" ");
  const combinedQuery = `${question} ${intentKws} ${extraKws}`.trim();

  const chunks = searchDocuments(combinedQuery, 4);

  if (chunks.length === 0) {
    return {
      findings: "No directly relevant document sections found for this query.",
      sources: [],
      chunks: [],
    };
  }

  const findings = chunks
    .map(
      (chunk, i) =>
        `[${i + 1}] ${chunk.source} — ${chunk.title}, §${chunk.section}\n` +
        `    "${chunk.content.slice(0, 300)}${chunk.content.length > 300 ? "…" : ""}"`
    )
    .join("\n\n");

  const sources: DataSource[] = chunks.map((chunk) => ({
    type: "document" as const,
    chunkId: chunk.chunkId,
    source: chunk.source,
    title: chunk.title,
    section: chunk.section,
    excerpt: chunk.content.slice(0, 200) + (chunk.content.length > 200 ? "…" : ""),
  }));

  return { findings, sources, chunks };
}
