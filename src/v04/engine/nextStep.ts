/**
 * v1.0 W4 (R-049, JUN-10 §3.3): "What should I do next?" A pure ranking of the next few things worth a tap, read from
 * the company as it is. Presentation only: it changes no rule, price or rate, and a paid row's `apply` is the very same
 * fix Get Stronger offers (advice.ts), so nothing here can do what the screens can't.
 *
 * Order:
 * 1. Free blockers, biggest first: idle monsters while desks are empty, an empty boss desk at the frontier, an empty
 *    Director's Chair, a finished Briefing objective, supervisor income worth collecting, then the smaller free wins
 *    (an Interim Supervisor, a promotion, a free hire, a free training level, unworn upgrades, a Case Files page).
 * 2. Cheap, high-impact paid fixes: Get Stronger's list for the frontier, strongest gain first.
 * 3. Otherwise the cheapest upgrade with the gold still to go, and always "Win raids" as the last resort.
 * A paid row never ranks above a free blocker.
 */
import { hirePrice } from './actions';
import { getStronger, lossFix, lostDungeon, type Advice } from './advice';
import { claimablePages } from './album';
import { awaySummary } from './away';
import type { CompanyState } from './company';
import { rankCapped } from './caps'; // v1 E8 caps
import { CONTENT, monsterText } from './content';
import { themeText } from './content05';
import { MAX_RANK, TUNING } from './data';
import { dungeonName, reviewRaids } from './data05';
import { claimableCount } from './daily';
import { directorsOf, seatOf } from './directors';
import { emptyDesks, hireManager, raidsToClear, tempsAt, type DungeonState } from './dungeon';
import { attributeCost, canPromote, rankCap } from './economy';
import { autoEquip } from './equip';
import { FIRST_SESSION, isInterim } from './firstSession';
import { abbreviate } from './format';
import { nowGoal, type GoalLink } from './goals';
import { COVER_ORDER, idleMonsters } from './staffing';
import { CORES, type BossGate } from './types';
import { isUnlocked } from './unlocks';

/**
 * Where a row's Go leads. The goal links (a tab, Collect, the Briefing, a tile or boss room, an office, a dungeon), plus:
 * `staffing` (the Staffing plan), `boss` (point at an empty boss room on the plan), `chair` (the Director's Chair) and
 * `apply` (do the paid fix in place, as Get Stronger does).
 */
export type StepGo = GoalLink | { staffing: true } | { boss: BossGate; n: number } | { chair: number } | { apply: true } | { resume: true } | { defend: true } | { place: 'tavern' | 'notices' | 'hq' | 'hire' }; // 'hq': the walkthrough's Might course (E6 engine/intro/go.ts)
export interface NextStep {
  id: string;
  /** The action, short enough for the Now cell ("Post 9 idle monsters"). */
  text: string;
  /** One line on why it matters. */
  why: string;
  /** "Free", or what it costs ("429 gold"). */
  cost: string;
  /** The Now cell's small line when it says more than the cost ("69 open desks", "674.4K g"). */
  detail?: string;
  free: boolean;
  go: StepGo;
  /** Paid rows: the fix itself (the same function Get Stronger applies). */
  apply?: (c: CompanyState) => CompanyState;
}
export const NEXT_STEPS_MAX = 3;

