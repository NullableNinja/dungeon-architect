"""Build the offline review copy with the Python standard library."""
from pathlib import Path
from html import escape
root=Path(__file__).parent
page="""<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Foldhaven • Mobile study</title>
<style>*{box-sizing:border-box}body{margin:0;background:#191f29;color:#ffedc2;font:600 14px system-ui}nav{display:flex;height:52px;align-items:center;justify-content:center;gap:8px}button{color:inherit;background:none;font:inherit;cursor:pointer;border:none;border-radius:12px;padding:0 16px;min-height:44px}button[aria-pressed=true]{background:#ffcb65;color:#302528}iframe{width:100%;height:calc(100vh - 52px);height:calc(100dvh - 52px);border:none;display:block}iframe[hidden]{display:none}</style>
<nav><button aria-pressed=true onclick="view(0)">B · Town</button><button aria-pressed=false onclick="view(1)">A · Night shift</button></nav>"""
for i,key in enumerate(['town','board']):
    raw=(root/(key+'.html')).read_text()
    if not i:
        raw=raw.replace("case 'defense':","case 'defense':if(regionName==='Fungal Caverns'){parent.view(1);break}")
    else:
        raw=raw.replace('location.reload()', 'parent.resetBoard()')
    page+=f'<iframe title="{key}" {"hidden" if i else ""} srcdoc="{escape(raw)}"></iframe>'
page+="""<script>
const framesList=document.querySelectorAll('iframe')
function view(n){
 if(!n && framesList[1].contentWindow.stopAuto) framesList[1].contentWindow.stopAuto()
 framesList.forEach((f,i)=>f.hidden=i!==n)
 document.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
}
function resetBoard(){const f=framesList[1];f.srcdoc=f.srcdoc}
</script></html>"""
(root/'Foldhaven.html').write_text(page)
