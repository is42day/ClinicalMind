// ─── Agent System Types ────────────────────────────────────────────────────────
// Shared types for the multi-agent orchestration system.

export type AgentName =
  | "router"
  | "data-agent"
  | "doc-agent"
  | "confidence-agent"
  | "synthesis-agent";

export type IntentCategory =
  | "enrollment"
  | "site-performance"
  | "adverse-events"
  | "protocol-deviations"
  | "regulatory-compliance"
  | "safety-monitoring"
  | "general";

export interface AgentStep {
  agent: AgentName;
  label: string;
  input: string;
  output: string;
  durationMs: number;
  status: "pending" | "running" | "done" | "error";
}

export interface DataSource {
  type: "structured" | "document";
  // Structured
  table?: string;
  rowIds?: string[];
  fields?: string[];
  // Document
  chunkId?: string;
  source?: string;
  title?: string;
  section?: string;
  excerpt?: string;
}

export interface ConfidenceBreakdown {
  dataCompleteness: number;   // 0–1: how much of the relevant data was retrieved
  sourceAlignment: number;    // 0–1: do structured + doc sources agree?
  querySpecificity: number;   // 0–1: how specific / answerable was the question
  overall: number;            // 0–1: composite score
  label: "High" | "Medium" | "Low";
  caveats: string[];
}

export interface QueryResponse {
  answer: string;
  intent: IntentCategory;
  confidence: ConfidenceBreakdown;
  sources: DataSource[];
  reasoning: AgentStep[];
  suggestedFollowUps: string[];
  generatedAt: string;
  usedLLM: boolean;
  model?: string;
}

export interface QueryRequest {
  question: string;
  sessionId?: string;
}
