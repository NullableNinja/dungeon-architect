// E3c · the "Season pass" button for E3's preview entry (ui/liveEvents/previewEntry.tsx, doc 78 §6): one line there,
//   <SeasonPreviewLink company={company} act={act} />
// opens the season room (with the preview test kit) in place, with a way back.
import { useState } from 'react';
import { featureOn } from '../../../engine/features';
import { useBack } from '../../nav';
import type { CompanyState } from '../../../engine/company';
import type { Act } from '../../act';
import { SeasonCard, SeasonRoom } from './SeasonRoom';

export function SeasonPreviewLink({ company, act }: { company: CompanyState; act: Act }) {
  const [open, setOpen] = useState(false);
  const onChange = (next: CompanyState) => act(() => next);
  useBack(open, () => setOpen(false)); // the one back pattern: the GO bar's Back (and Escape) close the season room
  if (!open) return <div data-season-preview-link><SeasonCard company={company} onOpen={() => setOpen(true)} />
    <button type="button" className="sz-btn" style={{ width: '100%' }} onClick={() => setOpen(true)}>Season pass</button></div>;
  return <div data-season-preview-open>
    {!featureOn('goBar') && <button type="button" className="sz-btn sz-btn--outline" onClick={() => setOpen(false)}>‹ Back to events</button>}
    <SeasonRoom company={company} onChange={onChange} />
  </div>;
}
