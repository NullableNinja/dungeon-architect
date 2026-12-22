import type { CompanyState } from '../../engine/company';
import type { Act } from '../act';
import { StaffCameo } from '../StaffCameo';
import { COACH, COACH_IDS } from './handbook';
import { coachStep, markAllSeen, markSeen } from './seen';
import './help.css';

/**
 * The guided first raid (design §6.1): the executive assistant narrates one line at a time in a slim, non-modal bar
 * above the raid's action bar. The board stays fully usable underneath; "Next" dismisses one mark, "Skip tour" ends
 * the orientation. Every dismissed mark is saved as `coach:<id>`, so nothing repeats after a reload.
 */
export function Coach({ company, act, forced = false }: { company: CompanyState; act: Act; forced?: boolean }) {
  const step = coachStep(company, forced);
  if (!step) return null;
  const last = step === 'outcome';
  const next = () => act(c => (last ? markAllSeen(c, ['coach:outcome', 'orientation']) : markSeen(c, `coach:${step}`)));
  const skip = () => act(c => markSeen(c, 'orientation'));
  return <aside className="v6h-coach" role="status" aria-live="polite" aria-label="Orientation" data-step={step}>
    <StaffCameo roles={['executive assistant']} staffKey="coach" line={COACH[step]} className="v6h-coach-cameo" />
    <div className="v6h-coach-actions">
      <small className="v6h-coach-count" aria-label={`Step ${COACH_IDS.indexOf(step) + 1} of ${COACH_IDS.length}`}>{COACH_IDS.indexOf(step) + 1}/{COACH_IDS.length}</small>
      <button type="button" className="v6h-btn primary" onClick={next}>{last ? 'Done' : 'Next'}</button>
      {!last && <button type="button" className="v6h-btn ghost" onClick={skip}>Skip tour</button>}
    </div>
  </aside>;
}
