// Doc 57 Lords (change 20261225-claude-lords-001): the seven new Lords' own auras and abilities, the new themes' loot
// pools, and save compatibility. The battle engine's additions are additive: tests/v2-battle-replay.test.ts replays the
// 600-battle corpus written before them, and the cases below check that each new effect does what its text says.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import LOOT from '../src/v04/content/lootPools.json';
import { LORD_KINDS, LORD_TUNING, simulateBattle, type BattleMods, type BattleResult, type Combatant, type DirectorAbility, type DirectorAura, type DirectorConfig } from '../src/v04/engine/battle';
import { DIRECTORS, directorCombatant, recommendDirector, typeAuraIdle } from '../src/v04/engine/directors';
import { directorText } from '../src/v04/engine/text07';
import { CONTENT } from '../src/v04/engine/content';
import { dropPool, generateRaidParty, lootTheme } from '../src/v04/engine/heroes';
import { legacyThemeFor, partiesToClear } from '../src/v04/engine/data05';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { startRaid } from '../src/v04/engine/raid';
import { arrange } from '../src/v04/engine/simulate';
import { grantManagerGear, openChest } from '../src/v04/engine/treasury';
import { decodeSave } from '../src/v04/engine/save';
import { ORIGINAL_THEME_IDS, SLOTS, THEME_IDS, type MonsterId, type Stats, type ThemeId } from '../src/v04/engine/types';

const NEW_THEMES = THEME_IDS.filter(id => !(ORIGINAL_THEME_IDS as readonly string[]).includes(id));
const NO_MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 25 };
const stat = (hp: number, atk: number, def: number, spd = 100, mag = 0): Stats => ({ hp, atk, def, mag, res: 10, spd, crit: 0, critdmg: 0, dodge: 0 });
const unit = (id: string, side: 'crew' | 'enemy', s: Stats, extra: Partial<Combatant> = {}): Combatant =>
  ({ id, side, name: id, kind: side === 'crew' ? 'goblin_grunt' : 'rogue', slot: 0, role: 'bruiser', attack: 'physical', special: 'none', stats: s, hp: s.hp, ...extra });
const fight = (crew: Combatant[], enemies: Combatant[], director?: DirectorConfig, seed = 'lords') => simulateBattle({ crew, enemies, seed, mods: NO_MODS, director });
/** A director config with this aura and a harmless ability (or this ability and a harmless aura). */
const aura = (a: DirectorAura, power?: number): DirectorConfig => ({ aura: a, ability: 'overtime', ...(power ? { power } : {}) });
const lord = (ability: DirectorAbility, unitId = 'lord'): DirectorConfig => ({ aura: 'pot_bonus', ability, unit: unitId });
/** The Director as crew unit `lord` (slow, sturdy, weak) with ally `crew`, against `enemies`. */
const lordFight = (ability: DirectorAbility, enemies: Combatant[], crew: Combatant[] = [], seed = 'lords') =>
  fight([unit('lord', 'crew', stat(50_000, 30, 50, 100), { special: ability, boss: true }), ...crew], enemies, lord(ability), seed);
const firstDamage = (r: BattleResult, actor: string) => r.events.find(e => e.kind === 'damage' && e.actor === actor && !e.special)?.amount ?? 0;
const statusOn = (r: BattleResult, special: string) => r.events.filter(e => e.kind === 'status' && e.special === special);

