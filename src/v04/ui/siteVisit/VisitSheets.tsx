// v1 Competitor Analysis (docs/54 §4.3, §5, §6.2): the bottom sheets of a Site Visit: the applicants, the 1-of-3 pick
// (Auto takes the highlighted card after 2.2 s unless you tap one first), Lost Property and the Break Room, Procurement,
// the mysteries (odds shown before you commit), the menu and the Field Report. Choices made by Auto wait a visible beat
// that never speeds up, so a person can always overrule it.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import {
  VISIT, VOUCHERS, autoEvent, autoHighlight, autoPick, autoPrizePick, currentEvent, eventChoiceOk, maxHpOf, nextSeniorityAt, nextVoucherIn,
  type Applicant, type FightRead, type FieldReport, type PickSource, type SiteVisitDept, type SiteVisitState,
} from '../../engine/siteVisit';
import { PRIZES, PRIZE_TIERS, REELS, eventById, oddsOf, priceOf, type VisitEvent } from '../../engine/siteVisitEvents';
import { playPrize } from './prizeSound';
import { PACE, visitCard } from '../../engine/siteVisitData';
import { DEPT_NAME, SOLO_KIT, cardEffect, cardFlavor, cardName } from '../../engine/siteVisitText';
const PRIZE_NAMES = PRIZES.names;
import { RIVALS, STAR_INTEL, rivalOf, starCount } from '../../engine/siteVisitRivals';
import { classText } from '../../engine/content';
import { abbreviate } from '../../engine/format';
import { nemesisIdentity } from '../../engine/nemesis';
import { UiIcon, uiKitUrl } from '../art';
import { themeArtUrl } from '../art05';
import { play } from '../sound';
import { AgentSprite, CardArt, EventArt, KeycardIcon, redTapeUrl } from './visitArt';
import { EpicMeter, PinsRow, PinsSheet, PresetPicker, setTag } from './BuildSheets';
import { pinSlots, setCounts, type AutoPreset } from '../../engine/siteVisitCore';

const HOUR = 3_600_000;
export const waitLabel = (ms: number) => (ms >= 2 * HOUR ? `${Math.round(ms / HOUR)} h` : ms >= 60_000 ? `${Math.max(1, Math.round(ms / 60_000))} min` : 'a moment');

/**
 * Tommy's playtest: Auto must leave time to read. A beat with text on it lasts about 230 ms a word, 2.2 s to 6 s at 1×;
 * 2× halves it; 4× keeps the quick pace it had (`fast`). Speed never changes a result, only how long it stays up.
 */
export const READ = { msPerWord: PACE.readMsPerWord, minMs: PACE.readMinMs, maxMs: PACE.readMaxMs } as const;
export function readMs(text: string, speed: number, fast: number): number {
  if (speed >= 4) return fast;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.round(Math.max(READ.minMs, Math.min(READ.maxMs, words * READ.msPerWord)) / Math.max(1, speed));
}
/** Tap the text to skip ahead: the screen bumps this counter and any running Auto beat fires at once. */
export const SkipContext = createContext(0);
/** Runs `fn` after `ms` while `active` (restarted by `key`), or at once when the text is tapped; the gold bar shows it counting. */
function useAutoTimer(active: boolean, ms: number, fn: () => void, key: string) {
  const ref = useRef(fn); ref.current = fn;
  const skip = useContext(SkipContext);
  const seen = useRef(skip);
  useEffect(() => {
    if (!active) { seen.current = skip; return; }
    if (skip !== seen.current) { seen.current = skip; const t = window.setTimeout(() => ref.current(), 0); return () => window.clearTimeout(t); }
    const t = window.setTimeout(() => ref.current(), ms);
    return () => window.clearTimeout(t);
  }, [active, ms, key, skip]);
}
function AutoBar({ running, ms, k }: { running: boolean; ms: number; k: string }) {
  return <div key={k} className="sv-autobar" data-running={running || undefined} style={{ ['--sv-auto' as string]: `${ms}ms` }} aria-hidden="true"><i /></div>;
}
export function Sheet({ label, children, data }: { label: string; children: ReactNode; data?: string }) {
  return <section className="sv-sheet" role="dialog" aria-label={label} data-sheet={data}>{children}</section>;
}

