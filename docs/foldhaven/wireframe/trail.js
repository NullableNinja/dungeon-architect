(()=>{
'use strict';
const art=(type)=>{
 const fungus=(x,y,s,color='#cf5343')=>`<g transform="translate(${x},${y}) scale(${s})" stroke="#422639" stroke-width="2.8" stroke-linejoin="round">
 <path fill="#f2c485" d="M-29 2Q0-36-13-93L11-95Q8-29 27 0Z"/><path d="M-11-88Q4-47-15-8L-4-6Q14-46 6-90Z" fill="#ca855d" stroke="none"/>
 <path fill="${color}" d="M-73-85Q-62-122-22-139Q0-150 25-140Q59-123 75-86Q9-64-73-85Z"/>
 <path fill="#f7ae65" d="M-73-85Q-4-101 75-86Q55-64-5-68T-73-85Z"/>
 <path stroke="#b86846" fill="none" d="M-49-82L-19-88M-35-77L-16-86M-16-73L-7-86M36-77L11-88M55-82L14-90M17-73L5-86"/>
 <g fill="#ffde9b" stroke="none"><ellipse cx="-25" cy="-118" rx="13" ry="8" transform="rotate(-17 -25 -118)"/><circle cy="-113" cx="26" r="6"/><circle cx="5" cy="-132" r="5"/><circle cx="-50" cy="-105" r="4"/></g></g>`;
 const frond=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-37 1Q-57-8-60-34Q-38-32-28-21Q-39-49-28-67Q-8-53-5-26Q1-54 25-60Q29-37 14-22Q35-40 51-29Q43-9 23 0Z" fill="#27746a" stroke="#173d42" stroke-width="3"/><path d="M-11-3L-26-51M-18-4L-50-27M0-3L18-49M4-3L38-25" stroke="#72a56d" fill="none" stroke-width="3"/></g>`;
 const lights=Array.from({length:18},(_,i)=>`<circle cx="${(i*79)%400}" cy="${70+i*i%189}" r="${1+i%3}" fill="#ffdf7a"/>`).join('');
 const bg=type==='guild'?`<path stroke="#463142" stroke-width="22" fill="none" d="M-6 345V105L92 35 200 106 306 35 406 106V345M200 100V350"/><path fill="#a65b46" stroke="#39283b" stroke-width="4" d="M-10 2H410V54H-10Z"/>`:'';
 const hill=`<path fill="#6a9a85" d="M0 180L29 185 94 100 153 156 202 120 256 182 351 91 400 180V350H0Z"/><path fill="#2a6264" d="M0 213Q49 158 118 201L169 155 264 195 310 154 400 213V360H0Z"/>${bg}`;
 const mid=`<path fill="#204a4b" d="M0 254Q55 187 124 235T246 238Q332 193 400 254V315H0Z"/>${fungus(75,274,1.37,'#a74747')}${fungus(298,279,.9,'#e18b3e')}${fungus(353,284,.61)}${frond(177,285,.78)}${frond(33,285,.65)}${lights}`;
 const land=`<path d="M0 274Q25 259 90 273T199 270T310 275T400 274V400H0Z" fill="#6c934e" stroke="#274740" stroke-width="4"/><path fill="#d29b5f" d="M0 294L70 286 157 303 259 290 330 285 400 294V390H0Z"/><path d="M15 325H79M145 312H181M289 337H364M254 317H265" stroke="#fbd17d" stroke-width="5"/><path fill="#174042" d="M0 359Q75 330 195 362T400 359V400H0Z"/>${frond(20,392,1.24)}${fungus(332,398,.58)}${frond(301,401,.75)}${frond(149,419,.84)}`;
 return '<div class="fhSun"></div>'+[hill,mid,land].map((v,i)=>`<svg class="fhPan" style="--travel:${[15,7,3.6][i]}s" viewBox="0 0 800 400" preserveAspectRatio="none" aria-hidden="true">${v}<g transform="translate(400 0)">${v}</g></svg>`).join('');
};
const css=`<style>
.fhWorld{height:100%;min-height:500px;display:flex;flex-direction:column;isolation:isolate;color:#fff1d1;background:#1a3339;position:relative;font:bold 16px Georgia;text-align:center}
.fhWorld button{color:inherit;background:#344957;border:1.5px solid #b48962;border-radius:11px;padding:7px;box-shadow:0 3px #101e2a;font:inherit;line-height:1.15}
.fhWorld button:active{transform:translateY(2px)}.fhWorld button.fhGold{background:#ffca59;color:#402336;border:2px solid #fff2ae;box-shadow:0 4px #a85338}
.fhField{flex:1;min-height:248px;max-height:590px;position:relative;overflow:hidden;background:linear-gradient(#245062,#80c0b1 36%,#e7bf78 70%)}
.fhWorld.guild .fhField{background:linear-gradient(#281c31,#794356 38%,#e59353 67%)}.fhWorld.guild .fhPan{filter:hue-rotate(310deg) saturate(.72) brightness(.84)}
.fhPan{position:absolute;top:0;left:0;width:200%;max-width:none;height:100%;animation:fhSlide var(--travel) linear infinite;animation-play-state:paused}
.fhSun{position:absolute;left:calc(54% - 52px);top:19%;background:#ffdf97;border-radius:50%;width:104px;aspect-ratio:1;box-shadow:0 0 0 10px #ffdc982f,0 0 0 24px #ffd58c26}
.fhPlayer{position:absolute;object-fit:contain;object-position:center bottom;transform-origin:bottom center;filter:drop-shadow(3px 5px 1px #27203760);animation:fhMarch .46s ease-in-out infinite alternate;animation-delay:var(--delay,0s);animation-play-state:paused}
.fhFoe{right:6%;bottom:17%;height:36%;max-width:29%;animation:fhIdle 1.2s ease-in-out infinite alternate}
.fhWorld.walk .fhPan,.fhWorld.walk .fhPlayer{animation-play-state:running}
.fhWorld.hit .fhPlayer:not(.fhFoe){animation:fhLunge calc(.52s / var(--pace)) ease-in-out}
.fhWorld.hit .fhFoe{animation:fhFlinch calc(.48s / var(--pace)) ease-out both}
.fhSpark{position:absolute;top:35%;right:9%;font:bold 28px Georgia;color:#fff1ac;text-shadow:0 3px #811e32,2px 0 #811e32,-2px 0 #811e32;animation:fhRise calc(.8s / var(--pace)) ease-out both}
.fhTop{position:absolute;top:10px;left:3%;right:3%;padding:9px 12px;background:#192934ed;border:1px solid #d7ae75;border-radius:13px;box-shadow:0 3px #05192380;font-size:15px}
.fhRow{display:flex;align-items:center;justify-content:space-between;gap:7px}.fhBar{height:8px;background:#071e27;border-radius:8px;overflow:hidden;margin:6px 0 0}.fhBar div{height:100%;background:#ef7860;transition:width .4s}
.fhWorld small{font:bold 11px/1.35 system-ui;letter-spacing:.6px;color:#ffda85}.fhDeck{padding:8px 12px max(13px,env(safe-area-inset-bottom));display:grid;gap:9px;background:#243543;border-top:3px solid #e3af64}
.fhDeck button{flex:1}.fhDeck p{margin:0;font-size:15px;line-height:1.25}.fhSlip{position:relative;background:#ffebbe;color:#492637;padding:9px 10px;border-radius:9px;outline:1px dashed #985939;outline-offset:-4px;box-shadow:0 4px #452738;font-size:16px;line-height:1.25}
.fhSlip b{display:block;color:#823b35;margin:0 0 4px;font-size:18px}.fhDeck .fhBig{font-size:19px}.fhDie{display:inline-grid;place-items:center;background:#fff1c1;color:#6a3340;border-radius:6px;width:28px;height:28px;box-shadow:0 3px #af7158;font-size:23px}
.fhWorld.walk .fhDie{animation:fhDice calc(.55s / var(--pace)) ease-out}.fhWorld.noFx *{animation:none!important;transition:none!important}
@keyframes fhSlide{to{transform:translateX(-50%)}}
@keyframes fhMarch{from{transform:rotate(-4deg)}to{transform:translateY(-8%) rotate(4deg)}}
@keyframes fhIdle{to{transform:scaleY(.95) rotate(2deg)}}
@keyframes fhLunge{40%{transform:translate(45%,-13%) rotate(13deg)}}
@keyframes fhFlinch{40%{filter:brightness(2.8);transform:rotate(19deg) translateX(14%)}100%{transform:translateX(120%);opacity:0}}
@keyframes fhRise{from{transform:scale(.5)}40%{transform:scale(1.3)}to{transform:translateY(-42px);opacity:0}}
@keyframes fhDice{from{transform:rotate(-360deg)}}
</style>`;
const btn=(key,label,hot=false)=>`<button type="button" data-trail="${key}" class="${hot?'fhGold':''}">${label}</button>`;
const row=(...a)=>'<div class="fhRow">'+a.join('')+'</div>';
const slip=(a,b)=>'<div class="fhSlip"><b>'+a+'</b>'+b+'</div>';
const bar=v=>'<div class="fhBar"><div style="width:'+v+'%"></div></div>';
const fresh=()=>({phase:'ready',hp:100,gold:0,ore:0,level:0,shield:0,bonus:0,turn:0,roll:0,speed:1});
let trip=fresh(),guild=fresh(),best=0,deep=false,retreat=false,boots=false,details=false;
const enemy=['Pip','Soot','Silk','Grusk','Brutus'];
const team=names=>names.map(name=>({name,style:game.styles[name]||'Balanced',atk:game.attack[name]||0,def:game.defense[name]||0}));
function stats(s){
 const count=x=>s.team.filter(p=>p.style===x).length;
 const attack=s.team.reduce((n,p)=>n+p.atk,0),guard=s.team.reduce((n,p)=>n+p.def,0);
 s.armor=count('Survival')*3+count('Balanced')+Math.floor(guard/2);
 s.power=attack+count('Aggressive')*3;
}
function render(s){
 const g=s===guild,w=scene.querySelector('.fhWorld');
 if(!w||!w.classList.contains(g?'guild':'expedition'))return;
 const running=s.phase==='run',ready=s.phase==='ready',done=s.phase==='done';
 const members=ready?team(g?game.party:['Nell']):s.team;
 if(ready){s.team=members;stats(s)}
 const turn=s.turn+(g?s.base||0:0);
 const route=g&&deep?'Endless Depths':'Fungal Caverns';
 const faces=members.map(({name},i)=>`<img class="fhPlayer" src="${sprite(name)}" alt="${name}" style="left:${g?4+13*i:11}%;bottom:${g?21-(i%2)*6:17}%;height:${g?31:43}%;width:${g?22:32}%;--delay:-${i*.12}s">`).join('');
 const boss=g?((turn+1)%3===0):((turn+1)%10===0);
 const opponent=enemy[boss?4:turn%4];
 const hud=w.querySelector('.fhTop');
 w.style.setProperty('--pace',s.speed);
 w.classList.toggle('walk',running&&!s.hit);
 w.classList.toggle('hit',!!s.hit);
 w.querySelector('.fhCast').innerHTML=faces+(!done?`<img class="fhPlayer fhFoe" src="${sprite(s.hit?s.foe:opponent)}" alt="${s.hit?s.foe:opponent}" style="height:${(s.hit?s.boss:boss)?43:32}%">`:'')+(s.hit?'<div class="fhSpark">✦ +'+s.earned+'</div>':'');
 hud.innerHTML=row('<span>'+route+'</span>','<small>'+(g?'FLOOR '+(turn+(done||s.hit?0:1)):'DAY '+turn+' / 30')+'</small>')+bar(s.hp)+row('<small>'+s.hp+(g?' STAMINA':' HP')+'</small>','<small>'+s.gold+' GOLD · '+s.ore+' ORE</small>');
 const controls=w.querySelector('.fhDeck');
 let out='';
 if(done){
 out=slip(s.reason,s.turn+(g?' floors':' days')+' · '+s.gold+' gold · '+s.ore+' ore<br>'+(!s.hp?'The Guild brought everyone back.':g?'Best endless floor · '+best:'Shield '+s.shield+' · bonus gold per day '+s.bonus))+btn('claim','Bank rewards & return',true);
 }else if(details){
 out=slip(g?'Departure lineup':'Run abilities',members.map(p=>p.name+' · '+p.style+' · ATK +'+p.atk+' / DEF +'+p.def).join('<br>')+'<br>−'+(s.armor+s.shield)+' incoming damage · +'+(s.power+s.bonus)+' gold per win')+row(btn('close','Back',true),...(ready?[btn('roster','Edit roster')]:[]));
 }else if(ready&&g){
 out=slip('Dispatch four adventurers','Survival blocks 3 damage. Balanced blocks 1. Aggressive adds 3 gold.')+row(btn('region','3 floors',!deep),btn('deep','Endless',deep))+row(btn('info','Party & tactics'),btn('policy',retreat?'Retreat ≤30':'Push on'))+btn('start','Dispatch party',true);
 }else if(ready){
 out=slip('Nell’s road to Hollowbell','30 rolls. Travel automatically until Nell needs you.')+row(btn('shield','Oak shield · Block 2',!boots),btn('boots','Trail boots · +2 gold',boots))+row(btn('info','Loadout'),btn('start','Start journey',true));
 }else if(s.phase==='pick'){
 out=slip(s.turn===15?'The toll troll':'A page in the wind',s.turn===15?'“A sandwich would settle the matter.”':'Choose a perk for the remaining journey.')+row(btn('guard','Block 2 more'),btn('profit','+4 gold / day'),...(s.hp<100?[btn('heal','Heal '+Math.min(100-s.hp,30))]:[]));
 }else{
 out=row(...(g?[]:['<span class="fhDie" aria-label="Roll '+s.roll+'">'+(s.roll?String(s.roll):'?')+'</span>']),'<p aria-live="polite">'+(s.log||'Approaching '+opponent+'…')+'</p>')+row(btn('speed',s.speed+'×'),btn('info',g?'Party':'Build'),btn('pause',running?'Pause':'Resume',!running))+(g?btn('recall','Recall & keep loot'):'');
 }
 controls.innerHTML=out;
}
function status(s){
 if(s===guild)game.guildStatus=s.phase==='done'?'Claim loot':s.phase==='ready'?'Ready':(s.phase==='pause'?'Paused ':'Floor ')+(s.turn+s.base+1);
 else game.day=s.turn; if(window.townRefresh)townRefresh();
}
function wait(s){clearTimeout(s.timer);if(s.phase==='run')s.timer=setTimeout(()=>advance(s),(s.hit?850:1500)/s.speed)}
function advance(s){
 if(s.phase!=='run')return;
 const g=s===guild;
 if(s.hit){s.hit=false;render(s);wait(s);return}
 const floor=(s.base||0)+s.turn+1;
 s.boss=floor%(g?3:10)===0;s.foe=enemy[s.boss?4:(floor-1)%4];
 s.roll=1+Math.floor(Math.random()*6);
 const raw=g?16+floor*3+s.roll:1+s.roll+(s.boss?9:0);
 const hurt=Math.max(g?1:0,raw-s.armor-s.shield);
 s.hp=Math.max(0,s.hp-hurt);
 s.earned=(s.hp?((g?15:4)+s.roll+s.bonus+s.power):0);
 if(!g||s.hp)s.turn++;
 if(s.hp){s.gold+=s.earned;if(s.boss)s.ore+=g?3:1;if(g&&deep)best=Math.max(best,floor)}
 s.log=s.foe+' · −'+hurt+(g?' stamina':' HP')+' · +'+s.earned+' gold';
 s.reason=!s.hp?'Guild rescue':g&&!deep&&s.turn===3?'Caverns cleared':g&&retreat&&s.hp<=30?'Safe retreat':!g&&s.turn===30?'Hollowbell reached':'';
 if(s.reason)s.phase='done';
 else if(!g&&s.turn%5===0)s.phase='pick';
 else s.hit=true;
 status(s);render(s);wait(s)
}
function enter(g){
 const s=g?guild:trip;
 details=false;
 scene.innerHTML=css+'<section class="fhWorld '+(g?'guild':'expedition')+(reduced()?' noFx':'')+'"><div class="fhField">'+art(g?'guild':'expedition')+'<div class="fhCast"></div><div class="fhTop"></div></div><div class="fhDeck"></div></section>';
 const w=scene.querySelector('.fhWorld');
 w.addEventListener('click',e=>{
 const key=e.target.closest('[data-trail]')?.dataset.trail;
 if(!key)return;
 if(key==='roster'){game.selected='Nell';game.inspect=!g;go('roster');return}
 if(key==='start'&&s.phase==='ready'){
 s.team=team(g?game.party:['Nell']);stats(s);
 s.base=g&&deep?best:0;
 if(!g){s.shield=boots?0:2;s.bonus=boots?2:0}
 s.phase='run';wait(s);
 }else if(key==='claim'&&s.phase==='done'){
 const receipt=s.gold+' gold · '+s.ore+' ore';
 money(s.gold);game.ore+=s.ore;Object.assign(s,fresh(),{base:0,hit:false,reason:'',log:''});status(s);go('home');toast(receipt);return;
 }else if(key==='info'){details=true;if(s.phase==='run'){clearTimeout(s.timer);s.hit=false;s.phase='pause'}}
 else if(key==='close')details=false;
 else if(key==='pause'){s.hit=false;s.phase=s.phase==='run'?'pause':'run';wait(s)}
 else if(key==='speed'){s.speed=s.speed===4?1:s.speed*2;wait(s)}
 else if(key==='recall'){clearTimeout(s.timer);s.phase='done';s.reason='Party recalled';s.hit=false}
 else if(key==='region'||key==='deep'){deep=key==='deep';s.base=deep?best:0}
 else if(key==='policy')retreat=!retreat;
 else if(key==='boots'||key==='shield')boots=key==='boots';
 else if(s.phase==='pick'){
 if(key==='guard')s.shield+=2;
 if(key==='profit')s.bonus+=4;
 if(key==='heal')s.hp=Math.min(100,s.hp+30);
 s.phase='run';s.log='Back on the trail';wait(s)
 }
 status(s);render(s);
 });
 window.onLeave=()=>{if(!g&&s.phase==='run'){s.phase='pause';s.hit=false;clearTimeout(s.timer)}};
 render(s)
}
window.scenes.expedition=()=>enter(false);
window.scenes.guild=()=>enter(true);
})();
