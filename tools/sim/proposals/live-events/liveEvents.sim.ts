// @ts-ignore -- The browser tsconfig deliberately excludes Node types.
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { createRng } from '../../../../src/engine/rng';
import { BINDER, CURVES, HOOKS, simBinder, PRIZE_EV_GOLD, PROFILES, TRACK, TRACK_TOTAL, boardSize, moveOnCheck, simRaid, simWeek, weekPlan, type MultiplierPolicy, type WeekOut } from './liveEvents';

/**
 * Live events (doc 72) simulator. Fast (about 2 s); runs by default:
 *   npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/live-events/liveEvents.sim.ts
 * Prints the doc's tables and writes tools/sim/proposals/live-events/results.md (the committed evidence) and
 * tools/sim/out/live-events.json. Deterministic: same code, same bytes.
 */
const DEPTHS = [1, 3, 5, 8, 13, 20, 40];
const CURVE_DEPTHS = [1, 2, 3, 5, 8, 13];
const lines: string[] = [];
const log = (s = '') => { lines.push(s); console.log(s); };
const pct = (x: number) => (x * 100).toFixed(1) + '%';

const weeks: Record<string, Record<number, WeekOut>> = {};
for (const p of PROFILES) { weeks[p.id] = {}; for (const d of DEPTHS) weeks[p.id]![d] = simWeek(p, d); }

it('roll hooks: Auto plays Overtime almost as well as the best reading, and far better than blind ×2', () => {
  const policies: MultiplierPolicy[] = ['none', 'always2', 'smart', 'hand'];
  // (the Multiplier is paid in Red Tape; the model's field is still called coffee)
  log('## 1. Roll hooks (2,000 raids of 30 rolls on a 28-tile board, 20 Red Tape per 12 raids ≈ one day of 3 × 20 min)');
  log('');
  log('| Multiplier policy | BP per raid | sticker landings / roll | Jackpot / roll | near misses / roll | streak 3+ / roll | rolls boosted |');
  log('|---|---:|---:|---:|---:|---:|---:|');
  const res: Record<string, { bp: number; perCoffee: number }> = {};
  for (const pol of policies) {
    const rng = createRng('hooks', pol);
    let bp = 0, coffeeUsed = 0, st = 0, jp = 0, nm = 0, s3 = 0, bo = 0; const rolls = 2000 * 30; let coffee = 0;
    let baseBp = 0;
    for (let i = 0; i < 2000; i += 1) {
      if (i % 12 === 0) coffee = Math.min(HOOKS.coffeeCap, coffee + HOOKS.coffeePerDay);
      const r = simRaid({ size: 28, rolls: 30, policy: pol, coffee, redTape: 1, rng });
      coffee -= r.coffeeUsed; coffeeUsed += r.coffeeUsed; bp += r.bp; baseBp += r.bpByMult[1] ?? 0; st += r.stickerLandings; jp += r.jackpots; nm += r.nearMisses; s3 += r.streak3; bo += r.rollsBoosted;
    }
    res[pol] = { bp: bp / 2000, perCoffee: 0 };
    log(`| ${pol} | ${(bp / 2000).toFixed(1)} | ${(st / rolls).toFixed(3)} | ${(jp / rolls).toFixed(3)} | ${(nm / rolls).toFixed(3)} | ${(s3 / rolls).toFixed(4)} | ${pct(bo / rolls)} |`);
    res[pol]!.perCoffee = coffeeUsed;
  }
  const none = res.none!.bp;
  for (const pol of ['always2', 'smart', 'hand'] as const) res[pol]!.perCoffee = ((res[pol]!.bp - none) * 2000) / Math.max(1, res[pol]!.perCoffee);
  log('');
  log(`BP gained per Red Tape: always ×2 ${res.always2!.perCoffee.toFixed(1)}, Auto (smart) ${res.smart!.perCoffee.toFixed(1)}, hand ${res.hand!.perCoffee.toFixed(1)}. ` +
    `A Red Tape spent blind is worth the average roll (${((none) / 30).toFixed(1)} BP); spent on a hot roll it is worth several.`);
  log('');
  // How good is Auto's fixed rule? Sweep the threshold a reading player might use and compare BP per raid.
  const sweep = [6, 9, 12, 15, 18, 24].map((t) => {
    const rng = createRng('hooks', 'sweep'); let bp = 0; let coffee = 0;
    for (let i = 0; i < 2000; i += 1) { if (i % 12 === 0) coffee = Math.min(HOOKS.coffeeCap, coffee + HOOKS.coffeePerDay); const r = simRaid({ size: 28, rolls: 30, policy: 'hand', coffee, redTape: 1, rng, handThreshold: t }); coffee -= r.coffeeUsed; bp += r.bp; }
    return { t, bp: bp / 2000 };
  });
  const best = sweep.reduce((a, b) => (b.bp > a.bp ? b : a));
  log('Threshold sweep (expected BP of the roll needed for ×5; ×2 at 7/15 of it): ' + sweep.map((x) => `${x.t} → ${x.bp.toFixed(1)}`).join(', ') + `. Auto's fixed rule (15) reaches ${pct(sweep.find((x) => x.t === 15)!.bp / best.bp)} of the best threshold.`);
  log('');
  expect(sweep.find((x) => x.t === 15)!.bp).toBeGreaterThanOrEqual(best.bp * 0.97);
  expect(res.smart!.bp).toBeGreaterThan(res.none!.bp);
  expect(res.smart!.perCoffee).toBeGreaterThan(res.always2!.perCoffee * 1.5);   // reading the board matters
});

