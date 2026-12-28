// S5 (audit B47): the Divisions sheet is full-width rows: the art as a thumbnail, the name and status on their own surface
// beside it (never printed over the art), Switch or "Here", a blocked division's reason in words, and the active
// division's description under its row.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { startRaid } from '../src/v04/engine/raid';
import { divisionTabs, switchDivision } from '../src/v04/engine/divisions';
import { DivisionList } from '../src/v04/ui/Divisions';
import type { Act } from '../src/v04/ui/act';

const act: Act = () => {};
const rows = (html: string) => html.match(/<li class="dv-row v10-index-row"/g) ?? [];

describe('DivisionList', () => {
  it('one row per division; the name and status on the row surface; Here and Switch', () => {
    const c = { ...newCompany('dv-1'), buyouts: 1 };
    const html = renderToStaticMarkup(<DivisionList company={c} act={act} />);
    expect(rows(html)).toHaveLength(divisionTabs(c).length);
    expect(html).toMatch(/data-division="hq"[^>]*><b>Headquarters<\/b><small>/); // text on the row's own surface (no art under it)
    expect(html).toContain('aria-current="true">Here<'); // the active division
    expect(html).toContain('aria-label="Switch to'); // the others
  });
  it('the active division shows its description and rule; a blocked one says why', () => {
    const k = switchDivision({ ...newCompany('dv-2'), buyouts: 1 }, 'kitchen', 0);
    const html = renderToStaticMarkup(<DivisionList company={k} act={act} />);
    expect(html).toMatch(/data-division="kitchen" data-active="true"[\s\S]*?class="dv-about"/);
    const busy = startRaid({ ...newCompany('dv-3'), buyouts: 1 }, 1);
    const blocked = divisionTabs(busy).find(t => !t.active && t.block);
    if (blocked) {
      const h2 = renderToStaticMarkup(<DivisionList company={busy} act={act} />);
      expect(h2).toContain(`<small class="dv-why">${blocked.block}</small>`);
      expect(h2).toMatch(new RegExp(`aria-label="Switch to ${blocked.name}"[^>]*disabled|disabled[^>]*aria-label="Switch to ${blocked.name}"`));
    }
  });
});
