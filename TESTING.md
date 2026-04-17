# Testing Guide — ClinicalMind

This document outlines how to test the ClinicalMind application locally, including unit tests, integration tests, and manual testing workflows.

---

## Table of Contents

1. [Unit Tests](#unit-tests)
2. [Integration Tests](#integration-tests)
3. [Manual Testing](#manual-testing)
4. [Test Coverage](#test-coverage)
5. [Debugging Tests](#debugging-tests)

---

## Unit Tests

### Setup

Before running tests, install test dependencies:

```bash
bun install
# OR: npm install
```

### Running Tests

```bash
# Run all tests
bun run test
# OR: npm test

# Run tests in watch mode (reruns on file changes)
bun run test:watch
# OR: npm run test:watch

# Run a specific test file
bun run test -- router-agent.test.ts

# Run tests matching a pattern
bun run test -- --testNamePattern="Router Agent"
```

### Test Structure

Tests are located in `src/lib/**/__tests__/` and follow this pattern:

```
src/
├── lib/
│   ├── agents/
│   │   └── __tests__/
│   │       ├── router-agent.test.ts
│   │       ├── data-agent.test.ts
│   │       └── confidence-agent.test.ts
│   └── __tests__/
│       └── request-validation.test.ts
```

### Agent Tests

#### Router Agent (`router-agent.test.ts`)

Tests the intent classification logic:

```bash
# Run router agent tests
bun run test -- router-agent.test.ts
```

**What it tests:**
- Intent classification for all 7 categories
- Correct routing of Data Agent and Doc Agent
- Output formatting and rephrasing

**Example:**
```typescript
it("should classify adverse event questions correctly", () => {
  const result = routerAgent("Are there any unresolved SAEs?");
  expect(result.intent).toBe("adverse-events");
  expect(result.needsData).toBe(true);
});
```

#### Data Agent (`data-agent.test.ts`)

Tests structured data retrieval:

```bash
bun run test -- data-agent.test.ts
```

**What it tests:**
- Data retrieval for each intent
- Source citation format
- Findings generation

#### Confidence Agent (`confidence-agent.test.ts`)

Tests confidence scoring:

```bash
bun run test -- confidence-agent.test.ts
```

**What it tests:**
- 3-axis scoring (Data Completeness, Source Alignment, Query Specificity)
- Confidence labels (High/Medium/Low)
- Caveat generation

#### Request Validation (`request-validation.test.ts`)

Tests input validation:

```bash
bun run test -- request-validation.test.ts
```

**What it tests:**
- Query request validation
- Sanitization of input
- Error and warning messages

---

## Integration Tests

### Manual Integration Testing

The best way to test the full pipeline locally is to use the application UI:

1. **Start the dev server:**
   ```bash
   bun run dev
   ```

2. **Open http://localhost:3000 in your browser**

3. **Ask sample questions** from each intent category (see [Manual Testing](#manual-testing) below)

4. **Check the "View Reasoning" panel** to see all agent steps

5. **Verify the response structure:**
   - Answer text
   - Confidence scoring
   - Sources cited
   - Suggested follow-ups

### Testing Against Different Data Scenarios

To test with different clinical data, edit [src/lib/clinical-data.ts](../src/lib/clinical-data.ts):

1. Modify enrollment numbers
2. Add/remove adverse events
3. Change site status
4. Update protocol deviations

Then refresh the app to see how responses change.

---

## Manual Testing

### Test Categories

#### 1. Enrollment Questions

```
Q: "How many subjects have enrolled?"
Expected: Total enrolled, target, screen failure rate, projection

Q: "What's the enrollment progress at each site?"
Expected: Site-by-site breakdown, highest/lowest sites

Q: "Are we on track for enrollment?"
Expected: 3-month and 6-month rates, projected completion
```

#### 2. Adverse Event Questions

```
Q: "Are there any unresolved SAEs?"
Expected: Count, terms, severity, arm breakdown

Q: "What's the ILD/pneumonitis status?"
Expected: ILD-specific events, comparison to stopping threshold

Q: "Which SAEs are serious in the XB-447 arm?"
Expected: Filtered AEs, relatedness, resolution status
```

#### 3. Site Performance Questions

```
Q: "How are the sites performing?"
Expected: Site rankings, enrollment status, query status

Q: "Why is Site S004 on hold?"
Expected: Reason, outstanding queries, risk factors

Q: "Which site has the most deviations?"
Expected: Site-specific deviation count and types
```

#### 4. Protocol Deviation Questions

```
Q: "How many deviations are there?"
Expected: Breakdown by impact, open vs resolved, CAPA status

Q: "What are the critical deviations?"
Expected: Filtered critical-only items, sites, dates

Q: "Are there any recurring deviations?"
Expected: Pattern identification, affected sites
```

#### 5. Regulatory Compliance Questions

```
Q: "What are the FDA reporting requirements?"
Expected: Protocol excerpts, reporting timelines, forms

Q: "What's required by ICH-GCP?"
Expected: Good Clinical Practice standards, monitoring requirements

Q: "What constitutes a SUSAR?"
Expected: Expedited SAE definition, reporting timelines
```

#### 6. Safety Monitoring Questions

```
Q: "What's the DSMB interim analysis schedule?"
Expected: Analysis dates, safety stopping rules

Q: "Are we at the ILD stopping threshold?"
Expected: Current count, threshold value, projected

Q: "When was the last safety review?"
Expected: Date, findings, actions taken
```

#### 7. General Questions

```
Q: "Tell me about ONCO-301"
Expected: Trial overview, phase, indication, sites

Q: "What's the current trial status?"
Expected: Enrollment status, safety profile, regulatory status
```

### Confidence Scoring Validation

For each test question, verify the **Confidence Meter** shows:

- ✅ **Data Completeness** — High if data was retrieved
- ✅ **Source Alignment** — High if docs match intent
- ✅ **Query Specificity** — Lower for broad questions
- ✅ **Overall Score** — High/Medium/Low label
- ✅ **Caveats** — Appropriate disclaimers

### Source Citation Validation

Expand **"View Sources"** and verify:

- Structured data citations include: table name, row IDs, field names
- Document citations include: source, section, excerpt
- Citations are relevant to the question

---

## Test Coverage

### View Coverage Report

```bash
# Generate coverage report
bun run test:coverage

# View detailed report
# Open ./coverage/lcov-report/index.html in browser
```

### Coverage Targets

Current thresholds (in `jest.config.js`):

- **Branches:** 50%
- **Functions:** 50%
- **Lines:** 50%
- **Statements:** 50%

To increase coverage, add tests for edge cases and error paths.

---

## Debugging Tests

### Run Tests in Debug Mode

```bash
# With Node inspector
node --inspect-brk node_modules/.bin/jest --runInBand

# Then open chrome://inspect in Chrome DevTools
```

### Watch Specific Test

```bash
bun run test -- --testNamePattern="Router Agent" --watch
```

### Run Single Test

```bash
bun run test -- router-agent.test.ts --testNamePattern="should classify enrollment"
```

### Print Debug Output

Add `console.log()` statements in tests:

```typescript
it("should classify questions", () => {
  const result = routerAgent("How many enrolled?");
  console.log("Router result:", result); // Will print during test
  expect(result.intent).toBe("enrollment");
});
```

Then run with output:

```bash
bun run test -- --verbose
```

### Common Issues

**Test fails with "Cannot find module"**
- Run `bun install` or `npm install` to ensure all dependencies are installed
- Check import paths match file structure

**Tests timeout**
- Increase timeout in jest.config.js: `testTimeout: 15000`
- Check for infinite loops or missing async/await

**Type errors in tests**
- Run `npm run typecheck` to verify TypeScript
- Ensure `@types/jest` is installed

---

## CI/CD Integration

### GitHub Actions

Add this to `.github/workflows/test.yml` to run tests on every push:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: oven-sh/setup-bun@v1
      - run: bun install
      - run: bun run test
      - run: bun run test:coverage
```

---

## Performance Testing

### Measure Agent Speed

Check the **Reasoning Trace** after each query to see per-agent timing:

- Router Agent: < 5ms (typically < 1ms)
- Data Agent: < 50ms
- Doc Agent: < 20ms
- Confidence Agent: < 5ms
- Synthesis Agent: 50-500ms (depends on LLM)

If synthesis is slow, check:
- Network connectivity to Kilo Gateway
- LLM response times
- Local machine CPU load

---

## Next Steps

- Increase test coverage to 80%+
- Add E2E tests with Playwright
- Add performance benchmarks
- Set up continuous monitoring for production

For more information, see [README.md](../README.md) and [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md).
