/**
 * S5, M1 (docs/99): the invasion battle stage. Big production puppets (crew left, heroes right) on a layered scene, HP
 * and energy bars under their feet (plates never cover faces), floating damage, a flash when a shift mutation fires
 * ("Retaliate −12"), speed 1×/2×/4× and Skip; a fight plays in about 12 s at 1× (pace.ts: later exchanges merge into
 * summary beats) and offers Finish once it is decided. Playback only: the fight was already decided by the seeded
 * simulation, so speed, pacing, Skip and Finish never change the outcome. Driven by H1's adapter's StageBattle (types.ts).
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { groupBeats } from '../../../v04/ui/beats';
import { CharacterSprite, MonsterSprite, battleStageUrl } from '../../../v04/ui/art05';
import { CLASS_IDS, MONSTER_IDS, type ClassId, type MonsterId } from '../../../v04/engine/types';
import { MUTATION_RULES, kindName } from './copy';
import { crewName, crewShort } from '../names'; // K1 (M8 names)
import { INVASION_CAP_MS, foregoneAt, paceBeats, stageDelay, type PacedBeat, type StageSpeed } from './pace';
import type { StageBattle, StageEvent, StageUnit } from './types';
import './stage.css';

export type { StageSpeed } from './pace';
type BeatTone = 'mut' | 'gift' | 'rescue' | 'ult';
interface Float { key: string; unit: number; text: string; tone: 'hit' | 'crit' | 'heal' | 'miss' | BeatTone }

/**
 * Fighter slots, percent of the arena: each side keeps to its own half (48%), front and back rows when a side has more
 * than two, and a puppet is never taller than 38% of the arena (`cqh`: the arena is a size container), so a short phone
 * or a crowded side shrinks the puppets instead of piling them up.
 */
export function stageSlot(side: 'crew' | 'enemy', index: number, count: number): CSSProperties {
  const rows = count > 2, cols = rows ? Math.ceil(count / 2) : Math.max(1, count);
  const back = rows && index % 2 === 1, col = rows ? Math.floor(index / 2) : index;
  // Big first: the width by crowd, then the step that fits the side in its half (the rows overlap rather than shrink).
  const w = count <= 1 ? 40 : count === 2 ? 30 : count <= 4 ? 28 : 24;
  const step = rows ? (48 - w) / (cols - 0.5) : cols > 1 ? (48 - w) / (cols - 1) : 0;
  const inset = 1 + col * step + (back ? step / 2 : 0), bottom = back ? 13 : 3;
  return { position: 'absolute', bottom: `${bottom}%`, [side === 'crew' ? 'left' : 'right']: `${inset.toFixed(1)}%`, width: `min(${w}%, 38cqh)`, zIndex: back ? 10 + index : 30 + index };
}
/** The flash's words: the mutation's name and what it did ("Retaliate −12", "Siphon +9"), else the adapter's own text. */
export function mutationLabel(e: StageEvent): string {
  const m = e.mutation!; const name = MUTATION_RULES[m.id]?.name;
  if (name && e.amount && (e.kind === 'damage' || e.kind === 'heal')) return `${name} ${e.kind === 'heal' ? '+' : '−'}${e.amount}`;
  return m.text.length <= 28 || !name ? m.text : name;
}
/** The rule behind an event, as the stage plays it: a mutation, a gift, the resurrection or a job ultimate (null: none). */
export function beatOf(e: StageEvent): { tone: BeatTone; id: string; text: string } | null {
  if (e.ultimate) return { tone: 'ult', id: e.ultimate.job, text: e.ultimate.text || e.ultimate.name };
  // H1's adapter (fh-h1-014) marks the ultimate's strikes, heal and shield with special 'ultimate' and tags them with it.
  if (e.special === 'ultimate') return { tone: 'ult', id: e.gift?.id ?? 'ultimate', text: (e.gift?.text ?? e.text).trim() || 'Ultimate' };
  if (e.gift?.id === 'rescue') return { tone: 'rescue', id: 'rescue', text: 'Back on your feet!' };
  if (e.gift) return { tone: 'gift', id: e.gift.id, text: e.gift.text };
  if (e.mutation) return { tone: 'mut', id: e.mutation.id, text: mutationLabel(e) };
  return null;
}
/** An intro nameplate: the day and kind, a role title, and a line under it (the foes by role). */
export interface StageIntro { kicker: string; title: string; sub?: string }
/** How long the intro holds the first blow at 1× (2× halves it; Skip and a tap pass it). */
export const INTRO_MS = 1800;
/** Verdict lines by fight kind (Defense raids and invasions, Expedition battles, elites and guardians). */
export type StageKind = 'raid' | 'invasion' | 'battle' | 'elite' | 'boss';
const VERDICT: Record<StageKind, [won: string, lost: string]> = {
  invasion: ['The gate held', 'The gate fell'], raid: ['Raid repelled', 'The raiders got through'],
  battle: ['Victory', 'The road got the last word'], elite: ['The elites fall', 'The road got the last word'], boss: ['Guardian defeated', 'The road got the last word'],
};
const pct = (v: number, max: number) => Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100));

