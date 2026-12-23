import { useEffect, useId, useRef, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { rankTitle } from '../../engine/content';
import { abbreviate } from '../../engine/format';
import { codeFileName, exportCode, readCode, summarizeCompany, type CodeSummary } from '../../engine/saveTransfer';
import { buildLabel } from '../buildInfo';
import { currentStats, durationText } from '../juice/playStats';
import { applyUpdate, isIos, isStandalone, offlineStatus, persistenceStatus, promptInstall, useInstallAvailable, useUpdateReady, type OfflineStatus, type Persistence } from './pwa';
import { requestPersistence } from '../saveSlot';
import './platform.css';

/**
 * v1.0 W8 (docs/46_PLATFORM.md): the platform pieces of the app shell. `UpdateToast` is mounted once in V04App;
 * `SaveCode` and `DeviceStatus` live in Settings.
 */

/** "A new version is ready · Reload": a calm paper note above the bar. Only the player's tap reloads. */
export function UpdateToast({ onBeforeReload }: { onBeforeReload: () => void }) {
  const ready = useUpdateReady();
  const [later, setLater] = useState(false);
  if (!ready || later) return null;
  return <div className="v1p-update" role="status" data-update-toast>
    <span>A new version is ready</span>
    <button type="button" className="v4-secondary" onClick={() => applyUpdate(onBeforeReload)}>Reload</button>
    <button type="button" className="v1p-update-x" aria-label="Later" onClick={() => setLater(true)}>×</button>
  </div>;
}

const when = (at: number) => new Date(at).toLocaleDateString(undefined, { dateStyle: 'medium' });
export function summaryLines(s: CodeSummary): string[] {
  return [
    `Rank ${s.rank} · ${rankTitle(s.rank)}`,
    `Dungeon ${s.dungeon} · ${s.raids.toLocaleString('en-US')} raid${s.raids === 1 ? '' : 's'} · ${s.crew} monster${s.crew === 1 ? '' : 's'} · ${abbreviate(s.gold)} gold`,
    s.playMs !== null ? `${durationText(s.playMs)} played` : 'Play time not recorded',
    ...(s.exportedAt !== null ? [`Code made ${when(s.exportedAt)}`] : []),
  ];
}

/**
 * Settings › Save code. Export copies or downloads the company as a text code (the save envelope); Import reads a
 * pasted code or a file through the ordinary load-and-repair path, shows what it holds, and replaces the company only
 * after "Replace my company" (V04App backs the current save up first).
 */
export function SaveCode({ company, canExport, onImport }: { company: CompanyState; canExport: boolean; onImport: (c: CompanyState) => void }) {
  const [shown, setShown] = useState<string | null>(null); // the code, when the clipboard is unavailable
  const [note, setNote] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<{ company: CompanyState; summary: CodeSummary } | null>(null);
  const area = useId();
  const shownRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (shown) shownRef.current?.select(); }, [shown]);

  const code = () => exportCode(company, { at: Date.now(), build: buildLabel(), playMs: currentStats().playMs });
  const copy = async () => {
    const c = code();
    try { await navigator.clipboard.writeText(c); setShown(null); setNote('Save code copied. Keep it somewhere safe, like a note or an email to yourself.'); }
    catch { setShown(c); }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([code()], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url; a.download = codeFileName(company, Date.now()); a.rel = 'noopener';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setNote('Save file downloaded. Keep it somewhere safe.');
  };
  const check = (value: string) => {
    const r = readCode(value);
    if (r.ok) { setFound({ company: r.company, summary: r.summary }); setError(null); }
    else { setFound(null); setError(r.message); }
  };
  const pick = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 8_000_000) { setFound(null); setError('That file is too big to be a save code.'); return; }
    file.text().then(t => { setText(t); check(t); }, () => setError('That file couldn’t be read.'));
  };
  const now = summarizeCompany(company);

  return <details className="v1p-card" data-save-code>
    <summary>Save code: back up or move your company</summary>
    <p className="v4-muted small">Your company lives in this browser. A save code is a copy you keep: paste it back here, or on another phone, to carry on.</p>
    {canExport
      ? <div className="v1p-row">
        <button type="button" className="v4-secondary" onClick={() => void copy()} data-export-copy>Copy save code</button>
        <button type="button" className="v4-secondary" onClick={download} data-export-download>Download file</button>
      </div>
      : <p className="v4-muted small">Export is off while your stored company can’t be read; restore a backup first.</p>}
    {note && <p className="v1p-note small" role="status" data-export-note>{note}</p>}
    {shown && <label className="v1p-field"><span className="small">Copying isn’t allowed here. Select all of this and copy it:</span>
      <textarea ref={shownRef} readOnly rows={3} value={shown} spellCheck={false} data-export-text /></label>}

    <h3 className="v1p-h">Import a save code</h3>
    {!found && <>
      <label className="v1p-field" htmlFor={area}><span className="small">Paste the code here</span></label>
      <textarea id={area} rows={3} value={text} spellCheck={false} autoCapitalize="off" autoCorrect="off" placeholder='{"format":"dungeon-architect-v04",…'
        onChange={e => { setText(e.target.value); setError(null); }} data-import-text />
      <div className="v1p-row">
        <button type="button" className="v4-secondary" disabled={!text.trim()} onClick={() => check(text)} data-import-check>Check code</button>
        <label className="v4-secondary v1p-file">Choose file<input type="file" accept=".txt,.json,text/plain,application/json" onChange={e => { pick(e.target.files?.[0]); e.target.value = ''; }} /></label>
      </div>
      {error && <p className="v1p-error" role="alert" data-import-error>{error}</p>}
    </>}
    {found && <div className="v1p-confirm" role="group" aria-label="Replace your company?" data-import-summary>
      <b>This code holds:</b>
      <ul>{summaryLines(found.summary).map(l => <li key={l}>{l}</li>)}</ul>
      <p className="small">It replaces the company on this device (now rank {now.rank}, dungeon {now.dungeon}, {now.raids.toLocaleString('en-US')} raids). Your current company is kept under Backups, so you can switch back.</p>
      <div className="v1p-row">
        <button type="button" className="v4-secondary danger" onClick={() => { const c = found.company; setFound(null); setText(''); onImport(c); }} data-import-confirm>Replace my company</button>
        <button type="button" className="v4-secondary" onClick={() => setFound(null)}>Cancel</button>
      </div>
    </div>}
  </details>;
}

