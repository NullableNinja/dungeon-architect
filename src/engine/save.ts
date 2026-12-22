import { validateCampaignSnapshot, validateSpecialty } from './campaignRules';
import { CONTENT } from './content';
import { isSquareId } from './route';
import { createQuarter, createBoardQuarter, createExpeditionQuarter, createCompanyShift, createRouteShift, dispatchQuarter, type QuarterCommand, type QuarterState } from './quarter';

import { validateBonuses, type RunBonuses } from './state';
import { validateShiftPlan } from './shiftPlan';

/** Local-only P00 replay persistence. Changing rules requires a compatible migration or version bump. */
export const SAVE_KEY = 'dungeon-architect:p00-quarter:v1';
export const BOARD_SAVE_KEY = 'dungeon-architect:p00-board:v2';
const SCHEMA_VERSION = 1;
const MAX_SAVE_BYTES = 1024 * 1024;
const MAX_JOURNAL_LENGTH = 10_000;
const MAX_SEED_LENGTH = 128;
const MAX_ID_LENGTH = 512;
const MAX_BATTLE_CURSOR = 10_000;
const MAX_BATTLE_STEPS = 10_000;

interface SaveEnvelope {
  schemaVersion: typeof SCHEMA_VERSION;
  contentVersion: typeof CONTENT.version;
  seed: string;
  journal: QuarterCommand[];
}

type LoadResult = { status: 'empty' } | { status: 'ok'; state: QuarterState } | { status: 'error'; message: string };

type RecordValue = Record<string, unknown>;

function record(value: unknown): RecordValue {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Expected an object.');
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) throw new Error('Expected a plain object.');
  return value as RecordValue;
}

function exactKeys(value: RecordValue, keys: readonly string[]): void {
  if (Object.keys(value).length !== keys.length || !keys.every((key) => Object.hasOwn(value, key))) {
    throw new Error('Unexpected or missing fields.');
  }
}

function boundedString(value: unknown, label: string, maxLength: number): string {
  if (typeof value !== 'string' || value.length === 0 || value.length > maxLength) {
    throw new Error(`${label} must be a non-empty string of at most ${maxLength} characters.`);
  }
  return value;
}

function boundedInt(value: unknown, label: string, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min || value > max) {
    throw new Error(`${label} must be an integer between ${min} and ${max}.`);
  }
  // Canonicalize negative zero in the same way as JSON serialization.
  return value === 0 ? 0 : value;
}

function id(value: unknown, label: string): string {
  return boundedString(value, label, MAX_ID_LENGTH);
}

/** Parse allowlisted fields, then replay to check their actual gameplay legality. */
function canonicalCommand(value: unknown): QuarterCommand {
  const command = record(value);
  const incident = boundedInt(command.incident, 'Incident', 1, CONTENT.rules.incidentCount);
  switch (command.type) {
    case 'choose':
      exactKeys(command, ['type', 'incident', 'offerId', 'optionId']);
      return { type: 'choose', incident, offerId: id(command.offerId, 'Offer ID'), optionId: id(command.optionId, 'Option ID') };
    case 'roll-tactic':
      exactKeys(command,['type','incident','sides']);
      if(command.sides!==4&&command.sides!==6&&command.sides!==8)throw new Error('Invalid die sides.');
      return {type:'roll-tactic',incident,sides:command.sides};
    case 'roll':
    case 'start-battle':
    case 'next':
    case 'abandon':
      exactKeys(command, ['type', 'incident']);
      return { type: command.type, incident };
    case 'advance-battle':
      exactKeys(command, ['type', 'incident', 'cursor', 'steps']);
      return {
        type: 'advance-battle', incident,
        cursor: boundedInt(command.cursor, 'Battle cursor', 0, MAX_BATTLE_CURSOR),
        steps: boundedInt(command.steps, 'Battle steps', 1, MAX_BATTLE_STEPS),
      };
    case 'assign':
      exactKeys(command, ['type', 'incident', 'rosterId', 'roomId']);
      return {
        type: 'assign', incident, rosterId: id(command.rosterId, 'Roster ID'),
        roomId: command.roomId === null ? null : id(command.roomId, 'Room ID'),
      };
    case 'move': {
      exactKeys(command, ['type', 'incident', 'roomId', 'direction']);
      if (command.direction !== -1 && command.direction !== 1) throw new Error('Invalid move direction.');
      return { type: 'move', incident, roomId: id(command.roomId, 'Room ID'), direction: command.direction };
    }
    case 'build-room': exactKeys(command,['type','incident','definitionId','attachedPathId']);return {type:'build-room',incident,definitionId:id(command.definitionId,'Room definition'),attachedPathId:command.attachedPathId===null?null:id(command.attachedPathId,'Target')};
    case 'renovate': exactKeys(command,['type','incident','roomId','specialty']);return {type:'renovate',incident,roomId:id(command.roomId,'Room ID'),specialty:validateSpecialty(command.specialty)};
    case 'remove':
      exactKeys(command, ['type', 'incident', 'roomId']);
      return { type: 'remove', incident, roomId: id(command.roomId, 'Room ID') };
    case 'place':
      exactKeys(command, ['type', 'incident', 'roomId', 'square']);
      if (!isSquareId(command.square)) throw new Error('Unknown floor square.');
      return { type: 'place', incident, roomId: id(command.roomId, 'Room ID'), square: command.square };
    case 'attach':
      exactKeys(command, ['type', 'incident', 'supportId', 'pathId']);
      return { type: 'attach', incident, supportId: id(command.supportId, 'Support ID'), pathId: id(command.pathId, 'Path ID') };
    default:
      throw new Error('Unknown shift command.');
  }
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error.';
}

