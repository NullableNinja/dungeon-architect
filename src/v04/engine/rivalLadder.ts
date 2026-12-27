/**
 * Competitor Analysis as a rival ladder (Tommy, 2026-12-27; docs/43 decision row; the navigation case study's "Rival
 * ladder" section). Behind `FEATURES.rivalLadder` (on in the preview). Pure.
 *
 * - **The ladder:** 10 classifications × 100 levels (Startups → The Board). Each level is one full 30-day Site Visit
 *   against a rival firm; the 8 existing firms (siteVisitRivals.ts) rotate as themes, level n plays firm ((n − 1) mod 8)
 *   + 1. Past level 1,000 the player replays level 1,000. State: `c.rivalLadder = { best, current, … }`, which survives
 *   a Buyout.
 * - **Difficulty (`ladderScale`):** foe power × 1.015^(level − 1), × 1.15 at every 10th level, × 1.6 at each new
 *   classification; the classification also starts the foes one monster tier higher (up to the top tier). The in-trip
 *   ×1.047 a day stays (siteVisit.ts `scaleAt`).
 * - **Agents grow with the company (`ladderPowerOf`):** a company-power term from rank and Head Office training,
 *   relative to a company at the Competitor Analysis unlock and damped, times an uncapped agent level from trip days
 *   (Seniority's own curve, past its cap of 10), times the Head Office "fieldwork" bonus. Fixed when a trip starts.
 * - **Pay per completed trip (the CEO beaten):** gold = raidPot(frontier) × (1 + level/100), well under a raid's gold per
 *   minute (a trip is about 10× a raid's length); Intel scaled by level; crates as today. First clear of every 10th
 *   level: +1 Market Share (+1% all gold, cumulative) and a Supply crate. First clear of a classification (every 100th):
 *   a legendary recruit ticket. Repeats pay the trip's gold and Intel again, never a milestone.
 * - **Intel sinks (APIs; the UI owners wire them):** the Blacksmith's legendary forge, the Mixer's rare and epic
 *   recruits, and Head Office's permanent bonuses. Intel is the department's `intelPoints`.
 *
 * Every number here is a starting point for Q2's guards.
 */
import type { CompanyState } from './company';
import { featureOn } from './features';
import { TUNING } from './data';
import { raidPot } from './data05';
import { coreMultiplier } from './stats';
import { VISIT } from './siteVisitData';
import { CHAPTERS, rivalOf } from './siteVisitRivals';
import { ladderFirm } from './rivalLadderFirms'; // C2: the ladder's 100 firms (lazy with this module)

export const LADDER = {
  classes: 10, perClass: 100, top: 1000,
  /** Foe power steps: every level, every 10th level, every new classification. */
  step: 1.015, tenth: 1.15, classJump: 1.6,
  /** Agent power: company power relative to the unlock-point company, to this power (damped). */
  // Lead's ruling via Q2 (2026-12-27): classes 2–10 take 20–45 h each (0.6 measured 30.1 h); Startups is softened instead.
  powerExp: 0.6, refAttribute: 18, refRank: 2,
  /**
   * Startups (class 1, the onboarding hook; lead's band 15–28 h, re-ruled 2026-12-27): a smooth curve, steeper over levels
   * 1–50 (where the company grows fastest, so it never runs far ahead of the one-level-a-trip cadence) and gentler over
   * 51–100. Natural-log rise per level. Tuned on Q2's 40 h study (tools/sim/rivalLadderStudy.ts, 8 seeds): class 1 ≈ 27 h,
   * and matched − best ≤ 15 from 2 h after trips open (the lead's gap guard, which e9-026's refit broke and this restores).
   */
  startupEarly: 0.036, startupLate: 0.016, startupSplit: 50,
  /**
   * Lead's ruling via Q2 (2026-12-27): difficulty must bite. First-try wins 85–95% on ordinary levels, 45–70% on every
   * 10th (the CEO trip), 35–60% on a class's first level. `bite` scales every ladder trip's foes; the two spikes apply to
   * that one trip only (they never compound, unlike `tenth` and `classJump`). `rivalPower` (the sim's level choice) is unscaled.
   */
  bite: 0.92, tenthSpike: 1.35, classSpike: 1.1,
  /** Pay: gold × (1 + level/100) of the frontier's first-raid pot; Intel = intelBase × (1 + level × intelPerLevel). */
  // Q2's guard 1: a trip's gold stays under a raid's gold per minute: the level multiplier stops at ×2.5 (≈ 0.80× a raid).
  goldPerLevel: LADDER_PAY.goldPerLevel, goldCap: LADDER_PAY.goldCap, intelBase: LADDER_PAY.intelBase, intelPerLevel: LADDER_PAY.intelPerLevel,
  /** Market Share: +1% all gold each, from the first clear of every 10th level. */
  marketSharePct: 1,
} as const;

