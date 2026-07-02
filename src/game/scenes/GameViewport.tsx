import { lazy, Suspense } from 'react';
import { useViewModeStore } from '@/stores/viewModeStore';
import type { UISnapshot } from '@/types';
import { Map2DView } from './Map2DView';

const SceneCanvas = lazy(async () => {
  const module = await import('./SceneCanvas');
  return { default: module.SceneCanvas };
});

interface GameViewportProps {
  snapshot: UISnapshot;
}

export function GameViewport({ snapshot }: GameViewportProps) {
  const viewMode = useViewModeStore((state) => state.viewMode);

  return (
    <div className="app-shell__viewport">
      <div className="app-shell__viewport-badge">{viewMode === '3d' ? '3D view' : '2D map'}</div>
      {viewMode === '3d' ? (
        <Suspense fallback={<div className="app-shell__viewport-loading">Loading 3D scene…</div>}>
          <SceneCanvas characters={snapshot.characters} />
        </Suspense>
      ) : (
        <Map2DView characters={snapshot.characters} />
      )}
    </div>
  );
}
