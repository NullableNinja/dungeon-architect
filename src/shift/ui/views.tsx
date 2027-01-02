/**
 * K1, M1 shell: placeholder views. The shell composes these; each is a stand-in with the props its real owner's view
 * takes, so S2's board scene and S5's battle stage and offer cards replace them one for one:
 * - BoardView (S2): the board, the crew on its tile, the hop path, the fork's landings;
 * - ForkPanel (S2/S5): the two landings as choices (a player's choice: never auto-picked);
 * - OfferPanel (S5): the mutation or camp cards;
 * - BattleView (S5): the raid skirmish or the invasion stage while a fight plays;
 * - ReportView: the shift's result and what was banked.
 * Nothing here opens by itself: each renders in the shell's one stage slot for the phase that owns it.
 */
import { levelFromXp, type ShiftProfile } from '../engine/save';
import { board, nextInvasion, nextLapChanges, stepsToGate, tileAt } from '../engine/shift';
import type { CrewMember, MutationId, Offer, Phase, ShiftState, TileType } from '../engine/types';
import { crewName, crewShort, kindName } from './names';

export const TILE_NAME: Record<TileType, string> = { gate: 'Gate', path: 'Path', treasure: 'Treasure', raid: 'Raid', sanctuary: 'Sanctuary', mutation: 'Mutation', camp: 'Camp', trap: 'Trap' };
const MUTATION: Record<MutationId, string> = { siphon: 'Siphon: hits heal a little', retaliate: 'Retaliate: strike back when hit', livewire: 'Livewire: shocks spread', thickhide: 'Thick hide: take less damage', frenzy: 'Frenzy: faster as HP falls', regrow: 'Regrow: heal between fights' };

export function BoardView({ state: s }: { state: ShiftState }) {
  const b = board(s);
  const xs = b.nodes.map(n => n.x), ys = b.nodes.map(n => n.y);
  const [x0, y0, w, h] = [Math.min(...xs) - 0.6, Math.min(...ys) - 0.6, Math.max(...xs) - Math.min(...xs) + 1.2, Math.max(...ys) - Math.min(...ys) + 1.2];
  const p = s.phase;
  const lit = new Set<string>(p.t === 'landed' ? p.path : p.t === 'fork' ? p.landings : []);
  return <svg className="sh-board" viewBox={`${x0} ${y0} ${w} ${h}`} role="img" aria-label={`Board: lap ${s.lap + 1} of ${b.laps}, ${stepsToGate(s)} steps to the gate`} data-board={b.id}>
    {b.nodes.flatMap(n => n.next.map(m => { const to = b.nodes.find(x => x.id === m); return to && <line key={`${n.id}-${m}`} x1={n.x} y1={n.y} x2={to.x} y2={to.y} className="sh-edge" />; }))}
    {b.nodes.map(n => <g key={n.id} data-node={n.id} data-tile={tileAt(s, n.id)} className={`sh-node${lit.has(n.id) ? ' is-lit' : ''}${n.id === s.at ? ' is-here' : ''}`}>
      <circle cx={n.x} cy={n.y} r={0.36} />
    </g>)}
    {(() => { const here = b.nodes.find(n => n.id === s.at); return here && <g className="sh-crew" data-crew-at={s.at} transform={`translate(${here.x} ${here.y})`}><circle r={0.22} /></g>; })()}
  </svg>;
}

/** The crew: one row of at most three cards (the commander and the companions), temporary allies as small chips under it. */
export function CrewStrip({ crew }: { crew: readonly CrewMember[] }) {
  const core = crew.filter(c => !c.temp).slice(0, 3), temps = crew.filter(c => c.temp);
  const pct = (c: CrewMember) => Math.round(100 * c.hp / c.maxHp);
  return <div className="sh-crew-wrap">
    <ul className="sh-crewstrip" aria-label="Crew">{core.map(c => <li key={c.id} className={c.down ? 'is-down' : ''} data-crew={c.id}>
      <b>{crewShort(c.kind, c.id)}</b>{c === crew[0] && <em className="sh-cmd">Commander</em>}
      <span className="sh-hp" role="meter" aria-label={`${crewName(c.kind, c.id)} HP`} aria-valuemin={0} aria-valuemax={c.maxHp} aria-valuenow={c.hp}><i style={{ width: `${pct(c)}%` }} /></span>
      <small>{c.down ? 'Down' : `${c.hp}/${c.maxHp} HP`}</small>
    </li>)}</ul>
    {temps.length > 0 && <ul className="sh-temps" aria-label="Temporary allies">{temps.map(c => <li key={c.id} className={c.down ? 'is-down' : ''} data-crew={c.id} data-temp>
      {kindName(c.kind)} <small>{c.down ? 'Down' : `${pct(c)}%`}</small>
    </li>)}</ul>}
  </div>;
}

