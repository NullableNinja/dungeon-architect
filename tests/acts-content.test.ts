import { describe, expect, it } from 'vitest';
import acts from '../src/v04/content/acts/acts.json';

const buildingIds = new Set(['dungeons', 'mixer', 'tavern', 'blacksmith', 'headoffice', 'notices', 'store']);
const gateKeys = new Set(['dungeonsCleared', 'ladderBest', 'raidsWon']);
const speakers = new Set(['board', 'ceo', 'pip']);

function expectText(value: string, limit: number) {
  expect(value).toBe(value.trim());
  expect(value.length).toBeGreaterThan(0);
  expect(value.length).toBeLessThanOrEqual(limit);
}

function expectThresholds(thresholds: Readonly<Record<string, unknown>>) {
  expect(Object.entries(thresholds).length).toBeGreaterThan(0);
  for (const [key, threshold] of Object.entries(thresholds)) {
    expect(gateKeys.has(key), key).toBe(true);
    expect(Number.isSafeInteger(threshold)).toBe(true);
    expect(threshold).toBeGreaterThan(0);
  }
}

describe('three-act content', () => {
  it('opens defense, then contractor work, then joint operations', () => {
    expect(acts.map(act => act.id)).toEqual(['defensive-operations', 'contractor-division', 'joint-operations']);
    const [defense, contractors, joint] = acts;
    expect(defense?.open_buildings).toEqual(['dungeons', 'mixer', 'blacksmith', 'headoffice']);
    expect(new Set(contractors?.open_buildings)).toEqual(new Set([...(defense?.open_buildings ?? []), 'tavern']));
    expect(new Set(joint?.open_buildings)).toEqual(buildingIds);
    expect(defense?.gate).toEqual({ dungeonsCleared: 3 });
    expect(contractors?.gate).toEqual({ ladderBest: 10 });
    expect(joint?.gate).toBeNull();
  });

  for (const act of acts) {
    it(`has valid buildings, gate, cards and beats for ${act.id}`, () => {
      expectText(act.name, 40);
      expect(new Set(act.open_buildings).size).toBe(act.open_buildings.length);
      for (const buildingId of act.open_buildings) expect(buildingIds.has(buildingId)).toBe(true);
      if (act.gate) expectThresholds(act.gate);
      expect(act.intro_cards.length).toBeGreaterThanOrEqual(2);
      expect(act.intro_cards.length).toBeLessThanOrEqual(4);
      for (const card of [...act.intro_cards, act.outro_card]) {
        expectText(card.title, 40);
        expectText(card.body, 160);
      }

      expect(act.beats.length).toBeGreaterThanOrEqual(4);
      expect(act.beats.length).toBeLessThanOrEqual(6);
      const triggers = new Set<string>();
      for (const { trigger, speaker, line } of act.beats) {
        expect(trigger.event).toMatch(/^[a-z]+(?:_[a-z]+)*$/);
        if ('atLeast' in trigger && trigger.atLeast) expectThresholds(trigger.atLeast);
        const key = JSON.stringify(trigger);
        expect(triggers.has(key), key).toBe(false);
        triggers.add(key);
        expect(speakers.has(speaker)).toBe(true);
        expectText(line, 120);
      }
    });
  }
});
