// S5, dev only (not a Vite build input): the map's Welcome-back cards with every kind of line. `?card=slot|full`.
import { createRoot } from 'react-dom/client';
import { AwayCard } from './AwayCard';
import { WelcomeBackCard } from './WelcomeBackCard';
import { awayLines, type AwayInput } from './awaySummary';
import type { WorldFacts } from '../world/engine/world';

const input: AwayInput = { defense: { inProgress: { lap: 3, laps: 5 } }, expedition: { inProgress: null }, guild: null, enterprise: { earned: 2.7e27, capped: true, capHours: 8 } };
const guild = { mode: 'guild' as const, label: 'Guild', text: 'party home, +340 Gold, +2 thread' };
const facts = { defense: { exists: true, clears: 1, threat: 0, inProgress: { lap: 3, laps: 5 } }, expedition: { exists: true, trips: 1, clears: 0, bestDay: 9, inProgress: null },
  guild: { exists: false, sorties: 0, endlessBest: 0, away: null, returned: false }, enterprise: { exists: true, open: 3, restarts: 0, revenue: 0 },
  roster: { exists: true, heroLevel: 3, heroes: 4, monsters: 3 } } as unknown as WorldFacts;
const card = new URLSearchParams(location.search).get('card') ?? 'slot';
createRoot(document.getElementById('root')!).render(<main style={{ display: 'grid', gap: 12 }}><h1 style={{ margin: 0, color: '#f4ead6', font: '800 1rem system-ui' }}>The Town</h1>
  {card === 'slot' ? <WelcomeBackCard awayMs={11.5 * 3600_000} facts={facts} onClose={() => {}} input={{ ...input, guild: null }} />
    : <AwayCard lines={[guild, ...awayLines(input)]} awayMs={11.5 * 3600_000} onClose={() => {}} />}</main>);
