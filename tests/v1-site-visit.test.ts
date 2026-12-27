// v1 Competitor Analysis (docs/54, change 20261225-claude-site-visit-build-001): the Site Visit engine. The schedule,
// the d20 table and Red Tape, level-ups and the card pool, fights through the real battle engine, determinism from the
// company seed and visit number, the Travel Voucher clock, rewards against the frontier raid pot, Nemesis intel, the
// unlock (3rd win in Dungeon 4), save repair and golden-save round trips, and the doc 54 numbers on this engine.
// @ts-ignore -- Node built-ins; the browser project has no Node types.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { raidPot, soulsPerHour } from '../src/v04/engine/data05';
import { simulateBattle } from '../src/v04/engine/battle';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { featureUnlock, isEarned, pendingAnnouncements, baselineUnlocks, usedBefore } from '../src/v04/engine/unlocks';
import { EXIT_INTERVIEW } from '../src/v04/engine/data07';
import {
  VISIT, VOUCHERS, agentCombatant, applicants, autoPick, autoStep, beginVisit, chooseEvent, chooseOffer, clockOut, dayBattle, deptAt,
  faceKind, fileReport, fixedKind, foeCombatant, maxHpOf, nextDay, nextVoucherIn, nudgeOptions, offerPool, playOut, quietDay, reportOf,
  repairSiteVisit, repairSiteVisits, rerollOffer, resolveDay, rollDay, seniorityLevel, startBlock, startVisit, vouchersHeld, type Agent, type SiteVisitState,
} from '../src/v04/engine/siteVisit';
import { D20, VISIT_CARDS, visitCard } from '../src/v04/engine/siteVisitData';
import { cardEffect, cardName } from '../src/v04/engine/siteVisitText';
import { departmentTour } from '../src/v04/ui/guide/tours';
import { handbookPage } from '../src/v04/ui/help/handbook';
import { pickAppearance } from '../src/v04/engine/appearances';
import { CLASS_IDS, type ClassId } from '../src/v04/engine/types';
import { mainRaid, study } from '../tools/sim/siteVisit';
import { setFeature, featureOn } from '../src/v04/engine/features';
/** The classic chapter mode (doc 54): with the rival ladder on (v0.36.1) trips run the ladder, whose numbers have their own guards (rival-ladder*.test.ts). */
const withLadderOff = (fn: () => void) => { const was = featureOn('rivalLadder'); setFeature('rivalLadder', false); try { fn(); } finally { setFeature('rivalLadder', was); } };

const HOUR = 3_600_000;
/** A company at Dungeon 4 with `wins` wins, D1–D3 cleared, and a few Case Files cards. */
function at(seed: string, wins = 3): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const album = Object.fromEntries((['knight', 'mage', 'rogue', 'cleric'] as ClassId[]).map((cls, i) => [pickAppearance(cls, `${seed}:card:${cls}`), i + 1]));
  return { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: wins }], album, seen: ['unlocks:baseline'] };
}
const agent = (cls: ClassId, card = `card-${cls}`): Agent => ({ card, cls, name: 'Agent Test', look: pickAppearance(cls, card) });
const visit = (c: CompanyState): SiteVisitState => c.siteVisit!;
/** Step under Auto until `pred` holds (or the visit ends). */
function until(c: CompanyState, pred: (v: SiteVisitState) => boolean, max = 5000): CompanyState {
  for (let i = 0; i < max && c.siteVisit && !pred(c.siteVisit) && c.siteVisit.stage !== 'over'; i++) c = autoStep(c);
  return c;
}