/** The ten classifications, bottom to top. */
export const CLASSIFICATIONS = ['Startups', 'Local Firms', 'Regional Chains', 'National Brands', 'Multinationals', 'Conglomerates', 'Megacorps', 'Cartels', 'Infernal Holdings', 'The Board'] as const;

export const ladderOn = (): boolean => featureOn('rivalLadder');
/** A level as the ladder plays it: whole, 1–1,000 (past the top, the top level again). */
export const ladderLevel = (level: number): number => Math.max(1, Math.min(LADDER.top, Math.floor(Number.isFinite(level) ? level : 1)));
/** The classification index (0–9) and its name. */
export const ladderClass = (level: number): number => Math.floor((ladderLevel(level) - 1) / LADDER.perClass);
export const ladderClassName = (level: number): string => CLASSIFICATIONS[ladderClass(level)]!;
/** The rival firm a level plays (the Site Visit chapter used for its content: premises, elites, CEO, signature events). */
export const ladderChapter = (level: number): number => ((ladderLevel(level) - 1) % CHAPTERS) + 1;
/** The level's name: "Startups 7 · Brimstone Solutions". */
export const ladderName = (level: number): string =>
  `${ladderClassName(level)} ${((ladderLevel(level) - 1) % LADDER.perClass) + 1} · ${(ladderFirm(level) ?? rivalOf(ladderChapter(level))).name}`; // C2: the level's firm (the chapter rival until the catalog loads)
/** Whether a level is a milestone (every 10th: a named CEO trip) or a classification's top (every 100th). */
export const isTenth = (level: number) => ladderLevel(level) % 10 === 0;
export const isClassTop = (level: number) => ladderLevel(level) % LADDER.perClass === 0;

/** Foe power at a level (before the in-trip day growth). Level 1 is 1, as chapter 1 was. */
export function ladderScale(level: number): number {
  const l = ladderLevel(level);
  // Startups (levels 1–100) climb gently; from level 101 every step is the spec's, on top of where Startups ended.
  const s = Math.min(l, LADDER.perClass);
  const startups = Math.exp(LADDER.startupEarly * Math.min(s - 1, LADDER.startupSplit - 1) + LADDER.startupLate * Math.max(0, s - LADDER.startupSplit));
  if (l <= LADDER.perClass) return startups;
  return startups * LADDER.step ** (l - LADDER.perClass) * LADDER.tenth ** (Math.floor(l / 10) - LADDER.perClass / 10) * LADDER.classJump ** ladderClass(l);
}
/** A ladder trip's foe multiplier: the curve × the overall bite × a one-trip spike on CEO and new-class levels. */
export const ladderFoeScale = (level: number): number =>
  ladderScale(level) * LADDER.bite * (isTenth(level) ? LADDER.tenthSpike : 1) * ((ladderLevel(level) - 1) % LADDER.perClass === 0 && ladderLevel(level) > 1 ? LADDER.classSpike : 1);
/** The extra monster tier a level's foes start at (one per classification; the in-trip tier still rises every 12 days). */
export const ladderTier = (level: number): number => ladderClass(level);

// ---------- the agent's power ----------
const geo3 = (m: Record<string, number>) => Math.cbrt((m.atk ?? 1) * (m.hp ?? 1) * (m.def ?? 1));
/** The crew's company-wide stat multiplier: Head Office training (compounding) × the rank bonus. */
export const companyPower = (c: Pick<CompanyState, 'attributes' | 'rank'>): number =>
  geo3(coreMultiplier(c)) * TUNING.rankStatMult ** (Math.max(1, c.rank) - 1);
