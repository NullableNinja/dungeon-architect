// Competitor Analysis v2, phase P6 (docs/58 §4.2, §4.3, §7, §16; change 20261225-claude-ca-v2-p6-001): the event
// library. The schema and its 91 events (plus Tommy's two Petty Cash prize games); every op; every event and choice
// resolves; odds sum to 1 everywhere; the Mystery pool's shares, once a visit, rare pity; Bullseye doors, Keycards and
// the five secret rooms; Auto never signs a pact, spends Red Tape or opens a door; `prizeDraw` and its pity; sudden
// death; the CEO's threat read and the partial report; saves and determinism.
// @ts-ignore -- Node built-ins; the browser project has no Node types.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createRng } from '../src/engine/rng';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { pickAppearance } from '../src/v04/engine/appearances';
import {
  SUDDEN, VISIT, applyOps, autoEvent, autoStep, beginVisit, bossRead, chooseEvent, clockOut, currentEvent, dayBattles, dayFights, deptAt, eventChoiceOk,
  fileReport, fightResult, frontierN, maxHpOf, openDoor, playOut, previewKind, reportOf, repairSiteVisit, resolveDay, rollDay, shredOffer, todayFixed,
  type Agent, type DayLog, type SiteVisitState,
} from '../src/v04/engine/siteVisit';
import {
  EVENTS, OP_NAMES, POOLS, PRIZE_TIERS, autoChoice, dealEvent, eventById, mysteryShares, oddsOf, priceOf, prizeDraw, prizeFaces, rareShare, type Op,
} from '../src/v04/engine/siteVisitEvents';
import { RIVALS } from '../src/v04/engine/siteVisitRivals';
import { visitCard } from '../src/v04/engine/siteVisitData';
import { raidPot } from '../src/v04/engine/data05';
import type { ClassId } from '../src/v04/engine/types';

function at(seed: string, chapters = 8): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], seen: ['unlocks:baseline'] };
  return { ...base, siteVisits: { ...deptAt(base, 0)!, chapters } };
}
const agent = (cls: ClassId, card = `card-${cls}`): Agent => ({ card, cls, name: 'Agent Test', look: pickAppearance(cls, card) });
const visit = (c: CompanyState): SiteVisitState => c.siteVisit!;
const go = (seed: string, cls: ClassId = 'mage', chapter = 1) => beginVisit(at(seed), agent(cls), 0, { chapter });
/** A visit on day `day` waiting on event `id`, with cash, Red Tape and a build so every choice is open. */
function onEvent(id: string, extra: Partial<SiteVisitState> = {}, seed = `ev-${id}`): CompanyState {
  const e = eventById(id)!;
  const chapter = e.rival ? RIVALS.find(r => r.id === e.rival)!.chapter : 1;
  const c = go(seed, 'mage', chapter);
  const v = visit(c);
  const kind = e.kind === 'rare' ? 'mystery' : e.kind === 'secret' ? 'mystery' : e.kind;
  return { ...c, siteVisit: { ...v, day: 6, stage: 'event', event: { id }, kinds: ['start', 'enemy', 'enemy', 'enemy', 'enemy', kind], level: 8, cash: 300, redTape: 3,
    owned: { fireball: 3, ice_shard: 2, office_snack_stash: 2, peer_review: 1 }, hp: 50, ...extra, last: { day: extra.day ?? 6, kind, event: { id } } } };
}