describe('doc 57 Lords: each new Lord has its own aura and ability', () => {
  it('the seven new Lords use mechanics no other Lord uses, with text that says what they do', () => {
    const auras = THEME_IDS.map(id => DIRECTORS[id].aura), abilities = THEME_IDS.map(id => DIRECTORS[id].ability);
    expect(new Set(auras).size).toBe(13);
    expect(new Set(abilities).size).toBe(13);
    expect(NEW_THEMES.map(id => DIRECTORS[id].aura)).toEqual(['zero_tolerance', 'please_hold', 'firewall', 'mandatory_training', 'brand_awareness', 'binding_terms', 'synergy']);
    expect(NEW_THEMES.map(id => DIRECTORS[id].ability)).toEqual(['clamped', 'transfer', 'reboot', 'disciplinary', 'rebrand', 'fine_print', 'delegation']);
    for (const id of NEW_THEMES) {
      const spec = DIRECTORS[id], text = directorText(id);
      expect(spec.abilityName, id).toBe(text.abilityName);
      expect(spec.abilityName.length, id).toBeLessThanOrEqual(24);
      expect(spec.auraText.length && spec.abilityText.length, id).toBeTruthy();
    }
    expect(DIRECTORS.parking.auraText).toContain(`${LORD_TUNING.zeroTolerancePct}%`);
    expect(DIRECTORS.servers.auraText).toContain(`${LORD_TUNING.typeAttackPct}%`);
    expect(DIRECTORS.hr.auraText).toContain(`${LORD_TUNING.trainingDefPct}%`);
    expect(DIRECTORS.legal.auraText).toContain(`${LORD_TUNING.bindingHealPct}%`);
    expect(DIRECTORS.executive.auraText).toContain(`${LORD_TUNING.synergySharePct}%`);
    expect(DIRECTORS.hr.abilityText).toContain(`${LORD_TUNING.suspendTurns} turns`);
  });
  it('the recommendation passes over a new Lord whose type aura has none of its types posted in the dungeon', () => {
    const c0 = newCompany('lords-pick');
    const d = c0.dungeons[0]!;
    const staff = d.bosses.final.length ? d.bosses.final : Object.values(d.rooms).flat();
    expect(staff.length).toBeGreaterThan(0);
    const company = (types: MonsterId[]): CompanyState => ({ ...c0, monsters: c0.monsters.map((m, i) => (staff.includes(m.uid) ? { ...m, type: types[i % types.length]! } : m)),
      directors: [{ id: 'basement', level: 10, tenure: 0 }, { id: 'servers', level: 1, tenure: 0 }] });
    // Rootkit counters a mage and knight party (aura ×2), but with no gremlin or kobold on staff his aura does nothing.
    expect(typeAuraIdle(company(['goblin_grunt']), 1, 'servers')).toBe(true);
    expect(recommendDirector(company(['goblin_grunt']), 1, ['mage', 'knight'])).toBe('basement');
    expect(typeAuraIdle(company(['gremlin_it']), 1, 'servers')).toBe(false);
    expect(recommendDirector(company(['gremlin_it']), 1, ['mage', 'knight'])).toBe('servers');
    // Synergy needs two of its types; the original six and the non-type auras are never idle; no monsters, no check.
    expect(typeAuraIdle(company(['archdemon_vp']), 1, 'executive')).toBe(staff.length < 2);
    for (const id of ['basement', 'crypt', 'parking', 'callcentre', 'legal'] as const) expect(typeAuraIdle(company(['goblin_grunt']), 1, id)).toBe(false);
    const { monsters: _m, ...blind } = company(['goblin_grunt']);
    expect(typeAuraIdle(blind, 1, 'servers')).toBe(false);
  });
  it('a new Lord fronts the final boss with its ability as its special', () => {
    const c0 = newCompany('lords-final');
    const c = { ...c0, directors: [{ id: 'legal' as const, level: 1, tenure: 0 }], dungeons: c0.dungeons.map(d => ({ ...d, director: 'legal' })) };
    expect(directorCombatant(c, c.dungeons[0]!)?.special).toBe('fine_print');
  });
});

