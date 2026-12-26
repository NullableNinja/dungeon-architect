/**
 * Live events (doc 72) · the simulator model. A PROPOSAL: nothing here is imported by the game.
 *
 * Every reward is priced in "R" = the player's expected gold for one won raid at their frontier dungeon (pot + purses,
 * after gold find) on whatever economy curve ships. Because R is read at claim time, the same table stays meaningful at
 * D1 and at D40, and a player who pushes the frontier mid-week sees the rest of the track grow (the "move on" nudge).
 * Souls are priced in "one frontier win's souls"; gems are flat counts (gems are premium: rarely earned, LANGUAGE §2b).
 * Merged set (Tommy, LANGUAGE §2b): bones fold into gold; Red Tape keeps its ±1 nudge and pays for the roll Multiplier.
 *
 * The model plays rolls on a loop board (one d6, the shipped die), stickers event tiles each raid, applies the roll
 * hooks (event tiles, the Jackpot corner, the Multiplier ×2/×5 paid in Red Tape, the Pending Tray for near misses, the
 * Productivity streak, a Red Tape nudge), then rolls the week up for two player profiles and checks the guardrails.
 */
import { createRng, type SeededRng } from '../../../../src/engine/rng';

/* ------------------------------------------------------------------------------------------------ the tunables */
export const HOOKS = {
  /** Event stickers on a board of N tiles: round(N / tilesPerSticker), never on START. Re-stickered every raid.
   *  Stickers appear ONLY on your frontier dungeon's board (and Endless runs): events happen where the action is. */
  tilesPerSticker: 8,
  /** Brownie Points (BP): the event score. */
  bpEventTile: 10,
  bpJackpot: 40,
  /** A Jackpot landing also drops one ticket stub; 5 stubs = 1 Raffle Ticket (a mini-game play). */
  stubsPerTicket: 5,
  /** Pending Tray: stopping exactly 1 short of a sticker files a slip (max 5); the next sticker landing pays +5 BP each. */
  traySlipBp: 5,
  trayMax: 5,
  /** Productivity streak: consecutive sticker landings. Second in a row +50%, third and on +100%. */
  streakBonus: [0, 0.5, 1.0] as const,
  /** Multiplier ×2 / ×5 (LANGUAGE §2): ×2 costs 1 Red Tape, ×5 costs 4. Each Red Tape buys exactly one extra "×1" of that roll's BP. */
  overtimeCost: { 2: 1, 5: 4 } as Record<number, number>,
  /** Event Red Tape: during events +20 a day into a tray that holds 60 (three days away loses nothing; it stops filling when full).
   *  The economy designer owns Red Tape's base income; this is the events' share. */
  coffeePerDay: 20,
  coffeeCap: 60,
  /** Raid results (frontier = your newest uncleared dungeon). Losing still progresses (ethics: losses inform). */
  bpRepelFrontier: 50,
  bpEscapeFrontier: 20,
  bpRepelElsewhere: 10,
  bpEscapeElsewhere: 0,
  bpFirstClear: 250,
  /** Today's Job: one task a day, about 20 minutes of normal play. */
  bpJob: 400,
  /** Sponsored memo (opt-in rewarded ad, doc 73): +1 Raffle Ticket, at most 3 a day, on mini-game screens only. */
  adTicketsPerDay: 3,
  /** After the 30th step, every `overflowStep` BP opens one Overtime Envelope (overflowStepGrowth makes each dearer). */
  overflowStep: 600,
  overflowStepGrowth: 1.1,
} as const;

/** One milestone: BP to reach it from the previous one, and what it pays. */
export interface Step { cost: number; gold?: number; souls?: number; gems?: number; coffee?: number; tickets?: number; swag?: number; crate?: 'supply' | 'rare' | 'legendary'; directive?: boolean; cosmetic?: string }

/**
 * The shared 30-step track. Each event reskins the names and art; the economy is one table so it can be tuned once.
 * Costs rise from 200 to 600 BP (12,000 BP in all). Gold in R, souls in frontier wins' worth, gems flat (10 a week).
 * `coffee` is event Red Tape (the field keeps its old name in the model).
 */
