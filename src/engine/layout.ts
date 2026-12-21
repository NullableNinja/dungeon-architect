import { validateSpecialty, type RoomSpecialty } from './campaignRules';
import { contentFor, type RoomDefinition } from './content';
import { roomPrice, recruitPrice } from './shiftPlan';
import { eligibleUpgrade, trapCost } from './modifiers';
import type { RoomInstance, RosterMember, RunState } from './state';

/** Commands mutate only a private copy. Failures never change the input. */
function copyRun(run: RunState): RunState {
  return {
    ...run,
    core: { ...run.core },
    roomOffer: [...run.roomOffer],
    rooms: run.rooms.map(room => ({ ...room, occupantIds: [...room.occupantIds] })),
    roster: run.roster.map(member => ({ ...member })),
    upgradeIds: [...(run.upgradeIds ?? [])],
    ...(run.doctrineIds?{doctrineIds:[...run.doctrineIds]}:{}),
  };
}

function planningCopy(run: RunState): RunState {
  if (run.phase !== 'planning') throw new Error('Room and roster changes are only available during planning.');
  return copyRun(run);
}

function roomDefinition(run:RunState, definitionId: string): RoomDefinition {
  const definition = contentFor(run).rooms.find(entry => entry.id === definitionId);
  if (!definition) throw new Error('Unknown room definition.');
  return definition;
}

function roomInstance(run: RunState, roomId: string): RoomInstance {
  const room = run.rooms.find(entry => entry.id === roomId);
  if (!room) throw new Error('Room does not exist.');
  return room;
}

function isPath(run:RunState,room: RoomInstance): boolean {
  return roomDefinition(run,room.definitionId).kind === 'path';
}

function occupiedPath(run: RunState, roomId: string): RoomInstance {
  const target = roomInstance(run, roomId);
  if (!isPath(run,target) || target.occupantIds.length === 0) {
    throw new Error('Support must attach to an occupied path room.');
  }
  return target;
}

function requireSupportUnlocked(run: RunState): void {
  if (run.incident <= contentFor(run).rules.supportUnlockIncident) {
    throw new Error('Support rooms unlock after the first checkpoint review.');
  }
}

function pay(run: RunState, amount: number): void {
  if (!Number.isSafeInteger(amount) || amount < 0 || !Number.isSafeInteger(run.gold) || run.gold < amount) {
    throw new Error('Not enough gold.');
  }
  run.gold -= amount;
}

function addRoom(run: RunState, definitionId: string, attachedPathId?: string): RoomInstance {
  if (!Number.isSafeInteger(run.nextRoomId) || run.nextRoomId < 1 || run.nextRoomId === Number.MAX_SAFE_INTEGER) {
    throw new Error('Room ID counter is invalid.');
  }
  const id = `room:${run.nextRoomId}`;
  if (run.rooms.some(room => room.id === id)) throw new Error('Room ID counter is already in use.');
  const room: RoomInstance = { id, definitionId, occupantIds: [] };
  if (attachedPathId !== undefined) room.attachedPathId = attachedPathId;
  run.nextRoomId += 1;
  run.rooms.push(room);
  return room;
}

function addRecruit(run: RunState, definitionId: string): RosterMember {
  if (!contentFor(run).monsters.some(monster => monster.id === definitionId)) throw new Error('Unknown monster.');
  if (run.roster.length >= contentFor(run).rules.rosterCapacity) throw new Error('Roster is full.');
  if (!Number.isSafeInteger(run.nextRosterId) || run.nextRosterId < 1 || run.nextRosterId === Number.MAX_SAFE_INTEGER) {
    throw new Error('Monster ID counter is invalid.');
  }
  const id = `monster:${run.nextRosterId}`;
  if (run.roster.some(member => member.id === id)) throw new Error('Monster ID counter is already in use.');
  const member: RosterMember = { id, definitionId };
  run.nextRosterId += 1;
  run.roster.push(member);
  return member;
}

