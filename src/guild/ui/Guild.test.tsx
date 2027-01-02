// @vitest-environment jsdom
// M4 Guild groundwork (DESIGN §7; S2): the formation places by tap (and swaps, and benches), the dispatch card shows
// the route, odds, return time and repeat chips and sends only a full party, and the tactics list edits by chips (no
// selects), reorders, toggles, duplicates, and previews the firing rule with DESIGN §7.5's example.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DispatchCard, destinationLabel, dropText, returnText } from './DispatchCard';
import { PartyFormation } from './PartyFormation';
import { TacticsRules } from './TacticsRules';
import { ReturnBeat } from './ReturnBeat';
import { CONDITIONS, DESTINATIONS, EMPTY_PARTY, PRESETS, ROSTER, SAMPLE, SAMPLE_RETURN, STARTER_PARTY, TARGETS, firing, oddsOf, statsOf, swapDelta } from './stub';
import type { Party } from './types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); });
const q = (sel: string) => host.querySelector<HTMLElement>(sel)!;
const tap = (sel: string) => reactAct(() => q(sel).click());

describe('party formation', () => {
  const draw = (party: Party) => { const onChange = vi.fn(); reactAct(() => root.render(<PartyFormation roster={ROSTER} party={party} onChange={onChange} />)); return onChange; };
  it('tap an adventurer, then a place: they go there', () => {
    const onChange = draw(EMPTY_PARTY);
    tap('[data-adventurer="a4"]');
    expect(q('[data-adventurer="a4"]').getAttribute('aria-pressed')).toBe('true');
    tap('[data-place="front-1"]');
    expect(onChange).toHaveBeenLastCalledWith({ front: [null, 'a4'], back: [null, null] });
  });
  it('a placed adventurer moves to another place, swapping with whoever is there; tapped twice, back to the bench', () => {
    const onChange = draw(STARTER_PARTY);
    tap('[data-place="front-0"]'); tap('[data-place="back-1"]');
    expect(onChange).toHaveBeenLastCalledWith({ front: ['a3', 'a6'], back: ['a2', 'a1'] });
    tap('[data-place="back-0"]'); tap('[data-place="back-0"]');
    expect(onChange).toHaveBeenLastCalledWith({ front: ['a1', 'a6'], back: [null, 'a3'] });
  });
  it('every place is a named button; the bench lists only who is not placed', () => {
    draw(STARTER_PARTY);
    expect(q('[data-place="front-0"]').getAttribute('aria-label')).toBe('Knight · Lv 6, front row, place 1');
    expect([...host.querySelectorAll<HTMLElement>('[data-adventurer]')].map(e => e.dataset.adventurer)).toEqual(['a4', 'a5']);
  });
});

describe('one place per hero (L-18)', () => {
  it('a hero on an Expedition is greyed out on the bench, says when they\'re back, and can\'t be picked', () => {
    const onChange = vi.fn();
    reactAct(() => root.render(<PartyFormation roster={ROSTER} party={STARTER_PARTY} onChange={onChange} busy={{ a4: { what: 'On an Expedition', backInMin: 12 } }} />));
    const card = q('[data-adventurer="a4"]');
    expect(card.tagName).toBe('DIV'); expect(card.dataset.busy).toBe('true');
    expect(card.textContent).toContain('On an Expedition · back in 12 min');
    expect(card.getAttribute('aria-label')).toBe('Rogue · Lv 4: On an Expedition · back in 12 min');
    reactAct(() => card.click()); tap('[data-place="front-1"]');
    expect(onChange).not.toHaveBeenCalledWith(expect.objectContaining({ front: ['a1', 'a4'] }));
    expect(q('[data-adventurer="a5"]').tagName).toBe('BUTTON'); // the others stay selectable
  });
  it('a busy hero already in a place is greyed there too, with the same line; the party can\'t be sent until they\'re swapped out', () => {
    const busy = { a1: { what: 'On an Expedition' } }; // the Knight, front row place 1
    reactAct(() => root.render(<PartyFormation roster={ROSTER} party={STARTER_PARTY} onChange={() => {}} busy={busy} />));
    const place = q('[data-place="front-0"]');
    expect(place.dataset.busy).toBe('true');
    expect(place.textContent).toContain('On an Expedition');
    expect(place.getAttribute('aria-label')).toBe('Knight · Lv 6 On an Expedition, front row, place 1') // lead: matches the visible text (axe label-content-name-mismatch);
    const onDispatch = vi.fn();
    reactAct(() => root.render(<DispatchCard destination={DESTINATIONS[0]!} party={STARTER_PARTY} roster={ROSTER} odds={oddsOf(STARTER_PARTY, ROSTER, DESTINATIONS[0]!)} repeat="once" onRepeat={() => {}} onDispatch={onDispatch} busy={busy} />));
    expect((q('[data-send]') as HTMLButtonElement).disabled).toBe(true);
    expect(q('[data-send]').textContent).toBe('Knight is away · swap them out');
  });
});

