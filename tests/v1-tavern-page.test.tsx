// @vitest-environment jsdom
// S5 (the six buildings, Tommy-approved 2026-12-26): the Tavern, adventurers only. One page: Competitor Analysis (the
// visit's status and its one red primary), Adventurers (signed Field Agents with Seniority), Case Files (the binder).
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { isUnlocked } from '../src/v04/engine/unlocks';
import { adventurers, TavernPage } from '../src/v04/ui/hq/TavernPage';
import { EVERYTHING, PARENT, ROOM, ROOMS } from '../src/v04/ui/rooms';

const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
async function mount(c: CompanyState) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  await rAct(async () => root.render(<TavernPage company={c} act={() => {}} />));
  return { host, done: async () => { await rAct(async () => root.unmount()); host.remove(); } };
}

describe('the Tavern page', () => {
  it('is a room off the Town with its own A to Z entry', () => {
    expect(ROOMS).toContain('tavern');
    expect(ROOM.tavern.name).toBe('Tavern');
    expect(ROOM.tavern.line.length).toBeLessThanOrEqual(32);
    expect(PARENT.tavern).toBe('town');
    expect(EVERYTHING.some(e => e.target.room === 'tavern')).toBe(true);
  });
  it('three sections with jump chips; Competitor Analysis has its one red primary; adventurers listed with Seniority', async () => {
    for (const name of ['v022-40h', 'v022-visit-roll']) {
      const c = load(name);
      const r = await mount(c);
      expect([...r.host.querySelectorAll('[data-ho-jump]')].map(b => b.textContent)).toEqual(['Competitor Analysis', 'Adventurers', 'Case Files']);
      expect(r.host.querySelectorAll('#tv-rivals .k-btn--primary')).toHaveLength(1);
      const team = adventurers(c, Date.now());
      const rows = [...r.host.querySelectorAll('[data-adventurer]')];
      expect(rows.map(e => e.getAttribute('data-adventurer'))).toEqual(team.map(a => a.card));
      for (const [i, a] of team.entries()) expect(rows[i]!.textContent).toContain(`Seniority ${a.seniority}`);
      if (c.siteVisit) expect(rows[0]?.getAttribute('data-away')).toBe('true'); // the agent on the visit leads
      if (!team.length) expect(r.host.querySelector('[data-no-adventurers]')).toBeTruthy();
      expect(!!r.host.querySelector('#tv-files .k-lockchip'), name).toBe(!isUnlocked(c, 'case_files'));
      await r.done();
    }
  });
  it('before Competitor Analysis opens, each section says when, and there is no primary', async () => {
    const r = await mount(load('fresh'));
    expect(r.host.querySelector('#tv-rivals .k-btn--primary')).toBeNull();
    expect(r.host.querySelector('#tv-team')!.textContent).toContain('Opens after 3 wins in Dungeon 4');
    await r.done();
  });
});
