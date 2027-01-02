// @vitest-environment jsdom
// S5, M5: the roster screens over H1's engine: every action states its exact change and Gold cost, and does exactly that.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BLACKSMITH, TRAINING } from '../engine/content';
import { gearStats } from '../engine/blacksmith';
import { trainingBonus, trainingPrice } from '../engine/training';
import type { RosterState } from '../engine/types';
import { Blacksmith, EvolutionPicker, TrainingScreen, UnitCard, cardView, engineRosterActions, evolutionView, smithView, trainingView } from './index';
import { sampleRoster } from './sample';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null, host: HTMLElement;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); });
afterEach(() => { reactAct(() => root?.unmount()); root = null; document.body.innerHTML = ''; });
const render = (el: React.ReactElement) => reactAct(() => { root?.unmount(); root = createRoot(host); root.render(el); });
const q = <T extends Element = HTMLElement>(s: string) => host.querySelector<T>(s)!;
const click = (s: string) => reactAct(() => { q<HTMLButtonElement>(s).click(); });
/** A live harness: the screen re-renders on the engine's new state, like a shell would. */
function live(make: (r: RosterState, a: ReturnType<typeof engineRosterActions>) => React.ReactElement, start = sampleRoster()) {
  let r = start;
  const actions = engineRosterActions(() => r, next => { r = next; root!.render(make(r, actions)); }); // inside the click's act
  render(make(r, actions));
  return { get: () => r };
}

describe('the unit card', () => {
  it('a hero: level and XP, rarity, job and mastery, three gear slots with tiers, the faction\'s training', () => {
    const r = sampleRoster(), c = cardView(r, 'h2')!;
    expect(c).toMatchObject({ name: 'Rogue', level: 7, rarity: 'common', job: { name: 'Duelist', rank: 2, toInherit: 6 }, training: { atkPct: 4, defPct: 0, hpPct: 2 } });
    expect(c.xp).toEqual({ into: 20, span: 70 });
    expect(c.gear.map(g => [g.slot, g.item?.name, g.item?.tier])).toEqual([['weapon', 'Starter blade', 1], ['armor', 'Starter vest', 1], ['trinket', 'Starter charm', 1]]);
    render(<UnitCard roster={r} id="h2" onGear={() => {}} />);
    expect(q('[data-level]').textContent).toBe('Level 7');
    expect(q('[data-job]').textContent).toBe('Job: Duelist · mastery rank 2 · 6 XP to inherit its trait');
    expect(q('[data-mastery]').textContent).toBe('Mastery: Duelist rank 2 · Vanguard rank 1');
    expect(q('[data-training]').textContent).toBe('Training (all heroes): Attack +4% · HP +2%'); // +0% parts left out (K1's walk)
    expect(q('[data-gear]').textContent).toBe('Gear: Starter blade I · Starter vest I · Starter charm I'); // one line a card
    expect(q('[data-slot="weapon"] button').getAttribute('title')).toBe('Weapon: Attack +2 · Magic +2');
  });
  it('a monster: its form and the way into its evolution branches', () => {
    render(<UnitCard roster={sampleRoster()} id="m2" onEvolve={() => {}} />);
    expect(q('[data-form]').textContent).toBe('Form: Base form · Evolution');
    expect(host.querySelector('[data-job]')).toBeNull();
    expect(host.querySelector('[data-training]')).toBeNull(); // the monsters have no training yet: no "+0%" line
  });
});