export const TRACK: Step[] = Array.from({ length: 30 }, (_, i): Step => {
  const n = i + 1;
  const cost = Math.round(200 + (400 * i) / 29);
  const s: Step = { cost };
  switch (n % 6) {
    case 1: s.coffee = 10; break;                          // event Red Tape
    case 2: if (n === 8 || n === 26) s.swag = 1; else s.gold = 0.12 + 0.01 * n; break;
    case 3: s.tickets = 2; break;
    case 4: if (n === 4 || n === 16 || n === 22 || n === 28) s.swag = 1; else s.gold = 0.12 + 0.01 * n; break;
    case 5: s.souls = 1.0; break;
    case 0: s.coffee = 10; break;
  }
  if (n === 10) { s.crate = 'supply'; delete s.gold; }
  if (n === 15) s.gems = 5;
  if (n === 20) s.crate = 'rare';
  if (n === 25) s.tickets = (s.tickets ?? 0) + 3;
  if (n === 30) { s.crate = 'legendary'; s.gems = 5; s.gold = (s.gold ?? 0) + 1.0; s.cosmetic = 'event die skin + board trim (returns next rotation)'; }
  return s;
});
export const TRACK_TOTAL = TRACK.reduce((a, s) => a + s.cost, 0);

/** Mini-game prize table (one Raffle Ticket = one play). Shared EV across peg-drop, scratch-off, wheel, festival roll. */
export const PRIZES = [
  { id: 'blank', w: 0, gold: 0 },                         // no blanks: every play pays something (pity is built in)
  { id: 'small', w: 62, gold: 0.05, coffee: 1 },
  { id: 'medium', w: 28, gold: 0.10, stub: 2 },
  { id: 'large', w: 8.5, gold: 0.3, swag: 1 },
  { id: 'jackpot', w: 1.5, gold: 1.0, swag: 2 },
] as const;
export const PRIZE_EV_GOLD = PRIZES.reduce((a, p) => a + p.w * p.gold, 0) / PRIZES.reduce((a, p) => a + p.w, 0);
export const PRIZE_EV_SWAG = PRIZES.reduce((a, p) => a + p.w * ('swag' in p ? p.swag : 0), 0) / 100;

export const OVERFLOW_ENVELOPE = { gold: 0.06, coffee: 3 };

/* ------------------------------------------------------------------------------------------------ the board */
export function boardSize(d: number): number { return Math.min(40, 24 + 2 * (d - 1)); }

export type MultiplierPolicy = 'none' | 'always2' | 'smart' | 'hand';
export interface RaidSimOpts { size: number; rolls: number; policy: MultiplierPolicy; coffee: number; redTape: number; rng: SeededRng; handThreshold?: number }
export interface RaidSimOut { bp: number; coffeeUsed: number; stickerLandings: number; jackpots: number; nearMisses: number; streak3: number; nudges: number; bpByMult: Record<number, number>; rollsBoosted: number }

const die = (rng: SeededRng) => 1 + Math.floor(rng.nextFloat() * 6);

/** Stickers at seeded tiles (not START) plus the Jackpot corner at size/2. */
function sticker(size: number, rng: SeededRng): { tiles: Set<number>; jackpot: number } {
  const jackpot = Math.floor(size / 2);
  const want = Math.round(size / HOOKS.tilesPerSticker);
  const tiles = new Set<number>();
  while (tiles.size < want) { const t = 1 + Math.floor(rng.nextFloat() * (size - 1)); if (t !== jackpot) tiles.add(t); }
  return { tiles, jackpot };
}

/** Value of landing on tile t (BP before multipliers): a read the UI shows as the "hot faces" on the die. */
function faceValue(pos: number, face: number, size: number, b: { tiles: Set<number>; jackpot: number }): number {
  const t = (pos + face) % size;
  return t === b.jackpot ? HOOKS.bpJackpot : b.tiles.has(t) ? HOOKS.bpEventTile : 0;
}

