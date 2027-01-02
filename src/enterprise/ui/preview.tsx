// S5, dev only (not a Vite build input): the district over H1's engine (docs/105), re-read 4× a second. `?view=fresh|mid|late|away|beat`.
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ENTERPRISE, buyLevels, freshEnterprise, hireSupervisor, startBatch, type EnterpriseState } from '../sim/economy';
import { District, WelcomeBack, awayFromEngine, engineActions, fromEngine, type AwayView, type BuyMode } from './index';
import type { Enterprise } from '../engine/types';

function seeded(view: string): EnterpriseState {
  let s = freshEnterprise();
  if (view === 'fresh') return s;
  s = { ...s, cash: 5e6 };
  const must = (r: ReturnType<typeof buyLevels>) => (r.ok ? r.state : s);
  s = must(buyLevels(s, 'biz1', 30)); s = must(hireSupervisor(s, 'biz1'));
  s = must(buyLevels(s, 'biz2', 20)); s = must(hireSupervisor(s, 'biz2'));
  s = must(buyLevels(s, 'biz3', 12)); s = must(startBatch(s, 'biz3'));
  s = must(buyLevels(s, 'biz4', 3));
  if (view === 'late') s = { ...s, cash: s.cash + 4e9, earned: 4e9 };
  if (view === 'huge') s = { ...s, cash: 2.7e45, earned: 3.1e45 }; // Q2-124: long names up to quattuordecillion
  if (view === 'offer') s = { ...s, earned: ENTERPRISE.investorAt * 3 }; // the first offer exists, not yet worth it
  if (view === 'beat') { s = freshEnterprise(); s = { ...s, cash: 1e6 }; s = must(buyLevels(s, 'biz1', 23)); }
  return s;
}
function Live() {
  const view = new URLSearchParams(location.search).get('view') ?? 'fresh';
  const t0 = useRef(Date.now()).current;
  const [first] = useState(() => (view === 'away' ? awayFromEngine({ v: 1, econ: seeded('mid'), lastSettled: t0 - 11.5 * 3600_000, seq: 0 }, t0) : null));
  const [s, setS] = useState<Enterprise>(() => first?.state ?? { v: 1, econ: seeded(view), lastSettled: t0, seq: 0 }); const [mode, setMode] = useState<BuyMode>(1);
  const [away, setAway] = useState<AwayView | null>(first?.view ?? null);
  const [now, setNow] = useState(t0);
  const cur = useRef(s); cur.current = s;
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  return <><District view={fromEngine(s, mode, now)} act={engineActions(() => cur.current, setS)} mode={mode} onMode={setMode} />
    {away && <WelcomeBack away={away} onClose={() => setAway(null)} />}</>;
}
createRoot(document.getElementById('root')!).render(<Live />);
