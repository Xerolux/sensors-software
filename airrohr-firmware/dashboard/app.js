const storage={
 get(key){try{return localStorage.getItem('airRohr.'+key)}catch{return null}},
 set(key,value){try{localStorage.setItem('airRohr.'+key,value)}catch{$('#notice').textContent='Speicherung im Browser nicht möglich.'}}
}
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const paths={
gauge:'M3 19a10 10 0 1 1 18 0H3ZM12 15l4-7M6 13h1m10 0h1M12 6v1',
wind:'M2 8h11a3 3 0 1 0-3-3M1 12h18a3 3 0 1 0-3-3M3 16h10a3 3 0 1 1-3 3',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
chart:'M2 12h5l3-9 4 18 3-9h5',cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',sun:'M12 7a5 5 0 1 0 .01 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
settings:'M10 2h4l.7 2.5 2 .9 2.5-1 2 3.5-2 2v4l2 2-2 3.5-2.5-1-2 .9L14 22h-4l-.7-2.7-2-.9-2.5 1-2-3.5 2-2v-4l-2-2 2-3.5 2.5 1 2-.9zM12 8.5a3.5 3.5 0 1 0 .01 0',
clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',refresh:'M20 5v6h-6M4 19v-6h6M20 11a8 8 0 0 0-15-3M4 13a8 8 0 0 0 15 3',
down:'M6 9l6 6 6-6',x:'M5 5l14 14M5 19 19 5',download:'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',
temp:'M9 14V5a3 3 0 1 1 6 0v9a5 5 0 1 1-6 0M12 9v9',water:'M12 2C10 6 4 11 4 15a8 8 0 0 0 16 0C20 11 14 6 12 2ZM8 15q0 3 3 3',
fine:'M6 5a1 1 0 1 0 .01 0M15 3a2 2 0 1 0 .01 0M10 10a2 2 0 1 0 .01 0M19 11a1 1 0 1 0 .01 0M5 16a2 2 0 1 0 .01 0M15 17a1.5 1.5 0 1 0 .01 0',
dust:'M7 3a3 3 0 1 0 .01 0M18 6a2 2 0 1 0 .01 0M6 15a2 2 0 1 0 .01 0M15 13a4 4 0 1 0 .01 0',
wifi:'M2 8q10-9 20 0M5 12q7-6 14 0M8 16q4-3 8 0M12 20h.1'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
all('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
function theme(dark){
 document.documentElement.classList.toggle('dark',dark)
 $('#theme').innerHTML=icon(dark?'sun':'moon')
}
theme(storage.get('theme')?storage.get('theme')==='dark':matchMedia('(prefers-color-scheme: dark)').matches)
$('#theme').onclick=()=>{theme(!$('.dark'));storage.set('theme',$('.dark')?'dark':'light')}
function random(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function landscape(){
 const c=$('canvas'),g=c.getContext('2d'),r=random(13),w=Math.max(450,c.offsetWidth),h=210
 c.width=w*1.6;c.height=h*1.6;g.scale(1.6,1.6)
 let sky=g.createLinearGradient(0,0,0,180)
 sky.addColorStop(0,'#a8e1de');sky.addColorStop(.68,'#fff6d8');sky.addColorStop(1,'#ffdea2')
 g.fillStyle=sky;g.fillRect(0,0,w,h)
 const sun=w*.768
 for(let size of [64,46,32]){g.fillStyle=size===32?'#fffdde':'#fffad933';g.beginPath();g.arc(sun,71,size,0,7);g.fill()}
 function pine(x,y,s){
 g.beginPath();g.moveTo(x,y-s)
 for(let sign of [1,-1]){for(let j=1;j<=7;j++){let i=sign===1?j:8-j;g.lineTo(x+sign*s*i*.029,y-s+i*s*.14);g.lineTo(x+sign*s*i*.012,y-s+i*s*.14-.016*s)}g.lineTo(x,sign===1?y:y-s)}g.fill()
 }
 const layers=[
 ['#aed5c4',[135,87,90,104,72,83,56,89,103,87,69,46,83],0],
 ['#87c4b8',[130,148,104,77,97,102,120,112,119,102,87,106,65],0],
 ['#5bafa3',[200,130,130,140,132,105,124,145,130,119,110,93,76],6],
 ['#36958a',[200,180,158,142,116,132,146,153,167,143,128,107,99],13],
 ['#17786f',[230,200,189,175,145,148,169,187,172,161,142,148,118],28],
 ['#095851',[240,235,215,196,177,170,182,202,198,181,173,151,140],44],
 ['#063e3e',[250,240,240,220,211,197,203,219,218,204,193,182,164],72]]
 for(let [color,a,size] of layers){
 g.fillStyle=color;let noise=0
 for(let x=0;x<w;x+=2){
 let t=x/w*12,j=Math.floor(t);noise=noise*.91+(r()-.5)*3
 let y=a[j]+(a[j+1]-a[j])*(t-j)+noise+Math.sin(x/12)*2
 g.fillRect(x,y,2.4,h+10)
 if(size&&r()<.55)pine(x,y+3,size*(.15+.85*r()**3))
 }}
 g.strokeStyle='#386962';g.lineWidth=1.5
 for(let [dx,y,s] of [[-114,43,7],[-88,56,5],[-138,59,4]]){let x=sun+dx;g.beginPath();g.moveTo(x-s,y);g.quadraticCurveTo(x-2,y,x,y+s*.55);g.quadraticCurveTo(x+2,y-1,x+s,y-2);g.stroke()}
}
new ResizeObserver(landscape).observe($('.hero'))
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
