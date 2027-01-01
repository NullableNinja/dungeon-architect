import { Suspense, lazy, startTransition, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { setDefendHandler, setNavHandler } from './help/runStep'; // H1 h1-021, h1-022, h1-025
import { useOddsVersion } from './useOddsVersion'; // H1 h1-020: read the advice again once its odds are in
import { newCompany, type CompanyState } from '../engine/company';
import { newPlayerCompany } from '../engine/newPlayer'; // v0.8 WP-03
import { clockInOnOpen, stampInterim } from '../engine/firstSession'; // v0.8 WP-03; v0.31 hotfix 006: clock in on open
import { withStaffBanking } from '../engine/staffing'; // v0.8 X-04
import { streakPresence } from '../engine/activeStreak'; // v1.0 W2 R-074: a streak left alone 30 min cools off
import { CONTENT, rankTitle } from '../engine/content';
import { MAX_RANK, UNLOCKS } from '../engine/data';
import { abbreviate } from '../engine/format';
import { decodeSave, loadSave, NEWER_SAVE, V04_SAVE_KEY } from '../engine/save';
// v0.9.2 Team A: one writer per tab (R-001), backups and failed writes (R-004)
import { createCompanyWriter, freeSaveSpace, holdCompanyLock, noteHandover, pruneBackups, requestPersistence, takeHandover, writeBackup, type BackupEntry, type CompanyWriter, type LockLike } from './saveSlot';
import { BackupRestore, SaveFailedBanner, TabLockSheet } from './SaveAlerts';
import { actErrorText } from './act'; // v0.9.2 R-098
import { createSaveScheduler, type SaveScheduler } from './saveScheduler';
import { RankBadge, UiIcon } from './art';
import { FxSprite, MonsterSprite, ThemeArtVars } from './art05';
import { StaffCameo } from './StaffCameo';

import { monsterText } from '../engine/content';
import { DungeonsScreen } from './DungeonsScreen';
import { Explainer, HandbookDrawer, ScreenExplainer, setExplainerVisit } from './help/Help';
import { PreviewHub, previewHubHidden } from './preview/PreviewHub'; // doc 78 §6: the "New in preview" hub (nothing unless a v1.0 switch is on)
import { explainerDue, nextExplainer } from './help/seen';
import { CHESTS, chestPrice } from '../engine/treasury';
import { backStack, useBack } from './nav';
import { GoBar, GoBarSpacer, goList, runGoTask, useGoTask } from './shell/GoBar'; // K1: the case study's ‹ Back · GO · Town bar, the only bar
import { GoHoldCard } from './shell/GoHoldCard'; // H1 h1-059 (redesign C): GO held, why + alternatives
// v0.10 navigation (docs/42_NAVIGATION.md): rooms, the Defend button, Company HQ, focus management
import { EverythingIndex, RoomBack, RoomHeader } from './Navigation';
import { hqGroups, isTabRoot, PARENT, roomOf, targetOfTab, targetOfWhere, type CompanySection, type GearSection, type NavTarget, type Room } from './rooms';
// Package D §4 / Package B §2: the HUD, the menu, the wallet sheet, and Home as the Town
import { coinsFor, Hud } from './shell/Hud'; // the HUD (its WalletSheet is imported below)
import { WalletSheet } from './shell/Hud'; // v1.0 S4's five-currency wallet (Gold, Souls, Red Tape, Partners, Gems); K1: a lazy chunk, opened on a tap
import { HelpMenu } from './help/HelpMenu'; // v1.0 S6: the Menu as the help hub
import type { PageId } from './help/handbookCore';
import { TownScreen } from './town/TownScreen';
import { requestCrew } from './town/requests'; // v1.0 S3: { room: 'hire' } opens the Mixer's Recruit
import { FirstPaycheck } from './hq/FirstPaycheck'; // Package D §6
import { defendState, frontierOf, previewRaid, runDefend, runFix } from './defend';
import { Drawer, OverlayTurn, Stamp } from './paper';
import { TIER, useOverlay } from './shell/overlay'; // Package D §9: the one overlay queue
import { Takeover } from './shell/Popup'; // Package D prototype 07: the pop-up family
import { pushToast, ToastHost } from './shell/Toast';
import { SpeakerHost } from './system/speakerQueue'; // S5: the speaker dialogue pop-up (the card is lazy)
import { prefersReducedMotion } from './juice/motion'; // v1.0 W6: the ceremony's confetti_burst
import { useCues } from './juice/sfx'; // v1.0 B8: the ceremony's own cues
import { DailyBriefingPanel } from './DailyBriefing';
import { requestOrientation } from './help/seen';
import { awaySummary, collectAll, markPresent } from '../engine/away';
import { boardTick, envelopesPending } from '../engine/boardMeeting'; // v1.0 R-061
import { settleNotices } from '../engine/endless/lock'; // v1 E2
import { autoCareers, careerNoticeText, clearCareerNotice } from '../engine/careerAuto'; // v1.0 automatic careers
import { farmFromProjects } from '../engine/endless/runState'; // v1 E2b
import { autoStaff } from '../engine/staffing';
import { dismissOutcome } from '../engine/raid';
// v0.8 WP-05 / WP-11
import { freeClaims } from '../engine/goals';
import { localDateKey } from '../engine/daily';
import { AwaySheet, Odometer, useAwaySheet, useTabRequests } from './AwayGoals';
import { restampRewound } from '../engine/away'; // v0.9.2 R-080
import { CalmContext } from './help/calm'; // v0.9.2 R-023
import { attributeCost, canPromote, rankCap } from '../engine/economy';
import { PromotionCard } from './hq/PromotionCard'; // S5: the promotion ceremony on the kit (Package C C-10's numbers inside)
import { reviewRaids } from '../engine/data05';
import { CORES } from '../engine/types';
import type { Autopilot } from './RaidView';
import { defaultBattleSpeed } from './raid/battleSpeed'; // the lead: board and battle speeds
import type { Currency } from './CurrencySheet'; // v0.8 WP-14 (the wallet sheet is shell/Hud.tsx)
import './v08.css'; // v0.8 QoL
// v0.8 tiered rollout (docs/35_FEATURE_ROLLOUT.md)
import { announceUnlocks, baselineUnlocks, isUnlocked, needsAnyBaseline, setShowAllFeatures, showAllFeatures, type FeatureId, type FeatureWhere } from '../engine/unlocks';
import { UnlockCard } from './Unlocks';
import { anyDrawerOpenNow, useAnyDrawerOpen } from './paper';
import { coachActive } from './help/seen';
import { SpotlightHost, startTour, useTour } from './guide/Spotlight'; // v1.0 W4 R-050
import { StoryHost } from './bestiary/dossier/StoryHost'; // v1.0 E4b
import { featureOn } from '../engine/features'; // v1.0 doc 78 §3.3
// v1.0 E6 docs/74: the Dungeon 1 walkthrough, its own chunk, loaded only for a company in the walkthrough (it draws nothing otherwise).
const IntroLayer = lazy(() => import('./intro/IntroLayer').then(m => ({ default: m.IntroLayer })));
const ActsLayer = lazy(() => import('./acts/ActsLayer').then(m => ({ default: m.ActsLayer }))); // C3 docs/90: the acts' copy stays out of the entry
import { actsSync } from '../engine/acts/sync'; // C3
import { actsOn } from '../engine/acts/state'; // C3
import { introActive, introAllows, introSync } from '../engine/intro/progress'; // v1.0 E6 (introAllows: the unlock memo waits, S6)
import { readyForNext } from '../engine/progression'; // doc 72 §7.3: "What should I do next?" ranks Ready for Dungeon N first (read only while the Menu is open)
import { departmentTour } from './guide/tours';
import { guideFree, useGuideHolder, useGuideQuiet, useGuideTurn } from './guide/queue'; // v1.0 W4 R-023; K1: E6's quiet period

/** Phone Back: leave raid mode for HQ (the raid keeps its place). */
function RaidBack({ onBack }: { onBack: () => void }) { useBack(true, onBack); return null; }
import type { Act } from './act';
import { CompanyScreen, CrewScreen, GearScreen, BranchOfficesScreen, CompetitorScreen, HqDeskScreen, NoticeBoardScreen, TavernPageScreen, prefetchScreens, screenReady, useScreenLoads } from './lazyScreens'; // perf audit: per-tab chunks
import './gear.css';
import { buzz, play, setHapticsEnabled, setSoundEnabled } from './sound';
import { MUSIC_DEFAULT_VOLUME, setMusicSettings, useMusic, useStinger } from './music'; // doc 77: background music (the synths are a lazy chunk)
import { ROOM_MUSIC, raidMusic } from './music/routes';
import { dungeonOf, gatesFor } from '../engine/dungeon';
import { BUILD, buildLabel } from './buildInfo';
import { YourStats } from './juice/YourStats'; // v1 juice R-067
import { DeviceStatus, SaveCode, UpdateToast } from './platform/Platform'; // v1.0 W8 (docs/46_PLATFORM.md)
import { cleanFont, cleanSize, TextSettings, useTextPrefs, type FontChoice, type TextSize } from './a11y/textPrefs'; // v1.0 W5 R-042
import { BOARD_PREFS, cleanBoardPref, setBoardPref, type BoardPref } from './board/boardPref'; // v0.12
import { announce, ensureLiveRegion } from './a11y/announce'; // v1.0 W5 R-087
// v1.0 polish (docs/43 W3/W4): the shift report (R-026), Tips & memos replays and the New departments tray (R-057)
import { ShiftReportCard, useShift } from './polish/ShiftReport';
import { NewDepartmentsTray } from './polish/TipsArchive';
import { markVisited, onReplay } from './polish/memoLog';
import { FIRST_HOME_TOUR } from './guide/tours';
import { emptyBossDesk } from './guide/Cues';
import { featureUnlock } from '../engine/unlocks';
import { contextDue, memoPick, queueRest, queueSkipped, SKIP_QUEUED_MARK, type Place } from '../engine/unlockQueue'; // K1: the unlock memo paced
// Package D (docs/proposals/pkg-D §2): the feel library and the system's primitives
import { cleanMotion, installPress, motionMode, recentPress, setMotionChoice, type MotionChoice } from './system/feel';
import { collect as collectFx } from './system/collect'; // Package D §6: collect and the odometer
import { ladderRoot, useLadder } from './system/ladder'; // Package D §7: the reward ladder
import { Segment } from './system/primitives';
import { clockOf, liveEventsTick } from './liveEvents/eager'; // v1.0 E3 live events: a stub; the tick loads lazily while the switch is on (bundle budget)
import { LiveEventsHost } from './liveEvents/LiveEventsHost';
import { finishBuildingUpgrades } from '../engine/buildingsCore'; // H1 h1-035 docs/92 (h1-040: the entry's part)

/** The v0.9 tab names: badges, explainers and the lazy chunks still key on them (rooms.ts maps them to rooms). */
type Tab = 'home' | 'crew' | 'gear' | 'hire' | 'company';
const TAB_OF: Record<Room, Tab | null> = { town: null, dungeons: 'home', crew: 'crew', gear: 'gear', hire: 'hire', company: 'company', hq: null, branches: null, competitor: null, notices: null, tavern: null };
const NO_MARKS: Partial<Record<Tab, boolean>> = {}; // raid mode: no bar on screen (perf-001)
const IN_RAID = Symbol('in raid'); // the Defend read's deferred value while a raid exists (perf-001), and before its first read (perf-003)
const DEFER_FIRST_READ = typeof ResizeObserver === 'function' && typeof requestAnimationFrame === 'function';
/* v0.8 WP-11: red dots mean only "something free to claim" (designer brief): supervisor income worth collecting or a
   finished Briefing objective (both on Home), a free hire, a Case Files page reward (Company). Nothing else gets a dot. */
function badges(c: CompanyState, now: number): Partial<Record<Tab, boolean>> {
  // v0.8 rollout: no dot for a department the player cannot see yet (the Briefing, Case Files).
  const b = freeClaims(isUnlocked(c, 'daily_briefing') ? c : { ...c, daily: null }, now, localDateKey(new Date(now)));
  return { ...b, company: (b.company && isUnlocked(c, 'case_files')) || companyBadge(c) || (isUnlocked(c, 'board_meetings') && envelopesPending(c, now) > 0) }; // v1.0 R-061: a sealed envelope is free to open (v0.31: so is answering an opened letter)
}
/**
 * v0.9.2 R-012 (DANA-09): the Company tab is badged while a training level costs nothing (the first level of each
 * attribute at every rank) or a promotion is ready, so the free levels are found without a hint.
 */
export function companyBadge(c: CompanyState): boolean {
  const cap = rankCap(c.rank);
  const freeLevel = CORES.some(core => c.attributes[core] + 1 <= cap && attributeCost(c.attributes[core] + 1, c.rank) === 0);
  const promotion = c.rank < MAX_RANK && canPromote(c.attributes, c.rank) && c.counters.raidsWon >= reviewRaids(c.rank);
  return freeLevel || promotion;
}
/** v0.9.2 R-052 (REX-05): how long a level-up toast stays; a timer removes it when no animation ends (reduced motion). */
export const LEVELUP_MS = 2600;
/** One level-up toast: leaves on its animation's end, or on a timer when animations are off. */
export function LevelUpToast({ onDone, children }: { onDone: () => void; children: ReactNode }) {
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => { const t = window.setTimeout(() => done.current(), LEVELUP_MS + 200); return () => window.clearTimeout(t); }, []);
  return <div className="v5-levelup" onAnimationEnd={() => done.current()}>{children}</div>;
}
/* end v0.8 WP-11 */
/** Package D §9: three level-ups at once are one toast. */
const levelUpLine = (n: number, names: string[]) => `${n} level-ups · ${[...new Set(names)].slice(0, 3).join(', ')}`;
export const SETTINGS_KEY = 'dungeon-architect:v04:settings';
const AUTOPILOTS: readonly string[] = ['off', 'roll', 'path', 'continue'] satisfies Autopilot[];
/**
 * Saved settings (sound, vibration, speed and the autopilot mode). v0.8 WP-09: the autopilot mode survives a reload,
 * so a reload mid-Auto-continue resumes Auto-continue; an unknown stored mode falls back to Off.
 */
