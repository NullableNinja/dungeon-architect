// S5, dev only (not a Vite build input): the four first-time mode cards, for screenshots at 320/390/430.
import { createRoot } from 'react-dom/client';
import { ModeIntro, type ModeId } from './ModeIntro';

const modes: ModeId[] = ['defense', 'expedition', 'enterprise', 'guild'];
createRoot(document.getElementById('root')!).render(<main style={{ display: 'grid', gap: 12 }}><h1 style={{ margin: 0, color: '#f4ead6', font: '800 1rem system-ui' }}>First-time cards</h1>
  {modes.map(m => <ModeIntro key={m} mode={m} onClose={() => {}} />)}</main>);
