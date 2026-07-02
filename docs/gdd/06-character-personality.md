# Chapter 6: Character & Personality Systems

## 6.1 Character Anatomy

Every character entity comprises:

| Component | Purpose |
|-----------|---------|
| `Identity` | Name, age, role, portrait ref |
| `PersonalityProfile` | Big Five, attachment, values, traits |
| `EmotionalState` | Current mood vector, stress, arousal |
| `GoalStack` | Long-term → short-term prioritized goals |
| `SecretInventory` | Hidden facts with reveal conditions |
| `MemoryStore` | Episodic + semantic memories |
| `RelationshipEdges` | Outgoing pairwise metrics |
| `ReputationTags` | Per-observer reputation maps |
| `SchedulePreferences` | Routine tendencies |
| `KnowledgeBase` | Facts believed true with provenance |

## 6.2 Big Five (OCEAN)

Each trait scored 0.0–1.0, seeded at scenario creation with ±variance.

| Trait | High Score Behavior | Simulation Hooks |
|-------|---------------------|------------------|
| **Openness** | Curious, creative, tolerates ambiguity | Explores rumours, less judgmental |
| **Conscientiousness** | Planned, reliable | Keeps secrets better; slower to forgive sloppiness |
| **Extraversion** | Social, initiates talk | More conversations; public confrontations |
| **Agreeableness** | Cooperative, trusting | Default trust higher; avoids conflict |
| **Neuroticism** | Anxious, mood volatile | Jealousy spikes; misremembering negative events |

**Usage:** Modifiers in decision scoring formulas — never binary gates alone.

Example modifier:

```
conflictAvoidanceScore = base + (agreeableness * 0.4) - (neuroticism * 0.2)
```

## 6.3 Attachment Style

Enum: `Secure | Anxious | Avoidant | Fearful`

Affects **intimacy response patterns**:

| Style | Under perceived rejection | Under perceived closeness |
|-------|---------------------------|---------------------------|
| Secure | Seeks clarification | Reciprocates |
| Anxious | Pursues, escalates | Fears inadequacy |
| Avoidant | Withdraws | Creates distance |
| Fearful | Push-pull chaos | Paralysis |

Used in romantic tension resolution and confiding behavior.

## 6.4 Love Languages (Expression Bias)

Not a mechanic players manage — influences **how characters express affection/apology**:

- Quality Time → initiates hangouts
- Gifts → brings items (sim inventory)
- Acts of Service → helps with tasks
- Physical Touch → proximity seeking in 3D staging
- Words → compliment-heavy dialogue prompts

LLM prompt includes primary + secondary love language.

## 6.5 Values Vector

Scenario-defined value axes (0–100):

**Love triangle defaults:**

| Value | Description |
|-------|-------------|
| Honesty | Truth over comfort |
| Loyalty | Commitment to existing bonds |
| Status | Social standing, being seen |
| Freedom | Autonomy, anti-control |
| Family | Non-romantic obligations |
| Adventure | Novelty seeking |
| Security | Financial/emotional stability |

Values act as **goal weights** and **moral justification** in reasoning prompts.

Conflict example: High Loyalty + High Freedom → internal goal tension.

## 6.6 Emotional Traits (Secondary Scalars)

| Trait | Effect |
|-------|--------|
| Jealousy | Sensitivity to rival romantic signals |
| Empathy | Impact of others' distress on mood |
| Confidence | Willingness to confront |
| Self-esteem | Recovery rate from insult |
| Patience | Delay before explosive reaction |
| Impulsiveness | Action without planning step |
| Forgiveness | Relationship recovery rate |
| Manipulation | Propensity to deceive for goals |
| Humour | Defuses tension; affects tone |

## 6.7 Mood Model

Continuous vector (Valence, Arousal) + discrete `MoodLabel` for UI:

Labels: `Calm`, `Happy`, `Anxious`, `Angry`, `Sad`, `Excited`, `Suspicious`, `Hurt`, `Content`

Mood decays toward personality baseline over time unless reinforced by events.

## 6.8 Goal System

### Long-term goals (scenario-seeded)

Examples for love triangle:

- Emma: *Maintain relationship with Jake while exploring feelings for Liam*
- Jake: *Hide financial stress; appear successful*
- Liam: *Win Emma without destroying friendship with Jake*
- Mia: *Insert herself into the group's power dynamic*

### Short-term goals (daily generated)

Produced each morning by `GoalPlanner`:

```
Need assessment → Opportunity scan → Priority goal
```

Examples: *Talk to Emma alone*, *Avoid Jake*, *Gather info about Mia*, *Apologize*

### Goal conflict

When goals conflict, `DecisionEngine` scores actions. Unresolved high conflict → stress increase → impulsive action likelihood rises.

## 6.9 Secret System (Character-Side)

```typescript
interface Secret {
  id: string;
  type: 'crush' | 'affair' | 'debt' | 'lie' | 'ambition' | 'past_event';
  content: string;              // simulation fact reference
  severity: number;             // 0-1, leak impact
  revealConditions: Condition[];
  knownBy: Set<CharacterId>;    // who already knows
  stressPerDayHidden: number;
}
```

Secrets generate **passive stress**. High stress → slip risk in dialogue (LLM instructed + simulation roll).

## 6.10 Character Creation (Scenario Config)

Characters are data-driven YAML/JSON bundles — not hardcoded in code.

Designers tune seeds; playtests adjust weights.

## 6.11 Death, Violence, Removal

Vertical slice: no character death. Characters can **leave location**, **block communication**, or **relationship collapse to zero contact**.

Future scenarios may support off-screen exits.
