import { RARITY_MULT, UNLOCKS } from './data';
import { CONTENT, gearDef } from './content';
import { attributeCost, canPromote, rankCap, soulCost } from './economy';
import { addXp, buySoulLevel, buyAttribute, equip, hire, hirePrice, levelItem, levelItemCost, promote, tavernRarities } from './actions';
import { newCompany, type CompanyState } from './company';
import { capacity, claimIncome, dungeonOf, hireManager, levelUpManager, station, stationedIn, totalLevels, upgradePrice, upgradeTile, type Post } from './dungeon';
import { incomePerHour, managerCost, managerLevelCost } from './data05';
import { NODES_PER_BRANCH, buyTalent, nextTalentCost, type BranchId } from './talents';
import { claimObjective, ensureDaily, objectiveDone } from './daily';
import { autoMerge, salvageItem } from './forge';
import { chestPrice, openChest } from './treasury';
import { chooseBuild, chooseMemo, choosePath, isSkillOffer, pickOffer, resolveRaidBattle, rollDie, startRaid } from './raid';
import { monsterStats } from './stats';
import { CORES, SLOTS, type SubId } from './types';
import { monsterRarity, rarityIndex } from './recruit';
import { CONTRACT, TIER_UNLOCK_RANK } from './data07';
import { LEGENDARY_IDS, hireContract, hireCostFor, lockedByRaid, promoteDonors, promoteFee, promoteMonster, promotionTarget } from './roster';
import { CAREER_UNLOCK_LEVEL, careerPaths, chooseCareer, type CareerEffectKind, type CareerPath } from './careers';

/** Seconds of real play: a roll with its landing, a battle at 2×, and a pick or choice. */
export const SECONDS = { roll: 5, battle: 22, choice: 6 };
const CARD_PREFERENCE = ['revive_once', 'lifesteal', 'heal_after_wave', 'stat_pct', 'shield_start', 'double_strike_chance', 'execute_below', 'thorns', 'gold_pct', 'souls_pct'];
const SOUL_PRIORITY: SubId[] = ['hp', 'atk', 'mag', 'def', 'res', 'spd', 'crit', 'critdmg', 'dodge', 'goldfind'];
const attempt = <T,>(fn: () => T): T | null => { try { return fn(); } catch { return null; } };
/** v0.7 Strategy Board climb order for the policy player: the branch with the fewest nodes, ties in this order. */
const TALENT_ORDER: BranchId[] = ['finance', 'hr', 'operations', 'rnd'];
/** v0.7 simulator switches (design §10): buy Strategy Board nodes, claim the Daily Briefing (4 h of play = 1 day). */
export interface SimOptions { talents: boolean; dailies: boolean }
export const SIM_DEFAULTS: SimOptions = { talents: true, dailies: true };
const power = (c: CompanyState, uid: string) => { const m = c.monsters.find(x => x.uid === uid); if (!m) return 0; const s = monsterStats(c, m); return s.hp * 0.25 + s.atk + s.mag + s.def + s.res; };

/** Strongest monsters guard the Dungeon Heart, then the mid- and mini-boss, then rooms. */
export function arrange(c: CompanyState, n: number): CompanyState {
  const d = dungeonOf(c, n);
  // The best monsters defend the dungeon being raided; managed dungeons keep earning with whoever is left.
  const free = c.monsters.map(m => m.uid).sort((a, b) => power(c, b) - power(c, a));
  const posts: Post[] = [{ kind: 'boss', gate: 'final' }, { kind: 'boss', gate: 'mid' }, { kind: 'boss', gate: 'mini' },
    ...Object.keys(d.rooms).map(k => ({ kind: 'room' as const, tile: Number(k) }))];
  let i = 0;
  for (const post of posts) {
    const take = free.slice(i, i + capacity(d, post, c));
    i += take.length;
    c = station(c, n, post, take);
  }
  return c;
}

