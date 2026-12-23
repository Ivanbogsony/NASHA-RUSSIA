# Добавление игрового действия

Ввод и реплики живут в клиенте. Переход проверяется общей функцией Trade. В качестве шаблона используй существующий метод Rebate в Deals.cs. Сначала проверь Active, этап сделки, местоположение и наличие денег. Затем измени состояние одной операцией. Добавь новый метод только в отмеченный блок. Если расширяешь синтаксис, обнови Tools/compile_rules.py.

Минимальный сценарий для Tools/scenarios.js проверяет действие дважды.

```js
const example=Start(c,r,56,'Иван',1)
const first=example.lots[0]
assert.ok(Reserve(example,first))
assert.ok(!Reserve(example,first))
assert.equal(example.cash,r.initial)
```

Повтори то же в Assets/Tests/Editor/DealChecks.cs. Проверь результат после сериализации, а также отказ, если игрок ушёл с места встречи.
