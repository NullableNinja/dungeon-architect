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

/**
 * M7 (the lead 2027-01-02): a region is a new district with its own businesses at a higher price tier. It opens when the
 * company's Revenue per second overtakes the region's rival; acquiring the rival (Revenue, the player's confirm) adds the
 * rival's own businesses to the company. Rules and numbers are Q2's proposal for H1's src/regions.
 */
export interface RegionDef {
  id: string;
  /** The region's rival: overtaken when the company's Revenue per second (every business running) reaches `rate`. */
  rival: { id: string; rate: Revenue };
  /** Revenue to acquire the rival once overtaken. */
  acquirePrice: Revenue;
  /** The district's businesses (open left to right once the region is open). */
  businesses: BusinessDef[];
  /**
   * The rival's businesses. DA-054 "absorb": they join now (and stay on the street), and the merged crews add
   * `absorbPct`% to all profits for this run and the next `absorbRuns − 1`: the immediate benefit.
   */
  rivalBusinesses: BusinessDef[];
  absorbPct: number;
  absorbRuns: number;
  /** DA-054 "keep the brand": the subsidiary's income share, `brandPct`% of all profits, for good (it stays with the deed). */
  brandPct: number;
}
/** DA-054's choice at an acquisition. */
export type AcquireChoice = 'absorb' | 'brand';