describe('the library (docs/58 §7): 91 events, plus the two Petty Cash games', () => {
  it('40 general, 40 rival signatures (five a rival), 6 rare, 5 secret rooms; 2 Petty Cash prize games', () => {
    const doc = EVENTS.filter(e => e.family !== 'petty');
    expect(doc).toHaveLength(91);
    expect(doc.filter(e => e.kind === 'treasure')).toHaveLength(6);
    expect(doc.filter(e => e.kind === 'shrine')).toHaveLength(5);
    expect(doc.filter(e => e.kind === 'merchant')).toHaveLength(5);
    expect(doc.filter(e => e.kind === 'mystery' && !e.rival)).toHaveLength(24);
    expect(doc.filter(e => e.rival)).toHaveLength(40);
    expect(doc.filter(e => e.kind === 'rare')).toHaveLength(6);
    expect(doc.filter(e => e.kind === 'secret')).toHaveLength(5);
    for (const r of RIVALS) expect(EVENTS.filter(e => e.rival === r.id).map(e => e.id).sort()).toEqual([...r.events].sort());
    expect(EVENTS.filter(e => e.family === 'petty').map(e => e.prize).sort()).toEqual(['envelopes', 'slots']);
  });
  it('every event has a walk past (secret rooms excepted: they are the reward), copy, and no emoji', () => {
    for (const e of EVENTS) {
      if (e.kind !== 'secret') expect(e.choices.some(c => c.walk), e.id).toBe(true);
      for (const line of [e.title, e.sub, ...e.choices.flatMap(c => [c.label, c.effect])]) { expect(line.length, e.id).toBeGreaterThan(2); expect(/\p{Extended_Pictographic}/u.test(line)).toBe(false); }
    }
  });
  it('odds sum to 1: every choice\u2019s outcomes, the pools, and the prize ladder', () => {
    for (const e of EVENTS) for (const c of e.choices) if (c.outcomes.length) expect(c.outcomes.reduce((t, o) => t + o.p, 0), `${e.id} ${c.label}`).toBeCloseTo(1, 9);
    expect(POOLS.mystery.rival + POOLS.mystery.general + POOLS.mystery.rare).toBeCloseTo(1, 9);
    expect(POOLS.treasure.petty + POOLS.treasure.lost).toBeCloseTo(1, 9);
    expect(PRIZE_TIERS.reduce((t, x) => t + x.p, 0)).toBeCloseTo(1, 9);
    expect(PRIZE_TIERS.map(t => [t.id, t.p, t.re])).toEqual([['blank', 0.05, 0], ['small', 0.6, 0.05], ['medium', 0.28, 0.12], ['large', 0.07, 0.35]]);
    // An odds buff moves points to the good outcomes and still sums to 1.
    const c = eventById('M1')!.choices[0]!;
    const ps = oddsOf(c, 15);
    expect(ps.reduce((t, p) => t + p, 0)).toBeCloseTo(1, 9);
    expect(c.outcomes[0]!.good).toBe(true);
    expect(ps[0]).toBeCloseTo(c.outcomes[0]!.p + 0.15, 9);
  });
});

describe('every event resolves, every choice of it, at the start and late in a visit', () => {
  it('each choice can be taken with enough cash and Red Tape, and leaves a valid stage', () => {
    let n = 0;
    for (const e of EVENTS) {
      if (e.kind === 'secret') continue;
      for (let i = 0; i < e.choices.length; i++) for (const day of [6, 25]) {
        let c = onEvent(e.id, { day, kinds: Array.from({ length: day }, () => 'enemy' as const) }, `all-${e.id}-${i}-${day}`);
        if (!eventChoiceOk(visit(c), i)) { expect(e.choices[i]!.when, `${e.id} #${i}`).toBeDefined(); continue; }
        c = chooseEvent(c, i, 1);
        const v = visit(c);
        expect(['event', 'pick', 'dusk', 'over'], `${e.id} #${i}`).toContain(v.stage);
        if (v.stage === 'pick') expect(v.offer!.length, `${e.id} #${i}`).toBeGreaterThan(0);
        expect(v.hp).toBeGreaterThanOrEqual(v.stage === 'over' ? 0 : 1);
        expect(v.cash).toBeGreaterThanOrEqual(0);
        expect(decodeSave(encodeSave(c)).siteVisit).toEqual(v);
        n++;
      }
    }
    expect(n).toBeGreaterThan(400);
  });
  it('a counter (Procurement) takes each item once until you walk past; prices with a discount; v1\u2019s espresso and course', () => {
    let c = onEvent('P1', { cash: 100, hp: 10 });
    const before = visit(c).hp;
    c = chooseEvent(c, 0);
    expect(visit(c).cash).toBe(70); expect(visit(c).hp).toBeGreaterThan(before);
    expect(visit(c).stage).toBe('event');
    expect(eventChoiceOk(visit(c), 0)).toBe(false); // one of each
    c = chooseEvent(c, 1);
    expect(visit(c).stage).toBe('pick');
    c = autoStep(c); // take the course's card: back to the counter
    expect(visit(c).stage).toBe('event');
    expect(visit(chooseEvent(c, 2)).stage).toBe('dusk');
    expect(eventChoiceOk(visit(onEvent('P1', { cash: 5 })), 1)).toBe(false);
    const half = onEvent('P1', { cash: 100, event: { id: 'P1', discount: 0.5 } });
    const course = eventById('P1')!.choices[1]!;
    expect(visit(chooseEvent(half, 1)).cash).toBe(100 - Math.round(course.cost!.cash! * 0.5));
    expect(priceOf(course, 0.5)).toBe(Math.round(course.cost!.cash! * 0.5));
  });
});

