# Art Direction Guide

**Project:** Project Chimera  
**Version:** 1.0  
**Status:** Preproduction Specification  

---

## 1. Creative North Star

> **Intimate social drama in a stylized world that feels hand-crafted, warm, and emotionally legible.**

We are not chasing photorealism. We are chasing **mood**, **readability**, and **premium indie identity**.

---

## 2. Reference Matrix

| Reference | Take | Avoid |
|-----------|------|-------|
| **Persona 5** | Bold UI confidence, high contrast accents, stylish silhouettes | Exact UI copy, red/black overload |
| **Firewatch** | Warm atmospheric lighting, teal shadows, environmental storytelling | Wilderness setting |
| **Coffee Talk** | Cozy interior intimacy, soft conversation framing | Pixel art style |
| **Disco Elysium** | Psychological weight in color and typography | Watercolor texture, political aesthetic |
| **Life is Strange** | Emotional color grading, small-space drama | Photo-real faces, teen setting cliché |

---

## 3. Visual Pillars

1. **Warm Light, Cool Shadow** — Firewatch-inspired split toning
2. **Low-Poly Soul** — Simple geometry, expressive poses
3. **Readable Silhouettes** — Characters identifiable at distance
4. **Premium Flat UI** — Clean panels over busy textures
5. **Emotional Color** — Palette shifts with drama intensity (subtle)

---

## 4. 3D Art Specifications

### 4.1 Character Models

| Spec | Target |
|------|--------|
| Style | Stylized low-poly humanoid |
| Tri count | 2,000–4,000 per character |
| Materials | Flat + subtle gradient; 2–3 tones per character |
| Faces | Minimal geometry; emotion via brows/posture/color |
| Outline | Optional inverted hull outline (Persona-adjacent) |
| Rig | Simple humanoid; 15–25 bones |

### 4.2 Character Color Coding

Each character has signature palette for instant recognition:

| Character | Primary | Secondary | Accent |
|-----------|---------|-----------|--------|
| Emma | Terracotta `#c4726e` | Cream `#f5efe8` | Sage `#8fa68a` |
| Jake | Navy `#2c3e50` | Steel `#5d6d7e` | Gold watch `#d4a853` |
| Liam | Denim `#5a7a9f` | Warm gray `#8b8178` | Amber `#c9934a` |
| Mia | Plum `#7a4a6a` | Rose `#b87a8a` | Black `#1a1412` |

### 4.3 Environment — Sunset Café

| Element | Direction |
|---------|-----------|
| Architecture | Simple boxes + beveled corners; Art Deco hints |
| Props | Coffee machines, cups, plants — instanced low-poly |
| Materials | Matte wood, ceramic, soft metal |
| Tri budget | <80k entire scene |
| Scale | Slightly exaggerated verticality (cozy tall windows) |

### 4.4 Lighting Rig

```
Key Light: Warm amber, intensity 1.2, angle 45° left
Fill Light: Cool teal, intensity 0.4, opposite side
Rim Light: Soft gold, intensity 0.3, behind subjects
Ambient: #3d3430 at 0.5 intensity
```

**Time-of-day variants:**

| Phase | Key color temp | Exposure |
|-------|----------------|----------|
| Morning | 5500K warm | 1.0 |
| Afternoon | 6000K neutral-warm | 1.1 |
| Evening | 3500K golden | 0.9 |
| Night | 2700K tungsten + window blue | 0.6 |

### 4.5 Shadows

- Soft shadow map or baked fake AO on props
- Contact shadows under characters (Drei `<ContactShadows>`)
- No harsh 100% black shadows — tint with `#2a3540`

### 4.6 Post-Processing (Subtle)

- Slight vignette (10%)
- Minimal bloom on light sources
- Color grading LUT per phase
- No heavy chromatic aberration

---

## 5. Character Animation & Staging

### 5.1 Idle States

- Weight shift, subtle breathing
- Mood modifies posture: slumped (sad), animated hands (excited)

