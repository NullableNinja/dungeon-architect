// S2 (I1 ruling, LANGUAGE N8): the odds words, one scale for the raid HUD, the first-raid card and the threat read.
import type { CompanyState } from '../../engine/company';
import { gateThreat, threatRead, type GateThreat } from '../../engine/threat';
import { oddsLevel, raidOddsStep, type RaidOdds } from '../../engine/odds'; // H1 (h1-016): one odds read everywhere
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
function applyOdds(read: GateThreat, odds: RaidOdds | null): GateThreat {
  if (!odds) return read;
  const sims = 4, level = oddsLevel(odds.win);
  const crewWins = level === 'favoured' ? sims : level === 'even' ? sims / 2 : odds.win > 0 ? 1 : 0;
  return { ...read, sims, crewWins };
}
/**
 * S2 (audit A42, the lead: "Easy" on the HUD next to "Long odds / Risky" on the Incident Report): the one odds selector for
 * a boss room's word. Every summary label (the HUD's chip, the report's room chips, whether the report leads with a fix)
 * reads a room through the raid's own odds (applyOdds, H1's one read), so they never disagree. Empty stays Empty. The
 * threat read sheet keeps each room's test fights as its detail.
 */
export function roomOdds(c: CompanyState, t: GateThreat): ReturnType<typeof oddsN8> {
  return oddsN8(t.staffed && c.raid ? applyOdds(t, raidOddsStep(c, 0).odds) : t);
}
/**
 * Q3 perf (R-1): the HUD's read of the next boss room only, simulated again only when what the fight depends on changes
 * (the party's HP and statuses, the rooms passed, Winded, the monsters' skills and cards, the crew's strength), not on
 * every move. The engine's threatRead runs all three rooms and is keyed on the raid object, which every step replaces.
 */
let last: { keys: unknown[]; read: GateThreat | null } | null = null;
/** Raid fields that move the party or show a choice, and never change a boss fight. */
const MOVE_ONLY = new Set(['log', 'pos', 'turn', 'moves', 'fork', 'offer', 'build', 'memo', 'battle', 'context', 'sack', 'pot', 'laps', 'burnt', 'netted', 'lastRoll', 'stage', 'bones']); // H1 h1-020: bones picked up on the way change no fight
export function nextGateRead(c: CompanyState, withCard = false): GateThreat | null {
  const r = c.raid;
  if (!r || !r.heroes.some(h => h.hp > 0) || r.gatesDone >= BOSS_GATES.length) return null;
  // At the raid's start the first-raid card reads every room (threatRead, cached on this raid object): reuse its first
  // room rather than simulate it twice in the Defend tap's window.
  const card = withCard && r.turn === 0;
  let base: GateThreat | null;
  if (card) base = threatRead(c)[0] ?? null;
  else {
    // Everything on the raid that a boss fight reads, i.e. all of it but where the party walks and what is on screen.
    const fight = JSON.stringify(r, (k, v) => (MOVE_ONLY.has(k) ? undefined : v));
    const keys: unknown[] = [fight, c.dungeons, c.monsters, c.inventory, c.attributes, c.soulLevels, c.talents, c.rank, c.directors];
    if (last && last.keys.length === keys.length && last.keys.every((k, i) => k === keys[i])) base = last.read;
    else { base = gateThreat(c, BOSS_GATES[r.gatesDone]!); last = { keys, read: base }; }
  }
  // H1 h1-020 (the lead's ruling): the whole-raid odds never play in the render; raidOddsStep queues them for idle time
  // (engine/odds.ts) and the raid's newest finished read stands meanwhile (at the doors, Defend's own). The HUD reads
  // `oddsVersion` (useOddsVersion) to repaint once the new read is in.
  return base?.staffed ? applyOdds(base, raidOddsStep(c, 0).odds) : base;
}
