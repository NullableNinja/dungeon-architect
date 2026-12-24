// @ts-ignore -- Node built-in; the browser project has no Node type dependency.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRng } from '../src/engine/rng';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon, postKey, type Post } from '../src/v04/engine/dungeon';
import { simulateBattle, type BattleMods, type Combatant } from '../src/v04/engine/battle';
import {
  INCIDENTS, INCIDENT_EVERY, INCIDENT_IDS, INCIDENT_MAX, INCIDENT_STREAM, INCIDENT_TEXT, RED_TAPE_STUN, STANCES, STANCE_IDS, STANCE_TEXT, drawIncident, type IncidentId, type StanceId,
} from '../src/v04/engine/battleControls';
import { incidentsOpen, repairStances, setStance, stanceAt, stanceOptions, stancesOpen } from '../src/v04/engine/stances';
import {
  battleStance, battleStanceOptions, chooseBattleStance, chooseBuild, chooseMemo, choosePath, lockBattleStance, pickOffer, redTapeStunTarget, resolveRaidBattle, rollDie,
  serveRedTapeComplaint, startRaid,
} from '../src/v04/engine/raid';
import { FEATURE_UNLOCKS, featureUnlock, isEarned, isUnlocked } from '../src/v04/engine/unlocks';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { playRaid } from '../src/v04/engine/simulate';
import { BattleIntro, IncidentCard, StanceChips, incidentCard } from '../src/v04/ui/BattleControls';
import { StaffPicker } from '../src/v04/ui/ManageDrawer';
import { BattleView } from '../src/v04/ui/BattleView';

/**
 * v0.10 battle controls (docs/40_BATTLE_CONTROLS.md): battle stances per post, Workplace Incidents every 5 battle turns
 * (telegraphed one turn ahead) and the Red Tape complaint at the battle intro.
 */
const NO_MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 25 };
const stats = (over: Partial<Combatant['stats']> = {}): Combatant['stats'] => ({ hp: 400, atk: 20, def: 20, mag: 0, res: 20, spd: 100, crit: 0, critdmg: 0, dodge: 0, ...over });
const crewUnit = (id: string, slot: number, over: Partial<Combatant> = {}): Combatant => ({ id, side: 'crew', name: id, kind: 'goblin_grunt', slot, role: 'bruiser', attack: 'physical', special: 'none', stats: stats(), hp: 400, ...over });
const hero = (id: string, slot: number, over: Partial<Combatant> = {}): Combatant => ({ id, side: 'enemy', name: id, kind: 'knight', slot, role: 'bruiser', attack: 'physical', special: 'none', stats: stats(), hp: 400, ...over });
const fight = (mods: Partial<BattleMods> = {}, crew = [crewUnit('boss', 0), crewUnit('guard', 1)], enemies = [hero('h1', 0), hero('h2', 1)], seed = 'v10') =>
  simulateBattle({ crew, enemies, seed, mods: { ...NO_MODS, ...mods } });

/** A company that has cleared Dungeons 1–3 (stances, incidents and Red Tape open); raids replay Dungeon 1. */
function opened(seed: string, cleared = 3): CompanyState {
  const c = newCompany(seed);
  const { firstSession: _f, ...d1 } = c.dungeons[0]!;
  const rest = Array.from({ length: cleared - 1 }, (_, i) => ({ ...newDungeon(c.seed, i + 2, 0), cleared: true }));
  return { ...c, dungeons: [{ ...d1, cleared: true }, ...rest] };
}
/** Roll until the raid waits on a battle (taking the first option everywhere), or null if the raid ended first. */
function toBattle(c: CompanyState, kind?: 'room' | 'boss'): CompanyState | null {
  for (let g = 0; g < 400 && c.raid; g++) {
    const r = c.raid;
    if (r.stage === 'battle') { if (!kind || r.context?.kind === kind) return c; c = resolveRaidBattle(c); }
    else if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
  }
  return null;
}
function bossBattle(seed: string): CompanyState {
  for (let i = 0; i < 30; i++) { const c = toBattle(startRaid(opened(`${seed}-${i}`), 1), 'boss'); if (c) return c; }
  throw new Error('no boss battle');
}
/** A long, even fight (tanky units, light hits) on the first seed whose first incident is `id`. */
function withFirstIncident(id: IncidentId, crew = [crewUnit('boss', 0, { stats: stats({ atk: 60 }) }), crewUnit('guard', 1)], enemies = [hero('h1', 0, { stats: stats({ atk: 50 }) }), hero('h2', 1)]) {
  for (let i = 0; i < 400; i++) {
    const seed = `inc-${i}`;
    if (drawIncident(createRng(seed, INCIDENT_STREAM)) !== id) continue;
    return fight({ incidents: true }, crew, enemies, seed);
  }
  throw new Error(`no seed for ${id}`);
}

