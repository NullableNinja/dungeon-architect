/**
 * Live events · Today's Job as one entry in the Memo from the Board (doc 72 §5.5). Drop-in for the Memo's owner:
 * `<TodaysJobMemoEntry company act />`. Renders nothing while no event runs. Claim pays 400 BP + 5 Red Tape into the event;
 * the row opens the Events hub.
 */
import type { CompanyState } from '../../engine/company';
import { claimJob } from '../../engine/liveEvents/job';
import { todaysJobLine } from '../../engine/liveEvents/summary';
import type { Act } from '../act';
import { KitButton } from '../kit';
import { openEvents } from './store';
import './liveEvents.css';

export default function TodaysJobMemoEntryImpl({ company, act }: { company: CompanyState; act: Act }) {
  const job = todaysJobLine(company);
  if (!job) return null;
  return <div className="le-card job le-memo-job" data-testid="todays-job">
    <span className="le-job-icon" aria-hidden="true">✓</span>
    <button type="button" className="le-memo-open" onClick={() => openEvents('week', 'Memo')} aria-label={`Today's Job: ${job.text}, ${job.progress} of ${job.target}. Open Events`}>
      <b>Today's Job · {job.progress} of {job.target}</b><small>{job.text} · 400 BP + 5 Red Tape</small>
    </button>
    {job.done && <KitButton variant="outline" onClick={() => act(c => claimJob(c, job.index), 'milestone')}>Claim</KitButton>}
  </div>;
}
