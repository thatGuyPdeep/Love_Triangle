import { useEffect } from 'react';
import { bootstrapWorld } from '@/core/engine';
import { worldToSnapshot } from '@/core/engine/worldToSnapshot';
import { useSimulationStore } from '@/stores';

export function useWorldBootstrap(seed = 'dev-seed') {
  const setReady = useSimulationStore((s) => s.setReady);
  const setSnapshot = useSimulationStore((s) => s.setSnapshot);

  useEffect(() => {
    const world = bootstrapWorld(seed);
    setSnapshot(worldToSnapshot(world));
    setReady(true);
  }, [seed, setReady, setSnapshot]);
}