describe('compare on swap', () => {
  it('while an adventurer is held, each other place shows the party’s stat change, in its name too', () => {
    reactAct(() => root.render(<PartyFormation roster={ROSTER} party={STARTER_PARTY} onChange={() => {}} />));
    expect(host.querySelector('[data-delta]')).toBeNull();
    tap('[data-adventurer="a4"]'); // the rogue, from the bench
    const d = swapDelta(STARTER_PARTY, ROSTER, 'a4', { row: 'front', i: 1 }), r = statsOf(ROSTER[3]!), b = statsOf(ROSTER[5]!);
    expect(d).toEqual({ hp: r.hp - b.hp, atk: r.atk - b.atk, mag: r.mag - b.mag, def: r.def - b.def });
    const chip = q('[data-place="front-1"] [data-delta]');
    expect(chip.textContent).toContain(`${d.hp > 0 ? '+' : '−'}${Math.abs(d.hp)} HP`);
    expect(q('[data-place="front-1"]').getAttribute('aria-label')).toContain('Placing here: ');
    expect(host.querySelectorAll('[data-delta]')).toHaveLength(4);
  });
  it('moving someone inside the party changes no stats: the place says "Swap places"', () => {
    reactAct(() => root.render(<PartyFormation roster={ROSTER} party={STARTER_PARTY} onChange={() => {}} />));
    tap('[data-place="front-0"]');
    expect(q('[data-place="back-1"] [data-delta]').textContent).toBe('Swap places');
    expect(host.querySelector('[data-place="front-0"] [data-delta]')).toBeNull(); // not on the held place itself
  });
});

describe('return beat', () => {
  it('"Party back": floors cleared and loot, where and how long, why they stopped, what they brought, level-ups, one observation', () => {
    const onAgain = vi.fn(), onDone = vi.fn();
    reactAct(() => root.render(<ReturnBeat report={SAMPLE_RETURN} destination={DESTINATIONS[0]} roster={ROSTER} onAgain={onAgain} onDone={onDone} />));
    expect(q('[data-return-beat] h3').textContent).toBe('Party back: 3 floors cleared, +loot');
    expect(q('[data-return-beat]').textContent).toContain('Regional route · Sewers · away 12 min');
    expect(q('[data-stop]').textContent).toBe('Came back after a knockout');
    expect(q('[data-loot="thread"]').textContent).toBe('Thread ×4');
    expect(q('[data-level-ups]').textContent).toBe('Cleric reached level 6');
    expect(q('[data-note]').textContent).toContain('second healer');
    tap('[data-again]'); expect(onAgain).toHaveBeenCalled();
    tap('[data-done]'); expect(onDone).toHaveBeenCalled();
  });
});

