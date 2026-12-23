import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import {
  PAGE_IDS, PAGE_REWARD, SHRED_COPIES, SPECIAL_PAGE, albumPage, claimPageReward, claimablePages, copies, duplicates, pageProgress, shredDuplicates,
  shredValue, specialCards, type AlbumPageId,
} from '../engine/album';
import type { ClassId } from '../engine/types';
import { CharacterSprite } from './art05';
import { albumPageTitle } from '../engine/text07';
import { Drawer } from './paper';
import type { Act } from './act';
import { withReward } from './reward/store'; // v0.8 WP-06
import { claimMoment } from './reward/moments'; // v0.8 WP-06
import './v07.css';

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
export function CaseFilesBinder({ company, act, initialPage }: { company: CompanyState; act: Act; initialPage?: AlbumPageId }) {
  const [page, setPage] = useState<AlbumPageId>(initialPage ?? claimablePages(company)[0] ?? PAGE_IDS[0]!);
  const progress = pageProgress(company, page);
  const special = page === SPECIAL_PAGE;
  const reward = special ? 'a free Legendary Chest' : `${PAGE_REWARD.gems} gems and a free Rare Chest`;
  const dupes = duplicates(company), gems = shredValue(company);
  return <div className="v7-binder" data-page={page}>
    <p className="v7-dim">Every adventurer your dungeon downs files a card. Defeat story parties and champions for Special Cases. {filedTotal(company)}/{cardTotal()} on file.</p>
    <div className="v7-tabs" role="tablist" aria-label="Case Files pages">
      {PAGE_IDS.map(id => { const p = pageProgress(company, id); return <button key={id} type="button" role="tab" aria-selected={id === page} data-complete={p.complete}
        onClick={() => setPage(id)}>{pageName(id)} {p.owned}/{p.total}</button>; })}
    </div>
    <section className="v7-page-head" aria-label={`${pageName(page)} page`}>
      <h3>{pageName(page)}</h3>
      <div className={`v7-bar ${progress.complete ? 'done' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.owned}>
        <i style={{ width: `${progress.total ? (100 * progress.owned) / progress.total : 0}%` }} /></div>
      <div className="v7-page-row">
        <span>{progress.owned}/{progress.total} filed · complete the page for {reward}</span>
        {progress.claimed ? <span className="v7-badge quiet">Claimed</span>
          : <button type="button" className="v7-btn" disabled={!progress.complete} onClick={() => act(withReward(c => claimPageReward(c, page), (b, a) => claimMoment(b, a, { key: `page:${b.seed}:${page}`, title: `${pageName(page)} page complete`, stamp: 'CASE CLOSED' })), 'coin')}>Claim</button>}{/* v0.8 WP-06 */}
      </div>
    </section>
    {special ? <SpecialGrid company={company} /> : <ClassGrid company={company} page={page as ClassId} />}
    <div className="v7-shred">
      <span className="v7-dim">{dupes} duplicate cop{dupes === 1 ? 'y' : 'ies'} · every {SHRED_COPIES} shred into 1 <Gem /> · replays file new cards only</span>
      <button type="button" className="v7-btn ghost" disabled={gems < 1} onClick={() => act(shredDuplicates, 'coin')}>Shred duplicates{gems > 0 ? <> +{gems} <Gem /></> : null}</button>
    </div>
  </div>;
}

function ClassGrid({ company, page }: { company: CompanyState; page: ClassId }) {
  return <div className="v7-grid">
    {albumPage(page).cards.map((card, i) => {
      const n = copies(company, card);
      return <figure key={card} className="v7-card" data-owned={n > 0} data-card={card}>
        {n > 1 && <span className="v7-copies" aria-label={`${n} copies`}>×{n}</span>}
        <CharacterSprite look={card} classId={page} className="v7-card-art" />
        <figcaption>{n > 0 ? `No. ${String(i + 1).padStart(2, '0')}` : '???'}</figcaption>
      </figure>;
    })}
  </div>;
}

function SpecialGrid({ company }: { company: CompanyState }) {
  return <div className="v7-grid v7-special">
    {specialCards().map(s => {
      const n = copies(company, s.id);
      return <figure key={s.id} className="v7-card" data-owned={n > 0} data-card={s.id}>
        <CharacterSprite look={s.look} classId={s.classId} className="v7-card-art" />
        <figcaption>{n > 0 ? s.name : 'Unsolved case'}<small>{s.note}</small></figcaption>
      </figure>;
    })}
  </div>;
}

/** Company-tab entry: progress, a badge when a page reward is waiting, and the binder in a drawer. */
export function CaseFilesButton({ company, act }: { company: CompanyState; act: Act }) {
  const [open, setOpen] = useState(false);
  const ready = claimablePages(company).length;
  return <>
    <button type="button" className="v7-entry" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <b>Case Files</b>
      <small>{filedTotal(company)}/{cardTotal()} adventurers on file · {duplicates(company)} duplicates</small>
      {ready > 0 ? <span className="v7-badge">{ready} reward{ready > 1 ? 's' : ''}</span> : <span className="v7-badge quiet">Binder</span>}
    </button>
    <Drawer open={open} onClose={() => setOpen(false)} title="Case Files" wide>
      <CaseFilesBinder company={company} act={act} />
    </Drawer>
  </>;
}
