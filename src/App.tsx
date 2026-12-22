import { ensureCampaign, awardCampaign, campaignSnapshot, prestigeCompany, claimCampaignEvent, campaign, clearedRecord } from './engine/campaign';
import { CampaignPanel, RoomWorkshop } from './CampaignUI';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CONTENT, contentFor, ALL_ROOMS, ALL_MONSTERS, ALL_CLASSES, ALL_PERSONALITIES, ALL_TRAPS, ALL_UPGRADES, type RoomDefinition } from './engine/content';
import { type Hero, type RoomInstance, type RunState } from './engine/state';
import { type BattleSession, type BattleSnapshot } from './engine/combat';
import { createRouteShift, dispatchQuarter, type QuarterCommand, type QuarterOffer, type QuarterState } from './engine/quarter';
import { RouteFloor, afterBuildAt, routeFightOpen } from './RouteFloor';
import { heroDie, type SquareId } from './engine/route';
import { loadCompany, saveCompany, resetCompany } from './engine/companySave';
import { bankTreasure, cargoTreasure, emptyCompany, nextCompanyRun, recoveredTreasure, sellTreasure, toggleTreasureLock, type CompanyState } from './engine/treasure';
import { Warehouse, Marketplace, CargoView, LootReveal, TreasureArt, CompanyUpgrades, CarriedLoot } from './CompanyUI';
import { OperationsPanel, ResearchPanel, ContractPicker, useCompanyClock } from './OperationsUI';
import { ensureOperations, awardOperations, claimAll, claimBranch, startBranch, levelBranch, hireManager, buyResearch, operations, companyRank, contractUnlocked, CONTRACTS } from './engine/operations';
import { type DieSides } from './engine/board';
import { buyUpgrade,equipTreasure,salvageTreasure,startingBonuses } from './engine/progression';
import { monsterStats, lordAttack, entryDamage, poisonDamage } from './engine/modifiers';

import { Board, PaperArt, roomArtIndex } from './Board';
import { MobileSheet } from './MobileSheet';
import { BattleScene } from './BattleScene';
import { IncidentReveal, IncidentResult } from './IncidentScene';
import { AtlasArt, actorArt, variantFor, doctrineArt, eventArt, roomAtlasIndex } from './V03Art';
import { DeploymentPanel, StaffPanel, ArchivePanel, ExchangePanel, ShiftBuildReport } from './V03UI';
import { REGIONS, EMPLOYEES } from './engine/shiftPlan';
import { CompanyHUD, HomeNav, HomePageHeading, Headquarters, type HomePanel } from './MobileHome';
import { ensureDevelopment, currentShiftPlan, consumeSelectedSupply, awardDevelopment, development } from './engine/development';

type Speed = 1 | 2 | 4;

interface GameState {
  quarter: QuarterState | null;
  company: CompanyState;
  persistedText: string | null;
  view: 'home' | 'run';
  paused: boolean;
  speed: Speed;
  error: string | null;
  recovery: string | null;
  savingDisabled: boolean;
  revision: number;
  playbackVersion: number;
  developmentReceipt?: {incident:number; xp:number; employee:string; discoveries:number; bonusGold:number; missionProgress:number};
}

const NORMAL_EVENT_MS = 650;
/** Route walk pacing: hold after a roll for the tumble, hop quickly, fights at the normal beat. */
function routeEventDelay(battle: BattleSession, speed: Speed): number {
  const previous = battle.events[battle.cursor - 1];
  const base = previous?.kind === 'roll' ? 700 : previous?.kind === 'move' ? 330 : NORMAL_EVENT_MS;
  return Math.max(speed === 4 ? 160 : 0, base / speed);
}
const initialState: GameState = {
  quarter: null, company: emptyCompany(), persistedText: null, view: 'home', paused: true, speed: 1, error: null,
  recovery: null, savingDisabled: false, revision: 0, playbackVersion: 0,
};

function loadGame(): GameState {
  try {
    const saved = loadCompany(window.localStorage);
    if (saved.status === 'ok') return { ...initialState, quarter: saved.quarter, company: ensureCampaign(ensureDevelopment(ensureOperations(saved.company))), persistedText: saved.raw, revision: saved.migrated || !saved.company.operations || !saved.company.development || !saved.company.campaign ? 1 : 0 };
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
    const company=ensureCampaign(ensureDevelopment(ensureOperations(game.company))),banked=bankTreasure(company,quarter);
    const credited=awardOperations(banked,company.bankedThrough,banked.bankedThrough,quarter.run.contractTier??1,quarter.outcome==='victory');
    const developed=awardDevelopment(credited,company.bankedThrough,quarter);
    const p=quarter.run.shiftPlan, previous=development(company), next=development(developed);
    const developmentReceipt=p&&banked.bankedThrough>company.bankedThrough?{incident:quarter.run.incident,employee:EMPLOYEES.find(e=>e.id===p.employee)!.name,xp:next.staff[p.employee].xp-previous.staff[p.employee].xp,discoveries:next.archive.length-previous.archive.length,bonusGold:developed.treasury-credited.treasury,missionProgress:next.missions[p.region].progress-previous.missions[p.region].progress}:game.developmentReceipt;
    return {
      ...game, quarter, company: awardCampaign(developed,quarter), developmentReceipt, revision: game.revision + 1, error: null,
      paused: command.type === 'start-battle' ? false : quarter.stage !== 'combat' || game.paused,
    };
  } catch (cause) {
    return { ...game, error: errorMessage(cause), paused: true };
  }
}

