"""Упаковка проверенной главы. Не изменяет исходные файлы или пользовательские сохранения."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import shutil,sys,os
root=Path(__file__).resolve().parents[1]
os.chdir(root)
dest=Path(sys.argv[1] if len(sys.argv)>1 else '../Release').resolve()
dest.mkdir(parents=True,exist_ok=True)
if not (root/'Builds/NashaRasha-0.1.html').is_file():raise SystemExit('Запусти Tools/check_all.py')
items=list(root.glob('*.md'))+[root/'.gitignore',root/'Builds/NashaRasha-0.1.html']
for folder in ('Assets','Packages','ProjectSettings','Tools','Docs','AI_MEMORY','Offline'):
    for path in (root/folder).rglob('*'):
        if path.is_file() and not set(path.parts)&{'__pycache__','obj','bin','.git'} and path.suffix not in {'.pyc','.tmp','.bak','.suo'}:
            items.append(path)
out=dest/'NR-0.1.1.zip'
with ZipFile(out,'w',ZIP_DEFLATED,compresslevel=8) as z:
    for path in sorted(items):
        z.write(path,'NR/'+path.relative_to(root).as_posix())
with ZipFile(out) as z:
    assert z.testzip()==None and len(z.namelist())==len(set(z.namelist()))
    assert not any('General/' in x or x.endswith('.xlsx') for x in z.namelist())
    assert len([n for n in z.namelist() if '/AI_MEMORY/' in n])==17
    print(len(z.namelist()),'files')
