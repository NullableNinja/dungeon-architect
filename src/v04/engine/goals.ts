import { hirePrice } from './actions';
import { PAGE_IDS, claimablePages, pageProgress, type AlbumPageId } from './album';
import { awaySummary } from './away';
import { BUYOUT, buyoutShares, deepestCleared } from './buyout';
import type { CompanyState } from './company';
import { rankCapped } from './caps'; // v1 E8 caps
import { CONTENT, monsterText } from './content';
import { themeText, trapText } from './content05';
import { MAX_RANK } from './data';
import { dungeonName, managerCost, reviewRaids } from './data05';
import { ensureDaily, claimableCount, type DailyObjective } from './daily';
import { capacity, postOf, raidsToClear, tileUpgradeCost, type DungeonState } from './dungeon';
import { endlessHolds } from './endless/hold'; // E2
import { FIRST_SESSION, isInterim } from './firstSession';
import { attributeCost, canPromote, rankCap } from './economy';
import { abbreviate } from './format';
import { monsterRarity } from './recruit';
import { lockedByRaid, promoteFee, promotionTarget } from './roster';
import { BOSS_GATES, CORES, type BossGate } from './types';

/**
 * v0.8 WP-11 goals ladder (designer brief §5): Now / Today / Long for the strip on Home. Pure: the UI turns each
 * goal's `go` into one tap. `free` marks "something free to claim", the only thing that earns a red dot.
 */
export type GoalTab = 'crew' | 'gear' | 'hire' | 'company';
export type GoalLink =
  | { tab: GoalTab }
  | { collect: true }
  | { briefing: true }
  | { tile: number; n: number }
  | { gate: BossGate; n: number }
  | { office: number }
  | { dungeon: number };
/** `text` is the action (up to two short lines on a phone); `detail` is one line of numbers or context. */
export interface Goal { id: string; text: string; detail?: string; free: boolean; go: GoalLink; cost?: number }
export interface Goals { now: Goal; today: Goal & { done: number; total: number; open?: DailyObjective }; long: Goal | null }

const GATE_NAME: Record<BossGate, string> = { final: 'Dungeon Heart', mid: 'Mid-boss room', mini: 'Mini-boss room' };
const g = (n: number) => `${abbreviate(n)} g`;
const frontierOf = (c: CompanyState) => c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!;
const dname = (d: DungeonState) => dungeonName(d.n, themeText(d.theme).name);
const className = (id: string) => CONTENT.adventurers.classes.find(k => k.id === id)?.name ?? 'Special Cases';
const coreName = (id: string) => CONTENT.company.attributes.find(a => a.id === id)?.name ?? id;

/** Paid candidates for "Now": each with its gold cost. */
function paidOptions(c: CompanyState, d: DungeonState): Goal[] {
  const out: Goal[] = [];
  // Cheapest room or trap upgrade in the dungeon being raided.
  let best: { i: number; cost: number } | null = null;
  d.tiles.forEach((t, i) => {
    if (t.kind !== 'minion_room' && t.kind !== 'trap') return;
    const cost = tileUpgradeCost(c, d.n, i);
    if (!best || cost < best.cost) best = { i, cost };
  });
  if (best) {
    const { i, cost } = best as { i: number; cost: number };
    const t = d.tiles[i]!;
    const what = t.kind === 'trap' && t.trap ? trapText(t.trap).name : 'Minion room';
    out.push({ id: `upgrade:${d.n}:${i}`, text: `Upgrade ${what}`, detail: `→ Lv ${t.level + 1} · ${g(cost)}`, free: false, cost, go: { tile: i, n: d.n } });
  }
  // Cheapest training level below the rank cap.
  const core = [...CORES].filter(k => c.attributes[k] < rankCap(c.rank)).sort((a, b) => c.attributes[a] - c.attributes[b])[0];
  if (core) {
    const cost = attributeCost(c.attributes[core] + 1, c.rank);
    out.push({ id: `train:${core}`, text: `Train ${coreName(core)}`, detail: `→ Lv ${c.attributes[core] + 1} · ${g(cost)}`, free: false, cost, go: { tab: 'company' } });
  }
  // Merger: three of a type and rarity that can still be merged.
  const groups = new Map<string, string[]>();
  for (const m of c.monsters) {
    if (m.keepLoadout || lockedByRaid(c, m.uid) || !promotionTarget(monsterRarity(m), c)) continue; // v1 E8: c = the caps
    const key = `${m.type}|${monsterRarity(m)}`;
    groups.set(key, [...(groups.get(key) ?? []), m.uid]);
  }
  const ready = [...groups.entries()].filter(([, uids]) => uids.length >= 3).sort(([a], [b]) => a.localeCompare(b))[0];
  if (ready) {
    const [type, rarity] = ready[0].split('|') as [Parameters<typeof monsterText>[0], Parameters<typeof promoteFee>[1]];
    const cost = promoteFee(c, rarity);
    out.push({ id: `merger:${type}:${rarity}`, text: `Merger ready: 3 ${monsterText(type).name}s`, detail: g(cost), free: false, cost, go: { tab: 'crew' } });
  }
  // A supervisor for a cleared dungeon that has none.
  const unmanaged = c.dungeons.find(x => x.cleared && !x.manager);
  if (unmanaged) {
    const cost = managerCost(unmanaged.n);
    out.push({ id: `supervisor:${unmanaged.n}`, text: `Hire a supervisor for D${unmanaged.n}`, detail: g(cost), free: false, cost, go: { office: unmanaged.n } });
  }
  return out;
}

