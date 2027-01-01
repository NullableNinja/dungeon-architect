// v1.0 E6 (docs/74 §3, R2–R5): the walkthrough's one voice. Mounted once at the app root, it draws, for a company in
// the Dungeon 1 walkthrough only:
//   - the premise card (b0) and the story memo (b9c), full-screen paper cards with one button;
//   - the one coach mark due now (a ring on the real control, marked by the room with `introTarget`, and one line);
//   - the "Tour n of 12 · Skip tour" chip on every screen, and the Skip confirm sheet.
// It draws nothing for any other company. It never blocks a tap: the coach mark is a ring and a line, not a modal.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import {
  PIP, BEAT_CARDS, cardDue, coachLine, dueCoaches, introActive, introBeat, type CoachMark,
} from '../../engine/intro';
import { STORY_MEMO, postClearStep } from '../../engine/intro/postClear'; // I1 (entry budget): the post-clear marks, gates and memo load with this layer
import { INTRO_SKIP_EVENT, PREMISE, SKIP_COPY } from '../../engine/intro/layerCopy'; // and its own copy
import { BOARD_ONLY_TARGETS, bindIntro, coachSelectors, introMark, introSkip } from './api';
import { showSpeaker } from '../system/speakerQueue'; // S5's speaker card (docs/95: Pip's pop-ups)
import { supervisorPortraitUrl } from '../art05';
import './raidHooks'; // registers the walkthrough's rule with S2's raid chrome hook, once S2's hooks are merged
import { setGuideQuiet, useGuideTurn } from '../guide/queue';
import { hireManager } from '../../engine/dungeon'; // the post-clear sequence: Make Pip supervisor (free for the Interim post)
import { DisplayHeading, KitButton, Panel } from '../kit';
import './intro.css';
import { cue } from '../music';
import { actsOn } from '../../engine/acts/state';
import { ACTS } from '../../engine/acts/content'; // C3: lazy like this layer

type Update = (fn: (c: CompanyState) => CompanyState) => void;
export interface IntroLayerProps {
  company: CompanyState;
  /** The app's `act`. */
  act: Update;
  /** The app's Defend (the premise card's button starts raid 1 the same way the bar does). */
  onDefend: () => void;
}

export function IntroLayer({ company, act, onDefend }: IntroLayerProps) {
  useEffect(() => { bindIntro(act); return () => bindIntro(null); }, [act]);
  const active = introActive(company);
  const [skipping, setSkipping] = useState(false);
  // The lead's audit A05: no floating "n/12 · Skip tour" pill over real controls; the Menu's row asks for the skip.
  useEffect(() => { const ask = () => setSkipping(true); window.addEventListener(INTRO_SKIP_EVENT, ask); return () => window.removeEventListener(INTRO_SKIP_EVENT, ask); }, []);
  const premise = active && cardDue(company, 'premise');
  const story = active && !premise && cardDue(company, 'story');
  const coaches = active && !premise && !story ? dueCoaches(company) : [];
  // The walkthrough holds the guidance turn for all of Dungeon 1 (docs/74 §8), so no other tour or memo talks over it.
  const turn = useGuideTurn('spotlight', 'intro', active);
  // The lead's post-clear sequence: one calm script. K1's hold keeps memos, explainers, tours and the away sheet back
  // until Dungeon 2 is staffed (it is in memory only, so it follows the saved state on every render, reloads included).
  const quiet = !!postClearStep(company);
  useEffect(() => { setGuideQuiet('e6:post-clear', quiet); }, [quiet]);
  useEffect(() => () => setGuideQuiet('e6:post-clear', false), []);
  // E7 (doc 77 §6): each new beat's payoff gets a soft "noted"; b10 is the soft wall, b11 the Ready card, and the end of
  // the walkthrough (from b11, not a skip) its own. Music only: the beats keep their own sounds.
  const beatNow = introBeat(company);
  const prevBeat = useRef(beatNow);
  useEffect(() => {
    const was = prevBeat.current; prevBeat.current = beatNow;
    if (was === beatNow || (beatNow === 'done' && was !== 'b11')) return;
    cue(beatNow === 'done' ? 'walkthrough_done' : beatNow === 'b10' ? 'soft_wall' : beatNow === 'b11' ? 'ready' : 'walkthrough_beat', { musicOnly: true });
  }, [beatNow]);
  if (!active || typeof document === 'undefined') return null;
  const beat = introBeat(company);
  return createPortal(<div className="ix-layer" data-intro-beat={beat}>
    {premise && <PremiseCard onDefend={() => { introMark(BEAT_CARDS.premise); }} onSkip={() => setSkipping(true)} />}{/* docs/95: the Act 1 card, then Pip's b0.pip pop-up defends */}
    {story && <StoryMemo onContinue={() => introMark(BEAT_CARDS.story)} />}
    {coaches.length > 0 && turn && !skipping && <CoachBubble key={coaches.map(m => m.id).join('|')} marks={coaches} lines={coaches.map(m => coachLine(company, m))} selectors={coaches.map(m => coachSelectors(company, m.target))} boardOnly={coaches.map(m => BOARD_ONLY_TARGETS.includes(m.target))} onAction={id => { if (id === 'b0.pip') onDefend(); if (id === 'b9.pipsup') act(c => { try { return hireManager(c, 1, Date.now()); } catch { return c; } }); }} />}
    {skipping && <SkipSheet onYes={() => { setSkipping(false); introSkip(); }} onNo={() => setSkipping(false)} />}
  </div>, document.body);
}

