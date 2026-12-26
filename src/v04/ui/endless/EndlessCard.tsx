/**
 * E2 · the Endless Dungeon's entry on the Dungeons tab (doc 71 §0: "one card on the Dungeons tab"). A small module on
 * purpose: the Dungeons home loads it eagerly, and the Endless screens stay a chunk of their own.
 * Locked until the Dungeon 3 clear (it says so); in Tommy's preview build it opens anyway, where the screen offers the
 * early unlock. Shown only while the `endless` switch is on.
 */
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import { bestFloorOf, endlessLockLine, endlessOpen, tierOf } from '../../engine/endless/state';
import './card.css';

const PREVIEW = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_PREVIEW === '1';

export function EndlessCard({ company, onOpen, preview = PREVIEW }: { company: CompanyState; onOpen: () => void; preview?: boolean }) {
  if (!featureOn('endless')) return null;
  const open = endlessOpen(company);
  const line = open ? (company.endless ? `Tier D${Math.max(1, tierOf(company))} · best floor ${bestFloorOf(company)}` : 'Your own dungeon. Build it your way.')
    : preview ? `${endlessLockLine} Preview: you can open it early.` : endlessLockLine;
  return <button type="button" className="ed-card" data-endless-card disabled={!open && !preview} aria-disabled={!open && !preview} onClick={onOpen}>
    <b>The Endless Dungeon</b>
    <small>{line}</small>
  </button>;
}
