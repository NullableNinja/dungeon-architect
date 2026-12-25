/**
 * v1.0 readiness, perf and QA follow-up (change 20261225-claude-v1-perfqa-001): regression tests for the QA audit's
 * V1-04 (the recommended stance once per fight), V1-06 (theft and benched monsters), V1-07 (the reloading tab keeps the
 * company) and V1-08 (the shift report under clock skew). docs/audits/2026-12-25-v1-readiness-qa.md has the repros.
 */
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon, postOf } from '../src/v04/engine/dungeon';
import { equip } from '../src/v04/engine/actions';
import { chooseBuild, chooseMemo, choosePath, finishRaid, leavePreview, pickOffer, recommendedStance, STANCE_ADVICE_RUNS, resolveRaidBattle, rollDie, startRaid, type RaidState } from '../src/v04/engine/raid';
import { arrange } from '../src/v04/engine/simulate';
import { breakRoom } from '../src/v04/engine/staffing';
import { emptyShiftStore, hideShift, openShift, reportOf, restampShift, SHIFT_END_MS, SHIFT_MAX_MS, startShift, type ShiftStore } from '../src/v04/ui/polish/shift';
import { holdCompanyLock, noteHandover, takeHandover, HANDOVER_KEY, HANDOVER_MS, type LockLike } from '../src/v04/ui/saveSlot';

function opened(seed: string, cleared = 4): CompanyState {
  const c = newCompany(seed);
  const { firstSession: _f, ...d1 } = c.dungeons[0]!;
  const rest = Array.from({ length: cleared - 1 }, (_, i) => ({ ...newDungeon(c.seed, i + 2, 0), cleared: true }));
  const base: CompanyState = { ...c, dungeons: [{ ...d1, cleared: true }, ...rest], seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
  return arrange(base, cleared);
}
const withRaid = (c: CompanyState, patch: Partial<RaidState>): CompanyState => ({ ...c, raid: { ...c.raid!, ...patch } });
/** A loss at dungeon `n` after the crew fought (the theft path). */
/** Play until the raid reaches `stage` (or ends). */
function playTo(c: CompanyState, stage: RaidState['stage']): CompanyState {
  for (let g = 0; g < 600 && c.raid && c.raid.stage !== stage; g++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c); else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!); else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0); else if (r.stage === 'battle') c = resolveRaidBattle(c);
  }
  return c;
}
const lose = (c: CompanyState, n: number) => finishRaid(withRaid(startRaid(c, n), { turn: 3, fought: ['x'] }), false);
/** Whether the item left the company with the thieves. */
const taken = (c: CompanyState, uid: string) => !c.inventory.some(i => i.uid === uid) && !!c.lastOutcome?.stolenItem;

// ---------- V1-06: parking valuables on benched monsters ----------
describe('V1-06 theft: only gear worn at a post is safe (R-054, "never a worn item")', () => {
  const VAULT = { uid: 'i:vault', defId: 'rusty_sword', rarity: 'legendary', level: 90, locked: false } as never;
  /** The 4-dungeon company with a benched monster (no post anywhere) and the legendary in the stockroom. */
  function setup(seed: string): { c: CompanyState; benched: string; posted: string } {
    let c = opened(seed, 4);
    const template = c.monsters[0]!;
    c = { ...c, gold: 100_000, monsters: [...c.monsters, { ...template, uid: 'm:bench', gear: {} }], inventory: [...c.inventory, VAULT] };
    const benched = breakRoom(c)[0]!;
    const posted = c.monsters.find(m => postOf(c, m.uid))!.uid;
    expect(postOf(c, benched)).toBeNull();
    return { c, benched, posted };
  }
  it('a legendary parked on a benched monster is stolen, as it is from the stockroom', () => {
    const { c, benched } = setup('v1pq-theft-a');
    expect(taken(lose(c, 4), 'i:vault')).toBe(true);
    const parked = equip(c, benched, 'i:vault');
    expect(taken(lose(parked, 4), 'i:vault')).toBe(true);
    expect(lose(parked, 4).lastOutcome!.stolenItem).toMatchObject({ rarity: 'legendary', level: 90 });
    expect(lose(parked, 4).monsters.find(m => m.uid === benched)!.gear).toEqual({}); // the slot is left empty, not dangling
  });
  it('the same item worn by a posted monster is never taken (in the raid\'s dungeon or any other)', () => {
    const { c } = setup('v1pq-theft-b');
    const posts = [...new Set(c.monsters.map(m => postOf(c, m.uid)?.n).filter((n): n is number => n !== undefined))];
    expect(posts).toContain(4);
    for (const n of posts) {
      const at = c.monsters.find(m => postOf(c, m.uid)?.n === n)!.uid;
      const worn = equip(c, at, 'i:vault');
      expect(taken(lose(worn, 4), 'i:vault'), `posted in D${n}`).toBe(false);
    }
  });
  it('the Leave preview names the same item the thieves would take', () => {
    const { c, benched } = setup('v1pq-theft-c');
    const parked = equip(c, benched, 'i:vault');
    const raid = withRaid(startRaid(parked, 4), { turn: 3, fought: ['x'] });
    expect(leavePreview(raid).item?.uid).toBe('i:vault');
  });
});

