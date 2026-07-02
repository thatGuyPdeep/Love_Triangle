# Technical Design Document — Table of Contents

**Project:** Project Chimera  
**Document Version:** 1.0  
**Status:** Preproduction — Pending Approval  

---

## Document Purpose

This Technical Design Document (TDD) specifies the software architecture, module boundaries, data flow, tech stack, testing strategy, and scalability plan for the emergent social simulation engine.

**Principle:** The simulation owns state. The LLM is a stateless expression layer.

---

## Chapters

| # | Chapter | File |
|---|---------|------|
| 1 | Architecture Overview | [01-architecture-overview.md](01-architecture-overview.md) |
| 2 | Folder Structure & Module Boundaries | [02-folder-structure.md](02-folder-structure.md) |
| 3 | ECS & Entity Model | [03-ecs-entity-model.md](03-ecs-entity-model.md) |
| 4 | Simulation Loop & Scheduler | [04-simulation-scheduler.md](04-simulation-scheduler.md) |
| 5 | World State & Persistence | [05-world-state-persistence.md](05-world-state-persistence.md) |
| 6 | AI Integration Layer | [06-ai-integration.md](06-ai-integration.md) |
| 7 | Frontend & 3D Pipeline | [07-frontend-3d.md](07-frontend-3d.md) |
| 8 | Backend & Infrastructure | [08-backend-infra.md](08-backend-infra.md) |
| 9 | Data Schemas & API Contracts | [09-data-schemas.md](09-data-schemas.md) |
| 10 | Testing Strategy | [10-testing-strategy.md](10-testing-strategy.md) |
| 11 | Performance & Scalability | [11-performance-scalability.md](11-performance-scalability.md) |
| 12 | Security & Privacy | [12-security-privacy.md](12-security-privacy.md) |
| 13 | DevOps & Deployment | [13-devops-deployment.md](13-devops-deployment.md) |
| 14 | Technical Risk Register | [14-technical-risks.md](14-technical-risks.md) |

---

## Related System Specs

- [Simulation Rules](../systems/Simulation-Rules.md)
- [AI Character Architecture](../systems/AI-Character-Architecture.md)
- [Memory System](../systems/Memory-System.md)
- [Relationship Engine](../systems/Relationship-Engine.md)
- [Event System](../systems/Event-System.md)

---

## Revision History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | July 2026 | Initial TDD |
