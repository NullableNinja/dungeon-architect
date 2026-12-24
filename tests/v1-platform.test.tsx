// @vitest-environment jsdom
/**
 * v1.0 W8 platform (docs/46_PLATFORM.md): save codes (export/import), the service-worker manifest, the update flow,
 * persistence status and the CSP that lets the worker and manifest load.
 */
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { act as actDom } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { codeFileName, exportCode, readCode, SAVE_VERSION } from '../src/v04/engine/saveTransfer';
import { precacheManifest, renderServiceWorker, type PrecacheManifest } from '../scripts/sw-precache.mjs';
import { applyUpdate, markUpdateWaiting, offlineStatus, persistenceStatus, registerServiceWorker, resetUpdateState, updateReady, WARM_DELAY_MS } from '../src/v04/ui/platform/pwa';
import { SaveCode, UpdateToast, summaryLines } from '../src/v04/ui/platform/Platform';

const company = (seed = 'w8-platform'): CompanyState => ({ ...newCompany(seed), gold: 1234, rank: 3 });

describe('save codes: export and import', () => {
  it('round-trips a company through a code', () => {
    const c = company();
    const code = exportCode(c, { at: Date.UTC(2026, 11, 24), build: 'v0.9.2 · build abc', playMs: 3_600_000 });
    const r = readCode(code);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.company).toEqual(decodeSave(encodeSave(c)));
    expect(r.company.gold).toBe(1234);
    expect(r.company.seed).toBe(c.seed);
    expect(r.summary).toMatchObject({ rank: 3, dungeon: 1, raids: 0, gold: 1234, playMs: 3_600_000, exportedAt: Date.UTC(2026, 11, 24) });
    expect(summaryLines(r.summary)[0]).toMatch(/^Rank 3 · /);
    expect(summaryLines(r.summary)[1]).toMatch(/^Dungeon 1 · 0 raids · \d+ monsters? · /);
  });

  it('is the ordinary save envelope (a stored save pastes in as a code, and a code loads as a save)', () => {
    const c = company();
    const code = JSON.parse(exportCode(c, { at: 1 }));
    expect(code).toMatchObject({ format: 'dungeon-architect-v04', version: SAVE_VERSION, exported: { at: 1 } });
    const stored = readCode(encodeSave(c, 7));
    expect(stored.ok && stored.summary.playMs).toBe(null);
  });

  it('ignores text around the code (chat apps, quotes, line breaks)', () => {
    const code = exportCode(company(), { at: 5 });
    const r = readCode(`Here's my save!\n\n${code}\u200b\n-- Sent from my phone`);
    expect(r.ok).toBe(true);
  });

  it('refuses empty, foreign, cut-short and corrupt codes with plain messages', () => {
    expect(readCode('   ')).toMatchObject({ ok: false, reason: 'empty' });
    expect(readCode('hello')).toMatchObject({ ok: false, reason: 'not-a-save' });
    expect(readCode('{"format":"some-other-game","version":2,"company":{}}')).toMatchObject({ ok: false, reason: 'not-a-save' });
    const code = exportCode(company(), { at: 5 });
    expect(readCode(code.slice(0, code.length / 2) + '}')).toMatchObject({ ok: false, reason: 'damaged' });
    // Parses, but the crew is missing: decodeSave refuses it, exactly as it would a stored save.
    expect(readCode('{"format":"dungeon-architect-v04","version":2,"company":{"seed":"x"}}')).toMatchObject({ ok: false, reason: 'damaged' });
    for (const bad of ['', 'null', '[]', '{"format":"dungeon-architect-v04"}']) expect(readCode(bad).ok).toBe(false);
  });

  it('repairs a damaged but readable code through the normal load path', () => {
    const c = company();
    const env = JSON.parse(exportCode(c, { at: 5 }));
    env.company.gold = -50; env.company.souls = null;
    const r = readCode(JSON.stringify(env));
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.company.gold).toBe(0); expect(r.company.souls).toBe(0); }
  });

  it('version guard: a code from a newer build is refused with an update message; v1 codes migrate', () => {
    const env = JSON.parse(exportCode(company(), { at: 5 }));
    const r = readCode(JSON.stringify({ ...env, version: SAVE_VERSION + 1 }));
    expect(r).toMatchObject({ ok: false, reason: 'newer' });
    expect(!r.ok && r.message).toMatch(/newer version/);
    const v1 = { format: 'dungeon-architect-v04', version: 1, company: { seed: 'old', gold: 10, souls: 0, rank: 1, attributes: env.company.attributes, soulLevels: env.company.soulLevels, monsters: [], inventory: [] } };
    expect(readCode(JSON.stringify(v1)).ok).toBe(true);
  });

  it('drops a malformed export note instead of trusting it', () => {
    const env = JSON.parse(exportCode(company(), { at: 5, playMs: 100 }));
    const r = readCode(JSON.stringify({ ...env, exported: { at: 'yesterday', playMs: -3 } }));
    expect(r.ok && r.summary).toMatchObject({ playMs: null, exportedAt: null });
  });

  it('names the download after the rank and date', () => {
    expect(codeFileName({ rank: 7 }, Date.UTC(2026, 11, 24, 12))).toBe('dungeon-architect-rank-7-2026-12-24.txt');
  });
});