/** Settings › This device: saves protected from cleanup, offline play, and how to install. */
export function DeviceStatus() {
  const [persist, setPersist] = useState<Persistence | null>(null);
  const [offline, setOffline] = useState<OfflineStatus | null>(null);
  const install = useInstallAvailable();
  const standalone = isStandalone();
  useEffect(() => {
    let live = true;
    void persistenceStatus().then(p => { if (live) setPersist(p); });
    void offlineStatus().then(o => { if (live) setOffline(o); });
    return () => { live = false; };
  }, []);
  const askAgain = async () => { await requestPersistence(navigator.storage); setPersist(await persistenceStatus()); };
  const partly = offline?.artCached != null && offline.artTotal != null && offline.artCached < offline.artTotal;
  const offlineText = offline === null ? '…' : !offline.ready ? 'after the next visit online'
    : partly ? `partly (art ${offline.artCached!.toLocaleString('en-US')} of ${offline.artTotal!.toLocaleString('en-US')} saved)` : 'yes';
  return <section className="v1p-card v1p-device" aria-label="This device" data-device-status>
    <h3 className="v1p-h">This device</h3>
    <dl>
      <div><dt>Saves protected from cleanup</dt><dd data-persisted={persist ?? ''}>{persist === null ? '…' : persist === 'yes' ? 'yes' : persist === 'no' ? 'no' : 'not supported here'}</dd></div>
      <div><dt>Plays offline</dt><dd data-offline>{offlineText}</dd></div>
      <div><dt>Installed</dt><dd>{standalone ? 'yes' : 'no'}</dd></div>
    </dl>
    {persist === 'no' && <><p className="v4-muted small">The browser may clear site data when the phone runs short of space. Installing the game to your home screen usually protects it; a save code (above) always does.</p>
      <div className="v1p-row"><button type="button" className="v4-secondary" onClick={() => void askAgain()} data-persist-ask>Ask the browser again</button></div></>}
    {!standalone && install && <button type="button" className="v4-secondary" onClick={() => void promptInstall()} data-install>Install the game</button>}
    {!standalone && !install && isIos() && <p className="v4-muted small">To install on iPhone or iPad: tap Share, then “Add to Home Screen”.</p>}
  </section>;
}
