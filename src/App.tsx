import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CONTENT, type RoomDefinition } from './engine/content';
import { createRun, generateHero, type Hero, type RoomInstance, type RunState } from './engine/state';
import {
  assignMonster, attachSupport, buildRoom, chooseStarter, installTrap,
  moveRoom, recruitMonster, removeRoom,
} from './engine/layout';
import { advanceBattle, beginBattle, type BattleSession, type BattleSnapshot } from './engine/combat';

type Speed = 1 | 2 | 4;
type LayoutCommand = (run: RunState) => RunState;

interface SandboxState {
  run: RunState | null;
  battle: BattleSession | null;
  paused: boolean;
  speed: Speed;
  error: string | null;
}

const NORMAL_EVENT_MS = 650;
const initialState: SandboxState = { run: null, battle: null, paused: false, speed: 1, error: null };

function freshSeed(): string {
  const words = crypto.getRandomValues(new Uint32Array(2));
  return `quarter-${Array.from(words, (word) => word.toString(16).padStart(8, '0')).join('')}`;
}

function errorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : 'Action failed. Please try again.';
}

function definition(room: RoomInstance): RoomDefinition | undefined {
  return CONTENT.rooms.find((entry) => entry.id === room.definitionId);
}

function pathRooms(run: RunState): RoomInstance[] {
  return run.rooms.filter((room) => definition(room)?.kind === 'path');
}

function roomName(room: RoomInstance, path: RoomInstance[]): string {
  const index = path.findIndex((entry) => entry.id === room.id);
  return `${index + 1}. ${definition(room)?.name ?? room.definitionId}`;
}

function snapshotAt(battle: BattleSession): BattleSnapshot {
  return battle.cursor === 0 ? battle.initial : battle.events[battle.cursor - 1]?.snapshot ?? battle.initial;
}

/** Decorative paper scene; data and behavior are supplied entirely by room/roster state. */
function RoomArt({ room }: { room: string }) {
  const tone = room === 'SPIKE_CORRIDOR' ? 'spikes'
    : room === 'GOBLIN_BARRACKS' ? 'barracks'
      : room === 'MIMIC_NEST' ? 'nest' : room === 'BLACKSMITH' ? 'forge' : 'plain';
  return (
    <span className={`room-art art-${tone}`} aria-hidden="true">
      <span className="art-back" />
      <span className="art-prop prop-one" />
      <span className="art-prop prop-two" />
      <span className="art-prop prop-three" />
      <span className="art-floor" />
    </span>
  );
}

function Health({ label, hp, maxHp }: { label: string; hp: number; maxHp: number }) {
  return (
    <div className="health-display">
      <span><span>{label}</span><strong>{hp}/{maxHp}</strong></span>
      <progress aria-label={label} max={maxHp} value={hp} />
    </div>
  );
}

function HeroCard({ hero, snapshot, current }: { hero: Hero; snapshot?: BattleSnapshot; current: boolean }) {
  const heroClass = CONTENT.classes.find((entry) => entry.id === hero.classId);
  const personality = CONTENT.personalities.find((entry) => entry.id === hero.personalityId);
  return (
    <section className={`hero-card${current ? ' current-hero' : ''}`} aria-labelledby="hero-title">
      <span className="hero-paper-token" data-class={hero.classId} aria-hidden="true" />
      <div className="hero-details">
        <p className="eyebrow">{current ? 'Encounter adventurer' : 'Incoming adventurer'}</p>
        <h2 id="hero-title">{hero.name}</h2>
        <p className="hero-traits">{heroClass?.name ?? hero.classId} · {personality?.name ?? hero.personalityId} · Lv. {hero.level}</p>
        <Health label="Adventurer HP" hp={snapshot?.heroHp ?? hero.hp} maxHp={hero.maxHp} />
        <p className="combat-stats">ATK {hero.attack} · DEF {hero.defense}</p>
        <p className="trait-detail">{heroClass?.description} {personality?.description}</p>
      </div>
    </section>
  );
}

