import { Suspense, lazy, memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type Dispatch, type SetStateAction } from 'react';
import { featureOn } from '../engine/features';
// A1 trueScale (preview switch): fighters at true relative heights. Lazy, so the entry carries none of it.
const TrueMonster = lazy(() => import('./trueScaleSprite'));
const TrueCharacter = lazy(() => import('./trueScaleSprite').then(m => ({ default: m.TrueScaleCharacter })));
/** The fighter box is the container: a human adventurer stands about 70% of its width tall. */
const TRUE_BODY = { containerType: 'inline-size', ['--true-human' as string]: '70cqi' } as CSSProperties;
import type { BattleEvent, BattleResult } from '../engine/battle';
import { abbreviate } from '../engine/format';
import { classText, monsterText } from '../engine/content';
import { skillText } from '../engine/content05';
import { CLASSES, MONSTERS } from '../engine/data';
import { SKILL_IDS, type BossGate, type ClassId, type MonsterId, type SkillId, type StatusId } from '../engine/types';
import { Background, Sprite, UiIcon } from './art';
import { CharacterSprite, DirectorSprite, EffectSprite, FxSprite, MonsterSprite, StatusIcon, battleStageFile, battleStageFloor, battleStageUrl, hasDirectorArt, legacyBattleTheme, type BattleScene } from './art05';
import { fxFor } from '../engine/fx';
import { beatDelay, EFFECT_MS, groupBeats } from './beats';
import { buzz, play } from './sound';
// v0.7 directors: the seated Director renders as a crowned placeholder and names its ability.
import { directorOfUnit, isDirectorUnit } from '../engine/directors';
import { directorAbilityName } from '../engine/text07'; // v0.7 art plumbing: directors.json names
import './v07.css';
import { IncidentCard, incidentCard, incidentMs } from './BattleControls'; // v0.10 Workplace Incidents
import { announce } from './a11y/announce'; // v1.0 W5 R-087
import { isIncidentId } from '../engine/battleControls';
import { incidentLine } from '../engine/linePools'; // v1.0 W7 second pass
import { SESSION_LINES } from '../engine/lineBag';

let battleSeq = 0;
/** S2: HP through the game formatter (K, M, B, T … suffixes). */
const hpNum = (n: number) => abbreviate(n);

type BattleUnit = BattleResult['units'][number];
interface Float { key: string; unit: number; text: string; kind: 'damage' | 'crit' | 'heal' | 'miss' | 'status'; status?: StatusId }
interface Shot { key: string; from: number; to: number; skill?: SkillId; kind: 'orb' | 'arrow' | 'slash' | 'skill'; evolved?: boolean }
/** A one-shot papercraft effect (ChatGPT fx-library) played over a fighter. */
interface Impact { key: string; unit: number; fx: string; delay: number }

/**
 * Fixed fighter slots standing ON the stage floor: a front row and a slightly smaller back row per side, feet on the
 * floor band (the art's feet sit at 88% of each box), with a contact shadow. Motion is transforms only.
 */
function slot(side: 'crew' | 'enemy', index: number, count: number): { bottom: number; inset: number; back: boolean } {
  const back = count > 2 && index % 2 === 1;
  const col = count > 2 ? Math.floor(index / 2) : index;
  const step = count > 2 ? 21 : 24;
  return { back, bottom: back ? 19 : 4, inset: 1 + col * step + (back ? 11 : 0) };
}
function slotStyle(side: 'crew' | 'enemy', index: number, count: number): CSSProperties {
  const s = slot(side, index, count);
  const z = s.back ? 10 + index : 30 + index;
  // Fighters shrink a little as a side gets crowded, so five monsters still read as five.
  const width = count <= 2 ? 'clamp(96px, 30%, 136px)' : count === 3 ? 'clamp(84px, 26%, 120px)' : 'clamp(76px, 23%, 108px)';
  return side === 'crew' ? { bottom: `${s.bottom}%`, left: `${s.inset}%`, zIndex: z, width } : { bottom: `${s.bottom}%`, right: `${s.inset}%`, zIndex: z, width };
}
/** Approximate centre of a fighter's body (arena percent) for projectiles. */
function centre(side: 'crew' | 'enemy', index: number, count: number): { x: number; y: number } {
  const s = slot(side, index, count);
  return { x: side === 'crew' ? s.inset + 15 : 100 - s.inset - 15, y: 100 - s.bottom - (s.back ? 22 : 24) };
}
const STATUS_IDS: StatusId[] = ['burn', 'freeze', 'shock', 'poison', 'bleed'];
/**
 * v1.0 QA V1-04 (C10): a 0–100% bar is a full-width fill slid left inside its clipping track (the compositor animates
 * a transform; a width transition re-laid out the page every frame, and a scaleX would squash the striped fill).
 */
