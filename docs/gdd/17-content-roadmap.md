# Chapter 17: Content Roadmap & Scenarios

## 17.1 Content Strategy

Engine first. Scenarios are **data packs** — new JSON/YAML + art assets + audio stubs.

Never fork code per scenario.

## 17.2 Vertical Slice (M0–M8)

- **The Sunset Café Triangle** — 4 characters, 1 location cluster, 5 days

## 17.3 Post-Launch Scenario Pack Ideas

| Scenario | Cast | Tension Vector | Days |
|----------|------|----------------|------|
| **Open Office** | 5 coworkers | Credit theft, layoff fear | 7 |
| **Family Dinner** | 6 relatives | Inheritance, old grudges | 3 |
| **Dorm Floor** | 8 students | Popularity, exclusion | 10 |
| **Wedding Week** | 7 wedding party | Commitment, cold feet | 5 |
| **Small Town Gazette** | 6 townsfolk | Reputation, scandal | 14 |

## 17.4 Scenario Pack Structure

```
scenarios/
  sunset-cafe/
    manifest.json
    characters/
    locations/
    events-triggers.json
    pressure-curve.json
    assets/
    prompts/
```

## 17.5 Modding Vision (Year 2)

- Scenario editor (web tool)
- Custom personality templates
- Export/import community packs
- Validation linter (provenance rules, balance checks)

## 17.6 Character Archetype Library

Reusable personality seeds:

- *The Manipulator*
- *The Peacemaker*
- *The Chaos Agent*
- *The Secret Keeper*

Designers drag archetypes into scenario cast.

## 17.7 Live Ops (Optional)

Weekly **community seed challenge** — same scenario, shared seed, compare summaries.

Not competitive esports — collaborative storytelling.

## 17.8 IP & Originality

All characters original. No licensed IP in core product.

## 17.9 Localization of Content

Scenario writing in English first. Translation pipeline for UI + LLM prompt localization.

Simulation IDs remain English internally.

## 17.10 Content QA Process

Each scenario pack requires:

1. 50 automated sim runs ( varied seeds)
2. Provenance audit pass
3. Drama score distribution chart
4. Manual playtest (10 sessions)

Ship threshold: no broken states; ≥70% sessions hit drama threshold.