/**
 * One raid of `rolls` rolls. The Overtime choice is made BEFORE the die is seen, from the six faces' values:
 *  - smart (Auto's rule): ×5 if the expected BP of this roll ≥ 15, ×2 if ≥ 7, else ×1 (and only with Red Tape for it);
 *  - hand: a player who reads the hot faces and spends on the best rolls: same as smart with a tunable threshold;
 *  - always2: ×2 on every roll while Red Tape lasts; none: never.
 * Red Tape nudge: once a raid from D3, ±1 onto a sticker after a miss (raid-neutral tie-break only).
 */
export function simRaid(o: RaidSimOpts): RaidSimOut {
  const { size, rng } = o;
  let coffee = o.coffee; let redTape = o.redTape; let pos = 0; let tray = 0; let streak = 0;
  const out: RaidSimOut = { bp: 0, coffeeUsed: 0, stickerLandings: 0, jackpots: 0, nearMisses: 0, streak3: 0, nudges: 0, bpByMult: { 1: 0, 2: 0, 5: 0 }, rollsBoosted: 0 };
  const b = sticker(size, rng);
  for (let r = 0; r < o.rolls; r += 1) {
    const ev = [1, 2, 3, 4, 5, 6].reduce((a, f) => a + faceValue(pos, f, size, b), 0) / 6;
    const t = o.handThreshold ?? 15; const thr5 = t; const thr2 = (t * 7) / 15;
    let mult = 1;
    if (o.policy === 'always2' && coffee >= 1) mult = 2;
    else if (o.policy === 'smart' || o.policy === 'hand') {
      if (ev >= thr5 && coffee >= 4) mult = 5; else if (ev >= thr2 && coffee >= 1) mult = 2;
    }
    if (mult > 1) { coffee -= HOOKS.overtimeCost[mult] ?? 0; out.coffeeUsed += HOOKS.overtimeCost[mult] ?? 0; out.rollsBoosted += 1; }
    let face = die(rng);
    let v = faceValue(pos, face, size, b);
    // Red Tape nudge (live rule, LANGUAGE §2 @ 0657917): ±1 onto a sticker after a miss, from the same tray as the Multiplier,
    // at most `redTape` times a raid (1 from D3); raid-neutral tie-break only. Auto and hand both use it.
    if (v === 0 && redTape > 0 && coffee >= 1 && o.policy !== 'none' && o.policy !== 'always2') {
      const up = face < 6 ? faceValue(pos, face + 1, size, b) : 0; const dn = face > 1 ? faceValue(pos, face - 1, size, b) : 0;
      if (up > 0 || dn > 0) { face = up >= dn ? face + 1 : face - 1; v = Math.max(up, dn); redTape -= 1; coffee -= 1; out.coffeeUsed += 1; out.nudges += 1; }
    }
    pos = (pos + face) % size;
    if (v > 0) {
      out.stickerLandings += 1; if (v === HOOKS.bpJackpot) out.jackpots += 1;
      const bonus = HOOKS.streakBonus[Math.min(streak, 2)] ?? 0; if (streak >= 2) out.streak3 += 1;
      const pay = (v * (1 + bonus) + tray * HOOKS.traySlipBp) * mult;
      out.bp += pay; out.bpByMult[mult] = (out.bpByMult[mult] ?? 0) + pay; tray = 0; streak += 1;
    } else {
      streak = 0;
      if (b.tiles.has((pos + 1) % size) || (pos + 1) % size === b.jackpot) { out.nearMisses += 1; tray = Math.min(HOOKS.trayMax, tray + 1); }
    }
  }
  return out;
}

/* ------------------------------------------------------------------------------------------------ the week */
export interface Profile { ads?: boolean; id: string; label: string; minutesPerDay: number; raidMinutes: number; rollsPerRaid: number; frontierWin: number; policy: MultiplierPolicy; playsDaily: boolean; clearsPerWeek: number; frontierShare: number }

