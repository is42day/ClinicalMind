# Product Context: ClinicalMind

## What It Is

ClinicalMind is a read-only, multi-agent clinical trial intelligence assistant for the
ONCO-301 Phase III NSCLC trial. It answers natural-language questions grounded entirely
in structured trial data and a curated document corpus.

## Problems It Solves

1. **Slow data lookups** — Answers AE, enrollment, deviation, and compliance questions instantly
2. **Hallucination risk** — Every claim is sourced; the LLM only sees pre-retrieved evidence
3. **Traceability** — Full agent reasoning trace + source citations shown to user
4. **Confidence blindness** — 3-axis confidence score tells user exactly how strong the evidence is
5. **Regulatory grounding** — Protocol, FDA Guidance, ICH-GCP, DSMB Charter all queryable

## User Flow

1. User opens app at http://localhost:3000
2. Clicks a sample question chip or types their own
3. Pipeline runs (5 agents, ~200-800ms with LLM, <30ms deterministic)
4. Answer card shows: intent badge, confidence meter, answer text, sources, reasoning trace
5. User clicks suggested follow-up or asks a new question
6. Conversation history accumulates in the shell

## Key UX Principles

- **Source first**: Every answer shows structured data citations + document excerpts
- **Confidence visible**: 3-axis scoring bars + caveats always shown, never hidden
- **Reasoning transparent**: Expandable per-agent trace with timing
- **LLM badge**: Green `✦ anthropic/claude-sonnet-4.5` or grey `⊞ deterministic` shown per answer
- **Follow-ups**: 3 intent-specific chips pre-fill the input for next question

## Intent Coverage

| Intent | Example Questions |
|--------|------------------|
| `enrollment` | "How many subjects enrolled?" "Are we on track?" |
| `site-performance` | "Which site is performing best?" "Why is S004 on hold?" |
| `adverse-events` | "Any unresolved SAEs in XB-447?" "What's the ILD rate?" |
| `protocol-deviations` | "How many critical deviations?" "CAPA status for S004?" |
| `regulatory-compliance` | "What are the FDA SAE timelines?" "What's a SUSAR?" |
| `safety-monitoring` | "When's the DSMB interim analysis?" "Are we near stopping rules?" |
| `general` | "Tell me about ONCO-301" |

## Deployment

- **Local**: `npm run dev` → http://localhost:3000
- **Kilo**: Deploy tab → add `KILO_API_KEY` as secret + 3 public vars
- **Vercel**: `vercel deploy` + env vars in dashboard
