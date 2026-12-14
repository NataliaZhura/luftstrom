(() => {
 'use strict';
 const $ = s => document.querySelector(s);
 const $$ = s => [...document.querySelectorAll(s)];
 const base = document.body.dataset.base || '';
 const series = {
  ventus:{name:'VENTUS',type:'Дизайнерские',mount:'Только вертикальный',task:'Архитектурные входные группы',feature:'Цилиндрический корпус, диаметр 400 мм'},
  tectum:{name:'TECTUM',type:'Встраиваемые',mount:'В подвесной потолок',task:'Магазины, банки, гостиницы',feature:'Интеграция в потолок'},
  grandis:{name:'GRANDIS',type:'Промышленные',mount:'Горизонтальный / вертикальный',task:'Промышленность, склады, рампы',feature:'Осевые вентиляторы'},
  urban:{name:'URBAN',type:'Универсальные',mount:'Над дверью / сбоку от двери',task:'Магазины и торговые центры',feature:'Базовый цвет RAL 7047; отдельная линейка URBAN EC'}
 };
 let selected = [];
 try { selected = JSON.parse(sessionStorage.getItem('luftstrom-compare') || '[]').filter(id=>series[id]).slice(0,3); } catch {selected=[];}
 function escapeHTML(s){const e=document.createElement('span');e.textContent=s;return e.innerHTML;}
 function syncComparison(){
  $$('[data-compare]').forEach(x=>x.checked=selected.includes(x.dataset.compare));
  $$('[data-compare-count]').forEach(x=>x.textContent=String(selected.length));
  if($('#comparison')) {
   const list=selected.length?selected:[];
   if(!list.length){$('#comparison').innerHTML='<p class="empty-state">Выберите серии выше или отметьте их в каталоге.</p>';return;}
   const rows=[['Направление','type'],['Назначение','task'],['Монтаж','mount'],['Особенности','feature']];
   $('#comparison').innerHTML='<table class="spec-table comparison-table"><thead><tr><th scope="col">Серия</th>'+list.map(id=>'<th scope="col">'+series[id].name+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([label,key])=>'<tr><th scope="row">'+label+'</th>'+list.map(id=>'<td>'+escapeHTML(series[id][key])+'</td>').join('')+'</tr>').join('')+'<tr><th scope="row">Документация</th>'+list.map(id=>'<td><a href="'+base+'documents/files/'+id+'.pdf" target="_blank" rel="noopener">Каталог PDF ↗</a></td>').join('')+'</tr><tr><th scope="row">Описание</th>'+list.map(id=>'<td><a href="'+base+'products/'+id+'/">Открыть серию ↗</a></td>').join('')+'</tr></tbody></table>';
  }
 }
 $$('[data-compare]').forEach(input=>input.addEventListener('change',()=>{
  const id=input.dataset.compare;
  if(input.checked&&!selected.includes(id)){
   if(selected.length===3){input.checked=false;const status=$('#compareStatus')||$('#catalogStatus');if(status)status.textContent='Для сравнения можно выбрать до трёх серий. Снимите одну отметку.';return;}
   selected.push(id);
  }else if(!input.checked)selected=selected.filter(x=>x!==id);
  try{sessionStorage.setItem('luftstrom-compare',JSON.stringify(selected));}catch{}
  if($('#compareStatus'))$('#compareStatus').textContent='Выбрано серий - '+selected.length;
  syncComparison();
 }));
 syncComparison();
 const menu=$('.menu-toggle'), mobile=$('#mobile-menu');
 if(menu&&mobile){
  const close=()=>{menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню');mobile.hidden=true;document.body.style.overflow='';};
  menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');mobile.hidden=!open;document.body.style.overflow=open?'hidden':'';});
  mobile.querySelectorAll('a').forEach(x=>x.addEventListener('click',close));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mobile.hidden){close();menu.focus();} if(e.key==='Tab'&&!mobile.hidden){const links=[menu,...mobile.querySelectorAll('a')];if(e.shiftKey&&document.activeElement===links[0]){e.preventDefault();links.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===links.at(-1)){e.preventDefault();links[0].focus();}}});
 }
 const tabs=$$('[role=tab]');
 function showTab(tab){tabs.forEach(t=>{const on=t===tab;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;const panel=document.getElementById(t.getAttribute('aria-controls'));if(panel)panel.hidden=!on;});}
 tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>showTab(tab));tab.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;if(n!==undefined){e.preventDefault();showTab(tabs[n]);tabs[n].focus();}});});
 const search=$('#catalogSearch'), category=$('#categoryFilter'), mount=$('#mountFilter');
 if(search&&category&&mount){
  const params=new URLSearchParams(location.search);if([...category.options].some(o=>o.value===params.get('type')))category.value=params.get('type');
  function filter(){let count=0;const q=search.value.trim().toLocaleLowerCase('ru');$$('.product-card[data-product]').forEach(card=>{const visible=(!q||card.textContent.toLocaleLowerCase('ru').includes(q))&&(category.value==='all'||card.dataset.group===category.value)&&(mount.value==='all'||card.dataset.mount.split(' ').includes(mount.value));card.hidden=!visible;if(visible)count++;});$('#catalogStatus').textContent='Найдено серий - '+count;$('#catalogEmpty').hidden=count>0;}
  [search,category,mount].forEach(x=>x.addEventListener(x===search?'input':'change',filter));filter();
 }
 let recommendation='urban';
 const objectLabels={commerce:'Магазин или торговый центр',architecture:'Отель или офис',industry:'Склад, производство или депо'};
 const mountLabels={horizontal:'Над проёмом',vertical:'Сбоку от проёма',recessed:'В подвесном потолке'};
 const heatLabels={water:'Водяной теплообменник',electric:'Электрический нагрев',ambient:'Без нагрева'};
 function values(){return {object:$('#objectType').value,mount:$('#mountSelect').value,heat:$('#heatSelect').value,height:$('#heightInput').value,width:$('#widthInput').value};}
 function choose(){
  const f=$('#selectorForm');if(!f||!f.reportValidity())return false;
  const v=values();recommendation=v.mount==='recessed'?'tectum':v.object==='industry'?'grandis':v.mount==='vertical'&&v.object==='architecture'?'ventus':'urban';
  const needsReview=(v.object==='industry'&&v.mount==='recessed')||(recommendation==='ventus'&&v.heat==='ambient');
  $('#resultName').textContent=needsReview?'Индивидуальный подбор':series[recommendation].name;
  const desc={urban:'Универсальная серия для торговых входных групп.',ventus:'Вертикальная дизайнерская серия для архитектурных входных групп.',tectum:'Серия для установки в подвесной потолок коммерческого помещения.',grandis:'Промышленная серия с горизонтальным или вертикальным монтажом.'};
  $('#resultDescription').textContent=needsReview?(recommendation==='ventus'?'Исполнение VENTUS без нагрева не подтверждено в доступном каталоге. Требуется проверка решения инженером.':'Для сочетания промышленного объекта и скрытого монтажа требуется проверка проектного решения.'):desc[recommendation];
  $('#resultSize').textContent=v.width+' × '+v.height+' м';$('#resultMount').textContent=mountLabels[v.mount];
  $('#resultLink').hidden=needsReview;$('#resultLink').href='products/'+recommendation+'/';
  $('#selectionNote').textContent='Высота, ширина и источник тепла включаются в запрос. Мощность, допустимые размеры проёма и точную модификацию проверяет инженер по техническому каталогу.';
  document.dispatchEvent(new CustomEvent('luftstrom:selection',{detail:{...v,id:recommendation,needsReview}}));
  return true;
 }
 if($('#selectorForm')){
  $('#selectorForm').addEventListener('submit',e=>{e.preventDefault();choose();});
  $('#useSelection').addEventListener('click',()=>{if(!choose())return;const v=values();$('#modelInput').value=$('#resultName').textContent==='Индивидуальный подбор'?'Индивидуальный подбор':series[recommendation].name;$('#projectText').value='Объект: '+objectLabels[v.object]+'\nВысота проёма: '+v.height+' м\nШирина проёма: '+v.width+' м\nМонтаж: '+mountLabels[v.mount]+'\nИсточник тепла: '+heatLabels[v.heat];$('#order').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});$('#modelInput').focus({preventScroll:true});});
 }
 const form=$('#leadForm');let requestText='';
 if(form){
  const chosen=new URLSearchParams(location.search).get('model');if(chosen)$('#modelInput').value=chosen.slice(0,200);
  function step(n){$$('[data-form-step]').forEach(x=>x.hidden=Number(x.dataset.formStep)!==n);$$('[data-step-label]').forEach(x=>x.classList.toggle('active',Number(x.dataset.stepLabel)===n));const first=$('[data-form-step="'+n+'"] input');if(first)first.focus({preventScroll:true});}
  $('#nextStep').addEventListener('click',()=>step(2));$('#previousStep').addEventListener('click',()=>step(1));
  form.addEventListener('submit',e=>{
   e.preventDefault();const name=$('#contactName'),email=$('#contactEmail');let first=null;
   [[name,'nameError',name.value.trim().length>0,'Укажите ваше имя.'],[email,'emailError',email.value.trim().length>0&&email.validity.valid,'Укажите email в формате name@company.ru.']].forEach(([field,id,valid,msg])=>{field.setAttribute('aria-invalid',String(!valid));field.setAttribute('aria-describedby',id);document.getElementById(id).textContent=valid?'':msg;if(!valid&&!first)first=field;});
   if(first){$('#formStatus').textContent='Проверьте контактные данные.';first.focus();return;}
   const model=$('#modelInput').value.trim()||'Подбор оборудования';
   requestText='Запрос на подбор оборудования Luftstrom\n\nСерия или задача: '+model+'\n\n'+($('#projectText').value.trim()||'Параметры проекта требуется уточнить.')+'\n\nКонтактное лицо: '+name.value.trim()+'\nEmail: '+email.value.trim()+($('#contactPhone').value.trim()?'\nТелефон: '+$('#contactPhone').value.trim():'')+'\n\nПросьба уточнить подходящее исполнение, стоимость и сроки поставки.';
   $('#emailPreview').textContent=requestText;$('#sendEmail').href='mailto:info@luftstrom.org?subject='+encodeURIComponent('Запрос Luftstrom - '+model.slice(0,100))+'&body='+encodeURIComponent(requestText);form.hidden=true;$('#emailReview').hidden=false;$('#sendEmail').focus({preventScroll:true});
  });
  $('#editRequest').addEventListener('click',()=>{$('#emailReview').hidden=true;form.hidden=false;step(2);});
  $('#downloadRequest').addEventListener('click',()=>{const blob=new Blob(['\ufeff'+requestText],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Luftstrom-запрос.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 }
})();
