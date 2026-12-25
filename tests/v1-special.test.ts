import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, newDungeon } from '../src/v04/engine/dungeon';
import { abandonRaid, finishRaid, startRaid, type RaidState } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { arrange, playRaid } from '../src/v04/engine/simulate';
import { featureUnlock, isEarned } from '../src/v04/engine/unlocks';
import { departmentTour } from '../src/v04/ui/guide/tours';
import { handbookPage, glossaryLine } from '../src/v04/ui/help/handbook';
import { investorBuyout } from '../src/v04/engine/buyout';
import {
  NEMESIS, counterText, isNemesisSlot, nemesisCardId, nemesisCause, nemesisHeroes, nemesisIdentity, nemesisLines, nemesisTrapMult, repairNemesis, settleNemesis,
} from '../src/v04/engine/nemesis';
import {
  BOARD_MEETING, DIRECTIVES, DIRECTIVE_IDS, activeDirective, boardAt, boardTick, chooseDirective, dealDirectives, envelopesHeld, nextEnvelopeIn, openBlock, openEnvelope,
  repairBoardMeeting,
} from '../src/v04/engine/boardMeeting';

/**
 * v1.0 "make it special" #2 and #3 (docs/50_RIVALS_AND_BOARD_MEETINGS.md, change 20261225-claude-v1-special-001): the
 * Nemesis party that remembers you, and Board Meeting envelopes (R-061, Decision 10) under Priya's ethics rules.
 */