export function ForkPanel({ state: s, onChoose }: { state: ShiftState; onChoose: (branch: number) => void }) {
  const p = s.phase as Extract<Phase, { t: 'fork' }>;
  return <section className="sh-choice" aria-labelledby="sh-fork-h" data-fork={p.at}>
    <h2 id="sh-fork-h">Rolled {p.roll} · {p.stepsLeft} step{p.stepsLeft === 1 ? '' : 's'} left: pick a path</h2>
    <div className="sh-cards">{p.landings.map((at, i) => <button key={i} type="button" className="sh-card" data-branch={i} onClick={() => onChoose(i)}>
      <b>Path {'AB'[i]}</b><span>Lands on {TILE_NAME[tileAt(s, at)]}</span></button>)}</div>
  </section>;
}

export function OfferPanel({ offer, onPick }: { offer: Offer; onPick: (i: number) => void }) {
  return <section className="sh-choice" aria-labelledby="sh-offer-h" data-offer={offer.kind}>
    <h2 id="sh-offer-h">{offer.kind === 'mutation' ? 'Mutation: pick one for this shift' : 'Camp: recruit or rest'}</h2>
    <div className="sh-cards">{offer.kind === 'mutation'
      ? offer.options.map((m, i) => <button key={m} type="button" className="sh-card" data-option={m} onClick={() => onPick(i)}><b>{MUTATION[m].split(':')[0]}</b><span>{MUTATION[m].split(': ')[1]}</span></button>)
      : offer.options.map((o, i) => <button key={o} type="button" className="sh-card" data-option={o} onClick={() => onPick(i)}>
        <b>{o === 'recruit' ? `Recruit ${kindName(offer.recruit)}` : 'Rest'}</b><span>{o === 'recruit' ? 'Joins for this shift' : 'Heal the crew a little'}</span></button>)}</div>
  </section>;
}

export function BattleView({ phase }: { phase: Extract<Phase, { t: 'battle' }> }) {
  return <section className="sh-battle" data-battle={phase.kind} aria-live="polite">
    <h2>{phase.kind === 'invasion' ? 'Invasion at the gate' : 'Raid'}</h2>
    <p>{phase.enemies.map(e => `${e.kind} Lv ${e.level}${e.boss ? ' (boss)' : ''}`).join(' · ')}</p>
  </section>;
}

export function GateNote({ state: s }: { state: ShiftState }) {
  const inv = nextInvasion(s), changes = nextLapChanges(s), n = stepsToGate(s);
  return <p className="sh-gatenote" data-gate-note>
    {n} step{n === 1 ? '' : 's'} to the gate · lap {s.lap + 1} invasion: {inv?.enemies.length ?? 0} heroes
    {changes.length > 0 && n <= 6 && <> · after it: {changes.map(c => c.note).join('; ')}</>}
  </p>;
}

export function ReportView({ state: s, profile, onNext }: { state: ShiftState; profile: ShiftProfile; onNext: () => void }) {
  const won = s.phase.t === 'report' && s.phase.won;
  return <section className="sh-report" data-report={won ? 'won' : 'lost'} aria-labelledby="sh-report-h">
    <h2 id="sh-report-h">{won ? 'The gate held' : 'The shift is over'}</h2>
    <p>{won ? `All ${board(s).laps} invasions repelled.` : `Lap ${s.lap + 1} · ${s.rolls} rolls.`} Kept: {s.earned.gold} Gold · {s.earned.ore} ore.</p>
    <ul className="sh-xp">{s.crew.filter(c => !c.temp).map(c => { const xp = profile.xp[c.kind] ?? 0; return <li key={c.id}>
      {kindName(c.kind)}: +{s.earned.xp[c.kind] ?? 0} XP · Lv {levelFromXp(xp)}</li>; })}</ul>
    <p className="sh-bank" data-banked>Banked · {profile.gold} Gold · {profile.ore} ore · {profile.clears} clear{profile.clears === 1 ? '' : 's'}</p>
    <button type="button" className="sh-primary" onClick={onNext}>Next shift</button>
  </section>;
}
