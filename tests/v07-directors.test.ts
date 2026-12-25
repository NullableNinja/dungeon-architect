import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, station } from '../src/v04/engine/dungeon';
import { finishRaid, resolveRaidBattle, rollDie, choosePath, startRaid } from '../src/v04/engine/raid';
import { partiesToClear, trapDamagePct } from '../src/v04/engine/data05';
import { MONSTERS } from '../src/v04/engine/data';
import { simulateBattle, type BattleMods, type Combatant, type DirectorConfig } from '../src/v04/engine/battle';
import {
  DIRECTORS, DIRECTOR_AURA, DIRECTOR_UNIT_PREFIX, assignDirector, directorCombatant, directorConfig, directorLevelCost, directorMaxLevel,
  directorName, directorOfUnit, directorStats, isDirectorUnit, levelUpDirector, onThemeCleared, seatOf,
} from '../src/v04/engine/directors';
import { themeText } from '../src/v04/engine/content05';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { THEME_IDS, type Stats, type ThemeId } from '../src/v04/engine/types';

const NO_MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 25 };
const strong = (c: CompanyState): CompanyState => ({ ...c, monsters: c.monsters.map(m => ({ ...m, level: 60 })), rank: 3, attributes: { might: 30, grit: 30, hustle: 30, luck: 30, sorcery: 30 } });

/** Win the last raid needed to clear dungeon n (opening n + 1), staffing it with the first monster if empty. */
function clear(c: CompanyState, n: number): CompanyState {
  c = { ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, raidsWon: partiesToClear(n) - 1 } : d)) };
  if (!dungeonOf(c, n).bosses.final.length) c = station(c, n, { kind: 'boss', gate: 'final' }, [c.monsters[0]!.uid]);
  return finishRaid(startRaid(c, n), true);
}
const withDirector = (id: ThemeId, n = 1, extra: Partial<CompanyState> = {}): CompanyState => {
  const c = { ...newCompany(`dir-${id}`), ...extra, directors: [{ id, level: 1, tenure: 0 }] };
  return assignDirector(c, n, id);
};
/** Advance to the final-boss battle of the current raid. */
function toFinalBattle(c: CompanyState): CompanyState {
  c = { ...c, raid: { ...c.raid!, gatesDone: 2, turn: 200 } };
  return rollDie(c);
}

const stat = (hp: number, atk: number, def: number, spd = 100): Stats => ({ hp, atk, def, mag: 0, res: 10, spd, crit: 0, critdmg: 0, dodge: 0 });
const unit = (id: string, side: 'crew' | 'enemy', s: Stats, extra: Partial<Combatant> = {}): Combatant =>
  ({ id, side, name: id, kind: side === 'crew' ? 'goblin_grunt' : 'knight', slot: 0, role: 'bruiser', attack: 'physical', special: 'none', stats: s, hp: s.hp, ...extra });
const heroes = (hp = 5000) => [0, 1, 2].map(i => unit(`h:${i}`, 'enemy', stat(hp, 5, 5, 60), { slot: i }));

