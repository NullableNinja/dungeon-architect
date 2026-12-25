/**
 * Package A 05 (docs/proposals/pkg-A §05): Performance Stars on screen.
 *  - `StarRow`: the statement's three stars, popping in one by one.
 *  - `StarBar`: the dungeon's star bar under the progress pips, with the next review and what waits.
 *  - `RankTrack`: the Dungeons header's rank track (★ 7/30 · Branch Office); it opens `RankSheet`.
 *  - `RankSheet`: the rank rail (three reviews), the three star chests and the Case files party cards with
 *    "Replay for the missing stars".
 *  - `ReviewCeremony`: the performance review on the v1.0 ceremony letter, with the pick-1-of-3 perk.
 * Stand-in art comes from artSlots.ts.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { dungeonOf, raidsToClear } from '../../engine/dungeon';
import { abbreviate } from '../../engine/format';
import { generateRaidParty } from '../../engine/heroes';
import { isNemesisSlot, nemesisIdentity } from '../../engine/nemesis';
import { activeDivision } from '../../engine/divisions';
import type { RaidOutcome } from '../../engine/raid';
import {
  PERK_TEXT, STARS, STAR_NAME, acceptReview, chestSoulsAt, chestThresholds, chestsOpened, chestsReady, claimStarChest, dungeonStars, maxStars, pageOf,
  partyStars, perkChoices, rankName, reviewThresholds, reviewsDue, reviewsTaken, starParties, starReplayBlock, startStarReplay, type OutcomeStars, type PerkId, type StarId,
} from '../../engine/stars';
import { CharacterSprite } from '../art05';
import type { Act } from '../act';
import { Drawer, Stamp, useDrawerHold } from '../paper';
import { Takeover } from '../shell/Popup'; // Package D prototype 07
import { withReward } from '../reward/store';
import { claimMoment, type RewardMoment } from '../reward/moments';
import { ladderCues, ladderRoot, tierFor, useLadder, type Tier } from '../system/ladder'; // Package D §7
import { play } from '../sound';
import '../system/pkga-ladder.css';
import { overlays, useOverlayState } from '../shell/overlay';
import { prefersReducedMotion } from '../juice/motion';
import { announce } from '../a11y/announce';
import { artUrl, type PkgAArt } from './artSlots';
import './stars.css';

const dname = (c: CompanyState, n: number) => { const d = dungeonOf(c, n); return dungeonName(d.n, themeText(d.theme).name); };
const RANK_ART: PkgAArt[] = ['rankBranch', 'rankRegional', 'rankDivisional', 'rankFlagship']; // index = reviews taken
const CHEST_ART: [PkgAArt, PkgAArt][] = [['chestSupply', 'chestSupplyOpen'], ['chestRare', 'chestRareOpen'], ['chestLegendary', 'chestLegendaryOpen']];
const CHEST_NAME = ['Supply star chest', 'Rare star chest', 'Legendary star chest'];
/** Package D §7: the reward ladder. The three star chests open on M, B and H; a review's crate on its rarity's tier. */
const CHEST_TIER: Tier[] = ['M', 'B', 'H'];
const CRATE_RARITY: Record<string, string> = { supply: 'common', rare: 'rare', legendary: 'legendary' };
const onLadder = (m: RewardMoment | null, tier: Tier): RewardMoment | null => (m ? { ...m, tier } : null);

/** A star glyph (CSS stand-in; mustard when earned). */
export function StarGlyph({ on, pop = false, size, delay = 0 }: { on: boolean; pop?: boolean; size?: number; delay?: number }) {
  return <span className={`pa-star${on ? ' on' : ''}${pop && on ? ' pop' : ''}`} aria-hidden="true" style={{ ...(size ? { width: size, height: size } : {}), ...(delay ? { animationDelay: `${delay}ms` } : {}) } as CSSProperties} />;
}
/** Three small stars for a party (0–3 filled). */
export function MiniStars({ n, size = 14 }: { n: number; size?: number }) {
  return <span className="pa-mini" aria-hidden="true">{[0, 1, 2].map(i => <StarGlyph key={i} on={i < n} size={size} />)}</span>;
}

