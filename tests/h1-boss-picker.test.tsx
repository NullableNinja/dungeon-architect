// @vitest-environment jsdom
// H1 (20261227-claude-h1-046, the lead's ruling from Tommy's Basement clear): the boss-room picker and GO's boss-room
// row never pull from a supervised branch. The picker lists idle and unassigned monsters first; crew posted in other
// dungeons sits under a collapsed "Move from another dungeon" group, each with what moving it leaves behind. The manual
// move stays possible.
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { playRaid } from '../src/v04/engine/simulate';
import { dismissOutcome } from '../src/v04/engine/raid';
import { getStronger } from '../src/v04/engine/advice';
import { setFeature } from '../src/v04/engine/features';
import { stationedIn } from '../src/v04/engine/dungeon';
import { bossMoveCandidate } from '../src/v04/engine/staffing';
import { batchStep } from '../src/v04/ui/ux2/nowSteps';
import { StaffPicker } from '../src/v04/ui/ManageDrawer';
import type { CompanyState } from '../src/v04/engine/company';
import type { NextStep } from '../src/v04/engine/nextStep';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
function d1Clear(): CompanyState {
  setFeature('intro', false);
  try {
    let c = newPlayerCompany('h1-clear');
    for (let k = 0; k < 40 && !c.dungeons[0]!.cleared; k++) { const r = playRaid(c, 1); c = dismissOutcome(r.company); if (!r.won) { const t = getStronger(c, 1)[0]; if (t && t.kind !== 'replay') c = t.apply(c); } }
    return c;
  } finally { setFeature('intro', null); }
}
const supervised = d1Clear();
/** The same company with the Basement's supervisor gone (an unsupervised branch). */
const unsupervised: CompanyState = { ...supervised, dungeons: supervised.dungeons.map(d => (d.n === 1 ? { ...d, manager: null } : d)) };
const bossRow: NextStep = { id: 'boss-desk:2:mini', text: 'Post someone in the Mini-boss room', why: '', cost: 'Free', free: true, go: { boss: 'mini', n: 2 } };

let host: HTMLDivElement | null = null, root: ReturnType<typeof createRoot> | null = null;
afterEach(() => { reactAct(() => root?.unmount()); host?.remove(); document.body.innerHTML = ''; });

describe('a supervised branch keeps its crew', () => {
  it('the save: the Basement is cleared, supervised and staffed; Dungeon 2 is empty', () => {
    expect(supervised.dungeons[0]!.manager).toBeTruthy();
    expect(stationedIn(supervised.dungeons[0]!).length).toBeGreaterThan(0);
    expect(stationedIn(supervised.dungeons[1]!)).toHaveLength(0);
  });
  it('the one-tap move never takes from a supervised branch; from an unsupervised one it may', () => {
    expect(bossMoveCandidate(supervised, 2)).toBeNull();
    const uid = bossMoveCandidate(unsupervised, 2);
    if (Object.values(unsupervised.dungeons[0]!.rooms).flat().length > 0) expect(uid).not.toBeNull();
  });
  it('GO/Now\'s boss-room row: never "Move a monster" out of the supervised Basement; it becomes a hire', () => {
    const s = batchStep(supervised, bossRow);
    expect(s.text).toMatch(/^Hire a monster for the Mini-boss room$/);
    expect(s.text).not.toMatch(/Move/);
  });
  it('the picker: the Basement\'s crew is not listed by default; it sits under "Move from another dungeon", saying what it leaves', () => {
    const c = supervised;
    host = document.createElement('div'); document.body.append(host); root = createRoot(host);
    let applied: ((x: CompanyState) => CompanyState) | null = null;
    reactAct(() => { root!.render(<StaffPicker company={c} act={((fn: (x: CompanyState) => CompanyState) => { applied = fn; }) as never} n={2} post={{ kind: 'boss', gate: 'mini' }} onDone={() => {}} />); });
    const names = (sel: string) => [...document.querySelectorAll(`${sel} .v5-roster-row b`)].map(b => b.textContent);
    const basement = stationedIn(c.dungeons[0]!).map(uid => c.monsters.find(m => m.uid === uid)!).map(m => m.name);
    // No one-tap "Move X here" out of the supervised Basement.
    expect(document.querySelector('[data-move-in]')).toBeNull();
    // The main list holds no Basement guard.
    const main = [...document.querySelectorAll('.v6-staff-picker > .v5-roster .v5-roster-row b')].map(b => b.textContent);
    expect(main.some(n => basement.includes(n!))).toBe(false);
    // The collapsed group names them on request, each with what moving it leaves.
    const group = document.querySelector<HTMLElement>('[data-move-other]')!;
    expect(group).toBeTruthy();
    const toggle = group.querySelector('button')!;
    expect(toggle.textContent).toMatch(/^Move from another dungeon \(\d+\)$/);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(names('[data-move-other]')).toHaveLength(0);
    reactAct(() => { toggle.click(); });
    expect(names('[data-move-other]').length).toBeGreaterThan(0);
    for (const n of names('[data-move-other]')) expect(basement).toContain(n);
    const notes = [...group.querySelectorAll('[data-leaves]')].map(x => x.textContent!);
    expect(notes.every(t => /^Leaves D1 .+ empty$|^From D1 /.test(t)), notes.join(' | ')).toBe(true);
    // Still a manual move: a tap moves that guard here at once (v1-ui's picker applies each tap, with Undo).
    const first = group.querySelector<HTMLButtonElement>('.v5-roster-row')!;
    const uid = first.dataset.rosterUid!;
    reactAct(() => { first.click(); });
    expect(applied).not.toBeNull();
    const after = applied!(c);
    expect(after.dungeons[1]!.bosses.mini).toContain(uid);
  });
});
