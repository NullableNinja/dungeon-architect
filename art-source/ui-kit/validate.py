#!/usr/bin/env python3
"""Validate the cumulative UI source asset contract and handbook text; requires Pillow."""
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
threat_inks = {
    'favoured': (31, 143, 102),
    'even': (168, 116, 26),
    'risky': (179, 18, 46),
}
reward_inks = {
    'hired': (31, 143, 102),
    'merged': (168, 116, 26),
    'claimed': (31, 143, 102),
    'collected': (168, 116, 26),
    'cleared': (179, 18, 46),
}
paper_inks = {**threat_inks, **reward_inks}
textures='paper_aged paper_ledger panel_ink brass_foil'.split()
paper_textures = {'card_crimson', 'paper_manila', 'vellum', 'ink_speckle'}
expected={**{k:(kind,ids,k+'.webp',(1024,1024),(256,256),True) for k,(kind,ids) in atlas_ids.items()},
          **{'stamp_'+x:('stamp',[x],f'stamps/{x}.webp',(1024,512),(1024,512),True) for x in [*stamps, *paper_inks]},
          **{'texture_'+x:('texture',[x],f'textures/{x}.webp',((256,256) if x=='brass_foil' else (512,512)),((256,256) if x=='brass_foil' else (512,512)),False) for x in textures}}
for texture in paper_textures:
    mask = texture == 'ink_speckle'
    size = (256, 256) if mask else (512, 512)
    expected[f'texture_{texture}'] = ('texture', [texture], f'textures/{texture}.webp', size, size, mask)
sheets={s['id']:s for s in manifest['sheets']}
assert len(sheets)==len(manifest['sheets']) and set(sheets)==set(expected)
assert len({(e['kind'],e['id']) for e in manifest['entries']})==len(manifest['entries']), 'IDs must be unique within kind'


def alpha_ramp_width(samples):
    start = next((i for i, alpha in enumerate(samples) if alpha > 40), None)
    solid = next((i for i, alpha in enumerate(samples) if alpha > 200), None)
    if start is not None and solid is not None:
        return solid - start
    return None


def validate_paper_stamp(stamp_id, sheet, image):
    file = sheet['file']
    assert sheet['batch'] == (2 if stamp_id in threat_inks else 3), file
    assert (root / file).stat().st_size <= 350_000, (file, 'stamp exceeds 350 KB')
    width, height = image.size
    alpha = image.getchannel('A')
    box = alpha.getbbox()
    assert box and min(box[0], box[1], width-box[2], height-box[3]) >= width * .04, (file, 'need 4% clear margin')
    pixels = image.tobytes()
    visible = {(r, g, b) for r, g, b, a in zip(pixels[::4], pixels[1::4], pixels[2::4], pixels[3::4]) if a > 40}
    assert visible == {paper_inks[stamp_id]}, (file, 'one ink only, including the silhouette edge')
    samples = [alpha.crop((0, y, width, y+1)).tobytes() for y in range(box[1], box[3], 8)]
    samples.extend(alpha.crop((x, 0, x+1, height)).tobytes() for x in range(box[0], box[2], 8))
    ramps = [ramp for line in samples for sample in (line, line[::-1])
             if (ramp := alpha_ramp_width(sample)) is not None]
    assert ramps, (file, 'empty stamp edge')
    if sum(ramp <= 4 for ramp in ramps) / len(ramps) < .9:
        print(f'WARN: {file} has soft ink on more than 10% of sampled silhouette edges')
    return alpha.tobytes()


stamp_silhouettes = set()
for sid,(kind,ids,file,size,cell,transparent) in expected.items():
    s=sheets[sid]
    assert s['file']==file and (s['width'],s['height'])==size and (s['cellWidth'],s['cellHeight'])==cell and s['transparent']==transparent
    im=Image.open(root/file)
    assert im.size==size and im.format=='WEBP'
    alpha_tile = ids[0] == 'ink_speckle'
    if ids[0] in paper_textures:
        assert s['batch'] == 3 and (root / file).stat().st_size <= 350_000, file
    if alpha_tile:
        # This texture repeats edge-to-edge. Its transparent pixels are the pores in the ink.
        solid = sum(im.getchannel('A').histogram()[128:]) / (im.width * im.height)
        assert .82 <= solid <= .88, (file, solid)
        assert all(band.getextrema() == (0, 0) for band in im.split()[:3]), (file, 'black ink')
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
        if transparent and not alpha_tile:
            a=im.crop((x,y,x+cw,y+ch)).getchannel('A')
            if i>=len(ids): assert a.getbbox() is None, (file,i,'unused cell not empty')
            else:
                assert a.getextrema()==(0,255) and sum(a.histogram()[128:])>100,(file,i,'empty/non-opaque')
                box=a.getbbox(); assert box and min(box[0],box[1],cw-box[2],ch-box[3])>=10,(file,i,'padding',box)
    if not transparent or alpha_tile:
        # WebP compression may introduce a small edge difference; test repeated material edges.
        lr=ImageStat.Stat(ImageChops.difference(im.crop((0,0,1,im.height)),im.crop((im.width-1,0,im.width,im.height)))).mean
        tb=ImageStat.Stat(ImageChops.difference(im.crop((0,0,im.width,1)),im.crop((0,im.height-1,im.width,im.height)))).mean
        assert max(lr+tb)<8,(file,lr,tb)
        if alpha_tile:
            # The ink mask needs an exact alpha seam.
            alpha = im.getchannel('A')
            assert alpha.crop((0, 0, 1, im.height)).tobytes() == alpha.crop((im.width-1, 0, im.width, im.height)).tobytes()
            assert alpha.crop((0, 0, im.width, 1)).tobytes() == alpha.crop((0, im.height-1, im.width, im.height)).tobytes()
    if kind == 'stamp' and ids[0] in paper_inks:
        silhouette = validate_paper_stamp(ids[0], s, im)
        assert silhouette not in stamp_silhouettes, (file, 'duplicate Paper Material stamp')
        stamp_silhouettes.add(silhouette)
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


