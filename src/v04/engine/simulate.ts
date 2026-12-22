import { CREW_SLOTS, RARITY_MULT, UNLOCKS } from './data';
import { CONTENT, gearDef } from './content';
import { attributeCost, canPromote, gearLevelCost, hireCost, rankCap, soulCost } from './economy';
import { buyAttribute, buySoulLevel, endShift, equip, hire, levelItem, mergeCandidates, mergeItems, pickCard, promote, resolveBattle, setLineup, startShift } from './actions';
import { newCompany, type CompanyState } from './company';
import { CORES, SLOTS, type SubId } from './types';

/** Seconds of real play per wave (battle at 2× plus the card pick) — used to convert waves into hours. */
export const SECONDS_PER_WAVE = 22;
const CARD_PREFERENCE = ['revive_once', 'lifesteal', 'heal_after_wave', 'stat_pct', 'shield_start', 'double_strike_chance', 'execute_below', 'thorns', 'gold_pct', 'souls_pct'];
const SOUL_PRIORITY: SubId[] = ['hp', 'atk', 'mag', 'def', 'res', 'spd', 'crit', 'critdmg', 'dodge', 'goldfind'];

const attempt = <T,>(fn: () => T): T | null => { try { return fn(); } catch { return null; } };

/** A sensible-but-simple player's spending between shifts. */
export function spend(c: CompanyState): CompanyState {
  for (let guard = 0; guard < 5000; guard++) {
    if (canPromote(c.attributes, c.rank)) { const up = attempt(() => promote(c)); if (up) { c = up; continue; } }
    if (c.monsters.length < CREW_SLOTS(c.rank) && c.gold >= hireCost(c.monsters.length)) {
      const hired = attempt(() => hire(c, 0)); if (hired) { c = hired; continue; }
    }
    // Cheapest core below the cap.
    const core = [...CORES].filter(k => c.attributes[k] < rankCap(c.rank)).sort((a, b) => c.attributes[a] - c.attributes[b])[0];
    const coreCost = core ? attributeCost(c.attributes[core] + 1, c.rank) : Infinity;
    // Cheapest equipped item level-up (blacksmith).
    let gearPick: { uid: string; cost: number } | null = null;
    if (c.rank >= UNLOCKS.blacksmith) for (const uid of c.lineup) {
      const m = c.monsters.find(x => x.uid === uid)!;
      for (const slot of SLOTS) {
        const item = m.gear[slot] && c.inventory.find(i => i.uid === m.gear[slot]);
        if (item && item.level < 100) { const cost = gearLevelCost(item.level, item.rarity); if (!gearPick || cost < gearPick.cost) gearPick = { uid: item.uid, cost }; }
      }
    }
    if (core && c.gold >= coreCost && (!gearPick || coreCost <= gearPick.cost * 2)) { c = buyAttribute(c, core); continue; }
    if (gearPick && c.gold >= gearPick.cost) { c = levelItem(c, gearPick.uid); continue; }
    if (core && c.gold >= coreCost) { c = buyAttribute(c, core); continue; }
    if (c.rank >= UNLOCKS.soulTuning) {
      const sub = [...SOUL_PRIORITY].sort((a, b) => c.soulLevels[a] - c.soulLevels[b])[0]!;
      if (c.souls >= soulCost(c.soulLevels[sub] + 1)) { c = buySoulLevel(c, sub); continue; }
    }
    break;
  }
  // Merge everything mergeable, then equip the best item per slot.
  if (c.rank >= UNLOCKS.blacksmith) for (let guard = 0; guard < 200; guard++) {
    const target = c.inventory.find(i => mergeCandidates(c, i.uid).length === 2 && !(i.rarity === 'mythic' && c.rank < UNLOCKS.absurdMerge) && i.rarity !== 'absurd');
    if (!target) break; c = mergeItems(c, target.uid);
  }
  const score = (uid: string) => { const i = c.inventory.find(x => x.uid === uid)!; return RARITY_MULT[i.rarity] * (1 + 0.1 * (i.level - 1)); };
  const used = new Set<string>();
  for (const uid of c.lineup) for (const slot of SLOTS) {
    const best = c.inventory.filter(i => gearDef(i.defId).slot === slot && !used.has(i.uid)).sort((a, b) => score(b.uid) - score(a.uid))[0];
    if (best) { used.add(best.uid); if (c.monsters.find(m => m.uid === uid)!.gear[slot] !== best.uid) c = equip(c, uid, best.uid); }
  }
  if (c.lineup.length < Math.min(CREW_SLOTS(c.rank), c.monsters.length)) c = setLineup(c, c.monsters.slice(0, CREW_SLOTS(c.rank)).map(m => m.uid));
  return c;
}

export function playShift(c: CompanyState, floor: number): { company: CompanyState; waves: number; cleared: boolean } {
  c = startShift(c, floor);
  let waves = 0;
  for (let guard = 0; guard < 60 && c.shift; guard++) {
    const s = c.shift;
    if (s.stage === 'battle') { c = resolveBattle(c); waves += 1; }
    else if (s.stage === 'pick') {
      const offer = s.offer!;
      const best = [...offer].sort((a, b) => CARD_PREFERENCE.indexOf(CONTENT.cards.find(x => x.id === a)!.effect.type) - CARD_PREFERENCE.indexOf(CONTENT.cards.find(x => x.id === b)!.effect.type))[0]!;
      c = pickCard(c, best);
    } else { const cleared = s.stage === 'won'; return { company: endShift(c), waves, cleared }; }
  }
  return { company: endShift(c), waves, cleared: false };
}

export interface PacingReport { rankHours: Record<number, number>; floorAtHours: Record<number, number>; hours: number; company: CompanyState }
/** Play until `maxHours` of active play; returns when each rank was reached and floor depth over time. */
export function simulatePacing(seed: string, maxHours: number, checkpoints: number[] = [1, 5, 10, 20, 40]): PacingReport {
  let c = newCompany(seed);
  let seconds = 0, failsAtTop = 0;
  const rankHours: Record<number, number> = { 1: 0 };
  const floorAtHours: Record<number, number> = {};
  while (seconds < maxHours * 3600) {
    c = spend(c);
    const floor = failsAtTop >= 2 && c.floor.bestCleared > 0 ? Math.max(1, c.floor.bestCleared) : c.floor.unlocked;
    const top = floor === c.floor.unlocked;
    const result = playShift(c, floor);
    c = result.company;
    seconds += Math.max(1, result.waves) * SECONDS_PER_WAVE;
    failsAtTop = top ? (result.cleared ? 0 : failsAtTop + 1) : 0;
    if (rankHours[c.rank] === undefined) rankHours[c.rank] = seconds / 3600;
    for (const h of checkpoints) if (floorAtHours[h] === undefined && seconds >= h * 3600) floorAtHours[h] = c.floor.bestCleared;
  }
  return { rankHours, floorAtHours, hours: seconds / 3600, company: c };
}
