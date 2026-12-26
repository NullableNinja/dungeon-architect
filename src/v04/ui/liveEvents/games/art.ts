/**
 * Stand-in art for the rotation mini-games, from the shipped papercraft set (doc 72 §11 lists the new pieces; when
 * A1 wires them, only this table changes). No emoji (LANGUAGE §6 "noise").
 */
import { v05File } from '../../artFiles';
import type { PartySpace } from '../../../engine/liveEvents/events/partyFloor';
import type { Reel } from '../../../engine/liveEvents/events/vending';
import type { PrizeTier } from '../../../engine/liveEvents/events/contract';

const f = (path: string) => { const [g, id] = path.split('/') as [string, string]; return v05File(g, id); };
export const SPACE_ART: Readonly<Record<PartySpace, string | undefined>> = {
  speech: f('ui/stamp-approved'), hat: f('v1/incident_mandatory_fun'), gift: f('ui/chest-supply_closed'), booth: f('ui/stat-card'),
  talk: f('ui/emblem-red_tape'), santa: f('town/boardroom-envelope-1'), conga: f('v1/incident_team_building'), karaoke: f('ui/ui-speed'),
};
/** Expense Reports' receipts, one per tier. */
export const RECEIPT_ART: Readonly<Record<PrizeTier, string | undefined>> = {
  small: f('v1/incident_coffee_break'), medium: f('ui/stamp-approved'), large: f('ui/cert-dividend'), jackpot: f('ui/stamp-confidential'),
};
export const REEL_ART: Readonly<Record<Reel, string | undefined>> = {
  coffee: f('v1/incident_coffee_break'), paperclip: f('v1/clip_silver'), stapler: f('v1/clip_brass'), briefcase: f('ui/cert-dividend'),
};
export const ICON = {
  ticket: f('ui/ticket-overtime'), stub: f('ui/ticket-board_approval'), redTape: f('ui/emblem-red_tape'), gold: f('ui/ui-gold'),
  swag: f('town/boardroom-envelope-1'), envelope: f('town/boardroom-envelope-2'), auditor: f('v1/incident_audit'), breakRoom: f('v1/room_break_room'),
  wheel: f('ui/cert-dividend'), party: f('v1/incident_mandatory_fun'),
} as const;
