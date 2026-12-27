// The shell's navigation (docs/42_NAVIGATION.md, rebuilt on Package D's shell, prototype 02): the title bar on drill-ins
// ("where am I" and the way back), the five-slot bar (Town · Dungeons · DEFEND · Crew · HQ) with the raised Defend, its
// one-tap fix, the Company HQ directory and the "Everything, A to Z" index. Presentation only.
import { useOddsVersion } from './useOddsVersion'; // H1 h1-020: read the advice again once its odds are in
import { useEffect, useId, useState, type ReactNode } from 'react';
import type { CompanyState } from '../engine/company';
import { featureOn } from '../engine/features';
import { featureUnlock, isUnlocked, opensAtLabel, type FeatureId } from '../engine/unlocks';
import { UiIcon } from './art';
import { v05File } from './artFiles';
import { HelpButton } from './help/Help';
import { useBack } from './nav';
import type { DefendState } from './defend';
import { haptic, nope } from './system/feel';
import { Badge, Icon } from './system/primitives';
import { BAR, EVERYTHING, isTabRoot, ROOM, type BarItem, type NavTarget, type Room } from './rooms';
import { DieIcon } from './kit';
import type { Act } from './act';
import { bestFix, needsFix, type BestFixRow } from './raid/BestFix'; // S2: the one best fix (Tommy: "Risky with no next step")
import { armTapShield } from './shell/tapShield';
import './shell/v2-shell.css';
// Styles: system/system.css (section 8, the shell; section 9, HQ and the index); the v2 skin over it in shell/v2-shell.css (K1).

/** Phone Back and Escape (with no sheet open) go up one level: a drill-in to where it was opened from, a tab to the Town. */
export function RoomBack({ room, up, onUp }: { room: Room; up: Room | null; onUp: (to: Room) => void }) {
  useBack(up !== null, () => { if (up) onUp(up); });
  void room;
  return null;
}

/**
 * "Where am I": the page's one h1. On a tab root (Town, Dungeons, Crew, HQ) the bar already says where you are, so the
 * title is for screen readers only and the scene keeps the room (charter M1/M2). A drill-in gets the 44 px title bar:
 * the ‹ back chip to where it was opened from, the title, and its Handbook page.
 */
export function RoomHeader({ room, up, onUp }: { room: Room; up: Room | null; onUp: (to: Room) => void }) {
  const info = ROOM[room];
  if (isTabRoot(room) || !up) return <div className="ds-titlebar is-root v10-room" data-room={room}><h1 className="ds-sr">{info.name}</h1></div>;
  // K1, case study Phase 3 (one back pattern): under the GO bar its ‹ Back is the only back; the title bar keeps the room's
  // name and help, and says where Back goes (data-up) for tests and tools.
  if (featureOn('goBar')) return <div className="ds-titlebar v10-room" data-room={room} data-up={up}>
    <h1>{info.name}</h1>
    <HelpButton topic={info.help} className="ds-info ds-press v10-room-help" />
  </div>;
  return <div className="ds-titlebar v10-room" data-room={room}>
    <button type="button" className="ds-back ds-press v10-room-back" data-up={up} onClick={() => onUp(up)} aria-label={`Back to ${ROOM[up].name}`}><Icon name="back" /><span>Back</span>{/* S6 (case study rule 6, "‹ Back"): the title keeps its full width at 360 px; the name says where (and contains "Back") */}</button>
    <h1>{info.name}</h1>
    <HelpButton topic={info.help} className="ds-info ds-press v10-room-help" />
  </div>;
}

/**
 * Defend, the middle slot of the bar on every screen outside raid mode (v2: a dark tab with the die, its odds in red). While nobody can defend the frontier it is
 * aria-disabled (it stays focusable, its status says why, a tap gives the "nope"); the one-tap fix sits right above it.
 */
export function DefendButton({ state, onDefend }: { state: DefendState; onDefend: () => void }) {
  const statusId = useId();
  const blocked = state.mode === 'blocked';
  return <div className="ds-defend-slot" data-defend={state.mode}>
    <button type="button" className="ds-defend ds-press v10-defend" aria-disabled={blocked || undefined} aria-describedby={statusId}
      data-threat={state.threat} onClick={e => { if (blocked) { nope(e.currentTarget); return; } haptic('medium', e.currentTarget); onDefend(); }}>
      <DieIcon />{/* v2 (§6b): Defend is a dark tab with the die and its odds in red */}
      <b>{state.label}</b>
      <small id={statusId} aria-hidden="true">{state.status}</small>{/* v1.0 W5 R-034: the description, not part of the name */}
    </button>
  </div>;
}

/** The Town tab's icon: a stand-in sticker until doc 59's art lands (listed in the art request). */
export const TOWN_TAB_ICON = v05File('tiles', 'basement-start');
/**
 * The bottom bar: Town · Dungeons · DEFEND · Crew · HQ. `aria-current="page"` on the room's own tab, "true" on the tab a
 * drill-in belongs to. `compact` on drill-ins; `yieldFill` where the drill-in's own primary is tomato (doc 51 M-c).
 */
