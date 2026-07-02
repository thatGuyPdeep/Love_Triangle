# Chapter 8: Relationships & Social Graph

## 8.1 Graph Model

Directed weighted multigraph:

- **Nodes:** Characters (+ optional PlayerProxy node)
- **Edges:** Pairwise relationship vectors (A→B may differ from B→A)

## 8.2 Relationship Dimensions

Each directed edge stores:

| Metric | Range | Meaning |
|--------|-------|---------|
| **Trust** | 0–100 | Belief in honesty and reliability |
| **Love** | 0–100 | Romantic/platonic affection (scenario-tagged) |
| **Fear** | 0–100 | Intimidation or social threat |
| **Respect** | 0–100 | Admiration for competence/character |
| **Attraction** | 0–100 | Physical/romantic pull |
| **Jealousy** | 0–100 | Rivalry pain toward target's other bonds |
| **Suspicion** | 0–100 | Belief target hides something |
| **Dependency** | 0–100 | Emotional/practical reliance |
| **Debt** | 0–100 | Social obligation (favor owed) |
| **Familiarity** | 0–100 | Comfort from time spent |

Plus metadata:

- `HistorySummary`: rolling text (LLM-updated weekly)
- `LastInteraction`: timestamp
- `InteractionCount`: integer
- `Tags`: `#ex`, `#coworker`, `#rival`

## 8.3 Update Rules (High Level)

Relationship changes come **only** from:

1. Resolved interaction outcomes
2. Observed behaviors (witnessing flirtation)
3. Rumour acceptance/rejection
4. Gift/favor actions
5. Betrayal events (hard-coded thresholds on trust)

**Formula pattern:**

```
delta = baseEventImpact * personalityModifiers * contextModifiers
newValue = clamp(oldValue + delta, 0, 100)
```

Exact formulas in Relationship Engine technical doc.

## 8.4 Asymmetry Is Required

Emma may Love Jake 85 while Jake Loves Emma 60. UI shows directed arrows or split bars.

Asymmetry drives drama.

## 8.5 Relationship Thresholds (Emergent Events)

| Condition | Potential Event |
|-----------|-----------------|
| Trust < 20 + Suspicion > 60 | Confrontation |
| Love > 75 + Fear > 50 | Toxic attachment behavior |
| Jealousy > 70 | Surveillance/stalking actions |
| Respect + Trust high | Alliance formation |
| Dependency high + Love dropping | Breakup devastation |

Thresholds are scenario-tunable constants — not scripted scenes.

## 8.6 Reputation System

Separate from dyadic relationships:

Each character maintains **tags with weights per observer**:

```typescript
interface ReputationView {
  observerId: CharacterId;
  subjectId: CharacterId;
  tags: Record<ReputationTag, number>; // e.g. Honest: 0.7, Flirt: 0.4
}
```

Tags (examples): `Honest`, `Funny`, `Dangerous`, `Reliable`, `Flirt`, `Manipulator`, `Coward`, `Leader`, `Gossip`

**Key design rule:** Reputations disagree. Emma thinks Jake is `Reliable`; Liam thinks Jake is `Manipulator`.

Updates when observer witnesses or believes events affecting tag definitions.

## 8.7 Social Groups (Future)

Cliques with cohesion score. Love triangle v1 treats full cast as one group.

## 8.8 UI: Relationship Graph Panel

Right panel live graph:

```
Emma ❤️ Jake (72) — Jake 😐 Emma (58)
Jake 😠 Liam (41) — Liam 🤝 Emma (67)
```

Edge color encodings:

| Color | Meaning |
|-------|---------|
| Green | Friendship / high trust |
| Red | Hostility / high fear |
| Pink | Romantic attraction |
| Yellow | Suspicion |
| Blue | Strong trust |

Pulse animation on significant delta.

## 8.9 Collapse & Recovery

Relationships can enter **states**:

- `Stable`, `Strained`, `Broken`, `Recovering`, `Obsessive`

State derived from metric combinations; affects available autonomous actions.

## 8.10 History Compression

Every N in-game days, `HistorySummarizer` condenses interactions into paragraph stored on edge — feeds LLM context without token explosion.

## 8.11 Design Intent

Players should **see** the social fabric rewiring in real time. The graph is not a menu — it is the scoreboard of emergent drama.