/** DA-054's absorb boost for every region (the study trials other values by patching the catalog). */
const ABSORB = { pct: 10, runs: 2 };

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
  /** Offline (the lead, approved): the online rule for up to this many hours away; manual businesses finish one batch. */
  offlineCapHours: 8,
  /**
   * Fixed at 1: away time follows the online rule (`advance`), so there is no separate offline rate to tune. Kept only
   * because S5's away sheet (src/enterprise/ui/model.ts) multiplies its per-business lines by it. Do not change it.
   */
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
   * 2.51 with M7's regions (docs/103 L-14, L-16): runs 1–8 at 20–90 min, each at most 10% longer than the last;
   * runs 9–16 at 20–35 min; no stall. A narrow pass: 2.5 and 2.52–2.57 each miss one run by 2–3 min
   * (M3 alone used 2).
   */
  offerScale: 2.51,
  /**
   * M7 regions, in the order they open (Q2's proposal, docs/103 L-14; src/enterprise/sim/regions.study.test.ts arm G).
   * Each district's businesses sit on the home street's price ladder (r2 parallel to biz9–10, then past biz12, with the
   * payout growing at the base's step). A rival's rating is in supervised Revenue per second. The acquisition price is
   * 180 s × 10% of the rate the company is expected to have at signing. Absorb +10% for the signing run and the next; keep the brand +3% for good (docs/103 L-16).
   * Batch cycles are capped at 900 s (15 min), so the deepest districts don't stretch the late runs.
   */
  regions: [
    { id: 'r2', rival: { id: 'rival2', rate: 3000000 }, acquirePrice: 54000000000000, absorbPct: ABSORB.pct, absorbRuns: ABSORB.runs, brandPct: 3,
      businesses: [
      { id: 'biz13', base: 3500000000000, payout: 120000000000, cycle: 75, supervisor: 60000000000000, partner: 'biz14' },
      { id: 'biz14', base: 180000000000000, payout: 5000000000000, cycle: 90, supervisor: 3000000000000000, partner: 'biz13' },
      ],
      rivalBusinesses: [{ id: 'r2_rival', base: 70000000000, payout: 3000000000, cycle: 60, supervisor: 1200000000000, partner: 'biz13' }] },
    { id: 'r3', rival: { id: 'rival3', rate: 100000000000000 }, acquirePrice: 2700000000000000000, absorbPct: ABSORB.pct, absorbRuns: ABSORB.runs, brandPct: 3,
      businesses: [
      { id: 'biz15', base: 22500000000000000000, payout: 400000000000000000, cycle: 187, supervisor: 375000000000000000000, partner: 'biz16' },
      { id: 'biz16', base: 1.13e+21, payout: 20000000000000000000, cycle: 234, supervisor: 1.87e+22, partner: 'biz17' },
      { id: 'biz17', base: 5.63e+22, payout: 1e+21, cycle: 293, supervisor: 9.37e+23, partner: 'biz15' },
      ],
      rivalBusinesses: [{ id: 'r3_rival', base: 450000000000000000, payout: 8000000000000000, cycle: 150, supervisor: 7500000000000000000, partner: 'biz15' }] },
    { id: 'r4', rival: { id: 'rival4', rate: 100000000000000000 }, acquirePrice: 2.7e+21, absorbPct: ABSORB.pct, absorbRuns: ABSORB.runs, brandPct: 3,
      businesses: [
      { id: 'biz18', base: 2.81e+24, payout: 5e+22, cycle: 366, supervisor: 4.69e+25, partner: 'biz19' },
      { id: 'biz19', base: 1.41e+26, payout: 2.5e+24, cycle: 458, supervisor: 2.34e+27, partner: 'biz20' },
      { id: 'biz20', base: 7.03e+27, payout: 1.25e+26, cycle: 572, supervisor: 1.17e+29, partner: 'biz18' },
      ],
      rivalBusinesses: [{ id: 'r4_rival', base: 5.63e+22, payout: 1e+21, cycle: 293, supervisor: 9.37e+23, partner: 'biz18' }] },
    { id: 'r5', rival: { id: 'rival5', rate: 100000000000000000000 }, acquirePrice: 2.7e+24, absorbPct: ABSORB.pct, absorbRuns: ABSORB.runs, brandPct: 3,
      businesses: [
      { id: 'biz21', base: 3.52e+29, payout: 6.25e+27, cycle: 715, supervisor: 5.86e+30, partner: 'biz22' },
      { id: 'biz22', base: 1.76e+31, payout: 3.13e+29, cycle: 894, supervisor: 2.93e+32, partner: 'biz23' },
      { id: 'biz23', base: 8.79e+32, payout: 1.56e+31, cycle: 900, supervisor: 1.46e+34, partner: 'biz21' },
      ],
      rivalBusinesses: [{ id: 'r5_rival', base: 7.03e+27, payout: 1.25e+26, cycle: 572, supervisor: 1.17e+29, partner: 'biz21' }] },
    { id: 'r6', rival: { id: 'rival6', rate: 1e+23 }, acquirePrice: 2.7e+27, absorbPct: ABSORB.pct, absorbRuns: ABSORB.runs, brandPct: 3,
      businesses: [
      { id: 'biz24', base: 4.39e+34, payout: 7.81e+32, cycle: 900, supervisor: 7.32e+35, partner: 'biz25' },
      { id: 'biz25', base: 2.2e+36, payout: 3.91e+34, cycle: 900, supervisor: 3.66e+37, partner: 'biz26' },
      { id: 'biz26', base: 1.1e+38, payout: 1.95e+36, cycle: 900, supervisor: 1.83e+39, partner: 'biz24' },
      ],
      rivalBusinesses: [{ id: 'r6_rival', base: 8.79e+32, payout: 1.56e+31, cycle: 900, supervisor: 1.46e+34, partner: 'biz24' }] },
  ] as RegionDef[],
  /**
   * What an investor restart keeps of the regions: 'open' keeps each opened region (its businesses start over at level 0,
   * like the home street) and each acquired rival's businesses (level 1, supervised); 'none' keeps nothing (re-overtake
   * every run). Acquisitions are kept either way.
   */
  regionsKeep: 'open' as 'open' | 'none',
  /** What a rival is measured against: 'auto' = supervised Revenue per second (H1's engine, what also runs away), or
   *  'company' = every business running. */
  overtakeBy: 'auto' as 'auto' | 'company',
  /** An acquired (absorbed) rival's businesses at the start of each later run: level 1 supervised, level 1 waiting for a
   *  tap, or 'closed': level 0, bought like any other business (the deed keeps them on the street). */
  acquiredStart: 'closed' as 'supervised' | 'manual' | 'closed',
};

/**
 * Display names: PROVISIONAL (the lead, 2027-01-01). They are the PoC's names (codex/poc-four-modes-1230), kept only so
 * tables read; the design owns the final names. Ids are role-based and never change with a name.
 */
export const PROVISIONAL_NAMES: Record<string, string> = {
  biz1: 'Slime Farm', biz2: 'Mushroom Grove', biz3: 'Potion Distillery', biz4: 'Mimic Workshop',
  biz5: 'Goblin Mine', biz6: 'Infernal Foundry', biz7: 'Trap Works', biz8: 'Dragon Bank',
  biz9: 'Haunted Lumber', biz10: 'Screaming Tavern', biz11: 'Enchantment Emporium', biz12: 'Portal Freight',
  // M7 districts and rivals: role names only until the narrative author names them.
  biz13: 'District 2 Works A', biz14: 'District 2 Works B', biz15: 'District 3 Works A', biz16: 'District 3 Works B',
  biz17: 'District 3 Works C', biz18: 'District 4 Works A', biz19: 'District 4 Works B', biz20: 'District 4 Works C',
  biz21: 'District 5 Works A', biz22: 'District 5 Works B', biz23: 'District 5 Works C', biz24: 'District 6 Works A',
  biz25: 'District 6 Works B', biz26: 'District 6 Works C',
  r2_rival: 'Rival 2 Works', r3_rival: 'Rival 3 Works', r4_rival: 'Rival 4 Works', r5_rival: 'Rival 5 Works', r6_rival: 'Rival 6 Works',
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
  /** M7: regions opened (this run, or kept), rivals acquired (for good), and which of them were kept as brands. */
  regions?: { open: string[]; acquired: string[]; kept?: Record<string, AcquireChoice>; /** Absorb boosts: runs left, this one included. */ absorbing?: Record<string, number> };
}

