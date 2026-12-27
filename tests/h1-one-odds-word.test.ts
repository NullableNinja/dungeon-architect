// H1 (20261227-claude-h1-033, the lead's ruling with S2: "one odds word per raid, everywhere"). On v1-ui a48d942a the
// 20 h statement's next card said "Long odds" while GO said "Defend · Risky": two vocabularies (the forecast's and the
// threat read's) for the same whole-raid odds. One engine helper, `oddsWord`, now names the band for both.
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nextForecast } from '../src/v04/engine/forecast';
import { ODDS_WORD, oddsWord } from '../src/v04/engine/odds';
import { dismissOutcome } from '../src/v04/engine/raid';
import { decodeSave } from '../src/v04/engine/save';
import { defendState } from '../src/v04/ui/defend';
import { goTaskOf } from '../src/v04/ui/shell/GoBar';

const load = (f: string) => decodeSave(readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8'))!;

describe('one odds word per raid', () => {
  it('the band words are canonical: Likely win, Even odds, Long odds', () => {
    expect(ODDS_WORD).toEqual({ favoured: 'Likely win', even: 'Even odds', risky: 'Long odds' });
  });
  it.each(['20h', '8h', '3h'])('%s: GO\'s Defend line and the statement\'s next-raid forecast say the same word', f => {
    const c = load(f), base = c.lastOutcome ? dismissOutcome(c) : c;
    const n = base.dungeons.filter(d => !d.cleared).at(-1)!.n;
    const fc = nextForecast(c, n)!;
    const word = oddsWord(fc.level);
    expect(fc.label).toBe(word);
    const d = defendState(base);
    const go = goTaskOf(base, d, Date.now(), '2026-12-27', { room: 'dungeons' }).task.text; // on Dungeons GO is Defend
    if (d.mode === 'start' && d.threat && d.threat !== 'unstaffed') {
      expect(d.status, f).toContain(word);
      expect(go, f).toContain(word);
      for (const other of Object.values(ODDS_WORD).filter(w => w !== word)) expect(go).not.toContain(other);
      for (const synonym of ['Risky', 'Favoured']) expect(go, `no synonym in "${go}"`).not.toMatch(new RegExp(`\\b${synonym}\\b`));
    }
  });
});
