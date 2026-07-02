# TDD Chapter 1: Architecture Overview

## 1.1 System Context Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         PLAYER (Browser)                        │
│  React UI │ R3F 3D View │ NL Input │ Zustand Stores             │
└────────────────────────────┬────────────────────────────────────┘
                             │ actions / subscriptions
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CLIENT SIMULATION CORE                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │ Scheduler│→ │ Systems  │→ │ EventBus │→ │ WorldState│        │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
│       ↑              ↑              ↑                           │
│  ┌────┴──────────────┴──────────────┴────┐                     │
│  │           ECS Entity Registry           │                     │
│  └─────────────────────────────────────────┘                     │
└────────────────────────────┬────────────────────────────────────┘
                             │ structured requests (no state write)
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AI SERVICE LAYER                            │
│  Intent Parser │ Dialogue Gen │ Reasoning │ Summary Gen          │
│  (LLM API via Supabase Edge or direct with proxy)               │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      PERSISTENCE (Supabase)                      │
│  PostgreSQL saves │ Auth │ Edge Functions │ Realtime (future)  │
└─────────────────────────────────────────────────────────────────┘
```

## 1.2 Architectural Style

**Hybrid ECS + Clean Architecture:**

- **ECS** for simulation entities and systems (performance, composability)
- **Clean layers** for AI, UI, and infrastructure (testability, swapability)
- **Event-driven** communication between systems (no god orchestrator)

## 1.3 SOLID Mapping

| Principle | Application |
|-----------|-------------|
| **S** Single Responsibility | One system per file: `MemoryDecaySystem`, not `CharacterManager` |
| **O** Open/Closed | New scenarios via data; new systems register without modifying core loop |
| **L** Liskov Substitution | `LLMProvider` interface; swap OpenAI/Anthropic/mock |
| **I** Interface Segregation | Systems read only needed component queries |
| **D** Dependency Inversion | Systems depend on `IEventBus`, `IClock`, not concrete singletons |

## 1.4 Layer Responsibilities

| Layer | Path | Responsibility |
|-------|------|----------------|
| **Core Engine** | `src/core/` | ECS, scheduler, event bus, clock |
| **Simulation** | `src/core/simulation/` | Rules, systems, world state |
| **AI** | `src/ai/` | LLM prompts, parsers, dialogue pipeline |
| **Characters** | `src/characters/` | Personality, relationships, goals data models |
| **Game** | `src/game/` | Scenarios, scenes, rooms, interactions |
| **Components** | `src/components/` | React UI |
| **Hooks** | `src/hooks/` | Bridge React ↔ simulation |
| **Stores** | `src/stores/` | Zustand UI/sim snapshot stores |

## 1.5 Data Flow (Single Tick)

```
1. Scheduler fires TickEvent
2. Systems run in priority order (see Simulation Rules)
3. Systems emit domain events (RelationshipChanged, MemoryFormed)
4. EventBus delivers to subscribers (UI store, AudioDirector, AI queue)
5. If dialogue needed → AI layer requests utterance with READ-ONLY context
6. Utterance returned → DialogueSystem applies as InteractionEvent
7. WorldState snapshot version incremented
8. UI hooks diff and render
```

## 1.6 LLM Boundary Contract

**LLM MAY:**
- Parse player text to `PlayerIntent` JSON
- Generate dialogue lines given immutable context bundle
- Generate memory summary text given event record
- Generate session recap prose given event log export

**LLM MAY NOT:**
- Directly set relationship values
- Create memories without `MemoryEncodingSystem` approval
- Introduce facts not in provided context bundle
- Bypass moderation layer

Enforcement: All LLM outputs parsed through **Zod schemas**; invalid → retry or fallback.

## 1.7 Determinism Strategy

- Seeded `AleatoryRNG` service injected into systems
- All stochastic rolls log `{ seed, rollId, outcome }`
- Same seed + same player actions = same outcome (LLM temperature 0 for regression tests; higher for production)

## 1.8 No God Classes — Banned Patterns

| Banned | Replacement |
|--------|-------------|
| `GameManager` doing everything | `Scheduler` + registered `System`s |
| `Character` 2000-line class | Components: `PersonalityComp`, `MemoryComp` |
| `LLMService` mutating state | `DialogueGenerator` returns strings only |
| Global mutable singletons | DI container or explicit app context |

## 1.9 Milestone Alignment

Architecture implemented incrementally — see [Project Development Plan](../Project-Development-Plan.md). No layer skipped.

## 1.10 Technology Stack Summary

| Concern | Choice |
|---------|--------|
| UI | React 18+, TypeScript, Vite |
| 3D | Three.js, React Three Fiber, Drei |
| Physics | Rapier (lightweight, optional v1) |
| UI motion | Framer Motion |
| 3D motion | React Spring |
| State | Zustand |
| Backend | Supabase (Postgres, Auth, Edge Functions) |
| AI | OpenAI or Anthropic via abstraction |
| Audio | Howler.js |
| Deploy | Vercel + Supabase |
| Testing | Vitest, Testing Library, Playwright |
