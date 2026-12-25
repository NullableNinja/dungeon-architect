// v1 Competitor Analysis (docs/54 §5): the Site Visit screen, a full-screen mode opened from HQ › Company. The look is
// the approved prototype's (docs/proposals/adventurer-mode/index.html): the day track, a slim stat strip, the walk
// scene on our stage art, the d20 reveal, the fights in the scene, the field notes, the build row and the controls
// (Auto, 1×/2×/4×, Next day). The engine (siteVisit.ts) decides everything; this only paces it. A day is committed the
// moment it resolves, so closing the screen mid-fight skips nothing and re-rolls nothing.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import '@fontsource/anton/latin-400.css';
import type { CompanyState } from '../../engine/company';
import {
  VISIT, agentStats, applicants, buyShop, chooseMystery, chooseOffer, clockOut, dayBattle, deptAt, deptBonus, faceKind, fileReport, fixedKind,
  maxHpOf, nextDay, nextWall, nudgeOptions, reportOf, rerollOffer, resolveDay, rollDay, startBlock, startVisit, xpNeed,
  type DayKind, type SiteVisitState,
} from '../../engine/siteVisit';
import { PACE, visitCard } from '../../engine/siteVisitData';
import { DEPT_NAME, ELITE_QUOTES, KIND_NAME, KIND_SHORT, LORD_QUOTES, RIVAL, cardName, eliteTitle } from '../../engine/siteVisitText';
import { abbreviate } from '../../engine/format';
import { themeText } from '../../engine/content05';
import { uiKitUrl } from '../art';
import { directorPortraitUrl } from '../art05';
import { useDialogFocus } from '../focus';
import { useBack } from '../nav';
import { prefersReducedMotion } from '../juice/motion';
import { announce } from '../a11y/announce';
import { play } from '../sound';
import type { Act } from '../act';
import { SideScrollBattle, foeName } from './SideScrollBattle';
import { ApplicantsSheet, EventSheet, FieldReportSheet, MenuSheet, MysterySheet, PickSheet, ShopSheet } from './VisitSheets';
import { AgentSprite, CardArt, DAY_W, DayIcon, FoeSprite, ROOM_W, linedUrl, roomUrl, tapeUrl } from './visitArt';
import './siteVisit.css';

/** The screen's own pacing state around the engine's stage (see `useDirector`). */
export type Phase = 'ready' | 'walk' | 'rolling' | 'landed' | 'intro' | 'play' | 'after' | 'sheet';
const PREFS_KEY = 'dungeon-architect:site-visit:prefs';
interface Prefs { auto: boolean; speed: 1 | 2 | 4 }
function loadPrefs(): Prefs {
  try { const p = JSON.parse(window.localStorage.getItem(PREFS_KEY) ?? 'null') as Partial<Prefs> | null; return { auto: p?.auto !== false, speed: p?.speed === 2 || p?.speed === 4 ? p.speed : 1 }; } catch { return { auto: true, speed: 1 }; }
}
export const initialPhase = (v: SiteVisitState | undefined): Phase => (!v || v.stage === 'morning' ? 'ready' : v.stage === 'roll' ? 'landed' : 'sheet');

