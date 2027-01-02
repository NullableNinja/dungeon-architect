// H1 fh-h1-033 (DA-046, K1's items a and b via the lead): the dispatched party fights as it was snapshotted. The
// roster's stat mods (training, forms, gear, rarity) are taken into the snapshot at dispatch, so max HP includes them and
// a roster change while the party is away waits for the next dispatch.
import { describe, expect, it } from 'vitest';
import { dispatch, newGuild, settle } from './engine/guild';
import { readGuild, serializeGuild } from './engine/save';
import { guildCombat, guildCombatWith, heroMaxHp } from './combat';
import type { Fighter } from './engine/types';
import { ENDLESS } from './engine/content';
import type { StatMods } from '../roster/api';

const T0 = 1_000_000;
const strong: StatMods = { hpPct: 50, atkPct: 50, defPct: 0, magPct: 0, resPct: 0, flat: {} };
const weak: StatMods = { hpPct: -50, atkPct: -50, defPct: 0, magPct: 0, resPct: 0, flat: {} };
const grotto = { kind: 'regional' as const, id: 'mushroom_grotto' };
const party = () => { const g = newGuild(T0, 'snap'); return { ...g, party: g.roster.slice(0, 4).map(a => a.id) }; };

describe('the snapshot carries the roster\'s mods (DA-046)', () => {
  it('dispatch with modsOf: each member\'s mods are kept and max HP includes them', () => {
    const g = dispatch(party(), grotto, 'once', T0, undefined, { maxHpOf: heroMaxHp, modsOf: () => strong });
    for (const m of g.sortie!.snapshot) {
      expect(m.mods).toEqual(strong);
      expect(m.maxHp).toBe(heroMaxHp(m.classId, m.level, strong));
      expect(m.maxHp).toBeGreaterThan(heroMaxHp(m.classId, m.level));
    }
  });
  it('the fight plays the snapshot\'s mods, not the live roster\'s', () => {
    const g = dispatch(party(), grotto, 'once', T0, undefined, { maxHpOf: heroMaxHp, modsOf: () => strong });
    const s = g.sortie!, fighters: Fighter[] = s.snapshot.map((m, i) => ({ ...m, hp: s.hp[i]!, energy: s.energy[i]! }));
    const foes = ENDLESS.foes(3);
    const asSnapped = guildCombatWith(() => strong).fight(fighters, foes, 'x');
    expect(guildCombatWith(() => weak).fight(fighters, foes, 'x')).toEqual(asSnapped); // a later roster change
    expect(guildCombat.fight(fighters, foes, 'x')).toEqual(asSnapped);
  });
  it('a whole sortie settles the same whatever the roster becomes while it is away', () => {
    const g = dispatch(party(), grotto, 'once', T0, undefined, { maxHpOf: heroMaxHp, modsOf: () => strong });
    const end = T0 + 60 * 60_000;
    expect(settle(g, end, guildCombatWith(() => weak)).state).toEqual(settle(g, end, guildCombatWith(() => strong)).state);
  });
  it('a snapshot from before mods were kept still takes the port\'s mods', () => {
    const g = dispatch(party(), grotto, 'once', T0, undefined, { maxHpOf: heroMaxHp });
    const s = g.sortie!;
    expect(s.snapshot.every(m => m.mods === undefined)).toBe(true);
    const fighters: Fighter[] = s.snapshot.map((m, i) => ({ ...m, hp: s.hp[i]!, energy: s.energy[i]! }));
    expect(guildCombatWith(() => strong).fight(fighters, ENDLESS.foes(3), 'x')).not.toEqual(guildCombat.fight(fighters, ENDLESS.foes(3), 'x'));
  });
  it('the mods round-trip through the save; mis-shaped mods read as a shape failure', () => {
    const g = dispatch(party(), grotto, 'once', T0, undefined, { maxHpOf: heroMaxHp, modsOf: () => strong });
    expect(readGuild(serializeGuild(g)).state).toEqual(g);
    const bad = { ...g, sortie: { ...g.sortie!, snapshot: g.sortie!.snapshot.map(m => ({ ...m, mods: { hpPct: 'lots' } })) } };
    expect(readGuild(JSON.stringify(bad)).failure).toBe('shape');
  });
});
