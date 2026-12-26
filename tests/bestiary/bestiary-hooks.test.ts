// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeSave } from '../../src/v04/engine/save';
import { newCompany, type CompanyState } from '../../src/v04/engine/company';
import { hire } from '../../src/v04/engine/actions';
import { promoteMonster } from '../../src/v04/engine/roster';
import { arrange, playRaid as play } from '../../src/v04/engine/simulate';
import { withBestiary } from '../../src/v04/engine/bestiary/bestiary';
import { bestiaryAfterBattle, bestiaryAfterRaid } from '../../src/v04/engine/bestiary/hooks';
import type { MonsterInstance } from '../../src/v04/engine/types';

const golden = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const on = (c: CompanyState) => withBestiary(c, true);
/** A raid at the frontier, with the crew arranged the way the simulator plays. */
const playRaid = (c: CompanyState, _n: number) => { const n = c.dungeons.at(-1)!.n; return play(arrange({ ...c, raid: null, lastOutcome: null }, n), n); };

describe('the hooks are no-ops without the slice', () => {
  it('hire, battle and a whole raid leave a slice-less company exactly as before', () => {
    const c = { ...golden('1h'), gold: 1e6, raid: null, lastOutcome: null };
    expect(hire(c, 0).bestiary).toBeUndefined();
    const raid = playRaid(c, 1).company;
    expect(raid.bestiary).toBeUndefined();
    expect(JSON.stringify(playRaid(on(c), 1).company.dungeons)).toBe(JSON.stringify(raid.dungeons)); // play is unchanged
  });
});

describe('counters', () => {
  it('a tavern hire counts one for its type', () => {
    const c = on({ ...newCompany('h'), gold: 1e6 });
    const type = c.tavern.candidates[0]!;
    const before = c.bestiary!.types[type]?.hired ?? 0;
    expect(hire(c, 0).bestiary!.types[type]!.hired).toBe(before + 1);
  });
  it('a Merger counts one merged and raises the best grade (layer 4)', () => {
    const base = newCompany('m');
    const goblins: MonsterInstance[] = [1, 2, 3].map(i => ({ uid: `m:${90 + i}`, type: 'goblin_grunt', level: 5, xp: 0, gear: {}, rarity: 'common' }));
    const c = on({ ...base, gold: 1e9, monsters: [...base.monsters, ...goblins] });
    const after = promoteMonster(c, 'm:91', ['m:92', 'm:93']);
    const t = after.bestiary!.types.goblin_grunt!;
    expect(t.merged).toBe(1);
    expect(t.bestGrade).toBe('uncommon');
    expect(after.bestiary!.best['monster:goblin_grunt']).toBe(4);
    expect(after.bestiary!.fresh).toContain('monster:goblin_grunt');
  });
  it('a battle counts sick days to the crew type and killing blows to the striker', () => {
    const c = on(newCompany('b'));
    const [a, b] = c.monsters;
    const result = {
      units: [{ id: a!.uid, side: 'crew' as const, name: 'a', kind: a!.type, maxHp: 1, slot: 0 }, { id: b!.uid, side: 'crew' as const, name: 'b', kind: b!.type, maxHp: 1, slot: 1 },
        { id: 'h1', side: 'enemy' as const, name: 'k', kind: 'knight', maxHp: 1, slot: 0 }],
      events: [{ i: 0, kind: 'ko' as const, actor: a!.uid, target: 'h1', text: '', hp: [] }, { i: 1, kind: 'ko' as const, actor: 'h1', target: b!.uid, text: '', hp: [] }],
    };
    const s = bestiaryAfterBattle(c, result).bestiary!;
    expect(s.types[a!.type]!.downs).toBe(1);
    expect(s.types[b!.type]!.kos).toBe(1);
    expect(s.best['class:knight']).toBe(1);
  });
  it('real raids: repelled ones count posted and credit the takings by type; the total matches the gold paid', () => {
    let c = on({ ...golden('1h') });
    let gold = 0, wins = 0;
    for (let i = 0; i < 6; i++) {
      const before = c;
      const res = playRaid(c, 1);
      c = res.company;
      if (res.won) { wins += 1; gold += c.lastOutcome!.gold; }
      void before;
    }
    expect(wins).toBeGreaterThan(0);
    const s = c.bestiary!, base = on(golden('1h')).bestiary!;
    const credited = Object.values(s.types).reduce((t, x) => t + x!.gold, 0) - Object.values(base.types).reduce((t, x) => t + x!.gold, 0);
    expect(Math.abs(credited - gold)).toBeLessThanOrEqual(wins * 32); // per-type rounding only
    const posted = Object.values(s.types).reduce((t, x) => Math.max(t, x!.posted), 0);
    expect(posted).toBeGreaterThan(0);
    expect(posted).toBeLessThanOrEqual(wins);
  });
  it('a repelled raid with a seated Director counts a seated win', () => {
    const c = on(golden('state-director'));
    const d = c.dungeons.find(x => x.director)!;
    const r = { ...c.raid!, dungeon: d.n, heroes: [], info: { ...(c.raid?.info ?? {}), champion: false } } as unknown as NonNullable<CompanyState['raid']>;
    const settled = { ...c, lastOutcome: { ...(c.lastOutcome ?? {}), won: true, abandoned: false, gold: 100 } } as CompanyState;
    const out = bestiaryAfterRaid(settled, r, c);
    expect(out.bestiary!.lords[d.director as 'basement']!.seatedWins).toBe(1);
  });
});
