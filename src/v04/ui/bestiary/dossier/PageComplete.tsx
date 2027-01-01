// E4b (docs/75 §5): the page-complete ceremony. The whole screen, the page's entries popping in, the gems counting up,
// the cosmetic, and one deep-red Claim (C2). A page's reward is paid once and waits forever, so Back closes the
// ceremony without claiming. E4's engine pays (`claimPage`); this only shows it.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ThemeId } from '../../../engine/types';
import { MonsterSprite, directorPortraitUrl } from '../../art05';
import { Takeover } from '../../shell/Popup';
import { KitButton } from '../../kit';
import { v05File } from '../../artFiles';
import { BESTIARY, artUrl, pageDef } from './content';
import { isBestiaryPageId, pageDef as enginePage } from '../../../engine/bestiary/pages';
import { PAGE_REWARD, SPECIAL_REWARD } from '../../../engine/album';

/** A Case Files page keeps its album reward: a Rare Chest per class page, a Legendary Chest for Special Cases. */
export function chestOf(id: string): 'Rare Chest' | 'Legendary Chest' | null {
  const album = isBestiaryPageId(id) ? enginePage(id).album : undefined;
  if (!album) return null;
  return (album === 'special' ? SPECIAL_REWARD : PAGE_REWARD).chest === 'legendary' ? 'Legendary Chest' : 'Rare Chest';
}
import { cue } from './cues';
import './dossier.css';

export interface PageCompleteProps {
  /** One page (the single claim). */
  pageId: string;
  /** Several ready pages at once (Claim all): listed, gems summed, one Claim. Overrides `pageId` when it has two or more. */
  pageIds?: readonly string[];
  open: boolean;
  /** Pay the page(s) (the room calls `claimBestiaryPage` or `claimAllBestiary`). */
  onClaim: () => void;
  onClose: () => void;
  /** Already claimed: the ceremony replays as a keepsake, with no Claim. */
  claimed?: boolean;
  /** Pay on open (the room's Claim was the tap; audit P-05). false: the ceremony asks for Claim itself. Default true. */
  autoClaim?: boolean;
}