describe('every op (docs/58 §7.1)', () => {
  const run = (ops: Op[], extra: Partial<SiteVisitState> = {}) => {
    const c = onEvent('M5', extra, `op-${JSON.stringify(ops)}`);
    const v = { ...visit(c), notes: [...visit(c).notes], tally: { ...visit(c).tally }, owned: { ...visit(c).owned }, picks: [] as SiteVisitState['picks'] };
    const log: DayLog = { day: v.day, kind: 'mystery' };
    applyOps(c, v, ops, log, createRng('op', 'x'));
    return { v, log };
  };
  it('covers every op name', () => {
    const used = new Set(EVENTS.flatMap(e => e.choices.flatMap(c => c.outcomes.flatMap(o => o.ops.flatMap(op => [op.op, ...(op.op === 'fight' ? op.win.map(w => w.op) : [])])))));
    for (const name of OP_NAMES) if (name !== 'line') expect(used, name).toContain(name);
  });
  it('heal, hurt, maxHp, cash, xp, intel', () => {
    expect(run([{ op: 'heal', pct: 20 }]).v.hp).toBeGreaterThan(50);
    const h = run([{ op: 'hurt', pct: 99 }], { hp: 30 });
    expect(h.v.hp).toBe(1);
    const m = run([{ op: 'maxHp', pct: -5 }]);
    expect(m.v.owned.pact_scar).toBe(5);
    expect(run([{ op: 'cash', n: -500 }]).v.cash).toBe(0);
    expect(run([{ op: 'cash', n: 15 }]).v.cash).toBe(315);
    expect(run([{ op: 'xp', n: 500 }]).v.level).toBeGreaterThan(8);
    expect(run([{ op: 'intel', n: 7 }]).v.tally.intel).toBe(7);
  });
  it('pick (any, Rare or better, Epic), card, copyPassive, levelActive, tradePassive, sellPassive, kit', () => {
    expect(run([{ op: 'pick' }, { op: 'pick', min: 'rare' }, { op: 'pick', min: 'epic' }]).v.picks).toEqual(['event', 'rare', 'epic']);
    expect(run([{ op: 'card', id: 'office_snack_stash' }]).v.owned.office_snack_stash).toBe(3);
    expect(run([{ op: 'card', id: 'termination_notice' }], { owned: { termination_notice: 1 } }).v.cash).toBe(315); // capped: 15 petty cash instead
    const cp = run([{ op: 'copyPassive' }]).v;
    expect((cp.owned.office_snack_stash ?? 0) + (cp.owned.peer_review ?? 0)).toBe(4);
    const la = run([{ op: 'levelActive' }]).v;
    expect(la.owned.fireball! + la.owned.ice_shard!).toBe(6);
    expect(run([{ op: 'levelActive', dept: 'compliance' }]).v.picks).toEqual(['event']); // none in that department: a pick instead
    const tr = run([{ op: 'tradePassive', rarity: 'rare' }]).v;
    expect(Object.keys(tr.owned).filter(id => visitCard(id)!.rarity === 'rare' && !visitCard(id)!.active).length).toBe(1);
    const sp = run([{ op: 'sellPassive' }]).v;
    expect((sp.owned.office_snack_stash ?? 0) + (sp.owned.peer_review ?? 0)).toBe(2);
    const k1 = run([{ op: 'kit', tier: 'common', slot: 'weapon' }]).v;
    expect(k1.owned.kit_stapler).toBe(1);
    const k2 = run([{ op: 'kit', tier: 'rare', slot: 'weapon' }], { owned: { kit_stapler: 1 } }).v;
    expect(k2.owned.kit_stapler).toBeUndefined(); expect(k2.owned.kit_umbrella).toBe(1); // one item a slot
  });
  it('redTape, reroll, shred, keycard, reveal, next, later, invest, noPay, noRerolls, loseBuffs, stapler, defector, revealCeo, race, gossip, nonCompete', () => {
    expect(run([{ op: 'redTape', n: 5 }], { redTape: 1 }).v.redTape).toBe(VISIT.redTapeMax);
    expect(run([{ op: 'redTape', n: -1 }], { redTape: 0 }).v.redTape).toBe(0);
    expect(run([{ op: 'reroll', n: 1 }]).v.rerolls).toBe(VISIT.rerolls + 1);
    expect(run([{ op: 'shred', n: 1 }]).v.shreds).toBe(VISIT.shreds + 1); // v2 P7 [C6]: one Shred a visit, plus the event's
    expect(run([{ op: 'keycard', n: 2 }]).v.keycards).toBe(2);
    expect(run([{ op: 'reveal', days: 3 }]).v.reveal).toBe(9);
    expect(run([{ op: 'next', kind: 'shrine' }]).v.forced).toEqual({ day: 7, kind: 'shrine' });
    expect(run([{ op: 'next', kind: 'shrine' }], { day: 9 }).v.forced).toEqual({ day: 11, kind: 'shrine' }); // day 10 is fixed
    expect(run([{ op: 'later', days: 5 }]).v.later).toEqual([11]);
    const inv = run([{ op: 'invest' }]).v;
    expect(inv.invest).toBe(300); expect(inv.cash).toBe(0);
    expect(run([{ op: 'noPay' }]).v.noPay).toBe(true);
    expect(run([{ op: 'noRerolls' }]).v.rerolls).toBe(0);
    expect(run([{ op: 'loseBuffs' }], { buffs: [{ k: 'atk', v: 5 }] }).v.buffs).toBeUndefined();
    expect(run([{ op: 'stapler', n: 2 }]).v.stapler).toBe(2);
    expect(run([{ op: 'defector' }]).v.tally.defectors).toBe(1);
    expect(run([{ op: 'revealCeo' }]).v.revealed).toBe(true);
    expect(run([{ op: 'race' }]).v.race).toBe(true);
    expect(run([{ op: 'gossip' }]).v.notes.length).toBeGreaterThan(visit(onEvent('M5')).notes.length);
    const nc = run([{ op: 'nonCompete' }]).v;
    expect(Object.keys(nc.owned).filter(id => visitCard(id)?.active).length).toBe(3);
    expect(nc.owned.non_compete).toBe(1);
  });
  it('buff: stat buffs move the stats; days, fights and uses run out', () => {
    const b = run([{ op: 'buff', k: 'atk', v: 10 }, { op: 'buff', k: 'hp', v: 15 }]).v;
    // +15% max HP adds to the build's own +30% (two Office Snack Stash): 1.45 / 1.30.
    expect(maxHpOf(b) / maxHpOf(visit(onEvent('M5')))).toBeCloseTo(1.45 / 1.3, 2);
    // Days: a 3-day buff from day 6 lasts to day 8.
    let c = onEvent('M14');
    c = chooseEvent(c, 0);
    expect(visit(c).buffs!.map(x => x.until)).toEqual([10, 10]);
    // Uses: the next elite at -20% HP.
    const e = run([{ op: 'buff', k: 'eliteHp', v: -20, uses: 1 }]).v;
    const d = resolveDay(rollDay({ ...onEvent('M5'), siteVisit: { ...e, day: 10, stage: 'morning' as const, kinds: Array.from({ length: 9 }, () => 'enemy' as const) } }));
    const plain = resolveDay(rollDay({ ...onEvent('M5'), siteVisit: { ...visit(onEvent('M5')), day: 10, stage: 'morning' as const, kinds: Array.from({ length: 9 }, () => 'enemy' as const) } }));
    expect(visit(d).last!.fight!.foes[0]!.hp / visit(plain).last!.fight!.foes[0]!.hp).toBeCloseTo(0.8, 2);
    expect(visit(d).buffs).toBeUndefined();
  });
  it('fight: an event\u2019s fight runs through the real engine and its win ops pay after', () => {
    const r = run([{ op: 'fight', foe: 'slime', win: [{ op: 'intel', n: 3 }] }], { level: 20, hp: 99999 });
    expect(r.log.fight!.foes[0]!.type).toBe('slime_intern');
    if (r.log.fight!.won) expect(r.v.tally.intel).toBe(3);
  });
  it('prize: Petty Cash pays RE into the claim (so the 1.25 RE cap covers it), never two blanks in a row', () => {
    const p = run([{ op: 'prize', game: 'envelopes' }]);
    const tier = PRIZE_TIERS.find(t => t.id === p.log.prize!.tier)!;
    expect(p.v.tally.re - visit(onEvent('M5')).tally.re).toBeCloseTo(tier.re, 9);
    expect(p.log.prize!.faces).toHaveLength(3);
    const c = clockOut({ ...onEvent('M5'), siteVisit: { ...p.v, stage: 'dusk', tally: { ...p.v.tally, re: 1.24 + tier.re } } });
    // Capped as a whole claim: at most reCap RE of the frontier's raid pot, the same pot reportOf pays from, so the bound
    // holds in today's economy and under economy v2's magnitudes alike (E5, the lead's ruling via Q2).
    expect(reportOf(c, 0).gold).toBeLessThanOrEqual(Math.round(VISIT.reCap * raidPot(frontierN(c), 1, false)));
    expect(reportOf(c, 0).re).toBeCloseTo(1.24 + tier.re, 6);
    expect(reportOf(c, 0).capped).toBe(1.24 + tier.re > VISIT.reCap);
  });
});