describe('the Blacksmith', () => {
  it('upgrade states the exact stat change and Gold, then does exactly that', () => {
    const h = live((r, a) => <Blacksmith roster={r} actions={a} selected="s-h2-starter_blade" />);
    const before = h.get(), price = BLACKSMITH.levelPrice(1);
    expect(q('[data-upgrade]').textContent).toBe(`To tier 2 · ${price} Gold Attack 2 → 2.6 · Magic 2 → 2.6`);
    click('[data-upgrade]');
    const g = h.get().gear.find(x => x.uid === 's-h2-starter_blade')!;
    expect(g.level).toBe(2);
    expect(gearStats(g)).toEqual({ atk: 2.6, mag: 2.6 }); // L-13: +30% of base a level (H1 fh-h1-030)
    expect(h.get().gold).toBe(before.gold - price);
    expect(q('[data-said]').textContent).toBe(`Starter blade is tier 2: Attack 2 → 2.6 · Magic 2 → 2.6 (−${price} Gold).`);
    expect(q('[data-wallet]').textContent).toBe(`${(before.gold - price).toLocaleString('en-US')} Gold`);
  });
  it('merge: a spare duplicate raises the grade, with the change; an equipped piece says why it cannot', () => {
    const r = sampleRoster(), [a, b] = r.gear.filter(g => g.id === 'audit_gloves');
    const v = smithView(r, a!.uid)!;
    expect(v.merges).toHaveLength(1);
    expect(v.merges[0]!.text).toBe('Attack 8 → 10');
    const h = live((s, act) => <Blacksmith roster={s} actions={act} selected={a!.uid} />);
    click(`[data-merge="${b!.uid}"]`);
    expect(h.get().gear.filter(g => g.id === 'audit_gloves')).toEqual([expect.objectContaining({ uid: a!.uid, grade: 2 })]);
    expect(h.get().gold).toBe(r.gold); // merging is free
    expect(smithView(r, 's-h1-starter_blade')!.mergeNote).toBe('Take it off to merge a duplicate into it.');
  });
  it('equip: each fitting unit with the change against what it wears; hero-only gear never offers a monster', () => {
    const r = sampleRoster(), gloves = r.gear.find(g => g.id === 'audit_gloves')!;
    const v = smithView(r, gloves.uid)!;
    expect(v.equip.every(e => e.owner.startsWith('h'))).toBe(true);
    expect(v.equip.find(e => e.owner === 'h2')!.text).toBe('Attack 2 → 8 · Magic 2 → 0');
    const h = live((s, act) => <Blacksmith roster={s} actions={act} selected={gloves.uid} />);
    click('[data-equip="h2"]');
    expect(h.get().gear.find(g => g.uid === gloves.uid)!.owner).toBe('h2');
    expect(h.get().gear.find(g => g.uid === 's-h2-starter_blade')!.owner).toBeNull();
    expect(q('[data-wearing="h2"]').textContent).toContain('wearing it');
    const parachute = r.gear.find(g => g.id === 'golden_parachute')!;
    expect(smithView(r, parachute.uid)!.equip.some(e => e.owner.startsWith('m'))).toBe(true); // 'any' gear fits monsters
  });
  it('an upgrade the wallet cannot pay is shown with the shortfall and stays off', () => {
    live((r, a) => <Blacksmith roster={r} actions={a} selected="s-h2-starter_blade" />, { ...sampleRoster(), gold: 10 });
    const b = q<HTMLButtonElement>('[data-upgrade]');
    expect(b.disabled).toBe(true);
    expect(b.textContent).toContain(`Needs ${BLACKSMITH.levelPrice(1) - 10} Gold more`);
  });
});

describe('training', () => {
  it('the three tracks with this cycle\'s pips, the rank and cycle, and one upgrade at its exact price and percent', () => {
    const r = sampleRoster(), t = trainingView(r, 'hero');
    expect(t.tracks.map(k => [k.track, k.count, k.pct])).toEqual([['atk', 4, 4], ['def', 0, 0], ['hp', 2, 2]]);
    const h = live((s, a) => <TrainingScreen roster={s} actions={a} />);
    expect(q('[data-cycle]').textContent).toBe('Rank 1 · cycle 1 of 1 · 0 boosts earned');
    const price = trainingPrice(r, 'hero');
    expect(q('[data-train="def"]').textContent).toBe(`Defense +1% · ${price.toLocaleString('en-US')} Gold Defense 0% → 1% for every hero`);
    click('[data-train="def"]');
    expect(trainingBonus(h.get(), 'hero').defPct).toBe(1);
    expect(h.get().gold).toBe(r.gold - price);
    expect(q('[data-track="def"] .ro-pips').getAttribute('aria-label')).toBe(`1 of ${TRAINING.perTrack} this cycle`);
  });
  it('the Monsters tab trains the monster faction', () => {
    const h = live((s, a) => <TrainingScreen roster={s} actions={a} />);
    click('.ro-tab:nth-child(2)');
    click('[data-train="atk"]');
    expect(trainingBonus(h.get(), 'monster').atkPct).toBe(1);
    expect(trainingBonus(h.get(), 'hero').atkPct).toBe(4);
  });
});

describe('the evolution picker', () => {
  it('branches with their unlock level: locked below it, then evolve, then switch back and forth', () => {
    const r = sampleRoster();
    expect(evolutionView(r, 'm1')!.branches.map(b => [b.name, b.state, b.why])).toEqual([
      ['Goblin brute', 'locked', 'Unlocks at level 10 (now 6)'], ['Goblin scout', 'locked', 'Unlocks at level 10 (now 6)']]);
    const h = live((s, a) => <EvolutionPicker roster={s} id="m2" actions={a} />);
    expect(q('[data-evolve-to="magma_slime"]').textContent).toBe('Evolve to Magma slime · free Attack +15%; the other forms stay open to switch');
    click('[data-evolve-to="magma_slime"]');
    expect(h.get().monsters.find(m => m.id === 'm2')).toMatchObject({ form: 'magma_slime', forms: ['magma_slime'] });
    expect(q('[data-branch="magma_slime"]').getAttribute('data-state')).toBe('current');
    click('[data-base]');
    expect(h.get().monsters.find(m => m.id === 'm2')!.form).toBeNull();
    click('[data-switch="magma_slime"]');
    expect(h.get().monsters.find(m => m.id === 'm2')!.form).toBe('magma_slime');
  });
});

