// Four live models through a storage round trip, plus static asset checks.
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const root=path.join(__dirname,'../play');
const account=require('../play/account'),def=require('../play/defense'),hero=require('../play/hero'),guild=require('../play/guild');
require('../play/engine');
const copy=x=>JSON.parse(JSON.stringify(x));
let wallet=account(null,'defense'),shift=def.trial('fork'),trip=hero.preset('pick'),party=guild.fresh();
const enter=mode=>wallet=account(copy(wallet.book),mode);
wallet.store(shift,'Fork');enter('hero');wallet.store(trip,'Choice');enter('guild');
guild.depart(party,wallet,1,1000);wallet.store(party,'Dispatch');
const before=copy(wallet.active());
const company=E.scenario('investors');
assert.ok(E.prestige(company).ok);
assert.deepEqual(wallet.active(),before);
wallet.begin();wallet.earn(500);
enter('hero');const run=wallet.load();assert.equal(run.run.day,12);hero.choose(run.run,1);wallet.store(run,'Day 12');
enter('defense');let resumed=wallet.load();
assert.deepEqual(resumed,shift);
def.choose(resumed,0);while(resumed.phase==='move')def.move(resumed);
assert.equal(resumed.party[0].hp,91);
wallet.store(resumed,'Sanctuary');
enter('guild');const team=wallet.load();
guild.settle(team,wallet,901000,true);wallet.store(team,'Back');
assert.ok(wallet.gold()>600);assert.ok(wallet.mastery('h03')>0);
const total=wallet.gold();guild.settle(team,wallet,901000,true);assert.equal(wallet.gold(),total);
enter('hero');assert.ok(wallet.restore());assert.deepEqual(wallet.active(),before);
assert.equal(wallet.load().run.day,12);
assert.equal(company.investors,5);
console.log('PASS Real mode switch, investor isolation, 3-step fork, day-12 offer, offline reward once and shared restore');
const pages=fs.readdirSync(root).filter(f=>/\.(html|css|js)$/.test(f));
const code=pages.map(p=>fs.readFileSync(path.join(root,p),'utf8')).join('\n');
for(const [,file] of code.matchAll(/(?:href="|src="|url\()((?:assets\/)?[a-zA-Z0-9_/-]+\.(?:woff|webp|js|css|html))/g)){
 assert.ok(fs.existsSync(path.join(root,file)),file);
}
const ids=new Set([...code.matchAll(/\b(?:h|rh|g|sl|ww|mi|sk|dr|og|or|im|bt|li|ha|zo|rg)\d\d\b|\bmox\b|\bnell\b/g)].map(m=>m[0]));
for(const id of ids)for(const pose of ['idle','stride','hit','victory','skill'])assert.ok(fs.existsSync(path.join(root,'assets/cast',id+'-'+pose+'.webp')),id+' '+pose);
console.log('PASS Static links and 5 sprite poses per referenced character across '+ids.size+' characters');
