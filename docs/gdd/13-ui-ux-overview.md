# Chapter 13: UI/UX Overview (GDD)

> **Full specification:** [UI/UX Guidelines](../UI-UX-Guidelines.md)

## 13.1 Layout Zones

```
┌──────────────────────────────────────────────────────────────┐
│ Day 4 · 8:15 PM                              [Pause] [⚙]    │
├──────────────┬──────────────────────────────┬────────────────┤
│              │                              │                │
│  LEFT PANEL  │      CENTER: 3D VIEW         │  RIGHT PANEL   │
│  Characters  │      Room + characters       │  Relationship  │
│  Portraits   │      Soft shadows            │  Graph         │
│  Mood        │      Warm lighting           │  Live edges    │
│  Goals       │                              │                │
│              │                              │                │
├──────────────┴──────────────────────────────┴────────────────┤
│  EVENT TOAST / DIALOGUE STRIP (contextual)                    │
├──────────────────────────────────────────────────────────────┤
│  What do you do?  [________________________________] [Send]  │
└──────────────────────────────────────────────────────────────┘
```

## 13.2 Information Hierarchy

1. **Immediate drama** — dialogue strip, relationship pulses
2. **Character state** — left panel selection
3. **Structural understanding** — relationship graph
4. **Deep inspection** — click-through memory/reputation (secondary)

## 13.3 Premium UI Principles

- Generous whitespace; no cluttered RPG stat sheets
- Motion communicates causality (edge flash when trust drops)
- Typography carries tone — serif accents for drama, sans for UI chrome
- Dark warm palette with high-contrast accents (Persona-influenced)

## 13.4 Relationship Visualization

Live graph with:

- Color-coded edges (see Art Direction)
- Numeric tooltip on hover (optional setting)
- Camera focus on edge click

## 13.5 Dialogue Presentation

- Speaker name + portrait chip
- Typewriter optional (accessibility off by default)
- Witness indicator icons when conversation is public

## 13.6 Player Input Bar

- Always visible except fullscreen inspect modes
- Placeholder rotates subtle hints
- Submit sends; loading shimmer while parsing

## 13.7 Feedback Loops

| Action | Feedback |
|--------|----------|
| Player message sent | Delivery indicator on target portrait |
| Major event | Toast + graph pulse + optional camera pan |
| Secret leak | Redacted flash on affected characters |
| Phase change | Soft clock animation |

## 13.8 Onboarding Flow

1. Scenario title card (15 sec)
2. Character intro montage (portraits + one-line essence)
3. Single guided influence action
4. Release to full simulation

No tutorial combat-style popups.

## 13.9 Responsive Strategy

- **Desktop primary** (1280px+ optimal)
- Tablet: collapsible side panels
- Mobile: future — graph becomes list view

## 13.10 UI Anti-Patterns

- Modal spam every event
- Generic fantasy RPG frames
- Exposing raw simulation numbers by default
- Dialogue choice wheels
