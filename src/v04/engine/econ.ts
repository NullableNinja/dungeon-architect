import { ECON, LITE_R6, SHIPPED } from './econFlag';
import { RAID } from './data05';
import { EXIT_INTERVIEW } from './data07';

export { ECON, LITE_R6 } from './econFlag';
/**
 * Switch Package B "Lite + R6" on or off (docs/proposals/pkg-B §9). The price, voucher and income rules read
 * `ECON.liteR6` when they run; the Exit Interview odds and cap and the souls a downed hero are table values, set here.
 * Returns the previous setting so a test can restore it.
 */
export function setEconLiteR6(on: boolean): boolean {
  const was = ECON.liteR6;
  ECON.liteR6 = on;
  Object.assign(EXIT_INTERVIEW, on ? { chance: LITE_R6.exitChance, cap: LITE_R6.exitCap } : { chance: SHIPPED.exitChance, cap: SHIPPED.exitCap });
  RAID.soulsPerHero = on ? LITE_R6.soulsPerHero : SHIPPED.soulsPerHero;
  return was;
}