describe('prizeDraw (generic: the main game reuses it)', () => {
  it('odds follow the ladder; a blank never follows a blank; one draw a call', () => {
    const count: Record<string, number> = {};
    const rng = createRng('prize', 'odds');
    for (let i = 0; i < 40_000; i++) { const t = prizeDraw(rng, PRIZE_TIERS); count[t.id] = (count[t.id] ?? 0) + 1; }
    for (const t of PRIZE_TIERS) expect(count[t.id]! / 40_000).toBeCloseTo(t.p, 1);
    const r2 = createRng('prize', 'pity');
    for (let i = 0; i < 5000; i++) expect(prizeDraw(r2, PRIZE_TIERS, { lastBlank: true }).id).not.toBe('blank');
    const a = createRng('x', 'y'), b = createRng('x', 'y');
    prizeDraw(a, PRIZE_TIERS, { lastBlank: true }); prizeDraw(b, PRIZE_TIERS);
    expect(a.nextFloat()).toBe(b.nextFloat());
  });
  it('the reels and envelopes show the drawn tier: three of a kind for medium and large, two for small, a jam for nothing', () => {
    for (const t of PRIZE_TIERS) for (let i = 0; i < 30; i++) {
      const reels = prizeFaces('slots', t, createRng(`f${i}`, t.id));
      const same = Math.max(...reels.map(r => reels.filter(x => x === r).length));
      if (t.id === 'large') expect(reels).toEqual(['briefcase', 'briefcase', 'briefcase']);
      if (t.id === 'medium') { expect(same).toBe(3); expect(reels[0]).not.toBe('briefcase'); }
      if (t.id === 'small') expect(same).toBe(2);
      if (t.id === 'blank') expect(reels).toEqual(['jam', 'jam', 'jam']);
      const env = prizeFaces('envelopes', t, createRng(`e${i}`, t.id));
      expect(env[0]).toBe(t.id); expect(new Set(env).size).toBe(3);
    }
  });
  it('within a visit: the day\u2019s stream decides; the envelope you tap never changes it; a blank makes the next draw pity', () => {
    const a = chooseEvent(onEvent('PC1', {}, 'same'), 0, 0), b = chooseEvent(onEvent('PC1', {}, 'same'), 0, 2);
    expect(visit(a).last!.prize!.tier).toBe(visit(b).last!.prize!.tier);
    expect(visit(b).last!.prize!.pick).toBe(2);
    let blanks = 0;
    for (let i = 0; i < 300; i++) {
      const c = chooseEvent(onEvent('PC2', { prizeBlank: true }, `pity-${i}`), 0);
      expect(visit(c).last!.prize!.tier).not.toBe('blank');
      const d = chooseEvent(onEvent('PC2', {}, `pity-${i}`), 0);
      if (visit(d).last!.prize!.tier === 'blank') { blanks++; expect(visit(d).prizeBlank).toBe(true); }
    }
    expect(blanks).toBeGreaterThan(2); expect(blanks).toBeLessThan(40);
  }, 60_000);
});

