// CA rest item 4: Tommy's playtest, "the boss was 4× my HP… neither of us could kill the other". Wave 1 added sudden
// death (SUDDEN: after a stalemate at the engine's action cap, another round with everyone 25% harder, at most
// SUDDEN.maxRounds). This checks that no CEO or elite fight can stall past it: every elite, ambush and CEO fight
// (each CEO phase, Overtime's CEOs included) ends with a side down, in a few sudden-death rounds, on a bounded clock.
// Two sweeps, both on the shipped engine: real visits under Auto at each chapter's expected meta and at the full meta,
// and a stress build that cannot be killed (pure defence and sustain, 10 million HP) against every rival's elites and
// CEO on days 10, 20, 30 and 60.
import { describe, expect, it } from 'vitest';
import { siteCompany } from '../tools/sim/siteVisit';
import { SUDDEN, autoStep, beginVisit, dayBattles, dayFights, resolveDay, rollDay, type SiteVisitState } from '../src/v04/engine/siteVisit';
import { recruitHero } from '../src/v04/engine/siteVisitAgents';
import { pickAppearance } from '../src/v04/engine/appearances';
import { TUNING } from '../src/v04/engine/data';
import { CLASS_IDS, type ClassId } from '../src/v04/engine/types';
import type { CompanyState } from '../src/v04/engine/company';

const FULL = { fo: 6, an: 6, lo: 6, li: 6 } as const;
/** The expected meta per chapter as Seniority (tools/sim/siteVisitMeta.sim.ts: +7% a chapter, 3% a level). */
const metaSeniority = (chapter: number) => Math.min(10, Math.round(7 * (chapter - 1) / 3));
/** The bound asserted: well inside SUDDEN.maxRounds (measured at most 1 under Auto and 2 under the stress build). */
const MAX_ROUNDS = 3;
const TANK = { office_snack_stash: 5, ergonomic_workshop: 5, blood_donation: 3, office_thistles: 3, safety_briefing: 3, corner_office_plant: 3, paper_shield: 3, free_pizza_friday: 3 };

interface Tally { fights: number; stalls: string[]; maxRounds: number; maxActions: number }
const tally = (): Tally => ({ fights: 0, stalls: [], maxRounds: 0, maxActions: 0 });
/** Read today's elite, ambush or CEO fight: sudden-death rounds per phase, the clock, and a stalemate on the last round. */
function read(t: Tally, v: SiteVisitState, label: string) {
  const fights = dayFights(v), res = dayBattles(v);
  t.fights += 1;
  const rounds = new Map<number, number>();
  for (const f of fights) rounds.set(f.phase ?? 1, Math.max(rounds.get(f.phase ?? 1) ?? 0, f.ot ?? 0));
  t.maxRounds = Math.max(t.maxRounds, ...rounds.values());
  for (const b of res) t.maxActions = Math.max(t.maxActions, b.actions);
  const last = res.at(-1)!;
  // The Chaperone ('k') cannot fall, so a side is up when the agent or any foe is.
  const up = (side: 'crew' | 'enemy') => last.units.some(u => u.side === side && u.id !== 'k' && (last.finalHp[u.id] ?? 0) > 0);
  if (up('crew') && up('enemy')) t.stalls.push(`${label} day ${v.day}`);
}
function start(seed: string, cls: ClassId, chapter: number, full: boolean): CompanyState {
  const opts = full ? { chapter, seniority: 10, tree: FULL } : { chapter, seniority: metaSeniority(chapter) || undefined };
  const hero = { card: opts.seniority ? 'card' : `card-${cls}`, cls, name: 'Agent', look: pickAppearance(cls, seed) };
  return beginVisit(recruitHero(siteCompany(seed, opts), hero, 0).company, hero, 0, { chapter });
}

describe('no CEO or elite fight stalls past sudden death (Tommy: "neither of us could kill the other")', () => {
  it('real visits under Auto, every chapter, every class, at the expected and the full meta', () => {
    const t = tally();
    for (const full of [false, true]) for (let chapter = 1; chapter <= 8; chapter++) for (const cls of CLASS_IDS) for (let i = 0; i < 2; i++) {
      let c = start(`bound-${i}`, cls, chapter, full);
      for (let guard = 0; c.siteVisit && c.siteVisit.stage !== 'over' && guard < 20_000; guard++) {
        const stage = c.siteVisit.stage;
        c = autoStep(c);
        const v = c.siteVisit!, k = v.last?.kind;
        if ((stage === 'roll' || stage === 'door') && v.last?.fight && (k === 'elite' || k === 'ambush' || k === 'boss')) read(t, v, `${full ? 'full' : 'chapter'} meta, ch${chapter} ${cls} ${k}`);
      }
    }
    expect(t.fights).toBeGreaterThan(500);
    expect(t.stalls).toEqual([]);
    expect(t.maxRounds).toBeLessThanOrEqual(MAX_ROUNDS);
    expect(t.maxActions).toBeLessThanOrEqual(TUNING.maxActions);
  }, 120_000);
  it('an agent who cannot be killed still finishes every rival\u2019s elites and CEO (days 10, 20, 30 and 60)', () => {
    const t = tally();
    for (const full of [false, true]) for (let chapter = 1; chapter <= 8; chapter++) for (const cls of CLASS_IDS) for (const day of [10, 20, 30, 60]) {
      const c0 = start(`tank-${chapter}-${cls}-${day}`, cls, chapter, full);
      const v0 = c0.siteVisit!;
      const v = { ...v0, day, kinds: Array.from({ length: day - 1 }, () => 'enemy' as const), stage: 'morning' as const, level: 30, owned: { ...v0.owned, ...TANK }, hp: 10_000_000 };
      const after = resolveDay(rollDay({ ...c0, siteVisit: v })).siteVisit!;
      read(t, after, `${full ? 'full' : 'no'} meta, ch${chapter} ${cls}`);
    }
    expect(t.fights).toBe(2 * 8 * 8 * 4);
    expect(t.stalls).toEqual([]);
    expect(t.maxRounds).toBeLessThanOrEqual(MAX_ROUNDS);
    expect(MAX_ROUNDS).toBeLessThan(SUDDEN.maxRounds);
  }, 120_000);
});