describe('v0.10 stances: the table and the posts', () => {
  it('offers five stances; Protect only at boss posts', () => {
    expect(STANCE_IDS).toEqual(['balanced', 'hold', 'allout', 'protect', 'focus_healer']);
    // v1.0 readiness #10 (docs/44 §6.6): re-ruled with the per-slot stance table (All-out was best in 12 of 16 slots).
    expect(STANCES.hold).toMatchObject({ atkPct: -5, defPct: 35 });
    expect(STANCES.allout).toMatchObject({ atkPct: 15, defPct: -35 });
    expect(stanceOptions({ kind: 'boss', gate: 'final' })).toEqual([...STANCE_IDS]);
    expect(stanceOptions({ kind: 'room', tile: 3 })).toEqual(['balanced', 'hold', 'allout', 'focus_healer']);
    for (const id of STANCE_IDS) expect(STANCE_TEXT[id].name.length).toBeGreaterThan(0);
    // The copy states the tuned numbers.
    for (const id of STANCE_IDS) {
      const { atkPct, defPct } = STANCES[id];
      if (atkPct) expect(STANCE_TEXT[id].line).toContain(`ATK ${atkPct > 0 ? '+' : '−'}${Math.abs(atkPct)}%`);
      if (defPct) expect(STANCE_TEXT[id].line).toContain(`DEF ${defPct > 0 ? '+' : '−'}${Math.abs(defPct)}%`);
    }
  });
  it('a post is Balanced until set; Balanced is stored as absent', () => {
    let c = opened('st-set');
    const post: Post = { kind: 'boss', gate: 'mid' };
    expect(stanceAt(c.dungeons[0]!, post)).toBe('balanced');
    c = setStance(c, 1, post, 'hold');
    expect(c.dungeons[0]!.stances).toEqual({ [postKey(post)]: 'hold' });
    expect(stanceAt(c.dungeons[0]!, post)).toBe('hold');
    c = setStance(c, 1, post, 'balanced');
    expect('stances' in c.dungeons[0]!).toBe(false);
    expect(() => setStance(c, 1, { kind: 'room', tile: 1 }, 'protect')).toThrow(/not available/);
  });
  it('stances open after the Dungeon 3 clear; before that they cannot be set', () => {
    expect(featureUnlock('stances').rule).toEqual({ kind: 'cleared', dungeon: 3 });
    expect(stancesOpen(opened('st-2', 2))).toBe(false);
    expect(stancesOpen(opened('st-3', 3))).toBe(true);
    expect(() => setStance(opened('st-2b', 2), 1, { kind: 'boss', gate: 'final' }, 'hold')).toThrow(/Dungeon 3/);
  });
  it('a save with any stance set keeps stances open (grandfathered)', () => {
    const c = opened('st-gf', 2);
    const d1 = { ...c.dungeons[0]!, stances: { 'boss:final': 'allout' as StanceId } };
    expect(isEarned({ ...c, dungeons: [d1, ...c.dungeons.slice(1)] }, 'stances')).toBe(true);
  });
});

