import { useState, type CSSProperties } from 'react';
import type { CompanyState } from '../engine/company';
import {
  PAGE_IDS, PAGE_REWARD, SHRED_COPIES, SPECIAL_PAGE, albumPage, claimPageReward, claimablePages, copies, duplicates, pageProgress, shredDuplicates,
  shredValue, specialCards, type AlbumPageId,
} from '../engine/album';
import type { ClassId } from '../engine/types';
import { CharacterSprite, ClassGlyph, caseFilesArtUrl } from './art05';
import { albumPageTitle } from '../engine/text07';
import { Drawer } from './paper';
import type { Act } from './act';
import { withReward } from './reward/store'; // v0.8 WP-06
import { claimMoment } from './reward/moments'; // v0.8 WP-06
import './v07.css';
import { RivalryFile } from './special/Special'; // v1.0 docs/50
import { BestiaryButton, bestiaryReplacesCaseFiles } from './bestiary/BestiaryButton'; // E4 (docs/75 §2): Case Files is the Visitors wing

// v0.7 art plumbing: page names come from caseFiles.json, else the class names and 'Special Cases'.
const pageName = (id: AlbumPageId) => albumPageTitle(id);
const Gem = () => <i className="v7-glyph v7-gem" aria-hidden="true" />;
/** Cards filed across every page (one per distinct card). */
const filedTotal = (c: CompanyState) => PAGE_IDS.reduce((t, id) => t + pageProgress(c, id).owned, 0);
const cardTotal = () => PAGE_IDS.reduce((t, id) => t + albumPage(id).cards.length, 0);

/**
 * v0.7 Case Files (design §6): the Rogues' Gallery binder. One page per hero class plus Special Cases; missing cards
 * show as silhouettes. Mount inside a Drawer (see CaseFilesButton) or a Company-tab section.
 */
/** Resolves a company-library art id to a URL, or undefined while the art is missing (the code-drawn look stays). */
export type ArtUrl = (id: string) => string | undefined;
/**
 * v0.9 binder art: the portrait window of frame_card / frame_story / frame_champion, from
 * art-source/company-library/manifest.json (`window`: x, y, w, h on the 512 x 768 card). tests/v09-decisions checks it.
 */
export const FRAME_WINDOW = { x: 48, y: 64, w: 416, h: 416, cardW: 512, cardH: 768 } as const;
const pct = (v: number, of: number) => `${Number((100 * v / of).toFixed(3))}%`;
const WINDOW_VARS = {
  ['--win-x' as string]: pct(FRAME_WINDOW.x, FRAME_WINDOW.cardW), ['--win-y' as string]: pct(FRAME_WINDOW.y, FRAME_WINDOW.cardH),
  ['--win-w' as string]: pct(FRAME_WINDOW.w, FRAME_WINDOW.cardW), ['--win-h' as string]: pct(FRAME_WINDOW.h, FRAME_WINDOW.cardH),
} as CSSProperties;
const url = (u: string) => `url("${u}")`;

/**
 * v0.7 Case Files (design §6): the Rogues' Gallery binder. One page per hero class plus Special Cases; missing cards
 * show as silhouettes. Mount inside a Drawer (see CaseFilesButton) or a Company-tab section.
 * v0.9: drawn on the company-library binder art (binder_page, card frames, page tabs, Case Closed stamp) when it is
 * delivered; each piece falls back to the code-drawn look on its own.
 */
