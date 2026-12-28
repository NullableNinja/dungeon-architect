// S7 (docs/96, Tommy 2026-12-27: "cramped and chaotic… what am I supposed to do with all that information?"): the raid
// screen in three zones, behind `raidCalm`. The status band (two lines: the raid and its chips; the party and the
// objective merged with the progress), the board (every freed pixel; S2's), and one action zone (Roll with a small
// Autopilot chip, or during a decision one prompt line and nothing else). Gold, the odds pill, the alarm dots, the quote
// strip and the event strip leave the screen; the event becomes a chip; the board speed moves to the raid menu (1×/2×).
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import type { DungeonState as Dungeon } from '../../engine/dungeon';
import { activeDivision, isDivisionTile } from '../../engine/divisions';
import { redTapeRaid } from '../../engine/redTape';
import { BoardLegend } from '../boardLegibility';
import { dungeonKit } from '../art05';
import { RaidMenu, RaidSpeedSheet } from './RaidChrome';
import type { CompanyState } from '../../engine/company';
import type { RaidState } from '../../engine/raid';
import { EVENT_TEXT } from '../../engine/liveEvents/names';
import type { HeadlineId } from '../../engine/liveEvents/calendar';
import { Drawer } from '../paper';
import type { Act } from '../act';
import { EventRaidStrip } from '../liveEvents/RaidLayer';
import { RedTapeCount } from '../RedTape';
import { HeroFace } from '../art05';
import { CalmCards, buildChoice, memoChoice, shrineChoice } from './calmCards';
import { GoldFloat } from '../system/GoldFloat'; // S5 s5-077: doc 96's "+N gold" float
import './calm.css';

/** The speeds the calm raid offers: 1× and 2× only (docs/96: "Try 4×" is gone). */
export const CALM_SPEEDS = [1, 2] as const;

/** Marks the document while the calm raid is up, so the GO bar slims to Back and Town (calm.css; K1's bar is untouched). */
export function useCalmMark(on: boolean) {
  useLayoutEffect(() => {
    if (!on || typeof document === 'undefined') return;
    const el = document.documentElement;
    el.dataset.raidCalm = 'on';
    return () => { delete el.dataset.raidCalm; };
  }, [on]);
}

/**
 * Line 2's words: the objective merged with the progress ("Down both heroes before the Final boss · Mini-boss in 12
 * rolls"). `ahead` is the raid's own short read of the next boss room (or the Heart's door on a run board).
 */
export function calmGoal(r: RaidState, run: boolean, ahead: string): string {
  const up = r.heroes.filter(h => h.hp > 0);
  if (!up.length) return 'Every hero is down';
  const who = up.length === 1 ? up[0]!.name.split(/\s+/)[0]! : up.length === 2 ? 'both heroes' : `all ${up.length} heroes`;
  return `Down ${who} before ${run ? 'the Heart' : 'the Final boss'} · ${ahead}`;
}

/**
 * Whether the board itself takes the Red Tape choice (S2 tags the landing tiles and makes them the tap targets, docs/96).
 * Until it does, the Red Tape bar stays over the board's foot and the prompt says "Choose" rather than "Tap".
 */
export const NUDGE_ON_BOARD = true; // S2 s2-057: the landing tiles are the tap targets

/** What the raid waits on, for the action zone. */
export interface CalmMoment {
  /** the die landed and Red Tape can bend it */ nudge: boolean;
  /** the party stands at a fork */ fork: boolean;
  /** a card choice (pick, memo, build) holds the screen: its own sheet is the action zone */ cards: boolean;
  /** the lead (docs/96): the Big Call's fork (the one that decides the raid), chosen on the board like any fork. Under
   *  Auto-path or Auto-continue it takes the recommended corridor after BIG_CALL_MS, as the card did. */
  big?: { auto: boolean; onAutoPick: () => void; key: string };
}
/** The Big Call's wait under autopilot (ux2/BigCall.tsx BIG_CALL_MS, kept here so the chunk need not load the card). */
export const CALM_BIG_CALL_S = 8;
/**
 * During a decision the action zone is one prompt line (docs/96: three things at most: the status band, the board with
 * its highlighted choices, one prompt line). null: no decision, the zone is Roll and Autopilot. '' : a card sheet is up
 * and is itself the action zone, so the dock shows nothing.
 */
