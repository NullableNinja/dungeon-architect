// @vitest-environment jsdom
// Package D §7 (prototype 05): the reward ladder. Rarity picks the tier, a big amount steps it up, game-started B/H are
// capped at one a minute, every tier has its total, skip rule, haptic and sound, and the existing ceremonies use it.
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isShort, LADDER, ladderBeats, ladderCues, ladderGate, ladderMs, ladderRoot, M_SHORT_MS, resetLadderGate, tierFor, useLadder, type Tier } from '../src/v04/ui/system/ladder';
import { ladderTimeline, rewardTier } from '../src/v04/ui/reward/RewardReveal';
import { lootStepMs, lootTier } from '../src/v04/ui/LootCeremony';
import { setMotionChoice } from '../src/v04/ui/system/feel';
import type { RewardMoment } from '../src/v04/ui/reward/moments';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { resetLadderGate(); setMotionChoice(null); vi.useRealTimers(); });

describe('the tier is a pure function of rarity and amount', () => {
  it('rarity picks it: common and uncommon M, rare and epic B, legendary and up H', () => {
    expect(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'absurd'].map(r => tierFor({ rarity: r }))).toEqual(['M', 'M', 'B', 'B', 'H', 'H', 'H']);
  });
  it('no rarity: S for less than a minute of income, else M; more than 10 minutes of income steps up one tier', () => {
    expect(tierFor({ amount: 27, incomePerMin: 100 })).toBe('S');
    expect(tierFor({ amount: 500, incomePerMin: 100 })).toBe('M');
    expect(tierFor({ amount: 1_001, incomePerMin: 100 })).toBe('B');
    expect(tierFor({ rarity: 'rare', amount: 5_000, incomePerMin: 100 })).toBe('H');
    expect(tierFor({ rarity: 'legendary', amount: 1e9, incomePerMin: 1 })).toBe('H'); // H is the top
  });
  it('floor and cap', () => {
    expect(tierFor({ amount: 1, incomePerMin: 100, floor: 'M' })).toBe('M');
    expect(tierFor({ rarity: 'mythic', cap: 'M' })).toBe('M');
  });
  it('commons are M-short (0.8 s) and keep their chits; totals are 0.7, 1.2, 2.2 and 3.6 s', () => {
    expect(isShort('M', 'common')).toBe(true);
    expect(isShort('M', 'rare')).toBe(false);
    expect(ladderMs('M', { short: true })).toBe(M_SHORT_MS);
    expect((['S', 'M', 'B', 'H'] as Tier[]).map(t => ladderMs(t))).toEqual([700, 1200, 2200, 3600]);
    expect(LADDER.M.chits).toBeGreaterThan(0);
    expect([LADDER.S.skipFrom, LADDER.M.skipFrom, LADDER.B.skipFrom, LADDER.H.skipFrom]).toEqual([null, 300, 500, 800]);
  });
});

describe('the 60 s cap on big ceremonies the game started', () => {
  it('steps a second game-started B or H down to M inside a minute; the player always keeps the tier', () => {
    expect(ladderGate('B', { caused: false, now: 0 })).toBe('B');
    expect(ladderGate('H', { caused: false, now: 30_000 })).toBe('M');
    expect(ladderGate('H', { caused: true, now: 31_000 })).toBe('H');
    expect(ladderGate('B', { caused: false, now: 92_000 })).toBe('B');
    expect(ladderGate('M', { caused: false, now: 92_001 })).toBe('M');
  });
});

