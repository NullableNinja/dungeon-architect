// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { OBJECTIVE_KINDS, ensureDaily } from '../src/v04/engine/daily';
import { MONSTER_LOOKS } from '../src/v04/engine/monsterLooks';
import { companyArtUrl, monsterStripUrl as monsterLookUrl } from '../src/v04/ui/art05';
import { DailyBriefingPanel } from '../src/v04/ui/DailyBriefing';

// Paper Material batch 4 (PR #37): looks 03–06 for the 24 new types, the Briefing clipboard header and 11 icons.
const roster = JSON.parse(readFileSync('art-source/roster-library/manifest.json', 'utf8')) as { characters: { monsterId: string }[] };
const types = [...new Set(roster.characters.map(c => c.monsterId))];

describe('batch 4 art', () => {
  it('every new monster type has six looks, each with a runtime file', () => {
    expect(types.length).toBe(24);
    for (const t of types) {
      const looks = (MONSTER_LOOKS as Record<string, string[]>)[t]!;
      expect(looks, t).toEqual([1, 2, 3, 4, 5, 6].map(i => `${t}_0${i}`));
      for (const id of looks) expect(monsterLookUrl(id), id).toBeTruthy();
    }
  });
  it('the clipboard header and the 11 Briefing icons resolve', () => {
    expect(companyArtUrl('clipboard_header')).toMatch(/company\/clipboard_header/);
    for (const k of OBJECTIVE_KINDS) expect(companyArtUrl(`objective_${k}`), k).toBeTruthy();
    expect(companyArtUrl('briefing_streak')).toBeTruthy();
    expect(companyArtUrl('briefing_claimed')).toBeTruthy();
    expect(OBJECTIVE_KINDS.length + 2).toBe(11);
  });
  it('the Briefing draws the clipboard header with live text and an icon per objective', () => {
    const today = '2026-12-24';
    const c = ensureDaily(newCompany('b4'), today);
    const html = renderToStaticMarkup(<DailyBriefingPanel company={c} act={() => {}} today={today} />);
    expect(html).toContain('v7-clipboard-head');
    expect(html).toMatch(/<img[^>]*clipboard_header[^>]*width="512"[^>]*height="128"/);
    expect(html).toContain("Today&#x27;s Briefing");
    for (const o of c.daily!.objectives) expect(html).toMatch(new RegExp(`objective_${o.kind}`));
  });
});