// ---------- V1-04: the recommended stance is simulated once per fight ----------
describe('V1-04 the recommended stance is computed once per waiting fight', () => {
  it('a second call on the same fight (the intro tag, then Auto-continue) returns the first result without re-simulating', () => {
    const c = playTo(startRaid(opened('v1pq-rec', 4), 4), 'battle');
    expect(c.raid?.stage).toBe('battle');
    const runs = STANCE_ADVICE_RUNS.n;
    const a = recommendedStance(c);
    expect(STANCE_ADVICE_RUNS.n).toBe(runs + 1);
    const b = recommendedStance({ ...c, lastActive: 123 }); // the same fight, a later render (only the presence stamp moved)
    expect(b).toBe(a);
    expect(STANCE_ADVICE_RUNS.n).toBe(runs + 1);
  });
  it('anything that changes the fight (the crew, the raid) is read again', () => {
    const c = playTo(startRaid(opened('v1pq-rec2', 4), 4), 'battle');
    const a = recommendedStance(c);
    // A different crew is a different matchup: it is simulated again, then the original is served again.
    const runs = STANCE_ADVICE_RUNS.n;
    const weaker = { ...c, monsters: c.monsters.map(m => ({ ...m, level: 1 })) };
    recommendedStance(weaker);
    expect(STANCE_ADVICE_RUNS.n).toBe(runs + 1);
    expect(recommendedStance(c)).toBe(a);
  });
});

// ---------- V1-08: the shift report after a clock correction ----------
describe('V1-08 shift report under clock skew (restampRewound rules: a stamp ahead of the clock is re-stamped to now)', () => {
  const H = 3_600_000, Y = 365 * 24 * H;
  const c = opened('v1pq-shift', 2);
  const won = (k: number) => ({ ...c, counters: { ...c.counters, raidsWon: c.counters.raidsWon + k } });
  const length = (s: ShiftStore) => s.report!.endedAt - s.report!.startedAt;
  it('QA SK: a year-fast clock corrected mid-shift never reports a negative length', () => {
    const t = Date.UTC(2026, 11, 25, 12);
    let s = openShift(emptyShiftStore(), c, t);
    s = openShift(s, won(3), t + Y); // a year fast: the shift "ended" (no sign of life for a year)
    s = openShift(s, won(3), t + 60_000); // the clock is corrected
    s = hideShift(s, t + 120_000);
    s = openShift(s, won(5), t + 10 * 60_000); // hidden 8 minutes: the shift ends
    expect(s.report).not.toBeNull();
    expect(length(s)).toBeGreaterThanOrEqual(0);
    expect(length(s)).toBeLessThan(SHIFT_END_MS * 2);
    expect(s.current!.lastSeen).toBeLessThanOrEqual(t + 10 * 60_000);
  });
  it('a closed tab whose last beat is far ahead of the corrected clock ends at the next open (not when real time catches up)', () => {
    const t = Date.UTC(2026, 11, 25, 12);
    const ahead = { ...startShift(c, t + Y - 20 * 60_000), lastSeen: t + Y };
    const s = openShift({ v: 1, current: ahead, report: null }, won(2), t);
    expect(s.report?.won).toBe(2);
    expect(s.report!.endedAt).toBeLessThanOrEqual(t);
    expect(length(s)).toBe(20 * 60_000); // its own length, ending now
    expect(s.current!.startedAt).toBe(t);
  });
  it('a small backwards correction (under the end window) keeps the shift running, re-stamped to now with its length kept', () => {
    const t = Date.UTC(2026, 11, 25, 12);
    const cur = { ...startShift(c, t), lastSeen: t + 60_000 };
    const s = openShift({ v: 1, current: cur, report: null }, won(1), t + 10_000);
    expect(s.report).toBeNull();
    expect(s.current!.lastSeen).toBe(t + 10_000);
    expect(s.current!.lastSeen - s.current!.startedAt).toBe(60_000);
    expect(restampShift(s.current!, t + 20_000)).toBe(s.current); // nothing ahead: unchanged
  });
  it('a huge length (a clock that jumped ahead while the tab was open) is clamped', () => {
    const t = Date.UTC(2026, 11, 25, 12);
    const r = reportOf({ ...startShift(c, t), lastSeen: t + Y }, won(1), t + Y);
    expect(r.endedAt - r.startedAt).toBe(SHIFT_MAX_MS);
    const neg = reportOf({ ...startShift(c, t + Y), lastSeen: t + Y }, won(1), t);
    expect(neg.endedAt - neg.startedAt).toBe(0);
  });
});

