# Chapter 2: Core Philosophy & Design Pillars

## 2.1 The Game Is About Human Psychology

Romance is a **vector for drama**, not the genre. Underneath every interaction lie universal questions:

- What do I want?
- Who do I trust?
- Who is lying to me?
- Who threatens my goals?
- What am I hiding?
- What will I sacrifice to protect myself?

These questions are **systemically encoded** in personality, goals, secrets, and relationships — not written into dialogue scripts.

## 2.2 Simulation Is Sacred

The simulation owns:

- Memories and what each character believes happened
- Inventories and physical world facts
- Relationship metrics and history
- Reputation (per observer)
- Calendar, locations, and who was present when
- Event log and causality chain

The LLM owns:

- How a character **expresses** a decision already made by simulation/AI planning
- Inner monologue tone and word choice
- Reasoning narrative explaining *why* (for dev tools and optional player insight)

**Rule:** If the LLM says Emma knows Jake's secret, the simulation must have a provenance record showing how Emma learned it.

## 2.3 Information Has Provenance

Characters never magically know facts. Information enters a character's knowledge through exactly these channels:

| Channel | Example | Reliability |
|---------|---------|-------------|
| **Direct observation** | Saw Jake kiss Mia | High (may misinterpret) |
| **Conversation** | Emma told Liam she hates Jake | Medium (speaker may lie) |
| **Rumour** | Heard Jake is cheating | Low–medium (distorted) |
| **Confession** | Jake admitted debt to Emma | High (but may be partial truth) |
| **Discovery** | Found letter in Jake's room | High (context may be missing) |
| **Inference** | Jake avoids Emma → must be guilty | Variable (personality-dependent) |

Every `KnowledgeFact` in the simulation stores: `content`, `confidence`, `source`, `sourceCharacterId?`, `timestamp`, `decayRate`.

## 2.4 Emergence Over Authorship

Designers define:

- Characters (personality seeds, goals, secrets)
- Spaces (rooms, affordances)
- Rules (relationship formulas, memory decay)
- Scenario pressure (initial tensions)

Designers do **not** define:

- Specific conversations
- Branching plot beats
- Ending cutscenes
- "If player chooses A" outcomes

**Test for emergence:** Remove all LLM calls. Does the simulation still produce state changes? Yes → correct architecture.

## 2.5 Design Pillars

### Pillar 1: Watchable Drama

The 3D space and UI must make social dynamics **legible without exposition**. Relationship graph updates, mood indicators, and ambient character behavior communicate state.

### Pillar 2: Meaningful Influence

Player actions matter because they alter **information flow** and **social opportunities** — not because they pick +5 romance options.

### Pillar 3: Imperfect Memory

Characters forget, misremember, and reconstruct past events through emotional lens. This creates plausible deniability, wrongful accusations, and reconciliation arcs.

### Pillar 4: Morally Grey Agents

No purely good or evil NPCs. Every character has justified (to them) reasons for manipulation, silence, or betrayal.

### Pillar 5: Premium Restraint

UI shows what matters. No clutter. Typography and motion carry emotional weight (see UI/UX Guidelines).

## 2.6 Anti-Patterns (Never Do)

| Anti-Pattern | Why It Fails |
|--------------|--------------|
| Dialogue wheel with fixed options | Breaks natural language vision; feels like visual novel |
| LLM directly mutating relationship scores | Untestable, inconsistent, breaks save/load |
| Global narrator revealing hidden secrets to player | Undermines simulation integrity |
| Hardcoded "jealousy event on Day 3" | Destroys replayability |
| Character knows fact because plot needs it | Breaks trust |

## 2.7 Player Emotional Contract

We promise the player:

1. Characters behave consistently with established personality.
2. Surprises feel earned, not random.
3. Their influence can ripple — but cannot fully control outcomes.
4. Every session leaves a coherent story, even if chaotic.

We do **not** promise:

- Happy endings
- Fairness to the player character
- Complete information

## 2.8 Design Decision Filter

Before adding any feature, ask:

> **"What interesting stories can emerge from this?"**

Not: *"What gameplay mechanic should we add?"*

If the answer requires scripted content to be fun, reject the feature.
