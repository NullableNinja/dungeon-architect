/** The Guild on the roster (M5): adventurers are roster heroes; a return pays the one wallet (L-05) and the party's XP. */
import { CLASSES } from '../../v04/engine/data';
import type { ClassId } from '../../v04/engine/types';
import { ENDLESS, GROTTO } from '../../guild/engine/content';
import type { Adventurer, GuildState, Plan, Role } from '../../guild/engine/types';
import { deposit, grantXp } from '../engine/roster';
import type { RosterState } from '../engine/types';

const roleOf = (classId: string): Role => (CLASSES[classId as ClassId]?.role as Role | undefined) ?? 'bruiser';
/** The Guild's roster view of the heroes (plans are the Guild's own; default Balanced). */
export const adventurersFromRoster = (r: RosterState, plans: Record<string, Plan> = {}): Adventurer[] =>
  r.heroes.map(h => ({ id: h.id, classId: h.classId, role: roleOf(h.classId), level: h.level, xp: h.xp, plan: plans[h.id] ?? { preset: 'balanced' } }));

/** Bank the Guild's last return once: Gold and materials into the wallet; XP to each party member (L-06 floor). */
export function settleGuild(r: RosterState, g: GuildState): RosterState {
  const rep = g.lastReport, id = `sortie-${g.sorties}`;
  if (!rep || r.settled.includes(`guild:${id}`)) return r;
  let out = deposit(r, { source: 'guild', id, gold: rep.loot.gold, materials: rep.loot.materials });
  const deepest = Math.max(1, rep.deepest);
  const content = rep.route.kind === 'endless' ? ENDLESS.level(deepest) : GROTTO.base + Math.floor(deepest * GROTTO.perFloor);
  for (const id2 of g.party) out = grantXp(out, id2, rep.xp, content);
  return out;
}
