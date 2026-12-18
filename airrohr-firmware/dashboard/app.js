const names=['PM2,5','PM10','Temperatur','Luftfeuchte','Luftdruck'],units=['µg/m³','µg/m³','°C','%','hPa'],colors=['#00a58b','#4488ea','#ed893b','#8870dd','#1088a8'],icons=['fine','dust','temp','water','gauge']
const fmt=v=>v==null?'–':v.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})
const time=t=>new Date(t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})
const date=t=>new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})
let rows=[],mode='live',hours=24,metric=0,station=storage.get('station')||'airRohr · '+location.hostname,last,version=0
function parse(d){
 let a=d.sensordatavalues
 if(!Array.isArray(a))throw Error('Keine airRohr-Messwerte gefunden.')
 function val(re){let x=a.find(o=>re.test(o.value_type))?.value;return x!=null&&x!==''&&Number.isFinite(+x)?+x:null}
 const pressure=val(/(^|_)pressure$/i)
 let t=Date.parse(d.timestamp)||Date.now()-Math.max(0,Number(d.age)||0)*1000
 return {t,v:[val(/^(?:(?:SDS|PMS|NPM|IPS|HPM|SPS30)_)?P2$/i),val(/^(?:(?:SDS|PMS|NPM|IPS|HPM|SPS30)_)?P1$/i),val(/(^|_)temperature$/i),val(/(^|_)humidity$/i),pressure==null?null:pressure/100],signal:val(/^signal$/i),fw:String(d.software_version||'–'),raw:a,seq:d.measurement_count,device:d.device_id}
}
function spark(arr,k){
 if(arr.length<2)return '<div class="spark"></div>'
 let min=Math.min(...arr),span=Math.max(...arr)-min||1
 let d=arr.map((v,i)=>(i?'L':'M')+(i*240/(arr.length-1)).toFixed(1)+' '+(39-(v-min)*34/span).toFixed(1)).join('')
 return `<svg class="spark" viewBox="0 0 240 48" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="s${k}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><g color="${colors[k]}"><path fill="url(#s${k})" d="${d}V48H0Z"/><path d="${d}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/></g></svg>`
}
function chart(){
 if(!last||$('#overview').hidden)return
 const g=$('#graph'),w=g.clientWidth,h=g.clientHeight,keys=metric?[metric+1]:[0,1],start=last.t-hours*36e5
 let a=rows.filter(o=>o.t>=start),values=a.flatMap(o=>keys.map(k=>o.v[k])).filter(v=>v!=null)
 $('#legend').innerHTML=keys.map(k=>`<b style="--tone:${colors[k]}">${names[k]}</b>`).join('')
 g.onpointermove=null
 if(!keys.some(k=>a.filter(o=>o.v[k]!=null).length>=2)){g.textContent='Für den Verlauf sind mehrere Messungen nötig.';return}
 const lo=metric?Math.floor(Math.min(...values))-1:Math.min(0,...values),step=Math.max(1,Math.ceil((Math.max(...values)-lo)/4)),x=t=>40+(t-start)/(hours*36e5)*(w-62),y=v=>h-29-(v-lo)/(step*4)*(h-55)
 let svg='<svg aria-label="Messverlauf in '+units[keys[0]]+'"><text y="12" fill="currentColor">'+units[keys[0]]+'</text>'
 for(let i=0;i<=4;i++){
 let v=lo+i*step
 svg+=`<path d="M40 ${y(v)}H${w-22}" stroke="var(--line)" stroke-dasharray="4 4"/><text x="30" text-anchor="end" y="${y(v)+4}" fill="currentColor">${+v.toFixed(1)}</text>`
 }
 let count=w<420?3:6
 for(let i=0;i<=count;i++){
 let t=start+hours*36e5*i/count
 svg+=`<text x="${x(t)}" y="${h-4}" fill="currentColor" text-anchor="middle">${hours>24?date(t):time(t)}</text>`
 }
 for(let k of keys.slice().reverse()){
 let pts=a.filter(o=>o.v[k]!=null)
 if(!pts.length)continue
 let d=pts.map((o,i)=>(i?'L':'M')+x(o.t).toFixed(1)+' '+y(o.v[k]).toFixed(1)).join('')
 svg+=`<defs><linearGradient id="l${k}" x2="0" y2="1"><stop stop-color="${colors[k]}" stop-opacity=".16"/><stop offset="1" stop-color="${colors[k]}" stop-opacity=".01"/></linearGradient></defs><path d="${d}V${h-29}H${x(pts[0].t)}Z" fill="url(#l${k})"/><path d="${d}" stroke="${colors[k]}" stroke-width="2.4" stroke-linejoin="round" fill="none"/>`
 }
 g.innerHTML=svg+'</svg><output hidden></output>'
 let out=$('output')
 g.onpointermove=e=>{
 const px=e.clientX-g.getBoundingClientRect().left,o=a.reduce((p,b)=>Math.abs(x(b.t)-px)<Math.abs(x(p.t)-px)?b:p)
 out.textContent=date(o.t)+' '+time(o.t)+'\n'+keys.map(k=>names[k]+'  '+fmt(o.v[k])+' '+units[k]).join('\n')
 out.hidden=false;out.style.left=Math.max(0,Math.min(w-out.offsetWidth,px+6))+'px'
 }
 g.onpointerleave=()=>out.hidden=true
}
new ResizeObserver(chart).observe($('#graph'))
all('.ranges button').forEach((el,i)=>el.onclick=()=>{
 $('.ranges .on').classList.remove('on');el.classList.add('on');hours=[1,6,24,168][i];chart()
})
$('#metric').onchange=e=>{metric=e.target.selectedIndex;chart()}
function lines(q,entries){
 let el=$(q);el.replaceChildren()
 for(let [label,v,key] of entries){
 let div=document.createElement('div');div.className='line';div.innerHTML='<span class="key">'+(key?icon(key):'')+'</span><b></b>'
 div.firstChild.append(String(label));div.lastChild.textContent=v;el.append(div)
 }}
