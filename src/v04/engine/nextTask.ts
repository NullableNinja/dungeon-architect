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
import { bringStars, relocateSource, relocateTeam, starRefillOn, starsOn, starsToBring } from './staffing';
import { stationedIn } from './dungeon';
import { visitReadyToFile } from './siteVisitSave';
import { envelopesHeld, letterAwaiting, openBlock, openEnvelope } from './boardMeeting';
import { BOSS_GATES } from './types';
import { raidPot } from './data05'; // H1 h1-045: the replay's pot
import { dismissOutcome, startRaid } from './raid'; // H1 h1-045: Replay for gold
import { buildingsTable } from './buildingsCore'; // H1 h1-035 docs/92 (h1-040: the table and its tasks load lazily)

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
  const key = `${Math.floor(now / 60_000)}:${today}:${max}:${sourceGen}:${starsOn() ? 1 : 0}${starRefillOn() ? 1 : 0}`;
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
  // H1 h1-045 (the lead, from Tommy's Basement clear): a dungeon just opened with nobody on duty. GO walks the post-clear
  // sequence (the cleared dungeon's supervisor, then posting anyone idle, then staffing the new dungeon) and never
  // offers the new dungeon's raid, a Risky fix or moving the old crew while it stands empty.
  const postClear = !c.raid && !d.cleared && c.dungeons.some(x => x.cleared) && !stationedIn(d).some(uid => c.monsters.some(m => m.uid === uid));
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
  if (!c.raid && lost === null && !postClear && risky(c, d)) {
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
  // H1 h1-035 (docs/92): a finished expansion to open (a claim), then the cheapest one ready, first among the upgrades
  // (below loss, Risky and resume; above free power), never during a raid. Built by the lazy table (h1-040).
  const bt = buildingsTable();
  let grow: Task | null = null;
  if (bt) { const b = bt.tasks(c, now); if (b.done) add(b.done); grow = c.raid ? null : b.expand; }
  if (grow) add(grow);
  // 5. Upgrades: a registered source's task first (h1-027), free power, the Branch buy that pays back soonest, then the
  // best affordable paid fix.
  let extra: SourceTask | null = null;
  try { extra = c.raid ? null : source?.(c) ?? null; } catch { extra = null; }
  if (extra) add({ id: extra.id, text: extra.title, title: extra.title, why: extra.why, cost: 'Free', free: true, go: extra.go, sub: extra.sub, tier: 'upgrade' });
  if (postClear) {
    // The post-clear sequence, one step at a time: the supervisor, anyone idle posted, then a hire for the new dungeon;
    // short of gold for that hire, a replay of a cleared dungeon earns it.
    for (const s of rows) if (/^supervisor-permanent:/.test(s.id)) add(task(s, 'upgrade'));
    const mgr = c.dungeons.some(x => x.cleared && !x.manager) ? branchTask(c, now) : null;
    if (mgr?.id.startsWith('branch:hire:')) add(mgr);
    // H1 h1-050 (Q2-087, "best forward"): the company's best monsters move to the new dungeon; the old one keeps as full a
    // crew as the rest allows. The step after the supervisor, ahead of posting idle monsters or hiring.
    const stars = starsToBring(c, d.n);
    if (stars.length) { const t = `Bring your stars to ${dname(d)}`, at = d.n; add({ id: `stars:${at}`, text: t, title: t, why: `Your ${stars.length === 1 ? 'strongest monster moves' : `${stars.length} strongest monsters move`} to ${dname(d)}, boss rooms first. The desks they leave are refilled from the break room, then with free commons.`, cost: 'Free', free: true, go: { apply: true }, apply: x => { try { return bringStars(x, at, Date.now()); } catch { return x; } }, sub: 'Free', tier: 'upgrade' }); }
    // h1-053 (the lead): a star beats a free common. With nobody that strong, the free commons staff it: one tap.
    else if (starsOn() && starRefillOn()) { const t = `Staff ${dname(d)}`, at = d.n; add({ id: `stars:${at}`, text: t, title: t, why: `Nobody on your payroll beats a free common, so free commons take ${dname(d)}'s desks. Your other dungeons keep their crews.`, cost: 'Free', free: true, go: { apply: true }, apply: x => { try { return bringStars(x, at, Date.now()); } catch { return x; } }, sub: 'Free', tier: 'upgrade' }); }
    for (const s of rows) if (s.id === 'post-idle') add(task(s, 'upgrade'));
    const hireRow = rows.find(s => s.id === 'free-hire' || s.id === 'advice:hire');
    if (hireRow) { const t = `Staff ${dname(d)}`; add({ ...task(hireRow, 'upgrade', hireRow.cost), id: `staff:${d.n}`, text: t, title: t, why: `${dname(d)} has nobody on duty. A new hire takes its first open desk; your ${dname(c.dungeons.filter(x => x.cleared).at(-1)!)} crew stays with its supervisor.` }); }
    else add(replayTask(c, d.n));
    return out; // no raid while it stands empty: Defend comes back once someone is posted
  }
  for (const s of rows) if (FREE_POWER.test(s.id)) add(task(s, 'upgrade'));
  if (out.length < max) add(branchTask(c, now));
  if (out.length < max && !extra?.replacesPaid) { for (const s of rows) if (s.id.startsWith('advice:') && !s.free) { add(task(s, 'upgrade', s.cost)); break; } }
  // H1 h1-045 (the lead, Tommy couldn't find it): short of gold for anything useful (no paid upgrade on offer), replay a
  // cleared, staffed dungeon for gold. Below loss, Risky and resume; above starting the frontier's raid, unless that
  // raid already reads Likely win (it pays more than any replay).
  if (!c.raid && out.length < max && !out.some(t => !t.free && t.tier === 'upgrade')) {
    const o = d.cleared ? null : nextRaidOdds(c, d.n);
    if (!o || oddsBand(o.win) < 2) add(replayTask(c, d.n));
  }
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

/**
 * H1 h1-045: "Replay <dungeon> for gold": the best gold dungeon among the cleared, staffed ones below `n`. A raid's pot
 * grows with depth and every raid takes about as long, so the deepest staffed one pays the most gold a minute.
 */
export function replayTask(c: CompanyState, n: number): Task | null {
  if (c.raid) return null;
  const staffed = (x: DungeonState) => stationedIn(x).some(uid => c.monsters.some(m => m.uid === uid));
  const best = c.dungeons.filter(x => x.n < n && x.cleared && staffed(x)).sort((a, b) => b.n - a.n)[0];
  if (!best) return null;
  const t = `Replay ${dname(best)} for gold`, at = best.n;
  return { id: `replay:${at}`, text: t, title: t, why: `${dname(best)} is cleared and staffed: every replay pays gold and trains the crew, and it is a safe win.`, cost: 'Free', free: true, sub: `About ${abbreviate(raidPot(at, 1, false))} gold a raid`,
    go: { apply: true }, apply: x => { try { return startRaid(x.lastOutcome ? dismissOutcome(x) : x, at); } catch { return x; } }, tier: 'upgrade' };
}

/** Q1-006: a new dungeon stands empty and a team can move in: one tap relocates it (the Now card, GO, the statement). */
export function relocateStep(c: CompanyState): NextStep | null {
  const fresh = c.raid ? undefined : [...c.dungeons].reverse().find(x => stationedIn(x).length === 0);
  const from = fresh ? relocateSource(c, fresh.n) : null;
  if (!fresh || from === null) return null;
  const src = c.dungeons.find(x => x.n === from)!, to = fresh.n;
  // H1 h1-045 (Tommy, after clearing the Basement; the lead's ruling): a cleared dungeon keeps its crew under its
  // supervisor, so nothing ever suggests moving it out. The source is always the cleared dungeon before the new one, so
  // this row is retired; relocation stays a manual move (Home's Relocate and the staffing board).
  if (src.cleared) return null;
  return { id: `relocate:${to}`, text: `Relocate the team from ${dname(src)}`, why: `${dname(fresh)} has nobody on duty. One tap moves the ${dname(src)} team in, strongest to the Heart first.`,
    cost: 'Free', free: true, go: { apply: true }, apply: x => { try { return relocateTeam(x, from, to, Date.now()); } catch { return x; } } };
}
