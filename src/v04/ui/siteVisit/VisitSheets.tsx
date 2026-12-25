// v1 Competitor Analysis (docs/54 §4.3, §5, §6.2): the bottom sheets of a Site Visit: the applicants, the 1-of-3 pick
// (Auto takes the highlighted card after 2.2 s unless you tap one first), Lost Property and the Break Room, Procurement,
// the mysteries (odds shown before you commit), the menu and the Field Report. Choices made by Auto wait a visible beat
// that never speeds up, so a person can always overrule it.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import {
  VISIT, VOUCHERS, autoHighlight, autoMystery, autoPick, autoShop, maxHpOf, mysteryOptionOk, nextSeniorityAt, nextVoucherIn, shopPrice,
  type Applicant, type FieldReport, type PickSource, type ShopItem, type SiteVisitDept, type SiteVisitState,
} from '../../engine/siteVisit';
import { PACE, visitCard } from '../../engine/siteVisitData';
import { DEPT_NAME, MYSTERY_TEXT, SOLO_KIT, cardEffect, cardFlavor, cardName } from '../../engine/siteVisitText';
import { STAR_INTEL, rivalOf, starCount } from '../../engine/siteVisitRivals';
import { classText } from '../../engine/content';
import { abbreviate } from '../../engine/format';
import { nemesisIdentity } from '../../engine/nemesis';
import { UiIcon, uiKitUrl } from '../art';
import { themeArtUrl } from '../art05';
import { play } from '../sound';
import { AgentSprite, CardArt } from './visitArt';

const HOUR = 3_600_000;
export const waitLabel = (ms: number) => (ms >= 2 * HOUR ? `${Math.round(ms / HOUR)} h` : ms >= 60_000 ? `${Math.max(1, Math.round(ms / 60_000))} min` : 'a moment');

/** Runs `fn` after `ms` while `active` (restarted by `key`); the gold bar under a sheet shows it counting. */
function useAutoTimer(active: boolean, ms: number, fn: () => void, key: string) {
  const ref = useRef(fn); ref.current = fn;
  useEffect(() => {
    if (!active) return;
    const t = window.setTimeout(() => ref.current(), ms);
    return () => window.clearTimeout(t);
  }, [active, ms, key]);
}
function AutoBar({ running, ms, k }: { running: boolean; ms: number; k: string }) {
  return <div key={k} className="sv-autobar" data-running={running || undefined} style={{ ['--sv-auto' as string]: `${ms}ms` }} aria-hidden="true"><i /></div>;
}
export function Sheet({ label, children, data }: { label: string; children: ReactNode; data?: string }) {
  return <section className="sv-sheet" role="dialog" aria-label={label} data-sheet={data}>{children}</section>;
}