const regionDefs = () => ENTERPRISE.regions.flatMap(r => [...r.businesses, ...r.rivalBusinesses]);
const defs = () => [...ENTERPRISE.businesses, ...regionDefs()];
/** The home district's businesses; with a state, every business that state has (home, opened regions, acquired rivals). */
export const businessIds = (s?: Pick<EnterpriseState, 'ops'>): string[] => (s ? defs().map(b => b.id).filter(id => id in s.ops) : ENTERPRISE.businesses.map(b => b.id));
/** The region a business belongs to (undefined for the home district). */
export const regionOf = (id: string): RegionDef | undefined => ENTERPRISE.regions.find(r => r.businesses.some(b => b.id === id) || r.rivalBusinesses.some(b => b.id === id));
export const def = (id: string): BusinessDef => { const d = defs().find(b => b.id === id); if (!d) throw new Error(`No business ${id}.`); return d; };

/** A new company or a restarted one: the first business open at level 1, nothing automated. */
export function freshEnterprise(keep?: Pick<EnterpriseState, 'investors' | 'restarts' | 'lifetime' | 'totalSeconds'> & Pick<Partial<EnterpriseState>, 'regions'>): EnterpriseState {
  const ops: Record<string, BusinessState> = {};
  ENTERPRISE.businesses.forEach((b, i) => { ops[b.id] = { level: i === 0 ? 1 : 0, auto: false, running: false, progress: 0 }; });
  const s: EnterpriseState = { cash: ENTERPRISE.openingCash, earned: 0, lifetime: keep?.lifetime ?? 0, investors: keep?.investors ?? 0,
    restarts: keep?.restarts ?? 0, runSeconds: 0, totalSeconds: keep?.totalSeconds ?? 0, ops };
  if (!keep?.regions) return s;
  const acquired = [...keep.regions.acquired], kept = { ...(keep.regions.kept ?? {}) };
  const open = ENTERPRISE.regionsKeep === 'open' ? [...keep.regions.open] : [...acquired];
  for (const r of ENTERPRISE.regions) {
    if (open.includes(r.id)) for (const b of r.businesses) ops[b.id] = { level: 0, auto: false, running: false, progress: 0 };
    const sup = ENTERPRISE.acquiredStart === 'supervised', lv = ENTERPRISE.acquiredStart === 'closed' ? 0 : 1;
    if (acquired.includes(r.id) && kept[r.id] === 'absorb') for (const b of r.rivalBusinesses) ops[b.id] = { level: lv, auto: sup && lv > 0, running: sup && lv > 0, progress: 0 };
  }
  const absorbing = Object.fromEntries(Object.entries(keep.regions.absorbing ?? {}).map(([id, n]) => [id, n - 1] as const).filter(([, n]) => n > 0));
  return { ...s, regions: { open, acquired, kept, ...(Object.keys(absorbing).length ? { absorbing } : {}) } };
}

/** Revenue per second with every business running (what a rival is measured against). */
export const companyRate = (s: EnterpriseState) => businessIds(s).reduce((t, id) => t + runRate(s, id), 0);
/** The rate a rival is measured against (ENTERPRISE.overtakeBy). */
export const rivalMeasure = (s: EnterpriseState) => (ENTERPRISE.overtakeBy === 'auto' ? autoRate(s) : companyRate(s));
/** The next region not yet open, in order. */
export const nextRegion = (s: EnterpriseState): RegionDef | undefined => ENTERPRISE.regions.find(r => !(s.regions?.open ?? []).includes(r.id));
/**
 * Overtake: open every region whose rival the company has passed (checked in order; the engine calls it when it
 * settles). Its businesses join at level 0. Returns the same state when nothing opens.
 */
