/**
 * v1.0 readiness QA (docs/audits/2026-12-25-v1-readiness-qa.md): regression tests for the Critical and High findings
 * fixed in change 20261225-claude-v1-qa-001. Each block names its finding; the probes that found them are in
 * tests/audit-probes (V1_PROBES=1) and tests/audit-probes/v1-pw.
 */
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
// @ts-ignore -- Node built-in
import { createHash, webcrypto } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { precacheManifest, renderServiceWorker } from '../scripts/sw-precache.mjs';

declare const TextEncoder: { new(): { encode(s: string): Uint8Array } };

// ---------- V1-01: a deploy where the CDN still serves the old index.html ----------
/** Runs the real generated worker's install in a sandbox with in-memory caches and a scripted network. */
function installSandbox(network: (url: string) => { status: number; body: string }) {
  const files = ['index.html', 'assets/index-new.js', 'assets/index-new.css'];
  const bodies: Record<string, string> = { 'index.html': '<script src="./assets/index-new.js"></script>', 'assets/index-new.js': 'js', 'assets/index-new.css': 'css' };
  const m = precacheManifest(files, (f: string) => bodies[f]!);
  const sw = renderServiceWorker(readFileSync('scripts/sw.template.js', 'utf8'), m);
  const stores = new Map<string, Map<string, { body: string }>>();
  const store = (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const c = stores.get(name)!;
    const key = (r: string | { url: string }) => (typeof r === 'string' ? r : r.url);
    return {
      keys: async () => [...c.keys()].map(url => ({ url })),
      put: async (r: string | { url: string }, res: { body: string }) => { c.set(key(r), res); },
      addAll: async (reqs: { url: string }[]) => {
        const got = await Promise.all(reqs.map(async r => ({ r, res: await ctx.fetch(r) })));
        if (got.some(g => !g.res.ok)) throw new TypeError('addAll: a request failed');
        for (const g of got) c.set(g.r.url, g.res);
      },
      match: async (r: string | { url: string }) => c.get(key(r)),
      delete: async () => true,
    };
  };
  const listeners: Record<string, (e: unknown) => void> = {};
  const self = { registration: { scope: 'https://x.test/da/' }, navigator: { onLine: true }, addEventListener: (t: string, f: (e: unknown) => void) => { listeners[t] = f; }, clients: { claim: async () => {} }, skipWaiting: () => {} };
  const fetched: string[] = [];
  const response = (status: number, body: string) => ({
    ok: status >= 200 && status < 300, status, body, type: 'basic',
    clone() { return response(status, body); },
    async arrayBuffer() { return new TextEncoder().encode(body).buffer; },
  });
  const ctx = {
    self, URL, crypto: webcrypto,
    Request: class { url: string; constructor(u: string | { url: string }) { this.url = typeof u === 'string' ? u : u.url; } },
    Response: { error: () => response(0, '') },
    caches: { open: async (n: string) => store(n), keys: async () => [...stores.keys()], match: async () => undefined, delete: async (n: string) => stores.delete(n) },
    fetch: async (req: string | { url: string }) => { const url = typeof req === 'string' ? req : req.url; fetched.push(url); const r = network(url); return response(r.status, r.body); },
    setTimeout: (f: () => void) => { queueMicrotask(f); return 0; },
  };
  new Function(...Object.keys(ctx), sw)(...Object.values(ctx));
  const install = () => new Promise<'installed' | 'failed'>(resolve => {
    let p: Promise<unknown> | undefined;
    listeners.install!({ waitUntil: (x: Promise<unknown>) => { p = x; } });
    p!.then(() => resolve('installed'), () => resolve('failed'));
  });
  const shell = () => [...stores.entries()].find(([n]) => n.startsWith('da-shell-'))?.[1];
  return { install, shell, fetched, bodies, manifest: m };
}
const OLD_PAGE = '<script src="./assets/index-old.js"></script>';
const path = (url: string) => new URL(url).pathname.replace(/^\/da\//, '');

describe('V1-01: the worker never precaches another build\'s index.html', () => {
  it('the manifest pins this build\'s page by its SHA-256', () => {
    const { manifest, bodies } = installSandbox(() => ({ status: 200, body: '' }));
    expect(manifest.pages).toEqual({ 'index.html': createHash('sha256').update(bodies['index.html']!).digest('hex') });
  });
  it('a CDN still serving the old page for the plain URL: the install fetches this build\'s page past that copy', async () => {
    const box = installSandbox(url => {
      const u = new URL(url);
      if (path(url) === 'index.html') return { status: 200, body: u.search ? box.bodies['index.html']! : OLD_PAGE };
      return { status: 200, body: box.bodies[path(url)] ?? '' };
    });
    expect(await box.install()).toBe('installed');
    const page = await box.shell()!.get('https://x.test/da/index.html');
    expect(page?.body).toBe(box.bodies['index.html']);
    expect(box.fetched.some(u => /index\.html\?/.test(u))).toBe(true);
  });
  it('a CDN serving the old page for every URL: the install fails (the old build keeps running; the browser retries later)', async () => {
    const box = installSandbox(url => (path(url) === 'index.html' ? { status: 200, body: OLD_PAGE } : { status: 200, body: box.bodies[path(url)] ?? '' }));
    expect(await box.install()).toBe('failed');
    expect(box.shell()).toBeUndefined(); // the half-filled cache of the failed version is not left behind (~2 MB each)
  });
  it('an up-to-date CDN: one plain fetch of the page, no cache-busting query', async () => {
    const box = installSandbox(url => ({ status: 200, body: box.bodies[path(url)] ?? '' }));
    expect(await box.install()).toBe('installed');
    expect(box.fetched.filter(u => /index\.html/.test(u))).toEqual(['https://x.test/da/index.html']);
  });
});

// ---------- V1-12: gear past Lv 100 from Dungeon 50 on does not survive a reload ----------
// Hero gear, chests and supervisor gear are rolled at round(heroLevel / 2), which passes 100 from about Dungeon 50
// (reached after a buyout or two). The save guard clamped item levels to 100 and dropped raid and statement items above
// it, so every reload lowered that gear and wiped the raid's loot. The guard now keeps the levels the game generates.
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { grantManagerGear } from '../src/v04/engine/treasury';
import { newDungeon } from '../src/v04/engine/dungeon';
import { startRaid, rollDie } from '../src/v04/engine/raid';
import { grantItem } from '../src/v04/engine/actions';
import { autoStaff } from '../src/v04/engine/staffing';
import { finishRaid } from '../src/v04/engine/raid';

const reload = (c: CompanyState) => decodeSave(encodeSave(c));
/** A starter crew posted at dungeon n (the deep dungeon replaces the first). */
function deepCompany(n: number): CompanyState {
  const c = newCompany('v1-qa-deep');
  return autoStaff({ ...c, dungeons: [newDungeon(c.seed, n)] }, n);
}

describe('V1-12: deep gear keeps its level across a reload', () => {
  it('supervisor gear from Dungeon 60 is rolled above Lv 100 and keeps its level and affix', () => {
    const c = grantManagerGear(newCompany('v1-qa-gear'), 60, 6, 'claim');
    const deep = c.inventory.filter(i => i.level > 100);
    expect(deep.length).toBeGreaterThan(0);
    const back = reload(c);
    for (const i of deep) expect(back.inventory.find(x => x.uid === i.uid)).toEqual(i);
  });
  it('a raid in progress at Dungeon 55 keeps its heroes\' gear (the loot) across a reload', () => {
    const c = rollDie(startRaid(deepCompany(55), 55));
    const gear = c.raid!.heroes.flatMap(h => h.gear);
    expect(gear.some(g => g.level > 100)).toBe(true);
    expect(reload(c).raid!.heroes.flatMap(h => h.gear)).toEqual(gear);
  });
  it('the statement of a deep raid survives a reload', () => {
    const c = finishRaid(rollDie(startRaid(deepCompany(55), 55)), true);
    expect(c.lastOutcome!.items.some(i => i.level > 100)).toBe(true);
    expect(reload(c).lastOutcome).toEqual(c.lastOutcome);
  });
  it('corrupt levels are still repaired (not finite, fractional, below 1, absurdly high)', () => {
    let c = newCompany('v1-qa-bad');
    for (const level of [0, 2.5, 1e15, -3]) c = grantItem(c, 'mop_of_malice', 'rare', level);
    const levels = JSON.parse(encodeSave(c)).company.inventory.map((i: { level: number }) => i.level);
    expect(levels).toEqual([0, 2.5, 1e15, -3]);
    const back = reload(c).inventory.map(i => i.level);
    expect(back.every(l => Number.isInteger(l) && l >= 1 && l <= 10_000)).toBe(true);
  });
});

describe('V1-03 / V1-10: save codes survive mail wrapping and a version written as text', async () => {
  const { exportCode, readCode, SAVE_VERSION } = await import('../src/v04/engine/saveTransfer');
  const { newCompany } = await import('../src/v04/engine/company');
  it('a code with hard line breaks every 60 characters still imports', () => {
    const code = exportCode(newCompany('v1-03', 0), { at: 0 });
    const wrapped = code.replace(/(.{60})/g, '$1\r\n');
    expect(wrapped).not.toBe(code);
    const r = readCode(wrapped);
    expect(r.ok).toBe(true);
  });
  it('a newer version written as text says "newer", not "damaged"', () => {
    const code = exportCode(newCompany('v1-10', 0), { at: 0 });
    const env = JSON.parse(code.slice(code.indexOf('{'), code.lastIndexOf('}') + 1));
    const r = readCode(JSON.stringify({ ...env, version: String(SAVE_VERSION + 1) }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe('newer');
  });
});
