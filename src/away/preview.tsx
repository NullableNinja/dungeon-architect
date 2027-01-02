// S5, dev only (not a Vite build input): the Welcome-back card with every kind of line.
import { createRoot } from 'react-dom/client';
import { AwayCard } from './AwayCard';
import { awayLines } from './awaySummary';

const lines = awayLines({ defense: { inProgress: { lap: 3, laps: 5 } }, expedition: { inProgress: null }, guild: null, enterprise: { earned: 2.7e27, capped: true, capHours: 8 } });
const guild = { mode: 'guild' as const, label: 'Guild', text: 'party home · +340 Gold, +2 thread waiting at the Guild Hall' };
const all = new URLSearchParams(location.search).get('lines') !== '3';
createRoot(document.getElementById('root')!).render(<main style={{ display: 'grid', gap: 12 }}><h1 style={{ margin: 0, color: '#f4ead6', font: '800 1rem system-ui' }}>The Town</h1>
  <AwayCard lines={all ? [guild, ...lines] : lines} awayMs={11.5 * 3600_000} onClose={() => {}} /></main>);
