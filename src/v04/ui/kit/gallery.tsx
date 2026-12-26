// Dev-only entry for the kit gallery (K1). Vite's dev server serves this file at /src/v04/ui/kit/gallery.html; the
// production build only bundles the root index.html, so none of this ships. It loads the same global CSS as src/main.tsx.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../v04.css';
import '../v05.css';
import '../v06.css';
import '../paper.css';
import '../v09.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-900.css';
import '@fontsource/caveat-brush/latin-400.css';
import '@fontsource/patrick-hand/latin-400.css';
import '../theme09.css';
import '../system/system.css';
import '../v1-screens.css';
import '../v1-polish.css';
import '../a11y/a11y.css';
import '../ux2/ux2.css';
import '../shell/v2-shell.css';
import { KitGallery, KIT_SCREENS, type KitScreen } from './KitGallery';

const want = new URLSearchParams(location.search).get('screen');
const screen: KitScreen = (KIT_SCREENS as readonly string[]).includes(want ?? '') ? want as KitScreen : 'parts';
createRoot(document.getElementById('root')!).render(<StrictMode><KitGallery screen={screen} /></StrictMode>);
