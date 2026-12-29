const assumptions=[
 ['eff','Rendimiento (km/L)',5,0.1,50],
 ['ad','AdBlue (% del diésel en litros)',4,0,100],
 ['tires','Costo de un juego de neumáticos ($)',1500000,0,1e8],
 ['life','Vida del juego (km)',80000,1,1e6],
 ['insurance','Seguro anual ($)',1000000,0,1e8],
 ['permit','Permiso anual ($)',250000,0,1e8],
 ['extra','Mantención sobre 100.000 km ($/km)',null,0,1e5],
 ['r1','Reventa al año (% de compra)',80,0,100],
 ['r3','Reventa a 3 años (%)',60,0,100],
 ['r5','Reventa a 5 años (%)',40,0,100]]
let latestReport=null
const valuesT=new Map()
function setupT(){
 el('focusT').innerHTML=list.map((t,i)=>'<option value="'+i+'">'+t.modelo+'</option>').join('')
 el('focusT').value='0'
 el('advancedT').open=false
 for(const t of list)if(!valuesT.has(t))valuesT.set(t,Object.fromEntries(assumptions.map(([k,,v])=>[k,v??costTotal(t)/100000])))
 el('tcols').innerHTML='<tr><th>Supuestos editables</th>'+list.map(t=>'<th>'+t.modelo+'</th>').join('')+'</tr>'
 el('tinputs').innerHTML=assumptions.map(([k,label,,min,max])=>'<tr><th>'+label+'</th>'+list.map((t,i)=>'<td><input type="number" data-key="'+k+'" data-index="'+i+'" aria-label="'+label+' '+t.modelo+'" required min="'+min+'" max="'+max+'" step="'+(['eff','ad','extra','r1','r3','r5'].includes(k)?'any':'1')+'" value="'+valuesT.get(t)[k]+'"></td>').join('')+'</tr>').join('')
}
function calculateT(t,a,years,mileage,diesel,urea,equipmentCost){
 const km=mileage*12*years,litres=km/a.eff,buy=t.precio+equipmentCost
 const resale=Math.round(buy*a['r'+years]/100),depreciation=buy-resale
 const fuel=Math.round(litres*diesel),fluid=Math.round(litres*a.ad/100*urea)
 const scheduled=intervals.reduce((s,x,i)=>s+(x<=km?costs(t)[i]:0),0)
 const projected=Math.round(Math.max(0,km-100000)*a.extra)
 const rubber=Math.round(km*a.tires/a.life),insurance=years*a.insurance,permit=years*a.permit
 const total=depreciation+fuel+fluid+scheduled+projected+rubber+insurance+permit
 return {km,buy,resale,depreciation,fuel,fluid,scheduled,projected,rubber,insurance,permit,total,month:Math.round(total/years/12),year:Math.round(total/years),perKm:total/km}
}
const costColors=['#1c4072','#008578','#e6a100','#7756b1','#bc5260','#427faa','#76553b']
const perKilometer=v=>'$'+v.toLocaleString('es-CL',{maximumFractionDigits:2})
function expenses(r){
 return [['Depreciación',r.depreciation],['Diésel',r.fuel],['Mantenciones',r.scheduled+r.projected],['Neumáticos',r.rubber],['Seguro',r.insurance],['AdBlue',r.fluid],['Permiso',r.permit]]
}
function dashboard(calc,years,report,best){
 const t=list[+el('focusT').value]||list[0],r=calc(t,years)
 const metric=el('metricT').value||'total'
 const format=metric==='perKm'?perKilometer:money
 const groups=expenses(r),horizons=[1,3,5]
 let end=0
 const segments=groups.map(([,v],i)=>{
 const start=end;end+=r.total?100*v/r.total:0
 return costColors[i]+' '+start+'% '+end+'%'
 }).join(',')
 const line=(key,val)=>'<div><dt>'+key+'</dt><dd>'+val+'</dd></div>'
 const max=Math.max(1,...horizons.flatMap(y=>list.map(x=>calc(x,y)[metric])))
 const graph=horizons.map(y=>'<div class="cycle"><b>'+y+(y===1?' año':' años')+' · '+num(calc(t,y).km)+' km'+(calc(t,y).km>100000?' *':'')+'</b>'+
 list.map((x,i)=>{
 const value=calc(x,y)[metric]
 return '<div class="horizonRow"><span>'+x.modelo+'</span><div class="track" aria-hidden="true"><i style="background:'+costColors[i]+';width:'+100*value/max+'%"></i></div><strong>'+format(value)+'</strong></div>'
 }).join('')+'</div>').join('')
 const fuelChange=Math.round(r.km/valuesT.get(t).eff*el('dieselT').value*1.1)-r.fuel
 const projection=r.km>100000?'<p class="projection">Incluye '+money(r.projected)+' de mantenciones proyectadas para los '+num(r.km-100000)+' km que exceden la pauta. Puedes cambiar la tarifa en los supuestos.</p>':''
 const a=valuesT.get(t)
 const warning=+a.r1<+a.r3||+a.r3<+a.r5?'<p class="warn">Revisa la reventa de esta versión. Aumenta entre dos plazos de la simulación.</p>':''
 return '<div class="economy"><div class="ecoHeading"><h3>'+t.modelo+'</h3><b class="'+(report.eligible.includes(t)?'ok':'warn')+'">'+report.state(t)+'</b></div>'+
 '<dl class="indicators">'+line('TCO acumulado',money(r.total))+line('Promedio mensual',money(r.month))+line('Promedio anual',money(r.year))+line('Costo por km',perKilometer(r.perKm))+'</dl>'+
 '<p>Promedios de costo económico en CLP netos. El promedio mensual incluye depreciación y no equivale a una cuota de crédito.</p>'+projection+
 '<div class="ecoGrid"><section><h3>Distribución del costo</h3><div class="ringLayout"><div aria-hidden="true" class="ring" style="background:'+(r.total?'conic-gradient('+segments+')':'#e6ecf3')+'"><b>'+years+(years===1?' año':' años')+'</b></div><div class="expenseList">'+
 groups.map(([label,v],i)=>'<div><span><i style="background:'+costColors[i]+'"></i>'+label+'</span><b>'+money(v)+'</b><span>'+(r.total?100*v/r.total:0).toLocaleString('es-CL',{maximumFractionDigits:1})+' %</span></div>').join('')+
 '</div></div></section><section><h3>Valor del chasis y los accesorios</h3><dl class="bill">'+line('Compra neta',money(r.buy))+line('Reventa estimada ('+num(+a['r'+years])+' %)',money(r.resale))+line('Depreciación',money(r.depreciation))+'</dl>'+warning+
 '<h4>Si el diésel sube un 10 %</h4><p>Con el mismo recorrido, el TCO del período aumentaría en <b>'+money(fuelChange)+'</b> y llegaría a <b>'+money(r.total+fuelChange)+'</b>.</p></section></div>'+
 '<section class="cycles"><h3>'+({total:'Costo acumulado',month:'Promedio mensual',perKm:'Costo por kilómetro',resale:'Reventa estimada',depreciation:'Depreciación'}[metric])+' por plazo</h3>'+graph+
 '<p>* Incluye proyecciones de mantención en los costos. Cada plazo se calcula por separado. El gráfico incluye todas las versiones seleccionadas.</p></section></div>'
}
function refreshT(cost,report){
 const out=el('tout')
 el('sensitivity').innerHTML=''
 if(!el('tform').checkValidity()){const bad=el('tinputs').querySelector(':invalid');if(bad)el('advancedT').open=true;out.textContent=(bad?'Revisa los supuestos de '+list[+bad.dataset.index].modelo+'. ':'')+'Revisa los valores del TCO. El kilometraje, rendimiento y vida útil deben ser positivos.';return}
 const years=+el('yearsT').value
 // Reutiliza los resultados solo durante esta actualización del panel.
 const computed=new Map()
 const calc=(t,y)=>{
  if(!computed.has(t))computed.set(t,new Map())
  const byYear=computed.get(t)
  if(!byYear.has(y))byYear.set(y,calculateT(t,valuesT.get(t),y,+el('distanceT').value,+el('dieselT').value,+el('ureaT').value,cost))
  return byYear.get(y)
 }
 const eligible=report.eligible
 const low=eligible.length?Math.min(...eligible.map(t=>calc(t,years).total)):null
 const best=eligible.filter(t=>calc(t,years).total===low)
 const row=(label,fn)=>'<tr><th>'+label+'</th>'+list.map(t=>'<td>'+fn(t,calc(t,years))+'</td>').join('')+'</tr>'
 const detail={buy:'Chasis y accesorios',resale:'Reventa estimada',depreciation:'Depreciación',fuel:'Diésel',fluid:'AdBlue',scheduled:'Servicios según pauta',projected:'Servicios proyectados',rubber:'Neumáticos',insurance:'Seguro',permit:'Permiso de circulación',total:'TCO acumulado',year:'Promedio anual',month:'Promedio mensual'}
 const distance=calc(list[0],years).km
 const focus=list[+el('focusT').value]||list[0],sample=calc(focus,years)
 const annual=eligible.includes(focus)?Math.round((sample.total-low)/years):null
 el('sensitivity').innerHTML='<div><b>'+focus.modelo+' · Diésel +10 %</b><br>Sumaría '+money(Math.round(sample.fuel*.1))+' en '+years+(years===1?' año':' años')+' con el mismo consumo.</div>'+
 (eligible.length>1&&annual!==null?'<div><b>Diferencia anual estimada</b><br>'+(annual?money(annual)+' más que '+best[0].modelo:'Menor costo entre las versiones que cumplen')+'</div>':'')
 out.innerHTML='<h3>'+num(distance)+' km en '+years+(years===1?' año':' años')+'</h3><p>'+(best.length?(list.length>1?'Menor TCO entre quienes cumplen peso y largo · ':'TCO estimado · ')+best.map(t=>t.modelo).join(' y ')+' · '+money(low):'Sin versiones que cumplan peso y largo verificables. Costos solo informativos.')+'</p>'+dashboard(calc,years,report,best)+'<h3>Desglose por versión</h3><div class="scroll"><table><thead>'+el('tcols').innerHTML.replace('Supuestos editables','Costo estimado')+'</thead><tbody>'+
 row('Peso y largo',t=>report.state(t))+
 [1,3,5].map(y=>row('TCO '+y+(y===1?' año':' años')+(calc(list[0],y).km>100000?' *':''),t=>money(calc(t,y).total))).join('')+
 '<tr class="group"><th colspan="'+(list.length+1)+'">Desglose · '+num(distance)+' km</th></tr>'+
 Object.entries(detail).map(([k,label])=>row(label,(t,r)=>money(r[k]))).join('')+
 row('Costo por km',(t,r)=>'$'+r.perKm.toLocaleString('es-CL',{maximumFractionDigits:2}))+
 row('Diferencia con el menor TCO válido',(t,r)=>eligible.includes(t)?money(r.total-low):'—')+'</tbody></table></div><p>* Incluye mantenciones proyectadas sobre 100.000 km. Los totales de cada horizonte son independientes. No sumes compra y depreciación.</p>'
}
function onTcoInput(e){
 if(e.target.id==='focusT'&&el('tableModel').offsetWidth)changeColumn(0,+e.target.value)
 const {key,index}=e.target.dataset
 if(key)valuesT.get(list[+index])[key]=e.target.value
 checkPrint()
 if(el('params').checkValidity()&&latestReport){
 const scroll=el('tout').querySelector('.scroll')
 refreshT(latestReport.cost,latestReport.report)
 const next=el('tout').querySelector('.scroll')
 if(next&&scroll){next.scrollLeft=scroll.scrollLeft;next.scrollTop=scroll.scrollTop}
 }
}
