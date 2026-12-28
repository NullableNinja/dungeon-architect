// docs/93 (Tommy, 2026-12-27; `townCompact`): the compact Town's line of six building tabs and its one detail card. Its
// own chunk (TownScreen loads it lazily, only with the switch on), so the live entry carries none of it (I1's 0.5 KB rule).
import { memo, useEffect, useMemo, useRef, type ReactNode } from 'react';
import COMPACT from '../../content/town/compact.json'; // the line's copy
import { KitButton } from '../kit';
import { useCurrentGoTask } from '../shell/GoBar';
import { townArtUrl } from './buildings';
import { actionText, artOf, standIn } from './cardArt';
import type { HubAction, HubCard, HubId } from './hub';
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import type { NavTarget } from '../rooms';
import type { GoTask } from '../shell/GoBar';
import { todayFeed, type Today } from './today';
import { receiptLine, useAwayReceipt } from './receipt';
import './compact.css';

/**
 * docs/93: the building GO's top task is about, by the task's id (GoBar publishes only the id). Raids, Defend and
 * dungeon upgrades are Dungeons; hires and posting are the Mixer; training and promotion are Head Office; gear is the
 * Blacksmith; the briefing is the Notice Board; case files are the Tavern. Anything else: no preference.
 */
const GO_TASK_HUB: readonly (readonly [RegExp, HubId])[] = [
  [/^(defend|defend-fix|resume-raid|in-raid|collect|supervisor-permanent|supervisor|upgrade|boss|boss-desk|chair|raid|clear|replay)(:|$)/, 'dungeons'],
  [/^(post-idle|free-hire|hire|merge|merger|careers|recruit|post|staff|temps)(:|$)/, 'mixer'],
  [/^(train-free|train-round|train|promote|branch|boardroom)(:|$)/, 'headoffice'],
  [/^(equip|forge|gear)(:|$)/, 'blacksmith'],
  [/^(briefing|board-meeting|notices)(:|$)/, 'noticeboard'],
  [/^(case-files|casefile|competitor|ladder|site-visit)(:|$)/, 'tavern'],
];
/** GoBar's ids: the next-step ids, `advice:<kind>` (the fix that moves the odds) and the engine goals (`train:…`, `upgrade:…`). */
export const goTaskHub = (id: string | null | undefined): HubId | null => {
  if (!id) return null;
  const k = id.startsWith('advice:') ? id.slice(7) : id;
  return GO_TASK_HUB.find(([re]) => re.test(k))?.[1] ?? null;
};

/** A tab's short label (Forge, Office, Notices); the full name stays on the facade sign and the detail card. */
const shortOf = (h: HubCard): string => (COMPACT.short as Record<string, string>)[h.id] ?? h.name;
const waitingText = (n: number): string => COMPACT.waiting.replace('{n}', String(n));

/** The facade pans to a tab in this long (doc 93: ≤ 240 ms, ease-out; none under Reduced motion). */
export const PAN_MS = 220;
let panning = 0;
/** Pan the street to `x` in PAN_MS, ease-out (the browser's smooth scroll takes longer); scroll-snap waits meanwhile. */
export function panTo(el: HTMLElement, x: number, smooth: boolean) {
  cancelAnimationFrame(panning);
  if (!smooth || typeof requestAnimationFrame !== 'function') { el.scrollLeft = x; return; }
  const from = el.scrollLeft, t0 = performance.now();
  el.style.scrollSnapType = 'none';
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / PAN_MS), e = 1 - (1 - k) ** 3;
    el.scrollLeft = from + (x - from) * e;
    if (k < 1) panning = requestAnimationFrame(step); else { el.style.scrollSnapType = ''; panning = 0; }
  };
  panning = requestAnimationFrame(step);
}

/** The line's buildings (the lead's ruling): exactly the six. The Store and Events stay on the street's far end and in the Directory. */
export const LINE: readonly HubId[] = ['dungeons', 'mixer', 'tavern', 'blacksmith', 'headoffice', 'noticeboard'];

/** The compact building line: one tab per building (icon, short label, badge). A tab selects; the arrow keys move along.
 * `shown` is the street's buildings (the tabs are its six); `cur` and `onPick` speak in street indexes. */