def validate_redesign(entries):
    expected_sizes = {
        **{f'class-{name}': (112, 112) for name in
           'knight cleric ranger mage barbarian bard paladin rogue'.split()},
        **{f'ticket-{name}': (256, 160) for name in ('board_approval', 'overtime')},
        **{f'rank-{name}': (192, 192) for name in ('regional_office', 'divisional_hq', 'flagship')},
        **{f'chest-star_{pose}': (256, 256) for pose in ('closed', 'open')},
        'raider-hostile_takeover': (512, 256),
        'cert-dividend': (192, 192),
        **{f'bust-supervisor-{theme}': (256, 256) for theme in
           'basement crypt vault sewer foundry tower'.split()},
    }
    by_id = {entry['id']: entry for entry in entries}
    assert len(by_id) == len(entries) and set(by_id) == set(expected_sizes), 'Doc 60 redesign IDs'
    runtime_root = root.parents[1] / 'src/v04/art/v05'
    for asset_id, size in expected_sizes.items():
        entry = by_id[asset_id]
        file = f'redesign/{asset_id}.webp'
        runtime_file = f'ui/{asset_id}.webp'
        assert entry == {'id': asset_id, 'file': file, 'runtimeFile': runtime_file,
                         'width': size[0], 'height': size[1], 'transparent': True}, entry
        source = root / file
        data = source.read_bytes()
        assert data[12:16] == b'VP8L', (file, 'expected lossless WebP')
        assert (runtime_root / runtime_file).read_bytes() == data, (file, 'runtime differs from master')
        with Image.open(source) as image:
            assert (image.format, image.mode, image.size, image.is_animated) == ('WEBP', 'RGBA', size, False), file
            two_poses = asset_id == 'raider-hostile_takeover'
            cells = [image.crop((i * 256, 0, (i + 1) * 256, 256)) for i in range(2)] if two_poses else [image]
            for cell in cells:
                alpha = cell.getchannel('A')
                assert alpha.getextrema() == (0, 255), (file, 'expected visible art and transparent padding')
                box = alpha.getbbox()
                assert min(box[0], box[1], cell.width - box[2], cell.height - box[3]) >= 6, (file, 'opaque edge', box)
                if two_poses:
                    assert box[3] == 225 and 184 <= box[3] - box[1] <= 194, (file, 'raider pose scale or baseline', box)
            if two_poses:
                first, second = (cell.getchannel('A') for cell in cells)
                assert ImageChops.difference(first, second).getbbox(), (file, 'identical pose silhouettes')
    return {entry['file'] for entry in entries}


redesign_files = validate_redesign(manifest['redesign'])
assert {str(p.relative_to(root)) for p in root.rglob('*.webp')} == (
    {sheet['file'] for sheet in sheets.values()} | {entry['file'] for entry in extras.values()} | redesign_files
)
# v1.0 S6 (bundle budget): handbook.json is kept as two files in content/help/ (text, then pages); together they are one handbook.
_help=root.parents[1]/'src/v04/content/help'
handbook={**json.loads((_help/'handbook-text.json').read_text()), **json.loads((_help/'handbook-pages.json').read_text())}
text_ids={
 # v1.0 B7 (docs/43 C6): the Town, Package C, board shapes, Arrange posts, the Competitor Analysis meta and Package A pages.
 'pages':('raids forks alarm stations traps cards loot managers promotion blacksmith autopilot tavern crew forge treasury'.split()+'town branch_offices silent_partners board_shapes staffing_board intel_division market_research contract_terms hall_of_records stars hostile_takeover overtime_shifts'.split(),{'title':32,'body':420,'example':160}),
 'coach':('intro stations roll tiles alarm fork outcome'.split(),{'line':110}),
 'explainers':('forks cards forge blacksmith managers soul_tuning treasury'.split(),{'title':32,'body':220}), # v0.9.2 R-016: Forge explainer at the D1 clear
}
for k,(ids,limits) in text_ids.items():
    assert [x['id'] for x in handbook[k]]==ids
    for x in handbook[k]:
        assert set(x)=={'id',*limits}
        for key,lim in limits.items():
            assert isinstance(x[key],str) and 0<len(x[key])<=lim,(x['id'],key,len(x[key]),lim)
assert set(handbook['glossary'])==set('Overtime|Shatter|Ticket Booth|Loot sack|Fortify|Replay|Boss alarm|Station|Evolve|Theft|Bones|Gems|Supervisor'.split('|'))
assert all(isinstance(v,str) and 0<len(v)<=110 for v in handbook['glossary'].values())
print('PASS:',len(sheets),'sheets /',len(manifest['entries']),'entries /',len(extras),'extras;',dict(Counter(e['kind'] for e in manifest['entries'])),';', {k:len(v) for k,v in handbook.items()}, ';', len(redesign_files), 'lossless redesign masters and matching runtime WebPs.')
