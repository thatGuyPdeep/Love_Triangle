# TDD Chapter 14: Technical Risk Register

## 14.1 Critical Risks

| ID | Risk | Probability | Impact | Owner | Mitigation |
|----|------|-------------|--------|-------|------------|
| T1 | LLM introduces unknown facts | High | Critical | AI Lead | Context bundle + prohibitedClaims + validation |
| T2 | Simulation too slow with LLM async | Medium | High | Engine | Queue + diegetic delay + speed control |
| T3 | Non-deterministic bugs | Medium | High | QA | Seeded RNG + golden tests |
| T4 | Scope explosion | High | High | PM | Milestone gates |
| T5 | R3F performance on low hardware | Medium | Medium | Frontend | Quality settings |

## 14.2 Medium Risks

| ID | Risk | Mitigation |
|----|------|------------|
| T6 | Supabase vendor lock | Abstract persistence interface |
| T7 | Prompt drift across model updates | Pin models; prompt versioning |
| T8 | Save file bloat | Compaction + compression |
| T9 | Relationship formula tuning endless | Scenario pressure curves first |
| T10 | React re-render storms | Snapshot diff + memo |

## 14.3 Monitoring Triggers

| Signal | Action |
|--------|--------|
| LLM error rate > 5% | Switch fallback model |
| Tick duration p95 > 50ms | Profile systems |
| Provenance audit failures | Block release |
| Cost/session > $1 | Reduce call frequency |

## 14.4 Architecture Decision Records (Recommended)

- ADR-001: Simulation owns state, not LLM
- ADR-002: ECS-inspired over pure OOP
- ADR-003: Client-authoritative sim v1
- ADR-004: Zod for all LLM outputs
- ADR-005: Zustand over Redux

## 14.5 Fallback Architectures

**If client sim fails scale:**

- Headless Node simulation server

**If OpenAI unavailable:**

- Anthropic fallback via provider interface

**If 3D too costly:**

- Ship 2D portrait mode flag (last resort)

## 14.6 Review Schedule

Technical risk register reviewed at each milestone gate.