describe('service worker manifest (scripts/sw-precache.mjs)', () => {
  const files = ['index.html', 'sw.js', 'manifest.webmanifest', 'favicon.png', 'apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
    'assets/index-abc.js', 'assets/index-abc.js.map', 'assets/index-def.css', 'assets/CrewScreen-x.js', 'assets/nunito-400.woff2', 'assets/nunito-400.woff', 'assets/goblin-1.webp', 'assets/board-2.webp'];
  const bytes = (f: string) => `bytes of ${f}`;
  it('precaches the shell (page, chunks, styles, woff2, manifest, small icons) and caches art on use', () => {
    const m = precacheManifest(files, bytes);
    expect(m.shell).toEqual(['apple-touch-icon.png', 'assets/CrewScreen-x.js', 'assets/index-abc.js', 'assets/index-def.css', 'assets/nunito-400.woff2', 'favicon.png', 'icons/icon-192.png', 'index.html', 'manifest.webmanifest']);
    expect(m.art).toEqual(['assets/board-2.webp', 'assets/goblin-1.webp']);
    expect(m.version).toMatch(/^[0-9a-f]{12}$/);
  });
  it('changes version when any shell byte changes, not when art is added', () => {
    const a = precacheManifest(files, bytes).version;
    expect(precacheManifest(files, f => (f === 'index.html' ? 'new page' : bytes(f))).version).not.toBe(a);
    expect(precacheManifest([...files, 'assets/new-art.webp'], bytes).version).toBe(a);
  });
  it('renders the worker from the template with the manifest in place', () => {
    const template = readFileSync('scripts/sw.template.js', 'utf8');
    const m = precacheManifest(files, bytes);
    const sw = renderServiceWorker(template, m);
    expect(sw).toContain(JSON.stringify(m));
    expect(sw).not.toContain('__DA_PRECACHE__');
    // The worker never takes over by itself: skipWaiting only answers the page's message.
    expect(sw.match(/skipWaiting\(\)/g)).toHaveLength(1);
    expect(sw).toMatch(/type === 'SKIP_WAITING'\) self\.skipWaiting\(\)/);
    expect(() => renderServiceWorker('no placeholder', m)).toThrow();
  });
});

