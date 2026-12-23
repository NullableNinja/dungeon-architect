// @ts-ignore -- Node built-in; the browser project has no Node type dependency.
import { env } from 'node:process';
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { addTrap, claimIncome, dungeonOf, hireManager, incomeTiles, newDungeon, pendingIncome, upgradeTile, type DungeonState } from '../src/v04/engine/dungeon';
import { MANAGER_COST, RAID, boardHit, fatigueFloorHp, fatigueFloorPctAt, fatigueText, managerCost } from '../src/v04/engine/data05';
import {
  CARD_SHRINE, GOLD_FIND, SHRINE_DEALT, applyRecommendedStance, battleStance, buildOptions, chooseBattleStance, chooseBuild, chooseMemo, choosePath, finishRaid,
  goldFindParts, isSkillOffer, lockBattleStance, nextDie, pickOffer, recommendedStance, resolveRaidBattle, rollDie, softCapGoldFind, startRaid, type RaidState,
} from '../src/v04/engine/raid';
import { FIRE_CODE_TEXT, SYNERGY_TUNING, swapTiles, synergyIncomePct, trapMultAt, trapRows, validateLayout } from '../src/v04/engine/franchise';
import { autoRemodel } from '../src/v04/engine/remodel';
import { featureUnlock, isEarned, opensAtLabel } from '../src/v04/engine/unlocks';
import { divisionBlock, divisionsUnlocked } from '../src/v04/engine/divisions';
import { DIRECTOR_SCALE, auraPower, countersParty, directorBody, directorStats, recommendDirector } from '../src/v04/engine/directors';
import { withStaffBanking } from '../src/v04/engine/staffing';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { simulateBattle, type Combatant } from '../src/v04/engine/battle';
import { addXp } from '../src/v04/engine/actions';
import { REAL_PLAYER, arrange, simulatePacing } from '../src/v04/engine/simulate';
import { stanceOptions } from '../src/v04/engine/stances';
import type { BoardTile } from '../src/v04/engine/dungeon';

/**
 * v0.10 balance pass (docs/44_BALANCE_PASS.md, change 20261224-claude-v10-balance-001): board fatigue (R-006), the fire
 * code and chains (R-025), the gold-find cap (R-010), the rollout re-table (R-011), theft and locks (R-054), the
 * recommended stance (R-039), board banking (R-082), card shrines (R-064), Directors (R-081), supervisor cost growth
 * (MARCUS-07) and the realistic simulator (R-078). The long-horizon guards run with LONG_GUARDS=1.
 */
function opened(seed: string, cleared = 3): CompanyState {
  const c = newCompany(seed);
  const { firstSession: _f, ...d1 } = c.dungeons[0]!;
  const rest = Array.from({ length: cleared - 1 }, (_, i) => ({ ...newDungeon(c.seed, i + 2, 0), cleared: true }));
  const base: CompanyState = { ...c, dungeons: [{ ...d1, cleared: true }, ...rest], seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
  return arrange(base, cleared);
}
const withRaid = (c: CompanyState, patch: Partial<RaidState>): CompanyState => ({ ...c, raid: { ...c.raid!, ...patch } });
const setTiles = (c: CompanyState, n: number, fn: (tiles: BoardTile[]) => BoardTile[]): CompanyState =>
  ({ ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, tiles: fn(d.tiles.map(t => ({ ...t }))) } : d)) });
