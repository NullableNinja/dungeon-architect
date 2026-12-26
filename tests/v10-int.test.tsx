// @ts-ignore -- Node built-in; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { incidentsOpen, setStance, stancesOpen } from '../src/v04/engine/stances';
import { battleStanceOptions, chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../src/v04/engine/raid';
import { FEATURE_UNLOCKS, featureUnlock, isEarned, isUnlocked, setShowAllFeatures } from '../src/v04/engine/unlocks';
import { StaffPicker } from '../src/v04/ui/ManageDrawer';

/**
 * v0.10 battle controls on the v0.9.2 base (20261224-claude-v10-int-001): what the integration keeps from v0.9.1 and
 * v0.9.2 (view-only "Show all features", the rollout order, autopilot and stances), plus the small fixes that rode along.
 */
function opened(seed: string, cleared = 3): CompanyState {
  const c = newCompany(seed);
  const { firstSession: _f, ...d1 } = c.dungeons[0]!;
  const rest = Array.from({ length: cleared - 1 }, (_, i) => ({ ...newDungeon(c.seed, i + 2, 0), cleared: true }));
  return { ...c, dungeons: [{ ...d1, cleared: true }, ...rest] };
}
const showAll = (c: CompanyState) => setShowAllFeatures(c, true);
const fresh = (seed: string): CompanyState => { const c = newCompany(seed); return { ...c, counters: { ...c.counters, raids: 3 }, seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] }; };

describe('v0.10 on v0.9.2: "Show all features" stays view-only for battle controls', () => {
  it('stances and incidents follow the real schedule, whatever the toggle says', () => {
    const c = showAll(fresh('v10i-show'));
    expect(isUnlocked(c, 'stances')).toBe(true); // visible ...
    expect(stancesOpen(c)).toBe(false); // ... but the rules wait for Dungeon 3
    expect(incidentsOpen(c)).toBe(false);
    expect(() => setStance(c, 1, { kind: 'boss', gate: 'final' }, 'hold')).toThrow(/Dungeon 3/);
    expect('incidents' in startRaid(c, 1).raid!).toBe(false);
    expect(stancesOpen(opened('v10i-real', 3))).toBe(true);
    expect(incidentsOpen(opened('v10i-real1', 1))).toBe(true);
  });
  it('the battle intro offers no stances to a toggle-only company', () => {
    const c = showAll(fresh('v10i-intro'));
    let x = startRaid(c, 1);
    for (let g = 0; g < 200 && x.raid && x.raid.stage !== 'battle'; g++) {
      const r = x.raid;
      if (r.stage === 'roll') x = rollDie(x); else if (r.stage === 'fork') x = choosePath(x, r.fork!.options[0]!);
      else if (r.stage === 'pick') x = pickOffer(x, r.offer![0]!); else if (r.stage === 'build') x = chooseBuild(x, 0); else if (r.stage === 'memo') x = chooseMemo(x, 0);
    }
    expect(x.raid?.stage).toBe('battle');
    expect(battleStanceOptions(x)).toEqual([]);
  });
  it('Manage shows the stance row as a locked preview until Dungeon 3 is cleared', () => {
    const post = { kind: 'boss', gate: 'final' } as const;
    const html = renderToStaticMarkup(<StaffPicker company={showAll(fresh('v10i-ui'))} act={() => {}} n={1} post={post} onDone={() => {}} />);
    expect(html).toContain('v10-stance-row');
    expect(html).toMatch(/data-preview="stances"[^>]*inert/);
    const real = renderToStaticMarkup(<StaffPicker company={opened('v10i-ui2', 3)} act={() => {}} n={1} post={post} onDone={() => {}} />);
    expect(real).toContain('v10-stance-row');
    expect(real).not.toContain('data-preview="stances"');
  });
});

