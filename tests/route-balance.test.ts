import { describe, it, expect } from 'vitest';
import { createRouteShift, dispatchQuarter, type QuarterCommand, type QuarterState } from '../src/engine/quarter';
import { campaignSnapshot, ensureCampaign } from '../src/engine/campaign';
import { emptyCompany } from '../src/engine/treasure';
import { ensureOperations } from '../src/engine/operations';
import { ensureDevelopment, currentShiftPlan } from '../src/engine/development';
import { contentFor } from '../src/engine/content';
import { landingOdds, type SquareId } from '../src/engine/route';
import { NO_BONUSES } from '../src/engine/state';

/** A sensible-but-simple player: guards on the likeliest squares, build barracks when affordable. */
const company = ensureCampaign(ensureDevelopment(ensureOperations(emptyCompany())));
const BY_ODDS = (Object.entries(landingOdds(6, null)) as [SquareId, number][]).sort((a, b) => b[1] - a[1]).map(([sq]) => sq);
let BEST_SQUARES = BY_ODDS;
/** Test hook: compare deliberate placement against the worst squares. */
export function setPlacement(mode: 'best' | 'worst') { BEST_SQUARES = mode === 'best' ? BY_ODDS : [...BY_ODDS].reverse(); }

function tryDispatch(q: QuarterState, command: QuarterCommand): QuarterState {
  try { return dispatchQuarter(q, command); } catch { return q; }
}
function arrange(q: QuarterState): QuarterState {
  const incident = q.run.incident;
  const content = contentFor(q.run);
  const path = q.run.rooms.filter(r => r.square);
  for (const member of q.run.roster) {
    if (q.run.rooms.some(r => r.occupantIds.includes(member.id))) continue;
    const room = q.run.rooms.find(r => r.square && r.occupantIds.length < (content.rooms.find(d => d.id === r.definitionId)?.capacity ?? 0));
    if (room) q = tryDispatch(q, { type: 'assign', incident, rosterId: member.id, roomId: room.id });
  }
  const staffed = q.run.rooms.filter(r => r.square && r.occupantIds.length).sort((a, b) => b.occupantIds.length - a.occupantIds.length);
  staffed.forEach((room, index) => {
    const target = BEST_SQUARES[index]!;
    const current = q.run.rooms.find(r => r.id === room.id)!;
    if (current.square !== target) q = tryDispatch(q, { type: 'place', incident, roomId: room.id, square: target });
  });
  const staffedCount = q.run.rooms.filter(r => r.square && r.occupantIds.length).length;
  const unassigned = q.run.roster.filter(m => !q.run.rooms.some(r => r.occupantIds.includes(m.id))).length;
  const want = unassigned > 0 || staffedCount < 2 ? 'GOBLIN_BARRACKS' : 'SPIKE_CORRIDOR';
  if (path.length < content.rules.pathSlots && q.run.gold >= 20) q = tryDispatch(q, { type: 'build-room', incident, definitionId: want, attachedPathId: null });
  return q;
}
function pickOption(q: QuarterState): string {
  const options = q.pending!.options;
  const prefer = ['build:GOBLIN_BARRACKS', 'starter:GOBLIN_BARRACKS', 'build:SPIKE_CORRIDOR', 'loot:supply'];
  for (const id of prefer) { const found = options.find(o => o.id.includes(id) && o.cost <= q.run.gold); if (found) return found.id; }
  return (options.find(o => o.id !== 'skip' && o.cost <= q.run.gold) ?? options.find(o => o.id === 'skip') ?? options[0]!).id;
}
export function simulateShift(seed: string) {
  let q = createRouteShift(seed, NO_BONUSES, 1, currentShiftPlan(company), campaignSnapshot(company));
  let kingVisits = 0, heroes = 0;
  for (let i = 0; i < 600 && q.stage !== 'complete'; i++) {
    const incident = q.run.incident;
    if (q.stage === 'starter' || q.stage === 'choice') q = dispatchQuarter(q, { type: 'choose', incident, offerId: q.pending!.id, optionId: pickOption(q) });
    else if (q.stage === 'ready') { q = arrange(q); q = dispatchQuarter(q, { type: 'start-battle', incident }); heroes++; if (q.battle!.events.some(e => e.kind === 'move' && e.targetId === 'king')) kingVisits++; }
    else if (q.stage === 'combat') q = dispatchQuarter(q, { type: 'advance-battle', incident, cursor: q.battle!.cursor, steps: 10000 });
    else if (q.stage === 'review') { q = arrange(q); q = dispatchQuarter(q, { type: 'next', incident }); }
  }
  return { outcome: q.outcome, core: q.run.core.hp, maxCore: q.run.core.maxHp, incident: q.run.incident, kingVisits, heroes };
}

describe('route balance (stage 1, simple policy)', () => {
  it('keeps the shift a contest', () => {
    const results = Array.from({ length: 200 }, (_, i) => simulateShift(`balance-${i}`));
    const wins = results.filter(r => r.outcome === 'victory');
    const winRate = wins.length / results.length;
    const meanCoreLost = wins.reduce((sum, r) => sum + (r.maxCore - r.core), 0) / Math.max(1, wins.length);
    const reachedChampion = results.filter(r => r.incident === 15).length;
    const kingRate = results.reduce((s, r) => s + r.kingVisits, 0) / results.reduce((s, r) => s + r.heroes, 0);
    const lostAt = results.filter(r => r.outcome === 'defeat').map(r => r.incident).sort((a, b) => a - b);
    const summary = { winRate, meanCoreLost, reachedChampion, championWinRate: wins.length / Math.max(1, reachedChampion), kingRate, lostAt };
    // eslint-disable-next-line no-console
    console.info('ROUTE_BALANCE', JSON.stringify(summary));
    expect(winRate).toBeGreaterThanOrEqual(0.4);
    expect(winRate).toBeLessThanOrEqual(0.8);
  });
});