/** b0: a joke, a job, a button. */
function PremiseCard({ onDefend, onSkip }: { onDefend: () => void; onSkip: () => void }) {
  const title = useId();
  // C3 (docs/90): with the acts on, Act 1's opening cards are the premise, so the player dismisses one premise, not two.
  const lines = actsOn() ? ACTS[0]!.intro_cards : null;
  return <section className="ix-card ix-premise k-frame" role="dialog" aria-modal="true" aria-labelledby={title} {...(lines ? { 'data-act-card': 'a1.intro' } : {})}>
    <Panel as="div" className="ix-card-body">
      <small className="ix-card-from">{lines ? 'Act 1 · Head Office' : 'Head Office'}</small>
      <DisplayHeading level={1} size="title" id={title} className="ix-card-title">{lines ? lines[0]!.title : PREMISE.title}</DisplayHeading>
      {lines ? lines.map(l => <p key={l.title} className="ix-card-line">{l.body}</p>) : <p className="ix-card-line">{PREMISE.line}</p>}
    </Panel>
    <div className="ix-card-actions">
      <KitButton variant="primary" wide autoFocus className="ix-go" data-intro="defend" onClick={onDefend}>{PREMISE.action}</KitButton>
      <button type="button" className="ix-btn ix-btn--ghost" onClick={onSkip}>{PREMISE.skip}</button>
    </div>
  </section>;
}

/** b9c: the Office of the Chairman memo (story only; Continue). */
function StoryMemo({ onContinue }: { onContinue: () => void }) {
  const title = useId();
  return <section className="ix-card ix-memo k-frame" role="dialog" aria-modal="true" aria-labelledby={title}>
    <Panel as="div" className="ix-card-body">
      <small className="ix-card-from" id={title}>Memo · {STORY_MEMO.from}</small>
      {STORY_MEMO.lines.map(l => <p key={l} className="ix-card-line">{l}</p>)}
    </Panel>
    <div className="ix-card-actions">
      <KitButton variant="primary" wide className="ix-go" autoFocus onClick={onContinue}>{STORY_MEMO.action}</KitButton>
    </div>
  </section>;
}

