// Competitor Analysis v2, phase P9 (docs/58 §9, §11.3, §12, §16): the meta between visits. The Intelligence Division
// (24 nodes in four branches, bought top-down with Intel, never gold; the Field Operations branch adds at most +15% to
// any stat), the Liaison branch's four small hooks into the main game (board shapes for Renovate, trophies and the
// certificate on HQ › Company, Market Intelligence on Home, Nemesis intel without a voucher), Contract Terms (opt-in
// clauses, +10% Intel each) and Market Research briefs (trays that stop filling when full; nothing expires).
//
// Light on purpose: the save repair (siteVisitSave.ts) and the main game's hooks import this file, so it holds data and
// pure functions only, never the event library or the rivals' copy (the Site Visit screen's own chunk loads those).
// Every name and line is a functional draft for the narrative owner (docs/10, docs/55).
import { createRng } from '../../engine/rng';
import type { CompanyState } from './company';
import { CLASS_IDS, type ClassId } from './types';
import type { ShapeId } from './board';
import { VISIT, type Dept } from './siteVisitData';
import type { SiteVisitDept } from './siteVisitCore';
// No import of siteVisitSave (it imports this file for the repair): the stored department is read as it is; its
// voucher clock is pure (deptAt), so writing it back unchanged loses nothing.
const deptOf = (c: Pick<CompanyState, 'siteVisits'>): SiteVisitDept | null => c.siteVisits ?? null;

const fail = (message: string): never => { throw new Error(message); };

// ---------------------------------------------------------------- the Intelligence Division (docs/58 §9.2)
/** The four branches, by their doc 58 manifest prefix (tree_nodes: `node_<branch>_<1..6>`). */
export type BranchId = 'fo' | 'an' | 'lo' | 'li';
export const BRANCH_IDS: readonly BranchId[] = ['fo', 'an', 'lo', 'li'];
export const BRANCHES: Record<BranchId, { name: string; line: string }> = {
  fo: { name: 'Field Operations', line: 'Power: at most +15% to any stat' },
  an: { name: 'Analysis', line: 'Information: see more, guess less' },
  lo: { name: 'Logistics', line: 'Build control: more rerolls, Shreds and pins' },
  li: { name: 'Liaison (HQ)', line: 'Acts in the main game. Never gold' },
};
export interface DivisionNode { id: string; branch: BranchId; tier: number; name: string; cost: number; effect: string }
/**
 * docs/58 §9.2's 24 nodes. The doc's own costs add up to 3,740 Intel while its text says "about 2,400" (41 visits at
 * ~58 Intel). The shipped engine pays 61.5 Intel a visit without dossier stars and 71.4 with a first visit's stars
 * (tools/sim/siteVisitMeta.sim.ts, 480 visits a row), so every cost is the doc's × 0.785, rounded to 5: 2,935 Intel,
 * which keeps the doc's guard (the whole tree in about 41 visits) and its shape.
 */
