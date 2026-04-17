# System Patterns: ClinicalMind

## Architecture Overview

```
src/
├── app/
│   ├── layout.tsx                   # Root layout + metadata
│   ├── page.tsx                     # Mounts AssistantShell (server component)
│   ├── globals.css                  # Tailwind imports
│   └── api/query/route.ts           # POST /api/query — 5-agent orchestrator
├── lib/
│   ├── agent-types.ts               # Shared TypeScript interfaces
│   ├── clinical-data.ts             # In-memory trial data tables + helpers
│   ├── clinical-documents.ts        # Document corpus + TF keyword search
│   ├── request-validation.ts        # Input validation + sanitization middleware
│   └── agents/
│       ├── router-agent.ts            # [1] Regex intent classification
│       ├── data-agent.ts              # [2] Structured data queries
│       ├── doc-agent.ts               # [3] Keyword-scored document retrieval
│       ├── confidence-agent.ts        # [4] 3-axis evidence scoring
│       ├── synthesis-agent.ts         # [5] LLM or deterministic answer assembly
│       └── __tests__/                 # Jest unit tests for each agent
└── components/
    ├── ui/Badge.tsx                 # Reusable pill badge
    └── assistant/
        ├── AssistantShell.tsx         # Main shell + conversation history
        ├── QueryInput.tsx             # Textarea + 10 sample question chips
        ├── AnswerCard.tsx             # Answer renderer (markdown + LLM badge)
        ├── ConfidenceMeter.tsx        # 3-axis confidence bars + caveats
        ├── ReasoningTrace.tsx         # Expandable per-agent step trace
        └── SourcePanel.tsx            # Structured data + document citations
```

## 5-Agent Pipeline

```
User Question
    ↓
[1] Router Agent     — regex match → 7 intents, routing flags (needsData, needsDocs)
    ↓
[2] Data Agent       — TypeScript array ops on clinical-data.ts tables
[3] Doc Agent        — TF keyword scoring over 18-chunk document corpus
    ↓
[4] Confidence Agent — 3-axis score: dataCompleteness, sourceAlignment, querySpecificity
    ↓
[5] Synthesis Agent  — LLM (Kilo Gateway) or deterministic template compositor
    ↓
QueryResponse        — { answer, intent, confidence, sources[], reasoning[], followUps[] }
```

## Error Handling Pattern

Each agent in `route.ts` is wrapped in try-catch:
- Router failure → 500 (pipeline cannot continue)
- Data / Doc agent failure → null result, pipeline continues, step marked `status: "error"`
- Confidence agent failure → default Low confidence, pipeline continues
- Synthesis agent failure → raw findings fallback answer, step marked error
- Synthesis has a 30-second timeout via `withTimeout()` helper

## Input Validation Pattern

`src/lib/request-validation.ts` provides:
- `validateQueryRequest(data)` → `ValidationResult` (errors + warnings)
- `sanitizeQuestion(q)` → strips newlines, collapses spaces, max 2000 chars
- `createValidationErrorResponse(errors, warnings)` → structured error body

## LLM Mode Detection

```ts
// synthesis-agent.ts
const hasKey = Boolean(process.env.KILO_API_KEY);
if (hasKey) { /* call Kilo Gateway */ }
else { /* deterministic fallback */ }
```

`NEXT_PUBLIC_LLM_ENABLED` controls header badge visibility (baked in at build time).
`usedLLM` boolean on `QueryResponse` drives the per-answer badge in `AnswerCard.tsx`.

## Data Layer Patterns

- **In-memory**: All data is TypeScript arrays in `clinical-data.ts`. No DB, no ORM.
- **Helper functions**: Aggregations exported as named functions (`getTotalEnrolled()` etc.)
- **Upgrade path**: Replace arrays with `async` DB calls; `dataAgent` already `async`-capable.

## Testing Pattern

- Unit tests in `src/lib/**/__tests__/*.test.ts`
- `jest.config.js` with `ts-jest` preset and `@/` alias mapping
- 58 tests, 4 suites, all passing
- Coverage threshold: 50% (branches, functions, lines, statements)

  );
}
```

## Styling Conventions

### Tailwind CSS Usage
- Utility classes directly on elements
- Component composition for repeated patterns
- Responsive: `sm:`, `md:`, `lg:`, `xl:`

### Common Patterns
```tsx
// Container
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

// Responsive grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

// Flexbox centering
<div className="flex items-center justify-center">
```

## File Naming Conventions

- Components: PascalCase (`Button.tsx`, `Header.tsx`)
- Utilities: camelCase (`utils.ts`, `helpers.ts`)
- Pages/Routes: lowercase (`page.tsx`, `layout.tsx`)
- Directories: kebab-case (`api-routes/`) or lowercase (`components/`)

## State Management

For simple needs:
- `useState` for local component state
- `useContext` for shared state
- Server Components for data fetching

For complex needs (add when necessary):
- Zustand for client state
- React Query for server state