/** The unlock-point company's power, computed on first use (a module-level value would read stats.ts mid-cycle). */
let refPower: number | undefined;
const REF_POWER = () => (refPower ??= companyPower({ rank: LADDER.refRank, attributes: { might: LADDER.refAttribute, grit: LADDER.refAttribute, hustle: LADDER.refAttribute, luck: LADDER.refAttribute, sorcery: LADDER.refAttribute } }));
/** The uncapped agent level from days on trips (Seniority's curve: level n needs 15 × n(n+1)/2 days). */
export function agentLevel(days: number): number {
  let n = 0;
  while (days >= VISIT.seniorityDays * ((n + 1) * (n + 2)) / 2 && n < 1_000) n += 1;
  return n;
}
/**
 * The agent's ladder power for a trip: (company power ÷ the unlock-point company)^0.6 (never below 1), × +3% per agent
 * level past Seniority's cap (Seniority itself still applies inside the visit), × the Head Office fieldwork bonus.
 */
/**
 * Leapfrog's power room: the agent's power at the allowed top level, as a share of that level's rival power. A trip's
 * foes are scaled by `bite`, so the room is `bite` too: at more, the agent would win levels past the cap (Q2's study).
 */
export const LEAPFROG_POWER = { get room() { return LADDER.bite; } };
export function ladderPowerOf(c: CompanyState, agentDays: number, card?: string): number {
  const company = Math.max(1, companyPower(c) / REF_POWER()) ** LADDER.powerExp;
  const past = Math.max(0, agentLevel(agentDays) - VISIT.seniorityMax);
  // The hero roster (two sides, item 2): a hero on the roster brings its level (trip days + gold training) and its gear.
  // Diminishing returns (lead's ruling): +pct% × √levels, so the agent tracks the ladder instead of running ahead of it.
  const fieldwork = 1 + HQ_BONUSES.fieldwork.pct / 100 * Math.sqrt(c.rivalLadder?.hq?.fieldwork ?? 0);
  const hero = card && isHero(c, card) ? heroPowerMult(c, card) : 1 + VISIT.seniorityPct / 100 * past;
  // Leapfrog (the lead's lever): the agent stops at the rival's power at the highest level the villains' step allows.
  const top = ladderLevelCap(c);
  const p = Math.min(company * hero * fieldwork, top === Infinity ? Infinity : ladderScale(top) * LEAPFROG_POWER.room);
  return Number.isFinite(p) ? Math.round(p * 1e6) / 1e6 : 1;
}

// ---------- pay and progress ----------
/** The ladder's state (absent = level 1, nothing cleared). */
export const ladderOf = (c: Pick<CompanyState, 'rivalLadder'>): NonNullable<CompanyState['rivalLadder']> => c.rivalLadder ?? { best: 0, current: 1 };
/** The level the next trip runs. */
export const nextLadderLevel = (c: Pick<CompanyState, 'rivalLadder'>): number => ladderLevel(ladderOf(c).current);
/** Gold for a completed trip at `level` with the frontier dungeon `n`. */
export { ladderGold, ladderIntel, ladderAutoAllowed } from './rivalLadderPay';
/** Intel for a completed trip at `level`. */
/** What a trip at `level` adds on top of the Field Report when it is completed, and the milestones a first clear opens. */
export interface LadderPay { level: number; completed: boolean; gold: number; intel: number; first: boolean; marketShare: number; crates: number; tickets: number }
export function ladderPay(c: Pick<CompanyState, 'rivalLadder'>, n: number, level: number, completed: boolean): LadderPay {
  const l = ladderLevel(level), best = ladderOf(c).best;
  const first = completed && l > best;
  return {
    level: l, completed, first,
    gold: completed ? ladderGold(n, l) : 0, intel: completed ? ladderIntel(l) : 0,
    marketShare: first && isTenth(l) ? 1 : 0, crates: first && isTenth(l) ? 1 : 0, tickets: first && isClassTop(l) ? 1 : 0,
  };
}
/**
 * Record a filed trip: a completed level moves `best` up and `current` to the next level (staying at 1,000 past the
 * top); milestones add Market Share and tickets. A trip that falls short leaves `current` where it is.
 */
