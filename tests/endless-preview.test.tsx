// @vitest-environment jsdom
// E2 · the preview-only early unlock (doc 78 §6): in Tommy's preview build a fresh company can open the Endless
// Dungeon before the Dungeon 3 clear, with a starter Overtime ticket, and play a floor. Never in the real game.
import { act as reactAct, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { postOf } from '../src/v04/engine/dungeon';
import { endlessOpen, openEndless, openEndlessEarly, postToEndless, repairEndless } from '../src/v04/engine/endless';
import { clockIn, playFloor, autoPick, runInProgress, runTickets } from '../src/v04/engine/endless/run';
import { EndlessScreen } from '../src/v04/ui/endless/EndlessScreen';
import type { Act } from '../src/v04/ui/act';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
beforeEach(() => setFeature('endless', true));
afterEach(() => setFeature('endless', null));

describe('engine: open early', () => {
  it('a fresh company opens early with a starter ticket and can play Overtime on its own crew', () => {
    const fresh = newCompany('e2-preview', 0);
    expect(endlessOpen(fresh)).toBe(false);
    expect(() => openEndless(fresh, 0)).toThrow(/Dungeon 3 clear/);
    let c = openEndlessEarly(fresh, 0);
    expect(c.endless).toMatchObject({ early: true });
    expect(endlessOpen(c)).toBe(true);
    expect(runTickets(c, 0)).toBe(1);
    const uid = c.monsters.find(m => !postOf(c, m.uid))?.uid ?? c.monsters[0]!.uid;
    c = postToEndless(c, uid, { kind: 'boss', gate: 'final' });
    c = clockIn(c, 0);
    expect(runInProgress(c)).toBe(true);
    c = playFloor(autoPick(c));
    expect(c.endless!.farm!.run!.log.length).toBe(1);
    expect(repairEndless(c).endless!.early).toBe(true); // a reload keeps it open
  });
  it('switch off: nothing opens, early or not', () => {
    setFeature('endless', false);
    expect(() => openEndlessEarly(newCompany('e2-preview-off', 0), 0)).toThrow();
  });
});

describe('screen: only the preview build offers it', () => {
  let live: CompanyState;
  function H({ preview }: { preview: boolean }) {
    const [c, setC] = useState(newCompany('e2-preview-ui', 0));
    live = c;
    const act: Act = fn => setC(p => fn(p));
    return <EndlessScreen company={c} act={act} onClose={() => undefined} preview={preview} />;
  }
  const mount = (preview: boolean) => { const host = document.createElement('div'); document.body.append(host); const root = createRoot(host); reactAct(() => root.render(<H preview={preview} />)); return { host, done: () => { reactAct(() => root.unmount()); host.remove(); } }; };
  it('preview: "Open it early" opens it, and the home says "Preview: unlocked early"', () => {
    const m = mount(true);
    reactAct(() => { m.host.querySelector<HTMLButtonElement>('[data-endless-open-early]')!.click(); });
    expect(live.endless?.early).toBe(true);
    expect(m.host.querySelector('[data-endless-stage]')).not.toBeNull();
    expect(m.host.textContent).toContain('Preview: unlocked early');
    m.done();
  });
  it('real game: locked, no early button', () => {
    const m = mount(false);
    expect(m.host.textContent).toMatch(/Dungeon 3 clear/);
    expect(m.host.querySelector('[data-endless-open-early]')).toBeNull();
    m.done();
  });
});
