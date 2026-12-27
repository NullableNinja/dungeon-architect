// S2 (I1 ruling, LANGUAGE N8): the odds words, one scale for the raid HUD, the first-raid card and the threat read.
import type { CompanyState } from '../../engine/company';
import { gateThreat, threatRead, type GateThreat } from '../../engine/threat';
import { ODDS_SIMS, oddsLevel, oddsOf, oddsSim, peekRaidOddsLive, primeRaidOddsLive, type OddsSim, type RaidOdds } from '../../engine/odds'; // H1 (h1-016): one odds read everywhere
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
 * Q3 perf (R-1): the HUD's read of the next boss room only, simulated again only when what the fight depends on changes
 * (the party's HP and statuses, the rooms passed, Winded, the monsters' skills and cards, the crew's strength), not on
 * every move. The engine's threatRead runs all three rooms and is keyed on the raid object, which every step replaces.
 */
let last: { keys: unknown[]; read: GateThreat | null } | null = null;
/** Raid fields that move the party or show a choice, and never change a boss fight. */
const MOVE_ONLY = new Set(['log', 'pos', 'turn', 'moves', 'fork', 'offer', 'build', 'memo', 'battle', 'context', 'sack', 'pot', 'laps', 'burnt', 'netted', 'lastRoll', 'stage', 'bones']); // H1 h1-020: bones picked up on the way change no fight
export function nextGateRead(c: CompanyState, withCard = false): GateThreat | null {
  const g = nextGateReadChunks(c, withCard);
  for (;;) { const s = g.next(); if (s.done) return s.value; }
}
/**
 * Q3 perf budget (the lead: the 20 h raid start under 150 ms at 4× CPU): `nextGateRead` in slices. It yields after the
 * boss-room preview and after each of the live read's scratch raids (H1-016 plays ODDS_SIMS whole raids, one block of
 * about 200 ms on a throttled phone), so the HUD runs one slice per idle callback. Same seeds, same number, same caches.
 */
export function* nextGateReadChunks(c: CompanyState, withCard = false): Generator<void, GateThreat | null> {
  const r = c.raid;
  if (!r || !r.heroes.some(h => h.hp > 0) || r.gatesDone >= BOSS_GATES.length) return null;
  // At the raid's start the first-raid card reads every room (threatRead, cached on this raid object): reuse its first
  // room rather than simulate it twice in the Defend tap's window.
  const card = withCard && r.turn === 0;
  let keys: unknown[] | null = null;
  if (!card) {
    // Everything on the raid that a boss fight reads, i.e. all of it but where the party walks and what is on screen.
    const fight = JSON.stringify(r, (k, v) => (MOVE_ONLY.has(k) ? undefined : v));
    keys = [fight, c.dungeons, c.monsters, c.inventory, c.attributes, c.soulLevels, c.talents, c.rank, c.directors];
    if (last && last.keys.length === keys.length && last.keys.every((k, i) => k === keys![i])) return last.read;
  }
  const base = card ? threatRead(c)[0] ?? null : gateThreat(c, BOSS_GATES[r.gatesDone]!);
  let read: GateThreat | null = base;
  if (base?.staffed) {
    let odds = peekRaidOddsLive(c);
    if (odds === undefined) {
      yield;
      const parts: (OddsSim | null)[] = [];
      for (let i = 0; i < ODDS_SIMS; i++) { parts.push(oddsSim(c, i)); if (i < ODDS_SIMS - 1) yield; }
      odds = oddsOf(parts);
      primeRaidOddsLive(c, odds);
    }
    read = applyOdds(base, odds);
  }
  if (keys) last = { keys, read };
  return read;
}
