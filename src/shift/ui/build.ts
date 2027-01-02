/**
 * K1, M8 (the lead): the release label in the shell's footer, "Foldhaven preview · build <short sha>". The sha is set by
 * vite.shift.config.ts at build time (`__SHIFT_BUILD__`); the dev server and tests, which don't define it, read "dev".
 */
declare const __SHIFT_BUILD__: string | undefined;
export const SHIFT_BUILD: string = typeof __SHIFT_BUILD__ !== 'undefined' ? __SHIFT_BUILD__ : 'dev';
export const BUILD_LABEL = `Foldhaven preview · build ${SHIFT_BUILD}`;
