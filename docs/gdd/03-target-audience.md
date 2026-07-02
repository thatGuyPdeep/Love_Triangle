# Chapter 3: Target Audience & Player Personas

## 3.1 Primary Audience

**Age:** 18–35  
**Platform affinity:** PC/web, Discord, TikTok, YouTube  
**Genre familiarity:** Life sims, narrative indies, AI chat experiences  
**Motivation:** Character drama, emergent stories, shareable moments  

### Psychographic Profile

- Enjoys **watching** systems interact (RimWorld, Sims stories)
- Watches streamers/Shorts of game drama
- Has tried Character.AI or similar and wanted **more structure**
- Values **agency** but not twitch skill
- Appreciates aesthetic-forward indie titles

## 3.2 Secondary Audiences

| Segment | Appeal |
|---------|--------|
| Narrative game fans (Life is Strange, Disco Elysium) | Emotional depth without fixed script |
| AI enthusiasts | Structured LLM integration done right |
| Content creators | Built-in recap and share tools |
| Game design students | Study case in emergent narrative |

## 3.3 Player Personas

### Persona A: "Drama Director" — Dana, 24

**Behavior:** Actively stirs conflict. Tells characters selective truths. Experiments with social chaos.

**Needs:** Clear feedback that actions had effect; relationship graph; event log.

**Risk:** Frustration if characters ignore influence without in-world reason.

**Design response:** Influence is probabilistic based on trust and personality — but always explained in simulation log.

---

### Persona B: "Social Observer" — Marcus, 31

**Behavior:** Minimal input. Watches AI characters autonomously interact. Types suggestions occasionally.

**Needs:** Legible ambient behavior, readable UI, speed controls (pause, step, fast-forward).

**Design response:** Strong autonomous simulation tick; cinematic camera options.

---

### Persona C: "Story Collector" — Priya, 19

**Behavior:** Plays for unique outcomes to share on social media.

**Needs:** Drama summary, story cards, replay highlights, screenshot-friendly UI moments.

**Design response:** End-of-session recap generator; shareable card with character portraits and key beats.

---

### Persona D: "Systems Thinker" — Alex, 28

**Behavior:** Reads relationship numbers, tests edge cases, tries to "break" the sim.

**Needs:** Optional debug overlay, deterministic seeds, transparent causality.

**Design response:** Dev mode panel (post-MVP); seeded runs for reproducibility.

## 3.4 Session Structure Expectations

| Session Type | Duration | Expected Outcome |
|--------------|----------|------------------|
| First session | 45–90 min | Understand cast, one major social shift |
| Return session | 30–60 min | Continue or restart scenario |
| Clip session | 10–20 min | Capture one dramatic moment for sharing |

## 3.5 Accessibility Considerations

- Full keyboard navigation for UI panels
- Readable font sizes (minimum 14px body, scalable)
- Color-blind safe relationship line encoding (color + pattern)
- Optional subtitles for all dialogue
- Reduced motion mode (disable camera sway, pulse animations)
- Content warnings for infidelity, manipulation themes (scenario-level)

## 3.6 Tone & Content Rating

**Target:** Teen/Mature (IARC 16+ equivalent)

Themes include jealousy, betrayal, gossip, emotional manipulation — handled through stylized presentation, not graphic content. No explicit sexual content in vertical slice.

## 3.7 Localization Strategy (Future)

- **Phase 1:** English only (LLM and UI)
- **Phase 2:** UI localization; LLM multilingual with same simulation layer
- Critical: Simulation IDs and facts remain language-agnostic JSON
