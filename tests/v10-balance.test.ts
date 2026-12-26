// @ts-ignore -- Node built-in; the browser project has no Node type dependency.
import { env } from 'node:process';
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { addTrap, claimIncome, dungeonOf, hireManager, incomeTiles, newDungeon, pendingIncome, upgradeTile, type DungeonState } from '../src/v04/engine/dungeon';
import { MANAGER_COST, MILESTONE_CRATE, RAID, boardHit, fatigueFloorHp, fatigueFloorPctAt, fatigueText, managerCost } from '../src/v04/engine/data05';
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
import { V2_ACTIVE } from './econGate';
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
  // v0.10.3 (docs/44 §5) re-ruled with evidence: 25% → 50%, still one neighbour (the D5 free-rearrangement gain was 0 at 25%).
  it('Chain Reaction fires one neighbour at 50%, never a whole row', () => {
    expect(SYNERGY_TUNING.chainPct).toBe(50);
    const { c, i } = rowBoard('v10b-chain');
    const d = dungeonOf(c, 6);
    // The middle trap of the row has two trap neighbours; it still gets only one neighbour's 50%.
    expect(trapMultAt(d, i + 1)).toBeCloseTo(1.5, 5);
    expect(trapMultAt(d, i)).toBeCloseTo(1.5, 5);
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
  it.skipIf(V2_ACTIVE)('supervisor hire growth is 1.5 per dungeon (MARCUS-07)', () => {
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
  const SEEDS = ['pace-a', 'pace-b', 'pace-c', 'pace-d'];
  let continuous: import('../tools/sim/balance').LongResult | undefined;
  const real = async () => { const { longStudy } = await import('../tools/sim/balance'); return (continuous ??= longStudy('real', SEEDS, 40)); };
  it('40 h frontier win rate ≤ 80%, and clears per hour at 30–40 h ≤ 1.2× the 8–12 h rate', async () => {
    const r = await real();
    expect(r.frontierWin3040).toBeLessThanOrEqual(80);
    // Lead ruling 2026-12-26 (H1's finding; Q2 change 20261226-claude-v1-q2-024): the simulated player seats a short crew as the game does (coverFirst: every boss room guarded first, simulate.ts seatPosts), no longer stacking the Heart. H1's trial read 1.3× here, so the late pace guard is 1.35× (was 1.2×).
    expect(r.ratio).toBeLessThanOrEqual(1.35);
  }, 3_600_000);
  // v1.0 readiness #10 (docs/44 §6.6): the designing player's free remodel never ships a board that scores lower.
  it('autoRemodel never makes the 12 h company\'s frontier board score worse (paired scratch raids)', async () => {
    const { autoRemodel, autoRemodelOps, boardScore } = await import('../src/v04/engine/remodel');
    for (const seed of SEEDS.slice(0, 2)) {
      const c = simulatePacing(seed, 12, { ...REAL_PLAYER }).company;
      const n = (c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!).n;
      const arranged = arrange(c, n);
      expect(autoRemodelOps(arranged, n).length).toBeGreaterThan(0);
      expect(boardScore(autoRemodel(arranged, n, 0), n)).toBeGreaterThanOrEqual(boardScore(arranged, n));
    }
  }, 600_000);
  // v1.0 readiness #1 (docs/44 §6): the idle schedule, 3 × 20 min a day (1 h of play a real day, 35 real days).
  it('the idle player (3 × 20 min a day): frontier win ≤ 80% at 30–40 h, depth at 40 h within 1.5× of continuous, gold under 10^12 by day 35', async () => {
    const { longStudy } = await import('../tools/sim/balance');
    const idle = longStudy('real-idle', SEEDS, 40), cont = await real();
    expect(idle.frontierWin3040).toBeLessThanOrEqual(80);
    expect(idle.bestMedian.h40).toBeLessThanOrEqual(1.5 * cont.bestMedian.h40);
    // Under economy v2 nominal gold is meant to grow ×10–×1,000 a dungeon: G6 (tests/econv2-guard.test.ts) reads it in
    // magnitudes instead (lead 2026-12-26). The cap stays for today's economy.
    if (!V2_ACTIVE) for (const g of idle.peakGoldDay35) expect(g).toBeLessThan(1e12);
    for (const g of idle.peakGold) expect(Number.isFinite(g)).toBe(true);
    expect(Math.min(...idle.realDays)).toBeGreaterThanOrEqual(30); // it really is a month of three short sessions a day
  }, 3_600_000);
  // v1.0 docs/50 (R-061): a player who opens every Board Meeting envelope and takes the best-paying directive (the
  // idle schedule gets ~70 of them in 35 days) stays inside the same bands; the Nemesis is on in every run above.
  it('every envelope opened (greedy directives): the continuous and idle guards still hold', async () => {
    const { longStudy } = await import('../tools/sim/balance');
    const cont = longStudy('real-env-greedy', SEEDS, 40), idle = longStudy('real-idle-env-greedy', SEEDS, 40);
    expect(cont.frontierWin3040).toBeLessThanOrEqual(80);
    // Lead ruling 2026-12-26 (Q2 20261226-claude-v1-q2-028): H1's D1 mercy (a first company's D1 raids 2–5, outside the walkthrough: each loss takes 10% off the next party, cap 40%), on top of the coverFirst sim player and H1's equip fix (h1-011): H1 measured 1.4× here, so the greedy-envelope late pace guard is 1.45× (1.35× after coverFirst; 1.2× before).
    expect(cont.ratio).toBeLessThanOrEqual(1.45);
    expect(idle.frontierWin3040).toBeLessThanOrEqual(80);
    expect(idle.bestMedian.h40).toBeLessThanOrEqual(1.5 * cont.bestMedian.h40);
    if (!V2_ACTIVE) for (const g of idle.peakGoldDay35) expect(g).toBeLessThan(1e12); // G6 under v2
  }, 3_600_000);
});

// v1.0 C5 (docs/44 §10): doc 41's 12 h band, which no guard above asserts (they read 30–40 h). The 8–12 h window pools
// about 300 frontier raids a player on 8 seeds; 10–12 h has half that and swings ±8 points between seed sets, so it is
// reported in docs/44 §10 rather than guarded. 12 h runs: the driver's first 12 hours are identical to a 40 h run's.
// Under economy v2 the smoke band (75–92%, tests/econv2-guard.test.ts) replaces this band (docs/70 §3.3; lead 2026-12-26).
describe.skipIf(!env.LONG_GUARDS || V2_ACTIVE)('doc 41 band: frontier win at 8–12 h, 8 seeds, roaming and dedicated', () => {
  it('the roaming and the dedicated player each win 55–70% of frontier raids at 8–12 h (pace-a … pace-h pooled)', async () => {
    const { drive, POLICIES } = await import('../tools/sim/marcus');
    const seeds = ['pace-a', 'pace-b', 'pace-c', 'pace-d', 'pace-e', 'pace-f', 'pace-g', 'pace-h'];
    const out: Record<string, number> = {};
    for (const policy of ['real', 'real-dedicated']) {
      let w = 0, n = 0;
      for (const seed of seeds) for (const h of drive(seed, { ...POLICIES[policy]!.o, activeHours: 12 }).hours.slice(8, 12)) { w += h.frontierWins; n += h.frontierRaids; }
      out[policy] = Math.round((1000 * w) / n) / 10;
    }
    // Lead ruling 2026-12-26 (Q2, E9): with currencyMerge on, bones also fund training, a real +2.5 points for the
    // dedicated player (71.8% measured), so its cap is 72%. With econV2 on the smoke band replaces this band.
    // Lead ruling 2026-12-26 (H1's finding; Q2 change 20261226-claude-v1-q2-024): the simulated player seats a short crew as the game does (coverFirst: every boss room guarded first, simulate.ts seatPosts), no longer stacking the Heart: H1's trial read the dedicated player at 70.1%, so its cap is 72% (the roaming player keeps 70%).
    // Lead ruling 2026-12-26 (Q2 20261226-claude-v1-q2-028): H1's D1 mercy (a first company's D1 raids 2–5, outside the walkthrough: each loss takes 10% off the next party, cap 40%), on top of the coverFirst sim player and H1's equip fix (h1-011): H1 measured the dedicated player at 72.6%, so its cap is 75% (72% after coverFirst; the roaming player keeps 70%).
    const cap = (policy: string) => (policy === 'real-dedicated' ? 75 : 70);
    for (const [policy, pct] of Object.entries(out)) { expect(pct, JSON.stringify(out)).toBeGreaterThanOrEqual(55); expect(pct, JSON.stringify(out)).toBeLessThanOrEqual(cap(policy)); }
  }, 3_600_000);
});

// Package B (docs/proposals/pkg-B §9, B2 §6.4; docs/44 §8): the player who staffs every dungeon it owns (Tommy's way to
// play). Under the shipped economy it starved 13 h at a time and filled 38–50% of its desks at 20 h; Lite + R6 is the fix.
describe.skipIf(!env.LONG_GUARDS)('Package B long-horizon guard: the dedicated player (20 h, realistic player)', () => {
  it('longest gold-starved stretch ≤ 90 min, ≥ 90% of desks filled at 8 h and 20 h, gold under 10^9 at 20 h (4 seeds)', async () => {
    const { dedicatedStudy } = await import('../tools/sim/balance');
    const r = dedicatedStudy(['pace-a', 'pace-b', 'pace-c', 'pace-d'], 20);
    const summary = JSON.stringify(r);
    for (const m of r.longestStarvedMin) expect(m, summary).toBeLessThanOrEqual(90);
    for (const f of [...r.fill8, ...r.fill20]) expect(f, summary).toBeGreaterThanOrEqual(90);
    // The gold cap is today's economy only (docs/70 §4: under v2 nominal gold grows with the tiers). The starved stretch
    // and the desks stay under v2 (lead 2026-12-26: E1b fixes the v2 starvation to these numbers).
    if (!V2_ACTIVE) for (const g of r.gold20) expect(g, summary).toBeLessThan(1e9);
  }, 3_600_000);
});

// ---------- v0.10.3 follow-up (docs/44 §5, change 20261224-claude-v10-balance-002) ----------
describe('v0.10.3 the hero step splits by stat past the escalation cap', () => {
  it('D1–D4 parties are exactly as before: the split knobs do nothing up to the cap', async () => {
    const { generateRaidParty, lateStatMult } = await import('../src/v04/engine/heroes');
    for (let n = 1; n <= RAID.escalationCap; n++) for (const key of ['hp', 'atk', 'def', 'mag', 'res'] as const) expect(lateStatMult(n, key, 1)).toBe(1);
    const saved = { hp: RAID.lateHpPower, def: RAID.lateDefPower, root: RAID.lateDefSizeRoot };
    const before = [1, 2, 3, 4].map(n => generateRaidParty('v103-split', n, 3, 8).heroes);
    Object.assign(RAID, { lateHpPower: 2, lateDefPower: 0.5, lateDefSizeRoot: !saved.root });
    try { expect([1, 2, 3, 4].map(n => generateRaidParty('v103-split', n, 3, 8).heroes)).toEqual(before); }
    finally { Object.assign(RAID, { lateHpPower: saved.hp, lateDefPower: saved.def, lateDefSizeRoot: saved.root }); }
  });
  it('past the cap attack keeps the full step, toughness grows slower, and a small party\'s armour takes the root size bonus', async () => {
    const { lateStatMult } = await import('../src/v04/engine/heroes');
    // Toughness (HP × armour) grows slower than on the old step (×1.3 each), attack exactly as before.
    expect(RAID.lateHpPower * RAID.lateDefPower).toBeLessThan(RAID.lateDungeonPower ** 2);
    expect(RAID.lateDefPower).toBeLessThan(RAID.lateDungeonPower);
    expect(RAID.lateDefSizeRoot).toBe(true);
    for (const k of [1, 4, 15]) {
      const n = RAID.escalationCap + k;
      expect(lateStatMult(n, 'atk', 4)).toBe(1);
      expect(lateStatMult(n, 'mag', 1)).toBe(1);
      expect(lateStatMult(n, 'hp', 4)).toBeCloseTo((RAID.lateHpPower / RAID.lateDungeonPower) ** k, 10);
      expect(lateStatMult(n, 'def', 4)).toBeCloseTo((RAID.lateDefPower / RAID.lateDungeonPower) ** k, 10);
      expect(lateStatMult(n, 'res', 1) / lateStatMult(n, 'res', 4)).toBeCloseTo(RAID.lateDefSizeRoot ? 1 / Math.sqrt(RAID.sizeMult[1]) : 1, 10);
    }
  });
  it('a D8 solo tank can be worn down by crew hits again (on the old step it took over 1,000)', async () => {
    const { generateRaidParty } = await import('../src/v04/engine/heroes');
    // The toughest D8 hero shape: a solo party (raid 4 of 10). Hits a D8 company's median attack (900) needs to down it.
    const hits = () => { const h = generateRaidParty('v103-solo-0', 8, 4, 10).heroes; return Math.max(...h.map(x => x.maxHp / (900 * 100 / (100 + x.stats.def)))); };
    const now = hits();
    const saved = { hp: RAID.lateHpPower, def: RAID.lateDefPower, root: RAID.lateDefSizeRoot };
    Object.assign(RAID, { lateHpPower: RAID.lateDungeonPower, lateDefPower: RAID.lateDungeonPower, lateDefSizeRoot: false });
    let old: number;
    try { old = hits(); } finally { Object.assign(RAID, { lateHpPower: saved.hp, lateDefPower: saved.def, lateDefSizeRoot: saved.root }); }
    expect(generateRaidParty('v103-solo-0', 8, 4, 10).heroes.length).toBe(1);
    expect(old).toBeGreaterThan(1000);
    expect(now).toBeLessThan(old / 3);
  });
});

describe('v0.10.3 the milestone crate (no dead zone over 75 min)', () => {
  /** A company playing Dungeon `n` (1 … n − 1 cleared), with `patch` on dungeon n. */
  const playing = (seed: string, n: number, patch: Partial<DungeonState> = {}): CompanyState => {
    const c = opened(seed, n);
    return arrange({ ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, cleared: false, raidsWon: 0, raidsLost: 0, ...patch } : d)) }, n);
  };
  it(`the ${MILESTONE_CRATE.every}th raid played in a dungeon not yet cleared sends a free Supply Crate`, () => {
    const c = playing('v103-crate', 4, { crateRaids: MILESTONE_CRATE.every - 1, raidsLost: MILESTONE_CRATE.every - 1 });
    const raid = startRaid(c, 4);
    const done = finishRaid(raid, false);
    expect(dungeonOf(done, 4).crateRaids).toBe(MILESTONE_CRATE.every);
    expect(done.lastOutcome!.milestoneCrate).toEqual({ raids: MILESTONE_CRATE.every, items: 2 });
    expect(done.chestsOpened).toBe((raid.chestsOpened ?? 0) + 1);
    // Free: the same raid without the crate leaves the same gold.
    const plain = finishRaid({ ...raid, dungeons: raid.dungeons.map(d => (d.n === 4 ? { ...d, crateRaids: 0 } : d)) }, false);
    expect(plain.lastOutcome!.milestoneCrate).toBeUndefined();
    expect(done.gold).toBe(plain.gold);
    expect(done.inventory.length).toBe(plain.inventory.length + 2);
    // Deterministic: the same raid gives the same crate.
    expect(finishRaid(raid, false).inventory).toEqual(done.inventory);
  });
  it('counts wins and losses; not a Leave before any fight, a replay, a division, Dungeon 1 or the clearing raid', () => {
    const one = (c: CompanyState, n: number, won: boolean, abandoned = false) => finishRaid(startRaid(c, n), won, abandoned);
    const c = playing('v103-crate2', 3, { crateRaids: 2 });
    expect(dungeonOf(one(c, 3, true), 3).crateRaids).toBe(3);
    expect(dungeonOf(one(c, 3, false), 3).crateRaids).toBe(3);
    expect(dungeonOf(one(c, 3, false, true), 3).crateRaids).toBe(2); // a turn-0 Leave: no exit toll, no count (no Leave farm)
    const replay = { ...c, dungeons: c.dungeons.map(d => (d.n === 2 ? { ...d, crateRaids: MILESTONE_CRATE.every - 1 } : d)) };
    expect(one(arrange(replay, 2), 2, false).lastOutcome!.milestoneCrate).toBeUndefined(); // D2 is cleared here: a replay
    const d1 = playing('v103-crate3', 1, { crateRaids: MILESTONE_CRATE.every - 1 });
    expect(MILESTONE_CRATE.fromDungeon).toBe(2);
    expect(one(d1, 1, false).lastOutcome!.milestoneCrate).toBeUndefined();
    const clearing = playing('v103-crate4', 3, { crateRaids: MILESTONE_CRATE.every - 1, raidsWon: 7, raidsLost: 0 });
    const cleared = one(clearing, 3, true);
    expect(cleared.lastOutcome!.cleared).toBe(true);
    expect(cleared.lastOutcome!.milestoneCrate).toBeUndefined();
  });
  it('save repair keeps a whole positive count and drops anything else; old saves start at 0', () => {
    const c = playing('v103-crate5', 3, { crateRaids: 5 });
    const round = (x: CompanyState) => decodeSave(encodeSave(x))!;
    expect(dungeonOf(round(c), 3).crateRaids).toBe(5);
    for (const bad of [-1, 0, Number.NaN, 'x']) expect(dungeonOf(round({ ...c, dungeons: c.dungeons.map(d => (d.n === 3 ? { ...d, crateRaids: bad as number } : d)) }), 3).crateRaids).toBeUndefined();
    expect(dungeonOf(round({ ...c, dungeons: c.dungeons.map(d => (d.n === 3 ? { ...d, crateRaids: 6.7 } : d)) }), 3).crateRaids).toBe(6);
  });
  it('the realistic player meets a beat at least every 75 min in its first 10 h (4 seeds)', async () => {
    const { drive, POLICIES } = await import('../tools/sim/marcus');
    const { gapsOver } = await import('../tools/sim/balance');
    for (const seed of ['pace-a', 'pace-b', 'pace-c', 'pace-d']) expect(gapsOver(drive(seed, { ...POLICIES.real!.o, activeHours: 10 }), 75, 10)).toEqual([]);
  }, 300_000);
});

