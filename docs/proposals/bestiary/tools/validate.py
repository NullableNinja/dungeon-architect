#!/usr/bin/env python3
"""Check docs/proposals/bestiary/bestiary.json against the game's content. Run: python3 -I docs/proposals/bestiary/tools/validate.py ."""
import json, os, re, sys
REPO = sys.argv[1] if len(sys.argv) > 1 else '.'
B = json.load(open(f'{REPO}/docs/proposals/bestiary/bestiary.json'))
errs = []
game = lambda f: json.load(open(f'{REPO}/src/v04/content/{f}'))
if {m['id'] for m in game('monsters.json')} != {m['id'] for m in B['monsters']}: errs.append('monster ids differ from monsters.json')
themes = game('dungeons.json')['themes']
if [l['id'] for l in B['lords']] != [t['id'] for t in themes]: errs.append('lords differ from dungeons.json')
if [s['id'] for s in B['sites']] != [t['id'] for t in themes]: errs.append('sites differ from dungeons.json')
for l, t in zip(B['lords'], themes):
    if l['name'] != t['lordName']: errs.append(f"lord name {l['id']}")
if sorted(c['id'] for c in B['heroes']['classes']) != sorted(c['id'] for c in game('adventurers.json')['classes']): errs.append('classes differ')
slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s.lower()))
if {f"story:{p['dungeon']}:{slug(p['name'])}" for p in game('parties.json')['story']} != {p['id'] for p in B['heroes']['parties']}: errs.append('story parties differ')
art = lambda p: p is None or os.path.exists(f'{REPO}/src/v04/art/{p}')
for e in B['monsters'] + B['heroes']['classes'] + B['heroes']['champions'] + [B['heroes']['nemesis']]:
    if not art(e['portrait']): errs.append(f"missing art {e['portrait']}")
for s in B['sites']:
    errs += [f'missing art {p}' for p in s['art'].values() if not art(p)]
pages = {p['id'] for p in B['pages']['list']}
for e in B['monsters'] + B['lords'] + B['sites'] + B['heroes']['classes'] + B['heroes']['champions'] + [B['heroes']['nemesis']]:
    if e['page'] not in pages: errs.append(f"unknown page {e['page']}")
total = sum(p.get('gems', 0) for p in B['pages']['list'] if not p.get('existing'))
if total != B['pages']['totals']['newGems']: errs.append(f'new gems {total} != totals {B["pages"]["totals"]["newGems"]}')
text = json.dumps({k: B[k] for k in ('monsters', 'heroes', 'lords', 'sites', 'story')}, ensure_ascii=False)
if '!' in text: errs.append('exclamation mark in copy')
if re.search(r'[\U0001F300-\U0001FAFF\u2600-\u27BF]', text): errs.append('emoji in copy')
for m in B['monsters']:
    if len(m['fieldNotes']) != 5: errs.append(f"{m['id']}: field notes != 5")
    if len(m['basics']) > 70: errs.append(f"{m['id']}: basics over 70 chars")
print('FAIL\n' + '\n'.join(errs) if errs else f"PASS: {len(B['monsters'])} monsters, {len(B['lords'])} lords, {len(B['sites'])} sites, {len(B['pages']['list'])} pages, {total} new gems")
sys.exit(1 if errs else 0)
