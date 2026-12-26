import json, os, sys, subprocess
REPO = sys.argv[1]; S = os.path.dirname(os.path.abspath(__file__))
B = json.load(open(f'{REPO}/docs/proposals/bestiary/bestiary.json'))
dirs = {d['id']: d for d in json.load(open(f'{REPO}/src/v04/content/directors.json'))['directors']}
content = {
  'pages': B['pages']['list'], 'totals': B['pages']['totals'], 'fieldNoteUnlocks': B['fieldNoteUnlocks'],
  'monsters': [{k: m[k] for k in ('id', 'name', 'tier', 'page', 'jobTitle', 'department', 'employeeNo', 'portrait', 'silhouetteHint', 'basics', 'backstory', 'previousEmployers', 'review', 'likes', 'dislikes', 'incidents', 'funFact', 'fieldNotes')} if m['page'] == 'crew-mezzanine' else {k: m[k] for k in ('id', 'name', 'tier', 'page', 'jobTitle', 'portrait')} for m in B['monsters']],
  'heroes': {'classes': [c for c in B['heroes']['classes'] if c['id'] == 'knight']},
  'lords': [l for l in B['lords'] if l['id'] == 'basement'],
  'story': {'beats': B['story']['beats'][:1]},
  'directorMech': {'basement': f"{dirs['basement']['auraName']}: {dirs['basement']['auraFlavor']} {dirs['basement']['abilityName']}: {dirs['basement']['abilityFlavor']}"},
}
bdata = subprocess.run(['python3', f'{S}/extract.py', REPO], capture_output=True, text=True, check=True).stdout
html = open(f'{S}/bestiary.template.html').read().replace('/*BDATA*/', bdata.strip()).replace('/*BCONTENT*/', 'window.BCONTENT = ' + json.dumps(content, ensure_ascii=False, separators=(',', ':')) + ';')
out = f'{REPO}/docs/proposals/redesign-v2/bestiary/bestiary/index.html'
os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'w').write(html); print('wrote', out, len(html))
beats = B['story']['beats']
sh = open(f'{S}/story-beat.template.html').read().replace('/*BEATS*/', 'window.BEATS = ' + json.dumps(beats, ensure_ascii=False, separators=(',', ':')) + ';')
o2 = f'{REPO}/docs/proposals/redesign-v2/bestiary/story-beat/index.html'; os.makedirs(os.path.dirname(o2), exist_ok=True); open(o2, 'w').write(sh); print('wrote', o2)
