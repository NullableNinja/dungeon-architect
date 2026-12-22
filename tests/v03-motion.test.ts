import { describe,expect,it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ACTOR_CLIP_VARIANTS, EFFECT_ART, MOTION_PROFILES, STAGE_EFFECTS, SECONDARY_EFFECTS, attackBeat, eventCaption, motionForActor, stageEffect, statusMotion } from '../src/Motion';
import type { BattleEvent,BattleSnapshot } from '../src/engine/combat';
import { createCompanyShift,createBoardQuarter,dispatchQuarter,type QuarterState } from '../src/engine/quarter';
import { NO_BONUSES } from '../src/engine/state';
import { DEFAULT_SHIFT_PLAN } from '../src/engine/shiftPlan';
import { battleFrame } from '../src/encounterPresentation';
import { BattleScene } from '../src/BattleScene';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
const css:string=readFileSync(new URL('../src/motion.css',import.meta.url),'utf8');

const snap:BattleSnapshot={heroHp:20,coreHp:40,monsterHp:{actor:20},roomId:'room'};
const event=(kind:BattleEvent['kind'],message=kind as string,sourceId='actor',targetId='hero',amount=5,snapshot=snap):BattleEvent=>({id:'e:'+kind,kind,message,sourceId,targetId,amount,snapshot});
const hasClip=(name:string)=>name==='none'||css.includes('@keyframes '+name+'{');