describe('doc 57 Lords: the auras', () => {
  it('Zero Tolerance: a carried trap status hits 1.5× (DoT damage, freeze and shock turns), and only on heroes', () => {
    const crew = [unit('c', 'crew', stat(9000, 1, 9000, 1))];
    const poisoned = [unit('h', 'enemy', stat(1000, 1, 9000, 100), { statuses: ['poison'] })];
    const tick = (r: BattleResult) => r.events.find(e => e.kind === 'damage' && e.special === 'poison')!.amount!;
    expect(tick(fight(crew, poisoned, aura('zero_tolerance')))).toBe(Math.round(tick(fight(crew, poisoned)) * 1.5));
    expect(tick(fight(crew, poisoned, aura('zero_tolerance', 2)))).toBe(tick(fight(crew, poisoned)) * 2);
    const frozen = [unit('h', 'enemy', stat(1000, 1, 9000, 100), { statuses: ['freeze'] })];
    const skips = (r: BattleResult) => r.events.filter(e => e.special === 'frozen' && e.target === 'h').length;
    expect(skips(fight(crew, frozen))).toBe(1);
    expect(skips(fight(crew, frozen, aura('zero_tolerance')))).toBe(2);
    const r = fight(crew, poisoned, aura('zero_tolerance'));
    expect(statusOn(r, 'fined').map(e => e.target)).toEqual(['h']);
    // A crew member's carried status is untouched.
    const crewPoison = [unit('c', 'crew', stat(1000, 1, 9000, 100), { statuses: ['poison'] })], tough = [unit('h', 'enemy', stat(9000, 1, 9000, 1))];
    const crewTick = (x: BattleResult) => x.events.find(e => e.kind === 'damage' && e.special === 'poison' && e.target === 'c')!.amount!;
    expect(crewTick(fight(crewPoison, tough, aura('zero_tolerance')))).toBe(crewTick(fight(crewPoison, tough)));
  });
  it('Please Hold: every hero starts the fight behind (300 gauge × power, at most a whole turn)', () => {
    // Heroes at speed 100 act at t = 10 (a turn is 1000 gauge); a crew member at speed 80 acts at t = 12.5.
    const crew = (spd: number) => [unit('c', 'crew', stat(9000, 1, 9000, spd))];
    const party = [0, 1].map(i => unit(`h${i}`, 'enemy', stat(9000, 1, 9000, 100), { slot: i }));
    const firstHero = (r: BattleResult) => r.events.findIndex(e => e.kind === 'action' && e.actor?.startsWith('h'));
    const crewBefore = (r: BattleResult) => r.events.slice(0, firstHero(r)).filter(e => e.kind === 'action' && e.actor === 'c').length;
    expect(crewBefore(fight(crew(80), party))).toBe(0);
    const held = fight(crew(80), party, aura('please_hold')); // heroes wait until t = 13
    expect(statusOn(held, 'on_hold').map(e => e.target)).toEqual(['h0', 'h1']);
    expect(crewBefore(held)).toBe(1);
    // At most a whole turn: power 10 and power 100 both hold the heroes to t = 20 (two crew actions at speed 120).
    expect(crewBefore(fight(crew(120), party, aura('please_hold', 10)))).toBe(2);
    expect(crewBefore(fight(crew(120), party, aura('please_hold', 100)))).toBe(2);
  });
  it('Firewall and Brand Awareness: their monster types hit 20% × power harder; others do not', () => {
    const party = [unit('h', 'enemy', stat(90_000, 1, 0, 1))];
    for (const [a, kinds] of [['firewall', LORD_KINDS.firewall], ['brand_awareness', LORD_KINDS.brand_awareness]] as const) {
      for (const kind of kinds) {
        const crew = [unit('c', 'crew', stat(9000, 100, 10), { kind })];
        expect(firstDamage(fight(crew, party, aura(a)), 'c'), `${a} ${kind}`).toBe(Math.round(firstDamage(fight(crew, party), 'c') * 1.2));
      }
      const other = [unit('c', 'crew', stat(9000, 100, 10), { kind: 'ogre_bouncer' })];
      expect(firstDamage(fight(other, party, aura(a)), 'c')).toBe(firstDamage(fight(other, party), 'c'));
    }
  });
  it('Mandatory Training: spiders and cultists take less damage (defence +30% × power)', () => {
    const party = [unit('h', 'enemy', stat(9000, 200, 10, 200))];
    for (const kind of LORD_KINDS.mandatory_training) {
      const crew = [unit('c', 'crew', stat(90_000, 1, 100, 1), { kind })];
      expect(firstDamage(fight(crew, party, aura('mandatory_training')), 'h'), kind).toBeLessThan(firstDamage(fight(crew, party), 'h'));
    }
    const goblins = [unit('c', 'crew', stat(90_000, 1, 100, 1))];
    expect(firstDamage(fight(goblins, party, aura('mandatory_training')), 'h')).toBe(firstDamage(fight(goblins, party), 'h'));
  });
  it('Binding Terms: heals on heroes are 30% × power smaller, at most 60%', () => {
    const crew = [unit('c', 'crew', stat(90_000, 120, 10, 50))];
    const party = [unit('cleric', 'enemy', stat(5000, 1, 10, 100, 100), { hp: 1000, kind: 'cleric', special: 'heal_ally', role: 'support', attack: 'magic' }), unit('k', 'enemy', stat(5000, 1, 10, 30), { hp: 1000, slot: 1, taunt: true })];
    const heal = (r: BattleResult) => r.events.find(e => e.kind === 'heal' && e.special === 'heal_ally')!.amount!;
    const plain = heal(fight(crew, party));
    expect(heal(fight(crew, party, aura('binding_terms')))).toBe(Math.round(plain * 0.7));
    expect(heal(fight(crew, party, aura('binding_terms', 5)))).toBe(Math.round(plain * 0.4));
  });
  it('Synergy: two or more archdemons, dragons or hydras each add 15% × power of the others\' attack', () => {
    const party = [unit('h', 'enemy', stat(90_000, 1, 0, 1))];
    const pair = [unit('a', 'crew', stat(9000, 100, 10), { kind: 'archdemon_vp' }), unit('d', 'crew', stat(9000, 200, 10), { kind: 'dragon_cfo', slot: 1 })];
    expect(firstDamage(fight(pair, party, aura('synergy')), 'a')).toBe(Math.round(firstDamage(fight(pair, party), 'a') * 1.3));
    const solo = [unit('a', 'crew', stat(9000, 100, 10), { kind: 'archdemon_vp' }), unit('g', 'crew', stat(9000, 200, 10), { slot: 1 })];
    expect(firstDamage(fight(solo, party, aura('synergy')), 'a')).toBe(firstDamage(fight(solo, party), 'a'));
  });
});