### 5.2 Conversation Staging

Characters rotate toward speaker; distance encodes intimacy:

| Distance | Meaning |
|----------|---------|
| 1.5m | Intimate |
| 2.5m | Normal conversation |
| 4m+ | Hostile/distant |

### 5.3 Locomotion

Simple lerp + walk cycle; no foot IK required v1.

---

## 6. 2D UI Art Direction

### 6.1 Panel Aesthetic

- Semi-transparent dark panels over 3D (`backdrop-filter: blur(12px)`)
- Thin 1px borders `#ffffff15`
- No skeuomorphic leather textures

### 6.2 Portrait Art

- Stylized illustrated busts OR 3D render snapshots
- Consistent lighting across cast
- Neutral background gradient per character color

### 6.3 Icons

- Line icons, 1.5px stroke
- Custom set — no generic Font Awesome defaults in shipping UI

### 6.4 Story Card Template

Vertical 1080×1920:

```
┌─────────────────────┐
│   EPISODE TITLE     │  ← serif, large
│   ─────────────     │
│  [portrait][portrait]│
│  [portrait][portrait]│
│                     │
│  "One-line hook"    │
│                     │
│  Project Chimera    │  ← subtle watermark
└─────────────────────┘
```

Background: gradient using scene phase colors + subtle geometric pattern.

---

## 7. Typography in World Space

Optional 3D floating name labels above characters in debug/cinematic mode only.

Shipping: names in UI panels only — cleaner composition.

---

## 8. Emotional Visual Feedback

| Sim State | Visual Response |
|-----------|-----------------|
| High tension | Slight desaturate + vignette increase |
| Romance beat | Warm bloom + pink edge tint subtle |
| Confrontation | Camera closer; red accent pulse on UI |
| Secret reveal | Brief screen darken + single spotlight |

Implemented in `VisualDramaDirector` hook — driven by dramaScore.

---

## 9. Asset Pipeline

| Stage | Tool | Output |
|-------|------|--------|
| Model | Blender | glTF 2.0 |
| Texture | Substance or hand-painted | PNG 512–1024 |
| UI | Figma → export SVG | React components |
| Portrait | Procreate/Blender render | WebP |
| LUT | Photoshop/Capture One | `.cube` or shader params |

### 9.1 Naming Convention

```
char_emma_body.glb
env_cafe_main.glb
tex_wood_table_512.png
ui_icon_trust.svg
```

### 9.2 Directory

```
public/assets/
├── characters/
├── environments/
├── portraits/
├── audio/
└── ui/
```

---

## 10. Performance Art Budget

| Asset | Budget |
|-------|--------|
| Characters visible | ≤5 |
| Texture memory | <100MB |
| Draw calls | <100 |
| Shader complexity | Standard meshBasic/Standard only v1 |

---

## 11. Mood Boards (Descriptive)

### Café Interior
Warm tungsten pools on dark wood; rain optional on windows (teal exterior light); steam from coffee machine; plants as soft green punctuation.

### UI Overlay
Dark translucent panels floating over warm scene — like watching drama through premium glass.

### Relationship Graph
Minimal geometric network — not sci-fi hologram; organic curves, watercolor edge opacity.

---

## 12. Don't List

- Photorealistic skin shaders
- Anime cel-shade (wrong tone)
- Generic fantasy UI frames
- Neon cyberpunk (breaks warm intimate tone)
- Stock photo backgrounds
- Over-busy particle effects

---

## 13. Milestone Art Deliverables

| Milestone | Deliverable |
|-----------|-------------|
| M2 | Greybox café + capsule characters |
| M6 | Final lighting rig + 1 polished character |
| M8 | Full cast portraits + story card template |
| M10 | Polish pass: outlines, post-processing |

---

## 14. Related Documents

- [UI/UX Guidelines](./UI-UX-Guidelines.md)
- [GDD Art section](../gdd/01-vision-and-product-strategy.md)
- [TDD Frontend](../tdd/07-frontend-3d.md)