const RAW: Record<BranchId, [string, number, string][]> = {
  fo: [
    ['Fitness Allowance', 45, '+3% HP on every visit'],
    ['Self-Defence Course', 70, '+3% attack and magic'],
    ['Hard Hat Policy', 95, '+3% defence and resistance'],
    ['Field Rations', 125, 'Break Rooms heal 10% more'],
    ['Hazard Allowance', 175, '+3% to every stat'],
    ['Combat Pay', 235, '+3% speed'],
  ],
  an: [
    ['Floor Plans', 65, 'The day track reads two more rolled days ahead'],
    ['Odds Sheet', 80, 'Mystery choices show what each outcome does, with its odds'],
    ['Foe Dossier', 110, 'The next fight you can see coming names its foes'],
    ['Pattern Recognition', 140, 'Start every visit with one more Red Tape'],
    ['Leaked Org Chart', 175, 'Every dossier shows the CEO\u2019s second phase from day 1'],
    ['Second Opinion', 235, 'Once a visit, roll the d20 again and keep either'],
  ],
  lo: [
    ['Extra Draft', 65, 'One more reroll a visit'],
    ['Shredder Access', 85, 'One more Shred a visit'],
    ['Supply Contract', 110, 'The first Procurement of a visit gives one item on the house'],
    ['Preferred Supplier', 140, 'Field Kit finds come one grade better, 1 in 5'],
    ['Second Pin', 190, 'One more pinned card (from Seniority 0)'],
    ['Merger Clearance', 235, 'Merger proposals from Lv 4'],
  ],
  li: [
    ['Benchmark Report', 55, 'Each rival beaten adds its floor plan to Renovate'],
    ['Trophy Wall', 45, 'Rival logos as trophies on HQ \u203a Company'],
    ['Market Intelligence', 110, 'Home shows the party after next'],
    ['Industrial Espionage', 155, 'Once a rival, file the Nemesis intel without a voucher'],
    ['Headhunting', 125, 'Rival defectors\u2019 looks on file at HQ \u203a Company'],
    ['Annual Review', 70, 'A framed certificate of your best day per rival'],
  ],
};
export const DIVISION_NODES: readonly DivisionNode[] = BRANCH_IDS.flatMap(b => RAW[b].map(([name, cost, effect], i): DivisionNode => ({ id: `${b}_${i + 1}`, branch: b, tier: i + 1, name, cost, effect })));
const NODE_BY_ID = new Map(DIVISION_NODES.map(n => [n.id, n]));
export const nodeById = (id: string) => NODE_BY_ID.get(id);
export const TREE_COST = DIVISION_NODES.reduce((t, n) => t + n.cost, 0);
export const NODES_PER_BRANCH = 6;
/** Nodes bought in a branch (0–6, top-down). */
export const branchLevel = (d: SiteVisitDept | null | undefined, b: BranchId) => Math.max(0, Math.min(NODES_PER_BRANCH, Math.floor(d?.tree?.[b] ?? 0)));
export function hasNode(d: SiteVisitDept | null | undefined, id: string): boolean {
  const n = nodeById(id);
  return !!n && branchLevel(d, n.branch) >= n.tier;
}
/** The next node a branch sells (null when the branch is done). */
export const nextNode = (d: SiteVisitDept | null | undefined, b: BranchId): DivisionNode | null => (branchLevel(d, b) >= NODES_PER_BRANCH ? null : nodeById(`${b}_${branchLevel(d, b) + 1}`)!);
export const intelHeld = (d: SiteVisitDept | null | undefined) => Math.max(0, Math.floor(d?.intelPoints ?? 0));
export const nodesOwned = (d: SiteVisitDept | null | undefined) => BRANCH_IDS.reduce((t, b) => t + branchLevel(d, b), 0);
/** Why node `id` can't be bought now (null: it can). Intel only: there is no gold price and nothing is sold. */
export function buyBlock(c: CompanyState, id: string, now: number): string | null {
  const d = deptOf(c);
  const n = nodeById(id);
  if (!d || !n) return 'The Intelligence Division opens with Competitor Analysis.';
  if (branchLevel(d, n.branch) >= n.tier) return 'Already filed.';
  if (branchLevel(d, n.branch) !== n.tier - 1) return `File ${nodeById(`${n.branch}_${n.tier - 1}`)!.name} first: each branch is bought top-down.`;
  if (intelHeld(d) < n.cost) return `Needs ${n.cost} Intel (you have ${intelHeld(d)}).`;
  return null;
}
/** Buy a node with Intel (docs/58 §9.2). A visit in progress keeps what it started with; the node acts from the next one. */
export function buyNode(c: CompanyState, id: string, now: number): CompanyState {
  const block = buyBlock(c, id, now);
  if (block) fail(block);
  const d = deptOf(c)!, n = nodeById(id)!;
  return { ...c, siteVisits: { ...d, intelPoints: intelHeld(d) - n.cost, tree: { ...d.tree, [n.branch]: n.tier } } };
}
/** The Field Operations nodes as the visit's hidden build cards (siteVisitData DIVISION_CARDS), and Floor Plans. */
export function divisionCards(d: SiteVisitDept | null | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  for (let t = 1; t <= branchLevel(d, 'fo'); t++) out[`div_fo_${t}`] = 1;
  if (hasNode(d, 'an_1')) out.div_an_1 = 1;
  return out;
}
/** The Division's stat bonus in all (the five +3% nodes): the tab's meter against the +15% cap. */
export const divisionPct = (d: SiteVisitDept | null | undefined) => [1, 2, 3, 5, 6].filter(t => branchLevel(d, 'fo') >= t).length * 3;
/** What the Division gives a visit at its start (docs/58 §9.2 Analysis and Logistics). */
export function divisionStart(d: SiteVisitDept | null | undefined): { rerolls: number; shreds: number; redTape: number; opinions: number; supply: number; mergerAt: number | null; pins: number } {
  return {
    rerolls: hasNode(d, 'lo_1') ? 1 : 0, shreds: hasNode(d, 'lo_2') ? 1 : 0, redTape: hasNode(d, 'an_4') ? 1 : 0,
    opinions: hasNode(d, 'an_6') ? 1 : 0, supply: hasNode(d, 'lo_3') ? 1 : 0, mergerAt: hasNode(d, 'lo_6') ? 4 : null, pins: hasNode(d, 'lo_5') ? 1 : 0,
  };
}
/** Pins an agent may hold: one from Seniority 3, two from 8; Second Pin adds one (at most two). */
export const pinSlotsWith = (seniority: number, d: SiteVisitDept | null | undefined) => Math.min(2, (seniority >= 8 ? 2 : seniority >= 3 ? 1 : 0) + divisionStart(d).pins);