function freshSeed(): string {
  const words = crypto.getRandomValues(new Uint32Array(2));
  return `shift-${Array.from(words, (word) => word.toString(16).padStart(8, '0')).join('')}`;
}

function errorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : 'Action failed. Please try again.';
}

function definition(room: RoomInstance): RoomDefinition | undefined {
  return ALL_ROOMS.find((entry) => entry.id === room.definitionId);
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
function RoomArt({ room, region }: { room: string; region?:string }) {
  return region?<AtlasArt sheet="rooms" index={roomAtlasIndex(room,region)} className="room-art board-room-art"/>:<PaperArt index={roomArtIndex(room)} className="room-art board-room-art"/>;
}

function Health({ label, hp, maxHp }: { label: string; hp: number; maxHp: number }) {
  return (
    <div className="health-display">
      <span><span>{label}</span><strong>{hp}/{maxHp}</strong></span>
      <progress aria-label={label} max={maxHp} value={hp} />
    </div>
  );
}

function HeroCard({ hero, snapshot, current, kind, companyShift }: { hero: Hero; snapshot?: BattleSnapshot; current: boolean; kind?: BattleSession['kind'];companyShift?:boolean }) {
  const heroClass = ALL_CLASSES.find((entry) => entry.id === hero.classId);
  const personality = ALL_PERSONALITIES.find((entry) => entry.id === hero.personalityId);
  return (
    <section className={`hero-card${current ? ' current-hero' : ''}`} aria-labelledby="hero-title">
      {companyShift&&actorArt(hero.classId,variantFor(hero.id))?<AtlasArt {...actorArt(hero.classId,variantFor(hero.id))!}/>:<span className="hero-paper-token" data-class={hero.classId} aria-hidden="true" />}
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
  route?: boolean;
}

function DungeonPath({ run, path, snapshot, planning, dispatch, route = false }: PathProps) {
  const supports = run.rooms.filter((room) => definition(room)?.kind === 'support');
  return (
    <section className="dungeon-section" aria-labelledby="dungeon-title">
      <div className="section-heading">
        <h2 id="dungeon-title">Dungeon path</h2>
        <span>{path.length}/{contentFor(run).rules.pathSlots} rooms</span>
      </div>
      <p className="field-hint">{route && planning ? 'Arrange rooms on the floor map: tap a room, then tap the square to move it to.' : planning ? 'Arrange rooms from entrance to core. Keep at least one path room. Defenders and traps travel with their room.' : 'Room edits are available before combat and during incident review.'}</p>
      <div className="dungeon-stage">
        <div className="stage-marker">Entrance</div>
        <ol className="path-list">
          {path.map((room, index) => {
            const roomDef = definition(room);
            if (!roomDef) return null;
            const active = snapshot?.roomId === room.id;
            const trap = ALL_TRAPS.find((entry) => entry.id === room.trapId);
            const linkedSupports = supports.filter((support) => support.attachedPathId === room.id);
            const name = roomName(room, path);
            return (
              <li className={`path-module${active ? ' active-module' : ''}`} key={room.id}>
                <article className="path-room" aria-label={name} aria-current={active ? 'step' : undefined}>
                  <div className="path-room-top">
                    <RoomArt room={room.definitionId} region={run.shiftPlan?.region}/>
                    <div>
                      <h3>{name}</h3>
                      {route ? <p className="room-instance">On square {room.square?.toUpperCase()}</p> : <p className="room-instance">Room ID: {room.id}</p>}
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
                        const monster = ALL_MONSTERS.find((entry) => entry.id === member?.definitionId);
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
                    {!route && <><button type="button" disabled={!planning || index === 0}
                      aria-label={`Move ${name} toward entrance`}
                      onClick={() => dispatch({ type: 'move', roomId: room.id, direction: -1, incident: run.incident })}>↑ Entrance</button>
                    <button type="button" disabled={!planning || index === path.length - 1}
                      aria-label={`Move ${name} toward core`}
                      onClick={() => dispatch({ type: 'move', roomId: room.id, direction: 1, incident: run.incident })}>↓ Core</button></>}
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
        <strong>Support · {supports.length}/{contentFor(run).rules.supportSlots}</strong>
        {run.incident <= contentFor(run).rules.supportUnlockIncident ? (
          <p>Locked until after incident {contentFor(run).rules.supportUnlockIncident}.</p>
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
            {supports.length < contentFor(run).rules.supportSlots && <p>Support rooms may be offered during construction incidents.</p>}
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
        <summary><span>Defender roster</span><span>{run.roster.length}/{contentFor(run).rules.rosterCapacity}</span></summary>
        <div className="panel-content">
          {run.roster.length === 0 && <p className="field-hint">No defenders recruited.</p>}
          <ul className="roster-list">
            {run.roster.map((member, index) => {
              const monster = ALL_MONSTERS.find((entry) => entry.id === member.definitionId);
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
  fork:'Crossroads',
  vault:'Vault',
  doctrine:'Dungeon doctrine',
};

function IncidentOffer({ offer, incident, choose, region }: {
  offer: QuarterOffer;
  incident: number;
  region?: string;
  choose: (command: QuarterCommand) => void;
}) {
  return (
    <section className="starter-choices" aria-label="Incident choices">
      {offer.kind === 'starter-build' ? <p className="offer-description">{offer.description}</p> : <IncidentReveal offer={offer} incident={incident} region={region}/>}
      <ul className={`room-offer ${offer.kind === 'construction' || offer.kind === 'starter-build' || offer.kind==='doctrine' ? 'illustrated-offer' : ''}`} aria-label="Incident choices">
        {offer.options.map((option) => (
          <li className={`room-card ${option.id === 'skip' ? 'skip-card' : ''}`} key={option.id}>
            {option.id !== 'skip' && (region
              ? option.id.startsWith('starter:')||option.id.startsWith('build:')?<AtlasArt sheet="rooms" index={roomAtlasIndex(option.id.split(':')[1]!,region)} className="offer-art"/>
                : offer.kind==='doctrine'?<AtlasArt {...doctrineArt(option.id.split(':').at(-1)!)} className="offer-art"/>
                : option.id.startsWith('recruit:')&&actorArt(option.id.split(':')[1]!)?<AtlasArt {...actorArt(option.id.split(':')[1]!)!} className="offer-art"/>
                : <AtlasArt {...eventArt(option.id.split(':')[1]??option.id,incident)} className="offer-art"/>
              : <PaperArt index={option.id.startsWith('starter:') || option.id.startsWith('build:') ? roomArtIndex(option.id.split(':')[1]!) : offer.kind === 'upgrade' ? 6 : offer.kind === 'recruit' ? 5 : offer.kind === 'merchant' || offer.kind === 'preparation' ? 8 : offer.kind === 'loot' ? 7 : 3} className="offer-art"/>)}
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
  const upgrades = ALL_UPGRADES.filter((entry) => ids.includes(entry.id));
  return (
    <details className="panel-details upgrades-panel" open={ids.length > 0}>
      <summary><span>Shift upgrades</span><span>{ids.length}</span></summary>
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
      <h2 id="review-title">{elite ? `Checkpoint ${run.shift} review` : `${pending ? offerLabels[pending.kind] : 'Incident'} complete`}</h2>
      <p>{latest.description}</p>
      <p>Gold: {latest.gold}g · Core: {latest.coreHp}/{run.core.maxHp}</p>
      {elite && <p>Adventurers defeated or repelled this phase: {defeated}</p>}
      {elite && run.incident === contentFor(run).rules.supportUnlockIncident && <p>Support construction unlocks next incident.</p>}
      <p className="field-hint">Rearrange rooms and assign defenders for free before continuing.</p>
    </section>
  );
}

function QuarterSummary({ quarter }: { quarter: QuarterState }) {
  const { run, outcome, history } = quarter;
  return (
    <section className={`quarter-summary outcome-banner ${outcome === 'victory' ? 'outcome-win' : 'outcome-loss'}`}
      aria-labelledby="summary-title">
      <h2 id="summary-title">{outcome === 'victory' ? 'Shift survived!' : outcome === 'defeat' ? 'Shift lost' : 'Shift abandoned'}</h2>
      <p>{outcome === 'victory' ? 'The dungeon survived the final champion.'
        : outcome === 'defeat' ? 'The dungeon core was destroyed.' : 'This shift ended by your choice. Unfinished encounters grant no settlement; only recorded progress is shown.'}</p>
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
  const saveBaseline = useRef(game.persistedText);
  const [homePanel, setHomePanel] = useState<HomePanel>(null)
  const [dieSides,setDieSides]=useState<DieSides>(6);
  const [autoRoll,setAutoRoll]=useState(false);
  const [selectedRoom,setSelectedRoom]=useState<string|null>(null);
  const [buildSquare,setBuildSquare]=useState<SquareId|null>(null);
  const [contractTier,setContractTier]=useState(1);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveRetry, setSaveRetry] = useState(0);
  const [moving, setMovingState] = useState(false);
  const setMoving = useCallback((value: boolean)=>setMovingState(value), []);
  const [sheet, setSheet] = useState<'choices' | 'dungeon' | 'journal' | 'menu' | 'results' | 'battle' | 'incident-result' | 'cargo' | null>(null);
  const { quarter, company, view, paused, speed, error, recovery, savingDisabled, revision, playbackVersion } = game;
  const now=useCompanyClock(view==='home');
  const run = quarter?.run;
  const stage = quarter?.stage;
  const battle = quarter?.battle ?? null;
  const incident = run?.incident;
  const battleId = battle?.id;
  const routeShift = !!quarter?.route;
  const nextEvent = battle && battle.cursor < battle.events.length ? battle.events[battle.cursor] : undefined;
  const awaitingRoll = routeShift && stage === 'combat' && nextEvent?.kind === 'roll' && !autoRoll;
  const routeInRoom = routeShift && stage === 'combat' && !!battle && !!run && routeFightOpen(run, battle.cursor === 0 ? battle.initial : battle.events[battle.cursor - 1]!.snapshot);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const startHeading = useRef<HTMLHeadingElement>(null);
  const seedField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (view === 'run') previewHeading.current?.focus({preventScroll:true});
    else startHeading.current?.focus();
  }, [view]);

  useEffect(() => {
    if (view !== 'run') { setSheet(null); return; }
    if (moving) { setSheet(null); return; }
    if (stage === 'starter' || stage === 'choice') setSheet('choices');
    else if (stage === 'combat' && routeShift && !routeInRoom) setSheet(current => current === 'battle' || current === 'choices' ? null : current);
    else if (stage === 'combat' || ((stage === 'review' || stage === 'complete') && battleId)) setSheet('battle');
    else if (stage === 'review') setSheet('incident-result');
    else if (stage === 'complete') setSheet('results');
    else setSheet(current => current === 'choices' || current === 'results' || current === 'battle' || current === 'incident-result' ? null : current);
  }, [view, stage, incident, moving, battleId, routeShift, routeInRoom]);

  useEffect(() => { setSelectedRoom(null); }, [stage, incident]);

  // Persist accepted transitions before the next paint. A load alone never writes a save.
  // The entire immutable journal includes any changes React batches in the same render.
  useLayoutEffect(() => {
    if (revision === 0 || savingDisabled) return;
    try {
      saveBaseline.current = saveCompany(window.localStorage, company, quarter, saveBaseline.current);
      setSaveError(null);
    } catch (cause) {
      setSaveError(errorMessage(cause));
    }
  }, [quarter, company, revision, savingDisabled, saveRetry]);

  useEffect(() => {
    if (view !== 'run' || stage !== 'combat' || paused || !battle || incident === undefined || awaitingRoll) return;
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
    }, routeShift ? routeEventDelay(battle, speed) : Math.max(speed===4?240:0,NORMAL_EVENT_MS / speed));
    return () => window.clearTimeout(timer);
  }, [view, stage, paused, speed, battle, incident, quarter, revision, playbackVersion, awaitingRoll, routeShift]);

  useEffect(()=>{
    if(!autoRoll||view!=='run'||(stage!=='roll'&&stage!=='review')||moving||sheet||!quarter||quarter.route||error)return;
    const timer=window.setTimeout(()=>{
      if(stage==='roll')setMoving(true);
      setGame(current=>current.quarter===quarter&&current.view==='run'&&current.quarter.stage===stage
        ?transition(current,stage==='review'?{type:'next',incident:quarter.run.incident}:quarter.board?.version===3?{type:'roll-tactic',sides:dieSides,incident:quarter.run.incident}:{type:'roll',incident:quarter.run.incident}):current);
    },stage==='review'?1600:1100);
    return()=>window.clearTimeout(timer);
  },[autoRoll,view,stage,moving,sheet,quarter,dieSides,error,setMoving]);

  function togglePlayback() {
    setGame(current => current.quarter?.stage === 'combat' ? {...current, paused:!current.paused, playbackVersion:current.playbackVersion+1}:current);
  }
  function changeSpeed(value: Speed) {
    setGame(current => current.speed === value ? current : {...current,speed:value,playbackVersion:current.playbackVersion+1});
  }
  function closeBattle() {
    // Closing an active theater is an explicit pause, never hidden playback.
    setGame(current => current.quarter?.stage === 'combat' ? {...current,paused:true,playbackVersion:current.playbackVersion+1}:current);
    setSheet(stage === 'complete' ? 'results' : null);
  }

  function dispatch(command: QuarterCommand) {
    setGame((current) => transition(current, command));
  }

  function rollDice() {
    if (moving || quarter?.stage !== 'roll') return;
    setMoving(true);
    dispatch(quarter.board?.version===3?{type:'roll-tactic',sides:dieSides,incident:quarter.run.incident}:{type:'roll',incident:quarter.run.incident});
  }

  function rollForHero() {
    if (!awaitingRoll || !battle || incident === undefined) return;
    setGame(current => current.quarter?.battle?.id === battle.id && current.quarter.battle.cursor === battle.cursor
      ? { ...transition(current, { type: 'advance-battle', incident, cursor: battle.cursor, steps: 1 }), paused: false } : current);
  }
  /** Build-at-square: a construction followed by placing the new room on the tapped square. */
  function dispatchBuild(command: QuarterCommand) {
    const target = command.type === 'build-room' ? buildSquare : null;
    const before = game.quarter?.run.rooms.map(room => room.id) ?? [];
    const built = transition(game, command);
    const next = !built.error && built.quarter ? afterBuildAt(target, before, built.quarter) : { place: null, close: false };
    const result = next.place && built.quarter ? transition(built, { type: 'place', incident: built.quarter.run.incident, ...next.place }) : built;
    // Planning has no running timers; if state moved on anyway, fall back to a plain dispatch.
    setGame(current => current === game ? result : transition(current, command));
    if (next.close) { setBuildSquare(null); setSheet(null); }
  }

  function start(seed: string, withoutSaving = savingDisabled) {
    if (recovery && !withoutSaving) return;
    if (quarter && !window.confirm('Start a new shift? Banked treasure stays in your warehouse, but any unbanked cargo is forfeited.')) return;
    try {
      setMoving(false);
      setHomePanel(null);
      if(!contractUnlocked(company,contractTier))throw new Error('This contract is locked.');
      const nextCompany=ensureCampaign(ensureDevelopment(ensureOperations(company)));
      const nextQuarter = createRouteShift(seed,startingBonuses(nextCompany),contractTier,currentShiftPlan(nextCompany),campaignSnapshot(nextCompany));
      const startedCompany=nextCompanyRun(consumeSelectedSupply(nextCompany));
      setDieSides(6);
      setGame((current) => ({
        ...initialState, company: startedCompany, quarter: nextQuarter, view: 'run', paused: true, speed: 1,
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

  function resumeQuarter() {
    setHomePanel(null);
    setGame((current) => current.quarter
      ? { ...current, view: 'run', paused: true, speed: 1, error: null, playbackVersion: current.playbackVersion + 1 } : current);
  }

  function returnToStart() {
    setHomePanel(null);
    setMoving(false);
    setSheet(null);
    setSeedInput('');
    setGame((current) => ({ ...current, view: 'home', paused: true, error: null, playbackVersion: current.playbackVersion + 1 }));
  }

  function discardSave() {
    if (!window.confirm('Reset the unreadable company and shift? Warehouse and treasury will be lost. This cannot be undone.')) return;
    try {
      saveBaseline.current = resetCompany(window.localStorage);
      setGame(initialState);setContractTier(1);setAutoRoll(false);
      setSaveError(null);
    } catch (cause) {
      setSaveError(errorMessage(cause));
    }
  }

  function retryLoad() {
    const loaded = loadGame();
    saveBaseline.current = loaded.persistedText;
    setGame(loaded);setContractTier(1);
    setSaveError(null);
  }

  function mutateCompany(action: (company: CompanyState) => CompanyState) {
    setGame(current => {
      if (current.view !== 'home' || current.recovery) return current;
      try { return {...current, company:action(ensureCampaign(ensureDevelopment(ensureOperations(current.company)))), revision:current.revision+1,error:null}; }
      catch(cause) { return {...current,error:errorMessage(cause)}; }
    });
  }

  const recovered = recoveredTreasure(quarter,company.runNumber);
  const cargo = cargoTreasure(quarter,company);
  const completedIncident = quarter?.history.at(-1)?.incident;
  const currentLoot = recovered.filter(item=>item.incident===run?.incident);
  const bankedNow = completedIncident===company.bankedThrough && completedIncident===run?.incident ?
    recovered.filter(item=>item.incident<=company.bankedThrough && item.incident>Math.floor((company.bankedThrough-1)/CONTENT.rules.incidentsPerShift)*CONTENT.rules.incidentsPerShift) : [];
  const operationsReceipt=run?.contractTier!==undefined&&completedIncident===run.incident&&completedIncident===company.bankedThrough&&company.bankedThrough>0
    ?{salary:(completedIncident-(Math.floor((completedIncident-1)/CONTENT.rules.incidentsPerShift)*CONTENT.rules.incidentsPerShift))*run.contractTier+(quarter?.outcome==='victory'?15*run.contractTier:0),
      reputation:(completedIncident-(Math.floor((completedIncident-1)/CONTENT.rules.incidentsPerShift)*CONTENT.rules.incidentsPerShift))*run.contractTier+(quarter?.outcome==='victory'?10*run.contractTier:0)}:null;
  const loot = <><LootReveal items={currentLoot} bankedThrough={company.bankedThrough} bankedNow={bankedNow}/>{operationsReceipt&&<div className="bank-receipt" role="status">Company checkpoint: +{operationsReceipt.salary}g salary · +{operationsReceipt.reputation} reputation</div>}{game.developmentReceipt?.incident===run?.incident&&game.developmentReceipt&&<div className="development-receipt" role="status"><strong>Company development</strong><span>{game.developmentReceipt.employee} · +{game.developmentReceipt.xp} XP</span><span>Regional mission +{game.developmentReceipt.missionProgress} · Museum +{game.developmentReceipt.discoveries} discoveries</span>{game.developmentReceipt.bonusGold>0&&<b>Milestone reward +{game.developmentReceipt.bonusGold}g</b>}</div>}</>;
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
        <button type="button" className="secondary-action" onClick={() => setSaveRetry((count) => count + 1)}>Retry save</button><button type="button" className="secondary-action" onClick={()=>{if(window.confirm('Discard unsaved changes and reload the stored company?')){setHomePanel(null);retryLoad();}}}>Reload saved company</button></>}
    </div>
  ) : null;

  const latest = quarter?.history.at(-1);
  const latestEvent = battle && battle.cursor > 0 ? battle.events[battle.cursor - 1] : undefined;
  const heroClass = hero ? ALL_CLASSES.find(item => item.id === hero.classId)?.name : undefined;
  const personality = hero ? ALL_PERSONALITIES.find(item => item.id === hero.personalityId)?.name : undefined;
  const heroHp = snapshot?.heroHp ?? hero?.hp ?? 0;

  return (
    <main className={`app-shell mobile-app ${view === 'run' ? 'app-in-run' : 'app-home'}`}>
      {view === 'home' || !run || !quarter ? (
        <section className="start-paper app-home-screen native-company" aria-label="Dungeon Architect">
          <CompanyHUD company={company} isHome={!homePanel&&!recovery} onHome={()=>setHomePanel(null)} onDeployment={()=>setHomePanel('deployment')}/>
          {recovery ? <div className="company-page native-recovery">
            <h1 id="start-title" ref={startHeading} tabIndex={-1}>Saved progress needs attention</h1>
            {storageNotice}<div className="recovery-panel" role="alert"><p>{recovery}</p><p>The existing save has not been overwritten.</p>
            <button type="button" className="secondary-action" onClick={retryLoad}>Retry loading</button>
            <button type="button" className="secondary-action destructive-action" onClick={discardSave}>Discard unreadable save</button>
            <button type="button" className="secondary-action" onClick={()=>{if(window.confirm('Play an unsaved shift without changing your unreadable saved data? Closing or refreshing will lose this session.'))startFromInput(true);}}>Play without saving</button></div>
          </div> : homePanel ? <>
            <HomePageHeading panel={homePanel} onOpen={setHomePanel}/>
            <div className="company-page native-scroll board-actions" key={homePanel} aria-labelledby="page-title">
              {storageNotice}
              {error&&<p className="error-message" role="alert">{error}</p>}
              {homePanel==='deployment'?<>
              <div className="deployment-settings">
                <ContractPicker company={company} tier={contractTier} onChange={setContractTier}/>
                <details className="home-settings"><summary>Advanced · seed</summary><label htmlFor="seed">Seed (optional)</label>
                  <input ref={seedField} id="seed" type="text" maxLength={128} value={seedInput} onChange={event=>setSeedInput(event.target.value)} placeholder="Generate a new seed" autoComplete="off" autoCapitalize="none" spellCheck={false}/>
                  {seedInput&&<button type="button" className="secondary-action" onClick={()=>setSeedInput('')}>Clear seed</button>}
                </details>
              </div>
              <DeploymentPanel company={company} mutate={mutateCompany}/>
            </>:homePanel==='campaign'?<CampaignPanel company={company} quarter={quarter} onPrestige={()=>{if(window.confirm('Reset current dungeon stage and XP for permanent seals? Your company and inventory will stay.'))mutateCompany(c=>prestigeCompany(c,quarter));}} onClaim={k=>mutateCompany(c=>claimCampaignEvent(c,k))}/>:homePanel==='staff'?<StaffPanel company={company} mutate={mutateCompany}/>:homePanel==='archive'?<ArchivePanel company={company}/>:homePanel==='exchange'?<ExchangePanel company={company} mutate={mutateCompany} onSell={()=>setHomePanel('market')}/>:homePanel==='warehouse' ? <Warehouse company={company} quarter={quarter} onLock={id=>mutateCompany(c=>toggleTreasureLock(c,id))} onMarket={()=>setHomePanel('market')} onEquip={(id,slot)=>mutateCompany(c=>equipTreasure(c,id,slot))} onSalvage={id=>mutateCompany(c=>salvageTreasure(c,id))}/> : homePanel==='company'?<CompanyUpgrades company={company} onBuy={id=>mutateCompany(c=>buyUpgrade(c,id))} onWarehouse={()=>setHomePanel('warehouse')} onResearch={()=>setHomePanel('research')}/>:homePanel==='operations'?<OperationsPanel company={company} onAction={(id,action)=>{const t=Date.now();mutateCompany(c=>action==='start'?startBranch(c,id,t):action==='claim'?claimBranch(c,id,t):action==='level'?levelBranch(c,id,t):hireManager(c,id,t))}} onClaimAll={()=>mutateCompany(c=>claimAll(c,Date.now()))} onResearch={()=>setHomePanel('research')}/>:homePanel==='research'?<ResearchPanel company={company} onBuy={id=>mutateCompany(c=>buyResearch(c,id))}/>:<Marketplace company={company} onSell={ids=>mutateCompany(c=>sellTreasure(c,ids))} onWarehouse={()=>setHomePanel('warehouse')} onCompany={()=>setHomePanel('company')} onBuyGoods={()=>setHomePanel('exchange')}/>}
            </div>
            {homePanel==='deployment'&&<div className="deployment-footer"><button type="button" className="primary-action" onClick={()=>setHomePanel(null)}>Confirm loadout</button><button type="button" className="secondary-action" onClick={()=>startFromInput()}>Start new shift</button></div>}
          </> : <div className="native-scroll hq-scroll">
            <Headquarters company={company} quarter={quarter} now={now} contractTier={contractTier} headingRef={startHeading} onOpen={setHomePanel} onClaim={()=>mutateCompany(c=>claimAll(c,Date.now()))} onResume={resumeQuarter} onStart={()=>startFromInput()} notice={<>{storageNotice}{error&&<p className="error-message" role="alert">{error}</p>}</>}/>
          </div>}
          {!recovery&&<HomeNav panel={homePanel} company={company} now={now} onOpen={setHomePanel}/>}
        </section>
      ) : (
        <section className="run-paper app-run-screen" aria-labelledby="run-title">
          <header className="run-toolbar">
            <button className="toolbar-button" type="button" aria-label="Return to headquarters" onClick={returnToStart}>‹</button>
            <div className="toolbar-heading">
              <h1 id="run-title" ref={previewHeading} tabIndex={-1}>{REGIONS.find(r=>r.id===run.shiftPlan?.region)?.name??CONTENT.region.name}</h1>
              <span className="shift-track" aria-label={`${quarter.history.length} of ${CONTENT.rules.incidentCount} incidents completed`}>
                {Array.from({length: CONTENT.rules.incidentCount}, (_, index) => <i key={index} className={index < quarter.history.length ? 'shift-done' : index + 1 === run.incident ? 'shift-current' : ''} />)}
              </span>
            </div>
            <button className="toolbar-button" type="button" aria-label="Shift menu" onClick={() => setSheet('menu')} disabled={moving}>⋯</button>
          </header>
          {quarter.route ? <RouteFloor quarter={quarter} snapshot={snapshot} selected={selectedRoom} awaitingRoll={awaitingRoll}
            onSelect={setSelectedRoom}
            onPlace={(roomId, square) => { setSelectedRoom(null); dispatch({ type: 'place', incident: run.incident, roomId, square }); }}
            onBuildAt={square => { setBuildSquare(square); setSheet('dungeon'); }}/>
            : <Board quarter={quarter} snapshot={snapshot} moving={moving} setMoving={setMoving} dieSides={dieSides} onDieSides={setDieSides}/>}
          <div className={`app-actions stage-${stage}`}>
            {storageNotice}
            {error && <p className="error-message command-error" role="alert">{error}</p>}
            {moving ? <div className="action-caption"><strong>Moving your dungeon lord…</strong></div>
              : (stage === 'starter' || stage === 'choice') && pending ? (
                <div className="action-caption"><strong>{pending.title}</strong><small>{pending.options.length} choices available</small></div>
              ) : (stage === 'ready' || playing) && hero ? (
                <button type="button" className={`encounter-preview ${playing ? 'encounter-active' : ''}`} onClick={() => setSheet(playing ? 'battle' : 'journal')} aria-label={playing?'Open auto battle scene':'See encounter details'}>
                  {run.shiftPlan&&actorArt(hero.classId,variantFor(hero.id))?<AtlasArt {...actorArt(hero.classId,variantFor(hero.id))!} className="preview-portrait"/>:<span className="hero-paper-token" data-class={hero.classId} aria-hidden="true"/>}
                  <span className="preview-copy"><strong>{hero.name}</strong><small>{heroClass} · {personality} · Lv. {hero.level}</small>
                    {playing ? <small className="event-line" aria-live="off">{latestEvent?.message ?? 'Adventurer approaching…'}</small> : <small>{pending?.title}</small>}</span>
                  <span className="preview-hp"><b>{heroHp}/{hero.maxHp}</b><progress aria-label="Adventurer HP" value={heroHp} max={hero.maxHp}/></span>
                </button>
              ) : stage === 'review' && latest ? (
                <button type="button" className="action-caption review-flash receipt-preview" key={latest.incident} onClick={()=>setSheet(battle ? 'battle' : 'incident-result')} aria-label="View incident result">
                  <strong>{latest.kind === 'elite-review' ? `Checkpoint ${run.shift} reached` : 'Incident complete'}</strong>
                  <small>{latest.description}</small>{run.campaign&&<small>Campaign · {campaign(company).cleared} banked stages · {quarter.history.filter(clearedRecord).length} cleared this shift</small>}
                </button>
              ) : complete ? (
                <div className="action-caption"><strong>{quarter.outcome === 'victory' ? 'Shift survived!' : quarter.outcome === 'defeat' ? 'Shift lost' : 'Shift abandoned'}</strong></div>
              ) : null}
            {stage==='review'&&latest?.kind==='elite-review'&&<button className="checkpoint-link" type="button" onClick={returnToStart}><TreasureArt index={10}/><span>Checkpoint banked · manage your company</span><b>›</b></button>}
            {stage==='ready'&&pending?.lootId&&<CarriedLoot id={pending.lootId} champion={pending.kind==='champion'}/>}
            <div className="app-primary-controls">
              {(routeShift?(stage==='ready'||stage==='combat'):(stage==='roll'||stage==='review'))&&!moving&&<button type="button" className="auto-roll-toggle" aria-pressed={autoRoll} onClick={()=>setAutoRoll(v=>!v)}>Auto-roll {autoRoll?'ON':'OFF'}</button>}
              {moving ? <button className="roll-button" disabled type="button">Rolling…</button>
                : stage === 'roll' ? <button className="roll-button" onClick={rollDice} type="button"><span aria-hidden="true">✦</span> {quarter.board?.version===3?`Roll D${dieSides}`:'Roll dice'} <span aria-hidden="true">✦</span></button>
                : stage === 'starter' || stage === 'choice' ? <button className="primary-action" onClick={() => setSheet('choices')} type="button">{stage === 'starter' ? 'Choose your first room' : 'View choices'}</button>
                : awaitingRoll ? <button className="roll-button roll-hero-button" onClick={rollForHero} type="button"><span aria-hidden="true">✦</span> Roll D{battle ? heroDie(battle.hero, battle.kind === 'champion') : 6} <span aria-hidden="true">✦</span></button>
                : playing && routeShift && !routeInRoom ? <button className="primary-action" type="button" onClick={togglePlayback}>{paused ? '▶ Resume walk' : 'Ⅱ Pause'}</button>
                : stage === 'ready' ? <button className="primary-action" disabled={path.length === 0} onClick={() => dispatch({ type:'start-battle',incident:run.incident })} type="button">{routeShift ? 'Open the doors' : 'Start encounter'}</button>
                : playing ? <button className="primary-action" type="button" onClick={()=>setSheet('battle')}>Return to battle ›</button>
                : stage === 'review' ? <button className="primary-action" onClick={() => dispatch({type:'next',incident:run.incident})} type="button">Next incident <span aria-hidden="true">›</span></button>
                : complete ? <button className="primary-action" onClick={() => setSheet('results')} type="button">View results</button> : null}
            </div>
          </div>
          <nav className="game-dock" aria-label="Dungeon tools">
            <button type="button" onClick={() => setSheet('dungeon')} disabled={moving}><PaperArt index={13}/><span>Dungeon</span><small>{path.length}/{contentFor(run).rules.pathSlots}</small></button>
            <button type="button" onClick={() => setSheet('journal')} disabled={moving}><PaperArt index={1}/><span>Journal</span></button>
            <button type="button" onClick={() => setSheet('cargo')} disabled={moving}><TreasureArt index={10}/><span>Cargo</span>{cargo.length>0&&<small>{cargo.length}</small>}</button>
            <button type="button" onClick={() => setSheet('menu')} disabled={moving}><PaperArt index={6}/><span>Shift details</span></button>
          </nav>
          {sheet && <MobileSheet key={sheet} variant={sheet==='battle'?'theater':sheet==='incident-result'?'receipt':sheet==='choices'?'sheet':'detail'}
            title={sheet==='choices' ? (stage==='starter' ? (pending?.title ?? 'Choose') : 'New incident') : sheet==='battle' ? 'Auto battle' : sheet==='incident-result' ? 'Incident report' : sheet==='dungeon' ? 'Dungeon' : sheet==='journal' ? 'Incident journal' : sheet==='results' ? 'Shift report' : sheet==='cargo' ? 'Cargo' : 'Shift details'}
            onClose={sheet==='battle'?closeBattle:()=>{setSheet(null);setBuildSquare(null);}}>
            {sheet==='battle' && battle && <><BattleScene run={run} battle={battle} paused={paused} speed={speed} onPause={togglePlayback} onSpeed={changeSpeed} onContinue={closeBattle} loot={loot} lootPreview={pending?.lootId?<CarriedLoot id={pending.lootId} champion={pending.kind==='champion'}/>:undefined}/>{storageNotice}</>}
            {sheet==='incident-result' && <IncidentResult quarter={quarter} onContinue={()=>setSheet(null)} loot={loot}/>}

            {error && <p className="error-message" role="alert">{error}</p>}
            {sheet === 'choices' && pending && (stage === 'starter' || stage === 'choice') && <IncidentOffer offer={pending} incident={run.incident} choose={dispatch} region={run.shiftPlan?.region}/>}
            {sheet === 'dungeon' && (stage === 'starter' ? <p>Choose your first room to open the dungeon.</p> : <>
              {buildSquare&&<p className="field-hint build-square-hint">Building on square {buildSquare.toUpperCase()}. Pick a room below.</p>}
              <RoomWorkshop run={run} planning={planning} dispatch={routeShift?dispatchBuild:dispatch}/><DungeonPath run={run} path={path} snapshot={playing?snapshot:undefined} planning={planning} dispatch={dispatch} route={routeShift}/>
              <PlanningTools run={run} path={path} snapshot={playing?snapshot:undefined} planning={planning} dispatch={dispatch}/>
            </>)}
            {sheet === 'journal' && <>
              {hero && <HeroCard hero={hero} snapshot={snapshot} current={battle !== null} kind={battle?.kind ?? pending?.battleKind} companyShift={!!run.shiftPlan}/>}
              {pending?.lootId&&<CarriedLoot id={pending.lootId} champion={pending.kind==='champion'}/>}
              {battle && <EncounterReport battle={battle} run={run} settled={!playing}/>}
              {stage==='review' && <Review quarter={quarter}/>}
              <IncidentHistory quarter={quarter}/>
            </>}
            {sheet === 'cargo' && <CargoView quarter={quarter} company={company}/>}
            {sheet === 'menu' && <>
              <div className="run-information">
                <h3>Phase {run.shift}/{totalShifts}</h3>
                <p>Contract: {CONTRACTS[(run.contractTier??1)-1]!.name}</p><p>Company rank {companyRank(company)} · {operations(company).reputation} reputation</p><p>Seed: <code>{run.seed}</code></p><button className="secondary-action" aria-pressed={autoRoll} onClick={()=>setAutoRoll(v=>!v)}>Auto-roll {autoRoll?'ON':'OFF'}</button>
                {run.companyBonuses&&<p>Shift bonuses: +{run.companyBonuses.gold} initial gold, +{run.companyBonuses.coreHp} core HP, +{run.companyBonuses.guardHp} defender HP, +{run.companyBonuses.lordAttack} lord ATK, +{run.companyBonuses.trapDamage} entry damage.</p>}
                <p>{savingDisabled || saveError ? 'Progress may not be saved.' : 'Progress is saved locally.'}</p>
              </div>
              <ShiftBuildReport run={run}/><AcquiredUpgrades run={run}/>
              <button type="button" className="secondary-action" onClick={returnToStart}>Return to headquarters</button>
              {!complete && <button type="button" className="secondary-action destructive-action" onClick={()=>{
                if(window.confirm('Abandon this shift? Banked items stay in your warehouse; unbanked cargo is forfeited.')) dispatch({type:'abandon',incident:run.incident});
              }}>Abandon shift</button>}
            </>}
            {sheet === 'results' && complete && <>
              <QuarterSummary quarter={quarter}/><ShiftBuildReport run={run}/>
              <CargoView quarter={quarter} company={company}/>
              <button type="button" className="primary-action" onClick={()=>start(run.seed)}>Retry same seed</button>
              <button type="button" className="secondary-action" onClick={()=>{try{start(freshSeed())}catch(cause){setGame(current=>({...current,error:errorMessage(cause)}))}}}>Try a new seed</button>
              <button type="button" className="secondary-action" onClick={returnToStart}>Return to headquarters</button>
            </>}
          </MobileSheet>}
        </section>
      )}
    </main>
  );
}
