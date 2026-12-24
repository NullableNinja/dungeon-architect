import { startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { CompanyState } from '../engine/company';
import { CONTENT } from '../engine/content';
import { CONTENT05, skillText, themeText, tileText, trapText } from '../engine/content05';
import { dungeonOf, gatesFor, layoutOf } from '../engine/dungeon';
import { BOARD_ASPECT, reachableTiles, walk } from '../engine/board';
import { bestFork, bestNudge, nudgeLandings } from '../engine/forkChoice';
import { memoChoices, nudgeChoices, pendingDie } from '../engine/raid'; // v0.9 WP-02
import { applyRecommendedStance, battleStance, battleStanceOptions, lockBattleStance, redTapeStunTarget } from '../engine/raid'; // v0.10 battle controls; R-039
import { STANCE_TEXT } from '../engine/battleControls'; // v1.0 UX pass 2 (#14)
import { isUnlocked } from '../engine/unlocks';
import { BattleIntro } from './BattleControls'; // v0.10 battle controls
import { redTapeRaid, type Nudge } from '../engine/redTape'; // v0.9 WP-02
import { NudgeBar, RedTapeCount, RedTapeIcon, RedTapeSnip, spentRedTape } from './RedTape'; // v0.9 WP-02
import { RAID, partiesToClear, roomSlots } from '../engine/data05'; // v0.8 WP-01: RAID
import { abbreviate } from '../engine/format';
import { DIRECTIVES } from '../engine/boardMeeting'; // v1.0 R-061
import { abandonRaid, leavePreview, chooseBuild, chooseMemo, choosePath, heroesAlive, isSkillOffer, offerSkill, partyWinded, pickOffer, resolveRaidBattle, rollDie, type BuildOption, type RaidState } from '../engine/raid';
import { SKILL_MAX_LEVEL } from '../engine/skills';
import type { BossGate, SkillId } from '../engine/types';
import { BattleView } from './BattleView';
import { useDialogFocus } from './focus'; // v0.10 navigation
import { Drawer, Sheet, Stamp, useAnyDrawerOpen } from './paper';
import { Coach } from './help/Coach';
import { HeatMeter, ParcelCounter } from './Divisions';
import { HelpButton } from './help/Help';
import { EXPLAINERS } from './help/handbook'; // v1.0 UX pass 2 (#5)
import { purposeOfVisit } from './ux2/copy'; // v1.0 UX pass 2 (#13)
import { BigCallCard, bigCallDue, closeBigCall, forkKey, openBigCall, useBigCalls } from './ux2/BigCall'; // v1.0 UX pass 2: the Big Call
import { CARDS_FIRST_USE, hasSeen, markSeen } from './help/seen';
import { FloorPlan } from './FloorPlan';
import { ManageDrawer, type ManageTarget } from './ManageDrawer';
import { UiIcon } from './art';
import { StaffCameo } from './StaffCameo';

import { BoardTileIcon, CharacterSprite, EffectSprite, HeroFace, LootSack, StatusIcon, TrapIcon, WindedIcon, boardBackgroundUrl, bossBackgroundUrl, dungeonKit, preloadLooks } from './art05';
import { lootSackStateFor } from '../engine/fx'; // art wire: loot sack states
import { activeDivision } from '../engine/divisions'; // art wire: division stages

import { cardText } from './describe';
import { roomName } from '../engine/content07'; // v0.8 WP-10
import { gearDef } from '../engine/content';
import type { Act } from './act';
import { buzz, play } from './sound';
// v0.8 WP-08: threat read, numbers on choices
import { ThreatChip, ThreatList } from './Threat08';
import { DraftRaidBriefing } from './DraftRaidBriefing';
import { landingQuote, memoQuotes, partyResists, skillNumbers, skillResisted } from '../engine/quotes';
import { shrineEffect } from '../engine/raid';
import { EventLayer } from './events/EventLayer'; // v0.8 events
import { LegendButton } from './boardLegibility'; // v0.8 board legibility
import { isDivisionTile } from '../engine/divisions';
// v1 juice (docs/43 W3): roll anticipation, hope pips, Bullseye / So close, the trap combo, the champion intro, landing sounds
import { ChampionIntro, DiceTumble, TrapCombo, championIntroDue, useLandedKey, useRollCallout } from './juice/RaidJuice';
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
import './RaidLayout.css';
import { announce } from './a11y/announce'; // v1.0 W5 R-087

const NODE = 46;
const className = (id: string) => CONTENT.adventurers.classes.find(c => c.id === id)?.name ?? id; // v0.8 WP-08
const GATE_LABEL: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };
export type Autopilot = 'off' | 'assist' | 'roll' | 'path' | 'continue';
export const AUTOPILOT: { id: Autopilot; label: string; hint: string }[] = [
  { id: 'off', label: 'Off', hint: 'You roll and choose every move.' },
  { id: 'assist', label: 'Assisted', hint: 'Rolls for you. Pauses for choices and useful Red Tape nudges.' },
  { id: 'roll', label: 'Auto-roll', hint: 'Keeps each roll as thrown. You make the other choices.' },
  { id: 'path', label: 'Auto-path', hint: 'Rolls, spends useful Red Tape, and picks routes. You make the other choices.' },
  { id: 'continue', label: 'Auto-continue', hint: 'Plays on by itself: rolls, forks, picks and the next raid.' },
];
const autoLevel = (a: Autopilot) => ({ off: 0, assist: 1, roll: 1, path: 2, continue: 3 })[a];
/**
 * null pauses the roll for the player. Assisted pauses on an improvement flagged by the existing landing score.
 * Auto-roll keeps the die. Auto-path and Auto-continue can spend by bestNudge.
 */
