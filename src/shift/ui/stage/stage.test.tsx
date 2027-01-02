// @vitest-environment jsdom
// S5, M1 (docs/99): the battle stage, the offer cards and the shift report, rendered from engine state and a stage battle.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { choose, fight, newShift, pick, resolve, roll } from '../../engine/shift';
import { newProfile, settle } from '../../engine/save';
import type { CombatPort, CrewMember, ShiftState } from '../../engine/types';
import { BattleStage, MUTATION_RULES, mutationLabel, OfferCards, ShiftReport, campCards, mutationCard, reportRows, stageAt, type StageBattle } from './index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null, host: HTMLElement;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); });
afterEach(() => { reactAct(() => root?.unmount()); root = null; document.body.innerHTML = ''; vi.useRealTimers(); });
const render = (el: React.ReactElement) => reactAct(() => { root?.unmount(); root = createRoot(host); root.render(el); });
/** Play `ms` of the stage's timers, one act per tick (each beat is scheduled after the previous one renders). */
const run = (ms: number, tick = 50) => { for (let t = 0; t < ms; t += tick) reactAct(() => { vi.advanceTimersByTime(tick); }); };

const CREW = [
  { id: 'c1', kind: 'imp_marketing', level: 3, maxHp: 120 },
  { id: 'c2', kind: 'skeleton_clerk', level: 2, maxHp: 90 },
  { id: 'c3', kind: 'slime_intern', level: 2, maxHp: 80 },
];
/** A three-beat fight: the imp hits, the rogue hits back and Retaliate fires, the imp knocks the rogue out. */
const BATTLE: StageBattle = {
  units: [
    { id: 'c1', side: 'crew', name: 'Imp', kind: 'imp_marketing', maxHp: 120, slot: 0 },
    { id: 'e1', side: 'enemy', name: 'Rogue', kind: 'rogue', maxHp: 60, slot: 0 },
  ],
  winner: 'crew',
  events: [
    { i: 0, kind: 'start', text: 'Fight', hp: [120, 60], energy: [0, 0] },
    { i: 1, kind: 'action', actor: 'c1', target: 'e1', text: 'Imp attacks', hp: [120, 60] },
    { i: 2, kind: 'damage', actor: 'c1', target: 'e1', amount: 30, text: '−30', hp: [120, 30], energy: [40, 10] },
    { i: 3, kind: 'action', actor: 'e1', target: 'c1', text: 'Rogue attacks', hp: [120, 30] },
    { i: 4, kind: 'damage', actor: 'e1', target: 'c1', amount: 20, text: '−20', hp: [100, 30] },
    { i: 5, kind: 'damage', actor: 'c1', target: 'e1', amount: 12, text: 'Retaliate', hp: [100, 18], mutation: { id: 'retaliate', text: 'Retaliate −12' } },
    { i: 6, kind: 'action', actor: 'c1', target: 'e1', text: 'Imp attacks', hp: [100, 18] },
    { i: 7, kind: 'damage', actor: 'c1', target: 'e1', amount: 18, crit: true, text: '−18', hp: [100, 0], energy: [100, 20] },
    { i: 8, kind: 'ko', target: 'e1', text: 'Rogue is down', hp: [100, 0] },
    { i: 9, kind: 'end', text: 'Won', hp: [100, 0] },
  ],
};