function SkipSheet({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  const line = useId();
  return <div className="ix-sheet-scrim" onClick={e => { if (e.target === e.currentTarget) onNo(); }}>
    <Panel className="ix-sheet" role="alertdialog" aria-modal="true" aria-labelledby={line}>
      <p id={line} className="ix-sheet-line">{SKIP_COPY.confirm}</p>
      <div className="ix-card-actions">
        <KitButton variant="primary" wide className="ix-go" onClick={onYes}>{SKIP_COPY.yes}</KitButton>
        <button type="button" className="ix-btn ix-btn--ghost" autoFocus onClick={onNo}>{SKIP_COPY.no}</button>
      </div>
    </Panel>
  </div>;
}

/**
 * docs/95: one of Pip's pop-up beats as S5's speaker card (centred, the modal lane, one at a time; Back and Escape count
 * as its button). Reading it records the mark; `onAction` runs the button's action (b0.pip: Defend the Basement).
 */
function PipPopup({ mark, line, onAction }: { mark: CoachMark; line: string; onAction: (id: string) => void }) {
  useEffect(() => {
    void showSpeaker({ ...PIP, portrait: supervisorPortraitUrl('basement'), focus: { x: 50, y: 28 }, line, ...(mark.button ? { button: mark.button } : {}) },
      { onceKey: `intro:${mark.id}`, autoDismissMs: null, onDone: () => { introMark(mark.id); onAction(mark.id); } });
  }, [mark.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

type Box = { left: number; top: number; width: number; height: number };
/** A board-only mark's control: no battle up, and nothing covers its centre (S5, E6's package b). */
function onBoard(el: Element, r: DOMRect): boolean {
  if (document.querySelector('[data-battle-up]')) return false;
  if (typeof document.elementFromPoint !== 'function') return true; // jsdom
  const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return !top || el.contains(top);
}
/**
 * The first visible control among `groups` (each a target's selectors, in priority order), measured live: every 200 ms,
 * on resize and on any scroll. `boardOnly[i]`: group i's control must be on the raid board itself (onBoard).
 */
/**
 * The lead's audit A12 (the Mixer's Hire scrolled 500 px up sat under the HUD, and the coach line pointed at the rank
 * badge): a target counts only if no fixed or sticky layer that does not hold it covers its centre. Board overlays are
 * absolute, so they never hide a board mark. Without elementFromPoint (jsdom) nothing is covered.
 */
function underChrome(el: Element, r: DOMRect): boolean {
  if (typeof document.elementFromPoint !== 'function') return false;
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return true; // half scrolled away
  const hit = document.elementFromPoint(x, y);
  if (!hit || el.contains(hit) || hit.contains(el)) return false;
  for (let n: Element | null = hit; n && n !== document.body; n = n.parentElement) {
    const pos = getComputedStyle(n).position;
    if (pos === 'fixed' || pos === 'sticky') return !n.contains(el);
  }
  return false;
}

function useTargetBox(groups: readonly (readonly string[])[], boardOnly: readonly boolean[] = []): { index: number; el: Element; box: Box } | null {
  const key = groups.map(g => g.join('|')).join('||') + boardOnly.join('');
  const [found, setFound] = useState<{ index: number; el: Element; box: Box } | null>(null);
  useLayoutEffect(() => {
    let last = '';
    const measure = () => {
      let hit: { index: number; el: Element; box: Box } | null = null;
      groups.some((selectors, index) => selectors.some(sel => Array.from(document.querySelectorAll(sel)).some(el => {
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0 || r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return false; // off screen either way (the Town's street scrolls sideways)
        if (boardOnly[index] && !onBoard(el, r)) return false;
        if (underChrome(el, r)) return false; // the lead's audit A12: scrolled under the HUD, the GO bar or a sheet
        hit = { index, el, box: { left: r.left, top: r.top, width: r.width, height: r.height } };
        return true;
      })));
      const h = hit as { index: number; el: Element; box: Box } | null;
      const k = h ? `${h.index}:${JSON.stringify(h.box)}` : '';
      if (k !== last) { last = k; setFound(h); }
    };
    measure();
    const t = window.setInterval(measure, 200);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true); // live rect: any scroller (the board pans, a sheet scrolls)
    return () => { window.clearInterval(t); window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure, true); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return found;
}

/**
 * One coach mark: a ring on the real control and one line beside it. Of the marks due, the first whose control is on
 * screen shows (one at a time); it waits quietly until one is.
 */
/**
 * Room cards that are themselves the prompt (DEMO-2: raid 1's brief, "Open the doors"): while one is on screen no coach
 * mark shows, so the player meets one prompt at a time (R4) — the brief first, then the coach mark.
 */
const PROMPT_CARDS = ['[data-coach="raid.open-doors"]', '[data-coach="raid.first-card"]'];

function CoachBubble({ marks, lines, selectors, boardOnly = [], onAction }: { marks: readonly CoachMark[]; lines: readonly string[]; selectors: readonly (readonly string[])[]; boardOnly?: readonly boolean[]; onAction: (id: string) => void }) {
  const blocker = useTargetBox([PROMPT_CARDS]);
  const found0 = useTargetBox(selectors, boardOnly);
  const found = blocker ? null : found0;
  const mark = found ? marks[found.index]! : null;
  const line = found ? lines[found.index]! : '';
  const lineId = useId();
  const target = found?.el ?? null;
  // The lead's audit A12 ("auto-scroll the target into view") and the round-77 check (free hiring on: the Mixer opened
  // under its Expand panel and the hire's line had nothing on screen): when the first mark due is not the one showing and
  // its control is on the page but scrolled away, bring it into view once. Never a board mark (the board pans) or a pop-up.
  const scrolled = useRef(new Set<string>());
  const upTo = found ? found.index : marks.length;
  const ids = marks.slice(0, upTo).map(m => m.id).join('|');
  useEffect(() => {
    if (blocker || !ids) return;
    const t = window.setTimeout(() => {
      for (let i = 0; i < upTo; i++) {
        const m = marks[i]!;
        if (m.kind === 'popup' || boardOnly[i] || scrolled.current.has(m.id)) continue;
        const el = selectors[i]?.map(sel => document.querySelector(sel)).find(e => !!e && !!e.closest('.v4-content') && !e.closest('[data-board]')); // the board pans; it never scrolls
        if (!el || typeof el.scrollIntoView !== 'function') continue;
        scrolled.current.add(m.id);
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }, 500);
    return () => window.clearTimeout(t);
  }, [ids, blocker]); // eslint-disable-line react-hooks/exhaustive-deps
  // Doing the thing closes the mark (R2): a tap on the control, or any tap for a watch-this moment.
  useEffect(() => {
    if (!target || !mark || mark.kind === 'popup') return;
    const close = (e: Event) => {
      if (mark.closeOn === 'any' || (e.target instanceof Node && target.contains(e.target))) window.setTimeout(() => introMark(mark.id), 60);
    };
    document.addEventListener('click', close, true);
    target.setAttribute('aria-describedby', lineId);
    target.setAttribute('data-coached', 'true');
    return () => { document.removeEventListener('click', close, true); target.removeAttribute('aria-describedby'); target.removeAttribute('data-coached'); };
  }, [target, mark, lineId]);
  if (!found || !mark) return null;
  if (mark.kind === 'popup') return <PipPopup key={mark.id} mark={mark} line={line} onAction={onAction} />;
  const { box } = found;
  const vh = window.innerHeight, vw = window.innerWidth, pad = 6;
  const below = box.top + box.height / 2 < vh / 2;
  const width = Math.min(260, vw - 24);
  const left = Math.max(12, Math.min(vw - width - 12, box.left + box.width / 2 - 36));
  const arrow = Math.max(16, Math.min(width - 16, box.left + box.width / 2 - left));
  const pos = below ? { top: box.top + box.height + pad + 12 } : { bottom: vh - box.top + pad + 12 };
  return <>
    <span className="ix-ring" aria-hidden="true" style={{ left: box.left - pad, top: box.top - pad, width: box.width + pad * 2, height: box.height + pad * 2 }} />
    <div className={`ix-coach ${below ? 'ix-coach--up' : 'ix-coach--down'}`} role="status" data-coach-mark={mark.id}
      style={{ ...pos, left, width, ['--ax' as string]: `${arrow}px` }}>
      <p id={lineId}>{line}</p>
    </div>
  </>;
}
