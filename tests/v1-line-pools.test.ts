import { describe, expect, it } from 'vitest';
import linesJson from '../src/v04/content/lines.json';
import staffJson from '../src/v04/content/staff.json';
import dailyJson from '../src/v04/content/daily.json';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { CONTENT05, trapText } from '../src/v04/engine/content05';
import { DAILY_LIMITS } from '../src/v04/engine/content07';
import { TEXT07_SOURCE } from '../src/v04/engine/text07';
import { dedupeLines, generateRaidParty, type PartyInfo } from '../src/v04/engine/heroes';
import { LineBag, rotation, rotationPick } from '../src/v04/engine/lineBag';
import { GENERIC_LINES, LINES, LINES_SOURCE, LINE_LIMITS, LINE_MIN, LINE_POOL_IDS, fillTrap, partyQuotes, validateLines, validatePool } from '../src/v04/engine/linePools';
import { staffFor } from '../src/v04/engine/monsterLooks';
import { STAFF_LINES, staffQuip } from '../src/v04/engine/names';
import { chooseBuild, chooseMemo, choosePath, isSkillOffer, pickOffer, resolveRaidBattle, rollDie, startRaid, type Landing } from '../src/v04/engine/raid';
import { REAL_PLAYER, SECONDS, canRaid, simOptions, simulatePacing, spend } from '../src/v04/engine/simulate';
import { MECHANIC_ROOM, narrate, narrationKey } from '../src/v04/ui/narration';

/**
 * v1.0 W7 (docs/43 C12; R-020, R-089, DANA-05; R-013, DANA-04): flavour line pools and the narration strip.
 * The headline check: in a simulated 20-minute session no pool repeats a line.
 */
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;
const SECURITY = Object.entries(staffJson).find(([, v]) => v.role === 'Facilities security')![0];
const COURIERS = Object.entries(staffJson).filter(([, v]) => /courier/i.test(v.role)).map(([id]) => id);

describe('v1 W7 line pools: content', () => {
  it('lines.json passes its validator and every pool is delivered (none fell back to a placeholder)', () => {
    expect(validateLines(linesJson)).toEqual([]);
    expect(LINES_SOURCE.problems).toEqual([]);
    for (const id of LINE_POOL_IDS) expect(LINES_SOURCE.source[id], id).toBe('delivered');
  });
  it('every pool meets its size: 24 for trap hits, win quotes and hero taunts, 12 for the rest', () => {
    for (const id of ['trapHit', 'winQuote', 'midTaunt'] as const) expect(LINE_MIN[id]).toBe(24);
    for (const id of LINE_POOL_IDS) expect(LINES[id].length, id).toBeGreaterThanOrEqual(LINE_MIN[id]);
    for (const pool of ['campfire', 'vault', 'lap'] as const) expect(CONTENT05.heroEvents[pool].length, pool).toBeGreaterThanOrEqual(12);
    expect(STAFF_LINES[SECURITY]!.length).toBeGreaterThanOrEqual(12);
    expect(COURIERS.length).toBe(2);
    for (const id of COURIERS) expect(STAFF_LINES[id]!.length, id).toBeGreaterThanOrEqual(12);
  });
  it('the Briefing pools reach 12 and the daily file still loads in full', () => {
    expect(TEXT07_SOURCE.daily.status).toBe('delivered');
    expect(TEXT07_SOURCE.daily.problems).toEqual([]);
    for (const [kind, lines] of Object.entries(dailyJson.briefing)) expect(lines.length, kind).toBeGreaterThanOrEqual(12);
    for (const [kind, lines] of Object.entries(dailyJson.objectives)) expect(lines.length, kind).toBeGreaterThanOrEqual(12);
  });
  it('no emoji, no duplicates, nothing over its limit (trap lines measured with the longest trap name)', () => {
    const longest = Math.max(...CONTENT05.board.traps.map(t => t.name.length));
    for (const id of LINE_POOL_IDS) for (const line of LINES[id]) {
      expect(EMOJI.test(line), line).toBe(false);
      expect(fillTrap(line, 'x'.repeat(longest)).length, line).toBeLessThanOrEqual(LINE_LIMITS[id]);
    }
    const every = [...LINE_POOL_IDS.flatMap(id => LINES[id]), ...CONTENT05.heroEvents.vault, ...CONTENT05.heroEvents.campfire, ...CONTENT05.heroEvents.lap,
      ...STAFF_LINES[SECURITY]!, ...COURIERS.flatMap(id => STAFF_LINES[id]!)];
    for (const line of every) expect(EMOJI.test(line), line).toBe(false);
    for (const id of LINE_POOL_IDS) expect(new Set(LINES[id]).size, id).toBe(LINES[id].length);
    for (const line of [...STAFF_LINES[SECURITY]!, ...COURIERS.flatMap(id => STAFF_LINES[id]!)]) expect(line.length).toBeLessThanOrEqual(90);
    expect(DAILY_LIMITS.headers).toBe(60); // the Briefing limits are the file's own (content07 rejects longer lines)
  });
  it('the validator refuses a short pool, an unknown placeholder, a stray brace, an emoji and a duplicate', () => {
    const twelve = Array.from({ length: 12 }, (_, i) => `Line number ${i}.`);
    expect(validatePool('ashes', twelve)).toEqual([]);
    expect(validatePool('ashes', twelve.slice(1)).join()).toMatch(/at least 12/);
    expect(validatePool('ashes', [...twelve, 'Hello {name}.']).join()).toMatch(/unknown placeholder/);
    expect(validatePool('ashes', [...twelve, 'Hello {.']).join()).toMatch(/stray brace/);
    expect(validatePool('ashes', [...twelve, 'Party time \u{1F389}']).join()).toMatch(/emoji/);
    expect(validatePool('ashes', [...twelve, twelve[0]!]).join()).toMatch(/twice/);
    expect(validatePool('trapHit', Array.from({ length: 24 }, (_, i) => `The {trap} fires (${i}).`))).toEqual([]);
  });
  it('the lines that shipped before stay in their pools (nothing the player already liked is lost)', () => {
    expect(LINES.midTaunt).toContain(GENERIC_LINES.midTaunt);
    expect(LINES.winQuote).toContain(GENERIC_LINES.winQuote);
    expect(LINES.lossQuote).toContain(GENERIC_LINES.lossQuote);
    expect(STAFF_LINES[SECURITY]).toContain('Your badge appears to be a cracker.');
  });
});