const H = 3_600_000;
/** A company with dungeons 1..cleared cleared and dungeon cleared+1 open, `wins` raids won there. */
function at(seed: string, cleared: number, wins = 0): CompanyState {
  const c = newCompany(seed);
  const done = Array.from({ length: cleared }, (_, i) => ({ ...(i === 0 ? c.dungeons[0]! : newDungeon(c.seed, i + 1, 0)), cleared: true, firstSession: undefined }));
  const open = { ...newDungeon(c.seed, cleared + 1, 0), raidsWon: wins };
  const base: CompanyState = { ...c, dungeons: [...done, open], seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
  return arrange(base, cleared + 1);
}
const play = (c: CompanyState, n: number) => playRaid(c, n).company;

describe('the Nemesis: who it is and when it comes', () => {
  it('is deterministic from the company seed and keeps its identity through a buyout', () => {
    const a = nemesisIdentity('nem-a'), again = nemesisIdentity('nem-a');
    expect(again).toEqual(a);
    expect(a.members).toHaveLength(3);
    expect(new Set(a.members.map(m => m.name)).size).toBe(3);
    expect(nemesisIdentity('nem-a~b2')).toEqual(a);
    const names = new Set(['nem-1', 'nem-2', 'nem-3', 'nem-4', 'nem-5', 'nem-6'].map(s => nemesisIdentity(s).name + nemesisIdentity(s).leader));
    expect(names.size).toBeGreaterThan(3);
  });
  it('visits raid 3 of every new HQ dungeon from Dungeon 4; never a replay, a division, an earlier dungeon or a one-raid re-clear', () => {
    expect(isNemesisSlot(4, 3, 10, false, true)).toBe(true);
    expect(isNemesisSlot(17, 3, 10, false, true)).toBe(true);
    expect(isNemesisSlot(3, 3, 8, false, true)).toBe(false);
    expect(isNemesisSlot(4, 2, 10, false, true)).toBe(false);
    expect(isNemesisSlot(4, 3, 10, true, true)).toBe(false);
    expect(isNemesisSlot(4, 3, 10, false, false)).toBe(false);
    expect(isNemesisSlot(4, 1, 1, false, true)).toBe(false);
  });
  it('raid 3 of Dungeon 4 is the Nemesis: its name, its people, a small edge over the slot; the visit is counted once', () => {
    const c = at('nem-start', 3, 2);
    const raid = startRaid(c, 4);
    const id = nemesisIdentity(c.seed);
    expect(raid.raid!.info.name).toBe(id.name);
    expect(raid.raid!.heroes.map(h => h.name).sort()).toEqual(id.members.map(m => m.name).sort());
    expect(raid.raid!.nemesis).toEqual({ visit: 1, retry: false });
    expect(raid.nemesis).toMatchObject({ met: 1, at: 4, beaten: 0, escaped: 0 });
    expect(raid.raid!.info.intro).toContain(id.name);
    NEMESIS.on = false;
    try {
      const plain = startRaid(c, 4).raid!;
      expect(plain.nemesis).toBeUndefined();
      expect(plain.info.name).not.toBe(id.name);
    } finally { NEMESIS.on = true; }
    // The slot's other raids are ordinary parties.
    expect(startRaid(at('nem-start', 3, 1), 4).raid!.nemesis).toBeUndefined();
    expect(startRaid(at('nem-start', 3, 3), 4).raid!.nemesis).toBeUndefined();
  });
  it('its edge is +8% HP / +4% attack, plus 3% a defeat (up to 4), applied with no rng', () => {
    const base = startRaid(at('nem-edge', 3, 2), 4);
    const heroes = base.raid!.heroes;
    const again = nemesisHeroes(heroes, 0);
    expect(again.map(h => h.maxHp)).toEqual(heroes.map(h => Math.max(1, Math.round(h.maxHp * 1.08))));
    const grudge = nemesisHeroes(heroes, 9);
    expect(grudge[0]!.maxHp).toBe(Math.max(1, Math.round(heroes[0]!.maxHp * (1 + (NEMESIS.hpPct + NEMESIS.grudgePct * NEMESIS.grudgeMax) / 100))));
  });
});

describe('the Nemesis remembers the last fight', () => {
  const r = (patch: Partial<RaidState>) => ({ dungeon: 4, heroes: [{ maxHp: 100 }, { maxHp: 100 }], ...patch });
  it('what beat it: the trap that took ≥ 25% of its HP, else the last fight\'s stance', () => {
    expect(nemesisCause(r({ nemesis: { visit: 1, retry: false, trapHp: { spikes: 60, net: 10 }, stance: 'allout' } }))).toEqual({ kind: 'trap', trap: 'spikes' });
    expect(nemesisCause(r({ nemesis: { visit: 1, retry: false, trapHp: { spikes: 40 }, stance: 'allout' } }))).toEqual({ kind: 'stance', stance: 'allout' });
    expect(nemesisCause(r({ nemesis: { visit: 1, retry: false } }))).toEqual({ kind: 'stance', stance: 'balanced' });
  });
  it('a win files its Case Files entry once, records the cause and arms the counter; a loss counts an escape', () => {
    const c = { ...at('nem-settle', 3, 2), nemesis: { met: 1, at: 4, beaten: 0, escaped: 0 } };
    const won = settleNemesis(c, r({ nemesis: { visit: 1, retry: false, trapHp: { fire_jet: 90 } } }), true);
    expect(won.outcome).toEqual({ defeated: true, beaten: 1, met: 1, by: { kind: 'trap', trap: 'fire_jet' }, filed: true });
    expect(won.company.album[nemesisCardId(c.seed)]).toBe(1);
    expect(won.company.nemesis!.counter).toEqual({ kind: 'trap', trap: 'fire_jet' });
    const twice = settleNemesis({ ...won.company, nemesis: { ...won.company.nemesis!, met: 2, at: 5 } }, r({ dungeon: 5, nemesis: { visit: 2, retry: false, stance: 'hold' } }), true);
    expect(twice.company.album[nemesisCardId(c.seed)]).toBe(1); // never a duplicate to shred
    expect(twice.outcome!.filed).toBeUndefined();
    expect(twice.company.nemesis).toMatchObject({ beaten: 2, counter: { kind: 'stance', stance: 'hold' } });
    const lost = settleNemesis(twice.company, r({ dungeon: 6, nemesis: { visit: 3, retry: false } }), false);
    expect(lost.outcome).toMatchObject({ defeated: false, beaten: 2 });
    expect(lost.company.nemesis).toMatchObject({ escaped: 1, last: { dungeon: 6, won: false }, counter: { kind: 'stance', stance: 'hold' } });
  });
  it('its lines quote the last fight: the trap and what it brought, the receipt, the retry', () => {
    const seed = 'nem-lines';
    expect(nemesisLines({ seed }, false).intro).toContain(nemesisIdentity(seed).name);
    const trap = nemesisLines({ seed, nemesis: { met: 1, at: 4, beaten: 1, escaped: 0, last: { dungeon: 4, won: true, by: { kind: 'trap', trap: 'spikes' } }, counter: { kind: 'trap', trap: 'spikes' } } }, false).intro;
    expect(trap).toMatch(/Our last report cited the [A-Za-z ]*Spikes\./); // doc 55 copy
    expect(trap).toContain('steel-toed boots'); // kept: the Handbook's Nemesis page quotes it
    const stance = nemesisLines({ seed, nemesis: { met: 1, at: 4, beaten: 1, escaped: 0, last: { dungeon: 4, won: true, by: { kind: 'stance', stance: 'allout' } } } }, false).intro;
    expect(stance).toMatch(/All-out crew/);
    expect(stance).toContain('reinforced shields');
    const receipt = nemesisLines({ seed, nemesis: { met: 1, at: 4, beaten: 0, escaped: 1, last: { dungeon: 4, won: false } } }, false).intro;
    expect(receipt).toMatch(/Dungeon 4.*receipt/);
    expect(nemesisLines({ seed, nemesis: { met: 1, at: 4, beaten: 0, escaped: 1, last: { dungeon: 4, won: false } } }, true).intro).toMatch(/resume the inspection/);
    expect(counterText({ kind: 'trap', trap: 'spikes' }).effect).toMatch(/: half against this party/);
  });
  it('the counter: the trap that beat it deals half damage; a stance counter is a stat on its heroes', () => {
    expect(nemesisTrapMult({ nemesis: { visit: 2, retry: false, counter: { kind: 'trap', trap: 'spikes' } } }, 'spikes')).toBe(0.5);
    expect(nemesisTrapMult({ nemesis: { visit: 2, retry: false, counter: { kind: 'trap', trap: 'spikes' } } }, 'net')).toBe(1);
    expect(nemesisTrapMult({}, 'spikes')).toBe(1);
    const heroes = startRaid(at('nem-counter', 3, 2), 4).raid!.heroes;
    const shielded = nemesisHeroes(heroes, 0, { kind: 'stance', stance: 'allout' });
    expect(shielded[0]!.stats.def).toBeCloseTo(heroes[0]!.stats.def * 1.25, 0);
  });
  it('a full visit plays to a statement that names it, and the next dungeon\'s visit remembers it', () => {
    let c = at('nem-play', 3, 2);
    c = play(c, 4);
    const o = c.lastOutcome!;
    expect(o.nemesis).toBeDefined();
    expect(o.partyName).toBe(nemesisIdentity(c.seed).name);
    expect(c.nemesis!.last!.won).toBe(o.won);
    if (o.won) expect(o.nemesis!.by).toBeDefined();
    // Move on to Dungeon 5's raid 3: visit 2, with the memory and (after a win) the counter.
    const next = arrange({ ...c, lastOutcome: null, dungeons: [...c.dungeons.map(d => (d.n === 4 ? { ...d, cleared: true } : d)), { ...newDungeon(c.seed, 5, 0), raidsWon: 2 }] }, 5);
    const r = startRaid(next, 5).raid!;
    expect(r.nemesis).toMatchObject({ visit: 2, retry: false });
    if (o.won) expect(r.nemesis!.counter).toEqual(c.nemesis!.counter);
    // A retry of the same slot is the same visit.
    const lost = { ...next, nemesis: { ...next.nemesis!, met: 2, at: 5, last: { dungeon: 5, won: false } } };
    expect(startRaid(lost, 5).raid!.nemesis).toMatchObject({ visit: 2, retry: true });
  });
  it('a Leave counts as it getting away; a buyout keeps the memory and resets where it last met you', () => {
    const c = startRaid(at('nem-leave', 3, 2), 4);
    const left = abandonRaid(c);
    expect(left.nemesis).toMatchObject({ escaped: 1, last: { won: false } });
    expect(left.lastOutcome!.nemesis!.defeated).toBe(false);
    const sold = investorBuyout({ ...at('nem-sell', 5, 0), nemesis: { met: 2, at: 6, beaten: 1, escaped: 1 } }, 0);
    expect(sold.nemesis).toEqual({ met: 2, at: 0, beaten: 1, escaped: 1 });
  });
  it('save repair: well-formed memory round-trips, garbage is dropped, absent stays absent', () => {
    const c = { ...at('nem-save', 3, 2), nemesis: { met: 2, at: 5, beaten: 1, escaped: 3, last: { dungeon: 5, won: true, by: { kind: 'trap' as const, trap: 'net' as const } }, counter: { kind: 'trap' as const, trap: 'net' as const } } };
    expect(decodeSave(encodeSave(c)).nemesis).toEqual(c.nemesis);
    expect(decodeSave(encodeSave(at('nem-save', 3, 2))).nemesis).toBeUndefined();
    expect(repairNemesis({ met: 'x' })).toBeUndefined();
    expect(repairNemesis({ met: 1, at: 4, beaten: -2, escaped: 1e99, counter: { kind: 'trap', trap: 'lava' }, last: { dungeon: 4, won: 'yes' } })).toEqual({ met: 1, at: 4, beaten: 0, escaped: 1_000_000 });
    const mid = startRaid(at('nem-save', 3, 2), 4);
    const back = decodeSave(encodeSave(mid));
    expect(back.raid!.nemesis).toEqual(mid.raid!.nemesis);
    const bad = decodeSave(encodeSave({ ...mid, raid: { ...mid.raid!, nemesis: { visit: 'one' } as never } }));
    expect(bad.raid!.nemesis).toBeUndefined();
  });
  it('is deterministic: the same company plays the same visit', () => {
    const a = play(at('nem-det', 3, 2), 4), b = play(at('nem-det', 3, 2), 4);
    expect(encodeSave(a)).toBe(encodeSave(b));
  });
});

describe('Board Meeting envelopes (R-061): an appointment with a choice that waits for you', () => {
  const opened = (seed = 'bm') => at(seed, 3, 0);
  it('opens at the Dungeon 3 clear in the rollout, with a Spotlight tour and a Handbook page', () => {
    expect(featureUnlock('board_meetings').rule).toEqual({ kind: 'cleared', dungeon: 3 });
    expect(featureUnlock('board_meetings').where).toBe('company');
    expect(isEarned(at('bm-early', 2, 0), 'board_meetings')).toBe(false);
    expect(isEarned(opened(), 'board_meetings')).toBe(true);
    expect(departmentTour('board_meetings').length).toBeGreaterThan(0);
    expect(handbookPage('board_meetings').body).toMatch(/never expire/);
    expect(handbookPage('nemesis').body).toMatch(/raid 3/);
    expect(glossaryLine('Directive')).toBeTruthy();
    expect(envelopesHeld(at('bm-early', 2, 0), 0)).toBe(0);
  });
  it('the first envelope waits the moment it opens; one every 12 h; at most 2 held, and the clock waits while the tray is full', () => {
    const t0 = 1_000 * H;
    const c = boardTick(opened(), t0);
    expect(c.boardMeeting).toMatchObject({ held: 1, nextAt: t0 + 12 * H, opened: 0 });
    expect(envelopesHeld(c, t0 + 11 * H)).toBe(1);
    expect(envelopesHeld(c, t0 + 12 * H)).toBe(2);
    expect(envelopesHeld(c, t0 + 500 * H)).toBe(2);
    expect(nextEnvelopeIn(c, t0 + 500 * H)).toBeNull();
    expect(boardTick(c, t0 + 5 * H)).toBe(c); // nothing new: the same object (no save churn)
    // Away for three weeks: nothing lost, nothing expired. Open one and the next arrives 12 h later.
    const back = openEnvelope(c, t0 + 500 * H);
    expect(back.boardMeeting).toMatchObject({ held: 1, nextAt: t0 + 512 * H, opened: 1 });
    expect(envelopesHeld(back, t0 + 512 * H)).toBe(2);
  });
  it('opening deals 3 distinct directives from the seed (a reload never re-deals), costs nothing and the letter waits', () => {
    const c = openEnvelope(boardTick(opened('bm-deal'), 0), 0);
    const offer = c.boardMeeting!.offer!;
    expect(offer).toHaveLength(BOARD_MEETING.offer);
    expect(new Set(offer).size).toBe(offer.length);
    expect(offer).toEqual(dealDirectives(c.seed, 0));
    expect(decodeSave(encodeSave(c)).boardMeeting).toEqual(c.boardMeeting);
    expect([c.gold, c.gems]).toEqual([opened('bm-deal').gold, opened('bm-deal').gems]);
    expect(openEnvelope(c, 5 * H).boardMeeting).toEqual(c.boardMeeting); // opening an open letter changes nothing
  });
  it('a directive covers the next 3 raids played to the end: a Leave never uses one up', () => {
    let c = openEnvelope(boardTick(opened('bm-run'), 0), 0);
    const i = c.boardMeeting!.offer!.indexOf('hostile_audit');
    c = chooseDirective({ ...c, boardMeeting: { ...c.boardMeeting!, offer: i >= 0 ? c.boardMeeting!.offer : ['hostile_audit', ...c.boardMeeting!.offer!.slice(1)] } }, Math.max(0, i));
    expect(activeDirective(c)).toMatchObject({ directive: { id: 'hostile_audit' }, raidsLeft: 3 });
    expect(openBlock(c, 13 * H)).toMatch(/still in force \(3 raids left\)\. The envelope waits/);
    const left = abandonRaid(startRaid(c, 4));
    expect(activeDirective(left)!.raidsLeft).toBe(3);
    let k = left;
    for (const want of [2, 1, 0]) { k = play({ ...k, lastOutcome: null }, 4); expect(k.lastOutcome!.directive).toEqual({ id: 'hostile_audit', raidsLeft: want }); }
    expect(activeDirective(k)).toBeNull();
    expect(k.boardMeeting!.active).toBeNull();
  });
  it('the mods do what the card says: Hostile Audit heroes +15% HP and raid gold +60%', () => {
    const plain = startRaid(opened('bm-mods'), 4);
    const directed = startRaid({ ...opened('bm-mods'), boardMeeting: { held: 0, nextAt: 0, opened: 1, offer: null, active: { id: 'hostile_audit', raidsLeft: 3 } } }, 4);
    expect(directed.raid!.directive).toBe('hostile_audit');
    directed.raid!.heroes.forEach((h, i) => expect(h.maxHp).toBe(Math.max(1, Math.round(plain.raid!.heroes[i]!.maxHp * 1.15))));
    // The same raid won both ways: the directive pays 1.6× the gold.
    const win = (x: CompanyState) => finishRaid({ ...x, raid: { ...x.raid!, heroes: x.raid!.heroes.map(h => ({ ...h, hp: 0 })) } }, true).lastOutcome!.gold;
    expect(win(directed) / win(plain)).toBeCloseTo(1.6, 1);
    expect(DIRECTIVE_IDS.every(id => DIRECTIVES[id].up && DIRECTIVES[id].down)).toBe(true);
  });
  it('tabling the motion closes the letter with no directive; the clock survives a clock set back', () => {
    const c = chooseDirective(openEnvelope(boardTick(opened('bm-table'), 100 * H), 100 * H), null);
    expect(c.boardMeeting).toMatchObject({ offer: null, active: null });
    const s = boardAt(c, 10 * H)!; // the clock went back 90 h
    expect(s.nextAt).toBe(22 * H);
  });
  it('save repair: well formed kept, garbage dropped, absent stays absent', () => {
    expect(repairBoardMeeting({ held: 7, nextAt: -1, opened: 2.5, offer: ['overtime', 'nope', 'overtime'], active: { id: 'lean_quarter', raidsLeft: 9 } }))
      .toEqual({ held: 2, nextAt: null, opened: 2, offer: ['overtime'], active: { id: 'lean_quarter', raidsLeft: 3 } });
    expect(repairBoardMeeting('x')).toBeUndefined();
    expect(decodeSave(encodeSave(opened('bm-absent'))).boardMeeting).toBeUndefined();
    const mid = startRaid({ ...opened('bm-raid'), boardMeeting: { held: 0, nextAt: 0, opened: 1, offer: null, active: { id: 'overtime', raidsLeft: 2 } } }, 4);
    expect(decodeSave(encodeSave(mid)).raid!.directive).toBe('overtime');
    expect(decodeSave(encodeSave({ ...mid, raid: { ...mid.raid!, directive: 'bribery' as never } })).raid!.directive).toBeUndefined();
  });
  it('nothing about it is for sale or expires: no gold, gem or soul cost anywhere in the flow', () => {
    let c = boardTick(opened('bm-free'), 0);
    const before = [c.gold, c.gems, c.souls];
    c = chooseDirective(openEnvelope(c, 0), 0);
    expect([c.gold, c.gems, c.souls]).toEqual(before);
    expect(dungeonOf(c, 4).raidsWon).toBe(0);
  });
});
