# Project Chimera

**AI-powered emergent social simulation engine** — the love triangle is the first scenario, not the product.

Every character has personality, memory, emotions, goals, relationships, secrets, and reputation. Stories emerge from systems. Nothing is scripted.

---

## Prerequisites

- **Node.js** 20+
- **npm** 10+ (or pnpm if you prefer — update CI accordingly)

---

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local   # Windows: copy .env.example .env.local

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm test` | Run Vitest once |
| `npm run test:watch` | Vitest watch mode |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript strict check |
| `npm run format` | Prettier write |

---

## Project Structure

```
src/
  core/          # ECS, simulation, scheduler, events (source of truth)
  ai/            # LLM pipelines — expression only, never owns state
  characters/    # Personality, relationships, goals
  game/          # Scenarios, scenes, rooms
  components/    # React UI
  hooks/         # React ↔ simulation bridge
  stores/        # Zustand UI snapshots
  types/         # Shared TypeScript types
  utils/         # Pure helpers
scenarios/       # Data packs (JSON)
docs/            # GDD, TDD, system specs
```

See [`docs/tdd/02-folder-structure.md`](docs/tdd/02-folder-structure.md) for full architecture.

---

## Development Milestones

Work proceeds **one milestone at a time**. See [`docs/Project-Development-Plan.md`](docs/Project-Development-Plan.md).

| Milestone | Status |
|-----------|--------|
| PRE — Preproduction docs | ✅ Complete |
| M0 — Project setup | ✅ Complete |
| M1 — ECS + World State | ✅ Complete |
| M2 — Scheduler + Event Bus | ✅ Complete |
| **M8 — AI Layer Foundation** | ✅ Complete |
| M9 — Dialogue Pipeline | Pending approval |

---

## Core Principles

1. **Simulation owns state** — LLM generates dialogue only
2. **Information has provenance** — characters never magically know facts
3. **Emergence over scripting** — no dialogue trees
4. **Files ≤ 300 lines** — components ≤ 150 lines

Full rules: [`.cursorrules`](.cursorrules)

---

## Documentation

- [Preproduction index](docs/README.md)
- [Game Design Document](docs/gdd/00-table-of-contents.md)
- [Technical Design Document](docs/tdd/00-table-of-contents.md)

---

## License

Private — all rights reserved.
