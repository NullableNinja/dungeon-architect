// S5, dev only (not a Vite build input): the district over Q2's model, ticking 4× a second. `?view=fresh|mid|late|away|beat`.
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { advance, buyLevels, freshEnterprise, hireSupervisor, startBatch, type EnterpriseState } from '../sim/economy';
import { District, WelcomeBack, awayFromSim, fromSim, simActions, type AwayView, type BuyMode } from './index';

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
  if (view === 'beat') { s = freshEnterprise(); s = { ...s, cash: 1e6 }; s = must(buyLevels(s, 'biz1', 23)); }
  return s;
}
function Live() {
  const view = new URLSearchParams(location.search).get('view') ?? 'fresh';
  const [first] = useState(() => (view === 'away' ? awayFromSim(seeded('mid'), 11.5 * 3600) : null));
  const [s, setS] = useState(() => first?.state ?? seeded(view)); const [mode, setMode] = useState<BuyMode>(1);
  const [away, setAway] = useState<AwayView | null>(first?.view ?? null);
  const cur = useRef(s); cur.current = s;
  useEffect(() => { const t = setInterval(() => setS(x => advance(x, 0.25).state), 250); return () => clearInterval(t); }, []);
  return <><District view={fromSim(s, mode)} act={simActions(() => cur.current, setS)} mode={mode} onMode={setMode} />
    {away && <WelcomeBack away={away} onClose={() => setAway(null)} />}</>;
}
createRoot(document.getElementById('root')!).render(<Live />);
