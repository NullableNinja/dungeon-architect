// Dev-only harness for the M6 world map (not a build input). `?state=busy|idle|saves`: the stub with runs in progress
// (default), the stub at rest, a new save's town with places locked (`early`), or this browser's real mode saves.
// `?journal=0` hides the journal book; `?journal=empty` gives it no threads. `?closed=guild,roster` leaves those modes unmounted.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { World, WorldMap } from './WorldMap';
import { stubPlaces, type WorldMode } from './places';
import { stubJournal } from './threads';

const q = new URLSearchParams(location.search);
const closed = new Set((q.get('closed') ?? '').split(',').filter(Boolean));
const MODES: WorldMode[] = ['defense', 'expedition', 'enterprise', 'guild', 'roster'];
function Dev() {
  const [opened, setOpened] = useState<string | null>(null);
  const open = Object.fromEntries(MODES.filter(m => !closed.has(m)).map(m => [m, () => setOpened(m)]));
  if (opened) return <p style={{ color: '#f6ecd9', padding: 16 }}>Opened {opened}. <button type="button" onClick={() => setOpened(null)}>Back to the map</button></p>;
  const state = q.get('state') ?? 'busy', j = q.get('journal');
  const journal = j === '0' ? undefined : j === 'empty' ? [] : stubJournal();
  return state === 'saves' ? <World kv={localStorage} open={open} />
    : <WorldMap places={stubPlaces(state === 'idle' ? 'idle' : state === 'early' ? 'early' : 'busy')} open={open} journal={journal} gold={1280} fresh={state === 'busy' ? ['guild'] : []} />;
}
createRoot(document.getElementById('root')!).render(<StrictMode><Dev /></StrictMode>);
