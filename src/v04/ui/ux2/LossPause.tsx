// v1.0 UX pass 2 (docs/43 decision "Readiness #2", readiness audit #2): Auto-continue pauses after the 2nd loss in a row
// and invites hand play, with one line on why the raid was lost and the one fix that helps most. The streak is the
// company's own `lossStreak` (R-071, saved), so nothing new is stored. Presentation only: the fix is the very same
// Get Stronger function the card below offers, and "Try this one by hand" turns the autopilot off.
import { useOddsVersion } from '../useOddsVersion'; // H1 h1-020: read the advice again once its odds are in
import { armTapShield } from '../shell/tapShield'; // REX29-03
import type { CompanyState } from '../../engine/company';
import { getStronger } from '../../engine/advice';
import { abbreviate } from '../../engine/format';
import type { RaidOutcome } from '../../engine/raid';
import type { Act } from '../act';
import { journalForOutcome } from '../juice/journal';
import { lossReason } from '../juice/statement';
import { strongerExtras } from './batch';

/** Losses in a row after which Auto-continue stops and invites hand play (was 3 before the readiness decisions). */
export { AUTO_LOSS_LIMIT as AUTO_LOSS_PAUSE } from '../results/lossStreak'; // one source (results/lossStreak.ts)

export type LossFix = { kind: 'apply'; title: string; cost: string; apply: (c: CompanyState) => CompanyState } | { kind: 'herd'; line: string };
/** The one-line reason ("the Heart crew was outmatched") and the one fix, for a lost raid. */
export function lossPauseRead(c: CompanyState, o: RaidOutcome): { why: string; fix: LossFix } {
  const text = (lossReason(c, o, journalForOutcome(o, c.seed)) ?? 'Why: the Heart crew was outmatched this time.').replace(/^Why:\s*/, '');
  const herd = /Herd them[^.]*\./.exec(text)?.[0];
  const why = text.split(/\.\s/)[0]!.replace(/\.$/, '');
  if (herd) return { why, fix: { kind: 'herd', line: herd } };
  let rows: ReturnType<typeof getStronger> = [];
  try { rows = getStronger(c, o.dungeon).filter(a => a.kind !== 'replay'); } catch { rows = []; }
  const best = rows[0];
  if (best) return { why, fix: { kind: 'apply', title: best.title, apply: best.apply, cost: best.cost?.gold ? `${abbreviate(best.cost.gold)} gold` : best.cost?.souls ? `${abbreviate(best.cost.souls)} souls` : 'Free' } };
  const extra = strongerExtras(c, o.dungeon)[0];
  if (extra) return { why, fix: { kind: 'apply', title: extra.title, apply: extra.apply, cost: extra.cost ?? 'Free' } };
  return { why, fix: { kind: 'herd', line: 'Herd them over your traps and into staffed rooms by hand.' } };
}

/** The pause card at the top of the statement. `onHand` turns the autopilot off and starts the raid. */
export function LossPause({ company, o, streak, act, onHand }: { company: CompanyState; o: RaidOutcome; streak: number; act: Act; onHand: () => void }) {
  useOddsVersion(); // H1 h1-020
  const { why, fix } = lossPauseRead(company, o);
  return <section className="ux2-loss-pause" role="status" data-auto-paused="losses" aria-label="Autopilot paused">
    <p className="ux2-loss-head"><b>Autopilot paused:</b> {streak} raids lost in a row. You can herd better than autopilot.</p>
    <p className="ux2-loss-why" data-loss-why><b>Why we lost:</b> {why}.</p>
    {fix.kind === 'apply'
      ? <div className="ux2-loss-fix" data-loss-fix="apply"><p><b>The one fix:</b> {fix.title}</p>
          <button type="button" className="v4-primary" onClick={() => { act(fix.apply, 'level'); armTapShield(); /* REX29-03 */ }}>{fix.cost === 'Free' ? 'Do it · Free' : `Do it · ${fix.cost}`}</button></div>
      : <p className="ux2-loss-fix" data-loss-fix="herd"><b>The one fix:</b> {fix.line}</p>}
    {/* Q1-005 (lead rule): a fix to apply is the red primary; hand play steps back */}
    <button type="button" className={`${fix.kind === 'apply' ? 'v4-secondary' : 'v4-primary'} ux2-hand`} data-hand-play onClick={onHand}>Try this one by hand</button>
  </section>;
}
