import { lazy, startTransition, Suspense, useCallback, useDeferredValue, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CalmContext } from './help/calm'; // v1.0 QA V1-09
import { useOverlay, useOverlayState } from './shell/overlay'; // the lead: the raid's dialogs take turns in the modal lane
/** The raid's own dialogs in the overlay queue's modal lane: the Incident Report and the Big Call (the Champion intro is its own
 *  Takeover, `takeover:champion:<seed>`, already in the queue: juice/RaidJuice.tsx). */
export const RAID_DIALOGS = ['raid:incident', 'raid:big-call'] as const;
const ownDialog = (id: string) => (RAID_DIALOGS as readonly string[]).includes(id) || id.startsWith('takeover:champion:'); // shell/Popup.tsx queues a Takeover as `takeover:<id>`
import type { CompanyState } from '../engine/company';
import { CONTENT } from '../engine/content';
import { CONTENT05, skillText, themeText, tileText, trapText } from '../engine/content05';
import { dungeonOf, gatesFor, isRunBoard, layoutOf } from '../engine/dungeon';
import { BOARD_ASPECT, branchLabel, reachableTiles, walk } from '../engine/board';
import { bestFork, bestNudge, nudgeLandings } from '../engine/forkChoice';
import { doorTurn, memoChoices, nudgeChoices, pendingDie } from '../engine/raid'; // v0.9 WP-02; v0.12 doorTurn
import { applyRecommendedStance, battleStance, battleStanceOptions, lockBattleStance, redTapeStunTarget } from '../engine/raid'; // v0.10 battle controls; R-039
import { STANCE_TEXT } from '../engine/battleControls'; // v1.0 UX pass 2 (#14)
import { isUnlocked } from '../engine/unlocks';
import { BattleIntro } from './BattleControls'; // v0.10 battle controls
import { redTapeRaid, type Nudge } from '../engine/redTape'; // v0.9 WP-02
import { NudgeBar, RedTapeCount, RedTapeIcon, RedTapeSnip, spentRedTape } from './RedTape'; // v0.9 WP-02
import { RAID, partiesToClear, roomSlots } from '../engine/data05'; // v0.8 WP-01: RAID
import { abbreviate } from '../engine/format';
import { Odometer } from './system/Odometer'; // Package D §6: the raid wallet rolls
import { RaidDie, boardPace, rollTiming, stepMs, useHoldToRoll } from './dice/RaidDie'; // Package D §8: roll to landing
import { BATTLE_SPEEDS, defaultBattleSpeed } from './raid/battleSpeed'; // the lead: the fights' own speed
import { forkTags as forkTagsOf, redTapeChoices } from './raid/boardChoices'; // S2 × S7 (docs/96): decisions on the board
import { reducedMotion } from './system/feel';
import { DIRECTIVES } from '../engine/boardMeeting'; // v1.0 R-061
import { abandonRaid, leavePreview, chooseBuild, chooseMemo, choosePath, heroesAlive, isSkillOffer, offerSkill, partyWinded, pickOffer, resolveRaidBattle, rollDie, type BuildOption, type RaidState } from '../engine/raid';
import { SKILL_MAX_LEVEL } from '../engine/skills';
import type { BossGate, SkillId } from '../engine/types';
import './v07.css'; import './events/events.css'; import './v10-battle.css'; // the fight scene's sheets stay in the entry, in their old cascade place (BattleView itself is a lazy chunk, below)
import { useDialogFocus } from './focus'; // v0.10 navigation
import { Drawer, Sheet, Stamp, useAnyDrawerOpen } from './paper';
import { Coach } from './help/Coach';
import { HeatMeter, ParcelCounter } from './Divisions';
import { RaidMenu, RaidModeChip, RaidModeSheet, RaidSpeedChip, RaidSpeedSheet } from './raid/RaidChrome';
import { RaidOverlaySlot, raidChromeHidden } from './raid/hooks';
import { DOORS_COPY, PIP, introActive, introAllows } from '../engine/intro'; // E6: the Dungeon 1 walkthrough opens HUD parts beat by beat (true outside it) // S2: hook points for E6 (coach marks, hidden chips) and E3 (board overlays)
import './raid/raidHud.css';
import { KitButton, Num, kitNum } from './kit'; // K1's kit: numbers with the suffix drawn heavier
import { WalletSheet } from './shell/Hud'; // K1: the wallet sheet behind every gold +
import { requestTab } from './AwayGoals';
import type { Currency, WalletTab } from './CurrencySheet';
import { Icon } from './system/primitives'; // S2: the Redesign v2 raid HUD, dock and battle chrome // raid room: the mode chip and its pop-over
import './system/raidroom.css'; // raid room: the board-first raid layout (a system sheet: tokens only)
import { EXPLAINERS } from './help/handbookCore'; // v1.0 UX pass 2 (#5); W8 C10: the first-screen half
import { purposeOfVisit } from './ux2/copy'; // v1.0 UX pass 2 (#13)
import { BigCallCard, bigCallDue, closeBigCall, forkKey, openBigCall, useBigCalls } from './ux2/BigCall'; // v1.0 UX pass 2: the Big Call
import { CARDS_FIRST_USE, hasSeen, markSeen } from './help/seen';
import { BoardStage } from './board/BoardStage'; // v0.12: Diorama or Classic (Settings › Board)
import { EventRaidStrip, armForAuto, eventRaidOn, useStickerDecor } from './liveEvents/RaidLayer';
import { featureOn } from '../engine/features';
// S7 docs/96 (`raidCalm`): the calm raid's band and action zone are their own chunk, fetched as the app starts when the
// switch is on, so the live entry carries none of it (I1: the 0.5 KB rule).
const loadCalm = () => import('./raid/Calm');
if (featureOn('raidCalm')) void loadCalm();
const CalmBand = lazy(() => loadCalm().then(m => ({ default: m.CalmBand })));
const DiceTray = lazy(() => import('./dice/DiceTray').then(m => ({ default: m.DiceTray }))); // S2: redesign C's tray and its CSS, only when on
const CalmAction = lazy(() => loadCalm().then(m => ({ default: m.CalmAction })));
const CalmCardZone = lazy(() => loadCalm().then(m => ({ default: m.CalmCardZone }))); // v1.0 E3 live events (off behind features.ts)
import { keepBoardClear } from './board/sheetClear'; // QA 61 #1
import { prefersReducedMotion } from './juice/motion';
import type { ManageTarget } from './ManageDrawer';
import { ManageDrawerLazy as ManageDrawer } from './lazyScreens'; // K1 (bundle budget): the manage sheet is a chunk, opened on a tap
import { UiIcon } from './art';
import { StaffCameo } from './StaffCameo';

import { BoardTileIcon, CharacterSprite, EffectSprite, HeroFace, LootSack, StatusIcon, TrapIcon, WindedIcon, boardBackgroundUrl, bossBackgroundUrl, dungeonKit, preloadLooks, supervisorPortraitUrl } from './art05';
import { lootSackStateFor } from '../engine/fx'; // art wire: loot sack states
import { activeDivision } from '../engine/divisions'; // art wire: division stages

import { cardText } from './describe';
import { roomName } from '../engine/content07'; // v0.8 WP-10
import type { TrayRoll } from './dice/DiceTray'; // S2: redesign C's dice tray (its own lazy chunk, below)
import { redesignOn } from './raid/redesign';
import { gearDef } from '../engine/content';
import type { Act } from './act';
import { buzz, play } from './sound';
import { cue } from './music/cues'; // E7 (doc 77)
// v0.8 WP-08: threat read, numbers on choices
import { ThreatList } from './Threat08';
import { threatRead, type GateThreat } from '../engine/threat'; // S2: the alarm chip's odds
import { AUTO_LOCKED_LINE, autoAllowed } from '../engine/autoplay'; // Tommy: auto only after a clear
import { nextGateRead, oddsN8, roomOdds } from './raid/odds';
import { useOddsVersion } from './useOddsVersion'; // H1 h1-020
import { BestFix, bestFix, needsFix } from './raid/BestFix'; // I1: Risky → the single best fix
import { landingQuote, memoQuotes, partyResists, skillNumbers, skillResisted } from '../engine/quotes';
import { shrineEffect } from '../engine/raid';
import { lazyScreen } from './lazyScreens';
// S5 (entry budget): the raid ticker (event cards, the floor banner, the speaker hook) is a lazy chunk, fetched as the raid
// screen opens; until it lands the narration strip shows alone, as it does between events.
const ticker = lazyScreen(() => import('./system/RaidTicker'), m => m.RaidTicker);
const RaidTicker = ticker.Component;
/** S5: the lap's length at 1× (board/tokenMotion LAP_MS; a test keeps them equal). Here to keep the motion chunk lazy. */
export const LAP_HOLD_MS = 520;
export const prefetchTicker = (): Promise<void> => ticker.fetch().then(() => undefined, () => { /* retried when shown */ });
// S2 (entry budget: growth needs an equal trim): the fight scene (BattleView and its controls, ~9 KB gzip) is its own
// chunk, fetched as soon as the raid module loads, long before the first fight, so a fight never waits for it.
const battleView = lazyScreen(() => import('./BattleView'), m => m.BattleView);
const BattleView = battleView.Component;
void battleView.fetch().catch(() => { /* retried when a fight shows */ });
import { BoonDeal } from './system/BoonDeal'; // Package D §7: boon cards // Package D §7: event cards in the ticker (was v0.8's EventLayer over the board)
import { LegendButton } from './boardLegibility'; // v0.8 board legibility
import { isDivisionTile } from '../engine/divisions';
// v1 juice (docs/43 W3): roll anticipation, hope pips, Bullseye / So close, the trap combo, the champion intro, landing sounds
import { ChampionIntro, TrapCombo, championIntroDue, useLandedKey, useRollCallout } from './juice/RaidJuice';
import { feedJournal, useJournal } from './juice/journal';
import { hopeRead } from './juice/hope';
import { playLanding } from './juice/sfx';
// v1.0 W4 guidance: why-can't-I (R-018), choice cues (R-019), the first-session premise and hand-play invite (R-007)
import { rollReason } from '../engine/whyNot';
import { forkCues, memoCues } from '../engine/choiceCues';
import { ChoiceCueRow, HandPlayInvite, Premise, newDungeonFirstRaid } from './guide/Cues';
// v1.0 W7 (R-013, R-020): the narration strip
import { narrate } from './narration';
import type { Landing } from '../engine/raid';
import './narration.css';
import { announce } from './a11y/announce'; // v1.0 W5 R-087

const NODE = 46;
const className = (id: string) => CONTENT.adventurers.classes.find(c => c.id === id)?.name ?? id; // v0.8 WP-08
const GATE_LABEL: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };
export type Autopilot = 'off' | 'roll' | 'path' | 'continue';
export const AUTOPILOT: { id: Autopilot; label: string; hint: string }[] = [
  { id: 'off', label: 'Off', hint: 'You roll and choose every move.' },
  { id: 'roll', label: 'Auto-roll', hint: 'Rolls for you; you pick forks and cards.' },
  { id: 'path', label: 'Autopilot', hint: 'Rolls and herds the party at forks; you pick cards.' },
  { id: 'continue', label: 'Auto-continue', hint: 'Plays on by itself: rolls, forks, picks and the next raid.' },
];
const autoLevel = (a: Autopilot) => ({ off: 0, roll: 1, path: 2, continue: 3 })[a];
/**
 * v0.9 WP-02: what a roll does with Red Tape under `autopilot`. null = pause on the nudge bar (playing by hand, with a
 * token and a die to bend); Auto-roll always keeps the roll (0, never spends); Auto-path and Auto-continue use `bestNudge`.
 */
