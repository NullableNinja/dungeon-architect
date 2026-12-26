import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { CONTENT } from '../src/v04/engine/content';
import { grantItem } from '../src/v04/engine/actions';
import { dungeonOf, emptyDesks, hireTemps, newDungeon, postOf } from '../src/v04/engine/dungeon';
import { chooseBuild, chooseMemo, choosePath, finishRaid, pickOffer, resolveRaidBattle, rollDie, shrineEffect, startRaid, STAT_CARD_MULT, type RaidState } from '../src/v04/engine/raid';
import { simulatePacing, arrange } from '../src/v04/engine/simulate';
import { THREAT_SIMS, gateThreat, threatLevel, threatRead } from '../src/v04/engine/threat';
import { ADVICE_MAX, crewPower, getStronger } from '../src/v04/engine/advice';
import { announceUnlocks } from '../src/v04/engine/unlocks';
import { landingQuote, memoQuote, memoQuotes, partyResists, skillNumbers } from '../src/v04/engine/quotes';
import { GetStronger, ThreatList } from '../src/v04/ui/Threat08';

const clone = <T,>(x: T): T => structuredClone(x);
/** A real mid-game company: one simulated hour of play, staffed at its frontier, raid started. */
const midGame = (() => {
  let cached: CompanyState | null = null;
  return () => {
    if (cached) return cached;
    const c = simulatePacing('v08-threat', 1).company;
    const n = c.dungeons[c.dungeons.length - 1]!.n;
    cached = startRaid(arrange(c, n), n);
    return cached;
  };
})();
const strong = (c: CompanyState): CompanyState => ({ ...c, monsters: c.monsters.map(m => ({ ...m, level: 80 })), rank: 4, attributes: { might: 40, grit: 40, hustle: 40, luck: 40, sorcery: 40 } });
/** A D1 champion raid (the fifth party) against the three level-1 starters. */
const championRaid = (base: CompanyState = newCompany('champ')): CompanyState => {
  const c = { ...base, dungeons: base.dungeons.map(d => (d.n === 1 ? { ...d, raidsWon: 4 } : d)) };
  return startRaid(c, 1);
};
/** Play to the end taking the first option; optionally read the threat before every roll. */
function playOut(c: CompanyState, read: boolean): CompanyState {
  for (let i = 0; i < 600 && c.raid; i++) {
    const r = c.raid;
    if (read) threatRead(c);
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
  }
  return c;
}

