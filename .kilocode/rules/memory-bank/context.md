# Active Context: ClinicalMind — Multi-Agent Clinical Trial Assistant

## Current State

**App Status**: ✅ Built — ClinicalMind v1.0 (Clinical Trials domain)

A fully functional multi-agent natural-language assistant for clinical trial operations.
Domain: ONCO-301, Phase III NSCLC trial. Read-only. Every answer is source-grounded with
confidence scoring and transparent agent reasoning traces.

## Recently Completed

- [x] Base Next.js 16 setup with App Router
- [x] TypeScript configuration with strict mode
- [x] Tailwind CSS 4 integration
- [x] ESLint configuration
- [x] **ClinicalMind multi-agent assistant (full build)**
  - [x] 5-agent pipeline: Router → DataAgent → DocAgent → ConfidenceAgent → SynthesisAgent
  - [x] Structured data layer: 9 sites, 15 AEs, 10 protocol deviations, 29-month enrollment timeline
  - [x] Document corpus: 18 chunks from Protocol v3.1, SOPs, FDA Guidance, ICH-GCP, DSMB Charter
  - [x] POST /api/query orchestrator route
  - [x] Full UI: AssistantShell, QueryInput, AnswerCard, ConfidenceMeter, ReasoningTrace, SourcePanel
- [x] **Developer experience improvements (April 17 2026)**
  - [x] README.md — comprehensive setup, testing, and deployment guide
  - [x] .env.example — template for all environment variables
  - [x] TESTING.md — full manual + automated testing guide
  - [x] jest.config.js + 58 unit tests across 4 suites (all passing)
  - [x] src/lib/request-validation.ts — input validation + sanitization middleware
  - [x] Per-agent error handling in route.ts with graceful degradation
  - [x] 30-second synthesis timeout via withTimeout() helper
- [x] **LLM integration (April 17 2026)**
  - [x] Kilo Gateway connected via Vercel AI SDK (createOpenAI + generateText)
  - [x] Fixed `maxOutputTokens` → `maxTokens` (AI SDK v4 breaking change)
  - [x] Fixed silent LLM fallback — errors now propagate to reasoning trace
  - [x] Fixed router regex `/\bSAE\b/` → `/\bSAEs?\b/` to match plural
  - [x] .env.local configured, LLM active and verified working

## Current Structure

| File/Directory | Purpose | Status |
|----------------|---------|--------|
| `src/app/page.tsx` | Mounts AssistantShell | ✅ Ready |
| `src/app/layout.tsx` | Root layout + metadata | ✅ Ready |
| `src/app/api/query/route.ts` | Orchestrator API (POST) | ✅ Ready |
| `src/lib/agent-types.ts` | Shared types for all agents | ✅ Ready |
| `src/lib/clinical-data.ts` | Structured trial data | ✅ Ready |
| `src/lib/clinical-documents.ts` | Document corpus + keyword search | ✅ Ready |
| `src/lib/agents/router-agent.ts` | Intent classification | ✅ Ready |
| `src/lib/agents/data-agent.ts` | Structured data queries | ✅ Ready |
| `src/lib/agents/doc-agent.ts` | Document retrieval | ✅ Ready |
| `src/lib/agents/confidence-agent.ts` | Evidence quality assessment | ✅ Ready |
| `src/lib/agents/synthesis-agent.ts` | Answer generation | ✅ Ready |
| `src/components/assistant/AssistantShell.tsx` | Main shell + conversation history | ✅ Ready |
| `src/components/assistant/QueryInput.tsx` | Query input + 10 sample questions | ✅ Ready |
| `src/components/assistant/AnswerCard.tsx` | Answer renderer | ✅ Ready |
| `src/components/assistant/ConfidenceMeter.tsx` | 3-axis confidence display | ✅ Ready |
| `src/components/assistant/ReasoningTrace.tsx` | Expandable agent step trace | ✅ Ready |
| `src/components/assistant/SourcePanel.tsx` | Structured + document citations | ✅ Ready |
| `src/components/ui/Badge.tsx` | Reusable badge | ✅ Ready |

## Architecture: 5-Agent Pipeline

```
User Question
    ↓
[Router Agent]        — regex intent classification → 7 intents
    ↓
[Data Agent]          — queries clinical-data.ts tables by intent
[Doc Agent]           — keyword-scores document corpus, returns top-K chunks
    ↓
[Confidence Agent]    — scores data completeness, source alignment, query specificity
    ↓
[Synthesis Agent]     — assembles grounded answer with caveats + follow-ups
    ↓
QueryResponse         — answer + intent + confidence + sources[] + reasoning[]
```

## Intent Categories

| Intent | Data Tables | Document Sources |
|--------|-------------|-----------------|
| enrollment | ENROLLMENT_TIMELINE, SITES, TRIAL_META | Protocol §5.2, §5.3 |
| site-performance | SITES | SOP-CT-014, SOP-CT-008 |
| adverse-events | ADVERSE_EVENTS | Protocol §7.1, §7.3 |
| protocol-deviations | PROTOCOL_DEVIATIONS | Protocol §9, §10.1 |
| regulatory-compliance | — | FDA Guidance, ICH-GCP |
| safety-monitoring | ADVERSE_EVENTS | DSMB Charter |
| general | SITES, TRIAL_META | — |

## Session History

| Date | Changes |
|------|---------|
| Initial | Template created with base setup |
| 2026-04-17 | Built ClinicalMind multi-agent assistant (clinical trials domain) |
