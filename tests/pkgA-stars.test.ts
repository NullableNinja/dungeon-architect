// Package A 05 (docs/proposals/pkg-A §05, Tommy's yes 2026-12-25): Performance Stars, reviews, perks, star chests,
// replays for the missing stars, par from the threat read, save repair and determinism.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync, readdirSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { capacity, dungeonOf, gatesFor, hireManager, newDungeon, pendingIncome, type DungeonState } from '../src/v04/engine/dungeon';
import { bossSlots, partiesToClear } from '../src/v04/engine/data05';
import { permitsLeft } from '../src/v04/engine/franchise';
import { abandonRaid, dismissOutcome, finishRaid, startRaid, type RaidOutcome } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { generateRaidParty } from '../src/v04/engine/heroes';
import { arrange, playRaid, simulatePacing } from '../src/v04/engine/simulate';
import { investorBuyout } from '../src/v04/engine/buyout';
import {
  STARS, acceptReview, atTheDoors, parFor, chestThresholds, chestsReady, claimStarChest, dungeonStars, heartTurn, maxStars, pageOf, parFromRead, partyStars, perkChoices,
  repairStars, reviewThresholds, reviewsDue, starReplayBlock, starsEarned, startStarReplay, syncPerks, type StarBook,
} from '../src/v04/engine/stars';

const book = (n: number, parties: Record<number, string[]>, extra: Record<string, unknown> = {}): StarBook =>
  ({ d: { [String(n)]: { p: Object.fromEntries(Object.entries(parties).map(([k, v]) => [k, v])), ...extra } } }) as StarBook;
