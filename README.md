# ClinicalMind — Clinical Trial Assistant

A **deterministic multi-agent assistant** that answers natural-language questions about clinical trials using structured data and curated documents. No external LLM API required by default—every answer is grounded in trial data and protocol documents.

**Stack:** Next.js 16 · TypeScript · Tailwind CSS 4 · Bun (or Node.js)  
**Trial:** ONCO-301 · Phase III NSCLC  
**Architecture:** [See docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for detailed pipeline documentation.

---

## Quick Start

### Prerequisites

- **Node.js** 18+ (or [Bun](https://bun.sh/) 1.0+)
- **Git**

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/clinical-mind.git
cd clinical-mind

# Install dependencies
bun install
# OR: npm install
```

### Development Server

```bash
# Start the development server on http://localhost:3000
bun run dev
# OR: npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The app reloads on file changes.

---

## Environment Variables

Create a `.env.local` file in the project root (or see `.env.example` for a template):

```env
# ─── Optional: Enable LLM-powered synthesis (Kilo Gateway) ───
# If omitted, the app runs in deterministic mode (no LLM).
KILO_API_KEY=your_kilo_api_key_here
KILO_MODEL=anthropic/claude-sonnet-4.5

# ─── Client-side LLM configuration ───
# These are public (baked into the browser bundle at build time)
NEXT_PUBLIC_LLM_ENABLED=1
NEXT_PUBLIC_LLM_MODEL=anthropic/claude-sonnet-4.5
```

### Getting Your Kilo API Key

1. Go to [app.kilo.ai](https://app.kilo.ai)
2. Navigate to **Settings → API Keys**
3. Click **Create new key**
4. Copy the key and add it to `.env.local`

**Security Note:** `KILO_API_KEY` is server-only and never exposed to the client. It only runs on the backend in `/api/query`.

### Running Deterministically (No LLM)

Simply omit the `KILO_*` variables. The **Synthesis Agent** will use its template-based compositor instead of calling an LLM.

---

## Testing the App Locally

### Manual Testing Workflow

#### 1. Test Intent Classification

Ask questions from each of the 7 intent categories to verify the **Router Agent** works:

| Intent | Example Question |
|--------|------------------|
| Enrollment | "How many subjects have enrolled so far?" |
| Site Performance | "What's the current status of each site?" |
| Adverse Events | "Are there any unresolved SAEs in the XB-447 arm?" |
| Protocol Deviations | "How many deviations are pending CAPA?" |
| Regulatory Compliance | "What are the FDA reporting requirements?" |
| Safety Monitoring | "When is the DSMB interim analysis scheduled?" |
| General | "Tell me about the ONCO-301 trial" |

#### 2. Verify Response Structure

Each answer should contain:
- ✅ **Answer** — Natural-language response (from Synthesis Agent)
- ✅ **Intent** — Detected category
- ✅ **Confidence** — 3-axis scoring (Data Completeness, Source Alignment, Query Specificity)
- ✅ **Caveats** — Limitations or data disclaimers
- ✅ **Sources** — Structured data citations and document chunks
- ✅ **Reasoning** — Expandable trace of all 5 agents with timing
- ✅ **Suggested Follow-ups** — 3 clickable chips for next questions

#### 3. Check the Reasoning Trace

Click the **"View Reasoning"** button to expand and review:
- Each agent's step input/output
- Duration per agent
- Number of sources retrieved

#### 4. Validate Source Citations

Verify that **SourcePanel** shows:
- Structured trial data (table name, row IDs, fields)
- Document chunks (source, section, excerpt)

---

## Development Commands

```bash
# Start development server with hot reload
bun run dev

# Build for production
bun run build

# Start production server (requires build first)
bun start

# Type checking
bun run typecheck
# OR: npm run typecheck

# Lint code
bun run lint
# OR: npm run lint
```

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                        # Main UI (server component mounting AssistantShell)
│   ├── layout.tsx                      # Root layout, metadata
│   ├── globals.css                     # Tailwind import
│   └── api/
│       └── query/
│           └── route.ts                # POST /api/query — orchestrator
│
├── lib/
│   ├── agent-types.ts                  # Shared TypeScript interfaces
│   ├── clinical-data.ts                # Structured trial data + helper functions
│   ├── clinical-documents.ts           # Document corpus + keyword search
│   └── agents/
│       ├── router-agent.ts             # [1] Intent classification
│       ├── data-agent.ts               # [2] Structured data queries
│       ├── doc-agent.ts                # [3] Document retrieval
│       ├── confidence-agent.ts         # [4] Evidence scoring
│       └── synthesis-agent.ts          # [5] Answer assembly
│
└── components/
    ├── ui/
    │   └── Badge.tsx                   # Reusable pill badge
    └── assistant/
        ├── AssistantShell.tsx          # Main app shell, history
        ├── QueryInput.tsx              # Textarea + sample questions
        ├── AnswerCard.tsx              # Answer renderer
        ├── ConfidenceMeter.tsx         # 3-axis confidence bars
        ├── ReasoningTrace.tsx          # Expandable agent trace
        └── SourcePanel.tsx             # Data + doc citations
```

---

## API Reference

### POST `/api/query`

**Request:**
```json
{
  "question": "Are there any unresolved SAEs in the XB-447 arm?",
  "sessionId": "optional-session-uuid"
}
```

**Response:**
```json
{
  "answer": "There are 3 unresolved SAEs in the XB-447 arm...",
  "intent": "adverse-events",
  "confidence": {
    "dataCompleteness": 0.9,
    "sourceAlignment": 0.85,
    "querySpecificity": 0.8,
    "overall": 0.85,
    "label": "High",
    "caveats": ["Counts reflect POC dataset; actual EDC may contain additional events"]
  },
  "sources": [
    {
      "type": "structured",
      "table": "ADVERSE_EVENTS",
      "rowIds": ["AE001", "AE005", "AE008"],
      "fields": ["aeId", "term", "severity", "resolved"]
    },
    {
      "type": "document",
      "chunkId": "DOC-P-006",
      "source": "Protocol",
      "section": "7.3 – SAE Reporting",
      "excerpt": "All SAEs must be reported within 24 hours..."
    }
  ],
  "reasoning": [
    {
      "agent": "router",
      "label": "Intent Classification",
      "input": "Are there any unresolved SAEs in the XB-447 arm?",
      "output": "Intent: adverse-events | Data tables: [ADVERSE_EVENTS, SITES] | Needs docs: true",
      "durationMs": 2,
      "status": "done"
    },
    ...
  ],
  "suggestedFollowUps": [
    "What's the grade distribution of these SAEs?",
    "Are any of these events ILD-related?",
    "How do XB-447 SAEs compare to Standard of Care?"
  ],
  "generatedAt": "2026-04-17T14:22:33.456Z",
  "usedLLM": false,
  "model": null
}
```

**Error Response:**
```json
{
  "error": "question is required"
}
```

---

## Configuration & Customization

### Adding New Intent Categories

1. Update `IntentCategory` type in [src/lib/agent-types.ts](src/lib/agent-types.ts)
2. Add regex patterns to [src/lib/agents/router-agent.ts](src/lib/agents/router-agent.ts)
3. Update `dataAgent()` logic in [src/lib/agents/data-agent.ts](src/lib/agents/data-agent.ts)
4. Add keyword boosts to `Doc Agent` in [src/lib/agents/doc-agent.ts](src/lib/agents/doc-agent.ts)
5. Update confidence expectations in [src/lib/agents/confidence-agent.ts](src/lib/agents/confidence-agent.ts)

### Customizing Trial Data

Edit [src/lib/clinical-data.ts](src/lib/clinical-data.ts):
- **TRIAL_META** — Trial identifier, title, status
- **SUBJECTS** — Subject IDs, arm assignments
- **SITES** — Site locations, enrollment status
- **ADVERSE_EVENTS** — AE records with severity, relatedness, resolution status
- **PROTOCOL_DEVIATIONS** — Deviation records, impact levels, CAPA status
- **DSMB_TRACKING** — Safety monitoring events

### Customizing Document Corpus

Edit [src/lib/clinical-documents.ts](src/lib/clinical-documents.ts):
- Add new `DocumentChunk` entries to the corpus
- Update keyword mappings for intent-specific boosting

---

## Deployment

### Deploy to Kilo

1. Push to GitHub
2. Go to [app.kilo.ai](https://app.kilo.ai) → **Deploy** → **New Deployment**
3. Select this repo + `main` branch
4. Add environment variables:
   - `KILO_API_KEY` (Secret) — Your Kilo API key
   - `KILO_MODEL` — `anthropic/claude-sonnet-4.5`
   - `NEXT_PUBLIC_LLM_ENABLED` — `1`
   - `NEXT_PUBLIC_LLM_MODEL` — `anthropic/claude-sonnet-4.5`
5. Click **Deploy** — Kilo provisions and gives you a live URL

**Note:** Server-only variables (`KILO_API_KEY`, `KILO_MODEL`) are never exposed to the client.

### Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
vercel env add KILO_API_KEY
vercel env add KILO_MODEL
vercel env add NEXT_PUBLIC_LLM_ENABLED
vercel env add NEXT_PUBLIC_LLM_MODEL
```

---

## Troubleshooting

### Port 3000 is already in use

```bash
# Kill the process or use a different port
bun run dev -- --port 3001
```

### Type errors on startup

```bash
bun run typecheck
```

### LLM synthesis not working

1. Check `KILO_API_KEY` is set and valid
2. Check network connectivity to `app.kilo.ai`
3. Verify Kilo quota hasn't been exceeded
4. Check server logs: `bun run dev` shows real-time errors

### Confidence scores seem off

Review [docs/ARCHITECTURE.md — Section 8 (Confidence Scoring)](docs/ARCHITECTURE.md) for the exact formulas. Adjust thresholds in [src/lib/agents/confidence-agent.ts](src/lib/agents/confidence-agent.ts).

---

## Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make your changes and test locally
3. Run linting: `npm run lint`
4. Type check: `npm run typecheck`
5. Commit with clear messages
6. Push and open a Pull Request

---

## License

MIT

---

## Support

For questions or issues, open a GitHub issue or contact the team.
