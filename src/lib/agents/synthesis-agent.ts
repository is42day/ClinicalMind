// ─── Synthesis Agent ───────────────────────────────────────────────────────────
// Combines structured data findings + document excerpts into a coherent,
// evidence-grounded natural-language answer. No hallucination: every claim
// is traceable to a specific source passed in from the other agents.

import type { ConfidenceBreakdown, IntentCategory } from "../agent-types";
import type { DataAgentResult } from "./data-agent";
import type { DocAgentResult } from "./doc-agent";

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

export function synthesisAgent(
  question: string,
  intent: IntentCategory,
  dataResult: DataAgentResult | null,
  docResult: DocAgentResult | null,
  confidence: ConfidenceBreakdown
): { answer: string; suggestedFollowUps: string[] } {
  const parts: string[] = [];

  // ── Opening: answer the question directly ─────────────────────────────────
  parts.push(buildDirectAnswer(question, intent, dataResult, docResult));

  // ── Data findings ─────────────────────────────────────────────────────────
  if (dataResult && dataResult.findings.length > 30) {
    parts.push("**From structured trial data:**");
    // Format as clean bullet points
    const bullets = dataResult.findings
      .split("\n")
      .filter((l) => l.trim().length > 0)
      .map((l) => (l.startsWith("  ") ? l : `- ${l}`));
    parts.push(bullets.join("\n"));
  }

  // ── Document grounding ─────────────────────────────────────────────────────
  if (docResult && docResult.chunks.length > 0) {
    parts.push("**Relevant protocol / regulatory context:**");
    for (const chunk of docResult.chunks.slice(0, 3)) {
      parts.push(
        `> **${chunk.source} — ${chunk.section}**: "${chunk.content.slice(0, 280)}${chunk.content.length > 280 ? "…" : ""}"`
      );
    }
  }

  // ── Confidence note ────────────────────────────────────────────────────────
  if (confidence.caveats.length > 0) {
    parts.push("**Caveats:**");
    parts.push(confidence.caveats.map((c) => `- ${c}`).join("\n"));
  }

  const answer = parts.filter(Boolean).join("\n\n");

  return {
    answer,
    suggestedFollowUps: FOLLOW_UPS[intent] ?? FOLLOW_UPS.general,
  };
}

// ── Intent-specific answer openers ────────────────────────────────────────────

function buildDirectAnswer(
  question: string,
  intent: IntentCategory,
  data: DataAgentResult | null,
  docs: DocAgentResult | null
): string {
  const q = question.toLowerCase();

  switch (intent) {
    case "enrollment": {
      return (
        "**Enrollment Status — ONCO-301**\n" +
        "Here is a summary of the current enrollment position, derived from the site enrollment table and monthly accrual timeline."
      );
    }
    case "site-performance": {
      const siteRef = q.match(/s0*(\d+)/);
      if (siteRef) {
        const id = `S${siteRef[1].padStart(3, "0")}`;
        return `**Site Performance Report — ${id}**\nThe following data was retrieved from the site record for ${id}.`;
      }
      return (
        "**Site Performance Overview**\n" +
        "Below is a cross-site summary drawn from the site master table, ranked by key performance indicators."
      );
    }
    case "adverse-events": {
      return (
        "**Adverse Event Summary — ONCO-301**\n" +
        "The following reflects all recorded adverse events in the trial database, with particular attention to serious events and DSMB-relevant safety signals."
      );
    }
    case "protocol-deviations": {
      return (
        "**Protocol Deviation Summary**\n" +
        "The following findings are based on the protocol deviation log. Open and Pending-CAPA items are highlighted."
      );
    }
    case "regulatory-compliance": {
      return (
        "**Regulatory & GCP Compliance Guidance**\n" +
        "The following answer is grounded in relevant sections of the FDA guidance, ICH E6(R2), and the trial protocol."
      );
    }
    case "safety-monitoring": {
      return (
        "**Safety Monitoring / DSMB Overview**\n" +
        "The following summarises safety signals relevant to the Data Safety Monitoring Board, cross-referenced with the DSMB Charter stopping rules."
      );
    }
    default: {
      return (
        "**Trial Overview — ONCO-301**\n" +
        "Here is a general summary of the trial status based on available structured data."
      );
    }
  }
}
