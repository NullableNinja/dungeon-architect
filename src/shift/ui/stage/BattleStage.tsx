/**
 * S5, M1 (docs/99): the invasion battle stage. Big production puppets (crew left, heroes right) on a layered scene, HP
 * and energy bars under their feet (plates never cover faces), floating damage, a flash when a shift mutation fires
 * ("Retaliate −12"), speed 1×/2× and Skip. Playback only: the fight was already decided by the seeded simulation, so
 * speed and Skip never change the outcome. Driven by H1's adapter's StageBattle (types.ts).
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { groupBeats, beatDelay } from '../../../v04/ui/beats';
import { CharacterSprite, MonsterSprite, battleStageUrl } from '../../../v04/ui/art05';
import { CLASS_IDS, MONSTER_IDS, type ClassId, type MonsterId } from '../../../v04/engine/types';
import { kindName } from './copy';
import type { StageBattle, StageEvent, StageUnit } from './types';
import './stage.css';

export type StageSpeed = 1 | 2;
interface Float { key: string; unit: number; text: string; tone: 'hit' | 'crit' | 'heal' | 'miss' | 'mut' }

/** Fighter slots: front and back rows per side, percent of the arena (feet on the floor band). Big puppets: a side of three
 *  overlaps front and back rows rather than shrinking them. */
export function stageSlot(side: 'crew' | 'enemy', index: number, count: number): CSSProperties {
  const back = count > 2 && index % 2 === 1, col = count > 2 ? Math.floor(index / 2) : index;
  const inset = 1 + col * (count > 2 ? 18 : 24) + (back ? 10 : 0), bottom = back ? 22 : 3;
  const width = count <= 2 ? '40%' : count === 3 ? '35%' : '30%';
  return { position: 'absolute', bottom: `${bottom}%`, [side === 'crew' ? 'left' : 'right']: `${inset}%`, width, zIndex: back ? 10 + index : 30 + index };
}
const pct = (v: number, max: number) => Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100));

/** HP and energy after `upTo` beats (the last event that carries them). */
export function stageAt(battle: StageBattle, events: StageEvent[]): { hp: number[]; energy: number[] } {
  let hp = battle.units.map(u => u.maxHp), energy = battle.units.map(() => 0);
  for (const e of events) { if (e.hp?.length) hp = e.hp; if (e.energy?.length) energy = e.energy; }
  return { hp, energy };
}

function Puppet({ u, acting, hit }: { u: StageUnit; acting: boolean; hit: boolean }) {
  const pose = acting ? 'action' : 'idle';
  const body = u.side === 'crew' && (MONSTER_IDS as readonly string[]).includes(u.kind)
    ? <MonsterSprite type={u.kind as MonsterId} look={u.look} pose={pose} />
    : (CLASS_IDS as readonly string[]).includes(u.kind) ? <CharacterSprite classId={u.kind as ClassId} look={u.look} pose={pose} />
    : <div className="sh-puppet-missing">{kindName(u.kind)}</div>;
  return <div className={`sh-puppet${acting ? ' is-acting' : ''}${hit ? ' is-hit' : ''}`} data-side={u.side}>{body}</div>;
}

export interface BattleStageProps {
  battle: StageBattle;
  kind: 'raid' | 'invasion';
  /** The kicker line, e.g. "Invasion · lap 2 of 5". */
  title: string;
  /** Background image URL (default: the production basement battle stage). */
  stage?: string;
  speed?: StageSpeed;
  onSpeed?: (s: StageSpeed) => void;
  /** Continue after the result; `winner` is the simulation's. */
  onDone: (winner: 'crew' | 'enemy') => void;
  /** Continue by itself a beat after the verdict (Auto, and routine raids); the player can still tap Continue first. */
  autoContinue?: boolean;
}

