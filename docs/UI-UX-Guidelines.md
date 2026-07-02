# UI/UX Guidelines

**Project:** Project Chimera  
**Version:** 1.0  
**Status:** Preproduction Specification  

---

## 1. Design Vision

The UI must feel like a **premium indie narrative product** — not a generic game HUD, not a chat app bolted onto 3D.

**References:** Persona 5 (bold typography, confident layout), Firewatch (warm environmental UI), Coffee Talk (intimate dialogue space), Disco Elysium (psychological depth in text presentation), Life is Strange (emotional clarity).

**Anti-references:** Mobile F2P clutter, fantasy RPG chrome, default Material Design, visual novel choice wheels.

---

## 2. Layout Architecture

### 2.1 Desktop Grid (Primary — 1280px+)

```
┌──────────────────────────────────────────────────────────────────┐
│  HUD HEADER (56px)                                               │
│  Day/Time · Scenario title · Pause · Settings                    │
├───────────────┬──────────────────────────────┬───────────────────┤
│ LEFT (280px)  │ CENTER (flex)                │ RIGHT (320px)     │
│ Character     │ 3D Viewport                  │ Relationship      │
│ Panel         │ 16:9 min aspect              │ Graph             │
├───────────────┴──────────────────────────────┴───────────────────┤
│ DIALOGUE STRIP (120–180px dynamic)                               │
├──────────────────────────────────────────────────────────────────┤
│ PLAYER INPUT (72px)                                              │
└──────────────────────────────────────────────────────────────────┘
```

### 2.2 Panel Behaviors

| Panel | Collapsible | Default |
|-------|-------------|---------|
| Left | Yes (keyboard `[`) | Open |
| Right | Yes (keyboard `]`) | Open |
| Dialogue strip | Auto-expand on conversation | Contextual |
| Input bar | Never hidden | Fixed bottom |

---

## 3. Visual Design Tokens

### 3.1 Color Palette

```css
/* Core */
--color-bg-deep: #1a1412;        /* warm near-black */
--color-bg-panel: #2a2220;       /* panel surface */
--color-bg-elevated: #3d3430;    /* cards */

/* Text */
--color-text-primary: #f5efe8;   /* warm white */
--color-text-secondary: #a89888;
--color-text-muted: #6b5f55;

/* Accents */
--color-accent-warm: #e85d4c;    /* Persona-adjacent red-orange */
--color-accent-gold: #d4a853;    /* highlights */
--color-accent-teal: #4a9e9a;    /* Firewatch shadow tone */

/* Relationship edges */
--edge-friendship: #6bbf6b;
--edge-hostility: #e85d4c;
--edge-romance: #e87da8;
--edge-suspicion: #d4a853;
--edge-trust: #5a9fd4;
```

### 3.2 Typography

| Role | Font Stack | Size | Weight |
|------|------------|------|--------|
| Display / Episode titles | `"Playfair Display", Georgia, serif` | 32–48px | 700 |
| UI headings | `"DM Sans", system-ui, sans-serif` | 18–24px | 600 |
| Body / dialogue | `"Source Sans 3", sans-serif` | 16–18px | 400 |
| Labels / caps | `"DM Sans", sans-serif` | 11–12px | 500, letter-spacing 0.08em |

Line height: 1.5 body, 1.2 headings.

**Rule:** Max 2 font families on screen.

### 3.3 Spacing Scale

Base unit: 4px

`4, 8, 12, 16, 24, 32, 48, 64`

Panel padding: 24px  
Component gap: 16px

### 3.4 Border Radius

- Panels: 12px
- Cards: 8px
- Buttons: 6px
- Input: 8px
- Avatars: 50% (circle)

### 3.5 Shadows

```css
--shadow-panel: 0 4px 24px rgba(0, 0, 0, 0.4);
--shadow-soft: 0 2px 8px rgba(0, 0, 0, 0.25);
```

Warm-tinted shadows — not pure black.

---

## 4. Component Specifications

### 4.1 Character Panel (Left)

Each character card (max height ~120px):

```
┌─────────────────────────────────┐
│ [Avatar 48px]  EMMA             │
│                😟 Anxious       │
│                Goal: Find out…  │
│                ● Available      │
└─────────────────────────────────┘
```

- Selected state: left accent bar `--color-accent-warm`
- Unavailable: 50% opacity
- Mood emoji + label (not raw numbers by default)
- Goal truncated at 40 chars with tooltip

### 4.2 Relationship Graph (Right)

- Force-directed or fixed triangle layout for 4 characters
- Nodes: portrait thumbnail 40px
- Edges: 2–4px bezier curves with color coding
- Hover: tooltip with top 3 metrics
- Pulse animation on `recentDelta > 5` (300ms, once)

**Color-blind mode:** Add dash patterns per edge type.

### 4.3 Dialogue Strip

```
┌─────────────────────────────────────────────────────────┐
│ [Avatar] EMMA                                    8:14 PM │
│ "I don't know if I can trust him anymore."              │
│                                    👁 Mia witnessed      │
└─────────────────────────────────────────────────────────┘
```