describe('the unlock (doc 54 §7.1): the 3rd win in Dungeon 4, with a memo, a Spotlight tour and a Handbook page', () => {
  it('opens at 3 wins in Dungeon 4, not before; on HQ › Company', () => {
    expect(featureUnlock('site_visits').rule).toEqual({ kind: 'wins', dungeon: 4, wins: 3 });
    expect(featureUnlock('site_visits').where).toBe('company');
    expect(featureUnlock('site_visits').name).toBe('Competitor Analysis');
    expect(isEarned(at('u-early', 2), 'site_visits')).toBe(false);
    expect(isEarned(at('u-on', 3), 'site_visits')).toBe(true);
    expect(startBlock(at('u-early', 2))).toMatch(/3 wins in Dungeon 4/);
    expect(startBlock(at('u-on', 3))).toBeNull();
  });
  it('queues the memo once earned, and grandfathers a save that already visited', () => {
    const c = at('u-memo', 3);
    expect(pendingAnnouncements(c)).toContain('site_visits');
    const early = at('u-used', 1);
    expect(usedBefore(early, 'site_visits')).toBe(false);
    expect(usedBefore({ ...early, siteVisits: repairSiteVisits({ vouchers: 1 })! }, 'site_visits')).toBe(true);
    expect(pendingAnnouncements(baselineUnlocks({ ...at('u-base', 3), seen: [] }))).not.toContain('site_visits'); // an old save opens it silently
  });
  it('has a Spotlight tour on the department row and a Handbook page with the real numbers', () => {
    const tour = departmentTour('site_visits');
    expect(tour.length).toBeGreaterThan(0);
    expect(tour.every(s => s.target === '[data-spot="site-visits"]')).toBe(true);
    const page = handbookPage('site_visits');
    expect(page.title).toBe('Competitor Analysis');
    expect(page.body).toMatch(/30 business days/);
    expect(page.body).toMatch(/1 every 8 h, hold 3/);
    expect(page.body.length).toBeLessThanOrEqual(420);
    expect(page.example.length).toBeLessThanOrEqual(160);
  });
});

describe('the schedule and the d20 (doc 54 §3)', () => {
  it('elites on 10 and 20, the Break Room on 29, the Lord on 30, then the same every 30 days in Overtime', () => {
    expect(fixedKind(1)).toBe('start');
    for (const d of [10, 20, 40, 50, 70]) expect(fixedKind(d)).toBe('elite');
    for (const d of [30, 60, 90]) expect(fixedKind(d)).toBe('boss');
    for (const d of [29, 59]) expect(fixedKind(d)).toBe('rest');
    // docs/58 [C11]: day 15 is always Lost Property (the leaked memo), every 30 days in Overtime too.
    for (const d of [15, 45, 75]) expect(fixedKind(d)).toBe('treasure');
    for (const d of [2, 9, 11, 14, 16, 19, 21, 28, 31, 44, 46]) expect(fixedKind(d)).toBeNull();
  });
  it('the table: fight 40%, Lost Property 15%, Break Room 10%, Procurement 10%, Mystery 20%, elite ambush 5%', () => {
    const count: Record<string, number> = {};
    for (let f = 1; f <= 20; f++) { const k = faceKind(f, 2).kind; count[k] = (count[k] ?? 0) + 1; }
    expect(count).toEqual({ enemy: 8, treasure: 3, shrine: 2, merchant: 2, mystery: 4, ambush: 1 });
    expect(D20.reduce((t, r) => t + r.faces, 0)).toBe(20);
  });
  it('the pacing guard: the day before an elite or the Lord is never a fight', () => {
    expect(quietDay(9) && quietDay(19) && quietDay(39)).toBe(true);
    for (let f = 1; f <= 20; f++) { const k = faceKind(f, 9).kind; expect(['enemy', 'ambush']).not.toContain(k); }
    expect(faceKind(4, 9)).toEqual({ kind: 'treasure', quiet: true });
    expect(faceKind(20, 19)).toEqual({ kind: 'mystery', quiet: true });
  });
  it('rolled days follow the table over many visits (each face once in 20)', () => {
    const kinds: Record<string, number> = {};
    let n = 0;
    for (let i = 0; i < 60; i++) {
      let c = beginVisit(at(`d20-${i}`), agent('knight'), 0);
      for (let d = 2; d <= 8; d++) {
        c = { ...c, siteVisit: { ...visit(c), day: d, stage: 'morning' } };
        c = rollDay(c);
        kinds[faceKind(visit(c).face!, d).kind] = (kinds[faceKind(visit(c).face!, d).kind] ?? 0) + 1; n++;
      }
    }
    const share = (k: string) => (kinds[k] ?? 0) / n;
    expect(share('enemy')).toBeGreaterThan(0.33); expect(share('enemy')).toBeLessThan(0.47);
    expect(share('mystery')).toBeGreaterThan(0.14); expect(share('mystery')).toBeLessThan(0.26);
    expect(share('ambush')).toBeLessThan(0.09);
  });
  it('Red Tape bends the roll by one and costs a token; it can never bend a fixed day; Auto never spends it', () => {
    let c = beginVisit(at('rt'), agent('rogue'), 0);
    c = until(c, v => v.stage === 'roll' && v.face !== undefined && v.face > 1 && v.face < 20);
    const v = visit(c);
    expect(v.redTape).toBe(VISIT.redTapeStart);
    const opts = nudgeOptions(v);
    expect(opts.map(o => o.nudge)).toEqual([-1, 0, 1]);
    const up = resolveDay(c, 1);
    expect(visit(up).redTape).toBe(v.redTape - 1);
    expect(visit(up).last!.face).toBe(v.face! + 1);
    expect(visit(up).last!.rolled).toBe(v.face);
    expect(visit(up).kinds[v.day - 1]).toBe(opts[2]!.kind);
    expect(() => resolveDay({ ...c, siteVisit: { ...v, redTape: 0 } }, -1)).toThrow(/No Red Tape/);
    // A whole visit under Auto: the token count only ever grows (one every 10 days, at most 3).
    let a = beginVisit(at('rt-auto'), agent('paladin'), 0), low: number = VISIT.redTapeStart;
    for (let i = 0; i < 4000 && a.siteVisit && a.siteVisit.stage !== 'over'; i++) { const before = a.siteVisit.redTape; a = autoStep(a); low = Math.min(low, a.siteVisit!.redTape - before + 1); }
    expect(low).toBeGreaterThanOrEqual(1);
  });
});

