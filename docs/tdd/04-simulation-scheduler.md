# TDD Chapter 4: Simulation Loop & Scheduler

## 4.1 Clock Service

```typescript
interface GameClock {
  day: number;
  phase: 'morning' | 'afternoon' | 'evening' | 'night';
  tick: number;
  minuteOfDay: number; // 0-1439
  paused: boolean;
  speed: 0 | 1 | 2 | 4 | 8;
}
```

Display string derived in UI layer — clock stores numbers only.

## 4.2 Scheduler Modes

| Mode | Behavior |
|------|----------|
| `RUNNING` | Auto-advance ticks at `speed` |
| `PAUSED` | No advance until step/unpause |
| `STEP` | Execute exactly one tick |
| `PAUSE_ON_EVENT` | Auto-pause when `MajorEvent` fires |

## 4.3 Main Loop (Client)

```typescript
function simulationStep(app: SimulationApp): void {
  if (app.clock.paused) return;

  app.events.emit({ type: 'TickStart', tick: app.clock.tick });

  for (const system of app.systems.getByPhase('pre')) {
    system.execute(app.context);
  }
  for (const system of app.systems.getByPhase('sim')) {
    system.execute(app.context);
  }
  for (const system of app.systems.getByPhase('post')) {
    system.execute(app.context);
  }

  app.clock.advance();
  app.world.version++;

  app.events.emit({ type: 'TickEnd', tick: app.clock.tick });
}
```

Called via `requestAnimationFrame` or fixed interval (configurable).

## 4.4 Phase Transitions

When `minuteOfDay` crosses threshold:

1. Emit `PhaseChangeEvent`
2. Run `GoalPlanningSystem` for all characters
3. Run `MemoryConsolidationSystem` at night boundary
4. Run `DayTransitionSystem` at midnight → increment day

## 4.5 Async AI Integration

Dialogue generation is async — **does not block tick**:

1. `InteractionResolutionSystem` emits `DialogueRequestedEvent`
2. `DialoguePipeline` queues LLM job
3. Tick continues; character shows "typing..." state
4. On completion, `DialogueReadyEvent` → utterance applied next eligible tick

Prevents LLM latency freezing simulation.

## 4.6 Player Action Queue

```typescript
interface QueuedPlayerAction {
  intent: PlayerIntent;
  queuedAtTick: number;
  status: 'pending' | 'processing' | 'resolved' | 'failed';
}
```

Processed in `PlayerActionQueueSystem` — one action per target per tick max.

## 4.7 Fixed Timestep vs Variable

Use **fixed sim tick** (1 sim minute) decoupled from render frame rate.

Render interpolates character positions for smooth 60fps.

## 4.8 Scheduler API (Hooks)

```typescript
// hooks/useSimulation.ts
const { pause, resume, step, setSpeed } = useSimulationControls();
```

## 4.9 Debug Scheduler

Dev overlay:

- Current tick, system execution times
- Event count per tick
- Pause on specific event type

## 4.10 Backpressure

If LLM queue > 10 pending:

- Slow sim speed automatically
- UI message: "Characters are catching up..."

## 4.11 Deterministic Replay

Record: `{ seed, playerActions[], tickCount }`  
Replay feeds player actions at same ticks — verify world hash matches.
