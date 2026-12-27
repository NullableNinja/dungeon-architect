// @vitest-environment jsdom
// S2 × K1, one red primary per screen (the lead's ruling, 2026-12-27): GO owns the red. The statement's Next raid
// repeats GO's Defend / Resume raid, so it goes secondary then; for any other GO task it stays red and marks itself
// (data-page-primary) so GO turns neutral.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { DungeonsScreen, prefetchStatement } from '../src/v04/ui/DungeonsScreen';
import { publishGoTask } from '../src/v04/ui/shell/GoBar';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeAll(async () => { await prefetchStatement(); });
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); publishGoTask(null); });

const next = async () => {
  const won = finishRaid(startRaid(newCompany('s2-one-primary'), 1), true);
  await reactAct(async () => { root.render(<DungeonsScreen company={won} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" />); });
  for (let i = 0; i < 40 && !host.querySelector('.pa-next'); i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 50)); });
  return () => host.querySelector<HTMLButtonElement>('button.pa-next')!;
};

describe('the statement’s Next raid and GO', () => {
  it('goes secondary, unmarked, while GO shows Defend or Resume raid', async () => {
    publishGoTask({ id: 'defend', text: 'Defend · Risky' });
    const b = await next();
    expect(b()).toBeTruthy();
    expect(b().className).toContain('v4-secondary');
    expect(b().className).not.toContain('v4-primary');
    expect(b().hasAttribute('data-page-primary')).toBe(false);
    reactAct(() => publishGoTask({ id: 'resume-raid', text: 'Resume raid · D1' }));
    expect(b().className).toContain('v4-secondary');
  });
  it('stays red and marks itself when GO names a different action (GO turns neutral)', async () => {
    publishGoTask({ id: 'equip', text: 'Equip 3 upgrades' });
    const b = await next();
    expect(b().className).toContain('v4-primary');
    expect(b().hasAttribute('data-page-primary')).toBe(true);
    reactAct(() => publishGoTask({ id: 'defend', text: 'Defend' }));
    expect(b().className).toContain('v4-secondary');
    expect(b().hasAttribute('data-page-primary')).toBe(false);
  });
});