// ---------- V1-07: reloading the tab that runs the company ----------
/** A Web Locks stand-in (the same contract as tests/v092-saves-safety.test.tsx). */
class FakeLocks implements LockLike {
  held = new Map<string, { release: () => void; reject: (e: unknown) => void }>();
  queue: { name: string; grant: () => void }[] = [];
  request(name: string, opts: { ifAvailable?: boolean; steal?: boolean; signal?: AbortSignal }, cb: (lock: object | null) => Promise<unknown> | unknown): Promise<unknown> {
    return new Promise((resolve, reject) => {
      const grant = () => {
        let release!: () => void;
        const done = new Promise<void>(r => { release = r; });
        this.held.set(name, { release, reject });
        Promise.resolve(cb({ name })).then(() => done).then(() => { if (this.held.get(name)?.reject === reject) this.held.delete(name); this.next(name); resolve(undefined); });
      };
      if (opts.steal) { const old = this.held.get(name); if (old) { this.held.delete(name); const e = new Error('stolen'); e.name = 'AbortError'; old.reject(e); } grant(); return; }
      if (!this.held.has(name)) { grant(); return; }
      if (opts.ifAvailable) { Promise.resolve(cb(null)).then(resolve, reject); return; }
      const entry = { name, grant };
      this.queue.push(entry);
      opts.signal?.addEventListener('abort', () => { this.queue = this.queue.filter(q => q !== entry); const e = new Error('aborted'); e.name = 'AbortError'; reject(e); });
    });
  }
  close(name: string) { const h = this.held.get(name); this.held.delete(name); h?.release(); this.next(name); }
  private next(name: string) { if (this.held.has(name)) return; const i = this.queue.findIndex(q => q.name === name); if (i >= 0) this.queue.splice(i, 1)[0]!.grant(); }
}
class MemStorage { data = new Map<string, string>(); getItem(k: string) { return this.data.get(k) ?? null; } setItem(k: string, v: string) { this.data.set(k, v); } removeItem(k: string) { this.data.delete(k); } }
const tick = () => new Promise(r => setTimeout(r, 0));

describe('V1-07 the tab that reloads takes the company back from a queued tab', () => {
  it('handover marker: written by the holder on unload, read once by the same tab within HANDOVER_MS', () => {
    const s = new MemStorage();
    expect(takeHandover(s, 1000)).toBe(false);
    noteHandover(s, 1000);
    expect(s.getItem(HANDOVER_KEY)).not.toBeNull();
    expect(takeHandover(s, 1000 + HANDOVER_MS - 1)).toBe(true);
    expect(takeHandover(s, 1000 + HANDOVER_MS - 1)).toBe(false); // read once
    noteHandover(s, 1000);
    expect(takeHandover(s, 1000 + HANDOVER_MS + 1)).toBe(false); // too old: a tab reopened later queues as usual
    s.setItem(HANDOVER_KEY, 'garbage');
    expect(takeHandover(s, 1000)).toBe(false);
  });
  it('B holds, A waits; B reloads: A gets the lock for a moment, then B reclaims it and A is read-only again', async () => {
    const locks = new FakeLocks();
    const log: string[] = [];
    const handlers = (t: string) => ({ onGranted: (w: boolean) => log.push(`${t} granted${w ? ' after wait' : ''}`), onBlocked: () => log.push(`${t} blocked`), onLost: () => log.push(`${t} lost`) });
    const b = holdCompanyLock(locks, handlers('B'));
    await tick();
    const a = holdCompanyLock(locks, handlers('A'));
    await tick(); await tick();
    expect(log).toEqual(['B granted', 'A blocked']);
    // B unloads (reload): its page is gone, so the browser releases the lock and the queued A is granted.
    void b; locks.close('dungeon-architect:company');
    await tick(); await tick();
    expect(log.at(-1)).toBe('A granted after wait');
    // The reloaded B finds its handover marker and reclaims the company.
    holdCompanyLock(locks, handlers('B2'), { reclaim: true });
    await tick(); await tick();
    expect(log.slice(-2).sort()).toEqual(['A lost', 'B2 granted after wait']);
    a.release();
  });
  it('a reloaded tab with the note but no other tab is granted at once (nothing to take back)', async () => {
    const locks = new FakeLocks();
    const log: string[] = [];
    const b = holdCompanyLock(locks, { onGranted: w => log.push(`granted${w ? ' after wait' : ''}`), onBlocked: () => log.push('blocked'), onLost: () => log.push('lost') }, { reclaim: true });
    await tick(); await tick();
    expect(log).toEqual(['granted']);
    b.release();
  });
  it('without a marker the reloaded tab queues behind the other one, as before', async () => {
    const locks = new FakeLocks();
    const log: string[] = [];
    const h = (t: string) => ({ onGranted: (w: boolean) => log.push(`${t} granted${w ? ' after wait' : ''}`), onBlocked: () => log.push(`${t} blocked`), onLost: () => log.push(`${t} lost`) });
    const a = holdCompanyLock(locks, h('A'));
    await tick();
    holdCompanyLock(locks, h('B'), { reclaim: false });
    await tick(); await tick();
    expect(log).toEqual(['A granted', 'B blocked']);
    a.release();
  });
});

