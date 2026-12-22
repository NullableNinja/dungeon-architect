import { describe, it, expect } from 'vitest';
import { createCompanyShift, createRouteShift, dispatchQuarter, routeHeroPreview, type QuarterState } from '../src/engine/quarter';
import { campaignSnapshot, ensureCampaign, awardCampaign } from '../src/engine/campaign';
import { bankTreasure, emptyCompany, nextCompanyRun, type CompanyState } from '../src/engine/treasure';
import { ensureOperations, awardOperations } from '../src/engine/operations';
import { ensureDevelopment, awardDevelopment, currentShiftPlan } from '../src/engine/development';
import { decodeCompany, encodeCompany } from '../src/engine/companySave';
import { decodeQuarter, encodeQuarter } from '../src/engine/save';
import { NO_BONUSES } from '../src/engine/state';
import { DOCTRINE_DRAFTS } from '../src/engine/shiftPlan';

const fresh = () => ensureCampaign(ensureDevelopment(ensureOperations(emptyCompany())));
const shift = (seed: string, c: CompanyState = fresh()) => createRouteShift(seed, NO_BONUSES, 1, currentShiftPlan(c), campaignSnapshot(c));
const choose = (q: QuarterState, index = 0) => dispatchQuarter(q, { type: 'choose', incident: q.run.incident, offerId: q.pending!.id, optionId: q.pending!.options[index]!.id });
function step(q: QuarterState): QuarterState {
  const incident = q.run.incident;
  switch (q.stage) {
    case 'starter': case 'choice': return choose(q);
    case 'ready': return dispatchQuarter(q, { type: 'start-battle', incident });
    case 'combat': return dispatchQuarter(q, { type: 'advance-battle', incident, cursor: q.battle!.cursor, steps: 10000 });
    case 'review': return dispatchQuarter(q, { type: 'next', incident });
    case 'roll': throw new Error('Route shifts never have a roll stage.');
    case 'complete': return q;
  }
}
const play = (q: QuarterState, until = (s: QuarterState) => s.stage === 'complete') => { for (let i = 0; i < 400 && !until(q); i++) q = step(q); return q; };

