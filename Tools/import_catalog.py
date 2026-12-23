"""Проверка и упаковка игрового каталога. Не запускает макросы и формулы."""
import argparse, csv, json, re, hashlib, collections
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(path,sheet,skip):
    if path.suffix=='.xlsx':
        import openpyxl
        w=openpyxl.load_workbook(path,read_only=True,data_only=True,keep_links=False)
        yield from w[sheet].iter_rows(min_row=skip+1,values_only=True)
        w.close()
    elif path.suffix=='.csv':
        with path.open(encoding='utf-8-sig',newline='') as f:
            yield from list(csv.reader(f))[skip:]
    elif path.suffix=='.json':
        yield from json.loads(path.read_text(encoding="utf-8-sig"))
    else: raise ValueError(path)
def key(s):return re.sub(r'[^a-z0-9а-я]+',' ',s.lower()).strip()
def parse(src,parts):
    rows=[]; prices=collections.defaultdict(list); totals=collections.Counter()
    for b,g,n,p,*_ in read(parts,"Запчасти",3):
        if not b or not n or not p: continue
        prices[b.lower()].append((g,' '+key(n)+' ',int(p)))
        totals['parts']+=1
    for b,n,q,s,v,new,_,mem,cpu,screen,mah,*other in read(src,'Телефоны',2):
        totals['source']+=1
        if not v: continue
        assert n and 0<int(v)<10000000 and 0<=float(q)<=1
        # Используем только целую последовательность слов. Это ориентир цены, не гарантия совместимости.
        part=[0]*6
        model=key(n).removeprefix(key(b)+' ')
        for g,desc,p in prices[b.lower()]:
            if len(model)<3 or (' '+model+' ') not in desc: continue
            idx={'Дисплеи':0,'Аккумуляторы':1,'Камеры':2,'Задние крышки':3,'Динамики':4,'Шлейфы':5}.get(g)
            if idx is not None and 0<p<=int(v)*1.3:part[idx]=min(part[idx] or p,p)
        if any(part):totals['withPart']+=1
        rows.append(dict(code=hashlib.sha256(n.encode()).hexdigest()[:12],brand=b,name=n,value=int(v),demand=round(100*float(q)),memory=mem or '—',chip=cpu or '—',screen=screen or '—',mah=int(mah or 0),parts=part))
    assert len({r['code'] for r in rows})==len(rows)>=120
    totals['eligible']=len(rows)
    return dict(models=rows,stats=dict(totals))
if __name__=='__main__':
    a=argparse.ArgumentParser()
    a.add_argument('phones',type=Path);a.add_argument('parts',type=Path)
    a.add_argument('--out',type=Path,default=ROOT/'Assets/Resources/Catalog.json')
    args=a.parse_args(); db=parse(args.phones,args.parts)
    temp=args.out.with_suffix('.tmp')
    temp.write_text(json.dumps(db,ensure_ascii=False,separators=(',',':')),encoding='utf8')
    temp.replace(args.out);print(db['stats'])
