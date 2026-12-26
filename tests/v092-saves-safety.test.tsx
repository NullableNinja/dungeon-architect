// @vitest-environment jsdom
import { act as reactAct, Suspense } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { beforeAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import { addXp, soulCap } from '../src/v04/engine/actions';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { claimIncome, dungeonOf, newDungeon } from '../src/v04/engine/dungeon';
import { RAID, heroScale, raidPot } from '../src/v04/engine/data05';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { hudText } from '../src/v04/ui/shell/Hud'; // v1.0 W5; K1: the HUD pill's own number format (doc 70 §3.6.1)
import { decodeSave, encodeSave, V04_SAVE_KEY } from '../src/v04/engine/save';
import { arrange, playRaid, soulPick } from '../src/v04/engine/simulate';
import { grantManagerGear, MANAGER_GEAR_CLAIM_CAP } from '../src/v04/engine/treasury';
import { SUBS } from '../src/v04/engine/types';
import { AUTO_LOSS_LIMIT, DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { actErrorText } from '../src/v04/ui/act';
import { lazyScreen } from '../src/v04/ui/lazyScreens';
import {
  BACKUP_KEEP, backupList, createCompanyWriter, freeSaveSpace, holdCompanyLock, pruneBackups, readRev, requestPersistence, writeBackup, type LockLike,
} from '../src/v04/ui/saveSlot';
import { createSaveScheduler } from '../src/v04/ui/saveScheduler';
import { V2_ACTIVE } from './econGate';
import { prefetchStatement } from '../src/v04/ui/DungeonsScreen'; // the Quarterly Statement is a lazy chunk (bundle budget)
beforeAll(async () => { await prefetchStatement(); }); // loaded once, it renders synchronously as before

/**
 * v0.9.2 Team A, "saves and safety" (docs/41_AUDIT_ROADMAP.md): R-001, R-002, R-003, R-004, R-071, R-097, R-065,
 * R-098 and R-099. Every test here failed before its fix.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const fixture = (name: string) => readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8');

/** A localStorage stand-in with an optional byte quota; two "tabs" share one instance, like one browser profile. */
class FakeStorage implements Storage {
  data = new Map<string, string>();
  constructor(public quota = Infinity) {}
  get length() { return this.data.size; }
  key(i: number) { return [...this.data.keys()][i] ?? null; }
  getItem(k: string) { return this.data.has(k) ? this.data.get(k)! : null; }
  setItem(k: string, v: string) {
    const used = [...this.data].reduce((t, [key, val]) => t + (key === k ? 0 : key.length + val.length), 0);
    if (used + k.length + v.length > this.quota) { const e = new Error('The quota has been exceeded.'); e.name = 'QuotaExceededError'; throw e; }
    this.data.set(k, String(v));
  }
  removeItem(k: string) { this.data.delete(k); }
  clear() { this.data.clear(); }
}

/** A Web Locks stand-in: exclusive locks with ifAvailable, steal, signal and a FIFO queue (one per browser profile). */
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
        void done;
      };
      if (opts.steal) { const old = this.held.get(name); if (old) { this.held.delete(name); const e = new Error('stolen'); e.name = 'AbortError'; old.reject(e); } grant(); return; }
      if (!this.held.has(name)) { grant(); return; }
      if (opts.ifAvailable) { Promise.resolve(cb(null)).then(resolve, reject); return; }
      const entry = { name, grant };
      this.queue.push(entry);
      opts.signal?.addEventListener('abort', () => { this.queue = this.queue.filter(q => q !== entry); const e = new Error('aborted'); e.name = 'AbortError'; reject(e); });
    });
  }
  /** The tab holding `name` closes. */
  close(name: string) { const h = this.held.get(name); this.held.delete(name); h?.release(); this.next(name); }
  private next(name: string) { if (this.held.has(name)) return; const i = this.queue.findIndex(q => q.name === name); if (i >= 0) this.queue.splice(i, 1)[0]!.grant(); }
}
const tick = () => new Promise(r => setTimeout(r, 0));

