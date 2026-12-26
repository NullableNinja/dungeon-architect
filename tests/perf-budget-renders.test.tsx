// @vitest-environment jsdom
// Q3 budget (doc 78 §1.4; baseline docs/qa/v1/perf-a11y-baseline.md): React components rendered per raid step. v0.29's
// C10 (docs/47 §8b) cut the raid's re-render from ~180 to ~55 components a step by making the Board Stage a memo
// boundary and keeping the Diorama's overlay elements. This counts, with the same DevTools-style commit hook as
// tests/e2e/perf-v1-probe.mjs (RENDERS=1), how many components each commit re-renders while a raid is played step by
// step through the engine, and fails if a change makes a raid step re-render the board or the whole screen again.
// @ts-ignore -- Node built-in test fixtures; this project does not install @types/node
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** The hook must exist before react-dom loads (it registers its renderer at module init), so it is hoisted. */
const R = vi.hoisted(() => {
  type Fiber = { tag: number; flags: number; type: unknown; child: Fiber | null; sibling: Fiber | null };
  const state = { on: false, commits: [] as { rendered: number; total: number; names: string[] }[] };
  const nameOf = (t: unknown): string => {
    const x = t as { displayName?: string; name?: string; render?: { displayName?: string; name?: string }; type?: { displayName?: string; name?: string } } | null;
    return (x && (x.displayName || x.name || x.render?.displayName || x.render?.name || x.type?.displayName || x.type?.name)) || 'anon';
  };
  let seen = new WeakSet<Fiber>();
  (globalThis as Record<string, unknown>).__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber: true, renderers: new Map<number, unknown>(), isDisabled: false,
    inject(this: { renderers: Map<number, unknown> }, r: unknown) { const id = this.renderers.size + 1; this.renderers.set(id, r); return id; },
    onCommitFiberRoot(_id: number, root: { current: Fiber }) {
      const now = new WeakSet<Fiber>(); const stack = [root.current]; let total = 0, rendered = 0; const names: string[] = [];
      while (stack.length) {
        const f = stack.pop()!; now.add(f);
        // function, class, forwardRef, memo and simple memo components; rendered = re-created this commit with PerformedWork
        if (f.tag === 0 || f.tag === 1 || f.tag === 11 || f.tag === 14 || f.tag === 15) { total++; if (!seen.has(f) && (f.flags & 1) === 1) { rendered++; names.push(nameOf(f.type)); } }
        if (f.sibling) stack.push(f.sibling);
        if (f.child) stack.push(f.child);
      }
      seen = now;
      if (state.on) state.commits.push({ rendered, total, names });
    },
    onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {}, onScheduleFiberRoot() {},
  };
  return state;
});

import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../src/v04/engine/raid';
import { RaidView } from '../src/v04/ui/RaidView';
import { setBoardPref } from '../src/v04/ui/board/boardPref';
import { overlays } from '../src/v04/ui/shell/overlay';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
declare const process: { env: Record<string, string | undefined> };

/**
 * Budgets, from the v0.31.0 baseline (docs/qa/v1/perf-a11y-baseline.md §2) with headroom for the Redesign v2 chrome.
 * A raid step that re-renders the board again (C10's regression) costs well over 100.
 */
export const RENDER_BUDGET = { perRaidCommit: 70, perStepMedian: 160, perStepP90: 200, wholeScreenShare: 0.35 } as const;

const fixture = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
/** One engine step: what a player (or Auto-continue) does at each stage. Null once the raid is over. */
function step(c: CompanyState): CompanyState | null {
  const r = c.raid;
  if (!r) return null;
  switch (r.stage) {
    case 'roll': return rollDie(c);
    case 'fork': return choosePath(c, r.fork!.options[0]!);
    case 'pick': return pickOffer(c, r.offer![0]!);
    case 'build': return chooseBuild(c, 0);
    case 'memo': return chooseMemo(c, 0);
    case 'battle': return resolveRaidBattle(c);
    default: return null;
  }
}
const pct = (xs: number[], p: number) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]!; };

describe('budget: components rendered per raid step', () => {
  // A root per case, unmounted after it, so no raid timer from one case fires into the next (or after teardown).
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); overlays.reset(); setBoardPref('diorama'); });

  for (const save of ['raid-roll', '3h']) {
    it(`${save}: a raid commit re-renders at most ${RENDER_BUDGET.perRaidCommit} components (median), never the whole screen`, () => {
      overlays.reset(); setBoardPref('diorama'); localStorage.clear();
      let c = fixture(save);
      if (!c.raid) c = startRaid(c, c.dungeons.filter(d => d.cleared).at(-1)?.n ?? 1);
      const view = (x: CompanyState) => <RaidView company={x} act={() => {}} speed={4} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />;
      reactAct(() => root.render(view(c)));
      const perStep: number[] = [], perCommit: number[] = []; let screenTotal = 0;
      for (let i = 0; i < 40; i++) {
        const next = step(c);
        if (!next || !next.raid) break;
        c = next;
        R.commits.length = 0; R.on = true;
        reactAct(() => root.render(view(c)));
        R.on = false;
        const rendered = R.commits.reduce((a, x) => a + x.rendered, 0);
        screenTotal = Math.max(screenTotal, ...R.commits.map(x => x.total));
        perStep.push(rendered);
        // as perf-v1-probe.mjs's perRaidStep: each commit in which the raid screen itself re-rendered
        for (const x of R.commits) if (x.names.includes('RaidView')) perCommit.push(x.rendered);
        if (process.env.Q3_NAMES) { const h: Record<string, number> = {}; for (const x of R.commits) for (const n of x.names) h[n] = (h[n] ?? 0) + 1; console.info(c.raid!.stage, rendered, R.commits.length, JSON.stringify(Object.entries(h).sort((a, b) => b[1] - a[1]).slice(0, 14))); }
      }
      expect(perStep.length, 'raid steps played').toBeGreaterThanOrEqual(10);
      const median = pct(perStep, 0.5), p90 = pct(perStep, 0.9), commit = pct(perCommit, 0.5);
      console.info(`[perf-budget] ${save}: ${perStep.length} steps; per raid commit median ${commit} (${perCommit.length} commits); per step median ${median}, p90 ${p90}, max ${Math.max(...perStep)}; screen ${screenTotal} components`);
      expect(commit, 'components per raid-screen commit (median)').toBeLessThanOrEqual(RENDER_BUDGET.perRaidCommit);
      expect(median, 'components per engine step, all its commits (median)').toBeLessThanOrEqual(RENDER_BUDGET.perStepMedian);
      expect(p90, 'components per engine step (p90)').toBeLessThanOrEqual(RENDER_BUDGET.perStepP90);
      expect(commit / screenTotal, 'share of the raid screen one commit re-renders').toBeLessThanOrEqual(RENDER_BUDGET.wholeScreenShare);
    }, 60_000);
  }
});
