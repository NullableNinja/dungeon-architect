import type { CSSProperties } from 'react';
import type { BattleEvent, BattleSnapshot } from './engine/combat';
import { AtlasArt, hasAtlas } from './V03Art';
import './motion.css';

/** Presentation-only motion catalog. A clip is a distinct transform track, not a color variant.
 * Effects are shaped layers, selected by a *consumed* event. No callbacks advance the engine.
 */
export const MOTION_PROFILES = {
  WARRIOR: { attacks:['sword-cleave','sword-thrust','sword-uppercut'], accent:'#ffd58c', second:'#a65438', silhouette:'physical' },
  MAGE: { attacks:['arcane-orb','arcane-beam','arcane-nova'], accent:'#e4b1ff', second:'#8050b4', silhouette:'caster' },
  PALADIN: { attacks:['shield-bash','holy-seal','hammer-smite'], accent:'#fff3ae', second:'#c28b3d', silhouette:'armored' },
  ROGUE: { attacks:['dagger-flick','shadow-step','cross-cut'], accent:'#e9d3ec', second:'#62537d', silhouette:'nimble' },
  CLERIC: { attacks:['sun-ray','censer-swing','sanctuary-ring'], accent:'#ffedb1', second:'#978d4b', silhouette:'caster' },
  RANGER: { attacks:['arrow-flight','arrow-rain','snare-line'], accent:'#e8d4a0', second:'#6d8848', silhouette:'nimble' },
  GOBLIN_GUARD: { attacks:['spear-jab','shield-swipe','spear-sweep'], accent:'#f2cb72', second:'#7d522e', silhouette:'physical' },
  SPIDER: { attacks:['venom-spray','web-cast','fang-lunge'], accent:'#c3eb8f', second:'#598e45', silhouette:'crawler' },
  MIMIC: { attacks:['jaw-snap','lid-slam','coin-burst'], accent:'#ffe7a3', second:'#c88f42', silhouette:'box' },
  GOBLIN_KING: { attacks:['royal-orb','royal-decree','scepter-slam'], accent:'#efc6ff', second:'#a460b9', silhouette:'royal' },
  SKELETON_CLERK: { attacks:['bone-throw','ledger-slam','quill-storm'], accent:'#f8f0cc', second:'#8b7962', silhouette:'rattle' },
  SLIME_ARCHIVIST: { attacks:['slime-splash','slime-roll','slime-bubble'], accent:'#acebb9', second:'#3e9a79', silhouette:'blob' },
  WARDEN: { attacks:['chain-lash','iron-bash','lock-drop'], accent:'#dfdbe6', second:'#826d7a', silhouette:'armored' },
  GARGOYLE: { attacks:['stone-dive','wing-gust','rubble-fall'], accent:'#dcd6c7', second:'#807f78', silhouette:'winged' },
  GHOST: { attacks:['spectral-wisp','haunt-ring','eerie-pass'], accent:'#ccf5f1', second:'#7b9fb7', silhouette:'floating' },
} as const;
export type MotionProfile = keyof typeof MOTION_PROFILES;
export type MotionPhase = 'idle'|'attack'|'hit'|'status'|'entry'|'exit'|'ko'|'rally'|'defeated';
export type ActorMotion = { clip: string; phase: MotionPhase; effect?: string; hpDelta: number; palette: readonly [string,string] };
export interface MotionActor { id:string; definitionId:string; hp:number; maxHp:number; }
export const ACTOR_CLIP_VARIANTS = ['idle','attack-a','attack-b','attack-c','hit-light','hit-heavy','entry','exit','ko','rally'] as const;
const profileOf=(id:string):MotionProfile=>Object.hasOwn(MOTION_PROFILES,id)?id as MotionProfile:'GOBLIN_GUARD';
const clipOf=(id:MotionProfile,variant:typeof ACTOR_CLIP_VARIANTS[number])=>`da-${id.toLowerCase().replaceAll('_','-')}-${variant}`;

const STATUS_MOTIONS = {
  poison:['da-status-poison','poison-ripple'], frost:['da-status-frost','frost-shards'],
  net:['da-status-net','net-weave'], heal:['da-status-heal','healing-cross'],
  shield:['da-status-shield','shield-dome'], revive:['da-status-revive','revival-petals'],
  acid:['da-status-acid','acid-drip'], reflect:['da-status-reflect','mirror-spark'],
  boost:['da-status-boost','promotion-chevrons'], toll:['da-status-toll','toll-coins'],
  policy:['da-status-policy','policy-stamp'], generic:['da-status-generic','status-orbit'],
} as const;
type StatusMotion = keyof typeof STATUS_MOTIONS;

