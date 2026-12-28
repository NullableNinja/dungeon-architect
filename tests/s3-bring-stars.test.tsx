// @vitest-environment jsdom
// S3 (the lead, 2026-12-28; behind `flatHires`, with H1's h1-050): "Bring your stars" after a clear, and the refill it
// registers. The button calls H1's bringStars and names who moves (starsToBring); with flatHires the desks the stars left
// fill with free commons (refillStarDesks through H1's registerStarRefill; main.tsx registers it). E6's walkthrough targets `[data-bring-stars]`.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { playRaid } from '../src/v04/engine/simulate';
import { dismissOutcome } from '../src/v04/engine/raid';
import { getStronger } from '../src/v04/engine/advice';
import { setFeature } from '../src/v04/engine/features';
import { stationedIn } from '../src/v04/engine/dungeon';
import { bringStars, registerStarRefill, starsToBring } from '../src/v04/engine/staffing';
import { emptyDesksIn, refillStarDesks } from '../src/v04/engine/refill';
import { BringStarsButton, starsLine } from '../src/v04/ui/crew/BringStars';
import type { Act } from '../src/v04/ui/act';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const NOW = Date.UTC(2026, 11, 28, 12);
let root: Root | null = null;
afterEach(() => {
  if (root) reactAct(() => root!.unmount());
  root = null; document.body.innerHTML = '';
  setFeature('flatHires', null); registerStarRefill(null);
});

/** A new company played to its Dungeon 1 clear (as tests/h1-post-clear.test.ts builds it). */
function d1Clear(seed = 's3-stars'): CompanyState {
  setFeature('intro', false);
  try {
    let c = newPlayerCompany(seed);
    for (let k = 0; k < 40 && !c.dungeons[0]!.cleared; k++) { const r = playRaid(c, 1); c = dismissOutcome(r.company); if (!r.won) { const t = getStronger(c, 1)[0]; if (t && t.kind !== 'replay') c = t.apply(c); } }
    return c;
  } finally { setFeature('intro', null); }
}
let c: CompanyState;
beforeAll(() => { c = d1Clear(); });
const noop: Act = () => {};

describe('the flatHires refill after Bring your stars', () => {
  it('the D1-clear save: Dungeon 2 open and empty, stars to bring', () => {
    expect(c.dungeons[0]!.cleared).toBe(true);
    expect(stationedIn(c.dungeons[1]!)).toHaveLength(0);
    setFeature('flatHires', true);
    expect(starsToBring(c, 2).length).toBeGreaterThan(0);
  });
  it('registered with flatHires on: every desk the stars left is filled with free commons, at no gold', () => {
    setFeature('flatHires', true);
    registerStarRefill(refillStarDesks); // H1 h1-052: the refill comes through the hook (main.tsx registers it)
    const after = bringStars(c, 2, NOW);
    expect(stationedIn(after.dungeons[1]!).length).toBeGreaterThan(0);
    expect(emptyDesksIn(after, 1)).toBe(0);
    expect(after.gold).toBeGreaterThanOrEqual(c.gold);
    const hired = after.monsters.filter(m => !c.monsters.some(x => x.uid === m.uid));
    expect(hired.length).toBeGreaterThan(0);
    const posted = [...stationedIn(after.dungeons[0]!), ...stationedIn(after.dungeons[1]!)];
    expect(hired.every(m => posted.includes(m.uid))).toBe(true); // the Basement first, then Dungeon 2's leftover desks
  });
  it('with flatHires off, Bring your stars and the refill change nothing', () => {
    setFeature('flatHires', false);
    expect(bringStars(c, 2, NOW)).toBe(c);
    expect(refillStarDesks(c, [1])).toBe(c);
  });
});

describe('the Bring your stars button', () => {
  it('renders on the dungeon just opened, tagged data-bring-stars, naming who moves', () => {
    setFeature('flatHires', true);
    const html = renderToStaticMarkup(<BringStarsButton company={c} act={noop} n={2} />);
    expect(html).toContain('data-bring-stars="2"');
    expect(html).toContain('Bring your stars · Free');
    expect(html).toContain(starsLine(c, starsToBring(c, 2)));
  });
  it('renders nothing with the switch off, on the cleared dungeon, or once anyone is posted there', () => {
    setFeature('flatHires', false);
    expect(renderToStaticMarkup(<BringStarsButton company={c} act={noop} n={2} />)).toBe('');
    setFeature('flatHires', true);
    expect(renderToStaticMarkup(<BringStarsButton company={c} act={noop} n={1} />)).toBe('');
    const after = bringStars(c, 2, NOW);
    expect(renderToStaticMarkup(<BringStarsButton company={after} act={noop} n={2} />)).toBe('');
  });
  it('one tap brings the stars (H1\'s bringStars) and reports the line', () => {
    setFeature('flatHires', true);
    registerStarRefill(refillStarDesks); // H1 h1-052: the refill comes through the hook (main.tsx registers it)
    let state = c, line = '';
    const act: Act = fn => { state = fn(state); };
    const el = document.createElement('div'); document.body.appendChild(el);
    root = createRoot(el);
    reactAct(() => root!.render(<BringStarsButton company={c} act={act} n={2} onDone={l => { line = l; }} />));
    reactAct(() => (el.querySelector('[data-bring-stars]') as HTMLButtonElement).click());
    expect(stationedIn(state.dungeons[1]!).length).toBeGreaterThan(0);
    expect(renderToStaticMarkup(<BringStarsButton company={state} act={act} n={2} />)).toBe('');
    expect(emptyDesksIn(state, 1)).toBe(0);
    expect(line).toMatch(/ moved to .+\.$/);
  });
  it('starsLine: two names, then a count', () => {
    const two = c.monsters.slice(0, 2).map(m => m.uid);
    expect(starsLine(c, two)).toContain(' and ');
    if (c.monsters.length > 3) expect(starsLine(c, c.monsters.slice(0, 4).map(m => m.uid))).toMatch(/ and 2 more$/);
  });
});

describe('Bring your stars with H1\'s freeCommonPower floor (the lead: a star must beat a free common)', () => {
  it('every star brought beats the floor; the refill then hires the stronger of the board\'s best and the best common type', async () => {
    const { freeCommonPower, monsterPower } = await import('../src/v04/engine/staffing');
    setFeature('flatHires', true);
    registerStarRefill(refillStarDesks);
    const p = freeCommonPower(c);
    expect(p).toBeGreaterThan(0);
    const after = bringStars(c, 2, NOW);
    const brought = stationedIn(after.dungeons[1]!).filter(uid => c.monsters.some(m => m.uid === uid));
    for (const uid of brought) expect(monsterPower(c, c.monsters.find(m => m.uid === uid)!)).toBeGreaterThan(p);
    // The refill's hires are never weaker than the board's best free recruit was (it takes the stronger option each time).
    const hired = after.monsters.filter(m => !c.monsters.some(x => x.uid === m.uid));
    expect(hired.length).toBeGreaterThan(0);
    expect(Math.min(...hired.map(m => monsterPower(after, m)))).toBeGreaterThanOrEqual(p);
  });
});
