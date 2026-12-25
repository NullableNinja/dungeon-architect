// Boon cards (Package D §7, prototype 05's B tier, "choose-1-of-3 boon cards after a B"): a pick-one-of-three offer
// arrives on the reward ladder's big beat. The source shakes twice with a growing glow, bursts at 800 ms, and the three
// cards deal face down and flip at 900 / 1,050 / 1,200 ms, then wait for the pick. The first tap before the deal ends
// skips to the dealt state (never picks by accident). The offer is game-started, so the ladder's 60 s cap applies: a
// second big offer within a minute deals on the M beat instead. Reduced motion: the cards are simply there.
// Presentation only: the cards are the caller's own buttons (the raid's card shrine); nothing about the offer changes.
import { useContext, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { CalmContext } from '../help/calm';
import { play } from '../sound';
import { LADDER, ladderGate, ladderRoot, useLadder, type Tier } from './ladder';
import './boon.css';

interface BoonProps {
  /** a new key deals again (the raid turn) */ dealKey: string;
  /** how many cards deal (for the timing) */ cards?: number;
  /** the source that bursts (the shrine's sticker) */ art?: ReactNode;
  tier?: Tier; children: ReactNode;
}
/** While the welcome-back sheet sits on top (QA V1-09), the cards wait undealt; the deal starts when it closes. */
export function BoonDeal(props: BoonProps) {
  const away = !!useContext(CalmContext).away;
  if (away) return <div className="ds-boon" data-held="true">{props.children}</div>;
  return <BoonRun {...props} />;
}

function BoonRun({ dealKey, cards = 3, art, tier: asked = 'B', children }: BoonProps) {
  const tier = useRef(ladderGate(asked, { caused: false })).current;
  const run = useLadder(tier, { key: dealKey, items: cards });
  const b = run.beats;
  const big = tier === 'B' || tier === 'H';
  const dealAt = big ? b.itemsAt : 120, step = big ? b.step : 110;
  useEffect(() => {
    if (run.done) return;
    const t: number[] = [];
    if (big) { play('paper_rustle'); t.push(window.setTimeout(() => play('foil_flash', { rarity: 'rare' }), b.burstAt)); }
    for (let i = 0; i < cards; i++) t.push(window.setTimeout(() => play('card_flip', { pitch: i }), dealAt + i * step));
    return () => t.forEach(x => window.clearTimeout(x));
  }, [dealKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const root = ladderRoot(tier);
  return <div className={`${root.className} ds-boon`} data-tier={tier} data-dealt={run.done || undefined} data-skipped={run.skipped || undefined}
    style={{ ...root.style, '--boon-at': `${dealAt}ms`, '--boon-step': `${step}ms`, '--boon-burst': `${big ? b.burstAt : 0}ms` } as CSSProperties}
    onClickCapture={e => { if (!run.done) { e.preventDefault(); e.stopPropagation(); run.skip(); } }}>
    {art && <div className={`ds-boon-art${big ? ' ds-ladder-shake' : ''}`} aria-hidden="true">{art}{big && <i className="ds-boon-burst" />}</div>}
    {children}
    {!run.done && LADDER[tier].skipFrom !== null && run.canSkip && <p className="ds-boon-skip" aria-hidden="true">Tap to deal</p>}
  </div>;
}
