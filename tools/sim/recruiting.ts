/**
 * Recruiting-economy study (docs/36_RECRUITING_ECONOMY.md). Prototype recruiting options as simulator policies only:
 * nothing here changes an engine default. Each option is a `SimPolicy` built around the engine's own hire/merge rules,
 * plus (for the merge-fee, Exit Interview and pricing options) a temporary patch of a tuning object that `withPatch`
 * restores. Since v0.8 the engine ships D1 (fee base 150) and D2 (Exit Interview, 25%, hold 3); the `v08-before/*`
 * variants patch both back to the pre-v0.8 rules (fee base 250, no vouchers) for before/after comparisons.
 */
import { TUNING, monsterTier } from '../../src/v04/engine/data';
import { EXIT_INTERVIEW, PROMOTE, RARITY_HIRE_MULT } from '../../src/v04/engine/data07';
import { TEMPS } from '../../src/v04/engine/data05';
import { hireCost } from '../../src/v04/engine/economy';
import { exitVouchers, hire, tavernRarities } from '../../src/v04/engine/actions';
import { autoStation, dungeonOf, tempCount } from '../../src/v04/engine/dungeon';
import { bump } from '../../src/v04/engine/lifetime';
import { rollIdentity } from '../../src/v04/engine/names';
import { monsterRarity, rarityIndex } from '../../src/v04/engine/recruit';
import { hireCostFor, lockedByRaid, promoteDonors, promoteFee, promoteMonster, promotionTarget, recruitLevel, uniqueName } from '../../src/v04/engine/roster';
import { tempLevel } from '../../src/v04/engine/shift';
import { hireDiscountPct } from '../../src/v04/engine/careers';
import { talentBonus } from '../../src/v04/engine/talents';
import { hireAt, simulatePacing, type Book, type CrewPolicy, type GoldIn, type GoldOut, type PolicyContext, type SimPolicy } from '../../src/v04/engine/simulate';
import { GOLD_IN, GOLD_OUT } from '../../src/v04/engine/simulate';
import type { CompanyState } from '../../src/v04/engine/company';
import type { MonsterId, MonsterRarity } from '../../src/v04/engine/types';

export const CHECKPOINTS = [0.5, 1, 3, 8, 20] as const;
const DAY = 4 * 3600; // the simulator's Daily Briefing day: 4 h of play

// ---------- option knobs ----------
export interface RecruitOptions {
  /**
   * Merge-focused player ('all', or true): merges any triple it can pay for, before training, and buys tavern copies of
   * its focus type plus any duplicate that completes a triple (price ≤ 60% of gold). 'balanced': merges when the fee is
   * ≤ 50% of gold and buys only triple-completing duplicates at ≤ 30% of gold.
   */
  mergeFocus?: boolean | 'balanced';
  /** Walk-in referral: a free recruit of your focus type every `walkInEvery` seconds of play. */
  walkInEvery?: number;
  /**
   * Exit Interview (shipped in v0.8, docs/36 D2): patches the engine's `EXIT_INTERVIEW` chance per frontier win and the
   * vouchers held. `{ chance: 0 }` turns it off (pre-v0.8). Study players spend vouchers at once on their free pick.
   */
  defect?: { chance: number; cap?: number };
  /** Job Fair: once per day, three recruits of one type for `priceShare` of their three summed hire prices. */
  jobFair?: { priceShare: number; perDay: number };
  /** Duplicate discount: a candidate whose type and rarity you already own costs `pct`% less. */
  dupDiscountPct?: number;
  /** Merger fee: multiplier of the pre-v0.8 base (250; 0.6 = the shipped 150), and the share paid in bones at `bonesPerGold`. */
  mergeFee?: { goldMult: number; bonesShare?: number; bonesPerGold?: number; rankGrowth?: number };
  /** Referral: every Merger brings one free recruit of the merged type at its tier rarity. */
  referralPerMerger?: boolean;
  /** Rarity pricing: hire price = base × rarity multiplier × growth^(rank − 1), independent of head count. */
  rarityPricing?: { base: number; rankGrowth: number };
  /** Head-count cap: the hire price stops growing once `headCap` monsters are on staff (rarity multiplier still applies). */
  headCap?: number;
  /** Temp-to-perm: after a raid, make one temp permanent for `priceShare` of a common hire. */
  tempToPerm?: { priceShare: number };
  crew?: CrewPolicy; temps?: boolean | 'bosses';
}

