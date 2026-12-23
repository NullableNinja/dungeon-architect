/**
 * v1 juice R-067: "Your stats" in Settings, the private local play counters (playStats.ts), with a Reset. These never
 * leave the device. JuiceRoot starts the session counter once at the app root.
 */
import { useEffect, useState } from 'react';
import { currentStats, durationText, raidsPerSession, resetPlayStats, startPlayStats, type PlayStats } from './playStats';
import './juice.css';

export function YourStats() {
  const [s, setS] = useState<PlayStats>(() => currentStats());
  const [confirm, setConfirm] = useState(false);
  const rows: [string, string][] = [
    ['Sessions', String(s.sessions)],
    ['Raids this session', String(s.raidsThisSession)],
    ['Raids per session', raidsPerSession(s).toLocaleString('en-US')],
    ['Raids played', String(s.raids)],
    ['Play time', durationText(s.playMs)],
    ['First dungeon clear', s.firstClearPlayMs === null ? 'not yet' : `after ${durationText(s.firstClearPlayMs)} of play`],
  ];
  return <details className="jc-stats" data-your-stats>
    <summary>Your stats</summary>
    <p className="v4-muted small">Kept on this device only. Never sent anywhere.</p>
    <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    {confirm
      ? <div className="jc-stats-actions"><button type="button" className="v4-secondary danger" onClick={() => { setS(resetPlayStats()); setConfirm(false); }} data-stats-reset-confirm>Reset the counters</button>
        <button type="button" className="v4-secondary" onClick={() => setConfirm(false)}>Keep them</button></div>
      : <button type="button" className="v4-secondary" onClick={() => setConfirm(true)} data-stats-reset>Reset</button>}
  </details>;
}

/** Mounted once at the app root: counts sessions and play time (R-067). Renders nothing. */
export function JuiceRoot() {
  useEffect(() => startPlayStats(), []);
  return null;
}