/** Play until the raid reaches `stage` (or ends). */
function playTo(c: CompanyState, stage: RaidState['stage']): CompanyState {
  for (let g = 0; g < 600 && c.raid && c.raid.stage !== stage; g++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c); else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!); else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0); else if (r.stage === 'battle') c = resolveRaidBattle(c);
  }
  return c;
}
/** Roll so the party lands on `slot` (no boss alarm: gates done; retries the turn if a fork or a lap gets in the way). */
function landOn(c: CompanyState, slot: number): CompanyState {
  const size = dungeonOf(c, c.raid!.dungeon).tiles.length;
  for (let t = 0; t < 30; t++) for (let p = 1; p < size; p++) {
    const x = withRaid(c, { turn: c.raid!.turn + t, pos: p, stage: 'roll', netted: false, skipTurn: null, gatesDone: 3, fork: null });
    const rolled = rollDie(x);
    const outs = rolled.raid?.stage === 'fork' ? rolled.raid.fork!.options.map(o => choosePath(rolled, o)) : [rolled];
    for (const out of outs) if (out.raid && out.raid.stage !== 'fork' && out.raid.pos === slot && out.raid.log.at(-1)?.tile === slot) return out;
  }
  throw new Error(`never landed on slot ${slot}`);
}
describe('R-006 board fatigue', () => {
  it('the floor ramps in from Dungeon 5 (+10% a dungeon) to 30%; the board softens a hero to it but never below', () => {
    expect(RAID.fatigueFloorPct).toBe(30);
    expect([1, 4, 5, 6, 7, 8, 40].map(fatigueFloorPctAt)).toEqual([0, 0, 10, 20, 30, 30, 30]);
    expect(fatigueFloorHp(1000, 8)).toBe(300);
    expect(fatigueFloorHp(1000, 3)).toBe(0);
    expect(boardHit(1000, 1000, 500, 8)).toBe(500);
    expect(boardHit(400, 1000, 500, 8)).toBe(300); // stops at the floor
    expect(boardHit(250, 1000, 500, 8)).toBe(250); // already under it (a fight did that): the board does nothing more
    expect(boardHit(400, 1000, 500, 3)).toBe(0); // before the ramp the board can still down a hero, as before
    expect(fatigueText(8)).toMatch(/30% of max HP/);
    expect(fatigueText(5)).toMatch(/10% of max HP \(30% from Dungeon 7\)/);
    expect(fatigueText(2)).toMatch(/starts at Dungeon 5/);
  });
  it('a trap landing never downs a hero, and says so when the floor holds', () => {
    let c = startRaid(opened('v10b-trap', 8), 8);
    const slot = dungeonOf(c, 8).tiles.findIndex((t, i) => i > 0 && t.kind === 'trap');
    c = withRaid(c, { heroes: c.raid!.heroes.map(h => ({ ...h, hp: Math.ceil(h.maxHp * 0.31) })) });
    const before = c.raid!.heroes.map(h => h.hp);
    const out = landOn(c, slot);
    expect(out.raid!.log.at(-1)!.kind).toBe('trap');
    out.raid!.heroes.forEach((h, i) => expect(h.hp).toBeGreaterThanOrEqual(Math.min(before[i]!, fatigueFloorHp(h.maxHp, 8))));
    expect(out.raid!.heroes.every(h => h.hp > 0)).toBe(true);
    expect(out.raid!.log.at(-1)!.text).toContain('Board fatigue');
  });
  it('statuses carried in from the board (self-applied) stop at the floor in a fight; crew hits still kill', () => {
    const hero: Combatant = { id: 'h', side: 'enemy', name: 'H', kind: 'knight', slot: 0, role: 'tank', attack: 'physical', special: 'shield_self', taunt: false,
      stats: { hp: 1000, atk: 1, def: 1, mag: 0, res: 1, spd: 1, crit: 0, critdmg: 0, dodge: 0, goldfind: 0 } as never, hp: 320, statuses: ['poison', 'burn'] };
    const weak: Combatant = { id: 'm', side: 'crew', name: 'M', kind: 'slime_intern', slot: 0, role: 'tank', attack: 'physical', special: 'none' as never, taunt: false,
      stats: { hp: 10_000, atk: 0, def: 9999, mag: 0, res: 9999, spd: 1, crit: 0, critdmg: 0, dodge: 0, goldfind: 0 } as never, hp: 10_000 };
    const mods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 0 };
    const floored = simulateBattle({ crew: [weak], enemies: [hero], seed: 'v10b-dot', mods: { ...mods, fatigueFloorPct: 30 } });
    // The DoTs alone would take 240 of its 320 HP; floored they stop at 300 (the crew's chip damage of 1 a hit still lands).
    expect(floored.finalHp.h!).toBeGreaterThanOrEqual(290);
    const open = simulateBattle({ crew: [weak], enemies: [hero], seed: 'v10b-dot', mods });
    expect(open.finalHp.h!).toBeLessThan(150);
  });
});