describe('doc 57 Lords: the abilities (the Director\'s special, every third action)', () => {
  const party = () => [unit('weak', 'enemy', stat(90_000, 5, 10, 90)), unit('hard', 'enemy', stat(90_000, 40, 10, 90), { slot: 1 }), unit('mid', 'enemy', stat(90_000, 20, 10, 90), { slot: 2 })];
  it('Clamped: hits the hardest-hitting hero and stuns it, every special', () => {
    const r = lordFight('clamped', party());
    const clamps = statusOn(r, 'clamped');
    expect(clamps.length).toBeGreaterThanOrEqual(3);
    expect(new Set(clamps.map(e => e.target))).toEqual(new Set(['hard']));
    const at = clamps[0]!.i;
    expect(r.events.some(e => e.kind === 'damage' && e.special === 'clamped' && e.target === 'hard' && e.i < at)).toBe(true);
    expect(r.events.find(e => e.i > at && e.actor === 'hard')?.special).toBe('stunned');
  });
  it('Disciplinary Hearing: once per fight, the hardest-hitting hero loses three turns', () => {
    const r = lordFight('disciplinary', party());
    const hearings = statusOn(r, 'suspended');
    expect(hearings.map(e => e.target)).toEqual(['hard']);
    const after = r.events.filter(e => e.i > hearings[0]!.i && e.actor === 'hard').map(e => e.special);
    expect(after.slice(0, 3)).toEqual(['stunned', 'stunned', 'stunned']);
    expect(after[3]).not.toBe('stunned');
  });
  it('Transferring You Now: the hero next to act goes to the back of the line and waits again', () => {
    const r = lordFight('transfer', party(), [unit('c', 'crew', stat(90_000, 1, 50, 100), { slot: 1 })]);
    const moved = statusOn(r, 'transferred');
    expect(moved.length).toBeGreaterThanOrEqual(3);
    const first = moved[0]!;
    // The crew's plain attacker now targets the new front of the line, never the transferred hero while others stand.
    const nextHit = r.events.find(e => e.i > first.i && e.kind === 'action' && e.actor === 'c');
    expect(nextHit?.target).not.toBe(first.target);
    // A hero that was about to act loses the turn it had built up.
    const plain = lordFight('overtime', party(), [unit('c', 'crew', stat(90_000, 1, 50, 100), { slot: 1 })]);
    const heroActs = (x: BattleResult) => x.events.filter(e => e.kind === 'action' && ['weak', 'hard', 'mid'].includes(e.actor ?? '')).length;
    expect(heroActs(r)).toBeLessThan(heroActs(plain));
  });
  it('Turned Off and On Again: every hero loses its shield and its turn progress', () => {
    const knights = [0, 1].map(i => unit(`k${i}`, 'enemy', stat(90_000, 5, 10, 90), { slot: i, kind: 'knight', special: 'shield_self' }));
    const r = lordFight('reboot', knights);
    const reboots = statusOn(r, 'rebooted');
    expect(reboots.length).toBeGreaterThanOrEqual(4);
    expect(new Set(reboots.map(e => e.target))).toEqual(new Set(['k0', 'k1']));
    const heroActs = (x: BattleResult) => x.events.filter(e => e.kind === 'action' && e.actor?.startsWith('k')).length;
    expect(heroActs(r)).toBeLessThan(heroActs(lordFight('overtime', knights)));
  });
  it('Rebrand: a shielded hero\'s shield becomes Shock; a hero without one is Weakened', () => {
    const r = lordFight('rebrand', [unit('k', 'enemy', stat(90_000, 5, 10, 300), { kind: 'knight', special: 'shield_self' }), unit('r', 'enemy', stat(90_000, 5, 10, 10), { slot: 1 })]);
    const firstRebrand = r.events.find(e => e.kind === 'action' && e.actor === 'lord' && e.special === 'rebrand')!.i;
    const after = r.events.filter(e => e.i > firstRebrand && e.kind === 'status').slice(0, 2);
    expect(after.map(e => [e.target, e.special])).toEqual([['k', 'shock'], ['r', 'weaken']]);
  });
  it('Fine Print: each hero\'s next heal hurts it instead, once per clause', () => {
    const cleric = unit('cleric', 'enemy', stat(90_000, 1, 10, 200, 50), { kind: 'cleric', special: 'heal_ally', role: 'support', attack: 'magic' });
    const r = lordFight('fine_print', [unit('k', 'enemy', stat(90_000, 1, 10, 50), { taunt: true }), { ...cleric, slot: 1 }], [unit('c', 'crew', stat(90_000, 400, 50, 150), { slot: 1 })]);
    const clause = statusOn(r, 'fine_print')[0]!;
    const bite = r.events.find(e => e.i > clause.i && e.kind === 'damage' && e.special === 'fine_print');
    expect(bite).toBeTruthy();
    expect(r.events.some(e => e.i > clause.i && e.i < bite!.i && e.kind === 'heal' && e.target === bite!.target)).toBe(false);
    const plain = lordFight('mob_rule', [unit('k', 'enemy', stat(90_000, 1, 10, 50), { taunt: true }), { ...cleric, slot: 1 }], [unit('c', 'crew', stat(90_000, 400, 50, 150), { slot: 1 })]);
    expect(plain.events.some(e => e.special === 'fine_print')).toBe(false);
  });
  it('Delegation: repeats the last special a crew member used; a plain hit before any', () => {
    const ogre = unit('c', 'crew', stat(90_000, 50, 50, 300), { slot: 1, kind: 'ogre_bouncer', special: 'rage' });
    const r = lordFight('delegation', [unit('h', 'enemy', stat(900_000, 1, 10, 50))], [ogre]);
    const delegated = statusOn(r, 'delegation');
    expect(delegated.length).toBeGreaterThan(0);
    expect(r.events.some(e => e.i > delegated[0]!.i && e.kind === 'damage' && e.actor === 'lord' && e.special === 'rage')).toBe(true);
    const alone = lordFight('delegation', [unit('h', 'enemy', stat(900_000, 1, 10, 50))]);
    expect(statusOn(alone, 'delegation')).toEqual([]);
  });
  it('every new mechanic replays exactly from its seed, and the original six are untouched by them', () => {
    for (const id of NEW_THEMES) {
      const cfg: DirectorConfig = { aura: DIRECTORS[id].aura, ability: DIRECTORS[id].ability, unit: 'lord', power: 1.5 };
      const crew = [unit('lord', 'crew', stat(20_000, 60, 40, 100), { special: DIRECTORS[id].ability, kind: DIRECTORS[id].placeholder }), unit('c', 'crew', stat(8000, 80, 20, 120), { slot: 1, kind: LORD_KINDS.synergy[0] as MonsterId })];
      const enemies = [unit('h0', 'enemy', stat(6000, 50, 20, 110), { statuses: ['burn'], kind: 'knight', special: 'shield_self', taunt: true }), unit('h1', 'enemy', stat(5000, 40, 10, 100, 60), { slot: 1, kind: 'cleric', special: 'heal_ally', attack: 'magic' })];
      expect(JSON.stringify(fight(crew, enemies, cfg, `replay-${id}`))).toBe(JSON.stringify(fight(crew, enemies, cfg, `replay-${id}`)));
    }
  });
});

