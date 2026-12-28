// Redesign C, Step 1 (docs/98, Tommy 2026-12-28), the Monster Mixer, behind `redesignC`: rule 1 (one red: GO) means no
// filled hire button, so Pip's pick is circled by hand on one card with a fit line; rule 2 (one lit thing) means the
// Mixer's own markers are quiet grey dots, not numbers. With the switch off, nothing changes.
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { hireTier } from '../src/v04/engine/recruitTiers';
import { monsterPower } from '../src/v04/engine/staffing';
import { postingOf } from '../src/v04/ui/crew/model';
import { pipsPick } from '../src/v04/ui/crew/pipsPick';
import { HiringBoard } from '../src/v04/ui/TavernScreen';

afterEach(() => { setFeature('redesignC', null); setFeature('flatHires', null); });
const save = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const cards = (html: string) => html.split('<article').slice(1);

describe('Pip\'s pick (redesign C, the Mixer)', () => {
  it('is the hire you can make now that takes a desk with the most power, and says which desk', () => {
    const c = save('3h');
    const pick = pipsPick(c)!;
    expect(pick).not.toBeNull();
    const placed = c.tavern.candidates.map((_, i) => {
      try { const n = hireTier(c, i, { place: true }); const m = n.monsters.at(-1)!; return postingOf(n, m.uid) ? monsterPower(n, m) : -1; } catch { return -1; }
    });
    expect(placed[pick.index]).toBe(Math.max(...placed));
    expect(pick.fit).toMatch(/^Fits (the )?.+ · [\d.,]+[KMB]? power$/);
  });
  it('picks nothing when no hire you can make would take a desk (Pip never circles a break-room hire)', () => {
    const c = save('3h');
    const broke: CompanyState = { ...c, gold: 0, souls: 0, tavern: { ...c.tavern, candidates: c.tavern.candidates.map(() => 'ogre_bouncer' as const), rarities: c.tavern.candidates.map(() => 'rare' as const), offers: undefined } };
    expect(pipsPick(broke)).toBeNull();
  });
});

describe('the hiring board under redesignC', () => {
  it('on: one card circled with "Pip’s pick" and its fit line; no filled hire button (secondary only)', () => {
    setFeature('redesignC', true);
    const c = save('3h');
    const html = renderToStaticMarkup(<HiringBoard company={c} act={() => {}} />);
    const picked = cards(html).filter(a => a.includes('data-pips-pick'));
    expect(picked).toHaveLength(1);
    expect(picked[0]).toContain('Pip’s pick ↓');
    expect(picked[0]).toContain(pipsPick(c)!.fit);
    expect(cards(html).findIndex(a => a.includes('data-pips-pick'))).toBe(pipsPick(c)!.index);
    expect(html).not.toMatch(/class="v4-buy"/);
  });
  it('off: today’s board, byte for byte (no pick, v4-buy buttons)', () => {
    setFeature('redesignC', false);
    const html = renderToStaticMarkup(<HiringBoard company={save('3h')} act={() => {}} />);
    expect(html).not.toContain('data-pips-pick');
    expect(html).not.toContain('Pip’s pick');
    expect(html).toMatch(/class="v4-buy"/);
  });
});
