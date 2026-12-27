// Types for scripts/raw-json-min.mjs (the project installs no @types/node, so the module stays plain JS).
export function minifyRawJson(text: string): string;
export function rawJsonMinPlugin(): {
  name: string; apply: 'build'; enforce: 'pre';
  load(this: { addWatchFile(file: string): void }, id: string): string | null;
};
