// v1 Competitor Analysis (docs/54 §5): a fight played in the scene, from the hero's side. The fight itself is the real
// battle engine's BattleResult (siteVisit.ts `dayBattle`); this only plays its events back, beat by beat, with the
// BattleView pieces: the same beat grouping (beats.ts), sprites, effect art, fx sheets and status icons. Speed changes
// the gap between beats, never how long a number stays readable. Reduced motion keeps the numbers and HP and drops
// lunges, flights and fx.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { BattleEvent, BattleResult } from '../../engine/battle';
import type { Agent, FoeSpec } from '../../engine/siteVisit';
import { PACE } from '../../engine/siteVisitData';
import { abbreviate } from '../../engine/format';
import { monsterText } from '../../engine/content';
import { skillText, themeText } from '../../engine/content05';
import { fxFor } from '../../engine/fx';
import { SKILL_IDS, SV_SKILL_IDS, type BattleSkillId, type SkillId, type StatusId } from '../../engine/types';
import { MERGERS } from '../../engine/siteVisitData';
import { cardName } from '../../engine/siteVisitText';
import { STAND_INS } from './standIns';
import { groupBeats } from '../beats';
import { EffectSprite, FxSprite, StatusIcon } from '../art05';
import { pickMonsterLook } from '../../engine/monsterLooks';
import type { MonsterId } from '../../engine/types';
import { play } from '../sound';
import { SceneAgent, SceneFoe, SceneMonster } from './visitArt';
import { featureOn } from '../../engine/features';

const STATUS_IDS: readonly StatusId[] = ['burn', 'freeze', 'shock', 'poison', 'bleed'];
const STATUS_WORD: Record<string, string> = { stun: 'STUNNED', stunned: 'STUNNED', frozen: 'FROZEN', weaken: 'ATK DOWN', execute: 'LET GO', shatter: 'SHATTER', glacier: 'GLACIER', revive: 'BACK UP',
  marked: 'AUDITED', hold_music: 'ON HOLD' }; // v2 P7
/** v2 P7: every skill the engine can fire on a Site Visit (the main game's eight and the mode's four). */
const ALL_SKILLS: readonly BattleSkillId[] = [...SKILL_IDS, ...SV_SKILL_IDS];
/** The art a skill's projectile borrows (the four new actives use a stand-in until AV-5 lands, standIns.ts). */
const skillArt = (id: BattleSkillId): SkillId => (SKILL_IDS as readonly string[]).includes(id) ? id as SkillId : STAND_INS.cards[`card_${id}`]?.effect ?? 'paper_cut';
/** The damage label: the Merger's own name when the build merged this skill (docs/58 §6.3), else the skill's. */
export function skillLabel(id: BattleSkillId, owned?: Record<string, number>): string {
  const m = owned ? MERGERS.find(k => k.merger!.active === id && owned[k.id]) : undefined;
  if (m) return cardName(m.id).toUpperCase();
  if ((SKILL_IDS as readonly string[]).includes(id)) return skillText(id as SkillId).name.toUpperCase();
  return cardName(id, owned?.[id] ?? 0).toUpperCase();
}
export const beatMs = (speed: number) => Math.max(PACE.minBeatMs, Math.round(PACE.beatMs / Math.max(1, speed)));

/** Where each fighter stands: the contractor on the left; one to three foes on the right (a back row when crowded). */
export function foeSlot(i: number, count: number, big: boolean): { right: number; back: boolean; size: 'big' | 'normal' | 'small' } {
  if (count === 1) return { right: big ? 14 : 30, back: false, size: big ? 'big' : 'normal' };
  if (i === 0) return { right: count === 2 ? (big ? 34 : 70) : 112, back: false, size: big ? 'big' : 'normal' };
  return { right: count === 2 ? 14 : i === 1 ? 96 : 6, back: true, size: 'small' };
}
const SIZE = { big: 176, normal: 132, small: 100 } as const;
const HERO_LEFT = 34;

interface Float { key: string; unit: number; text: string; label?: string; cls: string; status?: StatusId }
interface Shot { key: string; unit: number; skill: SkillId; dx: number }
interface Boom { key: string; unit: number; fx: string }