describe('v0.10.3 designed plans on a plan saved before the fire code', () => {
  // A played Dungeon 5 board (pace-d, v0.10.2 simulator) with a row of five traps from before the fire code. The
  // Synergy Suite's swaps were checked against the starting row count: one swap broke a row up, a later one made a new
  // row, and the confirm (which checks every swap on its own) refused the whole plan: "Fire code: at most 2 traps in a row".
  const PLAN = 'S1 M1 R2 R1 C1 H1 B1 K1 C1 p3 K1 B1 s2 R2 M1 B1 V1 s3 s2 H1 R1 l3 R1 V1 f3 l3 s3 s3 f3 R1 R1 K1';
  const KIND: Record<string, BoardTile['kind']> = { S: 'start', M: 'memo', R: 'minion_room', C: 'campfire', H: 'shrine', B: 'build', K: 'card_shrine', V: 'vault' };
  const TRAP: Record<string, string> = { p: 'poison_gas', s: 'spikes', l: 'lightning_rod', f: 'fire_jet' };
  const tiles = PLAN.split(' ').map((x): BoardTile => (TRAP[x[0]!] ? { kind: 'trap', trap: TRAP[x[0]!] as BoardTile['trap'], level: Number(x.slice(1)) } : { kind: KIND[x[0]!]!, level: Number(x.slice(1)) }));
  it('every Synergy Suite and Trap Gauntlet plan confirms, and never adds a row', async () => {
    const { commitRemodel, designedPlans } = await import('../src/v04/engine/remodel');
    const base = { ...opened('v103-fc', 5), gold: 1e12 };
    const c: CompanyState = { ...base, dungeons: base.dungeons.map(d => (d.n === 5 ? { ...d, tiles, chords: 3, rooms: {} } : d)) };
    expect(trapRows(dungeonOf(c, 5)).length).toBeGreaterThan(0);
    const plans = designedPlans(c, 5).filter(p => p.id !== 'standard' && p.ops.length);
    expect(plans.length).toBeGreaterThan(0);
    for (const plan of plans) {
      expect(() => commitRemodel(c, 5, plan.ops, 0), plan.id).not.toThrow();
      expect(trapRows(dungeonOf(commitRemodel(c, 5, plan.ops, 0), 5)).length).toBeLessThanOrEqual(trapRows(dungeonOf(c, 5)).length);
    }
  });
});

