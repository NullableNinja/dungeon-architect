// Types for scripts/sw-precache.mjs (the project installs no @types/node, so the module stays plain JS).
export interface PrecacheManifest { version: string; shell: string[]; art: string[] }
export function precacheManifest(files: string[], readBytes: (file: string) => Uint8Array | string): PrecacheManifest;
export function renderServiceWorker(template: string, manifest: PrecacheManifest): string;
export function serviceWorkerPlugin(): { name: string; apply: 'build' };
