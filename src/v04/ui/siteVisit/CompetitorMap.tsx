// Competitor Analysis v2, phase P5 (docs/58 §3.5, §13.1): the Competitor Map, the mode's landing page, and a rival's
// dossier. Eight paper pins on the game's own company map, each with the chapter, the rival, the CEO's stand-in, three
// dossier stars, a lock or the CLEARED stamp, and a pulsing outline on the current pin; a strip under the map shows the
// campaign's progress. Tapping a pin opens the dossier, whose one primary action is Choose an agent. Copy is draft.
import { featureOn } from '../../engine/features';
import { useBack } from '../nav';
import type { CSSProperties } from 'react';
import type { SiteVisitDept } from '../../engine/siteVisit';
import { VISIT } from '../../engine/siteVisitData';
import { BIOME_NAME, CHAPTERS, RIVALS, rivalOf, starCount, type Rival } from '../../engine/siteVisitRivals';
import { abbreviate } from '../../engine/format';
import { uiKitUrl } from '../art';
import { v05File } from '../artFiles';
import { STAND_INS } from './standIns';
import { IntelArt, Portrait, RivalLogo, ceoBustUrl, pinUrl } from './visitArt';
import { TERMS, TERM_IDS, TERM_INTEL_PCT, hasNode, termsOpen, type TermId } from '../../engine/siteVisitMeta';
import { Sheet } from './VisitSheets';
import { eventById } from '../../engine/siteVisitEvents';

/** What the map knows about a rival from the department's records. */
export interface PinState { open: boolean; cleared: boolean; current: boolean; stars: number; best: number }
export function pinState(dept: SiteVisitDept | null, chapter: number): PinState {
  const open = chapter <= (dept?.chapters ?? 1);
  const mask = dept?.stars?.[String(chapter)] ?? 0;
  // A v1 save opened the next chapter by beating this one's Lord: that counts as cleared.
  const cleared = (mask & 1) === 1 || chapter < (dept?.chapters ?? 1);
  const current = open && chapter === Math.min(CHAPTERS, dept?.chapters ?? 1) && !cleared;
  return { open, cleared, current, stars: starCount(mask | (cleared ? 1 : 0)), best: dept?.best[String(chapter)] ?? 0 };
}
/** The campaign strip: rivals beaten and stars filed. */
export function campaignProgress(dept: SiteVisitDept | null): { beaten: number; stars: number } {
  let beaten = 0, stars = 0;
  for (const r of RIVALS) { const p = pinState(dept, r.chapter); if (p.cleared) beaten += 1; stars += p.stars; }
  return { beaten, stars };
}

export const IntelIcon = () => <IntelArt size={24} />;
const Stars = ({ n, label }: { n: number; label?: string }) => <span className="sv-stars" role="img" aria-label={label ?? `${n} of 3 stars`}>{[0, 1, 2].map(i => <i key={i} data-on={i < n || undefined} />)}</span>;
/** v2 P11: CA-1's rival logos (AV-7a), the accent dot where a logo is missing. */
const LogoDot = ({ r }: { r: Rival }) => <RivalLogo rival={r} size={30} />;
/** v2 P11: a CEO's bust where its CA batch has landed (CA-1: Undertow), else the roster stand-in. */
const CeoFace = ({ r }: { r: Rival }) => { const bust = ceoBustUrl(r.id); return bust ? <img src={bust} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <Portrait type={r.ceo.art} />; };

