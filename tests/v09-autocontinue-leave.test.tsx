import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { prefetchStatement } from '../src/v04/ui/DungeonsScreen'; // the Quarterly Statement is a lazy chunk (bundle budget)
beforeAll(async () => { await prefetchStatement(); }); // loaded once, it renders synchronously as before

// Tommy (v0.9): "auto continue auto continues even if I manually leave the dungeon". Leaving by hand pauses it.
const render = (abandoned: boolean, seed: string) => {
  const c = finishRaid(startRaid(newCompany(seed), 1), false, abandoned);
  expect(c.lastOutcome?.abandoned).toBe(abandoned);
  return renderToStaticMarkup(<DungeonsScreen company={c} act={() => {}} speed={1} onSpeed={() => {}} autopilot="continue" />);
};

describe('v0.9 Auto-continue after Leave', () => {
  it('a raid the player left does not count down to the next raid, and says why', () => {
    const html = render(true, 'leave-a');
    expect(html).not.toContain('next raid in');
    expect(html).toContain('data-auto-paused="left"');
  });
  it('a raid that ended on its own still counts down under Auto-continue', () => {
    const html = render(false, 'leave-b');
    // Q1-005 (lead rule): with an affordable fix diagnosed, Auto-continue first holds on the fix; otherwise it counts down
    expect(html.includes('next raid in 4') || html.includes('data-auto-paused="fix"')).toBe(true);
    expect(html).not.toContain('data-auto-paused="left"');
  });
});