// ---------------------------------------------------------------- the applicants (the department page)
export function ApplicantsSheet({ company, dept, chapter, list, now, onStart, onClose, block }: {
  company: CompanyState; dept: SiteVisitDept | null; chapter: number; list: Applicant[]; now: number; onStart: (index: number, chapter: number) => void; onClose: () => void; block: string | null;
}) {
  const [pick, setPick] = useState(0);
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
};
function levelTag(v: SiteVisitState, id: string): { text: string; evolves?: boolean } {
  const card = visitCard(id), n = v.owned[id] ?? 0;
  if (card?.active) return n ? { text: `Lv ${n} \u2192 ${n + 1}${n + 1 === 5 ? ' EVOLVES' : ''}`, evolves: n + 1 === 5 } : { text: 'NEW' };
  return n ? { text: `\u00d7${n + 1}` } : { text: 'NEW' };
}
export function PickSheet({ v, auto, onPick, onReroll }: { v: SiteVisitState; auto: boolean; onPick: (i: number, auto: boolean) => void; onReroll: () => void }) {
  const hand = v.offer ?? [];
  const key = `${v.day}:${v.offerN}:${v.picks.length}:${hand.join(',')}`;
  const [chosen, setChosen] = useState<{ i: number; auto: boolean } | null>(null);
  useEffect(() => setChosen(null), [key]);
  const choose = (i: number, byAuto: boolean) => { if (chosen) return; setChosen({ i, auto: byAuto }); play(byAuto ? 'card_flip' : 'stamp'); };
  useAutoTimer(!!chosen, PACE.stampMs, () => { if (chosen) onPick(chosen.i, chosen.auto); }, `${key}:${chosen?.i}`);
  const a = autoPick(v);
  useAutoTimer(auto && !chosen, PACE.pickMs, () => { if (a === 'reroll') onReroll(); else choose(a, true); }, key);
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
      return <button key={`${key}:${id}`} type="button" className="sv-card-btn" data-card={id} data-auto={auto && !chosen && i === hi ? '' : undefined} data-chosen={chosen?.i === i ? '' : undefined}
        aria-label={`${cardName(id)}, ${card.rarity}${card.dept ? `, ${DEPT_NAME[card.dept]}` : ''}, ${lv.text}: ${cardEffect(id)}`} onClick={() => choose(i, false)}>
        <span className="sv-art"><CardArt id={id} /></span>
        <span className="sv-tx">
          <span className="sv-nm">{cardName(id)} <span className="sv-rar" data-rarity={card.rarity}>{card.rarity.charAt(0).toUpperCase() + card.rarity.slice(1)}</span>
            {card.dept && <span className="sv-tag">{DEPT_NAME[card.dept]}</span>}{card.cls && <span className="sv-tag">{classText(card.cls).name} only</span>}
            <span className="sv-tag" data-evolves={lv.evolves || undefined}>{lv.text}</span></span>
          <span className="sv-ef">{cardEffect(id)}</span>
          <span className="sv-fl">{cardFlavor(id)}</span>
        </span>
        {chosen?.i === i && <span className="sv-stamp" aria-hidden="true">{chosen.auto ? 'AUTO' : 'FILED'}</span>}
      </button>;
    })}</div>
    <div className="sv-row"><button type="button" className="sv-btn" data-reroll disabled={v.rerolls < 1 || !!chosen} onClick={onReroll}>Revise and resubmit ({v.rerolls} left)</button></div>
    <AutoBar running={auto && !chosen} ms={PACE.pickMs} k={key} />
  </Sheet>;
}

// ---------------------------------------------------------------- Procurement
export function ShopSheet({ v, auto, onBuy }: { v: SiteVisitState; auto: boolean; onBuy: (item: ShopItem | null) => void }) {
  const bought = v.shop?.bought ?? [];
  const key = `${v.day}:${bought.join(',')}:${v.cash}`;
  useAutoTimer(auto, PACE.choiceMs, () => onBuy(autoShop(v)), key);
  const items: { id: ShopItem; name: string; art: ReactNode; ef: string }[] = [
    { id: 'espresso', name: 'Espresso', art: <UiIcon name="speed" />, ef: `Heal ${VISIT.espresso.healPct}% of max HP.` },
    { id: 'course', name: 'Training course', art: <UiIcon name="card" />, ef: 'One skill pick.' },
  ];
  return <Sheet label="Procurement" data="shop">
    <h2>Procurement</h2>
    <div className="sv-sheet-sub">Petty cash: {v.cash}. Prices include a processing fee.</div>
    <div className="sv-cards">
      {items.map(it => <button key={it.id} type="button" className="sv-card-btn" data-shop={it.id} disabled={bought.includes(it.id) || v.cash < shopPrice(it.id)} onClick={() => onBuy(it.id)}
        aria-label={`${it.name}, ${shopPrice(it.id)} petty cash: ${it.ef}${bought.includes(it.id) ? ' Bought.' : ''}`}>
        <span className="sv-art">{it.art}</span>
        <span className="sv-tx"><span className="sv-nm">{it.name} <span className="sv-tag">{shopPrice(it.id)} petty cash</span></span><span className="sv-ef">{it.ef}</span></span>
        {bought.includes(it.id) && <span className="sv-stamp" aria-hidden="true">BOUGHT</span>}
      </button>)}
      <button type="button" className="sv-card-btn" data-shop="leave" onClick={() => onBuy(null)}><span className="sv-tx"><span className="sv-nm">{bought.length ? 'Done shopping' : 'Walk past'}</span><span className="sv-fl">Budget is a state of mind.</span></span></button>
    </div>
    <AutoBar running={auto} ms={PACE.choiceMs} k={key} />
  </Sheet>;
}