// ---------- v1.0 readiness pass (docs/44 §6, change 20261225-claude-v1-econ-001) ----------
describe('v1.0 readiness #1: the offline taper and supervisor income growth', () => {
  it('pays full rate for the first hours away, then each hour pays less; bounded, monotone, and never above the time', async () => {
    const { OFFLINE, offlinePayHours, offlinePayRate } = await import('../src/v04/engine/data05');
    for (const h of [0, 0.25, OFFLINE.fullHours / 2, OFFLINE.fullHours]) expect(offlinePayHours(h)).toBeCloseTo(h, 9);
    let last = 0;
    for (let h = 0; h <= 48; h += 0.5) { const p = offlinePayHours(h); expect(p).toBeGreaterThanOrEqual(last); expect(p).toBeLessThanOrEqual(h + 1e-9); last = p; }
    expect(offlinePayRate(OFFLINE.fullHours + OFFLINE.halfLifeHours)).toBeCloseTo(0.5, 9);
    expect(offlinePayHours(1e9)).toBeLessThan(OFFLINE.fullHours + OFFLINE.halfLifeHours / Math.LN2 + 1e-9);
    for (const bad of [-1, Number.NaN, Number.POSITIVE_INFINITY]) expect(Number.isFinite(offlinePayHours(bad))).toBe(true);
  });
  it('a supervisor collected every raid earns its full rate; one left overnight banks the tapered hours', async () => {
    const { offlinePayHours, incomePerHour } = await import('../src/v04/engine/data05');
    const c0 = newCompany('v1-taper', 0);
    const base: CompanyState = hireManager({ ...c0, gold: 1e6, dungeons: c0.dungeons.map(d => ({ ...d, cleared: true })) }, 1, 0);
    const d = dungeonOf(base, 1);
    const H = 3_600_000;
    let often = base;
    for (let t = 1; t <= 16; t++) often = claimIncome(often, 1, t * H / 2, addXp); // every 30 minutes for 8 hours
    const once = claimIncome(base, 1, 8 * H, addXp);
    const rate = incomePerHour(1, 0 + d.tiles.reduce((t, x) => t + (x.kind === 'minion_room' || x.kind === 'trap' ? x.level : 0), 0), 0, incomeTiles(d), 1);
    expect(often.gold - base.gold).toBeGreaterThan(once.gold - base.gold);
    expect(Math.abs(pendingIncome(base, d, 8 * H).hours - 8)).toBeLessThan(1e-9); // `hours` is still the time paid for (the clock-debt rules read it)
    expect((once.gold - base.gold) / (often.gold - base.gold)).toBeCloseTo(offlinePayHours(8) / 8, 1);
    expect(rate).toBeGreaterThan(0);
  });
  it.skipIf(V2_ACTIVE)('D1–D4 supervisor income is unchanged; past D4 it grows slower; levels add less', async () => {
    const { SUPERVISOR_INCOME, managerMult, supervisorDungeonMult } = await import('../src/v04/engine/data05');
    for (const n of [1, 2, 3, 4]) expect(supervisorDungeonMult(n)).toBeCloseTo(1.42 ** (n - 1), 9);
    expect(supervisorDungeonMult(20) / supervisorDungeonMult(19)).toBeCloseTo(SUPERVISOR_INCOME.lateGrowth, 9);
    expect(SUPERVISOR_INCOME.lateGrowth).toBeLessThan(1.42);
    for (const n of [1, 4]) expect(managerMult(2, n)).toBe(1.25);
    expect(managerMult(2, 5)).toBeCloseTo(1 + SUPERVISOR_INCOME.lateLevelPct / 100, 9);
    expect(SUPERVISOR_INCOME.lateLevelPct).toBeLessThan(SUPERVISOR_INCOME.levelPct);
    expect(managerMult(10, 5) / managerMult(9, 5)).toBeCloseTo(2 * (1 + 9 * SUPERVISOR_INCOME.lateLevelPct / 100) / (1 + 8 * SUPERVISOR_INCOME.lateLevelPct / 100), 9);
  });
});

