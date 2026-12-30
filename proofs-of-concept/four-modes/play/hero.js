/* Hero Expeditions · one saved transition per roll, cast, event or strike. */
(() => {
'use strict';
const ARTS = {
  thunder:['Opening Thunder','Fire three 48% lightning strikes before the first round. Each can trigger hit effects.','bolt'],
  resolve:['Iron Resolve','All attacks, including lightning and ricochets, hit 24% harder.','sword'],
  arc:['Arc Jump','Each direct hit also deals 65% damage to a second foe. A bounce never chains or heals.','arc'],
  grip:['Vampiric Grip','Heal 3 HP per direct hit, including every bolt. Bounces and burn never heal.','heart'],
  shield:['Bubble Wrap','Start every battle with a barrier that absorbs 16 damage.','shield'],
  frost:['Frostbite','Every fourth direct hit on one enemy freezes its next turn.','frost'],
  ember:['Scorched','Direct hits ignite the target. Burn deals 5 damage just before it acts.','fire'],
  blaze:['Wildfire','Double burn damage. A burning foe spreads fire to its entire group.','fire'],
  surge:['Static Cling','Each bolt after the first against the same target gains 60% damage.','bolt'],
  armor:['Iron Lining','Take 2 less damage per blow, down to 1. Also protects your barrier.','shield'],
  blade:['Blade Rhythm','Every second round, deliver an extra 60% direct hit.','sword'],
  lucky:['Four Leaves','Gain 22 points of critical chance on all direct attacks. Critical hits deal 1.5× damage.','star'],
  feast:['Harvest','Earn 50% more Gold from future encounters, including the final prize.','star'],
  counter:['Retribution','Return 40% of your attack whenever an enemy hits you, even through a barrier.','arc'],
  heart:['Second Wind','Gain 44 max HP and immediately restore 44 HP.','heart'],
  storm:['Overloaded Storm','Add two strikes to Opening Thunder. Each one can ignite, heal, freeze or jump.','bolt'],
  rush:['Express Delivery','Gain 30 energy before each battle. Your next charged strike can fire sooner.','bolt'],
  mend:['Self-Adhesive','Heal 5 HP at the end of each full round, even if you finished off the group.','heart']
};
const offers={2:['thunder','resolve'],6:['shield','ember'],9:['lucky','blade'],12:['arc','grip'],15:['frost','armor'],18:['surge','heart'],22:['blaze','counter'],26:['rush','mend'],29:['storm','heart']};
const alt=['resolve','thunder','blade','frost','rush','lucky','counter','mend','shield','ember','armor','grip','arc','heart'];
const has=(r,id)=>r.arts.includes(id);
function offer(r) {
 const pick=[],slots=offers[r.day].slice();
 // Keep the initial teaching run stable. Replays remix one slot from the unlocked pool.
 if(r.remix&&![2,12].includes(r.day)){
   const pool=Object.keys(ARTS).filter(k=>!slots.includes(k)&&!has(r,k)&&!['feast','arc','grip','storm'].includes(k));
   if(pool.length)slots[random(r)<.5?0:1]=pool[Math.floor(random(r)*pool.length)];
 }
 for(const k of [...slots,...alt]){
  if(has(r,k)||pick.includes(k))continue;
  if((k==='surge'||k==='storm')&&!has(r,'thunder')||k==='blaze'&&!has(r,'ember'))continue;
  pick.push(k);if(pick.length===2)break;
 }
 return pick;
}
function synergy(r,key){
 const bolts=has(r,'thunder')?3+(has(r,'storm')?2:0):0;
 switch(key){
  case 'grip':return bolts?'Your opener can restore '+(3*bolts)+' HP.':has(r,'blade')?'Rhythm gives another heal.':'Works against a lone boss.';
  case 'arc':return bolts?'Up to '+bolts+' extra hits against groups.':'No bonus against a lone boss.';
  case 'blade':return 'One more hit to trigger your effects.';
  case 'thunder':return 'A head start, even against bosses.';
  case 'heart':return 'Now '+r.hp+' → '+(r.hp+44)+' HP.';
  case 'frost':return bolts?'Your opener primes a lone foe for a freeze.':'Best against lasting enemies.';
  case 'counter':return has(r,'shield')?'Triggers through Bubble Wrap.':'Punishes groups of attackers.';
  case 'lucky':return 'Crit chance '+r.luck+'% → '+(r.luck+22)+'%.';
  case 'resolve':return 'Attack '+r.atk+' → '+Math.round(r.atk*1.24)+'.';
  case 'storm':return has(r,'grip')?'Up to 15 HP back on entry.':'Five strikes before round one.';
  case 'mend':return 'Sustain through long fights.';
  case 'shield':return 'Protect HP between camps.';
  case 'rush':return 'Energy carries between battles.';
  case 'blaze':return 'All targets burn for 10 HP.';
  case 'surge':return 'A burst against single targets.';
  case 'ember':return 'Unlock a chance at Wildfire.';
  default:return 'Lasts through day 30.';
 }
}
function random(r) {r.seed=(Math.imul(r.seed,1664525)+1013904223)>>>0; return r.seed/4294967296}
function log(r,s){r.message=s;r.history.unshift([r.day,s]);r.history.length=Math.min(r.history.length,48)}
function heal(r,n){let before=r.hp;r.hp=Math.min(r.max,r.hp+n);return r.hp-before}
function gain(r,n){r.energy=Math.min(100,r.energy+n)}
const alive=r=>r.foes.filter(f=>f.hp>0);
function hit(r,foe,n){let old=foe.hp;foe.hp=Math.max(0,foe.hp-n);foe.loss=old-foe.hp;return foe.loss}
function cleanFx(r){r.fx={};for(const f of r.foes)f.loss=0}

const heroes=[
 ['h03','Della','Guard',158,21,5,10],['h01','Orla','Mage',124,26,2,12],['h02','Jessa','Scout',130,22,3,25],
 ['h04','Wynn','Ranger',152,22,3,12],['h05','Samira','Oracle',134,24,2,18],['h06','Hal','Monk',143,23,4,10]
];
const jobs=[
 ['Vanguard','+24 HP and +1 armor',0],
 ['Duelist','+4 attack and +6% crit',0],
 ['Stormcaller','Start with Opening Thunder',5],
 ['Warden','Start with Bubble Wrap and +10 HP',12]
];
const roads=[['Briarwood','road'],['Moon Vale','vale'],['Ember Ridge','ridge']];
const trails=[['Dragon Pass',[0,1,2],160],['The Night Road',[2,0,1],220]];
const foes={
 sl01:['Slime','Ink Blot'],bt04:['Cave bat','Blind'],mi06:['Mimic','Taunt'],ww01:['Werewolf','Bleed'],im01:['Imp','Scorch'],ha05:['Harpy','Weaken'],sk06:['Skeleton','Exposed'],dr01:['Dragon','Enrage'],li04:['Lich','Silence'],og08:['Ogre','Stun']
};
const map=[['sl01','bt04','mi06','ww01'],['sk06','ha05','ww01','li04'],['im01','og08','sk06','dr01']];
const where=r=>trails[r.route][1][Math.min(2,Math.max(0,Math.ceil(r.day/10)-1))];
const area=r=>roads[where(r)];
const host=r=>heroes[r.hero];
const fresh=()=>({version:1,hero:0,route:0,job:0,speed:1,manual:false,auto:false,run:null,clears:[0,0],best:[0,0],trips:0,finds:[],jobs:{}});
function embark(s,seed,bonus=0){
 const {hero,job,route}=s,h=heroes[hero],rank=Math.min(5,Math.floor((s.jobs[h[0]+'-'+job]||0)/6));
 const max=h[3]+(job===0?24:job===3?10:0)+rank*3;
 const r=s.run={hero,job,route,seed,remix:s.trips>0,phase:'ready',gold:0,xp:0,pay:0,award:0,bonus,rank,day:0,roll:0,hp:max,max,atk:h[4]+bonus+rank+(job===1?4:0),armor:h[5]+(job===0?1:0),luck:h[6]+(job===1?6:0),energy:0,rescue:1,arts:job===2?['thunder']:job===3?['shield']:[],foes:[],history:[],message:'',fx:{},wins:0,distance:0,finds:[]};
 log(r,'The road is yours. One roll takes one day.');
 return r;
}
function loot(r,coins,xp=0){
 const amount=Math.round(coins*(has(r,'feast')?1.5:1));
 r.gold+=amount;r.pay+=amount;r.xp+=xp;r.award+=xp;
 return amount;
}
function collect(s){
 const r=s.run;if(!r)return [0,0];
 const a=[r.pay,r.award];
 if(r.award){const key=host(r)[0]+'-'+r.job;s.jobs[key]=(s.jobs[key]||0)+r.award}
 r.pay=0;r.award=0;
 return a;
}
function finish(s,result){
 const r=s.run;if(!r||r.phase==='end')return;
 r.phase='end';r.result=result;r.queue=false;s.trips++;s.auto=false;
 if(result==='clear')s.clears[r.route]++;
 if(result!=='clear')log(r,result==='leave'?'Returned with the spoils.':'The road got the last word.');
 s.best[r.route]=Math.max(s.best[r.route],r.day);
}
function roll(r) {
 if(r.phase!=='ready'||r.day>=30)return;
 cleanFx(r);r.foes=[];r.day++;r.roll=1+Math.floor(random(r)*6);r.distance+=r.roll;
 r.phase='walk';r.display='';r.message='Traveling through '+area(r)[0]+'…';
}
function battle(r,boss=false,count) {
 const tier=where(r),hard=r.route===1?1.18:1;
 const n=count||(boss?1:r.day===1?1:(r.day===13?3:r.roll<=2?2:r.roll===3&&r.day>7?3:1));
 r.foes=Array.from({length:n},(_,i)=>{
  let id=map[tier][boss?3:(i+Math.floor(random(r)*3))%3];
  const hp=Math.round(((32+r.day*3.05)/(n===1?1:n===2?1.53:1.96))*(boss?(r.day===30?3.8:2.4):1)*hard);
  return {id,hp,max:hp,atk:Math.round((10+r.day*.41)*(boss?1.17:1)*hard),loss:0,stacks:0};
 });
 Object.assign(r,{phase:'fight',boss,actor:0,round:1,barrier:has(r,'shield')?16:0,bolts:has(r,'thunder')?(has(r,'storm')?5:3):0,enemy:0,silence:0,blind:0,weak:0,stun:0,cut:0,ink:0,extra:false,exposed:0,scorch:0,fx:{}});
 if(has(r,'rush'))gain(r,30);
 log(r,(boss?'Guardian · ':'Ambush · ')+r.foes.map(x=>foes[x.id][0]).join(', ')+(r.barrier?' · Shield +16':''));
}
function arrive(s){
 const r=s.run;if(r.phase!=='walk')return;
 const d=r.day,stash=8+r.roll*3;
 r.phase='ready';
 if(offers[d]){r.phase='pick';r.choices=offer(r);log(r,'A road shrine offers one gift for this trip.');return}
 if(d===8||d===23){r.phase='event';log(r,d===8?'A mimic offers to share its lunch. It won’t say with whom.':'The night cook accepts payment in compliments.');return}
 if(d===5||d===21){
  const spot=area(r)[0]+(d===5?' · Lost tollhouse':' · The folded bridge');
  if(!s.finds.includes(spot))s.finds.push(spot);
  r.finds.push(spot);r.display='discover';log(r,spot+' · +'+loot(r,stash,1)+' Gold');return;
 }
 if(d%10===0||[1,4,7,13,17,20,24,28].includes(d)){battle(r,d%10===0);return}
 if(d===11||d===25||r.roll===4){r.display='camp';log(r,'Campfire · Restored '+heal(r,Math.ceil(.22*r.max))+' HP · +'+loot(r,8)+' Gold');return}
 if(r.roll>=5){r.display='loot';log(r,'Roadside treasure · +'+loot(r,stash+8)+' Gold');return}
 battle(r);
}
function choose(r,i){
 if(![0,1].includes(i))return;
 if(r.phase==='event'){
  if(i===0){r.display='camp';log(r,'A feast · Restored '+heal(r,46)+' HP.')}
  else{r.display='loot';if(r.day===8){r.arts.push('feast');log(r,'Harvest · Gain 50% more Gold through day 30.')}else{gain(r,100);log(r,'Spicy broth · Ultimate fully charged.')}}
 }else if(r.phase==='pick'){
  const key=r.choices[i];r.arts.push(key);r.choices=[];
  if(key==='heart'){r.max+=44;heal(r,44)}
  if(key==='resolve')r.atk=Math.round(r.atk*1.24);
  if(key==='lucky')r.luck+=22;
  if(key==='armor')r.armor+=2;
  log(r,ARTS[key][0]+' learned · '+ARTS[key][1]);r.display='skill';
 }else return;
 r.phase='ready';
}
function resolve(s){
 const r=s.run;
 if(r.hp<=0){
  if(r.rescue) {r.phase='rescue';log(r,'Fallen · Your foes keep their wounds.')}
  else finish(s,'loss');
  return;
 }
 if(alive(r).length)return;
 r.phase='ready';r.wins++;r.queue=false;r.display='win';r.fx={};
 const gold=loot(r,(r.day===30?trails[r.route][2]:r.boss?72:10)+r.roll*2,1);
 log(r,(r.boss?foes[r.foes[0].id][0]+' defeated':'Battle won')+' · +'+gold+' Gold · +1 XP');
 if(r.day===30)finish(s,'clear');
}
function rescue(s){
 const r=s.run;if(r.phase!=='rescue'||!r.rescue)return;
 r.rescue=0;r.hp=Math.ceil(.3*r.max);r.energy=0;r.queue=false;r.phase='fight';cleanFx(r);
 log(r,'Back on your feet · '+r.hp+' HP · Energy spent');resolve(s)
}
function attack(s){
 const r=s.run,group=alive(r),f=group.find(x=>x.id==='mi06')||group[0];
 if(!f)return;
 const bolt=r.bolts>0;
 if(!bolt&&r.stun){r.stun=0;r.actor=1;log(r,'Hole-Punched · Skipped one action.');return}
 if(!bolt&&r.blind){r.blind=0;if(random(r)<.35){r.actor=1;log(r,'Misprint · Missed.');return}}
 const ult=!bolt&&!r.silence&&r.energy===100&&(!s.manual||r.queue);
 if(ult){r.energy=0;r.queue=false}
 const critical=random(r)*100<r.luck,charged=bolt&&has(r,'surge')&&f.stacks>0;
 const weak=bolt&&['sl01','ha05','bt04'].includes(f.id);
 const dmg=Math.max(1,Math.round(r.atk*(bolt?.48:ult?2.75:1)*(critical?1.5:1)*(charged?1.6:1)*(weak?1.25:1)*(r.weak?.76:1)));
 const name=bolt?(charged?'Static Cling':'Opening Thunder'):ult?'Starfall':r.extra?'Blade Rhythm':'Strike';
 let n=r.extra?Math.round(dmg*.6):dmg;
 const dealt=hit(r,f,n);f.stacks++;
 const tags=[name+(critical?' crit':'')+' −'+dealt];
 if(weak)tags.push('Weakness');
 if(has(r,'frost')&&f.stacks%4===0&&f.hp>0){f.freeze=1;tags.push('Frozen')}
 if(has(r,'ember')){f.burn=5;if(has(r,'blaze'))for(const a of group)a.burn=10}
 if(has(r,'arc')&&group.length>1)tags.push('Arc −'+hit(r,group.find(x=>x!==f),Math.max(1,Math.round(n*.65))));
 const hp=has(r,'grip')?heal(r,3):0;if(hp)tags.push('Grip +'+hp);
 if(!ult)gain(r,bolt?7:18);
 r.fx={action:bolt?'bolt':ult?'ult':'slash',to:r.foes.indexOf(f),heal:hp};
 if(bolt)r.bolts--;
 else if(!r.extra&&r.round%2===0&&has(r,'blade')&&alive(r).length)r.extra=true;
 else {
  r.extra=false;r.actor=1;r.weak=Math.max(0,r.weak-1);r.silence=Math.max(0,r.silence-1);
  if(r.cut||r.scorch){let loss=r.cut?3:4;tags.push((r.cut?'Cut':'Burn')+' −'+loss);r.hp=Math.max(0,r.hp-loss);r.cut=r.scorch=0}
  if(r.ink){r.hp=Math.max(0,r.hp-r.ink);tags.push('Ink Blot −'+r.ink)}
 }
 log(r,tags.join(' · '));
}
function counter(r,f){
 const terms=[];
 if(f.burn)terms.push('Burn −'+hit(r,f,f.burn));
 if(!f.hp||f.freeze){if(f.freeze)terms.push('Frozen · turn lost');f.freeze=0;log(r,terms.join(' · '));return}
 const rage=f.id==='dr01'&&f.hp<f.max/2;
 let damage=Math.max(1,f.atk-r.armor+(rage?5:0)+r.exposed);
 const blocked=Math.min(r.barrier,damage);r.barrier-=blocked;damage-=blocked;
 r.hp=Math.max(0,r.hp-damage);r.fx={to:r.foes.indexOf(f),action:'counter',loss:damage};gain(r,9);
 terms.push(foes[f.id][0]+(rage?' enraged':'')+' −'+damage);
 if(blocked)terms.push('Blocked '+blocked);
 if(has(r,'counter'))terms.push('Counter −'+hit(r,f,Math.round(r.atk*.4)));
 r.exposed=0;
 if(f.id==='sl01'&&damage){r.ink=Math.min(5,r.ink+1);terms.push('Ink Blot ×'+r.ink)}
 const key={bt04:'blind',ww01:'cut',im01:'scorch',ha05:'weak',sk06:'exposed',li04:'silence',og08:'stun'}[f.id];
 if(key&&r.round%3===1&&damage){r[key]=key==='exposed'?3:1;terms.push(foes[f.id][1])}
 log(r,terms.join(' · '));
}
function tick(s){
 const r=s.run;if(!r||r.phase!=='fight')return;
 cleanFx(r);
 if(r.actor===0){attack(s)}
 else{
  while(r.enemy<r.foes.length&&!r.foes[r.enemy].hp)r.enemy++;
  if(r.enemy<r.foes.length)counter(r,r.foes[r.enemy++]);
  if(!r.foes.slice(r.enemy).some(f=>f.hp)){
   r.round++;r.enemy=0;r.actor=0;
   if(has(r,'mend')&&r.hp>0){let h=heal(r,5);if(h){r.fx.heal=h;log(r,r.message+' · Mend +'+h)}}
  }
 }
 if(!alive(r).length||!r.hp)r.phase='check';
}
function advance(s){
 const r=s.run;
 if(r.phase==='walk')arrive(s);
 else if(r.phase==='fight')tick(s);
 else if(r.phase==='check')resolve(s);
}
function fast(s){
 for(let i=0;i<500&&['walk','fight','check'].includes(s.run.phase);i++){
  if(s.manual&&s.run.phase==='fight'&&s.run.energy===100&&!s.run.queue&&!s.run.silence&&!s.run.bolts)break;
  advance(s)
 }
}
function preset(id){
 let s=fresh();if(id==='fresh')return s;
 const r=embark(s,350);r.day=12;r.distance=42;r.roll=4;r.hp=96;r.energy=72;r.arts=['thunder','blade','shield'];
 if(id==='pick'){r.phase='walk';arrive(s)}
 if(id==='boss'){r.day=30;r.distance=104;r.arts.push('grip','frost','surge','rush','counter','storm');r.hp=128;battle(r,true)}
 if(id==='rescue'){r.day=17;r.distance=66;r.hp=0;battle(r,false,2);r.foes[0].hp=9;r.phase='rescue';log(r,'Fallen with one rescue left.')}
 return s;
}
if(typeof module!=='undefined'&&module.exports){module.exports={heroes,jobs,ARTS,fresh,embark,roll,arrive,advance,choose,rescue,collect,finish,tick,battle,preset,fast,where,offer};return}


const root=document.getElementById('screen'),PF=window.PF;
let s=PF.load();
if(!s||s.version!==1)s=fresh();
let panel='',paused=!!s.paused,timer=0,cache=new Set();
const sym={
 bolt:'M14 2 4 14h6l-1 8 11-13h-7z',
 heart:'M12 21C9 18 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-7 10-10 13Z',
 shield:'M12 2 3 6v5c0 6 6 10 9 11 3-1 9-5 9-11V6z',
 arc:'M3 17 12 5l9 12m-8 0h8V9',
 sword:'M6 15 18 3l4-1-1 5L9 18m-6-5 8 8m-5-3-4 4',
 frost:'M12 2v20M3 7l18 10M3 17 21 7M9 5l3 3 3-3M9 19l3-3 3 3',
 fire:'M12 2c8 8 9 11 8 15-2 7-15 7-16-2-1-6 3-6 4-10l2 6Q14 8 12 2Z',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
 book:'M12 6Q8 2 2 4v15q6-2 10 2 4-4 10-2V4q-6-2-10 2v15',
 auto:'M3 11a9 9 0 0 1 16-5l2 3m-6 0h6V3M21 13a9 9 0 0 1-16 5l-2-3m6 0H3v6',
 close:'M5 5l14 14M5 19 19 5',
 right:'M8 4l8 8-8 8',left:'M16 4l-8 8 8 8',play:'M6 3v18l15-9z',
 stop:'M8 4v16m8-16v16',skip:'M4 4v16l11-8ZM19 4v16',
 check:'M4 13l5 5L20 6'
};
const icon=(k)=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" fill="'+(['heart','play','bolt','star'].includes(k)?'currentColor':'none')+'"><path d="'+sym[k]+'"/></svg>';
const txt=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button=(doit,body,cl='',attr='')=>'<button data-hero="'+doit+'" class="'+cl+'" '+attr+'>'+body+'</button>';
const aria=(name,on)=>'aria-label="'+txt(name)+'"'+(on===undefined?'':' aria-pressed="'+!!on+'"');
const person=(k,p='idle',cl='')=>'<img alt="" draggable="false" class="'+cl+'" src="'+txt(PF.sprite(k,p))+'">';
const coin='<img class="heCoin" src="assets/icon-4.webp" alt="Gold">';
function warm(id){
 if(cache.has(id))return;cache.add(id);
 for(const pose of ['stride','skill','hit','victory']){const img=new Image();img.src=PF.sprite(id,pose)}
}
function dice(n){
 const faces=['','5','19','159','1379','13579','134679'];
 return '<span class="heDie" aria-label="Rolled '+n+'">'+[...faces[n]].map(k=>'<b style="grid-area:'+Math.ceil(k/3)+' / '+(1+(k-1)%3)+'"></b>').join('')+'</span>';
}
function save(){
 s.paused=paused;
 const r=s.run;
 const [gold,xp]=collect(s);
 if(gold)PF.earn(gold);
 if(xp)PF.mastery(host(r)[0],xp);
 const status=!r?s.trips?s.trips+' trips · Ready':'Choose a traveler':r.phase==='end'?(r.result==='clear'?'Route cleared':'Back in town')+' · '+r.gold+' Gold':'Day '+r.day+'/30 · '+(r.phase==='pick'?'Choose gift':r.phase==='rescue'?'Rescue':area(r)[0]);
 PF.save(s,status)
}
function makeRun(){return embark(s,Math.floor(Math.random()*4294967296),PF.bonus(heroes[s.hero][0]))}
function preview(){return embark({...s},1,PF.bonus(heroes[s.hero][0]))}
const running=(r)=>['fight','check'].includes(r.phase);
const living=(r)=>!['end','rescue'].includes(r.phase);
function roadHeader(r,setup){
 const destination=trails[r.route];
 const marker='<strong>'+(setup?destination[0]:area(r)[0])+'</strong>';
 return '<div class="heHead">'+(setup?button('route',icon('left'),'heSmall',aria('Previous destination'))+marker+button('route',icon('right'),'heSmall',aria('Next destination')):'<div class="heRead">'+marker+'<b>Day '+r.day+' / 30</b></div>')+'</div>';
}
function heroStatus(r){
 const k=host(r);
 return '<div class="heStatus">'+button('book',person(k[0])+'<span>'+k[1]+'<small>'+jobs[r.job][0]+'</small></span>','heID',aria('Traveler and trip details'))+
 '<div class="heBars">'+bar('heart',r.hp,r.max)+bar('bolt',r.energy,100)+'</div>'+
 '<div class="heCash"><b>'+coin+' '+r.gold+'</b><span class="'+(r.rescue?'':'spent')+'">'+icon('heart')+(r.rescue?'Rescue':'Spent')+'</span></div></div>';
}
function bar(kind,n,max){return '<div class="heBar '+kind+'"><i style="width:'+100*n/max+'%"></i><b>'+icon(kind)+' '+n+' / '+max+'</b></div>'}
function enemy(f,i,r){
 const name=foes[f.id][0],isl=r.fx.to===i,att=isl&&r.fx.action==='counter';
 const pose=f.loss?'hit':att?'skill':'idle';
 return '<div class="heFoe '+(!f.hp?'gone ':'')+(att?'smash':'')+'"><div class="heName"><b>'+name+'</b><div class="heVital"><i style="width:'+100*f.hp/f.max+'%"></i><span>'+f.hp+'</span></div></div>'+
 person(f.id,pose)+
 (f.loss?'<b class="heFloat">−'+f.loss+'</b>':f.freeze||f.burn?'<span class="heFloat tag">'+icon(f.freeze?'frost':'fire')+'</span>':'')+
 (isl&&r.fx.action!=='counter'?'<span class="heZap '+r.fx.action+'">'+icon(r.fx.action==='slash'?'sword':'bolt')+'</span>':'')+'</div>';
}
function scene(r,setup){
 const fight=running(r)||r.phase==='rescue'||r.phase==='end'&&r.result==='loss',walking=r.phase==='walk',won=r.phase==='end'&&r.result==='clear',cast=!!r.fx.action&&r.fx.action!=='counter';
 const pose=!r.hp||r.fx.loss?'hit':walking?'stride':cast?'skill':won||r.display==='win'||r.display==='skill'?'victory':'idle';
 const p=Math.min(1,(r.day-1<0?0:(r.day-1)%10+1)/10);
 const bg='assets/'+area(r)[1]+'.webp';
 const meters=setup?'<div class="heRouteTag"><span>'+area(r)[0]+' · '+(r.route===1?'Hard':'Standard')+'</span><small>30 days · Clear bonus '+coin+trails[r.route][2]+'</small></div>':'<div class="heTrack">'+Array.from({length:30},(_,i)=>'<i class="'+(i<r.day?'done':'')+(i%10===9?' checkpoint':'')+'"></i>').join('')+'</div>';
 const bubble=r.fx.loss?'<b class="heFloat">−'+r.fx.loss+'</b>':r.fx.heal?'<b class="heFloat healing">+'+r.fx.heal+'</b>':'';
 const status=fight?(r.barrier?'Shield '+r.barrier:r.silence?'Silenced':r.stun?'Stunned':r.ink?'Ink Blot ×'+r.ink:r.cut?'Cut':r.blind?'Blind':r.scorch?'Scorched':r.weak?'Weak':r.exposed?'Exposed':''):'';
 const hero='<div class="heActor '+(setup?'setup ':fight?'fighting ':'')+(cast?'cast ':'')+(!r.hp?'fallen':'')+'">'+person(host(r)[0],pose)+(walking?person(host(r)[0],'idle','heWalkB'):'')+bubble+(status?'<small>'+txt(status)+'</small>':'')+'</div>';
 const panel=setup?'':fight?'<div class="heEnemies e'+r.foes.length+(r.boss?' boss':'')+'">'+r.foes.map((f,i)=>enemy(f,i,r)).join('')+'</div>':
 (r.display==='loot'||r.phase==='event')?'<div class="heChest">'+(r.phase==='event'?person('mi06','skill'):'<img src="assets/treasure.webp" alt="Treasure">')+'</div>':
 (r.phase==='pick'||r.display==='skill'||r.display==='discover'||r.display==='camp')?'<div class="heOrb">'+icon(r.phase==='pick'?'star':r.display==='camp'?'fire':r.display==='discover'?'book':ARTS[r.arts.at(-1)][2])+'</div>':'';
 return '<div class="heScene he-'+area(r)[1]+' '+(walking?'walking':'')+'" style="--scroll:'+p+';--before:'+Math.max(0,p-.1)+';--travel:'+1300/s.speed+'ms"><div class="heBG" style="background-image:url('+bg+')"></div><div class="heMotes">'+Array.from({length:16},(_,i)=>'<i style="left:'+(i*23%97)+'%;top:'+(8+i*29%62)+'%;animation-delay:-'+i*.43+'s"></i>').join('')+'</div>'+
 roadHeader(r,setup)+meters+hero+panel+(walking?'<div class="heToss">'+dice(r.roll)+'</div>':'')+
 (setup?'':heroStatus(r))+'</div>';
}
function chooseHero(r){
 const name=host(r),xp=PF.mastery(name[0]);
 const roster=heroes.map(([id,n,job],i)=>button('hero:'+i,person(id)+'<small>'+n+'</small>',s.hero===i?'active':'',aria(n+' · '+job,s.hero===i))).join('');
 const choices=jobs.map(([name,tip,need],i)=>button('job:'+i,name+(need>xp?' <small>'+need+' XP</small>':''),s.job===i?'active':need>xp?'locked':'',aria(name+' · '+(need>xp?'Unlock at '+need+' XP':tip),s.job===i))).join('');
 return '<div class="heSetup"><section><h2>Choose a traveler</h2><div class="heRoster">'+roster+'</div></section><section><h2>'+name[1]+' <span>'+name[2]+' · '+xp+' XP</span></h2><div class="heJobs">'+choices+'</div><p class="heHint">'+jobs[s.job][1]+' · '+r.max+' HP · '+r.atk+' ATK</p></section></div>';
}
function gift(r,k,i){
 const [title,msg,symbol]=ARTS[k];
 return button('choose:'+i,'<span>'+icon(symbol)+' '+title+'</span><small>'+msg+'</small><b>'+synergy(r,k)+'</b>','heGift')
}
function choicePanel(r){
 if(r.phase==='pick')return '<h2>Choose a gift <span>This trip only</span></h2><div class="heOffers">'+r.choices.map((k,i)=>gift(r,k,i)).join('')+'</div>';
 return '<h2>'+r.message+'</h2><div class="heOffers">'+button('choose:0','<span>'+icon('heart')+' Supper</span><small>Restore 46 HP now.</small><b>'+r.hp+' → '+Math.min(r.hp+46,r.max)+' HP</b>','heGift')+(r.day===8?gift(r,'feast',1):button('choose:1','<span>'+icon('bolt')+' Spicy broth</span><small>Charge Starfall for your next encounter.</small><b>'+r.energy+' → 100 energy</b>','heGift'))+'</div>'
}
function summary(r){
 let clear=r.result==='clear';
 return '<div class="heSummary"><h2>'+(clear?'Destination reached!':r.result==='leave'?'Back in town':'Expedition ended')+'</h2><p>Day '+r.day+' · '+r.wins+' fights won · '+coin+' '+r.gold+' kept · +'+r.xp+' XP</p><p>'+(clear?'Clear bonus included. ':'Clear bonus missed. ')+r.arts.length+' trip gifts retired. Your job progress stays.</p></div>'
}
function detailPanel(r){
 if(r.phase==='end')return summary(r);
 if(['pick','event'].includes(r.phase))return choicePanel(r);
 if(r.phase==='rescue')return '<h2>One last chance</h2><p>Stand back up with '+Math.ceil(.3*r.max)+' HP and no energy. Enemy damage stays. Your '+r.gold+' Gold is already safe.</p>';
 let title=running(r)?(r.boss?'Guardian':'Battle')+' · Round '+r.round:r.phase==='walk'?'On the road':!r.day?'Ready':r.display==='win'?'Victory':r.display==='loot'?'Treasure':r.display==='camp'?'Rest stop':r.display==='discover'?'Discovery':'Gift acquired';
 return '<div class="heNotice">'+dice(r.roll||1)+'<div><h2>'+title+'</h2><p>'+txt(r.message)+'</p></div></div>'+
  (running(r)?'<div class="heFightButtons">'+button('manual','Ultimate · '+(s.manual?'Manual':'Auto'),'',aria('Toggle manual ultimate',s.manual))+button('ult',icon('bolt')+' '+(r.queue?'Queued':r.energy===100?'Use Starfall':'Starfall '+r.energy+'%'),r.energy===100?'charged':'')+'</div>':
  '<div class="heBelt">'+(r.arts.length?r.arts.map(k=>button('book',icon(ARTS[k][2]),'',aria('View '+ARTS[k][0]))).join(''):'<span>Find your first gift on day 2.</span>')+'</div>');
}
function actions(r,setup){
 const journal=button('book',icon('book')+'<small>Journal</small>','side',aria('Expedition journal'));
 const speed=button('speed',s.speed+'×<small>Speed</small>','side',aria('Change speed'));
 const auto=button('auto',icon('auto')+'<small>Auto</small>','side '+(s.auto?'on':''),aria('Auto travel',s.auto));
 let main;
 if(r.phase==='end')main=button('again','Next trip','primary')+button('world','World','minor');
 else if(r.phase==='rescue')main=button('rescue','Use free rescue','primary')+button('leave','End trip','minor');
 else if(r.phase==='pick'||r.phase==='event')return '<div class="heFoot compact">'+journal+'<span>Travel paused</span>'+auto+speed+'</div>';
 else if(setup||r.phase==='ready')main=button('roll',dice(r.roll||5)+'Roll day '+(r.day+1),'primary',aria('Roll day '+(r.day+1)))+auto+speed;
 else main=button('pause',icon(paused?'play':'stop')+(paused?'Resume':'Pause'),'primary')+button('fast',icon('skip')+'<small>Skip</small>','side',aria('Skip animation'))+speed;
 return '<div class="heFoot">'+journal+main+'</div>'
}


function journal(r,setup){
 const id=host(r)[0],marks=s.jobs[id+'-'+r.job]||0;
 const trip='<h3>'+host(r)[1]+' · '+jobs[r.job][0]+'</h3><p>'+r.atk+' ATK · '+r.armor+' DEF · '+r.max+' max HP · '+r.luck+'% critical chance.</p><p>Equipment and mastery add '+r.bonus+' attack. Tap Gold for equipment. Changes apply next trip.</p><p>'+marks+' job XP · Every 6 XP in this job adds 1 attack and 3 HP when departing, up to 5 times.</p>';
 const rec='<h3>'+trails[r.route][0]+'</h3><p>'+trails[r.route][1].map(x=>roads[x][0]).join(' → ')+'</p><p>Best day '+s.best[r.route]+' · '+s.clears[r.route]+' clears · '+s.finds.length+' discoveries</p>';
 const help='<h3>Travel and battles</h3><p>Each roll spends one day. Low rolls attract ambushes, high rolls bring richer loot. Fixed shrines and guardians take priority. Each tenth day ends in a guardian fight. Reach day 30 and beat the last one for the clear bonus.</p><p>HP and energy carry over. Every direct attack can trigger gifts. Bounces, burn and counters cannot trigger more gifts. Auto travel waits while you choose.</p><p>Starfall strikes for 275% at 100 energy. Toggle manual in combat to save it. Tap Starfall when ready to cast on your next legal attack. One free rescue per trip restores 30% HP.</p><p>Enemies with Ink Blot stack damage on your actions. A Mimic draws attacks first. Silenced travelers hold Starfall, and frozen foes lose one action.</p>';
 const gifts=r.arts.map(k=>'<h3>'+icon(ARTS[k][2])+' '+ARTS[k][0]+'</h3><p>'+ARTS[k][1]+'</p>').join('');
 const logs=r.history.map(([d,t])=>'<p><b>Day '+d+'</b> · '+txt(t)+'</p>').join('');
 const note='<h3>End this expedition?</h3><p>Keep '+r.gold+' Gold and '+r.xp+' XP. All temporary gifts expire. The destination bonus will be lost.</p>'+button('leave','Return with loot','primary')+button('close','Keep traveling','minor');
 const body=panel==='quit'?note:(setup?'':button('log','Battle log & travel notes','minor'))+trip+(gifts?'<h2>'+(r.phase==='end'?'Retired gifts':'This trip')+'</h2>'+gifts:'')+rec+help+(!setup&&r.phase!=='end'?button('quit','End trip early…','minor'):'');
 return '<aside class="heOverlay" role="dialog" aria-label="Journal"><div class="heSheet"><div class="heSheetTop"><h2>'+(panel==='log'?'Recent encounters':'Trip journal')+'</h2>'+button('close',icon('close'),'heSmall',aria('Close journal'))+'</div><div class="heText">'+(panel==='log'?button('book','Back to journal','minor')+logs:body)+'</div></div></aside>';
}
// Column flex children can resolve block-axis query units to zero in mobile webviews.
const measureStage=stage=>stage.style.setProperty('--heUnit',Math.max(1,stage.clientHeight)/100+'px');
const observer=new ResizeObserver(entries=>{for(const {target} of entries)if(target.isConnected)measureStage(target)});
function render(){
 clearTimeout(timer);
 const setup=!s.run,r=s.run||preview();
 warm(host(r)[0]);if(r.phase==='fight')r.foes.forEach(f=>warm(f.id));
 root.innerHTML='<div class="hePage '+(setup?'heStart':'')+'">'+scene(r,setup)+'<div class="heDeck"><div class="heInner">'+(setup?chooseHero(r):detailPanel(r))+'</div>'+actions(r,setup)+'</div></div>'+(panel?journal(r,setup):'');
 const stage=root.querySelector('.heScene');observer.disconnect();measureStage(stage);observer.observe(stage);
 if(panel){root.querySelector('.heSheetTop button').focus({preventScroll:true});return}
 if(!setup&&!paused){
  const t=r.phase==='walk'?1300:r.phase==='fight'?935:r.phase==='check'?680:r.phase==='ready'&&s.auto?1600:0;
  if(t)timer=setTimeout(play,t/s.speed);
 }
}
function play(){
 if(PF.paused()){timer=setTimeout(play,180);return}
 const r=s.run;if(!r||panel||paused)return;
 if(r.phase==='ready'&&s.auto)roll(r);
 else advance(s);
 if(r.phase==='walk')PF.sound('roll');
 else if(r.phase==='end')PF.sound(r.result==='clear'?'win':'loss');
 else if(r.phase==='rescue')PF.sound('loss');
 else if(r.phase==='ready')PF.sound(r.display==='camp'?'heal':'coin');
 else if(r.fx.action)PF.sound('hit');
 save();render();
}
function replace(id){
 clearTimeout(timer);s=preset(id);panel='';paused=false;save();render();window.scrollTo(0,0)
}
function change(action){
 const [k,v]=action.split(':'),i=Number(v),r=s.run;
 PF.sound('tap');
 switch(k){
  case 'hero':s.hero=i;if(PF.mastery(heroes[i][0])<jobs[s.job][2])s.job=0;break;
  case 'job':if(PF.mastery(heroes[s.hero][0])<jobs[i][2])return PF.toast(jobs[i][1]+' · Requires '+jobs[i][2]+' XP');s.job=i;break;
  case 'route':s.route=1-s.route;break;
  case 'speed':s.speed=s.speed===4?1:s.speed*2;break;
  case 'auto':s.auto=!s.auto;if(!r&&s.auto){roll(makeRun());PF.sound('roll')}break;
  case 'manual':s.manual=!s.manual;r.queue=false;break;
  case 'ult':
   if(r.energy<100)return PF.toast('Starfall needs 100 energy. Gain energy by attacking or taking hits.');
   if(!s.manual)return PF.toast('Starfall fires automatically. Switch to Manual to hold it.');
   r.queue=!r.queue;break;
  case 'roll':roll(r||makeRun());PF.sound('roll');break;
  case 'fast':fast(s);paused=r.phase==='fight';if(paused)PF.toast('Starfall is ready. Queue it or resume the fight.');break;
  case 'pause':paused=!paused;break;
  case 'choose':choose(r,i);PF.sound('win');break;
  case 'rescue':rescue(s);PF.sound('heal');break;
  case 'close':panel='';break;
  case 'book':case 'quit':case 'log':panel=k;break;
  case 'leave':panel='';finish(s,r.phase==='rescue'?'loss':'leave');break;
  case 'again':s.run=null;paused=false;break;
  case 'world':return PF.world();
  default:return
 }
 if(s.run&&!['fight','check','walk'].includes(s.run.phase))paused=false;
 save();render();
}
document.getElementById('pf-dialog')?.addEventListener('close',()=>{if(!s.run&&!panel)render()});
root.addEventListener('click',e=>{
 const target=e.target.closest('[data-hero]');
 if(target)change(target.dataset.hero);else if(e.target.classList.contains('heOverlay'))change('close')
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel&&!PF.paused())change('close')});
PF.lab({'Day 12 · lightning build':()=>replace('pick'),'Final guardian':()=>replace('boss'),'Last chance rescue':()=>replace('rescue'),'Fresh start':()=>replace('fresh')});
save();render();
})();
