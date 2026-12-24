/** Name app data and tab locks independently for the same-origin draft build. */
const namespace = import.meta.env.MODE === 'chatgpt-draft' ? 'dungeon-architect:chatgpt-draft' : 'dungeon-architect';

export const scopedStorageName = (suffix: string): string => `${namespace}:${suffix}`;