export function autoNudge(autopilot: Autopilot, c: CompanyState): Nudge | null {
  const level = autoLevel(autopilot);
  if (level === 0) return nudgeChoices(c).length ? null : 0;
  return level >= 2 ? bestNudge(c) : 0;
}
/** Playtest audit: under Auto-continue the Incident Report closes by itself after a short read (ms), else null. */
export function introAutoCloseMs(autopilot: Autopilot, speed: number): number | null {
  return autoLevel(autopilot) >= 3 ? Math.max(1500, Math.round(4000 / Math.max(1, speed))) : null;
}

type Phase = { kind: 'settled' } | { kind: 'dice'; value: number; /** Package D §8: the player threw it */ hand?: boolean } | { kind: 'hop'; path: number[]; step: number } | { kind: 'pause' }
  | { kind: 'nudge'; die: number; turn: number }; // v0.9 WP-02: the die landed and Red Tape can bend it
const entryKey = (e: { turn: number; move?: number; kind: string } | undefined) => (e ? `${e.turn}:${e.move ?? '-'}:${e.kind}` : '');

/**
 * v1.0 W7 (R-013, DANA-04): the narration strip under the board. Up to three lines: the flavour line (a joke or the
 * party's own line) first, then the mechanic ("Spike Pit lv 2 · −38 HP each") in smaller type. One event per strip.
 */
function NarrationStrip({ r, entry, fresh, kind }: { r: RaidState; entry: Landing | undefined; fresh: string | null; kind: string }) {
  const n = entry ? narrate(r, entry) : { flavour: r.info.intro };
  return <NarrationLine key={fresh ?? 'idle'} flavour={n.flavour} mechanic={n.mechanic} fresh={!!fresh} kind={kind} />;
}
/** Raid room: the strip shows a line of each part; a tap opens the whole text in place (a new landing folds it again). */
function NarrationLine({ flavour, mechanic, fresh, kind }: { flavour?: string; mechanic?: string; fresh: boolean; kind: string }) {
  const [open, setOpen] = useState(false);
  return <button type="button" className={`v6-ticker w7-strip rr-ticker ${fresh ? 'fresh' : ''} v6-ticker-${kind}`} data-a11y="announced" aria-expanded={open} onClick={() => setOpen(o => !o)}>{/* v1.0 W5 R-087: read once, by the shared live region */}
    {flavour && <span className="w7-flavour">{flavour}</span>}
    {mechanic && <span className={`w7-mechanic ${flavour ? '' : 'w7-solo'}`}>{mechanic}</span>}
  </button>;
}

/** Which way to herd the party at a fork (v0.7.2: landing-aware, scored in the engine by `bestFork`; v0.8 WP-01: burnt-out campfires are harmless). */
export const bestBranch = (company: CompanyState, r: RaidState): number => bestFork(company, r);

