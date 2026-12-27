// v1.0 polish (R-026, PRIYA-06): the shift report card and the hook that keeps the shift (shift.ts). The card is a
// Package D 07 popup (focus taken, trapped and returned; Back and Escape close it; it holds battles and the Auto-continue
// countdown like any drawer) and it only opens when the app is calm: no raid, no statement, no other sheet, and its turn
// in the guidance queue (src/v04/ui/guide/queue.ts), so it never stacks on the away sheet, a memo, a tour or an explainer.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { localDateKey } from '../../engine/daily';
import { abbreviate } from '../../engine/format';
import { uxNextTask } from '../ux2/nowSteps'; // H1 h1-028: nextTask, the one ranking (GO, Now, What-next), batched as Now
import { durationText } from '../juice/playStats';
import { Ledger, Sheet, Stamp } from '../paper';
import { Popup } from '../shell/Popup'; // Package D prototype 07
import { useCues } from '../juice/sfx';
import { clockOut, dueReport, fileReport, hideShift, openShift, readShiftStore, SHIFT_BEAT_MS, trackShift, writeShiftStore, type MomentKind, type ShiftReport, type ShiftStore } from './shift';

const storage = () => { try { return typeof window === 'undefined' ? undefined : window.localStorage; } catch { return undefined; } };
const visible = () => typeof document === 'undefined' || document.visibilityState !== 'hidden';
/** Writes coalesce to one every this many ms while playing (a hide or Clock out writes at once). */
const WRITE_MS = 2000;

/**
 * Keep the shift for `company` while this tab runs it (`live`): open/resume on mount and on every return to the app,
 * mark it hidden when the app goes to the background, note gold and big moments as the company changes. Returns the
 * report due now (null when none), `file` to mark it read, and `clockOut` (true when the shift had something to report).
 */
export function useShift(company: CompanyState, live: boolean): { report: ShiftReport | null; file: () => void; clockOut: () => boolean; /** v1.0 UX pass 2 (#15) */ startedAt: number | null } {
  const store = useRef<ShiftStore | null>(null);
  const latest = useRef(company); latest.current = company;
  const [report, setReport] = useState<ShiftReport | null>(null);
  const timer = useRef(0);
  const save = useCallback(() => { window.clearTimeout(timer.current); timer.current = 0; if (store.current) writeShiftStore(storage(), store.current); }, []);
  useEffect(() => {
    if (typeof window === 'undefined' || !live) return;
    const open = () => { store.current = openShift(readShiftStore(storage()), latest.current, Date.now()); save(); setReport(dueReport(store.current, latest.current)); };
    const hide = () => { store.current = hideShift(store.current ?? readShiftStore(storage()), Date.now()); save(); };
    open();
    const vis = () => (visible() ? open() : hide());
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pagehide', hide);
    const beat = window.setInterval(() => {
      const cur = store.current?.current;
      if (!visible() || !cur) return;
      store.current = { ...store.current!, current: { ...cur, lastSeen: Date.now(), hiddenAt: null } };
      save();
    }, SHIFT_BEAT_MS);
    return () => { document.removeEventListener('visibilitychange', vis); window.removeEventListener('pagehide', hide); window.clearInterval(beat); save(); };
  }, [live, save]);
  useEffect(() => {
    const s = store.current;
    if (!live || !s?.current) return;
    const next = trackShift(s.current, company, Date.now());
    store.current = { ...s, current: visible() ? { ...next, hiddenAt: null } : next };
    if (!timer.current) timer.current = window.setTimeout(save, WRITE_MS);
  }, [company, live, save]);
  const file = useCallback(() => { if (store.current) { store.current = fileReport(store.current); save(); } setReport(null); }, [save]);
  const out = useCallback(() => {
    const r = clockOut(store.current ?? readShiftStore(storage()), latest.current, Date.now());
    store.current = r.store; save();
    return r.reported;
  }, [save]);
  return { report, file, clockOut: out, startedAt: store.current?.current?.startedAt ?? null };
}

const MOMENT_STAMP: Record<MomentKind, string> = { promotion: 'Promoted', clear: 'Cleared', merge: 'Merged', win: 'Approved' };
/** The card. `company` is the company now, for the next step (read when the card opens). */
export function ShiftReportCard({ report, company, open, onClose }: { report: ShiftReport; company: CompanyState; open: boolean; onClose: () => void }) {
  // The next step is read once, when the card opens (not on every tick while it is up).
  const next = useMemo(() => (open ? uxNextTask(company, Date.now(), localDateKey(new Date()), 1)[0] ?? null : null), [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useCues(open ? `shift:${report.startedAt}` : null, [[0, 'paper_rustle'], [200, 'stamp']]);
  const length = Math.max(0, report.endedAt - report.startedAt);
  const rows = [
    { label: 'Raids won', value: String(report.won), tone: report.won ? 'gain' as const : undefined },
    { label: 'Raids lost', value: String(report.lost) },
    { label: 'Gold earned', value: `+${abbreviate(report.gold)}`, tone: report.gold > 0 ? 'gain' as const : undefined },
    ...(report.downed > 0 ? [{ label: 'Heroes downed', value: String(report.downed) }] : []),
  ];
  // Package D prototype 07: a popup on the 'shift' turn V04App holds; one action, Back closes it too.
  return <Popup id="shift-report" open={open} onBack={onClose} title="Shift report" label="Shift report" className="v1p-shift-card"
    actions={<button type="button" className="ds-btn ds-btn--primary ds-press v1p-shift-go" onClick={onClose}>Close report</button>}>
    <Sheet kind="report" title="Shift summary" className="v1p-shift" meta={[['Time on shift', durationText(length)], ['Filed by', 'Payroll']]}
      stamp={<span className="v8-stamp-slam"><Stamp text={report.best ? MOMENT_STAMP[report.best.kind] : 'Filed'} tone={report.best ? 'approved' : 'pending'} /></span>}>
      {report.best && <p className="v1p-shift-best" data-moment={report.best.kind}><b>On the record</b> {report.best.text}.</p>}
      <Ledger rows={rows} />
      {next && <p className="v1p-shift-next" data-next={next.id}><b>For next shift</b> {next.text}<small>{next.free ? 'Free' : next.cost} · {next.why}</small></p>}
    </Sheet>
  </Popup>;
}
