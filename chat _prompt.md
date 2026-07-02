I think we can make this significantly bigger than "an AI love triangle game."

After reading all our discussions, I think the real product is:

> **An AI-powered Emergent Social Simulation Engine**

The love triangle is simply the **first scenario**.

This is exactly how games like **The Sims**, **RimWorld**, and **Crusader Kings** became successful. They didn't sell mechanics—they sold stories that emerged from systems.

Your game should generate stories that players can't stop talking about.

---

# Vision

## Working Title

**Project Chimera**

> Every character has memories, desires, fears, relationships, secrets, personalities, and long-term goals.

No scripted dialogue.

No branching dialogue trees.

Everything is generated.

Every playthrough is unique.

---

# Elevator Pitch

Imagine if:

* The Sims
* AI Dungeon
* Character.AI
* Until Dawn
* The Stanley Parable

had a baby.

Instead of controlling one character...

you influence an entire social ecosystem.

The fun isn't winning.

The fun is watching chaos unfold.

---

# Core Philosophy

The game is **not** about romance.

The game is about:

> Human psychology.

Every AI character should ask:

* What do I want?
* Who do I trust?
* Who is lying?
* Who threatens me?
* Who do I love?
* What am I hiding?
* What will I sacrifice?

These questions generate gameplay.

---

# High-Level Gameplay Loop

```
Player enters world

↓

Meet characters

↓

Observe conversations

↓

Influence people

↓

Relationships change

↓

Rumours spread

↓

Secrets discovered

↓

Conflict escalates

↓

Player adapts

↓

Emergent ending
```

No scripted endings.

Only simulation.

---

# Core Systems

## 1. Personality System

Every character has:

### Big Five

* Openness
* Conscientiousness
* Extraversion
* Agreeableness
* Neuroticism

---

### Attachment Style

* Secure
* Avoidant
* Anxious
* Fearful

---

### Love Language

* Quality Time
* Gifts
* Acts of Service
* Physical Touch
* Words

---

### Values

Example

```
Honesty 92

Money 34

Family 80

Status 95

Adventure 55
```

---

### Emotional Traits

```
Jealousy

Empathy

Confidence

Self-esteem

Patience

Impulsiveness

Forgiveness

Manipulation

Humour
```

---

# Memory System

Every interaction becomes memory.

Example

```
Day 1

Emma complimented me.

Importance:
12%

Emotion:
Happy
```

Later...

```
Day 8

Emma insulted me.

Importance:
88%

Emotion:
Angry
```

Old memories fade.

Important memories persist.

---

# Relationship Model

Each pair stores:

```
Trust

Love

Fear

Respect

Attraction

Jealousy

Suspicion

Dependency

Debt

History
```

This becomes:

Relationship Graph.

---

# Secret System

Characters hide:

* Crushes
* Affairs
* Debt
* Lies
* Ambitions

Secrets spread organically.

---

# Reputation System

Every character has reputation.

Example

```
Honest

Funny

Dangerous

Reliable

Flirt

Manipulator

Coward

Leader
```

Not everyone agrees.

Different people see different reputations.

---

# Daily Simulation

Every morning.

AI decides:

```
Goal

↓

Need

↓

Action

↓

Conversation

↓

Reaction

↓

Memory

↓

Relationship update
```

---

# Player Actions

Never:

"Choose Dialogue 1"

Instead:

Natural language.

Player types:

> Tell Emma that Jake was flirting yesterday.

AI decides consequences.

---

# Emergent Story Generator

System creates:

```
Rumours

Breakups

Friendships

Alliances

Arguments

Confessions

Betrayals

Revenge

Forgiveness
```

Automatically.

---

# MDA Analysis

## Mechanics

* Personality simulation
* Memory
* Reputation
* Relationships
* Emotion
* AI reasoning
* Goals
* Secrets

---

## Dynamics

Emergent:

* Love triangles
* Alliances
* Betrayals
* Gossip
* Manipulation
* Social collapse

---

## Aesthetics

Primary emotions:

Curiosity

Drama

Suspense

Humour

Attachment

Regret

Triumph

Chaos

---

# Art Direction

Don't chase realism.

Stylized.

Inspired by:

* Persona 5
* Firewatch
* Disco Elysium
* Life is Strange
* Coffee Talk

Low-poly.

Beautiful lighting.

Rich colors.

Simple geometry.

---

# GUI

Top Left

```
Day 4

8:15 PM
```

---

Left Panel

Characters

Portraits

Mood

Current Goal

---

Center

3D Room

Characters move naturally.

---

Right Panel

Relationship Graph

```
Emma ❤️ Jake

Jake 😠 Liam

Liam 🤝 Emma
```

Updates live.

---

Bottom

Natural language input.

```
What do you do?

_________________
```

---

# Visual Feedback

Relationship Lines

Green

Friendship

Red

Hatred

Pink

Romance

Yellow

Suspicion

Blue

Trust

---

# AI Architecture

```
Player

↓

World Manager

↓

Event Manager

↓

Character Manager

↓

Memory System

↓

Relationship System

↓

Emotion Engine

↓

Decision Engine

↓

LLM

↓

Dialogue

↓

Animation

↓

Save State
```

LLM should never own the world.

Simulation owns the world.

The LLM interprets and expresses character decisions, while deterministic systems track facts, relationships, inventories, and world state.

---

# Folder Structure

```text
/src
  /components
  /ui
  /game
  /simulation
  /characters
  /world
  /rooms
  /events
  /relationships
  /memory
  /llm
  /animations
  /assets
  /hooks
  /stores
  /utils
  /types
```

---

# Tech Stack

### Frontend

* React
* TypeScript
* Vite

### 3D

* React Three Fiber
* Drei
* Three.js
* Rapier Physics (lightweight interactions if needed)

### Animation

* Framer Motion (UI)
* React Spring (3D transitions)
* Theatre.js (optional cutscenes/camera choreography)

### State

* Zustand

### Backend

* Supabase
* Edge Functions

### AI

* OpenAI or Anthropic
* Structured JSON outputs
* Prompt templates per character

### Database

* PostgreSQL (via Supabase)

### Realtime

* Supabase Realtime

### Audio

* Howler.js

### Deployment

* Vercel
* Supabase

---

# Growth Strategy (Built Into the Product)

This is where I think the real opportunity lies.

Every play session should end with an automatically generated **Drama Summary**.

Example:

> **Episode #42: The Betrayal at Sunset Café**
>
> Emma secretly confessed her feelings to Liam after believing Jake had betrayed her. Jake discovered the conversation, confronted both of them, and accidentally revealed a rumor that destroyed his own reputation. Mia, who had been observing quietly, used the chaos to strengthen her alliance with Emma.

Buttons:

* 📸 Share Story Card
* 🎥 Generate 30-second recap
* 🔗 Share Replay

The goal isn't just to create a game.

The goal is to create an **AI story generator** where every player walks away with a unique, shareable drama. That is the feature most likely to drive organic growth through TikTok, YouTube Shorts, Instagram Reels, and X, because people don't just share games—they share **unexpected stories** that happened inside them.
