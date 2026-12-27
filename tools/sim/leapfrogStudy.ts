/**
 * v1.0 Q2: "two sides" with E9's leapfrog caps (behind `leapfrog`, which needs `rivalLadder`), played by the realistic
 * player for the lead's guards (2026-12-27):
 *  1. each side leads 25–75% of active time;
 *  2. no stall (re-ruled with the dungeon gate): the held side always has a playable action (no 30 min of play without
 *     progress on either side), and a wait for a step is at most 2 h of play;
 *  3. |villain steps − hero steps| ≤ 2 at every sample (villain = deepest dungeon cleared; hero = the step at the first
 *     trip + 10th-level ladder milestones; E9's capSteps).
 * Built on the ladder study (a trip every 10 min, the lead's driver). After every trip the player invests in the hero
 * (Q2's driver, sent to E9): trains while it can and the price is ≤ 25% of the gold held; forges an item for each empty
 * slot at the best rarity priced ≤ 25% of the gold; upgrades the lowest-level worn item while the price is ≤ 15% of the
 * gold. The villain side is marcus's own player. Progress events: villain = a raid won at the frontier dungeon; hero = a
 * ladder level cleared for the first time.
 */
import { POLICIES } from './marcus';
import { ladderStudy, type LadderStudy } from './rivalLadderStudy';
import type { CompanyState } from '../../src/v04/engine/company';
import { setFeature } from '../../src/v04/engine/features';
import { deepestCleared } from '../../src/v04/engine/buyout';
import { stationedIn } from '../../src/v04/engine/dungeon';
import { heroLevel, equipHero, forgeHeroGear, heroForgeCost, heroGear, heroGearChoices, heroOf, heroTrainCost, heroUpgradeCost, trainHero, upgradeHeroGear } from '../../src/v04/engine/heroRoster';
import { heroCanTrain, sideCaps, type Leader } from '../../src/v04/engine/leapfrogView';

const AGENT = 'ladder-mage';
const SLOTS = ['weapon', 'armor', 'trinket'] as const;
const RARITIES = ['absurd', 'mythic', 'legendary', 'epic', 'rare', 'uncommon', 'common'] as const;
const LF = 'leapfrog' as Parameters<typeof setFeature>[0];

/** E9's asks (2026-12-27): the top monster level, the median posted (stationed) monster level and the frontier dungeon. */
export interface LeapSample { h: number; villain: number; hero: number; leading: Leader; heroesCapped: boolean; monstersCapped: boolean; expansionHeld: boolean; started: boolean; topLevel: number; postedMedian: number; frontier: number; monsterCap: number }
export interface LeapStudy {
  seed: string; hours: number; ladder: LadderStudy; samples: LeapSample[];
  /** Share of active time (from the first trip) each side led, and was even. */
  leadShare: { villains: number; heroes: number; even: number };
  /** The longest wait, in hours of active play, from a moment one side was capped to the other side's next step. */
  /**
   * The longest stretch of active play with no progress on either side (lead, 2026-12-27: a trip, a raid won, a hero
   * training or gear buy, a hire or merge), and, for information, the waits from a capped moment to the other side's step.
   */
  maxStallH: { any: number; whileHeroesCapped: number; whileMonstersCapped: number };
  /**
   * Lead, 2026-12-27 (with the dungeon gate approved): the longest wait, in hours of active play, from a moment a side is
   * held to the step that lifts it. Heroes held at their cap wait for the next dungeon clear; the villains (monsters at
   * the cap, or the next frontier held by E9's gate, `sideCaps().capped.expansion`) wait for the next hero step.
   */
  maxWaitH: number;
  /** How many times the side ahead changed (villains ↔ heroes; stretches of 'even' in between don't count), from the first trip. */
  leadChanges: number;
  /** The largest |villain − hero| at any sample after the first trip. */
  maxGap: number;
  heroLevelEnd: number; trained: number; forged: number; upgrades: number;
  /** Active hours at each new deepest dungeon cleared, and the minutes between consecutive clears (E9's ask for option (b)). */
  clearsH: number[]; minutesBetweenClears: number[];
}

/** The hero investments after a trip (Q2's driver). */
function invest(c0: CompanyState, counts: { trained: number; forged: number; upgrades: number }): CompanyState {
  let c = c0;
  const safely = (f: () => CompanyState) => { try { c = f(); return true; } catch { return false; } };
  for (let g = 0; g < 200 && heroCanTrain(c, AGENT) && heroTrainCost(c, AGENT) <= 0.25 * c.gold; g++) { if (!safely(() => trainHero(c, AGENT))) break; counts.trained += 1; }
  const choices = heroGearChoices();
  for (const slot of SLOTS) {
    if (heroOf(c, AGENT).gear?.[slot]) continue;
    const rarity = RARITIES.find(r => heroForgeCost(c, r) <= 0.25 * c.gold);
    const defId = choices[slot]?.[0];
    if (!rarity || !defId) continue;
    const before = new Set(heroGear(c).map(i => i.uid));
    if (!safely(() => forgeHeroGear(c, defId, rarity))) continue;
    counts.forged += 1;
    const made = heroGear(c).find(i => !before.has(i.uid));
    if (made) safely(() => equipHero(c, AGENT, slot, made.uid));
  }
  for (let g = 0; g < 200; g++) {
    const worn = Object.values(heroOf(c, AGENT).gear ?? {});
    const item = heroGear(c).filter(i => worn.includes(i.uid)).sort((a, b) => a.level - b.level)[0];
    if (!item || heroUpgradeCost(c, item) > 0.15 * c.gold) break;
    if (!safely(() => upgradeHeroGear(c, item.uid))) break;
    counts.upgrades += 1;
  }
  return c;
}

