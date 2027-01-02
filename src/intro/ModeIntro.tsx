/**
 * S5 (the lead 2027-01-02): a first-time explainer per mode. One short card on a mode's first entry: what the mode is
 * and how it pays, every line read from the engines' own rules (numbers come from their constants, so a tuning change
 * updates the card). Dismissible, never a forced tutorial, no canon names. Shown once per mode (a list under `da:intro:1`).
 */
import { useState } from 'react';
import { board } from '../shift/engine/shift';
import { DESTINATIONS } from '../expedition/engine/content';
import { ENTERPRISE } from '../enterprise/sim/economy';
import { GUILD } from '../guild/engine/content';
import './intro.css';

export type ModeId = 'defense' | 'expedition' | 'enterprise' | 'guild';
export interface ModeIntroCopy { title: string; lines: string[]; pays: string }

const list = (xs: number[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** The cards' words, from the rules as they stand. */
export function introCopy(mode: ModeId): ModeIntroCopy {
  switch (mode) {
    case 'defense': {
      const laps = board({ boardId: 'hollows' }).laps;
      return {
        title: 'Dungeon Defense',
        lines: [`Roll to walk your monster crew round the board for ${laps} laps. Raiders strike on the way; each lap ends with heroes at the gate.`,
          'Landings bring treasure and mutations. Lose at the gate and the shift ends, keeping what you found.'],
        pays: `Pays adventure Gold, ore and XP when the shift ends, with a bonus for holding all ${laps} laps.`,
      };
    }
    case 'expedition': {
      const road = DESTINATIONS.road!;
      return {
        title: 'Hero Expedition',
        lines: [`One traveler walks the road for ${road.days} days. Shrines offer gifts for this trip, and events ask for a choice.`,
          `Fights come on the way: an elite on day ${list(road.eliteDays)} and guardians on days ${list(road.bossDays)}.`],
        pays: 'Pays adventure Gold and XP, and each guardian drops gear. Head home early and the clear reward is lost.',
      };
    }
    case 'enterprise':
      return {
        title: 'Enterprise',
        lines: ['Open and level a street of businesses. Tap a building to run a batch.',
          `A supervisor keeps a business running while you are away (up to ${ENTERPRISE.offlineCapHours} hours counted).`],
        pays: `Earns Revenue, which stays in Enterprise: it never becomes Gold. Restarting with investors adds ${ENTERPRISE.investorPct}% to profits for each one.`,
      };
    case 'guild':
      return {
        title: "Adventurer's Guild",
        lines: ['Send a party of four down dungeon floors. Every fight follows the tactics rules you set for each adventurer.',
          `A floor takes ${Math.round(GUILD.floorMs / 1000)} s of game time, and the party keeps going while you are away (up to ${GUILD.awayCapHours} hours counted).`],
        pays: `Pays adventure Gold and materials when the party returns; each member earns ${GUILD.xpPerFloor} XP per floor cleared.`,
      };
  }
}

/** Storage the flags live in (window.localStorage in the app). */
export interface IntroKV { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem?(k: string): void }
/** The seen modes, one JSON list (the lead: under the da: prefix like every other shift key). */
export const INTRO_KEY = 'da:intro:1';
/** The first build's key: read once, moved to INTRO_KEY and removed, so cards already dismissed stay dismissed. */
export const LEGACY_INTRO_KEY = 'fh-mode-intro-seen';
const parse = (text: string | null): ModeId[] => { try { const v = JSON.parse(text ?? '[]'); return Array.isArray(v) ? v.filter((m): m is ModeId => typeof m === 'string') : []; } catch { return []; } };
const read = (kv: IntroKV): ModeId[] => {
  const now = kv.getItem(INTRO_KEY);
  if (now !== null) return parse(now);
  const old = kv.getItem(LEGACY_INTRO_KEY);
  if (old === null) return [];
  const seen = parse(old);
  try { kv.setItem(INTRO_KEY, JSON.stringify(seen)); kv.removeItem?.(LEGACY_INTRO_KEY); } catch { /* storage full or blocked: keep reading the old key */ }
  return seen;
};
export const introSeen = (kv: IntroKV, mode: ModeId): boolean => read(kv).includes(mode);
export function markIntroSeen(kv: IntroKV, mode: ModeId): void { const v = read(kv); if (!v.includes(mode)) kv.setItem(INTRO_KEY, JSON.stringify([...v, mode])); }

/** The card. Not a dialog: it sits at the top of the mode's screen and the mode works around it. */
export function ModeIntro({ mode, onClose }: { mode: ModeId; onClose: () => void }) {
  const c = introCopy(mode);
  return <section className="mi-card" data-mode-intro={mode} aria-labelledby={`mi-${mode}`}>
    <h2 id={`mi-${mode}`}>{c.title}</h2>
    {c.lines.map(l => <p key={l}>{l}</p>)}
    <p className="mi-pays" data-pays>{c.pays}</p>
    <button type="button" className="mi-ok" data-intro-ok onClick={onClose}>Got it</button>
  </section>;
}

/** The card on a mode's first entry only: `<ModeIntroOnce mode="guild" storage={localStorage} />`. */
export function ModeIntroOnce({ mode, storage }: { mode: ModeId; storage: IntroKV }) {
  const [show, setShow] = useState(() => !introSeen(storage, mode));
  if (!show) return null;
  return <ModeIntro mode={mode} onClose={() => { markIntroSeen(storage, mode); setShow(false); }} />;
}