function detachInvalidSupport(run: RunState): void {
  for (const room of run.rooms) {
    if (room.attachedPathId === undefined) continue;
    const target = run.rooms.find(entry => entry.id === room.attachedPathId);
    if (!target || !isPath(run,target) || target.occupantIds.length === 0) delete room.attachedPathId;
  }
}

/** Choose exactly one starter path and its disclosed free recruit. */
export function chooseStarter(run: RunState, definitionId: string): RunState {
  if (run.phase !== 'starter' || run.incident !== 1 || run.rooms.length || run.roster.length) {
    throw new Error('Starter room has already been chosen.');
  }
  const definition = roomDefinition(run,definitionId);
  if (definition.kind !== 'path' || !run.roomOffer.includes(definitionId)) {
    throw new Error('Choose a path room from the current starter offer.');
  }
  const next = copyRun(run);
  const room = addRoom(next, definitionId);
  if (definition.starterMonsterId) {
    const member = addRecruit(next, definition.starterMonsterId);
    if (definition.starterRecruitPlacement === 'assigned') room.occupantIds.push(member.id);
  }
  next.roomOffer = [];
  next.incident = 2;
  next.phase = 'planning';
  return next;
}

/** Paid sandbox construction. The later incident director restricts offered choices. */
export function buildRoom(run: RunState, definitionId: string, attachedPathId?: string): RunState {
  const next = planningCopy(run);
  const definition = roomDefinition(run,definitionId);
  const count = next.rooms.filter(room => roomDefinition(run,room.definitionId).kind === definition.kind).length;
  if (definition.kind === 'path') {
    if (attachedPathId !== undefined) throw new Error('Path rooms cannot attach to another room.');
    if (count >= contentFor(run).rules.pathSlots) throw new Error('All path room slots are occupied.');
  } else {
    requireSupportUnlocked(next);
    if (count >= contentFor(run).rules.supportSlots) throw new Error('All support room slots are occupied.');
    if (attachedPathId === undefined) throw new Error('Choose an occupied path room for this support.');
    occupiedPath(next, attachedPathId);
  }
  pay(next, run.shiftPlan?roomPrice(run,definition.cost):definition.cost);
  addRoom(next, definitionId, attachedPathId);
  return next;
}

export function recruitMonster(run: RunState, definitionId: string): RunState {
  const definition = contentFor(run).monsters.find(entry => entry.id === definitionId);
  if (!definition || definition.recruitmentCost === undefined) throw new Error('Monster is not recruitable.');
  return recruitAtCost(run, definitionId,run.shiftPlan?recruitPrice(run,definition.recruitmentCost):definition.recruitmentCost);
}

/** Trusted offer and event command. The director owns eligibility and the disclosed price. */
export function recruitAtCost(run: RunState, definitionId: string, cost: number): RunState {
  const next = planningCopy(run);
  if (!contentFor(run).monsters.some(monster => monster.id === definitionId)) throw new Error('Unknown monster.');
  if (next.roster.length >= contentFor(run).rules.rosterCapacity) throw new Error('Roster is full.');
  pay(next, cost);
  addRecruit(next, definitionId);
  return next;
}

/** Only acquisition changes the roster or core; persistent bonuses remain derived from content. */
export function applyUpgrade(run: RunState, id: string): RunState {
  const next = planningCopy(run);
  if (!eligibleUpgrade(next, id)) throw new Error('Upgrade is not eligible.');
  const effect = contentFor(run).upgrades.find(upgrade => upgrade.id === id)!.effect;
  if (effect.kind === 'repair-core') {
    next.core.hp = Math.min(next.core.maxHp, next.core.hp + effect.amount);
  } else if (effect.kind === 'recruit') {
    for (let i = 0; i < effect.amount; i += 1) addRecruit(next, effect.targetId!);
  }
  next.upgradeIds!.push(id);
  return next;
}

