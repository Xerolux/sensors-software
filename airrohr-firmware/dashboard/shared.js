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
