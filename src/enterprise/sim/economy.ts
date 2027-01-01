/**
 * Q2 (M3, the lead 2027-01-01): the Dungeon Enterprise economy model, pure and deterministic, for H1 to build the engine
 * on. Design: PR #179 (codex/foldhaven-review-1228) DA-058 (exponential Enterprise growth), DA-059/DA-060 (investor
 * prestige restarts the businesses only), Revenue separate from adventure Gold with no exchange (DA-063). Reference
 * curve: the PoC engine (codex/poc-four-modes-1230 play/engine.js), retuned so the early game is slower (docs/99: "Level
 * 41 in ~30 s is far too fast early") and the first investor restart pays at 45–90 minutes of active play.
 *
 * Everything here is Enterprise Revenue. Nothing reads or writes Gold, combat or any other mode.
 */

/**
 * Enterprise Revenue. A plain number (a double) for now; the lead (2027-01-01) keeps doubles for M3, so every amount is
 * typed `Revenue` and every display goes through `formatRevenue`, and a big-number type can drop in later at one place.
 */
export type Revenue = number;

/** One business in the M3 district, by role-based id (`biz1` … `biz12`). Prices and payouts are in Revenue; `cycle` is
 *  seconds per batch at level 1. Display names live in PROVISIONAL_NAMES. */
export interface BusinessDef {
  id: string;
  /** Price of the first level (opening the business). */
  base: Revenue;
  /** Revenue per batch per level, before milestones, the partner link and investors. */
  payout: Revenue;
  /** Seconds per batch before milestone speed-ups. */
  cycle: number;
  /** One-time price of its supervisor (runs every batch by itself, online and offline). */
  supervisor: Revenue;
  /** The business whose being open adds the partner bonus to this one (DA-051's optional supply link). */
  partner: string;
}

/** The recommended constants (Q2's proposal; H1 builds on these). Mutable so a study can trial values and restore them. */
export const ENTERPRISE = {
  /** Revenue at the start of every run (first run and after each restart). */
  openingCash: 20,
  /** Level price growth: level L+1 costs base × growth^L. */
  growth: 1.12,
  /** Production milestones: at each level in `milestones`, payout ×milestoneMult. */
  milestones: [25, 50, 100, 150, 200, 250, 300, 350, 400, 500, 600, 700, 800, 900, 1000] as readonly number[],
  milestoneMult: 2,
  /** Batch speed-ups: at each level here, the cycle halves. */
  speedups: [25, 100] as readonly number[],
  /** The partner link: while the partner is open, +25% payout. */
  partnerBonus: 0.25,
  /** The highest level a business can reach (a safeguard; prices pass 1e60 long before). */
  maxLevel: 1000,
  businesses: [
    { id: 'biz1', base: 4, payout: 1, cycle: 2, supervisor: 60, partner: 'biz2' },
    { id: 'biz2', base: 60, payout: 16, cycle: 4, supervisor: 900, partner: 'biz3' },
    { id: 'biz3', base: 1_200, payout: 240, cycle: 8, supervisor: 15_000, partner: 'biz1' },
    { id: 'biz4', base: 30_000, payout: 4_500, cycle: 12, supervisor: 400_000, partner: 'biz5' },
    { id: 'biz5', base: 900_000, payout: 100_000, cycle: 18, supervisor: 12_000_000, partner: 'biz6' },
    { id: 'biz6', base: 36_000_000, payout: 3_000_000, cycle: 30, supervisor: 500_000_000, partner: 'biz4' },
    { id: 'biz7', base: 1.5e9, payout: 9e7, cycle: 45, supervisor: 2.5e10, partner: 'biz6' },
    { id: 'biz8', base: 7e10, payout: 3e9, cycle: 60, supervisor: 1.2e12, partner: 'biz7' },
    { id: 'biz9', base: 3.5e12, payout: 1.2e11, cycle: 75, supervisor: 6e13, partner: 'biz10' },
    { id: 'biz10', base: 1.8e14, payout: 5e12, cycle: 90, supervisor: 3e15, partner: 'biz11' },
    { id: 'biz11', base: 9e15, payout: 2e14, cycle: 120, supervisor: 1.5e17, partner: 'biz12' },
    { id: 'biz12', base: 4.5e17, payout: 8e15, cycle: 150, supervisor: 7.5e18, partner: 'biz9' },
  ] as BusinessDef[],
  /** Offline: supervised businesses earn their full rate for up to this many hours away; manual ones finish one batch. */
  offlineCapHours: 8,
  offlineRate: 1,
  /**
   * Investors (DA-059): the offer counts Revenue earned this run. The first investor comes at `investorAt`; the total a run
   * can attract is floor(investorScale × (earned / investorAt)^investorPower). Each investor adds `investorPct`% to all
   * profits, for good. Spending never lowers the offer.
   */
  investorAt: 3e7,
  investorScale: 1,
  investorPower: 0.5,
  investorPct: 10,
  /**
   * Later offers scale with the multiplier already held (PoC rule): the threshold is investorAt × multiplier^offerScale.
   * 2 keeps runs above ~20 min through run 8 with 12 businesses (the lead, 2027-01-01), until M7's regions.
   */
  offerScale: 2,
};

