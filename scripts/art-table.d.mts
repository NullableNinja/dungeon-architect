// Types for scripts/art-table.mjs (the project installs no @types/node, so the module stays plain JS).
export const GLOB_STATEMENT: RegExp;
export function contentHash(bytes: Uint8Array | string): string;
export function buildArtTable(files: string[], readBytes: (file: string) => Uint8Array | string, assetsDir?: string): {
  table: Record<string, string>;
  emit: { fileName: string; source: Uint8Array | string }[];
};
export function tableSource(table: Record<string, string>): string;
export function artTablePlugin(): { name: string; apply: 'build'; enforce: 'pre' };
