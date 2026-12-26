// E3c · the season plugged into E3's core: the saved sub-slice survives a reload, a track claim pays Merit, the tick
// runs the season clock, and the Events hub has a Season tab.
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { claimWithHooks, newLiveEvents, runTickHooks, stepThreshold } from '../src/v04/engine/liveEvents';
import { dateKeyOf, getSeason, registerSeason, seasonStartDay, seasonTick, withSeason } from '../src/v04/engine/liveEvents/season';
import { hubTabs } from '../src/v04/ui/liveEvents/registry';
import '../src/v04/ui/liveEvents/season';

const S1 = seasonStartDay(1);
const clock = (day: number) => ({ day: dateKeyOf(day), hour: 12 });
const started = (): CompanyState => seasonTick({ ...newCompany('wiring'), liveEvents: { ...newLiveEvents(S1), instance: 'shred_week@0' } }, S1, 0);

describe('the season in E3\'s plug-in points', () => {
  registerSeason();
  it('liveEvents.season survives a save and load, repaired', () => {
    let c = started();
    c = withSeason(c, { ...getSeason(c)!, merit: 480, swapPoints: 7, claimed: [1, 2] });
    const back = decodeSave(encodeSave(c));
    expect(getSeason(back)).toEqual(getSeason(c));
    const hostile = { ...c, liveEvents: { ...c.liveEvents!, season: { ...getSeason(c)!, merit: 1e9, executive: true } } };
    expect(getSeason(decodeSave(encodeSave(hostile)))).toMatchObject({ merit: 3000, executive: false });
  });
  it('claiming weekly-track steps pays 40 Merit each through claimWithHooks', () => {
    const c0 = started();
    const c = { ...c0, liveEvents: { ...c0.liveEvents!, bp: stepThreshold(3) } };
    const one = claimWithHooks(c, false, clock(S1), 0);
    expect(getSeason(one)!.merit).toBe(40);
    const all = claimWithHooks(one, true, clock(S1), 0);
    expect(getSeason(all)!.merit).toBe(120);
  });
  it('the tick hook runs the season clock (the finale on the last Sunday)', () => {
    const c = runTickHooks(started(), S1 + 48, clock(S1 + 48), 0);
    expect(getSeason(c)!.finales).toEqual([1]);
    expect(getSeason(c)!.pendingFinale?.season).toBe(1);
  });
  it('the Events hub has a Season tab', () => {
    const tab = hubTabs(started()).find(t => t.id === 'season');
    expect(tab?.label).toBe('Season');
  });
});