export function CaseFilesBinder({ company, act, initialPage, artUrl = caseFilesArtUrl }: { company: CompanyState; act: Act; initialPage?: AlbumPageId; artUrl?: ArtUrl }) {
  const [page, setPage] = useState<AlbumPageId>(initialPage ?? claimablePages(company)[0] ?? PAGE_IDS[0]!);
  const progress = pageProgress(company, page);
  const special = page === SPECIAL_PAGE;
  const reward = special ? 'a free Legendary Chest' : `${PAGE_REWARD.gems} gems and a free Rare Chest`;
  const dupes = duplicates(company), gems = shredValue(company);
  const binder = artUrl('binder_page'), stamp = artUrl('stamp_case_closed');
  return <div className={`v7-binder ${binder ? 'v9-binder-art' : ''}`} data-page={page} style={binder ? { ['--binder-art' as string]: url(binder) } : undefined}>
    <p className="v7-dim">Every adventurer your dungeon downs files a card. Defeat story parties and champions for Special Cases. {filedTotal(company)}/{cardTotal()} on file.</p>
    {special && <RivalryFile company={company} />}{/* v1.0 docs/50: the Nemesis's file, beside the Special Cases */}
    <div className="v7-tabs" role="tablist" aria-label="Case Files pages">
      {PAGE_IDS.map(id => { const p = pageProgress(company, id); const tab = artUrl(`page_${id}`); return <button key={id} type="button" role="tab" aria-selected={id === page} data-complete={p.complete}
        className={tab ? 'v9-tab-art' : undefined} onClick={() => setPage(id)}>{tab && <img className="v9-tab-icon" src={tab} alt="" aria-hidden="true" draggable={false} />}{pageName(id)} {p.owned}/{p.total}</button>; })}
    </div>
    <section className="v7-page-head" aria-label={`${pageName(page)} page`} style={{ position: 'relative' }}>
      <h3>{!special && <ClassGlyph classId={page as ClassId} size={28} />}{pageName(page)}</h3>{/* doc 60: the class's glyph on its page */}
      <div className={`v7-bar ${progress.complete ? 'done' : ''}`} role="progressbar" aria-label={`${pageName(page)}: cards filed`} aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.owned}>
        <i style={{ width: `${progress.total ? (100 * progress.owned) / progress.total : 0}%` }} /></div>
      <div className="v7-page-row">
        <span>{progress.owned}/{progress.total} filed · complete the page for {reward}</span>
        {progress.claimed ? <span className="v7-badge quiet">Claimed</span>
          : <button type="button" className="v7-btn" disabled={!progress.complete} onClick={() => act(withReward(c => claimPageReward(c, page), (b, a) => claimMoment(b, a, { key: `page:${b.seed}:${page}`, title: `${pageName(page)} page complete`, stamp: 'CASE CLOSED' })), 'coin')}>Claim</button>}{/* v0.8 WP-06 */}
      </div>
      {progress.complete && (stamp
        ? <img className="v9-case-closed" data-case-closed src={stamp} alt="Case closed" draggable={false} />
        : <span className="v9-case-closed v9-case-closed-text" data-case-closed role="img" aria-label="Case closed">Case closed</span>)}
    </section>
    {special ? <SpecialGrid company={company} artUrl={artUrl} /> : <ClassGrid company={company} page={page as ClassId} artUrl={artUrl} />}
    <div className="v7-shred">
      <span className="v7-dim">{dupes} duplicate cop{dupes === 1 ? 'y' : 'ies'} · every {SHRED_COPIES} shred into 1 <Gem /> · replays file new cards only</span>
      <button type="button" className="v7-btn ghost" disabled={gems < 1} onClick={() => act(shredDuplicates, 'coin')}>Shred duplicates{gems > 0 ? <> +{gems} <Gem /></> : null}</button>
    </div>
  </div>;
}

/** One card: framed art when delivered (portrait in the manifest window, caption in the lower bands), else the v0.7 card. */
function CaseCard({ id, owned, copiesHeld, frame, frameKind, look, classId, caption, note }: {
  id: string; owned: boolean; copiesHeld: number; frame: string | undefined; frameKind: 'card' | 'story' | 'champion'; look: string; classId: ClassId; caption: string; note?: string;
}) {
  const copiesTag = copiesHeld > 1 && <span className="v7-copies" aria-label={`${copiesHeld} copies`}>×{copiesHeld}</span>;
  if (!frame) return <figure className="v7-card" data-owned={owned} data-card={id}>
    {copiesTag}
    <CharacterSprite look={look} classId={classId} className="v7-card-art" />
    <figcaption className={note !== undefined ? 'v9-casefile-name' : undefined}>{caption}{note !== undefined && <small>{note}</small>}</figcaption>
  </figure>;
  return <figure className="v7-card v9-framed" data-owned={owned} data-card={id} data-framed data-frame={frameKind} style={WINDOW_VARS}>
    <span className="v9-window"><CharacterSprite look={look} classId={classId} className="v7-card-art" /></span>
    <img className="v9-frame" src={frame} alt="" aria-hidden="true" draggable={false} loading="lazy" />
    {copiesTag}
    <figcaption className="v9-casefile-name">{caption}{note !== undefined && <small>{note}</small>}</figcaption>
  </figure>;
}

