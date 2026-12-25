/**
 * ChatGPT queue item 25 (docs/63 §2), taken over by Claude: candidate Auto-pick policies for Competitor Analysis, on
 * the SHIPPED engine (src/v04/engine/siteVisit.ts `autoScore`), for tools/sim/siteVisit.ts `study`'s `pick` option.
 * Every draw is the visit's own seeded stream (`createRng(v.seed, …)`), so a visit replays from its seed.
 *
 * - `greedyPick`: Auto as it shipped in P7–P11 (the best score, ties within AUTO_NEAR broken by the hand's stream).
 * - `softmaxPick(T)`: a score-weighted pick: P(card) ∝ exp(score / T) over the hand. A Merger (score 200) and the
 *   class signatures are never gambled away: anything Auto scores ≥ 150 is taken as before; the reroll rule is
 *   unchanged (best < 40 and a Revise left).
 * - `setPick(bonus, T)`: "prefer the set you're building": +bonus to a passive for each member of its policy set you
 *   already own (the sets tier at 2, 3 and 4), then the softmax (T = 0: the greedy rule).
 */
import { createRng } from '../../../src/engine/rng';
import { AUTO_NEAR, autoScore, type SiteVisitState } from '../../../src/v04/engine/siteVisit';
import { visitCard } from '../../../src/v04/engine/siteVisitData';
import type { PickPolicy } from '../siteVisit';

const stream = (v: SiteVisitState, tag: string) => createRng(v.seed, `${tag}:${v.day}:${v.offerN}:${v.picks.length}`).nextFloat();

/** The scores a policy sees for the hand: Auto's own, plus an optional set lean. */
export function setLean(v: SiteVisitState, id: string, bonus: number): number {
  const set = visitCard(id)?.set;
  if (!set || !bonus) return 0;
  const have = Object.keys(v.owned).filter(k => k !== id && visitCard(k)?.set === set).length;
  return bonus * have;
}
const scores = (v: SiteVisitState, bonus = 0) => (v.offer ?? []).map(id => autoScore(v, id) + setLean(v, id, bonus));

/** Auto as shipped (P7–P11). */
export const greedyPick: PickPolicy = v => {
  const s = scores(v);
  if (!s.length) return 0;
  let best = 0;
  s.forEach((x, i) => { if (x > s[best]!) best = i; });
  if (s[best]! < 40 && v.rerolls > 0) return 'reroll';
  const near = s.map((x, i) => ({ i, x })).filter(o => o.x >= s[best]! - AUTO_NEAR && o.x < 150);
  return near.length > 1 ? near[Math.floor(stream(v, 'sv-auto') * near.length)]!.i : best;
};

/** A softmax over the hand's scores at temperature T (T ≤ 0 = greedy). */
export function weightedIndex(s: number[], T: number, u: number): number {
  let best = 0;
  s.forEach((x, i) => { if (x > s[best]!) best = i; });
  if (T <= 0 || s[best]! >= 150) return best;
  const w = s.map(x => Math.exp((x - s[best]!) / T));
  const total = w.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let i = 0; i < w.length; i++) { acc += w[i]! / total; if (u < acc) return i; }
  return w.length - 1;
}
export const softmaxPick = (T: number, bonus = 0): PickPolicy => v => {
  const s = scores(v, bonus);
  if (!s.length) return 0;
  const top = Math.max(...s);
  if (top < 40 && v.rerolls > 0) return 'reroll';
  if (T <= 0) { // greedy with the shipped tie-break, on the leaned scores
    const near = s.map((x, i) => ({ i, x })).filter(o => o.x >= top - AUTO_NEAR && o.x < 150);
    return near.length > 1 ? near[Math.floor(stream(v, 'sv-auto') * near.length)]!.i : s.indexOf(top);
  }
  return weightedIndex(s, T, stream(v, 'sv-auto'));
};
export const setPick = (bonus: number, T = 0): PickPolicy => softmaxPick(T, bonus);

/**
 * "Commit to a plan": each visit's Auto draws one policy set and one department from the visit's own stream at the
 * first pick (the same visit always draws the same plan), then leans towards them: +setBonus to that set's members,
 * +deptBonus to that department's actives, on top of the owned-member set lean. Visits pursue different coherent
 * builds by construction, so no single card rides every winning build.
 */
import { SET_IDS } from '../../../src/v04/engine/siteVisitData';
const DEPTS = ['paperwork', 'facilities', 'compliance'] as const;
export const planOf = (v: Pick<SiteVisitState, 'seed'>) => {
  const rng = createRng(v.seed, 'sv-auto-plan');
  return { set: SET_IDS[Math.floor(rng.nextFloat() * SET_IDS.length)]!, dept: DEPTS[Math.floor(rng.nextFloat() * DEPTS.length)]! };
};
export const planPick = (setBonus: number, deptBonus: number, lean = 0, T = 0): PickPolicy => v => {
  const plan = planOf(v);
  const s = (v.offer ?? []).map(id => { const c = visitCard(id); return autoScore(v, id) + setLean(v, id, lean) + (c?.set === plan.set ? setBonus : 0) + (c?.active && c.dept === plan.dept ? deptBonus : 0); });
  if (!s.length) return 0;
  const top = Math.max(...s);
  if (top < 40 && v.rerolls > 0) return 'reroll';
  if (T > 0) return weightedIndex(s, T, stream(v, 'sv-auto'));
  const near = s.map((x, i) => ({ i, x })).filter(o => o.x >= top - AUTO_NEAR && o.x < 150);
  return near.length > 1 ? near[Math.floor(stream(v, 'sv-auto') * near.length)]!.i : s.indexOf(top);
};