// ---------------------------------------------------------------- the Liaison branch (docs/58 §9.3): the main game's hooks
/** Rivals whose CEO has been beaten (the dossier's first star, or a later chapter open). */
export function rivalsBeaten(d: SiteVisitDept | null | undefined): number[] {
  const out: number[] = [];
  for (let ch = 1; ch <= VISIT.chapters; ch++) if (((d?.stars?.[String(ch)] ?? 0) & 1) === 1 || ch < (d?.chapters ?? 1)) out.push(ch);
  return out;
}
/** Each rival's floor plan for Renovate (Benchmark Report): a shape from its own premises (doc 53's depth table). */
export const RIVAL_SHAPES: Record<number, ShapeId> = { 1: 'switchbacks', 2: 'lanes', 3: 'braids', 4: 'twin', 5: 'twin', 6: 'run', 7: 'lanes', 8: 'braids' };
/** Hook for engine/reshape.ts `unlockedShapes`: the shapes Benchmark Report adds (a layout choice, never income). */
export function benchmarkShapes(c: Pick<CompanyState, 'siteVisits'>): ShapeId[] {
  const d = c.siteVisits;
  if (!hasNode(d, 'li_1')) return [];
  return [...new Set(rivalsBeaten(d).map(ch => RIVAL_SHAPES[ch]!))];
}
/** Hook for Home's chips (Market Intelligence): whether to show the party after next (information only). */
export const marketIntelOn = (c: Pick<CompanyState, 'siteVisits'>) => hasNode(c.siteVisits, 'li_3');
/** Industrial Espionage (li_4): this chapter's Nemesis intel can be filed without a voucher (once a rival). */
export const espionageReady = (d: SiteVisitDept | null | undefined, chapter: number) => hasNode(d, 'li_4') && !d?.spied?.[String(chapter)];
/** Headhunting (li_5): a defector's look for each rival beaten, fixed by the company seed (looks only; never a Case Files card). */
export function headhunted(c: Pick<CompanyState, 'seed' | 'siteVisits'>): { chapter: number; cls: ClassId; key: string }[] {
  if (!hasNode(c.siteVisits, 'li_5')) return [];
  return rivalsBeaten(c.siteVisits).map(chapter => {
    const rng = createRng(c.seed, `sv-headhunt:${chapter}`);
    return { chapter, cls: CLASS_IDS[Math.floor(rng.nextFloat() * CLASS_IDS.length)]!, key: `${c.seed}:sv-defector:${chapter}` };
  });
}

// ---------------------------------------------------------------- Contract Terms (docs/58 §11.3)
export type TermId = 'no_rest' | 'foes' | 'reroll' | 'aides' | 'toll';
export const TERM_IDS: readonly TermId[] = ['no_rest', 'foes', 'reroll', 'aides', 'toll'];
export const TERMS: Record<TermId, { name: string; text: string }> = {
  no_rest: { name: 'No Break Room before the CEO', text: 'Day 29\u2019s Break Room is closed for refurbishment: no heal.' },
  foes: { name: 'Foes +10%', text: 'Every foe hits and soaks 10% more.' },
  reroll: { name: 'One fewer reroll', text: 'Start with one Revise and resubmit fewer.' },
  aides: { name: 'Elites bring two aides', text: 'Day 10 and 20 elites arrive with a second aide.' },
  toll: { name: 'Mysteries cost 5% HP to open', text: 'A Mystery takes 5% of max HP before you see it.' },
};
/** Each clause adds this % to the visit's Intel (never gold). */
export const TERM_INTEL_PCT = 10;
export const TERM_FOES_PCT = 10;
export const TERM_TOLL_PCT = 5;
/** Contract Terms open on a rival's dossier once its CEO has been beaten. */
export const termsOpen = (d: SiteVisitDept | null | undefined, chapter: number) => rivalsBeaten(d).includes(chapter);
export const cleanTerms = (x: unknown): TermId[] => (Array.isArray(x) ? TERM_IDS.filter(t => x.includes(t)) : []);

