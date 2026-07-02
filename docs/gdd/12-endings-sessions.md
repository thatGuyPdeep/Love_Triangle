# Chapter 12: Endings & Session Structure

## 12.1 No Scripted Endings

Project Chimera has **no win/lose screen** tied to narrative branches.

Session ends when:

1. Player chooses to exit
2. Scenario day limit reached (Day 5 sunset)
3. Optional: all secrets resolved (rare — not required)

## 12.2 End State Snapshot

At session end, simulation captures:

- Final relationship graph metrics
- Resolved/unresolved secrets list
- Top 10 drama events by intensity
- Character mood states
- Player influence ledger (actions taken)

## 12.3 Emergent "Endings" (Descriptive Labels)

Post-processing assigns **descriptive tags** (not achievements):

| Tag | Condition (example) |
|-----|---------------------|
| `Bittersweet Reconciliation` | Trust restored after major fight |
| `Broken Triangle` | One pair at Broken state |
| `Secret Exposed` | ≥1 major secret public |
| `Rumour Mill` | >5 rumours propagated |
| `Player Manipulator` | Multiple deceptive player actions succeeded |
| `Quiet Fade` | Low drama score (edge case) |

Tags appear on drama summary — not as judgment.

## 12.4 Drama Summary Generator

Auto-generated title + prose:

> **Episode #42: The Betrayal at Sunset Café**
>
> Emma secretly confessed her feelings to Liam after believing Jake had betrayed her. Jake discovered the conversation, confronted both of them, and accidentally revealed a rumor that destroyed his own reputation. Mia, who had been observing quietly, used the chaos to strengthen her alliance with Emma.

**Inputs:** Event log, relationship deltas, character voice profiles  
**Output:** Title, 2–4 paragraph summary, bullet "Key Moments", share card JSON

## 12.5 Share Features (Vertical Slice → Growth)

| Feature | Priority | Description |
|---------|----------|-------------|
| Story Card image | P0 | Static shareable card with portraits + title |
| Copy text summary | P0 | Clipboard-friendly |
| Replay highlight list | P1 | Jump to event timestamps |
| 30-sec recap video | P2 | Slideshow + captions |
| Public replay link | P2 | Requires backend |

## 12.6 Session Resume

Save mid-scenario:

- Full simulation state
- Resume from exact tick

New game:

- Reseed personalities within scenario variance bands OR fixed scenario seed for demos

## 12.7 Meta-Progression (Explicit Non-Goal for v1)

No battle pass, no unlockable cosmetics for player avatar.

Future: unlock **scenario packs** and **character archetype packs** — not power.

## 12.8 Credits & Reflection Beat

Optional calm ending screen:

- Soft music
- Relationship graph final state
- "What would you do differently?" (feedback prompt, not mechanic)

## 12.9 Re-engagement Loop

Email/push (future): *"Your café drama ended in chaos. Try the office scenario?"*

In-product: **Same scenario, new seed** button prominent on summary screen.
