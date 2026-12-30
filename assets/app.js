
const clNumber=new Intl.NumberFormat('es-CL')
const el=id=>document.getElementById(id),num=n=>typeof n==='number'?clNumber.format(n):String(n),kg=n=>num(n)+' kg',money=n=>'$'+num(n),mm=n=>n?num(n)+' mm':'Por validar'

for(const t of trucks)if(t.nota)t.nota=t.nota.replace(' El enlace muestra la gama NPR.','')
const priceLabel=new Intl.DateTimeFormat('es-CL',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(pricePeriod+'-01T12:00:00Z'))
for(const id of ['catalogDate','tableDate'])el(id).textContent=priceLabel
const selected=new Set()
// Limita las descargas iniciales a las tarjetas próximas a la pantalla.
const nearCatalog=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  const img=entry.target
  nearCatalog.unobserve(img)
  img.srcset=img.dataset.set
  img.src=img.dataset.photo
  img.removeAttribute('data-set')
  img.removeAttribute('data-photo')
 }
},{rootMargin:'480px 0px'}):null
function photo(t,mode='card',defer=false){
 const src=officialPhotos[t.modelo]

 const pending=defer&&nearCatalog
 const attr=mode==='card'||mode==='mini'?`loading="lazy" fetchpriority="low" ${pending?'data-set':'srcset'}="${src.replace('imwidth=1200','imwidth=640')} 640w, ${src} 1200w" sizes="(max-width: 780px) 90vw, 320px"`:'fetchpriority="high"'
 return `<div class="vehicle ${mode}"><img ${attr} decoding="async" referrerpolicy="no-referrer" alt="Chevrolet ${t.modelo} · referencia" ${pending?'data-photo':'src'}="${src}" onerror="if(!this.dataset.retry){this.dataset.retry=1;this.removeAttribute('srcset');this.src=this.src.split('?')[0]}else{this.hidden=true;this.nextElementSibling.hidden=false}"><div class="substitute" hidden><svg viewBox="0 0 210 70" aria-hidden="true"><path fill="#afbdca" d="M5 51V30L15 5H59V41H205V51Z"/><path fill="#223f59" d="M12 29L20 10H49V29Z"/><g stroke="#18344d" stroke-width="7" fill="white"><circle cx="32" cy="52" r="12"/><circle cx="165" cy="52" r="12"/></g></svg>Esquema referencial</div></div>`+(mode==='detail'?`<span class="source">Imagen de referencia · Chevrolet Chile</span>`:'')
}
let step=0
function stepPath(){return typeIndex()?[0,1,2,3,4]:[0,4]}
function invalidStage(){
 for(const n of stepPath()){
 const field=el('stage'+n).querySelector('input:invalid,select:invalid')
 if(field)return n
 }
 return -1
}
function showStep(n,scroll=false){
 const path=stepPath()
 step=path.includes(n)?n:0
 for(let i=0;i<5;i++){
 const button=el('step'+i)
 el('stage'+i).hidden=i!==step
 button.hidden=!path.includes(i)
 button.setAttribute('aria-current',step===i?'step':'false')
 }
 el('wizardTitle').textContent='Paso '+(path.indexOf(step)+1)+' de '+path.length+' · '+(list.length===1?list[0].modelo:list.length+' versiones')
 el('backStep').hidden=step===0
 el('nextStep').textContent=step===4?(list.length>1?'Ver comparación →':'Calcular TCO →'):path[path.indexOf(step)+1]===4?'Revisar equipo →':'Continuar →'
 if(scroll){panel('params');el('wizardTitle').focus({preventScroll:true});el('wizard').scrollIntoView({block:'start'})}
}
function goStep(n){
 const bad=invalidStage()
 if(bad>=0&&bad<n){showStep(bad,true);el('stage'+bad).querySelector(':invalid').reportValidity();return}
 showStep(n,true)
}
function advance(direction){
 if(step===4&&direction===1){jumpTo(list.length>1?'decision':'ownership');return}
 const path=stepPath()
 goStep(path[path.indexOf(step)+direction])
}
function showLoad(base,net,parts,bodyWeight,cost,people,goal,len,b,h){
 const line=(label,value)=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>'
 el('reviewItems').innerHTML='<h4>'+bodies[typeIndex()][0]+'</h4><dl class="bill">'+
 (len?list.map(t=>line(t.modelo,bodyDimensions(t))).join('')+line('Alto',mm(h))+line('Carrocería · '+kg(base),'Por cotizar')+parts.map(([name,k,p])=>line(name+' · '+kg(k),(p?money(p):'—'))).join(''):'')+
 line('Accesorios netos · '+kg(bodyWeight),money(cost))+line('Ocupantes y otros',kg(people))+line('Mercadería',kg(goal))+'</dl>'
 el('liveLoad').innerHTML=list.map(t=>{
 const len=typeIndex()?t.largo:0
 const free=t.carga-bodyWeight-people,margin=free-goal
 const total=t.precio+cost,used=bodyWeight+people
 const pct=x=>100*Math.max(0,Math.min(t.carga,x))/t.carga
 const issue=len&&(!t.largo||len>t.largo)
 return '<div class="loadCard"><h3>'+t.modelo+'</h3><div class="loadPrice">'+money(gross(total))+' <small>con IVA</small></div><dl class="bill">'+(len?line('Largo × ancho',bodyDimensions(t))+line('Carrocería','Por cotizar'):'')+line('Chasis neto',money(t.precio))+line('Accesorios netos',money(cost))+line('Total neto',money(total))+line('IVA',money(gross(total)-total))+'</dl><b>'+(free>=0?kg(free)+' para mercadería':'Equipo y ocupantes exceden la carga en '+kg(-free))+'</b><div class="loadMeter" aria-hidden="true"><i style="width:'+pct(used)+'%"></i><i style="width:'+pct(Math.min(free,goal))+'%"></i></div><div class="legend">Equipo y ocupantes '+kg(used)+' · Mercadería '+kg(goal)+' · Capacidad '+kg(t.carga)+' ('+((used+goal)*100/t.carga).toLocaleString('es-CL',{maximumFractionDigits:1})+' % utilizada)'+'</div><strong class="'+(margin<0?'warn':'ok')+'">'+(margin<0?'Sobrecarga de '+kg(-margin):'Margen de carga '+kg(margin))+'</strong><div class="'+(issue?'warn':'')+'">'+guide(t,len?t.largo:0)+'</div></div>'
 }).join('')
}
function panel(id){
 el('business').hidden=id!=='business'
 el('exporter').hidden=id!=='exporter'
 if(id==='business')businessView(cashView)
 if(id==='exporter'){
 el('exportStatus').textContent=''
 el('pdfPreview').textContent=list.map(t=>t.modelo).join(' · ')+' / '+bodies[typeIndex()][0]
 }
 el('freight').hidden=id!=='freight'
 if(id==='freight')shipmentResults()
 el('sheet').setAttribute('data-pane',id)
 if(id==='service'||id==='result')el('result').scrollTop=0
 el('sectionNav').value=id
 el('sheet').querySelectorAll('.jump button').forEach(b=>{if(b.dataset.pane===id&&b.offsetWidth)b.scrollIntoView({block:'nearest',inline:'nearest'})})
 el('sheet').querySelectorAll('[data-pane]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pane===id)))
 el('tableTitle').textContent=id==='service'?'Mantenciones hasta 100.000 km':'Especificaciones por versión'
 el('sheet').scrollTop=0
}
function jumpTo(id){
 if(!el('params').checkValidity()){panel('params');goStep(4);return}
 panel(id)
 if(id==='build')showStep(4)
 if(id==='params'&&step===4)showStep(0)
 if(id==='ownership'){el(id).open=true;if(latestReport)refreshT(latestReport.cost,latestReport.report)}
}
const family=t=>t.modelo.split(' ')[0]
const cabin=t=>t.modelo.includes(' DC')?'Doble':t.modelo.includes(' EXT')?'Extendida':'Simple'
const slug=t=>'#chevrolet/'+t.modelo.toLowerCase().replaceAll(' ','-')
const filterIDs=['q','min','box','drive','sort','budget','bodyMin','power','cab','family']
for(const name of new Set(trucks.map(family)))el('family').add(new Option(name,name))
let current=-1,priorScroll=0
const originalTitle=document.title
const scheduleKey=t=>t.modelo.toUpperCase().replace(/ EXT$/,'').replace(/ (SWB|LWB|X-LWB)/,'').replace(/^FVZ /,'FVZ 2728 ')
function dimensions(t){
 const tri=family(t)==='FVZ',d=t.detalle
 const front=d['Voladizo delantero (mm)'],rear=d['Voladizo trasero (mm)']
 const wb=tri?[4260,1300]:[t.ejes],s=610/t.largoTotal
 const x=50+front*s,y=x+wb[0]*s,cab=x+d['Eje delantero a fin de cabina (mm)']*s
 const wheel=a=>`<circle cx="${a}" cy="139" r="20" fill="#20344c"/><circle cx="${a}" cy="139" r="10" fill="#e0e8ee"/><circle cx="${a}" cy="139" r="4" fill="#20344c"/>`
 const measure=(a,b,h,label)=>`<path stroke="#63778a" d="M${a} ${h-7}v14m0 -7H${b}m0 -7v14"/><text x="${(a+b)/2}" y="${h-8}" text-anchor="middle">${label}</text>`
 return `<section class="diagram"><h2>Dimensiones del chasis</h2>
 <svg viewBox="0 0 710 228" role="img" aria-label="Esquema lateral de ${t.modelo}, medidas en milímetros" style="display:block;width:100%;max-width:780px;margin:auto;font:15px system-ui;fill:#142337">
 ${measure(50,660,31,'Largo total · '+mm(t.largoTotal))}
 <path fill="#e4edf6" stroke="#193653" stroke-width="2" d="M50 134V90L66 51H${cab}V134Z"/>
 <path fill="#35536e" d="M58 91L71 59H${cab-9}V91Z"/>
 ${cabin(t)==='Doble'?'<path stroke="#e4edf6" stroke-width="5" d="M'+x+' 58V92"/>':''}
 <path stroke="#193653" stroke-width="8" d="M${cab} 122H660"/>
 ${measure(cab,660,92,'Bastidor tras cabina · '+mm(d['Cabina a fin de bastidor (mm)']))}
 ${wheel(x)+wheel(y)+(tri?wheel(y+1300*s):'')}
 ${measure(50,x,190,num(front))+measure(x,y,190,num(wb[0]))+(tri?measure(y,y+1300*s,190,'1.300'):'')+measure(y+(tri?1300*s:0),660,190,num(rear))}
 <text x="355" y="217" text-anchor="middle">Voladizo delantero · Entre ejes · Voladizo trasero (mm)</text></svg>
 <dl><div><dt>Altura</dt><dd>${mm(t.alto)}</dd></div><div><dt>Entre ejes</dt><dd>${mm(t.ejes)}</dd></div><div><dt>Máximo carrozable</dt><dd>${mm(t.largo)}</dd></div></dl>
 <p>Esquema orientativo, sin escala de montaje. El bastidor y el largo máximo de la carrocería son medidas distintas. ${tri?'Las cotas parciales difieren del total en 215 mm. Solicita el plano validado antes de dimensionar el equipo.':''}</p></section>`
}
function uses(t){
 const [use,options,why]={
 NKR:['Reparto urbano','Furgón seco o plataforma liviana','Con 6.020 mm de largo total es el chasis 4x2 más corto del catálogo.'],
 NPR:['Distribución de mercadería','Furgón general, refrigerado o barandas',t.modelo.includes(' DC')?'La doble cabina deja hasta 4.300 mm para la carrocería frente a 5.500 mm en las versiones de cabina simple.':t.modelo.includes('AMT')?'La caja automatizada reduce los cambios manuales en reparto con paradas frecuentes.':t.modelo.includes('718')?'Admite hasta 5.500 mm de carrocería con un precio de entrada inferior al del 818.':'Ofrece 465 kg más de carga de chasis que el NPR 718, con el mismo largo carrozable.'],
 NPS:['Apoyo en terreno y servicios rurales','Plataforma de servicio o taller móvil','Su tracción 4x4 permite evaluar rutas con superficies de baja adherencia.'],
 NQR:['Distribución regional','Furgón, plataforma o estanque sujeto a cálculo','Combina 6.430 kg de carga de chasis y hasta 6.000 mm de carrocería.'],
 FRR:['Transporte interurbano','Furgón de gran volumen o plataforma',t.modelo.includes('EXT')?'La cabina extendida conserva el máximo carrozable de 6.800 mm.':'La cabina estándar reduce el largo total en 280 mm frente a la extendida.'],
 FVR:['Distribución pesada','Plataforma, furgón o estanque sujeto a cálculo',t.modelo.includes('SWB')?'La distancia entre ejes de 4.350 mm es la menor de la gama FVR.':'La batalla larga prioriza el espacio para carrocerías de hasta '+mm(t.largo)+'.'],
 FVZ:['Construcción y faena','Tolva o plataforma pesada bajo evaluación técnica','La configuración 6x4 dispone de dos ejes motrices traseros. Confirma el reparto de peso antes de elegir el equipo.']
 }[family(t)]
 return `<section><h2>${use}</h2><div>${why}</div><p><b>Carrocerías para evaluar</b> · ${options}.</p><p>Recomendación orientativa. Verifica peso de equipo, ocupantes, carga por eje y anclajes con el fabricante y el carrocero.</p></section>`
}
function explain(t){
 const items=['<b>ABS</b> ayuda a evitar el bloqueo de ruedas al frenar.','<b>EBD</b> distribuye la fuerza de frenado entre las ruedas.']
 if(t.seguridad.includes('ASR'))items.push('<b>ASR</b> limita el patinaje de las ruedas motrices al acelerar.')
 if(t.detalle['Asistencia en pendiente']==='Sí')items.push('<b>HSA</b> mantiene brevemente la presión de frenado al iniciar la marcha en pendiente.')
 items.push(t.airbags==='Doble'?'<b>Doble airbag</b> complementa la protección del cinturón para conductor y acompañante.':'La ficha de esta versión indica que <b>no incorpora airbags</b>.')
 return '<section><h2>Seguridad en esta versión</h2><ul><li>'+items.join('</li><li>')+'</li></ul></section>'
}
const costs=t=>rates[scheduleKey(t)]
const costTotal=t=>costs(t).reduce((a,b)=>a+b,0)
const gross=n=>Math.round(n*119/100)
function maintenance(t){
 const net=costTotal(t)
 return `<section class="services"><h2>Mantenciones hasta 100.000 km</h2>
 <p>Seis servicios de referencia · Pauta de noviembre de 2026 · ${scheduleKey(t)}. Confirma plazos por tiempo, horas o uso intensivo con el taller.</p>
 <table><thead><tr><th>Km</th><th>Neto</th><th>Con IVA</th></tr></thead><tbody>
 ${costs(t).map((value,i)=>'<tr><th>'+num(intervals[i])+'</th><td>'+money(value)+'</td><td>'+money(gross(value))+'</td></tr>').join('')}
 <tr><th>Total</th><td><b>${money(net)}</b></td><td><b>${money(gross(net))}</b></td></tr></tbody></table>
 <p>Promedio neto de ${(net/100000).toLocaleString('es-CL',{minimumFractionDigits:2,maximumFractionDigits:2})} pesos por km. IVA del 19% calculado sobre el total neto. El redondeo por visita puede generar diferencias de pesos.</p>
 <p>Valores de lista sin descuentos ni reparaciones adicionales. No se suman al precio de compra. Las variantes de cabina y batalla utilizan la pauta de su modelo y transmisión.</p></section>`
}
function selectSpec(index,focus=false){
 el('specSelect').value=String(index)
 const tabs=el('specTabs').querySelectorAll('button')
 tabs.forEach((tab,i)=>{
  tab.setAttribute('aria-selected',String(index===i))
  tab.tabIndex=index===i?0:-1
  el('panel'+i).hidden=index!==i
 })
 if(el('specSelect').offsetWidth){el('panel'+index).scrollIntoView({block:'start'});return}
 if(focus)tabs[index].focus({preventScroll:true})
 tabs[index].scrollIntoView({block:'nearest',inline:'nearest'})
 if(el('specTabs').getBoundingClientRect().top<15)el('panel'+index).scrollIntoView({block:'start'})
}
function specKey(e,i){
 const n=el('specTabs').querySelectorAll('button').length
 const k={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key]
 if(Number.isInteger(k)){e.preventDefault();selectSpec(k,true)}
}
const seriesPhoto={
 "NKR": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-nkr-eurovi-camion/mh/mh-camiones-desk.jpg?imwidth=1200",
 "NPR": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-npr-eurovi-camion/mh/mh-chevrolet-npr-desktop.jpg?imwidth=1200",
 "NQR": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-nqr-eurovi-camion/mh/mh-camion-chevrolet-nqr-desktop.jpg?imwidth=1200",
 "NPS": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-nps-4x4-eurovi-camion/mh/mh-camion-chevrolet-nps-desktop.jpg?imwidth=1200",
 "FRR": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-showroom/jelly-frr-1121-amt.jpg?imwidth=960",
 "FVR": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-fvr-euro-vi/mh/masthead-fvr-euro-desktop.jpg?imwidth=1200",
 "FVZ": "https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/commercial/2026-fvz-eurovi-camion/mh/masthead-chevrolet-fvz-euro-desktop.jpg?imwidth=1200"
}
const palette=['','#e5e8eb','#214e83','#ca4d39','#edab27','#147862','#485764']
const galleryLabels=['Versión','Foto de la serie','Plano del chasis','Carrocería']
let galleryIndex=0
function bodyPlan(t){
 const width=bodyWidth(t),height=500*width/t.largo
 return `<section class="diagram"><h2>Carrocería · vista superior</h2>
 <svg role="img" aria-label="Medidas exteriores de referencia ${bodyDimensions(t)}" viewBox="0 0 620 ${height+116}" style="display:block;width:100%;font:bold 23px system-ui;fill:#10243a">
 <path stroke="#59728c" stroke-width="2" d="M36 43v15m0 -7h500m0 -8v15M550 70h14m-7 0v${height}m-7 0h14"/>
 <text x="286" y="33" text-anchor="middle">${mm(t.largo)}</text>
 <text transform="translate(590 ${70+height/2}) rotate(-90)" text-anchor="middle">${mm(width)}</text>
 <rect x="36" y="70" width="500" height="${height}" rx="5" stroke="#124874" stroke-width="4" fill="#e8f0f8"/>
 <path d="M46 81v${height-22}" stroke="#ffb800" stroke-width="10"/>
 <text x="286" y="${78+height/2}" text-anchor="middle">${t.modelo}</text></svg>
 <dl><div><dt>Largo máximo carrozable</dt><dd>${mm(t.largo)}</dd></div><div><dt>Ancho de referencia</dt><dd>${mm(width)}</dd></div></dl>
 <p>Medidas exteriores para configurar la carrocería. El espacio interior útil dependerá de las paredes, la estructura y el tipo de equipo. Confirma las medidas de montaje con el carrocero.</p></section>`
}
function galleryScale(zoomed){
 const frame=el('galleryFrame')
 frame.className=zoomed?'magnified':''
 frame.scrollLeft=frame.scrollTop=0
 el('magnify').setAttribute('aria-pressed',String(zoomed))
 el('magnify').textContent=zoomed?'Ajustar':'Ampliar'
}
function galleryMove(dir){
 galleryFrame((galleryIndex+dir+galleryLabels.length)%galleryLabels.length)
}
function galleryFrame(n){
 const t=trucks[current]
 galleryIndex=n
 galleryScale(false)
 el('galleryCount').textContent=(n+1)+' / '+galleryLabels.length
 el('galleryFrame').innerHTML=n===0?photo(t,'detail'):n===1?'<img class="seriesShot" alt="Chevrolet '+family(t)+' en imagen de referencia" referrerpolicy="no-referrer" src="'+seriesPhoto[family(t)]+'" onerror="this.hidden=true;el(&quot;noSeries&quot;).hidden=false"><p id="noSeries" hidden>La foto de serie no está disponible. Revisa la vista de versión o el plano.</p><p>Chevrolet Chile · Serie '+family(t)+'. El equipo y la versión pueden variar.</p>':n===2?dimensions(t):bodyPlan(t)
 el('zoomContent').querySelectorAll('[data-picture]').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)))
}
function zoomPhoto(){
 const t=trucks[current]
 el('zoomContent').innerHTML='<div class="line"><h2 id="zoomName">Chevrolet '+t.modelo+'</h2><button onclick="el(&quot;zoom&quot;).close()">Cerrar ×</button></div><div class="galleryStrip">'+galleryLabels.map((x,i)=>'<button data-picture onclick="galleryFrame('+i+')">'+x+'</button>').join('')+'</div><div class="galleryNav"><button aria-label="Vista anterior" onclick="galleryMove(-1)">‹</button><span id="galleryCount" aria-live="polite"></span><button aria-label="Vista siguiente" onclick="galleryMove(1)">›</button><button id="magnify" onclick="galleryScale(this.getAttribute(&quot;aria-pressed&quot;)!==&quot;true&quot;)"></button></div><div id="galleryFrame" tabindex="0" role="region" aria-label="Vista del camión"></div>'
 const frame=el('galleryFrame')
 let start=null
 frame.ontouchstart=e=>{start=e.touches.length===1&&!frame.className?e.touches[0]:null}
 frame.ontouchcancel=()=>{start=null}
 frame.ontouchend=e=>{
  if(!start||e.touches.length)return
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
  start=null
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)galleryMove(dx>0?-1:1)
 }
 el('zoom').onkeydown=e=>{
  if(frame.className||!['ArrowRight','ArrowLeft'].includes(e.key))return
  e.preventDefault()
  galleryMove(e.key==='ArrowRight'?1:-1)
 }
 galleryFrame(0)
 el('zoom').showModal()
}
function specSections(t,data){
 const table=(key,title=key,condition=()=>true)=>'<section><h2>'+title+'</h2><table><tbody>'+data[key].filter(([name])=>condition(name)).map(([name,get])=>'<tr><th scope="row">'+name+'</th><td>'+get(t)+'</td></tr>').join('')+'</tbody></table></section>'
 const weight=name=>/peso|tara|carga|capacidad eje/i.test(name)
 const block=(title,body)=>'<section><h2>'+title+'</h2>'+body+'</section>'
 const stats=rows=>'<dl class="highlights">'+rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'
 const docs='<p>La ficha completa del Chevrolet '+t.modelo+' reúne las especificaciones, las dimensiones, los precios y la pauta de mantenciones hasta los 100.000 km. Para descargarla, selecciona «Guardar como PDF» en la ventana de impresión.</p>'
 const alternatives=trucks.filter(x=>x!==t).sort((a,b)=>Math.abs(a.carga-t.carga)-Math.abs(b.carga-t.carga)).slice(0,3)
 const panels=[
 ['Resumen',block('Datos destacados',stats([['Potencia',t.potencia],['Torque',num(t.torque)+' Nm'],['Peso bruto',kg(t.pbv)],['Entre ejes',mm(t.ejes)]]))+uses(t)],
 ['Motor',table('Motor y transmisión')],
 ['Dimensiones',dimensions(t)+table('Pesos y dimensiones','Medidas del chasis',n=>!weight(n))],
 ['Capacidad',block('Carga antes de equipar',stats([['Peso bruto',kg(t.pbv)],['Tara',kg(t.tara)],['Carga de chasis',kg(t.carga)]])+'<p>Descuenta carrocería, accesorios y ocupantes para estimar la carga de mercadería. Verifica también los límites por eje.</p><button class="gold" onclick="openSheet([current])">Simular carga con equipo</button>')+table('Pesos y dimensiones','Pesos y límites por eje',weight)],
 ['Seguridad',explain(t)+table('Chasis y seguridad')],
 ['Cabina',table('Cabina y respaldo','Cabina, equipamiento y garantía')],
 ['Mantenciones',maintenance(t)],
 ['Costos',block('Compra y mantenciones a 100.000 km',stats([['Chasis neto',money(t.precio)],['Mantenciones netas',money(costTotal(t))],['Suma neta',money(t.precio+costTotal(t))],['Suma con IVA',money(gross(t.precio+costTotal(t)))]])+'<p>Valores de referencia sin carrocería, accesorios, flete ni gastos de operación. Para incluir consumo, depreciación y otros gastos, configura tu escenario.</p><button class="gold" onclick="openSheet([current]);jumpTo(&quot;ownership&quot;)">Simular costos a 1, 3 y 5 años</button>')],
 ['Documentos',block('Ficha del camión',docs+'<button onclick="window.print()">Imprimir ficha completa / Guardar PDF</button>')]
 ]
 return '<div class="specWrap noprint"><select aria-label="Sección de la ficha" id="specSelect" onchange="selectSpec(+this.value)">'+panels.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select><div id="specTabs" role="tablist" aria-label="Ficha del camión">'+panels.map(([name],i)=>'<button role="tab" id="spec'+i+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'" aria-controls="panel'+i+'" onclick="selectSpec('+i+')" onkeydown="specKey(event,'+i+')">'+name+'</button>').join('')+'</div></div>'+
 panels.map(([name,html],i)=>'<div class="specPanel" role="tabpanel" tabindex="0" id="panel'+i+'" aria-labelledby="spec'+i+'" '+(i?'hidden':'')+'>'+html+'</div>').join('')+
 '<p>— Sin dato confirmado. MT = manual · AMT = automatizada · AT = automática. Valida las dimensiones y cargas por eje antes de instalar el equipo.</p>'+
 '<div class="similar noprint"><h2>Otras versiones por capacidad de carga</h2><div>'+alternatives.map(x=>'<a href="'+slug(x)+'">'+photo(x,'card')+'<b>'+x.modelo+'</b><span>'+kg(x.carga)+' de chasis</span><strong>'+money(x.precio)+' + IVA</strong></a>').join('')+'</div></div>'
}
const visits=[]
function profile(){
 if(visits.includes(current))visits.splice(visits.indexOf(current),1)
 visits.unshift(current);visits.length=Math.min(visits.length,4)
 el('recent').hidden=false
 el('recent').innerHTML='<b>Vistos recientemente</b>'+visits.map(i=>'<a href="'+slug(trucks[i])+'">'+trucks[i].modelo+' →</a>').join('')
 const t=trucks[current],on=selected.has(current)
 const data=technical([t])

 const topCard=`
 <div class="line noprint"><a href="#catalogo">← Volver al catálogo</a><button class="heart" aria-pressed="${favorites.has(slug(t))}" onclick="favorite(current,this);draw()">${favorites.has(slug(t))?'♥ Favorito':'♡ Favorito'}</button><button onclick="window.print()">Imprimir / Guardar PDF</button></div>
 <section><div class="photoBlock">${photo(t,"detail")}<button class="enlarge" onclick="zoomPhoto()">Ver galería ⤢</button></div><div class="muted">CHASIS CABINA · EURO VI · CHILE</div>
 <h1>Chevrolet ${t.modelo}</h1>
 <div>Cabina ${cabin(t).toLowerCase()} · ${t.traccion} · ${t.caja}</div>
 <dl><div><dt>Carga de chasis</dt><dd>${kg(t.carga)}</dd></div><div><dt>Carrocería · largo × ancho</dt><dd>${bodyDimensions(t)}</dd></div><div><dt>Precio neto desde</dt><dd>${money(t.precio)}</dd></div><div><dt>Con IVA desde</dt><dd>${money(gross(t.precio))}</dd></div></dl>
 <p>Precios de referencia de ${priceLabel}, sin carrocería ni flete. Confirma disponibilidad y condiciones con el concesionario.</p>
 ${t.nota?'<p class="warn">'+t.nota+'</p>':''}
 <div class="actions"><button class="gold" onclick="openSheet([current])">Configurar equipo</button><button onclick="openSheet([current]);jumpTo('ownership')">Calcular TCO</button>
 <button id="addModel" onclick="toggle(current)"></button>
 <button onclick="copyLink(this)">Copiar enlace</button>
 </div>
 </section>`
 el('profile').innerHTML=topCard+specSections(t,data)
 syncButton()
}
function syncButton(){
 if(current<0)return
 const btn=el('addModel'),on=selected.has(current)
 btn.disabled=!on&&selected.size>=4
 btn.textContent=on?'Quitar de comparación':btn.disabled?'Límite de 4 versiones':'+ Comparar'
}
async function copyLink(btn){
 try{await navigator.clipboard.writeText(location.href);btn.textContent='Enlace copiado'}
 catch{window.prompt('Copia el enlace de la ficha',location.href)}
}
const favoriteKey='camionesCL.favoritos.v1'
let favorites=new Set(),temporary=false
try{favorites=new Set(JSON.parse(localStorage.getItem(favoriteKey)||'[]').filter(x=>trucks.some(t=>slug(t)===x)))}catch{temporary=true}
function menu(open){
 el('navLinks').classList.toggle('shown',open)
 el('menuToggle').setAttribute('aria-expanded',String(open))
 el('menuToggle').textContent=open?'Cerrar ×':'Menú ☰'
}
function favorite(i,button){
 const key=slug(trucks[i])
 if(favorites.has(key))favorites.delete(key);else favorites.add(key)
 try{localStorage.setItem(favoriteKey,JSON.stringify([...favorites]))}catch{temporary=true}
 button.setAttribute('aria-pressed',String(favorites.has(key)))
 button.textContent=(favorites.has(key)?'♥':'♡')+(current>=0?' Favorito':'')
 updateFavorites()
}
function updateFavorites(){el('favLink').textContent='♡ Favoritos'+(favorites.size?' ('+favorites.size+')':'')}
function heart(t,i){
 const active=favorites.has(slug(t))
 return '<button class="heart" aria-label="Favorito '+t.modelo+'" aria-pressed="'+active+'" onclick="favorite('+i+',this)">'+(active?'♥':'♡')+'</button>'
}
function choose(mode){
 menu(false)
 const saved=mode==='fav'
 el('pickTitle').textContent=saved?'Mis favoritos':mode==='credit'?'Financiamiento':mode==='cash'?'Rentabilidad':mode==='freight'?'Calcular capacidad':mode==='equip'?'Configurar camión':'Calcular costo total (TCO)'
 el('pickInfo').textContent=saved?(temporary?'Guardados solo en esta sesión.':'Guardados en este navegador.')+' Usa el corazón del catálogo para agregar o quitar modelos.':'Selecciona una versión Chevrolet para comenzar.'
 el('pickList').innerHTML=trucks.map((t,i)=>{
 if(saved&&!favorites.has(slug(t)))return ''
 return '<button onclick="pickModel('+i+',&quot;'+mode+'&quot;)">'+t.modelo+' <span>→</span></button>'
 }).join('')||'<button onclick="el(&quot;picker&quot;).close();goHome(&quot;catalog&quot;)">Explorar el catálogo →</button>'
 el('picker').showModal()
 el('picker').scrollTop=0
}
function pickModel(i,mode){
 el('picker').close()
 if(mode==='fav'){location.hash=slug(trucks[i]);return}
 openSheet([i])
 if(mode==='cash'||mode==='credit'){cashView=mode==='cash';jumpTo('business')}
 if(mode==='tco')jumpTo('ownership')
 if(mode==='freight')jumpTo('freight')
}
let destination=null
function compareNow(){
 menu(false)
 if(selected.size>=2)openSheet([...selected])
 else goHome('compare')
}
function goHome(where,job){
 menu(false)
 if(current>=0){destination=[where,job];location.hash='catalogo';return}
 const assistant=el('assistant')
 if(where==='help'){
 assistant.hidden=false
 assistant.firstElementChild.open=true
 if(job!==undefined){el('job').selectedIndex=job;presetA()}else if(!assistantReady)presetA()
 assistant.scrollIntoView({block:'start'})
 }else if(where==='start')window.scrollTo(0,0)
 else{
 el('compareTip').hidden=where!=='compare'
 el('catalogStart').scrollIntoView({block:'start'})
 }
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&el('navLinks').classList.contains('shown')){menu(false);el('menuToggle').focus()}
})
window.addEventListener('pointerdown',e=>{
 if(el('navLinks').classList.contains('shown')&&!e.target.closest('nav'))menu(false)
})
updateFavorites()
function route(){
 for(const id of ['saveDialog','myConfigs'])if(el(id).open)el(id).close()
 if(el('zoom').open)el('zoom').close()
 if(el('sheet').open)el('sheet').close()
 const next=trucks.findIndex(t=>slug(t)===location.hash)
 if(current<0&&next>=0)priorScroll=window.scrollY
 current=next
 el('listing').hidden=current>=0
 el('profile').hidden=current<0
 document.title=current<0?originalTitle:'Chevrolet '+trucks[current].modelo+' · Ficha técnica'
 if(current>=0)profile()
 else if(el('catalogHero').dataset?.photo){
  const hero=el('catalogHero')
  hero.src=hero.dataset.photo
  delete hero.dataset.photo
 }
 window.scrollTo(0,current>=0?0:priorScroll)
 configRoute()
 const shared=readSelection(location.hash)
 if(shared.length){selected.clear();shared.forEach(i=>selected.add(i));draw();openSheet(shared)}
 if(current<0&&destination){const args=destination;destination=null;goHome(...args)}
}
el('sheet').onclose=()=>{
 if(!el('sheet').open)rememberTrip()
 if(!el('sheet').open && /^(#sim|#comparar)\//.test(location.hash)){
  history.replaceState(history.state,'',location.pathname+location.search)
 }
}
history.scrollRestoration='manual'
window.addEventListener('hashchange',route)
window.onbeforeprint=()=>document.body.classList.toggle('printProfile',current>=0&&!el('sheet').open)
window.onafterprint=()=>document.body.classList.remove('printProfile')

let list=[]
const normalize=v=>v.toUpperCase().replace(/CHEVROLET|[\s-]/g,'')
const searchable=trucks.map(t=>normalize(t.modelo))
function matching(){
 const term=normalize(el('q').value),order=el('sort').value
 return trucks.map((t,i)=>({t,i})).filter(({t,i})=>searchable[i].includes(term)&&t.caja.startsWith(el('box').value)&&(!el('drive').value||t.traccion===el('drive').value)&&t.carga>=Number(el('min').value)
 &&(!el('budget').value||(withTax?gross(t.precio):t.precio)<=Number(el('budget').value))
 &&(+el('bodyMin').value<=0||t.largo>=+el('bodyMin').value)
 &&parseInt(t.potencia)>=+el('power').value
 &&(!el('cab').value||el('cab').value===cabin(t))
 &&(!el('family').value||el('family').value===family(t))).sort((a,b)=>(order==='carga'?-1:1)*(a.t[order]-b.t[order]))
}
let withTax=false,compact=false,expanded=false,originalBudget=null
function layout(rows){
 compact=rows
 el('cards').className=rows?'grid asList':'grid'
 el('tiles').setAttribute('aria-pressed',String(!rows))
 el('rows').setAttribute('aria-pressed',String(rows))
}
function pricing(tax){
 if(tax===withTax)return
 const field=el('budget')
 if(!field.validity.valid){expanded=true;updateMore();field.reportValidity();return}
 if(field.value!==''){
 if(!originalBudget)originalBudget={tax:withTax,value:Number(field.value)}
 const x=originalBudget.value
 field.value=originalBudget.tax===tax?x:tax?gross(x):Math.floor((x*100+49)/119)
 }
 withTax=tax
 el('budgetLabel').textContent=tax?'Presupuesto con IVA ($)':'Presupuesto neto ($)'
 el('netMode').setAttribute('aria-pressed',String(!tax))
 el('taxMode').setAttribute('aria-pressed',String(tax))
 draw()
}
function displayPrice(t){
 const amount=withTax?gross(t.precio):t.precio
 return '<div class="cost"><div class="muted">Chasis cabina desde</div><strong>'+money(amount)+' <small>'+(withTax?'IVA incluido':'+ IVA')+'</small></strong></div>'
}
const names={q:'Buscar',family:'Familia',min:'Carga mín.',budget:'Hasta',power:'Potencia mín.',bodyMin:'Largo mín.',drive:'Tracción',cab:'Cabina',box:'Caja'}
function dropFilter(k){
 el(k).value=''
 if(k==='budget')originalBudget=null
 draw()
}
function updateMore(toggle=false){
 if(toggle)expanded=!expanded
 const keys=Object.keys(names).filter(k=>el(k).value!=='')
 el('more').setAttribute('aria-expanded',String(expanded))
 el('refine').className=expanded?'expanded':''
 el('more').textContent=expanded?'Cerrar −':'Filtros'+(keys.length?' ('+keys.length+')':'')
 el('tags').innerHTML=keys.map(k=>{
 const val=String(el(k).value)
 const safe=val.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const label=k==='budget'?money(+val)+(withTax?' con IVA':' neto'):safe+({power:' CV',min:' kg',bodyMin:' mm'}[k]||'')
 return '<button onclick="dropFilter(&quot;'+k+'&quot;)">'+names[k]+' · '+label+' ×</button>'
 }).join('')
}
function draw(){
 updateMore()
 const invalid=['min','power','budget','bodyMin'].some(k=>!el(k).validity.valid)
 const items=invalid?[]:matching()
 el('lengthNote').hidden=+el('bodyMin').value<=0
 syncButton()
 el('showResults').textContent='Ver resultados ('+items.length+')'
 el('count').textContent=items.length+' de '+trucks.length+' versiones'
 nearCatalog?.disconnect()
 el('cards').innerHTML=items.map(({t,i})=>{
 const on=selected.has(i)
 return '<article data-truck="'+i+'" class="'+(on?'chosen':'')+'">'+photo(t,'card',true)+heart(t,i)+'<div class="line"><h3>'+t.modelo+'</h3><span>'+t.traccion+'</span></div><small class="variant">Cabina '+cabin(t).toLowerCase()+' · '+t.caja+'</small><dl>'+
 [['Carga de chasis',kg(t.carga)],['Largo × ancho',bodyDimensions(t)],['Potencia',t.potencia],['Transmisión',t.caja.startsWith('AMT')?'Automatizada':t.caja.startsWith('AT')?'Automática':'Manual']].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+
 '</dl>'+displayPrice(t)+'<div class="actions"><a href="'+slug(t)+'" aria-label="Ver ficha Chevrolet '+t.modelo+'">Ver ficha</a><button onclick="openSheet(['+i+'])">Equipar</button><button aria-pressed="'+on+'" class="'+(on?'active':'gold')+'" onclick="toggle('+i+')" '+(!on&&selected.size===4?'disabled':'')+'>'+(on?'✓ Quitar':'+ Comparar')+'</button></div></article>'
 }).join('')||(invalid?'<section role=alert>Revisa los filtros. Ingresa valores enteros iguales o mayores que cero.</section>':'<section>No encontramos versiones con esos filtros. Prueba con menos carga o limpia los filtros.</section>')
 if(nearCatalog)el('cards').querySelectorAll('img[data-photo]').forEach(img=>nearCatalog.observe(img))
 refreshSelection()
}
function refreshSelection(){
 el('dockCount').textContent='Comparar'+(selected.size?' ('+selected.size+')':'')
 el('total').textContent=selected.size+' / 4 elegidos'
 el('chips').innerHTML=[...selected].map(i=>'<button onclick="toggle('+i+')">'+photo(trucks[i],'mini')+trucks[i].modelo+' ×</button>').join('')
 if(selected.size>=2)el('compareTip').hidden=true
 el('compare').disabled=selected.size<2
 el('compare').textContent=selected.size<2?'Elige al menos 2':'Comparar '+selected.size+' →'
}
function resetFilters(){originalBudget=null;for(const id of filterIDs)el(id).value='';el('sort').value='pbv';draw()}
function toggle(i){
 if(selected.has(i))selected.delete(i)
 else if(selected.size<4)selected.add(i)
 else return
 syncButton()
 for(const card of el('cards').querySelectorAll('[data-truck]')){
  const active=selected.has(Number(card.dataset.truck)),btn=card.querySelector('.actions button:last-child')
  btn.disabled=!active&&selected.size===4
  if(btn.getAttribute('aria-pressed')===String(active))continue
  card.classList.toggle('chosen',active)
  btn.className=active?'active':'gold'
  btn.setAttribute('aria-pressed',String(active))
  btn.textContent=active?'✓ Quitar':'+ Comparar'
 }
 refreshSelection()
}
const folded=new Set()
function foldTable(id,b){
 if(folded.has(id))folded.delete(id);else folded.add(id)
 b.setAttribute('aria-expanded',String(!folded.has(id)))
 el(id).className=folded.has(id)?'folded':''
}
let visibleModel=0
function changeColumn(offset,index=visibleModel){
 visibleModel=(index+offset+list.length)%list.length
 el('sheet').setAttribute('data-column',String(visibleModel))
 el('tableModel').value=String(visibleModel)
 if(el('tableModel').offsetWidth&&+el('focusT').value!==visibleModel){
  el('focusT').value=String(visibleModel)
  if(latestReport&&el('sheet').open)refreshT(latestReport.cost,latestReport.report)
 }
}
function initMobile(){
 el('jumpCompare').hidden=list.length===1
 el('tableSwitch').hidden=list.length===1
 el('tableModel').innerHTML=list.map((t,i)=>'<option value="'+i+'">'+(i+1)+'/'+list.length+' · '+t.modelo+'</option>').join('')
 changeColumn(0,0)
}
function initCompare(){
 initMobile()
 el('sheet').setAttribute('data-pair',String(list.length===2))
 folded.clear()
 const multi=list.length>1
 el('sheet').setAttribute('data-multi',String(multi))
 el('goCompare').hidden=!multi
 el('reference').innerHTML=list.map((t,i)=>'<option value="'+i+'">'+t.modelo+'</option>').join('')
 el('reference').value='0'
 el('sharePick').textContent='Copiar enlace de modelos'
}
function selectionURL(){
 return location.href.split('#')[0]+'#comparar/'+list.map(t=>slug(t).split('/')[1]).join(',')
}
async function shareModels(){
 const url=selectionURL()
 try{await navigator.clipboard.writeText(url);el('sharePick').textContent='Enlace copiado'}
 catch{window.prompt('Copia el enlace de los modelos',url)}
}
function readSelection(hash){
 if(!hash||!hash.startsWith('#comparar/'))return []
 const ids=[...new Set(hash.slice(10).split(',').map(key=>trucks.findIndex(t=>slug(t)==='#chevrolet/'+key)))]
 return ids.length>=2&&ids.length<=4&&!ids.includes(-1)?ids:[]
}
function deltaText(a,b,fmt){
 if(!Number.isFinite(a)||!Number.isFinite(b))return 'Por validar'
 if(a===b)return 'Igual'
 const d=a-b
 const pct=b>0?' ('+(d>0?'+':'−')+(Math.abs(d)*100/b).toLocaleString('es-CL',{maximumFractionDigits:1})+' %)':''
 return (d>0?'+':'−')+fmt(Math.abs(d))+pct
}
const area=t=>t.largo*bodyWidth(t)/1e6
const decimalCL=n=>n.toLocaleString('es-CL',{maximumFractionDigits:2})
const square=n=>decimalCL(n)+' m²'
const transmission=t=>t.caja.startsWith('AMT')?'Automatizada':t.caja.startsWith('AT')?'Automática':'Manual'
function footprintChart(base){
 const long=Math.max(...list.map(t=>t.largo))
 const scale=420/long
 el('footprints').innerHTML='<h3>Carrocerías vistas desde arriba</h3><p>Misma escala para largo y ancho. El contorno representa medidas exteriores máximas de configuración. No descuenta muros ni equipos.</p><div class="plans">'+list.map(t=>{
 const a=t.largo*scale,b=bodyWidth(t)*scale,ink=t===base?'#164968':'#137463'
 return '<div><b>'+t.modelo+(t===base?' · Referencia':'')+'</b><svg viewBox="0 0 440 194" role="img" aria-label="'+bodyDimensions(t)+'"><rect x="8" y="'+(97-b/2)+'" width="'+a+'" height="'+b+'" rx="4" fill="'+ink+'" fill-opacity=".09" stroke="'+ink+'" stroke-width="2"/><path stroke="'+ink+'" stroke-dasharray="5 5" d="M8 97h'+a+'"/><text x="18" y="81" font-size="22" font-weight="700" fill="'+ink+'">'+square(area(t))+'</text></svg><strong>'+bodyDimensions(t)+'</strong><small>'+(t===base?'Superficie exterior':deltaText(area(t),area(base),square))+'</small></div>'
 }).join('')+'</div>'
}
function compareView(){
 if(!latestReport||list.length<2)return
 const {report,cost,w,goal,len}=latestReport
 const base=list[+el('reference').value]||list[0]
 const price=t=>t.precio+cost,cap=t=>t.carga-w
 const metrics=[
 ['Chasis y accesorios netos',price,money],
 ['Carga disponible',cap,kg],
 ['Máximo carrozable',t=>t.largo,mm],
 ['Mantenciones netas · 100.000 km',costTotal,money],
 ['Compra y mantenciones netas',t=>price(t)+costTotal(t),money],
 ['Potencia',t=>parseInt(t.potencia),v=>num(v)+' CV'],
 ['Torque',t=>t.torque,v=>num(v)+' Nm'],['Ancho',bodyWidth,mm],['Superficie exterior',area,square],['Compra con IVA',t=>gross(price(t)),money]]
 footprintChart(base)
 const difference=(t,get,format)=>deltaText(get(t),get(base),format)
 const [title,get,format]=metrics[+el('metric').value]||metrics[0]
 const scale=Math.max(1,...list.map(t=>get(t)||0))
 el('scenario').textContent=bodies[typeIndex()][0]+' · Mercadería '+kg(goal)+' · Equipo y ocupantes '+kg(w)+(len?' · Medidas por versión · Carrocería por cotizar':'')+' · Accesorios netos '+money(cost)
 el('bars').innerHTML='<h3>'+title+'</h3>'+list.map(t=>{
 const n=get(t)
 const amount=n==null?'Por validar':n<0?'Exceso de '+format(-n):format(n)
 return '<div class="barRow '+(t===base?'baseRow':'')+'"><b>'+t.modelo+(t===base?' · Base':'')+'</b><div aria-hidden="true" class="track"><i style="width:'+Math.max(0,(n||0)*100/scale)+'%"></i></div><div><strong>'+amount+'</strong><small>'+(t===base?'Referencia':difference(t,get,format))+'</small></div></div>'
 }).join('')
 el('tradeoffs').innerHTML='<h3>¿Qué cambia frente al '+base.modelo+'?</h3><div class="versus">'+list.filter(t=>t!==base).map(t=>{
 const d=price(t)-price(base)
 const change=(v,u)=>v===0?'igual':num(Math.abs(v))+' '+u+(v>0?' más':' menos')
 const load=cap(t)-cap(base)
 const unitCost=x=>cap(x)>0?money(Math.round(price(x)/cap(x)))+'/kg':'Sin capacidad'
 const length=t.largo&&base.largo?change(t.largo-base.largo,'mm'):'por validar'
 return '<div><h4>'+t.modelo+'</h4><b>'+(d===0?'Mismo precio neto':money(Math.abs(d))+(d>0?' más':' menos')+' en la compra neta')+'</b><p>Carga disponible · '+change(load,'kg')+'<br>Capacidad de chasis · '+difference(t,x=>x.carga,kg)+'<br>Compra con IVA · '+difference(t,x=>gross(price(x)),money)+'<br>Compra neta por kg disponible · '+unitCost(t)+' (base '+unitCost(base)+')<br>Transmisión · '+transmission(t)+' '+t.caja+' (base '+base.caja+')<br>Ancho · '+difference(t,bodyWidth,mm)+'<br>Largo carrozable · '+length+'<br>Potencia · '+change(parseInt(t.potencia)-parseInt(base.potencia),'CV')+'<br>Torque · '+change(t.torque-base.torque,'Nm')+'</p><p>Mantenciones a 100.000 km<br><b>'+difference(t,costTotal,money)+'</b></p><p>Compra + mantenciones<br><b>'+difference(t,x=>price(x)+costTotal(x),money)+'</b></p><strong class="'+(report.eligible.includes(t)?'ok':'warn')+'">'+report.state(t)+'</strong></div>'
 }).join('')+'</div>'
}
function openSheet(ids,saved=null){
 list=ids.map(i=>trucks[i]);viewTruck=0;overhead=false
 el('truckView').innerHTML=list.map((t,i)=>'<option value="'+i+'">'+t.modelo+'</option>').join('')
 el('truckView').hidden=list.length===1
 el('sideView').setAttribute('aria-pressed','true')
 el('roofView').setAttribute('aria-pressed','false')
 setupT();initCompare();showStep(0)
 el('ownership').open=false
 el('heading').textContent=list.length===1?'Chevrolet '+list[0].modelo:'Comparación Chevrolet'
 el('diffLabel').hidden=list.length===1
 el('diff').checked=false
 if(saved){
 el('reference').selectedIndex=saved.s[3]
 el('focusT').selectedIndex=saved.s[5]
 changeColumn(0,saved.s[5])
 el('diff').checked=saved.d
 el('ownership').open=saved.o
 showStep(4)
 }
 panel(!el('params').checkValidity()?'params':saved?.o?'ownership':list.length>1?'decision':saved?'build':'params')
 render();resetShipment(saved?.shipment);if(!el('sheet').open)el('sheet').showModal();el('sheet').querySelectorAll('.scroll').forEach(x=>{x.scrollLeft=0;x.scrollTop=0});el('sheet').scrollTop=el('result').scrollTop=el('result').scrollLeft=0;el('sheet').querySelectorAll('.jump').forEach(x=>x.scrollLeft=0)
}
const bodies=[
 ['Solo chasis',0,0,0,0,0,'none'],
 ['Furgón general',0,0,1900,850,0,'box'],
 ['Plataforma plana',0,0,180,550,0,'flat'],
 ['Barandas abatibles',0,0,600,700,0,'rail'],
 ['Personalizado',0,0,0,0,0,'custom'],
 ['Furgón refrigerado',0,0,2200,1300,0,'cold'],
 ['Furgón congelado',0,0,2200,1550,0,'cold'],
 ['Taller móvil',0,0,2000,1100,0,'box'],
 ['Aljibe liviano',0,0,1800,1250,0,'tank'],
 ['Aljibe mediano o pesado',0,0,2100,2400,0,'tank'],
 ['Tolva para ramas',0,0,2100,1800,0,'tip'],
 ['Tolva pesada',0,0,1500,3800,0,'tip'],
 ['Plataforma con grúa',0,0,2600,3500,0,'crane'],
 ['Furgón isotérmico',0,0,0,0,0,'box'],
 ['Sider',0,0,0,0,0,'box'],
 ['Tolva minera',0,0,0,0,0,'tip'],
 ['Estanque de combustible',0,0,0,0,0,'tank'],
 ['Ampliroll',0,0,0,0,0,'custom'],
 ['Compactador de residuos',0,0,0,0,0,'custom'],
 ['Portavehículos',0,0,0,0,0,'flat'],
 ['Transporte de cilindros',0,0,0,0,0,'rail'],
 ['Plataforma de rescate',0,0,0,0,0,'flat']]
const extras=[
 ['Cámara de retroceso',2,180000],['GPS',1,95000],['Caja de herramientas',35,220000],
 ['Puerta lateral',45,330000,['box','cold']],['Plataforma elevadora',430,3800000,['box','cold','flat','rail']],
 ['Piso reforzado',120,480000,['box','cold','rail','flat','tip']],['Lona',30,260000,['rail','tip']],
 ['Bomba de descarga',90,950000,['tank']],['Accesorio personalizado',0,0]]
const typeIndex=()=>el('bodyType').selectedIndex
const opt=(id,arr)=>{el(id).innerHTML=arr.map(([n,w,p])=>'<option>'+n+(w||p?' (+'+kg(w)+(p?' · +'+money(p):'')+')':'')+'</option>').join('')}
let materials,finishes
const bodyWidth=t=>({NKR:2000,NPR:2400,NPS:2400,NQR:2400,FRR:2500,FVR:2600,FVZ:2600})[family(t)]
const bodyDimensions=t=>num(t.largo)+' × '+mm(bodyWidth(t))
function syncSize(){
 const t=list[viewTruck]
 const active=typeIndex()&&t
 el('length').value=active?t.largo:0
 el('width').value=active?bodyWidth(t):0
 el('sizeModel').textContent=active?'Medidas de '+t.modelo+' · Largo máximo carrozable y ancho definido para la serie. El alto y el peso son editables.':''
 el('sizeList').innerHTML=active?list.map(m=>'<div><b>'+m.modelo+'</b> · '+bodyDimensions(m)+'</div>').join(''):''
}
function bodyChoice(i){
 if(typeIndex()===i)return
 el('bodyType').selectedIndex=i
 el('bodyType').onchange()
 el('bodyChoices').querySelectorAll('button')[i]?.focus({preventScroll:true})
}

// La capacidad por volumen requiere medidas útiles confirmadas por el usuario.
const shipmentKeys=['unitMass','units','packL','packW','packH','layers']
const readN=id=>Number(el(id)?.value||0)
function calculateTrip(available,mass,qty,limit=null,bulk=false){
 const scale=bulk?100:1
 const byMass=Math.max(0,Math.floor((available*100*scale)/Math.round(mass*100)))
 const count=limit===null?byMass:Math.min(byMass,Math.round(limit*scale))
 return {max:count/scale,byMass:byMass/scale,trips:count?Math.ceil(Math.round(qty*scale)/count):null}
}
function fitPacks([x,y,z],[l,b,h,n]){
 const row=(a,c)=>Math.floor(x/a)*Math.floor(y/c)
 return Math.max(row(l,b),row(b,l))*Math.min(n,Math.floor(z/h))
}
function freightFields(old){
 const kind=el('product').selectedIndex,fluid=kind===6,bulk=kind===7
 el('massTitle').textContent=bulk?'Densidad (kg/m³)':fluid?'Peso por litro (kg)':'Peso por unidad (kg)'
 el('qtyTitle').textContent=bulk?'Volumen (m³)':fluid?'Litros por enviar':'Unidades por enviar'
 el('units').step=el('units').min=bulk?'0.01':'1'
 el('packDetails').hidden=kind>=6||!typeIndex()
 const check=kind<6&&typeIndex()&&el('packDetails').open
 for(const k of shipmentKeys.slice(2))el(k).disabled=!check
 el('inside').innerHTML=!typeIndex()||(!check&&kind<6)?'':list.map((t,i)=>{
 const fields=check?[['Largo útil (mm)',t.largo],['Ancho útil (mm)',bodyWidth(t)],['Alto útil (mm)',6000]]:[[fluid?'Capacidad útil (L)':'Capacidad útil (m³)',100000]]
 return '<fieldset><legend>'+t.modelo+'</legend><div class="shipGrid">'+fields.map(([name,max],j)=>'<label>'+name+'<input id="inside'+i+'x'+j+'" type="number" min="'+(bulk?'0.01':'1')+'" max="'+max+'" step="'+(bulk?'0.01':'1')+'" '+(check?'required':'placeholder="Opcional"')+'></label>').join('')+'</div></fieldset>'
 }).join('')
 if(old)old.forEach((row,i)=>row.forEach((v,j)=>{const x=el('inside'+i+'x'+j);if(x)x.value=v||''}))
}
function shipmentData(){
 const k=el('product').selectedIndex,check=k<6&&!!typeIndex()&&!!el('packDetails').open
 return [k,...shipmentKeys.map(readN),check,list.map((_,i)=>Array.from({length:!typeIndex()?0:check?3:k>=6?1:0},(_,j)=>readN('inside'+i+'x'+j)))]
}
function resetShipment(data){
 const d=Array.isArray(data)?data:[0,500,4,0,0,0,1,false,[]]
 el('product').selectedIndex=d[0]
 shipmentKeys.forEach((k,i)=>el(k).value=d[i+1]||'')
 el('packDetails').open=d[7]
 freightFields(d[8])
 shipmentResults()
}
function shipmentChanged(e){
 if(e.target.id==='product'){
 const k=el('product').selectedIndex
 el('unitMass').value=[500,25,10,400,12,1,1,''][k]
 el('units').value=[4,100,100,4,100,1,5000,1][k]
 el('packDetails').open=false
 shipmentKeys.slice(2).forEach(k=>el(k).value=k==='layers'?1:'')
 freightFields()
 }
 shipmentResults()
}
el('packDetails').ontoggle=()=>{
 if(!el('packDetails').hidden){
 const d=shipmentData()
 freightFields(d[8]);shipmentResults()
 }
}
function shipmentResults(){
 if(!latestReport)return
 const [kind,mass,q,l,b,h,n,check,inside]=shipmentData(),bulk=kind===7
 const unit=bulk?' m³':kind===6?' L':' unid.'
 const total=Math.ceil(Math.round(mass*100)*Math.round(q*100)/10000)
 const ok=mass>0&&q>0&&el('shipment').checkValidity()
 const apply=el('applyLoad')
 apply.disabled=!ok||total>100000
 apply.textContent=!ok?'Completa la carga':total>100000?'Pedido superior a 100.000 kg':'Usar '+kg(total)+' como mercadería'
 el('freightIntro').textContent=bodies[typeIndex()][0]+' · Equipo y ocupantes '+kg(latestReport.w)+' · Los valores iniciales son ejemplos. El cálculo no confirma la compatibilidad del producto con la carrocería.'+(!typeIndex()?' Solo chasis. Configura primero la carrocería para descontar su peso.':'')
 el('freightResults').innerHTML=!ok?'<p class="warn">Revisa peso, cantidad y medidas. El largo y el ancho interiores deben caber en la carrocería.</p>':
 '<h3>Pedido · '+kg(total)+'</h3><div class="tripCards">'+list.map((t,i)=>{
 const room=t.carga-latestReport.w,box=inside[i]
 const limit=check?fitPacks(box,[l,b,h,n]):box[0]||null
 const r=calculateTrip(room,mass,q,limit,bulk)
 const label=r.trips===null?'Sin capacidad para esta carga':r.trips===1?'1 viaje estimado':num(r.trips)+' viajes estimados'
 return '<article><b>'+t.modelo+'</b><strong>'+num(r.max)+unit+' por viaje</strong><span class="'+(r.trips===1?'ok':r.trips?'caution':'warn')+'">'+label+'</span><p>'+kg(Math.max(0,room))+' disponibles<br>Por peso · '+num(r.byMass)+unit+'<br>'+(limit===null?'Espacio sin comprobar':'Por espacio · '+num(limit)+unit)+'</p></article>'
 }).join('')+'</div><p>Los pesos se redondean hacia arriba al kilo. Al aplicar se usa el peso del pedido completo, incluso si requiere varios viajes.</p>'
}
function applyShipment(){
 if(el('applyLoad').disabled)return
 el('goal').value=Math.ceil(Math.round(readN('unitMass')*100)*Math.round(readN('units')*100)/10000)
 render();jumpTo(list.length>1?'decision':'build')
}

function equipment(update=true){
 el('tone').selectedIndex=0
 el('toneWrap').hidden=!typeIndex()
 el('bodyChoices').innerHTML=bodies.map(([n,,,,,,kind],j)=>{
 const outline={none:'M20 25h32',tank:'M28 9h16a8 8 0 0 1 0 16H28a8 8 0 0 1 0-16Z',tip:'M20 8h34l-5 17H24Z',flat:'M20 22h34v3H20Z',rail:'M20 15h34v10H20ZM31 15v10m11-10v10',crane:'M22 25V8l17-4 11 10m-29 9h32',custom:'M30 15h14M37 8v14',cold:'M20 6h33v19H20ZM36 9v13m-6-10 12 7m0-7-12 7'}[kind]||'M20 6h33v19H20Z'
 return '<button type="button" aria-pressed="'+(j===typeIndex())+'" onclick="bodyChoice('+j+')"><svg aria-hidden="true" viewBox="0 0 58 35" stroke="currentColor" stroke-width="2" fill="none"><path d="M3 26V18l5-8h9v16h37M5 18h9v-5M'+ '3 26h14 '+outline+'"/><circle cx="11" cy="29" r="3"/><circle cx="44" cy="29" r="3"/></svg>'+n+'</button>'
 }).join('')
 const i=typeIndex(),[name,l,b,h,w,c,shape]=bodies[i]
 ;['weight','length','cost','width','height'].forEach((key,j)=>{
 const x=el(key);x.readOnly=!i||['length','width','cost'].includes(key);x.min=i&&key!=='cost'?1:0;x.value=(i===4||i>=13)&&key!=='cost'?'':[w,l,c,b,h][j]})
 materials=[['Incluido en base',0,0]]
 finishes=[['Estándar',0,0]]
 if(i){
 materials.push(...(shape==='cold'?[['Panel aislante extra',80,0]]:shape==='tank'?[['Acero inoxidable',180,0]]:[['Acero reforzado',150,0],['Revestimiento de aluminio',45,0]]))
 finishes.push(['Pintura personalizada',5,0],['Rotulación',3,0])
 }
 opt('material',materials);opt('finish',finishes)
 el('material').disabled=el('finish').disabled=!i
 el('addons').hidden=!i
 el('extraList').innerHTML=extras.map(([n,k,p,types],j)=>types&&!types.includes(shape)?'':'<div><label><input type="checkbox" id="x'+j+'"> '+n+'</label><label>kg<input type="number" id="k'+j+'" min="0" max="50000" required disabled value="'+k+'"></label><label>Neto ($)<input type="number" id="p'+j+'" min="0" max="1000000000" required disabled value="'+p+'"></label></div>').join('')
 if(update)render()
}
function addItems(){
 const parts=[materials[el('material').selectedIndex],finishes[el('finish').selectedIndex]]
 extras.forEach(([n],j)=>{
 const x=el('x'+j);if(!x)return
 el('k'+j).disabled=el('p'+j).disabled=!x.checked
 if(x.checked)parts.push([n,+el('k'+j).value,+el('p'+j).value])
 })
 return parts
}
function guide(t,len){
 if(!len)return 'Solo chasis'
 if(!t.largo)return 'Máximo por confirmar'
 if(len>t.largo)return 'Excede el máximo'
 const r=ranges[t.modelo.toUpperCase()]?.[typeIndex()]
 return !r?'Sin referencia · consultar':(len<r[0]||len>r[1]?'Fuera del rango sugerido':'En rango sugerido')+' · '+num(r[0])+'–'+mm(r[1])
}
let viewTruck=0, overhead=false
function changeView(index,topView){
 viewTruck=index;overhead=topView;syncSize()
 const model=list[index]
 el('sideView').setAttribute('aria-pressed',String(!overhead))
 el('roofView').setAttribute('aria-pressed',String(overhead))
 el('truckView').value=String(index)
 if(el('drawing').innerHTML) drawTruck(model)
}
function drawTruck(t){
 const parts=addItems(),len=typeIndex()?t.largo:0,h=+el('height').value,b=bodyWidth(t)
 const weight=+el('weight').value+parts.reduce((s,x)=>s+x[1],0),cost=+el('cost').value+parts.reduce((s,x)=>s+x[2],0)
 const margin=t.carga-weight-Number(el('people').value)-Number(el('goal').value)
 el('drawing').innerHTML='<div class="blueprint">'+sketch(t,len,h,parts)+'<div><b>'+t.modelo+' · '+bodies[typeIndex()][0]+'</b>'+
 (len?'<br>'+num(len)+' × '+num(b)+' × '+mm(h)+' (largo × ancho × alto)<br>Superficie exterior · '+square(area(t))+(['box','cold'].includes(bodies[typeIndex()][6])?'<br>Volumen exterior · '+decimalCL(area(t)*h/1000)+' m³ (sin descontar paredes)':'')+'<br>Equipo · '+kg(weight)+' · Carrocería por cotizar':'')+
 '<br><strong class="'+(margin<0?'warn':'ok')+'">'+(margin<0?'Faltan ':'Margen ')+kg(Math.abs(margin))+'</strong>'+
 (len?'<br>'+(!t.largo?'Largo máximo sin confirmar':len>t.largo?'<strong class="warn">Excede el largo en '+mm(len-t.largo)+'</strong>':'Largo máximo · '+mm(t.largo)):'')+
 '<p>'+(len?parts.map(([n,k,p])=>n+' · '+kg(k)+(p?' · '+money(p):'')).join('<br>'):'')+'</p></div></div><p>Esquema referencial sin escala. El largo y el ancho cambian por versión. El alto y el peso son estimaciones comunes. Se evalúan peso y largo disponible. Confirma ancho, altura, salientes, anclajes y cargas por eje con el carrocero.</p>'
}
function sketch(t,len,h,parts){
 const i=typeIndex(),shape=bodies[i][6],has=j=>parts.some(x=>x[0]===extras[j][0])
 const ink='#172f46',steel='#748fa4',sun='#f5ac30',white='#f8fbff',paint=palette[el('tone').selectedIndex]||['#b4cfdf',sun,'#14968d'][el('finish').selectedIndex]||steel
 const dc=t.modelo.endsWith(' DC'),x=dc?174:126,ax=78+parseInt(t.ejes,10)*.047
 const L=Math.min(560-x,Math.max(90,(len||t.largo||4900)*.047)),end=x+L,tail=Math.max(end,ax+(t.traccion==="6x4"?92:36))
 const rect=(a,b,w,d,c,r=2)=>'<rect x="'+a+'" y="'+b+'" width="'+w+'" height="'+d+'" rx="'+r+'" fill="'+c+'"/>'
 const circle=(a,b,r,c)=>'<circle cx="'+a+'" cy="'+b+'" r="'+r+'" fill="'+c+'"/>'
 const path=(d,c,w=3)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>'
 const label=(a,b,s)=>'<text x="'+a+'" y="'+b+'" text-anchor="middle" font-size="19" font-weight="700" fill="'+ink+'">'+s+'</text>'
 const wheel=a=>circle(a,185,25,ink)+circle(a,185,17,steel)+circle(a,185,13,white)+circle(a,185,5,ink)+Array.from({length:6},(_,j)=>circle(a+9*Math.cos(j*Math.PI/3),185+9*Math.sin(j*Math.PI/3),1.7,ink)).join('')
 let art=''
 if(overhead){
 const W=Math.max(40,Math.min(142,bodyWidth(t)*.047)),y=128-W/2
 for(const a of [78,ax,...(t.traccion==='6x4'?[ax+61]:[])])for(const z of [80,158])art+=rect(a-20,z,40,18,ink,6)
 for(const z of [103,145])art+=rect(46,z,tail-46,8,steel)
 art+=rect(24,75,x-32,106,ink,12)+rect(27,78,x-38,100,white,9)+rect(35,83,22,90,ink,8)
 if(len){
 art+=rect(x,y,L,W,paint,shape==='tank'?W/2:4)
 if(shape==='tank')art+=circle(x+L*.5,128,14,ink)+circle(x+L*.5,128,10,white)
 else if(shape==='crane')art+=rect(x+10,y,24,W,ink)+rect(x+18,118,L*.6,18,sun)
 else if(shape==='cold')art+=rect(x+5,99,29,58,ink)
 if(has(3))art+=rect(x+18,y+W-6,44,6,ink)
 if(has(4))art+=rect(end,y,9,W,sun)
 if(has(6))art+=rect(x,y,L,W,ink)
 art+=label(x+L/2,233,'Ancho '+mm(bodyWidth(t)))
 }
 }else{
 art=path('M14 211H592','#c3d4df',2)+rect(34,155,tail-34,15,ink)+rect(123,171,72,26,steel,6)
 art+='<path d="M23 170V121L42 72H'+(x-9)+'V170Z" fill="'+white+'" stroke="'+ink+'" stroke-width="3"/>'+rect(46,81,59,39,ink,5)+rect(23,152,18,9,sun)+rect(87,128,13,4,steel)+rect(14,166,39,12,steel)
 if(dc)art+=rect(110,81,47,39,ink)
 if(len){
 const H=Math.max(10,Math.min(116,h*.045)),y=155-H
 art+=rect(x,y,L,H,paint,shape==='tank'?H/2:3)
 if(shape==='tank'){
 for(const f of [.26,.72])art+=rect(x+L*f,y,7,H,steel)
 art+=rect(x+L*.45,y-6,26,7,ink)
 }else if(shape==='crane'){
 art+=rect(x,y,L,H,'#edf4f8')+path('M'+(x+17)+' 151V64l68 -18 50 56',ink,16)+rect(x,143,L,12,paint)+circle(x+17,64,9,sun)
 }else if(shape==='tip'||shape==='rail'){
 for(let j=1;j<5;j++)art+=rect(x+L*j/5,y,5,H,steel)
 if(has(6))art+=rect(x-3,y-4,L+6,9,ink)
 }else if(shape==='cold')art+=rect(x-7,y+4,29,33,ink)+rect(x-4,y+11,23,6,white)
 if(['box','cold','flat','rail','tip'].includes(shape)){
 art+=rect(x,y,L,3,ink)+rect(x,152,L,3,ink)
 if(i===14)for(let j=1;j<12;j++)art+=rect(x+j*L/12,y+3,2,Math.max(1,H-6),steel)
 if(i===7)art+=rect(x+L*.52,y+9,L*.37,Math.max(2,H*.33),ink)
 if(el('material').selectedIndex===1&&shape==='box')for(let j=1;j<5;j++)art+=rect(x+j*L/5,y,3,H,steel)
 if(el('finish').selectedIndex===2)art+=rect(x+5,y+H*.6,L-10,6,white)
 }
 if(has(3))art+=rect(x+29,y+5,44,Math.max(5,H-7),white)+rect(x+60,y+H*.6,6,5,ink)
 if(has(4))art+=rect(end,111,8,66,sun)
 if(has(5))art+=rect(x,149,L,6,steel)
 if(has(2))art+=rect(x,168,46,28,ink)+rect(x+16,173,12,4,white)
 if(has(7))art+=circle(end-17,171,14,sun)+circle(end-17,171,6,ink)
 if(has(0))art+=circle(end,y+6,7,ink)
 art+=label(x+L/2,234,'Alto '+mm(h))
 }
 art+=wheel(78)+wheel(ax)+(t.traccion==='6x4'?wheel(ax+61):'')
 }
 if(has(1))art+=circle(75,68,7,sun)
 return '<svg viewBox="0 0 612 248" role="img" aria-label="Vista '+(overhead?'superior':'lateral')+' de '+t.modelo+' · '+bodies[i][0]+'">'+art+(len?label(x+L/2,24,'Largo '+mm(len)):'')+'</svg>'
}

const groups={
 'Pesos y dimensiones':{pbv:'Peso bruto vehicular (kg)',tara:'Tara (kg)',carga:'Carga publicada (kg)',ejes:'Entre ejes (mm)',largo:'Máx. carrozable (mm)',largoTotal:'Largo total (mm)',alto:'Altura (mm)'},
 'Motor y transmisión':{motor:'Motor',potencia:'Potencia',torque:'Torque (Nm)',cc:'Cilindrada (cc)',caja:'Transmisión',traccion:'Tracción',norma:'Norma',combustible:'Estanque (L)',urea:'Urea (L)',pto:'Toma de fuerza'},
 'Chasis y seguridad':{neumaticos:'Neumáticos',frenos:'Freno de servicio',seguridad:'Sistemas',airbags:'Airbags'},
 'Cabina y respaldo':{clima:'Aire acondicionado',garantia:'Garantía'}
}
function technical(list){
 const rows={}
 for(const [name,keys] of Object.entries(groups))rows[name]=Object.entries(keys).map(([key,label])=>[label,t=>t[key]==null?'—':num(t[key])])
 for(const key of new Set(list.flatMap(t=>Object.keys(t.detalle)))){
 const group=/eje|voladizo|bastidor|trocha|RTW/i.test(key)?'Pesos y dimensiones':/Cilindros|rpm|Postratamiento|Combustible|Caja|Alternador/.test(key)?'Motor y transmisión':/freno|alarma|estacionamiento|limitador|tracción|pendiente|suspensión|certificación|rodado/i.test(key)?'Chasis y seguridad':'Cabina y respaldo'
 rows[group].push([key,t=>t.detalle[key]==null?'—':num(t.detalle[key])])
 }
 rows['Verificación']=[['Observaciones',t=>t.nota||'—'],['Fuente',()=> 'Chevrolet Chile']]
 return rows
}
function analyze(models,w,len,cost,goal,priority,auto=false){
 const requested=t=>auto&&len?t.largo:len
 const price=t=>t.precio+cost, capacity=t=>t.carga-w
 const unit=t=>capacity(t)>0?price(t)/capacity(t):null
 const combined=t=>price(t)+costTotal(t)
 const state=t=>capacity(t)<goal||(len&&t.largo!=null&&t.largo<requested(t))?'Insuficiente':len&&t.largo==null?'Largo por validar':'Cumple peso y largo'
 const eligible=models.filter(t=>state(t)==='Cumple peso y largo')
 const best=(metric,max=false)=>{
  const valid=eligible.filter(t=>Number.isFinite(metric(t)))
  const target=(max?Math.max:Math.min)(...valid.map(metric))
  return valid.filter(t=>metric(t)===target)
 }
 const criteria={
  buy:['Menor inversión neta',price,false,money],
  total:['Menor suma de compra y mantenciones',combined,false,money],
  capacity:['Mayor carga disponible',capacity,true,kg],
  unit:['Menor inversión por kg disponible',unit,false,n=>money(Math.round(n))+'/kg'],
  service:['Menor mantención neta',costTotal,false,money]
 }
 const [label,metric,max,fmt]=criteria[priority]||criteria.buy
 const winners=best(metric,max)
 const chosen=winners.map(t=>t.modelo).join(' y ')
 const margin=t=>kg(capacity(t)-goal)+' de margen de carga'+(len?(auto?' · Largo máximo '+mm(t.largo):' y '+num(t.largo-requested(t))+' mm de margen de largo'):'')
 const verdict=winners.length?'<b>'+label+' · '+chosen+'</b> — '+fmt(metric(winners[0]))+'. '+(winners.length===1?margin(winners[0])+'.':'Hay empate en este criterio.'):
 !eligible.length?'Ninguna versión seleccionada cumple todos los requisitos verificables. Revisa los márgenes y las medidas pendientes.':'No queda capacidad positiva para calcular la inversión por kg.'
 const low=fn=>Math.min(...models.map(fn))
 const diff=(value,base,format=money)=>value===base?'Mínimo':'+'+format(value-base)+' (+'+((value-base)*100/base).toLocaleString('es-CL',{maximumFractionDigits:2})+'%)'
 const highlight=(fn,format,more=false)=>t=>{
  const v=fn(t)
  if(!Number.isFinite(v))return '—'
  const good=best(fn,more)
  return good.includes(t)&&eligible.length>1&&good.length<eligible.length?'<strong class="ok">'+format(v)+' ✓</strong>':format(v)
 }
 const change=(fn,format)=>t=>diff(fn(t),low(fn),format)
 const status=t=>'<b class="'+(eligible.includes(t)?'ok':'warn')+'">'+state(t)+'</b>'
 const fields=[
 ['Peso y largo',status],
 ['Chasis y accesorios netos',highlight(price,money)],
 ['Compra frente al mínimo',change(price,money)],
 ['Carga disponible',highlight(capacity,v=>v<0?'Exceso de '+kg(-v):kg(v),true)],
 ['Capacidad frente al mínimo',change(t=>t.carga,kg)],
 ['Compra neta por kg disponible',highlight(unit,v=>money(Math.round(v))+'/kg')],
 ['Máximo carrozable',highlight(t=>t.largo,mm,true)],
 ['Mantenciones netas a 100.000 km',highlight(costTotal,money)],
 ['Mantenciones frente al mínimo',change(costTotal,money)],
 ['Compra + mantenciones netas',highlight(combined,money)],
 ['Suma frente al mínimo',change(combined,money)]]
 return {verdict,fields,winners,eligible,state,unit}
}
function checkPrint(){
 const badT=el('ownership').open&&!el('tform').checkValidity()
 el('printIssue').textContent=badT?'Corrige los datos del TCO o cierra su sección para imprimir sin ese cálculo.':''
 el('print').disabled=!el('params').checkValidity()||badT
}
el('tform').oninput=onTcoInput
el('ownership').ontoggle=()=>{
 checkPrint()
 if(el('ownership').open&&latestReport)refreshT(latestReport.cost,latestReport.report)
}
function render(){
 el('cost').value=0
 syncSize()
 const parts=addItems()
 const out=el('result'),valid=el('params').checkValidity()
 checkPrint()
 const alertBox=el('equipError')
 el('viewBar').hidden=!valid
 alertBox.hidden=valid
 alertBox.textContent=valid?'':((typeIndex()===4||typeIndex()>=13)?'Sin datos de referencia. Completa alto y peso en Medidas y peso. ':'')+'Revisa los campos marcados. Usa valores enteros dentro de los límites indicados.'
 el('error').textContent=valid?'':'Completa los valores con números enteros válidos. Para equipos indica peso y largo mayores que cero.'
 el('decision').hidden=list.length<2||!valid
 if(!valid){latestReport=null;el('sensitivity').innerHTML='';el('tout').textContent='Completa el equipamiento para calcular el TCO.';el('drawing').innerHTML='';el('liveLoad').innerHTML='';el('reviewItems').innerHTML='';out.innerHTML='';el('verdict').innerHTML='';return}
 const [base,len,net,goal,h,b,people]=['weight','length','cost','goal','height','width','people'].map(k=>Number(el(k).value))
 const bodyWeight=base+parts.reduce((s,x)=>s+x[1],0),w=bodyWeight+people,cost=net+parts.reduce((s,x)=>s+x[2],0)
 showLoad(base,net,parts,bodyWeight,cost,people,goal,len,b,h)
 drawTruck(list[viewTruck])
 
 const report=analyze(list,w,len,cost,goal,el('priority').value,true)
 const roomy=report.eligible.slice().sort((a,b)=>b.carga-a.carga)[0]
 const cheap=report.eligible.slice().sort((a,b)=>a.precio-b.precio)[0]
 el('breathing').innerHTML=roomy&&cheap&&roomy.carga>cheap.carga?'<div><b>Menor precio · '+cheap.modelo+'</b><br>'+money(cheap.precio+cost)+' netos</div><div><b>Mayor holgura · '+roomy.modelo+'</b><br>'+kg(roomy.carga-cheap.carga)+' adicionales por '+money(roomy.precio-cheap.precio)+' netos más</div>':''
 const preview=list.length<2?'':'<div class="quick">'+list.map(t=>'<div class="'+(report.winners.includes(t)?'recommended':'')+'">'+photo(t,'mini')+'<b>'+t.modelo+'</b><br>'+money(gross(t.precio+cost))+' con IVA<br>'+ (t.carga<w?'Exceso de peso':kg(t.carga-w)+' disponibles')+'<br><strong class="'+(t.carga<w+goal||len&&!t.largo?'warn':t.carga-w-goal<t.carga*.1?'caution':'ok')+'">'+(t.carga<w+goal?'Faltan '+kg(w+goal-t.carga):(t.carga-w-goal<t.carga*.1?'Margen bajo · ':'Margen · ')+kg(t.carga-w-goal))+'</strong><br>'+guide(t,len?t.largo:0)+'</div>').join('')+'</div>'
 const delta=(v,fmt)=>'<b class="'+(v<0?'warn':'ok')+'">'+(v===0?'Justo':(v<0?'Faltan ':'Sobran ')+fmt(Math.abs(v)))+'</b>'
 if(list.length>1)el('compareCards').innerHTML=preview;else el('compareCards').innerHTML=''
 latestReport={cost,report,w,goal,len}
 compareView()
 if(el('ownership').open)refreshT(cost,report)
 el('verdict').innerHTML=report.verdict+'<p>La carrocería se cotiza por separado y queda fuera de los totales. La recomendación considera peso y largo máximo. Confirma con el carrocero la compatibilidad del montaje y las cargas por eje.</p>'
 const rows={...(list.length>1?{'Resumen de la comparación':report.fields}:{}),'Simulación':[
 ['Referencia de carrocería',t=>guide(t,len?t.largo:0)],
 ['Peso del equipo',()=>kg(bodyWeight)],['Ocupantes y otros',()=>kg(people)],
 ['Carga tras equipar',t=>t.carga<w?'Equipo excede la carga':kg(t.carga-w)],
 ['Margen de peso',t=>delta(t.carga-w-goal,kg)],
 ['Carrocería · largo × ancho',t=>len?bodyDimensions(t):'Sin equipo'],
 ['Chasis neto',t=>money(t.precio)],['Accesorios netos',()=>money(cost)],['Total neto',t=>money(t.precio+cost)],['IVA (19%)',t=>money(gross(t.precio+cost)-(t.precio+cost))],['Total con IVA',t=>'<b>'+money(gross(t.precio+cost))+'</b>']]}
 rows['Mantenciones · nov. 2026 · fuera del precio de compra']=[
 ...intervals.map((km,i)=>[num(km)+' km neto',t=>money(costs(t)[i])]),
 ['Total neto a 100.000 km',t=>money(costTotal(t))],
 ['Total con IVA a 100.000 km',t=>money(gross(costTotal(t)))]]
 Object.assign(rows,technical(list))
 out.innerHTML='<table><thead><tr><th>Chevrolet</th>'+list.map(t=>'<th>'+t.modelo+'</th>').join('')+'</tr></thead>'+Object.entries(rows).map(([name,fields],index)=>{
 const id='tech'+index
 const body=fields.map(([label,get])=>{const vals=list.map(get)
 if(!name.startsWith('Mantenciones ·')&&name!=='Verificación'&&name!=='Resumen de la comparación'&&((el('diff').checked&&list.length>1&&new Set(vals).size===1)||vals.every(v=>v==='—')))return ''
 return '<tr><th scope="row">'+label+'</th>'+vals.map(v=>'<td>'+v+'</td>').join('')+'</tr>'
 }).join('')
 return body?'<tbody data-kind="'+(name.startsWith('Mantenciones ·')?'service':'spec')+'" id="'+id+'" class="'+(folded.has(id)?'folded':'')+'"><tr class="group"><th colspan="'+(list.length+1)+'"><button aria-expanded="'+(!folded.has(id))+'" onclick="foldTable(&quot;'+id+'&quot;,this)">'+name+'</button></th></tr>'+body+'</tbody>':''
 }).join('')+'</table>'
}
for(const k of filterIDs)el(k).oninput=()=>{if(k==='budget')originalBudget=null;draw()}
el('bodyType').innerHTML=bodies.map(x=>'<option>'+x[0]+'</option>').join('')
el('bodyType').onchange=()=>{equipment();resetShipment();showStep(0)}
el('params').oninput=e=>{if(e.target.id!=='bodyType')render()}
el('diff').onchange=render
el('priority').onchange=()=>{render();el('result').scrollTop=0}
function shortlist(q){
 const ok=[],review=[],over=[]
 let fit=0,heavy=0,long=0
 for(const [id,t] of trucks.entries()){
 const requested=q.auto&&q.job?t.largo:q.len
 if((q.cab&&cabin(t)!==q.cab)||(q.ax&&q.ax!==t.traccion)||!t.caja.startsWith(q.gear))continue
 fit++
 const cap=t.carga-q.mass-q.people,margin=cap-q.cargo,price=t.precio+q.cost
 if(margin<0){heavy++;continue}
 if(requested&&t.largo!=null&&requested>t.largo){long++;continue}
 if(q.budget&&price>q.budget){over.push(price);continue}
 const range=ranges[t.modelo.toUpperCase()]?.[q.job]
 const score={buy:price,total:price+costTotal(t),capacity:-cap,unit:price/cap,service:costTotal(t)}[q.rank]
 const item={id,t,price,cap,margin,score}
 if(q.job&&(!t.largo||!range||requested<range[0]||requested>range[1])){
 item.reason=!t.largo?'largo máximo sin confirmar':!range?'sin referencia para este equipo':'rango sugerido '+num(range[0])+'–'+mm(range[1])
 review.push(item)
 }else ok.push(item)
 }
 const order=(a,b)=>a.score-b.score||a.price-b.price
 return {ok:ok.sort(order),review:review.sort(order),over,fit,heavy,long}
}
let picks=[]
let assistantReady=false
function presetA(){
 assistantReady=true
 const i=el('job').selectedIndex,b=bodies[i]
 for(const [key,j] of [['massA',4],['lenA',1],['costA',5]]){
 const input=el(key);input.readOnly=!i;input.min=i&&j!==5?1:0;input.value=(i===4||i>=13)&&j===4?'':b[j]
 }
 recommend()
}
function recommend(){
 const out=el('answers'),v=id=>el(id).value
 picks=[]
 if(!el('needs').checkValidity()){out.textContent='Revisa los campos marcados. Completa el peso en kilos enteros.';return}
 const q={auto:true,job:el('job').selectedIndex,cargo:+v('cargoA'),people:+v('passA'),mass:+v('massA'),len:+v('lenA'),cost:+v('costA'),budget:+v('limitA'),ax:v('axA'),gear:v('gearA'),cab:v('cabA'),rank:v('rankA')}
 const {ok,review,over,fit,heavy,long}=shortlist(q)
 const route=v('routeA')
 el('routeHint').textContent=({city:'En ciudad, revisa el largo total y el espacio de maniobra.',road:'En carretera, compara el gasto de combustible según tu kilometraje.',mixed:'Para faena, confirma tracción, despeje y acceso antes de elegir.'})[route]||''
 const picksMap=new Map()
 const mark=(x,label)=>{if(x)picksMap.set(x,[...(picksMap.get(x)||[]),label])}
 mark(ok[0],'Tu prioridad')
 mark([...ok].sort((a,b)=>a.price-b.price)[0],'Menor precio')
 mark([...ok].sort((a,b)=>b.margin-a.margin)[0],'Mayor margen')
 const balance=x=>Math.abs(x.margin/x.cap-.2)
 if(picksMap.size<3)mark([...ok].filter(x=>!picksMap.has(x)).sort((a,b)=>balance(a)-balance(b))[0],'Equilibrada')
 for(const x of ok)if(picksMap.size<3&&!picksMap.has(x))mark(x,'Alternativa')
 picks=[...picksMap.keys()].map(x=>x.id)
 const cards=[...picksMap.keys()].map(({t,price,margin,cap},i)=>'<article>'+photo(t)+'<small>'+[...picksMap.values()][i].join(' · ')+'</small><h3>'+t.modelo+'</h3><p>'+t.traccion+' · '+t.caja+' · Cabina '+cabin(t)+'</p><b>'+money(price)+' neto</b><p>'+kg(cap)+' disponibles · '+kg(margin)+' de margen'+(q.job?'<br>Largo × ancho · '+bodyDimensions(t):'')+'</p><p>Mantenciones a 100.000 km · '+money(costTotal(t))+' netos<br>Compra + mantenciones · '+money(price+costTotal(t))+' netos<br>Compra por kg disponible · '+money(Math.round(price/cap))+'</p><a href="'+slug(t)+'">Ver ficha →</a></article>').join('')
 out.innerHTML='<h3>'+(ok.length?ok.length+' de 17 versiones cumplen los criterios':'Sin coincidencias confirmadas')+'</h3><p>'+(fit?'Descartes sucesivos por peso ('+heavy+'), largo ('+long+') y presupuesto ('+over.length+').':'Prueba otra combinación de tracción, transmisión o cabina.')+(over.length&&!ok.length?' La opción más barata que supera tu presupuesto requiere '+money(Math.min(...over)-q.budget)+' adicionales, antes de validar la carrocería.':'')+'</p>'+
 (cards?'<p>Primera opción según tu prioridad. La opción equilibrada busca cerca de 20 % de reserva entre las restantes. Es un criterio orientativo.</p><div class="grid">'+cards+'</div><p><button class="gold" onclick="usePicks()">'+(picks.length>1?'Comparar las '+picks.length+' opciones':'Configurar esta opción')+'</button></p><p>Se cargará esta simulación en el configurador, reemplazando los accesorios anteriores. Revisa el alto y el peso con el carrocero.</p>':'')+
 (review.length?'<details><summary>Requieren revisión del carrocero ('+review.length+')</summary>'+review.map(({t,reason})=>'<p><a href="'+slug(t)+'">'+t.modelo+'</a> · '+reason+'</p>').join('')+'</details>':'')
}
function usePicks(){
 if(!picks.length)return
 el('bodyType').selectedIndex=el('job').selectedIndex
 equipment(false)
 for(const [k,v] of Object.entries({goal:'cargoA',people:'passA',weight:'massA',length:'lenA',cost:'costA'}))el(k).value=el(v).value
 el('priority').value=el('rankA').value
 el('distanceT').value=el('usageA').value||3000
 openSheet(picks)
}
el('assistant').firstElementChild.ontoggle=e=>{el('assistant').hidden=!e.target.open}
el('job').innerHTML=bodies.map(b=>'<option>'+b[0]+'</option>').join('')
el('rankA').innerHTML=el('priority').innerHTML
el('job').selectedIndex=1
el('job').onchange=presetA
el('needs').oninput=e=>{if(e.target.id!=='job')recommend()}
// Las herramientas completas se preparan al abrir la primera simulación.
equipment(false)
recentPanel()
draw()
route()