describe('Q3 Guild pass', () => {
  it('a recalled party: "Recalled after N floors"', () => {
    reactAct(() => root.render(<ReturnBeat report={{ ...SAMPLE_RETURN, stop: 'recalled', floorsCleared: 4 }} roster={ROSTER} onDone={() => {}} />));
    expect(q('[data-stop]').textContent).toBe('Recalled after 4 floors');
  });
  it('nothing earned: the quiet variant (no stamp, "Back home · nothing found this time", no rewards line)', () => {
    reactAct(() => root.render(<ReturnBeat report={{ ...SAMPLE_RETURN, stop: 'recalled', floorsCleared: 0, gold: 0, xp: 0, loot: [], levelUps: [], note: undefined }} roster={ROSTER} onDone={() => {}} />));
    expect(q('[data-return-beat]').dataset.quiet).toBe('true');
    expect(host.querySelector('.gd-stamp')).toBeNull();
    expect(q('[data-return-beat] h3').textContent).toBe('Back home · nothing found this time');
    expect(host.querySelector('[aria-label="Brought back"]')).toBeNull();
    expect(q('[data-stop]').textContent).toBe('Called home before the first floor');
  });
  it('with the engine\'s reach, the odds lead with how far they get; the clear chance is second', () => {
    const odds = { clearPct: 0, risk: 'high' as const, returnMin: 10, reach: { floor: 7, of: 10 } };
    reactAct(() => root.render(<DispatchCard destination={DESTINATIONS[0]!} party={STARTER_PARTY} roster={ROSTER} odds={odds} repeat="once" onRepeat={() => {}} onDispatch={() => {}} />));
    expect(q('[data-odds] b').textContent).toBe('Likely reaches floor 7 of 10');
    expect(q('[data-odds] small').textContent).toBe('0% to clear · High risk');
    expect((q('.gd-odds-bar > i') as HTMLElement).style.width).toBe('70%');
    reactAct(() => root.render(<DispatchCard destination={DESTINATIONS[0]!} party={STARTER_PARTY} roster={ROSTER} odds={{ ...odds, clearPct: 92, risk: 'low', reach: { floor: 10, of: 10 } }} repeat="once" onRepeat={() => {}} onDispatch={() => {}} />));
    expect(q('[data-odds] b').textContent).toBe('Likely clears all 10 floors');
  });
});

describe('dispatch card', () => {
  const d = DESTINATIONS[0]!;
  it('the route (no invented name), floors, drops, odds, risk, return time and repeat chips; sends a full party', () => {
    const onDispatch = vi.fn(), onRepeat = vi.fn(), odds = oddsOf(STARTER_PARTY, ROSTER, d);
    reactAct(() => root.render(<DispatchCard destination={d} party={STARTER_PARTY} roster={ROSTER} odds={odds} repeat="once" onRepeat={onRepeat} onDispatch={onDispatch} />));
    expect(destinationLabel(d)).toBe('Regional route · Sewers');
    expect(q('[data-dispatch]').textContent).toContain('Floors 1–10');
    expect(host.querySelectorAll('.gd-drops li')).toHaveLength(3);
    expect(q('[data-odds]').textContent).toContain(`${odds.clearPct}% to clear`);
    expect(q('[data-return]').textContent).toBe(`Back in ${returnText(odds.returnMin)}`);
    tap('[data-repeat="until_target"]'); expect(onRepeat).toHaveBeenCalledWith('until_target');
    tap('[data-send]'); expect(onDispatch).toHaveBeenCalledTimes(1);
  });
  it('a party short of four cannot be sent, and says how many it needs', () => {
    const p: Party = { front: ['a1', null], back: ['a2', null] };
    reactAct(() => root.render(<DispatchCard destination={d} party={p} roster={ROSTER} odds={oddsOf(p, ROSTER, d)} repeat="once" onRepeat={() => {}} onDispatch={() => {}} />));
    expect((q('[data-send]') as HTMLButtonElement).disabled).toBe(true);
    expect(q('[data-send]').textContent).toBe('Needs 2 more');
  });
  it('odds: a stronger party clears more often; return time in words', () => {
    const weak: Party = { front: ['a6', 'a5'], back: ['a4', 'a3'] };
    expect(oddsOf(STARTER_PARTY, ROSTER, DESTINATIONS[1]!).clearPct).toBeLessThan(oddsOf(STARTER_PARTY, ROSTER, d).clearPct);
    expect(oddsOf(weak, ROSTER, d).clearPct).toBeLessThanOrEqual(100);
    expect(returnText(40)).toBe('40 min'); expect(returnText(60)).toBe('1 h'); expect(returnText(125)).toBe('2 h 5 min');
    expect(returnText(7.5)).toBe('8 min'); // the engine's 0.75 min a floor
    expect(dropText('spore_cap')).toBe('Spore cap'); expect(dropText('Iron scrap')).toBe('Iron scrap');
  });
});

