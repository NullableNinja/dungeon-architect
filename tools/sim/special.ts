/**
 * v1.0 "make it special" (docs/50_RIVALS_AND_BOARD_MEETINGS.md): the Nemesis's win rate on the realistic players, and
 * every Board Meeting directive measured on paired frontier raids. Tooling only: no engine rule lives here.
 * Runner: tools/sim/special.sim.ts (skipped unless SPECIAL_STUDY=1).
 */
import type { CompanyState } from '../../src/v04/engine/company';
import { arrange, playRaid } from '../../src/v04/engine/simulate';
import { NEMESIS } from '../../src/v04/engine/nemesis';
import { BOARD_MEETING, DIRECTIVE_IDS, type DirectiveId } from '../../src/v04/engine/boardMeeting';
import { drive, POLICIES } from './marcus';
import { frontierOf, longStudy, type LongResult } from './balance';

const r1 = (x: number) => Math.round(x * 10) / 10;
const median = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)]! : NaN; };

export interface NemesisStudy {
  policy: string; seeds: string[];
  /** Nemesis attempts and wins (your crew's), all and by dungeon band, and the ordinary frontier raids beside them. */
  visits: number; attempts: number; wins: number; winPct: number;
  byBand: Record<string, { attempts: number; wins: number; winPct: number }>;
  firstTryPct: number; beatenPerVisit: number;
  frontierOther: { raids: number; wins: number; winPct: number };
  /** Raid 3 of every new HQ dungeon from D4 (the Nemesis's slot), whoever came: with the Nemesis off, the "before". */
  slot: { raids: number; wins: number; winPct: number; byBand: Record<string, { attempts: number; wins: number; winPct: number }> };
  /** What beat it (kind:id → wins): the counter it brings next time. */
  counters: Record<string, number>;
}
const band = (n: number) => (n <= 6 ? 'D4-6' : n <= 10 ? 'D7-10' : n <= 20 ? 'D11-20' : 'D21+');
/** Every Nemesis raid the policy plays in `hours` of play, against the ordinary frontier raids of the same runs. */
export function nemesisStudy(policy: string, seeds: string[], hours = 40): NemesisStudy {
  let attempts = 0, wins = 0, other = 0, otherWins = 0, first = 0, firstWins = 0;
  const byBand: NemesisStudy['byBand'] = {};
  const counters: Record<string, number> = {};
  let visits = 0, slotRaids = 0, slotWins = 0;
  const slotBand: NemesisStudy['byBand'] = {};
  for (const seed of seeds) {
    let lastVisit = -1;
    drive(seed, { ...POLICIES[policy]!.o, activeHours: hours, onRaid: (c, n, won) => {
      const o = c.lastOutcome;
      if (!o || o.abandoned) return;
      const frontier = !(c.dungeons.find(d => d.n === n)?.cleared) || o.cleared;
      if (frontier && o.raidNo === NEMESIS.raidNo && n >= NEMESIS.fromDungeon && (c.buyouts ?? 0) === 0) {
        slotRaids++; if (won) slotWins++;
        const b = (slotBand[band(n)] ??= { attempts: 0, wins: 0, winPct: 0 }); b.attempts++; if (won) b.wins++;
      }
      if (o.nemesis) {
        attempts++; if (won) wins++;
        const b = (byBand[band(n)] ??= { attempts: 0, wins: 0, winPct: 0 }); b.attempts++; if (won) b.wins++;
        if (o.nemesis.met !== lastVisit) { visits++; lastVisit = o.nemesis.met; first++; if (won) firstWins++; }
        if (won && o.nemesis.by) { const key = o.nemesis.by.kind === 'trap' ? `trap:${o.nemesis.by.trap}` : `stance:${o.nemesis.by.stance}`; counters[key] = (counters[key] ?? 0) + 1; }
      } else if (frontier && o.dungeon >= NEMESIS.fromDungeon) { other++; if (won) otherWins++; }
    } });
  }
  for (const b of [...Object.values(byBand), ...Object.values(slotBand)]) b.winPct = r1((100 * b.wins) / Math.max(1, b.attempts));
  return { policy, seeds, visits, attempts, wins, winPct: r1((100 * wins) / Math.max(1, attempts)), byBand, firstTryPct: r1((100 * firstWins) / Math.max(1, first)),
    beatenPerVisit: r1(visits ? wins / visits : 0), frontierOther: { raids: other, wins: otherWins, winPct: r1((100 * otherWins) / Math.max(1, other)) }, counters,
    slot: { raids: slotRaids, wins: slotWins, winPct: r1((100 * slotWins) / Math.max(1, slotRaids)), byBand: slotBand } };
}

