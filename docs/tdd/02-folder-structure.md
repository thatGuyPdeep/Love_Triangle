# TDD Chapter 2: Folder Structure & Module Boundaries

## 2.1 Repository Layout

```text
Love_Triangle/
├── docs/                          # Preproduction (this folder)
├── src/
│   ├── core/
│   │   ├── engine/                # App bootstrap, game loop bridge
│   │   ├── simulation/            # Systems, rules executors
│   │   ├── ecs/                   # Entity, Component, System registry
│   │   ├── world/                 # WorldState, locations, clock
│   │   ├── events/                # EventBus, event types
│   │   └── scheduler/             # Tick, phase, day scheduling
│   ├── ai/
│   │   ├── prompts/               # Template strings, builders
│   │   ├── dialogue/              # Utterance generation pipeline
│   │   ├── planning/              # Goal/reasoning assist (optional LLM)
│   │   ├── memory/                # Summary generation (LLM side)
│   │   ├── emotions/              # Emotion label phrasing helpers
│   │   └── reasoning/             # Inner monologue generation
│   ├── characters/
│   │   ├── personality/           # OCEAN, attachment, values
│   │   ├── relationships/         # Edge models, queries
│   │   ├── reputation/            # Tag models
│   │   ├── goals/                 # Goal stack types
│   │   └── traits/                # Secondary traits
│   ├── game/
│   │   ├── scenes/                # R3F scene compositions
│   │   ├── rooms/                 # Room configs, affordances
│   │   ├── interactions/          # Conversation session logic
│   │   └── quests/                # DEPRECATED NAME — scenario objectives only
│   ├── components/
│   │   ├── ui/                    # Buttons, panels, inputs
│   │   ├── layout/                # Shell, grid
│   │   └── overlays/              # Modals, toasts
│   ├── hooks/                     # useSimulation, useCharacter, etc.
│   ├── stores/                    # Zustand slices
│   ├── assets/                    # Re-export paths; binaries in /public
│   ├── types/                     # Shared TS types
│   └── utils/                     # Pure helpers
├── scenarios/
│   └── sunset-cafe/               # First scenario data pack
├── public/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .cursorrules
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 2.2 File Size Limits (Hard Rule)

| Artifact | Max Lines |
|----------|-----------|
| Any source file | 300 |
| React component | 150 |
| System class | 200 |

Split when approaching limit. Prefer composition over long files.

## 2.3 Module Dependency Rules

```
components/ → hooks/ → stores/ → core/simulation (read-only snapshots)
core/simulation → core/ecs, core/events, characters/* (types + pure logic)
core/simulation → MUST NOT import ai/, components/, hooks/
ai/ → may import types/, characters/ types, core/events (read-only exports)
game/ → core/, components/, hooks/
```

**Forbidden:**
- `core/` importing `react`
- `ai/` importing `zustand`
- Circular imports between systems (use EventBus)

## 2.4 Public API per Module

Each module exposes `index.ts` barrel exporting only public types/functions.

Internal helpers stay private (no barrel export).

## 2.5 Scenario Data Pack Boundary

Scenarios never import engine internals. Engine loads scenarios via `ScenarioLoader` interface:

```typescript
interface ScenarioManifest {
  id: string;
  version: string;
  characters: CharacterDefinition[];
  locations: LocationDefinition[];
  pressureCurve: PressureConfig;
  initialSeeds: SimulationSeed;
}
```

## 2.6 Naming Conventions

| Item | Convention |
|------|------------|
| Systems | `*System.ts` — e.g. `MemoryDecaySystem` |
| Components (ECS) | `*Component.ts` |
| React components | PascalCase `RelationshipGraph.tsx` |
| Hooks | `use*.ts` |
| Events | PascalCase nouns `RelationshipChangedEvent` |
| Stores | `*Store.ts` |

## 2.7 Comments Policy

Comment **WHY**, never **WHAT**.

```typescript
// Bad: increment trust by delta
// Good: agreeableness dampens betrayal impact — see GDD 8.3
```

## 2.8 Test Colocation

Unit tests adjacent: `MemoryDecaySystem.test.ts` next to `MemoryDecaySystem.ts`  
OR under `tests/unit/` mirroring path — pick one in M0, stay consistent.

## 2.9 Config Files

| File | Purpose |
|------|---------|
| `vite.config.ts` | Build |
| `tsconfig.json` | Strict TS |
| `.env.local` | API keys (gitignored) |
| `supabase/` | Migrations, edge functions |

## 2.10 Growth Path to 100k LOC

- Strict module boundaries prevent spaghetti
- Systems register via plugin array — new file, one registration line
- Scenario packs add content without code growth
- Shared `types/` prevent duplication
