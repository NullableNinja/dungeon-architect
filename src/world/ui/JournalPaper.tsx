/**
 * S5, M6 (the lead 2027-01-02; DA-056): the story journal as a paper sheet. A drop-in for S7's `JournalSheet` (same props,
 * same dialog behaviour): each thread is an entry on the page with its latest beat written large and its earlier beats
 * folded under "Earlier". The place is a plain label, never a link; nothing says what to do next, ranks the threads or
 * counts down. While story text is placeholder (H1's `[Placeholder]` prefix, role-only), the sheet says so once at the
 * top instead of on every line.
 */
import { useEffect, useRef } from 'react';
import { placeMeta } from './places';
import type { StoryThread } from './threads';
import './journalPaper.css';

const PLACEHOLDER = /^\[Placeholder\]\s*/;
/** A line without the placeholder prefix (the sheet's note says the text is provisional). */
export const plain = (s: string): string => s.replace(PLACEHOLDER, '');
export const isPlaceholder = (threads: StoryThread[]): boolean => threads.some(t => PLACEHOLDER.test(t.title) || t.facts.some(f => PLACEHOLDER.test(f)));

export function JournalPaper({ threads, onClose }: { threads: StoryThread[]; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [onClose]);
  const open = threads.filter(t => !t.closed), closed = threads.filter(t => t.closed);
  return <div className="jp-back" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="jp-sheet" role="dialog" aria-modal="true" aria-labelledby="jp-title" data-journal data-journal-paper>
      <header className="jp-head">
        <h2 id="jp-title">Journal</h2>
        <button type="button" className="jp-close" ref={close} onClick={onClose}>Close</button>
      </header>
      {isPlaceholder(threads) && <p className="jp-note" data-placeholder-note>Story text is placeholder until the script is written.</p>}
      {threads.length === 0 ? <p className="jp-empty">Nothing written yet.</p> : <>
        <ol className="jp-entries">{open.map(t => <Entry key={t.id} t={t} />)}</ol>
        {closed.length > 0 && <><h3 className="jp-closed-h">Closed</h3><ol className="jp-entries is-closed">{closed.map(t => <Entry key={t.id} t={t} />)}</ol></>}
      </>}
    </section>
  </div>;
}

function Entry({ t }: { t: StoryThread }) {
  const latest = t.facts.at(-1), earlier = t.facts.slice(0, -1);
  return <li className="jp-entry" data-thread={t.id} data-fresh={(t.fresh && !t.closed) || undefined}>
    <div className="jp-entry-head">
      <h3 className="jp-entry-title">{plain(t.title)}</h3>
      {t.fresh && !t.closed && <span className="jp-new">New</span>}
    </div>
    {t.place && <p className="jp-place" data-place={t.place}>{placeMeta(t.place).name}</p>}
    {latest && <p className="jp-latest" data-latest>{plain(latest)}</p>}
    {earlier.length > 0 && <details className="jp-earlier">
      <summary>Earlier ({earlier.length})</summary>
      <ol>{earlier.map((f, i) => <li key={i}>{plain(f)}</li>)}</ol>
    </details>}
  </li>;
}
