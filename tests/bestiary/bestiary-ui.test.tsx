// @vitest-environment jsdom
// E4 (docs/75 §9): the Bestiary room renders home, a wing's pages, an entry file and the ceremony, and claims.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decodeSave } from '../../src/v04/engine/save';
import type { CompanyState } from '../../src/v04/engine/company';
import { withBestiary, claimableBestiaryPages } from '../../src/v04/engine/bestiary/bestiary';
import { setFeature } from '../../src/v04/engine/features';
import { Bestiary } from '../../src/v04/ui/bestiary/Bestiary';
import { BestiaryButton } from '../../src/v04/ui/bestiary/BestiaryButton';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const golden = (name: string): CompanyState => withBestiary(decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8')), true);
let host: HTMLDivElement, root: Root, company: CompanyState;
const act = (fn: (c: CompanyState) => CompanyState) => { company = fn(company); render(); };
const render = () => reactAct(() => root.render(<Bestiary company={company} act={act} />));
const click = (el: Element | null | undefined) => reactAct(() => { (el as HTMLElement).click(); });
const button = (text: RegExp) => [...host.querySelectorAll('button')].find(b => text.test(b.textContent ?? ''));
beforeEach(() => { host = document.createElement('div'); document.body.append(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; setFeature('bestiary', null); });

describe('Bestiary room', () => {
  it('20h home: five wings, six pages ready, Claim all +85 gems pays in one tap; the ceremony then closes (audit P-05)', () => {
    company = golden('20h');
    render();
    expect(host.querySelectorAll('.b-grid .b-card')).toHaveLength(5);
    expect(host.querySelector('.b-foot')!.textContent).toContain('6 pages ready');
    const all = button(/Claim all/)!;
    expect(all.textContent).toContain('+85 gems');
    const gems = company.gems;
    click(all);
    const cer = document.querySelector('.bd-ceremony')!;
    expect(cer).not.toBeNull();
    expect(cer.querySelector('[aria-label="85 gems"]')).not.toBeNull();
    // one tap: the room's Claim all paid; the ceremony shows the stamp and a way out, never a second Claim
    expect(company.gems).toBe(gems + 85);
    expect(claimableBestiaryPages(company)).toEqual([]);
    expect([...cer.querySelectorAll('button')].some(b => /^Claim/.test(b.textContent ?? ''))).toBe(false);
    expect(cer.querySelector('[role="status"]')!.textContent).toBe('Claimed');
    click([...cer.querySelectorAll('button')].find(b => b.textContent === 'Continue'));
    expect(document.querySelector('.bd-ceremony')).toBeNull();
    expect(company.gems).toBe(gems + 85); // paid once
  });
  it('the ceremony closes on a tap anywhere once paid (audit P-05: no stranding)', () => {
    company = golden('20h');
    render();
    click(button(/Claim all/));
    const cer = document.querySelector('.bd-ceremony')!;
    click(cer.querySelector('.bd-cer-title'));
    expect(document.querySelector('.bd-ceremony')).toBeNull();
  });
  it('a wing shows its pages as tabs and its entries as tiles; a tile opens the file at its layer', () => {
    company = golden('20h');
    render();
    click(host.querySelector('[aria-label^="Crew Files"]'));
    expect(host.querySelectorAll('[role="tab"]')).toHaveLength(5);
    click([...host.querySelectorAll('[role="tab"]')].find(t => t.textContent?.startsWith('Mezz.')));
    const tiles = host.querySelectorAll('.b-grid [data-entry^="monster:"]');
    expect(tiles).toHaveLength(8);
    click(host.querySelector('[data-entry="monster:kobold_trap_technician"]'));
    const file = document.querySelector('.bd-file[data-entry="monster:kobold_trap_technician"]')!;
    expect(file.getAttribute('data-layer')).toBe('4');
    expect(file.textContent).toContain('Kobold Trap Technician');
  });
  it('a silhouette says what opens it', () => {
    company = golden('1h');
    render();
    click(host.querySelector('[aria-label^="Crew Files"]'));
    const sil = host.querySelector('.b-grid [data-layer="1"]')!;
    expect(sil.textContent).toMatch(/Hire one at the Monster Mixer|Sign a Hiring Contract/);
  });
  it('the Visitors wing: a class poster with HR complaints at layer 3', () => {
    company = golden('20h');
    render();
    click(host.querySelector('[aria-label^="Visitors"]'));
    click([...host.querySelectorAll('[role="tab"]')].find(t => t.textContent?.startsWith('Knights')));
    click(host.querySelector('[data-entry="class:knight"]'));
    const file = document.querySelector('.bd-file[data-entry="heroClass:knight"], .bd-file[data-entry="class:knight"]')!;
    expect(file.textContent).toContain('HR complaints');
    expect(file.textContent).toContain('Wanted for');
  });
  it('the entry button hides while the switch is off', () => {
    company = golden('20h');
    reactAct(() => root.render(<BestiaryButton company={company} act={act} />));
    expect(host.querySelector('[data-spot="bestiary"]')).toBeNull();
    setFeature('bestiary', true);
    reactAct(() => root.render(<BestiaryButton company={{ ...company }} act={act} />));
    expect(host.querySelector('[data-spot="bestiary"]')!.textContent).toContain('6');
  });
});

describe('Case Files in the Visitors wing', () => {
  it('the shredder and the Nemesis file live in the Visitors wing', () => {
    company = golden('20h');
    render();
    click(host.querySelector('[aria-label^="Visitors"]'));
    const shred = host.querySelector('[data-shred]')!;
    expect(shred.textContent).toContain('Duplicate mugshots');
    const before = company.gems, gems = Math.floor(Number(shred.getAttribute('data-shred')) / 5);
    if (gems > 0) { click(shred.querySelector('button')); expect(company.gems).toBe(before + gems); }
  });
});

describe('BestiaryRoom (the preview hub mount)', () => {
  it('renders with Back, and a single page claim opens E4b\'s ceremony', async () => {
    const { BestiaryRoom } = await import('../../src/v04/ui/bestiary/Bestiary');
    company = golden('1h');
    let back = 0;
    // this test's own act re-renders the room it mounted (the shared helper renders <Bestiary>)
    const roomAct = (fn: (c: CompanyState) => CompanyState) => { company = fn(company); mount(); };
    const mount = () => reactAct(() => root.render(<BestiaryRoom company={company} act={roomAct} onBack={() => { back += 1; }} />));
    mount();
    click(button(/Back/));
    expect(back).toBe(1);
    const gems = company.gems;
    click(button(/^Claim all/));
    expect(company.gems).toBe(gems + 10); // one tap (audit P-05)
    expect(document.querySelector('.bd-ceremony [role="status"]')!.textContent).toBe('Claimed');
  });
});

describe('deep links and the Case Files retirement', () => {
  it('entry opens a file at once', () => {
    company = golden('20h');
    reactAct(() => root.render(<Bestiary company={company} act={act} entry="lord:basement" />));
    expect(document.querySelector('.bd-file[data-entry="lord:basement"]')).not.toBeNull();
  });
  it('Case Files\' button opens the Visitors wing while the Bestiary is on, and is the old binder while off', async () => {
    const { CaseFilesButton } = await import('../../src/v04/ui/CaseFiles');
    company = golden('20h');
    reactAct(() => root.render(<CaseFilesButton company={company} act={act} />));
    expect(host.querySelector('[data-spot="case-files"]')).not.toBeNull();
    setFeature('bestiary', true);
    reactAct(() => root.render(<CaseFilesButton company={{ ...company }} act={act} defaultOpen />));
    expect(host.querySelector('[data-spot="case-files"]')).toBeNull();
    expect(host.querySelector('[data-spot="bestiary"]')!.textContent).toContain('Visitors wing');
  });
});