describe('the contractor, picks and the build (doc 54 §4)', () => {
  it('starts with a free onboarding pick of 1 of 3 and levels on XP: +7% stats, a 15% heal, a pick each time', () => {
    let c = beginVisit(at('pick'), agent('mage'), 0);
    c = until(c, v => v.stage === 'pick');
    expect(visit(c).picks[0]).toBe('start');
    expect(visit(c).offer).toHaveLength(3);
    expect(new Set(visit(c).offer).size).toBe(3);
    c = until(c, v => v.level >= 2 && v.stage === 'pick' && v.picks[0] === 'level');
    expect(visit(c).picks[0]).toBe('level');
  });
  it('offers only the class\u2019s own signature, never a hidden card, and at most four actives', () => {
    const v = visit(beginVisit(at('pool'), agent('bard'), 0));
    const pool = offerPool(v).map(card => card.id);
    expect(pool).toContain('sig_bard');
    expect(pool.filter(id => id.startsWith('sig_'))).toEqual(['sig_bard']);
    expect(pool).not.toContain('non_compete');
    const four = offerPool({ ...v, owned: { fireball: 1, ice_shard: 1, meteor: 1, paper_cut: 1 } }).filter(card => card.active).map(card => card.id);
    expect(four.sort()).toEqual(['fireball', 'ice_shard', 'meteor', 'paper_cut']);
    // v2 P7 (docs/58 §6.1) grew v1's 8 actives, 17 passives and 8 signatures to 12, 37 and 16 (tests/v2-site-visit-build.test.ts has the 77).
    expect(VISIT_CARDS.filter(card => card.active)).toHaveLength(12);
    expect(VISIT_CARDS.filter(card => card.cls)).toHaveLength(16);
    expect(VISIT_CARDS.filter(card => !card.active && !card.cls && !card.hidden)).toHaveLength(37);
    for (const card of VISIT_CARDS) { expect(cardName(card.id)).not.toMatch(/_/); expect(cardEffect(card.id).length).toBeGreaterThan(5); }
  });
  it('a pick keeps the card; the same active again levels it; two Revise and resubmit rerolls a visit', () => {
    let c = beginVisit(at('reroll'), agent('knight'), 0);
    c = until(c, v => v.stage === 'pick');
    const hand = visit(c).offer!;
    const r1 = rerollOffer(c);
    expect(visit(r1).rerolls).toBe(1);
    expect(visit(r1).offer).not.toEqual(hand);
    const r2 = rerollOffer(r1);
    expect(() => rerollOffer(r2)).toThrow(/No rerolls/);
    const picked = chooseOffer(c, 0);
    expect(visit(picked).owned[hand[0]!]).toBe(1);
    expect(visit(picked).tally.picks).toBe(1);
    expect(() => chooseOffer(c, 7)).toThrow(/not on offer/);
  });
  it('Auto-pick takes the strongest card, rerolling only a weak hand', () => {
    let c = beginVisit(at('auto'), agent('ranger'), 0);
    c = until(c, v => v.stage === 'pick');
    const v = visit(c);
    expect(autoPick({ ...v, offer: ['hazard_pay', 'office_thistles', 'fireball'] })).toBe(2);
    expect(autoPick({ ...v, offer: ['hazard_pay', 'hazard_pay', 'hazard_pay'] })).toBe('reroll');
    expect(autoPick({ ...v, rerolls: 0, offer: ['hazard_pay', 'office_thistles', 'constructive_feedback'] })).toBe(1);
  });
});

