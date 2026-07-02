import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export type ViewMode = '2d' | '3d';

interface ViewModeStore {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  toggleViewMode: () => void;
}

export const useViewModeStore = create<ViewModeStore>()(
  devtools(
    persist(
      (set) => ({
        viewMode: '2d',
        setViewMode: (mode) => {
          set({ viewMode: mode });
        },
        toggleViewMode: () => {
          set((state) => ({ viewMode: state.viewMode === '2d' ? '3d' : '2d' }));
        },
      }),
      { name: 'chimera-view-mode' },
    ),
    { name: 'view-mode-store' },
  ),
);
