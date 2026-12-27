/**
 * S5, building levels (docs/92): the Tavern's ladder gate. The code lives in engine/rivalLadderFarm.ts (a leaf every caller
 * already shares) so it builds no chunk of its own; this module re-exports it for callers that ask by name.
 */
export { LADDER_PER_CLASS, classOfLevel, tavernLevelFor, ladderOpenClasses, ladderLevelOpen, ladderGateLine } from './rivalLadderFarm';
