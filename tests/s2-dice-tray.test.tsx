// @vitest-environment jsdom
// S2, redesign C step 2 (docs/98): the raid's dice tray. The roll lives in a desk-blotter tray under the board (rule 4,
// one stage): a paper die, "Their roll · Hopping to X", the landing's line, the number, the hops counted ("Hop 2 of 3"),
// and the raid's own Autopilot chip and Roll button at its foot. Only with `redesignC` (and the calm raid).
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { startRaid } from '../src/v04/engine/raid';
import { setFeature } from '../src/v04/engine/features';
import { RaidView } from '../src/v04/ui/RaidView';
import { DiceTray } from '../src/v04/ui/dice/DiceTray';
import { BoardStage } from '../src/v04/ui/board/BoardStage';
import { dungeonOf } from '../src/v04/engine/dungeon';
import { overlays } from '../src/v04/ui/shell/overlay';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
const mid = () => { const c = startRaid(newCompany('dice-tray'), 1); return { ...c, raid: { ...c.raid!, turn: 3 } } as CompanyState; };
beforeAll(async () => { // the calm band, the action zone and the tray are lazy chunks: resolve them once
  setFeature('raidCalm', true); setFeature('redesignC', true);
  const h = document.createElement('div'); document.body.appendChild(h); const r = createRoot(h);
  await reactAct(async () => { r.render(<RaidView company={mid()} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />); await import('../src/v04/ui/raid/Calm'); await import('../src/v04/ui/dice/DiceTray'); await new Promise(res => setTimeout(res, 0)); });
  reactAct(() => r.unmount()); h.remove(); setFeature('raidCalm', null); setFeature('redesignC', null); overlays.reset();
});
beforeEach(() => { overlays.reset(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); setFeature('raidCalm', null); setFeature('redesignC', null); });
const q = (s: string) => document.querySelector<HTMLElement>(s);
const tray = (roll: Parameters<typeof DiceTray>[0]['roll']) => reactAct(() => root.render(<DiceTray roll={roll} speed={1} auto={<button type="button">Autopilot</button>} button={<button type="button" className="s2-roll">Roll dice</button>} />));

describe('the dice tray', () => {
  it('before the first roll: "Your roll", a blank die, the Roll button at its foot', () => {
    tray(null);
    expect(q('[data-dice-tray] .dt-words')!.textContent).toContain('Your roll');
    expect(q('.dt-words b')!.textContent).toBe('Roll to send them in');
    expect(document.querySelectorAll('.dt-die i.on')).toHaveLength(0);
    expect(q('.dt-num')).toBeNull();
    expect(q('.dt-row .s2-roll')!.textContent).toBe('Roll dice');
  });
  it('mid-hop: "Hopping to X", the landing\'s line, the number, and the hops counted', () => {
    tray({ value: 3, rolling: false, hand: false, dest: 'Lost & Found', line: '2 of your crew fight', hops: { total: 3, done: 1 } });
    expect(q('.dt-words b')!.textContent).toBe('Hopping to Lost & Found');
    expect(q('.dt-words span')!.textContent).toBe('2 of your crew fight');
    expect(q('.dt-num')!.textContent).toBe('3');
    expect(document.querySelectorAll('.dt-die i.on')).toHaveLength(3);
    expect([...document.querySelectorAll('.dt-hops i')].map(i => i.className)).toEqual(['on', 'now', '']);
    expect(q('.dt-hops span')!.textContent).toBe('Hop 2 of 3');
    expect(q('[data-dice-tray]')!.dataset.moving).toBe('true');
  });
  it('landed: "Landed on X"; while the die is still landing: "Rolling…" and no number yet', () => {
    tray({ value: 5, rolling: false, hand: false, dest: 'Cold Case Storage', line: '', hops: null });
    expect(q('.dt-words b')!.textContent).toBe('Landed on Cold Case Storage');
    expect(q('[data-dice-tray]')!.dataset.moving).toBeUndefined();
    tray({ value: 5, rolling: true, hand: false, dest: null, line: '', hops: null });
    expect(q('.dt-words b')!.textContent).toBe('Rolling…');
    expect(q('.dt-num')).toBeNull();
  });
});

describe('in the raid', () => {
  const mount = () => reactAct(() => root.render(<RaidView company={mid()} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />));
  it('redesign C (with the calm raid): the action zone is the tray, with the Roll button and the Autopilot chip inside it', () => {
    setFeature('raidCalm', true); setFeature('redesignC', true);
    mount();
    const t = q('[data-dice-tray]')!;
    expect(t).toBeTruthy();
    expect(t.querySelector('.v5-roll[data-coach="raid.roll"]')).toBeTruthy();
    expect(t.querySelector('[data-raid-mode-chip]')).toBeTruthy();
  });
  it('without redesign C the calm dock stays as it was (no tray)', () => {
    setFeature('raidCalm', true); setFeature('redesignC', false);
    mount();
    expect(q('[data-dice-tray]')).toBeNull();
    expect(q('.rc-dock .v5-roll')).toBeTruthy();
  });
});

describe('one label at a time (docs/98 rule 4)', () => {
  const board = (landing: { tile: number; kicker: string; title: string; line?: string } | null) => {
    const c = mid(); const r = c.raid!;
    return reactAct(async () => { root.render(<BoardStage company={c} d={dungeonOf(c, r.dungeon)} gatesDone={0} token={{ at: r.pos, look: r.heroes[0]!.look, classId: r.heroes[0]!.classId, count: 1 }} landing={landing} />); });
  };
  it('at rest the next boss room shows its name; the others are their crown', async () => {
    await board(null);
    expect(q('.bs-landing')).toBeNull();
    const plates = [...document.querySelectorAll<HTMLElement>('.bs-room')];
    expect(plates.filter(p => !p.hasAttribute('data-collapsed')).map(p => p.classList.contains('next'))).toEqual([true]);
  });
  it('while they move the one label is where they land; the next room steps back to its crown', async () => {
    await board({ tile: 3, kicker: 'Lands here · Hop 3', title: 'Lost & Found', line: '2 of your crew fight' });
    const l = q('.bs-landing[data-landing="3"]')!;
    expect([...l.children].map(e => e.textContent)).toEqual(['Lands here · Hop 3', 'Lost & Found', '2 of your crew fight']);
    expect(l.getAttribute('aria-hidden')).toBe('true'); // the tray says it, as a status
    expect([...document.querySelectorAll('.bs-room')].every(p => p.hasAttribute('data-collapsed'))).toBe(true);
  });
});
