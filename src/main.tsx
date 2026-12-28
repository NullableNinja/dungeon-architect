import { PREVIEW } from './previewIsolation'; // doc 78 §6: Tommy's preview build keeps its own save (must load first)
import { setOddsBudget } from './v04/engine/odds';
import { featureOn } from './v04/engine/features';
import { setTaskSource } from './v04/engine/nextTask'; // H1 h1-027: a lazily registered GO task source
import { registerStarRefill } from './v04/engine/staffing'; // S3: the flatHires refill after Bring your stars
import { loadLadderFirms } from './v04/engine/rivalLadderFirmStore'; // C2: the rival ladder's firms, fetched only while the switch is on
import { actsFilterTask, actsGoTask } from './v04/engine/acts/sync'; // C3 // H1 h1-027: a lazily registered GO task source
import { loadNames2 } from './v04/engine/names2Hook'; // names2: its own chunk, loaded before the first render when on
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { V04App } from './v04/ui/V04App';
import { ErrorBoundary } from './v04/ui/ErrorBoundary';
import { RewardHost } from './v04/ui/reward/RewardHost'; // v0.8 WP-06 (v1.0 W8: the reveal is its own chunk)
import { JuiceRoot } from './v04/ui/juice/YourStats'; // v1 juice R-067: the local session counter
import { listenForInstall, registerServiceWorker } from './v04/ui/platform/pwa'; // v1.0 W8: offline and install
import './v04/ui/v04.css';
import './v04/ui/v05.css';
import './v04/ui/v06.css';
// v0.8 Paper Material (art direction §2, §4): loaded last so it restyles every earlier sheet in place.
import './v04/ui/paper.css';
// v0.9 decisions (docs/38): Fine-Tuning row, header tap targets, Leave memo, Case Files binder art. Tokens at its top.
import './v04/ui/v09.css';
// v0.9 theme (docs/37): the Infernal Desk. Fonts are bundled from npm (no network fetch); the token sheet loads last.
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-900.css';
import '@fontsource/caveat-brush/latin-400.css';
import '@fontsource/patrick-hand/latin-400.css';
import '@fontsource/architects-daughter/latin-400.css';
import './v04/ui/theme09.css';
// Package D (docs/proposals/pkg-D): the component system on the theme's tokens. It replaces older rules; never layers.
import './v04/ui/system/system.css';
// v1.0 W6 (docs/43 C8, docs/45): the screens that only took the theme through tokens, redesigned in its own language.
import './v04/ui/v1-screens.css';
// v1.0 polish (docs/43 W1/W3/W4/W5): the shift report, headlines, Tips & memos, the compact Dungeons header and small fixes.
import './v04/ui/v1-polish.css';
// v1.0 W5 (docs/47): accessibility and readability on the theme's tokens (readable font, contrast, ring patterns, zoom).
import './v04/ui/a11y/a11y.css';
// v1.0 UX pass 2 (20261225-claude-v1-ux-001): the Big Call, fight panel, loss pause, stop cue and C3 papercuts. Loaded last.
import './v04/ui/ux2/ux2.css';

/** v0.4 Monster Crew (DEC-037). The v0.3 app in ./App stays in the repo for its tests but no longer ships. */
const root = document.getElementById('root');
if (!root) throw new Error('Missing application root');
setOddsBudget(0); // H1 h1-020 (the lead's perf ruling): odds never block a paint; the rest runs in idle time
// v1 E9 leapfrog: GO's Market Research clearance and ladder-trip rows (H1's contract), loaded only while the switch is on.
// C3 acts (docs/90): one source composed of leapfrog's row (dropped while Act 1 keeps the Tavern closed) and the acts' own
// side preference. Acts off: exactly leapfrog's source, as before.
if (featureOn('acts')) {
  setTaskSource(c => actsFilterTask(c, null) ?? actsGoTask(c));
  if (featureOn('leapfrog')) void import('./v04/engine/leapfrogGo').then(m => setTaskSource(c => actsFilterTask(c, m.leapfrogGo(c)) ?? actsGoTask(c)));
} else if (featureOn('leapfrog')) void import('./v04/engine/leapfrogGo').then(m => setTaskSource(m.leapfrogGo));
void loadLadderFirms(); // a no-op unless rivalLadder is on (preview), so the catalog is ready before the Tavern opens
// Redesign C (docs/98): its CSS is scoped to html[data-redesign-c], set here while the switch is on.
if (featureOn('redesignC')) document.documentElement.dataset.redesignC = '';
const render = () => createRoot(root).render(<StrictMode><ErrorBoundary><V04App /><RewardHost /><JuiceRoot /></ErrorBoundary></StrictMode>);
// names2 (preview only until it ships): load the name pools first, so every party and recruit is named from them.
// H1 h1-040: building levels' table is a lazy chunk; while the switch is on it loads before the first save is read
// (repair grandfathers a pre-switch save from it), so nothing renders without it. Off: never loaded.
const before: Promise<unknown>[] = [];
if (featureOn('names2')) before.push(loadNames2());
if (featureOn('buildingLevels')) before.push(import('./v04/engine/buildings'));
// I2 (restored by I1, the lead's order; lost in the v0.36.5 resolution): K1's Expand sections, the Town levels and the
// Blacksmith chest cap register once the lazy table is in (S3's gates register inside buildings.ts since v0.36.5).
if (featureOn('buildingLevels')) before.push(Promise.all([import('./v04/engine/buildings'), import('./v04/ui/kit/expand/fromEngine')]).then(([BL, X]) => X.registerBuildingsEngine(BL)));
// S3 (the lead, 2026-12-28): with flatHires, H1's "Bring your stars" refills the desks the stars left with free commons.
if (featureOn('flatHires')) before.push(import('./v04/engine/refill').then(m => registerStarRefill(m.refillStarDesks)));
if (before.length) void Promise.allSettled(before).finally(render); else render();
// v1.0 W8 (docs/46_PLATFORM.md): the service worker exists only in built output (dist/sw.js), so dev never registers it.
if (import.meta.env.PROD && !PREVIEW) { listenForInstall(); void registerServiceWorker(); } // no service worker in the preview