// ---------- R-001: two tabs ----------
describe('R-001 two tabs on one save (REX-01, VERA-04)', () => {
  it('the stale tab cannot overwrite the newer save (Rex: raid-roll, six turns in A, Roll in B)', () => {
    const storage = new FakeStorage();
    storage.setItem(V04_SAVE_KEY, fixture('raid-roll'));
    const start = decodeSave(storage.getItem(V04_SAVE_KEY)!);
    const tabA = createCompanyWriter(storage), tabB = createCompanyWriter(storage);
    const playedInA = { ...start, gold: start.gold + 24 };
    expect(tabA.write(playedInA)).toEqual({ ok: true });
    expect(tabB.write({ ...start, gold: start.gold - 1 })).toEqual({ ok: false, reason: 'stale' });
    expect(tabB.stale).toBe(true);
    expect(decodeSave(storage.getItem(V04_SAVE_KEY)!).gold).toBe(start.gold + 24);
  });

  it('Vera: a big Collect in tab B survives a settings tick in the stale tab A', () => {
    const storage = new FakeStorage();
    storage.setItem(V04_SAVE_KEY, fixture('20h'));
    const c = decodeSave(storage.getItem(V04_SAVE_KEY)!);
    const tabA = createCompanyWriter(storage), tabB = createCompanyWriter(storage);
    expect(tabB.write({ ...c, gold: 1_668_864 }).ok).toBe(true);
    // A hears the storage event first (the browser fires it in every other tab).
    expect(tabA.noteStorage(V04_SAVE_KEY, storage.getItem(V04_SAVE_KEY))).toBe(true);
    expect(tabA.write({ ...c, prefs: { ...c.prefs, showAllFeatures: true } }).ok).toBe(false);
    expect(decodeSave(storage.getItem(V04_SAVE_KEY)!).gold).toBe(1_668_864);
  });

  it('"Use it here" adopts the newest save, and the other tab then goes stale', () => {
    const storage = new FakeStorage();
    storage.setItem(V04_SAVE_KEY, fixture('8h'));
    const c = decodeSave(storage.getItem(V04_SAVE_KEY)!);
    const tabA = createCompanyWriter(storage), tabB = createCompanyWriter(storage);
    tabA.write({ ...c, gold: 111 });
    expect(tabB.write({ ...c, gold: 222 }).ok).toBe(false);
    const adopted = tabB.adopt();
    expect('company' in adopted && adopted.company?.gold).toBe(111);
    expect(tabB.write({ ...c, gold: 333 }).ok).toBe(true);
    expect(tabA.write({ ...c, gold: 444 })).toEqual({ ok: false, reason: 'stale' });
    expect(decodeSave(storage.getItem(V04_SAVE_KEY)!).gold).toBe(333);
  });

  it('the revision lives in the envelope (optional): old saves read as revision 0 and still decode', () => {
    expect(readRev(fixture('8h'))).toBe(0);
    expect(readRev(null)).toBe(0);
    const c = decodeSave(fixture('8h'));
    const text = encodeSave(c, 7);
    expect(readRev(text)).toBe(7);
    expect(decodeSave(text)).toEqual(c);
    expect(encodeSave(c)).not.toContain('"rev"');
  });

  it('Web Locks: the second tab is read-only, takes over with "Use it here", and the first tab learns it lost the lock', async () => {
    const locks = new FakeLocks();
    const log: string[] = [];
    const a = holdCompanyLock(locks, { onGranted: w => log.push(`A granted${w ? ' after wait' : ''}`), onBlocked: () => log.push('A blocked'), onLost: () => log.push('A lost') });
    await tick();
    const b = holdCompanyLock(locks, { onGranted: w => log.push(`B granted${w ? ' after wait' : ''}`), onBlocked: () => log.push('B blocked'), onLost: () => log.push('B lost') });
    await tick(); await tick();
    expect(log).toEqual(['A granted', 'B blocked']);
    b.steal();
    await tick(); await tick();
    expect(log.slice(2).sort()).toEqual(['A lost', 'B granted after wait']);
    // B closes: A, waiting in the queue, gets the company back without a tap.
    locks.close('dungeon-architect:company');
    await tick(); await tick();
    expect(log.at(-1)).toBe('A granted after wait');
    a.release();
  });

  it('without Web Locks the tab is live at once (the revision check and storage event are the backstop)', async () => {
    const log: string[] = [];
    holdCompanyLock(null, { onGranted: w => log.push(`granted ${w}`), onBlocked: () => log.push('blocked'), onLost: () => log.push('lost') });
    await tick();
    expect(log).toEqual(['granted false']);
  });

  it('the scheduler can drop a stale pending write (takeover must not write the old company)', () => {
    const writes: number[] = [];
    const timer: { run: (() => void) | null } = { run: null };
    const s = createSaveScheduler<number>(v => writes.push(v), { setTimer: run => { timer.run = run; return 1; }, clearTimer: () => { timer.run = null; }, idle: null, target: null, isHidden: () => false });
    s.schedule(1);
    s.cancel();
    timer.run?.();
    s.flush();
    expect(writes).toEqual([]);
    expect(s.pending).toBe(false);
  });
});

