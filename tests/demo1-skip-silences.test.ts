// The lead's ruling on DEMO-2 #5: "I've played before · Skip tour" silences every onboarding tip, W4's Spotlight included.
import { afterEach, describe, expect, it } from 'vitest';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { setFeature } from '../src/v04/engine/features';
import { introActive } from '../src/v04/engine/intro';
import { FIRST_HOME_MARK, firstHomeDue } from '../src/v04/ui/guide/Cues';
import { SKIP_SILENCES, skipTour } from '../src/v04/ui/intro/api';
import { hasSeen } from '../src/v04/ui/help/seen';

describe('DEMO-2 #5: skipping the tour silences the onboarding tips', () => {
  afterEach(() => setFeature('intro', null));
  it('after a skip, a fresh company shows no Spotlight tip on Dungeons', () => {
    setFeature('intro', true);
    const fresh = newPlayerCompany('skip-silences');
    expect(introActive(fresh)).toBe(true);
    // E6 08b71ab2 already starts walkthrough companies with spot:first-home seen; the skip keeps it silenced either way.
    const skipped = skipTour(fresh);
    expect(introActive(skipped)).toBe(false);
    expect(firstHomeDue(skipped)).toBe(false);
    for (const id of SKIP_SILENCES) expect(hasSeen(skipped, id)).toBe(true);
  });
  it('uses the tips\' own seen keys, and a company with no tour to skip is unchanged', () => {
    expect(SKIP_SILENCES).toContain(FIRST_HOME_MARK);
    setFeature('intro', false);
    const c = newPlayerCompany('no-tour');
    expect(skipTour(c)).toBe(c);
  });
});
