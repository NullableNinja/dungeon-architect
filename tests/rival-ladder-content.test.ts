import { describe, expect, it } from 'vitest';
import classes from '../src/v04/content/rivalLadder/classes.json';
import firms from '../src/v04/content/rivalLadder/firms.json';
import existing from '../src/v04/content/siteVisit/siteVisitRivals.json';

const classificationNames = [
  'Startups', 'Local Firms', 'Regional Chains', 'National Brands', 'Multinationals',
  'Conglomerates', 'Megacorps', 'Cartels', 'Infernal Holdings', 'The Board',
];
const biomeIds = [
  'basement', 'parking', 'crypt', 'legal', 'sewer', 'postal', 'vault', 'kitchen', 'foundry',
  'servers', 'tower', 'marketing', 'callcentre', 'hr', 'executive',
];
const stableId = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/;

const folded = (line: string): string => line.normalize('NFKC').trim().toLowerCase();

function expectLine(line: string, field: string, max?: number): void {
  expect(typeof line, field).toBe('string');
  expect(line, field).toMatch(/^[^\s\r\n](?:[^\r\n]*[^\s\r\n])?$/u);
  if (max !== undefined) expect([...line].length, field).toBeLessThanOrEqual(max);
}

function expectUnique(values: string[]): void {
  expect(values.map(folded)).toEqual([...new Set(values.map(folded))]);
}

describe('rival ladder content (coding queue C2)', () => {
  it('has ten ordered classifications and a contiguous block of ten firms per classification', () => {
    expect(classes.map(group => group.name)).toEqual(classificationNames);
    expect(firms).toHaveLength(100);
    const expectedOrder = classes.flatMap(group => Array.from({ length: 10 }, () => group.id));
    expect(firms.map(firm => firm.class)).toEqual(expectedOrder);
  });

  it('uses distinct ids and names and reserves the eight existing rivals’ ids and names', () => {
    expectUnique([
      ...classes.map(group => group.id), ...firms.map(firm => firm.id), ...existing.rivals.map(firm => firm.id),
    ]);
    expectUnique(classes.map(group => group.name));
    expectUnique([...firms, ...existing.rivals].map(firm => firm.name));
    expectUnique([...firms, ...existing.rivals].map(firm => firm.short));
    expectUnique([...firms, ...existing.rivals].map(firm => firm.ceo.name));
  });

  it.each(classes)('$name has valid display copy and art', group => {
    expect(Object.keys(group).sort()).toEqual(['art_theme', 'id', 'name', 'promotion', 'tagline']);
    expect(group.id).toMatch(stableId);
    expectLine(group.name, 'name');
    expectLine(group.tagline, 'tagline');
    expectLine(group.promotion, 'promotion', 90);
    expect(biomeIds).toContain(group.art_theme);
  });

  it.each(firms)('$name has valid copy and an ordered pair of premises', firm => {
    expect(Object.keys(firm).sort()).toEqual(['ceo', 'class', 'id', 'milestone', 'name', 'premises', 'short', 'signs']);
    expect(firm.id).toMatch(stableId);
    expectLine(firm.name, 'name', 28);
    expectLine(firm.short, 'short', 12);
    expectLine(firm.milestone, 'milestone', 90);
    expect(firm.premises).toHaveLength(2);
    for (const biome of firm.premises) expect(biomeIds).toContain(biome);
    expect(firm.signs).toHaveLength(8);
    expectUnique(firm.signs);
    for (const sign of firm.signs) expectLine(sign, `sign: ${sign}`, 18);
    expect(Object.keys(firm.ceo).sort()).toEqual(['defeat', 'intro', 'name', 'title', 'victory']);
    for (const [field, value] of Object.entries(firm.ceo)) expectLine(value, `ceo.${field}`, 110);
  });
});
