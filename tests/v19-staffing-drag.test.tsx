// @vitest-environment jsdom
// Staffing drag-and-drop (Package A prototype 04, change 20261225-claude-staffdrag-001) on the 8-hour golden save:
// a break-room monster onto an open desk posts it, onto a full post swaps with the weakest guard (who goes to the break
// room); a guard onto another post moves or swaps (the weakest takes its old desk); a guard onto the break room benches
// it; refused drops (the fight lock, a knocked-out monster) say why and change nothing. Every verdict is exactly what
// the engine's station/unstation do. The board's fit badges, names, tap-tap path and Undo; 48 px controls.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { act as reactAct, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { capacity, dungeonOf, postKey, postOf, postsOf, station, type Post } from '../src/v04/engine/dungeon';
import { decodeSave } from '../src/v04/engine/save';
import { idleMonsters, monsterPower } from '../src/v04/engine/staffing';
import { applyStaff, guardsAt, postPower, staffLines, staffSays, staffVerdict, weakestAt } from '../src/v04/ui/drag/staffDrop';
import { StaffingBoard } from '../src/v04/ui/drag/StaffingBoard';
import { StaffingPlan } from '../src/v04/ui/StaffingPlan';

const golden = (): CompanyState => decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8'));
const pwr = (c: CompanyState, uid: string) => monsterPower(c, c.monsters.find(m => m.uid === uid)!);
/** A post of dungeon n with an open desk / a full one. */
const openPost = (c: CompanyState, n: number) => postsOf(dungeonOf(c, n)).find(p => guardsAt(dungeonOf(c, n), p).length < capacity(dungeonOf(c, n), p, c))!;
const fullPost = (c: CompanyState, n: number, not?: Post) => postsOf(dungeonOf(c, n)).find(p => guardsAt(dungeonOf(c, n), p).length > 0 && guardsAt(dungeonOf(c, n), p).length >= capacity(dungeonOf(c, n), p, c) && (!not || postKey(p) !== postKey(not)))!;