/** Raids are about 5 minutes (data05 raidIncomePerHour) and about 30 rolls (final alarm at turn 24–36). */
export const PROFILES: Profile[] = [
  { id: 'casual', label: '3 × 20 min a day, hand rolls', minutesPerDay: 60, raidMinutes: 5, rollsPerRaid: 30, frontierWin: 0.65, policy: 'hand', playsDaily: true, clearsPerWeek: 1, frontierShare: 1 },
  { id: 'casual-ads', label: '3 × 20 min a day + 3 Sponsored memos', ads: true, minutesPerDay: 60, raidMinutes: 5, rollsPerRaid: 30, frontierWin: 0.65, policy: 'hand', playsDaily: true, clearsPerWeek: 1, frontierShare: 1 },
  { id: 'casual-auto', label: '3 × 20 min a day, Auto', minutesPerDay: 60, raidMinutes: 5, rollsPerRaid: 30, frontierWin: 0.65, policy: 'smart', playsDaily: true, clearsPerWeek: 1, frontierShare: 1 },
  { id: 'continuous', label: 'continuous: 8 h a day on Auto', minutesPerDay: 480, raidMinutes: 5, rollsPerRaid: 30, frontierWin: 0.55, policy: 'smart', playsDaily: true, clearsPerWeek: 3, frontierShare: 1 },
  { id: 'weekend', label: 'two days a week, 1 h each, hand', minutesPerDay: 60, raidMinutes: 5, rollsPerRaid: 30, frontierWin: 0.65, policy: 'hand', playsDaily: false, clearsPerWeek: 0.5, frontierShare: 1 },
];

export interface WeekOut {
  profile: string; raids: number; rolls: number; bp: number; bpBySource: Record<string, number>; stepsReached: number; dayTrackDone: number | null; overflowEnvelopes: number;
  tickets: number; coffeeUsed: number; coffeeWasted: number; reward: { goldR: number; soulsRaids: number; gems: number; swag: number; crates: string[] };
  raidGoldR: number; raidSoulsRaids: number; goldShare: number; soulsShare: number;
  perRoll: { stickerRate: number; jackpotRate: number; nearMissRate: number; streak3Rate: number; boostedRate: number };
}

/**
 * One week of one profile at frontier dungeon d (the board size follows d). Raid gold is counted in R: a won frontier
 * raid pays 1 R, a lost one pays the consolation (12% of the pot per downed hero, about 2 heroes: 0.24 R).
 */
