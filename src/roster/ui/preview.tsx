// S5, dev only (not a Vite build input): the roster screens over H1's engine, live. `?view=card|smith|training|evolution`.
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Blacksmith, EvolutionPicker, TrainingScreen, UnitCard, engineRosterActions } from './index';
import { sampleRoster } from './sample';

const view = new URLSearchParams(location.search).get('view') ?? 'card';
function App() {
  const [r, setR] = useState(sampleRoster);
  let cur = r;
  const actions = engineRosterActions(() => cur, next => { cur = next; setR(next); });
  return <main style={{ display: 'grid', gap: 12 }}><h1 style={{ margin: 0, color: '#f4ead6', font: '800 1rem system-ui' }}>Roster preview</h1>
    {view === 'card' && <><UnitCard roster={r} id="h2" onGear={() => {}} headingLevel={2} /><UnitCard roster={r} id="m2" onEvolve={() => {}} headingLevel={2} /></>}
    {view === 'smith' && <Blacksmith roster={r} actions={actions} selected={r.gear.find(g => g.id === 'audit_gloves')?.uid} />}
    {view === 'training' && <TrainingScreen roster={r} actions={actions} />}
    {view === 'evolution' && <EvolutionPicker roster={r} id="m2" actions={actions} />}
  </main>;
}
createRoot(document.getElementById('root')!).render(<App />);
