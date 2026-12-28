// S6, redesign C (audit A36; the lead, 2026-12-28): behind `redesignC`, the Handbook's Contents list only the questions
// open now, then one "N more open as you grow" line, and "Replay orientation" leads the page. With the switch off the
// Contents are unchanged (every question, locked ones dashed, the replay last).
import { afterEach, describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { HandbookDrawer } from '../src/v04/ui/help/HandbookDrawer';
import { CHAPTERS } from '../src/v04/ui/help/questions';
import { pageHidden, pageLock } from '../src/v04/ui/help/seen';

const fixture = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const noop = () => {};
const book = (name: string) => renderToStaticMarkup(<HandbookDrawer open onClose={noop} onReplayOrientation={noop} company={fixture(name)} />);
afterEach(() => setFeature('redesignC', null));

describe('the Handbook under redesign C (A36)', () => {
  const c = fixture('1h');
  const rows = CHAPTERS.flatMap(ch => ch.rows).filter(r => !pageHidden(c, r.page));
  const locked = rows.filter(r => pageLock(c, r.page));
  it('the early save has locked questions to hide (the case the audit saw)', () => {
    expect(locked.length).toBeGreaterThan(5);
  });
  it('on: no locked row, one line counting them, and the replay leads the page', () => {
    setFeature('redesignC', true);
    const html = book('1h');
    expect(html).not.toContain('data-locked="true"');
    expect(html).toContain(`data-book-waiting="${locked.length}"`);
    expect(html).toContain(`${locked.length} more open as you grow.`);
    const replay = html.indexOf('data-replay-orientation'), firstChapter = html.indexOf('data-chapter=');
    expect(replay).toBeGreaterThan(-1);
    expect(replay).toBeLessThan(firstChapter);
    expect(html.match(/Replay orientation/g)).toHaveLength(1);
    // every open question is still listed, and no chapter is left empty
    for (const r of rows.filter(x => !pageLock(c, x.page))) expect(html).toContain(`data-page="${r.page}"`);
    for (const ch of html.matchAll(/<section[^>]*data-chapter="([^"]+)"[^>]*>(.*?)<\/section>/g)) expect(ch[2], ch[1]).toContain('data-page=');
  });
  it('off: the Contents are as before (locked rows shown, the replay last, no count line)', () => {
    setFeature('redesignC', false);
    const html = book('1h');
    expect(html).toContain('data-locked="true"');
    expect(html).not.toContain('data-book-waiting');
    expect(html.indexOf('Replay orientation')).toBeGreaterThan(html.lastIndexOf('data-chapter='));
  });
  it('on, with everything open: no count line', () => {
    setFeature('redesignC', true);
    const late = fixture('v022-40h');
    const left = CHAPTERS.flatMap(ch => ch.rows).filter(r => !pageHidden(late, r.page) && pageLock(late, r.page)).length;
    const html = book('v022-40h');
    if (left === 0) expect(html).not.toContain('data-book-waiting');
    else expect(html).toContain(`${left} more open as you grow.`);
  });
});

it('on: an open page never leads its row with "Opens after …"', () => {
  setFeature('redesignC', true);
  for (const name of ['1h', '8h', 'v022-40h']) {
    const html = book(name);
    const open = [...html.matchAll(/<li data-page="([^"]+)"(?![^>]*data-locked)[^>]*>.*?<small>([^<]*)<\/small>/g)];
    expect(open.length, name).toBeGreaterThan(10);
    for (const m of open) expect(m[2], `${name} ${m[1]}`).not.toMatch(/^Opens after/);
  }
});
