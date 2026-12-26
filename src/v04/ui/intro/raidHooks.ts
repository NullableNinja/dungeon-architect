// v1.0 E6: register the walkthrough's rule with S2's raid chrome hook (src/v04/ui/raid/hooks.tsx, claude/v1-s2). The
// hook file reaches this branch only when S2's work is merged, so it is looked up with an eager glob: before the merge
// the glob is empty and this does nothing; after it, the rule is registered once at load. S2's default (everything
// shown, the full Incident Report card) is what any company outside the walkthrough gets, because every field below
// is false for it.
import type { CompanyState } from '../../engine/company';
import { introActive, introBeat } from '../../engine/intro';
import { introRaidChrome } from './api';

type RaidChromeRule = (c: CompanyState) => Record<string, boolean>;
type RaidHooks = { setRaidChromeHidden?: (rule: RaidChromeRule | null) => void };

/** The fields S2 reads: hide Autopilot / Speed, "New · Auto" at raid 3 (b6), the one-line party card in Dungeon 1. */
export const introRaidRule: RaidChromeRule = c => ({ ...introRaidChrome(c), autoNew: introActive(c) && introBeat(c) === 'b6', partyLine: introActive(c) });

const found = import.meta.glob('../raid/hooks.tsx', { eager: true }) as Record<string, RaidHooks>;
/** Whether S2's hook was found and the rule registered (tests). */
export const raidHookRegistered = (() => {
  const hooks = Object.values(found)[0];
  if (!hooks?.setRaidChromeHidden) return false;
  hooks.setRaidChromeHidden(introRaidRule);
  return true;
})();