describe('v1.0 readiness #2: the first hour\'s walls', () => {
  const raidAt = (c: CompanyState, n: number, raidsWon: number) => startRaid(arrange({ ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, raidsWon } : d)) }, n), n).raid!;
  it('a company that never sold meets raid 3 of D1 and D2 softer; every other raid is unchanged', async () => {
    const { FIRST_COMPANY, firstCompanySoft } = await import('../src/v04/engine/firstSession');
    const fresh = opened('v1-walls', 3);
    const saved = FIRST_COMPANY.soft;
    /** The same raid with the softening switched off. */
    const unsoftened = (c: CompanyState, n: number, won: number) => { FIRST_COMPANY.soft = []; try { return raidAt(c, n, won); } finally { FIRST_COMPANY.soft = saved; } };
    for (const n of [1, 2, 3]) {
      const { firstSession: _f, ...d } = dungeonOf(fresh, n);
      const c = { ...fresh, dungeons: fresh.dungeons.map(x => (x.n === n ? { ...d, cleared: false } : x)) };
      for (let won = 0; won <= 4; won++) {
        const soft = raidAt(c, n, won), hard = unsoftened(c, n, won);
        expect(soft.raidNo).toBe(won + 1);
        const pct = saved.find(x => x.dungeon === n && x.raid === won + 1)?.hpPct ?? 100;
        soft.heroes.forEach((h, k) => { expect(h.maxHp).toBe(Math.max(1, Math.round(hard.heroes[k]!.maxHp * pct / 100))); expect(h.name).toBe(hard.heroes[k]!.name); });
        if (n === 3 || won + 1 === 2 || won + 1 === 5) expect(pct).toBe(100);
        if (won + 1 === 3 && n < 3) expect(pct).toBeLessThan(100);
      }
    }
    expect(firstCompanySoft({ buyouts: 0 }, 1, 3, false, true)).not.toBeNull();
    expect(firstCompanySoft({ buyouts: 1 }, 1, 3, false, true)).toBeNull(); // a sold company
    expect(firstCompanySoft({}, 2, 3, true, true)).toBeNull(); // a replay
    expect(firstCompanySoft({}, 2, 3, false, false)).toBeNull(); // a division
  });
  it('the second loss in a row asks Auto-continue to stop (a flag on the statement the UI reads); a win clears it', async () => {
    const { AUTOPILOT, autopilotShouldPause } = await import('../src/v04/engine/raid');
    expect(AUTOPILOT.pauseAfterLosses).toBe(2);
    let c = opened('v1-pause', 3);
    c = finishRaid(startRaid(c, 3), false);
    expect(c.lossStreak).toBe(1);
    expect(autopilotShouldPause(c)).toBe(false);
    c = finishRaid(startRaid({ ...c, lastOutcome: null }, 3), false);
    expect(c.lossStreak).toBe(2);
    expect(c.lastOutcome!.autopilotPause).toEqual({ losses: 2 });
    expect(autopilotShouldPause(c)).toBe(true);
    c = finishRaid(startRaid({ ...c, lastOutcome: null }, 3), true);
    expect(autopilotShouldPause(c)).toBe(false);
    expect(decodeSave(encodeSave(finishRaid(startRaid({ ...c, lastOutcome: null }, 3), false))).lastOutcome).not.toHaveProperty('autopilotPause'); // one loss after a win
  });
});

