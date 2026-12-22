import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { V04App } from './v04/ui/V04App';
import './v04/ui/v04.css';

/** v0.4 Monster Crew (DEC-037). The v0.3 app in ./App stays in the repo for its tests but no longer ships. */
const root = document.getElementById('root');
if (!root) throw new Error('Missing application root');
createRoot(root).render(<StrictMode><V04App /></StrictMode>);