const barStyle = (pct: number): CSSProperties => ({ transform: `translateX(${Math.round((Math.max(0, Math.min(100, pct)) - 100) * 100) / 100}%)` });
const hpPct = (hp: number | undefined, max: number) => ((hp ?? 0) / Math.max(1, max)) * 100;

/**
 * v1.0 QA V1-04: effects (damage numbers, projectiles, impacts) remove themselves when their animation ends. Those ends
 * arrive one by one, several a beat; each used to re-render the whole battle. They are collected and removed together,
 * once per animation frame.
 */
function useFrameRemoval<T extends { key: string }>(set: Dispatch<SetStateAction<T[]>>): (key: string) => void {
  const gone = useRef(new Set<string>());
  const timer = useRef<{ id: number; raf: boolean } | null>(null);
  useEffect(() => () => { const t = timer.current; if (t) (t.raf ? cancelAnimationFrame(t.id) : window.clearTimeout(t.id)); }, []);
  return useCallback((key: string) => {
    gone.current.add(key);
    if (timer.current) return;
    const flush = () => { timer.current = null; const keys = gone.current; gone.current = new Set(); set(list => list.filter(x => !keys.has(x.key))); };
    timer.current = typeof requestAnimationFrame === 'function' ? { id: requestAnimationFrame(flush), raf: true } : { id: window.setTimeout(flush, 16), raf: false };
  }, [set]);
}
/** One stable array per unit (the same array while that unit's floats are unchanged), so an unchanged fighter skips its render. */
function useFloatsByUnit(floats: Float[], count: number): Float[][] {
  const last = useRef<Float[][]>([]);
  return useMemo(() => {
    const next = Array.from({ length: count }, (_, i) => {
      const mine = floats.filter(f => f.unit === i);
      const prev = last.current[i];
      return prev && prev.length === mine.length && prev.every((f, k) => f.key === mine[k]!.key) ? prev : mine;
    });
    last.current = next;
    return next;
  }, [floats, count]);
}
const STATUS_TEXT: Record<string, string> = { stun: 'Stunned!', stunned: 'Stunned!', frozen: 'Frozen!', weaken: 'ATK ↓', execute: 'Laid off!', shatter: 'SHATTER!', glacier: 'Glacier!', revive: 'Back up!',
  // Doc 57 Lords (20261225-claude-lords-001): the seven new Lords' auras and abilities.
  fined: 'Ticketed!', on_hold: 'On hold', clamped: 'Clamped!', suspended: 'Suspended!', transferred: 'Transferred!', rebooted: 'Rebooted!', fine_print: 'Fine Print!' };