// ---------- measurements ----------
export interface MergeEvent { at: number; type: MonsterId; from: MonsterRarity; to: MonsterRarity }
export interface Checkpoint {
  hours: number; income: number; out: Record<GoldOut, number>; inBy: Record<GoldIn, number>;
  monsters: number; recruits: number; merges: number; rank: number; frontier: number;
  /** Price of a common hire at the actual head count, and what it would be with every merged-away head still on staff. */
  commonPrice: number; commonPriceNoMerge: number; gold: number; bones: number;
  rarities: Record<MonsterRarity, number>;
}
export interface RunResult {
  seed: string; variant: string; checkpoints: Checkpoint[]; merges: MergeEvent[];
  firstRare: number | null; firstEpic: number | null;
  clearHours: Record<number, number>; monsterHours: Record<number, number>;
  /** Gold the merged-away heads saved on later hires (each hire priced at the head count without merges, less the price paid). */
  mergeSavings: number; freeRecruits: number; vouchersUsed: number; starved3h: number; fill3h: number;
}

const zero = <K extends string>(keys: readonly K[]) => Object.fromEntries(keys.map(k => [k, 0])) as Record<K, number>;

/** Patch tuning objects for the duration of `fn` and restore them afterwards (the economy-audit pattern). */
/** The Merger fee base before v0.8 D1 (docs/36): `mergeFee.goldMult` is relative to it, so 0.6 is the shipped 150. */
export const PRE_V08_FEE_BASE = 250;
export function withPatch<T>(opts: RecruitOptions, fn: () => T): T {
  const saved = JSON.stringify({ PROMOTE, EXIT_INTERVIEW });
  if (opts.mergeFee) {
    PROMOTE.feeBase = Math.round(PRE_V08_FEE_BASE * opts.mergeFee.goldMult * (1 - (opts.mergeFee.bonesShare ?? 0)));
    if (opts.mergeFee.rankGrowth) PROMOTE.feeRankGrowth = opts.mergeFee.rankGrowth;
  }
  if (opts.defect) { EXIT_INTERVIEW.chance = opts.defect.chance; if (opts.defect.cap !== undefined) EXIT_INTERVIEW.cap = opts.defect.cap; }
  try { return fn(); } finally { const back = JSON.parse(saved); Object.assign(PROMOTE, back.PROMOTE); Object.assign(EXIT_INTERVIEW, back.EXIT_INTERVIEW); }
}

/** A recruit added outside the tavern (walk-ins, Job Fair, temp-to-perm), built the way `hire` builds one. */
export function addRecruit(c: CompanyState, type: MonsterId, rarity: MonsterRarity, level: number, key: string): CompanyState {
  const uid = `m:${c.nextUid}`;
  const identity = rollIdentity(type, `${c.seed}:${key}:${c.nextUid}`);
  const m = { uid, type, level, xp: 0, gear: {}, ...identity, name: uniqueName(c, identity.name), rarity };
  return autoStation(bump({ ...c, monsters: [...c.monsters, m], nextUid: c.nextUid + 1 }, 'hires'), uid);
}

const key = (type: MonsterId, rarity: MonsterRarity) => `${type}|${rarity}`;
const counts = (c: CompanyState) => {
  const out = new Map<string, number>();
  for (const m of c.monsters) { const k = key(m.type, monsterRarity(m)); out.set(k, (out.get(k) ?? 0) + 1); }
  return out;
};
/** Merge progress of a type: copies weighted by 3^rarity (an epic needs 27 commons' worth). */
const progress = (c: CompanyState, type: MonsterId) => c.monsters.filter(m => m.type === type && promotionTarget(monsterRarity(m)))
  .reduce((t, m) => t + 3 ** rarityIndex(monsterRarity(m)), 0);
/** The type a merge-focused player builds toward an epic: the most merge progress (ties by id). */
export function focusType(c: CompanyState): MonsterId | null {
  const types = [...new Set(c.monsters.filter(m => promotionTarget(monsterRarity(m))).map(m => m.type))].sort();
  let best: MonsterId | null = null, score = -1;
  for (const t of types) { const p = progress(c, t); if (p > score) { best = t; score = p; } }
  return best;
}