describe('v1 W7 line pools: the no-repeat picker', () => {
  it('a rotation is a deterministic permutation, and any n consecutive draws are n different lines', () => {
    const list = Array.from({ length: 13 }, (_, i) => `l${i}`);
    expect(rotation(13, 's')).toEqual(rotation(13, 's'));
    expect([...rotation(13, 's')].sort((a, b) => a - b)).toEqual(list.map((_, i) => i));
    expect(rotation(13, 's')).not.toEqual(rotation(13, 't'));
    for (let start = 0; start < 40; start++) {
      const window = Array.from({ length: 13 }, (_, k) => rotationPick(list, 's', start + k));
      expect(new Set(window).size).toBe(13);
    }
    expect(rotationPick([], 's', 3)).toBeUndefined();
  });
  it('a LineBag gives each new key the next line and the same key the same line; once() speaks for the first event only', () => {
    const bag = new LineBag('test'), list = ['a', 'b', 'c'];
    const first = bag.pick('p', list, 'k1');
    expect(bag.pick('p', list, 'k1')).toBe(first);
    const seen = new Set([first, bag.pick('p', list, 'k2'), bag.pick('p', list, 'k3')]);
    expect(seen.size).toBe(3);
    expect(bag.once('q', list, 'raid1:trap', 'e1')).toBeDefined();
    expect(bag.once('q', list, 'raid1:trap', 'e1')).toBe(bag.once('q', list, 'raid1:trap', 'e1')); // re-render
    expect(bag.once('q', list, 'raid1:trap', 'e2')).toBeUndefined(); // a later hit in the same raid
    expect(bag.once('q', list, 'raid2:trap', 'e3')).toBeDefined();
  });
  it('staff occasion keys (with #) rotate per occasion; plain keys keep the old stable line', () => {
    expect(staffQuip(SECURITY, 'stations')).toBe(staffQuip(SECURITY, 'stations'));
    const lines = Array.from({ length: STAFF_LINES[SECURITY]!.length }, (_, i) => staffQuip(SECURITY, `stations#loss-${i}`));
    expect(new Set(lines).size).toBe(lines.length);
    expect(staffQuip(SECURITY, 'stations#loss-0')).toBe(lines[0]);
  });
});

