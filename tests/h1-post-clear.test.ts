// H1 (20261227-claude-h1-045, the lead from Tommy's Basement clear): a cleared dungeon keeps its crew under its supervisor.
// After a clear GO never suggests relocating it, never offers the new dungeon's raid while it stands empty, and walks
// the sequence: the supervisor, posting anyone idle, then "Staff <new dungeon>" (a hire). Short of gold for anything
// useful, GO suggests "Replay <dungeon> for gold" (the lead: Tommy couldn't find how to replay the Basement).
import { describe, expect, it } from 'vitest';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { playRaid } from '../src/v04/engine/simulate';
import { dismissOutcome } from '../src/v04/engine/raid';
import { getStronger } from '../src/v04/engine/advice';
import { nextTask } from '../src/v04/engine/nextTask';
import { nextSteps } from '../src/v04/engine/nextStep';
import { setFeature } from '../src/v04/engine/features';
import { stationedIn } from '../src/v04/engine/dungeon';
import { defendState } from '../src/v04/ui/defend';
import type { CompanyState } from '../src/v04/engine/company';

const NOW = Date.UTC(2026, 11, 27, 12), TODAY = '2026-12-27';
/** A new company played to its Dungeon 1 clear (the walkthrough off: a plain company; the sim's realistic fixes on a loss). */
function d1Clear(seed = 'h1-clear'): CompanyState {
  setFeature('intro', false);
  try {
    let c = newPlayerCompany(seed);
    for (let k = 0; k < 40 && !c.dungeons[0]!.cleared; k++) { const r = playRaid(c, 1); c = dismissOutcome(r.company); if (!r.won) { const t = getStronger(c, 1)[0]; if (t && t.kind !== 'replay') c = t.apply(c); } }
    return c;
  } finally { setFeature('intro', null); }
}
const ids = (c: CompanyState) => nextTask(c, NOW, TODAY, 8).map(t => t.id);

describe('after a clear: the crew stays, GO staffs the new dungeon', () => {
  const c = d1Clear();
  it('the D1-clear save: D1 cleared and staffed, Dungeon 2 open and empty', () => {
    expect(c.dungeons[0]!.cleared).toBe(true);
    expect(c.dungeons[1]).toBeDefined();
    expect(stationedIn(c.dungeons[1]!)).toHaveLength(0);
    expect(stationedIn(c.dungeons[0]!).length).toBeGreaterThan(0);
  });
  it('GO never suggests relocating the cleared crew, never the new dungeon\'s raid, never a boss-room move out of the Basement', () => {
    const list = ids(c);
    expect(list.some(id => id.startsWith('relocate:')), list.join(', ')).toBe(false);
    expect(list.some(id => id.startsWith('defend:')), list.join(', ')).toBe(false);
    expect(list.some(id => id.startsWith('boss-desk:')), list.join(', ')).toBe(false);
    expect(nextSteps(c, NOW, TODAY, 12).some(s => s.id.startsWith('relocate:'))).toBe(false); // the Now card too
    const d = defendState(c);
    expect(d.mode).toBe('blocked');
    expect(d.fix?.kind).not.toBe('relocate'); // Defend's own fix chip neither
  });
  it('the sequence: supervisor first (if one is still to make permanent), then "Staff <Dungeon 2>", a hire that leaves D1 as it was', () => {
    const list = nextTask(c, NOW, TODAY, 8);
    const staff = list.find(t => t.id === 'staff:2')!;
    expect(staff, list.map(t => t.id).join(', ')).toBeTruthy();
    expect(staff.title).toMatch(/^Staff /);
    // h1-050 (Q2-087, "best forward"): after the supervisor, "Bring your stars", then a hire for any desk still empty.
    expect(list.map(t => t.id)).toEqual(['supervisor-permanent:1', 'stars:2', 'staff:2']);
    expect(staff.free).toBe(false); // a paid hire on this save
    {
      const after = staff.apply!({ ...c, gold: Math.max(c.gold, 1e6) });
      expect(stationedIn(after.dungeons[0]!)).toEqual(stationedIn(c.dungeons[0]!)); // the Basement keeps its crew
      expect(stationedIn(after.dungeons[1]!).length).toBeGreaterThan(0); // the hire is on duty in Dungeon 2
      // Someone is posted now: the new dungeon's raid comes back, and the post-clear rules stand down.
      expect(ids(after).some(id => id.startsWith('staff:'))).toBe(false);
      expect(ids(after)).toContain('defend:2');
    }
  });
  it('short of gold for the hire: GO suggests "Replay the Basement for gold", which starts a Basement raid', () => {
    const poor: CompanyState = { ...c, gold: 0 };
    const list = nextTask(poor, NOW, TODAY, 8);
    const r = list.find(t => t.id === 'replay:1');
    expect(list.map(t => t.id)).toEqual(['supervisor-permanent:1', 'stars:2', 'replay:1']);
    expect(r!.title).toMatch(/^Replay .+ for gold$/);
    const after = r!.apply!(poor);
    expect(after.raid?.dungeon).toBe(1);
  });
});