/** A sensible-but-simple player's spending between raids. */
export function spend(c: CompanyState, n: number, now: number, opts: SimOptions = SIM_DEFAULTS): CompanyState {
  for (const d of c.dungeons) if (d.cleared && !d.manager && c.gold >= managerCost(d.n) * 1.5) c = hireManager(c, d.n, now);
  // Supervisor levels that pay for themselves within ~2 hours of that dungeon's income.
  for (const x of c.dungeons) for (let guard = 0; guard < 100; guard++) {
    const m = dungeonOf(c, x.n);
    if (!m.manager) break;
    const staff = stationedIn(m).length, tiles = m.tiles.filter(t => t.kind === 'minion_room' || t.kind === 'trap').length;
    const cost = managerLevelCost(m.n, m.manager.level);
    if (cost > 2 * incomePerHour(m.n, totalLevels(m), staff, tiles, m.manager.level) || c.gold < cost) break;
    c = levelUpManager(c, m.n);
  }
  const d = () => dungeonOf(c, n);
  const posts = () => capacity(d(), { kind: 'boss', gate: 'final' }, c) + capacity(d(), { kind: 'boss', gate: 'mid' }, c) + capacity(d(), { kind: 'boss', gate: 'mini' }, c) + Object.keys(d().rooms).length;
  for (let guard = 0; guard < 5000; guard++) {
    if (canPromote(c.attributes, c.rank)) { const up = attempt(() => promote(c)); if (up) { c = up; continue; } }
    const managed = c.dungeons.filter(x => x.manager).reduce((t, x) => t + stationedIn(x).length, 0);
    // v0.7 roster: hire the highest-tier candidate whose tiered price fits the budget.
    if (c.monsters.length < posts() + managed) {
      const pick = bestCandidate(c);
      if (pick !== null) { const hired = attempt(() => hire(c, pick)); if (hired) { c = hired; continue; } }
    }
    const core = [...CORES].filter(k => c.attributes[k] < rankCap(c.rank)).sort((a, b) => c.attributes[a] - c.attributes[b])[0];
    const coreCost = core ? attributeCost(c.attributes[core] + 1, c.rank) : Infinity;
    let gearPick: { uid: string; cost: number } | null = null;
    if (c.rank >= UNLOCKS.blacksmith) for (const m of c.monsters) for (const slot of SLOTS) {
      const item = m.gear[slot] && c.inventory.find(i => i.uid === m.gear[slot]);
      if (item && item.level < 100) {
        const price = levelItemCost(item);
        if (price.bones <= c.bones && (!gearPick || price.gold < gearPick.cost)) gearPick = { uid: item.uid, cost: price.gold };
      }
    }
    const tiles = d().tiles.map((t, i) => ({ t, i })).filter(({ t }) => t.kind === 'minion_room' || t.kind === 'trap');
    const tilePick = tiles.map(({ i }) => ({ i, cost: upgradePrice(c, n, i) })).sort((a, b) => a.cost - b.cost)[0];
    // Training toward the next promotion comes first; rooms, traps and gear get cheap leftovers.
    const options = [
      core ? { kind: 'core', cost: coreCost } : null,
      gearPick ? { kind: 'gear', cost: gearPick.cost * (core ? 4 : 1.5) } : null,
      tilePick ? { kind: 'tile', cost: tilePick.cost * (core ? 5 : 2) } : null,
    ].filter((o): o is { kind: string; cost: number } => !!o).sort((a, b) => a.cost - b.cost);
    const best = options.find(o => c.gold >= (o.kind === 'gear' ? gearPick!.cost : o.kind === 'tile' ? tilePick!.cost : o.cost));
    if (best?.kind === 'core') { c = buyAttribute(c, core!); continue; }
    if (best?.kind === 'gear') { c = levelItem(c, gearPick!.uid); continue; }
    if (best?.kind === 'tile') { c = upgradeTile(c, n, tilePick!.i); continue; }
    const sub = [...SOUL_PRIORITY].sort((a, b) => c.soulLevels[a] - c.soulLevels[b])[0]!;
    const soulPrice = c.rank >= UNLOCKS.soulTuning ? soulCost(c.soulLevels[sub] + 1) : Infinity;
    // v0.7: a Strategy Board node when it costs no more than three soul-tuning levels would.
    const branch = TALENT_ORDER.filter(b => c.talents[b] < NODES_PER_BRANCH).sort((a, b) => c.talents[a] - c.talents[b])[0];
    if (opts.talents && branch && c.souls >= nextTalentCost(c) && nextTalentCost(c) <= 3 * soulPrice) { c = buyTalent(c, branch); continue; }
    if (c.souls >= soulPrice) { c = buySoulLevel(c, sub); continue; }
    break;
  }
  // v0.7 roster: from rank 6, a Hiring Contract whenever 150 gems are banked, until every legendary type is on staff.
  if (c.rank >= TIER_UNLOCK_RANK.epic) for (let guard = 0; guard < 4 && c.gems >= CONTRACT.gems && LEGENDARY_IDS.some(id => !c.monsters.some(m => m.type === id)); guard++) c = hireContract(c);
  // v0.7 careers: everyone at Associate without a path picks the one that helps fights most; then merge duplicates.
  c = pickCareers(c);
  c = mergeDuplicates(c);
  // Treasury: a Rare Chest whenever 40+ gems are banked.
  for (let guard = 0; guard < 50 && c.gems >= chestPrice(c, 'rare'); guard++) c = openChest(c, 'rare').company;
  if (c.rank >= UNLOCKS.blacksmith) {
    c = autoMerge(c).company;
    // Salvage spare commons for bones once the stockroom passes 60 items.
    const worn = new Set(c.monsters.flatMap(m => Object.values(m.gear)));
    const spare = c.inventory.filter(i => i.rarity === 'common' && !i.locked && !worn.has(i.uid)).sort((a, b) => a.level - b.level);
    for (const item of spare) { if (c.inventory.length <= 60) break; c = salvageItem(c, item.uid); }
  }
  const score = (uid: string) => { const i = c.inventory.find(x => x.uid === uid)!; return RARITY_MULT[i.rarity] * (1 + 0.1 * (i.level - 1)); };
  const used = new Set<string>();
  for (const m of [...c.monsters].sort((a, b) => power(c, b.uid) - power(c, a.uid))) for (const slot of SLOTS) {
    const bestItem = c.inventory.filter(i => gearDef(i.defId).slot === slot && !used.has(i.uid)).sort((a, b) => score(b.uid) - score(a.uid))[0];
    if (bestItem) { used.add(bestItem.uid); if (c.monsters.find(x => x.uid === m.uid)!.gear[slot] !== bestItem.uid) c = equip(c, m.uid, bestItem.uid); }
  }
  return arrange(c, n);
}