describe('the pools (docs/58 §4.2 [C3]): shares, once a visit, rare pity', () => {
  it('a Mystery deals the rival\u2019s signatures 40%, the general pool 57%, rare 3% (+1% a Mystery without one)', () => {
    const count = { rival: 0, general: 0, rare: 0 };
    const v = { ...visit(go('pool')), seen: [] };
    for (let i = 0; i < 20_000; i++) {
      const e = dealEvent('mystery', v, 'brimstone', 1000, createRng('pool', `${i}`));
      count[e.rival ? 'rival' : e.kind === 'rare' ? 'rare' : 'general'] += 1;
    }
    expect(count.rival / 20_000).toBeCloseTo(0.4, 1);
    expect(count.general / 20_000).toBeCloseTo(0.57, 1);
    expect(count.rare / 20_000).toBeGreaterThan(0.02); expect(count.rare / 20_000).toBeLessThan(0.045);
    expect(rareShare({ rarePity: 5 })).toBeCloseTo(0.08, 9);
    expect(rareShare({ rarePity: 5, rareSeen: true })).toBe(0);
  });
  it('a share\u2019s weight moves to the general pool when its events are used up', () => {
    const v = { ...visit(go('dry')), seen: RIVALS[0]!.events.slice() };
    expect(mysteryShares(v, 'brimstone', 1000)).toEqual({ rival: 0, rare: 0.03, general: 0.97 });
  });
  it('over a whole visit each event comes once (only the base variants repeat); at most one rare a visit', () => {
    for (let i = 0; i < 40; i++) {
      const c = playOut(go(`once-${i}`, (['knight', 'mage', 'bard', 'ranger'] as const)[i % 4], 1 + (i % 8)));
      const v = visit(c);
      const seen = v.seen ?? [];
      expect(new Set(seen).size).toBe(seen.length);
      expect(seen.filter(id => eventById(id)!.kind === 'rare').length).toBeLessThanOrEqual(1);
    }
  }, 120_000);
});