describe('the battle stage', () => {
  it('plays the stream: bars follow HP and energy, floats show hits, the mutation flashes, then the verdict and Continue', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<BattleStage battle={BATTLE} kind="invasion" title="Invasion · lap 1 of 5" onDone={onDone} />);
    expect(host.querySelectorAll('.sh-fighter')).toHaveLength(2);
    expect(host.querySelector('[data-plate="e1"]')!.getAttribute('aria-label')).toBe('Rogue: 60 of 60 HP');
    reactAct(() => { vi.advanceTimersByTime(450); }); // beat 1 (start)
    reactAct(() => { vi.advanceTimersByTime(950); }); // beat 2: the imp hits for 30
    expect(host.querySelector('[data-unit="e1"] .sh-float')!.textContent).toBe('−30');
    expect(host.querySelector<HTMLElement>('[data-plate="c1"] .sh-bar-en > span')!.style.width).toBe('40%');
    reactAct(() => { vi.advanceTimersByTime(950); }); // beat 3: the rogue hits back and Retaliate fires
    expect(host.querySelector('[data-mutation="retaliate"]')!.textContent).toBe('Retaliate −12');
    expect(host.querySelector('[data-unit="e1"] .sh-float[data-tone="mut"]')!.textContent).toBe('Retaliate −12');
    expect(host.querySelector('[data-plate="e1"]')!.getAttribute('aria-label')).toBe('Rogue: 18 of 60 HP');
    expect(host.querySelector('[data-ended]')).toBeNull();
    run(5000);
    expect(host.querySelector('.sh-verdict')!.textContent).toBe('The gate held');
    expect(host.querySelector('[data-unit="e1"]')!.className).toContain('is-down');
    reactAct(() => { host.querySelector<HTMLButtonElement>('.sh-stage-end .sh-primary')!.click(); });
    expect(onDone).toHaveBeenCalledWith('crew');
  });
  it('Skip jumps to the simulated result (the same final HP), and 2× only shortens the gaps', () => {
    vi.useFakeTimers();
    render(<BattleStage battle={BATTLE} kind="raid" title="Raid" onDone={() => {}} />);
    reactAct(() => { host.querySelector<HTMLButtonElement>('[data-skip]')!.click(); });
    expect(host.querySelector('.sh-verdict')!.textContent).toBe('Raid repelled');
    expect(stageAt(BATTLE, BATTLE.events)).toEqual({ hp: [100, 0], energy: [100, 20] });
    expect(host.querySelector('[data-plate="e1"]')!.getAttribute('aria-label')).toBe('Rogue: 0 of 60 HP');
    const onDone = vi.fn();
    render(<BattleStage battle={{ ...BATTLE, winner: 'enemy' }} kind="invasion" title="x" speed={2} onDone={onDone} />);
    run(450 + 475 * 4 + 25); // 2×: 475 ms a beat (production beatDelay); 5 beats after the first
    expect(host.querySelector('.sh-verdict')).toBeNull();
    run(475 + 50);
    expect(host.querySelector('.sh-verdict')!.textContent).toBe('The gate fell');
  });
});

/** A long, even fight: two fighters a side trade 40 plain blows, then the crew finishes the heroes. */
function longFight(): StageBattle {
  const units = [
    { id: 'c1', side: 'crew' as const, name: 'Imp', kind: 'imp_marketing', maxHp: 400, slot: 0 },
    { id: 'c2', side: 'crew' as const, name: 'Clerk', kind: 'skeleton_clerk', maxHp: 400, slot: 1 },
    { id: 'e1', side: 'enemy' as const, name: 'Rogue', kind: 'rogue', maxHp: 400, slot: 0 },
    { id: 'e2', side: 'enemy' as const, name: 'Cleric', kind: 'cleric', maxHp: 400, slot: 1 },
  ];
  const hp = [400, 400, 400, 400], events: StageBattle['events'] = [{ i: 0, kind: 'start', text: 'Fight', hp: [...hp] }];
  const order = ['c1', 'e1', 'c2', 'e2'], foe: Record<string, string> = { c1: 'e1', c2: 'e2', e1: 'c1', e2: 'c2' };
  for (let k = 0; k < 40; k++) {
    const a = order[k % 4]!, t = foe[a]!, ti = units.findIndex(u => u.id === t);
    const amt = a.startsWith('c') ? 35 : 8;
    events.push({ i: events.length, kind: 'action', actor: a, target: t, text: 'attacks', hp: [...hp] });
    hp[ti] = Math.max(0, hp[ti]! - amt);
    events.push({ i: events.length, kind: 'damage', actor: a, target: t, amount: amt, text: `−${amt}`, hp: [...hp] });
  }
  for (const [ti, t] of [[2, 'e1'], [3, 'e2']] as const) {
    events.push({ i: events.length, kind: 'action', actor: 'c1', target: t, text: 'Imp finishes', hp: [...hp] });
    hp[ti] = 0;
    events.push({ i: events.length, kind: 'damage', actor: 'c1', target: t, amount: 200, text: '−200', hp: [...hp] });
    events.push({ i: events.length, kind: 'ko', target: t, text: 'down', hp: [...hp] });
  }
  events.push({ i: events.length, kind: 'end', text: 'Won', hp: [...hp] });
  return { units, events, winner: 'crew' };
}

