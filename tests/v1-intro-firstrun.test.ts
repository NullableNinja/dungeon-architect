// First-run feel (the lead, 2026-12-27, from Tommy's play of the walkthrough): raids at 1× with Speed hidden; the alarm
// line never sits over a battle; and no dead ends: wherever the player must act, a line names it and rings GO, whose
// task follows the walkthrough (the free hire, Might, the next raid, Dungeon 2).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { setFeature } from '../src/v04/engine/features';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { BEAT_CARDS, BEAT_IDS, COACH_MARKS, COACH_LINE_MAX, coachMark, dueCoaches, introAllows, introBeat, introSync, markIntro, skipIntro } from '../src/v04/engine/intro';
import { introGoTask } from '../src/v04/engine/intro/go';
import { coachSelectors, introRaidChrome, introSelectors } from '../src/v04/ui/intro/api';
import { goTaskOf, runGoTask } from '../src/v04/ui/shell/GoBar';
import { hire } from '../src/v04/engine/actions';
import { defendState } from '../src/v04/ui/defend';
import { boardSpeeds } from '../src/v04/ui/RaidView';
import { BATTLE_SPEEDS, defaultBattleSpeed } from '../src/v04/ui/raid/battleSpeed';
import '../src/v04/engine/intro/postClear'; // E6: the post-clear marks (lazy in the app, with IntroLayer)

const fresh = () => markIntro(newPlayerCompany('first-run'), BEAT_CARDS.premise);
const ids = (c: CompanyState) => dueCoaches(c).map(m => m.id);
const go = (c: CompanyState) => goTaskOf(c, defendState(c), 0, '2026-12-27').task.id;
/** Raid 1 played and won, its results closed: the walkthrough's b4 (the free hire). */
const afterRaid1 = () => markIntro(introSync(finishRaid(introSync(startRaid(fresh(), 1)), true)), BEAT_CARDS.results);

beforeEach(() => { setFeature('intro', true); setFeature('acts', false); });
afterEach(() => { setFeature('intro', null); setFeature('acts', null); });

describe('the board at 1×, battles at 2× (the lead\'s correction, Tommy: "1× is daunting" in battle)', () => {
  it('the walkthrough locks the board\'s speeds to 1× only; battles keep 1/2/4 and default to 2×', () => {
    const c = afterRaid1();
    expect(boardSpeeds(c)).toEqual([1]);
    // DEMO-1 (v0.36.6 merge): S2 s2-055 / Tommy, no board 4× (a stored 4× reads as 2×), so the board opens to 1/2 again.
    expect(boardSpeeds(skipIntro(c))).toEqual([1, 2]); // after the walkthrough (a skip opens everything) the board's speeds open again
    expect(BATTLE_SPEEDS).toEqual([1, 2, 4]);
    expect(defaultBattleSpeed(undefined)).toBe(2);
  });
});

describe('1× for the whole walkthrough', () => {
  it('the board\'s Speed is hidden and 2× / 4× closed at every beat; after the walkthrough they open', () => {
    for (const beat of BEAT_IDS) {
      const c = { ...fresh(), intro: { beat } };
      expect(introAllows(c, 'speed_2x'), beat).toBe(false);
      expect(introAllows(c, 'speed_4x'), beat).toBe(false);
      expect(introRaidChrome(c).speed, beat).toBe(true);
    }
    expect(COACH_MARKS.some(m => m.target === 'speed')).toBe(false); // nothing points at the board's speed
    expect(coachMark('b1b.speed')).toMatchObject({ target: 'battle-speed' }); // docs/95: battles keep their own Speed
    const after = skipIntro(fresh());
    expect(introAllows(after, 'speed_2x')).toBe(true);
    expect(introRaidChrome(after).speed).toBe(false);
  });
});

