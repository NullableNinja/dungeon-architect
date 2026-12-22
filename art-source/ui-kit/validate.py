#!/usr/bin/env python3
"""Validate the v0.6 UI source asset contract and handbook text; requires Pillow."""
from pathlib import Path
import json
from collections import Counter
from PIL import Image, ImageChops, ImageStat

root=Path(__file__).resolve().parent
manifest=json.loads((root/'manifest.json').read_text())
assert manifest['schemaVersion']==1
atlas_ids={
    'icons_ui': ('ui','dungeons crew company blacksmith tavern gold souls settings help roll autopilot speed leave lock alert handbook'.split()),
    'icons_stats': ('stat','might grit hustle luck sorcery hp attack defence magic resistance speed crit dodge card chest promotion'.split()),
    'ranks': ('rank',[f'rank_{i}' for i in range(1,13)]),
    'icons_resources': ('stat','bones gems bone_pile gem_cluster'.split()),
}
stamps='approved written_off certified filed confidential past_due promoted void'.split()
textures='paper_aged paper_ledger panel_ink brass_foil'.split()
expected={**{k:(kind,ids,k+'.webp',(1024,1024),(256,256),True) for k,(kind,ids) in atlas_ids.items()},
          **{'stamp_'+x:('stamp',[x],f'stamps/{x}.webp',(1024,512),(1024,512),True) for x in stamps},
          **{'texture_'+x:('texture',[x],f'textures/{x}.webp',((256,256) if x=='brass_foil' else (512,512)),((256,256) if x=='brass_foil' else (512,512)),False) for x in textures}}
sheets={s['id']:s for s in manifest['sheets']}
assert len(sheets)==len(manifest['sheets']) and set(sheets)==set(expected)
assert len({(e['kind'],e['id']) for e in manifest['entries']})==len(manifest['entries']), 'IDs must be unique within kind'
for sid,(kind,ids,file,size,cell,transparent) in expected.items():
    s=sheets[sid]
    assert s['file']==file and (s['width'],s['height'])==size and (s['cellWidth'],s['cellHeight'])==cell and s['transparent']==transparent
    im=Image.open(root/file)
    assert im.size==size and im.format=='WEBP'
    es=sorted((e for e in manifest['entries'] if e['sheetId']==sid),key=lambda e:e['cell'])
    assert [e['id'] for e in es]==ids
    cw,ch=cell; cols=size[0]//cw; rows=size[1]//ch
    assert (s['columns'],s['rows'])==(cols,rows)
    if transparent:
        assert im.mode=='RGBA' and im.getchannel('A').getextrema()==(0,255),file
    else:
        assert im.mode=='RGB',file
    for i in range(cols*rows):
        x,y=i%cols*cw,i//cols*ch
        if i<len(ids):
            e=es[i]; assert (e['cell'],e['x'],e['y'],e['width'],e['height'],e['kind'])==(i,x,y,cw,ch,kind),e
        if transparent:
            a=im.crop((x,y,x+cw,y+ch)).getchannel('A')
            if i>=len(ids): assert a.getbbox() is None, (file,i,'unused cell not empty')
            else:
                assert a.getextrema()==(0,255) and sum(a.histogram()[128:])>100,(file,i,'empty/non-opaque')
                box=a.getbbox(); assert box and min(box[0],box[1],cw-box[2],ch-box[3])>=10,(file,i,'padding',box)
    if not transparent:
        # WebP compression may introduce a small edge difference; test repeated material edges.
        lr=ImageStat.Stat(ImageChops.difference(im.crop((0,0,1,im.height)),im.crop((im.width-1,0,im.width,im.height)))).mean
        tb=ImageStat.Stat(ImageChops.difference(im.crop((0,0,im.width,1)),im.crop((0,im.height-1,im.width,im.height)))).mean
        assert max(lr+tb)<8,(file,lr,tb)
assert set(e['sheetId'] for e in manifest['entries'])==set(expected)
extras={e['id']:e for e in manifest['extras']}
ids={f'{x}_{y}' for x in ['supply','rare','legendary'] for y in ['closed','open']}|{'forge'}
assert set(extras)==ids and len(extras)==len(manifest['extras'])
for id,e in extras.items():
    file='backgrounds/forge.webp' if id=='forge' else f'chests/{id}.webp'
    size=(1536,640) if id=='forge' else (1024,1024)
    assert e['file']==file and (e['width'],e['height'])==size and e['transparent']==(id!='forge')
    im=Image.open(root/file); assert im.size==size and im.format=='WEBP'
    if id=='forge': assert im.mode=='RGB'
    else:
        assert im.mode=='RGBA' and im.getchannel('A').getextrema()==(0,255)
        a=im.getchannel('A'); hist=a.histogram(); box=a.getbbox()
        assert sum(hist[:16])>im.width*im.height*.35, (id,'insufficient transparent area')
        assert box and min(box[0],box[1],im.width-box[2],im.height-box[3])>=10,(id,box)
assert {str(p.relative_to(root)) for p in root.rglob('*.webp')}=={s['file'] for s in sheets.values()}|{e['file'] for e in extras.values()}
handbook=json.loads((root.parents[1]/'src/v04/content/handbook.json').read_text())
text_ids={
 'pages':('raids forks alarm stations traps cards loot managers promotion blacksmith autopilot tavern crew forge treasury'.split(),{'title':32,'body':420,'example':160}),
 'coach':('intro stations roll tiles alarm fork outcome'.split(),{'line':110}),
 'explainers':('forks cards blacksmith managers soul_tuning treasury'.split(),{'title':32,'body':220}),
}
for k,(ids,limits) in text_ids.items():
    assert [x['id'] for x in handbook[k]]==ids
    for x in handbook[k]:
        assert set(x)=={'id',*limits}
        for key,lim in limits.items():
            assert isinstance(x[key],str) and 0<len(x[key])<=lim,(x['id'],key,len(x[key]),lim)
assert set(handbook['glossary'])==set('Overtime|Shatter|Ticket Booth|Loot sack|Fortify|Replay|Boss alarm|Station|Evolve|Theft|Bones|Gems|Supervisor'.split('|'))
assert all(isinstance(v,str) and 0<len(v)<=110 for v in handbook['glossary'].values())
print('PASS:',len(sheets),'sheets /',len(manifest['entries']),'entries /',len(extras),'extras;',dict(Counter(e['kind'] for e in manifest['entries'])),';', {k:len(v) for k,v in handbook.items()})