describe('v1 W7 line pools: party quotes and hero lines (engine, text only)', () => {
  const info = (over: Partial<PartyInfo> = {}): PartyInfo => ({ name: 'P', goal: 'g', intro: 'i', midLine: GENERIC_LINES.midTaunt, heroesWin: GENERIC_LINES.lossQuote, heroesLose: GENERIC_LINES.winQuote, story: null, champion: false, ...over });
  const at = (raids: number, raidsWon: number, raidsLost: number) => ({ seed: 'quotes', counters: { raids, raidsWon, raidsLost, kills: 0, promotions: 0, laps: 0 } });
  it('story parties and a champion’s own defeat line are left exactly as authored', () => {
    const story = info({ story: 'first', midLine: 'authored mid', heroesWin: 'authored win', heroesLose: 'authored lose' });
    expect(partyQuotes(at(3, 2, 1), story)).toEqual(story);
    const champ = partyQuotes(at(3, 2, 1), info({ champion: true, heroesLose: 'I shall mark this as a development opportunity.' }));
    expect(champ.heroesLose).toBe('I shall mark this as a development opportunity.');
    expect(LINES.midTaunt).toContain(champ.midLine);
  });
  it('consecutive wins never share a quote until the pool is used up; the same for losses and mid-boss taunts', () => {
    const wins = Array.from({ length: LINES.winQuote.length }, (_, w) => partyQuotes(at(w * 2, w, 0), info()).heroesLose);
    expect(new Set(wins).size).toBe(LINES.winQuote.length);
    const losses = Array.from({ length: LINES.lossQuote.length }, (_, l) => partyQuotes(at(l * 3, 0, l), info()).heroesWin);
    expect(new Set(losses).size).toBe(LINES.lossQuote.length);
    const taunts = Array.from({ length: LINES.midTaunt.length }, (_, k) => partyQuotes(at(k, 0, 0), info()).midLine);
    expect(new Set(taunts).size).toBe(LINES.midTaunt.length);
  });
  it('startRaid swaps only the three quote fields: the party, its stats, looks and gear are what generateRaidParty made', () => {
    let c = newCompany('quote-raid', 0);
    c = spend(c, 1, 0, simOptions(REAL_PLAYER));
    // v0.31 hotfix 007: a never-sold company's first raid is softened (FIRST_COMPANY); a sold one meets the party as made.
    const raided = startRaid({ ...c, buyouts: 1 }, 1).raid!;
    const made = generateRaidParty(`${c.seed}:d1`, 1, raided.raidNo, 4, false, raided.seed);
    expect(raided.heroes).toEqual(made.heroes);
    expect({ ...raided.info, midLine: '', heroesWin: '', heroesLose: '' }).toEqual({ ...made.info, midLine: '', heroesWin: '', heroesLose: '' });
  });
  it('no two heroes in one generated party say the same line (DANA-05), across 600 parties', () => {
    for (let i = 0; i < 200; i++) for (const n of [2, 4, 9]) {
      const { heroes } = generateRaidParty(`dedupe-${i}`, n, 2, 5, true);
      const lines = heroes.map(h => h.line);
      expect(new Set(lines).size, lines.join(' | ')).toBe(lines.length);
    }
  });
  it('dedupeLines takes a spare line of the same personality and draws nothing', () => {
    const p = [{ id: 'X', barks: { enter: ['one', 'two', 'three'] } }];
    const out = dedupeLines([{ personalityId: 'X', line: 'one' }, { personalityId: 'X', line: 'one' }, { personalityId: 'X', line: 'one' }], p);
    expect(out.map(m => m.line)).toEqual(['one', 'two', 'three']);
  });
});

// ---------- the narration strip ----------
const raid0 = { seed: 'strip', info: { intro: 'The Lost Receipt Society kicks the door in.' } as PartyInfo };
const trapEntry = (over: Partial<Landing> = {}): Landing => ({ turn: 3, roll: 4, tile: 5, kind: 'trap', move: 3, path: [2, 3, 4, 5], text: 'Spike Pit (lv 2)! Pointy.',
  ev: { heroes: 3, hp: -114, pct: -20, downed: 0, revived: 0, trap: 'spikes', level: 2, bones: 3 }, ...over });