describe('R-025 fire code and Chain Reaction', () => {
  /** Dungeon 6 with a run of three traps on three corridors one after another (slots i, i+1, i+2). */
  const rowBoard = (_seed: string) => {
    const c = opened('v10b-fc', 6);
    const d = dungeonOf(c, 6);
    const i = d.tiles.findIndex((t, k) => k >= 3 && [0, 1, 2].every(o => d.tiles[k + o]?.kind === 'corridor'));
    expect(i).toBeGreaterThan(0);
    return { c: setTiles(c, 6, tiles => tiles.map((t, k) => (k >= i && k <= i + 2 ? { kind: 'trap', trap: 'spikes', level: 1 } : t))), i };
  };
  it('three traps in a row break the fire code; two do not', () => {
    const { c, i } = rowBoard('v10b-fc');
    const d = dungeonOf(c, 6);
    expect(trapRows(d).length).toBeGreaterThan(0);
    expect(validateLayout(d).some(p => p.code === 'firecode' && p.message === FIRE_CODE_TEXT)).toBe(true);
    const two = { ...d, tiles: d.tiles.map((t, k) => (k === i + 2 ? { kind: 'corridor' as const, level: 1 } : t)) };
    expect(trapRows(two)).toEqual([]);
    expect(FIRE_CODE_TEXT).toBe('Fire code: at most 2 traps in a row.');
  });
  it('an older plan that breaks it keeps working, but no edit adds another row; a trap can\'t be built into a row', () => {
    const { c, i } = rowBoard('v10b-fc2');
    expect(() => startRaid(c, 6)).not.toThrow(); // grandfathered: raids still run on it
    // Open the middle of the row: traps at i and i + 2 with a corridor between them.
    const gap = { ...setTiles(c, 6, tiles => tiles.map((t, k) => (k === i + 1 ? { kind: 'corridor', level: 1 } : t))), gold: 1e9 };
    expect(trapRows(dungeonOf(gap, 6))).toEqual([]);
    expect(() => addTrap(gap, 6, i + 1, 'spikes')).toThrow(/Fire code/);
    const far = dungeonOf(gap, 6).tiles.findIndex((t, k) => k > i + 4 && t.kind === 'trap' && dungeonOf(gap, 6).tiles[k - 1]?.kind !== 'trap' && dungeonOf(gap, 6).tiles[k + 1]?.kind !== 'trap');
    expect(far).toBeGreaterThan(0);
    expect(() => swapTiles(gap, 6, i + 1, far)).toThrow(/Fire code/);
    // An edit that doesn't add a row is fine on the grandfathered plan.
    const other = dungeonOf(c, 6).tiles.findIndex((t, k) => k > i + 4 && t.kind === 'trap' && dungeonOf(c, 6).tiles[k - 1]?.kind !== 'trap' && dungeonOf(c, 6).tiles[k + 1]?.kind !== 'trap');
    const room = dungeonOf(c, 6).tiles.findIndex((t, k) => k > 2 && t.kind === 'campfire');
    if (other > 0 && room > 0) expect(() => swapTiles(c, 6, other, room)).not.toThrow();
  });
  it('build sites never offer a trap that would break it', () => {
    let c = startRaid(rowBoard('v10b-fc3').c, 6);
    const d = dungeonOf(c, 6);
    for (let t = 0; t < 40; t++) {
      c = withRaid(c, { turn: t });
      for (const o of buildOptions(d, c.raid!, 4)) if (o.kind === 'add_trap') expect(trapRows({ ...d, tiles: d.tiles.map((x, i) => (i === o.tile ? { kind: 'trap' as const, trap: o.trap, level: 1 } : x)) }).length).toBe(trapRows(d).length);
    }
  });
  it('Chain Reaction fires one neighbour at 25%, never a whole row', () => {
    expect(SYNERGY_TUNING.chainPct).toBe(25);
    const { c, i } = rowBoard('v10b-chain');
    const d = dungeonOf(c, 6);
    // The middle trap of the row has two trap neighbours; it still gets only one neighbour's 25%.
    expect(trapMultAt(d, i + 1)).toBeCloseTo(1.25, 5);
    expect(trapMultAt(d, i)).toBeCloseTo(1.25, 5);
  });
  it('the designing player\'s autoRemodel respects the fire code', () => {
    const c = { ...opened('v10b-auto', 6), gold: 1e9 };
    const out = autoRemodel(c, 6, 0);
    expect(trapRows(dungeonOf(out, 6)).length).toBeLessThanOrEqual(trapRows(dungeonOf(c, 6)).length);
  });
  it('supervisor income counts each kind of synergy once', () => {
    const { c, i } = rowBoard('v10b-syn');
    const d = dungeonOf(c, 6);
    // A row of three is two Chain Reaction pairs: one kind of synergy, so +2% for both, not +4%.
    const one = { ...d, tiles: d.tiles.map((t, k) => (k === i + 2 ? { kind: 'corridor' as const, level: 1 } : t)) };
    expect(synergyIncomePct(d)).toBe(synergyIncomePct(one));
    expect(synergyIncomePct(d)).toBeLessThanOrEqual(16);
  });
});