/** The cheapest high-value action right now. */
export function nowGoal(c: CompanyState, now: number): Goal {
  const away = awaySummary(c, now);
  if (away.meaningful) {
    return { id: 'collect', text: 'Collect all', detail: `${g(away.gold)}${away.dungeons.length > 1 ? ` · ${away.dungeons.length} dungeons` : ''}`, free: true, go: { collect: true } };
  }
  // v0.8 review M-3: a cleared dungeon still on its Interim Supervisor (25%): making it permanent is free.
  const interim = c.dungeons.find(x => x.cleared && isInterim(x));
  if (interim) return { id: `supervisor-permanent:${interim.n}`, text: 'Make your supervisor permanent (free)', detail: `D${interim.n} earns ${FIRST_SESSION.interimPct}% until you do`, free: false, cost: 0, go: { office: interim.n } };
  if (c.tavern.candidates.length > 0 && hirePrice(c) === 0) return { id: 'free-hire', text: 'Hire a monster', detail: 'Free', free: true, go: { tab: 'hire' } };
  const d = frontierOf(c);
  // Idle monsters and an open boss-room desk: posting them costs nothing.
  const idle = c.monsters.filter(m => !postOf(c, m.uid) && !endlessHolds(c, m.uid)); // E2: held by the Endless Dungeon is not idle
  if (idle.length && !(c.raid?.dungeon === d.n && c.raid.stage === 'battle')) {
    const gate = BOSS_GATES.slice().reverse().find(k => d.bosses[k].length < capacity(d, { kind: 'boss', gate: k }, c));
    if (gate) {
      const who = idle.length === 1 ? (idle[0]!.name ?? monsterText(idle[0]!.type).name) : `${idle.length} idle monsters`;
      return { id: `post:${d.n}:${gate}`, text: `Post ${who}`, detail: `to the ${GATE_NAME[gate]}`, free: false, cost: 0, go: { gate, n: d.n } };
    }
  }
  if (c.rank < MAX_RANK && canPromote(c.attributes, c.rank) && c.counters.raidsWon >= reviewRaids(c.rank) && !rankCapped(c) /* v1 E8 */) {
    return { id: 'promote', text: 'File for promotion', detail: `to rank ${c.rank + 1}`, free: false, cost: 0, go: { tab: 'company' } };
  }
  const options = paidOptions(c, d).sort((a, b) => a.cost! - b.cost!);
  const affordable = options.find(o => o.cost! <= c.gold);
  if (affordable) return affordable;
  const upgrade = options.find(o => o.id.startsWith('upgrade:'));
  if (upgrade) return { ...upgrade, detail: `${upgrade.detail!.split(' · ')[0]} · ${g(upgrade.cost! - c.gold)} to go` };
  return { id: 'raid', text: 'Win raids for gold', detail: dname(d), free: false, go: { dungeon: d.n } };
}