// ---------------------------------------------------------------- Market Research briefs (docs/58 §12)
export type BriefKind = 'reach' | 'dept' | 'merger' | 'elites' | 'secret' | 'prize' | 'set' | 'ceo' | 'industry';
export const BRIEF_KINDS: readonly BriefKind[] = ['reach', 'dept', 'merger', 'elites', 'secret', 'prize', 'set', 'ceo', 'industry'];
export interface Brief {
  /** A serial (the deal number), the kind, the target and progress; a reach brief's rival, a department brief's department. */
  u: number; k: BriefKind; n: number; p: number; intel: number; ch?: number; dept?: Dept;
  /** The Industry Report's week (its fixed seed). */
  week?: number;
  done?: boolean;
}
export interface BriefTrays {
  daily: Brief[]; weekly: Brief[];
  /** The UTC day the next daily brief arrives and the week the next Industry Report does; null while that tray is full (the clock waits). */
  nextDay: number | null; nextWeek: number | null;
  /** Briefs dealt so far (each brief's serial and seed). */
  dealt: number;
}
export const BRIEFS = { dailyHold: 3, weeklyHold: 2, industryDay: 20, industryIntel: 60 } as const;
const DAY_MS = 86_400_000;
export const dayIndex = (now: number) => Math.floor(Math.max(0, now) / DAY_MS);
/** Weeks start on Monday (UTC): 1970-01-05 is week 1. */
export const weekIndex = (day: number) => Math.floor((day + 3) / 7);
/** Ms until the next daily brief (null while the tray is full). */
export function nextBriefIn(t: BriefTrays, now: number): number | null { return t.nextDay === null ? null : Math.max(0, t.nextDay * DAY_MS - now); }
const DEPTS: readonly Dept[] = ['paperwork', 'facilities', 'compliance'];
/** Deal one daily brief: the pool rotates (each deal draws from the company seed and its serial). */
function dealDaily(seed: string, serial: number, open: number): Brief {
  const rng = createRng(seed, `sv-brief:${serial}`);
  const kinds: BriefKind[] = ['reach', 'reach', 'dept', 'merger', 'elites', 'secret', 'prize', 'set', 'ceo'];
  const k = kinds[Math.floor(rng.nextFloat() * kinds.length)]!;
  switch (k) {
    case 'reach': { const n = [8, 12, 16, 20][Math.floor(rng.nextFloat() * 4)]!; return { u: serial, k, n, p: 0, intel: 15 + Math.round((n - 8) * 10 / 12), ch: 1 + Math.floor(rng.nextFloat() * Math.max(1, open)) }; }
    case 'dept': return { u: serial, k, n: 3, p: 0, intel: 20, dept: DEPTS[Math.floor(rng.nextFloat() * DEPTS.length)]! };
    case 'merger': return { u: serial, k, n: 1, p: 0, intel: 25 };
    case 'elites': return { u: serial, k, n: 2, p: 0, intel: 18 };
    case 'secret': return { u: serial, k, n: 1, p: 0, intel: 20 };
    case 'prize': return { u: serial, k, n: 1, p: 0, intel: 15 };
    case 'set': return { u: serial, k, n: 3, p: 0, intel: 20 };
    default: return { u: serial, k: 'ceo', n: 1, p: 0, intel: 25 };
  }
}
/**
 * The trays at `now` (pure; filing a report or claiming a brief commits them). One daily brief arrives each UTC
 * morning while the tray has room and an Industry Report each Monday; a full tray deals nothing and its clock waits, so
 * nothing is missed (Priya rules 2 and 3). Briefs never expire.
 */
