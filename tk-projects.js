(()=>{
'use strict';
const scale=1000000n;
function units(raw){
 const t=raw.trim().replace(',','.');
 if(t.length>24||!/^[-+]?(?:[0-9]+(?:\.[0-9]{0,6})?|\.[0-9]{1,6})$/.test(t))throw Error();
 const [i,f='']=t.replace(/^[-+]/,'').split('.');
 const n=BigInt(i||'0')*scale+BigInt(f.padEnd(6,'0'));
 if(n>scale*scale)throw Error();
 return t.startsWith('-')?-n:n;
}
function whole(t,min,max){
 if(!/^[0-9]{1,6}$/.test(t.trim()))throw Error();
 const n=Number(t);
 if(n<min||n>max)throw Error();
 return n;
}
function equations([a,b,c]){
 const [A,B,C]=[a,b,c].map(units), [x,y,z]=[A,B,C].map(Number);
 const show=v=>String(+v.toPrecision(10)).replace('.',',');
 if(A===0n){
  if(B===0n)return C===0n?'Безліч розв’язків':'Розв’язків немає';
  return 'Лінійне рівняння: x = '+show(-z/y);
 }
 const D=B*B-4n*A*C,prefix='D = '+show(Number(D)/1e12)+'. ';
 if(D<0n)return prefix+'Дійсних коренів немає';
 if(D===0n)return prefix+'Один корінь: x = '+show(-y/(2*x));
 const s=Math.sqrt(Number(D)),q=-0.5*(y+(y>=0?s:-s));
 const [first,second]=[q/x,z/q].sort((a,b)=>a-b);
 return prefix+'x₁ = '+show(first)+'; x₂ = '+show(second);
}
const projects={
 'tk-equations':{title:'Лінійне й квадратне рівняння',prompt:'Спробуй 1, −5, 6 (у полях використовуй звичайний мінус «-»). Потім у цьому самому вікні введи 0, 2, -8.',labels:['Коефіцієнт a','Коефіцієнт b','Коефіцієнт c'],action:'Розв’язати',error:'Введи три числа: до 6 знаків після коми, від −1 000 000 до 1 000 000.',solve:equations},
 'tk-bmi':{title:'Формула індексу маси тіла',prompt:'Вводь тільки вигадані числа. Це перевірка формули, не оцінка здоров’я.',labels:['Маса, кг','Зріст, см'],action:'Обчислити',error:'Введи додатну масу до 1000 кг і зріст від 1 до 300 см.',solve:([w,h])=>{
  const a=units(w),b=units(h);
  if(a<=0n||a>1000n*scale||b<scale||b>300n*scale)throw Error();
  const num=a*scale*1000000n,den=b*b;
  const k=(2n*num+den)/(2n*den);
  return 'Результат за формулою: '+k/100n+','+String(k%100n).padStart(2,'0');
 }},
 'tk-website':{title:'Кошторис розробки сайту',prompt:'Порівняй 3 сторінки за обома умовними тарифами: 300 і 500 грн за сторінку.',labels:['Кількість сторінок',['Тариф','Базовий','Розширений']],action:'Розрахувати',error:'Введи цілу кількість сторінок від 1 до 50.',solve:([pages,kind])=>'Кошторис: '+whole(pages,1,50)*(kind==='Базовий'?300:500)+' грн'},
 'tk-pizza':{title:'Умовне замовлення піци',prompt:'Порівняй два замовлення в одному вікні. Ціни умовні; нічого не надсилається.',labels:[['Розмір','Мала','Велика'],['Додаток','Без додатка','Додатковий сир'],'Кількість'],action:'Підрахувати',error:'Введи цілу кількість від 1 до 20.',solve:([size,topping,raw])=>{
  const n=whole(raw,1,20), total=((size==='Мала'?120:180)+(topping==='Додатковий сир'?25:0))*n;
  return `${size} · ${topping} · ${n} шт.\nРазом: ${total} грн`;
 }}
};
function mount(root,id){
 const p=projects[id];if(!p)return false;
 const el=(tag,txt,parent)=>{const n=document.createElement(tag);n.textContent=txt||'';if(parent)parent.append(n);return n;};
 const section=el('section','',root);section.className='card tk-model';
 el('h2',p.title,section);el('p','Модель у браузері; у файлі .py та сама логіка працює у вікні Tkinter.',section);el('p',p.prompt,section);
 const form=el('form','',section);const grid=el('div','',form);grid.className='model-fields';
 const fields=p.labels.map((entry)=>{
  const arr=Array.isArray(entry);const l=el('label',arr?entry[0]:entry,grid);
  const input=el(arr?'select':'input','',l);
  if(arr)entry.slice(1).forEach(item=>{el('option',item,input).value=item;});
  else{input.inputMode=id==='tk-equations'||id==='tk-bmi'?'decimal':'numeric';input.autocomplete='off';input.maxLength=24;}
  return input;
 });
 const row=el('div','',form);row.className='row';
 el('button',p.action,row).type='submit';
 const clear=el('button','Очистити',row);clear.type='button';clear.className='secondary';
 const result=el('p','Введи дані',section);result.setAttribute('role','status');result.className='tk-output';
 form.onsubmit=e=>{e.preventDefault();try{result.textContent=p.solve(fields.map(x=>x.value))}catch{result.textContent=p.error}};
 clear.onclick=()=>{form.reset();result.textContent='Введи дані';fields[0].focus()};
 return true;
}
window.PL_TK_PROJECTS={mount,ids:Object.keys(projects)};
})();