export function BattleStage({ battle, kind, title, stage, speed: speedProp, onSpeed, onDone, autoContinue }: BattleStageProps) {
  const beats = useMemo(() => groupBeats(battle.events) as { events: StageEvent[] }[], [battle]);
  const [own, setOwn] = useState<StageSpeed>(1);
  const speed = speedProp ?? own;
  const setSpeed = (s: StageSpeed) => { setOwn(s); onSpeed?.(s); };
  const [beat, setBeat] = useState(0);
  const [floats, setFloats] = useState<Float[]>([]);
  const ended = beat >= beats.length;
  useEffect(() => { setBeat(0); setFloats([]); }, [battle]);
  // Advance one beat per beatDelay(speed) (production pacing: speed changes the gap, not how long an effect shows).
  useEffect(() => {
    if (ended) return;
    const t = window.setTimeout(() => setBeat(b => b + 1), beat === 0 ? 450 : beatDelay(speed));
    return () => window.clearTimeout(t);
  }, [beat, speed, ended]);
  const doneOnce = useRef(false);
  useEffect(() => { doneOnce.current = false; }, [battle]);
  const finish = () => { if (doneOnce.current) return; doneOnce.current = true; onDone(battle.winner); };
  useEffect(() => {
    if (!ended || !autoContinue) return;
    const t = window.setTimeout(finish, Math.round(900 / speed));
    return () => window.clearTimeout(t);
  }, [ended, autoContinue, speed]); // eslint-disable-line react-hooks/exhaustive-deps
  const index = useMemo(() => new Map(battle.units.map((u, i) => [u.id, i])), [battle]);
  // The beat just played: its floats and its mutation flash.
  const cur = beat > 0 && beat <= beats.length ? beats[beat - 1]! : null;
  const seq = useRef(0);
  useEffect(() => {
    if (!cur) return;
    const add: Float[] = [];
    for (const e of cur.events) {
      const to = e.target !== undefined ? index.get(e.target) : undefined;
      if (to === undefined) continue;
      const k = `${seq.current++}`;
      if (e.mutation) add.push({ key: `m${k}`, unit: to, text: e.mutation.text, tone: 'mut' });
      else if (e.kind === 'damage' && e.amount) add.push({ key: k, unit: to, text: `−${e.amount}`, tone: e.crit ? 'crit' : 'hit' });
      else if (e.kind === 'heal' && e.amount) add.push({ key: k, unit: to, text: `+${e.amount}`, tone: 'heal' });
      else if (e.kind === 'miss') add.push({ key: k, unit: to, text: 'Miss', tone: 'miss' });
    }
    if (add.length) setFloats(f => [...f.slice(-12), ...add]);
  }, [cur, index]);
  const played = useMemo(() => beats.slice(0, beat).flatMap(b => b.events), [beats, beat]);
  const { hp, energy } = useMemo(() => stageAt(battle, played), [battle, played]);
  const actor = cur?.events.find(e => e.kind === 'action')?.actor;
  const hitNow = new Set(cur?.events.filter(e => e.kind === 'damage').map(e => index.get(e.target ?? '')) ?? []);
  const flash = cur?.events.find(e => e.mutation)?.mutation ?? null;
  const side = (s: 'crew' | 'enemy') => battle.units.map((u, i) => ({ u, i })).filter(x => x.u.side === s);
  const crew = side('crew'), foes = side('enemy');
  const won = battle.winner === 'crew';
  const verdict = kind === 'invasion' ? (won ? 'The gate held' : 'The gate fell') : (won ? 'Raid repelled' : 'The raiders got through');
  const bg = stage ?? battleStageUrl('basement');
  return <section className="sh-stage" data-kind={kind} data-ended={ended || undefined} aria-label={`${title}: ${kind === 'invasion' ? 'invasion' : 'raid'} battle`}>
    <div className="sh-stage-scene" style={bg ? { backgroundImage: `url("${bg}")` } : undefined} aria-hidden="true" />
    <div className="sh-stage-floor" aria-hidden="true" />
    <header className="sh-stage-head"><span className="sh-kicker">{title}</span>
      {!ended && <span className="sh-stage-ctl">
        <button type="button" className="sh-chip" aria-pressed={speed === 2} onClick={() => setSpeed(speed === 1 ? 2 : 1)} aria-label={`Speed ${speed}×, tap for ${speed === 1 ? 2 : 1}×`}>{speed}×</button>
        <button type="button" className="sh-chip" data-skip onClick={() => setBeat(beats.length)}>Skip</button>
      </span>}
    </header>
    <div className="sh-stage-arena">
      {[...crew, ...foes].map(({ u, i }) => {
        const list = u.side === 'crew' ? crew : foes, at = list.findIndex(x => x.i === i);
        const down = (hp[i] ?? 0) <= 0;
        return <div key={u.id} className={`sh-fighter${down ? ' is-down' : ''}`} style={stageSlot(u.side, at, list.length)} data-unit={u.id} data-side={u.side}>
          <Puppet u={u} acting={actor === u.id} hit={hitNow.has(i)} />
          <i className="sh-bar sh-bar-hp sh-feet" aria-hidden="true"><span style={{ width: `${pct(hp[i] ?? 0, u.maxHp)}%` }} /></i>
          {floats.filter(f => f.unit === i).map(f => <span key={f.key} className="sh-float" data-tone={f.tone} onAnimationEnd={() => setFloats(l => l.filter(x => x.key !== f.key))}>{f.text}</span>)}
        </div>;
      })}
    </div>
    <div className="sh-roster" aria-label="Fighters">{/* names and bars off the scene: they never cover a face or each other */}
      {[crew, foes].map((list, k) => <ul key={k} data-side={k ? 'enemy' : 'crew'}>
        {list.map(({ u, i }) => <li key={u.id} className="sh-plate" data-plate={u.id} data-down={(hp[i] ?? 0) <= 0 || undefined} aria-label={`${kindName(u.kind)}: ${Math.max(0, hp[i] ?? 0)} of ${u.maxHp} HP`}>
          <b>{kindName(u.kind)}</b><small aria-hidden="true">{Math.max(0, hp[i] ?? 0)}</small>
          <i className="sh-bar sh-bar-hp" aria-hidden="true"><span style={{ width: `${pct(hp[i] ?? 0, u.maxHp)}%` }} /></i>
          <i className="sh-bar sh-bar-en" aria-hidden="true"><span style={{ width: `${pct(energy[i] ?? 0, 100)}%` }} /></i>
        </li>)}
      </ul>)}
    </div>
    {flash && <div className="sh-mut-flash" key={`${beat}`} role="status" data-mutation={flash.id}>{flash.text}</div>}
    {ended && <div className="sh-stage-end" role="status">
      <p className="sh-verdict" data-won={won || undefined}>{verdict}</p>
      <button type="button" className="sh-primary" onClick={finish} autoFocus>Continue</button>
    </div>}
  </section>;
}
