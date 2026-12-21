import { PaperArt } from './Board';
import sprites from './assets/battle-sprites.webp';
import actionSprites from './assets/battle-action-sprites.webp';

const spriteIndex: Record<string,number> = {WARRIOR:0,MAGE:1,PALADIN:2,GOBLIN_GUARD:3,SPIDER:4,MIMIC:5,GOBLIN_KING:6,TRAP:7};

/** Original transparent cut-paper sprites, 4 × 2 atlas with distinct facing. */
export function BattleSprite({id,action=false}: {id:string;action?:boolean}) {
  const index = spriteIndex[id];
  if (index === undefined) return <PaperArt index={0} className="battle-sprite sprite-empty"/>;
  return <span aria-hidden="true" className="battle-sprite battle-atlas-sprite" style={{
    backgroundImage:`url("${action?actionSprites:sprites}")`, backgroundPosition:`${(index%4)*100/3}% ${Math.floor(index/4)*100}%`,
  }}/>;
}