- Speaker highlighted; others muted
- Witness indicator when public conversation
- Auto-scroll with pause on hover
- Click line → focus speaker in 3D

### 4.4 Player Input Bar

```
┌─────────────────────────────────────────────────────────┐
│ What do you do?                                           │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Tell Emma what you saw yesterday…                    │ │
│ └─────────────────────────────────────────────────────┘ │
│                                              [Send ⏎]   │
└─────────────────────────────────────────────────────────┘
```

- Send on Enter; Shift+Enter newline
- Disabled state while parsing (shimmer, not spinner)
- Error inline below field (human-readable, not error codes)

### 4.5 HUD Header

- Clock with subtle flip animation on minute change
- Pause button always visible
- Speed indicator: 1× 2× when fast-forward

### 4.6 Event Toast

Major events only:

```
┌──────────────────────────────┐
│ ✦ Secret exposed             │
│ Jake's debt is now public      │
└──────────────────────────────┘
```

- Top-center, 4s auto-dismiss
- Click → jump to event in log (future)

---

## 5. Motion & Animation

### 5.1 Principles

- **Purposeful** — motion shows causality
- **Soft** — ease-out curves, 200–400ms
- **Restrained** — no constant parallax

### 5.2 Framer Motion Presets

| Element | Animation |
|---------|-----------|
| Panel collapse | width spring, stiffness 300 |
| Toast enter | opacity + translateY(-8px) |
| Edge pulse | scale 1→1.05→1 |
| Portrait mood change | crossfade emoji 200ms |

### 5.3 Reduced Motion

`prefers-reduced-motion: reduce`:

- Disable edge pulse, camera sway, typewriter
- Instant panel transitions

---

## 6. Interaction Patterns

### 6.1 No Dialogue Trees

Never present A/B/C buttons as primary interaction.

Optional: greyed **examples** below input (not clickable choices):

> *Try: "Ask Liam what he thinks of Jake"*

### 6.2 Progressive Disclosure

Default: mood + goal summaries  
Expand character: relationship list, known facts (player view)  
Dev mode: raw metrics

### 6.3 Pause-First UX

Default `PAUSE_ON_MAJOR_EVENT = true`.

Player reads dialogue before sim advances.

### 6.4 Empty States

Before conversation:

> *The café hums with quiet tension. Emma glances at her phone.*

Not: *"No events yet."*

---

## 7. Onboarding UX

| Step | Screen | Duration |
|------|--------|----------|
| 1 | Title card + scenario hook | 5s skippable |
| 2 | Character carousel (4 cards) | 15s skippable |
| 3 | UI zone highlight (3 hotspots) | 10s |
| 4 | Guided first input | user-paced |
| 5 | Release | — |

Skip saves completion flag — don't repeat.

---

## 8. Session End UX

### 8.1 Drama Summary Screen

Full-screen overlay:

- Episode title (serif, large)
- Summary prose (max-width 640px centered)
- Key moments bullets
- Relationship graph frozen snapshot
- Actions: **Share Card** | **Copy Story** | **Play Again**

### 8.2 Story Card Preview

Modal with vertical/horizontal toggle before share.

---

## 9. Settings Panel

- Audio sliders
- Text speed / typewriter toggle
- Show relationship numbers (off default)
- Color-blind edge patterns
- Reduced motion
- Content warnings toggle review

---

## 10. Accessibility (WCAG 2.1 AA Target)

| Requirement | Implementation |
|-------------|----------------|
| Contrast | 4.5:1 body text minimum |
| Focus visible | 2px accent outline |
| Keyboard | Full panel navigation |
| Screen reader | ARIA live for dialogue |
| Touch targets | 44px min (future mobile) |
| Seizure safety | No flash > 3Hz |

---

## 11. Responsive Breakpoints

| Breakpoint | Layout |
|------------|--------|
| ≥1440px | Wider side panels (320/360) |
| 1280–1439px | Standard |
| 1024–1279px | Icon-collapsed panels default |
| <1024px | Unsupported message + waitlist |

---

## 12. Do / Don't

| Do | Don't |
|----|-------|
| Warm shadows and cream text | Cold pure white on pure black |
| Show emotional state in plain language | Show raw JSON stats |
| Animate relationship changes | Popup modal every minor event |
| Use serif for drama moments | Use comic sans or system default |
| Keep input bar sacred | Hide player agency behind menus |

---

## 13. Component File Organization

```
src/components/
├── ui/
│   ├── Button.tsx
│   ├── Panel.tsx
│   ├── Avatar.tsx
│   └── InputBar.tsx
├── layout/
│   ├── GameLayout.tsx
│   └── HudHeader.tsx
└── overlays/
    ├── DramaSummary.tsx
    ├── SettingsModal.tsx
    └── EventToast.tsx
```

Each component ≤150 lines; logic in hooks.

---

## 14. Related Documents

- [Art Direction Guide](./Art-Direction-Guide.md)
- [GDD Chapter 13](../gdd/13-ui-ux-overview.md)
- [TDD Chapter 7](../tdd/07-frontend-3d.md)
