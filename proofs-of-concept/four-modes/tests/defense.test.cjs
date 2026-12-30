/* Execute with Node. Supports the packaged tests/ layout and the adjacent development layout. */
'use strict';
const a=require('node:assert/strict');
const fs=require('node:fs');
const d=fs.existsSync(__dirname+'/defense.js')?require('./defense.js'):require('../play/defense.js');
const clone=o=>JSON.parse(JSON.stringify(o));
let count=0;
function check(name,fn){fn();count++;console.log('PASS',name)}
function move(s){for(let j=0;s.phase==='move'&&j<7;j++)d.move(s);a.notEqual(s.phase,'move')}
function fight(s){
 for(let j=0;s.phase==='battle'&&j<500;j++)d.attack(s);
 a.notEqual(s.phase,'battle');
}
check('all six pips always reach two different fork rewards on the exact remaining step',()=>{
 for(let n=1;n<=6;n++)for(let branch=0;branch<2;branch++)for(let seed=0;seed<20;seed++){
  const s=d.begin({},seed);
  d.roll(s,2);move(s);a.equal(s.pos,2);a.equal(s.phase,'ready');
  d.roll(s,n);a.equal(s.phase,'fork');a.equal(s.steps,n);
  a.notEqual(d.route(s,s.pos+n,0),d.route(s,s.pos+n,1));
  d.choose(s,branch);move(s);
  a.equal(s.side,branch);a.equal(s.pos,2+n);a.equal(s.steps,0);a.equal(s.rolls,2);
  const previous=clone(s);d.move(s);a.deepEqual(s,previous);
 }
});
check('38% HP fixture survives save and resume, chooses a sanctuary or retaliation without rerolling',()=>{
 const source=d.trial('fork');
 a.equal(source.die,5);a.equal(source.steps,3);a.equal(source.pos,2);a.equal(source.phase,'fork');
 const restore=clone(source),risk=clone(source);
 d.choose(restore,0);move(restore);a.ok(restore.party[0].hp>source.party[0].hp);
 d.choose(risk,1);move(risk);a.equal(risk.phase,'mutation');a.equal(risk.picks[0],0);
 const saved=clone(risk);d.choose(saved,0);a.deepEqual(saved.mods,[0]);a.equal(saved.party[0].hp,source.party[0].hp);
 a.equal(saved.rolls,restore.rolls);a.equal(saved.seed,risk.seed);
});
check('gate consumes extra movement, changes board and grants mastery once on a nonterminal win',()=>{
 const s=d.begin({},40);s.pos=d.END-1;const old=clone(s.board);d.roll(s,6);move(s);
 a.equal(s.phase,'battle');a.equal(s.steps,0);a.equal(s.fight.gate,true);
 fight(s);a.equal(s.phase,'ready');a.equal(s.lap,2);a.equal(s.pos,0);
 a.notDeepEqual(s.board,old);a.equal(s.xp.g04,1);a.ok(s.total>0);a.equal(s.unlocked,1);
 const reload=clone(s);d.attack(reload);a.deepEqual(reload,s);
});
check('boss progress is identical at each speed and unlocks one stage',()=>{
 const results=[];
 for(const fast of [1,2,4]){
   let s=d.trial('boss');s.fast=fast;
   d.roll(s,6);move(s);d.attack(s);s=clone(s);fight(s);
   a.ok(s.win);a.equal(s.unlocked,2);a.equal(s.clears,1);a.equal(s.rock,4);
   const before=s.total;d.attack(s);d.move(s);a.equal(s.total,before);
   delete s.fast;results.push(s);
 }
 a.deepEqual(results[0],results[1]);a.deepEqual(results[1],results[2]);
});
check('commander returns after allied victory, temporary help cannot suppress wipe',()=>{
 const s=d.begin({},101);s.party[0].hp=0;s.party[0].energy=0;
 d.combat(s,false);fight(s);
 a.equal(s.phase,'ready');a.equal(s.party[0].hp,Math.ceil(s.party[0].max/4));a.equal(s.party[0].energy,0);
 const t=d.begin({},50);for(const u of t.party)u.hp=0;
 t.party.push(d.recruit(t,'dr04',true));d.combat(t,true);d.attack(t);
 a.equal(t.phase,'rescue');
});
check('rescue preserves enemy damage, restores one commander and expires on second wipe',()=>{
 const s=d.trial('rescue');const foes=clone(s.fight.enemies);
 d.rescue(s,true);a.deepEqual(s.fight.enemies,foes);a.equal(s.party[0].hp,Math.ceil(s.party[0].max*.3));
 a.equal(s.party[0].energy,0);a.equal(s.rescue,false);s.total=30;
 s.fight.enemies[0].atk=1000;s.fight.order=[s.party.length];d.attack(s);a.equal(s.phase,'end');a.equal(s.win,false);a.equal(s.total,30);a.equal(s.unlocked,1);
});
check('barrier, manual ultimates, party state, training and evolution affect gameplay',()=>{
 const s=d.begin({autoUlt:false,mods:[3]},5);s.mods=[3];
 s.party[0].energy=100;d.combat(s,false);a.ok(s.party[0].barrier>0);s.fight.order=[0];d.attack(s);
 a.equal(s.party[0].energy,100);s.party[0].queued=true;s.fight.order=[0];d.attack(s);
 a.equal(s.party[0].energy,0);
 const t=d.trial('training');d.train(t,2);
 a.equal(t.cycles,1);a.deepEqual(t.train,[0,0,0]);
 const stats=d.recruit(t,'g04');t.evolved.g04=1;a.equal(d.recruit(t,'g04').atk,stats.atk+5);
 t.evolved.g04=2;a.equal(d.recruit(t,'g04').max,stats.max+30);
});
check('full deterministic shifts settle after repeatable decisions and retain all payouts',()=>{
 let wins=0,losses=0;
 for(let i=1;i<=48;i++){
  let s=d.begin({stage:i>32?7:1,region:i%2},i),total=0,ore=0;
  for(let j=1;j<=2500&&s.phase!=='end';j++){
   if(j%23===0)s=clone(s);
   switch(s.phase){
    case 'ready':d.roll(s);break;
    case 'move':d.move(s);break;
    case 'battle':d.attack(s);break;
    case 'rescue':d.rescue(s,true);break;
    default:d.choose(s,s.phase==='mutation'?0:i%2);
   }
   a.ok(s.total>=total);a.ok(s.ore>=ore);total=s.total;ore=s.ore;
   a.ok(s.party.every(u=>u.hp>=0&&u.hp<=u.max&&u.energy>=0&&u.energy<=100));
  }
  a.equal(s.phase,'end');if(s.win)wins++;else losses++;
 }
 a.ok(wins>0&&losses>0);
});
console.log('Passed',count,'Dungeon Defense checks');