// ---------- v0.7 roster & careers policy ----------
/** Index of the best affordable tavern candidate (highest tier, then cheapest), or null. */
export function bestCandidate(c: CompanyState): number | null {
  let best: { i: number; tier: number; cost: number } | null = null;
  const rarities = tavernRarities(c);
  c.tavern.candidates.forEach((type, i) => {
    const rarity = rarities[i]!;
    const cost = hireCostFor(c, type, rarity), tier = rarityIndex(rarity);
    if (c.gold < cost || cost >= c.gold * 0.6) return;
    if (!best || tier > best.tier || (tier === best.tier && cost < best.cost)) best = { i, tier, cost };
  });
  return (best as { i: number } | null)?.i ?? null;
}
const CAREER_PRIORITY: CareerEffectKind[] = ['post_stat_pct', 'stat_pct', 'shield_start', 'enemy_stat_pct', 'lifesteal', 'heal_pct', 'heal_post', 'ignore_def', 'splash',
  'taunt', 'weaken_on_hit', 'skill_level', 'poison_stack', 'cleanse_once', 'xp_pct', 'trap_pct', 'gold_pct', 'loot_upgrade', 'bones_per_fight', 'vault_guard', 'room_cost_pct', 'memo_pct', 'hire_pct'];
const pathScore = (path: CareerPath) => Math.min(...path.effects.map(e => CAREER_PRIORITY.indexOf(e.kind)));
/** Merge duplicates: three unpinned, unraided monsters of one type and rarity become one of the next (up to epic). */
export function mergeDuplicates(c: CompanyState): CompanyState {
  for (let guard = 0; guard < 50; guard++) {
    const keep = [...c.monsters].sort((a, b) => b.level - a.level).find(m => !lockedByRaid(c, m.uid) && promotionTarget(monsterRarity(m)) && promoteDonors(c, m.uid).length >= 2
      && promoteFee(c, monsterRarity(m)) < c.gold * 0.5);
    if (!keep) break;
    const merged = attempt(() => promoteMonster(c, keep.uid, promoteDonors(c, keep.uid).slice(0, 2).map(m => m.uid)));
    if (!merged) break;
    c = merged;
  }
  return c;
}
/** Every Associate-or-better monster without a path picks its best-scoring one. */
export function pickCareers(c: CompanyState): CompanyState {
  for (const m of c.monsters) {
    if (m.career || m.level < CAREER_UNLOCK_LEVEL) continue;
    const path = [...careerPaths(m.type)].sort((a, b) => pathScore(a) - pathScore(b))[0];
    if (path) c = chooseCareer(c, m.uid, path.id);
  }
  return c;
}

