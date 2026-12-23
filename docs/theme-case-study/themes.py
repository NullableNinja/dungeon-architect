"""Case study: the same three screens (mock.html, framing A) re-dressed as framing B (The Paper Office) and C (The Drafting Table).
Only CSS overrides and a few labels change, so the comparison is about the theme, not the layout."""
from pathlib import Path

base = Path(__file__).with_name('mock.html').read_text()

FONTS = """
@font-face { font-family: 'Type'; src: url(f/special-elite-latin-400-normal.woff2); }
@font-face { font-family: 'Mono'; font-weight: 400; src: url(f/courier-prime-latin-400-normal.woff2); }
@font-face { font-family: 'Mono'; font-weight: 700; src: url(f/courier-prime-latin-700-normal.woff2); }
@font-face { font-family: 'Arch'; src: url(f/architects-daughter-latin-400-normal.woff2); }
"""

OFFICE = FONTS + """
/* ================= B. THE PAPER OFFICE: the monsters' workplace, made of paper ================= */
:root { --page: #f2deaa; --page-hi: #fffdf6; --card: #fffdf6; --ink: #1f2a44;
  --tomato: #c63b2b; --tomato-dk: #8e2417; --teal: #2b62a6; --teal-dk: #1b4377; --mustard: #e9b421; --mustard-dk: #9c7608; --plum: #6a4a8e;
  --brush: 'Type', serif; --hand: 'Mono', monospace; --grid: transparent; --rule: rgba(43,98,166,.16); --margin: rgba(198,59,43,.45); }
/* corkboard wall */
.phone { background: radial-gradient(circle at 30% 40%, rgba(80,40,10,.35) 0 1px, transparent 1.6px) 0 0 / 6px 7px,
  radial-gradient(circle at 70% 70%, rgba(255,235,200,.35) 0 1px, transparent 1.6px) 0 0 / 9px 8px, #c08c58; }
.phone::before { opacity: .22; }
/* the page is an open manila folder */
.page, .page.lined { background: var(--page) url(a/texture-paper_manila.webp); background-blend-mode: soft-light; border-radius: 3px 14px 4px 4px; }
.home .page::before { content: none; position: absolute; right: 12px; top: 0; padding: 3px 10px; background: #e6cb8b; border-radius: 0 0 6px 6px; font: 700 9px var(--hand); letter-spacing: .14em; color: #6d5523; }
/* tape becomes clips and folder tabs */
.tape { clip-path: none; opacity: 1; mix-blend-mode: normal; height: 13px; border-radius: 7px; background: linear-gradient(#eef1f4, #9aa3ae 60%, #c8ced6) !important; box-shadow: 0 1px 2px rgba(0,0,0,.35); }
.tape.t-tomato { height: 20px; border-radius: 6px 6px 0 0; background: var(--tomato) !important; transform: none !important; top: -19px !important; right: 14px !important; box-shadow: none; }
.tape.t-tomato span { line-height: 20px; }
/* folders in a drawer */
.dun { background: #f8ebc6; border-radius: 3px 3px 4px 4px; box-shadow: 0 1px 0 #d9bd7c, 0 4px 8px -3px rgba(80,50,10,.35); margin-top: 8px; }
.dun::before { content: ''; position: absolute; top: -9px; left: 12px; width: 84px; height: 10px; background: #f8ebc6; border-radius: 6px 6px 0 0; }
.dun.front { background: var(--card); }
.dun.front::before { background: var(--card); }
.dun h4 { font: 700 18px/1.05 var(--hand); }
.dun { margin-top: 4px; } .dlist { gap: 6px; } .home-head .co { font-size: 27px !important; } .tag b { font-size: 15px !important; } .home .note { font-size: 14px !important; }
.dun.front h4 { font: 400 24px/1 var(--brush); }
.home-head .co { font: 400 30px/1 var(--brush); }
.pencil { border-radius: 0; height: 8px; } .pencil i { background: var(--teal); } .dun.front .pencil i { background: var(--tomato); }
.dun .ic { box-shadow: inset 0 0 0 3px var(--teal); }
.stub { font: 700 16px/1 var(--hand); -webkit-mask: none; border-radius: 2px; border-top: 4px solid var(--teal); }
.btn { font: 400 23px/1 var(--brush); border-radius: 6px; letter-spacing: .02em; }
.btn::before { border: 1.5px solid rgba(255,255,255,.5); border-radius: 4px; }
.btn.ghost { font-size: 19px; }
/* ID badge instead of a polaroid */
.polaroid { border-radius: 8px; padding: 18px 6px 20px; }
.polaroid::before { content: 'STAFF'; position: absolute; left: 0; right: 0; top: 0; height: 14px; border-radius: 8px 8px 0 0; background: var(--teal); color: #fff; font: 700 9px/14px var(--hand); letter-spacing: .3em; text-align: center; }
.polaroid::after { content: ''; position: absolute; top: 3px; left: 50%; width: 16px; height: 4px; margin-left: -8px; border-radius: 2px; background: #fff; }
.polaroid .cap { font: 700 11px var(--hand); text-transform: uppercase; }
.home .note, .note { font-family: var(--hand); font-size: 15px; }
.home .note b, .note b { font-weight: 700; }
.tag b { font: 700 18px/1 var(--hand); } .tag { border-top-color: var(--c); }
/* the raid board is the incident board: cork, pins and red string */
.raid .page { background: radial-gradient(circle at 30% 40%, rgba(80,40,10,.28) 0 1px, transparent 1.6px) 0 0 / 6px 7px, #d6a86f; }
.raid .board svg path { stroke: #b3261a; stroke-opacity: .85; stroke-width: 2.2; stroke-dasharray: none; }
.tile::after { content: ''; position: absolute; top: -7px; left: 50%; width: 11px; height: 11px; margin-left: -5px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ff8f7a, var(--tomato) 45%, var(--tomato-dk)); box-shadow: 0 2px 2px rgba(0,0,0,.35); }
.mapttl { background: var(--card); padding: 5px 8px; top: 6px; box-shadow: 0 2px 3px rgba(60,40,20,.3); }
.youare { font: 700 14px var(--hand); background: var(--card); padding: 2px 6px; color: var(--tomato-dk); }
.raid .top .party { font: 700 16px var(--hand); }
.seg b { font: 700 17px var(--hand); }
/* the incident report is a carbon-copy form */
.receipt { -webkit-mask: none; border-left: 7px solid #f2b9c7; transform: rotate(-.6deg); background: linear-gradient(var(--rule) 1px, transparent 1px) 0 14px / 100% 24px, #fffdf6; }
.receipt h2 { font: 400 27px/1 var(--brush); }
.receipt .vs { font: 700 14px var(--hand); }
.line { font-family: var(--hand); font-weight: 700; } .line b { font: 700 18px var(--hand); }
.total b { font: 400 30px/1 var(--brush); }
.tab { font-family: var(--hand); font-weight: 700; background: #e3c98a; } .tab.on { background: var(--page); }
"""

