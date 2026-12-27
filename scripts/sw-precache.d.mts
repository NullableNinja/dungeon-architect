// Types for scripts/sw-precache.mjs (the project installs no @types/node, so the module stays plain JS).
/** `pages`: SHA-256 (hex) of the shell files the worker verifies on install (v1.0 QA V1-01: index.html). */
/** `previewOnly`: chunks this build can never load, left out of both lists (K1; scripts/live-chunks.mjs). */
export interface PrecacheManifest { version: string; shell: string[]; art: string[]; pages?: Record<string, string>; previewOnly?: string[] }
export function precacheManifest(files: string[], readBytes: (file: string) => Uint8Array | string, previewOnly?: Set<string>): PrecacheManifest;
export function renderServiceWorker(template: string, manifest: PrecacheManifest): string;
export function serviceWorkerPlugin(): { name: string; apply: 'build' };
