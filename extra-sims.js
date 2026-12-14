/* Fresh SVG teaching models. No network or real sensor/device I/O. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag, props={}, text='') => {
    const n=document.createElement(tag);
    for(const [k,v] of Object.entries(props)) n.setAttribute(k,v);
    n.textContent=text;
    return n;
  };
  const svg=(tag,props,txt='')=>{
    const n=document.createElementNS(NS,tag);
    for(const [k,v] of Object.entries(props))n.setAttribute(k,v);
    n.textContent=txt;return n;
  };
  function setup(root,title,desc,spec,draw){
    const section=make('section',{class:'pl-extra-model'});
    section.append(make('h3',{},title),make('p',{},desc));
    const grid=make('div',{class:'pl-extra-controls'});
    let initialized=false;
    const values=spec.map(([label,min,max,step,value])=>{
      const wrap=make('label',{},label);
      const field=make('input',{type:'number',min,max,step,value,inputmode:step===1?'numeric':'decimal'});
      wrap.append(field);grid.append(wrap);
      field.addEventListener('input',()=>{if(initialized)update()});
      return field;
    });
    const panel=svg('svg',{viewBox:'0 0 400 180',role:'img','aria-label':title,width:'400',height:'180',style:'max-width:100%;height:auto;display:block'});
    const result=make('p',{role:'status','aria-live':'polite'});
    section.append(grid,panel,result);root.append(section);
    function update(){
      const figures=values.map(f=>f.valueAsNumber);
      if(figures.some((v,i)=>!Number.isFinite(v)||!values[i].validity.valid)){
        panel.replaceChildren();result.textContent='Введи число в дозволених межах.';return;
      }
      panel.replaceChildren();
      result.textContent=draw(panel,...figures);
    }
    initialized=true;update();
  }
  const scale=(root)=>setup(root,'Вимір на плані','Зміни довжину на кресленні. Масштаб сталий: 1:100.',[['Довжина на плані, см',0.1,15,0.1,4.5]],(p,x)=>{
    const width=x/15*314;
    p.append(svg('path',{d:'M42 76h314M42 65v22M356 65v22',stroke:'#31546a','stroke-width':2,fill:'none'}),
      svg('rect',{x:42,y:64,width,height:24,fill:'#25847d',rx:4}),
      svg('text',{x:42,y:52,fill:'#163748','font-size':15},'Початок виміру'),
      svg('text',{x:42,y:126,fill:'#163748','font-size':20},x.toFixed(1)+' см на плані'),
      svg('text',{x:42,y:153,fill:'#163748','font-size':18},(x*100/100).toFixed(2)+' м у приміщенні'));
    return 'Розрахунок: '+x.toFixed(1)+' × 100 ÷ 100 = '+x.toFixed(2)+' м.';
  });
  const mosaic=(root)=>setup(root,'Ескіз мозаїки','Спершу передбач кількість плиток. Потім зміни число рядів і стовпців.',[['Рядків',1,8,1,3],['Стовпців',1,12,1,5],['Сторона плитки, см',1,10,1,2]],(p,rows,cols,size)=>{
    const step=Math.min(33,318/cols,152/rows);
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)
      p.append(svg('rect',{x:24+x*step,y:10+y*step,width:step-3,height:step-3,rx:3,fill:(x+y)%2?'#2c807a':'#fcce74'}));
    return 'Плиток: '+rows*cols+'. Площа: '+rows*cols*size**2+' см².';
  });
  const science=(root)=>setup(root,'Три вимірювання без циклу','Заміни будь-який із трьох навчальних показів термометра.',[['Перше, °C',-40,60,1,18],['Друге, °C',-40,60,1,21],['Третє, °C',-40,60,1,24]],(p,a,b,c)=>{
    const avg=(a+b+c)/3;
    for(const [i,x] of [a,b,c,avg].entries()){
      const y=145-(x+40)*1.1;
      p.append(svg('rect',{x:28+i*94,y,width:52,height:145-y,fill:i===3?'#ac6226':'#25847d',rx:4}),
        svg('text',{x:54+i*94,y:y-6,'text-anchor':'middle',fill:'#163748','font-size':15},x.toFixed(1)),
        svg('text',{x:54+i*94,y:163,'text-anchor':'middle',fill:'#163748','font-size':14},['1','2','3','Середнє'][i]));
    }
    return 'Середнє: '+avg.toFixed(1)+' °C.';
  });
  const robot=(root)=>setup(root,'Віртуальний датчик відстані','Зміни відстань або стан датчика: 1 — справний, 0 — несправний. Модель лише показує рішення.',[['Відстань, см',0,100,1,15],['Стан датчика, 0 або 1',0,1,1,1]],(p,d,ok)=>{
    const x=87+d*2.7;
    p.append(svg('rect',{x:28,y:70,width:57,height:48,rx:10,fill:'#24827c'}),
      svg('circle',{cx:72,cy:90,r:5,fill:'#fce081'}),
      svg('path',{d:'M85 89H'+x,stroke:'#ae6e26','stroke-width':3,'stroke-dasharray':'5 4'}),
      svg('rect',{x,y:64,width:12,height:56,rx:3,fill:'#355470'}),
      svg('text',{x:28,y:151,fill:'#163748','font-size':18},d+' см'));
    return !ok?'Датчик несправний':d<20?'Зупинитися':'Рух';
  });
  const light=(root)=>setup(root,'Віртуальний світлодіод','У моделі 0 вимикає, а 1 вмикає світлодіод. Код із machine запускається на платі MicroPython.',[['Логічний рівень, 0 або 1',0,1,1,1]],(p,on)=>{
    p.append(svg('path',{d:'M110 90H255',stroke:'#254956','stroke-width':4}),
      svg('rect',{x:29,y:48,width:112,height:82,fill:'#295771',rx:12}),
      svg('text',{x:47,y:96,fill:'#fff','font-size':23},'Вивід 2'),
      svg('circle',{cx:278,cy:90,r:33,fill:on?'#ffca52':'#777e86',stroke:'#374650','stroke-width':3}));
    return on?'1: світлодіод увімкнено':'0: світлодіод вимкнено';
  });
  const turtle=(root)=>setup(root,'Кроки черепахи','Це модель малювання. Зміни довжину й кількість повторів. Приклад із turtle використовує настільний Python.',[['Довжина кроку',12,100,1,80],['Кількість кроків',1,4,1,4]],(p,size,n)=>{
    let x=154,y=31;
    const points=[[x,y]];
    for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]].slice(0,n)){
      x+=dx*size;y+=dy*size;points.push([x,y]);
    }
    p.append(svg('polyline',{points:points.map(a=>a.join(',')).join(' '),fill:'none',stroke:'#247b79','stroke-width':4}),
      svg('circle',{cx:x,cy:y,r:7,fill:'#f4ad48',stroke:'#493f31','stroke-width':2}));
    return n===4?'Чотири кроки з поворотами 90° утворили квадрат.':'Виконано кроків: '+n+'. Для повного квадрата потрібно чотири.';
  });
  const model={ 'clean-linear-scale':scale,'clean-linear-canvas':mosaic,'clean-linear-sensor':science,d20:robot,d19:light,d17:turtle };
  window.PL_EXTRA_SIMS={lessonIds:Object.keys(model),mount(root,id){if(!model[id])return false;model[id](root);return true;}};
})();