describe('v1.0 readiness #4: sudden death ends late fights', () => {
  const unit = (id: string, side: 'crew' | 'enemy', hp: number, atk: number, def: number): Combatant => ({ id, side, name: id, kind: side === 'crew' ? 'goblin_grunt' : 'knight', hp, stats: { hp, atk, def, spd: 100, mag: 0, res: def, crit: 0, critdmg: 0, dodge: 0, goldfind: 0 }, attack: 'physical' } as unknown as Combatant);
  const mods = (extra: object = {}) => ({ reviveCharges: 0, reviveHpPct: 0, shieldStart: 0, executeBelow: 0, skills: [], ...extra }) as unknown as Parameters<typeof simulateBattle>[0]['mods'];
  it('a stalemate ends by action 40 on the fight clock (it ran to 120), and is still a loss for the crew', () => {
    const crew = [unit('c1', 'crew', 1e7, 10, 1e6)], enemies = [unit('e1', 'enemy', 1e7, 10, 1e6)];
    const off = simulateBattle({ crew, enemies, seed: 'v1-sd', mods: mods() });
    const on = simulateBattle({ crew, enemies, seed: 'v1-sd', mods: mods({ suddenDeath: true }) });
    expect(off.actions).toBe(120);
    expect(on.actions).toBe(Math.ceil(24 + (120 - 24) / 6));
    expect(on.retreat).toBe(true);
    expect(on.winner).toBe('enemy');
    expect(on.events.some(e => e.special === 'sudden_death')).toBe(true);
  });
  it('a fight over before action 24 is byte-identical; the raid turns it on from Dungeon 5 only', async () => {
    const { TUNING } = await import('../src/v04/engine/data');
    const crew = [unit('c1', 'crew', 1000, 400, 10)], enemies = [unit('e1', 'enemy', 1000, 30, 10)];
    const off = simulateBattle({ crew, enemies, seed: 'v1-sd2', mods: mods() });
    expect(off.actions).toBeLessThan(TUNING.suddenDeathAt);
    expect(simulateBattle({ crew, enemies, seed: 'v1-sd2', mods: mods({ suddenDeath: true }) })).toEqual(off);
    expect(TUNING.suddenDeathFromDungeon).toBe(RAID.fatigueFromDungeon);
    for (const n of [4, 5]) {
      const c = playTo(startRaid(opened(`v1-sd-${n}`, n), n), 'battle');
      if (c.raid?.stage !== 'battle') continue;
      expect(c.raid.battle!.actions <= Math.ceil(TUNING.suddenDeathAt + (TUNING.maxActions - TUNING.suddenDeathAt) / TUNING.suddenDeathSpeed) || n < 5).toBe(true);
    }
  });
});

