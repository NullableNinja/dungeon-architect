import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany } from '../src/v04/engine/company';
import { startRaid } from '../src/v04/engine/raid';
import { FloorPlan } from '../src/v04/ui/FloorPlan';
import { ManageDrawer } from '../src/v04/ui/ManageDrawer';
import { RaidView, introAutoCloseMs } from '../src/v04/ui/RaidView';
import { HiringBoard } from '../src/v04/ui/TavernScreen'; // v1.0 S3: monster hiring is the HiringBoard (the Mixer's Recruit; the Tavern is adventurers)

const act = () => {};
/** Playtest audit 20261222-claude-playtest-audit-001: UI fixes found by playing on phone viewports. */
describe('playtest audit fixes', () => {
  it('Auto-continue opens the Incident Report doors by itself; lower autopilot levels wait for the player', () => {
    expect(introAutoCloseMs('off', 1)).toBeNull();
    expect(introAutoCloseMs('roll', 4)).toBeNull();
    expect(introAutoCloseMs('path', 4)).toBeNull();
    expect(introAutoCloseMs('continue', 1)).toBeGreaterThan(0);
    expect(introAutoCloseMs('continue', 4)!).toBeLessThanOrEqual(introAutoCloseMs('continue', 1)!);
    expect(introAutoCloseMs('continue', 4)!).toBeGreaterThanOrEqual(1500);
  });
  it('the Incident Report says Auto-continue will open the doors (on a cleared dungeon: Tommy, auto only after a clear)', () => {
    const c0 = newCompany('pa-intro');
    const c = startRaid({ ...c0, dungeons: [{ ...c0.dungeons[0]!, cleared: true }] }, 1);
    const auto = renderToStaticMarkup(<RaidView company={c} act={act} speed={4} onSpeed={() => {}} autopilot="continue" onAutopilot={() => {}} />);
    expect(auto).toContain('Incident Report');
    expect(auto).toContain('Auto-continue opens the doors');
    const frontier = renderToStaticMarkup(<RaidView company={startRaid(c0, 1)} act={act} speed={4} onSpeed={() => {}} autopilot="continue" onAutopilot={() => {}} />);
    expect(frontier).not.toContain('Auto-continue opens the doors');
    expect(frontier).toContain('Auto-continue unlocks once you clear this dungeon');
    const manual = renderToStaticMarkup(<RaidView company={c} act={act} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />);
    expect(manual).not.toContain('Auto-continue opens the doors');
  });
  it('the home floor plan scrolls (lower rooms were unreachable) and boss rooms say how many are on duty', () => {
    const c = newCompany('pa-plan');
    const html = renderToStaticMarkup(<FloorPlan company={c} d={c.dungeons[0]!} follow={false} scrollTail={110} onTile={() => {}} onBossRoom={() => {}} />);
    expect(html).toContain('v61-scroll');
    expect(html).toContain('v61-scroll-spacer');
    expect(html).toContain(`Final boss · ${c.dungeons[0]!.bosses.final.length} on duty`);
    expect(html).not.toMatch(/Final boss · <\/small>/);
    const raid = renderToStaticMarkup(<FloorPlan company={c} d={c.dungeons[0]!} />);
    expect(raid).not.toContain('v61-scroll-spacer');
  });
  it('"Fill with best available" is disabled when nobody is free to fill the post', () => {
    const c = newCompany('pa-fill'); // the starting crew all guard the Dungeon Heart
    const html = renderToStaticMarkup(<ManageDrawer company={c} act={act} n={1} target={{ gate: 'mini' }} onClose={() => {}} />);
    // v1.0 W4 R-018: the disabled button says why (the Treasury's "Need 11 more gems" pattern).
    expect(html).toMatch(/<button type="button" class="v4-secondary" data-fill-best="true" disabled="">Fill with best available<small class="vg-why" data-why="true">Nobody idle\. [^<]+<\/small><\/button>/);
  });
  it('the Tavern hire buttons start enabled (the double-tap guard only rests the button just pressed)', () => {
    const html = renderToStaticMarkup(<HiringBoard company={newCompany('pa-hire')} act={act} />);
    expect(html).not.toContain('Hired ✓');
    expect(html.match(/class="v4-buy"(?! disabled)/g)?.length).toBeGreaterThan(0);
  });
});
describe('playtest audit: home during a raid', () => {
  it('explains why the floor plan is not tappable while this dungeon is being raided', async () => {
    const { HomeScreen } = await import('../src/v04/ui/HomeScreen');
    const c = startRaid(newCompany('pa-home'), 1);
    const html = renderToStaticMarkup(<HomeScreen company={c} act={act} />);
    expect(html).toContain('Raid on: manage rooms between rolls');
    expect(renderToStaticMarkup(<HomeScreen company={newCompany('pa-home2')} act={act} />)).toContain('Tap a room, trap or boss room');
  });
});
