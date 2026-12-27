// @vitest-environment jsdom
// v1.0 S3 × E6: the Tavern during the Dungeon 1 walkthrough. The ×1 / ×10 / Max order waits for its beat
// (introAllows 'tavern_bulk'), and a single hire stays in the break room (hireUnplaced) so the walkthrough's
// "Tap the empty room to post X" beat can play. With the walkthrough off, both are as before.
import { act as reactAct, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { postOf } from '../src/v04/engine/dungeon';
import { setEconLiteR6 } from '../src/v04/engine/econ';
import type { Act } from '../src/v04/ui/act';
import { HiringBoard } from '../src/v04/ui/TavernScreen'; // v1.0 S3: monster hiring is the HiringBoard (the Mixer's Recruit; the Tavern is adventurers)
// v0.36.1 (S3): this file tests the legacy Tavern board; Recruit tiers (live from v0.36.1) are tests/s3-recruit-tiers.test.tsx
import { afterAll as afterAllTiers, beforeAll as pinTiersOff } from 'vitest';
import { setFeature as setTiers } from '../src/v04/engine/features';
pinTiersOff(() => setTiers('recruitTiers', false));
afterAllTiers(() => setTiers('recruitTiers', null));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { setFeature('intro', null); setEconLiteR6(true); document.body.innerHTML = ''; });
const walking = (c: CompanyState): CompanyState => ({ ...c, intro: { beat: 'b1' } as unknown as CompanyState['intro'] });

describe('S3 × E6: the Tavern in the walkthrough', () => {
  it('walkthrough off: the bulk order shows', () => {
    setFeature('intro', false); setEconLiteR6(true);
    expect(renderToStaticMarkup(<HiringBoard company={newCompany('s3-intro-off')} act={() => {}} />)).toContain('data-bulk="tavern"');
  });
  it('walkthrough on: no bulk order, and a single hire stays unposted', () => {
    setFeature('intro', true); setEconLiteR6(true);
    const start = walking(newCompany('s3-intro-on'));
    expect(renderToStaticMarkup(<HiringBoard company={start} act={() => {}} />)).not.toContain('data-bulk="tavern"');
    const live = { c: start };
    function Live() {
      const [c, setC] = useState(start);
      const act: Act = fn => setC(cur => { try { live.c = fn(cur); return live.c; } catch { return cur; } });
      return <HiringBoard company={c} act={act} />;
    }
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    reactAct(() => root.render(<Live />));
    const btn = host.querySelector<HTMLButtonElement>('[data-candidate] .v4-buy')!;
    expect(btn.disabled).toBe(false);
    reactAct(() => btn.click());
    expect(live.c.monsters.length).toBe(start.monsters.length + 1);
    const hired = live.c.monsters.at(-1)!;
    expect(postOf(live.c, hired.uid)).toBeNull(); // in the break room
    reactAct(() => root.unmount());
  });
});