export function readSettings(storage?: Pick<Storage, 'getItem'>): { sound: boolean; haptics: boolean; speed: number; battleSpeed: number; autopilot: Autopilot; font: FontChoice; textSize: TextSize; board: BoardPref; motion: MotionChoice | null; music: boolean; musicVolume: number } {
  const base = { sound: true, haptics: true, speed: 1, battleSpeed: 2, autopilot: 'off' as Autopilot, font: 'hand' as FontChoice, textSize: 'normal' as TextSize, board: 'diorama' as BoardPref, motion: null as MotionChoice | null, music: true, musicVolume: MUSIC_DEFAULT_VOLUME };
  try {
    const raw = JSON.parse(storage?.getItem(SETTINGS_KEY) ?? '{}') as Record<string, unknown>;
    const saved = { ...base, ...raw };
    // v1.0 W5 R-042: the text options (an unknown stored value falls back to the default, like the autopilot mode)
    saved.font = cleanFont(saved.font); saved.textSize = cleanSize(saved.textSize);
    saved.board = cleanBoardPref(saved.board); // v0.12 Settings › Board
    // The lead (Tommy: "1× is daunting" in battle): `speed` is the board's; fights have `battleSpeed` (default 2×). A save from
    // before the split keeps its board speed and fights at max(old speed, 2×).
    // The lead (Tommy): the board has 1× and 2× only; a stored board 4× becomes 2× (its fights keep the 4×, below).
    saved.speed = typeof raw.speed === 'number' && raw.speed > 2 ? 2 : saved.speed;
    saved.battleSpeed = typeof raw.battleSpeed === 'number' && Number.isFinite(raw.battleSpeed) && raw.battleSpeed > 0 ? raw.battleSpeed : defaultBattleSpeed(typeof raw.speed === 'number' ? raw.speed : 1);
    saved.motion = cleanMotion(saved.motion); // Package D: Settings › Motion; unset follows the OS
    // Doc 77: Settings › Music (a save from before music has neither key: on, at the low default volume)
    saved.music = typeof saved.music === 'boolean' ? saved.music : true;
    saved.musicVolume = typeof saved.musicVolume === 'number' && Number.isFinite(saved.musicVolume) ? Math.min(1, Math.max(0, saved.musicVolume)) : MUSIC_DEFAULT_VOLUME;
    return AUTOPILOTS.includes(saved.autopilot) ? saved : { ...saved, autopilot: 'off' };
  } catch { return base; }
}
const freshSeed = () => `company-${Array.from(crypto.getRandomValues(new Uint32Array(2)), w => w.toString(16)).join('')}`;

