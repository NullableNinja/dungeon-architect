// Types for scripts/art-library-split.mjs (the project installs no @types/node, so the module stays plain JS).
type Library = Record<string, unknown>;
export const IMPORT_STATEMENT: RegExp;
export const LOADER_STATEMENT: RegExp;
export const LAZY_ID: string;
export const EAGER: { biome: string[]; gear: true; traps: true; theme: true; town: true };
export function splitLibrary(lib: Library, eager?: Record<string, true | string[]>): { eager: Library; late: Library };
export function mergeLibrary(target: Library, late: Library): Library;
export function eagerSource(eager: Library): string;
export function loaderSource(): string;
export function artLibrarySplitPlugin(): {
  name: string; apply: 'build'; enforce: 'pre';
  resolveId(id: string): string | null;
  load(id: string): string | null;
  transform(this: { addWatchFile(file: string): void }, code: string, id: string): { code: string; map: null } | null;
};
