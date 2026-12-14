(()=>{
'use strict';
const names={'tk-toplevel':'Два вікна одного застосунку','tk-button':'Натискання кнопки','tk-entry':'Поле та перевірка числа','tk-state':'Лічильник натискань','tk-project':'Вартість поїздки','tk-game':'Камінь, ножиці, папір'};
const moves=['Камінь','Ножиці','Папір'];
function mount(root,id){
 if(!names[id])return false;
 const el=(tag,txt,parent)=>{
  const node=document.createElement(tag);if(txt)node.textContent=txt;if(parent)parent.append(node);return node;
 };
 const section=el('section','',root);section.className='card tk-model';
 el('h2',names[id],section);
 el('p','Модель у браузері. Код Tkinter нижче відкриває справжнє вікно на комп’ютері.',section);
 const description=el('p','',section);
 const controls=el('div','',section);
 const output=el('p','',section);output.setAttribute('role','status');output.className='tk-output';
 const state=el('p','',section);state.className='muted';
 const btn=(label,fn,area=controls)=>{const b=el('button',label,area);b.type='button';b.onclick=fn;return b;};
 const field=(name,parent=controls)=>{const l=el('label',name,parent), inp=el('input','',l);inp.inputMode='numeric';inp.autocomplete='off';return inp;};
 const integer=x=>/^[+-]?\d+$/.test(x.trim())?BigInt(x.trim()):null;
 const result=(txt,handler)=>{output.textContent=txt;state.textContent=handler;};
 if(id==='tk-toplevel'){
  description.textContent='Натисни двічі «Відкрити довідку», потім закрий і знову відкрий її. Головне вікно не зникає.';
  el('p','Головне вікно: root',controls);
  let pane=null;
  const open=btn('Відкрити довідку',()=>{
   if(pane){result('Довідка вже відкрита','winfo_exists → lift; копію не створюємо.');pane.focus();return}
   pane=el('section','',controls);pane.className='tk-help-window';pane.tabIndex=-1;
   el('h3','Довідка',pane);el('p','Додаткове вікно працює поруч із головним.',pane);
   btn('Закрити довідку',()=>{pane.remove();pane=null;result('Довідку закрито','destroy закрив лише Toplevel; root залишився.');open.focus();},pane);
   result('Довідку відкрито','show_help → Toplevel(root)');pane.focus();
  });
  result('Довідку ще не відкрито','Працює один mainloop.');
 }else if(id==='tk-button'){
  description.textContent='Натисни «Показати» й простеж, коли змінюється напис.';
  result('Очікую натискання','Функція show ще не викликана.');
  btn('Показати',()=>result('Кнопку натиснуто','Натискання → show → label.config(...)'));
 }else if(id==='tk-entry'){
  description.textContent='Спробуй 7, а потім порожнє поле. В обох випадках натисни «Подвоїти».';
  const inp=field('Ціле число');result('Тут буде результат','Поле Entry повертає рядок.');
  btn('Подвоїти',()=>{const v=integer(inp.value);return v===null?result('Введи ціле число','calculate → except ValueError → показати підказку'):result(String(v*2n),'calculate → int(field.get()) → помножити на 2');});
 }else if(id==='tk-state'){
  description.textContent='Натисни «+1» двічі, потім «Скинути». Перевір, де програма запам’ятала 2.';
  let count=0;
  const draw=action=>result(String(count),action);
  const row=el('div','',controls);row.className='row';
  btn('+1',()=>{count++;draw('plus → count.set(count.get() + 1)');},row);
  btn('Скинути',()=>{count=0;draw('reset → count.set(0)');},row);
  draw('count починається з 0.');
 }else if(id==='tk-project'){
  description.textContent='Спробуй 12 км за 4 грн/км, а потім від’ємний тариф. В обох випадках натисни «Обчислити».';
  const grid=el('div','',controls);grid.className='model-fields';
  const a=field('Відстань, км',grid),b=field('Тариф, грн/км',grid);
  result('Введи дані','trip_cost ще не викликано.');
  btn('Обчислити',()=>{
   const x=integer(a.value),y=integer(b.value);
   if(x===null||y===null)return result('Введи два цілі числа','Некоректний текст → підказка');
   if(x<0n||y<0n)return result('Числа не можуть бути від’ємними','Від’ємне значення → підказка');
   result(`Вартість: ${x*y} грн`,`calculate → trip_cost(${x}, ${y}) → показати вартість`);
  });
 }else{
  description.textContent='Для перевірки задай конкретний хід комп’ютера або залиш випадковий. Натисни свій хід.';
  const label=el('label','Хід комп’ютера для перевірки',controls), choice=el('select','',label);
  for(const [key,name] of [['','Випадковий'],...moves.map(x=>[x,x])])el('option',name,choice).value=key;
  const row=el('div','',controls);row.className='row';
  moves.forEach(player=>btn(player,()=>{
   const computer=choice.value||moves[Math.floor(Math.random()*moves.length)];
   const answer=player===computer?'Нічия':moves[(moves.indexOf(player)+1)%moves.length]===computer?'Перемога':'Поразка';
   result(`Комп’ютер: ${computer}. ${answer}`,`play → outcome(${player}, ${computer}) → оновити напис`);
  },row));
  result('Зроби хід','Кнопка передає хід функції play.');
 }
 return true;
}
window.PL_TK_MODELS={mount,ids:Object.keys(names)};
})();