describe('the alarm line never sits over a battle', () => {
  it('a battle opening closes the alarm (and trap) line for good; while it is open only battle lines are due', () => {
    let c = introSync(startRaid(fresh(), 1));
    c = { ...c, intro: { ...c.intro!, beat: 'b1c' } };
    expect(ids(c)).toContain('b1c.alarm');
    const fighting = introSync({ ...c, raid: { ...c.raid!, stage: 'battle' } });
    expect(fighting.intro!.marks).toEqual(expect.arrayContaining(['b1c.alarm', 'b1a.trap']));
    for (const m of dueCoaches(fighting)) expect(m.target, m.id).toBe('battle');
    // back on the board after the fight: it does not come back
    expect(ids({ ...fighting, raid: { ...fighting.raid!, stage: 'roll' } })).not.toContain('b1c.alarm');
  });
  it('a battle before the alarm beat leaves the alarm line for its own moment', () => {
    let c = introSync(startRaid(fresh(), 1));
    c = introSync({ ...c, intro: { ...c.intro!, beat: 'b1b' }, raid: { ...c.raid!, stage: 'battle' } });
    expect(c.intro!.marks ?? []).not.toContain('b1c.alarm');
  });
});

describe('no dead ends', () => {
  it('after the first raid (its battle and results): GO is the free hire, and one line rings it', () => {
    const c = afterRaid1();
    expect(introBeat(c)).toBe('b4');
    expect(introGoTask(c)?.id).toBe('intro-hire');
    expect(introGoTask(c)?.go).toEqual({ place: 'hire' }); // the Mixer's Recruit section, not its top (the preview's Expand panel hid the candidates)
    expect(go(c)).toBe('intro-hire');
    // raid 1's statement opens on the Dungeons page, where GO is otherwise Defend: the walkthrough's task still leads
    expect(goTaskOf(c, defendState(c), 0, '2026-12-27', { room: 'dungeons' }).task.id).toBe('intro-hire');
    expect(goTaskOf(c, defendState(c), 0, '2026-12-27', { room: 'crew' }).task.id).toBe('intro-hire'); // on the Mixer too: GO never offers Defend past the hire
    expect(ids(c)).toContain('b4.go');
    expect(introSelectors(coachMark('b4.go')!.target)).toContain('nav.k-gobar .k-gobar-go[data-go="intro-hire"]');
  });
  it('on raid 1\'s statement (b2) GO is already the hire, rung by one line; tapping it files the statement, then goes', () => {
    const c = introSync(finishRaid(introSync(startRaid(fresh(), 1)), true));
    expect(introBeat(c)).toBe('b2');
    expect(go(c)).toBe('intro-hire');
    expect(ids(c)).toContain('b2.go');
    let now = c; const went: unknown[] = [];
    const pick = goTaskOf(c, defendState(c), 0, '2026-12-27', { room: 'dungeons' });
    runGoTask(c, pick.task, pick.step, { act: (fn: (x: CompanyState) => CompanyState) => { now = fn(now); }, go: (t: unknown) => { went.push(t); }, onDefend: () => { throw new Error('GO must not start raid 2'); } } as never);
    expect(now.lastOutcome).toBeNull();
    expect(introBeat(introSync(now))).toBe('b4');
    expect(went).toEqual([{ room: 'hire' }]); // the Monster Mixer's Recruit section (V04App maps { room: 'hire' })
  });
  it('the Mixer\'s candidates carry their own line; a hire that lands at a desk moves GO on to Might', () => {
    expect(coachMark('b4.recruit')).toMatchObject({ beat: 'b4', target: 'mixer-recruit' });
    expect(coachMark('b4.gopost')).toMatchObject({ beat: 'b4', target: 'go-post' });
    // the room's staff picker: pick (Fill with best available), then Save, each rung while its button is live
    expect(introSelectors('room-fill')).toContain('.v6-staff-picker .v6-picker-head .v4-secondary:not([disabled])');
    expect(introSelectors('room-save')).toContain('.v6-staff-picker > .v4-primary:not([disabled])');
    const c = introSync(hire(afterRaid1(), 0));
    expect(introBeat(c)).toBe('b5');
    expect(introGoTask(c)?.id).toBe('intro-might');
  });
  it('"Tap the empty room" rings a real room: Dungeon 1\'s first empty minion room, from the save', () => {
    const c = afterRaid1();
    const d1 = c.dungeons.find(d => d.n === 1)!;
    const empty = Object.entries(d1.rooms).find(([, staff]) => staff.length === 0)![0];
    expect(coachSelectors(c, 'empty-room')).toContain(`[data-post="room:${empty}"]`);
    expect(coachSelectors(c, 'roll')).toEqual(introSelectors('roll'));
    expect(coachSelectors(c, 'mixer-recruit')[0]).toBe('[data-mixer] #mx-recruit [data-candidate] .v4-buy:not([disabled])'); // the Hire button, not the card
  });
  it('then Might (GO opens Head Office), then GO is Defend with "Tap GO to defend"', () => {
    const c = { ...afterRaid1(), intro: { beat: 'b5' as const } };
    expect(introGoTask(c)).toMatchObject({ id: 'intro-might', go: { place: 'hq' } });
    expect(ids(c)).toContain('b5.go');
    for (const beat of ['b3', 'b6', 'b7', 'b8'] as const) {
      const at = { ...c, intro: { beat } };
      expect(introGoTask(at), beat).toBeNull();
      expect(ids(at), beat).toContain(`${beat}.go`);
      expect(introSelectors(coachMark(`${beat}.go`)!.target)).toContain('nav.k-gobar .k-gobar-go[data-go="defend"]');
    }
  });
  it('after the clear: Dungeon 2, on GO', () => {
    expect(coachMark('b11.go')).toMatchObject({ beat: 'b11', target: 'go-defend', waits: true });
  });
  it('the copy: one short line each, in the house voice, naming the action', () => {
    for (const id of ['b2.go', 'b4.go', 'b5.go', 'b3.go', 'b6.go', 'b7.go', 'b8.go', 'b11.go']) {
      const m = coachMark(id)!;
      expect(m.line.length, id).toBeLessThanOrEqual(COACH_LINE_MAX);
      expect(m.line, id).toMatch(/Tap GO/);
    }
  });
  it('outside the walkthrough GO is untouched', () => {
    expect(introGoTask(skipIntro(afterRaid1()))).toBeNull();
    setFeature('intro', false);
    expect(introGoTask(afterRaid1())).toBeNull();
  });
});