describe('the worker warms all the art even when the CDN is still cold (release smoke, v0.10.2–v0.10.4)', () => {
  /** Runs the real generated worker in a sandbox with in-memory caches and a scripted network. */
  function sandbox(art: string[], network: (url: string, attempt: number) => 'ok' | '404' | 'throw',
    options: { channel?: PrecacheManifest['channel']; scope?: string; stores?: Map<string, Map<string, unknown>> } = {}) {
    const m = { version: 'abcdef012345', shell: ['index.html'], art, channel: options.channel };
    const sw = renderServiceWorker(readFileSync('scripts/sw.template.js', 'utf8'), m);
    const stores = options.stores ?? new Map<string, Map<string, unknown>>();
    const store = (name: string) => { if (!stores.has(name)) stores.set(name, new Map()); const c = stores.get(name)!;
      return { keys: async () => [...c.keys()].map(url => ({ url })),
        put: async (url: string, res: unknown) => { c.set(url, res); }, addAll: async () => {},
        delete: async ({ url }: { url: string }) => c.delete(url), match: async (url: string) => c.get(url) }; };
    const tries = new Map<string, number>();
    const listeners: Record<string, (e: unknown) => void> = {};
    const self = { registration: { scope: options.scope ?? 'https://x.test/da/' }, navigator: { onLine: true }, addEventListener: (t: string, f: (e: unknown) => void) => { listeners[t] = f; }, clients: { claim: async () => {} } };
    const ctx = {
      self, URL, Request: class { url: string; constructor(u: string) { this.url = u; } }, Response: { error: () => ({ ok: false }) },
      caches: { open: async (n: string) => store(n), keys: async () => [...stores.keys()],
        match: async (url: string, { cacheName }: { cacheName?: string } = {}) => cacheName
          ? stores.get(cacheName)?.get(url) : [...stores.values()].find(s => s.has(url))?.get(url),
        delete: async (name: string) => stores.delete(name) },
      fetch: async (req: string | { url: string }) => { const url = typeof req === 'string' ? req : req.url; const n = (tries.get(url) ?? 0) + 1; tries.set(url, n); const r = network(url, n);
        if (r === 'throw') throw new TypeError('network'); return { ok: r === 'ok', status: r === 'ok' ? 200 : 404 }; },
      setTimeout: (f: () => void) => { queueMicrotask(f); return 0; }, // retry delays elapse at once in the test
    };
    // The worker's globals (self, caches, fetch, …) are the wrapper's parameters, so it sees only this sandbox.
    new Function(...Object.keys(ctx), sw)(...Object.values(ctx));
    const extend = (event: string, data?: { type: string }) => {
      let work: Promise<unknown> | undefined;
      listeners[event]!({ data, waitUntil: (promise: Promise<unknown>) => { work = promise; } });
      return work!;
    };
    const request = (url: string, mode: RequestMode = 'cors') => {
      let response: Promise<unknown> | undefined;
      listeners.fetch!({ request: { method: 'GET', url, mode }, respondWith: (promise: Promise<unknown>) => { response = promise; } });
      return response;
    };
    return { warm: () => extend('message', { type: 'WARM_ART' }), activate: () => extend('activate'), request,
      cached: () => stores.get('da-art-v1')?.size ?? 0, self, tries };
  }
  const art = Array.from({ length: 40 }, (_, i) => `assets/art-${i}.webp`);
  it('retries files the CDN failed or 404ed on the first passes, and every lane keeps going after an error', async () => {
    const box = sandbox(art, (url, n) => (n <= 2 && /art-(\d*[05])\.webp$/.test(url) ? (n === 1 ? 'throw' : '404') : 'ok'));
    await box.warm();
    expect(box.cached()).toBe(art.length);
  });
  it('stops cleanly when the device goes offline, and the next warm finishes the rest', async () => {
    let offline = true;
    const box = sandbox(art, url => (offline && /art-3\d\.webp$/.test(url) ? 'throw' : 'ok'));
    box.self.navigator.onLine = false;
    await box.warm();
    expect(box.cached()).toBeLessThan(art.length);
    offline = false; box.self.navigator.onLine = true;
    await box.warm();
    expect(box.cached()).toBe(art.length);
  });

  it('isolates child-scope cleanup and offline fallback while the parent passes through child navigations', async () => {
    const parentUrl = 'https://x.test/da/';
    const draftUrl = parentUrl + 'chatgpt-draft/';
    const artPath = 'assets/board.webp';
    const onlyInParent = draftUrl + 'unknown.webp';
    const active = 'abcdef012345';
    const rootArt = new Map([[parentUrl + artPath, 'live art'], [onlyInParent, 'root fallback']]);
    const draftArt = new Map([[draftUrl + artPath, 'draft art'], [draftUrl + 'removed.webp', 'obsolete draft art']]);
    const stores = new Map<string, Map<string, unknown>>([
      ['da-shell-old', new Map()], [`da-shell-${active}`, new Map([[parentUrl + 'index.html', 'live page']])],
      ['da-art-v1', rootArt],
      ['da-chatgpt-draft-shell-old', new Map()],
      [`da-chatgpt-draft-shell-${active}`, new Map([[draftUrl + 'index.html', 'draft page']])],
      ['da-chatgpt-draft-art-v1', draftArt],
    ]);
    const offline = () => 'throw' as const;
    const root = sandbox([artPath], offline, { scope: parentUrl, stores });
    const draft = sandbox([artPath], offline, { scope: draftUrl, stores, channel: 'chatgpt-draft' });
    expect(root.request(draftUrl, 'navigate')).toBeUndefined();
    expect(root.request(draftUrl + 'index.html?x=1', 'navigate')).toBeUndefined();
    expect(draft.request(parentUrl, 'navigate')).toBeUndefined();
    await draft.activate();
    expect(stores.has('da-chatgpt-draft-shell-old')).toBe(false);
    expect(stores.has('da-shell-old')).toBe(true);
    expect(rootArt.get(onlyInParent)).toBe('root fallback');
    expect(draftArt.has(draftUrl + 'removed.webp')).toBe(false);
    await expect(draft.request(onlyInParent)).resolves.toEqual({ ok: false });
    await root.activate();
    expect(stores.has('da-shell-old')).toBe(false);
    expect(stores.has(`da-chatgpt-draft-shell-${active}`)).toBe(true);
    await expect(root.request(parentUrl, 'navigate')).resolves.toBe('live page');
    await expect(draft.request(draftUrl, 'navigate')).resolves.toBe('draft page');
    await expect(root.request(parentUrl + artPath)).resolves.toBe('live art');
    await expect(draft.request(draftUrl + artPath)).resolves.toBe('draft art');
  });
});