describe('v0.8 WP-08 threat read', () => {
  it('is deterministic for the same state and reads every gate still ahead', () => {
    const c = midGame();
    const a = threatRead(clone(c)), b = threatRead(clone(c));
    expect(a).toEqual(b);
    expect(a.map(t => t.gate)).toEqual(['mini', 'mid', 'final']);
    for (const t of a) {
      expect(['favoured', 'even', 'risky']).toContain(t.level);
      expect(t.partyHpAfterPct).toBeGreaterThanOrEqual(0);
      expect(t.partyHpAfterPct).toBeLessThanOrEqual(100);
      if (t.staffed) expect(t.sims).toBe(THREAT_SIMS);
    }
    const later: CompanyState = { ...c, raid: { ...c.raid!, gatesDone: 2 } };
    expect(threatRead(later).map(t => t.gate)).toEqual(['final']);
  });
  it('caches per raid state and never changes the game (the real roll is not spoiled or shifted)', () => {
    const c = midGame();
    expect(threatRead(c)).toBe(threatRead(c));
    const before = JSON.stringify(c);
    threatRead(clone(c));
    expect(JSON.stringify(c)).toBe(before);
    const plain = playOut(clone(c), false), read = playOut(clone(c), true);
    expect(read.lastOutcome).toEqual(plain.lastOutcome);
    expect(read.gold).toBe(plain.gold);
  });
  it('a D1 champion against weak posts reads Risky at the final gate; a strong crew reads Favoured', () => {
    const weak = championRaid();
    expect(weak.raid!.info.champion).toBe(true);
    const final = threatRead(weak).find(t => t.gate === 'final')!;
    expect(final.staffed).toBe(true);
    expect(final.level).toBe('risky');
    const fit = championRaid(strong(newCompany('champ')));
    expect(threatRead(fit).find(t => t.gate === 'final')!.level).toBe('favoured');
  });
  it('an unstaffed boss room reads as nobody posted (Risky, no sims)', () => {
    const c = startRaid(newCompany('empty'), 1);
    const mini = threatRead(c).find(t => t.gate === 'mini')!;
    expect(dungeonOf(c, 1).bosses.mini).toEqual([]);
    expect(mini).toMatchObject({ staffed: false, sims: 0, level: 'risky' });
  });
  it('classifies the final gate by crew wins and earlier gates by how much party HP they take', () => {
    expect(threatLevel('final', 4, 4, 1)).toBe('favoured');
    expect(threatLevel('final', 2, 4, 0.8)).toBe('even');
    expect(threatLevel('final', 1, 4, 0.9)).toBe('risky');
    expect(threatLevel('mini', 0, 4, 0.6)).toBe('favoured');
    expect(threatLevel('mini', 0, 4, 0.3)).toBe('even');
    expect(threatLevel('mini', 0, 4, 0.05)).toBe('risky');
    expect(threatLevel('mid', 0, 0, 0)).toBe('risky');
  });
  it('is cheap: a typical three-gate read takes well under 30 ms', () => {
    // v0.15: measured in this process's own CPU time, so other work on a shared runner cannot inflate it (wall-clock
    // time under a load of 40 on 4 cores read 200 ms for the same 20 ms of work). Falls back to wall time without Node.
    const proc = (globalThis as { process?: { cpuUsage?: () => { user: number; system: number } } }).process;
    const now = () => { const u = proc?.cpuUsage?.(); return u ? (u.user + u.system) / 1000 : performance.now(); };
    const c = midGame();
    threatRead(clone(c)); // warm up the JIT
    const runs = 5;
    const t0 = now();
    for (let i = 0; i < runs; i++) threatRead(clone(c)); // clones defeat the cache: every run simulates
    const ms = (now() - t0) / runs;
    expect(ms).toBeLessThan(30);
    // and one gate alone
    const t1 = now();
    gateThreat(clone(c), 'final');
    expect(now() - t1).toBeLessThan(30);
  });
});

describe('v0.8 WP-08 numbers on choices', () => {
  // v0.10 R-064 (20261224-claude-v10-balance-001, docs/44): re-ruled from ×2 to ×3, because each card shrine now deals once per raid.
  it('stat cards count triple at the card shrine (v0.10 R-064; was double)', () => {
    const stat = CONTENT.cards.find(x => x.effect.type === 'stat_pct')!;
    expect(shrineEffect(stat.effect).value).toBe(stat.effect.value * STAT_CARD_MULT);
    const other = CONTENT.cards.find(x => x.effect.type !== 'stat_pct')!;
    expect(shrineEffect(other.effect)).toEqual(other.effect);
    const c = startRaid(newCompany('cards'), 1);
    const picked = pickOffer({ ...c, raid: { ...c.raid!, stage: 'pick', offer: [stat.id] } }, stat.id);
    expect(picked.raid!.cards.at(-1)!.value).toBe(stat.effect.value * 3);
  });
  it('skills state hits, scaling and status in numbers, and the party resistances are listed', () => {
    expect(skillNumbers('ice_shard', 2)).toBe('Every 3rd action · 1 hit × 100% ATK/MAG · freeze 33% (skips a turn)');
    expect(skillNumbers('paper_cut', 1)).toMatch(/4 hits × 15% ATK\/MAG · bleed 3% max HP × 3 turns/);
    expect(skillNumbers('poison_cloud', 1)).toMatch(/^Every 4th action/);
    expect(skillNumbers('meteor', 1)).toMatch(/^Every 6th action/);
    const r = startRaid(newCompany('resist'), 1).raid!;
    expect(partyResists(r, id => id).length).toBeGreaterThan(0);
  });
  it('memos quote gold and HP, grey out a heal with no target, and never charge an empty till', () => {
    const c = startRaid(newCompany('memo'), 1);
    const r = c.raid!;
    expect(memoQuote(c, r, 'gold_gain', 10).text).toBe(`+${Math.round(r.pot * 0.1)} gold (10% of the ${r.pot} gold pot)`);
    expect(memoQuote(c, r, 'monster_heal', 20).disabled).toBeTruthy();
    expect(memoQuote({ ...c, gold: 0 }, r, 'gold_loss', 15).text).toMatch(/nothing/);
    expect(memoQuote({ ...c, gold: 1000 }, r, 'gold_loss', 15).text).toBe(`−${Math.round(r.pot * 0.15)} gold (15% of the pot)`);
    const uid = dungeonOf(c, 1).bosses.final[0]!;
    const hurt: RaidState = { ...r, monsterHp: { [uid]: 1 } };
    expect(memoQuote(c, hurt, 'monster_heal', 20).disabled).toBeUndefined();
    // Never a dead end: if every option would be greyed out, none is.
    expect(memoQuotes(c, r, [{ effect: 'monster_heal', value: 10 }, { effect: 'monster_heal', value: 20 }]).every(q => !q.disabled)).toBe(true);
  });
  it('landing chips show the tile effect in numbers', () => {
    const c = startRaid(newCompany('land'), 1);
    const d = dungeonOf(c, 1);
    const trap = d.tiles.findIndex(t => t.kind === 'trap');
    expect(landingQuote(c, c.raid!, trap)).toMatch(/^−\d+ HP each/);
    const fire = d.tiles.findIndex(t => t.kind === 'campfire');
    if (fire >= 0) expect(landingQuote(c, c.raid!, fire)).toMatch(/^heroes \+\d+% HP$/);
  });
});