/**
 * Display names: PROVISIONAL (the lead, 2027-01-01). They are the PoC's names (codex/poc-four-modes-1230), kept only so
 * tables read; the design owns the final names. Ids are role-based and never change with a name.
 */
export const PROVISIONAL_NAMES: Record<string, string> = {
  biz1: 'Slime Farm', biz2: 'Mushroom Grove', biz3: 'Potion Distillery', biz4: 'Mimic Workshop',
  biz5: 'Goblin Mine', biz6: 'Infernal Foundry', biz7: 'Trap Works', biz8: 'Dragon Bank',
  biz9: 'Haunted Lumber', biz10: 'Screaming Tavern', biz11: 'Enchantment Emporium', biz12: 'Portal Freight',
};
export const businessName = (id: string): string => PROVISIONAL_NAMES[id] ?? id;

export interface BusinessState { level: number; auto: boolean; running: boolean; progress: number }
/** The Enterprise slice. Nothing else in the company is touched by a restart (DA-060). */
export interface EnterpriseState {
  cash: number;
  /** Revenue earned this run (the investor offer counts this). */
  earned: number;
  /** Revenue earned in all runs. */
  lifetime: number;
  investors: number;
  restarts: number;
  /** Seconds of simulated time this run, and in all runs. */
  runSeconds: number; totalSeconds: number;
  ops: Record<string, BusinessState>;
}

const defs = () => ENTERPRISE.businesses;
export const businessIds = (): string[] => defs().map(b => b.id);
export const def = (id: string): BusinessDef => { const d = defs().find(b => b.id === id); if (!d) throw new Error(`No business ${id}.`); return d; };

/** A new company or a restarted one: the first business open at level 1, nothing automated. */
export function freshEnterprise(keep?: Pick<EnterpriseState, 'investors' | 'restarts' | 'lifetime' | 'totalSeconds'>): EnterpriseState {
  const ops: Record<string, BusinessState> = {};
  defs().forEach((b, i) => { ops[b.id] = { level: i === 0 ? 1 : 0, auto: false, running: false, progress: 0 }; });
  return { cash: ENTERPRISE.openingCash, earned: 0, lifetime: keep?.lifetime ?? 0, investors: keep?.investors ?? 0,
    restarts: keep?.restarts ?? 0, runSeconds: 0, totalSeconds: keep?.totalSeconds ?? 0, ops };
}

