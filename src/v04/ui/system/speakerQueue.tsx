/**
 * S5: the speaker dialogue pop-up's thin, eager shim (entry budget). The queue, the card and the raid's line choice
 * live in a lazy chunk (speakerCore.tsx, SpeakerDialog.tsx, events/raidSpeakers.tsx), fetched on the first line.
 * E6's narrator (Pip) calls `showSpeaker` here; the app mounts `SpeakerHost` once.
 */
import { Suspense, lazy, useSyncExternalStore } from 'react';
import type { SpeakerLine } from './speakerCore';
export type { SpeakerLine } from './speakerCore';

const core = () => import('./speakerCore');
let wanted = false;
const wake = new Set<() => void>();
const want = () => { if (!wanted) { wanted = true; for (const l of wake) l(); } };

/** Queue a line (see speakerCore.showSpeaker). Resolves false for a repeat that was skipped. */
export function showSpeaker(line: SpeakerLine, opts: { onceKey?: string; autoDismissMs?: number | null; onDone?: () => void } = {}): Promise<boolean> {
  want();
  return core().then(m => m.showSpeaker(line, opts));
}
/** Drop a scope's waiting lines (the raid screen closed). A no-op until the chunk has been fetched. */
export function dropSpeakers(scope: string): void { if (wanted) void core().then(m => m.speakers.drop(scope)); }

const Host = lazy(() => core().then(m => ({ default: m.SpeakerHost })));
/** Mount once (the app). Renders nothing, and fetches nothing, until the first line is queued. */
export function SpeakerHost() {
  const on = useSyncExternalStore(l => { wake.add(l); return () => { wake.delete(l); }; }, () => wanted, () => false);
  return on ? <Suspense fallback={null}><Host /></Suspense> : null;
}
