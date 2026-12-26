// The Remodel read (S5 for R5; the lead's top priority after Tommy's playtest, 2026-12-26: "the flow is confusing and it
// doesn't show me how to beat my dungeon"). Two pure read-outs over the engine's own simulation:
//
//   raidRead(c, n)   plays the next party's scratch raids (the same 16 seeds and policy as engine/remodel boardScore)
//                    and says where it breaks through: per boss room, how often the party gets there, with how much
//                    health, and how often the room stops it; and how many raids the dungeon holds overall.
//   fixOptions(c, n) the remodels worth trying (the designed plans, filling the free permits, fitting out every room
//                    and trap), each priced by remodelPreview and scored by boardScore on the same scratch raids.
//
// Nothing here is saved: every raid is played on a scratch copy, and every option is a list of RemodelOps the editor's
// own commitRemodel applies. The UI runs fixOptions one option at a time so the screen never freezes.
import type { CompanyState } from '../../engine/company';
import { dungeonOf } from '../../engine/dungeon';
import { fitOutAllowed, isStandard } from '../../engine/franchise';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../../engine/raid';
import { REMODEL_CHECK, autoRemodelOps, boardScore, confirmRemodel, designedPlans, remodelLocked, remodelPreview, type RemodelOp, type RemodelPreview } from '../../engine/remodel';
import { BOSS_GATES, type BossGate } from '../../engine/types';
import { planBestTeam } from '../../engine/boardStaff';

export const GATE_NAME: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };

export interface GateRead {
  gate: BossGate;
  /** Raids (of `raids`) in which the party reached this boss room. */
  reached: number;
  /** Raids in which the room's crew beat the party there. */
  held: number;
  /** The party's mean health on arrival, as a percent of its full health (100 when it never arrives). */
  hpPct: number;
}
export interface RaidRead {
  n: number; raids: number;
  /** Raids the dungeon held (the party lost). */
  won: number;
  gates: GateRead[];
  /** The room that decides the lost raids (the Final boss), or null when every raid is held. */
  weak: BossGate | null;
  /** One line that says it: "You hold 6 of 16 test raids. In the other 10, the party reaches the Final boss with 32% health and beats it." */
  line: string;
  /** The short headline under "Holds 6 of 16" (I1, C7): "The party beats your Final boss". */
  headline: string;
}

const partyPct = (r: NonNullable<CompanyState['raid']>) => {
  const max = r.heroes.reduce((t, h) => t + h.maxHp, 0) || 1;
  return (100 * r.heroes.reduce((t, h) => t + Math.max(0, h.hp), 0)) / max;
};

/** Where the next party breaks through, on boardScore's own scratch raids. Never throws (an unplayable dungeon reads 0). */
export function raidRead(c: CompanyState, n: number, raids = REMODEL_CHECK.raids): RaidRead {
  const acc = Object.fromEntries(BOSS_GATES.map(g => [g, { reached: 0, held: 0, hp: 0 }])) as Record<BossGate, { reached: number; held: number; hp: number }>;
  let won = 0, played = 0;
  for (let k = 0; k < raids; k++) {
    let x: CompanyState = { ...c, raid: null, lastOutcome: null, counters: { ...c.counters, raids: REMODEL_CHECK.counterOffset + k } };
    try { x = startRaid(x, n); } catch { break; }
    played++;
    for (let guard = 0; guard < 600 && x.raid; guard++) {
      const r = x.raid;
      if (r.stage === 'battle') {
        const ctx = r.context;
        // the battle is simulated when the raid enters it, so its winner is known before it resolves
        if (ctx?.kind === 'boss') { const a = acc[ctx.gate]; a.reached++; a.hp += partyPct(r); if (r.battle?.winner === 'crew') a.held++; }
        x = resolveRaidBattle(x);
      } else if (r.stage === 'roll') x = rollDie(x);
      else if (r.stage === 'pick') x = pickOffer(x, r.offer![0]!);
      else if (r.stage === 'build') x = chooseBuild(x, 0);
      else if (r.stage === 'memo') x = chooseMemo(x, 0);
      else if (r.stage === 'fork') x = choosePath(x, r.fork!.options[r.turn % r.fork!.options.length]!);
      else break;
    }
    if (x.lastOutcome?.won) won++;
  }
  const gates: GateRead[] = BOSS_GATES.map(g => ({ gate: g, reached: acc[g].reached, held: Math.min(acc[g].held, acc[g].reached), hpPct: acc[g].reached ? Math.round(acc[g].hp / acc[g].reached) : 100 }));
  // The Mini-boss and Mid-boss wear the party down; a raid is lost when the party beats the Final boss. So the decisive
  // room is the Final boss whenever any raid is lost, and the read says how much health the party brings to it.
  const final = gates[gates.length - 1]!, lost = played - won;
  const weak: BossGate | null = lost > 0 && final.reached > final.held ? final.gate : null;
  const line = !played ? 'No raid can start here yet: post a crew first.'
    : !lost ? `Your dungeon holds all ${played} test raids against the next party.`
    : `You hold ${won} of ${played} test raids. In the other ${lost}, the party reaches the Final boss with ${final.hpPct}% health and beats it.`;
  const headline = !played ? 'Post a crew to read this dungeon' : !lost ? 'The next party loses every test raid' : `The party beats your ${GATE_NAME[final.gate]} in ${lost}`;
  return { n, raids: played, won, gates, weak, line, headline };
}

