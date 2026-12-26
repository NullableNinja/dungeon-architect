// S3 (doc 78): the Crew rooms' cap read-outs, built on E8's engine/caps.ts (claude/v1-e8 bac3009, behind the `caps`
// switch). Until that file reaches claude/v1-build, these stubs stand in with E8's exact names and shapes and what
// E8 returns while the switch is off (null, open, not frozen), as S5 did in hq/caps.ts. The swap is one line:
//   export { crewGradeOpen, monsterFrozen, whyCapped } from '../../engine/caps';
// With E8's roster.ts, `promotionTarget(rarity, c)` folds the grade cap in; the call sites that then take `, c` are
// crew/model.ts `mergeUp` (which replaces the crewGradeOpen test) and RosterUi.tsx PromotePanel's `up`.
import type { CompanyState } from '../../engine/company';
import type { MonsterInstance, MonsterRarity } from '../../engine/types';

export type CapKind = 'crewGrade' | 'tavernTier' | 'gearGrade' | 'monsterLevel' | 'gearLevel' | 'rank';

/** E8: one plain line on what the cap holds back and where it opens ("Rare crew open at Dungeon 5"); null while off. */
export const whyCapped = (_c: CompanyState, _kind: CapKind, _want?: string | number): string | null => null;
/** E8: this crew grade can be hired, merged up to or signed now (always while the caps are off). */
export const crewGradeOpen = (_c: CompanyState, _r: MonsterRarity): boolean => true;
/** E8: a monster over a cap on this save (kept, but frozen); false while off. */
export const monsterFrozen = (_c: CompanyState, _m: Pick<MonsterInstance, 'level' | 'renewals'>, _r: MonsterRarity): boolean => false;
