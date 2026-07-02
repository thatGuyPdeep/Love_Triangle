# TDD Chapter 10: Testing Strategy

## 10.1 Testing Pyramid

```
        /  E2E  \        Playwright — few critical paths
       / Integr. \       System chains, save/load
      /   Unit    \      Systems, formulas, parsers
     /  Golden Sim \     Seeded full sessions
```

## 10.2 Unit Tests (Vitest)

**Must cover:**

- Relationship delta formulas
- Memory decay and misremembering triggers
- Rumour distortion math
- Provenance validation
- Player intent parsing (mock LLM)
- Snapshot builder
- Zod schema parsing

**Pattern:**

```typescript
describe('RelationshipUpdateSystem', () => {
  it('reduces trust on witnessed betrayal', () => {
    const ctx = createTestContext({ seed: 'test-1' });
    // arrange components, emit event, assert edge metrics
  });
});
```

## 10.3 Integration Tests

- Full tick with 2 characters conversation
- Player inform action → belief update → relationship change
- Day transition → memory consolidation
- Save → load → world hash match

## 10.4 Golden Simulation Tests

Seeded 100-tick runs compared to stored world hash.

CI fails on unintended simulation drift.

## 10.5 LLM Tests

| Type | Frequency |
|------|-----------|
| Mock-only | Every PR |
| Snapshot of ContextAssembler | Every PR |
| Live LLM smoke | Nightly optional |

Never block PR on live LLM cost.

## 10.6 E2E Tests (Playwright)

1. Load scenario → see characters
2. Submit player message → receive dialogue UI
3. Pause/resume
4. Complete day → autosave indicator

## 10.7 Provenance Audit Test

Custom linter walks event log + knowledge bases:

```
For each KnowledgeFact in character knowledge:
  assert provenance.sourceEventId exists OR scenarioSeed flag
```

Zero tolerance in CI.

## 10.8 Performance Tests

- Snapshot build < 5ms for 4 characters
- Single tick < 16ms without LLM
- Graph render < 8ms

## 10.9 Coverage Targets

| Layer | Target |
|-------|--------|
| core/simulation | 85% |
| ai/ | 70% (mock heavy) |
| components/ | 50% (visual) |

## 10.10 Test Fixtures

`tests/fixtures/`:

- Minimal 2-character world
- Full sunset-cafe seed
- Player action sequences

## 10.11 Regression Process

Bug fix requires test reproducing bug before fix merges.

## 10.12 Manual Playtest Protocol

Weekly: 5 humans, structured questionnaire (GDD 19.6).