// ---------- R-002: overflow ----------
describe('R-002 the hero curve and currencies stay finite to Dungeon 200 (MARCUS-04, Decision 2)', () => {
  const oldScale = (n: number, raid: number) => RAID.heroBase * RAID.dungeonPower ** (n - 1) * RAID.dungeonEscalation ** ((n - 1) * (n - 2) / 2) * (1 + RAID.raidPower * (raid - 1));
  // v0.10 balance pass (20261224-claude-v10-balance-001, docs/44 §3.2): with board fatigue the escalation stops at
  // Dungeon 4 and each later dungeon is a flat x1.3 step (was: unchanged through D60, then x2). Still finite to D200.
  it.skipIf(V2_ACTIVE)('is unchanged through the escalation cap (Dungeon 4), then steps by exactly lateDungeonPower per dungeon', () => {
    expect(RAID.escalationCap).toBe(4);
    for (let n = 1; n <= RAID.escalationCap; n++) for (const raid of [1, 5, 10]) expect(heroScale(n, raid)).toBe(oldScale(n, raid));
    for (let n = RAID.escalationCap + 1; n <= 200; n++) expect(heroScale(n, 1) / heroScale(n - 1, 1)).toBeCloseTo(RAID.lateDungeonPower, 10);
    expect(Number.isFinite(heroScale(200, 10))).toBe(true);
    expect(oldScale(97, 1)).toBeGreaterThan(1e300); // what MARCUS-04 hit: x hpMult x size x class HP is past 1.8e308
  });

  it('generated heroes have finite stats and HP at every depth to D200', () => {
    const c0 = newCompany('v092-finite');
    for (let n = 1; n <= 200; n += 1) {
      const c = { ...c0, dungeons: [...c0.dungeons, ...(n === 1 ? [] : [newDungeon(`${c0.seed}`, n)])] };
      const raid = startRaid(n === 1 ? c : { ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, bosses: { ...d.bosses, final: ['m:1'] } } : d)) }, n).raid!;
      for (const h of raid.heroes) {
        expect(Number.isFinite(h.maxHp) && h.maxHp > 0, `D${n} maxHp ${h.maxHp}`).toBe(true);
        for (const v of Object.values(h.stats)) expect(Number.isFinite(v), `D${n} stat ${v}`).toBe(true);
      }
      expect(Number.isFinite(raid.pot)).toBe(true);
      expect(Number.isFinite(raidPot(n, 10, true))).toBe(true);
    }
  });

  it('Marcus M-09: the 20 h company raids D96-D99, D150 and D200 with finite HP, gold, souls and gems (no NaN party)', () => {
    const c0 = decodeSave(fixture('20h'));
    for (const n of [96, 97, 98, 99, 150, 200]) {
      let c: CompanyState = { ...c0, raid: null, lastOutcome: null, dungeons: [...c0.dungeons.map(d => ({ ...d, cleared: true })), newDungeon(`${c0.seed}:d${n}`, n)] };
      c = arrange(c, n);
      const started = startRaid(c, n).raid!;
      expect(started.heroes.every(h => Number.isFinite(h.maxHp))).toBe(true);
      const r = playRaid(c, n);
      const out = r.company;
      for (const k of ['gold', 'souls', 'gems', 'bones'] as const) expect(Number.isFinite(out[k]), `D${n} ${k} ${out[k]}`).toBe(true);
      expect(Number.isFinite(out.lastOutcome!.gold)).toBe(true);
      // An Infinity-HP party used to be won in one roll with no fight (Infinity - Infinity = NaN downs everyone).
      expect(r.shape.rolls > 1 || r.shape.battles > 0, `D${n} ${JSON.stringify(r.shape)}`).toBe(true);
    }
  }, 60_000);
});