/** All profits × this: 1 + investors × investorPct%. */
export const investorMult = (s: Pick<EnterpriseState, 'investors'>) => 1 + (s.investors * ENTERPRISE.investorPct) / 100;
const countAtOrBelow = (xs: readonly number[], level: number) => xs.reduce((n, x) => n + (level >= x ? 1 : 0), 0);
/** Payout multiplier from milestones at this level. */
export const milestoneMult = (level: number) => ENTERPRISE.milestoneMult ** countAtOrBelow(ENTERPRISE.milestones, level);
/** Seconds per batch at this level. */
export const cycleAt = (id: string, level: number) => def(id).cycle / 2 ** countAtOrBelow(ENTERPRISE.speedups, level);
const partnered = (s: EnterpriseState, id: string) => (s.ops[def(id).partner]?.level ?? 0) > 0;
/** Revenue one batch pays now. */
export function batchPay(s: EnterpriseState, id: string, level = s.ops[id]!.level): number {
  if (level <= 0) return 0;
  return def(id).payout * level * milestoneMult(level) * (partnered(s, id) ? 1 + ENTERPRISE.partnerBonus : 1) * investorMult(s);
}
/** Revenue per second while the business runs without a break. */
export const runRate = (s: EnterpriseState, id: string, level = s.ops[id]!.level) => (level > 0 ? batchPay(s, id, level) / cycleAt(id, level) : 0);
/** Revenue per second from supervised businesses (what accrues with no taps and offline). */
export const autoRate = (s: EnterpriseState) => businessIds().reduce((t, id) => t + (s.ops[id]!.auto ? runRate(s, id) : 0), 0);

/** Price of levels from → to (to > from ≥ 0). Level 0 → 1 is the base price (opening). Closed-form geometric sum. */
export function levelsPrice(id: string, from: number, to: number): number {
  const { base } = def(id), g = ENTERPRISE.growth;
  if (to <= from) return 0;
  // Level k → k+1 costs base × g^k (k = 0 is opening).
  return base * (g ** to - g ** from) / (g - 1);
}
/** The most levels affordable with `cash` (capped by maxLevel), and their price. */
export function maxAffordable(s: EnterpriseState, id: string, cash = s.cash): { levels: number; price: number } {
  const lv = s.ops[id]!.level, g = ENTERPRISE.growth, base = def(id).base;
  const cap = ENTERPRISE.maxLevel - lv;
  if (cap <= 0) return { levels: 0, price: 0 };
  // cash ≥ base × g^lv × (g^n − 1)/(g − 1)  ⇒  n ≤ log_g(1 + cash (g−1) / (base g^lv))
  const n = Math.min(cap, Math.floor(Math.log(1 + (cash * (g - 1)) / (base * g ** lv)) / Math.log(g) + 1e-9));
  const levels = Math.max(0, n);
  return { levels, price: levelsPrice(id, lv, lv + levels) };
}

export type Result = { ok: true; state: EnterpriseState } | { ok: false; reason: string };
const clone = (s: EnterpriseState): EnterpriseState => ({ ...s, ops: Object.fromEntries(Object.entries(s.ops).map(([k, v]) => [k, { ...v }])) });

/** Buy `n` levels (opening counts as the first). Pure: returns a new state. */
export function buyLevels(s0: EnterpriseState, id: string, n: number): Result {
  const op = s0.ops[id];
  if (!op || !Number.isInteger(n) || n < 1) return { ok: false, reason: 'Invalid purchase.' };
  if (op.level + n > ENTERPRISE.maxLevel) return { ok: false, reason: 'Maximum level reached.' };
  const price = levelsPrice(id, op.level, op.level + n);
  if (s0.cash < price) return { ok: false, reason: `Need ${formatRevenue(price - s0.cash)} more Revenue.` };
  const s = clone(s0), o = s.ops[id]!;
  s.cash -= price;
  o.level += n;
  return { ok: true, state: s };
}
/** Start a manual batch (a tap). */
export function startBatch(s0: EnterpriseState, id: string): Result {
  const op = s0.ops[id];
  if (!op || op.level <= 0) return { ok: false, reason: 'Open this business first.' };
  if (op.running) return { ok: false, reason: 'Already producing.' };
  const s = clone(s0); s.ops[id]!.running = true;
  return { ok: true, state: s };
}
/** Appoint a supervisor: the business runs every batch by itself from now on. */
export function hireSupervisor(s0: EnterpriseState, id: string): Result {
  const op = s0.ops[id];
  if (!op || op.level <= 0) return { ok: false, reason: 'Open this business first.' };
  if (op.auto) return { ok: false, reason: 'Already supervised.' };
  const price = def(id).supervisor;
  if (s0.cash < price) return { ok: false, reason: `Need ${formatRevenue(price - s0.cash)} more Revenue.` };
  const s = clone(s0), o = s.ops[id]!;
  s.cash -= price; o.auto = true; o.running = true;
  return { ok: true, state: s };
}

