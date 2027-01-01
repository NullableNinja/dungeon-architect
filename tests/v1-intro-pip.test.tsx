// @vitest-environment jsdom
// docs/95 (Claude's intro script, the narrator Pip Ledgerworth): Pip's pop-up beats go to S5's speaker card with their
// button, in order, one at a time, never over a battle; reading one records it and runs its action.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { setFeature } from '../src/v04/engine/features';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { BEAT_CARDS, COACH_MARKS, PIP, coachMark, dueCoaches, introSync, markIntro } from '../src/v04/engine/intro';
import { resetGuide } from '../src/v04/ui/guide/queue';
import '../src/v04/engine/intro/postClear'; // E6: the post-clear marks (lazy in the app, with IntroLayer)

const calls: { line: Record<string, unknown>; opts: { onceKey?: string; onDone?: () => void } }[] = [];
vi.mock('../src/v04/ui/system/speakerQueue', () => ({
  dropSpeakers: () => {}, SpeakerHost: () => null,
  showSpeaker: (line: Record<string, unknown>, opts: { onceKey?: string; onDone?: () => void } = {}) => { calls.push({ line, opts }); return Promise.resolve(true); },
}));
const { IntroLayer } = await import('../src/v04/ui/intro/IntroLayer');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const ids = (c: CompanyState) => dueCoaches(c).map(m => m.id);
const fresh = () => markIntro(newPlayerCompany('pip'), BEAT_CARDS.premise);
const roll1 = (c: CompanyState, log: { kind: string }[], turn = 1): CompanyState => ({ ...c, raid: { ...c.raid!, stage: 'roll', turn, log: log as never } });

beforeEach(() => { setFeature('intro', true); setFeature('acts', false); calls.length = 0; resetGuide(); });
afterEach(() => { setFeature('intro', null); setFeature('acts', null); vi.restoreAllMocks(); });

describe('the script (docs/95)', () => {
  it('Pip is the narrator; the pop-ups carry their buttons', () => {
    expect(PIP).toEqual({ speakerId: 'pip', name: 'Pip Ledgerworth', role: 'Floor Manager' });
    const pops = COACH_MARKS.filter(m => m.kind === 'popup').map(m => [m.id, m.button]);
    expect(pops).toEqual([['b0.pip', 'Defend the Basement'], ['b1.levers', 'Got it'], ['b1b.after', 'Roll again'], ['b3.between', "Let's staff up"], ['b4.hire', 'Got it'], ['b9.pipsup', 'Make Pip supervisor'], ['b11.crew', "Let's hire"]]);
    expect(coachMark('b2.go')!.line).toBe('Spend it before Finance finds it. Tap GO.');
    expect(coachMark('b6.auto')!.line).toBe('Auto rolls for you. Tap it and take a coffee break.');
  });
  it('b0.pip before the first raid only; b1.levers after the first move and before any fight; b1b.after after the first fight', () => {
    const c = fresh();
    expect(ids(c)[0]).toBe('b0.pip');
    let r = introSync(startRaid(c, 1));
    expect(ids(r)).not.toContain('b0.pip');
    expect(ids(roll1(r, [], 0))).not.toContain('b1.levers'); // not before the first roll
    expect(ids(roll1(r, [{ kind: 'corridor' }]))).toContain('b1.levers');
    expect(ids(roll1(r, [{ kind: 'corridor' }]))).not.toContain('b1b.after');
    r = roll1(r, [{ kind: 'corridor' }, { kind: 'minion_room' }], 3);
    expect(ids(r)).toContain('b1b.after');
    // never over a battle
    expect(ids({ ...r, raid: { ...r.raid!, stage: 'battle' } }).filter(id => coachMark(id)!.kind === 'popup')).toEqual([]);
  });
  it('raid 1 won: Pip says between raids is where you win, before GO\'s line', () => {
    const c = introSync(finishRaid(introSync(startRaid(fresh(), 1)), true));
    expect(ids(c).slice(0, 2)).toEqual(['b3.between', 'b2.go']);
  });
});