// ---------- R-003: itemDust hang ----------
describe('R-003 a huge itemDust cannot hang a Collect (REX-10)', () => {
  it('save repair clamps itemDust to [0, 1)', () => {
    const save = JSON.parse(fixture('8h'));
    save.company.dungeons[0].itemDust = 2 ** 53;
    save.company.dungeons[1].itemDust = -3;
    const c = decodeSave(JSON.stringify(save));
    expect(c.dungeons[0]!.itemDust).toBeLessThan(1);
    expect(c.dungeons[0]!.itemDust).toBeGreaterThanOrEqual(0);
    expect(c.dungeons[1]!.itemDust).toBe(0);
  });
  it('grantManagerGear caps the items one claim can grant, so it returns at once', () => {
    const c = decodeSave(fixture('8h'));
    const t = Date.now();
    const out = grantManagerGear(c, 1, 1e15, 'v092');
    expect(Date.now() - t).toBeLessThan(5_000);
    expect(MANAGER_GEAR_CLAIM_CAP).toBe(200);
    expect(out.counters).toEqual(c.counters);
    expect(out.inventory.length).toBeLessThanOrEqual(Math.max(200, c.inventory.length));
  });
  it('a Collect with an in-memory huge itemDust also returns', () => {
    const c0 = decodeSave(fixture('8h'));
    const d = c0.dungeons.find(x => x.manager)!;
    const c = { ...c0, dungeons: c0.dungeons.map(x => (x.n === d.n ? { ...x, itemDust: 1e15 } : x)) };
    const t = Date.now();
    claimIncome(c, d.n, d.lastClaim + 3_600_000, addXp);
    expect(Date.now() - t).toBeLessThan(5_000);
  });
});

// ---------- R-004: save repair and storage ----------
describe('R-004 save repair, backups and failed writes (REX-09, VERA-09)', () => {
  it('a null or non-finite gold, souls or rank is repaired instead of refusing the whole save', () => {
    for (const [field, value] of [['gold', null], ['souls', null], ['rank', null], ['gold', -5], ['rank', 2.5], ['souls', '12'], ['gold', undefined]] as const) {
      const save = JSON.parse(fixture('8h'));
      save.company[field] = value;
      const c = decodeSave(JSON.stringify(save));
      expect(Number.isFinite(c.gold) && c.gold >= 0).toBe(true);
      expect(Number.isFinite(c.souls) && c.souls >= 0).toBe(true);
      expect(Number.isInteger(c.rank) && c.rank >= 1).toBe(true);
    }
    // Still refused: no company at all.
    expect(() => decodeSave(JSON.stringify({ format: 'dungeon-architect-v04', version: 2 }))).toThrow();
  });

  it(`keeps only the newest ${BACKUP_KEEP} crash backups and prunes the pile left by older builds`, () => {
    const storage = new FakeStorage();
    for (let i = 1; i <= 12; i++) storage.setItem(`${V04_SAVE_KEY}:backup-${1000 + i}`, fixture('fresh'));
    storage.setItem(`${V04_SAVE_KEY}:backup`, fixture('1h'));
    storage.setItem('unrelated', 'x');
    expect(pruneBackups(storage)).toBe(13 - BACKUP_KEEP);
    expect(backupList(storage).map(b => b.key)).toEqual([1012, 1011, 1010].map(t => `${V04_SAVE_KEY}:backup-${t}`));
    writeBackup(storage, fixture('3h'), 5000);
    expect(backupList(storage).map(b => b.at)).toEqual([5000, 1012, 1011]);
    expect(storage.getItem('unrelated')).toBe('x');
    // Each listed backup says what it holds, for the Settings restore list.
    expect(backupList(storage)[0]!.summary).toMatch(/Rank \d/);
  });

  it('a failed write (quota) is reported, and freeing space removes backups so the save fits again', () => {
    const big = fixture('20h');
    const storage = new FakeStorage(big.length * 3.5);
    writeBackup(storage, big, 1); writeBackup(storage, big, 2); writeBackup(storage, big, 3);
    const writer = createCompanyWriter(storage);
    const c = decodeSave(big);
    const r = writer.write(c);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reason).toBe('failed');
    expect(freeSaveSpace(storage)).toBeGreaterThan(0);
    expect(writer.write(c)).toEqual({ ok: true });
  });

  it('asks the browser to keep the save (navigator.storage.persist) once, when available', async () => {
    let calls = 0;
    await requestPersistence({ persisted: async () => false, persist: async () => { calls++; return true; } });
    await requestPersistence({ persisted: async () => true, persist: async () => { calls++; return true; } });
    await requestPersistence(undefined);
    expect(calls).toBe(1);
  });
});