// ---------------------------------------------------------------- mysteries
export function MysterySheet({ v, auto, seed, onChoose }: { v: SiteVisitState; auto: boolean; seed: string; onChoose: (option: number) => void }) {
  const id = v.mystery!;
  const text = MYSTERY_TEXT[id];
  const key = `${v.day}:${id}`;
  useAutoTimer(auto, PACE.choiceMs, () => onChoose(autoMystery(v)), key);
  const sub = id === 'rivals' ? `${nemesisIdentity(seed).name} are auditing the same dungeon.` : text.sub;
  return <Sheet label={`Mystery: ${text.title}`} data="mystery">
    <h2>Mystery: {text.title}</h2>
    <div className="sv-sheet-sub">{sub}</div>
    <div className="sv-cards">{text.options.map((o, i) => {
      const ok = mysteryOptionOk(v, id, i);
      return <button key={o.label} type="button" className="sv-card-btn" data-option={i} disabled={!ok} data-auto={auto && autoMystery(v) === i ? '' : undefined}
        aria-label={`${o.label}${o.odds ? ` (${o.odds})` : ''}: ${o.effect}${ok ? '' : ' Not possible now.'}`} onClick={() => onChoose(i)}>
        {i === 0 && <span className="sv-art"><span className="sv-qmark" aria-hidden="true">?</span></span>}
        <span className="sv-tx"><span className="sv-nm">{o.label}{o.odds && <span className="sv-rar" data-rarity="rare">{o.odds}</span>}{id === 'non_compete' && i === 0 && <span className="sv-rar" data-rarity="pact">Pact</span>}</span>
          <span className="sv-ef">{o.effect}</span>{!ok && <span className="sv-fl">No free active slot.</span>}</span>
      </button>;
    })}</div>
    <AutoBar running={auto} ms={PACE.choiceMs} k={key} />
  </Sheet>;
}

// ---------------------------------------------------------------- Lost Property and the Break Room (during the day)
export function EventSheet({ v, auto, speed, reduced, onDone }: { v: SiteVisitState; auto: boolean; speed: number; reduced: boolean; onDone: () => void }) {
  const log = v.last!;
  const [open, setOpen] = useState(false);
  const [shake, setShake] = useState(false);
  const treasure = log.kind === 'treasure';
  const openIt = () => { if (open || shake) return; play('chest_open'); if (reduced) setOpen(true); else setShake(true); };
  useAutoTimer(shake, 520, () => { setShake(false); setOpen(true); }, 'shake');
  useAutoTimer(treasure && !open && !shake && auto, Math.round(PACE.choiceMs * 0.6), openIt, `${v.day}:chest`);
  useAutoTimer(!treasure || open, Math.round(PACE.eventMs / Math.max(1, speed)) + (treasure ? 600 : 300), onDone, `${v.day}:${open}`);
  if (!treasure) return <Sheet label="The Break Room" data="break-room">
    <h2>The Break Room</h2>
    <div className="sv-sheet-sub">{log.kind === 'rest' ? 'The last stop before the Corner Office. Every safety poster, read twice.' : 'Someone\u2019s birthday cake. A slice for morale.'}</div>
    <div className="sv-heal-big" data-heal>+{log.heal ?? 0} HP</div>
    <div className="sv-row"><button type="button" className="sv-btn" data-primary onClick={onDone}>Back to work</button></div>
  </Sheet>;
  const closed = uiKitUrl('chest', 'rare_closed'), opened = uiKitUrl('chest', 'rare_open');
  const inside = log.treasure === 'pick' ? 'Inside: a training voucher. One skill for the build.' : log.treasure === 'heal' ? `Inside: a first-aid kit. HP +${log.heal ?? 0}.` : `Inside: ${log.cash ?? 0} petty cash.`;
  return <Sheet label="Lost Property" data="treasure">
    <h2>Lost Property</h2>
    <div className="sv-sheet-sub">{open ? inside : 'Unclaimed since the last reorg. Finders keepers.'}</div>
    {(open ? opened : closed) && <img className="sv-chest" data-shake={shake || undefined} src={(open ? opened : closed)!} alt={open ? 'An open chest' : 'A closed chest'} draggable={false} />}
    <div className="sv-row"><button type="button" className="sv-btn" data-primary data-open-chest disabled={open || shake} onClick={openIt}>{open ? 'Opened' : 'Open it'}</button></div>
    <AutoBar running={auto && !open && !shake} ms={Math.round(PACE.choiceMs * 0.6)} k={`${v.day}:chest`} />
  </Sheet>;
}

