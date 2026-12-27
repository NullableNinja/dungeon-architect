// @vitest-environment jsdom
// S5 (Tommy, 2026-12-26: "Why can't I do competitor analysis?"): Competitor Analysis as its own room with a NavTarget,
// a status card and one red primary; the HQ hub's row opens it; the room's words follow the visit's stage.
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { siteVisitsOpen } from '../src/v04/engine/siteVisitSave';
import { competitorStatus } from '../src/v04/ui/hq/competitor';
import { CompetitorRoom } from '../src/v04/ui/hq/CompetitorRoom';
import { HqDesk } from '../src/v04/ui/hq/HqDesk';
import { EVERYTHING, PARENT, ROOM, ROOMS, hqGroups } from '../src/v04/ui/rooms';

const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const TODAY = '2026-12-26';
async function mount(ui: React.ReactNode) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  await rAct(async () => root.render(ui));
  return { host, done: async () => { await rAct(async () => root.unmount()); host.remove(); } };
}

describe('Competitor Analysis, its own room', () => {
  it('is a room under HQ with a title, a short line, a help page, and the index points at it', () => {
    expect(ROOMS).toContain('competitor');
    expect(ROOM.competitor.name).toBe('Competitor Analysis');
    expect(ROOM.competitor.line.length).toBeLessThanOrEqual(32);
    expect(PARENT.competitor).toBe('hq');
    expect(EVERYTHING.find(e => e.feature === 'site_visits')?.target).toEqual({ room: 'competitor' });
  });
  it('one red primary per stage: Start a Site Visit (Run Level N with the ladder), Continue · Day N, File the report; locked says when it opens', async () => {
    const { ladderOn, ladderName, nextLadderLevel } = await import('../src/v04/engine/rivalLadder');
    const ladder = ladderOn(); // v0.36.1 ships the rival ladder on: with no visit running the primary runs the next level
    const cases: [string, RegExp, string][] = [['v022-40h', ladder ? /^Run Level \d+/ : /^Start a Site Visit/, 'none'], ['v022-visit-roll', /^Continue · Day \d+/, 'visit'], ['v022-visit-over', /^File the report/, 'report']];
    for (const [name, label, stage] of cases) {
      const c = load(name);
      expect(siteVisitsOpen(c), name).toBe(true);
      const s = competitorStatus(c, Date.now());
      expect(s.stage, name).toBe(stage);
      const r = await mount(<CompetitorRoom company={c} act={() => {}} />);
      const primaries = r.host.querySelectorAll('.k-btn--primary');
      expect(primaries, name).toHaveLength(1);
      expect(primaries[0]!.querySelector('.k-btn-label')!.textContent, name).toMatch(label);
      expect(r.host.querySelector('[data-ca-title]')!.textContent).toBe(ladder && stage === 'none' ? ladderName(nextLadderLevel(c)) : s.title);
      await r.done();
    }
    const fresh = load('fresh');
    expect(competitorStatus(fresh, Date.now()).stage).toBe('locked');
    const r = await mount(<CompetitorRoom company={fresh} act={() => {}} />);
    expect(r.host.querySelector('.k-btn--primary')).toBeNull();
    expect(r.host.textContent).toContain('Opens after 3 wins in Dungeon 4');
    await r.done();
  });
  it('a raid in progress does not block a visit (lead, Tommy\'s greyed "Send Yara to Brimstone"): the engine starts it and the room\'s primary stays live', async () => {
    const { applicants, startBlock, startVisit } = await import('../src/v04/engine/siteVisit');
    const c = load('v022-40h'), now = Date.now();
    const raiding = { ...c, raid: { dungeon: 1 } as CompanyState['raid'] };
    expect(competitorStatus(raiding, now).block).toBeNull();
    expect(startBlock(raiding)).toBeNull();
    expect(applicants(raiding, now).length).toBeGreaterThan(0);
    const after = startVisit(raiding, 0, now);
    expect(after.siteVisit?.day).toBe(1);
    expect(after.raid).toBe(raiding.raid); // the raid is untouched
    expect(after.monsters).toBe(raiding.monsters);
    expect(after.dungeons).toBe(raiding.dungeons);
  });
  it('Head Office\'s Competitor Analysis chip (data-hq="site_visit") opens the Tavern, where it lives (six buildings); no "Rivals" label', async () => {
    const c = load('v022-40h'), now = Date.now(), went: unknown[] = [];
    const r = await mount(<HqDesk company={c} act={() => {}} now={now} today={TODAY} groups={hqGroups(c, now, TODAY)} onGo={t => went.push(t)} onAtoZ={() => {}} />);
    const row = r.host.querySelector<HTMLButtonElement>('.v10-hq [data-hq="site_visit"]')!;
    expect(row.textContent).toContain('Competitor Analysis');
    expect(r.host.textContent).not.toContain('Rivals');
    await rAct(async () => row.click());
    expect(went.at(-1)).toEqual({ room: 'tavern' });
    await r.done();
  });
  it('visitReadyToFile: true exactly when the Field Report waits (H1 ranks "File the report" from it)', async () => {
    const { visitReadyToFile } = await import('../src/v04/engine/siteVisitSave');
    expect(visitReadyToFile(load('v022-visit-over'))).toBe(true);
    expect(visitReadyToFile(load('v022-visit-roll'))).toBe(false);
    expect(visitReadyToFile(load('v022-40h'))).toBe(false);
    expect(visitReadyToFile(load('fresh'))).toBe(false);
  });
});
