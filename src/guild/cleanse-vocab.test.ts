// H1 fh-h1-041 (the lead's ruling, S2 b035a6d62): the cleanse vocabulary. "An ally has a harmful status" (ally_status,
// any of production's burn, poison, bleed, shock, freeze, or Ink Blot) and each status by name; the Balanced preset
// cleanses any harmful status, so its cleanse now fires on what combat carries across a cut.
import { describe, expect, it } from 'vitest';
import { evaluate } from './engine/tactics';
import { PRESETS } from './engine/content';
import { CONDITIONS, TARGETS, TARGET_ID, fromRule, toRule } from './vocab';
import { firing, presetView } from './views';
import { SAMPLE } from './ui/stub';

const ctx = (statuses: string[]) => ({ self: 'c', energy: 100, cooldowns: {}, partyStatuses: [],
  allies: [{ id: 'c', hpPct: 90, statuses: [] }, { id: 'k', hpPct: 90, statuses }], enemies: [{ id: 'e', hpPct: 90, statuses: [] }] });

describe('the cleanse vocabulary', () => {
  it('ally_status means any harmful status; each status id means that one', () => {
    const any = [{ when: CONDITIONS.ally_status!, target: TARGETS.ally_status!, action: 'cleanse' as const }];
    for (const s of ['poison', 'burn', 'bleed', 'shock', 'freeze', 'ink_blot']) expect(evaluate(any, ctx([s])), s).toMatchObject({ action: 'cleanse', target: 'k' });
    expect(evaluate(any, ctx([])).action).not.toBe('cleanse');
    for (const s of ['poison', 'burn', 'bleed', 'shock', 'freeze']) {
      const one = [{ when: CONDITIONS[`ally_${s}`]!, target: TARGETS.ally_status!, action: 'cleanse' as const }];
      expect(evaluate(one, ctx([s])), s).toMatchObject({ action: 'cleanse', target: 'k' });
      expect(evaluate(one, ctx([s === 'poison' ? 'burn' : 'poison'])).action, s).not.toBe('cleanse');
    }
  });
  it('the ids round-trip; both status targets read back as ally_status', () => {
    for (const c of ['ally_status', 'ally_poison', 'ally_burn', 'ally_bleed', 'ally_shock', 'ally_freeze', 'ally_ink'])
      expect(fromRule(toRule({ id: 'x', condition: c, target: 'ally_status', action: 'cleanse', enabled: true })!, 'x').condition).toBe(c);
    expect(TARGET_ID.statusAlly).toBe('ally_status');
  });
  it('the Balanced preset cleanses any harmful status (S2\'s preset shape)', () => {
    const rule = PRESETS.balanced.rules.support.find(r => r.action === 'cleanse')!;
    expect(rule.when).toEqual({ t: 'allyHasStatus', status: 'any' });
    expect(presetView('balanced', 'support').find(r => r.action === 'cleanse')).toMatchObject({ condition: 'ally_status', target: 'ally_status' });
  });
  it('the preview reads the sample\'s ally statuses', () => {
    const rules = [{ id: 'a', condition: 'ally_poison', target: 'ally_status', action: 'cleanse', enabled: true }];
    expect(firing(rules, { ...SAMPLE, allyInk: false, allyDown: false, allyStatuses: ['poison'] }).index).toBe(0);
    expect(firing(rules, { ...SAMPLE, allyInk: false, allyDown: false, allyStatuses: ['burn'] }).index).toBe(-1);
  });
});