/**
 * Advance time by `seconds`. Supervised businesses complete every batch; a manual business completes its running batch
 * and then waits for a tap. Batches are counted arithmetically, so a long step costs the same as a short one. Returns the
 * new state and the Revenue earned.
 */
export function advance(s0: EnterpriseState, seconds: number): { state: EnterpriseState; earned: number } {
  if (!(seconds > 0)) return { state: s0, earned: 0 };
  const s = clone(s0);
  let earned = 0;
  for (const id of businessIds()) {
    const o = s.ops[id]!;
    if (!o.running || o.level <= 0) continue;
    const c = cycleAt(id, o.level), p = o.progress + seconds / c;
    const done = Math.floor(p + 1e-12);
    if (done <= 0) { o.progress = p; continue; }
    const batches = o.auto ? done : 1;
    earned += batchPay(s, id) * batches;
    if (o.auto) o.progress = p - done; else { o.progress = 0; o.running = false; }
  }
  s.cash += earned; s.earned += earned; s.lifetime += earned;
  s.runSeconds += seconds; s.totalSeconds += seconds;
  return { state: s, earned };
}

/**
 * Time away (the app closed): supervised businesses earn `offlineRate` × their rate for up to `offlineCapHours`; a manual
 * batch already running completes once. Settled once; the same rule as online within the cap. Returns the state and the
 * summary a Welcome-back sheet shows.
 */
export function settleAway(s0: EnterpriseState, secondsAway: number): { state: EnterpriseState; earned: number; countedSeconds: number; capped: boolean } {
  const cap = ENTERPRISE.offlineCapHours * 3600, counted = Math.max(0, Math.min(secondsAway, cap));
  let s = clone(s0), earned = 0;
  // Manual batches in progress finish once; supervised ones run for the counted time at the offline rate.
  for (const id of businessIds()) {
    const o = s.ops[id]!;
    if (o.running && !o.auto && o.level > 0 && counted >= (1 - o.progress) * cycleAt(id, o.level)) {
      earned += batchPay(s, id); o.running = false; o.progress = 0;
    }
  }
  const auto = autoRate(s) * counted * ENTERPRISE.offlineRate;
  earned += auto;
  s = { ...s, cash: s.cash + earned, earned: s.earned + earned, lifetime: s.lifetime + earned };
  return { state: s, earned, countedSeconds: counted, capped: secondsAway > cap };
}

/** The investor offer now: how many new investors, and the multiplier before and after. */
export function investorOffer(s: EnterpriseState): { total: number; gain: number; multNow: number; multAfter: number; nextAt: number } {
  const at = ENTERPRISE.investorAt * investorMult(s) ** ENTERPRISE.offerScale;
  const e = s.earned / at;
  const total = e >= 1 ? Math.floor(ENTERPRISE.investorScale * e ** ENTERPRISE.investorPower) : 0;
  const gain = Math.max(0, total);
  const nextAt = at * ((gain + 1) / ENTERPRISE.investorScale) ** (1 / ENTERPRISE.investorPower);
  return { total, gain, multNow: investorMult(s), multAfter: investorMult({ investors: s.investors + gain }), nextAt };
}
/** Accept the offer: the businesses start over; investors, restarts, lifetime and total time carry (DA-060). */
export function restartWithInvestors(s: EnterpriseState): Result {
  const { gain } = investorOffer(s);
  if (gain <= 0) return { ok: false, reason: 'No new investors yet.' };
  return { ok: true, state: freshEnterprise({ investors: s.investors + gain, restarts: s.restarts + 1, lifetime: s.lifetime, totalSeconds: s.totalSeconds }) };
}

/** The one Revenue formatter (K, M, B, T, Qa, …): every Revenue display goes through here (a big-number type drops in here). */
export function formatRevenue(x: Revenue): string {
  if (!Number.isFinite(x)) return '—';
  if (x < 1000) return x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2);
  const sfx = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
  const g = Math.min(sfx.length - 1, Math.floor(Math.log10(x) / 3));
  const v = x / 1000 ** g;
  return g === sfx.length - 1 && v >= 1000 ? x.toExponential(2) : `${v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)}${sfx[g]}`;
}