export function simWeek(p: Profile, d: number, seed = 'live-events'): WeekOut {
  const rng = createRng(seed, `week:${p.id}:${d}`);
  const size = boardSize(d);
  const days = p.playsDaily ? 7 : 2;
  const raidsPerDay = Math.floor(p.minutesPerDay / p.raidMinutes);
  const src: Record<string, number> = { tiles: 0, overtime: 0, raids: 0, clears: 0, job: 0 };
  let coffee = HOOKS.coffeeCap / 2; let coffeeUsed = 0; let coffeeWasted = 0; let bp = 0; let stubs = 0; let tickets = 0;
  let stickers = 0, jackpots = 0, near = 0, streak3 = 0, boosted = 0, rolls = 0, raids = 0, wins = 0, losses = 0;
  let dayTrackDone: number | null = null;
  const calendarDays = 7;
  for (let day = 0; day < calendarDays; day += 1) {
    // Event Red Tape arrives every day whether or not you play (tray cap 60): nothing is lost for being away up to 3 days.
    const before = coffee; coffee = Math.min(HOOKS.coffeeCap, coffee + HOOKS.coffeePerDay); coffeeWasted += HOOKS.coffeePerDay - (coffee - before);
    const plays = p.playsDaily || day >= 5;
    if (!plays) continue;
    if (days > 0) { bp += HOOKS.bpJob; src.job = (src.job ?? 0) + HOOKS.bpJob; coffee = Math.min(HOOKS.coffeeCap, coffee + 5); }
    if (p.ads) tickets += HOOKS.adTicketsPerDay;
    for (let r = 0; r < raidsPerDay; r += 1) {
      const raid = simRaid({ size, rolls: p.rollsPerRaid, policy: p.policy, coffee, redTape: d >= 3 ? 1 : 0, rng });
      coffee -= raid.coffeeUsed; coffeeUsed += raid.coffeeUsed;
      const base = raid.bpByMult[1] ?? 0; const boostedBp = raid.bp - base;
      // the ×1 share of boosted rolls counts as tiles; the extra multiples count as Overtime
      const extra = Object.entries(raid.bpByMult).reduce((a, [m, v]) => a + (Number(m) > 1 ? v * (1 - 1 / Number(m)) : 0), 0);
      src.tiles = (src.tiles ?? 0) + raid.bp - extra; src.overtime = (src.overtime ?? 0) + extra; void base; void boostedBp;
      bp += raid.bp; stubs += raid.jackpots;
      stickers += raid.stickerLandings; jackpots += raid.jackpots; near += raid.nearMisses; streak3 += raid.streak3; boosted += raid.rollsBoosted; rolls += p.rollsPerRaid; raids += 1;
      const won = rng.nextFloat() < p.frontierWin; if (won) wins += 1; else losses += 1;
      const rb = won ? HOOKS.bpRepelFrontier : HOOKS.bpEscapeFrontier; bp += rb; src.raids = (src.raids ?? 0) + rb;
    }
    if (dayTrackDone == null && bp >= TRACK_TOTAL) dayTrackDone = day + 1;
  }
  const clears = p.clearsPerWeek; bp += clears * HOOKS.bpFirstClear; src.clears = clears * HOOKS.bpFirstClear;
  if (dayTrackDone == null && bp >= TRACK_TOTAL) dayTrackDone = 7;
  // milestones
  let left = bp; let steps = 0; const reward = { goldR: 0, soulsRaids: 0, gems: 0, swag: 0, crates: [] as string[] };
  for (const s of TRACK) {
    if (left < s.cost) break; left -= s.cost; steps += 1;
    reward.goldR += s.gold ?? 0; reward.soulsRaids += s.souls ?? 0; reward.gems += s.gems ?? 0; reward.swag += s.swag ?? 0; tickets += s.tickets ?? 0;
    if (s.crate) reward.crates.push(s.crate);
  }
  let envelopes = 0;
  if (steps === TRACK.length) {
    let need = HOOKS.overflowStep;
    while (left >= need) { left -= need; envelopes += 1; need *= HOOKS.overflowStepGrowth; }
    reward.goldR += envelopes * OVERFLOW_ENVELOPE.gold;
  }
  tickets += Math.floor(stubs / HOOKS.stubsPerTicket);
  reward.goldR += tickets * PRIZE_EV_GOLD; reward.swag += tickets * PRIZE_EV_SWAG;
  // Today's Job lives in the Memo from the Board (lane 5): it pays BP and 5 Red Tape here; its gems are the Memo's (doc 73 §1.4).
  const raidGoldR = wins * 1 + losses * 0.24;
  const raidSouls = wins;
  return {
    profile: p.id, raids, rolls, bp: Math.round(bp), bpBySource: Object.fromEntries(Object.entries(src).map(([k, v]) => [k, Math.round(v)])), stepsReached: steps, dayTrackDone, overflowEnvelopes: envelopes,
    tickets, coffeeUsed, coffeeWasted, reward: { ...reward, goldR: +reward.goldR.toFixed(2) },
    raidGoldR: +raidGoldR.toFixed(1), raidSoulsRaids: raidSouls,
    goldShare: reward.goldR / raidGoldR, soulsShare: reward.soulsRaids / Math.max(1, raidSouls),
    perRoll: { stickerRate: stickers / rolls, jackpotRate: jackpots / rolls, nearMissRate: near / rolls, streak3Rate: streak3 / rolls, boostedRate: boosted / rolls },
  };
}

/* ------------------------------------------------------------------------------------------------ the curve and the "move on" check */
/**
 * Two curves: today's (raidPot 250 × 1.42^(n−1)) and economy v2 (doc 70, the economy designer, 2026-12-26):
 * frontierWinGold = P(frontier) × (1 + 0.08 × (raid − 1)) × gold find, with P(n) the raid-1 win takings:
 * D1 150, then ×100 a dungeon to D3, ×1,000 for D4–D13 (D13 = 1.5e36), ×100 for D14–D26, ×10 for D27–D52, ×1.42 after.
 */
