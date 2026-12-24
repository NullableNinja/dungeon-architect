#!/usr/bin/env python3
"""Validate modular biome source library (Pillow required). Later batches append assets."""
from pathlib import Path
import hashlib, json, re, sys
from collections import Counter
from PIL import Image, ImageChops, ImageFilter, ImageStat

# DIVISION_IDS (excluding HQ) from divisionsText.ts and DIVISION_TILE_IDS from types.ts.
DIVISION_TILES = {'postal': ('sorting', 'dead_letter'), 'kitchen': ('walk_in', 'grill')}
CLASS_IDS = ('knight', 'mage', 'cleric', 'rogue', 'ranger', 'barbarian', 'bard', 'paladin')
MEMO_EFFECTS = (
    'gold_gain', 'gold_loss', 'party_heal', 'party_damage', 'party_buff', 'monster_heal',
    'trap_upgrade', 'card_draw', 'soul_gain', 'nothing',
)


def validate_division_text(path):
    def text(value, limit, label):
        assert isinstance(value, str) and value == value.strip() and 0 < len(value) <= limit, label

    def collection(items, minimum, label):
        assert isinstance(items, list) and len(items) >= minimum, label

    data = json.loads(Path(path).read_text(encoding='utf-8'))
    assert type(data['schemaVersion']) is int and data['schemaVersion'] == 1, 'divisions schemaVersion'
    divisions = data['divisions']
    assert isinstance(divisions, list) and [division['id'] for division in divisions] == list(DIVISION_TILES), 'division IDs'
    memo_ids = set()
    for division in divisions:
        realm = division['id']
        text(division['name'], 28, (realm, 'name'))
        text(division['description'], 110, (realm, 'description'))
        text(division['rule'], 140, (realm, 'rule'))
        tiles = division['tiles']
        assert isinstance(tiles, dict) and set(tiles) == set(DIVISION_TILES[realm]), (realm, 'tile IDs')
        for tile_id, tile in tiles.items():
            text(tile['name'], 22, (realm, tile_id, 'name'))
            text(tile['description'], 110, (realm, tile_id, 'description'))
        collection(division['who'], 6, (realm, 'party groups'))
        for group in division['who']:
            text(group['text'], 60, (realm, 'party name'))
            classes = group['classes']
            assert isinstance(classes, list) and 1 <= len(classes) <= 4, (realm, group['text'], 'party size')
            assert all(class_id in CLASS_IDS for class_id in classes), (realm, group['text'], 'class IDs')
        collection(division['why'], 6, (realm, 'party motives'))
        for reason in division['why']:
            text(reason, 70, (realm, 'party motive'))
            assert reason.startswith('…') and len(reason) > 1, (realm, 'party motive must start with …')
        collection(division['memos'], 6, (realm, 'memos'))
        for memo in division['memos']:
            memo_id = memo['id']
            assert re.fullmatch(r'[a-z][a-z0-9]*(?:_[a-z0-9]+)*', memo_id), (realm, memo_id, 'memo ID format')
            assert memo_id not in memo_ids, (realm, memo_id, 'duplicate memo ID')
            memo_ids.add(memo_id)
            text(memo['title'], 28, (realm, memo_id, 'title'))
            text(memo['text'], 140, (realm, memo_id, 'text'))
            choices = memo['choices']
            assert isinstance(choices, list) and len(choices) == 2, (realm, memo_id, 'memo choice count')
            for choice in choices:
                text(choice['label'], 28, (realm, memo_id, 'choice label'))
                assert choice['effect'] in MEMO_EFFECTS, (realm, memo_id, 'unknown memo effect')
                assert type(choice['value']) is int and 1 <= choice['value'] <= 50, (realm, memo_id, 'memo choice value')
    return len(divisions), len(memo_ids)


