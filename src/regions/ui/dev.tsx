// Dev-only harness for the M7 region screen (not a build input), on the stand-in region (./stub) until H1's src/regions
// engine lands. `?cash=<Revenue>` sets the wallet (e.g. 6e8 for a short wallet); `?open=1` opens the fourth district's quote.
// `?embedded=1`: the tab variant under a stand-in host header and live line (as K1's District screen hosts it).
// `?live=1`: RegionsLive on H1's engine, with a company strong enough to have overtaken the first rival.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Regions } from './Regions';
import { stubQuote, stubRegion } from './stub';
import type { RegionView } from './types';
import { RegionsLive } from './RegionsLive';
import { ENTERPRISE, autoRate, businessIds } from '../../enterprise/sim/economy';
import { newEnterprise, settle } from '../../enterprise/engine/enterprise';
import type { Enterprise } from '../../enterprise/engine/types';

const q = new URLSearchParams(location.search);
function Dev() {
  const [view, setView] = useState<RegionView>(() => { const v = stubRegion(); const cash = Number(q.get('cash')); return cash ? { ...v, you: { ...v.you, cash } } : v; });
  const [said, setSaid] = useState('');
  if (q.get('embedded')) return <main style={{ maxWidth: 480, margin: '0 auto', padding: 10, color: '#f6ecd9', fontFamily: 'system-ui' }}>
    <header><h1 style={{ margin: 0, fontSize: 20 }}>District (host)</h1><p role="status" style={{ margin: '4px 0 10px', fontSize: 13 }}>{said || 'Host live line'}</p></header>
    <Regions embedded view={view} onSay={setSaid} quoteFor={id => (id === 'boilers' ? stubQuote() : null)}
      onAcquire={(id, kept) => setView(v => ({ ...v, you: { ...v.you, cash: v.you.cash - stubQuote().cost }, districts: v.districts.map(d => (d.id === id ? { ...d, status: 'owned', kept } : d)) }))} />
  </main>;
  return <Regions view={view} quoteFor={id => (id === 'boilers' ? stubQuote() : null)}
    onAcquire={(id, kept) => setView(v => ({ ...v, you: { ...v.you, cash: v.you.cash - stubQuote().cost }, districts: v.districts.map(d => (d.id === id ? { ...d, status: 'owned', kept } : d)) }))} />;
}
function Live() {
  const [s, setS] = useState<Enterprise>(() => {
    const base = newEnterprise(Date.now()), r2 = ENTERPRISE.regions[0]!;
    const at = (l: number): Enterprise => ({ ...base, econ: { ...base.econ, cash: r2.acquirePrice * 1.5, ops: Object.fromEntries(businessIds().map(id => [id, { level: l, auto: true, running: true, progress: 0 }])) } });
    let l = 1; while (l < ENTERPRISE.maxLevel && autoRate(at(l).econ) < r2.rival.rate) l++;
    return settle(at(l), Date.now()).state;
  });
  return <RegionsLive state={s} onState={setS} />;
}
createRoot(document.getElementById('root')!).render(<StrictMode>{q.get('live') ? <Live /> : <Dev />}</StrictMode>);
if (q.get('open')) setTimeout(() => document.querySelector<HTMLButtonElement>('[data-district] button')?.click(), 300);