describe('v1 W7 narration strip (R-013, DANA-04)', () => {
  it('a trap hit reads flavour first, then the number', () => {
    const n = narrate(raid0, trapEntry(), new LineBag('a'));
    expect(LINES.trapHit.map(l => fillTrap(l, trapText('spikes').name))).toContain(n.flavour);
    expect(n.mechanic).toBe(`${trapText('spikes').name} lv 2 · −38 HP each`);
  });
  it('the same trap type hitting again in the raid shows the mechanic alone; a new raid gets a fresh joke', () => {
    const bag = new LineBag('b');
    const first = narrate(raid0, trapEntry(), bag);
    expect(narrate(raid0, trapEntry(), bag)).toEqual(first); // a re-render keeps its words
    const again = narrate(raid0, trapEntry({ turn: 7, move: 7 }), bag);
    expect(again.flavour).toBeUndefined();
    expect(again.mechanic).toMatch(/−38 HP each/);
    const other = narrate({ ...raid0, seed: 'strip-2' }, trapEntry(), bag);
    expect(other.flavour).toBeDefined();
    expect(other.flavour).not.toBe(first.flavour);
  });
  it('statuses, knockouts, Red Tape and ticket gold join the mechanic line, which stays within one phone line', () => {
    const n = narrate(raid0, trapEntry({ bent: 3, gold: 12, lap: true, ev: { heroes: 4, hp: -200, trap: 'fire_jet', level: 3, status: 'burn', statused: 4, downed: 1 } }), new LineBag('c'));
    expect(n.mechanic).toContain('4 burning');
    expect(n.mechanic).toContain('1 down');
    expect(n.mechanic).toContain('Red Tape: 3 → 4');
    expect(n.mechanic).toContain('+12 ticket gold');
    const plain = narrate(raid0, trapEntry(), new LineBag('d'));
    expect(plain.mechanic!.length).toBeLessThanOrEqual(MECHANIC_ROOM);
  });
  it('the opening line is the party intro; the mid-boss line is the party’s taunt with the gate under it', () => {
    expect(narrate(raid0, { turn: 0, roll: null, tile: 0, kind: 'start', text: raid0.info.intro })).toEqual({ flavour: raid0.info.intro });
    const mid = narrate(raid0, { turn: 9, roll: null, tile: 0, kind: 'boss', gate: 'mid', text: 'Halfway there. Nobody mention the way back.', ev: { step: 'past' } });
    expect(mid).toEqual({ flavour: 'Halfway there. Nobody mention the way back.', mechanic: 'Past the Mid-boss' });
  });
  it('a memo choice and other bare results read as one full-size line', () => {
    expect(narrate(raid0, { turn: 4, roll: null, tile: 6, kind: 'memo', text: 'Union Break: Approve it.' })).toEqual({ mechanic: 'Union Break: Approve it.' });
  });
  it('never leaves a {placeholder} in the words', () => {
    const bag = new LineBag('e');
    for (let i = 0; i < 40; i++) for (const trap of ['spikes', 'net', 'poison_gas'] as const) {
      const n = narrate({ ...raid0, seed: `ph-${i}` }, trapEntry({ ev: { heroes: 2, hp: -10, trap, level: 1 } }), bag);
      expect(`${n.flavour ?? ''}${n.mechanic ?? ''}`).not.toMatch(/[{}]/);
    }
  });
});

// ---------- a simulated 20-minute session ----------
/**
 * Play `minutes` of the simulator's own clock (SECONDS: a roll with its landing 5 s, a battle 22 s, a choice 6 s),
 * with the realistic player's spending between raids. Every log entry is narrated as the strip would, every loss
 * shows Security, every memo shows the courier, every outcome shows its quote. Returns each pool's lines in order.
 */
