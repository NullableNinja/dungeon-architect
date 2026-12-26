import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, newDungeon, station } from '../src/v04/engine/dungeon';
import { CAMPFIRE_ASHES, chooseBuild, chooseMemo, choosePath, finishRaid, heroCombatants, isBurnt, isSkillOffer, partyWinded, pickOffer, resolveRaidBattle, rollDie, startRaid, type RaidState } from '../src/v04/engine/raid';
import { RAID, championMultFor, windedMult } from '../src/v04/engine/data05';
import { generateRaidParty } from '../src/v04/engine/heroes';
import { arrange, simulatePacing, smartFork, type ForkPolicy } from '../src/v04/engine/simulate';
import { sanitizeWorld } from '../src/v04/engine/saveGuard';
import { V2_ACTIVE } from './econGate';

/**
 * v0.8 WP-01 "The board bites" and WP-15 "The early wall" (designer brief, 2026-12-23). The board and the minion rooms
 * should decide raids: campfires heal less, vaults stop healing, room fights leave heroes Winded until the next boss,
 * and the crew ambushes in room fights. Dungeons 1–2 champions get no extra multiplier and never steal an item.
 */
const allTiles = (c: CompanyState, kind: 'vault' | 'campfire'): CompanyState =>
  ({ ...c, dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, tiles: d.tiles.map((t, i) => (i === 0 ? t : { kind, level: 1 })) } : d)) });
const setRaid = (c: CompanyState, patch: Partial<RaidState>): CompanyState => ({ ...c, raid: { ...c.raid!, ...patch } });
/** Roll once and finish the move (forks take their first option). */
const step = (c: CompanyState): CompanyState => { c = rollDie(c); return c.raid?.stage === 'fork' ? choosePath(c, c.raid.fork!.options[0]!) : c; };

describe('v0.8 WP-01: board healing', () => {
  it('vaults no longer heal; they still fill the loot sack', () => {
    expect(RAID.vaultHealPct).toBe(0);
    let c = allTiles(startRaid(newCompany('wb-vault'), 1), 'vault');
    const half = c.raid!.heroes.map(h => ({ ...h, hp: Math.round(h.maxHp / 2) }));
    c = step(setRaid(c, { heroes: half }));
    expect(c.raid!.log.at(-1)!.kind).toBe('vault');
    expect(c.raid!.heroes.map(h => h.hp)).toEqual(half.map(h => h.hp));
    expect(c.raid!.sack).toBeGreaterThan(0);
    expect(c.raid!.log.at(-1)!.text).not.toMatch(/heal/i);
  });

  it('a campfire heals 20% and revives one fallen hero at 25%, once per raid; then it is cold ashes', () => {
    expect([RAID.campfireHealPct, RAID.campfireRevivePct]).toEqual([20, 25]);
    let c = allTiles(startRaid(newCompany('wb-fire'), 1), 'campfire');
    const h0 = c.raid!.heroes[0]!;
    const hurt = [{ ...h0, id: 'h:0', hp: 0 }, { ...h0, id: 'h:1', hp: Math.round(h0.maxHp / 2) }];
    c = step(setRaid(c, { heroes: hurt }));
    const at = c.raid!.pos;
    expect(c.raid!.log.at(-1)!.kind).toBe('campfire');
    expect(c.raid!.heroes.map(h => h.hp)).toEqual([Math.round(h0.maxHp * 0.25), Math.min(h0.maxHp, hurt[1]!.hp + Math.round(h0.maxHp * 0.2))]);
    expect(c.raid!.burnt).toEqual([at]);
    expect(isBurnt(c.raid!, at)).toBe(true);
    // Every fire on the board already burnt: the party lands on ashes and nothing happens.
    const before = c.raid!.heroes.map(h => h.hp);
    c = step(setRaid(c, { burnt: c.raid!.heroes.length ? dungeonOf(c, 1).tiles.map((_, i) => i) : [] }));
    expect(c.raid!.log.at(-1)!.text).toBe(CAMPFIRE_ASHES);
    expect(c.raid!.heroes.map(h => h.hp)).toEqual(before);
  });
});

