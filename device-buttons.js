(() => {
'use strict';
const devices={
watch:{
 name:'Секундомір',intro:'Кнопки змінюють стан секундоміра. «+1 секунда» подає один умовний сигнал часу; він рахується лише під час відліку.',
 events:['Старт','Пауза','+1 секунда','Скинути'],
 init:()=>({running:false,ticks:0}),
 step:(s,e)=>{if(e==='Старт')s.running=true;else if(e==='Пауза')s.running=false;else if(e==='+1 секунда'){if(s.running)s.ticks++}else if(e==='Скинути'){s.ticks=0;s.running=false}},
 say:s=>s.ticks+' с · '+(s.running?'відлік':'пауза'),
 initial:'running = False\nseconds = 0',
 logic:'    if button == "Старт":\n        running = True\n    elif button == "Пауза":\n        running = False\n    elif button == "+1 секунда":\n        if running:\n            seconds += 1\n    elif button == "Скинути":\n        seconds = 0\n        running = False',
 output:'mode = "відлік" if running else "пауза"\nprint(f"{seconds} с · {mode}")'
},
slides:{
 name:'Пульт презентації',intro:'Є п’ять слайдів. На першому і на останньому клавіші не можуть вийти за межі презентації.',
 events:['Назад','Далі','На початок'],
 init:()=>({pos:1}),
 step:(s,e)=>{if(e==='Назад'&&s.pos>1)s.pos--;else if(e==='Далі'&&s.pos<5)s.pos++;else if(e==='На початок')s.pos=1},
 say:s=>'Слайд '+s.pos+' із 5',
 initial:'slide = 1\nlast = 5',
 logic:'    if button == "Назад" and slide > 1:\n        slide -= 1\n    elif button == "Далі" and slide < last:\n        slide += 1\n    elif button == "На початок":\n        slide = 1',
 output:'print(f"Слайд {slide} із {last}")'
},
lift:{
 name:'Модель ліфта',intro:'Чотири поверхи. «Вгору» й «Вниз» змінюють поверх лише із закритими дверима. Це навчальна модель, не програма керування справжнім ліфтом.',
 events:['Відкрити','Закрити','Вгору','Вниз'],
 init:()=>({floor:1,open:false}),
 step:(s,e)=>{if(e==='Відкрити')s.open=true;else if(e==='Закрити')s.open=false;else if(!s.open&&e==='Вгору'&&s.floor<4)s.floor++;else if(!s.open&&e==='Вниз'&&s.floor>1)s.floor--},
 say:s=>'Поверх '+s.floor+' · двері '+(s.open?'відчинені':'зачинені'),
 initial:'floor = 1\ndoors_open = False',
 logic:'    if button == "Відкрити":\n        doors_open = True\n    elif button == "Закрити":\n        doors_open = False\n    elif button == "Вгору" and not doors_open and floor < 4:\n        floor += 1\n    elif button == "Вниз" and not doors_open and floor > 1:\n        floor -= 1',
 output:'doors = "відчинені" if doors_open else "зачинені"\nprint(f"Поверх {floor} · двері {doors}")'
}
};
const css='.pl-device{border:1px solid #b9cfdf;border-radius:12px;background:#f0f7fc;color:#18314b;padding:12px;margin:12px 0;overflow:hidden;font:inherit}.pl-device h3,.pl-device h4{margin:.2em 0 .45em}.pl-device label{display:block;max-width:100%}.pl-device select{max-width:100%;padding:8px;background:#fff;color:#18314b;border:1px solid #92aac2;border-radius:6px;font:inherit}.pl-device .pdb-actions{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}.pl-device button{min-height:39px;max-width:100%;padding:7px 9px;background:#fff;color:#18314b;border:1px solid #7894ad;border-radius:7px;cursor:pointer;font:inherit}.pl-device button:focus-visible,.pl-device select:focus-visible,.pl-device textarea:focus-visible{outline:2px solid #2065ba;outline-offset:1px}.pl-device .pdb-status{display:block;font-weight:700;background:#d5e8f5;padding:8px;border-radius:6px;overflow-wrap:anywhere}.pl-device .pdb-log{padding-inline-start:1.6em;max-height:170px;overflow:auto}.pl-device .pdb-log li{margin:.35em 0;overflow-wrap:anywhere}.pl-device details>summary{cursor:pointer;font-weight:700}.pl-device textarea{width:100%;max-width:100%;box-sizing:border-box;resize:vertical;margin-top:5px;padding:6px;font:13px ui-monospace,monospace;background:#fff;color:#18314b;border:1px solid #7894ad}.pl-device .pdb-hint{margin:5px 0;font-size:.9rem}';
const node=(t,c,cls)=>{const n=document.createElement(t);if(c!=null)n.textContent=c;if(cls)n.className=cls;return n};
const LIMIT=40;
function mount(root){
 if(!root)return 0;
 if(!document.querySelector('#pdb-css')){const n=node('style',css);n.id='pdb-css';document.head.append(n)}
 const sec=node('section',null,'pl-device');
 const title=node('h3','Кнопка створює подію'),label=node('label','Обери навчальний пристрій ');
 const choose=node('select');choose.setAttribute('aria-label','Навчальний пристрій');
 Object.entries(devices).forEach(([id,d])=>{const opt=node('option',d.name);opt.value=id;choose.append(opt)});label.append(choose);
 const intro=node('p'),status=node('output',null,'pdb-status');status.setAttribute('aria-label','Стан пристрою');status.setAttribute('aria-live','polite');
 const actions=node('div',null,'pdb-actions'),log=node('ol',null,'pdb-log');log.setAttribute('aria-label','Журнал подій');
 const hint=node('p',null,'pdb-hint');hint.setAttribute('role','status');
 const reset=node('button','Очистити журнал і почати знову');reset.type='button';
 const details=node('details');details.append(node('summary','Код Python для цих натискань'));
 const source=node('textarea');source.readOnly=true;source.rows=11;source.spellcheck=false;source.setAttribute('aria-label','Код Python для поточного журналу');
 const copy=node('button','Копіювати код');copy.type='button';const copyNotice=node('p',null,'pdb-hint');copyNotice.setAttribute('role','status');
 details.append(node('p','Запусти цей код у редакторі: він відтворить натискання і надрукує той самий підсумок.', 'pdb-hint'),source,copy,copyNotice);
 sec.append(title,label,intro,status,actions,node('h4','Журнал подій'),log,hint,reset,details);
 root.replaceChildren(sec);
 let d,state,events,rows;
 function render(){
  status.textContent=d.say(state);
  log.replaceChildren(...rows.map(x=>node('li',x)));
  if(!rows.length)hint.textContent='Ще немає натискань.';
  else hint.textContent='Подій: '+rows.length+' з '+LIMIT+(rows.length===LIMIT?'. Очисти журнал, щоб продовжити.':'.');
  for(const button of actions.children)button.disabled=rows.length>=LIMIT;
  source.value=d.initial+'\n\nbuttons = '+JSON.stringify(events)+'\nfor button in buttons:\n'+d.logic+'\n\n'+d.output;
 }
 function init(){
  d=devices[choose.value];state=d.init();events=[];rows=[];
  intro.textContent=d.intro;copyNotice.textContent='';
  const buttons=d.events.map(e=>{
   const b=node('button',e);b.type='button';
   b.onclick=()=>{if(events.length>=LIMIT)return;const before=d.say(state);d.step(state,e);const after=d.say(state);events.push(e);rows.push(e+': '+after+(before===after?' (без змін)':''));render()};
   return b;
  });
  actions.replaceChildren(...buttons);render();
 }
 choose.onchange=init;reset.onclick=init;
 copy.onclick=async()=>{
  try {await navigator.clipboard.writeText(source.value);copyNotice.textContent='Код скопійовано.';}
  catch {source.focus();source.select();copyNotice.textContent='Код виділено. Скористайся командою «Копіювати» на пристрої.';}
 };
 init();
 return 1;
}
window.PL_DEVICE_SIM=Object.freeze({mount});
})();