describe('v0.10 stances in a fight', () => {
  const firstHit = (mods: Partial<BattleMods>, from: 'crew' | 'enemy') => {
    const big = (id: string, slot: number, side: 'crew' | 'enemy') => (side === 'crew' ? crewUnit : hero)(id, slot, { stats: stats({ hp: 5000, atk: 300, def: 100, res: 100 }), hp: 5000 });
    const b = fight(mods, [big('boss', 0, 'crew')], [big('h1', 0, 'enemy')]);
    const side = new Map(b.units.map(u => [u.id, u.side]));
    return b.events.find(e => e.kind === 'damage' && side.get(e.actor!) === from)!.amount!;
  };
  it('All-out hits harder and takes more; Hold hits softer and takes less', () => {
    const base = { dealt: firstHit({}, 'crew'), taken: firstHit({}, 'enemy') };
    expect(firstHit({ stance: 'allout' }, 'crew')).toBeGreaterThan(base.dealt);
    expect(firstHit({ stance: 'allout' }, 'enemy')).toBeGreaterThan(base.taken);
    expect(firstHit({ stance: 'hold' }, 'crew')).toBeLessThan(base.dealt);
    expect(firstHit({ stance: 'hold' }, 'enemy')).toBeLessThan(base.taken);
    expect(fight({ stance: 'hold' }).stance).toBe('hold');
    expect('stance' in fight({})).toBe(false);
  });
  it('Protect: the healthiest other crew member takes half of each hit aimed at the boss', () => {
    const b = fight({ stance: 'protect' }, [crewUnit('boss', 0, { boss: true }), crewUnit('guard', 1)], [hero('h1', 0)]);
    const at = b.events.findIndex(e => e.kind === 'damage' && e.actor === 'h1');
    const guarded = b.events[at]!, onBoss = b.events[at + 1]!;
    expect(guarded).toMatchObject({ target: 'guard', special: 'protect' });
    expect(guarded.text).toMatch(/steps in/);
    expect(onBoss).toMatchObject({ target: 'boss', actor: 'h1' });
    expect(Math.abs(guarded.amount! - onBoss.amount!)).toBeLessThanOrEqual(1);
  });
  it('Focus healer: the crew goes for the cleric, past a taunting knight', () => {
    const party = [hero('knight', 0, { taunt: true }), hero('cleric', 1, { kind: 'cleric', special: 'heal_ally' })];
    const target = (stance?: StanceId) => { const b = fight({ ...(stance ? { stance } : {}) }, undefined, party); return b.events.find(e => e.kind === 'action' && e.actor === 'boss')!.target; };
    expect(target()).toBe('knight');
    expect(target('focus_healer')).toBe('cleric');
  });
});

