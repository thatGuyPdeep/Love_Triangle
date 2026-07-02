# Project Development Plan

**Project:** Project Chimera (Love Triangle Vertical Slice)  
**Version:** 1.0  
**Status:** M8 Complete — Awaiting approval for M9  
**Methodology:** Milestone-driven; one system at a time; stop after each milestone  

---

## 1. Executive Summary

This plan sequences implementation from **project setup** through **shippable vertical slice** of the AI emergent social simulation engine with the Sunset Café love triangle scenario.

**Estimated timeline:** 16–20 weeks (solo/small team, part-time adjust accordingly)

**Critical rule:** Never build multiple core systems simultaneously. Complete milestone → document → **wait for approval** → proceed.

---

## 2. Phase Overview

| Phase | Milestones | Focus | Duration |
|-------|------------|-------|----------|
| **Preproduction** | — | Docs, architecture approval | Complete |
| **Foundation** | M0–M2 | Setup, ECS, clock, empty world | 3 weeks |
| **Simulation Core** | M3–M7 | Events, memory, relationships, rules | 6 weeks |
| **AI Integration** | M8–M10 | LLM pipelines, dialogue, player input | 4 weeks |
| **Presentation** | M11–M13 | 3D, UI, audio | 3 weeks |
| **Scenario & Polish** | M14–M16 | Love triangle, recap, QA | 3 weeks |

---

## 3. Milestone Dependency Graph

```
Preproduction Docs (APPROVAL GATE)
        ↓
M0 Project Setup
        ↓
M1 ECS + World State
        ↓
M2 Scheduler + Event Bus
        ↓
M3 Character Components + Scenario Loader
        ↓
M4 Relationship Engine
        ↓
M5 Memory System
        ↓
M6 Player Influence System
        ↓
M7 Autonomous Behavior (Goals + Actions)
        ↓
M8 AI Layer (Providers + Context)
        ↓
M9 Dialogue Pipeline
        ↓
M10 Drama Summary + Story Card
        ↓
M11 3D Scene + Characters
        ↓
M12 UI Shell + Panels
        ↓
M13 Audio Director
        ↓
M14 Sunset Café Scenario Integration
        ↓
M15 Backend (Saves + LLM Proxy)
        ↓
M16 Polish, QA, Beta
```

---

## 4. Milestone Definitions

### PRE — Preproduction (Current)

**Deliverables:**
- [x] Game Design Document (20 chapters)
- [x] Technical Design Document (14 chapters)
- [x] AI Character Architecture
- [x] Simulation Rules
- [x] Memory System spec
- [x] Relationship Engine spec
- [x] Event System spec
- [x] UI/UX Guidelines
- [x] Art Direction Guide
- [x] Project Development Plan
- [x] `.cursorrules`

**Exit criteria:** Stakeholder architecture approval.

---

### M0 — Project Setup (Week 1) ✅

**Scope:** Tooling only. No simulation logic.

**Tasks:**
- [x] Initialize Vite + React + TypeScript strict
- [x] Configure ESLint, Prettier, Vitest
- [x] Folder structure per TDD Ch.2
- [x] Zustand store skeleton
- [x] CI pipeline (lint, typecheck, test)
- [x] `.env.example`
- [x] README setup instructions

**Deliverables:**
- [x] Runnable empty app shell
- [x] Test harness with one passing test

**Exit criteria:** `npm run dev` runs; CI green.

**Stop point:** Review folder structure and tooling.

---

### M1 — ECS + World State (Week 2) ✅

**Scope:** Entity registry, components, WorldState, serialization stub.

**Tasks:**
- [x] `EntityRegistry`, `ComponentStore`
- [x] Core component types (Identity, Transform)
- [x] `WorldState` with version counter
- [x] Save/load to IndexedDB stub
- [x] Unit tests for entity CRUD

**Deliverables:**
- [x] ECS foundation with tests
- [x] World hash function

**Exit criteria:** Create/destroy entities; serialize/deserialize WorldState.

**Stop point:** Review ECS design.

---

### M2 — Scheduler + Event Bus (Week 3) ✅

**Scope:** Time, ticks, event log, pub/sub.

**Tasks:**
- [x] `GameClock` with phases
- [x] `Scheduler` (pause, step, speed)
- [x] `EventBus` + `EventLog`
- [x] `SimEvent` types (subset)
- [x] Tick loop bridge (no React yet)

**Deliverables:**
- [x] Headless sim runs N ticks
- [x] Events append to log

