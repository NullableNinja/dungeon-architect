import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { albumPage, fileCard, specialCards } from '../src/v04/engine/album';
import { ensureDaily } from '../src/v04/engine/daily';
import { bump } from '../src/v04/engine/lifetime';
import { CaseFilesBinder, CaseFilesButton } from '../src/v04/ui/CaseFiles';
import { DailyBriefingCard, DailyBriefingPanel, objectiveText } from '../src/v04/ui/DailyBriefing';
import { StrategyBoard, StrategyBoardButton } from '../src/v04/ui/StrategyBoard';
import type { Act } from '../src/v04/ui/act';

const act: Act = () => {};
const EMOJI = /\p{Extended_Pictographic}/u;
const clean = (html: string) => { expect(EMOJI.test(html.replace(/✕/g, ''))).toBe(false); return html; };

describe('Case Files binder', () => {
  it('renders class pages, silhouettes for missing cards, copies, page progress and Shred', () => {
    let c = newCompany('ui-album');
    const knights = albumPage('knight').cards;
    c = fileCard(fileCard(c, knights[0]!, 7), knights[1]!);
    const html = clean(renderToStaticMarkup(<CaseFilesBinder company={c} act={act} initialPage="knight" />));
    expect(html).toContain('data-page="knight"');
    expect(html).toContain('role="tablist"');
    expect((html.match(/class="v7-card[" ]/g) ?? []).length).toBe(knights.length); // v0.9: framed cards add v9-framed
    expect((html.match(/data-owned="false"/g) ?? []).length).toBe(knights.length - 2);
    expect(html).toContain('×7');
    expect(html).toContain(`2/${knights.length} filed`);
    expect(html).toContain('Special Cases');
    expect(html).toContain('Shred duplicates');
    expect(html).toContain('+1');
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Claim<\/button>/);
  });
  it('shows a Claim button on a completed page and names Special Cases once solved', () => {
    let c = albumPage('mage').cards.reduce((x, card) => fileCard(x, card), newCompany('ui-full'));
    const first = specialCards()[0]!;
    c = fileCard(c, first.id);
    const page = renderToStaticMarkup(<CaseFilesBinder company={c} act={act} initialPage="mage" />);
    expect(page).toMatch(/<button type="button" class="v7-btn">Claim<\/button>/);
    const special = clean(renderToStaticMarkup(<CaseFilesBinder company={c} act={act} initialPage="special" />));
    expect(special).toContain(first.name);
    expect(special).toContain('Unsolved case');
    const button = renderToStaticMarkup(<CaseFilesButton company={c} act={act} />);
    expect(button).toContain('Case Files');
    expect(button).toContain('1 reward');
  });
});

describe('Daily Shift Briefing', () => {
  const today = '2026-12-22';
  it('renders a preview of today before it is stored, and the stored briefing after', () => {
    const c = newCompany('ui-daily');
    const preview = clean(renderToStaticMarkup(<DailyBriefingPanel company={c} act={act} today={today} />));
    const stored = ensureDaily(c, today);
    for (const o of stored.daily!.objectives) expect(preview).toContain(objectiveText(o));
    expect((preview.match(/class="v7-objective"/g) ?? []).length).toBe(3);
    expect(preview).toContain('free Supply Crate');
    expect(preview).toContain('Streak: 0 days');
  });
  it('enables Claim on a finished objective and counts it on the clipboard card', () => {
    let c = ensureDaily(newCompany('ui-daily'), today);
    const o = c.daily!.objectives.find(x => x.kind !== 'down' && x.kind !== 'down_class')!;
    const key = ({ win: 'raidsWon', upgrade: 'upgrades', hire: 'hires', merge: 'merges', chest: 'chestsOpened', collect: 'collects', traps: 'trapHits' } as const)[o.kind as 'win'];
    c = bump(c, key, o.target);
    const html = renderToStaticMarkup(<DailyBriefingPanel company={c} act={act} today={today} />);
    expect(html).toContain('data-state="ready"');
    expect(html).toContain(`${o.target}/${o.target}`);
    const card = clean(renderToStaticMarkup(<DailyBriefingCard company={c} act={act} today={today} />));
    expect(card).toContain('Today’s Briefing · 0/3');
    expect(card).toContain('1 to claim');
  });
  it('words every objective kind plainly', () => {
    const kinds = ['down', 'down_class', 'win', 'upgrade', 'hire', 'merge', 'chest', 'collect', 'traps'] as const;
    for (const kind of kinds) expect(objectiveText({ id: 'x', kind, target: 2, base: 0, classId: 'knight' }).length).toBeGreaterThan(5);
    expect(objectiveText({ id: 'x', kind: 'down_class', target: 3, base: 0, classId: 'knight' })).toBe('Down 3 Knight heroes');
  });
});

describe('Strategy Board', () => {
  // Package C step 3 (docs/proposals/pkg-C §9): the four lanes became the columns of one 4 × 10 grid; every node is a
  // tile (its text is the tile's name), the next node in each branch is marked, and the dock recommends one to Approve.
  it('renders four lanes of ten nodes with owned, next and locked states', () => {
    const c: CompanyState = { ...newCompany('ui-talents'), souls: 100, talents: { operations: 2, hr: 0, finance: 10, rnd: 0 } };
    const html = clean(renderToStaticMarkup(<StrategyBoard company={c} act={act} />));
    expect((html.match(/class="em-col" data-lane=/g) ?? []).length).toBe(4);
    expect((html.match(/class="em-node" data-node=/g) ?? []).length).toBe(40);
    expect((html.match(/data-state="owned"/g) ?? []).length).toBe(12);
    expect((html.match(/data-state="next"/g) ?? []).length).toBe(3);
    expect(html).toContain('Operations');
    expect(html).toContain('Human Resources');
    expect(html).toContain('thieves never take items');
    expect(html).toContain('Approve');
    const button = renderToStaticMarkup(<StrategyBoardButton company={c} act={act} />);
    expect(button).toContain('12/40 nodes approved');
  });
});
