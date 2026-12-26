// S2 (I1 ruling, LANGUAGE N8): the odds words, one scale for the raid HUD, the first-raid card and the threat read.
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

