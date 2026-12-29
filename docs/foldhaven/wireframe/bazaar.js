;(()=>{
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const svg=(markup,box='0 0 80 80')=>'<svg viewBox="'+box+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+markup+'</svg>'
const path=(d,c,extra='')=>'<path d="'+d+'" fill="'+c+'" '+extra+'/>'
const shape=(d,c)=>path(d,c,'stroke="#402337" stroke-width="2.4" stroke-linejoin="round"')
const gems=[
shape('M18 8L54 4 51 40 69 49 72 64 57 70 15 70 11 59 17 42Z','#a3492f')+shape('M14 7L58 4 56 21 15 25Z','#e6af6b')+path('M18 28L48 25 48 34 18 37ZM17 41L48 37 47 44 16 49Z','#572f35')+shape('M29 26H42V38H29Z','#ffca54')+shape('M47 48L57 43 69 49 72 60 48 61Z','#82bbc4')+shape('M11 60H72V68L60 73H31L29 69 28 73H12Z','#573042')+path('M20 10L27 10 25 20 19 20Z','#ffdf8d'),
shape('M11 55L27 40 43 50 40 68 19 75Z','#583795')+shape('M12 31L29 8 48 6 71 34 69 56 51 70 23 62Z','#397b99')+path('M29 8L38 35 23 62 12 31Z','#7ad1cb')+path('M30 8L48 6 59 20 38 35Z','#bbfbde')+path('M38 35L60 20 52 69Z','#549ac1')+path('M16 25L27 15 23 33ZM53 35L57 42 64 46 57 48 53 57 51 49 44 46 51 43Z','#fffadc'),
shape('M10 46L18 23 39 15 60 18 69 38 66 56 47 72 25 68ZM25 45L31 55 46 57 55 46 53 32 36 29 26 35Z','#e49c37')+shape('M19 19L33 4H51L61 17 47 36 27 32Z','#f3c55b')+shape('M27 18L35 9H47L54 18 43 30 32 27Z','#c33b51')+path('M27 18L35 10 38 21ZM15 45L22 32 21 56Z','#fff3bb'),
shape('M32 11L55 7 74 25 67 58 49 69 15 65 5 42 15 25Z','#e6ad4e')+shape('M16 32L32 29 43 18 65 24 54 60 22 56Z','#3a8168')+path('M14 33L33 30 43 19 34 45 23 55Z','#72be77')+path('M37 35Q47 20 56 32Q59 44 39 47L27 54Z','#c1e999')+path('M37 43L49 34 40 45 33 47Z','#3e8460')]
const picture=i=>svg(gems[i])
const trees=seq(7,i=>'<g transform="translate('+(i*74-13)+' '+(134+(i%2)*18)+') scale('+(0.8+i%3*.14)+')">'+path('M-4 17V-92H4V17Z','#442838')+path('M0-138L-25-84-16-85-40-48-29-53-53-10 0-19 50-10 28-53 39-48 15-86 25-84Z',i%2?'#316064':'#254255')+path('M0-138L19-87 9-91 30-59 15-68 39-22 0-41Z','#397578')+'</g>')
const village=path('M0 0H420V228H0Z','#83bfbb')+'<circle cx="303" cy="57" r="48" fill="#ffe19c"/>'+path('M0 109L92 5 154 83 232 16 286 80 365 0 420 90V196H0Z','#539a99')+path('M61 41L92 5 128 50 95 31 90 39 85 32ZM205 43L232 16 265 56 225 37ZM328 38L365 0 392 46 367 29 358 43 351 29Z','#f8ecd0')+trees
const wood=(y,c='#7d3c35')=>path('M0 '+y+'h420v45H0Z',c)+seq(6,i=>path('M'+(i*83-42)+' '+(y+8)+'l39-3 37 5-46 1ZM'+(i*83-39)+' '+(y+23)+'l48-7 16 4-45 4Z','#52223566'))
const bunting=path('M-5 3Q211 88 425 3','#0000','stroke="#492438" stroke-width="3"')+seq(11,i=>'<g transform="translate('+(i*38+2)+' '+(43-((i-5)**2)*1.48)+')rotate('+(20-i*4)+')">'+shape('M0 1H34L17 37Z',['#b33c35','#ffcf6c','#258179'][i%3])+path('M7 6H27L17 25Z','#ffedbb23')+'</g>')
const striped=wood(12)+seq(10,i=>'<g transform="translate('+(42*i)+' 0)">'+path('M0 0H43V48Q21 76 0 48Z',i%2?'#a6363b':'#f6c66f')+path('M0 36H43V48Q21 76 0 48Z','#54223a44')+path('M0 0H43L0 20Z','#fff7c846')+'</g>')
const fire=path('M0 0H420V220H0Z','#332235')+seq(5,j=>seq(8,i=>path('M'+(i*60-j%2*30)+' '+j*33+'h53l4 4v25h-57Z',['#5e3946','#794443','#4b2e3d'][(i+j)%3])))+path('M29 174V90Q30 20 97 20T168 90V175Z','#241827','stroke="#c47249" stroke-width="13"')+path('M40 176L45 121 59 139Q44 79 85 65L83 99 105 46Q141 75 127 112L146 91 152 171Z','#cf4128')+'<g class="bzflame">'+path('M47 174L55 118 75 140Q64 110 94 82L95 126 125 89 122 141 141 106 143 175Z','#ff8b28')+path('M68 175L76 139 90 155 107 113 117 152 131 137 123 175Z','#fff6a8')+'</g>'+seq(16,i=>'<circle class="bzember" style="animation-delay:-'+(i*.29)+'s" cx="'+(42+(i*43)%110)+'" cy="'+(61+(i*27)%95)+'" r="2" fill="#ffd369"/>')+path('M170 6H401V18H170Z','#24192d')+seq(3,i=>'<g transform="translate('+(271+i*49)+' 3) rotate('+(i*11-4)+')">'+shape('M-4 8H5V80H-4Z','#a85d33')+shape('M-18 55H16V79H-16Z','#8294a0')+path('M-16 56H14V62H-16Z','#cde3d7')+'</g>')
const anvil=shape('M0 139L134 135 130 154 105 172 116 189 131 195V205H45V193L61 186 67 168 18 158Z','#3f3346')+shape('M1 139L135 135 133 147 12 151Z','#95aabd')+path('M66 164L96 162 79 191H64Z','#625b70')
const scenery=kind=>svg((kind==='forge'?fire:village)+(kind==='market'?striped:kind==='roster'?bunting:'')+wood(170,kind==='roster'?'#987046':'#804232')+wood(200,'#53263a')+path('M0 169H420V174H0Z','#feb663')+(kind==='forge'?anvil:'')+seq(55,i=>'<path d="M'+((i*37)%420)+' '+((i*63)%223)+'l3 1" stroke="#ffe8b92b" stroke-width="2"/>'),'0 0 420 220')
const css=`<style>
.bz{--ink:#402433;--red:#963627;--sea:#1e5655;min-height:100%;color:var(--ink);background:radial-gradient(#a2723925 .7px,transparent 1px) 0 0/5px 5px,linear-gradient(95deg,#ebc584,#fff0c9 14%,#f6dda8 88%,#d29b64);font:bold 16px Georgia,serif;padding-bottom:24px;line-height:1.2}
.bz button{font:inherit;cursor:pointer;color:inherit;background:none;border:0;min-height:46px;padding:5px;touch-action:manipulation}.bz button:focus-visible{outline:3px solid #258cac}.bz button:active{translate:0 2px}.bz button:disabled{opacity:.57;cursor:default}.bz svg{display:block;width:100%}.bz small{font:800 11px/1.35 system-ui;letter-spacing:.7px;display:block;text-transform:uppercase}.bz .bzstage{position:relative;isolation:isolate;overflow:hidden;border-bottom:4px solid #372133}.bzstage>img{position:absolute;height:68%;width:39%;object-fit:contain;object-position:bottom;bottom:12%;left:6%;filter:drop-shadow(3px 5px 1px #2b132950)}.bzstage.bzforge>img{left:auto;right:3%;height:81%}
.bzpaper{position:absolute;right:4%;top:32%;width:52%;background:#ffedbd;padding:11px 10px;rotate:2deg;outline:1px dashed #a55834;outline-offset:-5px;box-shadow:0 4px 0 #884f38,1px 8px 9px #38202f77;line-height:1.16}.bzpaper strong{font-size:clamp(19px,5.8vw,26px);display:block;margin-bottom:4px}.bzpaper small{color:#87321f}.bzforge .bzpaper{left:4%;top:9%;rotate:-2deg;width:54%}.bzpaper b{color:#853227}.bzpaper .bzicon{position:absolute;width:41%;right:-7%;bottom:-49%;rotate:8deg;filter:drop-shadow(1px 3px 1px #39183566)}
.bz .bznav{display:flex;padding:0 7px;justify-content:space-around;color:#ffe6a6;background:#402338;border-bottom:3px solid #bd7040}.bznav button{flex:1;font-size:15px}.bz .bznav .bzactive{background:#ffcd68;color:#412636;clip-path:polygon(0 0,100% 0,95% 100%,51% 91%,5% 100%)}.bz .bzbody{padding:0 13px}.bz .bzline{display:flex;align-items:center;justify-content:space-between;gap:7px;margin:10px 0}.bz .bzline>*{min-width:0}.bz .bzline>button{flex:1}.bz .bzcta,.bz .bzsoft,.bz .bzblue{background:var(--red);border-radius:8px;color:#fff2ce;padding:9px 7px;outline:1px dashed #ffcf8c99;outline-offset:-4px;box-shadow:0 3px #512639}.bz .bzblue{background:var(--sea)}.bz .bzsoft{background:#ffedbc;color:#512637;outline-color:#955432;box-shadow:0 3px #ab6843}.bz .bzwide{width:100%}.bz .bzgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-bottom:14px}.bz .bzportrait{position:relative;min-width:0;box-shadow:0 4px #965030;border-radius:7px;background:linear-gradient(#cae3d7,#80afa4);outline:1px dashed #346559;outline-offset:-4px;padding:8px 3px 7px}.bzportrait img{width:100%;height:clamp(72px,22vw,111px);object-fit:contain;display:block;filter:drop-shadow(1px 3px #3e293834)}.bz .bzportrait.bzmonster{background:linear-gradient(#ffdfa0,#d6985f)}.bz .bzportrait.bzsel{box-shadow:0 0 0 3px #432437,0 6px #c47842}.bzportrait span{position:absolute;right:0;top:0;background:#412136;color:#ffdf83;border-radius:5px;padding:3px 6px;font-size:13px}.bz .bztitle{font-size:21px;letter-spacing:-.4px;margin:12px 0 8px}.bz .bztray{display:flex;align-items:center;padding:8px;gap:9px;background:#fff1c9;box-shadow:0 3px #bd895c;border-radius:7px;margin:8px 0;outline:1px dashed #b98356;outline-offset:-4px}.bz .bztray>button{flex:none;font-size:15px}.bz .bztray .bzpick{text-align:left;flex:1;min-width:0;display:flex;align-items:center;gap:6px;padding:1px}.bz .bztray .bzicon{display:block;width:49px;flex:none}.bztray small{font-size:10px;color:#704432;letter-spacing:.2px}.bz .bztray.bzfocus{box-shadow:0 0 0 2px #804228,0 4px #b76f3b;background:#ffe19a}.bz .bztray img{width:56px;height:60px;object-fit:contain}.bz .bzsub{font:600 14px/1.38 system-ui;margin:9px 0}.bz .bzminor{font-size:14px}.bz .bzcoin{color:#812d23}.bz button.bzitemname{flex:1;text-align:left}.bz .bzlock{min-width:44px}.bz .bzlock svg{width:24px}.bz .bzstrip{display:flex;overflow:auto;gap:6px;scroll-snap-type:x proximity;padding:6px 4px}.bz .bzstrip button{width:74px;flex:none;scroll-snap-align:center;font-size:14px}.bz .bzstrip img{display:block;height:58px;width:100%;object-fit:contain}.bz .bzstrip .bzsel{background:#fbc454;outline:2px solid #8a362a;border-radius:5px}
@keyframes bzfire{to{transform:scaleY(.78)}}@keyframes bzrise{to{transform:translate(6px,-43px);opacity:0}}@keyframes bzhop{50%{transform:translateY(-8px) rotate(-4deg)}}.bzanim .bzflame{transform-origin:100px 173px;animation:bzfire .35s infinite alternate}.bzanim .bzember{animation:bzrise 1.6s infinite}.bzanim .bzstage>img{animation:bzhop .4s ease-out}
@media(max-width:365px){.bz .bzbody{padding:0 9px}.bz .bzpaper{font-size:13px}.bz .bzpaper small{font-size:9px}.bz .bztray{gap:4px}.bz .bztray .bzicon{width:36px}.bz .bzline button{font-size:14px}.bz .bztray>button{font-size:14px}.bz .bznav button{font-size:14px}}
</style>`
const heroes='Nell Bea Jun Reed Rue Flint Kit Iris'.split(' '),monsters='Mox Rattle Soot Silk Pip Brutus Cinder Grusk Hex Wick Crumb'.split(' '),names=[...heroes,...monsters],jobs='Knight|White mage|Ranger|Bard|Ninja|Warrior|Thief|Black mage|Goblin|Skeleton|Bat|Spider|Slime|Ogre|Dragon|Orc|Necromancer|Imp|Mimic'.split('|')
const goods=['Rivet boots','Iron ore','Sun ring','Moss charm'],prices=[120,30,160,90],bonus=[4,0,5,2]
let next=1,bag=[],profile=false,facet=0,selling=false,prompt='',focus=1,kind='roster',levels={},swap=-1
function add(t){let x={id:next++,type:t,owner:'',grade:1,level:1,locked:false};bag.push(x);return x}
;[0,0,2,3].forEach(add)
const active=()=>bag.find(x=>x.id===focus)||bag[0],team=n=>heroes.includes(n)?game.party:game.crew,side=n=>heroes.includes(n)?'Hero':'Monster'
const who=()=>game.selected,stats=x=>x.type===2?'attack':'defense',value=x=>bonus[x.type]+3*(x.grade-1)+x.level-1,delta=x=>'+'+value(x)+(x.type===2?' ATK':' DEF'),free=x=>!x.owner&&!x.locked,price=x=>Math.floor(prices[x.type]/3),duplicate=x=>bag.find(y=>y!==x&&y.type===x.type&&y.grade===x.grade&&free(y))
const icon=i=>'<span class="bzicon">'+picture(i)+'</span>',image=n=>'<img alt="" src="'+sprite(n)+'">',button=(key,title,value=0,cl='',off=false)=>'<button class="'+cl+'" onclick="bzAction(\''+key+'\','+value+')" '+(off?'disabled':'')+'>'+title+'</button>',line=(...v)=>'<div class="bzline">'+v.join('')+'</div>',title=t=>'<h2 class="bztitle">'+t+'</h2>',sub=t=>'<p class="bzsub">'+t+'</p>',nav=(key,label)=>'<button class="'+(kind===key?'bzactive':'')+'" onclick="go(\''+key+'\')">'+label+'</button>'
function stage(){
 let n=who(),x=active(),copy=kind==='roster'?'<small>'+jobs[names.indexOf(n)]+' · Lv '+(levels[n]||1)+'</small><strong>'+n+'</strong>ATK +'+(game.attack[n]||0)+' · DEF +'+(game.defense[n]||0):kind==='market'?'<small>Hollowbell Exchange</small><strong>Kit’s Cart</strong>“No refunds on curses.”': '<small>Brutus · Smithy</small><strong>'+(x?goods[x.type]:'New orders')+'</strong>'+(x?delta(x)+' · Lv '+x.level:'Choose a recipe')+icon(x?x.type:0)
 return '<div class="bzstage bz'+kind+'">'+scenery(kind)+image(kind==='roster'?n:kind==='market'?'Kit':'Brutus')+'<div class="bzpaper">'+copy+'</div></div>'
}
function portraits(){
 let set=[names,heroes,monsters][facet]
 return line(...['All','Heroes','Monsters'].map((name,i)=>button('filter',name,i,facet===i?'bzblue':'bzsoft')))+sub('Tap a puppet to train or equip. Stars mark your active teams.')+'<div class="bzgrid">'+set.map(n=>button('select',image(n)+n+(team(n).includes(n)?'<span aria-label="Active" style="width:24px;padding:3px">'+svg(path('M40 1L50 27 79 29 57 47 64 76 40 60 15 76 22 47 1 29 30 27Z','#ffce68'))+'</span>':''),names.indexOf(n),'bzportrait '+(heroes.includes(n)?'':'bzmonster ')+(n===who()?'bzsel':''))).join('')+'</div>'
}
function loadout(){
 let n=who(),group=team(n),i=group.indexOf(n),style=game.styles[n]||'Balanced',cost=(levels[n]||1)*40
 return line(button('gallery','‹ Gallery',0,'bzsoft'),button(i<0?'swap':'lead',i===0?'Leader':i<0?'Join team':'Make lead',0,'bzblue',i===0))+(swap>=0?title('Replace which member?')+line(...group.map((m,j)=>button('replace',m,j,'bzsoft'))):'')+title(side(n)==='Hero'?'Guild party':'Defense crew')+sub(group.join(' · '))+line(...['Balanced','Aggressive','Survival'].map((s,j)=>button('style',s,j,s===style?'bzblue':'bzsoft bzminor')))+button('train','Train +1 ATK & DEF · '+cost+' gold',0,'bzcta bzwide',game.gold<cost)+title('Equipment')+sub('Tap an item to open the forge. Equip changes show the net gain.')+inventory('equip')+line(nav('market','Buy gear ›'),nav('forge','Blacksmith ›'))
}
const digits=x=>'Lv '+x.level+' · Grade '+x.grade
function inventory(action){
 return bag.map(x=>{
 let i=x.id,ours=x.owner===who(),old=bag.find(y=>y.owner===who()&&y.type===x.type),net=value(x)-(old?value(old):0)
 if(action==='sell'&&!free(x))return ''
 let info=goods[x.type]+' #'+x.id+'<small>'+delta(x)+' · '+digits(x)+'</small><small>'+(x.owner||'Bag')+(x.locked?' · Locked':'')+'</small>'
 let lock=button('lock',svg(path('M18 33H62V69H18Z','#78412d')+path(x.locked?'M26 36V24Q26 3 40 3T54 24V36':'M26 36V24Q26 3 40 3T54 24','#0000','stroke="#78412d" stroke-width="8"')+path('M36 42H44V60H36Z','#ffe09e'))+'<small>'+(x.locked?'Unlock':'Lock')+'</small>',i,'bzlock')
 return '<div class="bztray '+(action==='focus'&&active()===x?'bzfocus':'')+'">'+button('focus',icon(x.type)+'<span>'+info+'</span>',i,'bzpick')+(action==='focus'?lock:action==='sell'?button('sell','Sell · '+price(x),i,'bzcta'):button('equip',ours?'Remove':x.owner?'Move':('Equip '+(net>=0?'+':'')+net),i,'bzblue'))+'</div>'
 }).join('')||sub(action==='sell'?'No unlocked spares. Unlock gear at the forge.':'Your bag is empty.')
}
function market(){
 return line(button('catalog','Buy',0,!selling?'bzblue':'bzsoft'),button('catalog','Sell',1,selling?'bzblue':'bzsoft'))+(selling?sub('Only unlocked, unequipped spares can be sold.')+inventory('sell'):goods.map((name,i)=>'<div class="bztray">'+icon(i)+'<div style="flex:1">'+name+'<small>'+(i===1?'2 ore · Own '+game.ore:delta({type:i,grade:1,level:1})+' · Own '+bag.filter(x=>x.type===i).length)+'</small></div>'+button('buy','Buy · '+prices[i],i,'bzblue',game.gold<prices[i])+'</div>').join(''))+line(button('fit','Equip '+who(),0,'bzcta'),nav('forge','Blacksmith ›'))
}
function forge(){
 let x=active()
 return line('<strong>'+game.ore+' ore</strong>',button('craft','Make boots · 3 ore + 40 gold',0,'bzblue',game.ore<3||game.gold<40))+(x?line(button('level','+1 · 50 gold',0,'bzcta',game.gold<50),button('merge','Merge · +3',0,'bzblue',!duplicate(x)||game.ore<1))+sub(duplicate(x)?'Merge consumes 1 ore and an unlocked spare.':'Merge needs an unlocked spare of the same grade.'):'')+title('Workbench')+sub('Select a piece to improve. Lock it to protect it from sale and merging.')+inventory('focus')+button('fit','Equip '+who(),0,'bzcta bzwide')
}
function render(reset=false){
 let y=scene.scrollTop
 scene.innerHTML=css+'<section class="bz '+(reduced()?'':'bzanim')+'">'+stage()+'<div class="bznav">'+nav('roster','Roster')+nav('market','Market')+nav('forge','Forge')+'</div><div class="bzbody">'+(prompt?'<div class="bztray"><div>'+prompt+'</div></div>':kind==='roster'?(profile?loadout():portraits()):kind==='market'?market():forge())+'</div></section>'
 scene.scrollTop=reset?0:y
}
function confirmAction(k,n,t){prompt=t+line(button(k,'Confirm',n,'bzcta'),button('cancel','Cancel',0,'bzsoft'));render(true)}
const change=(n,key,v)=>{if(n)game[key][n]=(game[key][n]||0)+v}
window.bzAction=(k,n)=>{
 let x=bag.find(z=>z.id===n),a=active(),p=who(),group=team(p),top=false
 prompt=''
 switch(k){
 case 'filter':facet=n;break
 case 'select':game.selected=names[n];profile=true;swap=-1;top=true;break
 case 'gallery':profile=false;swap=-1;top=true;break
 case 'lead':group.splice(group.indexOf(p),1);group.unshift(p);toast(p+' takes the lead');break
 case 'swap':swap=1;break
 case 'replace':group[n]=p;swap=-1;toast(p+' joined the team');break
 case 'style':game.styles[p]=['Balanced','Aggressive','Survival'][n];toast('Tactics saved for '+p);break
 case 'train':if(money(-40*(levels[p]||1))){levels[p]=(levels[p]||1)+1;change(p,'attack',1);change(p,'defense',1);toast(p+' · Level '+levels[p])}break
 case 'catalog':selling=!!n;break
 case 'buy':if(money(-prices[n])){if(n===1)game.ore+=2;else focus=add(n).id;toast(goods[n]+' purchased')}break
 case 'sell':if(x&&free(x))return confirmAction('sold',n,'Sell '+goods[x.type]+' · '+digits(x)+' for '+price(x)+' gold?');break
 case 'sold':if(x&&free(x)){money(price(x));bag.splice(bag.indexOf(x),1);toast('Sold for '+price(x)+' gold')}break
 case 'craft':if(game.ore>=3&&money(-40)){game.ore-=3;focus=add(0).id;toast('New boots forged')}break
 case 'level':if(a&&money(-50)){a.level++;change(a.owner,stats(a),1);toast(goods[a.type]+' · '+delta(a))}break
 case 'merge':{let y=duplicate(a);if(y&&game.ore)return confirmAction('fuse',y.id,'Consume '+goods[y.type]+' #'+y.id+' · '+digits(y)+' and 1 ore? Keep #'+a.id+' at level '+a.level+' with '+(value(a)+3)+' '+stats(a)+'.');break}
 case 'fuse':if(x&&game.ore&&x===duplicate(a)){game.ore--;a.grade++;change(a.owner,stats(a),3);bag.splice(bag.indexOf(x),1);toast('Grade '+a.grade+' · '+delta(a))}break
 case 'lock':x.locked=!x.locked;toast(x.locked?'Protected from sale and merging':'Item unlocked');break
 case 'focus':focus=n;if(kind!=='forge')return go('forge');top=true;break
 case 'fit':game.inspect=true;return go('roster')
 case 'equip':if(x.owner&&x.owner!==p)return confirmAction('move',n,'Move '+goods[x.type]+' from '+x.owner+' to '+p+'?')
 case 'move':{
  const owner=x.owner
  for(const z of bag)if(z===x||z.owner===p&&z.type===x.type){change(z.owner,stats(z),-value(z));z.owner=''}
  if(owner!==p){x.owner=p;change(p,stats(x),value(x))}
  toast(p+' · ATK +'+(game.attack[p]||0)+' · DEF +'+(game.defense[p]||0));break
 }
 }
 render(top)
}
for(const k of ['roster','market','forge'])scenes[k]=()=>{kind=k;prompt='';swap=-1;profile=!!game.inspect;game.inspect=false;selling=false;if(!names.includes(who()))game.selected='Nell';render(true)}
})();
