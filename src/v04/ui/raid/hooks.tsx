// S2 (docs/78 §1.2): hook points the raid and battle chrome leave for other streams, so they never edit RaidView.
//
// 1. Coach marks (E6, the Dungeon 1 walkthrough): every control a beat may point at carries `data-coach="<id>"` with
//    an id from RAID_COACH. The ids are stable; the elements behind them may change. Query with `coachTarget(id)`.
// 2. Hidden controls (E6, "hidden tabs"): `setRaidChromeHidden(fn)` decides, per company, whether the dock's
//    Autopilot and Speed chips show (the intro's B1 beat hides both, B6 reveals Auto), whether Auto is marked new, and
//    whether the first-raid card is the one-line party card (doc 74 §8). Default: everything shows, full card.
// 3. Board overlays (E3, live events): `registerRaidOverlay(id, Overlay)` draws a component over the raid board, inside
//    the board's box and above the diorama. The slot ignores taps (pointer-events: none); an overlay opts back in on
//    its own elements. The diorama under it is never changed (docs/78 §3.6).
import { useSyncExternalStore, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import type { RaidState } from '../../engine/raid';

export const RAID_COACH = {
  back: 'raid.back',
  title: 'raid.title',
  menu: 'raid.menu',
  party: 'raid.party',
  alarm: 'raid.alarm',
  odds: 'raid.odds',
  legend: 'raid.legend',
  board: 'raid.board',
  fork: 'raid.fork',
  cards: 'raid.cards',
  trap: 'raid.trap',
  bossRoom: 'raid.boss-room',
  caption: 'raid.caption',
  roll: 'raid.roll',
  autopilot: 'raid.autopilot',
  speed: 'raid.speed',
  firstCard: 'raid.first-card',
  openDoors: 'raid.open-doors',
  battleStake: 'battle.stake',
  battleTeams: 'battle.teams',
  battleSpeed: 'battle.speed',
  battleSkip: 'battle.skip',
} as const;
export type RaidCoachId = (typeof RAID_COACH)[keyof typeof RAID_COACH];

/** The element a coach mark points at, or null while it is not on screen. */
export const coachTarget = (id: RaidCoachId, root: ParentNode = document): HTMLElement | null => root.querySelector<HTMLElement>(`[data-coach="${id}"]`);

export interface RaidChromeHidden {
  autopilot?: boolean; speed?: boolean;
  /** E6: Auto has just opened (b6): the Autopilot chip says "New · Auto" */ autoNew?: boolean;
  /** E6 (doc 74 §8): in the walkthrough the Incident Report gives way to a one-line party card */ partyLine?: boolean;
}
let hiddenRule: (c: CompanyState) => RaidChromeHidden = () => ({});
/** E6: replace the rule that hides the dock's chips (pass null to restore the default: everything shows). */
export function setRaidChromeHidden(rule: ((c: CompanyState) => RaidChromeHidden) | null): void { hiddenRule = rule ?? (() => ({})); }
export const raidChromeHidden = (c: CompanyState): RaidChromeHidden => { try { return hiddenRule(c) ?? {}; } catch { return {}; } };

export type RaidOverlay = (props: { company: CompanyState; raid: RaidState }) => ReactNode;
const overlays = new Map<string, RaidOverlay>();
let version = 0;
const listeners = new Set<() => void>();
const changed = () => { version++; for (const l of listeners) l(); };
/** E3: draw `Overlay` over the raid board. Returns the unregister function. The same id replaces the earlier one. */
export function registerRaidOverlay(id: string, Overlay: RaidOverlay): () => void {
  overlays.set(id, Overlay); changed();
  return () => { if (overlays.get(id) === Overlay) { overlays.delete(id); changed(); } };
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const snapshot = () => version;

/** The slot over the board (rendered by RaidView inside the board's box). Empty, it renders nothing. */
export function RaidOverlaySlot({ company }: { company: CompanyState }) {
  useSyncExternalStore(subscribe, snapshot, snapshot);
  const r = company.raid;
  if (!r || overlays.size === 0) return null;
  return <div className="s2-board-slot" data-raid-overlay-slot>
    {[...overlays].map(([id, Overlay]) => <div key={id} className="s2-board-overlay" data-raid-overlay={id}><Overlay company={company} raid={r} /></div>)}
  </div>;
}
