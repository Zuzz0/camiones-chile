// Formato 1. Los enlaces contienen solo identificadores conocidos y valores numéricos.
const savedKey='camionesCL.simulaciones.1'
const configFields=['goal','people','length','width','height','weight','cost','distanceT','dieselT','ureaT','yearsT']
const configBounds=[100000,5000,30000,5000,6000,100000,1e9,50000,10000,10000,5]
let pendingConfig=null
function captureConfig(){
 const b=typeIndex(),x=[]
 if(b)extras.forEach((_,j)=>{if(el('x'+j)?.checked)x.push([j,+el('k'+j).value,+el('p'+j).value])})
 return {v:1,m:list.map(t=>slug(t).split('/')[1]),b,x,f:configFields.map(k=>k==='length'&&b?list[0].largo:k==='width'&&b?bodyWidth(list[0]):+el(k).value),
 a:list.map(t=>assumptions.map(([k])=>Number(valuesT.get(t)[k]))),
 s:['material','finish','priority','reference','metric','focusT','metricT'].map(k=>el(k).selectedIndex),
 d:el('diff').checked,o:el('ownership').open}
}
function validateConfig(c){
 const assert=ok=>{if(!ok)throw Error('Configuración incompleta o incompatible')}
 const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max
 const array=(a,n)=>Array.isArray(a)&&a.length===n
 assert(c&&c.v===1&&Array.isArray(c.m)&&int(c.m.length,4,1)&&new Set(c.m).size===c.m.length)
 const ids=c.m.map(k=>trucks.findIndex(t=>typeof k==='string'&&slug(t)==='#chevrolet/'+k))
 assert(!ids.includes(-1)&&int(c.b,bodies.length-1)&&typeof c.o==='boolean'&&typeof c.d==='boolean')
 const shape=bodies[c.b][6]
 assert(array(c.f,11)&&c.f.every((n,i)=>int(n,configBounds[i],i===7||(c.b&&i>=2&&i<=5)?1:0)))
 assert([1,3,5].includes(c.f[10])&&(c.b||c.f.slice(2,7).every(n=>n===0)))
 const limits=[!c.b?0:['cold','tank'].includes(shape)?1:2,c.b?2:0,4,ids.length-1,6,ids.length-1,4]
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
 el('bodyType').selectedIndex=c.b;equipment(false)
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
 pendingConfig=encodeConfig(captureConfig())
 el('fullUrl').value=location.href.split('#')[0]+'#sim/'+pendingConfig
 el('fullUrl').hidden=false
 configMessage(bodies[typeIndex()][0]+' · '+kg(+el('goal').value)+' de mercadería')
 }catch{configMessage('Revisa los campos de equipamiento y los supuestos del TCO antes de guardar.')}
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