describe('v0.10 on v0.9.2: the rollout order', () => {
  it('incidents after Dungeon 1, stances after Dungeon 3, beside Red Tape, Remodel and room levels', () => {
    const ids = FEATURE_UNLOCKS.map(f => f.id);
    expect(featureUnlock('incidents').rule).toEqual({ kind: 'cleared', dungeon: 1 });
    expect(featureUnlock('stances').rule).toEqual({ kind: 'cleared', dungeon: 3 });
    expect(featureUnlock('red_tape').rule).toMatchObject({ kind: 'cleared', dungeon: 2 });
    // v0.10 R-011 (20261224-claude-v10-balance-001): the Dungeon 4 bundle split; the Board mid-D4, room levels at the
    // D4 clear, Remodel mid-D5.
    expect(featureUnlock('room_levels').rule).toMatchObject({ kind: 'cleared', dungeon: 4 });
    expect(featureUnlock('remodel').rule).toMatchObject({ kind: 'wins', dungeon: 5 });
    // Listed in the order they open.
    expect(ids.indexOf('incidents')).toBeLessThan(ids.indexOf('red_tape'));
    expect(ids.indexOf('stances')).toBeLessThan(ids.indexOf('room_levels'));
    expect(ids.indexOf('room_levels')).toBeLessThan(ids.indexOf('remodel'));
    expect(isEarned(opened('v10i-ro', 2), 'stances')).toBe(false);
  });
});

describe('v0.10 on v0.9.2: lead decisions', () => {
  it('autopilot keeps each post\'s chosen stance and fights in it', () => {
    let c = setStance(opened('v10i-auto'), 1, { kind: 'boss', gate: 'final' }, 'hold');
    c = setStance(c, 1, { kind: 'boss', gate: 'mini' }, 'allout');
    const stances: string[] = [];
    let x = startRaid(c, 1);
    for (let g = 0; g < 600 && x.raid; g++) {
      const r = x.raid;
      if (r.stage === 'battle') { if (r.context?.kind === 'boss') stances.push(`${r.context.gate}:${r.battle!.stance ?? 'balanced'}`); x = resolveRaidBattle(x); }
      else if (r.stage === 'roll') x = rollDie(x); else if (r.stage === 'fork') x = choosePath(x, r.fork!.options[0]!);
      else if (r.stage === 'pick') x = pickOffer(x, r.offer![0]!); else if (r.stage === 'build') x = chooseBuild(x, 0); else if (r.stage === 'memo') x = chooseMemo(x, 0);
    }
    expect(x.dungeons[0]!.stances).toEqual({ 'boss:final': 'hold', 'boss:mini': 'allout' });
    for (const s of stances) {
      if (s.startsWith('final:')) expect(s).toBe('final:hold');
      if (s.startsWith('mini:')) expect(s).toBe('mini:allout');
    }
    expect(stances.length).toBeGreaterThan(0);
  });
  it('the 2.6 s intro pause and the 3-incident cap stay', async () => {
    const { introWaitMs } = await import('../src/v04/ui/BattleControls');
    const { INCIDENT_MAX, INCIDENT_EVERY } = await import('../src/v04/engine/battleControls');
    expect(introWaitMs(1)).toBe(2600);
    expect(INCIDENT_MAX).toBe(3);
    expect(INCIDENT_EVERY).toBe(5);
  });
  it('the battle intro waits while a drawer or the away sheet is open', () => {
    const raidView = readFileSync('src/v04/ui/RaidView.tsx', 'utf8');
    expect(raidView).toMatch(/<BattleIntro[^>]*hold=\{drawerOpen\}/);
  });
});

// ---------- Rex fuzz F1: temps over capacity ----------
import { capacity, dungeonOf, fitTemps, postKey, postsOf, tempsAt, type DungeonState } from '../src/v04/engine/dungeon';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { swapTiles } from '../src/v04/engine/franchise';
import { switchDivision } from '../src/v04/engine/divisions';
import { announceUnlocks } from '../src/v04/engine/unlocks';
const realAt = (d: DungeonState, post: ReturnType<typeof postsOf>[number]) => (post.kind === 'boss' ? d.bosses[post.gate] : d.rooms[String(post.tile)] ?? []);
/** The rex-fuzz invariant: stored temps plus monsters never exceed a post's desks. */
const overCapacity = (c: CompanyState, list = c.dungeons) => list.flatMap(d => postsOf(d).filter(p => realAt(d, p).length + (d.temps?.[postKey(p)] ?? 0) > capacity(d, p, c)).map(p => `${d.n}/${postKey(p)}`));
const tempsSave = () => readFileSync('tests/fixtures/saves/state-temps.json', 'utf8');
const mutate = (text: string, fn: (company: any) => void) => { const env = JSON.parse(text); fn(env.company); return JSON.stringify(env); };