describe('v0.3 deterministic presentation motion',()=>{
  it('covers 150 individually authored actor tracks and every unique attack effect',()=>{
    expect(Object.keys(MOTION_PROFILES)).toHaveLength(15);
    expect(ACTOR_CLIP_VARIANTS).toHaveLength(10);
    const clips=new Set<string>(),effects=new Set<string>();
    for(const id of Object.keys(MOTION_PROFILES)){
      const actor={id:'actor',definitionId:id,hp:20,maxHp:20};
      const variants=[
        motionForActor(actor,'hero',undefined,snap,0),
        ...[0,1,2].map(beat=>motionForActor(actor,'hero',event('attack'),snap,beat)),
        motionForActor({...actor,hp:19},'hero',event('damage','normal attack','hero','actor',1),snap,0),
        motionForActor({...actor,hp:9},'hero',event('damage','normal attack','hero','actor',11),snap,0),
        motionForActor(actor,'hero',event('entry'),snap,0),
        motionForActor(actor,'actor',event('exit'),snap,0),
        motionForActor({...actor,hp:0},'hero',event('ko','defeated','hero','actor'),snap,0),
        motionForActor(actor,'hero',event('reward'),snap,0),
      ];
      expect(new Set(variants.map(m=>m.clip)).size).toBe(10);
      variants.forEach(m=>{clips.add(m.clip);expect(hasClip(m.clip)).toBe(true);if(m.phase==='attack'){expect(m.effect).toBeTruthy();effects.add(m.effect!)}});
    }
    expect(clips.size).toBe(150);
    expect(effects.size).toBe(45);
    for(const effect of effects)expect(hasClip('da-fx-'+effect)).toBe(true);
  });
  it('uses all 36 original paper effect cells via semantic selectors and unique CSS tracks',()=>{
    expect(new Set(Object.values(EFFECT_ART)).size).toBe(36);
    for(const effect of Object.keys(EFFECT_ART))expect(hasClip('da-fx-'+effect)).toBe(true);
    for(const effect of STAGE_EFFECTS)expect(hasClip('da-fx-'+effect)).toBe(true);
    const names=[...css.matchAll(/@keyframes ([\w-]+)\{/g)].map(m=>m[1]);
    for(const effect of SECONDARY_EFFECTS){expect(hasClip('da-echo-'+effect)).toBe(true);expect(EFFECT_ART[effect]).toBeDefined();}
    expect(SECONDARY_EFFECTS.size).toBe(30);
    expect(names).toHaveLength(297);
    expect(new Set(names).size).toBe(297);
  });
  it('distinguishes healing, revival, shield, frost, net, poison and company policies from actual event data',()=>{
    const actor={id:'actor',definitionId:'CLERIC',hp:20,maxHp:20};
    const cases=[['applies poison','poison-ripple'],['Frost Seal','frost-shards'],['loses a normal attack to a net','net-weave'],['Ward blocks attack','shield-dome'],['Acid Sprayer','acid-drip'],['reflects damage','mirror-spark'],['ATK bonus','promotion-chevrons'],['Toll counter','toll-coins'],['Doctrine: new protocol','policy-stamp'],['unknown status','status-orbit']];
    for(const [message,effect] of cases)expect(motionForActor(actor,'hero',event('status',message,'hero','actor'),snap,0).effect).toBe(effect);
    expect(motionForActor(actor,'hero',event('status','restores 5 HP','hero','actor'),{...snap,monsterHp:{actor:15}},0)).toMatchObject({phase:'status',effect:'healing-cross',hpDelta:5});
    expect(motionForActor(actor,'hero',event('status','Union rescinds death notice','hero','actor'),{...snap,monsterHp:{actor:0}},0)).toMatchObject({phase:'status',effect:'revival-petals',hpDelta:20});
    expect(motionForActor(actor,'hero',event('damage','blocks attack','hero','actor',0),snap,0).effect).toBe('shield-dome');
    expect(statusMotion(event('status','Supervisor intercepts the blow'))).toBe('shield');
    expect(eventCaption(event('damage','blocked','hero','actor',0))).toBe('BLOCKED');
    expect(eventCaption(event('status','applies poison'))).toBe('POISON');
    expect(stageEffect(event('trap','Portal planar ricochet'),'GOBLIN_BARRACKS','core')).toBe('arcane-nova');
    expect(stageEffect(event('trap','Support hammer strikes'),'GOBLIN_BARRACKS','core')).toBe('hammer-smite');
    expect(stageEffect(event('status','Region: restores core HP','actor','core',2),'GOBLIN_BARRACKS','core')).toBe('healing-cross');
    expect(stageEffect(event('entry'),'HAUNTED_HALL','core')).toBe('room-haunted');
    expect(stageEffect(event('settlement','Core destroyed. Encounter lost.'),undefined,'core')).toBe('result-loss');
  });
  it('consumes only the current beat, never pre-revealing planned outcome or future attack count',()=>{
    const events=[event('attack'),event('damage'),event('attack','enemy attack','hero','actor'),event('attack'),event('attack')];
    expect(attackBeat(events,1)).toBe(0);
    expect(attackBeat(events,2)).toBe(0);
    expect(attackBeat(events,3)).toBe(0);
    expect(attackBeat(events,4)).toBe(1);
    expect(attackBeat(events,5)).toBe(2);
    expect(attackBeat(events.slice(0,4),4)).toBe(attackBeat(events,4));
    expect(stageEffect(undefined,undefined,'GOBLIN_KING')).toBeUndefined();
    expect(css).toContain('@media(prefers-reduced-motion:reduce)');
    expect(css).toContain('animation-play-state:paused!important');
  });
  it('renders actual consumed legacy and company event cues, asset references and speed-scaled clips',()=>{
    const starter=(s:QuarterState)=>{
      const option=s.pending!.options.find(o=>o.id==='starter:GOBLIN_BARRACKS')??s.pending!.options[0]!;
      s=dispatchQuarter(s,{type:'choose',incident:s.run.incident,offerId:s.pending!.id,optionId:option.id});
      expect(s.stage).toBe('roll');
      s=dispatchQuarter(s,{type:'roll',incident:s.run.incident});
      if(s.stage!=='ready')throw new Error('Expected guaranteed raid');
      return dispatchQuarter(s,{type:'start-battle',incident:s.run.incident});
    };
    for(const base of [createBoardQuarter('board-playtest-001'),createCompanyShift('motion-v03',NO_BONUSES,1,DEFAULT_SHIFT_PLAN)]){
      let s=starter(base);
      const seen=new Set<string>();
      for(let i=0;i<12&&s.stage==='combat';i++){
        s=dispatchQuarter(s,{type:'advance-battle',incident:s.run.incident,cursor:s.battle!.cursor,steps:1});
        const b=s.battle!,projection=battleFrame(s.run,b);
        const html=renderToStaticMarkup(createElement(BattleScene,{run:s.run,battle:b,paused:false,speed:4,onPause(){},onSpeed(){},onContinue(){}}));
        expect(html).toContain('--event-fx-ms:225ms');
        expect(html).toContain('data-motion-clip=');
        const stage=stageEffect(projection.event,projection.room?.definitionId,'GOBLIN_KING');
        if(stage){expect(html).toContain('data-motion-effect="'+stage+'"');seen.add(stage)}
        if(projection.event?.kind==='attack')expect(html).toContain('motion-phase-attack');
        if(s.stage==='combat')expect(html).not.toContain('DUNGEON DEFENDED!');
      }
      expect(seen.size).toBeGreaterThan(0);
    }
  });
});