export function RaidView({ company, act, speed: speedPref, onSpeed, battleSpeed: battleProp, onBattleSpeed, autopilot, onAutopilot, onHQ = () => {} }: { company: CompanyState; act: Act; speed: number; onSpeed: (s: number) => void;
  /** The lead (Tommy: "1× is daunting" in battle): fights have their own speed (settings `battleSpeed`, default 2×); `speed` is the board's. */
  battleSpeed?: number; onBattleSpeed?: (s: number) => void; autopilot: Autopilot; onAutopilot: (a: Autopilot) => void; onHQ?: () => void }) {
  // E6 (the lead, 2026-12-27): the walkthrough's raids run at 1× (the fastest board speed it allows); the player's own
  // setting is kept untouched and applies again once the walkthrough ends.
  const speed = Math.max(...boardSpeeds(company).filter(v => v <= speedPref), 1);
  // The lead (Tommy): the board is 1× or 2×; a saved faster pace steps down and is saved so (docs/96's calm band did this
  // while the board still had 4×; boardSpeeds now caps it, so the step-down is written back here).
  useEffect(() => { if (speedPref > 2) onSpeed(2); }, [speedPref, onSpeed]);
  const [localBattle, setLocalBattle] = useState(() => defaultBattleSpeed(speed)); // a caller without the setting (tests)
  const battleSpeed = battleProp ?? localBattle;
  const setBattleSpeed = onBattleSpeed ?? setLocalBattle;
  const r = company.raid!;
  const d = dungeonOf(company, r.dungeon);
  const layout = layoutOf(d);
  const [shown, setShown] = useState(r.pos);
  const [phase, setPhase] = useState<Phase>({ kind: 'settled' });
  const [popup, setPopup] = useState<{ key: string; text: string; kind: string } | null>(null);
  const [showIntro, setShowIntro] = useState(r.turn === 0);
  const awayUp = !!useContext(CalmContext).away; // v1.0 QA V1-09: the away sheet first; the Incident Report waits under it
  // The lead (Q3 / K1, 40 h at 360×740; Q3's 300-tap matrix): the raid's dialogs (the Incident Report and the Big Call here;
  // the Champion intro is a Takeover of the queue already) are in the overlay queue's modal lane, so the queue serialises both ways: the performance review (a
  // game takeover) waits while one is up, and each waits while the lane holds anything else (any sheet, the player's own
  // included, a popup or a takeover). They join as game sheets, not popups, so a sheet the player opens from one (the
  // threat read, the raid menu) still opens over it; the dialog keeps its place and hides until that sheet closes.
  const queueBusy = useOverlayState().modal.some(m => !ownDialog(m.id));
  // v1.0 W8 (docs/47 §7): a new raid opens behind its Incident Report, so in a browser the board under the report is
  // drawn one frame later, in a transition: the Defend tap paints the report first and no single task carries both.
  // (Without a ResizeObserver, as in jsdom and server rendering, the board renders at once, as before.)
  const [boardReady, setBoardReady] = useState(() => !(r.turn === 0 && typeof ResizeObserver === 'function' && typeof requestAnimationFrame === 'function'));
  useEffect(() => {
    if (boardReady) return;
    const id = requestAnimationFrame(() => startTransition(() => setBoardReady(true)));
    return () => cancelAnimationFrame(id);
  }, [boardReady]);
  const [manage, setManage] = useState<ManageTarget | null>(null);
  const [snip, setSnip] = useState<string | null>(null); // v0.9 WP-02: the red_tape_snip fx for the move a token bent
  useEffect(() => { if (!snip) return; const t = window.setTimeout(() => setSnip(null), 900); return () => window.clearTimeout(t); }, [snip]);
  // v0.6.1 build pick: the option being looked at (spotlit on the board) and the tile just promoted (celebration).
  const [buildPick, setBuildPick] = useState(0);
  const [promo, setPromo] = useState<{ tile: number; label: string; key: number } | null>(null);
  const [leaving, setLeaving] = useState(false); // v0.9: the Leave confirmation names what the party carries out
  const [modeOpen, setModeOpen] = useState(false); // raid room: the autopilot and speed pop-over
  useEffect(() => { if (!promo) return; const t = window.setTimeout(() => setPromo(null), Math.max(1600, 2600 / speed)); return () => window.clearTimeout(t); }, [promo, speed]);
  useEffect(() => { setBuildPick(0); }, [r.turn]);
  const takeBuild = useCallback((i: number) => {
    const o = r.build?.[i]; if (!o) return;
    if (o.kind !== 'fortify' && o.kind !== 'paperwork') {
      const t = d.tiles[o.tile];
      setPromo({ tile: o.tile, label: o.kind === 'add_trap' ? 'New trap' : `Level ${(t && 'level' in t ? t.level : 1) + 1}`, key: Date.now() });
    }
    act(c => (c.raid?.stage === 'build' ? chooseBuild(c, i) : c), 'level');
  }, [r.build, d, act]);
  const drawerOpen = useAnyDrawerOpen();
  const lastEntry = useRef(entryKey(r.log.at(-1)));
  const diceTurn = useRef(r.turn);
  // Package D §8: a roll the player threw tumbles in full (and buzzes); the next die to show takes the flag.
  const handRoll = useRef(false);
  const takeHand = () => { const h = handRoll.current; handRoll.current = false; return h; };
  const hopAfter = (hand: boolean) => rollTiming(speedRef.current, { hand, reduced: reducedMotion() }).hopAt;
  const settled = phase.kind === 'settled';
  const speedRef = useRef(speed); speedRef.current = speed;
  const level = autoLevel(autopilot);
  const stickerDecor = useStickerDecor(company); // v1.0 E3 live events (undefined while off)

  useEffect(() => { preloadLooks(r.heroes.map(h => h.look)); }, [r.heroes]);
  useEffect(() => { feedJournal(company, level); }, [company, level]); // v1 juice: the raid journal (memory only)
  const journal = useJournal(r.seed);
  const [champion, setChampion] = useState(() => championIntroDue(r)); // v1 juice R-027
  const champUp = champion && showIntro && !awayUp && !queueBusy; // its Takeover then holds the lane, so the review waits for it
  const cardUp = useOverlay(RAID_DIALOGS[0], 'sheet', showIntro && r.turn === 0 && !champion && !awayUp, { origin: 'game' }) && !queueBusy;

  // A new log entry from the engine: tumble the die (first segment of a turn), then walk the token along its path.
  useEffect(() => {
    const entry = r.log.at(-1);
    const key = entryKey(entry);
    if (!entry || key === lastEntry.current) return;
    lastEntry.current = key;
    if (spentRedTape(entry)) setSnip(key); // v0.9 WP-02
    if (entry.kind === 'boss' && (entry.ev as { step?: string } | undefined)?.step === 'past') cue('boss_down', { musicOnly: true }); // E7: the boss side fell (as in Endless)
    if (entry.path?.length) {
      const path = entry.path;
      if (entry.roll && diceTurn.current !== entry.turn) {
        diceTurn.current = entry.turn;
        const hand = takeHand();
        setPhase({ kind: 'dice', value: entry.roll, hand }); // Package D §8: the thrown die tumbles, thunks, then the hops
        // No cleanup on purpose: a speed change mid-tumble must never strand the die.
        window.setTimeout(() => setPhase(p => (p.kind === 'dice' ? { kind: 'hop', path, step: 0 } : p)), hopAfter(hand));
      } else setPhase({ kind: 'hop', path, step: 0 });
      return;
    }
    const land = () => {
      setShown(r.pos);
      setPopup({ key, text: entry.text, kind: entry.kind });
      if (entry.kind === 'boss') { play('crit'); buzz(30); }
      setPhase({ kind: 'pause' });
    };
    // Package D §8 (D2-06): a roll that goes nowhere (it stops at a fork, or the move is blocked) still tumbles first.
    if (entry.roll && diceTurn.current !== entry.turn) {
      diceTurn.current = entry.turn;
      const hand = takeHand();
      setPhase({ kind: 'dice', value: entry.roll, hand });
      window.setTimeout(() => land(), hopAfter(hand));
      return;
    }
    land();
  }, [r.log, r.pos]);

  const hopMs = stepMs(speed); // the lead: the hero steps tile by tile, about 180 ms a tile at ×1 (was 260)
  const liftFrom = useRef<number | undefined>(undefined); // S5: the tile the current hop sequence started from
  const hold = useHoldToRoll(settled && r.stage === 'roll'); // Package D §8: hold to roll (a tap still rolls at once)
  useEffect(() => {
    if (phase.kind !== 'hop') return;
    if (phase.step >= phase.path.length) {
      const entry = r.log.at(-1);
      setPhase(r.stage === 'roll' || r.stage === 'fork' ? { kind: 'settled' } : { kind: 'pause' });
      if (entry) { setPopup({ key: entryKey(entry), text: entry.text, kind: entry.kind }); if (entry.lap) play('coin'); if (r.stage === 'battle') play('crit'); else playLanding(entry); /* v1 juice: one landing sound per tile family */ }
      return;
    }
    // S5 (the lead: separate hops; the lap plays whole): the step after the lift (a run board's end → START) waits the lap's
    // length (board/tokenMotion LAP_MS at board pace) so the token's sink and drop-in finish before the next hop.
    const prev = phase.step > 0 ? phase.path[phase.step - 1] : undefined, before = phase.step > 1 ? phase.path[phase.step - 2] : liftFrom.current;
    const lifted = layout.end !== null && prev === 0 && before === layout.end;
    const t = window.setTimeout(() => { if (phase.step === 0) liftFrom.current = shown; setShown(phase.path[phase.step]!); play('tap'); setPhase({ ...phase, step: phase.step + 1 }); }, lifted ? Math.round(LAP_HOLD_MS / boardPace(speed)) : hopMs);
    return () => window.clearTimeout(t);
  }, [phase, hopMs, r.log, r.stage]);

  useEffect(() => {
    if (phase.kind !== 'pause') return;
    const t = window.setTimeout(() => setPhase({ kind: 'settled' }), Math.max(550, Math.round(1100 / speed)));
    return () => window.clearTimeout(t);
  }, [phase, speed]);
  useEffect(() => { if (!popup) return; const t = window.setTimeout(() => setPopup(null), Math.max(1400, 2600 / speed)); return () => window.clearTimeout(t); }, [popup, speed]);
  // v1.0 W5 R-087: each landing (and what it did) is read once, when the token lands; the ticker itself is not a live region
  useEffect(() => {
    if (!popup) return;
    const entry = r.log.at(-1), roll = entry && entryKey(entry) === popup.key ? entry.roll : undefined;
    announce(`${roll ? `Rolled ${roll}. ` : ''}${popup.text}`, { priority: popup.kind === 'boss' ? 2 : 1 });
  }, [popup?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  // v0.9 WP-02 Red Tape: playing by hand, a roll that a token can bend tumbles the die and pauses on the nudge bar.
  // Auto-roll keeps every roll (never spends); Auto-path and Auto-continue spend by `bestNudge`. The die is seeded, so a
  // reload mid-nudge shows the same die and the same chips on the next tap.
  const roll = useCallback(() => {
    setShowIntro(false);
    const die = pendingDie(company), choice = autoNudge(autopilot, company);
    if (choice === null && die !== null) {
      diceTurn.current = company.raid!.turn + 1;
      const hand = takeHand();
      setPhase({ kind: 'dice', value: die, hand }); // Package D §8: the thrown die
      const turn = company.raid!.turn + 1;
      window.setTimeout(() => setPhase(p => (p.kind === 'dice' ? { kind: 'nudge', die, turn } : p)), hopAfter(hand));
      return;
    }
    act(c => (c.raid?.stage === 'roll' ? rollDie(autoLevel(autopilot) >= 1 ? armForAuto(c) : c, autoNudge(autopilot, c) ?? 0) : c)); // v1.0 E3: Auto's Multiplier reads the faces, never the die
  }, [act, company, autopilot]);
  // The pause holds until the bent move's log entry starts the hop, so the landing's event card never shows before the
  // token moves (EventLayer is only `ready` once the phase settles).
  const bend = useCallback((n: Nudge) => {
    act(c => (c.raid?.stage === 'roll' ? rollDie(c, nudgeChoices(c).includes(n) ? n : 0) : c), n ? 'card' : 'tap');
  }, [act]);
  // Switching autopilot on mid-pause resolves it the way that autopilot would; a raid that moved on drops the pause.
  useEffect(() => {
    if (phase.kind !== 'nudge') return;
    if (r.stage !== 'roll' || r.turn + 1 !== phase.turn) { setPhase(p => (p.kind === 'nudge' ? { kind: 'settled' } : p)); return; }
    if (level >= 1) bend(autoNudge(autopilot, company) ?? 0);
  }, [phase, level, autopilot, r.stage, r.turn, bend, company]);
  const goTo = useCallback((option: number) => act(c => (c.raid?.stage === 'fork' ? choosePath(c, option) : c), 'tap'), [act]);
  // S2 × S7 (docs/96): the paused roll's landings are tap targets on the board, each with its short tag; a fork's corridors
  // carry where they land. The NudgeBar stays until S7's calm chrome hides it (NUDGE_ON_BOARD).
  const nudging = phase.kind === 'nudge' && r.stage === 'roll' && r.turn + 1 === phase.turn ? phase.die : null;
  // Under calm only (S7 docs/96): the live raid keeps its NudgeBar, and a second set of targets under it would only crowd it.
  const boardNudge = useMemo(() => (featureOn('raidCalm') && nudging !== null ? redTapeChoices(company) : null), [nudging, company]);
  const chooseOnBoard = useCallback((tile: number) => { const c = boardNudge?.find(x => x.tile === tile); if (c) bend(c.nudge); }, [boardNudge, bend]);
  const boardForkTags = useMemo(() => (settled && r.stage === 'fork' ? forkTagsOf(company, r) : undefined), [settled, r, company]);

  // v1.0 UX pass 2: the Big Call (once per raid, the fork that matters) pauses even autopilot on its own card.
  useBigCalls();
  // v0.13 / the lead: never under the away sheet or anything in the overlay queue's modal lane (its 8 s timer would run unseen);
  // it shows when the lane clears, with its full countdown (the card's own timer starts when it mounts).
  const big = useOverlay(RAID_DIALOGS[1], 'sheet', settled && !showIntro && !awayUp && r.stage === 'fork' && bigCallDue(company, r), { origin: 'game' }) && !queueBusy;
  // S7 (docs/96, `raidCalm`): three zones only: the status band, the board, one action (or one prompt line during a decision)
  const calm = featureOn('raidCalm');
  // docs/96 (the lead): under calm a card choice takes the action zone (CalmCardZone), never a sheet over the board
  const cardChoice = settled && level < 3 && (r.stage === 'pick' || r.stage === 'build' || r.stage === 'memo');
  useEffect(() => { if (big) openBigCall(company, r); }, [big]); // eslint-disable-line react-hooks/exhaustive-deps
  const takeBigCall = useCallback((o: number, byHand: boolean) => { closeBigCall(company, r, o, byHand); goTo(o); }, [company, r, goTo]);

  // Autopilot: roll, herd at forks, and (Auto-continue) take the picks too — the raid plays on by itself.
  useEffect(() => {
    if (level === 0 || !settled || showIntro || drawerOpen || promo) return;
    const wait = Math.max(450, 1000 / speed);
    let run: (() => void) | null = null;
    if (r.stage === 'roll' && level >= 1) run = roll;
    else if (r.stage === 'fork' && level >= 2 && !big && !bigCallDue(company, r)) run = () => goTo(bestBranch(company, r)); // v0.13 / the lead: a Big Call fork is the card's, which waits its turn in the queue; autopilot never picks it unseen
    else if (level >= 3 && r.stage === 'pick' && r.offer?.length) { const id = r.offer.find(isSkillOffer) ?? r.offer[0]!; run = () => act(c => pickOffer(c, id), 'card'); }
    else if (level >= 3 && r.stage === 'build' && r.build?.length) run = () => takeBuild(0);
    else if (level >= 3 && r.stage === 'memo') run = () => act(c => chooseMemo(c, 0), 'card');
    if (!run) return;
    const t = window.setTimeout(run, wait);
    return () => window.clearTimeout(t);
  }, [level, settled, showIntro, drawerOpen, promo, takeBuild, r.stage, r.turn, r.moves, roll, goTo, speed, act, company, r, big]);

  // Auto-continue must not stall on every new raid's Incident Report (playtest audit): open the doors after a short read.
  // Tommy (auto only after a clear): on a dungeon not yet cleared, Auto-continue doesn't open the doors by itself.
  const autoOk = autoAllowed(company, r.dungeon);
  const introMs = introAutoCloseMs(autopilot === 'continue' && !autoOk ? 'path' : autopilot, speed);
  useEffect(() => {
    if (!showIntro || introMs === null || drawerOpen || !(cardUp || champUp)) return; // never counts down unseen
    const t = window.setTimeout(() => setShowIntro(false), introMs);
    return () => window.clearTimeout(t);
  }, [showIntro, introMs, drawerOpen, cardUp, champUp]);

  const resolve = useCallback(() => act(c => (c.raid?.stage === 'battle' ? resolveRaidBattle(c) : c), 'tap'), [act]);
  // v0.10 battle intro: playing by hand (Off or Auto-roll), a fight that has not started yet pauses on its stance
  // picker (and, Off only, the Red Tape complaint). Playback locks the fight, so a reload never reopens the picker.
  const fighting = settled && r.stage === 'battle' && !!r.battle;
  const intro = fighting && !r.stanceLocked && level <= 1 && (battleStanceOptions(company).length > 0 || (level === 0 && !!redTapeStunTarget(company)));
  // v0.10 R-039 (Decision 14): Auto-continue fights each post in its recommended stance; playing by hand keeps yours.
  const startFight = useCallback(() => act(c => lockBattleStance(level >= 3 ? applyRecommendedStance(c) : c)), [act, level]);
  useEffect(() => { if (fighting && !intro && !r.stanceLocked) startFight(); }, [fighting, intro, r.stanceLocked, startFight]);
  // v0.12 run boards: the third mark is when the Heart's door opens; the party still walks there (no alarm pull).
  const run = isRunBoard(d);
  const gates: [number, number, number] = run ? [gatesFor(d)[0], gatesFor(d)[1], doorTurn(d)] : gatesFor(d);
  const nextGate = r.gatesDone < 3 ? gates[r.gatesDone]! : null;
  const bossNext = nextGate !== null && r.turn + 1 >= nextGate && !(run && r.gatesDone === 2 && r.pos !== layout.end);
  const reach = phase.kind === 'nudge' ? nudgeReach(company) : settled && r.stage === 'roll' && !r.netted && !bossNext ? reachableTiles(layout, r.pos)
    : phase.kind === 'dice' ? new Map<number, number>() /* the lead (one focus at a time): no pips while the die tumbles; the walk lights its own path */
    : phase.kind === 'hop' ? new Map(phase.path.slice(phase.step).map((t, i) => [t, phase.step + i + 1] as [number, number])) /* the lead: the path lights 1→N as the hero walks it */
    : new Map<number, number>(); // v0.9 WP-02
  const forkOptions = settled && r.stage === 'fork' ? r.fork?.options ?? [] : [];
  // v1 juice R-009: hope pips on the reachable tiles, and the Bullseye / So close chip once the token has landed.
  const hope = reach.size ? hopeRead(company, d, reach, r.monsterHp, r.burnt ?? []) : null;
  const landed = useLandedKey(entryKey(r.log.at(-1)), phase.kind === 'pause' || settled);
  const callout = useRollCallout(journal, landed, speed);
  useEffect(() => { if (callout) announce(callout.text, { priority: 0 }); }, [callout?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  const cues = forkOptions.length ? forkCues(company, r) : []; // v1.0 W4 R-019: same order as r.fork.options
  const here = d.tiles[shown];
  // v0.9.1: "RAID 2 · DUNGEON 3" truncated beside the Red Tape count on a phone; the label is compact, the full text is its name.
  const raidKind = r.info.champion ? 'Champion raid' : r.replay ? 'Replay raid' : `Raid ${r.raidNo}`;
  const raidTitle = `${raidKind} · Dungeon ${r.dungeon}`;
  // S2 (Redesign v2, doc 69 step 2): the menu, the threat read, the party file and the speed are pop-overs off the HUD.
  const [menuOpen, setMenuOpen] = useState(false);
  const [threatOpen, setThreatOpen] = useState(false);
  const [partyOpen, setPartyOpen] = useState(false);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [wallet, setWallet] = useState<Currency | null>(null); // I1 ruling: the gold + opens K1's wallet sheet (never a store)
  const hidden = raidChromeHidden(company); // E6 hook: the walkthrough can hide the dock's chips
  const hereName = here ? (here.kind === 'trap' ? trapText(here.trap ?? 'spikes').name : tileText(here.kind).name) : '—';
  const ahead = run && r.gatesDone === 2 ? (r.turn + 1 >= gates[2] ? 'The Heart\'s door is open: the end of the road' : `The Heart's door opens in ${rolls(Math.max(0, gates[2] - r.turn))}`)
    : nextGate !== null ? `${CONTENT05.board.bosses[(['mini', 'mid', 'final'] as const)[r.gatesDone]!]} in ${rolls(Math.max(0, nextGate - r.turn))}` : 'The Dungeon Heart';
  const aheadShort = run && r.gatesDone === 2 ? ahead : nextGate !== null ? `${GATE_LABEL[(['mini', 'mid', 'final'] as const)[r.gatesDone]!]} in ${rolls(Math.max(0, nextGate - r.turn))}` : ahead;
  const tray = calm && redesignOn(); // S2: redesign C's dice tray (below)
  const trayMoving = tray && (phase.kind === 'dice' || phase.kind === 'hop'); // docs/98 rule 5: the greyed Roll says why
  const starting = showIntro && r.turn === 0;
  const rollSub = trayMoving ? 'Roll unlocks when they land' : (settled && rollReason(r.stage)) || phase.kind === 'nudge' ? (phase.kind === 'nudge' ? 'Spend Red Tape or keep the roll' : null) : starting ? 'Start the raid' : bossNext ? 'The alarm rings' : heroesAlive(r).length === 1 ? 'The hero moves' : `${heroesAlive(r).length} heroes move`;

  // I1 (C9) / the lead: a toast never hides the HUD; in the raid it sits just above the GO bar (raidHud.css), so nothing is measured.
  const battleUp = settled && r.stage === 'battle' && !!r.battle; // v1.0 QA V1-04: the screen under the battle overlay is skipped (v05.css)
  const fightBeat = phase.kind === 'pause' && r.stage === 'battle'; // S5 (S2's item 5): the beat before a room fight: the party braces on the board
  const narration = <NarrationStrip r={r} entry={(phase.kind === 'dice' && diceTurn.current === r.log.at(-1)?.turn) || phase.kind === 'hop' ? r.log.at(-2) : r.log.at(-1)} fresh={popup?.key ?? null} kind={popup?.kind ?? r.log.at(-1)?.kind ?? 'start'} />; // S5: the ticker's fallback and its between-events line
  // S7 docs/96 (the lead, with S5): under calm the ticker's cards show on the status band's party line, never over the board
  const ticker = <Suspense fallback={calm ? null : narration}><RaidTicker company={company} raid={r} speed={speed} autopilot={level >= 1} decision={phase.kind === 'nudge'} calm={calm} ready={phase.kind === 'pause' || settled} blocked={settled && (r.stage === 'battle' || (level < 3 && (r.stage === 'pick' || r.stage === 'memo')))}>{!calm && narration}</RaidTicker></Suspense>;
  const autoChip = hidden.autopilot ? <span className="s2-dock-gap" /> : <RaidModeChip label={AUTOPILOT.find(a => a.id === autopilot)!.label} auto={level > 0} open={modeOpen} onOpen={() => setModeOpen(true)} fresh={!!hidden.autoNew} />;
  const rollButton = <button type="button" className={`v5-roll s2-roll k-btn k-btn--primary ${phase.kind === 'dice' ? 'rolling' : ''}`} /* K1 kit primary (the class v5-roll stays for the coach and the dice hold) */ data-coach="raid.roll" data-intro="roll" data-starting={starting || undefined} disabled={!settled || r.stage !== 'roll'} {...hold} onClick={() => { handRoll.current = true; roll(); }}>{/* v1.0 W5 R-034: named by its visible text */}
        <Die value={phase.kind === 'dice' ? 0 : r.log.at(-1)?.roll ?? 1} rolling={false} />{/* v1 juice: no spoiler while the big die tumbles */}
        <span className="s2-roll-text">
          {/* v1.0 W4 R-018: while the raid waits on another choice, the greyed button says which (same size as "Roll dice") */}
          {/* Q1-013: while the die waits on the Red Tape choice, the greyed button says so */}
          <span data-why={(settled && rollReason(r.stage)) || phase.kind === 'nudge' ? 'true' : undefined}>{trayMoving ? 'Moving…' : phase.kind === 'nudge' ? 'Choose a move above' : (settled && rollReason(r.stage)) || (bossNext ? 'Boss!' : 'Roll dice')}</span>
          {!(settled && rollReason(r.stage)) && phase.kind !== 'nudge' && bossNext && <span className="a11y-sr"> Roll dice</span>}
          {rollSub && <small className="s2-roll-sub" aria-hidden="true">{rollSub}</small>}
        </span>
      </button>;
  // S2, redesign C step 2 (docs/98): under the calm raid the roll lives in the dice tray (no die over the board).
  const placeName = (i: number) => { const t = d.tiles[i]; return !t ? null : t.kind === 'minion_room' ? roomName(d, i) : t.kind === 'trap' ? trapText(t.trap ?? 'spikes').name : tileText(t.kind).name; };
  const lastRoll = tray ? [...r.log].reverse().find(e => typeof e.roll === 'number' && e.roll > 0)?.roll : undefined;
  const trayLanding = phase.kind === 'hop' ? phase.path.at(-1) ?? r.pos : r.pos;
  const trayRoll: TrayRoll | null = !tray ? null : phase.kind === 'dice'
    ? { value: phase.value, rolling: true, hand: !!phase.hand, dest: null, line: '', hops: null }
    : lastRoll ? { value: lastRoll, rolling: false, hand: false, dest: placeName(trayLanding), line: landingQuote(company, r, trayLanding),
      hops: phase.kind === 'hop' ? { total: phase.path.length, done: phase.step } : null } : null;
  const trayEl = tray ? <Suspense fallback={<>{autoChip}{rollButton}</>}><DiceTray roll={trayRoll} speed={speed} auto={autoChip} button={rollButton} /></Suspense> : null;
  return <div className={`v5-raid${calm ? ' is-calm' : ''}`} data-battle-up={battleUp ? '' : undefined}>
    {calm ? <><Suspense fallback={<section className="rc-band" aria-label="Raid status" />}>{/* S7 docs/96: the status band, two lines (its own chunk) */}
      <CalmBand company={company} act={act} r={r} run={run} ahead={aheadShort} title={raidTitle} redTape={introAllows(company, 'red_tape')} event={eventRaidOn(company)}
        ticker={ticker} partyOpen={partyOpen} onParty={() => setPartyOpen(true)} onThreat={() => setThreatOpen(true)} onLeave={() => setLeaving(true)} d={d}
        speed={speed} onSpeed={onSpeed} speeds={hidden.speed ? [] : boardSpeeds(company)} /></Suspense>
      <PartyPanel r={r} run={run} open={partyOpen} setOpen={setPartyOpen} drawerOnly />
    </> : <>
    {/* S2 HUD line 0: back, the raid's title, the wallet and the raid menu */}
    <div className="v6-raid-top s2-top">{/* K1 Phase 3.1: the GO bar's ‹ Back leaves the raid (V04App's RaidBack); the title gets the room */}
      <span className="s2-title" data-coach="raid.title"><b data-long={r.info.name.length > 22 || undefined}>{r.info.name}</b><h1 className="v6-label v91-raid-title" title={raidTitle}><span aria-hidden="true">{raidKind} · D{r.dungeon}</span><span className="a11y-sr">{raidTitle}</span></h1>{/* v1.0 W5: the raid's one h1 */}</span>
      <span className="v6-raid-wallet s2-wallet">{/* v0.9 WP-02 */}{introAllows(company, 'red_tape') && <RedTapeCount r={r} />}<button type="button" className="s2-amt s2-coin" data-currency="gold" aria-haspopup="dialog" aria-label={`Gold ${kitNum(company.gold)}. Open the wallet`} onClick={() => setWallet('gold')}><UiIcon name="gold" /><Odometer value={company.gold} sound /><span className="s2-plus" aria-hidden="true"><Icon name="plus" /></span></button></span>
      <button type="button" className="s2-menu-btn" data-coach="raid.menu" aria-label="Raid menu" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><span aria-hidden="true">⋯</span></button>
    </div>
    {/* S2 HUD line 1: the party, its HP and the goal (a chip: it opens the party file) */}
    <PartyPanel r={r} run={run} open={partyOpen} setOpen={setPartyOpen} />
    </>}
    <ParcelCounter raid={r} />
    <HeatMeter raid={r} />
    {!calm && <>    {/* S2 HUD line 2: one clock. The alarm track with the three boss rooms, the next one in rolls, and its odds (a chip: it opens the threat read) */}
    <section className="rr-status s2-hud-alarm" aria-label="Raid status">
      <HudAlarm company={company} r={r} gates={gates} run={run} ahead={aheadShort} onOpen={() => setThreatOpen(true)} open={threatOpen} withCard={cardUp} />
      {/* v0.8 board legibility */}<LegendButton className="rr-legend" iconOnly withDivision={d.tiles.some(t => isDivisionTile(t.kind))} kit={dungeonKit(d.theme, activeDivision(company))} redTape={redTapeRaid(r)} />
    </section></>}
    <div className="v5-board-wrap" data-coach="raid.board">
      {/* while a modal card is up over it (the first-raid card, the Big Call), the board under it is inert: no hidden targets under the card (axe target-size) */}
      <div className="s2-board-host" inert={cardUp || (big && !calm) || battleUp ? true : undefined}>{/* S7 docs/96: under calm the Big Call is chosen on the board itself */}{/* DEMO-1 (a11y:251 flake): nothing under the fight takes focus or counts as a target, even while its overlay animates in */}
      {!boardReady ? <div className="v5-board-viewport" aria-hidden="true" /> : <BoardStage company={company} d={d} token={{ at: shown, look: (r.heroes.find(h => h.hp > 0) ?? r.heroes[0]!).look, classId: (r.heroes.find(h => h.hp > 0) ?? r.heroes[0]!).classId, count: heroesAlive(r).length, hopping: phase.kind === 'hop', brace: fightBeat, pace: speed }}
        reach={reach} forkOptions={forkOptions} onChoose={calm && big ? (o: number) => takeBigCall(o, true) : goTo} monsterHp={r.monsterHp} gatesDone={r.gatesDone} burnt={r.burnt}
        spotlight={settled && r.stage === 'build' && level < 3 ? buildTile(r.build?.[buildPick]) : null} promoted={promo} hope={hope} callout={callout}
        onTile={settled && (r.stage === 'roll' || r.stage === 'fork') ? setManage : undefined} onBossRoom={settled && (r.stage === 'roll' || r.stage === 'fork') ? g => setManage({ gate: g }) : undefined} tileDecor={stickerDecor}
        choices={boardNudge ?? undefined} onChoice={boardNudge ? chooseOnBoard : undefined} forkTags={boardForkTags} /* S2 × S7 (docs/96): decisions on the board */
        moving={phase.kind === 'dice' || phase.kind === 'hop' || fightBeat} /* the lead: one focus at a time while the roll resolves (S5: and the beat before a fight) */
        landing={trayMoving ? { tile: trayLanding, kicker: phase.kind === 'hop' ? `Lands here · Hop ${phase.path.length}` : 'Lands here', title: placeName(trayLanding) ?? '', line: landingQuote(company, r, trayLanding) } : null} /* S2, redesign C: the one label while they move */ />}
      </div>
      <RaidOverlaySlot company={company} />{/* S2: E3's event tiles draw here, over the diorama */}
      {phase.kind === 'dice' && !tray && <RaidDie key={`${r.turn}:${phase.value}`} value={phase.value} speed={speed} hand={phase.hand} />}{/* Package D §8 (was v1 juice R-009's DiceTumble) */}
      <TrapCombo j={journal} landed={landed} />{/* v1 juice R-035 */}
      {/* v0.9 WP-02; S7 docs/96: under calm the board's landing tiles are the choice (S2), so no bar over it */}{!calm && phase.kind === 'nudge' && r.stage === 'roll' && r.turn + 1 === phase.turn && <NudgeBar company={company} die={phase.die} onChoose={bend} />}
      {snip && <RedTapeSnip key={snip} />}
      {/* S7 docs/96 (calm): the fork is chosen on the board itself (its corridor tiles are buttons); no panel over it */}
      {forkOptions.length > 0 && !big && !calm && <div className="v5-fork-bar s2-choice" role="group" aria-label="Choose a corridor" data-coach="raid.fork" data-intro="fork">
        <h2 className="s2-choice-title">Pick their corridor</h2>
        {forkOptions.map((o, oi) => {
          // Show where the party actually LANDS with the rest of this roll (critic review: the first tile misled).
          const route = r.fork ? walk(layout, r.fork.at, r.fork.steps, o) : null;
          const end = route?.path[route.path.length - 1] ?? o;
          const tile = d.tiles[end]!;
          const name = tile.kind === 'trap' ? trapText(tile.trap ?? 'spikes').name : tileText(tile.kind).name;
          const effect = route?.stop ? '' : landingQuote(company, r, end); // v0.8 WP-08
          return <button key={o} type="button" className="v4-secondary s2-choice-opt" onClick={() => goTo(o)}><b>{branchLabel(layout, o, r.fork?.at)}</b> <small>{route?.stop ? `→ ${name}, then another fork` : `lands on ${name}`}</small>{/* v0.8 WP-08 */}{effect && <small className="v8-landing">{effect}</small>}<ChoiceCueRow cue={cues[oi]} />{/* v1.0 W4 R-019 */}</button>;
        })}
      </div>}
      {/* S2: the first-raid card sits on the board; Open the doors (or Roll) starts the raid */}
      {cardUp && <PartyIntro r={r} company={company} act={act} line={!!hidden.partyLine} auto={introMs !== null} autoLocked={autopilot === 'continue' && !autoOk} onGo={() => { setShowIntro(false); play('card'); }} onThreat={() => setThreatOpen(true)} odds={<FirstOdds company={company} />} /* v0.8 WP-08; Staff it lives in the threat read (v1.0 W7 R-057) */
        premise={<><Premise company={company} raid={r} />{autopilot !== 'off' && newDungeonFirstRaid(r) && !d.cleared && <HandPlayInvite line="A new floor plan to learn. Play this first raid by hand: herd them over traps, away from campfires." action="Play this one by hand" onHand={() => onAutopilot('off')} />}</> /* v1.0 W4 R-007 */} />}
    </div>
    {/* v1.0 W7 (R-013, DANA-04): the strip says the joke first and the number second; v1 juice R-009: the landing's line waits for the landing */}
    {/* Package D §7 (D2-09): the board's event cards take the ticker; the narration shows between them; S5: the ticker is lazy, the narration its fallback; S7 docs/96: no strip in the calm raid */}{!calm && ticker}
    <Coach company={company} act={act} />
    {!calm && <EventRaidStrip company={company} act={act} />}{/* v1.0 E3 live events: renders nothing unless an event runs on this (frontier) board */}
    {/* v0.8 WP-04: the forks and cards explainers moved to Home's calm queue (help/seen.ts). */}
    {/* S2 dock: Autopilot · Roll · Speed (Leave moved to the raid menu); S7 docs/96 (calm): Autopilot · Roll, or one prompt line */}
    {calm && cardChoice ? <Suspense fallback={null}><CalmCardZone company={company} act={act} r={r} onBuildTake={takeBuild} onBuildLook={setBuildPick} /></Suspense>
    : calm ? <Suspense fallback={<div className="v5-raid-controls s2-dock">{autoChip}{rollButton}</div>}><CalmAction moment={{ nudge: phase.kind === 'nudge', fork: forkOptions.length > 0, big: big ? { auto: level >= 2, onAutoPick: () => takeBigCall(bestFork(company, r), false), key: forkKey(r) } : undefined, cards: settled && level < 3 && (r.stage === 'pick' || r.stage === 'build' || r.stage === 'memo') }} auto={tray ? null : autoChip} roll={trayEl ?? rollButton} /></Suspense>
    : <div className="v5-raid-controls s2-dock">{autoChip}{rollButton}{hidden.speed ? <span className="s2-dock-gap" /> : <RaidSpeedChip speed={speed} open={speedOpen} onOpen={() => setSpeedOpen(true)} /* the lead (Tommy): no board 4×, so no "Try 4×" hint */ />}</div>}
    {modeOpen && <RaidModeSheet open={modeOpen} onClose={() => setModeOpen(false)} options={AUTOPILOT.filter(a => autopilotOpen(company, a.id))} value={autopilot} onChoose={onAutopilot} speed={speed} onSpeed={onSpeed} speeds={calm ? boardSpeeds(company).filter(v => v <= 2) : boardSpeeds(company)}
      note={redTapeRaid(r) && autopilot !== 'off' ? (level === 1 ? 'Keeps every roll as it comes.' : 'Spends Red Tape when a nudge lands better.') : ''} />}
    {/* Q3 perf: the pop-overs mount only while open */}
    {speedOpen && <RaidSpeedSheet open onClose={() => setSpeedOpen(false)} speed={speed} onSpeed={onSpeed} speeds={boardSpeeds(company)} />}
    {menuOpen && <RaidMenu open onClose={() => setMenuOpen(false)} items={[
      { id: 'party', label: 'Party file', hint: `${r.info.name}: who they are and what they carry`, onPick: () => setPartyOpen(true) },
      { id: 'threat', label: 'Threat read', hint: 'Your boss rooms against this party', onPick: () => setThreatOpen(true) },
      { id: 'leave', label: 'Leave this raid', hint: 'Counts as a loss: they leave with what they carry', danger: true, onPick: () => setLeaving(true) },
      // E6 (the lead's audit A05): Skip tour sits in the menus, not in a pill over the HUD (IntroLayer opens its confirm;
      // the event is layerCopy.ts INTRO_SKIP_EVENT, written out so the entry does not load that copy).
      ...(introActive(company) ? [{ id: 'skip-tour', label: 'Skip tour', hint: 'I know my way around', onPick: () => window.dispatchEvent(new Event('da:intro-skip')) }] : []),
    ]} />}
    {threatOpen && <Drawer open onClose={() => setThreatOpen(false)} title="Threat read">
      <div className="s2-threat" data-raid-threat>
        <p className="rr-here"><span><b>Here</b> {hereName}</span><span><b>Ahead</b> {ahead}</span></p>
        <ThreatList company={company} act={act} />
        <p className="v4-muted">The alarm rings at each boss room's roll and pulls the party in, wherever they stand. Tap a boss room on the floor plan to restaff it.</p>
      </div>
    </Drawer>}
    {/* a link out of the wallet leaves the raid waiting (Resume on the bar), exactly like ‹ Dungeons */}
    {wallet !== null && <WalletSheet company={company} kind={wallet} onPick={setWallet} onClose={() => setWallet(null)} onGo={(t: WalletTab) => requestTab(t as Parameters<typeof requestTab>[0])} />}
    <LeaveConfirm company={company} open={leaving} onStay={() => setLeaving(false)} onLeave={() => { setLeaving(false); act(abandonRaid); }} />
    {/* v1 juice R-027: a champion's intro card comes first; the Incident Report follows */}
    {champUp && <ChampionIntro company={company} r={r} auto={level >= 3} speed={speed} onDone={() => setChampion(false)} onHand={() => onAutopilot('roll')} />}
    {battleUp && r.battle && <BattleOverlay company={company} r={r} d={d} act={act} speed={battleSpeed} onSpeed={setBattleSpeed} hideSpeed={hidden.speed} intro={intro} manual={level === 0} startFight={startFight} resolve={resolve} drawerOpen={drawerOpen} />}
    <ManageDrawer company={company} act={act} n={r.dungeon} target={manage} onClose={() => setManage(null)} />
    {big && !calm && <BigCallCard key={forkKey(r)} company={company} r={r} auto={level >= 2} onChoose={takeBigCall} />}{/* v1.0 UX pass 2: the Big Call */}
    {!calm && settled && r.stage === 'pick' && level < 3 && <PickOverlay company={company} r={r} act={act} />}
    {!calm && settled && r.stage === 'build' && level < 3 && <BuildSheet company={company} r={r} pick={buildPick} onPick={setBuildPick} onTake={takeBuild} />}
    {!calm && settled && r.stage === 'memo' && level < 3 && <MemoOverlay company={company} r={r} act={act} /* v0.8 WP-08 */ />}
  </div>;
}

/** S2: HP through the kit's number display (doc 70 §3.6.1: K … Dc, then aa; I1 hold: no raw numbers). */
export const hpNum = (n: number) => kitNum(n);
/** E6: the autopilot modes the walkthrough has opened (all of them outside it). Off is always there. */
const autopilotOpen = (c: CompanyState, id: Autopilot) => id === 'off' || introAllows(c, ({ roll: 'auto_roll', path: 'auto_path', continue: 'auto_continue' } as const)[id]);
/** E6: the speeds the walkthrough has opened (1× always; 2× from b1b; 4× after it). */
/** The board's speeds: E6's walkthrough opens 2× and 4× step by step (the board only, the lead). */
/** The lead (Tommy: "1× is plenty fast… I don't see a benefit of 4×"): the board has 1× and 2× only (fights keep 4×). */
export const boardSpeeds = (c: CompanyState) => [1, ...(introAllows(c, 'speed_2x') ? [2] : [])];

const rolls = (n: number) => (n <= 1 ? (n === 1 ? 'the next roll' : 'now') : `${n} rolls`);
const lead = (r: RaidState) => { const up = heroesAlive(r); return up.length === 1 ? up[0]!.name.split(/\s+/)[0]! : 'the party'; };

/**
 * S2 (doc 69 step 2, lane 1 C8): the stake line above the arena, what this fight decides, in words. Read from the
 * engine's rules (resolveRaidBattle): a lost Mini- or Mid-boss lets the party walk on, a lost Final boss ends the raid
 * with the party out of the door, and a room fight never ends the raid.
 */
export function battleStake(r: RaidState, run = false): { head: string; text: string } {
  const who = lead(r);
  const ctx = r.context;
  if (ctx?.kind === 'boss') {
    if (ctx.gate === 'final') return { head: 'This fight decides the raid:', text: run ? `lose and ${who} reaches the Dungeon Heart with the loot.` : `lose and ${who} escapes with the loot.` };
    return { head: 'This fight decides:', text: `lose and ${who} walks on to the ${CONTENT05.board.bosses[ctx.gate === 'mini' ? 'mid' : 'final']}.` };
  }
  return { head: 'Room fight.', text: 'It never ends the raid.' };
}

/** S2: the battle overlay: title, the stake line, the fight, and the dock (Speed chip · Skip to the result). */
function BattleOverlay({ company, r, d, act, speed, onSpeed, hideSpeed = false, intro, manual, startFight, resolve, drawerOpen }: {
  company: CompanyState; r: RaidState; d: ReturnType<typeof dungeonOf>; act: Act; speed: number; onSpeed: (s: number) => void; hideSpeed?: boolean; intro: boolean; manual: boolean; startFight: () => void; resolve: () => void; drawerOpen: boolean;
}) {
  const [speedOpen, setSpeedOpen] = useState(false);
  const kind = r.context?.kind === 'boss' ? GATE_LABEL[r.context.gate] + ' fight' : 'Room fight';
  const where = r.context?.kind === 'boss' ? CONTENT05.board.bosses[r.context.gate] : r.context?.kind === 'room' ? roomName(d, r.context.tile) : tileText('minion_room').name;
  const stake = battleStake(r, isRunBoard(d));
  return <div className="v5-overlay v5-battle-overlay s2-battle">
    <header className="v5-battle-head s2-battle-head"><span><b>{kind} · {where}</b><small>D{r.dungeon} · {r.info.name}</small></span></header>
    <p className="s2-stake" data-battle-stake data-coach="battle.stake" data-stake={r.context?.kind === 'boss' ? r.context.gate : 'room'}><b>{stake.head}</b> {stake.text}</p>
    {/* v0.10 */}{intro && <BattleIntro company={company} act={act} manual={manual} onFight={startFight} speed={speed} hold={drawerOpen} />}
    <Suspense fallback={null}><BattleView paused={intro} battle={r.battle!} speed={speed} onDone={resolve} panel={{ stance: isUnlocked(company, 'stances') ? STANCE_TEXT[battleStance(company)].name : null }} /* v1.0 UX pass 2 (#14) */ theme={dungeonKit(d.theme, activeDivision(company))} bossGate={r.context?.kind === 'boss' ? r.context.gate : undefined} scene={{ dungeon: r.dungeon, tile: r.context?.kind === 'room' ? r.context.tile : undefined }} /* docs 56/57: this room's scene */ evolved={new Set((Object.entries(r.skills) as [SkillId, number][]).filter(([, l]) => l >= SKILL_MAX_LEVEL).map(([id]) => id))} /></Suspense>
    <div className="v4-battle-controls s2-battle-dock">
      {hideSpeed ? <span className="s2-dock-gap" /> : <span className="s2-battle-speed">
        <button type="button" className="rr-mode-chip s2-chip" data-coach="battle.speed" data-intro="speed" data-battle-speed={speed} aria-haspopup="true" aria-expanded={speedOpen} aria-label={`Battle speed ${speed}×`} onClick={() => setSpeedOpen(o => !o)}><small>Battle</small><b>{speed}×</b></button>
        {speedOpen && <span className="s2-pop" role="group" aria-label="Battle speed">
          <small>Faster never changes the result.</small>
          <span className="rr-seg">{BATTLE_SPEEDS.map(v => <button key={v} type="button" aria-pressed={speed === v} onClick={() => { onSpeed(v); setSpeedOpen(false); }}>{v}×</button>)}</span>
        </span>}
      </span>}
      <button type="button" className="v4-secondary s2-skip" data-coach="battle.skip" onClick={resolve}>Skip to the result</button>
    </div>
  </div>;
}

export { oddsN8 } from './raid/odds'; // I1 ruling (LANGUAGE N8)

/** S2 HUD line 2: the alarm track (three boss rooms on it), "Roll 3 of 24 · Mini-boss in 5 rolls", and the next room's odds. */
function HudAlarm({ company, r, gates, run, ahead, onOpen, open, withCard = false }: { company: CompanyState; r: RaidState; gates: [number, number, number]; run: boolean; ahead: string; onOpen: () => void; open: boolean; /** the first-raid card is up and reads every room: share it */ withCard?: boolean }) {
  // v1.0 QA V1-04 (C10): the read (battle previews) follows one render behind, so a roll paints first.
  // Q3 (perf R-1): the read (battle previews) is never in the tap's task: the first render has none (initial value null)
  // and later turns follow one render behind (v1.0 QA V1-04).
  const later = useDeferredValue<CompanyState | null>(company, null);
  // H1 h1-020 (the lead's ruling): the boss-room read follows one render behind; the whole-raid odds are built in idle
  // time (engine/odds.ts raidOddsStep) and the chip repaints when they are in (useOddsVersion).
  const oddsV = useOddsVersion();
  const t = useMemo(() => (later ? nextGateRead(later, withCard) ?? undefined : undefined), [later, withCard, oddsV]);
  const o = t ? oddsN8(t) : null, word = o?.word ?? null;
  // Named by its visible text (axe label-content-name-mismatch); the track's own label is read inside it.
  return <button type="button" className="s2-alarm" data-coach="raid.alarm" aria-haspopup="dialog" aria-expanded={open} onClick={onOpen}>
    <span className="s2-alarm-main">
      <AlarmMeter r={r} gates={gates} run={run} heartOnly={!introAllows(company, 'mini_mid_boss')} />
      <span className="s2-alarm-line">Roll {r.turn} of {gates[2]} · {ahead}</span>
    </span>
    {word && t && o && introAllows(company, 'odds_chip') && <b className="s2-odds" data-odds={o.id} data-coach="raid.odds" data-intro="odds-chip">{word}</b>}
  </button>;
}

function Die({ value, rolling, big = false }: { value: number; rolling: boolean; big?: boolean }) {
  const pips: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  return <span className={`v5-die ${big ? 'big' : ''} ${rolling ? 'tumble' : ''}`} aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => <i key={i} className={pips[value]?.includes(i) ? 'on' : ''} />)}
  </span>;
}

function PartyPanel({ r, run = false, open, setOpen, drawerOnly = false }: { r: RaidState; run?: boolean; open: boolean; setOpen: (o: boolean) => void; /** S7 docs/96: the calm band draws the party line; this keeps the party file */ drawerOnly?: boolean }) {
  const winded = partyWinded(r);
  const skills = Object.entries(r.skills) as [SkillId, number][];
  const up = heroesAlive(r);
  const hp = up.reduce((t, h) => t + Math.max(0, h.hp), 0), max = r.heroes.reduce((t, h) => t + h.maxHp, 0);
  const goal = up.length === 0 ? 'Every hero is down' : `Down ${up.length === 1 ? up[0]!.name.split(/\s+/)[0] : `all ${up.length}`} before ${run ? 'the Heart' : 'the Final boss'}`;
  // S2 HUD line 1 (doc 69 step 2): the heroes with their HP, the party's HP in a number and the goal; the whole line is
  // a chip that opens the Party file. The loot sack, Winded, skills and the Board's note ride small after the goal.
  if (drawerOnly) return open ? <PartyFile r={r} winded={winded} skills={skills} onClose={() => setOpen(false)} /> : null;
  return <section className="rr-party s2-hud-party" aria-label="Raiding party">
    <button type="button" className="rr-party-open s2-party" data-coach="raid.party" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
      <span className="rr-party-heroes">
        {r.heroes.map(h => <span key={h.id} className={`v5-hero-chip ${h.hp <= 0 ? 'down' : ''}`}>
          <span className="v5-hero-portrait"><HeroFace raid={r} hero={h} />{h.hp <= 0 && <span className="v5-soul small"><UiIcon name="soul" /></span>}
            {h.pending.length > 0 && <span className="rr-hero-status">{h.pending.map(st => <StatusIcon key={st} status={st} />)}</span>}</span>
          <i className="rr-hp" aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(100, (h.hp / h.maxHp) * 100))}%` }} /></i>
          <span className="a11y-sr">{h.name}, {h.hp <= 0 ? 'down, soul collected' : `${Math.round(h.hp)} of ${h.maxHp} HP`}</span>
        </span>)}
      </span>
      <span className="s2-goal">
        <span className="s2-goal-top"><b data-party-hp><Num value={hp} /> HP<span className="a11y-sr"> of {hpNum(max)}</span></b>
        <span className="rr-party-chips">
          <span title="Loot sack"><LootSack state={lootSackStateFor(r.sack, r.pot)} /> {abbreviate(r.sack)}<span className="a11y-sr"> gold in the loot sack</span></span>
          {/* v0.8 WP-01: the party's Winded stacks, until the next boss fight */}
          {winded > 0 && <span className="v8-winded-chip" title={`Winded: −${RAID.windedPct * winded}% attack and defence until the next boss fight`}><WindedIcon /> ×{winded}<span className="a11y-sr"> Winded</span></span>}
          {skills.map(([id, lv]) => <span key={id} className="v5-skill-chip" title={skillText(id).name}><EffectSprite skill={id} /> {lv}<span className="a11y-sr"> {skillText(id).name}</span></span>)}
          {/* v1.0 docs/50: the Board directive this raid runs under (a sticky note), and the Nemesis tag */}
          {r.directive && DIRECTIVES[r.directive] && <span className="sp-raid-note" data-raid-directive={r.directive}>{DIRECTIVES[r.directive].name}</span>}
          {r.nemesis && <span className="sp-raid-note nemesis" data-raid-nemesis>Nemesis</span>}
        </span></span>
        <small>{goal}</small>
      </span>
      <span className="s2-more" aria-hidden="true">›</span>
    </button>
    {open && <PartyFile r={r} winded={winded} skills={skills} onClose={() => setOpen(false)} />}
  </section>;
}

/** The party file (a sheet): who they are, what they carry, the loot sack and the strip's chips in words. */
function PartyFile({ r, winded, skills, onClose }: { r: RaidState; winded: number; skills: [SkillId, number][]; onClose: () => void }) {
  return <Drawer open onClose={onClose} title={r.info.name}>{/* Q3 perf: mounted only while open */}
      <p><b>Purpose of visit:</b> {purposeOfVisit(r)}</p>
      {r.heroes.map(h => <div key={h.id} className={`v6-hero-row ${h.hp <= 0 ? 'down' : ''}`}>
        <span className="v5-portrait"><HeroFace raid={r} hero={h} /></span>
        <span><b>{h.name}</b><small>Lv {h.level} {CONTENT.adventurers.classes.find(c => c.id === h.classId)?.name ?? h.classId} · {h.hp <= 0 ? 'down (soul collected)' : `${Math.round(h.hp)}/${h.maxHp} HP`}</small>
          <small>Carrying {h.gear.length} item{h.gear.length === 1 ? '' : 's'}{h.pending.length ? ` · arriving with ${h.pending.join(', ')}` : ''}</small></span>
      </div>)}
      <p className="v4-muted">Loot sack: {abbreviate(r.sack)} gold. Win and you take it back with 50% interest. Every hero you down drops everything they carry.</p>
      {/* raid room: the strip's chips in words, for a phone (no hover titles) */}
      <p className="v4-muted" data-party-raid-line>Lap {r.laps + 1}{winded > 0 ? ` · Winded ×${winded} (−${RAID.windedPct * winded}% attack and defence until the next boss fight)` : ''}{skills.length ? ` · Your monsters' skills: ${skills.map(([id, lv]) => `${skillText(id).name} Lv ${lv}`).join(', ')}` : ''}{r.directive && DIRECTIVES[r.directive] ? ` · Board directive: ${DIRECTIVES[r.directive].name}` : ''}{r.nemesis ? ' · Nemesis party' : ''}</p>
    </Drawer>;
}

/** S2: the alarm track. The three boss rooms sit on it as numbered stops (1, 2, ★); done ones grey, the next one red. */
function AlarmMeter({ r, gates, run = false, heartOnly = false }: { r: RaidState; gates: [number, number, number]; run?: boolean; /** E6: the walkthrough shows only the Heart */ heartOnly?: boolean }) {
  const final = gates[2];
  const pct = Math.min(100, (r.turn / final) * 100);
  return <span className="v5-alarm s2-track" role="img" aria-label={`Boss alarm: turn ${r.turn} of ${final}`}>{/* v1.0 QA V1-04: a named graphic (axe: a label needs a role) */}
    <span className="v5-alarm-track"><i style={{ width: `${pct}%` }} />
      {(['mini', 'mid', 'final'] as const).map((g, i) => heartOnly && g !== 'final' ? null : <span key={g} className={`v5-alarm-gate s2-stop ${r.gatesDone > i ? 'done' : r.gatesDone === i ? 'next' : ''}`} data-gate={g} style={{ left: `${(gates[i]! / final) * 100}%` }} title={run && g === 'final' ? `The Heart's door opens at roll ${gates[i]}` : `${GATE_LABEL[g]} at roll ${gates[i]}`}>
        <span aria-hidden="true">{['1', '2', '★'][i]}</span>
      </span>)}
    </span>
  </span>;
}

/**
 * S2 (doc 69 step 2, lane 1 C2/M4): the first-raid card. The Incident Report is a folder card on the board, not a
 * full-screen form: who came, why, their HP, and your three boss rooms against them. Open the doors starts the raid,
 * and so does the dock's Roll (the board and the HUD stay live around it).
 */
function PartyIntro({ r, company, act, onGo, onThreat, auto = false, autoLocked = false, odds = null, premise = null, line = false }: { r: RaidState; company: CompanyState; act: Act; onGo: () => void; /** opens the threat read */ onThreat?: () => void; auto?: boolean; /** Auto-continue is on, but this dungeon isn't cleared yet */ autoLocked?: boolean; /** E6 (doc 74 §8): the one-line party card */ line?: boolean; odds?: ReactNode /* v0.8 WP-08 */; premise?: ReactNode /* v1.0 W4 R-007 */ }) {
  const threat = r.info.champion ? 'Extreme' : r.heroes.length >= 4 ? 'High' : r.heroes.length >= 2 ? 'Moderate' : 'Unusual';
  // v0.10 navigation (JUN-21) and R-033: Defend lands here, so the report takes focus and keeps Tab inside it; a tap on
  // the dock's Roll still starts the raid.
  const box = useRef<HTMLDivElement>(null);
  // Q3 (perf R-1): focus moves in one frame after the card paints, so the focus's layout is not paid inside the Defend tap.
  const [armed, setArmed] = useState(() => typeof requestAnimationFrame !== 'function');
  useEffect(() => { if (armed) return; let b = 0; const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setArmed(true)); }); return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); }; }, [armed]);
  useDialogFocus(armed, box);
  const max = r.heroes.reduce((t, h) => t + h.maxHp, 0);
  const lead = r.heroes[0]!;
  const cls = (id: string) => CONTENT.adventurers.classes.find(c => c.id === id)?.name ?? id;
  const go = <KitButton variant="primary" wide className="s2-first-go" data-coach="raid.open-doors" onClick={onGo}>Open the doors</KitButton>;
  if (line) {
    // E6 (the lead, Tommy: "Open the doors should be a pop-up in the centre"; docs/95): in the walkthrough the card is a
    // centred dialog over the dimmed board, in Pip's voice, with the party underneath and Open the doors as its one primary.
    const pip = supervisorPortraitUrl('basement');
    return <div className="v5-intro s2-first s2-first-line ix-doors" role="dialog" aria-modal="true" aria-label="Incident report: a raiding party arrives" ref={box} tabIndex={-1} data-coach="raid.first-card" data-intro-doors>
      <div className="s2-first-card"><div className="s2-first-body">
        <p className="s2-line">{pip ? <img className="ix-doors-face" src={pip} alt="" draggable={false} /> : <span />}<span><b>{PIP.name}</b><small>{PIP.role}</small></span></p>
        <p className="ix-beat-line">{r.raidNo <= 1 ? DOORS_COPY.first : DOORS_COPY.next}</p>
        <p className="s2-line"><HeroFace raid={r} hero={lead} /><span><b>{r.heroes.length === 1 ? lead.name : r.info.name}</b><small>{r.heroes.length === 1 ? `Lv ${lead.level} ${cls(lead.classId)} · ` : `${r.heroes.length} heroes · `}{hpNum(max)} HP</small></span></p>
      </div><div className="s2-first-foot">{go}</div></div>
    </div>;
  }
  // I1 (board rule M1, the scene keeps 65%+): the report is the party line, the odds per boss room and Open the doors;
  // the full threat read is one tap away (the alarm chip, or "Threat read ›" here).
  return <div className="v5-intro s2-first" role="dialog" aria-modal="true" aria-label="Incident report: a raiding party arrives" ref={box} tabIndex={-1} data-coach="raid.first-card">
    <div className="s2-first-card"><div className="s2-first-body">
      <header className="s2-first-head">
        <span className="s2-first-kicker">Incident Report · {r.info.champion ? 'Champion raid' : `Raid ${r.raidNo}`} · Threat {threat}</span>
        <span className="s2-first-party">
          <span className="s2-first-faces" aria-hidden="true">{r.heroes.map(h => <HeroFace key={h.id} raid={r} hero={h} />)}</span>
          <span><h2>{r.info.name}</h2><small>{r.heroes.length === 1 ? `${lead.name} · Lv ${lead.level} ${cls(lead.classId)}` : r.heroes.map(h => `${cls(h.classId)} ${h.level}`).join(' · ')} · {hpNum(max)} HP</small></span>
        </span>
      </header>
      {premise}
      {/* purpose of visit: in the Party file (HUD line 1) */}
      <div className="s2-first-row">{/* v0.8 WP-08 */}{odds}
        {onThreat && <button type="button" className="s2-first-more" onClick={onThreat}>Threat read <span aria-hidden="true">›</span></button>}</div>
      </div><div className="s2-first-foot">
        {auto && <p className="v5-autonext">Auto-continue opens the doors in a moment.</p>}{autoLocked && <p className="v5-autonext" data-auto-locked>{AUTO_LOCKED_LINE}</p>}
        <CardFix company={company} act={act} n={r.dungeon} go={go} onGo={onGo} />
      </div>
    </div>
  </div>;
}