describe('invasion pacing on the stage (Q3: 4×, about 12 s, Finish)', () => {
  it('the speed chip cycles 1× → 2× → 4× → 1× and tells the shell', () => {
    const onSpeed = vi.fn();
    render(<BattleStage battle={BATTLE} kind="invasion" title="x" onSpeed={onSpeed} onDone={() => {}} />);
    const chip = () => host.querySelector<HTMLButtonElement>('[data-speed]')!;
    expect(chip().textContent).toBe('1×');
    for (const want of ['2×', '4×', '1×']) { reactAct(() => { chip().click(); }); expect(chip().textContent).toBe(want); }
    expect(onSpeed.mock.calls.map(c => c[0])).toEqual([2, 4, 1]);
    render(<BattleStage battle={BATTLE} kind="invasion" title="x" speed={4} onDone={() => {}} />);
    expect(chip().textContent).toBe('4×'); // follows the shell's speed
  });
  it('a 44-beat invasion plays in about 12 s at 1× with summary beats, and a raid keeps every beat', () => {
    vi.useFakeTimers();
    const b = longFight();
    render(<BattleStage battle={b} kind="invasion" title="x" onDone={() => {}} />);
    let sawSummary = false;
    for (let t = 0; t < 12_000 && !host.querySelector('.sh-verdict'); t += 50) {
      reactAct(() => { vi.advanceTimersByTime(50); });
      if (host.querySelector('[data-summary]')) sawSummary = true;
    }
    expect(host.querySelector('.sh-verdict')!.textContent).toBe('The gate held');
    expect(sawSummary).toBe(true);
    expect(host.querySelector('[data-plate="e2"]')!.getAttribute('aria-label')).toBe('Cleric: 0 of 400 HP');
    render(<BattleStage battle={b} kind="raid" title="x" onDone={() => {}} />);
    run(12_000);
    expect(host.querySelector('.sh-verdict')).toBeNull(); // a raid (the board's skirmish, not a stage fight) stays uncapped
  });
  it('Finish appears once the heroes cannot come back and jumps to the verdict; Skip is there all along', () => {
    vi.useFakeTimers();
    render(<BattleStage battle={longFight()} kind="invasion" title="x" capMs={0} onDone={() => {}} />);
    expect(host.querySelector('[data-skip]')).not.toBeNull();
    run(450 + 950 * 20);
    expect(host.querySelector('[data-finish]')).toBeNull(); // still even
    run(950 * 17); // 18 crew blows in: the heroes are under a quarter of their HP
    const finish = host.querySelector<HTMLButtonElement>('[data-finish]')!;
    expect(finish.textContent).toBe('Finish');
    reactAct(() => { finish.click(); });
    expect(host.querySelector('.sh-verdict')!.textContent).toBe('The gate held');
    expect(host.querySelector('[data-finish]')).toBeNull();
  });
});

