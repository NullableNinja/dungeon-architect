// S2 (Q3 perf budget, the lead: "Back to the dungeon" under 150 ms at 4× CPU): what sits under the board mounts in the
// task after the board's first commit, so the page's mount is two tasks, not one. Its height is held meanwhile, so the
// board doesn't resize when it lands.
import { useEffect, useState, type ReactNode } from 'react';

export function Later({ children, hold, defer }: { children: ReactNode; /** px held until it mounts */ hold: number; /** wait only on this mount (the board is staged) */ defer: boolean }) {
  const [ready, setReady] = useState(!defer);
  useEffect(() => { if (ready) return; const id = window.setTimeout(() => setReady(true), 0); return () => window.clearTimeout(id); }, [ready]);
  return ready ? <>{children}</> : <div aria-hidden="true" style={{ minHeight: hold, flex: 'none' }} />;
}