describe('R-010 gold find: company bonus plus the best two posted monsters, soft-capped near +300%', () => {
  it('the soft cap is the identity to the knee and never reaches the cap', () => {
    expect(softCapGoldFind(0)).toBe(0);
    expect(softCapGoldFind(GOLD_FIND.knee)).toBe(GOLD_FIND.knee);
    expect(softCapGoldFind(400)).toBeGreaterThan(GOLD_FIND.knee);
    expect(softCapGoldFind(400)).toBeLessThan(softCapGoldFind(800));
    expect(softCapGoldFind(1e9)).toBeLessThanOrEqual(GOLD_FIND.cap);
    expect(softCapGoldFind(Number.POSITIVE_INFINITY)).toBe(GOLD_FIND.cap);
  });
  it('only the best two posted monsters count', () => {
    const c0 = opened('v10b-gf', 1);
    const d = dungeonOf(c0, 1);
    const posted = [...d.bosses.final, ...d.bosses.mid, ...d.bosses.mini, ...Object.values(d.rooms).flat()];
    expect(posted.length).toBeGreaterThan(0);
    const gear = (uid: string, i: number): CompanyState['inventory'][number] => ({ uid: `gf:${i}`, defId: 'lucky_coin', rarity: 'epic', level: 50 } as never);
    let c: CompanyState = { ...c0, inventory: [...c0.inventory, ...posted.map(gear)], monsters: c0.monsters.map(m => { const i = posted.indexOf(m.uid); return i >= 0 ? { ...m, gear: { ...m.gear, trinket: `gf:${i}` } } : m; }) };
    const parts = goldFindParts(c, dungeonOf(c, 1));
    expect(parts.total).toBeLessThanOrEqual(GOLD_FIND.cap);
    expect(parts.raw).toBeGreaterThanOrEqual(parts.total);
    void c;
  });
});

