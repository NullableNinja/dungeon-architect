// Guild playtest · deterministic event clock, shared by the viewer and away settlement.
(() => {
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x)), heroes={
 h03:['Della','Guardian',158,22,22,7,6,'ward','Wave guard'],
 h01:['Orla','Mage',94,35,8,9,9,'arc','Storm chorus'],
 h08:['Tobin','Medic',110,18,12,10,7,'heal','Second wind'],
 h06:['Hal','Monk',132,30,14,11,8,'smash','Palm storm'],
 h02:['Jessa','Scout',92,27,9,15,25,'dash','Flurry'],
 h05:['Samira','Oracle',104,28,10,13,13,'arc','Star shower'],
 h04:['Wynn','Cleric',108,20,11,12,12,'heal','Second wind']
};
const beasts={sl01:'Slime',bt04:'Night bat',g02:'Cap keeper',dr01:'Ash dragon',sk06:'Skeleton',im01:'Cinder imp',mi06:'Mimic',og08:'Ogre',li04:'Lich',ww01:'Werewolf'};
const routes=[
 {name:'Moss Hollow',zone:'Regional',material:'Thread',art:'road',foes:['sl01','bt04','g02'],boss:'og08',hint:'Gather thread for padded coats. Slimes leave Ink Blots that drain HP each turn.'},
 {name:'Cinder Ridge',zone:'Regional',material:'Ore',art:'ridge',foes:['im01','sk06','mi06'],boss:'dr01',hint:'Mine ore for stronger attacks. Enemies hit harder and imps inflict Scorched.'},
 {name:'Endless Descent',zone:'Endless',material:'Crystal',art:'crypt',foes:['sk06','ww01','mi06','sl01','im01'],boss:'li04',hint:'Push for a depth record. Bosses unlock the next starting floor every 10 floors. Crystals grant extra vitality.'}
];
const actions={
 revive:['Revive','fallen',4,'Return a fallen ally with 42% HP and no charge.'],
 heal:['Mend','ally',1,'Heal 46 HP and clear one damaging condition.'],
 group:['Group heal','all',3,'Restore 22 HP to all standing allies.'],
 clean:['Cleanse','ally',1,'Clear damage over time and restore 12 HP.'],
 ward:['Guard','ally',2,'Absorb 40 incoming damage for one ally.'],
 arc:['Arc','any',2,'Hit every living enemy for 90% power.'],
 smash:['Palm strike','foe',2,'Strike one enemy for 175% power.'],
 dash:['Ambush','foe',1,'Strike at 135% power, doubled against a foe below 35%.'],
 attack:['Attack','foe',0,'Strike one opponent and gain charge.']
};
const conditions={down:'Ally down',low:'Ally under 30%',hurt:'Ally under 65%',wounded:'Ally under 85%',pair:'Two under 60%',dot:'Burn or Ink Blot',weak:'Foe under 35%',boss:'Boss present',crowd:'Multiple foes',self:'Self under 50%',always:'Always'};
const targets={fallen:'Fallen ally',lowest:'Lowest HP',self:'Self',afflicted:'Afflicted ally',all:'All allies',any:'All foes',soft:'Weakest foe',hard:'Strongest foe',boss:'Boss',first:'First foe'};
const allowed={fallen:['fallen'],ally:['lowest','self','afflicted'],all:['all'],any:['any'],foe:['soft','hard','boss','first']};
const choices=id=>({heal:['revive','heal','group','clean','attack']}[heroes[id][7]]||[heroes[id][7],'attack']);
const rule=(c,a,t=allowed[actions[a][1]][0])=>({c,a,t,on:true});
const presets=['Balanced','Aggressive','Survival','Boss hunter'];
function plan(id,style=0){
 const skill=heroes[id][7], safety=style===2, rush=style===1, boss=style===3;
 let rows=skill==='heal'?[rule('down','revive'),rule('low','heal'),rule('pair','group'),rule('dot','clean','afflicted'),rule(safety?'wounded':'hurt','heal')]:
 skill==='ward'?[rule(safety?'always':'hurt','ward'),rule('boss','ward','self')]:
 [rule(boss?'boss':'always',skill,skill==='arc'?'any':boss?'boss':'soft')];
 if(rush&&['heal','ward'].includes(skill))rows=rows.slice(0,1);
 if(boss)rows.push(rule('boss','attack','boss'));
 rows.push(rule('always','attack',rush?'hard':'soft'));
 return rows;
}
const fresh=()=>({v:1,party:['h03','h01','h08','h06'],profiles:Object.fromEntries(Object.keys(heroes).map(id=>[id,{gear:0,style:0,rules:plan(id)}])),
 route:0,speed:1,repeat:1,retreat:false,manual:false,bag:[0,0,0],forge:[0,0,0],
 best:[0,0,0],start:1,active:null,log:[],frames:[],dispatches:0});
