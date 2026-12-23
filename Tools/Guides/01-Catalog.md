# Обновление каталога

Когда приходит новая таблица, выбери источник «Телефоны» и источник «Запчасти». Вызови import_catalog.py с --out Builds/Candidate.json по шаблону из DATA_FORMATS.md. Для проверки одного производителя используй следующий фрагмент из корня проекта.

```python
import json
from pathlib import Path
src = json.loads(Path("Builds/Candidate.json").read_text(encoding="utf-8"))
models = [m for m in src["models"] if m["brand"] == "Sony"]
print(len(models), min(m["value"] for m in models), max(m["value"] for m in models))
```

Проверь отсутствие повторов code и наличие стартовой модели. Сохрани предыдущий каталог в истории. После замены запусти python3 Tools/check_all.py. Загрузи старую партию и убедись, что цена ранее купленного экземпляра осталась прежней.