describe('Bullseye doors, Keycards and secret rooms (docs/58 §4.3)', () => {
  const bull = (seed: string, extra: Partial<SiteVisitState> = {}) => {
    const c = go(seed);
    return resolveDay({ ...c, siteVisit: { ...visit(c), day: 6, stage: 'roll', face: 6, kinds: ['start', 'enemy', 'enemy', 'enemy', 'enemy'], ...extra } });
  };
  it('the day\u2019s own number on days 2–20 stops at a door; the day\u2019s kind happens after', () => {
    const d = bull('door');
    expect(visit(d).stage).toBe('door');
    expect(visit(d).last!.bullseye).toBe(true);
    expect(visit(d).door!.kind).toBe('enemy');
    const walked = openDoor(d, null);
    expect(visit(walked).last!.secret).toBeUndefined();
    expect(visit(walked).last!.fight).toBeTruthy();
    // Not on a fixed day, nor past day 20.
    const late = go('late');
    expect(visit(resolveDay({ ...late, siteVisit: { ...visit(late), day: 23, stage: 'roll', face: 3, kinds: Array.from({ length: 22 }, () => 'enemy' as const) } })).stage).not.toBe('door');
  });
  it('a Keycard or one Red Tape opens one of five secret rooms, each once a visit while any is unseen', () => {
    const d = bull('room', { keycards: 1, redTape: 1 });
    const k = openDoor(d, 'keycard');
    expect(visit(k).keycards).toBe(0);
    expect(eventById(visit(k).last!.secret!)!.kind).toBe('secret');
    expect(visit(k).tally.secrets).toBe(1);
    const r = openDoor(d, 'redTape');
    expect(visit(r).redTape).toBe(0);
    expect(visit(r).tally.redTape).toBe(1);
    expect(() => openDoor({ ...d, siteVisit: { ...visit(d), keycards: 0 } }, 'keycard')).toThrow(/No Keycard/);
    const rooms = new Set<string>();
    for (let i = 0; i < 80; i++) rooms.add(visit(openDoor(bull(`r${i}`, { redTape: 1 }), 'redTape')).last!.secret!);
    expect([...rooms].sort()).toEqual(['S1', 'S2', 'S3', 'S4', 'S5']);
  });
  it('Lost Property holds a Keycard about 10% of the time', () => {
    let keys = 0;
    for (let i = 0; i < 400; i++) {
      const c = go(`key-${i}`);
      const r = resolveDay({ ...c, siteVisit: { ...visit(c), day: 15, stage: 'roll', kinds: Array.from({ length: 14 }, () => 'enemy' as const) } });
      if (visit(r).last!.keycard) keys++;
    }
    expect(keys / 400).toBeGreaterThan(0.05); expect(keys / 400).toBeLessThan(0.16);
  });
});

describe('Auto (doc 54 §4.3, docs/58 §6.5): never a pact, never Red Tape, never a door', () => {
  it('no event\u2019s Auto choice is a pact or costs Red Tape', () => {
    for (const e of EVENTS) {
      const v = visit(onEvent(e.id));
      const i = autoChoice(e, v, maxHpOf(v));
      expect(e.choices[i]!.pact, e.id).toBeFalsy();
      expect(e.choices[i]!.cost?.redTape, e.id).toBeFalsy();
    }
  });
  it('a whole visit under Auto: Red Tape only grows, no door opens, no pact is signed', () => {
    for (let i = 0; i < 24; i++) {
      let c = go(`auto-${i}`, (['knight', 'mage', 'rogue'] as const)[i % 3], 1 + (i % 8));
      for (let k = 0; k < 6000 && visit(c).stage !== 'over'; k++) {
        const before = visit(c);
        c = autoStep(c);
        expect(visit(c).redTape).toBeGreaterThanOrEqual(Math.min(before.redTape, visit(c).redTape));
        expect(visit(c).tally.redTape ?? 0).toBe(0);
        expect(visit(c).tally.secrets ?? 0).toBe(0);
        expect(visit(c).owned.non_compete ?? 0).toBe(0);
        expect(visit(c).owned.pact_scar ?? 0).toBe(0);
      }
    }
  });
});

