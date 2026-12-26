/* Preview kill switch: the preview registers no service worker. If an older preview build left one installed at this
 * scope, this replacement takes over, unregisters itself and reloads open preview tabs onto the live network build.
 * It deletes no caches (the live game's caches share this origin). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.registration.unregister();
  const tabs = await self.clients.matchAll({ type: 'window' });
  for (const tab of tabs) tab.navigate(tab.url);
})()));
