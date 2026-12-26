/**
 * Economy v2, option C (docs/70; doc 78 E1b). A leaf module (its only import is the leaf features.ts) so data05,
 * branchRules, economy and treasury can read it without a cycle.
 *
 * `ECON_V2.enabled` reads `featureOn('econV2')` AND the active save's `econ: 2` flag (see `useSaveEcon`; off in the
 * shipped game, on in Tommy's preview for companies started there). A test or the simulator may set it (`ECON_V2.enabled = true`, or `Object.assign`), which overrides the switch until set again.
 * Off, every formula is today's exactly.
 *
 * On (option 2, E1b 2026-12-26): each dungeon's gold prices and gold income are today's Dungeon 1 values ×
 * `magStep(n)` = 10^(decades(n) − decades(1)): ×100 D1→D2, ×100 D2→D3, ×1,000 a dungeon to D13, ×10 after (the lead's
 * decision). Price and income move together, so a dungeon's combat pacing stays today's, while the money in each new
 * dungeon is in a new magnitude and the old dungeons become cheap ("smoked"). Room and trap levels past `par` climb
 * `wallGrowth` more a level: the soft wall. Levelling never stops and shows no message.
 */
import { featureOn } from './features';

let enabledOverride: boolean | null = null;
/**
 * Lead ruling 2026-12-26: economy v2 is for new companies only (and from an Investor Buyout on). The price and pay
 * functions are state-free, so the active save's flag is held here: `useSaveEcon` is called wherever the game's company
 * is created, loaded or sold (newCompany, decodeSave, investorBuyout). Absent or 1 = today's economy, exactly.
 */