describe('v0.10 Workplace Incidents', () => {
  it('a table of ten, weighted, helping either side', () => {
    expect(INCIDENT_IDS.length).toBe(10);
    const by = (side: string) => INCIDENT_IDS.filter(id => INCIDENTS[id].side === side).reduce((t, id) => t + INCIDENTS[id].weight, 0);
    expect(by('crew')).toBeGreaterThan(0);
    expect(by('heroes')).toBeGreaterThan(0);
    for (const id of INCIDENT_IDS) expect(INCIDENT_TEXT[id].warn).toMatch(/next turn/i);
  });
  it('every 5 turns, telegraphed one turn ahead; none without the flag', () => {
    const b = withFirstIncident('power_cut');
    const incidents = b.events.filter(e => e.kind === 'incident');
    const actionsBefore = (i: number) => b.events.slice(0, i).filter(e => e.kind === 'action').length + b.events.slice(0, i).filter(e => e.kind === 'status' && ['stunned', 'frozen'].includes(e.special ?? '')).length;
    expect(incidents[0]).toMatchObject({ phase: 'warn', incident: 'power_cut' });
    expect(incidents[1]).toMatchObject({ phase: 'fire', incident: 'power_cut' });
    expect(actionsBefore(b.events.indexOf(incidents[0]!))).toBe(INCIDENT_EVERY - 1);
    expect(actionsBefore(b.events.indexOf(incidents[1]!))).toBe(INCIDENT_EVERY);
    expect(b.incidents?.[0]).toEqual({ at: INCIDENT_EVERY, id: 'power_cut' });
    const off = fight({}, undefined, undefined, b.events.length ? 'inc-off' : '');
    expect(off.events.some(e => e.kind === 'incident')).toBe(false);
    expect('incidents' in off).toBe(false);
  });
  it('deterministic, and the incident sequence never depends on the stance', () => {
    const run = (stance?: StanceId) => fight({ incidents: true, ...(stance ? { stance } : {}) }, [crewUnit('boss', 0), crewUnit('guard', 1)], [hero('h1', 0), hero('h2', 1)], 'inc-seq');
    expect(run()).toStrictEqual(run());
    const ids = (s?: StanceId) => run(s).events.filter(e => e.phase === 'warn').map(e => e.incident);
    const base = ids();
    expect(base.length).toBeGreaterThan(2);
    for (const s of ['hold', 'allout'] as const) { const other = ids(s), n = Math.min(other.length, base.length); expect(other.slice(0, n)).toEqual(base.slice(0, n)); }
  });
  it('Coffee break heals the crew 10%; Team-building heals the heroes 10%', () => {
    const heals = (id: IncidentId) => { const b = withFirstIncident(id); const at = b.events.findIndex(e => e.phase === 'fire'); return b.events.slice(at + 1).filter(e => e.kind === 'heal' && e.special === id); };
    const side = (id: IncidentId) => new Set(heals(id).map(e => e.target!.startsWith('h') ? 'heroes' : 'crew'));
    expect(heals('coffee_break').length).toBeGreaterThan(0);
    expect([...side('coffee_break')]).toEqual(['crew']);
    expect([...side('team_building')]).toEqual(['heroes']);
    for (const e of heals('coffee_break')) expect(e.amount).toBeLessThanOrEqual(40);
  });
  it('Audit stuns the strongest hero; Performance review stuns your strongest monster', () => {
    const stunned = (id: IncidentId) => { const b = withFirstIncident(id); const at = b.events.findIndex(e => e.phase === 'fire'); return b.events[at + 1]; };
    expect(stunned('audit')).toMatchObject({ kind: 'status', target: 'h1', special: 'stun' });
    expect(stunned('performance_review')).toMatchObject({ kind: 'status', target: 'boss', special: 'stun' });
  });
  it('Fire drill: everyone sits out their next turn, which costs the battle no action; Walkout resets the crew\'s turn meters', () => {
    const sitOut = (id: IncidentId) => {
      const b = withFirstIncident(id); const at = b.events.findIndex(e => e.phase === 'fire');
      const end = b.events.findIndex((e, i) => i > at && e.phase === 'fire');
      return new Set(b.events.slice(at, end < 0 ? undefined : end).filter(e => e.special === 'drill').map(e => e.target));
    };
    expect(sitOut('fire_drill')).toEqual(new Set(['boss', 'guard', 'h1', 'h2']));
    const drill = withFirstIncident('fire_drill');
    expect(drill.incidents?.[0]?.at).toBe(INCIDENT_EVERY); // the sat-out turns did not move the count
    expect(sitOut('walkout')).toEqual(new Set());
    const quick = [hero('h1', 0, { stats: stats({ atk: 50, spd: 120 }) }), hero('h2', 1, { stats: stats({ spd: 120 }) })];
    const walk = withFirstIncident('walkout', undefined, quick);
    const at = walk.events.findIndex(e => e.phase === 'fire');
    expect(walk.events.slice(at).find(e => e.kind === 'action')!.actor).toMatch(/^h/);
  });
  it('at most three incidents in one battle', () => {
    const long = fight({ incidents: true }, [crewUnit('boss', 0, { stats: stats({ atk: 5 }) })], [hero('h1', 0, { stats: stats({ atk: 5 }) })], 'inc-long');
    expect(long.actions).toBeGreaterThan(INCIDENT_EVERY * 5);
    expect(long.incidents!.length).toBe(INCIDENT_MAX);
    expect(long.events.filter(e => e.phase === 'warn').length).toBe(INCIDENT_MAX);
  });
  it('Power cut: no crits for two turns each', () => {
    const critty = [crewUnit('boss', 0, { stats: stats({ crit: 100, atk: 30 }) }), crewUnit('guard', 1, { stats: stats({ crit: 100 }) })];
    const b = withFirstIncident('power_cut', critty, [hero('h1', 0, { stats: stats({ crit: 100 }) }), hero('h2', 1, { stats: stats({ crit: 100 }) })]);
    const at = b.events.findIndex(e => e.phase === 'fire');
    const after = b.events.slice(at, at + 12).filter(e => e.kind === 'damage');
    expect(after.length).toBeGreaterThan(3);
    expect(after.slice(0, 4).every(e => !e.crit)).toBe(true);
    expect(b.events.slice(0, at).filter(e => e.kind === 'damage').every(e => e.crit)).toBe(true);
  });
  it('raids carry incidents from Dungeon 2 (after the Dungeon 1 clear), decided at the start', () => {
    expect(featureUnlock('incidents').rule).toEqual({ kind: 'cleared', dungeon: 1 });
    const fresh = newCompany('inc-fresh');
    expect(incidentsOpen(fresh)).toBe(false);
    expect('incidents' in startRaid({ ...fresh, dungeons: [{ ...fresh.dungeons[0]!, rooms: fresh.dungeons[0]!.rooms }] }, 1).raid!).toBe(false);
    expect(startRaid(opened('inc-d2', 1), 1).raid!.incidents).toBe(true);
    // A running raid with incidents keeps the department open (grandfathered).
    expect(isEarned({ ...fresh, raid: startRaid(opened('inc-gf', 1), 1).raid }, 'incidents')).toBe(true);
  });
  it('a raid battle replays identically after a reload (no re-rolling incidents)', () => {
    const c = bossBattle('inc-reload');
    expect(c.raid!.battle!.events.some(e => e.kind === 'incident') || c.raid!.battle!.actions < INCIDENT_EVERY).toBe(true);
    const back = decodeSave(encodeSave(c));
    expect(back.raid!.battle).toEqual(c.raid!.battle); // JSON drops `undefined` keys; every value is the same
  });
});

