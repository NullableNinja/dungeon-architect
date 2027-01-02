// S5, dev only (not a Vite build input): the paper journal over H1's world engine. `?at=start|mid|late|empty`.
import { createRoot } from 'react-dom/client';
import { journal, newWorld, type WorldFacts } from '../engine/world';
import { JournalPaper } from './JournalPaper';
import { threadsOf } from './threads';

const at = new URLSearchParams(location.search).get('at') ?? 'mid';
const f = (n: number): WorldFacts => ({
  defense: { exists: true, clears: n >= 1 ? 1 : 0, threat: n >= 2 ? 3 : 0, inProgress: null },
  expedition: { exists: n >= 1, trips: n, clears: n >= 1 ? 1 : 0, bestDay: n >= 2 ? 30 : 12, inProgress: null },
  guild: { exists: n >= 1, sorties: n >= 1 ? 1 : 0, endlessBest: n >= 2 ? 11 : 3, away: null, returned: n >= 1 },
  enterprise: { exists: n >= 2, open: n >= 2 ? 4 : 0, restarts: n >= 2 ? 1 : 0, revenue: 0 },
  roster: { exists: true, heroLevel: n >= 2 ? 6 : 2, heroes: 4, monsters: 3 },
});
const threads = at === 'empty' ? [] : threadsOf(journal(f(at === 'start' ? 0 : at === 'late' ? 2 : 1), newWorld()));
createRoot(document.getElementById('root')!).render(<main><h1 style={{ margin: 0, color: '#f4ead6', font: '800 1rem system-ui' }}>Map</h1><JournalPaper threads={threads} onClose={() => {}} /></main>);
