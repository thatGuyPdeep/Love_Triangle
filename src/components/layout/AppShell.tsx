import { useState } from 'react';
import { useAppStatus, useSimulationControls } from '@/hooks';
import { useWorldBootstrap } from '@/hooks/useWorldBootstrap';
import { GameViewport } from '@/game/scenes';
import { ViewModeToggle } from '@/components/layout/ViewModeToggle';
import { MILESTONE, PROJECT_NAME } from '@/utils';
import '@/styles/app-shell.css';
import '@/styles/scene.css';

function formatClock(day: number, phase: string, tick: number): string {
  return `Day ${String(day)} · ${phase} · tick ${String(tick)}`;
}

export function AppShell() {
  useWorldBootstrap('dev-seed');
  const { isReady, snapshot } = useAppStatus();
  const { step, runTicks, pause, resume, demoInsult, submitPlayerInput, mockDialogue } =
    useSimulationControls();
  const [playerInput, setPlayerInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const handleSubmit = () => {
    const result = submitPlayerInput(playerInput);
    if (!result.ok) {
      setInputError(result.error ?? 'Could not queue action.');
      return;
    }

    setInputError(null);
    setPlayerInput('');
  };

  return (
    <div className="app-shell">
      <header className="app-shell__header">
        <div className="app-shell__brand">
          <h1 className="app-shell__title">{PROJECT_NAME}</h1>
          <p className="app-shell__subtitle">
            {snapshot.scenarioTitle ?? 'Emergent Social Simulation Engine'}
          </p>
        </div>
        <div className="app-shell__header-actions">
          <ViewModeToggle />
          <span className="app-shell__badge">{MILESTONE} AI Layer</span>
        </div>
      </header>

      <main className="app-shell__main">
        <GameViewport snapshot={snapshot} />

        <div className="app-shell__panel">
          <div className="app-shell__hero">
          <h2>{snapshot.scenarioTitle ?? 'Loading scenario…'}</h2>
          <p>
            AI context bundles assemble character beliefs (not ground truth), mock LLM providers
            generate dialogue, and validators scan for leaked secrets before anything hits the sim.
          </p>
          <div className="app-shell__status" role="status" aria-live="polite">
            <span className="app-shell__status-label">Engine status</span>
            <span className="app-shell__status-value">
              {isReady ? 'AI layer active (mock provider)' : 'Bootstrapping…'}
            </span>
            <span className="app-shell__status-label">Clock</span>
            <span className="app-shell__status-value">
              {formatClock(
                snapshot.timestamp.day,
                snapshot.timestamp.phase,
                snapshot.timestamp.tick,
              )}
            </span>
            <span className="app-shell__status-label">Social events</span>
            <span className="app-shell__status-value">{snapshot.socialEventCount}</span>
            <span className="app-shell__status-label">Player knowledge</span>
            <span className="app-shell__status-value">{snapshot.playerKnowledgeCount}</span>
          </div>

          {snapshot.mockDialogue && (
            <div className="app-shell__mock-dialogue">
              <span className="app-shell__mock-dialogue-label">
                Mock LLM · {snapshot.mockDialogue.speakerName} → {snapshot.mockDialogue.listenerName}
              </span>
              <p className="app-shell__mock-dialogue-line">&ldquo;{snapshot.mockDialogue.line}&rdquo;</p>
              {snapshot.mockDialogue.nonVerbal && (
                <span className="app-shell__mock-dialogue-meta">
                  {snapshot.mockDialogue.nonVerbal} · via {snapshot.mockDialogue.providerId}
                </span>
              )}
            </div>
          )}

          <div className="app-shell__player-input">
            <label className="app-shell__input-label" htmlFor="player-action-input">
              What do you do?
            </label>
            <div className="app-shell__input-row">
              <input
                id="player-action-input"
                className="app-shell__text-input"
                type="text"
                value={playerInput}
                placeholder='e.g. Tell Jake that Emma seems distant'
                onChange={(event) => {
                  setPlayerInput(event.target.value);
                  setInputError(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    handleSubmit();
                  }
                }}
              />
              <button
                type="button"
                className="app-shell__button app-shell__button--accent"
                onClick={() => {
                  handleSubmit();
                }}
              >
                Queue
              </button>
            </div>
            {inputError && <p className="app-shell__input-error">{inputError}</p>}
            <p className="app-shell__input-hint">
              Try: Tell Jake about Emma · Comfort Emma · Spread rumour to Mia that Jake is struggling
            </p>
          </div>

          {snapshot.recentPlayerActions.length > 0 && (
            <ul className="app-shell__player-actions">
              {snapshot.recentPlayerActions.map((action) => (
                <li key={action.id} className="app-shell__player-action-card">
                  <span className="app-shell__player-action-input">{action.rawInput}</span>
                  <span className="app-shell__player-action-meta">
                    → {action.targetCharacterId} · {action.status}
                    {action.outcome ? ` · ${action.outcome}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {snapshot.memories.some((entry) => entry.activeCount > 0) && (
            <ul className="app-shell__memories">
              {snapshot.memories
                .filter((entry) => entry.activeCount > 0)
                .map((entry) => (
                  <li key={entry.characterId} className="app-shell__memory-card">
                    <span className="app-shell__memory-name">
                      {entry.name} · {entry.activeCount} active
                    </span>
                    {entry.topSummary && (
                      <span className="app-shell__memory-summary">{entry.topSummary}</span>
                    )}
                  </li>
                ))}
            </ul>
          )}

          {snapshot.relationships.length > 0 && (
            <ul className="app-shell__relationships">
              {snapshot.relationships.map((edge) => (
                <li
                  key={`${edge.fromCharacterId}-${edge.toCharacterId}`}
                  className="app-shell__relationship-card"
                >
                  <span className="app-shell__relationship-pair">
                    {edge.fromName} → {edge.toName}
                  </span>
                  <span className="app-shell__relationship-metrics">
                    trust {edge.trust} · love {edge.love} · attraction {edge.attraction}
                  </span>
                  <span className="app-shell__relationship-state">{edge.state}</span>
                </li>
              ))}
            </ul>
          )}

          {snapshot.characters.length > 0 && (
            <ul className="app-shell__cast">
              {snapshot.characters.map((character) => (
                <li key={character.entityId} className="app-shell__cast-card">
                  <span className="app-shell__cast-name">{character.name}</span>
                  <span className="app-shell__cast-role">
                    {character.role} · {character.roomId.replace('_', ' ')}
                  </span>
                  <span className="app-shell__cast-mood">{character.moodLabel}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="app-shell__controls">
            <button
              type="button"
              className="app-shell__button app-shell__button--accent"
              onClick={() => {
                void mockDialogue();
              }}
            >
              Mock LLM: Emma → Jake
            </button>
            <button
              type="button"
              className="app-shell__button"
              onClick={() => {
                demoInsult();
              }}
            >
              Demo: Emma insults Jake
            </button>
            <button
              type="button"
              className="app-shell__button"
              onClick={() => {
                step();
              }}
            >
              Step tick
            </button>
            <button
              type="button"
              className="app-shell__button"
              onClick={() => {
                runTicks(10);
              }}
            >
              Run 10 ticks
            </button>
            <button
              type="button"
              className="app-shell__button app-shell__button--ghost"
              onClick={() => {
                if (snapshot.isPaused) {
                  resume();
                } else {
                  pause();
                }
              }}
            >
              {snapshot.isPaused ? 'Resume' : 'Pause'}
            </button>
          </div>
        </div>
        </div>
      </main>

      <footer className="app-shell__footer">Next: M9 Dialogue Pipeline</footer>
    </div>
  );
}
