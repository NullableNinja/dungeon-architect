import {describe,expect,it} from 'vitest';
import {battleFrame,incidentReceipt,offerArtIndex} from '../src/encounterPresentation';
import {createBoardQuarter,dispatchQuarter,type QuarterState} from '../src/engine/quarter';
import {encodeQuarter,decodeQuarter} from '../src/engine/save';

const choose=(s:QuarterState,optionId:string)=>dispatchQuarter(s,{type:'choose',incident:s.run.incident,offerId:s.pending!.id,optionId});
const roll=(s:QuarterState)=>dispatchQuarter(s,{type:'roll',incident:s.run.incident});
const starter=(seed:string)=>choose(createBoardQuarter(seed),'starter:GOBLIN_BARRACKS');
const begin=(s:QuarterState)=>dispatchQuarter(s,{type:'start-battle',incident:s.run.incident});
const advance=(s:QuarterState,steps=1)=>dispatchQuarter(s,{type:'advance-battle',incident:s.run.incident,cursor:s.battle!.cursor,steps});
const next=(s:QuarterState)=>dispatchQuarter(s,{type:'next',incident:s.run.incident});

describe('encounter presentation projections',()=>{
  it('uses only consumed snapshots, exact health, actual room, and real actors',()=>{
    let s=begin(roll(starter('board-playtest-001')));
    const initial=battleFrame(s.run,s.battle!);expect(initial.event).toBeUndefined();expect(initial.visited.size).toBe(0);expect(initial.defenders).toEqual([]);expect(initial.settled).toBe(false);
    const seen=new Set<string>();
    while(s.stage==='combat'){
      s=advance(s);
      const b=s.battle!, frame=battleFrame(s.run,b);
      expect(frame.snapshot).toEqual(b.events[b.cursor-1]!.snapshot);
      if(frame.event?.kind==='entry')seen.add(frame.event.targetId!);
      expect(frame.visited).toEqual(seen);
      for(const actor of frame.defenders){expect(actor.hp).toBe(actor.id==='GOBLIN_KING'?frame.snapshot.coreHp:frame.snapshot.monsterHp[actor.id]);expect(actor.hp).toBeLessThanOrEqual(actor.maxHp);}
      expect(frame.settled).toBe(b.cursor===b.events.length);
      expect(battleFrame(s.run,decodeQuarter(encodeQuarter(s)).battle!)).toEqual(frame);
    }
    expect(battleFrame(s.run,s.battle!).settled).toBe(true);
  });
  it('reports real deltas and selected option for each non-battle choice, including skips and seeded events',()=>{
    const kinds=new Set<string>();let events=0,skips=0;
    for(let i=0;i<35;i++){
      let s=starter('receipt-'+i);
      for(let j=0;j<80&&s.stage!=='complete';j++){
        if(s.stage==='roll'){s=roll(s);expect(incidentReceipt(s)).toBeNull();}
        else if(s.stage==='ready')s=begin(s);
        else if(s.stage==='combat'){expect(incidentReceipt(s)).toBeNull();s=advance(s,10000);}
        else if(s.stage==='review')s=next(s);
        else if(s.stage==='choice'){
          const before=s,options=s.pending!.options;
          const option=i%3===0?options.at(-1)!:options[0]!;
          expect(offerArtIndex(s.pending!)).toBeGreaterThanOrEqual(0);
          s=choose(s,option.id);
          const receipt=incidentReceipt(s)!;
          expect(receipt.selected?.id).toBe(option.id);
          expect(receipt.record.description).toBe(s.history.at(-1)!.description);
          expect(receipt.goldDelta).toBe(s.run.gold-before.run.gold);
          expect(receipt.coreDelta).toBe(s.run.core.hp-before.run.core.hp);
          expect(incidentReceipt(decodeQuarter(encodeQuarter(s)))).toEqual(receipt);
          if(option.id==='skip'||option.id.endsWith(':decline'))skips++;
          if(receipt.offer.kind==='event')events++;
          kinds.add(receipt.offer.kind);
        }
      }
    }
    expect(events).toBeGreaterThan(0);expect(skips).toBeGreaterThan(0);
    expect(kinds.size).toBeGreaterThanOrEqual(5);
  });
});