export function leapfrogStudy(seed: string, hours = 40, everyMin = 10): LeapStudy {
  setFeature(LF, true);
  const samples: LeapSample[] = [], villainEvents: number[] = [], heroEvents: number[] = [], clearsH: number[] = [], progress: number[] = [];
  let lastHires = 0, lastMerges = 0;
  const counts = { trained: 0, forged: 0, upgrades: 0 };
  let deepest = 0, heroLevelEnd = 0;
  const player = POLICIES.real!.o;
  try {
    const ladder = ladderStudy(seed, hours, everyMin, {
      ...player,
      onRaid: (c, n, won, h) => {
        player.onRaid?.(c, n, won, h);
        if (won && n > deepest) villainEvents.push(h);
        if (won) progress.push(h);
        const d = deepestCleared(c);
        if (d > deepest) clearsH.push(h);
        deepest = Math.max(deepest, d);
      },
    }, {
      afterTrip: (c, h) => { const before = counts.trained + counts.forged + counts.upgrades; const out = invest(c, counts); if (counts.trained + counts.forged + counts.upgrades > before) progress.push(h); return out; },
      sample: (c, h) => {
        const s = sideCaps(c);
        const hires = c.stats?.hires ?? 0, merges = c.stats?.merges ?? 0;
        if (hires > lastHires || merges > lastMerges) progress.push(h);
        lastHires = hires; lastMerges = merges;
        const posted = c.dungeons.flatMap(d => stationedIn(d)).map(uid => c.monsters.find(m => m.uid === uid)?.level ?? 0).sort((a, b) => a - b);
        const frontier = (c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!).n;
        samples.push({ h, villain: s.steps.villain, hero: s.steps.hero, leading: s.leading, heroesCapped: s.capped.heroes, monstersCapped: s.capped.monsters, expansionHeld: !!(s.capped as { expansion?: boolean }).expansion, started: c.rivalLadder?.lfBase !== undefined,
          topLevel: Math.max(0, ...c.monsters.map(m => m.level)), postedMedian: posted.length ? posted[posted.length >> 1]! : 0, frontier, monsterCap: s.monsterCap });
        heroLevelEnd = heroLevel(c, AGENT);
      },
    });
    // Hero progress events: a ladder level cleared for the first time.
    let best = 0;
    for (const t of ladder.trips) if (t.won && t.level > best) { best = t.level; heroEvents.push(t.h); }
    const live = samples.filter(x => x.started);
    const t0 = live[0]?.h ?? hours;
    const share = { villains: 0, heroes: 0, even: 0 };
    for (let i = 0; i < live.length; i++) { const dt = (live[i + 1]?.h ?? hours) - live[i]!.h; if (dt > 0) share[live[i]!.leading] += dt; }
    const span = Math.max(1e-9, hours - t0);
    for (const t of ladder.trips) progress.push(t.h); // every trip adds agent days (XP)
    // Measured from the first trip, when leapfrog starts (before it the game is today's, with nothing held).
    const open = ladder.trips[0]?.h ?? hours;
    const ev = [open, ...[...new Set(progress)].filter(t => t >= open)].sort((a, b) => a - b);
    let any = 0;
    for (let i = 1; i < ev.length; i++) any = Math.max(any, ev[i]! - ev[i - 1]!);
    any = Math.max(any, hours - ev.at(-1)!);
    const nextAfter = (events: number[], t: number) => events.find(e => e > t) ?? hours;
    // Step times: a new deepest dungeon cleared (villain), a rise in E9's hero step (hero).
    const heroSteps: number[] = [];
    for (let i = 1; i < live.length; i++) if (live[i]!.hero > live[i - 1]!.hero) heroSteps.push(live[i]!.h);
    let whileHeroesCapped = 0, whileMonstersCapped = 0, maxWaitH = 0;
    for (const x of live) {
      if (x.heroesCapped) whileHeroesCapped = Math.max(whileHeroesCapped, nextAfter(clearsH, x.h) - x.h);
      if (x.monstersCapped || x.expansionHeld) whileMonstersCapped = Math.max(whileMonstersCapped, nextAfter(heroSteps, x.h) - x.h);
    }
    maxWaitH = Math.max(whileHeroesCapped, whileMonstersCapped);
    let leadChanges = 0, ahead: Leader | null = null;
    for (const x of live) if (x.leading !== 'even') { if (ahead && x.leading !== ahead) leadChanges += 1; ahead = x.leading; }
    return {
      seed, hours, ladder, samples,
      leadShare: { villains: share.villains / span, heroes: share.heroes / span, even: share.even / span },
      maxStallH: { any, whileHeroesCapped, whileMonstersCapped }, maxWaitH, leadChanges,
      maxGap: Math.max(0, ...live.map(x => Math.abs(x.villain - x.hero))),
      heroLevelEnd, ...counts,
      clearsH, minutesBetweenClears: clearsH.slice(1).map((t, i) => Math.round((t - clearsH[i]!) * 600) / 10),
    };
  } finally { setFeature(LF, null); }
}