export function econV2P(n: number): number {
  let p = 150;
  for (let d = 2; d <= n; d += 1) p *= d <= 3 ? 100 : d <= 13 ? 1000 : d <= 26 ? 100 : d <= 52 ? 10 : 1.42;
  return p;
}
export const CURVES: Record<string, (d: number) => number> = {
  current: (d) => 270 * 1.42 ** (d - 1),
  v2: (d) => econV2P(d),
};

/**
 * "Ready for next dungeon stays the best route." Gold per hour (raids + events, in absolute gold) of
 *  (a) pushing the frontier dungeon f (win rate w_f, raid result BP at the frontier rate), against
 *  (b) farming the cleared dungeon f−1 (win rate 1; no stickers there, only the small raid-result BP).
 * Event gold is priced at R(f) in both cases (R reads your frontier), so events never pay more for staying.
 */
export function moveOnCheck(curve: (d: number) => number, f: number, wFrontier: number, eventGoldPerBpR: number, bpPerRaidTiles: number) {
  const Rf = curve(f); const Rlow = curve(f - 1);
  // Stickers live only on the frontier board, so farming an old dungeon earns only its raid-result BP.
  const pushBp = bpPerRaidTiles + wFrontier * HOOKS.bpRepelFrontier + (1 - wFrontier) * HOOKS.bpEscapeFrontier;
  const farmBp = HOOKS.bpRepelElsewhere;
  const pushTotal = (wFrontier * 1 + (1 - wFrontier) * 0.24) * Rf + eventGoldPerBpR * pushBp * Rf;
  const farmTotal = 1 * Rlow + eventGoldPerBpR * farmBp * Rf;
  return { f, Rf, Rlow, pushGoldPerRaid: pushTotal, farmGoldPerRaid: farmTotal, ratio: pushTotal / farmTotal, pushBp, farmBp };
}

/* ------------------------------------------------------------------------------------------------ the offline calendar */
/**
 * Seasons of 7 weeks (Tommy loves seasons; doc 72 §8). Weeks 1–4 run the four headlines (order rotates each season),
 * weeks 5–6 run two encores picked by the season's theme, week 7 is the season finale event, The All-Hands.
 * Week 0 starts Monday 2026-12-28 (local).
 */
export const HEADLINES = ['shred_week', 'office_party', 'performance_review', 'budget_season'] as const;
export const FLASHES = ['fire_drill', 'casual_friday'] as const;
export const SEASON_WEEKS = 7;
export const SEASONS = [
  { id: 'onboarding', name: 'Onboarding Season', encores: ['office_party', 'shred_week'] },
  { id: 'restructuring', name: 'The Restructuring', encores: ['performance_review', 'budget_season'] },
  { id: 'hostile_merger', name: 'The Merger', encores: ['budget_season', 'office_party'] },
  { id: 'hell_freezes', name: 'Hell Freezes Over', encores: ['shred_week', 'performance_review'] },
] as const;
const DAY_MS = 86_400_000;
/** Local calendar day number (days since 1970-01-01 in the player's zone); Monday-based week index from the anchor. */
export function weekIndex(localDay: number): number { const anchor = Math.floor(Date.UTC(2026, 11, 28) / DAY_MS); return Math.floor((localDay - anchor) / 7); }
export function weekPlan(week: number) {
  const season = Math.floor(week / SEASON_WEEKS); const sw = ((week % SEASON_WEEKS) + SEASON_WEEKS) % SEASON_WEEKS;
  const theme = SEASONS[((season % SEASONS.length) + SEASONS.length) % SEASONS.length]!;
  const headline = sw < 4 ? HEADLINES[(sw + season) % 4]! : sw < 6 ? theme.encores[sw - 4]! : 'all_hands';
  const rng = createRng('live-events-calendar', `week:${week}`);
  // Fire Drill every week: a 1 h window on Tue–Thu at a seeded hour 12:00–21:00; Casual Friday on alternate weeks (Fri 18:00 → Sun 18:00).
  const drillDay = 1 + Math.floor(rng.nextFloat() * 3); const drillHour = 12 + Math.floor(rng.nextFloat() * 10);
  const flashes: { id: string; day: number; hour: number; hours: number }[] = [{ id: 'fire_drill', day: drillDay, hour: drillHour, hours: 1 }];
  if (week % 2 === 0) flashes.push({ id: 'casual_friday', day: 4, hour: 18, hours: 48 });
  return { week, season: season + 1, seasonName: theme.name, seasonWeek: sw + 1, headline, flashes };
}

