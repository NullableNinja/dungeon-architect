/**
 * v1.0 W7 line pools, second pass (docs/43 W7, change 20261225-claude-v1-backlog-003). New variants:
 * - Workplace Incident fire lines (the battle caption);
 * - a story party's lines when it comes back to a retried slot;
 * - the promotion ceremony's two cameos and the other fixed-key staff cameos (a new line every visit).
 * Every list rotates through the shared no-repeat picker (engine/lineBag.ts).
 */
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { INCIDENT_IDS, INCIDENT_TEXT } from '../src/v04/engine/battleControls';
import { CONTENT05 } from '../src/v04/engine/content05';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { postsOf, station } from '../src/v04/engine/dungeon';
import { LineBag } from '../src/v04/engine/lineBag';
import { INCIDENT_LINES, INCIDENT_LINE_MIN, SECOND_PASS_SOURCE, STORY_RETRY_LINES, incidentLine, storyRetryQuotes, validateSecondPass } from '../src/v04/engine/linePools';
import { STAFF_LINES, staffQuip } from '../src/v04/engine/names';
import { abandonRaid, dismissOutcome, startRaid } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { storyFor } from '../src/v04/engine/heroes';

const lines = JSON.parse(readFileSync('src/v04/content/lines.json', 'utf8'));
const staff = JSON.parse(readFileSync('src/v04/content/staff.json', 'utf8')) as Record<string, { role: string; lines: string[] }>;

describe('v1.0 W7 second pass: the delivery', () => {
  it('validates in full and every list is used', () => {
    expect(validateSecondPass(lines)).toEqual([]);
    expect(SECOND_PASS_SOURCE.problems).toEqual([]);
    for (const id of INCIDENT_IDS) {
      expect(INCIDENT_LINES[id].length, id).toBeGreaterThanOrEqual(INCIDENT_LINE_MIN);
      expect(INCIDENT_LINES[id][0], id).toBe(INCIDENT_TEXT[id].fire); // the engine's own line stays in the rotation
    }
    const names = new Set(CONTENT05.parties.story.map(s => s.name));
    expect(Object.keys(STORY_RETRY_LINES).sort()).toEqual([...names].sort());
    for (const v of Object.values(STORY_RETRY_LINES)) { expect(v.intro!.length).toBeGreaterThanOrEqual(3); expect(v.midLine!.length).toBeGreaterThanOrEqual(2); }
  });
  it('the validator refuses an unknown incident, a short list, a brace and an unknown story key', () => {
    expect(validateSecondPass({ incidents: { nap_time: ['a b'] } })).toEqual(['incidents: unknown incident "nap_time"']);
    expect(validateSecondPass({ incidents: { audit: ['One line only.'] } })[0]).toMatch(/needs at least 4/);
    expect(validateSecondPass({ storyRetry: { X: { intro: ['Hello {name}.'] } } })[0]).toMatch(/brace/);
    expect(validateSecondPass({ storyRetry: { X: { outro: ['Bye.'] } } })).toEqual(['storyRetry.X: unknown key "outro"']);
  });
  it('the promotion and fixed-key cameo staff have at least 8 lines each, none over 90 characters', () => {
    for (const role of ['Executive assistant', 'PR executive', 'Forge worker', 'Payroll clerk', 'HR recruiter']) {
      const [id, v] = Object.entries(staff).find(([, s]) => s.role === role)!;
      expect(v.lines.length, role).toBeGreaterThanOrEqual(8);
      expect(STAFF_LINES[id]!.length, role).toBe(v.lines.length); // every line accepted
    }
  });
});

describe('v1.0 W7 second pass: no repeats', () => {
  it('an incident caption takes the next line each time it fires, and keeps its line on a re-render', () => {
    const bag = new LineBag('w7b:incident');
    for (const id of INCIDENT_IDS) {
      const said = INCIDENT_LINES[id].map((_, k) => incidentLine(bag, id, `b1:${k}`));
      expect(new Set(said).size, id).toBe(INCIDENT_LINES[id].length);
      expect(incidentLine(bag, id, 'b1:0')).toBe(said[0]);
    }
  });
  it('a cameo spot ending in "#" says a new line on every visit until the list is used', () => {
    const exec = Object.entries(staff).find(([, s]) => s.role === 'Executive assistant')![0];
    const said = STAFF_LINES[exec]!.map((_, k) => staffQuip(exec, `promo-a#${k + 1}`));
    expect(new Set(said).size).toBe(STAFF_LINES[exec]!.length);
    expect(staffQuip(exec, 'promo-a#1')).toBe(said[0]);
  });

  it('a story slot keeps its authored lines on the first try and says new ones on each retry (saved through a reload)', () => {
    const story = storyFor(1, 1, 5)!;
    let c: CompanyState = newCompany('w7b-story');
    const d = c.dungeons[0]!;
    const room = postsOf(d).find(p => p.kind === 'room')!;
    c = station({ ...c, monsters: [{ uid: 'g', type: 'goblin_grunt', level: 5, xp: 0, gear: {}, name: 'G', rarity: 'common' }] }, 1, room, ['g']);
    let raid = startRaid(c, 1);
    expect(raid.raid!.info.name).toBe(story.name);
    expect(raid.raid!.info.intro).toBe(story.intro);
    const intros: string[] = [], mids: string[] = [];
    for (let k = 1; k <= 3; k++) {
      c = dismissOutcome(abandonRaid(raid));
      expect(c.dungeons[0]!.slotLosses).toBe(k);
      const once = decodeSave(encodeSave(c)), twice = decodeSave(encodeSave(once)); // a reload keeps the count, and the same save
      expect(JSON.stringify(twice.dungeons)).toBe(JSON.stringify(once.dungeons)); // key order too
      expect(once.dungeons[0]!.slotLosses).toBe(k);
      c = once;
      raid = startRaid(c, 1);
      intros.push(raid.raid!.info.intro); mids.push(raid.raid!.info.midLine);
      expect(raid.raid!.info.heroesWin).toBe(story.heroesWin); // outcome lines stay authored
    }
    expect(new Set(intros).size).toBe(3);
    expect(intros).not.toContain(story.intro);
    expect(new Set(mids.slice(0, 2)).size).toBe(2);
    expect(storyRetryQuotes(c, raid.raid!.info, 0).intro).toBe(STORY_RETRY_LINES[story.name]!.intro!.find(l => l === storyRetryQuotes(c, raid.raid!.info, 1).intro));
  });
});