export function overtake(s0: EnterpriseState): EnterpriseState {
  let s = s0;
  for (let r = nextRegion(s); r && rivalMeasure(s) >= r.rival.rate; r = nextRegion(s)) {
    const ops = { ...s.ops };
    for (const b of r.businesses) if (!ops[b.id]) ops[b.id] = { level: 0, auto: false, running: false, progress: 0 };
    s = { ...s, ops, regions: { open: [...(s.regions?.open ?? []), r.id], acquired: [...(s.regions?.acquired ?? [])], kept: { ...(s.regions?.kept ?? {}) }, ...(s.regions?.absorbing ? { absorbing: { ...s.regions.absorbing } } : {}) } };
  }
  return s;
}
/**
 * Acquire a region's rival (the player's confirm; never while away) with DA-054's choice. 'absorb': its businesses join
 * now (level 1, supervised; in later runs per `acquiredStart`) and add `absorbPct`% to all profits for this run and the
 * next `absorbRuns − 1`.
 * 'brand': it stays a subsidiary adding `brandPct`% to all profits for good. The price is the same either way.
 */
export function acquireRival(s0: EnterpriseState, regionId: string, choice: AcquireChoice = 'absorb'): Result {
  const r = ENTERPRISE.regions.find(x => x.id === regionId);
  if (!r) return { ok: false, reason: 'No such region.' };
  if (!(s0.regions?.open ?? []).includes(r.id)) return { ok: false, reason: 'Overtake this rival first.' };
  if ((s0.regions?.acquired ?? []).includes(r.id)) return { ok: false, reason: 'Already acquired.' };
  if (s0.cash < r.acquirePrice) return { ok: false, reason: `Need ${formatRevenue(r.acquirePrice - s0.cash)} more Revenue.` };
  const s = clone(s0);
  s.cash -= r.acquirePrice;
  if (choice === 'absorb') for (const b of r.rivalBusinesses) s.ops[b.id] = { level: 1, auto: true, running: true, progress: 0 };
  s.regions = { open: [...(s0.regions?.open ?? [])], acquired: [...(s0.regions?.acquired ?? []), r.id], kept: { ...(s0.regions?.kept ?? {}), [r.id]: choice },
    ...(choice === 'absorb' || s0.regions?.absorbing ? { absorbing: { ...(s0.regions?.absorbing ?? {}), ...(choice === 'absorb' ? { [r.id]: r.absorbRuns } : {}) } } : {}) };
  return { ok: true, state: s };
}

/**
 * The quote for an acquisition (S7's offer text): price, the Revenue per second each choice adds now, and the simple
 * payback at that rate (minutes). Pure; `null` when the rival can't be acquired (not overtaken, or already acquired).
 */
export function acquireQuote(s: EnterpriseState, regionId: string): { price: Revenue; absorb: { gain: Revenue; paybackMin: number; pct: number }; brand: { gain: Revenue; paybackMin: number; pct: number } } | null {
  const r = ENTERPRISE.regions.find(x => x.id === regionId);
  if (!r || !(s.regions?.open ?? []).includes(r.id) || (s.regions?.acquired ?? []).includes(r.id)) return null;
  const rich = { ...s, cash: Math.max(s.cash, r.acquirePrice) };
  const gainOf = (c: AcquireChoice) => { const a = acquireRival(rich, r.id, c); return a.ok ? companyRate(a.state) - companyRate(rich) : 0; };
  const pb = (g: Revenue) => (g > 0 ? r.acquirePrice / g / 60 : Infinity);
  const ga = gainOf('absorb'), gb = gainOf('brand');
  return { price: r.acquirePrice, absorb: { gain: ga, paybackMin: pb(ga), pct: r.absorbPct }, brand: { gain: gb, paybackMin: pb(gb), pct: r.brandPct } };
}

