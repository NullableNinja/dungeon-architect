/** K1, M1 shell: the isolated entry (shift.html). Nothing here is imported by the live game, and nothing of the live game's shell is mounted. */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