interface PathProps {
  run: RunState;
  path: RoomInstance[];
  snapshot?: BattleSnapshot;
  battleComplete: boolean;
  applyLayout: (command: LayoutCommand) => void;
}

function DungeonPath({ run, path, snapshot, battleComplete, applyLayout }: PathProps) {
  const planning = run.phase === 'planning';
  const supports = run.rooms.filter((room) => definition(room)?.kind === 'support');
  return (
    <section className="dungeon-section" aria-labelledby="dungeon-title">
      <div className="section-heading">
        <h2 id="dungeon-title">Dungeon path</h2>
        <span>{path.length}/{CONTENT.rules.pathSlots} rooms</span>
      </div>
      <p className="field-hint">{planning ? 'Arrange rooms from entrance to core. Defender assignments and traps travel with their room.' : 'Layout locked for this encounter.'}</p>
      <div className="dungeon-stage">
        <div className="stage-marker">Entrance</div>
        <ol className="path-list">
          {path.map((room, index) => {
            const roomDef = definition(room);
            if (!roomDef) return null;
            const active = !battleComplete && snapshot?.roomId === room.id;
            const trap = CONTENT.traps.find((entry) => entry.id === room.trapId);
            const linkedSupports = supports.filter((support) => support.attachedPathId === room.id);
            const name = roomName(room, path);
            return (
              <li className={`path-module${active ? ' active-module' : ''}`} key={room.id}>
                <article className="path-room" aria-label={name} aria-current={active ? 'step' : undefined}>
                  <div className="path-room-top">
                    <RoomArt room={room.definitionId} />
                    <div>
                      <h3>{name}</h3>
                      {active && <span className="active-label">Adventurer here</span>}
                      <p>{roomDef.entryDamage !== undefined ? `Entry damage: ${roomDef.entryDamage}` : `${room.occupantIds.length}/${roomDef.capacity} defenders`}</p>
                      <p>{trap ? `Trap: ${trap.name}` : roomDef.trapSlots > 0 ? 'Trap slot empty' : 'No trap slots'}</p>
                    </div>
                  </div>
                  {room.occupantIds.length > 0 && (
                    <ul className="occupant-list" aria-label={`Defenders in ${name}`}>
                      {room.occupantIds.map((rosterId) => {
                        const member = run.roster.find((entry) => entry.id === rosterId);
                        const monster = CONTENT.monsters.find((entry) => entry.id === member?.definitionId);
                        if (!monster) return null;
                        const hp = snapshot?.monsterHp[rosterId] ?? monster.hp;
                        return (
                          <li key={rosterId} className={hp === 0 ? 'knocked-out' : ''}>
                            <span className="defender-token" data-monster={monster.id} aria-hidden="true" />
                            <span>{monster.name}</span>
                            <span>{hp === 0 ? 'KO' : `${hp}/${monster.hp} HP`}</span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <div className="room-controls">
                    <button type="button" disabled={!planning || index === 0}
                      aria-label={`Move ${name} toward entrance`}
                      onClick={() => applyLayout((state) => moveRoom(state, room.id, -1))}>↑ Entrance</button>
                    <button type="button" disabled={!planning || index === path.length - 1}
                      aria-label={`Move ${name} toward core`}
                      onClick={() => applyLayout((state) => moveRoom(state, room.id, 1))}>↓ Core</button>
                    <button type="button" disabled={!planning} className="remove-button"
                      aria-label={`Remove ${name}`}
                      onClick={() => {
                        if (window.confirm(`Remove ${name}? No refund. Defenders are returned to the roster and traps are lost.`)) {
                          applyLayout((state) => removeRoom(state, room.id));
                        }
                      }}>Remove</button>
                  </div>
                  {roomDef.trapSlots > 0 && !trap && (
                    <details className="trap-options">
                      <summary>Install trap</summary>
                      <div className="purchase-list">
                        {CONTENT.traps.map((entry) => (
                          <div className="purchase-item" key={entry.id}>
                            <div><strong>{entry.name}</strong><p>{entry.description}</p></div>
                            <button type="button" disabled={!planning || run.gold < entry.cost}
                              aria-label={`Install ${entry.name} in ${name} for ${entry.cost} gold`}
                              onClick={() => applyLayout((state) => installTrap(state, room.id, entry.id))}>{entry.cost}g</button>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}
                </article>
                {linkedSupports.map((support) => (
                  <div className="attached-support" key={support.id}>
                    <span aria-hidden="true">↳</span> {definition(support)?.name ?? support.definitionId} · Attached support
                  </div>
                ))}
              </li>
            );
          })}
        </ol>
        {path.length === 0 && <p className="empty-path">No path rooms. Build a room before starting combat.</p>}
        <div className={`stage-marker core-marker${!battleComplete && snapshot?.roomId === CONTENT.lord.id ? ' active-core' : ''}`}>
          {CONTENT.lord.name} · Core
          {!battleComplete && snapshot?.roomId === CONTENT.lord.id && <span className="active-label">Adventurer here</span>}
        </div>
      </div>
      <div className="support-panel">
        <strong>Support · {supports.length}/{CONTENT.rules.supportSlots}</strong>
        {run.incident <= CONTENT.rules.supportUnlockIncident ? (
          <p>Locked until after incident {CONTENT.rules.supportUnlockIncident}. This trial ends at incident 2.</p>
        ) : (
          <>
            {supports.map((support) => (
              <div className="support-row" key={support.id}>
                <label>
                  {definition(support)?.name ?? support.definitionId}
                  <select value={support.attachedPathId ?? ''} disabled={!planning}
                    onChange={(event) => {
                      const targetId = event.target.value;
                      if (targetId) applyLayout((state) => attachSupport(state, support.id, targetId));
                    }}>
                    <option value="" disabled>Choose occupied room</option>
                    {path.filter((room) => room.occupantIds.length > 0).map((room) => (
                      <option value={room.id} key={room.id}>{roomName(room, path)}</option>
                    ))}
                  </select>
                </label>
                <button className="remove-button" type="button" disabled={!planning}
                  onClick={() => {
                    if (window.confirm('Remove this support room? No refund.')) applyLayout((state) => removeRoom(state, support.id));
                  }}>Remove</button>
              </div>
            ))}
            {supports.length < CONTENT.rules.supportSlots && CONTENT.rooms.filter((entry) => entry.kind === 'support').map((entry) => (
              <div className="purchase-list" key={entry.id}>
                <p>{entry.name} · {entry.cost}g · {entry.description}</p>
                {path.filter((room) => room.occupantIds.length > 0).map((room) => (
                  <button type="button" key={room.id} disabled={!planning || run.gold < entry.cost}
                    onClick={() => applyLayout((state) => buildRoom(state, entry.id, room.id))}>Attach to {roomName(room, path)}</button>
                ))}
              </div>
            ))}
          </>
        )}
      </div>
    </section>
  );
}

function PlanningTools({ run, path, snapshot, applyLayout }: Pick<PathProps, 'run' | 'path' | 'snapshot' | 'applyLayout'>) {
  const planning = run.phase === 'planning';
  return (
    <div className="planning-tools">
      <details className="panel-details" open={planning}>
        <summary><span>Defender roster</span><span>{run.roster.length}/{CONTENT.rules.rosterCapacity}</span></summary>
        <div className="panel-content">
          {run.roster.length === 0 && <p className="field-hint">No defenders recruited.</p>}
          <ul className="roster-list">
            {run.roster.map((member, index) => {
              const monster = CONTENT.monsters.find((entry) => entry.id === member.definitionId);
              if (!monster) return null;
              const assigned = path.find((room) => room.occupantIds.includes(member.id));
              const hp = snapshot?.monsterHp[member.id] ?? monster.hp;
              return (
                <li key={member.id} className="roster-member">
                  <div className="roster-info">
                    <span className="defender-token" data-monster={monster.id} aria-hidden="true" />
                    <div>
                      <h3>{monster.name} #{index + 1}</h3>
                      <p>{hp === 0 ? 'KO' : `${hp}/${monster.hp} HP`} · ATK {monster.attack} · DEF {monster.defense}</p>
                      <p className="field-hint">{monster.description}</p>
                    </div>
                  </div>
                  <label className="assignment-label">
                    <span>Assign {monster.name} #{index + 1}</span>
                    <select value={assigned?.id ?? ''} disabled={!planning}
                      onChange={(event) => {
                        const targetId = event.target.value || null;
                        applyLayout((state) => assignMonster(state, member.id, targetId));
                      }}>
                      <option value="">Unassigned</option>
                      {path.filter((room) => (definition(room)?.capacity ?? 0) > 0).map((room) => {
                        const roomDef = definition(room)!;
                        return <option key={room.id} value={room.id}
                          disabled={room.occupantIds.length >= roomDef.capacity && assigned?.id !== room.id}>
                          {roomName(room, path)} ({room.occupantIds.length}/{roomDef.capacity})
                        </option>;
                      })}
                    </select>
                  </label>
                </li>
              );
            })}
          </ul>
          <h3>Recruit</h3>
          <div className="purchase-list">
            {CONTENT.monsters.map((monster) => (
              <div key={monster.id} className="purchase-item">
                <div><strong>{monster.name}</strong><p>{monster.description}</p></div>
                <button type="button" aria-label={`Recruit ${monster.name} for ${monster.recruitmentCost} gold`}
                  disabled={!planning || monster.recruitmentCost === undefined || run.gold < monster.recruitmentCost || run.roster.length >= CONTENT.rules.rosterCapacity}
                  onClick={() => applyLayout((state) => recruitMonster(state, monster.id))}>{monster.recruitmentCost}g</button>
              </div>
            ))}
          </div>
        </div>
      </details>
      <details className="panel-details" open={planning}>
        <summary><span>Build room</span><span>{path.length}/{CONTENT.rules.pathSlots}</span></summary>
        <div className="panel-content">
          <p className="field-hint purchase-note">Sandbox: buy any available path room. Later trials use incident-specific offers.</p>
          <div className="purchase-list">
            {CONTENT.rooms.filter((entry) => entry.kind === 'path').map((entry) => (
              <div className="purchase-item" key={entry.id}>
                <RoomArt room={entry.id} />
                <div><strong>{entry.name}</strong><p>{entry.entryDamage !== undefined ? `Entry damage ${entry.entryDamage}` : `${entry.capacity} defender slots`} · {entry.trapSlots} trap slot · No free recruit</p></div>
                <button type="button" disabled={!planning || path.length >= CONTENT.rules.pathSlots || run.gold < entry.cost}
                  aria-label={`Build ${entry.name} for ${entry.cost} gold`}
                  onClick={() => applyLayout((state) => buildRoom(state, entry.id))}>{entry.cost}g</button>
              </div>
            ))}
          </div>
        </div>
      </details>
    </div>
  );
}

export default function App() {
  const [seedInput, setSeedInput] = useState('');
  const [game, setGame] = useState<SandboxState>(initialState);
  const { run, battle, paused, speed, error } = game;
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const startHeading = useRef<HTMLHeadingElement>(null);
  const seedField = useRef<HTMLInputElement>(null);

  const phase = run?.phase;
  useEffect(() => {
    if (phase) previewHeading.current?.focus();
    else startHeading.current?.focus();
  }, [phase]);

  useEffect(() => {
    if (phase !== 'combat' || paused) return;
    const timer = window.setInterval(() => {
      // The current committed model is always used; outdated timer callbacks cannot
      // consume stale events after pause, restart or a speed switch.
      setGame((current) => {
        if (!current.run || !current.battle || current.run.phase !== 'combat'
            || current.paused || current.speed !== speed) return current;
        try {
          const next = advanceBattle(current.run, current.battle);
          return { ...current, ...next };
        } catch (cause) {
          return { ...current, paused: true, error: errorMessage(cause) };
        }
      });
    }, NORMAL_EVENT_MS / speed);
    return () => window.clearInterval(timer);
  }, [phase, paused, speed]);

  function start(seed: string) {
    try {
      const newRun = createRun(seed);
      setGame({ ...initialState, run: newRun });
      setSeedInput(newRun.seed);
    } catch (cause) {
      setGame((current) => ({ ...current, error: errorMessage(cause) }));
    }
  }

  function handlePlay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    start(seedInput.trim() || freshSeed());
  }

  function returnToStart() {
    if (run?.phase === 'planning' || run?.phase === 'combat') {
      if (!window.confirm('Leave this trial? Current changes and encounter progress will be discarded.')) return;
    }
    setGame(initialState);
  }

  function applyLayout(command: LayoutCommand) {
    setGame((current) => {
      if (!current.run) return current;
      try {
        return { ...current, run: command(current.run), error: null };
      } catch (cause) {
        return { ...current, error: errorMessage(cause) };
      }
    });
  }

  function startEncounter() {
    setGame((current) => {
      if (!current.run || current.run.phase !== 'planning') return current;
      try {
        const next = beginBattle(current.run);
        return { ...current, ...next, paused: false, error: null };
      } catch (cause) {
        return { ...current, error: errorMessage(cause) };
      }
    });
  }

  const snapshot = battle ? snapshotAt(battle) : undefined;
  const hero = run && run.phase !== 'starter' ? battle?.hero ?? generateHero(run.seed, run.incident) : undefined;
  const path = run ? pathRooms(run) : [];
  const complete = phase === 'settled' || phase === 'lost';
  const latestEvent = battle && battle.cursor > 0 ? battle.events[battle.cursor - 1] : undefined;
  const visibleEvents = battle?.events.slice(0, battle.cursor) ?? [];

  return (
    <main className="app-shell">
      <header className="app-header">
        <span className="app-name">Dungeon Architect</span>
        <span className="build-label">Combat sandbox</span>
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
            Build the Abandoned Basement and defend it against a visiting adventurer.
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
              autoCapitalize="none"
              spellCheck={false}
            />
            <p className="field-hint" id="seed-hint">Enter the same seed to replay a trial against the same adventurer.</p>
            <button type="submit" className="primary-action">Play</button>
            {seedInput && (
              <button
                type="button"
                className="secondary-action"
                onClick={() => {
                  setSeedInput('');
                  seedField.current?.focus();
                }}
              >Clear seed</button>
            )}
          </form>
          <p className="prototype-note">One-encounter sandbox for testing construction and combat. No full quarter or saved progress yet.</p>
        </section>
      ) : (
        <section className="run-paper" aria-labelledby="run-title">
          <button type="button" className="text-action" onClick={returnToStart}>← Return to start</button>
          <h1 id="run-title" ref={previewHeading} tabIndex={-1}>Abandoned Basement</h1>
          <div className="run-seed">
            <span>Seed</span>
            <code>{run.seed}</code>
          </div>
          <dl className="run-stats">
            <div className="stat">
              <dt>Incident / Shift</dt>
              <dd>{run.incident} / {run.shift}</dd>
            </div>
            <div className="stat">
              <dt>Run gold</dt>
              <dd>{run.gold}g</dd>
            </div>
          </dl>
          <Health label="Core integrity" hp={phase === 'combat' ? snapshot?.coreHp ?? run.core.hp : run.core.hp} maxHp={run.core.maxHp} />
          {run.phase === 'starter' ? (
            <div className="starter-choices">
              <div className="offer-heading">
                <h2>Choose your first room</h2>
                <span className="offer-tag">Free to build</span>
              </div>
              <p className="offer-description">Includes one starter recruit as described below.</p>
              <ul className="room-offer" aria-label="Generated starter room offer">
                {run.roomOffer.map((roomId) => {
                  const room = CONTENT.rooms.find((entry) => entry.id === roomId);
                  return room ? (
                    <li className="room-card" key={roomId}>
                      <div className="starter-room-content">
                        <RoomArt room={room.id} />
                        <div>
                          <div className="room-title"><h3>{room.name}</h3></div>
                          <p>{room.description}</p>
                          <div className="room-properties">
                            <span>{room.capacity} defender slot{room.capacity === 1 ? '' : 's'}</span>
                            <span>{room.trapSlots} trap slot{room.trapSlots === 1 ? '' : 's'}</span>
                          </div>
                        </div>
                      </div>
                      <button type="button" className="primary-action compact-action"
                        onClick={() => applyLayout((state) => chooseStarter(state, room.id))}
                        aria-label={`Choose ${room.name} for free`}>Choose this room</button>
                    </li>
                  ) : <li className="room-card unknown-room" key={roomId}>Unknown room: {roomId}</li>;
                })}
              </ul>
            </div>
          ) : (
            <>
              {hero && <HeroCard hero={hero} snapshot={snapshot} current={battle !== null} />}
              {battle && (
                <section className="battle-report" aria-labelledby="battle-report-title">
                  <div className="section-heading"><h2 id="battle-report-title">{complete ? 'Encounter report' : 'Combat timeline'}</h2><span>{battle.cursor}/{battle.events.length}</span></div>
                  <progress aria-label="Combat progress" max={battle.events.length || 1} value={battle.cursor} />
                  <p className="latest-event">{latestEvent?.message ?? 'Adventurer approaching the entrance.'}</p>
                  {complete && (
                    <div role="status" className={`outcome-banner ${battle.outcome === 'loss' ? 'outcome-loss' : 'outcome-win'}`}>
                      <h3>{battle.outcome === 'loss' ? 'Core destroyed' : battle.outcome === 'retreat' ? 'Adventurer retreated' : 'Dungeon defended!'}</h3>
                      <p>Gold earned: {battle.reward}g · Core: {run.core.hp}/{run.core.maxHp}</p>
                      <p>This sandbox encounter is complete.</p>
                    </div>
                  )}
                  <details className="combat-log">
                    <summary>Event log ({visibleEvents.length})</summary>
                    <ol reversed start={visibleEvents.length}>
                      {[...visibleEvents].reverse().map((entry) => <li key={entry.id}>{entry.message}</li>)}
                    </ol>
                  </details>
                </section>
              )}
              <DungeonPath run={run} path={path} snapshot={complete ? undefined : snapshot}
                battleComplete={complete} applyLayout={applyLayout} />
              {!complete && (
                <PlanningTools run={run} path={path} snapshot={snapshot} applyLayout={applyLayout} />
              )}
              <div className="command-bar">
                {error && <p className="error-message command-error" role="alert">{error}</p>}
                {phase === 'planning' ? (
                  <>
                    <button type="button" className="primary-action" disabled={path.length === 0}
                      onClick={startEncounter}>Start encounter</button>
                    {path.length === 0 && <p className="field-hint">Build a path room first.</p>}
                  </>
                ) : phase === 'combat' ? (
                  <div className="playback-controls">
                    <div className="playback-status" role="status">{paused ? 'Paused' : `Combat active · ${speed}×`}</div>
                    <div className="playback-buttons">
                      <button type="button" className="pause-button" aria-pressed={paused}
                        onClick={() => setGame((current) => current.run?.phase === 'combat'
                          ? { ...current, paused: !current.paused } : current)}>{paused ? 'Resume' : 'Pause'}</button>
                      <div className="speed-controls" role="group" aria-label="Combat speed">
                        {([1, 2, 4] as const).map((value) => (
                          <button key={value} type="button" aria-pressed={speed === value}
                            onClick={() => setGame((current) => ({ ...current, speed: value }))}>{value}×</button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : complete ? (
                  <div className="run-actions">
                    <button type="button" className="primary-action" onClick={() => start(run.seed)}>Retry same seed</button>
                    <button type="button" className="secondary-action" onClick={() => start(freshSeed())}>Try a new seed</button>
                  </div>
                ) : null}
              </div>
            </>
          )}
        </section>
      )}

      {error && (!run || phase === 'starter') && <p className="error-message" role="alert">{error}</p>}
    </main>
  );
}