/** The slots a statement shows, win or loss: three stars, each earned or missed, with its detail. */
function rowOf(o: RaidOutcome, s: OutcomeStars): { id: StarId; on: boolean; detail: string }[] {
  const cleanDetail = o.stolenGold || o.stolenItem ? `${[o.stolenGold ? `${abbreviate(o.stolenGold)} gold` : '', o.stolenItem ? `a ${o.stolenItem.rarity} item` : ''].filter(Boolean).join(' and ')} taken` : s.sack ? `${abbreviate(s.sack)} gold in the sack` : 'Vault untouched';
  const third: { id: StarId; on: boolean; detail: string } = o.won
    ? { id: 'par', on: s.earned.includes('par'), detail: s.downTurn === null ? `Par turn ${s.par}` : s.parRead === false ? (s.earned.includes('par') ? `Turn ${s.downTurn} · before any boss room` : `Turn ${s.downTurn} · at the Heart`) : `Turn ${s.downTurn} · par ${s.par}` }
    : { id: 'damage', on: s.earned.includes('damage'), detail: s.earned.includes('damage') ? `Down to ${s.hpLeftPct}% HP` : `Left with ${s.hpLeftPct}% HP` };
  return [
    { id: 'repelled', on: o.won, detail: o.won ? 'Left empty-handed' : `Escaped at ${s.hpLeftPct}% HP` },
    { id: 'clean', on: s.earned.includes('clean'), detail: cleanDetail },
    third,
  ];
}

/** The statement's star row. */
export function StarRow({ o, s }: { o: RaidOutcome; s: OutcomeStars }) {
  const row = rowOf(o, s);
  const got = row.filter(x => x.on).length;
  const reduced = prefersReducedMotion();
  return <div className="pa-stars" role="list" aria-label={`${got} of 3 stars this raid. Party ${s.party}: ${s.partyAfter} of 3 filed.`} data-stars={got}>
    {row.map((x, i) => <div key={x.id} role="listitem" className={x.on ? 'on' : 'miss'} data-star={x.id} aria-label={`${STAR_NAME[x.id]}: ${x.on ? 'earned' : 'missed'}. ${x.detail}`}>
      <StarGlyph on={x.on} pop={!reduced} delay={250 + i * 300} />
      <b aria-hidden="true">{STAR_NAME[x.id]}</b><small aria-hidden="true">{x.detail}</small>
    </div>)}
  </div>;
}

/** The dungeon's star bar: total, next review, what waits (a review to take, a chest to open). */
export function StarBar({ company, n, onReview, onRank }: { company: CompanyState; n: number; onReview?: () => void; onRank?: () => void }) {
  const total = dungeonStars(company, n), max = maxStars(n), taken = reviewsTaken(company, n);
  const next = reviewThresholds(n).find(t => t > total);
  const due = reviewsDue(company, n), chests = chestsReady(company, n);
  const line = due > 0 ? 'Performance review due' : !reviewThresholds(n).length ? `Reviews start at Dungeon ${STARS.rewardsFrom}` : next ? `${rankName(taken)} · next review at ${next}★` : `${rankName(taken)} · every review filed`;
  return <div className="pa-starbar" data-star-total={total}>
    <div className="pa-row"><span>{line}</span><b><StarGlyph on size={16} /> {total}/{max}</b></div>
    <div className="pa-bar" aria-hidden="true"><i style={{ width: `${(100 * total) / Math.max(1, max)}%` }} />
      {reviewThresholds(n).map(t => <em key={`r${t}`} className="pa-tick rev" style={{ left: `${(100 * t) / max}%` }} />)}
      {chestThresholds(n).map(t => <em key={`c${t}`} className="pa-tick chest" style={{ left: `${(100 * t) / max}%` }} />)}
    </div>
    {(due > 0 || chests > 0) && <div className="pa-waits">
      {due > 0 && onReview && <button type="button" className="pa-wait rev" data-open-review onClick={onReview}>Open the performance review</button>}
      {chests > 0 && onRank && <button type="button" className="pa-wait chest" data-open-rank onClick={onRank}>{chests === 1 ? 'A star chest is ready' : `${chests} star chests ready`}</button>}
    </div>}
  </div>;
}

