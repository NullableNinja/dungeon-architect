// H1 (20261227-claude-h1-045, the lead from Tommy's Basement clear): a cleared dungeon keeps its crew under its supervisor.
// After a clear GO never suggests relocating it, never offers the new dungeon's raid while it stands empty, and walks
// the sequence: the supervisor, posting anyone idle, then "Staff <new dungeon>" (a hire). Short of gold for anything
// useful, GO suggests "Replay <dungeon> for gold" (the lead: Tommy couldn't find how to replay the Basement).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { playRaid } from '../src/v04/engine/simulate';
import { dismissOutcome } from '../src/v04/engine/raid';
import { getStronger } from '../src/v04/engine/advice';
import { nextTask } from '../src/v04/engine/nextTask';
import { nextSteps } from '../src/v04/engine/nextStep';
import { FEATURE_DEFAULTS, featureOn, setFeature } from '../src/v04/engine/features';
import { stationedIn } from '../src/v04/engine/dungeon';
import { defendState } from '../src/v04/ui/defend';
import type { CompanyState } from '../src/v04/engine/company';

const NOW = Date.UTC(2026, 11, 27, 12), TODAY = '2026-12-27';
/** A new company played to its Dungeon 1 clear (the walkthrough off: a plain company; the sim's realistic fixes on a loss). */
function d1Clear(seed = 'h1-clear'): CompanyState {
  // The fixture is the same save whatever the live default: played to the clear with flatHires pinned off (h1-058).
  const was = featureOn('flatHires'); // restored after: a describe's own pin must survive the fixture
  setFeature('intro', false); setFeature('flatHires', false);
  try {
    let c = newPlayerCompany(seed);
    for (let k = 0; k < 40 && !c.dungeons[0]!.cleared; k++) { const r = playRaid(c, 1); c = dismissOutcome(r.company); if (!r.won) { const t = getStronger(c, 1)[0]; if (t && t.kind !== 'replay') c = t.apply(c); } }
    return c;
  } finally { setFeature('intro', null); setFeature('flatHires', was === FEATURE_DEFAULTS.flatHires ? null : was); }
}
const ids = (c: CompanyState) => nextTask(c, NOW, TODAY, 8).map(t => t.id);

describe('after a clear: the crew stays, GO staffs the new dungeon', () => {
  // h1-045's steps are the switch-off (paid-hire) flow: pinned off, so they hold once flatHires ships live (h1-058).
  beforeEach(() => setFeature('flatHires', false));
  afterEach(() => setFeature('flatHires', null));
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
    // With `flatHires` off (h1-051): today's post-clear steps; "Bring your stars" ships with flatHires (below).
    expect(list.map(t => t.id)).toEqual(['supervisor-permanent:1', 'staff:2']);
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
    expect(list.map(t => t.id)).toEqual(['supervisor-permanent:1', 'replay:1']);
    expect(r!.title).toMatch(/^Replay .+ for gold$/);
    const after = r!.apply!(poor);
    expect(after.raid?.dungeon).toBe(1);
  });
});

