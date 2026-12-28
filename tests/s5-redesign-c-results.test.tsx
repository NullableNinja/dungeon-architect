// @vitest-environment jsdom
// S5, redesign C step 1 (docs/98; frames 06 Raid won and 07 Raid lost), behind `redesignC`: the route strip, the one spend a
// won raid ends on, a loss's best fix with odds before and after, the replay while you save up, Retry as a link only, and
// level-ups filed in the Statement instead of toasts. Off, the Statement is unchanged.
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import type { CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { dungeonOf, tileUpgradeCost } from '../src/v04/engine/dungeon';
import { chooseBuild, chooseMemo, choosePath, dismissOutcome, pickOffer, resolveRaidBattle, rollDie, startRaid, type RaidOutcome } from '../src/v04/engine/raid';
import { decodeSave } from '../src/v04/engine/save';
import { arrange } from '../src/v04/engine/simulate';
import { feedJournal, journalForOutcome, resetJournals, type RaidJournal } from '../src/v04/ui/juice/journal';
import { prefetchStatement } from '../src/v04/ui/DungeonsScreen';
import { Outcome } from '../src/v04/ui/results/Statement';
import { ROUTE_MAX, needsHold, raidSpend, replayPick, routeCells } from '../src/v04/ui/results/redesignC';
import { fileRaidNews } from '../src/v04/ui/results/raidNews';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
beforeAll(async () => { await prefetchStatement(); await import('../src/v04/ui/results/StatementC'); });
const roots: { unmount(): void }[] = [];
afterEach(() => { reactAct(() => { for (const r of roots.splice(0)) r.unmount(); }); setFeature('redesignC', null); resetJournals(); document.body.innerHTML = ''; });

const golden = () => decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8'));
/** Play the raid in `x` to its end, feeding the journal every state as RaidView does (plain choices). */
function playFed(x: CompanyState): CompanyState {
  for (let guard = 0; guard < 800 && x.raid; guard++) {
    feedJournal(x, 3);
    const r = x.raid;
    if (r.stage === 'roll') x = rollDie(x, 0);
    else if (r.stage === 'battle') x = resolveRaidBattle(x);
    else if (r.stage === 'pick') x = pickOffer(x, r.offer![0]!);
    else if (r.stage === 'build') x = chooseBuild(x, 0);
    else if (r.stage === 'memo') x = chooseMemo(x, 0);
    else if (r.stage === 'fork') x = choosePath(x, r.fork!.options[r.turn % r.fork!.options.length]!);
    else break;
  }
  return x;
}
/** Raids at dungeon `n` until one ends `won` (the company carries over, as in play). */
function raidUntil(won: boolean, n?: number, tries = 40): CompanyState {
  let c: CompanyState = { ...golden(), raid: null, lastOutcome: null };
  for (let i = 0; i < tries; i++) {
    const at = n ?? c.dungeons.at(-1)!.n;
    c = playFed(startRaid(arrange(c.lastOutcome ? dismissOutcome(c) : c, at), at));
    if (c.lastOutcome && !c.lastOutcome.abandoned && c.lastOutcome.won === won) return c;
  }
  throw new Error(`no ${won ? 'win' : 'loss'} in ${tries} raids`);
}

async function render(c: CompanyState, acts: ((c: CompanyState) => CompanyState)[] = []) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host); roots.push(root);
  const act = (fn: (c: CompanyState) => CompanyState) => { acts.push(fn); };
  await reactAct(async () => { root.render(<Outcome company={c} act={act} openStations={() => {}} autopilot="off" onAutopilot={() => {}} />); });
  await reactAct(async () => { await new Promise(r => setTimeout(r, 0)); });
  return { host, root };
}

const journal = (o: RaidOutcome, route: RaidJournal['route'], traps: RaidJournal['traps'] = {}): RaidJournal =>
  ({ seed: 's', company: 'c', dungeon: o.dungeon, raidNo: o.raidNo, party: o.partyName, seen: [], rollFrom: null, combo: 0, bestCombo: 0, comboKey: '', comboBroke: false, callout: null,
    calls: { herded: {}, avoided: {}, bent: 0, cards: [], memos: [], builds: 0 }, campfires: 0, campfirePct: 0, shrines: 0, unstaffed: [], route, traps, last: null as never });

