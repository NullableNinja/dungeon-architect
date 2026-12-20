import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { CONTENT, type RoomDefinition } from './engine/content';
import { type Hero, type RoomInstance, type RunState } from './engine/state';
import { type BattleSession, type BattleSnapshot } from './engine/combat';
import { createBoardQuarter, dispatchQuarter, type QuarterCommand, type QuarterOffer, type QuarterState } from './engine/quarter';
import { BOARD_SAVE_KEY, loadQuarter, saveQuarter, clearQuarter } from './engine/save';
import { monsterStats, lordAttack, entryDamage, poisonDamage } from './engine/modifiers';

import { Board, PaperArt, roomArtIndex } from './Board';
import './board.css';

type Speed = 1 | 2 | 4;

interface GameState {
  quarter: QuarterState | null;
  view: 'home' | 'run';
  paused: boolean;
  speed: Speed;
  error: string | null;
  recovery: string | null;
  savingDisabled: boolean;
  revision: number;
  playbackVersion: number;
}

const NORMAL_EVENT_MS = 650;
const initialState: GameState = {
  quarter: null, view: 'home', paused: true, speed: 1, error: null,
  recovery: null, savingDisabled: false, revision: 0, playbackVersion: 0,
};

function loadGame(): GameState {
  try {
    const saved = loadQuarter(window.localStorage, BOARD_SAVE_KEY);
    if (saved.status === 'ok') return { ...initialState, quarter: saved.state };
    if (saved.status === 'error') return { ...initialState, recovery: saved.message };
    return initialState;
  } catch (cause) {
    return { ...initialState, recovery: errorMessage(cause) };
  }
}

/** Pure update: storage is written by the committed-state effect, never inside React's updater. */
function transition(game: GameState, command: QuarterCommand): GameState {
  if (!game.quarter || game.view !== 'run') return game;
  try {
    const quarter = dispatchQuarter(game.quarter, command);
    return {
      ...game, quarter, revision: game.revision + 1, error: null,
      paused: command.type === 'start-battle' ? false : quarter.stage !== 'combat' || game.paused,
    };
  } catch (cause) {
    return { ...game, error: errorMessage(cause), paused: true };
  }
}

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
  return <PaperArt index={roomArtIndex(room)} className="room-art board-room-art"/>;
}

function Health({ label, hp, maxHp }: { label: string; hp: number; maxHp: number }) {
  return (
    <div className="health-display">
      <span><span>{label}</span><strong>{hp}/{maxHp}</strong></span>
      <progress aria-label={label} max={maxHp} value={hp} />
    </div>
  );
}

