// Dev-only harness for the M7 region screen (not a build input), on the stand-in region (./stub) until H1's src/regions
// engine lands. `?cash=<Revenue>` sets the wallet (e.g. 6e8 for a short wallet); `?open=1` opens Boiler Yard's quote.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Regions } from './Regions';
import { stubQuote, stubRegion } from './stub';
import type { RegionView } from './types';

const q = new URLSearchParams(location.search);
function Dev() {
  const [view, setView] = useState<RegionView>(() => { const v = stubRegion(); const cash = Number(q.get('cash')); return cash ? { ...v, you: { ...v.you, cash } } : v; });
  return <Regions view={view} quoteFor={id => (id === 'boilers' ? stubQuote() : null)}
    onAcquire={(id, kept) => setView(v => ({ ...v, you: { ...v.you, cash: v.you.cash - stubQuote().cost }, districts: v.districts.map(d => (d.id === id ? { ...d, status: 'owned', kept } : d)) }))} />;
}
createRoot(document.getElementById('root')!).render(<StrictMode><Dev /></StrictMode>);
if (q.get('open')) setTimeout(() => document.querySelector<HTMLButtonElement>('[data-district="boilers"] button')?.click(), 300);
