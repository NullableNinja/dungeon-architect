/**
 * v1.0 S3: free trial shifts for common recruits (doc 43, Tommy: "commons arrive as free trial shifts"; the lead's rules,
 * 2026-12-27). Behind `recruitTiers` (the UI offers it only with the switch on).
 *
 * - startTrial: a common candidate joins free at level 1 and goes to work. It is not a hire yet (no hire counter, no
 *   daily objective). Their seat stays empty until the board's normal refresh (each recruit is trialled once).
 * - The trial lasts one raid: `tickTrials`, called once at the end of `finishRaid`, ends it. The monster then waits in the
 *   break room until the player decides.
 * - keepTrial: pay the fee fixed at the start (half today's cheapest hire, RECRUIT_TIERS) and they are crew, a hire.
 * - sendHome: they leave, nothing is paid.
 * - Until kept, a trial monster can't be merged or geared (roster.ts, equip.ts, actions.ts ask `onTrial`), and there is
 *   nothing to sell.
 */
import type { CompanyState } from './company';
import { hireUnplaced, tavernOffers, tavernRarities } from './actions';
import { hireCostFor } from './roster';
import { staffAll, stationBest } from './staffing';
import { postOf, unstation } from './dungeon';
import { bump } from './lifetime';
import { tierQuote, TRIAL_RULES } from './recruitTiers';
import { onTrial, tickTrials, trialsOf, withTrials } from './trialState';

export { onTrial, tickTrials, trialsOf };
/** At most this many trials at once (TRIAL_RULES in recruitTiers.ts, data for E1/Q2): a taste, not a workforce. */
export const TRIAL_MAX = TRIAL_RULES.max;
/** Trials started since the board's last refresh (each raid that got somewhere refreshes it). */
export const trialsThisRefresh = (c: Pick<CompanyState, 'trialPace' | 'tavern'>): number =>
  c.trialPace && c.trialPace.refresh === c.tavern.refresh && Number.isFinite(c.trialPace.n) ? Math.max(0, Math.floor(c.trialPace.n)) : 0;

const fail = (message: string): never => { throw new Error(message); };


/** Start a free trial shift for the common candidate in `index`. `place` posts them (the walkthrough keeps it off). */
export function startTrial(c: CompanyState, index: number, opts: { place?: boolean } = {}): CompanyState {
  const q = tierQuote(c, index);
  if (q.tier !== 'common') fail('Only common recruits come on a trial shift.');
  const trials = trialsOf(c);
  if (trials.length >= TRIAL_MAX) fail(`${TRIAL_MAX} trials at once at most. Keep someone or send them home first.`);
  const started = trialsThisRefresh(c);
  if (started >= TRIAL_RULES.perRefresh) fail(TRIAL_RULES.perRefresh === 1 ? 'One trial shift per raid. New recruits can try out after the next raid.' : `${TRIAL_RULES.perRefresh} trial shifts per raid at most.`);
  const type = c.tavern.candidates[index]!;
  // Today's hire, refunded (the seat refills, the Bestiary hears), minus the hire counter: a trial isn't a hire yet.
  const hired = hireUnplaced({ ...c, gold: c.gold + hireCostFor(c, type, tavernRarities(c)[index]) }, index);
  const uid = `m:${c.nextUid}`;
  // The lead's backstop (Q2's turnover guard): the seat stays empty until the board's normal refresh, so new commons
  // arrive only then and each recruit is trialled once. Identities are fixed first, so the other seats keep theirs.
  const drop = <T,>(xs: readonly T[]) => xs.filter((_, k) => k !== index);
  const tavern = { ...c.tavern, candidates: drop(c.tavern.candidates), offers: drop(tavernOffers(c)), rarities: drop(tavernRarities(c)) };
  const next = withTrials({ ...hired, tavern, stats: c.stats, trialPace: { refresh: c.tavern.refresh, n: started + 1 },
    monsters: hired.monsters.map(m => (m.uid === uid ? { ...m, level: 1, xp: 0 } : m)) }, [...trials, { uid, fee: q.gold, raids: 0 }]);
  return opts.place ? stationBest(next, uid) : next;
}

const trialOf = (c: CompanyState, uid: string) => trialsOf(c).find(t => t.uid === uid) ?? fail('That monster is not on a trial shift.');

/** Keep a trial monster: pay the fee fixed at the start; they are crew now, and it counts as a hire. */
export function keepTrial(c: CompanyState, uid: string): CompanyState {
  const t = trialOf(c, uid);
  if (c.gold < t.fee) fail('Not enough gold to keep them.');
  return bump(withTrials({ ...c, gold: c.gold - t.fee }, trialsOf(c).filter(x => x.uid !== uid)), 'hires');
}

/** Send a trial monster home: they leave the payroll and nothing is paid. */
export function sendHome(c: CompanyState, uid: string): CompanyState {
  trialOf(c, uid);
  if (c.raid?.stage === 'battle') fail('Nobody joins or leaves a dungeon mid-fight.');
  const at = postOf(c, uid), off = unstation(c, uid);
  const gone = withTrials({ ...off, monsters: off.monsters.filter(m => m.uid !== uid) }, trialsOf(c).filter(x => x.uid !== uid));
  return at ? staffAll(gone, { only: at.n }).company : gone; // the lead: their desk refills at once from idle crew
}