/** v1.0 E2/E2b (docs/71 §5): an Endless slice without its Overtime farm takes Special Projects' tickets and best floor, once. */
const overtimeFarm = (c: CompanyState, now: number): CompanyState => (c.endless && !c.endless.farm ? { ...c, endless: { ...c.endless, farm: farmFromProjects(c.projects, now) } } : c);
/** The save as loaded when a rival-ladder farm was running (the absence is measured on it; taken once). */
let farmOpen: { loaded: CompanyState; at: number } | null = null;
function initial(): { company: CompanyState; error: string | null } {
  if (typeof window === 'undefined') return { company: newCompany('ssr'), error: null };
  const loaded = loadSave(window.localStorage);
  if (loaded.status === 'ok') {
    const at = Date.now();
    if (loaded.company.rivalLadder?.farm) farmOpen = { loaded: loaded.company, at }; // rival ladder Farm mode: credited after the first screen (below)
    return { company: clockInOnOpen(settleNotices(overtimeFarm(loaded.company, at), at), at), error: null }; // v1 E2: ended Endless notices release on load
  }
  if (loaded.status === 'error') return { company: newPlayerCompany(freshSeed()), error: loaded.message }; // v0.8 WP-03
  return { company: newPlayerCompany(freshSeed()), error: null }; // v0.8 WP-03
}

/** K1: the buildings a room teaches queued departments for (engine/unlockQueue.ts Place; "Show me" for hiring lands in Crew). */
function placesOfRoom(r: Room): Place[] {
  switch (r) {
    case 'dungeons': return ['home'];
    case 'crew': return ['crew', 'hire'];
    case 'hire': case 'tavern': return ['hire'];
    case 'gear': return ['gear'];
    case 'hq': case 'company': return ['company'];
    case 'town': return ['town'];
    default: return [];
  }
}

