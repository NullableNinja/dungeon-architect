/**
 * v0.8 WP-06 "reward moments": one shared paper reveal for contracts, mergers, chests, claims and collections.
 * Paper Material motion (art direction §2.6): a pop-up card rise, card flips rarest last, a stamp slam, a count-up
 * tally and paper-bit confetti for rare and above. A tap skips to the end; a second tap closes. Reduced motion shows
 * the end state at once with no confetti.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { RARITY_NAMES } from '../RosterUi';
import { GearIcon, UiIcon, stampArtUrl } from '../art';
import { FxSprite, MonsterSprite } from '../art05';
import { revealCues } from '../juice/revealCues'; // v1 juice R-008 sound pass + R-028 merge moment
import { useCues } from '../juice/sfx';
import { prefersReducedMotion as reducedMotionSetting } from '../juice/motion';
import { abbreviate } from '../../engine/format';
import { Takeover } from '../shell/Popup'; // Package D prototype 07
import { isRareBeat, type RewardAmount, type RewardItem, type RewardMoment, type RewardMonster } from './moments';
import { dismissReward, registerHost, useRewardQueue } from './store';
import './reward.css';
import { isShort, LADDER, ladderGate, ladderMs, paceCss, tierFor, type Tier } from '../system/ladder'; // Package D §7: the reward ladder
import { haptic } from '../system/feel';
import { collect } from '../system/collect';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ms = (n: number) => `${n}ms`;

/** When each beat starts and when the moment is "done" (actions shown), in ms. */
export function timeline(m: RewardMoment) {
  const items = m.items?.length ?? 0, amounts = m.amounts?.length ?? 0;
  const FLIP_STEP = 280, TALLY_STEP = 250, TALLY_RUN = 650;
  switch (m.kind) {
    case 'contract': return { itemsAt: 0, step: FLIP_STEP, tallyAt: 0, tallyStep: TALLY_STEP, tallyRun: TALLY_RUN, done: 2300 };
    case 'merger': return { itemsAt: 0, step: FLIP_STEP, tallyAt: 0, tallyStep: TALLY_STEP, tallyRun: TALLY_RUN, done: 900 + Math.max(1, (m.stars?.to ?? 1) - (m.stars?.from ?? 0)) * 200 + 400 };
    case 'chest': return { itemsAt: 900, step: FLIP_STEP, tallyAt: 0, tallyStep: TALLY_STEP, tallyRun: TALLY_RUN, done: 900 + items * FLIP_STEP + 420 };
    default: {
      const tallyAt = 380, itemsAt = tallyAt + amounts * TALLY_STEP + (amounts ? TALLY_RUN : 0) + 120;
      return { itemsAt, step: FLIP_STEP, tallyAt, tallyStep: TALLY_STEP, tallyRun: TALLY_RUN, done: Math.max(itemsAt + items * FLIP_STEP + 420, 900) };
    }
  }
}

// v1.0 B8 (docs/68): Settings › Motion decides, then the OS (was the OS only, so "Reduced" still ran the full reveal).
const prefersReducedMotion = (): boolean => { try { return reducedMotionSetting(); } catch { return false; } };

/** Paper-bit confetti: 20 two-tone rectangles (cap 24 on mobile), transform and opacity only. */
export function Confetti({ delay = 0 }: { delay?: number }) {
  const COLORS = [['#b3122e', '#5e0718'], ['#e7b84c', '#8a5a1c'], ['#f1e3d3', '#cdb79c'], ['#ff3d8b', '#a0124f']] as const;
  return <div className="rw-confetti" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => {
    const [face, edge] = COLORS[i % COLORS.length]!;
    const angle = (i * 137.5) % 360, dist = 90 + ((i * 53) % 110);
    const style = {
      '--dx': `${Math.round(Math.cos((angle * Math.PI) / 180) * dist)}px`, '--dy': `${Math.round(Math.sin((angle * Math.PI) / 180) * dist * 0.7 - 70)}px`,
      '--fall': `${140 + ((i * 37) % 120)}px`, '--spin': `${360 + ((i * 97) % 360)}deg`, '--face': face, '--edge': edge,
      animationDelay: ms(delay + (i % 5) * 30), animationDuration: ms(900 + ((i * 71) % 400)),
    } as CSSProperties;
    return <i key={i} style={style} />;
  })}</div>;
}