export function autoNudge(autopilot: Autopilot, c: CompanyState): Nudge | null {
  const level = autoLevel(autopilot);
  if (level === 0) return nudgeChoices(c).length ? null : 0;
  if (autopilot === 'assist') return bestNudge(c) === 0 ? 0 : null;
  return level >= 2 ? bestNudge(c) : 0;
}
/** Playtest audit: under Auto-continue the Incident Report closes by itself after a short read (ms), else null. */
export function introAutoCloseMs(autopilot: Autopilot, speed: number): number | null {
  return autoLevel(autopilot) >= 3 ? Math.max(1500, Math.round(4000 / Math.max(1, speed))) : null;
}

type Phase = { kind: 'settled' } | { kind: 'dice'; value: number } | { kind: 'hop'; path: number[]; step: number } | { kind: 'pause' }
  | { kind: 'nudge'; die: number; turn: number }; // v0.9 WP-02: the die landed and Red Tape can bend it
const entryKey = (e: { turn: number; move?: number; kind: string } | undefined) => (e ? `${e.turn}:${e.move ?? '-'}:${e.kind}` : '');

/**
 * v1.0 W7 (R-013, DANA-04): the narration strip under the board. Up to three lines: the flavour line (a joke or the
 * party's own line) first, then the mechanic ("Spike Pit lv 2 · −38 HP each") in smaller type. One event per strip.
 */
function NarrationStrip({ r, entry, fresh, kind }: { r: RaidState; entry: Landing | undefined; fresh: string | null; kind: string }) {
  const n = entry ? narrate(r, entry) : { flavour: r.info.intro };
  return <p key={fresh ?? 'idle'} className={`v6-ticker w7-strip ${fresh ? 'fresh' : ''} v6-ticker-${kind}`} data-a11y="announced">{/* v1.0 W5 R-087: read once, by the shared live region */}
    <span className="w7-mechanic w7-solo">{n.mechanic || n.flavour}</span>
  </p>;
}

/** Which way to herd the party at a fork (v0.7.2: landing-aware, scored in the engine by `bestFork`; v0.8 WP-01: burnt-out campfires are harmless). */
export const bestBranch = (company: CompanyState, r: RaidState): number => bestFork(company, r);