/**
 * I1 (urgent, Tommy's playtest): when the read is Risky or worse, the card's loud button is the single best fix and Open
 * the doors steps back (one red primary). The read is the card's own (deferred, so never in the Defend tap).
 */
function CardFix({ company, act, n, go, onGo }: { company: CompanyState; act: Act; n: number; go: ReactNode; onGo: () => void }) {
  const later = useDeferredValue<CompanyState | null>(company, null);
  const oddsV = useOddsVersion(); // the raid's odds land in idle time (engine/odds.ts)
  const risky = useMemo(() => !!later && threatRead(later).some(t => needsFix(roomOdds(later, t).id)), [later, oddsV]); // audit A42: the HUD's read
  const fix = useMemo(() => (risky && later ? bestFix(later, n) : null), [risky, later, n]);
  if (!fix || !introAllows(company, 'odds_chip')) return <>{go}</>;
  return <>
    <BestFix company={company} act={act} n={n} />
    <KitButton variant="secondary" wide className="s2-first-go" data-coach="raid.open-doors" onClick={onGo}>Open the doors</KitButton>
  </>;
}

/** S2: the first-raid card's odds, one chip per boss room still ahead (LANGUAGE N8 words; the read itself is the engine's). */
function FirstOdds({ company }: { company: CompanyState }) {
  const shown = introAllows(company, 'odds_chip'); // E6: the odds open at b3
  const later = useDeferredValue<CompanyState | null>(company, null); // Q3: out of the Defend tap's task
  const oddsV = useOddsVersion();
  const reads = useMemo(() => (later ? threatRead(later).map(t => ({ t, o: roomOdds(later, t) })) : []), [later, oddsV]); // audit A42: one selector with the HUD
  if (!shown || !reads.length) return <ul className="s2-first-odds" aria-hidden="true" />;
  const stop = { mini: '1', mid: '2', final: '★' } as const;
  return <ul className="s2-first-odds" aria-label="Your boss rooms against this party">
    {reads.map(({ t, o }) => { return <li key={t.gate} className="s2-odds" data-odds={o.id} title={`${GATE_LABEL[t.gate]} at roll ${t.turn}`}><i aria-hidden="true">{stop[t.gate]}</i><span className="a11y-sr">{GATE_LABEL[t.gate]}, roll {t.turn}: </span>{o.word}</li>; })}
  </ul>;
}

