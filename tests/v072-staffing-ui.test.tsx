import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon, trainingCap } from '../src/v04/engine/dungeon';
import { AutoMergeButton, StaffingPlan, idleLine } from '../src/v04/ui/StaffingPlan';
import { TempAgency } from '../src/v04/ui/TempAgency';
import { HomeScreen } from '../src/v04/ui/HomeScreen';
import { MonsterSprite } from '../src/v04/ui/art05';
import type { MonsterInstance, MonsterRarity } from '../src/v04/engine/types';
import type { Act } from '../src/v04/ui/act';
import { announceUnlocks } from '../src/v04/engine/unlocks';

const act: Act = () => {};
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const mk = (uid: string, level: number, rarity: MonsterRarity = 'common'): MonsterInstance => ({ uid, type: 'goblin_grunt', level, xp: 0, gear: {}, name: `Gob ${uid}`, rarity });
function office(monsters: MonsterInstance[]): CompanyState {
  const c = newCompany('v072-ui');
  const d1 = { ...newDungeon('v072-ui', 1), cleared: true, manager: { level: 1 } };
  return { ...c, gold: 1e9, monsters, dungeons: [d1, newDungeon('v072-ui', 2)] };
}

describe('v0.7.2 Staffing plan UI', () => {
  it('lists each dungeon with filled/total desks, the break room and who goes where', () => {
    const c = office([mk('a', 9), mk('b', 3)]);
    const html = renderToStaticMarkup(<StaffingPlan company={c} act={act} initialOpen />);
    expect(html).toContain('data-staffing-chip');
    expect(html).toMatch(/data-plan-dungeon="2"/);
    expect(html).toMatch(/data-plan-dungeon="1"/);
    expect(html).toMatch(/0\/\d+ desks/); // dungeon 2 empty
    expect(html).toContain('Break room · 2 idle');
    expect(html).toContain('Rebalance to the frontier');
    expect(html).toContain('Fill this dungeon');
    expect(html).toMatch(/Fill every empty desk \(2\)/);
    expect(html).toContain('D2 · Mid-boss room'); // H1 ruling: a short crew covers the boss rooms in route order (strongest to mid, then mini)
    expect(html).toContain('D2 · Mini-boss room');
    expect(html.indexOf('Gob a')).toBeLessThan(html.lastIndexOf('Gob b'));
    expect(html.replace(/✕/g, '')).not.toMatch(EMOJI); // the drawer's close glyph is the shared paper Drawer's
  });
  it('says when nobody is idle and offers temps for desks left empty', () => {
    // v0.9.2 R-036: the temp offer waits for the Temp Agency (the Dungeon 3 clear; here its unlock memo is filed).
    const html = renderToStaticMarkup(<StaffingPlan company={announceUnlocks(office([]), ['temp_agency'])} act={act} initialOpen />);
    expect(html).toContain('Nobody idle');
    expect(html).toMatch(/Temps for D2/);
    expect(renderToStaticMarkup(<StaffingPlan company={office([])} act={act} initialOpen />)).not.toMatch(/Temps for D2/);
    expect(html).toMatch(/data-fill-all="true" disabled/);
  });
  it('the Crew button variant and the Home chip both open it', () => {
    expect(renderToStaticMarkup(<StaffingPlan company={office([])} act={act} variant="button" />)).toContain('data-staffing-open');
    // K1's bundle split (S7 -055): HomeScreen renders the chip through StaffingPlanLazy, so a static render draws it once
    // the chunk has loaded; the chip itself is the module's default variant.
    expect(renderToStaticMarkup(<StaffingPlan company={office([mk('a', 1)])} act={act} />)).toContain('data-staffing-chip');
    expect(() => renderToStaticMarkup(<HomeScreen company={office([mk('a', 1)])} act={act} />)).not.toThrow();
  });
  it('the Temp Agency chip points at idle monsters first', () => {
    const c = office([mk('a', 1), mk('b', 1), mk('c', 1)]);
    const html = renderToStaticMarkup(<TempAgency company={c} act={act} n={2} />);
    expect(html).toContain(idleLine(3));
    expect(idleLine(3)).toBe('3 idle monsters: staff them first');
  });
});

