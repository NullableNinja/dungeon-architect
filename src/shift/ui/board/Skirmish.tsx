/**
 * M1 (docs/99 "Improve · Defense raids"): a raid plays as a 2–3 s skirmish on the board, at the tile where it happened.
 * The raiders hop in beside the crew, the two sides trade hits, the HP bars move, and a stamp says how it went. The
 * invasions use the full battle stage (S5); this is the short one. Driven by the shell's combat outcome: `beats` are
 * the fight's events in order (from the combat adapter's event stream); without them the bars move in three even beats
 * from the starting HP to the final HP. Presentation only.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { CharacterSprite, MonsterSprite } from '../../../v04/ui/art05';
import type { ClassId, MonsterId } from '../../../v04/engine/types';
import { reducedMotion } from '../../../v04/ui/system/feel';
import type { StageBattle } from '../stage/types';
import { TILE, type Pt } from './layout';

/** One hit: after `ms`, side `side`'s member `i` is at `hp`. */
export interface SkirmishBeat { ms: number; side: 'crew' | 'foe'; i: number; hp: number }
export interface SkirmishPlay {
  /** The raiders (hero class ids, and the look the fight gave them). */
  enemies: { kind: string; look?: string }[];
  /** The crew's HP before and after (by crew order on the board). */
  crew: { id: string; from: number; to: number; max: number }[];
  /** The raiders' HP before and after. */
  foes: { from: number; to: number; max: number }[];
  won: boolean;
  /** The fight's events, in order (optional; the combat adapter's stream). */
  beats?: SkirmishBeat[];
}

/**
 * The shell's raid fight (H1's StageBattle: production BattleResult's units and events, every event carrying all units'
 * HP) as the skirmish's play: each side's starting HP (the first event's, else full), its final HP, and one beat per HP
 * change, in event order. The stage's own energy and mutation flashes are the full stage's; the board shows the HP.
 */
export function playOf(b: StageBattle): SkirmishPlay {
  const first = b.events[0]?.hp ?? b.units.map(u => u.maxHp), last = b.events.at(-1)?.hp ?? first;
  const idx = b.units.map((u, i) => ({ u, i }));
  const crew = idx.filter(x => x.u.side === 'crew'), foes = idx.filter(x => x.u.side === 'enemy');
  const sideOf = new Map<number, ['crew' | 'foe', number]>();
  crew.forEach((x, k) => sideOf.set(x.i, ['crew', k])); foes.forEach((x, k) => sideOf.set(x.i, ['foe', k]));
  const beats: SkirmishBeat[] = [];
  let prev = first;
  b.events.forEach((e, n) => {
    e.hp?.forEach((hp, i) => { if (hp !== prev[i]) { const [side, k] = sideOf.get(i)!; beats.push({ ms: n, side, i: k, hp: Math.max(0, hp) }); } });
    if (e.hp) prev = e.hp;
  });
  return {
    enemies: foes.map(x => ({ kind: x.u.kind, look: x.u.look })),
    crew: crew.map(x => ({ id: x.u.id, from: first[x.i] ?? x.u.maxHp, to: Math.max(0, last[x.i] ?? 0), max: x.u.maxHp })),
    foes: foes.map(x => ({ from: first[x.i] ?? x.u.maxHp, to: Math.max(0, last[x.i] ?? 0), max: x.u.maxHp })),
    won: b.winner === 'crew', beats,
  };
}

/** The skirmish's length at board speed: about 2.6 s at 1×, never under 1.6 s. */
export const skirmishMs = (speed: number) => Math.max(1600, Math.round(2600 / Math.max(1, Math.min(2, speed))));

/** The beats to play: the fight's own, scaled into the skirmish's length, or three even beats from start to end. */
export function beatsFor(p: SkirmishPlay, total: number): SkirmishBeat[] {
  const span = total * 0.72, start = total * 0.18;
  if (p.beats?.length) {
    const last = Math.max(1, ...p.beats.map(b => b.ms));
    return p.beats.map(b => ({ ...b, ms: Math.round(start + (b.ms / last) * span) }));
  }
  const out: SkirmishBeat[] = [];
  for (let k = 1; k <= 3; k++) {
    const ms = Math.round(start + (span * k) / 3);
    p.foes.forEach((f, i) => out.push({ ms, side: 'foe', i, hp: Math.round(f.from + ((f.to - f.from) * k) / 3) }));
    p.crew.forEach((c, i) => out.push({ ms: ms + 90, side: 'crew', i, hp: Math.round(c.from + ((c.to - c.from) * k) / 3) }));
  }
  return out;
}

/** `foes`: who the other side is, heroes (a Defense raid's raiders) or monsters (the road's foes, M2); the stamp follows. */
/** `crewAt`: each crew member's feet relative to `at` (the board's party layout); with it each HP bar sits under its own
 *  puppet, without it they stack beside the tile. */
export function Skirmish({ at, play, speed = 1, foes = 'heroes', crewAt, onDone }: { at: Pt; play: SkirmishPlay; speed?: number; foes?: 'heroes' | 'monsters'; crewAt?: ({ x: number; y: number } | null)[]; onDone: () => void }) {
  const total = reducedMotion() ? 600 : skirmishMs(speed);
  const [hp, setHp] = useState(() => ({ crew: play.crew.map(c => c.from), foe: play.foes.map(f => f.from) }));
  const [over, setOver] = useState(false);
  useEffect(() => {
    const timers = beatsFor(play, total).map(b => window.setTimeout(() => setHp(h => ({ ...h, [b.side]: h[b.side].map((v, i) => (i === b.i ? b.hp : v)) })), b.ms));
    timers.push(window.setTimeout(() => setOver(true), Math.round(total * 0.92)));
    timers.push(window.setTimeout(onDone, total));
    return () => timers.forEach(t => window.clearTimeout(t));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const pct = (v: number, max: number) => `${Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100))}%`;
  return <div className="sb-skirmish" data-skirmish style={{ left: at.x, top: at.y, ['--sb-skirmish-ms' as string]: `${total}ms` } as CSSProperties} aria-hidden="true">
    <div className="sb-foes" style={{ left: TILE * 0.85 }}>{/* beside the crew's back row, not behind it (Q3, 360) */}
      {play.enemies.map((e, i) => <span key={i} className={`sb-foe${(hp.foe[i] ?? 1) <= 0 ? ' is-down' : ''}`} style={{ ['--sb-i' as string]: i } as CSSProperties}>
        {foes === 'monsters' ? <MonsterSprite type={e.kind as MonsterId} look={e.look} /> : <CharacterSprite classId={e.kind as ClassId} look={e.look} />}
        <i className="sb-hp is-foe"><i style={{ width: pct(hp.foe[i] ?? 0, play.foes[i]?.max ?? 1) }} /></i>
      </span>)}
    </div>
    {crewAt ? play.crew.map((c, i) => { const f = crewAt[i]; return f ? <i key={c.id} className="sb-hp sb-hp-at" data-crew-hp={i} style={{ left: f.x, top: f.y }}><i style={{ width: pct(hp.crew[i] ?? 0, c.max) }} /></i> : null; })
      : <div className="sb-crew-hp" style={{ left: -TILE * 0.5 }}>
      {play.crew.map((c, i) => <i key={c.id} className="sb-hp"><i style={{ width: pct(hp.crew[i] ?? 0, c.max) }} /></i>)}
    </div>}
    {over && <b className={`sb-result${play.won ? ' is-won' : ''}`} data-skirmish-result>{foes === 'monsters' ? (play.won ? 'Cleared' : 'Knocked down') : play.won ? 'Repelled' : 'They got away'}</b>}
  </div>;
}