/** Text and actual HP deltas only; messages are committed simulation descriptions.
 * We don't invent criticals, misses, heals, etc. just to show prettier effects.
 */
export function statusMotion(event:BattleEvent,hpDelta=0):StatusMotion {
  const text=event.message.toLowerCase();
  if (/resurrect|reviv|reanimate|death waiver|fallen employee|death notice/.test(text)) return 'revive';
  if (hpDelta>0||/heal|regenerat|repair|restor/.test(text)) return 'heal';
  if (/poison|venom/.test(text)) return 'poison';
  if (/frost|freez|ice|chill/.test(text)) return 'frost';
  if (/\bnet\b|entangl|web|snare|delay/.test(text)) return 'net';
  if (/shield|barrier|block|absorb|protect|intercept|cancels? the first attack/.test(text)) return 'shield';
  if (/acid|corros|slime/.test(text)) return 'acid';
  if (/reflect|retaliat|mirror/.test(text)) return 'reflect';
  if (/toll|tax|coin|salvag|profit/.test(text)) return 'toll';
  if (/bonus|boost|\batk\b|strengthen|promotion/.test(text)) return 'boost';
  if (/doctrine|standing order|supervisor|region/.test(text)) return 'policy';
  return 'generic';
}

const hpIn=(snapshot:BattleSnapshot,actor:MotionActor,heroId:string)=>actor.id===heroId?snapshot.heroHp:
  actor.definitionId==='GOBLIN_KING'?snapshot.coreHp:snapshot.monsterHp[actor.id]??actor.hp;

/** Deterministic variation changes choreography only. No Math.random or hidden info. */
export function motionForActor(actor:MotionActor,heroId:string,event:BattleEvent|undefined,previous:BattleSnapshot,beat:number):ActorMotion {
  const profile=profileOf(actor.definitionId), design=MOTION_PROFILES[profile];
  const palette=[design.accent,design.second] as const;
  const hpDelta=actor.hp-hpIn(previous,actor,heroId);
  const result=(clip:string,phase:MotionPhase,effect?:string):ActorMotion=>({clip,phase,effect,hpDelta,palette});
  const targeted=event?.targetId===actor.id;
  if (event?.kind==='ko'&&targeted) return result(clipOf(profile,'ko'),'ko','paper-collapse');
  if (actor.hp===0&&!(event?.kind==='damage'&&targeted)) return result('none','defeated');
  if (!event) return result(clipOf(profile,'idle'),'idle');
  if (event.kind==='attack'&&event.sourceId===actor.id) {
    const i=beat%3;
    return result(clipOf(profile,(['attack-a','attack-b','attack-c'] as const)[i]!), 'attack', design.attacks[i]);
  }
  if(event.kind==='damage'&&targeted){
    if(hpDelta===0&&event.amount===0)return result(STATUS_MOTIONS.shield[0],'status','shield-dome');
    const status=statusMotion(event,hpDelta);
    if(status==='poison'||status==='acid'||status==='frost') {
      const effect=STATUS_MOTIONS[status][1]; return result(STATUS_MOTIONS[status][0],'hit',effect);
    }
    const heavy=(event.amount??-hpDelta)>=Math.max(3,Math.ceil(actor.maxHp/4));
    return result(clipOf(profile,heavy?'hit-heavy':'hit-light'),'hit',heavy?'impact-crumple':'impact-chip');
  }
  if((event.kind==='status'||event.kind==='trap')&&(targeted||hpDelta>0||(!event.targetId&&event.sourceId===actor.id))){
    const [clip,effect]=STATUS_MOTIONS[hpDelta>0&&hpIn(previous,actor,heroId)===0?'revive':statusMotion(event,hpDelta)];
    return result(clip,'status',effect);
  }
  if(event.kind==='entry')return result(clipOf(profile,'entry'),'entry',actor.id===heroId?'arrival-dust':undefined);
  if(event.kind==='exit'&&actor.id===heroId)return result(clipOf(profile,'exit'),'exit','exit-dust');
  if(event.kind==='reward'&&actor.id!==heroId)return result(clipOf(profile,'rally'),'rally','victory-stars');
  if(event.kind==='timeout'&&actor.id===heroId)return result(clipOf(profile,'exit'),'exit','exit-dust');
  return result(clipOf(profile,'idle'),'idle');
}

/** One attack beat counter per acting unit uses only historical consumed events.
 * 3 truly different attack paths for every actor; first attack always uses track A.
 */
export function attackBeat(events:readonly BattleEvent[], cursor:number):number {
  if(cursor<1)return 0;
  const event=events[cursor-1];
  if(!event||event.kind!=='attack')return 0;
  let n=0;
  for(let i=0;i<cursor-1;i++)if(events[i]?.kind==='attack'&&events[i]?.sourceId===event.sourceId)n++;
  return n;
}