/** `stage`: optional background URL that overrides the theme and boss stages (Item Audits use their own stages). */
export function BattleView({ battle, speed, onDone, theme = 'basement', bossGate, evolved, stage, paused = false, panel, scene }: { battle: BattleResult; speed: number; onDone: () => void; theme?: string; bossGate?: BossGate; evolved?: ReadonlySet<SkillId>; stage?: string; /** v0.10: hold on the first beat (the battle intro) */ paused?: boolean;
  /** Docs 56/57: the dungeon and room tile, so the fight shows that room's own scene variant (absent = the kit's single stage) */ scene?: BattleScene;
  /** v1.0 UX pass 2 (readiness #14): the fight panel under the arena (both sides' HP, the stance, the incident warning) */ panel?: { stance: string | null } }) {
  const beats = useMemo(() => groupBeats(battle.events), [battle]);
  const [beat, setBeat] = useState(0);
  const [floats, setFloats] = useState<Float[]>([]);
  const [shots, setShots] = useState<Shot[]>([]);
  const [impacts, setImpacts] = useState<Impact[]>([]);
  const [banner, setBanner] = useState<{ key: string; text: string } | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const [incident, setIncident] = useState<{ key: string; event: BattleEvent } | null>(null); // v0.10
  const done = useRef(false);
  const floatEnd = useFrameRemoval(setFloats), shotEnd = useFrameRemoval(setShots), impactEnd = useFrameRemoval(setImpacts); // v1.0 QA V1-04
  const unitIndex = useMemo(() => new Map(battle.units.map((u, i) => [u.id, i])), [battle]);
  const counts = useMemo(() => ({ crew: battle.units.filter(u => u.side === 'crew').length, enemy: battle.units.filter(u => u.side === 'enemy').length }), [battle]);
  const delay = beatDelay(speed);

  useEffect(() => { setBeat(0); setFloats([]); setShots([]); setImpacts([]); setBanner(null); setIncident(null); done.current = false; }, [battle]);
  useEffect(() => {
    if (paused) return; // v0.10 battle intro
    if (beat >= beats.length - 1) {
      const t = window.setTimeout(() => { if (!done.current) { done.current = true; onDone(); } }, EFFECT_MS + 250);
      return () => window.clearTimeout(t);
    }
    // v0.10: a beat where an incident fires holds a little longer, so its card can be read (scaled by speed).
    const hold = beats[beat]?.events.some(e => e.kind === 'incident' && e.phase === 'fire') ? Math.round(delay * 0.8) : 0;
    const t = window.setTimeout(() => setBeat(b => b + 1), delay + hold);
    return () => window.clearTimeout(t);
  }, [beat, beats, beats.length, delay, onDone, paused]);
  // v0.10 Workplace Incidents: the latest warning or incident of this beat shows as an event card.
  const cardMs = incidentMs(speed);
  useEffect(() => {
    const e = beats[beat]?.events.filter(x => x.kind === 'incident').at(-1);
    if (e) setIncident({ key: `inc${beat}:${e.i}`, event: e });
  }, [beat, beats]);
  useEffect(() => { if (!incident) return; const t = window.setTimeout(() => setIncident(null), cardMs); return () => window.clearTimeout(t); }, [incident, cardMs]);

  // Effects run on their own clocks (EFFECT_MS / animationend), so 4× never strobes or cuts them short.
  useEffect(() => {
    const current = beats[beat];
    if (!current) return;
    const added: Float[] = [], flying: Shot[] = [], booms: Impact[] = [];
    const boom = (unit: number, fx: string | undefined, key: string, delay = 0) => { if (fx && !booms.some(b => b.unit === unit && b.fx === fx)) booms.push({ key: `${key}:${fx}`, unit, fx, delay }); };
    const travel = Math.min(EFFECT_MS, Math.max(260, delay * 0.8));
    let chainHits = 0;
    let sound: Parameters<typeof play>[0] | null = null;
    let crit = false;
    const action = current.events[0]?.kind === 'action' ? current.events[0] : undefined;
    const actorIdx = action?.actor ? unitIndex.get(action.actor) : undefined;
    const seenSkill = new Set<string>();
    for (const e of current.events) {
      const unit = e.target ? unitIndex.get(e.target) : undefined;
      if (unit === undefined) continue;
      const key = `${beat}:${e.i}`;
      const skill = SKILL_IDS.includes(e.special as SkillId) ? (e.special as SkillId) : undefined;
      if (e.kind === 'damage' && actorIdx !== undefined && e.actor === action?.actor && unit !== actorIdx) {
        if (skill) {
          if (!seenSkill.has(`${skill}:${unit}`)) { seenSkill.add(`${skill}:${unit}`); flying.push({ key, from: actorIdx, to: unit, skill, kind: 'skill', evolved: !!evolved?.has(skill) }); }
          if (evolved?.has(skill)) boom(unit, fxFor.evolvedImpact(skill), key, travel * 0.85);
          if (skill === 'chain_lightning' && chainHits++ > 0) boom(unit, fxFor.combo('chain_jump'), key, travel * 0.85);
        }
        else if (!flying.some(f => f.to === unit && !f.skill)) {
          const attacker = battle.units[actorIdx]!;
          const ranged = attacker.side === 'enemy' ? CLASSES[attacker.kind as ClassId]?.attack === 'magic' || attacker.kind === 'ranger' : MONSTERS[attacker.kind as MonsterId]?.attack === 'magic';
          flying.push({ key, from: actorIdx, to: unit, kind: ranged ? (attacker.kind === 'ranger' ? 'arrow' : 'orb') : 'slash' });
        }
      }
      if (e.kind === 'damage') { added.push({ key, unit, text: `−${abbreviate(e.amount ?? 0)}`, kind: e.crit ? 'crit' : 'damage' }); if (e.crit) crit = true; sound = e.crit ? 'crit' : sound ?? 'hit';
        if (!['burn', 'poison', 'bleed'].includes(e.special ?? '')) boom(unit, fxFor.generic(e.crit ? 'crit_burst' : 'hit_spark'), key, e.actor === action?.actor && unit !== actorIdx ? travel * 0.8 : 0); }
      else if (e.kind === 'heal') { added.push({ key, unit, text: `+${abbreviate(e.amount ?? 0)}`, kind: 'heal' }); sound = sound ?? 'heal'; boom(unit, fxFor.generic('heal_sparkle'), key); }
      else if (e.kind === 'shield') boom(unit, fxFor.generic('shield_bubble'), key);
      else if (e.kind === 'miss') { added.push({ key, unit, text: 'Dodged!', kind: 'miss' }); sound = sound ?? 'miss'; boom(unit, fxFor.generic('dodge_whoosh'), key); }
      else if (e.kind === 'status' && e.special && e.special !== 'haste_party') {
        const status = STATUS_IDS.includes(e.special as StatusId) ? (e.special as StatusId) : undefined;
        added.push({ key, unit, text: status ? '' : STATUS_TEXT[e.special] ?? '', kind: 'status', status });
        boom(unit, status ? fxFor.statusLoop(status) : e.special === 'weaken' ? fxFor.statusLoop('weaken') : e.special === 'shatter' ? fxFor.combo('shatter') : e.special === 'frozen' ? fxFor.statusLoop('freeze') : undefined, key);
      } else if (e.kind === 'ko') { sound = 'ko'; boom(unit, fxFor.generic('ko_puff'), key, 120); }
    }
    if (sound) { play(sound); if (sound === 'crit' || sound === 'ko') buzz(sound === 'ko' ? 25 : 14); }
    if (crit || (actorIdx !== undefined && battle.units[actorIdx]!.kind === 'ogre_bouncer' && current.events.some(e => e.kind === 'damage'))) setShake(`s${beat}`);
    const special = action?.special;
    if (special && actorIdx !== undefined) setBanner({ key: `b${beat}`, text: specialName(battle, actorIdx, special) });
    if (added.length) setFloats(f => [...f, ...added.filter(a => a.text || a.status)]);
    if (flying.length) setShots(s => [...s, ...flying]);
    if (booms.length) setImpacts(list => [...list, ...booms].slice(-24));
  }, [beat, beats, unitIndex, battle]);
  useEffect(() => { if (!banner) return; const t = window.setTimeout(() => setBanner(null), EFFECT_MS + 150); return () => window.clearTimeout(t); }, [banner]);
  useEffect(() => { if (!shake) return; const t = window.setTimeout(() => setShake(null), 360); return () => window.clearTimeout(t); }, [shake]);

  const current = beats[beat];
  const hp = current?.events.at(-1)?.hp ?? battle.events[0]!.hp;
  const actor = current?.events[0]?.kind === 'action' ? current.events[0].actor : undefined;
  const hitTargets = new Set(current?.events.filter(e => e.kind === 'damage' && (e.amount ?? 0) > 0).map(e => e.target));
  const critTargets = new Set(current?.events.filter(e => e.kind === 'damage' && e.crit).map(e => e.target));
  const healTargets = new Set(current?.events.filter(e => e.kind === 'heal').map(e => e.target));
  // v1.0 W7 second pass: an incident's caption is the next line of its rotation, one per battle event (same on re-render).
  const battleKey = useMemo(() => `b${++battleSeq}`, [battle]);
  const fired = current?.events.find(e => e.kind === 'incident' && e.phase === 'fire');
  const caption = (fired && isIncidentId(fired.incident) ? incidentLine(SESSION_LINES, fired.incident, `${battleKey}:${fired.i}`) : fired?.text) ?? current?.events.find(e => e.kind === 'damage' || e.kind === 'heal' || e.kind === 'ko' || e.kind === 'status')?.text ?? current?.events[0]?.text ?? '';
  useEffect(() => { announce(caption, { priority: 0 }); }, [caption]); // v1.0 W5 R-087: hits, rate-limited (the fight's result is read from the raid log)
  // Art wire: `theme` is the dungeon's art kit (a theme or a division): its biome-library battle / boss stage, else the
  // neutral boss stage at a gate, else the legacy room backdrop. The floor band rides along as data for grounding checks.
  const bossBg = stage ?? battleStageUrl(theme, bossGate, scene);
  const floor = stage ? null : battleStageFloor(theme, bossGate, scene);
  const motion = { ['--beat' as string]: `${delay}ms`, ['--fx' as string]: `${EFFECT_MS}ms` } as CSSProperties;
  const floatsByUnit = useFloatsByUnit(floats, battle.units.length);

  return <section className="v4-battle" aria-label="Auto battle">
    <div className={`v4-arena v5-arena ${shake ? 'v5-shake' : ''}`} data-speed={speed} style={motion}>
      {bossBg ? <img className="v4-bg-img" src={bossBg} alt="" aria-hidden="true" draggable={false} data-floor-top={floor?.floorTop} data-stage={stage ? undefined : battleStageFile(theme, bossGate, scene)} style={floor ? { objectPosition: '50% 100%' } : undefined} />
        : <Background id={`battle_${legacyBattleTheme(theme)}`} />}
      {battle.units.map((u, i) => {
        const hit = hitTargets.has(u.id), healed = healTargets.has(u.id), acting = actor === u.id;
        return <Fighter key={u.id} u={u} i={i} count={counts[u.side]} hp={hp[i] ?? 0} acting={acting} hit={hit} crit={critTargets.has(u.id)} healed={healed}
          beatKey={acting || hit || healed ? `b${beat}` : 'idle'} floats={floatsByUnit[i]!} onFloatEnd={floatEnd} />;
      })}
      {shots.map(s => {
        const a = battle.units[s.from]!, b = battle.units[s.to]!;
        const p0 = centre(a.side, a.slot, counts[a.side]), p1 = centre(b.side, b.slot, counts[b.side]);
        // v1.0 QA V1-04: arena percentages as plain numbers; the shot flies by transform in container units (cqw, cqh).
        const style = { ['--x0' as string]: `${p0.x}`, ['--y0' as string]: `${p0.y}`, ['--x1' as string]: `${p1.x}`, ['--y1' as string]: `${p1.y}`,
          ['--flip' as string]: a.side === 'enemy' ? '-1' : '1', animationDuration: `${Math.min(EFFECT_MS, Math.max(260, delay * 0.8))}ms` } as CSSProperties;
        return <span key={s.key} className={`v5-shot v5-shot-${s.kind}`} data-from={a.kind} style={style} aria-hidden="true" onAnimationEnd={e => { if (e.target === e.currentTarget) shotEnd(s.key); }}>
          {s.skill ? (s.evolved && fxFor.evolvedProjectile(s.skill) ? <FxSprite id={fxFor.evolvedProjectile(s.skill)!} flip={a.side === 'enemy'} /> : <EffectSprite skill={s.skill} />) : <i />}
        </span>;
      })}
      {impacts.map(f => {
        const u = battle.units[f.unit]!;
        const p = centre(u.side, u.slot, counts[u.side]);
        return <span key={f.key} className="v5-impact" style={{ left: `${p.x}%`, top: `${p.y}%`, animationDuration: `${EFFECT_MS}ms`, animationDelay: `${Math.round(f.delay)}ms` }}
          onAnimationEnd={e => { if (e.target === e.currentTarget) impactEnd(f.key); }}>
          <FxSprite id={f.fx} play="once" durationMs={Math.min(420, EFFECT_MS)} style={{ animationDelay: `${Math.round(f.delay)}ms` }} />
        </span>;
      })}
      {incident && <IncidentCard key={incident.key} event={incident.event} ms={cardMs} />}{/* v0.10 */}
      {banner && <div key={banner.key} className="v4-special-banner" style={{ animationDuration: `${EFFECT_MS + 150}ms` }}>{banner.text}</div>}
    </div>
    <p className="v4-battle-caption">{caption}</p>
    <div className="v4-battle-progress"><i style={barStyle((beat / Math.max(1, beats.length - 1)) * 100)} /></div>
    {panel && <FightPanel battle={battle} hp={hp} beats={beats} beat={beat} stance={panel.stance} />}
  </section>;
}

