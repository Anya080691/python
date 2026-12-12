(function(){
'use strict';
const D=window.PL_COURSE||{}, main=document.getElementById('main'), lessonMap = new Map((D.lessons||[]).map(v=>[v.id,v])), taskMap=new Map((D.tasks||[]).map(v=>[v.id,v]));
const sections=D.sections||[], supplements=D.supplements||[], route=sections.flatMap(x=>x.lessons||[]).filter(id=>lessonMap.has(id));
const read=(key)=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
const save=(key,state)=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
const progressKey='plab-clean-completed', quizKey='plab-clean-quiz';
const done={...read('plab10-completed'),...read(progressKey)}, checks={...read('plab10-quiz'),...read(quizKey)};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const frag=(kind,id)=>'#'+kind+(id?'/'+encodeURIComponent(id):'');
const list=(items,tag='ul')=>Array.isArray(items)&&items.length?`<${tag}>${items.map(s=>`<li>${esc(s)}</li>`).join('')}</${tag}>`:'';
const para=v=>v?String(v).split(/\n{2,}/).map(s=>`<p>${esc(s)}</p>`).join(''):'';
const textCard=(title,html)=>html?`<section class="card"><h2>${esc(title)}</h2>${html}</section>`:'';
const glyph=(check,id)=>check[id]?' <span class="done" aria-label="Опрацьовано">✓</span>':'';
function contents(s,expanded=false){return `<details ${expanded?'open':''}><summary>${esc(s.title)} <small>(${(s.lessons||[]).filter(id=>lessonMap.has(id)).length})</small></summary><ol>${(s.lessons||[]).filter(id=>lessonMap.has(id)).map(id=>`<li><a href="${frag('lesson',id)}">${esc(lessonMap.get(id).title)}</a>${glyph(done,id)}</li>`).join('')}</ol></details>`}
function textbook(){
 const n=route.filter(id=>done[id]).length, next=route.find(id=>!done[id])||route[0];
 main.innerHTML=`<section class="hero"><p class="eyebrow">Від перших команд до власних програм</p><h1>Інтерактивний підручник Python</h1><p class="lead">Читай пояснення, простежуй алгоритм, виконуй код і перевіряй себе. Рухайся послідовно або повертайся до будь-якої теми.</p><div class="row">${next?`<a class="action" href="${frag('lesson',next)}">${n&&n===route.length?'Повторити уроки':n?'Продовжити навчання':'Почати навчання'} →</a>`:''}<span class="stat">${n} із ${route.length} уроків опрацьовано</span></div></section><section class="card"><h2>Зміст підручника</h2><div class="toc">${sections.map((s,i)=>contents(s,i===0)).join('')}${supplements.length?`<details><summary>Додаткові матеріали</summary>${supplements.map(s=>contents(s)).join('')}</details>`:''}</div></section><div id="textbookEditor"></div>`;
 mountEditor(document.getElementById('textbookEditor'),'print("Привіт, Python!")');
}
function lessonNav(id){
 const i=route.indexOf(id), prev=i>0?route[i-1]:null,next=i>=0?route[i+1]:null;
 return `<div class="lesson-nav"><a class="secondary" href="#textbook">Зміст</a>${prev?`<a class="secondary" href="${frag('lesson',prev)}">← Попередній урок</a>`:''}${next?`<a class="action" href="${frag('lesson',next)}">Наступний урок →</a>`:''}</div>`;
}
function figure(chart){
 if(!chart)return '';
 const svg=typeof chart==='string'&&chart.trim().startsWith('<svg')?chart:chart.svg;
 if(svg){const src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);const alt=chart.alt||chart.description||'Блок-схема алгоритму';return `<figure><img class="scheme" src="${esc(src)}" alt="${esc(alt)}">${chart.caption?`<figcaption class="scheme-caption">${esc(chart.caption)}</figcaption>`:''}${list(chart.steps,'ol')}</figure>`;}
 const steps=Array.isArray(chart)?chart:chart.steps;return list(steps,'ol')||para(typeof chart==='string'?chart:chart.text);
}
const codeBlock=c=>`<pre><code>${esc(c)}</code></pre>`;
function lesson(id){
 const l=lessonMap.get(id);if(!l){missing('Не вдалося знайти урок.','#textbook');return;}
 const i=route.indexOf(id), b=l.beginner||{}, example=l.code||b.code||'', guided=l.guidedCase;
 const theory=[l.theory,b.theory].filter((a,i,a0)=>a&&a0.indexOf(a)===i).map(para).join('') || para(l.explain);
 const termMarkup=Array.isArray(l.terms)&&l.terms.length?`<dl>${l.terms.map(([k,v])=>`<dt><b>${esc(k)}</b></dt><dd>${esc(v)}</dd>`).join('')}</dl>`:'';
 const reason=(l.reasonedExamples||[]).map(x=>`<p><b>${esc(x.label)}</b> ${esc(x.text)}</p>`).join('');
 const practice=(l.missions||[]).map(m=>`<div class="card"><h3>${esc(m.title)}</h3>${para(m.task)}${m.check?`<details><summary>Критерій самоперевірки</summary>${para(m.check)}</details>`:''}</div>`).join('');
 const sourcePractice=(l.sourcePractice||[]).map(m=>`<div class="card"><h3>${esc(m.sourceTitle||m.title)}</h3>${para(m.task)}${m.check?`<details><summary>Критерій самоперевірки</summary>${para(m.check)}</details>`:''}</div>`).join('');
 const localLessons=[l.quiz,...(l.extraChecks||[])].filter(q=>q&&q.question&&q.options?.length);
 const codekind=l.codeKind||'', isPython=codekind==='python'||(!codekind&&!!example);
 const needsDesktop=(example.match(/^\s*(?:from|import)\s+(turtle|tkinter|pygame|machine)\b/m)||[])[1]||(/machine\.Pin|MicroPython/i.test(l.environment||'')?'machine':'');
 const desktopNote=needsDesktop?`<p class="muted">${needsDesktop==='machine'?'Цей приклад призначено для плати з MicroPython. У браузері він не керує обладнанням.':'Для цього прикладу потрібен Python із графічним середовищем на комп’ютері. У браузері він не відкриє вікно.'}</p>`:'';
 const expected=l.sampleOutput||l.expected;
 const scratch=l.scratchActivity;
 const advanced=l.deepDive, method=l.method38, extra=l.remediation42;
 const exerciseLinks=[...(l.proTasks||[]),...(extra?.ids||[])].filter((id,i,a)=>a.indexOf(id)===i&&taskMap.has(id));
 const extras=para(b.outcome)+para(b.experiment)+para(l.runEnvironment)+
 (advanced?para(advanced.concept)+para(advanced.walkthrough)+para(advanced.pitfall)+para(advanced.challenge):'')+
 (method?para(method.prereq)+para(method.check)+para(method.transfer):'')+
 (l.extraCode?'<h3>Ще один приклад</h3>'+codeBlock(l.extraCode)+para(l.extraExpected):'')+
 para(l.independent)+list(l.legacyTasks)+
 (extra?'<h3>Повторення після діагностики</h3>'+para(extra.theory)+(extra.code?codeBlock(extra.code):''):'')+
 (Array.isArray(l.rubric)&&l.rubric.length?'<h3>Критерії роботи</h3><ul>'+l.rubric.map(x=>'<li>'+esc(x[0])+': '+esc(x[1])+'–'+esc(x[2])+' б. '+esc(x[3])+'</li>').join('')+'</ul>':'');
 const worked=l.example&&l.example!==example?para(l.example):'';
 const trace=(l.codeTrace||[]).map(p=>`<li><code>${esc(p.code)}</code> ${esc(p.explain)}</li>`).join('');
 main.innerHTML=`${lessonNav(id)}<article class="lesson"><section class="hero"><p class="eyebrow">${i<0?'Додатковий матеріал':`Урок ${i+1} із ${route.length}`}</p><h1>${esc(l.title)}</h1><p class="lead">${esc(l.goal||b.goal||'')}</p></section>
 ${textCard('Пояснення',theory+termMarkup)}
 ${textCard('Ситуація й алгоритм',guided?`<h3>${esc(guided.title)}</h3>${para(guided.situation)}${list(guided.steps,'ol')}${para(guided.why)}${para(guided.change)}`:worked+list(l.steps||b.steps,'ol'))}
 ${textCard('Блок-схема',figure(l.flowchart||b.flowchart))}
 ${scratch?textCard('Вправа зі Scratch',para(scratch.mission)+list(scratch.blocks,'ol')+list(scratch.checks)+'<a href="https://scratch.mit.edu/projects/editor/">Відкрити Scratch (потрібен інтернет)</a>'):''}
 <div data-sim hidden></div><div data-extra-sim hidden></div>
 ${example?textCard(isPython?'Приклад коду Python':'Приклад команд',para(l.exampleCondition)+codeBlock(example)+(l.sampleInput?'<details><summary>Вхідні дані для прикладу</summary>'+codeBlock(l.sampleInput)+'</details>':'')+(expected?`<h3>Очікуваний результат</h3>${codeBlock(expected)}`:'')+para(l.explain)+(trace?`<details><summary>Код крок за кроком</summary><ol>${trace}</ol></details>`:'')+(isPython&&!needsDesktop?'<button type="button" class="secondary" data-try-example>Спробувати цей приклад у редакторі ↓</button>':desktopNote)):''}
 ${textCard('Що варто перевірити',para(l.mistake||l.pitfall)+reason)}
 ${practice?`<section class="card">${l.missions.length>1?`<details><summary>Практичні вправи (${l.missions.length})</summary>${practice}</details>`:`<h2>Практична вправа</h2>${practice}`}</section>`:''}
 ${sourcePractice?`<section class="card"><details><summary>Більше вправ</summary>${sourcePractice}</details></section>`:''}
 ${extras?`<section class="card"><details><summary>Додаткові пояснення й практикум</summary>${extras}</details></section>`:''}
 ${exerciseLinks.length?textCard('До банку задач','<ul>'+exerciseLinks.map(t=>`<li><a href="${frag('task',t)}">${esc(taskMap.get(t).title)}</a></li>`).join('')+'</ul>'):''}
 ${localLessons.length?'<section class="card checks" id="selfCheck"></section>':''}
 <div id="lessonEditor"></div><div class="row"><button id="markLesson" type="button" class="secondary">${done[id]?'✓ Урок опрацьовано':'Позначити урок опрацьованим'}</button></div></article>${lessonNav(id)}`;
 const sim=main.querySelector('[data-sim]');try{if(window.PL_SIMS?.mount){window.PL_SIMS.mount(sim,id,D);if(sim.childNodes.length)sim.hidden=false;}}catch(err){console.warn('Simulator unavailable:',id,err);}
 const extraSim=main.querySelector("[data-extra-sim]");try{window.PL_EXTRA_SIMS?.mount(extraSim,id);if(extraSim.childNodes.length)extraSim.hidden=false;}catch(err){console.warn("Extra simulator unavailable:",id,err);}
 try{
  const mounts={'clean-coordinate-nine':window.PL_COORD_SIM,'clean-device-events':window.PL_DEVICE_SIM,'clean-pin-demo':window.PL_PIN_SIM};
  if(mounts[id]){mounts[id].mount(extraSim);extraSim.hidden=!extraSim.childNodes.length;}
 }catch(err){console.warn('Interactive model unavailable:',id,err);}
 if(localLessons.length)mountCheck(main.querySelector('#selfCheck'),id,localLessons);
 const editRoot=main.querySelector('#lessonEditor');
 if(!needsDesktop&&(isPython||l.kind==='python'))mountEditor(editRoot,'');
 main.querySelector('[data-try-example]')?.addEventListener('click',()=>{mountEditor(editRoot,example,l.sampleInput??l.exampleInput??l.stdin??'');editRoot.scrollIntoView({block:'start'});editRoot.querySelector('textarea')?.focus({preventScroll:true});});
 main.querySelector('#markLesson').onclick=e=>{done[id]=true;save(progressKey,done);e.currentTarget.textContent='✓ Урок опрацьовано';};
}
function mountCheck(el,id,set){
 let at=0; const key=()=>id+':'+at;
 const picked=()=>Number.isInteger(checks[key()])?checks[key()]:at===0&&Number.isInteger(checks[id])?checks[id]:null;
 function draw(refresh=false){
 const q=set[at], choice=picked(), right=choice===Number(q.answer);
 el.innerHTML=`<h2>Самоперевірка</h2><p class="eyebrow">Запитання ${at+1} із ${set.length}</p><h3 tabindex="-1">${esc(q.question)}</h3><div class="options">${q.options.map((s,j)=>`<button type="button" data-pick="${j}" aria-pressed="${j===choice}">${esc(s)}</button>`).join('')}</div><p class="feedback ${choice===null?'':right?'correct':'wrong'}" role="status">${choice===null?'':right?esc('Правильно. '+(q.feedback||'')):'Спробуй ще раз.'}</p>${set.length>1?`<div class="row"><button type="button" class="secondary" data-step="-1" ${at===0?'disabled':''}>Попереднє запитання</button><button type="button" class="secondary" data-step="1" ${at===set.length-1?'disabled':''}>Наступне запитання</button></div>`:''}`;
 el.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{checks[key()]=Number(btn.dataset.pick);save(quizKey,checks);draw();el.querySelector('[data-pick="'+btn.dataset.pick+'"]')?.focus({preventScroll:true});});
 el.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>{at+=Number(btn.dataset.step);draw(true);});
 if(refresh)el.querySelector('h3').focus({preventScroll:true});
 }draw();
}
const normalized=x=>String(x??'').normalize('NFC').toLocaleLowerCase('uk').replace(/[’‘ʼ']/g,"'");
const allTasks=D.tasks||[], levels=[...new Set(allTasks.map(t=>t.level).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'uk')), topics=[...new Set(allTasks.map(t=>t.topic).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'uk'));
const index=allTasks.map(t=>({t,search:normalized([t.id,t.title,t.topic,t.statement||t.question].join(' '))}));
const bankPrefs={query:'',topic:'',level:'',page:0};
function optionList(values,all){return `<option value="">${esc(all)}</option>`+values.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')}
function bank(){
 main.innerHTML=`<section class="hero"><p class="eyebrow">Від пошуку до власного розв’язання</p><h1>Банк задач</h1><p>Знайди вправу за темою, рівнем або словами з умови. Умова окрема від поля для твого коду.</p></section><section class="card"><div class="filters"><label>Пошук<input id="taskSearch" type="search" placeholder="Тема, слово в умові або номер"></label><label>Тема<select id="taskTopic">${optionList(topics,'Усі теми')}</select></label><label>Рівень<select id="taskLevel">${optionList(levels,'Усі рівні')}</select></label></div><div class="row"><button type="button" class="secondary" id="clearBank">Скинути фільтри</button><p id="bankCount" role="status"></p></div></section><div id="bankResults"></div>`;
 const q=main.querySelector('#taskSearch'), topic=main.querySelector('#taskTopic'), level=main.querySelector('#taskLevel'), dest=main.querySelector('#bankResults'), count=main.querySelector('#bankCount');
 const size=12;
 function show(){
 const words=normalized(bankPrefs.query).trim().split(/\s+/).filter(Boolean);
 const items=index.filter(x=>(!bankPrefs.topic||x.t.topic===bankPrefs.topic)&&(!bankPrefs.level||x.t.level===bankPrefs.level)&&words.every(w=>x.search.includes(w)));
 const pages=Math.ceil(items.length/size);bankPrefs.page=Math.max(0,Math.min(bankPrefs.page,pages-1));
 const start=bankPrefs.page*size;
 count.textContent=`Знайдено: ${items.length} із ${allTasks.length}`;
 dest.innerHTML=items.slice(start,start+size).map(({t})=>`<article class="task-card"><div class="task-meta">${[t.id,t.topic,t.level].filter(Boolean).map(x=>`<span class="badge">${esc(x)}</span>`).join('')}</div><h2><a href="${frag('task',t.id)}">${esc(t.title||t.topic||t.id)}</a></h2>${para(String(t.statement||t.question||'').length>215?String(t.statement||t.question).slice(0,212)+'…':t.statement||t.question)}<a class="secondary" href="${frag('task',t.id)}">Відкрити задачу</a></article>`).join('')||'<p class="card">Збігів немає. Скороти пошукову фразу або скинь фільтри.</p>';
 if(pages>1)dest.insertAdjacentHTML('beforeend',`<div class="lesson-nav"><button class="secondary" type="button" data-bank-page="-1" ${bankPrefs.page===0?'disabled':''}>← Попередня</button><span>Сторінка ${bankPrefs.page+1} із ${pages}</span><button class="secondary" type="button" data-bank-page="1" ${bankPrefs.page>=pages-1?'disabled':''}>Наступна →</button></div>`);
 dest.querySelectorAll('[data-bank-page]').forEach(btn=>btn.onclick=()=>{bankPrefs.page+=Number(btn.dataset.bankPage);show();dest.firstElementChild?.scrollIntoView({block:'start'});});
 }
 function edit(){Object.assign(bankPrefs,{query:q.value,topic:topic.value,level:level.value,page:0});show();}
 [q.value,topic.value,level.value]=[bankPrefs.query,bankPrefs.topic,bankPrefs.level];
 q.addEventListener('input',edit);topic.addEventListener('change',edit);level.addEventListener('change',edit);
 main.querySelector('#clearBank').onclick=()=>{q.value=topic.value=level.value='';edit();q.focus();};
 show();
}
function task(id){
 const t=taskMap.get(id);if(!t){missing('Не вдалося знайти задачу.','#bank');return;}
 const tests=Array.isArray(t.tests)?t.tests:[];
 const solution=typeof t.solution==='string'?t.solution:typeof t.answer==='string'?t.answer:'';
 main.innerHTML=`<div class="lesson-nav"><a class="secondary" href="#bank">← До банку задач</a></div><article class="card"><div class="task-meta">${[t.id,t.topic,t.level].filter(Boolean).map(x=>`<span class="badge">${esc(x)}</span>`).join('')}</div><h1>${esc(t.title||t.id)}</h1><h2>Умова</h2>${para(t.statement||t.question)}${t.criteria?`<h3>Що перевірити</h3>${para(t.criteria)}`:''}${t.hint?`<details><summary>Підказка</summary>${para(t.hint)}</details>`:''}</article>
 ${tests.length?`<section class="card"><h2>Контрольні приклади</h2>${tests.map((x,i)=>`<details class="tests"><summary>Приклад ${i+1}</summary><h3>Вхідні дані</h3>${x.input===''?'<p>Без введення.</p>':codeBlock(x.input)}<h3>Очікуваний результат</h3>${codeBlock(x.output??x.expected??'')}${typeof x.input==='string'?`<button class="secondary" type="button" data-test-input="${i}">Перенести дані в редактор</button>`:''}</details>`).join('')}</section>`:t.expected?textCard('Очікуваний результат',codeBlock(t.expected)):''}
 <div id="taskEditor"></div>${solution?`<section class="card"><details><summary>${esc(t.answerTitle||'Зразок розв’язання')}</summary>${t.answerType==='code'?codeBlock(solution):para(solution)}${para(t.explanation)}</details></section>`:''}`;
 const editor=main.querySelector('#taskEditor');mountEditor(editor,'');
 main.querySelectorAll('[data-test-input]').forEach(btn=>btn.onclick=()=>{editor.querySelector('[data-stdin]').value=tests[Number(btn.dataset.testInput)].input;editor.querySelector('[data-input-panel]').open=true;editor.scrollIntoView({block:'start'});editor.querySelector('[data-stdin]').focus({preventScroll:true});});
}
function missing(message,href){main.innerHTML=`<section class="card"><h1>${esc(message)}</h1><a class="secondary" href="${href}">Повернутися до змісту</a></section>`;}
function render(){
 let [page,id='']=location.hash.slice(1).split('/');
 if(page==='main'){main.focus();return;}
 try{id=decodeURIComponent(id)}catch{id='';}
 const bankActive=page==='bank'||page==='task';
 for(const [target,on] of [['nav-text',!bankActive],['nav-bank',bankActive]]){const a=document.getElementById(target);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 if(!D.lessons)missing('Дані курсу не завантажено. Перевір, чи всі файли розпаковано в одну папку.','#textbook');
 else if(page==='lesson')lesson(id);
 else if(page==='task')task(id);
 else if(page==='bank')bank();
 else textbook();
 document.title=(main.querySelector('h1')?.textContent||'Python Lab')+' | Python Lab';
 window.scrollTo(0,0);main.focus({preventScroll:true});
}
const swOK=window.isSecureContext&&location.protocol!=='file:'&&'serviceWorker' in navigator&&typeof MessageChannel==='function';
let reg=null;
function register(){if(!reg)reg=navigator.serviceWorker.register('./sw.js').catch(e=>{reg=null;throw e});return reg;}
if(swOK) register().catch(()=>{});
async function controller(){
 await register();const sw=navigator.serviceWorker;if(sw.controller)return sw.controller;
 return new Promise((resolve,reject)=>{
 let timer;
 const onChange=()=>{if(sw.controller){clearTimeout(timer);sw.removeEventListener('controllerchange',onChange);resolve(sw.controller);}};
 timer=setTimeout(()=>{sw.removeEventListener('controllerchange',onChange);reject(new Error('Не вдалося підключити офлайн-сховище. Перезавантаж сторінку.'));},16000);
 sw.addEventListener('controllerchange',onChange);onChange();
 });
}
async function cacheRequest(command,onProgress){
 const worker=await controller(), channel=new MessageChannel();
 return new Promise((resolve,reject)=>{
 let timer;const close=()=>{clearTimeout(timer);channel.port1.close();};
 const arm=()=>{clearTimeout(timer);timer=setTimeout(()=>{close();reject(new Error('Минув час очікування. Спробуй знову.'));},command==='download'?80000:12000);};
 channel.port1.onmessage=({data:d})=>{if(d?.progress){onProgress?.(d.progress,d.total);arm();return;}close();d?.ok?resolve(d):reject(new Error(d?.error||'Помилка кешування.'));};
 arm();try{worker.postMessage({command},[channel.port2]);}catch(e){close();reject(e);}
 });
}
function makeRunner(){
 let w=null, p=null;
 function close(reason){if(w)w.terminate();w=null;if(p){clearTimeout(p.timer);p.reject(new Error(reason));p=null;}}
 return {close, run(code,stdin,timeout){if(p)return Promise.reject(new Error('Код уже виконується.'));if(!w){w=new Worker('./python-worker.js');w.onmessage=({data})=>{if(!p)return;clearTimeout(p.timer);const current=p;p=null;data?.ok?current.resolve(data):current.reject(new Error(data?.error||'Не вдалося виконати код.'));};w.onerror=e=>close(e.message||'Не вдалося відкрити редактор.');}return new Promise((resolve,reject)=>{p={resolve,reject,timer:setTimeout(()=>close('Виконання зупинено: минув час очікування.'),timeout)};w.postMessage({code,stdin});});}};
}
let stopActive=null;
function mountEditor(parent,code='',stdin=''){
 if(!parent)return;
 if(parent.firstElementChild){parent.querySelector('[data-source]').value=code;parent.querySelector('[data-stdin]').value=stdin;parent.querySelector('[data-input-panel]').open=!!stdin||/\binput\s*\(/.test(code);return;}
 parent.append(document.getElementById('editor-template').content.cloneNode(true));
 const $=s=>parent.querySelector(s),source=$('[data-source]'), data=$('[data-stdin]'),run=$('[data-run]'),stop=$('[data-stop]'),prep=$('[data-prepare]'),output=$('[data-output]'),status=$('[data-offline]'), saveCode=$('[data-save]');
 const runner=makeRunner();stopActive=()=>runner.close('Виконання зупинено.');
 source.value=code;data.value=stdin;const inputPanel=$('[data-input-panel]');inputPanel.open=!!stdin||/\binput\s*\(/.test(code);source.addEventListener('input',()=>{if(/\binput\s*\(/.test(source.value))inputPanel.open=true;});
 if(!swOK){
  prep.hidden=true;run.disabled=true;
  status.textContent=location.protocol==='file:'?'Локальний файл відкриває матеріали. Для запуску в браузері відкрий сайт через HTTPS або збережи код як .py і запусти у встановленому Python.':'Для запуску коду відкрий підручник через HTTPS.';
 }else{
  status.textContent='Перевіряю офлайн-режим…';prep.disabled=true;
  cacheRequest('status').then(({ready})=>{status.textContent=ready?'Базовий Python готовий офлайн у цьому браузері.':'Перша підготовка потребує інтернету (близько 14 МБ). Додаткові пакети потребують мережі.';prep.disabled=ready;prep.textContent=ready?'Python готовий офлайн':'Підготувати Python офлайн';}).catch(e=>{status.textContent=e.message;prep.disabled=false;});
  prep.onclick=async()=>{
   prep.disabled=run.disabled=true;prep.textContent='Готую Python…';status.textContent='Завантажую файли для офлайн-роботи…';
   let ready=false;
   try{await cacheRequest('download',(n,total)=>{status.textContent=`Збережено ${n} із ${total} файлів…`;});status.textContent='Перевіряю запуск Python…';const smoke=await runner.run('print(6 * 7)','',90000);if(smoke.output.trim()!=='42')throw new Error('Перевірка запуску не пройшла.');ready=(await cacheRequest('confirm')).ready;if(!ready)throw new Error('Офлайн-файли не збережено.');prep.textContent='Python готовий офлайн';status.textContent='Базовий Python готовий офлайн у цьому браузері.';}catch(e){status.textContent='Поки не готово: '+e.message;prep.textContent='Повторити підготовку';}finally{run.disabled=false;prep.disabled=ready;}
  };
 }
 saveCode.onclick=()=>{const u=URL.createObjectURL(new Blob([source.value],{type:'text/x-python;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='python_lab.py';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);};
 run.onclick=async()=>{
 if(!source.value.trim()){output.textContent='Напиши хоча б одну команду.';return;}
 const old=prep.disabled;run.disabled=prep.disabled=true;stop.hidden=false;$('[data-plot]').hidden=true;output.textContent='Запускаю Python…';
 try{const r=await runner.run(source.value,data.value,90000);output.textContent=r.output||(r.plot?'Графік готовий.':'Програма завершилася без текстового виведення.');if(r.plot){$('[data-plot]').src='data:image/png;base64,'+r.plot;$('[data-plot]').hidden=false;}}
 catch(e){output.textContent=e.message;}
 finally{run.disabled=false;prep.disabled=old;stop.hidden=true;}
 };
 stop.onclick=()=>runner.close('Виконання зупинено.');
}
window.addEventListener('hashchange',()=>{if(location.hash!=='#main'){stopActive?.();stopActive=null;}render();});render();
})();
