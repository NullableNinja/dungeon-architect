// C3 (docs/90, Tommy's soft gates 2026-12-27): the three acts — migration, gate timing, every beat once, GO's side
// preference, the Tavern gate, and the switch off (live) unchanged.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-ins; this project does not install @types/node
import { readFileSync } from 'node:fs';
// @ts-ignore -- Node built-ins
import { execSync } from 'node:child_process';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { FEATURES, setFeature } from '../src/v04/engine/features';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { newDungeon } from '../src/v04/engine/dungeon';
import { introAllows, introSync, skipIntro } from '../src/v04/engine/intro';
import { ACT_GATES, actNow, actsAllows, repairActs, type ActsState } from '../src/v04/engine/acts/state';
import { actsFilterTask, actsGoTask, actsSync, impliedAct, migrateActs } from '../src/v04/engine/acts/sync';
import { ACT_ITEMS, actsDue, actsTidy, markActs } from '../src/v04/engine/acts/items';
import { ACTS } from '../src/v04/engine/acts/content';

const base = () => newCompany('v1-acts', 0);
const cleared = (c: CompanyState, n: number): CompanyState => {
  const ds = [...c.dungeons];
  for (let k = 1; k <= n; k++) if (!ds.some(d => d.n === k)) ds.push(newDungeon(c.seed, k, 0));
  return { ...c, dungeons: ds.map(d => (d.n <= n ? { ...d, cleared: true } : d)) };
};
const ladder = (c: CompanyState, best: number): CompanyState => ({ ...c, rivalLadder: { ...(c.rivalLadder ?? { current: best + 1 }), best, current: best + 1 } });
const hero = (c: CompanyState): CompanyState => ({ ...c, siteVisits: { ...(c.siteVisits ?? { vouchers: 0, nextAt: null, started: 0, filed: 0, chapters: 1, best: {}, agents: {}, intel: 0 }), roster: [{ card: 'h1' } as never] } as CompanyState['siteVisits'] });
const won = (c: CompanyState, n = 1): CompanyState => ({ ...c, counters: { ...c.counters, raidsWon: c.counters.raidsWon + n, raids: c.counters.raids + n } });
const lost = (c: CompanyState): CompanyState => ({ ...c, counters: { ...c.counters, raidsLost: c.counters.raidsLost + 1, raids: c.counters.raids + 1 } });
/** Show every card and beat that is due now, in order, and return the ids shown. */
const drain = (c: CompanyState): { c: CompanyState; shown: string[] } => {
  const shown: string[] = [];
  for (let it = actsDue(c); it; it = actsDue(c)) { shown.push(it.id); c = actsSync(markActs(c, it.id)); }
  return { c, shown };
};

describe('content contract (acts.json)', () => {
  it('three acts, six beats each, the events and gates the engine uses', () => {
    expect(ACTS).toHaveLength(3);
    for (const a of ACTS) { expect(a.beats).toHaveLength(6); expect(a.intro_cards.length).toBeGreaterThan(0); expect(a.outro_card.title).toBeTruthy(); }
    expect(ACTS[0]!.gate).toEqual({ dungeonsCleared: ACT_GATES.dungeonsCleared });
    expect(ACTS[1]!.gate).toEqual({ ladderBest: ACT_GATES.ladderBest });
    expect(ACTS[2]!.gate).toBeNull();
    const beats = ACT_ITEMS.filter(i => i.kind === 'beat');
    expect(beats).toHaveLength(18);
    for (const b of beats) expect(b.event).toBe(ACTS[b.act - 1]!.beats[b.beat!]!.trigger.event);
    for (const a of ACTS) for (const b of a.beats) expect(['board', 'ceo', 'pip']).toContain(b.speaker);
  });
});

describe('switch off: nothing changes', () => {
  beforeEach(() => { setFeature('acts', false); });
  afterEach(() => { setFeature('acts', null); });
  it('ships on (v0.36.1, Tommy); off: no slice, no gate, no GO row, sync is identity', () => {
    expect(FEATURES.acts).toBe(true);
    const c = base();
    expect(newPlayerCompany('v1-acts').acts).toBeUndefined();
    expect(actNow(c)).toBeNull();
    expect(actsAllows(c, 'tavern')).toBe(true);
    expect(introAllows(c, 'town_heroes')).toBe(true);
    expect(actsSync(c)).toBe(c);
    expect(actsDue(c)).toBeNull();
    expect(actsGoTask(c)).toBeNull();
    const lf = { id: 'ladder-trip', title: 't', sub: 's', why: 'w', go: { place: 'tavern' as const } };
    expect(actsFilterTask(c, lf)).toBe(lf);
  });
  it('a saved slice survives with the switch off and changes nothing', () => {
    const c = { ...base(), acts: { act: 1 as const, seen: [] } };
    expect(actsAllows(c, 'tavern')).toBe(true);
    expect(decodeSave(encodeSave(c))!.acts).toEqual({ act: 1, seen: [] });
  });
});

