import { useAppStatus } from '@/hooks';
import { useWorldBootstrap } from '@/hooks/useWorldBootstrap';
import { MILESTONE, PROJECT_NAME } from '@/utils';
import '@/styles/app-shell.css';

export function AppShell() {
  useWorldBootstrap('dev-seed');
  const { isReady, snapshot } = useAppStatus();

  return (
    <div className="app-shell">
      <header className="app-shell__header">
        <div className="app-shell__brand">
          <h1 className="app-shell__title">{PROJECT_NAME}</h1>
          <p className="app-shell__subtitle">Emergent Social Simulation Engine</p>
        </div>
        <span className="app-shell__badge">{MILESTONE} World State</span>
      </header>

      <main className="app-shell__main">
        <div className="app-shell__hero">
          <h2>World state online</h2>
          <p>
            ECS entity registry and component stores are live. The simulation owns truth — awaiting
            M2 scheduler and event bus.
          </p>
          <div className="app-shell__status" role="status" aria-live="polite">
            <span className="app-shell__status-label">Engine status</span>
            <span className="app-shell__status-value">
              {isReady ? 'ECS + WorldState ready' : 'Bootstrapping world…'}
            </span>
            <span className="app-shell__status-label">World version</span>
            <span className="app-shell__status-value">{snapshot.worldVersion}</span>
            <span className="app-shell__status-label">Entities</span>
            <span className="app-shell__status-value">{snapshot.entityCount}</span>
            <span className="app-shell__status-label">Seed</span>
            <span className="app-shell__status-value">{snapshot.seed || '—'}</span>
            <span className="app-shell__status-label">Scenario</span>
            <span className="app-shell__status-value">{snapshot.scenarioId ?? 'None loaded'}</span>
          </div>
        </div>
      </main>

      <footer className="app-shell__footer">
        Demo world: café + 2 characters · Next: M2 Scheduler + Event Bus
      </footer>
    </div>
  );
}
