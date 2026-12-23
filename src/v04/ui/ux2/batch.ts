// v1.0 UX pass 2 (readiness audit #6, #8; change 20261225-claude-v1-ux-001): one-tap batches over the engine's own
// actions. Nothing here changes a rule, price or rate: each batch is the same buyAttribute / hire / upgradeTile / station
// calls the screens already make, repeated, so "Train Grit ×9" becomes one tap and Get Stronger can name real spends.
import { buyAttribute, exitVouchers, hire, hirePrice } from '../../engine/actions';
import { postIdle } from '../../engine/advice';
import type { CompanyState } from '../../engine/company';
import { CONTENT } from '../../engine/content';
import { trapText } from '../../engine/content05';
import { roomName } from '../../engine/content07';
import { EXIT_INTERVIEW } from '../../engine/data07';
import { dungeonOf, emptyDesks, stationedIn, upgradePrice, upgradeTile } from '../../engine/dungeon';
import { attributeCost, canPromote, rankCap } from '../../engine/economy';
import { abbreviate } from '../../engine/format';
import { hireCostFor } from '../../engine/roster';
import { tavernRarities } from '../../engine/actions';
import { idleMonsters } from '../../engine/staffing';
import { CORES, type CoreId } from '../../engine/types';
import { MAX_RANK } from '../../engine/data';
import { reviewRaids } from '../../engine/data05';

export const coreName = (id: CoreId) => CONTENT.company.attributes.find(a => a.id === id)?.name ?? id;
const safe = (fn: (c: CompanyState) => CompanyState) => (c: CompanyState): CompanyState => { try { return fn(c); } catch { return c; } };

// ---------- training ----------
export interface TrainBatch { company: CompanyState; levels: number; gold: number; /** every attribute reaches this level (the batch's target) */ to: number; free: boolean }
/**
 * Buy training levels lowest attribute first (the cheapest first, and the path to promotion, which needs all five at the
 * rank cap). It aims for the highest level T it can raise every attribute to; if not even one full round is
 * affordable it buys what it can, lowest first. `freeOnly` buys only levels that cost nothing. Null when nothing to buy.
 */
export function trainBatch(c: CompanyState, opts: { freeOnly?: boolean } = {}): TrainBatch | null {
  const cap = rankCap(c.rank);
  let next = c, levels = 0;
  if (opts.freeOnly) {
    // Every level that costs nothing (the first of each attribute), in one tap.
    for (let guard = 0; guard < 5 * cap; guard++) {
      const core = CORES.find(k => next.attributes[k] + 1 <= cap && attributeCost(next.attributes[k] + 1, c.rank) === 0);
      if (!core) break;
      try { next = buyAttribute(next, core); levels++; } catch { break; }
    }
  } else {
    const min0 = Math.min(...CORES.map(k => c.attributes[k]));
    if (min0 >= cap && CORES.every(k => c.attributes[k] >= cap)) return null;
    const costTo = (t: number) => CORES.reduce((sum, k) => { let s = 0; for (let l = c.attributes[k] + 1; l <= t; l++) s += attributeCost(l, c.rank); return sum + s; }, 0);
    // Lead call (docs/43): one tap spends at most half the gold, but always at least one level the player can afford.
    const budget = Math.floor(c.gold / 2);
    let target = min0; // no full round affordable: buy lowest first while the budget lasts
    for (let t = cap; t > min0; t--) if (costTo(t) <= budget) { target = t; break; }
    for (let guard = 0; guard < 5 * cap; guard++) {
      const core = [...CORES].sort((a, b) => next.attributes[a] - next.attributes[b])[0]!;
      const lv = next.attributes[core] + 1;
      if (lv > cap || (target > min0 && lv > target)) break;
      const price = attributeCost(lv, c.rank);
      if (price > next.gold || (levels > 0 && c.gold - next.gold + price > budget)) break;
      try { next = buyAttribute(next, core); levels++; } catch { break; }
    }
  }
  if (!levels) return null;
  const to = Math.min(...CORES.map(k => next.attributes[k]));
  return { company: next, levels, gold: c.gold - next.gold, to, free: c.gold === next.gold };
}
export const applyTrainBatch = (freeOnly = false) => safe(c => trainBatch(c, { freeOnly })?.company ?? c);

/** The promotion path in one line: "Promotion: all five at Lv 10 (3 of 5 there)". Null at the top rank. */
export function promotionPath(c: CompanyState): { line: string; atCap: number; cap: number; ready: boolean } | null {
  if (c.rank >= MAX_RANK) return null;
  const cap = rankCap(c.rank), atCap = CORES.filter(k => c.attributes[k] >= cap).length;
  const ready = canPromote(c.attributes, c.rank);
  const short = CORES.filter(k => c.attributes[k] < cap).map(k => `${coreName(k)} ${c.attributes[k]}`).join(', ');
  const wins = Math.max(0, reviewRaids(c.rank) - c.counters.raidsWon);
  return { atCap, cap, ready, line: ready ? (wins > 0 ? `All five at Lv ${cap}: promotion to rank ${c.rank + 1} after ${wins} more raid win${wins === 1 ? '' : 's'}.` : `All five at Lv ${cap}: file for promotion to rank ${c.rank + 1}.`)
    : `Promotion to rank ${c.rank + 1}: all five at Lv ${cap} (${atCap} of 5 there${short ? `; ${short}` : ''}).` };
}