/** A number that counts up from 0 after `delay` ms (instant under skip or reduced motion). */
export function Tally({ value, delay, run, instant }: { value: number; delay: number; run: number; instant: boolean }) {
  const [shown, setShown] = useState(instant ? value : 0);
  useEffect(() => {
    if (instant) { setShown(value); return; }
    let raf = 0; const start = performance.now() + delay;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - start) / run));
      setShown(Math.round(value * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, delay, run, instant]);
  return <b className="rw-tally-num v6-num">+{abbreviate(shown)}</b>;
}

const CURRENCY_ICON = (a: RewardAmount) => a.id === 'gold' ? <UiIcon name="gold" /> : a.id === 'souls' ? <UiIcon name="soul" />
  : <i className={`g6-glyph ${a.id === 'gems' ? 'g6-gem' : 'g6-bone'}`} aria-hidden="true" />;

function ItemCard({ item, delay }: { item: RewardItem; delay: number }) {
  return <li className="rw-card" data-rarity={item.rarity} style={{ '--rc': `var(--r-${item.rarity})` } as CSSProperties}>
    <div className="rw-card-inner" style={{ animationDelay: ms(delay) }}>
      <div className="rw-card-back" aria-hidden="true"><span>?</span></div>
      <div className="rw-card-face">
        <GearIcon defId={item.defId} rarity={item.rarity} className="big" />
        <span className="rw-card-rarity">{cap(item.rarity)}</span>
        <b>{item.name}</b>
      </div>
    </div>
  </li>;
}

function Standee({ m, className = '', style }: { m: RewardMonster; className?: string; style?: CSSProperties }) {
  return <div className={`rw-standee ${className}`} data-rarity={m.rarity} style={{ '--rc': `var(--r-${m.rarity})`, ...style } as CSSProperties}>
    <span className="rw-standee-cut"><MonsterSprite look={m.look} type={m.type} pose="action" /></span>
    <i className="rw-standee-base" aria-hidden="true" />
  </div>;
}

function ContractStage({ m }: { m: RewardMoment }) {
  const r = m.monster!;
  return <div className="rw-contract" style={{ '--rc': `var(--r-${r.rarity})` } as CSSProperties}>
    <div className="rw-envelope" aria-hidden="true">
      <i className="rw-envelope-flap" />
      <span className="rw-seal"><i className="l" /><i className="r" /></span>
    </div>
    <Standee m={r} className="rw-drop" />
    <span className="rw-rarity-ribbon">{RARITY_NAMES[r.rarity]}</span>
    <h2 className="rw-name"><span className="rw-stamp-ink">{r.name}</span></h2>
    <p className="rw-post" data-reward-post>Lv {r.level} · {cap(r.post)}</p>
  </div>;
}

function MergerStage({ m, still }: { m: RewardMoment; still: boolean }) {
  const r = m.monster!, donors = m.donors ?? [], stars = m.stars ?? { from: 0, to: 0 };
  return <div className="rw-merger" style={{ '--rc': `var(--r-${r.rarity})` } as CSSProperties}>
    <div className="rw-merge-row">
      {donors[0] && <Standee m={donors[0]} className="rw-donor l" />}
      <Standee m={r} className={`rw-keep ${isRareBeat(r.rarity) ? 'rw-foil' : ''}`} />
      {donors[1] && <Standee m={donors[1]} className="rw-donor r" />}
      <i className="rw-shock" aria-hidden="true" />
      {/* v1 juice R-028: the slam lands with the merger_slam fx (skipped under reduced motion) */}
      {!still && <span className="rw-slam-fx" aria-hidden="true"><FxSprite id="merger_slam" play="once" style={{ animationDelay: '400ms' }} /></span>}
    </div>
    <div className="rw-stars" aria-label={`${stars.to} stars`}>{Array.from({ length: Math.max(stars.to, 1) }, (_, k) => {
      const fresh = k >= stars.from;
      return <i key={k} className={fresh ? 'new' : 'old'} style={fresh ? { animationDelay: ms(900 + (k - stars.from) * 200) } : undefined}>★</i>;
    })}</div>
    <span className="rw-rarity-ribbon">{RARITY_NAMES[r.rarity]}</span>
    <h2 className="rw-name"><span className="rw-stamp-ink">{r.name}</span></h2>
    {m.statLine && <p className="rw-statline" data-merge-stats>{m.statLine}</p>}{/* v1 juice R-028 */}
  </div>;
}