// ---------- readiness #11: crew-proof parties (no tank, no healer) ----------
import { CONTENT05 } from '../src/v04/engine/content05';
import { RAID } from '../src/v04/engine/data05';
import { generateRaidParty, isSustainless, sustainlessAt } from '../src/v04/engine/heroes';
import type { ClassId } from '../src/v04/engine/types';
describe('readiness #11 a party with no tank and no healer is tougher from Dungeon 5', () => {
  /** Generate dungeon n's raid-3 party with the template list narrowed to `classes` (the slot's own rng still rolls the rest). */
  const partyOf = (classes: ClassId[], n: number, seed = 'v1pq-bare') => {
    const who = CONTENT05.parties.who, all = [...who];
    try { who.splice(0, who.length, all.find(w => [...w.classes].sort().join('+') === [...classes].sort().join('+'))!); return generateRaidParty(seed, n, 3, 10).heroes; }
    finally { who.splice(0, who.length, ...all); }
  };
  const withMult = <T,>(m: number, f: () => T): T => { const was = RAID.sustainlessToughness; RAID.sustainlessToughness = m; try { return f(); } finally { RAID.sustainlessToughness = was; } };
  it('sustainless: no taunting class and no class that heals', () => {
    for (const p of [['ranger'], ['mage', 'ranger'], ['mage', 'mage'], ['ranger', 'barbarian', 'bard'], ['rogue', 'rogue'], ['bard', 'bard', 'bard', 'bard']] as ClassId[][]) expect(isSustainless(p), p.join('+')).toBe(true);
    for (const p of [['knight', 'mage'], ['paladin'], ['cleric', 'mage'], ['bard', 'paladin'], ['knight', 'rogue', 'cleric']] as ClassId[][]) expect(isSustainless(p), p.join('+')).toBe(false);
    expect(sustainlessAt(4, ['ranger'])).toBe(false);
    expect(sustainlessAt(5, ['ranger'])).toBe(true);
  });
  it(`from Dungeon ${RAID.sustainlessFromDungeon}: ×${RAID.sustainlessToughness} HP, defence and resistance, nothing else; parties with a tank or a healer are untouched`, () => {
    expect(RAID.sustainlessToughness).toBe(2.5);
    for (const n of [5, 8, 15, 30]) {
      const off = withMult(1, () => partyOf(['mage', 'ranger'], n)), on = partyOf(['mage', 'ranger'], n);
      expect(on.map(h => h.classId)).toEqual(off.map(h => h.classId));
      on.forEach((h, i) => {
        const o = off[i]!;
        expect(h.maxHp / o.maxHp, `D${n} ${h.classId}`).toBeCloseTo(2.5, 1);
        expect(h.stats.atk).toBe(o.stats.atk); expect(h.stats.mag).toBe(o.stats.mag); expect(h.stats.spd).toBe(o.stats.spd); expect(h.stats.crit).toBe(o.stats.crit);
        expect(h.stats.def).toBeGreaterThan(o.stats.def * 2); expect(h.stats.res).toBeGreaterThan(o.stats.res * 2); // gear adds a flat part after the scaling
        expect(h.name).toBe(o.name); expect(h.gear).toEqual(o.gear);
      });
      expect(partyOf(['knight', 'mage'], n)).toEqual(withMult(1, () => partyOf(['knight', 'mage'], n)));
    }
  });
  it('Dungeons 1–4 are byte-identical (the early game and its pacing guards do not move)', () => {
    for (const n of [1, 2, 3, 4]) for (const p of [['ranger'], ['mage', 'mage']] as ClassId[][]) expect(partyOf(p, n)).toEqual(withMult(1, () => partyOf(p, n)));
  });
});
