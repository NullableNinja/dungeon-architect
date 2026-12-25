// @vitest-environment jsdom
// 20261225-claude-fixes-003: the four Site Visit cues of sound pack 2 (src/v04/audio/paperSfx2.ts, doc 62 §2), played
// through sound.ts behind the Sound setting: d20_roll and d20_land on the day roll, walk_step on the walk (no closer
// than its own repeat gap), bullseye when the die shows the day (a secret room), field_report when the report is filed.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { pickAppearance } from '../src/v04/engine/appearances';
import { beginVisit, clockOut, deptAt, todayFixed, VISIT, type SiteVisitState } from '../src/v04/engine/siteVisit';
import { SFX2_MIN_GAP_MS } from '../src/v04/audio/paperSfx2';
import { onSfx, play, setSoundEnabled, type Sfx } from '../src/v04/ui/sound';
import { SiteVisitScreen } from '../src/v04/ui/siteVisit/SiteVisitScreen';
import type { Act } from '../src/v04/ui/act';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
const heard: [Sfx, number][] = [];
let off: () => void = () => {};
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); window.localStorage.clear(); heard.length = 0; off = onSfx(s => heard.push([s, Date.now()])); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); window.localStorage.clear(); off(); setSoundEnabled(true); });

function at(seed: string): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
  return { ...base, siteVisits: deptAt(base, 0)! };
}
function onDay(c: CompanyState, day: number, extra: Partial<SiteVisitState> = {}): CompanyState {
  const s = beginVisit(c, { card: 'card-mage', cls: 'mage', name: 'Agent Test', look: pickAppearance('mage', 'x') }, 0, { chapter: 1 });
  const v = s.siteVisit!;
  return { ...s, siteVisit: { ...v, day, stage: 'morning', kinds: Array.from({ length: day - 1 }, () => 'enemy' as const), hp: 99_999, ...extra } };
}
function screen(start: CompanyState, auto = true) {
  window.localStorage.setItem('dungeon-architect:site-visit:prefs', JSON.stringify({ auto, speed: 1 }));
  let c = start;
  const act: Act = (fn, sfx) => { c = fn(c); if (sfx) play(sfx); render(); }; // like V04App's act: the cue plays once the action applied
  const render = () => reactAct(() => root.render(<SiteVisitScreen company={c} act={act} onClose={() => {}} />));
  render();
  return { get: () => c };
}
const tick = (ms: number) => reactAct(() => { vi.advanceTimersByTime(ms); });
function advanceUntil(pred: () => boolean, maxMs = 30_000, step = 25): boolean { for (let t = 0; t < maxMs; t += step) { if (pred()) return true; tick(step); } return pred(); }
const cues = () => heard.map(([s]) => s);

describe('sound pack 2 in the Site Visit', () => {
  it('the morning walk steps (never closer than walk_step\u2019s gap), then the d20 rolls and lands', () => {
    vi.useFakeTimers();
    const day = 3;
    expect(todayFixed({}, day)).toBeNull();
    const h = screen(onDay(at('sfx-walk'), day));
    expect(advanceUntil(() => h.get().siteVisit?.stage !== 'morning' && cues().includes('d20_land'))).toBe(true);
    const steps = heard.filter(([s]) => s === 'walk_step').map(([, t]) => t);
    expect(steps.length).toBeGreaterThanOrEqual(2);
    for (let i = 1; i < steps.length; i++) expect(steps[i]! - steps[i - 1]!).toBeGreaterThanOrEqual(SFX2_MIN_GAP_MS.walk_step);
    const roll = cues().indexOf('d20_roll'), land = cues().indexOf('d20_land');
    expect(roll).toBeGreaterThan(cues().indexOf('walk_step'));
    expect(land).toBeGreaterThan(roll);
    expect(cues()).not.toContain('dice_shake'); // pack 2's d20 replaces the generic dice cue here
  });
  it('a Bullseye (the die shows the day) plays bullseye at the secret room\u2019s door', () => {
    vi.useFakeTimers();
    const day = 4;
    expect(day).toBeLessThanOrEqual(VISIT.bullseyeUntil);
    expect(todayFixed({}, day)).toBeNull();
    const start = onDay(at('sfx-bull'), day, { stage: 'roll', face: day });
    screen(start);
    expect(advanceUntil(() => cues().includes('bullseye'))).toBe(true);
  });
  it('filing the Field Report plays field_report', () => {
    vi.useFakeTimers();
    screen(clockOut(onDay(at('sfx-file'), 3)));
    expect(advanceUntil(() => !!document.querySelector('[data-file-report]'))).toBe(true);
    reactAct(() => { document.querySelector<HTMLButtonElement>('[data-file-report]')!.click(); });
    expect(cues()).toContain('field_report');
  });
  it('all four sit behind the Sound setting', () => {
    vi.useFakeTimers();
    setSoundEnabled(false);
    const h = screen(onDay(at('sfx-off'), 3));
    advanceUntil(() => h.get().siteVisit?.stage !== 'morning', 10_000);
    tick(3_000);
    expect(cues().filter(s => ['d20_roll', 'd20_land', 'walk_step', 'bullseye', 'field_report'].includes(s))).toEqual([]);
  });
});