describe('drop verdicts are the engine\'s own station changes', () => {
  it('break room → open desk: posts it; the post\'s PWR and desks go up', () => {
    const c = golden(), idle = idleMonsters(c)[0]!, post = openPost(c, 5);
    const v = staffVerdict(c, 5, { uid: idle.uid, from: null }, post);
    expect(v).toMatchObject({ ok: true, action: 'post' });
    expect(v.fit!.fillAfter).toBe(v.fit!.fillBefore + 1);
    expect(v.fit!.powerAfter - v.fit!.powerBefore).toBe(pwr(c, idle.uid));
    const after = applyStaff(c, 5, v, { uid: idle.uid });
    expect(postOf(after, idle.uid)).toEqual({ n: 5, post });
    expect(staffLines(v, 'X', 'Y').title).toBe('Empty desk');
  });
  it('break room → full post: swaps with the weakest guard, who goes to the break room', () => {
    const c = golden(), post = fullPost(c, 6), idle = idleMonsters(c)[0]!;
    const here = guardsAt(dungeonOf(c, 6), post), weak = weakestAt(c, here)!;
    expect(Math.min(...here.map(u => pwr(c, u)))).toBe(pwr(c, weak));
    const v = staffVerdict(c, 6, { uid: idle.uid, from: null }, post);
    expect(v).toMatchObject({ ok: true, action: 'swap', out: { uid: weak, to: 'bench' } });
    expect(v.fit!.fillAfter).toBe(v.fit!.fillBefore);
    const after = applyStaff(c, 6, v, { uid: idle.uid });
    expect(postOf(after, idle.uid)?.post).toEqual(post);
    expect(postOf(after, weak)).toBeNull();
    expect(staffLines(v, 'Idle', 'Room').line).toContain('to the break room');
  });
  it('guard → another full post: swap (the weakest there takes the old desk); → open desk: move; → break room: bench', () => {
    const c = golden(), a = fullPost(c, 6), b = fullPost(c, 6, a);
    const mover = guardsAt(dungeonOf(c, 6), a)[0]!, weak = weakestAt(c, guardsAt(dungeonOf(c, 6), b))!;
    const swap = staffVerdict(c, 6, { uid: mover, from: a }, b);
    expect(swap).toMatchObject({ ok: true, action: 'swap', out: { uid: weak, to: 'post' } });
    const after = applyStaff(c, 6, swap, { uid: mover });
    expect(postOf(after, mover)?.post).toEqual(b);
    expect(postOf(after, weak)?.post).toEqual(a);
    expect(guardsAt(dungeonOf(after, 6), a)).toHaveLength(guardsAt(dungeonOf(c, 6), a).length);
    // move to an open desk (D5 has some) from one of its own posts
    const c5 = golden(), from = fullPost(c5, 5), to = openPost(c5, 5), g = guardsAt(dungeonOf(c5, 5), from)[0]!;
    const mv = staffVerdict(c5, 5, { uid: g, from }, to);
    expect(mv).toMatchObject({ ok: true, action: 'move' });
    expect(postOf(applyStaff(c5, 5, mv, { uid: g }), g)?.post).toEqual(to);
    const bench = staffVerdict(c5, 5, { uid: g, from }, 'bench');
    expect(bench).toMatchObject({ ok: true, action: 'bench' });
    expect(postOf(applyStaff(c5, 5, bench, { uid: g }), g)).toBeNull();
    // dropping where it came from changes nothing
    expect(staffVerdict(c5, 5, { uid: g, from }, from)).toMatchObject({ ok: true, action: 'same', ops: [] });
  });
  it('refused: during a fight (the engine\'s lock) and for a knocked-out monster; nothing changes', () => {
    const c = golden(), idle = idleMonsters(c)[0]!, post = openPost(c, 5);
    const fight = { ...c, raid: { dungeon: 5, stage: 'battle', monsterHp: {} } } as unknown as CompanyState;
    const v = staffVerdict(fight, 5, { uid: idle.uid, from: null }, post);
    expect(v.ok).toBe(false);
    expect(v.reason).toMatch(/locked during a fight/);
    expect(staffSays(v, 'X', 'Y')).toMatch(/^Not here: Stations are locked/);
    expect(() => applyStaff(fight, 5, v, { uid: idle.uid })).toThrow();
    const ko = { ...c, raid: { dungeon: 5, stage: 'roll', monsterHp: { [idle.uid]: 0 } } } as unknown as CompanyState;
    expect(staffVerdict(ko, 5, { uid: idle.uid, from: null }, post)).toMatchObject({ ok: false, reason: expect.stringMatching(/Knocked out/) });
  });
  it('matches station exactly (same company out) for every post of the frontier', () => {
    const c = golden(), idle = idleMonsters(c)[0]!;
    for (const post of postsOf(dungeonOf(c, 6))) {
      const v = staffVerdict(c, 6, { uid: idle.uid, from: null }, post);
      if (!v.ok || v.ops === 'bench') continue;
      const byHand = v.ops.reduce((x, op) => station(x, 6, op.post, op.uids), c);
      expect(JSON.stringify(applyStaff(c, 6, v, { uid: idle.uid }))).toBe(JSON.stringify(byHand));
      expect(v.fit!.powerAfter).toBe(postPower(c, v.ops[0]!.uids));
    }
  });
});

