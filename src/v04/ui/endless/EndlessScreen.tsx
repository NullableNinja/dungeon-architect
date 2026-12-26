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

export function EndlessScreen({ company, act, onClose, preview = PREVIEW_BUILD }: { company: CompanyState; act: Act; onClose: () => void; preview?: boolean }) {
  const [place, setPlace] = useState<Place>('home');
  const [overtime, setOvertime] = useState(false);
  const [editing, setEditing] = useState(false);
  const now = Date.now();
  const e = company.endless;
  // Notices that ended while away: back to the bench as the screen opens.
  useEffect(() => { if (e && Object.values(e.notice).some(t => now >= t)) act(c => settleNotices(c, Date.now())); }, [e, act, now]);
  const d = endlessDungeon(company);
  const kit = e ? boardDef(e.board)?.kit : undefined;
  // The diorama draws a division's kit from the active division: the Postal and Kitchen boards borrow that, for drawing only.
  const shown = useMemo(() => (kit === 'postal' || kit === 'kitchen' ? { ...company, division: kit } as CompanyState : company), [company, kit]);
  if (!endlessOpen(company) && !e) return <section className="ed-screen" aria-label="The Endless Dungeon"><Header onClose={onClose} />
    <p className="ed-lock" role="status">{endlessLockLine}</p>
    {preview && <div className="ed-intro" data-preview-early><p><b>{PREVIEW_EARLY_LINE}.</b> This preview build lets you open it now, with a starter Overtime ticket. The real game opens it at the Dungeon 3 clear.</p>
      <p>{ENDLESS_INTRO}</p><p className="ed-rule"><b>{LOCK_RULE}</b></p>
      <button type="button" className="v4-primary" data-endless-open-early onClick={() => act(c => openEndlessEarly(c, Date.now()), 'level')}>Open it early</button></div>}</section>;
  if (!e || !d) return <section className="ed-screen" aria-label="The Endless Dungeon"><Header onClose={onClose} />
    <div className="ed-intro"><p>{ENDLESS_INTRO}</p><p className="ed-rule"><b>{LOCK_RULE}</b></p>
      <button type="button" className="v4-primary" data-endless-open onClick={() => act(c => openEndless(c, Date.now()), 'level')}>Open your dungeon</button></div></section>;
  if (editing) return <EndlessBuilder company={company} act={act} onClose={() => setEditing(false)} />;
  const tickets = runTickets(company, now);
  const tier = tierOf(company);
  const crew = endlessCrew(company);
  if (overtime) return <EndlessRunScreen company={company} act={act} onClose={() => setOvertime(false)} />;
  return <section className="ed-screen" aria-label="The Endless Dungeon" data-endless>
    <Header onClose={onClose} />
    <div className="ed-chips" role="list">
      {e.early && <span role="listitem" className="ed-chip ed-chip--preview" data-preview-early>{PREVIEW_EARLY_LINE}</span>}
      <span role="listitem" className="ed-chip">Tier D{Math.max(1, tier)}</span>
      <span role="listitem" className="ed-chip">Best floor {bestFloorOf(company)}</span>
      <span role="listitem" className="ed-chip">{tickets}/{RUN_TICKETS.cap} tickets</span>
    </div>
    <nav className="ed-places" aria-label="Endless Dungeon">
      {(['home', 'crew', 'boards'] as const).map(p => <button key={p} type="button" aria-pressed={place === p} data-place={p} onClick={() => setPlace(p)}>
        {p === 'home' ? 'Board' : p === 'crew' ? `Crew ${crew.length}` : `Boards ${new Set(e.earned).size}/${BOARDS.length}`}</button>)}
    </nav>
    {place === 'home' && <>
      <div className="ed-stage" data-endless-stage>
        <BoardStage company={shown} d={d} follow={false} scrollTail={24} onTile={() => setPlace('crew')} onBossRoom={() => setPlace('crew')} />
      </div>
      <p className="v8-hint">{boardName(boardDef(e.board)!)} · {layoutName(e.layout)}. {crew.length ? `${crew.length} monsters work here.` : 'Post a crew to hold its floors.'}</p>
      <button type="button" className="v4-secondary" data-endless-edit onClick={() => setEditing(true)}>Floor plan</button>
    </>}
    {place === 'crew' && <EndlessCrew company={company} act={act} now={now} />}
    {place === 'boards' && <BoardPicker company={company} act={act} onDone={() => setPlace('home')} />}
    <div className="ed-foot" data-endless-foot><EndlessRunCard company={company} act={act} now={now} onOpen={() => setOvertime(true)} /></div>
  </section>;
}

function Header({ onClose }: { onClose: () => void }) {
  return <header className="ed-head">
    <button type="button" className="ed-back" aria-label="Back to Dungeons" onClick={onClose}>‹</button>
    <h2 className="ed-title">The Endless Dungeon</h2>
  </header>;
}
