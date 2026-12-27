// S2, the lead (Tommy: "The battle should be a separate speed from the board play… 1× speed is daunting"): the board and
// the fights have their own speeds. Settings keep `speed` (the board: dice, movement, board events) and `battleSpeed`
// (room fights, mini-boss, boss, champion). Tiny on purpose: the settings reader in the entry imports it.
/** Fights have every speed from the start; E6's walkthrough lock is the board's only (its battles run at 2×). */
export const BATTLE_SPEEDS: readonly number[] = [1, 2, 4];
/** A battle speed from the old single speed (the settings migration, and the default): the board's, never under 2×. */
export const defaultBattleSpeed = (oldSpeed: number | undefined) => Math.max(2, oldSpeed ?? 1);
