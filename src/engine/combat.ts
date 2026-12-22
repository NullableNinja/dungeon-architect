import { CONTENT, contentFor } from './content';
import { doctrineActive, EMPLOYEES } from './shiftPlan';
import { battleReward, entryDamage, lordAttack, monsterStats, poisonDamage } from './modifiers';
import { generateHero, type Hero, type RunState } from './state';
import { createRng } from './rng';
import { ROUTE_TUNING, branchLabel, branchOf, chooseBranch, heroDie, routeSquares, type SquareId } from './route';

export type BattleKind = 'regular' | 'elite' | 'champion';

export interface BattleSnapshot {
  heroHp: number;
  coreHp: number;
  monsterHp: Record<string, number>;
  roomId: string | null;
  /** Hero-route pawn position (route mode only). */
  square?: SquareId | 'entrance' | 'king';
}

export interface BattleEvent {
  id: string;
  kind: 'entry' | 'trap' | 'attack' | 'damage' | 'status' | 'ko' | 'exit' | 'reward' | 'settlement' | 'timeout' | 'roll' | 'move';
  message: string;
  sourceId?: string;
  targetId?: string;
  amount?: number;
  snapshot: BattleSnapshot;
}

export interface BattleSession {
  id: string;
  hero: Hero;
  kind: BattleKind;
  cursor: number;
  initial: BattleSnapshot;
  events: BattleEvent[];
  outcome: 'win' | 'loss' | 'retreat';
  reward: number;
}

type MonsterDefinition = (typeof CONTENT.monsters)[number];
type EventDetail = Pick<BattleEvent, 'sourceId' | 'targetId' | 'amount'>;
type CombatResult = { run: RunState; battle: BattleSession };

