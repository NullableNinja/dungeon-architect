import manifest from '../art/paper-baked.json';

/**
 * Sprites whose white papercraft edge is baked into the image by tools/bake-paper-outline.py (performance audit,
 * docs/32). Their element gets `data-baked`, and the CSS draws only one cast shadow; every other sprite keeps the CSS
 * outline stack as a fallback (v06.css "Papercraft cut-out outline").
 * Keys are folders under src/v04/art (`v05/characters`, `v05/monsters`, `v05/adventurers`, `monsters`, `adventurers`).
 */
const BAKED = new Set(Object.entries(manifest as Record<string, string[]>).flatMap(([folder, ids]) => ids.map(id => `${folder}/${id}`)));

export const isBaked = (folder: string, id: string | null | undefined): boolean => !!id && BAKED.has(`${folder}/${id}`);
/** Spread onto a sprite element: `{...bakedAttr('v05/monsters', look)}`. */
export const bakedAttr = (folder: string, id: string | null | undefined): { 'data-baked'?: '' } => (isBaked(folder, id) ? { 'data-baked': '' } : {});