describe('manifest and CSP', () => {
  it('index.html links the manifest and the CSP allows only this origin\'s worker and manifest', () => {
    const html = readFileSync('index.html', 'utf8');
    const csp = /<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1] ?? '';
    expect(csp).toContain("worker-src 'self'");
    expect(csp).toContain("manifest-src 'self'");
    expect(csp).not.toMatch(/worker-src[^;]*(\*|blob:|data:)/);
    expect(html).toContain('<link rel="manifest" href="./manifest.webmanifest" />');
  });
  it('the web manifest is installable from the GitHub Pages sub-path', () => {
    const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
    expect(m).toMatchObject({ name: 'Dungeon Architect', display: 'standalone', orientation: 'portrait', start_url: './', scope: './' });
    const theme = readFileSync('src/v04/ui/theme09.css', 'utf8');
    expect(theme).toContain(`--v9-basalt: ${m.theme_color}`);
    expect(theme).toContain(`--v9-basalt-dk: ${m.background_color}`);
    const sizes = m.icons.map((i: { sizes: string; purpose: string }) => `${i.sizes}/${i.purpose}`);
    expect(sizes).toEqual(['192x192/any', '512x512/any', '512x512/maskable']);
    for (const i of m.icons) expect(readFileSync(`public/${i.src}`).subarray(1, 4).toString()).toBe('PNG');
  });
});