// ---------------------------------------------------------------- the applicants (the department page)
export function ApplicantsSheet({ company, dept, chapter, list, now, onStart, onClose, block, onPins }: {
  company: CompanyState; dept: SiteVisitDept | null; chapter: number; list: Applicant[]; now: number; onStart: (index: number, chapter: number) => void; onClose: () => void; block: string | null;
  /** v2 P7: pin cards to an agent (docs/58 §6.5). */ onPins?: (card: string, pins: string[]) => void;
}) {
  const [pick, setPick] = useState(0);
  const [pinning, setPinning] = useState(false);
  const a = list[pick];
  const held = dept?.vouchers ?? 0;
  const wait = nextVoucherIn(company, now);
  const last = dept?.last;
  const r = rivalOf(chapter);
  return <Sheet label="Competitor Analysis" data="applicants">
    <div className="sv-kick"><span>Chapter {r.chapter} &middot; {r.name}</span></div>
    <h2>Choose an agent</h2>
    <div className="sv-sheet-sub">Head Office wants a Site Visit at {r.name}. {VISIT.days} business days. Pick today&rsquo;s contractor from your Case Files.</div>
    <div className="sv-applicants" role="group" aria-label="Applicants from your Case Files">
      {list.map((x, i) => <button key={x.card} type="button" className="sv-app-card" aria-pressed={i === pick} data-applicant={x.cls}
        aria-label={`${x.name}, ${classText(x.cls).name}: ${SOLO_KIT[x.cls]}${x.seniority ? `, seniority ${x.seniority}` : ''}`} onClick={() => { setPick(i); play('tap'); }}>
        <span className="sv-app-spr"><AgentSprite look={x.look} cls={x.cls} /></span>
        <span className="sv-nm">{x.name}</span>
        <span className="sv-cl">{classText(x.cls).name}<br />{SOLO_KIT[x.cls]}</span>
        {x.seniority > 0 && <span className="sv-sen">Seniority {x.seniority}</span>}
      </button>)}
    </div>
    {a && <div className="sv-sheet-sub" data-applicant-line>{a.copies > 0 ? `Downed by your crew ${a.copies === 1 ? 'once' : `${a.copies} times`}. No hard feelings. Mostly.` : 'A walk-in from the Exit Interview pile.'}
      {a.best > 0 ? ` Best day: ${a.best}.` : ''}{a.seniority < VISIT.seniorityMax ? ` Next seniority at ${nextSeniorityAt(a.seniority)} days (${a.days} so far).` : ''}</div>}
    {a && onPins && <PinsRow cls={a.cls} seniority={a.seniority} pins={dept?.agents[a.card]?.pins ?? []} onOpen={() => setPinning(true)} />}
    {a && onPins && pinning && pinSlots(a.seniority) > 0 && <PinsSheet cls={a.cls} seniority={a.seniority} pins={dept?.agents[a.card]?.pins ?? []} onClose={() => setPinning(false)} onSave={pins => { onPins(a.card, pins); setPinning(false); }} />}
    <div className="sv-tray" aria-label={`Travel Vouchers: ${held} of ${VOUCHERS.hold}`} role="img">
      {Array.from({ length: VOUCHERS.hold }, (_, i) => <i key={i} data-held={i < held || undefined} />)}
      <span>{held} Travel Voucher{held === 1 ? '' : 's'}{wait !== null ? ` · next in ${waitLabel(wait)}` : ' · tray full'}</span>
    </div>
    <p className="sv-fine">Visits are free and unlimited. A voucher adds a Supply Crate and Nemesis intel from day 20, and a crate and an Exit Interview referral for the CEO. It is spent only when a visit earns them, and never expires.</p>
    {last && <p className="sv-fine" data-last-report>Last report: {last.agent.name} reached day {last.day} and filed {abbreviate(last.gold)} gold.</p>}
    {block && <p className="sv-fine" role="status">{block}</p>}
    <div className="sv-row">
      <button type="button" className="sv-btn" data-applicants-back onClick={onClose}>Back to the dossier</button>
      <button type="button" className="sv-btn" data-primary data-start-visit disabled={!!block || !a} onClick={() => onStart(pick, chapter)}>Start the visit</button>
    </div>
  </Sheet>;
}

