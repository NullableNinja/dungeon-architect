// H1 (20261227-claude-h1-031): two live GO bugs from Q3's triage of ChatGPT's C1 playthrough (v0.35.1).
// B1: "Open a sealed envelope" only went to the Notice Board, so GO offered it forever (300 taps, no progress). GO now
// opens it (the Board Meeting's own action); answering the letter is the player's choice, so that task only goes there,
// and GO skips a go-there task whose place is already on screen.
// B2: with "While you were away" up, GO kept acting behind it (it spent 368K gold). While it is up, GO's task is the
// sheet's own "Collect all", which banks the haul and closes the sheet.
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { letterAwaiting, envelopesHeld } from '../src/v04/engine/boardMeeting';
import { nextTask } from '../src/v04/engine/nextTask';
import { decodeSave } from '../src/v04/engine/save';
import type { CompanyState } from '../src/v04/engine/company';
import { defendState } from '../src/v04/ui/defend';
import { goTaskOf, runGoTask } from '../src/v04/ui/shell/GoBar';

const NOW = Date.UTC(2026, 11, 27, 12), TODAY = '2026-12-27';
const load = (f: string) => decodeSave(readFileSync(`tests/fixtures/saves/${f}.json`, 'utf8'))!;
const withEnvelope = (c: CompanyState): CompanyState => ({ ...c, boardMeeting: { held: 1, nextAt: null, opened: 0, offer: null, active: null } });

describe('B1: the Board Meeting never dead-loops GO', () => {
  it('"Open a sealed envelope" opens it in one tap; then the letter waits', () => {
    const c = withEnvelope(load('20h'));
    const t = nextTask(c, NOW, TODAY, 8).find(x => x.id === 'board-envelope')!;
    expect(t, nextTask(c, NOW, TODAY, 8).map(x => x.id).join(', ')).toBeTruthy();
    expect(t.go).toEqual({ apply: true });
    const after = t.apply!(c);
    expect(letterAwaiting(after, NOW)).toBe(true);
    expect(envelopesHeld(after, NOW)).toBe(0);
    expect(nextTask(after, NOW, TODAY, 8).some(x => x.id === 'board-envelope')).toBe(false);
  });
  it('an envelope that cannot be opened (a directive still in force) is not offered', () => {
    const c: CompanyState = { ...load('20h'), boardMeeting: { held: 1, nextAt: null, opened: 1, offer: null, active: { id: 'overtime', raidsLeft: 2 } } };
    expect(nextTask(c, NOW, TODAY, 8).some(x => x.id === 'board-envelope')).toBe(false);
  });
  it('on the Notice Board, GO does not re-offer "Answer the Board\'s letter" (it goes there; you choose)', () => {
    const c: CompanyState = { ...load('20h'), boardMeeting: { held: 0, nextAt: null, opened: 1, offer: ['overtime', 'lean_quarter', 'soul_audit'], active: null } };
    const d = defendState(c);
    const ids = (room?: 'notices' | 'town') => { const p = goTaskOf(c, d, NOW, TODAY, { room }); return [p.task.id, ...(p.more ?? []).map(m => m.id)]; };
    expect(ids('town')).toContain('board-letter');
    expect(ids('notices')).not.toContain('board-letter');
  });
});

describe('B2: GO with the away sheet up', () => {
  it('GO\'s task is "Collect all"; running it collects and closes the sheet (onCollect), nothing else', () => {
    const c = load('20h');
    const d = defendState(c, { awayPending: true });
    expect(d.mode).toBe('collect');
    const pick = goTaskOf(c, d, NOW, TODAY, { room: 'town' });
    expect(pick.task).toMatchObject({ id: 'away-collect', text: 'Collect all' });
    expect(pick.more ?? []).toHaveLength(0);
    const h = { act: vi.fn(), go: vi.fn(), onDefend: vi.fn(), onFix: vi.fn(), onCollect: vi.fn() };
    runGoTask(c, pick.task, pick.step, h);
    expect(h.onCollect).toHaveBeenCalledTimes(1);
    expect(h.act).not.toHaveBeenCalled();
    expect(h.onDefend).not.toHaveBeenCalled();
  });
});

describe('B2 ruling: the sheet\'s primary action', () => {
  it('with nothing to collect, GO on the away sheet reads "Close" (and still runs onCollect, which closes it)', () => {
    const c = load('fresh');
    const pick = goTaskOf(c, defendState(c, { awayPending: true }), NOW, TODAY, { room: 'town' });
    expect(pick.task).toMatchObject({ id: 'away-close', text: 'Close' });
    const h = { act: vi.fn(), go: vi.fn(), onDefend: vi.fn(), onFix: vi.fn(), onCollect: vi.fn() };
    runGoTask(c, pick.task, pick.step, h);
    expect(h.onCollect).toHaveBeenCalledTimes(1);
  });
});

describe('B2 gap (the lead, live preview 970ae882): the away sheet outranks a raid in progress', () => {
  it('raid-battle.json with the away sheet open: GO is the sheet\'s action, not "Resume raid"', () => {
    const c = load('raid-battle');
    expect(c.raid).toBeTruthy();
    const d = defendState(c, { awayPending: true });
    const pick = goTaskOf(c, d, NOW, TODAY, { room: 'town', awayOpen: true });
    expect(pick.task.id).toMatch(/^away-(collect|close)$/);
    const h = { act: vi.fn(), go: vi.fn(), onDefend: vi.fn(), onFix: vi.fn(), onCollect: vi.fn() };
    runGoTask(c, pick.task, pick.step, h);
    expect(h.onCollect).toHaveBeenCalledTimes(1);
    expect(h.onDefend, 'never resumes the raid behind the sheet').not.toHaveBeenCalled();
    expect(goTaskOf(c, defendState(c), NOW, TODAY, { room: 'town' }).task.id, 'sheet closed: Resume as before').toBe('resume-raid');
  });
});
