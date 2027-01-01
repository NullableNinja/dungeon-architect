/** K1, M1/M2 shell: the isolated entry (shift.html): the mode picker, then Defense or Expedition. Nothing here is imported by the live game, and nothing of the live game's shell is mounted. */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Root } from './Root';

createRoot(document.getElementById('root')!).render(<StrictMode><Root /></StrictMode>);
