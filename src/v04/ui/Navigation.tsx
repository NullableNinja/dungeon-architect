// The shell's navigation (docs/42_NAVIGATION.md, rebuilt on Package D's shell, prototype 02): the title bar on drill-ins
// ("where am I" and the way back), the five-slot bar (Town · Dungeons · DEFEND · Crew · HQ) with the raised Defend, its
// one-tap fix, the Company HQ directory and the "Everything, A to Z" index. Presentation only.
import { useId, type ReactNode } from 'react';
import type { CompanyState } from '../engine/company';
import { featureUnlock, isUnlocked, opensAtLabel, type FeatureId } from '../engine/unlocks';
import { UiIcon } from './art';
import { v05File } from './artFiles';
import { HelpButton } from './help/Help';
import { useBack } from './nav';
import type { DefendState } from './defend';
import { haptic, nope } from './system/feel';
import { Badge, Icon } from './system/primitives';
import { BAR, EVERYTHING, isTabRoot, ROOM, type BarItem, type HqGroup, type NavTarget, type QuickAction, type QuickId, type Room } from './rooms';
// Styles: system/system.css (section 8, the shell; section 9, HQ and the index).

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
  return <div className="ds-titlebar v10-room" data-room={room}>
    <button type="button" className="ds-back ds-press v10-room-back" onClick={() => onUp(up)} aria-label={`Back to ${ROOM[up].name}`}><Icon name="back" /><span>{up === 'hq' ? 'HQ' : ROOM[up].name}</span></button>
    <h1>{info.name}</h1>
    <HelpButton topic={info.help} className="ds-info ds-press v10-room-help" />
  </div>;
}

/**
 * The big red button, raised in the bar on every screen outside raid mode. While nobody can defend the frontier it is
 * aria-disabled (it stays focusable, its status says why, a tap gives the "nope"); the one-tap fix sits right above it.
 */
export function DefendButton({ state, onDefend }: { state: DefendState; onDefend: () => void }) {
  const statusId = useId();
  const blocked = state.mode === 'blocked';
  return <div className="ds-defend-slot" data-defend={state.mode}>
    <button type="button" className="ds-defend ds-press v10-defend" aria-disabled={blocked || undefined} aria-describedby={statusId}
      data-threat={state.threat} onClick={e => { if (blocked) { nope(e.currentTarget); return; } haptic('medium', e.currentTarget); onDefend(); }}>
      <b>{state.label}</b>
      <small id={statusId} aria-hidden="true">{state.status}</small>{/* v1.0 W5 R-034: the description, not part of the name */}
    </button>
  </div>;
}

/** The Town tab's icon: a stand-in sticker until doc 59's art lands (listed in the art request). */
const TOWN_TAB_ICON = v05File('tiles', 'basement-start');
/**
 * The bottom bar: Town · Dungeons · DEFEND · Crew · HQ. `aria-current="page"` on the room's own tab, "true" on the tab a
 * drill-in belongs to. `compact` on drill-ins; `yieldFill` where the drill-in's own primary is tomato (doc 51 M-c).
 */
export function MainBar({ current, here, onGo, dots, defend, compact, yieldFill }: { current: BarItem; here: boolean; onGo: (item: BarItem, el: HTMLElement) => void; dots: Partial<Record<BarItem, string>>; defend: ReactNode;
  /** a drill-in: the compact Defend */ compact?: boolean; /** the drill-in has its own tomato primary: Defend gives up the fill */ yieldFill?: boolean }) {
  const item = (b: typeof BAR[number]) => <button key={b.id} type="button" className="ds-tab ds-press v10-bar-item" data-bar={b.id}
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

const QUICK_ICON: Record<QuickId, Parameters<typeof UiIcon>[0]['name']> = { collect: 'gold', staff: 'crew', hire: 'tavern', briefing: 'card' };
/** One-tap jobs (collect, post idle staff, a free hire, the Briefing), listed under "To do now" on Company HQ. */
export function QuickRow({ actions, onAction, max = actions.length, className = '' }: { actions: QuickAction[]; onAction: (id: QuickId) => void; max?: number; className?: string }) {
  if (!actions.length) return null;
  return <div className={`v10-quick ${className}`} role="group" aria-label="Quick actions">
    {actions.slice(0, max).map(a => <button key={a.id} type="button" className="v10-chip ds-press" data-quick={a.id} aria-label={a.title} onClick={() => onAction(a.id)}>
      <UiIcon name={QUICK_ICON[a.id]} /><span>{a.label}</span></button>)}
  </div>;
}

/** Company HQ: the directory of every room and department, with to-do badges and the rollout's "Opens after" notes. */
export function HqScreen({ groups, quick, onAction, onGo, tray, footer }: { groups: HqGroup[]; quick: QuickAction[]; onAction: (id: QuickId) => void; onGo: (t: NavTarget, feature?: FeatureId) => void;
  /** v1.0 polish (R-057): the New departments tray, under To do now */ tray?: ReactNode;
  /** v1.0 polish (R-026): Clock out. v1.0 UX pass 2 (C3): at the top beside the lede, not buried under Settings */ footer?: ReactNode }) {
  return <div className="v4-screen v10-hq">
    <div className="ux2-hq-top"><p className="v10-hq-lede">Defend is the red button. Everything else lives here.</p>{footer}</div>
    {quick.length > 0 && <section className="v10-hq-quick" aria-label="To do now"><h2 className="v10-hq-h">To do now</h2><QuickRow actions={quick} onAction={onAction} /></section>}
    {tray}
    {groups.map(g => <section key={g.id} className="v10-hq-group" aria-labelledby={`hq-${g.id}`}>
      <h2 className="v10-hq-h" id={`hq-${g.id}`}>{g.title}</h2>
      <ul className="v10-hq-list">{g.rows.map(r => <li key={r.id}>
        {r.locked
          ? <div className="v10-hq-row locked" data-hq={r.id} data-locked={r.feature}>
              <span className="v10-hq-icon"><UiIcon name="lock" /></span>
              <span className="v10-hq-copy"><b>{r.name}</b><small>{r.line}</small></span>
              <span className="v10-hq-when">{r.locked}</span>
            </div>
          : <button type="button" className="v10-hq-row ds-press" data-hq={r.id} onClick={() => onGo(r.target, r.feature)}>{/* v1.0 W5 R-034: named by its visible text */}
              <span className="v10-hq-icon"><UiIcon name={r.icon} /></span>
              <span className="v10-hq-copy"><b>{r.name}</b><small>{r.line}</small></span>
              {r.free ? <span className="v10-badge free">{r.free}</span> : r.note ? <span className="v10-badge">{r.note}</span> : null}
              <span className="v10-hq-go" aria-hidden="true">›</span>
            </button>}
      </li>)}</ul>
    </section>)}
  </div>;
}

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
