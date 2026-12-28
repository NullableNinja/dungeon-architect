// The shell's navigation (docs/42_NAVIGATION.md, rebuilt on Package D's shell, prototype 02): the title bar on drill-ins
// ("where am I"), Back and Escape on a room, the Town icon the GO bar uses, and the "Everything, A to Z" index. The
// bar itself is shell/GoBar.tsx (‹ Back · GO · Town). Presentation only. K1 (lead, 2026-12-27): the five-slot tab bar,
// its Defend tab and the docks above it are gone with the `goBar` switch; GO carries the one next task.
import type { CompanyState } from '../engine/company';
import { featureUnlock, isUnlocked, opensAtLabel, pendingAnnouncements, type FeatureId, type FeatureWhere } from '../engine/unlocks';
import { v05File } from './artFiles';
import { HelpButton } from './help/Help';
import { useBack } from './nav';
import { everythingShown, isTabRoot, ROOM, type NavTarget, type Room } from './rooms';
import './shell/v2-shell.css';
// Styles: system/system.css (section 8, the shell; section 9, HQ and the index); the v2 skin over it in shell/v2-shell.css (K1).

/** Phone Back and Escape (with no sheet open) go up one level: a drill-in to where it was opened from, a tab to the Town. */
export function RoomBack({ room, up, onUp }: { room: Room; up: Room | null; onUp: (to: Room) => void }) {
  useBack(up !== null, () => { if (up) onUp(up); });
  void room;
  return null;
}

/**
 * "Where am I": the page's one h1. On a tab root (Town, Dungeons, Crew, HQ) the title is for screen readers only and the
 * scene keeps the room (charter M1/M2). A drill-in gets the 44 px title bar: the title and its Handbook page. Its way
 * back is the GO bar's ‹ Back (case study Phase 3, one back pattern); `data-up` says where Back goes, for tests and tools.
 */
export function RoomHeader({ room, up }: { room: Room; up: Room | null }) {
  const info = ROOM[room];
  if (isTabRoot(room) || !up) return <div className="ds-titlebar is-root v10-room" data-room={room}><h1 className="ds-sr">{info.name}</h1></div>;
  return <div className="ds-titlebar v10-room" data-room={room} data-up={up}>
    <h1>{info.name}</h1>
    <HelpButton topic={info.help} className="ds-info ds-press v10-room-help" />
  </div>;
}

/** The Town button's icon (the GO bar's Town): a stand-in sticker until doc 59's art lands (listed in the art request). */
export const TOWN_TAB_ICON = v05File('tiles', 'basement-start');

// Package D §10: Company HQ is the calm desk (src/v04/ui/hq/HqDesk.tsx); the directory list and the quick row are retired.

/**
 * Every screen and panel, A to Z, with its address; a department still closed says when it opens. K1 (the lead's ruling,
 * 2026-12-27): above it, "New", every department opened and not yet read (engine/unlockQueue.ts sends all but one memo's
 * worth here), each with a Show me link and File, readable any time (the Notice Board's Memos list the same).
 */
export function EverythingIndex({ company, onGo, onShow, onFile }: { company: CompanyState; onGo: (t: NavTarget) => void; onShow?: (where: FeatureWhere, id: FeatureId) => void; onFile?: (id: FeatureId) => void }) {
  const unread = onShow ? pendingAnnouncements(company) : [];
  return <div className="v10-index">
    {unread.length > 0 && <section className="v10-new" data-new={unread.length} aria-labelledby="v10-new-h">
      <h3 id="v10-new-h">New <span className="v10-new-n">{unread.length}</span></h3>
      <ul>{unread.map(id => { const f = featureUnlock(id); return <li key={id} className="v10-new-row" data-new-unlock={id}>
        <span><b>{f.name}</b><small>{f.line}</small></span>
        <button type="button" className="v10-new-show ds-press" onClick={() => onShow!(f.where, id)} aria-label={`Show me ${f.name}`}>Show me</button>
        {onFile && <button type="button" className="v10-new-file ds-press" onClick={() => onFile(id)} aria-label={`File the ${f.name} memo`}>File</button>}
      </li>; })}</ul>
    </section>}
    <p className="v4-muted small">Everything in the company and where to find it. Tap one to go there.</p>
    <ul>{everythingShown().map(e => {
      const open = !e.feature || isUnlocked(company, e.feature);
      return <li key={e.name}>{open
        ? <button type="button" className="v10-index-row ds-press" onClick={() => onGo(e.target)}><b>{e.name}</b><small>{e.where}</small><span aria-hidden="true">›</span></button>
        : <div className="v10-index-row locked" data-locked={e.feature}><b>{e.name}</b><small>{featureUnlock(e.feature!).name} · {opensAtLabel(e.feature!)}</small></div>}</li>;
    })}</ul>
  </div>;
}
