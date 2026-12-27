// The v1 fresh start (Tommy, 2026-12-27): saves carry `epoch: SAVE_EPOCH`; a save from before it is backed up and the
// game starts fresh; settings survive; a pre-epoch save code or backup is refused with a plain message.
import { describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { PRE_EPOCH_KEY, PRE_EPOCH_SAVE, SAVE_EPOCH, V04_SAVE_KEY, decodeSave, encodeSave, isPreEpochSave, loadSave, retirePreEpochSave } from '../src/v04/engine/save';
import { exportCode, readCode } from '../src/v04/engine/saveTransfer';
import { createCompanyWriter } from '../src/v04/ui/saveSlot';

const SETTINGS = 'dungeon-architect:v04:settings';
const store = (init: Record<string, string> = {}) => {
  const m = new Map(Object.entries(init));
  return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } };
};
const company = newCompany('epoch', 0);
const preEpoch = (epoch?: number) => JSON.stringify({ format: 'dungeon-architect-v04', version: 2, rev: 7, ...(epoch === undefined ? {} : { epoch }), company });

describe('the save epoch', () => {
  it('every save written carries it (and rev stays readable)', () => {
    expect(SAVE_EPOCH).toBe(2);
    expect(JSON.parse(encodeSave(company)).epoch).toBe(2);
    expect(encodeSave(company, 3)).toMatch(/^\{"format":"dungeon-architect-v04","version":2,"rev":3,"epoch":2,"company"/);
  });

  it('an epoch-2 save loads unchanged', () => {
    const s = store({ [V04_SAVE_KEY]: encodeSave(company) });
    const r = loadSave(s);
    expect(r.status).toBe('ok');
    expect(r.status === 'ok' && r.company.seed).toBe('epoch');
    expect(s.m.has(PRE_EPOCH_KEY)).toBe(false);
  });

  for (const epoch of [undefined, 1]) {
    it(`a save with ${epoch === undefined ? 'no' : 'a lower'} epoch starts fresh: backed up, removed, settings kept`, () => {
      const raw = preEpoch(epoch);
      const s = store({ [V04_SAVE_KEY]: raw, [SETTINGS]: '{"sound":false,"textSize":"large"}' });
      expect(isPreEpochSave(raw)).toBe(true);
      expect(loadSave(s)).toEqual({ status: 'empty' });
      expect(s.m.get(PRE_EPOCH_KEY)).toBe(raw);
      expect(s.m.has(V04_SAVE_KEY)).toBe(false);
      expect(s.m.get(SETTINGS)).toBe('{"sound":false,"textSize":"large"}');
    });
  }

  it('the first backup is kept; retiring again is a no-op; unreadable text keeps the error path', () => {
    const s = store({ [V04_SAVE_KEY]: preEpoch(), [PRE_EPOCH_KEY]: 'first' });
    expect(retirePreEpochSave(s)).toBe(true);
    expect(s.m.get(PRE_EPOCH_KEY)).toBe('first');
    expect(retirePreEpochSave(s)).toBe(false);
    const bad = store({ [V04_SAVE_KEY]: '{oops' });
    expect(loadSave(bad).status).toBe('error');
    expect(bad.m.get(V04_SAVE_KEY)).toBe('{oops');
  });

  it('read-only storage: the old save stays put but is not loaded', () => {
    const raw = preEpoch();
    expect(loadSave({ getItem: (k: string) => (k === V04_SAVE_KEY ? raw : null) })).toEqual({ status: 'empty' });
  });

  it('the save writer retires it before reading the revision, so the first write is not taken for another tab', () => {
    const s = store({ [V04_SAVE_KEY]: preEpoch() });
    const w = createCompanyWriter(s);
    expect(s.m.has(PRE_EPOCH_KEY)).toBe(true);
    expect(w.write(company)).toEqual({ ok: true });
    expect(JSON.parse(s.m.get(V04_SAVE_KEY)!).epoch).toBe(2);
  });

  it('decodeSave (backups) and save codes refuse a pre-epoch save with a plain message', () => {
    expect(() => decodeSave(preEpoch())).toThrow(PRE_EPOCH_SAVE);
    const old = JSON.stringify({ ...JSON.parse(exportCode(company, { at: 1 })), epoch: undefined });
    const r = readCode(old);
    expect(r).toMatchObject({ ok: false, reason: 'pre-epoch' });
    expect(!r.ok && r.message).toMatch(/before the v1 fresh start/);
    expect(readCode(exportCode(company, { at: 1 })).ok).toBe(true);
  });
});