const living=a=>a.filter(u=>u.hp>0),pct=u=>u.hp/u.max,low=a=>a.slice().sort((x,y)=>pct(x)-pct(y))[0];
function select(u,party,foes,manual=false){
 const allies=living(party),enemies=living(foes),fallen=party.find(v=>!v.hp),wound=low(allies),mark=allies.find(v=>v.dot>0),boss=enemies.find(v=>v.boss);
 if(!u.hp||!enemies.length)return null;
 const when={down:!!fallen,low:pct(wound)<.30,hurt:pct(wound)<.65,wounded:pct(wound)<.85,pair:allies.filter(v=>pct(v)<.60).length>=2,dot:!!mark,weak:pct(low(enemies))<.35,boss:!!boss,crowd:enemies.length>=2,self:pct(u)<.5,always:true};
 const who={lowest:wound,fallen,self:u,afflicted:mark,soft:low(enemies),hard:enemies.slice().sort((a,b)=>b.atk-a.atk)[0],boss,first:enemies[0],all:wound,any:enemies[0]};
 const skipped=[];
 if(u.mp>=100&&(!manual||u.queued))return {a:'ult',target:u.skill==='heal'||u.skill==='ward'?wound:enemies[0],why:'Full charge'};
 for(const [i,r] of u.rules.entries()){
   if(!r.on||!when[r.c]||!choices(u.id).includes(r.a))continue;
   const [title,kind]=actions[r.a],target=who[r.t];
   if(u.cd[r.a]){skipped.push(title+' ready in '+u.cd[r.a]);continue}
   if(!target||!allowed[kind].includes(r.t)||(['heal','group'].includes(r.a)&&target.hp===target.max)||(r.a==='clean'&&!target.dot)||(r.a==='ward'&&target.shield>0)){skipped.push(title+' has no target');continue}
   return {a:r.a,target,why:[...skipped,'Rule '+(i+1)+' · '+conditions[r.c]].join(' · ')}
 }
 return {a:'attack',target:enemies[0],why:[...skipped,'Fallback attack'].join(' · ')};
}
const gear=['Ranger boots','Steel vest','Ember charm'];
function recruit(s,id,bonus=0){
 const [name,role,hp,atk,def,spd,luck,skill,ult]=heroes[id],p=s.profiles[id];
 const max=hp+s.forge[0]*8+s.forge[2]*5+(p.gear===1?30:0);
 return {id,name,role,skill,ult,max,hp:max,atk:atk+bonus+s.forge[1]*2+(p.gear===2?5:0),def:def+(p.gear===1?7:0),spd:spd+(p.gear===0?3:0),luck,
 mp:0,shield:0,cd:{},dot:0,queued:false,gear:p.gear,rules:clone(p.rules)};
}
function foes(route,floor) {
 const r=routes[route],boss=floor%10===0;
 const pack=boss?[r.boss,r.foes[floor%r.foes.length]]:Array.from({length:floor%3===0?3:2},(_,i)=>r.foes[(floor-1+i)%r.foes.length]);
 const level=(route===1?1.23:1)*(1+.061*(floor-1));
 return pack.map((id,i)=>{
   const chief=boss&&!i,max=Math.ceil((chief?172:45+i*5)*level);
   return {name:beasts[id],id,hp:max,max,boss:chief,atk:Math.ceil((chief?27:17)*level),spd:chief?16:11+i*2,def:chief?13:7,luck:6,mp:0,shield:0,dot:0};
 });
}
function wave(a){
 a.turn=[];a.round=0;a.foes=foes(a.route,a.floor);
 a.event={by:'',txt:(a.floor%10?'Floor ':'Boss floor ')+a.floor+' · '+a.foes.map(x=>x.name).join(' & '),changes:[],why:'New encounter'};
}
function depart(s,bank,start=s.route===2?s.start:1,now=Date.now()){
 const party=s.party.map(id=>recruit(s,id,bank.bonus(id)));
 const a=s.active={route:s.route,party,floor:start,first:start,left:s.route===2?1:s.repeat,
 seed:1234+s.route*90+start,retreat:s.retreat,ms:0,last:now,paused:false,
 clears:0,highest:0,loot:0,gold:0,bounty:0,passes:0,tip:'',note:'',pending:'',tick:0};
 wave(a);s.frames=[];s.dispatches++;frame(s);
}
const snapshot=u=>({id:u.id,hp:u.hp,max:u.max,mp:u.mp,shield:u.shield,dot:u.dot,boss:!!u.boss,queued:!!u.queued});
function frame(s){
 const a=s.active;
 s.frames.push({party:a.party.map(snapshot),foes:a.foes.map(snapshot),event:a.event,floor:a.floor,route:a.route,round:a.round});
 if(s.frames.length>72)s.frames.shift();
}
function finish(s,reason){
 const a=s.active;
 s.log.unshift({reason,route:a.route,start:a.first,highest:a.highest,floor:a.floor,clears:a.clears,gold:a.gold,bounty:a.bounty,loot:a.loot,tip:a.tip,note:a.note,team:a.party.map(u=>u.id),passes:a.passes});
 s.log=s.log.slice(0,5);
 s.active=null;
}
function sample(s,id,cool=true){
 const party=[id,...Object.keys(heroes).filter(x=>x!==id).slice(0,3)].map(k=>recruit(s,k)),u=party[0];
 party[1].hp=0;party[2].hp=Math.round(party[2].max*.22);party[2].dot=2;
 if(cool)u.cd.revive=1;
 return select(u,party,foes(2,10));
}
function roll(a){a.seed=(Math.imul(a.seed,1664525)+1013904223)>>>0;return a.seed/4294967296}
function combat(a,manual){
 const all=[...a.party,...a.foes];
 if(!a.turn.length){
  a.round++;
  a.turn=living(all).sort((x,y)=>y.spd-x.spd||y.luck-x.luck).map(u=>u.id)
 }
 const who=a.turn.shift(),u=all.find(v=>v.id===who);
 if(!u.hp)return combat(a,manual);
 const ally=a.party.includes(u),foes=living(ally?a.foes:a.party);
 const ev=a.event={by:u.id,txt:'',changes:[],why:'',effect:'hit'};
 function hit(v,p=1,flat=false){
  const crit=!flat&&roll(a)<u.luck/120;
  const dmg=flat?p:Math.max(1,Math.round(u.atk*p*36/(36+v.def)*(crit?1.5:1)));
  const soak=Math.min(v.shield,dmg);v.shield-=soak;
  const hp=Math.min(v.hp,dmg-soak);v.hp-=hp;
  ev.changes.push([v.id,-hp,soak?'guard':crit?'crit':'']);
  if(!v.hp){v.mp=0;v.queued=false;v.dot=0;if(!a.note&&heroes[v.id])a.note=v.name+' fell to '+u.name+' on floor '+a.floor+'. Try a Steel vest or earlier healing.'}
 }
 function heal(v,n){
  const hp=Math.min(v.max-v.hp,n);
  v.hp+=hp;v.dot=0;ev.changes.push([v.id,hp,'']);ev.effect='heal'
 }
 if(u.dot>0){
   u.dot--;hit(u,7,true);
   if(!u.hp){ev.txt=u.name+' fell to '+u.status;ev.why='Damage over time';return}
 }
 if(!ally){
   const guarded=foes.find(x=>x.shield>0);
   const target=guarded||foes[Math.floor(roll(a)*foes.length)];
   const sweep=u.boss&&a.round%3===1;
   if(sweep)foes.forEach(t=>hit(t,.72));else hit(target);
   if(target.hp&&['sl01','li04','im01','dr01'].includes(u.id)){
     target.dot=2;target.status=['im01','dr01'].includes(u.id)?'Scorched':'Ink Blot';
   }
   ev.txt=sweep?u.name+' struck the whole party':u.name+' hit '+target.name+(target.dot?' · '+target.status:'');
   ev.why=sweep?'Every third round':guarded?'Guard drew the hit':'Enemy turn';
   return
 }
 const {a:key,target:v,why}=select(u,a.party,a.foes,manual);
 ev.why=why;ev.txt=u.name+' · '+(key==='ult'?u.ult:actions[key][0]);
 for(const k in u.cd)if(u.cd[k])u.cd[k]--;
 const ward=(t,n)=>{t.shield=n;ev.changes.push([t.id,n,'ward']);ev.effect='heal'};
 if(key==='ult'){
   u.queued=false;u.mp=0;ev.effect='win';
   if(u.skill==='heal')living(a.party).forEach(t=>heal(t,38));
   else if(u.skill==='ward')living(a.party).forEach(t=>ward(t,27));
   else foes.forEach(t=>hit(t,1.85))
 } else {
   u.cd[key]=actions[key][2];u.mp=Math.min(100,u.mp+25);
   if(key!=='arc'&&key!=='group')ev.txt+=' → '+v.name;
   if(key==='revive'){heal(v,Math.ceil(v.max*.42));v.mp=0}
   else if(key==='heal'||key==='clean')heal(v,key==='heal'?46:12);
   else if(key==='group')living(a.party).forEach(t=>heal(t,22));
   else if(key==='ward')ward(v,40);
   else if(key==='arc')foes.forEach(t=>hit(t,.9));
   else hit(v,key==='smash'?1.75:key==='dash'?(pct(v)<.35?2.7:1.35):1)
 }
 if(key==='revive'||!a.tip||why.includes('ready in'))a.tip=ev.txt+' · '+why;
}