describe('tactics rules', () => {
  it('DESIGN §7.5’s example: revive cooling down, so the heal fires; once revive is ready, rule 1 wins', () => {
    const rules = PRESETS.Balanced!();
    expect(firing(rules, SAMPLE).index).toBe(1);
    expect(firing(rules, { ...SAMPLE, cooling: [] }).index).toBe(0);
    expect(firing(rules, { ...SAMPLE, allyDown: false, lowestAllyPct: 90, alliesBelow60: 0, allyInk: false, allyStatuses: [] }).index).toBe(5);
  });
  it('harmful statuses: poison, burn, bleed, shock and freeze are named, and the presets\' cleanse fires on any of them', () => {
    const rules = PRESETS.Balanced!(), calm = { ...SAMPLE, allyDown: false, lowestAllyPct: 90, alliesBelow60: 0, allyInk: false };
    for (const st of ['poison', 'burn', 'bleed', 'shock', 'freeze', 'ink_blot']) {
      const f = firing(rules, { ...calm, allyStatuses: [st] });
      expect(rules[f.index]!.action).toBe('cleanse');
    }
    for (const id of ['ally_status', 'ally_poison', 'ally_burn', 'ally_bleed', 'ally_shock', 'ally_freeze']) expect(CONDITIONS[id]).toBeTruthy();
    expect(firing([{ id: 'p', condition: 'ally_poison', target: 'ally_status', action: 'cleanse', enabled: true }], { ...calm, allyStatuses: ['burn'] }).index).toBe(-1);
    expect(TARGETS.ally_status).toBe('Afflicted ally');
  });
  it('edits by chips (no selects): a part opens its choices as chips; picking one sets it', () => {
    const onChange = vi.fn(), rules = PRESETS.Balanced!();
    reactAct(() => root.render(<TacticsRules who="Cleric" rules={rules} onChange={onChange} preset="Balanced" />));
    expect(host.querySelector('select')).toBeNull();
    tap('[data-rule="1"] [data-part="target"]');
    expect(q('[data-rule="1"] [data-part="target"]').getAttribute('aria-expanded')).toBe('true');
    tap('[data-choices="target"] [data-choice="party"]');
    expect(onChange.mock.calls.at(-1)![0][1].target).toBe('party');
  });
  it('takes the engine\'s presets and evaluator when given (the editor shows what plays)', () => {
    const onChange = vi.fn(), mine = { Bruiser: () => [{ id: 'x1', condition: 'foe_weak', target: 'foe_weak', action: 'execute', enabled: true }] };
    reactAct(() => root.render(<TacticsRules who="Rogue" rules={mine.Bruiser()} presets={mine} fire={() => ({ index: 0, skipped: [] })} onChange={onChange} />));
    expect([...host.querySelectorAll<HTMLElement>('[data-preset]')].map(e => e.dataset.preset)).toEqual(['Bruiser']);
    expect(q('[data-rule="0"] [data-part="action"]').textContent).toBe('DoFinish off');
    expect(q('[data-fires]').dataset.rule).toBe('0');
  });
  it('move, toggle, duplicate and remove; the preview names the firing rule and the skipped one', () => {
    const onChange = vi.fn(), rules = PRESETS.Balanced!();
    reactAct(() => root.render(<TacticsRules who="Cleric" rules={rules} onChange={onChange} />));
    expect(q('[data-fires]').dataset.rule).toBe('1');
    expect(q('[data-preview]').textContent).toBe('Sample fight: rule 2 fires — Greater Heal on lowest ally · rule 1 skipped (cooling down)');
    reactAct(() => q('[aria-label="Move rule 2 up"]').click()); expect(onChange.mock.calls.at(-1)![0][0].action).toBe('heal');
    reactAct(() => q('[aria-label="Rule 2 on"]').click()); expect(onChange.mock.calls.at(-1)![0][1].enabled).toBe(false);
    reactAct(() => q('[aria-label="Duplicate rule 3"]').click()); expect(onChange.mock.calls.at(-1)![0]).toHaveLength(7);
    reactAct(() => q('[aria-label="Remove rule 6"]').click()); expect(onChange.mock.calls.at(-1)![0]).toHaveLength(5);
    tap('[data-preset="Survival"]'); expect(onChange.mock.calls.at(-1)![1]).toBe('Survival');
  });
});