/** Today's Briefing: claimable first, else progress and the first open objective. */
export function todayGoal(c: CompanyState, today: string): Goals['today'] {
  const daily = c.daily?.date === today ? c.daily : ensureDaily(c, today).daily!;
  const view = { ...c, daily };
  const ready = claimableCount(view);
  const done = daily.claimed.filter(Boolean).length, total = daily.objectives.length;
  const open = daily.objectives.find((_, i) => !daily.claimed[i]);
  return {
    id: 'briefing', done, total, ...(open ? { open } : {}), free: ready > 0, go: { briefing: true },
    text: `Briefing ${done}/${total}`, ...(ready > 0 ? { detail: `${ready} to claim` } : done >= total ? { detail: 'All filed' } : {}),
  };
}

/** The nearest long goal: a Case Files page, this dungeon's clear, or the Investor Buyout. */
export function longGoal(c: CompanyState): Goal | null {
  const claim = claimablePages(c)[0];
  if (claim) return { id: `casefile:${claim}`, text: 'Case Files reward', detail: `${className(claim)} page`, free: true, go: { tab: 'company' } };
  const options: (Goal & { progress: number })[] = [];
  const d = frontierOf(c);
  if (!d.cleared) {
    const total = raidsToClear(c, d.n); // v1.0 readiness #9
    options.push({ id: `clear:${d.n}`, text: `Clear ${dname(d)}`, detail: `${d.raidsWon}/${total} raids`, free: false, progress: d.raidsWon / total, go: { dungeon: d.n } });
  }
  let page: { id: AlbumPageId; owned: number; total: number } | null = null;
  for (const id of PAGE_IDS) {
    const p = pageProgress(c, id);
    if (p.complete || p.owned === 0) continue;
    if (!page || p.owned / p.total > page.owned / page.total) page = { id, owned: p.owned, total: p.total };
  }
  if (page) options.push({ id: `casefile:${page.id}`, text: `Case Files: ${className(page.id)}`, detail: `${page.owned}/${page.total} on file`, free: false, progress: page.owned / page.total, go: { tab: 'company' } });
  const deep = deepestCleared(c);
  if (deep >= BUYOUT.unlockDungeon - 1) {
    if (deep < BUYOUT.unlockDungeon) options.push({ id: 'buyout', text: 'Investor Buyout', detail: `opens at D${BUYOUT.unlockDungeon} clear`, free: false, progress: deep / BUYOUT.unlockDungeon, go: { tab: 'company' } });
    else {
      const shares = buyoutShares(c), next = Math.floor((deep + 1 - BUYOUT.base) ** BUYOUT.power);
      options.push({ id: 'buyout', text: 'Investor Buyout', detail: `${shares} shares now · ${next} after D${deep + 1}`, free: false, progress: shares / next, go: { tab: 'company' } });
    }
  }
  const best = options.sort((a, b) => b.progress - a.progress || a.id.localeCompare(b.id))[0];
  if (!best) return null;
  const { progress: _p, ...goal } = best;
  return goal;
}

/** All three goals at once (`today` is a yyyy-mm-dd local date key). */
export function nextGoals(c: CompanyState, now: number, today: string): Goals {
  return { now: nowGoal(c, now), today: todayGoal(c, today), long: longGoal(c) };
}

/** The tab a goal opens, for callers that only route tabs. */
export const goalTab = (go: GoalLink): GoalTab | 'home' => ('tab' in go ? go.tab : 'home');

/**
 * WP-11 red-dot rule: a tab gets a dot only for something free to claim. Home: supervisor income worth collecting or a
 * finished Briefing objective; Hire: a free hire; Company: a Case Files page reward. Every other tab: never.
 */
export function freeClaims(c: CompanyState, now: number, today: string): { home: boolean; hire: boolean; company: boolean } {
  return {
    home: awaySummary(c, now).meaningful || (c.daily?.date === today && claimableCount(c) > 0),
    hire: c.tavern.candidates.length > 0 && hirePrice(c) === 0,
    company: claimablePages(c).length > 0,
  };
}
