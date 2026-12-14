(() => {
 'use strict';
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 if(!$('.signature-home')) return;
 const scenes={
  ventus:{image:'compact2.jpg',alt:'Вертикальные завесы Luftstrom VENTUS у вращающейся двери',mount:'Вертикальный монтаж'},
  tectum:{image:'tec-c_2_1.jpg',alt:'Встроенная в потолок завеса Luftstrom TECTUM на объекте',mount:'В подвесном потолке'},
  grandis:{image:'axi_5.jpg',alt:'Промышленные завесы Luftstrom GRANDIS по сторонам ворот',mount:'Промышленные проёмы'},
  urban:{image:'img_6554.jpg',alt:'Завеса Luftstrom URBAN над входом в магазин',mount:'Над проёмом или сбоку'}
 };
 let imageSequence=0;
 $$('[data-scene]').forEach(button=>button.addEventListener('click',()=>{
  const id=button.dataset.scene, s=scenes[id], seq=++imageSequence;
  $$('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const photo=$('#sceneImage');photo.classList.add('is-changing');
  const next=new Image();next.onload=()=>{if(seq!==imageSequence)return;photo.src=next.src;photo.alt=s.alt;photo.classList.remove('is-changing');};
  next.onerror=()=>{if(seq!==imageSequence)return;photo.classList.remove('is-changing');$('#sceneMount').textContent='Фото недоступно. Откройте страницу серии.';};
  next.src='assets/images/'+s.image;
  $('#sceneMount').textContent=s.mount;$('#sceneLink').href='products/'+id+'/';$('#sceneLink').innerHTML='Серия '+id.toUpperCase()+' <span aria-hidden="true" class="arrow">↗</span>';
  $('.signature-stage').dataset.series=id;
 }));
 $('#flowToggle').addEventListener('click',()=>{
  const show=$('#flowToggle').getAttribute('aria-pressed')!=='true';$('#flowToggle').setAttribute('aria-pressed',String(show));
  $('.signature-stage').classList.toggle('show-air',show);$('.flow-caption').hidden=!show;
  $('#flowToggle').firstChild.textContent=show?'Скрыть воздушный поток ':'Показать воздушный поток ';
 });
 const form=$('#selectorForm');
 if(!form)return;
 const objectLabels={commerce:'Магазин или торговый центр',architecture:'Отель или офис',industry:'Склад, производство или депо'};
 const mountLabels={horizontal:'Над проёмом',vertical:'Сбоку от проёма',recessed:'В подвесном потолке'};
 const heatLabels={water:'Водяной теплообменник',electric:'Электрический нагрев',ambient:'Без нагрева'};
 const validState=()=>[...form.querySelectorAll('input,select')].every(el=>el.checkValidity());
 let current=null;
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const stateParams=v=>new URLSearchParams({project:'1',object:v.object,mount:v.mount,heat:v.heat,width:v.width,height:v.height});
 function reference(v){let n=2166136261;for(const c of stateParams(v).toString())n=Math.imul(n^c.charCodeAt(0),16777619);return 'LS-'+(v.needsReview?'PROJECT':v.id.toUpperCase())+'-'+(n>>>0).toString(36).slice(-4).toUpperCase();}
 function projectURL(v){const url=new URL('index.html',location.href);url.search=stateParams(v).toString();url.hash='selector';return url.href;}
 function clearShare(){ $('#projectShare').hidden=true;$('#passportStatus').textContent=''; }
 document.addEventListener('luftstrom:selection',e=>{
  current=e.detail;$('#portalDrawing').dataset.mount=current.mount;
  $('#diagramWidth').textContent='ширина '+current.width+' м';$('#diagramHeight').textContent='высота '+current.height+' м';
  $('#diagramMount').textContent=mountLabels[current.mount];$('#passportCode').textContent=reference(current);
  $('#projectUrl').value=projectURL(current);
  $('#downloadPassport').disabled=false;$('#shareProject').disabled=false;
 });
 function refresh(){clearShare();if(validState()){form.requestSubmit();}else{$('#downloadPassport').disabled=true;$('#shareProject').disabled=true;$('#passportStatus').textContent='Укажите размеры в допустимом диапазоне, чтобы обновить паспорт.';}}
 form.addEventListener('input',refresh);form.addEventListener('change',refresh);
 const params=new URLSearchParams(location.search);
 if(params.get('project')==='1'){
  const fields={object:'objectType',mount:'mountSelect',heat:'heatSelect',width:'widthInput',height:'heightInput'};
  for(const [key,id] of Object.entries(fields)){const el=document.getElementById(id),val=params.get(key);if(!val)continue;if(el.tagName==='SELECT'){if([...el.options].some(o=>o.value===val))el.value=val;}else{const n=Number(val);if(Number.isFinite(n)&&n>=Number(el.min)&&n<=Number(el.max)&&Math.abs(n*10-Math.round(n*10))<.00001)el.value=String(n);}}
 }
 refresh();
 $('#shareProject').addEventListener('click',async()=>{
  if(!validState()||!current){form.reportValidity();return;}
  $('#projectShare').hidden=false;const input=$('#projectUrl');input.value=projectURL(current);
  try{await navigator.clipboard.writeText(input.value);$('#shareStatus').textContent='Ссылка скопирована. В ней только параметры проёма.';}catch{$('#shareStatus').textContent='Выделите и скопируйте ссылку. В ней только параметры проёма.';}
  input.focus();input.select();
 });
 $('#downloadPassport').addEventListener('click',()=>{
  if(!validState()||!current){form.reportValidity();return;}
  form.requestSubmit();
  const v=current, title=v.needsReview?'Индивидуальный подбор':v.id.toUpperCase(), code=reference(v);
  const pdf=new URL('documents/files/'+v.id+'.pdf',location.href).href;
  const source='https://luftstrom.org/'+v.id;
  const diagram=$('#portalDrawing').outerHTML.replaceAll('id="','data-original-id="').replaceAll('aria-labelledby="portalTitle portalDesc"','aria-label="Условная схема проёма"');
  const report=`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Паспорт проёма ${escape(code)} | Luftstrom</title><style>body{margin:0;background:#eceee8;color:#202726;font:15px/1.65 Arial,sans-serif}main{max-width:860px;margin:40px auto;background:#fff;padding:56px}header{display:flex;justify-content:space-between;gap:20px;border-bottom:1px solid #b8c4b5;padding-bottom:20px;font-size:12px;letter-spacing:.08em}h1{font-weight:400;font-size:42px;letter-spacing:-.04em;line-height:1.15;margin:40px 0 18px}h2{font-size:22px;font-weight:400;margin-top:32px}dl{display:grid;grid-template-columns:1fr 1fr;gap:0 24px}dl div{padding:12px 0;border-bottom:1px solid #d8ded5}dt{font-size:12px;color:#5c6959}dd{margin:4px 0 0}a{color:#365f6a}li{margin:8px 0}.diagram{background:#202726;padding:16px;color:#e8ede7}.portal-drawing{display:block;max-width:480px;width:100%;margin:auto}svg text{fill:#d5e0d5;font:12px Arial,sans-serif}.building-line{fill:none;stroke:#d1ddd0;stroke-width:1.5}.floor-line,.dimension-line{fill:none;stroke:#68796d;stroke-width:1}.mount-unit{fill:#bfd4d3;stroke:#e1f1ee}.mount-unit--vertical,.mount-unit--recessed,.portal-air--side{display:none}.portal-air path{fill:none;stroke:#85b5bd;stroke-width:1.1;stroke-dasharray:4 5}[data-mount=vertical] .mount-unit--horizontal,[data-mount=vertical] .portal-air--down{display:none}[data-mount=vertical] .mount-unit--vertical,[data-mount=vertical] .portal-air--side{display:block}[data-mount=recessed] .mount-unit--horizontal{display:none}[data-mount=recessed] .mount-unit--recessed{display:block}.note{font-size:12px;color:#5c6959}.actions{display:flex;flex-wrap:wrap;gap:20px;margin-top:32px}button{padding:14px 20px;background:#202726;color:#fff;border:0;cursor:pointer;font:inherit}footer{border-top:1px solid #b8c4b5;margin-top:40px;padding-top:20px;font-size:12px;overflow-wrap:anywhere}@media(max-width:600px){main{padding:24px;margin:0}h1{font-size:32px}dl{grid-template-columns:1fr}header{flex-direction:column}}@media print{body{background:#fff}main{margin:0;padding:20px;max-width:none}.actions{display:none}.diagram{print-color-adjust:exact;-webkit-print-color-adjust:exact}h2,dl,.diagram{break-inside:avoid}a{color:inherit}}</style></head><body><main><header><strong>LUFTSTROM / ПАСПОРТ ПРОЁМА</strong><span>${escape(code)}</span></header><h1>От открытого входа<br>к проектному решению.</h1><p>Рабочий черновик исходных данных. Сформирован ${new Intl.DateTimeFormat('ru-RU').format(new Date())}.</p><div class="diagram">${diagram}</div><p class="note">Условная схема, без масштаба. Не является монтажным чертежом или расчётом воздушного потока.</p><dl><div><dt>Тип объекта</dt><dd>${escape(objectLabels[v.object])}</dd></div><div><dt>Ширина × высота проёма</dt><dd>${escape(v.width)} × ${escape(v.height)} м</dd></div><div><dt>Желаемый монтаж</dt><dd>${escape(mountLabels[v.mount])}</dd></div><div><dt>Источник тепла</dt><dd>${escape(heatLabels[v.heat])}</dd></div></dl><h2>Направление для проверки - ${escape(title)}</h2><p>${escape($('#resultDescription').textContent)}</p><p>Размеры проёма и источник тепла записаны как исходные данные. Допустимость применения, точную модификацию, мощность и автоматику определяет инженер по таблицам производителя.</p>${v.needsReview?'':`<p><a href="${escape(pdf)}">Технический каталог ${escape(title)} (PDF)</a> · <a href="${escape(source)}">Страница производителя</a></p>`}<h2>Для инженерного подбора дополнить</h2><ul><li>Температуры снаружи и внутри, воздействие ветра и наличие тамбура.</li><li>Режим работы, частоту и продолжительность открытия дверей.</li><li>Параметры воды или доступную электрическую мощность.</li><li>Требования к шуму, цвету, автоматике и подключению.</li><li>План, фотографии и размеры свободного места для установки.</li></ul><div class="actions"><button type="button" onclick="window.print()">Печать / сохранить в PDF</button><a href="mailto:info@luftstrom.org?subject=${encodeURIComponent('Паспорт проёма '+code)}">Написать инженеру</a></div><footer><p>Приложите этот файл к письму на info@luftstrom.org. Паспорт не отправляется автоматически.</p><p><a href="${escape(projectURL(v))}">Вернуться к параметрам проекта</a></p><p>Код документа сформирован автоматически сайтом. Это не номер заказа или согласования производителя.</p></footer></main></body></html>`;
  const url=URL.createObjectURL(new Blob(['\ufeff'+report],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='Luftstrom-'+code+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  $('#passportStatus').textContent='Паспорт скачан. Откройте файл для печати или сохранения в PDF.';
 });
})();
