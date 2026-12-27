/**
 * H1 (20261226-claude-h1-022, the lead's ruling on Tommy's approved navigation case study): the one next-task engine.
 * GO names `nextTask(c)[0]` and does it in one tap; a long press shows the first three. The Now card, What-next, the HQ
 * in-tray and the fix dock read the same list, so no screen ranks on its own. Ranking:
 *   1. resume  a raid in progress or paused;
 *   2. loss    after a lost raid, the statement's own fix (`lossFix`);
 *   3. risky   the next raid reads Risky or Long odds: a free fix that changes the fight odds, else the best fix;
 *   4. claim   things waiting to be claimed (a Field Report to file, the Board's letter or sealed envelopes, supervisor
 *              income, Briefing rewards, a Case Files page,
 *              a promotion to file)
 *              and the chores (the Director's Chair: the lead's ruling, never a Risky fix);
 *   5. upgrade the best one-tap upgrade: free power first (post idle, a boss room, a free hire or level,
 *              equip), then the Branch Office buy that pays back soonest, then the best affordable paid fix;
 *   6. raid    start the next raid.
 * Cheap: built from the engine's own rows and cached per state; the odds come from `nextRaidOdds`, which in the browser
 * never plays a scratch raid inside a task (h1-020), and a list built from unfinished reads is not cached.
 */
import { getStronger, lossFix, oddsBand, type Advice } from './advice';
import { levelAllPlan } from './branches';
import type { CompanyState } from './company';
import type { DungeonState } from './dungeon';
import { abbreviate } from './format';
import { lostDungeon } from './lostDungeon';
import { costText, dname, frontierOf, nextSteps, type NextStep } from './nextStep';
import { nextRaidOdds, oddsDeferrals } from './odds';
import { relocateSource, relocateTeam } from './staffing';
import { stationedIn } from './dungeon';
import { visitReadyToFile } from './siteVisitSave';
import { envelopesHeld, letterAwaiting, openBlock, openEnvelope } from './boardMeeting';
import { BOSS_GATES } from './types';
import { BUILDING_NAME, bestExpansion, buildingUpgrading, dueUpgrade, finishBuildingUpgrades, startBuildingUpgrade } from './buildings'; // H1 h1-035 docs/92

export type TaskTier = 'resume' | 'loss' | 'risky' | 'claim' | 'upgrade' | 'raid';
/** A NextStep (so `runStep` runs it unchanged) with GO's two lines and the rule that ranked it. */
export interface Task extends NextStep {
  /** GO's label: the action ("Resume the raid at Crypt Annex", "Train Sorcery Lv 60 → 61", "Collect all"). */
  title: string;
  /** One line under it: the price or the payoff ("Free", "2,029 gold", "+1.2K/h · pays back in 12 min"). */
  sub: string;
  tier: TaskTier;
}

/** Free rows that add power (the Risky rule's first pick, and the upgrade rule's free group). */
const FREE_POWER = /^(relocate:|post-idle|boss-desk:|free-hire|train-free|equip$|supervisor-permanent:)/;
/** Rows that hand the player something already earned, and the chores (the lead: the Director's Chair is a chore, not a
 * Risky power fix). */
const CLAIM = /^(collect$|briefing$|case-files$|promote$|chair:)/;

function task(s: NextStep, tier: TaskTier, sub?: string): Task {
  return { ...s, title: s.text, sub: sub ?? s.detail ?? s.cost ?? 'Free', tier };
}
function adviceTask(a: Advice, tier: TaskTier, why: string): Task {
  return task({ id: `advice:${a.kind}`, text: a.title, why: `${why} ${a.detail}`.trim(), cost: costText(a), free: !a.cost, go: { apply: true }, apply: a.apply }, tier, costText(a));
}

/** The next raid reads Risky or Long odds: an empty boss room at the frontier, or the whole-raid odds below Even. */
function risky(c: CompanyState, d: DungeonState): boolean {
  if (d.cleared || c.raid) return false;
  if (BOSS_GATES.some(g => d.bosses[g].length === 0)) return true;
  const o = nextRaidOdds(c, d.n);
  return !!o && oddsBand(o.win) === 0;
}

/**
 * H1 (h1-027, the lead via E9): one task from a source loaded lazily (leapfrog's Market Research clearance, behind its
 * switch: its engine pulls in caps and the hero roster, so it stays out of the entry). It ranks first among the
 * upgrades, ahead of Defend; `replacesPaid` retires the paid upgrade row (training a held monster is no help).
 */