const look = (p: string) => p.replace(/^.*\//, '').replace(/\.webp$/, '');
/** Up to 8 faces for the page: its monsters, Lords, sites' supervisors or posters. */
function faces(pageId: string): { key: string; node: React.ReactNode }[] {
  const mons = BESTIARY.monsters.filter(m => m.page === pageId);
  if (mons.length) return mons.slice(0, 8).map(m => ({ key: m.id, node: <MonsterSprite look={look(m.portrait)} type={m.id} /> }));
  const lords = BESTIARY.lords.filter(l => l.page === pageId);
  if (lords.length) return lords.slice(0, 8).map(l => ({ key: l.id, node: <img src={directorPortraitUrl(l.id as ThemeId)} alt="" draggable={false} /> }));
  const sites = BESTIARY.sites.filter(s => s.page === pageId);
  if (sites.length) return sites.slice(0, 8).map(s => ({ key: s.id, node: <img src={artUrl(s.art.supervisor)} alt="" draggable={false} /> }));
  const posters = [...BESTIARY.heroes.champions, BESTIARY.heroes.nemesis].filter(p => p.page === pageId);
  return posters.map(p => ({ key: p.id, node: <img src={artUrl(p.portrait)} alt="" draggable={false} /> }));
}

/** Counts 0 → n over ~700 ms (instant with reduced motion). */
function useCountUp(n: number, run: boolean): number {
  const [v, setV] = useState(run ? 0 : n);
  useEffect(() => {
    if (!run) { setV(n); return; }
    const reduced = typeof matchMedia === 'function' && (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduced');
    if (reduced || n <= 0 || typeof requestAnimationFrame !== 'function') { setV(n); return; }
    let raf = 0; const t0 = performance.now() + 420; // after the faces land
    const step = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 700)); setV(Math.round(n * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [n, run]);
  return v;
}

const idsOf = (pageId: string, pageIds?: readonly string[]) => (pageIds && pageIds.length > 1 ? pageIds : [pageId]).filter(id => !!pageDef(id));

export function PageComplete({ open, onClose, autoClaim = true, ...props }: PageCompleteProps) {
  const ids = idsOf(props.pageId, props.pageIds);
  const key = ids.join(',');
  const claim = useRef<HTMLElement>(null);
  // Audit P-05: the room's Claim / Claim all is the one tap. The ceremony pays as it opens (once per opening), then
  // offers Continue; a tap anywhere on it, the bar's Back or Town closes it.
  const paidFor = useRef<string | null>(null);
  /** Claimed before this opening (a keepsake replay): no count-up. Read once per opening. */
  const keepsake = useRef<boolean | null>(null);
  if (!open) keepsake.current = null; else if (keepsake.current === null) keepsake.current = !!props.claimed;
  useEffect(() => { if (open) cue('ceremony', ids.includes('complete') ? 'complete' : ids[0]); }, [open, key]); // E7: the page id picks the stinger
  useEffect(() => {
    if (!open) { paidFor.current = null; return; }
    if (!autoClaim || props.claimed || paidFor.current === key) return;
    paidFor.current = key; cue('claim'); props.onClaim();
  }, [open, key, autoClaim, props.claimed]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ids.length) return null;
  const settled = !!props.claimed || (autoClaim && paidFor.current === key);
  const label = ids.length > 1 ? `${ids.length} pages complete` : `${pageDef(ids[0]!)!.name} page complete`;
  const frame = <Takeover id={`bestiary-page:${key}`} open={open} label={label} onBack={onClose} initial={claim} className="bd-ceremony" data-page={key} origin="player"
    data-settled={settled || undefined} onClick={() => { if (settled) onClose(); }}>
    <PageCompleteBody key={key} {...props} claimed={settled} onClose={onClose} animate={open && !keepsake.current} claimRef={claim} />
  </Takeover>;
  // Portal to <body>: mounted inside a room, the room's stacking context would put the quick-actions dock over the Claim.
  return typeof document !== 'undefined' && document.body ? createPortal(frame, document.body) : frame;
}

/** The ceremony's content (without the takeover frame). */
export function PageCompleteBody({ pageId, pageIds, onClaim, onClose, claimed = false, animate = false, claimRef }: Omit<PageCompleteProps, 'open'> & {
  /** Count the gems up from 0. */ animate?: boolean; claimRef?: React.RefObject<HTMLElement | null>;
}) {
  const pages = idsOf(pageId, pageIds).map(id => pageDef(id)!);
  const many = pages.length > 1, page = pages[0];
  const total = pages.reduce((t, p) => t + p.gems, 0);
  const [paid, setPaid] = useState(false);
  const gems = useCountUp(total, animate);
  if (!page) return null;
  const claim = claimRef;
  const done = claimed || paid;
  const gem = v05File('ui', 'stat-gems');
  const title = many ? `${pages.length} pages complete` : page.name;
  const looks = pages.filter(p => p.cosmetic);
  return <>
    <div className="bd-cer-body">
      <p className="bd-cap">{many ? 'Claim all' : 'Page complete'}</p>
      <h2 ref={claim as React.RefObject<HTMLHeadingElement | null> | undefined} tabIndex={-1} className="bd-cer-title">{title}</h2>
      {many ? <ul className="bd-cer-pages">{pages.map((p, i) => <li key={p.id} style={{ ['--i' as string]: i }}><b>{p.name}</b><span>{[p.gems > 0 ? `+${p.gems}` : '', chestOf(p.id) ? `+ ${chestOf(p.id)}` : ''].filter(Boolean).join(' ')}</span></li>)}</ul>
        : page.flavour && <p className="bd-cer-flavour">{page.flavour}</p>}
      {!many && <div className="bd-cer-faces" aria-hidden="true">{faces(page.id).map((f, i) => <span key={f.key} style={{ ['--i' as string]: i }}>{f.node}</span>)}</div>}
      {total > 0 && <p className="bd-cer-gems" aria-label={`${total} gems`}>{gem && <img src={gem} alt="" />}<b>+{gems}</b><span>gems</span></p>}
      {pages.filter(p => chestOf(p.id)).map(p => <p key={`chest:${p.id}`} className="bd-cer-cos"><span className="bd-cap">Free chest</span>{chestOf(p.id)}{many ? ` · ${p.name}` : ''}</p>)}
      {looks.map(p => <p key={p.id} className="bd-cer-cos"><span className="bd-cap">{p.cosmetic!.kind.startsWith('title') ? 'New title' : 'New look'}</span>{p.cosmetic!.name}</p>)}
      {done ? <>
        <p className="bd-cer-stamp" role="status">Claimed</p>
        {/* Audit P-05: always a way out (also a tap anywhere, the bar's Back and Town) */}
        <KitButton variant="primary" wide onClick={e => { e.stopPropagation(); onClose(); }}>Continue</KitButton>
        <p className="bd-cer-hint">Tap anywhere to close</p>
      </> : <>
        <KitButton variant="primary" wide onClick={() => { cue('claim'); setPaid(true); onClaim(); }}>{many ? 'Claim all' : 'Claim'}</KitButton>
        <button type="button" className="ds-btn ds-btn--ghost ds-press" onClick={onClose}>Later · {many ? 'they wait' : 'it waits'} on the page</button>
      </>}
    </div>
  </>;
}