// ---------- hiring ----------
/** The cheapest affordable tavern candidate (gold), or null. */
function cheapest(c: CompanyState): { i: number; cost: number } | null {
  const rarities = tavernRarities(c);
  let best: { i: number; cost: number } | null = null;
  c.tavern.candidates.forEach((t, i) => { const cost = hireCostFor(c, t, rarities[i]); if (cost <= c.gold && (!best || cost < best.cost)) best = { i, cost }; });
  return best;
}
/** The priciest candidate a voucher can pay for (a voucher is worth most on the dearest hire), or null. */
function dearest(c: CompanyState): number | null {
  const rarities = tavernRarities(c);
  let best: { i: number; cost: number } | null = null;
  c.tavern.candidates.forEach((t, i) => { const cost = hireCostFor(c, t, rarities[i]); if (cost > 0 && (!best || cost > best.cost)) best = { i, cost }; });
  return best ? (best as { i: number }).i : null;
}
/** Spend every Exit Interview voucher on a hire, then post the break room at dungeon n. */
export function useVouchers(c: CompanyState, n: number): { company: CompanyState; hired: number } {
  let next = c, hired = 0;
  for (let k = exitVouchers(c); k > 0; k--) {
    const i = dearest(next);
    if (i === null) break;
    try { next = hire(next, i, { voucher: true }); hired++; } catch { break; }
  }
  try { next = postIdle(next, n); } catch { /* nothing to post */ }
  return { company: next, hired };
}
/** Hire the cheapest candidates while gold lasts and dungeon n has empty desks (at most `max`), then post them there. */
export function hireForDesks(c: CompanyState, n: number, max = 6): { company: CompanyState; hired: number; gold: number } {
  let next = c, hired = 0;
  const want = Math.min(max, emptyDesks(dungeonOf(c, n), c) - idleMonsters(c).length);
  for (let k = 0; k < want; k++) {
    const pick = cheapest(next);
    if (!pick) break;
    try { next = hire(next, pick.i); hired++; } catch { break; }
  }
  try { next = postIdle(next, n); } catch { /* nothing to post */ }
  return { company: next, hired, gold: c.gold - next.gold };
}

// ---------- the cheapest upgrade (traps count: the engine's crew-power score cannot see them) ----------
export function cheapestUpgrade(c: CompanyState, n: number): { tile: number; cost: number; title: string } | null {
  const d = dungeonOf(c, n);
  let best: { tile: number; cost: number; title: string } | null = null;
  d.tiles.forEach((t, i) => {
    if (t.kind !== 'trap' && t.kind !== 'minion_room') return;
    if (t.kind === 'minion_room' && !(d.rooms[String(i)] ?? []).length) return; // an empty room's level fights nobody
    let cost: number;
    try { cost = upgradePrice(c, n, i); } catch { return; }
    if (!(cost > 0) || cost > c.gold || (best && cost >= best.cost)) return;
    const lv = 'level' in t ? t.level : 1;
    best = { tile: i, cost, title: `Upgrade ${t.kind === 'trap' ? trapText(t.trap ?? 'spikes').name : roomName(d, i)}: Lv ${lv} → ${lv + 1}` };
  });
  return best;
}

// ---------- Get Stronger's extra rows (readiness #6) ----------
export interface ExtraRow { kind: 'vouchers' | 'desks' | 'trainall' | 'cheap'; title: string; detail: string; cost: string | null; apply: (c: CompanyState) => CompanyState }
/**
 * Real spends the engine's crew-power score can miss: Exit Interview vouchers waiting (free hires), empty desks a hire
 * would fill, a round of training, the cheapest trap or room level. Only rows that would do something now.
 */
export function strongerExtras(c: CompanyState, n: number): ExtraRow[] {
  const out: ExtraRow[] = [];
  if (c.raid) return out;
  const v = exitVouchers(c);
  if (v > 0 && c.tavern.candidates.length) {
    const capped = v >= EXIT_INTERVIEW.cap;
    out.push({ kind: 'vouchers', title: `Use ${v} Exit Interview voucher${v === 1 ? '' : 's'}`, cost: null,
      detail: `${v === 1 ? 'A free hire' : `${v} free hires`}, posted at Dungeon ${n}.${capped ? ` You hold the most you can (${v}/${EXIT_INTERVIEW.cap}).` : ''}`,
      apply: safe(x => useVouchers(x, n).company) });
  }
  const d = dungeonOf(c, n);
  const desks = emptyDesks(d, c) - idleMonsters(c).length;
  if (desks > 0 && hirePrice(c) <= c.gold) {
    const sim = hireForDesks(c, n);
    if (sim.hired > 0) out.push({ kind: 'desks', title: `Fill ${sim.hired} empty desk${sim.hired === 1 ? '' : 's'}`, cost: sim.gold > 0 ? `${abbreviate(sim.gold)} gold` : null,
      detail: `Dungeon ${n} has ${desks} empty desk${desks === 1 ? '' : 's'}. Hires the cheapest candidates and posts them here.`, apply: safe(x => hireForDesks(x, n).company) });
  }
  const t = trainBatch(c);
  if (t && t.levels > 1) out.push({ kind: 'trainall', title: `Train ${t.levels} levels (all five to Lv ${t.to})`, cost: t.gold > 0 ? `${abbreviate(t.gold)} gold` : null,
    detail: promotionPath(c)?.line ?? 'Company-wide: every monster gets the bonus.', apply: applyTrainBatch() });
  const up = cheapestUpgrade(c, n);
  if (up) out.push({ kind: 'cheap', title: up.title, cost: `${abbreviate(up.cost)} gold`, detail: 'The cheapest upgrade in this dungeon right now.', apply: safe(x => upgradeTile(x, n, up.tile)) });
  return out;
}
/** Whether dungeon n has anyone posted (a raid there is possible). */
export const staffedAt = (c: CompanyState, n: number) => stationedIn(dungeonOf(c, n)).length > 0;