describe('fights run through the existing battle engine, unchanged', () => {
  it('the day\u2019s fight replays from its inputs, event for event, and its result is the visit\u2019s HP', () => {
    let c = beginVisit(at('fight'), agent('barbarian'), 0);
    c = until(c, v => v.stage !== 'roll' && !!v.last?.fight);
    const v = visit(c);
    const f = v.last!.fight!;
    const { me, mods } = agentCombatant({ agent: v.agent, seniority: v.seniority, level: f.hero.level, owned: f.hero.owned, revive: f.hero.revive }, f.hero.hp);
    const direct = simulateBattle({ crew: [me], enemies: f.foes.map(foeCombatant), seed: `${v.seed}:d${v.last!.day}`, mods });
    const replay = dayBattle(v)!;
    expect(JSON.stringify(replay.events)).toBe(JSON.stringify(direct.events));
    expect(replay.units[0]!.side).toBe('crew');
    expect(replay.units.slice(1).every(u => u.side === 'enemy')).toBe(true);
    if (f.won) expect(direct.winner).toBe('crew');
    // A replay from a saved copy (a fresh object) is the same fight.
    const loaded = decodeSave(encodeSave(c)).siteVisit!;
    expect(JSON.stringify(dayBattle(loaded)!.events)).toBe(JSON.stringify(direct.events));
  });
  // v0.36.1: the CEO's name is the chapter-mode rival's (doc 58 [C4]); the ladder's firms have their own guards.
  it('elites are a tougher monster plus an aide; day 30 is the rival\u2019s CEO (docs/58 [C4]) with one aide, in two phases', () => withLadderOff(() => {
    let c = beginVisit(at('elite'), agent('paladin'), 0);
    c = until(c, v => v.last?.kind === 'elite' && v.stage !== 'roll');
    const e = visit(c).last!.fight!.foes;
    expect(e).toHaveLength(2);
    expect(e[0]!.role).toBe('elite'); expect(e[0]!.boss).toBe(true); expect(e[1]!.role).toBe('aide');
    expect(e[0]!.name).toBe('Head Caretaker'); expect(e[0]!.special).toBe('shield_self');
    let b = beginVisit(at('lord'), agent('paladin'), 0);
    b = { ...b, siteVisit: { ...visit(b), day: 30, stage: 'morning', level: 12, owned: { fireball: 5, ice_shard: 5, office_snack_stash: 5 } } };
    b = resolveDay(rollDay(b));
    const l = visit(b).last!.fight!.foes;
    expect(l[0]!.role).toBe('lord'); expect(l[0]!.lord).toBeUndefined(); expect(l[0]!.name).toBe('Mortimer Coalbrook'); expect(l).toHaveLength(2);
    expect(l[1]!.role).toBe('aide');
    if (visit(b).last!.fight!.won) expect(visit(b).last!.phases).toHaveLength(1);
  }));
});

describe('determinism (doc 54 §9.3): from the company seed and the visit number only', () => {
  it('the same company and visit number play the same visit; the next visit number is a new one', () => {
    const play = (seed: string) => playOut(beginVisit(at(seed), agent('cleric'), 0));
    const a = play('det'), b = play('det');
    expect(JSON.stringify(a.siteVisit)).toBe(JSON.stringify(b.siteVisit));
    const second = playOut(beginVisit(fileReport(a, 0), agent('cleric'), 0));
    expect(visit(second).seed).not.toBe(visit(a).seed);
    expect(visit(second).no).toBe(1);
  });
  it('a reload between any two steps changes nothing', () => {
    let c = beginVisit(at('reload'), agent('rogue'), 0), r = c;
    for (let i = 0; i < 400 && c.siteVisit!.stage !== 'over'; i++) { c = autoStep(c); r = autoStep(decodeSave(encodeSave(r))); }
    expect(JSON.stringify(decodeSave(encodeSave(c)).siteVisit)).toBe(JSON.stringify(decodeSave(encodeSave(r)).siteVisit));
  });
  it('applicants come from Case Files, one per class, and stay the same until a visit starts', () => {
    const c = at('apps');
    const a = applicants(c);
    expect(a).toHaveLength(3);
    expect(new Set(a.map(x => x.cls)).size).toBe(3);
    for (const x of a) expect(c.album[x.card]).toBeGreaterThan(0);
    expect(applicants(c)).toEqual(a);
    const started = startVisit(c, 1, 0);
    expect(visit(started).agent.card).toBe(a[1]!.card);
    expect(applicants({ ...started, siteVisit: undefined }).map(x => x.card)).not.toEqual(a.map(x => x.card).concat('x'));
  });
});

