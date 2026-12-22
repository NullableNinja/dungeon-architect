import {describe, expect, it} from 'vitest';
import {BOARD_TILES} from '../src/engine/board';
import {createBoardQuarter, createQuarter, dispatchQuarter, type QuarterState} from '../src/engine/quarter';
import {BOARD_SAVE_KEY, SAVE_KEY, encodeQuarter, decodeQuarter, saveQuarter, loadQuarter, clearQuarter} from '../src/engine/save';

const choose = (state:QuarterState, id=state.pending!.options[0]!.id) => dispatchQuarter(state,{type:'choose',incident:state.run.incident,offerId:state.pending!.id,optionId:id});
const roll = (state:QuarterState)=>dispatchQuarter(state,{type:'roll',incident:state.run.incident});
const starter = (seed:string)=>{const s=createBoardQuarter(seed);return choose(s,s.pending!.options.find(o=>o.id==='starter:GOBLIN_BARRACKS')!.id)};
const next = (s:QuarterState)=>dispatchQuarter(s,{type:'next',incident:s.run.incident});
const fixed: Record<number,string>={2:'combat',4:'construction',5:'elite-review',10:'elite-review',15:'champion'};

describe('P00 board variant',()=>{
  it('starts at entrance and requires the free starter before exactly one roll',()=>{
    const initial=createBoardQuarter('board-1');
    expect(initial.board?.position).toBe(0);
    expect(()=>roll(initial)).toThrow();
    const s=starter('board-1');expect(s.stage).toBe('roll');expect(s.pending).toBeNull();
    const r=roll(s);expect(r.stage).toBe('ready');expect(r.pending?.kind).toBe('combat');
    expect(r.board!.position).toBe(r.board!.lastRoll);expect(r.board!.lastRoll).toBeGreaterThanOrEqual(1);
    expect(r.board!.lastRoll).toBeLessThanOrEqual(6);expect(()=>roll(r)).toThrow();
    expect(()=>dispatchQuarter(s,{type:'roll',incident:2,value:6} as never)).toThrow();
    expect(roll(starter('board-1'))).toEqual(r);
    expect(()=>roll(createQuarter('legacy'))).toThrow();
  });
  it('persists only inputs; restores rolled choice and battle cursor exactly',()=>{
    let s=roll(starter('board-save'));
    expect(JSON.parse(encodeQuarter(s))).toMatchObject({schemaVersion:2,mode:'board'});
    expect(decodeQuarter(encodeQuarter(s))).toEqual(s);
    s=dispatchQuarter(s,{type:'start-battle',incident:2});
    s=dispatchQuarter(s,{type:'advance-battle',incident:2,cursor:0,steps:3});
    expect(decodeQuarter(encodeQuarter(s))).toEqual(s);
    s=dispatchQuarter(s,{type:'advance-battle',incident:2,cursor:s.battle!.cursor,steps:10000});
    expect(decodeQuarter(encodeQuarter(s))).toEqual(s);
    if(s.stage==='review'){s=next(s);expect(s.stage).toBe('roll');expect(decodeQuarter(encodeQuarter(s))).toEqual(s);}
  });
  it('does not overwrite or remove legacy quarter saves',()=>{
    const data=new Map<string,string>();
    const storage={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>{data.set(key,value)},removeItem:(key:string)=>{data.delete(key)}};
    const legacy=createQuarter('legacy');const board=roll(starter('separate'));
    saveQuarter(storage,legacy);saveQuarter(storage,board);
    expect(loadQuarter(storage)).toEqual({status:'ok',state:legacy});
    expect(loadQuarter(storage,BOARD_SAVE_KEY)).toEqual({status:'ok',state:board});
    clearQuarter(storage,BOARD_SAVE_KEY);
    expect(data.has(SAVE_KEY)).toBe(true);expect(loadQuarter(storage,BOARD_SAVE_KEY)).toEqual({status:'empty'});
  });
  it('samples full board games, checks all die faces, wraps, actual offers and replay',()=>{
    const faces=new Set<number>(),visited=new Set<number>(),kinds=new Set<string>();
    let wrap=0,champion=0,defeats=0,victories=0,loot=0,replayed=0;
    for(let i=0;i<100;i++){
      let s=starter('board-sample-'+i);
      for(let j=0;j<150&&s.stage!=='complete';j++){
        if(s.stage==='roll'){
          const from=s.board!.position;const n=roll(s);const b=n.board!;const die=b.lastRoll!;
          expect(b.from).toBe(from);expect(b.rolledIncident).toBe(s.run.incident);
          expect(b.position).toBe((from+die)%12);if(from+die>=12)wrap++;
          faces.add(die);visited.add(b.position);kinds.add(n.pending!.kind);
          expect(n.pending!.kind).toBe(b.override ?? fixed[s.run.incident] ?? BOARD_TILES[b.position]!.kind);
          if(s.run.incident===15)champion++;
          expect(decodeQuarter(encodeQuarter(n))).toEqual(n);replayed++;
          s=n;
        }else if(s.stage==='choice'){
          let option=s.pending!.options.find(o=>o.id!=='skip')!;
          if(s.pending!.kind==='construction'){option=s.pending!.options.find(o=>o.id==='build:GOBLIN_BARRACKS')??option;}
          const before=s; s=choose(s,option.id);
          if(before.pending!.kind==='loot'){loot++;expect(s.run.gold-before.run.gold).toBe(5);expect(()=>choose(s,option.id)).toThrow();}
        }else if(s.stage==='ready'){
          for(const member of s.run.roster){
            if(s.run.rooms.some(r=>r.occupantIds.includes(member.id)))continue;
            const room=s.run.rooms.find(r=>r.definitionId==='GOBLIN_BARRACKS'&&r.occupantIds.length<2);
            if(room){try{s=dispatchQuarter(s,{type:'assign',incident:s.run.incident,rosterId:member.id,roomId:room.id})}catch{/* no legal assignment */}}
          }
          s=dispatchQuarter(s,{type:'start-battle',incident:s.run.incident});
        }else if(s.stage==='combat'){
          s=dispatchQuarter(s,{type:'advance-battle',incident:s.run.incident,cursor:s.battle!.cursor,steps:10000});
        }else if(s.stage==='review')s=next(s);
        expect(s.run.gold).toBeGreaterThanOrEqual(0);expect(s.run.core.hp).toBeGreaterThanOrEqual(0);
      }
      expect(s.stage).toBe('complete');expect(decodeQuarter(encodeQuarter(s))).toEqual(s);
      if(s.outcome==='victory')victories++;else if(s.outcome==='defeat')defeats++;
    }
    expect(faces.size).toBe(6);expect(visited.size).toBe(12);expect(wrap).toBeGreaterThan(0);expect(loot).toBeGreaterThan(0);expect(kinds.size).toBeGreaterThanOrEqual(8);
    expect(champion).toBeGreaterThan(0);expect(defeats).toBeGreaterThan(0);
    console.info({champion,victories,defeats,wrap,loot,replayed});
  }, 30_000);
});
