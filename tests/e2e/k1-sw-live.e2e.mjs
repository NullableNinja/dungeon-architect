// K1 (lead, 2026-12-27): the live service worker precaches only the chunks the live game can load. The preview-only
// chunks (scripts/live-chunks.mjs, the same rule as the bundle budget's liveJs) are neither precached nor fetched in the
// background. The preview build loads them all, so it leaves nothing out.
import { PREVIEW, expect, test } from './session.mjs';

test('sw.js leaves the preview-only chunks out of the live build (and keeps every chunk in the preview build)', async ({ app: { page } }) => {
  test.skip(test.info().project.name !== 'phone', 'one build, checked once');
  const res = await page.request.get('./sw.js');
  expect(res.ok()).toBe(true);
  const src = await res.text();
  const m = JSON.parse(src.match(/const MANIFEST = (\{.*?\});/s)?.[1] ?? 'null');
  expect(m, 'the manifest in sw.js').toBeTruthy();
  const chunks = m.shell.filter(f => f.endsWith('.js'));
  if (PREVIEW) {
    expect(m.previewOnly).toEqual([]);
    return;
  }
  expect(m.previewOnly.length, 'preview-only chunks found').toBeGreaterThan(0);
  for (const f of m.previewOnly) {
    expect(m.shell, `${f} is not precached`).not.toContain(f);
    expect(m.art, `${f} is not fetched in the background`).not.toContain(f);
  }
  // the Bestiary and the live-events hub are preview-only switches today
  expect(m.previewOnly.some(f => /\/Bestiary-[^/]+\.js$/.test(f))).toBe(true);
  expect(chunks.some(f => /\/(Bestiary|StoryBeat|EventsHub)-[^/]+\.js$/.test(f))).toBe(false);
  // and what is precached still includes the entry and the live lazy rooms
  expect(chunks.some(f => /\/index-[^/]+\.js$/.test(f))).toBe(true);
  expect(chunks.some(f => /\/CrewScreen-[^/]+\.js$/.test(f))).toBe(true);
});
