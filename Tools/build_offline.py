"""Автономный файл. Все ресурсы локальные. Браузеру не нужны порты и серверы."""
from pathlib import Path
import base64, json, sys, re
from compile_rules import compile_logic
root=Path(__file__).resolve().parents[1]
src=root/'Offline'
res=root/'Assets/Resources'
def read(p):return p.read_text(encoding='utf8')
def encode(f):return base64.b64encode(f.read_bytes()).decode('ascii')
def pack(p):return json.dumps(p,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
def build(dest):
    generated=compile_logic()
    (src/'core.js').write_text(generated,encoding='utf8')
    data={name.lower():pack(json.loads(read(res/(name+'.json')))) for name in ['Layout','Rules','Catalog']}
    data['mesh']=encode(res/'World.bytes')
    data.update(sun=encode(res/'Sun.bytes'),street=encode(res/'Street.mp3'),music=encode(res/'Chase.mp3'))
    data['fonts']=''.join('@font-face{font-family:'+name+';font-weight:'+w+';font-display:swap;src:url(data:font/ttf;base64,'+encode(res/f'{name}_{w}{desc}.ttf')+') format("truetype")}' for name,w,desc in [('Oswald','700','Bold'),('Inter','400','Regular'),('Inter','700','Bold')])
    data['style']=read(src/'style.css')+'\n.load:not(.splash .load):after{display:none}'
    for name in ('vert','frag'):data[name]=pack(read(src/('world.'+name)))
    for name in ('core','app','ui','renderer','district'):data[name]=read(src/(name+'.js'))
    data['jpg']=pack({key:encode(src/'fallback'/(key+'.jpg')) for key in ['menu','home','meeting']})
    html=re.sub('@@([a-z]+)@@',lambda m:data[m[1]],read(src/'index.tpl'))
    assert html.count('</script>')==1 and '@@' not in html
    assert not re.search(r'(src|href)=[\'"]https?://|\bfetch\(|\bXMLHttpRequest\b',html)
    licenses='\n'.join(read(root/'Docs'/('OFL-'+x+'.txt')) for x in ('oswald','inter'))
    html=html.replace('</head>','<!--\n'+licenses.replace('--','—')+'\n-->\n</head>')
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(html,encoding='utf8')
    print(dest,dest.stat().st_size)
if __name__=='__main__':build(Path(sys.argv[1]) if len(sys.argv)>1 else root/'Builds/NR-0.2.html')