/** The Dungeons header's rank track; tap it for the rank sheet. Headquarters dungeons only. */
export function RankTrack({ company, act, n }: { company: CompanyState; act: Act; n: number }) {
  const [open, setOpen] = useState(false);
  const [review, setReview] = useState(false);
  if (activeDivision(company) !== 'hq' || !company.dungeons.some(d => d.n === n)) return null;
  const total = dungeonStars(company, n), max = maxStars(n), taken = reviewsTaken(company, n);
  const waiting = reviewsDue(company, n) + chestsReady(company, n);
  return <>
    <button type="button" className="pa-track" data-rank-track={n} onClick={() => setOpen(true)}>
      {taken > 0 ? <RankBadgeArt reviews={taken} /> : <StarGlyph on size={26} />}
      <span className="pa-track-text"><b><span className="a11y-sr">Dungeon rank: </span>{rankName(taken)}</b><span className="pa-bar" aria-hidden="true"><i style={{ width: `${(100 * total) / Math.max(1, max)}%` }} /></span></span>
      <span className="pa-track-count"><StarGlyph on size={16} />{total}/{max}<span className="a11y-sr"> stars. Open the rank and case files</span></span>
      {waiting > 0 && <span className="pa-dot">{waiting}<span className="a11y-sr"> waiting</span></span>}
    </button>
    <Drawer open={open} onClose={() => setOpen(false)} title={`${dname(company, n)} · Rank and case files`}>
      <RankSheet company={company} act={act} n={n} onReview={() => { setOpen(false); setReview(true); }} onStarted={() => setOpen(false)} />
    </Drawer>
    {review && <ReviewCeremony company={company} act={act} n={n} onClose={() => setReview(false)} />}
  </>;
}

function RankBadgeArt({ reviews, big = false }: { reviews: number; big?: boolean }) {
  const url = artUrl(RANK_ART[Math.min(3, Math.max(0, reviews))]!);
  return url ? <img className={`pa-badge${big ? ' big v4-rank-badge' : ''}`} src={url} alt="" aria-hidden="true" draggable={false} /> : <span className={`pa-badge pa-badge-css${big ? ' big' : ''}`} aria-hidden="true">{reviews}</span>;
}

/** The rank rail, the chests and the party cards. */
export function RankSheet({ company, act, n, onReview, onStarted }: { company: CompanyState; act: Act; n: number; onReview: () => void; onStarted: () => void }) {
  const total = dungeonStars(company, n), max = maxStars(n), taken = reviewsTaken(company, n);
  const opened = chestsOpened(company, n), ready = chestsReady(company, n);
  const d = dungeonOf(company, n);
  return <div className="pa-rank" data-rank-sheet={n}>
    <p className="pa-rank-sub">{rankName(taken)} · <StarGlyph on size={14} /> {total}/{max} · {d.cleared ? 'cleared' : `raid ${Math.min(raidsToClear(company, n), d.raidsWon + 1)} of ${raidsToClear(company, n)}`}</p>
    {!reviewThresholds(n).length && <p className="pa-rank-sub">Stars count here; performance reviews and star chests start at Dungeon {STARS.rewardsFrom}.</p>}
    {reviewThresholds(n).length > 0 && <div className="pa-rail" aria-label="Performance reviews">
      <div className="pa-bar" aria-hidden="true"><i style={{ width: `${(100 * total) / Math.max(1, max)}%` }} /></div>
      {reviewThresholds(n).map((t, i) => <div key={t} className={`pa-pip${total >= t ? ' on' : ''}`} style={{ left: `${(100 * t) / max}%` }}>
        <RankBadgeArt reviews={i + 1} /><b>{STARS.reviewNames[i]}</b><small>{t}★{i < taken ? ' · filed' : total >= t ? ' · due' : ''}</small></div>)}
    </div>}
    {reviewsDue(company, n) > 0 && <button type="button" className="v4-primary pa-review-go" data-open-review onClick={onReview}>Open the performance review</button>}
    <div className="pa-chests" role="list" aria-label="Star chests">
      {chestThresholds(n).map((t, k) => {
        const done = k < opened, can = !done && k === opened && ready > 0;
        const [closed, open] = CHEST_ART[k]!;
        const art = artUrl(done ? open : closed) ?? artUrl('starChestClosed');
        const what = `${STARS.chestTiers[k]} gear · ${chestSoulsAt(n, k)} souls`;
        return <div key={t} role="listitem" className={`pa-chest${can ? ' ready' : ''}${done ? ' claimed' : ''}`}>
          {art ? <img src={art} alt="" aria-hidden="true" draggable={false} /> : <span className="pa-chest-css" aria-hidden="true" />}
          <b>{t}★</b><small>{done ? 'Opened' : can ? what : `${Math.max(0, t - total)} to go`}</small>
          {can && <button type="button" className="v4-primary" data-claim-chest={k} onClick={() => act(withReward(c => claimStarChest(c, n).company, (b, a) => onLadder(claimMoment(b, a, { key: `star-chest:${b.seed}:${n}:${k}`, title: CHEST_NAME[k]!, subtitle: dname(a, n), stamp: 'Claimed' }), CHEST_TIER[k]!)), 'coin')}>Open</button>}
        </div>;
      })}
    </div>
    <PartyCards company={company} act={act} n={n} onStarted={onStarted} />
  </div>;
}

