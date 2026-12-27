import { useSyncExternalStore } from 'react';
import { oddsVersion, subscribeOdds } from '../engine/odds';

/**
 * H1 (20261226-claude-h1-020, the lead's perf ruling): the odds behind the advice are finished in idle time after the
 * first paint (engine/odds.ts `setOddsBudget`). A screen that shows advice reads this and puts it in its memo deps, so it
 * reads again once they are in: the cheap ranking paints at once, the odds-ranked fix replaces it a moment later.
 */
export function useOddsVersion(): number { return useSyncExternalStore(subscribeOdds, oddsVersion, oddsVersion); }