export function recordLadder(c: CompanyState, pay: LadderPay): CompanyState {
  const seen = ladderOf(c);
  // Leapfrog (leapfrog.ts): the first trip filed with the switch on fixes the heroes' starting step at the villains'.
  const was = leapfrogOn() && seen.lfBase === undefined ? { ...seen, lfBase: villainStep(c) } : seen;
  if (!pay.completed) return stampLeapfrog({ ...c, rivalLadder: { ...was, current: was.current || pay.level } });
  const best = Math.max(was.best, pay.level);
  // Leapfrog's frontier gate: a new hero step may grant the Market Research clearance a held expansion waits for.
  return releaseExpansion(stampLeapfrog({
    ...c,
    rivalLadder: {
      ...was, best, current: ladderLevel(Math.max(was.current, pay.level + 1)),
      ...(pay.marketShare ? { marketShare: (was.marketShare ?? 0) + pay.marketShare } : {}),
      ...(pay.tickets ? { tickets: (was.tickets ?? 0) + pay.tickets } : {}),
    },
  }));
}
/** Choose which ladder level the next trip runs (any level up to the next unbeaten one). */
export function setLadderLevel(c: CompanyState, level: number): CompanyState {
  const was = ladderOf(c);
  const top = ladderLevel(was.best + 1);
  if (ladderLevel(level) > top) throw new Error(`Level ${ladderLevel(level)} opens once level ${ladderLevel(level) - 1} is cleared.`);
  return { ...c, rivalLadder: { ...was, current: ladderLevel(level) } };
}

// ---------- Market Share and Head Office bonuses (gold) ----------
/** The ladder's gold multiplier (Market Share + the ledger bonus), kept in a leaf module for the entry bundle. */
export { ladderGoldMult } from './rivalLadderGold';
import { LADDER_GOLD } from './rivalLadderGold';
import { LADDER_PAY, ladderGold, ladderIntel } from './rivalLadderPay';
import { heroPowerMult, isHero } from './heroRoster'; // the hero roster (two sides)
import { leapfrogOn } from './leapfrog';
import { stampLeapfrog } from './leapfrogSteps';
import { ladderLevelCap, releaseExpansion, villainStep } from './leapfrogHeroes';

// ---------- Intel sinks (APIs; the Blacksmith, Mixer and Head Office screens wire them) ----------
/** Intel held (the department's points). */
export const intelHeld = (c: Pick<CompanyState, 'siteVisits'>): number => Math.max(0, Math.floor(c.siteVisits?.intelPoints ?? 0));
const spendIntel = (c: CompanyState, cost: number, what: string): CompanyState => {
  if (!ladderOn()) throw new Error('The rival ladder is not open yet.');
  if (intelHeld(c) < cost) throw new Error(`${what} costs ${cost} Intel.`);
  return { ...c, siteVisits: { ...c.siteVisits!, intelPoints: intelHeld(c) - cost } };
};
/** Intel prices. */
/** Intel prices. The legendary forge costs 400 more for each one already forged (Q2's flag: ~130 forges in 40 h at a flat 400). */
/**
 * Lead's ruling via Q2 (2026-12-27): 40 h of Intel (about 50k) buys at most 8 legendary forges and 25 Mixer recruits.
 * Each buy costs its base × (buys so far + 1), counted in the save (`rivalLadder.forged`, `rivalLadder.recruited`).
 */