describe('v0.8 WP-01: Winded and the ambush', () => {
  it('lowers attack and defence 8% per party stack, capped at 3 stacks', () => {
    expect([0, 1, 2, 3, 7].map(windedMult)).toEqual([1, 0.92, 0.84, 0.76, 0.76]);
    const c = startRaid(newCompany('wb-stats'), 1);
    const base = heroCombatants(c.raid!)[0]!.stats;
    const r = { ...c.raid!, winded: 2 };
    const tired = heroCombatants(r)[0]!.stats;
    for (const k of ['atk', 'mag', 'def', 'res'] as const) expect(tired[k]).toBeCloseTo(base[k] * 0.84, 6);
    expect(tired.hp).toBe(base.hp); expect(tired.spd).toBe(base.spd);
    expect(partyWinded(r)).toBe(2);
    expect(partyWinded({ ...r, winded: 9 })).toBe(3);
  });

  it('stacks after every room fight survived, clears after the boss, ambushes in rooms and names the stacks at the boss', () => {
    // Real saves from the policy player (staffed rooms), raided at the frontier.
    const seen = { roomStack: 0, bossClear: 0, ambush: 0, bossLine: 0 };
    for (const seed of ['wb-a', 'wb-b', 'wb-c']) {
      const save = simulatePacing(seed, 1).company;
      const front = save.dungeons.filter(d => !d.cleared).at(-1) ?? save.dungeons.at(-1)!;
      for (let k = 0; k < 4; k++) {
        let c = startRaid({ ...arrange(save, front.n), raid: null, lastOutcome: null, counters: { ...save.counters, raids: save.counters.raids + k } }, front.n);
        for (let g = 0; g < 600 && c.raid; g++) {
          const r = c.raid;
          if (r.stage === 'roll') {
            c = rollDie(c);
            if (c.raid?.stage === 'battle' && c.raid.context?.kind === 'boss' && partyWinded(r) > 0) {
              expect(c.raid.log.at(-1)!.text).toContain(`Winded ×${partyWinded(r)}: −${8 * partyWinded(r)}% for the boss.`);
              seen.bossLine++;
            }
          } else if (r.stage === 'battle') {
            const crew = new Set(r.battle!.units.filter(u => u.side === 'crew').map(u => u.id));
            const first = r.battle!.events.find(e => e.kind === 'action');
            if (r.context!.kind === 'room' && first) { expect(crew.has(first.actor!)).toBe(true); seen.ambush++; }
            c = resolveRaidBattle(c);
            if (!c.raid) break;
            if (r.context!.kind === 'boss') { expect(c.raid.winded).toBe(0); if (r.winded) seen.bossClear++; }
            else { expect(c.raid.winded).toBe(Math.min(3, (r.winded ?? 0) + 1)); seen.roomStack++; }
          } else if (r.stage === 'pick') c = pickOffer(c, r.offer!.find(isSkillOffer) ?? r.offer![0]!);
          else if (r.stage === 'build') c = chooseBuild(c, 0);
          else if (r.stage === 'memo') c = chooseMemo(c, 0);
          else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
        }
      }
    }
    for (const [k, v] of Object.entries(seen)) expect(v, k).toBeGreaterThan(0);
  }, 60_000);

  it('repairs damaged Winded and burnt-campfire fields in a saved raid', () => {
    const c = startRaid(newCompany('wb-save'), 1);
    const fix = (patch: Record<string, unknown>) => sanitizeWorld(JSON.parse(JSON.stringify(setRaid(c, patch as Partial<RaidState>))) as CompanyState).raid!;
    expect([Number.NaN, 9, -2, 1.7].map(w => fix({ winded: w }).winded)).toEqual([0, 3, 0, 1]);
    expect(fix({ burnt: [3, 3, -1, 'x', 2.5, 7] }).burnt).toEqual([3, 7]);
    expect(fix({ burnt: 'nope' }).burnt).toEqual([]);
  });
});