describe('Replay for gold, generally', () => {
  it('a short-of-gold save with no paid upgrade on offer: replay is suggested, below loss/Risky/resume, above the raid', () => {
    let c = d1Clear('h1-replay');
    // Staff Dungeon 2 so the post-clear rules stand down, then run out of gold.
    const staff = nextTask({ ...c, gold: 1e6 }, NOW, TODAY, 8).find(t => t.id === 'staff:2');
    if (staff?.apply) c = staff.apply({ ...c, gold: 1e6 });
    const poor: CompanyState = { ...c, gold: 0 };
    const list = nextTask(poor, NOW, TODAY, 8);
    expect(list.some(t => !t.free && t.tier === 'upgrade'), 'nothing paid on offer at 0 gold').toBe(false);
    const i = list.findIndex(t => t.id.startsWith('replay:'));
    const j = list.findIndex(t => t.id.startsWith('defend:'));
    expect(list[i]?.title, list.map(t => t.id).join(', ')).toMatch(/^Replay .+ for gold$/);
    expect(j).toBeGreaterThan(i);
    // With gold for a paid upgrade, no replay: the upgrade is the useful thing.
    expect(nextTask({ ...c, gold: 1e9 }, NOW, TODAY, 8).some(t => t.id.startsWith('replay:'))).toBe(false);
  });
  it('no cleared, staffed dungeon: no replay', () => {
    const fresh = newPlayerCompany('h1-noreplay');
    expect(nextTask({ ...fresh, gold: 0 }, NOW, TODAY, 8).some(t => t.id.startsWith('replay:'))).toBe(false);
  });
});

// H1 h1-050 (Q2-087, the lead's "best forward" ruling): the best monsters move to the new dungeon.
describe('Bring your stars', () => {
  const c = d1Clear();
  it('GO\'s step: "Bring your stars to <dungeon>", after the supervisor; never "Relocate the team"', () => {
    const list = nextTask(c, NOW, TODAY, 8);
    const s = list.find(t => t.id === 'stars:2')!;
    expect(s.title).toMatch(/^Bring your stars to /);
    expect(list.findIndex(t => t.id === 'supervisor-permanent:1')).toBeLessThan(list.indexOf(s));
    expect(list.some(t => t.id.startsWith('relocate:'))).toBe(false);
  });
  it('one tap: Dungeon 2 gets the company\'s strongest monsters, boss rooms first; then Defend comes back', async () => {
    const { bringStars, monsterPower } = await import('../src/v04/engine/staffing');
    const after = bringStars(c, 2, NOW);
    const pw = (uid: string) => monsterPower(after, after.monsters.find(m => m.uid === uid)!);
    const d2 = stationedIn(after.dungeons[1]!);
    expect(d2.length).toBeGreaterThan(0);
    const rest = after.monsters.map(m => m.uid).filter(uid => !d2.includes(uid));
    // Nobody left behind is stronger than anyone brought.
    if (rest.length) expect(Math.max(...rest.map(pw))).toBeLessThanOrEqual(Math.min(...d2.map(pw)));
    for (const g of ['final', 'mid', 'mini'] as const) expect(after.dungeons[1]!.bosses[g].length, g).toBeGreaterThan(0);
    expect(nextTask(after, NOW, TODAY, 8).map(t => t.id)).toContain('defend:2');
    expect(nextTask(after, NOW, TODAY, 8).some(t => t.id.startsWith('stars:'))).toBe(false);
  });
  it('the desks the stars leave are refilled from the break room (and, with flatHires, the registered refill)', async () => {
    const { bringStars, registerStarRefill } = await import('../src/v04/engine/staffing');
    // More idle Lv 1 monsters than Dungeon 2 has desks: the ones not brought refill the Basement's emptied desks.
    const extra = Array.from({ length: 30 }, (_, i) => ({ ...c.monsters[0]!, uid: `m:idle${i}`, level: 1 }));
    const idle: CompanyState = { ...c, monsters: [...c.monsters, ...extra] };
    const a = bringStars(idle, 2, NOW);
    const d1 = stationedIn(a.dungeons[0]!);
    expect(d1.length).toBeGreaterThan(0);
    expect(d1.every(uid => uid.startsWith('m:idle'))).toBe(true); // the Basement's stars left; idle hires took their desks
    // S3's flatHires hook: called with the dungeons the stars left.
    let seen: number[] = [];
    registerStarRefill((x, ds) => { seen = ds; return x; });
    try { bringStars(c, 2, NOW); } finally { registerStarRefill(null); }
    expect(seen).toEqual([1]);
  });
});

