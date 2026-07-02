# Chapter 14: Audio & Atmosphere

## 14.1 Audio Philosophy

Audio supports **emotional legibility** — not realism. Stylized like Firewatch / Coffee Talk: warm, intimate, slightly melancholic.

## 14.2 Music Layers

| Layer | Trigger | Style |
|-------|---------|-------|
| **Base ambient** | Location default | Soft jazz/acoustic for café |
| **Tension undertone** | dramaScore > threshold | Low strings, muted pulse |
| **Intimacy** | private conversation | Piano, reduced percussion |
| **Confrontation** | argument event | Staccato, dissonant accents |
| **Resolution** | reconciliation | Major key swell |

Crossfade 2–4 seconds; no hard cuts.

## 14.3 Adaptive Music System

`AudioDirector` subscribes to Event Bus:

```typescript
interface MusicState {
  baseTrack: string;
  layers: string[];
  intensity: number; // 0-1
}
```

Driven by simulation metrics — not LLM.

## 14.4 Sound Effects

Minimal, purposeful:

- Message sent (soft click)
- Relationship threshold crossed (subtle chime)
- Door/open bell (café entrance)
- Glass clink, chair scrape (ambient pool)

No constant UI clicks.

## 14.5 Voice (Non-Goal v1)

Full VO too expensive for vertical slice. Optional **Simlish-style murmur** during conversations (future).

v1: text dialogue only with optional notification sound.

## 14.6 Spatial Audio (3D)

Characters slightly panned L/R based on screen position. Private whispers lower volume with low-pass.

## 14.7 Silence as Tool

When major confession occurs — **duck music to near-silence** for 2 seconds before response.

## 14.8 Implementation

- **Howler.js** for web audio
- Preload scenario audio bundle
- User settings: master, music, SFX sliders

## 14.9 Accessibility

- Visual equivalents for all critical audio cues
- No information conveyed by audio alone
