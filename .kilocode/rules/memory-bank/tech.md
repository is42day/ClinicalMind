# Technical Context: ClinicalMind

## Technology Stack

| Technology | Version | Purpose |
|------------|---------|--------|
| Next.js | 16.x | React framework with App Router |
| React | 19.x | UI library |
| TypeScript | 5.9.x | Type-safe JavaScript (strict mode) |
| Tailwind CSS | 4.x | Utility-first CSS |
| Vercel AI SDK (`ai`) | 6.x | LLM abstraction layer |
| `@ai-sdk/openai` | 3.x | OpenAI-compatible adapter (used for Kilo Gateway) |
| npm | 11.x | Package manager (Bun also supported) |
| Jest + ts-jest | 29.x | Unit testing |
| `@testing-library/react` | 16.x | React component testing |

## Development Environment

### Prerequisites

- Node.js 18+ (or Bun 1.0+)
- npm 11+ (comes with Node) or Bun

### Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Production build
npm start            # Start production server
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript type checking
npm test             # Run all Jest unit tests
npm run test:watch   # Jest watch mode
npm run test:coverage # Coverage report
```

### Environment Variables

Create `.env.local` from `.env.example`:

```env
# Server-only (never exposed to browser)
KILO_API_KEY=your_key_here          # Kilo Gateway API key
KILO_MODEL=anthropic/claude-sonnet-4.5

# Public (baked in at build time)
NEXT_PUBLIC_LLM_ENABLED=1
NEXT_PUBLIC_LLM_MODEL=anthropic/claude-sonnet-4.5
```

Get key: app.kilo.ai → Settings → API Keys

## Project Configuration

### Next.js Config (`next.config.ts`)
- App Router enabled
- Turbopack in dev mode

### TypeScript Config (`tsconfig.json`)
- Strict mode enabled
- Path alias: `@/*` → `src/*`
- Target: ESNext

### Tailwind CSS 4 (`postcss.config.mjs`)
- Uses `@tailwindcss/postcss` plugin
- CSS-first configuration (v4 style)

### Jest Config (`jest.config.js`)
- Preset: `ts-jest`
- Environment: `node`
- Module mapper: `@/` → `src/`
- Coverage thresholds: 50% (branches, functions, lines, statements)

## Key Dependencies

```json
{
  "dependencies": {
    "next": "^16.1.3",
    "react": "^19.2.3",
    "react-dom": "^19.2.3",
    "ai": "^6.0.168",
    "@ai-sdk/openai": "^3.0.53"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "ts-jest": "^29.1.1",
    "@types/jest": "^29.5.11",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.1.5",
    "jest-environment-jsdom": "^29.7.0"
  }
}
```

## Test Coverage

58 tests across 4 suites — all passing:

| Suite | Tests | What it covers |
|-------|-------|---------------|
| `router-agent.test.ts` | 14 | Intent classification, routing decisions |
| `data-agent.test.ts` | 24 | Data retrieval per intent, source citation format |
| `confidence-agent.test.ts` | 14 | 3-axis scoring, labels, caveats |
| `request-validation.test.ts` | 22 | Input validation, sanitization, error responses |

## Known Issues & Bugs Fixed

| Bug | Fix |
|-----|-----|
| `maxOutputTokens` not a valid AI SDK v4 param | Changed to `maxTokens` |
| `@testing-library/react@15` incompatible with React 19 | Bumped to `^16.0.0` |
| Router regex `/\bSAE\b/i` didn't match plural "SAEs" | Fixed to `/\bSAEs?\b/i` |
| Silent LLM errors fell back to deterministic with no indication | Error is now re-thrown so API route reasoning trace shows `status: "error"` |


## File Structure

```
/
├── .gitignore              # Git ignore rules
├── package.json            # Dependencies and scripts
├── bun.lock                # Bun lockfile
├── next.config.ts          # Next.js configuration
├── tsconfig.json           # TypeScript configuration
├── postcss.config.mjs      # PostCSS (Tailwind) config
├── eslint.config.mjs       # ESLint configuration
├── public/                 # Static assets
│   └── .gitkeep
└── src/                    # Source code
    └── app/                # Next.js App Router
        ├── layout.tsx      # Root layout
        ├── page.tsx        # Home page
        ├── globals.css     # Global styles
        └── favicon.ico     # Site icon
```

## Technical Constraints

### Starting Point

- Minimal structure - expand as needed
- No database by default (use recipe to add)
- No authentication by default (add when needed)

### Browser Support

- Modern browsers (ES2020+)
- No IE11 support

## Performance Considerations

### Image Optimization

- Use Next.js `Image` component for optimization
- Place images in `public/` directory

### Bundle Size

- Tree-shaking enabled by default
- Tailwind CSS purges unused styles

### Core Web Vitals

- Server Components reduce client JavaScript
- Streaming and Suspense for better UX

## Deployment

### Build Output

- Server-rendered pages by default
- Can be configured for static export

### Environment Variables

- None required for base template
- Add as needed for features
- Use `.env.local` for local development
