/**
 * E5 season-pass data hook (doc 73 §11, T13), for live events stream E3. Data and pure functions only; nothing is sold
 * (the Executive Track is "coming with the app": `executive` is an entitlement flag no web code sets).
 *
 * Shape: one season = one live-events season (7 weeks). 30 tiers; a tier costs 100 Merit. Merit is paid per claimed step
 * of the weekly event track: 40 Merit a step. Catch-up: below the pace line (6 tiers a week, counted from week 1) Merit
 * is doubled until back on it. Rewards are claimed by tier; buying late unlocks every paid reward already reached (the
 * claim just reads the tiers reached). Season end: unclaimed rewards arrive by themselves (`settleSeason`).
 * Free Payroll Track: ~100 gems, two 30-minute Expedites, one cosmetic. Executive Track: ~600 gems, five cosmetics, one
 * Endless layout slot, **no gold of any kind**. PvP effect: none.
 *
 * E3 calls:
 *  - `recordEventSteps(c, seasonId, week, steps)` when the player claims event-track steps;
 *  - `seasonPassView(c, seasonId, week)` for the season card;
 *  - `claimSeasonRewards(c, seasonId)` on "Claim", and `settleSeason(c, seasonId)` when the season ends.
 * Gems are paid into `company.gems`; cosmetics, Expedites and layout slots are filed in the slice (`owned`, `expedites`)
 * for the streams that build them. Rewards are placeholders until doc 72's season tables are final.
 */
import type { CompanyState } from '../company';

export const SEASON_PASS = {
  tiers: 30,
  meritPerTier: 100,
  meritPerStep: 40,
  /** Pace line: tiers a week, from week 1. */
  paceTiersPerWeek: 6,
  catchUpMult: 2,
  weeks: 7,
  /** Most event-track steps a week (doc 72 §8: one 30-step track). */
  stepsPerWeek: 30,
} as const;

export type Track = 'payroll' | 'executive';
export type SeasonReward =
  | { kind: 'gems'; gems: number }
  | { kind: 'expedite'; minutes: number }
  | { kind: 'cosmetic'; id: string; name: string }
  | { kind: 'layoutSlot' };
export interface TierRewards { tier: number; payroll?: SeasonReward; executive: SeasonReward }

const COSMETICS = [
  { tier: 6, id: 'die-skin', name: 'Season die skin' },
  { tier: 12, id: 'nameplate', name: 'Season nameplate' },
  { tier: 18, id: 'uniform', name: 'Season uniform' },
  { tier: 24, id: 'raid-frame', name: 'Season raid frame' },
  { tier: 30, id: 'board-skin', name: 'Season board skin' },
];
/** The 30 tiers. Payroll: 20 gems at 5/10/15/20/25, 30-minute Expedites at 8 and 18, a nameplate at 30. */
export function seasonTiers(seasonId: string): TierRewards[] {
  return Array.from({ length: SEASON_PASS.tiers }, (_, k) => {
    const tier = k + 1;
    const payroll: SeasonReward | undefined = tier % 5 === 0 && tier < 30 ? { kind: 'gems', gems: 20 }
      : tier === 8 || tier === 18 ? { kind: 'expedite', minutes: 30 }
      : tier === 30 ? { kind: 'cosmetic', id: `${seasonId}:payroll-nameplate`, name: 'Payroll nameplate' } : undefined;
    const cos = COSMETICS.find(x => x.tier === tier);
    const executive: SeasonReward = cos ? { kind: 'cosmetic', id: `${seasonId}:${cos.id}`, name: cos.name }
      : tier === 15 ? { kind: 'layoutSlot' } : { kind: 'gems', gems: 25 };
    return { tier, ...(payroll ? { payroll } : {}), executive };
  });
}
export const trackGems = (seasonId: string, track: Track) =>
  seasonTiers(seasonId).reduce((t, r) => { const x = r[track]; return t + (x?.kind === 'gems' ? x.gems : 0); }, 0);

/** One season's progress in the Store slice. */
export interface SeasonPassState {
  merit: number;
  /** Highest tier whose rewards were claimed, per track. */
  claimed: { payroll: number; executive: number };
  /** The Executive Track entitlement (set only by a store purchase, which v1.0 web does not have). */
  executive?: true;
  /** Settled at season end (no more Merit). */
  settled?: true;
  /** Rewards filed for other streams to honour. */
  owned?: string[]; expedites?: number; layoutSlots?: number;
}
const fresh = (): SeasonPassState => ({ merit: 0, claimed: { payroll: 0, executive: 0 } });

export const tiersReached = (merit: number) => Math.min(SEASON_PASS.tiers, Math.floor(Math.max(0, merit) / SEASON_PASS.meritPerTier));
/** The pace line's tier at `week` (1-based). */
export const paceTier = (week: number) => Math.min(SEASON_PASS.tiers, SEASON_PASS.paceTiersPerWeek * Math.max(1, Math.floor(week)));
/** Merit for `steps` claimed steps in `week`: doubled, step by step, while below the pace line. */
export function meritFor(merit: number, week: number, steps: number): number {
  let m = merit;
  const line = paceTier(week) * SEASON_PASS.meritPerTier;
  for (let i = 0; i < steps; i++) m += SEASON_PASS.meritPerStep * (m < line ? SEASON_PASS.catchUpMult : 1);
  return m - merit;
}

