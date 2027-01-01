/** Defense on the roster (M5): the crew is the roster's monsters; a settled shift pays the one wallet and the crew's XP. */
import { crewMaxHp } from '../../shift/combat';
import type { CrewMember, ShiftState } from '../../shift/engine/types';
import { deposit, grantXp } from '../engine/roster';
import { statModsOf } from '../api';
import type { RosterState } from '../engine/types';

/** The crew for prep: the given monster ids (default: the first three), commander first, at their roster levels. */
export function crewFromRoster(r: RosterState, ids = r.monsters.slice(0, 3).map(m => m.id)): Omit<CrewMember, 'hp' | 'energy'>[] {
  return ids.flatMap(id => { const m = r.monsters.find(x => x.id === id); return m ? [{ id: m.id, kind: m.kind, level: m.level, maxHp: crewMaxHp(m.kind, m.level, statModsOf(r, m.id)) }] : []; });
}
/** Bank a finished shift once: Gold and ore into the wallet, XP to each crew member (by kind, the shift's ledger), no XP
 *  from content more than five levels below (L-06; the shift's invasion level is lap + threat). */
export function settleShift(r: RosterState, s: ShiftState): RosterState {
  if (s.phase.t !== 'report' || r.settled.includes(`defense:${s.shiftId}`)) return r;
  let out = deposit(r, { source: 'defense', id: s.shiftId, gold: s.earned.gold, materials: s.earned.ore ? { ore: s.earned.ore } : {} });
  const content = s.lap + 1 + (s.threat ?? 0);
  for (const c of s.crew) if (!c.temp && out.monsters.some(m => m.id === c.id)) out = grantXp(out, c.id, s.earned.xp[c.kind] ?? 0, content);
  return out;
}