describe('v0.10 battle intro: stance picker and Red Tape complaint', () => {
  it('the intro offers the post\'s stances until the fight starts playing, then locks', () => {
    let c = bossBattle('intro');
    expect(battleStanceOptions(c)).toEqual([...STANCE_IDS]);
    const before = c.raid!.battle!;
    c = chooseBattleStance(c, 'hold');
    expect(battleStance(c)).toBe('hold');
    expect(c.raid!.battle).not.toStrictEqual(before);
    const gate = c.raid!.context!.kind === 'boss' ? c.raid!.context!.gate : 'final';
    expect(c.dungeons[0]!.stances).toEqual({ [`boss:${gate}`]: 'hold' }); // saved on the post
    // Back to Balanced re-runs the original fight exactly.
    expect(chooseBattleStance(c, 'balanced').raid!.battle).toStrictEqual(before);
    expect(chooseBattleStance(c, 'hold')).toBe(c); // choosing the current stance is a no-op
    c = lockBattleStance(c);
    expect(c.raid!.stanceLocked).toBe(true);
    expect(battleStanceOptions(c)).toEqual([]);
    expect(() => chooseBattleStance(c, 'allout')).toThrow(/before the fight/);
    // A reload keeps the lock (watch, reload, change stance is closed).
    expect(battleStanceOptions(decodeSave(encodeSave(c)))).toEqual([]);
    // Resolving the battle clears the lock for the next one.
    expect('stanceLocked' in resolveRaidBattle(survive(c)).raid!).toBe(false);
  });
  it('no picker before stances open; a room fight never offers Protect', () => {
    expect(battleStanceOptions(bossBattleAt(2))).toEqual([]);
    const c = bossBattle('room');
    expect(battleStanceOptions({ ...c, raid: { ...c.raid!, context: { kind: 'room', tile: 1 } } })).toEqual(['balanced', 'hold', 'allout', 'focus_healer']);
  });
  it('Red Tape complaint: one token stuns the strongest hero for the first turn, once per battle', () => {
    let c = bossBattle('tape');
    expect(c.raid!.redTape).toBe(1);
    const target = redTapeStunTarget(c)!;
    expect(target).toBeTruthy();
    c = serveRedTapeComplaint(c);
    expect(c.raid!.redTape).toBe(1 - RED_TAPE_STUN.cost);
    expect(c.raid!.tapeStun).toBe(target);
    const stun = c.raid!.battle!.events.find(e => e.special === 'stun' && e.target === target);
    expect(stun?.text).toMatch(/Red Tape/);
    expect(c.raid!.battle!.events.some(e => e.special === 'stunned' && e.target === target)).toBe(true);
    expect(redTapeStunTarget(c)).toBeNull();
    expect(() => serveRedTapeComplaint(c)).toThrow();
    // The complaint survives a stance change at the intro, and clears with the battle.
    expect(chooseBattleStance(c, 'allout').raid!.tapeStun).toBe(target);
    expect('tapeStun' in resolveRaidBattle(survive(c)).raid!).toBe(false);
  });
  it('no complaint without a token, or once the fight is playing', () => {
    const c = bossBattle('tape-none');
    expect(redTapeStunTarget({ ...c, raid: { ...c.raid!, redTape: 0 } })).toBeNull();
    expect(redTapeStunTarget(lockBattleStance(c))).toBeNull();
  });
  it('the autopilot player never sets a stance or spends a complaint', () => {
    const c = opened('auto');
    const after = playRaid(c, 1).company;
    expect(after.dungeons.every(d => !d.stances)).toBe(true);
    expect(after.lastOutcome).toBeTruthy();
  });
});
/** The same fight, but every hero walks out of it alive (so resolving it does not end the raid). */
function survive(c: CompanyState): CompanyState {
  const b = c.raid!.battle!;
  const finalHp = { ...b.finalHp, ...Object.fromEntries(c.raid!.heroes.map(h => [h.id, Math.max(1, h.hp)])) };
  return { ...c, raid: { ...c.raid!, context: { kind: 'boss', gate: 'mini' }, battle: { ...b, finalHp } } };
}
function bossBattleAt(cleared: number): CompanyState {
  for (let i = 0; i < 30; i++) { const c = toBattle(startRaid(opened(`early-${i}`, cleared), 1), 'boss'); if (c) return c; }
  throw new Error('no boss battle');
}

