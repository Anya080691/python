(function(){
'use strict';
const models={
 'clean-diagram-start':{label:'Початкове число',value:5,min:-99,max:99,nodes:[['start','Початок',180,27],['io','Введи число',180,85],['action','Додай 2',180,143],['io','Покажи результат',180,201],['start','Кінець',180,259]],edges:[['M180 46V64'],['M180 104V122'],['M180 162V180'],['M180 220V238']],height:288},
 'clean-diagram-condition':{label:'Температура, °C',value:-2,min:-99,max:99,nodes:[['start','Початок',180,27],['io','Введи температуру',180,85],['decision','Менша за 0?',180,150],['io','Мороз',90,233],['io','Морозу немає',270,233],['start','Кінець',180,309]],edges:[['M180 46V64'],['M180 104V121'],['M66 150H90V212','Так',88,140],['M294 150H270V212','Ні',272,140],['M90 252V279H180V288'],['M270 252V279H180']],height:337},
 'clean-diagram-for':{label:'Кількість повторень N',value:3,min:0,max:5,nodes:[['start','Початок',180,27],['io','Введи N',180,85],['action','Зроблено: 0',180,143],['decision','Зроблено < N?',180,209],['io','Покажи «Привіт!»',180,280],['action','Додай 1',180,341],['start','Кінець',278,402]],edges:[['M180 46V64'],['M180 104V122'],['M180 162V180'],['M180 237V259','Так',200,250],['M180 299V320'],['M104 341H24V209H64','',0,0],['M294 209H345V402H333','Ні',323,199]],height:431}
};
const shapes={
 start:'<rect x="-54" y="-18" width="108" height="36" rx="18"/>',
 io:'<polygon points="-63,-18 82,-18 63,18 -82,18"/>',
 action:'<rect x="-75" y="-18" width="150" height="36" rx="2"/>',
 decision:'<polygon points="0,-27 113,0 0,27 -113,0"/>'
};
function mount(box,id){
 const m=models[id];if(!m)return;
 box.innerHTML=`<section class="card diagram-demo"><h2>Пройди схему крок за кроком</h2><p>Введи число й натискай «Наступний крок». Зараз виконується виділений блок.</p><label>${m.label}<input data-diagram-value type="number" min="${m.min}" max="${m.max}" step="1" value="${m.value}"></label><svg viewBox="0 0 366 ${m.height}" role="img" aria-label="Блок-схема уроку. Поточний крок описано під схемою."><defs><marker id="diagram-tip" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 4L0 8Z" fill="#36554c"/></marker></defs>${m.edges.map(([path,name,x,y])=>`<path d="${path}" fill="none" stroke="#36554c" stroke-width="2" ${path==='M270 252V279H180'?'':'marker-end="url(#diagram-tip)"'}/>${name?`<text x="${x}" y="${y}" text-anchor="middle">${name}</text>`:''}`).join('')}${m.nodes.map(([shape,name,x,y],i)=>`<g class="diagram-node" data-node="${i}" transform="translate(${x} ${y})">${shapes[shape]}<text text-anchor="middle" dominant-baseline="middle">${name.replace('<','&lt;')}</text></g>`).join('')}</svg><p data-diagram-step role="status"></p><p><b>Результат:</b> <span data-diagram-output></span></p><div class="row"><button type="button" data-diagram-next>Наступний крок</button><button type="button" data-diagram-reset class="secondary">Почати спочатку</button></div></section>`;
 const $=s=>box.querySelector(s), input=$('[data-diagram-value]'), next=$('[data-diagram-next]'), out=$('[data-diagram-output]'), step=$('[data-diagram-step]');
 let state,n,count,printed,isDone;
 function show(text){
  box.querySelectorAll('[data-node]').forEach((el,j)=>el.classList.toggle('current',j===state));
  step.textContent=text; out.textContent=printed.join(' · ')||'Поки нічого'; next.disabled=isDone;
 }
 function reset(){state=0;count=0;printed=[];isDone=false;n=null;input.disabled=false;show('Початок: підготуй число для введення.');}
 function end(index){state=index;isDone=true;show('Кінець. Більше кроків немає.');}
 next.onclick=()=>{
  if(state===0){
   if(input.value===''||!input.checkValidity()){show(`Введи ціле число від ${m.min} до ${m.max}.`);input.focus();return;}
   n=Number(input.value);input.disabled=true;state=1;show('Введення: отримали число '+n+'.');return;
  }
  if(id==='clean-diagram-start'){
   if(state===1){state=2;show('Дія: '+n+' + 2 = '+(n+2)+'.');}
   else if(state===2){state=3;printed.push(String(n+2));show('Виведення: показуємо результат.');}
   else end(4);
  }else if(id==='clean-diagram-condition'){
   if(state===1){state=2;show(`${n} < 0? Відповідь: «${n<0?'Так':'Ні'}».`);}
   else if(state===2){state=n<0?3:4;printed.push(n<0?'Мороз':'Морозу немає');show('Йдемо стрілкою «'+(n<0?'Так':'Ні')+'» і показуємо повідомлення.');}
   else end(5);
  }else{
   if(state===1){state=2;show('Лічильник починається з 0.');}
   else if(state===2||state===5){state=3;show(`${count} < ${n}? Відповідь: «${count<n?'Так':'Ні'}».`);}
   else if(state===3&&count===n)end(6);
   else if(state===3){state=4;printed.push('Привіт!');show('Виведення: показуємо «Привіт!».');}
   else if(state===4){state=5;count++;show(`Зроблено ${count} із ${n}. Повертаємося до ромба.`);}
  }
 };
 $('[data-diagram-reset]').onclick=reset;reset();
}
window.PL_DIAGRAMS={mount};
})();
