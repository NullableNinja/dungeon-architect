/* Dungeon Defense. A serializable turn simulation, independent of the display clock. */
(() => {
'use strict';
const encounters={
 gate:['Invasion','Beat the invading adventurers to finish this lap.'],
 cache:['Treasure','Bank Gold and ore right away.'],
 raid:['Raid','Defeat a scouting party for salvage and mastery.'],
 sanctuary:['Sanctuary','Recover 38% HP for each ally, including fallen allies.'],
 mutation:['Mutation','Choose a lasting effect for this shift.'],
 help:['Reinforcement','Recruit a helper for the shift or patch up your crew.'],
 trap:['Spring trap','Hit all invaders at the start of the next fight.'],
 charm:['Odd die','Earn one step of your choice before a future roll.'],
 fork:['Crossroads','Choose between the two marked landings.']
};
// A step index has a single meaning independent of the branch drawn on the map.
const common=[[1.35,4.47],[1,3.15],[2,2.2],,,,,,,[11.05,2.65],[11.96,3.8],[11.17,4.97],[9.87,5.4],[8.55,5.53],[7.27,5.43],[5.97,5.44],[4.67,5.59],[3.39,5.52],[2.1,5.55]];
const paths=[[[3.28,1.48],[4.54,1.21],[5.88,1.23],[7.17,1.36],[8.47,1.24],[9.76,1.56]],[[3.28,3.03],[4.54,3.26],[5.88,3.33],[7.17,3.36],[8.47,3.24],[9.76,3.24]]];
const END=common.length;
const point=(step,side)=>common[step%END]||paths[side||0][step-3];
const label=(step,side)=>common[step%END]?''+(step%END):(side?'b':'a')+step;
const route=(s,step=s.pos,side=s.side)=>s.board[label(step,side)];
const waves=['Scouts','Pathfinders','Veterans','Elites','Legends'];
const powers=[
 ['Riposte','Block more often. Every block deals a counterattack.'],
 ['Mending moss','At the end of each fight, survivors recover 15% HP.'],
 ['Wildfire','Each ultimate deals extra fire damage to all enemies.'],
 ['Double wrap','Begin each battle with a barrier worth 16% HP.'],
 ['Siphon','Each hit restores HP equal to 22% of damage dealt.'],
 ['Live wire','Begin each battle with 40 extra energy.'],
 ['Last laugh','The first ally knocked out each fight returns with 25% HP.'],
 ['Paper jam','Deal 35% more damage. Take 10% more damage.']
];
const round=Math.round, max=Math.max, min=Math.min;
function rng(s,n){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return Math.floor((s.seed/4294967296)*n)}
function changeBoard(s){
 const board={0:'gate',1:'cache',2:'fork'};
 const pool=['cache','raid','help','raid','trap','cache','mutation','sanctuary','charm','raid'];
 function shuffle(bag){for(let i=bag.length-1;i>0;i--){let n=rng(s,i+1);[bag[n],bag[i]]=[bag[i],bag[n]]}return bag}
 const bag=shuffle(pool.slice());
 for(let i=9;i<END;i++)board[i]=bag[i-9];
 const upper=shuffle(['sanctuary','help','cache','trap','charm']);
 const lower=shuffle(['mutation','cache','raid','raid','help']);
 for(let i=3;i<=8;i++){
   board['a'+i]=i===5?'sanctuary':upper.pop();
   board['b'+i]=i===5?'mutation':lower.pop();
   if(board['a'+i]===board['b'+i])board['b'+i]='raid'
 }
 s.board=board;
}

const cast={
 g04:['Lumi',119,22,9,7,'Leaf','Stormcall','Hits the whole invading party.'],
 sl01:['Moss',145,16,12,3,'Tide','Foam wall','Gives each ally a 20 HP barrier.'],
 ww01:['Warden',131,27,6,6,'Flame','Ravage','Deals double damage and restores 20 HP.'],
 mi04:['Postmaster',143,20,11,4,'Leaf','Return mail','Deals triple damage to a single target.'],
 sk01:['Signal',110,23,7,8,'Flame','Signal flare','Stuns a target and makes it vulnerable.'],
 g02:['Fenna',110,16,7,5,'Tide','Glowcap','Heals 30 HP for every living ally.'],
 dr04:['Dragon',86,19,6,5,'Flame','Wild breath','Hits the whole invading party.'],
 og04:['Ogre',102,18,7,4,'Leaf','Heavy blow','Deals triple damage to one target.'],
 im04:['Imp',85,18,5,7,'Tide','Sparks','Stuns a target and makes it vulnerable.']
};
const affinity={Tide:'Flame',Flame:'Leaf',Leaf:'Tide'};
const choices=Object.keys(cast).slice(0,6);
const heroNames=['Knight','Scout','Archer','Monk','Sage','Ranger','Warden','Guard','Rogue','Seer'];
const heroIds=['rh03','rh04','rh06','rh01','rh05','rh07','rh09','rh08','rh10','rh02'];
const regions=['Fungal Hollows','Ember Vault'];
const gears=['Iron pin','Sun badge','Wild clover'];
const gearDesc=['+4 DEF to all','+3 ATK to all','+12% critical chance'];
const evolve=['Base','Briar','Bloom'];
const live=x=>x.hp>0;
const restore=(u,n)=>u.hp=min(u.max,u.hp+n);
const pct=(a,b)=>Math.ceil(a*100/b);
const level=(s,id)=>s.xp[id]||0;
const boost=(s,i)=>s.train[i]+s.cycles*10+2*s.cycles;
const perRank=i=>Math.floor((Math.sqrt(i*8+1)+1)/2);
function cost(s){return 24+s.cycles*10+s.train.reduce((a,b)=>a+b,0)*2}
function train(s,i){
 if(s.train[i]>=10)return;
 s.train[i]++;
 if(s.train.every(x=>x===10)){s.cycles++;s.train=[0,0,0]}
}
function recruit(s,id,extra=false){
 const [name,base,atk,def,spd,element]=cast[id];
 const path=s.evolved[id]||0;
 const hp=base+(path===2?30:0)+boost(s,2)*3;
 return {name,id,hp,max:hp,atk:atk+(path===1?5:0)+boost(s,0)+(s.gear===1?3:0)+(s.bonus[id]||0),
 def:def+boost(s,1)+(s.gear===0?4:0),spd,element,extra,barrier:0,energy:0,queued:false};
}
function begin(p={},seed=Date.now()){
 const s={version:1,stage:1,unlocked:1,region:0,selected:['g04','sl01','ww01'],gear:0,bonus:{},train:[0,0,0],cycles:0,xp:{},evolved:{},ore:0,clears:0,best:0,fast:1,autoUlt:true,...p,
 phase:'ready',seed:seed>>>0,lap:1,pos:0,side:0,die:0,steps:0,rolls:0,auto:false,rescue:true,
 total:0,rock:0,battles:0,trap:0,charm:false,mods:[],last:null,fight:null,picks:[],msg:'Roll to move. Hold the gate for five laps.'};
 s.party=s.selected.map(id=>recruit(s,id));
 changeBoard(s);
 return s;
}
function preview(s,gate=true){
 const n=gate?(s.lap===1?2:3):2;
 const factor=(1+(s.stage-1)*.23)*(gate?1:.66)*(s.region?1.14:1);
 return Array.from({length:n},(_,i)=>{
   const idx=(s.lap*2+i+(gate?0:3)+s.region)%10;
   const boss=gate&&s.lap===5&&i===0;
   const hp=round((35+s.lap*11+(boss?54:0))*factor);
   return {id:heroIds[idx],name:(boss?'High ':'')+heroNames[idx],max:hp,hp,atk:round((13+s.lap*4+(boss?6:0))*factor),
    def:4+s.lap,spd:3+idx%5,energy:0,barrier:0,element:['Flame','Tide','Leaf'][idx%3],boss};
 });
}
function record(s,text){s.msg=text;if(s.fight){s.fight.log.push(text);s.fight.log=s.fight.log.slice(-22)}}
function grant(s,gold,ore=0){s.total+=gold+(s.region?Math.floor(gold/3):0);s.rock+=ore;s.ore+=ore}
function combat(s,gate){
 s.phase='battle';
 s.fight={gate,enemies:preview(s,gate),round:0,order:[],log:[],actor:-1,target:-1,hit:0,usedRevive:false,highlight:''};
 for(const u of s.party){
   u.barrier=s.mods.includes(3)&&live(u)?round(u.max*.16):0;
   if(s.mods.includes(5)&&live(u))u.energy=min(100,u.energy+40);
 }
 if(s.trap){for(const e of s.fight.enemies)e.hp=max(1,e.hp-s.trap);record(s,'Trap sprung! All enemies lost up to '+s.trap+' HP.');s.trap=0}
 else record(s,gate?waves[s.lap-1]+' at the gate!':'A scouting party found your trail.');
}
function finish(s,win){
 s.phase='end';s.auto=false;s.win=win;
 s.best=max(s.best,s.lap-(win?0:1));
 if(win){s.clears++;s.unlocked=max(s.unlocked||1,s.stage+1);grant(s,135+15*s.stage,3)}
 s.msg=win?'The gate held. Your next stage is open.':'The gate fell. You kept every pickup.';
}
function victory(s){
 const f=s.fight;s.last=f;
 s.fight=null;
 if(!live(s.party[0])){restore(s.party[0],Math.ceil(s.party[0].max/4));f.log.push('Commander returned with 25% HP.')}
 for(const u of s.party){
   u.barrier=0;u.queued=false;
   if(live(u)&&s.mods.includes(1))restore(u,round(.15*u.max));
   if(!u.extra)s.xp[u.id]=level(s,u.id)+1;
 }
 s.battles++;
 const gold=s.total;
 grant(s,f.gate?30+s.lap*5:18,1);
 if(f.gate&&s.lap===5){finish(s,true);return}
 s.phase='ready';
 let result='+'+(s.total-gold)+' Gold · +1 ore';
 if(f.gate){
   s.pos=0;s.lap++;s.side=0;changeBoard(s);
   for(const u of s.party)if(live(u))restore(u,round(u.max*.10));
   result='New paths · 10% rest · '+result;
 }else result='Raid repelled · '+result;
 s.msg=result;
}
function attack(s){
 if(s.phase!=='battle')return;
 const f=s.fight,party=s.party,enemies=f.enemies,units=party.concat(enemies);
 const power=n=>s.mods.includes(n);
 if(!f.order.length){
  f.round++;
  f.order=units.map((_,i)=>i).filter(i=>live(units[i])).sort((a,b)=>units[b].spd-units[a].spd||a-b);
 }
 const idx=f.order.shift(),u=units[idx];
 if(!live(u))return attack(s);
 f.actor=idx;f.hit=0;f.target=-1;f.ult=false;
 const enemy=idx>=party.length;
 const pool=(enemy?party:enemies).filter(live);
 const target=enemy?pool[rng(s,pool.length)]:pool[0];f.target=units.indexOf(target);
 if(u.stun){u.stun=false;record(s,u.name+' is stunned and misses a turn.');return}
 const ult=u.energy>=100&&(enemy||s.autoUlt||u.queued);
 f.ult=ult;
 const affinityBoost=affinity[u.element]===target.element?1.25:affinity[target.element]===u.element?.8:1;
 const crit=rng(s,100)<(enemy?4:s.gear===2?22:10);
 const block=enemy&&rng(s,100)<(power(0)?43:15);
 const aura=live(party[0])&&!enemy?1.12:1;
 const raw=u.atk*23/(23+target.def)*affinityBoost*(crit?1.5:1)*(block?.45:1)*aura*(power(7)?enemy?1.10:1.35:1)*(target.weak?1.25:1);
 let points=max(1,round(raw)),label=u.name,extra='';
 if(ult){
   u.energy=0;u.queued=false;
   label=enemy?u.name+' • Smash':cast[u.id][6];
   if(enemy)points=round(raw*1.55);
   else{
     if(['mi04','og04'].includes(u.id))points*=3;
     if(['g04','dr04'].includes(u.id))for(const other of enemies)if(other!==target)other.hp=max(0,other.hp-points);
     if(['sk01','im04'].includes(u.id)){target.stun=target.weak=true;extra=' · stun'}
     if(u.id==='sl01'){for(const ally of party)if(live(ally))ally.barrier+=20;extra=' · +20 guard'}
     if(u.id==='g02'){for(const ally of party)if(live(ally))restore(ally,30);extra=' · +30 HP'}
     if(u.id==='ww01'){restore(u,20);points*=2;extra=' · +20 HP'}
     if(power(2)){for(const other of enemies)other.hp=max(0,other.hp-9);extra+=' · Wildfire'}
   }
 }else u.energy=min(100,u.energy+34);
 const guard=min(target.barrier,points);target.barrier-=guard;
 points-=guard;
 target.hp=max(0,target.hp-points);f.hit=points;
 if(live(target))target.energy=min(100,target.energy+19);
 else target.energy=0;
 if(!enemy&&power(4)&&points)restore(u,round(points*.22));
 if(block&&power(0)){u.hp=max(0,u.hp-15);extra+=' · Riposte −15'}
 if(enemy&&!live(target)&&power(6)&&!f.usedRevive){
   f.usedRevive=true;target.hp=Math.ceil(target.max/4);target.energy=0;extra+=' · Last laugh!';
 }
 const action=label+' → '+target.name+' '+(crit?'Crit ':'')+(block?'Block ':'')+'−'+points+extra;
 if(ult||extra||block||crit)f.highlight=action;
 record(s,action);
 if(!party.some(a=>live(a)&&!a.extra)){
   if(s.rescue)s.phase='rescue';else{ s.last=s.fight;s.fight=null;finish(s,false) }
 }else if(!enemies.some(live))victory(s);
}
function rescue(s,accept){
 if(s.phase!=='rescue')return;
 s.rescue=false;
 if(!accept){s.last=s.fight;s.fight=null;finish(s,false);return}
 const u=s.party[0];u.hp=Math.ceil(u.max*.30);u.energy=0;u.queued=false;
 s.phase='battle';record(s,'Your commander returns with 30% HP.');
 if(!s.fight.enemies.some(live))victory(s);
}
function roll(s,forced=0){
 if(s.phase!=='ready')return;
 s.rolls++;s.die=forced||1+rng(s,6);
 s.steps=s.die;s.phase='move';s.msg='Rolled '+s.die;
 if(s.pos===2)s.phase='fork';
}
function move(s){
 if(s.phase!=='move')return;
 s.pos++;s.steps--;
 if(s.pos===END){s.steps=0;combat(s,true);return}
 if(s.steps&&s.pos===2){s.phase='fork';return}
 if(s.steps)return;
 const tile=route(s);
 const before=s.total;
 s.phase='ready';
 switch(tile){
   case 'cache':grant(s,20+rng(s,16),1);s.msg='Treasure · +'+(s.total-before)+' Gold · +1 ore';break;
   case 'trap':s.trap+=14;s.msg='Trap ready · −'+s.trap+' HP to all foes next fight';break;
   case 'raid':combat(s,false);break;
   case 'sanctuary':for(const ally of s.party)restore(ally,Math.ceil(ally.max*.38));s.msg='Sanctuary · +38% HP and fallen allies restored';break;
   case 'charm':s.charm=true;s.msg='Odd die · Use +1 to move exactly one space';break;
   case 'help':s.phase='help';s.helper=['dr04','im04','og04'][rng(s,3)];break;
   case 'mutation':{
     const options=powers.map((_,i)=>i).filter(i=>!s.mods.includes(i));
     s.picks=[];
     while(options.length&&s.picks.length<2){
      let n=!s.picks.length&&s.pos===5&&options.includes(0)?options.indexOf(0):rng(s,options.length);
      s.picks.push(options.splice(n,1)[0]);
     }
     if(!s.picks.length){grant(s,30,1);s.msg='Master mutant · +'+(s.total-before)+' Gold · +1 ore'}
     else s.phase='mutation';
     break;
   }
   case 'fork':s.msg='Two paths ahead. Roll to see both landings.';break;
 }
}
function choose(s,i){
 if(i!==0&&i!==1)return;
 if(s.phase==='fork'){
   s.side=i;s.phase='move';s.msg=i?'Lower path':'Upper path';
 }else if(s.phase==='mutation'&&s.picks[i]!=null){
  const mod=s.picks[i];s.mods.push(mod);s.msg=powers[mod][0]+' active for this shift';s.picks=[];s.phase='ready';
 }else if(s.phase==='help'){
  if(i===0){s.party.splice(3,1,recruit(s,s.helper,true));s.msg=cast[s.helper][0]+' joined for this shift'}
  else{for(const u of s.party)restore(u,Math.ceil(u.max*.26));s.msg='Campfire · crew recovered 26% HP'}
  s.phase='ready';
 }
}
function trial(k){
 let s=begin({stage:1},71219);
 if(k==='fork'||k==='healthy'){
   roll(s,5);move(s);move(s);
   if(k==='fork')s.party[0].hp=round(s.party[0].max*.38);
 }else if(k==='boss'){
   s.rolls=28;s.lap=5;s.pos=END-1;s.mods=[0,4,5];s.party[0].energy=88;s.msg='One step to the final invasion';
 }else if(k==='rescue'){
   s.rolls=4;combat(s,false);for(const u of s.party)u.hp=0;
   s.fight.enemies[0].hp=6;s.fight.enemies[1].hp=4;s.phase='rescue';
 }else if(k==='mutation'){
   s.rolls=13;s.lap=3;s.pos=5;s.side=1;s.picks=[0,4];s.phase='mutation';
 }else if(k==='training'){
   s.train=[10,10,9];s.ore=12;s.xp.g04=6;s.msg='Train HP once for the rank boost.';
 }
 return s;
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={begin,roll,move,attack,rescue,choose,trial,train,recruit,combat,END,preview,point,label,route};
 return;
}

const root=document.getElementById('screen');
let s=PF.load();
let timer,rolling=false,panel='',info='',slot=0,paused=false;
const text=(str)=>String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sprite=(id,pose='idle')=>'<img draggable="false" alt="" src="'+PF.sprite(id,pose)+'">';
const coin='<img class="df-coin" alt="Gold" src="assets/icon-4.webp">';
const btn=(act,label,cl='',attr='')=>'<button class="df-button '+cl+'" data-d="'+act+'" '+attr+'>'+label+'</button>';
const draw=(el,html)=>{if(el._html!==html){el.innerHTML=html;el._html=html}};
const $=id=>document.getElementById('df-'+id);
const bar=(n,cl='')=>'<div class="df-meter '+cl+'"><b style="width:'+n+'%"></b></div>';
const ability=(n)=>powers[n][0];
const stepLabel=s=>s.phase==='end'?s.win?'Stage cleared':'Shift ended':'Lap '+s.lap+'/5 · '+({battle:'In combat',rescue:'Rescue',mutation:'Mutation',help:'Camp',fork:'Fork',ready:'Stage '+s.stage,move:'Moving'})[s.phase];
function commit(){PF.save(s,stepLabel(s))}
function refreshParty(){s.bonus=Object.fromEntries(choices.map(id=>[id,PF.bonus(id)]));s.party=s.selected.map(id=>recruit(s,id))}
function reset(source,stage){
 const {selected,region,gear,train,cycles,ore,xp,evolved,paid,unlocked,clears,best,fast,autoUlt}=source||begin();
 s=begin({selected,region,gear,train,cycles,ore,xp,evolved,paid,unlocked,clears,best,fast,autoUlt,stage:stage||1});
 refreshParty();paused=false;panel='';rolling=false;
}
if(!s||s.version!==1||!s.party)reset();
if(!s.rolls&&s.phase==='ready')refreshParty();
if(s.phase==='battle')paused=true;
const dice=n=>'<span class="df-dice" aria-label="Die '+n+'">'+[1,2,3,4,5,6,7,8,9].map(p=>'<b class="'+(['','5','19','159','1379','13579','134679'][n].includes(p)?'df-pip':'')+'"></b>').join('')+'</span>';
const fills={gate:'#b74539',cache:'#428ac6',sanctuary:'#2d9f85',raid:'#c7574b',trap:'#986139',charm:'#4789bb',fork:'#a97437',help:'#357f58',mutation:'#8c5fc5'};
const sword='<g transform="rotate(43 24 24)"><path fill="#c4e4fc" d="M24 1l5 8v22H19V9Z"/><path stroke="none" fill="#fff" d="M24 3v26h-3V10Z"/><path fill="#ffc555" d="M20 45V33h-7v-6h22v6h-7v12Z"/></g>';
const marks={
 cache:'<path fill="#ae5027" d="M3 20l3-10h36l3 10-2 20H5Z"/><path fill="#ffb944" d="M7 10h6v29H7ZM35 10h6v29h-6ZM3 21h42v5H3Z"/><rect x="19" y="20" width="10" height="11" rx="2" fill="#ffda50"/><circle cx="24" cy="25" r="1"/>',
 raid:'<g transform="translate(48) scale(-1 1)">'+sword+'</g>'+sword,
 gate:'<path fill="#ffe19b" d="M5 43V6h7v7h7V6h10v7h7V6h7v37Z"/><path fill="#6a3846" d="M16 43V31a8 8 0 0 1 16 0v12Z"/><path d="M5 18h38"/>',
 sanctuary:'<path fill="#caecff" d="M17 5h14v12l10 8-1 12-8 6H16l-8-6-1-12 10-8Z"/><path stroke="none" fill="#ef4662" d="M9 26l11-2 8 3 11-1-1 10-7 5H17l-7-5Z"/><path stroke="#fff" stroke-width="4" d="M24 26v11m-6-6h12"/><path fill="#d4803a" d="M15 3h18v7H15Z"/>',
 mutation:'<path fill="#f9e7bf" d="M20 25l-6 15q10 7 20 0l-6-15Z"/><path fill="#fa8acf" d="M3 25C2 2 45-6 45 25Q24 32 3 25Z"/><g fill="#fff6ab" stroke="none"><circle cx="19" cy="14" r="6"/><circle cx="35" cy="19" r="4"/><circle cx="10" cy="21" r="2"/></g>',
 charm:'<rect x="6" y="6" width="36" height="36" rx="7" fill="#ffe4af"/><path stroke-width="6" d="M24 14v20M14 24h20"/>',
 fork:'<path stroke-width="12" d="M24 41V26L10 12M24 26l14-14"/><path stroke="#ffdf89" stroke-width="6" d="M24 41V26L10 12M24 26l14-14"/><path fill="#ffeda8" d="M4 4h17L4 21ZM44 4H27l17 17Z"/>',
 help:'<path fill="#ffcf69" d="M23 5l22 36H3Z"/><path fill="#c2602f" d="M23 5l5 36H3Z"/><path fill="#59263f" d="M20 23l-9 18h12Z"/>',
 trap:'<path fill="#a2c7d5" d="M4 36l5-23 7 18 8-25 8 25 7-18 5 23Z"/><path fill="#f4b259" d="M3 35h42v7H3Z"/>'
};
function glyph(k){return '<svg viewBox="0 0 48 48" aria-hidden="true" class="df-mark"><g fill="#edd705" stroke="#422442" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+marks[k]+'</g></svg>'}
const place=([x,y])=>'left:'+(x*100/13)+'%;top:'+(y*100/6.7)+'%';
const allNodes=[];
for(let i=0;i<END;i++){
 allNodes.push([i,0]);
 if(!common[i])allNodes.push([i,1]);
}
function wire(){
 const connect=(p1,p2)=>{
  const dx=p2[0]-p1[0],dy=p2[1]-p1[1];
  return '<path d="M'+p1.join(' ')+' L'+p2.join(' ')+'" stroke="#502b38" stroke-width=".25"/><path d="M'+p1.join(' ')+' L'+p2.join(' ')+'" stroke="#eab869" stroke-width=".165"/><path transform="translate('+((p1[0]+p2[0])/2)+' '+((p1[1]+p2[1])/2)+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')" d="M-.085 -.145L.108 0L-.085 .145Z" fill="#fff2b2" stroke="#684031" stroke-width=".03"/>';
 };
 return '<svg class="df-links" viewBox="0 0 13 6.7" preserveAspectRatio="none" aria-hidden="true">'+
 allNodes.map(([i,k])=>connect(point(i,k),point(i+1,k))).join('')+connect(point(2),point(3,1))+'</svg>';
}
const lines=wire();
function board(){
 const el=$('area'),showFork=s.phase==='fork',end=s.pos+s.steps;
 const key='map-'+s.lap+'-'+s.seed+'-'+s.phase+'-'+s.side+'-'+s.pos;
 if(!$('path'))el.innerHTML='<div id="df-scroll"><div id="df-path">'+lines+'<div id="df-tiles"></div><div id="df-token"></div></div></div>';
 if(el.dataset.key===key)return;
 el.dataset.key=key;
 draw($('tiles'),allNodes.map(([i,k])=>{
   const occupied=s.pos===i&&(common[i]||s.side===k),target=showFork&&i===end;
   const type=route(s,i,k),cls=[occupied?'df-under':'',target?'df-target':'',showFork&&i>2&&i<=end?'df-possible':'',i>=3&&i<=8&&s.pos>=3&&k!==s.side?'df-bypassed':''].join(' ');
   return '<button class="df-tile '+cls+'" aria-label="'+(target?(k?'Choose lower ':'Choose upper '):'')+encounters[type][0]+(occupied?' · Here':'')+'" data-d="'+(target?'pick:'+k:'tile:'+type)+'" style="'+place(point(i,k))+';--tile:'+fills[type]+'"><span>'+glyph(type)+'</span>'+(target?'<b>'+(k?'B':'A')+'</b>':'')+'</button>';
 }).join(''));
 const p=$('token');p.style.cssText=place(point(s.pos,s.side))+';--hop:'+180/s.fast+'ms';
 draw(p,sprite(s.party[0].id,s.phase==='move'?'stride':'idle'));
 p.classList.toggle('df-left',s.pos>=10||s.pos===1);
 requestAnimationFrame(follow);
}
function follow(){
 const area=$('scroll'),path=$('path');if(!area||!path)return;
 const x=s.phase==='fork'?point(s.pos+s.steps,0)[0]-.55:point(s.pos,s.side)[0]+(s.pos>=10?-1.28:1.28);
 const target=path.offsetLeft+x*path.offsetWidth/13-area.clientWidth/2;
 area.scrollTo({left:target,behavior:PF.motion()&&s.fast===1?'smooth':'instant'});
}
function unitCard(u,i,foe){
 const f=s.fight,hit=f.target===i,attack=f.actor===i;
 const hp=pct(u.hp,u.max);
 const pose=!live(u)||hit?'hit':attack?'skill':'idle';
 return '<div class="df-fighter '+(live(u)?(attack?'df-attacking':hit?'df-struck':''):'df-down')+'" style="--dur:'+max(100,355/s.fast)+'ms">'+
 '<span class="df-cast">'+sprite(u.id,pose)+'</span><strong>'+text(u.name)+'</strong>'+bar(hp,'df-hp')+bar(u.energy,'df-energy')+'<small>'+(u.stun?'Stun':u.barrier?'+'+u.barrier+' guard':u.hp+' HP')+'</small>'+
 (hit?'<em>−'+f.hit+'</em>':'')+'</div>';
}
function battle(){
 const f=s.fight,el=$('area');
 el.dataset.key='battle';
 el.innerHTML='<div class="df-arena"><div class="df-round">'+(paused?'Paused':f.gate?'Gate invasion':'Raiding party')+' &nbsp;·&nbsp; Round '+max(1,f.round)+'</div>'+
 '<div class="df-opponents">'+f.enemies.map((u,i)=>unitCard(u,s.party.length+i,true)).join('')+'</div>'+
 '<div class="df-team">'+s.party.map((u,i)=>unitCard(u,i,false)).join('')+'</div></div>';
}
function partyBar(){
 const inFight=s.phase==='battle';
 return '<div class="df-roster">'+s.party.map((u,i)=>{
  const ready=u.energy>=100&&live(u),claim=inFight&&!s.autoUlt&&ready;
  return btn(claim?'queue:'+i:'inspect:'+i,sprite(u.id,live(u)?'idle':'hit')+'<span><strong>'+(claim?(u.queued?'Queued':'Cast!'):text(u.name))+'</strong>'+bar(pct(u.hp,u.max),'df-hp')+bar(u.energy,'df-energy')+'<small>'+u.hp+'/'+u.max+'</small></span>', 'df-member '+(!live(u)?'df-out':claim?'df-claim':''),'aria-label="'+text(u.name)+' '+u.hp+' HP, '+u.energy+' energy'+(claim?' · Queue ultimate':'')+'"');
 }).join('')+'</div>';
}
function prompt(k){
 const pair=(title,opts)=>'<div class="df-offer"><h3>'+title+'</h3><div>'+opts.map(([title,desc,shape],i)=>btn('pick:'+i,(shape?glyph(shape):'')+'<span><b>'+title+'</b><small>'+desc+'</small></span>','df-offer-btn')).join('')+'</div></div>';
 if(k==='fork')return pair(s.steps+' step'+(s.steps===1?'':'s')+' left · Pick a landing',[0,1].map(i=>{
  const type=route(s,s.pos+s.steps,i);
  return [(i?'B':'A')+' · '+encounters[type][0],({gate:'',raid:'Fight for loot',sanctuary:'Revive · +38% HP',mutation:'Choose a perk',help:'Help or heal',cache:'Gold and ore',trap:'Damage next foes',charm:'Earn a free step'})[type],type];
 }));
 if(k==='mutation')return pair('Pick a mutation for this shift',s.picks.map(i=>powers[i]));
 if(k==='help')return pair('A rustle in the camp',[[(s.party[3]?'Swap for ':'Add ')+cast[s.helper][0],cast[s.helper][6]+' · Shift only'],['Rest at camp','Recover 26% HP, even fallen allies.']]);
 if(k==='rescue')return '<div class="df-offer"><h3>Last chance · Revive at 30% HP?</h3><div>'+btn('revive','Free rescue','df-green')+btn('giveup','End shift')+'</div></div>';
 return '';
}
function controls(){
 if(s.phase==='end')return btn('again',s.win?'Next stage':'Retry shift','df-gold')+btn('againPrep','Prepare')+btn('history','Report');
 if(s.phase==='battle')return btn('pause',paused?'Resume':'Pause',paused?'df-green':'')+btn('ults','Ults · '+(s.autoUlt?'Auto':'Tap'),s.autoUlt?'df-green':'')+btn('skip','Skip fight')+btn('speed',s.fast+'×','df-speed');
 if(['fork','mutation','help','rescue'].includes(s.phase))return prompt(s.phase);
 return btn('crew','Crew')+btn('roll',dice(s.die||5)+'<span>'+(rolling?'Rolling':s.phase==='move'?s.steps+' left':s.auto?'Rolling':'Roll')+'</span>','df-gold df-roll '+(rolling?'df-spinning':''),(s.phase!=='ready'||rolling?'disabled':'')+' aria-label="Roll die"')+
  (s.charm?btn('step','+1','df-green df-step',s.phase!=='ready'||rolling?'disabled':''):'')+
  btn('auto','Auto'+(s.auto?' ✓':''),s.auto?'df-green':'','aria-label="Auto Roll" aria-pressed="'+s.auto+'"')+btn('speed',s.fast+'×','df-speed');
}
function endCard(){
 $('area').dataset.key='end';
 $('area').innerHTML='<div class="df-finish">'+sprite(s.party[0].id,s.win?'victory':'hit')+'<h2>'+(s.win?'Stage '+s.stage+' cleared!':'Shift ended')+'</h2><p>'+s.battles+' wins · '+s.rolls+' rolls · '+(s.win?'5':s.lap-1)+'/5 gates</p><b>Banked · '+s.total+' Gold · '+s.rock+' ore</b><p>+'+s.battles+' mastery for each regular</p><small>Shift mutations and helpers expire.</small></div>';
}
function render(){
 const fighting=!!s.fight;
 draw($('hud'),'<div class="df-where"><strong>'+regions[s.region]+'</strong><small>Stage '+s.stage+' · Lap '+s.lap+'/5</small></div>'+
  btn('forecast',sprite(preview(s)[0].id)+'<span><strong>'+waves[s.lap-1]+'</strong><small>'+(s.phase==='end'?'Shift report':s.fight?.gate?'At the gate':(END-s.pos)+' to gate')+'</small></span>','df-wave')+
  btn('guide','?','df-question','aria-label="How to defend"'));
 if(fighting)battle();else if(s.phase==='end')endCard();else board();
 draw($('message'),'<button data-d="'+(fighting||s.last?'history':'guide')+'">'+text(s.msg)+' <b>›</b></button>');
 draw($('crew'),partyBar());
 draw($('actions'),controls());
 $('mode').classList.toggle('df-fighting',fighting);
 $('mode').classList.toggle('df-ember',!!s.region);
 $('mode').classList.toggle('df-deciding',['fork','mutation','help','rescue'].includes(s.phase));
 showPanel();
}

const card=(heading,html)=>'<section><h3>'+heading+'</h3>'+html+'</section>';
const note=t=>'<p>'+t+'</p>';
const group=html=>'<div class="df-group">'+html+'</div>';
const stat=(name,value)=>'<div class="df-stat"><span>'+name+'</span><b>'+value+'</b></div>';
const tinyCrew=u=>'<span class="df-mini">'+sprite(u.id)+'<span><b>'+text(u.name)+'</b><small>'+u.element+' · '+u.max+' HP · '+u.atk+' ATK</small></span></span>';
const canPrep=()=>!s.rolls&&s.phase==='ready'&&!rolling;
function effects(){return s.mods.length?s.mods.map(i=>note('<b>'+powers[i][0]+'</b> · '+powers[i][1])).join(''):note('Land on a mushroom to choose your first mutation.')}
function prep(){
 const allowed=canPrep(),id=s.selected[slot],xp=level(s,id),path=s.evolved[id]||0;
 return [allowed?'Prepare the shift':'Crew & build',
  allowed?card('Choose a dungeon',group(regions.map((r,i)=>btn('region:'+i,r,i===s.region?'df-green':'')).join(''))+note(s.region?'Harder enemies · +33% Gold.':'Standard enemies · five invasions.')+
     (s.unlocked>1?group(btn('stage:-1','Previous','',s.stage<=1?'disabled':'')+note('Stage '+s.stage)+btn('stage:1','Next','',s.stage>=s.unlocked?'disabled':'')):'')+
     note('Clear bonus · '+(135+15*s.stage+(s.region?Math.floor((135+15*s.stage)/3):0))+' Gold and 3 ore.'))+
   card('Choose a slot',group(s.selected.map((id,i)=>btn('slot:'+i,sprite(id)+(i?'Ally '+i:'Leader'),slot===i?'df-green':'')).join(''))+
     note('Your leader grants +12% attack while standing. Pick another crew member to swap.')+
     '<div class="df-options">'+choices.map((key)=>btn('select:'+key,tinyCrew(recruit(s,key))+'<small>'+cast[key][6]+' · '+cast[key][7]+'</small>',key===id?'df-green':'')).join('')+'</div>')+
   card('Evolution · '+text(cast[id][0]),note('Mastery '+xp+' · '+s.ore+' ore')+
     (xp>=2?group(evolve.map((e,i)=>btn('evolve:'+i,e,i===path?'df-green':'')).join(''))+
      note('Briar adds 5 ATK. Bloom adds 30 HP. First evolution costs 2 ore. You can switch paths for free.'):note('Win two battles with this member to unlock two paths.')))+
   card('Crew gear',group(gears.map((v,i)=>btn('gear:'+i,v,i===s.gear?'df-green':'')).join(''))+note(gearDesc[s.gear]+'. Also applies to temporary helpers.'))+
   card('Training · Rank '+perRank(s.cycles),note('Every 10 in all three tracks boosts every monster. Rank up after '+(perRank(s.cycles)*(perRank(s.cycles)+1)/2-s.cycles)+' more cycles.')+
   ['Attack','Defense','HP'].map((v,i)=>'<div class="df-train"><b>'+v+' '+s.train[i]+'/10<br><small>+'+boost(s,i)*(i===2?3:1)+' total</small></b>'+btn('train:'+i,s.train[i]===10?'Full':coin+cost(s),s.train[i]===10?'':'df-gold',s.train[i]===10?'disabled':'')+'</div>').join(''))+
   btn('close','Back to the board','df-gold'):
   card('Current shift',stat('Crew gear',gears[s.gear])+stat('Banked Gold',s.total)+stat('Ore collected',s.rock)+stat('Free rescue',s.rescue?'Ready':'Spent')+stat('Spring trap',s.trap?'−'+s.trap+' each':'Unarmed')+
   s.party.map((u,i)=>btn('inspect:'+i,tinyCrew(u),'df-wide')).join(''))+
   card('Mutations',effects())+note('You can change your crew, gear, training and evolution paths before your first roll.')+btn('retire','End this shift…')];
}
function panelView(){
 if(panel==='crew')return prep();
 if(panel==='inspect'){
  const u=s.party[+info],spec=cast[u.id];
  return [u.name,'<div class="df-portrait">'+sprite(u.id)+'</div>'+card(spec[6],note(spec[7])+stat('Energy',u.energy+'/100')+stat('HP',u.hp+'/'+u.max)+stat('Attack',u.atk)+stat('Defense',u.def)+stat('Speed',u.spd)+stat('Element',u.element+' beats '+affinity[u.element])+stat('Role',u.extra?'Shift helper':+info===0?'Commander':'Companion'))+
  (!u.extra?stat('Mastery',level(s,u.id))+stat('Evolution',evolve[s.evolved[u.id]||0]):'')+btn('crew','Crew & build','df-gold')];
 }
 if(panel==='tile'){
   const e=encounters[info];
   return [e[0],'<div class="df-large">'+glyph(info)+'</div>'+note(e[1])+btn('guide','Board guide')+btn('close','Back to the board','df-green')];
 }
 if(panel==='retire')return ['Leave the shift?',note('Your earned Gold, mastery and ore stay banked. The current lap, helpers and mutations will end. Use World to switch modes with the shift still in progress.')+btn('abandon','End shift & prepare')+btn('close','Keep playing','df-green')];
 if(panel==='forecast')return [s.phase==='end'?'Shift report':'Next invasion',
   card(waves[s.lap-1]+' · Lap '+s.lap,preview(s).map(tinyCrew).join('')+note('An invasion stops your roll at the gate. Hold five gates to advance.'))+
   card('Shift progress',stat('Fights won',s.battles)+stat('Banked Gold',s.total)+stat('Ore collected',s.rock)+stat('Free rescue',s.rescue?'Ready':'Spent')+stat('Spring trap',s.trap?'−'+s.trap+' each':'Unarmed'))+
   card('Mutations',effects())+btn('crew','Crew & build')+(s.last?btn('history','Last fight'): '')];
 if(panel==='history'){
   const f=s.fight||s.last;
   if(f)return [s.fight?'Live battle':'Last battle',card(f.gate?'Invasion':'Raiding party',stat('Rounds',f.round)+note('Recent highlight · '+text(f.highlight||f.log.at(-1))))+
     card('Latest moves',f.log.slice().reverse().map(str=>note(text(str))).join(''))+btn('close','Continue','df-green')];
 }
 return ['How to defend',note('Choose your crew before rolling. Roll to move. Swipe the cave to scout, or tap a square to inspect it. Follow the golden arrows back to the gate five times.')+
  card('Crossroads',note('When a roll reaches the fork, choose A or B. Both marked landings use the steps left on the same roll. Auto Roll waits for your choice. Extra gate steps expire.'))+
  card('Battle',note('Monsters act in speed order. Green tracks health and blue tracks energy. At 100 energy, ultimates fire on the next action. To time one yourself, switch Ults to Tap and tap a charged portrait.')+note('Flame beats Leaf. Leaf beats Tide. Tide beats Flame. Strong hits gain 25%. Your commander gives a 12% attack bonus while conscious. A regular survivor revives a fallen leader at 25% HP.'))+
  card('Keeping rewards',note('Gold, ore and regular monster mastery bank as you earn them. After a wipe, rescue the commander once at 30% HP. Training and evolution become available between shifts.'))+
  card('Board guide',Object.entries(encounters).map(([k,v])=>'<div class="df-guide">'+glyph(k)+note('<b>'+v[0]+'</b> · '+v[1])+'</div>').join(''))+
  btn('close','Back to the shift','df-green')];
}
function showPanel(){
 const el=$('cover');el.hidden=!panel;
 if(!panel){el.innerHTML='';return}
 const old=$('paper')?.scrollTop||0;
 const [title,body]=panelView();
 el.innerHTML='<div id="df-paper" role="dialog" aria-label="'+text(title)+'"><div class="df-panel-head"><h2>'+text(title)+'</h2>'+btn('close','×','','aria-label="Close panel"')+'</div><div class="df-panel-body">'+body+'</div></div>';
 $('paper').scrollTop=old;
}
function soundAndSave(oldGold,oldBattles,phase){
 const delta=s.total-oldGold;
 if(delta>0)PF.earn(delta);
 if(s.battles>oldBattles)for(const id of s.selected)PF.mastery(id,1);
 commit();
 if(s.phase==='end')PF.sound(s.win?'win':'loss');
 else if(s.battles>oldBattles)PF.sound('win');
 else if(delta)PF.sound('coin');
 else if(phase==='battle')PF.sound('hit');
 else if(s.phase==='move'||s.phase==='fork')PF.sound('tap');
 else if(s.msg.startsWith('Sanctuary'))PF.sound('heal');
}
function transition(fn){
 const {total,battles,phase}=s;fn();soundAndSave(total,battles,phase);
}
function launch(fixed=0){
 if(s.phase!=='ready'||rolling)return;
 if(!s.rolls)refreshParty();
 if(fixed)s.charm=false;
 roll(s,fixed);rolling=PF.motion()&&s.phase==='move';commit();PF.sound('roll');
}
function suspended(){return document.hidden||document.querySelector('dialog[open]')||PF.paused?.()}
function schedule(){
 clearTimeout(timer);
 if(panel||s.phase==='end')return;
 let delay=rolling?480:s.phase==='move'?194:s.phase==='battle'&&!paused?660:s.auto&&s.phase==='ready'?1050:0;
 if(!delay)return;
 timer=setTimeout(()=>{
  if(suspended()){schedule();return}
  if(rolling)rolling=false;
  else if(s.phase==='battle')transition(()=>attack(s));
  else if(s.phase==='move')transition(()=>move(s));
  else launch();
  render();schedule();
 },max(50,delay/s.fast));
}
function setTrial(key){
 clearTimeout(timer);
 s=trial(key);paused=false;rolling=false;panel=key==='training'?'crew':'';
 if(key==='training'&&PF.gold()<cost(s))PF.earn(cost(s)-PF.gold());
 commit();render();schedule();
}
function onAction(action){
 const [key,raw]=action.split(':'),i=Number(raw);
 if(!['roll','step','skip'].includes(key))PF.sound('tap');
 switch(key){
 case 'roll':launch();break;
 case 'auto':s.auto=!s.auto;if(s.auto&&s.phase==='ready')launch();break;
 case 'step':if(s.charm)launch(1);break;
 case 'pick':choose(s,i);break;
 case 'revive':case 'giveup':transition(()=>rescue(s,key==='revive'));paused=false;break;
 case 'speed':s.fast=s.fast===4?1:s.fast*2;break;
 case 'pause':paused=!paused;break;
 case 'ults':s.autoUlt=!s.autoUlt;break;
 case 'queue':s.party[i].queued=!s.party[i].queued;break;
 case 'skip':
  paused=false;
  transition(()=>{for(let n=0;n<500&&s.phase==='battle';n++)attack(s)});
  break;
 case 'again':case 'againPrep':case 'abandon':
  reset(s,s.stage+(s.win?1:0));if(key!=='again')panel='crew';break;
 case 'close':panel='';break;
 case 'slot':slot=i;break;
 case 'region':if(canPrep())s.region=i;break;
 case 'stage':if(canPrep())s.stage=max(1,min(s.unlocked,s.stage+i));break;
 case 'select':if(canPrep()){
    const at=s.selected.indexOf(raw);
    if(at>=0)s.selected[at]=s.selected[slot];s.selected[slot]=raw;refreshParty();
  }break;
 case 'train':if(canPrep()&&s.train[i]<10){
   if(!PF.spend(cost(s))){PF.toast('Bank more Gold on the board.');break}
   const before=s.cycles;train(s,i);refreshParty();
   if(s.cycles>before)PF.toast('Cycle complete! All three stats gained a boost.');
  }break;
 case 'gear':if(canPrep()){s.gear=i;refreshParty()}break;
 case 'evolve':if(canPrep()){
   const id=s.selected[slot];s.paid=s.paid||{};
   if(i&&!s.paid[id]&&!s.evolved[id]){
    if(s.ore<2){PF.toast('Collect 2 ore to evolve.');break}
    s.ore-=2;s.paid[id]=true;
   }
   s.evolved[id]=i;refreshParty();
  }break;
 default:
   if(['crew','inspect','forecast','guide','tile','retire','history'].includes(key)){
     if($('paper')&&panel!==key)$('paper').scrollTop=0;
     panel=key;info=raw;
   }
 }
 commit();render();schedule();
}
root.innerHTML='<div id="df-mode"><div id="df-hud"></div><div id="df-area"></div><div id="df-message"></div><div id="df-crew"></div><div id="df-actions"></div></div><div id="df-cover" hidden></div>';
root.addEventListener('click',e=>{
 const target=e.target.closest('[data-d]');
 if(target)onAction(target.dataset.d);
 else if(e.target===$('cover'))onAction('close');
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel)onAction('close')});
window.addEventListener('resize',follow);
PF.lab({'Fork · 38% HP':()=>setTrial('fork'),'Fork · Full HP':()=>setTrial('healthy'),'Lap 3 mutation':()=>setTrial('mutation'),'Final invasion':()=>setTrial('boss'),'Free rescue':()=>setTrial('rescue'),'Rank & evolution':()=>setTrial('training'),'Fresh start':()=>setTrial('fresh')});
commit();render();schedule();
})();