describe('switch on', () => {
  // Without the walkthrough unless a case turns it on (it is live since v0.36.1; its premise carries Act 1's cards).
  beforeEach(() => { setFeature('acts', true); setFeature('intro', false); });
  afterEach(() => { setFeature('acts', null); setFeature('intro', null); });

  it('a brand-new company starts in Act 1 with the Tavern closed', () => {
    const c = newPlayerCompany('v1-acts');
    expect(c.acts?.act).toBe(1);
    expect(actsAllows(c, 'tavern')).toBe(false);
    expect(introAllows(c, 'town_heroes')).toBe(false);
    expect(actsDue(c)?.id).toBe('a1.intro');
  });
  it('with the walkthrough on, its premise is Act 1\'s opening card (one premise, not two)', () => {
    setFeature('intro', true);
    const c = newPlayerCompany('v1-acts');
    expect(c.acts?.seen).toContain('a1.intro');
    expect(actsDue(c)?.id).toBe('a1:0');
    // the walkthrough's own b11 Tavern opening waits for the act: skipping the tour does not open it in Act 1
    expect(introAllows(skipIntro(c), 'town_heroes')).toBe(false);
  });

  describe('migration (a pre-acts save keeps all its access)', () => {
    it('an old save past the walkthrough had the Tavern open: Act 2, Tavern still open', () => {
      const c = base(); // no intro slice: the Tavern was open
      expect(impliedAct(c)).toBe(2);
      expect(actNow(c)).toBe(2);
      expect(actsAllows(c, 'tavern')).toBe(true);
      const m = actsSync(c);
      expect(m.acts?.act).toBe(2);
      expect(m.acts?.migrated).toBe(true);
      expect(actsTidy(m, m.acts!).seen).toEqual(expect.arrayContaining(ACT_ITEMS.filter(i => i.act === 1).map(i => i.id)));
      expect(actsDue(m)?.id).toBe('a2.intro'); // the arrival memo only
    });
    it('a save still inside the walkthrough starts Act 1 (the Tavern was closed there too)', () => {
      setFeature('intro', true);
      const c = { ...base(), intro: { beat: 'b3' as const } };
      expect(impliedAct(c)).toBe(1);
      expect(actsAllows(c, 'tavern')).toBe(false);
      const m = actsTidy(won(c), migrateActs(won(c)));
      expect(m.seen).toEqual(expect.arrayContaining(['a1.intro', 'a1:1'])); // premise and the raid already filed
    });
    it('a skipped or finished walkthrough had the Tavern open: Act 2', () => {
      setFeature('intro', true);
      expect(impliedAct({ ...base(), intro: { beat: 'b4', skipped: true } })).toBe(2);
      expect(impliedAct({ ...base(), intro: { beat: 'b11', done: true } })).toBe(2);
    });
    it('ladder level 10 done goes straight to Act 3; attained beats are marked seen', () => {
      const c = ladder(hero(cleared(base(), 4)), 12);
      expect(impliedAct(c)).toBe(3);
      const m = actsTidy(c, actsSync(c).acts!);
      expect(m.act).toBe(3);
      expect(m.migrated).toBeUndefined();
      for (const it of ACT_ITEMS.filter(i => i.act < 3)) expect(m.seen).toContain(it.id);
      expect(actsDue({ ...c, acts: m })?.id).toBe('a3.intro');
    });
    it('monotonic: a migrated act never moves back across save and reload', () => {
      const c = actsSync(ladder(hero(base()), 10));
      const back = decodeSave(encodeSave(c))!;
      expect(back.acts?.act).toBe(3);
      expect(actsSync({ ...back, rivalLadder: undefined }).acts?.act).toBe(3);
    });
  });

  describe('gate timing', () => {
    const act1 = () => newPlayerCompany('v1-acts');
    it('Act 1 closes on the HQ Dungeon 3 clear, only once the raid and its result are off screen', () => {
      let c = actsSync(cleared(act1(), 2));
      expect(c.acts?.act).toBe(1);
      c = cleared(c, 3);
      expect(actsSync({ ...c, lastOutcome: {} as never }).acts?.act).toBe(1);
      expect(actsSync({ ...c, raid: {} as never }).acts?.act).toBe(1);
      c = actsSync(c);
      expect(c.acts?.act).toBe(2);
      expect(actsAllows(c, 'tavern')).toBe(true);
    });
    it('a raid count is not a clear: many wins in Dungeon 1 keep Act 1', () => {
      expect(actsSync(won(act1(), 50)).acts?.act).toBe(1);
    });
    it('Act 2 closes at ladder best 10, not at 9, and a lost trip (no best) does not count', () => {
      let c = actsSync(hero(cleared(act1(), 3)));
      expect(c.acts?.act).toBe(2);
      c = actsSync(ladder(c, 9));
      expect(c.acts?.act).toBe(2);
      c = actsSync({ ...c, rivalLadder: { ...c.rivalLadder!, current: 10 } }); // chose level 10 but has not cleared it
      expect(c.acts?.act).toBe(2);
      c = actsSync(ladder(c, 10));
      expect(c.acts?.act).toBe(3);
    });
  });

  it('every beat and card fires exactly once across a full run, in play order', () => {
    let c = newPlayerCompany('v1-acts');
    const shown: string[] = [];
    const step = (next: CompanyState) => { const r = drain(actsSync(next)); shown.push(...r.shown); c = r.c; };
    step(c);                                   // a1.intro, a1:0
    step(won(c));                              // raid filed
    step({ ...c, attributes: { ...c.attributes, might: 2 } });
    step(cleared(c, 2));
    step(cleared(c, 3));                       // a1:5, a1.outro, a2.intro, a2:0
    step(hero(c));
    step({ ...c, rivalLadder: { best: 0, current: 1, heroes: { h1: { gear: { weapon: 'x' } as never } } } });
    step(ladder(c, 1));
    step(ladder(c, 10));                       // a2:4, a2.outro, a2:5, a3.intro, a3:0
    step(won(c));                              // joint defense
    step(ladder(c, 11));                       // joint trip, both
    step(cleared(c, 4));                       // hero ceiling
    step(ladder(c, 20));                       // dungeon ceiling
    // a1:2 (first Mixer hire posted) is the walkthrough's D1 event; it never happened in this run, so it dropped when Act 1 closed
    const expected = ACT_ITEMS.map(i => i.id).filter(id => id !== 'a1:2');
    expect(new Set(shown).size).toBe(shown.length);
    expect([...shown].sort()).toEqual([...expected].sort());
    expect(shown.indexOf('a1:5')).toBeLessThan(shown.indexOf('a1.outro'));
    expect(shown.indexOf('a2:4')).toBeLessThan(shown.indexOf('a2.outro'));
    expect(shown.indexOf('a2.outro')).toBeLessThan(shown.indexOf('a2:5'));
    expect(shown.indexOf('a2:5')).toBeLessThan(shown.indexOf('a3.intro'));
    expect(shown.indexOf('a3:5')).toBeLessThan(shown.indexOf('a3.outro')); // Act 3's receipt: both assignments filed
    // nothing repeats: a reload and further play show nothing new
    expect(drain(actsSync(won(decodeSave(encodeSave(c))!))).shown).toEqual([]);
  });

  it('the Mixer beat fires on any first Mixer hire (a tour-skipper too), once', () => {
    let c = actsSync(newPlayerCompany('v1-acts'));
    c = drain(c).c;
    expect(c.acts?.seen).not.toContain('a1:2');
    c = actsSync({ ...c, stats: { ...c.stats, hires: 1 } });
    const r = drain(c);
    expect(r.shown).toEqual(['a1:2']);
    expect(drain(actsSync({ ...r.c, stats: { ...r.c.stats, hires: 2 } })).shown).toEqual([]);
  });
  it('a live act change drops the closed act\'s beats that never happened, when the layer next shows something', () => {
    let c = drain(actsSync(newPlayerCompany('v1-acts'))).c;
    c = actsSync(cleared(c, 3));
    expect(c.acts?.act).toBe(2);
    const r = drain(c);
    expect(r.shown).toEqual(['a1:4', 'a1:5', 'a1.outro', 'a2.intro', 'a2:0']);
    expect(r.c.acts?.seen).toEqual(expect.arrayContaining(['a1:1', 'a1:2', 'a1:3'])); // dropped, never shown
    expect(drain(actsSync({ ...r.c, stats: { ...r.c.stats, hires: 1 } })).shown).toEqual([]); // a hire in Act 2 is not Act 1's beat
  });

  describe('GO', () => {
    it('Act 1: no acts row, and leapfrog\'s Tavern rows are dropped while the Tavern is closed', () => {
      const c = newPlayerCompany('v1-acts');
      expect(actsGoTask(c)).toBeNull();
      expect(actsFilterTask(c, { id: 'ladder-trip', title: 't', sub: 's', why: 'w', go: { place: 'tavern' } })).toBeNull();
      expect(actsFilterTask(c, { id: 'x', title: 't', sub: 's', why: 'w', go: { defend: true } })).not.toBeNull();
    });
    it('Act 2 pushes the contractor work (hire, then the ladder) in place of the paid fix, until level 10', () => {
      let c = actsSync(cleared(newPlayerCompany('v1-acts'), 3));
      expect(actsGoTask(c)).toMatchObject({ id: 'acts-hire-hero', go: { place: 'tavern' }, replacesPaid: true });
      c = actsSync(ladder(hero(c), 4));
      expect(actsGoTask(c)).toMatchObject({ id: 'acts-ladder', title: 'Rival ladder: level 5' });
      expect(actsGoTask({ ...c, raid: {} as never })).toBeNull();
    });
    it('Act 3 starts on Dungeons, then alternates; a loss does not take the turn', () => {
      let c = actsSync(ladder(hero(cleared(base(), 3)), 10));
      expect(c.acts?.act).toBe(3);
      expect(actsGoTask(c)?.go).toEqual({ defend: true });
      c = actsSync(lost(c));
      expect(actsGoTask(c)?.go).toEqual({ defend: true });
      c = actsSync(won(c));
      expect(actsGoTask(c)?.go).toEqual({ place: 'tavern' });
      c = actsSync(ladder(c, 11));
      expect(actsGoTask(c)?.go).toEqual({ defend: true });
    });
  });

  it('repair: junk drops (migrated again), a good slice round-trips', () => {
    expect(repairActs(null)).toBeUndefined();
    expect(repairActs({ act: 4 })).toBeUndefined();
    const s: ActsState = { act: 2, seen: ['a1.intro', 'a2:3'], work: { raids: 3, trips: 1 }, at: { raids: 1, trips: 0, deepest: 3, ladder: 0 }, last: 'hero' };
    expect(repairActs(s)).toEqual(s);
    expect(repairActs({ act: 3, seen: ['bogus', 'a3:9', 'a3:1'], joint: { defense: true, trip: 'x' } })).toEqual({ act: 3, seen: ['a3:1'], joint: { defense: true } });
  });

  it('introSync leaves the acts alone (the acts have their own sync)', () => {
    const c = newPlayerCompany('v1-acts');
    expect(introSync(c).acts).toBe(c.acts);
  });
});

describe('bundle: the copy is lazy', () => {
  it('only lazy modules import acts.json / engine/acts/content', () => {
    const hits = execSync("grep -rlE \"from .*(acts/content|acts/acts\\.json)\" src || true", { encoding: 'utf8' }).trim().split('\n').filter(Boolean).sort();
    expect(hits).toEqual(['src/v04/engine/acts/content.ts', 'src/v04/ui/acts/ActsLayer.tsx', 'src/v04/ui/intro/IntroLayer.tsx']);
    const items = execSync("grep -rlE \"from .*acts/items'\" src || true", { encoding: 'utf8' }).trim().split('\n').filter(Boolean).sort();
    expect(items).toEqual(['src/v04/ui/acts/ActsLayer.tsx']); // and content.ts's type-only import
    expect(readFileSync('src/v04/engine/acts/content.ts', 'utf8')).toMatch(/import type \{ ActItem \} from '\.\/items'/);
    expect(readFileSync('src/v04/ui/V04App.tsx', 'utf8')).toMatch(/lazy\(\(\) => import\('\.\/acts\/ActsLayer'\)/);
  });
});