/**
 * "Commit to a plan", by active: the plan is one policy set and one of the twelve actives (the visit's own stream, at
 * its first pick). +setBonus to the set's members, +activeBonus to the plan's active (to take it and to level it),
 * +deptBonus to the other actives of its department, then the owned-member set lean.
 */
import { VISIT_CARDS } from '../../../src/v04/engine/siteVisitData';
const ACTIVES = VISIT_CARDS.filter(c => c.group === 'active').map(c => c.id).sort();
export const planActiveOf = (v: Pick<SiteVisitState, 'seed'>) => {
  const rng = createRng(v.seed, 'sv-auto-plan');
  return { set: SET_IDS[Math.floor(rng.nextFloat() * SET_IDS.length)]!, active: ACTIVES[Math.floor(rng.nextFloat() * ACTIVES.length)]! };
};
export const planActivePick = (setBonus: number, activeBonus: number, lean = 0, deptBonus = 0): PickPolicy => v => {
  const plan = planActiveOf(v);
  const dept = visitCard(plan.active)?.dept;
  const s = (v.offer ?? []).map(id => {
    const c = visitCard(id);
    return autoScore(v, id) + setLean(v, id, lean) + (c?.set === plan.set ? setBonus : 0) + (id === plan.active ? activeBonus : c?.active && c.dept === dept ? deptBonus : 0);
  });
  if (!s.length) return 0;
  const top = Math.max(...s);
  if (top < 40 && v.rerolls > 0) return 'reroll';
  const near = s.map((x, i) => ({ i, x })).filter(o => o.x >= top - AUTO_NEAR && o.x < 150);
  return near.length > 1 ? near[Math.floor(stream(v, 'sv-auto') * near.length)]!.i : s.indexOf(top);
};

/**
 * The general lean (one policy, every knob): a plan drawn at the first pick from the visit's own stream (a set and an
 * active), +planSet to the set's members, +planActive to the plan's active, +planDept to the other actives of its
 * department, +setLean per owned member of a card's set, then a softmax at T (T = 0: the shipped greedy rule).
 * Name: `k:s30,a20,d0,l5,t8` (any key may be left out; 0 by default).
 */
export interface Lean { planSet: number; planActive: number; planDept: number; setLean: number; T: number; /** Taken off an active outside the plan's department (not yet owned). */ offPlan?: number; /** A per-visit taste: each card ±taste, fixed for the visit (its own stream). */ taste?: number; /** Deeper, not wider: + this to an active you already hold. */ deep?: number }
export const leanScores = (v: SiteVisitState, k: Lean) => {
  const plan = k.planSet || k.planActive || k.planDept ? planActiveOf(v) : null;
  const dept = plan ? visitCard(plan.active)?.dept : undefined;
  return (v.offer ?? []).map(id => {
    const c = visitCard(id);
    const base = autoScore(v, id);
    if (base >= 150) return base;
    return base + (k.deep && c?.active && v.owned[id] ? k.deep : 0) + (k.taste ? k.taste * (2 * createRng(v.seed, `sv-auto-taste:${id}`).nextFloat() - 1) : 0) + setLean(v, id, k.setLean) + (plan && c?.set === plan.set ? k.planSet : 0)
      + (plan && id === plan.active ? k.planActive : plan && c?.active && c.dept === dept ? k.planDept : 0)
      - (plan && c?.active && id !== plan.active && c.dept !== dept && !v.owned[id] ? k.offPlan ?? 0 : 0);
  });
};
export const leanPick = (k: Lean): PickPolicy => v => {
  const s = leanScores(v, k);
  if (!s.length) return 0;
  const top = Math.max(...s);
  if (top < 40 && v.rerolls > 0) return 'reroll';
  if (k.T > 0) return weightedIndex(s, k.T, stream(v, 'sv-auto'));
  const near = s.map((x, i) => ({ i, x })).filter(o => o.x >= top - AUTO_NEAR && o.x < 150);
  return near.length > 1 ? near[Math.floor(stream(v, 'sv-auto') * near.length)]!.i : s.indexOf(top);
};
export function parseLean(name: string): Lean | null {
  if (!name.startsWith('k:')) return null;
  const k: Lean = { planSet: 0, planActive: 0, planDept: 0, setLean: 0, T: 0 };
  const keys: Record<string, keyof Lean> = { s: 'planSet', a: 'planActive', d: 'planDept', l: 'setLean', t: 'T', o: 'offPlan', j: 'taste', e: 'deep' };
  for (const part of name.slice(2).split('_')) { const m = /^([sadltoje])(\d+(?:\.\d+)?)$/.exec(part); if (!m) throw new Error(`bad lean ${name}`); k[keys[m[1]!]!] = Number(m[2]); }
  return k;
}