/** DA-054: all profits × this: rivals kept as brands (for good) and rivals absorbed this run (1 with none). */
export const brandMult = (s: Pick<EnterpriseState, 'regions'>) => {
  const pct = (id: string, k: 'brandPct' | 'absorbPct') => ENTERPRISE.regions.find(r => r.id === id)?.[k] ?? 0;
  const brand = Object.entries(s.regions?.kept ?? {}).reduce((t, [id, c]) => t + (c === 'brand' ? pct(id, 'brandPct') : 0), 0);
  const absorb = Object.entries(s.regions?.absorbing ?? {}).reduce((t, [id, n]) => t + (n > 0 ? pct(id, 'absorbPct') : 0), 0);
  return 1 + (brand + absorb) / 100;
};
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
  return def(id).payout * level * milestoneMult(level) * (partnered(s, id) ? 1 + ENTERPRISE.partnerBonus : 1) * investorMult(s) * brandMult(s);
}
/** Revenue per second while the business runs without a break. */
export const runRate = (s: EnterpriseState, id: string, level = s.ops[id]!.level) => (level > 0 ? batchPay(s, id, level) / cycleAt(id, level) : 0);
/** Revenue per second from supervised businesses (what accrues with no taps and offline). */
export const autoRate = (s: EnterpriseState) => businessIds(s).reduce((t, id) => t + (s.ops[id]!.auto ? runRate(s, id) : 0), 0);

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
const clone = (s: EnterpriseState): EnterpriseState => ({ ...s, ops: Object.fromEntries(Object.entries(s.ops).map(([k, v]) => [k, { ...v }])), ...(s.regions ? { regions: { open: [...s.regions.open], acquired: [...s.regions.acquired], kept: { ...(s.regions.kept ?? {}) }, ...(s.regions.absorbing ? { absorbing: { ...s.regions.absorbing } } : {}) } } : {}) });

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
  for (const id of businessIds(s)) {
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
 * Time away (the app closed): the same rule as online (`advance`), counting at most `offlineCapHours`. Supervised
 * businesses run every batch; a manual batch already running completes once. One rule online and away (H1's engine
 * settles with `advance` too, so the two can't drift). Returns the state and the summary a Welcome-back sheet shows.
 */
export function settleAway(s0: EnterpriseState, secondsAway: number): { state: EnterpriseState; earned: Revenue; countedSeconds: number; capped: boolean } {
  const cap = ENTERPRISE.offlineCapHours * 3600, counted = Math.max(0, Math.min(secondsAway, cap));
  const { state, earned } = advance(s0, counted);
  return { state, earned, countedSeconds: counted, capped: secondsAway > cap };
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
  return { ok: true, state: freshEnterprise({ investors: s.investors + gain, restarts: s.restarts + 1, lifetime: s.lifetime, totalSeconds: s.totalSeconds, ...(s.regions ? { regions: s.regions } : {}) }) };
}

/** Short-scale names from a quadrillion (1e15) on, each 1000× the last, with the short forms for tight spots. */
const BIG_NAMES: [string, string][] = [
  ['quadrillion', 'quad.'], ['quintillion', 'quint.'], ['sextillion', 'sext.'], ['septillion', 'sept.'], ['octillion', 'oct.'],
  ['nonillion', 'non.'], ['decillion', 'dec.'], ['undecillion', 'undec.'], ['duodecillion', 'duodec.'], ['tredecillion', 'tredec.'],
  ['quattuordecillion', 'quattuordec.'], ['quindecillion', 'quindec.'], ['sexdecillion', 'sexdec.'], ['septendecillion', 'septendec.'],
  ['octodecillion', 'octodec.'], ['novemdecillion', 'novemdec.'], ['vigintillion', 'vigint.'],
];
const SMALL = ['', 'K', 'M', 'B', 'T'];
/** The group (powers of 1000) and the scaled value, moving up a group when rounding would show 1000. */
function groupOf(x: number, digits: (v: number) => number): { g: number; v: number } {
  let g = Math.floor(Math.log10(x) / 3), v = x / 1000 ** g;
  if (Number(v.toFixed(digits(v))) >= 1000) { g += 1; v = x / 1000 ** g; }
  return { g, v };
}
function format(x: Revenue, short: boolean): string {
  if (!Number.isFinite(x)) return '—';
  if (x < 0) return `-${format(-x, short)}`;
  if (x < 1000) return x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2);
  // K, M, B and T as before (the lead, 2027-01-02): 3 significant digits.
  const small = (v: number) => (v >= 100 ? 0 : v >= 10 ? 1 : 2);
  const a = groupOf(x, small);
  if (a.g < SMALL.length) return `${a.v.toFixed(small(a.v))}${SMALL[a.g]}`;
  // From a quadrillion: the name spelled out (or its short form), 2 decimals, 1 from 100 ("2.70 octillion", "100.0 sextillion").
  const big = (v: number) => (Number(v.toFixed(2)) >= 100 ? 1 : 2);
  const b = groupOf(x, big), name = BIG_NAMES[b.g - SMALL.length];
  if (!name) return x.toExponential(2);
  return `${b.v.toFixed(big(b.v))} ${short ? name[1] : name[0]}`;
}
/**
 * The one Revenue formatter: every Revenue display goes through here (a big-number type drops in here). K, M, B and T
 * as "1.50K" … "3.20T"; from a quadrillion the name is spelled out: "2.70 octillion", "100.0 sextillion". Use it for
 * title and aria text everywhere, and for display wherever it fits.
 */
export function formatRevenue(x: Revenue): string { return format(x, false); }
/** The short form for tight spots: the same number with an abbreviated name ("2.70 oct."); K–T as in formatRevenue. */
export function formatRevenueShort(x: Revenue): string { return format(x, true); }
