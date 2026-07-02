# Chapter 9: Daily Simulation & Scheduling

## 9.1 Time Model

| Unit | Real Duration (configurable) | Use |
|------|------------------------------|-----|
| Tick | 1–5 sim minutes | Atomic simulation step |
| Phase | Morning / Afternoon / Evening / Night | Goal replanning boundaries |
| Day | 4 phases | UI header, memory timestamps |
| Session | 3–7 days (scenario) | Vertical slice length |

Clock display: **Day 4 · 8:15 PM** (top-left HUD)

## 9.2 Daily Morning Phase

Each character runs `MorningPlanner`:

```
1. Evaluate unmet needs (social, emotional, practical)
2. Review urgent memories / secrets stress
3. Check goal stack
4. Output: PrimaryGoal + SecondaryGoal for phase
```

Example output:

- Emma: *Find out if Jake lied about last night*
- Jake: *Keep Emma and Liam apart at the café*
- Liam: *Confess feelings if alone with Emma*

Goals visible in left panel (approximate phrasing — LLM polishes display string from structured goal).

## 9.3 Needs System (Lightweight)

Not full Sims survival — **social-emotional needs only** for v1:

| Need | Decay | Satisfied By |
|------|-------|--------------|
| Social contact | Daily | Conversations |
| Emotional security | Event-driven | Reassurance, trust repair |
| Autonomy | When controlled | Independent actions |
| Status | Scenario-dependent | Public wins, reputation |

Unmet needs increase neurotic behavior and impulsiveness.

## 9.4 Action Selection

Characters in active location run `ActionSelector`:

Candidate actions:

- Initiate conversation with X
- Move to adjacent room/POI
- Passive activity (coffee, phone) — mood modifier
- Avoid character Y
- Investigate (if suspicious goal)

Scoring:

```
score(action) = goalAlignment + needSatisfaction + personalityBias - riskPenalty
```

Winner executes; ties broken by seeded RNG.

## 9.5 Conversation Formation

When two characters co-locate and at least one has social goal targeting the other:

1. Create `ConversationSession`
2. Turn-based utterance exchange (2–8 turns typical)
3. Topics from shared memories, goals, rumours
4. Witnesses in room receive observation events

## 9.6 Reaction Pipeline

After utterance or action:

```
Perception → Emotion spike → Relationship delta → Memory encode → Event emit
```

Reactions may interrupt conversation (walk away, outburst).

## 9.7 Scheduler Architecture

| Job | Frequency |
|-----|-----------|
| `TickScheduler` | Every sim tick |
| `PhaseTransition` | Phase boundaries |
| `DayTransition` | Sleep consolidation, goal refresh |
| `DecayPass` | Memory + mood baseline |
| `RumourPropagation` | 1× per phase |

## 9.8 Location & Presence

Rooms define:

- Capacity, privacy level, witness count
- Affordances (sit, drink, private corner)
- Who can overhear (adjacent room muffled audio flag)

Characters path between POIs (simple nav mesh — no complex city v1).

## 9.9 Autonomy vs Player Queue

Player-injected actions insert into target character's **incoming message queue** processed at next appropriate tick.

Autonomous simulation **never pauses** except player pause mode.

## 9.10 Evening Wind-Down

Night phase:

- Reduced social initiation probability
- Secret stress dreams (optional flavour text)
- Memory consolidation pass
- Relationship "cooling" unless high arousal events

## 9.11 Scenario Pacing

Love triangle scenario applies **pressure curves**:

| Day | System Pressure |
|-----|-----------------|
| 1 | Introductions, baseline relationships |
| 2–3 | Rumours enabled, jealousy triggers easier |
| 4–5 | Secret slip thresholds lowered |
| 6–7 | Confrontation likelihood peak |

Pressure is modifier on thresholds — not forced events.

## 9.12 Save Checkpoints

Auto-save at day boundaries + before major events.

Save contains full simulation state — not LLM context.
