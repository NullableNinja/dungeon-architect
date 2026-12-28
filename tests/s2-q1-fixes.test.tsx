// @vitest-environment jsdom
// S2 / R2: Q1's first playtest (docs/qa/v1/00_BASELINE.md on claude/v1-q1) and the lead's rule: a diagnosed fix is the
// red primary and Next raid steps back (Q1-001, Q1-005); the Now step agrees with Relocate when a new dungeon is empty
// (Q1-006). Presentation only.
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { newDungeon } from '../src/v04/engine/dungeon';
import { DungeonsScreen, prefetchStatement } from '../src/v04/ui/DungeonsScreen';
beforeAll(async () => { await prefetchStatement(); }); // the Quarterly Statement is a lazy chunk (bundle budget); loaded once, it renders synchronously
import { uxNextSteps, uxNextTask } from '../src/v04/ui/ux2/nowSteps';
import { overlays } from '../src/v04/ui/shell/overlay';
import { resetTapShield } from '../src/v04/ui/shell/tapShield';
import type { Act } from '../src/v04/ui/act';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); resetTapShield(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); });

describe('Q1-001: after a loss the fix is the primary, Next raid the secondary', () => {
  it('one fix per statement; once taken, Next raid is the primary again', () => {
    const lost = finishRaid(startRaid(newCompany('q1-001'), 1), false);
    let latest = lost;
    function Host() { const [c, setC] = useState(lost); latest = c; return <DungeonsScreen company={c} act={(fn => setC(x => fn(x))) as Act} speed={1} onSpeed={() => {}} autopilot="off" />; }
    reactAct(() => root.render(<Host />));
    const fix = host.querySelector<HTMLButtonElement>('.pa-dock .pa-fix-primary')!;
    expect(fix.className).toContain('v4-primary');
    expect(fix.textContent).toMatch(/^Do it: /);
    expect(host.querySelector('.pa-dock .pa-next')!.className).toContain('v4-secondary');
    expect(host.querySelectorAll('.pa-dock .v4-primary')).toHaveLength(1); // one red primary
    reactAct(() => { fix.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 })); });
    expect(latest).not.toBe(lost);
    expect(host.querySelector('.pa-dock .pa-fix-primary')).toBeNull();
    expect(host.querySelector('.pa-dock .pa-next')!.className).toContain('v4-primary');
  });
});

describe('K1 Phase 3.3 (one ranking): the dock takes H1’s first loss or Risky task after a loss', () => {
  it('the Do-it button names uxNextTask’s first loss/risky task that applies in one tap', () => {
    const lost = finishRaid(startRaid(newCompany('q1-001'), 1), false);
    const pick = uxNextTask(lost, Date.now(), '2026-12-26', 3).find(t => (t.tier === 'loss' || t.tier === 'risky') && 'apply' in t.go && !!t.apply);
    reactAct(() => root.render(<DungeonsScreen company={lost} act={(() => {}) as unknown as Act} speed={1} onSpeed={() => {}} autopilot="off" />));
    const fix = host.querySelector<HTMLButtonElement>('.pa-dock .pa-fix-primary');
    if (pick) expect(fix!.textContent).toContain(`Do it: ${pick.title}`);
    else expect(fix === null || /^Do it: /.test(fix.textContent ?? '')).toBe(true);
  });
});

describe('Q1-006: when a new dungeon is empty, Now says Relocate', () => {
  // H1 h1-045 (the lead, from Tommy's Basement clear) overrules Q1-006: a cleared dungeon keeps its crew under its
  // supervisor, so Now never suggests relocating it; the empty dungeon is staffed by a hire (relocation stays manual).
  it('a new, empty dungeon: Now never suggests relocating the cleared crew', () => {
    const c0 = newCompany('q1-006', 0);
    const c: CompanyState = { ...c0, dungeons: [{ ...c0.dungeons[0]!, cleared: true }, newDungeon(c0.seed, 2, 0)] };
    const steps = uxNextSteps(c, 0, '2026-12-26', 3);
    expect(steps.some(s => s.id.startsWith('relocate:')), steps.map(s => s.id).join(', ')).toBe(false);
  });
});
