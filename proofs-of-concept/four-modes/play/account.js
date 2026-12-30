/* Single atomic save for the three adventure modes. Enterprise remains on its own ledger. */
(function(){
'use strict';
const copy=v=>v==null?v:JSON.parse(JSON.stringify(v));
const modes=['hero','guild','defense'];
const army=id=>/^(h\d|rh\d|nell)/.test(id)?'heroes':'monsters';
const costs=[60,150,300,500,800];
function fresh(){return {gold:100,gear:{heroes:0,monsters:0},xp:{},modes:{},status:{},visited:{},history:[]}}
const valid=x=>Number.isSafeInteger(x)&&x>=0;
function check(a){
 return !!a&&valid(a.gold)&&a.gear&&['heroes','monsters'].every(k=>valid(a.gear[k])&&a.gear[k]<=5)&&a.xp&&Object.values(a.xp).every(valid)&&!!a.modes&&!!a.status&&!!a.visited&&Array.isArray(a.history);
}
function account(data,mode,now=Date.now){
 const book=data||{v:1,rev:0,play:fresh(),checkpoint:null,notes:'',settings:{sound:true,motion:true}};
 if(book.v!==1||!check(book.play)||book.checkpoint&&!check(book.checkpoint)||!valid(book.rev)||!book.settings)throw Error('Unrecognized save');
 const active=()=>book.play;
 const log=text=>{let h=active().history;h.push({time:now(),mode,text});if(h.length>60)h.shift()};
 function store(state,status){
   if(!modes.includes(mode))return;
   const a=active();a.modes[mode]=copy(state);
   const s=String(status||'Resume').slice(0,100);
   if(s!==a.status[mode])log(s);
   a.status[mode]=s;a.visited[mode]=now();
 }
 const gold=()=>active().gold;
 function earn(n){if(!valid(n))return false;active().gold=Math.min(gold()+n,Number.MAX_SAFE_INTEGER);return true}
 function spend(n){if(!valid(n)||n>gold())return false;active().gold-=n;return true}
 function equip(group){
   const a=active();
   if(!['heroes','monsters'].includes(group)||!spend(costs[a.gear[group]]))return false;
   a.gear[group]++;log(group+' insignia · +'+a.gear[group]);return true;
 }
 function mastery(id,xp=0){
   if(!/^[a-z]{1,5}\d{0,2}$/i.test(id))return 0;
   const a=active(),n=a.xp[id]||0;
   if(valid(xp)&&xp)a.xp[id]=Math.min(Number.MAX_SAFE_INTEGER,n+xp);
   return a.xp[id]||0
 }
 const bonus=id=>active().gear[army(id)]+Math.min(5,Math.floor(mastery(id)/8));
 function begin(){if(!book.checkpoint){book.checkpoint=copy(active());book.taken=now()}}
 function restore(){if(!book.checkpoint)return false;book.play=book.checkpoint;book.checkpoint=null;delete book.taken;return true}
 return {book,active,store,gold,earn,spend,mastery,equip,bonus,begin,restore,log,costs,load:()=>copy(active().modes[mode]||null)};
}
if(typeof module!=='undefined'&&module.exports)module.exports=account;
else window.GameAccount=account;
})();
