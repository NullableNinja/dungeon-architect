import { describe, expect, it } from 'vitest';
import { CONTENT } from '../src/engine/content';
import { createQuarter, dispatchQuarter, type QuarterCommand, type QuarterState } from '../src/engine/quarter';
import { SAVE_KEY, clearQuarter, decodeQuarter, encodeQuarter, loadQuarter, saveQuarter } from '../src/engine/save';

function choose(state: QuarterState, optionId: string): QuarterState {
  return dispatchQuarter(state, { type: 'choose', incident: state.run.incident, offerId: state.pending!.id, optionId });
}
function command(state: QuarterState, type: 'start-battle' | 'next' | 'abandon') {
  return dispatchQuarter(state, { type, incident: state.run.incident });
}
function advance(state: QuarterState, steps: number) {
  return dispatchQuarter(state, { type: 'advance-battle', incident: state.run.incident, cursor: state.battle!.cursor, steps });
}
function active(seed = 'qa-save') {
  return command(choose(createQuarter(seed), 'starter:MIMIC_NEST'), 'start-battle');
}

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem(key: string) { return values.get(key) ?? null; },
    setItem(key: string, value: string) { values.set(key, value); },
    removeItem(key: string) { values.delete(key); },
  };
}

describe('P00-04 — exact versioned replay saves', () => {
  it('encodes only the envelope and journal; initial selection survives unchanged', () => {
    const state = createQuarter('qa-initial');
    const encoded = encodeQuarter(state);
    expect(JSON.parse(encoded)).toEqual({ schemaVersion: 1, contentVersion: CONTENT.version, seed: 'qa-initial', journal: [] });
    expect(decodeQuarter(encoded)).toEqual(state);
    expect(SAVE_KEY).toBe('dungeon-architect:p00-quarter:v1');
  });

  it('resumes mid-combat with exact hero, events, snapshots, cursor, inputs, money and HP; replay outcome does not depend on refresh', () => {
    const original = active();
    const middle = advance(original, 3);
    expect(middle.stage).toBe('combat');
    expect(middle.battle?.cursor).toBe(3);
    const storage = memoryStorage();
    saveQuarter(storage, middle);
    const resumed = loadQuarter(storage);
    expect(resumed.status).toBe('ok');
    if (resumed.status !== 'ok') throw Error('Expected valid save');
    expect(resumed.state).toEqual(middle);
    expect(resumed.state.battle?.hero).toEqual(middle.battle?.hero);
    expect(resumed.state.battle?.events).toEqual(middle.battle?.events);
    expect(resumed.state.battle?.events[2]?.snapshot).toEqual(middle.battle?.events[2]?.snapshot);
    const settled = advance(resumed.state, 10000);
    expect(settled).toEqual(advance(middle, 10000));
    expect(settled.stage).toBe('review');
    expect(settled.run.gold).toBe(33);
    expect(settled.history).toHaveLength(2);
    const rawMiddle = storage.getItem(SAVE_KEY);
    expect(rawMiddle).toBe(encodeQuarter(middle));
    saveQuarter(storage, settled);
    const savedSettlement = loadQuarter(storage);
    expect(savedSettlement).toEqual({ status: 'ok', state: settled });
    expect(storage.getItem(SAVE_KEY)).not.toBe(rawMiddle);
    expect(() => advance(settled, 1)).toThrow();
    if (savedSettlement.status !== 'ok') throw Error('Expected restored settlement');
    expect(() => dispatchQuarter(savedSettlement.state, { type: 'advance-battle', incident: 2, cursor: 3, steps: 10000 })).toThrow();
    expect(savedSettlement.state.run.gold).toBe(33);
    expect(savedSettlement.state.history).toHaveLength(2);
  });

  it('refresh after reaching the reward event but before settlement cannot grant gold twice', () => {
    const running = active('qa-reward-boundary');
    const rewardIndex = running.battle!.events.findIndex(event => event.kind === 'reward');
    expect(rewardIndex).toBe(running.battle!.events.length - 2);
    const beforeSettlement = advance(running, rewardIndex + 1);
    expect(beforeSettlement.stage).toBe('combat');
    expect(beforeSettlement.run.gold).toBe(25);
    expect(beforeSettlement.history).toHaveLength(1);
    const restored = decodeQuarter(encodeQuarter(beforeSettlement));
    expect(restored).toEqual(beforeSettlement);
    const settled = advance(restored, 1);
    expect(settled.stage).toBe('review');
    expect(settled.run.gold).toBe(33);
    expect(settled.history).toHaveLength(2);
    expect(decodeQuarter(encodeQuarter(settled))).toEqual(settled);
    expect(() => advance(settled, 1)).toThrow();
  });

  it('canonicalizes signed zero and resumes seeds containing quotes, escapes and Unicode at the length bound', () => {
    const seed = '\"\\あ:' + 'x'.repeat(124);
    expect(seed.length).toBe(128);
    const running = active(seed);
    const progressed = dispatchQuarter(running, { type: 'advance-battle', incident: 2, cursor: -0, steps: 1 });
    const last = progressed.journal.at(-1)!;
    expect(last.type).toBe('advance-battle');
    if (last.type !== 'advance-battle') throw Error('Expected battle advance');
    expect(Object.is(last.cursor, 0)).toBe(true);
    expect(decodeQuarter(encodeQuarter(progressed))).toEqual(progressed);
  });

  it('restores unresolved post-battle choice without rerolling its ID, options, price or result', () => {
    let offer: QuarterState | undefined;
    // Find a genuine, unresolved random choice at #3 or guaranteed construction #4.
    for (let i = 0; i < 32 && !offer; i++) {
      let state = command(advance(active(`qa-offer-${i}`), 10000), 'next');
      if (state.stage === 'ready') {
        state = advance(command(state, 'start-battle'), 10000);
        if (state.stage === 'review') state = command(state, 'next');
      }
      if (state.stage === 'choice') offer = state;
    }
    expect(offer).toBeDefined();
    const unresolved = offer!;
    expect(unresolved.pending!.options.length).toBeGreaterThan(0);
    const restored = decodeQuarter(encodeQuarter(unresolved));
    expect(restored).toEqual(unresolved);
    expect(restored.pending).toEqual(unresolved.pending);
    const option = restored.pending!.options[0]!;
    const selected = choose(restored, option.id);
    const same = choose(unresolved, option.id);
    expect(selected).toEqual(same);
    expect(decodeQuarter(encodeQuarter(selected))).toEqual(selected);
    expect(() => choose(selected, option.id)).toThrow();
    expect(selected.history).toHaveLength(unresolved.history.length + 1);
  });

  it('retains explicit terminal abandonment; restarting with another seed creates independent state', () => {
    const terminal = command(advance(active(), 3), 'abandon');
    expect(terminal.stage).toBe('complete');
    expect(terminal.outcome).toBe('abandoned');
    const loaded = decodeQuarter(encodeQuarter(terminal));
    expect(loaded).toEqual(terminal);
    expect(() => command(loaded, 'next')).toThrow();
    const fresh = createQuarter('qa-new-quarter');
    expect(fresh.run.seed).not.toBe(loaded.run.seed);
    expect(fresh.run.gold).toBe(25);
    expect(fresh.run.core.hp).toBe(40);
    expect(fresh.stage).toBe('starter');
    expect(fresh.journal).toEqual([]);
    expect(fresh.history).toEqual([]);
  });

  it('reports an empty store and clears only the requested save key', () => {
    const storage = memoryStorage();
    expect(loadQuarter(storage)).toEqual({ status: 'empty' });
    storage.setItem('unrelated', 'leave alone');
    saveQuarter(storage, createQuarter('qa-storage'));
    expect(loadQuarter(storage).status).toBe('ok');
    clearQuarter(storage);
    expect(loadQuarter(storage)).toEqual({ status: 'empty' });
    expect(storage.getItem('unrelated')).toBe('leave alone');
  });

  it('reports storage errors without turning them into silent empty/new saves', () => {
    const failingRead = { getItem() { throw new Error('read disabled'); } };
    expect(loadQuarter(failingRead)).toMatchObject({ status: 'error', message: expect.any(String) });
    const storage = { setItem() { throw new Error('quota exceeded'); }, removeItem() { throw new Error('write disabled'); } };
    expect(() => saveQuarter(storage, createQuarter('qa-fail'))).toThrow();
    expect(() => clearQuarter(storage)).toThrow();
  });
});