export function RaidView({ company, act, speed, onSpeed, autopilot, onAutopilot, onHQ = () => {} }: { company: CompanyState; act: Act; speed: number; onSpeed: (s: number) => void; autopilot: Autopilot; onAutopilot: (a: Autopilot) => void; onHQ?: () => void }) {
  const r = company.raid!;
  const d = dungeonOf(company, r.dungeon);
  const layout = layoutOf(d);
  const [shown, setShown] = useState(r.pos);
  const [phase, setPhase] = useState<Phase>({ kind: 'settled' });
  const [popup, setPopup] = useState<{ key: string; text: string; kind: string } | null>(null);
  const [showIntro, setShowIntro] = useState(r.turn === 0);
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
  const [details, setDetails] = useState<'controls' | 'log' | null>(null);
  const [mapView, setMapView] = useState<'follow' | 'overview'>('follow');
  const [snip, setSnip] = useState<string | null>(null); // v0.9 WP-02: the red_tape_snip fx for the move a token bent
  useEffect(() => { if (!snip) return; const t = window.setTimeout(() => setSnip(null), 900); return () => window.clearTimeout(t); }, [snip]);
  // v0.6.1 build pick: the option being looked at (spotlit on the board) and the tile just promoted (celebration).
  const [buildPick, setBuildPick] = useState(0);
  const [promo, setPromo] = useState<{ tile: number; label: string; key: number } | null>(null);
  const [leaving, setLeaving] = useState(false); // v0.9: the Leave confirmation names what the party carries out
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
  const settled = phase.kind === 'settled';
  const speedRef = useRef(speed); speedRef.current = speed;
  const level = autoLevel(autopilot);

  useEffect(() => { preloadLooks(r.heroes.map(h => h.look)); }, [r.heroes]);
  useEffect(() => { feedJournal(company, level); }, [company, level]); // v1 juice: the raid journal (memory only)
  const journal = useJournal(r.seed);
  const [champion, setChampion] = useState(() => championIntroDue(r)); // v1 juice R-027

  // A new log entry from the engine: tumble the die (first segment of a turn), then walk the token along its path.
  useEffect(() => {
    const entry = r.log.at(-1);
    const key = entryKey(entry);
    if (!entry || key === lastEntry.current) return;
    lastEntry.current = key;
    if (spentRedTape(entry)) setSnip(key); // v0.9 WP-02
    if (entry.path?.length) {
      const path = entry.path;
      if (entry.roll && diceTurn.current !== entry.turn) {
        diceTurn.current = entry.turn;
        setPhase({ kind: 'dice', value: entry.roll }); // v1 juice: DiceTumble rattles and thunks
        // No cleanup on purpose: a speed change mid-tumble must never strand the die.
        window.setTimeout(() => setPhase(p => (p.kind === 'dice' ? { kind: 'hop', path, step: 0 } : p)), Math.max(650, Math.round(1150 / speedRef.current)));
      } else setPhase({ kind: 'hop', path, step: 0 });
      return;
    }
    setShown(r.pos);
    setPopup({ key, text: entry.text, kind: entry.kind });
    if (entry.kind === 'boss') { play('crit'); buzz(30); }
    setPhase({ kind: 'pause' });
  }, [r.log, r.pos]);

  const hopMs = Math.max(110, Math.round(260 / speed));
  useEffect(() => {
    if (phase.kind !== 'hop') return;
    if (phase.step >= phase.path.length) {
      const entry = r.log.at(-1);
      setPhase(r.stage === 'roll' || r.stage === 'fork' ? { kind: 'settled' } : { kind: 'pause' });
      if (entry) { setPopup({ key: entryKey(entry), text: entry.text, kind: entry.kind }); if (entry.lap) play('coin'); if (r.stage === 'battle') play('crit'); else playLanding(entry); /* v1 juice: one landing sound per tile family */ }
      return;
    }
    const t = window.setTimeout(() => { setShown(phase.path[phase.step]!); play('tap'); setPhase({ ...phase, step: phase.step + 1 }); }, hopMs);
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

  // The seed keeps the same die and nudge choices if the player resumes while a roll is waiting.
  const roll = useCallback(() => {
    setShowIntro(false);
    const die = pendingDie(company), choice = autoNudge(autopilot, company);
    if (choice === null && die !== null) {
      diceTurn.current = company.raid!.turn + 1;
      setPhase({ kind: 'dice', value: die }); // v1 juice: DiceTumble rattles and thunks
      const turn = company.raid!.turn + 1;
      window.setTimeout(() => setPhase(p => (p.kind === 'dice' ? { kind: 'nudge', die, turn } : p)), Math.max(650, Math.round(1150 / speedRef.current)));
      return;
    }
    act(c => (c.raid?.stage === 'roll' ? rollDie(c, autoNudge(autopilot, c) ?? 0) : c));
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
    const choice = autoNudge(autopilot, company);
    if (choice !== null && level >= 1) bend(choice);
  }, [phase, level, autopilot, r.stage, r.turn, bend, company]);
  const goTo = useCallback((option: number) => act(c => (c.raid?.stage === 'fork' ? choosePath(c, option) : c), 'tap'), [act]);

  // v1.0 UX pass 2: the Big Call (once per raid, the fork that matters) pauses even autopilot on its own card.
  useBigCalls();
  const big = settled && !showIntro && r.stage === 'fork' && bigCallDue(company, r);
  useEffect(() => { if (big) openBigCall(company, r); }, [big]); // eslint-disable-line react-hooks/exhaustive-deps
  const takeBigCall = useCallback((o: number, byHand: boolean) => { closeBigCall(company, r, o, byHand); goTo(o); }, [company, r, goTo]);

  // Autopilot: roll, herd at forks, and (Auto-continue) take the picks too — the raid plays on by itself.
  useEffect(() => {
    if (level === 0 || !settled || showIntro || drawerOpen || promo) return;
    const wait = Math.max(450, 1000 / speed);
    let run: (() => void) | null = null;
    if (r.stage === 'roll' && level >= 1) run = roll;
    else if (r.stage === 'fork' && level >= 2 && !big) run = () => goTo(bestBranch(company, r));
    else if (level >= 3 && r.stage === 'pick' && r.offer?.length) { const id = r.offer.find(isSkillOffer) ?? r.offer[0]!; run = () => act(c => pickOffer(c, id), 'card'); }
    else if (level >= 3 && r.stage === 'build' && r.build?.length) run = () => takeBuild(0);
    else if (level >= 3 && r.stage === 'memo') run = () => act(c => chooseMemo(c, 0), 'card');
    if (!run) return;
    const t = window.setTimeout(run, wait);
    return () => window.clearTimeout(t);
  }, [level, settled, showIntro, drawerOpen, promo, takeBuild, r.stage, r.turn, r.moves, roll, goTo, speed, act, company, r, big]);

  // Auto-continue must not stall on every new raid's Incident Report (playtest audit): open the doors after a short read.
  const introMs = introAutoCloseMs(autopilot, speed);
  useEffect(() => {
    if (!showIntro || introMs === null || drawerOpen || manage) return;
    const t = window.setTimeout(() => setShowIntro(false), introMs);
    return () => window.clearTimeout(t);
  }, [showIntro, introMs, drawerOpen, manage]);

  const resolve = useCallback(() => act(c => (c.raid?.stage === 'battle' ? resolveRaidBattle(c) : c), 'tap'), [act]);
  // v0.10 battle intro: playing by hand (Off or Auto-roll), a fight that has not started yet pauses on its stance
  // picker (and, Off only, the Red Tape complaint). Playback locks the fight, so a reload never reopens the picker.
  const fighting = settled && r.stage === 'battle' && !!r.battle;
  const intro = fighting && !r.stanceLocked && level <= 1 && (battleStanceOptions(company).length > 0 || (level === 0 && !!redTapeStunTarget(company)));
  // v0.10 R-039 (Decision 14): Auto-continue fights each post in its recommended stance; playing by hand keeps yours.
  const startFight = useCallback(() => act(c => lockBattleStance(level >= 3 ? applyRecommendedStance(c) : c)), [act, level]);
  useEffect(() => { if (fighting && !intro && !r.stanceLocked) startFight(); }, [fighting, intro, r.stanceLocked, startFight]);
  const gates = gatesFor(d);
  const nextGate = r.gatesDone < 3 ? gates[r.gatesDone]! : null;
  const bossNext = nextGate !== null && r.turn + 1 >= nextGate;
  const reach = phase.kind === 'nudge' ? nudgeReach(company) : settled && r.stage === 'roll' && !r.netted && !bossNext ? reachableTiles(layout, r.pos)
    : phase.kind === 'dice' ? reachableTiles(layout, shown) /* v1 juice R-009: the hope pips stay up while the die tumbles */ : new Map<number, number>(); // v0.9 WP-02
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

  const forkRoutes = forkOptions.map(option => {
    const preview = r.fork ? walk(layout, r.fork.at, r.fork.steps, option) : null;
    const end = preview?.path.at(-1) ?? option;
    return {
      option, end, stop: !!preview?.stop,
      shortcut: layout.chords.some(chord => chord.nodes[0] === option),
      trace: [r.fork?.at ?? r.pos, ...(preview?.path.length ? preview.path : [option])],
    };
  });
  const buildSite = settled && r.stage === 'build' && level < 3;
  const selection = buildSite ? r.build?.[buildPick] : undefined;
  const nudge = phase.kind === 'nudge' && r.stage === 'roll' && r.turn + 1 === phase.turn ? phase : undefined;
  const overview = !selection && mapView === 'overview';
  const gateName = nextGate !== null ? CONTENT05.board.bosses[(['mini', 'mid', 'final'] as const)[r.gatesDone]!] : 'The Dungeon Heart';
  const turns = nextGate === null ? null : Math.max(0, nextGate - r.turn);
  const lastShown = (phase.kind === 'dice' && diceTurn.current === r.log.at(-1)?.turn) || phase.kind === 'hop' ? r.log.at(-2) : r.log.at(-1);
  const activeHero = r.heroes.find(h => h.hp > 0) ?? r.heroes[0]!;

  return <div className="v5-raid draft-raid">
    <header className="draft-raid-header">
      <div className="v6-raid-top">
        <button type="button" className="v4-secondary v6-hq" onClick={onHQ} title="The raid waits: the red button says Resume">‹ Dungeons</button>
        <h1 className="v6-label v91-raid-title" title={raidTitle}><span aria-hidden="true">{raidKind} · D{r.dungeon}</span><span className="a11y-sr">{raidTitle}</span></h1>
        <span className="v6-raid-wallet"><RedTapeCount r={r} /><span aria-label={`Gold ${company.gold}`}><UiIcon name="gold" />{abbreviate(company.gold)}</span><span aria-label={`Souls ${company.souls}`}><UiIcon name="soul" />{abbreviate(company.souls)}</span></span>
        <button type="button" className="v4-secondary draft-raid-aux" aria-haspopup="dialog" onClick={() => setDetails('controls')}>Controls</button>
      </div>
      <PartyPanel r={r} />
      {(r.division === 'postal' || r.division === 'kitchen') && <div className="draft-raid-division"><ParcelCounter raid={r} /><HeatMeter raid={r} /></div>}
      <AlarmMeter r={r} gates={gates} />
    </header>

    <div className="draft-raid-map-header">
      <div className="draft-raid-map-location">
        <span><b>Here</b> {here ? (here.kind === 'trap' ? trapText(here.trap ?? 'spikes').name : here.kind === 'minion_room' ? roomName(d, shown) : tileText(here.kind).name) : '—'}</span>
        <span className="draft-raid-map-next" title={gateName}><b>Next</b><span className="draft-raid-next-name">{gateName}</span>{turns !== null && <span className="draft-raid-turns">· {turns} {turns === 1 ? 'turn' : 'turns'}</span>}</span>
      </div>
      <div className="draft-raid-map-tools" role="group" aria-label="Board view">
        <button type="button" className="v4-secondary draft-raid-aux" disabled={!!selection} onClick={() => setMapView(overview ? 'follow' : 'overview')}>{overview ? 'Follow' : 'Overview'}</button>
        <LegendButton withDivision={d.tiles.some(t => isDivisionTile(t.kind))} kit={dungeonKit(d.theme, activeDivision(company))} redTape={redTapeRaid(r)} />
      </div>
    </div>

    <div className="v5-board-wrap draft-raid-floor" data-raid-stage={r.stage}>
      {!boardReady ? <div className="v5-board-viewport" aria-hidden="true" /> : <FloorPlan company={company} d={d} token={{ at: shown, look: activeHero.look, classId: activeHero.classId, count: heroesAlive(r).length, hopping: phase.kind === 'hop' }}
        reach={reach} forkOptions={forkOptions} routes={forkRoutes.map(route => route.trace)} overview={overview} onChoose={big ? option => takeBigCall(option, true) : goTo} monsterHp={r.monsterHp} gatesDone={r.gatesDone} burnt={r.burnt}
        spotlight={buildTile(selection)} spotlightGate={selection?.kind === 'fortify' ? selection.gate : undefined} promoted={promo} hope={hope} callout={callout}
        onTile={settled && (r.stage === 'roll' || r.stage === 'fork') ? setManage : undefined} onBossRoom={settled && (r.stage === 'roll' || r.stage === 'fork') ? g => setManage({ gate: g }) : undefined} />}
      {phase.kind === 'dice' && <DiceTumble key={`${r.turn}:${phase.value}`} value={phase.value} speed={speed} />}
      <TrapCombo j={journal} landed={landed} />
      {snip && <RedTapeSnip key={snip} />}
    </div>

    <footer className="draft-raid-footer">
      {forkRoutes.length > 0 && (big
        ? <BigCallCard key={forkKey(r)} inline company={company} r={r} auto={level >= 2 && !drawerOpen} onChoose={takeBigCall} />
        : <div className="v5-fork-bar draft-raid-forks" role="group" aria-label="Choose a corridor">
          {forkRoutes.map(({ option, end, stop, shortcut }, i) => {
            const tile = d.tiles[end]!;
            const name = tile.kind === 'trap' ? trapText(tile.trap ?? 'spikes').name : tile.kind === 'minion_room' ? roomName(d, end) : tileText(tile.kind).name;
            const effect = stop ? 'Then another fork' : landingQuote(company, r, end);
            return <button key={option} type="button" className="v4-secondary" data-route={i + 1} onClick={() => goTo(option)}>
              <small>{shortcut ? 'Shortcut' : 'Outer corridor'}</small>
              <b>{name}</b>
              {effect && <span>{effect}</span>}
              <ChoiceCueRow cue={cues[i]} />
            </button>;
          })}
        </div>)}
      {buildSite && <BuildSheet company={company} r={r} pick={buildPick} onPick={setBuildPick} onTake={takeBuild} />}
      {nudge && <NudgeBar company={company} die={nudge.die} onChoose={bend} />}

      <div className="draft-raid-dispatch">
        <div className="draft-raid-live">
          <NarrationStrip r={r} entry={lastShown} fresh={popup?.key ?? null} kind={popup?.kind ?? r.log.at(-1)?.kind ?? 'start'} />
          <EventLayer company={company} raid={r} speed={speed} autopilot={level >= 1} ready={phase.kind === 'pause' || settled}
            blocked={settled && (r.stage === 'battle' || (level < 3 && (r.stage === 'pick' || r.stage === 'memo')))} />
          <Coach company={company} act={act} />
        </div>
        <button type="button" className="v4-secondary draft-raid-aux" aria-haspopup="dialog" aria-label="Raid log" onClick={() => setDetails('log')}>Log</button>
      </div>
      <div className="v5-raid-controls draft-raid-dock">
        <button type="button" className="v4-secondary" onClick={() => setLeaving(true)}>Leave</button>
        <button type="button" className={`v5-roll ${phase.kind === 'dice' ? 'rolling' : ''}`} disabled={!settled || r.stage !== 'roll'} onClick={roll}>
          <Die value={phase.kind === 'dice' ? 0 : r.log.at(-1)?.roll ?? 1} rolling={false} />
          <span data-why={settled && rollReason(r.stage) ? 'true' : undefined}>{(settled && rollReason(r.stage)) || (bossNext ? 'Boss!' : 'Roll dice')}</span>
          {!(settled && rollReason(r.stage)) && bossNext && <span className="a11y-sr"> Roll dice</span>}
        </button>
        <div className="v4-speed" role="group" aria-label="Speed">{[1, 2, 4].map(v => <button key={v} type="button" aria-pressed={speed === v} onClick={() => onSpeed(v)}>{v}×</button>)}</div>
      </div>
    </footer>

    <Drawer open={details === 'controls'} onClose={() => setDetails(null)} title="Raid controls">
      <div className="v5-autopilot draft-raid-modes" role="group" aria-label="Autopilot">
        <p><b>Autopilot</b> <HelpButton topic="autopilot" /></p>
        {AUTOPILOT.map(a => <button key={a.id} type="button" aria-pressed={autopilot === a.id} onClick={() => onAutopilot(a.id)}>{a.label}</button>)}
        <p>{AUTOPILOT.find(a => a.id === autopilot)!.hint}</p>
      </div>
      <ThreatChip company={company} />
      <ThreatList company={company} />
    </Drawer>
    <Drawer open={details === 'log'} onClose={() => setDetails(null)} title="Raid log">
      <ol className="draft-raid-history" reversed>
        {[...r.log].reverse().map((entry, i) => {
          const line = narrate(r, entry);
          return <li key={i}><small>Turn {entry.turn}{entry.roll ? ` · Rolled ${entry.roll}` : ''}</small><b>{line.mechanic || entry.text}</b>{line.flavour && <span>{line.flavour}</span>}</li>;
        })}
      </ol>
    </Drawer>
    <LeaveConfirm company={company} open={leaving} onStay={() => setLeaving(false)} onLeave={() => { setLeaving(false); act(abandonRaid); }} />
    {/* v1 juice R-027: a champion's intro card comes first; the Incident Report follows */}
    {champion && showIntro && <ChampionIntro company={company} r={r} auto={level >= 3} speed={speed} onDone={() => setChampion(false)} onHand={() => onAutopilot('roll')} />}
    {showIntro && r.turn === 0 && !champion && !manage && <DraftRaidBriefing company={company} auto={introMs !== null}
      onRestaff={gate => setManage({ gate })} onGo={() => { setShowIntro(false); play('card'); }}
      premise={<><Premise company={company} raid={r} />{autopilot !== 'off' && newDungeonFirstRaid(r) && !d.cleared && <HandPlayInvite line="A new floor plan to learn. Play this first raid by hand: herd them over traps, away from campfires." action="Play this one by hand" onHand={() => onAutopilot('off')} />}</> /* v1.0 W4 R-007 */} />}
    {settled && r.stage === 'battle' && r.battle && <div className="v5-overlay v5-battle-overlay">
      <header className="v5-battle-head"><b>{r.context?.kind === 'boss' ? CONTENT05.board.bosses[r.context.gate] : r.context?.kind === 'room' ? roomName(d, r.context.tile) : tileText('minion_room').name}</b><span>{r.info.name}</span></header>
      {/* v0.10 */}{intro && <BattleIntro company={company} act={act} manual={level === 0} onFight={startFight} speed={speed} hold={drawerOpen} />}
      <BattleView paused={intro} battle={r.battle} speed={speed} onDone={resolve} panel={{ stance: isUnlocked(company, 'stances') ? STANCE_TEXT[battleStance(company)].name : null }} /* v1.0 UX pass 2 (#14) */ theme={dungeonKit(d.theme, activeDivision(company))} bossGate={r.context?.kind === 'boss' ? r.context.gate : undefined} evolved={new Set((Object.entries(r.skills) as [SkillId, number][]).filter(([, l]) => l >= SKILL_MAX_LEVEL).map(([id]) => id))} />
      <div className="v4-battle-controls">
        <div className="v4-speed" role="group" aria-label="Battle speed">{[1, 2, 4].map(v => <button key={v} type="button" aria-pressed={speed === v} onClick={() => onSpeed(v)}>{v}×</button>)}</div>
        <button type="button" className="v4-secondary" onClick={resolve}>Skip ›</button>
      </div>
    </div>}
    <ManageDrawer company={company} act={act} n={r.dungeon} target={manage} onClose={() => setManage(null)} />
    {settled && r.stage === 'pick' && level < 3 && <PickOverlay company={company} r={r} act={act} />}
    {settled && r.stage === 'memo' && level < 3 && <MemoOverlay company={company} r={r} act={act} /* v0.8 WP-08 */ />}
  </div>;
}

function Die({ value, rolling, big = false }: { value: number; rolling: boolean; big?: boolean }) {
  const pips: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  return <span className={`v5-die ${big ? 'big' : ''} ${rolling ? 'tumble' : ''}`} aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => <i key={i} className={pips[value]?.includes(i) ? 'on' : ''} />)}
  </span>;
}

