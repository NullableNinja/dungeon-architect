// S6 (navigation case study, six buildings, Tommy 2026-12-27): the Notice Board page. Today's Briefing, Board Meetings,
// memos and a tip on one page; the HQ rows, the in-tray, the Town place and the A to Z all lead here.
import { describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import type { CompanyState } from '../src/v04/engine/company';
import { counterFor, objectiveDone } from '../src/v04/engine/daily';
import { decodeSave } from '../src/v04/engine/save';
import { announceMark, baselineUnlocks, pendingAnnouncements } from '../src/v04/engine/unlocks';
import { inTray } from '../src/v04/ui/hq/inTray';
import { CHAPTERS } from '../src/v04/ui/help/questions';
import { pageLock } from '../src/v04/ui/help/seen';
import { NoticeBoardRoom } from '../src/v04/ui/notices/NoticeBoardRoom';
import { claimBriefing, comingUp, noticesSummary, tipOfTheDay } from '../src/v04/ui/notices/notices';
import * as leaf from '../src/v04/ui/notices/summary';
import { EVERYTHING, hqGroups, PARENT, ROOM, ROOMS } from '../src/v04/ui/rooms';
import { BUILDINGS } from '../src/v04/ui/town/buildings';

const fixture = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const NOW = Date.parse('2026-12-26T12:00:00Z');
const noop = () => {};

/** 0.5h with its first unclaimed Briefing job finished (its base moved back by the target). */
function oneReady(): { c: CompanyState; date: string; i: number } {
  const c = fixture('0.5h'), date = c.daily!.date;
  const i = c.daily!.claimed.findIndex(x => !x);
  const objectives = c.daily!.objectives.map((o, k) => (k === i ? { ...o, base: counterFor(c, o) - o.target } : o));
  return { c: { ...c, daily: { ...c.daily!, objectives } }, date, i };
}

describe('the Notice Board room', () => {
  it('is a room under the Town, with one short line, a Town place, HQ rows and A to Z entries that lead to it', () => {
    expect(ROOMS).toContain('notices');
    expect(ROOM.notices.name).toBe('Notice Board');
    expect(PARENT.notices).toBe('town');
    expect(BUILDINGS.find(b => b.id === 'noticeboard')).toMatchObject({ name: 'Notice Board', target: { room: 'notices' } });
    const rows = hqGroups(fixture('20h'), NOW, '2027-01-05').flatMap(g => g.rows);
    for (const id of ['briefing', 'board_meeting']) expect(rows.find(r => r.id === id)?.target, id).toEqual({ room: 'notices' });
    expect(EVERYTHING.some(e => e.name.startsWith('Notice Board') && e.target.room === 'notices')).toBe(true);
    // the in-tray's envelope rows open the page too (S5's desk keeps its claims)
    const tray = inTray(fixture('20h'), NOW, '2027-01-05').filter(t => t.kind === 'envelope');
    expect(tray.length).toBeGreaterThan(0);
    for (const t of tray) expect(t.go).toEqual({ room: 'notices' });
  });

  it('sums up what is waiting: Briefing x/3, envelopes, memos, and nothing pinned up before it opens', () => {
    const fresh = noticesSummary(fixture('fresh'), NOW, '2026-12-26');
    expect(fresh.briefing.open).toBe(false);
    expect(fresh.briefing.opens).toMatch(/^Opens after/);
    expect(fresh.line).toBe('Nothing pinned up today');
    const h20 = fixture('20h'), s20 = noticesSummary(h20, NOW, h20.daily!.date);
    expect(s20.line).toBe('Briefing 3/3 · 1 envelope');
    expect(s20.waiting).toBe(1);
    const { c, date } = oneReady();
    expect(noticesSummary(c, NOW, date).briefing.ready).toBe(1);
  });

  it('Claim files every finished Briefing job with the engine\'s own claim, and changes nothing when none is ready', () => {
    const { c, date, i } = oneReady();
    expect(objectiveDone(c, c.daily!.objectives[i]!)).toBe(true);
    const after = claimBriefing(c, date);
    expect(after.daily!.claimed[i]).toBe(true);
    expect(after.gems).toBeGreaterThan(c.gems);
    expect(noticesSummary(after, NOW, date).briefing.ready).toBe(0);
    const h1 = fixture('1h');
    expect(claimBriefing(h1, h1.daily!.date).daily!.claimed).toEqual(h1.daily!.claimed);
    const fresh = fixture('fresh');
    expect(claimBriefing(fresh, '2026-12-26')).toBe(fresh); // not open yet
  });

  it('lists unread unlock memos with Show me and File; says what opens next', () => {
    const base = baselineUnlocks(fixture('20h')); // an older save files its memos once, on its first load
    const c = { ...base, seen: (base.seen ?? []).filter(m => m !== announceMark('traps')) };
    expect(pendingAnnouncements(c)).toContain('traps');
    const html = renderToStaticMarkup(<NoticeBoardRoom company={c} act={noop} onShow={noop} onHandbook={noop} now={() => NOW} today={c.daily!.date} />);
    expect(html).toContain('data-memo="traps"');
    expect(html).toContain('aria-label="Show me Trap building"');
    expect(html).toContain('aria-label="File the Trap building memo"');
    const fresh = fixture('fresh');
    expect(comingUp(fresh)).not.toBeNull();
    expect(renderToStaticMarkup(<NoticeBoardRoom company={fresh} act={noop} now={() => NOW} today="2026-12-26" />)).toContain('data-nb-next');
  });

  it('renders every section in order on one page, with a locked chip, never a drawer, before a department opens', () => {
    const h8 = fixture('8h');
    const html = renderToStaticMarkup(<NoticeBoardRoom company={h8} act={noop} onHandbook={noop} now={() => NOW} today={h8.daily!.date} />);
    const at = (s: string) => html.indexOf(s);
    expect(at('data-room="notices"')).toBeGreaterThanOrEqual(0);
    expect(at('>Briefing<')).toBeLessThan(at('Board Meetings'));
    expect(at('Board Meetings')).toBeLessThan(at('Memos'));
    expect(at('Memos')).toBeLessThan(at('Today&#x27;s tip'));
    expect(html).not.toContain('role="dialog"');
    for (const id of ['briefing', 'board_meetings', 'memos', 'tip']) expect(html, id).toContain(`data-section="${id}"`); // S5's NavTarget section scroll
    const fresh = renderToStaticMarkup(<NoticeBoardRoom company={fixture('fresh')} act={noop} now={() => NOW} today="2026-12-26" />);
    expect(fresh).toContain('k-lockchip');
    expect(fresh).toContain('All caught up');
  });

  it('today\'s tip is an open Handbook question, the same all day', () => {
    const c = fixture('3h');
    const a = tipOfTheDay(c, '2026-12-27'), b = tipOfTheDay(c, '2026-12-27');
    expect(a).toEqual(b);
    expect(CHAPTERS.flatMap(ch => ch.rows)).toContainEqual(a);
    expect(pageLock(c, a!.page)).toBeNull();
    const days = new Set(['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30'].map(d => tipOfTheDay(c, d)!.page));
    expect(days.size).toBeGreaterThan(1); // it changes from day to day
  });

  it('the summary is a leaf the Town can import within the bundle budget (engine modules only, no help/)', () => {
    const src = readFileSync('src/v04/ui/notices/summary.ts', 'utf8');
    const from = [...src.matchAll(/from '([^']+)'/g)].map(m => m[1]!);
    expect(from.every(f => f.startsWith('../../engine/')), from.join(', ')).toBe(true);
    expect(leaf.noticesSummary).toBe(noticesSummary);
    expect(leaf.claimBriefing).toBe(claimBriefing);
  });
});