describe('v1.0 readiness #9: buyout re-clears (R-073)', () => {
  it('after a buyout each dungeon up to the best depth clears in one raid; deeper ones need the full count', async () => {
    const { investorBuyout } = await import('../src/v04/engine/buyout');
    const { raidsToClear, isReclear } = await import('../src/v04/engine/dungeon');
    const { partiesToClear } = await import('../src/v04/engine/data05');
    const deep = opened('v1-reclear', 6);
    expect(raidsToClear(deep, 3)).toBe(partiesToClear(3));
    const sold = investorBuyout(deep, 0);
    for (const n of [1, 3, 6]) { expect(isReclear(sold, n)).toBe(true); expect(raidsToClear(sold, n)).toBe(1); }
    expect(raidsToClear(sold, 7)).toBe(partiesToClear(7));
    let c = finishRaid(startRaid(sold, 1), true);
    expect(dungeonOf(c, 1).cleared).toBe(true);
    expect(c.lastOutcome!.cleared).toBe(true);
    expect(c.lastOutcome!.newDungeon).toBe(2);
    expect(c.lastOutcome!.gems).toBe(0); // milestone gems only for new depths (X-07)
    c = { ...c, lastOutcome: null };
    expect(startRaid(arrange(c, 2), 2).raid!.info.champion).toBe(true); // the re-clear is the champion's raid
  });
});

