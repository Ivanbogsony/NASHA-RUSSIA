using System;
using System.Linq;
using UnityEngine;
using static Orenburg.Trade;
namespace Orenburg
{
    public sealed partial class Game
    {
        void MarketPanel()
        {
            Heading("СВОИ    /    ТЕЛЕФОНЫ");
            Row();if(B("Мои вещи и отклики"))Go("bag");if(B("Перейти к верстаку"))Visit("Верстак");
            if(B("Рынок +30 минут"))Tick(30);End();
            var active=Appointment(s);
            if(active!=null && B("К лавочке    /    "+active.model.name,true))Visit("Лавочка");
            if(pc && s.cash<3000 && s.lastShift<=s.minute && B("Подработка за ПК   +900 ₽   /   2 ч")){if(Shift(s,catalog,rules))Persist();}
            Tag("Поиск по названию",14,pale);string next=Field(query,52);
            if(next!=query){query=next;page=0;}
            Row();
            if(B("По карману",afford)){afford=!afford;page=0;}
            if(B("Диалоги",conversations)){conversations=!conversations;page=0;}
            if(B("Избранное",favorites)){favorites=!favorites;page=0;}
            if(B(new[]{"Сначала знакомые","Сначала дешевле","Сначала новые","Больше скидка"}[sort])){sort=(sort+1)%4;page=0;}
            End();Gap();
            var found=s.lots.Where(p=>p.stage<=1 && (!conversations||p.chat.Count>0) && (!afford||p.price<=s.cash) && (!favorites||p.favorite) && p.model.name.IndexOf(query,StringComparison.OrdinalIgnoreCase)>=0);
            if(sort==1)found=found.OrderBy(p=>p.price);
            if(sort==2)found=found.OrderByDescending(p=>p.id);
            if(sort==3)found=found.OrderBy(p=>(float)p.price/p.model.value);
            int total=found.Count();int last=Math.Max(0,(total-1)/10);page=Math.Min(page,last);
            Row();if(page>0 && B("Назад"))page--;
            Tag("Найдено "+total+"     /     "+(page+1)+" из "+(last+1),16,pale);
            if(page<last && B("Дальше"))page++;
            End();
            foreach(var p in found.Skip(page*10).Take(10))
            {
                if(B((p.favorite?"★   ":"")+p.model.name+"     •     "+Rub(p.price)+"     /     "+rules.districts[p.district]+(p.stage==1?"     Бронь":""))){
                    current=p;bid="";Go("detail");
                }
            }
        }
        void Specs(Lot p)
        {
            var m=p.model;
            Heading(m.name);
            Tag(m.memory+"    /    "+m.chip+"    /    "+m.screen+(m.mah>0?"    /    "+m.mah+" мА·ч":""),16,pale);
            Tag("Рынок исправных    "+Rub(m.value)+"      •      Спрос "+m.demand+"%",17,mint);
        }
        void Detail()
        {
            var p=current;
            if(!Active(s,p) || p.stage>1){Tag("Забрали раньше тебя.");if(B("Другие телефоны"))Go("market");return;}
            Specs(p);Tag(Rub(p.price)+"    /    "+rules.names[p.speaker]+"    /    "+rules.districts[p.district],22,accent,bold);
            Tag(rules.styles[p.style]+" "+Condition(p,rules));
            Row();if(B(p.favorite?"Из избранного":"В избранное"))p.favorite=!p.favorite;
            if(p.patience<=0){Tag("Продавец снял бронь. Выбери другое объявление.",16,accent);End();return;}
            if(p.stage==0 && B("Назначить встречу",true)){
                if(Reserve(s,p)){Persist();Say("Встреча назначена");}else Say("Другой человек уже ждёт или торг закрыт");
            }
            if(p.stage==1 && B("На встречу",true))Visit("Лавочка");
            End();Gap();Tag("Bogsony AI     /     "+Advice(p,rules),16,mint);
            foreach(string msg in p.chat.Skip(Math.Max(0,p.chat.Count-6)))Tag(msg,16,msg.StartsWith("›")?accent:Color.white);
            if(p.stage==0){
                Row();if(B("Что по состоянию?"))Reply(s,p,rules,"Что по состоянию?");
                if(B("Комплект?"))Reply(s,p,rules,"Есть коробка?");
                if(B("Предложить "+Rub(Pct(p.price,90))))Reply(s,p,rules,"За "+Pct(p.price,90)+" заберу");End();
                Tag("Сообщение или цена");bid=Field(bid,140);
                if(B("Отправить")&&bid.Trim()!=""){Reply(s,p,rules,bid);bid="";Persist();}
            }
            else if(B("Отменить встречу")){Cancel(s,p);Persist();}
        }
        void Bag()
        {
            bool bench=screen=="bench";Heading(bench?"ВЕРСТАК":"МОИ ТЕЛЕФОНЫ");
            Tag("Газява и Хрумка × "+s.snacks+"   •   Скидка × "+s.coupon+"   •   Курьер × "+s.ride+"   •   Медиаторы × "+s.bonus,15,mint);
            if(s.slippers)Tag("Легендарные тапочки Гамлета",17,accent);
            if(!bench && B("Открыть рынок"))Go("market");
            if(!s.lots.Any(l=>l.stage>=2 && l.stage<5))Tag("Пока пусто. Договорись с продавцом и забери телефон во дворе.");
            foreach(var p in s.lots.Where(l=>l.stage>=2 && l.stage<=4).ToArray()){
                Gap();Tag(p.model.name+"    /    Вложено "+Rub(p.paid+p.spent),20,accent,bold);
                if(p.stage==2){
                    Row();
                    if(p.part==1)Tag("Заказ в пути, ещё "+(p.eta-s.seconds)+" с");
                    if(p.part==2 && B("К ПВЗ",true))Warp(3);
                    if(B(p.part==3?"Сборка, шаг "+(p.work+1)+" / 10":"Диагностика и ремонт")){
                        current=p;toolID=0;
                        if(bench || Nearest()=="Верстак")Go("fix");
                        else {Visit("Верстак");Go("fix");}
                    }
                    if(p.part==0 && B("Выставить",true)){PrepareAd(p);}
                    End();
                }else if(B(p.stage==4?"К покупателю":(!Live(s,p)?"Ждём отклика":"Ответ от "+rules.names[p.buyer]),true)){
                    current=p;
                    if(p.stage==4)Visit("Лавочка");else Go("inbox");
                }
            }
        }
        void PrepareAd(Lot p){
            current=p;bid=(p.ask>0?p.ask:Value(rules,p)).ToString();honest=p.disclosed;
            description=p.text==""?"Проверка на месте. Встреча у подъезда.":p.text;Go("ad");
        }
        void CheckPhone()
        {
            var p=current;
            bool buying=screen=="inspect";
            if(!buying && p.part==3){RepairPanel(p);return;}
            Tag("Повернуть телефон",15,pale);angle=GUILayout.HorizontalSlider(angle,-180,180);
            Specs(p);
            if(buying)Tag("Продавец просит "+Rub(p.price),19,accent,bold);
            else Tag("Вложено "+Rub(p.paid+p.spent),19,accent,bold);
            if(B("Полная проверка"))Scan(s,p,6);
            for(int j=0;j<3;j++){
                Row();
                for(int i=j*2;i<j*2+2;i++){
                    string label=rules.checks[i];
                    if((p.tests & (1<<i))!=0)label+="   /   "+(i==p.fault?"Дефект":(i==1?p.health+"%":"OK"));
                    if(B(label))Scan(s,p,i);
                }End();
            }
            if(Known(p))Tag(rules.faults[p.fault]+"     •     Деталь от "+Rub(Cost(rules,p,1)),19,accent);
            else if(p.tests==63)Tag("Проверка пройдена",18,mint);
            if(buying){
                if(Known(p)&&!p.discount && B("Попросить скидку за дефект"))Rebate(s,p);
                Row();
                if(B("Купить за "+Rub(p.price),true)){
                    if(Buy(s,p,catalog,rules)){Persist();Go("bag");Say("Телефон куплен. Открой диагностику для ремонта.");}
                    else Say("Не хватает денег");
                }
                if(B("Отказаться")){Cancel(s,p);Persist();Go("world");}
                End();
            }else{
                if(Known(p))OrderPanel(p);
                if(p.part==0 && B("Выставить объявление",true))PrepareAd(p);
            }
        }
        void TradePanel()
        {
            var p=current;
            Specs(p);Tag("Покупка и ремонт    "+Rub(p.paid+p.spent),17,pale);
            if(screen=="ad"){
                Tag("Оценка "+Rub(Value(rules,p))+"   •   Спрос "+p.model.demand+"/100",17,mint);
                Tag("Сколько просишь, ₽");bid=Field(bid,7);Tag("Описание");description=Field(description,145);
                if(B(honest?"Укажу состояние и ремонт":"О ремонте и дефектах умолчу",honest))honest=!honest;
                if(B("Опубликовать",true)){
                    if(int.TryParse(bid,out int ask) && Post(s,p,rules,ask,honest,description)){Persist();Go("inbox");}
                    else Say("Допустимая цена от 50 до 5 000 000 ₽");
                }
            }else if(screen=="inbox"){
                Tag("В объявлении    "+Rub(p.ask));Tag(p.text,16,pale);
                Tag("Просмотров "+p.views+"    •    Откликов "+p.wave,17,mint);
                if(p.response>0)Tag("Торг. Покупатель думает, ещё "+(p.response-s.seconds)+" с");
                else if(High(p))Tag("Слишком дорого. Ориентир "+Rub(p.ceiling)+". Попробуй снизить цену.",18,accent);
                else if(!Live(s,p))Tag("Проверка спроса через "+(p.ready-s.seconds)+" с. Можешь заняться другими делами.");
                else {
                    Tag(BuyerNote(p),17,pale);
                    Tag(rules.names[p.buyer]+"    /    «За "+Rub(p.offer)+" заберу прямо сейчас»",21,accent);
                    Tag("Ждёт "+(p.expires-s.seconds)+" с   •   После расходов "+Rub(p.offer-p.paid-p.spent));
                    if(B("Договориться о встрече",true)){
                        if(Meet(s,p)){Persist();Go("world");Say("Покупатель ждёт у лавочки");}
                        else Say("Сначала заверши текущую встречу");
                    }
                    Row();
                    if(!p.haggled && p.ask>p.offer && B("Попросить больше")){Counter(s,p);Persist();}
                    if(B("Ждать другого")){PassBuyer(s,p);Persist();}End();
                }
                Row();if(B("Изменить"))PrepareAd(p);
                if(B("Снять")){Withdraw(s,p);Persist();Go("bag");}End();
            }else{
                Tag(Misled(p)?"При проверке нашлись несоответствия. Покупатель снижает цену.":"Проверка закончена. Покупатель готов рассчитаться.",18,pale);
                int price=FinalBid(p);
                Tag("К получению "+Rub(price)+"     •     Чистыми "+Rub(price-p.paid-p.spent),20,mint);
                if(B("Передать телефон и получить деньги",true) && Sell(s,p)){
                    if(s.cash>=rules.target)s.achieved=true;
                    Tick(10);Persist();Go("stats");Say("Сделка закрыта");
                }
                if(B("Оставить себе")){Cancel(s,p);Withdraw(s,p);Persist();Go("bag");}
            }
        }
    }
}