def validate_paper_tile(frame, alpha, label):
    visible = alpha.point(lambda value: 255 if value > 40 else 0).getbbox()
    width, height = frame.size
    assert visible and min(visible[0], visible[1], width - visible[2], height - visible[3]) >= 12, (
        label, 'Paper Material margin',
    )
    edges = alpha.point(lambda value: 255 if 40 <= value <= 200 else 0)
    edge_count = edges.histogram()[255]
    if edge_count:
        red, green, blue, _ = frame.split()
        white = ImageChops.darker(ImageChops.darker(red, green), blue).point(lambda value: 255 if value > 235 else 0)
        white_edges = ImageChops.multiply(edges, white).histogram()[255]
        assert white_edges / edge_count < 0.2, (label, 'near-white halo')
        near_solid = alpha.point(lambda value: 255 if value > 200 else 0).filter(ImageFilter.MaxFilter(9))
        soft_edges = ImageChops.subtract(edges, near_solid).histogram()[255]
        if soft_edges / edge_count > 0.1:
            print(f'WARNING: {label} has a broad alpha ramp; inspect the tile silhouette.', file=sys.stderr)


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
division_ids = {theme_id for theme_id, kit in themes.items() if kit.get('division')}
if division_ids:
 assert division_ids == set(DIVISION_TILES)
 assert all(themes[realm]['status'] == 'proposed' for realm in division_ids)
paper_redos = {f'{realm}_{asset}' for realm in division_ids for asset in ('board', 'tiles')}
assert {sid for sid, sheet in sheets.items() if 'redo' in sheet} == paper_redos
assert all(sheets[sid]['redo'] == 'paper-material' for sid in paper_redos)


def tile_order(theme_id):
 if theme_id in division_ids:
  return (*tile_names[:13], *DIVISION_TILES[theme_id], 'path')
 return tile_names


seen=set(); digests=set(); tile_digests=set()
for sid,s in sheets.items():
 path=root/s['file']; assert path.resolve().is_relative_to(root) and path.is_file(),s
 assert path.suffix=='.webp'
 assert s['id']==sid and s['columns']*s['frameWidth']==s['width'] and s['rows']*s['frameHeight']==s['height']
 im=Image.open(path); assert im.size==(s['width'],s['height']) and im.format=='WEBP',path
 es=[e for e in entries.values() if e['sheetId']==sid]; assert len(es)==s['entryCount']
 cells=set()
 square_slabs = 0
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
   frame=im.crop((x,y,x+w,y+h))
   a=frame.getchannel('A'); assert a.getextrema()==(0,255)
   bb=a.getbbox(); assert bb and min(bb[0],bb[1],w-bb[2],h-bb[3])>=10
   if sid in paper_redos:
    validate_paper_tile(frame, a, e['id'])
    width, height = bb[2] - bb[0], bb[3] - bb[1]
    square_slabs += 85 * height <= 100 * width <= 115 * height
   tile_name = tile_order(e['themeId'])[n]
   assert e['id']==f"tiles_{e['themeId']}_{tile_name}"
   if 10 <= n < 13:
    key = 'gate'
   elif n < 10 or tile_name in DIVISION_TILES.get(e['themeId'], ()):
    key = 'tileId'
   else:
    key = 'filler'
   assert e[key]==tile_name and sum(k in e for k in ('tileId','gate','filler'))==1
   digest=hashlib.sha256(frame.tobytes()).hexdigest();assert digest not in tile_digests;tile_digests.add(digest)
 if s['transparent']:
  if sid in paper_redos:
   assert square_slabs >= 12, (sid, f'{square_slabs}/16 square slabs, expected at least 12')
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
  assert all(f'tiles_{theme}_{name}' in entries for name in tile_order(theme))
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
division_summary = ''
if division_ids:
 for realm in division_ids:
  for asset in ('board', *stages, 'tiles'):
   sheet = sheets[f'{realm}_{asset}']
   assert sheet['file'] == f'{realm}/{asset}.webp' and sheet['batch'] == 4
   assert (root / sheet['file']).stat().st_size <= (300_000 if asset == 'tiles' else 900_000)
   if asset in stages:
    floor = entries[f'{realm}_{asset}']['floorBand']
    assert floor['estimated'] is True and 0 < floor['y'] < 1024
    assert floor['height'] == 1024 - floor['y']
 divisions, memos = validate_division_text(repo / 'src/v04/content/divisions.json')
 division_summary = (f'; {divisions} division text bundles and {memos} memos; '
                     f'{len(paper_redos)} Paper Material replacements with square-slab tile atlases')
counts = dict(Counter(entry['kind'] for entry in entries.values()))
print(f'PASS: {len(themes)} theme kits; {len(sheets)} source sheets; {len(entries)} entries; {counts}{division_summary}')
