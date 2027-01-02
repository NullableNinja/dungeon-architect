/**
 * K1, M8 (the lead): the release label in the shell's footer, "Foldhaven preview · build <short sha> · <date>". The sha is set by
 * vite.shift.config.ts at build time (`__SHIFT_BUILD__`); the dev server and tests, which don't define it, read "dev".
 */
declare const __SHIFT_BUILD__: string | undefined;
declare const __SHIFT_BUILD_DATE__: string | undefined;
export const SHIFT_BUILD: string = typeof __SHIFT_BUILD__ !== 'undefined' ? __SHIFT_BUILD__ : 'dev';
export const SHIFT_BUILD_DATE: string | null = typeof __SHIFT_BUILD_DATE__ !== 'undefined' ? __SHIFT_BUILD_DATE__ : null;
/** "Foldhaven preview · build 4b30d3509 · 2027-01-02" (the date only in a build). */
export const BUILD_LABEL = `Foldhaven preview · build ${SHIFT_BUILD}${SHIFT_BUILD_DATE ? ` · ${SHIFT_BUILD_DATE}` : ''}`;
