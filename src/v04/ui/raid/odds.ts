// S2 (I1 ruling, LANGUAGE N8): the odds words, one scale for the raid HUD, the first-raid card and the threat read.
import type { CompanyState } from '../../engine/company';
import { gateThreat, threatRead, type GateThreat } from '../../engine/threat';
import { oddsLevel, raidOddsStep } from '../../engine/odds'; // H1 (h1-016): one odds read everywhere; h1-020: built a raid at a time
import { BOSS_GATES } from '../../engine/types';
/**
 * I1 ruling (LANGUAGE N8), display only: the odds on one scale from the engine's test fights. 4 of 4 wins Easy, 2–3
 * Fair, 1 Risky, 0 Long odds (scaled when the read ran another number of fights); an empty post reads Empty.
 */
export function oddsN8(t: { staffed: boolean; crewWins: number; sims: number }): { id: 'easy' | 'fair' | 'risky' | 'long' | 'empty'; word: string; seal: string } {
  if (!t.staffed) return { id: 'empty', word: 'Empty', seal: 'empty' };
  const share = t.sims > 0 ? t.crewWins / t.sims : 0;
  if (share >= 1) return { id: 'easy', word: 'Easy', seal: 'favoured' };
  if (share >= 0.5) return { id: 'fair', word: 'Fair', seal: 'even' };
  if (share > 0) return { id: 'risky', word: 'Risky', seal: 'risky' };
  return { id: 'long', word: 'Long odds', seal: 'risky' };
}



/**
 * H1 (20261226-claude-h1-016, the lead's ruling "one odds read everywhere"): a staffed room's odds word comes from the
 * raid's own odds from here (scratch copies played to the end, engine/odds.ts), the band the statement and Defend show,
 * expressed on the N8 scale above: Likely (≥ 75%) Easy, Even (≥ 50%) Fair, below that Risky, none at all Long odds.
 */
function withLiveOdds(c: CompanyState, read: GateThreat): GateThreat {
  if (!read.staffed) return read;
  // H1 h1-020 (the lead's perf ruling): no scratch raid in the render; they run one per idle callback. Meanwhile the raid's
  // newest finished read stands (at the doors that is Defend's own read), else the room's own read.
  const { odds, pending } = raidOddsStep(c, 0);
  if (pending) pumpLater(c);
  if (!odds) return read;
  const sims = 4, level = oddsLevel(odds.win);
  const crewWins = level === 'favoured' ? sims : level === 'even' ? sims / 2 : odds.win > 0 ? 1 : 0;
  return { ...read, sims, crewWins };
}
/** One more scratch raid per idle callback for the newest raid state, until its read is complete. */
let pumpFor: CompanyState | null = null;
function pumpLater(c: CompanyState): void {
  const first = pumpFor === null;
  pumpFor = c;
  if (!first || typeof window === 'undefined') return;
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  const run = () => {
    const x = pumpFor;
    if (!x) return;
    const { pending } = raidOddsStep(x, 1);
    if (pending && pumpFor === x) schedule(); else if (pumpFor === x) pumpFor = null; else schedule();
  };
  const schedule = () => { if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 1000 }); else window.setTimeout(run, 50); };
  schedule();
}
/**
 * Q3 perf (R-1): the HUD's read of the next boss room only, simulated again only when what the fight depends on changes
 * (the party's HP and statuses, the rooms passed, Winded, the monsters' skills and cards, the crew's strength), not on
 * every move. The engine's threatRead runs all three rooms and is keyed on the raid object, which every step replaces.
 */
let last: { keys: unknown[]; read: GateThreat | null } | null = null;
/** Raid fields that move the party or show a choice, and never change a boss fight. */
const MOVE_ONLY = new Set(['log', 'pos', 'turn', 'moves', 'fork', 'offer', 'build', 'memo', 'battle', 'context', 'sack', 'pot', 'laps', 'burnt', 'netted', 'lastRoll', 'stage', 'bones']); // h1-020: bones picked up on the way change no fight
export function nextGateRead(c: CompanyState, withCard = false): GateThreat | null {
  const r = c.raid;
  if (!r || !r.heroes.some(h => h.hp > 0) || r.gatesDone >= BOSS_GATES.length) return null;
  // At the raid's start the first-raid card reads every room (threatRead, cached on this raid object): reuse its first
  // room rather than simulate it twice in the Defend tap's window.
  if (withCard && r.turn === 0) { const first = threatRead(c)[0]; return first ? withLiveOdds(c, first) : null; }
  // Everything on the raid that a boss fight reads, i.e. all of it but where the party walks and what is on screen.
  const fight = JSON.stringify(r, (k, v) => (MOVE_ONLY.has(k) ? undefined : v));
  const keys: unknown[] = [fight, c.dungeons, c.monsters, c.inventory, c.attributes, c.soulLevels, c.talents, c.rank, c.directors];
  if (last && last.keys.length === keys.length && last.keys.every((k, i) => k === keys[i])) return last.read && withLiveOdds(c, last.read);
  const read = gateThreat(c, BOSS_GATES[r.gatesDone]!);
  last = { keys, read };
  return read && withLiveOdds(c, read);
}