describe('Replay for gold, generally', () => {
  // h1-045's steps are the switch-off (paid-hire) flow: pinned off, so they hold once flatHires ships live (h1-058).
  beforeEach(() => setFeature('flatHires', false));
  afterEach(() => setFeature('flatHires', null));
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

// H1 h1-050/h1-051 (Q2-087, the lead's "best forward" ruling): the best monsters move to the new dungeon. It ships
// with S3's flat-price free hires and refill, behind `flatHires`, so the Basement is never left empty.
describe('Bring your stars (flatHires on)', () => {
  const c = d1Clear();
  let bringStarsFull = (): CompanyState => c;
  // The refill as S3's main.tsx registers it (refillStarDesks: Refill desks for each dungeon, deepest first).
  beforeEach(async () => {
    setFeature('flatHires', true);
    const [{ registerStarRefill }, { refillDesks }] = await Promise.all([import('../src/v04/engine/staffing'), import('../src/v04/engine/refill')]);
    registerStarRefill((x, ds) => [...ds].sort((a, b) => b - a).reduce((y, n) => refillDesks(y, n).company, x));
    const { bringStars } = await import('../src/v04/engine/staffing');
    bringStarsFull = () => bringStars(c, 2, NOW);
  });
  afterEach(async () => { setFeature('flatHires', null); (await import('../src/v04/engine/staffing')).registerStarRefill(null); });
  it('GO\'s sequence: supervisor, "Bring your stars to <dungeon>", then a hire or a replay for desks still empty; never "Relocate"', () => {
    const list = nextTask(c, NOW, TODAY, 8);
    const s = list.find(t => t.id === 'stars:2')!;
    expect(s.title).toMatch(/^Bring your stars to /);
    expect(list[0]!.id).toBe('supervisor-permanent:1');
    expect(list[1]!.id).toBe('stars:2');
    expect(list.some(t => t.id.startsWith('relocate:'))).toBe(false);
  });
  it('one tap: only stars (stronger than a free common) move, boss rooms first; weaker ones stay home; free commons fill the rest', async () => {
    const { bringStars, freeCommonPower, monsterPower } = await import('../src/v04/engine/staffing');
    const { emptyDesksIn } = await import('../src/v04/engine/refill');
    const floor = freeCommonPower(c), pw = (uid: string) => monsterPower(c, c.monsters.find(m => m.uid === uid)!);
    const stars = c.monsters.filter(m => monsterPower(c, m) > floor).map(m => m.uid);
    const weak = c.monsters.filter(m => monsterPower(c, m) <= floor).map(m => m.uid);
    // The D1-clear save (h1-clear): the free floor is the board's strongest free common; 156 and 149 sit at or under it.
    expect(floor).toBeGreaterThan(0);
    expect(stars.length).toBeGreaterThan(0);
    expect(weak.length, 'some of the Basement crew are weaker than a free common').toBeGreaterThan(0);
    const after = bringStars(c, 2, NOW);
    const d2 = stationedIn(after.dungeons[1]!), d1 = stationedIn(after.dungeons[0]!);
    for (const uid of stars) expect(d2, `star ${pw(uid)} moves`).toContain(uid);
    for (const uid of weak) expect(d1, `${pw(uid)} stays home`).toContain(uid);
    for (const g of ['final', 'mid', 'mini'] as const) expect(after.dungeons[1]!.bosses[g].length, g).toBeGreaterThan(0);
    // The destination's remaining desks and the desks the stars left: free commons, one pass. Neither dungeon is short.
    expect(emptyDesksIn(after, 2), 'Dungeon 2 is full').toBe(0);
    expect(emptyDesksIn(after, 1), 'the Basement is full').toBe(0);
    const fresh = after.monsters.filter(m => !c.monsters.some(o => o.uid === m.uid)).map(m => m.uid);
    expect(fresh.length).toBeGreaterThan(0);
    expect(fresh.some(uid => d2.includes(uid)), 'free commons fill Dungeon 2').toBe(true);
    expect(nextTask(after, NOW, TODAY, 8).map(t => t.id)).toContain('defend:2');
    expect(nextTask(after, NOW, TODAY, 8).some(t => t.id.startsWith('stars:'))).toBe(false);
  });
  it('the floor is the best free common right now: max(the board\'s free seats, every common type), probed without hiring', async () => {
    const { freeCommonPower, monsterPower } = await import('../src/v04/engine/staffing');
    const { tavernOffers, tavernRarities } = await import('../src/v04/engine/actions');
    const { recruitLevel, hireCostFor } = await import('../src/v04/engine/roster');
    const { COMMON_MONSTER_IDS } = await import('../src/v04/engine/types');
    const level = recruitLevel(c, 'tavern'), r = tavernRarities(c), offers = tavernOffers(c);
    const probe = (m: CompanyState['monsters'][number]) => monsterPower({ ...c, monsters: [...c.monsters, m] }, m);
    const base = { uid: 'm:probe', level, xp: 0, gear: {} };
    const seats = c.tavern.candidates.flatMap((type, i) => (hireCostFor(c, type, r[i]) === 0 ? [probe({ ...base, ...offers[i], type, rarity: r[i] })] : []));
    const types = COMMON_MONSTER_IDS.map(type => probe({ ...base, type, rarity: 'common' }));
    expect(freeCommonPower(c)).toBe(Math.max(...seats, ...types));
    // S3: a hire probe throws under flatHires when no desk waits (a 0-price hire needs one). Full desks must not zero it.
    const full = bringStarsFull();
    expect(freeCommonPower(full)).toBeGreaterThan(0);
  });
  it('nobody beats a free common: GO reads "Staff Dungeon 2 · Free" and the tap fills it with free commons; the Basement is untouched', async () => {
    const { bringStars, freeCommonPower, monsterPower, starsToBring } = await import('../src/v04/engine/staffing');
    const { emptyDesksIn } = await import('../src/v04/engine/refill');
    // Every monster back at level 1, ungeared, common: weaker than today's free recruit (level 3).
    const weak: CompanyState = { ...c, monsters: c.monsters.map(m => ({ ...m, level: 1, xp: 0, gear: {}, rarity: 'common' as const, career: undefined, renewals: 0 })) };
    const floor = freeCommonPower(weak);
    expect(weak.monsters.every(m => monsterPower(weak, m) <= floor)).toBe(true);
    expect(starsToBring(weak, 2)).toEqual([]);
    const step = nextTask(weak, NOW, TODAY, 8).find(t => t.id === 'stars:2')!;
    expect(step.title).toMatch(/^Staff /); // "Staff <Dungeon 2's name> · Free"
    expect(step.cost).toBe('Free');
    const after = step.apply!(weak);
    expect(JSON.stringify(after.dungeons[0])).toBe(JSON.stringify(weak.dungeons[0]));
    expect(emptyDesksIn(after, 2)).toBe(0);
    expect(bringStars(weak, 2, NOW).dungeons[1]).toEqual(after.dungeons[1]);
  });
  it('a weak monster already in the destination is not sent away when no star needs its desk', async () => {
    const { bringStars, registerStarRefill, seat } = await import('../src/v04/engine/staffing');
    registerStarRefill(null); // no refill: only the move itself
    const weak: CompanyState = { ...c, monsters: c.monsters.map(m => ({ ...m, level: 1, xp: 0, gear: {}, rarity: 'common' as const, career: undefined, renewals: 0 })) };
    const one = stationedIn(weak.dungeons[0]!)[0]!;
    const unposted: CompanyState = { ...weak, dungeons: weak.dungeons.map((d, i) => i ? d : { ...d, bosses: { final: d.bosses.final.filter(u => u !== one), mid: d.bosses.mid.filter(u => u !== one), mini: d.bosses.mini.filter(u => u !== one) }, rooms: Object.fromEntries(Object.entries(d.rooms).map(([k, v]) => [k, v.filter(u => u !== one)])) }) };
    const withOne = seat(unposted, 2, [one]);
    expect(stationedIn(withOne.dungeons[1]!)).toEqual([one]);
    const after = bringStars(withOne, 2, NOW);
    expect(after.dungeons).toEqual(withOne.dungeons);
  });


  it('with flatHires off it changes nothing, and GO offers no stars step', async () => {
    const { bringStars, starsToBring } = await import('../src/v04/engine/staffing');
    setFeature('flatHires', false);
    expect(bringStars(c, 2, NOW)).toBe(c);
    expect(starsToBring(c, 2)).toEqual([]);
    expect(nextTask(c, NOW, TODAY, 8).some(t => t.id.startsWith('stars:'))).toBe(false);
  });
});