let saveEcon: 1 | 2 = 1;
/** Make `c`'s economy the one in force (`c.econ === 2` → v2 when the switch is on). Returns `c`. */
export function useSaveEcon<T extends { econ?: number } | null | undefined>(c: T): T { saveEcon = c?.econ === 2 ? 2 : 1; return c; }
/** The economy the active save is on. */
export const activeSaveEcon = () => saveEcon;
/** The switch alone (newCompany and the sale read it to stamp the flag). */
export const econV2Switch = () => featureOn('econV2');
/** The save flag a new company, or a company at an Investor Buyout, should carry: `{ econ: 2 }` when the switch is on. */
export const econStamp = (): { econ?: 2 } => (econV2Switch() ? { econ: 2 } : {});
/** Save repair (I2 registers it in saveGuard): `econ` is 2 or absent; anything else is dropped (today's economy). */
export function econRepair<T extends { econ?: unknown }>(c: T): T {
  if (c.econ === undefined || c.econ === 2) return c;
  const { econ: _drop, ...rest } = c; return rest as T;
}
export const ECON_V2 = {
  get enabled(): boolean { return enabledOverride ?? (featureOn('econV2') && saveEcon === 2); },
  set enabled(on: boolean) { enabledOverride = on; },
  /** The last dungeon on today's growth. */
  lateFrom: 4,
  /** Raid pot, tickets and the Supply Crate: × this a dungeon past `lateFrom`. */
  potLateGrowth: 1.42,
  /** Branch Offices base takings (and so their prices): × this a dungeon past `lateFrom`. */
  branchLateGrowth: 1.42,
  /**
   * E1b option C (doc 78 E1b; Tommy 2026-12-26): one level curve for rank, traps, crew, gear, branches and Remodel,
   * read by engine/progression.ts. PLACEHOLDERS until the economy designer's option C numbers land; read only when
   * `enabled`. A level-L price in home dungeon n is 10^decades(n) × weight × levelGrowth^(min(L, par) − 1) ×
   * wallGrowth^(max(0, L − par)): the dungeon's magnitude, the gentle climb to the soft wall, then a steep climb
   * that never stops (no cap, no message).
   */
  curve: {
    /**
     * Option D price decades (doc 70 §3.6.1; lead decision 2026-12-26): D1 150 (log10 150), ×100 to D2 and D3, ×1,000 a
     * dungeon to D13 (1.5e36), ×10 a dungeon to D200, then +0.05 decades a dungeon (D1000 ≈ 1e263): finite forever.
     */
    decades: [Math.log10(150), Math.log10(150) + 2, Math.log10(150) + 4] as number[],
    /** Decades a dungeon after the table, up to `cycleEnd` (the first cycle): ×1,000. */
    cycleStep: 3,
    cycleEnd: 13,
    /** The taper: decades a dungeon past `cycleEnd`, up to `taperEnd`: ×10. */
    taperStep: 1,
    taperEnd: 200,
    /** The tail: decades a dungeon past `taperEnd`. */
    tailStep: 0.05,
    /** Hard ceiling on decades, so every price stays finite (FINITE_MAX is 1e300). */
    maxDecades: 280,
    /**
     * The last rank on 2r − 3; ranks after it train at Dungeon r + (rankLateFrom − 3), one dungeon a rank (see
     * rankDungeon). 7 (lead ruling on Q2's rank catch-up): rank 8 at D12, 9 at D13. Promoting 8 → 9 means training levels
     * 71–80, whose ×1.1^78 on top of D13's magnitude outran D15's pay (rank 9 reached 2.2–3.6 h after its cap rose).
     */
    rankLateFrom: 7,
    /**
     * One seamless rate a level (no kink past the wall: Tommy rejected any seam). Option D's ×1.10, raised to ×1.13 on
     * Q2's board guard (tile share within ±5 points of v2 off: ×1.10 +5.6, ×1.13 +4.1).
     */
    levelGrowth: 1.13,
    /** Past-wall growth on top of `levelGrowth`: 1 = none (option D). */
    wallGrowth: 1,
    /** The soft wall (doc 70 §3.6.2): the first level costing more than `wallHours` of `raidsPerHour` raid-1 wins an hour. */
    raidsPerHour: 10,
    /** Lead ruling 2026-12-26 (Q2: the 1 h wall was never reached in play): about 20 minutes of current income. */
    wallHours: 1 / 3,
    /** D1 to `earlyWallUntil` clear in under an hour, so their wall is `earlyWallHours` (5 min; Q2 G2: at 20 min D2, D3 and D5 often never showed it). */
    earlyWallHours: 1 / 12,
    earlyWallUntil: 5,
    /** The wall level where a track has no gold price (crew levels, Remodel): option D's level 40. */
    par: 40,
    /** "Near the wall" from this share of the wall level. */
    nearAt: 0.8,
    weight: { rank: 1, trap: 1, crew: 1.5, gear: 1.2, branch: 2, remodel: 3 } as Record<string, number>,
    /** Ready (doc 70 §3.6.6): a full-raid scratch read of the next dungeon (`boardScore`, 16 raids) wins at least this share. */
    readyRead: 0.6,
    goldTimes: 10,
    /** Crew hires and Merger fees on the ladder (`ladderFactor`). */
    sinksOnLadder: true,
  },
  /** Option D hero step past D4 (B2's): attack/magic and HP a dungeon. Armour keeps today's. */
  /**
   * Heroes. `early`: an extra multiplier on D1, D2, D3, D4's heroes only (it does not carry into later dungeons): Q2
   * measured v2's on-ramp twice as fast as today's (D2 clear 0.96 h against a 1.2 h floor). `late*`: the step past the
   * escalation cap (option D's B2 ×1.5 / ×1.53, trimmed to ×1.53 / ×1.56).
   */
  // Lead ruling 2026-12-26: trim the smoke so the combined run (econV2 + currencyMerge) reads roaming ≤ 90%. 8 seeds,
  // 8–12 h pooled: v2 alone ×1.50 89.8% → ×1.53 82.6%. With E8's away floor (claude/v1-e8 b05570ea), which also pays
  // while active, ×1.53 read 90.7%; ×1.56 reads 86.1% (dedicated 84.4%), never-seller 30–40 h 52.0%, seller 60.9%.
  // Ship gate #2 (both switches on): the never-seller wall at 30–40 h read 44.3% against its 45% floor at ×1.56; lead
  // ruling: back to ×1.53.
  hero: { early: [1, 1.35, 1.3, 1.15] as number[], lateDungeonPower: 1.53, lateHpPower: 1.56 },
  /** Option D partners (doc 70 §3.4): offer ⌊(D − 3)^2.2⌋, +3% each; sell when the sale at least doubles the bonus. */
  partners: { base: 3, power: 2.2, sharePct: 3, unlockDungeon: 5 },
};
/** Tests: drop a set override, so `enabled` reads the feature switch again. */
export function resetEconV2Override(): void { enabledOverride = null; }