export interface FixOption {
  id: string;
  name: string;
  /** What it does, in a few words. */
  line: string;
  ops: RemodelOp[];
}
/** The remodels worth trying for dungeon n, most specific first. Options with no ops are left out. */
export function fixOptions(c: CompanyState, n: number): FixOption[] {
  if (remodelLocked(c, n)) return [];
  const d = dungeonOf(c, n);
  const out: FixOption[] = [];
  for (const p of designedPlans(c, n)) {
    if (p.id === 'standard' && isStandard(d)) continue;
    out.push({ id: p.id, name: p.name, line: p.line, ops: p.ops });
  }
  const fill = autoRemodelOps(c, n);
  if (fill.length) out.push({ id: 'fill', name: 'Use your free permits', line: 'New traps on empty corridors, beside other traps first, then the pieces rearranged for synergies.', ops: fill });
  const fit: RemodelOp[] = d.tiles.map((t, slot) => (fitOutAllowed(t) ? ({ op: 'fit', slot } as RemodelOp) : null)).filter((x): x is RemodelOp => !!x);
  if (fit.length) out.push({ id: 'fit', name: 'Fit out every room and trap', line: 'Each room and trap one level stronger, paid with permits, then gold.', ops: fit });
  return out.filter(o => o.ops.length);
}

export interface ScoredFix extends FixOption {
  preview: RemodelPreview;
  /** Raids held out of `raids` after the change, and before it. */
  won: number; before: number; raids: number;
  /** boardScore after, for ranking (wins first, then heroes downed). */
  score: number;
}
/** Price and score one option against the dungeon as it stands (null when it can't be confirmed). */
export function scoreFix(c: CompanyState, n: number, o: FixOption, baseScore: number): ScoredFix | null {
  const preview = remodelPreview(c, n, o.ops);
  if (!preview.ok) return null;
  let draft: CompanyState;
  try { draft = confirmRemodel(c, n, o.ops); } catch { return null; }
  const score = boardScore(draft, n);
  return { ...o, preview, score, won: Math.floor(score / 1000), before: Math.floor(baseScore / 1000), raids: REMODEL_CHECK.raids };
}
/** Why an option can't be confirmed now, in the engine's words (I1: "Not possible now" says why); null when it can. */
export function fixBlockReason(c: CompanyState, n: number, o: FixOption): string | null {
  const preview = remodelPreview(c, n, o.ops);
  if (!preview.ok) return preview.reason ?? 'This change can’t be confirmed right now.';
  try { confirmRemodel(c, n, o.ops); return null; } catch (e) { return (e as Error).message; }
}
/** The best of the scored options, if any holds more raids than the board as it stands. */
export function bestFix(scored: readonly (ScoredFix | null)[], baseScore: number): ScoredFix | null {
  // a fix must hold more raids, not only down a few more heroes
  const better = scored.filter((s): s is ScoredFix => !!s && s.won > s.before && s.score > baseScore);
  if (!better.length) return null;
  // most raids held, then cheapest in gold, then fewest permits
  return [...better].sort((a, b) => b.score - a.score || (b.preview.gold - a.preview.gold) || (a.preview.permitsBefore - a.preview.permitsAfter) - (b.preview.permitsBefore - b.preview.permitsAfter))[0]!;
}

/** The crew lever (I1: when the real fix is the crew, that is the primary): post the strongest available team here. */
export interface StaffFix { moves: number; won: number; before: number; raids: number; score: number }
export function staffFix(c: CompanyState, n: number, baseScore: number): StaffFix | null {
  const plan = planBestTeam(c, n);
  if (plan.reason || !plan.moves) return null;
  const score = boardScore(plan.company, n);
  const won = Math.floor(score / 1000), before = Math.floor(baseScore / 1000);
  return won > before ? { moves: plan.moves, won, before, raids: REMODEL_CHECK.raids, score } : null;
}