function canonicalJournal(value: unknown): QuarterCommand[] {
  if (!Array.isArray(value) || value.length > MAX_JOURNAL_LENGTH) {
    throw new Error(`Journal must be an array of at most ${MAX_JOURNAL_LENGTH} commands.`);
  }
  const journal: QuarterCommand[] = [];
  for (let i = 0; i < value.length; i++) {
    try {
      journal.push(canonicalCommand(value[i]));
    } catch (error) {
      throw new Error(`Command ${i + 1}: ${message(error)}`);
    }
  }
  return journal;
}

function checkTextSize(text: string): void {
  // Reject obviously oversized input before allocating an encoded copy. Count UTF-8 bytes,
  // not character count, so multibyte text cannot bypass the size ceiling.
  if (typeof text !== 'string' || text.length > MAX_SAVE_BYTES || new TextEncoder().encode(text).byteLength > MAX_SAVE_BYTES) {
    throw new Error('Save text must be a string no larger than 1 MiB.');
  }
}

/** JSON.parse accepts duplicate member names (last wins). Reject ambiguous edits instead.
 * The input has already been parsed successfully, so this only inspects string tokens.
 */
function rejectDuplicateMemberNames(text: string): void {
  const containers: Array<Set<string> | null> = [];
  for (let i = 0; i < text.length; i++) {
    switch (text[i]) {
      case '{':
      case '[':
        // Only envelope -> journal array -> command object nesting is legal.
        if (containers.length >= 3) throw new Error('Unexpected nested save fields.');
        containers.push(text[i] === '{' ? new Set() : null);
        break;
      case '}': case ']': containers.pop(); break;
      case '"': {
        const start = i++;
        while (i < text.length && text[i] !== '"') {
          if (text[i] === '\\') i++; // Skip the escaped character, not the end of the string.
          i++;
        }
        let next = i + 1;
        while (text[next] === ' ' || text[next] === '\t' || text[next] === '\r' || text[next] === '\n') next++;
        if (text[next] === ':') {
          const keys = containers[containers.length - 1];
          if (!keys) throw new Error('Invalid save member.');
          const key = JSON.parse(text.slice(start, i + 1)) as string;
          if (keys.has(key)) throw new Error('Duplicate save member name.');
          keys.add(key);
        }
        break;
      }
    }
  }
}

/** Persist only deterministic inputs. Do not serialize executable state or cached battle snapshots. */
export function encodeQuarter(state: QuarterState): string {
  if (state.run.version !== CONTENT.version) throw new Error('Incompatible shift content version.');
  const envelope: SaveEnvelope = {
    schemaVersion: SCHEMA_VERSION,
    contentVersion: CONTENT.version,
    seed: boundedString(state.run.seed, 'Seed', MAX_SEED_LENGTH),
    journal: canonicalJournal(state.journal),
  };
  const routeFields=()=>({schemaVersion:7,mode:'route-shift',...(state.run.campaign?{campaign:validateCampaignSnapshot(state.run.campaign)}:{}),bonuses:validateBonuses(state.run.companyBonuses!,true),tier:state.run.contractTier,plan:validateShiftPlan(state.run.shiftPlan!)});
  const text = JSON.stringify(state.route ? {...envelope,...routeFields()} : state.board?.version===3 ? state.run.shiftPlan?{...envelope,schemaVersion:state.run.campaign?6:5,mode:state.run.campaign?'campaign-shift':'company-shift',...(state.run.campaign?{campaign:validateCampaignSnapshot(state.run.campaign)}:{}),bonuses:validateBonuses(state.run.companyBonuses!,true),tier:state.run.contractTier,plan:validateShiftPlan(state.run.shiftPlan)}:state.run.contractTier!==undefined?{...envelope,schemaVersion:4,mode:'contract',bonuses:validateBonuses(state.run.companyBonuses!,true),tier:state.run.contractTier}:{ ...envelope,schemaVersion:3,mode:'expedition',bonuses:validateBonuses(state.run.companyBonuses!) } : state.board ? { ...envelope, schemaVersion: 2, mode: 'board' } : envelope);
  checkTextSize(text);
  return text;
}