describe('Rex F1: temps never exceed a post\'s desks', () => {
  it('save repair sends home the temps a post has no desk for (huge counts included)', () => {
    for (const k of [1e308, 2 ** 53, 7]) {
      const c = decodeSave(mutate(tempsSave(), co => { co.dungeons[0].temps['room:17'] = k; co.dungeons[0].temps['boss:mid'] = k; }));
      expect(overCapacity(c), String(k)).toEqual([]);
      const d = c.dungeons[0]!;
      expect(d.temps!['room:17']).toBe(capacity(d, { kind: 'room', tile: 17 }, c) - realAt(d, { kind: 'room', tile: 17 }).length);
      expect(d.temps!['room:1']).toBe(1); // untouched where it fits
    }
  });
  it('save repair drops temps on keys that are not posts of this dungeon', () => {
    const c = decodeSave(mutate(tempsSave(), co => { co.dungeons[0].temps['room:2'] = 1; co.dungeons[0].temps['boss:nope'] = 1; co.dungeons[0].temps['junk'] = 3; }));
    expect(Object.keys(c.dungeons[0]!.temps!).sort()).toEqual(['boss:mid', 'boss:mini', 'room:1', 'room:10', 'room:11', 'room:13', 'room:17']);
  });
  it('save repair: monsters moved off a shrunken desk take a temp\'s desk, and that temp goes home', () => {
    // Four monsters on the 3-desk Dungeon Heart: repair moves the extra one to the next free desk (mid boss, 2 temps).
    const base = decodeSave(tempsSave());
    const owned = base.monsters.map(m => m.uid);
    const text = mutate(tempsSave(), co => { co.monsters.push({ ...co.monsters[0], uid: 'm:99' }); co.dungeons[0].bosses.final = [...owned, 'm:99']; co.dungeons[0].temps['boss:mid'] = capacity(base.dungeons[0]!, { kind: 'boss', gate: 'mid' }, base); });
    const c = decodeSave(text);
    expect(c.dungeons[0]!.bosses.mid).toEqual(['m:99']); // moved off the full Heart onto a desk a temp held
    expect(c.dungeons[0]!.temps!['boss:mid']).toBe(capacity(c.dungeons[0]!, { kind: 'boss', gate: 'mid' }, c) - 1);
    expect(overCapacity(c)).toEqual([]);
  });
  it('golden saves are unchanged by the clamp (they never had extra temps)', () => {
    const c = decodeSave(tempsSave());
    expect(decodeSave(encodeSave(c))).toStrictEqual(c);
    expect(c.dungeons[0]!.temps).toEqual({ 'boss:mid': 2, 'boss:mini': 1, 'room:1': 1, 'room:10': 1, 'room:11': 1, 'room:13': 1, 'room:17': 1 });
  });
  it('fitTemps keeps what fits, sends the rest home, and leaves a dungeon with nothing extra as it was', () => {
    const c = decodeSave(tempsSave());
    const d = c.dungeons[0]!;
    expect(fitTemps(d, c)).toBe(d);
    const over: DungeonState = { ...d, temps: { ...d.temps!, 'room:1': 9 } };
    const fitted = fitTemps(over, c);
    expect(fitted.temps!['room:1']).toBe(tempsAt(over, { kind: 'room', tile: 1 }, c));
    const none = fitTemps({ ...d, temps: { 'room:2': 4 } }, c);
    expect('temps' in none).toBe(false);
  });
  it('the moment a plan changes (Remodel) or a track comes back (division switch), extra temps go home', () => {
    const start = announceUnlocks(decodeSave(tempsSave()), ['remodel']);
    const over = (x: CompanyState): CompanyState => ({ ...x, dungeons: x.dungeons.map(d => (d.n === 1 ? { ...d, temps: { ...d.temps!, 'room:1': 50, 'room:10': 50 } } : d)) });
    const swapped = swapTiles({ ...over(start), raid: null }, 1, 1, 10);
    expect(overCapacity(swapped)).toEqual([]);
    expect(tempsAt(dungeonOf(swapped, 1), { kind: 'room', tile: 10 }, swapped)).toBe(tempsAt(dungeonOf(start, 1), { kind: 'room', tile: 1 }, start));
    // A parked track over capacity (desks changed while it was parked) is fitted as it comes back.
    const opened = { ...start, raid: null, buyouts: 1 };
    const away = switchDivision(opened, 'postal', 0);
    const parked = { ...away, divisions: { ...away.divisions, hq: over({ ...away, dungeons: away.divisions!.hq! }).dungeons } };
    const back = switchDivision(parked, 'hq', 0);
    expect(overCapacity(back)).toEqual([]);
  });
});

