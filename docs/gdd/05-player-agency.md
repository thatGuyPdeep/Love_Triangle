# Chapter 5: Player Agency & Input Model

## 5.1 Design Principle: Influence, Not Authorship

The player is an ** unseen social actor** — a confidant, instigator, or mediator depending on scenario framing. In the love triangle slice, the player is framed as a mutual friend with text/call access to all parties.

The player does **not**:

- Control character movement directly (no Sims-style puppeting in v1)
- Select from pre-written dialogue options
- See "Persuasion +3 succeeded" gamified rolls (internally may exist, never exposed as RPG stats)

The player **does**:

- Submit natural language intentions
- Choose when to speak vs observe
- Strategic timing of revelations

## 5.2 Input Modalities

### Primary: Natural Language Text

Bottom bar placeholder: *"What do you do?"*

Supports:

- Direct messages to a character (*"Tell Emma..."*)
- Questions (*"Ask Jake why he avoided Emma"*)
- Actions (*"Spread a rumour that..."*)
- Meta-commands (*"Pause"*, *"Skip to evening"* — UI shortcuts preferred)

### Secondary: UI Shortcuts

- Click character portrait → context panel → quick actions: *Observe*, *Message*, *View memories (player log)*
- Relationship graph click → focus camera on pair
- Timeline scrubber (post-MVP)

### Tertiary: Dev/Debug (non-shipping overlay)

- Force event injection (QA only)
- Inspect simulation state

## 5.3 Intent Parsing Architecture

Player text → `PlayerIntentParser` → structured action:

```typescript
interface PlayerIntent {
  type: 'inform' | 'ask' | 'rumour' | 'comfort' | 'accuse' | 'mediate' | 'unknown';
  targetCharacterIds: string[];
  subject?: string;           // fact or topic
  claimedTruth?: boolean;     // is player stating as fact?
  emotionalTone?: string;     // optional hint for LLM rendering
  rawInput: string;
}
```

Parsing uses lightweight LLM call with strict JSON schema **or** rules + LLM fallback. Parsed intent is validated before execution.

## 5.4 Feasibility Rules

| Check | Rejection Response (in-world) |
|-------|-------------------------------|
| Target unreachable ( asleep, left location) | "Emma isn't responding right now." |
| Player already messaged this tick | Queue or delay |
| Impossible knowledge claim | Character challenges player: "How do you know that?" |
| Action contradicts scenario permissions | Gentle UI hint |

## 5.5 Influence Strength Model

Influence is not absolute. Success modified by:

- **Trust** (target → player proxy character if applicable)
- **Agreeableness / openness** of target
- **Consistency** with target's goals
- **Emotional state** (panicked characters less receptive)
- **Recent betrayal memory** toward player channel

Outcome tiers:

1. **Accepted** — action executes, belief or mood shift
2. **Partial** — character hears but doubts (confidence < 0.5 on new fact)
3. **Rejected** — character dismisses or confronts player
4. **Backfire** — character tells others player is meddling

## 5.6 Player Deception

Players may lie. Simulation tracks:

- `PlayerStatement` with `isTrue`, `content`, `targetId`
- If character discovers lie later → trust drop event

Characters may lie back. Symmetry maintains fairness.

## 5.7 No Dialogue Trees — Explicit UX Contract

**Never show:**

```
A) Tell the truth
B) Lie
C) Stay silent
```

**Instead show:**

- Empty text field
- Optional subtle suggestions (greyed examples, not buttons) for first-time users
- Recent action history log

Tutorial beat: one guided free-text action, then release.

## 5.8 Player Knowledge Ledger

Separate from character memory:

```typescript
interface PlayerKnowledgeEntry {
  factId: string;
  learnedVia: 'observation' | 'message' | 'ui_summary';
  timestamp: GameTime;
  isVerified: boolean;
}
```

Prevents UI from implying player knows secrets they haven't uncovered.

## 5.9 Ethical Safeguards

- No real-person PII in prompts
- Content moderation on player input (block slurs, real harassment targets)
- Scenario content warnings at start

## 5.10 Accessibility: Input

- Enter to submit, Shift+Enter for newline
- Input history (↑ arrow)
- Screen reader announces character responses
- Minimum 44px touch target on mobile (future)
