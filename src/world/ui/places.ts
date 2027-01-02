/**
 * S7, M6 groundwork (docs/99 §M6; DA-055, DA-056): the world is the navigation. Each place on the map is one mode, and
 * shows what is true there right now: a shift in progress, a party away, the district's revenue. Nothing here ranks the
 * places, recommends one or counts down to one (DA-055: no universal GO, no recommended activity, no forced rotation).
 *
 * This file is the typed contract: the places' states (`PlaceState`), a stub to build and test against (`stubPlaces`),
 * and `readPlaces`, which reads each mode's own save without changing it. Names are roles, not canon.
 */
import { loadShift, type KV } from '../../shift/ui/store';
import { BOARDS } from '../../shift/engine/boards';
import { loadTrip } from '../../shift/ui/expedition/store';
import { peekEnterprise } from '../../shift/ui/enterprise/store';
import { revenue } from '../../enterprise/ui';
import { GUILD_KEY, readGuild } from '../../guild/engine/save';
import { ROSTER_KEY, readRoster } from '../../roster/engine/save';

/** The modes a place opens. `roster` is M5's Blacksmith and training (H1's src/roster). */
export type WorldMode = 'defense' | 'expedition' | 'enterprise' | 'guild' | 'roster';
export type PlaceId = 'gate' | 'road' | 'district' | 'guild' | 'forge';

/**
 * What a place shows. `busy`: a run is in progress there (its windows are lit). `flag`: a plain fact the player may
 * ignore ("Party back"), never advice. `line` is always present, so every place reads the same way.
 */
export interface PlaceState {
  id: PlaceId;
  mode: WorldMode;
  /** A role, not a canon name ("The Gate", "Guild Hall"). */
  name: string;
  line: string;
  busy: boolean;
  flag?: string;
  /** Not unlocked yet: the plain condition, shown instead of the line ("Opens after your first Defense clear"). A locked
   *  place draws its facade closed and opens nothing. From H1's world engine once it lands; never a nudge to go there. */
  locked?: string;
}

/** Each place's side of the road (the map alternates, so the road winds) and the production Town art it uses. */
export interface PlaceMeta { id: PlaceId; mode: WorldMode; name: string; side: 'left' | 'right'; art: string; prop?: string; idle: string }

/** Reading order is map order, top to bottom: the hall on the hill, the district, the forge, the road head, the gate. */
export const PLACES: readonly PlaceMeta[] = [
  { id: 'guild', mode: 'guild', name: 'Guild Hall', side: 'left', art: 'tavern', idle: 'Party at the hall' },
  { id: 'district', mode: 'enterprise', name: 'The District', side: 'right', art: 'headoffice', idle: 'Empty lots' },
  { id: 'forge', mode: 'roster', name: 'Blacksmith', side: 'left', art: 'forge', idle: 'Roster and gear' },
  { id: 'road', mode: 'expedition', name: 'The Road', side: 'right', art: 'signpost-a', prop: 'cart', idle: 'No one on the road' },
  { id: 'gate', mode: 'defense', name: 'The Gate', side: 'left', art: 'elevator', idle: 'Crew at rest' },
];
export const placeMeta = (id: PlaceId): PlaceMeta => PLACES.find(p => p.id === id)!;

const base = (id: PlaceId): PlaceState => { const m = placeMeta(id); return { id, mode: m.mode, name: m.name, line: m.idle, busy: false }; };

/** Stand-in states for building and tests: `busy` gives every place a run in progress (and the Guild its flag);
 *  `early` is a new save's town, with the Guild and the Blacksmith still locked. */
export function stubPlaces(kind: 'idle' | 'busy' | 'early' = 'busy'): PlaceState[] {
  if (kind === 'idle') return PLACES.map(p => base(p.id));
  if (kind === 'early') {
    const early: Partial<Record<PlaceId, Partial<PlaceState>>> = {
      guild: { locked: 'Opens after your first Expedition' },
      forge: { locked: 'Opens after your first Defense clear' },
      gate: { line: 'Shift in progress · lap 1 of 5', busy: true },
    };
    return PLACES.map(p => ({ ...base(p.id), ...early[p.id] }));
  }
  const busy: Record<PlaceId, Partial<PlaceState>> = {
    guild: { line: 'Party back from the grotto', flag: 'Party back' },
    district: { line: 'Revenue 3.2B · 4 businesses open', busy: true },
    forge: { line: '6 heroes · 5 monsters' },
    road: { line: 'Trip in progress · day 12 of 30', busy: true },
    gate: { line: 'Shift in progress · lap 3 of 5', busy: true },
  };
  return PLACES.map(p => ({ ...base(p.id), ...busy[p.id] }));
}

/** Each mode's save, read as it is (a corrupt or missing save reads as the place's idle line). Never writes. */
export function readPlaces(kv: KV): PlaceState[] {
  const out: Record<PlaceId, PlaceState> = { gate: base('gate'), road: base('road'), district: base('district'), guild: base('guild'), forge: base('forge') };
  const shift = safe(() => loadShift(kv));
  if (shift && shift.phase.t !== 'report') out.gate = { ...out.gate, busy: true, line: shiftLine(shift.lap, BOARDS[shift.boardId]?.laps ?? 5) };
  const trip = safe(() => loadTrip(kv));
  if (trip && trip.phase.t !== 'report') out.road = { ...out.road, busy: true, line: `Trip in progress · day ${Math.max(1, trip.day)} of ${trip.days}` };
  const company = safe(() => peekEnterprise(kv));
  if (company) {
    const open = Object.values(company.econ.ops).filter(o => o.level > 0).length;
    out.district = { ...out.district, busy: open > 0, line: `Revenue ${revenue(company.econ.cash)} · ${open} business${open === 1 ? '' : 'es'} open` };
  }
  const guild = safe(() => readGuild(kv.getItem(GUILD_KEY)).state);
  if (guild?.sortie) out.guild = { ...out.guild, busy: true, line: `Party away · floor ${guild.sortie.floor}` };
  else if (guild?.lastReport) out.guild = { ...out.guild, line: 'Party home', flag: 'Party back' };
  const roster = safe(() => readRoster(kv.getItem(ROSTER_KEY)).state);
  if (roster) out.forge = { ...out.forge, line: `${roster.heroes.length} hero${roster.heroes.length === 1 ? '' : 'es'} · ${roster.monsters.length} monster${roster.monsters.length === 1 ? '' : 's'}` };
  return PLACES.map(p => out[p.id]);
}

const shiftLine = (lap: number, laps: number) => `Shift in progress · lap ${Math.min(lap + 1, laps)} of ${laps}`;

function safe<T>(f: () => T): T | null { try { return f() ?? null; } catch { return null; } }
