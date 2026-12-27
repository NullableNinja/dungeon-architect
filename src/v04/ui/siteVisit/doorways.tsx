// Competitor Analysis v2 (docs/58 §15 AV-1b, P11 hand-back): the walk's doorway layer. A door stands at each stop where
// the agent goes through one: an event room (Treasure, Shrine, Merchant, Mystery), the Bullseye's secret door, and the
// CEO's Corner Office. Pure and data-driven: which day kinds get a door and which manifest ids draw it live in
// standIns.ts (`doors`), so CA-2 to CA-5's doors draw by manifest id the day their batch lands, and until then a biome
// with no door art gets the CSS stand-in arch. Nothing here reads a random stream or changes a visit.
import { fixedKind, visitRival, type SiteVisitState } from '../../engine/siteVisit';
import { rivalOf } from '../../engine/siteVisitRivals';
import { STAND_INS } from './standIns';
import { DAY_W, ROOM_W, caUrl, roomUrl } from './visitArt';

export type DoorwayKind = 'event' | 'secret' | 'ceo';
export interface Doorway {
  day: number; kind: DoorwayKind;
  /** The door's left edge in the world strip (px): just past where the agent stands on that day. */
  x: number;
  biome: string;
  /** The manifest id drawn, and its file; both absent means the stand-in arch. */
  art?: string; url?: string;
}
/** The agent stands at 34 px (132 px wide) on screen; the door opens just past them, inside the day's 270 px. */
export const DOOR_X = 160, DOOR_W = 96;
type DoorView = Pick<SiteVisitState, 'day' | 'stage' | 'kinds' | 'forced' | 'secretDays' | 'chapter'> & { door?: unknown };

/** The door at day `d`'s stop, if one belongs there and the player knows it: days walked, today once rolled, fixed days ahead. */
export function doorKindAt(v: DoorView, d: number): DoorwayKind | null {
  if (v.secretDays?.includes(d) || (d === v.day && v.stage === 'door')) return 'secret';
  const rolled = d < v.day || (d === v.day && v.stage !== 'morning' && v.stage !== 'roll');
  const kind = rolled ? v.kinds[d - 1] ?? fixedKind(d) : fixedKind(d) ?? (v.forced?.day === d ? v.forced.kind : null);
  return (kind && STAND_INS.doors.days[kind]) || null;
}
/** The first of a kind's manifest ids whose art has landed for this biome and rival. */
export function doorArt(kind: DoorwayKind, biome: string, rival: string): { art: string; url: string } | null {
  for (const t of STAND_INS.doors.art[kind]) {
    const id = t.replace('{biome}', biome).replace('{rival}', rival);
    const url = caUrl(id);
    if (url) return { art: id, url };
  }
  return null;
}
/** Every door in the world strip between `from` and `to` (px), for the rooms on screen. */
export function doorwaysIn(v: DoorView, from: number, to: number): Doorway[] {
  const out: Doorway[] = [];
  const rival = rivalOf(v.chapter).id;
  for (let d = Math.max(1, Math.floor((from - DOOR_X - DOOR_W) / DAY_W) + 1); (d - 1) * DAY_W + DOOR_X < to; d++) {
    const kind = doorKindAt(v, d);
    if (!kind) continue;
    const x = (d - 1) * DAY_W + DOOR_X;
    const biome = roomUrl(Math.floor((x + DOOR_W / 2) / ROOM_W), v.chapter, visitRival(v)).biome;
    const a = doorArt(kind, biome, rival);
    out.push({ day: d, kind, x, biome, ...(a ?? {}) });
  }
  return out;
}
/** Today's door, if today's stop has one (the Bullseye's and the CEO's sheets show it: on the walk it stands under them). */
export const todayDoor = (v: DoorView): Doorway | undefined => doorwaysIn(v, (v.day - 1) * DAY_W, v.day * DAY_W).find(d => d.day === v.day);
/** The door as a small picture in a sheet's kicker row: the same art as the walk's, or the stand-in arch. */
export function DoorBadge({ v }: { v: DoorView }) {
  const d = todayDoor(v);
  if (!d) return null;
  // <i>, not <span>: the kicker styles its spans as the label pill.
  return <i className="sv-door sv-door-badge" data-doorway={d.kind} data-art={d.art ?? 'stand-in'} aria-hidden="true">
    {d.url ? <img src={d.url} alt="" draggable={false} /> : <i className="sv-door-arch" />}</i>;
}