function ClassGrid({ company, page, artUrl }: { company: CompanyState; page: ClassId; artUrl: ArtUrl }) {
  const frame = artUrl('frame_card');
  return <div className={`v7-grid ${frame ? 'v9-grid-framed' : ''}`}>
    {albumPage(page).cards.map((card, i) => {
      const n = copies(company, card);
      return <CaseCard key={card} id={card} owned={n > 0} copiesHeld={n} frame={frame} frameKind="card" look={card} classId={page} caption={n > 0 ? `No. ${String(i + 1).padStart(2, '0')}` : '???'} />;
    })}
  </div>;
}

function SpecialGrid({ company, artUrl }: { company: CompanyState; artUrl: ArtUrl }) {
  const frames = { story: artUrl('frame_story'), champion: artUrl('frame_champion') };
  const framed = !!(frames.story && frames.champion);
  return <div className={`v7-grid v7-special ${framed ? 'v9-grid-framed' : ''}`}>
    {specialCards().map(s => {
      const n = copies(company, s.id);
      return <CaseCard key={s.id} id={s.id} owned={n > 0} copiesHeld={n} frame={framed ? frames[s.kind] : undefined} frameKind={s.kind} look={s.look} classId={s.classId} caption={n > 0 ? s.name : 'Unsolved case'} note={s.note} />;
    })}
  </div>;
}

/** Company-tab entry: progress, a badge when a page reward is waiting, and the binder in a drawer. */
export function CaseFilesButton({ company, act, defaultOpen = false, onClosed }: { company: CompanyState; act: Act; /** v0.10 navigation: opened by a link (HQ). */ defaultOpen?: boolean; onClosed?: () => void }) {
  // E4 (docs/75 §2, approved): with the Bestiary on, Case Files' place opens its Visitors wing (every card, claim,
  // chest and the shredder kept there). Old links (HQ, Handbook) land in the same place.
  if (bestiaryReplacesCaseFiles(company)) return <BestiaryButton company={company} act={act} defaultOpen={defaultOpen} onClosed={onClosed} page={visitorsPage(company)} label="Case Files now lives here, in the Visitors wing" />;
  return <CaseFilesBinderButton company={company} act={act} defaultOpen={defaultOpen} onClosed={onClosed} />;
}
/** The Visitors page to open on: the first Case Files page with a reward waiting, else the Knights. */
const visitorsPage = (c: CompanyState) => { const p = claimablePages(c)[0]; return p === SPECIAL_PAGE ? 'visitors-special' as const : p ? `visitors-${p}` as const : 'visitors-knight' as const; };
function CaseFilesBinderButton({ company, act, defaultOpen = false, onClosed }: { company: CompanyState; act: Act; defaultOpen?: boolean; onClosed?: () => void }) {
  const [open, setOpen] = useState(defaultOpen);
  const ready = claimablePages(company).length;
  return <>
    <button type="button" className="v7-entry" data-spot="case-files" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <b>Case Files</b>
      <small>{filedTotal(company)}/{cardTotal()} adventurers on file · {duplicates(company)} duplicates</small>
      {ready > 0 ? <span className="v7-badge">{ready} reward{ready > 1 ? 's' : ''}</span> : <span className="v7-badge quiet">Binder</span>}
    </button>
    <Drawer open={open} onClose={() => { setOpen(false); onClosed?.(); }} title="Case Files" wide>
      <CaseFilesBinder company={company} act={act} />
    </Drawer>
  </>;
}
