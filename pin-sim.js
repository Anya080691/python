(() => {
  'use strict';
  const DEMO_PIN='0427';
  function mount(root) {
    if (!root) return false;
    const box=document.createElement('section');box.className='pin-demo';
    box.innerHTML=`<h3>Клавіатура навчального замка</h3>
<p>Перевір одну з трьох моделей. Навчальний PIN: <code>0427</code>. Не вводь справжні коди: ця модель не підключена до картки, телефона чи замка.</p>
<label>Пристрій <select data-pin-device><option value="phone">Телефон</option><option value="card">Картка</option><option value="lock">Кодовий замок</option></select></label>
<div class="pin-status"><strong data-pin-state>Заблоковано</strong><span data-pin-left>Залишилося спроб: 3</span></div>
<div tabindex="0" class="pin-pad-focus" aria-label="Клавіатура. Цифри, Enter для перевірки, Backspace для видалення">
<div data-pin-dots class="pin-dots" aria-label="Введено 0 із 4 цифр">○ ○ ○ ○</div>
<div class="pin-keys">${['1','2','3','4','5','6','7','8','9','←','0','✓'].map(k=>`<button type="button" ${k==='←'?'data-pin-erase aria-label="Стерти останню цифру"':k==='✓'?'data-pin-submit aria-label="Перевірити PIN"':`data-pin-digit="${k}"`}>${k}</button>`).join('')}</div>
</div><p role="status" data-pin-message>Введи чотири цифри.</p>
<button type="button" class="secondary" data-pin-reset>Почати демонстрацію заново</button>`;
    const $=s=>box.querySelector(s);
    let typed='',remaining=3,result='idle';
    const states={phone:['Телефон заблоковано','Телефон розблоковано','Телефон заблоковано після 3 помилок'],card:['Очікування PIN картки','Операцію дозволено','Картку заблоковано після 3 помилок'],lock:['Замок зачинено','Замок відчинено','Замок заблоковано після 3 помилок']};
    function display(){
      $('[data-pin-state]').textContent=states[$('[data-pin-device]').value][result==='ok'?1:result==='blocked'?2:0];
      $('[data-pin-left]').textContent='Залишилося спроб: '+remaining;
      $('[data-pin-dots]').textContent=Array.from({length:4},(_,i)=>i<typed.length?'●':'○').join(' ');
      $('[data-pin-dots]').setAttribute('aria-label','Введено '+typed.length+' із 4 цифр');
      const locked=result==='ok'||result==='blocked';
      box.querySelectorAll('[data-pin-digit]').forEach(btn=>btn.disabled=locked||typed.length===4);
      $('[data-pin-erase]').disabled=locked||!typed.length;
      $('[data-pin-submit]').disabled=locked||typed.length!==4;
      box.dataset.pinStatus=result;
    }
    function say(text){$('[data-pin-message]').textContent=text;}
    function digit(n){if(result==='idle'&&typed.length<4){typed+=n;display();}}
    function erase(){if(result==='idle'){typed=typed.slice(0,-1);display();}}
    function submit(){
      if(result!=='idle'||typed.length!==4)return;
      if(typed===DEMO_PIN){
        result='ok';say('Правильний PIN. Цикл завершився через break.');
      }else{
        remaining--;result=remaining?'idle':'blocked';
        say(remaining?'Хибний PIN. Лічильник спроб зменшився на один.':'Спроби вичерпано. Нове введення заблоковане.');
      }
      typed='';display();
    }
    function reset(){
      typed='';remaining=3;result='idle';say('Введи чотири цифри.');display();
    }
    box.querySelectorAll('[data-pin-digit]').forEach(b=>b.addEventListener('click',()=>digit(b.dataset.pinDigit)));
    $('[data-pin-submit]').addEventListener('click',submit);
    $('[data-pin-erase]').addEventListener('click',erase);
    $('[data-pin-device]').addEventListener('change',reset);
    $('[data-pin-reset]').addEventListener('click',reset);
    $('.pin-pad-focus').addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      if(/^[0-9]$/.test(e.key)){e.preventDefault();digit(e.key);}
      if(e.key==='Backspace'){e.preventDefault();erase();}
      if(e.key==='Enter'&&e.target===e.currentTarget){e.preventDefault();submit();}
    });
    root.append(box);reset();return true;
  }
  window.PL_PIN_SIM={mount};
})();