function PickOverlay({ company, r, act }: { company: CompanyState; r: RaidState; act: Act }) {
  const box = useRef<HTMLDivElement>(null), title = useRef<HTMLHeadingElement>(null); // v1.0 W5 R-033: take, trap, return focus
  useDialogFocus(true, box, title);
  // v1.0 UX pass 2 (readiness #5): the cards explainer is said here, at the first shrine, and filed by the pick.
  const firstUse = !hasSeen(company, CARDS_FIRST_USE);
  const take = (id: string) => act(c => { const next = pickOffer(c, id); return firstUse ? markSeen(next, CARDS_FIRST_USE) : next; }, 'card');
  return <div className="v5-overlay v5-sheet-overlay" role="dialog" aria-modal="true" aria-labelledby={`pick-${r.turn}`} ref={box}><div className="v5-sheet">
    <h2 className="v1p-overlay-title" id={`pick-${r.turn}`} ref={title} tabIndex={-1}>Card shrine — teach your monsters a trick</h2>
    {firstUse && <p className="ux2-first-use" data-first-use="cards"><b>{EXPLAINERS.cards.title}.</b> {EXPLAINERS.cards.body}</p>}
    {/* v0.8 WP-08 */}<p className="v8-party-resists"><b>Party resists:</b> {partyResists(r, className).join(' · ')}</p>
    <BoonDeal dealKey={`${r.turn}:${(r.offer ?? []).join()}`} cards={(r.offer ?? []).length} art={<BoardTileIcon id="card_shrine" />}>{/* Package D §7: boon cards on the B beat */}<div className="v4-cards" data-coach="raid.cards" data-intro="card-offer">
      {(r.offer ?? []).flatMap((id, i) => {
        if (isSkillOffer(id)) {
          const skill = offerSkill(id), have = r.skills[skill] ?? 0, text = skillText(skill);
          const evolve = have + 1 >= SKILL_MAX_LEVEL;
          return [<button type="button" key={id} className={`v4-card v5-skill-card ${evolve ? 'evolve' : ''}`} style={{ animationDelay: `${i * 90}ms` }} onClick={() => take(id)}>
            <EffectSprite skill={skill} className="v5-card-art" />
            <span className="v4-card-rarity">{have ? (evolve ? 'Evolve!' : `Lv ${have} → ${have + 1}`) : 'New skill'}</span>
            <strong>{evolve ? text.evolvedName : text.name}</strong>
            <small>{evolve ? text.evolvedFlavor : text.flavor}</small>
            {/* v0.8 WP-08 */}<small className="v8-card-numbers">{skillNumbers(skill, have + 1)}</small>
            {skillResisted(r, skill, className).length > 0 && <small className="v8-card-resist">Resisted: {skillResisted(r, skill, className).join(', ')}</small>}
          </button>];
        }
        const card = CONTENT.cards.find(c => c.id === id);
        if (!card) return [];
        return [<button type="button" key={id} className={`v4-card rarity-card-${card.rarity}`} style={{ animationDelay: `${i * 90}ms` }} onClick={() => take(id)}>
          <span className="v4-card-rarity">{card.rarity}</span><strong>{card.name}</strong><span className="v4-card-effect">{cardText(shrineEffect(card.effect)) /* v0.8 WP-08 */}</span><small>{card.flavor}</small>
        </button>];
      })}
    </div></BoonDeal>
  </div></div>;
}