// Sized for 160k Intel in 40 h (Q2 measured 125–149k at 9a8b71d5): ≤ 8 forges, ≤ 25 recruits.
export const INTEL_PRICES = { legendaryForge: 3600, recruit: { rare: 460, epic: 1150 } } as const;
export const legendaryForgeCost = (c: Pick<CompanyState, 'rivalLadder'>): number => INTEL_PRICES.legendaryForge * ((c.rivalLadder?.forged ?? 0) + 1);
export const intelRecruitCost = (c: Pick<CompanyState, 'rivalLadder'>, rarity: 'rare' | 'epic'): number => INTEL_PRICES.recruit[rarity] * ((c.rivalLadder?.recruited ?? 0) + 1);
/** Every Intel price now (Q2's guard reads these). */
export function intelPrice(c: Pick<CompanyState, 'rivalLadder'>, kind: 'forge' | 'rare' | 'epic' | HqBonusId): number {
  if (kind === 'forge') return legendaryForgeCost(c);
  if (kind === 'rare' || kind === 'epic') return intelRecruitCost(c, kind);
  return hqBonusCost(c, kind);
}
/** Head Office permanent bonuses: each level costs `base × (level + 1)` Intel. */
export const HQ_BONUSES = {
  // Lead's ruling via Q2: the ledger is capped on its own, +50% all gold in total (Market Share's +100% is separate), and
  // priced so 40 h of Intel buys about +15% at most (it reached +30% at the old base of 50).
  ledger: { name: 'Market Intelligence', pct: LADDER_GOLD.ledgerPct, base: 1200, step: 1, max: 50, line: '+1% all gold a level, up to +50%' },
  // Q2's flag: uncapped it reached ~78 levels (+390%) by 40 h; it stops at 20 (+100%), so company growth leads the climb.
  // Lead's guard 4 (the cheapest buy ≤ 2 trips' Intel): its price rises by half the base a level (40 × (1 + n/2), 420 at
  // the top), so it never outruns a trip's Intel before its cap.
  fieldwork: { name: 'Field Training', pct: 15, base: 40, step: 0.5, max: 20, line: '+15% × √levels agent power on the ladder (about +67% at 20)' },
} as const;
export type HqBonusId = keyof typeof HQ_BONUSES;
export const hqBonusCost = (c: Pick<CompanyState, 'rivalLadder'>, id: HqBonusId): number => HQ_BONUSES[id].base * (1 + HQ_BONUSES[id].step * (c.rivalLadder?.hq?.[id] ?? 0));
/** Head Office: buy the next level of a permanent bonus. */
export function buyHqBonus(c: CompanyState, id: HqBonusId): CompanyState {
  if ((c.rivalLadder?.hq?.[id] ?? 0) >= HQ_BONUSES[id].max) throw new Error(`${HQ_BONUSES[id].name} is at its top level.`);
  const cost = hqBonusCost(c, id);
  const paid = spendIntel(c, cost, HQ_BONUSES[id].name);
  const was = ladderOf(paid);
  return { ...paid, rivalLadder: { ...was, hq: { ...was.hq, [id]: (was.hq?.[id] ?? 0) + 1 } } };
}
/**
 * The Blacksmith's legendary forge: pay Intel and let `grant` make the item (the caller passes the Forge's own
 * `grantItem(c, defId, 'legendary', 1)`, so caps, affixes and the stockroom rules stay the Forge's).
 */
export function forgeLegendary(c: CompanyState, grant: (c: CompanyState) => CompanyState): CompanyState {
  const paid = spendIntel(c, legendaryForgeCost(c), 'A legendary forge');
  const was = ladderOf(paid);
  return grant({ ...paid, rivalLadder: { ...was, forged: (was.forged ?? 0) + 1 } });
}
/** The Mixer's Intel recruit: pay Intel and let `hire` add the monster (the caller passes the Mixer's own hire at that rarity). */
export function intelRecruit(c: CompanyState, rarity: 'rare' | 'epic', hire: (c: CompanyState) => CompanyState): CompanyState {
  const paid = spendIntel(c, intelRecruitCost(c, rarity), `A ${rarity} recruit`);
  const was = ladderOf(paid);
  return hire({ ...paid, rivalLadder: { ...was, recruited: (was.recruited ?? 0) + 1 } });
}
/** Spend one legendary recruit ticket (from a classification's first clear); `hire` adds the monster. */
export function useLegendaryTicket(c: CompanyState, hire: (c: CompanyState) => CompanyState): CompanyState {
  const was = ladderOf(c);
  if (!(was.tickets && was.tickets > 0)) throw new Error('No legendary recruit ticket to use.');
  return hire({ ...c, rivalLadder: { ...was, tickets: was.tickets - 1 } });
}

// ---------- save repair (in the leaf module, so save.ts stays off the Site Visit chunk) ----------
export { repairRivalLadder } from './rivalLadderGold';