describe('beats and cues', () => {
  it('B: the burst at 800, items 150 ms apart, then the gains; H: the slam at 520, confetti, gains from 1,900', () => {
    const b = ladderBeats('B', { items: 3, amounts: 1 });
    expect([b.burstAt, b.itemsAt, b.step]).toEqual([800, 800, 150]);
    expect(b.tallyAt).toBe(800 + 3 * 150 + 100);
    expect(b.done).toBeGreaterThanOrEqual(2200);
    const h = ladderBeats('H', { items: 1 });
    expect([h.burstAt, h.tallyAt]).toEqual([520, 1900]);
    expect(h.done).toBe(3600);
  });
  it('S makes a tick only when the player caused it; M claims and ticks; B and H have their own plans', () => {
    expect(ladderCues('S', ladderBeats('S'), 'common', { caused: false })).toEqual([]);
    expect(ladderCues('S', ladderBeats('S')).map(c => c[1])).toEqual(['coin_tick']);
    expect(ladderCues('M', ladderBeats('M'), 'common', { gold: true }).map(c => c[1])).toContain('claim');
    expect(ladderCues('B', ladderBeats('B')).map(c => c[1])).toContain('foil_flash');
    expect(ladderCues('H', ladderBeats('H')).map(c => c[1])).toEqual(expect.arrayContaining(['review_stamp', 'jackpot']));
  });
  it('ladderRoot gives a ceremony its class, tier and length', () => {
    expect(ladderRoot('B')).toEqual({ className: 'ds-ladder', 'data-tier': 'B', style: { '--lad-ms': '2200ms' } });
  });
});

describe('the existing ceremonies on the ladder', () => {
  const base = { key: 'k', title: 'T' } as const;
  it('reward moments: commons shorter, rares bigger, a named tier wins', () => {
    const common: RewardMoment = { ...base, kind: 'chest', rarity: 'common', items: [{ uid: 'a', defId: 'x', rarity: 'common', name: 'A' }] };
    const rare: RewardMoment = { ...common, rarity: 'rare' };
    const legend: RewardMoment = { ...common, rarity: 'legendary' };
    expect(rewardTier(common)).toEqual({ tier: 'M', short: true });
    expect(rewardTier(rare)).toEqual({ tier: 'B', short: false });
    expect(rewardTier({ ...common, tier: 'H' }).tier).toBe('H');
    expect(rewardTier({ ...base, kind: 'claim' }).tier).toBe('M'); // no rarity: at least M
    const c = ladderTimeline(common, 'M', true), r = ladderTimeline(rare, 'B', false), l = ladderTimeline(legend, 'H', false);
    expect(c.t.done).toBe(800); // was the full natural length
    expect(c.natural.done).toBeGreaterThan(c.t.done);
    expect(r.t.done).toBeGreaterThanOrEqual(2200);
    expect(l.t.done).toBe(3600);
    expect(c.t.itemsAt / c.t.done).toBeCloseTo(c.natural.itemsAt / c.natural.done); // the same shape, rescaled
  });
  it('the statement loot: a loss is S, a win M (M-short with no gear); the door walks over 60% of it', () => {
    expect(lootTier(false, 0).tier).toBe('S');
    expect(lootTier(true, 2)).toEqual({ tier: 'M', short: false });
    expect(lootTier(true, 0)).toEqual({ tier: 'M', short: true });
    expect(lootStepMs(true, 2, 4)).toBe(240);
    expect(lootStepMs(false, 0, 2)).toBe(420);
  });
});

describe('useLadder: skip rules', () => {
  function Probe({ tier, onRun }: { tier: Tier; onRun: (r: ReturnType<typeof useLadder>) => void }) {
    onRun(useLadder(tier, { key: tier }));
    return null;
  }
  it('M can be skipped from 300 ms and is done at 1,200; S is never skippable', async () => {
    vi.useFakeTimers();
    setMotionChoice('full');
    let run!: ReturnType<typeof useLadder>;
    const host = document.createElement('div');
    const root = createRoot(host);
    await rAct(async () => root.render(<Probe tier="M" onRun={r => { run = r; }} />));
    expect(run.canSkip).toBe(false);
    expect(run.tap()).toBe(false);
    await rAct(async () => { vi.advanceTimersByTime(300); });
    expect(run.canSkip).toBe(true);
    await rAct(async () => { vi.advanceTimersByTime(900); });
    expect(run.done).toBe(true);
    await rAct(async () => root.render(<Probe tier="S" onRun={r => { run = r; }} />));
    expect(run.canSkip).toBe(false);
    await rAct(async () => root.unmount());
  });
  it('reduced motion starts at the end state', async () => {
    setMotionChoice('reduced');
    let run!: ReturnType<typeof useLadder>;
    const root = createRoot(document.createElement('div'));
    await rAct(async () => root.render(<Probe tier="H" onRun={r => { run = r; }} />));
    expect(run.done && run.skipped).toBe(true);
    await rAct(async () => root.unmount());
  });
});