const buildTile = (o?: BuildOption) => (o && (o.kind === 'add_trap' || o.kind === 'upgrade') ? o.tile : null);
/** v0.9 WP-02: the paused roll's candidate landings on the board (tile → steps), corridors at a fork included. */
function nudgeReach(c: CompanyState): Map<number, number> {
  const out = new Map<number, number>();
  for (const o of nudgeLandings(c)) { if (o.landing !== null) out.set(o.landing, o.steps); for (const f of o.forks) if (f.landing !== null) out.set(f.landing, o.steps); }
  return out;
}
/** Steps along the board's paths from `from` to `to` (forward only), or null. */
function stepsTo(links: number[][], from: number, to: number): number | null {
  const seen = new Map<number, number>([[from, 0]]), queue = [from];
  while (queue.length) { const i = queue.shift()!; if (i === to) return seen.get(i)!; for (const j of links[i] ?? []) if (!seen.has(j)) { seen.set(j, seen.get(i)! + 1); queue.push(j); } }
  return null;
}
/** Where a tile sits relative to the party, in words. */
function whereFrom(links: number[][], from: number, tile: number): string {
  const ahead = stepsTo(links, from, tile), behind = stepsTo(links, tile, from);
  if (ahead === 0) return 'right where the party stands';
  if (ahead !== null && (behind === null || ahead <= behind)) return `${ahead} tile${ahead === 1 ? '' : 's'} ahead of the party`;
  if (behind !== null) return `${behind} tile${behind === 1 ? '' : 's'} behind the party`;
  return 'on the floor plan';
}
/** v0.6.1: plain-language build offer: what it is, where it is, and what it does. */
export function buildCopy(company: CompanyState, n: number, o: BuildOption, partyAt: number): { title: string; where: string; detail: string } {
  const d = dungeonOf(company, n);
  if (o.kind === 'paperwork') return { title: 'File paperwork: +2 Red Tape (this raid)', where: 'Front desk', detail: 'Red Tape bends a roll: after the die lands, spend one to move one tile less or more. You can hold 3.' }; // v0.9 WP-02
  if (o.kind === 'fortify') return { title: `Fortify the ${GATE_LABEL[o.gate]} room`, where: 'Boss room', detail: 'Everyone stationed there fights with +25% stats for the rest of this raid.' };
  const where = whereFrom(layoutOf(d).links, partyAt, o.tile);
  if (o.kind === 'add_trap') { const t = trapText(o.trap); return { title: `New trap: ${t.name}`, where: `Empty corridor, ${where}`, detail: `${t.description} Heroes who land on it get hurt, and it earns bones every time it fires.` }; }
  const tile = d.tiles[o.tile];
  if (tile?.kind === 'trap') { const t = trapText(tile.trap ?? 'spikes'); return { title: `Upgrade ${t.name}: Lv ${tile.level} → ${tile.level + 1}`, where: `Your trap, ${where}`, detail: 'Hits harder every time a hero lands on it, and raises supervisor income.' }; }
  const lv = tile && 'level' in tile ? tile.level : 1;
  const slot = roomSlots(lv + 1) > roomSlots(lv);
  // v0.8 WP-10: rooms have names
  return { title: `Expand ${roomName(d, o.tile)}: Lv ${lv} → ${lv + 1}`, where: `Minion room, ${where}`, detail: slot ? 'Unlocks another staff desk in this room: post one more monster here.' : `Raises supervisor income. At Lv 15 the room gets a second staff desk.` };
}
export const buildLabel = (company: CompanyState, n: number, o: BuildOption) => buildCopy(company, n, o, 0).title;