describe('Travel Vouchers (doc 54 §7.2): one every 8 h, hold 3, never expire, no energy', () => {
  it('the first is on the desk when the department opens; the clock fills the tray and stops while it is full', () => {
    const c = at('v');
    expect(vouchersHeld(c, 0)).toBe(1);
    const s = deptAt(c, 0)!;
    const c1 = { ...c, siteVisits: s };
    expect(vouchersHeld(c1, 8 * HOUR - 1)).toBe(1);
    expect(vouchersHeld(c1, 8 * HOUR)).toBe(2);
    expect(vouchersHeld(c1, 16 * HOUR)).toBe(3);
    expect(vouchersHeld(c1, 1000 * HOUR)).toBe(3); // never more, never fewer
    expect(nextVoucherIn({ ...c1, siteVisits: deptAt(c1, 30 * HOUR)! }, 30 * HOUR)).toBeNull();
    expect(VOUCHERS).toEqual({ everyMs: 8 * HOUR, hold: 3, start: 1 });
  });
  it('a visit costs nothing to start, with or without vouchers, as often as you like', () => {
    let c: CompanyState = { ...at('free'), siteVisits: { ...deptAt(at('free'), 0)!, vouchers: 0 } };
    for (let i = 0; i < 3; i++) { const before = { gold: c.gold, gems: c.gems }; c = startVisit(c, 0, 0); expect({ gold: c.gold, gems: c.gems }).toEqual(before); c = fileReport(clockOut(c), 0); }
    expect(c.siteVisits!.started).toBe(3);
  });
  it('is spent only when the visit earns its rewards (day 20), and a visit sent home early keeps it', () => {
    const base = at('spend');
    const early = clockOut(beginVisit(base, agent('knight'), 0));
    expect(reportOf(early, 0).voucher).toBe(false);
    expect(fileReport(early, 0).siteVisits!.vouchers).toBe(1);
    const past20 = { ...early, siteVisit: { ...visit(early), tally: { ...visit(early).tally, fixedElites: 2 } } };
    const r = reportOf(past20, 0);
    expect(r.voucher && r.intel).toBe(true);
    expect(r.crates).toBe(1);
    expect(fileReport(past20, 0).siteVisits!.vouchers).toBe(0);
  });
});