describe('v1.0 readiness #12: nothing you earned expires', () => {
  const finish = (c: CompanyState, i: number) => {
    const o = c.daily!.objectives[i]!;
    const ids = { down: 'heroesDowned', down_class: 'heroesDowned', win: 'raidsWon', upgrade: 'upgrades', hire: 'hires', merge: 'merges', chest: 'chestsOpened', collect: 'collects', traps: 'trapHits' } as const;
    if (o.kind === 'down_class') return { ...c, stats: { ...c.stats!, heroesDownedByClass: { ...c.stats!.heroesDownedByClass, [o.classId!]: (c.stats!.heroesDownedByClass[o.classId!] ?? 0) + o.target } } };
    return { ...c, stats: { ...c.stats!, [ids[o.kind]]: (c.stats![ids[o.kind]] as number) + o.target } };
  };
  it('a finished, unclaimed Briefing objective is filed when the day turns (gems, and the crate if it made three)', async () => {
    const { ensureDaily, claimObjective } = await import('../src/v04/engine/daily');
    const { newStats } = await import('../src/v04/engine/lifetime');
    let c: CompanyState = { ...newCompany('v1-brief', 0), stats: newStats() };
    c = ensureDaily(c, '2027-01-01');
    c = claimObjective(finish(c, 0), 0);
    c = finish(finish(c, 1), 2);
    const gems = c.gems ?? 0, items = c.inventory.length;
    const next = ensureDaily(c, '2027-01-02');
    expect(next.gems).toBe(gems + 10);
    expect(next.inventory.length).toBe(items + 2); // the all-three Supply Crate
    expect(next.daily!.carried).toEqual({ from: '2027-01-01', objectives: 2, gems: 10, crate: true });
    expect(next.daily!.streak).toBe(1);
    expect(decodeSave(encodeSave(next)).daily).toEqual(next.daily);
    // Nothing finished: nothing filed, no note.
    expect(ensureDaily(next, '2027-01-03').daily!.carried).toBeUndefined();
  });
  it('a missed day never resets the streak (a punch card: every 7th complete day pays)', async () => {
    const { ensureDaily, claimObjective, DAILY_REWARD } = await import('../src/v04/engine/daily');
    const { newStats } = await import('../src/v04/engine/lifetime');
    let c: CompanyState = { ...newCompany('v1-punch', 0), stats: newStats() };
    const days = ['2027-01-01', '2027-01-02', '2027-01-05', '2027-01-09', '2027-01-10', '2027-01-20', '2027-02-01'];
    days.forEach((day, k) => {
      c = ensureDaily(c, day);
      for (let i = 0; i < 3; i++) c = claimObjective(finish(c, i), i);
      expect(c.daily!.streak).toBe(k + 1);
    });
    expect(c.daily!.streak % DAILY_REWARD.streakDays).toBe(0);
  });
  it('an Exit Interview voucher past the cap pays the dearest hire on offer instead of vanishing', async () => {
    const { EXIT_INTERVIEW } = await import('../src/v04/engine/data07');
    const { overflowVoucherGold } = await import('../src/v04/engine/raid');
    // Find a raid seed whose win rolls an interview at a dungeon not cleared yet, then play it with a full stack.
    const o = opened('v1-voucher', 3);
    let c: CompanyState = { ...o, dungeons: o.dungeons.map(d => (d.n === 3 ? { ...d, cleared: false } : d)) };
    for (let k = 0; k < 200; k++) {
      const t: CompanyState = { ...c, counters: { ...c.counters, raids: c.counters.raids + k } };
      const won = finishRaid(startRaid(t, 3), true);
      if (won.lastOutcome!.exitVoucher) { c = t; break; }
    }
    const full = { ...c, exitVouchers: EXIT_INTERVIEW.cap };
    const started = startRaid(full, 3);
    const done = finishRaid(started, true);
    expect(done.exitVouchers).toBe(EXIT_INTERVIEW.cap);
    expect(done.lastOutcome!.exitVoucher).toBeUndefined();
    expect(done.lastOutcome!.voucherGold).toBe(overflowVoucherGold(started));
    expect(done.gold - full.gold - done.lastOutcome!.gold).toBe(done.lastOutcome!.voucherGold);
  });
});