/** Consumed-event stage effect: entrance/exit, actual traps or specific company powers,
 * core damage, payout and result. Never reveals the unconsumed battle outcome.
 */
export function stageEffect(event:BattleEvent|undefined, room:string|undefined,lordId:string):string|undefined {
  if(!event)return undefined;
  const cue=event.message.toLowerCase();
  if(event.kind==='trap'){
    if(/poison|dart/.test(cue))return 'trap-darts';
    if(/\bnet\b|web/.test(cue))return 'trap-net';
    if(/frost|ice/.test(cue))return 'trap-frost';
    if(/acid|slime/.test(cue))return 'trap-acid';
    if(/toll|gate|tax|aggressive accounting/.test(cue))return 'trap-toll';
    if(/ricochet|resonance/.test(cue))return 'arcane-nova';
    if(/support hammer/.test(cue))return 'hammer-smite';
    return 'trap-spikes';
  }
  if(event.kind==='entry'){
    if(room==='GOBLIN_BARRACKS'||room==='GAUNTLET')return 'room-barracks';
    if(room==='MIMIC_NEST'||room==='VAULT_DESK')return 'room-vault';
    if(room==='SPIKE_CORRIDOR')return 'room-corridor';
    if(room==='WEB_WORKSHOP')return 'room-web';
    if(room==='BONE_OFFICE'||room==='REPAIR_BAY')return 'room-office';
    if(room==='SLIME_DRAIN')return 'room-drain';
    if(room==='HAUNTED_HALL')return 'room-haunted';
    if(!room||event.targetId===lordId)return 'room-core';
    return 'room-corridor';
  }
  if(event.kind==='exit')return 'room-exit';
  if(event.kind==='damage'&&event.targetId===lordId)return 'core-crack';
  if(event.kind==='reward')return 'receipt-coins';
  if(event.kind==='timeout')return 'retreat-banner';
  if(event.kind==='settlement')return /lost|destroyed/.test(cue)?'result-loss':/retreated/.test(cue)?'result-retreat':'result-win';
  if(event.kind==='status'&&event.targetId===lordId&&statusMotion(event)==='heal')return 'healing-cross';
  if(event.kind==='status'&&/doctrine|standing order|supervisor|region/.test(cue))return 'company-policy';
  return undefined;
}

export function eventCaption(event:BattleEvent|undefined):string {
  if(!event)return 'BATTLE LOG';
  switch(event.kind){
    case 'attack':return 'ATTACK';
    case 'damage':return event.amount===0?'BLOCKED':'HIT';
    case 'trap':return 'TRAP ACTIVATED';
    case 'status':{
      const status=statusMotion(event);
      return ({poison:'POISON',frost:'FROST',net:'SNARED',heal:'RECOVERY',shield:'PROTECTION',revive:'REVIVAL',acid:'CORROSION',reflect:'RETALIATION',boost:'BONUS',toll:'REVENUE',policy:'COMPANY POLICY',generic:'STATUS'} as const)[status];
    }
    case 'ko':return 'KNOCKOUT';
    case 'entry':return 'ROOM ENTERED';
    case 'exit':return 'ROOM CLEARED';
    case 'timeout':return 'RETREAT';
    case 'reward':return 'REWARD';
    case 'settlement':return 'RESULT';
    case 'roll':return 'DICE ROLL';
    case 'move':return 'ON THE MOVE';
  }
}

const PARTICLE_COUNTS:Record<string,number> = {
  'impact-chip':4,'impact-crumple':5,'paper-collapse':4,'arcane-nova':5,'arrow-rain':5,'venom-spray':4,
  'coin-burst':5,'receipt-coins':5,'victory-stars':5,'trap-darts':4,'trap-spikes':5,'result-win':5,
  'slime-splash':4,'rubble-fall':4,'quill-storm':4,'room-web':4,'frost-shards':5,'healing-cross':3,
  'revival-petals':5,'shadow-step':3,'cross-cut':2,'sun-ray':3,'snare-line':2,'net-weave':3,
};
export const STAGE_EFFECTS=['trap-darts','trap-net','trap-frost','trap-acid','trap-toll','trap-spikes',
  'room-barracks','room-vault','room-corridor','room-web','room-office','room-drain','room-haunted','room-core','room-exit','core-crack',
  'receipt-coins','retreat-banner','result-loss','result-retreat','result-win','company-policy'] as const;

