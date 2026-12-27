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
  VISIT, agentStats, applicants, chooseEvent, chooseOffer, clockOut, currentEvent, dayBattles, dayFights, deptAt, deptBonus, faceKind, fileReport, fixedKind,
  bossRead, openDoor, previewKind, raidEquivalent, setPins, setPreset, shredOffer, startAgentVisit, todayFixed, type FightRead,
  ceoPhaseQuote, eliteIntro, maxHpOf, nextDay, nextWall, nudgeOptions, phaseLine, reportOf, rerollOffer, resolveDay, rollDay, startBlock, startVisit, xpNeed,
  type DayKind, type FoeSpec, type SiteVisitState,
} from '../../engine/siteVisit';
import { PACE, visitCard } from '../../engine/siteVisitData';
import { ACTING, NEMESIS_TEXT, eliteSpecOf, rivalOf } from '../../engine/siteVisitRivals';
import { nemesisIdentity } from '../../engine/nemesis';
import { DEPT_NAME, KIND_NAME, KIND_SHORT, LORD_QUOTES, cardName } from '../../engine/siteVisitText';
import { abbreviate } from '../../engine/format';
import { themeText } from '../../engine/content05';
import { uiKitUrl } from '../art';
import { directorPortraitUrl } from '../art05';
import { useDialogFocus } from '../focus';
import { useBack } from '../nav';
import { prefersReducedMotion } from '../juice/motion';
import { announce } from '../a11y/announce';
import { play } from '../sound';
import { SFX2_MIN_GAP_MS } from '../../audio/paperSfx2'; // doc 62 §2: the walk's footstep pace
import type { Act } from '../act';
import { nextLadderLevel } from '../../engine/rivalLadder'; // S5: "Run it again" on the Field Report
import { SideScrollBattle, foeName } from './SideScrollBattle';
import { CeoDoorSheet, DoorSheet, EventChoiceSheet, MenuSheet, PickSheet, PrizeSheet, RestSheet, Sheet, SkipContext, readMs, waitLabel } from './VisitSheets';
import { eventById } from '../../engine/siteVisitEvents';
import { CardArt, SceneAgent, DAY_W, DayIcon, FoeSprite, ROOM_W, floorStyle, linedUrl, roomUrl, secretRoom, signStyle, tapeUrl } from './visitArt';
import { doorwaysIn } from './doorways';
import { CompetitorMap, DossierSheet, MapTopBar } from './CompetitorMap';
import { MergerScene, setLine } from './BuildSheets';
import { AgentsSheet, type FieldActions } from './FieldAgents';
import { autoEquip, equip, mergeAll, recruitHero, recruitReferral, setChaperone, train } from '../../engine/siteVisitAgents';
import { nextVoucherIn, secondOpinion, startIndustry, visitRival } from '../../engine/siteVisit';
import { abbreviate as abbr } from '../../engine/format';
import { briefsAt, buyNode, claimBrief, hasNode, type TermId } from '../../engine/siteVisitMeta';
import { FieldReportV2 } from './FieldReport';
import { DeskTabs, HallOfRecords, IntelDivision, MarketResearch, type DeskTab } from './MetaTabs';
import { ModeChip, ModeSheet, RUSH_SPEED } from './ModeChip';
import './siteVisit.css';
import { useMusic } from '../music'; // doc 77: the events / mini-games music

