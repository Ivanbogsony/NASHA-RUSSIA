using System;
namespace Orenburg
{
    public static partial class Trade
    {
        // @logic
        public static string Condition(Lot p,Rules r)
        {
            if(p.admitted && p.fault>=0) return r.faults[p.fault]+". Остальное работает.";
            return p.style%2==0 ? "Всё работает, можно проверить." : "Вроде без проблем. В ремонте не был.";
        }
        public static string Reply(Run s,Lot p,Rules r,string line)
        {
            if (!Active(s,p) || p.stage>1) return "Уже продано.";
            if(p.patience<=0) return "Больше не торгуюсь.";
            string t=line.Trim().ToLowerInvariant();
            if(t.Length==0 || t.Length>160) return "Напиши покороче.";
            p.chat.Add("› "+line);
            int bid=0;
            string digits="0123456789";
            foreach (var ch in t.Replace(" ","").ToCharArray())
            {
                int digit=digits.IndexOf(ch);
                if(digit>=0 && bid<1000000) bid=bid*10+digit;
                else if(bid>0) break;
            }
            if (bid>0 && bid<500 && (t.Contains("тыс") || t.Contains("к") || t.Contains("000"))) bid*=1000;
            string a=p.style==0 ? "Да, ещё продаю. Если сегодня, обсудим цену." : "Здравствуйте! Пока в продаже. Что интересует?";
            if (t.Contains("обмен")) a="Только деньги. Меняю телефон на квартплату.";
            else if(t.Contains("комплект") || t.Contains("короб") || t.Contains("документ")) a=p.boxed ? "Есть коробка и чек, кабель тоже отдам." : "Только телефон. Коробка потерялась при переезде.";
            else if(t.Contains("фото")) a="Фото в объявлении. Лучше проверь всё сам на месте.";
            else if(t.Contains("сост") || t.Contains("ремонт") || t.Contains("дефект") || t.Contains("батар") || t.Contains("экран") || t.Contains("аккум")) a=Condition(p,r);
            else if (bid>=50 && p.stage==0)
            {
                if(bid>=p.floor)
                {
                    p.price=Math.Min(p.price,bid);
                    a="Договорились на "+p.price+" ₽. Когда подъедешь?";
                }
                else
                {
                    p.patience--;
                    p.price=Math.Min(p.price,Math.Max(p.floor,Pct(p.price,97)));
                    a=p.patience==0 ? "Всё, передумал. Удачи." : "Маловато. За "+p.price+" ₽ отдам сегодня.";
                }
            }
            else if(t.Contains("встрет") || t.Contains("приед") || t.Contains("где") || t.Contains("адрес")) a="Я рядом. Подтверди встречу, выйду к лавочке у подъезда.";
            else if(t.Contains("торг") || t.Contains("скин") || t.Contains("цен")) a="Предлагай цену в рублях. Только без обмена.";
            p.chat.Add(a);
            return a;
        }
        public static string Advice(Lot p,Rules r)
        {
            string start=p.model.brand=="Sony" ? "Xperia! Сердце говорит «бери», а кошелёк просит диагностику. " : "Даже у идеального с виду телефона бывают сюрпризы. ";
            if(Known(p)) return start+"За деталь по полной цене отдашь "+Cost(r,p,2)+" ₽. Сначала пересчитай маржу.";
            if(p.price>=p.model.value) return start+"На старте цена уже не ниже рынка. Попробуй торг.";
            return start+"До расходов запас "+(p.model.value-p.price)+" ₽. Проверь аккумулятор, камеру и дисплей.";
        }
        // @end
    }
}
