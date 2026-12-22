#!/usr/bin/env python3
"""Batch 1 art source contract. Requires Pillow."""
import hashlib
import json
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parent
m=json.loads((ROOT/'manifest.json').read_text())
expected={
'fx_skills_01':['throwing_stars_evo_proj','throwing_stars_evo_impact','fireball_evo_proj','fireball_evo_impact','chain_lightning_evo_proj','chain_lightning_evo_impact'],
'fx_skills_02':['ice_shard_evo_proj','ice_shard_evo_impact','poison_cloud_evo_proj','poison_cloud_evo_impact','meteor_evo_proj','meteor_evo_impact'],
'fx_skills_03':['paper_cut_evo_proj','paper_cut_evo_impact','arcane_memo_evo_proj','arcane_memo_evo_impact','combo_shatter','combo_chain_jump'],
'fx_combat_01':['hit_spark','crit_burst','heal_sparkle','shield_bubble','ko_puff','dodge_whoosh'],
'fx_status_01':['status_burn','status_freeze','status_shock','status_poison','status_bleed','status_weaken']
}
skills={'throwing_stars','fireball','chain_lightning','ice_shard','poison_cloud','meteor','paper_cut','arcane_memo'}
statuses={'burn','freeze','shock','poison','bleed'}
sheets={s['id']:s for s in m['sheets']}; entries=m['entries']
assert m['schemaVersion']==1 and m['library']=='fx-library'
assert len(m['sheets'])==5 and set(sheets)==set(expected)
assert len(entries)==30 and {e['id'] for e in entries}=={i for rows in expected.values() for i in rows}
assert {s['file'] for s in sheets.values()}=={p.name for p in ROOT.glob('*.webp')}
assert sum(len(e['frames']) for e in entries)==104
used={aid:set() for aid in sheets}
for s in sheets.values():
    assert (s['width'],s['height'],s['columns'],s['rows'],s['frameWidth'],s['frameHeight'],s['entryCount'])==(1024,1536,4,6,256,256,6)
for e in entries:
    aid,row=e['sheetId'],e['row']; eid=e['id']; kind=e['kind']
    assert 0<=row<6 and expected[aid][row]==eid
    assert len(e['name'])<=28 and e['tier']=='approved-upcoming'
    assert e['element'] in {'physical','magic','fire','ice','shock','poison'}
    assert e['skillId'] in skills|{None} and e['statusId'] in statuses|{None}
    assert e['combo'] in {'shatter','chain_jump',None}
    assert e['evolved']==('_evo_' in eid)
    if eid.endswith('_evo_proj'):assert kind=='projectile'
    elif eid.startswith('status_') or eid=='shield_bubble':assert kind=='loop'
    else:assert kind=='impact'
    assert e['fps']==(None if kind=='projectile' else 8 if kind=='loop' else 12)
    assert e['loop']==(kind=='loop') and e['anchor']==('torso' if kind=='loop' else 'center')
    assert len(e['frames'])==(2 if kind=='projectile' else 4)
    with Image.open(ROOT/sheets[aid]['file']) as im:
        assert im.mode=='RGBA' and im.size==(1024,1536)
        hashes=set()
        for i,f in enumerate(e['frames']):
            c=row*4+i;x,y=c%4*256,c//4*256
            assert (f['frame'],f['cell'],f['x'],f['y'],f['width'],f['height'])==(i,c,x,y,256,256)
            assert c not in used[aid];used[aid].add(c)
            if kind=='projectile':assert f['part']==['body','trail'][i]
            else:assert 'part' not in f
            frame=im.crop((x,y,x+256,y+256));alpha=frame.getchannel('A')
            bb=alpha.point(lambda x:255 if x>40 else 0).getbbox()
            assert bb and 5<bb[0]<bb[2]<=251 and 5<bb[1]<bb[3]<=251,(eid,i,bb)
            assert all(alpha.crop(r).getextrema()[1]==0 for r in [(0,0,256,1),(0,255,256,256),(0,0,1,256),(255,0,256,256)])
            h=hashlib.sha256(frame.tobytes()).hexdigest()
            assert h not in hashes,(eid,i,'duplicate frame');hashes.add(h)
for aid,s in sheets.items():
    with Image.open(ROOT/s['file']) as im:
        a=im.getchannel('A')
        for i in set(range(24))-used[aid]:
            x,y=i%4*256,i//4*256
            assert a.crop((x,y,x+256,y+256)).getextrema()[1]==0
print('PASS: 5 RGBA 1024×1536 sheets, 30 exact effect IDs, 104 distinct-within-effect padded cells, 16 fully transparent unused cells.')