it('the week: casual finishes the track, continuous overflows into small envelopes, rewards stay inside the bands', () => {
  log('## 2. One event week per player (frontier D5, board 32 tiles)');
  log('');
  log(`Track: 30 steps, ${TRACK_TOTAL.toLocaleString('en-US')} BP. Mini-game play EV: ${PRIZE_EV_GOLD.toFixed(3)} R gold.`);
  log('');
  log('| Player | raids | BP | BP from tiles / Multiplier / raids / clears / job | steps | track done on day | overflow envelopes | tickets | event gold (R) | raid gold (R) | gold share | souls share | gems | Swag Bags | crates |');
  log('|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|');
  for (const p of PROFILES) {
    const w = weeks[p.id]![5]!; const s = w.bpBySource;
    log(`| ${p.label} | ${w.raids} | ${w.bp.toLocaleString('en-US')} | ${s.tiles} / ${s.overtime} / ${s.raids} / ${s.clears} / ${s.job} | ${w.stepsReached} | ${w.dayTrackDone ?? '—'} | ${w.overflowEnvelopes} | ${w.tickets} | ${w.reward.goldR.toFixed(1)} | ${w.raidGoldR} | ${pct(w.goldShare)} | ${pct(w.soulsShare)} | ${w.reward.gems} | ${w.reward.swag.toFixed(1)} | ${w.reward.crates.join(', ')} |`);
  }
  log('');
  const c = weeks.casual![5]!; const ca = weeks['casual-auto']![5]!; const k = weeks.continuous![5]!; const we = weeks.weekend![5]!; const ad = weeks['casual-ads']![5]!;
  expect(c.stepsReached).toBe(30);                              // a 3 × 20 min player finishes the track
  expect(c.dayTrackDone).toBeGreaterThanOrEqual(5);             // ...but not on day one: the week has a shape
  expect(ca.stepsReached).toBeGreaterThanOrEqual(28);           // Auto still plays well
  expect(we.stepsReached).toBeGreaterThanOrEqual(10);           // two days still earns a third of the track
  expect(k.dayTrackDone).toBeLessThanOrEqual(2);
  for (const w of [c, ca, k, we, ad]) {
    expect(w.goldShare).toBeLessThanOrEqual(0.15);               // G1: event gold ≤ 15% of the week's raid gold
    expect(w.soulsShare).toBeLessThanOrEqual(0.15);
  }
  expect(c.reward.gems).toBeLessThanOrEqual(10);                 // event track gems: 10 a week (doc 73 §11 asks ~10)
});

it('the curve: shares are the same at D1 and at D40 because every reward reads R', () => {
  log('## 3. Event gold as a share of raid gold, by frontier dungeon');
  log('');
  log('| Player | ' + DEPTHS.map((d) => `D${d} (${boardSize(d)} tiles)`).join(' | ') + ' |');
  log('|---|' + DEPTHS.map(() => '---:').join('|') + '|');
  for (const p of PROFILES) log(`| ${p.label} | ` + DEPTHS.map((d) => pct(weeks[p.id]![d]!.goldShare)).join(' | ') + ' |');
  log('');
  log('Absolute event gold for the casual player on each curve (the same share, a different magnitude):');
  log('');
  log('| Curve | ' + CURVE_DEPTHS.map((d) => `D${d}`).join(' | ') + ' |');
  log('|---|' + CURVE_DEPTHS.map(() => '---:').join('|') + '|');
  for (const [name, f] of Object.entries(CURVES)) log(`| ${name} | ` + CURVE_DEPTHS.map((d) => fmt((weeks.casual![d] ?? simWeek(PROFILES[0]!, d)).reward.goldR * f(d))).join(' | ') + ' |');
  log('');
  for (const p of PROFILES) for (const d of DEPTHS) expect(weeks[p.id]![d]!.goldShare).toBeLessThanOrEqual(0.15);
});