/** Price decades of dungeon n: the table, then the first cycle's ×1,000 steps, then the ×10 taper; capped (finite). */
export function decades(n: number): number {
  const c = ECON_V2.curve, k = Math.max(1, Number.isFinite(n) ? Math.floor(n) : 1), table = c.decades, last = table.length;
  if (k <= last) return table[k - 1]!;
  const span = (from: number, to: number) => Math.max(0, Math.min(k, to) - from); // dungeons in (from, to] up to k
  return Math.min(c.maxDecades, table[last - 1]! + c.cycleStep * span(last, c.cycleEnd) + c.taperStep * span(Math.max(last, c.cycleEnd), c.taperEnd) + c.tailStep * Math.max(0, k - Math.max(last, c.cycleEnd, c.taperEnd)));
}
/** Dungeon n's magnitude step over Dungeon 1 (×1 at D1): 10^(decades(n) − decades(1)); fractional n interpolates. */
export const magStep = (n: number) => {
  const x = Math.max(1, Number.isFinite(n) ? n : 1), k = Math.floor(x), f = x - k;
  return 10 ** (decades(k) + f * (decades(k + 1) - decades(k)) - decades(1));
};
/**
 * The dungeon whose magnitude prices rank r's training (doc 70 §3.6, the inverse of the rank cap 1 + ⌈n/2⌉): rank r at
 * Dr up to rank 3 (today's early game earns rank 2 in D2; Q2 measured rank 3 at 0.75 h on "rank 2 at D1"), then 2r − 3
 * (rank 4 → D5, 7 → D11). Both rules give D3 at rank 3, so there is no jump. Past `curve.rankLateFrom` (7), one
 * dungeon a rank, r + 4 (rank 8 → D12, 9 → D13, 12 → D16): lead ruling 2026-12-26 on Q2's rank catch-up (1–2 h);
 * past D13 a dungeon is ×10, so 2r − 3 there made every rank ×100.
 */
export const rankDungeon = (rank: number) => { const r = Math.max(1, Math.floor(Number.isFinite(rank) ? rank : 1)); const k = ECON_V2.curve.rankLateFrom; return r <= 3 ? r : r <= k ? 2 * r - 3 : r + k - 3; };
/** The dungeon whose level cap (doc 70 §3.6.5: +15 a dungeon to 90, then +10; E8 owns the cap) first admits item level L: gear of level L is priced at that dungeon's magnitude. */
export const dungeonForLevel = (level: number) => { const L = Math.max(1, Math.floor(Number.isFinite(level) ? level : 1)); return L <= 90 ? Math.ceil(L / 15) : 6 + Math.ceil((L - 90) / 10); };
/**
 * Doc 70 §3.6.3, every sink on the ladder: a price that today does not grow by dungeon (crew hires, Merger fees) is
 * multiplied by this, so its share of income stays today's: magStep(n) ÷ today's raid-gold step 1.42^(n − 1). ×1 off.
 */
export const ladderFactor = (n: number) => (ECON_V2.enabled && ECON_V2.curve.sinksOnLadder ? magStep(n) / 1.42 ** (Math.max(1, n) - 1) : 1);
/** A dungeon step: today's `growth`^(n − 1) while off, `magStep(n)` when on. */
export const dungeonStep = (n: number, growth: number) => (ECON_V2.enabled ? magStep(n) : growth ** (Math.max(1, n) - 1));
/** The soft wall on a level price: ×1 off, and ×`wallGrowth` a level past `par` when on. */
export const wallMult = (level: number) => (ECON_V2.enabled ? ECON_V2.curve.wallGrowth ** Math.max(0, Math.floor(level) - ECON_V2.curve.par) : 1);
/** Dungeon n's step over Dungeon 1 for a curve that grows `early` a dungeon today; `magStep(n)` when enabled. */
export function tierStep(n: number, early: number, _late?: number): number {
  return ECON_V2.enabled ? magStep(n) : early ** (n - 1);
}
