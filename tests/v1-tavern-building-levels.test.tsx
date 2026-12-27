// @vitest-environment jsdom
// S5, building levels (docs/92, H1's engine on claude/v1-h1 4651e346, behind `buildingLevels`): the Tavern's level gates the
// rival ladder's classifications (ladderClassesOpen) and adds hero roster slots (heroRosterBonus). Nothing changes while the
// switch is off.
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { heroRosterBonus } from '../src/v04/engine/buildings';
import { featureOn, setFeature } from '../src/v04/engine/features';
import { decodeSave } from '../src/v04/engine/save';
import { FIELD } from '../src/v04/engine/siteVisitData';
import { rosterCap } from '../src/v04/engine/siteVisitAgents';
import { CompetitorSection } from '../src/v04/ui/hq/CompetitorRoom';
import { ladderRead, tavernLevelFor } from '../src/v04/ui/hq/competitor';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const was = { b: featureOn('buildingLevels'), l: featureOn('rivalLadder') };
afterEach(() => { setFeature('buildingLevels', was.b); setFeature('rivalLadder', was.l); });
const load = (): CompanyState => decodeSave(readFileSync('tests/fixtures/saves/v022-40h.json', 'utf8'));
const tavernAt = (c: CompanyState, level: number): CompanyState => ({ ...c, buildings: { ...c.buildings, tavern: { level } } });
async function primary(c: CompanyState) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  await rAct(async () => root.render(<CompetitorSection company={c} act={() => {}} />));
  const b = host.querySelector<HTMLButtonElement>('[data-ca-primary]')!;
  const out = { label: b.textContent ?? '', blocked: b.disabled || b.getAttribute('aria-disabled') === 'true', locked: host.querySelectorAll('.ca-strip li[data-locked]').length };
  await rAct(async () => root.unmount()); host.remove();
  return out;
}

describe('the Tavern level and the rival ladder', () => {
  it('switch off: every classification open, no gate, the roster holds 16', async () => {
    setFeature('rivalLadder', true); setFeature('buildingLevels', false);
    const c = tavernAt(load(), 1);
    expect(ladderRead(c)).toMatchObject({ open: 10, gate: null });
    expect(ladderRead(c)!.strip.some(k => k.locked)).toBe(false);
    expect(rosterCap(c)).toBe(FIELD.rosterMax);
    const p = await primary(c);
    expect(p.blocked).toBe(false); expect(p.locked).toBe(0);
  });
  it('switch on: Tavern Lv 2 opens classifications 1–2 (and Competitor Analysis); level 250 waits for Lv 3; Lv 3 runs it', async () => {
    setFeature('rivalLadder', true); setFeature('buildingLevels', true);
    const at = (lv: number): CompanyState => { const c = tavernAt(load(), lv); return { ...c, rivalLadder: { ...c.rivalLadder, best: 249, current: 250 } } as CompanyState; };
    expect(ladderRead(at(2))).toMatchObject({ open: 2, gate: 'Opens at Tavern Lv 3' });
    const p2 = await primary(at(2));
    expect(p2.blocked).toBe(true); expect(p2.label).toContain('Opens at Tavern Lv 3'); expect(p2.locked).toBe(8);
    expect(ladderRead(at(3))).toMatchObject({ open: 5, gate: null });
    const p3 = await primary(at(3));
    expect(p3.blocked).toBe(false); expect(p3.label).toContain('Run Level 250'); expect(p3.locked).toBe(5);
    // Tavern Lv 1: no classification open yet (Competitor Analysis itself opens at Lv 2)
    expect(ladderRead(tavernAt(load(), 1))).toMatchObject({ open: 0, gate: 'Opens at Tavern Lv 2' });
    // the level that opens each classification
    expect([0, 1, 2, 4, 5, 7, 8, 9].map(tavernLevelFor)).toEqual([2, 2, 3, 3, 4, 4, 5, 5]);
  });
  it('the hero roster: +2 at Tavern Lv 3, +4 at Lv 4 and Lv 5; a reload keeps the most the Tavern can add', () => {
    setFeature('buildingLevels', true);
    expect([1, 2, 3, 4, 5].map(lv => rosterCap(tavernAt(load(), lv)))).toEqual([16, 16, 18, 20, 20]);
    expect(FIELD.rosterBonusMax).toBe(heroRosterBonus(tavernAt(load(), 5)));
  });
});