describe('update flow', () => {
  afterEach(() => resetUpdateState());
  type Listener = () => void;
  function fakeWorld(controlled: boolean, href = 'https://x.test/da/', scriptURL = new URL('./sw.js', href).href) {
    const on: Record<string, Listener[]> = {};
    const add = (t: string, fn: Listener) => { (on[t] ??= []).push(fn); };
    const installing = { state: 'installing', postMessage: vi.fn(), addEventListener: (t: string, fn: Listener) => add(`w:${t}`, fn) };
    const reg = { waiting: null as unknown, installing: null as unknown, active: { postMessage: vi.fn() }, addEventListener: (t: string, fn: Listener) => add(`r:${t}`, fn), update: vi.fn(async () => undefined) };
    const container = { controller: controlled ? { scriptURL, postMessage: vi.fn() } : null, ready: Promise.resolve(reg), register: vi.fn(async () => reg), addEventListener: (t: string, fn: Listener) => add(`c:${t}`, fn) };
    const win = { addEventListener: (t: string, fn: Listener) => add(`win:${t}`, fn), setTimeout: vi.fn(), location: { href, reload: vi.fn() } };
    const doc = { readyState: 'complete' as DocumentReadyState, visibilityState: 'visible' as DocumentVisibilityState, addEventListener: (t: string, fn: Listener) => add(`d:${t}`, fn) };
    const fire = (t: string) => { for (const fn of on[t] ?? []) fn(); };
    return { reg, container, win, doc, installing, fire };
  }

  it('a new build waiting under an old one shows the toast; the first install does not', async () => {
    for (const controlled of [false, true]) {
      resetUpdateState();
      const w = fakeWorld(controlled);
      await registerServiceWorker({ delayMs: 0, container: w.container as never, win: w.win as never, doc: w.doc as never });
      expect(w.container.register).toHaveBeenCalledWith('./sw.js', { scope: './' });
      w.reg.installing = w.installing; w.fire('r:updatefound');
      w.installing.state = 'installed'; w.fire('w:statechange');
      expect(updateReady()).toBe(controlled);
    }
  });

  it('ignores the live controller on the first draft visit, then tracks and warms its own worker', async () => {
    const href = 'https://x.test/da/chatgpt-draft/';
    const w = fakeWorld(true, href, 'https://x.test/da/sw.js');
    const parent = w.container.controller!;
    await registerServiceWorker({ delayMs: 0, container: w.container as never, win: w.win as never, doc: w.doc as never });
    w.reg.installing = w.installing; w.fire('r:updatefound');
    w.installing.state = 'installed'; w.fire('w:statechange');
    expect(updateReady()).toBe(false);
    expect(w.win.setTimeout).not.toHaveBeenCalled();
    expect(await offlineStatus(w.container as never, href)).toEqual({ ready: false, artCached: null, artTotal: null });
    expect(parent.postMessage).not.toHaveBeenCalled();
    w.container.controller = { ...w.reg.active, scriptURL: new URL('./sw.js', href).href };
    w.fire('c:controllerchange');
    expect(w.win.setTimeout).toHaveBeenCalledWith(expect.any(Function), WARM_DELAY_MS);
    w.fire('win:online');
    expect(w.reg.active.postMessage).toHaveBeenCalledWith({ type: 'WARM_ART' });
    w.fire('r:updatefound');
    expect(updateReady()).toBe(true);
  });

  it('never reloads by itself: only applyUpdate (the Reload tap) hands over, after saving', async () => {
    const w = fakeWorld(true);
    await registerServiceWorker({ delayMs: 0, container: w.container as never, win: w.win as never, doc: w.doc as never });
    w.fire('c:controllerchange'); // another tab accepted the update
    expect(w.win.location.reload).not.toHaveBeenCalled();
    const waiting = { postMessage: vi.fn() };
    markUpdateWaiting(waiting);
    const order: string[] = [];
    waiting.postMessage.mockImplementation(() => { order.push('skip'); });
    applyUpdate(() => order.push('save'), w.win as never);
    expect(order).toEqual(['save', 'skip']);
    expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    w.fire('c:controllerchange');
    expect(w.win.location.reload).toHaveBeenCalledTimes(1);
  });

  it('checks for a new build on resume at most every 30 minutes', async () => {
    let t = 0;
    const w = fakeWorld(true);
    await registerServiceWorker({ delayMs: 0, container: w.container as never, win: w.win as never, doc: w.doc as never, now: () => t });
    w.fire('d:visibilitychange');
    expect(w.reg.update).not.toHaveBeenCalled();
    t = 31 * 60_000; w.fire('d:visibilitychange');
    expect(w.reg.update).toHaveBeenCalledTimes(1);
  });

  it('a blocked registration leaves the game running', async () => {
    const w = fakeWorld(false);
    w.container.register.mockRejectedValueOnce(new Error('SecurityError'));
    expect(await registerServiceWorker({ delayMs: 0, container: w.container as never, win: w.win as never, doc: w.doc as never })).toBeNull();
  });
});