// ---------------------------------------------------------------- the 1-of-3 pick
const PICK_TITLE: Record<PickSource, (v: SiteVisitState) => [string, string]> = {
  start: () => ['Onboarding', 'Day 1 perk: pick a starting skill.'],
  level: v => [`Level up! Lv ${v.level}`, 'Pick one for the build. The same skill again levels it up.'],
  elite: () => ['Golden chest', 'The elite dropped its expense account.'],
  boss: () => ['The CEO\u2019s desk', 'The Corner Office is yours to audit. Take one.'],
  chest: () => ['Lost Property', 'Inside the chest: a training voucher.'],
  course: () => ['Training course', 'Procurement approved one course.'],
  suggestion: () => ['Suggestion accepted', 'Management offers a skill as a thank-you.'],
  wellness: () => ['Skills workshop', 'Attendance is mandatory. Learning is optional.'],
  event: v => [eventPickTitle(v), 'One card for the build.'],
  rare: v => [eventPickTitle(v), 'Rare or better: one card for the build.'],
  epic: v => [eventPickTitle(v), 'An Epic is in this hand (a Rare when none is left).'],
  merger: v => [eventPickTitle(v), 'A Merger proposal if one is ready, else Rare or better.'],
};
/** A pick an event paid for is titled by the event (the secret room, the parcel, the raffle). */
function eventPickTitle(v: SiteVisitState): string {
  const id = v.event?.id ?? v.last?.event?.id ?? v.last?.secret;
  return (id ? eventById(id)?.title : undefined) ?? 'A card for the build';
}
function levelTag(v: SiteVisitState, id: string): { text: string; evolves?: boolean } {
  const card = visitCard(id), n = v.owned[id] ?? 0;
  if (card?.merger) return { text: `${cardName(card.merger.active, 5)} + ${cardName(card.merger.catalyst)}` };
  if (card?.active) return n ? { text: `Lv ${n} \u2192 ${n + 1}${n + 1 === 5 ? ' EVOLVES' : ''}`, evolves: n + 1 === 5 } : { text: 'NEW' };
  return n ? { text: `\u00d7${n + 1}` } : { text: 'NEW' };
}
export function PickSheet({ v, auto, speed = 1, onPick, onReroll, onShred }: { v: SiteVisitState; auto: boolean; speed?: number; onPick: (i: number, auto: boolean) => void; onReroll: () => void; onShred?: (i: number) => void }) {
  const hand = v.offer ?? [];
  const key = `${v.day}:${v.offerN}:${v.picks.length}:${hand.join(',')}`;
  const [chosen, setChosen] = useState<{ i: number; auto: boolean } | null>(null);
  useEffect(() => setChosen(null), [key]);
  // Shred (docs/58 §6.5): tap Shred, then the card to banish, or long-press any card; the hand redeals.
  const [shredding, setShredding] = useState(false);
  useEffect(() => setShredding(false), [key]);
  const choose = (i: number, byAuto: boolean) => { if (chosen) return; if (shredding && !byAuto && onShred) { setShredding(false); play('paper_rustle'); onShred(i); return; } setChosen({ i, auto: byAuto }); play(byAuto ? 'card_flip' : 'stamp'); };
  const press = useRef<{ t: number; fired: boolean } | null>(null);
  const canShred = (v.shreds ?? 0) > 0 && !!onShred && !chosen;
  const hold = (i: number) => ({
    onPointerDown: () => { if (!canShred) return; const t = window.setTimeout(() => { press.current = { t: 0, fired: true }; play('paper_rustle'); onShred!(i); }, 600); press.current = { t, fired: false }; },
    onPointerUp: () => { if (press.current && !press.current.fired) window.clearTimeout(press.current.t); },
    onPointerLeave: () => { if (press.current && !press.current.fired) { window.clearTimeout(press.current.t); press.current = null; } },
    onContextMenu: (e: { preventDefault: () => void }) => { if (canShred) e.preventDefault(); },
  });
  useAutoTimer(!!chosen, PACE.stampMs, () => { if (chosen) onPick(chosen.i, chosen.auto); }, `${key}:${chosen?.i}`);
  const a = autoPick(v);
  const hiId = hand[autoHighlight(v)];
  const wait = readMs(hiId ? `${cardName(hiId)} ${cardEffect(hiId)}` : '', speed, PACE.pickMs);
  useAutoTimer(auto && !chosen && !shredding, wait, () => { if (a === 'reroll') onReroll(); else choose(a, true); }, key);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { const n = Number(e.key); if (n >= 1 && n <= hand.length) { e.preventDefault(); choose(n - 1, false); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  const [title, sub] = PICK_TITLE[v.picks[0] ?? 'level'](v);
  const hi = autoHighlight(v);
  return <Sheet label={title} data="pick">
    <h2>{title}</h2>
    <div className="sv-sheet-sub">{sub}</div>
    <div className="sv-cards">{hand.map((id, i) => {
      const card = visitCard(id)!;
      const lv = levelTag(v, id);
      const pinned = v.picks[0] === 'start' && v.offerN === 1 && (v.pins ?? []).includes(id);
      const held = card.set ? setCounts(v.owned)[card.set] ?? 0 : 0;
      return <button key={`${key}:${id}`} type="button" className="sv-card-btn" data-card={id} data-merger={card.merger ? '' : undefined} data-auto={auto && !chosen && i === hi ? '' : undefined} data-chosen={chosen?.i === i ? '' : undefined}
        aria-label={`${card.merger ? 'Merger proposal: ' : ''}${cardName(id)}, ${card.rarity}${card.dept ? `, ${DEPT_NAME[card.dept]}` : ''}${card.set ? `, ${setTag(card.set, held)}` : ''}, ${lv.text}: ${cardEffect(id)}${pinned ? ' Pinned.' : ''}`}
        onClick={() => { if (press.current?.fired) { press.current = null; return; } choose(i, false); }} {...hold(i)}>
        <span className="sv-art"><CardArt id={id} /></span>
        <span className="sv-tx">
          <span className="sv-nm">{cardName(id)} <span className="sv-rar" data-rarity={card.rarity}>{card.rarity.charAt(0).toUpperCase() + card.rarity.slice(1)}</span>
            {card.dept && <span className="sv-tag">{DEPT_NAME[card.dept]}</span>}{card.cls && <span className="sv-tag">{classText(card.cls).name} only</span>}
            {card.set && <span className="sv-tag" data-set={card.set}>{setTag(card.set, held)}</span>}{pinned && <span className="sv-tag" data-pinned>Pinned</span>}
            <span className="sv-tag" data-evolves={lv.evolves || undefined}>{lv.text}</span></span>
          <span className="sv-ef">{cardEffect(id)}</span>
          <span className="sv-fl">{cardFlavor(id)}</span>
        </span>
        {chosen?.i === i && <span className="sv-stamp" aria-hidden="true">{chosen.auto ? 'AUTO' : 'FILED'}</span>}
      </button>;
    })}</div>
    <div className="sv-row"><button type="button" className="sv-btn" data-reroll disabled={v.rerolls < 1 || !!chosen} onClick={onReroll}>Revise and resubmit ({v.rerolls} left)</button>
      {(v.shreds ?? 0) > 0 && onShred && <button type="button" className="sv-btn" data-shred aria-pressed={shredding} disabled={!!chosen} onClick={() => setShredding(x => !x)}>{shredding ? 'Tap a card to shred' : `Shred one (${v.shreds})`}</button>}</div>
    <EpicMeter v={v} />
    <AutoBar running={auto && !chosen && !shredding} ms={wait} k={key} />
  </Sheet>;
}

// ---------------------------------------------------------------- events (docs/58 §7): one sheet for every kind
const KIND_KICK: Record<VisitEvent['kind'], string> = { treasure: 'Lost Property', shrine: 'Break Room', merchant: 'Procurement', mystery: 'Mystery', rare: 'Rare event', secret: 'Secret room' };
const SHEET_DATA: Record<VisitEvent['kind'], string> = { treasure: 'treasure', shrine: 'break-room', merchant: 'shop', mystery: 'mystery', rare: 'rare', secret: 'secret' };
/** The kicker over an event: its kind, or the rival's name for a signature event. */
export const eventKicker = (v: SiteVisitState, e: VisitEvent) => (e.rival ? `${(RIVALS.find(r => r.id === e.rival) ?? rivalOf(v.chapter)).name} \u00b7 signature event` : e.family === 'petty' ? 'Lost Property \u00b7 Petty Cash' : KIND_KICK[e.kind]);
/** Today's event: a card per choice with its odds, its cost and what it does; Auto's choice outlined, taken after a read. */
export function EventChoiceSheet({ v, auto, speed, onChoose }: { v: SiteVisitState; auto: boolean; speed: number; onChoose: (choice: number) => void }) {
  const e = currentEvent(v)!;
  const taken = v.event?.taken ?? [];
  const key = `${v.day}:${e.id}:${taken.join(',')}:${v.cash}`;
  const a = autoEvent(v);
  const wait = readMs(`${e.title} ${e.sub} ${e.choices[a]?.label ?? ''} ${e.choices[a]?.effect ?? ''}`, speed, PACE.choiceMs);
  useAutoTimer(auto, wait, () => onChoose(a), key);
  const bonus = (v.buffs ?? []).find(b => b.k === 'odds' && (b.uses ?? 0) > 0)?.v ?? 0;
  return <Sheet label={`${eventKicker(v, e)}: ${e.title}`} data={SHEET_DATA[e.kind]}>
    <div className="sv-kick" data-rival-kick={e.rival || undefined}><span>{eventKicker(v, e)}</span></div>
    <h2 data-event={e.id}>{e.title}</h2>
    <div className="sv-sheet-sub">{e.sub}</div>
    <div className="sv-cards">{e.choices.map((ch, i) => {
      const ok = eventChoiceOk(v, i);
      const done = e.multi && !ch.walk && taken.includes(i);
      const odds = ch.outcomes.length > 1 && ch.outcomes.some(o => o.good) ? oddsOf(ch, bonus).reduce((t, p, k) => t + (ch.outcomes[k]!.good ? p : 0), 0) : null;
      const price = ch.cost?.cash ? priceOf(ch, v.event?.discount) : 0;
      return <button key={`${key}:${i}`} type="button" className="sv-card-btn" data-option={i} data-walk={ch.walk || undefined} data-auto={auto && a === i ? '' : undefined} disabled={!ok}
        aria-label={`${ch.label}${odds !== null ? ` (${Math.round(odds * 100)}%)` : ''}${price ? `, ${price} petty cash` : ''}${ch.cost?.redTape ? ', 1 Red Tape' : ''}${ch.pact ? ', a pact' : ''}: ${ch.effect}${done ? ' Bought.' : ok ? '' : ' Not possible now.'}`} onClick={() => onChoose(i)}>
        <span className="sv-art"><EventArt id={e.id} walk={!!ch.walk} /></span>
        <span className="sv-tx"><span className="sv-nm">{ch.label}{odds !== null && <span className="sv-rar" data-rarity="rare">{Math.round(odds * 100)}%</span>}
          {price ? <span className="sv-tag">{price} petty cash</span> : null}{ch.cost?.redTape ? <span className="sv-tag">Red Tape 1</span> : null}{ch.pact && <span className="sv-rar" data-rarity="pact">Pact</span>}</span>
          <span className="sv-ef">{ch.effect}</span>{!ok && !done && <span className="sv-fl">{ch.cost?.cash && v.cash < price ? `Needs ${price} petty cash.` : ch.cost?.redTape ? 'Needs a Red Tape token.' : 'Not possible right now.'}</span>}</span>
        {done && <span className="sv-stamp" aria-hidden="true">BOUGHT</span>}
      </button>;
    })}</div>
    <AutoBar running={auto} ms={wait} k={key} />
  </Sheet>;
}

// ---------------------------------------------------------------- the Petty Cash prize games (Tommy's ladder)
/** The prize ladder before the pick: each tier's gold on the expense claim (`pot` is one raid pot of the frontier). */
export function PrizeLadder({ pot }: { pot: number }) {
  const tiers = PRIZE_TIERS.filter(t => t.re > 0).slice().reverse();
  return <ul className="sv-ladder" aria-label="The prizes">
    {tiers.map(t => <li key={t.id} data-tier={t.id}><b>{PRIZE_NAMES[t.id]}</b><span>{abbreviate(Math.round(t.re * pot))} gold</span><small>{Math.round(t.p * 100)}%</small></li>)}
    <li data-tier="blank"><b>{PRIZE_NAMES.blank}</b><span>never twice in a row</span><small>{Math.round(PRIZE_TIERS.find(t => t.re <= 0)!.p * 100)}%</small></li>
  </ul>;
}
const REEL_LABEL: Record<string, string> = { coffee: 'Coffee', stapler: 'Stapler', paperclip: 'Paperclip', briefcase: 'Golden briefcase', jam: 'Jammed' };
const ReelIcon = ({ face }: { face: string }) => {
  const art = { coffee: <path d="M5 8h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 4h-2" />, stapler: <path d="M3 15h18v3H3zM5 15l2-6h12l-1 6M7 9V7h8" />,
    paperclip: <path d="M15 7v9.5a3.5 3.5 0 0 1-7 0V5.5a2.5 2.5 0 0 1 5 0V15a1.5 1.5 0 0 1-3 0V8" />, briefcase: <path d="M3 8h18v11H3zM8 8V5h8v3M3 13h18" />, jam: <path d="M5 5l14 14M19 5L5 19" /> }[face];
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{art}</svg>;
};
/** The reveal's beat: four beats in under 2 s at 1× (450 ms) and under 0.5 s at 4× (112 ms). */
export const prizeBeatMs = (speed: number) => Math.max(60, Math.round(450 / Math.max(1, speed)));
/**
 * The pick (three envelopes or the lever) and, once the engine has drawn, the reveal: the picked envelope flips, then the
 * other two; or three reels stop one by one; a coin pour on a payout. Reduced motion shows the result at once. The
 * outcome is the engine's (`sv-prize:<day>`): the tap only picks which envelope it shows on.
 */
export function PrizeSheet({ v, auto, pot, speed, reduced, onPick, onWalk, onDone }: {
  v: SiteVisitState; auto: boolean; pot: number; speed: number; reduced: boolean;
  onPick: (pick: number) => void; onWalk: () => void; onDone: () => void;
}) {
  const e = currentEvent(v) ?? (v.last?.event ? eventById(v.last.event.id) : undefined);
  const prize = v.stage === 'event' ? undefined : v.last?.prize;
  const game = e?.prize ?? prize?.game ?? 'envelopes';
  const [step, setStep] = useState(0);
  const key = `${v.day}:${prize ? 'reveal' : 'pick'}`;
  // Auto plays it at once and picks at random (from the visit's own stream).
  useAutoTimer(auto && !prize, Math.round(300 / Math.max(1, speed)), () => onPick(autoPrizePick(v)), key);
  const beat = reduced ? 0 : prizeBeatMs(speed);
  useEffect(() => {
    if (!prize) return;
    if (reduced) { setStep(4); if (prize.re > 0) play('coin'); return; }
    setStep(0);
    if (game === 'slots') playPrize('reel_spin');
    const ts = [1, 2, 3, 4].map(k => window.setTimeout(() => {
      setStep(k);
      if (game === 'slots' && k <= 3) playPrize('reel_stop');
      if (game === 'envelopes' && (k === 1 || k === 2)) playPrize('envelope_flip');
      if (k === 4) { if (prize.re > 0) { if (prize.tier === 'large') playPrize('jackpot'); play('coin'); } else playPrize('jam'); }
    }, beat * k));
    return () => ts.forEach(t => window.clearTimeout(t));
  }, [key, beat]); // eslint-disable-line react-hooks/exhaustive-deps
  const won = prize && step >= 4 ? prize : undefined;
  const result = won ? (won.re > 0 ? `${PRIZE_NAMES[won.tier]} prize: ${abbreviate(Math.round(won.re * pot))} gold on the expense claim.` : game === 'slots' ? 'Jammed. Nothing this time, and never twice in a row.' : 'Empty. Nothing this time, and never twice in a row.') : '';
  useAutoTimer(!!won, auto ? readMs(result, speed, 600) : 60_000, onDone, `${key}:done`);
  if (!e) return null;
  return <Sheet label={e.title} data="petty">
    <div className="sv-kick"><span>Lost Property &middot; Petty Cash</span></div>
    <h2 data-event={e.id}>{e.title}</h2>
    <div className="sv-sheet-sub">{prize ? (won ? result : game === 'slots' ? 'The reels spin\u2026' : 'Opening\u2026') : e.sub}</div>
    {!prize && <PrizeLadder pot={pot} />}
    {game === 'envelopes'
      ? <div className="sv-envelopes" role="group" aria-label="Three envelopes">
        {[0, 1, 2].map(i => {
          const shownTier = prize ? (i === prize.pick ? (step >= 1 ? prize.faces[0] : undefined) : step >= 2 ? prize.faces[i < prize.pick ? i + 1 : i] : undefined) : undefined;
          return <button key={i} type="button" className="sv-envelope" data-envelope={i} data-open={shownTier ? '' : undefined} data-tier={shownTier} data-picked={prize && i === prize.pick ? '' : undefined}
            disabled={!!prize} onClick={() => onPick(i)} aria-label={shownTier ? `Envelope ${i + 1}: ${PRIZE_NAMES[shownTier]}` : `Envelope ${i + 1}`}>
            <span className="sv-env-face" aria-hidden="true">{shownTier ? <><b>{PRIZE_NAMES[shownTier]}</b>{shownTier !== 'blank' && <small>{abbreviate(Math.round((PRIZE_TIERS.find(t => t.id === shownTier)?.re ?? 0) * pot))}</small>}</> : <i />}</span>
          </button>;
        })}
      </div>
      : <div className="sv-slots">
        <div className="sv-reels" role="img" aria-label={prize && step >= 3 ? `Reels: ${prize.faces.map(f => REEL_LABEL[f]).join(', ')}` : 'Three reels'}>
          {[0, 1, 2].map(i => <span key={i} className="sv-reel" data-spinning={prize && step <= i ? '' : undefined} data-face={prize && step > i ? prize.faces[i] : undefined}><ReelIcon face={prize && step > i ? prize.faces[i]! : REELS[i]!} /></span>)}
        </div>
        <button type="button" className="sv-btn sv-lever" data-primary data-lever disabled={!!prize} onClick={() => onPick(0)}>{prize ? (won ? 'Paid out' : 'Spinning') : 'Pull the lever'}</button>
      </div>}
    {won && won.re > 0 && !reduced && <div className="sv-coins" aria-hidden="true">{Array.from({ length: won.tier === 'large' ? 14 : won.tier === 'medium' ? 9 : 5 }, (_, i) => <i key={i} style={{ left: `${10 + ((i * 37) % 80)}%`, animationDelay: `${(i % 5) * 40}ms` }} />)}</div>}
    {won && <p className="sv-fine" role="status" data-prize-result={won.tier}>{result}</p>}
    <div className="sv-row">
      {!prize && <button type="button" className="sv-btn" data-walk onClick={onWalk}>{e.choices.find(c => c.walk)?.label ?? 'Walk past'}</button>}
      {won && <button type="button" className="sv-btn" data-primary data-prize-done onClick={onDone}>Back to work</button>}
    </div>
  </Sheet>;
}

// ---------------------------------------------------------------- a Bullseye's door (docs/58 §4.3)
export function DoorSheet({ v, auto, speed, onOpen }: { v: SiteVisitState; auto: boolean; speed: number; onOpen: (how: 'keycard' | 'redTape' | null) => void }) {
  const key = `${v.day}:door`;
  const sub = 'The d20 rolled the day\u2019s own number. Open it with a Keycard or one Red Tape; one of five secret rooms waits inside. The day goes on after.';
  const wait = readMs(sub, speed, PACE.choiceMs);
  // Auto never opens a secret room (docs/58 §6.5): it walks on.
  useAutoTimer(auto, wait, () => onOpen(null), key);
  const cards = v.keycards ?? 0;
  return <Sheet label="Secret room: a door with no sign" data="door">
    <div className="sv-kick sv-kick-secret"><span>Bullseye &middot; secret room</span></div>
    <h2>A door with no sign</h2>
    <div className="sv-sheet-sub">{sub}</div>
    <div className="sv-cards">
      <button type="button" className="sv-card-btn" data-door="keycard" disabled={cards < 1} onClick={() => onOpen('keycard')} aria-label={`Use a Keycard (${cards} held)${cards < 1 ? '. You have none.' : ''}`}>
        <span className="sv-art"><KeycardIcon /></span><span className="sv-tx"><span className="sv-nm">Use a Keycard <span className="sv-tag">{cards} held</span></span><span className="sv-ef">Keycards turn up in Lost Property and on lost interns.</span></span></button>
      <button type="button" className="sv-card-btn" data-door="redTape" disabled={v.redTape < 1} onClick={() => onOpen('redTape')} aria-label={`Spend Red Tape: ${v.redTape} held${v.redTape < 1 ? '. You have none.' : ''}`}>
        <span className="sv-art">{redTapeUrl() ? <img src={redTapeUrl()} alt="" /> : <UiIcon name="card" />}</span><span className="sv-tx"><span className="sv-nm">Spend Red Tape <span className="sv-tag">Red Tape {v.redTape} &rarr; {Math.max(0, v.redTape - 1)}</span></span><span className="sv-ef">A form for everything, even this.</span></span></button>
      <button type="button" className="sv-card-btn" data-door="walk" data-auto={auto ? '' : undefined} onClick={() => onOpen(null)}>
        <span className="sv-tx"><span className="sv-nm">Walk on</span><span className="sv-fl">The door will not be here tomorrow. Doors rarely are.</span></span></button>
    </div>
    <AutoBar running={auto} ms={wait} k={key} />
  </Sheet>;
}

// ---------------------------------------------------------------- the Break Room before the CEO (day 29, automatic)
export function RestSheet({ v, speed, onDone }: { v: SiteVisitState; speed: number; onDone: () => void }) {
  const sub = 'The last stop before the Corner Office. Every safety poster, read twice.';
  useAutoTimer(true, readMs(sub, speed, Math.round(PACE.eventMs / Math.max(1, speed)) + 300), onDone, `${v.day}:rest`);
  return <Sheet label="The Break Room" data="break-room">
    <h2>The Break Room</h2>
    <div className="sv-sheet-sub">{sub}</div>
    <div className="sv-heal-big" data-heal>+{v.last?.heal ?? 0} HP</div>
    <div className="sv-row"><button type="button" className="sv-btn" data-primary onClick={onDone}>Back to work</button></div>
  </Sheet>;
}

// ---------------------------------------------------------------- the CEO's door (Tommy's playtest)
/** Before the CEO: the threat read, one fix, Go in, or File a partial report. Auto always goes in. */
export function CeoDoorSheet({ v, read, auto, speed, onGo, onPartial }: { v: SiteVisitState; read: FightRead; auto: boolean; speed: number; onGo: () => void; onPartial: () => void }) {
  const r = rivalOf(v.chapter);
  const key = `${v.day}:ceodoor`;
  const wait = readMs(`${read.line} ${read.level === 'favoured' ? '' : read.fix}`, speed, PACE.choiceMs);
  useAutoTimer(auto, wait, onGo, key);
  return <Sheet label={`The Corner Office: ${read.line}`} data="ceo-door">
    <div className="sv-kick sv-kick-ceo"><span>Day {v.day} &middot; the Corner Office</span></div>
    <h2>{r.ceo.name}</h2>
    <div className="sv-sheet-sub">{r.ceo.title} of {r.name}. Behind this door: two phases and a boardroom rule ({r.ceo.rule.name}).</div>
    <p className="sv-readbox" data-read={read.level}><b>{read.line}</b>{read.level !== 'favoured' && <> {read.fix}</>}</p>
    <div className="sv-row">
      <button type="button" className="sv-btn" data-partial-report onClick={onPartial}>File a partial report</button>
      <button type="button" className="sv-btn" data-primary data-go-in data-auto={auto ? '' : undefined} onClick={onGo}>Go in</button>
    </div>
    <p className="sv-fine">A partial report keeps everything earned so far. The CEO&rsquo;s own rewards are not paid; a Travel Voucher is spent only on rewards the visit earned.</p>
    <AutoBar running={auto} ms={wait} k={key} />
  </Sheet>;
}

// ---------------------------------------------------------------- the Field Report
export function FieldReportSheet({ r, seed, onFile, filing }: { r: FieldReport; seed: string; onFile: () => void; filing: boolean }) {
  const stamp = uiKitUrl('stamp', r.home ? 'written_off' : 'approved');
  const rival = rivalOf(r.chapter);
  const fresh = starCount(r.newStars ?? 0);
  const rows: { icon: ReactNode; name: string; note?: string; value: string; data: string }[] = [
    { icon: <UiIcon name="gold" />, name: 'Expense claim (gold)', note: r.capped ? `${VISIT.reCap.toFixed(2)} raid pots of your frontier (the claim\u2019s cap; ${r.re.toFixed(2)} earned)` : `${r.re.toFixed(2)} raid pots of your frontier`, value: abbreviate(r.gold), data: 'gold' },
    ...(r.prizes ? [{ icon: <UiIcon name="gold" />, name: 'Petty Cash prizes', note: 'Inside the expense claim above (its cap covers them)', value: `+${r.prizes.toFixed(2)} RE`, data: 'prizes' }] : []),
    ...(r.secrets ? [{ icon: <KeycardIcon />, name: 'Secret rooms found', note: 'Bullseye: the die showed the day', value: `${r.secrets}`, data: 'secrets' }] : []),
    { icon: <UiIcon name="soul" />, name: 'Souls', note: `${r.kills} of the rival\u2019s staff`, value: abbreviate(r.souls), data: 'souls' },
    ...(r.crates ? [{ icon: <UiIcon name="chest" />, name: 'Supply Crate', note: 'Travel Voucher', value: `x${r.crates}`, data: 'crates' }] : []),
    ...(r.referral ? [{ icon: <UiIcon name="card" />, name: 'Exit Interview referral', note: 'A free Tavern hire', value: 'x1', data: 'referral' }] : []),
    ...(r.intel ? [{ icon: <img src={themeArtUrl('seal_horn_ember') ?? ''} alt="" aria-hidden="true" />, name: `Intel on ${nemesisIdentity(seed).name}`, note: r.intelItem ? `Their next visit comes without ${r.intelItem}` : 'Filed: nothing up their sleeve yet', value: 'Filed', data: 'intel' }] : []),
    ...(r.stars ? [{ icon: <span className="sv-stars" aria-hidden="true">{[0, 1, 2].map(i => <i key={i} data-on={(r.stars! >> i) & 1 ? '' : undefined} />)}</span>, name: `Dossier stars: ${rival.short}`,
      note: fresh ? `${fresh} new: ${STAR_INTEL} Intel each, once` : 'Already filed', value: `${starCount(r.stars)}/3`, data: 'stars' }] : []),
    ...(r.intelPoints ? [{ icon: <span className="sv-ic-intel" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 6h7l2 2h9v11H3z" fill="#5FB8E8" stroke="#23304B" strokeWidth="1.6" /><path d="M7 13h10M7 16h6" stroke="#23304B" strokeWidth="1.6" /></svg></span>,
      name: 'Intel for the Intelligence Division', note: 'Never gold. It waits for the Division.', value: `+${r.intelPoints}`, data: 'intel-points' }] : []),
    { icon: <UiIcon name="card" />, name: `Seniority: ${r.agent.name}`, note: r.seniorityUp ? 'Seniority up: +3% to every stat on their next visit' : 'Days on the job count towards the next level', value: `${r.seniority}`, data: 'seniority' },
  ];
  const finding = rival.story.finding;
  return <Sheet label="Field Report" data="report">
    {stamp && <img className="sv-stampbig" src={stamp} alt={r.home ? 'Written off' : 'Approved'} draggable={false} />}
    <h2>Field Report</h2>
    <div className="sv-sheet-sub">{r.agent.name}, {r.day} business days at {rival.name}. {r.home ? `Sent home on day ${r.day}` : r.bosses ? `Beat the CEO and reached day ${r.day}` : `Clocked out after day ${r.day}`}{r.best ? ' (a personal best)' : ''}. Finding: {finding}</div>
    <ul className="sv-list">{rows.map(x => <li key={x.data} data-report={x.data}>{x.icon}<span>{x.name}{x.note && <small>{x.note}</small>}</span><span className="sv-v">{x.value}</span></li>)}</ul>
    {r.story && <p className="sv-story" data-loss-story><b>{r.story.line}</b> {r.story.fix}</p>}
    {r.partial && <p className="sv-fine" data-partial>A partial report, filed at the Corner Office door. The CEO is still in there.</p>}
    {r.opened && <p className="sv-fine" data-chapter-opened>New rival on the map: {rivalOf(r.opened).name}.</p>}
    {r.nemesis && <p className="sv-fine" data-nemesis-line>{nemesisIdentity(seed).name} took day 20 at {rival.short}. They will not do that again until they next visit your dungeon.</p>}
    {r.raceWon !== undefined && <p className="sv-fine">{r.raceWon ? `${nemesisIdentity(seed).name} lost the race.` : `${nemesisIdentity(seed).name} won the race. They will mention it.`}</p>}
    {!r.voucher && (r.crates === 0) && <p className="sv-fine">Reach day 20 with a Travel Voucher for a crate and intel.</p>}
    <div className="sv-row"><button type="button" className="sv-btn" data-primary data-file-report disabled={filing} onClick={onFile}>File the report: back to the map</button></div>
  </Sheet>;
}

// ---------------------------------------------------------------- the menu
export function MenuSheet({ v, reduced, onReduced, onClockOut, onLeave, onClose, preset, onPreset }: { v: SiteVisitState | null; reduced: boolean; onReduced: (on: boolean) => void; onClockOut: () => void; onLeave: () => void; onClose: () => void;
  /** v2 P7: the Auto-pick preset (docs/58 §6.5). */ preset?: AutoPreset; onPreset?: (p: AutoPreset) => void }) {
  const canClock = !!v && (v.stage === 'morning' || v.stage === 'dusk');
  return <Sheet label="Menu" data="menu">
    <h2>Menu</h2>
    {v && <div className="sv-sheet-sub">{v.agent.name} · day {v.day} · HP {v.hp}/{maxHpOf(v)}</div>}
    <div className="sv-menu-row"><span id="sv-rm-label">Reduced motion<small>No tumbling, walking bob, lunges or flying numbers.</small></span>
      <button type="button" className="sv-sw" role="switch" aria-checked={reduced} aria-labelledby="sv-rm-label" onClick={() => onReduced(!reduced)} /></div>
    {onPreset && <PresetPicker value={preset ?? 'balanced'} onChange={onPreset} />}
    {v && <div className="sv-menu-row"><span>Clock out<small>{canClock ? 'File the Field Report now. Everything earned so far is paid.' : 'Available between events (morning or end of day).'}</small></span>
      <button type="button" className="sv-btn" data-clock-out disabled={!canClock} onClick={onClockOut}>Clock out</button></div>}
    <div className="sv-menu-row"><span>Back to HQ<small>{v ? 'The visit waits on this day. Nothing is lost.' : 'Close Competitor Analysis.'}</small></span>
      <button type="button" className="sv-btn" data-leave onClick={onLeave}>Back to HQ</button></div>
    <p className="sv-fine">Keys: Space next day, 1 to 3 pick a card, A Auto.</p>
    <div className="sv-row"><button type="button" className="sv-btn" data-primary onClick={onClose}>Close</button></div>
  </Sheet>;
}
