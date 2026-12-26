import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { CrewScreen } from '../src/v04/ui/CrewScreen';
import { GearScreen } from '../src/v04/ui/GearScreen';
import { buildCopy } from '../src/v04/ui/RaidView';
import { grantItem } from '../src/v04/engine/actions';
import { CONTENT } from '../src/v04/engine/content';

const act = () => {};
describe('v0.6.1 screens', () => {
  it('Crew shows filters with counts and explains nothing is hidden by default', () => {
    // Package B prototype 02 / v1.0 S3: the filter chip shows "All N"; the header counts staff, on duty and idle; cards label Power.
    const html = renderToStaticMarkup(<CrewScreen company={newCompany('u')} act={act} />);
    expect(html).toMatch(/All \d+/);
    expect(html).toMatch(/<b>\d+<\/b> on duty/);
    expect(html).toMatch(/<b>\d+<\/b> idle/);
    expect(html).toContain('Power');
  });
  it('Gear inventory offers the clear-out sale with a count and price', () => {
    let c: CompanyState = newCompany('g');
    const id = CONTENT.gear[0]!.id;
    c = grantItem(grantItem(c, id, 'common', 1), id, 'common', 1);
    const html = renderToStaticMarkup(<GearScreen company={c} act={act} initialTab="inventory" />);
    expect(html).toContain('Clear-out sale');
    expect(html).toMatch(/Sell \d+/);
  });
  it('build offers say what, where and why in words, not tile numbers', () => {
    const c = newCompany('b');
    const d = c.dungeons[0]!;
    const room = d.tiles.findIndex(t => t.kind === 'minion_room');
    const copy = buildCopy(c, 1, { kind: 'upgrade', tile: room }, 0);
    expect(copy.title).toMatch(/Expand The Copy Room: Lv 1 → 2/); // v0.8 WP-10: rooms have human names
    expect(copy.where).toMatch(/ahead of the party|behind the party|where the party stands/);
    expect(copy.title + copy.where + copy.detail).not.toMatch(/tile \d+\)/);
    const corridor = d.tiles.findIndex(t => t.kind === 'corridor');
    if (corridor >= 0) expect(buildCopy(c, 1, { kind: 'add_trap', tile: corridor, trap: 'spikes' }, 0).title).toMatch(/^New trap: /);
  });
});

import { noteOutcome, AUTO_LOSS_LIMIT } from '../src/v04/ui/DungeonsScreen';
it('auto-continue counts losses in a row once per outcome and resets on a win', () => {
  const seen = new Set<string>();
  noteOutcome(true, 'w0', seen);
  expect(noteOutcome(false, 'a', seen)).toBe(1);
  expect(noteOutcome(false, 'a', seen)).toBe(1); // re-render of the same outcome doesn't count twice
  expect(noteOutcome(false, 'b', seen)).toBe(2);
  expect(noteOutcome(false, 'c', seen)).toBe(3);
  expect(AUTO_LOSS_LIMIT).toBe(2); // v1.0 UX pass 2 (docs/43 Readiness #2): Auto-continue pauses after the 2nd loss in a row
  expect(noteOutcome(true, 'd', seen)).toBe(0);
});

import { TempAgency } from '../src/v04/ui/TempAgency';
it('Temp Agency chip shows empty desks on a fresh company', () => {
  const html = renderToStaticMarkup(<TempAgency company={newCompany('temps')} act={() => {}} n={1} />);
  expect(html).toMatch(/Temp Agency/);
  expect(html).toMatch(/empty desk/);
});

import { buildLabel } from '../src/v04/ui/buildInfo';
it('Settings build stamp shows the version, the build commit and the date', () => {
  expect(buildLabel()).toMatch(/^v\d+\.\d+\.\d+ · build [0-9a-z]+/);
});