/** HP and energy after `upTo` beats (the last event that carries them). */
export function stageAt(battle: StageBattle, events: StageEvent[]): { hp: number[]; energy: number[] } {
  let hp = battle.units.map(u => u.maxHp), energy = battle.units.map(() => 0);
  for (const e of events) { if (e.hp?.length) hp = e.hp; if (e.energy?.length) energy = e.energy; }
  return { hp, energy };
}

/** A puppet faces the other side: monster art faces right and hero art faces left, so each is mirrored on the side it
 *  does not face from (a traveler on the left, monsters on the right in an Expedition). */
function Puppet({ u, acting, hit }: { u: StageUnit; acting: boolean; hit: boolean }) {
  const pose = acting ? 'action' : 'idle';
  const monster = (MONSTER_IDS as readonly string[]).includes(u.kind), hero = !monster && (CLASS_IDS as readonly string[]).includes(u.kind);
  const flip: CSSProperties | undefined = (monster && u.side === 'enemy') || (hero && u.side === 'crew') ? { transform: 'scaleX(-1)' } : undefined;
  const body = monster ? <MonsterSprite type={u.kind as MonsterId} look={u.look} pose={pose} style={flip} />
    : hero ? <CharacterSprite classId={u.kind as ClassId} look={u.look} pose={pose} style={flip} />
    : <div className="sh-puppet-missing">{kindName(u.kind)}</div>;
  return <div className={`sh-puppet${acting ? ' is-acting' : ''}${hit ? ' is-hit' : ''}`} data-side={u.side}>{body}</div>;
}

export interface BattleStageProps {
  battle: StageBattle;
  kind: StageKind;
  /** Override the verdict lines ([won, lost]); default by kind. */
  verdict?: [string, string];
  /** The kicker line, e.g. "Invasion · lap 2 of 5". */
  title: string;
  /** Background image URL (default: the production basement battle stage). */
  stage?: string;
  /** Playback speed 1×, 2× or 4×: pass the shell's so the stage follows it (the chip cycles 1 → 2 → 4). */
  speed?: StageSpeed;
  onSpeed?(s: StageSpeed): void;
  /** Continue after the result; `winner` is the simulation's. */
  onDone: (winner: 'crew' | 'enemy') => void;
  /** Continue by itself a beat after the verdict (Auto, and routine raids); the player can still tap Continue first. */
  autoContinue?: boolean;
  /** A nameplate before the first blow (an Expedition elite or guardian): "Day 13 · Elite", a role title, no names. */
  intro?: StageIntro;
  /** The fight's length at 1× in ms: later exchanges merge into summary beats to fit (default: about 12 s for every
   *  kind but a raid; 0 turns it off). */
  capMs?: number;
}