/**
 * One fighter on the stage. v1.0 QA V1-04 (C10): memoised, so a beat re-renders only the fighters it touches (the
 * actor, the targets, an HP change, a float that ends), not every sprite on the stage.
 */
const Fighter = memo(function Fighter({ u, i, count, hp, acting, hit, crit, healed, beatKey, floats, onFloatEnd }: {
  u: BattleUnit; i: number; count: number; hp: number; acting: boolean; hit: boolean; crit: boolean; healed: boolean; beatKey: string; floats: Float[]; onFloatEnd: (key: string) => void;
}) {
  const alive = hp > 0;
  const trueScale = featureOn('trueScale'); // A1 (preview)
  const lord = u.side === 'crew' ? directorOfUnit(u.id) : null; // v0.7 directors: their own art once it exists
  const ranged = u.side === 'enemy' ? CLASSES[u.kind as ClassId]?.attack === 'magic' || u.kind === 'ranger' : MONSTERS[u.kind as MonsterId]?.attack === 'magic';
  const classes = ['v4-fighter', `v4-${u.side}`, slot(u.side, u.slot, count).back ? 'v5-back' : 'v5-front', u.boss ? 'v4-boss' : '', isDirectorUnit(u.id) ? 'v7-director' : '', !alive ? 'v4-ko v5-ko' : '', acting ? (ranged ? 'v5-cast' : 'v5-lunge') : '',
    hit ? (crit ? 'v5-hit v5-crit-hit' : 'v5-hit') : '', healed ? 'v5-healed' : ''].filter(Boolean).join(' ');
  return <div data-fighter={u.id} data-kind={u.kind} className={classes} style={{ ...slotStyle(u.side, u.slot, count), ['--idle-delay' as string]: `${(i * 173) % 900}ms` }}>
    <div key={beatKey} className="v4-fighter-body" style={trueScale ? TRUE_BODY : undefined}>
      {isDirectorUnit(u.id) && !(lord && hasDirectorArt(lord)) && <span className="v7-crown" aria-hidden="true" />}
      <div className="v5-breathe">
        {u.side === 'enemy' && u.look
          ? (() => { const props = { look: u.look, classId: (CLASSES[u.kind as ClassId] ? u.kind : 'knight') as ClassId, pose: acting && alive ? 'action' as const : 'idle' as const };
            return trueScale ? <Suspense fallback={<CharacterSprite {...props} />}><TrueCharacter {...props} /></Suspense> : <CharacterSprite {...props} />; })()
          : lord ? <DirectorSprite theme={lord} crown={false} pose={acting && alive ? 'action' : 'idle'} />
          : u.side === 'crew' ? (() => { const props = { look: u.look, type: u.kind as MonsterId, pose: acting && alive ? 'action' as const : 'idle' as const };
            return trueScale ? <Suspense fallback={<MonsterSprite {...props} />}><TrueMonster {...props} /></Suspense> : <MonsterSprite {...props} />; })()
          : <Sprite kind="adventurer" id={u.kind} />}
      </div>
      {healed && <span className="v5-heal-sparkles" aria-hidden="true"><i /><i /><i /></span>}
      {!alive && u.side === 'enemy' && <span className="v5-soul" aria-label={`${u.name}'s soul, collected`}><UiIcon name="soul" /></span>}
    </div>
    {/* A1 / the lead: the plate (bar, name, HP) is one box: laid out as before under the feet (display: contents), and over
        the head on a back-row fighter, where the front row can't cover it (raidHud.css). */}
    <div className="s2-plate">
    <div className="v4-hpbar" role="img" aria-label={`${u.name} HP: ${Math.max(0, Math.round(hp))} of ${u.maxHp}`}><i style={barStyle(hpPct(hp, u.maxHp))} /></div>
    <span className="v4-fighter-name" title={u.name}>{fighterLabel(u.name)}</span>
    {/* S2 (doc 69 step 2, lane 1 C8): every unit carries its HP as a number. A1 / the lead: the HP left only ("62.6K"; the bar
        shows the share and its label reads both; the fight panel keeps each side's "left / total"), so plates never run
        together: four heroes at true scale, or two huge monsters at 360 px ("1.9M / 1.9M874.3K / 874.3K"). */}
    <span className="s2-hp-n" aria-hidden="true">{hpNum(Math.max(0, Math.round(hp)))}</span>
    </div>
    {floats.map(f => <span key={f.key} className={`v4-float v4-float-${f.kind}`} style={{ animationDuration: `${EFFECT_MS}ms` }}
      onAnimationEnd={() => onFloatEnd(f.key)}>{f.status ? <StatusIcon status={f.status} /> : f.text}</span>)}
  </div>;
});

