/**
 * Art wire: the one URL table for src/v04/art/v05/** (tools/process-v05-art.py output), shared by art.tsx and art05.tsx.
 * Only URLs are bundled (eager glob); an image downloads when it is first rendered. `no-inline` keeps every file a real
 * asset: Vite would otherwise base64 the small icons (< 4 KB) into the main script and every player would download all
 * of them up front.
 */
// The portrait stages (PS1+) are the Site Visit's alone: their URLs live in its lazy chunk (siteVisit/visitArt.tsx), not here.
const files = import.meta.glob(['../art/v05/**/*.webp', '!../art/v05/stages/portrait/*.webp'], { eager: true, query: '?url&no-inline', import: 'default' }) as Record<string, string>;
export const v05File = (group: string, id: string): string | undefined => files[`../art/v05/${group}/${id}.webp`];
/**
 * K1 (bundle budget): resolves once the art groups that only lazy screens draw are in the table (scripts/art-table.mjs
 * LAZY_GROUPS: Competitor Analysis). In dev and tests the glob above already has every group; a build loads them as a
 * small chunk. Await it before rendering a screen that draws those groups.
 */
export const loadLazyArt = (): Promise<void> => Promise.resolve();