export function V04App() {
  // v0.9.2 R-001: this tab's save writer, made before the company loads so both see the same stored revision.
  const [writer] = useState<CompanyWriter | null>(() => (typeof window === 'undefined' ? null : createCompanyWriter(window.localStorage)));
  const [{ company, error: loadError }, setState] = useState(initial);
  // Rival ladder Farm mode (≤ 8 h away): its module loads lazily (the entry chunk's budget) and credits the absence once.
  useEffect(() => {
    const f = farmOpen; farmOpen = null;
    if (f) void import('../engine/rivalLadderFarm').then(m => setState(s => ({ ...s, company: m.farmOnOpen(s.company, f.loaded, f.at) })));
  }, []);
  // v0.10 navigation (docs/42): the room on screen. Package D / B: Home is the Town (the root); the Tavern, Gear and
  // Company are drill-ins that go back to where they were opened from (`back`).
  // K1 GO bar (case study rule 1): the game opens to the Town, always, even mid-raid (GO offers "Resume raid").
  const [room, setRoomNow] = useState<Room>('town');
  const [back, setBack] = useState<Room | null>(null);
  // Playtest audit: every room opens at its top (the shared scroller kept the last room's scroll, e.g. Gear opened at the
  // bottom). v1.0 W8/W5 (docs/47 §7): the reset happens on the OLD room, before the new one renders. It used to run in a
  // layout effect after the commit, which forced a synchronous layout of the whole new room (~140 ms of a first Crew open
  // on the 20 h save at 4x CPU); now the browser lays the new room out once, in its own frame.
  const content = useRef<HTMLDivElement>(null);
  const setRoom = useCallback((to: Room) => { content.current?.scrollTo?.(0, 0); setRoomNow(to); }, []);
  // v1.0 UX pass 2 (readiness #5): each room visit may show one first-time explainer, no more. Counted during render, so
  // the new room's first render already reads the new visit (idempotent).
  const visit = useRef({ room, n: 0 });
  if (visit.current.room !== room) visit.current = { room, n: visit.current.n + 1 };
  setExplainerVisit(`${room}:${visit.current.n}`);
  const tab = TAB_OF[room]; // the v0.9 tab name of this room (null on Company HQ)
  const [companySection, setCompanySection] = useState<{ id: CompanySection; key: number; from: Room } | null>(null);
  /** A building page's section to land on (NavTarget.section): scrolled to once its `data-section` element is drawn. */
  const [pageSection, setPageSection] = useState<{ id: string; key: number } | null>(null);
  const [shellSheet, setShellSheet] = useState<'briefing' | 'everything' | 'handbook' | null>(null);
  const [bookPage, setBookPage] = useState<PageId | undefined>(undefined); // v1.0 S6: the Menu's search opens a Handbook page
  const [raidOpen, setRaidOpen] = useState(false);
  // A NEW raid (new seed) opens raid mode; returning to HQ mid-raid stays in HQ until Return. A saved raid waits on GO.
  const lastRaid = useRef<string | undefined>(company.raid?.seed);
  useEffect(() => { const seed = company.raid?.seed; if (seed && seed !== lastRaid.current) setRaidOpen(true); lastRaid.current = seed; }, [company.raid?.seed]);
  // Package D §9: toasts go through the one overlay queue (shell/Toast.tsx); children still call onNotice(text).
  const setToast = useCallback((text: string | null) => { if (text) pushToast(text); }, []);
  const [ceremony, setCeremony] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [wallet, setWallet] = useState<Currency | null>(null); // v0.8 WP-14
  const [gearSection, setGearSection] = useState<{ tab: GearSection; key: number }>({ tab: 'inventory', key: 0 }); // v0.8 rollout: "Show me"
  // v0.12: the Board setting is also a store BoardStage reads; set before any board mounts, then on every change.
  // Perf (change 20261225-claude-perf-001): Sound and Vibration apply here too, before the first screen mounts. Child effects
  // run before this component's own, so the Town's street bed was synthesised on every start even with Sound off.
  const [settings, setSettings] = useState(() => { const s = readSettings(typeof window === 'undefined' ? undefined : window.localStorage); setBoardPref(s.board); setSoundEnabled(s.sound); setHapticsEnabled(s.haptics); setMusicSettings({ sound: s.sound, music: s.music, volume: s.musicVolume }); return s; });
  const saveBlocked = useRef(!!loadError);
  // v0.9.2 R-001: 'elsewhere' while another tab owns the company (this one is read-only); R-004: the last failed write.
  const [tabMode, setTabMode] = useState<'live' | 'elsewhere'>('live');
  const live = useRef(true);
  const goElsewhere = useCallback(() => { live.current = false; writer?.markStale(); setTabMode('elsewhere'); }, [writer]);
  const [saveError, setSaveError] = useState<string | null>(null);

  useTextPrefs(settings.font, settings.textSize); // v1.0 W5 R-042: readable font and text size on <html>
  // Package D: the motion mode on <html data-motion> before the first paint, and the one press listener.
  if (typeof document !== 'undefined' && document.documentElement.dataset.motion !== motionMode()) setMotionChoice(settings.motion);
  useEffect(() => { setMotionChoice(settings.motion); }, [settings.motion]);
  useEffect(() => { installPress(); }, []);
  // NavTarget.section: the page may be a lazy chunk, so look for its section for up to 3 s, then scroll it into view once
  useEffect(() => {
    if (!pageSection || typeof document === 'undefined') return;
    let tries = 0, timer = 0;
    const find = () => {
      const el = document.querySelector(`[data-section="${pageSection.id}"]`);
      if (el) { el.scrollIntoView?.({ block: 'start' }); return; }
      if (++tries < 30) timer = window.setTimeout(find, 100);
    };
    find();
    return () => window.clearTimeout(timer);
  }, [pageSection, room]);
  useEffect(() => { setSoundEnabled(settings.sound); setHapticsEnabled(settings.haptics); setMusicSettings({ sound: settings.sound, music: settings.music, volume: settings.musicVolume }); try { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* storage full: settings stay in memory */ } }, [settings]);
  // perf audit: coalesced saves (one write after a quiet moment; flushed when the page is hidden or closed).
  const saver = useRef<SaveScheduler<CompanyState> | null>(null);
  useEffect(() => {
    const s = createSaveScheduler<CompanyState>(c => {
      const r = writer?.write(c);
      if (!r || r.ok) { setSaveError(null); return; }
      if (r.reason === 'stale') goElsewhere(); else setSaveError(r.error);
    });
    saver.current = s;
    return () => { s.dispose(); saver.current = null; };
  }, []);
  // v0.9.2 R-001: nothing is written until this tab holds the company (the lock, or at once without Web Locks).
  const granted = useRef(false);
  const latest = useRef(company);
  latest.current = company;
  useEffect(() => {
    if (saveBlocked.current || !granted.current) return;
    saver.current?.schedule(company);
  }, [company]);
  useEffect(() => { prefetchScreens(); }, []); // perf audit: fetch the tab chunks once Home has painted
  // v0.9.2 R-066: the tab title names the game, not an old milestone.
  useEffect(() => { document.title = 'Dungeon Architect'; }, []);
  // v0.9.2 R-080 (REX-03): after a device clock correction, supervisors stamped in the "future" are re-stamped to now on
  // open and on resume (claimIncome pays nothing and records the X-08 debt), so income, the haul sheet and Collect all
  // come back instead of waiting for real time to catch up. Silent bookkeeping: no sound, no vibration.
  useEffect(() => {
    const fix = () => setState(cur => { const next = restampRewound(cur.company, Date.now()); return next === cur.company ? cur : { ...cur, company: next }; });
    fix();
    const resume = () => { if (document.visibilityState === 'visible') fix(); };
    document.addEventListener('visibilitychange', resume);
    return () => document.removeEventListener('visibilitychange', resume);
  }, []);
  // v0.9.2 R-001: one tab runs the company. Web Locks pick it where supported; another tab's save (the storage event)
  // or a newer stored revision (writer.write) makes this tab read-only too.
  const lock = useRef<{ steal(): void; release(): void } | null>(null);
  /** Move the company into this tab: drop this tab's pending (stale) write, load the newest save and claim it at once. */
  const takeOver = useCallback(() => {
    if (!writer) return;
    saver.current?.cancel();
    const adopted = writer.adopt();
    live.current = true; granted.current = true; setTabMode('live');
    if ('error' in adopted) { saveBlocked.current = true; setState(cur => ({ ...cur, error: adopted.error })); return; }
    const company = clockInOnOpen(adopted.company ?? latest.current, Date.now());
    saveBlocked.current = false;
    if (adopted.company) setState({ company, error: null });
    // Writing now bumps the revision, so a late write from the tab that just lost the company is refused.
    const r = writer.write(company);
    if (!r.ok && r.reason === 'failed') setSaveError(r.error);
  }, [writer]);
  // v1.0 QA V1-07: a reload of the tab that runs the company (the update toast's Reload, or the browser's) takes it back
  // from a tab that was queued behind it; the note lives in this tab's sessionStorage, read once at start-up.
  const session = () => { try { return window.sessionStorage; } catch { return undefined; } };
  const reclaim = useRef<boolean | null>(null);
  if (reclaim.current === null) reclaim.current = typeof window !== 'undefined' && takeHandover(session(), Date.now());
  useEffect(() => {
    const leave = (e: PageTransitionEvent) => { if (!e.persisted && live.current && granted.current) noteHandover(session(), Date.now()); };
    window.addEventListener('pagehide', leave);
    return () => window.removeEventListener('pagehide', leave);
  }, []);
  useEffect(() => {
    const locks = (navigator as Navigator & { locks?: LockLike }).locks;
    let pendingTakeOver = 0;
    const again = !!reclaim.current; reclaim.current = false;
    const held = holdCompanyLock(locks, {
      onGranted: afterWait => {
        // After a wait or a steal, give the tab that let go a moment to flush its last change first.
        if (afterWait) { pendingTakeOver = window.setTimeout(takeOver, 250); return; }
        granted.current = true;
        if (!saveBlocked.current) saver.current?.schedule(latest.current);
      },
      onBlocked: goElsewhere,
      onLost: () => { saver.current?.flush(); goElsewhere(); }, // "Use it here" in another tab: save what this tab has, then step aside
    }, { reclaim: again });
    lock.current = held;
    const onStorage = (e: StorageEvent) => { if (e.storageArea === window.localStorage && writer?.noteStorage(e.key, e.newValue)) goElsewhere(); };
    window.addEventListener('storage', onStorage);
    return () => { window.clearTimeout(pendingTakeOver); window.removeEventListener('storage', onStorage); held.release(); lock.current = null; };
  }, [writer, takeOver, goElsewhere]);
  // v0.9.2 R-004: drop the crash backups older builds piled up, and ask the browser to keep the save.
  useEffect(() => { try { pruneBackups(window.localStorage); } catch { /* storage unavailable */ } void requestPersistence(navigator.storage); }, []);
  const freeSpace = () => { try { freeSaveSpace(window.localStorage); } catch { /* best effort */ } saver.current?.schedule(company, true); };
  useEffect(() => { ensureLiveRegion(); }, []); // v1.0 W5 R-087: the one live region exists before anything is said

  const act: Act = useCallback((fn, sfx) => {
    setState(current => {
      if (!live.current) return current; // v0.9.2 R-001: read-only while another tab owns the company
      try {
        const now = Date.now();
        let next = finishBuildingUpgrades(autoCareers(settleNotices(actsSync(introSync(liveEventsTick(current.company, boardTick(markPresent(stampInterim(withStaffBanking(streakPresence(current.company, now), fn, now), now), now), now), clockOf(new Date(now)), now))), now)), now); // H1 h1-035 docs/92: due building levels finish // C3: actsSync after introSync // v1.0: autoCareers (Tommy: the first path is automatic); v1.0 E3: liveEventsTick; v1 E2: settleNotices; v1 E6: introSync; v1.0 R-061: a Board Meeting envelope that arrived is put on the desk; v1.0 readiness #1: the offline taper waits while you play; v0.8 WP-03: the Interim Supervisor clocks in; v0.8 X-04: station changes bank first
        // v1.0 automatic careers: one notice for every monster that started a career, then it is cleared.
        const careerText = careerNoticeText(next, m => m.name ?? monsterText(m.type).name);
        if (careerText) { window.setTimeout(() => pushToast(careerText), 0); next = clearCareerNotice(next); }
        if (next.rank > current.company.rank) window.setTimeout(() => setCeremony(next.rank), 0);
        const grown = next.monsters.filter(m => (current.company.monsters.find(x => x.uid === m.uid)?.level ?? m.level) < m.level);
        const levelled = grown.length > 0;
        // Package D §9: level-ups are toasts with one key, so three at once collapse into "3 level-ups · …".
        if (levelled) window.setTimeout(() => { for (const m of grown.slice(0, 3)) { const name = m.name ?? monsterText(m.type).name; pushToast(`${name} reached level ${m.level}`, { key: 'levelup', name, face: <MonsterSprite look={m.look} type={m.type} pose="action" /> }); } }, 0);
        if (sfx) play(levelled ? 'level' : sfx);
        buzz(8);
        return { ...current, company: next };
      } catch (cause) {
        const text = actErrorText(cause); // v0.9.2 R-098: a double activation is silent; internal errors get friendly copy
        if (text !== null) { window.setTimeout(() => setToast(text), 0); play('miss'); }
        return current;
      }
    });
  }, []);

  // v1.0 automatic careers: a load that gave monsters their first path (save.ts repair) announces it once, on open.
  useEffect(() => { if (company.careerNotice?.length) act(c => c); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function resetCompany() {
    if (!window.confirm('Start a brand-new company? Your current progress on this device will be replaced.')) return;
    saver.current?.flush();
    try { const raw = window.localStorage.getItem(V04_SAVE_KEY); if (raw) writeBackup(window.localStorage, raw); } catch { /* best effort */ } // v0.9.2 R-004: kept with the newest 3
    saveBlocked.current = false;
    setState({ company: newPlayerCompany(freshSeed()), error: null }); // v0.8 WP-03
    setSettingsOpen(false); setRoom('town'); setBack(null);
  }

  /** v0.9.2 R-004: restore a backup from Settings (the current save is backed up first, so this can be undone). */
  function restoreBackup(b: BackupEntry) {
    let restored: CompanyState;
    try { restored = decodeSave(window.localStorage.getItem(b.key) ?? ''); } catch (e) { setToast(`That backup can’t be read (${(e as Error).message}).`); return; }
    if (!window.confirm(`Restore this backup (${b.summary ?? 'company'})? Your current company is backed up first.`)) return;
    saver.current?.flush();
    try { const raw = window.localStorage.getItem(V04_SAVE_KEY); if (raw) writeBackup(window.localStorage, raw); } catch { /* best effort */ }
    saveBlocked.current = false;
    setState({ company: clockInOnOpen(restored, Date.now()), error: null });
    setSettingsOpen(false); setRoom('town'); setBack(null);
  }
  /** v1.0 W8: Settings › Save code › Replace my company (confirmed in the panel; the current save is backed up first). */
  function importCompany(imported: CompanyState) {
    saver.current?.flush();
    try { const raw = window.localStorage.getItem(V04_SAVE_KEY); if (raw) writeBackup(window.localStorage, raw); } catch { /* best effort */ }
    saveBlocked.current = false;
    setState({ company: clockInOnOpen(imported, Date.now()), error: null });
    setSettingsOpen(false); setRoom('town'); setBack(null);
    setToast('Save code imported. Welcome back!');
  }
  // v0.9.2 Team A: the other-tab sheet covers the whole app (fixed, at the root); the failed-save banner sits in the content.
  const tabLock = tabMode === 'elsewhere' && <TabLockSheet onUseHere={() => { play('tap'); if (lock.current) lock.current.steal(); else takeOver(); }} />;
  const saveFailed = saveError && !saveBlocked.current && tabMode === 'live' && <SaveFailedBanner error={saveError} onFreeSpace={freeSpace} />;
  useScreenLoads(); // v0.9.2 R-099: re-render when a tab chunk arrives (its explainer waits for it)

  const raidMode = !!company.raid && raidOpen;
  // Doc 77: the music follows the room; a raid on screen (its boss fights, forks and alarms) and the menus outrank it.
  const raidTune = raidMode && company.raid ? raidMusic(company.raid, (() => { try { return gatesFor(dungeonOf(company, company.raid.dungeon)); } catch { return undefined; } })()) : null;
  useMusic(ROOM_MUSIC[room]);
  useMusic(raidTune?.state ?? null, raidTune?.intensity ?? 0);
  useMusic(settingsOpen || shellSheet ? 'menu' : null);
  // Package D §9: the one overlay queue. Settings is the player's own sheet (the shared Drawer); the promotion is a
  // takeover (shell/Popup.tsx) that holds the screen; the memo and the shift report are popups that wait for whatever is up.
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const closeCeremony = useCallback(() => setCeremony(null), []);
  /**
   * v0.10 navigation: every link goes through here (bar, HQ, the Everything index, "Show me", goal cells, the wallet
   * sheet). It leaves raid mode (the raid keeps its place; Defend resumes it), opens the room, then the section or sheet.
   */
  const roomRef = useRef(room); roomRef.current = room;
  const go = useCallback((target: NavTarget) => {
    // { room: 'headoffice' } is Head Office, the hq room. v1.0 S3: { room: 'hire' } (old links, the help, goals) is the
    // Monster Mixer's Recruit section; the Tavern is S5's `tavern` room.
    if (target.room === 'hire') requestCrew('recruit');
    const t = { ...target, room: target.room === 'hire' ? 'crew' as const : roomOf(target.room) };
    play('tap'); setRaidOpen(false);
    // A drill-in remembers where it was opened from (Crew's Hire, HQ's Gear, the Town's Forge); a tab root forgets.
    setBack(isTabRoot(t.room) ? null : roomRef.current !== t.room ? roomRef.current : PARENT[t.room]);
    if (t.gear) setGearSection(g => ({ tab: t.gear!, key: g.key + 1 }));
    setCompanySection(cur => (t.company ? { id: t.company, key: (cur?.key ?? 0) + 1, from: roomRef.current } : null));
    setPageSection(cur => (t.section ? { id: t.section, key: (cur?.key ?? 0) + 1 } : null));
    setRoom(t.room);
    if (t.sheet === 'settings') setSettingsOpen(true);
    else if (t.sheet) setShellSheet(t.sheet);
  }, []);
  // K1 GO bar (navigation case study, Phase 1): Town from anywhere in one tap. The app's own sheets close, the Menu
  // remounts closed (townKey), and a room's own sheets close with the room.
  const [townKey, setTownKey] = useState(0);
  const toTown = useCallback(() => {
    play('tap'); backStack.popAll(); // audit P-01: Town closes every overlay that registered for Back (Events, the preview menu, …)
    setShellSheet(null); setSettingsOpen(false); setWallet(null); setCompanySection(null); setRaidOpen(false);
    setTownKey(k => k + 1); setBack(null); setRoom('town');
  }, []);
  const up = useCallback((to: Room) => { play('tap'); setCompanySection(null); setBack(isTabRoot(to) ? null : PARENT[to]); setRoom(to); }, []);
  const upTo: Room | null = room === 'town' ? null : isTabRoot(room) ? 'town' : back ?? PARENT[room];
  // v0.8 WP-11: the dots follow the clock too (income becomes "worth collecting" while you look at the screen).
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setClock(Date.now()), 60_000); return () => window.clearInterval(t); }, []);
  // Perf (C10, docs/65 B20, change 20261225-claude-perf-001): the bar's dots, HQ's quick jobs and the memo queue are
  // shell-only reads. Raid mode shows no shell, so they wait until it closes instead of running on every raid step.
  const marks = useMemo(() => (raidMode ? NO_MARKS : badges(company, clock)), [raidMode, company, clock]);
  // v0.8 WP-05: the "While you were away" sheet on open and on resume; WP-11: the goals strip can switch tabs.
  const [awayOpen, closeAway] = useAwaySheet(company);
  // v1.0 QA V1-09: the away sheet takes its turn in the guidance queue (one voice at a time), and a raid's Incident
  // Report waits under it (CalmContext `away`), so the two never stack on resume.
  useGuideTurn('away', 'away', awayOpen); // explainers and tours wait while it is up; it is shown by the overlay queue below (Package D §9)
  useTabRequests(t => go(targetOfTab(t)));
  /* end v0.8 WP-05 */
  // v0.8 rollout: a save the rollout has not looked at yet opens what it already has silently (no flood of cards).
  // Silent bookkeeping, not a player action: no sound, no vibration.
  useEffect(() => { if (needsAnyBaseline(company)) setState(cur => ({ ...cur, company: baselineUnlocks(cur.company) })); }, [company]); // v1.0 B7: and the explain-only memos
  // The "New department opened" memo waits for a calm moment: no raid on screen, no statement, no tour, no other
  // drawer or overlay. E6 (via S6): during the Dungeon 1 walkthrough the unlock memo waits (it is the only guide voice).
  // K1 (the lead's ruling, 2026-12-27; engine/unlockQueue.ts): one memo per moment (app start, a return to Town, a raid
  // end, or reaching a building) and one department per memo (two only from one building). A pop-up memo carries the
  // most relevant new department and queues the rest; a queued one is taught once at its own place (Incidents at a raid
  // end); every unread one waits in the Notice Board's Memos. Closing a memo in any way files all it carried.
  const memoAllowed = !raidMode && introAllows(company, 'unlock_memos');
  const drawerOpen = useAnyDrawerOpen();
  const [memo, setMemo] = useState<FeatureId[]>([]);
  // v1.0 W4 (R-023): the memo also waits its turn in the guidance queue (no tour or explainer up), and holds it while open.
  const guide = useGuideHolder(), touring = useTour() !== null;
  // K1: E6's post-clear quiet period (guide/queue.ts setGuideQuiet) holds every memo; the waiting moment fires when it ends.
  const hush = useGuideQuiet();
  const calm = !hush && !raidMode && !(room === 'dungeons' && company.lastOutcome) && !coachActive(company) && ceremony === null && !settingsOpen && !awayOpen && wallet === null && !touring && (guide === null || guide.kind === 'memo');
  useGuideTurn('memo', 'unlocks', memo.length > 0);
  // The moment a memo may use: the app opening, each arrival in a room, and each raid end. One memo uses it up.
  const [moment, setMoment] = useState<{ kind: 'start' | 'arrive' | 'raid_end'; room: Room; n: number }>({ kind: 'start', room, n: 0 });
  const lastRoom = useRef(room), wasRaid = useRef(!!company.raid);
  useEffect(() => {
    if (room !== lastRoom.current) { lastRoom.current = room; setMoment(m => ({ kind: 'arrive', room, n: m.n + 1 })); }
  }, [room]);
  useEffect(() => {
    const now = !!company.raid;
    if (wasRaid.current && !now) setMoment(m => ({ kind: 'raid_end', room: roomRef.current, n: m.n + 1 }));
    wasRaid.current = now;
  }, [company.raid]);
  // Skip the tour: what it opens goes quietly to the inbox (no memo).
  useEffect(() => { if (company.intro?.skipped && !needsAnyBaseline(company) && !company.seen?.includes(SKIP_QUEUED_MARK)) setState(cur => ({ ...cur, company: queueSkipped(cur.company) })); }, [company]);
  const usedMoment = useRef(-1);
  const popupIds = memoAllowed && (moment.kind !== 'arrive' || moment.room === 'town') ? memoPick(company) : []; // pop-ups: start, Town, raid end
  const ctxIds = memoAllowed && !popupIds.length && moment.kind !== 'start'
    ? contextDue(company, moment.kind === 'raid_end' ? { kind: 'raid_end' } : { kind: 'place', places: placesOfRoom(moment.room) }) : [];
  const dueKey = `${moment.n}|${(popupIds.length ? popupIds : ctxIds).join(',')}`;
  useEffect(() => {
    const [n, ids] = dueKey.split('|') as [string, string];
    if (memo.length || !ids || !calm || drawerOpen || !memoAllowed || usedMoment.current === Number(n)) return;
    const t = window.setTimeout(() => {
      if (anyDrawerOpenNow() || !guideFree('memo', 'unlocks')) return;
      const show = ids.split(',') as FeatureId[];
      usedMoment.current = Number(n);
      setMemo(show);
      setState(cur => ({ ...cur, company: queueRest(cur.company, show) })); // silent bookkeeping: the rest wait at their place
    }, 700);
    return () => window.clearTimeout(t);
  }, [memo.length, dueKey, calm, drawerOpen, memoAllowed]);
  const closeMemo = () => { const ids = memo; setMemo([]); act(c => announceUnlocks(c, ids)); };
  // v1.0 W4 (R-050, JUN-01): "Show me" lands on a Spotlight over that department's control (through go(), so rooms and
  // sections line up). K1: from the memo it files everything the memo carried (it never comes back); from the Notice
  // Board's inbox it files its own row.
  const showMe = (where: FeatureWhere, id: FeatureId) => {
    const ids = [...memo, id];
    setMemo([]); act(c => markVisited(announceUnlocks(c, ids), [id])); go(targetOfWhere(where)); // v1.0 polish R-057: visited
    const steps = departmentTour(id);
    if (steps.length) startTour({ id: `dept:${id}`, steps });
  };
  const memoShown = useOverlay('memo', 'popup', memo.length > 0);
  const unlockMemo = memo.length > 0 && <UnlockCard company={company} ids={memo} onDone={closeMemo} onShow={showMe} />;
  /* end v0.8 rollout */
  // ---------- v1.0 polish (R-026): the shift report, on the next open after a shift ends ----------
  const shift = useShift(company, tabMode === 'live');
  const [shiftOpen, setShiftOpen] = useState(false);
  const shiftCalm = !!shift.report && !hush && !raidMode && !company.raid && !company.lastOutcome && !coachActive(company) && ceremony === null && !settingsOpen && !awayOpen && wallet === null && !touring && memo.length === 0 && (guide === null || guide.kind === 'report');
  useGuideTurn('report', 'shift', shiftOpen);
  useEffect(() => {
    if (shiftOpen || !shiftCalm || drawerOpen) return;
    const t = window.setTimeout(() => { if (!anyDrawerOpenNow() && guideFree('report', 'shift')) setShiftOpen(true); }, 900);
    return () => window.clearTimeout(t);
  }, [shiftOpen, shiftCalm, drawerOpen]);
  const closeShift = useCallback(() => { setShiftOpen(false); shift.file(); }, [shift]);
  const shiftShown = useOverlay('shift', 'popup', shiftOpen);
  // Package C decision 7 (docs/43): Clock out is retired everywhere (Menu, Settings, HQ, the statement). A shift still
  // ends after 2 minutes away, and the welcome-back sheet carries its report; the statement's stop cue stays a note.
  const stopCue = useCallback(() => {}, []);
  // ---------- v1.0 polish (R-057): Tips & memos replays, and departments visited ----------
  const replayDept = (id: FeatureId) => {
    act(c => markVisited(c, [id]));
    go(targetOfWhere(featureUnlock(id).where));
    const steps = departmentTour(id);
    if (steps.length) startTour({ id: `dept:${id}`, steps });
  };
  const replayRef = useRef(replayDept); replayRef.current = replayDept;
  useEffect(() => onReplay(r => {
    setShellSheet(null);
    if (r.kind === 'memo') replayRef.current(r.id);
    else if (r.kind === 'orientation') act(requestOrientation);
    else { go({ room: 'dungeons' }); const gate = emptyBossDesk(latest.current, frontierOf(latest.current).n) ?? 'final'; startTour({ id: 'first-home-again', steps: FIRST_HOME_TOUR(gate, true) }); }
  }), [act, go]);
  const dungeons = <DungeonsScreen company={company} act={act} speed={settings.speed} onSpeed={speed => setSettings((s: typeof settings) => ({ ...s, speed }))}
    battleSpeed={settings.battleSpeed} onBattleSpeed={battleSpeed => setSettings((s: typeof settings) => ({ ...s, battleSpeed }))}
    autopilot={settings.autopilot} onAutopilot={autopilot => setSettings((s: typeof settings) => ({ ...s, autopilot }))}
    showRaid={raidOpen} onRaidOpen={setRaidOpen} onClockOut={stopCue} shiftStart={shift.startedAt} />;

  // ---------- v0.10 navigation: the Defend button (docs/42) ----------
  // The party and threat read for the next raid run battle previews, so they are memoised on what changes the crew's
  // strength and the party (not on gold or the clock).
  // v1.0 W8 (docs/47 §7): the read follows the company one render behind (useDeferredValue), so a tap that changes the
  // crew's gear (Collect all hands out supervisor gear) paints first and the battle previews run after, off the tap.
  // Perf (C10, docs/65 B20, change 20261225-claude-perf-001): while a raid exists the read is null anyway, so the deferred
  // value holds one marker instead of the company. Before, every raid step changed it and React rendered the whole raid
  // screen a second time, in the background, for a value nothing used.
  // Perf (C10, change 20261225-claude-perf-003; lead decision, doc 43): the first render starts without the read too (the
  // button says "Dungeon N · raid K" for one frame, then the threat), so start-up doesn't carry ~85 ms of battle previews
  // (4x CPU). Browser only, as the other deferred paths: jsdom and server rendering compute it at once.
  const deferred = useDeferredValue<CompanyState | typeof IN_RAID>(company.raid ? IN_RAID : company, DEFER_FIRST_READ ? IN_RAID : undefined);
  const later = deferred === IN_RAID ? company : deferred;
  const front = frontierOf(later.lastOutcome ? dismissOutcome(later) : later);
  const oddsV = useOddsVersion(); // H1 h1-020: the Defend read once its odds are in
  const preview = useMemo(() => (deferred === IN_RAID || later.raid ? null : previewRaid(later, front.n)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deferred === IN_RAID, !!later.raid, front.n, front.raidsWon, front.cleared, later.seed, later.counters.raids, later.dungeons, later.monsters, later.inventory, later.attributes, later.soulLevels, later.talents, later.rank, later.directors, later.division, oddsV]);
  const defendNow = defendState(company, { awayPending: awayOpen, threat: preview?.threat, party: preview?.party });
  const defend = useCallback(() => {
    const s = defendState(latest.current, { awayPending: awayOpen });
    if (s.mode === 'blocked') return;
    if (s.mode === 'resume') { play('tap'); setRaidOpen(true); setRoom('dungeons'); return; }
    if (s.mode === 'collect') closeAway();
    // The raid is about the dungeons: its statement shows there when it ends, and "‹ HQ" returns there.
    // Q3 perf budget (S2, the lead: Defend's collect and the raid's mount under 150 ms at 4× CPU): a transition, so React
    // renders the raid screen in slices instead of one task on the tap (a second tap is a no-op: runDefend sees the raid).
    startTransition(() => {
      setRoom('dungeons'); setCompanySection(null); setShellSheet(null);
      act(c => runDefend(c, defendState(c, { awayPending: s.mode === 'collect' }), Date.now()), 'card');
      setRaidOpen(true);
    });
  }, [act, awayOpen, closeAway]);
  // H1 h1-021: the Now card's and the Menu's "Resume the raid" rows go back in through Defend's Resume.
  useEffect(() => { setDefendHandler(defend); return () => setDefendHandler(null); }, [defend]); // H1 h1-022: nextTask's Defend row
  useEffect(() => { setNavHandler(go); return () => setNavHandler(null); }, [go]); // H1 h1-025: the Now card's place rows
  const fix = () => {
    const f = defendNow.fix;
    if (!f) return;
    if (f.kind === 'hire') { go({ room: 'crew' }); return; } // v1.0 S3: hiring is the Monster Mixer's Recruit section
    act(c => runFix(c, f, Date.now()), 'level');
  };
  const today = localDateKey(new Date(clock));
  // K1 GO bar (navigation case study, Phase 1; the only bar since the lead's 2026-12-27 ruling): ‹ Back · GO · Town over every sheet and full screen.
  // GO reads the Menu's "What should I do next?" engine off the urgent render; the Ready-for-Dungeon-N prompt stays in
  // the Menu (it runs scratch raids), until H1's one next-task engine lands.
  const goTask = useGoTask(company, defendNow, clock, today, { raidOnScreen: raidMode, room, awayOpen }); // H1 h1-034: the away sheet's action first
  // H1 h1-031: GO's Collect all while the away sheet is up banks the haul and closes the sheet (as its own button).
  const goHandlers = { act, go, onDefend: defend, onFix: fix, onCollect: () => { act(c => collectAll(c, Date.now()), 'coin'); closeAwayAndFile(); } };
  const goRows = goTask ? goList(goTask) : [];
  // H1 h1-059 (redesign C step 1): GO is the one advisor; held, it shows why, the odds change and two alternatives. Not
  // while GO mirrors a sheet or a raid (its task is that surface's own).
  const cardOk = !!goTask && featureOn('redesignC') && !['overlay-primary', 'away-collect', 'away-close', 'in-raid'].includes(goTask.task.id);
  const goCardEl = cardOk ? (mode: 'why' | 'all', close: () => void) => <GoHoldCard company={company} defend={defendNow} now={clock} today={today} pick={goTask!} mode={mode}
    onRun={r => { close(); runGoTask(company, r.task, r.step, goHandlers); }} /> : undefined;
  const goBarEl = goTask ? <GoBar key="go-bar" task={goTask.task} onGo={() => runGoTask(company, goTask.task, goTask.step, goHandlers)}
    list={goRows.map(r => r.task)} onPick={i => { const r = goRows[i]; if (r) runGoTask(company, r.task, r.step, goHandlers); }} card={goCardEl}
    canBack={room !== 'town' || raidMode || drawerOpen} onBack={() => { play('tap'); backStack.pop(); }} onTown={toTown}
    atTown={room === 'town' && !raidMode && !drawerOpen} townDot={marks.hire ? 'a free hire' : undefined} /> : null;
  // Package D §10: the frequent free jobs (collect, post idle staff, a free hire, the Briefing) are the HQ desk's in-tray.
  // Package D §9: the away sheet is the game's own, so it waits its turn (after a promotion, before memos and toasts).
  const awayShown = useOverlay('away', 'sheet', awayOpen, { origin: 'game', tier: TIER.sheet + 1.5 });
  // Package C §7: the welcome-back sheet is the shift report (the report due now is shown on it and filed with it).
  const closeAwayAndFile = useCallback(() => { closeAway(); if (shift.report) shift.file(); }, [closeAway, shift]);
  const away = <AwaySheet company={company} act={act} open={awayShown} onClose={closeAwayAndFile} onDefend={defendNow.mode === 'collect' ? defend : undefined} shift={shift.report} />;
  /* end v0.10 Defend */

  // v0.9.2 R-023 (REX-11): explainers wait while the away sheet, Settings, the promotion ceremony, a wallet sheet or the
  // unlock memo is up (open drawers are counted by the explainer itself).
  const calmValue = { autopilot: settings.autopilot, raidOnScreen: false, overlay: awayOpen || settingsOpen || ceremony !== null || wallet !== null || memo.length > 0, away: awayShown };
  if (raidMode) return <CalmContext.Provider value={calmValue}><main className="v4-app v6-raid-mode">
    <ThemeArtVars />{/* v0.9 theme-library art as CSS variables */}
    <div className="v4-content v6-raid-content">{saveFailed}{dungeons}</div>
    <ToastHost collapsed={levelUpLine} />
    <SpeakerHost />
    {away /* v0.8 WP-05 */}
    {tabLock /* v0.9.2 R-001 */}
    <RaidBack onBack={() => setRaidOpen(false)} />
    {goBarEl}
    {introActive(company) && <Suspense fallback={null}><IntroLayer company={company} act={act} onDefend={defend} /></Suspense>}{/* v1.0 E6: the raid's coach marks (Roll, the trap, 2×, the alarm) */}
    <LiveEventsHost company={company} act={act} />{/* v1.0 E3 live events: the hub over the raid */}
  </main></CalmContext.Provider>;
  // v1.0 S6 (doc 69 step 6): the Menu is the help hub: search, "What should I do next?", quick settings and the help rooms.
  // Package C (lead decision): Clock out stays retired from the Menu; the welcome-back sheet reports the time away.
  const menu = <HelpMenu key={townKey} company={company} act={act} go={go} onResume={defend} ready={readyForNext} onSettings={() => setSettingsOpen(true)} onAtoZ={() => setShellSheet('everything')}
    onHandbook={page => { setBookPage(page); setShellSheet('handbook'); }}
    quick={{ textSize: settings.textSize, sound: settings.sound, motion: settings.motion ?? motionMode() }}
    onQuick={patch => setSettings((s: typeof settings) => ({ ...s, ...patch }))} />;
  return <CalmContext.Provider value={calmValue}><main className="v4-app ds-app">
    <ThemeArtVars />{/* v0.9 theme-library art as CSS variables */}
    <RoomBack key={`${room}:${upTo}`} room={room} up={upTo} onUp={up} />{/* v0.10: Back and Escape go up one level once no sheet is open */}
    <Hud company={company} coins={coinsFor(room, gearSection.tab)} onRank={() => go({ room: 'company' })} onCoin={k => setWallet(k)} menu={menu} />
    <div className={`v4-content${room === 'town' ? ' is-town' : ''}`} ref={content}>
      <RoomHeader room={room} up={upTo} />{/* v0.10: "where am I"; Package D: a title bar on drill-ins only */}
      {loadError && (loadError === NEWER_SAVE
        ? <div className="v4-banner" role="alert">Your saved company comes from a newer version of the game. It has not been changed. Update this one to load it (Settings shows when a new version is ready). Playing here won’t save until you update, restore a backup or start a new company in Settings.</div>
        : <div className="v4-banner" role="alert">Your saved company couldn’t be read ({loadError}). It has not been changed. Playing here won’t save until you restore a backup or start a new company in Settings.</div>)}
      {saveFailed /* v0.9.2 R-004 */}
      {room === 'town' && <TownScreen key={townKey} company={company} now={clock} today={today} onGo={go} act={act} onDefend={defend} />}
      {room === 'dungeons' && dungeons}
      <Suspense fallback={null}>
      {/* bundle budget (lead): the HQ desk is a lazy tab like Crew */}{room === 'hq' && <HqDeskScreen company={company} act={act} now={clock} today={today} groups={hqGroups(company, clock, today, companyBadge(company))}
        onGo={(t, feature) => { if (feature) act(c => markVisited(c, [feature])); go(t); }} onAtoZ={() => setShellSheet('everything')}
        after={<NewDepartmentsTray company={company} onOpen={replayDept} onClear={ids => act(c => markVisited(c, ids))} />} />}
      {room === 'crew' && <CrewScreen company={company} act={act} onNotice={setToast} onHire={() => go({ room: 'hire' })} freeHire={!!marks.hire} />}{/* Package B: hiring from Crew */}
      {room === 'company' && <CompanyScreen key={companySection?.key ?? 0} company={company} act={act} onNotice={setToast} section={companySection?.id}
        onSectionClose={() => { const from = companySection?.from; setCompanySection(null); if (from && from !== 'company') setRoom(from); }} />}
      {room === 'branches' && <BranchOfficesScreen company={company} act={act} />}{/* S5: Branch Offices, its own room (Tommy) */}
      {room === 'competitor' && <CompetitorScreen company={company} act={act} />}{/* S5: Competitor Analysis, its own room (Tommy) */}
      {room === 'notices' && <NoticeBoardScreen company={company} act={act} today={today} onShow={showMe} onHandbook={page => { setBookPage(page); setShellSheet('handbook'); }} />}{/* S6: the Notice Board (six buildings) */}
      {room === 'tavern' && <TavernPageScreen company={company} act={act} />}{/* S5: the Tavern (six buildings), a lazy chunk like HQ */}
      {room === 'gear' && <GearScreen key={gearSection.key} initialTab={gearSection.tab} company={company} act={act} onNotice={setToast} />}
      </Suspense>
    </div>
    {/* K1 GO bar: GO carries the one next task (Defend's fix included); the old tab bar and its Defend docks are gone (lead) */}
    {goBarEl}<GoBarSpacer />
    {(tab === 'crew' || tab === 'gear' || tab === 'hire' || tab === 'company') && screenReady(tab) && <ScreenExplainer screen={tab} company={company} act={act} /> /* v0.9.2 R-099: never over a Retry button */}
    <WalletSheet company={company} kind={wallet} onPick={setWallet} onClose={() => setWallet(null)} onGo={t => go(targetOfTab(t))} />
    {room === 'company' && <Explainer id="soul_tuning" company={company} act={act} when={explainerDue(company, 'soul_tuning')} />}
    {room === 'gear' && (() => { const id = nextExplainer(company, ['forge', 'blacksmith', 'treasury'], { chestAffordable: CHESTS.some(ch => (ch.currency === 'gold' ? company.gold : company.gems) >= chestPrice(company, ch.id)) }); return id ? <Explainer id={id} company={company} act={act} /> : null; })()}
    {/* v0.10: Company HQ's own sheets */}
    <Drawer open={shellSheet === 'briefing'} onClose={() => setShellSheet(null)} title="Briefing"><DailyBriefingPanel company={company} act={act} today={today} /></Drawer>
    <Drawer open={shellSheet === 'everything'} onClose={() => setShellSheet(null)} title="Everything, A to Z"><EverythingIndex company={company} onGo={t => { setShellSheet(null); go(t); }}
      onShow={(where, id) => { setShellSheet(null); showMe(where, id); }} onFile={id => act(c => announceUnlocks(c, [id]), 'tap')} />{/* K1: "New", the unread departments */}</Drawer>
    <LiveEventsHost company={company} act={act} launcher={room === 'town' && !company.raid} />{/* v1.0 E3 live events */}
    <HandbookDrawer open={shellSheet === 'handbook'} onClose={() => { setShellSheet(null); setBookPage(undefined); }} company={company} initial={bookPage} onGo={go} onReplayOrientation={() => { act(requestOrientation); setShellSheet(null); }} />
    <ToastHost collapsed={levelUpLine} />
    <SpeakerHost />
    <PreviewHub company={company} act={act} hidden={previewHubHidden(company, room)} />{/* Q1-020 */}
    <UpdateToast onBeforeReload={() => saver.current?.flush()} />{/* v1.0 W8: never in raid mode; only the player's tap reloads */}
    {away /* v0.8 WP-05 */}
    {/* Package D §9: the memo and the shift report are popups of the one queue; their sheets take that turn */}
    <OverlayTurn.Provider value="memo">{memoShown && unlockMemo /* v0.8 rollout */}</OverlayTurn.Provider>
    <OverlayTurn.Provider value="shift">{shift.report && <ShiftReportCard report={shift.report} company={company} open={shiftShown} onClose={closeShift} />}</OverlayTurn.Provider>{/* v1.0 polish R-026 */}
    <FirstPaycheck company={company} act={act} now={clock} calm={calm && memo.length === 0 && !shiftOpen} />{/* Package D §6: the first paycheck */}
    <SpotlightHost />{/* v1.0 W4 R-050: tap-here tours (memos' Show me, the next-step helper) */}
    {introActive(company) && <Suspense fallback={null}><IntroLayer company={company} act={act} onDefend={defend} /></Suspense>}{/* v1.0 E6 docs/74: coach marks, premise, Skip tour */}
    {actsOn() && <Suspense fallback={null}><ActsLayer company={company} act={act} /></Suspense>}{/* C3 docs/90: the acts' cards and beat lines */}
    {featureOn('bestiary') && <StoryHost company={company} act={act} onDungeons={() => go({ room: 'dungeons' })} hold={introActive(company)} />}{/* v1.0 E4b docs/75 §6: the story beat after a first clear; held while the walkthrough runs */}
    {ceremony !== null && <Ceremony rank={ceremony} onClose={closeCeremony} />}
    <Drawer open={settingsOpen} onClose={closeSettings} title="Settings">
        <label className="v4-toggle"><input type="checkbox" checked={settings.sound} onChange={e => setSettings((s: typeof settings) => ({ ...s, sound: e.target.checked }))} /> Sound effects</label>
        {/* Doc 77: Music, its own switch and volume; Sound effects off silences it too */}
        <label className="v4-toggle"><input type="checkbox" data-setting="music" checked={settings.music} disabled={!settings.sound} onChange={e => setSettings((s: typeof settings) => ({ ...s, music: e.target.checked }))} /> Music</label>
        <label className="v4-music-volume"><span>Music volume</span><input type="range" data-setting="music-volume" min={0} max={100} step={5} value={Math.round(settings.musicVolume * 100)} disabled={!settings.sound || !settings.music}
          aria-valuetext={`${Math.round(settings.musicVolume * 100)}%`} onChange={e => { const musicVolume = Number(e.target.value) / 100; setSettings((s: typeof settings) => ({ ...s, musicVolume })); }} /></label>
        {!settings.sound && <p className="v4-muted small v8u-setting-note">Music plays when Sound effects are on.</p>}
        <label className="v4-toggle"><input type="checkbox" checked={settings.haptics} onChange={e => setSettings((s: typeof settings) => ({ ...s, haptics: e.target.checked }))} /> Vibration</label>
        <TextSettings font={settings.font} size={settings.textSize} onFont={font => setSettings((s: typeof settings) => ({ ...s, font }))} onSize={textSize => setSettings((s: typeof settings) => ({ ...s, textSize }))} />{/* v1.0 W5 R-042 */}
        <fieldset className="v12-board-setting" data-setting="board"><legend>Board</legend>{/* v0.12 (docs/53 §7.1 decision 5) */}
          {BOARD_PREFS.map(b => <label key={b.id} className="v4-toggle"><input type="radio" name="board-pref" value={b.id} checked={settings.board === b.id} onChange={() => { setBoardPref(b.id); setSettings((s: typeof settings) => ({ ...s, board: b.id })); }} /> {b.label}<small className="v4-muted"> {b.hint}</small></label>)}
        </fieldset>
        {/* Package D: Full or Reduced, defaulting to the OS. Reduced replaces each motion with a fade or a flash. */}
        <Segment legend="Motion" value={settings.motion ?? motionMode()} options={[{ value: 'full', label: 'Full' }, { value: 'reduced', label: 'Reduced' }]}
          onChange={motion => setSettings((s: typeof settings) => ({ ...s, motion }))} />
        <p className="v4-muted small v8u-setting-note">Reduced swaps slides and bounces for fades. Starts as your phone’s setting.</p>
        {/* v0.8 rollout: veterans and testers can open every department at once (saved with the company). */}
        <label className="v4-toggle"><input type="checkbox" checked={showAllFeatures(company)} onChange={e => { const on = e.target.checked; act(c => setShowAllFeatures(c, on)); }} /> Show all features</label>
        <p className="v4-muted small v8u-setting-note">Departments normally open as your company grows. This shows them all now.</p>
        <p className="v4-muted v6-build-stamp">Dungeon Architect<br />Version {BUILD.version}<br /><small>{buildLabel()}</small></p>
        <SaveCode company={company} canExport={!loadError} onImport={importCompany} />{/* v1.0 W8: export / import */}
        <DeviceStatus />{/* v1.0 W8: saves protected, offline, install */}
        <BackupRestore storage={window.localStorage} onRestore={restoreBackup} />{/* v0.9.2 R-004 */}
        <YourStats />{/* v1 juice R-067: private local play counters */}
        <button type="button" className="v4-secondary danger" onClick={resetCompany}>Start a new company</button>
        <button type="button" className="v4-primary" onClick={() => setSettingsOpen(false)}>Done</button>
    </Drawer>
    {tabLock /* v0.9.2 R-001: last, over every sheet */}
  </main></CalmContext.Provider>;
}