// ---------- Q2's guard contract (names Q2 asked for; aliases of the rules above) ----------
/** The rival's strength at day 1 of a level (the foes' multiplier; level 1 is 1). */
export const rivalPower = ladderScale;
/** The agent's ladder power for an agent with `agentDays` days on trips (in the same units as `rivalPower`). */
export const agentPower = (c: CompanyState, agentDays = 0): number => ladderPowerOf(c, agentDays);
/** 0–9. */
export const classOf = ladderClass;
/** The highest level whose rival is at most 1.1 × this agent's power (Q2's "matched level": the sim's next trip). */
export function matchedLevel(c: CompanyState, agentDays = 0): number {
  const p = agentPower(c, agentDays) * 1.1;
  let l = 1;
  while (l < LADDER.top && rivalPower(l + 1) <= p) l += 1;
  return l;
}
/** The permanent gold bonus held, in percent (Market Share and the Head Office ledger). */
export const marketSharePct = (c: Pick<CompanyState, 'rivalLadder'>): number =>
  LADDER.marketSharePct * (c.rivalLadder?.marketShare ?? 0) + HQ_BONUSES.ledger.pct * (c.rivalLadder?.hq?.ledger ?? 0);
/** The Market Share a level's first clear adds, in percent. */
export const milestonePct = (level: number): number => (isTenth(level) ? LADDER.marketSharePct : 0);
/** The cheapest buy in each Intel sink (Intel). */
export const intelSinks = (c: Pick<CompanyState, 'rivalLadder'>) => ({
  blacksmith: legendaryForgeCost(c),
  mixer: intelRecruitCost(c, 'rare'),
  // A bonus at its top level cannot be bought, so it is not a price (Q2's flag); Infinity when both are at the top.
  headOffice: Math.min(...(Object.keys(HQ_BONUSES) as HqBonusId[]).filter(id => (c.rivalLadder?.hq?.[id] ?? 0) < HQ_BONUSES[id].max).map(id => hqBonusCost(c, id))),
});

// ---------- Head Office: Sell market intel (lead's ruling, 2026-12-27: the Intel drain) ----------
/**
 * Intel sells for gold at a fixed rate, so a pile never sits idle, but a trip's whole Intel is worth at most 20% of that
 * trip's gold (it never beats raids or the capped buys). A trip's Intel is the Site Visit's (days, elites, CEOs, stars,
 * events: Q2's 40 h study, 8 seeds, median about 220 and at most about 1,100 a trip) plus the ladder's own, so the rate
 * is priced on a whole trip's Intel bound: `tripIntel` (1,400) + ladderIntel at the player's frontier ladder level
 * (best + 1), the most a playable level gives. The gold side is level 1's trip gold, the least any playable level pays,
 * so a trip at any level the player can play (≤ best + 1, Farm and replays included) is within the 20%. Scaled with the
 * frontier pot, as trip gold is. `share` is 0.18 (a margin under 0.2): the largest trip measured sells for at most about
 * 13% of its gold, a median trip about 3% (less at higher levels, whose gold is up to 2.5× level 1's).
 */
export const INTEL_SALE = { share: 0.18, tripIntel: 1400 } as const;
const hqFrontier = (c: CompanyState): number => {
  const hq = !c.division || c.division === 'hq' ? c.dungeons : c.divisions?.hq ?? c.dungeons;
  return (hq.filter(d => !d.cleared).at(-1) ?? hq.at(-1))?.n ?? 1;
};
/** Gold for one Intel at Head Office now. */
export function intelSellRate(c: CompanyState): number {
  const l = ladderLevel((c.rivalLadder?.best ?? 0) + 1);
  return INTEL_SALE.share * ladderGold(hqFrontier(c), 1) / (INTEL_SALE.tripIntel + ladderIntel(l));
}
/** Gold that selling `amount` Intel pays now. */
export const intelSaleGold = (c: CompanyState, amount: number): number => Math.floor(Math.max(0, Math.floor(amount)) * intelSellRate(c));
/** Sell `amount` Intel (a whole number, 1 to all held; all held is Max) for gold. */
export function sellIntel(c: CompanyState, amount: number): CompanyState {
  const n = Math.floor(amount);
  if (!Number.isFinite(n) || n < 1) throw new Error('Sell at least 1 Intel.');
  if (ladderOn() && n > intelHeld(c)) throw new Error(`You hold ${intelHeld(c)} Intel.`);
  const gold = intelSaleGold(c, n);
  const paid = spendIntel(c, n, `Selling ${n} Intel`);
  return { ...paid, gold: paid.gold + gold };
}
