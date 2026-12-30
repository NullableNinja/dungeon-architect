(()=>{
'use strict';
const screen=document.querySelector('#screen');
const places=[
 ['defense','Dungeon Defense','Roll for your crew','g04'],
 ['guild','Adventurer’s Guild','Dispatch a party','h01'],
 ['enterprise','Dungeon Enterprise','Start a business','sl10'],
 ['hero','Hero Expeditions','Travel for 30 days','h03']
];
const chips=places.map(([key,title,desc,who])=>
 '<a href="'+key+'.html" class="mp-place mp-'+key+'" aria-label="'+title+'"><span class="mp-plaque"><img alt="" src="'+PF.sprite(who)+'"><strong>'+title+'</strong><small id="mp-'+key+'">'+desc+'</small></span></a>').join('');
const leaves=Array.from({length:25},(_,i)=>'<i style="left:'+((i*27.9+3)%98)+'%;top:'+((i*36.71+21)%89+10)+'%;animation-delay:-'+(i*.68)+'s"></i>').join('');
screen.innerHTML='<main id="mp-world" aria-label="Choose a destination">'+
 '<picture><source media="(max-aspect-ratio: 1/1)" srcset="assets/atlas-p.webp"><img fetchpriority="high" alt="A waterfall winds between a fortress, a guild hall, a workshop and a forest road" src="assets/atlas.webp"></picture>'+
 '<div id="mp-lights">'+leaves+'</div>'+chips+
 '<button id="mp-book" aria-label="Read the field journal"><svg viewBox="0 0 32 27" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 4Q9 1 16 5Q23 1 30 4V23Q22 21 16 25Q9 21 2 23ZM16 5V25M6 9Q9 8 13 10M6 14Q9 13 13 15M19 10Q23 8 26 9M19 15Q23 13 26 14"/></svg>Field journal</button></main>';
for(const [key,title,desc,who] of places){
 const a=screen.querySelector('.mp-'+key);
 if(PF.status(key))a.querySelector('small').textContent=PF.status(key);
 const change=p=>{if(PF.motion())a.querySelector('img').src=PF.sprite(who,p)};
 a.addEventListener('pointerenter',()=>change('victory'));
 a.addEventListener('pointerleave',()=>change('idle'));
 a.addEventListener('click',()=>PF.sound('tap'))
}
function market(){
 const rec=PF.company();
 if(!rec||!E.valid(rec.company))return;
 const c=rec.company;
 E.tick(c,Math.max(0,Math.min(86400,(Date.now()-rec.saved)/1000)));
 const flow=E.rate(c);
 document.querySelector('#mp-enterprise').textContent=(rec.labActive?'Test · ':'')+E.fmt(c.cash)+(flow?' · +'+E.fmt(flow)+'/s':' Revenue');
}
market();setInterval(market,3500);
const entries=[
 ['g01','The third knock','Monster account','Two knocks is steam. Three is my apprentice.','The kettle was cold when the third dent appeared. I stopped the lift and knocked back. A voice came through the pipe.','“Oh, good. Have you got the small wrench?”'],
 ['h03','The same three dents','Hero account','I knocked three times. The boiler knocked back.','They sent me down to silence a monster in the shaft. I found a kid with a loose valve and a spanner twice his size.','I lent him mine. The rescue invoice still lists a dragon.']
];
function journal(i=0){
 const [id,title,label,quote,story,extra]=entries[i];
 const art=i?'road':'board';
 PF.open('journal','<section class="mp-entry"><div style="background-image:url(assets/'+art+'.webp)"><img alt="" src="'+PF.sprite(id,'skill')+'"></div><article><small>'+label+' · '+(i+1)+' / 2</small><h3>'+title+'</h3><b>“'+quote+'”</b><p>'+story+'</p><p>'+extra+'</p></article></section><div class="pf-grid"><button class="pf-button pf-muted" id="mp-other">'+(i?'Monster account':'Hero account')+'</button><a class="pf-button pf-positive" href="'+(i?'hero':'defense')+'.html">'+(i?'Travel the road':'Defend the gate')+'</a></div>','Field journal');
 document.querySelector('#mp-other').onclick=()=>{PF.sound('tap');journal(1-i)};
}
document.querySelector('#mp-book').onclick=()=>{PF.sound('tap');journal()};
})();