describe('the lead\'s audit A26: the Town never hides a building the tour visits', () => {
  it('Head Office stands from b5 (GO sends the player there to train Might); the Blacksmith from the clear', async () => {
    const { hubCards, hubShown } = await import('../src/v04/ui/town/hub');
    const shown = (c: CompanyState) => hubShown(c, hubCards(c, 0, '2026-12-27')).map(h => h.id);
    const at = (c: CompanyState, beat: string): CompanyState => ({ ...c, intro: { ...c.intro!, beat: beat as never } });
    const c = afterRaid1();
    expect(shown(at(c, 'b4'))).not.toContain('headoffice');
    expect(shown(at(c, 'b5'))).toContain('headoffice');
    expect(shown(at(c, 'b8'))).not.toContain('blacksmith');
    const cleared = { ...at(c, 'b9'), dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, cleared: true } : d)) };
    expect(shown(cleared)).toEqual(expect.arrayContaining(['headoffice', 'blacksmith']));
  });
});

describe('round-77 check (free hiring and S7\'s calm raid on in the preview build)', () => {
  it('the card and fork marks also find the calm raid\'s controls (no card sheet, no fork bar there)', () => {
    expect(introSelectors(coachMark('b6.card')!.target)).toContain('[data-calm-cards] [data-calm-card]');
    expect(introSelectors(coachMark('b7.fork')!.target)).toContain('[data-board] button.fork-option');
  });
});