const passOf = (c: CompanyState, seasonId: string): SeasonPassState => c.store?.seasons?.[seasonId] ?? fresh();
function withPass(c: CompanyState, seasonId: string, pass: SeasonPassState): CompanyState {
  const store = c.store ?? { v: 1 as const };
  return { ...c, store: { ...store, seasons: { ...(store.seasons ?? {}), [seasonId]: pass } } };
}
const steps = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.min(SEASON_PASS.stepsPerWeek, Math.floor(n))) : 0);

/** E3: the player claimed `n` event-track steps in `week` of `seasonId`. */
export function recordEventSteps(c: CompanyState, seasonId: string, week: number, n: number): CompanyState {
  const pass = passOf(c, seasonId);
  if (pass.settled || steps(n) === 0) return c;
  return withPass(c, seasonId, { ...pass, merit: pass.merit + meritFor(pass.merit, week, steps(n)) });
}

export interface SeasonPassView {
  merit: number; tier: number; paceTier: number; behind: boolean;
  /** Merit into the current tier, out of `meritPerTier`. */
  intoTier: number;
  executive: boolean;
  claimable: { payroll: TierRewards[]; executive: TierRewards[] };
  tiers: TierRewards[];
}
export function seasonPassView(c: CompanyState, seasonId: string, week: number): SeasonPassView {
  const pass = passOf(c, seasonId), tier = tiersReached(pass.merit), tiers = seasonTiers(seasonId);
  return {
    merit: pass.merit, tier, paceTier: paceTier(week), behind: tier < paceTier(week),
    intoTier: tier >= SEASON_PASS.tiers ? SEASON_PASS.meritPerTier : pass.merit % SEASON_PASS.meritPerTier,
    executive: !!pass.executive,
    claimable: {
      payroll: tiers.filter(t => t.tier > pass.claimed.payroll && t.tier <= tier && t.payroll),
      executive: pass.executive ? tiers.filter(t => t.tier > pass.claimed.executive && t.tier <= tier) : [],
    },
    tiers,
  };
}

function grant(c: CompanyState, pass: SeasonPassState, r: SeasonReward): [CompanyState, SeasonPassState] {
  switch (r.kind) {
    case 'gems': return [{ ...c, gems: (c.gems ?? 0) + r.gems }, pass];
    case 'expedite': return [c, { ...pass, expedites: (pass.expedites ?? 0) + 1 }];
    case 'cosmetic': return [c, { ...pass, owned: [...new Set([...(pass.owned ?? []), r.id])] }];
    case 'layoutSlot': return [c, { ...pass, layoutSlots: (pass.layoutSlots ?? 0) + 1 }];
  }
}
/** Claim every reward reached on both tracks (the Executive Track only with the entitlement). */
export function claimSeasonRewards(c: CompanyState, seasonId: string): CompanyState {
  const view = seasonPassView(c, seasonId, 1);
  let pass = passOf(c, seasonId), next = c;
  for (const t of view.claimable.payroll) [next, pass] = grant(next, pass, t.payroll!);
  for (const t of view.claimable.executive) [next, pass] = grant(next, pass, t.executive);
  pass = { ...pass, claimed: { payroll: Math.max(pass.claimed.payroll, view.tier), executive: pass.executive ? Math.max(pass.claimed.executive, view.tier) : pass.claimed.executive } };
  return withPass(next, seasonId, pass);
}
/** Season end: unclaimed rewards arrive by themselves; no more Merit after. Idempotent. */
export function settleSeason(c: CompanyState, seasonId: string): CompanyState {
  if (passOf(c, seasonId).settled) return c;
  const claimed = claimSeasonRewards(c, seasonId);
  return withPass(claimed, seasonId, { ...passOf(claimed, seasonId), settled: true });
}

const whole = (x: unknown, max = Number.MAX_SAFE_INTEGER) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? Math.min(max, Math.floor(x)) : 0);
/** Keep well-formed seasons only (absent stays absent). */
export function repairSeasons(raw: unknown): Record<string, SeasonPassState> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, SeasonPassState> = {};
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object' || Array.isArray(v) || id.length > 64) continue;
    const p = v as Record<string, unknown>, cl = (p.claimed ?? {}) as Record<string, unknown>;
    const owned = Array.isArray(p.owned) ? [...new Set(p.owned.filter((x): x is string => typeof x === 'string'))] : [];
    out[id] = {
      merit: whole(p.merit, SEASON_PASS.tiers * SEASON_PASS.meritPerTier * 10),
      claimed: { payroll: whole(cl.payroll, SEASON_PASS.tiers), executive: whole(cl.executive, SEASON_PASS.tiers) },
      ...(p.executive === true ? { executive: true as const } : {}), ...(p.settled === true ? { settled: true as const } : {}),
      ...(owned.length ? { owned } : {}), ...(whole(p.expedites) ? { expedites: whole(p.expedites) } : {}), ...(whole(p.layoutSlots) ? { layoutSlots: whole(p.layoutSlots) } : {}),
    };
  }
  return Object.keys(out).length ? out : undefined;
}