/** The screen's own pacing state around the engine's stage (see `useDirector`). `phase` is a CEO's phase card. */
export type Phase = 'ready' | 'walk' | 'rolling' | 'landed' | 'intro' | 'play' | 'phase' | 'after' | 'sheet' | 'secret' | 'prize' | 'ceodoor';
const HINT_KEY = 'dungeon-architect:site-visit:speed-hint';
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
  /** v2 P10 (docs/58 §13.2–13.3): the mode pop-over; Watch (this session only, never sticky); skip to the next choice; the diary sheet. */
  const [modeOpen, setModeOpen] = useState(false);
  const [watch, setWatch] = useState(false);
  const [rush, setRush] = useState(false);
  const [diary, setDiary] = useState(false);
  /** v2 P9: Contract Terms chosen on each rival's dossier for the next visit there. */
  const [terms, setTerms] = useState<Record<number, TermId[]>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [heroHp, setHeroHp] = useState<number | null>(null);
  const [filed, setFiled] = useState(false);
  useMusic('event');
  /** v2 P7: the Merger being filed (its scene plays before the day goes on). */
  const [merging, setMerging] = useState<string | null>(null);
  /** The department's page: the map, a rival's dossier, or the applicants for that rival. */
  const [desk, setDesk] = useState<{ view: 'map' | 'dossier' | 'applicants' | 'intel' | 'briefs' | 'records'; chapter: number }>(() => ({ view: 'map', chapter: Math.min(8, company.siteVisits?.chapters ?? 1) }));
  /** Which of today's fights is playing (a CEO fights in phases). */
  const [fightIdx, setFightIdx] = useState(0);
  /** The CEO's threat read from the door, kept for the intro card. */
  const [ceoRead, setCeoRead] = useState<FightRead | null>(null);
  /** Tap the notes to skip ahead (Tommy's playtest): bumps the Auto beats on screen and in the sheets. */
  const [skip, setSkip] = useState(0);
  const lastSkip = useRef(0);
  /** Fights already played on screen (an event's fight plays after its choice), and the one-time speed hint. */
  const played = useRef(new Set<string>());
  const [hint, setHint] = useState(() => { try { return !window.localStorage.getItem(HINT_KEY); } catch { return false; } });
  const dropHint = () => { setHint(false); try { window.localStorage.setItem(HINT_KEY, '1'); } catch { /* private mode */ } };
  const [width, setWidth] = useState(390);
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLElement>(null);
  // Watch is Auto with hands off (docs/58 §13.2); skip to the next choice plays at 12× (§13.3). Neither changes a result.
  const auto = prefs.auto || watch;
  const speed = rush ? RUSH_SPEED : prefs.speed;
  const drive = auto || rush;
  useDialogFocus(true, box);
  useBack(true, onClose);
  useBack(menu, () => setMenu(false));
  useBack(modeOpen, () => setModeOpen(false));
  useBack(diary, () => setDiary(false));
  useEffect(() => { try { window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* private mode */ } }, [prefs]);
  useLayoutEffect(() => {
    const measure = () => setWidth(scene.current?.clientWidth || 390);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const s = (ms: number) => Math.round(ms / speed);

  // ---------------------------------------------------------------- the director: one transition per effect run
  const nextFor = (k: DayKind | undefined): Phase => (k === 'elite' || k === 'boss' || k === 'ambush' ? 'intro' : 'play');
  const resolve = (nudge: -1 | 0 | 1, second = false) => {
    act(c => resolveDay(c, nudge, second), nudge ? 'stamp' : undefined);
    setHeroHp(null); setFightIdx(0);
    // A Bullseye stops at the door (its sheet); else the day's kind plays.
    const face = v ? (second ? v.face2 : v.face) : undefined;
    if (v && face !== undefined && face === v.day && v.day <= VISIT.bullseyeUntil && !todayFixed(v, v.day)) { setPhase('sheet'); play('bullseye'); return; } // doc 62 §2: the Bullseye cue at the secret room's door
    setPhase(nextFor(v ? resolvedKind(v, nudge, second) : undefined));
  };
  const onDoor = (how: 'keycard' | 'redTape' | null) => { const k = v?.door?.kind; act(c => openDoor(c, how), how ? 'chest_open' : 'tap'); setHeroHp(null); setFightIdx(0); setPhase(how ? 'secret' : nextFor(k)); };
  const walkOn = () => { if (!v) return; if (v.stage === 'dusk') act(nextDay); setPhase('walk'); play('page_turn'); };
  useEffect(() => {
    if (!v || menu || merging) return; // v2 P7: the Merger scene holds the day until it is filed
    let t: number | undefined;
    // Tapping the notes skips the beat on screen at once.
    const skipped = skip !== lastSkip.current; lastSkip.current = skip;
    const after = (ms: number, fn: () => void) => { t = window.setTimeout(fn, skipped ? 0 : Math.max(0, ms)); };
    const stage = v.stage;
    const today = v.notes.filter(n => n.d === v.day).map(n => n.s);
    const fk = v.last?.fight ? `${v.seed}:${v.day}:${v.tally.fights}` : null;
    if (fk && (phase === 'intro' || phase === 'play')) played.current.add(fk);
    if (stage === 'morning') {
      if (phase === 'ready') { if (drive) after(v.day === 1 ? 400 : s(250), () => setPhase('walk')); }
      else if (phase === 'walk') after(v.day === 1 ? 0 : s(reduced ? 300 : PACE.walkMs), () => {
        const k = todayFixed(v, v.day);
        // The CEO's door (Tommy's playtest): the threat read and a partial report, before anyone goes in.
        if (k === 'boss') { setCeoRead(bossRead(company, v)); setPhase('ceodoor'); }
        else if (k) { act(c => resolveDay(rollDay(c), 0)); setFightIdx(0); setPhase(nextFor(k)); }
        else { act(rollDay); play('d20_roll'); setPhase('rolling'); } // doc 62 §2: pack 2's d20
      });
      else if (phase !== 'ceodoor') setPhase('ready');
    } else if (stage === 'roll') {
      if (phase === 'rolling') after(s(reduced ? 200 : PACE.rollMs), () => { play('d20_land'); setPhase('landed'); });
      else if (phase === 'landed') { if (v.face === undefined) resolve(0); else if (auto || (v.redTape < 1 && v.face2 === undefined && !v.opinions)) after(s(PACE.landMs), () => resolve(0)); }
      else setPhase('landed');
    } else if (phase === 'intro') after(readMs(today.filter(x => !/^Victory|^Phase/.test(x)).at(-1) ?? '', speed, s(PACE.introMs)), () => setPhase('play'));
    else if (phase === 'phase') after(readMs(`${ceoPhaseQuote(v) ?? ''} ${phaseLine(v, 2)}`, speed, s(PACE.introMs)), () => { setFightIdx(i => i + 1); setPhase('play'); });
    else if (phase === 'secret') after(readMs(today.at(-1) ?? '', speed, s(PACE.eventMs)), () => setPhase(nextFor(v.last?.kind)));
    else if (phase === 'prize' || phase === 'ceodoor') { /* their sheets play out and move on */ }
    else if (phase === 'play') {
      if (v.last && !v.last.fight && v.last.kind !== 'rest') after(readMs(today.at(-1) ?? '', speed, s(PACE.eventMs)), () => setPhase(v.stage === 'over' ? 'after' : 'sheet'));
      else if (!v.last) setPhase('sheet');
    } else if (phase === 'after') {
      // Sent home by the CEO: its last word (under the banner and in the notes) stays up long enough to read.
      const lead = v.last?.fight?.foes[0];
      const said = v.stage === 'over' && v.ended?.home && v.last?.kind === 'boss' && lead?.role === 'lord' && !lead.lord ? visitRival(v).ceo.lines?.victory : undefined;
      after(Math.max(s(PACE.bannerMs) + 300, said ? readMs(said, speed, s(PACE.introMs)) : 0), () => setPhase('sheet'));
    }
    else if (phase === 'sheet') {
      // An event's fight (a parcel that bites, a door marked Authorised) plays once its choice is made.
      if (fk && !played.current.has(fk) && v.last?.event) { played.current.add(fk); setFightIdx(0); setHeroHp(null); setPhase('play'); return; }
      if (stage === 'dusk' && drive) after(readMs(v.notes.filter(n => n.d === v.day && n.post).map(n => n.s).join(' '), speed, s(PACE.duskMs)), walkOn);
    }
    else setPhase('sheet');
    return () => window.clearTimeout(t);
  }, [v?.stage, v?.day, v?.face, v?.face2, v?.tally.fights, phase, auto, drive, speed, menu, reduced, skip, merging]); // eslint-disable-line react-hooks/exhaustive-deps
  // Skip to the next choice stops at one: a pick, an event, a door, the CEO's door, an elite or CEO intro, a Red Tape roll, the report.
  useEffect(() => {
    if (!rush || !v) return;
    const choice = (phase === 'sheet' && ['pick', 'event', 'door', 'over'].includes(v.stage)) || ['intro', 'ceodoor', 'prize', 'phase'].includes(phase) || !!merging
      || (phase === 'landed' && !auto && (v.redTape >= 1 || v.face2 !== undefined || !!v.opinions)) || v.stage === 'over';
    if (choice) setRush(false);
  }, [rush, phase, v?.stage, v?.day, merging]); // eslint-disable-line react-hooks/exhaustive-deps
  // The Field Report is a hard stop: Watch ends there and never chains another visit (Priya rule 5).
  useEffect(() => { if (v?.stage === 'over') { setWatch(false); setRush(false); } }, [v?.stage]);

  // Doc 62 §2: footsteps while the agent walks to the next door, never closer than walk_step's own repeat gap.
  useEffect(() => {
    if (phase !== 'walk' || menu) return;
    play('walk_step');
    const id = window.setInterval(() => play('walk_step'), SFX2_MIN_GAP_MS.walk_step + 10);
    return () => window.clearInterval(id);
  }, [phase, menu]);

  // Keyboard: Space next day, A toggles Auto (1–3 are the pick sheet's).
  const canNext = !!v && !drive && !menu && !modeOpen && !merging && ((v.stage === 'morning' && phase === 'ready') || (v.stage === 'dusk' && phase === 'sheet'));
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
  const battles = useMemo(() => (v && v.last?.fight ? dayBattles(v) : []), [v?.seed, v?.day, v?.last?.fight]); // eslint-disable-line react-hooks/exhaustive-deps
  const fights = v ? dayFights(v) : [];
  const idx = Math.min(fightIdx, Math.max(0, battles.length - 1));
  const battle = battles[idx] ?? null;
  const fightNow = fights[idx];
  const playing = !!v && (phase === 'intro' || phase === 'play' || phase === 'phase' || phase === 'after') && !!v.last?.fight;
  const snap = playing ? (phase === 'phase' ? fights[idx + 1] ?? fightNow : fightNow)?.hero ?? null : null;
  const hudV = v && snap ? { ...v, level: snap.level, owned: snap.owned, revive: snap.revive, xp: snap.xp ?? v.xp, hp: heroHp ?? snap.hp } : v;
  const lastAnnounced = useRef('');
  const notes = v ? v.notes.filter(n => !(n.d === v.day && n.post && (phase === 'intro' || phase === 'play' || phase === 'phase' || phase === 'rolling' || phase === 'landed'))) : [];
  useEffect(() => { const line = notes.at(-1)?.s; if (line && line !== lastAnnounced.current) { lastAnnounced.current = line; announce(line, { priority: 0 }); } });
  const dept = deptAt(company, Date.now());
  const report = v?.stage === 'over' ? reportOf(company, Date.now()) : null;
  const t = { ['--sv-t' as string]: String(1 / speed) } as CSSProperties;
  const offset = v ? Math.max(0, (v.stage === 'morning' && phase !== 'walk' && phase !== 'ceodoor' ? v.day - 1 : v.day) - 1) * DAY_W : 0;
  const lined = linedUrl();
  const ghost = v ? dept?.best[String(v.chapter)] ?? 0 : 0;
  const dossier = v && hasNode(dept, 'an_3') ? foeDossier(v) : null;

  const rival = v ? visitRival(v) : rivalOf(desk.chapter); // C2: a ladder trip's firm
  const rootProps = { className: `sv-root ${reduced ? 'sv-rm' : ''}`, role: 'dialog', 'aria-modal': true, 'aria-label': 'Competitor Analysis', ref: box, tabIndex: -1, style: t, 'data-site-visit': '', 'data-phase': phase, 'data-stage': v?.stage ?? 'department' } as const;
  // v2 P8: the Field Agents page's actions (each a pure engine step on the company).
  const hire = (i: number) => applicants(company, Date.now())[i];
  const field: FieldActions = {
    recruit: i => { const a = hire(i); if (a) act(c => recruitHero(c, a, Date.now()).company); },
    recruitReferral: i => { const a = hire(i); if (a) act(c => recruitReferral(c, a, Date.now()).company); },
    equip: (card, uid, slot) => act(c => equip(c, card, uid, slot, Date.now())),
    autoEquip: card => act(c => autoEquip(c, card, Date.now())),
    mergeAll: () => act(c => mergeAll(c, Date.now())),
    chaperone: (card, uid) => act(c => setChaperone(c, card, uid, Date.now())),
    train: (card, rec, choice) => act(c => train(c, card, rec, Date.now(), choice)),
    pins: (card, pins) => act(c => setPins(c, card, pins, Date.now()), 'stamp'),
  };
  // ---------------------------------------------------------------- the department: the Competitor Map (docs/58 §3.5) and its tabs
  if (!v) {
    const last = dept?.last, wait = nextVoucherIn(company, Date.now());
    const tab: DeskTab = desk.view === 'intel' || desk.view === 'briefs' || desk.view === 'records' ? desk.view : 'map';
    const ready = briefsAt(company, dept, Date.now());
    const dot = [...ready.daily, ...ready.weekly].some(b => b.done);
    const chTerms = terms[desk.chapter] ?? [];
    const send = (fn: (c: CompanyState) => CompanyState) => { act(fn, 'card'); setFiled(false); setPhase('ready'); };
    const root = <div {...rootProps} data-view={desk.view}>
      <div className="sv-app sv-desk">
        <MapTopBar dept={dept} onMenu={() => setMenu(m => !m)} />
        {filed && last && <p className="sv-stopline" role="status" data-stop-line>Report filed: {abbr(last.gold)} gold paid{last.intelPoints ? `, ${last.intelPoints} Intel` : ''}. A good place to stop{wait !== null ? `: the next Travel Voucher arrives in ${waitLabel(wait)}` : ''}. Nothing here expires.</p>}
        {tab === 'map' && <CompetitorMap dept={dept} onPin={chapter => { setDesk({ view: 'dossier', chapter }); play('page_turn'); }} />}
        {/* v2 P9 (docs/58 §9, §12) and P10 (§11.2): the Intelligence Division, Market Research and the Hall of Records. */}
        {tab === 'intel' && <div className="sv-mapscroll"><IntelDivision company={company} dept={dept} onBuy={id => act(c => buyNode(c, id, Date.now()), 'stamp')} /></div>}
        {tab === 'briefs' && <div className="sv-mapscroll"><MarketResearch company={company} dept={dept} busy={busy} onClaim={u => act(c => claimBrief(c, u, Date.now()), 'claim')}
          onIndustry={u => { const block = startBlock(company); if (block) { setBusy(block); return; } setBusy(null); send(c => startIndustry(c, u, Date.now())); }} /></div>}
        {tab === 'records' && <div className="sv-mapscroll"><HallOfRecords dept={dept} last={last} /></div>}
        <DeskTabs tab={tab} dot={dot} onTab={t => { setDesk(d => ({ ...d, view: t })); play('tap'); }} />
        {!menu && desk.view === 'dossier' && <DossierSheet dept={dept} chapter={desk.chapter} terms={chTerms} onTerms={t => setTerms(m => ({ ...m, [desk.chapter]: t }))}
          onClose={() => setDesk(d => ({ ...d, view: 'map' }))} onChoose={() => { setDesk(d => ({ ...d, view: 'applicants' })); play('tap'); }} />}
        {/* v2 P8 (docs/58 §5, §13.1): the Field Agents page: the paper doll, the applicants, the roster, the Album, Send. */}
        {!menu && desk.view === 'applicants' && <AgentsSheet company={company} dept={dept} chapter={desk.chapter} list={applicants(company, Date.now())} block={startBlock(company)} onClose={() => setDesk(d => ({ ...d, view: 'dossier' }))}
          onSend={card => send(c => startAgentVisit(c, card, Date.now(), { chapter: desk.chapter, terms: chTerms }))}
          onSendApplicant={i => send(c => startVisit(c, i, Date.now(), { chapter: desk.chapter, terms: chTerms }))} act={field} />}
        {menu && <MenuSheet v={null} reduced={reduced} onReduced={setReduced} onClose={() => setMenu(false)} onLeave={onClose} onClockOut={() => {}}
          preset={dept?.preset ?? 'balanced'} onPreset={p => act(c => setPreset(c, p, Date.now()))} />}
      </div>
    </div>;
    return typeof document !== 'undefined' && document.body ? createPortal(root, document.body) : root;
  }

  // ---------------------------------------------------------------- the Site Visit
  const root = <div {...rootProps} data-rival={rival.id}><SkipContext.Provider value={skip}>
    <div className="sv-app">
      <header className="sv-hud">
        <div className="sv-topline">
          <button type="button" className="sv-icon-btn" aria-label="Menu: reduced motion, clock out, back to the Tavern" aria-haspopup="dialog" onClick={() => setMenu(m => !m)} data-menu>
            <svg viewBox="0 0 24 24" fill="none" stroke="#F8F1E3" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <DayTrack v={v} phase={phase} />
        </div>
        {hudV ? <StatStrip v={hudV} /> : <div className="sv-stats" aria-hidden="true" />}
      </header>
      <section className="sv-scene" ref={scene} aria-label={`The rival's premises: ${rival.name}, day ${v.day}`} data-secret={phase === 'secret' || undefined}
        {...floorProps(offset, v.chapter, phase === 'secret')}>{/* the actors stand on the agent's room's floor row (portrait stages) */}
        <World offset={offset} v={v} walking={phase === 'walk'} speed={speed} doors={!playing} secret={phase === 'secret'} />
        <div className="sv-floorshade" />
        {!(playing && battle) && <div className={`sv-actor sv-flip ${phase === 'walk' && !reduced ? 'sv-walking' : ''} ${v.stage === 'over' && v.ended?.home ? 'sv-ko' : ''}`} style={{ left: 34 }} data-unit="hero-idle" aria-hidden="true">
          <div className="sv-shadow" /><div className="sv-spr"><SceneAgent look={v.agent.look} cls={v.agent.cls} /></div>
        </div>}
        {playing && battle && fightNow && phase !== 'intro' && phase !== 'phase' && <SideScrollBattle key={`${v.seed}:${v.last!.day}:${idx}`} battle={battle} foes={fightNow.foes} agent={v.agent} speed={speed} reduced={reduced} width={width} owned={fightNow.hero.owned}
          onHeroHp={setHeroHp} onDone={() => {
            if (idx + 1 >= battles.length) { setPhase('after'); return; }
            const nx = fights[idx + 1]!;
            // A CEO's second phase gets its card; a sudden-death round follows straight on.
            if (nx.phase === 2 && !nx.ot) { setHeroHp(null); setPhase('phase'); play('stamp'); } else setFightIdx(i => i + 1);
          }} />}
        {playing && phase === 'play' && fightNow?.ot ? <div className="sv-otchip" role="status" data-overtime={fightNow.ot}>Overtime: damage rising</div> : null}
        {(phase === 'rolling' || phase === 'landed') && v.stage === 'roll' && v.face !== undefined && <Die v={v} rolling={phase === 'rolling'} reduced={reduced}
          onNudge={!auto && v.redTape > 0 && phase === 'landed' ? resolve : null} onSecond={!auto && phase === 'landed' && v.face2 !== undefined ? second => resolve(0, second) : null}
          onOpinion={!auto && phase === 'landed' && v.opinions && v.face2 === undefined ? () => act(secondOpinion, 'dice_shake') : null} />}
        {phase === 'intro' && <IntroCard v={v} seed={company.seed} read={v.last?.kind === 'boss' ? ceoRead : null} onSkip={() => setPhase('play')} />}
        {phase === 'phase' && <PhaseCard v={v} phase={2} onSkip={() => { setFightIdx(i => i + 1); setPhase('play'); }} />}
        {phase === 'after' && <Banner v={v} />}
        {phase === 'secret' && v.last?.secret && <div className="sv-banner" data-tone="plum" data-banner="SECRET" role="status"><span className="sv-ribbon">{eventById(v.last.secret)?.title.toUpperCase()}<span className="sv-sub">{eventById(v.last.secret)?.choices[0]?.effect}</span></span></div>}
        <div className="sv-vignette" />
        {/* v2 P10 (docs/58 §11.2): the ghost pin, your own best here (the only comparison is with yourself). */}
        {ghost > 0 && v.industry === undefined && <span className="sv-ghost" data-ghost-pin aria-label={`Your best here: day ${ghost}`}>Your best: {ghost}</span>}
        {/* v2 P10, the charter M1 fix (docs/58 §13.7): the field notes fold into a two-line ticker over the scene's bottom edge; Diary opens them all. */}
        <div className="sv-ticker" aria-label="Field notes" style={lined ? { backgroundImage: `url("${lined}")` } : undefined} data-ticker>
          {dossier && <p className="sv-dossierline" data-foe-dossier>{dossier}</p>}
          <ol aria-live="polite">{notes.slice(-2).map((n, i, list) => <li key={`${n.d}:${i}:${n.s}`} data-old={i < list.length - 1 || undefined}>{n.s}</li>)}</ol>
          <button type="button" className="sv-skip" data-skip aria-label="Skip ahead" onClick={() => setSkip(k => k + 1)} />
          <button type="button" className="sv-diary-btn" data-diary aria-label={`Diary: day ${v.day}, all field notes`} onClick={() => setDiary(true)}>Diary</button>
        </div>
      </section>
      <BuildRow v={hudV ?? undefined} />
      {/* v2 P10 [C10] (docs/58 §13.2–13.3): one mode chip, skip to the next choice, and the tomato Next day. Watch hands off until the report. */}
      {watch && v.stage !== 'over' ? <nav className="sv-controls sv-watching" aria-label="Watch mode">
        <span className="sv-watchline" role="status" data-watching>Watching &middot; {prefs.speed}x. Nothing asks for a tap until the Field Report.</span>
        <button type="button" className="sv-btn" data-take-over onClick={() => setWatch(false)}>Take over</button>
      </nav> : <nav className="sv-controls" aria-label="Site Visit controls">
        <ModeChip auto={auto} watch={watch} speed={prefs.speed} hint={hint} onOpen={() => { setModeOpen(true); play('tap'); }} />
        <button type="button" className="sv-skipnext" data-skip-choice data-rushing={rush || undefined} aria-pressed={rush} disabled={v.stage === 'over'}
          aria-label={rush ? 'Skipping to the next choice: tap to stop' : 'Skip to the next choice'} onClick={() => setRush(r => !r)}>
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="currentColor"><path d="M4 5l8 7-8 7zM12 5l8 7-8 7z" /><rect x="20" y="5" width="2.4" height="14" rx="1" /></svg></button>
        <button type="button" className="sv-go" data-next-day disabled={!canNext} onClick={walkOn}>{rush ? 'Skipping\u2026' : drive ? 'Auto\u2026' : v.stage === 'morning' && v.day === 1 ? 'Start day 1' : 'Next day'}</button>
      </nav>}

      {/* sheets */}
      {!menu && !merging && phase === 'sheet' && v.stage === 'pick' && <PickSheet v={v} auto={auto} speed={speed} onPick={(i, byAuto) => { const id = v.offer?.[i]; if (id && visitCard(id)?.merger) setMerging(id); act(c => chooseOffer(c, i, byAuto), 'card'); }} onReroll={() => act(rerollOffer, 'paper_rustle')} onShred={i => act(c => shredOffer(c, i))} />}
      {merging && <MergerScene id={merging} auto={auto} speed={speed} reduced={reduced} onDone={() => setMerging(null)} />}
      {!menu && !merging && phase === 'sheet' && v.stage === 'event' && (currentEvent(v)?.prize
        ? <PrizeSheet v={v} auto={auto} pot={raidEquivalent(company)} speed={speed} reduced={reduced} onPick={i => { act(c => chooseEvent(c, 0, i), 'card'); setPhase('prize'); }}
          onWalk={() => act(c => chooseEvent(c, currentEvent(c.siteVisit!)!.choices.findIndex(x => x.walk)), 'tap')} onDone={() => setPhase('sheet')} />
        : <EventChoiceSheet v={v} auto={auto} speed={speed} onChoose={i => act(c => chooseEvent(c, i), 'card')} />)}
      {!menu && phase === 'prize' && <PrizeSheet v={v} auto={auto} pot={raidEquivalent(company)} speed={speed} reduced={reduced} onPick={() => {}} onWalk={() => {}} onDone={() => setPhase('sheet')} />}
      {!menu && phase === 'sheet' && v.stage === 'door' && <DoorSheet v={v} auto={auto} speed={speed} onOpen={onDoor} />}
      {!menu && phase === 'ceodoor' && ceoRead && <CeoDoorSheet v={v} read={ceoRead} auto={auto} speed={speed}
        onGo={() => { act(c => resolveDay(rollDay(c), 0)); setFightIdx(0); setHeroHp(null); setPhase('intro'); }}
        onPartial={() => { act(c => clockOut(c, { partial: true }), 'stamp'); setPhase('after'); }} />}
      {!menu && phase === 'play' && v.last?.kind === 'rest' && <RestSheet v={v} speed={speed} onDone={() => setPhase('sheet')} />}
      {!menu && phase === 'sheet' && v.stage === 'over' && report && <FieldReportV2 r={report} company={company} reduced={reduced}
        onFile={then => {
          // S5 (rival ladder): "Run it again" files, then sends the same agent on the ladder's next level at once
          if (then === 'again') { const card = v.agent.card, when = Date.now(); act(c => { const f = fileReport(c, when); try { return startAgentVisit(f, card, when, { ladder: nextLadderLevel(f) }); } catch { return f; } }, 'field_report'); setFiled(false); setPhase('ready'); return; }
          act(c => fileReport(c, Date.now()), 'field_report'); /* doc 62 §2 */ setFiled(true); setDesk({ view: then === 'intel' ? 'intel' : 'map', chapter: v.chapter }); setPhase('ready'); }} />}
      {modeOpen && <ModeSheet auto={prefs.auto} watch={watch} speed={prefs.speed} preset={v.preset ?? 'balanced'} onClose={() => setModeOpen(false)}
        onAuto={on => setPrefs(p => ({ ...p, auto: on }))} onWatch={on => { setWatch(on); if (on) setModeOpen(false); }}
        onSpeed={x => { setPrefs(p => ({ ...p, speed: x })); dropHint(); }} onPreset={p => act(c => setPreset(c, p, Date.now()))} />}
      {diary && <Sheet label={`Diary, day ${v.day}`} data="diary">
        <h2>Field notes</h2>
        <div className="sv-sheet-sub">Day {v.day} at {rival.name}. Petty cash {v.cash} &middot; Red Tape {v.redTape}{v.keycards ? ` \u00b7 Keycards ${v.keycards}` : ''}{v.opinions ? ' \u00b7 Second Opinion ready' : ''}</div>
        <ol className="sv-diary" data-diary-list>{notes.map((n, i) => <li key={`${n.d}:${i}`}><b>Day {n.d}</b> {n.s}</li>)}</ol>
        <div className="sv-row"><button type="button" className="sv-btn" data-primary data-diary-close onClick={() => setDiary(false)}>Back to the visit</button></div>{/* the lead's ruling (docs/43): the Site Visit is a takeover with its own exits; this back is also a useBack step (Escape, the phone's Back) */}
      </Sheet>}
      {menu && <MenuSheet v={v} reduced={reduced} onReduced={setReduced} onClose={() => setMenu(false)} onLeave={onClose}
        onClockOut={() => { act(clockOut, 'stamp'); setMenu(false); setPhase('after'); }} preset={v.preset ?? 'balanced'} onPreset={p => act(c => setPreset(c, p, Date.now()))} />}
    </div>
  </SkipContext.Provider></div>;
  return typeof document !== 'undefined' && document.body ? createPortal(root, document.body) : root;
}

/** v2 P9, Foe Dossier (Analysis 3): the next fight the track can show, by name (the rival's elites and CEO are on file). */
function foeDossier(v: SiteVisitState): string | null {
  const r = visitRival(v);
  for (let d = v.day + 1; d <= v.day + 5; d++) {
    const k = previewKind(v, d) ?? fixedKind(d);
    if (k === 'elite') { const e = r.elites[((d - 1) % VISIT.bossDay) + 1 === 10 ? 0 : 1]!; return `Foe Dossier, day ${d}: ${e.name} and an aide${v.terms?.includes('aides') ? ' or two' : ''}. ${e.traitText}.`; }
    if (k === 'boss') return `Foe Dossier, day ${d}: ${r.ceo.name}, ${r.ceo.title}, in two phases.`;
    if (k === 'enemy' || k === 'ambush') return `Foe Dossier, day ${d}: ${k === 'ambush' ? 'an elite ambush' : 'a department fight'}.`;
  }
  return null;
}
/** The kind today will read as once resolved (for choosing the intro), from the visit as it stands. */
function resolvedKind(v: SiteVisitState, nudge: -1 | 0 | 1, second = false): DayKind | undefined {
  const fixed = todayFixed(v, v.day);
  if (fixed) return fixed;
  const face = second ? v.face2 : v.face;
  return face === undefined ? undefined : faceKind(face + nudge, v.day).kind;
}

// ---------------------------------------------------------------- pieces
/** The room the agent stands in (the agent's feet are 100 px into the scene). */
const agentRoom = (offset: number) => Math.max(0, Math.floor((offset + 100) / ROOM_W));
/** PS1+: a portrait room (or the secret room while its event plays) stands the sprites on its floor row (visitArt floorStyle). */
function floorProps(offset: number, chapter: number, secret: boolean): Record<string, unknown> {
  const r = roomUrl(agentRoom(offset), chapter), p = secret ? secretRoom(r.biome).portrait : r.portrait;
  return p ? { 'data-portrait': '', style: floorStyle({ portrait: p }) as CSSProperties } : {};
}
function World({ offset, v, walking, speed, doors, secret = false }: { offset: number; v: SiteVisitState; walking: boolean; speed: number; doors: boolean; secret?: boolean }) {
  const chapter = v.chapter;
  const first = Math.max(0, Math.floor(offset / ROOM_W) - 1);
  const rooms = Array.from({ length: 4 }, (_, k) => first + k);
  const here = agentRoom(offset), hidden = secret ? secretRoom(roomUrl(here, chapter).biome) : null;
  return <div className="sv-world" aria-hidden="true" style={{ transform: `translateX(${-offset}px)`, transition: walking ? `transform ${Math.round(PACE.walkMs / speed)}ms ease-in-out` : 'none' }}>
    {rooms.map(i => { const r = roomUrl(i, chapter, visitRival(v)); return <div key={i} className="sv-room" data-portrait={r.portrait ? '' : undefined} style={{ left: i * ROOM_W, ...(r.url ? { backgroundImage: `url("${r.url}")` } : {}) }}>
      <span className="sv-sign" style={r.plate ? signStyle(r.plate, r.stage) as CSSProperties : undefined}>{r.sign.toUpperCase()}</span></div>; })}
    {/* PS1+: the Bullseye's secret room replaces the room the agent stands in while its event plays. */}
    {hidden?.url && <div className="sv-room sv-room-secret" data-portrait={hidden.portrait ? '' : undefined} style={{ left: here * ROOM_W, backgroundImage: `url("${hidden.url}")`, zIndex: 1 }} />}{/* above the walk rooms (inline: no older sheet gains a selector) */}
    {/* The doorway layer (docs/58 AV-1b, doorways.ts): event rooms, the Bullseye's secret door and the CEO's door. Off during a fight. */}
    {doors && doorwaysIn(v, first * ROOM_W, (first + 4) * ROOM_W).map(d => <div key={d.day} className="sv-door" data-doorway={d.kind} data-day={d.day} data-art={d.art ?? 'stand-in'} style={{ left: d.x }}>
      {d.url ? <img src={d.url} alt="" draggable={false} /> : <span className="sv-door-arch" />}
      {d.kind === 'ceo' ? <span className="sv-door-plate">CORNER OFFICE</span> : d.kind === 'event' ? <span className="sv-door-plate"><DayIcon kind={v.kinds[d.day - 1] ?? fixedKind(d.day)} /></span> : null}
    </div>)}
  </div>;
}

function DayTrack({ v, phase }: { v: SiteVisitState | undefined; phase: Phase }) {
  if (!v) return <div className="sv-daytrack" role="img" aria-label="Day track: no visit yet"><span className="sv-dt-lbl">DAY<small>&ndash;/{VISIT.days}</small></span></div>;
  const today = v.day, total = today <= VISIT.days ? VISIT.days : Math.ceil(today / VISIT.bossDay) * VISIT.bossDay;
  // v2 P6: days an event revealed (the Water Cooler, the Printer Prophecy) or fixed (the Lift) show ahead of time.
  const known = (d: number): DayKind | null => (d < today || (d === today && !(v.stage === 'morning' || v.stage === 'roll'))) ? v.kinds[d - 1] ?? fixedKind(d) : d === today ? todayFixed(v, d) : previewKind(v, d);
  const shown: number[] = [];
  for (let d = Math.max(1, today - 1); shown.length < 5; d++) shown.push(d);
  const wall = nextWall(shown.at(-1)!);
  const cell = (d: number, gap = false) => {
    const k = known(d);
    return <div key={d} className="sv-dt" data-day={d} data-state={d < today ? 'past' : d === today ? 'today' : 'next'} data-known={!!k} data-kind={k ?? 'unknown'} data-gap={gap || undefined}>
      <div className="sv-ic"><DayIcon kind={k} /></div><div className="sv-n">{d}</div></div>;
  };
  const label = `Day ${today} of ${total}. ${shown.map(d => `Day ${d}: ${known(d) ? KIND_NAME[known(d)!] : 'unknown'}`).join('. ')}. Next ${wall.kind === 'boss' ? 'CEO' : 'elite'} on day ${wall.day}.`;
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
  const isAct = (id: string) => !!(visitCard(id)?.active || visitCard(id)?.merger);
  // A Merger leads the row (docs/58 §13.6: "the Merger first"), then the actives, then the passives.
  const ordered = [...ids.filter(id => visitCard(id)?.merger), ...ids.filter(id => visitCard(id)?.active), ...ids.filter(id => !isAct(id))];
  const shown = ordered.length > 4 ? ordered.slice(0, 3) : ordered;
  const depts = v ? deptBonus(v.owned) : [];
  const line = v ? setLine(v.owned) : null;
  const sets = line ? { line, short: line.split(':')[0]! } : null;
  return <section className="sv-build" aria-label="The contractor's build">
    <span className="sv-lbl" aria-hidden="true">Build</span>
    <ul className="sv-build-row" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {shown.map(id => { const n = v!.owned[id]!, merger = !!visitCard(id)?.merger, active = isAct(id);
        return <li key={id} className="sv-sk" data-kind={active ? 'active' : 'passive'} data-merged={merger ? '' : undefined} data-evolved={active && (merger || n >= 5) ? '' : undefined} aria-label={`${cardName(id, n)}${merger ? ', a Merger' : ''}, ${merger ? 'level 5' : active ? `level ${n}` : `${n} ${n === 1 ? 'copy' : 'copies'}`}`}>
          <CardArt id={id} /><span className="sv-lv" aria-hidden="true">{merger ? 'M' : n}</span></li>; })}
      {ordered.length > 4 && <li className="sv-sk sv-more" data-kind="passive" aria-label={`${ordered.length - 3} more cards: ${ordered.slice(3).map(id => cardName(id, v!.owned[id])).join(', ')}`}><span aria-hidden="true">+{ordered.length - 3}</span></li>}
      {Array.from({ length: Math.max(0, 4 - Math.min(4, ordered.length)) }, (_, i) => <li key={`e${i}`} className="sv-sk" data-empty aria-hidden="true" />)}
    </ul>
    {/* v2 P7: the department line, then the best policy set (its full line when there is no department pair to show). */}
    <span className="sv-dept">{depts.length ? depts.map(d => `${DEPT_NAME[d.dept]} \u00d7${d.n}: +${d.pct}% skills`).join(' ') : sets ? null : 'Pair a department: +10% skills'}
      {sets ? <span className="sv-setline" data-set-line>{depts.length ? ` \u00b7 ${sets.short}` : sets.line}</span> : null}</span>
  </section>;
}

function Die({ v, rolling, reduced, onNudge, onSecond, onOpinion }: { v: SiteVisitState; rolling: boolean; reduced: boolean; onNudge: ((n: -1 | 0 | 1) => void) | null; onSecond: ((second: boolean) => void) | null; onOpinion?: (() => void) | null }) {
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
    {!rolling && <div className="sv-rollchip" role="status" data-roll={face} data-bullseye={face === v.day && v.day <= VISIT.bullseyeUntil || undefined}><span className="sv-k">{face}</span> &middot; {face === v.day && v.day <= VISIT.bullseyeUntil ? 'Bullseye: the day\u2019s own number' : KIND_NAME[read.kind]}{read.quiet && <small>A quiet corridor before the elite</small>}
      {v.face2 !== undefined && <small data-second-roll>Second roll: {v.face2}, {KIND_NAME[faceKind(v.face2, v.day).kind]}</small>}</div>}
    {!rolling && onSecond && v.face2 !== undefined && <div className="sv-nudge" role="group" aria-label="Next-Day Delivery: keep either roll">
      {[false, true].map(second => { const f = second ? v.face2! : face; return <button key={String(second)} type="button" data-second={second || undefined} onClick={() => onSecond(second)}
        aria-label={`Keep ${f}: ${KIND_NAME[faceKind(f, v.day).kind]}`}>Keep {f}<br />{KIND_SHORT[faceKind(f, v.day).kind]}</button>; })}
    </div>}
    {!rolling && onOpinion && <button type="button" className="sv-opinion" data-opinion onClick={onOpinion} aria-label="Second Opinion: roll the d20 again and keep either (once a visit)">Second Opinion</button>}
    {!rolling && onNudge && v.face2 === undefined && <div className="sv-nudge" role="group" aria-label={`Red Tape: bend the roll by one (${v.redTape} left)`}>
      {opts.map(o => <button key={o.nudge} type="button" data-spend={o.nudge !== 0 || undefined} data-nudge={o.nudge} onClick={() => onNudge(o.nudge)}
        aria-label={o.nudge === 0 ? `Keep ${face}: ${KIND_NAME[o.kind]}` : `Spend Red Tape: ${o.face}, ${KIND_NAME[o.kind]}`}>
        {o.nudge === 0 ? <>Keep {face}<br />Red Tape {v.redTape}</> : <>{o.nudge < 0 ? '\u22121' : '+1'}: {o.face}<br />{KIND_SHORT[o.kind]}</>}</button>)}
    </div>}
  </>;
}

function IntroCard({ v, seed, read, onSkip }: { v: SiteVisitState; seed: string; read: FightRead | null; onSkip: () => void }) {
  const foe = v.last?.fight?.foes[0];
  if (!foe) return null;
  const kind = v.last!.kind;
  const r = visitRival(v);
  const lord = foe.lord;
  const ceo = foe.role === 'lord' && !lord;
  const acting = ceo && v.day > VISIT.bossDay;
  const portrait = lord ? directorPortraitUrl(lord) : undefined;
  const quote = lord ? LORD_QUOTES[(v.day / VISIT.bossDay - 1) % LORD_QUOTES.length] ?? LORD_QUOTES[0]
    : ceo ? (acting ? ACTING.quote : r.ceo.quote) : foe.cls ? NEMESIS_TEXT.quote : eliteIntro(v, foe);
  const kicker = lord ? `THE LORD · ${r.name.toUpperCase()}` : ceo ? `${acting ? ACTING.title.toUpperCase() : 'THE CEO'} · ${r.name.toUpperCase()}`
    : foe.cls ? `${NEMESIS_TEXT.kicker} · DAY ${v.day}` : kind === 'ambush' ? 'ELITE AMBUSH' : `ELITE · ${r.name.toUpperCase()}`;
  const name = foe.cls ? nemesisIdentity(seed).name : foeName(foe);
  const trait = ceo ? `${phaseLine(v, 1)} Rule: ${r.ceo.rule.name}, ${r.ceo.rule.text.charAt(0).toLowerCase()}${r.ceo.rule.text.slice(1)}`
    : foe.cls ? `Trait: ${NEMESIS_TEXT.traitText}.` : foe.trait ? `Trait: ${foe.trait}, ${traitText(v, foe)}.` : '';
  const tape = tapeUrl();
  return <button type="button" className="sv-intro" data-intro={lord || ceo ? 'lord' : foe.cls ? 'nemesis' : 'elite'} data-ceo={ceo || undefined} onClick={onSkip} aria-label={`${kicker}: ${name}. "${quote}" ${trait} Tap to start the fight.`}>
    <span className="sv-card">
      {tape && <span className="sv-tape" style={{ backgroundImage: `url("${tape}")` }} aria-hidden="true" />}
      <span className="sv-portrait" aria-hidden="true">{portrait ? <img src={portrait} alt="" /> : <span style={{ display: 'block', transform: foe.cls ? undefined : 'scaleX(-1)', width: '100%', height: '100%' }}><FoeSprite foe={foe} index={0} /></span>}</span>
      <span><span className="sv-kicker">{kicker}</span><h3>{name}</h3><q>{quote}</q>
        {trait && <span className="sv-traitline">{trait}</span>}
        {read && <span className="sv-readline" data-read={read.level}>{read.line}</span>}
        <small>{ceo ? `${foe.name ? '' : ''}With ${v.last!.fight!.foes.length - 1 === 1 ? 'one aide' : `${v.last!.fight!.foes.length - 1} aides`}, in the Corner Office.` : foe.cls ? 'Your Nemesis, auditing the same building.' : v.last!.fight!.foes.length > 1 ? 'With one aide.' : 'Alone, and furious about it.'}</small></span>
    </span>
  </button>;
}
/** An elite's trait in words (the rival's data, or a roaming ambush's; an old save's trait name still finds its elite). */
function traitText(v: SiteVisitState, foe: FoeSpec): string {
  return eliteSpecOf(v.chapter, foe)?.traitText ?? 'watch it closely';
}
/** The CEO's phase card between two chained fights (docs/58 §8.3): the new special in one line. */
function PhaseCard({ v, phase, onSkip }: { v: SiteVisitState; phase: 2; onSkip: () => void }) {
  const r = visitRival(v);
  const line = phaseLine(v, phase);
  const quote = ceoPhaseQuote(v);
  return <button type="button" className="sv-intro sv-phasecard" data-phase-card={phase} onClick={onSkip} aria-label={`${line}${quote ? ` "${quote}"` : ''} Tap to go on.`}>
    <span className="sv-card">
      <span className="sv-portrait" aria-hidden="true"><span style={{ display: 'block', transform: 'scaleX(-1)', width: '100%', height: '100%' }}><FoeSprite foe={(v.last!.phases!.find(f => f.phase === 2 && !f.ot) ?? v.last!.fight!).foes[0]!} index={0} /></span></span>
      <span><span className="sv-kicker">PHASE {phase} · {r.ceo.name.toUpperCase()}</span><h3>{(v.day > VISIT.bossDay ? r.ceo.phases[2 - phase] : r.ceo.phases[phase - 1])!.name}</h3>
        {quote && <q data-phase-quote>{quote}</q>}
        <span className="sv-traitline">{line}</span>
        <small>Half the CEO&rsquo;s HP is gone. The rest is personal.</small></span>
    </span>
  </button>;
}

function Banner({ v }: { v: SiteVisitState }) {
  const log = v.last;
  let text = '', tone = 'win', sub = '', said = '';
  if (v.stage === 'over' && v.ended && !v.ended.home) { text = v.ended.partial ? 'PARTIAL REPORT' : 'CLOCKED OUT'; tone = 'gold'; sub = `After day ${v.ended.day}`; }
  else if (v.stage === 'over' && v.ended?.home) {
    text = 'SENT HOME'; tone = 'lose'; sub = `Day ${v.day}`;
    // Sent home by the CEO: its last word under the banner (the copy's victory line; the notes have it too).
    const lead = log?.fight?.foes[0];
    if (log?.kind === 'boss' && lead?.role === 'lord' && !lead.lord) said = visitRival(v).ceo.lines?.victory ?? '';
  }
  else if (log?.fight) {
    text = log.kind === 'boss' ? (log.fight.foes[0]?.lord ? 'LORD DOWN' : 'CEO DOWN') : log.kind === 'elite' || log.kind === 'ambush' ? (log.fight.foes[0]?.cls ? 'NEMESIS DOWN' : 'ELITE DOWN') : 'VICTORY';
    tone = log.kind === 'enemy' ? 'win' : 'gold';
    sub = log.levels ? `Level ${v.level}: pick a skill` : log.kind === 'boss' ? 'The Corner Office is yours to audit' : '';
  }
  if (!text) return null;
  return <div className="sv-banner" data-tone={tone} data-banner={text} role="status"><span className="sv-ribbon">{text}{sub && <span className="sv-sub">{sub}</span>}{said && <span className="sv-sub" data-ceo-word>&ldquo;{said}&rdquo;</span>}</span></div>;
}

export { maxHpOf };
/** K1 bundle pass: the Competitor room starts a ladder trip through this chunk, so the engine and the screen it opens are one download. */
export { startAgentVisit } from '../../engine/siteVisit';
