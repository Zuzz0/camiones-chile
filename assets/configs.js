// Formato 1. Los enlaces contienen solo identificadores conocidos y valores numéricos.
const savedKey='camionesCL.simulaciones.1'
const configFields=['goal','people','length','width','height','weight','cost','distanceT','dieselT','ureaT','yearsT']
const configBounds=[100000,5000,30000,5000,6000,100000,1e9,50000,10000,10000,5]
let pendingConfig=null
function captureConfig(){
 const b=typeIndex(),x=[]
 if(b)extras.forEach((_,j)=>{if(el('x'+j)?.checked)x.push([j,+el('k'+j).value,+el('p'+j).value])})
 return {v:1,tone:el('tone').selectedIndex,m:list.map(t=>slug(t).split('/')[1]),b,x,f:configFields.map(k=>k==='length'&&b?list[0].largo:k==='width'&&b?bodyWidth(list[0]):+el(k).value),
 a:list.map(t=>assumptions.map(([k])=>Number(valuesT.get(t)[k]))),
 s:['material','finish','priority','reference','metric','focusT','metricT'].map(k=>el(k).selectedIndex),
 ...(el('shipment').checkValidity()&&+el('unitMass').value&&+el('units').value?{shipment:shipmentData()}:{}),
 d:el('diff').checked,o:el('ownership').open}
}
function validateConfig(c){
 const assert=ok=>{if(!ok)throw Error('Configuración incompleta o incompatible')}
 const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max
 const array=(a,n)=>Array.isArray(a)&&a.length===n
 assert(c&&c.v===1&&Array.isArray(c.m)&&int(c.m.length,4,1)&&new Set(c.m).size===c.m.length)
 const ids=c.m.map(k=>trucks.findIndex(t=>typeof k==='string'&&slug(t)==='#chevrolet/'+k))
 assert(!ids.includes(-1)&&int(c.b,bodies.length-1)&&typeof c.o==='boolean'&&typeof c.d==='boolean')
 assert(c.tone===undefined||int(c.tone,6))
 const shape=bodies[c.b][6]
 assert(array(c.f,11)&&c.f.every((n,i)=>int(n,configBounds[i],i===7||(c.b&&i>=2&&i<=5)?1:0)))
 assert([1,3,5].includes(c.f[10])&&(c.b||c.f.slice(2,7).every(n=>n===0)))
 const limits=[!c.b?0:['cold','tank'].includes(shape)?1:2,c.b?2:0,4,ids.length-1,9,ids.length-1,4]
 assert(array(c.s,7)&&c.s.every((n,i)=>int(n,limits[i])))
 assert(Array.isArray(c.x)&&c.x.length<=(c.b?extras.length:0))
 const seen=new Set()
 for(const item of c.x){
 assert(array(item,3))
 const [j,k,p]=item
 assert(int(j,extras.length-1)&&!seen.has(j)&&int(k,50000)&&int(p,1e9))
 assert(!extras[j][3]||extras[j][3].includes(shape));seen.add(j)
 }
 assert(array(c.a,ids.length))
 for(const row of c.a){
 assert(array(row,assumptions.length))
 row.forEach((value,j)=>{
 const [key,,,min,max]=assumptions[j]
 assert(Number.isFinite(value)&&value>=min&&value<=max&&(['eff','ad','extra','r1','r3','r5'].includes(key)||Number.isInteger(value)))
 })
 }
 if(c.shipment!==undefined){
 const s=c.shipment
 assert(array(s,9)&&int(s[0],7)&&typeof s[7]==='boolean'&&array(s[8],ids.length))
 const decimal=v=>Number.isFinite(v)&&v>=0&&v<=100000&&Math.abs(Math.round(v*100)-v*100)<1e-6
 assert(decimal(s[1])&&s[1]>=.01&&decimal(s[2])&&s[2]>=.01&&(s[0]===7||Number.isInteger(s[2])))
 assert(!s[7]||(c.b&&s[0]<6))
 s.slice(3,7).forEach((v,i)=>assert(int(v,i===3?100:30000,s[7]?1:0)))
 s[8].forEach((row,i)=>{
 assert(array(row,!c.b?0:s[7]?3:s[0]>=6?1:0))
 const t=trucks[ids[i]]
 row.forEach((v,j)=>assert(s[7]?int(v,[t.largo,bodyWidth(t),6000][j],1):decimal(v)&&(s[0]===7||Number.isInteger(v))))
 })
 }
 return ids
}
function encodeConfig(c){
 validateConfig(c)
 return btoa(JSON.stringify(c)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function decodeConfig(token){
 if(!/^[a-zA-Z0-9_-]{1,4096}$/.test(token))throw Error('Enlace no válido')
 const c=JSON.parse(atob(token.replaceAll('-','+').replaceAll('_','/')))
 validateConfig(c)
 return c
}
function restoreConfig(c){
 const ids=validateConfig(c)
 if(el('myConfigs').open)el('myConfigs').close()
 if(el('sheet').open)el('sheet').close()
 el('bodyType').selectedIndex=c.b;equipment(false);el('tone').selectedIndex=c.tone||0
 configFields.forEach((k,i)=>el(k).value=k==='cost'?0:c.f[i])
 for(const [j,k,p] of c.x){el('x'+j).checked=true;el('k'+j).value=k;el('p'+j).value=p}
 ids.forEach((id,i)=>valuesT.set(trucks[id],Object.fromEntries(assumptions.map(([key],j)=>[key,c.a[i][j]]))))
 selected.clear();ids.forEach(id=>selected.add(id));draw()
 ;['material','finish','priority','reference','metric','focusT','metricT'].forEach((k,i)=>el(k).selectedIndex=c.s[i])
 openSheet(ids,c)
}
function configRoute(){
 if(!location.hash.startsWith('#sim/'))return
 try{restoreConfig(decodeConfig(location.hash.slice(5)))}
 catch{window.alert('El enlace está incompleto o ya no es compatible. Puedes crear una nueva simulación desde el catálogo.')}
}
function configMessage(message){el('configNotice').textContent=message}
function prepareConfig(){
 pendingConfig=null
 el('saveName').value=list.map(t=>t.modelo).join(' + ').slice(0,65)
 el('fullUrl').hidden=true
 try{
 if(!el('params').checkValidity()||!el('tform').checkValidity())throw Error()
 if(!el('shipment').checkValidity())throw Error()
 pendingConfig=encodeConfig(captureConfig())
 el('fullUrl').value=location.href.split('#')[0]+'#sim/'+pendingConfig
 el('fullUrl').hidden=false
 configMessage(bodies[typeIndex()][0]+' · '+kg(+el('goal').value)+' de mercadería')
 }catch{configMessage('Revisa equipamiento, capacidad y TCO antes de guardar. Puedes restablecer los datos de carga en Capacidad.')}
 el('saveNow').disabled=el('copyFull').disabled=!pendingConfig
 el('saveDialog').showModal()
}
async function copyConfig(){
 if(!pendingConfig)return
 const url=location.href.split('#')[0]+'#sim/'+pendingConfig
 try{await navigator.clipboard.writeText(url);configMessage('Enlace de la simulación copiado.')}
 catch{const input=el('fullUrl');input.hidden=false;input.value=url;input.focus();input.select();configMessage('Copia el enlace seleccionado.')}
}
function readSaved(){
 const records=JSON.parse(localStorage.getItem(savedKey)||'[]')
 if(!Array.isArray(records))throw Error()
 return records
}
function saveConfig(){
 const name=el('saveName').value.trim()
 if(!name||!pendingConfig){configMessage('Escribe un nombre para guardar.');return}
 try{
 const records=readSaved()
 records.unshift({name:name.slice(0,80),token:pendingConfig,date:Date.now()})
 localStorage.setItem(savedKey,JSON.stringify(records))
 el('saveNow').disabled=true
 configMessage('Guardada en Mis simulaciones de este navegador.')
 }catch{configMessage('No se pudo guardar en este navegador. Puedes copiar el enlace completo.')}
}
function library(){
 recentPanel()
 menu(false)
 const root=el('savedRows')
 root.replaceChildren()
 try{
 const records=readSaved()
 if(!records.length)root.textContent='Aún no tienes simulaciones. Abre un camión y elige Guardar.'
 records.forEach(record=>{
 const card=document.createElement('section'),title=document.createElement('h3'),desc=document.createElement('p'),open=document.createElement('button'),remove=document.createElement('button')
 title.textContent=record.name
 open.textContent='Recuperar';open.className='gold'
 try{
 const c=decodeConfig(record.token)
 desc.textContent=new Date(record.date).toLocaleDateString('es-CL')+' · '+validateConfig(c).map(i=>trucks[i].modelo).join(', ')+' · '+bodies[c.b][0]+' · '+kg(c.f[0])
 open.onclick=()=>restoreConfig(c)
 }catch{desc.textContent='Versión incompatible';open.disabled=true}
 remove.textContent='Eliminar'
 remove.onclick=()=>{
 if(!window.confirm('¿Eliminar esta simulación del navegador?'))return
 try{localStorage.setItem(savedKey,JSON.stringify(readSaved().filter(r=>r.date!==record.date||r.token!==record.token)));library()}
 catch{window.alert('No se pudo eliminar la simulación.')}
 }
 card.append(title,desc,open,remove);root.append(card)
 })
 }catch{root.textContent='El almacenamiento local no está disponible en este navegador.'}
 if(!el('myConfigs').open)el('myConfigs').showModal()
}


const recentsKey='camionesCL.recent.2'
function recents(){
 try{
 const rows=JSON.parse(sessionStorage.getItem(recentsKey)||'[]')
 return rows.slice(0,5).filter(token=>{try{return !!decodeConfig(token)}catch{return false}})
 }catch{return []}
}
function rememberTrip(){
 if(!list.length||!latestReport||!el('params').checkValidity()||!el('tform').checkValidity())return
 try{
 const token=encodeConfig(captureConfig())
 sessionStorage.setItem(recentsKey,JSON.stringify([token,...recents().filter(t=>t!==token)].slice(0,5)))
 recentPanel()
 }catch{}
}
function openRecent(i){
 const token=recents()[i]
 if(token)restoreConfig(decodeConfig(token))
}
function recentPanel(){
 const rows=recents()
 const name=t=>{const c=decodeConfig(t);return validateConfig(c).map(i=>trucks[i].modelo).join(' + ')+' · '+bodies[c.b][0]+' · '+kg(c.f[0])}
 el('resumeBox').hidden=!rows.length
 el('resumeBox').innerHTML=rows.length?'<button onclick="openRecent(0)">Retomar · '+name(rows[0])+' →</button><button onclick="library()">Historial</button>':''
 el('autoRows').innerHTML=rows.length?'<h3>Recientes en esta pestaña</h3>'+rows.map((t,i)=>'<button class="toolEntry" onclick="openRecent('+i+')">'+name(t)+' →</button>').join('')+'<button onclick="clearRecents()">Borrar recientes</button>':''
}
function clearRecents(){
 if(window.confirm('¿Borrar solo el historial de esta pestaña? Las simulaciones guardadas se conservarán.')){
 try{sessionStorage.removeItem(recentsKey);recentPanel()}catch{}
 }
}
function freshStart(){
 if(!window.confirm('¿Restablecer la configuración de estos camiones? Se conservarán tus simulaciones guardadas.'))return
 rememberTrip()
 el('financeInputs').reset();el('cashInputs').reset();cashView=false
 el('bodyType').selectedIndex=0;el('goal').value=2500;el('people').value=0
 el('priority').selectedIndex=el('metric').selectedIndex=el('metricT').selectedIndex=0
 el('distanceT').value=3000;el('dieselT').value=1000;el('ureaT').value=800;el('yearsT').value=3
 list.forEach(t=>valuesT.delete(t))
 equipment(false)
 openSheet(list.map(t=>trucks.indexOf(t)))
}