function step(s,bank,away=false){
 const a=s.active;
 if(!a)return;
 a.tick++;
 if(a.pending){
   if(a.pending==='finish')return finish(s,'Route cleared');
   if(a.pending==='repeat'){
     a.party=a.party.map(u=>recruit(s,u.id,bank.bonus(u.id)));
     a.floor=1;a.left--;
   }else a.floor++;
   a.pending='';wave(a);frame(s);return
 }
 combat(a,s.manual&&!away);
 frame(s);
 if(!living(a.party).length)return finish(s,'Party wiped');
 if(a.retreat&&living(a.party).length<4)return finish(s,'Retreated after knockout');
 if(!living(a.foes).length){
   const r=a.route,boss=a.floor%10===0,first=boss&&s.best[r]<a.floor;
   const gold=(r===1?18:12)+(boss?52:0)+(first?65:0),loot=boss?5:1;
   bank.earn(gold);a.gold+=gold;
   a.party.forEach(u=>bank.mastery(u.id,1));
   s.bag[r]+=loot;a.loot+=loot;a.clears++;
   a.highest=Math.max(a.highest,a.floor);
   s.best[r]=Math.max(s.best[r],a.floor);
   if(first){a.bounty+=65;if(r===2)s.start=a.floor+1}
   if(boss)a.passes++;
   a.pending=boss&&r!==2?(a.left>1?'repeat':'finish'):'floor';
   a.event={by:'',txt:'Floor '+a.floor+' clear · +'+gold+' gold · +'+loot+' '+routes[r].material,changes:[],effect:'coin',why:first?'First clear bonus included':'1 mastery per recruit'};
   frame(s)
 }
}
const beat=720;
function settle(s,bank,now=Date.now(),away=false){
 const a=s.active;
 if(!a||now<=a.last)return 0;
 const elapsed=Math.min(86400000,now-a.last);
 a.last=now;
 if(a.paused)return 0;
 a.ms+=elapsed*(away?1:s.speed);
 const turns=Math.floor(a.ms/beat);a.ms%=beat;
 let count=0;
 while(s.active&&count<turns){step(s,bank,away);count++}
 return count
}
const model={fresh,depart,settle,step,finish,select,recruit,sample,plan,foes,frame,beat};
if(typeof module!=='undefined'&&module.exports){module.exports=model;return}