export function BattleStage({ battle, kind, title, stage, speed: speedProp, onSpeed, onDone, autoContinue, verdict: verdictProp, intro, capMs }: BattleStageProps) {
  // About 12 s at 1× for every stage fight: Defense invasions (Q3 M1) and Expedition battles, elites and guardians (Q3 M2).
  const cap = capMs ?? (kind === 'raid' ? 0 : INVASION_CAP_MS);
  const beats = useMemo(() => {
    const raw = groupBeats(battle.events) as PacedBeat[];
    return cap > 0 ? paceBeats(raw, battle.units.length, cap, intro ? INTRO_MS : 450) : raw;
  }, [battle, cap, !!intro]); // eslint-disable-line react-hooks/exhaustive-deps -- a new intro object each render must not rebuild the beats
  const decided = useMemo(() => foregoneAt(battle, beats), [battle, beats]);
  const [own, setOwn] = useState<StageSpeed>(1);
  const speed = speedProp ?? own;
  const setSpeed = (s: StageSpeed) => { setOwn(s); onSpeed?.(s); };
  const nextSpeed: StageSpeed = speed === 1 ? 2 : speed === 2 ? 4 : 1;
  const [beat, setBeat] = useState(0);
  const [floats, setFloats] = useState<Float[]>([]);
  const ended = beat >= beats.length;
  useEffect(() => { setBeat(0); setFloats([]); }, [battle]);
  // Advance one beat per beatDelay(speed) (production pacing: speed changes the gap, not how long an effect shows).
  useEffect(() => {
    if (ended) return;
    const t = window.setTimeout(() => setBeat(b => b + 1), beat === 0 ? (intro ? Math.round(INTRO_MS / speed) : 450) : stageDelay(speed));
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
      const b = beatOf(e);
      if (cur.summary) continue; // a summary beat: one total per fighter, below
      if (b) add.push({ key: `m${k}`, unit: to, text: b.text, tone: b.tone });
      else if (e.kind === 'damage' && e.amount) add.push({ key: k, unit: to, text: `−${e.amount}`, tone: e.crit ? 'crit' : 'hit' });
      else if (e.kind === 'heal' && e.amount) add.push({ key: k, unit: to, text: `+${e.amount}`, tone: 'heal' });
      else if (e.kind === 'miss') add.push({ key: k, unit: to, text: 'Miss', tone: 'miss' });
    }
    if (cur.summary) {
      // A merged run: each fighter's damage and healing as one number, and the strongest flash still plays above.
      const dmg = new Map<number, number>(), heal = new Map<number, number>();
      for (const e of cur.events) {
        const to = e.target !== undefined ? index.get(e.target) : undefined;
        if (to === undefined || !e.amount) continue;
        if (e.kind === 'damage') dmg.set(to, (dmg.get(to) ?? 0) + e.amount);
        else if (e.kind === 'heal') heal.set(to, (heal.get(to) ?? 0) + e.amount);
      }
      for (const [to, n] of dmg) add.push({ key: `s${seq.current++}`, unit: to, text: `−${n}`, tone: 'hit' });
      for (const [to, n] of heal) add.push({ key: `s${seq.current++}`, unit: to, text: `+${n}`, tone: 'heal' });
    }
    if (add.length) setFloats(f => [...f.slice(-12), ...add]);
  }, [cur, index]);
  const played = useMemo(() => beats.slice(0, beat).flatMap(b => b.events), [beats, beat]);
  const { hp, energy } = useMemo(() => stageAt(battle, played), [battle, played]);
  const actionEvent = cur?.summary ? undefined : cur?.events.find(e => e.kind === 'action');
  const actor = actionEvent?.actor;
  // Guild (M4): the tactics rule behind this action, shown beside the actor and on its roster plate while it acts.
  const rule = actionEvent?.rule ?? null;
  const hitNow = new Set(cur?.events.filter(e => e.kind === 'damage').map(e => index.get(e.target ?? '')) ?? []);
  // One flash per beat: an ultimate or a resurrection outranks a gift or a mutation.
  const beats_ = (cur?.events ?? []).map(beatOf).filter((b): b is NonNullable<ReturnType<typeof beatOf>> => !!b);
  const flash = beats_.find(b => b.tone === 'ult') ?? beats_.find(b => b.tone === 'rescue') ?? beats_[0] ?? null;
  const side = (s: 'crew' | 'enemy') => battle.units.map((u, i) => ({ u, i })).filter(x => x.u.side === s);
  const crew = side('crew'), foes = side('enemy');
  const won = battle.winner === 'crew';
  const [wonLine, lostLine] = verdictProp ?? VERDICT[kind];
  const verdict = won ? wonLine : lostLine;
  const bg = stage ?? battleStageUrl('basement');
  return <section className="sh-stage" data-kind={kind} data-ended={ended || undefined} aria-label={`${title}: ${kind === 'boss' ? 'guardian' : kind} battle`}>
    <div className="sh-stage-scene" style={bg ? { backgroundImage: `url("${bg}")` } : undefined} aria-hidden="true" />
    <div className="sh-stage-floor" aria-hidden="true" />
    <header className="sh-stage-head"><span className="sh-kicker">{title}</span>
      {!ended && <span className="sh-stage-ctl">
        <button type="button" className="sh-chip" data-speed={speed} onClick={() => setSpeed(nextSpeed)} aria-label={`Speed ${speed}×, tap for ${nextSpeed}×`}>{speed}×</button>
        <button type="button" className="sh-chip" data-skip onClick={() => setBeat(beats.length)}>Skip</button>
      </span>}
    </header>
    <div className="sh-stage-arena">
      {[...crew, ...foes].map(({ u, i }) => {
        const list = u.side === 'crew' ? crew : foes, at = list.findIndex(x => x.i === i);
        const down = (hp[i] ?? 0) <= 0;
        return <div key={u.id} className={`sh-fighter${down ? ' is-down' : ''}`} style={rule && actor === u.id ? { ...stageSlot(u.side, at, list.length), zIndex: 45 } : stageSlot(u.side, at, list.length)} data-unit={u.id} data-side={u.side} data-back={(list.length > 2 && at % 2 === 1) || undefined}>
          <Puppet u={u} acting={actor === u.id} hit={hitNow.has(i)} />
          {rule && actor === u.id && <span className="sh-rule" key={`r${beat}`} data-rule={rule.index} aria-hidden="true">{rule.text}</span>}
          <i className="sh-bar sh-bar-hp sh-feet" aria-hidden="true"><span style={{ width: `${pct(hp[i] ?? 0, u.maxHp)}%` }} /></i>
          {floats.filter(f => f.unit === i).map(f => <span key={f.key} className="sh-float" data-tone={f.tone} onAnimationEnd={() => setFloats(l => l.filter(x => x.key !== f.key))}>{f.text}</span>)}
        </div>;
      })}
    </div>
    <div className="sh-roster" aria-label="Fighters">{/* names and bars off the scene: they never cover a face or each other */}
      {[crew, foes].map((list, k) => <ul key={k} data-side={k ? 'enemy' : 'crew'}>
        {list.map(({ u, i }) => <li key={u.id} className="sh-plate" data-plate={u.id} data-down={(hp[i] ?? 0) <= 0 || undefined} aria-label={`${crewName(u.kind, u.id)}: ${Math.max(0, hp[i] ?? 0)} of ${u.maxHp} HP`}>{/* K1 (M8 names): the crew's roster title */}
          <b>{crewShort(u.kind, u.id)}</b><small aria-hidden="true">{Math.max(0, hp[i] ?? 0)}</small>
          {rule && actor === u.id && <em className="sh-plate-rule" data-plate-rule>{rule.text}</em>}
          <i className="sh-bar sh-bar-hp" aria-hidden="true"><span style={{ width: `${pct(hp[i] ?? 0, u.maxHp)}%` }} /></i>
          <i className="sh-bar sh-bar-en" aria-hidden="true"><span style={{ width: `${pct(energy[i] ?? 0, 100)}%` }} /></i>
        </li>)}
      </ul>)}
    </div>
    {intro && beat === 0 && <button type="button" className="sh-intro" data-intro onClick={() => setBeat(1)}>{/* named by its visible text (axe label-content-name-mismatch) */}
      <small>{intro.kicker}</small> <b>{intro.title}</b>{intro.sub && <> <span>{intro.sub}</span></>}</button>}
    {flash && <div className="sh-mut-flash" key={`${beat}`} role="status" data-beat={flash.tone} data-mutation={flash.tone === 'mut' ? flash.id : undefined} data-gift={flash.tone === 'gift' || flash.tone === 'rescue' ? flash.id : undefined}>
      {flash.tone === 'ult' && <small>Ultimate</small>}{cur?.summary && <small className="sh-sum-in" data-summary={cur.summary}>{cur.summary} exchanges</small>}{flash.text}</div>}
    {cur?.summary && !flash && <div className="sh-sum" key={`s${beat}`} data-summary={cur.summary} aria-hidden="true">{cur.summary} exchanges</div>}
    {!ended && beat > 0 && beat >= decided && <div className="sh-stage-end"><button type="button" className="sh-primary sh-finish" data-finish onClick={() => setBeat(beats.length)}>Finish</button></div>}
    {ended && <div className="sh-stage-end" role="status">
      <p className="sh-verdict" data-won={won || undefined}>{verdict}</p>
      <button type="button" className="sh-primary" onClick={finish} autoFocus>Continue</button>
    </div>}
  </section>;
}