// ---------------------------------------------------------------- the Field Report
export function FieldReportSheet({ r, seed, onFile, filing }: { r: FieldReport; seed: string; onFile: () => void; filing: boolean }) {
  const stamp = uiKitUrl('stamp', r.home ? 'written_off' : 'approved');
  const rival = rivalOf(r.chapter);
  const fresh = starCount(r.newStars ?? 0);
  const rows: { icon: ReactNode; name: string; note?: string; value: string; data: string }[] = [
    { icon: <UiIcon name="gold" />, name: 'Expense claim (gold)', note: r.capped ? `${VISIT.reCap.toFixed(2)} raid pots of your frontier (the claim\u2019s cap; ${r.re.toFixed(2)} earned)` : `${r.re.toFixed(2)} raid pots of your frontier`, value: abbreviate(r.gold), data: 'gold' },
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
    {r.opened && <p className="sv-fine" data-chapter-opened>New rival on the map: {rivalOf(r.opened).name}.</p>}
    {r.nemesis && <p className="sv-fine" data-nemesis-line>{nemesisIdentity(seed).name} took day 20 at {rival.short}. They will not do that again until they next visit your dungeon.</p>}
    {r.raceWon !== undefined && <p className="sv-fine">{r.raceWon ? `${nemesisIdentity(seed).name} lost the race.` : `${nemesisIdentity(seed).name} won the race. They will mention it.`}</p>}
    {!r.voucher && (r.crates === 0) && <p className="sv-fine">Reach day 20 with a Travel Voucher for a crate and intel.</p>}
    <div className="sv-row"><button type="button" className="sv-btn" data-primary data-file-report disabled={filing} onClick={onFile}>File the report: back to the map</button></div>
  </Sheet>;
}

// ---------------------------------------------------------------- the menu
export function MenuSheet({ v, reduced, onReduced, onClockOut, onLeave, onClose }: { v: SiteVisitState | null; reduced: boolean; onReduced: (on: boolean) => void; onClockOut: () => void; onLeave: () => void; onClose: () => void }) {
  const canClock = !!v && (v.stage === 'morning' || v.stage === 'dusk');
  return <Sheet label="Menu" data="menu">
    <h2>Menu</h2>
    {v && <div className="sv-sheet-sub">{v.agent.name} · day {v.day} · HP {v.hp}/{maxHpOf(v)}</div>}
    <div className="sv-menu-row"><span id="sv-rm-label">Reduced motion<small>No tumbling, walking bob, lunges or flying numbers.</small></span>
      <button type="button" className="sv-sw" role="switch" aria-checked={reduced} aria-labelledby="sv-rm-label" onClick={() => onReduced(!reduced)} /></div>
    {v && <div className="sv-menu-row"><span>Clock out<small>{canClock ? 'File the Field Report now. Everything earned so far is paid.' : 'Available between events (morning or end of day).'}</small></span>
      <button type="button" className="sv-btn" data-clock-out disabled={!canClock} onClick={onClockOut}>Clock out</button></div>}
    <div className="sv-menu-row"><span>Back to HQ<small>{v ? 'The visit waits on this day. Nothing is lost.' : 'Close Competitor Analysis.'}</small></span>
      <button type="button" className="sv-btn" data-leave onClick={onLeave}>Back to HQ</button></div>
    <p className="sv-fine">Keys: Space next day, 1 to 3 pick a card, A Auto.</p>
    <div className="sv-row"><button type="button" className="sv-btn" data-primary onClick={onClose}>Close</button></div>
  </Sheet>;
}
