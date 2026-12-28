// Competitor Analysis v2, phase P10 (docs/58 §13.5, §13.6, Priya rule 5): the Field Report v2. In order: the APPROVED
// or WRITTEN OFF stamp; the finding; the timeline (a chip a day, an elite in tomato, a secret room in sky); the best
// moment; the rewards, counting up (still under reduced motion); the stop cue; Share card · Back to the map · Spend
// Intel. It is a hard stop: nothing here starts another visit. Copy is draft for the narrative owner.
import { ladderLevelOpen } from '../../engine/ladderGate';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import { VISIT, foeLabel, nextVoucherIn, reportMilestone, reportRival, type FieldReport } from '../../engine/siteVisit';
import { TIMELINE_KEY } from '../../engine/siteVisitCore';
import { VISIT_CARDS, visitCard, type DayKind } from '../../engine/siteVisitData';
import { KIND_NAME, cardName } from '../../engine/siteVisitText';
import { STAR_INTEL, reportHeadline, reportStopLine, rivalOf, starCount } from '../../engine/siteVisitRivals';
import { intelHeld } from '../../engine/siteVisitMeta';
import { nemesisIdentity } from '../../engine/nemesis';
import { abbreviate } from '../../engine/format';
import { UiIcon, uiKitUrl } from '../art';
import { characterStripUrl, heroVariantUrl, themeArtUrl } from '../art05';
import { CardArt, DAY_W, IntelArt, KeycardIcon, ROOM_W, RivalLogo, cardIconUrl, logoUrl, reportKitUrl, roomUrl } from './visitArt';
import { Sheet, waitLabel } from './VisitSheets';
import { renderVisitCard, shareVisitCard, type VisitCardInput } from './visitShareCard';

const KIND_OF: Record<string, DayKind> = Object.fromEntries(Object.entries(TIMELINE_KEY).map(([k, v]) => [v, k as DayKind]));
/** The name of what landed the best moment: the Merger or card behind a skill, else the agent. */
export function momentLine(r: Pick<FieldReport, 'moment' | 'build' | 'agent'>): string | null {
  const m = r.moment;
  if (!m) return null;
  const merger = (r.build ?? []).map(id => visitCard(id)).find(k => k?.merger?.active === m.by);
  const card = merger ?? VISIT_CARDS.find(k => k.active === m.by);
  const who = card ? cardName(card.id) : r.agent.name;
  return `${who} hit ${foeLabel(m.foe)} for ${abbreviate(m.n)}`;
}

/** A number that counts up from 0 once (a stagger per row); still under reduced motion. */
export function CountUp({ value, delay = 0, reduced, format = abbreviate }: { value: number; delay?: number; reduced: boolean; format?: (n: number) => string }) {
  const [shown, setShown] = useState(reduced ? value : 0);
  useEffect(() => {
    if (reduced || typeof requestAnimationFrame === 'undefined') { setShown(value); return; }
    let raf = 0; const t0 = performance.now() + delay;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 700));
      setShown(Math.round(value * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, delay, reduced]);
  return <span data-count={value} data-done={shown === value || undefined}>{format(shown)}</span>;
}

/** The day-by-day timeline: one chip a day, coloured by kind; a secret room in sky; a loss marked. */
export function Timeline({ r }: { r: Pick<FieldReport, 'timeline' | 'secretDays' | 'home' | 'day'> }) {
  const t = r.timeline ?? '';
  const secret = new Set(r.secretDays ?? []);
  const kinds = [...t].map(ch => KIND_OF[ch] ?? 'enemy');
  const count = (k: DayKind[]) => kinds.filter(x => k.includes(x)).length;
  const label = `Timeline, ${kinds.length} days: ${count(['enemy'])} department fights, ${count(['elite', 'ambush'])} elites, ${count(['boss'])} CEO, ${count(['mystery'])} Mysteries, ${count(['treasure'])} Lost Property, ${count(['shrine', 'rest'])} Break Rooms, ${count(['merchant'])} Procurement${secret.size ? `; secret rooms on day ${[...secret].join(', ')}` : ''}${r.home ? `; sent home on day ${r.day}` : ''}.`;
  return <div className="sv-timeline" role="img" aria-label={label} data-timeline={kinds.length}>
    {kinds.map((k, i) => <i key={i} data-k={k} data-secret={secret.has(i + 1) || undefined} data-lost={(r.home && i === kinds.length - 1) || undefined} title={`Day ${i + 1}: ${KIND_NAME[k]}${secret.has(i + 1) ? ', a secret room' : ''}`} />)}
  </div>;
}

