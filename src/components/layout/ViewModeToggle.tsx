import { useViewModeStore } from '@/stores/viewModeStore';

export function ViewModeToggle() {
  const viewMode = useViewModeStore((state) => state.viewMode);
  const setViewMode = useViewModeStore((state) => state.setViewMode);

  return (
    <div className="app-shell__view-toggle" role="group" aria-label="View mode">
      <button
        type="button"
        className={`app-shell__view-btn${viewMode === '2d' ? ' app-shell__view-btn--active' : ''}`}
        aria-pressed={viewMode === '2d'}
        onClick={() => {
          setViewMode('2d');
        }}
      >
        2D
      </button>
      <button
        type="button"
        className={`app-shell__view-btn${viewMode === '3d' ? ' app-shell__view-btn--active' : ''}`}
        aria-pressed={viewMode === '3d'}
        onClick={() => {
          setViewMode('3d');
        }}
      >
        3D
      </button>
    </div>
  );
}