function PartyPanel({ r }: { r: RaidState }) {
  const [open, setOpen] = useState(false);
  return <section className="v5-party v6-party draft-raid-party" aria-label="Raiding party">
    <button type="button" className="v5-party-name v6-party-open" onClick={() => setOpen(true)}><b>{r.info.name}</b><small>Party file ›</small></button>
    <Drawer open={open} onClose={() => setOpen(false)} title={r.info.name}>
      <p><b>Purpose of visit:</b> {purposeOfVisit(r)}</p>
      {r.heroes.map(h => <div key={h.id} className={`v6-hero-row ${h.hp <= 0 ? 'down' : ''}`}>
        <span className="v5-portrait"><HeroFace raid={r} hero={h} /></span>
        <span><b>{h.name}</b><small>Lv {h.level} {CONTENT.adventurers.classes.find(c => c.id === h.classId)?.name ?? h.classId} · {h.hp <= 0 ? 'down (soul collected)' : `${Math.round(h.hp)}/${h.maxHp} HP`}</small>
          <small>Carrying {h.gear.length} item{h.gear.length === 1 ? '' : 's'}{h.pending.length ? ` · arriving with ${h.pending.join(', ')}` : ''}</small></span>
      </div>)}
      <p className="v4-muted">Loot sack: {abbreviate(r.sack)} gold. Win and you take it back with 50% interest. Every hero you down drops everything they carry.</p>
    <div className="v5-party-meta">
      <span title="Loot sack"><LootSack state={lootSackStateFor(r.sack, r.pot)} /> {abbreviate(r.sack)}</span>
      <span title="Laps">Lap {r.laps + 1}</span>
      {/* v0.8 WP-01: the party's Winded stacks, until the next boss fight */}
      {partyWinded(r) > 0 && <span className="v8-winded-chip" title={`Winded: −${RAID.windedPct * partyWinded(r)}% attack and defence until the next boss fight`}><WindedIcon /> Winded ×{partyWinded(r)}</span>}
      {Object.entries(r.skills).map(([id, level]) => <span key={id} className="v5-skill-chip" title={skillText(id as never).name}><EffectSprite skill={id as never} /> {level}</span>)}
      {/* v1.0 docs/50: the Board directive this raid runs under (a sticky note), and the Nemesis tag */}
      {r.directive && DIRECTIVES[r.directive] && <span className="sp-raid-note" data-raid-directive={r.directive}>{DIRECTIVES[r.directive].name}</span>}
      {r.nemesis && <span className="sp-raid-note nemesis" data-raid-nemesis>Nemesis</span>}
    </div>
    </Drawer>
    <div className="v5-party-heroes">
      {r.heroes.map(h => <div key={h.id} className={`v5-hero-chip ${h.hp <= 0 ? 'down' : ''}`} title={h.name} aria-label={`${h.name}: ${Math.max(0, Math.round(h.hp / h.maxHp * 100))}% HP`}>
        <div className="v5-hero-portrait"><HeroFace raid={r} hero={h} />{h.hp <= 0 && <span className="v5-soul small" aria-label="Soul collected"><UiIcon name="soul" /></span>}</div>
        <span className="draft-raid-hp">
          <b aria-hidden="true">{Math.max(0, Math.round(h.hp / h.maxHp * 100))}%</b>
          <span className="v4-hpbar" aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(100, h.hp / h.maxHp * 100))}%` }} /></span>
        </span>
      </div>)}
    </div>
  </section>;
}

function AlarmMeter({ r, gates }: { r: RaidState; gates: [number, number, number] }) {
  const final = gates[2];
  const pct = Math.min(100, (r.turn / final) * 100);
  return <div className="v5-alarm" aria-label={`Boss alarm: turn ${r.turn} of ${final}`}>
    <BoardTileIcon id="alarm" className="v5-alarm-bell" />
    <div className="v5-alarm-track"><i style={{ width: `${pct}%` }} />
      {(['mini', 'mid', 'final'] as const).map((g, i) => <span key={g} className={`v5-alarm-gate ${r.gatesDone > i ? 'done' : ''}`} style={{ left: `${(gates[i]! / final) * 100}%` }} title={`${GATE_LABEL[g]} at turn ${gates[i]}`}>
        <BoardTileIcon id={g} />
      </span>)}
    </div>
    <small>{r.turn}/{final}</small>
  </div>;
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
    <div className="v4-cards">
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
    </div>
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
  const box = useRef<HTMLDivElement>(null);
  const selected = options[pick];
  const copy = selected && buildCopy(company, r.dungeon, selected, r.pos);
  useDialogFocus(true, box, undefined, { trap: false });
  return <div className="draft-raid-build" role="dialog" aria-label="Build site: one free job" ref={box} tabIndex={-1}>
    <div className="draft-raid-build-options" role="radiogroup" aria-label="Choose a job to preview">
      {options.map((o, i) => {
        const offer = buildCopy(company, r.dungeon, o, r.pos);
        const short = offer.title.replace(/: Lv \d+ → \d+$/, '').replace(/^File paperwork:.*/, 'File paperwork');
        return <button key={i} type="button" role="radio" aria-checked={pick === i} className="v4-secondary" aria-label={offer.title} onClick={() => onPick(i)}>
          {o.kind === 'paperwork' ? <RedTapeIcon /> : o.kind === 'add_trap' ? <TrapIcon trap={o.trap} /> : o.kind === 'fortify' ? <BoardTileIcon id={o.gate} /> : <BoardTileIcon id={tiles[o.tile]?.kind ?? 'build'} />}
          <span>{short}</span>
        </button>;
      })}
    </div>
    {copy && <div className="draft-raid-build-copy" aria-live="polite"><b>{copy.title}</b><small>{copy.where}</small><span>{copy.detail}</span></div>}
    <button type="button" className="v4-primary v61-signoff" disabled={!selected} onClick={() => onTake(pick)}>Sign off on this job</button>
  </div>;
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
        <ChoiceCueRow cue={cues[i]} autoLabel="Auto-continue pick" />
      </button>; })}
    </div>
  </div></div>;
}

/**
 * v0.9 (docs/38): Leave confirmation. Leaving once the party has moved loses what they are carrying out, exactly as if
 * they escaped: 15% of banked gold (capped) and the best unworn item (v0.10 R-054: locks don't stop theft). A paper memo, so it can be read and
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