describe('Directors — joining and tenure', () => {
  it('the theme Lord joins on the first clear of a dungeon of its theme, with a raid-outcome notice', () => {
    const c = clear(strong(newCompany('join')), 1);
    expect(c.directors).toMatchObject([{ id: 'basement', level: 1, tenure: 0 }]);
    expect(c.lastOutcome?.director).toEqual({ id: 'basement', joined: true, tenure: 0 });
  });
  it('a replay win adds nothing; the first clear of a later dungeon of the same theme adds +1 tenure', () => {
    let c = clear(strong(newCompany('tenure')), 1);
    // Replay of a cleared dungeon: not a first clear.
    c = finishRaid(startRaid(c, 1), true);
    expect(c.lastOutcome?.director).toBeUndefined();
    expect(c.directors![0]!.tenure).toBe(0);
    for (let n = 2; n <= 14; n++) c = clear(c, n); // doc 57: 13 themes, so Basement II is D14
    expect(c.directors!.map(d => d.id).sort()).toEqual([...THEME_IDS].sort());
    expect(c.directors!.find(d => d.id === 'basement')!.tenure).toBe(1);
    expect(c.lastOutcome?.director).toEqual({ id: 'basement', joined: false, tenure: 1 });
  });
  it('onThemeCleared is pure and stacks tenure', () => {
    const c0 = newCompany('pure');
    const a = onThemeCleared(c0, 'vault').company;
    const b = onThemeCleared(onThemeCleared(a, 'vault').company, 'vault').company;
    expect(c0.directors).toEqual([]);
    expect(b.directors).toEqual([{ id: 'vault', level: 1, tenure: 2 }]);
  });
  it('names come from the dungeon content (theme lordName); six Directors exist with the §3 aura and ability table', () => {
    expect(Object.keys(DIRECTORS).sort()).toEqual([...THEME_IDS].sort());
    for (const id of THEME_IDS) expect(directorName(id)).toBe(themeText(id).lordName);
    expect(DIRECTORS.basement.ability).toBe('mob_rule');
    expect(DIRECTORS.crypt.ability).toBe('late_fees');
    expect(DIRECTORS.vault.aura).toBe('pot_bonus');
    expect(DIRECTORS.sewer.aura).toBe('start_poison');
    expect(DIRECTORS.foundry.aura).toBe('trap_damage');
    expect(DIRECTORS.tower.ability).toBe('bureaucracy');
  });
});

describe('Directors — stats and levelling', () => {
  it('stats are 3 × goblin_grunt base × 1.12^(level−1) × (1 + 0.1 × tenure) × the rank multiplier on scaling stats', () => {
    const g = MONSTERS.goblin_grunt.base;
    const s1 = directorStats({ rank: 1 }, { level: 1, tenure: 0 });
    expect(s1.hp).toBe(3 * g.hp);
    expect(s1.atk).toBe(3 * g.atk);
    expect(s1.def).toBe(3 * g.def);
    expect(s1.spd).toBe(g.spd);
    expect(s1.crit).toBe(g.crit);
    const s = directorStats({ rank: 3 }, { level: 5, tenure: 2 });
    expect(s.hp).toBeCloseTo(3 * g.hp * 1.12 ** 4 * 1.2 * 1.15 ** 2, 0);
    expect(s.atk).toBeCloseTo(3 * g.atk * 1.12 ** 4 * 1.2 * 1.15 ** 2, 0);
    expect(s.spd).toBe(g.spd);
  });
  it('levels cost souls round(20 × 1.18^(level−1)) up to 25 × rank', () => {
    expect([1, 2, 3, 10].map(directorLevelCost)).toEqual([20, 24, 28, 89]);
    expect(directorMaxLevel(1)).toBe(25);
    expect(directorMaxLevel(4)).toBe(100);
    let c: CompanyState = { ...newCompany('lvl'), souls: 100, directors: [{ id: 'crypt', level: 1, tenure: 0 }] };
    c = levelUpDirector(c, 'crypt');
    expect(c.souls).toBe(80);
    expect(c.directors![0]!.level).toBe(2);
    expect(() => levelUpDirector({ ...c, souls: 0 }, 'crypt')).toThrow(/Not enough souls \(24 needed\)/);
    expect(() => levelUpDirector(c, 'tower')).toThrow(/not joined/);
    expect(() => levelUpDirector({ ...c, souls: 1e6, directors: [{ id: 'crypt', level: 25, tenure: 0 }] }, 'crypt')).toThrow(/level cap \(25\)/);
  });
});