function natural(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

function positive(value: number): boolean {
  return natural(value) && value > 0;
}

function requireValue<T>(entry: T | undefined, message: string): T {
  if (!entry) throw new Error(message);
  return entry;
}

/** Pure, collision-free mechanical identity of the pre-battle state. Display names are cosmetic. */
function battleId(run: RunState, hero: Hero, kind: BattleKind): string {
  return 'battle:' + JSON.stringify([
    run.version, run.seed, run.incident, run.gold, run.core.hp, run.core.maxHp,
    run.roster.map(member => [member.id, member.definitionId]),
    run.rooms.map(room => [
      room.id, room.definitionId, room.occupantIds, room.trapId ?? null, room.attachedPathId ?? null,
    ]),
    hero.id, hero.classId, hero.personalityId, hero.level, hero.hp, hero.maxHp, hero.attack, hero.defense,
    kind, run.upgradeIds ?? [],
    ...(run.companyBonuses ? [run.companyBonuses] : []),
    ...(run.shiftPlan ? [run.shiftPlan,run.doctrineIds??[]] : []),
    ...(run.campaign?[run.campaign,run.rooms.map(r=>r.renovation??null)]:[]),
    ...(run.heroRoute?['route',run.rooms.map(r=>r.square??null)]:[]),
  ]);
}

function assertHero(run: RunState, hero: Hero): void {
  if (hero.id !== generateHero(run.seed, run.incident,false,run.shiftPlan).id
      || !contentFor(run).classes.some(entry => entry.id === hero.classId)
      || !contentFor(run).personalities.some(entry => entry.id === hero.personalityId)
      || !positive(hero.level) || !positive(hero.maxHp) || !positive(hero.hp) || hero.hp > hero.maxHp
      || !positive(hero.attack) || !natural(hero.defense)) {
    throw new Error('Invalid hero for this incident.');
  }
}

/** Precompute one complete combat using only the immutable run snapshot and authored content. */
function simulateBattle(run: RunState, inputHero: Hero, kind: BattleKind): BattleSession {
  const hero = { ...inputHero };
  const content=contentFor(run),plan=run.shiftPlan,promotion=plan?.promotion??0;
  const doctrine=(id:Parameters<typeof doctrineActive>[1])=>doctrineActive(run,id);
  const supervisor=plan?EMPLOYEES.find(d=>d.id===plan.employee)!.name:'';
  const id = battleId(run, hero, kind);
  const heroClass = requireValue(content.classes.find(entry => entry.id === hero.classId), 'Unknown hero class.');
  const personality = requireValue(content.personalities.find(entry => entry.id === hero.personalityId), 'Unknown hero personality.');
  const roster = new Map<string, MonsterDefinition>();
  for (const member of run.roster) {
    if (!member.id || roster.has(member.id) || member.id === hero.id || member.id === CONTENT.lord.id) {
      throw new Error('Invalid or duplicate roster identity.');
    }
    const definition = requireValue(content.monsters.find(entry => entry.id === member.definitionId), 'Unknown roster member.');
    roster.set(member.id, { ...definition, ...monsterStats(run, member.definitionId) });
  }
  if (roster.size > content.rules.rosterCapacity) throw new Error('Roster capacity exceeded.');

  const roomIds = new Set<string>();
  const assignedIds = new Set<string>();
  const rooms = run.rooms.map(room => {
    if (!room.id || roomIds.has(room.id) || room.id === CONTENT.lord.id) throw new Error('Invalid or duplicate room identity.');
    roomIds.add(room.id);
    const definition = requireValue(content.rooms.find(entry => entry.id === room.definitionId), 'Unknown room definition.');
    if (room.occupantIds.length > definition.capacity) throw new Error('Room capacity exceeded.');
    for (const occupant of room.occupantIds) {
      if (!roster.has(occupant) || assignedIds.has(occupant)) throw new Error('Invalid or duplicate room occupant.');
      assignedIds.add(occupant);
    }
    if (room.trapId && (definition.trapSlots < 1 || !content.traps.some(entry => entry.id === room.trapId))) {
      throw new Error('Invalid room trap.');
    }
    return { ...room, definition };
  });
  const paths = rooms.filter(room => room.definition.kind === 'path');
  const supports = rooms.filter(room => room.definition.kind === 'support');
  if (!paths.length || paths.length > content.rules.pathSlots || supports.length > content.rules.supportSlots) {
    throw new Error('Invalid dungeon path or support capacity.');
  }
  if (supports.length && run.incident <= content.rules.supportUnlockIncident) {
    throw new Error('Support rooms are not unlocked.');
  }
  for (const support of supports) {
    if (support.attachedPathId && !paths.some(room => room.id === support.attachedPathId && room.occupantIds.length)) {
      throw new Error('Invalid support room attachment.');
    }
  }

  const monsterHp: Record<string, number> = Object.fromEntries(
    [...roster].map(([memberId, definition]) => [memberId, definition.hp]),
  );
  let heroHp = hero.hp;
  let coreHp = run.core.hp;
  let roomId: string | null = null;
  let square: NonNullable<BattleSnapshot['square']> = 'entrance';
  let poison: { turns: number; damage: number; sourceId: string } | null = null;
  let netSource: string | null = null;
  let netTurns=0;
  let heroNormalAttackUsed = false;
  const monsterAttackUsed = new Set<string>();
  const events: BattleEvent[] = [];
  let directTraps=0, activatedTraps=0, tolls=0, supervisorAssists=0;
  let supervisorUsed=false, cryptRevive=false, unionRevive=false, orderShield=false, doctrineShield=false, towerSeal=false, firstStaffed=false;
  const roomShields=new Set<string>();
  const doctorHealed=new Set<string>(),repairHealed=new Set<string>();
  const staffedDistinct=new Set(paths.filter(room=>room.occupantIds.length).map(room=>room.definitionId)).size;
  const pathById=()=>paths.find(r=>r.id===roomId);
  const snapshot = (): BattleSnapshot => ({ heroHp, coreHp, monsterHp: { ...monsterHp }, roomId, ...(run.heroRoute ? { square } : {}) });
  const initial = snapshot();

  function emit(eventKind: BattleEvent['kind'], message: string, detail: EventDetail = {}): void {
    events.push({ id: `${id}:event:${events.length + 1}`, kind: eventKind, message, ...detail, snapshot: snapshot() });
  }

  function hurtHero(damage: number, sourceId: string, reason: string): void {
    const amount = Math.min(heroHp, damage);
    heroHp -= amount;
    emit('damage', `${hero.name} takes ${amount} damage (${reason}).`, { sourceId, targetId: hero.id, amount });
    if (heroHp === 0) emit('ko', `${hero.name} is defeated.`, { sourceId, targetId: hero.id });
  }

  function hurtDefender(targetId: string, damage: number, reason: string): void {
    const lord = targetId === CONTENT.lord.id;
    const hp = lord ? coreHp : monsterHp[targetId]!;
    const amount = Math.min(hp, damage);
    const name = lord ? CONTENT.lord.name : roster.get(targetId)!.name;
    if (lord) coreHp -= amount;
    else monsterHp[targetId] = hp - amount;
    emit('damage', `${name} takes ${amount} damage (${reason}).`, { sourceId: hero.id, targetId, amount });
    if (hp - amount === 0) {
      let restored=0,reason='';
      if(!lord&&plan){
        if(plan.employee==='skeleton'&&!supervisorUsed){supervisorUsed=true;restored=2+promotion;reason='Supervisor: '+supervisor+' approves a death waiver';}
        else if(plan.region==='crypt'&&!cryptRevive){cryptRevive=true;restored=2;reason='Region: Crypt & Co. reinstates a fallen employee';}
        else if(doctrine('union')&&!unionRevive){unionRevive=true;restored=3;reason='Doctrine: Union Benefits rescinds a death notice';}
      }
      if(restored>0){monsterHp[targetId]=Math.min(roster.get(targetId)!.hp,restored);emit('status',reason+' · restored '+monsterHp[targetId]+' HP.',{sourceId:CONTENT.lord.id,targetId,amount:monsterHp[targetId]});}
      else emit('ko', name+' is defeated.', { sourceId: hero.id, targetId });
    }
  }

  function directEntryDamage(base: number, sourceId: string, sourceName: string): void {
    const modifier = personality.entryDamageModifier ?? 0;
    const cascade=doctrine('cascade')&&directTraps>0?3:0;
    directTraps++;
    const amount = Math.max(0, entryDamage(run, base) + modifier+cascade);
    const reason = modifier
      ? `${sourceName}, ${personality.name} ${modifier > 0 ? '+' : ''}${modifier} entry damage`
      : sourceName;
    if(cascade)emit('status','Doctrine: Chain of Custody adds 3 damage to the next direct trap.',{sourceId,targetId:hero.id,amount:3});
    if(plan?.region==='foundry')emit('status','Region: Infernal Foundry amplifies direct traps by 2.',{sourceId,targetId:hero.id,amount:2});
    emit('trap', reason, { sourceId, targetId: hero.id, amount });
    hurtHero(amount, sourceId, reason);
  }

  function applyPoison(damage: number, turns: number, sourceId: string, sourceName: string): void {
    damage = poisonDamage(run, damage);
    if(plan){turns+=Number(doctrine('poison'))+Number(plan.region==='sewer'&&sourceId.includes(':trap:'));damage=Math.max(damage,poison?.damage??0);}
    poison = { damage, turns: Math.max(turns, poison?.turns ?? 0), sourceId };
    emit('status', `${sourceName} applies poison: ${damage} damage for ${poison.turns} hero turns.`,
      { sourceId, targetId: hero.id, amount: damage });
  }

  function healDefender(targetId:string,amount:number,reason:string):void {
    const old=monsterHp[targetId]!;
    const next=Math.min(roster.get(targetId)!.hp,old+amount);
    if(next>old){monsterHp[targetId]=next;emit('status',reason+' restores '+(next-old)+' HP.',{sourceId:targetId,targetId,amount:next-old});}
  }
  function healCore(amount:number,reason:string):void {
    const old=coreHp;
    coreHp=Math.min(run.core.maxHp,coreHp+amount);
    if(coreHp>old)emit('status',reason+' restores '+(coreHp-old)+' core HP.',{sourceId:CONTENT.lord.id,targetId:CONTENT.lord.id,amount:coreHp-old});
  }

  function heroTurn(targetId: string): void {
    if (poison) {
      const effect = poison;
      hurtHero(effect.damage, effect.sourceId, 'poison');
      effect.turns -= 1;
      if (effect.turns === 0) poison = null;
      if (heroHp === 0) return;
    }
    if (netSource) {
      emit('status', hero.name+(plan&&netSource.includes(':trap:FROST_SEAL')?' loses a normal attack to Frost Seal.':plan&&!netSource.includes(':trap:')?' loses a normal attack to administrative delay.':' loses a normal attack to a net.'), { sourceId: netSource, targetId: hero.id });
      netTurns--;if(netTurns<=0)netSource=null;
      return;
    }
    if(plan?.region==='tower'&&staffedDistinct>=2&&!towerSeal){towerSeal=true;emit('status','Region: Anomalous Tower arcane seal cancels the first attack.',{sourceId:CONTENT.lord.id,targetId:hero.id});return;}
    if(plan?.employee==='warden'&&targetId===CONTENT.lord.id&&!supervisorUsed&&coreHp<=run.core.maxHp*(.5+promotion*.1)){supervisorUsed=true;emit('status','Supervisor: '+supervisor+' intercepts a low-integrity core attack.',{sourceId:CONTENT.lord.id,targetId:hero.id});return;}
    const currentRoom=pathById();
    if(doctrine('reinforce')&&currentRoom?.trapId&&currentRoom.occupantIds.length&&!roomShields.has(currentRoom.id)){roomShields.add(currentRoom.id);emit('status','Doctrine: Emergency Ordinance blocks the first hostile strike in this room.',{sourceId:currentRoom.id,targetId:hero.id});return;}
    const name = targetId === CONTENT.lord.id ? CONTENT.lord.name : roster.get(targetId)!.name;
    const defense = targetId === CONTENT.lord.id ? CONTENT.lord.defense + (run.heroRoute ? ROUTE_TUNING.lordDefense : 0) : roster.get(targetId)!.defense;
    let attack = hero.attack;
    const modifiers: string[] = [];
    if (heroClass.lowHealthAttackBonus !== undefined && heroClass.lowHealthThreshold !== undefined
        && heroHp <= hero.maxHp * heroClass.lowHealthThreshold) {
      attack += heroClass.lowHealthAttackBonus;
      modifiers.push(`${heroClass.name} low-health +${heroClass.lowHealthAttackBonus} ATK`);
    }
    if (!heroNormalAttackUsed && personality.firstNormalAttackModifier !== undefined) {
      attack = Math.max(1, attack + personality.firstNormalAttackModifier);
      modifiers.push(`${personality.name} ${personality.firstNormalAttackModifier} ATK`);
    }
    heroNormalAttackUsed = true;
    const penetration = heroClass.armorPenetration ?? 0;
    if (penetration > 0) modifiers.push(`${heroClass.name} ${penetration} defense penetration`);
    if(plan?.order==='aggressive'){attack++;modifiers.push('Standing order: Aggressive +1 adventurer ATK');}
    if(doctrine('hazard')){attack++;modifiers.push('Doctrine: Unregulated Hazards +1 adventurer ATK');}
    let amount = Math.max(1, attack - Math.max(0, defense - penetration));
    if(currentRoom?.renovation?.kind==='barricade'&&targetId!==CONTENT.lord.id){const blocked=Math.min(amount,currentRoom.renovation.level*2);amount-=blocked;modifiers.push('Barricades -'+blocked+' damage');}
    if(plan&&currentRoom&&targetId!==CONTENT.lord.id&&currentRoom.occupantIds.some(other=>other!==targetId&&roster.get(other)?.id==='WARDEN'&&monsterHp[other]!>0)){
      const blocked=Math.min(amount,2);amount-=blocked;modifiers.push('Stone Warden shielding -'+blocked+' damage');emit('status','Stone Warden shields a coworker from '+blocked+' damage.',{sourceId:currentRoom.id,targetId,amount:blocked});
    }
    if(targetId===CONTENT.lord.id){
      if(plan?.order==='protective'&&!orderShield){orderShield=true;const blocked=Math.min(amount,3);amount-=blocked;modifiers.push('Standing order: Protective -'+blocked+' damage');emit('status','Standing order: Protective blocks '+blocked+' core damage.',{sourceId:CONTENT.lord.id,targetId,amount:blocked});}
      if(doctrine('insurance')&&!doctrineShield&&amount>0){doctrineShield=true;const blocked=Math.min(amount,5);amount-=blocked;modifiers.push('Doctrine: Damage Waiver -'+blocked+' damage');emit('status','Doctrine: Damage Waiver blocks '+blocked+' core damage.',{sourceId:CONTENT.lord.id,targetId,amount:blocked});}
      if(plan?.employee==='slime'&&!supervisorUsed&&amount>0){supervisorUsed=true;const blocked=Math.min(amount,4+promotion);amount-=blocked;modifiers.push('Supervisor: '+supervisor+' absorption');emit('status','Supervisor: '+supervisor+' absorbs '+blocked+' core damage.',{sourceId:CONTENT.lord.id,targetId,amount:blocked});}
    }
    const reason = modifiers.length ? modifiers.join('; ') : 'normal attack';
    emit('attack', `${hero.name} attacks ${name} (${reason}).`, { sourceId: hero.id, targetId, amount });
    hurtDefender(targetId, amount, reason);
  }

  function monsterAttack(memberId: string, supportBonus: number): void {
    const member = roster.get(memberId)!;
    let attack = member.attack + supportBonus;
    const modifiers: string[] = [];
    if (supportBonus > 0) modifiers.push(`Blacksmith +${supportBonus} ATK`);
    if (run.heroRoute && ROUTE_TUNING.guardAttack) { attack += ROUTE_TUNING.guardAttack; modifiers.push(`home turf +${ROUTE_TUNING.guardAttack} ATK`); }
    const firstAttack = !monsterAttackUsed.has(memberId);
    if (firstAttack && personality.id === 'GREEDY' && member.firstAttackBonusVsGreedy) {
      attack += member.firstAttackBonusVsGreedy;
      modifiers.push(`Greedy opening +${member.firstAttackBonusVsGreedy} ATK`);
    }
    const currentRoom=pathById();
    let bypass=0;
    if(plan){
      if(plan.order==='aggressive'&&firstAttack){attack+=2;modifiers.push('Standing order: Aggressive +2 ATK');}
      if(doctrine('ambush')&&firstAttack){bypass+=2;modifiers.push('Doctrine: Ambush Committee -2 enemy DEF');}
      if(doctrine('buddy')&&(currentRoom?.occupantIds.filter(other=>monsterHp[other]!>0).length??0)>=2){attack+=2;modifiers.push('Doctrine: Buddy System +2 ATK');}
      if(doctrine('support')&&supportBonus>0){attack+=2;modifiers.push('Doctrine: Cross-Department Training +2 ATK');}
      if(firstAttack&&plan.employee==='goblin'&&supervisorAssists<(promotion>=2?2:1)){supervisorAssists++;attack+=2+promotion;modifiers.push('Supervisor: '+supervisor+' assist +'+(2+promotion)+' ATK');}
      if(currentRoom?.definitionId==='BONE_OFFICE'&&member.id==='SKELETON_CLERK'){attack+=2;modifiers.push('Bone Office synergy +2 ATK');}
      if(currentRoom?.definitionId==='VAULT_DESK'&&member.id==='MIMIC'&&firstAttack){attack+=2;modifiers.push('Vault Desk synergy +2 ATK');}
      if(currentRoom?.definitionId==='HAUNTED_HALL'&&member.id==='GHOST'){bypass+=2;modifiers.push('Haunted Hall synergy -2 enemy DEF');}
    }
    if(currentRoom?.renovation?.kind==='training'){attack+=currentRoom.renovation.level*2;modifiers.push('Training hall +'+(currentRoom.renovation.level*2)+' ATK');}
    const amount = Math.max(1, attack - Math.max(0,hero.defense-bypass));
    const reason = modifiers.length ? modifiers.join('; ') : 'normal attack';
    emit('attack', `${member.name} attacks ${hero.name} (${reason}).`, { sourceId: memberId, targetId: hero.id, amount });
    hurtHero(amount, memberId, reason);
    monsterAttackUsed.add(memberId);
    if (heroHp > 0 && firstAttack && member.firstAttackPoison) {
      const extra=plan&&((currentRoom?.definitionId==='WEB_WORKSHOP'&&member.id==='SPIDER')||(currentRoom?.definitionId==='SLIME_DRAIN'&&member.id==='SLIME_ARCHIVIST'))?1:0;
      applyPoison(member.firstAttackPoison.damage, member.firstAttackPoison.turns+extra, memberId, member.name);
    }
    if(doctrine('medic')&&!doctorHealed.has(memberId)&&monsterHp[memberId]!<member.hp){doctorHealed.add(memberId);healDefender(memberId,3,'Doctrine: Mandatory Health Plan');}
    if(plan&&!repairHealed.has(memberId)&&monsterHp[memberId]!<member.hp&&supports.some(s=>s.definitionId==='REPAIR_BAY'&&s.attachedPathId===currentRoom?.id)){repairHealed.add(memberId);healDefender(memberId,2,'Repair Bay');}
  }

  function enterRoom(currentRoomId: string, name: string): void {
    roomId = currentRoomId;
    emit('entry', `${hero.name} enters ${name}.`, { sourceId: hero.id, targetId: currentRoomId });
  }

  function leaveRoom(name: string): void {
    const previous = roomId!;
    roomId = null;
    emit('exit', `${hero.name} leaves ${name}.`, { sourceId: hero.id, targetId: previous });
  }

  function timeout(): void {
    emit('timeout', `${hero.name} retreats after ${CONTENT.rules.maxRoundsPerRoom} rounds (combat bound reached).`,
      { sourceId: hero.id });
  }

  let outcome: BattleSession['outcome'] | undefined;let officeGold=0;
  type PathRoom = (typeof paths)[number];
  /** One room visit. Passing fires the room's own hazards; landing (always true off-route) also fights its occupants. */
  function visitRoom(room: PathRoom, previous: PathRoom | undefined, first: boolean, landed: boolean): BattleSession['outcome'] | undefined {
    if (landed) enterRoom(room.id, room.definition.name);
    if(room.renovation?.kind==='treasury')officeGold+=room.renovation.level*3;
    if(room.renovation?.kind==='arcane'){const amount=room.renovation.level*4;emit('trap','Arcane workshop discharges.',{sourceId:room.id,targetId:hero.id,amount});hurtHero(amount,room.id,'arcane workshop');if(heroHp===0)return 'win';}
    if(plan&&first){
      if(plan.region==='sewer')applyPoison(1,2,room.id,'Region: Sewer Services');
      if(plan.region==='portal'){emit('trap','Region: Portal Logistics ricochet.',{sourceId:room.id,targetId:hero.id,amount:3});hurtHero(3,room.id,'planar ricochet');}
      if(heroHp>0&&doctrine('toll')&&personality.id==='GREEDY'){emit('trap','Doctrine: Aggressive Accounting charges a greedy intruder in HP.',{sourceId:room.id,targetId:hero.id,amount:5});hurtHero(5,room.id,'aggressive accounting');}
      if(plan.employee==='mimic'&&personality.id==='GREEDY'){netSource=room.id;netTurns=Math.max(1,netTurns);emit('status','Supervisor: '+supervisor+' delays this greedy customer at the toll counter.',{sourceId:room.id,targetId:hero.id});}
    }
    if(heroHp>0&&previous&&doctrine('adjacent')){const damage=previous.definitionId===room.definitionId?4:2;emit('trap','Doctrine: Haunted Infrastructure creates adjacency resonance.',{sourceId:room.id,targetId:hero.id,amount:damage});hurtHero(damage,room.id,'adjacency resonance');}
    if(heroHp>0&&plan?.region==='foundry'&&supports.some(s=>s.attachedPathId===room.id)){emit('trap','Region: Infernal Foundry support hammer strikes.',{sourceId:room.id,targetId:hero.id,amount:2});hurtHero(2,room.id,'support hammer');}
    if(heroHp>0&&landed&&room.occupantIds.length&&!firstStaffed){firstStaffed=true;if(doctrine('mimic')&&room.occupantIds.some(id=>roster.get(id)?.id==='MIMIC')){netSource=room.id;netTurns=Math.max(1,netTurns);emit('status','Doctrine: Surprise Invoice delays the intruder.',{sourceId:room.id,targetId:hero.id});}}
    if(heroHp===0)return 'win';
    if (room.definition.entryDamage !== undefined) {
      directEntryDamage(room.definition.entryDamage, room.id, room.definition.name);
    }
    if (heroHp === 0) return 'win';

    if (room.trapId) {
      const trap = content.traps.find(entry => entry.id === room.trapId)!;
      const effect = trap.effect;
      activatedTraps++;
      if(trap.id==='TOLL_GATE')tolls++;
      if(plan?.employee==='spider'&&!supervisorUsed){supervisorUsed=true;applyPoison(1+Math.floor(promotion/2),2+promotion,room.id,'Supervisor: '+supervisor);}
      // A trap instance fires at most once: its room is entered once per encounter.
      const sourceId = `${room.id}:trap:${trap.id}`;
      switch (effect.kind) {
        case 'damage':
          directEntryDamage(effect.damage, sourceId, trap.name);
          break;
        case 'poison':
          emit('trap', `${trap.name} activates.`, { sourceId, targetId: hero.id });
          applyPoison(effect.damage, effect.turns, sourceId, trap.name);
          break;
        case 'skip-turn':
          emit('trap', `${trap.name} activates.`, { sourceId, targetId: hero.id });
          netSource = sourceId; netTurns=effect.turns;
          emit('status',effect.turns===1?trap.name+' will prevent the next normal hero attack.':trap.name+' will prevent the next '+effect.turns+' normal hero attacks.', { sourceId, targetId: hero.id });
          break;
      }
    }
    if (heroHp === 0) return 'win';

    if (!landed) return undefined;
    const occupants = run.roster.filter(member => room.occupantIds.includes(member.id)).map(member => member.id);
    const alive = () => occupants.filter(memberId => monsterHp[memberId]! > 0);
    const supportBonus = supports.filter(support => support.attachedPathId === room.id)
      .reduce((sum, support) => sum + (support.definition.occupantAttackBonus ?? 0), 0);
    for (let rounds = 0; alive().length > 0 && rounds < CONTENT.rules.maxRoundsPerRoom; rounds += 1) {
      for (const memberId of alive()) {
        monsterAttack(memberId, supportBonus);
        if (heroHp === 0) break;
      }
      if (heroHp === 0) break;
      if(rounds===0&&doctrine('overtime')&&alive().length){emit('status','Doctrine: Mandatory Overtime grants a second opening strike.',{sourceId:alive()[0],targetId:hero.id});monsterAttack(alive()[0]!,supportBonus);}
      if(heroHp===0)break;
      heroTurn(alive()[0]!);
      if (heroHp === 0) break;
    }
    if (heroHp === 0) return 'win';
    if (alive().length > 0) { timeout(); return 'retreat'; }
    leaveRoom(room.definition.name);
    return undefined;
  }
  if (!run.heroRoute) {
    for (const [roomIndex, room] of paths.entries()) {
      outcome = visitRoom(room, paths[roomIndex - 1], roomIndex === 0, true);
      if (outcome) break;
    }
  } else {
    // DEC-036 hero route: roll, hop square by square; passing fires hazards, landing also fights.
    const { branch, reason } = chooseBranch(run, hero);
    const route = routeSquares(branch);
    const die = heroDie(hero, kind === 'champion');
    const bySquare = new Map(paths.filter(room => room.square).map(room => [room.square!, room] as const));
    let position = 0, rolls = 0, visited = false, forkAnnounced = false;
    walk: while (position < route.length) {
      rolls += 1;
      const value = 1 + Math.floor(createRng(run.seed, `hero-route:${run.incident}:${rolls}`).nextFloat() * die);
      emit('roll', `${hero.name} rolls ${value} on a D${die}.`, { sourceId: hero.id, amount: value });
      for (let step = 1; step <= value && position < route.length; step += 1) {
        const next = route[position]!;
        if (!forkAnnounced && branchOf(next)) {
          forkAnnounced = true;
          emit('status', `Fork: ${hero.name} takes the ${branchLabel(branch)} branch. ${reason}`, { sourceId: hero.id });
        }
        const previous = position > 0 ? bySquare.get(route[position - 1]!) : undefined;
        position += 1;
        square = next;
        const room = bySquare.get(next);
        const landed = step === value;
        emit('move', room ? `${hero.name} ${landed ? 'lands on' : 'passes'} ${room.definition.name}.` : `${hero.name} ${landed ? 'stops in' : 'walks along'} the corridor.`, { sourceId: hero.id, targetId: next });
        if (room) {
          outcome = visitRoom(room, previous, !visited, landed);
          visited = true;
          if (outcome) break walk;
        }
      }
    }
    if (!outcome) { square = 'king'; emit('move', `${hero.name} reaches the ${CONTENT.lord.name}'s chamber.`, { sourceId: hero.id, targetId: 'king' }); }
  }

  if (!outcome) {
    enterRoom(CONTENT.lord.id, CONTENT.lord.name + "'s chamber");
    for (let rounds = 0; rounds < CONTENT.rules.maxRoundsPerRoom && coreHp > 0 && heroHp > 0; rounds += 1) {
      const amount = Math.max(1, lordAttack(run) + (run.heroRoute ? ROUTE_TUNING.lordAttack : 0) - hero.defense);
      emit('attack', `${CONTENT.lord.name} attacks ${hero.name}.`, { sourceId: CONTENT.lord.id, targetId: hero.id, amount });
      hurtHero(amount, CONTENT.lord.id, 'normal attack');
      if (heroHp > 0) heroTurn(CONTENT.lord.id);
    }
    if (heroHp === 0) outcome = 'win';
    else if (coreHp === 0) outcome = 'loss';
    else { timeout(); outcome = 'retreat'; }
  }

  // Provisional contract treats a bounded retreat as a successful dungeon defense.
  let reward = outcome === 'loss' ? 0 : battleReward(run, kind);
  if(outcome!=='loss'&&plan){
    const add=(gold:number,reason:string)=>{if(gold<=0)return;reward+=gold;emit('status',reason+' · +'+gold+' run gold.',{sourceId:CONTENT.lord.id,targetId:CONTENT.lord.id,amount:gold});};
    if(plan.order==='frugal'&&coreHp===run.core.hp)add(3,'Standing order: Frugal flawless-core bonus');
    if(plan.order==='salvage')add([...assignedIds].filter(id=>monsterHp[id]!>0).length+(activatedTraps?2:0),'Standing order: Salvage earns recovery fees');
    if(plan.employee==='mimic'&&personality.id==='GREEDY')add(3+promotion*2,'Supervisor: '+supervisor+' collection commission');
    if(plan.region==='portal')add(new Set(paths.map(r=>r.definitionId)).size*2,'Region: Portal Logistics pays dimensional fees');
    if(officeGold)add(officeGold,'Toll office collects fees');
    if(tolls)add(tolls*3,'Toll Gate collects admission fees');
    if(doctrine('toll'))add(3,'Doctrine: Aggressive Accounting defense fees');
    if(doctrine('salvage'))add(paths.filter(r=>r.trapId).length*2,'Doctrine: Waste Not rebates');
    if(plan.region==='crypt')healCore(paths.filter(r=>r.occupantIds.length).length,'Region: Crypt & Co. afterlife maintenance');
    if(doctrine('insurance'))healCore(2,'Doctrine: Damage Waiver');
    if(doctrine('clinic'))healCore(2,'Doctrine: Restore the Break Room');
    if(plan.employee==='slime'&&promotion>=2)healCore(2,'Supervisor: '+supervisor+' archive restoration');
  }
  if (reward > 0) {
    emit('reward', `Earned ${reward} gold after ${outcome === 'retreat' ? 'hero retreat' : 'hero defeat'}.`,
      { sourceId: hero.id, targetId: CONTENT.lord.id, amount: reward });
  }
  // A snapshot at the final event shows actual battle damage. Ordinary monsters recover
  // implicitly in the next encounter, since only the roster (not monster HP) persists.
  emit('settlement', outcome === 'loss'
    ? 'Core destroyed. Encounter lost.'
    : outcome === 'retreat'
      ? 'Hero retreated at the round limit. Dungeon survives.'
      : 'Hero defeated. Dungeon survives.');
  return { id, hero, kind, cursor: 0, initial, events, outcome, reward };
}

export function beginBattle(
  run: RunState,
  hero?: Hero,
  kind: BattleKind = 'regular',
): CombatResult {
  if (run.phase !== 'planning') throw new Error('Battle may begin only during planning.');
  if (!positive(run.core.hp) || !positive(run.core.maxHp) || run.core.hp > run.core.maxHp || !natural(run.gold)) {
    throw new Error('Invalid core or treasury.');
  }
  if (kind !== 'regular' && kind !== 'elite' && kind !== 'champion') throw new Error('Unknown battle kind.');
  const selectedHero = hero ?? generateHero(run.seed, run.incident, kind === 'elite',run.shiftPlan);
  assertHero(run, selectedHero);
  const battle = simulateBattle(run, selectedHero, kind);
  return {
    run: {
      ...run, phase: 'combat', battleId: battle.id, core: { ...run.core }, roomOffer: [...run.roomOffer],
      rooms: run.rooms.map(room => ({ ...room, occupantIds: [...room.occupantIds] })),
      roster: run.roster.map(member => ({ ...member })),
      upgradeIds: [...(run.upgradeIds ?? [])],
    },
    battle,
  };
}

/** Playback is pure and clock-independent: only consuming the final event settles the run. */
export function advanceBattle(run: RunState, battle: BattleSession, steps = 1): CombatResult {
  if (!positive(steps)) throw new Error('Battle steps must be a positive integer.');
  if (!natural(battle.cursor) || battle.cursor > battle.events.length) throw new Error('Invalid battle cursor.');
  const last = battle.events[battle.events.length - 1];
  if (last?.kind !== 'settlement') throw new Error('Invalid battle timeline.');
  if (run.battleId !== battle.id) throw new Error('No matching active or completed battle.');
  if (run.phase === 'settled' || run.phase === 'lost') {
    // Verify the completed session against the historical pre-battle state, never re-grant.
    const previous: RunState = {
      ...run, gold: run.gold - battle.reward, core: { ...run.core, hp: battle.initial.coreHp },
    };
    if (battle.cursor === battle.events.length && battle.id === battleId(previous, battle.hero, battle.kind)
        && run.core.hp === last.snapshot.coreHp && (run.phase === 'lost') === (battle.outcome === 'loss')) {
      return { run, battle };
    }
    throw new Error('Battle has already settled or does not match this run.');
  }
  if (run.phase !== 'combat' || battle.id !== battleId(run, battle.hero, battle.kind)
      || battle.cursor === battle.events.length) {
    throw new Error('No matching active battle.');
  }
  const cursor = Math.min(battle.cursor + steps, battle.events.length);
  const advanced = { ...battle, cursor };
  if (cursor < battle.events.length) return { run, battle: advanced };
  return {
    run: {
      ...run,
      phase: battle.outcome === 'loss' ? 'lost' : 'settled',
      gold: run.gold + battle.reward,
      upgradeIds: [...(run.upgradeIds ?? [])],
      core: { ...run.core, hp: last.snapshot.coreHp },
    },
    battle: advanced,
  };
}