describe('route shift', () => {
  it('opens on the starter and places the starter room on s1', () => {
    const q = shift('route-start');
    expect(q.stage).toBe('starter');
    expect(q.route).toEqual({ version: 1 });
    expect(q.board).toBeUndefined();
    expect(q.run.heroRoute).toBe(true);
    const after = choose(q);
    expect(after.run.rooms.find(r => r.square)?.square).toBe('s1');
    expect(['choice', 'ready']).toContain(after.stage);
  });

  it('plays fifty complete shifts without a roll stage', () => {
    for (let i = 0; i < 50; i++) {
      const done = play(shift(`route-full-${i}`));
      expect(done.stage).toBe('complete');
      expect(['victory', 'defeat']).toContain(done.outcome);
    }
  });

  it('offers the doctrine card first at draft incidents, then that incident’s card', () => {
    let q = play(shift('route-doctrine'), s => s.run.incident === DOCTRINE_DRAFTS[0] && (s.stage === 'choice' || s.stage === 'ready'));
    expect(q.pending!.kind).toBe('doctrine');
    q = choose(q);
    expect(q.run.incident).toBe(DOCTRINE_DRAFTS[0]);
    expect(q.pending!.kind).not.toBe('doctrine');
    expect(['choice', 'ready']).toContain(q.stage);
  });

  it('moves and swaps rooms with place, only outside combat', () => {
    let q = play(shift('route-place'), s => s.stage === 'review');
    const first = q.run.rooms.find(r => r.square === 's1')!;
    q = dispatchQuarter(q, { type: 'place', incident: q.run.incident, roomId: first.id, square: 'a2' });
    expect(q.run.rooms.find(r => r.id === first.id)!.square).toBe('a2');
    q = dispatchQuarter(q, { type: 'build-room', incident: q.run.incident, definitionId: 'SPIKE_CORRIDOR', attachedPathId: null });
    const built = q.run.rooms.at(-1)!;
    expect(built.square).toBe('s1');
    q = dispatchQuarter(q, { type: 'place', incident: q.run.incident, roomId: built.id, square: 'a2' });
    expect(q.run.rooms.find(r => r.id === built.id)!.square).toBe('a2');
    expect(q.run.rooms.find(r => r.id === first.id)!.square).toBe('s1');
    expect(() => dispatchQuarter(q, { type: 'place', incident: q.run.incident, roomId: built.id, square: 'a2' })).toThrow();
    expect(() => dispatchQuarter(q, { type: 'place', incident: q.run.incident, roomId: built.id, square: 'z9' as 'a2' })).toThrow();
    const battle = play(q, s => s.stage === 'combat');
    expect(() => dispatchQuarter(battle, { type: 'place', incident: battle.run.incident, roomId: built.id, square: 's8' })).toThrow();
  });

  it('allows arranging rooms while an incident card is open', () => {
    const q = play(shift('route-choice-edit'), s => s.stage === 'choice' && s.run.incident > 1);
    const room = q.run.rooms.find(r => r.square)!;
    expect(dispatchQuarter(q, { type: 'place', incident: q.run.incident, roomId: room.id, square: 's8' }).run.rooms.find(r => r.id === room.id)!.square).toBe('s8');
  });

  it('previews the next hero’s die and branch', () => {
    const q = play(shift('route-preview'), s => s.stage === 'ready');
    const preview = routeHeroPreview(q)!;
    expect([4, 6, 8]).toContain(preview.die);
    expect(['a', 'b']).toContain(preview.branch);
    expect(preview.reason.length).toBeGreaterThan(5);
    expect(q.pending!.lootId).toBeTruthy();
  });

  it('round-trips through save at every point of a shift', () => {
    let q = shift('route-save');
    for (let i = 0; i < 400 && q.stage !== 'complete'; i++) {
      const text = encodeQuarter(q);
      expect(JSON.parse(text)).toMatchObject({ schemaVersion: 7, mode: 'route-shift' });
      const back = decodeQuarter(text);
      expect(back.run).toEqual(q.run);
      expect(back.stage).toBe(q.stage);
      expect(back.battle?.cursor).toBe(q.battle?.cursor);
      q = q.stage === 'combat' ? dispatchQuarter(q, { type: 'advance-battle', incident: q.run.incident, cursor: q.battle!.cursor, steps: 3 }) : step(q);
    }
  });

  it('saves a company with a route shift, and still loads a board shift', () => {
    const c = nextCompanyRun(fresh());
    const q = play(shift('route-company', c), s => s.run.incident === 6);
    const b = bankTreasure(c, q);
    const banked = awardCampaign(awardDevelopment(awardOperations(b, c.bankedThrough, b.bankedThrough, 1, false), c.bankedThrough, q), q);
    expect(decodeCompany(encodeCompany(banked, q)).quarter!.run).toEqual(q.run);
    const legacy = createCompanyShift('legacy-board', NO_BONUSES, 1, currentShiftPlan(c), campaignSnapshot(c));
    expect(decodeCompany(encodeCompany(c, legacy)).quarter!.board).toBeDefined();
  });

  it('banks a finished route shift into company progress', () => {
    const c = nextCompanyRun(fresh());
    const done = play(shift('route-bank', c));
    const banked = bankTreasure(c, done);
    const paid = awardCampaign(awardDevelopment(awardOperations(banked, c.bankedThrough, banked.bankedThrough, 1, done.outcome === 'victory'), c.bankedThrough, done), done);
    expect(paid.bankedThrough).toBeGreaterThan(0);
  });

  it('keeps a support attached when its room moves, and detaches it when the room is removed', () => {
    let tested = false;
    for (let i = 0; i < 40 && !tested; i++) {
      let q = play(shift(`route-support-${i}`), s => s.stage === 'review' && s.run.incident >= 6);
      if (q.stage !== 'review') continue;
      const host = q.run.rooms.find(r => r.square && r.occupantIds.length);
      if (!host) continue;
      try {
        q = dispatchQuarter(q, { type: 'build-room', incident: q.run.incident, definitionId: 'BLACKSMITH', attachedPathId: host.id });
      } catch { continue; }
      const support = q.run.rooms.find(r => r.definitionId === 'BLACKSMITH')!;
      expect(support.square).toBeUndefined();
      const target = (['s8', 's7', 's6'] as const).find(sq => !q.run.rooms.some(r => r.square === sq))!;
      q = dispatchQuarter(q, { type: 'place', incident: q.run.incident, roomId: host.id, square: target });
      expect(q.run.rooms.find(r => r.id === support.id)!.attachedPathId).toBe(host.id);
      if (q.run.rooms.filter(r => r.square).length > 1) {
        q = dispatchQuarter(q, { type: 'remove', incident: q.run.incident, roomId: host.id });
        expect(q.run.rooms.find(r => r.id === support.id)!.attachedPathId).toBeUndefined();
      }
      tested = true;
    }
    expect(tested).toBe(true);
  });

  it('names floor squares, not internal room ids, in trap offers', () => {
    const q = play(shift('route-labels'), s => s.run.incident === 14 && s.stage === 'choice');
    expect(q.pending!.kind).toBe('preparation');
    const labels = q.pending!.options.filter(o => o.id.startsWith('trap:')).map(o => o.label);
    expect(labels.length).toBeGreaterThan(0);
    for (const label of labels) { expect(label).not.toMatch(/room:/); expect(label).toMatch(/square [SAB]\d/); }
  });

  it('has no hero preview once the hero has gone (review after a fight)', () => {
    const q = play(shift('rv-1'), s => s.stage === 'review' && !!s.battle);
    expect(q.pending?.hero).toBeTruthy();
    expect(routeHeroPreview(q)).toBeNull();
  });
});
