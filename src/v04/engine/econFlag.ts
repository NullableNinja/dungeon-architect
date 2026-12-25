/**
 * Package B "Lite + R6" crew economy (docs/proposals/pkg-B §9, B2 audit §6), behind one flag. A leaf module (no imports)
 * so the tuning tables can read it when they load. Turn it on or off at run time with `setEconLiteR6` (engine/econ.ts),
 * which also moves the two tuning values that live in tables (Exit Interviews, souls a downed hero).
 *
 * - R1 back-office hiring: once head count reaches the frontier dungeon's desks, a hire costs
 *   min(today's price, max(today's price at the frontier's desk count, 3% of the frontier's first-raid pot)) × rarity.
 *   (B2 proposed 5%: one seed's dedicated player starved 92 min, over the 90-min guard. 4% on the v0.11 boards; 3% on
 *   the v0.16 boards, where Exit Interviews had to drop to 30% and the dedicated player filled 82% of its desks at 8 h.)
 * - R2 severance referral: every Merger leaves one free-hire voucher (held up to the Exit Interview cap).
 * - R3 Exit Interviews: 30% a frontier win, hold 6 (was 25%, hold 3). (B2 proposed 50%. At 50% the early raids' board
 *   share fell under the WP-01 guard in tests/v08-board-bites; at 40%, on the v0.16 boards, smart forks beat random by
 *   only 1.4 points there (guard 6); 30% keeps both: share 0.36, +8.3 points.)
 * - R4 souls: 1.5 a downed hero (was 1).
 * - R6 supervisor staff bonus: +10% a posted monster, counted up to 6 (+60%); it had no cap. (B2 proposed +100%; at
 *   +100% the dedicated player won 74% of frontier raids at 8–12 h, over the doc 44 band of 55–70%; +70% on the v0.11
 *   boards; +60% on the v0.16 boards keeps the idle player within 1.5× of continuous play.)
 */
/** On by default since the 4-seed guard run passed (docs/44 §8, change 20261225-claude-crew-econ-004); off = the v0.11 economy. */
export const ECON = { liteR6: true };
/** The rule's numbers ("Lite + R6") next to the shipped ones, so a flip is one place. */
export const LITE_R6 = { backOfficePotPct: 3, mergerVouchers: 1, exitChance: 0.3, exitCap: 6, soulsPerHero: 1.5, staffBonusCap: 6 };
export const SHIPPED = { exitChance: 0.25, exitCap: 3, soulsPerHero: 1 } as const;
/** R6: staff that count toward the supervisor staff bonus. */
export const staffForBonus = (staff: number) => (ECON.liteR6 ? Math.min(staff, LITE_R6.staffBonusCap) : staff);