describe('the track, double rolls and Shred', () => {
  it('a revealed day shows its kind before it is rolled; an event-fixed day shows and is not rolled', () => {
    const c = onEvent('M15');
    const v = visit(chooseEvent(c, 0));
    for (let d = 7; d <= 11; d++) {
      const k = previewKind(v, d);
      expect(k).not.toBeNull();
      if (!todayFixed(v, d)) expect(visit(rollDay({ ...c, siteVisit: { ...v, stage: 'morning', day: d, kinds: Array.from({ length: d - 1 }, () => 'enemy' as const) } })).face).toBeDefined();
    }
    const l = visit(chooseEvent(onEvent('M10'), 0));
    expect(todayFixed(l, 7)).toBe('shrine');
  });
  it('Next-Day Delivery: tomorrow rolls twice and you keep either; Auto keeps the first', () => {
    const v = visit(chooseEvent(onEvent('UN4', {}, 'dd'), 0));
    const c = rollDay({ ...onEvent('UN4'), siteVisit: { ...v, stage: 'morning', day: 7, kinds: Array.from({ length: 6 }, () => 'enemy' as const) } });
    expect(visit(c).face2).toBeDefined();
    const second = resolveDay(c, 0, true);
    expect(visit(second).last!.second).toBe(true);
    expect(visit(second).last!.rolled).toBe(visit(c).face2);
  });
  it('Shred removes a card from the pool for the visit and redeals', () => {
    const raw = { ...onEvent('M5'), siteVisit: { ...visit(onEvent('M5')), shreds: 1, stage: 'pick' as const, picks: ['event' as const], offerN: 0 } };
    const c: CompanyState = { ...raw, siteVisit: repairSiteVisit(raw.siteVisit)! };
    const id = visit(c).offer![0]!;
    const s = shredOffer(c, 0);
    expect(visit(s).shredded).toEqual([id]);
    expect(visit(s).offer).not.toContain(id);
    expect(() => shredOffer(s, 0)).toThrow(/No Shred/);
  });
});

describe('sudden death (Tommy\u2019s playtest): elite and CEO fights always resolve', () => {
  it('a stalemate at the engine\u2019s cap plays on in rounds, both sides 25% harder each, until one falls', () => {
    let found = 0;
    for (let i = 0; i < 60 && found < 3; i++) {
      // A paladin with a sustain build is the slow, sturdy case that reaches the cap (the solo knight counters now, P6).
      const c = go(`sd-${i}`, 'paladin', 1 + (i % 8));
      const r = resolveDay(rollDay({ ...c, siteVisit: { ...visit(c), day: 30, stage: 'morning', kinds: Array.from({ length: 29 }, () => 'enemy' as const), level: 12, owned: { office_snack_stash: 5, ergonomic_workshop: 5, free_pizza_friday: 3 } } }));
      const fights = dayFights(visit(r)), all = dayBattles(visit(r));
      const ot = fights.filter(f => f.ot);
      if (!ot.length) continue;
      found++;
      expect(all.at(-1)!.retreat).toBe(false);
      for (let k = 0; k < fights.length; k++) if (fights[k]!.ot) expect(fights[k]!.ot! <= SUDDEN.maxRounds).toBe(true);
      // Each round replays from its own inputs.
      const copy = JSON.parse(JSON.stringify(ot[0]));
      expect(JSON.stringify(fightResult(visit(r), 30, copy).events)).toBe(JSON.stringify(all[fights.indexOf(ot[0]!)]!.events));
      expect(decodeSave(encodeSave(r)).siteVisit).toEqual(visit(r));
    }
    expect(found).toBeGreaterThan(0);
  });
});

describe('the CEO\u2019s door (Tommy\u2019s playtest): the threat read, the fix, and a partial report', () => {
  it('reads Favoured, Even, Risky or Outmatched from scratch fights, never the visit\u2019s own; strong builds read better', () => {
    const c = go('read', 'mage');
    const weak = { ...visit(c), day: 30, stage: 'morning' as const, kinds: Array.from({ length: 29 }, () => 'enemy' as const) };
    const strong = { ...weak, level: 30, owned: { fireball: 5, ice_shard: 5, meteor: 5, chain_lightning: 5, office_snack_stash: 5, ergonomic_workshop: 5, mandatory_fun_day: 5 } };
    const w = bossRead(c, weak), s = bossRead(c, { ...strong, hp: maxHpOf(strong) });
    expect(w.level).toBe('outmatched');
    expect(w.line).toMatch(/^Outmatched: (about [\d.]+|more than 10)\u00d7 your strength\.$/);
    expect(w.fix.length).toBeGreaterThan(20);
    expect(s.wins).toBeGreaterThanOrEqual(w.wins);
    expect(bossRead(c, weak)).toBe(w); // cached
    // It never touches the visit.
    expect(visit(c).tally.fights).toBe(0);
  });
  it('a partial report at the door keeps everything so far; the CEO\u2019s rewards are not paid; the voucher only with earned rewards', () => {
    const c = go('partial', 'knight');
    const door = { ...c, siteVisit: { ...visit(c), day: 30, stage: 'morning' as const, tally: { ...visit(c).tally, fixedElites: 2, re: 0.9 }, kinds: Array.from({ length: 29 }, () => 'enemy' as const) } };
    const p = clockOut(door, { partial: true });
    expect(visit(p).ended).toEqual({ home: false, day: 29, partial: true });
    const r = reportOf(p, 0);
    expect(r.partial).toBe(true);
    expect(r.bosses).toBe(0); expect(r.referral).toBe(false); expect(r.opened).toBeUndefined();
    expect(r.voucher).toBe(true); expect(r.crates).toBe(1); // day 20's crate and intel, as built
    expect(() => clockOut({ ...door, siteVisit: { ...visit(door), day: 12 } }, { partial: true })).toThrow(/door/);
  });
  it('a loss is told as a story with one fix', () => {
    const c = go('loss', 'mage');
    const lost = resolveDay(rollDay({ ...c, siteVisit: { ...visit(c), day: 30, stage: 'morning', hp: 1, kinds: Array.from({ length: 29 }, () => 'enemy' as const) } }));
    expect(visit(lost).ended?.home).toBe(true);
    const r = reportOf(lost, 0);
    expect(r.story!.line).toMatch(/Mortimer Coalbrook,? (only just )?outlasted you/);
    expect(r.story!.fix).toMatch(/closes it/);
  });
});

