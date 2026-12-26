// S5 (doc 78): the HQ hub's Silent Partners read-out, now E1b's own selector (engine/progression.ts, a frozen contract:
// partnersEstimate and its result type). partnerPct() is what one partner adds under the rules in force (option C's
// when econ v2 is on, today's BUYOUT otherwise).
import { partnerRules } from '../../engine/progression';

export { partnersEstimate, type PartnersEstimate } from '../../engine/progression';

/** What one partner adds, for the one line on the card. */
export const partnerPct = () => partnerRules().sharePct;
