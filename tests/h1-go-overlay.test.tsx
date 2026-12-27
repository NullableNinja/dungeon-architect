// @vitest-environment jsdom
// H1 (20261227-claude-h1-038, the lead's extension of B2; Q3 on the 40 h save at 360×740): with the Performance review
// takeover open, GO's "Defend" started a raid behind it (two aria-modal dialogs at once). While anything holds the
// overlay queue's modal lane at popup tier or above, GO's task is that surface's own primary action, and GO never
// starts a raid or acts behind it.
import { act as reactAct, useState } from 'react';
import { createRoot } from 'react-dom/client';
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { decodeSave } from '../src/v04/engine/save';
import { partiesToClear } from '../src/v04/engine/data05';
import { reviewsTaken, syncPerks, type StarBook } from '../src/v04/engine/stars';
import type { CompanyState } from '../src/v04/engine/company';
import { ReviewCeremony } from '../src/v04/ui/results/Stars';
import { Popup } from '../src/v04/ui/shell/Popup';
import { overlays } from '../src/v04/ui/shell/overlay';
import { GoBar, runGoTask, useGoTask } from '../src/v04/ui/shell/GoBar';
import { defendState } from '../src/v04/ui/defend';
import { setMotionChoice } from '../src/v04/ui/system/feel';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const NOW = Date.UTC(2026, 11, 27, 12), TODAY = '2026-12-27';
const save = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'))!;
const fullBook = (n: number): StarBook => ({ d: { [String(n)]: { p: Object.fromEntries(Array.from({ length: partiesToClear(n) }, (_, i) => [String(i + 1), ['repelled', 'clean']])) } } });

/** The app's GO wiring in miniature: the bar, its task from `useGoTask`, and `runGoTask` with spied handlers. */
function Harness({ company, onDefend, children }: { company: CompanyState; onDefend: () => void; children: React.ReactNode }) {
  const pick = useGoTask(company, defendState(company), NOW, TODAY, {})!;
  return <>
    {children}
    <GoBar inline task={pick.task} canBack onBack={() => {}} onTown={() => {}} atTown={false}
      onGo={() => runGoTask(company, pick.task, pick.step, { act: () => {}, go: () => {}, onDefend })} />
  </>;
}
let host: HTMLDivElement | null = null, root: ReturnType<typeof createRoot> | null = null;
function mount(node: React.ReactNode) {
  host = document.createElement('div'); document.body.append(host);
  root = createRoot(host);
  reactAct(() => { root!.render(node); });
}
afterEach(() => { reactAct(() => root?.unmount()); host?.remove(); document.body.innerHTML = ''; overlays.reset(); });
const go = () => document.querySelector<HTMLButtonElement>('[data-go]')!;
const goText = () => go().querySelector('small')!.textContent;

describe('GO never acts behind a popup or takeover (B2 extension)', () => {
  it('40 h, the Performance review takeover open: GO is the review\'s own primary, never Defend', { timeout: 30_000 }, async () => {
    const base = save('v022-40h');
    const n = base.dungeons.find(d => d.cleared && d.n >= 4)!.n;
    let now: CompanyState = syncPerks({ ...base, raid: null, lastOutcome: null, stars: fullBook(n) });
    const onDefend = vi.fn();
    setMotionChoice('reduced');
    function App() {
      const [c, setC] = useState(now);
      const act = (fn: (x: CompanyState) => CompanyState) => { now = fn(now); setC(now); };
      const [open, setOpen] = useState(true);
      return <Harness company={c} onDefend={onDefend}>{open && <ReviewCeremony company={c} act={act} n={n} onClose={() => setOpen(false)} />}</Harness>;
    }
    mount(<App />);
    expect(document.querySelector('[aria-label="Performance review"]')).toBeTruthy();
    // Nothing picked yet: GO mirrors the disabled primary, and a tap does nothing.
    expect(go().dataset.go).toBe('overlay-primary');
    expect(goText()).toBe('Choose a perk');
    expect(go().getAttribute('aria-disabled')).toBe('true');
    reactAct(() => { go().click(); });
    expect(onDefend).not.toHaveBeenCalled();
    expect(reviewsTaken(now, n)).toBe(0);
    // A perk picked: GO reads the primary's new label and runs it.
    // The observer reads the surface on a microtask (as in the browser), so the test lets it run.
    await reactAct(async () => { document.querySelector<HTMLButtonElement>('[data-perk="pay"]')!.click(); await Promise.resolve(); });
    expect(goText()).toBe('Accept · open the crate');
    expect(go().getAttribute('aria-disabled')).toBeNull();
    reactAct(() => { go().click(); });
    expect(reviewsTaken(now, n)).toBe(1);
    expect(onDefend).not.toHaveBeenCalled();
  });
  it('a game popup (a memo-like "Got it"): GO is its primary; once it closes, GO is back to the company\'s task', async () => {
    const c = save('20h');
    const onDefend = vi.fn();
    function App() {
      const [open, setOpen] = useState(true);
      return <Harness company={c} onDefend={onDefend}>
        {/* As the unlock memo: its "Got it" is styled secondary (GO is the one red primary), first in the action stack. */}
        <Popup id="t-memo" open={open} title="New department opened" actions={<button type="button" className="ds-btn ds-btn--secondary" onClick={() => setOpen(false)}>Got it</button>} />
      </Harness>;
    }
    mount(<App />);
    expect(go().dataset.go).toBe('overlay-primary');
    expect(goText()).toBe('Got it');
    await reactAct(async () => { go().click(); await Promise.resolve(); });
    expect(document.querySelector('.ds-popup')).toBeNull();
    expect(go().dataset.go).not.toBe('overlay-primary');
    expect(onDefend).not.toHaveBeenCalled();
  });
  it('a popup with no primary button still holds GO: disabled, named for the surface, never Defend', () => {
    const c = save('20h');
    const onDefend = vi.fn();
    mount(<Harness company={c} onDefend={onDefend}><Popup id="t-bare" open title="Hold on" /></Harness>);
    expect(go().dataset.go).toBe('overlay-primary');
    expect(go().getAttribute('aria-disabled')).toBe('true');
    expect(goText()).toBe('Hold on');
    reactAct(() => { go().click(); });
    expect(onDefend).not.toHaveBeenCalled();
  });
});