const bank=window.PF,root=document.getElementById('screen');
const initial=bank.load();
let s=initial?.v===1?initial:fresh();
let pane='',pick=s.party[0],cool=true,replay=-1,replayTime=0,pausedReplay=false;
function commit(){
 const a=s.active;
 bank.save(s,a?(a.paused?'Paused · ':'')+routes[a.route].name+' · F'+a.floor:s.log.length?s.log[0].reason+' · F'+s.log[0].floor:'Four recruits ready')
}
function check(away=false){
 if(!s.active)return;
 const count=settle(s,bank,Date.now(),away);
 if(!count)return;
 commit();
 if(!s.active){
   if(!pane||['inspect','recall'].includes(pane))pane='report';
   if(!away)bank.sound(s.log[0].reason==='Route cleared'?'win':'loss');
   else bank.toast('Guild returned · +'+s.log[0].gold+' Gold');
   render();return
 }
 if(!away&&!pane)bank.sound(s.active.event.effect||'tap');
 if(away&&!pane)bank.toast('Your party reached floor '+s.active.floor+'.');
 if(!pane)drawArena()
}
const safe=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg={
 team:'M7 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8zM1 21v-2a6 6 0 0 1 12 0v2M16 4a4 4 0 0 1 0 8m1 2q6 0 6 7',
 routes:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
 orders:'M12 22C2 17 3 10 3 5l9-3 9 3c0 5 1 12-9 17zM8 11l3 3 5-6',
 report:'M5 21V3h10l4 4v14zM9 9h3m-3 4h6m-6 4h6',
 play:'M6 4v16l13-8z',pause:'M6 4h4v16H6zm8 0h4v16h-4z', close:'M5 5l14 14M19 5L5 19',
 back:'M14 4l-8 8 8 8',next:'M9 4l8 8-8 8', fast:'M2 5l9 7-9 7zM12 5l9 7-9 7z', down:'M5 8l7 7 7-7',up:'M5 16l7-7 7 7',
 gear:'M4 4l4 1 10 10-3 3L5 8zM12 19l7-7m-2 5 4 4', info:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 16v-5m0-4v1'};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+svg[name]+'"/></svg>';
const button=(id,txt,cls='',alt='')=>'<button type="button" data-g="'+id+'" class="gu-btn '+cls+'"'+(alt?' aria-label="'+alt+'"':'')+'>'+txt+'</button>';
const options=(list,key)=>Object.entries(list).map(([v,t])=>'<option value="'+v+'"'+(String(v)===String(key)?' selected':'')+'>'+t+'</option>').join('');
const sel=(field,items,value,title)=>'<select aria-label="'+title+'" data-gfield="'+field+'">'+options(items,value)+'</select>';
const img=(id,pose='idle',cls='')=>'<img class="'+cls+'" draggable="false" src="'+bank.sprite(id,pose)+'" alt="">';
const bar=(value,cls='')=>'<span class="gu-meter '+cls+'"><i style="width:'+Math.min(100,Math.max(0,value))+'%"></i></span>';
const hint=txt=>'<p class="gu-hint">'+txt+'</p>';
const card=(body,cl='')=>'<div class="gu-card '+cl+'">'+body+'</div>';
const row=body=>'<div class="gu-row">'+body+'</div>';
const kicker=txt=>'<div class="gu-kicker">'+txt+'</div>';
const member=id=>heroes[id][0];
const badge=label=>'<span class="gu-chip">'+label+'</span>';
const prices=i=>5+5*s.forge[i];
const speedBtn=()=>button('speed',icon('fast')+s.speed+'×','gu-flat','Battle speed '+s.speed+' times');
const tabbar=()=>'<div class="gu-nav">'+Object.entries({team:'Party',orders:'Tactics',routes:'Routes',forge:'Forge',report:'Reports'}).map(([id,title])=>button(id,icon(id==='forge'?'gear':id)+title,'gu-tab'+(pane===id?' is-active':''))).join('')+'</div>';
const art=url=>'style="background-image:url(assets/'+url+'.webp)"';
function lobby(){
 const rt=routes[s.route];
 const leader=s.route===2?'Floor '+s.start+' onward':(s.repeat>1?s.repeat+' runs · ':'')+'10 floors';
 return '<div class="gu-stage gu-hall" '+art('hall')+'><div class="gu-plaque">Guild hall</div><div class="gu-lineup">'+
 s.party.map((id,i)=>'<button data-g="visit:'+id+'" style="--stagger:-'+(i*.43)+'s">'+img(id)+'<span>'+member(id)+'</span></button>').join('')+
 '</div></div><div class="gu-dock"><div class="gu-roster">'+s.party.map(id=>{
   let u=recruit(s,id,bank.bonus(id));
   return button('visit:'+id,'<strong>'+heroes[id][1]+'</strong><span>'+u.max+' HP</span>'+bar(100),'gu-portrait')
 }).join('')+'</div>'+
 '<div class="gu-brief"><button class="gu-job" data-g="routes" aria-label="Choose route, '+rt.name+'">'+img(rt.boss)+'<span>'+kicker(rt.zone+' · '+leader)+'<strong>'+rt.name+'</strong><span>'+rt.material+' + Gold · Change route</span></span>'+icon('next')+'</button>'+
 '<div class="gu-cta">'+button('depart',icon('play')+'Dispatch party','gu-main')+speedBtn()+'</div></div></div>';
}
function fighter(u,j,frame,ally){
 const ev=frame.event;
 const change=ev.changes.filter(c=>c[0]===u.id).at(-1);
 const ko=!u.hp,active=ev.by===u.id,pose=ko?'hit':frame.event.effect==='coin'?'victory':change?.[1]<0?'hit':active?'skill':'idle';
 const value=change?.[1],msg=change?(change[2]==='guard'&&!value?'Block':(value>0?'+':'')+value+(change[2]==='crit'?'!':'')):'';
 const ready=ally&&s.manual&&u.mp===100;
 const tag=ally?member(u.id):beasts[u.id];
 return '<button class="gu-unit '+(ally?'gu-ally':'gu-enemy')+' gu-pos'+j+(ko?' gu-down':'')+(active?' gu-action':'')+(u.boss?' gu-boss':'')+(ready?' gu-ready':'')+'" '+(replay>=0?'disabled':'data-g="unit:'+u.id+'"')+' aria-label="'+tag+', '+u.hp+' of '+u.max+' HP">'+
 '<span class="gu-puppet">'+img(u.id,pose)+'</span>'+
 '<span class="gu-tag"><b>'+(ko?'KO':u.queued?'Queued':ready?'Cast!':u.hp+(u.shield?' +'+u.shield:'')+(u.dot?' •':''))+'</b>'+bar(100*pct(u),ally?'':'gu-red')+(ally?bar(u.mp,'gu-power'):'')+'</span>'+
 (msg?'<i class="gu-number '+(value>=0?'gu-plus':'')+'">'+msg+'</i>':'')+'</button>'
}
function arena(){
 const play=replay>=0,a=play?s.frames[replay]:s.active;
 const rt=routes[a.route],ev=a.event,paused=play?pausedReplay:a.paused;
 const tag=play?'Replay':a.floor%10===0?'Boss':'Floor';
 const note=paused?'Paused':ev.why;
 const stage='<div class="gu-stage gu-arena" '+art(a.route===2?'crypt':rt.art)+'>'+
 '<div class="gu-ribbon">'+badge(tag+' '+a.floor+(a.route<2?' / 10':''))+'<strong>'+rt.name+'</strong>'+badge('Round '+Math.max(1,a.round))+'</div>'+
 '<div class="gu-field">'+a.party.map((u,i)=>fighter(u,i,a,true)).join('')+a.foes.map((u,i)=>fighter(u,i,a,false)).join('')+'</div></div>';
 const line='<div class="gu-ticker"><b>'+safe(ev.txt)+'</b><span>'+safe(note||'')+'</span></div>';
 const ctrls=play?button('prev',icon('back'),'gu-flat','Previous replay turn')+button('pause',icon(paused?'play':'pause')+(paused?'Play':'Pause'),'gu-main')+button('next',icon('next'),'gu-flat','Next replay turn')+button('exit','Exit') :
 button('pause',icon(paused?'play':'pause')+(paused?'Resume':'Pause'),'gu-main')+speedBtn()+button('ult','Ult · '+(s.manual?'Tap':'Auto'),'gu-flat')+button('recall','Recall','gu-flat');
 return stage+'<div class="gu-dock">'+line+'<div class="gu-ledger">'+(play?
 '<input type="range" aria-label="Replay turn" min="0" max="'+(s.frames.length-1)+'" value="'+replay+'" data-gfield="scrub"><span>'+(replay+1)+' / '+s.frames.length+'</span>':
 '<span>+'+a.gold+' Gold</span><span>+'+a.loot+' '+rt.material+'</span><span>'+a.clears+' cleared</span>')+
 '</div><div class="gu-controls">'+ctrls+'</div></div>';
}
// Keep thumb controls stable while an action plays under them, even at 4×.
function drawArena(){
 const x=root.querySelector('.gu-live');
 if(!x)return;
 const next=document.createElement('template');
 next.innerHTML=arena();
 for(const key of ['.gu-field','.gu-ribbon','.gu-ticker','.gu-ledger','.gu-controls']){
   const old=x.querySelector(key),replacement=next.content.querySelector(key);
   if(old.innerHTML!==replacement.innerHTML)old.replaceWith(replacement)
 }
}

function strip(){
 return '<div class="gu-choices">'+s.party.map(id=>button('choose:'+id,img(id)+member(id),'gu-choice'+(id===pick?' is-active':''))).join('')+'</div>'
}
function partyView(){
 const u=recruit(s,pick,bank.bonus(pick)),profile=s.profiles[pick];
 return strip()+card(row(img(pick,'skill','gu-avatar')+'<div><h3>'+u.name+' · '+u.role+'</h3>'+hint(bank.mastery(pick)+' mastery · +'+bank.bonus(pick)+' shared power')+hint(u.max+' HP · '+u.atk+' ATK · '+u.def+' DEF · '+u.spd+' SPD')+'</div>')+
 '<strong>Field kit</strong>'+sel('gear',gear.map((v,i)=>v+' · '+['+3 speed','+30 HP, +7 defense','+5 attack'][i]),profile.gear,'Field kit')+
 hint(actions[u.skill][0]+' · '+actions[u.skill][3])+
 hint(u.ult+' · '+(u.skill==='heal'?'Heal 38 HP across the party.':u.skill==='ward'?'Shield each ally for 27.':'Strike all foes for 185% power.'))+
 button('orders',icon('orders')+'Edit '+u.name+'’s tactics','gu-main'))+
 '<h3>Replace '+u.name+'</h3>'+hint('Swap with a recruit on the bench. All seven keep their own kit and tactics.')+
 Object.keys(heroes).filter(k=>!s.party.includes(k)).map(id=>button('swap:'+id,img(id)+'<span><b>'+member(id)+' · '+heroes[id][1]+'</b><small>'+actions[heroes[id][7]][0]+' · '+heroes[id][8]+'</small></span>'+icon('next'),'gu-swap')).join('')
}
function ordersView(){
 const p=s.profiles[pick],u=heroes[pick],custom=p.style===-1;
 const trial=sample(s,pick,cool);
 const labels=Object.fromEntries(choices(pick).map(key=>[key,actions[key][0]]));
 return strip()+hint('The first available order wins. Missing targets and skills on cooldown are skipped. Attack is the fallback. A charged ultimate goes first.')+
 row('<b>'+u[0]+' · '+(custom?'Custom':presets[p.style])+'</b>'+button('test','Test tactics','gu-mini'))+
 '<div class="gu-presets">'+presets.map((txt,i)=>button('preset:'+i,txt,'gu-mini'+(p.style===i?' is-active':''))).join('')+'</div>'+
 hint('Picking a preset replaces this recruit’s rules. Edits save immediately.')+
 p.rules.map((r,i)=>{
   const [title,type,cd,desc]=actions[r.a];
   const who=Object.fromEntries(allowed[type].map(key=>[key,targets[key]]));
   return card(
    row('<strong>Order '+(i+1)+'</strong>'+button('toggle:'+i,r.on?'On':'Off','gu-mini'+(r.on?' is-active':''))+(i?button('up:'+i,icon('up'),'gu-mini','Move order '+(i+1)+' up'):'')+(i<p.rules.length-1?button('down:'+i,icon('down'),'gu-mini','Move order '+(i+1)+' down'):'')+
    (p.rules.length<8?button('copy:'+i,'Copy','gu-mini'):'')+button('delete:'+i,icon('close'),'gu-mini','Remove order '+(i+1)))+
    '<div class="gu-rule">'+sel('c:'+i,conditions,r.c,'Condition for order '+(i+1))+sel('a:'+i,labels,r.a,'Action for order '+(i+1))+sel('t:'+i,who,r.t,'Target for order '+(i+1))+'</div>'+
    hint(title+' · '+desc+(cd?' Wait '+cd+(cd===1?' turn.':' turns.'):''))
   )
 }).join('')+(p.rules.length<8?button('append','+ Add order','gu-main'):hint('Up to eight orders per recruit.'))+
 button('test','Test these rules','gu-flat')
}
function trialView(){
 const chosen=sample(s,pick,cool);
 return card('<h3>Floor 10 · Lich</h3>'+hint('One ally is knocked out. A second has 22% HP and Ink Blot. Your test recruit has no ultimate charge.')+
 row(img(pick,'skill','gu-avatar')+'<div><h3>'+member(pick)+' uses '+actions[chosen.a][0]+'</h3>'+hint('Target · '+(['any','all'].includes(actions[chosen.a][1])?targets[actions[chosen.a][1]]:chosen.target.name))+'</div>')+
 hint(chosen.why)+
 (choices(pick).includes('revive')?button('cool',cool?'Revive in 1 turn · Make ready':'Revive ready · Put on cooldown','gu-flat'):hint('Pick a Medic or Cleric to test a revival on cooldown.')))+
 button('orders','Back to tactics','gu-main')
}
function routesView(){
 let starts=Object.fromEntries(Array.from({length:Math.floor(s.best[2]/10)+1},(_,i)=>[1+10*i,'Floor '+(1+10*i)]));
 return routes.map((r,i)=>{
   const selected=i===s.route;
   return card('<button class="gu-image" '+art(r.art)+' data-g="route:'+i+'">'+img(r.boss)+'<span>'+kicker(i===2?'Endless':'10 floors · '+r.material)+'<strong>'+r.name+'</strong><small>'+(selected?'Selected':'Select route')+' · Best '+s.best[i]+'</small></span></button>'+
   hint(r.hint)+(selected?(i===2?row('Start from'+sel('start',starts,s.start,'Endless checkpoint')):row('Repeat on clear'+sel('repeat',{1:'Once',3:'3 runs',10:'10 runs'},s.repeat,'Repeat route'))) : ''),
   selected?'gu-selected':'')
 }).join('')+
 button('retreat',s.retreat?'Retreat after first KO':'Fight until party wipe','gu-flat')+
 hint('Carry health and charge between floors. Recover before each repeat. A wipe ends the dispatch. Away battles run at 1× with automatic ultimates for up to 24 hours.')+button('close','Use '+routes[s.route].name,'gu-main')
}
function forgeView(){
 return hint('Turn route drops into permanent Guild gear. Improvements apply on departure. Tap the Gold pouch for equipment shared across modes.')+
 routes.map((r,i)=>{
   const n=s.forge[i],cost=prices(i),gain=[8,2,5][i],what=i===1?'attack':'HP';
   return card(row(img(r.boss,'idle','gu-avatar')+'<div><h3>'+['Padded coats','Tempered blades','Crystal pendants'][i]+' · '+n+'</h3>'+hint('+'+n*gain+' '+what+' each · '+r.name)+'</div>')+
    row('<b>'+r.material+' ×'+s.bag[i]+'</b>'+badge('Next +'+gain+' '+what))+
    (n<12?button('forgeup:'+i,'Upgrade · '+cost+' '+r.material,s.bag[i]>=cost?'gu-main':'gu-flat'):hint('Maximum level')))
 }).join('')+button('routes','Choose a route','gu-flat')
}
function reports(){
 let active=s.active;
 return (active?card('<h3>Current dispatch</h3>'+hint(routes[active.route].name+' · Floor '+active.floor+' · '+active.clears+' cleared')+hint(active.gold+' Gold · '+active.loot+' '+routes[active.route].material)+hint(active.tip)):'')+
 (!s.log.length?hint('Completed dispatches appear here. Gold, drops and mastery are banked on every floor you clear.'):'')+
 s.log.map((r,i)=>card(kicker(routes[r.route].name+' · Floor '+r.floor)+'<h3>'+safe(r.reason)+'</h3>'+
 '<div class="gu-portraits">'+r.team.map(id=>img(id)).join('')+'</div>'+
 hint('Highest clear '+r.highest+' · '+r.clears+' floors · '+r.passes+' bosses')+
 row(badge('+'+r.gold+' Gold')+badge('+'+r.loot+' '+routes[r.route].material)+badge('+'+r.clears+' XP each'))+
 (r.bounty?hint('Includes '+r.bounty+' first-clear Gold.'):'')+
 hint(safe(r.tip))+(r.note?hint(safe(r.note)):'')+
 (i===0&&!active?button('watch',icon('play')+'Replay · '+s.frames.length+' moments','gu-flat')+button('depart','Dispatch · '+routes[s.route].name,'gu-main'):'')
 )).join('')+hint('Replays show the latest battle sequence. Rewards have already been applied. No duplicate payouts.')
}
const panels={
 team:['Your party',partyView],routes:['Choose route',routesView],forge:['Guild forge',forgeView],
 orders:['Tactics',ordersView],test:['Tactics preview',trialView],report:['Field reports',reports],
 recall:['Recall party',()=>hint('Return immediately with all cleared-floor earnings. The current floor ends unfinished.')+button('return','Recall now','gu-main')+button('close','Continue fighting','gu-flat')],
 inspect:['Combat details',()=>{const a=s.active,u=[...a.party,...a.foes].find(v=>v.id===pick);
 return u?card(row(img(pick,'idle','gu-avatar')+'<div><h3>'+u.name+'</h3>'+hint(u.hp+' / '+u.max+' HP · '+u.atk+' ATK · '+u.def+' DEF')+'</div>')+
   hint('Shield '+u.shield+(u.dot?' · '+u.status+' deals 7 damage for '+u.dot+' more turns.':''))+
   (heroes[pick]?hint(gear[u.gear]+' · '+u.ult+' '+u.mp+'%')+button('orders','Edit future tactics','gu-flat'):'')+
   button('close','Back to battle','gu-main')):button('close','Back to battle')} ]};
function render(keep=false){
 const y=keep?window.scrollY:0;
 if(pane&&['team','orders','test'].includes(pane)&&!s.party.includes(pick))pick=s.party[0];
 const panel=panels[pane];
 const note=s.active&&['team','orders','routes','forge'].includes(pane)?hint('A dispatch is in progress. Changes apply at the next departure.'):'';
 const body=panel?'<div class="gu-panel"><div class="gu-paper"><div class="gu-head"><h2>'+panel[0]+'</h2>'+button('close',icon('close'),'gu-mini','Back to Guild')+'</div>'+
 note+panel[1]()+'</div></div>':s.active||replay>=0?'<div class="gu-live">'+arena()+'</div>':lobby();
 root.innerHTML='<div class="gu">'+body+(replay<0?tabbar():'')+'</div>';
 if(!keep||window.scrollY!==y)window.scrollTo(0,y)
}
function reset(preset){
 s=fresh();pane='';pick=s.party[0];replay=-1;cool=true;
 if(preset==='cleric'){pick='h08';pane='test'}
 if(preset==='boss'){depart(s,bank,10);s.active.paused=true;s.active.party.forEach(u=>u.mp=100);s.manual=true;s.frames=[];frame(s);bank.toast('Tap a glowing recruit, then resume the fight.')}
 if(preset==='depth'){s.route=2;s.start=11;s.best[2]=10;s.speed=2;depart(s,bank)}
 if(preset==='offline'){s.repeat=10;depart(s,bank);settle(s,bank,s.active.last+900000,true);if(!s.active)pane='report';else s.active.last=Date.now()}
 commit();render()
}
function onAction(key){
 const [cmd,value]=key.split(':'),i=Number(value);
 if(s.active)check();
 const p=s.profiles[pick],rules=p?.rules;
 let keep=false;
 bank.sound('tap');
 switch(cmd){
  case 'visit':pick=value;pane='team';break;
  case 'choose':pick=value;break;
  case 'swap':s.party[s.party.indexOf(pick)]=value;pick=value;break;
  case 'close':pane='';break;
  case 'speed':s.speed=s.speed===4?1:s.speed*2;break;
  case 'route':s.route=i;keep=true;break;
  case 'retreat':s.retreat=!s.retreat;keep=true;break;
  case 'depart':if(s.active)return;pane='';depart(s,bank);break;
  case 'return':if(!s.active)return;finish(s,'Recalled');pane='report';break;
  case 'pause':
   if(replay>=0){if(replay===s.frames.length-1)replay=0;pausedReplay=!pausedReplay;replayTime=Date.now()}
   else if(s.active){s.active.paused=!s.active.paused;s.active.last=Date.now()}
   break;
  case 'ult':
   s.manual=!s.manual;
   bank.toast(s.manual?'Tap a glowing recruit at full charge.':'Ultimates fire automatically.');
   break;
  case 'unit':{
    if(!s.active)return;
    const u=s.active.party.find(x=>x.id===value);
    if(u&&u.mp>=100&&s.manual){u.queued=true;bank.toast(u.ult+' queued.')}
    else {pick=value;pane='inspect'}
    break
  }
  case 'forgeup':
   if(s.forge[i]>=12)return;
   if(s.bag[i]<prices(i))return bank.toast('Gather '+(prices(i)-s.bag[i])+' more '+routes[i].material+' in '+routes[i].name+'.');
   s.bag[i]-=prices(i);s.forge[i]++;bank.sound('win');keep=true;break;
  case 'cool':cool=!cool;break;
  case 'preset':p.style=i;p.rules=plan(pick,i);break;
  case 'toggle':rules[i].on=!rules[i].on;p.style=-1;keep=true;break;
  case 'up':case 'down':{const j=i+(cmd==='up'?-1:1);[rules[i],rules[j]]=[rules[j],rules[i]];p.style=-1;keep=true;break}
  case 'append':rules.push(rule('always','attack'));p.style=-1;keep=true;break;
  case 'copy':rules.splice(i+1,0,clone(rules[i]));p.style=-1;keep=true;break;
  case 'delete':rules.splice(i,1);p.style=-1;keep=true;break;
  case 'watch':if(s.active)return;replay=0;pausedReplay=false;replayTime=Date.now();pane='';break;
  case 'prev':case 'next':replay=Math.min(s.frames.length-1,Math.max(0,replay+(cmd==='prev'?-1:1)));pausedReplay=true;break;
  case 'exit':replay=-1;pane='report';break;
  default:if(panels[cmd]&&(cmd!=='recall'||s.active))pane=pane===cmd?'':cmd;
 }
 commit();render(keep)
}
root.addEventListener('click',ev=>{const el=ev.target.closest('[data-g]');if(el)onAction(el.dataset.g)});
root.addEventListener('change',ev=>{
 const el=ev.target;if(!el.dataset.gfield)return;
 const [field,k]=el.dataset.gfield.split(':'),p=s.profiles[pick];
 if(field==='scrub'){pausedReplay=true;replay=+el.value;drawArena();return}
 if(field==='gear')p.gear=+el.value;
 else if(k!=null){const r=p.rules[+k];r[field]=el.value;p.style=-1;
   if(field==='a')r.t=allowed[actions[r.a][1]][0]
 }else s[field]=+el.value;
 commit();render(true)
});
root.addEventListener('pointerdown',ev=>{if(ev.target.dataset.gfield==='scrub')pausedReplay=true});
setInterval(()=>{
 if(document.hidden||bank.paused?.())return;
 if(s.active)check();
 if(replay>=0&&!pausedReplay&&Date.now()-replayTime>=beat/s.speed){
  replayTime=Date.now();
  if(replay<s.frames.length-1)replay++;
  if(replay===s.frames.length-1)pausedReplay=true;
  drawArena()
 }
},70);
function sleep(){if(s.active){check();commit()}}
document.addEventListener('visibilitychange',()=>document.hidden?sleep():check(true));
window.addEventListener('pagehide',sleep);
check(true);commit();render();
bank.lab({'Boss encounter':()=>reset('boss'),'Cleric priority test':()=>reset('cleric'),'Endless floor 11':()=>reset('depth'),'15 min away':()=>reset('offline'),'Fresh start':()=>reset('fresh')});
})();
