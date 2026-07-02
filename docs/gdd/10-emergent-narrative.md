# Chapter 10: Emergent Narrative & Events

## 10.1 Definition

**Emergent narrative** = coherent story arc arising from system interactions without pre-authored plot graph.

Project Chimera generates:

- Rumours
- Breakups / reconciliations
- Friendships / alliances
- Arguments / cold wars
- Confessions
- Betrayals
- Revenge arcs
- Forgiveness arcs

No quest designer wrote "Scene 7: The Betrayal." The Betrayal **emerged**.

## 10.2 Event Taxonomy

| Category | Examples | Source |
|----------|----------|--------|
| **Social** | Conversation started, insult, compliment | Interaction system |
| **Information** | Rumour created, secret leaked, fact learned | Knowledge system |
| **Emotional** | Mood breakdown, jealousy spike | Emotion engine |
| **Relationship** | Trust collapse, love confession | Relationship engine |
| **Player** | Player lie detected, advice followed | Player action resolver |
| **Environmental** | Character entered room, storm (future) | World system |

## 10.3 Event Record

```typescript
interface SimEvent {
  id: EventId;
  type: EventType;
  timestamp: GameTime;
  actors: CharacterId[];
  witnesses: CharacterId[];
  locationId: string;
  payload: Record<string, unknown>;
  causalParentId?: EventId;
  visibility: 'public' | 'private' | 'secret';
}
```

All events append-only to **World Event Log** — source of truth for recap generator.

## 10.4 Causality Chains

Events link via `causalParentId`:

```
Player tells Mia rumour → Mia tells Emma → Emma confronts Jake → Jake reveals secret → Liam hears
```

Recap generator walks chain for narrative summary.

## 10.5 Rumour System (Gameplay)

**Creation triggers:**

- Player rumour action
- Character gossip action (personality-weighted)
- Misinterpreted observation

**Propagation:**

- Each phase, rumour may spread to adjacent trust relationships
- Distortion increases per hop
- Counter-rumours possible

**Belief resolution:**

- Characters accept/reject based on trust, evidence, bias
- Rejection may damage relationship with rumour source

## 10.6 Climax Detection (Soft)

No scripted climax. System tracks **drama intensity score**:

```
dramaScore = weighted sum(recent relationship deltas, secret reveals, confrontations)
```

When score peaks, UI subtle pulse + recap suggests "turning point" in summary.

## 10.7 Story Beats (Emergent, Not Scripted)

Common emergent beats in playtests (target outcomes, not guarantees):

1. **Triangle visible** — player recognizes three-way tension
2. **First fracture** — trust drop between pair
3. **Information war** — competing rumours
4. **Secret pressure** — someone near slip
5. **Confrontation** — semi-public argument
6. **Realignment** — new alliance or isolation
7. **Aftermath** — reputation settles; relationships in new equilibrium

## 10.8 Failure of Emergence (Risk)

If simulation too quiet:

- Scenario pressure modifiers increase
- Characters with unmet social needs forced to initiate (soft nudge)

If simulation too chaotic:

- Cooldown periods after major events
- Conscientious characters de-escalate

Both tunable without new code via scenario config.

## 10.9 LLM Role in Narrative

LLM **describes** events in dialogue and recap — does not **declare** them.

Bad: *"I'm breaking up with you"* because LLM felt dramatic.

Good: Simulation sets `RelationshipState = Broken` → LLM expresses breakup within that constraint.

## 10.10 Meta-Narrator (Drama Summary Only)

End-of-session LLM receives **event log + key relationship snapshots** — produces shareable prose.

This is the one place omniscient narration is allowed — **outside** simulation.

## 10.11 Replay Value

Different seeds + player influence → different event chains.

Same seed + same player actions → reproducible outcomes (deterministic sim).
