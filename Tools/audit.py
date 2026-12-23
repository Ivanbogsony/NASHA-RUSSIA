"""Локальная структурная проверка ссылок, данных, модели и сгенерированных файлов."""
from pathlib import Path
import struct,os,sys,hashlib,re,json,collections
from compile_rules import compile_logic
root=Path(__file__).resolve().parents[1]
os.chdir(root)
def load(p):return json.loads(Path(p).read_text(encoding="utf-8"))
def text(p):return Path(p).read_text(encoding="utf-8")
def data(name):return load('Assets/Resources/'+name+'.json')
metas=list(Path('Assets').rglob('*.meta'));codes={}
for meta in metas:
    identifier=re.search('guid: ([0-9a-f]{32})',text(meta))[1]
    assert identifier not in codes,meta
    codes[identifier]=meta.with_suffix('')
    assert codes[identifier].exists(),meta
for p in Path('Assets').rglob('*'):
    if p.suffix!='.meta':assert Path(str(p)+'.meta').exists(),p
for p,target in [('Assets/Scenes/Start.unity','Assets/Scripts/Game.cs'),('ProjectSettings/EditorBuildSettings.asset','Assets/Scenes/Start.unity')]:
    guid=re.search('guid: ([0-9a-f]{32})',text(p))[1]
    assert codes[guid].as_posix()==target
deps=load('Packages/manifest.json')['dependencies']
assert deps and all(n.startswith('com.unity.modules.') and v=='1.0.0' for n,v in deps.items())
for p in Path('Assets').rglob('*'):
    if p.suffix in ('.cs','.shader','.asset','.unity','.asmdef'):
        assert not any(x in text(p) for x in ('Rendering.Universal','com.unity.render-pipelines','SetupURP','UniversalRendererData')),p
assert not Path('Packages/packages-lock.json').exists() or 'com.unity.render-pipelines.' not in text('Packages/packages-lock.json')
models=data('Catalog')['models'];rules=data('Rules')
assert len(models)>=120 and len(set(p['code'] for p in models))==len(models)
assert all(isinstance(p['value'],int) and p['value']>0 and len(p['parts'])==6 and 0<=p['demand']<=100 for p in models)
assert sum(rules['weights'])==100 and len(rules['low'])==len(rules['high'])==len(rules['weights'])
assert rules['slots']>=100 and rules['favorites'][0]==rules['starter']
assert any(m['name']==rules['starter'] for m in models)
assert all(len(rules[x])==6 for x in ('parts','faults','checks','repairPercent','loss'))
groups=data('Layout')['groups'];buf=Path('Assets/Resources/World.bytes').read_bytes()
assert [g['name'] for g in groups]==['flat','yard','guest','bus','walker','hamlet','auto','birds','mel']
off=0
for g in groups:
    assert g['count']%3==0 and g['first']==off
    off+=g['count']
assert off*10==len(buf)
assert text('Offline/core.js')==compile_logic()
resources={p.stem for p in Path('Assets/Resources').iterdir() if p.suffix!='.meta'}
for filename in Path('Assets').rglob('*.cs'):
    source=text(filename)
    for name in re.findall(r'Resources\.Load<\w+>\("([^"]+)"\)',source):
        assert name in resources or name=='DataSet',(filename,name)
    stripped=re.sub(r'"(?:[^"\\]|\\.)*"|//[^\n]*','',source)
    stack=[]
    for ch in stripped:
        if ch in '({[':stack.append(ch)
        if ch in ')}]':assert stack.pop()=='({['[')}]'.index(ch)],filename
    assert not stack,filename
print('OK',len(metas),'asset IDs,',len(models),'models,',len({p['brand'] for p in models}),'brands,',off//3,'triangles, source/resource references')