/** A name tag that fits over a fighter: the full name, or its first two words. */
export const tagLabel = (name: string) => (name.length > 18 ? name.split(/\s+/).slice(0, 2).join(' ') : name);
export function foeName(f: FoeSpec): string {
  if (f.lord) return themeText(f.lord).lordName;
  return f.name ?? monsterText(f.type).name;
}
/**
 * A foe's bar on the screen, as a share of its whole HP (docs/58 §8.3): a CEO's phase-1 fight is the top half of its
 * bar, so 0 HP in phase 1 shows as half a bar, and phase 2 starts there.
 */
export function barOf(f: FoeSpec | undefined, hp: number, maxHp: number): { shown: number; full: number } {
  if (!f?.share || f.share >= 1) return { shown: hp, full: maxHp };
  const full = maxHp / f.share;
  return { shown: hp + full * (f.under ?? 0), full };
}

export function SideScrollBattle({ battle, foes, agent, speed, reduced, width, onDone, onHeroHp, owned }: {
  battle: BattleResult; foes: readonly FoeSpec[]; agent: Agent; speed: number; reduced: boolean; width: number;
  /** v2 P7: the build the fight was played with (a Merger labels its own hits). */ owned?: Record<string, number>;
  onDone: () => void; onHeroHp?: (hp: number) => void;
}) {
  // v2 P8: with a Chaperone the engine plays on after the agent falls (the Chaperone cannot); the screen stops there.
  const beats = useMemo(() => { const ko = battle.events.findIndex(e => e.kind === 'ko' && e.target === 'c'); return groupBeats(ko >= 0 ? battle.events.slice(0, ko + 1) : battle.events); }, [battle]);
  const [beat, setBeat] = useState(-1);
  const [floats, setFloats] = useState<Float[]>([]);
  const [shots, setShots] = useState<Shot[]>([]);
  const [booms, setBooms] = useState<Boom[]>([]);
  const done = useRef(false);
  const doneRef = useRef(onDone); doneRef.current = onDone;
  const hpRef = useRef(onHeroHp); hpRef.current = onHeroHp;
  const delay = beatMs(speed);
  const index = useMemo(() => new Map(battle.units.map((u, i) => [u.id, i])), [battle]);
  const enemies = battle.units.map((u, i) => ({ u, i })).filter(x => x.u.side === 'enemy');
  const centreX = (unit: number): number => {
    const u = battle.units[unit]!;
    if (u.side === 'crew') return HERO_LEFT + SIZE.normal / 2;
    const k = enemies.findIndex(e => e.i === unit), f = foes[k];
    const s = foeSlot(k, enemies.length, !!f?.boss);
    return width - s.right - SIZE[s.size] / 2;
  };

  // The entrance, then one beat per `delay`, then a short hold so the last number can be read.
  useEffect(() => {
    if (beat === -1) { const t = window.setTimeout(() => setBeat(0), Math.round(PACE.entranceMs / Math.max(1, speed))); return () => window.clearTimeout(t); }
    if (beat >= beats.length - 1) {
      const t = window.setTimeout(() => { if (!done.current) { done.current = true; doneRef.current(); } }, Math.max(450, Math.round(900 / Math.max(1, speed))));
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setBeat(b => b + 1), delay);
    return () => window.clearTimeout(t);
  }, [beat, beats.length, delay, speed]);

  // Each beat: numbers, skill flights and impact fx for its events, and one sound.
  useEffect(() => {
    const cur = beats[beat];
    if (!cur) return;
    const add: Float[] = [], fly: Shot[] = [], hit: Boom[] = [];
    const action = cur.events[0]?.kind === 'action' ? cur.events[0] : undefined;
    let sound: Parameters<typeof play>[0] | null = null;
    const labelled = new Set<string>();
    cur.events.forEach((e: BattleEvent) => {
      const unit = e.target ? index.get(e.target) : undefined;
      if (unit === undefined) return;
      const key = `${beat}:${e.i}`;
      const skill = ALL_SKILLS.includes(e.special as BattleSkillId) ? e.special as BattleSkillId : undefined;
      if (e.kind === 'damage') {
        const first = skill && !labelled.has(skill);
        if (skill) labelled.add(skill);
        const dot = ['burn', 'poison', 'bleed'].includes(e.special ?? '');
        add.push({ key, unit, text: abbreviate(e.amount ?? 0), cls: e.crit ? 'sv-crit' : skill || dot ? 'sv-skill' : '', label: e.crit ? 'CRIT' : first ? skillLabel(skill!, owned) : dot ? e.special!.toUpperCase() : undefined });
        if (skill && action?.actor === 'c' && !fly.some(s => s.unit === unit && s.skill === skillArt(skill))) fly.push({ key, unit, skill: skillArt(skill), dx: centreX(unit) - centreX(0) });
        if (!dot) { const fx = fxFor.generic(e.crit ? 'crit_burst' : 'hit_spark'); if (fx && !hit.some(b => b.unit === unit)) hit.push({ key: `${key}:hit`, unit, fx }); }
        sound = e.crit ? 'crit' : sound ?? 'hit';
      } else if (e.kind === 'heal') { add.push({ key, unit, text: `+${abbreviate(e.amount ?? 0)}`, cls: 'sv-heal' }); sound = sound ?? 'heal'; }
      else if (e.kind === 'miss') { add.push({ key, unit, text: 'DODGED', cls: 'sv-miss' }); sound = sound ?? 'miss'; }
      else if (e.kind === 'shield') { const fx = fxFor.generic('shield_bubble'); if (fx) hit.push({ key: `${key}:sh`, unit, fx }); }
      else if (e.kind === 'status' && e.special && e.special !== 'haste_party') {
        const status = STATUS_IDS.includes(e.special as StatusId) ? e.special as StatusId : undefined;
        add.push({ key, unit, text: status ? '' : STATUS_WORD[e.special] ?? '', cls: 'sv-skill', status });
      } else if (e.kind === 'ko') { sound = 'ko'; const fx = fxFor.generic('ko_puff'); if (fx) hit.push({ key: `${key}:ko`, unit, fx }); }
    });
    if (sound) play(sound);
    if (add.length) setFloats(list => [...list, ...add.filter(f => f.text || f.status)].slice(-16));
    if (fly.length && !reduced) setShots(list => [...list, ...fly].slice(-6));
    if (hit.length && !reduced) setBooms(list => [...list, ...hit].slice(-10));
  }, [beat]); // eslint-disable-line react-hooks/exhaustive-deps

  const cur = beat >= 0 ? beats[beat] : undefined;
  const hp = cur?.events.at(-1)?.hp ?? battle.events[0]!.hp;
  useEffect(() => { hpRef.current?.(hp[0] ?? 0); }, [hp]);
  const actor = cur?.events[0]?.kind === 'action' ? cur.events[0].actor : undefined;
  const hurt = new Set(cur?.events.filter(e => e.kind === 'damage' && (e.amount ?? 0) > 0).map(e => e.target));
  const t = { ['--sv-fly' as string]: `${Math.min(420, Math.max(200, delay * 0.8))}ms` } as CSSProperties;
  const floatsOf = (unit: number) => floats.filter(f => f.unit === unit).map((f, k) =>
    <span key={f.key} className={`sv-num ${f.cls}`} style={{ left: `${30 + ((k * 23) % 50)}%`, top: `${8 + ((k * 17) % 30)}%` }} aria-hidden="true"
      onAnimationEnd={() => setFloats(list => list.filter(x => x.key !== f.key))}>
      {f.status ? <StatusIcon status={f.status} className="sv-status" /> : f.text}{f.label && <small>{f.label}</small>}
    </span>);
  const boomsOf = (unit: number) => booms.filter(b => b.unit === unit).map(b =>
    <span key={b.key} className="sv-fx" style={{ left: 'calc(50% - 48px)', top: '20%' }} onAnimationEnd={e => { if (e.target === e.currentTarget) setBooms(list => list.filter(x => x.key !== b.key)); }}>
      <FxSprite id={b.fx} play="once" durationMs={420} />
    </span>);
  const shotsOf = (unit: number) => shots.filter(s => s.unit === unit).map(s =>
    <span key={s.key} className="sv-proj" style={{ ...t, left: `calc(50% - 32px - ${Math.round(s.dx)}px)`, top: '32%', ['--sv-dx' as string]: `${Math.round(s.dx)}px` } as CSSProperties}
      onAnimationEnd={() => setShots(list => list.filter(x => x.key !== s.key))} aria-hidden="true"><EffectSprite skill={s.skill} /></span>);

  const heroUnit = battle.units[0]!;
  const chap = battle.units.find(u => u.id === 'k'); // v2 P8: the Chaperone, behind the agent
  const heroAlive = (hp[0] ?? 0) > 0;
  return <div className="sv-battle" data-battle-beats={beats.length} data-beat={beat} aria-hidden="true">
    <div className={`sv-actor sv-flip ${actor === heroUnit.id ? (reduced ? '' : 'sv-lunge-r') : ''} ${hurt.has(heroUnit.id) ? 'sv-hurt' : ''} ${heroAlive ? '' : 'sv-ko'}`} style={{ left: HERO_LEFT }} data-unit="hero">
      <div className="sv-shadow" />
      <div className="sv-spr"><SceneAgent look={agent.look} cls={agent.cls} pose={actor === heroUnit.id ? 'action' : 'idle'} /></div>
      <div className="sv-hpb"><i style={{ width: `${Math.max(0, Math.min(100, ((hp[0] ?? 0) / heroUnit.maxHp) * 100))}%` }} /><b>{abbreviate(Math.max(0, hp[0] ?? 0))}</b></div>
      {floatsOf(0)}{boomsOf(0)}
    </div>
    {chap && <div className={`sv-actor sv-flip sv-chap ${actor === chap.id && !reduced ? 'sv-lunge-r' : ''}`} style={{ left: 4 }} data-unit="chaperone">
      <div className="sv-spr"><SceneMonster look={pickMonsterLook(chap.kind as MonsterId, `sv-chap:${chap.kind}`)} type={chap.kind as MonsterId} pose={actor === chap.id ? 'action' : 'idle'} /><i className="sv-moustache" /></div>
    </div>}
    {enemies.map(({ u, i }, k) => {
      const f = foes[k];
      if (!f) return null;
      const s = foeSlot(k, enemies.length, !!f.boss);
      // A CEO's phase-1 bar emptying is the phase change: it stays on its feet for the phase card.
      const slice = !!f.under;
      const alive = (hp[i] ?? 0) > 0 || slice;
      const bar = barOf(f, Math.max(0, hp[i] ?? 0), u.maxHp);
      const acting = actor === u.id;
      const style: CSSProperties = { right: s.right, zIndex: 5 - k, ...(beat === -1 ? {} : { transition: reduced ? 'none' : undefined }) };
      return <div key={u.id} data-unit={`foe${k}`} data-role={f.role} style={style}
        className={`sv-actor sv-foe sv-flip ${s.back ? 'sv-back' : ''} ${featureOn('trueScale') ? '' : `sv-${s.size === 'normal' ? 'mid' : s.size}`} ${beat === -1 && !reduced ? 'sv-enter' : ''} ${acting && !reduced ? 'sv-lunge-l' : ''} ${hurt.has(u.id) ? 'sv-hurt' : ''} ${alive ? '' : 'sv-ko'}`}>
        <div className="sv-shadow" />
        <div className="sv-spr"><SceneFoe foe={f} index={k} pose={acting && alive ? 'action' : 'idle'} /></div>
        <span className="sv-name">{tagLabel(foeName(f))}</span>
        <div className="sv-hpb" data-phase-bar={f.share ? '' : undefined}><i style={{ width: `${Math.max(0, Math.min(100, (bar.shown / bar.full) * 100))}%` }} /><b>{abbreviate(Math.round(bar.shown))}</b></div>
        {floatsOf(i)}{boomsOf(i)}{shotsOf(i)}
      </div>;
    })}
  </div>;
}