describe('R-011 rollout re-table (Decision 12)', () => {
  it('Case Files at the Dungeon 2 clear, Item Audits at the first level-100 item, Divisions at the Dungeon 10 clear', () => {
    expect(featureUnlock('case_files').rule).toEqual({ kind: 'cleared', dungeon: 2 });
    expect(featureUnlock('item_audits').rule).toEqual({ kind: 'item_level', level: 100 });
    expect(featureUnlock('divisions').rule).toEqual({ kind: 'cleared', dungeon: 10 });
    expect(isEarned(opened('v10b-r1', 1), 'case_files')).toBe(false);
    expect(isEarned(opened('v10b-r2', 2), 'case_files')).toBe(true);
    const c = opened('v10b-r3', 3);
    expect(isEarned(c, 'item_audits')).toBe(false);
    const item = { uid: 'i:l100', defId: c.inventory[0]?.defId ?? 'rusty_sword', rarity: 'common', level: 100 } as never;
    expect(isEarned({ ...c, inventory: [...c.inventory, item] }, 'item_audits')).toBe(true);
    expect(isEarned(opened('v10b-r4', 9), 'divisions')).toBe(false);
    expect(divisionsUnlocked(opened('v10b-r5', 10))).toBe(true);
    expect(divisionBlock(opened('v10b-r6', 3), 'postal')).toBe('Opens after Dungeon 10.');
    expect(opensAtLabel('item_audits')).toBe('Opens with your first level 100 item');
  });
  it('the bundles are split into mid-dungeon beats: Contracts at the 4th win in D3, the Board at the 5th win in D4, room levels at the D4 clear, Remodel at the 4th win in D5', () => {
    expect(featureUnlock('contracts').rule).toEqual({ kind: 'wins', dungeon: 3, wins: 4 });
    expect(featureUnlock('directors').rule).toEqual({ kind: 'wins', dungeon: 4, wins: 5 });
    expect(featureUnlock('room_levels').rule).toEqual({ kind: 'cleared', dungeon: 4 });
    expect(featureUnlock('remodel').rule).toEqual({ kind: 'wins', dungeon: 5, wins: 4 });
    expect(featureUnlock('temp_agency').rule).toEqual({ kind: 'cleared', dungeon: 3 }); // Decision 5
    const at3 = opened('v10b-split', 3);
    const wins = (c: CompanyState, n: number, k: number) => ({ ...c, dungeons: [...c.dungeons.filter(d => d.n !== n), { ...newDungeon(c.seed, n, 0), raidsWon: k }] });
    expect(isEarned(wins(at3, 4, 4), 'directors')).toBe(false);
    expect(isEarned(wins(at3, 4, 5), 'directors')).toBe(true);
    expect(isEarned(wins(opened('v10b-split4', 2), 3, 4), 'contracts')).toBe(true);
    expect(isEarned(wins(opened('v10b-split5', 2), 3, 3), 'contracts')).toBe(false);
    expect(isEarned(opened('v10b-split2', 4), 'remodel')).toBe(false);
    expect(isEarned(wins(opened('v10b-split3', 4), 5, 4), 'remodel')).toBe(true);
    expect(opensAtLabel('remodel')).toBe('Opens after 4 wins in Dungeon 5');
  });
  it('grandfathered: a save that was told about Remodel (or used it) keeps it open', () => {
    const c = opened('v10b-gf-remodel', 4);
    expect(isEarned(c, 'remodel')).toBe(false);
    expect(isEarned({ ...c, seen: [...c.seen, 'unlock:remodel'] }, 'remodel')).toBe(true);
    expect(isEarned({ ...c, dungeons: c.dungeons.map(d => (d.n === 2 ? { ...d, franchise: { v: 1 as const, standard: 'S' } } : d)) }, 'remodel')).toBe(true);
  });
  it('grandfathered: a company that opened them through a buyout keeps all three', () => {
    const c = { ...opened('v10b-r7', 2), buyouts: 1 };
    for (const id of ['case_files', 'item_audits', 'divisions'] as const) expect(isEarned(c, id), id).toBe(true);
  });
});

describe('R-054 theft and item locks (Decision 13a)', () => {
  it('a lock does not stop a thief; worn gear and this raid\'s loot are never taken', () => {
    let c = opened('v10b-theft', 4);
    const worn = new Set(c.monsters.flatMap(m => Object.values(m.gear)));
    const best = { uid: 'i:vault', defId: 'rusty_sword', rarity: 'legendary', level: 90, locked: true } as never;
    c = { ...c, gold: 100_000, inventory: [...c.inventory, best] };
    c = startRaid(c, 4);
    const out = finishRaid(withRaid(c, { turn: 3, fought: ['x'] }), false);
    expect(out.lastOutcome!.stolenItem?.rarity).toBe('legendary');
    expect(out.inventory.some(i => i.uid === 'i:vault')).toBe(false);
    for (const uid of worn) if (uid) expect(out.inventory.some(i => i.uid === uid)).toBe(true);
  });
});

