/**
 * S7, M6 (DA-056): the journal. A book in the map's header opens the story threads: who or what each is about, where it
 * belongs, and what the player has learned, as statements. Nothing here says what to do next, links the player to a
 * place, ranks the threads or counts down. Open threads first, in the order the story gives; closed ones after.
 */
import { useEffect, useRef } from 'react';
import { v05File } from '../../v04/ui/artFiles';
import { placeMeta } from './places';
import type { StoryThread } from './threads';

export const journalIcon = (): string | undefined => v05File('ui', 'ui-handbook');

export function JournalButton({ onOpen, btnRef }: { onOpen: () => void; btnRef?: React.Ref<HTMLButtonElement> }) {
  const icon = journalIcon();
  return <button type="button" className="wm-journal-btn" data-journal-open onClick={onOpen} ref={btnRef}>
    {icon ? <img src={icon} alt="" draggable={false} /> : <i className="wm-book" aria-hidden="true" />}
    <span>Journal</span>
  </button>;
}

export function JournalSheet({ threads, onClose }: { threads: StoryThread[]; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [onClose]);
  const open = threads.filter(t => !t.closed), closed = threads.filter(t => t.closed);
  return <div className="wm-sheet-wrap" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="wm-sheet" role="dialog" aria-modal="true" aria-labelledby="wm-journal-h" data-journal>
      <header className="wm-sheet-head">
        <h2 id="wm-journal-h">Journal</h2>
        <button type="button" className="wm-sheet-close" ref={close} onClick={onClose}>Close</button>
      </header>
      {threads.length === 0 ? <p className="wm-sheet-empty">Nothing written yet.</p> : <>
        <ul className="wm-threads">{open.map(t => <Thread key={t.id} t={t} />)}</ul>
        {closed.length > 0 && <><h3 className="wm-threads-h">Closed</h3><ul className="wm-threads is-closed">{closed.map(t => <Thread key={t.id} t={t} />)}</ul></>}
      </>}
    </section>
  </div>;
}

function Thread({ t }: { t: StoryThread }) {
  return <li className="wm-thread" data-thread={t.id}>
    <div className="wm-thread-head">
      <b>{t.title}</b>
      {t.fresh && !t.closed && <span className="wm-new">New</span>}
    </div>
    {t.place && <span className="wm-thread-place">{placeMeta(t.place).name}</span>}
    <ul className="wm-facts">{t.facts.map((f, i) => <li key={i}>{f}</li>)}</ul>
  </li>;
}