/** Build the share card's input and art from a report. */
export function shareInput(r: FieldReport, company = ''): { input: VisitCardInput; art: { frame?: string; room?: string; agent?: string; logo?: string; stamp?: string; cards: (string | undefined)[]; agentWhole?: boolean } } {
  const rival = reportRival(r); // C2: a ladder trip's firm
  const build = r.build ?? [];
  return {
    input: { company, agent: r.agent.name, rival: rival.name, rivalShort: rival.short, chapter: r.chapter, day: r.day, level: r.level, elites: r.elites, ceo: r.bosses > 0, home: r.home, cards: build, moment: momentLine(r) ?? undefined, ...(r.industry !== undefined ? { industry: r.industry } : {}) },
    art: { frame: reportKitUrl(), room: roomUrl(Math.max(0, Math.floor(((r.day - 1) * DAY_W) / ROOM_W)), r.chapter, reportRival(r)).url, agent: characterStripUrl(r.agent.look) ?? heroVariantUrl(r.agent.look), agentWhole: !characterStripUrl(r.agent.look), logo: logoUrl(rival.id),
      stamp: uiKitUrl('stamp', r.home ? 'written_off' : 'approved'), cards: build.slice(0, 6).map(cardIconUrl) },
  };
}
/** The Share card button: renders the PNG on tap (never before), then shares or downloads it. */
export function ShareCardButton({ r, label = 'Share card', primary = false }: { r: FieldReport; label?: string; primary?: boolean }) {
  const [state, setState] = useState<'idle' | 'busy' | 'shared' | 'downloaded' | 'failed'>('idle');
  const live = useRef(true);
  useEffect(() => () => { live.current = false; }, []);
  const go = async () => {
    setState('busy');
    const { input, art } = shareInput(r);
    const png = await renderVisitCard(input, art).catch(() => null);
    if (!live.current) return;
    if (!png) { setState('failed'); return; }
    const done = await shareVisitCard(new File([png], `site-visit-day-${r.day}.png`, { type: 'image/png' }));
    if (live.current) setState(done);
  };
  return <button type="button" className="sv-btn" data-primary={primary || undefined} data-share-card={state} disabled={state === 'busy'} onClick={() => void go()}>
    {state === 'busy' ? 'Drawing the card\u2026' : state === 'shared' ? 'Shared' : state === 'downloaded' ? 'Saved the card' : state === 'failed' ? 'Could not draw it' : label}</button>;
}

