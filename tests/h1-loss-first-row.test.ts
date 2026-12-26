// H1 (20261226-claude-h1-018, the lead's ruling on DEMO-2's report): after a loss, What-next's first row is the same best
// fix the statement names, never a chore. Repro: the 20 h save → Defend (Risky) → lose → Back to the dungeon → Menu.
// The kicker said "Your last raid was lost. Fix this first." over "Seat a Director in the Chair · Free": once the report
// is filed, only `lossStreak` remembers the loss, and the odds fix keyed on `lastOutcome`.
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lossFix, lostDungeon } from '../src/v04/engine/advice';
import { dismissOutcome } from '../src/v04/engine/raid';
import { decodeSave } from '../src/v04/engine/save';
import { playRaid } from '../src/v04/engine/simulate';
import { lossReason } from '../src/v04/ui/juice/statement';
import { whatNext } from '../src/v04/ui/help/whatNext';
import type { CompanyState } from '../src/v04/engine/company';

const NOW = Date.UTC(2026, 11, 26, 12), TODAY = '2026-12-26';
function lost20h(): { after: CompanyState; filed: CompanyState } {
  let c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8'))!;
  c = dismissOutcome(c);
  const n = c.dungeons.filter(d => !d.cleared).at(-1)!.n;
  const r = playRaid(c, n);
  expect(r.won, 'the 20 h frontier raid is lost (Risky)').toBe(false);
  return { after: r.company, filed: dismissOutcome(r.company) };
}

describe('after a loss, What-next leads with the statement\'s fix', () => {
  const { after, filed } = lost20h();
  const fix = lossFix(after);
  it('the statement names a fix', () => {
    expect(fix, 'a best fix after the 20 h loss').toBeTruthy();
    expect(lossReason(after, after.lastOutcome!, null)).toContain(fix!.title);
  });
  it('the report filed (Back to the dungeon): the loss is still the frontier, and the fix is the same', () => {
    expect(filed.lastOutcome).toBeNull();
    expect(lostDungeon(filed)).toBe(after.lastOutcome!.dungeon);
    expect(lossFix(filed)?.title).toBe(fix!.title);
  });
  it.each([['report on the board', 0], ['report filed', 1]] as const)('%s: the first row is the fix, under "Fix this first"', (_l, k) => {
    const c = k ? filed : after;
    const a = whatNext(c, NOW, TODAY);
    expect(a.step?.text, `first row (${a.step?.id})`).toBe(fix!.title);
    expect(a.step?.id.startsWith('chair:'), 'never the Chair chore').toBe(false);
    if (k) expect(a.context).toMatch(/lost\. Fix this first\./);
  });
});
