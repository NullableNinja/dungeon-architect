import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import './board.css';
import './mobile.css';
import './encounter.css';
import './treasure.css';
import './expedition.css';
import './operations.css';
import './v03.css';

const root = document.getElementById('root');

if (!root) throw new Error('Missing application root');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
import './native.css';
import './route.css';