export interface SourceTask { id: string; title: string; sub: string; why: string; go: NextStep['go']; replacesPaid?: boolean }
let source: ((c: CompanyState) => SourceTask | null) | null = null;
let sourceGen = 0;
export function setTaskSource(fn: ((c: CompanyState) => SourceTask | null) | null): void { source = fn; sourceGen += 1; }

const cache = new WeakMap<CompanyState, Map<string, Task[]>>();
/** Up to `max` next tasks, ranked (see the module comment). Deterministic for a company, time and day. */
export function nextTask(c: CompanyState, now: number, today: string, max = 3): Task[] {
  const key = `${Math.floor(now / 60_000)}:${today}:${max}:${sourceGen}`;
  const hit = cache.get(c)?.get(key); if (hit) return hit;
  const deferred = oddsDeferrals();
  const list = build(c, now, today, max);
  if (oddsDeferrals() === deferred) { let m = cache.get(c); if (!m) cache.set(c, m = new Map()); m.set(key, list); }
  return list;
}

function build(c: CompanyState, now: number, today: string, max: number): Task[] {
  const out: Task[] = [];
  const seen = new Set<string>();
  const add = (t: Task | null | undefined) => { if (t && !seen.has(t.id) && out.length < max) { seen.add(t.id); out.push(t); } };
  const d = frontierOf(c);
  // The engine's rows (free blockers, claims, the paid fixes), from which every rule below picks.
  let rows: NextStep[] = [];
  try { rows = nextSteps(c, now, today, 12); } catch { rows = []; }
  const reloc = relocateStep(c);
  if (reloc) rows = [reloc, ...rows];
  // 1. A raid in progress or paused.
  if (c.raid) {
    const r = rows.find(s => s.id === 'resume-raid');
    if (r) add(task(r, 'resume', r.why));
  }
  // 2. After a loss: the statement's own fix.
  const lost = c.raid ? null : lostDungeon(c);
  if (lost !== null) { const fix = lossFix(c, lost); if (fix) add(adviceTask(fix, 'loss', 'Moves the odds most.')); }
  // 3. Risky: a free power fix, else the best fix.
  if (!c.raid && lost === null && risky(c, d)) {
    const free = rows.find(s => FREE_POWER.test(s.id));
    if (free) add(task(free, 'risky'));
    else { let best: Advice | undefined; try { best = getStronger(c, d.n, 1).find(a => a.kind !== 'replay'); } catch { best = undefined; } if (best) add(adviceTask(best, 'risky', 'The next raid reads Risky.')); }
  }
  // 4. Claimables. A Competitor Analysis Field Report waiting comes first (S5's check; the Tavern's red primary files it).
  if (visitReadyToFile(c)) add({ id: 'file-report', text: 'File the report', title: 'File the report', why: 'A Competitor Analysis Field Report waits to be filed.', cost: 'Free', free: true, go: { place: 'tavern' }, sub: 'Free', tier: 'claim' });
  // The Board Meeting (h1-030, from Head Office's old in-tray): a letter to answer, else sealed envelopes to open.
  const env = envelopesHeld(c, now);
  if (letterAwaiting(c, now)) add({ id: 'board-letter', text: 'Answer the Board\'s letter', title: 'Answer the Board\'s letter', why: 'Choose a directive for your next 3 raids, or decline them all.', cost: 'Free', free: true, go: { place: 'notices' }, sub: 'Board Meeting', tier: 'claim' });
  // h1-031 (Q3's B1): GO breaks the seal itself (the Board Meeting's own action), and never offers an envelope that
  // cannot be opened yet (a directive still in force), so it can never loop on it.
  else if (env > 0 && !openBlock(c, now)) { const t = `Open ${env === 1 ? 'a sealed envelope' : `${env} sealed envelopes`}`; add({ id: 'board-envelope', text: t, title: t, why: 'A directive for your next 3 raids. It never expires.', cost: 'Free', free: true, go: { apply: true }, apply: x => { try { return openEnvelope(x, Date.now()); } catch { return x; } }, sub: 'Board Meeting', tier: 'claim' }); }
  for (const s of rows) if (CLAIM.test(s.id)) add(task(s, 'claim'));
  // H1 h1-035 (docs/92): a building whose timer ran out and that no tick has finished yet (the clock alone never acts).
  const due = dueUpgrade(c, now);
  if (due) { const to = buildingUpgrading(c, due)!.to; const t = `Open the ${BUILDING_NAME[due]} Lv ${to}`; add({ id: `building-done:${due}`, text: t, title: t, why: 'The expansion is finished.', cost: 'Free', free: true, go: { apply: true }, apply: x => finishBuildingUpgrades(x, Date.now()), sub: 'Free', tier: 'claim' }); }
  // H1 h1-035 (docs/92): the cheapest building ready to expand, first among the upgrades (below loss, Risky and resume,
  // above free power). Never during a raid.
  const grow = c.raid ? null : bestExpansion(c, now);
  if (grow) { const t = `Expand the ${BUILDING_NAME[grow.id]} → Lv ${grow.next.level}: ${grow.next.label}`; const id = grow.id; add({ id: `expand:${id}`, text: t, title: t, why: `Opens ${grow.next.label}.`, cost: `${abbreviate(grow.next.cost)} gold`, free: false, go: { apply: true }, apply: x => { try { return startBuildingUpgrade(x, id, Date.now()); } catch { return x; } }, sub: `${abbreviate(grow.next.cost)} gold${grow.next.timerMs > 0 ? ` · ${Math.round(grow.next.timerMs / 60_000) >= 60 ? `${Math.round(grow.next.timerMs / 3_600_000)} h` : `${Math.round(grow.next.timerMs / 60_000)} min`}` : ''}`, tier: 'upgrade' }); }
  // 5. Upgrades: a registered source's task first (h1-027), free power, the Branch buy that pays back soonest, then the
  // best affordable paid fix.
  let extra: SourceTask | null = null;
  try { extra = c.raid ? null : source?.(c) ?? null; } catch { extra = null; }
  if (extra) add({ id: extra.id, text: extra.title, title: extra.title, why: extra.why, cost: 'Free', free: true, go: extra.go, sub: extra.sub, tier: 'upgrade' });
  for (const s of rows) if (FREE_POWER.test(s.id)) add(task(s, 'upgrade'));
  if (out.length < max) add(branchTask(c, now));
  if (out.length < max && !extra?.replacesPaid) { for (const s of rows) if (s.id.startsWith('advice:') && !s.free) { add(task(s, 'upgrade', s.cost)); break; } }
  // 6. Start the next raid.
  if (!c.raid && out.length < max) {
    add({ id: `defend:${d.n}`, text: `Defend ${dname(d)}`, title: `Defend ${dname(d)}`, why: 'Every raid pays and trains the crew.', cost: 'Free', free: true, go: { defend: true }, sub: 'Next raid', tier: 'raid' });
  }
  return out; // built rule by rule, so already in rank order
}

