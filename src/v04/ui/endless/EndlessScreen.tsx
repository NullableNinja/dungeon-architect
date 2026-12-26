/**
 * E2 · the Endless Dungeon's home (doc 71 §0, prototype `endless/index.html`): your showcase dungeon on its board, on the
 * **live diorama** (`BoardStage`, doc 78 §3.6), with its tier, best floor and tickets, and three places: Floor plan
 * (the Remodel editor), Crew (posting, with the crew lock) and Boards (50 boards × 10 layouts).
 *
 * Overtime is E2b's (`ui/endless/runScreen`): its card (tickets, best floor, Clock in or Resume) sits under the board,
 * and Clock in opens its run screen on the same diorama; the results come back here.
 */
import { useEffect, useMemo, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import {
  BOARDS, bestFloorOf, boardDef, endlessCrew, endlessDungeon, endlessLockLine, endlessOpen, openEndless, openEndlessEarly, settleNotices, tierOf,
} from '../../engine/endless';
import { runTickets } from '../../engine/endless/run';
import { RUN_TICKETS } from '../../engine/endless/runState';
import { EndlessRunCard, EndlessRunScreen } from './runScreen';
import { BoardStage } from '../board/BoardStage';
import type { Act } from '../act';
import { BoardPicker, boardName, layoutName } from './BoardPicker';
import { EndlessBuilder } from './EndlessBuilder';
import { EndlessCrew, LOCK_RULE } from './EndlessCrew';
import { DisplayHeading, KitButton, PaperTabs, Panel, TitleBar } from '../kit';
import { useMusicRoute } from '../music';
import './endless.css';

type Place = 'home' | 'crew' | 'boards';
/** Tommy's preview build (doc 78 §6): the Endless Dungeon can be opened early there. Never in the real game. */
export const PREVIEW_BUILD = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_PREVIEW === '1';
export const PREVIEW_EARLY_LINE = 'Preview: unlocked early';
export const ENDLESS_INTRO = 'Head Office has given you a dungeon of your own. Build it how you like. It pays every time it holds.';

/** The Dungeons-tab card (for R2's Dungeons screen): one entry, opens the Endless home. */
export function EndlessCard({ company, onOpen }: { company: CompanyState; onOpen: () => void }) {
  const open = endlessOpen(company);
  return <button type="button" className="ed-card" data-endless-card disabled={!open} onClick={onOpen}>
    <b>The Endless Dungeon</b>
    <small>{open ? (company.endless ? `Tier D${tierOf(company)} · best floor ${bestFloorOf(company)}` : 'Your own dungeon. Build it your way.') : endlessLockLine}</small>
  </button>;
}

/**
 * `header`: draw the screen's own TitleBar (default). A host that already shows a header with a way back (the preview
 * hub) passes `header={false}`, so there is one header, never two (Q1-024).
 */
export function EndlessScreen({ company, act, onClose, preview = PREVIEW_BUILD, header = true }: { company: CompanyState; act: Act; onClose: () => void; preview?: boolean; header?: boolean }) {
  const Header = header ? TitleHeader : NoHeader;
  const [place, setPlace] = useState<Place>('home');
  const [overtime, setOvertime] = useState(false);
  const [editing, setEditing] = useState(false);
  // Doc 77 (E7's routes): the builder bed on the home, crew and boards; the run screen plays its own (E2b's runMusic).
  useMusicRoute(overtime ? null : 'endless.builder');
  const now = Date.now();
  const e = company.endless;
  // Notices that ended while away: back to the bench as the screen opens.
  useEffect(() => { if (e && Object.values(e.notice).some(t => now >= t)) act(c => settleNotices(c, Date.now())); }, [e, act, now]);
  const d = endlessDungeon(company);
  const kit = e ? boardDef(e.board)?.kit : undefined;
  // The diorama draws a division's kit from the active division: the Postal and Kitchen boards borrow that, for drawing only.
  const shown = useMemo(() => (kit === 'postal' || kit === 'kitchen' ? { ...company, division: kit } as CompanyState : company), [company, kit]);
  if (!endlessOpen(company) && !e) return <section className="ed-screen k-panel" aria-label="The Endless Dungeon"><Header onClose={onClose} />
    <p className="ed-lock" role="status">{endlessLockLine}</p>
    {preview && <Panel className="ed-intro" data-preview-early><p><b>{PREVIEW_EARLY_LINE}.</b> This preview build lets you open it now, with a starter Overtime ticket. The real game opens it at the Dungeon 3 clear.</p>
      <p>{ENDLESS_INTRO}</p><p className="ed-rule"><b>{LOCK_RULE}</b></p>
      <KitButton variant="primary" wide data-endless-open-early onClick={() => act(c => openEndlessEarly(c, Date.now()), 'level')}>Open it early</KitButton></Panel>}</section>;
  // Nothing built yet (Q1-024): one compact empty state with one primary, not a tall blank card.
  if (!e || !d) return <section className="ed-screen k-panel" aria-label="The Endless Dungeon"><Header onClose={onClose} />
    <Panel className="ed-intro ed-empty" data-endless-empty>
      <DisplayHeading level={2} size="h1">Your own dungeon</DisplayHeading>
      <p>{ENDLESS_INTRO}</p><p className="ed-rule"><b>{LOCK_RULE}</b></p>
      <KitButton variant="primary" wide data-endless-open sub="Pick a board and a layout" onClick={() => { act(c => openEndless(c, Date.now()), 'level'); setPlace('boards'); }}>Build your first board</KitButton></Panel></section>;
  if (editing) return <EndlessBuilder company={company} act={act} onClose={() => setEditing(false)} />;
  const tickets = runTickets(company, now);
  const tier = tierOf(company);
  const crew = endlessCrew(company);
  if (overtime) return <EndlessRunScreen company={company} act={act} onClose={() => setOvertime(false)} />;
  return <section className="ed-screen k-panel" aria-label="The Endless Dungeon" data-endless>
    <Header onClose={onClose} />
    <div className="ed-chips" role="list">
      {e.early && <span role="listitem" className="ed-chip ed-chip--preview" data-preview-early>{PREVIEW_EARLY_LINE}</span>}
      <span role="listitem" className="ed-chip">Tier D{Math.max(1, tier)}</span>
      <span role="listitem" className="ed-chip">Best floor {bestFloorOf(company)}</span>
      <span role="listitem" className="ed-chip">{tickets}/{RUN_TICKETS.cap} tickets</span>
    </div>
    <PaperTabs<Place> label="Endless Dungeon" value={place} onChange={setPlace}
      items={[{ id: 'home', label: 'Board' }, { id: 'crew', label: `Crew ${crew.length}` }, { id: 'boards', label: `Boards ${new Set(e.earned).size}/${BOARDS.length}` }]} />
    {place === 'home' && <>
      <div className="ed-stage" data-endless-stage>
        <BoardStage company={shown} d={d} follow={false} scrollTail={24} onTile={() => setPlace('crew')} onBossRoom={() => setPlace('crew')} />
      </div>
      <p className="v8-hint">{boardName(boardDef(e.board)!)} · {layoutName(e.layout)}. {crew.length ? `${crew.length} monsters work here.` : 'Post a crew to hold its floors.'}</p>
      <KitButton variant="outline" wide data-endless-edit sub="the Remodel editor: traps, rooms, permits" onClick={() => setEditing(true)}>Floor plan</KitButton>
      <div className="ed-foot" data-endless-foot><EndlessRunCard company={company} act={act} now={now} onOpen={() => setOvertime(true)} /></div>
    </>}
    {place === 'crew' && <EndlessCrew company={company} act={act} now={now} />}
    {place === 'boards' && <BoardPicker company={company} act={act} onDone={() => setPlace('home')} />}
  </section>;
}

function TitleHeader({ onClose }: { onClose: () => void }) {
  return <div className="ed-head"><TitleBar back="Dungeons" onBack={onClose} title="Endless Dungeon" /></div>;
}
function NoHeader(_: { onClose: () => void }) { return null; }
