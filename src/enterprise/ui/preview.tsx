// S5, dev only (not a Vite build input): the district over Q2's model, ticking 4× a second. `?view=fresh|mid|late`.
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { advance, buyLevels, freshEnterprise, hireSupervisor, startBatch, type EnterpriseState } from '../sim/economy';
import { District, fromSim, simActions, type BuyMode } from './index';

function seeded(view: string): EnterpriseState {
  let s = freshEnterprise();
  if (view === 'fresh') return s;
  s = { ...s, cash: 5e6 };
  const must = (r: ReturnType<typeof buyLevels>) => (r.ok ? r.state : s);
  s = must(buyLevels(s, 'slime', 30)); s = must(hireSupervisor(s, 'slime'));
  s = must(buyLevels(s, 'grove', 20)); s = must(hireSupervisor(s, 'grove'));
  s = must(buyLevels(s, 'distillery', 12)); s = must(startBatch(s, 'distillery'));
  s = must(buyLevels(s, 'mimic', 3));
  if (view === 'late') s = { ...s, cash: s.cash + 4e9, earned: 4e9 };
  return s;
}
function Live() {
  const view = new URLSearchParams(location.search).get('view') ?? 'fresh';
  const [s, setS] = useState(() => seeded(view)); const [mode, setMode] = useState<BuyMode>(1);
  const cur = useRef(s); cur.current = s;
  useEffect(() => { const t = setInterval(() => setS(x => advance(x, 0.25).state), 250); return () => clearInterval(t); }, []);
  return <District view={fromSim(s, mode)} act={simActions(() => cur.current, setS)} mode={mode} onMode={setMode} />;
}
createRoot(document.getElementById('root')!).render(<Live />);
