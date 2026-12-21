import { PaperArt } from './Board';
import sprites from './assets/battle-sprites.webp';
import actionSprites from './assets/battle-action-sprites.webp';
import { actorArt, actorPoseArt, AtlasArt, hasAtlas, type ActorPose } from './V03Art';
import type { MotionPhase } from './Motion';

const spriteIndex: Record<string,number> = {WARRIOR:0,MAGE:1,PALADIN:2,GOBLIN_GUARD:3,SPIDER:4,MIMIC:5,GOBLIN_KING:6,TRAP:7};

function original(id:string,action:boolean){
  const index=spriteIndex[id];
  if(index===undefined)return null;
  return <span aria-hidden="true" className="battle-sprite battle-atlas-sprite" style={{
    backgroundImage:`url("${action?actionSprites:sprites}")`, backgroundPosition:`${(index%4)*100/3}% ${Math.floor(index/4)*100}%`,
  }}/>;
}

/**
 * Protect identity continuity: the legacy reference actors retain their original sprites.
 * New procedural adventurer variants 1–5 use their distinct portrait for every beat;
 * reference variant 0 shares the exact pose-sheet identity.
 * When all three poses were generated and correspond to the reference, blend discretely
 * through anticipation → contact → recovery.
 */
export function BattleSprite({id,action=false,phase='idle',variant}:{id:string;action?:boolean;phase?:MotionPhase;variant?:number}) {
  const art=variant===undefined?undefined:actorArt(id,variant);
  const newActor=!(id in spriteIndex);
  const newBase=art??(newActor?actorArt(id):undefined);
  const matchingReference=variant===undefined||variant===0;
  const pose=(name:ActorPose)=>{
    if(!matchingReference)return undefined;
    const ref=actorPoseArt(id,name);
    return ref&&hasAtlas(ref.sheet)?ref:undefined;
  };
  if(phase==='attack'&&matchingReference){
    const start=pose('anticipate'),strike=pose('attack'),end=pose('recover');
    if(start&&strike&&end){
      return <span className="motion-pose-stack" aria-hidden="true">
        <AtlasArt {...start} className="battle-sprite-v03 motion-pose-anticipate"/>
        <AtlasArt {...strike} className="battle-sprite-v03 motion-pose-strike"/>
        <AtlasArt {...end} className="battle-sprite-v03 motion-pose-recover"/>
      </span>;
    }
  }
  const special=phase==='hit'?pose('hit'):phase==='ko'||phase==='defeated'?pose('defeat'):phase==='rally'?pose('celebrate'):undefined;
  if(special)return <AtlasArt {...special} className="battle-sprite-v03"/>;
  if(newBase&&hasAtlas(newBase.sheet))return <AtlasArt {...newBase} className="battle-sprite-v03"/>;
  return original(id,action||phase==='attack')??<PaperArt index={0} className="battle-sprite sprite-empty"/>;
}