function BuildSheet({ company, r, pick, onPick, onTake }: { company: CompanyState; r: RaidState; pick: number; onPick: (i: number) => void; onTake: (i: number) => void }) {
  const options = r.build ?? [];
  const tiles = dungeonOf(company, r.dungeon).tiles;
  const box = useRef<HTMLDivElement>(null); // v1.0 W5 R-033: a non-modal sheet (the board stays live): takes focus, returns it
  useDialogFocus(true, box, undefined, { trap: false });
  // QA 61 #1: the sheet never covers the tile it spotlights. Room as tall as the sheet goes under the raid, and the raid
  // scrolls so the board (with the spotlit tile) sits above the sheet: on opening, for each work order looked at, and
  // again if the sheet or the raid above it changes size (art and fonts arriving).
  const room = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current, spacer = room.current; if (!el || !spacer) return;
    const raid = el.closest<HTMLElement>('.v5-raid'), board = () => raid?.querySelector<HTMLElement>('.v5-board-viewport') ?? null;
    const clear = () => { spacer.style.height = `${el.offsetHeight}px`; keepBoardClear(el, board(), !prefersReducedMotion()); };
    clear();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(clear); ro.observe(el); const b = board(); if (b) ro.observe(b);
    return () => ro.disconnect();
  }, [pick]);
  return <><div className="v61-build-room" aria-hidden="true" ref={room} /><div className="v61-build" role="dialog" aria-label="Build site: one free job" ref={box} tabIndex={-1} data-covers-board /* S2: BoardStage's spotlight clamp */>
    <header><BoardTileIcon id="build" /><div><span className="v6-label">Build site</span><b>The contractors offer one free job</b><small>Tap an option to see it on the floor plan, then sign off.</small></div></header>
    <div className="v61-build-options" role="radiogroup">{options.map((o, i) => { const copy = buildCopy(company, r.dungeon, o, r.pos);
      return <button key={i} type="button" role="radio" aria-checked={pick === i} className={`v61-build-option ${pick === i ? 'on' : ''}`} onClick={() => onPick(i)}>
        {o.kind === 'paperwork' ? <RedTapeIcon /> : o.kind === 'add_trap' ? <TrapIcon trap={o.trap} /> : o.kind === 'fortify' ? <BoardTileIcon id={o.gate} /> : <BoardTileIcon id={tiles[o.tile]?.kind ?? 'build'} />}
        <span><b>{copy.title}</b><small className="v61-where">{copy.where}</small><small>{copy.detail}</small></span>
      </button>; })}</div>
    <button type="button" className="v4-primary v61-signoff" disabled={!options[pick]} onClick={() => onTake(pick)}>Sign off on this job</button>
  </div></>;
}
const EFFECT_HINT: Record<string, string> = {
  gold_gain: 'Gain gold', gold_loss: 'Lose gold', party_heal: 'Heroes heal', party_damage: 'Heroes take damage', party_buff: 'Heroes get stronger',
  monster_heal: 'Monsters heal', trap_upgrade: 'Traps level up', card_draw: 'Draw a card', soul_gain: 'Gain souls', nothing: 'Nothing happens', red_tape: 'Gain Red Tape',
};
function MemoOverlay({ company, r, act }: { company: CompanyState; r: RaidState; act: Act }) {
  const memo = CONTENT05.memos.find(m => m.id === r.memo) ?? CONTENT05.memos[0]!;
  const choices = memoChoices(r, memo); // v0.9 WP-02: Pizza Party offers Red Tape instead of a hero heal
  const quotes = memoQuotes(company, r, choices); // v0.8 WP-08
  useEffect(() => { play('paper_rustle'); }, [r.turn]); // v1 juice: the memo slides in
  const cues = memoCues(choices, quotes); // v1.0 W4 R-019
  const box = useRef<HTMLDivElement>(null), title = useRef<HTMLHeadingElement>(null); // v1.0 W5 R-033: take, trap, return focus
  useDialogFocus(true, box, title);
  return <div className="v5-overlay v5-sheet-overlay" role="dialog" aria-modal="true" aria-labelledby={`memo-${r.turn}`} ref={box}><div className="v5-sheet v5-memo">
    <StaffCameo roles={['mailroom', 'courier']} staffKey={`memo#${r.seed}:${r.turn}`} fallbackLine="Memo for management. Sign here, please." className="compact" />{/* v1.0 W7: a fresh courier line per memo */}
    <h2 className="v1p-overlay-title" id={`memo-${r.turn}`} ref={title} tabIndex={-1}>{memo.title}</h2>
    <p>{memo.text}</p>
    <div className="v5-options">
      {/* v0.8 WP-08: every option in gold or HP; a heal with no target is greyed out */}
      {choices.map((ch, i) => { const q = quotes[i]!; return <button key={i} type="button" className="v5-option" disabled={!!q.disabled} title={q.disabled} onClick={() => act(c => chooseMemo(c, i), 'card')}>
        <b>{ch.label}</b><small className={`v8-memo-quote ${q.tone}`}>{q.disabled ? `${EFFECT_HINT[ch.effect]}: ${q.disabled}` : q.text}</small>
        <ChoiceCueRow cue={q.disabled && cues[i] ? { ...cues[i]!, autoPick: false } : cues[i]} autoLabel="Autopilot’s pick" />{/* Q1-007: no auto badge on a greyed option */}
      </button>; })}
    </div>
  </div></div>;
}