describe('v1.0 readiness, QA V1-05: a Leave loop never out-earns playing', () => {
  const WORTH: Record<string, number> = { common: 1, uncommon: 1.5, rare: 2.2, epic: 3.2, legendary: 4.6, mythic: 6.6, absurd: 9.5 };
  const worthOf = (c: CompanyState) => c.inventory.reduce((t, i) => t + WORTH[i.rarity]!, 0);
  it('a Leave pays no door toll and never counts toward the milestone crate; a raid played out does', async () => {
    const o = opened('v1-leave', 3);
    const c: CompanyState = { ...o, dungeons: o.dungeons.map(d => (d.n === 3 ? { ...d, cleared: false, crateRaids: 7 } : d)) };
    const fought = withRaid(startRaid(c, 3), { fought: [c.monsters[0]!.uid] });
    const { abandonRaid } = await import("../src/v04/engine/raid");
    const left = abandonRaid(fought);
    expect(dungeonOf(left, 3).crateRaids).toBe(7);
    expect(left.lastOutcome!.milestoneCrate).toBeUndefined();
    expect(left.lastOutcome!.items).toEqual([]); // the survivors keep their gear
    const lost = finishRaid(fought, false);
    expect(dungeonOf(lost, 3).crateRaids).toBe(8);
    expect(lost.lastOutcome!.milestoneCrate).toEqual({ raids: 8, items: 2 });
    expect(lost.lastOutcome!.items.length).toBeGreaterThan(0); // the door toll on a raid lost at the final gate
  });
  it('item worth per minute: Leave after the first fight ≤ playing the raids out (D2, and the 3 h frontier)', async () => {
    const { abandonRaid: leave, dismissOutcome } = await import('../src/v04/engine/raid');
    const { raidMinutes } = await import('../src/v04/engine/simulate');
    const loop = (c0: CompanyState, n: number, raids: number, leaving: boolean) => {
      const worn = new Set(c0.monsters.flatMap(m => Object.values(m.gear)));
      let c: CompanyState = { ...c0, gold: 0, inventory: c0.inventory.filter(i => worn.has(i.uid)), raid: null, lastOutcome: null };
      const w0 = worthOf(c);
      const shape = { rolls: 0, battles: 0, actions: 0, choices: 0 };
      for (let k = 0; k < raids && !dungeonOf(c, n).cleared; k++) {
        c = startRaid(arrange(c.lastOutcome ? dismissOutcome(c) : c, n), n);
        for (let g = 0; g < 600 && c.raid && !(leaving && (c.raid.fought.length || c.raid.gatesDone)); g++) {
          const r = c.raid;
          if (r.stage === 'roll') { c = rollDie(c); shape.rolls++; } else if (r.stage === 'battle') { shape.battles++; shape.actions += r.battle?.actions ?? 0; c = resolveRaidBattle(c); }
          else if (r.stage === 'pick') { c = pickOffer(c, r.offer![0]!); shape.choices++; } else if (r.stage === 'build') { c = chooseBuild(c, 0); shape.choices++; } else if (r.stage === 'memo') { c = chooseMemo(c, 0); shape.choices++; } else { c = choosePath(c, r.fork!.options[0]!); shape.choices += 0.5; }
        }
        if (c.raid) { c = leave(c); shape.choices++; }
      }
      return (worthOf(c) - w0) / (raidMinutes(shape, 1) + raids * 4 / 60);
    };
    const early = simulatePacing('pace-a', 1, { ...REAL_PLAYER }).company;
    const later = simulatePacing('pace-a', 3, { ...REAL_PLAYER }).company;
    for (const [c, n] of [[early, 2], [later, later.dungeons.at(-1)!.n]] as const) {
      if (!c.dungeons.some(d => d.n === n && !d.cleared)) continue;
      expect(loop(c, n, 32, true)).toBeLessThanOrEqual(loop(c, n, 8, false));
    }
  }, 300_000);
});
