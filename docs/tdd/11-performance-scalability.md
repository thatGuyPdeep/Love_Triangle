# TDD Chapter 11: Performance & Scalability

## 11.1 Scale Targets

| Dimension | Vertical Slice | Engine Max (design) |
|-----------|----------------|---------------------|
| Characters | 4–5 | 50 |
| Locations | 3 | 20 |
| Sim ticks/session | ~2000 | 10000 |
| Memories/character | ~100 active | 500 archived |
| Event log/session | ~500 | 5000 |

## 11.2 Simulation Performance

- O(n²) relationship updates acceptable at n=50 with sparse event-driven updates
- Only affected edges recalculate on events — not full graph each tick
- Memory recall O(k log n) with indexed heap by importance

## 11.3 LLM Scalability

Bottleneck is API latency/cost — not CPU.

Mitigations:

- Async queue
- NPC-NPC dialogue simplified or template-only for background
- Aggressive summarization

## 11.4 Client Memory

Target heap < 200MB during session.

Event log compaction prevents unbounded JSON growth.

## 11.5 Web Worker Migration

Phase 2: move `simulationStep` to worker.

Main thread: render + UI only.

## 11.6 Database Scaling

JSONB saves may grow large — compress before insert.

Partition `llm_usage_log` by month.

## 11.7 CDN & Assets

Static assets on Vercel CDN.

Lazy-load scenario assets.

## 11.8 Caching Strategy

| Cache | Invalidation |
|-------|--------------|
| Memory summaries | Event id |
| History compression | Edge version |
| LLM voice samples | Prompt version |

## 11.9 Profiling Tools

- Chrome Performance tab for React/R3F
- Custom `SystemProfiler` wrapper in dev
- Lighthouse for load time

## 11.10 Horizontal Scaling (Backend)

Edge functions auto-scale.

Postgres connection pooling via Supabase Supavisor.

## 11.11 Degradation Modes

| Load | Behavior |
|------|----------|
| High LLM queue | Slow sim + message |
| Low-end GPU | Reduce shadows, simpler post |
| Offline | Local sim only, no summary LLM |

## 11.12 Future: Batch Simulation

For balance testing — headless runner executing 1000 sessions on server farm.

Output drama score distributions.