export function MainBar({ current, here, onGo, dots, defend, compact, yieldFill, hidden }: { current: BarItem; here: boolean; onGo: (item: BarItem, el: HTMLElement) => void; dots: Partial<Record<BarItem, string>>; defend: ReactNode;
  /** a drill-in: the compact Defend */ compact?: boolean; /** the drill-in has its own tomato primary: Defend gives up the fill */ yieldFill?: boolean;
  /**
   * The Dungeon 1 walkthrough (E6) hides tabs it has not taught yet: pass the bar items for which
   * `introTabVisible(company, tab)` is false. A hidden tab is absent (no button, nothing to focus), and its slot stays
   * empty so nothing jumps. Defend always shows.
   */ hidden?: readonly BarItem[] }) {
  const item = (b: typeof BAR[number]) => hidden?.includes(b.id) ? <span key={b.id} className="ds-tab-gap" data-bar-hidden={b.id} aria-hidden="true" /> : <button key={b.id} type="button" className="ds-tab ds-press v10-bar-item" data-bar={b.id}
    aria-current={current === b.id ? (here ? 'page' : 'true') : undefined} onClick={e => onGo(b.id, e.currentTarget)}
    aria-label={dots[b.id] ? `${b.label}, ${dots[b.id]}` : undefined}>
    {b.id === 'town' && TOWN_TAB_ICON ? <img className="v4-ui-icon" src={TOWN_TAB_ICON} alt="" aria-hidden="true" draggable={false} /> : <UiIcon name={b.icon} />}
    <span>{b.label}</span>{dots[b.id] && <Badge kind="dot" />}
  </button>;
  return <nav className={`ds-bar5 v10-bar${compact ? ' is-compact' : ''}${yieldFill ? ' is-yield' : ''}`} aria-label="Main">
    {BAR.slice(0, 2).map(item)}
    {defend}
    {BAR.slice(2).map(item)}
  </nav>;
}

/** Defend's one-tap fix, right above the bar while Defend is disabled (its padding clears Defend's raised top). */
export function DefendFix({ fix }: { fix?: { label: string; kind: string; onFix: () => void } }) {
  if (!fix) return null;
  return <div className="ds-dock" role="group" aria-label="Quick actions">
    <button type="button" className="ds-fix ds-press" data-fix={fix.kind} onClick={fix.onFix}><small>Fix</small><span>{fix.label}</span></button>
  </div>;
}

/**
 * Tommy's playtest (via I1): Defend read Risky with no next step. While the read is Risky (or a boss room is empty), the
 * dock above the bar leads with the single best fix, S2's `bestFix` (the advice engine's Get Stronger ranking), as one
 * tap: "Fix · Train Grit Lv 8 → 9 · 70 gold". The read runs on idle after paint, never in the Defend tap's path, and
 * again when the company changes. Defend itself still works; the fix is the suggestion.
 */
export function DefendRiskFix({ company, act, state, room }: { company: CompanyState; act: Act; state: DefendState;
  /** the room on show: the Dungeons room never gets the dock (its board's Now cell names the same fix; lead, S2's 360×640 board) */ room?: Room }) {
  const risky = state.mode === 'start' && needsFix(state.threat) && room !== 'dungeons';
  const oddsV = useOddsVersion(); // H1 h1-020
  const [fix, setFix] = useState<BestFixRow | null>(null);
  useEffect(() => {
    if (!risky) { setFix(null); return; }
    let live = true;
    // the same fix already the screen's primary (S2's BestFix, .s2-best-fix): no second copy in the dock
    const run = () => { if (live) setFix(document.querySelector('.s2-best-fix') ? null : bestFix(company, state.target)); };
    const idle = typeof window.requestIdleCallback === 'function'; // Safari has none
    const id = idle ? window.requestIdleCallback(run, { timeout: 1500 }) : window.setTimeout(run, 300);
    return () => { live = false; if (idle) window.cancelIdleCallback(id); else window.clearTimeout(id); };
  }, [risky, company, state.target, oddsV]);
  if (!risky || !fix) return null;
  // data-dock="best-fix": hidden under 700 px of viewport height (shell/v2-shell.css), where the room needs the space
  return <div className="ds-dock" role="group" aria-label="Quick actions" data-dock="best-fix">
    <button type="button" className="ds-fix ds-press" data-fix="best" data-best-fix onClick={() => { act(fix.apply, 'level'); armTapShield(); }}>
      <small>Fix</small><span>{fix.title} · {fix.cost}</span></button>
  </div>;
}

// Package D §10: Company HQ is the calm desk (src/v04/ui/hq/HqDesk.tsx); the directory list and the quick row are retired.

/** Every screen and panel, A to Z, with its address; a department still closed says when it opens. */
export function EverythingIndex({ company, onGo }: { company: CompanyState; onGo: (t: NavTarget) => void }) {
  return <div className="v10-index">
    <p className="v4-muted small">Everything in the company and where to find it. Tap one to go there.</p>
    <ul>{EVERYTHING.map(e => {
      const open = !e.feature || isUnlocked(company, e.feature);
      return <li key={e.name}>{open
        ? <button type="button" className="v10-index-row ds-press" onClick={() => onGo(e.target)}><b>{e.name}</b><small>{e.where}</small><span aria-hidden="true">›</span></button>
        : <div className="v10-index-row locked" data-locked={e.feature}><b>{e.name}</b><small>{featureUnlock(e.feature!).name} · {opensAtLabel(e.feature!)}</small></div>}</li>;
    })}</ul>
  </div>;
}
