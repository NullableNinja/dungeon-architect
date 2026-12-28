// S5 (E6's first-run package c, the lead's probe): Tommy, on live v0.36.1/0.36.3: "if I go to Town and back to resume, it
// breaks it". Reproduced on v0.36.3 (0d20bc10) by the e2e probe: at raid 1's statement (b2), the Town's GO read
// "Defend · Mini-boss room empty", so going back through GO started raid 2 (b3) and skipped the free hire (b4) and Might
// (b5). E6's 6247122a (GO follows the walkthrough, engine/intro/go.ts) fixes it. This pins it at every place the player
// can stand while away: the Town, Dungeons, and back, before and after the hire, at Might, and mid-raid (Resume raid).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { setFeature } from '../src/v04/engine/features';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { BEAT_CARDS, dueCoaches, introBeat, introSync, markIntro } from '../src/v04/engine/intro';
import { hire } from '../src/v04/engine/actions';
import { goTaskOf } from '../src/v04/ui/shell/GoBar';
import { defendState } from '../src/v04/ui/defend';
import type { Room } from '../src/v04/ui/rooms';
import '../src/v04/engine/intro/postClear'; // E6: the post-clear marks (lazy in the app, with IntroLayer)

const fresh = () => markIntro(newPlayerCompany('town-back'), BEAT_CARDS.premise);
const goAt = (c: CompanyState, room?: Room) => goTaskOf(c, defendState(c), 0, '2026-12-28', room ? { room } : {}).task.id;
/** Raid 1 won; its statement still on the desk (b2), as when Tommy left for the Town. */
const atStatement = () => introSync(finishRaid(introSync(startRaid(fresh(), 1)), true));

beforeEach(() => { setFeature('intro', true); setFeature('acts', false); });
afterEach(() => { setFeature('intro', null); setFeature('acts', null); });

describe('Town and back never skips the walkthrough', () => {
  it('at raid 1\u2019s statement (b2): GO is the free hire at the Town, on Dungeons and with no room, never Defend', () => {
    const c = atStatement();
    expect(['b2', 'b4']).toContain(introBeat(c));
    expect(c.lastOutcome).toBeTruthy();
    for (const room of ['town', 'dungeons', undefined] as const) expect(goAt(c, room), String(room)).toBe('intro-hire');
  });
  it('after the results card (b4): the same, wherever the player went', () => {
    const c = markIntro(atStatement(), BEAT_CARDS.results);
    expect(introBeat(c)).toBe('b4');
    for (const room of ['town', 'dungeons', 'hq', undefined] as const) expect(goAt(c, room), String(room)).toBe('intro-hire');
  });
  it('back on Dungeons before the hire, no "post your hire" line; after the hire, no "first hire" line', () => {
    const before = markIntro(atStatement(), BEAT_CARDS.results);
    const ids = dueCoaches(before).map(m => m.id);
    expect(ids).toContain('b4.go');
    for (const id of ['b4.post', 'b4.fill', 'b4.save', 'b4.gopost']) expect(ids, id).not.toContain(id);
    // A hire waiting for a desk (unposted): the post line, not the free-hire line.
    const waiting = { ...before, monsters: [...before.monsters, { ...before.monsters[0]!, uid: 'm:hired' }] } as CompanyState;
    const ids2 = dueCoaches(waiting).map(m => m.id);
    expect(ids2).not.toContain('b4.go');
    expect(ids2).toContain('b4.post');
    // hire() posts at once (the walkthrough moves on to Might): no b4 line is left
    expect(dueCoaches(introSync(hire(before, 0))).some(m => m.id.startsWith('b4.'))).toBe(false);
  });
  it('mid-raid: away at the Town, GO resumes the raid; back on it, the raid is in progress (nothing else starts)', () => {
    const c = introSync(startRaid(fresh(), 1));
    expect(goAt(c, 'town')).toBe('resume-raid');
    expect(goTaskOf(c, defendState(c), 0, '2026-12-28', { room: 'dungeons', raidOnScreen: true }).task.id).toBe('in-raid');
  });
});