/** Validate the entire envelope before replay; a malformed/illegal history is never returned. */
export function decodeQuarter(text: string): QuarterState {
  checkTextSize(text);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    throw new Error('Invalid save JSON.');
  }
  rejectDuplicateMemberNames(text);
  const envelope = record(parsed);
  const board = envelope.schemaVersion === 2 && envelope.mode === 'board';
  const route=envelope.schemaVersion===7&&envelope.mode==='route-shift';
  const routeCampaign=route&&Object.hasOwn(envelope,'campaign');
  const campaign=envelope.schemaVersion===6&&envelope.mode==='campaign-shift';
  const company=campaign||(envelope.schemaVersion===5&&envelope.mode==='company-shift');
  const contract=envelope.schemaVersion===4&&envelope.mode==='contract';
  const expedition=envelope.schemaVersion===3&&envelope.mode==='expedition';
  if (!route && !board && !expedition && !contract && !company && envelope.schemaVersion !== SCHEMA_VERSION) throw new Error('Incompatible save schema version.');
  if (envelope.contentVersion !== CONTENT.version) throw new Error('Incompatible save content version.');
  exactKeys(envelope, route?['schemaVersion','contentVersion','seed','journal','mode','bonuses','tier','plan',...(routeCampaign?['campaign']:[])]:company?['schemaVersion','contentVersion','seed','journal','mode','bonuses','tier','plan',...(campaign?['campaign']:[])]:contract?['schemaVersion','contentVersion','seed','journal','mode','bonuses','tier']:expedition ? ['schemaVersion','contentVersion','seed','journal','mode','bonuses'] : board ? ['schemaVersion', 'contentVersion', 'seed', 'journal', 'mode'] : ['schemaVersion', 'contentVersion', 'seed', 'journal']);
  const seed = boundedString(envelope.seed, 'Seed', MAX_SEED_LENGTH);
  const journal = canonicalJournal(envelope.journal);
  let state = route?createRouteShift(seed,validateBonuses(record(envelope.bonuses) as unknown as RunBonuses,true),boundedInt(envelope.tier,'Contract tier',1,6),validateShiftPlan(envelope.plan),routeCampaign?validateCampaignSnapshot(envelope.campaign):undefined):company?createCompanyShift(seed,validateBonuses(record(envelope.bonuses) as unknown as RunBonuses,true),boundedInt(envelope.tier,'Contract tier',1,6),validateShiftPlan(envelope.plan),campaign?validateCampaignSnapshot(envelope.campaign):undefined):contract ? createExpeditionQuarter(seed,validateBonuses(record(envelope.bonuses) as unknown as RunBonuses,true),boundedInt(envelope.tier,'Contract tier',1,6)) : expedition ? createExpeditionQuarter(seed,validateBonuses(record(envelope.bonuses) as unknown as RunBonuses)) : board ? createBoardQuarter(seed) : createQuarter(seed);
  for (let i = 0; i < journal.length; i++) {
    try {
      const next = dispatchQuarter(state, journal[i]!);
      if (next.journal.length !== state.journal.length + 1) {
        throw new Error('Command did not append exactly once.');
      }
      state = next;
    } catch (error) {
      throw new Error(`Illegal saved command ${i + 1}: ${message(error)}`);
    }
  }
  return state;
}

/** Read errors and invalid saves remain distinguishable from no save. Never clear on failure. */
export function loadQuarter(storage: Pick<Storage, 'getItem'>, key = SAVE_KEY): LoadResult {
  let text: string | null;
  try {
    text = storage.getItem(key);
  } catch (error) {
    return { status: 'error', message: `Could not read saved shift: ${message(error)}` };
  }
  if (text === null) return { status: 'empty' };
  try {
    const state = decodeQuarter(text);
    if ((key === BOARD_SAVE_KEY) !== Boolean(state.board || state.route)) throw new Error('Save belongs to a different playtest mode.');
    return { status: 'ok', state };
  } catch (error) {
    return { status: 'error', message: `Could not resume saved shift: ${message(error)}` };
  }
}

/** Serialization completes before touching storage; storage failures propagate honestly. */
export function saveQuarter(storage: Pick<Storage, 'setItem'>, state: QuarterState): void {
  const text = encodeQuarter(state);
  try {
    storage.setItem(state.board || state.route ? BOARD_SAVE_KEY : SAVE_KEY, text);
  } catch (error) {
    throw new Error(`Could not write saved shift: ${message(error)}`);
  }
}

/** Only an explicit caller/user discard may remove an old or incompatible save. */
export function clearQuarter(storage: Pick<Storage, 'removeItem'>, key = SAVE_KEY): void {
  try {
    storage.removeItem(key);
  } catch (error) {
    throw new Error(`Could not discard saved shift: ${message(error)}`);
  }
}
