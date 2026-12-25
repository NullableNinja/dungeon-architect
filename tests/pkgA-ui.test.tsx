// @vitest-environment jsdom
// Package A UI: the star row and bar on the statement, the Dungeons strip (rank track and Projects chip), the review
// letter's pick-1-of-3, the Special Projects hub and the Takeover HUD, the art table, and the 12 px / 44 px floors.
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dismissOutcome, finishRaid, startRaid } from '../src/v04/engine/raid';
import { decodeSave } from '../src/v04/engine/save';
import { partiesToClear } from '../src/v04/engine/data05';
import { reviewsTaken, syncPerks, type StarBook } from '../src/v04/engine/stars';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { HomeScreen } from '../src/v04/ui/HomeScreen';
import { ReviewCeremony } from '../src/v04/ui/results/Stars';
import { PKG_A_ART, artUrl, type PkgAArt } from '../src/v04/ui/results/artSlots';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const noop = () => {};
const save = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const fullBook = (n: number): StarBook => ({ d: { [String(n)]: { p: Object.fromEntries(Array.from({ length: partiesToClear(n) }, (_, i) => [String(i + 1), ['repelled', 'clean']])) } } });
function mount(node: React.ReactNode) {
  const host = document.createElement('div'); document.body.append(host);
  const root = createRoot(host);
  reactAct(() => { root.render(node); });
  return { host, done: () => { reactAct(() => root.unmount()); host.remove(); } };
}

describe('the statement shows the stars', () => {
  it('three stars (earned or missed) with their details, and the star bar with the next review', () => {
    const c = finishRaid(startRaid(newCompany('ui-stars'), 1), true);
    const html = renderToStaticMarkup(<DungeonsScreen company={c} act={noop} speed={1} onSpeed={noop} />);
    expect(html.match(/data-star="(repelled|clean|par|damage)"/g)?.length).toBe(3);
    expect(html).toContain('data-star="repelled"');
    expect(html).toContain('data-star-total');
    expect(html.replace(/<!-- -->/g, '')).toContain('Reviews start at Dungeon 4'); // D1: stars count, reviews from D4
    expect(html).toContain('data-case-files');
  });
  it('a loss shows Damage report in the third slot, never Under par', () => {
    const c = finishRaid(startRaid(newCompany('ui-loss'), 1), false);
    const html = renderToStaticMarkup(<DungeonsScreen company={c} act={noop} speed={1} onSpeed={noop} />);
    expect(html).toContain('data-star="damage"');
    expect(html).not.toContain('data-star="par"');
  });
});

describe('the Dungeons strip', () => {
  it('the rank track sits under the Dungeons header (Headquarters only)', { timeout: 30_000 }, () => {
    const c = save('8h');
    const m = mount(<HomeScreen company={{ ...c, lastOutcome: null }} act={noop} />);
    expect(document.querySelector('[data-rank-track]')).toBeTruthy();
    m.done();
    const div = save('state-division');
    const m2 = mount(<HomeScreen company={{ ...div, lastOutcome: null }} act={noop} />);
    expect(document.querySelector('[data-rank-track]')).toBeNull();
    m2.done();
  });
});

describe('the performance review', () => {
  it('offers three perks; Accept stays disabled until one is chosen; accepting takes the review', { timeout: 30_000 }, () => {
    const base = save('8h');
    const n = base.dungeons.find(d => d.cleared && d.n >= 4)!.n;
    let now: CompanyState = syncPerks({ ...base, raid: null, lastOutcome: null, stars: fullBook(n) });
    const act = (fn: (x: CompanyState) => CompanyState) => { now = fn(now); };
    const m = mount(<ReviewCeremony company={now} act={act} n={n} onClose={noop} />);
    const dialog = document.querySelector('[aria-label="Performance review"]')!;
    expect(dialog).toBeTruthy();
    expect(dialog.querySelectorAll('[role="radio"]').length).toBe(3);
    const accept = dialog.querySelector<HTMLButtonElement>('[data-accept-review]')!;
    expect(accept.disabled).toBe(true);
    reactAct(() => { dialog.querySelector<HTMLButtonElement>('[data-perk="pay"]')!.click(); });
    expect(dialog.querySelector('[data-accept-review]')!.hasAttribute('disabled')).toBe(false);
    reactAct(() => { dialog.querySelector<HTMLButtonElement>('[data-accept-review]')!.click(); });
    expect(reviewsTaken(now, n)).toBe(1);
    expect(now.stars!.d[String(n)]!.reviews).toEqual(['pay']);
    m.done();
  });
});

describe('art and size floors', () => {
  it('every Package A art slot resolves to a shipped stand-in or is drawn in CSS (star chest)', () => {
    for (const slot of Object.keys(PKG_A_ART) as PkgAArt[]) {
      if (slot.startsWith('starChest')) continue; // the star chest's stand-in is the tier chest (and a CSS box)
      expect(artUrl(slot), slot).toBeTruthy();
    }
  });
  it('no font size under 12 px (0.75rem) in the Package A CSS (targets are measured in the browser: results.e2e)', () => {
    for (const f of ['results', 'stars']) {
      const css = readFileSync(`src/v04/ui/results/${f}.css`, 'utf8') as string;
      for (const m of css.matchAll(/(?:font-size:\s*|font:\s*\d+\s+)([\d.]+)rem/g)) expect(Number(m[1]), `${f}.css ${m[0]}`).toBeGreaterThanOrEqual(0.75);
    }
  });
});
