/**
 * Tommy's preview build (doc 78 §6): `VITE_PREVIEW=1` builds are published at /preview/ with every v1.0 feature on.
 * localStorage is shared by every page on the origin, so the preview keeps its own copy of every game key: this shim
 * prefixes `dungeon-architect…` keys with `preview:` and filters cross-tab storage events the same way. On the first open
 * it copies the real game's keys in once (so Tommy keeps his company); after that the real save is never read or written. Imported first by main.tsx; a no-op in every other build.
 */
export const PREVIEW = import.meta.env.VITE_PREVIEW === '1';
const PREFIX = 'preview:';
const ours = (k: string) => k.startsWith('dungeon-architect');

if (PREVIEW && typeof window !== 'undefined') {
  try {
    const store = window.localStorage;
    const proto = Object.getPrototypeOf(store) as Storage;
    const get = proto.getItem, set = proto.setItem, del = proto.removeItem;
    // First open of the preview: copy the real game's keys in, so Tommy plays the new features on his own company (and
    // test harnesses that seed the plain key still load). A copy only: the preview never writes the real keys.
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (k && ours(k) && get.call(store, PREFIX + k) === null) { const v = get.call(store, k); if (v !== null) set.call(store, PREFIX + k, v); }
    }
    proto.getItem = function (this: Storage, k: string) { return get.call(this, ours(k) ? PREFIX + k : k); };
    proto.setItem = function (this: Storage, k: string, v: string) { set.call(this, ours(k) ? PREFIX + k : k, v); };
    proto.removeItem = function (this: Storage, k: string) { del.call(this, ours(k) ? PREFIX + k : k); };
  } catch { /* storage blocked: the game falls back as it does today */ }
  const add = window.addEventListener.bind(window);
  window.addEventListener = ((type: string, fn: EventListenerOrEventListenerObject, opts?: boolean | AddEventListenerOptions) => {
    if (type !== 'storage' || typeof fn !== 'function') return add(type, fn, opts);
    return add('storage', (e: Event) => {
      const se = e as StorageEvent;
      if (!se.key || !se.key.startsWith(PREFIX)) return; // the real game's tabs are invisible to the preview
      fn(new StorageEvent('storage', { key: se.key.slice(PREFIX.length), newValue: se.newValue, oldValue: se.oldValue, storageArea: se.storageArea, url: se.url }));
    }, opts);
  }) as typeof window.addEventListener;
  document.title = `PREVIEW · ${document.title}`;
  const badge = () => {
    const b = document.createElement('div');
    b.textContent = 'PREVIEW';
    b.setAttribute('aria-hidden', 'true');
    b.style.cssText = 'position:fixed;top:2px;left:50%;transform:translateX(-50%);z-index:99999;pointer-events:none;font:800 9px/1 system-ui;letter-spacing:.12em;padding:2px 6px;border-radius:6px;background:#b3261e;color:#fff;opacity:.85';
    document.body.appendChild(b);
  };
  if (document.body) badge(); else window.addEventListener('DOMContentLoaded', badge, { once: true });
}