describe('Directors — the Director’s Chair', () => {
  it('seats one Director per chair and moves it between dungeons', () => {
    let c = clear(strong(newCompany('chair')), 1);
    c = assignDirector(c, 1, 'basement');
    expect(dungeonOf(c, 1).director).toBe('basement');
    expect(seatOf(c, 'basement')).toBe(1);
    c = assignDirector(c, 2, 'basement');
    expect(dungeonOf(c, 1).director).toBeUndefined();
    expect(seatOf(c, 'basement')).toBe(2);
    c = assignDirector(c, 2, null);
    expect(seatOf(c, 'basement')).toBeNull();
    expect(() => assignDirector(c, 1, 'tower')).toThrow(/not joined/);
    expect(() => assignDirector(c, 9, 'basement')).toThrow(/not open/);
  });
  it('the chair is locked while a fight is on in that dungeon', () => {
    let c = withDirector('basement', 1, { monsters: strong(newCompany('x')).monsters });
    c = toFinalBattle(startRaid(c, 1));
    expect(c.raid!.stage).toBe('battle');
    expect(() => assignDirector(c, 1, null)).toThrow(/locked during a fight/);
  });
  it('save repair drops unknown Directors, duplicate seats and chairs naming an absent Director', () => {
    let c = clear(clear(strong(newCompany('repair')), 1), 2);
    const raw = JSON.parse(encodeSave(c));
    raw.company.directors = [{ id: 'basement', level: 3.7, tenure: -2 }, { id: 'basement', level: 9, tenure: 0 }, { id: 'nope', level: 1, tenure: 0 }, 'junk'];
    raw.company.dungeons[0].director = 'basement';
    raw.company.dungeons[1].director = 'basement';
    raw.company.dungeons[2].director = 'crypt';
    c = decodeSave(JSON.stringify(raw));
    expect(c.directors).toEqual([{ id: 'basement', level: 3, tenure: 0 }]);
    expect(c.dungeons.map(d => d.director)).toEqual(['basement', undefined, undefined]);
    // Old saves have no directors at all.
    delete raw.company.directors;
    expect(decodeSave(JSON.stringify(raw)).directors).toEqual([]);
  });
});

describe('Directors — the final-boss battle', () => {
  const crewOf = (c: CompanyState) => c.raid!.battle!.units.filter(u => u.side === 'crew');
  it('the seated Director fronts the FINAL boss battle as a crew boss unit, and nowhere else', () => {
    let c = withDirector('basement', 1, { monsters: strong(newCompany('x')).monsters });
    c = station(c, 1, { kind: 'boss', gate: 'mini' }, [c.monsters[0]!.uid]);
    c = startRaid(c, 1);
    const fin = toFinalBattle(c);
    const units = crewOf(fin);
    expect(units[0]).toMatchObject({ id: `${DIRECTOR_UNIT_PREFIX}basement`, side: 'crew', boss: true, name: directorName('basement'), kind: DIRECTORS.basement.placeholder });
    expect(units.length).toBe(1 + dungeonOf(c, 1).bosses.final.length);
    // Mini-boss battle: no Director unit.
    const mini = rollDie({ ...c, raid: { ...c.raid!, gatesDone: 0, turn: 200 } });
    expect(crewOf(mini).some(u => isDirectorUnit(u.id))).toBe(false);
  });
  it('a seated Director defends an unstaffed Dungeon Heart on their own', () => {
    let c = withDirector('crypt', 1);
    c = startRaid(c, 1);
    c = { ...c, dungeons: c.dungeons.map(d => ({ ...d, bosses: { mini: [], mid: [], final: [] } })) };
    c = toFinalBattle(c);
    expect(c.raid!.stage).toBe('battle');
    expect(crewOf(c).map(u => u.id)).toEqual(['dir:crypt']);
  });
  it('is deterministic for a seed (same raid, same battle, event for event)', () => {
    const run = () => {
      let c = withDirector('vault', 1, { monsters: strong(newCompany('x')).monsters });
      c = toFinalBattle(startRaid(c, 1));
      return c.raid!.battle!;
    };
    const a = run(), b = run();
    expect(a.events.length).toBeGreaterThan(3);
    expect(b).toEqual(a);
    // The fight resolves cleanly into the raid (the Director is not a monster: no XP, no crash).
    let c = withDirector('vault', 1, { monsters: strong(newCompany('x')).monsters });
    c = resolveRaidBattle(toFinalBattle(startRaid(c, 1)));
    expect(c.raid).toBeNull();
    expect(c.lastOutcome).not.toBeNull();
  });
  it('without a Director config a battle is exactly as before', () => {
    const args = { crew: [unit('m', 'crew', stat(800, 30, 10))], enemies: heroes(400), seed: 'same', mods: NO_MODS };
    expect(simulateBattle({ ...args, director: undefined })).toEqual(simulateBattle(args));
  });
  it('directorOfUnit and directorConfig expose the hook data', () => {
    expect(directorOfUnit('dir:tower')).toBe('tower');
    expect(directorOfUnit('m:1')).toBeNull();
    const c = withDirector('sewer');
    expect(directorConfig(c, dungeonOf(c, 1))).toEqual({ aura: 'start_poison', ability: 'backflow' });
    expect(directorConfig(c, dungeonOf(c, 1), true)).toEqual({ aura: 'start_poison', ability: 'backflow', unit: 'dir:sewer' });
    expect(directorCombatant(c, dungeonOf(c, 1), 0)).toBeNull(); // knocked out earlier in the raid
  });
});

