// H1 (20261226-claude-h1-021, the lead's ruling from Tommy's v0.33 screenshot): a raid was paused (the bar read "Resume
// Raid in…"), yet the Now card said "Seat a Director in the Chair · Free". While a raid is in progress or paused, the
// first step everywhere is to resume it (a raid also blocks Competitor Analysis visits), ahead of every chore.
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nextSteps } from '../src/v04/engine/nextStep';
import { decodeSave } from '../src/v04/engine/save';
import { uxNextSteps } from '../src/v04/ui/ux2/nowSteps';
import { whatNext } from '../src/v04/ui/help/whatNext';

const NOW = Date.UTC(2026, 11, 26, 12), TODAY = '2026-12-26';
const load = (f: string) => decodeSave(readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8'))!;

describe('a raid in progress: Resume the raid comes first', () => {
  it.each(['raid-roll', 'raid-battle', 'raid-fork', 'raid-pick', 'raid-memo', 'raid-build', 'v022-raid-lord'])('%s', f => {
    const c = load(f);
    expect(c.raid, 'the save has a raid on').toBeTruthy();
    for (const rows of [nextSteps(c, NOW, TODAY), uxNextSteps(c, NOW, TODAY)]) {
      expect(rows[0]).toMatchObject({ id: 'resume-raid', go: { resume: true }, free: true });
      expect(rows[0]!.text).toMatch(/^Resume the raid/);
      expect(rows.filter(r => r.id === 'resume-raid')).toHaveLength(1);
    }
    expect(whatNext(c, NOW, TODAY).step?.text).toMatch(/^Resume the raid/);
  });
  it('no raid on: no resume row', () => {
    const c = load('8h');
    expect(c.raid).toBeFalsy();
    expect(nextSteps(c, NOW, TODAY).some(r => r.id === 'resume-raid')).toBe(false);
  });
});
