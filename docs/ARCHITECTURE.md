# ClinicalMind — Architecture & Agent Workflow Documentation

**Trial:** ONCO-301 · Phase III NSCLC  
**Stack:** Next.js 16 · TypeScript · Tailwind CSS 4 · Bun  
**Mode:** Read-only · Source-grounded · No LLM API required (by design — see Section 5)

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [File Structure](#2-file-structure)
3. [The 5-Agent Pipeline — Step by Step](#3-the-5-agent-pipeline--step-by-step)
4. [Data Layer](#4-data-layer)
5. [LLM Integration — Current State & Upgrade Path](#5-llm-integration--current-state--upgrade-path)
6. [API Reference](#6-api-reference)
7. [Response Shape](#7-response-shape)
8. [Confidence Scoring](#8-confidence-scoring)
9. [Evidence Policy](#9-evidence-policy)
10. [Extending the System](#10-extending-the-system)

---

## 1. System Overview

ClinicalMind is a **deterministic multi-agent assistant** that answers natural-language
questions about a clinical trial. It does not call any external LLM API. Every answer is
assembled by a pipeline of five specialised agents that each operate on structured data
tables and a curated document corpus.

```
┌─────────────────────────────────────────────────────────────────┐
│                        User Question                            │
│          "Are there any unresolved SAEs in the XB-447 arm?"     │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│  POST /api/query   (src/app/api/query/route.ts)                  │
│  Orchestrator — runs all 5 agents in sequence, times each step   │
└──────┬───────────────┬──────────────┬────────────────────────────┘
       │               │              │
       ▼               ▼              ▼
  [1] Router      [2] Data       [3] Doc
   Agent           Agent          Agent
   (intent)    (SQL-like query)  (keyword search)
       │               │              │
       └───────────────┴──────────────┘
                               │
                               ▼
                     [4] Confidence Agent
                      (3-axis scoring)
                               │
                               ▼
                     [5] Synthesis Agent
                    (grounded answer text)
                               │
                               ▼
                      QueryResponse JSON
              { answer, intent, confidence,
                sources[], reasoning[], followUps[] }
```

**Key design principle:** No hallucination. The Synthesis Agent only assembles text from
content explicitly returned by the Data Agent and Doc Agent. It does not invent claims.

---

## 2. File Structure

```
src/
├── app/
│   ├── page.tsx                        # Mounts AssistantShell (server component)
│   ├── layout.tsx                      # Root layout, metadata
│   ├── globals.css                     # Tailwind import
│   └── api/
│       └── query/
│           └── route.ts                # POST /api/query — orchestrator
│
├── lib/
│   ├── agent-types.ts                  # Shared TypeScript interfaces
│   ├── clinical-data.ts                # Structured trial data + helper functions
│   ├── clinical-documents.ts           # Document corpus + keyword search engine
│   └── agents/
│       ├── router-agent.ts             # Agent 1: intent classification
│       ├── data-agent.ts               # Agent 2: structured data queries
│       ├── doc-agent.ts                # Agent 3: document retrieval
│       ├── confidence-agent.ts         # Agent 4: evidence quality scoring
│       └── synthesis-agent.ts          # Agent 5: answer assembly
│
└── components/
    ├── ui/
    │   └── Badge.tsx                   # Reusable pill badge
    └── assistant/
        ├── AssistantShell.tsx          # Main app shell, conversation history
        ├── QueryInput.tsx              # Textarea + 10 sample question chips
        ├── AnswerCard.tsx              # Answer renderer (markdown-like)
        ├── ConfidenceMeter.tsx         # 3-axis confidence bars + caveats
        ├── ReasoningTrace.tsx          # Expandable per-agent step trace
        └── SourcePanel.tsx             # Structured data + document citations
```

---

## 3. The 5-Agent Pipeline — Step by Step

### Agent 1 — Router (`src/lib/agents/router-agent.ts`)

**Purpose:** Classify the incoming question into one of 7 intent categories and decide
which downstream agents need to run.

**Mechanism:** Pure regex pattern matching against 6 rule sets. First match wins.
Falls back to `general` if no rule fires.

**Intent categories and their trigger patterns:**

| Intent | Example trigger patterns |
|---|---|
| `enrollment` | `/enroll/i`, `/screen failure/i`, `/how many subjects/i` |
| `site-performance` | `/site/i`, `/on hold/i`, `/outstanding quer/i`, `/PI\b/i` |
| `adverse-events` | `/\bSAE\b/i`, `/pneumonitis/i`, `/grade\s*[345]/i`, `/ILD/i` |
| `protocol-deviations` | `/deviation/i`, `/CAPA/i`, `/non.?compliance/i` |
| `regulatory-compliance` | `/FDA/i`, `/GCP/i`, `/SUSAR/i`, `/ICH/i` |
| `safety-monitoring` | `/DSMB/i`, `/stopping.*rule/i`, `/interim.*analys/i` |
| `general` | (fallback — no patterns matched) |

**Output:**
```ts
{
  intent: IntentCategory,
  needsData: boolean,       // whether to invoke the Data Agent
  needsDocs: boolean,       // whether to invoke the Doc Agent
  dataTables: string[],     // which tables to query
  docKeywords: string[],    // extra keywords to pass to Doc Agent
  rephrased: string         // trimmed question for downstream
}
```

**Note on `needsData` / `needsDocs`:** Regulatory-compliance questions skip the Data Agent
entirely (no tables are relevant) and go directly to documents. All other intents use both.

---

### Agent 2 — Data Agent (`src/lib/agents/data-agent.ts`)

**Purpose:** Execute structured queries against the in-memory clinical data tables and
return findings as formatted text plus an explicit list of cited sources (table name,
row IDs, field names).

**Mechanism:** Intent-dispatched function. Each branch computes aggregations and formats
a multi-line findings string. No ORM or database — pure TypeScript array operations.

**What each intent branch does:**

| Intent | Data operations performed |
|---|---|
| `enrollment` | Totals enrolled/screened, computes screen failure rate, calculates 3-month and 6-month accrual rates, projects months to complete enrollment |
| `site-performance` | If site ID in question → single site deep-dive; otherwise → cross-site ranking by enrolled, outstanding queries, risk level |
| `adverse-events` | Splits by arm (XB-447 vs SoC), groups by System Organ Class, identifies unresolved events, flags ILD/pneumonitis vs DSMB threshold |
| `protocol-deviations` | Counts by impact (Critical/Major/Minor), lists open and Pending-CAPA items, identifies sites with most deviations, flags recurring deviations |
| `safety-monitoring` | Filters SAEs, fatal, life-threatening; isolates ILD/pneumonitis in XB-447 arm specifically for DSMB review |
| `regulatory-compliance` | Returns `null` — no structured data needed |
| `general` | Returns high-level trial overview (TRIAL_META + site count) |

**Source citation format:**
```ts
{
  type: "structured",
  table: "ADVERSE_EVENTS",
  rowIds: ["AE001", "AE005", "AE008"],
  fields: ["aeId", "term", "severity", "serious", "arm", "resolved"]
}
```

---

### Agent 3 — Doc Agent (`src/lib/agents/doc-agent.ts`)

**Purpose:** Retrieve the most relevant document chunks from the 18-chunk corpus using
TF-style keyword scoring.

**Mechanism:**
1. Builds a combined query string: `original question + intent keywords + router keywords`
2. Tokenises the query into terms (length > 2 chars)
3. Scores each document chunk by counting term occurrences in `content + section + keywords`
4. Returns the top-4 chunks sorted by score, filtering out zero-score chunks

**Search function** (`clinical-documents.ts → searchDocuments`):
```ts
function searchDocuments(query: string, topK = 4): DocumentChunk[]
// Tokenise → score each chunk by term frequency → return top-K
```

**Intent-to-keyword boost table** (applied on top of the raw question):

| Intent | Boost keywords |
|---|---|
| `enrollment` | enrollment screening randomisation eligibility inclusion exclusion baseline |
| `site-performance` | site risk monitoring hold activation deviation GCP |
| `adverse-events` | adverse event SAE CTCAE severity reporting serious relatedness |
| `protocol-deviations` | protocol deviation minor major critical CAPA non-compliance reporting |
| `regulatory-compliance` | FDA ICH GCP SUSAR IND expedited reporting compliance audit |
| `safety-monitoring` | DSMB stopping rules interim analysis ILD pneumonitis safety |

**Source citation format:**
```ts
{
  type: "document",
  chunkId: "DOC-P-006",
  source: "Protocol",
  title: "ONCO-301 Protocol v3.1",
  section: "7.3 – SAE Reporting Timelines",
  excerpt: "All SAEs must be reported to the sponsor within 24 hours…"
}
```

---

### Agent 4 — Confidence Agent (`src/lib/agents/confidence-agent.ts`)

**Purpose:** Evaluate the quality and completeness of the evidence assembled by Agents 2
and 3 before synthesis. Produces a structured score that is shown to the user — not hidden.

**Three scoring axes (each 0–1):**

#### 4a. Data Completeness
Measures how much structured data was successfully retrieved.
```
dataCompleteness = 0.2                         if no data result
                 = min(1, 0.5 + sources × 0.1) if data retrieved
```

#### 4b. Source Alignment
Measures whether the document corpus produced enough relevant chunks for this intent.
Each intent has an expected chunk count:

| Intent | Expected chunks |
|---|---|
| enrollment | 1 |
| site-performance | 2 |
| adverse-events | 2 |
| protocol-deviations | 2 |
| regulatory-compliance | 3 |
| safety-monitoring | 2 |
| general | 1 |

```
sourceAlignment = 0.9                                    if actualChunks >= expected
                = 0.5 + (actualChunks / expected) × 0.4  if partial
                = 0.3                                    if no chunks found
+0.1 bonus if both data and doc sources are present (convergent evidence)
```

#### 4c. Query Specificity
Penalises broad or inherently uncertain questions.
```
querySpecificity = 0.7   default
                 = 0.4   if intent is "general" (broad question)
                 = 0.6   if regulatory question with no data
                 ≤ 0.75  for safety-monitoring (denominator approximation caveat)
```

#### Composite score and label
```
overall = (dataCompleteness × 0.4) + (sourceAlignment × 0.35) + (querySpecificity × 0.25)

label = "High"   if overall >= 0.75
      = "Medium" if overall >= 0.50
      = "Low"    if overall <  0.50
```

**Caveats** are plain-English strings attached to the score and shown to the user. Examples:
- `"AE counts reflect recorded events in the POC dataset; actual trial EDC may contain additional events not yet reconciled."`
- `"ILD/pneumonitis rate estimate uses a simplified denominator (assumes 1:1 randomisation)."`
- `"Several deviations are pending CAPA closure. Final compliance status may change."`

---

### Agent 5 — Synthesis Agent (`src/lib/agents/synthesis-agent.ts`)

**Purpose:** Combine all inputs into a single, well-structured natural-language answer.
This agent does **not** call an LLM. It is a deterministic template compositor.

**Assembly order:**
1. **Intent-specific opener** — a labelled heading + one-sentence framing statement
2. **Structured data section** — `**From structured trial data:**` followed by bullet points
   derived directly from `dataResult.findings` (line-by-line formatting)
3. **Document grounding section** — `**Relevant protocol / regulatory context:**` followed
   by up to 3 blockquotes with `source — section: "excerpt"` format
4. **Caveats section** — `**Caveats:**` with each confidence caveat as a bullet point

**Follow-up suggestions** are static per intent (3 per category), shown as clickable chips
in the UI that pre-fill the input box.

---

## 4. Data Layer

### Structured Tables (`src/lib/clinical-data.ts`)

| Table constant | Records | Key fields |
|---|---|---|
| `TRIAL_META` | 1 (object) | trialId, phase, indication, plannedEnrollment, primaryEndpoint |
| `SITES` | 9 | siteId, siteName, country, PI, status, enrolled, enrollmentTarget, riskLevel, outstandingQueries |
| `ADVERSE_EVENTS` | 15 | aeId, subjectId, siteId, arm, term, soc, severity, serious, relationship, resolved, doseModification |
| `PROTOCOL_DEVIATIONS` | 10 | deviationId, siteId, category, impact, status, recurrence, causalCorrective |
| `ENROLLMENT_TIMELINE` | 29 months | month (YYYY-MM), newEnrollments, cumulativeEnrollments, screenFailures, withdrawals |

**Helper functions exported:**
```ts
getTotalEnrolled()           → number
getTotalScreened()           → number
getScreenFailureRate()       → number (%)
getEnrollmentGap()           → number
getSerousAECount()           → number
getOpenDeviations()          → ProtocolDeviation[]
getRecentEnrollmentRate(n)   → number (subjects/month over last n months)
getSiteById(id)              → Site | undefined
getAEsBySite(siteId)         → AdverseEvent[]
getDeviationsBySite(siteId)  → ProtocolDeviation[]
```

### Document Corpus (`src/lib/clinical-documents.ts`)

18 chunks across 5 source types:

| Source | Chunks | Sections covered |
|---|---|---|
| Protocol (ONCO-301 v3.1) | 9 | §5.2 Eligibility, §5.3 Baseline, §6.2 Dosing, §6.4 Prohibited Meds, §7.1 AE Definitions, §7.3 SAE Reporting, §8.3 Visit Windows, §9.2 PK Sampling, §10.1 Deviation Reporting |
| SOP | 4 | SOP-CT-014 §4.2 Site Risk, SOP-CT-022 §3.1 Re-consent, SOP-CT-031 §5.4 Query Resolution, SOP-CT-008 §6.1 Site Activation |
| FDA Guidance | 2 | Adaptive Designs §IV, IND Safety Reporting §III |
| ICH-GCP (E6 R2) | 2 | §4.1 Investigator Qualifications, §5.18 Monitoring |
| DSMB Charter | 2 | §6.2 Stopping Rules, §4.1 Interim Analysis Schedule |

Each chunk carries: `chunkId`, `source`, `title`, `section`, `content` (full text), `keywords[]`.

---

## 5. LLM Integration — Current State & Upgrade Path

### Current State: Kilo Gateway (Live)

The Synthesis Agent supports **two modes**, selected automatically at runtime:

| Mode | Trigger | Behaviour |
|---|---|---|
| **LLM mode** | `KILO_API_KEY` env var is set | Calls `anthropic/claude-sonnet-4.5` via Kilo Gateway. Returns richer, conversational answers. |
| **Deterministic fallback** | No `KILO_API_KEY` | Template compositor. Instant, zero-cost, fully auditable. |

The fallback fires automatically if the LLM call fails or times out (30-second ceiling).

### Environment Variables

Create `.env.local` in the project root:

```env
# Server-only (never exposed to client)
KILO_API_KEY=your_key_here
KILO_MODEL=anthropic/claude-sonnet-4.5

# Public (baked into browser bundle at build time)
NEXT_PUBLIC_LLM_ENABLED=1
NEXT_PUBLIC_LLM_MODEL=anthropic/claude-sonnet-4.5
```

Get your key: **app.kilo.ai → Settings → API Keys → Create new key**

### How the LLM Integration Works

The Synthesis Agent (`src/lib/agents/synthesis-agent.ts`) uses the **Vercel AI SDK** with a Kilo-hosted OpenAI-compatible endpoint:

```ts
import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

const kilo = createOpenAI({
  baseURL: "https://api.kilo.ai/api/gateway",
  apiKey: process.env.KILO_API_KEY,
});

const { text } = await generateText({
  model: kilo.chat(process.env.KILO_MODEL ?? "anthropic/claude-sonnet-4.5"),
  prompt: buildEvidencePrompt(...),
  temperature: 0,
  maxTokens: 1200,
});
```

**Key:** `temperature: 0` keeps the LLM deterministic. It synthesises from the evidence
packet, not from training data.

### Verifying LLM is Active

In the UI — each answer card shows a badge:
- **`✦ anthropic/claude-sonnet-4.5`** (green) — LLM synthesis
- **`⊞ deterministic`** (grey) — fallback template

In the Reasoning Trace panel, the synthesis step label will read:
`"Answer Synthesis via Kilo Gateway (anthropic/claude-sonnet-4.5)"`

Typical synthesis response time: **200–800ms** (vs < 30ms for deterministic fallback).

### How to Switch to Another LLM Provider

The architecture is explicitly designed so that **only the Synthesis Agent needs to change**
to add LLM generation. Agents 1–4 remain identical — they still classify intent, retrieve
data, retrieve documents, and score confidence. The LLM only sees the pre-filtered,
pre-retrieved evidence; it does not have access to raw data or the internet.

The `llmSynthesize()` function in `synthesis-agent.ts` uses the Vercel AI SDK's OpenAI-compatible adapter. To switch provider, change `baseURL` and `apiKey`:

```ts
// OpenAI
const provider = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Ollama (local)
const provider = createOpenAI({ baseURL: "http://localhost:11434/v1", apiKey: "ollama" });

// Groq / Together / any OpenAI-compatible API
const provider = createOpenAI({
  baseURL: process.env.LLM_BASE_URL,
  apiKey: process.env.LLM_API_KEY,
});
```

#### The evidence prompt structure (used for all options)

```
You are a clinical trial intelligence assistant for ONCO-301.
Answer ONLY from the evidence blocks below. Cite source IDs inline.
Do NOT invent numbers, dates, or clinical details not present in the evidence.

=== STRUCTURED DATA (from trial database) ===
{dataResult.findings}

=== DOCUMENT EXCERPTS (from protocol / regulatory corpus) ===
[DOC-P-006] Protocol §7.3: "All SAEs must be reported within 24 hours..."
[DOC-G-002] ICH-GCP §5.18: "The sponsor should ensure trials are adequately monitored..."

=== CONFIDENCE CONTEXT ===
Overall confidence: High (82%)
Caveats: {confidence.caveats.join("; ")}

=== QUESTION ===
{question}
```

### Why this architecture makes LLM grounding easy

Because the Router and Data/Doc Agents already do the hard retrieval work, the LLM prompt
is compact, focused, and fully grounded. The model receives:
- Only data relevant to the specific intent (not the full database)
- Only document chunks that scored above zero on keyword relevance
- An explicit confidence context so it can hedge appropriately
- A strict system instruction not to invent

This is effectively a **structured RAG** (Retrieval-Augmented Generation) pattern where
the retrieval pipeline is domain-specific and deterministic rather than vector-embedding-based.

---

## 6. API Reference

### `POST /api/query`

**Request:**
```json
{
  "question": "Are there any unresolved serious adverse events in the XB-447 arm?",
  "sessionId": "optional-string"
}
```

**Response:** `QueryResponse` (see Section 7)

**Error responses:**
```json
{ "error": "Invalid JSON body" }                                        // 400
{ "error": "question field is required and must be a non-empty string" } // 400
{ "error": "Intent classification failed..." }                          // 500
```

**Error handling:** Each agent step is wrapped in try-catch. If an individual agent
fails, the pipeline continues with null results and marks that step `status: "error"`
in the reasoning trace. The Synthesis Agent has a 30-second timeout.

**Input validation:** `src/lib/request-validation.ts` provides a standalone validation
layer — validates the request schema, sanitizes the `question` field (strip newlines,
collapse spaces, truncate to 2000 chars), and returns structured error/warning objects.

**No authentication** is implemented. Add middleware in `src/middleware.ts` for production.

---

## 7. Response Shape

```ts
interface QueryResponse {
  answer: string;                    // Formatted markdown-like answer text

  intent: IntentCategory;            // Classified intent of the question
  // "enrollment" | "site-performance" | "adverse-events" |
  // "protocol-deviations" | "regulatory-compliance" | "safety-monitoring" | "general"

  confidence: {
    dataCompleteness: number;        // 0–1
    sourceAlignment: number;         // 0–1
    querySpecificity: number;        // 0–1
    overall: number;                 // 0–1 composite
    label: "High" | "Medium" | "Low";
    caveats: string[];               // plain-English warnings
  };

  sources: Array<
    // Structured data citation:
    {
      type: "structured";
      table: string;                 // e.g. "ADVERSE_EVENTS"
      rowIds?: string[];             // e.g. ["AE001", "AE005"]
      fields?: string[];             // e.g. ["term", "severity", "resolved"]
    } |
    // Document citation:
    {
      type: "document";
      chunkId: string;               // e.g. "DOC-P-006"
      source: string;                // e.g. "Protocol"
      title: string;                 // e.g. "ONCO-301 Protocol v3.1"
      section: string;               // e.g. "7.3 – SAE Reporting Timelines"
      excerpt: string;               // First 200 chars of the chunk
    }
  >;

  reasoning: Array<{
    agent: "router" | "data-agent" | "doc-agent" | "confidence-agent" | "synthesis-agent";
    label: string;                   // Human-readable step name
    input: string;                   // What the agent received
    output: string;                  // What the agent produced (summary)
    durationMs: number;              // Execution time
    status: "done" | "error";        // "error" if agent threw, pipeline continues
  }>;

  suggestedFollowUps: string[];      // 3 intent-specific follow-up questions

  generatedAt: string;               // ISO 8601 timestamp
  usedLLM: boolean;                  // true if Kilo Gateway was used for synthesis
  model?: string;                    // e.g. "anthropic/claude-sonnet-4.5"
}
```

---

## 8. Confidence Scoring

The Confidence Agent produces a **3-axis score** that is displayed to the user in the UI
(not hidden in logs). This is a core part of the trust model.

```
Overall = (dataCompleteness × 0.40)
        + (sourceAlignment  × 0.35)
        + (querySpecificity × 0.25)
```

**Interpretation:**

| Label | Range | Meaning |
|---|---|---|
| High | ≥ 75% | Strong data + supporting docs + specific question. Safe to act on. |
| Medium | 50–74% | Partial evidence. Usable but verify key claims against primary source. |
| Low | < 50% | Insufficient evidence. Treat as a pointer to investigate further, not a conclusion. |

The UI renders:
- A coloured progress bar (green/amber/red)
- Three sub-bars for each axis
- All caveats as labelled warning text below the meter

---

## 9. Evidence Policy

**Every answer must show its source basis.** This is enforced structurally, not by
convention:

1. The Data Agent always returns `sources[]` with `table`, `rowIds`, and `fields`.
2. The Doc Agent always returns `sources[]` with `chunkId`, `section`, and `excerpt`.
3. The orchestrator merges both into `allSources[]` in the response.
4. The `SourcePanel` component renders all sources — structured and document — inline
   with the answer, not in a separate tab.
5. The Synthesis Agent embeds document blockquotes inline in the answer text with
   explicit `source — section` attribution.
6. The Confidence Agent adds caveats when evidence is partial, so the user knows
   exactly where the answer is weak.

There is no path through the pipeline that produces an answer without at least one
source entry in the response.

---

## 10. Extending the System

### Add a new intent

1. Add a new value to `IntentCategory` in `src/lib/agent-types.ts`
2. Add a rule block to `INTENT_RULES` in `router-agent.ts`
3. Add a branch to the `dataAgent` function in `data-agent.ts`
4. Add keyword boost string to `INTENT_KEYWORDS` in `doc-agent.ts`
5. Add expected chunk count to `EXPECTED_DOC_CHUNKS` in `confidence-agent.ts`
6. Add follow-up questions to `FOLLOW_UPS` in `synthesis-agent.ts`

### Add new structured data

Add typed arrays to `clinical-data.ts` and export helper functions. No schema
migration needed — it's in-memory. For persistence, follow `.kilocode/recipes/add-database.md`
to add Drizzle + SQLite and replace the array imports with DB queries.

### Add new documents

Add `DocumentChunk` objects to `DOCUMENT_CORPUS` in `clinical-documents.ts`.
The keyword search engine scores them automatically — no index rebuild needed.

### Add vector search (embeddings)

Replace `searchDocuments()` in `clinical-documents.ts` with an embedding-based
cosine similarity search using any vector store (pgvector, Pinecone, Qdrant, etc.).
The rest of the pipeline is unchanged.

### Add real-time data

Replace the static arrays in `clinical-data.ts` with async database or API calls.
Update the `dataAgent` function to be `async` and await the results. The orchestrator
in `route.ts` already supports async agent calls.

### Add authentication

Add `src/middleware.ts`:
```ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.headers.get("authorization");
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // validate token...
  return NextResponse.next();
}

export const config = { matcher: "/api/:path*" };
```
