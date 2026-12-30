let cashView=false
const signedMoney=v=>v<0?'−'+money(Math.round(-v)):money(Math.round(v))
function fixedLoan(price,down,final,months,rate,fees){
 if(![price,down,final,months,rate,fees].every(Number.isFinite)||down<0||final<0||down+final>price||rate<0||months<1||!Number.isInteger(months))return null
 const principal=price-down
 const factor=rate?-Math.expm1(-months*Math.log1p(rate)):1
 const fee=rate?(principal-final)*rate/factor+final*rate:(principal-final)/months
 const total=Math.round(down+fees+months*fee+final)
 return {principal,down,final,months,fees,monthly:Math.round(fee),total,interest:total-price-fees}
}
function termsFor(t){
 const price=gross(t.precio+latestReport.cost)
 const down=el('downMode').selectedIndex?readN('dpCash'):Math.round(price*readN('dpPct')/100)
 return fixedLoan(price,down,Math.round(price*readN('residual')/100),readN('duration'),readN('monthlyRate')/100,readN('fees'))
}
function economicT(t){
 return calculateT(t,valuesT.get(t),readN('yearsT'),readN('distanceT'),readN('dieselT'),readN('ureaT'),latestReport.cost)
}
function paidTrips(r,trips,fare,tolls,fixed,quota,months){
 const sales=trips*fare
 const running=(r.total-r.depreciation)/months
 const costs=running+fixed+trips*tolls
 return {sales,running,costs,quota,flow:sales-costs-quota,economic:sales-costs-r.depreciation/months,breakeven:fare>tolls?Math.ceil((fixed+running+quota)/(fare-tolls)):null}
}
function financeRows(t){
 const loan=termsFor(t)
 if(!loan||!el('financeInputs').checkValidity())return null
 return [[el('loanMode').selectedIndex?'Renta mensual estimada':'Cuota mensual estimada',money(loan.monthly)],['Precio con IVA',money(gross(t.precio+latestReport.cost))],['Pie',money(loan.down)],['Monto financiado',money(loan.principal)],['Plazo y tasa mensual',loan.months+' meses / '+num(readN('monthlyRate'))+' %'],['Intereses estimados',money(loan.interest)],['Gastos iniciales',money(loan.fees)],[el('loanMode').selectedIndex?'Opción de compra':'Pago final adicional',money(loan.final)],['Desembolso total',money(loan.total)]]
}
function earnRows(t){
 const mode=el('funding').selectedIndex
 if(!el('cashInputs').checkValidity()||!el('tform').checkValidity()||mode===1&&!financeRows(t))return null
 const quota=mode===1?termsFor(t).monthly:mode===2?readN('payment'):0
 const trips=readN('days')*readN('rides')
 const r=paidTrips(economicT(t),trips,readN('revenue'),readN('tolls'),readN('salary')+readN('other'),quota,12*readN('yearsT'))
 return [['Flujo mensual estimado',signedMoney(r.flow)],['Ingresos por '+trips+' viajes',money(r.sales)],['Operación mensual según TCO',signedMoney(r.running)],['Conductor, peajes y otros',money(readN('salary')+readN('other')+trips*readN('tolls'))],['Cuota mensual',money(quota)],['Costo por viaje con cuota',signedMoney((r.costs+quota)/trips)],['Ingreso diario de equilibrio',money(Math.ceil((r.costs+quota)/readN('days')))],['Viajes para cubrir costos',r.breakeven===null?'Sin margen':num(r.breakeven)],['Flujo con tarifa -10 %',signedMoney(r.flow-r.sales*.1)],['Flujo con tarifa +10 %',signedMoney(r.flow+r.sales*.1)],['Resultado económico mensual',signedMoney(r.economic)],['Flujo de 12 meses iguales',signedMoney(r.flow*12)]]
}
function businessView(cash){
 cashView=cash
 el('creditSwitch').setAttribute('aria-pressed',String(!cash))
 el('cashSwitch').setAttribute('aria-pressed',String(cash))
 el('financeInputs').hidden=cash
 el('cashInputs').hidden=!cash
 showBusiness()
}
function syncMoneyFields(){
 for(const [id,off] of [['dpPct',el('downMode').selectedIndex===1],['dpCash',el('downMode').selectedIndex===0],['payment',el('funding').selectedIndex!==2]]){
 const x=el(id);x.disabled=off;x.parentNode.hidden=off
 }
}
function showBusiness(){
 syncMoneyFields()
 if(!latestReport)return
 el('cashHint').textContent='Se usan '+num(readN('distanceT'))+' km al mes, diésel a '+money(readN('dieselT'))+'/L y costos promediados a '+readN('yearsT')+' años. Ajusta rendimiento, neumáticos, seguro y otros supuestos en TCO.'
 el('businessCards').innerHTML=list.map(t=>{
 const rows=cashView?earnRows(t):financeRows(t)
 return '<article><h3>'+t.modelo+'</h3>'+(rows?'<small>'+rows[0][0]+'</small><strong>'+rows[0][1]+'</strong><dl class="bill">'+rows.slice(1).map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>':'<p class="warn">'+(cashView?'Revisa ingresos, TCO y la cuota seleccionada.':'Revisa los campos. El pie y el pago final juntos no pueden superar el precio.')+'</p>')+(!latestReport.report.eligible.includes(t)?'<b class="warn">Revisa el peso y el largo antes de elegir.</b>':'')+'</article>'
 }).join('')
}
// Informe autónomo A4. Las cadenas se codifican en WinAnsi para Helvetica.
function studyPages(flags){
 if(!flags.some(Boolean))throw Error('Selecciona al menos una sección.')
 if(!latestReport||!el('params').checkValidity())throw Error('Completa el equipo antes de descargar.')
 if(flags[3]&&!el('shipment').checkValidity())throw Error('Revisa la sección Capacidad.')
 if(flags[5]&&!el('tform').checkValidity())throw Error('Revisa los supuestos en Costo total.')
 syncMoneyFields()
 const {cost,w,goal,report}=latestReport
 const pages=[]
 const today=new Date().toLocaleDateString('es-CL',{timeZone:'America/Santiago'})
 const add=(title,groups)=>pages.push({title,groups,today})
 if(flags[0]){
 const best=report.winners.map(t=>t.modelo).join(' / ')||'Revisa los requisitos'
 add('Comparación ejecutiva',[['Escenario',[['Equipo',bodies[typeIndex()][0]],['Mercadería solicitada',kg(goal)],['Equipo y ocupantes',kg(w)],['Prioridad',el('priority').selectedOptions?.[0]?.textContent||'Compra neta'],['Destacados según prioridad',best]]],...list.map(t=>[t.modelo,[['Chasis y accesorios con IVA',money(gross(t.precio+cost))],['Carga disponible',kg(t.carga-w)],['Margen para el pedido',kg(t.carga-w-goal)],['Evaluación',report.state(t)]]])])
 }
 for(const t of list){
 const groups=[]
 if(flags[1])groups.push(['Especificaciones',[['Motor',t.motor],['Potencia y torque',t.potencia+' / '+num(t.torque)+' Nm'],['Tracción y transmisión',t.traccion+' / '+t.caja],['Cabina',cabin(t)],['Peso bruto / tara',kg(t.pbv)+' / '+kg(t.tara)],['Capacidad de chasis',kg(t.carga)],['Distancia entre ejes',mm(t.ejes)],['Largo total',mm(t.largoTotal)],['Máx. carrozable y ancho de referencia',bodyDimensions(t)]]])
 if(flags[2])groups.push(['Configuración y carga',[['Carrocería',bodies[typeIndex()][0]],['Alto de equipo',typeIndex()?mm(readN('height')):'Sin equipo'],['Peso de equipo',kg(w-readN('people'))],['Ocupantes y otros',kg(readN('people'))],['Carga disponible',kg(t.carga-w)],['Mercadería',kg(goal)],['Chasis neto',money(t.precio)],...addItems().filter(x=>x[1]||x[2]).map(x=>[x[0],kg(x[1])+(x[2]?' / '+money(x[2]):'')]),['Accesorios netos',money(cost)],['Compra con IVA sin carrocería',money(gross(t.precio+cost))]]])
 if(flags[3]){
 const [k,m,q,l,b,h,n,checked,boxes]=shipmentData(),box=boxes[list.indexOf(t)]
 const limit=checked?fitPacks(box,[l,b,h,n]):box[0]||null
 const trip=calculateTrip(t.carga-w,m,q,limit,k===7)
 groups.push(['Capacidad por viaje',[['Mercadería de la calculadora',el('product').selectedOptions?.[0]?.textContent||'Unidades'],['Pedido / peso unitario',num(q)+' / '+kg(m)],['Límite por peso',num(trip.byMass)],['Límite por espacio',limit===null?'Sin comprobar':num(limit)],['Cantidad por viaje',num(trip.max)],['Viajes estimados',trip.trips?num(trip.trips):'Sin capacidad']]])
 }
 if(flags[4])groups.push(['Mantenciones de lista / CLP netos',[...intervals.map((km,i)=>[num(km)+' km',money(costs(t)[i])]),['Total neto hasta 100.000 km',money(costTotal(t))],['Total con IVA',money(gross(costTotal(t)))]]])
 if(flags[5]){
 const r=economicT(t)
 groups.push(['Costo de propiedad / CLP netos',[['Horizonte',readN('yearsT')+' años / '+num(r.km)+' km'],['Diésel por litro / rendimiento',money(readN('dieselT'))+' / '+num(+valuesT.get(t).eff)+' km/L'],['Combustible y AdBlue',money(r.fuel+r.fluid)],['Depreciación',money(r.depreciation)],['Mantención de pauta / proyectada',money(r.scheduled)+' / '+money(r.projected)],['Seguro, permiso y neumáticos',money(r.insurance+r.permit+r.rubber)],['Costo acumulado',money(r.total)],['Por kilómetro','$'+decimalCL(r.perKm)]]])
 }
 if(flags[6]){
 const rows=financeRows(t)
 if(!rows)throw Error('Revisa el financiamiento de '+t.modelo+'.')
 groups.push([el('loanMode').selectedIndex?'Leasing con opción de compra':'Crédito con cuota fija',rows])
 }
 if(flags[7]){
 const rows=earnRows(t)
 if(!rows)throw Error('Revisa rentabilidad y los supuestos de TCO y cuota.')
 groups.push(['Rentabilidad / mes tipo sin pie ni pago final',rows])
 }
 if(groups.length)add('Chevrolet '+t.modelo,groups)
 }
 return pages
}
function buildStudy(pages){
 const clean=s=>String(s).replace(/[−–—]/g,'-').replace(/[^ -~\xA0-\xFF]/g,' ').replace(/[()\\]/g,c=>'\\'+c)
 const navy='0.06 0.14 0.23',gold='1 .72 .03',pale='.93 .96 .98'
 const streams=[]
 let y,buf
 const box=(x,v,width,h,color)=>buf+=color+' rg '+x+' '+v+' '+width+' '+h+' re f\n'
 const txt=(x,v,s,size=10,bold=false,color=navy)=>{buf+='BT '+color+' rg /F'+(bold?2:1)+' '+size+' Tf '+x+' '+v+' Td ('+clean(s)+') Tj ET\n'}
 for(const page of pages){
 const start=()=>{
 buf='';box(0,737,595,105,navy);box(36,809,20,5,gold)
 txt(65,808,'CAMIONES / CHILE     +     CHEVROLET EURO VI',10,true,'1 1 1')
 txt(477,808,page.today,10,false,'1 1 1')
 txt(36,763,page.title,23,true,'1 1 1')
 txt(36,58,'Simulación referencial en CLP. Carrocería por cotizar. Verifica el montaje y las cargas por eje.',9)
 txt(36,41,'Precios de chasis de diciembre de 2026. Los supuestos financieros no son una oferta.',9)
 txt(511,41,'Pág. '+(streams.length+1),9,true)
 y=712
 }
 start()
 for(const [heading,rows] of page.groups){
 if(y<151||y<105+rows.length*20&&rows.length<24){streams.push(buf);start()}
 const title=()=>{box(36,y-8,523,24,navy);txt(46,y,heading,11,true,'1 1 1');y-=24}
 title()
 for(const [key,v] of rows){
 const pieces=String(v).match(/.{1,37}(?:\s|$)|.{1,37}/g)||['-']
 const height=20+13*(pieces.length-1)
 if(y-height<72){streams.push(buf);start();title()}
 box(36,y+13-height,523,height-1,pale);txt(46,y,key,9.5)
 pieces.forEach((line,i)=>txt(306,y-i*13,line,10,true))
 y-=height
 }
 y-=16
 }
 streams.push(buf)
 }
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count '+streams.length+' /Kids ['+streams.map((_,i)=>(5+i*2)+' 0 R').join(' ')+'] >>',...['Helvetica','Helvetica-Bold'].map(f=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' /Encoding /WinAnsiEncoding >>')]
 streams.forEach((s,i)=>objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(6+i*2)+' 0 R >>','<< /Length '+s.length+' >>\nstream\n'+s+'endstream'))
 let pdf='%PDF-1.4\n',xref='0000000000 65535 f \n'
 objects.forEach((o,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'})
 const offset=pdf.length
 pdf+='xref\n0 '+(objects.length+1)+'\n'+xref+'trailer\n<< /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+offset+'\n%%EOF\n'
 return Uint8Array.from(pdf,c=>c.charCodeAt(0))
}
function downloadStudy(){
 try{
 const bytes=buildStudy(studyPages(Array.from({length:8},(_,i)=>el('report'+i).checked)))
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
 link.download='Informe_Chevrolet_'+list.map(t=>t.modelo.replaceAll(' ','_')).join('-')+'.pdf'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 el('exportStatus').textContent='Informe generado. Revisa las descargas de tu dispositivo.'
 }catch(e){el('exportStatus').textContent=e.message}
}
