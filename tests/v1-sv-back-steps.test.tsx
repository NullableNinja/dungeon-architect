// @vitest-environment jsdom
// K1 Phase 3.1 (one back pattern): the Competitor Analysis mode's steps (the dossier, the Field Agents and applicants
// sheets) sit on the back stack, so the phone's Back, Escape and the GO bar's Back close the top step, not the screen.
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { backStack } from '../src/v04/ui/nav';
import { setFeature } from '../src/v04/engine/features';
import { DossierSheet } from '../src/v04/ui/siteVisit/CompetitorMap';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Site Visit steps on the back stack', () => {
  it('the dossier registers one step; Back closes it', async () => {
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    let closed = 0;
    const before = backStack.size;
    await rAct(async () => root.render(<DossierSheet dept={null} chapter={1} onChoose={() => {}} onClose={() => { closed++; }} />));
    expect(backStack.size).toBe(before + 1);
    await rAct(async () => { backStack.pop(); });
    expect(closed).toBe(1);
    await rAct(async () => root.unmount()); host.remove();
    expect(backStack.size).toBe(before);
  });
  it('the agents and applicants sheets register theirs too', async () => {
    // @ts-ignore -- Node built-ins for reading the source
    const fs = await import('node:fs');
    for (const f of ['FieldAgents.tsx', 'VisitSheets.tsx']) expect(fs.readFileSync(`src/v04/ui/siteVisit/${f}`, 'utf8')).toMatch(/useBack\(true, onClose\); \/\/ K1 Phase 3\.1/);
  });
  it('the lead\'s ruling (docs/43): the in-page backs stay under the GO bar too, labelled by where they go', async () => {
    for (const goBar of [false, true]) {
      setFeature('goBar', goBar);
      const host = document.createElement('div'); document.body.appendChild(host);
      const root = createRoot(host);
      await rAct(async () => root.render(<DossierSheet dept={null} chapter={1} onChoose={() => {}} onClose={() => {}} />));
      expect(host.querySelector('[data-dossier-close]')?.textContent, String(goBar)).toBe('Back to the map');
      await rAct(async () => root.unmount()); host.remove();
    }
    setFeature('goBar', true);
  });
});
