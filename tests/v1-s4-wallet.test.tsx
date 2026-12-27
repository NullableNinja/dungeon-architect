// @vitest-environment jsdom
// v1.0 S4: the wallet sheet behind every HUD pill and "+": the five currencies (Gold, Souls, Red Tape, Partners, Gems),
// the doc 70 §3.4 partner chip, bones only while they are their own currency, and never a store.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { bonesFolded } from '../src/v04/ui/CurrencySheet';
import { WalletSheet } from '../src/v04/ui/WalletSheet'; // K1: the sheets are a chunk of their own

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; });
const open = (c: CompanyState) => reactAct(() => root.render(<WalletSheet company={c} kind="gold" onPick={() => {}} onClose={() => {}} onGo={() => {}} />));
const rows = () => [...document.querySelectorAll('[data-wallet-row]')].map(e => e.getAttribute('data-wallet-row'));
const cleared = (c: CompanyState, n: number): CompanyState => ({ ...c, dungeons: [...Array.from({ length: n }, (_, i) => ({ ...c.dungeons[0]!, n: i + 1, cleared: true })), newDungeon(c.seed, n + 1, 0)] });

describe('S4 wallet', () => {
  it('lists Gold, Souls, Red Tape, Partners and Gems in that order (bones last, only while unmerged)', () => {
    open({ ...newCompany('w'), gold: 1234, bones: 50 });
    expect(rows().slice(0, 5)).toEqual(['gold', 'souls', 'redTape', 'partners', 'gems']);
    expect(rows().includes('bones')).toBe(!bonesFolded());
    expect(document.body.textContent).not.toMatch(/\bstore\b|\bbuy gems\b/i);
  });
  it('the partner chip says "Investors: D5" before Dungeon 5, then the offer, then held shares with their bonus', () => {
    open(newCompany('w'));
    expect(document.querySelector('.k-partners')!.textContent).toBe('Investors: D5');
    reactAct(() => root.unmount()); root = createRoot(host);
    open(cleared(newCompany('w'), 6));
    expect(document.querySelector('.k-partners')!.textContent).toMatch(/^Partners 0 · offer \+\d/);
    reactAct(() => root.unmount()); root = createRoot(host);
    open({ ...cleared(newCompany('w'), 6), shares: 34 });
    expect(document.querySelector('.k-partners')!.textContent).toMatch(/^Partners 34 · \+\d+%$/);
  });
});