describe('the Field Report (doc 54 §6): gold in raid pots of the frontier, souls, and the voucher rewards', () => {
  it('pays 0.025 RE a day to day 30 (0.035 after), +0.12 an elite, +0.4 the first Lord, in the frontier\u2019s raid pot', () => {
    const c = playOut(beginVisit(at('pay'), agent('ranger'), 0));
    const v = visit(c);
    const r = reportOf(c, 0);
    const days = v.ended!.day;
    // v2 P6: the Petty Cash prizes are paid into the same claim (under the same cap); a Please Hold or a Sluice Gate spends a day's pay.
    const expected = Math.min(days, 30) * VISIT.rePerDay + Math.max(0, days - 30) * VISIT.rePerDayOvertime + v.tally.fixedElites * VISIT.reElite + (v.tally.bosses ? VISIT.reBoss : 0) + Math.max(0, v.tally.bosses - 1) * VISIT.reBoss2
      + (v.tally.prizes ?? 0) - (v.tally.unpaid ?? 0);
    expect(r.re).toBeCloseTo(expected, 2);
    expect(r.gold).toBe(Math.round(Math.min(VISIT.reCap, r.re) * raidPot(4, 1, false)));
    expect(r.capped).toBe(r.re > VISIT.reCap);
    expect(r.souls).toBe(Math.max(1, Math.round(v.tally.kills * VISIT.soulsPerFoe * soulsPerHour(4))));
    const filed = fileReport(c, 0);
    expect(filed.gold).toBe(c.gold + r.gold);
    expect(filed.souls).toBe(c.souls + r.souls);
    expect(filed.siteVisit).toBeUndefined();
    expect(filed.siteVisits!.last!.gold).toBe(r.gold);
    expect(filed.siteVisits!.agents['card-ranger']!.days).toBe(days);
    expect(filed.siteVisits!.best['1']).toBe(r.day);
  });
  it('the Lord pays a Supply Crate and an Exit Interview referral with a voucher; intel strips the Nemesis counter', () => withLadderOff(() => {
    const base: CompanyState = { ...at('lord-pay'), nemesis: { met: 1, at: 4, beaten: 1, escaped: 0, counter: { kind: 'trap', trap: 'spikes' } }, exitVouchers: 1 };
    const c = clockOut(beginVisit(base, agent('knight'), 0));
    const won = { ...c, siteVisit: { ...visit(c), tally: { ...visit(c).tally, fixedElites: 2, bosses: 1 } } };
    const r = reportOf(won, 0);
    expect(r).toMatchObject({ voucher: true, crates: 2, referral: true, intel: true, intelItem: 'steel-toed boots' });
    const filed = fileReport(won, 0);
    expect(filed.chestsOpened).toBe((base.chestsOpened ?? 0) + 2);
    expect(filed.inventory.length).toBeGreaterThan(base.inventory.length);
    expect(filed.exitVouchers).toBe(2);
    expect(filed.nemesis!.counter).toBeUndefined();
    expect(filed.nemesis!.beaten).toBe(1);
    expect(filed.siteVisits!.intel).toBe(1);
    expect(filed.siteVisits!.chapters).toBe(2); // the next chapter opens
    // The referral tray keeps its cap.
    expect(fileReport({ ...won, exitVouchers: EXIT_INTERVIEW.cap }, 0).exitVouchers).toBe(EXIT_INTERVIEW.cap);
  }));
  it('losing costs nothing: the report pays everything earned before the day you were sent home', () => {
    let c = beginVisit(at('lose'), agent('mage'), 0);
    c = { ...c, siteVisit: { ...visit(c), day: 30, stage: 'morning', hp: 1 } };
    c = resolveDay(rollDay(c));
    expect(visit(c).stage).toBe('over');
    expect(visit(c).ended).toEqual({ home: true, day: 29 });
    const before = { gold: c.gold, gems: c.gems, monsters: c.monsters.length };
    const filed = fileReport(c, 0);
    expect(filed.gold).toBeGreaterThanOrEqual(before.gold);
    expect({ gems: filed.gems, monsters: filed.monsters.length }).toEqual({ gems: before.gems, monsters: before.monsters });
  });
  it('C2: the expense claim is capped at 1.25 RE a visit (Overtime past it still counts for days, seniority and records)', () => {
    expect(VISIT.reCap).toBe(1.25);
    const c = clockOut(beginVisit(at('cap'), agent('knight'), 0));
    const rich = { ...c, siteVisit: { ...visit(c), tally: { ...visit(c).tally, re: 2.4 } } };
    const r = reportOf(rich, 0);
    expect(r.re).toBe(2.4);
    expect(r.capped).toBe(true);
    expect(r.gold).toBe(Math.round(1.25 * raidPot(4, 1, false)));
    expect(reportOf(c, 0).capped).toBe(false);
  });
  it('C1: a chapter is \u00d71.08 harder than the last; the monster tier rises every 4 chapters', () => {
    expect(VISIT.chapterStep).toBe(1.08);
    expect(VISIT.tierEveryChapters).toBe(4);
    const foeAt = (chapter: number, day: number) => {
      let c = beginVisit({ ...at(`ch-${chapter}`), siteVisits: { ...deptAt(at(`ch-${chapter}`), 0)!, chapters: 8 } }, agent('knight'), 0, { chapter });
      c = { ...c, siteVisit: { ...visit(c), day, stage: 'morning' } };
      return visit(resolveDay(rollDay(c))).last!.fight!.foes;
    };
    const one = foeAt(1, 30), two = foeAt(2, 30), five = foeAt(5, 30);
    expect(two[0]!.scale / one[0]!.scale).toBeCloseTo(1.08, 5);
    expect(five[0]!.scale / one[0]!.scale).toBeCloseTo(1.08 ** 4, 5);
    // The tier: chapters 1–4 share one; chapter 5 is one tier up (read from the day-10 elite's aide, a pick from the tier's pool).
    const tierOf = (t: string) => [0, 1, 2, 3, 4].find(k => ([['goblin_grunt', 'slime_intern', 'goblin_shaman', 'skeleton_clerk', 'mimic_accountant', 'imp_marketing', 'ogre_bouncer', 'spider_hr'],
      ['hellhound_courier', 'gargoyle_night_guard', 'orc_union_rep', 'mummy_records_clerk', 'gremlin_it', 'cultist_compliance_officer', 'wisp_consultant'],
      ['succubus_sales_rep', 'lich_accountant', 'minotaur_middle_manager', 'werewolf_night_lead', 'banshee_receptionist', 'plague_doctor', 'brimstone_golem_doorman', 'wraith_auditor']] as string[][])[k]?.includes(t));
    for (const ch of [1, 2, 3, 4]) expect(tierOf(foeAt(ch, 10)[1]!.type), `chapter ${ch}`).toBe(0);
    expect(tierOf(foeAt(5, 10)[1]!.type)).toBe(1);
  });
  it('seniority: level n needs 15 \u00d7 (1 + \u2026 + n) days, up to 10, +3% to every stat a level', () => {
    expect([0, 14, 15, 44, 45, 225, 825, 99999].map(seniorityLevel)).toEqual([0, 0, 1, 1, 2, 5, 10, 10]);
    const v = visit(beginVisit(at('sen'), agent('knight'), 0));
    expect(maxHpOf({ ...v, seniority: 10 }) / maxHpOf(v)).toBeCloseTo(1.3, 1);
  });
});

