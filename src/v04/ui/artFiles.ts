/**
 * Art wire: the one URL table for src/v04/art/v05/** (tools/process-v05-art.py output), shared by art.tsx and art05.tsx.
 * Only URLs are bundled (eager glob); an image downloads when it is first rendered. `no-inline` keeps every file a real
 * asset: Vite would otherwise base64 the small icons (< 4 KB) into the main script and every player would download all
 * of them up front.
 */
// The portrait stages (PS1+) are the Site Visit's alone: their URLs live in its lazy chunk (siteVisit/visitArt.tsx), not here.
const files = import.meta.glob(['../art/v05/**/*.webp', '!../art/v05/stages/portrait/*.webp'], { eager: true, query: '?url&no-inline', import: 'default' }) as Record<string, string>;
export const v05File = (group: string, id: string): string | undefined => files[`../art/v05/${group}/${id}.webp`];
