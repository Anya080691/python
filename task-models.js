(()=>{
'use strict';
const num=(name,value,min,max,step=1)=>({name,value,min,max,step});
const txt=(name,value)=>({name,value,text:true});
const lines=(xs)=>xs.join('\n');
const valList=(s,min=1,max=20)=>{
 const n=s.trim().split(/\s+/);
 if(n.length<min||n.length>max||n.some(x=>!/^[-+]?\d+$/.test(x)||Math.abs(Number(x))>9999))throw Error(`Введи від ${min} до ${max} цілих чисел (від −9999 до 9999), розділяючи їх пробілами.`);
 return n.map(Number);
};
const models=[
{id:'S039',lesson:'f15',name:'Площа кімнати',title:'Обчисли площу кімнати',prompt:'Зміни довжину й ширину. Передбач площу, а потім натисни «Перевірити в моделі».',task:'Напиши в полі «Код» програму для обчислення площі прямокутної кімнати. Довжина й ширина задані в метрах.',
 steps:['Прочитай два додатні числа: спочатку довжину, потім ширину. Використай підказки «Сторона, м: » і «Ширина, м: ».','Помнож довжину на ширину.','Виведи «Площа: … м²». Після крапки має бути рівно дві цифри.'],
 input:'Наприклад: 3 і 4 на окремих рядках. Дроби вводь через крапку.',fields:[num('Довжина, м',3,.1,30,.1),num('Ширина, м',4,.1,30,.1)],presets:[[3,4],[2.5,1.2]],
 run:([a,b])=>({out:`Сторона, м: Ширина, м: Площа: ${(a*b).toFixed(2)} м²`,trace:[`Довжина: ${a} м. Ширина: ${b} м.`,`${a} × ${b} = ${(a*b).toFixed(2)} м².`]})},
{id:'PRO-08',lesson:'clean-else',name:'Чи складеться трикутник?',title:'Перевір три сторони трикутника',prompt:'Спробуй 3, 4, 5 і 1, 2, 3. Поглянь, чи дві коротші сторони зійдуться над найдовшою.',task:'Напиши програму, яка визначає, чи можна скласти трикутник із заданих довжин.',
 steps:['Прочитай три цілі числа, кожне з окремого рядка.','Перевір, що всі довжини більші за 0 і сума будь-яких двох сторін більша за третю.','Виведи тільки «Так» або «Ні».'],input:'Наприклад: 3, 4, 5 на окремих рядках.',fields:[num('Сторона a',3,-30,30),num('Сторона b',4,-30,30),num('Сторона c',5,-30,30)],presets:[[3,4,5],[1,2,3],[0,4,4]],
 run:([a,b,c])=>{let pairs=[[a,b,c],[a,c,b],[b,c,a]];return {out:a>0&&b>0&&c>0&&pairs.every(([x,y,z])=>x+y>z)?'Так':'Ні',sides:[a,b,c],trace:[`Усі додатні: ${a>0&&b>0&&c>0?'так':'ні'}.`,...pairs.map(([x,y,z])=>`${x} + ${y} > ${z}: ${x+y>z?'так':'ні'}.`)]}}},
{id:'V39-016',lesson:'v31range3',name:'Відлік від 100 до 0',title:'Зроби відлік заряду',prompt:'Порівняй межі 0 і −1. За якої межі програма виведе нуль?',task:'Напиши програму, яка виводить заряд від 100 до 0 включно з кроком 5.',
 steps:['Використай for і range() з від’ємним кроком −5.','Виводь кожне число на окремому рядку, без знака відсотка.','Перевір: перші три числа — 100, 95, 90, останнє — 0.'],input:'Програма нічого не зчитує. Поле «Дані для програми» залиш порожнім.',fields:[num('Межа, яка не входить',-1,-5,10)],presets:[[-1],[0],[5]],
 run:([stop])=>{let xs=[];for(let i=100;i>stop;i-=5)xs.push(i);return {out:lines(xs),trace:[`range(100, ${stop}, -5)`,`Кількість чисел: ${xs.length}. Останнє: ${xs.at(-1)}.`,`Нуль у результаті: ${xs.includes(0)?'так':'ні'}.`]}}},
{id:'V33-003',lesson:'d07',name:'Заряджання телефона',title:'Порахуй час заряджання',prompt:'Порівняй 97% і 100%. Подивися, скільки разів виконається цикл і чому заряд не може бути 101%.',task:'Напиши програму, яка моделює заряджання телефона: за хвилину додається 2 відсоткові пункти, але заряд не перевищує 100%.',
 steps:['Прочитай одне ціле число від 0 до 100.','Поки заряд менший за 100, додай 2, обмеж заряд до 100, порахуй хвилину й виведи «Заряд: X%».','Наприкінці виведи «Смартфон заряджено», а наступним рядком — «Час зарядки N хвилин». Початкові 100% означають 0 хвилин.'],input:'Наприклад: 97.',fields:[num('Початковий заряд, %',97,0,100)],presets:[[97],[100],[96]],
 run:([n])=>{let x=n,i=0,xs=[];while(x<100){x=Math.min(100,x+2);i++;xs.push(`Заряд: ${x}%`)}return {out:lines([...xs,'Смартфон заряджено',`Час зарядки ${i} хвилин`]),trace:[`Початковий заряд: ${n}%.`,`Перевірка «заряд < 100» дала «так» ${i} раз(ів), а потім «ні».`]}}},
{id:'PRO-12',lesson:'v32event',name:'Лічильник до першого нуля',title:'Порахуй додатні числа до нуля',prompt:'Постав 0 у різні місця. Перевір, що числа після першого нуля не впливають на відповідь.',task:'Напиши програму, яка рахує додатні числа до першого нуля.',
 steps:['Прочитай один рядок цілих чисел через пробіл. У ньому обов’язково є нуль.','У циклі while переглядай числа до першого нуля. Від’ємні не рахуй, числа після нуля не читай у циклі.','Виведи тільки кількість додатних чисел.'],input:'Наприклад: 3 -2 5 0 9.',fields:[txt('Числа через пробіл','3 -2 5 0 9')],presets:[['3 -2 5 0 9'],['0 8'],['-2 -4 0']],
 run:([s])=>{const xs=valList(s);const at=xs.indexOf(0);if(at<0)throw Error('Додай принаймні один нуль.');let count=0;const trace=xs.map((x,i)=>i>at?`${x}: після нуля, не розглядаємо.`:i===at?'0: зупиняємо цикл.':x>0?`${x}: зараховано, лічильник ${++count}.`:`${x}: не зараховано.`);return {out:String(count),trace}}},
{id:'V42-001',lesson:'d08',name:'Дефіси стають пробілами',title:'Прибери дефіси з напису',prompt:'Зміни напис. Подивися, що станеться з двома сусідніми дефісами або з текстом без дефісів.',task:'Напиши програму, яка у введеному рядку замінює всі звичайні дефіси на пробіли.',
 steps:['Прочитай один рядок тексту.','Заміни символ «-» на пробіл за допомогою replace() і збережи новий рядок.','Виведи тільки новий рядок. Два сусідні дефіси перетворюються на два пробіли.'],input:'Наприклад: Київ-Ірпінь.',fields:[txt('Напис','Київ-Ірпінь')],presets:[['Київ-Ірпінь'],['а--б'],['Привіт']],
 run:([s])=>({out:s.replaceAll('-',' '),trace:[`Було: «${s}».`,`Знайдено дефісів: ${s.split('-').length-1}.`,'replace() повертає новий рядок, але не змінює початковий.']})},
{id:'PRO-16',lesson:'collect-extrema',name:'Найбільше число в списку',title:'Знайди найбільше число без max()',prompt:'Спробуй список тільки з від’ємних чисел. Простеж, яке число стає найбільшим після кожного порівняння.',task:'Напиши програму, яка знаходить найбільше число в списку без max().',
 steps:['У першому рядку введи кількість N (від 1 до 20), у другому — рівно N цілих чисел через пробіл.','Візьми перше число за найбільше. Порівняй з рештою й онови відповідь тільки тоді, коли знайдеш більше.','Виведи одне число: найбільше зі списку.'],input:'Наприклад: у першому рядку 3, у другому −8 −2 −5 (у полі введення використовуй звичайний мінус: -).',fields:[txt('Числа через пробіл','3 7 2 5')],presets:[['3 7 2 5'],['-8 -2 -5'],['-3']],
 run:([s])=>{const xs=valList(s);let best=xs[0];const trace=[`Починаємо з ${best}.`];for(const x of xs.slice(1)){if(x>best){trace.push(`${x} більше за ${best}: новий максимум ${x}.`);best=x}else trace.push(`${x} не більше за ${best}: залишаємо ${best}.`)}return {out:String(best),trace}}},
{id:'PRO-19',lesson:'d11r',name:'Дві функції для прямокутника',title:'Поверни площу й периметр з функцій',prompt:'Зміни сторони. Порівняй те, що повертає кожна функція, і те, що програма друкує.',task:'Напиши дві функції для прямокутника: area(a, b) для площі й perimeter(a, b) для периметра.',
 steps:['Прочитай довжину й ширину: два додатні цілі числа на окремих рядках.','Поверни з area(a, b) добуток сторін, а з perimeter(a, b) — подвоєну суму. Усередині функцій використай return, а не print().','Виведи площу й периметр в одному рядку через пробіл, без підписів.'],input:'Наприклад: 3 і 5 на окремих рядках.',fields:[num('Довжина',3,1,30),num('Ширина',5,1,30)],presets:[[3,5],[1,1],[2,7]],
 run:([a,b])=>({out:`${a*b} ${2*(a+b)}`,trace:[`area(${a}, ${b}) повертає ${a*b}.`,`perimeter(${a}, ${b}) повертає ${2*(a+b)}.`,'Окремий print() показує обидва значення.']})},{id:'LAB37-factory',lesson:'d05',name:'Які деталі проходять перевірку?',title:'Відбери деталі за розміром',prompt:'Порівняй, що відбувається на межах 49 і 51 мм. У моделі можна змінювати числа, а в задачі використай готовий список.',
 task:'На виробництві деталі приймають, якщо їхній розмір від 49 до 51 мм включно. Напиши програму, яка перевіряє список вимірювань.',
 steps:['Запиши в коді готовий список: [48, 49, 50, 51, 52, 50].','Для кожного числа виведи розмір та слово «прийнято» або «відхилено».','Наприкінці виведи слово «Прийнято» і кількість прийнятих деталей.'],
 input:'Програма нічого не зчитує. Для готового списку має прийняти 4 деталі.',
 fields:[txt('Розміри через пробіл, мм','48 49 50 51 52 50')],presets:[['48 49 50 51 52 50'],['49 51'],['48 52']],
 run:([v])=>{const xs=valList(v);if(xs.some(x=>x<=0))throw Error('Розміри деталей мають бути більші за 0.');let accepted=0;const out=xs.map(x=>{const ok=49<=x&&x<=51;if(ok)accepted++;return `${x} ${ok?'прийнято':'відхилено'}`});return {trace:out.map(line=>line+' (перевіряємо межі 49–51 мм)'),out:lines([...out,`Прийнято ${accepted}`])}}},
{id:'SIM-DOOR-01',lesson:'v35states',name:'Розумні двері автомобіля',title:'Керуй дверима навчального авто',prompt:'Уяви припарковане авто. Спробуй закрити відчинені двері спершу без перешкоди, а потім із перешкодою. Це лише навчальна модель.',
 task:'Напиши програму, яка показує новий стан дверей після команди. Датчик у моделі забороняє закривати двері, якщо щось заважає.',
 steps:['Прочитай три рядки: початковий стан («відчинено» або «зачинено»), команду («відкрити», «закрити» або «нічого»), сигнал датчика (0 або 1).','«Відкрити» відчиняє двері. «Закрити» зачиняє їх лише при 0. Якщо команда «закрити» й сигнал 1 або якщо команда «нічого», стан не змінюй.','Виведи тільки новий стан: «відчинено» або «зачинено».'],
 input:'Наприклад: відчинено, закрити, 1 (кожне значення з нового рядка).',
 fields:[{name:'Початковий стан',value:'відчинено',options:['відчинено','зачинено']},{name:'Команда',value:'закрити',options:['відкрити','закрити','нічого']},{name:'Перешкода',value:'1',options:[['1','Є (1)'],['0','Немає (0)']]}],
 presets:[['відчинено','закрити','0'],['відчинено','закрити','1'],['зачинено','відкрити','1'],['зачинено','нічого','0']],
 run:([door,command,blocked])=>{const out=command==='відкрити'?'відчинено':command==='закрити'&&blocked==='0'?'зачинено':door;
 return {out,door:out,trace:[`Було: ${door}.`,`Команда: ${command}. Перешкода: ${blocked==='1'?'є':'немає'}.`,command==='закрити'&&blocked==='1'?'Датчик блокує закривання, стан не змінюється.':`Після команди: ${out}.`]}}},
{id:'SIM-ATM-01',lesson:'clean-elif',name:'Банкомат: видача умовних грошей',title:'Перевір видачу в навчальному банкоматі',prompt:'Спробуй зняти весь баланс, більшу суму й суму, яка не кратна 100. У моделі немає карток, PIN чи реальних операцій.',
 task:'Напиши програму для умовного банкомата. Він видає лише купюри по 100 грн, а запасу купюр у моделі завжди вистачає.',
 steps:['Прочитай два цілі числа на окремих рядках: невід’ємний баланс і суму запиту.','Якщо сума не додатна або не кратна 100, виведи «Некоректна сума». Інакше, якщо вона більша за баланс, виведи «Недостатньо коштів».','Якщо обидві перевірки пройдені, відніми суму від балансу й виведи «Видано: X грн». У будь-якому разі останнім рядком виведи «Баланс: Y грн».'],
 input:'Наприклад: 500 і 200 на окремих рядках.',
 fields:[num('Баланс, грн',500,0,100000),num('Сума запиту, грн',200,-100000,100000)],
 presets:[[500,200],[200,200],[200,300],[500,250],[500,0]],
 run:([balance,n])=>{const valid=n>0&&n%100===0;const enough=n<=balance;const ok=valid&&enough;
 return {out:lines([!valid?'Некоректна сума':!enough?'Недостатньо коштів':`Видано: ${n} грн`,`Баланс: ${ok?balance-n:balance} грн`]),trace:[`Сума додатна і кратна 100: ${valid?'так':'ні'}.`,valid?`Баланс не менший за суму: ${enough?'так':'ні'}.`:'Баланс не перевіряємо: сума некоректна.',ok?`Видано ${n/100} купюр(и) по 100 грн.`:'За відмови баланс не змінюється.']}}}
,{id:'V42-006',lesson:'d29',name:'Журнал вимірювань: пропусти помилки',title:'Підсумуй вимірювання й порахуй помилки',prompt:'Змішай цілі числа й помилкові записи. Простеж, як try та except дають змогу продовжити підрахунок.',
 task:'Напиши програму, яка обробляє один рядок записів вимірювань.',
 steps:['Прочитай рядок і розділи його за пробілами.','Для кожного запису спробуй int(). Додай коректне ціле до суми. Якщо виникає ValueError, збільш кількість помилок і переходь до наступного запису.','Виведи суму й кількість помилок в одному рядку через пробіл.'],
 input:'Наприклад: 5 x -2 3.5 10. Має вийти 13 2. Порожній рядок дає 0 0.',
 fields:[txt('Записи через пробіл','5 x -2 3.5 10')],presets:[['5 x -2 3.5 10'],['x y'],[''],['1_000 +2 -5']],
 run:([s])=>{let total=0n,errors=0;const rows=s.trim()?s.trim().split(/\s+/).map(x=>{
   if(!/^[+-]?\p{Nd}(?:_?\p{Nd})*$/u.test(x)){errors++;return `«${x}»: помилка, сума та сама.`;}
   const digits=x.replace(/\p{Nd}/gu,d=>{const cp=d.codePointAt(0);let z=cp;while(z>0&&/\p{Nd}/u.test(String.fromCodePoint(z-1)))z--;return String((cp-z)%10)});
   total+=BigInt(digits.replaceAll('_',''));return `«${x}»: ціле число, сума ${total}.`;
  }):[];
  return {out:`${total} ${errors}`,trace:rows.length?rows:['Записів немає.']}}},
{id:'P24-01',lesson:'d23',name:'Чотири температури на діаграмі',title:'Знайди середню з чотирьох температур',prompt:'Зміни одне вимірювання. Подивися, як змінюються стовпчик і риска середнього.',
 task:'Напиши програму, яка обчислює середнє чотирьох температур: 16, 18, 20 і 22 °C.',
 steps:['Запиши чотири числа в список.','Імпортуй statistics і передай список у statistics.mean().','Виведи тільки середнє. Для цих даних має вийти 19.'],
 input:'Програма нічого не зчитує. В моделі можна випробувати інші набори.',
 fields:[num('1-ша, °C',16,-40,50),num('2-га, °C',18,-40,50),num('3-тя, °C',20,-40,50),num('4-та, °C',22,-40,50)],presets:[[16,18,20,22],[-4,0,2,2],[16,18,20,50],[-2,-1,0,0]],
 run:(values)=>{const sum=values.reduce((a,b)=>a+b,0),mean=sum/4;return {out:String(mean),temperatures:values,mean,trace:[`Сума: ${sum}.`,`Середнє: ${sum} ÷ 4 = ${mean} °C.`]}}}
,{id:'SIM-GRADES-01',lesson:'v38stats',lessonOnly:true,name:'Середній бал зі списку оцінок',title:'Обчисли середній бал із зошитом або без нього',
 task:'Напиши програму, яка рахує середній бал одного учня. Усі оцінки мають однакову вагу. Оцінку за зошит додавай лише тоді, коли її ввели й вибрали врахувати.',
 steps:['Прочитай 4 рядки: кількість звичайних оцінок N (0–30); список із N цілих оцінок від 1 до 12 через пробіл або кому (порожній при N = 0); оцінка за зошит або порожній рядок; 1, щоб врахувати зошит, або 0, щоб не враховувати.','Порівняй N із довжиною списку. Якщо вони не збігаються, виведи «Кількість оцінок не збігається» й не рахуй середнє. Інакше порахуй суму вибраних оцінок і поділи її на їхню фактичну кількість. Покажи два знаки після крапки. Якщо в четвертому рядку обрали 1, а оцінки за зошит немає, її не додавай.','Якщо жодної оцінки немає, виведи «Немає оцінок».'],
 input:'Наприклад, введи 4 рядки: 3; 8 10 12; 6; 1. Результат: 9.00.'}

];
function diagram(root,label,viewBox='0 0 320 170'){
 const el=(tag,attr={},parent=root)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attr))node.setAttribute(k,v);
  parent.append(node);return node;
 };
 const svg=el('svg',{viewBox,role:'img','aria-label':label});
 return (tag,attr,text)=>{const node=el(tag,attr,svg);if(text)node.textContent=text;return node;};
}
function triangle(root,values){
 const [a,b,c]=[...values].sort((x,y)=>x-y);
 if(a<=0){root.textContent='Не всі довжини додатні, тому трикутник побудувати не можна.';return;}
 const ok=a+b>c,difference=a+b-c;
 const svg=diagram(root,ok?'Три відрізки утворюють трикутник':'Два коротші відрізки не утворюють трикутник з найдовшим');
 const px=140/c,left=90,right=230,bottom=136;
 let x,y,leftEnd,rightEnd;
 if(ok){const pos=(a*a+c*c-b*b)/(2*c); x=left+pos*px;y=bottom-Math.sqrt(Math.max(0,a*a-pos*pos))*px;leftEnd=rightEnd=x;}
 else {y=bottom;x=null;leftEnd=left+a*px;rightEnd=right-b*px;}
 const stroke=(x1,y1,x2,y2,color)=>svg('line',{x1,y1,x2,y2,stroke:color,'stroke-width':4,'stroke-linecap':'round'});
 stroke(left,bottom+8,right,bottom+8,'#243944');
 stroke(left,bottom,leftEnd,y,'#0e7557');stroke(right,bottom,rightEnd,y,'#dc660b');
 if(!ok&&difference===0)svg('circle',{cx:leftEnd,cy:y,r:5,fill:'#8c4c13'});
 const caption=document.createElement('p');
 caption.textContent=ok?`${a} + ${b} > ${c}: коротші сторони зійшлися над основою.`:difference===0?`${a} + ${b} = ${c}: відрізки зійшлися лише на прямій. Це не трикутник.`:`${a} + ${b} < ${c}: між коротшими відрізками лишається проміжок.`;
 root.append(caption);
}
function doorView(root,door){
 const opened=door==='відчинено', svg=diagram(root,'Стан дверей: '+door,'0 0 320 150');
 svg('path',{d:'M35 105V77l33-9 25-32h108l32 35 45 10v24z',fill:'#c7ebd9',stroke:'#184835','stroke-width':3});
 for(const x of [83,235])svg('circle',{cx:x,cy:105,r:16,fill:'#234536'});
 svg('path',{d:opened?'M160 65l51-27v56l-51 11z':'M159 65h53v40h-53z',fill:'#fff1be',stroke:'#945020','stroke-width':3});
 svg('text',{x:160,y:140,'text-anchor':'middle',fill:'#193b30','font-size':16},`Двері: ${door}`);
}
function tempView(root,values,mean){
 const svg=diagram(root,`Температури ${values.join(', ')} °C; середнє ${mean} °C`,'0 0 320 184');
 const min=Math.min(0,...values),max=Math.max(0,...values);
 const y=v=>138-(v-min)*106/(max-min||1);
 svg('line',{x1:18,x2:300,y1:y(0),y2:y(0),stroke:'#54695d','stroke-width':1});
 values.forEach((v,i)=>{const x=37+i*70;
   svg('rect',{x,y:Math.min(y(v),y(0)),width:30,height:Math.max(1,Math.abs(y(v)-y(0))),fill:v<0?'#7face1':'#73bb9c'});
   svg('text',{x:x+15,y:162,'text-anchor':'middle','font-size':13,fill:'#163a2a'},`${v}°`);
 });
 svg('line',{x1:18,x2:300,y1:y(mean),y2:y(mean),stroke:'#8a411b','stroke-width':2,'stroke-dasharray':'5 4'});
 svg('text',{x:20,y:18,'font-size':13,fill:'#703a1f'},`Пунктир: середнє ${mean} °C`);
}
function grades(root){
 root.innerHTML=`<section class="card task-model grades-model">
  <h2>Середній бал зі списку оцінок</h2>
  <p>Задай кількість звичайних оцінок, потім введи саме стільки. Порівняй, як зміниться довжина списку й середнє, якщо додати оцінку за зошит.</p>
  <form novalidate>
  <label>Скільки звичайних оцінок (від 0 до 30)<input data-grades-count type="number" inputmode="numeric" min="0" max="30" step="1" autocomplete="off"></label>
  <label>Оцінки через пробіл або кому<input data-grades-list type="text" placeholder="8 10 12" maxlength="400" autocomplete="off"></label>
  <label>Оцінка за зошит (необов’язково)<input data-grades-notebook type="number" inputmode="numeric" min="1" max="12" step="1" autocomplete="off" placeholder="6"></label>
  <label class="grades-toggle"><input data-grades-use type="checkbox"> Врахувати оцінку за зошит</label>
  <div class="row"><button type="submit">Обчислити</button><button type="button" class="secondary" data-grades-sample>Показати приклад</button><button type="button" class="secondary" data-grades-clear>Очистити</button></div>
  </form>
  <p data-grades-error role="alert" hidden></p>
  <div data-grades-results role="status" aria-live="polite" hidden>
   <h3>Середній бал: <span data-grades-result></span></h3>
   <p data-grades-detail></p>
   <dl><dt>Без зошита</dt><dd data-grades-without></dd><dt>Із зошитом</dt><dd data-grades-with></dd></dl>
  </div>
  <p class="muted">Це середнє арифметичне, не автоматична семестрова оцінка. Імена не потрібні, введені дані не зберігаються.</p>
 </section>`;
 const $=s=>root.querySelector(s), countIn=$('[data-grades-count]'), list=$('[data-grades-list]'), note=$('[data-grades-notebook]'), use=$('[data-grades-use]'), result=$('[data-grades-results]'), err=$('[data-grades-error]');
 const format=(sum,n)=>{
  if(!n)return 'Немає оцінок';
  const units=Math.floor((200*sum+n)/(2*n));
  return `${Math.floor(units/100)},${String(units%100).padStart(2,'0')}`;
 };
 const valid=x=>/^([1-9]|1[0-2])$/.test(x);
 let touched=false;
 function calc(){
  result.hidden=true;err.hidden=true;for(const el of [countIn,list,note])el.removeAttribute('aria-invalid');
  const base=list.value.trim().split(/[\s,]+/).filter(Boolean);
  const fail=(el,message)=>{el.setAttribute('aria-invalid','true');err.textContent=message;err.hidden=false;};
  if(countIn.validity.badInput||!/^\d+$/.test(countIn.value)||Number(countIn.value)>30)return fail(countIn,'Вкажи цілу кількість звичайних оцінок від 0 до 30.');
  if(base.length!==Number(countIn.value))return fail(list,`Кількість оцінок не збігається: потрібно ${Number(countIn.value)}, введено ${base.length}.`);
  if(base.some(x=>!valid(x)))return fail(list,'У списку потрібні лише цілі оцінки від 1 до 12, через пробіл або кому.');
  if(note.validity.badInput||(note.value&&!valid(note.value)))return fail(note,'Оцінка за зошит має бути цілим числом від 1 до 12 або залиш її порожньою.');
  const notebook=note.value?Number(note.value):null;
  const total=base.reduce((a,b)=>a+Number(b),0), n=base.length;
  const included=use.checked&&notebook!==null;
  const s=total+(included?notebook:0),count=n+Number(included);
  $('[data-grades-result]').textContent=format(s,count);
  $('[data-grades-detail]').textContent=count?`Сума ${s} ÷ кількість ${count}.`:'Введи хоча б одну оцінку, яку треба врахувати.';
  $('[data-grades-without]').textContent=format(total,n);
  $('[data-grades-with]').textContent=notebook===null?'Оцінку за зошит не введено':format(total+notebook,n+1);
  result.hidden=false;
 }
 $('form').onsubmit=e=>{e.preventDefault();touched=true;calc();const bad=root.querySelector('[aria-invalid="true"]');if(bad)bad.focus();};
 use.onchange=()=>{touched=true;calc()};
 for(const el of [countIn,list,note])el.addEventListener('input',()=>{if(touched)calc()});
 $('[data-grades-sample]').onclick=()=>{countIn.value='3';list.value='8 10 12';note.value='6';use.checked=false;touched=true;calc();};
 $('[data-grades-clear]').onclick=()=>{$('form').reset();[countIn,list,note].forEach(el=>el.removeAttribute('aria-invalid'));result.hidden=err.hidden=true;touched=false;countIn.focus();};
 return true;
}
function mount(root,id){
 const m=models.find(x=>x.id===id);if(!root||!m)return false;
 if(id==='SIM-GRADES-01')return grades(root);
 const create=(tag,text,parent)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(parent)parent.append(el);return el};
 const section=create('section','',root);section.className='card task-model';create('h2',m.name,section);create('p',m.prompt,section);
 const form=create('form','',section);form.noValidate=true;const fields=create('div','',form);fields.className='model-fields';
 const inputs=m.fields.map(f=>{const label=create('label',f.name,fields), i=create(f.options?'select':'input','',label);
  if(f.options){for(const entry of f.options){const [key,label]=Array.isArray(entry)?entry:[entry,entry];create('option',label,i).value=key;}i.value=f.value;return i;}
  i.type=f.text?'text':'number';i.value=f.value;
  if(!f.text){i.required=true;i.min=f.min;i.max=f.max;i.step=f.step}else{i.maxLength=160}return i;});
 const bar=create('div','',form);bar.className='row';const go=create('button','Перевірити в моделі',bar);go.type='submit';
 m.presets.forEach((p,j)=>{const btn=create('button',p.join(' · ')||'Порожній рядок',bar);btn.type='button';btn.className='secondary';btn.title=`Приклад ${j+1}`;btn.onclick=()=>{inputs.forEach((i,k)=>i.value=p[k]);draw()}});
 const feedback=create('p','',section);feedback.setAttribute('role','status');
 const panel=create('div','',section);panel.hidden=true;const picture=create('div','',panel);picture.className='model-picture';create('h3','Хід виконання',panel);const trace=create('ol','',panel);create('h3','Що покаже програма',panel);const output=create('pre','',panel);output.dataset.modelOutput='';
 function stale(message){panel.hidden=true;output.textContent='';picture.replaceChildren();trace.replaceChildren();feedback.textContent=message;}
 form.addEventListener('input',()=>stale('Дані змінилися. Натисни «Перевірити в моделі».'));
 function draw(){
  const invalid=inputs.findIndex(el=>!el.validity.valid);
  if(invalid>=0){const f=m.fields[invalid];stale(f.name+': введи '+(f.step===1?'ціле ':'')+'число від '+f.min+' до '+f.max+'.');inputs[invalid].focus();return;}
  try{
  const r=m.run(inputs.map((i,j)=>(m.fields[j].text||m.fields[j].options)?i.value:Number(i.value)));
  picture.replaceChildren();if(r.sides)triangle(picture,r.sides);if(r.door)doorView(picture,r.door);if(r.temperatures)tempView(picture,r.temperatures,r.mean);trace.replaceChildren();r.trace.forEach(line=>create('li',line,trace));output.textContent=r.out;
  panel.hidden=false;feedback.textContent='Модель показала результат.';
 }catch(e){stale(e.message)}}
 form.onsubmit=e=>{e.preventDefault();draw()};
 return true;
}
window.PL_TASK_MODELS={models,mount};
})();