function envelope(journal: unknown[] = [], seed = 'qa-invalid') {
  return { schemaVersion: 1, contentVersion: CONTENT.version, seed, journal };
}
function raw(journal: unknown[] = [], seed = 'qa-invalid') { return JSON.stringify(envelope(journal, seed)); }

describe('P00-04 — strict validation and rejected replay inputs', () => {
  it.each(['{', '', 'null', '[]', '"not an envelope"', '123'])('rejects corrupt raw input %j', text => {
    expect(() => decodeQuarter(text)).toThrow();
    const storage = memoryStorage();
    storage.setItem(SAVE_KEY, text);
    expect(loadQuarter(storage)).toMatchObject({ status: 'error', message: expect.any(String) });
    expect(storage.getItem(SAVE_KEY)).toBe(text);
  });

  it.each([
    { ...envelope(), schemaVersion: 2 },
    { ...envelope(), contentVersion: 999 },
    { ...envelope(), journal: {} },
    { ...envelope(), seed: 12 },
    { ...envelope(), seed: '' },
    { ...envelope(), seed: 'x'.repeat(129) },
    { ...envelope(), gold: 9999 },
    { schemaVersion: 1, contentVersion: CONTENT.version, seed: 'missing-journal' },
    { ...envelope(), schemaVersion: '1' },
  ])('rejects incompatible or invalid envelope %#', invalid => {
    expect(() => decodeQuarter(JSON.stringify(invalid))).toThrow();
  });

  it('rejects duplicate JSON member names (including escaped keys), nested objects and invalid save types', () => {
    for (const ambiguous of [
      '{"schemaVersion":1,"schemaVersion":1,"contentVersion":1,"seed":"x","journal":[]}',
      '{"schemaVersion":2,"schema\\u0056ersion":1,"contentVersion":1,"seed":"x","journal":[]}',
      '{"schemaVersion":1,"contentVersion":1,"seed":"x","journal":[{"type":"next","type":"abandon","incident":1}]}',
      '{"schemaVersion":1,"contentVersion":1,"seed":"x","journal":[{"type":"next","incident":{"value":1}}]}',
    ]) expect(() => decodeQuarter(ambiguous)).toThrow();
  });

  it('rejects oversized payload and journal', () => {
    expect(() => decodeQuarter('x'.repeat(1024 * 1024 + 1))).toThrow();
    // Character length alone is not enough for multibyte payloads.
    expect(() => decodeQuarter('界'.repeat(350000))).toThrow();
    expect(() => decodeQuarter(raw(Array.from({ length: 10001 }, () => ({ type: 'next', incident: 1 }))))).toThrow();
  });

  it.each([
    { type: 'purchase-anything', incident: 1 },
    { type: 'next', incident: 0 },
    { type: 'next', incident: 16 },
    { type: 'next', incident: '1' },
    { type: 'next', incident: 1.5 },
    { type: 'next', incident: 1, extra: true },
    { type: 'choose', incident: 1, offerId: 'x'.repeat(513), optionId: 'x' },
    { type: 'choose', incident: 1, offerId: '', optionId: 'x' },
    { type: 'choose', incident: 1, offerId: 'x', optionId: 4 },
    { type: 'move', incident: 1, roomId: 'room:1', direction: 0 },
    { type: 'assign', incident: 1, rosterId: 'monster:1', roomId: 4 },
    { type: 'advance-battle', incident: 1, cursor: -1, steps: 1 },
    { type: 'advance-battle', incident: 1, cursor: 0, steps: 0 },
    { type: 'advance-battle', incident: 1, cursor: 0, steps: 10001 },
    { type: 'advance-battle', incident: 1, cursor: 0, steps: 2.5 },
    { type: 'advance-battle', incident: 1, cursor: 10001, steps: 1 },
    null, 'not a command', [],
  ])('rejects individual malformed command %#', invalid => {
    expect(() => decodeQuarter(raw([invalid]))).toThrow();
  });

  it('rejects structurally valid but illegal journal transitions and duplicated payout', () => {
    const middle = advance(active('qa-replay-invalid'), 3);
    const settled = advance(middle, 10000);
    const seed = middle.run.seed;
    const inputs: QuarterCommand[][] = [
      [{ type: 'next', incident: 1 }],
      [{ type: 'start-battle', incident: 1 }],
      [...middle.journal, middle.journal.at(-1)!], // stale cursor
      [...middle.journal, { type: 'assign', incident: 2, rosterId: 'monster:1', roomId: null }],
      [...settled.journal, settled.journal.at(-1)!], // duplicate settlement
      [...settled.journal, { type: 'next', incident: 1 }],
      [...settled.journal, { type: 'choose', incident: 2, offerId: 'fake', optionId: 'fake' }],
      [...settled.journal, { type: 'abandon', incident: 2 }, { type: 'next', incident: 2 }],
    ];
    for (const journal of inputs) expect(() => decodeQuarter(raw(journal, seed))).toThrow();
    expect(decodeQuarter(raw(settled.journal, seed))).toEqual(settled);
  });
});
