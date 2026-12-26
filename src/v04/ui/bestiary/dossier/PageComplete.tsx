// E4b (docs/75 §5): the page-complete ceremony. The whole screen, the page's entries popping in, the gems counting up,
// the cosmetic, and one deep-red Claim (C2). A page's reward is paid once and waits forever, so Back closes the
// ceremony without claiming. E4's engine pays (`claimPage`); this only shows it.
import { useEffect, useRef, useState } from 'react';
import type { ThemeId } from '../../../engine/types';
import { MonsterSprite, directorPortraitUrl } from '../../art05';
import { Takeover } from '../../shell/Popup';
import { v05File } from '../../artFiles';
import { BESTIARY, artUrl, pageDef } from './content';
import { cue } from './cues';
import './dossier.css';

export interface PageCompleteProps {
  pageId: string;
  open: boolean;
  /** Pay the page (the room calls `act(c => claimPage(c, pageId))`). */
  onClaim: () => void;
  onClose: () => void;
  /** Already claimed: the ceremony replays as a keepsake, with no Claim. */
  claimed?: boolean;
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

export function PageComplete({ pageId, open, onClaim, onClose, claimed = false }: PageCompleteProps) {
  const page = pageDef(pageId);
  const [paid, setPaid] = useState(false);
  const claim = useRef<HTMLButtonElement>(null);
  const gems = useCountUp(page?.gems ?? 0, open && !claimed);
  useEffect(() => { if (open) { cue('ceremony', pageId); setPaid(false); } }, [open, pageId]);
  if (!page) return null;
  const done = claimed || paid;
  const gem = v05File('ui', 'stat-gems');
  return <Takeover id={`bestiary-page:${pageId}`} open={open} label={`${page.name} page complete`} onBack={onClose} initial={claim}
    className="bd-ceremony" data-page={pageId} origin="player">
    <div className="bd-cer-body">
      <p className="bd-cap">Page complete</p>
      <h2 className="bd-cer-title">{page.name}</h2>
      {page.flavour && <p className="bd-cer-flavour">{page.flavour}</p>}
      <div className="bd-cer-faces" aria-hidden="true">{faces(pageId).map((f, i) => <span key={f.key} style={{ ['--i' as string]: i }}>{f.node}</span>)}</div>
      {page.gems > 0 && <p className="bd-cer-gems" aria-label={`${page.gems} gems`}>{gem && <img src={gem} alt="" />}<b>+{gems}</b><span>gems</span></p>}
      {page.cosmetic && <p className="bd-cer-cos"><span className="bd-cap">{page.cosmetic.kind.startsWith('title') ? 'New title' : 'New look'}</span>{page.cosmetic.name}</p>}
      {done ? <>
        <p className="bd-cer-stamp" role="status">Claimed</p>
        <button ref={claim} type="button" className="ds-btn ds-btn--secondary ds-btn--wide ds-press" onClick={onClose}>Back to the Bestiary</button>
      </> : <>
        <button ref={claim} type="button" className="ds-btn ds-btn--primary ds-btn--wide ds-press" onClick={() => { cue('claim'); setPaid(true); onClaim(); }}>Claim</button>
        <button type="button" className="ds-btn ds-btn--ghost ds-press" onClick={onClose}>Later · it waits on the page</button>
      </>}
    </div>
  </Takeover>;
}