describe('the reads (pure)', () => {
  const c = golden();
  const n = c.dungeons.at(-1)!.n;
  const base = { dungeon: n, raidNo: 3, partyName: 'P', abandoned: false } as RaidOutcome;
  it('the route strip: fought rooms, then the three boss rooms and the Heart; a win never reached the Heart, a loss breached it', () => {
    const won = routeCells(c, { ...base, won: true }, journal({ ...base, won: true }, { 'room:4': 'held', 'boss:mini': 'breached', 'boss:mid': 'held' }))!;
    expect(won.map(x => x.mark)).toEqual(['held', 'breached', 'held', 'unreached', 'unreached']);
    expect(won.at(-1)!.name).toBe('Heart');
    const lost = routeCells(c, { ...base, won: false }, journal({ ...base, won: false }, { 'room:4': 'held' }))!;
    expect(lost.slice(1).map(x => x.mark)).toEqual(['breached', 'breached', 'breached', 'breached']);
    const many = routeCells(c, { ...base, won: false }, journal({ ...base, won: false }, { 'room:1': 'held', 'room:2': 'held', 'room:3': 'breached' }))!;
    expect(many).toHaveLength(ROUTE_MAX);
    expect(many[0]!.key).toBe('room:3'); // the room nearest the boss rooms stays
  });
  it('no journal (a reload) or a raid left by hand: no strip, never a guess', () => {
    expect(routeCells(c, { ...base, won: true }, null)).toBeNull();
    expect(routeCells(c, { ...base, won: true, abandoned: true }, journal(base, {}))).toBeNull();
  });
  it('the one spend: the trap that hurt the party most, priced with what it leaves; none on a loss or when unaffordable', () => {
    const d = dungeonOf(c, n);
    const traps = d.tiles.map((t, i) => (t.kind === 'trap' ? i : -1)).filter(i => i >= 0);
    expect(traps.length).toBeGreaterThan(1);
    const [a, b] = traps as [number, number];
    const o = { ...base, won: true } as RaidOutcome;
    const j = journal(o, {}, { [a]: { times: 2, hp: 100 }, [b]: { times: 1, hp: 400 } });
    const rich = { ...c, gold: 1e9 };
    const s = raidSpend(rich, o, j)!;
    expect(s.gold).toBe(tileUpgradeCost(rich, n, b));
    expect(s.leaves).toBe(rich.gold - s.gold);
    expect(s.why).toBe('it fired once this raid');
    expect(dungeonOf(s.apply(rich), n).tiles[b]!.level).toBe(d.tiles[b]!.level + 1);
    expect(raidSpend(rich, { ...o, won: false }, j)).toBeNull();
    expect(raidSpend({ ...c, gold: 0 }, o, j)).toBeNull();
    expect(needsHold(60, 100)).toBe(true);
    expect(needsHold(50, 100)).toBe(false);
  });
  it('the replay while you save up: the most recent cleared, staffed dungeon below this one', () => {
    const r = replayPick(c, n)!;
    expect(r.n).toBeLessThan(n);
    expect(dungeonOf(c, r.n).cleared).toBe(true);
    expect(r.apply(c).raid?.dungeon).toBe(r.n);
    expect(replayPick(c, 1)).toBeNull();
  });
});

describe('the Statement behind redesignC', () => {
  it('a loss: Breached, the route strip, Why and the best fix with odds before and after; Do the fix leads, Retry is a link', async () => {
    setFeature('redesignC', true);
    const c = raidUntil(false);
    expect(journalForOutcome(c.lastOutcome!, c.seed)?.route).toBeTruthy();
    const { host } = await render(c);
    expect(host.querySelector('.pa-headline')!.textContent).toBe('Breached');
    expect(host.querySelectorAll('[data-route-strip] li').length).toBeGreaterThanOrEqual(4);
    expect(host.querySelector('[data-route-strip] li:last-child')!.getAttribute('data-route')).toBe('breached');
    expect(host.querySelector('[data-loss-why]')).toBeTruthy();
    const primaries = host.querySelectorAll('[data-dock-c] .v4-primary');
    expect(primaries).toHaveLength(1);
    expect(host.querySelector('[data-loss-fix="apply"]')).toBeTruthy(); // the seed's loss has a fix (8 h save)
    {
      expect(primaries[0]!.textContent).toContain('Do the fix');
      expect(host.querySelector('[data-best-fix-c]')).toBeTruthy();
      expect(host.querySelector('[data-odds-before-after]')?.textContent).toMatch(/\d+%/);
      const retry = host.querySelector<HTMLButtonElement>('[data-raid-again]')!;
      expect(retry.className).toContain('ds-btn--ghost');
      expect(retry.textContent).toMatch(/^Retry anyway/);
    }
    expect(host.querySelector('[data-replay-c]')?.textContent).toContain('While you save up');
    expect([...host.querySelectorAll('[data-dock-c] button')].map(b => b.textContent)).toContain('Back to the dungeon');
  });
  it('a win: the route strip and one spend tied to this raid as the primary, then Next raid and Back as links', async () => {
    setFeature('redesignC', true);
    const won = raidUntil(true);
    const c = { ...won, gold: 1e9 }; // so the spend is affordable whatever the seed
    const { host } = await render(c);
    expect(host.querySelector('.pa-headline')!.textContent).toBe('Repelled');
    expect(host.querySelector('[data-route-strip] li:last-child')!.getAttribute('data-route')).toBe('unreached');
    const spend = host.querySelector('[data-raid-spend]');
    expect(raidSpend(c, c.lastOutcome!, journalForOutcome(c.lastOutcome!, c.seed))).toBeTruthy(); // a trap fired on the seed's win
    {
      expect(spend).toBeTruthy();
      expect(spend!.textContent).toMatch(/^Upgrade /);
      expect(spend!.textContent).toMatch(/leaves .* this raid/);
      expect(host.querySelector('[data-raid-again]')!.textContent).toMatch(/^Next raid/);
    }
    expect(host.querySelectorAll('[data-dock-c] .v4-primary')).toHaveLength(1);
  });
  it('level-ups filed by the act that ended the raid show as one line; nothing pops up', async () => {
    setFeature('redesignC', true);
    const c = raidUntil(true);
    fileRaidNews(c.lastOutcome!, { levels: [{ name: 'Wedge', level: 7 }, { name: 'Wedge', level: 8 }, { name: 'Skab', level: 3 }] });
    const { host } = await render(c);
    expect(host.querySelector('[data-filed]')!.textContent).toBe('2 promotions filed: Wedge Lv 8, Skab Lv 3 · nothing pops up');
  });
  it('off: the Statement is as before (no strip, no new dock)', async () => {
    setFeature('redesignC', false);
    const c = raidUntil(false);
    const { host } = await render(c);
    expect(host.querySelector('[data-route-strip]')).toBeNull();
    expect(host.querySelector('[data-dock-c]')).toBeNull();
    expect(host.querySelector('.pa-headline')!.textContent).toBe('Escaped');
  });
});