describe('v0.10 saves', () => {
  it('repairs stances: known ids on real post keys, Protect at boss posts only, Balanced dropped', () => {
    expect(repairStances({ 'boss:final': 'protect', 'room:4': 'hold', 'room:5': 'protect', 'boss:mid': 'balanced', 'room:x': 'hold', 'boss:final2': 'hold', 'room:6': 'sleep' }))
      .toEqual({ 'boss:final': 'protect', 'room:4': 'hold' });
    expect(repairStances({ 'boss:mid': 'balanced' })).toBeUndefined();
    expect(repairStances('junk')).toBeUndefined();
    const c = opened('save');
    const junk = { ...c, dungeons: [{ ...c.dungeons[0]!, stances: { 'room:5': 'protect', 'boss:mini': 'allout' } as never }, ...c.dungeons.slice(1)] };
    expect(decodeSave(encodeSave(junk)).dungeons[0]!.stances).toEqual({ 'boss:mini': 'allout' });
  });
  it('raid flags repair to true-or-absent; a complaint needs a battle and a hero of this party', () => {
    const c = bossBattle('save-raid');
    const raid = { ...c.raid!, incidents: 'yes', stanceLocked: true, tapeStun: 'nobody' } as never;
    const back = decodeSave(encodeSave({ ...c, raid }));
    expect('incidents' in back.raid!).toBe(false);
    expect(back.raid!.stanceLocked).toBe(true);
    expect('tapeStun' in back.raid!).toBe(false);
  });
  it('golden saves round-trip unchanged, with no stance or incident fields added', () => {
    const dir = 'tests/fixtures/saves';
    for (const file of readdirSync(dir).filter((f: string) => f.endsWith('.json'))) {
      const company = decodeSave(readFileSync(`${dir}/${file}`, 'utf8'));
      expect(decodeSave(encodeSave(company)), file).toStrictEqual(company);
      expect(company.dungeons.some(d => 'stances' in d), file).toBe(false);
    }
  });
});