/** Run one variant on one seed for `hours` and collect the study's measurements. */
export function runRecruiting(seed: string, hours: number, variant: string, opts: RecruitOptions): RunResult {
  return withPatch(opts, () => {
    const merges: MergeEvent[] = [];
    const inBy = zero(GOLD_IN), outBy = zero(GOLD_OUT);
    const checkpoints: Checkpoint[] = [];
    let next = 0, mergeCount = 0, savings = 0, free = 0, vouchersEarned = 0, lastWalkIn = 0;
    const fairDays = new Map<number, number>();
    let last: CompanyState | null = null;
    const snap = (c: CompanyState, at: number) => {
      while (next < CHECKPOINTS.length && at >= CHECKPOINTS[next]! * 3600) {
        const rarities = zero(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'] as MonsterRarity[]);
        for (const m of c.monsters) rarities[monsterRarity(m)] += 1;
        checkpoints.push({
          hours: CHECKPOINTS[next]!, income: GOLD_IN.reduce((t, k) => t + inBy[k], 0), inBy: { ...inBy }, out: { ...outBy },
          monsters: c.monsters.length, recruits: c.stats?.hires ?? 0, merges: mergeCount, rank: c.rank,
          frontier: c.dungeons.filter(d => !d.cleared).at(-1)?.n ?? c.dungeons.length,
          commonPrice: hireCost(c.monsters.length), commonPriceNoMerge: hireCost(c.monsters.length + 2 * mergeCount),
          gold: Math.round(c.gold), bones: Math.round(c.bones), rarities,
        });
        next += 1;
      }
    };
    /** Rarity rises between two states are Mergers (the simulated player has no other way up). */
    const diff = (c: CompanyState, at: number) => {
      if (last) {
        const before = new Map(last.monsters.map(m => [m.uid, rarityIndex(monsterRarity(m))]));
        for (const m of c.monsters) {
          const was = before.get(m.uid);
          if (was !== undefined && rarityIndex(monsterRarity(m)) > was) { merges.push({ at: at / 3600, type: m.type, from: monsterRarity(last.monsters.find(x => x.uid === m.uid)!), to: monsterRarity(m) }); mergeCount += 1; }
        }
      }
      last = c;
    };
    const bonesFee = (c: CompanyState, rarity: MonsterRarity) => {
      const f = opts.mergeFee;
      if (!f?.bonesShare) return 0;
      // feeBase was cut to the gold share; the bones share is the same amount again scaled to bones.
      const goldPart = promoteFee(c, rarity);
      return Math.round(goldPart / (1 - f.bonesShare) * f.bonesShare * (f.bonesPerGold ?? 1));
    };
    /** Merge every triple it can pay for (focused: any fee ≤ gold; shipped: fee < half the gold), best monster kept. */
    const mergeAll = (c: CompanyState, share: number): CompanyState => {
      for (let guard = 0; guard < 60; guard++) {
        const keep = [...c.monsters].sort((a, b) => b.level - a.level).find(m => !lockedByRaid(c, m.uid) && promotionTarget(monsterRarity(m))
          && promoteDonors(c, m.uid).length >= 2 && promoteFee(c, monsterRarity(m)) <= c.gold * share && bonesFee(c, monsterRarity(m)) <= c.bones);
        if (!keep) break;
        const bones = bonesFee(c, monsterRarity(keep));
        try { c = promoteMonster(c, keep.uid, promoteDonors(c, keep.uid).slice(0, 2).map(m => m.uid)); } catch { break; }
        c = { ...c, bones: c.bones - bones };
      }
      return c;
    };
    const fee = (c: CompanyState, before: CompanyState, book: Book) => { book('merge', before.gold - c.gold); return c; };
    const priceOf = (c: CompanyState, i: number): number => {
      const type = c.tavern.candidates[i]!, rarity = tavernRarities(c)[i]!;
      const discount = (1 - hireDiscountPct(c) / 100) * talentBonus(c).hireCostMult; // careers + Strategy Board, as hireCostFor
      let p = !opts.rarityPricing ? hireCostFor(c, type, rarity)
        : c.monsters.length < TUNING.freeHires ? 0
        : Math.round(opts.rarityPricing.base * RARITY_HIRE_MULT[rarity] * opts.rarityPricing.rankGrowth ** (c.rank - 1) * discount);
      if (opts.headCap && c.monsters.length > opts.headCap) p = Math.round(p / TUNING.hireGrowth ** (c.monsters.length - opts.headCap));
      if (opts.dupDiscountPct && c.monsters.some(m => m.type === type && monsterRarity(m) === rarity)) p = Math.round(p * (1 - opts.dupDiscountPct / 100));
      return p;
    };
    const customPrice = !!(opts.rarityPricing || opts.dupDiscountPct || opts.headCap);
    /** Hire candidate i at the policy's price (or `price`). */
    const take = (c: CompanyState, i: number, book: Book, price = customPrice ? priceOf(c, i) : undefined): CompanyState | null => {
      try { const out = hireAt(c, i, price); book('hire', c.gold - out.gold); return out; } catch { return null; }
    };
    /** The tavern candidate a player would take for free: one completing a triple, else the focus type, else the highest rarity. */
    const freePick = (c: CompanyState): number => {
      const have = counts(c), f = focusType(c), rar = tavernRarities(c);
      const score = (i: number) => { const type = c.tavern.candidates[i]!, r = rar[i]!;
        return ((have.get(key(type, r)) ?? 0) % 3 === 2 ? 100 : 0) + (type === f ? 50 : 0) + rarityIndex(r) * 10; };
      return [0, 1, 2].filter(i => c.tavern.candidates[i]).sort((a, b) => score(b) - score(a))[0]!;
    };
    const policy: SimPolicy = {
      onBook: (kind: GoldIn | GoldOut, amount: number) => {
        if ((GOLD_IN as readonly string[]).includes(kind)) inBy[kind as GoldIn] += amount; else outBy[kind as GoldOut] += amount;
        if (kind === 'hire' && amount > 0 && mergeCount > 0 && last) savings += amount * (TUNING.hireGrowth ** (2 * mergeCount) - 1);
      },
      hirePrice: customPrice ? priceOf : undefined,
      beforeSpend: (c: CompanyState, ctx: PolicyContext) => {
        diff(c, ctx.seconds); snap(c, ctx.seconds);
        // Study players (merge habits) spend Exit Interview vouchers at once on their free pick; the shipped policy
        // player (no merge habit) uses the engine simulator's own voucher rule in `spend`.
        if (opts.mergeFocus) for (let guard = 0; guard < 3 && exitVouchers(c) > 0; guard++) { try { c = hire(c, freePick(c), { voucher: true }); } catch { break; } }
        const focus = focusType(c);
        if (opts.walkInEvery && focus && ctx.seconds - lastWalkIn >= opts.walkInEvery) {
          lastWalkIn = ctx.seconds; free += 1;
          c = addRecruit(c, focus, monsterTier(focus), recruitLevel(c, 'tavern'), 'walk-in');
        }
        if (opts.jobFair && focus && c.rank >= 2) {
          const day = Math.floor(ctx.seconds / DAY), used = fairDays.get(day) ?? 0;
          const n = c.monsters.length, mult = RARITY_HIRE_MULT[monsterTier(focus)];
          const price = Math.round(opts.jobFair.priceShare * mult * (hireCost(n) + hireCost(n + 1) + hireCost(n + 2)));
          if (used < opts.jobFair.perDay && price <= c.gold * 0.6) {
            fairDays.set(day, used + 1);
            c = { ...c, gold: c.gold - price }; ctx.book('hire', price);
            for (let k = 0; k < 3; k++) c = addRecruit(c, focus, monsterTier(focus), recruitLevel(c, 'tavern'), `job-fair-${k}`);
          }
        }
        if (!opts.mergeFocus) return c;
        const balanced = opts.mergeFocus === 'balanced';
        for (let guard = 0; guard < 40; guard++) {
          const before = c;
          c = fee(mergeAll(c, balanced ? 0.5 : 1), before, ctx.book);
          // Buy a tavern duplicate that completes a triple, or any copy of the focus type.
          const have = counts(c), f = focusType(c);
          const rar = tavernRarities(c);
          const pick = c.tavern.candidates.map((type, i) => ({ type, i, r: rar[i]! }))
            .filter(({ type, r }) => promotionTarget(r) && ((have.get(key(type, r)) ?? 0) % 3 === 2 || (!balanced && type === f)))
            .find(({ i }) => { const p = customPrice ? priceOf(c, i) : hireCostFor(c, c.tavern.candidates[i]!, rar[i]); return p <= c.gold * (balanced ? 0.3 : 0.6); });
          if (!pick) break;
          const hired = take(c, pick.i, ctx.book);
          if (!hired) break;
          c = hired;
        }
        return c;
      },
      // Gold is booked by spend's own tracker ('merge'); bones are settled inside mergeAll. Shipped player: shipped merge.
      merge: opts.mergeFocus || opts.mergeFee ? (c: CompanyState) => mergeAll(c, opts.mergeFocus && opts.mergeFocus !== 'balanced' ? 1 : 0.5) : undefined,
      afterRaid: (c: CompanyState, ctx) => {
        const before = merges.length;
        diff(c, ctx.seconds); snap(c, ctx.seconds);
        if (opts.referralPerMerger) for (const e of merges.slice(before)) { c = addRecruit(c, e.type, monsterTier(e.type), recruitLevel(c, 'tavern'), 'referral'); free += 1; }
        if (opts.referralPerMerger) last = c;
        const d = dungeonOf(c, ctx.n);
        // v0.8: the engine rolls Exit Interviews itself (frontier wins only); the study only counts them.
        if (c.lastOutcome?.exitVoucher) vouchersEarned += 1;
        if (opts.tempToPerm && tempCount(d, c) > 0) {
          const f = focusType(c);
          const pool = TEMPS.types as readonly MonsterId[];
          const have = counts(c);
          const type = (f && pool.includes(f) ? f : [...pool].sort((a, b) => (have.get(key(b, 'common')) ?? 0) % 3 - (have.get(key(a, 'common')) ?? 0) % 3)[0])!;
          const n = opts.headCap ? Math.min(c.monsters.length, opts.headCap) : c.monsters.length;
          const price = Math.round(opts.tempToPerm.priceShare * hireCost(n) * (1 - hireDiscountPct(c) / 100) * talentBonus(c).hireCostMult);
          if (price <= c.gold * 0.6) { c = { ...c, gold: c.gold - price }; ctx.book('hire', price); c = addRecruit(c, type, 'common', tempLevel(c), 'temp-to-perm'); }
        }
        return c;
      },
    };
    const report = simulatePacing(seed, hours, { crew: opts.crew ?? 'roaming', temps: opts.temps ?? false, policy });
    // Vouchers spent = earned less still held (each one a free recruit).
    const vouchersUsed = vouchersEarned - exitVouchers(report.company);
    free += vouchersUsed;
    diff(report.company, report.hours * 3600);
    snap(report.company, Infinity);
    const first = (to: MonsterRarity) => merges.find(e => rarityIndex(e.to) >= rarityIndex(to))?.at ?? null;
    const h3 = report.perHour.slice(0, 3), sec = h3.reduce((t, h) => t + h.seconds, 0) || 1;
    return {
      seed, variant, checkpoints, merges, firstRare: first('rare'), firstEpic: first('epic'),
      clearHours: report.clearHours, monsterHours: report.monsterHours, mergeSavings: Math.round(savings), freeRecruits: free, vouchersUsed,
      starved3h: h3.reduce((t, h) => t + h.starvedSeconds, 0) / sec,
      fill3h: 1 - h3.reduce((t, h) => t + h.unstaffed * h.seconds, 0) / Math.max(1, h3.reduce((t, h) => t + h.desks * h.seconds, 0)),
    };
  });
}

// ---------- variants ----------
export interface StudyVariant { name: string; note: string; opts: RecruitOptions }
const MF: RecruitOptions = { mergeFocus: true };
/** The recommended package (docs/36 §6): Merger fee base 250 → 150, Exit Interview vouchers at 25% per frontier win (hold 3). */
export const PACKAGE: RecruitOptions = { mergeFee: { goldMult: 0.6 }, defect: { chance: 0.25, cap: 3 } };
/** Tested and rejected (docs/36 §7): fee base 150, temp-to-perm at 50% of a common hire, head-count price capped at 40. */
export const CAP_PACKAGE: RecruitOptions = { mergeFee: { goldMult: 0.6 }, tempToPerm: { priceShare: 0.5 }, headCap: 40, temps: 'bosses' };
/** Pre-v0.8 rules (docs/36 was measured on them): fee base 250 and no Exit Interview. Every doc 36 variant starts here. */
export const PRE_V08: RecruitOptions = { mergeFee: { goldMult: 1 }, defect: { chance: 0 } };
const DOC36_VARIANTS: StudyVariant[] = [
  { name: 'current', note: 'shipped policy player (merges only when the fee is under half the gold left after spending)', opts: {} },
  { name: 'merge-balanced', note: 'merges when the fee is ≤ 50% of gold (before training); buys only triple-completing duplicates at ≤ 30% of gold', opts: { mergeFocus: 'balanced' } },
  { name: 'merge-focus', note: 'merges every triple it can pay for; buys tavern duplicates toward triples', opts: MF },
  { name: 'A-walkin-2h', note: 'MF + a free walk-in of the focus type every 2 h of play', opts: { ...MF, walkInEvery: 2 * 3600 } },
  { name: 'A-walkin-1h', note: 'MF + a free walk-in of the focus type every 1 h of play', opts: { ...MF, walkInEvery: 3600 } },
  { name: 'B-defect-15', note: 'MF + 15% per frontier win: one free tavern hire (hold 3)', opts: { ...MF, defect: { chance: 0.15, cap: 3 } } },
  { name: 'A-referral', note: 'MF + every Merger brings a free recruit of the merged type', opts: { ...MF, referralPerMerger: true } },
  { name: 'B-defect-25', note: 'MF + 25% per frontier win: a voucher for one free tavern hire (hold 3)', opts: { ...MF, defect: { chance: 0.25, cap: 3 } } },
  { name: 'C-jobfair-67', note: 'MF + Job Fair: 3 of the focus type for 2/3 of their summed price, once a day (rank 3+)', opts: { ...MF, jobFair: { priceShare: 2 / 3, perDay: 1 } } },
  { name: 'D-dup-50', note: 'MF + duplicates (type and rarity already owned) 50% off', opts: { ...MF, dupDiscountPct: 50 } },
  { name: 'D-dup-30', note: 'MF + duplicates 30% off', opts: { ...MF, dupDiscountPct: 30 } },
  { name: 'E-fee-50', note: 'MF + Merger fee halved (feeBase 250 → 125)', opts: { ...MF, mergeFee: { goldMult: 0.5 } } },
  { name: 'E-fee-60', note: 'MF + Merger fee base 250 → 150', opts: { ...MF, mergeFee: { goldMult: 0.6 } } },
  { name: 'E-rank-130', note: 'MF + Merger fee rank growth 1.42 → 1.30', opts: { ...MF, mergeFee: { goldMult: 1, rankGrowth: 1.3 } } },
  { name: 'E-fee-bones', note: 'MF + Merger fee half gold, half bones (1 bone per gold)', opts: { ...MF, mergeFee: { goldMult: 1, bonesShare: 0.5, bonesPerGold: 1 } } },
  { name: 'F-rarity-price', note: 'MF + hire price 50 × rarity × 1.5^(rank−1), no head-count growth', opts: { ...MF, rarityPricing: { base: 50, rankGrowth: 1.5 } } },
  { name: 'G-temp-perm/sticky', note: 'sticky MF + boss temps; one temp made permanent per raid for 50% of a common hire', opts: { ...MF, crew: 'sticky', temps: 'bosses', tempToPerm: { priceShare: 0.5 } } },
  { name: 'merge-focus/sticky', note: 'sticky MF + boss temps (control for G)', opts: { ...MF, crew: 'sticky', temps: 'bosses' } },
  // The recommended package on each player habit.
  { name: 'PKG/current', note: 'package, shipped policy player (no extra merging)', opts: { ...PACKAGE } },
  { name: 'PKG/balanced', note: 'package, balanced merger', opts: { ...PACKAGE, mergeFocus: 'balanced' } },
  { name: 'PKG/merge-focus', note: 'package, merge-focused player', opts: { ...PACKAGE, mergeFocus: true } },
  { name: 'PKG/sticky', note: 'package, sticky merge-focused player with boss temps', opts: { ...PACKAGE, mergeFocus: true, crew: 'sticky', temps: 'bosses' } },
  { name: 'PKG+G/sticky', note: 'package + temp-to-perm at 50%, sticky merge-focused with boss temps', opts: { ...PACKAGE, mergeFocus: true, crew: 'sticky', temps: 'bosses', tempToPerm: { priceShare: 0.5 } } },
  { name: 'balanced/sticky', note: 'sticky balanced merger with boss temps (control)', opts: { mergeFocus: 'balanced', crew: 'sticky', temps: 'bosses' } },
  { name: 'PKG/balanced-sticky', note: 'package, sticky balanced merger with boss temps', opts: { ...PACKAGE, mergeFocus: 'balanced', crew: 'sticky', temps: 'bosses' } },
  // Second round: the head-count cap, a fee + temp-to-perm + cap package (rejected), and boss-temp controls.
  { name: 'current/sticky', note: 'shipped policy player, sticky crews, boss temps', opts: { crew: 'sticky', temps: 'bosses' } },
  { name: 'H-cap40/sticky', note: 'sticky MF + boss temps; hire price stops growing at 40 on staff', opts: { ...MF, crew: 'sticky', temps: 'bosses', headCap: 40 } },
  { name: 'H-cap40/current-sticky', note: 'shipped policy, sticky, boss temps; price capped at 40 on staff', opts: { crew: 'sticky', temps: 'bosses', headCap: 40 } },
  { name: 'CAP/current', note: 'fee 150 + temp-to-perm + cap 40, shipped policy player (roaming, boss temps)', opts: { ...CAP_PACKAGE } },
  { name: 'CAP/balanced', note: 'fee 150 + temp-to-perm + cap 40, balanced merger (roaming, boss temps)', opts: { ...CAP_PACKAGE, mergeFocus: 'balanced' } },
  { name: 'CAP/merge-focus', note: 'fee 150 + temp-to-perm + cap 40, merge-focused (roaming, boss temps)', opts: { ...CAP_PACKAGE, mergeFocus: true } },
  { name: 'CAP/current-sticky', note: 'fee 150 + temp-to-perm + cap 40, shipped policy, sticky', opts: { ...CAP_PACKAGE, crew: 'sticky' } },
  { name: 'CAP/sticky', note: 'fee 150 + temp-to-perm + cap 40, sticky merge-focused', opts: { ...CAP_PACKAGE, mergeFocus: true, crew: 'sticky' } },
  { name: 'CAP/balanced-sticky', note: 'fee 150 + temp-to-perm + cap 40, sticky balanced merger', opts: { ...CAP_PACKAGE, mergeFocus: 'balanced', crew: 'sticky' } },
  { name: 'bosstemps/current', note: 'shipped policy, roaming, boss temps (control for CAP/current)', opts: { temps: 'bosses' } },
  { name: 'bosstemps/balanced', note: 'balanced merger, roaming, boss temps (control)', opts: { mergeFocus: 'balanced', temps: 'bosses' } },
  { name: 'bosstemps/merge-focus', note: 'merge-focused, roaming, boss temps (control)', opts: { ...MF, temps: 'bosses' } },
];
/** The doc 36 variants on pre-v0.8 rules (their own fee or voucher options still win), then the shipped v0.8 engine. */
export const STUDY_VARIANTS: StudyVariant[] = [
  ...DOC36_VARIANTS.map(v => ({ ...v, opts: { ...PRE_V08, ...v.opts } })),
  { name: 'v08/current', note: 'shipped v0.8 rules (fee base 150, Exit Interview 25% hold 3), default policy player', opts: {} },
  { name: 'v08/balanced', note: 'shipped v0.8 rules, balanced merger', opts: { mergeFocus: 'balanced' } },
  { name: 'v08/merge-focus', note: 'shipped v0.8 rules, merge-focused player', opts: { mergeFocus: true } },
];