describe('v0.7.2 Auto-merge UI', () => {
  it('previews every merger with portraits, from and to, fees and the total', () => {
    const c = office([mk('a', 3), mk('b', 2), mk('c', 1), mk('u1', 5, 'uncommon'), mk('u2', 4, 'uncommon')]);
    const html = renderToStaticMarkup(<AutoMergeButton company={c} act={act} onNotice={() => {}} initialOpen />);
    expect(html).toContain('data-merge-preview');
    expect((html.match(/<li>/g) ?? []).length).toBe(2);
    expect(html).toContain('data-rarity="rare"');
    expect(html).toContain('Total fee');
    expect(html).toContain('Confirm · 2 mergers');
    expect(html.replace(/✕/g, '')).not.toMatch(EMOJI); // the drawer's close glyph is the shared paper Drawer's
  });
  it('is disabled with a reason when nothing can merge', () => {
    const html = renderToStaticMarkup(<AutoMergeButton company={office([mk('a', 3)])} act={act} onNotice={() => {}} initialOpen />);
    expect(html).toMatch(/data-auto-merge="true" disabled/);
    expect(html).toContain('Nothing to merge');
    expect(html).not.toContain('data-merge-preview');
  });
});

describe('v0.7.2 supervisor drawer', () => {
  it('training caps are positive and rise with the dungeon', () => {
    expect(trainingCap(1)).toBeGreaterThan(1);
    expect(trainingCap(2)).toBeGreaterThan(trainingCap(1));
  });
});

describe('v0.7.2 battle sprite box (Tommy: a rectangle around Grumble in a fight)', () => {
  const css = ['v04', 'v05', 'v06', 'v07'].map(f => readFileSync(new URL(`../src/v04/ui/${f}.css`, import.meta.url), 'utf8') as string).join('\n');
  const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1]!.trim(), body: m[2]! }));
  const keyframes = new Map([...css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)].map(m => [m[1]!, m[2]!]));
  const wrapper = /\.v4-fighter-body|\.v5-breathe|\.v4-fighter(?![-\w])/;
  it('no filter is set or animated on a fighter wrapper (only on the sprite itself)', () => {
    const offenders = rules.filter(r => wrapper.test(r.sel) && !/::?after|::?before/.test(r.sel) && /(^|;|\s)filter\s*:/.test(r.body));
    expect(offenders.map(r => r.sel)).toEqual([]);
    const animated = new Set(rules.filter(r => wrapper.test(r.sel)).flatMap(r => [...r.body.matchAll(/animation(?:-name)?\s*:\s*([\w-]+)/g)].map(m => m[1]!)));
    expect(animated.size).toBeGreaterThan(5);
    for (const name of animated) expect(keyframes.get(name) ?? '', name).not.toMatch(/filter\s*:/);
  });
  it('the fighter body is not forced onto its own layer', () => {
    expect(rules.filter(r => /\.v4-fighter-body/.test(r.sel) && /will-change/.test(r.body))).toEqual([]);
  });
  it('the hit flash is a masked silhouette fading by opacity, only on strip art', () => {
    expect(css).toMatch(/\[data-art="strip"\]::after\s*\{[^}]*mask:\s*var\(--strip\)/);
    expect(keyframes.get('v72-flash')).toMatch(/opacity/);
    expect(keyframes.get('v72-flash')).not.toMatch(/filter/);
    const html = renderToStaticMarkup(<MonsterSprite look="skeleton_clerk_a_08" type="skeleton_clerk" />);
    expect(html).toContain('data-art="strip"');
    expect(html).toContain('--strip:url(');
  });
});
