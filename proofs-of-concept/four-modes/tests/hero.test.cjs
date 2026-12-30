/* node tests/hero.test.cjs or node hero.test.cjs from the mode directory */
'use strict';
const assert=require('node:assert/strict');
const mode=require('node:fs').existsSync(__dirname+'/hero.js')?'./hero.js':'../play/hero.js';
const E=require(mode), copy=s=>JSON.parse(JSON.stringify(s));
let checks=0;
const test=(title,work)=>{work();checks++;console.log('PASS',title)};
function run(seed,{fast=false,hero=0,job=0,route=0,reload=false,policy=0,speed=1}={}){
 let s=E.fresh();Object.assign(s,{hero,job,route,speed});
 E.embark(s,seed);
 let days=[],gold=0,xp=0,moves=0,choices=[];
 while(s.run.phase!=='end'&&++moves<2000){
  let r=s.run;
  switch(r.phase){
   case 'ready':E.roll(r);days.push(r.day);break;
   case 'pick':assert.equal(new Set(r.choices).size,2);for(const k of r.choices)assert.ok(E.ARTS[k]&&!r.arts.includes(k));choices.push([...r.choices]);E.choose(r,policy);break;
   case 'event':E.choose(r,policy);break;
   case 'rescue':E.rescue(s);break;
   default:if(fast)E.fast(s);else E.advance(s)
  }
  const [g,x]=E.collect(s);gold+=g;xp+=x;
  assert.deepEqual(E.collect(s),[0,0]);
  if(reload)s=copy(s);
 }
 assert.ok(moves<2000);
 assert.equal(s.run.gold,gold);assert.equal(s.run.xp,xp);
 assert.deepEqual(days,Array.from({length:s.run.day},(_,i)=>i+1));
 assert.ok(s.run.day<=30);
 return {s,gold,xp,choices};
}
test('one day per roll, exact resume at a saved offer and no reroll while traveling',()=>{
 const s=E.fresh(),r=E.embark(s,91);
 E.roll(r);const after=copy(r);E.roll(r);assert.deepEqual(after,r);
 E.fast(s);assert.equal(r.day,1);assert.equal(r.phase,'ready');
 E.roll(r);E.arrive(s);assert.equal(r.phase,'pick');
 const saved=copy(s);E.roll(r);E.advance(s);assert.deepEqual(s,saved);
 E.choose(saved.run,0);E.choose(r,0);E.choose(r,1);
 assert.deepEqual(s,saved);assert.deepEqual(r.arts,['thunder']);
});
test('day 12 offers lasting choices, three non-recursive bounces or three heals',()=>{
 for(let i=0;i<=1;i++){
  const s=E.preset('pick'),r=s.run;
  assert.deepEqual(r.choices,['arc','grip']);
  E.choose(r,i);E.roll(r);E.arrive(s);assert.equal(r.foes.length,3);
  for(const f of r.foes)f.max=f.hp=500;
  const prev=r.hp;
  for(let j=0;j<3;j++){
   E.tick(s);
   assert.equal(r.foes.filter(f=>f.loss>0).length,i===0?2:1)
  }
  assert.equal(r.bolts,0);assert.equal(r.hp-prev,i===0?0:9);
 }
});
test('manual ultimate holds a full meter, queues once and spends on a legal attack',()=>{
 const s=E.preset('boss'),r=s.run;
 r.bolts=0;r.energy=100;s.manual=true;E.fast(s);assert.equal(r.energy,100);
 E.tick(s);assert.equal(r.energy,100);
 r.queue=true;
 while(r.actor!==0)E.tick(s);
 E.tick(s);assert.equal(r.energy,0);assert.equal(r.queue,false);assert.equal(r.fx.action,'ult');
});
test('rescue retains foe damage, spends energy, and cannot rescue twice',()=>{
 const s=E.preset('rescue'),r=s.run,foes=copy(r.foes);
 E.rescue(s);assert.equal(r.rescue,0);assert.equal(r.energy,0);assert.equal(r.hp,Math.ceil(r.max*.30));assert.deepEqual(r.foes,foes);
 r.hp=1;r.actor=1;r.barrier=0;r.foes[0].atk=100;
 E.advance(s);E.advance(s);assert.equal(r.phase,'end');assert.equal(r.result,'loss');
 E.rescue(s);assert.equal(r.hp,0);assert.equal(r.gold,0);assert.equal(s.clears[0],0);
});
test('30 days including final guardian, advancement once, trip gifts expire and mastery persists',()=>{
 const {s,xp}=run(457);
 assert.equal(s.run.day,30);assert.equal(s.run.result,'clear');assert.equal(s.trips,1);assert.equal(s.clears[0],1);assert.ok(xp>=6);
 const original=copy(s);E.advance(s);E.finish(s,'clear');assert.deepEqual(s,original);
 E.embark(s,811,2);assert.equal(s.run.arts.length,0);assert.ok(s.run.rank>0);assert.ok(s.run.atk>E.heroes[0][4]);assert.equal(s.run.gold,0);
});
test('1×, 2×, 4×, reload after every transition and skip give identical battle and loot outcomes',()=>{
 const baseline=run(126);
 for(const opt of [{speed:2},{speed:4},{reload:true},{fast:true}]){
  const alternative=run(126,opt);alternative.s.speed=1;assert.deepEqual(alternative,baseline);
 }
});
test('all 6 travelers and 4 jobs can finish both destinations and all gift offers are playable',()=>{
 let wins=0,losses=0;
 for(let hero=0;hero<6;hero++)for(let job=0;job<4;job++)for(let route=0;route<2;route++)for(let policy=0;policy<2;policy++){
  let {s,gold}=run((job+2)*3711+hero,{hero,job,route,policy,fast:true});
  assert.ok(['clear','loss'].includes(s.run.result));
  assert.ok(gold>0);
  if(s.run.result==='clear')wins++;else {losses++;assert.equal(s.run.rescue,0);assert.deepEqual(s.clears,[0,0])}
 }
 assert.ok(wins&&losses);console.log('96 seeded trips ·',wins,'wins ·',losses,'losses')
});
test('replays vary while preserving the two lightning options and exact saved rolls',()=>{
 const variations=new Set();
 for(let seed=0;seed<30;seed++){
  const s=E.fresh();s.trips=3;
  const r=E.embark(s,seed*12345);r.day=6;
  const clone=copy(r),offer=E.offer(r);
  assert.deepEqual(offer,E.offer(clone));variations.add(offer.join(','));
  r.day=12;assert.deepEqual(E.offer(r),['arc','grip']);
 }
 assert.ok(variations.size>2)
});
console.log('Passed',checks,'expedition checks');
