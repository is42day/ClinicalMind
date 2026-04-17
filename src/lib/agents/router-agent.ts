// ─── Router Agent ──────────────────────────────────────────────────────────────
// Classifies incoming natural-language questions into one of the intent
// categories and decides which downstream agents to invoke.

import type { IntentCategory } from "../agent-types";

interface RoutingDecision {
  intent: IntentCategory;
  needsData: boolean;
  needsDocs: boolean;
  dataTables: string[];
  docKeywords: string[];
  rephrased: string; // normalised question for downstream agents
}

const INTENT_RULES: Array<{
  patterns: RegExp[];
  intent: IntentCategory;
  tables: string[];
  docKeywords: string[];
}> = [
  {
    patterns: [
      /enroll/i, /recruit/i, /screen/i, /randomis/i, /randomiz/i,
      /how many (subjects|patients)/i, /total.*subject/i, /subject.*total/i,
      /screen failure/i, /screen.fail/i, /\brate\b.*enroll/i,
    ],
    intent: "enrollment",
    tables: ["ENROLLMENT_TIMELINE", "SITES", "TRIAL_META"],
    docKeywords: ["enrollment", "screened", "randomisation", "eligibility", "inclusion"],
  },
  {
    patterns: [
      /site/i, /investigat/i, /PI\b/i, /principal investigator/i,
      /site performance/i, /best.*site/i, /worst.*site/i,
      /on hold/i, /site.*hold/i, /site.*risk/i, /risk.*site/i,
      /monitoring visit/i, /outstanding quer/i,
    ],
    intent: "site-performance",
    tables: ["SITES"],
    docKeywords: ["site risk", "monitoring", "site hold", "risk tiering"],
  },
  {
    patterns: [
      /adverse event/i, /\bAE\b/i, /\bSAEs?\b/i, /serious/i,
      /safety/i, /toxicity/i, /neutropeni/i, /pneumonitis/i,
      /ILD/i, /hepatotox/i, /grade\s*[345]/i, /side effect/i,
      /dose.*modif/i, /dose.*interrupt/i,
    ],
    intent: "adverse-events",
    tables: ["ADVERSE_EVENTS"],
    docKeywords: ["adverse event", "SAE", "CTCAE", "severity", "relatedness", "reporting"],
  },
  {
    patterns: [
      /deviation/i, /non.?compliance/i, /protocol.*violat/i, /violat/i,
      /CAPA/i, /corrective/i, /eligibility.*error/i, /dosing.*error/i,
      /consent.*missing/i, /missed.*consent/i,
    ],
    intent: "protocol-deviations",
    tables: ["PROTOCOL_DEVIATIONS"],
    docKeywords: ["protocol deviation", "minor", "major", "critical", "CAPA", "non-compliance"],
  },
  {
    patterns: [
      /regulat/i, /FDA/i, /ICH/i, /GCP/i, /SUSAR/i,
      /IND/i, /reporting.*requir/i, /compli/i, /audit/i,
      /inspection/i,
    ],
    intent: "regulatory-compliance",
    tables: [],
    docKeywords: ["FDA", "ICH GCP", "SUSAR", "IND safety", "expedited reporting", "compliance"],
  },
  {
    patterns: [
      /DSMB/i, /interim.*analys/i, /stopping.*rule/i,
      /safety.*monitor/i, /data.*monitor/i,
    ],
    intent: "safety-monitoring",
    tables: ["ADVERSE_EVENTS"],
    docKeywords: ["DSMB", "stopping rules", "interim analysis", "ILD", "pneumonitis"],
  },
];

export function routerAgent(question: string): RoutingDecision {
  let matched = INTENT_RULES.find((rule) =>
    rule.patterns.some((p) => p.test(question))
  );

  // Default fallback
  if (!matched) {
    matched = {
      patterns: [],
      intent: "general",
      tables: ["SITES", "TRIAL_META"],
      docKeywords: [],
    };
  }

  const needsDocs =
    matched.docKeywords.length > 0 ||
    matched.intent === "regulatory-compliance" ||
    matched.intent === "safety-monitoring" ||
    matched.intent === "protocol-deviations";

  const needsData =
    matched.tables.length > 0 ||
    matched.intent !== "regulatory-compliance";

  return {
    intent: matched.intent,
    needsData,
    needsDocs,
    dataTables: matched.tables,
    docKeywords: matched.docKeywords,
    rephrased: question.trim(),
  };
}
