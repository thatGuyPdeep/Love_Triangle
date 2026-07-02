import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { EMPTY_SNAPSHOT, type UISnapshot } from '@/types';

interface SimulationStore {
  snapshot: UISnapshot;
  isReady: boolean;
  setReady: (ready: boolean) => void;
  setSnapshot: (snapshot: UISnapshot) => void;
  reset: () => void;
}

export const useSimulationStore = create<SimulationStore>()(
  devtools(
    (set) => ({
      snapshot: EMPTY_SNAPSHOT,
      isReady: false,
      setReady: (ready) => {
        set({ isReady: ready });
      },
      setSnapshot: (snapshot) => {
        set({ snapshot });
      },
      reset: () => {
        set({ snapshot: EMPTY_SNAPSHOT, isReady: false });
      },
    }),
    { name: 'simulation-store' },
  ),
);
