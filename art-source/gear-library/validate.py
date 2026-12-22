#!/usr/bin/env python3
"""Validate standalone gear art/catalog; Pillow is the only external dependency."""
from pathlib import Path
from collections import Counter
import json, re, hashlib
from PIL import Image
root=Path(__file__).resolve().parent
repo=root.parents[1]
read=lambda n:json.loads((root/n).read_text())
m=read('manifest.json'); catalog=read('catalog.json'); f=read('families.json')
assert m['library']=='gear-library' and m['schemaVersion']==f['schemaVersion']==1
slots={'weapon','armor','trinket'}
profiles=set('ATK DEF HP MAG RES SPD CRIT CRITDMG DODGE ATK_SPD HP_DEF MAG_RES GOLDFIND'.split())
def unique(rows,key):
 result={r[key]:r for r in rows}
 assert len(result)==len(rows),(key,'duplicate')
 return result
sheets=unique(m['sheets'],'id'); entries=unique(m['entries'],'id'); c=unique(catalog,'id')
legacy=unique(json.loads((repo/'src/v04/content/gear.json').read_text()),'id')
# Runtime may already include integrated catalogue rows in future. Existing legacy IDs are explicitly fixed.
assert len(f['legacyItems'])==60 and set(f['legacyItems'])<=set(legacy)
assert set(f['families'])==slots
for slot,fs in f['families'].items():
 assert len(fs)==len(set(fs)) and all(re.fullmatch('[a-z][a-z0-9_]*',x) for x in fs)
for item,family in f['legacyItems'].items(): assert family in f['families'][legacy[item]['slot']]
assert set(c)=={e['id'] for e in entries.values() if not e.get('upgradeOf') and not e.get('legacyId')}
assert len(set(r['name'].casefold() for r in catalog))==len(catalog)
assert not ({r['name'].casefold() for r in catalog}&{legacy[i]['name'].casefold() for i in f['legacyItems']})
assert set(c).isdisjoint(f['legacyItems'])
seen=set();digests=set();dupes=set()
for sid,s in sheets.items():
 path=root/s['file'];assert path.resolve().is_relative_to(root) and path.stem==sid
 assert (s['width'],s['height'],s['columns'],s['rows'],s['frameWidth'],s['frameHeight'])==(1024,1024,4,4,256,256)
 im=Image.open(path);assert im.format=='WEBP' and im.mode=='RGBA' and im.size==(1024,1024)
 es=[e for e in entries.values() if e['sheetId']==sid];assert len(es)==s['entryCount']
 cells=set()
 for e in es:
  assert e['tier']=='approved-upcoming' and e['slot'] in slots and e['family'] in f['families'][e['slot']] and e['statProfile'] in profiles
  assert 1<=e['variant']<=99 and re.fullmatch(r'(weapon|armor|trinket)_[a-z][a-z0-9_]*[a-z0-9]_\d{2}(_lv(50|100))?',e['id'])
  expect=f"{e['slot']}_{e['family']}_{e['variant']:02}"
  if e.get('upgradeOf'):
   assert e['atLevel'] in (50,100) and e['upgradeOf']==expect and expect in entries
   assert e['id']==f"{expect}_lv{e['atLevel']}"
  else: assert e['id']==expect
  assert len(e['frames'])==1
  frame=e['frames'][0];n=frame['cell'];x,y=n%4*256,n//4*256
  assert 0<=n<16 and n not in cells and (frame['frame'],frame['x'],frame['y'],frame['width'],frame['height'])==(0,x,y,256,256)
  cells.add(n); crop=im.crop((x,y,x+256,y+256));a=crop.getchannel('A');assert a.getextrema()[0]==0 and a.getextrema()[1]>=200
  box=a.point(lambda z:255 if z>40 else 0).getbbox();assert box and min(box[0],box[1],256-box[2],256-box[3])>=5
  assert a.getbbox() and min(a.getbbox()[0],a.getbbox()[1],256-a.getbbox()[2],256-a.getbbox()[3])>=1
  dg=hashlib.sha256(crop.tobytes()).hexdigest();assert dg not in digests;digests.add(dg)
  if e['id'] in c:
   row=c[e['id']]
   for k in ('name','slot','family','statProfile'):assert row[k]==e[k]
   assert row['icon']=={'sheet':sid,'cell':n}
   assert 0<len(row['name'])<=28 and 0<len(row['description'])<=110 and 0<len(row['flavor'])<=90
 for n in set(range(16))-cells:
  x,y=n%4*256,n//4*256;assert not im.crop((x,y,x+256,y+256)).getchannel('A').getbbox()
 seen.add(path.name)
assert seen=={p.name for p in root.glob('*.webp')}
assert set(e['sheetId'] for e in entries.values())==set(sheets)
batch1={s['id'] for s in sheets.values() if s['batch']==1}
assert batch1=={'gear_weapon_01','gear_weapon_02','gear_weapon_03'}
assert len([e for e in entries.values() if e['sheetId'] in batch1])==48
assert all({entries[f'weapon_{family}_{i:02}']['variant'] for i in (1,2,3)}=={1,2,3} for family in f['families']['weapon'][:16])
batch2={s['id'] for s in sheets.values() if s['batch']==2}
assert batch2=={'gear_armor_01','gear_armor_02','gear_armor_03'}
assert len([e for e in entries.values() if e['sheetId'] in batch2])==48
assert all(f'armor_{family}_{i:02}' in entries for family in f['families']['armor'] for i in (1,2,3))
batch3={s['id'] for s in sheets.values() if s['batch']==3}
assert batch3=={'gear_trinket_01','gear_trinket_02','gear_trinket_03'}
assert len([e for e in entries.values() if e['sheetId'] in batch3])==48
assert all(f'trinket_{family}_{i:02}' in entries for family in f['families']['trinket'][:16] for i in (1,2,3))
print(f"PASS: {len(sheets)} sheets; {len(entries)} unique icons; {len(catalog)} catalogue rows; {len(f['legacyItems'])} legacy gear IDs mapped; {dict(Counter(e['slot'] for e in entries.values()))}")