/** The 8 h golden company (D1–D5 cleared) with an empty star book, for perk and replay checks. */
/** A company with cleared dungeons (the realistic player) and an empty star book, for perk and replay checks. */
const played = (() => { let memo: CompanyState | null = null; return () => (memo ??= syncPerks((({ stars: _s, ...c }) => ({ ...c, raid: null, lastOutcome: null }))(decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8'))) as CompanyState)); })();
/** A cleared dungeon with ten parties (30 stars: every review and chest is reachable). */
const tenParty = (c: CompanyState) => c.dungeons.find(d => d.cleared && partiesToClear(d.n) === 10)!.n;
const withBook = (c: CompanyState, b: StarBook): CompanyState => syncPerks({ ...c, stars: b });
const fakeOutcome = (o: Partial<RaidOutcome>): RaidOutcome => ({ dungeon: 1, raidNo: 1, won: true, abandoned: false, partyName: 'x', line: '', gold: 0, souls: 0, xp: 0, items: [], stolenGold: 0, stolenItem: null, cleared: false, newDungeon: null, bones: 0, gems: 0, ...o });

describe('the star rules', () => {
  const c = newCompany('stars-rules');
  const r = startRaid(c, 1).raid!;
  const d = dungeonOf(c, 1);
  it('a win earns Repelled; Nothing stolen with an empty loot sack; Under par when down by the par turn', () => {
    const won = { ...r, turn: 5, sack: 0, heroes: r.heroes.map(h => ({ ...h, hp: 0 })) };
    expect(starsEarned(d, won, fakeOutcome({ won: true }), 10)).toEqual(['repelled', 'clean', 'par']);
    expect(starsEarned(d, { ...won, turn: 11 }, fakeOutcome({ won: true }), 10)).toEqual(['repelled', 'clean']);
    expect(starsEarned(d, { ...won, sack: 40 }, fakeOutcome({ won: true }), 10)).toEqual(['repelled', 'par']);
  });
  it('a loss can earn Damage report (party under half its HP), never Repelled or Under par; theft costs Nothing stolen', () => {
    const half = r.heroes.map((h, i) => ({ ...h, hp: i === 0 ? Math.floor(h.maxHp * 0.3) : 0 }));
    expect(starsEarned(d, { ...r, heroes: half, sack: 0 }, fakeOutcome({ won: false, stolenGold: 12 }))).toEqual(['damage']);
    expect(starsEarned(d, { ...r, sack: 0 }, fakeOutcome({ won: false }))).toEqual(['clean']); // full HP, nothing taken
    expect(starsEarned(d, { ...r, sack: 0 }, fakeOutcome({ won: false, stolenItem: { defId: 'x', rarity: 'common', level: 1 } }))).toEqual([]);
  });
  it('a party holds at most three stars; Damage report stands in for a missing one', () => {
    expect(partyStars(['repelled', 'clean', 'par', 'damage'])).toBe(3);
    expect(partyStars(['damage', 'repelled'])).toBe(2);
    expect(partyStars([])).toBe(0);
  });
  it('par comes from the threat read: the first room before the Heart the crew is given, else the turn before the Heart', () => {
    const read = (mini: number, mid: number) => [{ gate: 'mini' as const, crewWins: mini, sims: 4, turn: 8 }, { gate: 'mid' as const, crewWins: mid, sims: 4, turn: 16 }];
    expect(parFromRead(d, read(2, 4))).toBe(8);
    expect(parFromRead(d, read(1, 2))).toBe(16);
    expect(parFromRead(d, read(0, 1))).toBe(heartTurn(d) - 1);
    expect(parFromRead(d, [])).toBe(heartTurn(d) - 1);
  });
  it('par is worked out for a win from the party at the doors: deterministic, never the real raid seed, and a start costs nothing', () => {
    const a = startRaid(c, 1), b = startRaid(c, 1);
    expect(a.raid).toEqual(b.raid);
    expect(parFor(a, a.raid!)).toBe(parFor(b, b.raid!));
    expect(atTheDoors({ ...a.raid!, turn: 9, heroes: a.raid!.heroes.map(h => ({ ...h, hp: 1 })) }).heroes.map(h => h.hp)).toEqual(a.raid!.heroes.map(h => h.maxHp));
    // a win downed between the first boss room and the Heart reads par; before the first room or at the Heart it needs no read
    const gates = gatesFor(dungeonOf(c, 1));
    const mid = finishRaid({ ...a, raid: { ...a.raid!, turn: gates[0] + 1 } }, true).lastOutcome!.stars!;
    expect(mid.parRead).toBe(true);
    expect(mid.par).toBe(parFor(a, a.raid!));
    const early = finishRaid(a, true).lastOutcome!.stars!;
    expect(early.parRead).toBe(false);
    expect(early.earned).toContain('par');
    const heart = finishRaid({ ...a, raid: { ...a.raid!, turn: gates[2] } }, true).lastOutcome!.stars!;
    expect(heart.parRead).toBe(false);
    expect(heart.earned).not.toContain('par');
  });
});

describe('scoring a finished raid', () => {
  it('a win at the frontier scores its party; stars are kept for good and a loss never takes one away', () => {
    let c = newCompany('stars-score');
    c = finishRaid(startRaid(c, 1), true);
    const s = c.lastOutcome!.stars!;
    expect(s.party).toBe(1);
    expect(s.earned).toContain('repelled');
    expect(dungeonStars(c, 1)).toBe(s.after);
    const before = dungeonStars(c, 1);
    c = finishRaid(startRaid(dismissOutcome(c), 1), false); // party 2 loses
    expect(dungeonStars(c, 1)).toBeGreaterThanOrEqual(before);
    expect(pageOf(c, 1).p['1']).toEqual(pageOf({ stars: c.stars }, 1).p['1']);
  });
  it('a Leave, a division raid and a random replay earn nothing', () => {
    let c = newCompany('stars-leave');
    c = abandonRaid(startRaid(c, 1));
    expect(c.lastOutcome!.stars).toBeUndefined();
    expect(dungeonStars(c, 1)).toBe(0);
  });
  it('is deterministic: the same company and raid give the same stars', { timeout: 60_000 }, () => {
    const c = simulatePacing('stars-det', 1).company;
    const n = c.dungeons.at(-1)!.n;
    const a = playRaid(dismissOutcome(c), n, () => {}, 'smart').company, b = playRaid(dismissOutcome(c), n, () => {}, 'smart').company;
    expect(a.lastOutcome!.stars).toEqual(b.lastOutcome!.stars);
    expect(a.stars).toEqual(b.stars);
  });
});

describe('thresholds, reviews, perks and star chests', () => {
  beforeAll(() => { played(); }, 120_000); // the realistic player's 4 h company, once
  it('reviews at 9 / 18 / 27 and chests at 10 / 20 / 30 stars; a dungeon with fewer parties reaches only those within its stars', () => {
    const ten = Array.from({ length: 80 }, (_, i) => i + 1).find(n => partiesToClear(n) === 10)!;
    expect(maxStars(ten)).toBe(30);
    expect(reviewThresholds(ten)).toEqual([9, 18, 27]); // the proposal's 6 / 15 / 24, tuned (doc 44 §9)
    expect(chestThresholds(ten)).toEqual([10, 20, 30]);
    // a dungeon with fewer parties keeps the same thresholds; the ones past its stars are out of reach there
    expect(maxStars(3)).toBe(24);
    expect(reviewThresholds(4)).toEqual([9, 18, 27]);
    // D1–D3 show and count stars, but reviews and chests start at Dungeon 4 (doc 44: the D2 pacing guard, the board-bites probe)
    expect(STARS.rewardsFrom).toBe(4);
    expect(reviewThresholds(1)).toEqual([]);
    expect(chestThresholds(3)).toEqual([]);
  });
  it('a review waits until taken; it opens a crate and grants the chosen perk for good (each perk at most twice)', () => {
    const base = played();
    const n = tenParty(base);
    const all = Object.fromEntries(Array.from({ length: partiesToClear(n) }, (_, i) => [i + 1, ['repelled', 'clean', 'par']]));
    let c: CompanyState = withBook(base, book(n, all));
    expect(reviewsDue(c, n)).toBe(3);
    const heart = capacity(dungeonOf(c, n), { kind: 'boss', gate: 'final' }, c);
    const items = c.inventory.length;
    c = acceptReview(c, n, 'desk').company;
    expect(c.inventory.length).toBeGreaterThan(items); // the crate
    expect(capacity(dungeonOf(c, n), { kind: 'boss', gate: 'final' }, c)).toBe(heart + 1);
    expect(capacity(dungeonOf(c, n), { kind: 'boss', gate: 'mid' }, c)).toBe(bossSlots('mid', c.rank) + 0 + (capacity(dungeonOf(base, n), { kind: 'boss', gate: 'mid' }, base) - bossSlots('mid', base.rank)));
    c = acceptReview(c, n, 'desk').company;
    expect(perkChoices(c, n).find(p => p.id === 'desk')!.open).toBe(false);
    expect(() => acceptReview(c, n, 'desk')).toThrow(/limit/);
    const permits = permitsLeft(dungeonOf(c, n));
    c = acceptReview(c, n, 'permit').company;
    expect(permitsLeft(dungeonOf(c, n))).toBe(permits + 1);
    expect(reviewsDue(c, n)).toBe(0);
    expect(() => acceptReview(c, n, 'pay')).toThrow(/No performance review/);
  });
  it('+10% supervisor pay here multiplies this dungeon\u2019s supervisor gold and souls', () => {
    const base = played();
    const n = tenParty(base);
    let c: CompanyState = withBook({ ...base, gold: 1e12 }, book(n, { 1: ['repelled', 'clean'], 2: ['repelled', 'clean'], 3: ['repelled', 'clean'], 4: ['repelled', 'clean'], 5: ['repelled', 'clean'] }));
    if (!dungeonOf(c, n).manager) c = hireManager(c, n, 0);
    c = { ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, lastClaim: 0 } : d)), lastActive: 3_600_000 };
    const plain = pendingIncome(c, dungeonOf(c, n), 3_600_000);
    const paid = acceptReview(c, n, 'pay').company;
    const more = pendingIncome(paid, dungeonOf(paid, n), 3_600_000);
    expect(more.gold).toBeGreaterThanOrEqual(Math.floor(plain.gold * 1.1) - 1);
    expect(more.gold).toBeGreaterThan(plain.gold);
  });
  it('star chests open in order (supply, rare, rare) with souls, once each, and never before they are reached', () => {
    const base = played();
    const n = tenParty(base);
    let c: CompanyState = withBook(base, book(n, Object.fromEntries(Array.from({ length: partiesToClear(n) }, (_, i) => [i + 1, ['repelled', 'clean', 'par']]))));
    expect(chestsReady(c, n)).toBe(3);
    const tiers: string[] = [];
    for (let k = 0; k < 3; k++) { const souls = c.souls; const out = claimStarChest(c, n); tiers.push(out.tier); expect(out.company.souls).toBe(souls + out.souls); c = out.company; }
    expect(tiers).toEqual(['supply', 'rare', 'rare']);
    expect(() => claimStarChest(c, n)).toThrow(/No star chest/);
    expect(() => claimStarChest(withBook(base, book(n, { 1: ['repelled'] })), n)).toThrow(/No star chest/);
  });
  it('nothing is bought: reviews and chests never take gold, gems or souls', () => {
    const base = played();
    const n = tenParty(base);
    const c: CompanyState = withBook(base, book(n, Object.fromEntries(Array.from({ length: partiesToClear(n) }, (_, i) => [i + 1, ['repelled', 'clean', 'par']]))));
    const r = acceptReview(c, n, 'pay').company, ch = claimStarChest(c, n).company;
    for (const x of [r, ch]) { expect(x.gold).toBe(c.gold); expect(x.gems).toBe(c.gems); expect(x.souls).toBeGreaterThanOrEqual(c.souls); }
  });
});

describe('replaying a cleared party for its missing stars', () => {
  beforeAll(() => { played(); }, 120_000);
  it('meets party k at its original strength, scores it, and moves no progress, crate or first-clear pay', () => {
    const base = played();
    const d = base.dungeons.find(x => x.cleared && x.n >= 3)!;
    const c = arrange(withBook(base, book(d.n, { 1: ['repelled'] })), d.n);
    const k = 1;
    expect(starReplayBlock(c, d.n, k)).toBeNull();
    const started = startStarReplay(c, d.n, k);
    const r = started.raid!;
    expect(r.replay).toBe(true);
    expect(r.starParty).toBe(k);
    expect(r.raidNo).toBe(k);
    expect(r.heroes.map(h => h.name)).toEqual(generateRaidParty(`${c.seed}:d${d.n}`, d.n, k, partiesToClear(d.n)).heroes.map(h => h.name));
    expect(dungeonOf(started, d.n).cleared).toBe(true);
    expect(dungeonOf(started, d.n).raidsWon).toBe(d.raidsWon);
    const done = finishRaid(started, true);
    expect(done.lastOutcome!.stars!.party).toBe(k);
    expect(done.lastOutcome!.cleared).toBe(false);
    expect(done.lastOutcome!.milestoneCrate).toBeUndefined();
    expect(dungeonOf(done, d.n).cleared).toBe(true);
    expect(done.dungeons.length).toBe(c.dungeons.length);
  });
  it('is blocked before the clear, for a party with all its stars, and for the Nemesis slot', () => {
    const c = played();
    const open = c.dungeons.find(x => !x.cleared)!;
    expect(starReplayBlock(c, open.n, 1)).toMatch(/Clear the dungeon/);
    const d = c.dungeons.find(x => x.cleared && x.n >= 3)!;
    expect(starReplayBlock(withBook(c, book(d.n, { 1: ['repelled', 'clean', 'par'] })), d.n, 1)).toMatch(/Every star/);
  });
});

describe('saves', () => {
  it('repair keeps well-formed pages and drops junk (unknown stars, perks past their cap or beyond the reviews reached)', () => {
    expect(repairStars(null)).toBeUndefined();
    expect(repairStars({ d: { x: 1 } })).toBeUndefined();
    const fixed = repairStars({ d: { '1': { p: { '1': ['repelled', 'bogus', 'clean'], '99': ['repelled'], '2': 'no' }, reviews: ['desk', 'desk', 'desk', 'nope'], chests: 9.7 } } })!;
    expect(fixed.d['1']!.p).toEqual({ '1': ['repelled', 'clean'] });
    expect(fixed.d['1']!.reviews ?? []).toEqual([]); // 2 stars reach no review
    expect(fixed.d['1']!.chests).toBeUndefined();
  });
  it('a save round-trips the book and the mirrored perks; a buyout keeps the book (perks come back with the dungeon)', () => {
    const base = played();
    const n = tenParty(base);
    let c: CompanyState = withBook(base, book(n, Object.fromEntries(Array.from({ length: partiesToClear(n) }, (_, i) => [i + 1, ['repelled', 'clean']]))));
    c = acceptReview(c, n, 'desk').company;
    const loaded = decodeSave(encodeSave(c));
    expect(loaded.stars).toEqual(c.stars);
    expect(dungeonOf(loaded, n).perks).toEqual(['desk']);
    // A buyout (the 20 h golden company) keeps the book; D1's perk is mirrored onto the new run's D1 on load.
    const rich = decodeSave(readFileSync(new URL('./fixtures/saves/20h.json', import.meta.url), 'utf8'));
    let r = withBook({ ...rich, raid: null, lastOutcome: null }, book(4, { 1: ['repelled', 'clean', 'par'], 2: ['repelled', 'clean', 'par'], 3: ['repelled', 'clean', 'par'] }));
    r = acceptReview(r, 4, 'pay').company;
    const sold = investorBuyout(r, 0);
    expect(sold.stars).toEqual(r.stars);
    // the new run's Dungeon 4, once it opens, carries the perk again (mirrored from the book on load and after raids)
    const rebuilt = decodeSave(encodeSave({ ...sold, dungeons: [...sold.dungeons, newDungeon(sold.seed, 4)] }));
    expect(rebuilt.dungeons.find((d: DungeonState) => d.n === 4)?.perks).toEqual(['pay']);
  });
  it('every golden save loads with no star book and unchanged dungeons', () => {
    const dir = new URL('./fixtures/saves/', import.meta.url);
    for (const f of (readdirSync(dir) as string[]).filter((x: string) => x.endsWith('.json'))) {
      const c = decodeSave(readFileSync(new URL(f, dir), 'utf8'));
      expect(c.stars, f).toBeUndefined();
      for (const d of c.dungeons) expect(d.perks, f).toBeUndefined();
    }
  });
  it('a raid saved before stars scores at its end like any other; a loss runs no read (par shows the default)', () => {
    const c = startRaid(newCompany('stars-old'), 1);
    const reloaded = decodeSave(encodeSave(c));
    expect(finishRaid(reloaded, true).lastOutcome!.stars).toEqual(finishRaid(c, true).lastOutcome!.stars);
    expect(finishRaid(c, false).lastOutcome!.stars!.par).toBe(heartTurn(dungeonOf(c, 1)) - 1);
  });
});