it('moving on: pushing the frontier always beats farming a cleared dungeon for event points', () => {
  log('## 4. "Ready for next dungeon" stays the best route (gold per raid, raids + events, casual week rates)');
  log('');
  log('| Curve | frontier | push: gold per raid | farm D(f−1): gold per raid | push ÷ farm | BP per raid push / farm |');
  log('|---|---:|---:|---:|---:|---:|');
  const c = weeks.casual![5]!; const evPerBp = c.reward.goldR / c.bp; const tileBp = (c.bpBySource.tiles! + c.bpBySource.overtime!) / c.raids;
  for (const [name, f] of Object.entries(CURVES)) for (const fr of [2, 3, 5, 8, 13, 40]) {
    const m = moveOnCheck(f, fr, 0.6, evPerBp, tileBp);
    log(`| ${name} | D${fr} | ${fmt(m.pushGoldPerRaid)} | ${fmt(m.farmGoldPerRaid)} | ×${m.ratio.toFixed(2)} | ${m.pushBp.toFixed(0)} / ${m.farmBp.toFixed(0)} |`);
    expect(m.pushBp).toBeGreaterThan(m.farmBp);                 // events pay more BP for the frontier
    expect(m.ratio).toBeGreaterThan(1);                          // and more gold
  }
  log('');
  log('Stickers appear only on the frontier board and raid results pay 5× BP there, so farming an old dungeon earns almost no event value. On the current flat curve (×1.42 a dungeon) raid gold alone is about even between pushing at a 60% win rate and farming; the events tip it to pushing. Clearing raises R, which raises every reward still ahead on the track.');
  log('');
});

it('the season album: a daily player finishes inside the 7-week season, nothing is wasted', () => {
  log('## 5. The season album in the Swag Binder (36 stickers, 4 pages of 9, 3 per Swag Bag, featured page ×2, Swag Swap for duplicates)');
  log('');
  log('| Player | Swag Bags a week | weeks to finish | first page done (week) | swaps used |');
  log('|---|---:|---:|---:|---:|');
  const rows: [string, number][] = [['3 × 20 min a day', weeks.casual![5]!.reward.swag], ['continuous', weeks.continuous![5]!.reward.swag], ['two days a week', weeks.weekend![5]!.reward.swag]];
  const out: number[] = [];
  for (const [label, bags] of rows) {
    const b = simBinder(bags); out.push(b.weeks);
    log(`| ${label} | ${bags.toFixed(1)} | ${b.weeks} | ${Math.min(...b.setWeeks.filter((x) => x > 0))} | ${b.swaps} |`);
  }
  log('');
  log(`Pages: ${BINDER.sets} × ${BINDER.perSet}; star mix per page ${BINDER.stars.join(', ')}; Swap costs ${Object.values(BINDER.swapCost).join(' / ')} points for 1★–5★. Unfinished pages stay in the Binder and finish when that season's stickers return.`);
  log('');
  expect(out[0]).toBeGreaterThanOrEqual(4); expect(out[0]).toBeLessThanOrEqual(7);   // casual: inside one 7-week season
  expect(out[1]).toBeGreaterThanOrEqual(2);                                          // continuous cannot finish in a week
  expect(out[2]).toBeLessThanOrEqual(30);                                            // light players finish when the season's pages return
});

it('the calendar: deterministic, offline, seasons of 7 weeks, one headline a week and 1–2 flashes', () => {
  log('## 6. Season 1 calendar from the offline seed (week 0 = Mon 2026-12-28, local time)');
  log('');
  log('| Week | Season · week | Headline (Mon 00:00 → Sun 24:00) | Flashes |');
  log('|---:|---|---|---|');
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  for (let w = 0; w < 8; w += 1) {
    const plan = weekPlan(w); const again = weekPlan(w);
    expect(again).toEqual(plan);
    expect(plan.flashes.length).toBeGreaterThanOrEqual(1); expect(plan.flashes.length).toBeLessThanOrEqual(2);
    log(`| ${w} | S${plan.season} ${plan.seasonName} · ${plan.seasonWeek} of 7 | ${plan.headline} | ${plan.flashes.map((f) => `${f.id} ${days[f.day]} ${String(f.hour).padStart(2, '0')}:00 for ${f.hours} h`).join(' · ')} |`);
  }
  log('');
  expect(new Set([0, 1, 2, 3].map((w) => weekPlan(w).headline)).size).toBe(4);
  expect(weekPlan(6).headline).toBe('all_hands'); expect(weekPlan(7).season).toBe(2);
  const out = { hooks: HOOKS, track: TRACK, trackTotal: TRACK_TOTAL, weeks };
  mkdirSync('tools/sim/out', { recursive: true });
  writeFileSync('tools/sim/out/live-events.json', JSON.stringify(out, null, 2));
  writeFileSync('tools/sim/proposals/live-events/results.md', '# Live events simulator results\n\nGenerated by `liveEvents.sim.ts` (deterministic). Doc 72 quotes these tables.\n\n' + lines.join('\n') + '\n');
});

function fmt(n: number): string {
  if (n < 10000) return Math.round(n).toLocaleString('en-US');
  if (n >= 1e15) return n.toExponential(1).replace('+', '');
  const u = ([['T', 1e12], ['B', 1e9], ['M', 1e6], ['K', 1e3]] as const).find(([, v]) => n >= v)!; const v = n / u[1];
  return (v >= 100 ? Math.round(v).toString() : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + u[0];
}
