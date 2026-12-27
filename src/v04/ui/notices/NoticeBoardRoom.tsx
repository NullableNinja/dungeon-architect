/**
 * The Notice Board (navigation case study, "six buildings", approved by Tommy 2026-12-27): today's jobs and rewards on
 * one scrolling page, never drawers. In order:
 *  - the board's summary, with one primary that claims every finished Briefing job;
 *  - today's Briefing (the jobs, their claims, the streak; Today's Job too while an event runs);
 *  - Board Meetings (sealed envelopes and the directive in force);
 *  - memos: departments that opened, each with Show me, and what opens next;
 *  - today's tip, a Handbook question;
 *  - in preview (the `liveEvents` switch), this week's event and the season pass.
 * Each section carries `data-section` (briefing, board_meetings, memos, tip, events) for S5's NavTarget `section` scroll.
 * It absorbs the Memo, the HQ in-tray's Briefing and Board Meeting rows, and Board Meeting's drawer. A lazy chunk
 * (lazyScreens.ts). Presentation only: every claim is the engine's own action.
 */
import { Suspense, lazy } from 'react';
import type { CompanyState } from '../../engine/company';
import { localDateKey } from '../../engine/daily';
import { featureOn } from '../../engine/features';
import { announceUnlocks, featureUnlock, type FeatureId, type FeatureWhere } from '../../engine/unlocks';
import type { Act } from '../act';
import { DailyBriefingPanel } from '../DailyBriefing';
import type { PageId } from '../help/handbookCore';
import { KitButton, LockChip, Section } from '../kit';
import { openEvents } from '../liveEvents/store';
import { BoardMeetingPanel } from '../special/Special';
import { claimBriefing, comingUp, noticesSummary, tipOfTheDay } from './notices';
import { BuildingExpand } from '../kit/expand/BuildingExpand'; // K1: building levels' Expand section (placed by S7 with the lead's OK)
import './notices.css';

const SeasonPreviewLink = lazy(() => import('../liveEvents/season/SeasonPreviewLink').then(m => ({ default: m.SeasonPreviewLink })));

export interface NoticeBoardProps {
  company: CompanyState;
  act: Act;
  /** A memo's Show me: the app marks it read and opens the department (V04App's showMe). */
  onShow?: (where: FeatureWhere, id: FeatureId) => void;
  /** Today's tip opens its Handbook page. */
  onHandbook?: (page: PageId) => void;
  now?: () => number;
  today?: string;
}

export function NoticeBoardRoom({ company: c, act, onShow, onHandbook, now = Date.now, today }: NoticeBoardProps) {
  const t = now(), date = today ?? localDateKey(new Date(t));
  const s = noticesSummary(c, t, date);
  const next = comingUp(c), tip = tipOfTheDay(c, date);
  return <div className="v4-screen nb-room" data-room="notices" data-waiting={s.waiting}>
    <BuildingExpand company={c} act={act} building="noticeboard" name="Notice Board" />{/* docs/92: renders nothing until the engine is registered (buildingLevels) */}
    <section className="nb-sum" aria-label="Notice Board">
      <small className="nb-kicker">Notice Board</small>
      <b className="nb-title" data-nb-line>{s.waiting ? `${s.waiting} waiting for you` : 'All caught up'}</b>
      <small>{s.line}</small>
      {s.briefing.ready > 0 && <KitButton variant="buy" wide data-nb-claim sub={`${s.briefing.ready} Briefing job${s.briefing.ready === 1 ? '' : 's'}`}
        onClick={() => act(x => claimBriefing(x, date), 'coin')}>Claim</KitButton>}
    </section>

    <div data-section="briefing"><Section title="Briefing" aside={s.briefing.open ? `${s.briefing.done}/${s.briefing.total} filed` : undefined} className="nb-section nb-briefing">
      {s.briefing.open ? <DailyBriefingPanel company={c} act={act} today={date} /> : <LockChip what={s.briefing.opens!} />}
    </Section></div>

    <div data-section="board_meetings"><Section title="Board Meetings" aside={s.board.directive ?? (s.board.envelopes ? `${s.board.envelopes} sealed` : undefined)} className="nb-section">
      {s.board.open ? <BoardMeetingPanel company={c} act={act} /> : <LockChip what={s.board.opens ?? 'Opens soon'} />}
    </Section></div>

    <div data-section="memos"><Section title="Memos" aside={s.memos.length ? `${s.memos.length} new` : undefined} className="nb-section">
      {s.memos.length > 0 ? <ul className="nb-memos">{s.memos.map(id => {
        const f = featureUnlock(id);
        return <li key={id} className="nb-memo" data-memo={id}>
          <span><b>{f.name}</b><small>{f.line}</small></span>
          <span className="nb-memo-acts">
            {onShow && <KitButton variant="outline" onClick={() => onShow(f.where, id)} aria-label={`Show me ${f.name}`}>Show me</KitButton>}
            <KitButton onClick={() => act(x => announceUnlocks(x, [id]), 'tap')} aria-label={`File the ${f.name} memo`}>File</KitButton>
          </span>
        </li>;
      })}</ul> : <p className="nb-quiet">No new memos. A memo goes up here when a new department opens.</p>}
      {next && <p className="nb-quiet" data-nb-next>Coming up: <b>{next.name}</b> · {next.opens}</p>}
    </Section></div>

    {tip && <div data-section="tip"><Section title="Today's tip" className="nb-section">
      <div className="nb-tip" data-nb-tip={tip.page}>
        <b>{tip.q}</b>
        {onHandbook && <KitButton variant="outline" onClick={() => onHandbook(tip.page)}>Read the answer</KitButton>}
      </div>
    </Section></div>}

    {featureOn('liveEvents') && <div data-section="events"><Section title="This week's event" aside="Preview" className="nb-section nb-events">
      {s.events ? <div className="nb-tip">
        <b>{s.events.name}{s.events.ready ? ` · ${s.events.ready} to claim` : ''}</b>
        <KitButton variant={s.events.ready ? 'buy' : 'outline'} onClick={() => openEvents('week', 'Notice Board')}>{s.events.ready ? 'Claim' : 'Open the event'}</KitButton>
      </div> : <p className="nb-quiet">No event this week.</p>}
      <Suspense fallback={null}><SeasonPreviewLink company={c} act={act} /></Suspense>
    </Section></div>}
  </div>;
}
