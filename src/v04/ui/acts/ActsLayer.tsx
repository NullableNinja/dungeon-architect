// C3 (docs/90): the three acts' cards and beats. Lazy (V04App mounts it only while the `acts` switch is on), so the copy
// (content/acts/acts.json) never reaches the entry chunk. One item at a time, in play order (engine/acts/sync.ts
// `actsDue`): an act's intro cards and outro as full-screen paper cards, a beat as one speaker line at the top that
// never blocks a tap. Nothing shows over a raid or a result, and nothing talks over the Dungeon 1 walkthrough.
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import { actsBusy } from '../../engine/acts/sync';
import { actsDue, markActs, type ActItem } from '../../engine/acts/items';
import { SPEAKER, beatOf, cardsOf } from '../../engine/acts/content';
import { cardDue, dueCoaches, introActive, introPastClear } from '../../engine/intro';
import { DisplayHeading, KitButton, Panel } from '../kit';
import '../intro/intro.css';

type Update = (fn: (c: CompanyState) => CompanyState) => void;
export interface ActsLayerProps { company: CompanyState; act: Update }

/** How long a beat line stays before it files itself (a tap files it sooner). */
export const BEAT_MS = 7000;

/** Another modal is open (the away sheet, a drawer, a memo): an act's cards wait for it (docs/90: never over a modal). */
const OTHER_MODAL = '[aria-modal="true"]:not(.ix-acts [aria-modal="true"])';
function useOtherModal(): boolean {
  const [open, setOpen] = useState(() => typeof document !== 'undefined' && !!document.querySelector(OTHER_MODAL));
  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const check = () => setOpen(!!document.querySelector(OTHER_MODAL));
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-modal'] });
    return () => mo.disconnect();
  }, []);
  return open;
}

export function ActsLayer({ company, act }: ActsLayerProps) {
  const due = actsDue(company);
  const modal = useOtherModal();
  if (!due || actsBusy(company) || typeof document === 'undefined') return null;
  const walk = introActive(company);
  if (due.kind === 'beat') {
    if (walk && (cardDue(company, 'premise') || cardDue(company, 'story') || dueCoaches(company).length > 0 || introPastClear(company))) return null; // E6: past the Dungeon 1 clear the walkthrough holds the acts until Dungeon 2 (its marks load with the lazy IntroLayer)
    return createPortal(<div className="ix-layer ix-acts"><BeatLine key={due.id} item={due} onDone={() => act(c => markActs(c, due.id))} /></div>, document.body);
  }
  if (walk || modal) return null; // cards wait for the walkthrough's end (Act 1's opening card is its premise) and for any other modal
  return createPortal(<div className="ix-layer ix-acts"><ActCards key={due.id} item={due} onDone={() => act(c => markActs(c, due.id))} /></div>, document.body);
}

function ActCards({ item, onDone }: { item: ActItem; onDone: () => void }) {
  const cards = cardsOf(item);
  const [i, setI] = useState(0);
  const title = useId();
  const card = cards[i];
  if (!card) return null;
  const last = i >= cards.length - 1;
  return <section className="ix-card ix-act k-frame" role="dialog" aria-modal="true" aria-labelledby={title} data-act-card={item.id}>
    <Panel as="div" className="ix-card-body">
      <small className="ix-card-from">{item.kind === 'outro' ? 'Board minute' : `Act ${item.act}`}</small>
      <DisplayHeading level={1} size="title" id={title} className="ix-card-title">{card.title}</DisplayHeading>
      <p className="ix-card-line">{card.body}</p>
    </Panel>
    <div className="ix-card-actions">
      <KitButton variant="primary" wide autoFocus className="ix-go" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? 'Get to work' : 'Next'}</KitButton>
    </div>
  </section>;
}

function BeatLine({ item, onDone }: { item: ActItem; onDone: () => void }) {
  const beat = beatOf(item);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => { const t = setTimeout(() => done.current(), BEAT_MS); return () => clearTimeout(t); }, []);
  if (!beat) return null;
  return <button type="button" className="ix-beat" data-act-beat={item.id} data-speaker={beat.speaker} onClick={onDone} aria-live="polite">
    <small className="ix-beat-from">{SPEAKER[beat.speaker]}</small>
    <span className="ix-beat-line">{beat.line}</span>
  </button>;
}
