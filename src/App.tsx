import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CONTENT, createRun } from './engine/index';

type Run = ReturnType<typeof createRun>;

function freshSeed(): string {
  const words = crypto.getRandomValues(new Uint32Array(2));
  return `quarter-${Array.from(words, (word) => word.toString(16).padStart(8, '0')).join('')}`;
}

export default function App() {
  const [seedInput, setSeedInput] = useState('');
  const [run, setRun] = useState<Run | null>(null);
  const [error, setError] = useState<string | null>(null);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const startHeading = useRef<HTMLHeadingElement>(null);
  const seedField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (run) previewHeading.current?.focus();
    else startHeading.current?.focus();
  }, [run]);

  function start(seed: string) {
    try {
      const newRun = createRun(seed);
      setRun(newRun);
      setSeedInput(newRun.seed);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create quarter.');
    }
  }

  function handlePlay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    start(seedInput.trim() || freshSeed());
  }

  function returnToStart() {
    setRun(null);
    setError(null);
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <span className="app-name">Dungeon Architect</span>
        <span className="build-label">Foundation preview</span>
      </header>

      {run === null ? (
        <section className="start-paper" aria-labelledby="start-title">
          <div className="paper-crest" aria-hidden="true">
            <span className="crest-tower" />
            <span className="crest-gate" />
            <span className="crest-pennant" />
          </div>
          <h1 id="start-title" ref={startHeading} tabIndex={-1}>Open your dungeon</h1>
          <p className="description">
            Start a quarter in the Abandoned Basement as the Goblin King.
          </p>
          <form className="start-form" onSubmit={handlePlay}>
            <label htmlFor="seed">Seed <span className="optional">(optional)</span></label>
            <input
              ref={seedField}
              id="seed"
              type="text"
              value={seedInput}
              onChange={(event) => setSeedInput(event.target.value)}
              placeholder="Generate a new seed"
              aria-describedby="seed-hint"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
            />
            <p className="field-hint" id="seed-hint">Enter the same seed to recreate a quarter.</p>
            <button type="submit" className="primary-action">Play</button>
            {seedInput && (
              <button
                type="button"
                className="secondary-action"
                onClick={() => {
                  setSeedInput('');
                  seedField.current?.focus();
                }}
              >
                Clear seed
              </button>
            )}
          </form>
          <div className="prototype-note">
            <strong>Available now:</strong> create a seeded dungeon and inspect its starter room offer.
            Room selection, combat, and resume arrive in later prototype tasks.
          </div>
        </section>
      ) : (
        <section className="run-paper" aria-labelledby="run-title">
          <button type="button" className="text-action" onClick={returnToStart}>
            ← Return to start
          </button>
          <h1 id="run-title" ref={previewHeading} tabIndex={-1}>Your first quarter</h1>
          <div className="run-seed">
            <span>Seed</span>
            <code>{run.seed}</code>
          </div>
          <dl className="run-stats">
            <div className="stat">
              <dt>Shift / Incident</dt>
              <dd>{run.shift} / {run.incident}</dd>
            </div>
            <div className="stat">
              <dt>Run gold</dt>
              <dd>{run.gold}g</dd>
            </div>
            <div className="stat">
              <dt>Core integrity</dt>
              <dd>{run.core.hp}/{run.core.maxHp}</dd>
            </div>
          </dl>

          <div className="offer-heading">
            <h2>Starter room offer</h2>
            <span className="offer-tag">Free to build</span>
          </div>
          <p className="offer-description">Preview only — building rooms is the next prototype task.</p>
          <ul className="room-offer" aria-label="Generated starter room offer">
            {run.roomOffer.map((roomId) => {
              const room = CONTENT.rooms.find((entry) => entry.id === roomId);
              return room ? (
                <li className="room-card" key={roomId}>
                  <div className="room-title">
                    <h3>{room.name}</h3>
                    <span className="room-kind">{room.kind === 'path' ? 'Path' : 'Support'}</span>
                  </div>
                  <p>{room.description}</p>
                  <div className="room-properties">
                    <span>{room.capacity} monster slot{room.capacity === 1 ? '' : 's'}</span>
                    <span>{room.trapSlots} trap slot{room.trapSlots === 1 ? '' : 's'}</span>
                  </div>
                </li>
              ) : (
                <li className="room-card unknown-room" key={roomId}>Unknown room: {roomId}</li>
              );
            })}
          </ul>
          <div className="run-actions">
            <button type="button" className="primary-action" onClick={() => start(freshSeed())}>
              Generate a new quarter
            </button>
            <button type="button" className="secondary-action" onClick={() => start(run.seed)}>
              Repeat this seed
            </button>
          </div>
        </section>
      )}

      {error && <p className="error-message" role="alert">{error}</p>}
    </main>
  );
}
