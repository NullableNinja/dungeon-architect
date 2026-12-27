// @vitest-environment jsdom
// K1, one red primary per screen (the lead's ruling with S2, 2026-12-27): GO publishes the task it shows; a page button
// that repeats it goes secondary, and one for a different action stays primary and marks itself so GO turns neutral.
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { currentGoTask, GO_RAID_IDS, publishGoTask, usePagePrimary } from '../src/v04/ui/shell/GoBar';
// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { publishGoTask(null); document.body.innerHTML = ''; });

function Probe() {
  const p = usePagePrimary(GO_RAID_IDS);
  return <button type="button" className={p.primary ? 'is-primary' : 'is-secondary'} {...p.mark}>Next raid</button>;
}
const mount = () => { const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host); reactAct(() => root.render(<Probe />)); return host; };

describe('usePagePrimary', () => {
  it('a page button that repeats GO’s task goes secondary and carries no mark', () => {
    publishGoTask({ id: 'defend', text: 'Defend · Risky' });
    const b = mount().querySelector('button')!;
    expect(b.className).toBe('is-secondary');
    expect(b.hasAttribute('data-page-primary')).toBe(false);
  });
  it('a page button for a different action stays primary and marks itself (GO turns neutral)', () => {
    publishGoTask({ id: 'equip', text: 'Equip 19 upgrades' });
    const b = mount().querySelector('button')!;
    expect(b.className).toBe('is-primary');
    expect(b.hasAttribute('data-page-primary')).toBe(true);
  });
  it('follows GO as its task changes, and a disabled GO never demotes the page', () => {
    publishGoTask({ id: 'equip', text: 'Equip' });
    const host = mount();
    reactAct(() => publishGoTask({ id: 'resume-raid', text: 'Resume raid · D5' }));
    expect(host.querySelector('button')!.className).toBe('is-secondary');
    reactAct(() => publishGoTask({ id: 'defend', text: 'Defend', disabled: true }));
    expect(host.querySelector('button')!.className).toBe('is-primary');
  });
  it('publishing the same task again keeps the same snapshot (no re-render loop)', () => {
    publishGoTask({ id: 'defend', text: 'Defend' });
    const a = currentGoTask();
    publishGoTask({ id: 'defend', text: 'Defend' });
    expect(currentGoTask()).toBe(a);
  });
  it('the neutral GO style keys on the page mark', () => {
    const css = readFileSync('src/v04/ui/shell/v2-gobar.css', 'utf8') as string;
    expect(css).toMatch(/html:has\(\[data-page-primary\]\) \.k-gobar-go:not\(\[aria-disabled='true'\]\) \{/);
  });
});