/** v1.0 B8 (docs/68): the promotion letter's cue plans (sound pack 1's paper and seal, pack 2's review stamp). */
export const PROMOTION_CUES = [[0, 'paper_rustle'], [420, 'seal_crack', { rarity: 'epic' }], [900, 'review_stamp']] as const;
export const PROMOTION_CUES_REDUCED = [[0, 'review_stamp']] as const;

/**
 * The promotion ceremony (v0.10, JUN-21: focus moves to "Back to work" and returns on close). v1.0 W6 (C8): a letter from
 * the Board on lined paper over the desk: the rank pin pressed like a seal, the PROMOTED stamp, the new title hand-lettered,
 * the speech in the hand font, each unlock a sticky note, and the two staff cameos signing as cc.
 */
export function Ceremony({ rank, onClose }: { rank: number; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLButtonElement>(null);
  // Package D §7: a promotion is the H tier (3.6 s) on the reward ladder; v1.0 B8 (docs/68, C7): its own sound plan,
  // paper, the rank pin pressed like a seal, the PROMOTED stamp on its landing. Reduced: the stamp.
  const lad = useLadder('H', { key: `promotion:${rank}`, el: () => box.current?.querySelector('.v1-ceremony-seal') ?? null });
  const still = useRef(prefersReducedMotion()).current;
  useCues(`promotion:${rank}`, still ? PROMOTION_CUES_REDUCED : PROMOTION_CUES);
  useStinger(`promotion:${rank}`, 'promotion'); // doc 77: the music's stinger, after the stamp
  const root = ladderRoot('H');
  // Package D prototype 07: a takeover (focus, Back, the battle hold), the letter on the dark desk; the rank pin is the seal.
  return <Takeover id="promotion" open label="Promotion" onBack={onClose} initial={done} frameRef={box} className={`v1-ceremony ${root.className}`} data-tier={root['data-tier']} style={root.style} data-done={lad.done}>
    <PromotionCard rank={rank} still={still} />{/* S5 (doc 78): the ceremony on the kit (Lane 4 "Promoted"); hq/PromotionCard.tsx */}
    <div className="ds-takeover-cta"><button type="button" className="ds-btn ds-btn--primary ds-press" ref={done} onClick={onClose}>Back to work</button></div>
  </Takeover>;
}