// ---------- R-071: the loss streak survives a reload ----------
describe('R-071 the three-loss Auto-continue pause survives a reload (REX-08)', () => {
  it('finishRaid counts losses in a row on the company, a win clears it, and it round-trips the save', () => {
    let c = newCompany('v092-streak');
    for (let k = 1; k <= 3; k++) { c = finishRaid(startRaid({ ...c, lastOutcome: null }, 1), false); expect(c.lossStreak).toBe(k); }
    const reloaded = decodeSave(encodeSave(c));
    expect(reloaded.lossStreak).toBe(3);
    c = finishRaid(startRaid({ ...reloaded, lastOutcome: null }, 1), true);
    expect(c.lossStreak).toBeUndefined();
  });
  it('after a reload the statement still pauses Auto-continue at three losses', () => {
    let c = newCompany('v092-streak-ui');
    for (let k = 1; k <= AUTO_LOSS_LIMIT; k++) c = finishRaid(startRaid({ ...c, lastOutcome: null }, 1), false);
    const reloaded = decodeSave(encodeSave(c)); // the module-level count starts again at 0 on a reload
    const html = renderToStaticMarkup(<DungeonsScreen company={reloaded} act={() => {}} speed={1} onSpeed={() => {}} autopilot="continue" />);
    expect(html).toContain(`${AUTO_LOSS_LIMIT} raids lost in a row`);
    expect(html).not.toContain('next raid in');
  });
  it('repair keeps a whole streak only', () => {
    const save = JSON.parse(fixture('8h'));
    save.company.lossStreak = -2;
    expect(decodeSave(JSON.stringify(save)).lossStreak).toBeUndefined();
    save.company.lossStreak = 4.7;
    expect(decodeSave(JSON.stringify(save)).lossStreak).toBe(4);
  });
});

// ---------- R-097: simulator soul cap ----------
describe('R-097 the pacing simulator never buys a capped soul stat (REX-16)', () => {
  it('soulPick skips crit and dodge once they are at their caps', () => {
    const c = decodeSave(fixture('20h'));
    // Crit and dodge at their caps are the lowest levels, so the old pick (lowest level) chose a capped stat and threw.
    const capped = { ...c, soulLevels: Object.fromEntries(SUBS.map(s => [s, soulCap(s) ?? 10_000])) as CompanyState['soulLevels'] };
    const sub = soulPick(capped);
    expect(sub).toBeDefined();
    expect(soulCap(sub!)).toBeNull();
    const allCapped = { ...c, soulLevels: Object.fromEntries(SUBS.map(s => [s, soulCap(s) ?? 0])) as CompanyState['soulLevels'] };
    expect(soulCap(soulPick(allCapped)!)).toBeNull();
  });
});

// ---------- R-065: CSP ----------
describe('R-065 Content-Security-Policy and referrer policy (VERA-10)', () => {
  it('index.html carries a tight CSP and no-referrer', () => {
    const html = readFileSync('index.html', 'utf8');
    const csp = /<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1] ?? '';
    for (const d of ["default-src 'self'", "script-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'none'", "img-src 'self' data: blob:"]) expect(csp).toContain(d);
    expect(csp).not.toMatch(/script-src[^;]*unsafe/);
    expect(html).toContain('<meta name="referrer" content="no-referrer"');
    // The CSP must come before any script or stylesheet it governs.
    expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.indexOf('<script'));
  });
});

// ---------- R-098: double activation ----------
describe('R-098 double activation shows no raw engine errors (REX-13)', () => {
  it('an action that arrives after the state moved on is silent', () => {
    for (const raw of ['The raid is not waiting for that (roll).', 'A raid is already in progress.', 'No raid in progress.', 'There is no fork to choose.', 'No battle to resolve.', 'The audit is not waiting for that.', 'Already claimed.'])
      expect(actErrorText(new Error(raw)), raw).toBeNull();
  });
  it('player-facing rule messages pass through; internal errors get friendly copy', () => {
    expect(actErrorText(new Error('Every desk is already filled.'))).toBe('Every desk is already filled.');
    expect(actErrorText(new TypeError("Cannot read properties of undefined (reading 'stage')"))).toBe('That didn’t work. Nothing was changed.');
    expect(actErrorText(new Error('Unknown card.'))).toBe('That didn’t work. Nothing was changed.');
    expect(actErrorText('boom')).toBe('That didn’t work. Nothing was changed.');
  });
  it('the app routes engine errors through the mapper', () => {
    const app = readFileSync('src/v04/ui/V04App.tsx', 'utf8');
    expect(app).toContain('actErrorText(cause)');
    expect(app).not.toContain('setToast((cause as Error).message)');
  });
});