describe('v0.8 WP-15: the early wall', () => {
  it('champions on dungeons 1–2 have no extra multiplier; from dungeon 3 they keep championMult', () => {
    expect([1, 2, 3, 9].map(championMultFor)).toEqual([1, 1, RAID.championMult, RAID.championMult]);
    const keep = RAID.championMult;
    const hp = (n: number) => generateRaidParty('wb-champ', n, 5, 5).heroes.map(h => h.maxHp);
    const d1 = hp(1), d3 = hp(3);
    try {
      RAID.championMult = keep * 2;
      expect(hp(1)).toEqual(d1);
      expect(hp(3)).not.toEqual(d3);
    } finally { RAID.championMult = keep; }
  });

  it('a loss on dungeons 1–2 never removes an item (gold theft stays); from dungeon 3 it does', () => {
    const items = [{ uid: 'i:a', defId: 'x', rarity: 'epic' as const, level: 1 }, { uid: 'i:b', defId: 'x', rarity: 'common' as const, level: 1 }];
    const lose = (n: number): CompanyState => {
      let c: CompanyState = { ...newCompany('wb-theft'), gold: 1000, inventory: items };
      if (n > 1) { c = { ...c, dungeons: [...c.dungeons, ...Array.from({ length: n - 1 }, (_, i) => newDungeon(c.seed, i + 2))] }; c = station(c, n, { kind: 'boss', gate: 'final' }, ['m:1']); }
      return finishRaid({ ...startRaid(c, n), gold: 1000 }, false);
    };
    for (const n of [1, 2]) {
      const out = lose(n);
      expect(out.lastOutcome!.stolenItem, `dungeon ${n}`).toBeNull();
      expect(out.inventory.map(i => i.uid)).toEqual(expect.arrayContaining(['i:a', 'i:b']));
      expect(out.lastOutcome!.stolenGold).toBeGreaterThan(0);
    }
    const d3 = lose(3);
    expect(d3.lastOutcome!.stolenItem?.rarity).toBe('epic');
    expect(dungeonOf(d3, 3).raidsLost).toBe(1);
  });

  it('the median simulator seed beats the dungeon 1 champion within 2 attempts', () => {
    const tries = ['pace-a', 'pace-b', 'pace-c', 'pace-d', 'pace-e', 'pace-f'].map(seed => simulatePacing(seed, 3, { stopAtClear: 1 }).trace['1:5']?.[0] ?? Infinity).sort((a, b) => a - b);
    expect(tries[Math.floor(tries.length / 2) - 1]!, tries.join(',')).toBeLessThanOrEqual(2);
  }, 120_000);
});

/**
 * The designer's probe (scratchpad designer-exp): simulator saves at 1 h and 3 h, six frontier raids per save, played
 * by the v0.5 `turn % length` fork player and by the landing-aware `smartFork`. Damage and healing are shares of the
 * party's total max HP; the tile share is board damage net of healing plus room-fight damage, over that plus boss damage.
 */
function probe(hours: number, seeds: string[], forks: ForkPolicy, raids = 6) {
  let wins = 0, n = 0, boardDmg = 0, boardHeal = 0, roomDmg = 0, bossDmg = 0;
  const atFinal: number[] = [];
  for (const seed of seeds) {
    const save = simulatePacing(seed, hours).company;
    const front = save.dungeons.filter(d => !d.cleared).at(-1) ?? save.dungeons.at(-1)!;
    const base = arrange(save, front.n);
    for (let k = 0; k < raids; k++) {
      let c = startRaid({ ...base, raid: null, lastOutcome: null, counters: { ...base.counters, raids: base.counters.raids + k } }, front.n);
      for (let g = 0; g < 600 && c.raid; g++) {
        const r = c.raid, max = r.heroes.reduce((t, h) => t + h.maxHp, 0);
        const hp = (hs: { id: string; hp: number }[], final?: Record<string, number>) => hs.reduce((t, h) => t + Math.max(0, final?.[h.id] ?? h.hp), 0);
        const hp0 = hp(r.heroes);
        if (r.stage === 'battle') {
          const lost = (hp0 - hp(r.heroes, r.battle!.finalHp)) / max;
          if (r.context!.kind === 'room') roomDmg += lost; else bossDmg += lost;
          c = resolveRaidBattle(c);
          continue;
        }
        if (r.stage === 'roll') c = rollDie(c);
        else if (r.stage === 'pick') c = pickOffer(c, r.offer!.find(isSkillOffer) ?? r.offer![0]!);
        else if (r.stage === 'build') c = chooseBuild(c, 0);
        else if (r.stage === 'memo') c = chooseMemo(c, 0);
        else if (r.stage === 'fork') c = choosePath(c, forks === 'smart' ? smartFork(c) : r.fork!.options[r.turn % r.fork!.options.length]!);
        if (c.raid?.stage === 'battle' && c.raid.context?.kind === 'boss' && c.raid.context.gate === 'final' && r.stage === 'roll') atFinal.push(hp0 / max);
        if (r.stage === 'roll' || r.stage === 'fork') { const d = (hp(c.raid?.heroes ?? []) - hp0) / max; if (c.raid) { if (d < 0) boardDmg -= d; else boardHeal += d; } }
      }
      n++; if (c.lastOutcome?.won) wins++;
    }
  }
  const net = (boardDmg - boardHeal + roomDmg) / n;
  return { winPct: 100 * wins / n, boardDmg: boardDmg / n, boardHeal: boardHeal / n, tileShare: net / (net + bossDmg / n), hpAtFinal: atFinal.reduce((a, b) => a + b, 0) / Math.max(1, atFinal.length) };
}