describe('the Arrange posts board', () => {
  function Host({ start }: { start: CompanyState }) {
    const [c, setC] = useState(start);
    return <StaffingBoard company={c} act={fn => setC(x => fn(x))} initialN={5} />;
  }
  const mount = () => {
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    reactAct(() => root.render(<Host start={golden()} />));
    return { host, done: () => { reactAct(() => root.unmount()); host.remove(); } };
  };
  const click = (el: Element | null) => reactAct(() => { (el as HTMLElement).click(); });
  it('lists every post with its desks and PWR, and the break room strongest first', () => {
    const c = golden(), html = renderToStaticMarkup(<StaffingBoard company={c} act={() => {}} initialN={6} />);
    expect(html).toContain('data-staffing-board="6"');
    expect(html.match(/data-post="/g)).toHaveLength(postsOf(dungeonOf(c, 6)).length);
    expect(html).toMatch(/aria-label="Dungeon Heart: \d+ of \d+ desks filled, PWR [^"]+"/);
    const idle = [...html.matchAll(/data-idle="([^"]+)"/g)].map(m => m[1]!);
    expect(idle).toHaveLength(idleMonsters(c).length);
    expect(idle.map(u => pwr(c, u))).toEqual([...idle.map(u => pwr(c, u))].sort((a, b) => b - a));
  });
  it('tap-tap: a monster, then a lit post (fit badge with PWR and desks) posts it; Undo puts it back', () => {
    const { host, done } = mount();
    const idle = host.querySelector<HTMLButtonElement>('[data-idle]')!, uid = idle.dataset.idle!;
    click(idle);
    expect(idle.getAttribute('aria-pressed')).toBe('true');
    const drops = host.querySelectorAll('[data-drop]');
    expect(drops.length).toBe(host.querySelectorAll('[data-post]').length);
    const open = [...drops].find(b => b.textContent!.includes('Empty desk'))!;
    expect(open.textContent).toMatch(/^Drop .+ on .+: \+\S+ Empty desk PWR \+\S+ · desks \d+\/\d+ → \d+\/\d+$/);
    const key = open.getAttribute('data-drop')!;
    click(open);
    expect(host.querySelector(`[data-post="${key}"] [data-guard="${uid}"]`)).not.toBeNull();
    expect(host.querySelector(`[data-idle="${uid}"]`)).toBeNull();
    click(host.querySelector('[data-staff-undo]'));
    expect(host.querySelector(`[data-idle="${uid}"]`)).not.toBeNull();
    done();
  });
  it('tap-tap swap between two posts, and a guard onto the break room benches it', () => {
    const { host, done } = mount();
    const posts = [...host.querySelectorAll('[data-post]')].filter(p => p.querySelector('[data-guard]'));
    const a = posts[0]!, b = posts[1]!;
    const mover = a.querySelector<HTMLElement>('[data-guard]')!.dataset.guard!;
    click(a.querySelector('[data-guard]'));
    const target = host.querySelector(`[data-drop="${b.getAttribute('data-post')}"]`)!;
    click(target);
    expect(host.querySelector(`[data-post="${b.getAttribute('data-post')}"] [data-guard="${mover}"]`)).not.toBeNull();
    click(host.querySelector(`[data-guard="${mover}"]`));
    const bench = host.querySelector('[data-drop="bench"]')!;
    expect(bench.textContent).toContain('bench');
    click(bench);
    expect(host.querySelector(`[data-idle="${mover}"]`)).not.toBeNull();
    done();
  });
  it('tapping the carried monster again puts it down; nothing changes', () => {
    const { host, done } = mount();
    const before = host.innerHTML.length;
    const idle = host.querySelector<HTMLButtonElement>('[data-idle]')!;
    click(idle); click(host.querySelector(`[data-idle="${idle.dataset.idle}"]`));
    expect(host.querySelector('[data-drop]')).toBeNull();
    expect(host.innerHTML.length).toBe(before);
    done();
  });
  it('opens from the Staffing plan; axe finds no name, role or nesting problems mid-carry', async () => {
    const ph = document.createElement('div'); document.body.appendChild(ph);
    const pr = createRoot(ph);
    reactAct(() => pr.render(<StaffingPlan company={golden()} act={() => {}} initialOpen />));
    const open = document.querySelector<HTMLButtonElement>('[data-arrange-open]');
    expect(open).not.toBeNull();
    click(open);
    // the board is a lazy chunk (bundle budget): it appears once loaded, behind a short "Opening the board…" line
    await vi.waitFor(() => expect(document.querySelector('[data-staffing-board]')).not.toBeNull());
    reactAct(() => pr.unmount()); ph.remove();
    const { host, done } = mount();
    click(host.querySelector('[data-idle]'));
    const res = await axe.run(host, { runOnly: { type: 'rule', values: ['aria-allowed-attr', 'aria-allowed-role', 'button-name', 'nested-interactive', 'duplicate-id-aria', 'label-content-name-mismatch'] }, resultTypes: ['violations'] });
    expect(res.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(' ')}`)).toEqual([]);
    done();
  });
  it('controls are 48 px and text 12 px (the system sheet uses tokens only)', () => {
    const css = readFileSync('src/v04/ui/system/staffboard.css', 'utf8');
    expect(css).toMatch(/\.sb-guard, \.sb-desk \{[^}]*min-height: var\(--tap-std\)/);
    expect(css).toMatch(/\.sb-nav > button \{[^}]*min-height: var\(--tap-std\)/);
    expect(css).not.toMatch(/font-size: \d/);
  });
});
