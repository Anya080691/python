(()=>{
'use strict';
const ids=['repair-binary','repair-copy','tk-temperatures'];
const mount=(root,id)=>{
 if(!ids.includes(id))return false;
 const el=(tag,text,parent)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(parent)parent.append(n);return n;};
 const sec=el('section','',root);sec.className='card task-model repair-model';
 const out=(tag='pre')=>{const n=el(tag,'',sec);n.setAttribute('role','status');n.dataset.repairOutput='';return n;};
 const btn=(p,name,fn)=>{const n=el('button',name,p);n.type='button';n.onclick=fn;return n;};
 if(id==='repair-binary'){
  el('h2','Порівняй два пошуки',sec);el('p','Список відсортований: 2, 4, 7, 11, 16, 21, 30. Введи ціле число й переглянь, які індекси перевірять обидва алгоритми.',sec);
  const lab=el('label','Шукане число',sec), inp=el('input','',lab);inp.inputMode='numeric';inp.value='21';inp.maxLength=10;
  const row=el('div','',sec);row.className='row';
  const vals=[2,4,7,11,16,21,30];
  let linear=[],binary=[],at=0,left=[];
  const output=out();
  const draw=()=>{
   back.disabled=at===0;next.disabled=at>=Math.max(linear.length,binary.length);
   output.textContent=`Крок ${at}\nЛінійний: ${linear.slice(0,at).join(', ')||'—'}\nДвійковий: ${binary.slice(0,at).join(', ')||'—'}`+(next.disabled?`\nПеревірок: ${linear.length} і ${binary.length}. ${left.length?'Знайдено':'Збігів немає'}.`:'');
  };
  const start=btn(row,'Почати пошук',()=>{
   if(!/^[-+]?[0-9]{1,8}$/.test(inp.value.trim())){output.textContent='Введи ціле число.';back.disabled=next.disabled=true;return}
   const target=Number(inp.value);linear=[];binary=[];left=[];at=0;
   for(let i=0;i<vals.length;i++){linear.push(i);if(vals[i]===target){left.push(i);break}}
   for(let lo=0,hi=vals.length-1;lo<=hi;){
    const mid=Math.floor((lo+hi)/2);binary.push(mid);
    if(vals[mid]===target)break;
    if(vals[mid]<target)lo=mid+1;else hi=mid-1;
   }
   draw();
  });
  const back=btn(row,'Назад',()=>{at--;draw()});
  const next=btn(row,'Наступний крок',()=>{at++;draw()});
  back.className=next.className='secondary';
  start.click();
 }else if(id==='repair-copy'){
  el('h2','Хто поділяє той самий рядок?',sec);el('p','У всіх випадках починаємо з [[1, 2], [3, 4]]. Обери спосіб і запиши 9 у першу клітинку копії.',sec);
  const row=el('div','',sec);row.className='row';
  const output=out();
  const f=kind=>{
   const a=[[1,2],[3,4]], b=kind===0?a:kind===1?a.slice():a.map(x=>[...x]);
   b[0][0]=9;output.textContent=`Оригінал: ${JSON.stringify(a)}\nІнший список: ${JSON.stringify(b)}\n`+(kind===2?'Внутрішні рядки незалежні.':kind===1?'Зовнішній список інший, але перший внутрішній рядок спільний.':'Дві назви для того самого списку.');
  };
  btn(row,'Друга назва',()=>f(0));btn(row,'Поверхнева копія',()=>f(1));btn(row,'Глибока копія',()=>f(2));
  output.textContent='Обери спосіб.';
 }else{
  el('h2','Журнал температур',sec);el('p','Модель у браузері. Введи вигадані вимірювання через пробіли або в кілька рядків; зміни дані й порахуй знову.',sec);
  const label=el('label','Значення, °C',sec);
  const input=el('textarea','',label);input.rows=3;input.maxLength=300;input.value='-8 -2\n-5 -10';
  const row=el('div','',sec);row.className='row';
  el('h3','Зчитані вимірювання',sec);
  const readings=el('ul','',sec);readings.dataset.tempReadings='';
  const output=out('p');
  function calc(){
   readings.replaceChildren();
   const parts=input.value.trim()?input.value.trim().split(/\s+/):[];
   if(!parts.length){output.textContent='Введи хоча б одне вимірювання.';return}
   const invalid=parts.find(x=>!/^[-+]?[0-9]{1,3}$/.test(x));
   if(invalid){output.textContent=`«${invalid}» — введи ціле число від −999 до 999.`;return}
   const values=parts.map(Number);let small=values[0],large=values[0],sum=0;
   for(const x of values){if(x<small)small=x;if(x>large)large=x;sum+=x;el('li',String(x),readings)}
   output.textContent=`Мінімум: ${small}; максимум: ${large}. Середнє = ${sum} / ${values.length} °C`;
  }
  btn(row,'Обчислити',calc);
  const clear=btn(row,'Очистити',()=>{input.value='';readings.replaceChildren();output.textContent='Введи дані';input.focus()});
  clear.className='secondary';output.textContent='Натисни «Обчислити».';
 }
 return true;
};
window.PL_REPAIRS={ids,mount};
})();
