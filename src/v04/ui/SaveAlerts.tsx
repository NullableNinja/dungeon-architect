import { useEffect, useMemo, useRef, useState } from 'react';
import { useDialogFocus } from './focus'; // v1.0 W5 R-033
import { BACKUP_KEEP, backupList, type BackupEntry } from './saveSlot';
import './v092-saves.css';

/**
 * v0.9.2 R-001: shown while another tab owns the company. It covers the app (taps behind it would play a company this
 * tab can no longer save). At start-up it stays invisible for a moment, so the brief lock hand-over of a reload
 * doesn't flash it.
 */
export function TabLockSheet({ onUseHere, delayMs = 400 }: { onUseHere: () => void; delayMs?: number }) {
  const [shown, setShown] = useState(delayMs <= 0);
  useEffect(() => { if (shown) return; const t = window.setTimeout(() => setShown(true), delayMs); return () => window.clearTimeout(t); }, [shown, delayMs]);
  const card = useRef<HTMLDivElement>(null), use = useRef<HTMLButtonElement>(null); // v1.0 W5 R-033: take and trap focus
  useDialogFocus(shown, card, use);
  return <div className={`v92-tab-lock${shown ? ' shown' : ''}`} data-tab-lock>
    {shown && <div className="v92-tab-lock-card" role="alertdialog" aria-modal="true" aria-labelledby="v92-tab-lock-title" ref={card}>
      <h2 id="v92-tab-lock-title">This company is open in another tab</h2>
      <p>Only one tab can run the company at a time, so nothing you do here is saved. Play on in the other tab, or move the company here.</p>
      <button type="button" className="v4-primary v4-big" ref={use} onClick={onUseHere}>Use it here</button>
      <p className="v4-muted small">The other tab stops saving and shows this notice instead.</p>
    </div>}
  </div>;
}

/** v0.9.2 R-004 (VERA-09): a failed save write stays on screen until a write succeeds (it used to be a 2.6 s toast). */
export function SaveFailedBanner({ error, onFreeSpace }: { error: string; onFreeSpace: () => void }) {
  return <div className="v4-banner v92-save-failed" role="alert" data-save-failed>
    <b>Progress isn’t being saved on this device</b> ({error}). Keep this tab open: your company is safe here until there is room.
    <button type="button" className="v4-secondary" onClick={onFreeSpace}>Free up space and save</button>
  </div>;
}

const when = (at: number) => (at > 0 ? new Date(at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'by an older version');
/** v0.9.2 R-004 (REX-09): the backups kept on this device (newest 3), each restorable from Settings. */
export function BackupRestore({ storage, onRestore }: { storage: Storage; onRestore: (b: BackupEntry) => void }) {
  const list = useMemo(() => { try { return backupList(storage); } catch { return []; } }, [storage]);
  if (!list.length) return null;
  return <section className="v92-backups" aria-label="Saved backups">
    <h3>Backups on this device</h3>
    <p className="v4-muted small">Made when you start a new company, restore a backup, or recover from a crash. The newest {BACKUP_KEEP} are kept.</p>
    {list.map(b => <div key={b.key} className="v92-backup">
      <span><b>{b.summary ?? 'Unreadable backup'}</b><small>Saved {when(b.at)}</small></span>
      <button type="button" className="v4-secondary" disabled={!b.summary} onClick={() => onRestore(b)}>Restore</button>
    </div>)}
  </section>;
}
