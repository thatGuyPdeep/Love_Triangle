# Project Chimera — Preproduction Documentation

> **Working Title:** Project Chimera  
> **Product:** AI-Powered Emergent Social Simulation Engine  
> **First Scenario:** Love Triangle (proof-of-concept vertical slice)

This folder contains all preproduction documentation required before implementation begins. **No code should be written until architecture is approved and Milestone 0 (Project Setup) is explicitly started.**

---

## Document Index

### Primary Design Documents

| Document | Location | Approx. Length | Purpose |
|----------|----------|----------------|---------|
| **Game Design Document** | [gdd/](gdd/) | ~50 pages | Player experience, systems design, scenarios, MDA, growth |
| **Technical Design Document** | [tdd/](tdd/) | ~30 pages | Architecture, ECS, data flow, stack, testing, scalability |
| **Project Development Plan** | [Project-Development-Plan.md](Project-Development-Plan.md) | ~15 pages | Milestones, timeline, dependencies, approval gates |

### System Specifications

| Document | Location | Purpose |
|----------|----------|---------|
| **AI Character Architecture** | [systems/AI-Character-Architecture.md](systems/AI-Character-Architecture.md) | LLM boundaries, reasoning pipeline, prompt contracts |
| **Simulation Rules** | [systems/Simulation-Rules.md](systems/Simulation-Rules.md) | Deterministic world logic, tick model, information flow |
| **Memory System** | [systems/Memory-System.md](systems/Memory-System.md) | Encoding, decay, misremembering, recall constraints |
| **Relationship Engine** | [systems/Relationship-Engine.md](systems/Relationship-Engine.md) | Pairwise metrics, graph updates, social dynamics |
| **Event System** | [systems/Event-System.md](systems/Event-System.md) | Event bus, causality, rumours, emergent events |

### Presentation & Production

| Document | Location | Purpose |
|----------|----------|---------|
| **UI/UX Guidelines** | [UI-UX-Guidelines.md](UI-UX-Guidelines.md) | Layout, interaction patterns, premium UI standards |
| **Art Direction Guide** | [Art-Direction-Guide.md](Art-Direction-Guide.md) | Visual language, lighting, typography, references |

### Engineering Standards

| Document | Location | Purpose |
|----------|----------|---------|
| **.cursorrules** | [../.cursorrules](../.cursorrules) | Project-wide coding, architecture, and AI assistant rules |

---

## Core Principles (All Documents)

1. **Simulation is source of truth** — The LLM never owns game state.
2. **Emergence over scripting** — No hardcoded stories, dialogue trees, or magical knowledge.
3. **Information has provenance** — Characters only know what they observed, were told, or inferred.
4. **Modular ECS-inspired architecture** — SOLID, testable, no god classes.
5. **Milestone-driven delivery** — One system at a time; stop and review after each milestone.

---

## Approval Workflow

```
Preproduction Docs (this folder)
        ↓
Architecture Review & Approval
        ↓
Milestone 0: Project Setup
        ↓
Milestone 1+: One system per milestone
        ↓
Stop → Explain → Wait for approval → Continue
```

---

## Source Material

These documents synthesize requirements from:

- Product vision conversations (`chat _prompt.md`)
- Architecture constraints (ECS, SOLID, simulation-first)
- Art references (Persona 5, Firewatch, Coffee Talk, Disco Elysium, Life is Strange)
- Tech stack decisions (React, R3F, Zustand, Supabase, LLM structured outputs)

---

*Last updated: July 2026*
