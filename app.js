(function(){
'use strict';
const D=window.PL_COURSE||{}, main=document.getElementById('main'), lessonMap = new Map((D.lessons||[]).map(v=>[v.id,v])), taskMap=new Map((D.tasks||[]).map(v=>[v.id,v]));
const models=window.PL_TASK_MODELS?.models||[];
const modelByTask=new Map(models.map(m=>[m.id,m]));
const diagramIds=[...(window.PL_REPAIRS?.ids||[]),...(window.PL_FILL?.ids||[]),...(window.PL_COLLECTIONS?.ids||[]),...(window.PL_TK_PROJECTS?.ids||[]),...(window.PL_TK_MODELS?.ids||[]),'clean-diagram-start','clean-diagram-condition','clean-diagram-for','clean-coordinate-nine','clean-device-events','clean-pin-demo'];
const sections=D.sections||[], supplements=D.supplements||[], route=sections.flatMap(x=>x.lessons||[]).filter(id=>lessonMap.has(id));
const read=(key)=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
const save=(key,state)=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
const progressKey='plab-clean-completed', quizKey='plab-clean-quiz';
const done={...read('plab10-completed'),...read(progressKey)}, checks={...read('plab10-quiz'),...read(quizKey)};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const frag=(kind,id)=>'#'+kind+(id?'/'+encodeURIComponent(id):'');
const list=(items,tag='ul')=>Array.isArray(items)&&items.length?`<${tag}>${items.map(s=>`<li>${esc(s)}</li>`).join('')}</${tag}>`:'';
const para=v=>v?String(v).split(/\n{2,}/).map(s=>`<p>${esc(s)}</p>`).join(''):'';
const textCard=(title,html)=>html?`<section class="card reading-section"><h2>${esc(title)}</h2>${html}</section>`:'';
const glyph=(check,id)=>check[id]?' <span class="done" aria-label="Опрацьовано">✓</span>':'';
function contents(s,expanded=false){return `<details ${expanded?'open':''}><summary>${esc(s.title)} <small>(${(s.lessons||[]).filter(id=>lessonMap.has(id)).length})</small></summary><ol>${(s.lessons||[]).filter(id=>lessonMap.has(id)).map(id=>`<li><a href="${frag('lesson',id)}">${esc(lessonMap.get(id).title)}</a>${glyph(done,id)}</li>`).join('')}</ol></details>`}
function textbook(){
 const n=route.filter(id=>done[id]).length, next=route.find(id=>!done[id])||route[0];
 main.innerHTML=`<section class="hero"><p class="eyebrow">Від перших команд до власних програм</p><h1>Інтерактивний підручник Python</h1><p class="lead">Читай пояснення, простежуй алгоритм, виконуй код і перевіряй себе. Рухайся послідовно або повертайся до будь-якої теми.</p><div class="row">${next?`<a class="action" href="${frag('lesson',next)}">${n&&n===route.length?'Повторити уроки':n?'Продовжити навчання':'Почати навчання'} →</a>`:''}<a class="secondary" href="#simulators">Симулятори в підручнику</a><a class="secondary" href="./python-reference.html">Довідник Python</a><span class="stat">${n} із ${route.length} уроків опрацьовано</span></div></section><section class="card"><h2>Зміст підручника</h2><div class="toc">${sections.map((s,i)=>contents(s,i===0)).join('')}${supplements.length?`<details><summary>Додаткові матеріали</summary>${supplements.map(s=>contents(s)).join('')}</details>`:''}</div></section><div id="textbookEditor"></div>`;
 mountEditor(document.getElementById('textbookEditor'),'print("Привіт, Python!")');
}
function simulatorIndex(){
 const ids=new Set([...models.map(m=>m.lesson),...diagramIds,...(window.PL_INTEGRATED_LABS?.ids||[]),...(window.PL_SIMS?.lessonIds?.(D)||[]),...(window.PL_EXTRA_SIMS?.lessonIds||[])]);
 const tiles=[...sections,...supplements].map(group=>{
  const rows=(group.lessons||[]).filter(id=>ids.has(id)&&lessonMap.has(id));
  return rows.length?textCard(group.title,'<ul>'+rows.map(id=>{
   const related=models.filter(m=>m.lesson===id&&!m.lessonOnly);
   const integrated=window.PL_INTEGRATED_LABS?.models?.[id];
   const original=diagramIds.includes(id)||(window.PL_SIMS?.lessonIds?.(D)||[]).includes(id)||(window.PL_EXTRA_SIMS?.lessonIds||[]).includes(id);
   return (original||(!related.length&&!integrated)?`<li><a href="${frag('model',id)}">${esc(lessonMap.get(id).title)}</a></li>`:'')+
    (integrated?`<li><a href="${frag('integrated-model',id)}">${esc(integrated.title)}</a></li>`:'')+
    related.map(m=>`<li><a href="${frag('practice',m.id)}">${esc(m.name)}</a></li>`).join('');
  }).join('')+'</ul>'):'';
 }).join('');
 main.innerHTML=`<section class="hero"><p><a href="#textbook">← До підручника</a></p><h1>Симулятори в підручнику</h1><p>Обери тему. Посилання відкриває саму модель. У пов’язаних вправах після моделі можна написати програму.</p></section>${tiles}`;
}
function modelMarkup(m){return `<h2>Що зробити</h2>${para(m.task)}${list(m.steps,'ol')}<p><strong>Дані для програми.</strong> ${esc(m.input)}</p>`;}
function lessonNav(id){
 const i=route.indexOf(id), prev=i>0?route[i-1]:null,next=i>=0?route[i+1]:null;
 return `<div class="lesson-nav lesson-links"><a class="secondary" href="#textbook">Зміст</a>${prev?`<a class="secondary" href="${frag('lesson',prev)}" aria-label="Попередній урок">← Назад</a>`:''}${next?`<a class="action" href="${frag('lesson',next)}" aria-label="Наступний урок">Далі →</a>`:''}</div>`;
}
function figure(chart){
 if(!chart)return '';
 const svg=typeof chart==='string'&&chart.trim().startsWith('<svg')?chart:chart.svg;
 if(svg){const src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);const alt=chart.alt||chart.description||'Блок-схема алгоритму';return `<figure><img class="scheme" src="${esc(src)}" alt="${esc(alt)}">${chart.caption?`<figcaption class="scheme-caption">${esc(chart.caption)}</figcaption>`:''}${list(chart.steps,'ol')}</figure>`;}
 const steps=Array.isArray(chart)?chart:chart.steps;return list(steps,'ol')||para(typeof chart==='string'?chart:chart.text);
}
const codeBlock=c=>`<pre><code>${esc(c)}</code></pre>`;
function integratedCard(t){
 const examples=(t.tests||[]).slice(0,2).map((test,i)=>`<div class="integrated-example"><b>Приклад ${i+1}</b><p>Вхідні дані</p>${codeBlock(test.input===''?'Без введення':test.input==='\n'?'Порожній рядок':test.input)}<p>Результат</p>${codeBlock(test.output)}</div>`).join('');
 return `<article class="integrated-exercise"><h3>${esc(t.title)}</h3>${para(t.statement)}<p class="muted">${esc(t.sourceLabel)}</p>${t.scenarioExample?`<p><b>Сценарій:</b> ${esc(t.scenarioExample)}</p>`:''}${examples?`<details><summary>Контрольні приклади</summary>${examples}</details>`:''}<details><summary>Як розв’язати: пояснення і код</summary>${para(t.explanation)}${codeBlock(t.solution)}${t.desktopFile?`<p>Для Python на комп’ютері. <a href="./${esc(t.desktopFile)}" download>Завантажити .py</a></p>`:`<button class="secondary" type="button" data-integrated-run="${esc(t.id)}">Перенести код і дані в редактор ↓</button>`}</details><p><a href="${frag('task',t.id)}">Відкрити задачу та самоперевірку</a></p></article>`;
}
function lesson(id, jump, practiceId){
 const l=lessonMap.get(id);if(!l){missing('Не вдалося знайти урок.','#textbook');return;}
 const i=route.indexOf(id), b=l.beginner||{}, example=l.code||b.code||'', guided=l.guidedCase;
 const theory=[l.theory,b.theory].filter((a,i,a0)=>a&&a0.indexOf(a)===i).map(para).join('') || para(l.explain);
 const termMarkup=Array.isArray(l.terms)&&l.terms.length?`<dl>${l.terms.map(([k,v])=>`<dt><b>${esc(k)}</b></dt><dd>${esc(v)}</dd>`).join('')}</dl>`:'';
 const references=(l.referenceLinks||[]).filter(x=>Array.isArray(x)&&/^https:\/\/docs\.python\.org\//.test(x[1])).map(([title,url])=>`<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a></li>`).join('');
 const guide=(l.syntaxGuide||[]).map(([code,why])=>`<dt><code>${esc(code)}</code></dt><dd>${esc(why)}</dd>`).join('');
 const related=(l.relatedLessons||[]).filter(([,id])=>lessonMap.has(id)).map(([label,id])=>`<li><a href="${frag('lesson',id)}">${esc(label)}</a></li>`).join('');
 const reason=(l.reasonedExamples||[]).map(x=>`<p><b>${esc(x.label)}</b> ${esc(x.text)}</p>`).join('');
 const practice=(l.missions||[]).map(m=>`<div class="mission"><h3>${esc(m.title)}</h3>${para(m.task)}${m.check?`<details><summary>Що має вийти</summary>${para(m.check)}</details>`:''}</div>`).join('');
 const sourcePractice=(l.sourcePractice||[]).map(m=>`<div class="card"><h3>${esc(m.sourceTitle||m.title)}</h3>${para(m.task)}${m.check?`<details><summary>Критерій самоперевірки</summary>${para(m.check)}</details>`:''}</div>`).join('');
 const localLessons=[l.quiz,...(l.extraChecks||[])].filter(q=>q&&q.question&&q.options?.length);
 const codekind=l.codeKind||'', isPython=codekind==='python'||(!codekind&&!!example);
 const needsDesktop=(example.match(/^\s*(?:from|import)\s+(turtle|tkinter|pygame|machine)\b/m)||[])[1]||(/machine\.Pin|MicroPython/i.test(l.environment||'')?'machine':'');
 const desktopNote=needsDesktop?`<p class="muted">${needsDesktop==='machine'?'Цей приклад призначено для плати з MicroPython. У браузері він не керує обладнанням.':'Для цього прикладу потрібен Python із графічним середовищем на комп’ютері. У браузері він не відкриє вікно.'}</p>`:'';
 const desktopDownload=/^tk-[a-z]+\.py$/.test(l.desktopFile||'')?`<p><a class="secondary" href="./examples/${esc(l.desktopFile)}" download>Завантажити приклад .py</a></p>`:'';
 const expected=l.sampleOutput||l.expected;
 const scratch=l.scratchActivity;
 const advanced=l.deepDive, method=l.method38, extra=l.remediation42;
 const practiceRoute=groups.flatMap(g=>g.guide).filter(key=>{const t=taskMap.get(key);return t&&(curated[key]?.lesson||BR.lessonOverrides?.[key]||BR.lessonByTopic?.[t.topic])===id&&!models.some(m=>m.id===key&&m.lesson===id);});
 const exerciseLinks=[...practiceRoute,...(l.proTasks||[]),...(extra?.ids||[])].filter((key,i,a)=>a.indexOf(key)===i&&taskMap.has(key));
 const integrated=(l.integratedTasks||[]).map(key=>taskMap.get(key)).filter(Boolean);
 const extras=para(b.outcome)+para(b.experiment)+para(l.runEnvironment)+
 (advanced?para(advanced.concept)+para(advanced.walkthrough)+para(advanced.pitfall)+para(advanced.challenge):'')+
 (method?para(method.prereq)+para(method.check)+para(method.transfer):'')+
 (l.extraCode?'<h3>Ще один приклад</h3>'+codeBlock(l.extraCode)+para(l.extraExpected):'')+
 para(l.independent)+list(l.legacyTasks)+
 (extra?'<h3>Повторення після діагностики</h3>'+para(extra.theory)+(extra.code?codeBlock(extra.code):'')+'<div class="diagnostic-check" data-diagnostic></div>':'')+
 (Array.isArray(l.rubric)&&l.rubric.length?'<h3>Критерії роботи</h3><ul>'+l.rubric.map(x=>'<li>'+esc(x[0])+': '+esc(x[1])+'–'+esc(x[2])+' б. '+esc(x[3])+'</li>').join('')+'</ul>':'');
 const worked=l.example&&l.example!==example?para(l.example):'';
 const trace=(l.codeTrace||[]).map(p=>`<li><code>${esc(p.code)}</code> ${esc(p.explain)}</li>`).join('');
 main.innerHTML=`${lessonNav(id)}<article class="lesson"><section class="hero"><p class="eyebrow">${i<0?'Додатковий матеріал':`Урок ${i+1} із ${route.length}`}</p><h1>${esc(l.title)}</h1><p class="lead">${esc(l.goal||b.goal||'')}</p></section>
 ${textCard('Пояснення',theory+termMarkup+(references?'<p><b>Довідка Python</b> (потрібен інтернет)</p><ul>'+references+'</ul>':''))}
 ${textCard('Ситуація й алгоритм',guided?`<h3>${esc(guided.title)}</h3>${para(guided.situation)}${list(guided.steps,'ol')}${para(guided.why)}${para(guided.change)}`:worked+list(l.steps||b.steps,'ol'))}
 ${textCard('Блок-схема',figure(l.flowchart||b.flowchart))}
 ${scratch?textCard('Вправа зі Scratch',para(scratch.mission)+list(scratch.blocks,'ol')+list(scratch.checks)+'<a href="https://scratch.mit.edu/projects/editor/">Відкрити Scratch (потрібен інтернет)</a>'):''}
 ${jump?'<p><a href="#simulators">← До списку симуляторів</a> · <a href="'+frag('lesson',id)+'">До початку уроку</a></p>':''}
 <div data-sim hidden></div><div data-extra-sim hidden></div>
 ${models.filter(m=>m.lesson===id).map(m=>`<div data-task-model="${esc(m.id)}"></div><p><a class="secondary" href="${frag('task',m.id)}">Написати програму: ${esc(m.title)}</a></p>`).join('')}
 ${example?textCard(isPython?'Приклад коду Python':'Приклад команд',para(l.exampleCondition)+codeBlock(example)+(l.sampleInput?'<details><summary>Вхідні дані для прикладу</summary>'+codeBlock(l.sampleInput)+'</details>':'')+(expected?`<h3>Очікуваний результат</h3>${codeBlock(expected)}`:'')+para(l.explain)+(trace?`<details><summary>Код крок за кроком</summary><ol>${trace}</ol></details>`:'')+(isPython&&!needsDesktop?'<button type="button" class="secondary" data-try-example>Спробувати цей приклад у редакторі ↓</button>':desktopNote+desktopDownload)):''}
 ${guide?textCard('Що означають ці команди','<dl class="code-guide">'+guide+'</dl>'):''}
 ${related?textCard('Пов’язаний урок','<ul>'+related+'</ul>'):''}
 ${textCard('Що варто перевірити',para(l.mistake||l.pitfall)+reason)}
 ${sourcePractice?`<section class="card quiet-disclosure"><details><summary>Більше вправ</summary>${sourcePractice}</details></section>`:''}
 ${extras?`<section class="card quiet-disclosure"><details><summary>Додаткові пояснення й практикум</summary>${extras}</details></section>`:''}
 <div data-integrated-lab></div>
 ${integrated.length?textCard('Розв’язані задачі до цього уроку',integrated.map(integratedCard).join('')):''}
 ${exerciseLinks.length?textCard('До банку задач','<ul>'+exerciseLinks.map(t=>`<li><a href="${frag('task',t)}">${esc(taskTitle(taskMap.get(t),modelByTask.get(t)))}</a></li>`).join('')+'</ul>'):''}
 ${localLessons.length?'<section class="card checks" id="selfCheck"></section>':''}
 ${practice?`<section class="card">${l.missions.length>1?`<h2>Практичні вправи</h2>${practice}`:`<h2>Практична вправа</h2>${practice}`}</section>`:''}
 <div id="lessonEditor"></div><div class="row"><button id="markLesson" type="button" class="secondary">${done[id]?'✓ Урок опрацьовано':'Позначити урок опрацьованим'}</button></div></article>${lessonNav(id)}`;
 const sim=main.querySelector('[data-sim]');try{if(window.PL_SIMS?.mount){window.PL_SIMS.mount(sim,id,D);if(sim.childNodes.length)sim.hidden=false;}}catch(err){console.warn('Simulator unavailable:',id,err);}
 const extraSim=main.querySelector("[data-extra-sim]");try{window.PL_EXTRA_SIMS?.mount(extraSim,id);if(extraSim.childNodes.length)extraSim.hidden=false;}catch(err){console.warn("Extra simulator unavailable:",id,err);}
 try{
  const mounts={'clean-coordinate-nine':window.PL_COORD_SIM,'clean-device-events':window.PL_DEVICE_SIM,'clean-pin-demo':window.PL_PIN_SIM};
  if(mounts[id]){mounts[id].mount(extraSim);extraSim.hidden=!extraSim.childNodes.length;}
  if(window.PL_REPAIRS?.mount(extraSim,id))extraSim.hidden=false;
  if(window.PL_FILL?.mount(extraSim,id))extraSim.hidden=false;
  if(window.PL_COLLECTIONS?.mount(extraSim,id))extraSim.hidden=false;
  if(window.PL_TK_PROJECTS?.mount(extraSim,id))extraSim.hidden=false;
  if(window.PL_TK_MODELS?.mount(extraSim,id))extraSim.hidden=false;
  if(id.startsWith("clean-diagram-")){window.PL_DIAGRAMS?.mount(extraSim,id);extraSim.hidden=!extraSim.childNodes.length;}
 }catch(err){console.warn('Interactive model unavailable:',id,err);}
 main.querySelectorAll('[data-task-model]').forEach(el=>window.PL_TASK_MODELS.mount(el,el.dataset.taskModel));
 const diagnostic=main.querySelector('[data-diagnostic]');
 if(diagnostic&&extra.options?.length)mountCheck(diagnostic,id+':diagnostic',[{question:id==='d18'?'Коли виконається show?':'Що покаже цей код?',options:extra.options,answer:extra.answer,feedback:extra.feedback}]);
 if(localLessons.length)mountCheck(main.querySelector('#selfCheck'),id,localLessons);
 if(jump)requestAnimationFrame(()=>{
  const integrated=main.querySelector('[data-integrated-lab].integrated-lab');
  const target=jump==='integrated-model'?integrated:practiceId?[...main.querySelectorAll('[data-task-model]')].find(el=>el.dataset.taskModel===practiceId):main.querySelector(jump==='task-model'?'[data-task-model]':'[data-sim]:not([hidden]),[data-extra-sim]:not([hidden]),[data-task-model]')||(jump==='model'?integrated:null);
  if(target){target.scrollIntoView({block:'start'});target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}
 });
 const editRoot=main.querySelector('#lessonEditor');
 window.PL_INTEGRATED_LABS?.mount(main.querySelector('[data-integrated-lab]'),id);
 main.querySelectorAll('[data-integrated-run]').forEach(btn=>btn.onclick=()=>{const t=taskMap.get(btn.dataset.integratedRun);mountEditor(editRoot,t.solution,t.tests?.[0]?.input??'');editRoot.scrollIntoView({block:'start'});editRoot.querySelector('textarea')?.focus({preventScroll:true});});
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
const BR=window.PL_BANK_ROUTE||{}, groups=BR.groups||[], byGroup=new Map(groups.map((g,i)=>[g.id,{...g,i}]));
const verified=new Set(BR.verified||[]), curated=BR.items||{}, overlays=BR.overlays||{};
const bankTopic=new Map(groups.flatMap(g=>g.topics.map((t,i)=>[t,[g.id,i*10]])));
const visibleStatement=t=>String(curated[t.id]?.statement||overlays[t.id]||t.statement||t.question||'').replace(/Без введення\. Вводь кожне значення з нового рядка без запрошень\. Вхідні дані відповідають формату\./g,'Введення не потрібне.');
const normalized=x=>String(x??'').normalize('NFC').toLocaleLowerCase('uk').replace(/[’‘ʼ']/g,"'");
const allTasks=D.tasks||[], levels=['Старт','Практика','Дослідник'];
const normalizedLevel=t=>t.level==='Дослідник'?'Дослідник':t.level==='Старт'?'Старт':'Практика';
const placement=t=>BR.assignment?.[t.id]||bankTopic.get(t.topic)||['systems',999];
const taskTitle=(t,m)=>curated[t.id]?.title||m?.title||t.title||t.topic||t.id;
const index=allTasks.map(t=>{const [group,step]=placement(t), m=modelByTask.get(t.id);return {t,group,step,search:normalized([t.id,taskTitle(t,m),t.topic,byGroup.get(group)?.title,visibleStatement(t),m?.task].join(' '))};}).sort((a,b)=>(byGroup.get(a.group)?.i??99)-(byGroup.get(b.group)?.i??99)||a.step-b.step||levels.indexOf(normalizedLevel(a.t))-levels.indexOf(normalizedLevel(b.t))||a.t.id.localeCompare(b.t.id,'uk',{numeric:true}));
let bankPrefs={query:'',group:'',level:'',page:0,all:false};
function bankLink(group){return group?frag('bank',group):'#bank';}
function bank(id=''){
 if(id && id!=='all'&&!byGroup.has(id))id='';
 if(id==='all'?!bankPrefs.all:bankPrefs.all||id!==bankPrefs.group)bankPrefs={query:'',group:id==='all'?'':id,level:'',page:0,all:id==='all'};
 const group=byGroup.get(bankPrefs.group);
 const next=group&&groups[group.i+1], back=group&&groups[group.i-1];
 main.innerHTML=`<section class="hero"><h1>Банк задач</h1><p>Обери наступну тему й виконуй задачі по порядку. На початку кожної теми є добірка для навчання, далі — додаткові вправи.</p></section>
 <section><div class="filters"><label>Пошук<input id="taskSearch" type="search" placeholder="Слово в умові або номер задачі"></label><label>Тема в порядку навчання<select id="taskTopic"><option value="">Усі теми</option>${groups.map((g,i)=>`<option value="${esc(g.id)}">${i+1}. ${esc(g.title)}</option>`).join('')}</select></label><label>Складність<select id="taskLevel"><option value="">Усі рівні</option>${levels.map(s=>`<option>${esc(s)}</option>`).join('')}</select></label></div><div class="row bank-tools"><button type="button" class="secondary" id="clearBank">Скинути фільтри</button><a class="secondary" href="#bank/all">Усі задачі</a><p id="bankCount" role="status"></p></div></section>
 ${group?`<section class="route-strip"><h2>${group.i+1}. ${esc(group.title)}</h2>${para(group.description)}<div class="row"><a href="${frag('lesson',group.lesson)}">Пояснення в підручнику</a><a href="#bank">Зміст задач</a>${back?`<a href="${bankLink(back.id)}">← Попередня тема</a>`:''}${next?`<a href="${bankLink(next.id)}">Наступна тема →</a>`:''}</div></section>`:''}<div id="bankResults"></div>`;
 const q=main.querySelector('#taskSearch'), topic=main.querySelector('#taskTopic'), level=main.querySelector('#taskLevel'), dest=main.querySelector('#bankResults'), count=main.querySelector('#bankCount');
 const size=12, totals=new Map(groups.map(g=>[g.id,0]));
 index.forEach(x=>totals.set(x.group,(totals.get(x.group)||0)+1));
 function show(){
 const words=normalized(bankPrefs.query).trim().split(/\s+/).filter(Boolean);
 if(!group&&!bankPrefs.all&&!words.length&&!bankPrefs.level){
    count.textContent=`${allTasks.length} задач`;
    dest.innerHTML=`<h2>Теми в порядку навчання</h2><ol class="bank-route">${groups.map(g=>`<li><a href="${bankLink(g.id)}">${esc(g.title)}</a> <small>(${totals.get(g.id)})</small><p>${esc(g.description)}</p></li>`).join('')}</ol>`;
    return;
 }
 const items=index.filter(x=>(!group||x.group===group.id)&&(!bankPrefs.level||normalizedLevel(x.t)===bankPrefs.level)&&words.every(w=>x.search.includes(w)));
 const pages=Math.ceil(items.length/size);bankPrefs.page=Math.max(0,Math.min(bankPrefs.page,pages-1));
 const start=bankPrefs.page*size;
 count.textContent=`Задач: ${items.length} із ${group?totals.get(group.id):allTasks.length}`;
 const noFilters=!words.length&&!bankPrefs.level;
 dest.innerHTML=items.slice(start,start+size).map(({t})=>{
   const m=modelByTask.get(t.id),statement=visibleStatement(t), position=group?.guide.indexOf(t.id)??-1;
   const label=group&&noFilters?(position>=0?`Крок ${position+1} із ${group.guide.length}`:'Додаткова вправа'):'';
   return `<article class="task-card">${group&&noFilters&&t.id===group.guide[0]?'<p class="eyebrow bank-subtitle">Навчальна добірка</p>':''}${group&&noFilters&&items[group.guide.length]?.t.id===t.id?'<p class="eyebrow bank-subtitle">Додаткові вправи</p>':''}<div class="task-meta">${[label,t.id,t.topic,normalizedLevel(t),curated[t.id]?.kind].filter(Boolean).map(x=>`<span class="badge">${esc(x)}</span>`).join('')}</div><h2><a href="${frag('task',t.id)}">${esc(taskTitle(t,m))}</a></h2>${para(statement.length>200?statement.slice(0,197)+'…':statement)}</article>`;
 }).join('')||'<p>Збігів немає. Скороти пошукову фразу або скинь фільтри.</p>';
 if(pages>1)dest.insertAdjacentHTML('beforeend',`<div class="lesson-nav"><button class="secondary" type="button" data-bank-page="-1" ${bankPrefs.page===0?'disabled':''}>← Попередня</button><span>Сторінка ${bankPrefs.page+1} із ${pages}</span><button class="secondary" type="button" data-bank-page="1" ${bankPrefs.page>=pages-1?'disabled':''}>Наступна →</button></div>`);
 dest.querySelectorAll('[data-bank-page]').forEach(btn=>btn.onclick=()=>{bankPrefs.page+=Number(btn.dataset.bankPage);show();dest.firstElementChild?.scrollIntoView({block:'start'});});
 }
 function edit(){Object.assign(bankPrefs,{query:q.value,level:level.value,page:0});show();}
 [q.value,topic.value,level.value]=[bankPrefs.query,bankPrefs.group,bankPrefs.level];
 q.addEventListener('input',edit);level.addEventListener('change',edit);
 topic.addEventListener('change',()=>{const g=topic.value;bankPrefs={...bankPrefs,group:g,all:false,page:0};location.hash=bankLink(g);});
 main.querySelector('#clearBank').onclick=()=>{q.value=level.value='';if(group||bankPrefs.all){bankPrefs={query:'',group:'',level:'',page:0,all:false};location.hash='#bank';}else{edit();q.focus();}};
 show();
}
function task(id){
 const t=taskMap.get(id);if(!t){missing('Не вдалося знайти задачу.','#bank');return;}
 const m=modelByTask.get(id),c=curated[id],g=byGroup.get(placement(t)[0]),anchor=g?.guide.indexOf(id)??-1;
 const next=anchor>=0?g.guide[anchor+1]:null,back=anchor>0?g.guide[anchor-1]:null;
 const tests=(c?.tests||t.tests||[]).filter(x=>typeof x.input==='string'&&typeof(x.output??x.expected)==='string');
 const solution=c?.solution||(typeof t.solution==='string'?t.solution:typeof t.answer==='string'?t.answer:'');
 const canCheck=t.answerType==='code'&&verified.has(id)&&tests.length>0;
 const lesson=c?.lesson||m?.lesson||BR.lessonOverrides?.[id]||BR.lessonByTopic?.[t.topic]||g?.lesson;
 const inputData=tests.some(x=>x.input!=='');
 const coding=t.answerType==='code';
 const examples=tests.length?`<section class="reading-section bank-feedback"><h2>Контрольні приклади</h2>${tests.map((x,i)=>`<details class="tests" ${i===0?'open':''}><summary>Приклад ${i+1}</summary><h3>Вхідні дані</h3>${x.input===''?'<p>Без введення.</p>':x.input==='\n'?'<p>Один порожній рядок.</p>':codeBlock(x.input)}<h3>Очікуваний результат</h3>${(x.output??x.expected)===''?'<p>Немає виведення.</p>':codeBlock(x.output??x.expected)}${coding&&x.input!==''?`<button class="secondary" type="button" data-test-input="${i}">Перенести дані в редактор</button>`:''}</details>`).join('')}</section>`:t.expected&&!c?textCard(coding?'Що має вийти':'Орієнтир для відповіді',para(t.expected)):'';
 const editorialHint=c?(c.hint||c.steps?.[0]):t.hint;
 const condition=c||overlays[id]||!m?`<h2>Умова</h2>${para(visibleStatement(t))}`:modelMarkup(m);
 const formatLine=tests.length?`<p><strong>Введення:</strong> ${inputData?'звір формат із першим контрольним прикладом.':'не потрібне.'} ${canCheck?'Для самоперевірки не друкуй додаткових запрошень чи підписів.':''}</p>`:'';
 const how=c?.starter?`<p><strong>Початковий код</strong></p>${codeBlock(c.starter)}<button type="button" class="secondary" data-fill-starter>Перенести початковий код у редактор</button>`:'';
 const guidance=c?.steps?.length?list(c.steps,'ol'):'';
 const review=`<section class="reading-section bank-feedback"><h2>Самоперевірка</h2>${canCheck?'<p>Кнопка «Перевірити розв’язання» запускає твій код на наведених прикладах. Вона звіряє виведення, а не спосіб розв’язання.</p>':coding?`<p>${tests.length?'Виконай код на контрольних прикладах і порівняй результат. Автоматична перевірка для цієї задачі не ввімкнена.':'Виконай програму на власному прикладі. Якщо є введення, спочатку запиши очікуваний результат і добери ще один випадок на межі умови.'}</p>`:'<p>Звір свою відповідь або план із критеріями й зразком нижче.</p>'}${c?.manual?para(c.manual):!c&&t.criteria?para(t.criteria):''}</section>`;
 main.innerHTML=`<div class="lesson-nav"><a class="secondary" href="${bankLink(g?.id)}">← До теми в банку</a>${lesson?`<a class="secondary" href="${frag('lesson',lesson)}">До пояснення</a>`:''}</div><article class="card task-intro"><div class="task-meta">${[id,t.topic,normalizedLevel(t),c?.kind||(!coding?'Завдання на пояснення':''),anchor>=0?`Крок ${anchor+1} із ${g.guide.length}`:''].filter(Boolean).map(x=>`<span class="badge">${esc(x)}</span>`).join('')}</div><h1>${esc(taskTitle(t,m))}</h1>${condition}${t.sourceLabel?`<p class="muted">Джерело ідеї: ${esc(t.sourceLabel)}</p>`:''}${t.scenarioExample?para(t.scenarioExample):''}${t.desktopFile?`<p><b>Потрібен Python на комп’ютері.</b> <a href="./${esc(t.desktopFile)}" download>Завантажити .py</a></p>`:''}${formatLine}${how}${editorialHint?`<details><summary>Підказка</summary>${para(editorialHint)}</details>`:''}</article>
 ${m?'<details class="card"><summary>Спробувати в симуляторі</summary><div data-bank-model></div></details>':''}
 ${coding?'<div id="taskEditor"></div>':t.answerType==='plan'&&!t.desktopFile?'<details class="bank-feedback"><summary>Відкрити редактор Python, якщо він потрібен</summary><div id="taskEditor"></div></details>':''}
 ${examples}${review}${solution?`<section class="bank-feedback"><details><summary>${c?'Розбір і зразок коду':esc(t.answerTitle||'Зразок розв’язання')}</summary>${guidance}${coding||t.desktopFile?codeBlock(solution):para(solution)}${!c?para(t.explanation):''}${t.sourceLabel&&coding?'<button class="secondary" type="button" data-load-solution>Перенести зразок у редактор</button>':''}</details></section>`:''}
 ${back||next?`<nav class="lesson-nav" aria-label="Кроки в темі">${back?`<a class="secondary" href="${frag('task',back)}">← Попередня задача</a>`:''}${next?`<a class="action" href="${frag('task',next)}">Наступна задача →</a>`:''}</nav>`:''}`;
 if(m)window.PL_TASK_MODELS.mount(main.querySelector('[data-bank-model]'),id);
 const editor=main.querySelector('#taskEditor');
 if(editor)mountEditor(editor,'','',canCheck?{tests}:null);
 main.querySelector('[data-load-solution]')?.addEventListener('click',()=>{mountEditor(editor,solution,tests[0]?.input??'',canCheck?{tests}:null);editor.scrollIntoView({block:'start'});});
 main.querySelector('[data-fill-starter]')?.addEventListener('click',()=>{const field=editor.querySelector('[data-source]');if(field.value&&field.value!==c.starter){const btn=main.querySelector('[data-fill-starter]');btn.textContent='Редактор уже містить код. Скопіюй потрібні рядки зі зразка.';return;}mountEditor(editor,c.starter);editor.scrollIntoView({block:'start'});field.focus({preventScroll:true});});
 main.querySelectorAll('[data-test-input]').forEach(btn=>btn.onclick=()=>{const field=editor.querySelector('[data-stdin]');field.value=tests[Number(btn.dataset.testInput)].input;editor.querySelector('[data-input-panel]').open=true;editor.scrollIntoView({block:'start'});field.focus({preventScroll:true});});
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
 else if(page==='model'||page==='task-model'||page==='integrated-model')lesson(id,page);
 else if(page==='simulators')simulatorIndex();
 else if(page==='practice'&&modelByTask.has(id))lesson(modelByTask.get(id).lesson,'task-model',id);
 else if(page==='task')task(id);
 else if(page==='bank')bank(id);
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
function mountEditor(parent,code='',stdin='',checker=null){
 if(!parent)return;
 if(parent.firstElementChild){parent.querySelector('[data-source]').value=code;parent.querySelector('[data-stdin]').value=stdin;parent.querySelector('[data-input-panel]').open=!!stdin||/\binput\s*\(/.test(code);return;}
 parent.append(document.getElementById('editor-template').content.cloneNode(true));
 const $=s=>parent.querySelector(s),source=$('[data-source]'), data=$('[data-stdin]'),run=$('[data-run]'),stop=$('[data-stop]'),prep=$('[data-prepare]'),output=$('[data-output]'),status=$('[data-offline]'), saveCode=$('[data-save]');
 const check=$('[data-check-tests]'), report=$('[data-check-report]'), reportStatus=$('[data-check-status]'), reportList=$('[data-check-list]');
 const runner=makeRunner();stopActive=()=>runner.close('Виконання зупинено.');
 source.value=code;data.value=stdin;const inputPanel=$('[data-input-panel]');inputPanel.open=!!stdin||/\binput\s*\(/.test(code);source.addEventListener('input',()=>{if(/\binput\s*\(/.test(source.value))inputPanel.open=true;});
 if(!swOK){
  prep.hidden=true;run.disabled=true;check.disabled=true;
  status.textContent=location.protocol==='file:'?'Локальний файл відкриває матеріали. Для запуску в браузері відкрий сайт через HTTPS або збережи код як .py і запусти у встановленому Python.':'Для запуску коду відкрий підручник через HTTPS.';
 }else{
  status.textContent='Перевіряю офлайн-режим…';prep.disabled=true;
  cacheRequest('status').then(({ready})=>{status.textContent=ready?'Базовий Python готовий офлайн у цьому браузері.':'Перша підготовка потребує інтернету (близько 14 МБ). Додаткові пакети потребують мережі.';prep.disabled=ready;prep.textContent=ready?'Python готовий офлайн':'Підготувати Python офлайн';}).catch(e=>{status.textContent=e.message;prep.disabled=false;});
  prep.onclick=async()=>{
   prep.disabled=run.disabled=check.disabled=true;prep.textContent='Готую Python…';status.textContent='Завантажую файли для офлайн-роботи…';
   let ready=false;
   try{await cacheRequest('download',(n,total)=>{status.textContent=`Збережено ${n} із ${total} файлів…`;});status.textContent='Перевіряю запуск Python…';const smoke=await runner.run('print(6 * 7)','',90000);if(smoke.output.trim()!=='42')throw new Error('Перевірка запуску не пройшла.');ready=(await cacheRequest('confirm')).ready;if(!ready)throw new Error('Офлайн-файли не збережено.');prep.textContent='Python готовий офлайн';status.textContent='Базовий Python готовий офлайн у цьому браузері.';}catch(e){status.textContent='Поки не готово: '+e.message;prep.textContent='Повторити підготовку';}finally{run.disabled=check.disabled=false;prep.disabled=ready;}
  };
 }
 saveCode.onclick=()=>{const u=URL.createObjectURL(new Blob([source.value],{type:'text/x-python;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='python_lab.py';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);};
 run.onclick=async()=>{
 if(!source.value.trim()){output.textContent='Напиши хоча б одну команду.';return;}
 const old=prep.disabled;run.disabled=prep.disabled=check.disabled=true;stop.hidden=false;$('[data-plot]').hidden=true;output.textContent='Запускаю Python…';
 try{const r=await runner.run(source.value,data.value,90000);output.textContent=r.output||(r.plot?'Графік готовий.':'Програма завершилася без текстового виведення.');if(r.plot){$('[data-plot]').src='data:image/png;base64,'+r.plot;$('[data-plot]').hidden=false;}}
 catch(e){output.textContent=e.message;}
 finally{run.disabled=check.disabled=false;prep.disabled=old;stop.hidden=true;}
 };
 if(checker){
 check.hidden=false;
 if(!swOK)check.title='Для виконання коду потрібен HTTPS.';
 let checking=false;
 const nl=value=>String(value).replace(/\r\n?/g,'\n');
 const observed=value=>nl(value).replace(/\n$/,'');
 const shown=value=>value===''?'<p>Немає виведення.</p>':codeBlock(value);
 source.addEventListener('input',()=>{if(!checking&&!report.hidden){reportStatus.textContent='Код змінився. Запусти перевірку знову.';reportList.replaceChildren();}});
 check.onclick=async()=>{
    report.hidden=false;reportList.replaceChildren();
    const code=source.value;
    if(!code.trim()){reportStatus.textContent='Спочатку напиши код у редакторі.';source.focus();return;}
    const old=prep.disabled;checking=true;run.disabled=prep.disabled=check.disabled=true;source.readOnly=true;stop.hidden=false;
    let passed=0,completed=0;reportStatus.textContent='Запускаю контрольні приклади…';
    try{
      for(const [i,c] of checker.tests.entries()){
        const expected=nl(c.output??c.expected).replace(/\n+$/,'');
        let got='',error='';
        try{const result=await runner.run(code,c.input,i===0?25000:4000);got=observed(result.output);}
        catch(e){error=e.message;if(/зупинено|завантажити Python|завантаження|відкрити редактор/i.test(error))throw e;}
        const ok=!error&&got===expected;passed+=Number(ok);completed++;
        reportList.insertAdjacentHTML('beforeend',`<li><details ${!ok&&completed-passed===1?'open':''}><summary>${ok?'✓ Збіг':'Не збіглося'} · приклад ${i+1}</summary><p><strong>Вхідні дані:</strong></p>${c.input==='\n'?'<p>Один порожній рядок.</p>':c.input===''?'<p>Без введення.</p>':codeBlock(c.input)}<p><strong>Очікувалося:</strong></p>${shown(expected)}<p><strong>Твій результат:</strong></p>${error?para(error):shown(got)}</details></li>`);
      }
      reportStatus.textContent=passed===completed?`Збіглися всі ${completed} із ${completed} прикладів. Ще звір, чи дотримано способу розв’язання з умови.`:`Збіглися ${passed} із ${completed} прикладів. Відкрий приклад, що не збігся, і порівняй результати.`;
    }catch(e){reportStatus.textContent=`Перевірку не завершено (${completed} із ${checker.tests.length}). ${e.message}`;}
    finally{checking=false;source.readOnly=false;run.disabled=check.disabled=false;prep.disabled=old;stop.hidden=true;}
 };
 }
 stop.onclick=()=>runner.close('Виконання зупинено.');
}
window.addEventListener('hashchange',()=>{if(location.hash!=='#main'){stopActive?.();stopActive=null;}render();});render();
})();
