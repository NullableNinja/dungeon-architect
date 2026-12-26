// @vitest-environment jsdom
// Live events, stream E3b: the rotation mini-game screens. Each shows the engine's outcome (it never draws its own),
// spends exactly one ticket per play through onPlay, ends on a payoff banner naming the tier, and prints the table.
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GAMES, vending, type GameCtx, type GameId, PRIZE_NAME } from '../src/v04/engine/liveEvents/events';
import { PartyFloorGame } from '../src/v04/ui/liveEvents/games/PartyFloorGame';
import { ExpenseReportsGame } from '../src/v04/ui/liveEvents/games/ExpenseReportsGame';
import { BudgetWheelGame, spinTo } from '../src/v04/ui/liveEvents/games/BudgetWheelGame';
import { VendingGame } from '../src/v04/ui/liveEvents/games/VendingGame';
import { EnvelopeReveal } from '../src/v04/ui/liveEvents/games/EnvelopeReveal';
import { CasualFridayBanner } from '../src/v04/ui/liveEvents/games/CasualFridayBanner';
import { onSfx } from '../src/v04/ui/sound';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const ctx: GameCtx = { companySeed: 'ui-e3b', instance: 'x@1', localDay: 20460, flashes: [] };
let host: HTMLDivElement, root: Root;
beforeEach(() => { vi.useFakeTimers(); host = document.createElement('div'); document.body.append(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); vi.useRealTimers(); });

/** An onPlay that runs the real engine and counts calls. */
function engine(id: GameId, c = ctx) {
  let s = GAMES[id].init(c); const calls: any[] = [];
  const onPlay = vi.fn(() => { const r = GAMES[id].play(s, c); s = r.s; calls.push(r); return r; });
  return { onPlay, calls };
}
const press = async (sel: string) => { await act(async () => { (host.querySelector(sel) as HTMLElement).click(); }); };
const run = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };

describe('mini-game screens', () => {
  it('The Party Floor: one roll spends one ticket, hops to the engine\'s space, and pays on a banner', async () => {
    const e = engine('party_floor');
    act(() => root.render(<PartyFloorGame tickets={5} R={1000} onPlay={e.onPlay} />));
    expect(host.querySelectorAll('.eg-space')).toHaveLength(20);
    expect(host.textContent).toContain('Prize table');
    await press('.eg-btn--primary');
    expect(e.onPlay).toHaveBeenCalledTimes(1);
    await run(15_000);
    const play = e.calls[0].play;
    const pawnAt = [...host.querySelectorAll('.eg-space')].findIndex((el) => el.querySelector('.eg-pawn'));
    expect(pawnAt).toBe(play.pos);
    expect(host.querySelector('.eg-result')).not.toBeNull();
  });
  it('Roll ×5 plays five tickets back to back and sums them', async () => {
    const e = engine('party_floor');
    act(() => root.render(<PartyFloorGame tickets={9} R={1000} onPlay={e.onPlay} />));
    await press('.eg-btn--secondary');
    await run(80_000);
    expect(e.onPlay).toHaveBeenCalledTimes(5);
    expect(host.querySelector('.eg-result-note')!.textContent).toBe('5 rolls');
  });
  it('Expense Reports: Reveal all uncovers the dealt card and stamps the tier', async () => {
    const e = engine('expense_reports');
    act(() => root.render(<ExpenseReportsGame tickets={3} R={1000} onPlay={e.onPlay} />));
    await press('.eg-btn--primary');
    expect(host.querySelectorAll('.eg-box')).toHaveLength(9);
    expect(host.querySelectorAll('.eg-foil')).toHaveLength(9);
    const reveal = [...host.querySelectorAll('button')].find((b) => b.textContent === 'Reveal all')!;
    await act(async () => { reveal.click(); });
    await run(5000);
    expect(host.querySelectorAll('.eg-foil')).toHaveLength(0);
    const tier = e.calls[0].play.tier;
    expect(host.querySelector('.eg-result-stamp')!.textContent).toBe(PRIZE_NAME[tier as 'small']);
    expect(host.querySelectorAll('.eg-box.is-win')).toHaveLength(3);
    expect(e.onPlay).toHaveBeenCalledTimes(1);
  });
  it('Expense Reports: tapping boxes until the triple shows finishes the card', async () => {
    const e = engine('expense_reports');
    act(() => root.render(<ExpenseReportsGame tickets={3} R={1000} onPlay={e.onPlay} />));
    await press('.eg-btn--primary');
    for (const i of e.calls[0].play.win) await act(async () => { (host.querySelectorAll('.eg-box')[i] as HTMLElement).click(); });
    await run(1000);
    expect(host.querySelector('.eg-result')).not.toBeNull();
  });
  it('The Budget Wheel lands the engine\'s stop under the pointer', async () => {
    expect(((spinTo(0, 0.25, 3) % 360) + 360) % 360).toBe(270);
    const e = engine('budget_wheel');
    act(() => root.render(<BudgetWheelGame tickets={2} R={1000} onPlay={e.onPlay} />));
    expect(host.querySelectorAll('.eg-seg')).toHaveLength(20);
    await press('.eg-btn--primary');
    await run(8000);
    const lit = host.querySelector('.eg-seg.is-lit');
    expect(lit).not.toBeNull();
    expect(lit!.getAttribute('class')).toContain(`eg-seg--${e.calls[0].play.tier}`);
  });
  it('the Vending Machine stops its reels on the dealt symbols; the free pull spends no ticket', async () => {
    const cf: GameCtx = { ...ctx, flashes: ['casual_friday'] };
    let s = vending.init(cf); const onPlay = vi.fn(() => null);
    const onFreePull = vi.fn(() => { const r = vending.pull(s, cf, true); s = r.s; return r; });
    const heard: string[] = []; const off = onSfx((x) => heard.push(x));
    act(() => root.render(<VendingGame tickets={0} R={1000} onPlay={onPlay} freeReady onFreePull={onFreePull} />));
    expect((host.querySelector('.eg-btn--primary') as HTMLButtonElement).disabled).toBe(true);
    await press('.eg-btn--free');
    await run(6000);
    off();
    expect(onPlay).not.toHaveBeenCalled(); expect(onFreePull).toHaveBeenCalledTimes(1);
    expect(host.querySelector('.eg-result-note')!.textContent).toContain('Free pull');
    expect(heard.filter((x) => x === 'reel_stop')).toHaveLength(3);
  });
  it('Petty Cash envelopes: pick one, all three turn over, the stub shows on its envelope', async () => {
    const pick = vi.fn();
    act(() => root.render(<EnvelopeReveal envelopes={[{ tier: 'small', gold: 10 }, { tier: 'large', gold: 90 }, { tier: 'medium', gold: 30 }]} stubAt={2} onPick={pick} />));
    await press('.eg-envelope:nth-child(2)');
    await run(3000);
    expect(pick).toHaveBeenCalledWith(1);
    expect(host.querySelectorAll('.eg-envelope.is-open')).toHaveLength(3);
    expect(host.querySelectorAll('.eg-envelope')[2]!.textContent).toContain('+1 stub');
  });
  it('Casual Friday strip: live, Rain Check, or nothing', () => {
    act(() => root.render(<CasualFridayBanner live={false} />));
    expect(host.innerHTML).toBe('');
    act(() => root.render(<CasualFridayBanner live hoursLeft={30} />));
    expect(host.textContent).toContain('Multiplier ×5 costs 2');
    const rc = vi.fn();
    act(() => root.render(<CasualFridayBanner live={false} rainCheck onRainCheck={rc} />));
    act(() => { (host.querySelector('button') as HTMLElement).click(); });
    expect(rc).toHaveBeenCalled();
  });
});

import { GameRoom } from '../src/v04/ui/liveEvents/games/GameRoom';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import * as LE from '../src/v04/engine/liveEvents';

describe('GameRoom: the week\'s game on the company', () => {
  it('plays through act: one ticket spent, gold paid, the screen shows the paid outcome', async () => {
    LE.setRewardUnit({ gold: () => 1000, souls: () => 10 });
    let company: CompanyState = { ...newCompany('room', 0), liveEvents: { ...LE.newLiveEvents(LE.dayNumber('2027-01-12')!), instance: 'performance_review@2', tickets: 3 } };
    const render = () => act(() => root.render(<GameRoom company={company} act={(fn) => { company = fn(company); render(); }} />));
    render();
    await run(10); // the lazy screen
    expect(host.querySelector('.eg--scratch')).not.toBeNull();
    const gold0 = company.gold;
    await press('.eg-btn--primary');
    expect(company.liveEvents!.tickets).toBe(2);
    expect(company.liveEvents!.counts.games).toBe(1);
    expect(company.gold).toBeGreaterThan(gold0);
    expect(host.querySelectorAll('.eg-box')).toHaveLength(9);
    LE.setRewardUnit(null);
  });
});