**Exit criteria:** Golden test — 100 ticks, stable hash.

**Stop point:** Review event architecture.

---

### M3 — Character Components + Scenario Loader (Week 4) ✅

**Scope:** Load Sunset Café cast from JSON; no behavior yet.

**Tasks:**
- [x] Personality, Emotion, Goal, Secret components
- [x] `ScenarioLoader` + manifest schema
- [x] `scenarios/sunset-cafe/` data pack
- [x] Spawn characters in default room

**Deliverables:**
- [x] 4 characters loaded from scenario
- [x] Scenario validation tests

**Exit criteria:** Load scenario → 4 entities with full profiles.

**Stop point:** Review scenario data format.

---

### M4 — Relationship Engine (Week 5)

**Scope:** Directed edges, delta formulas, graph queries.

**Tasks:**
- `RelationshipGraph` + `RelationshipUpdateSystem`
- Delta formulas per Event System spec
- State derivation (stable/strained/broken)
- Reputation tags basic
- Tests for insult/betrayal deltas

**Deliverables:**
- Relationship changes on typed events
- Graph export for UI snapshot

**Exit criteria:** Provenance test — every delta has causal event.

**Stop point:** Review relationship tuning constants.

---

### M5 — Memory System (Week 6)

**Scope:** Encoding, decay, recall — no LLM yet.

**Tasks:**
- `MemoryRecord` model
- `MemoryEncodingSystem` + salience filter
- `MemoryDecaySystem` + consolidation
- `MemoryRecallService` ranking
- Misremembering system (rules only)
- Template summaries (no LLM)

**Deliverables:**
- Memories form and decay over days
- Recall returns top-K

**Exit criteria:** Memory tests pass; archived low-importance.

**Stop point:** Review recall limits for LLM readiness.

---

### M6 — Player Influence System (Week 7)

**Scope:** Intent queue, validation, influence resolution — mock parser first.

**Tasks:**
- `PlayerIntent` schema
- Rule-based intent parser (upgrade to LLM in M9)
- `PlayerActionQueueSystem`
- Influence success formula
- Player knowledge ledger

**Deliverables:**
- Player can queue "tell X about Y" actions
- Belief updates with provenance

**Exit criteria:** Player action creates knowledge.gained event chain.

**Stop point:** Review player agency feel.

---

### M7 — Autonomous Behavior (Week 8)

**Scope:** Goals, action selection, movement, conversation initiation.

**Tasks:**
- `GoalPlanningSystem` (rule-based)
- `ActionSelectionSystem`
- `MovementSystem` between POIs
- `ConversationInitSystem`
- `PerceptionSystem` for witnesses
- Rumour engine basic

**Deliverables:**
- Headless run: characters talk and move autonomously
- Event log shows emergent interactions

**Exit criteria:** 1-hour headless sim produces ≥10 events without player.

**Stop point:** Review autonomy vs chaos balance.

---

### M8 — AI Layer Foundation (Week 9)

**Scope:** LLM providers, context assembler, moderation stub.

**Tasks:**
- `LLMProvider` interface + Mock + OpenAI
- `ContextAssembler`
- `PromptBuilder` v1
- Zod output schemas
- `OutputValidator` + ClaimScanner basic
- Supabase edge function stub (local)

**Deliverables:**
- Mock dialogue generation end-to-end
- Context bundles snapshot-tested

**Exit criteria:** No ground truth leaks in character bundles (automated lint).

**Stop point:** Review prompt architecture.

---

### M9 — Dialogue Pipeline (Week 10)

**Scope:** Full conversation with LLM utterances; player intent LLM parsing.

**Tasks:**
- `DialoguePipeline` async queue
- `InteractionResolutionSystem` integration
- LLM player intent parser
- Utterance classifier (rules)
- Typing/waiting diegetic state
- Moderation integration

**Deliverables:**
- Characters speak with personality-consistent lines
- Player NL input works

**Exit criteria:** 30-min playtest with coherent multi-turn conversation.

**Stop point:** Review dialogue quality and latency.

---

### M10 — Drama Summary + Story Card (Week 11)

**Scope:** Session end recap, share card image.

**Tasks:**
- `DramaSummaryGenerator`
- Event log export for recap
- Story card renderer (Canvas or Satori)
- Copy/share buttons

**Deliverables:**
- End session → title + summary + card PNG

**Exit criteria:** Summary readable without game context.

**Stop point:** Review shareability.

---