function HeroCard({ hero, snapshot, current, kind }: { hero: Hero; snapshot?: BattleSnapshot; current: boolean; kind?: BattleSession['kind'] }) {
  const heroClass = CONTENT.classes.find((entry) => entry.id === hero.classId);
  const personality = CONTENT.personalities.find((entry) => entry.id === hero.personalityId);
  return (
    <section className={`hero-card${current ? ' current-hero' : ''}`} aria-labelledby="hero-title">
      <span className="hero-paper-token" data-class={hero.classId} aria-hidden="true" />
      <div className="hero-details">
        <p className="eyebrow">{kind === 'champion' ? 'Final champion' : kind === 'elite' ? 'Elite adventurer' : current ? 'Encounter adventurer' : 'Incoming adventurer'}</p>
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
  planning: boolean;
  dispatch: (command: QuarterCommand) => void;
}

function DungeonPath({ run, path, snapshot, planning, dispatch }: PathProps) {
  const supports = run.rooms.filter((room) => definition(room)?.kind === 'support');
  return (
    <section className="dungeon-section" aria-labelledby="dungeon-title">
      <div className="section-heading">
        <h2 id="dungeon-title">Dungeon path</h2>
        <span>{path.length}/{CONTENT.rules.pathSlots} rooms</span>
      </div>
      <p className="field-hint">{planning ? 'Arrange rooms from entrance to core. Keep at least one path room. Defenders and traps travel with their room.' : 'Room edits are available before combat and during incident review.'}</p>
      <div className="dungeon-stage">
        <div className="stage-marker">Entrance</div>
        <ol className="path-list">
          {path.map((room, index) => {
            const roomDef = definition(room);
            if (!roomDef) return null;
            const active = snapshot?.roomId === room.id;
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
                      <p className="room-instance">Room ID: {room.id}</p>
                      {active && <span className="active-label">Adventurer here</span>}
                      <p>{roomDef.entryDamage !== undefined ? `Base entry damage: ${entryDamage(run, roomDef.entryDamage)}` : `${room.occupantIds.length}/${roomDef.capacity} defenders`}</p>
                      <p>{trap ? `Trap: ${trap.name}` : roomDef.trapSlots > 0 ? 'Trap slot empty' : 'No trap slots'}</p>
                      {trap && <p>{trap.effect.kind === 'damage'
                        ? `Base entry damage: ${entryDamage(run, trap.effect.damage)}`
                        : trap.effect.kind === 'poison'
                          ? `Poison: ${poisonDamage(run, trap.effect.damage)} damage × ${trap.effect.turns} hero turns`
                          : trap.description}</p>}
                    </div>
                  </div>
                  {room.occupantIds.length > 0 && (
                    <ul className="occupant-list" aria-label={`Defenders in ${name}`}>
                      {room.occupantIds.map((rosterId) => {
                        const member = run.roster.find((entry) => entry.id === rosterId);
                        const monster = CONTENT.monsters.find((entry) => entry.id === member?.definitionId);
                        if (!monster) return null;
                        const stats = monsterStats(run, monster.id);
                        const hp = snapshot?.monsterHp[rosterId] ?? stats.hp;
                        return (
                          <li key={rosterId} className={hp === 0 ? 'knocked-out' : ''}>
                            <span className="defender-token" data-monster={monster.id} aria-hidden="true" />
                            <span>{monster.name}</span>
                            <span>{hp === 0 ? 'KO' : `${hp}/${stats.hp} HP`}</span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <div className="room-controls">
                    <button type="button" disabled={!planning || index === 0}
                      aria-label={`Move ${name} toward entrance`}
                      onClick={() => dispatch({ type: 'move', roomId: room.id, direction: -1, incident: run.incident })}>↑ Entrance</button>
                    <button type="button" disabled={!planning || index === path.length - 1}
                      aria-label={`Move ${name} toward core`}
                      onClick={() => dispatch({ type: 'move', roomId: room.id, direction: 1, incident: run.incident })}>↓ Core</button>
                    <button type="button" disabled={!planning || path.length === 1} className="remove-button"
                      aria-label={`Remove ${name}`}
                      onClick={() => {
                        if (window.confirm(`Remove ${name}? No refund. Defenders are returned to the roster and traps are lost.`)) {
                          dispatch({ type: 'remove', roomId: room.id, incident: run.incident });
                        }
                      }}>Remove</button>
                  </div>
                </article>
                {linkedSupports.map((support) => (
                  <div className="attached-support" key={support.id}>
                    <span aria-hidden="true">↳</span> {definition(support)?.name ?? support.definitionId} · Attached support
                    <span> · +{definition(support)?.occupantAttackBonus ?? 0} defender ATK</span>
                  </div>
                ))}
              </li>
            );
          })}
        </ol>
        {path.length === 0 && <p className="empty-path">No path rooms. Build a room before starting combat.</p>}
        <div className={`stage-marker core-marker${snapshot?.roomId === CONTENT.lord.id ? ' active-core' : ''}`}>
          {CONTENT.lord.name} · Core<br /><span className="core-stat">ATK {lordAttack(run)} · DEF {CONTENT.lord.defense}</span>
          {snapshot?.roomId === CONTENT.lord.id && <span className="active-label">Adventurer here</span>}
        </div>
      </div>
      <div className="support-panel">
        <strong>Support · {supports.length}/{CONTENT.rules.supportSlots}</strong>
        {run.incident <= CONTENT.rules.supportUnlockIncident ? (
          <p>Locked until after incident {CONTENT.rules.supportUnlockIncident}.</p>
        ) : (
          <>
            {supports.map((support) => (
              <div className="support-row" key={support.id}>
                <label>
                  {definition(support)?.name ?? support.definitionId}
                  <select value={support.attachedPathId ?? ''} disabled={!planning}
                    onChange={(event) => {
                      const targetId = event.target.value;
                      if (targetId) dispatch({ type: 'attach', supportId: support.id, pathId: targetId, incident: run.incident });
                    }}>
                    <option value="" disabled>Choose occupied room</option>
                    {path.filter((room) => room.occupantIds.length > 0).map((room) => (
                      <option value={room.id} key={room.id}>{roomName(room, path)}</option>
                    ))}
                  </select>
                </label>
                <button className="remove-button" type="button" disabled={!planning}
                  onClick={() => {
                    if (window.confirm('Remove this support room? No refund.')) dispatch({ type: 'remove', roomId: support.id, incident: run.incident });
                  }}>Remove</button>
              </div>
            ))}
            {supports.length < CONTENT.rules.supportSlots && <p>Support rooms may be offered during construction incidents.</p>}
          </>
        )}
      </div>
    </section>
  );
}

function PlanningTools({ run, path, snapshot, planning, dispatch }: PathProps) {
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
              const stats = monsterStats(run, monster.id);
              const hp = snapshot?.monsterHp[member.id] ?? stats.hp;
              const supportBonus = assigned ? run.rooms.filter((room) => room.attachedPathId === assigned.id)
                .reduce((total, room) => total + (definition(room)?.occupantAttackBonus ?? 0), 0) : 0;
              return (
                <li key={member.id} className="roster-member">
                  <div className="roster-info">
                    <span className="defender-token" data-monster={monster.id} aria-hidden="true" />
                    <div>
                      <h3>{monster.name} #{index + 1}</h3>
                      <p>{hp === 0 ? 'KO' : `${hp}/${stats.hp} HP`} · ATK {stats.attack + supportBonus} · DEF {stats.defense}</p>
                      <p className="field-hint">{monster.description}</p>
                    </div>
                  </div>
                  <label className="assignment-label">
                    <span>Assign {monster.name} #{index + 1}</span>
                    <select value={assigned?.id ?? ''} disabled={!planning}
                      onChange={(event) => {
                        const targetId = event.target.value || null;
                        dispatch({ type: 'assign', rosterId: member.id, roomId: targetId, incident: run.incident });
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
          <p className="field-hint">Room assignments are free between encounters. Hires arrive through incident offers.</p>
        </div>
      </details>
    </div>
  );
}

const offerLabels: Record<QuarterOffer['kind'], string> = {
  'starter-build': 'Opening build',
  combat: 'Routine encounter',
  construction: 'Construction',
  'elite-review': 'Elite review',
  upgrade: 'Run upgrade',
  preparation: 'Final preparations',
  champion: 'Champion',
  event: 'Event',
  merchant: 'Trap merchant',
  recruit: 'Recruitment',
  loot: 'Loot',
};

function IncidentOffer({ offer, incident, choose }: {
  offer: QuarterOffer;
  incident: number;
  choose: (command: QuarterCommand) => void;
}) {
  return (
    <section className="starter-choices" aria-labelledby="offer-title">
      <div className="offer-heading">
        <h2 id="offer-title">{offer.title}</h2>
        <span className="offer-tag">{offerLabels[offer.kind]}</span>
      </div>
      <p className="offer-description">{offer.description}</p>
      <ul className={`room-offer ${offer.kind === 'construction' || offer.kind === 'starter-build' ? 'illustrated-offer' : ''}`} aria-label="Incident choices">
        {offer.options.map((option) => (
          <li className={`room-card ${option.id === 'skip' ? 'skip-card' : ''}`} key={option.id}>
            {option.id !== 'skip' && <PaperArt index={option.id.startsWith('starter:') || option.id.startsWith('build:') ? roomArtIndex(option.id.split(':')[1]!) : offer.kind === 'upgrade' ? 6 : offer.kind === 'recruit' ? 5 : offer.kind === 'merchant' || offer.kind === 'preparation' ? 8 : offer.kind === 'loot' ? 7 : 3} className="offer-art"/>}
            <div className="room-title">
              <h3>{option.label}</h3>
              <span className="offer-cost">{option.cost === 0 ? '0g' : `${option.cost}g`}</span>
            </div>
            <p>{option.description}</p>
            <button type="button" className="primary-action compact-action"
              aria-label={`Choose ${option.label} · ${option.cost} gold`}
              onClick={() => choose({ type: 'choose', incident, offerId: offer.id, optionId: option.id })}>
              {option.id.startsWith('starter:') ? 'Open room' : option.id.startsWith('build:') ? 'Build room' : option.id === 'skip' ? 'Skip' : option.label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function EncounterReport({ battle, run, settled }: { battle: BattleSession; run: RunState; settled: boolean }) {
  const latestEvent = battle.cursor > 0 ? battle.events[battle.cursor - 1] : undefined;
  const visibleEvents = battle.events.slice(0, battle.cursor);
  return (
    <section className="battle-report" aria-labelledby="battle-report-title">
      <div className="section-heading">
        <h2 id="battle-report-title">{settled ? 'Encounter report' : 'Combat timeline'}</h2>
        <span>{battle.cursor}/{battle.events.length}</span>
      </div>
      <progress aria-label="Combat progress" max={battle.events.length || 1} value={battle.cursor} />
      <p className="latest-event">{latestEvent?.message ?? 'Adventurer approaching the entrance.'}</p>
      {settled && (
        <div role="status" className={`outcome-banner ${battle.outcome === 'loss' ? 'outcome-loss' : 'outcome-win'}`}>
          <h3>{battle.outcome === 'loss' ? 'Core destroyed' : battle.outcome === 'retreat' ? 'Adventurer retreated' : 'Dungeon defended!'}</h3>
          <p>Gold earned: {battle.reward}g · Core: {run.core.hp}/{run.core.maxHp}</p>
          {battle.outcome !== 'loss' && <p>Defenders recover to full HP after combat. Core damage persists.</p>}
          {battle.outcome === 'retreat' && <p>Retreat counts as a survived encounter in this prototype.</p>}
        </div>
      )}
      <details className="combat-log">
        <summary>Event log ({visibleEvents.length})</summary>
        <ol reversed start={visibleEvents.length}>
          {[...visibleEvents].reverse().map((entry) => <li key={entry.id}>{entry.message}</li>)}
        </ol>
      </details>
    </section>
  );
}

function AcquiredUpgrades({ run }: { run: RunState }) {
  const ids = run.upgradeIds ?? [];
  const upgrades = CONTENT.upgrades.filter((entry) => ids.includes(entry.id));
  return (
    <details className="panel-details upgrades-panel" open={ids.length > 0}>
      <summary><span>Quarter upgrades</span><span>{ids.length}</span></summary>
      <div className="panel-content">
        {upgrades.length === 0 ? <p className="field-hint">No upgrades acquired yet.</p> : (
          <ul className="upgrade-list">
            {upgrades.map((upgrade) => {
              const count = ids.filter((id) => id === upgrade.id).length;
              return <li key={upgrade.id}><h3>{upgrade.name}{count > 1 ? ` ×${count}` : ''}</h3><p>{upgrade.description}</p></li>;
            })}
          </ul>
        )}
      </div>
    </details>
  );
}

function IncidentHistory({ quarter }: { quarter: QuarterState }) {
  return (
    <details className="panel-details history-panel" open={quarter.stage === 'complete'}>
      <summary><span>Incident history</span><span>{quarter.history.length}/{CONTENT.rules.incidentCount}</span></summary>
      <div className="panel-content">
        {quarter.history.length === 0 ? <p className="field-hint">Completed incidents will appear here.</p> : (
          <ol className="history-list">
            {quarter.history.map((record) => (
              <li key={record.incident}>
                <h3>{record.incident}. {offerLabels[record.kind]}</h3>
                <p>{record.description}</p>
                <p className="field-hint">Gold: {record.gold}g · Core: {record.coreHp}/{quarter.run.core.maxHp}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </details>
  );
}

function Review({ quarter }: { quarter: QuarterState }) {
  const { run, pending, history } = quarter;
  const latest = history.at(-1);
  if (latest?.incident !== run.incident) return null;
  const elite = latest.kind === 'elite-review';
  const defeated = history.filter((record) => record.defeated && record.incident <= run.incident
    && record.incident > (run.shift - 1) * CONTENT.rules.incidentsPerShift).length;
  return (
    <section className="review-paper" aria-labelledby="review-title">
      <h2 id="review-title">{elite ? `Shift ${run.shift} review` : `${pending ? offerLabels[pending.kind] : 'Incident'} complete`}</h2>
      <p>{latest.description}</p>
      <p>Gold: {latest.gold}g · Core: {latest.coreHp}/{run.core.maxHp}</p>
      {elite && <p>Adventurers defeated or repelled this shift: {defeated}</p>}
      {elite && run.incident === CONTENT.rules.supportUnlockIncident && <p>Support construction unlocks next incident.</p>}
      <p className="field-hint">Rearrange rooms and assign defenders for free before continuing.</p>
    </section>
  );
}

function QuarterSummary({ quarter }: { quarter: QuarterState }) {
  const { run, outcome, history } = quarter;
  return (
    <section className={`quarter-summary outcome-banner ${outcome === 'victory' ? 'outcome-win' : 'outcome-loss'}`}
      aria-labelledby="summary-title">
      <h2 id="summary-title">{outcome === 'victory' ? 'Quarter won!' : outcome === 'defeat' ? 'Quarter lost' : 'Quarter abandoned'}</h2>
      <p>{outcome === 'victory' ? 'The dungeon survived the final champion.'
        : outcome === 'defeat' ? 'The dungeon core was destroyed.' : 'This quarter ended by your choice. Unfinished encounters grant no settlement; only recorded progress is shown.'}</p>
      <dl className="summary-stats">
        <div><dt>Incidents completed</dt><dd>{history.length}/{CONTENT.rules.incidentCount}</dd></div>
        <div><dt>Adventurers defeated or repelled</dt><dd>{history.filter((entry) => entry.defeated).length}</dd></div>
        <div><dt>Final gold</dt><dd>{run.gold}g</dd></div>
        <div><dt>Core integrity</dt><dd>{run.core.hp}/{run.core.maxHp}</dd></div>
      </dl>
    </section>
  );
}

export default function App() {
  const [seedInput, setSeedInput] = useState('');
  const [game, setGame] = useState<GameState>(loadGame);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveRetry, setSaveRetry] = useState(0);
  const [moving, setMovingState] = useState(false);
  const setMoving = useCallback((value: boolean)=>setMovingState(value), []);
  const inspector = useRef<HTMLDetailsElement>(null);
  const { quarter, view, paused, speed, error, recovery, savingDisabled, revision, playbackVersion } = game;
  const run = quarter?.run;
  const stage = quarter?.stage;
  const battle = quarter?.battle ?? null;
  const incident = run?.incident;
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const startHeading = useRef<HTMLHeadingElement>(null);
  const seedField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (view === 'run') previewHeading.current?.focus({preventScroll:true});
    else startHeading.current?.focus();
  }, [view, stage, incident]);

  useEffect(() => { if (view === 'run') window.scrollTo({top:0, behavior:'instant'}); }, [view, incident]);

  // Persist accepted transitions before the next paint. A load alone never writes a save.
  // The entire immutable journal includes any changes React batches in the same render.
  useLayoutEffect(() => {
    if (!quarter || revision === 0 || savingDisabled) return;
    try {
      saveQuarter(window.localStorage, quarter);
      setSaveError(null);
    } catch (cause) {
      setSaveError(errorMessage(cause));
    }
  }, [quarter, revision, savingDisabled, saveRetry]);

  useEffect(() => {
    if (view !== 'run' || stage !== 'combat' || paused || !battle || incident === undefined) return;
    const cursor = battle.cursor;
    const id = battle.id;
    const timer = window.setTimeout(() => {
      setGame((current) => {
        // The scheduled cursor, encounter ID, view and playback settings must still match.
        // A delayed callback cannot settle a replacement battle or advance when paused.
        const active = current.quarter;
        if (!active || active !== quarter || current.revision !== revision || current.playbackVersion !== playbackVersion
          || current.view !== 'run' || current.paused || current.speed !== speed
          || active.stage !== 'combat' || active.run.incident !== incident
          || active.battle?.id !== id || active.battle.cursor !== cursor) return current;
        return transition(current, { type: 'advance-battle', incident, cursor, steps: 1 });
      });
    }, NORMAL_EVENT_MS / speed);
    return () => window.clearTimeout(timer);
  }, [view, stage, paused, speed, battle, incident, quarter, revision, playbackVersion]);

  function dispatch(command: QuarterCommand) {
    setGame((current) => transition(current, command));
  }

  function rollDice() {
    if (moving || quarter?.stage !== 'roll') return;
    setMoving(true);
    dispatch({type:'roll',incident:quarter.run.incident});
  }

  function start(seed: string, withoutSaving = savingDisabled) {
    if (recovery && !withoutSaving) return;
    if (quarter && !window.confirm('Start a new quarter? This replaces the current quarter and its progress.')) return;
    try {
      setMoving(false);
      const nextQuarter = createBoardQuarter(seed);
      setGame((current) => ({
        ...initialState, quarter: nextQuarter, view: 'run', paused: true, speed: 1,
        savingDisabled: withoutSaving, revision: current.revision + 1, playbackVersion: current.playbackVersion + 1,
      }));
      setSeedInput(nextQuarter.run.seed);
    } catch (cause) {
      setGame((current) => ({ ...current, error: errorMessage(cause) }));
    }
  }

  function startFromInput(withoutSaving = savingDisabled) {
    try {
      start(seedInput.trim() || freshSeed(), withoutSaving);
    } catch (cause) {
      setGame((current) => ({ ...current, error: errorMessage(cause) }));
    }
  }

  function handlePlay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startFromInput();
  }

  function resumeQuarter() {
    setGame((current) => current.quarter
      ? { ...current, view: 'run', paused: true, speed: 1, error: null, playbackVersion: current.playbackVersion + 1 } : current);
  }

  function returnToStart() {
    setMoving(false);
    setGame((current) => ({ ...current, view: 'home', paused: true, error: null, playbackVersion: current.playbackVersion + 1 }));
  }

  function discardSave() {
    if (!window.confirm('Permanently discard the unreadable saved quarter? This cannot be undone.')) return;
    try {
      clearQuarter(window.localStorage, BOARD_SAVE_KEY);
      setGame(initialState);
      setSaveError(null);
    } catch (cause) {
      setSaveError(errorMessage(cause));
    }
  }

  function retryLoad() {
    setGame(loadGame());
    setSaveError(null);
  }

  const snapshot = battle ? snapshotAt(battle) : undefined;
  const hero = battle?.hero ?? quarter?.pending?.hero;
  const path = run ? pathRooms(run) : [];
  const planning = run?.phase === 'planning' && (stage === 'ready' || stage === 'review' || stage === 'roll');
  const playing = stage === 'combat';
  const complete = stage === 'complete';
  const totalShifts = CONTENT.rules.incidentCount / CONTENT.rules.incidentsPerShift;
  const pending = quarter?.pending ?? null;

  const storageNotice = savingDisabled ? (
    <p className="save-warning" role="status"><strong>Playing without saving.</strong> Refreshing or closing this page loses this session. Existing saved data was not changed.</p>
  ) : saveError ? (
    <div className="save-warning" role="alert">
      <strong>{recovery ? 'Saved data could not be discarded.' : 'Progress could not be saved.'}</strong>
      <p>{saveError}</p>
      {!recovery && <><p>You can keep playing, but this progress may be lost if you leave the page.</p>
        <button type="button" className="secondary-action" onClick={() => setSaveRetry((count) => count + 1)}>Retry save</button></>}
    </div>
  ) : null;

  return (
    <main className="app-shell">
      <header className="app-header">
        <span className="app-name">Dungeon Architect</span>
        <span className="build-label">Board playtest</span>
      </header>

      {view === 'home' || !run || !quarter ? (
        <section className="start-paper" aria-labelledby="start-title">
          <div className="paper-crest" aria-hidden="true">
            <span className="crest-tower" />
            <span className="crest-gate" />
            <span className="crest-pennant" />
          </div>
          <h1 id="start-title" ref={startHeading} tabIndex={-1}>Open your dungeon</h1>
          <PaperArt index={11} className="home-king"/>
          <p className="description">Roll the dice, build a dungeon and survive a quarter of {CONTENT.rules.incidentCount} incidents in the {CONTENT.region.name}.</p>
          {storageNotice}
          {quarter && (
            <div className="saved-quarter">
              <h2>{complete ? 'Last quarter' : savingDisabled || saveError ? 'Current session' : 'Saved quarter'}</h2>
              <p>Incident {run?.incident}/{CONTENT.rules.incidentCount} · Shift {run?.shift}/{totalShifts}</p>
              <p className="saved-seed"><code>{run?.seed}</code></p>
              <button type="button" className="primary-action" onClick={resumeQuarter}>
                {complete ? 'View results' : 'Resume quarter'}
              </button>
              {stage === 'combat' && <p className="field-hint">Combat resumes paused at the recorded event.</p>}
            </div>
          )}
          {recovery && (
            <div className="recovery-panel" role="alert">
              <h2>Saved progress needs attention</h2>
              <p>{recovery}</p>
              <p>The existing save has not been overwritten. Retry loading or explicitly discard it before starting a new saved quarter.</p>
              <button type="button" className="secondary-action" onClick={retryLoad}>Retry loading</button>
              <button type="button" className="secondary-action destructive-action" onClick={discardSave}>Discard unreadable save</button>
            </div>
          )}
          <form className="start-form" onSubmit={handlePlay}>
            <label htmlFor="seed">Seed <span className="optional">(optional)</span></label>
            <input
              ref={seedField}
              id="seed"
              type="text"
              maxLength={128}
              value={seedInput}
              onChange={(event) => setSeedInput(event.target.value)}
              placeholder="Generate a new seed"
              aria-describedby="seed-hint"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
            <p className="field-hint" id="seed-hint">Enter the same seed to begin the same seeded quarter. Your choices determine its result.</p>
            <button type="submit" className="primary-action" disabled={!!recovery}>{quarter ? 'Play new quarter' : 'Play'}</button>
            {recovery && (
              <button type="button" className="secondary-action"
                onClick={() => {
                  if (window.confirm('Play an unsaved quarter without changing your unreadable saved data? Closing or refreshing will lose this session.')) startFromInput(true);
                }}>Play without saving</button>
            )}
            {seedInput && (
              <button type="button" className="secondary-action" onClick={() => {
                setSeedInput('');
                seedField.current?.focus();
              }}>Clear seed</button>
            )}
          </form>
          <p className="prototype-note">A {CONTENT.rules.incidentCount}-incident prototype with local saves. Your quarter is saved in this browser after each accepted action when storage is available.</p>
          {error && <p className="error-message" role="alert">{error}</p>}
        </section>
      ) : (
        <section className="run-paper" aria-labelledby="run-title">
          <button type="button" className="text-action" onClick={returnToStart}>← Return to start</button>
          <h1 id="run-title" ref={previewHeading} tabIndex={-1}>{CONTENT.region.name}</h1>
          <div className="run-seed">
            <span>Seed</span>
            <code>{run.seed}</code>
          </div>
          {storageNotice}
          <Board quarter={quarter} snapshot={snapshot} moving={moving} setMoving={setMoving} onRoll={rollDice}
            onInspect={()=>{if(inspector.current){inspector.current.open=true; inspector.current.scrollIntoView({behavior:'smooth',block:'nearest'});}}}/>
          {moving ? <p className="rolling-status" role="status">Moving the dungeon lord…</p> : <div className="board-actions">
          {(stage === 'starter' || stage === 'choice') && pending && (
            <IncidentOffer offer={pending} incident={run.incident} choose={dispatch} />
          )}
          {stage === 'ready' && pending && (
            <section className="ready-paper" aria-labelledby="ready-title">
              <div className="offer-heading">
                <h2 id="ready-title">{pending.title}</h2><span className="offer-tag">{offerLabels[pending.kind]}</span>
              </div>
              <p className="offer-description">{pending.description}</p>
            </section>
          )}
          {complete && <QuarterSummary quarter={quarter} />}
          {hero && <HeroCard hero={hero} snapshot={snapshot} current={battle !== null} kind={battle?.kind ?? pending?.battleKind} />}
          {battle && <EncounterReport battle={battle} run={run} settled={!playing} />}
          {stage === 'review' && <Review quarter={quarter} />}

          {(stage === 'ready' || stage === 'combat' || stage === 'review' || complete) && (
            <div className="command-bar">
              {error && <p className="error-message command-error" role="alert">{error}</p>}
              {(savingDisabled || saveError) && <p className="save-indicator">Progress may not be saved.</p>}
              {stage === 'ready' ? (
                <button type="button" className="primary-action" disabled={path.length === 0}
                  onClick={() => dispatch({ type: 'start-battle', incident: run.incident })}>Start encounter</button>
              ) : playing ? (
                <div className="playback-controls">
                  <div className="playback-status" role="status">{paused ? 'Combat paused' : `Combat active · ${speed}×`}</div>
                  <div className="playback-buttons">
                    <button type="button" className="pause-button" aria-pressed={paused}
                      onClick={() => setGame((current) => current.quarter?.stage === 'combat'
                        ? { ...current, paused: !current.paused, playbackVersion: current.playbackVersion + 1 } : current)}>{paused ? 'Resume combat' : 'Pause'}</button>
                    <div className="speed-controls" role="group" aria-label="Combat speed">
                      {([1, 2, 4] as const).map((value) => (
                        <button key={value} type="button" aria-pressed={speed === value}
                          onClick={() => setGame((current) => current.speed === value ? current :
                            { ...current, speed: value, playbackVersion: current.playbackVersion + 1 })}>{value}×</button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : stage === 'review' ? (
                <button type="button" className="primary-action"
                  onClick={() => dispatch({ type: 'next', incident: run.incident })}>Continue to next incident</button>
              ) : complete ? (
                <div className="run-actions">
                  <button type="button" className="primary-action" onClick={() => start(run.seed)}>Retry same seed</button>
                  <button type="button" className="secondary-action" onClick={() => {
                    try { start(freshSeed()); }
                    catch (cause) { setGame((current) => ({ ...current, error: errorMessage(cause) })); }
                  }}>Try a new seed</button>
                </div>
              ) : null}
            </div>
          )}

          <details className="panel-details dungeon-inspector" ref={inspector}>
            <summary>Inspect dungeon · {path.length}/{CONTENT.rules.pathSlots} rooms</summary>
            {stage === 'starter' ? <p className="field-hint">Choose your free starting room to open the dungeon.</p> : <>
              <DungeonPath run={run} path={path} snapshot={playing ? snapshot : undefined}
                planning={planning} dispatch={dispatch} />
              <PlanningTools run={run} path={path} snapshot={playing ? snapshot : undefined}
                planning={planning} dispatch={dispatch} />
            </>}
          </details>

          <AcquiredUpgrades run={run} />
          <IncidentHistory quarter={quarter} />
          {!complete && (
            <button type="button" className="text-action abandon-action" onClick={() => {
              if (window.confirm('Abandon this quarter and end the run? You cannot continue it after abandoning.')) {
                dispatch({ type: 'abandon', incident: run.incident });
              }
            }}>Abandon quarter</button>
          )}
          {(stage === 'starter' || stage === 'choice' || stage === 'roll') && error && <p className="error-message command-error" role="alert">{error}</p>}
          </div>}
        </section>
      )}
    </main>
  );
}