/** The Branch Office buy that pays back soonest, if within an hour and affordable (levelAllPlan, one buy). */
export function branchTask(c: CompanyState, now: number): Task | null {
  let b;
  try { b = levelAllPlan(c, 1, now, 1).buys[0]; } catch { return null; }
  if (!b || !Number.isFinite(b.payback)) return null;
  const mins = Math.max(1, Math.round(b.payback * 60));
  const back = mins < 60 ? `${mins} min` : '1 h';
  const where = c.dungeons.find(x => x.n === b.n);
  const name = where ? dname(where) : `Dungeon ${b.n}`;
  const text = b.kind === 'hire' ? `Hire the ${name} supervisor` : b.kind === 'promote' ? `Promote the ${name} branch` : `Level up the ${name} branch`;
  const sub = `+${abbreviate(b.gain)}/h · pays back in ${back}`;
  return { id: `branch:${b.kind}:${b.n}`, text, title: text, sub, tier: 'upgrade', why: `+${abbreviate(b.gain)} gold an hour. Pays back in ${back}.`, cost: `${abbreviate(b.cost)} gold`, detail: sub, free: false,
    go: { apply: true }, apply: x => { try { return levelAllPlan(x, 1, Date.now(), 1).after; } catch { return x; } } };
}

/** Q1-006: a new dungeon stands empty and a team can move in: one tap relocates it (the Now card, GO, the statement). */
export function relocateStep(c: CompanyState): NextStep | null {
  const fresh = c.raid ? undefined : [...c.dungeons].reverse().find(x => stationedIn(x).length === 0);
  const from = fresh ? relocateSource(c, fresh.n) : null;
  if (!fresh || from === null) return null;
  const src = c.dungeons.find(x => x.n === from)!, to = fresh.n;
  return { id: `relocate:${to}`, text: `Relocate the team from ${dname(src)}`, why: `${dname(fresh)} has nobody on duty. One tap moves the ${dname(src)} team in, strongest to the Heart first.`,
    cost: 'Free', free: true, go: { apply: true }, apply: x => { try { return relocateTeam(x, from, to, Date.now()); } catch { return x; } } };
}
