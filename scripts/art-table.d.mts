// Types for scripts/art-table.mjs (the project installs no @types/node, so the module stays plain JS).
export const GLOB_STATEMENT: RegExp;
export const LAZY_STATEMENT: RegExp;
export const LAZY_GROUPS: string[];
export const SKIP_GROUPS: string[];
export const LAZY_ID: string;
export const HASH_LENGTH: number;
export function contentHash(bytes: Uint8Array | string): string;
export function buildArtTable(files: string[], readBytes: (file: string) => Uint8Array | string, assetsDir?: string): {
  table: Record<string, string>;
  emit: { fileName: string; source: Uint8Array | string }[];
};
export function splitTable(table: Record<string, string>, lazy?: string[]): { eager: Record<string, string>; late: Record<string, string> };
export function tableSource(table: Record<string, string>, lazy?: string[]): string;
export function lazyLoaderSource(): string;
export function artTablePlugin(): { name: string; apply: 'build'; enforce: 'pre' };