describe('Procurement and the mysteries (v2 [C3]: they are events now; the v1 ones are P1 and M1–M5 of the library)', () => {
  it('Procurement sells an espresso (40% heal) and a course (a pick), one of each, for petty cash', () => {
    let c = beginVisit(at('shop'), agent('cleric'), 0);
    c = { ...c, siteVisit: { ...visit(c), stage: 'event', event: { id: 'P1' }, cash: 100, hp: 10, owned: {} } };
    const e = chooseEvent(c, 0);
    expect(visit(e).cash).toBe(70);
    expect(visit(e).hp).toBeGreaterThan(10);
    expect(() => chooseEvent(e, 0)).toThrow(/not open/);
    const course = chooseEvent(e, 1);
    expect(visit(course).stage).toBe('pick');
    const back = chooseOffer(course, 0);
    expect(visit(back).stage).toBe('event');
    expect(visit(chooseEvent(back, 2)).stage).toBe('dusk');
    expect(() => chooseEvent({ ...c, siteVisit: { ...visit(c), cash: 5 } }, 1)).toThrow(/not open/);
  });
  it('the Non-compete Clause gives a level-3 active for 12% max HP; Auto declines it', () => {
    let c = beginVisit(at('nc'), agent('knight'), 0);
    c = { ...c, siteVisit: { ...visit(c), stage: 'event', event: { id: 'M3' }, owned: { peer_review: 1 } } };
    const max = maxHpOf(visit(c));
    const signed = chooseEvent(c, 0);
    const active = Object.keys(visit(signed).owned).find(id => visitCard(id)?.active)!;
    expect(visit(signed).owned[active]).toBe(3);
    expect(maxHpOf(visit(signed))).toBeLessThan(max);
    expect(visit(autoStep(c)).owned[active]).toBeUndefined();
    expect(Object.keys(visit(autoStep(c)).owned)).toEqual(['peer_review']);
  });
  it('the Suggestion Box shows its odds and pays a pick or costs 8% HP', () => {
    let read = 0, n = 0;
    for (let i = 0; i < 80; i++) {
      let c = beginVisit(at(`sb-${i}`), agent('rogue'), 0);
      c = { ...c, siteVisit: { ...visit(c), day: 5, stage: 'event', event: { id: 'M1' } } };
      const after = visit(chooseEvent(c, 0));
      n++; if (after.last?.event?.outcome === 0) { read++; expect(after.picks).toContain('event'); } else expect(after.last!.hurt).toBeGreaterThan(0);
    }
    expect(read / n).toBeGreaterThan(0.5); expect(read / n).toBeLessThan(0.8);
  });
});

