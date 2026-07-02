# Chapter 4: Core Gameplay Loop

## 4.1 Macro Loop

```
┌─────────────────────────────────────────────────────────────┐
│                    ENTER SCENARIO                           │
│         (Love Triangle: cast, location, day 1)              │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    OBSERVE WORLD                            │
│   Characters move, talk autonomously; UI shows moods/goals  │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                 PLAYER INFLUENCE (optional)                 │
│   Natural language: whisper rumour, ask character, lie...   │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              SIMULATION TICK (continuous)                   │
│   Goals → Actions → Conversations → Memory → Relationships  │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  EMERGENT CONSEQUENCES                      │
│   Rumours, confrontations, alliances, revelations           │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              PLAYER ADAPTS / INFLUENCES AGAIN                 │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│         SESSION END (time limit, player quit, climax)       │
│              DRAMA SUMMARY + STORY CARD                       │
└─────────────────────────────────────────────────────────────┘
```

## 4.2 Micro Loop (In-Scene)

Each simulation step (~1–5 in-game minutes):

1. **Scheduler** determines active characters and available actions
2. **Goal System** picks priority goal per character (autonomous)
3. **Action Resolver** selects concrete action (talk, move, idle activity)
4. **Interaction System** pairs characters for conversations if co-located
5. **Dialogue Pipeline** requests LLM utterances constrained by character knowledge
6. **Perception System** records observations for witnesses
7. **Memory System** encodes salient moments
8. **Relationship Engine** updates pairwise metrics
9. **Event Bus** emits events (rumour created, secret leaked, mood spike)
10. **UI Sync** reflects changes in panels and 3D feedback

## 4.3 Player Loop Timing

| Mode | Sim Speed | Player Role |
|------|-----------|-------------|
| **Real-time** | 1× | Continuous observation; input anytime |
| **Pause** | 0× | Inspect characters, plan influence |
| **Step** | Single tick | Tactics/debug |
| **Fast-forward** | 2×–8× | Skip quiet periods; auto-pause on major event |

Default for vertical slice: **Pause-on-major-event** with optional real-time.

## 4.4 Observation Gameplay

Observation is not passive cutscene — it is **information gathering**:

- Overhearing conversations adds player knowledge (separate from character knowledge)
- Relationship graph animates on changes
- Character portraits show mood, current goal, active secret stress
- Environmental staging (who stands near whom, who leaves room upset)

**Player knowledge vs character knowledge:** Player may know more than their influenced characters — creating dramatic irony.

## 4.5 Influence Gameplay

Player submits natural language intent via bottom input bar.

Examples:

- *"Tell Emma that Jake was flirting with Mia yesterday at the café."*
- *"Ask Liam if he still trusts Jake."*
- *"Start a rumour that Emma is planning to leave town."* (player-initiated deception)

**Resolution pipeline:**

1. Parse intent → structured `PlayerAction` (simulation layer, LLM-assisted parsing)
2. Validate feasibility (is player "present"? does target character accept player communication channel?)
3. Queue action in simulation
4. Outcomes computed by rules + personality — not by LLM decree
5. LLM renders resulting dialogue

## 4.6 Failure States (Not Game Over)

There is no traditional failure. "Failure" = social outcomes player did not want:

- Target ignored player advice (low trust)
- Rumour backfired onto player reputation
- Character misremembered player's words

These are **stories**, not reload prompts.

## 4.7 Engagement Hooks

| Hook | System |
|------|--------|
| Curiosity | Secrets player hasn't seen resolved |
| Suspense | Relationship graph approaching confrontation threshold |
| Attachment | Characters player has helped/betrayed |
| Chaos | Unexpected alliance or betrayal |
| Mastery | Learning which influences work on which personalities |

## 4.8 Loop Variants by Scenario (Future)

Love triangle emphasizes **romantic jealousy vectors**. Future scenarios remap tension:

- Workplace: status, credit, layoff fear
- Family: inheritance, loyalty, old grudges
- School: popularity, exclusion, identity

Loop structure unchanged; scenario config changes weights and available actions.