/* ------------------------------------------------------------------------------------------------ the Swag Binder (album) */
/** The season album: 4 pages × 9 stickers (one season). Star tiers per page: 3×1★, 2×2★, 2×3★, 1×4★, 1×5★. A Swag Bag holds 3 stickers. */
export const BINDER = { sets: 4, perSet: 9, perBag: 3, stars: [1, 1, 1, 2, 2, 3, 3, 4, 5], starWeight: { 1: 10, 2: 6, 3: 3.5, 4: 1.6, 5: 0.7 } as Record<number, number>, featuredBoost: 2, swapCost: { 1: 10, 2: 15, 3: 22, 4: 32, 5: 45 } as Record<number, number> };

/**
 * Weeks to finish the Binder at `bagsPerWeek`. The week's featured page (week mod pages) draws ×2.
 * The Swag Swap turns duplicates into Swap Points (a duplicate N★ is worth N points); a missing N★ sticker of your choice
 * costs swapCost[N] points (pity you can see and steer). Returns weeks to complete each page and the whole season album.
 */
export function simBinder(bagsPerWeek: number, seed = 'binder'): { weeks: number; setWeeks: number[]; swaps: number } {
  const rng = createRng(seed, `bags:${bagsPerWeek}`);
  const have = new Set<number>(); const dupes: number[] = [0, 0, 0, 0, 0, 0]; let swaps = 0;
  const setDone: number[] = Array(BINDER.sets).fill(0);
  const ids = Array.from({ length: BINDER.sets * BINDER.perSet }, (_, i) => i);
  const star = (id: number) => BINDER.stars[id % BINDER.perSet]!;
  for (let week = 1; week <= 52; week += 1) {
    const featured = (week - 1) % BINDER.sets;
    const weights = ids.map((id) => BINDER.starWeight[star(id)]! * (Math.floor(id / BINDER.perSet) === featured ? BINDER.featuredBoost : 1));
    const total = weights.reduce((a, b) => a + b, 0);
    const bags = Math.floor(bagsPerWeek) + (rng.nextFloat() < bagsPerWeek % 1 ? 1 : 0);
    for (let b = 0; b < bags * BINDER.perBag; b += 1) {
      let x = rng.nextFloat() * total; let pick = 0;
      for (let i = 0; i < ids.length; i += 1) { x -= weights[i]!; if (x <= 0) { pick = i; break; } }
      if (have.has(pick)) dupes[star(pick)]! += 1; else have.add(pick);
    }
    // Swap: points from duplicates; buy the rarest missing sticker you can afford first.
    let points = dupes.reduce((a, n, st) => a + n * st, 0);
    const missing = ids.filter((id) => !have.has(id)).sort((a, b) => star(b) - star(a));
    for (const id of missing) { const need = BINDER.swapCost[star(id)]!; if (points >= need) { points -= need; have.add(id); swaps += 1; } }
    dupes.fill(0); dupes[1] = points;
    for (let s = 0; s < BINDER.sets; s += 1) if (!setDone[s] && ids.slice(s * 9, s * 9 + 9).every((id) => have.has(id))) setDone[s] = week;
    if (have.size === ids.length) return { weeks: week, setWeeks: setDone, swaps };
  }
  return { weeks: 99, setWeeks: setDone, swaps };
}
