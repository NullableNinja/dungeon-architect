// Run with node tests/guild.test.cjs from the distribution.
'use strict';
const assert = require('node:assert/strict');
const M=require(require('node:fs').existsSync(__dirname+'/guild.js')?'./guild.js':'../play/guild.js');
const c=x=>JSON.parse(JSON.stringify(x));
const wallet = () => ({
 gold:0,xp:{},extra:0,
 earn(n){this.gold+=n},
 mastery(id,n){this.xp[id]=(this.xp[id]||0)+n},
 bonus(id){return this.extra+Math.min(5,Math.floor((this.xp[id]||0)/8))}
});
let n=0;
function test(label,fn){fn();n++;console.log('PASS',label)}
function start(route=0,speed=1,floor=1){
 const s=M.fresh(),b=wallet();s.route=route;s.speed=speed;M.depart(s,b,floor,1000);return [s,b]
}
test('Medic priority, target checks and cooldown fallback',()=>{
 const s=M.fresh();
 const cooling=M.sample(s,'h08',true),ready=M.sample(s,'h08',false);
 assert.equal(cooling.a,'heal');
 assert.ok(cooling.why.includes('Revive ready in 1'));
 assert.equal(ready.a,'revive');
 assert.equal(ready.target.hp,0);
 s.profiles.h08.rules[0].on=false;
 assert.equal(M.sample(s,'h08',false).a,'heal');
 s.profiles.h08.rules=[{on:true,c:'always',a:'clean',t:'fallen'}];
 assert.equal(M.sample(s,'h08').a,'attack');
});
test('One gear change and one rule change affect only the next departure',()=>{
 const [s,b]=start(),first=c(s.active.party);
 s.profiles.h03.gear=1;s.profiles.h03.rules=[];b.extra=4;
 assert.deepEqual(s.active.party,first);
 M.finish(s,'Recall');M.depart(s,b);
 assert.ok(s.active.party[0].max>first[0].max);
 assert.deepEqual(s.active.party[0].rules,[]);
 assert.equal(s.active.party[0].atk,first[0].atk+4)
});
test('Identical online and away battles after JSON reload, including elapsed fractions',()=>{
 for(const route of [0,1,2]){
  const [online,bank]=start(route),[offline,wallet]=start(route);
  for(let i=1;i<=217;i++)M.settle(online,bank,1000+i*151);
  const loaded=c(online);
  M.settle(loaded,bank,72000);
  M.settle(offline,wallet,72000,true);
  assert.deepEqual(c(loaded),c(offline));assert.deepEqual(bank.xp,wallet.xp);assert.equal(bank.gold,wallet.gold);
  const saved=c(offline);
  M.settle(offline,wallet,72000,true);assert.deepEqual(c(offline),saved)
 }
});
test('1×, 2× and 4× produce the same actions and payouts',()=>{
 const results=[1,2,4].map(speed=>{
  const [s,b]=start(1,speed);M.settle(s,b,1000+160000/speed);
  assert.equal(s.active,null);return [s.log,b.gold,s.frames,b.xp]
 });
 assert.deepEqual(results[0],results[1]);assert.deepEqual(results[1],results[2]);
});
test('Repeated routes pay one first-clear bonus and stop at the selected count',()=>{
 const s=M.fresh(),b=wallet();s.repeat=3;
 M.depart(s,b,1,1000);M.settle(s,b,905000,true);
 assert.equal(s.active,null);assert.equal(s.log[0].clears,30);assert.equal(s.log[0].passes,3);
 assert.equal(s.log[0].bounty,65);assert.equal(b.gold,3*(120+52)+65);assert.equal(s.bag[0],42);
 assert.equal(b.xp.h08,30);
 const original=b.gold;M.settle(s,b,995000,true);assert.equal(b.gold,original);
 M.depart(s,b,1,995000);M.settle(s,b,1995000,true);assert.equal(s.log[0].bounty,0);
});
test('Endless wipe preserves boss checkpoint, best depth, loot and action history',()=>{
 const [s,b]=start(2);M.settle(s,b,900000,true);
 assert.equal(s.active,null);assert.equal(s.log[0].reason,'Party wiped');assert.ok(s.best[2]>=10);
 assert.equal(s.start,1+10*Math.floor(s.best[2]/10));assert.equal(s.log[0].highest,s.best[2]);
 assert.equal(s.log[0].gold,b.gold);assert.ok(s.log[0].note);
 assert.ok(s.frames.length<=72);
 const best=s.best[2],cash=b.gold;
 M.depart(s,b);assert.equal(s.active.floor,s.start);
 M.finish(s,'Recalled');assert.equal(s.best[2],best);assert.equal(b.gold,cash)
});
test('Paused dispatch stays in place and staged ultimate releases on a legal turn',()=>{
 const [s,b]=start();s.active.paused=true;
 M.settle(s,b,500000,true);assert.equal(s.active.tick,0);
 s.active.paused=false;s.manual=true;
 const hero=s.active.party[3];hero.mp=100;
 assert.notEqual(M.select(hero,s.active.party,s.active.foes,true).a,'ult');
 hero.queued=true;
 assert.equal(M.select(hero,s.active.party,s.active.foes,true).a,'ult');
 M.step(s,b);assert.equal(hero.mp,0);assert.equal(hero.queued,false)
});
test('Changing the rules changes combat outcomes with the same map',()=>{
 const lengths=[0,1].map(style=>{
  const s=M.fresh(),b=wallet();s.route=2;
  for(const id of s.party)s.profiles[id].rules=M.plan(id,style);
  M.depart(s,b,1,1000);M.settle(s,b,1000000,true);return s.best[2]
 });
 assert.notEqual(lengths[0],lengths[1])
});
console.log('Passed',n,'Guild checks');