describe('v0.10 rollout', () => {
  it('incidents open with Dungeon 2, stances after Dungeon 3, each with a memo line', () => {
    const ids = FEATURE_UNLOCKS.map(f => f.id);
    expect(ids.indexOf('incidents')).toBe(ids.indexOf('forge') + 1);
    expect(ids.indexOf('red_tape')).toBe(ids.indexOf('incidents') + 1);
    expect(ids.indexOf('stances')).toBeGreaterThan(ids.indexOf('temp_agency'));
    for (const id of ['incidents', 'stances'] as const) expect(featureUnlock(id).line.length).toBeGreaterThan(20);
    expect(isUnlocked(opened('ro', 3), 'stances')).toBe(true);
    expect(isUnlocked(opened('ro2', 1), 'incidents')).toBe(true);
    expect(isUnlocked(opened('ro3', 1), 'stances')).toBe(false);
  });
});

describe('v0.10 UI', () => {
  const css = readFileSync('src/v04/ui/v10-battle.css', 'utf8');
  it('stance chips: a radio group of 44 px chips, the chosen one pressed', () => {
    const html = renderToStaticMarkup(<StanceChips options={[...STANCE_IDS]} value="hold" onChoose={() => {}} />);
    expect(html).toContain('role="radiogroup"');
    expect(html.match(/role="radio"/g)?.length).toBe(5);
    expect(html).toMatch(/aria-checked="true"[^>]*>[^<]*Hold/);
    expect(css).toMatch(/--v10-chip-size:\s*44px/);
    expect(css).toMatch(/\.v10-stance-chip\s*\{[^}]*min-height:\s*var\(--v10-chip-size\)/);
  });
  it('StaffPicker shows the post\'s stance once stances are open, and not before', () => {
    const open = renderToStaticMarkup(<StaffPicker company={setStance(opened('ui'), 1, { kind: 'boss', gate: 'final' }, 'allout')} act={() => {}} n={1} post={{ kind: 'boss', gate: 'final' }} onDone={() => {}} />);
    expect(open).toContain('v10-stance-row');
    expect(open).toMatch(/aria-checked="true"[^>]*>[^<]*All-out/);
    expect(open).toContain(STANCE_TEXT.allout.line);
    const closed = renderToStaticMarkup(<StaffPicker company={opened('ui2', 2)} act={() => {}} n={1} post={{ kind: 'boss', gate: 'final' }} onDone={() => {}} />);
    expect(closed).not.toContain('v10-stance-row');
  });
  it('the battle intro: compact picker, Red Tape complaint and Fight', () => {
    const c = bossBattle('ui-intro');
    const html = renderToStaticMarkup(<BattleIntro company={c} act={() => {}} manual onFight={() => {}} />);
    expect(html).toContain('v10-battle-intro');
    expect(html.match(/role="radio"/g)?.length).toBe(5);
    expect(html).toMatch(/Red Tape/);
    expect(html).toMatch(/Fight/);
    // Autopilot (not manual): no complaint button.
    expect(renderToStaticMarkup(<BattleIntro company={c} act={() => {}} manual={false} onFight={() => {}} />)).not.toMatch(/complaint/i);
  });
  it('incident cards: the v0.8 event-card look, toned by who it helps', () => {
    const b = withFirstIncident('audit');
    const warn = b.events.find(e => e.phase === 'warn')!, fire = b.events.find(e => e.phase === 'fire')!;
    expect(incidentCard(warn)).toMatchObject({ tone: 'info', stamp: 'Next turn', headline: 'Audit' });
    expect(incidentCard(fire)).toMatchObject({ tone: 'good', headline: 'Audit!' });
    expect(incidentCard(withFirstIncident("team_building").events.find(e => e.phase === "fire")!)!.tone).toBe("bad");
    const html = renderToStaticMarkup(<IncidentCard event={fire} ms={1200} />);
    expect(html).toContain('event-card event-card--good');
    expect(html).toContain(INCIDENT_TEXT.audit.why);
  });
  it('BattleView renders a paused battle without crashing', () => {
    const html = renderToStaticMarkup(<BattleView battle={withFirstIncident('audit')} speed={1} onDone={() => {}} paused />);
    expect(html).toContain('v4-battle');
  });
  it('no emoji in the new copy', () => {
    const copy = JSON.stringify([STANCE_TEXT, INCIDENT_TEXT, featureUnlock('stances').line, featureUnlock('incidents').line]);
    expect(copy).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