describe('the layer hands pop-ups to the speaker card', () => {
  let host: HTMLDivElement, root: Root, company: CompanyState;
  const act = vi.fn((fn: (c: CompanyState) => CompanyState) => { company = fn(company); });
  const onDefend = vi.fn();
  beforeEach(() => {
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ left: 0, top: 0, width: 390, height: 844, right: 390, bottom: 844, x: 0, y: 0, toJSON() {} }) as DOMRect);
  });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); });
  it('b0.pip: Pip\'s card with "Defend the Basement"; reading it records the mark and starts the app\'s Defend', async () => {
    company = fresh();
    await reactAct(async () => { root.render(<IntroLayer company={company} act={act} onDefend={onDefend} />); });
    await reactAct(async () => { await new Promise(r => setTimeout(r, 450)); });
    expect(calls).toHaveLength(1);
    expect(calls[0]!.line).toMatchObject({ speakerId: 'pip', name: 'Pip Ledgerworth', role: 'Floor Manager', button: 'Defend the Basement' });
    expect(calls[0]!.line.line).toMatch(/adventurers found the Basement, with one map/);
    expect(calls[0]!.opts.onceKey).toBe('intro:b0.pip');
    await reactAct(async () => { calls[0]!.opts.onDone!(); });
    expect(company.intro!.marks).toContain('b0.pip');
    expect(onDefend).toHaveBeenCalledTimes(1);
  });
});

describe('"Open the doors" is a centred pop-up in Pip\'s voice (the lead; docs/95)', () => {
  it('raid 1: the dialog card carries Pip, the first line, the party and the one primary; later raids say "Same drill"', async () => {
    await import('../src/v04/ui/intro/raidHooks'); // the walkthrough's chrome rule (one-line party card)
    const { RaidView } = await import('../src/v04/ui/RaidView');
    const { DOORS_COPY } = await import('../src/v04/engine/intro');
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const draw = (c: CompanyState) => reactAct(async () => { root.render(<RaidView company={c} act={() => {}} speed={4} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />); await new Promise(r => setTimeout(r, 50)); });
    const c = introSync(startRaid(fresh(), 1));
    await draw(c);
    const card = document.querySelector('[data-intro-doors]');
    expect(card?.getAttribute('role')).toBe('dialog');
    expect(card?.getAttribute('aria-modal')).toBe('true');
    expect(card?.textContent).toContain('Pip Ledgerworth');
    expect(card?.textContent).toContain(DOORS_COPY.first);
    expect(card?.querySelectorAll('[data-coach="raid.open-doors"]')).toHaveLength(1);
    await draw({ ...c, raid: { ...c.raid!, raidNo: 2 } });
    expect(document.querySelector('[data-intro-doors]')?.textContent).toContain(DOORS_COPY.next);
    reactAct(() => root.unmount()); host.remove();
  });
});

