/**
 * S5, the raid-won moment (the lead's ruling, 2026-12-27): papercraft confetti and a result banner that sits above GO for
 * about 3 s and leaves by itself. "Raid repelled · +12.4K gold · 3 drops", the drops as icons; a rare drop or a new star
 * rides in it as a highlight. Tap it for the full statement. No modal, no dismiss; it never covers GO or Roll (it sits
 * above the bar). Reduced motion: no confetti. Lazy: the Dungeons screen loads it with the statement.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { RaidOutcome } from '../../engine/raid';
import type { CompanyState } from '../../engine/company';
import { reviewsDue } from '../../engine/stars';
import { abbreviate } from '../../engine/format';
import { RARITY_IDS } from '../../engine/types';
import { GearIcon } from '../art';
import { Confetti } from '../reward/RewardHost';
import { prefersReducedMotion } from '../juice/motion';
import './winBanner.css';

export const WIN_BANNER_MS = 3000;
const RARE = RARITY_IDS.indexOf('rare');

/** The banner's words: "Raid repelled · +12.4K gold · 3 drops" (souls when there was no gold). */
export function winLine(o: RaidOutcome): string {
  const parts = ['Raid repelled'];
  if (o.gold > 0) parts.push(`+${abbreviate(o.gold)} gold`);
  else if ((o.souls ?? 0) > 0) parts.push(`+${abbreviate(o.souls ?? 0)} souls`);
  const n = o.items.length;
  if (n) parts.push(`${n} drop${n === 1 ? '' : 's'}`);
  return parts.join(' · ');
}
/** The highlight, if any: Petty Cash waiting, a performance review (a rank-up), the best rare-or-better drop, or new stars. */
export function winHighlight(o: RaidOutcome, pettyWaiting = false, review = false): string | null {
  if (pettyWaiting) return 'Petty Cash: pick an envelope';
  if (review) return 'Promoted: performance review';
  const best = o.items.reduce((b, it) => Math.max(b, RARITY_IDS.indexOf(it.rarity)), -1);
  if (best >= RARE) return `${RARITY_IDS[best]![0]!.toUpperCase()}${RARITY_IDS[best]!.slice(1)} drop!`;
  const fresh = o.stars?.fresh.length ?? 0;
  if (fresh) return `${fresh} new star${fresh === 1 ? '' : 's'}`;
  return null;
}

/** `company.lastOutcome` is the won raid; a waiting Petty Cash set or a due performance review rides as the highlight. */
export function WinBanner({ company, onOpen, onDone }: { company: CompanyState; onOpen: () => void; onDone: () => void }) {
  const outcome = company.lastOutcome!;
  const [shown, setShown] = useState(true);
  const [mounted, setMounted] = useState(false); // a portal renders on the client only (static renders show nothing)
  useEffect(() => setMounted(true), []);
  const reduced = useRef(prefersReducedMotion()).current;
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => { const t = window.setTimeout(() => { setShown(false); done.current(); }, WIN_BANNER_MS); return () => window.clearTimeout(t); }, []);
  if (!shown || !mounted || typeof document === 'undefined') return null;
  const hi = winHighlight(outcome, !!company.pettyCash?.pending, reviewsDue(company, outcome.dungeon) > 0);
  return createPortal(<>
    {!reduced && <Confetti />}
    <button type="button" className="wb-banner ds-press" data-win-banner role="status" aria-live="polite"
      aria-label={`${winLine(outcome)}${hi ? ` · ${hi}` : ''}. Open the statement`} onClick={() => { setShown(false); done.current(); onOpen(); }}>
      <span className="wb-line">{winLine(outcome)}</span>
      {hi && <b className="wb-hi" data-win-highlight>{hi}</b>}
      {outcome.items.length > 0 && <span className="wb-drops" aria-hidden="true">{outcome.items.slice(0, 5).map((it, i) => <GearIcon key={i} defId={it.defId} rarity={it.rarity} />)}</span>}
    </button>
  </>, document.body);
}