export function FieldReportV2({ r, company, reduced, onFile }: { r: FieldReport; company: CompanyState; reduced: boolean; onFile: (then: 'map' | 'intel' | 'again') => void }) {
  const [filing, setFiling] = useState(false);
  const stamp = uiKitUrl('stamp', r.home ? 'written_off' : 'approved');
  const rival = reportRival(r); // C2: a ladder trip's firm
  const fresh = starCount(r.newStars ?? 0);
  const nem = nemesisIdentity(company.seed).name;
  const dept = company.siteVisits;
  const moment = momentLine(r);
  const plate = reportKitUrl();
  // The rotating copy: a headline under the fixed title and a line under the fixed stop cue, by a hash of the visit's seed.
  const seed = company.siteVisit?.seed ?? `${company.seed}:${r.chapter}:${r.day}`;
  const headline = reportHeadline(seed), stopLine = reportStopLine(seed);
  const wait = nextVoucherIn(company, Date.now());
  const offerShare = r.best && r.day > (dept?.hall?.offered ?? 0);
  const intel = r.intelPoints ?? 0;
  const f = r.intelFrom;
  const intelNote = f ? [f.days && `${f.days} days`, f.elites && `elites ${f.elites}`, f.ceos && `CEO ${f.ceos}`, f.milestones && `stamps ${f.milestones}`, f.stars && `stars ${f.stars}`, f.events && `events ${f.events}`, f.capped && `past the cap ${f.capped}`].filter(Boolean).join(' \u00b7 ') + (f.bonusPct ? `, +${f.bonusPct}%` : '') : '';
  let i = 0;
  const rows = useMemo(() => {
    const out: { icon: ReactNode; name: string; note?: string; value: number; prefix?: string; suffix?: string; format?: (n: number) => string; data: string }[] = [
      { icon: <UiIcon name="gold" />, name: 'Expense claim (gold)', note: r.capped ? `Accounts capped the claim at ${VISIT.reCap.toFixed(2)} raid pots (${r.re.toFixed(2)} earned); the rest is filed as Intel` : `${r.re.toFixed(2)} raid pots of your frontier`, value: r.gold, data: 'gold' },
      { icon: <IntelArt size={30} />, name: 'Intel for the Intelligence Division', note: `Never gold. ${intelNote}`, value: intel, prefix: '+', data: 'intel-points' },
      { icon: <UiIcon name="soul" />, name: 'Souls', note: `${r.kills} of the rival\u2019s staff`, value: r.souls, data: 'souls' },
    ];
    if (r.prizes) out.push({ icon: <UiIcon name="gold" />, name: 'Petty Cash prizes', note: 'Inside the expense claim (its cap covers them)', value: Math.round(r.prizes * 100), format: n => `+${(n / 100).toFixed(2)} RE`, data: 'prizes' });
    if (r.secrets) out.push({ icon: <KeycardIcon />, name: 'Secret rooms found', note: 'Bullseye: the die showed the day', value: r.secrets, data: 'secrets' });
    if (r.crates) out.push({ icon: <UiIcon name="chest" />, name: 'Supply Crate', note: 'Travel Voucher', value: r.crates, prefix: 'x', data: 'crates' });
    if (r.stamps) out.push({ icon: <UiIcon name="card" />, name: 'Overtime stamps', note: 'One every 10 days past 30', value: r.stamps, data: 'stamps' });
    if (r.items?.length) out.push({ icon: <UiIcon name="chest" />, name: 'Field Kit filed', note: r.upgraded ? `${r.upgraded} came a grade better (Preferred Supplier)` : 'Into the inventory', value: r.items.length, prefix: 'x', data: 'items' });
    return out;
  }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  const file = (then: 'map' | 'intel' | 'again') => { if (filing) return; setFiling(true); onFile(then); };
  // the rival ladder (S5): file, then send the same agent on the next level (a cleared trip moves on; a miss runs it again)
  const next = r.ladder ? (r.ladder.completed ? Math.min(1000, r.ladder.level + 1) : r.ladder.level) : null;
  // building levels (docs/92): a level in a classification the Tavern has not opened is not offered
  const again = next !== null && ladderLevelOpen(company, next) ? next : null;
  return <Sheet label="Field Report" data="report">
    <div className="sv-report-head" style={plate ? { backgroundImage: `url("${plate}")` } : undefined}>
      <span className="sv-report-logo"><RivalLogo rival={rival} size={56} /></span>
      {stamp && <img className={`sv-stampbig ${reduced ? '' : 'sv-slam'}`} src={stamp} alt={r.home ? 'Written off' : 'Approved'} draggable={false} />}
    </div>
    <h2>Field Report</h2>
    {headline && <div className="sv-kick sv-kick-teal" data-report-headline><span>{headline}</span></div>}
    <div className="sv-sheet-sub">{r.agent.name}, {r.day} business days at {rival.name}. {r.home ? `Sent home on day ${r.day}` : r.bosses ? `Beat the CEO and reached day ${r.day}` : `Clocked out after day ${r.day}`}{r.best ? ' (a personal best)' : ''}. Finding: {rival.story.finding}</div>
    {r.industry !== undefined && <p className="sv-fine" data-industry-line>Industry Report, week {r.industry}: the same agent, rival and days for everyone.</p>}
    <h3 className="sv-h3">Timeline</h3>
    <Timeline r={r} />
    {moment && <p className="sv-moment" data-best-moment><b>Best moment, day {r.moment!.d}.</b> {moment}.</p>}
    <ul className="sv-list" data-rewards>{rows.map(x => <li key={x.data} data-report={x.data}>{x.icon}<span>{x.name}{x.note && <small>{x.note}</small>}</span><span className="sv-v">{x.prefix ?? ''}<CountUp value={x.value} delay={120 * i++} reduced={reduced} format={x.format} />{x.suffix ?? ''}</span></li>)}
      {r.intel && <li data-report="intel"><img src={themeArtUrl('seal_horn_ember') ?? ''} alt="" aria-hidden="true" /><span>Intel on {nem}<small>{r.spied ? 'Industrial Espionage filed it without a voucher. ' : ''}{r.intelItem ? `Their next visit comes without ${r.intelItem}` : 'Filed: nothing up their sleeve yet'}</small></span><span className="sv-v">Filed</span></li>}
      {r.stars ? <li data-report="stars"><span className="sv-stars" aria-hidden="true">{[0, 1, 2].map(k => <i key={k} data-on={(r.stars! >> k) & 1 ? '' : undefined} />)}</span><span>Dossier stars: {rival.short}<small>{fresh ? `${fresh} new: ${STAR_INTEL} Intel each, once` : 'Already filed'}</small></span><span className="sv-v">{starCount(r.stars)}/3</span></li> : null}
      {r.referral && <li data-report="referral"><UiIcon name="card" /><span>Exit Interview referral<small>A free monster hire</small></span><span className="sv-v">x1</span></li>}
      <li data-report="seniority"><UiIcon name="card" /><span>Seniority: {r.agent.name}<small>{r.seniorityUp ? 'Seniority up: +3% to every stat on their next visit' : 'Days on the job count towards the next level'}</small></span><span className="sv-v">{r.seniority}</span></li>
    </ul>
    {r.build?.length ? <div className="sv-report-build" role="img" aria-label={`The build: ${r.build.map(id => cardName(id)).join(', ')}`}>{r.build.slice(0, 8).map(id => <span key={id} className="sv-sk" aria-hidden="true" data-merged={visitCard(id)?.merger ? '' : undefined}><CardArt id={id} /></span>)}</div> : null}
    {r.story && <p className="sv-story" data-loss-story><b>{r.story.line}</b> {r.story.fix}</p>}
    {r.partial && <p className="sv-fine" data-partial>A partial report, filed at the Corner Office door. The CEO is still in there.</p>}
    {reportMilestone(r) && <p className="sv-fine" data-ladder-milestone>{reportMilestone(r)}</p>}
    {r.opened && <p className="sv-fine" data-chapter-opened>New rival on the map: {rivalOf(r.opened).name}.</p>}
    {r.nemesis && <p className="sv-fine" data-nemesis-line>{nem} took day 20 at {rival.short}. They will not do that again until they next visit your dungeon.</p>}
    {r.raceWon !== undefined && <p className="sv-fine">{r.raceWon ? `${nem} lost the race.` : `${nem} won the race. They will mention it.`}</p>}
    {!r.voucher && !r.spied && r.crates === 0 && <p className="sv-fine">Reach day 20 with a Travel Voucher for a crate and intel.</p>}
    {offerShare && <p className="sv-newbest" data-new-best>A new personal best at {rival.short}: day {r.day}. Share the card if you like; it carries nothing but the visit.</p>}
    <p className="sv-stopline sv-stopline-paper" data-stop-cue>Good place to stop{wait !== null ? `: the next Travel Voucher arrives in ${waitLabel(wait)}` : ': your Travel Vouchers are waiting'}. Nothing here expires.</p>
    {stopLine && <p className="sv-fine" data-stop-copy>{stopLine}</p>}
    <div className="sv-row sv-row-3">
      <ShareCardButton r={r} primary={false} />
      <button type="button" className="sv-btn" data-file-report disabled={filing} onClick={() => file('map')}>Back to the map</button>
      <button type="button" className="sv-btn" data-primary={again === null || undefined} data-spend-intel disabled={filing} onClick={() => file('intel')}>Spend Intel<small className="sv-btn-sub">{intelHeld(dept) + intel} held</small></button>
    </div>
    {again !== null && <button type="button" className="sv-btn" data-primary data-run-again disabled={filing} onClick={() => file('again')}>Run it again<small className="sv-btn-sub">Level {again} · {r.agent.name}</small></button>}
  </Sheet>;
}