describe('persistence status', () => {
  it('reports yes, no or unsupported', async () => {
    expect(await persistenceStatus({ persisted: async () => true })).toBe('yes');
    expect(await persistenceStatus({ persisted: async () => false })).toBe('no');
    expect(await persistenceStatus({})).toBe('unsupported');
    expect(await persistenceStatus(undefined)).toBe('unsupported');
    expect(await persistenceStatus({ persisted: async () => { throw new Error('nope'); } })).toBe('unsupported');
  });
});

// ---------- the Settings panel and the toast, rendered ----------
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
describe('Settings › Save code and the update toast', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { host = document.createElement('div'); document.body.append(host); root = createRoot(host); });
  afterEach(() => { actDom(() => root.unmount()); host.remove(); resetUpdateState(); });
  const click = (el: Element | null) => actDom(() => { (el as HTMLElement).click(); });
  const type = (el: HTMLTextAreaElement, value: string) => actDom(() => {
    const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!;
    set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });

  it('import shows a summary and replaces only after confirmation', () => {
    const onImport = vi.fn();
    const current = company('current');
    actDom(() => root.render(<SaveCode company={current} canExport onImport={onImport} />));
    const incoming = { ...company('incoming'), rank: 5 };
    type(host.querySelector('[data-import-text]') as HTMLTextAreaElement, exportCode(incoming, { at: 1, playMs: 90 * 60_000 }));
    click(host.querySelector('[data-import-check]'));
    const summary = host.querySelector('[data-import-summary]');
    expect(summary?.textContent).toMatch(/Rank 5/);
    expect(summary?.textContent).toMatch(/Dungeon 1/);
    expect(summary?.textContent).toMatch(/1 h 30 min played/);
    expect(summary?.textContent).toMatch(/now rank 3/);
    expect(onImport).not.toHaveBeenCalled();
    click(host.querySelector('[data-import-confirm]'));
    expect(onImport).toHaveBeenCalledTimes(1);
    expect(onImport.mock.calls[0]![0].seed).toBe(incoming.seed);
  });

  it('a bad code shows an error and nothing to confirm', () => {
    const onImport = vi.fn();
    actDom(() => root.render(<SaveCode company={company()} canExport onImport={onImport} />));
    type(host.querySelector('[data-import-text]') as HTMLTextAreaElement, 'not a save');
    click(host.querySelector('[data-import-check]'));
    expect(host.querySelector('[data-import-error]')?.textContent).toMatch(/isn’t a Dungeon Architect save code/);
    expect(host.querySelector('[data-import-confirm]')).toBeNull();
  });

  it('export is hidden while the stored save cannot be read', () => {
    actDom(() => root.render(<SaveCode company={company()} canExport={false} onImport={() => {}} />));
    expect(host.querySelector('[data-export-copy]')).toBeNull();
    expect(host.textContent).toMatch(/Export is off/);
  });

  it('the toast appears only when a build is waiting, and Later hides it', () => {
    actDom(() => root.render(<UpdateToast onBeforeReload={() => {}} />));
    expect(host.querySelector('[data-update-toast]')).toBeNull();
    actDom(() => markUpdateWaiting({ postMessage: () => {} }));
    expect(host.querySelector('[data-update-toast]')?.textContent).toMatch(/A new version is ready.*Reload/);
    click(host.querySelector('[aria-label="Later"]'));
    expect(host.querySelector('[data-update-toast]')).toBeNull();
  });
});