export function SiteVisitScreen({ company, act, onClose }: { company: CompanyState; act: Act; onClose: () => void }) {
  const v = company.siteVisit;
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs);
  const [reduced, setReduced] = useState(prefersReducedMotion);
  const [phase, setPhase] = useState<Phase>(() => initialPhase(v));
  const [menu, setMenu] = useState(false);
  const [heroHp, setHeroHp] = useState<number | null>(null);
  const [filed, setFiled] = useState(false);
  const [width, setWidth] = useState(390);
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLElement>(null);
  const { auto, speed } = prefs;
  useDialogFocus(true, box);
  useBack(true, onClose);
  useBack(menu, () => setMenu(false));
  useEffect(() => { try { window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* private mode */ } }, [prefs]);
  useLayoutEffect(() => {
    const measure = () => setWidth(scene.current?.clientWidth || 390);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const s = (ms: number) => Math.round(ms / speed);

  // ---------------------------------------------------------------- the director: one transition per effect run
  const resolve = (nudge: -1 | 0 | 1) => {
    act(c => resolveDay(c, nudge), nudge ? 'stamp' : undefined);
    const after = v ? resolvedKind(v, nudge) : undefined;
    setHeroHp(null);
    setPhase(after === 'elite' || after === 'boss' || after === 'ambush' ? 'intro' : 'play');
  };
  const walkOn = () => { if (!v) return; if (v.stage === 'dusk') act(nextDay); setPhase('walk'); play('page_turn'); };
  useEffect(() => {
    if (!v || menu) return;
    let t: number | undefined;
    const after = (ms: number, fn: () => void) => { t = window.setTimeout(fn, Math.max(0, ms)); };
    const stage = v.stage;
    if (stage === 'morning') {
      if (phase === 'ready') { if (auto) after(v.day === 1 ? 400 : s(250), () => setPhase('walk')); }
      else if (phase === 'walk') after(v.day === 1 ? 0 : s(reduced ? 300 : PACE.walkMs), () => {
        if (fixedKind(v.day)) { act(c => resolveDay(rollDay(c), 0)); const k = fixedKind(v.day); setPhase(k === 'elite' || k === 'boss' ? 'intro' : 'play'); }
        else { act(rollDay); play('dice_shake'); setPhase('rolling'); }
      });
      else setPhase('ready');
    } else if (stage === 'roll') {
      if (phase === 'rolling') after(s(reduced ? 200 : PACE.rollMs), () => { play('dice_land'); setPhase('landed'); });
      else if (phase === 'landed') { if (v.face === undefined) resolve(0); else if (auto || v.redTape < 1) after(s(PACE.landMs), () => resolve(0)); }
      else setPhase('landed');
    } else if (phase === 'intro') after(s(PACE.introMs), () => setPhase('play'));
    else if (phase === 'play') {
      if (v.last && !v.last.fight && v.last.kind !== 'treasure' && v.last.kind !== 'shrine' && v.last.kind !== 'rest') after(s(PACE.eventMs), () => setPhase(v.stage === 'over' ? 'after' : 'sheet'));
      else if (!v.last) setPhase('sheet');
    } else if (phase === 'after') after(s(PACE.bannerMs) + 300, () => setPhase('sheet'));
    else if (phase === 'sheet') { if (stage === 'dusk' && auto) after(s(PACE.duskMs), walkOn); }
    else setPhase('sheet');
    return () => window.clearTimeout(t);
  }, [v?.stage, v?.day, v?.face, phase, auto, speed, menu, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard: Space next day, A toggles Auto (1–3 are the pick sheet's).
  const canNext = !!v && !auto && !menu && ((v.stage === 'morning' && phase === 'ready') || (v.stage === 'dusk' && phase === 'sheet'));
  const nextRef = useRef(walkOn); nextRef.current = walkOn;
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === ' ' && canNext) { e.preventDefault(); nextRef.current(); }
      if (e.key.toLowerCase() === 'a' && v) { e.preventDefault(); setPrefs(p => ({ ...p, auto: !p.auto })); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [canNext, v]);

  // ---------------------------------------------------------------- what to show
  const battle = useMemo(() => (v && v.last?.fight ? dayBattle(v) : null), [v?.seed, v?.day, v?.last?.fight]); // eslint-disable-line react-hooks/exhaustive-deps
  const playing = !!v && (phase === 'intro' || phase === 'play' || phase === 'after') && !!v.last?.fight;
  const snap = playing ? v!.last!.fight!.hero : null;
  const hudV = v && snap ? { ...v, level: snap.level, owned: snap.owned, revive: snap.revive, xp: snap.xp ?? v.xp, hp: heroHp ?? snap.hp } : v;
  const lastAnnounced = useRef('');
  const notes = v ? v.notes.filter(n => !(n.d === v.day && n.post && (phase === 'intro' || phase === 'play' || phase === 'rolling' || phase === 'landed'))) : [];
  useEffect(() => { const line = notes.at(-1)?.s; if (line && line !== lastAnnounced.current) { lastAnnounced.current = line; announce(line, { priority: 0 }); } });
  const dept = deptAt(company, Date.now());
  const report = v?.stage === 'over' ? reportOf(company, Date.now()) : null;
  const t = { ['--sv-t' as string]: String(1 / speed) } as CSSProperties;
  const offset = v ? Math.max(0, (v.stage === 'morning' && phase !== 'walk' ? v.day - 1 : v.day) - 1) * DAY_W : 0;
  const lined = linedUrl();

  const root = <div className={`sv-root ${reduced ? 'sv-rm' : ''}`} role="dialog" aria-modal="true" aria-label="Competitor Analysis" ref={box} tabIndex={-1} style={t} data-site-visit data-phase={phase} data-stage={v?.stage ?? 'department'}>
    <div className="sv-app">
      <header className="sv-hud">
        <div className="sv-topline">
          <button type="button" className="sv-icon-btn" aria-label="Menu: reduced motion, clock out, back to HQ" aria-haspopup="dialog" onClick={() => setMenu(m => !m)} data-menu>
            <svg viewBox="0 0 24 24" fill="none" stroke="#f1e3d3" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <DayTrack v={v} phase={phase} />
        </div>
        {hudV ? <StatStrip v={hudV} /> : <div className="sv-stats" aria-hidden="true" />}
      </header>
      <section className="sv-scene" ref={scene} aria-label={`The rival dungeon: ${RIVAL}${v ? `, day ${v.day}` : ''}`}>
        <World offset={offset} chapter={v?.chapter ?? 1} walking={phase === 'walk'} speed={speed} />
        <div className="sv-floorshade" />
        {v && !(playing && battle) && <div className={`sv-actor sv-flip ${phase === 'walk' && !reduced ? 'sv-walking' : ''} ${v.stage === 'over' && v.ended?.home ? 'sv-ko' : ''}`} style={{ left: 34 }} data-unit="hero-idle" aria-hidden="true">
          <div className="sv-shadow" /><div className="sv-spr"><AgentSprite look={v.agent.look} cls={v.agent.cls} /></div>
        </div>}
        {!v && <DepartmentHero company={company} />}
        {v && playing && battle && phase !== 'intro' && <SideScrollBattle key={`${v.seed}:${v.last!.day}`} battle={battle} foes={v.last!.fight!.foes} agent={v.agent} speed={speed} reduced={reduced} width={width}
          onHeroHp={setHeroHp} onDone={() => setPhase('after')} />}
        {v && (phase === 'rolling' || phase === 'landed') && v.stage === 'roll' && v.face !== undefined && <Die v={v} rolling={phase === 'rolling'} reduced={reduced}
          onNudge={!auto && v.redTape > 0 && phase === 'landed' ? resolve : null} />}
        {v && phase === 'intro' && <IntroCard v={v} onSkip={() => setPhase('play')} />}
        {v && phase === 'after' && <Banner v={v} />}
        <div className="sv-vignette" />
      </section>
      <section className="sv-notes" aria-label="Field notes" style={lined ? { backgroundImage: `url("${lined}")` } : undefined}>
        <h2><span>Field notes{v ? `, day ${v.day}` : ''}</span><small>{v ? `Petty cash ${v.cash} · Red Tape ${v.redTape}` : 'Head Office'}</small></h2>
        <ol aria-live="polite">{v ? notes.slice(-4).map((n, i, list) => <li key={`${n.d}:${i}:${n.s}`} data-old={i < list.length - 1 || undefined}>{n.s}</li>)
          : <li>Head Office: &ldquo;Go and see how the competition does it. Take notes. Take snacks.&rdquo;</li>}</ol>
      </section>
      <BuildRow v={hudV ?? undefined} />
      <nav className="sv-controls" aria-label="Site Visit controls">
        <button type="button" className="sv-toggle" aria-pressed={auto} data-auto-toggle onClick={() => setPrefs(p => ({ ...p, auto: !p.auto }))}>Auto<br />{auto ? 'on' : 'off'}</button>
        <div className="sv-seg" role="group" aria-label="Speed">
          {([1, 2, 4] as const).map(x => <button key={x} type="button" aria-pressed={speed === x} aria-label={`Speed ${x}x`} data-speed={x} onClick={() => setPrefs(p => ({ ...p, speed: x }))}>{x}x</button>)}
        </div>
        <button type="button" className="sv-go" data-next-day disabled={!canNext} onClick={walkOn}>{!v ? 'Pick a contractor' : auto ? 'Auto\u2026' : v.stage === 'morning' && v.day === 1 ? 'Start day 1' : 'Next day'}</button>
      </nav>

      {/* sheets */}
      {!v && <ApplicantsSheet company={company} dept={dept} list={applicants(company, Date.now())} now={Date.now()} block={startBlock(company)} onClose={onClose} filed={filed}
        onStart={(i, chapter) => { act(c => startVisit(c, i, Date.now(), { chapter }), 'card'); setFiled(false); setPhase('ready'); }} />}
      {v && !menu && phase === 'sheet' && v.stage === 'pick' && <PickSheet v={v} auto={auto} onPick={(i, byAuto) => act(c => chooseOffer(c, i, byAuto), 'card')} onReroll={() => act(rerollOffer, 'paper_rustle')} />}
      {v && !menu && phase === 'sheet' && v.stage === 'shop' && <ShopSheet v={v} auto={auto} onBuy={item => act(c => buyShop(c, item), item ? 'coin' : 'tap')} />}
      {v && !menu && phase === 'sheet' && v.stage === 'mystery' && <MysterySheet v={v} auto={auto} seed={company.seed} onChoose={i => act(c => chooseMystery(c, i), 'card')} />}
      {v && !menu && phase === 'play' && (v.last?.kind === 'treasure' || v.last?.kind === 'shrine' || v.last?.kind === 'rest') && <EventSheet v={v} auto={auto} speed={speed} reduced={reduced} onDone={() => setPhase('sheet')} />}
      {v && !menu && phase === 'sheet' && v.stage === 'over' && report && <FieldReportSheet r={report} seed={company.seed} filing={false}
        onFile={() => { act(c => fileReport(c, Date.now()), 'claim'); setFiled(true); setPhase('ready'); }} />}
      {menu && <MenuSheet v={v ?? null} reduced={reduced} onReduced={setReduced} onClose={() => setMenu(false)} onLeave={onClose}
        onClockOut={() => { act(clockOut, 'stamp'); setMenu(false); setPhase('after'); }} />}
    </div>
  </div>;
  return typeof document !== 'undefined' && document.body ? createPortal(root, document.body) : root;
}

/** The kind today will read as once resolved (for choosing the intro), from the visit as it stands. */
function resolvedKind(v: SiteVisitState, nudge: -1 | 0 | 1): DayKind | undefined {
  const fixed = fixedKind(v.day);
  if (fixed) return fixed;
  return v.face === undefined ? undefined : faceKind(v.face + nudge, v.day).kind;
}

// ---------------------------------------------------------------- pieces
function World({ offset, chapter, walking, speed }: { offset: number; chapter: number; walking: boolean; speed: number }) {
  const first = Math.max(0, Math.floor(offset / ROOM_W) - 1);
  const rooms = Array.from({ length: 4 }, (_, k) => first + k);
  return <div className="sv-world" aria-hidden="true" style={{ transform: `translateX(${-offset}px)`, transition: walking ? `transform ${Math.round(PACE.walkMs / speed)}ms ease-in-out` : 'none' }}>
    {rooms.map(i => { const r = roomUrl(i, chapter); return <div key={i} className="sv-room" style={{ left: i * ROOM_W, ...(r.url ? { backgroundImage: `url("${r.url}")` } : {}) }}><span className="sv-sign">{r.sign.toUpperCase()}</span></div>; })}
  </div>;
}

function DayTrack({ v, phase }: { v: SiteVisitState | undefined; phase: Phase }) {
  if (!v) return <div className="sv-daytrack" role="img" aria-label="Day track: no visit yet"><span className="sv-dt-lbl">DAY<small>&ndash;/{VISIT.days}</small></span></div>;
  const today = v.day, total = today <= VISIT.days ? VISIT.days : Math.ceil(today / VISIT.bossDay) * VISIT.bossDay;
  const known = (d: number): DayKind | null => (d < today || (d === today && !(v.stage === 'morning' || v.stage === 'roll'))) ? v.kinds[d - 1] ?? fixedKind(d) : fixedKind(d);
  const shown: number[] = [];
  for (let d = Math.max(1, today - 1); shown.length < 5; d++) shown.push(d);
  const wall = nextWall(shown.at(-1)!);
  const cell = (d: number, gap = false) => {
    const k = known(d);
    return <div key={d} className="sv-dt" data-day={d} data-state={d < today ? 'past' : d === today ? 'today' : 'next'} data-known={!!k} data-kind={k ?? 'unknown'} data-gap={gap || undefined}>
      <div className="sv-ic"><DayIcon kind={k} /></div><div className="sv-n">{d}</div></div>;
  };
  const label = `Day ${today} of ${total}. ${shown.map(d => `Day ${d}: ${known(d) ? KIND_NAME[known(d)!] : 'unknown'}`).join('. ')}. Next ${wall.kind === 'boss' ? 'Lord' : 'elite'} on day ${wall.day}.`;
  return <div className="sv-daytrack" role="img" aria-label={label} data-phase={phase}>
    <span className="sv-dt-lbl" aria-hidden="true">DAY<small>{today}/{total}</small></span>
    <div className="sv-dt-line" />
    {shown.map(d => cell(d))}
    {wall.day > shown.at(-1)! + 0 && <><span className="sv-dt sv-gap" aria-hidden="true">&hellip;</span>{cell(wall.day, true)}</>}
  </div>;
}

function StatStrip({ v }: { v: SiteVisitState }) {
  const built = agentStats(v);
  const max = Math.round(built.stats.hp);
  const need = xpNeed(v.level);
  const hit = v.agent.cls === 'mage' || v.agent.cls === 'cleric' || v.agent.cls === 'bard' ? built.stats.mag : built.stats.atk;
  const hpUrl = uiKitUrl('stat', 'hp'), atkUrl = uiKitUrl('stat', v.agent.cls === 'mage' || v.agent.cls === 'cleric' || v.agent.cls === 'bard' ? 'magic' : 'attack'), defUrl = uiKitUrl('stat', 'defence');
  return <div className="sv-stats" role="group" aria-label="Contractor stats" data-hud>
    <div className="sv-st sv-xp" role="img" aria-label={`Level ${v.level}, experience ${v.xp} of ${need}`}><div className="sv-bar" style={{ width: `${Math.min(100, (v.xp / need) * 100)}%` }} /><span className="sv-lvl">{v.level}</span><span><b>{v.xp}/{need}</b></span></div>
    <div className="sv-st sv-hp" role="img" aria-label={`Health ${Math.max(0, v.hp)} of ${max}`} data-hp={v.hp}><div className="sv-bar" style={{ width: `${Math.max(0, Math.min(100, (v.hp / max) * 100))}%` }} />{hpUrl && <img src={hpUrl} alt="" />}<span><b>{abbreviate(Math.max(0, v.hp))}/{abbreviate(max)}</b></span></div>
    <div className="sv-st" role="img" aria-label={`Attack ${Math.round(hit)}`}>{atkUrl && <img src={atkUrl} alt="" />}<span><b>{abbreviate(Math.round(hit))}</b></span></div>
    <div className="sv-st" role="img" aria-label={`Defence ${Math.round(built.stats.def)}`}>{defUrl && <img src={defUrl} alt="" />}<span><b>{abbreviate(Math.round(built.stats.def))}</b></span></div>
  </div>;
}

function BuildRow({ v }: { v: SiteVisitState | undefined }) {
  const ids = v ? Object.keys(v.owned).filter(id => id !== 'non_compete') : [];
  const ordered = [...ids.filter(id => visitCard(id)?.active), ...ids.filter(id => !visitCard(id)?.active)];
  const shown = ordered.length > 4 ? ordered.slice(0, 3) : ordered;
  const depts = v ? deptBonus(v.owned) : [];
  return <section className="sv-build" aria-label="The contractor's build">
    <span className="sv-lbl" aria-hidden="true">Build</span>
    <ul className="sv-build-row" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {shown.map(id => { const n = v!.owned[id]!, active = !!visitCard(id)?.active;
        return <li key={id} className="sv-sk" data-kind={active ? 'active' : 'passive'} data-evolved={active && n >= 5 ? '' : undefined} aria-label={`${cardName(id, n)}, ${active ? `level ${n}` : `${n} ${n === 1 ? 'copy' : 'copies'}`}`}>
          <CardArt id={id} /><span className="sv-lv" aria-hidden="true">{n}</span></li>; })}
      {ordered.length > 4 && <li className="sv-sk sv-more" data-kind="passive" aria-label={`${ordered.length - 3} more cards: ${ordered.slice(3).map(id => cardName(id, v!.owned[id])).join(', ')}`}><span aria-hidden="true">+{ordered.length - 3}</span></li>}
      {Array.from({ length: Math.max(0, 4 - Math.min(4, ordered.length)) }, (_, i) => <li key={`e${i}`} className="sv-sk" data-empty aria-hidden="true" />)}
    </ul>
    <span className="sv-dept">{depts.length ? depts.map(d => `${DEPT_NAME[d.dept]} \u00d7${d.n}: +${d.pct}% skills`).join(' ') : 'Pair a department: +10% skills'}</span>
  </section>;
}

function Die({ v, rolling, reduced, onNudge }: { v: SiteVisitState; rolling: boolean; reduced: boolean; onNudge: ((n: -1 | 0 | 1) => void) | null }) {
  const [tick, setTick] = useState(0);
  useEffect(() => { if (!rolling || reduced) return; const iv = window.setInterval(() => setTick(x => x + 1), 70); return () => window.clearInterval(iv); }, [rolling, reduced]);
  const face = v.face!;
  const shown = rolling && !reduced ? ((tick * 7 + face) % 20) + 1 : face;
  const read = faceKind(face, v.day);
  const opts = nudgeOptions(v);
  return <>
    <div className={`sv-die ${rolling ? 'sv-rolling' : 'sv-land'}`} data-die={rolling ? 'rolling' : face} aria-hidden="true">
      <div className="sv-rim" /><div className="sv-face">
        <svg viewBox="0 0 100 100" fill="none" stroke="#c9a979" strokeWidth="2"><path d="M50 18 L80 68 L20 68 Z M50 18 L50 0 M80 68 L95 75 M20 68 L5 75 M50 18 L5 25 M50 18 L95 25 M80 68 L50 100 M20 68 L50 100" /></svg>
        <b>{shown}</b></div>
    </div>
    {!rolling && <div className="sv-rollchip" role="status" data-roll={face}><span className="sv-k">{face}</span> &middot; {KIND_NAME[read.kind]}{read.quiet && <small>A quiet corridor before the elite</small>}</div>}
    {!rolling && onNudge && <div className="sv-nudge" role="group" aria-label={`Red Tape: bend the roll by one (${v.redTape} left)`}>
      {opts.map(o => <button key={o.nudge} type="button" data-spend={o.nudge !== 0 || undefined} data-nudge={o.nudge} onClick={() => onNudge(o.nudge)}
        aria-label={o.nudge === 0 ? `Keep ${face}: ${KIND_NAME[o.kind]}` : `Spend Red Tape: ${o.face}, ${KIND_NAME[o.kind]}`}>
        {o.nudge === 0 ? <>Keep {face}<br />Red Tape {v.redTape}</> : <>{o.nudge < 0 ? '\u22121' : '+1'}: {o.face}<br />{KIND_SHORT[o.kind]}</>}</button>)}
    </div>}
  </>;
}

function IntroCard({ v, onSkip }: { v: SiteVisitState; onSkip: () => void }) {
  const foe = v.last?.fight?.foes[0];
  if (!foe) return null;
  const kind = v.last!.kind;
  const lord = foe.lord;
  const portrait = lord ? directorPortraitUrl(lord) : undefined;
  const quote = lord ? LORD_QUOTES[(v.day / VISIT.bossDay - 1) % LORD_QUOTES.length] ?? LORD_QUOTES[0] : ELITE_QUOTES[v.day % ELITE_QUOTES.length];
  const kicker = lord ? `THE LORD · ${RIVAL}` : kind === 'ambush' ? 'ELITE AMBUSH' : `ELITE · ${eliteTitle(v.day, false)}`;
  const tape = tapeUrl();
  return <button type="button" className="sv-intro" data-intro={lord ? 'lord' : 'elite'} onClick={onSkip} aria-label={`${kicker}: ${foeName(foe)}. "${quote}" Tap to start the fight.`}>
    <span className="sv-card">
      {tape && <span className="sv-tape" style={{ backgroundImage: `url("${tape}")` }} aria-hidden="true" />}
      <span className="sv-portrait" aria-hidden="true">{portrait ? <img src={portrait} alt="" /> : <span style={{ display: 'block', transform: 'scaleX(-1)', width: '100%', height: '100%' }}><FoeSprite foe={foe} index={0} /></span>}</span>
      <span><span className="sv-kicker">{kicker}</span><h3>{foeName(foe)}</h3><q>{quote}</q>
        <small>{lord ? `With one aide, in the rival\u2019s ${themeText(lord).name.replace(/^The /, '')}.` : v.last!.fight!.foes.length > 1 ? 'With one aide.' : 'Alone, and furious about it.'}</small></span>
    </span>
  </button>;
}

function Banner({ v }: { v: SiteVisitState }) {
  const log = v.last;
  let text = '', tone = 'win', sub = '';
  if (v.stage === 'over' && v.ended && !v.ended.home) { text = 'CLOCKED OUT'; tone = 'gold'; sub = `After day ${v.ended.day}`; }
  else if (v.stage === 'over' && v.ended?.home) { text = 'SENT HOME'; tone = 'lose'; sub = `Day ${v.day}`; }
  else if (log?.fight) {
    text = log.kind === 'boss' ? 'LORD DOWN' : log.kind === 'elite' || log.kind === 'ambush' ? 'ELITE DOWN' : 'VICTORY';
    tone = log.kind === 'enemy' ? 'win' : 'gold';
    sub = log.levels ? `Level ${v.level}: pick a skill` : log.kind === 'boss' ? 'The Corner Office is yours to audit' : '';
  }
  if (!text) return null;
  return <div className="sv-banner" data-tone={tone} data-banner={text} role="status"><span className="sv-ribbon">{text}{sub && <span className="sv-sub">{sub}</span>}</span></div>;
}

/** The resting scene behind the applicants: the department's first applicant waiting at Reception. */
function DepartmentHero({ company }: { company: CompanyState }) {
  const a = applicants(company, Date.now())[0];
  if (!a) return null;
  return <div className="sv-actor sv-flip" style={{ left: 34 }} aria-hidden="true"><div className="sv-shadow" /><div className="sv-spr"><AgentSprite look={a.look} cls={a.cls} /></div></div>;
}
export { maxHpOf };