// ---------- the Fine-Tuning card opens with the Fine-Tuning row (rank 2) ----------
import { EXPLAINERS } from '../src/v04/ui/help/handbook';
import { explainerDue, nextExplainer, LEGACY_SCREEN_EXPLAINERS } from '../src/v04/ui/help/seen';
import { strategyBoardVisible } from '../src/v04/ui/StrategyBoard';
describe('Fine-Tuning explainer at rank 2', () => {
  const rank = (r: number, seed = 'ft') => ({ ...opened(seed, 1), rank: r, counters: { ...newCompany(seed).counters, raids: 6 }, seen: ['orientation', 'unlocks:baseline', 'managers', 'forge', 'treasury'] });
  it('is due the moment the row is: rank 2, before the Strategy Board lanes open', () => {
    expect(isEarned(rank(2), 'strategy_board')).toBe(false);
    expect(strategyBoardVisible(rank(2))).toBe(true);
    expect(explainerDue(rank(2), 'soul_tuning')).toBe(true);
    expect(nextExplainer(rank(2), LEGACY_SCREEN_EXPLAINERS.company)).toBe('soul_tuning');
  });
  it('not before rank 2, and only once', () => {
    expect(strategyBoardVisible(rank(1))).toBe(false);
    expect(explainerDue(rank(1), 'soul_tuning')).toBe(false);
    expect(explainerDue({ ...rank(2), seen: [...rank(2).seen, 'soul_tuning'] }, 'soul_tuning')).toBe(false);
  });
  it('says the rest of the board opens after Dungeon 3, within the handbook limit', () => {
    expect(EXPLAINERS.soul_tuning.body).toMatch(/rest of the (Strategy )?Board opens after Dungeon 3/i);
    expect(EXPLAINERS.soul_tuning.body.length).toBeLessThanOrEqual(220);
    const json = { ...JSON.parse(readFileSync('src/v04/content/help/handbook-text.json', 'utf8')), ...JSON.parse(readFileSync('src/v04/content/help/handbook-pages.json', 'utf8')) } /* v1.0 S6: handbook.json in two parts */;
    expect(json.explainers.find((x: { id: string }) => x.id === 'soul_tuning').body).toMatch(/after Dungeon 3/);
  });
});

