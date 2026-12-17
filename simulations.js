(() => {
  'use strict';
  const nf=new Intl.NumberFormat('uk-UA',{maximumFractionDigits:3});
  const fmt=x=>nf.format(x);
  const py=x=>typeof x==='string'?JSON.stringify(x):JSON.stringify(x);
  const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node};
  const css=' .pl-sim{border:1px solid #d5e0ee;border-radius:12px;padding:12px;margin:14px 0;background:#f4f8fc;color:#142b40;overflow:hidden}.pl-sim h3{font-size:1.07rem;margin:0 0 7px}.pl-sim p{margin:.55em 0}.pl-sim form{display:grid;gap:9px;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));align-items:end}.pl-sim label{display:grid;gap:4px;font-size:.96rem}.pl-sim input,.pl-sim select,.pl-sim textarea{box-sizing:border-box;min-width:0;width:100%;padding:8px;border:1px solid #8da7be;background:#fff;color:#142b40;border-radius:7px;font:inherit}.pl-sim button{border:1px solid #7591ac;border-radius:7px;padding:7px 10px;background:#fff;color:#173d62;font:inherit;min-height:38px;cursor:pointer}.pl-sim button:focus-visible,.pl-sim input:focus-visible,.pl-sim select:focus-visible{outline:2px solid #215bbb;outline-offset:1px}.pl-sim .s-actions{display:flex;gap:6px;flex-wrap:wrap;grid-column:1/-1}.pl-sim .s-status{font-weight:600;white-space:pre-wrap;overflow-wrap:anywhere}.pl-sim .s-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7rem),1fr));gap:4px;padding:0;list-style:none;margin:.5em 0}.pl-sim .s-grid li{border-radius:6px;padding:5px 6px;background:#e4edf6;overflow-wrap:anywhere}.pl-sim .s-grid li[data-s="ok"]{background:#dbf2e4}.pl-sim .s-grid li[data-s="skip"]{background:#fff0cf}.pl-sim .s-grid li[data-s="stop"]{background:#fbe2e3}.pl-sim pre{margin:.4em 0;max-width:100%;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:4;background:#e8f0f8;color:#142b40;padding:8px;border-radius:6px}.pl-sim .s-road{width:100%;display:block;min-height:110px;margin:.25em 0}.pl-sim details>summary{cursor:pointer;font-weight:600}.pl-sim .s-inactive{color:#4c6278}';
  function styles(){if(!document.getElementById('pl-sim-style')){const s=el('style',css);s.id='pl-sim-style';document.head.append(s)}}
  const num=(name,value,min,max,step=1)=>({name,value,type:'number',min,max,step});
  const str=(name,value)=>({name,value,type:'text'});
  const select=(name,value,options)=>({name,value,options});
  function numberList(raw,{lo=-10000,hi=10000}={}){
    const items=String(raw).trim().split(/[\s,;]+/).filter(Boolean);
    if(!items.length||items.length>24||items.some(s=>!/^[-+]?\d+$/.test(s)||Number(s)<lo||Number(s)>hi))throw Error('Введи від 1 до 24 цілих чисел від '+lo+' до '+hi+' через пробіл або кому.');
    return items.map(Number);
  }
  const variants=v=>v.map(xs=>xs.join(' '));
  const o=(output,code,rows=[],visual=null)=>({output,code,rows,visual});
  const card=(title,help,fields,run,extra={})=>({title,help,fields,run,...extra});
  const one=(name,details,status='ok')=>[String(name),String(details),status];
  const B={
    'clean-linear-print':[card('Три команди print','Зміни ім’я та простеж порядок трьох рядків.',[str('Ім’я','Оля')],([name])=>o('Вітаю!\n'+name+'\nГарного дня!','print("Вітаю!")\nprint('+py(name)+')\nprint("Гарного дня!")',[one(1,'Вітаю!'),one(2,name),one(3,'Гарного дня!')]))],
    'clean-linear-time':[card('Переводимо секунди у хвилини','// 60 знаходить кількість цілих хвилин, % 60 залишає решту секунд.',[num('Секунди',125,0,999999)],([s])=>o(Math.floor(s/60)+' хв '+s%60+' с','seconds = '+s+'\nminutes = seconds // 60\nrest = seconds % 60\nprint(minutes, "хв", rest, "с")',[one('Хвилини',Math.floor(s/60)),one('Решта секунд',s%60)]))],
    'clean-linear-cylinder':[card('Об’єм циліндра','Зміни радіус r або висоту h: циліндр і розрахунок оновляться одразу. Радіус іде від центра до краю, а висота — від однієї основи до іншої.',[num('Радіус, м',2,0.1,100,.1),num('Висота, м',5,0.1,100,.1)],([r,h])=>{
      const area=Math.PI*r**2, volume=(area*h).toFixed(2);
      return o(volume+' м³',`from math import pi
r = ${r}
h = ${h}
base_area = pi * r**2
volume = base_area * h
print(f"{volume:.2f} м³")`,
        [one('Площа основи',`π · ${fmt(r)}² ≈ ${fmt(area)} м²`),one('Об’єм',`площа основи · ${fmt(h)} ≈ ${volume} м³`)],(stage)=>cylinderGraphic(r,h,stage));
    },{live:true,challenge:'Подвой висоту, не змінюючи радіуса. Потім скинь модель і подвой лише радіус. У скільки разів змінюється об’єм у кожному випадку?'})],
    'd06':[card('Вимірювання у циклі for','Зміни розмір range. Нумерація i починається з нуля, тому учень бачить i + 1.',[num('Кількість вимірювань',5,0,20)],([n])=>{const rows=Array.from({length:n},(_,i)=>one('i = '+i,'Вимірювання '+(i+1)));return o([...rows.map(x=>x[1]),'Готово'].join('\n'),'for i in range('+n+'):\n    print("Вимірювання", i + 1)\nprint("Готово")',rows)})],
    'd07':[card('Зворотний відлік: while','Поки steps > 0, тіло циклу віднімає 1.',[num('Початкове steps',3,0,20)],([n])=>o('0','steps = '+n+'\nwhile steps > 0:\n    steps -= 1\nprint(steps)',[...Array.from({length:n},(_,i)=>one('Крок '+(i+1),n-i+' → '+(n-i-1))),one('steps > 0','Хибно, цикл завершився','stop')]))],
    'v32event':[card('Консоль команд','Розділи команди комами. Після першого «вихід» інші команди ігноруються; без виходу Python чекає нового введення.',[str('Команди','старт, стан, вихід, тест')],([s])=>{const vals=s.split(',').map(x=>x.trim()).slice(0,16);let end=false;const rows=vals.map(x=>end?one(x,'Не прочитано','skip'):x==='вихід'?(end=true,one(x,'break','stop')):one(x||'Порожній рядок','Прийнято'));return o([...rows.filter(x=>x[2]==='ok').map(x=>x[1]),end?'Сеанс завершено':'Очікується наступна команда'].join('\n'),'while True:\n    command = input()\n    if command == "вихід":\n        break\n    print("Прийнято")\nprint("Сеанс завершено")',rows)})],
    'd07bc':[card('Три спроби введення PIN','У цій навчальній моделі PIN «0427». Збережи нуль на початку. Подай рівно три спроби через кому.',[str('Три спроби','0000, 0427, 1111')],([s])=>{const vals=s.split(',').map(x=>x.trim());if(vals.length!==3)throw Error('Введи три спроби через кому.');let ok=false;const rows=vals.map((x,i)=>ok?one('Спроба '+(i+1),'Не знадобилась','skip'):x==='0427'?(ok=true,one('Спроба '+(i+1),'Доступ дозволено','stop')):one('Спроба '+(i+1),'Неправильний PIN'));return o([...rows.filter(x=>x[2]!=='skip').map(x=>x[1]),ok?'Меню операцій':'Доступ заблоковано'].join('\n'),'ok = False\nfor attempt in range(3):\n    pin = input()\n    if pin == "0427":\n        ok = True\n        print("Доступ дозволено")\n        break\n    print("Неправильний PIN")\nif ok:\n    print("Меню операцій")\nelse:\n    print("Доступ заблоковано")',rows)})],
    'd07cont':[card('Хто ще не відповів?','Цикл переглядає номери 1–6. Зміни номери тих, хто вже відповів.',[str('Вже відповіли','2 5')],([s])=>{const v=numberList(s,{lo:1,hi:6});const rows=Array.from({length:6},(_,i)=>v.includes(i+1)?one(i+1,'continue','skip'):one(i+1,'Викликати учня №'+(i+1)));return o([...rows.filter(x=>x[2]==='ok').map(x=>x[1]),'Опитування завершено'].join('\n'),'for number in range(1, 7):\n    if '+v.map(x=>'number == '+x).join(' or ')+':\n        continue\n    print("Викликати учня №", number, sep="")\nprint("Опитування завершено")',rows)})],
    'd07mix':[card('Каса: підсумок покупки','Пиши цілі ціни або слова «скасувати» й «оплатити» через кому. Команда «скасувати» пропускає поточне введення, а не попередню ціну.',[str('Події каси','45, скасувати, 15, оплатити, 80')],([s])=>{let total=0,done=false;const rows=s.split(',').map(x=>x.trim()).slice(0,24).map(x=>{if(done)return one(x,'Не прочитано','skip');if(x==='оплатити'){done=true;return one(x,'break','stop')}if(x==='скасувати')return one(x,'continue','skip');if(!/^[+-]?\d{1,6}$/.test(x))throw Error('Використай цілі ціни або одну з двох указаних команд.');total+=Number(x);return one(x,'Сума: '+total)});return o(done?'До сплати: '+total:'Каса чекає на команду «оплатити». Поточна сума: '+total,'total = 0\nwhile True:\n    value = input()\n    if value == "оплатити":\n        break\n    if value == "скасувати":\n        continue\n    total += int(value)\nprint("До сплати:", total)',rows)})],
    'v41format':[card('Звіт про рейс: чотири записи','Змінюй відстань і номер рейсу. .2f показує два знаки після крапки, 03d доповнює номер нулями до трьох цифр.',[num('Кілометри',7.5,0,99999,.1),num('Номер рейсу',7,0,999)],([d,n])=>{let raw=Number.isInteger(d)?d.toFixed(1):String(d);return o(['Відстань: '+raw+' км','Відстань: '+raw+' км','Відстань: '+d.toFixed(2)+' км','Відстань: '+d.toFixed(2)+' км','Рейс №'+String(n).padStart(3,'0')].join('\n'),'distance = '+raw+'\nprint("Відстань:", distance, "км")\nprint("Відстань: " + str(distance) + " км")\nprint("Відстань: {:.2f} км".format(distance))\nprint(f"Відстань: {distance:.2f} км")\nprint(f"Рейс №{'+n+':03d}")')})]
  };
  for(const type of ['if','else','elif']){
    B['clean-'+type]=[card('Температура: яка гілка?','Перед запуском передбач, що програма виведе. Перевір межі 0 °C та 20 °C.',[num('Температура, °C',type==='if'?-3:type==='else'?0:18,-80,60)],([t])=>{
      const before='temperature = '+t+'\nif temperature < 0:\n    print("Мороз")';
      const t1=t<0;
      const tail=type==='if'?'':type==='else'?'\nelse:\n    print("Без морозу")':'\nelif temperature < 20:\n    print("Прохолодно")\nelse:\n    print("Тепло")';
      const value=t1?'Мороз':type==='if'?'':type==='else'?'Без морозу':t<20?'Прохолодно':'Тепло';
      const rows=[one('temperature < 0',t1?'Істина':'Хибно',t1?'ok':'skip')];
      if(!t1&&type==='elif')rows.push(one('temperature < 20',t<20?'Істина':'Хибно',t<20?'ok':'skip'));
      const finish=type==='if'?'Вимір завершено':'';
      if(finish)rows.push(one('Після умови',finish));
      return o([value,finish].filter(Boolean).join('\n'),before+tail+(finish?'\nprint("'+finish+'")':''),rows)
    })];
  }

  function rail(mode){
    const isBreak=mode==='break',mix=mode==='mix';
    const fields=[];
    if(!isBreak)fields.push(str('Станції без зупинки','3 6 8'));
    if(isBreak||mix)fields.push(num('Номер заблокованої станції (0 — немає)',9,0,20));
    return card(isBreak?'Український експрес: дострокова зупинка':mix?'Український експрес: пропуск і зупинка':'Український експрес: проїзд без зупинки',
      'Це умовний маршрут із 20 станцій. '+(isBreak?'На перешкоді break завершує маршрут.':mix?'На перешкоді спрацює break навіть якщо станцію планували пропустити.':'continue пропускає одну зупинку, але потяг не завершує маршрут.'),
      fields,v=>{
        const skip=isBreak?[]:numberList(v[0],{lo:1,hi:20});
        const stop=isBreak?v[0]:mix?v[1]:0;
        let done=false;const lines=[];
        const rows=Array.from({length:20},(_,i)=>{
          const n=i+1;
          if(done)return one('Станція '+n,'Не доїхали','skip');
          if(n===stop){done=true;lines.push('Зупинка перед станцією '+n);return one('Станція '+n,'Перешкода: break','stop')}
          if(skip.includes(n))return one('Станція '+n,'Без зупинки: continue','skip');
          lines.push('Станція '+n);return one('Станція '+n,'Зупинка');
        });
        if(isBreak)lines.push('Рух завершено');
        const code=(isBreak||mix?'obstacle = '+stop+'\n':'')+(isBreak?'':'skip = '+py(skip)+'\n')+'for station in range(1, 21):\n'+(stop!==undefined&&(isBreak||mix)?'    if station == obstacle:\n        print("Зупинка перед станцією", station)\n        break\n':'')+(isBreak?'':'    if station in skip:\n        continue\n')+'    print("Станція", station)'+(isBreak?'\nprint("Рух завершено")':'');
        return o(lines.join('\n'),code,rows);
      },{gridLabel:'Модель станцій'});
  }
  B['clean-break-train']=[rail('break')];
  B.d07cont.push(rail('continue'));
  B.d07mix.push(rail('mix'));
  B.d07mix.push(card('Оцінки: середній бал від 7 до 12','0 завершує введення; оцінки поза 7–12 не враховуються. Якщо жодної немає, на нуль не ділимо.',[str('Оцінки','5 7 12 6 9 0 11')],([s])=>{
    const values=numberList(s,{});let sum=0,count=0,done=false;const rows=values.map(x=>{
      if(done)return one(x,'Не прочитано','skip');if(x===0){done=true;return one(x,'break','stop')}
      if(x<7||x>12)return one(x,'continue','skip');count++;sum+=x;return one(x,'Сума '+sum+', кількість '+count)
    });
    return o(count?'Середній бал: '+(sum/count).toFixed(2):'Немає оцінок від 7 до 12','grades = '+py(values)+'\ntotal = 0\ncount = 0\nfor grade in grades:\n    if grade == 0:\n        break\n    if grade < 7 or grade > 12:\n        continue\n    total += grade\n    count += 1\nif count:\n    print(f"Середній бал: {total / count:.2f}")\nelse:\n    print("Немає оцінок від 7 до 12")',rows)
  }));
  B.d07mix.push(card('Флешка: що поміститься?','0 завершує введення. Від’ємні й завеликі файли модель пропускає, перевіряючи доступну пам’ять щоразу.',[num('Вільно спочатку, МБ',100,0,100000),str('Файли, МБ','40 -5 90 25 0 10')],([initial,s])=>{
    const values=numberList(s,{lo:-100000,hi:100000});let left=initial,done=false;const rows=values.map(x=>{
      if(done)return one(x,'Не прочитано','skip');if(x===0){done=true;return one(x,'break','stop')}
      if(x<0||x>left)return one(x,'continue','skip');left-=x;return one(x,'Записано; вільно: '+left+' МБ')
    });
    return o('Вільно: '+left+' МБ','free = '+initial+'\nfiles = '+py(values)+'\nfor size in files:\n    if size == 0:\n        break\n    if size < 0 or size > free:\n        continue\n    free -= size\nprint("Вільно:", free, "МБ")',rows)
  }));
  const SV='http://www.w3.org/2000/svg';
  function cylinderGraphic(r,h,stage){
    const svg=document.createElementNS(SV,'svg');
    svg.setAttribute('viewBox','0 0 328 204');
    svg.classList.add('s-cylinder');
    svg.dataset.stage=stage===1?'base':stage===2?'volume':'dimensions';
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label',`Циліндр. Радіус основи ${fmt(r)} м. Висота ${fmt(h)} м. ${stage===1?'Виділено круглу основу.':stage===2?'Виділено весь циліндр.':''}`);
    function add(tag,attrs={},txt=''){
      const n=document.createElementNS(SV,tag);
      for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
      if(txt)n.textContent=txt;
      svg.append(n);return n;
    }
    const scale=Math.min(16,86/r,118/h),rx=Math.max(10,r*scale),height=Math.max(13,h*scale),ry=Math.min(21,rx*.26);
    const cx=133, cy=106, y=cy-height/2, bot=y+height, x=cx-rx, far=cx+rx;
    const ink='#0e5d61', radiusInk='#8b4318', heightInk='#245a90';
    const fill=stage===2?'#77d3cc':'#c4ebe5';
    add('path',{d:`M ${x} ${y} L ${x} ${bot} A ${rx} ${ry} 0 0 0 ${far} ${bot} L ${far} ${y} Z`,fill,stroke:ink,'stroke-width':2,'data-cylinder-body':''});
    add('path',{d:`M ${x} ${bot} A ${rx} ${ry} 0 0 1 ${far} ${bot}`,fill:'none',stroke:ink,'stroke-dasharray':'3 4','stroke-opacity':.5});
    add('ellipse',{cx,cy:y,rx,ry,fill:stage===1?'#ffd680':stage===2?'#a4e8db':'#e2faf3',stroke:ink,'stroke-width':2,'data-cylinder-top':''});
    const line=(x1,y1,x2,y2,stroke,extra={})=>add('line',{x1,y1,x2,y2,stroke,'stroke-width':2,'stroke-linecap':'round',...extra});
    const label=(x,y,t,c,anchor='middle')=>add('text',{x,y,fill:c,'text-anchor':anchor,'font-size':15,'font-weight':700,'font-family':'system-ui'},t);
    const hy=far+21;
    line(far+4,y,hy+6,y,heightInk,{'stroke-dasharray':'3 3','stroke-opacity':.7});
    line(far+4,bot,hy+6,bot,heightInk,{'stroke-dasharray':'3 3','stroke-opacity':.7});
    line(hy,y,hy,bot,heightInk);
    label(hy+7,cy+5,`h = ${fmt(h)} м`,heightInk,'start');
    line(cx,y,far,y,radiusInk);
    add('circle',{cx,cy:y,r:2.7,fill:radiusInk});
    add('path',{d:`M ${far-5} ${y-3} L ${far} ${y} L ${far-5} ${y+3}`,fill:'none',stroke:radiusInk,'stroke-width':1.8,'stroke-linejoin':'round'});
    label(cx,y-ry-9,`r = ${fmt(r)} м`,radiusInk);
    if(scale<16||r*scale<10||h*scale<13){
      add('text',{x:164,y:199,fill:'#455969','text-anchor':'middle','font-size':11,'font-family':'system-ui'},(r*scale<10||h*scale<13)?'Схема: крайні пропорції спрощено':'Масштаб рисунка підібрано для екрана');
    }
    return svg;
  }
  function roadGraphic(reaction,brake,available){
    const svg=document.createElementNS(SV,'svg');
    svg.setAttribute('viewBox','0 0 360 125');svg.classList.add('s-road');svg.setAttribute('role','img');
    svg.setAttribute('aria-label','Навчальна схема: відстань реакції '+fmt(reaction)+', гальмівна '+fmt(brake)+', до перешкоди '+fmt(available)+' м.');
    const elem=(tag,attr,txt)=>{
      const n=document.createElementNS(SV,tag);
      for(const [k,v] of Object.entries(attr))n.setAttribute(k,v);
      if(txt)n.textContent=txt;
      svg.append(n);
    };
    const max=Math.max(1,reaction+brake,available);
    const scale=n=>18+n*324/max;
    const rect=(x,y,w,h,fill)=>elem('rect',{x,y,width:Math.max(0,w),height:h,fill,rx:3});
    const line=(x,y,h,stroke)=>elem('line',{x1:x,x2:x,y1:y,y2:y+h,stroke,'stroke-width':2});
    const label=(x,y,t)=>elem('text',{x,y,'font-size':12,'font-family':'system-ui',fill:'#213b52'},t);
    label(18,17,'1. Реакція: '+fmt(reaction)+' м');
    label(18,35,'2. Гальмування: '+fmt(brake)+' м');
    rect(18,47,324,19,'#dae4ee');
    rect(18,47,scale(reaction)-18,19,'#78afec');
    rect(scale(reaction),47,scale(brake)-18,19,'#86cdb1');
    line(scale(available),43,28,'#8e283b');
    label(18,87,'Червона риска: перешкода');
    label(18,105,'Відстань до перешкоди: '+fmt(available)+' м');
    return svg;
  }
  B.d21=[card('Дорожня лабораторія: модель гальмування','Порівняй відстань реакції та гальмівний шлях. Це спрощена навчальна модель, не інструкція для керування справжнім авто.',
    [num('Швидкість, км/год',36,0,120),num('Час реакції, с',1,0,5,.1),num('Модуль сповільнення, м/с²',5,0.5,10,.1),num('Перешкода за, м',25,0,250)],
    ([km,rt,dec,available])=>{
      const speed=km/3.6,rd=speed*rt,bd=speed**2/(2*dec),stop=rd+bd;
      return o(stop.toFixed(1),'speed = '+km+' / 3.6\nreaction = '+rt+'\ndeceleration = '+dec+'\nstop = speed * reaction + speed**2 / (2 * deceleration)\nprint(round(stop, 1))',
        [one('Швидкість, м/с',fmt(speed)),one('Загалом, м',fmt(stop)),one('Порівняння',stop<=available?'У моделі вистачає відстані':'У моделі відстані не вистачає',stop<=available?'ok':'stop')],()=>roadGraphic(rd,bd,available))
    })];
  const ev=card('Електротранспорт: запас ходу','Умовна оцінка для однакової витрати енергії. Погода й профіль дороги не моделюються.',
     [num('Місткість, кВт·год',50,1,150),num('Заряд, %',60,0,100),num('Витрата, кВт·год на 100 км',16,1,80,.1)],
     ([cap,charge,use])=>{const left=cap*charge/100,km=left/use*100;return o(km.toFixed(1),'capacity = '+cap+'\ncharge = '+charge+'\nconsumption = '+use+'\nusable = capacity * charge / 100\nrange_km = usable / consumption * 100\nprint(f"{range_km:.1f}")',[one('Енергії лишилося',fmt(left)+' кВт·год'),one('Розрахункова відстань',fmt(km)+' км')])});
  B['clean-ev']=[ev];
  function kettleGraphic(temp,reached){
    const svg=document.createElementNS(SV,'svg');
    svg.setAttribute('viewBox','0 0 320 162');svg.classList.add('s-kettle');
    svg.setAttribute('role','img');
    const word=reached?'Поріг досягнуто':'Поріг ще не досягнуто';
    svg.setAttribute('aria-label',`Схема чайника. Показ датчика: ${temp} градусів Цельсія. ${word}.`);
    function a(tag,props,txt=''){
      const n=document.createElementNS(SV,tag);for(const [k,v] of Object.entries(props))n.setAttribute(k,v);
      if(txt)n.textContent=txt;svg.append(n);return n;
    }
    a('path',{d:'M90 61H175Q181 61 185 75L201 119Q205 138 183 141H86Q65 141 68 122L77 85 53 62H90Z',fill:'#d9f2ee',stroke:'#176661','stroke-width':3,'stroke-linejoin':'round'});
    a('path',{d:'M181 68Q235 58 232 94Q230 118 199 119L195 105Q220 101 216 86Q214 78 187 83',fill:'#bddfdc',stroke:'#176661','stroke-width':3,'stroke-linejoin':'round'});
    a('path',{d:'M82 58Q98 41 128 41H145Q165 41 180 58Z',fill:'#73b9b1',stroke:'#176661','stroke-width':3});
    a('rect',{x:125,y:33,width:27,height:10,rx:5,fill:'#176661'});
    a('path',{d:'M86 106H189L196 124Q197 133 183 134H85Q75 133 77 123Z',fill:'#8ccdde'});
    a('rect',{x:37,y:142,width:208,height:8,rx:4,fill:'#395760'});
    a('rect',{x:105,y:74,width:68,height:29,rx:5,fill:'#fff',stroke:'#3f7272'});
    a('text',{x:139,y:94,'text-anchor':'middle','font-size':16,'font-weight':700,'font-family':'system-ui',fill:'#17484c'},temp+' °C');
    a('circle',{cx:214,cy:145,r:4,fill:reached?'#a3e8b4':'#ffd285'});
    a('text',{x:160,y:20,'text-anchor':'middle','font-size':14,'font-weight':700,'font-family':'system-ui',fill:'#17484c'},word);
    return svg;
  }
  const labAlgos={
    home:(v)=>{let open=false;return v.map(x=>{if(x>=30)open=true;else if(x<=26)open=false;return one(x,open?'відкрито':'закрито',open?'ok':'skip')})},
    farm:(v)=>{let pump=false;return v.map(x=>{if(x<=30)pump=true;else if(x>=45)pump=false;return one(x,pump?'полив':'вимкнено',pump?'ok':'skip')})},
    transport:(v)=>until(v,x=>x===5,'перевірка','Ціль досягнуто','Ціль не знайдено'),
    appliance:(v)=>until(v,x=>x>=100,'вимірювання','Поріг досягнуто','Поріг не досягнуто'),
    health:(v)=>v.map(x=>x>=0&&x<=100?one(x,'прийнято'):one(x,'помилка даних','skip')),
    energy:(v)=>{let sum=0;return [...v.map(x=>one(x,'сума '+(sum+=x))),one('Разом',sum,'stop')]},
    science:(v)=>{let count=0;return [...v.map(x=>x===0?one(x,'пропуск','skip'):(count++,one(x,'прийнято'))),one('Прийнято пакетів',count,'stop')]},
    factory:(v)=>{let count=0;return [...v.map(x=>x>=49&&x<=51?(count++,one(x,'прийнято')):one(x,'відхилено','skip')),one('Прийнято',count,'stop')]},
    sport:(v)=>{let best=v[0];return [...v.map(x=>one(x,'рекорд '+(best=Math.min(best,x)))),one('Найкращий час',best,'stop')]},
    finance:(v)=>{let balance=0;return [...v.map(x=>balance+x<0?one(x,'відхилено '+balance,'skip'):one(x,'залишок '+(balance+=x))),one('Баланс',balance,'stop')]},
    education:(v)=>v.map(x=>x===2||x===5?one(x,'пропуск','skip'):one(x,'викликати')),
    weather:(v)=>[...v.map(x=>one(x,'вимірювання')),one('Середня',(v.reduce((a,x)=>a+x,0)/v.length).toFixed(2),'stop')],
  };
  function until(v, condition, read, found, missed){
    const rows=[];
    let hit=false;
    for(const x of v){rows.push(one(x,read));if(condition(x)){hit=true;break}}
    rows.push(one(hit?found:missed,'','stop'));
    return rows;
  }
  function lab(config){
    return card(config.sector+': '+config.title,config.description,[str('Вхідні числа ('+config.unit+')',config.values.join(' '))],([s])=>{
      const values=numberList(s,config);
      const rows=labAlgos[config.id](values);
      const visual=config.id==='appliance'?(stage)=>{
        const readings=rows.slice(0,-1);
        const seen=readings[stage?Math.min(stage,readings.length)-1:readings.length-1];
        const temp=Number(seen[0]);
        return kettleGraphic(temp,temp>=100);
      }:null;
      return o(rows.map(r=>r[1]?r[0]+' '+r[1]:r[0]).join('\n'),'values = '+py(values)+'\n'+config.code,rows,visual);
    },{challenge:config.challenge,variants:variants(config.variants||[])});
  }

  function build(target, spec) {
    const sec=el('section',undefined,'pl-sim');
    sec.append(el('h3',spec.title),el('p',spec.help));
    if(spec.live)sec.classList.add('pl-sim-live');
    const form=el('form');form.noValidate=true;
    const inputs=spec.fields.map(f=>{
      const label=el('label',f.name);
      const input=f.options?el('select'):el('input');
      if(f.options)for(const [k,v] of f.options){const opt=el('option',v);opt.value=k;input.append(opt)}
      else {input.type=f.type;if(f.type==='number'){input.min=f.min;input.max=f.max;input.step=f.step}else input.maxLength=180;}
      if(spec.live)input.inputMode='decimal';
      input.value=f.value;
      label.append(input);form.append(label);
      return input;
    });
    const actions=el('div',undefined,'s-actions');
    const run=el('button',spec.live?'Показати об’єм':'Запустити модель');run.type='submit';
    const step=el('button','Наступний крок');step.type='button';
    const reset=el('button','Скинути');reset.type='button';
    actions.append(run,step,reset);form.append(actions);sec.append(form);
    if(spec.variants?.length){
      const presets=el('div',undefined,'s-actions');
      spec.variants.forEach((v,i)=>{const b=el('button','Набір '+(i+1));b.type='button';b.title=v;b.onclick=()=>{inputs[0].value=v;start()};presets.append(b)});
      sec.append(el('p','Спробуй готові дані:'),presets);
    }
    const result=el('pre',undefined,'s-status');result.setAttribute('role','status');
    const visual=el('div'),grid=el('ol',undefined,'s-grid');grid.setAttribute('aria-label',spec.gridLabel||'Що відбулося за кроками');
    const source=el('details');source.append(el('summary','Код Python для цих даних'));
    const shown=el('pre'),editor=el('textarea');editor.rows=8;editor.hidden=true;editor.setAttribute('aria-label','Чернетка Python; зміни не впливають на модель');editor.spellcheck=false;
    const edit=el('button','Відкрити редаговану чернетку');edit.type='button';edit.setAttribute('aria-expanded','false');
    const explanation=el('p','Модель показує кроки алгоритму, а не запускає цей редактор. Для виконання коду скопіюй його в редактор уроку.');
    const copy=el('button','Копіювати код');copy.type='button';
    const copyStatus=el('p');copyStatus.setAttribute('role','status');
    source.append(shown,edit,editor,explanation,copy,copyStatus);
    if(spec.live)sec.append(visual,result,grid,source);
    else sec.append(result,visual,grid,source);
    if(spec.challenge)sec.append(el('p','Досліди: '+spec.challenge));
    target.append(sec);
    let state=null,cursor=-1,lastGenerated='';
    function get() {
      return spec.run(inputs.map((input,i)=>{
        const f=spec.fields[i];
        if(f.type!=='number')return input.value.trim();
        const val=Number(input.value);
        if(!input.value||!Number.isFinite(val)||val<f.min||val>f.max||(f.step===1&&!Number.isInteger(val)))throw Error(f.name+': введи '+(f.step===1?'ціле ':'')+'число від '+f.min+' до '+f.max+'.');
        return val;
      }));
    }
    function render(v,limit=v.rows.length,stage=0) {
      const isStep=limit!==v.rows.length;
      result.textContent=isStep?'Крок '+limit+' із '+v.rows.length+': '+v.rows[limit-1][0]+' — '+v.rows[limit-1][1]:v.output;
      visual.replaceChildren();if(v.visual)visual.append(v.visual(stage));
      grid.replaceChildren();grid.hidden=!v.rows.length;
      for(const [name,detail,s] of v.rows.slice(0,limit)){const row=el('li');row.dataset.s=s;row.append(el('strong',name),document.createTextNode(detail?' — '+detail:''));grid.append(row)}
      if(shown.textContent!==v.code){const wasGenerated=editor.value===shown.textContent||editor.value===lastGenerated;shown.textContent=v.code;if(wasGenerated)editor.value=v.code;}lastGenerated=v.code;source.hidden=false;
      step.disabled=!v.rows.length;
    }
    function clearResult(message){
      result.textContent=message;visual.replaceChildren();grid.replaceChildren();grid.hidden=true;
      source.hidden=true;shown.textContent='';
      // Preserve a student’s own edits; refresh the generated code on the next valid run.
      copyStatus.textContent='';
    }
    function read() {
      try {return get()} catch(e) {clearResult(e.message);return null;}
    }
    function start(){state=read();cursor=-1;if(state){source.hidden=false;render(state)}}
    form.addEventListener('submit',e=>{e.preventDefault();start()});
    form.addEventListener('input',()=>{if(spec.live){start();return}cursor=-1;state=null;clearResult('Дані змінилися. Запусти модель або натисни «Наступний крок».');step.disabled=false;});
    step.onclick=()=>{
      if(!state){state=read();if(!state)return}
      cursor=(cursor+1)%Math.max(1,state.rows.length);
      render(state,cursor+1,cursor+1);
    };
    reset.onclick=()=>{inputs.forEach((i,j)=>i.value=spec.fields[j].value);editor.hidden=true;edit.setAttribute('aria-expanded','false');edit.textContent='Відкрити редаговану чернетку';shown.hidden=false;editor.value='';shown.textContent='';copyStatus.textContent='';start()};
    edit.onclick=()=>{editor.hidden=!editor.hidden;shown.hidden=!editor.hidden;edit.setAttribute('aria-expanded',String(!editor.hidden));edit.textContent=editor.hidden?'Відкрити редаговану чернетку':'Закрити чернетку';if(!editor.hidden)editor.focus()};
    copy.onclick=async()=>{
      const code=editor.hidden?shown.textContent:editor.value;
      try{await navigator.clipboard.writeText(code);copyStatus.textContent='Код скопійовано.';}
      catch {editor.hidden=false;shown.hidden=true;edit.setAttribute('aria-expanded','true');edit.textContent='Закрити чернетку';editor.focus();editor.select();copyStatus.textContent='Виділено код; скористайся командою «Копіювати» на своєму пристрої.';}
    };
    start();
  }
  function mount(target, lessonId, data=window.PL_COURSE) {
    if(!target||typeof lessonId!=='string')return 0;
    styles();
    const d=Array.isArray(data?.thematicLabs)?data:window.PL_COURSE;
    const configs=(Array.isArray(d?.thematicLabs)?d.thematicLabs:[]).filter(x=>x&&labAlgos[x.id]&&Array.isArray(x.values)&&typeof x.code==='string');
    const direct=lessonId.replace(/^lab[:-]/,'');
    const labs=lessonId==='labs'||lessonId==='thematic-labs'?configs:configs.filter(x=>x.id===direct||x.lesson===lessonId||(x.id==='appliance'&&lessonId==='v31sensor'));
    const specs=[...(B[lessonId]||[]),...labs.map(lab)];
    target.replaceChildren();
    specs.forEach(s=>build(target,s));
    return specs.length;
  }
  window.PL_SIMS={mount,lessonIds:d=>[...Object.keys(B),...(d?.thematicLabs?.some(x=>x.id==='appliance')?['v31sensor']:[]),...(d?.thematicLabs||[]).filter(x=>labAlgos[x.id]).map(x=>x.lesson)]};
})();

