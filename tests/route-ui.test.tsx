import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { RouteFloor, FLOOR_CELLS, routeFightOpen, afterBuildAt } from '../src/RouteFloor';
import { createRouteShift, dispatchQuarter, type QuarterState } from '../src/engine/quarter';
import { emptyCompany } from '../src/engine/treasure';
import { ensureOperations } from '../src/engine/operations';
import { ensureDevelopment, currentShiftPlan } from '../src/engine/development';
import { NO_BONUSES } from '../src/engine/state';

const company = ensureDevelopment(ensureOperations(emptyCompany()));
const noop = () => {};
const render = (quarter: QuarterState, extra: Partial<Parameters<typeof RouteFloor>[0]> = {}) =>
  renderToStaticMarkup(<RouteFloor quarter={quarter} selected={null} onSelect={noop} onPlace={noop} onBuildAt={noop} {...extra} />);
function readyShift(): QuarterState {
  let q = createRouteShift('route-ui', NO_BONUSES, 1, currentShiftPlan(company));
  for (let i = 0; i < 20 && q.stage !== 'ready'; i++) {
    q = q.stage === 'review' ? dispatchQuarter(q, { type: 'next', incident: q.run.incident })
      : dispatchQuarter(q, { type: 'choose', incident: q.run.incident, offerId: q.pending!.id, optionId: q.pending!.options[0]!.id });
  }
  return q;
}

describe('route floor UI', () => {
  it('lays out fourteen squares plus the entrance and the King in a 4×4 grid', () => {
    expect(FLOOR_CELLS).toHaveLength(16);
    expect(new Set(FLOOR_CELLS.map(c => `${c.x},${c.y}`)).size).toBe(16);
    const html = render(readyShift());
    expect(html.match(/data-square="/g)).toHaveLength(14);
    expect(html).toContain('Entrance');
    expect(html).toContain('Goblin King');
  });

  it('shows landing odds and the next hero’s die and branch while planning', () => {
    const html = render(readyShift());
    expect(html).toMatch(/\d+%/);
    expect(html).toMatch(/D[468]/);
    expect(html).toMatch(/(upper|lower) branch/);
  });

  it('labels incidents as incidents, not shifts', () => {
    const html = render(readyShift());
    expect(html).toMatch(/Incident \d+\/15/);
    expect(html).not.toMatch(/Shift \d+\/15/);
  });

  it('marks a selected room', () => {
    const q = readyShift();
    const room = q.run.rooms.find(r => r.square)!;
    expect(render(q, { selected: room.id })).toContain('floor-cell-selected');
  });
});

describe('route sheet rules', () => {
  const q = readyShift();
  const staffed = q.run.rooms.find(r => r.square && r.occupantIds.length)!;
  const snap = (roomId: string | null) => ({ heroHp: 10, coreHp: 40, monsterHp: {}, roomId, square: 's1' as const });
  it('opens the battle theatre only for guarded rooms and the King', () => {
    const empty = { ...q.run, rooms: [...q.run.rooms, { id: 'room:spikes', definitionId: 'SPIKE_CORRIDOR', occupantIds: [], square: 's2' as const }] };
    expect(routeFightOpen(empty, snap('room:spikes'))).toBe(false);
    expect(routeFightOpen(q.run, snap(staffed.id))).toBe(true);
    expect(routeFightOpen(q.run, snap('GOBLIN_KING'))).toBe(true);
    expect(routeFightOpen(q.run, snap(null))).toBe(false);
  });
  it('places a room built from a tapped square there and closes; otherwise leaves the sheet open', () => {
    const after = { ...q, run: { ...q.run, rooms: [...q.run.rooms, { id: 'room:new', definitionId: 'SPIKE_CORRIDOR', occupantIds: [], square: 's2' as const }] } };
    const before = q.run.rooms.map(r => r.id);
    expect(afterBuildAt('b2', before, after)).toEqual({ place: { roomId: 'room:new', square: 'b2' }, close: true });
    expect(afterBuildAt('s2', before, after)).toEqual({ place: null, close: true });
    expect(afterBuildAt(null, before, after)).toEqual({ place: null, close: false });
    expect(afterBuildAt('b2', before, q)).toEqual({ place: null, close: false });
  });
});