/** The doc 44 guard numbers for a policy, with the Nemesis on (shipped) and off (before), on the same seeds. */
export function pacingPair(policy: string, seeds: string[], hours = 40): { on: LongResult; off: LongResult } {
  const on = longStudy(policy, seeds, hours);
  NEMESIS.on = false;
  try { return { on, off: longStudy(policy, seeds, hours) }; } finally { NEMESIS.on = true; }
}
export const guardLine = (r: LongResult) => ({
  frontierWin812: r.frontierWin812, frontierWin1012: r.frontierWin1012, frontierWin3040: r.frontierWin3040, ratio: r.ratio,
  bestMedian: r.bestMedian, depth40Median: r.depth40Median, peakGoldDay35: r.peakGoldDay35, realDays: r.realDays, gaps75: r.gaps75.map(g => g.length),
});

export interface DirectiveRow { id: DirectiveId | 'none'; win: number; gold: number; xp: number; souls: number; dWin: number; dGold: number; dXp: number; dSouls: number }
/**
 * Each directive on `raids` paired frontier raids of every company (the same raid seeds for every directive and for
 * none): your win rate, and gold, staff XP and souls per raid (losses' consolation and XP included). Deltas are
 * points of win rate and % of the no-directive pay.
 */
export function directiveStudy(companies: CompanyState[], raids: number): { companies: number; raids: number; rows: DirectiveRow[]; perCompany: { n: number; rows: Pick<DirectiveRow, 'id' | 'dWin' | 'dGold' | 'dXp' | 'dSouls'>[] }[] } {
  const ids: (DirectiveId | 'none')[] = ['none', ...DIRECTIVE_IDS];
  const tot = Object.fromEntries(ids.map(id => [id, { w: 0, g: 0, x: 0, s: 0, k: 0 }])) as Record<string, { w: number; g: number; x: number; s: number; k: number }>;
  const perCompany: { n: number; rows: Pick<DirectiveRow, 'id' | 'dWin' | 'dGold' | 'dXp' | 'dSouls'>[] }[] = [];
  for (const c0 of companies) {
    const n = frontierOf(c0);
    const mine = Object.fromEntries(ids.map(id => [id, { w: 0, g: 0, x: 0, s: 0, k: 0 }])) as typeof tot;
    for (let k = 0; k < raids; k++) {
      const base = arrange({ ...c0, raid: null, lastOutcome: null, counters: { ...c0.counters, raids: c0.counters.raids + 1000 + k } }, n);
      for (const id of ids) {
        const c = id === 'none' ? { ...base, boardMeeting: undefined } : { ...base, boardMeeting: { held: 0, nextAt: null, opened: 1, offer: null, active: { id, raidsLeft: BOARD_MEETING.raids } } };
        const out = playRaid(c, n, undefined, 'smart', 'smart');
        const o = out.company.lastOutcome;
        for (const t of [tot[id]!, mine[id]!]) { t.k++; if (out.won) t.w++; t.g += o?.gold ?? 0; t.x += o?.xp ?? 0; t.s += o?.souls ?? 0; }
      }
    }
    const b = mine.none!;
    perCompany.push({ n, rows: ids.slice(1).map(id => { const m = mine[id]!; return { id, dWin: r1((100 * (m.w - b.w)) / b.k), dGold: r1(100 * (m.g / Math.max(1, b.g) - 1)), dXp: r1(100 * (m.x / Math.max(1, b.x) - 1)), dSouls: r1(100 * (m.s / Math.max(1, b.s) - 1)) }; }) });
  }
  const b = tot.none!;
  const rows = ids.map((id): DirectiveRow => {
    const t = tot[id]!;
    return { id, win: r1((100 * t.w) / t.k), gold: Math.round(t.g / t.k), xp: Math.round(t.x / t.k), souls: Math.round(t.s / t.k),
      dWin: r1((100 * (t.w - b.w)) / b.k), dGold: r1(100 * (t.g / Math.max(1, b.g) - 1)), dXp: r1(100 * (t.x / Math.max(1, b.x) - 1)), dSouls: r1(100 * (t.s / Math.max(1, b.s) - 1)) };
  });
  return { companies: companies.length, raids, rows, perCompany };
}
/** Companies of `policy` at the given hours of play (the first raid past each hour), for the directive study. */
export function snapshots(policy: string, seeds: string[], hours: number[]): { seed: string; h: number; company: CompanyState }[] {
  const out: { seed: string; h: number; company: CompanyState }[] = [];
  for (const seed of seeds) {
    const want = [...hours].sort((a, b) => a - b);
    drive(seed, { ...POLICIES[policy]!.o, activeHours: Math.max(...hours) + 0.05, onRaid: (c, _n, _w, h) => { if (want.length && h >= want[0]!) out.push({ seed, h: want.shift()!, company: c }); } });
  }
  return out;
}
export { median };
