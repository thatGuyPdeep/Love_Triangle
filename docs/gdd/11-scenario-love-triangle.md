# Chapter 11: First Scenario — Love Triangle

## 11.1 Scenario Overview

**Title:** *The Sunset Café Triangle*  
**Duration:** 5 in-game days (vertical slice)  
**Cast:** 4 characters (+ player as off-screen confidant)  
**Primary location:** Sunset Café + adjacent alley/apartment lobby  

## 11.2 Cast

### Emma (28) — Barista / aspiring artist

| Aspect | Detail |
|--------|--------|
| Attachment | Anxious |
| Values | Honesty 85, Freedom 70, Security 45 |
| Long-term goal | Clarify romantic future |
| Secret | Growing feelings for Liam; hasn't admitted to self fully |
| Stress trigger | Jake's evasiveness |

### Jake (30) — Freelance developer

| Aspect | Detail |
|--------|--------|
| Attachment | Avoidant |
| Values | Status 90, Security 80, Honesty 40 |
| Long-term goal | Maintain image of success |
| Secret | Hidden debt; exaggerated lifestyle |
| Stress trigger | Public embarrassment |

### Liam (29) — Emma's childhood friend, musician

| Aspect | Detail |
|--------|--------|
| Attachment | Secure → Anxious when threatened |
| Values | Loyalty 85, Honesty 75, Adventure 60 |
| Long-term goal | Explore romance with Emma without destroying group |
| Secret | Knows about Jake's financial strain (saw bills) |
| Stress trigger | Feeling third wheel |

### Mia (27) — Regular customer, social connector

| Aspect | Detail |
|--------|--------|
| Attachment | Fearful |
| Values | Status 95, Adventure 80, Loyalty 30 |
| Long-term goal | Increase social capital in the group |
| Secret | Deliberately spreads selective truths |
| Stress trigger | Being ignored |

## 11.3 Initial Relationship Seeds (Directed)

| From → To | Trust | Love | Attraction | Notes |
|-----------|-------|------|------------|-------|
| Emma → Jake | 70 | 75 | 80 | Official couple |
| Jake → Emma | 65 | 60 | 75 | Guilt affects love |
| Liam → Emma | 80 | 55 | 70 | Hidden romantic hope |
| Emma → Liam | 85 | 40 | 45 | Deep friendship |
| Mia → Emma | 50 | 20 | 10 | Strategic friendliness |
| Emma → Mia | 60 | 25 | 15 | Unaware of manipulation |

(Jake ↔ Liam: moderate friend trust 60)

## 11.4 Locations

### Sunset Café (main room)

- Public visibility high
- Witness-heavy conversations
- Morning rush vs quiet evening moods

### Back Alley (private)

- Lower witness probability
- Confession/confrontation bias

### Apartment Lobby (semi-private)

- Mia encounters, " accidental" meetings

## 11.5 Scenario Triggers (Systemic, Not Scripted)

| Trigger Config | Effect |
|----------------|--------|
| `rumour_enabled_day: 2` | Gossip actions unlocked |
| `jealousy_multiplier: 1.2` | Triangle-specific |
| `debt_reveal_pressure_day: 4` | Jake secret stress +50% |
| `mia_manipulation_bias: 1.3` | Mia gossip likelihood |

## 11.6 Player Framing

Opening text:

> *You're friends with all of them. They text you when they're upset. They trust you — mostly. What you say shapes what they believe. You can't control how they feel.*

Player can message any character when they're "available" (not in private closed conversation).

## 11.7 Example Emergent Arcs (Not Guaranteed)

**Arc A:** Player tells Emma about Jake's debt → Emma confronts → Jake accuses Liam of sabotage

**Arc B:** Mia spreads flirt rumour → Jake jealous of Liam → Emma caught between

**Arc C:** Liam confesses → Emma rejects → Jake finds out → trust collapse or renewed commitment

## 11.8 Scenario Success Criteria (Playtest)

- 80% of sessions produce ≥1 major relationship state change
- 60% produce ≥1 secret reveal or rumour climax
- Average 3+ share-worthy moments in event log
- Zero instances of character knowing facts without provenance (QA)

## 11.9 Expansion Hook

Same engine, new cast JSON:

- *Office Quadrangle*
- *Roommates*
- *High School Homecoming*

Love triangle proves romantic jealousy vector; not the engine ceiling.
