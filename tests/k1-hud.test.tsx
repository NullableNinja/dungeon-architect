// @vitest-environment jsdom
// K1: the live HUD on the kit's RankRing and WalletPill keeps its contract (classes the e2e and coin flight use, names,
// the "+" disc per doc 43 decisions-008, and a tap opening the wallet).
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { Hud } from '../src/v04/ui/shell/Hud';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { document.body.innerHTML = ''; });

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
