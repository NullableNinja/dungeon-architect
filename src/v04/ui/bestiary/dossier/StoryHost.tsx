// E4b (docs/75 §6): mounts the story beat after a first clear. Light on purpose: it imports only the pure engine rule,
// and the memo sheet (with the Bestiary content) is a lazy chunk fetched the moment a beat is due. The lead mounts this
// once at the app root behind `featureOn('bestiary')`; the sheet takes its turn in the overlay queue, so it waits for
// the clear ceremony (a takeover) to finish.
import { lazy, Suspense, useState } from 'react';
import type { CompanyState } from '../../../engine/company';
import { markStoryShown, pendingStory } from '../../../engine/bestiary/story';
import type { Act } from '../../act';

const Sheet = lazy(() => import('./StoryBeat').then(m => ({ default: m.StoryBeatSheet })));

export interface StoryHostProps {
  company: CompanyState;
  act: Act;
  /** Go to the Dungeons room (the beat's one primary: the next floor). */
  onDungeons: () => void;
  /** Open the Bestiary (the "reread later" link). */
  onBestiary?: () => void;
  /** Hold the beat back (a raid on screen, the walkthrough telling D1 its own way). */
  hold?: boolean;
}

export function StoryHost({ company, act, onDungeons, onBestiary, hold = false }: StoryHostProps) {
  const due = hold || company.raid ? null : pendingStory(company);
  const [closing, setClosing] = useState<number | null>(null);
  if (!due || closing === due.n) return null;
  const done = (then?: () => void) => { setClosing(due.n); act(c => markStoryShown(c, due.n)); then?.(); };
  const nextN = due.n + 1, opened = company.dungeons.some(d => d.n === nextN);
  return <Suspense fallback={null}>
    <Sheet moment={due} onClose={() => done()}
      next={opened ? { label: `Go to Dungeon ${nextN}`, onGo: () => done(onDungeons) } : { label: 'Back to the dungeons', onGo: () => done(onDungeons) }}
      onBestiary={onBestiary ? () => done(onBestiary) : undefined} />
  </Suspense>;
}
