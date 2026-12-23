using System.Text.Json;
using Orenburg;
using static Orenburg.Trade;

var options = new JsonSerializerOptions { IncludeFields=true };
T Read<T>(string name) => JsonSerializer.Deserialize<T>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory,name+".json")),options);
void Check(bool ok,string message) { if(!ok)throw new InvalidOperationException(message); }
var db=Read<Catalog>("Catalog");
var rules=Read<Rules>("Rules");
var layout=Read<Layout>("Layout");
var s=Start(db,rules,56,"Иван",1);
Check(Free(s,layout,s.x,s.z) && !Free(s,layout,2,2.4f),"Границы комнаты");
var p=s.lots[0];
Reply(s,p,rules,"За 5800 заберу");
Check(Reserve(s,p)&&!Buy(s,p,db,rules),"Встреча обязательна");
Door(s);
Check(Scan(s,p,1)&&Known(p)&&Rebate(s,p)&&Buy(s,p,db,rules),"Осмотр и покупка");
Check(!Buy(s,p,db,rules)&&!Repair(s,p,rules,2),"Нет второй покупки или ремонта во дворе");
Door(s);
Check(Repair(s,p,rules,2)&&Post(s,p,rules,10400,true,"Проверяйте"),"Верстак");
Advance(s,db,rules,40);
Check(Meet(s,p),"Отклик");
s=JsonSerializer.Deserialize<Run>(JsonSerializer.Serialize(s,options),options);
Door(s); p=Appointment(s);
Check(Sell(s,p)&&!Sell(s,p)&&s.cash==19350&&s.profit==4350,"Итог");
Console.WriteLine("OK   5 100 + 950 → 10 400. Итог 19 350 ₽.");
