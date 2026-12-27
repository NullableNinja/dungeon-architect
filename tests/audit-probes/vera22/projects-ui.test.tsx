// @vitest-environment jsdom
// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave } from '../../../src/v04/engine/save';
import { clockIn, startOvertime } from '../../../src/v04/engine/projects';
import { OvertimeView } from '../../../src/v04/ui/results/ProjectsViews';
import { useLadder } from '../../../src/v04/ui/system/ladder';
import type { Act } from '../../../src/v04/ui/act';

/**
 * Vera v0.22: Overtime's Clock out button driven through React with an `act` shaped like V04App's (functional setState),
 * and useLadder's onDone after a skip.
 *   VERA22_PROBES=1 npx vitest run tests/audit-probes/vera22/projects-ui.test.tsx --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { try { reactAct(() => root.unmount()); } catch { /* */ } host.remove(); document.body.innerHTML = ''; });

let latest: CompanyState;
function Host({ start }: { start: CompanyState }) {
  const [c, setC] = useState(start);
  latest = c;
  const act: Act = fn => setC(cur => { try { return fn(cur); } catch { return cur; } });
  return <OvertimeView company={c} act={act} onClose={() => {}} />;
}

describe.skipIf(!ON)('vera22 Overtime UI', () => {
  it('PU1 two activations of Clock out in one task (one React batch) pay the bank twice; two separate tasks pay once', () => {
    const base = { ...decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8')), raid: null, lastOutcome: null };
    let c = startOvertime(base, 0);
    for (let k = 0; k < 5; k++) c = clockIn(c);
    const bank = c.projects!.overtime!.bank.souls;
    reactAct(() => root.render(<Host start={c} />));
    const btn = () => document.querySelector<HTMLButtonElement>('[data-clock-out-ot]');
    reactAct(() => { const b = btn()!; b.click(); b.click(); });
    const batched = latest.souls - c.souls;
    reactAct(() => root.render(<></>));
    reactAct(() => root.render(<Host key="2" start={c} />));
    reactAct(() => { btn()!.click(); });
    const second = btn(); // gone once the shift is done
    reactAct(() => { second?.click(); });
    const separate = latest.souls - c.souls;
    log('PU1', { bank, batchedSoulsPaid: batched, separateSoulsPaid: separate, buttonAfterFirst: !!second });
    expect(batched).toBe(bank); // FAILS if a batched double activation pays twice
  });

  it('PU2 useLadder: a skip, then the natural end, calls onDone twice', async () => {
    let calls = 0;
    let run: ReturnType<typeof useLadder> | null = null;
    function L() { run = useLadder('M', { key: 'k', onDone: () => { calls++; } }); return null; }
    reactAct(() => root.render(<L />));
    await reactAct(async () => { await new Promise(r => setTimeout(r, 350)); });
    reactAct(() => { run!.skip(); });
    const afterSkip = calls;
    await reactAct(async () => { await new Promise(r => setTimeout(r, 1300)); });
    log('PU2', { afterSkip, afterNaturalEnd: calls });
    expect(calls).toBe(2); // VQ-27, open (Low, latent): the end timer is not cleared by skip, so onDone runs twice
  });
});
