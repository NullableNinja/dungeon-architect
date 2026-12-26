// @vitest-environment jsdom
/**
 * v1.0 W8 C10 (docs/46_PLATFORM.md §6, change 20261225-claude-v1-backlog-001): the full Handbook and the reward reveal
 * left the first-load chunk. Before their chunk loads a closed drawer renders nothing and an opened one appears as soon
 * as it arrives; once prefetched, both render in the same pass as the tap (nothing waits or flashes).
 */
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HandbookDrawer, HelpButton } from '../src/v04/ui/help/Help';
import { pageParts } from '../src/v04/ui/help/questions'; // v1.0 S6 (not the lazy chunk)
import { handbookPage } from '../src/v04/ui/help/handbook';
import { handbookLoaded, prefetchScreens, RewardRevealScreen } from '../src/v04/ui/lazyScreens';
import { RewardHost } from '../src/v04/ui/reward/RewardHost';
import { chestMoment } from '../src/v04/ui/reward/moments';
import { resetRewards, showReward } from '../src/v04/ui/reward/store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const settle = async (until: () => boolean) => {
  for (let i = 0; i < 200 && !until(); i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 10)); });
};

describe('lazy Handbook and reward reveal', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; resetRewards(); });

  it('a closed Handbook renders nothing before its chunk loads; an opened one shows up once it arrives', async () => {
    expect(handbookLoaded()).toBe(false);
    reactAct(() => root.render(<HandbookDrawer open={false} onClose={() => {}} />));
    expect(host.innerHTML).toBe('');
    reactAct(() => root.render(<HandbookDrawer open onClose={() => {}} initial="forks" />));
    await settle(() => document.body.textContent!.includes(handbookPage('forks').example));
    expect(document.body.textContent).toContain(handbookPage('forks').example);
  });

  it('after the idle prefetch, the "?" sheet and the reward reveal open in the same render as the tap', async () => {
    prefetchScreens(run => run());
    await settle(() => handbookLoaded());
    expect(handbookLoaded()).toBe(true);
    reactAct(() => root.render(<><HelpButton topic="traps" /><RewardHost /></>));
    const help = host.querySelector<HTMLButtonElement>('button.v6h-help')!;
    expect(help.getAttribute('aria-label')).toBe(`Help: ${handbookPage('traps').title}`);
    reactAct(() => help.click());
    for (const part of Object.values(pageParts(handbookPage('traps').body))) if (part) expect(document.body.textContent).toContain(part); // v1.0 S6: answer, two lines, example, the rest
    // The reveal's chunk was prefetched with them: a queued moment plays through the root host.
    expect(RewardRevealScreen).toBeTypeOf('function');
    await reactAct(async () => { showReward(chestMoment('Supply Crate', [])); await new Promise(r => setTimeout(r, 5)); });
    await settle(() => !!document.querySelector('[data-reward]'));
    expect(document.querySelector('[data-reward]')?.getAttribute('aria-label')).toBe('Supply Crate');
  });
});
