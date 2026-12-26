// S3 (doc 78): the Crew rooms' cap read-outs, from E8's engine/caps.ts (behind the `caps` switch: null, open and not
// frozen while it is off). One import point for crew/model.ts, crew/MonsterFile.tsx, RosterUi.tsx and TavernScreen.tsx,
// so tests can stand in for it (tests/s3-crew-caps.test.tsx). Mergers read the grade cap through E8's
// `promotionTarget(rarity, c)` (crew/model.ts `mergeUp`, RosterUi.tsx PromotePanel).
export { crewGradeOpen, monsterFrozen, whyCapped, type CapKind } from '../../engine/caps';