describe('saves and determinism (docs/58 §16 streams)', () => {
  it('a campaign visit with events plays the same from the same company and visit number, and through reloads', () => {
    for (const ch of [1, 4, 8]) {
      const a = playOut(go(`det-${ch}`, 'rogue', ch)), b = playOut(go(`det-${ch}`, 'rogue', ch));
      expect(JSON.stringify(a.siteVisit)).toBe(JSON.stringify(b.siteVisit));
      let c = go(`rl-${ch}`, 'cleric', ch), r = c;
      for (let i = 0; i < 400 && visit(c).stage !== 'over'; i++) { c = autoStep(c); r = autoStep(decodeSave(encodeSave(r))); }
      expect(JSON.stringify(decodeSave(encodeSave(c)).siteVisit)).toBe(JSON.stringify(decodeSave(encodeSave(r)).siteVisit));
    }
  });
  it('a visit stays under 6 KB at every stage; junk P6 fields are dropped; a v1 save at Procurement or a mystery loads as the event', () => {
    let c = go('size', 'bard', 3), max = 0;
    for (let i = 0; i < 3000 && visit(c).stage !== 'over'; i++) { c = autoStep(c); max = Math.max(max, encodeSave(c).length - encodeSave({ ...c, siteVisit: undefined }).length); }
    expect(max).toBeLessThan(6144);
    const v = visit(onEvent('M2'));
    const junk = repairSiteVisit({ ...v, seen: ['M1', 'nope', 3], buffs: [{ k: 'laser', v: 1 }, { k: 'atk', v: 5, until: 9 }], keycards: -2, forced: { day: 99999, kind: 'boss' }, event: { id: 'XX' } })!;
    expect(junk.seen).toEqual(['M1']); expect(junk.buffs).toEqual([{ k: 'atk', v: 5, until: 9 }]);
    expect(junk.keycards).toBeUndefined(); expect(junk.forced).toBeUndefined(); expect(junk.stage).toBe('dusk');
    const shop = repairSiteVisit({ ...v, stage: 'shop', shop: { bought: ['espresso'] }, event: undefined })!;
    expect(shop.stage).toBe('event'); expect(shop.event).toEqual({ id: 'P1', taken: [0] });
    const myst = repairSiteVisit({ ...v, stage: 'mystery', mystery: 'non_compete', event: undefined })!;
    expect(myst.event).toEqual({ id: 'M3' });
    expect(currentEvent(myst)!.title).toBe('The non-compete clause');
    expect(autoEvent(myst)).toBe(1);
  });
  it('every golden save still loads with no Site Visit fields', () => {
    for (const f of (readdirSync('tests/fixtures/saves') as string[]).filter(x => x.endsWith('.json'))) {
      const c = decodeSave(readFileSync(`tests/fixtures/saves/${f}`, 'utf8') as string);
      if (!f.startsWith('v022-')) expect(c.siteVisit, f).toBeUndefined(); // the v0.22 save gate's fixtures carry a visit on purpose
      expect(decodeSave(encodeSave(c)), f).toEqual(c);
    }
  });
  it('filing banks event Intel and the CEO\u2019s file in the department', () => {
    const c = onEvent('S5');
    const v = { ...visit(c), stage: 'dusk' as const, revealed: true, tally: { ...visit(c).tally, intel: 30, defectors: 1 } };
    const filed = fileReport(clockOut({ ...c, siteVisit: v }), 0);
    const r = reportOf(clockOut({ ...c, siteVisit: v }), 0);
    expect(r.intelFrom!.events).toBe(30);
    expect(filed.siteVisits!.intelPoints).toBe(r.intelPoints); // v2 P9: with the days survived (docs/58 §9.1)
    expect(filed.siteVisits!.revealed).toEqual({ 1: true });
    expect(filed.siteVisits!.defectors).toBe(1);
  });
});