// ---------- gold past 2^53: display and cost checks (property test) ----------
import { createRng } from '../src/engine/rng';
import { abbreviate, fullAmount } from '../src/v04/engine/format';
import { addTrap, hireManager, levelUpManager, upgradeTile, hireTemps } from '../src/v04/engine/dungeon';
import { buyAttribute, buySoulLevel, grantItem, hire, levelItem, promote } from '../src/v04/engine/actions';
import { attributeCost, rankCap } from '../src/v04/engine/economy';
import { openChest, type ChestId } from '../src/v04/engine/treasury';
import { BRANCHES, buyTalent } from '../src/v04/engine/talents';
import { CORES, SUBS, TRAP_IDS } from '../src/v04/engine/types';
import { CONTENT } from '../src/v04/engine/content';
import { maxCost } from '../src/v04/ui/CompanyScreen';
import { remodelPreview } from '../src/v04/engine/remodel';
import { V2_ACTIVE } from './econGate';
const HUGE_GOLD = [2 ** 53, 2 ** 53 + 2, 2 ** 60, 1e18, 3.7e24, 1e50, 1e100];
const unabbreviate = (s: string): number => {
  const m = /^(-?)(\d+(?:\.\d{1,2})?)([A-Za-z]*)$/.exec(s)!;
  const named = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc']; // E9: the long-scale names from 1e15
  const tier = named.includes(m[3]!) ? named.indexOf(m[3]!) : named.length + (m[3]!.charCodeAt(0) - 97) * 26 + (m[3]!.charCodeAt(1) - 97);
  return (m[1] ? -1 : 1) * Number(m[2]) * 10 ** (tier * 3);
};
describe('gold past 2^53', () => {
  it('abbreviate is short, finite-looking and within 5% for every size from 1K to 1e300 (and monotone)', () => {
    const rng = createRng('v10i-abbr', 'p');
    let last = -1, lastValue = 0;
    const values = Array.from({ length: 4000 }, () => 10 ** (3 + rng.nextFloat() * 297)).concat(HUGE_GOLD).sort((a, b) => a - b);
    for (const v of values) {
      const s = abbreviate(v);
      expect(s, String(v)).toMatch(/^\d{1,3}(\.\d{1,2})?[A-Za-z]{0,2}$/); // E9: 3 significant digits from 1e15
      expect(s).not.toMatch(/e\+|NaN|Infinity/);
      const back = unabbreviate(s);
      expect(Math.abs(back - v) / v, `${v} -> ${s}`).toBeLessThan(0.05);
      if (v > lastValue) { expect(back, `${lastValue} < ${v}`).toBeGreaterThanOrEqual(last); last = back; lastValue = v; }
    }
  });
  it('fullAmount groups digits while exact and abbreviates past 2^53', () => {
    expect(fullAmount(1234567)).toBe('1,234,567');
    expect(fullAmount(2 ** 53 - 1)).toBe('9,007,199,254,740,991');
    for (const v of HUGE_GOLD.slice(1)) { expect(fullAmount(v)).toBe(abbreviate(v)); expect(fullAmount(v)).not.toMatch(/e\+/); }
  });
  it.skipIf(V2_ACTIVE)('MAX on the Company tab reports what it really spends, even when the wallet is too big to notice', () => {
    for (const gold of HUGE_GOLD) {
      const c = { ...opened('v10i-max'), rank: 5, gold };
      const max = maxCost(c, 'might');
      expect(max.levels, String(gold)).toBe(rankCap(5) - c.attributes.might);
      let sum = 0; for (let l = c.attributes.might + 1; l <= rankCap(5); l++) sum += attributeCost(l, 5);
      expect(max.gold, String(gold)).toBe(sum);
    }
  });
  it('a cost check never lets gold go negative, NaN or infinite, and never refuses what the wallet covers', () => {
    type Step = (c: CompanyState, r: ReturnType<typeof createRng>) => CompanyState;
    const pick = <T,>(r: ReturnType<typeof createRng>, xs: readonly T[]) => xs[Math.floor(r.nextFloat() * xs.length)]!;
    const steps: [string, Step][] = [
      ['hire', (c, r) => hire(c, Math.floor(r.nextFloat() * 3))],
      ['attribute', (c, r) => buyAttribute(c, pick(r, CORES))],
      ['promote', c => promote(c)],
      ['upgrade', (c, r) => upgradeTile(c, 1, Math.floor(r.nextFloat() * c.dungeons[0]!.tiles.length))],
      ['trap', (c, r) => addTrap(c, 1, Math.floor(r.nextFloat() * c.dungeons[0]!.tiles.length), pick(r, TRAP_IDS))],
      ['manager', c => hireManager(c, 1, 0)], ['manager level', c => levelUpManager(c, 1)],
      ['soul level', (c, r) => buySoulLevel(c, pick(r, SUBS))],
      ['talent', (c, r) => buyTalent(c, pick(r, BRANCHES).id)],
      ['chest', (c, r) => openChest(c, pick(r, ['supply', 'rare', 'legendary'] as ChestId[])).company],
      ['level item', (c, r) => (c.inventory.length ? levelItem(c, pick(r, c.inventory).uid) : grantItem(c, CONTENT.gear[0]!.id, 'common', 1))],
      ['temps', c => hireTemps(c, 1)],
    ];
    const ok = (x: number) => Number.isFinite(x) && x >= 0;
    for (const gold of HUGE_GOLD) for (let s = 0; s < 4; s++) {
      const r = createRng(`v10i-gold-${gold}-${s}`, 'p');
      let c: CompanyState = announceUnlocks({ ...opened(`v10i-g${s}`, 3), rank: 4, gold, souls: gold, bones: gold, gems: 1e6 }, ['temp_agency', 'traps', 'treasury', 'forge', 'strategy_board']);
      for (let i = 0; i < 80; i++) {
        const [name, step] = pick(r, steps);
        let next: CompanyState;
        try { next = step(c, r); } catch (e) { expect((e as Error).constructor, `${name}: ${(e as Error).message}`).toBe(Error); continue; }
        for (const k of ['gold', 'souls', 'bones', 'gems'] as const) expect(ok(next[k]), `${name} ${k}=${next[k]}`).toBe(true);
        if (name === 'attribute') expect(next.gold).toBeLessThanOrEqual(c.gold);
        c = next;
      }
      // Whatever the wallet covers is bought: an attribute level at its exact price succeeds and leaves gold >= 0.
      const core = CORES.find(k => c.attributes[k] < rankCap(c.rank));
      if (core) {
        const price = attributeCost(c.attributes[core] + 1, c.rank);
        const exact = buyAttribute({ ...c, gold: price }, core);
        expect(exact.gold).toBe(0);
        expect(() => buyAttribute({ ...c, gold: price * (1 - 1e-15) - 1 }, core)).toThrow(/Not enough gold/);
      }
    }
  });
  it('a price that is not a finite number is refused, never charged', () => {
    const c = { ...opened('v10i-nan'), gold: 1e18 };
    // A corrupt price (NaN) is refused before any charge (it used to pass `gold < NaN` and charge NaN).
    expect(() => buyAttribute({ ...c, attributes: { ...c.attributes, might: Number.NaN } }, 'might')).toThrow(/off the books/);
  });
  it('the Remodel review shows the real price with a huge wallet', () => {
    const base = announceUnlocks({ ...opened('v10i-rm', 4), raid: null }, ['remodel']);
    const d = base.dungeons[0]!;
    // Clear a few tiles to corridors, then buy components until the permits run out and one costs gold.
    type Op = Parameters<typeof remodelPreview>[2][number];
    let ops: Op[] = [];
    const corridors = d.tiles.map((t, i) => (i > 0 && t.kind === 'corridor' ? i : -1)).filter(i => i > 0);
    for (let i = 1; i < d.tiles.length && corridors.length < 4; i++) {
      if (d.tiles[i]!.kind === 'corridor') continue;
      const next: Op[] = [...ops, { op: 'remove', slot: i }];
      if (remodelPreview({ ...base, gold: 1e9 }, 1, next).ok) { ops = next; corridors.push(i); }
    }
    const ids = ['card_shrine', 'break_room', 'records', 'furnace'] as const;
    for (const [k, slot] of corridors.entries()) {
      const next: Op[] = [...ops, { op: 'buy', id: ids[k % ids.length]!, slot }];
      const p = remodelPreview({ ...base, gold: 1e9 }, 1, next);
      if (!p.ok) continue;
      ops = next;
      if (p.gold < 0) break;
    }
    const small = remodelPreview({ ...base, gold: 1e9 }, 1, ops);
    const huge = remodelPreview({ ...base, gold: 1e20 }, 1, ops);
    expect(small.gold).toBeLessThan(0);
    expect(small.ok && huge.ok).toBe(true);
    expect(huge.gold).toBe(small.gold);
  });
});