describe('Directors — abilities fire every 3rd action of the Director', () => {
  const lord = (ability: DirectorConfig['ability']) => unit('dir:x', 'crew', stat(100000, 40, 50), { boss: true, special: ability });
  const fight = (ability: DirectorConfig['ability'], aura: DirectorConfig['aura'] = 'pot_bonus', crew: Combatant[] = []) =>
    simulateBattle({ crew: [lord(ability), ...crew].map((u, slot) => ({ ...u, slot })), enemies: heroes(), seed: `ab:${ability}`, mods: NO_MODS, director: { aura, ability, unit: 'dir:x' } });
  const actionsOf = (r: ReturnType<typeof fight>, special: string) => r.events.filter(e => e.special === special);

  it('Mob Rule speeds the crew up', () => {
    const r = fight('mob_rule');
    expect(actionsOf(r, 'mob_rule').some(e => e.kind === 'status')).toBe(true);
    const own = r.events.filter(e => e.kind === 'action' && e.actor === 'dir:x');
    expect(own[2]!.special).toBe('mob_rule');
    expect(own[0]!.special).toBeUndefined();
  });
  it('Late Fees drains 8% max HP from every hero and heals the Director', () => {
    const r = fight('late_fees');
    const drains = actionsOf(r, 'late_fees').filter(e => e.kind === 'damage');
    expect(drains.length).toBeGreaterThanOrEqual(3);
    expect(drains[0]!.amount).toBe(400);
    expect(actionsOf(r, 'late_fees').some(e => e.kind === 'heal')).toBe(true);
  });
  it('Compound Interest hits 1.2× and compounds +20% per previous use', () => {
    const r = fight('compound_interest');
    const hits = actionsOf(r, 'compound_interest').filter(e => e.kind === 'damage').map(e => e.amount!);
    expect(hits.length).toBeGreaterThanOrEqual(3);
    expect(hits[1]! / hits[0]!).toBeCloseTo(1.2, 1);
    expect(hits[2]! / hits[1]!).toBeCloseTo(1.2, 1);
  });
  it('Backflow poisons every hero, doubled on the already-poisoned', () => {
    const r = fight('backflow');
    expect(actionsOf(r, 'poison').filter(e => e.kind === 'status').length).toBeGreaterThanOrEqual(3);
  });
  it('Overtime starts early: crew damage ×1.5 for the rest of the fight', () => {
    const r = fight('overtime');
    expect(actionsOf(r, 'overtime').filter(e => e.kind === 'status' && e.actor === 'dir:x').length).toBe(1);
    const own = r.events.filter(e => e.kind === 'damage' && e.actor === 'dir:x' && !e.special).map(e => e.amount!);
    expect(Math.max(...own)).toBeGreaterThanOrEqual(Math.round(Math.min(...own) * 1.5) - 1);
  });
  it('Bureaucracy freezes every hero once per fight', () => {
    const r = fight('bureaucracy');
    expect(actionsOf(r, 'freeze').filter(e => e.kind === 'status').length).toBe(3);
  });
});

