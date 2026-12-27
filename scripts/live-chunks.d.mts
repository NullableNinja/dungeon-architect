// Types for scripts/live-chunks.mjs (the project installs no @types/node, so the module stays plain JS).
export const PREVIEW_ONLY: Record<string, RegExp[]>;
export function featureDefaults(featuresSource: string, preview?: boolean): Record<string, boolean>;
export function liveChunkFiles(chunks: readonly { fileName: string; isEntry: boolean; imports: readonly string[]; modules: Record<string, { renderedLength: number }> }[],
  defaults: Record<string, boolean>): Set<string>;