/** The dungeon's parties as cards: their stars, the next one, and Replay for the missing stars once cleared. */
export function PartyCards({ company, act, n, onStarted }: { company: CompanyState; act: Act; n: number; onStarted: () => void }) {
  const d = dungeonOf(company, n);
  const total = starParties(n);
  const page = pageOf(company, n);
  const parties = useMemo(() => Array.from({ length: total }, (_, i) => {
    const k = i + 1;
    if (isNemesisSlot(n, k, total, false, true)) return { k, name: nemesisIdentity(company.seed).name, look: null as string | null, classId: 'rogue' as const, nemesis: true };
    const p = generateRaidParty(`${company.seed}:d${n}`, n, k, total);
    return { k, name: p.info.name, look: p.heroes[0]?.look ?? null, classId: p.heroes[0]?.classId ?? 'knight', nemesis: false };
  }), [company.seed, n, total]); // eslint-disable-line react-hooks/exhaustive-deps
  const nextK = d.cleared ? null : Math.min(total, d.raidsWon + 1);
  return <section className="pa-files" aria-label="Case files: the parties of this dungeon">
    <h3>Case files</h3>
    <div className="pa-grid">
      {parties.map(p => {
        const stars = partyStars(page.p[String(p.k)]);
        const met = d.cleared || p.k <= d.raidsWon + 1;
        const block = d.cleared ? starReplayBlock(company, n, p.k) : null;
        const label = !met ? 'Repel the parties before it' : p.k === nextK ? 'Up next' : stars >= STARS.perParty ? 'All stars' : d.cleared ? (block ?? 'Replay for the missing stars') : 'Replay once the dungeon is cleared';
        return <div key={p.k} className={`pa-party${p.k === nextK ? ' next' : ''}${met ? '' : ' locked'}`} data-party={p.k} data-party-stars={stars}>
          <span className="pa-party-face" aria-hidden="true">{met && p.look ? <CharacterSprite look={p.look} classId={p.classId} /> : <b>#{p.k}</b>}</span>
          <span className="pa-party-text"><b>{met ? p.name : 'Not yet'}</b><MiniStars n={met ? stars : 0} /><small>{label}</small></span>
          {d.cleared && !block && <button type="button" className="v4-secondary pa-replay" data-star-replay={p.k} aria-label={`Replay party ${p.k}, ${p.name}, for the missing stars`}
            onClick={() => { act(c => startStarReplay(c, n, p.k), 'card'); onStarted(); }}>Replay</button>}
        </div>;
      })}
    </div>
  </section>;
}

/** The performance review: the Board's letter, the PROMOTED stamp, a crate and one of three permanent perks. */
export function ReviewCeremony({ company, act, n, onClose, origin = 'player' }: { company: CompanyState; act: Act; n: number; onClose: () => void; /** 'game' when it opened by itself (it waits for its turn) */ origin?: 'player' | 'game' }) {
  // Package D prototype 07 (docs/66): a Takeover of the one queue takes the turn, focus, Back and the frame.
  // Package D §7: the review letter is an H on the reward ladder (seal slam 520, stamp 640, the name 760, the perks from
  // 1,300). It already waits for a choice, so "the first time waits" holds; a tap from 800 ms skips to the end state.
  useOverlayState(); // re-render when the queue gives the letter its turn
  const shown = overlays.isShown(`takeover:pkga-review:${n}`); // the Takeover queues as `takeover:<id>` (shell/Popup.tsx)
  const box = useRef<HTMLDivElement>(null);
  const lad = useLadder('H', { key: `review:${n}:${shown}`, items: 3, el: () => box.current?.querySelector('.v1-letter') ?? null, instant: !shown });
  useEffect(() => {
    if (!shown || lad.done) return;
    const t = ladderCues('H', lad.beats, 'epic').map(([at, sfx, o]) => window.setTimeout(() => play(sfx, o), at));
    return () => t.forEach(x => window.clearTimeout(x));
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps
  const first = useRef<HTMLButtonElement>(null);
  const [pick, setPick] = useState<PerkId | null>(null);
  useDrawerHold(true); // Auto-continue waits while the letter is open (or waits for its turn)
  const taken = reviewsTaken(company, n);
  const due = reviewsDue(company, n) > 0;
  const title = STARS.reviewNames[Math.min(STARS.reviewNames.length - 1, taken)]!;
  const crate = STARS.reviewCrates[Math.min(STARS.reviewCrates.length - 1, taken)]!;
  useEffect(() => { if (due) announce(`Performance review: ${dname(company, n)} is promoted to ${title}. Choose one perk.`, { priority: 2 }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!due) return null;
  const choices = perkChoices(company, n);
  const accept = () => {
    if (!pick) return;
    act(withReward(c => acceptReview(c, n, pick).company, (b, a) => onLadder(claimMoment(b, a, { key: `review:${b.seed}:${n}:${taken}`, title: `${title}: ${PERK_TEXT[pick].title}`, subtitle: `A ${crate} crate from the Infernal Board`, stamp: 'Promoted' }), tierFor({ rarity: CRATE_RARITY[crate] ?? null, floor: 'M' }))), 'level');
    onClose();
  };
  const root = ladderRoot('H');
  const node = <Takeover id={`pkga-review:${n}`} open origin={origin} onBack={onClose} initial={first} label="Performance review" className={`v1-ceremony pa-review ${root.className}`} frameRef={box} data-tier={root['data-tier']} style={root.style} data-skipped={lad.skipped || undefined}
    onClickCapture={e => { if (!lad.done) { e.preventDefault(); e.stopPropagation(); lad.tap(); } }}>
    <article className="ds-letter v1-letter">
      <div className="ds-letter-seal v1-ceremony-seal"><RankBadgeArt reviews={taken + 1} big /><Stamp text="Promoted" tone="approved" /></div>
      <span className="ds-cap-label">Performance review · from the Infernal Board</span>
      <h2 className="ds-letter-title">{title}</h2>
      <p className="v1-ceremony-speech">{dname(company, n)} made its numbers. The Board grants one perk for this dungeon, for good, and a {crate} crate.</p>
      <div className="pa-perks" role="radiogroup" aria-label="Choose one perk">
        {choices.map((c, i) => <button key={c.id} ref={i === 0 ? first : undefined} type="button" role="radio" aria-checked={pick === c.id} disabled={!c.open} className={`pa-perk${pick === c.id ? ' on' : ''}`} data-perk={c.id} onClick={() => setPick(c.id)}>
          <span className="pa-perk-tag">{c.open ? 'Permanent' : 'At its limit'}</span><b>{PERK_TEXT[c.id].title}</b><small>{PERK_TEXT[c.id].line}</small>
        </button>)}
      </div>
    </article>
    <div className="ds-takeover-cta">
      <button type="button" className="ds-btn ds-btn--primary ds-press" data-accept-review disabled={!pick} onClick={accept}>{pick ? 'Accept · open the crate' : 'Choose a perk'}</button>
      <button type="button" className="ds-btn ds-btn--secondary ds-press" onClick={onClose}>Later (the review waits)</button>
    </div>
  </Takeover>;
  return typeof document === 'undefined' ? node : createPortal(node, document.body);
}
