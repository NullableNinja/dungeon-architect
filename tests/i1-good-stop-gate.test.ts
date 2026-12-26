// I1 integration (lead's go-ahead): E6's good_stop gate on the "good place to stop" cue (ui/ux2/StopCue.tsx).
import { describe, expect, it, vi } from 'vitest';
import * as progress from '../src/v04/engine/intro/progress';
import { resetStopCues, stopReason } from '../src/v04/ui/ux2/StopCue';
import type { CompanyState } from '../src/v04/engine/company';
import type { RaidOutcome } from '../src/v04/engine/raid';

const c = { seed: 1, dungeons: [] } as unknown as CompanyState;
const win = { won: true, abandoned: false, cleared: false, dungeon: 1 } as unknown as RaidOutcome;

describe('good_stop (E6): the stop cue is absent while the walkthrough holds it', () => {
  it('offers the 20-minute cue when the walkthrough allows it', () => {
    resetStopCues();
    const spy = vi.spyOn(progress, 'introAllows').mockReturnValue(true);
    expect(stopReason(c, win, 0, 21 * 60_000, 'k1')).toMatch(/minutes on the clock/);
    spy.mockRestore();
  });
  it('returns null while introAllows(c, "good_stop") is false', () => {
    resetStopCues();
    const spy = vi.spyOn(progress, 'introAllows').mockImplementation((_c, f) => f !== 'good_stop');
    expect(stopReason(c, win, 0, 21 * 60_000, 'k2')).toBeNull();
    spy.mockRestore();
  });
});