function specialName(battle: BattleResult, actorIdx: number, special: string): string {
  if (SKILL_IDS.includes(special as SkillId)) return skillText(special as SkillId).name;
  const u = battle.units[actorIdx]!;
  const lord = directorOfUnit(u.id); // v0.7 directors
  if (lord) return directorAbilityName(lord);
  if (u.side === 'crew' && MONSTERS[u.kind as MonsterId]) return monsterText(u.kind as MonsterId).specialName;
  if (CLASSES[u.kind as ClassId]) return classText(u.kind as ClassId).specialName;
  return 'Special!';
}
export type { BattleEvent };

/** v0.8 WP-10 bug sweep: long hero names overlapped in battle; the label shows the first name (full name on hover). */
export const fighterLabel = (name: string) => (name.length > 11 ? name.split(/\s+/)[0]!.slice(0, 11) : name);

/**
 * v1.0 UX pass 2 (readiness #14, PRIYA-11): the fight's key information in the lower third, which used to be empty:
 * both sides' total HP as two bars (the momentum), the stance this post fights in, and the Workplace Incident warned for
 * the next turn (or the one that just fired). Read from the same beats the arena plays; nothing new is simulated.
 */
export function FightPanel({ battle, hp, beats, beat, stance }: { battle: BattleResult; hp: readonly number[]; beats: ReturnType<typeof groupBeats>; beat: number; stance: string | null }) {
  const sum = (s: 'crew' | 'enemy') => {
    let now = 0, max = 0;
    battle.units.forEach((u, i) => { if (u.side === s) { now += Math.max(0, hp[i] ?? 0); max += Math.max(1, u.maxHp); } });
    return { now: Math.round(now), max, pct: Math.max(0, Math.min(100, Math.round((now / Math.max(1, max)) * 100))) };
  };
  const crewHp = sum('crew'), partyHp = sum('enemy');
  const crew = crewHp.pct, party = partyHp.pct;
  // The last incident event so far: a warning still pending, or the incident that fired (until two beats later).
  let warn: BattleEvent | null = null, fired: { e: BattleEvent; at: number } | null = null;
  for (let b = 0; b <= beat && b < beats.length; b++) for (const e of beats[b]!.events) {
    if (e.kind !== 'incident') continue;
    if (e.phase === 'warn') { warn = e; fired = null; } else { warn = null; fired = { e, at: b }; }
  }
  const card = warn ? incidentCard(warn) : fired && beat - fired.at <= 2 ? incidentCard(fired.e) : null;
  const lead = crew === party ? 'Dead even' : crew > party ? 'Your crew leads' : 'The party leads';
  return <div className="ux2-fight" data-fight-panel data-coach="battle.teams">
    <div className="ux2-fight-bars">
      <div className="ux2-fight-side" data-side="crew" data-intro="battle"><span className="ux2-fight-label"><b>Your crew</b><small data-hp-n>{hpNum(crewHp.now)} / {hpNum(crewHp.max)} HP</small></span>
        <div className="ux2-fight-bar" role="img" aria-label={`Your crew: ${crew}% HP left`}><i style={barStyle(crew)} /></div></div>
      <div className="ux2-fight-side" data-side="party"><span className="ux2-fight-label"><b>The party</b><small data-hp-n>{hpNum(partyHp.now)} / {hpNum(partyHp.max)} HP</small></span>
        <div className="ux2-fight-bar" role="img" aria-label={`The party: ${party}% HP left`}><i style={barStyle(party)} /></div></div>
    </div>
    <p className="ux2-fight-lead" data-lead={crew > party ? 'crew' : crew < party ? 'party' : 'even'}>{lead}</p>
    <div className="ux2-fight-row">
      {stance && <span className="ux2-fight-chip" data-fight-stance><small>Stance</small><b>{stance}</b></span>}
      <span className={`ux2-fight-chip ux2-fight-incident ${card ? `is-${warn ? 'warn' : 'fired'}` : ''}`} data-fight-incident={card ? (warn ? 'warn' : 'fired') : 'none'}>
        <small>{warn ? 'Next turn' : card ? 'Incident' : 'Incidents'}</small>
        <b>{card ? card.headline : 'None warned'}</b>
        {card && <span className="ux2-fight-why">{card.why}</span>}
      </span>
    </div>
  </div>;
}