describe('the post-clear sequence: one calm script (the lead, Tommy after the D1 clear)', () => {
  /** The Dungeon 1 clear as the walkthrough leaves it: cleared, the clear card and the Chairman memo read, the Interim
   * Supervisor (Pip) holding the post, Dungeon 2 open and empty. */
  const cleared = async (): Promise<CompanyState> => {
    const { newDungeon } = await import('../src/v04/engine/dungeon');
    const c = fresh();
    return {
      ...c, gold: 5_000,
      dungeons: [...c.dungeons.map(d => (d.n === 1 ? { ...d, cleared: true, raidsWon: 5, manager: { level: 1, interim: true, since: 0 } as never } : d)), newDungeon(c.seed, 2, 0)],
      intro: { ...c.intro!, beat: 'b11', marks: [...(c.intro!.marks ?? []), BEAT_CARDS.clear, BEAT_CARDS.story] },
    };
  };
  const posted = (c: CompanyState, n: number) => { const d = c.dungeons.find(x => x.n === n)!; return [...Object.values(d.rooms).flat(), ...d.bosses.mini, ...d.bosses.mid, ...d.bosses.final]; };

  it('order: Pip takes the Basement first; nothing else talks (no Forge, Tavern or Dungeon 2 raid line) until Dungeon 2 is staffed', async () => {
    const { postClearStep } = await import('../src/v04/engine/intro/postClear');
    const c = await cleared();
    expect(postClearStep(c)).toBe('supervisor');
    expect(ids(c)[0]).toBe('b9.pipsup');
    for (const id of ['b11.crew', 'b11.go', 'b11.forge', 'b11.heroes', 'b9.supervisor']) expect(ids(c)).not.toContain(id);
    expect(coachMark('b9.pipsup')).toMatchObject({ kind: 'popup', button: 'Make Pip supervisor', line: "The Basement's in good hands. Mine. I'll keep it staffed; take your stars to the new site." });
  });
  it('"Make Pip supervisor": granted, free, the Basement keeps its whole crew, no raid starts; then the Crew lesson', async () => {
    const { hireManager } = await import('../src/v04/engine/dungeon');
    const { isInterim } = await import('../src/v04/engine/firstSession');
    const { postClearStep } = await import('../src/v04/engine/intro/postClear');
    const c = await cleared();
    const crew = posted(c, 1);
    const after = introSync(hireManager(c, 1, 0));
    const d1 = after.dungeons.find(d => d.n === 1)!;
    expect(d1.manager && !isInterim(d1)).toBe(true);
    expect(after.gold).toBe(c.gold); // free
    expect(posted(after, 1)).toEqual(crew); // no relocation
    expect(after.raid).toBeNull(); // nothing forces a raid
    // flatHires off (H1 h1-051): plain staffing — GO's "Staff Dungeon 2", then the Mixer's Hire; no free-commons talk.
    // Each half sets the switch itself, so the case holds whether the build ships flatHires live or not (I1, round 77).
    const { setFeature } = await import('../src/v04/engine/features');
    setFeature('flatHires', false);
    try {
    expect(postClearStep(after)).toBe('stars');
    expect(ids(after).slice(0, 2)).toEqual(['b11.gostaff', 'b11.recruit']);
    expect(ids(after)).not.toContain('b11.crew');
    setFeature('flatHires', true);
    // with flatHires: "Bring your stars" (S3's action; GO's "Staff Dungeon 2" guides it too)
    expect(postClearStep(after)).toBe('stars');
    expect(ids(after).slice(0, 2)).toEqual(['b11.stars', 'b11.gostaff']);
    expect(ids(after)).not.toContain('b11.go');
    // the stars are in Dungeon 2: the Crew lesson (free basic staff; Refill desks or the Mixer)
    const starred = { ...after, dungeons: after.dungeons.map(d => (d.n === 2 ? { ...d, rooms: { ...d.rooms, [Object.keys(d.rooms)[0]!]: [after.monsters[0]!.uid] } } : d)) };
    expect(postClearStep(starred)).toBe('crew');
    expect(ids(starred).slice(0, 2)).toEqual(['b11.crew', 'b11.refill']);
    expect(coachMark('b11.crew')!.line).toBe('Basic staff are on the house now. The Board finally read my memo.');
    expect(ids(starred)).not.toContain('b11.go');
    // a hire (or Refill) for Dungeon 2 ends the sequence; GO's Dungeon 2 line may speak (it starts only on the player's tap)
    const done = markIntro(starred, 'b11.recruit');
    expect(postClearStep(done)).toBeNull();
    expect(ids(done)).toContain('b11.go');
    // round-77 check: Bring your stars and its free refill can leave Dungeon 2 full; then there is no Crew lesson to wait on
    const { refillDesks, emptyDesksIn } = await import('../src/v04/engine/refill');
    const full = refillDesks(starred, 2).company;
    expect(emptyDesksIn(full, 2)).toBe(0);
    expect(postClearStep(full)).toBe('crew'); // Pip's news still plays…
    expect(ids(full)[0]).toBe('b11.crew');
    expect(ids(full)).not.toContain('b11.refill'); // …with nothing to point at
    expect(ids(full)).not.toContain('b11.recruit');
    expect(postClearStep(markIntro(full, 'b11.crew'))).toBeNull(); // and ends when the pop-up closes
    } finally { setFeature('flatHires', null); }
  });
  it('the guidance queue is held (K1\'s quiet) for the whole sequence and released after it', async () => {
    const { guideQuiet } = await import('../src/v04/ui/guide/queue');
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    let company = await cleared();
    const draw = () => reactAct(async () => { root.render(<IntroLayer company={company} act={fn => { company = fn(company); }} onDefend={() => {}} />); });
    await draw();
    expect(guideQuiet()).toBe(true);
    reactAct(() => root.unmount()); host.remove();
    expect(guideQuiet()).toBe(false);
  });
});

describe('the post-clear marks load lazily (I1, entry budget)', () => {
  it('postClear.ts holds exactly POST_CLEAR_IDS, appended last; a save keeps their marks before the module loads', async () => {
    const { POST_CLEAR_MARKS } = await import('../src/v04/engine/intro/postClear');
    const { POST_CLEAR_IDS, repairIntro } = await import('../src/v04/engine/intro');
    expect(POST_CLEAR_MARKS.map(m => m.id)).toEqual([...POST_CLEAR_IDS]);
    expect(COACH_MARKS.slice(-POST_CLEAR_IDS.length).map(m => m.id)).toEqual([...POST_CLEAR_IDS]);
    expect(new Set(COACH_MARKS.map(m => m.id)).size).toBe(COACH_MARKS.length); // appended once
    expect(repairIntro({ beat: 'b11', marks: ['b9.pipsup', 'b11.stars'] })!.marks).toEqual(['b9.pipsup', 'b11.stars']);
  });
});
