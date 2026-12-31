// Standalone defense exercise adapted from the Gate study. No Enterprise payout.
(() => {
  'use strict';
  const saveKey = 'foldhaven.enterprise.defense.shift.v1';
  const trophy = 'foldhaven.enterprise.defense.v1';
  const invaders = ['Kit','Jun','Bea','Flint','Nell'];
  const hearts = [44,56,73,90,110];
  const count = 12;
  const dots = ['', '4','08','048','0268','02468','023568'];
  const $ = id => document.getElementById(id);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const terminal = () => ['lost','won'].includes(s.phase);
  const damage = lap => 13 + 4 * lap - s.guard;
  const leaveAlone = () => document.hidden || $('details').open;
  const types = {
    treasure: 'Recover 10 salvage', tonic: 'Restore up to 16 HP',
    mystery: 'Block one counterattack', invasion: 'Fight at the gate'
  };
  let timer, tipTimer, restartArmed = false;

  function fresh() {
    return {lap:0, pos:0, hp:100, atk:22, guard:3, salvage:0, die:1, phase:'ready',
      msg:'Roll to move. Tap any tile to scout.', left:0, enemy:0, counter:false,
      shield:false, auto:false, speed:1, diceSeed:1 + Math.floor(Math.random()*2147483645)};
  }
  function load() {
    try {
      const raw = localStorage.getItem(saveKey);
      if (!raw) return fresh();
      const state = JSON.parse(raw);
      if (!['ready','rolling','moving','battle','next','choice','won','lost'].includes(state.phase)
        || ![1,2,4].includes(state.speed) || [state.shield,state.counter,state.auto].some(n=>typeof n!=='boolean')
        || Object.entries({lap:4,pos:count,hp:100,atk:54,guard:19,salvage:5000,die:6,
          left:6,enemy:110,diceSeed:2147483646}).some(([field,max])=>{
            const val=state[field];
            return !Number.isInteger(val)||val<0||val>max;
          }) || !state.die || !state.atk || !state.diceSeed ||
          state.pos+state.left>count || typeof state.msg!=='string') return fresh();
      return state;
    } catch { $('warning').hidden=false; return fresh(); }
  }
  let s=load();
  function save() {
    try {
      localStorage.setItem(saveKey,JSON.stringify(s));
      if (s.phase==='won' && localStorage.getItem(trophy)!=='won') localStorage.setItem(trophy,'won');
    } catch { $('warning').hidden=false; }
  }
  function spaces(i) {
    return i===count?'invasion':i===0?'treasure':
      (i+2*s.lap+3)%7===0?'tonic':(i+s.lap+4)%6===0?'mystery':'treasure';
  }
  function setDie(n) {
    $('die').innerHTML=Array.from({length:9},(_,i)=>'<i class="'+(dots[n].includes(i)?'dot':'')+'"></i>').join('');
  }
  function showBoard() {
    const track=$('trail');
    if (track.dataset.lap!==String(s.lap)) {
      track.dataset.lap=s.lap;
      track.innerHTML=Array.from({length:count+1},(_,i)=>{
        const kind=spaces(i);
        return '<button class="tile" data-scene="'+i+'" aria-label="Tile '+i+' · '+types[kind]+'" style="left:calc('+i+' * var(--hop))"><img src="cast/'+kind+'.webp" alt=""></button>';
      }).join('');
      const name=invaders[s.lap];
      $('foeArt').src=(name==='Nell'?'../assets/':'cast/')+name.toLowerCase()+'.webp';
      $('foeArt').alt=name;
    }
    $('cave').style.backgroundPosition=(s.pos/count*100)+'% 52%';
    track.style.transform='translateX(calc(-'+s.pos+' * var(--hop)))';
    Array.from(track.children).forEach((b,i)=>{
      b.classList.toggle('current',s.pos===i);
      b.tabIndex=Math.abs(i-s.pos)<=1?0:-1;
    });
    $('lane').innerHTML=Array.from({length:count},(_,i)=>'<i class="'+(i<s.pos?'lit':'')+'"></i>').join('');
  }
  function paint() {
    clearTimeout(tipTimer);
    save();
    $('stage').style.setProperty('--move',Math.max(105,245/s.speed)+'ms');
    showBoard();
    const name=invaders[s.lap];
    const picking=s.phase==='choice', end=terminal(), rolling=s.phase==='rolling';
    $('lap').textContent='Gate '+(s.lap+1)+' of 5';
    $('distance').textContent=s.pos===count?s.salvage+' salvage':(count-s.pos)+' tiles to gate';
    $('hp').textContent=s.hp+' HP';
    $('health').firstElementChild.style.width=s.hp+'%';
    $('stats').textContent=s.atk+' ATK · '+s.guard+' DEF';
    $('ribbon').textContent=end?(s.phase==='won'?'All five gates held':'Crew rescued'):
        picking?'Next up · '+invaders[s.lap+1]+' · '+hearts[s.lap+1]+' HP':
        name+' · '+damage(s.lap)+' per hit'+(s.shield?' · Block ready':'');
    $('notice').textContent=s.msg;
    $('crew').classList.toggle('moving',s.phase==='moving');
    $('foe').hidden=s.phase!=='battle' && s.phase!=='lost';
    $('theirHP').textContent=name+' · '+s.enemy+' HP';
    $('regular').hidden=picking||end;
    $('mutations').hidden=!picking;
    $('done').hidden=!end;
    $('auto').setAttribute('aria-pressed',String(s.auto));
    $('speed').textContent=s.speed+'×';
    $('speed').setAttribute('aria-label','Change speed, currently '+s.speed+' times');
    $('roll').disabled=s.phase!=='ready';
    $('command').textContent=({ready:'Roll',rolling:'Rolling',moving:'Move',battle:'Battle',next:'Held'})[s.phase]||'Roll';
    $('die').classList.toggle('rolling',rolling);
    setDie(s.die);
    $('info').textContent=picking?'Pick a mutation for the rest of this shift':
      s.phase==='won'?($('warning').hidden?'Report filed at the Works':'Shift complete'):
      s.phase==='lost'?'Try a different mutation next shift':
      'Mox · Rattle · Soot   /   '+s.salvage+' salvage';
  }
  function later(delay) {
    clearTimeout(timer);
    if (!leaveAlone()) timer=setTimeout(advance,delay);
  }
  function ready() {
    s.phase='ready';
    paint();
    if (s.auto) later(850/s.speed+150);
  }
  function strike(id,delta) {
    if (!motion.matches) $(id).animate([
      {translate:'0 0'},{translate:delta+'px -9px',filter:'brightness(1.45)'},{translate:'0 0'}
    ],{duration:260});
  }
  function roll() {
    if(s.phase!=='ready')return;
    // Persist the outcome before animating so resuming a shift cannot reroll.
    s.diceSeed=s.diceSeed*16807%2147483647;
    s.die=1+s.diceSeed%6;
    s.phase='rolling'; s.msg='Rolling the die…'; paint(); later(200+300/s.speed);
  }
  function advance() {
    if(leaveAlone())return;
    switch(s.phase) {
      case 'ready': if(s.auto)roll(); return;
      case 'rolling':
        s.phase='moving';s.left=Math.min(s.die,count-s.pos);s.msg='Rolled a '+s.die;
        paint();later(100);return;
      case 'moving':
        if(s.left){
          s.left--;s.pos++;paint();later(Math.max(115,250/s.speed));return;
        }
        if(s.pos===count){
          s.phase='battle';s.enemy=hearts[s.lap];s.counter=false;
          s.msg=invaders[s.lap]+' at the gate!';paint();later(360+350/s.speed);return;
        }
        if(spaces(s.pos)==='tonic') {
          const hp=Math.min(100-s.hp,16);
          s.hp+=hp;
          if(hp===0)s.salvage+=10;
          s.msg=hp?'Spring water · +'+hp+' HP':'Full health · +10 salvage';
        } else if(spaces(s.pos)==='mystery') {
          if(s.shield) {s.salvage+=10;s.msg='Spare spores · +10 salvage';}
          else {s.shield=true;s.msg='Spore shield · Block the next hit';}
        } else {s.salvage+=10;s.msg='Lost cargo · +10 salvage';}
        ready();return;
      case 'battle':
        if(!s.enemy){
          s.salvage+=15*(s.lap+1);
          if(s.lap===4){
            s.phase='won';s.auto=false;s.msg='The pumps are safe. '+s.salvage+' salvage!';
            paint();return;
          }
          s.phase='next';s.msg='Gate held · +'+15*(s.lap+1)+' salvage';
          paint();later(425+350/s.speed);return;
        }
        if(s.counter){
          strike('foe',-52);
          const hit=s.shield?0:Math.min(s.hp,damage(s.lap));
          s.hp-=hit;s.shield=false;
          s.msg=hit?invaders[s.lap]+' counters · −'+hit+' HP':'Your spore shield blocked the hit!';
        } else {
          strike('crew',54);
          const hit=Math.min(s.enemy,s.atk);
          s.enemy-=hit;s.msg='Mox lunges · −'+hit+' HP';
        }
        s.counter=!s.counter;
        if(!s.hp){s.phase='lost';s.msg='Rattle carries the crew to safety.';s.auto=false;paint();return;}
        paint();later(220+400/s.speed);return;
      case 'next':
        s.phase='choice';s.msg=invaders[s.lap+1]+' hits for '+damage(s.lap+1)+' next gate';
        paint();return;
    }
  }
  function pick(kind) {
    if(s.phase!=='choice')return;
    if(kind==='armor')s.guard+=4;
    else s.atk+=8;
    s.pos=0;s.lap++;
    s.msg=kind==='armor'?'Bark skin · +4 guard':'Thorn rush · +8 attack';
    ready();
  }
  function resume() {
    clearTimeout(timer);
    if(!leaveAlone() && !terminal() && s.phase!=='choice')later(390);
  }
  function again() {
    clearTimeout(timer);
    const speed=s.speed;
    s=fresh();s.speed=speed;
    paint();
  }
  $('roll').onclick=roll;
  $('speed').onclick=()=>{s.speed=s.speed===4?1:s.speed*2;paint();};
  $('auto').onclick=()=>{
    s.auto=!s.auto;paint();
    if(s.phase==='ready'){clearTimeout(timer);if(s.auto)roll();}
  };
  for(const id of ['armor','attack']) $(id).onclick=()=>pick(id);
  $('trail').onclick=e=>{
    const tile=e.target.closest('.tile');
    if(!tile)return;
    const n=Number(tile.dataset.scene);
    $('notice').textContent='Tile '+n+' · '+types[spaces(n)];
    clearTimeout(tipTimer);
    tipTimer=setTimeout(()=>{$('notice').textContent=s.msg;},1800);
  };
  $('again').onclick=again;
  $('pause').onclick=()=>{
    clearTimeout(timer);restartArmed=false;
    $('guide').textContent='Gate '+(s.lap+1)+' of 5 · '+s.hp+' HP · '+s.atk+' attack · '+s.guard+' guard';
    $('restart').textContent='Start over';
    $('resume').textContent=terminal()?'Close':'Resume';
    $('details').showModal();
  };
  $('resume').onclick=()=>$('details').close();
  $('restart').onclick=()=>{
    if(!restartArmed){restartArmed=true;$('restart').textContent='Confirm new shift';return;}
    again();$('details').close();
  };
  $('details').onclose=resume;
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('pagehide',()=>clearTimeout(timer));
  window.addEventListener('pageshow',resume);
  const sizeTiles=()=>$('stage').style.setProperty('--hop',Math.max(61,Math.min(94,$('stage').clientWidth*.215))+'px');
  new ResizeObserver(sizeTiles).observe($('stage'));
  sizeTiles();paint();resume();
})();
