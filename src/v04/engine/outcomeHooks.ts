/**
 * Package A's two engine seams, so the shared files carry one call each:
 *  - `afterRaid`, the one call raid.ts makes when a raid ends (`finishRaid`): the Performance Stars (stars.ts) and the
 *    Petty Cash envelope (pettyCash.ts);
 *  - `repairPackageA`, the one call save.ts makes at the end of `repair`: the optional save fields of stars, Special
 *    Projects and Petty Cash, and the review perks mirrored onto the Headquarters dungeons.
 * Each step is pure and deterministic from the company and the raid.
 */
import type { CompanyState } from './company';
import type { RaidState } from './raid';
import { afterRaidStars, repairStars, starReach, syncPerks } from './stars';
import { afterRaidPettyCash, repairPettyCash } from './pettyCash';
import { repairProjects } from './projects';
import { bestiaryAfterRaid } from './bestiary/hooks'; // E4 (docs/75 §4): no-op without the bestiary slice

/** `c` is the settled company, `r` the finished raid and `before` the company finishRaid was given (par reads its crew). */
export function afterRaid(c: CompanyState, r: RaidState, before: CompanyState): CompanyState {
  return bestiaryAfterRaid(afterRaidPettyCash(afterRaidStars(c, r, before), r), r, before); // E4: posted, gold, seated wins, champions
}

export function repairPackageA(c: CompanyState): CompanyState {
  const { stars: rawStars, pettyCash: rawPetty, projects: rawProjects, ...rest } = c;
  const stars = repairStars(rawStars, starReach(rest as CompanyState)), pettyCash = repairPettyCash(rawPetty), projects = repairProjects(rawProjects);
  return syncPerks({ ...rest, ...(stars ? { stars } : {}), ...(pettyCash ? { pettyCash } : {}), ...(projects ? { projects } : {}) });
}