function table(limit=rows.length){
 let titles=['Zeitpunkt',...names.map((n,i)=>n+' ('+units[i]+')')]
 return [titles,...rows.slice(-limit).reverse().map(o=>[new Date(o.t).toLocaleString('de-DE'),...o.v.map(fmt)])]
}
let detailsRequest=0, detailsKey
async function loadDetails(){
 const section=$('#sensors'),target=$('#readings')
 const show=mode==='live'&&(location.hash==='#data'||location.pathname==='/values')
 section.hidden=!show
 if(!show)return
 if(location.hash==='#data')$('#data').before(section)
 else $('.lower').before(section)
 const key=last?.t||'start'
 if(detailsKey===key)return
 detailsKey=key
 const request=++detailsRequest
 try{
  // Use the firmware's computed values and sensor units without copying its formulas.
  const res=await fetch('/values?classic=1',{cache:'no-store'})
  if(!res.ok)throw Error()
  const doc=new DOMParser().parseFromString(await res.text(),'text/html')
  const groups=new Map()
  for(const row of doc.querySelectorAll('table.v tbody tr')){
   if(row.cells.length!==3)continue
   const [sensor,param,value]=Array.from(row.cells,c=>c.textContent.trim())
   if(!groups.has(sensor))groups.set(sensor,[])
   groups.get(sensor).push([param,value])
  }
  if(!groups.size)throw Error()
  if(request!==detailsRequest)return
  target.replaceChildren()
  for(const [name,entries] of groups){
   const group=document.createElement('div'),heading=document.createElement('h3')
   heading.textContent=name
   group.append(heading)
   for(const [label,value] of entries){
    const line=document.createElement('div'),b=document.createElement('b')
    line.className='line';b.textContent=value;line.append(label,b);group.append(line)
   }
   target.append(group)
  }
 }catch{
  if(request!==detailsRequest)return
  detailsKey=null
  const link=document.createElement('a')
  link.href='/values?classic=1';link.textContent='Sensorliste erneut öffnen'
  target.replaceChildren(link)
 }
}
function page(){
 let id=['data','system'].includes(location.hash.slice(1))?location.hash.slice(1):'overview'
 all('nav a').forEach(e=>{let key=e.hash.slice(1);e.classList.toggle('on',key===id);$(e.hash).hidden=key!==id})
 if(id==='data')$('#table').innerHTML=(rows.length>300?'<p>Die letzten 300 Messungen · CSV enthält alle Werte.</p>':'')+'<table>'+table(300).map((row,i)=>'<tr>'+row.map(v=>i?'<td>'+v+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')+'</table>'
 if(id==='overview')chart()
 if(id!=='system')loadDetails()
 else $('#sensors').hidden=true
}
window.onhashchange=()=>{page();window.scrollTo(0,0)}
$('#export').onclick=()=>{
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+table().map(r=>r.join(';')).join('\r\n')],{type:'text/csv'}));a.download='airRohr.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function render(){
 last=rows.at(-1)
 $('h1').textContent=station
 let kind=mode==='file'?'JSON-Import':'Verbunden'
 $('#source b').textContent=kind
 $('#board').innerHTML=icon('cpu')+'airRohr'
 $('#stamp').innerHTML=icon('clock')+'Letzte Messung '+(Date.now()-last.t>86400000?date(last.t)+' ':'')+time(last.t)+' Uhr'
 $('#refresh').hidden=mode==='file'
 $('.cards').innerHTML=names.map((n,k)=>`<button class="card" style="--tone:${colors[k]}" aria-label="${n} ${fmt(last.v[k])} ${units[k]}, Verlauf anzeigen"><div class="key"><i>${icon(icons[k])}</i>${n}</div><div class="value">${fmt(last.v[k])}<small>${units[k]}</small></div>${spark(rows.slice(-48).map(o=>o.v[k]).filter(v=>v!=null),k)}</button>`).join('')
 all('.card').forEach((e,i)=>e.onclick=()=>{$('#metric').selectedIndex=metric=Math.max(0,i-1);chart();$('.plot').scrollIntoView({block:'nearest'})})
 let status=[['WLAN-Signal',last.signal==null?'–':last.signal+' dBm','wifi'],['Firmware',last.fw,'cpu'],['Messungen',rows.length,'chart'],['Datenquelle',kind,'wind']]
 lines('#status',status)
 lines('#info',[['Station',station],...status,...last.raw.map(o=>[o.value_type,o.value])])
 page()
}
for(const [path,title] of Object.entries({values:'Alle Sensoren',status:'Status',config:'Konfiguration',firmware:'Firmware',debug:'Debug',reset:'Neustart',removeConfig:'Konfiguration löschen'})){
 const link=document.createElement('a')
 link.href='/'+path
 link.textContent=title
 $('#links').append(link)
}
const form=$('form'),f=form.elements,dlg=$('dialog')
function fields(){$('#upload').hidden=f.mode.value!=='file'}
$('#source').onclick=$('#settings').onclick=()=>{
 f.mode.value=mode;f.station.value=station;f.file.value='';fields()
 $('[role=alert]').textContent='';dlg.showModal()
}
f.mode.onchange=fields
$('#close').onclick=()=>dlg.close()
form.onsubmit=async e=>{
 e.preventDefault()
 $('.save').disabled=true
 try{
  if(!f.station.value.trim())throw Error('Bitte Stationsnamen angeben.')
  const next=f.mode.value
  let data=rows
  if(next==='file'&&(mode!=='file'||f.file.files.length)){
   const file=f.file.files[0]
   if(!file||file.size>3000000)throw Error('JSON-Datei bis 3 MB auswählen.')
   const json=JSON.parse(await file.text())
   data=[].concat(json).map(parse).sort((a,b)=>a.t-b.t).slice(-10080)
   if(!data.length)throw Error('Keine Messungen gefunden.')
  }
  if(!dlg.open)return
  station=f.station.value.trim()
  storage.set('station',station)
  dlg.close()
  version++
  $('#notice').textContent=''
  if(next==='live'){
   if(mode!=='live'){rows=[];last=null;$('.cards').replaceChildren();$('#graph').replaceChildren();$('#status').replaceChildren();$('#info').replaceChildren();$('#table').replaceChildren();$('#stamp').textContent=''}
   mode=next
   $('#refresh').hidden=false
   $('#source b').textContent='Verbinde …'
   refresh()
  }else{
   mode=next;rows=data;$('#source').classList.remove('off');render()
  }
 }catch(err){$('[role=alert]').textContent=err.message}finally{$('.save').disabled=false}
}
function historyFor(sample){
 const key='history.'+sample.device
 let list=[]
 try{list=JSON.parse(storage.get(key)||'[]')}catch{}
 if(!Array.isArray(list))list=[]
 list=list.filter(o=>o&&Number.isFinite(o.t)&&o.t>sample.t-7*86400000&&o.t<=sample.t+1500&&Array.isArray(o.v)&&o.v.length===names.length&&o.v.every(v=>v===null||Number.isFinite(v)))
 const previous=list.at(-1)
 if(previous&&previous.seq===sample.seq&&Math.abs(previous.t-sample.t)<3000)list.pop()
 list=list.slice(-10079)
 list.push({t:sample.t,v:sample.v,seq:sample.seq})
 storage.set(key,JSON.stringify(list))
 list[list.length-1]=sample
 return list
}
let pending
async function refresh(){
 if(mode!=='live'||pending===version)return
 const id=pending=version
 $('#refresh').disabled=true
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000)
 try{
  const response=await fetch('/data.json?dashboard=1',{cache:'no-store',signal:controller.signal})
  if(!response.ok)throw Error()
  const sample=parse(await response.json())
  if(id!==version)return
  $('#notice').textContent=''
  $('#source').classList.remove('off')
  if(!sample.raw.length||sample.seq===0){
   rows=[];last=null
   $('.cards').innerHTML=names.map((n,k)=>`<button class="card" disabled style="--tone:${colors[k]}"><div class="key"><i>${icon(icons[k])}</i>${n}</div><div class="value">–<small>${units[k]}</small></div></button>`).join('')
   $('#stamp').textContent=sample.fw
   $('#graph').textContent='Der Verlauf beginnt mit der ersten Messung.'
   lines('#status',[['Sensor-ID',sample.device,'cpu'],['Firmware',sample.fw,'cpu'],['Messungen',0,'chart']])
   lines('#info',[['Sensor-ID',sample.device],['Firmware',sample.fw]])
   page()
   $('#source b').textContent='Warte auf Messung'
   const seconds=-Number(sample.age)
   $('#notice').textContent=seconds>0?'Erste Messung voraussichtlich um '+time(Date.now()+seconds*1000)+' Uhr.':'Die erste Messung erscheint automatisch.'
   if(seconds>0&&seconds<60)setTimeout(()=>{if(!document.hidden&&!last)refresh()},(seconds+2)*1000)
   return
  }
  if(last&&sample.device===last.device&&sample.seq===last.seq&&Math.abs(sample.t-last.t)<3000){
   $('#source b').textContent='Verbunden'
   if(station!==$('h1').textContent)render()
   return
  }
  rows=historyFor(sample)
  render()
 }catch{
  if(id===version){
   $('#source').classList.add('off')
   $('#source b').textContent='Offline'
   $('#notice').textContent='Sensor nicht erreichbar. '+(last?'Die letzten Messwerte bleiben sichtbar.':'Bitte Verbindung prüfen.')
  }
 }finally{
  clearTimeout(timer)
  if(pending===id){pending=undefined;$('#refresh').disabled=false}
 }
}
$('#refresh').onclick=refresh
$('h1').textContent=station
page()
refresh()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
setInterval(()=>{if(!document.hidden)refresh()},60000)
