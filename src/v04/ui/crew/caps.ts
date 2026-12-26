// S3 (doc 78): the Crew rooms' cap read-outs, from E8's engine/caps.ts (behind the `caps` switch: null, open and not
// frozen while it is off). One import point for crew/model.ts, crew/MonsterFile.tsx, RosterUi.tsx and TavernScreen.tsx,
// so tests can stand in for it (tests/s3-crew-caps.test.tsx). With E8's roster.ts, `promotionTarget(rarity, c)` folds
// the grade cap in; crew/model.ts `mergeUp` and RosterUi.tsx PromotePanel then take `, c` in place of crewGradeOpen.
export { crewGradeOpen, monsterFrozen, whyCapped, type CapKind } from '../../engine/caps';