/** Every cell in the 36-image paper FX atlas is bound to a real event effect. */
export const EFFECT_ART: Record<string,number> = {
  'sword-cleave':0,'sword-thrust':1,'sword-uppercut':28,
  'arcane-orb':7,'arcane-beam':6,'arcane-nova':11,'shield-bash':3,'holy-seal':21,'hammer-smite':2,
  'dagger-flick':5,'shadow-step':15,'cross-cut':28,'sun-ray':6,'censer-swing':7,'sanctuary-ring':18,
  'arrow-flight':4,'arrow-rain':4,'snare-line':13,'spear-jab':1,'shield-swipe':3,'spear-sweep':0,
  'venom-spray':12,'web-cast':13,'fang-lunge':16,'jaw-snap':16,'lid-slam':25,'coin-burst':17,
  'royal-orb':8,'royal-decree':21,'scepter-slam':27,'bone-throw':25,'ledger-slam':23,'quill-storm':4,
  'slime-splash':14,'slime-roll':14,'slime-bubble':12,'chain-lash':20,'iron-bash':3,'lock-drop':29,
  'stone-dive':9,'wing-gust':28,'rubble-fall':25,'spectral-wisp':22,'haunt-ring':11,'eerie-pass':15,
  'impact-chip':24,'impact-crumple':26,'paper-collapse':23,'poison-ripple':12,'frost-shards':10,
  'net-weave':13,'healing-cross':19,'shield-dome':18,'revival-petals':31,'acid-drip':14,'mirror-spark':24,
  'promotion-chevrons':32,'toll-coins':17,'policy-stamp':21,'status-orbit':11,'arrival-dust':15,
  'exit-dust':15,'victory-stars':30,'trap-darts':4,'trap-net':13,'trap-frost':10,'trap-acid':14,
  'trap-toll':17,'trap-spikes':16,'room-barracks':21,'room-vault':17,'room-corridor':27,'room-web':13,
  'room-office':23,'room-drain':14,'room-haunted':22,'room-core':31,'room-exit':15,'core-crack':29,
  'receipt-coins':17,'retreat-banner':33,'result-loss':34,'result-retreat':33,'result-win':35,'company-policy':21,
};
/** Selected complex cues carry a distinctly shaped secondary motion channel
 * beneath their main paper illustration (sword afterimage, shield halo, projectile trail,
 * floor shockwave, etc.). Not every routine strike needs an expensive extra layer.
 */
export const SECONDARY_EFFECTS=new Set([
  'sword-cleave','arcane-orb','shield-bash','dagger-flick','sun-ray','arrow-flight','spear-jab',
  'venom-spray','jaw-snap','royal-orb','bone-throw','slime-splash','chain-lash','stone-dive','spectral-wisp',
  'poison-ripple','frost-shards','net-weave','healing-cross','shield-dome','revival-petals',
  'trap-spikes','trap-darts','trap-frost','trap-acid','core-crack','receipt-coins','result-win','result-loss','company-policy',
]);

export function MotionEffect({effect,palette,layer='actor'}:{effect:string;palette?:readonly [string,string];layer?:'actor'|'stage'}) {
  const art=EFFECT_ART[effect];
  const illustrated=art!==undefined&&hasAtlas('effects');
  return <span className={`motion-effect motion-effect-${layer} fx-${effect}`} data-motion-effect={effect} aria-hidden="true"
    style={palette?({'--effect-ink':palette[0],'--effect-fold':palette[1]} as CSSProperties):undefined}>
    {SECONDARY_EFFECTS.has(effect)&&<span className="motion-echo"/>}
    <span className={`motion-glyph ${illustrated?'motion-glyph-illustrated':''}`}>{illustrated&&<AtlasArt sheet="effects" index={art} className="motion-glyph-art"/>}</span>
    {Array.from({length:PARTICLE_COUNTS[effect]??3},(_,i)=><i key={i} style={{'--piece-index':i,'--piece-angle':`${i*77+15}deg`,'--piece-travel':`${12+i*6}px`,'--piece-delay':`${i*0.035}s`} as CSSProperties}/>)}
  </span>;
}

export function RoomAtmosphere({region,room,lord}:{region?:string;room?:string;lord:boolean}) {
  const atmosphere=lord?'core':room==='WEB_WORKSHOP'?'web':room==='MIMIC_NEST'||room==='VAULT_DESK'?'vault':
    room==='HAUNTED_HALL'?'crypt':room==='SLIME_DRAIN'?'sewer':room==='BONE_OFFICE'||room==='REPAIR_BAY'?'office':region??'basement';
  return <div className={`room-atmosphere atmosphere-${atmosphere}`} aria-hidden="true">
    {Array.from({length:4},(_,i)=><i key={i} style={{'--mote-x':`${12+i*25}%`,'--mote-y':`${20+(i%3)*22}%`,'--mote-delay':`${-i*1.1}s`} as CSSProperties}/>)}
  </div>;
}