it('every cost on every screen is adventure Gold; Revenue never appears', () => {
  const r = sampleRoster();
  for (const el of [<Blacksmith roster={r} actions={engineRosterActions(() => r, () => {})} selected="s-h2-starter_blade" />, <TrainingScreen roster={r} actions={engineRosterActions(() => r, () => {})} />]) {
    render(el);
    expect(host.textContent).toMatch(/Gold/);
    expect(host.textContent).not.toMatch(/Revenue|\$/);
  }
});

describe('refusals say why (H1\'s applyRoster reasons)', () => {
  it('a refused action shows the engine\'s reason in the status line and changes nothing', () => {
    // The screen drew a full wallet; by the tap the wallet is empty (another tab spent it): the engine refuses.
    const shown = sampleRoster(); let r: RosterState = { ...shown, gold: 0 };
    const actions = engineRosterActions(() => r, n => { r = n; });
    render(<Blacksmith roster={shown} actions={actions} selected="s-h2-starter_blade" />);
    click('[data-upgrade]');
    expect(q('[data-said]').textContent).toBe('Not enough Gold.');
    expect(r.gold).toBe(0);
    render(<TrainingScreen roster={shown} actions={actions} />);
    click('[data-train="def"]');
    expect(q('[data-said]').textContent).toBe('Not enough Gold.');
  });
  it('H1\'s rosterActions (booleans) fits the screens as it is; a refusal then reads "Nothing changed."', async () => {
    const { rosterActions } = await import('../shell');
    const shown = sampleRoster(); let r: RosterState = { ...shown, gold: 0 };
    render(<Blacksmith roster={shown} actions={rosterActions(() => r, n => { r = n; })} selected="s-h2-starter_blade" />);
    click('[data-upgrade]');
    expect(q('[data-said]').textContent).toBe('Nothing changed.');
  });
});

describe('equip: only real upgrades are primary (Q3\'s roster pass)', () => {
  it('a no-change or trade-off equip is a quiet action under "Equip on someone else"; a real gain is primary', () => {
    // h2's starter blade at tier 2: every other unit wears a tier-1 blade (a real gain); identical blades (no change) don't exist.
    let r = sampleRoster(); r = engineApply(r, 's-h2-starter_blade');
    const v = smithView(r, 's-h2-starter_blade')!;
    expect(v.equip.filter(e => !e.wearing).every(e => e.gain === 'up')).toBe(true);
    const same = smithView(sampleRoster(), 's-h2-starter_blade')!; // tier 1 onto units wearing tier 1: no change
    expect(same.equip.filter(e => !e.wearing).every(e => e.gain === 'same')).toBe(true);
    const gloves = sampleRoster().gear.find(g => g.id === 'audit_gloves')!;
    expect(smithView(sampleRoster(), gloves.uid)!.equip.find(e => e.owner === 'h2')!.gain).toBe('trade'); // Attack up, Magic down
    render(<Blacksmith roster={sampleRoster()} actions={engineRosterActions(() => sampleRoster(), () => {})} selected="s-h2-starter_blade" />);
    expect(host.querySelectorAll('.ro-action[data-equip]:not(.ro-quiet)')).toHaveLength(0);
    expect(q('[data-no-upgrade]').textContent).toBe("Nobody's stats would go up with this item.");
    expect(q('[data-equip-more] summary').textContent).toBe(`Show others (${same.equip.filter(e => !e.wearing).length})`); // the starter blade fits heroes and monsters
    render(<Blacksmith roster={sampleRoster()} actions={engineRosterActions(() => sampleRoster(), () => {})} selected={gloves.uid} />);
    expect(q('[data-no-upgrade]').textContent).toBe('No clear upgrade: each swap trades one stat for another.');
    expect(q('[data-equip-more] summary').textContent).toBe('Show other heroes (4)'); // the gloves are hero-only
    render(<Blacksmith roster={r} actions={engineRosterActions(() => r, () => {})} selected="s-h2-starter_blade" />);
    expect(host.querySelectorAll('.ro-action[data-equip]:not(.ro-quiet)').length).toBe(v.equip.filter(e => !e.wearing).length);
    expect(host.querySelector('[data-equip-more]')).toBeNull();
  });
});
function engineApply(r: RosterState, uid: string): RosterState { let s = r; engineRosterActions(() => s, n => { s = n; }).upgrade(uid); return s; }
