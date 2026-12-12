(() => {
  'use strict';
  const names=['I чверть','II чверть','III чверть','IV чверть','Додатна піввісь Ox','Від’ємна піввісь Ox','Додатна піввісь Oy','Від’ємна піввісь Oy','Початок координат'];
  const points=[[2,2],[-2,2],[-2,-2],[2,-2],[2,0],[-2,0],[0,2],[0,-2],[0,0]];
  const classify=(x,y)=>x>0&&y>0?0:x<0&&y>0?1:x<0&&y<0?2:x>0&&y<0?3:x>0&&y===0?4:x<0&&y===0?5:x===0&&y>0?6:x===0&&y<0?7:8;
  const coord=(n)=>144+22*n;
  const areas=['<rect x="144" y="34" width="110" height="110"/>','<rect x="34" y="34" width="110" height="110"/>','<rect x="34" y="144" width="110" height="110"/>','<rect x="144" y="144" width="110" height="110"/>','<path d="M144 144H254" stroke="#60a5fa" stroke-width="9"/>','<path d="M34 144H144" stroke="#60a5fa" stroke-width="9"/>','<path d="M144 34V144" stroke="#60a5fa" stroke-width="9"/>','<path d="M144 144V254" stroke="#60a5fa" stroke-width="9"/>','<circle cx="144" cy="144" r="12"/>'];
  function mount(root){
    let grid='';
    for(let k=-5;k<=5;k++) if(k){
      const p=coord(k),q=coord(-k);
      grid+='<path d="M'+p+' 34V254 M34 '+q+'H254" stroke="#cbd5e1"/><text x="'+p+'" y="158" text-anchor="middle">'+k+'</text><text x="139" y="'+(q+3)+'" text-anchor="end">'+k+'</text>';
    }
    const presets=points.map(([x,y],i)=>'<button type="button" aria-label="'+names[i]+': ('+x+'; '+y+')" aria-pressed="false">('+x+'; '+y+')</button>').join('');
    root.innerHTML=`<section class="plc-nine" aria-label="Симулятор дев’яти положень точки">
      <style>
      .plc-nine{display:grid;gap:10px;min-width:0;max-width:100%}.plc-nine h3,.plc-nine p,.plc-nine pre{margin:0}
      .plc-nine svg{width:100%;max-width:360px;box-sizing:border-box;height:auto;display:block;cursor:crosshair;background:#f8fafc;border:1px solid #94a3b8;border-radius:12px;touch-action:manipulation}
      .plc-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:360px}.plc-fields label{display:grid;gap:4px}
      .plc-nine input,.plc-nine button{font:inherit;min-height:44px;min-width:0;border:1px solid #64748b;border-radius:8px;padding:4px 8px;color:#0f172a;background:#fff;box-sizing:border-box}
      .plc-presets{display:flex;gap:6px;flex-wrap:wrap}.plc-nine [aria-pressed=true]{color:#fff;background:#1e40af}.plc-nine pre{padding:8px;white-space:pre-wrap;overflow-wrap:anywhere}
      </style>
      <h3>Де розташована точка?</h3><p>Введи цілі координати від −5 до 5, торкнися вузла сітки або обери готову точку.</p>
      <div class="plc-fields"><label>Координата x<input type="number" min="-5" max="5" step="1" value="2" data-x></label><label>Координата y<input type="number" min="-5" max="5" step="1" value="2" data-y></label></div>
      <svg viewBox="0 0 288 288" role="img" aria-label="Координатна площина від мінус п’яти до п’яти. Точку також можна задати полями над сіткою.">
      <g class="plc-zone" fill="#bfdbfe"></g><g font-size="9" font-family="system-ui" fill="#334155">${grid}</g>
      <path d="M25 144H264m-5-4 5 4-5 4M144 263V24m-4 5 4-5 4 5" stroke="#334155" fill="none" stroke-width="1.5"/>
      <g font-size="12" font-family="system-ui" fill="#334155"><text x="267" y="147">x</text><text x="147" y="25">y</text><text x="132" y="157">0</text><text x="236" y="50">I</text><text x="40" y="50">II</text><text x="40" y="248">III</text><text x="229" y="248">IV</text></g>
      <circle class="plc-point" r="6" fill="#1e40af" stroke="#fff" stroke-width="2"/></svg>
      <div class="plc-presets" aria-label="Дев’ять готових точок">${presets}</div>
      <div role="status"><p class="plc-sign"></p><p><b>Результат програми Python:</b></p><pre><code class="plc-output"></code></pre></div></section>`;
    const $=s=>root.querySelector(s), xIn=$('[data-x]'),yIn=$('[data-y]'),svg=$('svg'),zone=$('.plc-zone'),dot=$('.plc-point'),sign=$('.plc-sign'),output=$('.plc-output');
    const buttons=Array.from(root.querySelectorAll('.plc-presets button'));
    const valid=n=>Number.isInteger(n)&&Math.abs(n)<=5;
    const relation=n=>n>0?'> 0':n<0?'< 0':'= 0';
    function draw(){
      const x=xIn.valueAsNumber,y=yIn.valueAsNumber;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(x===points[i][0]&&y===points[i][1])));
      if(!valid(x)||!valid(y)){zone.replaceChildren();dot.setAttribute('visibility','hidden');sign.textContent='Введи обидва цілі числа від −5 до 5.';output.textContent='';return;}
      const c=classify(x,y);
      zone.innerHTML=areas[c];
      dot.removeAttribute('visibility');dot.setAttribute('cx',coord(x));dot.setAttribute('cy',coord(-y));
      sign.textContent='Точка ('+x+'; '+y+'): x '+relation(x)+', y '+relation(y)+'.';
      output.textContent=names[c];
    }
    function select(x,y){xIn.value=x;yIn.value=y;draw();}
    xIn.addEventListener('input',draw);yIn.addEventListener('input',draw);
    buttons.forEach((b,i)=>b.addEventListener('click',()=>select(...points[i])));
    svg.addEventListener('click',e=>{
      const matrix=svg.getScreenCTM();if(!matrix)return;
      const cursor=svg.createSVGPoint();cursor.x=e.clientX;cursor.y=e.clientY;
      const p=cursor.matrixTransform(matrix.inverse()),x=Math.round((p.x-144)/22),y=Math.round((144-p.y)/22);
      if(valid(x)&&valid(y))select(x,y);
    });
    draw();
  }
  window.PL_COORD_SIM={mount};
})();