const GATE_NAME: Record<BossGate, string> = { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart' };
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const frontierOf = (c: CompanyState): DungeonState => c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!;
export const dname = (d: DungeonState) => dungeonName(d.n, themeText(d.theme).name);
const coreName = (id: string) => CONTENT.company.attributes.find(a => a.id === id)?.name ?? id;
const fighting = (c: CompanyState, n: number) => c.raid?.dungeon === n && c.raid.stage === 'battle';
export const costText = (a: Advice) => (a.cost?.gold ? `${abbreviate(a.cost.gold)} gold` : a.cost?.souls ? `${abbreviate(a.cost.souls)} souls` : 'Free');

/** The free rows, in rank order; stops once it has `max` (the Now cell asks for one, so the costly checks wait). */
function freeSteps(c: CompanyState, now: number, today: string, max: number): NextStep[] {
  const out: NextStep[] = [];
  const full = () => out.length >= max;
  const d = frontierOf(c);
  // 1. Idle monsters while desks sit empty anywhere (the dungeon mid-fight can't take staff).
  const idle = idleMonsters(c);
  const desks = c.dungeons.reduce((t, x) => t + (fighting(c, x.n) ? 0 : emptyDesks(x, c)), 0);
  if (idle.length && desks > 0) {
    const k = Math.min(idle.length, desks);
    const who = k === 1 ? `Post ${idle[0]!.name ?? monsterText(idle[0]!.type).name}` : `Post ${k} idle monsters`;
    out.push({ id: 'post-idle', text: who, why: `They're hired but not fighting or earning. ${plural(desks, 'desk')} ${desks === 1 ? 'is' : 'are'} empty.`, cost: 'Free', detail: `Free · ${plural(desks, 'open desk')}`, free: true, go: { staffing: true } });
  }
  // 2. An empty boss desk at the frontier (the idle row above already fills it): parties walk straight past it.
  // H1: rooms checked in staffing's COVER_ORDER (route order), so the row names the room the next hire takes.
  if (!out.length && !full() && !d.cleared && !fighting(c, d.n) && c.monsters.length > 0) {
    const gate = COVER_ORDER.find(g => d.bosses[g].length === 0 && tempsAt(d, { kind: 'boss', gate: g }, c) === 0);
    if (gate) out.push({ id: `boss-desk:${d.n}:${gate}`, text: `Post someone in the ${GATE_NAME[gate]}`, why: 'An empty boss room lets parties walk straight past it. Move a room monster in, or hire one.', cost: 'Free', free: true, go: { boss: gate, n: d.n } });
  }
  if (full()) return out;
  // 3. An empty Director's Chair while a Lord sits unseated.
  if (isUnlocked(c, 'directors') && !d.director && directorsOf(c).some(dir => seatOf(c, dir.id) === null)) {
    out.push({ id: `chair:${d.n}`, text: 'Seat a Director in the Chair', why: 'Your Lords are on the board, and this dungeon’s final boss fights alone.', cost: 'Free', free: true, go: { chair: d.n } });
  }
  if (full()) return out;
  // 4. A finished Briefing objective.
  const ready = isUnlocked(c, 'daily_briefing') && c.daily?.date === today ? claimableCount(c) : 0;
  if (ready > 0) out.push({ id: 'briefing', text: `Claim ${plural(ready, 'Briefing reward')}`, why: 'Finished objectives pay gems. They wait for you.', cost: 'Free', free: true, go: { briefing: true } });
  if (full()) return out;
  // 5. Supervisor income worth collecting.
  const away = awaySummary(c, now);
  if (away.meaningful) out.push({ id: 'collect', text: 'Collect all', why: `${abbreviate(away.gold)} gold waiting from ${plural(away.dungeons.length, 'supervisor')}.`, cost: 'Free', detail: `${abbreviate(away.gold)} g${away.dungeons.length > 1 ? ` · ${away.dungeons.length} dungeons` : ''}`, free: true, go: { collect: true } });
  if (full()) return out;
  // Smaller free wins.
  const interim = c.dungeons.find(x => x.cleared && isInterim(x));
  // H1 (20261226-claude-h1-010): Go makes it permanent in place (it used to open the board and leave it to the player).
  if (interim) { const n = interim.n; out.push({ id: `supervisor-permanent:${n}`, text: 'Make your supervisor permanent', why: `D${n} earns ${FIRST_SESSION.interimPct}% until you do.`, cost: 'Free', free: true, go: { apply: true }, apply: x => hireManager(x, n, now) }); }
  if (full()) return out;
  if (c.rank < MAX_RANK && canPromote(c.attributes, c.rank) && c.counters.raidsWon >= reviewRaids(c.rank) && !rankCapped(c) /* v1 E8 */) {
    out.push({ id: 'promote', text: 'File for promotion', why: `Rank ${c.rank + 1} raises every training cap.`, cost: 'Free', free: true, go: { tab: 'company' } });
  }
  if (full()) return out;
  if (c.tavern.candidates.length > 0 && hirePrice(c) === 0) {
    const left = Math.max(1, TUNING.freeHires - c.monsters.length);
    out.push({ id: 'free-hire', text: 'Hire a monster', why: `Free until you have ${TUNING.freeHires} (${plural(left, 'more free hire')}).`, cost: 'Free', free: true, go: { tab: 'hire' } });
  }
  if (full()) return out;
  const cap = rankCap(c.rank);
  const freeCore = CORES.find(k => c.attributes[k] + 1 <= cap && attributeCost(c.attributes[k] + 1, c.rank) === 0);
  if (freeCore) out.push({ id: `train-free:${freeCore}`, text: `Train ${coreName(freeCore)}`, why: 'The first level each rank is on the house. Every monster gets the bonus.', cost: 'Free', free: true, go: { tab: 'company' } });
  if (full()) return out;
  if (!c.raid) {
    let changes = 0;
    try { changes = autoEquip(c).changes.length; } catch { /* paused */ }
    if (changes) out.push({ id: 'equip', text: `Equip ${plural(changes, 'upgrade')}`, why: 'Better gear is sitting unworn in the stockroom.', cost: 'Free', free: true, go: { apply: true }, apply: x => autoEquip(x).company });
  }
  if (full()) return out;
  if (isUnlocked(c, 'case_files') && claimablePages(c).length) out.push({ id: 'case-files', text: 'Claim a Case Files page', why: 'A finished page pays gems and a Rare Chest.', cost: 'Free', free: true, go: { tab: 'company' } });
  return out;
}

/** Up to `max` next steps, free blockers first (see the module comment). Deterministic for a company, time and day. */
export function nextSteps(c: CompanyState, now: number, today: string, max = NEXT_STEPS_MAX): NextStep[] {
  // H1 (20261226-claude-h1-021, the lead's ruling): a raid in progress or paused comes first, ahead of every chore
  // (nothing else can happen on that dungeon, and a raid on blocks Competitor Analysis visits). The app resumes it.
  if (c.raid) {
    const d = c.dungeons.find(x => x.n === c.raid!.dungeon);
    const resume: NextStep = { id: 'resume-raid', text: `Resume the raid at ${d ? dname(d) : `Dungeon ${c.raid.dungeon}`}`, why: 'A party is inside.', cost: 'Free', free: true, go: { resume: true } };
    return [resume, ...nextStepsAfter(c, now, today, max).filter(r => r.id !== resume.id)].slice(0, max);
  }
  // H1 (20261226-claude-h1-010, the lead's ruling): after a lost raid the fix that moves the odds most comes first,
  // ahead of the supervisor, the Briefing and every other non-combat row.
  // h1-018 (the lead's ruling): the same loss, and the same fix, as the statement's "biggest fix" (`lossFix`), also once
  // the report is filed (`lostDungeon` reads `lossStreak` then). With no fix at all, the Menu heads with `strengthNote`.
  const lost = lostDungeon(c);
  const fix = lost !== null ? lossFix(c, lost) ?? undefined : undefined;
  if (fix) {
    const first: NextStep = { id: `advice:${fix.kind}`, text: fix.title, why: `The fix that moves the odds most for the next raid. ${fix.detail}`.trim(), cost: costText(fix), free: !fix.cost, go: { apply: true }, apply: fix.apply };
    return [first, ...nextStepsAfter(c, now, today, max).filter(r => r.id !== first.id && !(fix!.kind === 'staff' && fix!.title.startsWith('Post ') && r.id === 'post-idle') && !(fix!.kind === 'equip' && r.id === 'equip'))].slice(0, max);
  }
  return nextStepsAfter(c, now, today, max);
}
function nextStepsAfter(c: CompanyState, now: number, today: string, max: number): NextStep[] {
  const rows = freeSteps(c, now, today, max);
  if (rows.length < max) {
    const d = frontierOf(c);
    let paid: Advice[] = [];
    try { paid = getStronger(c, d.n, max).filter(a => a.kind !== 'replay' && ((a.cost?.gold ?? 0) > 0 || (a.cost?.souls ?? 0) > 0)); } catch { /* the state moved on */ }
    // (free fixes are already rows above)
    for (const a of paid) {
      rows.push({ id: `advice:${a.kind}`, text: a.title, why: `${a.detail}${a.gainPct > 0 ? ` +${a.gainPct}% crew power here.` : ''}`, cost: costText(a), free: false, go: { apply: true }, apply: a.apply });
    }
    if (!paid.length) {
      const goal = nowGoal(c, now);
      if (goal.cost && goal.cost > 0 && !rows.some(r => r.id === goal.id)) rows.push({ id: goal.id, text: goal.text, why: goal.detail ?? '', cost: `${abbreviate(goal.cost)} gold`, free: false, go: goal.go });
    }
    if (!d.cleared) {
      const left = raidsToClear(c, d.n) - d.raidsWon; // v1.0 readiness #9
      rows.push({ id: `raid:${d.n}`, text: `Win raids at ${dname(d)}`, why: `${plural(left, 'more win')} clear${left === 1 ? 's' : ''} it. Raiding always works.`, cost: 'Free', detail: `${d.raidsWon}/${raidsToClear(c, d.n)} raids`, free: true, go: { dungeon: d.n } });
    }
  }
  return rows.slice(0, max);
}