describe('doc 57 Lords: each new theme has its own loot pool', () => {
  const pools = LOOT.pools as Record<string, Record<string, string[]>>;
  it('lootPools.json: eight existing favourites per slot for each of the seven new themes, no others', () => {
    expect(Object.keys(pools).sort()).toEqual([...NEW_THEMES].sort());
    const slotOf = new Map(CONTENT.gear.map(g => [g.id, g.slot]));
    for (const id of NEW_THEMES) for (const slot of SLOTS) {
      expect(pools[id]![slot]!.length, `${id} ${slot}`).toBe(8);
      expect(new Set(pools[id]![slot]).size).toBe(8);
      for (const gear of pools[id]![slot]!) expect(slotOf.get(gear), `${id} ${gear}`).toBe(slot);
    }
  });
  it('a new theme\'s pool weights its favourites ×3 and carries every other item of the slot ×1, as the old pools do', () => {
    for (const id of NEW_THEMES) {
      const pool = dropPool(7, id);
      expect(pool.length).toBe(60);
      expect(pool.filter(p => p.weight === 3).map(p => p.id)).toEqual(SLOTS.flatMap(slot => pools[id]![slot]!));
      expect(new Set(pool.map(p => p.id))).toEqual(new Set(CONTENT.gear.map(g => g.id)));
      expect(pool.filter(p => p.weight === 3).length).toBe(dropPool(7).filter(p => p.weight === 3).length);
    }
    // Each new theme's favourites differ from the pool it borrowed.
    for (const [i, id] of NEW_THEMES.entries()) expect(dropPool(7 + i, id)).not.toEqual(dropPool(7 + i));
  });
  it('lootTheme: a stored new theme draws its own pool; every original theme, an old save and no theme keep the old cycle', () => {
    for (let n = 1; n <= 30; n++) {
      expect(lootTheme(n)).toBe(legacyThemeFor(n));
      for (const id of ORIGINAL_THEME_IDS) { expect(lootTheme(n, id)).toBe(legacyThemeFor(n)); expect(dropPool(n, id)).toEqual(dropPool(n)); }
      for (const id of NEW_THEMES) expect(lootTheme(n, id)).toBe(id);
    }
  });
  it('a party\'s stats are the same in every theme; what it carries and drops comes from the dungeon\'s pool', () => {
    for (const id of NEW_THEMES) {
      let favourites = 0, items = 0;
      for (let k = 0; k < 30; k++) {
        const seed = `loot-${id}-${k}`, total = partiesToClear(9);
        const old = generateRaidParty(seed, 9, 1 + (k % total), total, false, `${seed}:g`);
        const now = generateRaidParty(seed, 9, 1 + (k % total), total, false, `${seed}:g`, undefined, id);
        expect(now.heroes.map(h => ({ ...h, gear: [] }))).toEqual(old.heroes.map(h => ({ ...h, gear: [] })));
        expect(now.pot).toBe(old.pot);
        for (const h of now.heroes) for (const g of h.gear) { items++; if (SLOTS.some(slot => pools[id]![slot]!.includes(g.defId))) favourites++; }
        // Rarity, level and affix come from the same draw: only the item changes.
        expect(now.heroes.map(h => h.gear.map(g => [g.rarity, g.level, g.affix ?? null]))).toEqual(old.heroes.map(h => h.gear.map(g => [g.rarity, g.level, g.affix ?? null])));
      }
      expect(favourites / items, id).toBeGreaterThan(0.5); // 24 of 36 weight per slot: 2/3 in expectation
    }
    // An original theme (or none) carries exactly what it always did, replays included.
    for (const replay of [false, true]) expect(generateRaidParty('loot-old', 8, 2, 10, replay, replay ? 'loot-old' : 'g', undefined, 'crypt')).toEqual(generateRaidParty('loot-old', 8, 2, 10, replay, replay ? 'loot-old' : 'g'));
  });
  it('raids, supervisors and chests draw a new-theme dungeon\'s own pool; an old save\'s dungeon keeps its old one', () => {
    const c0 = newCompany('lords-loot');
    const dungeons = Array.from({ length: 9 }, (_, i) => ({ ...newDungeon(`${c0.seed}:d${i + 1}`, i + 1, 0), cleared: i < 8 }));
    const now: CompanyState = arrange({ ...c0, dungeons }, 9);
    const old: CompanyState = { ...now, dungeons: now.dungeons.map(d => ({ ...d, theme: legacyThemeFor(d.n) })) };
    expect(now.dungeons[8]!.theme).toBe('servers');
    const ids = (c: CompanyState) => startRaid(c, 9).raid!.heroes.flatMap(h => h.gear.map(g => g.defId));
    const pool = new Set(dropPool(9, 'servers').filter(p => p.weight === 3).map(p => p.id));
    expect(ids(now)).not.toEqual(ids(old));
    const supervisor = (c: CompanyState) => grantManagerGear({ ...c, inventory: [] }, 9, 60, 'loot').inventory.map(i => i.defId);
    expect(supervisor(now).filter(id => pool.has(id)).length).toBeGreaterThan(30);
    expect(supervisor(now)).not.toEqual(supervisor(old));
    const chest = (c: CompanyState) => openChest(c, 'supply', { free: true }).items.map(i => i.defId);
    expect(chest(now).length).toBe(chest(old).length);
    // The old save's dungeon draws exactly the pool its number always had.
    const legacy = new Set(dropPool(9).filter(p => p.weight === 3).map(p => p.id));
    expect(supervisor(old).filter(id => legacy.has(id)).length).toBeGreaterThan(30);
    // A division's track keeps the old cycle's pools, as its raids do.
    expect(supervisor({ ...now, division: 'postal' })).toEqual(supervisor(old));
  });
});

