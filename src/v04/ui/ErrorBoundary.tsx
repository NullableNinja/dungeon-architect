import { Component, type ReactNode } from 'react';
import { V04_SAVE_KEY } from '../engine/save';
import { writeBackup } from './saveSlot';

/** Last-resort safety net: an unexpected crash shows a recovery screen instead of a blank page (review C1). */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  private backupAndReset = () => {
    try {
      const raw = window.localStorage.getItem(V04_SAVE_KEY);
      if (raw) writeBackup(window.localStorage, raw); // v0.9.2 R-004: the newest 3 are kept (these used to pile up until the quota was full)
      window.localStorage.removeItem(V04_SAVE_KEY);
    } catch { /* storage unavailable: reload anyway */ }
    window.location.reload();
  };
  render() {
    if (!this.state.error) return this.props.children;
    return <main className="v4-app"><div className="v4-content"><div className="v4-locked-card" role="alert">
      <h2>The dungeon tripped over its own paperwork</h2>
      <p>Something went wrong: {this.state.error.message}</p>
      <p>Your save is untouched. Try reloading first. If it keeps happening, back up the save and start a fresh company (the backup stays on this device).</p>
      <button type="button" className="v4-primary" onClick={() => window.location.reload()}>Reload</button>
      <button type="button" className="v4-secondary danger" onClick={this.backupAndReset}>Back up save and start fresh</button>
    </div></div></main>;
  }
}
