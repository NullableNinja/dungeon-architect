/**
 * The Employee Handbook drawer and a screen's one-page sheet (design §6). v1.0 W8 C10 (docs/46_PLATFORM.md §6): this
 * module and the page bodies (./handbook) are a chunk of their own, loaded after the first screen and prefetched on idle
 * (lazyScreens.ts); ./Help renders them. Its stylesheet (help.css) stays with ./Help in the first-load chunk.
 */
import { useEffect, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { Drawer, Sheet } from '../paper';
import { useBack } from '../nav';
import { HANDBOOK, handbookPage, pageSection, type HandbookPage, type PageId } from './handbook';
import { pageHidden, pageLock } from './seen';
import { EXPLAINER_PAGE } from './Help';
import { TipsArchive } from '../polish/TipsArchive'; // v1.0 polish R-057
import { archiveOf } from '../polish/memoLog';

/** One Handbook page as a memo: plain explanation, then a worked example. */
export function HandbookPageView({ page }: { page: HandbookPage }) {
  return <Sheet kind="memo" title={page.title} meta={[['Section', pageSection(page.id)], ['Dept.', 'Onboarding']]} className="v6h-page">
    <p className="v6h-page-body">{page.body}</p>
    <p className="v6h-example"><b className="v6-label">Example</b> {page.example}</p>
  </Sheet>;
}

/** A screen's "?" sheet: its Handbook page, with a way into the full Handbook. */
export function HandbookPageDrawer({ open, topic, onClose, onBook }: { open: boolean; topic: PageId; onClose: () => void; onBook: () => void }) {
  return <Drawer open={open} onClose={onClose} title="Employee Handbook">
    <HandbookPageView page={handbookPage(topic)} />
    <button type="button" className="v6h-link" onClick={onBook}>Open the full Handbook ›</button>
  </Drawer>;
}

/** The Employee Handbook: a contents list, one page at a time. `onReplayOrientation` adds "Replay orientation". */
export function HandbookDrawer({ open, onClose, initial, onReplayOrientation, company }: { open: boolean; onClose: () => void; initial?: PageId; onReplayOrientation?: () => void; company?: CompanyState }) {
  const [current, setCurrent] = useState<PageId | 'tips' | null>(initial ?? null);
  useEffect(() => { if (open) setCurrent(initial ?? null); }, [open, initial]);
  const page = current && current !== 'tips' ? handbookPage(current) : null;
  useBack(open && !!current, () => setCurrent(null)); // v0.8 WP-10: phone Back from a page returns to Contents
  const tips = company ? archiveOf(company).length : 0;
  return <Drawer open={open} onClose={onClose} title="Employee Handbook" wide>
    {page ? <>
      <button type="button" className="v6h-link back" onClick={() => setCurrent(null)}>‹ Contents</button>
      <HandbookPageView page={page} />
    </> : current === 'tips' && company ? <>
      <button type="button" className="v6h-link back" onClick={() => setCurrent(null)}>‹ Contents</button>
      <TipsArchive company={company} onClose={onClose} onPage={id => setCurrent(EXPLAINER_PAGE[id])} />{/* v1.0 polish R-057 */}
    </> : <>
      <p className="v6h-fineprint">Required reading. Nobody reads it. Be the exception.</p>
      {/* v1.0 polish (R-057, JUN-15): memos, explainers and tours already shown, each one re-openable */}
      {company && <button type="button" className="v6h-btn v1p-tips-open" data-tips-open onClick={() => setCurrent('tips')}>Tips &amp; memos<small>{tips ? `${tips} filed` : 'Nothing yet'}</small></button>}
      <ol className="v6h-index">
        {HANDBOOK.map((p, i) => {
          if (pageHidden(company, p.id)) return null; // v1.0 B7: a Package A page waits for its feature
          // v1.0 W4 (R-075, JUN-07): a page waits for its department, so the Contents never spoil the rollout.
          const lock = company ? pageLock(company, p.id) : null;
          return <li key={p.id} data-page={p.id} data-locked={lock ? 'true' : undefined}>
            <button type="button" aria-disabled={lock ? 'true' : undefined} onClick={() => { if (!lock) setCurrent(p.id); }}>
              <span className="v6h-index-no">§{i + 1}</span><span className="v6h-index-title">{p.title}{lock && <small className="vg-page-lock">{lock}</small>}</span><span aria-hidden="true">{lock ? '' : '›'}</span></button>
          </li>;
        })}
      </ol>
      {onReplayOrientation && <button type="button" className="v6h-btn" onClick={() => { onReplayOrientation(); onClose(); }}>Replay orientation</button>}
    </>}
  </Drawer>;
}

