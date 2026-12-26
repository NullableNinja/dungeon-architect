/**
 * E2 · a board's standard kit (its own small module so the save repair, which loads with the game, doesn't pull in
 * the builder and the Remodel engine).
 */
import { newDungeon, type DungeonState } from '../dungeon';
import { ensureFranchise, validateLayout } from '../franchise';
import { boardDef, generatorDungeonFor, layoutDef, type BoardId, type LayoutId } from './catalogue';
import { themeOfKit } from './state';

const fail = (message: string): never => { throw new Error(message); };

/** A board's standard kit at a layout's size: the campaign generator's tile bag for that size, laid on the shape. */
export function standardBoard(seed: string, boardId: BoardId, layoutId: LayoutId, tier: number): DungeonState {
  const b = boardDef(boardId) ?? fail('Unknown board.');
  const l = layoutDef(layoutId) ?? fail('Unknown layout.');
  // The campaign never re-fits a ring or loop bag to the fire code, so draw again (deterministically) until it passes.
  let d = newDungeon(`${seed}:endless:${boardId}`, generatorDungeonFor(l.size), 0, b!.shape);
  for (let k = 1; k < 64 && validateLayout(d).length; k++) d = newDungeon(`${seed}:endless:${boardId}:${k}`, generatorDungeonFor(l.size), 0, b!.shape);
  // The Remodel record from the start: the standard plan is this kit (and the shim's Remodel gate reads it as used).
  return ensureFranchise({ ...d, n: Math.max(1, tier), theme: themeOfKit(b!.kit), lastClaim: 0 });
}