const TownTabs = memo(function TownTabs({ shown, cur, onPick, goHub = null, dots = false }: { shown: readonly HubCard[]; cur: number; onPick: (j: number) => void;
  /** docs/98 rule 2 (redesign C): GO's building gets the only red dot; others with something waiting a grey one; no numbers */ goHub?: HubId | null; dots?: boolean }) {
  const tabs = shown.map((h, j) => ({ h, j })).filter(t => LINE.includes(t.h.id));
  const at = tabs.findIndex(t => t.j === cur); // -1 while the street shows the Store or Events
  const focusable = at >= 0 ? at : 0;
  const line = useRef<HTMLDivElement>(null);
  // the selected tab stays in view when the line scrolls sideways (only if six tabs do not fit)
  useEffect(() => {
    const el = line.current; const t = el?.querySelector<HTMLElement>(`[data-tab="${cur}"]`);
    if (!el || !t || el.scrollWidth <= el.clientWidth) return;
    const l = t.offsetLeft - el.offsetLeft, r = l + t.offsetWidth;
    if (l < el.scrollLeft) el.scrollLeft = l - 8; else if (r > el.scrollLeft + el.clientWidth) el.scrollLeft = r - el.clientWidth + 8;
  }, [cur]);
  const onKey = (e: React.KeyboardEvent) => {
    const last = tabs.length - 1, from = focusable;
    const k = e.key === 'ArrowRight' ? Math.min(last, from + 1) : e.key === 'ArrowLeft' ? Math.max(0, from - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : null;
    if (k === null) return;
    const to = tabs[k]!.j;
    e.preventDefault(); e.stopPropagation(); onPick(to);
    window.setTimeout(() => line.current?.querySelector<HTMLElement>(`[data-tab="${to}"]`)?.focus({ preventScroll: true }), 0);
  };
  return <div className="tw-tabs" role="tablist" aria-label={COMPACT.lineLabel} ref={line} onKeyDown={onKey}>
    {tabs.map(({ h, j }, k) => { const face = townArtUrl(artOf(h));
      return <button key={h.id} type="button" role="tab" id={`tw-tab-${h.id}`} aria-selected={j === cur} aria-controls={dots ? undefined : 'tw-panel'} /* docs/98: no detail card, so no panel to name */ tabIndex={k === focusable ? 0 : -1}
        className={`tw-tab ds-press${j === cur ? ' is-here' : ''}${h.locked ? ' is-locked' : ''}`} data-tab={j} data-hub-tab={h.id}
        data-intro={h.id === 'mixer' ? 'town-mixer' : h.id === 'tavern' ? 'town-heroes' : undefined} onClick={() => onPick(j)}>
        <span className="tw-tab-ico" aria-hidden="true">{face && <img src={face} alt="" loading="lazy" decoding="async" draggable={false} />}</span>
        {/* the name is the visible label, then what is not visible ("Tavern, 4 waiting"; axe: label in name) */}
        <span className="tw-tab-label">{shortOf(h)}</span>{h.locked && <span className="ds-sr">, {COMPACT.closed}</span>}
        {dots ? ((h.id === goHub || h.badge > 0) && <i className={`tw-dot${h.id === goHub ? ' is-go' : ''}`} data-dot={h.id === goHub ? 'go' : 'quiet'}><span className="ds-sr">, {h.id === goHub ? 'GO is here' : waitingText(h.badge)}</span></i>)
          : h.badge > 0 && <span className="tw-pip"><span aria-hidden="true">{h.badge}</span><span className="ds-sr">, {waitingText(h.badge)}</span></span>}
      </button>; })}
  </div>;
});

/** The one detail card for the selected building (the tabpanel): icon, full name (and level), one status line, and the
 * building's one action in the cream secondary style (GO keeps the only red primary). The card body opens the building. */
function DetailCard({ h, ready, onOpen, onAct }: { h: HubCard; ready: string | null; onOpen: (h: HubCard, el: HTMLElement) => void; onAct: (h: HubCard, a: HubAction, el: HTMLElement) => void }) {
  const face = townArtUrl(artOf(h));
  const inLine = LINE.includes(h.id); // the Store and Events have no tab: the panel names itself
  return <div className="tw-detail" role="tabpanel" id="tw-panel" aria-labelledby={inLine ? `tw-tab-${h.id}` : undefined} aria-label={inLine ? undefined : h.name}>
    <article className={`tw-dcard${h.locked ? ' is-locked' : ''}${ready ? ' is-ready' : ''}`} data-hub={h.id}
      onClick={e => { if (!(e.target as HTMLElement).closest('button')) onOpen(h, e.currentTarget); }}>
      <button type="button" className="tw-card-body ds-press" onClick={e => onOpen(h, e.currentTarget)}>
        <span className="tw-thumb" aria-hidden="true">{face && <img src={face} alt="" loading="lazy" decoding="async" draggable={false} />}
          {(h.locked || standIn(h)) && <i>{h.name}</i>}</span>
        <span className="tw-card-copy"><b className="tw-name">{h.name}{h.lv && <span className="tw-lvchip"><span aria-hidden="true">Lv {h.lv.level}</span><span className="ds-sr">, level {h.lv.level}</span></span>}</b>
          <span className="tw-st">{ready ?? h.status}</span>{h.lv && <span className="tw-lvline">{h.lv.line}</span>}</span>
      </button>
      {(h.action || h.chip) && <div className="tw-acts">
        {h.action && <KitButton variant="secondary" className="tw-act" data-act={h.id} onClick={e => onAct(h, h.action!, e.currentTarget)}>{actionText(h.action)}</KitButton>}
        {h.chip && <button type="button" className="tw-chip ds-press" data-town-collect={h.chip.label === 'Collect' ? '' : undefined}
          onClick={e => onAct(h, h.chip!, e.currentTarget)}><span>{h.chip.label}</span> <b>{h.chip.price}</b></button>}
      </div>}
    </article>
  </div>;
}


/**
 * The compact Town's lower half: the line, the one detail card, whatever the screen adds under it (E9's clearance line)
 * and, during Dungeon 1, the note that more buildings open later. On a cold open (no building picked this session) it
 * moves the street to GO's building once GO has named its task, unless the player has already moved (the lead's ruling).
 */
export function CompactPanel({ shown, cur, ready, onPick, onOpen, onAct, canAdopt, onAdopt, intro, children, redesign = null }: {
  shown: readonly HubCard[]; cur: number; ready: string | null; onPick: (j: number) => void;
  onOpen: (h: HubCard, el: HTMLElement) => void; onAct: (h: HubCard, a: HubAction, el: HTMLElement) => void;
  canAdopt: () => boolean; onAdopt: (j: number) => void; intro: boolean; children?: ReactNode;
  /** docs/98 (`redesignC`): the Today list and the away receipt take the detail card's place */
  redesign?: { company: CompanyState; now: number; today: string; onNav: (t: NavTarget) => void } | null;
}) {
  const goTask = useCurrentGoTask();
  const adopted = useRef(false);
  useEffect(() => {
    if (adopted.current || !goTask) return;
    adopted.current = true;
    if (!canAdopt()) return;
    const id = goTaskHub(goTask.id); const j = id ? shown.findIndex(h => h.id === id) : -1;
    if (j >= 0) onAdopt(j);
  }, [goTask]); // eslint-disable-line react-hooks/exhaustive-deps
  const here = shown[Math.min(cur, shown.length - 1)]!;
  const feed = useMemo(() => (redesign ? todayFeed(redesign.company, redesign.now, redesign.today, goTask) : null),
    [redesign?.company, redesign?.now, redesign?.today, goTask?.id, goTask?.text, goTask?.disabled]); // eslint-disable-line react-hooks/exhaustive-deps
  if (redesign) return <div className="tw-compact is-redesign">
    <TownTabs shown={shown} cur={cur} onPick={onPick} dots goHub={goTask ? goTaskHub(goTask.id) : null} />
    <TodayPanel feed={feed!} go={goTask} onNav={redesign.onNav} />
    {children}
  </div>;
  return <div className="tw-compact">
    <TownTabs shown={shown} cur={cur} onPick={onPick} />
    <DetailCard h={here} ready={ready} onOpen={onOpen} onAct={onAct} />
    {children}
    {intro && <p className="tw-why tw-more">More buildings open as you clear dungeons.</p>}
  </div>;
}

/** GO's own button (the bar's): the Today row with the GO mark does exactly what GO does; See all opens GO's list. */
const goButton = () => (typeof document === 'undefined' ? null : document.querySelector<HTMLButtonElement>('nav.k-gobar .k-gobar-go'));

/**
 * docs/98 (redesign C): the Today list. Three rows at most: GO's task (the one GO mark: rule 2, one lit thing), then the
 * next two, each opening its place. "N more · See all" opens GO's own list. Under it, the away receipt (rule: the
 * "While you were away" pop-up folds into a line).
 */
function TodayPanel({ feed, go, onNav }: { feed: Today; go: GoTask | null; onNav: (t: NavTarget) => void }) {
  const receipt = useAwayReceipt();
  const seeAll = () => goButton()?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
  return <section className="tw-today" aria-label="Today" data-today-list>
    <header className="tw-today-head"><b>Today</b>
      {feed.more > 0 && <span className="tw-today-more">{feed.more} more · <button type="button" className="tw-today-all" onClick={seeAll}>See all</button></span>}</header>
    {feed.items.length ? <ol className="tw-today-rows">
      {feed.items.map(it => <li key={it.id}><button type="button" className={`tw-today-row${it.go ? ' is-go' : ''}`} data-today={it.id}
        onClick={() => { if (it.go) goButton()?.click(); else if (it.target) onNav(it.target); }} aria-disabled={!it.go && !it.target ? true : undefined}>
        <span className="tw-today-copy"><b>{it.text}</b>{it.sub && <small>{it.sub}</small>}</span>
        {it.go ? <i className="tw-go-stamp" aria-hidden="true">GO</i> : <span className="tw-today-chev" aria-hidden="true">›</span>}
        {it.go && <span className="ds-sr">: what GO does now</span>}
      </button></li>)}
    </ol> : <p className="tw-today-none">{go?.text ?? 'All caught up'}</p>}
    {receipt && <p className="tw-receipt" data-away-receipt><i className="tw-stamp" aria-hidden="true">Held</i> While you were away: <b>{receiptLine(receipt, abbreviate)}</b></p>}
  </section>;
}
