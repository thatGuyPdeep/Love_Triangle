import { useSimulationStore } from '@/stores';

export function useAppStatus() {
  const isReady = useSimulationStore((s) => s.isReady);
  const snapshot = useSimulationStore((s) => s.snapshot);

  return {
    isReady,
    snapshot,
  };
}