describe('v0.8 WP-08 Get Stronger', () => {
  /** A company that just lost at dungeon 1, with the crew posted and every desk full, gold and souls at 0. */
  const lostAt1 = (seed: string, edit: (c: CompanyState) => CompanyState = c => c): CompanyState => {
    let c = newCompany(seed);
    c = { ...c, gold: 0, souls: 0 };
    c = edit(c);
    const raid = startRaid({ ...c, gold: c.gold }, 1);
    return { ...finishRaid(raid, false, true), gold: c.gold, souls: c.souls };
  };
  const addMonsters = (c: CompanyState, k: number): CompanyState => ({
    ...c, nextUid: c.nextUid + k,
    monsters: [...c.monsters, ...Array.from({ length: k }, (_, i) => ({ uid: `m:${c.nextUid + i}`, type: 'ogre_bouncer' as const, level: 5, xp: 0, gear: {} }))],
  });

  it('puts idle monsters at empty desks first, and the fix works in one tap', () => {
    const c = lostAt1('idle', x => addMonsters(x, 2));
    expect(c.monsters.filter(m => !postOf(c, m.uid)).length).toBe(2);
    const rows = getStronger(c, 1);
    expect(rows[0]!.kind).toBe('staff');
    expect(rows[0]!.cost).toBeNull();
    const after = rows[0]!.apply(c);
    expect(after.monsters.filter(m => !postOf(after, m.uid)).length).toBe(0);
    expect(crewPower(after, 1)).toBeGreaterThan(crewPower(c, 1));
  });
  it('offers temps when desks are empty and nobody is idle', () => {
    const c = announceUnlocks(lostAt1('temps'), ['temp_agency']); // v0.8 review I-1: temps need the Temp Agency open (v0.9.2: earned, not Show all)
    expect(emptyDesks(dungeonOf(c, 1), c)).toBeGreaterThan(0);
    const rows = getStronger(c, 1);
    expect(rows.map(a => a.kind)).toContain('temps');
    expect(rows.map(a => a.kind)).not.toContain('staff');
    expect(emptyDesks(dungeonOf(rows.find(a => a.kind === 'temps')!.apply(c), 1), c)).toBe(0);
  });
  it('points at better gear sitting in the stockroom', () => {
    const weapon = CONTENT.gear.find(g => g.slot === 'weapon')!;
    const c = grantItem(lostAt1('gear'), weapon.id, 'epic', 10); // after the raid: its auto-equip would have issued it
    const row = getStronger(c, 1).find(a => a.kind === 'equip');
    expect(row).toBeDefined();
    expect(row!.cost).toBeNull();
    expect(Object.values(row!.apply(c).monsters.flatMap(m => Object.values(m.gear))).length).toBeGreaterThan(0);
  });
  it('suggests training only when the gold is there, and only shows what the player can afford', () => {
    // Level 1 of each attribute is free, so a broke company is offered it; level 2 costs gold.
    expect(getStronger(lostAt1('free-train'), 1).find(a => a.kind === 'train')?.cost).toEqual({ gold: 0 });
    const trained = (x: CompanyState): CompanyState => ({ ...x, attributes: { might: 1, grit: 1, hustle: 1, luck: 1, sorcery: 1 } });
    expect(getStronger(lostAt1('broke', trained), 1).some(a => a.kind === 'train')).toBe(false);
    const rich = lostAt1('rich', x => ({ ...x, gold: 50_000, souls: 5_000, attributes: { might: 1, grit: 1, hustle: 1, luck: 1, sorcery: 1 } }));
    const rows = getStronger(rich, 1);
    expect(rows.some(a => a.kind === 'train')).toBe(true);
    expect(rows.length).toBeLessThanOrEqual(ADVICE_MAX);
    for (const a of rows) {
      expect(a.cost?.gold ?? 0).toBeLessThanOrEqual(rich.gold);
      expect(a.cost?.souls ?? 0).toBeLessThanOrEqual(rich.souls);
    }
    // Strongest first.
    const gains = rows.filter(a => a.kind !== 'replay').map(a => a.gainPct);
    expect(gains).toEqual([...gains].sort((a, b) => b - a));
  });
  it('offers an easier dungeon to replay after a loss further in', () => {
    let c = newCompany('replay');
    c = { ...c, gold: 0, dungeons: [{ ...c.dungeons[0]!, cleared: true, raidsWon: 5 }, newDungeon(c.seed, 2)] };
    c = { ...c, lastOutcome: { ...finishRaid(startRaid(c, 1), false, true).lastOutcome!, dungeon: 2 } };
    const rows = getStronger(c, 2);
    const replay = rows.find(a => a.kind === 'replay');
    expect(replay).toBeDefined();
    expect(replay!.title).toBe('Replay Dungeon 1');
    expect(replay!.apply(c).raid?.dungeon).toBe(1);
  });
  it('always shows at least one fix after a loss, even with nothing affordable', () => {
    const c = lostAt1('nothing', x => hireTemps({ ...x, attributes: { might: 1, grit: 1, hustle: 1, luck: 1, sorcery: 1 } }, 1));
    const rows = getStronger(c, 1);
    expect(rows.length).toBeGreaterThanOrEqual(1);
    for (const a of rows) expect(a.cost?.gold ?? 0).toBeLessThanOrEqual(c.gold);
    for (const a of rows) expect(a.apply(c)).not.toBe(c); // every row does something in one tap
    // With no hire on offer either, the fallback is to raid again (training never stops).
    const spent: CompanyState = { ...c, tavern: { ...c.tavern, candidates: [] } };
    const last = getStronger(spent, 1);
    expect(last.map(a => a.kind)).toEqual(['replay']);
    expect(last[0]!.apply(spent).raid?.dungeon).toBe(1);
  });
  it('renders the card with one-tap rows, and the threat list on the Incident Report', () => {
    const c = lostAt1('ui', x => addMonsters(x, 1));
    const html = renderToStaticMarkup(<GetStronger company={c} act={() => {}} n={1} />);
    expect(html).toContain('Get Stronger');
    expect(html).toContain('Post 1 idle monster');
    expect(html).toContain('Free');
    const list = renderToStaticMarkup(<ThreatList company={championRaid()} />);
    expect(list).toContain('Threat read');
    expect(list).toMatch(/Easy|Fair|Risky|Long odds/); // S2: LANGUAGE N8 words (I1 ruling)
    expect(list).toMatch(/test fights/); // the read's basis on the detail
  });
});
