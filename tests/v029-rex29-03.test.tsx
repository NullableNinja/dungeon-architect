// @vitest-environment jsdom
// REX29-02 and REX29-03 (docs/audits/2026-12-26-v029-final-qa.md): a tap train on a control that closes a pop-up or
// re-renders under the finger hit what came next: a triple tap on the Takeover's "File the report" landed on a goal, then
// on the Division tab (a division switch); a double tap on the loss fix's "Do it" bought the next fix too. The shield
// swallows pointer clicks at the same spot for a moment after such a tap. Keyboard and synthetic clicks (detail 0) pass.
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { beforeAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import type { RaidOutcome } from '../src/v04/engine/raid';
import { overlays } from '../src/v04/ui/shell/overlay';
import { resetTapShield } from '../src/v04/ui/shell/tapShield';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { lossPauseRead } from '../src/v04/ui/ux2/LossPause';
import type { Act } from '../src/v04/ui/act';
import { V2_ACTIVE } from './econGate';
import { prefetchStatement } from '../src/v04/ui/DungeonsScreen'; // the Quarterly Statement is a lazy chunk (bundle budget)
beforeAll(async () => { await prefetchStatement(); }); // loaded once, it renders synchronously as before

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const tap = (el: Element, x = 195, y = 702) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }));
let host: HTMLDivElement, root: Root;
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(1_800_000_000_000); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); overlays.reset(); resetTapShield(); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); vi.useRealTimers(); });

const lostOutcome = (dungeon: number): RaidOutcome => ({ dungeon, raidNo: 2, won: false, abandoned: false, partyName: 'A quartet of auditors', line: '', gold: 0, souls: 0, xp: 0, items: [], stolenGold: 0, stolenItem: null, cleared: false, newDungeon: null, bones: 0 } as unknown as RaidOutcome);
describe('REX29-03: a double tap on the loss fix buys the fix shown, once', () => {
  it.skipIf(V2_ACTIVE)('Statement and pause card: the second tap at the spot is swallowed; a tap after the moment buys the next fix', () => {
    const base = decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8'));
    const lost: CompanyState = { ...base, raid: null, lossStreak: 2, lastOutcome: lostOutcome(base.dungeons[base.dungeons.length - 1]!.n) };
    const read = lossPauseRead(lost, lost.lastOutcome!);
    expect(read.fix.kind).toBe('apply');
    const once = read.fix.kind === 'apply' ? read.fix.apply(lost) : lost;
    for (const [sel, mode] of [['button[data-loss-fix="apply"]', 'off'], ['[data-loss-fix="apply"] > button', 'continue']] as const) {
      let latest = lost;
      function Host() {
        const [c, setC] = useState(lost);
        latest = c;
        return <DungeonsScreen company={c} act={(fn => setC(x => fn(x))) as Act} speed={1} onSpeed={() => {}} autopilot={mode} />;
      }
      reactAct(() => root.render(<Host />));
      const q = () => host.querySelector<HTMLButtonElement>(sel)!;
      expect(q(), sel).toBeTruthy();
      reactAct(() => { tap(q()); });
      reactAct(() => { vi.advanceTimersByTime(120); });
      reactAct(() => { if (q()) tap(q()); });
      expect(latest.gold, `${sel}: one buy`).toBe(once.gold);
      reactAct(() => { vi.advanceTimersByTime(1000); });
      if (q()) { reactAct(() => { tap(q()); }); expect(latest.gold, `${sel}: a later tap buys the next`).toBeLessThan(once.gold); }
      reactAct(() => root.unmount()); root = createRoot(host); resetTapShield();
    }
  });
});
