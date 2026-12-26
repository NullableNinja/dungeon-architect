import { Suspense, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import type { Act } from '../act';
import { Drawer, Sheet, Stamp, useAnyDrawerOpen } from '../paper';
import { StaffCameo } from '../StaffCameo';
import { useBack } from '../nav';
import { CalmContext, explainersBlocked } from './calm'; // v0.8 WP-04
import { EXPLAINERS, FORKS_AUTO, GLOSSARY_ALIASES, GLOSSARY_TERMS, glossaryLine, pageTitle, type ExplainerId, type PageId } from './handbookCore';
import type { NavTarget } from '../rooms';
import { HandbookDrawerScreen, HandbookPageDrawerScreen, handbookLoaded } from '../lazyScreens'; // v1.0 W8 C10
import { hasSeen, markSeen, orientationOfferDue, requestOrientation, v07ExplainerFor, type HelpScreen } from './seen';
import { useGuideHolder, useGuideTurn } from '../guide/queue'; // v1.0 W4 R-023: one guidance queue
import '../polish/TipsArchive'; // v1.0 W8 C10: loaded here as before the split, so the stylesheets keep their order
import './help.css';

/** Which Handbook page explains each first-time explainer in more depth. */
export const EXPLAINER_PAGE: Record<ExplainerId, PageId> = {
  forks: 'forks', cards: 'cards', blacksmith: 'blacksmith', managers: 'managers', soul_tuning: 'strategy_board', treasury: 'treasury',
  strategy_board: 'strategy_board', case_files: 'case_files', daily_briefing: 'daily_briefing', directors: 'directors', item_audits: 'item_audits',
  ranked_monsters: 'ranked_monsters', careers: 'careers', buyout: 'buyout', forge: 'forge',
};
/** v1.0 W8 C10 (docs/46 §6): the Handbook drawer and page sheet are their own chunk (./HandbookDrawer), prefetched on idle. */
type HandbookDrawerProps = { open: boolean; onClose: () => void; initial?: PageId; onReplayOrientation?: () => void; company?: CompanyState; /** v1.0 S6: a page's Go there */ onGo?: (t: NavTarget) => void };
/** The Employee Handbook (see ./HandbookDrawer). Nothing renders until it is first opened or its chunk has loaded. */
export function HandbookDrawer(props: HandbookDrawerProps) {
  if (!props.open && !handbookLoaded()) return null;
  return <Suspense fallback={null}><HandbookDrawerScreen {...props} /></Suspense>;
}

/** The "?" on a screen header: opens that screen's Handbook page, with a way into the full Handbook. */
export function HelpButton({ topic, className = '', company, label, describedBy }: { topic: PageId; className?: string; company?: CompanyState;
  /** v1.0 S6: the button's name when "Help: <page title>" would repeat a nearby control's name (a lock chip). */ label?: string; describedBy?: string }) {
  const [open, setOpen] = useState<'page' | 'book' | null>(null);
  return <>
    <button type="button" className={`v6h-help ${className}`} aria-label={label ?? `Help: ${pageTitle(topic)}`} aria-describedby={describedBy} aria-haspopup="dialog" onClick={() => setOpen('page')}>?</button>
    {(open === 'page' || handbookLoaded()) && <Suspense fallback={null}>
      <HandbookPageDrawerScreen open={open === 'page'} topic={topic} onClose={() => setOpen(null)} onBook={() => setOpen('book')} />
    </Suspense>}
    <HandbookDrawer open={open === 'book'} onClose={() => setOpen(null)} initial={topic} company={company} />
  </>;
}

/**
 * A first-time explainer card (design §6.4): shown once, until "Got it" (or closing it) marks it seen. Mount it where
 * its trigger happens and gate it with `when` (see `explainerDue` / `nextExplainer` in ./seen).
 */
// v1.0 UX pass 2 (readiness #5): at most one explainer per room visit. The app names each visit (room and a counter);
// the first explainer shown in it keeps the floor, and the next one waits for another visit. No key, no limit (tests).
let visit = { key: '', id: null as string | null };
/** The app shell: a new room visit started. */
export function setExplainerVisit(key: string): void { if (visit.key !== key) visit = { key, id: null }; }
/** Whether `id` may show in this visit (and claim it). */
function visitAllows(id: string, claim: boolean): boolean {
  if (!visit.key) return true;
  if (visit.id && visit.id !== id) return false;
  if (claim) visit.id = id;
  return true;
}

export function Explainer({ id, company, act, when = true }: { id: ExplainerId; company: CompanyState; act: Act; when?: boolean }) {
  const [more, setMore] = useState(false);
  const calm = useContext(CalmContext); // v0.8 WP-04: never while an autopilot runs a raid; forks copy follows autopilot
  // v0.9.2 R-023 (REX-11): never open over another drawer (the away sheet counts as one). Once this card is up, its own
  // drawer is in the count, so the check only applies while it is not showing yet.
  const drawerOpen = useAnyDrawerOpen();
  const showing = useRef(false);
  // v1.0 QA V1-04 (C10, Crew first open): in a browser the card opens one frame after its screen, so the tap that opens a
  // room paints the room first and the card's focus move (a forced style and layout of the new room) runs in its own
  // task. Without a ResizeObserver (jsdom, server rendering) it opens at once, as before.
  const [settled, setSettled] = useState(() => !(typeof ResizeObserver === 'function' && typeof requestAnimationFrame === 'function'));
  useEffect(() => {
    if (settled) return;
    let t = 0;
    const f = requestAnimationFrame(() => { t = window.setTimeout(() => setSettled(true), 0); });
    return () => { cancelAnimationFrame(f); window.clearTimeout(t); };
  }, [settled]);
  const want = settled && when && !hasSeen(company, id) && !explainersBlocked(calm) && (showing.current || !drawerOpen) && visitAllows(id, false);
  const turn = useGuideTurn('explainer', id, want); // v1.0 W4 R-023: never over a tour or a memo
  const shown = want && turn;
  useLayoutEffect(() => { showing.current = shown; if (shown) visitAllows(id, true); });
  const text = id === 'forks' && calm.autopilot !== 'off' ? FORKS_AUTO : EXPLAINERS[id];
  const done = () => act(c => markSeen(c, id));
  return <>
    <Drawer open={shown && !more} onClose={done} title={text.title}>
      <div className="v6h-explainer">
        <Stamp text="New policy" tone="certified" />
        <p>{text.body}</p>
        <div className="v6h-row">
          <button type="button" className="v6h-btn primary" onClick={done}>Got it</button>
          <button type="button" className="v6h-link" onClick={() => setMore(true)}>Read the Handbook page ›</button>
        </div>
      </div>
    </Drawer>
    <HandbookDrawer open={shown && more} onClose={() => { setMore(false); done(); }} initial={EXPLAINER_PAGE[id]} />
  </>;
}

/**
 * v0.7: the one first-time explainer this screen is due to show (see `v07ExplainerFor`), or nothing. Mount one per
 * screen, beside that screen's v0.6 explainers; it stays quiet while they or the guided raid are up.
 */
/** UI review: one v0.7 explainer per screen per session, so an upgraded save isn't buried under a chain of cards. */
const shownThisSession = new Map<HelpScreen, string>();
export function ScreenExplainer({ screen, company, act }: { screen: HelpScreen; company: CompanyState; act: Act }) {
  const due = v07ExplainerFor(company, screen);
  const first = shownThisSession.get(screen);
  if (due && !first) shownThisSession.set(screen, due);
  const id = due && (!first || first === due) ? due : null;
  return id ? <Explainer key={id} id={id} company={company} act={act} /> : null;
}

/** A glossary term: dotted underline; tap (or long-press) for its one-line definition. Don't nest inside a button. */
export function Term({ word, children }: { word: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const tipId = useId();
  const line = glossaryLine(word);
  if (!line) return <>{children ?? word}</>;
  const w = word.trim().toLowerCase(), alias = (GLOSSARY_ALIASES[w] ?? w).toLowerCase(); // v0.8 WP-14 renamed terms
  const term = GLOSSARY_TERMS.find(t => t.toLowerCase() === alias) ?? word;
  return <span className="v6h-term">
    <button type="button" className="v6h-term-word" aria-expanded={open} aria-describedby={open ? tipId : undefined} aria-label={`${typeof children === 'string' ? children : word} (glossary)`}
      onClick={() => setOpen(o => !o)} onContextMenu={e => { e.preventDefault(); setOpen(true); }} onBlur={() => setOpen(false)}
      onKeyDown={e => { if (e.key === 'Escape' && open) { e.preventDefault(); setOpen(false); } }}>{children ?? word}</button>{/* v0.10: an open tip keeps its Escape (the drawer stays) */}
    {open && <span role="tooltip" id={tipId} className="v6h-term-pop"><b>{term}</b> {line}</span>}
  </span>;
}

/** The one-time "Orientation available" card for existing saves (§11.4). Both answers mark it seen. */
export function OrientationOffer({ company, act, onStart, compact = false }: { company: CompanyState; act: Act; onStart?: () => void;
  /** Package A 03 (board first): one row over the board instead of the card. */ compact?: boolean }) {
  // v1.0 W4 (R-023, JUN-05): the offer waits while a memo, an explainer, a tour or any drawer has the floor.
  const busy = useGuideHolder() !== null, drawer = useAnyDrawerOpen();
  if (!orientationOfferDue(company) || busy || drawer) return null;
  const take = () => { act(c => requestOrientation(markSeen(c, 'orientation-offer'))); onStart?.(); };
  const skip = () => act(c => markSeen(markSeen(c, 'orientation-offer'), 'orientation'));
  if (compact) return <section className="df-row df-offer" aria-label="Orientation available">
    <span><b>Orientation</b> a two-minute guided raid</span>
    <button type="button" className="df-row-go" onClick={take}>Take it</button>
    <button type="button" className="df-row-btn" onClick={skip}>No thanks</button>
  </section>;
  return <section className="v6h-offer" aria-label="Orientation available">
    <span className="v6-label">Orientation available</span>
    <StaffCameo roles={['executive assistant']} staffKey="coach" line="We have a new two-minute guided raid. Attendance optional, for once." />
    <div className="v6h-row">
      <button type="button" className="v6h-btn primary" onClick={take}>Take the 2-minute orientation</button>
      <button type="button" className="v6h-btn" onClick={skip}>No thanks</button>
    </div>
  </section>;
}