export function briefsAt(c: Pick<CompanyState, 'seed'>, d: SiteVisitDept | null | undefined, now: number): BriefTrays {
  const today = dayIndex(now), week = weekIndex(today);
  const t0 = d?.briefs;
  const t: BriefTrays = t0 ? { ...t0, daily: [...t0.daily], weekly: [...t0.weekly] } : { daily: [], weekly: [], nextDay: today, nextWeek: week, dealt: 0 };
  // A clock set back never deals twice; a tray with room again starts its clock.
  if (t.nextDay !== null && t.nextDay > today + 1) t.nextDay = today + 1;
  if (t.nextWeek !== null && t.nextWeek > week + 1) t.nextWeek = week + 1;
  if (t.nextDay === null && t.daily.length < BRIEFS.dailyHold) t.nextDay = today + 1;
  if (t.nextWeek === null && t.weekly.length < BRIEFS.weeklyHold) t.nextWeek = week + 1;
  const open = Math.max(1, Math.min(VISIT.chapters, d?.chapters ?? 1));
  // One a morning since the last look, while there is room (a long absence fills the tray, never more).
  while (t.nextDay !== null && t.nextDay <= today && t.daily.length < BRIEFS.dailyHold) { t.daily.push(dealDaily(c.seed, t.dealt, open)); t.dealt += 1; t.nextDay += 1; }
  while (t.nextWeek !== null && t.nextWeek <= week && t.weekly.length < BRIEFS.weeklyHold) { t.weekly.push({ u: t.dealt, k: 'industry', n: BRIEFS.industryDay, p: 0, intel: BRIEFS.industryIntel, week: t.nextWeek }); t.dealt += 1; t.nextWeek += 1; }
  if (t.daily.length >= BRIEFS.dailyHold) t.nextDay = null;
  if (t.weekly.length >= BRIEFS.weeklyHold) t.nextWeek = null;
  return t;
}
/** What a filed visit did, for the briefs. */
export interface VisitFacts { chapter: number; day: number; deptLevels: Partial<Record<Dept, number>>; merger: boolean; elites: number; secrets: number; prize: boolean; setMax: number; ceo: boolean; industry?: number }
function measure(b: Brief, f: VisitFacts): number {
  switch (b.k) {
    case 'reach': return f.chapter === b.ch ? f.day : 0;
    case 'dept': return f.deptLevels[b.dept!] ?? 0;
    case 'merger': return f.merger ? 1 : 0;
    case 'elites': return f.elites;
    case 'secret': return f.secrets;
    case 'prize': return f.prize ? 1 : 0;
    case 'set': return f.setMax;
    case 'ceo': return f.ceo ? 1 : 0;
    case 'industry': return f.industry !== undefined && f.industry === b.week ? f.day : 0;
  }
}
/** Progress the trays with a filed visit (a brief keeps its best; a done brief waits to be claimed). */
export function progressBriefs(t: BriefTrays, f: VisitFacts): BriefTrays {
  const up = (b: Brief): Brief => { if (b.done) return b; const p = Math.max(b.p, Math.min(b.n, measure(b, f))); return p >= b.n ? { ...b, p, done: true } : p === b.p ? b : { ...b, p }; };
  return { ...t, daily: t.daily.map(up), weekly: t.weekly.map(up) };
}
/** Claim a done brief's Intel: it leaves the tray, and a tray that was full starts its clock again. */
export function claimBrief(c: CompanyState, u: number, now: number): CompanyState {
  const d = deptOf(c) ?? fail('Competitor Analysis is not open yet.');
  const t = briefsAt(c, d, now);
  const b = [...t.daily, ...t.weekly].find(x => x.u === u) ?? fail('No such brief.');
  if (!b.done) fail('That brief is not done yet.');
  const today = dayIndex(now);
  const trays: BriefTrays = { ...t, daily: t.daily.filter(x => x.u !== u), weekly: t.weekly.filter(x => x.u !== u) };
  if (trays.nextDay === null && trays.daily.length < BRIEFS.dailyHold) trays.nextDay = today + 1;
  if (trays.nextWeek === null && trays.weekly.length < BRIEFS.weeklyHold) trays.nextWeek = weekIndex(today) + 1;
  return { ...c, siteVisits: { ...d, briefs: trays, intelPoints: intelHeld(d) + b.intel, ...(b.k === 'industry' ? { polaroids: (d.polaroids ?? 0) + 1 } : {}) } };
}
/** The Industry Report's fixed visit for a week (docs/58 §12): the same agent, rival and days for everyone, no meta. */
export function industrySpec(week: number): { seed: string; cls: ClassId; chapter: number } {
  const rng = createRng(`week-${week}`, 'sv-industry');
  return { seed: `svw${week.toString(36)}`, cls: CLASS_IDS[Math.floor(rng.nextFloat() * CLASS_IDS.length)]!, chapter: 1 + Math.floor(rng.nextFloat() * 4) };
}