DRAFT = FONTS + """
/* ================= C. THE DRAFTING TABLE: the Dungeon Architect's own drawings ================= */
:root { --page: #f6f4ec; --page-hi: #fffefa; --card: #fffefa; --ink: #1d2b45;
  --tomato: #e8622a; --tomato-dk: #a9430f; --teal: #24868a; --teal-dk: #155d60; --mustard: #e0a526; --mustard-dk: #9a6c08; --plum: #5a4a9c;
  --brush: 'Arch', cursive; --hand: 'Arch', cursive; --grid: rgba(48,98,165,.09); --rule: rgba(48,98,165,.16); --margin: transparent; }
/* a cutting mat (papercraft is cut on one) */
.phone { background: linear-gradient(rgba(255,255,255,.30) 1.5px, transparent 1.5px) 0 0 / 100px 100px, linear-gradient(90deg, rgba(255,255,255,.30) 1.5px, transparent 1.5px) 0 0 / 100px 100px,
  linear-gradient(rgba(255,255,255,.14) 1px, transparent 1px) 0 0 / 20px 20px, linear-gradient(90deg, rgba(255,255,255,.14) 1px, transparent 1px) 0 0 / 20px 20px, #4e8d73; }
.phone::before { display: none; }
/* drafting paper with a fine blue grid */
.page, .page.lined { background: linear-gradient(var(--grid) 1px, transparent 1px) 0 0 / 100% 12px, linear-gradient(90deg, var(--grid) 1px, transparent 1px) 0 0 / 12px 100%, var(--page); border-radius: 2px; }
/* masking tape */
.tape { background: rgba(238,224,178,.92) !important; mix-blend-mode: normal; opacity: 1; box-shadow: 0 1px 2px rgba(0,0,0,.12); }
.tape span { color: var(--ink); }
.home-head .co { font: 400 31px/1 var(--brush); }
.dun { border-radius: 2px; border: 1.5px solid var(--ink); box-shadow: 3px 3px 0 rgba(29,43,69,.18); }
.dun h4 { font: 400 22px/1 var(--hand); }
.dun.front { border-width: 2px; }
.label { font-family: var(--sans); }
/* progress bars are rulers */
.pencil { height: 12px; border-radius: 0; background: repeating-linear-gradient(90deg, rgba(29,43,69,.45) 0 1px, transparent 1px 7px) bottom / 100% 4px no-repeat, #fbf3d6; box-shadow: inset 0 0 0 1px rgba(29,43,69,.35); }
.pencil i { background: var(--teal); opacity: .9; } .dun.front .pencil i { background: var(--tomato); }
.stub { -webkit-mask: none; border-radius: 2px; border: 1.5px solid var(--ink); font: 400 18px/1 var(--hand); }
.btn { font: 400 24px/1 var(--brush); border-radius: 4px; }
.btn::before { border: 1.5px solid rgba(255,255,255,.55); border-radius: 2px; }
.btn.ghost { border: 1.5px solid var(--ink); box-shadow: 3px 3px 0 rgba(29,43,69,.18); }
/* spec card instead of a polaroid; tracing-paper notes */
.polaroid { border: 1.5px solid var(--ink); box-shadow: 3px 3px 0 rgba(29,43,69,.18); }
.polaroid .cap { font: 400 13px var(--hand); }
.note { background: rgba(255,255,255,.78); border: 1px solid rgba(29,43,69,.25); box-shadow: 0 4px 10px -4px rgba(29,43,69,.35); font-family: var(--hand); }
.note::after { background: linear-gradient(135deg, rgba(29,43,69,.12) 50%, transparent 50%); }
.tag { border-top-width: 4px; border: 1.5px solid var(--ink); border-top: 5px solid var(--c); box-shadow: 3px 3px 0 rgba(29,43,69,.18); }
/* the raid board is a blueprint */
.raid .page { background: linear-gradient(rgba(255,255,255,.10) 1px, transparent 1px) 0 0 / 100% 18px, linear-gradient(90deg, rgba(255,255,255,.10) 1px, transparent 1px) 0 0 / 18px 100%, #22548e; }
.raid .board svg path { stroke: #fff; stroke-opacity: .75; stroke-width: 2.2; stroke-dasharray: 9 6; }
.raid .mapttl .label { color: #fff; } .raid .mapttl .label b { color: #ffd166; }
.youare { color: #ffd166; font: 400 17px var(--hand); }
.raid .top .party { font: 400 17px var(--hand); }
.seg b { font: 400 18px var(--hand); }
.legend { border: 1.5px solid var(--ink); }
/* the incident report is an inspection sheet with a title block */
.receipt { -webkit-mask: none; border: 1.5px solid var(--ink); box-shadow: 4px 4px 0 rgba(29,43,69,.18); transform: rotate(-.5deg); padding-bottom: 50px;
  background: linear-gradient(var(--grid) 1px, transparent 1px) 0 0 / 100% 12px, linear-gradient(90deg, var(--grid) 1px, transparent 1px) 0 0 / 12px 100%, var(--card); }
.receipt::before { display: none; }
.receipt::after { content: 'GRIMDEEP HOLDINGS   ·   SHEET 4 / 12   ·   CHECKED: THE BOSS'; position: absolute; left: 10px; right: 10px; bottom: 10px; padding: 6px 8px; border: 1.5px solid var(--ink); font: 800 8.5px var(--sans); letter-spacing: .12em; text-align: center; }
.receipt h2 { font: 400 29px/1 var(--brush); }
.receipt .vs { font: 400 16px var(--hand); }
.line b { font: 400 19px var(--hand); }
.total b { font: 400 30px/1 var(--brush); }
.tab { font-family: var(--sans); background: #e4e0d2; border: 1.5px solid rgba(29,43,69,.35); border-bottom: 0; } .tab.on { background: var(--page); }
"""

def make(name, css, labels):
    s = base.replace('</style>', css + '\n</style>', 1)
    for a, b in labels:
        assert a in s, a
        s = s.replace(a, b)
    Path(__file__).with_name(name).write_text(s)

make('mock-office.html', OFFICE, [
    ('Company journal · day 12', 'Inter-office memo · day 12'), ('Field map ·', 'Incident board ·'), ('On the desk', 'In tray'),
    ('<span>Frontier</span>', '<span>Priority</span>'), ('Incident report № 0412', 'Form 27-B · incident report № 0412'), ('MVP: Wendy, 3 KOs', 'Wendy · 3 KOs'),
])
make('mock-draft.html', DRAFT, [
    ('Company journal · day 12', 'Project sheet · day 12'), ('Field map ·', 'Site plan ·'), ('On the desk', 'On the table'),
    ('<span>Frontier</span>', '<span>In progress</span>'), ('Incident report № 0412', 'Inspection report № 0412'), ('MVP: Wendy, 3 KOs', 'Spec: Wendy, 3 KOs'),
])
print('ok')