describe('Directors — auras cover every battle in the dungeon', () => {
  const goblin = () => unit('m:1', 'crew', stat(5000, 50, 10), { kind: 'goblin_grunt' });
  const first = (r: ReturnType<typeof simulateBattle>, actor: string) => r.events.find(e => e.kind === 'damage' && e.actor === actor)!.amount!;
  it('Grumbles: goblins +20% attack', () => {
    const base = simulateBattle({ crew: [goblin()], enemies: heroes(), seed: 'g', mods: NO_MODS });
    const aura = simulateBattle({ crew: [goblin()], enemies: heroes(), seed: 'g', mods: NO_MODS, director: { aura: 'goblin_attack', ability: 'mob_rule' } });
    expect(first(aura, 'm:1') / first(base, 'm:1')).toBeCloseTo(1.2, 1);
  });
  it('Countess Overdue: burn, poison and bleed +50% on heroes', () => {
    const poisoned = heroes().map(h => ({ ...h, statuses: ['poison' as const] }));
    const base = simulateBattle({ crew: [goblin()], enemies: poisoned, seed: 'p', mods: NO_MODS });
    const aura = simulateBattle({ crew: [goblin()], enemies: poisoned, seed: 'p', mods: NO_MODS, director: { aura: 'dot_boost', ability: 'late_fees' } });
    const tick = (r: typeof base) => r.events.find(e => e.kind === 'damage' && e.special === 'poison')!.amount!;
    expect(tick(aura)).toBe(Math.round(tick(base) * 1.5));
  });
  it('The Grand Clog: heroes start each fight poisoned', () => {
    const r = simulateBattle({ crew: [goblin()], enemies: heroes(), seed: 's', mods: NO_MODS, director: { aura: 'start_poison', ability: 'backflow' } });
    const start = r.events.findIndex(e => e.kind === 'start');
    expect(r.events.slice(0, start).filter(e => e.special === 'poison').length).toBe(3);
  });
  it('Archmage Red Tape: ice effects freeze more often (+15 points on Ice Shard)', () => {
    const freezes = (director?: DirectorConfig) => {
      let total = 0;
      for (let i = 0; i < 120; i++) {
        const r = simulateBattle({ crew: [goblin()], enemies: heroes(), seed: `ice:${i}`, mods: { ...NO_MODS, skills: [{ id: 'ice_shard', level: 1 }] }, director });
        total += r.events.filter(e => e.kind === 'status' && e.special === 'freeze').length;
      }
      return total;
    };
    expect(freezes({ aura: 'freeze_chance', ability: 'bureaucracy' })).toBeGreaterThan(freezes() * 1.3);
  });
  it('Baron Compound Interest: raid pot +25%', () => {
    const plain = startRaid(newCompany('pot'), 1);
    const c = withDirector('vault');
    expect(startRaid(c, 1).raid!.pot).toBe(Math.round(plain.raid!.pot * (1 + DIRECTOR_AURA.potPct / 100)));
  });
  it('Forgemaster Overtime: traps +40% damage', () => {
    const trapBoard = (c: CompanyState): CompanyState => ({ ...c, dungeons: c.dungeons.map(d => ({ ...d, tiles: d.tiles.map((t, i) => (i === 0 ? t : { kind: 'trap' as const, trap: 'spikes' as const, level: 1 })) })) });
    const land = (c: CompanyState) => {
      let r = rollDie(startRaid(trapBoard(c), 1));
      if (r.raid?.stage === 'fork') r = choosePath(r, r.raid.fork!.options[0]!);
      return r.raid!.heroes.map(h => h.maxHp - h.hp);
    };
    const plain = land(newCompany('trap'));
    const boosted = land({ ...withDirector('foundry'), seed: 'trap' });
    expect(plain[0]).toBeGreaterThan(0);
    expect(trapDamagePct('spikes', 1)).toBe(9);
    expect(boosted[0]! / plain[0]!).toBeCloseTo(1.4, 1);
  });
});
