/**
 * S5 (the lead's rebalance, 2026-12-27; spec from S2's brief): the speaker dialogue pop-up's queue. A line with a named
 * speaker becomes a centred dialogue card (SpeakerDialog: portrait, name and role, the whole line, Continue) that takes
 * its turn in the overlay queue's modal lane, one at a time. Once per speaker per scope (`onceKey`, e.g. a raid's seed):
 * a repeat is skipped. Lines without a speaker stay in the ticker. E6's narrator (Pip) calls `showSpeaker` too.
 *
 * Small and eager (the host mounts once in the app); the card itself is a lazy chunk, fetched when a line is queued.
 */
import { Suspense, lazy, useSyncExternalStore, type ReactNode } from 'react';

export interface SpeakerLine {
  /** Stable id ('pip', a hero or champion id): "once per speaker" keys on it. */
  speakerId: string;
  /** "Pip" */
  name: string;
  /** "Your narrator", "Champion · Paladin" */
  role?: string;
  /** A rendered portrait (a CharacterSprite or MonsterSprite: A1's crop data via fitStripStyle), in the round frame. */
  art?: ReactNode;
  /** Or an image URL without crop data (Pip's bust), cropped by fitCrop(focus). Initials when neither is given. */
  portrait?: string;
  /** Where the face sits in the portrait, 0–100 (fitCrop's focal point). Default 50 / 30. */
  focus?: { x: number; y: number };
  /** The full line, shown whole. */
  line: string;
}
export interface QueuedSpeaker extends SpeakerLine { seq: number; autoDismissMs: number | null; scope?: string }

let queue: QueuedSpeaker[] = [];
let seq = 0;
const said = new Set<string>();
const listeners = new Set<() => void>();
const emit = () => { for (const l of listeners) l(); };

/** Queue a line. `onceKey`: one line per speaker in that scope (a repeat returns false). `autoDismissMs`: e.g. 5000 on Autopilot or 4×; null waits for Continue. */
export function showSpeaker(line: SpeakerLine, opts: { onceKey?: string; autoDismissMs?: number | null } = {}): boolean {
  if (opts.onceKey !== undefined) {
    const k = `${opts.onceKey}\u0000${line.speakerId}`;
    if (said.has(k)) return false;
    said.add(k);
  }
  queue = [...queue, { ...line, seq: ++seq, autoDismissMs: opts.autoDismissMs ?? null, scope: opts.onceKey }];
  emit();
  return true;
}
/** The line on top has been read (Continue, Back or its auto-dismiss). */
export function speakerDone(n: number): void { queue = queue.filter(q => q.seq !== n); emit(); }
export const speakers = {
  current: (): QueuedSpeaker | null => queue[0] ?? null,
  /** Lines waiting or showing for this scope (e.g. the raid screen closed): gone, unread. */
  drop(scope: string): void { const next = queue.filter(q => q.scope !== scope); if (next.length !== queue.length) { queue = next; emit(); } },
  /** Tests: forget everything. */
  reset(): void { queue = []; seq = 0; said.clear(); emit(); },
  subscribe(l: () => void): () => void { listeners.add(l); return () => { listeners.delete(l); }; },
};

const SpeakerDialog = lazy(() => import('./SpeakerDialog'));
/** Mount once (the app): shows the queue's top line as a dialogue card, in the overlay queue's modal lane. */
export function SpeakerHost() {
  const top = useSyncExternalStore(speakers.subscribe, speakers.current, speakers.current);
  if (!top) return null;
  return <Suspense fallback={null}><SpeakerDialog key={top.seq} {...top} onContinue={() => speakerDone(top.seq)} /></Suspense>;
}