/** Play one raid to the end. Returns the company and the seconds it took. */
export function playRaid(c: CompanyState, n: number): { company: CompanyState; seconds: number; won: boolean } {
  c = startRaid(c, n);
  let seconds = 0;
  for (let guard = 0; guard < 600 && c.raid; guard++) {
    const r = c.raid;
    if (r.stage === 'roll') { c = rollDie(c); seconds += SECONDS.roll; }
    else if (r.stage === 'battle') { c = resolveRaidBattle(c); seconds += SECONDS.battle; }
    else if (r.stage === 'pick') {
      const offer = r.offer!;
      const skill = offer.find(isSkillOffer);
      const best = skill ?? [...offer].sort((a, b) => CARD_PREFERENCE.indexOf(CONTENT.cards.find(x => x.id === a)?.effect.type ?? '') - CARD_PREFERENCE.indexOf(CONTENT.cards.find(x => x.id === b)?.effect.type ?? ''))[0]!;
      c = pickOffer(c, best); seconds += SECONDS.choice;
    } else if (r.stage === 'build') { c = chooseBuild(c, 0); seconds += SECONDS.choice; }
    else if (r.stage === 'memo') { c = chooseMemo(c, 0); seconds += SECONDS.choice; }
    else if (r.stage === 'fork') { c = choosePath(c, r.fork!.options[r.turn % r.fork!.options.length]!); seconds += SECONDS.choice / 2; }
  }
  return { company: c, seconds, won: !!c.lastOutcome?.won };
}

export interface PacingReport {
  rankHours: Record<number, number>; clearHours: Record<number, number>; firstWinHours: number | null;
  raids: number; wins: number; hours: number; company: CompanyState; passiveShare: number;
  /** Attempts and wins per `dungeon:raid` (replays as `dungeon:R`). */
  trace: Record<string, [number, number]>;
}
/** Play until `maxHours` of active play; offline time is not simulated (managers are claimed in active time only). */
export function simulatePacing(seed: string, maxHours: number, opts: SimOptions = SIM_DEFAULTS): PacingReport {
  let c = newCompany(seed, 0);
  let seconds = 0, losses = 0, raids = 0, wins = 0, passive = 0, active = 0;
  let firstWin: number | null = null;
  const rankHours: Record<number, number> = { 1: 0 };
  const clearHours: Record<number, number> = {};
  const trace: Record<string, [number, number]> = {};
  while (seconds < maxHours * 3600) {
    const now = seconds * 1000;
    for (const d of c.dungeons) if (d.manager) { const before = c.gold; c = claimIncome(c, d.n, now, addXp); passive += c.gold - before; }
    const frontier = c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!;
    // After repeated losses at the frontier, farm the last cleared dungeon for loot and XP.
    const farm = losses >= 3 ? c.dungeons.filter(d => d.cleared).at(-1) : undefined;
    const n = farm?.n ?? frontier.n;
    if (opts.dailies) {
      // A simulated day is 4 hours of play; claim whatever the briefing has finished.
      c = ensureDaily(c, simDate(seconds));
      c.daily!.objectives.forEach((o, i) => { if (!c.daily!.claimed[i] && objectiveDone(c, o)) c = claimObjective(c, i); });
    }
    c = spend(c, n, now, opts);
    const before = c.gold;
    const raidKey = `${n}:${dungeonOf(c, n).cleared ? 'R' : dungeonOf(c, n).raidsWon + 1}`;
    const result = playRaid(c, n);
    const t = trace[raidKey] ?? [0, 0]; trace[raidKey] = [t[0] + 1, t[1] + (result.won ? 1 : 0)];
    c = result.company; seconds += Math.max(30, result.seconds); raids += 1;
    active += Math.max(0, c.gold - before);
    if (result.won) { wins += 1; if (firstWin === null) firstWin = seconds / 3600; }
    losses = n === frontier.n ? (result.won ? 0 : losses + 1) : Math.max(0, losses - 2);
    if (rankHours[c.rank] === undefined) rankHours[c.rank] = seconds / 3600;
    for (const d of c.dungeons) if (d.cleared && clearHours[d.n] === undefined) clearHours[d.n] = seconds / 3600;
  }
  return { rankHours, clearHours, firstWinHours: firstWin, raids, wins, hours: seconds / 3600, company: c, passiveShare: passive / Math.max(1, passive + active), trace };
}
/** Simulated calendar day for `seconds` of play (4 h a day), as a yyyy-mm-dd key from 2027-01-01. */
export const simDate = (seconds: number) => new Date(Date.UTC(2027, 0, 1) + Math.floor(seconds / 14_400) * 86_400_000).toISOString().slice(0, 10);
