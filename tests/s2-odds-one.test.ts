// S2 (audit A42, the lead): the raid HUD said "Easy" while the Incident Report said "1 Long odds · 2 Long odds · ★ Risky"
// on the same raid (the raid-roll save). Every summary odds label now comes from one selector (raid/odds.ts roomOdds),
// which reads a room through the raid's own odds (H1's one read), as the HUD does.
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { raidOddsStep } from '../src/v04/engine/odds';
import { decodeSave } from '../src/v04/engine/save';
import { threatRead } from '../src/v04/engine/threat';
import { nextGateRead, oddsN8, roomOdds } from '../src/v04/ui/raid/odds';

const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));

describe('one odds selector (audit A42)', () => {
  it('raid-roll: the report\'s room chips say what the HUD says', () => {
    const c = load('raid-roll');
    raidOddsStep(c, 1_000_000); // the raid's odds, as idle time builds them
    const hud = oddsN8(nextGateRead(c, true)!);
    const rooms = threatRead(c);
    const first = roomOdds(c, rooms[0]!);
    expect(first.word).toBe(hud.word);
    // The audit's contradiction was real: the rooms' own test fights read otherwise.
    expect(oddsN8(rooms[0]!).word).not.toBe(hud.word);
    // One band for the raid: every staffed room reads the same word; an empty post still reads Empty.
    for (const t of rooms) expect(roomOdds(c, t).word).toBe(t.staffed ? hud.word : 'Empty');
  });
});