/** Assign or move a single existing recruit. Null returns it to the roster. */
export function assignMonster(run: RunState, rosterId: string, roomId: string | null): RunState {
  const next = planningCopy(run);
  if (!next.roster.some(member => member.id === rosterId)) throw new Error('Monster is not in the roster.');
  const target = roomId === null ? undefined : roomInstance(next, roomId);
  if (target) {
    const definition = roomDefinition(run,target.definitionId);
    if (definition.kind !== 'path' || definition.capacity === 0) throw new Error('Room cannot house monsters.');
    const otherOccupants = target.occupantIds.filter(id => id !== rosterId).length;
    if (otherOccupants >= definition.capacity) throw new Error('Room is full.');
    if (target.occupantIds.includes(rosterId)) return next;
  }
  for (const room of next.rooms) room.occupantIds = room.occupantIds.filter(id => id !== rosterId);
  if (target) target.occupantIds.push(rosterId);
  detachInvalidSupport(next);
  return next;
}

/** Reorder path rooms without moving support or altering the support target ID. */
export function moveRoom(run: RunState, roomId: string, direction: -1 | 1): RunState {
  const next = planningCopy(run);
  if (direction !== -1 && direction !== 1) throw new Error('Choose an adjacent direction.');
  const room = roomInstance(next, roomId);
  if (!isPath(run,room)) throw new Error('Only path rooms can be reordered.');
  const paths = next.rooms.filter(room=>isPath(run,room));
  const index = paths.findIndex(entry => entry.id === roomId);
  const neighbor = paths[index + direction];
  if (!neighbor) throw new Error('Room is already at the end of the path.');
  const a = next.rooms.indexOf(room);
  const b = next.rooms.indexOf(neighbor);
  next.rooms[a] = neighbor;
  next.rooms[b] = room;
  return next;
}

/** UI must request explicit confirmation before calling this; no gold refund. */
export function removeRoom(run: RunState, roomId: string): RunState {
  const next = planningCopy(run);
  roomInstance(next, roomId);
  next.rooms = next.rooms.filter(room => room.id !== roomId);
  detachInvalidSupport(next);
  return next;
}

export function attachSupport(run: RunState, supportId: string, pathId: string): RunState {
  const next = planningCopy(run);
  requireSupportUnlocked(next);
  const room = roomInstance(next, supportId);
  if (isPath(run,room)) throw new Error('Choose a support room.');
  occupiedPath(next, pathId);
  room.attachedPathId = pathId;
  return next;
}

export function installTrap(run: RunState, roomId: string, trapId: string): RunState {
  const next = planningCopy(run);
  const room = roomInstance(next, roomId);
  const definition = roomDefinition(run,room.definitionId);
  const trap = contentFor(run).traps.find(entry => entry.id === trapId);
  if (!trap) throw new Error('Unknown trap.');
  if (definition.kind !== 'path' || definition.trapSlots === 0) throw new Error('Room has no trap slot.');
  if (room.trapId !== undefined) throw new Error('Room already has a trap installed.');
  pay(next, trapCost(next, trapId));
  room.trapId = trapId;
  return next;
}

export function directBuild(run:RunState,definitionId:string,attachedPathId?:string):RunState {
 if(!run.campaign)throw new Error('Direct construction requires a campaign shift.');
 const next=buildRoom(run,definitionId,attachedPathId);pay(next,3);return next;
}
export function renovateRoom(run:RunState,roomId:string,kind:RoomSpecialty):RunState {
 if(!run.campaign)throw new Error('Renovations require a campaign shift.');
 validateSpecialty(kind);const next=planningCopy(run),room=roomInstance(next,roomId);
 if(!isPath(next,room))throw new Error('Only path rooms can specialize.');
 if(room.renovation&&room.renovation.kind!==kind)throw new Error('This room already has a specialty.');
 const level=(room.renovation?.level??0)+1;if(level>3)throw new Error('Room is fully renovated.');
 pay(next,level*6);room.renovation={kind,level};return next;
}
