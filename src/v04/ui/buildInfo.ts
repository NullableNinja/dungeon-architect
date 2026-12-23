import { version } from '../../../package.json';

declare const __BUILD_SHA__: string | undefined;
declare const __BUILD_DATE__: string | undefined;

/** The running build: version from package.json, plus the source commit and build date stamped by vite.config.ts. */
export const BUILD = {
  version,
  sha: typeof __BUILD_SHA__ === 'string' ? __BUILD_SHA__ : 'dev',
  date: typeof __BUILD_DATE__ === 'string' ? __BUILD_DATE__ : '',
};
/** "v0.7.1 · build c259332 · 2026-12-23" */
export const buildLabel = () => [`v${BUILD.version}`, `build ${BUILD.sha}`, BUILD.date].filter(Boolean).join(' · ');
