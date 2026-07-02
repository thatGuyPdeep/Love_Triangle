# TDD Chapter 7: Frontend & 3D Pipeline

## 7.1 React Application Shell

```
App
├── SimulationProvider (init engine, bridge)
├── GameLayout
│   ├── HudHeader (clock, controls)
│   ├── LeftPanel (CharacterList)
│   ├── CenterViewport (SceneCanvas)
│   ├── RightPanel (RelationshipGraph)
│   ├── DialogueStrip
│   └── PlayerInputBar
└── OverlayLayer (toasts, modals, pause menu)
```

## 7.2 React Three Fiber Scene

```typescript
// game/scenes/SunsetCafeScene.tsx
<Canvas shadows camera={{ position: [0, 2, 5], fov: 45 }}>
  <WarmLightingRig />
  <RoomGeometry roomId="cafe_main" />
  {characters.map(c => (
    <CharacterAvatar key={c.id} characterId={c.id} />
  ))}
  <ContactShadows opacity={0.4} blur={2} />
</Canvas>
```

## 7.3 Character Avatars

Low-poly stylized humanoids:

- Simple mesh + solid colors + outline shader (Persona-adjacent)
- Mood via emissive tint + posture animation state
- Lip flap optional v2

Position from `TransformComponent` with lerp interpolation.

## 7.4 Camera System

| Mode | Use |
|------|-----|
| `Orbit` | Default player control |
| `FocusCharacter` | Click portrait |
| `FocusPair` | Click relationship edge |
| `Cinematic` | Major event auto-pan (optional) |

Camera transitions via React Spring — respect reduced motion.

## 7.5 Lighting Rig

- Warm key light (amber)
- Cool fill (teal shadow contrast — Firewatch palette)
- Soft ambient
- Baked shadow fake for perf (no full GI v1)

See Art Direction Guide for values.

## 7.6 UI Framework

- Custom components — **no generic MUI default theme**
- CSS modules or Tailwind with design tokens in `styles/tokens.css`
- Framer Motion for panel transitions

## 7.7 State Binding

```typescript
// hooks/useSimulationSnapshot.ts
const snapshot = useSimulationStore(s => s.latest);
```

Simulation runs outside React — `requestAnimationFrame` or Web Worker (future).

Worker migration path: postMessage snapshot diffs only.

## 7.8 Performance Budget

| Metric | Target |
|--------|--------|
| Frame time | <16ms (60fps) |
| Draw calls | <100 scene |
| Tri count | <150k visible |
| React re-renders | Snapshot diff only |

Use `memo` on panels; graph updates isolated.

## 7.9 Asset Pipeline

- glTF for room props
- Texture atlas max 2048²
- Draco compression optional

## 7.10 Loading Flow

1. Show stylized loading card
2. Load scenario manifest + core assets
3. Init simulation with seed
4. Fade in scene

## 7.11 Accessibility (Frontend)

- Focus traps in modals
- ARIA live region for dialogue
- Keyboard: Tab between panels, `/` focus input

## 7.12 Responsive Layout

Breakpoints:

- `>=1280`: three-column
- `1024-1279`: collapsible side panels
- `<1024`: not supported v1 (message screen)