/**
 * v0.9 (docs/38): Leave confirmation. Leaving once the party has moved loses what they are carrying out, exactly as if
 * they escaped: 15% of banked gold (capped) and the best item not worn at a post (v0.10 R-054: locks don't stop theft; V1-06). A paper memo, so it can be read and
 * screenshotted (it was a browser confirm).
 */
export function LeaveConfirm({ company, open, onLeave, onStay }: { company: CompanyState; open: boolean; onLeave: () => void; onStay: () => void }) {
  if (!open || !company.raid) return null;
  const { gold, item } = leavePreview(company);
  const carried = [
    ...(gold > 0 ? [`${abbreviate(gold)} gold`] : []),
    ...(item ? [`your ${gearDef(item.defId).name} (${item.rarity}, Lv ${item.level})`] : []),
  ];
  const what = carried.length ? carried.join(' and ') : company.raid.turn > 0 ? 'nothing of yours' : 'nothing yet, they have not moved';
  return <Drawer open onClose={onStay} title="Leave this raid?">
    <Sheet kind="memo" title="Raid abandonment form" meta={[['Re', company.raid.info.name], ['Counts as', 'A loss']]} className="v9-leave" stamp={<Stamp text="Void" tone="void" />}>
      <p data-leave-carry>The party leaves with what they carry: <b>{what}</b>.</p>
      <p className="v4-muted">Gear from every hero your crew already downed stays yours. No consolation pay on a Leave.{item ? ' Lock an item to keep it out of their hands.' : ''}</p>
      <div className="v4-detail-actions">
        <button type="button" className="v4-secondary danger" onClick={onLeave}>Leave the raid</button>
        <button type="button" className="v4-primary" onClick={onStay}>Keep defending</button>
      </div>
    </Sheet>
  </Drawer>;
}