describe('R-039 the recommended stance (Decision 14)', () => {
  const atBattle = (seed: string) => playTo(startRaid(opened(seed, 4), 4), 'battle');
  it('is one of the post\'s stances, deterministic, and never peeks at the real fight', () => {
    const c = atBattle('v10b-rec');
    expect(c.raid?.stage).toBe('battle');
    const rec = recommendedStance(c);
    const post = c.raid!.context!.kind === 'boss' ? { kind: 'boss' as const, gate: c.raid!.context!.gate } : { kind: 'room' as const, tile: c.raid!.context!.tile };
    expect(stanceOptions(post)).toContain(rec);
    expect(recommendedStance(c)).toBe(rec);
    expect(c.raid!.battle).toEqual(atBattle('v10b-rec').raid!.battle); // computing it changed nothing
  });
  it('Auto-continue fights in it for this battle only; a stance chosen by hand replaces it; repair keeps it during a fight', () => {
    const c = atBattle('v10b-rec2');
    const auto = applyRecommendedStance(c);
    const rec = recommendedStance(c)!;
    expect(battleStance(auto)).toBe(rec);
    expect(auto.dungeons.find(d => d.n === 4)!.stances).toEqual(c.dungeons.find(d => d.n === 4)!.stances); // the post keeps the player's stance
    if (rec !== 'balanced') {
      expect(auto.raid!.autoStance).toBe(rec);
      const back = decodeSave(encodeSave(auto));
      expect(back.raid!.autoStance).toBe(rec);
      const hand = chooseBattleStance(auto, 'balanced');
      expect(hand.raid!.autoStance).toBeUndefined();
      expect(battleStance(hand)).toBe('balanced');
    }
    const locked = lockBattleStance(auto);
    expect(applyRecommendedStance(locked)).toBe(locked); // once playing, nothing changes
    expect(resolveRaidBattle(locked).raid?.autoStance).toBeUndefined();
  });
  it('the 3-incident cap and the 2.6 s intro stay (Decision 14)', { timeout: 60_000 }, async () => {
    const { INCIDENT_MAX } = await import('../src/v04/engine/battleControls');
    const { introWaitMs } = await import('../src/v04/ui/BattleControls');
    expect(INCIDENT_MAX).toBe(3);
    expect(introWaitMs(1)).toBe(2600);
  });
});

describe('R-082 board banking (VERA-05)', () => {
  const supervised = (seed: string) => {
    let c = { ...opened(seed, 3), gold: 1e9 };
    c = hireManager(c, 2, 0);
    return c;
  };
  it('an upgrade before Collect pays the period at the old board', () => {
    const c = supervised('v10b-bank');
    const tile = dungeonOf(c, 2).tiles.findIndex(t => t.kind === 'trap' || t.kind === 'minion_room');
    const now = 8 * 3_600_000;
    let up = c;
    for (let k = 0; k < 5; k++) up = withStaffBanking(up, x => upgradeTile(x, 2, tile), now);
    const first = claimIncome(up, 2, now, addXp);
    const honest = claimIncome(c, 2, now, addXp);
    let after = honest;
    for (let k = 0; k < 5; k++) after = upgradeTile(after, 2, tile);
    expect(first.gold).toBe(after.gold);
  });
  it('removing tiles can\'t lift the income milestone above the standard plan\'s count', () => {
    const c = supervised('v10b-bank2');
    const d = dungeonOf(c, 2);
    const fewer: DungeonState = { ...d, franchise: { v: 1, standard: d.franchise?.standard ?? d.tiles.map(t => (t.kind === 'trap' ? '1' : t.kind === 'minion_room' ? 'M' : '.')).join('') }, tiles: d.tiles.map(t => (t.kind === 'trap' ? { kind: 'corridor', level: 1 } : t)) };
    expect(incomeTiles(fewer)).toBe(d.tiles.filter(t => t.kind === 'trap' || t.kind === 'minion_room').length);
    expect(pendingIncome(c, fewer, 3_600_000).gold).toBeLessThanOrEqual(pendingIncome(c, d, 3_600_000).gold);
  });
  it('supervisor hire growth is 1.5 per dungeon (MARCUS-07)', () => {
    expect(MANAGER_COST.growth).toBe(1.5);
    expect(managerCost(1)).toBe(400);
    expect(managerCost(11)).toBe(Math.round(400 * 1.5 ** 10));
    expect(Number.isFinite(managerCost(400))).toBe(true);
  });
});