/**
 * Package D §7: the moment's tier on the reward ladder. The moment may name it (`m.tier`); otherwise its rarity picks it
 * (common and uncommon M-short 0.8 s, rare and epic B 2.2 s, legendary and up H 3.6 s; a reward with no rarity is M).
 */
export function rewardTier(m: RewardMoment): { tier: Tier; short: boolean } {
  const rarity = m.rarity ?? m.monster?.rarity ?? null;
  const tier = m.tier ?? tierFor({ rarity, floor: 'M' });
  return { tier, short: isShort(tier, rarity) };
}
/** The moment's beats on the ladder: its own choreography's shape, rescaled to the tier's total. */
export function ladderTimeline(m: RewardMoment, tier: Tier, short: boolean) {
  const t = timeline(m), target = Math.max(ladderMs(tier, { short }), tier === 'M' || tier === 'S' ? 0 : t.done), k = target / t.done;
  return { natural: t, k, t: { itemsAt: t.itemsAt * k, step: t.step * k, tallyAt: t.tallyAt * k, tallyStep: t.tallyStep * k, tallyRun: t.tallyRun * k, done: target } };
}

/** One reward moment, full screen. `instant` starts at the end state (tests, reduced motion). */
export function RewardReveal({ moment: m, onClose, instant = false }: { moment: RewardMoment; onClose: () => void; instant?: boolean }) {
  const reduced = useRef(instant || prefersReducedMotion()).current;
  const [skipped, setSkipped] = useState(reduced);
  const [done, setDone] = useState(reduced);
  const placed = useRef(rewardTier(m)).current;
  const tier = useRef(ladderGate(placed.tier, { caused: true })).current;
  // CSS delays stay on the natural timeline (paceCss rescales them by playback rate); JS timers use the tier's `t`.
  const lad = ladderTimeline(m, tier, placed.short), t = lad.t, n = lad.natural;
  const skipFrom = LADDER[tier].skipFrom ?? 0;
  const [canSkip, setCanSkip] = useState(reduced || skipFrom === 0);
  useEffect(() => { if (done) return; const id = window.setTimeout(() => setDone(true), t.done); return () => window.clearTimeout(id); }, [done, t.done]);
  useEffect(() => { if (canSkip) return; const id = window.setTimeout(() => setCanSkip(true), skipFrom); return () => window.clearTimeout(id); }, [canSkip, skipFrom]);
  // v1.0 W5 R-033: take, trap, return focus, and Back: the Takeover (Package D prototype 07) does it; `box` is its frame.
  const box = useRef<HTMLDivElement>(null), closer = useRef<HTMLButtonElement>(null);
  // Package D §7: the older keyframes keep their shape and land on the tier's total; the tier's haptic; commons keep their chits.
  useLayoutEffect(() => {
    if (reduced) return;
    paceCss(box.current, lad.natural.done, t.done);
    const h = LADDER[tier].haptic; if (h) haptic(h, box.current?.querySelector('.rw-sheet') ?? null);
    const gold = (m.amounts ?? []).find(a => a.id === 'gold' && a.value > 0);
    if (gold && (tier === 'M' || tier === 'S')) {
      const id = window.setTimeout(() => collect({ from: box.current?.querySelector('.rw-tally') ?? null, gold: gold.value, label: '', chits: LADDER[tier].chits, hold: false }, () => {}), t.tallyAt);
      return () => window.clearTimeout(id);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tap = () => { if (!done) { if (!canSkip) return; setSkipped(true); setDone(true); } else onClose(); };
  const beat = isRareBeat(m.rarity) && !reduced;
  useCues(m.key, revealCues(m, t, reduced), skipped && !reduced); // v1 juice: flips, stamps, tallies and slams make a sound
  const items = m.items ?? [], amounts = m.amounts ?? [];
  // Package D prototype 07: a takeover of the one queue; the player's tap (a Claim, a chest) asked for it, so it shows at once.
  return <Takeover id={`reward:${m.key}`} open origin="player" onBack={onClose} initial={closer} frameRef={box} label={m.title} className="rw-reveal ds-ladder" data-kind={m.kind} data-rarity={m.rarity ?? 'none'} data-tier={tier} data-short={placed.short || undefined}
    data-skip={skipped} data-done={done} data-reward={m.key} onClick={tap} style={{ '--rc': `var(--r-${m.rarity ?? 'common'})`, '--lad-ms': `${t.done}ms` } as CSSProperties}>
    {m.kind === 'contract' && <i className="rw-flash" aria-hidden="true" />}
    {(tier === 'B' || tier === 'H') && !skipped && <i className="ds-ladder-burst" aria-hidden="true" style={{ animationDelay: `${Math.round(tier === 'B' ? 800 : 520)}ms` }} />}
    {beat && !skipped && <Confetti delay={m.kind === 'contract' ? 1150 : m.kind === 'merger' ? 500 : n.itemsAt + Math.max(0, items.length - 1) * n.step + 200} />}
    <div className="ds-letter rw-sheet">
      <header className="rw-head">
        <small className="rw-kicker">{m.kind === 'contract' ? 'Executive search' : m.kind === 'merger' ? 'Personnel' : m.kind === 'chest' ? 'Treasury' : m.kind === 'collect' ? 'Supervisor' : 'Paperwork'}</small>
        <h1 className="rw-title">{m.title}</h1>
        {m.subtitle && m.kind !== 'contract' && <p className="rw-sub">{m.subtitle}</p>}
      </header>
      {m.kind === 'contract' && m.monster && <ContractStage m={m} />}
      {m.kind === 'merger' && m.monster && <MergerStage m={m} still={reduced} />}
      {m.art && <div className={`rw-art${tier === 'B' || tier === 'H' ? ' ds-ladder-shake' : ''}`}>{m.art}</div>}
      {m.stamp && m.kind !== 'contract' && m.kind !== 'merger' && <RevealStamp text={m.stamp} />}
      {amounts.length > 0 && <ul className="rw-tally">{amounts.map((a, i) => <li key={a.id} style={{ animationDelay: ms(n.tallyAt + i * n.tallyStep) }}>
        <span>{CURRENCY_ICON(a)}{a.label}</span><Tally value={a.value} delay={t.tallyAt + i * t.tallyStep} run={t.tallyRun} instant={skipped} />
      </li>)}</ul>}
      {items.length > 0 && <ul className="rw-cards" data-count={items.length}>{items.map((it, i) => <ItemCard key={it.uid} item={it} delay={n.itemsAt + i * n.step} />)}</ul>}
      <p className="rw-hint" aria-hidden="true">{done || !canSkip ? '' : 'Tap to skip'}</p>
      <div className="rw-actions" onClick={e => e.stopPropagation()}>
        {(m.actions ?? []).map(a => <button key={a.label} type="button" className={`ds-btn ds-press ${a.primary ? 'ds-btn--primary' : 'ds-btn--secondary'}`} onClick={() => { a.run(); onClose(); }}>{a.label}</button>)}
        <button type="button" className={`ds-btn ds-press ${(m.actions ?? []).some(a => a.primary) ? 'ds-btn--secondary' : 'ds-btn--primary'}`} onClick={onClose} data-reward-close ref={closer}>
          {m.kind === 'contract' ? 'Welcome aboard' : 'Back to work'}</button>
      </div>
    </div>
  </Takeover>;
}

/** The verdict stamp (CASE CLOSED, FILED, COLLECTED...): the inked ui-kit or doc 48 stamp, else the word in a ruled box. */
function RevealStamp({ text }: { text: string }) {
  const art = stampArtUrl(text);
  return <span className="rw-stamp" aria-hidden="true" data-art={art ? 'true' : undefined}>
    {art ? <img src={art} alt="" draggable={false} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }} /> : text}</span>;
}

/** Mount once at the app root: plays queued reward moments one at a time. */
export function RewardHost() {
  const queue = useRewardQueue();
  useEffect(() => registerHost(), []);
  const top = queue[0];
  if (!top) return null;
  return <RewardReveal key={top.key} moment={top} onClose={() => dismissReward(top.key)} />;
}