describe('v0.8 WP-01: the board decides the raid (probe)', () => {
  const seeds = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'].map(s => `exp-${s}`);
  it.skipIf(V2_ACTIVE)('heals at most half the board damage, arrives at the final boss bruised, and rewards smart forks', () => {
    const random = [1, 3].map(h => probe(h, seeds, 'random')), smart = [1, 3].map(h => probe(h, seeds, 'smart'));
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const summary = JSON.stringify({ random, smart });
    // The same probe on the pre-WP-01 build (4b522fb): heal ÷ damage 0.71 (1.28 at 1 h, 0.49 at 3 h), tile share 27%
    // (13% / 40%), HP at the final boss 69% (73% / 65%), smart forks +9.7 points (+1.4 / +18.1).
    // After (Burn-out campfires, party Winded, ambush, heroBase 1.9): 0.37 (0.54 / 0.27), 39% (28% / 51%), 62%, +10.4.
    expect(mean(random.map(p => p.boardHeal)) / mean(random.map(p => p.boardDmg)), summary).toBeLessThanOrEqual(0.5);
    // v08-int integration (20261223-claude-v08-int-bites-perf-001): the exploit fixes and staff banking change the 1 h/3 h
    // saves. On v08-int 99a8bc2 without WP-01 the same random-fork probe gives heal ÷ damage 0.88, tile share 19% (13% / 25%),
    // HP at the final boss 69%; with WP-01 merged 0.41, 34% (28% / 40%), 62%. WP-01 still adds ~15 points
    // of tile share (it added 12 on 4b522fb), from a lower base, so this guard is 0.33 rather than 0.35. No tuning changed.
    expect(mean(random.map(p => p.tileShare)), summary).toBeGreaterThanOrEqual(0.33);
    // H1 (20261226-claude-h1-012, the lead's ruling): ≤ 0.66 → ≤ 0.68. D1 mercy for first companies (each D1 loss softens
    // the next party, h1-012) on top of the coverFirst staffing (h1-001/003) and the converging Equip best (h1-011) moves
    // the probe's saves; measured 0.671 on 1h/3h. No board tuning changed.
    expect(mean(random.map(p => p.hpAtFinal)), summary).toBeLessThanOrEqual(0.68);
    // v08-int integration: smart forks beat random by +15.3 points on 99a8bc2 before WP-01 and by +6.9 after (on 4b522fb it
    // was +9.7 → +10.4), so this guard is 6. Flagged for Tommy: the ≥12-point brief target is further away on this base.
    // Lead ruling 2026-12-26 (Q2, 20261226-claude-v1-q2-030): the simulated player seats a short crew as the game does (coverFirst, simulate.ts seatPosts; H1's finding), H1's converging Equip best (h1-011) and H1's D1 mercy (h1-012): smart forks must still beat random, by ≥ 2.5 points (was 6; +4.86 with coverFirst, +2.8 with coverFirst and the mercy).
    expect(mean(smart.map(p => p.winPct)) - mean(random.map(p => p.winPct)), summary).toBeGreaterThanOrEqual(2.5);
  }, 300_000);
});
