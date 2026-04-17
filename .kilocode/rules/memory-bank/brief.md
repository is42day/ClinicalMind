# Project Brief: ClinicalMind — Multi-Agent Clinical Trial Assistant

## Purpose

ClinicalMind is a production-ready multi-agent assistant for clinical trial operations.
It answers natural-language questions about the ONCO-301 Phase III NSCLC trial using a
fully grounded, 5-agent pipeline — no hallucination by design.

## Target Users

- Clinical trial operations teams (CTMs, data managers, study coordinators)
- Regulatory affairs staff needing rapid protocol / GCP lookups
- Clinical data managers reviewing site performance or safety signals

## Core Use Case

A user types a natural-language question (e.g. "Are there unresolved SAEs at S004?").
The system classifies intent, retrieves structured data and document excerpts, scores
evidence quality, and synthesises a grounded, source-cited answer — optionally via LLM.

## Key Requirements

### Must Have

- 5-agent pipeline: Router → Data → Doc → Confidence → Synthesis
- Every answer cites structured table rows + document sections (no unsourced claims)
- Confidence scoring shown to user (not hidden)
- Deterministic fallback when no LLM key present
- Zero TypeScript errors, zero lint errors

### Nice to Have

- LLM-powered synthesis via Kilo Gateway (Claude Sonnet 4.5)
- Expandable data layer (swap in-memory arrays for DB)
- Vector search upgrade path for document retrieval

## Success Metrics

- All 58 unit tests passing
- LLM synthesis active when `KILO_API_KEY` is set
- Response time < 1s deterministic, < 2s LLM mode
- Confidence scores visible and actionable per query

## Constraints

- Read-only: no data mutations
- No unauthenticated data exposure in production (add middleware)
- Framework: Next.js 16 + React 19 + Tailwind CSS 4
- Package manager: npm (or Bun)
- LLM provider: Kilo Gateway (OpenAI-compatible, swappable)
