// @vitest-environment jsdom
// S5, M6 (DA-056): the paper journal over H1's world engine: threads with their latest beat, earlier beats folded,
// the placeholder said once, places as labels, and nothing that pushes a next step.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { journal, markSeen, newWorld, type WorldFacts } from '../engine/world';
import { JournalPaper, isPlaceholder, plain } from './JournalPaper';
import { threadsOf } from './threads';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | null = null, host: HTMLElement;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); });
afterEach(() => { reactAct(() => root?.unmount()); root = null; document.body.innerHTML = ''; });
const render = (el: React.ReactElement) => reactAct(() => { root = createRoot(host); root.render(el); });

/** A player a little way in: one Defense clear at threat 3, a trip cleared, one Guild sortie. */
const facts = (): WorldFacts => ({
  defense: { exists: true, clears: 1, threat: 3, inProgress: null },
  expedition: { exists: true, trips: 2, clears: 1, bestDay: 30, inProgress: null },
  guild: { exists: true, sorties: 1, endlessBest: 4, away: null, returned: true },
  enterprise: { exists: false, open: 0, restarts: 0, revenue: 0 },
  roster: { exists: true, heroLevel: 3, heroes: 4, monsters: 3 },
});

describe('the paper journal', () => {
  it('each thread with its latest beat written large and the rest under "Earlier"; the placeholder said once', () => {
    const threads = threadsOf(journal(facts(), newWorld()));
    render(<JournalPaper threads={threads} onClose={() => {}} />);
    const monster = host.querySelector('[data-thread="opening"]')!;
    expect(monster.querySelector('.jp-entry-title')!.textContent).toBe('The monster side');
    expect(monster.querySelector('[data-latest]')!.textContent).toBe('The raiders are getting bolder. Something is sending them.');
    expect(monster.querySelector('.jp-earlier summary')!.textContent).toBe('Earlier (2)');
    expect([...monster.querySelectorAll('.jp-earlier li')].map(li => li.textContent)).toEqual([
      'The crew at the Gate calls for help: raiders keep coming.', 'Someone shut the gate behind the raiders. The Guild Hall may know why.']);
    expect(monster.querySelector('[data-place]')!.textContent).toBe('The Gate'); // the latest beat's place, as a label
    expect(host.querySelector('[data-placeholder-note]')!.textContent).toBe('Story text is placeholder until the script is written.');
    expect(host.textContent).not.toContain('[Placeholder]');
    // A thread with one beat has nothing folded.
    expect(host.querySelector('[data-thread="guild"] .jp-earlier')).toBeNull();
  });
  it('"New" while a thread has an unread beat; gone once read', () => {
    let w = newWorld();
    render(<JournalPaper threads={threadsOf(journal(facts(), w))} onClose={() => {}} />);
    expect(host.querySelectorAll('.jp-new').length).toBe(3); // monster side, hero side, party
    for (const e of journal(facts(), w)) w = markSeen(w, e.beat);
    reactAct(() => root!.render(<JournalPaper threads={threadsOf(journal(facts(), w))} onClose={() => {}} />));
    expect(host.querySelectorAll('.jp-new').length).toBe(0);
  });
  it('no push: no links, no buttons but Close and the folds, no "next"/"go to"/countdown words', () => {
    render(<JournalPaper threads={threadsOf(journal(facts(), newWorld()))} onClose={() => {}} />);
    expect(host.querySelectorAll('a')).toHaveLength(0);
    expect([...host.querySelectorAll('button')].map(b => b.textContent)).toEqual(['Close']);
    expect(host.textContent).not.toMatch(/next step|go to|head to|hurry|left to|days? left|you should/i);
  });
  it('a dialog: focus on Close, Escape and the backdrop close it; an empty journal says so', () => {
    const onClose = vi.fn();
    render(<JournalPaper threads={[]} onClose={onClose} />);
    expect(document.activeElement!.textContent).toBe('Close');
    expect(host.querySelector('.jp-empty')!.textContent).toBe('Nothing written yet.');
    expect(host.querySelector('[data-placeholder-note]')).toBeNull();
    reactAct(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
    reactAct(() => { host.querySelector<HTMLElement>('.jp-back')!.click(); });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
  it('plain() strips only the placeholder prefix', () => {
    expect(plain('[Placeholder] Boots on the road.')).toBe('Boots on the road.');
    expect(plain('Written for real.')).toBe('Written for real.');
    expect(isPlaceholder([{ id: 'x', title: 'A', facts: ['Real.'] }])).toBe(false);
  });
});
