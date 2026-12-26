// v1.0 S4 (R4's AwayGoals): E6's walkthrough gate 'goals_strip'. In Dungeon 1 the walkthrough is the only guide
// voice, so the goals strip is absent (not greyed) while introAllows(company, 'goals_strip') is false.
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { GoalsStrip } from '../src/v04/ui/AwayGoals';

const TODAY = '2026-12-26';
afterEach(() => setFeature('intro', null));
const strip = (c: CompanyState) => renderToStaticMarkup(<GoalsStrip company={c} act={() => {}} onHome={() => {}} today={TODAY} now={0} />);
const walking = (c: CompanyState): CompanyState => ({ ...c, intro: { beat: 'b1' } as unknown as CompanyState['intro'] });

describe('S4: the goals strip waits for the walkthrough (E6 goals_strip)', () => {
  it('is absent during the walkthrough and back once it is off', () => {
    const c = { ...newCompany('s4-intro', 0), prefs: { autoEquip: true, showAllFeatures: true } };
    setFeature('intro', true);
    expect(strip(walking(c))).toBe('');
    setFeature('intro', false);
    expect(strip(walking(c))).toContain('aria-label="Goals"');
    setFeature('intro', null);
    expect(strip(c)).toContain('aria-label="Goals"'); // a company with no walkthrough slice is unaffected
  });
});