describe('saves: optional fields with repair; golden saves round-trip', () => {
  it('a visit in progress round-trips at every stage', () => {
    let c = beginVisit(at('save'), agent('bard'), 0);
    const seen = new Set<string>();
    for (let i = 0; i < 3000 && c.siteVisit!.stage !== 'over'; i++) {
      c = autoStep(c);
      const v = visit(c);
      if (!seen.has(v.stage)) { seen.add(v.stage); expect(decodeSave(encodeSave(c)).siteVisit).toEqual(v); }
    }
    expect([...seen].sort()).toEqual(expect.arrayContaining(['dusk', 'morning', 'over', 'pick', 'roll']));
    expect(encodeSave(c).length - encodeSave({ ...c, siteVisit: undefined }).length).toBeLessThan(4096);
  });
  it('junk is repaired: an unreadable visit or department is absent; bad fields fall back', () => {
    for (const junk of [null, 3, 'x', [], {}, { seed: 's' }, { seed: 's', agent: { cls: 'wizard' } }]) expect(repairSiteVisit(junk)).toBeUndefined();
    for (const junk of [null, 'x', [1]]) expect(repairSiteVisits(junk)).toBeUndefined();
    const v = visit(beginVisit(at('junk'), agent('knight'), 0));
    const bad = repairSiteVisit({ ...v, day: 3, owned: { fireball: 99, nope: 2 }, hp: -5, redTape: 50, stage: 'pick', offer: ['nope'], kinds: ['enemy', 'dragon'] })!;
    expect(bad.owned).toEqual({ fireball: 5 });
    expect(bad.redTape).toBe(VISIT.redTapeMax);
    expect(bad.hp).toBeGreaterThan(0);
    expect(bad.offer).toHaveLength(3);
    expect(bad.kinds).toEqual(['enemy', 'enemy']);
    // v2 (docs/58 [C1]): eight rival chapters.
    expect(repairSiteVisits({ vouchers: 9, nextAt: 5, chapters: 40, best: { 1: 30, 99: 4 }, agents: { a: { days: -3 } } })).toMatchObject({ vouchers: 3, nextAt: null, chapters: 8, best: { 1: 30 }, agents: { a: { days: 0, best: 0 } } });
  });
  it('every golden save decodes with no Site Visit fields and re-encodes to the same company', () => {
    const dir = 'tests/fixtures/saves';
    for (const f of (readdirSync(dir) as string[]).filter(x => x.endsWith('.json'))) {
      const c = decodeSave(readFileSync(`${dir}/${f}`, 'utf8') as string);
      // The v0.22 save gate's fixtures (v022-*) carry the Site Visit fields on purpose; the older ones have none.
      if (!f.startsWith('v022-')) { expect(c.siteVisit, f).toBeUndefined(); expect(c.siteVisits, f).toBeUndefined(); }
      expect(decodeSave(encodeSave(c)), f).toEqual(c);
      // A golden save with a visit filed on it round-trips too.
      if (f === '8h.json') {
        const visited = fileReport(playOut(beginVisit(c, agent('knight'), 0)), 0);
        expect(decodeSave(encodeSave(visited))).toEqual(decodeSave(encodeSave(decodeSave(encodeSave(visited)))));
        expect(decodeSave(encodeSave(visited)).siteVisits).toEqual(visited.siteVisits);
      }
    }
  });
});

describe('the doc 54 numbers on this engine (tools/sim/siteVisit.ts, 30 seeds × 8 classes)', () => {
  // Over 1,920 visits (240 seeds) a first visit under Auto beats the Lord 19.7%; the doc's 26% is the model's player, who
  // signs the Non-compete Clause (26.2% on this engine when Auto signs it). Auto never signs (doc 54 §7.3), so the band is 15–35%.
  it('a first visit beats the Lord about a fifth to a quarter of the time; gold a minute stays below raiding at every speed', () => withLadderOff(() => {
    const row = study('guard', 30);
    const raid = mainRaid(10);
    expect(row.boss30).toBeGreaterThanOrEqual(15); expect(row.boss30).toBeLessThanOrEqual(35);
    expect(row.pass10).toBeGreaterThan(90);
    for (const speed of [1, 2, 4] as const) expect(row.rePerMin[speed]).toBeLessThan(raid.rePerMin[speed]);
    for (const cls of CLASS_IDS) expect(row.byClass[cls]).toBeLessThan(60);
  }), 60_000);
  it('next day and clock out keep the visit\u2019s rules', () => {
    let c = beginVisit(at('dusk'), agent('knight'), 0);
    c = until(c, v => v.stage === 'dusk');
    const v = visit(c);
    expect(visit(nextDay(c)).day).toBe(v.day + 1);
    expect(visit(clockOut(c)).ended).toEqual({ home: false, day: v.day });
    expect(() => nextDay(clockOut(c))).toThrow(/not waiting/);
  });
});