export function calmPrompt(m: CalmMoment): string | null {
  if (m.nudge) return NUDGE_ON_BOARD ? 'Spend Red Tape? Tap where they land.' : 'Spend Red Tape? Choose where they land.';
  if (m.fork && m.big) return 'This fork decides the raid. Tap a highlighted path.';
  if (m.fork) return 'Pick their corridor. Tap a highlighted path.';
  if (m.cards) return '';
  return null;
}

/** The action zone: Roll with the small Autopilot chip beside it, or the decision's one prompt line instead. */
export function CalmAction({ moment, auto, roll }: { moment: CalmMoment; auto: ReactNode; roll: ReactNode }) {
  const prompt = calmPrompt(moment);
  if (moment.fork && moment.big) return <CalmBigCall key={moment.big.key} prompt={prompt!} big={moment.big} />;
  if (prompt === '') return <div className="v5-raid-controls rc-dock is-empty" aria-hidden="true" />;
  if (prompt !== null) return <div className="v5-raid-controls rc-dock is-prompt"><p className="rc-prompt" role="status" data-raid-prompt>{prompt}</p></div>;
  return <div className="v5-raid-controls s2-dock rc-dock">{auto}{roll}</div>;
}

/** The Big Call's prompt line: under autopilot it counts down, then takes the recommended corridor (as the card did). */
function CalmBigCall({ prompt, big }: { prompt: string; big: NonNullable<CalmMoment['big']> }) {
  const [left, setLeft] = useState(CALM_BIG_CALL_S);
  useEffect(() => {
    if (!big.auto) return;
    if (left <= 0) { big.onAutoPick(); return; }
    const t = window.setTimeout(() => setLeft(s => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [big.auto, left]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="v5-raid-controls rc-dock is-prompt"><p className="rc-prompt" role="status" data-raid-prompt data-big-call-calm>
    {prompt}{big.auto && <small className="rc-prompt-sub"> Autopilot takes its pick in {Math.max(0, left)} s.</small>}</p></div>;
}

/** The live event as one chip in the status band ("Shred Week ×2"); a tap opens its dice and the Multiplier in a sheet. */
export function CalmEventChip({ company, act }: { company: CompanyState; act: Act }) {
  const [open, setOpen] = useState(false);
  const ev = company.liveEvents;
  if (!ev?.instance) return null;
  const name = EVENT_TEXT[(ev.instance.split('@')[0] as HeadlineId)]?.name ?? 'Event';
  return <>
    <button type="button" className="rc-chip rc-event" data-raid-event-chip aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
      <span>{name}</span>{ev.mult > 1 && <b> ×{ev.mult}</b>}
    </button>
    {open && <Drawer open onClose={() => setOpen(false)} title={name}><div className="rc-event-sheet"><EventRaidStrip company={company} act={act} /></div></Drawer>}
  </>;
}

/**
 * The status band. Line 1: the raid's name · D13, the Red Tape count, the live event's chip, the raid menu. Line 2: small
 * portraits with a thin HP bar, then the objective merged with the progress; a tap opens the party file. While it is up,
 * the GO bar slims to Back and Town (the document mark).
 */
export function CalmBand({ company, act, r, d, run, ahead, title, redTape, event, ticker, partyOpen, onParty, onThreat, onLeave, speed, onSpeed, speeds }: {
  company: CompanyState; act: Act; r: RaidState; d: Dungeon; run: boolean; /** the next boss room in rolls */ ahead: string; /** "Champion raid · Dungeon 13" */ title: string;
  redTape: boolean; event: boolean; /** S5's ticker: its cards cover the party line while they show (docs/96: never over the board) */ ticker?: ReactNode; partyOpen: boolean; onParty: () => void; onThreat: () => void; onLeave: () => void;
  speed: number;
  onSpeed: (s: number) => void; /** the speeds open now (E6); empty while the walkthrough hides the speed */ speeds: readonly number[];
}) {
  useCalmMark(true);
  const [menuOpen, setMenuOpen] = useState(false), [speedOpen, setSpeedOpen] = useState(false), [legendOpen, setLegendOpen] = useState(false);
  // docs/96: the board speed is 1× or 2× ("Try 4×" is gone); RaidView writes a saved 4× back as 2× (S2, s2-055)
  const calmSpeeds = speeds.filter(v => v <= 2);
  return <section className="rc-band" aria-label="Raid status">
    <div className="rc-line1">
      <h1 className="rc-title" data-coach="raid.title" title={title}><span aria-hidden="true">{r.info.name} · D{r.dungeon}</span><span className="a11y-sr">{r.info.name}: {title}</span></h1>
      {redTape && <RedTapeCount r={r} />}
      {event && <CalmEventChip company={company} act={act} />}
      <button type="button" className="s2-menu-btn rc-menu" data-coach="raid.menu" aria-label="Raid menu" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><span aria-hidden="true">⋯</span></button>
    </div>
    <GoldFloat gold={company.gold} />{/* S5: gold is hidden in the calm raid; a change rises from the band as "+N gold" */}
    <section className="rr-party rc-party-wrap" aria-label="Raiding party">
      <button type="button" className="rr-party-open rc-party" data-coach="raid.party" aria-haspopup="dialog" aria-expanded={partyOpen} onClick={onParty}>
        <span className="rc-heroes">{r.heroes.map(h => <span key={h.id} className={`rc-hero ${h.hp <= 0 ? 'down' : ''}`}>
          <span className="rc-face"><HeroFace raid={r} hero={h} /></span>
          <i className="rc-hp" aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(100, (h.hp / h.maxHp) * 100))}%` }} /></i>
          <span className="a11y-sr">{h.name}, {h.hp <= 0 ? 'down' : `${Math.round(h.hp)} of ${h.maxHp} HP`}. </span>
        </span>)}</span>
        <span className="rc-goal" data-coach="raid.alarm">{calmGoal(r, run, ahead)}</span>
      </button>
      {ticker && <div className="rc-ticker-slot">{ticker}</div>}
    </section>
    {menuOpen && <RaidMenu open onClose={() => setMenuOpen(false)} items={[
      { id: 'party', label: 'Party file', hint: `${r.info.name}: who they are and what they carry`, onPick: onParty },
      { id: 'threat', label: 'Threat read', hint: 'Your boss rooms against this party', onPick: onThreat },
      ...(calmSpeeds.length ? [{ id: 'speed', label: `Board speed · ${speed}×`, hint: 'Faster play never changes a result', onPick: () => setSpeedOpen(true) }] : []),
      { id: 'legend', label: 'Board legend', hint: 'What each tile and colour means', onPick: () => setLegendOpen(true) },
      { id: 'leave', label: 'Leave this raid', hint: 'Counts as a loss: they leave with what they carry', danger: true, onPick: onLeave },
    ]} />}
    {speedOpen && <RaidSpeedSheet open onClose={() => setSpeedOpen(false)} speed={speed} onSpeed={onSpeed} speeds={calmSpeeds} />}
    {legendOpen && <BoardLegend open onClose={() => setLegendOpen(false)} withDivision={d.tiles.some(t => isDivisionTile(t.kind))} kit={dungeonKit(d.theme, activeDivision(company))} redTape={redTapeRaid(r)} />}
  </section>;
}

/** docs/96 (the lead): a card choice takes the action zone, not a sheet over the board (raid/calmCards.tsx). */
export function CalmCardZone({ company, act, r, onBuildTake, onBuildLook }: { company: CompanyState; act: Act; r: RaidState; onBuildTake: (i: number) => void; onBuildLook: (i: number) => void }) {
  const choice = r.stage === 'pick' ? shrineChoice(company, r, act) : r.stage === 'memo' ? memoChoice(company, r, act) : buildChoice(company, r, onBuildTake, onBuildLook);
  return <CalmCards choice={choice} choiceKey={`${r.stage}:${r.turn}`} />;
}
