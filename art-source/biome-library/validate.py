#!/usr/bin/env python3
"""Validate modular biome source library (Pillow required). Later batches append assets."""
from pathlib import Path
import hashlib, json
from collections import Counter
from PIL import Image, ImageStat

root=Path(__file__).resolve().parent
repo=root.parents[1]
m=json.loads((root/'manifest.json').read_text())
assert m['schemaVersion']==1 and m['library']=='biome-library'
def unique(items,key):
 d={x[key]:x for x in items}; assert len(d)==len(items),(key,'duplicate');return d
sheets=unique(m['sheets'],'id');entries=unique(m['entries'],'id')
themes=unique(m['themes'],'themeId')
core={'basement','crypt','vault','sewer','foundry','tower'}
assert core<=set(themes)
stages=('battle','boss_mini','boss_mid','boss_final')
tile_names='start minion_room trap vault campfire shrine build card_shrine memo corridor mini mid final path corner prop'.split()
seen=set(); digests=set(); tile_digests=set()
for sid,s in sheets.items():
 path=root/s['file']; assert path.resolve().is_relative_to(root) and path.is_file(),s
 assert path.suffix=='.webp'
 assert s['id']==sid and s['columns']*s['frameWidth']==s['width'] and s['rows']*s['frameHeight']==s['height']
 im=Image.open(path); assert im.size==(s['width'],s['height']) and im.format=='WEBP',path
 es=[e for e in entries.values() if e['sheetId']==sid]; assert len(es)==s['entryCount']
 cells=set()
 for e in es:
  assert e['themeId'] in themes and e['tier'] in ('approved-upcoming','speculative')
  if 'name' in e: assert len(e['name'])<=28
  assert len(e['frames'])==1
  f=e['frames'][0];n=f['cell'];w,h=s['frameWidth'],s['frameHeight'];x,y=n%s['columns']*w,n//s['columns']*h
  assert 0<=n<s['columns']*s['rows'] and n not in cells
  assert (f['frame'],f['x'],f['y'],f['width'],f['height'])==(0,x,y,w,h)
  cells.add(n)
  kind=e['kind']
  if kind in ('board',*stages):
   assert s['columns']==s['rows']==1 and im.mode=='RGB' and s['transparent'] is False
   assert im.size==((1024,1536) if kind=='board' else (1536,1024))
   assert e['id']==f"{e['themeId']}_{kind}" and e['asset']==kind and e['file']==s['file']
   # No blank or duplicate stages. Art layout is additionally visually checked.
   assert max(ImageStat.Stat(im).stddev)>10
   digest=hashlib.sha256(path.read_bytes()).hexdigest();assert digest not in digests;digests.add(digest)
  else:
   assert kind=='tile' and s['columns']==s['rows']==4 and (w,h)==(256,256) and im.mode=='RGBA' and s['transparent'] is True
   a=im.crop((x,y,x+w,y+h)).getchannel('A'); assert a.getextrema()==(0,255)
   bb=a.getbbox(); assert bb and min(bb[0],bb[1],w-bb[2],h-bb[3])>=10
   assert e['id']==f"tiles_{e['themeId']}_{tile_names[n]}"
   key='tileId' if n<10 else 'gate' if n<13 else 'filler'
   assert e[key]==tile_names[n] and sum(k in e for k in ('tileId','gate','filler'))==1
   frame=im.crop((x,y,x+w,y+h))
   digest=hashlib.sha256(frame.tobytes()).hexdigest();assert digest not in tile_digests;tile_digests.add(digest)
 if s['transparent']:
  for n in set(range(s['columns']*s['rows']))-cells:
   x,y=n%s['columns']*s['frameWidth'],n//s['columns']*s['frameHeight']
   assert im.crop((x,y,x+s['frameWidth'],y+s['frameHeight'])).getchannel('A').getbbox() is None
 seen.add(s['file'])
assert set(e['sheetId'] for e in entries.values())==set(sheets)
assert seen=={str(p.relative_to(root)) for p in root.rglob('*.webp')}
for theme,kit in themes.items():
 assert kit['status'] in ('existing','proposed') and len(kit['name'])<=24
 if kit['status']=='proposed': assert 0<len(kit['description'])<=110
 for kind in ('board',*stages):
  p=repo/kit[kind]
  assert p.resolve().is_relative_to(repo) and p.is_file(),(theme,kind,p)
  im=Image.open(p);assert im.format=='WEBP' and im.mode=='RGB' and im.size==((1024,1536) if kind=='board' else (1536,1024)), (theme,kind,p,im.size,im.mode)
  if p.is_relative_to(root):
   assert p.relative_to(root).as_posix() in seen
   assert f'{theme}_{kind}' in entries
 if kit.get('tiles') is None:
  # Earlier generic board atlas is a fallback, not a biome tile skin.
  p=repo/kit['fallbackTiles'];assert p.is_file()
  assert Image.open(p).size==(1024,1024)
 else:
  p=repo/kit['tiles'];assert p.is_file() and p.relative_to(root).as_posix() in seen
  assert all(f'tiles_{theme}_{name}' in entries for name in tile_names)
# Roadmap batch 2: three missing battle stages and matching boss stages.
for theme in ('sewer','foundry','tower'):
 for kind in stages:
  assert f'{theme}_{kind}' in entries and themes[theme][kind]==f'art-source/biome-library/{theme}/{kind}.webp'
# Roadmap batch 7: independently painted boss stages for all six existing themes.
for theme in core:
 for kind in ('boss_mini','boss_mid','boss_final'):
  key=f'{theme}_{kind}'
  assert key in entries and themes[theme][kind]==f'art-source/biome-library/{theme}/{kind}.webp'
  e=entries[key]
  assert e['floorBand']['estimated'] is True
  assert e['floorBand']['height']==1024-e['floorBand']['y'] and 0<e['floorBand']['height']<1024
assert len({themes[t][k] for t in core for k in ('boss_mini','boss_mid','boss_final')})==18
assert len(tile_digests)>=96 and all(themes[t]['tiles'] for t in core)
print('PASS:',len(themes),'theme kits;',len(sheets),'source sheets;',len(entries),'entries;',dict(Counter(e['kind'] for e in entries.values())))