// ---------- R-099: chunk retry ----------
describe('R-099 a failed tab chunk retries once the network is back (REX-14)', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); });
  const settle = async () => { for (let i = 0; i < 6; i++) await reactAct(async () => { await tick(); }); };

  it('the online event retries a failed screen with no tap', async () => {
    let online = false, calls = 0;
    const s = lazyScreen(() => { calls++; return online ? Promise.resolve({ Screen: () => <p data-loaded>loaded</p> }) : Promise.reject(new Error('offline')); }, m => m.Screen);
    reactAct(() => root.render(<Suspense fallback={null}><s.Component /></Suspense>));
    await settle();
    expect(host.textContent).toContain('Tap to retry');
    expect(s.ready()).toBe(false);
    online = true;
    window.dispatchEvent(new Event('online'));
    await settle();
    expect(host.querySelector('[data-loaded]')).toBeTruthy();
    expect(s.ready()).toBe(true);
    expect(calls).toBe(3);
  });

  it('one tap on Retry loads the screen once the network is back', async () => {
    let online = false;
    const s = lazyScreen(() => (online ? Promise.resolve({ Screen: () => <p data-loaded>loaded</p> }) : Promise.reject(new Error('offline'))), m => m.Screen);
    reactAct(() => root.render(<Suspense fallback={null}><s.Component /></Suspense>));
    await settle();
    online = true;
    reactAct(() => { host.querySelector<HTMLButtonElement>('.v8-chunk-retry button')!.click(); });
    await settle();
    expect(host.querySelector('[data-loaded]')).toBeTruthy();
  });

  it('a tab explainer waits for its screen, so it cannot cover the Retry button', () => {
    const app = readFileSync('src/v04/ui/V04App.tsx', 'utf8');
    expect(app).toMatch(/screenReady\(tab\)[^\n]*<ScreenExplainer/);
  });
});

// ---------- R-001 in the app: the other-tab sheet and "Use it here" ----------
describe('R-001 V04App: another tab saves, this tab turns read-only, and "Use it here" brings the newest save', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { localStorage.clear(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); localStorage.clear(); });
  const settle = async (ms = 0) => { await reactAct(async () => { await new Promise(r => setTimeout(r, ms)); }); };

  it('a storage event from another tab shows the sheet; the stale tab writes nothing; Use it here adopts', async () => {
    const { V04App } = await import('../src/v04/ui/V04App');
    localStorage.setItem(V04_SAVE_KEY, fixture('8h'));
    const start = decodeSave(fixture('8h'));
    reactAct(() => root.render(<V04App />));
    await settle(10);
    expect(document.querySelector('[data-tab-lock]')).toBeNull();
    // The other tab saves a big Collect (revision 1).
    const newer = encodeSave({ ...start, gold: 1_668_864 }, 1);
    localStorage.setItem(V04_SAVE_KEY, newer);
    reactAct(() => { window.dispatchEvent(new StorageEvent('storage', { key: V04_SAVE_KEY, newValue: newer, storageArea: localStorage })); });
    await settle(450);
    expect(document.querySelector('[data-tab-lock]')).toBeTruthy();
    // Anything this tab does now is refused and never written.
    reactAct(() => { document.querySelector<HTMLButtonElement>('button[aria-label="Menu"]')?.click(); }); // Package D: Settings is in the Menu
    await settle(1700);
    expect(decodeSave(localStorage.getItem(V04_SAVE_KEY)!).gold).toBe(1_668_864);
    const use = [...document.querySelectorAll('button')].find(b => /Use it here/.test(b.textContent ?? ''))!;
    reactAct(() => { use.click(); });
    await settle(400); // the take-over waits 250 ms for the other tab's last flush
    expect(document.querySelector('[data-tab-lock]')).toBeNull();
    expect(document.querySelector(`[aria-label="Gold ${hudText(1_668_864)}"]`)).toBeTruthy(); // v1.0 W5: the name is the shown amount
    expect(readRev(localStorage.getItem(V04_SAVE_KEY))).toBe(2); // claimed at once
  }, 30_000);
});
