// @vitest-environment jsdom
// K1: the live HUD on the kit's RankRing and WalletPill keeps its contract (classes the e2e and coin flight use, names,
// the "+" disc per doc 43 decisions-008, and a tap opening the wallet).
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { setFeature } from '../src/v04/engine/features'; // v1.0 E9
import { newCompany } from '../src/v04/engine/company';
import { Hud } from '../src/v04/ui/shell/Hud';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { document.body.innerHTML = ''; });
// v1.0 E9 (lead, 2026-12-26): this file guards the switch-off rule (bones as their own currency), so it runs with the
// currency merge off even when a run forces it on (Q2's ship config); the merged wording has its own tests.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });


it('HUD: rank ring, two wallet pills with "+", a tap opens the wallet, the rank opens Company', () => {
  const onCoin = vi.fn(), onRank = vi.fn();
  const host = document.createElement('div'); document.body.appendChild(host);
  const company = newCompany('k1-hud');
  rAct(() => createRoot(host).render(<Hud company={company} coins={['gold', 'souls']} onRank={onRank} onCoin={onCoin} menu={<span />} />));
  const hud = host.querySelector('header.ds-hud.v4-hud')!;
  const rank = hud.querySelector('button.ds-rank')!;
  expect(rank.getAttribute('aria-label')).toMatch(/^Career: .*rank 1.*Open Company$/);
  expect(rank.querySelector('.ds-ring')).toBeTruthy();
  expect(rank.querySelector('.ds-rank-n')!.textContent).toBe('1');
  const pills = [...hud.querySelectorAll('.v4-wallet button.ds-coin')];
  expect(pills.map(p => p.getAttribute('data-currency'))).toEqual(['gold', 'souls']);
  expect(pills.every(p => p.querySelector('.ds-coin-stub .ds-coin-plus'))).toBe(true);
  expect(pills[0]!.getAttribute('aria-haspopup')).toBe('dialog');
  expect(pills[0]!.getAttribute('aria-label')).toMatch(/^Gold /);
  rAct(() => { (pills[1] as HTMLElement).click(); });
  expect(onCoin).toHaveBeenCalledWith('souls');
  rAct(() => { (rank as HTMLElement).click(); });
  expect(onRank).toHaveBeenCalledOnce();
});

it('hudText (doc 70 §3.6.1, N1–N2): full digits under 10,000, then 3 significant figures and doc 70 names', async () => {
  const { hudText } = await import('../src/v04/ui/shell/Hud');
  expect([0, 999, 9_999, 47_168, 123_456, 1_234_567, 1.5e15].map(hudText)).toEqual(['0', '999', '9,999', '47.2K', '123K', '1.23M', '1.5Qa']);
});

it('coinsFor (Q1-009): gold always; souls everywhere except the Treasury (gems) and the Forge (bones)', async () => {
  const { coinsFor } = await import('../src/v04/ui/shell/Hud');
  expect(coinsFor('town')).toEqual(['gold', 'souls']);
  expect(coinsFor('hire')).toEqual(['gold', 'souls']);
  expect(coinsFor('gear', 'inventory')).toEqual(['gold', 'souls']);
  expect(coinsFor('gear', 'forge')).toEqual(['gold', 'bones']);
  expect(coinsFor('gear', 'treasury')).toEqual(['gold', 'gems']);
});

it('the HUD gold pill never shows a raw "47,168"', () => {
  const host = document.createElement('div'); document.body.appendChild(host);
  const company = { ...newCompany('k1-hud-n'), gold: 47_168 };
  rAct(() => createRoot(host).render(<Hud company={company} coins={['gold', 'souls']} onRank={() => {}} onCoin={() => {}} menu={<span />} />));
  const gold = host.querySelector('[data-currency="gold"]')!;
  expect(gold.querySelector('.ds-sr')!.textContent).toBe('47.2K');
  expect(gold.getAttribute('aria-label')).toBe('Gold 47.2K');
});

it('useWallet + WalletPills (for the raid HUD): a pill opens the sheet; without onGo the rows are text', async () => {
  const { useWallet, WalletPills } = await import('../src/v04/ui/shell/Hud');
  const company = newCompany('k1-wallet');
  function RaidHud() {
    const wallet = useWallet(company);
    return <><WalletPills company={company} coins={['gold', 'souls']} onOpen={wallet.open} />{wallet.sheet}</>;
  }
  const host = document.createElement('div'); document.body.appendChild(host);
  rAct(() => createRoot(host).render(<RaidHud />));
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  rAct(() => { (host.querySelector('[data-currency="souls"]') as HTMLElement).click(); });
  // K1 (bundle budget): the sheet is a chunk of its own, loaded on the first tap.
  await vi.waitFor(async () => { await rAct(async () => { await new Promise(r => setTimeout(r, 10)); }); expect(document.querySelector('[role="dialog"]')).not.toBeNull(); }, { timeout: 5000 });
  const sheet = document.querySelector('[role="dialog"]')!;
  expect(sheet.getAttribute('aria-label')).toBe('Wallet');
  expect(sheet.querySelector('[data-wallet-row="souls"]')!.getAttribute('aria-pressed')).toBe('true');
  expect(sheet.querySelectorAll('button.v8-wallet-link')).toHaveLength(0);
  expect(sheet.querySelectorAll('.v8-wallet-link.is-static').length).toBeGreaterThan(0);
});

// K1 (lead, 2026-12-27): the old tab bar (MainBar) and its Defend docks are gone with the `goBar` switch; GO carries the fix.
it('the Tavern never shows a Gems pill (lead, Q1-009): souls, which is what contracts cost with the Store on', async () => {
  const { coinsFor } = await import('../src/v04/ui/shell/Hud');
  const { setFeature } = await import('../src/v04/engine/features');
  const { contractTerms } = await import('../src/v04/engine/store/gemRules');
  const c = newCompany('k1-tavern');
  try {
    setFeature('store', true);
    expect(contractTerms(c, 'legendary').currency).toBe('souls');
    expect(coinsFor('hire')).toEqual(['gold', 'souls']);
    setFeature('store', false);
    expect(coinsFor('hire')).toEqual(['gold', 'souls']); // one rule: gems only inside the Treasury
  } finally { setFeature('store', null); }
});

it('coinsFor with the currency merge on (E9, S4): the Forge shows souls, never Bones 0', async () => {
  const { coinsFor } = await import('../src/v04/ui/shell/Hud');
  const { setFeature } = await import('../src/v04/engine/features');
  try {
    setFeature('currencyMerge', true);
    expect(coinsFor('gear', 'forge')).toEqual(['gold', 'souls']);
    expect(coinsFor('gear', 'treasury')).toEqual(['gold', 'gems']);
    setFeature('currencyMerge', false);
    expect(coinsFor('gear', 'forge')).toEqual(['gold', 'bones']);
  } finally { setFeature('currencyMerge', null); }
});