it('the flash is short whatever text the adapter sends: name and amount, else a short text, else the name', () => {
  const e = { i: 0, kind: 'damage' as const, amount: 12, text: '', hp: [] };
  expect(mutationLabel({ ...e, mutation: { id: 'retaliate', text: 'Attackers take 30% of the damage they deal back.' } })).toBe('Retaliate −12');
  expect(mutationLabel({ ...e, kind: 'heal', amount: 9, mutation: { id: 'siphon', text: 'x' } })).toBe('Siphon +9');
  expect(mutationLabel({ ...e, kind: 'status', amount: undefined, mutation: { id: 'livewire', text: 'Live wire +40 energy' } })).toBe('Live wire +40 energy');
  expect(mutationLabel({ ...e, kind: 'shield', amount: undefined, mutation: { id: 'thickhide', text: 'Begin every fight with a shield worth 20% of max HP.' } })).toBe('Thick hide');
});

describe('the offer cards', () => {
  const crew: CrewMember[] = CREW.map((c, i) => ({ ...c, hp: i === 0 ? 50 : c.maxHp, energy: 0, ...(i === 2 ? { down: true, hp: 0 } : {}) }));
  it('each mutation states what it does for this crew, with the engine table\'s numbers', () => {
    expect(mutationCard('thickhide', crew).rule).toBe(MUTATION_RULES.thickhide.text);
    expect(mutationCard('thickhide', crew).forCrew).toMatch(/behind a 24 HP shield; 42 across the crew\.$/); // 20% of 120 and of 90; the fallen slime gets none
    expect(mutationCard('regrow', crew).forCrew).toMatch(/regrows ~7 HP a round\.$/); // 6% of 120
    expect(mutationCard('frenzy', crew).forCrew).toBe("About 1 in 4 of your crew's attacks lands twice.");
    expect(mutationCard('livewire', crew).forCrew).toBe('2 monsters open every fight with +40 energy.');
    expect(mutationCard('siphon', crew).forCrew).toMatch(/\(50\/120 HP\) heals 22% of every hit it lands, starting now\.$/);
  });
  it('the camp: the recruit with its level and HP, and rest with what it restores and who it revives', () => {
    // the offer carries the recruit's numbers (production HP, fixed when the offer is made): the card quotes them
    const cards = campCards({ kind: 'camp', options: ['recruit', 'rest'], recruit: 'goblin_shaman', recruitLevel: 3, recruitMaxHp: 117 }, crew);
    expect(cards[0]!.rule).toBe('Lv 3 · 117 HP joins the crew.');
    // an offer saved before: the same fallback pick uses
    expect(campCards({ kind: 'camp', options: ['recruit'], recruit: 'goblin_shaman' }, crew)[0]!.rule).toBe('Lv 3 · 96 HP joins the crew.');
    expect(cards[0]!.tag).toBe('Temporary ally');
    expect(cards[1]!.forCrew).toBe('Revives 1 and restores about 31 HP.');
  });
  it('the recruit joins with exactly the HP its card quotes (the engine\'s pick reads the same offer)', () => {
    const base = newShift({ boardId: 'hollows', crew: CREW, seed: 'camp' });
    for (const offer of [{ kind: 'camp' as const, options: ['recruit' as const, 'rest' as const], recruit: 'goblin_shaman', recruitLevel: 3, recruitMaxHp: 117 },
      { kind: 'camp' as const, options: ['recruit' as const, 'rest' as const], recruit: 'goblin_shaman' }]) {
      const card = campCards(offer, base.crew)[0]!;
      const joined = pick({ ...base, phase: { t: 'offer', at: 'a2', offer } }, 0).crew.at(-1)!;
      expect(card.rule).toBe(`Lv ${joined.level} · ${joined.maxHp} HP joins the crew.`);
    }
  });
  it('one tap picks, in the engine order', () => {
    const onPick = vi.fn();
    render(<OfferCards offer={{ kind: 'mutation', options: ['siphon', 'retaliate'] }} crew={crew} onPick={onPick} />);
    const cards = host.querySelectorAll<HTMLButtonElement>('.sh-card');
    expect([...cards].map(c => c.dataset.card)).toEqual(['siphon', 'retaliate']);
    reactAct(() => { cards[1]!.click(); });
    expect(onPick).toHaveBeenCalledWith(1);
  });
});