### M11 — 3D Scene + Characters (Week 12)

**Scope:** R3F café, character avatars, camera.

**Tasks:**
- `SunsetCafeScene` greybox → styled
- Character avatars with mood tints
- Warm lighting rig
- Camera focus modes
- Transform sync from sim

**Deliverables:**
- Playable 3D view with moving characters

**Exit criteria:** 60fps on mid-tier laptop.

**Stop point:** Review art direction match.

---

### M12 — UI Shell + Panels (Week 13)

**Scope:** Full layout per UI/UX Guidelines.

**Tasks:**
- GameLayout grid
- Character panel, relationship graph, dialogue strip
- Player input bar
- Event toasts
- Pause/settings
- Onboarding flow

**Deliverables:**
- Complete UI driving from Zustand snapshot

**Exit criteria:** Accessibility keyboard nav works.

**Stop point:** Review premium UI feel.

---

### M13 — Audio Director (Week 14)

**Scope:** Howler integration, adaptive music layers.

**Tasks:**
- Location ambient loop
- Tension layer on dramaScore
- SFX for message sent, major event
- Volume settings

**Deliverables:**
- Audio responds to simulation events

**Exit criteria:** No audio-only information.

**Stop point:** Review mix levels.

---

### M14 — Scenario Integration (Week 15)

**Scope:** Full Sunset Café tuning, pressure curve, playtest fixes.

**Tasks:**
- Final character seeds and secrets
- Pressure curve tuning
- 50 automated sim runs analysis
- Provenance audit CI gate

**Deliverables:**
- Shippable love triangle scenario

**Exit criteria:** GDD 11.8 success criteria met.

**Stop point:** Review scenario drama distribution.

---

### M15 — Backend (Week 16)

**Scope:** Supabase saves, LLM proxy, auth optional.

**Tasks:**
- Supabase schema + RLS
- Edge function `llm-complete`
- Cloud save sync
- Rate limiting

**Deliverables:**
- Cloud save works; API keys hidden

**Exit criteria:** Security checklist TDD 12.10.

**Stop point:** Review infra costs.

---

### M16 — Polish, QA, Beta (Week 17–18)

**Scope:** Bug bash, performance, beta release.

**Tasks:**
- Performance profiling
- E2E Playwright suite
- Content moderation live
- Beta landing page
- Final art polish pass

**Deliverables:**
- Public beta URL
- Known issues list

**Exit criteria:** GDD 19.6 qualitative playtest pass.

**Stop point:** Launch decision.

---

## 5. Team Roles (Suggested)

| Role | Responsibilities |
|------|------------------|
| **Engine Lead** | ECS, simulation, systems |
| **AI Lead** | Prompts, LLM pipeline, validation |
| **Frontend Lead** | React, R3F, UI |
| **Design** | Scenario tuning, UX, art direction |
| **QA** | Provenance audits, playtests |

Solo dev: wear all hats sequentially per milestones.

---

## 6. Risk Mitigation Timeline

| Week | Risk Review |
|------|-------------|
| 3 | Event system complexity |
| 7 | Player influence feel |
| 8 | Autonomous chaos level |
| 10 | LLM latency/cost |
| 14 | Art scope |
| 16 | Security |

---

## 7. Definition of Done (Global)

Every milestone must satisfy:

- [ ] Code follows `.cursorrules`
- [ ] Files ≤300 lines (components ≤150)
- [ ] Unit tests for new systems
- [ ] No LLM state mutation paths
- [ ] Documentation updated if architecture changed
- [ ] Demoable increment
- [ ] **Stop — written summary + tradeoffs — await approval**

---

## 8. Post-Vertical-Slice Roadmap

| Priority | Feature |
|----------|---------|
| P1 | Second scenario pack |
| P2 | Dev mode debug overlay |
| P3 | Replay highlights |
| P4 | Scenario editor tool |
| P5 | Web worker sim migration |
| P6 | Mobile layout |

---

## 9. Approval Gates

| Gate | Required Approval |
|------|-------------------|
| G0 | Preproduction docs (this package) |
| G1 | After M2 — core architecture |
| G2 | After M7 — simulation without LLM |
| G3 | After M9 — full AI integration |
| G4 | After M16 — beta launch |

---

## 10. Current Status

**Phase:** M8 complete  
**Next step:** Approve M9 — Dialogue Pipeline  
**Blocked on:** Stakeholder approval before M9  

---

*M8 delivered. Do not begin M9 until explicit approval is recorded.*
