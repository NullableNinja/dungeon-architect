// H1 fh-h1-021 (S2's Guild stub types, src/guild/ui/types.ts): the engine in the views' shapes.
import { describe, expect, it } from 'vitest';
import { GUILD } from './engine/content';
import { dispatch, newGuild, settle } from './engine/guild';
import { scan } from './engine/tactics';
import type { GuildCombatPort } from './engine/types';
import { SAMPLE } from './ui/stub';
import { newRoster } from '../roster/engine/roster';
import { statModsOf } from '../roster/api';
import { adventurersOf, destinationsOf, firing, fromRule, guildReturn, oddsOf, partyOf, presetView, rowFit, statsOf, toRule, withFormation } from './views';

const T0 = 1_000_000;
const wins: GuildCombatPort = { fight: party => ({ won: true, party: party.map(p => ({ id: p.id, hp: p.hp, energy: p.energy })), log: [], note: 'Cleric: Healed.' }) };

describe('the views bridge', () => {
  it('a formation is two front and two back; it maps to the engine\'s order and back', () => {
    const g = withFormation(newGuild(T0), { front: ['r0', 'r1'], back: ['r2', 'r3'] });
    expect(g.party).toEqual(['r0', 'r1', 'r2', 'r3']);
    expect(partyOf(g)).toEqual({ front: ['r0', 'r1'], back: ['r2', 'r3'] });
    expect(partyOf(newGuild(T0))).toEqual({ front: [null, null], back: [null, null] });
    const half = newGuild(T0);
    expect(withFormation(half, { front: ['r0', null], back: ['r2', 'r3'] })).toBe(half); // four, or nothing
  });
  it('adventurers carry a generated role title and a look; stats come from the production class; each class has a row', () => {
    const a = adventurersOf(newGuild(T0));
    expect(a.map(x => x.id)).toEqual(['r0', 'r1', 'r2', 'r3']);
    expect(a.every(x => x.title.length > 0 && !!x.look)).toBe(true);
    const k = statsOf({ classId: 'knight', level: 3 }), m = statsOf({ classId: 'mage', level: 3 });
    expect(k.hp).toBeGreaterThan(m.hp); expect(m.mag).toBeGreaterThan(k.mag);
    expect(rowFit('knight')).toBe('front'); expect(rowFit('mage')).toBe('back'); expect(rowFit('cleric')).toBe('back');
  });
  it('rules round-trip between S2\'s vocabulary and the engine\'s; an unknown id is skipped, never guessed', () => {
    const v = { id: 'x1', condition: 'ally_low', target: 'ally_low', action: 'heal', enabled: true };
    expect(toRule(v)).toEqual({ when: { t: 'allyHpBelow', pct: 30 }, target: 'lowestAlly', action: 'greater_heal' });
    expect(fromRule(toRule(v)!, 'x1')).toEqual(v);
    expect(toRule({ ...v, condition: 'moon_full' })).toBeNull();
    expect(toRule({ ...v, enabled: false })).toMatchObject({ off: true });
    expect(presetView('balanced', 'support').every(r => toRule(r) !== null)).toBe(true);
  });
  it('firing is the engine\'s evaluator on S2\'s sample: the design\'s cleric skips Revive (cooling) and heals', () => {
    const rules = presetView('balanced', 'support');
    const f = firing(rules, SAMPLE);
    expect(rules[f.index]!.action).toBe('heal');
    expect(f.skipped).toEqual([{ index: 0, why: 'cooling' }]);
    expect(firing(rules.map(r => ({ ...r, enabled: false })), SAMPLE)).toEqual({ index: -1, skipped: rules.map((_, index) => ({ index, why: 'off' })) });
    expect(typeof scan).toBe('function');
  });
  it('destinations: the grotto and the endless block from the latest checkpoint, with minutes a floor and drops', () => {
    expect(destinationsOf(newGuild(T0)).map(x => x.id)).toEqual(['mushroom_grotto']); // L-04: endless opens after a grotto clear
    const open = { ...newGuild(T0), records: { endlessBest: 0, endlessCheckpoint: 1, firstClears: ['mushroom_grotto:clear'] } };
    const d = destinationsOf(open);
    expect(d.map(x => x.id)).toEqual(['mushroom_grotto', 'endless']);
    expect(d[0]).toMatchObject({ kind: 'regional', floors: [1, 10], minutesPerFloor: GUILD.floorMs / 60_000 });
    expect(d[0]!.drops).toContain('thread');
    expect(d[1]).toMatchObject({ kind: 'endless', floors: [1, 10] });
    const far = { ...newGuild(T0), records: { endlessBest: 46, endlessCheckpoint: 41, firstClears: ['mushroom_grotto:clear'] } };
    expect(destinationsOf(far)[1]!.floors).toEqual([41, 50]);
  });
  it('odds come from short sorties on the real adapter (with the roster\'s mods): fresh parties rarely clear the grotto, levelled ones do', () => {
    const g = withFormation(newGuild(T0), { front: ['r0', 'r1'], back: ['r2', 'r3'] });
    const grotto = destinationsOf(g)[0]!;
    // L-12: the party fights in the roster's starter gear (the Guild reads the roster); odds take the roster's mods.
    const starter = statModsOf(newRoster('odds'), 'h1');
    // L-02/L-12's profile: a level-1 party rarely clears; after a dispatch or two of XP (level 2) it's a coin flip.
    const fresh = oddsOf(g, partyOf(g), grotto, () => starter);
    const second = oddsOf({ ...g, roster: g.roster.map(r => ({ ...r, level: 2 })) }, partyOf(g), grotto, () => starter);
    const strong = oddsOf({ ...g, roster: g.roster.map(r => ({ ...r, level: 6 })) }, partyOf(g), grotto, () => starter);
    expect(fresh.clearPct).toBeLessThanOrEqual(25);
    expect(second.clearPct).toBeGreaterThan(fresh.clearPct);
    expect(strong.clearPct).toBeGreaterThanOrEqual(90); expect(strong.risk).toBe('low');
    expect(fresh.returnMin).toBeCloseTo(10 * GUILD.floorMs / 60_000);
    expect(oddsOf(g, { front: ['r0', null], back: ['r2', 'r3'] }, grotto).clearPct).toBe(0); // not a full party
  }, 60_000);
  it('odds carry the likely depth (the median floor reached over the same sorties): a fresh party reads as progress', () => {
    const g = withFormation(newGuild(T0), { front: ['r0', 'r1'], back: ['r2', 'r3'] });
    const grotto = destinationsOf(g)[0]!, starter = statModsOf(newRoster('odds'), 'h1');
    const fresh = oddsOf(g, partyOf(g), grotto, () => starter);
    const strong = oddsOf({ ...g, roster: g.roster.map(r => ({ ...r, level: 6 })) }, partyOf(g), grotto, () => starter);
    expect(fresh.reach!.of).toBe(grotto.floors[1]);
    expect(fresh.reach!.floor).toBeGreaterThanOrEqual(grotto.floors[0]);
    expect(fresh.reach!.floor).toBeLessThanOrEqual(grotto.floors[1]);
    expect(fresh.reach!.floor).toBeGreaterThan(1); // the starter party gets somewhere (Q3: floors 7-8)
    expect(strong.reach).toEqual({ floor: grotto.floors[1], of: grotto.floors[1] });
    expect(oddsOf(g, { front: ['r0', null], back: ['r2', 'r3'] }, grotto).reach).toBeUndefined();
  }, 60_000);
  it('the return beat reads the last report', () => {
    let g = withFormation(newGuild(T0), { front: ['r0', 'r1'], back: ['r2', 'r3'] });
    expect(guildReturn(g)).toBeNull();
    g = settle(dispatch(g, { kind: 'regional', id: 'mushroom_grotto' }, 'once', T0), T0 + GUILD.floorMs * 12, wins).state;
    expect(guildReturn(g)).toEqual({ destination: 'mushroom_grotto', floorsCleared: 10, deepest: 10, timeAwayMin: 10 * GUILD.floorMs / 60_000, stop: 'done',
      loot: [{ id: 'thread', name: 'thread', count: 1 }], gold: g.lastReport!.loot.gold, xp: GUILD.xpPerFloor * 10, levelUps: g.lastReport!.levelUps, note: 'Cleric: Healed.' });
  });
});
