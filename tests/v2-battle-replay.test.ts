// Competitor Analysis v2 P7 (docs/58 §16): the battle engine's three optional additions (four new skill ids, the
// `marked` status, the per-skill cadence override) are additive. The fixture's fingerprints were written on the engine
// before them (f8a32d4); every battle of the corpus must still replay to the same fingerprint, event for event.
import { describe, expect, it } from 'vitest';
import fixture from './fixtures/battle-replay.json';
import { CORPUS_SIZE, corpusCase, corpusFingerprints, fingerprint } from './battleReplayCorpus';
import { simulateBattle } from '../src/v04/engine/battle';
import { SKILLS } from '../src/v04/engine/skills';
import { SKILL_IDS, SV_SKILL_IDS } from '../src/v04/engine/types';

describe('v2 P7: the battle engine replays every existing battle byte for byte', () => {
  it('the corpus is the fixture\u2019s size and every fingerprint matches the engine before P7', () => {
    expect(fixture.size).toBe(CORPUS_SIZE);
    const now = corpusFingerprints();
    const diff = now.map((f, i) => (f === fixture.fingerprints[i] ? -1 : i)).filter(i => i >= 0);
    expect(diff).toEqual([]);
  }, 120_000);
  it('an explicit cadence equal to the default changes nothing', () => {
    for (let n = 0; n < 60; n++) {
      const c = corpusCase(n);
      if (!c.mods.skills?.length) continue;
      const same = { ...c, mods: { ...c.mods, skills: c.mods.skills.map(s => ({ ...s, every: SKILLS[s.id].every, offset: 0 })) } };
      expect(fingerprint(simulateBattle(same))).toBe(fixture.fingerprints[n]);
    }
  });
  it('the main game\u2019s skill list is unchanged; the four new ids are the Site Visit\u2019s own', () => {
    expect(SKILL_IDS).toEqual(['throwing_stars', 'fireball', 'chain_lightning', 'ice_shard', 'poison_cloud', 'meteor', 'paper_cut', 'arcane_memo']);
    expect(SV_SKILL_IDS).toEqual(['shredder', 'coffee_spill', 'hold_music', 'audit_trail']);
    for (const id of SV_SKILL_IDS) expect(SKILLS[id].every).toBeGreaterThan(0);
  });
});

describe('v2 P7: the additions do what they say', () => {
  const base = corpusCase(3);
  const solo = (skills: { id: (typeof SV_SKILL_IDS)[number] | 'fireball'; level: number; every?: number; offset?: number }[]) => {
    const crew = [{ ...base.crew[0]!, id: 'c0', side: 'crew' as const, stats: { ...base.crew[0]!.stats, hp: 5000, atk: 60, mag: 60, spd: 100, crit: 0 }, hp: 5000, special: 'none', statuses: undefined }];
    const enemies = [0, 1, 2].map(i => ({ ...crew[0]!, id: `e${i}`, side: 'enemy' as const, slot: i, stats: { ...crew[0]!.stats, hp: 900, atk: 5, mag: 5, spd: 90, dodge: 0 }, hp: 900 }));
    return simulateBattle({ crew, enemies, seed: 'sv-additions', mods: { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 40, skills } });
  };
  it('each new skill fires, deals damage and leaves its mark', () => {
    for (const id of SV_SKILL_IDS) {
      const r = solo([{ id, level: 1 }]);
      expect(r.events.some(e => e.special === id && e.kind === 'damage'), id).toBe(true);
    }
    expect(solo([{ id: 'audit_trail', level: 1 }]).events.some(e => e.special === 'marked')).toBe(true);
    expect(solo([{ id: 'hold_music', level: 1 }]).events.some(e => e.special === 'hold_music')).toBe(true);
    expect(solo([{ id: 'shredder', level: 1 }]).events.some(e => e.special === 'bleed')).toBe(true);
    expect(solo([{ id: 'coffee_spill', level: 1 }]).events.some(e => e.special === 'burn')).toBe(true);
  });
  it('the cadence override fires a skill more often', () => {
    const count = (r: ReturnType<typeof solo>) => r.events.filter(e => e.special === 'fireball' && e.kind === 'damage').length;
    const slow = solo([{ id: 'fireball', level: 1 }]), fast = solo([{ id: 'fireball', level: 1, every: 2 }]);
    expect(count(fast)).toBeGreaterThan(count(slow));
    const shifted = solo([{ id: 'fireball', level: 1, every: 3, offset: 1 }]);
    const firstHit = (r: ReturnType<typeof solo>) => r.events.findIndex(e => e.special === 'fireball');
    expect(firstHit(shifted)).toBeLessThan(firstHit(slow));
  });
  it('a marked foe takes more damage', () => {
    const marked = solo([{ id: 'audit_trail', level: 1 }, { id: 'fireball', level: 1 }]);
    const plain = solo([{ id: 'fireball', level: 1 }]);
    const firstBall = (r: ReturnType<typeof solo>) => r.events.find(e => e.special === 'fireball' && e.kind === 'damage')!.amount!;
    expect(firstBall(marked)).toBeGreaterThan(firstBall(plain));
  });
});
