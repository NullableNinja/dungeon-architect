// @vitest-environment jsdom
import { act as reactAct, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, it } from 'vitest';
import { newCompany, type CompanyState } from '../../../src/v04/engine/company';
import { newDungeon } from '../../../src/v04/engine/dungeon';
import { pickAppearance } from '../../../src/v04/engine/appearances';
import { deptAt } from '../../../src/v04/engine/siteVisit';
import { exportCode, readCode } from '../../../src/v04/engine/saveTransfer';
import { SiteVisitScreen } from '../../../src/v04/ui/siteVisit/SiteVisitScreen';
import type { Act } from '../../../src/v04/ui/act';
import type { ClassId } from '../../../src/v04/engine/types';

/**
 * Vera v0.22: `siteVisits.last` (the last Field Report) is kept by repairSiteVisits after checking only agent.name/cls.
 *   VERA22_PROBES=1 npx vitest run tests/audit-probes/vera22/site-visit-last.test.tsx --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_PROBES;
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);

function at(seed: string): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const album = Object.fromEntries((['knight', 'mage', 'rogue'] as ClassId[]).map(cls => [pickAppearance(cls, `${seed}:${cls}`), 2]));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], album, seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] };
  return { ...base, siteVisits: { ...deptAt(base, 0)!, chapters: 8 } };
}
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); window.localStorage.clear(); });
afterEach(() => { try { reactAct(() => root.unmount()); } catch { /* already broken */ } host.remove(); document.body.innerHTML = ''; });

function tryScreen(c: CompanyState, tab: string | null): string {
  let company = c;
  const act: Act = fn => { company = fn(company); };
  const view = (x: CompanyState): ReactElement => <SiteVisitScreen company={x} act={act} onClose={() => {}} />;
  try {
    reactAct(() => root.render(view(company)));
    if (tab) reactAct(() => { document.querySelector<HTMLButtonElement>(`[data-tab="${tab}"]`)?.click(); });
    const t = document.body.textContent ?? ''; const i = t.indexOf('Mallory'); return `rendered (${t.length} chars; tab=${document.querySelector('[aria-current="page"]')?.getAttribute('data-tab')}; around report: ${i >= 0 ? t.slice(Math.max(0, i - 60), i + 120) : 'none'})`;
  } catch (e) { return `THREW: ${(e as Error).message.slice(0, 120)}`; }
}

describe.skipIf(!ON)('vera22 dept.last passthrough', () => {
  it('SV1 a hostile Field Report in a save code survives import and is rendered by the department screen', () => {
    const honest = at('vera22-sv');
    const env = JSON.parse(exportCode(honest, { at: 0 }));
    env.company.siteVisits.last = { agent: { name: 'Mallory', cls: 'knight' }, day: { evil: true }, gold: 'x', chapter: { c: 1 }, build: 'nope', timeline: 7, home: true };
    const r = readCode(JSON.stringify(env));
    if (!r.ok) throw new Error(r.message);
    log('SV1 last after import', r.company.siteVisits?.last);
    const errs: string[] = []; const orig = console.error; console.error = (...a: unknown[]) => { errs.push(String(a[0]).slice(0, 140)); };
    const results = { honestMap: tryScreen(honest, null), honestRecords: tryScreen(honest, 'records'), hostileMap: tryScreen(r.company, null), hostileRecords: tryScreen(r.company, 'records') };
    console.error = orig; log('SV1', results); log('SV1 console.error', errs.slice(0, 5));
  });
});
