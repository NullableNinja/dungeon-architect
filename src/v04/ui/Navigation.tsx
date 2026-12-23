// v0.10 navigation (docs/42_NAVIGATION.md): the room header ("where am I"), the bottom bar with the centre Defend
// button, the quick-action chips, the Company HQ directory and the "Everything, A to Z" index. Presentation only.
import { useId, type ReactNode } from 'react';
import type { CompanyState } from '../engine/company';
import { featureUnlock, isUnlocked, opensAtLabel, type FeatureId } from '../engine/unlocks';
import { UiIcon } from './art';
import { HelpButton } from './help/Help';
import { useBack } from './nav';
import type { DefendState } from './defend';
import { BAR, EVERYTHING, PARENT, ROOM, type BarItem, type HqGroup, type NavTarget, type QuickAction, type QuickId, type Room } from './rooms';
// Styles: v10-nav.css, loaded last from main.tsx (after the theme sheet it builds on).

/** Phone Back and Escape (with no sheet open) go up one level. Keyed by room in the app, so each level registers anew. */
export function RoomBack({ room, onUp }: { room: Room; onUp: (to: Room) => void }) {
  const up = PARENT[room];
  useBack(up !== null, () => { if (up) onUp(up); });
  return null;
}

/**
 * "Where am I": the room's name (the page's one h1) with its icon, the level above as a back link ("‹ HQ" in Gear),
 * and the room's Handbook page. The Dungeons screen is the root, so it has no back link.
 */
export function RoomHeader({ room, onUp }: { room: Room; onUp: (to: Room) => void }) {
  const info = ROOM[room];
  const up = PARENT[room];
  return <div className="v10-room" data-room={room}>
    {up && <button type="button" className="v10-room-back" onClick={() => onUp(up)} aria-label={`Back to ${ROOM[up].name}`}><span aria-hidden="true">‹</span><small>{up === 'hq' ? 'HQ' : ROOM[up].name}</small></button>}
    {!up && <span className="v10-room-mark" aria-hidden="true"><UiIcon name={info.icon} /></span>}
    <div className="v10-room-title"><h1>{info.name}</h1><small>{info.line}</small></div>
    {room !== 'hq' && <HelpButton topic={info.help} className="v4-icon-button v10-room-help" />}
  </div>;
}

/**
 * The big red button: always in the bar, outside raid mode. While nobody can defend the frontier it is disabled
 * (`aria-disabled`, so it stays focusable and its status says why); the one-tap fix sits right above it (DockRow).
 */
export function DefendButton({ state, onDefend }: { state: DefendState; onDefend: () => void }) {
  const statusId = useId();
  const blocked = state.mode === 'blocked';
  return <div className="v10-defend-slot" data-defend={state.mode}>
    <button type="button" className="v10-defend" aria-disabled={blocked || undefined} aria-describedby={statusId}
      data-threat={state.threat} onClick={() => { if (!blocked) onDefend(); }}>
      <b>{state.label}</b>
      <small id={statusId} aria-hidden="true">{state.status}</small>{/* v1.0 W5 R-034: the description, not part of the name */}
    </button>
  </div>;
}

/** The bottom bar: two rooms, Defend, two rooms. `current` marks the room's bar item (`aria-current`). */
export function MainBar({ room, onGo, dots, defend }: { room: Room; onGo: (item: BarItem) => void; dots: Partial<Record<BarItem, string>>; defend: ReactNode }) {
  const current = room === 'gear' || room === 'company' ? 'hq' : room;
  const item = (b: typeof BAR[number]) => <button key={b.id} type="button" className="v10-bar-item" data-bar={b.id}
    aria-current={current === b.id ? (room === b.id ? 'page' : 'true') : undefined} onClick={() => onGo(b.id)}
    aria-label={dots[b.id] ? `${b.label}, ${dots[b.id]}` : undefined}>
    <UiIcon name={b.icon} /><span>{b.label}</span>{dots[b.id] && <i className="v4-tab-dot" aria-hidden="true" />}
  </button>;
  return <nav className="v4-tabs v10-bar" aria-label="Main">
    {BAR.slice(0, 2).map(item)}
    {defend}
    {BAR.slice(2).map(item)}
  </nav>;
}

const QUICK_ICON: Record<QuickId, Parameters<typeof UiIcon>[0]['name']> = { collect: 'gold', staff: 'crew', hire: 'tavern', briefing: 'card' };
/**
 * One-tap jobs (collect, post idle staff, a free hire, the Briefing), so nobody has to hunt for them. Above the bar,
 * Defend's one-tap fix leads the row while Defend is disabled.
 */
export function QuickRow({ actions, onAction, max = actions.length, className = '', fix }: { actions: QuickAction[]; onAction: (id: QuickId) => void; max?: number; className?: string; fix?: { label: string; kind: string; onFix: () => void } }) {
  if (!actions.length && !fix) return null;
  return <div className={`v10-quick ${className}`} role="group" aria-label="Quick actions">
    {fix && <button type="button" className="v10-chip v10-fix" data-fix={fix.kind} onClick={fix.onFix}><small>Fix</small><span>{fix.label}</span></button>}
    {actions.slice(0, fix ? Math.max(0, max - 1) : max).map(a => <button key={a.id} type="button" className="v10-chip" data-quick={a.id} aria-label={a.title} onClick={() => onAction(a.id)}>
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
          : <button type="button" className="v10-hq-row" data-hq={r.id} onClick={() => onGo(r.target, r.feature)}>{/* v1.0 W5 R-034: named by its visible text */}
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
        ? <button type="button" className="v10-index-row" onClick={() => onGo(e.target)}><b>{e.name}</b><small>{e.where}</small><span aria-hidden="true">›</span></button>
        : <div className="v10-index-row locked" data-locked={e.feature}><b>{e.name}</b><small>{featureUnlock(e.feature!).name} · {opensAtLabel(e.feature!)}</small></div>}</li>;
    })}</ul>
  </div>;
}
