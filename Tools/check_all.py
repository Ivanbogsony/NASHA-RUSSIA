"""Запуск из любой директории. Без Unity и без сетевых обращений."""
from pathlib import Path
import sys,subprocess
root=Path(__file__).resolve().parents[1]
for command in [[sys.executable,'Tools/build_offline.py'],[sys.executable,'Tools/audit.py'],['node','Tools/test.cjs'],['node','Tools/test_ui.cjs']]:
    subprocess.run(command,check=True,cwd=root)
