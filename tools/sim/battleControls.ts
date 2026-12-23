/**
 * v0.10 battle controls study (docs/40_BATTLE_CONTROLS.md): paired frontier raids with every post on one stance, and
 * with Workplace Incidents on or off. Each pair starts from the same arranged company and raid counter, so the raid seed
 * (party, dice, battles) is the same and only the variant differs. No engine default changes.
 */
import type { CompanyState } from '../../src/v04/engine/company';
import { CONTENT } from '../../src/v04/engine/content';
import { postKey, postsOf } from '../../src/v04/engine/dungeon';
import { chooseBuild, chooseMemo, choosePath, isSkillOffer, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../../src/v04/engine/raid';
import { arrange, simulatePacing } from '../../src/v04/engine/simulate';
import { INCIDENTS, INCIDENT_IDS, STANCE_IDS, STANCES, type IncidentId, type StanceId } from '../../src/v04/engine/battleControls';

export interface Variant { id: string; stance: StanceId; incidents: boolean; only?: IncidentId }
export const VARIANTS: Variant[] = [
  ...STANCE_IDS.map(stance => ({ id: stance, stance, incidents: false })),
  { id: 'incidents', stance: 'balanced', incidents: true },
];
/** One variant per incident: the table patched so only that incident is drawn (weights restored after each raid). */
export const SINGLE_INCIDENTS: Variant[] = INCIDENT_IDS.map(id => ({ id: `only:${id}`, stance: 'balanced', incidents: true, only: id }));
function withOnly<T>(only: IncidentId | undefined, fn: () => T): T {
  if (!only) return fn();
  const table = INCIDENTS as Record<IncidentId, { weight: number }>;
  const saved = Object.fromEntries(INCIDENT_IDS.map(id => [id, table[id].weight]));
  for (const id of INCIDENT_IDS) table[id] = { ...table[id], weight: id === only ? 1 : 0 };
  try { return fn(); } finally { for (const id of INCIDENT_IDS) table[id] = { ...table[id], weight: saved[id]! }; }
}
export interface StudyOptions { seeds: string[]; hours: number[]; raids: number; variants?: Variant[] }
export const DEFAULT_STUDY: StudyOptions = { seeds: ['pace-a', 'pace-b', 'pace-c', 'pace-d'], hours: [1, 3, 6, 12], raids: 24 };
const CARD_PREFERENCE = ['revive_once', 'lifesteal', 'heal_after_wave', 'stat_pct', 'shield_start', 'double_strike_chance', 'execute_below', 'thorns', 'gold_pct', 'souls_pct'];

/** Every post of dungeon n on `stance` (Protect only where offered: boss posts; minion rooms stay Balanced). */
export function withStance(c: CompanyState, n: number, stance: StanceId): CompanyState {
  return { ...c, dungeons: c.dungeons.map(d => {
    if (d.n !== n) return d;
    const { stances: _s, ...bare } = d;
    if (stance === 'balanced') return bare;
    const stances = Object.fromEntries(postsOf(d).filter(p => p.kind === 'boss' || !STANCES[stance].bossOnly).map(p => [postKey(p), stance]));
    return { ...bare, stances };
  }) };
}
export interface RaidResult { won: boolean; battles: number; battleWins: number; heroDamagePct: number; incidents: number }
/** One raid, played like simulate.ts `playRaid` (forks `turn % options`, the policy player's picks). */
export function playVariant(c: CompanyState, n: number, v: Variant): RaidResult {
  c = startRaid(withStance(c, n, v.stance), n);
  const { incidents: _i, ...bare } = c.raid!;
  c = { ...c, raid: v.incidents ? { ...bare, incidents: true } : bare };
  const max = c.raid!.heroes.reduce((t, h) => t + h.maxHp, 0);
  let battles = 0, battleWins = 0, damage = 0, incidents = 0;
  for (let guard = 0; guard < 600 && c.raid; guard++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') {
      const b = r.battle!; battles++; if (b.winner === 'crew') battleWins++; incidents += b.incidents?.length ?? 0;
      for (const h of r.heroes) if (b.finalHp[h.id] !== undefined) damage += Math.max(0, h.hp - b.finalHp[h.id]!);
      c = resolveRaidBattle(c);
    } else if (r.stage === 'pick') {
      const offer = r.offer!;
      const best = offer.find(isSkillOffer) ?? [...offer].sort((a, b) => CARD_PREFERENCE.indexOf(CONTENT.cards.find(x => x.id === a)?.effect.type ?? '') - CARD_PREFERENCE.indexOf(CONTENT.cards.find(x => x.id === b)?.effect.type ?? ''))[0]!;
      c = pickOffer(c, best);
    } else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[r.turn % r.fork!.options.length]!);
  }
  return { won: !!c.lastOutcome?.won, battles, battleWins, heroDamagePct: max ? (damage / max) * 100 : 0, incidents };
}
export interface Cell { hours: number; dungeon: number[]; variant: string; raids: number; winPct: number; battleWinPct: number; heroDamagePct: number; incidentsPerBattle: number }
const r1 = (x: number) => Math.round(x * 10) / 10;
export function runStudy(o: StudyOptions = DEFAULT_STUDY): Cell[] {
  const cells: Cell[] = [];
  for (const hours of o.hours) {
    const acc = new Map<string, { raids: number; wins: number; battles: number; bw: number; dmg: number; inc: number }>();
    const dungeons: number[] = [];
    for (const seed of o.seeds) {
      const base = simulatePacing(seed, hours).company;
      const n = (base.dungeons.find(d => !d.cleared) ?? base.dungeons.at(-1)!).n;
      dungeons.push(n);
      for (let t = 0; t < o.raids; t++) {
        const c = arrange({ ...base, raid: null, counters: { ...base.counters, raids: base.counters.raids + t } }, n);
        for (const v of o.variants ?? VARIANTS) {
          const res = withOnly(v.only, () => playVariant(c, n, v));
          const a = acc.get(v.id) ?? { raids: 0, wins: 0, battles: 0, bw: 0, dmg: 0, inc: 0 };
          a.raids++; a.wins += res.won ? 1 : 0; a.battles += res.battles; a.bw += res.battleWins; a.dmg += res.heroDamagePct; a.inc += res.incidents;
          acc.set(v.id, a);
        }
      }
    }
    for (const v of o.variants ?? VARIANTS) {
      const a = acc.get(v.id)!;
      cells.push({ hours, dungeon: dungeons, variant: v.id, raids: a.raids, winPct: r1(a.wins / a.raids * 100), battleWinPct: r1(a.bw / Math.max(1, a.battles) * 100), heroDamagePct: r1(a.dmg / a.raids), incidentsPerBattle: r1(a.inc / Math.max(1, a.battles)) });
    }
  }
  return cells;
}
/** Markdown: per age, each variant's raid win %, its delta against Balanced (pp), battle win % and hero HP removed in fights. */
export function formatStudy(cells: Cell[]): string {
  const lines = ['| Age | Frontier | Variant | Raid win % | Δ vs Balanced (pp) | Battle win % | Hero HP removed in fights (% of party, per raid) | Incidents / battle |', '|---|---|---|---|---|---|---|---|'];
  for (const hours of [...new Set(cells.map(c => c.hours))]) {
    const row = cells.filter(c => c.hours === hours), base = row.find(c => c.variant === 'balanced')!;
    for (const c of row) lines.push(`| ${hours} h | D${[...new Set(c.dungeon)].join('/D')} | ${c.variant} | ${c.winPct} | ${c.variant === 'balanced' ? '—' : `${c.winPct - base.winPct >= 0 ? '+' : ''}${r1(c.winPct - base.winPct)}`} | ${c.battleWinPct} | ${c.heroDamagePct} | ${c.incidentsPerBattle} |`);
  }
  return lines.join('\n');
}