export function CompetitorMap({ dept, onPin }: { dept: SiteVisitDept | null; onPin: (chapter: number) => void }) {
  const map = v05File(STAND_INS.map.group, STAND_INS.map.id);
  const prog = campaignProgress(dept);
  const W = STAND_INS.map.width, H = STAND_INS.map.height;
  return <div className="sv-mapscroll">
    <div className="sv-map" style={map ? { backgroundImage: `url("${map}")` } : undefined} role="group" aria-label="The Competitor Map: eight rival firms">
      {RIVALS.map(r => {
        const p = pinState(dept, r.chapter);
        const style: CSSProperties = { left: `${(100 * r.pin.x) / W}%`, top: `${(100 * r.pin.y) / H}%`, width: `${(100 * (r.pin.w ?? 124)) / W}%` };
        const label = `Chapter ${r.chapter}: ${r.name}. ${p.open ? `${p.stars} of 3 stars${p.best ? `, best day ${p.best}` : ''}${p.cleared ? ', cleared' : ''}${p.current ? ', the current rival' : ''}` : `Locked: beat chapter ${r.chapter - 1}'s CEO`}. Open the dossier.`;
        return <button key={r.id} type="button" className="sv-pin" style={style} data-pin={r.chapter} data-locked={!p.open || undefined} data-current={p.current || undefined} aria-label={label} onClick={() => onPin(r.chapter)}>
          {pinUrl('pushpin') && <img className="sv-pin-push" src={pinUrl('pushpin')} alt="" aria-hidden="true" draggable={false} />}
          <span className="sv-pin-ceo" aria-hidden="true"><CeoFace r={r} /></span>
          <span className="sv-pin-ch" aria-hidden="true">Chapter {r.chapter}</span>
          <span className="sv-pin-nm" aria-hidden="true">{r.short}</span>
          <span className="sv-pin-st" aria-hidden="true"><Stars n={p.stars} />{!p.open && (pinUrl('padlock_tag') ?? uiKitUrl(STAND_INS.locked.kind, STAND_INS.locked.id)) && <img src={pinUrl('padlock_tag') ?? uiKitUrl(STAND_INS.locked.kind, STAND_INS.locked.id)} alt="" />}</span>
          {p.cleared && uiKitUrl(STAND_INS.cleared.kind, STAND_INS.cleared.id) && <img className="sv-pin-done" src={uiKitUrl(STAND_INS.cleared.kind, STAND_INS.cleared.id)} alt="" aria-hidden="true" />}
        </button>;
      })}
    </div>
    <div className="sv-mapnote" data-campaign>
      <b>The campaign</b> &middot; eight rival firms, one Site Visit each, harder as you climb. Beat a rival&rsquo;s CEO on day {VISIT.bossDay} to open the next.
      {' '}{prog.beaten} of {CHAPTERS} rivals beaten, {prog.stars} of {CHAPTERS * 3} stars.
      <div className="sv-progress" role="progressbar" aria-label="Campaign progress" aria-valuemin={0} aria-valuemax={CHAPTERS * 3} aria-valuenow={prog.stars}><i style={{ width: `${Math.max(4, (100 * prog.stars) / (CHAPTERS * 3))}%` }} /></div>
    </div>
  </div>;
}

/** Whether the dossier shows the CEO's second phase: once you have reached the CEO there, or found the CEO's file (Discovery, the War Room). */
export const phaseTwoKnown = (dept: SiteVisitDept | null, chapter: number) => (dept?.best[String(chapter)] ?? 0) >= VISIT.bossDay || !!dept?.revealed?.[String(chapter)] || hasNode(dept, 'an_5'); // v2 P9: Leaked Org Chart

