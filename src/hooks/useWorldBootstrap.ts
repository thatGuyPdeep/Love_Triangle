import { useCallback, useEffect } from 'react';
import { bootstrapSimulation, getActiveSimulation, queuePlayerInput, runMockDialogueDemo, triggerDemoInsult } from '@/core/engine/simulationSession';
import { worldToSnapshot } from '@/core/engine/worldToSnapshot';
import { useSimulationStore } from '@/stores';

export function useWorldBootstrap(seed = 'dev-seed') {
  const setReady = useSimulationStore((s) => s.setReady);
  const setSnapshot = useSimulationStore((s) => s.setSnapshot);

  const syncSnapshot = useCallback(() => {
    const engine = getActiveSimulation();
    if (engine) {
      setSnapshot(worldToSnapshot(engine));
    }
  }, [setSnapshot]);

  useEffect(() => {
    bootstrapSimulation(seed);
    syncSnapshot();
    setReady(true);
  }, [seed, setReady, syncSnapshot]);

  return { syncSnapshot };
}

export function useSimulationControls() {
  const setSnapshot = useSimulationStore((s) => s.setSnapshot);

  const sync = useCallback(() => {
    const engine = getActiveSimulation();
    if (engine) {
      setSnapshot(worldToSnapshot(engine));
    }
  }, [setSnapshot]);

  const pause = useCallback(() => {
    getActiveSimulation()?.pause();
    sync();
  }, [sync]);

  const resume = useCallback(() => {
    getActiveSimulation()?.resume();
    sync();
  }, [sync]);

  const step = useCallback(() => {
    getActiveSimulation()?.step();
    sync();
  }, [sync]);

  const runTicks = useCallback(
    (count: number) => {
      getActiveSimulation()?.runTicks(count);
      sync();
    },
    [sync],
  );

  const demoInsult = useCallback(() => {
    const ok = triggerDemoInsult();
    sync();
    return ok;
  }, [sync]);

  const submitPlayerInput = useCallback(
    (rawInput: string) => {
      const result = queuePlayerInput(rawInput);
      sync();
      return result;
    },
    [sync],
  );

  const mockDialogue = useCallback(async () => {
    const result = await runMockDialogueDemo();
    sync();
    return result;
  }, [sync]);

  return { pause, resume, step, runTicks, demoInsult, submitPlayerInput, mockDialogue, sync };
}
