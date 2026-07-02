# Chapter 15: MDA Framework Analysis

## 15.1 Mechanics (Explicit Rules)

| Mechanic | Player-Facing | System Component |
|----------|-----------------|------------------|
| Personality traits | Character behavior tendencies | PersonalityProfile |
| Memory encoding/decay | Forgotten grudges, misremembering | MemoryStore |
| Relationship metrics | Graph visualization | RelationshipEngine |
| Reputation tags | NPC treatment differences | ReputationSystem |
| Secrets & stress | Slip risk, confrontations | SecretInventory |
| Goal planning | Visible current goals | GoalPlanner |
| Rumour propagation | Gossip spread | EventSystem |
| Player NL influence | Text input bar | PlayerActionResolver |
| Emotion/mood | Portrait mood icons | EmotionEngine |
| Autonomous scheduling | Characters act without player | Scheduler |

## 15.2 Dynamics (Emergent Behaviors)

When mechanics interact, expect:

| Dynamic | Mechanism Chain |
|---------|-----------------|
| Love triangles | Attraction + jealousy + secrets |
| Alliances | Shared enemies + trust |
| Betrayals | Secret reveal + trust collapse |
| Gossip cascades | Rumour + low confidence + social hubs (Mia) |
| Manipulation arms race | Deception + suspicion loops |
| Social collapse | Multiple Broken edges simultaneously |
| Reconciliation | Forgiveness trait + time + player mediation |
| Wrongful accusation | Misremembering + rumour belief |

## 15.3 Aesthetics (Target Emotions)

Primary aesthetic goals:

| Aesthetic | Design Support |
|-----------|----------------|
| **Curiosity** | Hidden secrets, incomplete player knowledge |
| **Drama** | Relationship graph pulses, confrontation events |
| **Suspense** | Secret stress, approaching thresholds |
| **Humour** | Absurd emergent combos, Mia chaos |
| **Attachment** | Consistent character voice, visible vulnerability |
| **Regret** | Player caused harm via rumour |
| **Triumph** | Successful mediation (player-defined) |
| **Chaos** | Multiple events same phase |

## 15.4 MDA Validation Checklist

For each new mechanic proposal:

1. **M** — Can it be expressed as deterministic rule?
2. **D** — What behaviors emerge when combined with existing systems?
3. **A** — Which aesthetic does it amplify? Is that aesthetic in our target set?

Reject mechanics that only produce aesthetic via scripted content.

## 15.5 Comparison to Genre Peers

| Game | Mechanics | Dynamics | Aesthetics |
|------|-----------|----------|------------|
| The Sims | Needs, skills | Family drama | Comedy, sandbox |
| CK3 | Traits, schemes | Political murder | Power fantasy |
| **Chimera** | Psychology, memory, NL influence | Social collapse/repair | Drama, curiosity |

## 15.6 Design Balance

**Too much chaos** → player feels powerless  
**Too little chaos** → boring watch sim  

Target: player causes 30–40% of major inflection points; rest autonomous.

Tune via scenario pressure and influence success rates.