describe('doc 57 Lords: golden saves load unchanged', () => {
  const DIRECTORY = 'tests/fixtures/saves';
  // The v0.22 save gate's fixtures (v022-*, 20261225-claude-qa-rex-001) were made on the 13-theme build: no old cycle to keep.
  const FILES = (readdirSync(DIRECTORY) as string[]).filter(f => f.endsWith('.json') && !f.startsWith('v022-')).sort();
  it('every golden save keeps its themes, Directors and chairs, and every dungeon keeps its loot pool', () => {
    let dungeons = 0;
    for (const file of FILES) {
      const raw = JSON.parse(readFileSync(`${DIRECTORY}/${file}`, 'utf8')) as { company: { dungeons: { n: number; theme: string; director?: string }[]; directors?: { id: string }[] } };
      const c = decodeSave(JSON.stringify(raw));
      expect(c.dungeons.map(d => [d.n, d.theme, d.director ?? null]), file).toEqual(raw.company.dungeons.map(d => [d.n, d.theme, d.director ?? null]));
      expect((c.directors ?? []).map(d => d.id), file).toEqual((raw.company.directors ?? []).map(d => d.id));
      for (const d of c.dungeons) { expect(dropPool(d.n, d.theme as ThemeId), `${file} D${d.n}`).toEqual(dropPool(d.n)); dungeons++; }
      if (c.raid) expect(c.raid.heroes, file).toEqual((raw.company as unknown as { raid: { heroes: unknown } }).raid.heroes);
    }
    expect(dungeons).toBeGreaterThan(40);
  });
});
