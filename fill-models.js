(()=>{
'use strict';
const ids=['fill-enter','fill-one-line','fill-random'];
const names={'fill-enter':'Додавай по одному числу','fill-one-line':'Розділи один рядок','fill-random':'Згенеруй випадкові числа по одному'};
function mount(root,id){
 if(!ids.includes(id))return false;
 const el=(tag,txt,parent)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(parent)parent.append(n);return n;};
 const section=el('section','',root);section.className='card task-model fill-model';
 el('h2',names[id],section);const intro=el('p','',section);
 const form=el('form','',section);const fields=el('div','',form);fields.className='model-fields';
 const row=el('div','',form);row.className='row';
 const status=el('p','',section);status.setAttribute('role','status');
 const result=el('pre','',section);result.dataset.fillResult='';
 const label=(name,value,numeric=true)=>{
  const l=el('label',name,fields), x=el('input','',l);x.inputMode=numeric?'numeric':'text';x.value=value;x.maxLength=140;return x;
 };
 const btn=(name,fn,primary=false)=>{
  const b=el('button',name,row);b.type='button';if(!primary)b.className='secondary';b.onclick=fn;return b;
 };
 const val=(elem,min=-99999,max=99999)=>{
  const t=elem.value.trim(),n=Number(t);
  if(!/^[-+]?\d+$/.test(t)||n<min||n>max)throw Error(`Потрібне ціле число від ${min} до ${max}.`);
  return n;
 };
 const show=(xs,text)=>{result.textContent=typeof xs==='string'?xs:'['+xs.join(', ')+']';status.textContent=text;};
 if(id==='fill-one-line'){
  intro.textContent='Натисни «Розділити рядок», а потім «Перетворити на числа». Спершу всі елементи мають лапки: це текст.';
  const x=label('Усі числа одним рядком','8 10 12',false);
  let parts;
  const split=()=>{
   const t=x.value.trim();parts=t?t.split(/\s+/):[];
   show(JSON.stringify(parts).replaceAll('","','", "'),'split() створив список рядків. Тепер перетвори кожну частину на ціле число.');
   convert.disabled=false;
  };
  btn('Розділити рядок',split,true);
  const convert=btn('Перетворити на числа',()=>{
   if(!parts)return;
   try{const xs=parts.map(value=>val({value}));show(xs,'int() перетворив кожну частину. Тепер це список чисел.');}
   catch{show('','У цьому прикладі потрібні лише цілі числа через пробіл. Виправ рядок і розділи його знову.');}
  });
  convert.disabled=true;
  x.addEventListener('input',()=>{parts=null;convert.disabled=true;show('','Рядок змінено. Натисни «Розділити рядок».');});
  form.onsubmit=e=>{e.preventDefault();split()};
  show('','Введи числа через пробіл.');
  return true;
 }
 const random=id==='fill-random';
 intro.textContent=random?'Задай кількість і межі. Кожен крок робить новий випадковий вибір; обидві межі включено.':'Задай кількість і натисни «Почати». Вводь по одному числу й натискай Enter або «Додати число».';
 const n=label('Кількість елементів','3');
 const low=random?label('Від, включно','1'):null,high=random?label('До, включно','6'):null;
 const input=random?null:label('Наступне число','');
 let xs=[],goal=null,a,b;
 if(input)input.disabled=true;
 const start=()=>{
  xs=[];goal=null;
  try{
   const count=val(n,0,12);
   if(random){a=val(low,-100,100);b=val(high,-100,100);if(a>b)throw Error('Нижня межа не може бути більшою за верхню.');}
   goal=count;
   if(input){input.value='';input.disabled=!goal;if(goal)input.focus();}
   next.disabled=!goal;
   show(xs,goal?`values = []. Додай ${goal} елемент(ів).`:'n = 0. Порожній список готовий.');
  }catch(e){next.disabled=true;if(input)input.disabled=true;show(xs,e.message);}
 };
 btn('Почати',start,true);
 const addOne=()=>{
  if(goal===null||xs.length>=goal)return;
  try{
   const v=random?a+Math.floor(Math.random()*(b-a+1)):val(input);
   xs.push(v);
   if(input){input.value='';input.disabled=xs.length>=goal;if(!input.disabled)input.focus();}
   next.disabled=xs.length>=goal;
   show(xs,`append(${v}) · ${xs.length} із ${goal}.${next.disabled?' Список готовий.':''}`);
  }catch(e){show(xs,e.message);}
 };
 const next=btn(random?'Згенерувати наступне':'Додати число',addOne);
 if(input)input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addOne();}});
 next.disabled=true;
 for(const x of [n,low,high].filter(Boolean))x.addEventListener('input',()=>{goal=null;next.disabled=true;if(input)input.disabled=true;show([],'Параметри змінилися. Знову натисни «Почати».');});
 form.onsubmit=e=>{e.preventDefault();if(e.target!==form)return;if(!random&&document.activeElement===input)addOne();else if(goal===null)start();else if(random)addOne();};
 show([],'Почни з кількості елементів.');
 return true;
}
window.PL_FILL={mount,ids};
})();
