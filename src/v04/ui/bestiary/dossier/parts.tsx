// E4b: the small pieces every Bestiary file shares: the layer track, the stats panel, the redacted secret, the
// locked-layer note, the reading sheet and the "read more" row.
import { useEffect, useState, type ReactNode } from 'react';
import { Drawer } from '../../paper';
import { cue } from './cues';
import { layerName, layerRule, type EntryKind } from './content';
import type { LiveStat } from './stats';

export type Layer = 0 | 1 | 2 | 3 | 4;
export const clampLayer = (n: number): Layer => Math.max(0, Math.min(4, Math.floor(Number.isFinite(n) ? n : 0))) as Layer;

/** Silhouette → Secret, the layers this file has opened. */
export function LayerTrack({ layer }: { layer: Layer }) {
  return <ol className="bd-track" aria-label={`File opened to ${layerName(layer)}, layer ${layer} of 4`}>
    {[1, 2, 3, 4].map(n => <li key={n} className={`${n <= layer ? 'on' : ''}${n === 4 ? ' s' : ''}`} aria-current={n === layer ? 'step' : undefined}>{layerName(n)}</li>)}
  </ol>;
}

/** The riveted stats panel: live statistics from the save. */
export function StatPanel({ stats, title = 'On file', dark = false }: { stats: LiveStat[]; title?: string; dark?: boolean }) {
  return <section className={`bd-stats${dark ? ' is-dark' : ''}`} aria-label={title}>
    <h3 className="bd-h">{title}</h3>
    <dl>{stats.map(s => <div key={s.key} className={s.quiet ? 'is-quiet' : undefined} data-stat={s.key}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
  </section>;
}

/** What the next layer needs, in the player's words, with the one primary (C2, C8). */
export function NextLayer({ kind, layer, next }: { kind: EntryKind; layer: Layer; next?: NextStep | null }) {
  if (layer >= 4) return null;
  const rule = layerRule(kind, layer + 1);
  if (!rule && !next) return null;
  return <section className="bd-next" aria-label="Next on this file">
    <p><span className="bd-cap">Opens {layerName(layer + 1)}</span>{rule}</p>
    {next && <button type="button" className="ds-btn ds-btn--primary ds-press bd-go" onClick={next.onGo}>{next.label}</button>}
  </section>;
}
export interface NextStep { label: string; onGo: () => void }

/** A layer not open yet: a striped folder note saying what opens it. */
export function Locked({ kind, layer, children }: { kind: EntryKind; layer: Layer; children?: ReactNode }) {
  return <div className="bd-locked" data-locked={layer}>
    <span className="bd-cap">{layerName(layer)} · classified</span>
    <p>{children ?? layerRule(kind, layer) ?? 'Keep playing to open this.'}</p>
  </div>;
}

/**
 * The secret: a redaction bar until layer 4; then a "Lift the ink" control that plays the ink lift once, and after
 * that the line in plain sight. Secrets are not in the page until they unlock (the bar is empty, not hidden text).
 */
export function Secret({ text, open, dark = false, kind }: { text: string; open: boolean; dark?: boolean; kind: EntryKind }) {
  const [lifted, setLifted] = useState(false);
  if (!open) return <section className={`bd-secret${dark ? ' is-dark' : ''}`} aria-label="Redacted">
    <h3 className="bd-h">Redacted</h3>
    <p><span className="bd-redact" aria-hidden="true">{'\u2007'.repeat(Math.min(60, Math.max(18, Math.round(text.length * 0.6))))}</span></p>
    <p className="bd-dim">{layerRule(kind, 4) ?? 'Keep playing.'}</p>
  </section>;
  return <section className={`bd-secret${dark ? ' is-dark' : ''}`} aria-label="The secret">
    <h3 className="bd-h">The secret</h3>
    {lifted ? <p className="bd-reveal" aria-live="polite">{text}</p>
      : <button type="button" className="ds-btn ds-btn--secondary ds-press bd-lift" onClick={() => { cue('ink_lift'); setLifted(true); }}>
        <span className="bd-redact" aria-hidden="true">{'\u2007'.repeat(14)}</span> Lift the ink</button>}
  </section>;
}

/** A tappable row that opens a reading sheet (C7: long prose lives in sheets, not on the file). */
export function ReadRow({ title, teaser, onOpen }: { title: string; teaser: string; onOpen: () => void }) {
  return <button type="button" className="bd-read ds-press" onClick={() => { cue('read_open'); onOpen(); }}>
    <span><b>{title}</b><small>{teaser}</small></span><i aria-hidden="true">›</i>
  </button>;
}

/** A reading sheet: one heading, prose set for reading (measure, leading), over the file. */
export function ReadSheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  return <Drawer open={open} onClose={onClose} title={title} className="bd-readsheet"><article className="bd-prose">{children}</article></Drawer>;
}

/** Teaser: the first sentence, or the first ~70 characters, for a ReadRow. */
export function teaser(text: string, max = 72): string {
  const first = /^(.+?[.?])\s/.exec(text)?.[1] ?? text;
  return first.length <= max ? first : `${first.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

/** Plays the stamp cue when the file is opened at a layer above the one last seen in this session. */
export function useLayerStamp(entryId: string, layer: Layer): boolean {
  const key = `bd-layer:${entryId}`;
  const [fresh] = useState(() => {
    try { const was = Number(globalThis.sessionStorage?.getItem(key) ?? -1); return layer > was && was >= 0; } catch { return false; }
  });
  useEffect(() => {
    try { globalThis.sessionStorage?.setItem(key, String(layer)); } catch { /* private mode */ }
    if (fresh) cue('stamp');
  }, [key, layer, fresh]);
  return fresh;
}
