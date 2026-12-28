// S7 (docs/96, Tommy 2026-12-27: "cramped and chaotic… what am I supposed to do with all that information?"): the raid
// screen in three zones, behind `raidCalm`. The status band (two lines: the raid and its chips; the party and the
// objective merged with the progress), the board (every freed pixel; S2's), and one action zone (Roll with a small
// Autopilot chip, or during a decision one prompt line and nothing else). Gold, the odds pill, the alarm dots, the quote
// strip and the event strip leave the screen; the event becomes a chip; the board speed moves to the raid menu (1×/2×).
import { useLayoutEffect, useState, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import type { RaidState } from '../../engine/raid';
import { EVENT_TEXT } from '../../engine/liveEvents/names';
import type { HeadlineId } from '../../engine/liveEvents/calendar';
import { Drawer } from '../paper';
import type { Act } from '../act';
import { EventRaidStrip } from '../liveEvents/RaidLayer';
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
export const NUDGE_ON_BOARD = false;

/** What the raid waits on, for the action zone. */
export interface CalmMoment {
  /** the die landed and Red Tape can bend it */ nudge: boolean;
  /** the party stands at a fork */ fork: boolean;
  /** a card choice (pick, memo, build) holds the screen: its own sheet is the action zone */ cards: boolean;
}
/**
 * During a decision the action zone is one prompt line (docs/96: three things at most: the status band, the board with
 * its highlighted choices, one prompt line). null: no decision, the zone is Roll and Autopilot. '' : a card sheet is up
 * and is itself the action zone, so the dock shows nothing.
 */
export function calmPrompt(m: CalmMoment): string | null {
  if (m.nudge) return NUDGE_ON_BOARD ? 'Spend Red Tape? Tap where they land.' : 'Spend Red Tape? Choose where they land.';
  if (m.fork) return 'Pick their corridor. Tap a highlighted path.';
  if (m.cards) return '';
  return null;
}

/** The action zone: Roll with the small Autopilot chip beside it, or the decision's one prompt line instead. */
export function CalmAction({ prompt, auto, roll }: { prompt: string | null; auto: ReactNode; roll: ReactNode }) {
  if (prompt === '') return <div className="v5-raid-controls rc-dock is-empty" aria-hidden="true" />;
  if (prompt !== null) return <div className="v5-raid-controls rc-dock is-prompt"><p className="rc-prompt" role="status" data-raid-prompt>{prompt}</p></div>;
  return <div className="v5-raid-controls s2-dock rc-dock">{auto}{roll}</div>;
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
