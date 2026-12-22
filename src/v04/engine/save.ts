import type { CompanyState } from './company';
import { drawCards } from './actions';
import { CONTENT } from './content';

export const V04_SAVE_KEY = 'dungeon-architect:v04:company';
const FORMAT = 'dungeon-architect-v04';

export function encodeSave(company: CompanyState): string {
  return JSON.stringify({ format: FORMAT, version: 1, company });
}

/** Parse and sanity-check a save. Throws on anything unreadable; the caller keeps the raw text. */
export function decodeSave(text: string): CompanyState {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new Error('Save is not valid JSON.'); }
  const envelope = parsed as { format?: string; version?: number; company?: CompanyState };
  if (envelope?.format !== FORMAT || envelope.version !== 1 || !envelope.company) throw new Error('Not a v0.4 save.');
  const c = envelope.company;
  const finite = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  if (c.version !== 1 || typeof c.seed !== 'string' || !finite(c.gold) || !finite(c.souls) || !Number.isInteger(c.rank) || c.rank < 1
      || !Array.isArray(c.monsters) || !Array.isArray(c.lineup) || !Array.isArray(c.inventory) || !c.attributes || !c.soulLevels || !c.floor) {
    throw new Error('Save is missing company data.');
  }
  if (!c.lineup.every(uid => c.monsters.some(m => m.uid === uid))) throw new Error('Save crew does not match its monsters.');
  return repairForContent(c);
}

/** A content update can remove card ids that a saved offer still holds; redraw so the pick screen always works. */
function repairForContent(c: CompanyState): CompanyState {
  const s = c.shift;
  if (s?.stage === 'pick' && (!s.offer?.length || s.offer.some(id => !CONTENT.cards.some(card => card.id === id)))) {
    return { ...c, shift: { ...s, offer: drawCards(s) } };
  }
  return c;
}

export function loadSave(storage: Pick<Storage, 'getItem'>): { status: 'empty' } | { status: 'ok'; company: CompanyState } | { status: 'error'; message: string } {
  let text: string | null;
  try { text = storage.getItem(V04_SAVE_KEY); } catch (e) { return { status: 'error', message: (e as Error).message }; }
  if (text === null) return { status: 'empty' };
  try { return { status: 'ok', company: decodeSave(text) }; } catch (e) { return { status: 'error', message: (e as Error).message }; }
}
export function writeSave(storage: Pick<Storage, 'setItem'>, company: CompanyState): void {
  storage.setItem(V04_SAVE_KEY, encodeSave(company));
}
