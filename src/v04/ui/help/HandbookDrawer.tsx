/**
 * The Employee Handbook drawer and a screen's one-page sheet (design §6). v1.0 W8 C10 (docs/46_PLATFORM.md §6): this
 * module and the page bodies (./handbook) are a chunk of their own, loaded after the first screen and prefetched on idle
 * (lazyScreens.ts); ./Help renders them. Its stylesheet (help.css) stays with ./Help in the first-load chunk.
 */
import { useEffect, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import { Drawer, Sheet } from '../paper';
import { useBack } from '../nav';
import { UiIcon } from '../art';
import { KitButton } from '../kit';
import './hub.css';
import { handbookPage, type HandbookPage, type PageId } from './handbook';
import type { NavTarget } from '../rooms';
import { CHAPTERS, PAGE_TARGET, chapterOf, firstSentence, matches, pageParts, questionOf } from './questions'; // v1.0 S6: question-first
import { pageHidden, pageLock } from './seen';
import { EXPLAINER_PAGE } from './Help';
import { TipsArchive } from '../polish/TipsArchive'; // v1.0 polish R-057
import { archiveOf } from '../polish/memoLog';

/**
 * One Handbook page as a memo. v1.0 S6 (lane 5 HB-1): the question it answers, the answer in one bold line, the rest,
 * a worked example, and "Go there" when the page has a room.
 */
export function HandbookPageView({ page, onGo }: { page: HandbookPage; onGo?: (t: NavTarget) => void }) {
  const { lead, short, rest } = pageParts(page.body);
  const target = onGo ? PAGE_TARGET[page.id] : undefined;
  return <Sheet kind="memo" title={page.title} meta={[['Question', questionOf(page.id) ?? page.title], ['Chapter', chapterOf(page.id)?.title ?? 'General']]} className="v6h-page">
    {/* I1 review: the bold answer, two short lines, the example, then the rest (it was a 7-line block) */}
    <p className="v6h-page-body"><b className="hh-answer">{lead}</b>{short && <> {short}</>}</p>
    <p className="v6h-example"><b className="v6-label">Example</b> {page.example}</p>
    {rest && <p className="v6h-page-body hh-page-rest" data-page-rest>{rest}</p>}
    {target && <KitButton variant="primary" wide className="hh-go" data-page-go onClick={() => onGo!(target)}>Go there</KitButton>}
  </Sheet>;
}


/** A screen's "?" sheet: its Handbook page, with a way into the full Handbook. */
export function HandbookPageDrawer({ open, topic, onClose, onBook }: { open: boolean; topic: PageId; onClose: () => void; onBook: () => void }) {
  return <Drawer open={open} onClose={onClose} title="Employee Handbook">
    <HandbookPageView page={handbookPage(topic)} />
    <button type="button" className="v6h-link" onClick={onBook}>Open the full Handbook ›</button>
  </Drawer>;
}

/**
 * The Employee Handbook. v1.0 S6 (lane 5 HB-1): the Contents are the player's questions, grouped in chapters, each with
 * the first words of its answer, and one search over them. A page waits for its department (R-075). `onGo` adds "Go
 * there" to a page; `onReplayOrientation` adds "Replay orientation".
 */
/** A page that is open no longer leads with when it opens (redesign C, A36). */
const OPENS = /^Opens after [^.]*\.\s*/;

export function HandbookDrawer({ open, onClose, initial, onReplayOrientation, company, onGo }: { open: boolean; onClose: () => void; initial?: PageId; onReplayOrientation?: () => void; company?: CompanyState; onGo?: (t: NavTarget) => void }) {
  const [current, setCurrent] = useState<PageId | 'tips' | null>(initial ?? null);
  const [q, setQ] = useState('');
  useEffect(() => { if (open) { setCurrent(initial ?? null); setQ(''); } }, [open, initial]);
  const page = current && current !== 'tips' ? handbookPage(current) : null;
  useBack(open && !!current, () => setCurrent(null)); // v0.8 WP-10: phone Back from a page returns to Contents
  const tips = company ? archiveOf(company).length : 0;
  const go = onGo && ((t: NavTarget) => { onClose(); onGo(t); });
  const c6 = featureOn('redesignC');
  const row = (id: PageId, question: string) => {
    if (pageHidden(company, id)) return null; // v1.0 B7: a Package A page waits for its feature
    // v1.0 W4 (R-075, JUN-07): a page waits for its department, so the Contents never spoil the rollout.
    const lock = company ? pageLock(company, id) : null;
    return <li key={id} data-page={id} data-locked={lock ? 'true' : undefined}>
      <button type="button" className="hh-row ds-press" aria-disabled={lock ? 'true' : undefined} onClick={() => { if (!lock) setCurrent(id); }}>
        <span><b>{question}</b><small>{lock ?? firstSentence(c6 ? handbookPage(id).body.replace(OPENS, '') : handbookPage(id).body)}</small></span><span aria-hidden="true">{lock ? '' : '›'}</span></button>
    </li>;
  };
  // Redesign C (audit A36, the lead 2026-12-28): the Contents list only the questions open now, then one line for the rest,
  // and "Replay orientation" leads the page instead of trailing fifty rows.
  const listed = (id: PageId) => !pageHidden(company, id) && !(c6 && company && pageLock(company, id));
  const waiting = c6 && company ? CHAPTERS.reduce((n, ch) => n + ch.rows.filter(r => !pageHidden(company, r.page) && pageLock(company, r.page)).length, 0) : 0;
  const replay = onReplayOrientation && <button type="button" className="v6h-btn" data-replay-orientation onClick={() => { onReplayOrientation(); onClose(); }}>Replay orientation</button>;
  const found = q.trim() ? CHAPTERS.flatMap(ch => ch.rows.filter(r => !pageHidden(company, r.page) && matches(q, r.q, handbookPage(r.page).title, handbookPage(r.page).body))) : null;
  return <Drawer open={open} onClose={onClose} title="Employee Handbook" wide>
    {page ? <>
      <button type="button" className="v6h-link back" onClick={() => setCurrent(null)}>‹ Contents</button>
      <HandbookPageView page={page} onGo={go} />
    </> : current === 'tips' && company ? <>
      <button type="button" className="v6h-link back" onClick={() => setCurrent(null)}>‹ Contents</button>
      <TipsArchive company={company} onClose={onClose} onPage={id => setCurrent(EXPLAINER_PAGE[id])} />{/* v1.0 polish R-057 */}
    </> : <div className="hh hh-book">
      <p className="v6h-fineprint">Every rule in plain words, as questions. Search for a word, or open a chapter.</p>
      {c6 && replay}
      <label className="hh-search"><UiIcon name="help" />
        <input type="search" placeholder="Search the Handbook" aria-label="Search the Handbook" value={q} onChange={e => setQ(e.target.value)} data-book-search /></label>
      {found ? (found.length ? <ol className="hh-list v6h-index" aria-label="Search results">{found.map(r => row(r.page, r.q))}</ol>
        : <p className="hh-empty">Nothing in the Handbook says “{q.trim()}”. Try one word, like “hire”.</p>)
        : <>{CHAPTERS.filter(ch => ch.rows.some(r => listed(r.page))).map(ch => <section key={ch.id} data-chapter={ch.id} aria-label={ch.title}>
          <h3 className="hh-chapter">{ch.title}</h3>
          <ol className="hh-list v6h-index">{ch.rows.filter(r => !c6 || listed(r.page)).map(r => row(r.page, r.q))}</ol>
        </section>)}
        {waiting > 0 && <p className="v6h-fineprint" data-book-waiting={waiting}>{waiting} more open as you grow.</p>}</>}
      {/* v1.0 polish (R-057, JUN-15): memos, explainers and tours already shown, each one re-openable */}
      {company && <button type="button" className="v6h-btn v1p-tips-open" data-tips-open onClick={() => setCurrent('tips')}>Tips &amp; memos<small>{tips ? `${tips} filed` : 'Nothing yet'}</small></button>}
      {!c6 && replay}
    </div>}
  </Drawer>;
}
