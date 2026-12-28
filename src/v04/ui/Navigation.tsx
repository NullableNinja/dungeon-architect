// The shell's navigation (docs/42_NAVIGATION.md, rebuilt on Package D's shell, prototype 02): the title bar on drill-ins
// ("where am I"), Back and Escape on a room, and the Town icon the GO bar uses (the "Everything, A to Z" index is help/AtoZ.tsx, a chunk). The
// bar itself is shell/GoBar.tsx (‹ Back · GO · Town). Presentation only. K1 (lead, 2026-12-27): the five-slot tab bar,
// its Defend tab and the docks above it are gone with the `goBar` switch; GO carries the one next task.
import { v05File } from './artFiles';
import { HelpButton } from './help/Help';
import { useBack } from './nav';
import { isTabRoot, ROOM, type Room } from './rooms';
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

