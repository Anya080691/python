(()=>{
'use strict';
const ids=['collect-slices','collect-build','collect-search','collect-extrema'];
const examples={
 'collect-slices':['Зріз крок за кроком','Зміни межі або напрям. Побач, які позиції потрапляють у зріз.'],
 'collect-build':['Список росте по одному елементу','За один крок перевіряємо одне число. Стеж, коли викликається append().'],
 'collect-search':['Пошук першого збігу','Шукаємо від початку, доки не знайдемо потрібне число.'],
 'collect-extrema':['Мінімум і максимум без функцій','Виділено число поточного кроку. Порівняй його з попереднім мінімумом і максимумом.']
};
const nums=s=>{
 const a=s.trim()?s.trim().split(/\s+/):[];
 if(a.length>20||a.some(v=>!/^[-+]?\d{1,5}$/.test(v)))throw Error('Введи до 20 цілих чисел через пробіл, не більше п’яти цифр у кожному.');
 return a.map(Number);
};
const repr=a=>'['+a.join(', ')+']';
function mount(root,id){
 if(!ids.includes(id))return false;
 const el=(tag,txt,parent)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(parent)parent.append(n);return n;};
 const section=el('section','',root);section.className='card task-model collect-sim';
 el('h2',examples[id][0],section);el('p',examples[id][1],section);
 const controls=el('div','',section);controls.className='model-fields';
 const field=(name,value,type='text')=>{const l=el('label',name,controls),x=el('input','',l);x.type=type;x.value=value;x.maxLength=120;return x;};
 let input,start,stop,step,goal;
 if(id==='collect-slices'){
  input=field('Рядок','ПАЙТОН');start=field('Початок','1','number');stop=field('Межа','5','number');step=field('Крок','2','number');
 }else{
  input=field('Числа через пробіл',id==='collect-extrema'?'-8 -2 -5 -10':id==='collect-search'?'4 7 2 7':'-4 0 5 8 2 7');
  if(id==='collect-search')goal=field('Шукане число','7','number');
 }
 const row=el('div','',section);row.className='row';
 const btn=(label,fn)=>{const b=el('button',label,row);b.type='button';b.onclick=fn;return b};
 let frames=[],values=[],at=0;
 const begin=btn('Почати з цими даними',()=>init());
 const back=btn('Крок назад',()=>{at--;draw()});
 const forward=btn('Наступний крок',()=>{at++;draw()});
 back.className=forward.className='secondary';
 const strip=el('div','',section);strip.className='collect-cells';strip.setAttribute('aria-label','Елементи та їхні індекси');
 const desc=el('p','',section);desc.setAttribute('role','status');
 const output=el('pre','',section);output.dataset.collectOutput='';
 function draw(){
  back.disabled=at<=0;forward.disabled=at>=frames.length-1;
  const fr=frames[at];strip.replaceChildren();
  if(!fr){output.hidden=true;return}
  values.forEach((v,i)=>{const cell=el('span','',strip);if(i===fr.current)cell.dataset.current='true';if(fr.selected?.includes(i))cell.dataset.selected='true';
   el('small',String(i),cell);el('b',v===' '?'␣':String(v),cell)});
  desc.textContent=fr.text;output.hidden=false;output.textContent=fr.out;
 }
 function init(){
  at=0;frames=[];
  try{
   if(id==='collect-slices'){
    values=Array.from(input.value).slice(0,40);
    if(Array.from(input.value).length>40)throw Error('Скороти рядок до 40 символів.');
    const int=elmt=>{
     const s=elmt.value;if(elmt.validity.badInput||(s!==''&&(!/^-?\d+$/.test(s)||Math.abs(Number(s))>100)))throw Error('Межі й крок мають бути цілими від −100 до 100.');
     return s===''?null:Number(s);
    };
    const len=values.length,a=int(start),b=int(stop),h=int(step)??1;
    if(h===0)throw Error('Крок не може дорівнювати 0.');
    const bound=(x,fallback)=>x===null?fallback:Math.max(h>0?0:-1,Math.min(h>0?len:len-1,x<0?len+x:x));
    const first=bound(a,h>0?0:len-1),last=bound(b,h>0?len:-1), picked=[];
    frames.push({text:`Старт ${first}, межа ${last}, крок ${h}.`,out:'Зріз поки порожній.'});
    for(let i=first;h>0?i<last:i>last;i+=h){
     picked.push(i);frames.push({current:i,selected:[...picked],text:`Беремо індекс ${i}.`,out:picked.map(i=>values[i]).join('')});
    }
    frames.push({selected:[...picked],text:'Готово: кінцеву межу не беремо.',out:picked.map(i=>values[i]).join('')});
   }else{
    values=nums(input.value);
    if(id==='collect-extrema'){
     if(!values.length)frames.push({text:'У порожньому списку немає першого кандидата.',out:'Список порожній'});
     else{
      let low=values[0],high=values[0];
      frames.push({current:0,text:`Починаємо з першого числа ${low} і для мінімуму, і для максимуму.`,out:`Мінімум: ${low}; максимум: ${high}`});
      for(let i=1;i<values.length;i++){
       const x=values[i],beforeLow=low,beforeHigh=high;if(x<low)low=x;if(x>high)high=x;
       const change=x<beforeLow?'оновлюємо мінімум':x>beforeHigh?'оновлюємо максимум':'нічого не змінюємо';
       frames.push({current:i,text:`${x} < ${beforeLow}? ${x<beforeLow?'так':'ні'}. ${x} > ${beforeHigh}? ${x>beforeHigh?'так':'ні'}. Тому ${change}.`,out:`Мінімум: ${low}; максимум: ${high}`});
      }
     }
    }else if(id==='collect-search'){
     const raw=goal.value;if(!/^[+-]?\d{1,5}$/.test(raw))throw Error('Вкажи одне ціле шукане число.');
     const target=Number(raw);let found=false;
     frames.push({text:'До перевірки позиція −1: ще не знайшли.',out:'-1'});
     for(let i=0;i<values.length;i++){
      const yes=values[i]===target;
      frames.push({current:i,selected:yes?[i]:[],text:`Індекс ${i}: ${values[i]} == ${target}? ${yes?'Так. Зупиняємось.':'Ні, перевіряємо далі.'}`,out:String(yes?i:-1)});
      if(yes){found=true;break}
     }
     if(!found)frames.push({text:'Перевірили все. Числа немає.',out:'-1'});
    }else{
     const selected=[],out=[];
     frames.push({text:'Початковий список результату порожній.',out:'[]'});
     values.forEach((x,i)=>{
      const yes=x>0&&x%2===0;if(yes){selected.push(i);out.push(x)}
      frames.push({current:i,selected:[...selected],text:`${x}: ${yes?'додатне парне число, додаємо.':'не підходить, пропускаємо.'}`,out:repr(out)});
     });
    }
   }
  }catch(e){values=[];frames=[];desc.textContent=e.message}
  draw();
 }
 init();return true;
}
window.PL_COLLECTIONS={mount,ids};
})();