export function DossierSheet({ dept, chapter, onChoose, onClose, terms = [], onTerms }: { dept: SiteVisitDept | null; chapter: number; onChoose: () => void; onClose: () => void;
  /** v2 P9 (docs/58 §11.3): Contract Terms for the next visit here, once this CEO is beaten. */ terms?: TermId[]; onTerms?: (t: TermId[]) => void }) {
  const r = rivalOf(chapter), p = pinState(dept, chapter), ceo = r.ceo;
  const mask = dept?.stars?.[String(chapter)] ?? (p.cleared ? 1 : 0);
  const objectives = [`Beat the CEO on day ${VISIT.bossDay}`, 'Reach day 45 in Overtime', r.star.text];
  const known = phaseTwoKnown(dept, chapter);
  const premises = r.premises[0] === r.premises[1] ? `${BIOME_NAME[r.premises[0]] ?? r.premises[0]}, all ${VISIT.bossDay} days` : `${BIOME_NAME[r.premises[0]] ?? r.premises[0]} (days 1\u201315), ${BIOME_NAME[r.premises[1]] ?? r.premises[1]} (16\u201330)`;
  useBack(true, onClose); // K1 Phase 3.1: a step in the mode, on the back stack (phone Back, Escape, the GO bar's Back)
  return <Sheet label={`${r.name}: the dossier`} data="dossier">
    <div className="sv-kick"><span>Chapter {r.chapter} &middot; Site Visit dossier</span></div>
    <h2><LogoDot r={r} /> {r.name}</h2>
    <div className="sv-sheet-sub">{r.line}</div>
    {r.dossier && <p className="sv-story" style={{ marginBottom: 10 }} data-dossier-text>{r.dossier}</p>}
    <div className="sv-dossier">
      <div className="sv-dossier-pic" aria-hidden="true"><CeoFace r={r} /></div>
      <dl>
        <dt>CEO</dt><dd>{ceo.name}, {ceo.title}</dd>
        <dt>Premises</dt><dd>{premises}</dd>
        <dt>Signature events</dt><dd>{r.events.map(id => eventById(id)?.title ?? id).join(', ')}</dd>
        <dt>Elites</dt><dd>{r.elites.map(e => `${e.name} (day ${e.day}): ${e.traitText}`).join('. ')}.</dd>
      </dl>
    </div>
    <p className="sv-ceo-line" data-ceo-phases><b>The CEO on day {VISIT.bossDay}.</b> Phase 1 &ldquo;{ceo.phases[0].name}&rdquo;: {ceo.phases[0].hint}. {known ? <>Phase 2 &ldquo;{ceo.phases[1].name}&rdquo;: {ceo.phases[1].hint}.</> : <>Phase 2: classified until you reach the CEO, or find the file.</>} Boardroom rule &ldquo;{ceo.rule.name}&rdquo;: {ceo.rule.text}</p>
    <ul className="sv-objectives" aria-label="Dossier stars">{objectives.map((o, i) => <li key={o} data-on={(mask >> i) & 1 ? '' : undefined}><i aria-hidden="true" /><span>{o}{(mask >> i) & 1 ? <span className="sv-sr"> (earned)</span> : null}</span></li>)}</ul>
    {onTerms && termsOpen(dept, chapter) && <fieldset className="sv-terms" data-contract-terms>
      <legend>Contract Terms <small>optional: each clause +{TERM_INTEL_PCT}% Intel, never gold</small></legend>
      {TERM_IDS.map(t => <button key={t} type="button" className="sv-term" aria-pressed={terms.includes(t)} data-term={t} onClick={() => onTerms(terms.includes(t) ? terms.filter(x => x !== t) : TERM_IDS.filter(x => x === t || terms.includes(x)))}>
        <b>{TERMS[t].name}</b><small>{TERMS[t].text}</small></button>)}
      {terms.length > 0 && <p className="sv-fine" data-terms-line>{terms.length} clause{terms.length === 1 ? '' : 's'}: +{terms.length * TERM_INTEL_PCT}% Intel on the next visit here.</p>}
    </fieldset>}
    <div className="sv-fine" data-dossier-best>{p.best ? `Personal best here: day ${p.best}.` : !p.open ? `Opens when you beat chapter ${r.chapter - 1}'s CEO.` : 'No visit filed yet.'}{p.open && p.cleared ? ' Visit again any time.' : ''}</div>
    <div className="sv-row">
      {!featureOn('goBar') && <button type="button" className="sv-btn" data-dossier-close onClick={onClose}>Back to the map</button>}{/* K1 Phase 3.1: under the GO bar its ‹ Back pops this step (useBack); the in-page back hides */}
      <button type="button" className="sv-btn" data-primary data-choose-agent disabled={!p.open} onClick={onChoose}>Choose an agent</button>
    </div>
  </Sheet>;
}

/** The map's top bar: the title, the chapter line, the Intel chip and the menu. */
export function MapTopBar({ dept, onMenu }: { dept: SiteVisitDept | null; onMenu: () => void }) {
  const ch = Math.min(CHAPTERS, dept?.chapters ?? 1);
  const intel = dept?.intelPoints ?? 0;
  return <header className="sv-topbar">
    <h1>Competitor Analysis<small>Chapter {ch} of {CHAPTERS} &middot; pick a rival to visit</small></h1>
    <span className="sv-chip-intel" role="img" aria-label={`Intel: ${intel}`}><IntelIcon /><b>{abbreviate(intel)}</b></span>
    <button type="button" className="sv-icon-btn" aria-label="Menu: reduced motion, back to HQ" aria-haspopup="dialog" onClick={onMenu} data-menu>
      <svg viewBox="0 0 24 24" fill="none" stroke="#F8F1E3" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
    </button>
  </header>;
}