describe('the shift report', () => {
  /** A stub combat: the crew wins every fight and keeps its HP. */
  const win: CombatPort = { fight: crew => ({ won: true, crew: crew.map(c => ({ id: c.id, hp: c.hp, energy: 50 })), log: [] }) };
  function playShift(): ShiftState {
    let s = newShift({ boardId: 'hollows', crew: CREW, seed: 'report' });
    for (let i = 0; i < 400 && s.phase.t !== 'report'; i++) {
      const p = s.phase;
      s = p.t === 'ready' ? roll(s) : p.t === 'fork' ? choose(s, 1) : p.t === 'landed' ? resolve(s) : p.t === 'offer' ? pick(s, 0) : p.t === 'battle' ? fight(s, win) : s;
    }
    return s;
  }
  it('cleared: rolls, gates, banked Gold and ore, XP with level-ups, what expires, and the three actions', () => {
    const s = playShift();
    expect(s.phase).toEqual({ t: 'report', won: true });
    const before = newProfile();
    const rows = reportRows(s, before);
    expect(rows.length).toBe(3);
    expect(rows.every(r => r.to >= r.from)).toBe(true);
    const onAnother = vi.fn(), onPrep = vi.fn(), onInspect = vi.fn();
    render(<ShiftReport state={s} before={before} onAnother={onAnother} onPrep={onPrep} onInspect={onInspect} />);
    expect(host.querySelector('.sh-report-title')!.textContent).toBe('Stage cleared');
    expect(host.querySelector('[data-gold]')!.textContent).toBe(`+${s.earned.gold}`);
    expect(host.querySelector('.sh-report-facts')!.textContent).toContain(`Gates held5/5`);
    expect(host.querySelector('.sh-report-facts')!.textContent).toContain(`Rolls${s.rolls}`);
    expect(host.querySelectorAll('[data-level-up]').length).toBe(rows.filter(r => r.to > r.from).length);
    expect(host.querySelector('[data-expire]')!.textContent).toMatch(/Mutations and temporary allies last one shift/);
    reactAct(() => { host.querySelector<HTMLButtonElement>('[data-another]')!.click(); host.querySelector<HTMLButtonElement>('[data-prep]')!.click(); host.querySelector<HTMLButtonElement>('[data-inspect]')!.click(); });
    expect([onAnother, onPrep, onInspect].map(f => f.mock.calls.length)).toEqual([1, 1, 1]);
    // the report reads the profile before banking: after settle, the same shift shows no further level-ups
    expect(reportRows(s, settle(before, s)).every(r => r.from >= rows.find(x => x.kind === r.kind)!.to)).toBe(true);
  });
  it('fell: the headline says so and Inspect hides without a recorded fight', () => {
    const lose: CombatPort = { fight: crew => ({ won: false, crew: crew.map(c => ({ id: c.id, hp: 0, energy: 0 })), log: [] }) };
    let s = newShift({ boardId: 'hollows', crew: CREW, seed: 'fell' });
    for (let i = 0; i < 400 && s.phase.t !== 'report'; i++) {
      const p = s.phase;
      s = p.t === 'ready' ? roll(s) : p.t === 'fork' ? choose(s, 0) : p.t === 'landed' ? resolve(s) : p.t === 'offer' ? pick(s, 0) : p.t === 'battle' ? fight(s, lose) : s;
    }
    render(<ShiftReport state={s} before={newProfile()} onAnother={() => {}} onPrep={() => {}} />);
    expect(host.querySelector('.sh-report-title')!.textContent).toBe('The gate fell');
    expect(host.querySelector('[data-inspect]')).toBeNull();
  });
});