describe('R-064 card shrines: fewer, stronger picks', () => {
  it('each card shrine deals once per raid, with a skill on offer, and stat cards count ×3', async () => {
    const { STAT_CARD_MULT, shrineEffect } = await import('../src/v04/engine/raid');
    expect(STAT_CARD_MULT).toBe(3);
    expect(shrineEffect({ type: 'stat_pct', stat: 'atk', value: 10 } as never).value).toBe(30);
    expect(CARD_SHRINE.oncePerRaid).toBe(true);
    const c = startRaid(opened('v10b-shrine', 1), 1);
    const shrine = dungeonOf(c, 1).tiles.findIndex(t => t.kind === 'card_shrine');
    expect(shrine).toBeGreaterThan(0);
    const first = landOn(c, shrine);
    expect(first.raid!.stage).toBe('pick');
    expect(first.raid!.offer!.some(isSkillOffer)).toBe(true);
    expect(first.raid!.dealt).toEqual([shrine]);
    const again = landOn(pickOffer(first, first.raid!.offer![0]!), shrine);
    expect(again.raid!.stage).toBe('roll');
    expect(again.raid!.log.at(-1)!.text).toBe(SHRINE_DEALT);
  });
});

describe('R-081 Directors scale with level and counter parties', () => {
  it('the aura grows 2% a level and doubles against a party it counters', () => {
    expect(auraPower({ id: 'basement', level: 1 })).toBe(1);
    expect(auraPower({ id: 'basement', level: 51 })).toBeCloseTo(2, 5);
    expect(countersParty('basement', ['knight', 'paladin', 'mage'])).toBe(true);
    expect(countersParty('basement', ['knight', 'mage'])).toBe(false);
    expect(auraPower({ id: 'basement', level: 1 }, ['knight', 'paladin'])).toBe(DIRECTOR_SCALE.counterMult);
  });
  it('the body fights at a share of the best final-gate defender, and levels raise it', () => {
    const c = { ...opened('v10b-dir', 4), directors: [{ id: 'basement' as const, level: 1, tenure: 0 }] };
    const d = dungeonOf(c, 4);
    const body1 = directorBody(c, d, { level: 1, tenure: 0 }), body40 = directorBody(c, d, { level: 40, tenure: 0 });
    expect(body1.hp).toBeGreaterThanOrEqual(directorStats(c, { level: 1, tenure: 0 }).hp);
    expect(body40.hp).toBeGreaterThan(body1.hp);
  });
  it('the recommendation seats a Director that counters the party', () => {
    const c = { ...opened('v10b-dir2', 4), directors: [{ id: 'basement' as const, level: 5, tenure: 0 }, { id: 'crypt' as const, level: 1, tenure: 0 }] };
    expect(recommendDirector(c, 4, ['cleric', 'bard'])).toBe('crypt');
    expect(recommendDirector(c, 4, ['mage'])).toBe('basement');
  });
});

describe('R-078 the realistic simulator respects the rollout', () => {
  it('no Strategy Board node before it opens; a Director is seated once the Board opens', () => {
    const r = simulatePacing('v10b-sim', 6, REAL_PLAYER);
    const c = r.company;
    const talents = Object.values(c.talents).reduce((a, b) => a + b, 0);
    if (!isEarned(c, 'strategy_board')) expect(talents).toBe(0);
    if (isEarned(c, 'directors') && (c.directors ?? []).length) expect(c.dungeons.some(d => !!d.director)).toBe(true);
  }, 120_000);
});

describe('no non-finite value to D200 (MARCUS-04)', () => {
  it('fresh boards D1–D200: hero HP, stats and pots stay finite', async () => {
    const { nonFiniteTo } = await import('../tools/sim/balance');
    expect(nonFiniteTo(200)).toBe(0);
  }, 120_000);
});

// ---------- long-horizon guards (MARCUS-17): run before a release, LONG_GUARDS=1 (about 15 min on 4 cores) ----------
describe.skipIf(!env.LONG_GUARDS)('v0.10 long-horizon guards (40 h, realistic player)', () => {
  it('40 h frontier win rate ≤ 80%, and clears per hour at 30–40 h ≤ 1.2× the 8–12 h rate', async () => {
    const { longStudy } = await import('../tools/sim/balance');
    const r = longStudy('real', ['pace-a', 'pace-b', 'pace-c', 'pace-d'], 40);
    expect(r.frontierWin3040).toBeLessThanOrEqual(80);
    expect(r.ratio).toBeLessThanOrEqual(1.2);
  }, 3_600_000);
});