function session(start: CompanyState, minutes: number, bag: LineBag) {
  let c = start, seconds = 0, losses = 0;
  const said: Record<string, string[]> = {};
  const say = (pool: string, line: string | undefined) => { if (line) (said[pool] ??= []).push(line); };
  const poolOf = new Map<string, string>();
  for (const id of LINE_POOL_IDS) for (const l of LINES[id]) poolOf.set(l, id);
  for (const p of ['vault', 'campfire', 'lap'] as const) for (const l of CONTENT05.heroEvents[p]) poolOf.set(l, p);
  const trapPool = new Map<string, string>();
  for (const t of CONTENT05.board.traps) for (const l of LINES.trapHit) trapPool.set(fillTrap(l, t.name), l);
  const opts = simOptions(REAL_PLAYER);
  while (seconds < minutes * 60) {
    const frontier = c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!;
    const farm = losses >= 3 ? c.dungeons.filter(d => d.cleared).at(-1) : undefined;
    const n = farm?.n ?? frontier.n;
    c = spend(c, n, seconds * 1000, opts);
    if (!canRaid(c, n)) { seconds += 60; continue; }
    c = startRaid(c, n);
    const r0 = c.raid!;
    if (r0.info.story === null) say('midTaunt (party)', r0.info.midLine);
    let last = '';
    const hear = () => {
      const r = c.raid; if (!r) return;
      const e = r.log.at(-1)!, key = narrationKey(r, e);
      if (key === last) return;
      last = key;
      const line = narrate(r, e, bag).flavour;
      if (!line) return;
      const pool = trapPool.has(line) ? 'trapHit' : poolOf.get(line);
      if (pool) say(pool, trapPool.get(line) ?? line);
      if (e.kind === 'memo' && e.path) { const k = `memo#${r.seed}:${r.turn}`, who = staffFor(['mailroom', 'courier'], k); say(`courier:${who.id}`, staffQuip(who.id, k)); }
    };
    hear();
    for (let g = 0; g < 600 && c.raid; g++) {
      const r = c.raid;
      if (r.stage === 'roll') { c = rollDie(c, 0); seconds += SECONDS.roll; }
      else if (r.stage === 'battle') { c = resolveRaidBattle(c); seconds += SECONDS.battle; }
      else if (r.stage === 'pick') { c = pickOffer(c, r.offer!.find(isSkillOffer) ?? r.offer![0]!); seconds += SECONDS.choice; }
      else if (r.stage === 'build') { c = chooseBuild(c, 0); seconds += SECONDS.choice; }
      else if (r.stage === 'memo') { c = chooseMemo(c, 0); seconds += SECONDS.choice; }
      else if (r.stage === 'fork') { c = choosePath(c, r.fork!.options[r.turn % r.fork!.options.length]!); seconds += SECONDS.choice / 2; }
      hear();
    }
    const o = c.lastOutcome!;
    if (r0.info.story === null && !(o.won && r0.info.champion)) say(o.won ? 'winQuote (statement)' : 'lossQuote (statement)', o.line);
    if (!o.won && !o.abandoned) { const k = `stations#${c.seed}:${o.dungeon}:${o.raidNo}:${c.counters.raids}`; /* as DungeonsScreen keys it */ say('security', staffQuip(staffFor(['security'], k).id, k)); }
    losses = n === frontier.n ? (o.won ? 0 : losses + 1) : Math.max(0, losses - 2);
  }
  return said;
}
describe('v1 W7: no line repeats within a simulated 20-minute session (docs/43 C12 line-pool test)', () => {
  const starts: [string, () => CompanyState][] = [];
  for (const seed of ['w7-a', 'w7-b', 'w7-c']) {
    starts.push([`${seed} new company`, () => newCompany(seed, 0)]);
    starts.push([`${seed} after 2 h`, () => simulatePacing(seed, 2, REAL_PLAYER).company]);
    starts.push([`${seed} after 8 h`, () => simulatePacing(seed, 8, REAL_PLAYER).company]);
  }
  it.each(starts)('%s', (_, make) => {
    const said = session(make(), 20, new LineBag(`w7:${_}`));
    for (const [pool, lines] of Object.entries(said)) {
      const dup = lines.find((l, i) => lines.indexOf(l) !== i);
      expect(dup, `${pool} repeated "${dup}" (${lines.length} lines this session)`).toBeUndefined();
    }
    // The session really exercised the pools (a test with no draws would prove nothing).
    expect((said.trapHit ?? []).length).toBeGreaterThan(2);
    expect(Object.keys(said).length).toBeGreaterThanOrEqual(8);
  }, 120_000);
});

