import { CONTENT, contentFor } from './engine/content';
import type { BattleSession } from './engine/combat';
import type { QuarterOffer, QuarterState } from './engine/quarter';
import type { RunState } from './engine/state';
import { monsterStats } from './engine/modifiers';

/** This projection never reads unconsumed combat events or changes gameplay. */
export function battleFrame(run: RunState, battle: BattleSession) {
  const event = battle.cursor > 0 ? battle.events[battle.cursor - 1] : undefined;
  const previousSnapshot=battle.cursor>1?battle.events[battle.cursor-2]!.snapshot:battle.initial;
  const content=contentFor(run);
  const snapshot = event?.snapshot ?? battle.initial;
  const room = run.rooms.find(item => item.id === snapshot.roomId);
  const lord = snapshot.roomId === CONTENT.lord.id;
  const path = run.rooms.filter(item => content.rooms.find(def => def.id === item.definitionId)?.kind === 'path');
  const defenders = lord ? [{
    id: CONTENT.lord.id, definitionId: CONTENT.lord.id, name: CONTENT.lord.name,
    hp: snapshot.coreHp, maxHp: run.core.maxHp,
  }] : (room?.occupantIds ?? []).flatMap(id => {
    const member = run.roster.find(item => item.id === id);
    const def = content.monsters.find(item => item.id === member?.definitionId);
    if (!def) return [];
    const maxHp = monsterStats(run, def.id).hp;
    return [{ id, definitionId: def.id, name: def.name, hp: snapshot.monsterHp[id] ?? maxHp, maxHp }];
  });
  const visited = new Set(battle.events.slice(0, battle.cursor).filter(item => item.kind === 'entry').map(item => item.targetId));
  return {
    event, snapshot, previousSnapshot, room, lord, path, defenders, visited,
    roomName: lord ? "Goblin King's chamber" : content.rooms.find(def => def.id === room?.definitionId)?.name ?? 'Dungeon entrance',
    settled: battle.cursor === battle.events.length,
  };
}

export function offerArtIndex(offer: QuarterOffer): number {
  if (offer.kind === 'event') {
    const eventId = offer.options.find(option => option.id.startsWith('event:'))?.id.split(':')[1];
    switch (eventId) {
      case 'GOBLIN_UNION': return 5;
      case 'SUSPICIOUS_EGG': return 3;
      case 'DUNGEON_INSPECTOR': return 2;
      case 'LOST_TOURIST': return 0;
      case 'MIMIC_ACCOUNTANT': return 14;
      default: return 3;
    }
  }
  const byKind:Record<string,number>={ 'starter-build':13, combat:1, construction:2, 'elite-review':1, upgrade:6,
    preparation:8, champion:11, merchant:4, recruit:5, loot:7, fork:3, vault:7, doctrine:6 };
  return byKind[offer.kind]??3;
}

/** History is the settlement receipt. Free planning edits cannot change gold/core. */
export function incidentReceipt(quarter: QuarterState) {
  const record = quarter.history.at(-1);
  const offer = quarter.pending;
  if (quarter.stage !== 'review' || quarter.battle || !offer || record?.incident !== quarter.run.incident) return null;
  const previous = quarter.history.at(-2);
  const command = [...quarter.journal].reverse().find(item => item.type === 'choose' && item.incident === record.incident);
  const selected = command?.type === 'choose' ? offer.options.find(item => item.id === command.optionId) : undefined;
  return {
    record, offer, selected,
    goldDelta: previous ? record.gold - previous.gold : null,
    coreDelta: previous ? record.coreHp - previous.coreHp : null,
    art: offerArtIndex(offer),
  };
}
