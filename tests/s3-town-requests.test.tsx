// @vitest-environment jsdom
// v1.0 S3 × S7: the Town's places open their own thing (the navigation case study, Phase 1). Careers opens Crew on
// career-ready only, HR on the merger review, the Temp Agency place its sheet. Each request is one-shot (a later
// visit opens normally), and holds in StrictMode, which runs useState initialisers twice in development.
import { act as reactAct, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { CrewScreen } from '../src/v04/ui/CrewScreen';
import { TempAgency } from '../src/v04/ui/TempAgency';
import { overlays } from '../src/v04/ui/shell/overlay';
import { requestCrew, requestTempAgency, takeCrewRequest } from '../src/v04/ui/town/requests';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const c8 = decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8'))! as CompanyState;
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); });
const mount = (ui: React.ReactNode) => reactAct(() => root.render(<StrictMode>{ui}</StrictMode>));
const dialog = (name: string) => [...document.querySelectorAll('[role="dialog"]')].find(d => d.getAttribute('aria-label') === name) ?? null;
const filterChip = () => document.querySelector('[data-crew-filter]')!.textContent ?? '';

describe('S3 × S7: Town open requests', () => {
  it('Careers opens Crew on career-ready only, once', () => {
    requestCrew('careers');
    mount(<CrewScreen company={c8} act={() => {}} />);
    expect(filterChip()).toMatch(/Career ready \d+/);
    reactAct(() => root.unmount()); root = createRoot(host);
    mount(<CrewScreen company={c8} act={() => {}} />);
    expect(filterChip()).toMatch(/All \d+/); // one-shot
  });
  it('HR opens the Monster Mixer with its Mergers section open (inline, no drawer)', () => {
    requestCrew('merge');
    mount(<CrewScreen company={{ ...c8, gold: 1e9 }} act={() => {}} />);
    expect(document.querySelector('[data-inline-panel="Auto-merge"] [data-merge-ledger]')).toBeTruthy();
    expect(dialog('Auto-merge')).toBeNull();
  });
  it("a hiring action ('recruit') lands on the Mixer's Recruit section, and is taken once", () => {
    const seen: string[] = [];
    const orig = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (this: Element) { seen.push(this.id); } as typeof orig;
    const raf = globalThis.requestAnimationFrame;
    globalThis.requestAnimationFrame = ((f: FrameRequestCallback) => { f(0); return 1; }) as typeof raf;
    try {
      requestCrew('recruit');
      mount(<CrewScreen company={c8} act={() => {}} />);
      expect(seen).toContain('mx-recruit');
      expect(takeCrewRequest('recruit')).toBe(false); // one-shot
    } finally { Element.prototype.scrollIntoView = orig; globalThis.requestAnimationFrame = raf; }
  });
  it('the Temp Agency place opens its sheet, once', () => {
    const n = c8.dungeons.find(d => d.n === 5) ? 5 : c8.dungeons[0]!.n; // the 8 h save: Dungeon 5 has empty desks
    requestTempAgency();
    mount(<TempAgency company={c8} act={() => {}} n={n} />);
    expect(dialog('Temp Agency')).toBeTruthy();
    reactAct(() => root.unmount()); root = createRoot(host);
    mount(<TempAgency company={c8} act={() => {}} n={n} />);
    expect(dialog('Temp Agency')).toBeNull();
  });
});
