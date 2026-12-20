(()=>{
const screen=document.querySelector('#canvas'),chip=document.querySelector('#tv'),names=['NBC • SNF','CBS','FOX','ESPN • MNF','TNF','Netflix','RedZone','ABC','NBC • Playoffs','RBL 27']
let n=0,hide,frame,key,logos=0

function show(){chip.hidden=false;chip.textContent=fixture?(campus?'COLLEGE FOOTBALL':names[n]):'RBM';clearTimeout(hide);hide=setTimeout(()=>chip.hidden=true,2400)}

const inFull=()=>document.fullscreenElement||document.webkitFullscreenElement
let settle
function syncDisplay(){
 const active=!!inFull()
 document.querySelector('#full').textContent=active?'Exit fullscreen':'Fullscreen'
 document.querySelector('#expand').textContent=active?'EXIT FULLSCREEN':'FULLSCREEN'
 if(!active)try{window.screen.orientation?.unlock?.()}catch{}
 clearTimeout(settle)
 settle=setTimeout(()=>window.dispatchEvent(new Event('resize')),180)
}
async function full(){
 const root=document.documentElement
 try{
  if(inFull())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else{
   if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'})
   else if(root.webkitRequestFullscreen)await root.webkitRequestFullscreen()
   else throw Error()
   if(matchMedia('(pointer:coarse)').matches)try{await window.screen.orientation?.lock?.('landscape')}catch{}
  }
 }catch{
  for(const id of ['full','expand'])document.getElementById(id).textContent='USE HOME SCREEN'
  setTimeout(syncDisplay,3000)
  return
 }
 syncDisplay()
}
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,syncDisplay)
for(const event of ['orientationchange','pageshow'])window.addEventListener(event,syncDisplay)
window.visualViewport?.addEventListener('resize',()=>{clearTimeout(settle);settle=setTimeout(()=>window.dispatchEvent(new Event('resize')),150)})
const titles=['Sunday Night Football','NFL on CBS','NFL on FOX','Monday Night Football','Thursday Night Football','Netflix','RedZone','ABC Primetime','Retro Bowl Championship','Retro Bowl League 27']
document.querySelector('#full').onclick=full
const held=new Set()
let drag=null
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.repeat||document.querySelector('dialog[open]'))return
 if(e.code==='KeyF')full()
 if(e.code.startsWith('Arrow'))e.preventDefault()
 held.add(e.code)
})
addEventListener('keyup',e=>held.delete(e.code))
window.resetStick=()=>{held.clear();drag=null}
screen.addEventListener('pointerdown',e=>{if(e.isPrimary)drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}})
addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId)return
 const r=Math.min(innerWidth,innerHeight)*.115
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 const k=Math.max(1,Math.hypot(dx,dy)/r)
 drag.dx=dx/k;drag.dy=dy/k;drag.x=e.clientX-drag.dx;drag.y=e.clientY-drag.dy
})
for(const event of ['pointerup','pointercancel'])addEventListener(event,e=>{if(drag?.id===e.pointerId)drag=null})
window.RBMstick=()=>{
 const on=(a,b)=>Number(held.has(a)||held.has(b))
 let x=on('KeyD','ArrowRight')-on('KeyA','ArrowLeft'),y=on('KeyS','ArrowDown')-on('KeyW','ArrowUp')
 if(!x&&!y&&drag&&Math.hypot(drag.dx,drag.dy)>7){x=drag.dx;y=drag.dy}
 const len=Math.hypot(x,y)
 if(!len||document.querySelector('dialog[open]'))return null
 return [x/len,y/len]
}
addEventListener('pointermove',e=>{if(e.clientY<32&&!pathPanel.open)show()})
addEventListener('pointerdown',e=>{if(e.clientY<40&&!pathPanel.open)show()})
for(const f of ['800 24px Barlow','700 24px BC','700 24px Teko'])document.fonts.load(f).then(()=>logos++)
const teams={}
function netflixMark(code,club){
 if(code!=='LAR')return club.logo
 if(!club.goldMark){
  const mark=document.createElement('canvas')
  mark.width=mark.height=320
  const g=mark.getContext('2d')
  g.drawImage(club.logo,0,0,320,320)
  g.globalCompositeOperation='source-in'
  const gold=g.createLinearGradient(0,80,0,240)
  gold.addColorStop(0,'#ffe777');gold.addColorStop(.6,'#ffc619');gold.addColorStop(1,'#df8706')
  g.fillStyle=gold;g.fillRect(0,0,320,320);club.goldMark=mark
 }
 return club.goldMark
}
for(const [code,,,color,,url] of RBMteams){
 const logo=new Image;logo.onload=()=>logos++;logo.src=url;teams[code]={color,logo}
}
window.loadCollegeMarks=rows=>{
 for(const [code,,,color,,src] of rows){
 const logo=new Image()
 logo.onload=()=>logos++
 logo.src=src;teams[code]={color,logo}
 }
 names.fill('COLLEGE FOOTBALL')
}
const normalize=s=>({WAS:'WSH',JAC:'JAX'})[s]||s
let postseason=false,gameWeek=0,fixture='',art,feed=0,lastField=0
function venue(code){
 const club=RBMteams.find(t=>t[0]===code)
 if(!club||!teams[code].logo.naturalWidth)return
 const [,city,name,primary,accent]=club
 const seed=Array.from(code+city).reduce((v,ch)=>(Math.imul(v,31)+ch.charCodeAt(0))>>>0,0)
 const groups=['GB CHI PIT CLE NE BUF','MIN DET ATL IND NO HOU ARI','SEA DEN PHI BAL TEN NYG NYJ','KC SF CIN TB WSH','LV LAC LAR DAL','MIA JAX CAR']
 const group=groups.findIndex(list=>list.split(' ').includes(code))
 const style=group<0?seed%6:group
 const cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true})
 function raster(w,h,draw){
 cv.width=w;cv.height=h;draw()
 const pixels=g.getImageData(0,0,w,h).data,out=[]
 for(let y=0;y<h;y++){
 let prev=-1,start=0
 for(let x=0;x<=w;x++){
 const j=(y*w+x)*4
 const col=x===w||pixels[j+3]<112?-1:(pixels[j]&248)|((pixels[j+1]&248)<<8)|((pixels[j+2]&248)<<16)
 if(col!==prev){if(prev>=0)out.push([start,y,x-start,prev]);prev=col;start=x}
 }}
 // Merge matching scanlines once per stadium.
 const spans=new Map(),tiles=[]
 for(const [x,y,width,color] of out){
 const id=x+'/'+width+'/'+color,last=spans.get(id)
 if(last&&last[1]+last[4]===y)last[4]++
 else {const tile=[x,y,width,color,1];spans.set(id,tile);tiles.push(tile)}
 }
 return tiles
 }
 const logo=raster(64,64,()=>{
 g.filter='drop-shadow(0 1px 1px #0006)'
 g.drawImage(teams[code].logo,2,2,60,60)
 })
 const banner=raster(140,12,()=>{
  g.fillStyle=primary;g.fillRect(0,0,140,12)
  g.fillStyle=accent
  for(let i=0;i<3;i++)for(let y=0;y<12;y++){
   const x=i*6+(style%2?y>>1:Math.abs(6-y))
   g.fillRect(x,y,3,1);g.fillRect(137-x,y,3,1)
  }
  g.fillStyle='white';g.textAlign='center';g.textBaseline='middle'
  g.font='8px ProPixel,monospace';g.shadowColor='black';g.shadowOffsetY=1
  g.fillText(name.toUpperCase(),70,6,94)
 })
 const zone=raster(84,50,()=>{
 g.fillStyle=primary;g.fillRect(0,0,84,50)
 g.fillStyle=accent
 for(let y of [2,45]){
  if(style===3||style===5){
   for(let x=0;x<84;x+=6)g.fillRect(x,y,3+(style===5?1:0),3)
  }else g.fillRect(0,y,84,3)
 }
 if(style===1||style===4){
  g.globalAlpha=.16
  for(let y=6;y<44;y++)for(let x=-20;x<84;x+=10)g.fillRect(x+(y>>1),y,4,1)
  g.globalAlpha=1
 }
 g.fillStyle='white';for(let y of [5,44])g.fillRect(0,y,84,1)
 g.textAlign='center';g.textBaseline='middle'
 g.font='700 9px BC,Arial';g.fillText(city.toUpperCase(),42,12,75)
 g.font='700 30px Teko,Arial';g.strokeStyle='#0009';g.lineWidth=2
 g.strokeText(name.toUpperCase(),42,31,77);g.fillText(name.toUpperCase(),42,31,77)
 })
 return {zone,logo,banner,style,seed,accent:parseInt(accent.slice(1),16),color:parseInt(primary.slice(1),16)}
}
const pools={}
function drawFeed(league,choices){
 const key=league==='college'?'rbmRotation71.college':'rbmRotation72.'+league
 let pool=pools[league]
 if(!pool)try{pool=JSON.parse(localStorage.getItem(key))}catch{}
 if(!pool||!Array.isArray(pool.bag))pool={bag:[]}
 if(!pool.bag.length)pool.bag=choices.slice()
 const available=pool.bag.filter(v=>v!==pool.last)
 pool.last=available[Math.floor(Math.random()*available.length)]??pool.bag[0]
 pool.bag.splice(pool.bag.indexOf(pool.last),1)
 pools[league]=pool
 try{localStorage.setItem(key,JSON.stringify(pool))}catch{}
 return pool.last
}
window.RBMfield=(away,home,week,year,playoffs,view)=>{
 const a=normalize(away.replaceAll('.','')),b=normalize(home.replaceAll('.',''))
 lastField=performance.now()
 const id=[campus?.id,year,week,a,b].join('/')
 if(fixture!==id){
 fixture=id;gameWeek=week;postseason=week>=playoffs;art=null;pending=null;previous=null;tdAt=scoredAt=-5000;resume()
 if(campus){feed=drawFeed('college',Array.from({length:27},(_,i)=>i));n=0}
 else n=drawFeed('pro',[0,1,2,3,4,5,8,9])
 key=null;scoreTimes.fill(-5000)
 show()
 }
 if(!art||art.version!==logos){art=venue(b);if(art)art.version=logos}
 if(!art)return
 const rect=(x,y,w,h,v)=>_zK1(x,y,x+w,y+h,v,v,v,v,0)
 const rgb=x=>_6B(x>>16,(x>>8)&255,x&255)
 const left=view-40,right=view+Math.max(1200,540*innerWidth/innerHeight)+50
 // Home terraces and field patterns share the stadium's world coordinates.
 const {style,seed}=art,homeInk=rgb(art.color),trim=rgb(art.accent)
 const band=[200,100,50,100,200,50][style]
 const turf=[0x688730,0x008479,0x005d38,0x85a826,0x067449,0x22ac65][style]
 _oK1(.27)
 rect(0,82,2600,438,rgb(turf))
 _oK1(.10)
 for(let x=300;x<2300;x+=2*band){
  if(x+band<left||x>right)continue
  if(style===2||style===5){
   for(let row=0;row<6;row++)rect(x+band*(row%2),132+row*56,band,56,0)
  }else rect(x,132,band,338,0)
 }
 _oK1(.24)
 rect(0,0,2600,52,homeInk)
 rect(0,550,2600,50,homeInk)
 _oK1(1)
 for(const y of [52,520]){
  rect(0,y,2600,30,0)
  rect(0,y+2,2600,26,homeInk)
  rect(0,y+2,2600,2,trim)
  rect(0,y+26,2600,2,trim)
  for(let x=100;x<2500;x+=480){
   if(x+480<left||x>right)continue
   for(const [dx,dy,w,col,h] of art.banner)rect(x+2*dx,y+3+2*dy,2*w,2*h,col)
   const panel=x+280
   rect(panel,y+4,200,22,rgb(0x141922))
   for(let k=0;k<10;k++){
    const sx=panel+20*k
    if(style===0||style===3){
     rect(sx,y+4,20,22,k%2?trim:homeInk)
     if(style===3)rect(sx,y+15,20,11,k%2?homeInk:trim)
    }else if(style===1||style===4){
     rect(sx+2,y+6,16,18,homeInk)
     rect(sx+3,y+8,14,style===4?5:14,trim)
     rect(sx+4,y+9,12,3,16777215)
    }else{
     const h=4+((seed>>>k)%8)*2
     rect(sx,y+26-h,19,h,trim)
     rect(sx+4,y+28-h,11,h-2,homeInk)
    }
   }
  }
 }
 if(window.RBMweather){
  const snowy=window.RBMweather===2
  _oK1(snowy?.18:.12)
  rect(300,132,2000,338,snowy?16777215:rgb(0x10273e))
  if(snowy){
   _oK1(.46)
   for(let k=0;k<440;k++){
    const sx=302+(k*673)%1992
    if(sx>left&&sx<right)rect(sx,134+(k*k*17+k*53)%332,4+k%7,2,16777215)
   }
  }
 }
 _oK1(.65)
 for(let i=1;i<100;i++){
 const x=300+20*i
 if(x<left||x>right||i%5===0)continue
 for(const y of [137,460])rect(x,y,2,5,16777215)
 }
 _oK1(1)
 for(let x=320;x<2300;x+=40){
 if(x<left||x>right)continue
 for(const y of [116,482])rect(x,y,18,3,16777215)
 }
 for(const x of [298,2300])for(const y of [128,466]){
 rect(x,y,5,8,_6B(255,88,12));rect(x,y,5,2,16777215)
 }
 if(left<1440&&right>1160){
  for(const [x,y,w,col,h] of art.logo)rect(1236+x*2,238+y*2,w*2,h*2,col)
 }
 for(const [x,y,w,v] of [[300,124,2000,art.color],[300,128,2000,art.accent],[300,472,2000,art.color],[300,476,2000,art.accent]])rect(x,y,w,4,rgb(v))
 for(const side of [0,1]){
 const start=side?2302:100
 if(start>right||start+200<left)continue
 for(const [x,y,w,col,h] of art.zone){
 if(side)rect(start+200-(y+h)*4,132+x*4,h*4,w*4,col)
 else rect(start+y*4,132+(84-x-w)*4,h*4,w*4,col)
 }
 }
}

show()
const tex=document.createElement('canvas'),c=tex.getContext('2d')
const nbcPlate=new Image()
nbcPlate.onload=()=>logos++
nbcPlate.src='broadcasts/nbc.png?v=65'
const quality=Math.min(2,Math.max(1,Math.ceil(Math.max(innerWidth,innerHeight)*devicePixelRatio/1000)));tex.width=800*quality;tex.height=124*quality;c.scale(quality,quality);c.translate(0,24)
function box(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
let clockText='',clockPulse=0,scoredAt=-5000
const scoreTimes=[-5000,-5000],pulses=[0,0],oldScores=[],roll=[1,1]
function scoreType(side,t,x,y,size,...rest){
 if(!campus||!pulses[side])return scoreMotion(side,t,x,y,size,...rest)
 const phase=roll[side],wave=Math.sin(phase*Math.PI),family=Math.floor(feed/8)
 c.save();c.translate(x,y)
 if(family===0)c.scale(1-.18*wave,1)
 if(family===1)c.rotate((side?-1:1)*.21*wave)
 if(family===2)c.transform(1,0,-.27*wave,1,0,0)
 if(family===3)c.scale(1,1-.25*Math.sin(phase*2*Math.PI)**2)
 scoreMotion(side,t,0,0,size,...rest);c.restore()
}
function scoreMotion(side,t,x,y,size,...rest){
 const p=pulses[side]
 if(!p)return type(t,x,y,size,...rest)
 // Each feed has its own reveal, with college variants changing travel and tempo.
 const id=campus?feed+8:[0,1,2,3,4,5,0,0,6,7][n]
 const style=id%8,variant=Math.floor(id/8)
 if(roll[side]<1&&style!==0){
  const u=Math.pow(roll[side],1+variant*.21),old=oldScores[side],dir=(side?-1:1)*(variant%2?-1:1)
  const width=Math.min(rest[1]||size*1.5,size*1.55),h=size*1.04
  c.save();c.translate(x,y);c.beginPath();c.rect(-width/2-2,-h/2,width+4,h);c.clip()
  const digit=(v,dx,dy,sx=1,sy=1,alpha=1)=>{
   c.save();c.translate(dx,dy);c.scale(sx,sy);c.globalAlpha*=alpha
   type(v,0,0,size,...rest);c.restore()
  }
  const a=u<.5?old:t,f=Math.abs(1-2*u)
  if(style===1)digit(a,0,0,1,f)
  if(style===2){digit(old,-dir*u*width,0);digit(t,dir*(1-u)*width,0)}
  if(style===3){digit(old,0,0,1+u,1+u,1-u);digit(t,0,0,.45+.55*u,.45+.55*u,u)}
  if(style===4){digit(old,0,u*h);digit(t,0,(u-1)*h)}
  if(style===5)digit(a,0,0,f,1)
  if(style===6){c.save();c.beginPath();c.rect(-width/2-2,-h/2+h*u,width+4,h*(1-u));c.clip();digit(old,0,0);c.restore();c.beginPath();c.rect(-width/2-2,-h/2,width+4,h*u);c.clip();digit(t,0,0)}
  if(style===7){digit(old,-dir*u*width,-u*h);digit(t,dir*(1-u)*width,(1-u)*h)}
  c.restore();return
 }
 if(roll[side]<1){
  // A decelerating reel. Only the display changes, never the match total.
  const position=roll[side]**(1+variant*.22)*9,index=Math.floor(position)
  const step=position-index,h=size*1.02
  const reel=k=>{
   if(k===0)return oldScores[side]
   if(k>=9)return t
   const base=Number(oldScores[side])
   return Math.floor(base/10)*10+(base+k*7)%10
  }
  c.save();c.beginPath();c.rect(x-size*1.4,y-h/2,size*2.8,h);c.clip()
  type(reel(index),x,y-h*step,size,...rest)
  type(reel(index+1),x,y+h*(1-step),size,...rest)
  c.restore();return
 }
 c.save();c.translate(x,y-size*.055*p);c.scale(1+.12*p,1+.18*p)
 c.shadowColor='white';c.shadowBlur=12*p*quality
 type(t,0,0,size,...rest);c.restore()
}
function type(t,x,y,size,f='#fff',max=150,italic=false,face=['BC','Barlow','Teko','Barlow','BC','BC','Teko','BC','Barlow'][n]){
 c.save();c.fillStyle=f;c.translate(x,y);if(italic)c.transform(1,0,-.16,1,0,0)
 if(clockPulse&&clockText&&t===clockText){
  const scale=1+.085*clockPulse
  c.scale(scale,scale);c.shadowColor='#ffd361';c.shadowBlur=7*clockPulse*quality
 }
 c.font=((face===foxFace||face===foxStrip)?'italic ':'')+(face===foxFace?900:face==='Barlow'?800:700)+' '+size*(face==='Teko'?1.23:face==='BC'?1.12:1)+'px '+face+',Arial'
 c.textAlign='center';c.textBaseline='alphabetic'
 let m=c.measureText(t)
 if(m.width>max){const ratio=max/m.width;c.scale(ratio,ratio)}
 c.fillText(t,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);c.restore()
}
function poly(points,color){c.fillStyle=color;c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fill()}
function bulletin(notice){
 const safety=notice.label==='SAFETY',color=safety?'#78eaff':'#ffda22'
 c.clearRect(0,-24,800,124)
 const g=c.createLinearGradient(0,0,0,78)
 g.addColorStop(0,'#293348');g.addColorStop(1,'#060c16')
 poly([[45,3],[755,3],[729,78],[71,78]],g)
 poly([[45,3],[220,3],[194,78],[71,78]],color)
 box(46,1,708,3,color)
 type(safety?'+2':'FLAG',133,40,37,'#080f18',128,true,'Barlow')
 type(notice.label,470,27,32,'white',461,true,'BC')
 type(notice.detail,465,60,21,color,405,false,'Barlow')
 for(let i=0;i<3;i++){
 const x=699+i*10
 poly([[x,16],[x+6,16],[x-11,65],[x-17,65]],color)
 }
}
const foxFace='FoxPersonal, "Industry Black Italic", Industry, BC'
const fontButton=document.querySelector('#foxFont'),fileInput=document.querySelector('#foxFile')
const foxStrip='FoxStrip, "Industry Bold Italic", Industry, BC'
const foxFonts={}
async function useFoxFont(src,strip){
 const family=strip?'FoxStrip':'FoxPersonal'
 const face=await new FontFace(family,'url('+src+')',{weight:strip?'700':'900',style:'italic'}).load()
 if(foxFonts[family])document.fonts.delete(foxFonts[family])
 document.fonts.add(face)
 foxFonts[family]=face
 logos++
 fontButton.textContent=Object.keys(foxFonts).length===2?'FOX FONTS ✓':'FOX FONT 1/2'
}
for(const strip of [false,true]){
 const url='fonts/industry'+(strip?'Bold':'Black')+'.woff'
 useFoxFont(url,strip).catch(()=>{fontButton.textContent='LOAD FOX FONT'})
}
fontButton.onclick=()=>fileInput.click()
fileInput.onchange=async()=>{
 const files=Array.from(fileInput.files)
 fileInput.value=''
 for(const file of files)try{
 if(file.size>500000)throw Error()
 const strip=/bold/i.test(file.name)&&!/black/i.test(file.name)
 const data=new Uint8Array(await file.arrayBuffer())
 let raw=''
 for(const byte of data)raw+=String.fromCharCode(byte)
 const src='data:font/otf;base64,'+btoa(raw)
 await useFoxFont(src,strip)
 try{localStorage.setItem(strip?'foxBold34':'foxFont30',src)}catch{fontButton.textContent='FOX FONT · SESSION'}
 }catch{fontButton.textContent='RETRY OTF'}
}
const pxzMark=new Image()
pxzMark.onload=()=>logos++
pxzMark.src='pixlr/'+window.rbmPxz[1].stack[15].content
for(const [name,file] of [['Anton','Anton-Regular'],['Archivo','ArchivoBlack-Regular'],['Saira','SairaCondensed-Bold']]){const f=new FontFace(name,'url(fonts/'+file+'.ttf)',{weight:'700'});document.fonts.add(f);f.load().then(()=>logos++).catch(()=>{})}
const nbcFace=new FontFace('NBC73','url(fonts/nbc73.woff)',{weight:'700'})
document.fonts.add(nbcFace)
nbcFace.load().then(()=>logos++).catch(()=>{})
const cbsFonts=new Map()
for(const layer of window.rbmPxz[1].stack){
 const file=layer.format?.font?.content
 if(!file||cbsFonts.has(file))continue
 const name='CBS'+cbsFonts.size
 cbsFonts.set(file,name)
 const face=new FontFace(name,'url(pixlr/'+file+')',{weight:'700'})
 document.fonts.add(face)
 face.load().then(()=>logos++).catch(()=>{})
}
function paint([a,b,x,y,q,clock,down,tos,ball,records=[]]){
 clockText=clock
 c.clearRect(0,-24,800,124)
 if(!campus&&n===9){
 c.save();c.translate(400,38);c.scale(1.29,1.29);c.translate(-301,-62)
 const clubs=[a,b].map(v=>{const code=normalize(String(v).replaceAll('.',''));return {...teams[code],code}})
 const grad=(x,y,u,v,...a)=>{let g=c.createLinearGradient(x,y,u,v);a.forEach((s,i)=>g.addColorStop(i/(a.length-1),s));return g}
 function path(d,f){c.fillStyle=f;c.fill(new Path2D(d))}
 function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 const shell='M91 36L105 18H496L511 36L501 86L482 106H359L340 98H261L243 106H120L101 86Z'
 c.save();c.shadowColor='#000b';c.shadowBlur=16;c.shadowOffsetY=7;path(shell,'#101014');c.restore()
 c.save();c.clip(new Path2D(shell))
 for(let i of [0,1]){
 c.save();if(i)c.transform(-1,0,0,1,602,0)
 rect(90,18,211,90,grad(95,0,301,0,...(clubs[i]?.code==='MIN'?['#3f1962','#612e92','#40205f','#0c0f17']:clubs[i]?.code==='SF'?['#641021','#aa1224','#65101b','#101012']:[clubs[i]?.color||'#222',clubs[i]?.color||'#222','#14141b'])))
 c.save();c.strokeStyle='#ffffff26';c.lineWidth=.55
 for(let j=0;j<12;j++){c.stroke(new Path2D('M90 '+(j*9)+'l16 9 -9 1 16 10 14 -7 21 12 27 -13'))}
 c.restore()
 path('M232 20H301V68H224Z',grad(0,20,0,68,...(ball!==i?['#0a0b10','#06071133']:['#797477','#2b2828','#0a090999'])))
 path('M90 97H268L241 106H112Z',grad(0,97,0,106,'#fff4','#fff1','#0007'))
 path('M101 82L121 100V107H100Z',grad(100,85,120,104,'#fff','#555','#e3e3e4'))
 path('M91 36L105 18H301V21H106Z','#08080b')
 path('M102 21L106 18H171L175 21Z M216 21L213 18H301V21Z',grad(0,18,0,21,'#474444','#eee','#878789'))
 for(let j=0;j<3;j++){c.shadowColor='#fffa';c.shadowBlur=9;rect(145+j*30,98,18,5,j<(tos[i]??3)?'#fff':'#ffffff33')}
 c.restore()
 }
 path('M175 67H427L420 97H182Z',grad(175,0,427,0,'#05050544','#080808ef','#070707','#080808ef','#02020544'))
 c.restore()
 c.strokeStyle='#101114';c.lineWidth=.85;c.stroke(new Path2D(shell))
 c.strokeStyle='#fff7';c.lineWidth=.6;c.stroke(new Path2D('M92 36L102 84 M510 36L500 84 M121 105H243 M359 105H481'))
 for(let i of [0,1]){
 const img=clubs[i]?.logo;if(!img?.naturalWidth)continue
 c.save();c.shadowColor='#000c';c.shadowBlur=3*quality;c.shadowOffsetY=2
 const s=clubs[i]?.code==='SF'?101:83;c.drawImage(img,(i?450:154)-s/2,56-s/2,s,s);c.restore()
 }
 for(const i of [0,1]){
  c.save();c.translate(i?342:263,44.5);c.scale(.82,1)
  c.shadowColor='#000b';c.shadowBlur=3*quality;c.shadowOffsetY=2
  scoreType(i,i?y:x,0,0,51,'white',77,false,foxFace);c.restore()
 }
 const text=(s,u,w,h=24,v=81)=>type(s,u,v,h,'white',w,false,'Teko')
 const quarter=String(q).replace(/ Qtr/i,'').toUpperCase()
 const play=String(down||'').toUpperCase()
 const ordinal=(s,u)=>{
  text(s[0],u,11);text(s.slice(1,3),u+14,17,18,83)
 }
 if(/^[1-4](ST|ND|RD|TH)$/.test(quarter))ordinal(quarter,202)
 else text(quarter,210,32)
 text(clock,270,57)
 if(/^[1-4](ST|ND|RD|TH) /.test(play)){ordinal(play,329);text(play.slice(4),375,39)}
 else text(play,357,81)
 c.restore();return
 }
 const accent=['#ebc477','#dadada','#ffd54d','#ff474a','#dadada','#dadada','#ff4b57','#ffca34','#fed486'][n]
 const barY=[4,23,2,19,7,20,4,23,5][n]-23
 const scoring=typeof down==='string'&&/TOUCHDOWN|EXTRA POINT|FIELD GOAL|TWO POINTS/.test(down)
 const label=scoring?down:titles[n].toUpperCase()
 const tag=gameWeek?'WK '+gameWeek:'RBM'
 // Keep the single-strip packages flat, with the clock alongside the down.
 if(![1,2,3,4,5].includes(n)){
 poly([[203,barY],[597,barY],[586,barY+23],[214,barY+23]],'#131313f5')
 poly([[203,barY],[280,barY],[289,barY+23],[214,barY+23]],accent)
 type(tag,246,barY+12,15,'#131313',55,false,'Barlow')
 type(label,405,barY+12,17,scoring?accent:'#eeeeee',221,false,'BC')
 box(526,barY+5,1,13,'#ffffff55')
 box(537,barY+9,6,6,'#ff434c',3)
 type(window.RBMweather===2?'SNOW':window.RBMweather===1?'RAIN':'LIVE',562,barY+12,13,'white',32,false,'BC')
 }else if(n!==5&&n!==4&&n!==2&&(scoring||window.RBMweather)){
 const info=scoring?down:window.RBMweather===2?'SNOW':'RAIN'
 box(311,barY,178,23,'#12171f');box(311,barY,4,23,accent)
 type(info,402,barY+12,17,'white',158)
 }
 const period=String(q).replace(/ Qtr/i,'').toUpperCase()
 const detail=String((scoring?previous?.[6]:down)||'').toUpperCase()
 const possession=(ball===0||ball===1)?normalize(String(ball?b:a).replaceAll('.',''))+' BALL':'GAME DAY'
 // These packages use the same live clock, score reels and possession as the original feeds.
 if(campus ? feed>=18 : (n===0||n===8)){
  c.clearRect(0,-24,800,124)
  c.save()
  const state=scoring?down:detail||possession
  const clubs=[a,b].map(raw=>{
   const id=String(raw).replaceAll('.',''),code=campus?id:normalize(id)
   const row=(campus?.marks||RBMteams).find(t=>t[0]===code)
   return {code,title:(row?.[1]||code).toUpperCase(),color:row?.[3]||'#153352',logo:teams[code]?.logo}
  })
  const print=(v,x,y,s,w,ink='white',font=!campus&&(n===0||n===8)?'NBC73':'Barlow')=>type(v,x,y,s,ink,w,false,font)
  const grad=(x,y,w,h,colors)=>{
   const fill=c.createLinearGradient(x,y,x+w,y+h)
   colors.forEach((col,k)=>fill.addColorStop(k/(colors.length-1),col))
   return fill
  }
  const sheen=(x,y,w,h)=>box(x,y,w,h,grad(x,y,0,h,['#ffffff38','#ffffff04','#0001','#0005']))
  const logo=(i,cx,cy,size)=>{
   const img=clubs[i].logo
   if(!img?.naturalWidth)return print(clubs[i].code,cx,cy,22,size*.8)
   c.save();c.shadowColor='#000b';c.shadowBlur=3*quality
   if(campus&&clubs[i].title==='NOTRE DAME')c.filter='brightness(0) invert(82%) sepia(70%) saturate(750%)'
   else if(campus)c.filter='brightness(0) invert(1) drop-shadow(0 1px 1px black)'
   c.drawImage(img,cx-size/2,cy-size/2,size,size);c.restore()
  }
  function ticks(i,x,y,vertical=false){
   for(let j=-1;j<=1;j++)box(x+(vertical?0:j*24)-10,y+(vertical?j*14:0),20,5,j+1<(tos[i]??3)?'white':'#ffffff45')
  }
  function points(i,x0,y0,size,width,font='Barlow'){
   c.save();c.shadowColor='#ffffff85';c.shadowBlur=5*quality
   scoreType(i,i?y:x,x0,y0,size,'white',width,false,font);c.restore()
  }
  const spot=window.rbSpot==null?'–':50-Math.abs(window.rbSpot)
  if(campus&&feed>=20){
   const k=feed-20,white='#fff',ink='#101119',silver='#e0e5ea'
   const face=['NBC73','Archivo','Anton','Barlow',foxFace,'Saira','Anton'][k]
   const txt=(v,u,h,s,w,col=white,f=face)=>print(v,u,h,s,w,col,f)
   const downText=state.replace(/\b[1-4](ST|ND|RD|TH)\b/g,m=>m.toLowerCase()).replace(/GOAL/g,'Goal')
   const yard=String(spot).padStart(2,'0')
   const mark=(i,u,h,s)=>{
    const img=clubs[i].logo
    if(!img?.naturalWidth)return txt(clubs[i].code,u,h,17,s)
    c.save();c.filter='drop-shadow(1px 1px 0 white) drop-shadow(-1px -1px 0 white)';c.shadowBlur=2*quality;c.shadowColor='#fff'
    c.drawImage(img,u-s/2,h-s/2,s,s);c.restore()
   }
   const panel=(i,u,h,w,d,alpha=.2)=>{
    box(u,h,w,d,clubs[i].color)
    box(u,h,w,d,'rgba(0,0,0,'+alpha+')');sheen(u,h,w,d)
   }
   const arrow=(i,u,h)=>{
    if(ball===i)poly([[u-5,h-7],[u+5,h],[u-5,h+7]],'#ffcb26')
   }
   const stripe=(i,u,h)=>{for(let j=0;j<3;j++)box(u+j*24,h,19,4,j<(tos[i]??3)?white:'#ffffff40')}
   const pair=[0,1]
   if(k===0){
    box(4,-10,792,72,ink,9)
    box(421,50,373,39,clubs[1].color,8);box(421,50,373,39,'#0009',8)
    for(const i of pair){
     const u=i?448:6
     panel(i,u,-8,346,66)
     box(u,39,346,19,'#0008')
     mark(i,i?757:42,24,64)
     txt(clubs[i].title,i?628:170,21,22,181)
     points(i,i?493:307,22,44,79,face)
     stripe(i,i?452:279,55);arrow(i,i?542:256,24)
    }
    box(352,-9,96,86,grad(0,-9,0,86,['#484c50','#090a0e','#101218']),5)
    for(let j=-2;j<=2;j++){c.save();c.translate(400,14);c.rotate(j*.56);box(-3,-18,6,17,silver,3);c.restore()}
    txt(clock,400,30,22,89);txt(period,379,56,15,47);txt(yard,425,56,16,31)
    txt(downText,608,74,21,313)
   }else if(k===1){
    box(8,2,784,75,grad(0,2,0,75,['#5b5659','#151418','#07070b']),10)
    for(const i of pair){
     const u=i?481:10
     panel(i,u,5,309,69,.38)
     box(u,5,309,69,grad(u,0,309,0,i?['#08080cf5','#0000']:['#0000','#08080cf5']))
     txt(clubs[i].title,i?691:109,17,18,182)
     mark(i,i?724:76,52,46)
     points(i,i?541:259,40,45,102,face)
     stripe(i,i?508:225,68);arrow(i,i?606:194,47)
    }
    box(301,-4,198,36,ink,12);box(303,-2,194,32,grad(0,-2,0,32,[clubs[ball]?.color||'#93243f','#1a121b']),11)
    txt(downText,400,14,21,178);txt(period,342,55,17,46,'#f8cf39');txt(clock,400,55,22,68);txt(yard,459,55,17,32,'#f8cf39')
   }else if(k===2){
    for(const i of pair){
     const u=i?400:89
     panel(i,u,-10,311,69,.04)
     mark(i,i?715:85,25,114)
     txt(clubs[i].title,i?546:254,14,29,157)
     points(i,i?445:355,23,56,73,face)
     stripe(i,i?516:218,42)
     if(ball===i)box(i?401:310,53,89,7,'#ffcf35')
    }
    box(216,59,368,39,white);box(218,61,364,35,'#171719')
    txt(period,262,78,23,68);txt(clock,360,78,25,103);txt(downText,495,78,24,158)
   }else if(k===3){
    box(3,17,794,44,'#060b12',5)
    c.strokeStyle=white;c.lineWidth=2;c.beginPath();c.ellipse(23,39,14,10,0,0,7);c.stroke();c.beginPath();c.arc(23,39,7,0,7);c.fillStyle=white;c.fill()
    for(const i of pair){
     const u=i?282:42,col=i?white:'#081929'
     box(u,20,240,38,i?clubs[i].color:grad(0,20,0,38,[white,'#bbc3c9']))
     if(i)box(u,20,240,38,'#0006')
     mark(i,u+23,39,38);txt(clubs[i].title,u+117,39,21,143,col)
     scoreType(i,i?y:x,u+212,39,33,col,48,false,foxFace)
     arrow(i,u+187,39);stripe(i,u+48,55)
    }
    txt(period,547,39,18,43);txt(clock,605,39,21,64);txt(yard,659,39,19,30)
    box(680,20,114,38,silver);txt(downText,737,39,21,108,ink)
   }else if(k===4){
    for(const i of pair){
     const u=i?479:28
     panel(i,u,0,293,77,.27);box(u,0,293,22,'#0006')
     txt(clubs[i].title,i?673:127,11,20,183,white,'NBC73')
     mark(i,i?713:87,51,66)
     ticks(i,i?591:209,50,true);points(i,i?532:268,38,50,79,face)
     arrow(i,i?618:182,49)
    }
    box(321,0,158,77,grad(0,0,0,77,['#353d44','#0e141b','#262835']))
    txt(downText,400,11,20,147);txt(clock,400,39,25,133,'white','NBC73')
    txt(period,366,66,18,64);txt(yard,442,66,19,48)
   }else{
    const cw=k===6
    box(3,14,794,50,'#0c0e13',4)
    txt(cw?'CW':'TNT',34,39,cw?24:19,51,cw?'#ff6d29':white,'Archivo')
    for(const i of pair){
     const u=cw?(i?309:65):(i?467:65),w=cw?244:268
     const flip=!cw&&i,at=d=>flip?u+w-d:u+d
     panel(i,u,16,w,46,cw?.1:.32)
     mark(i,at(26),39,45)
     txt(clubs[i].title,at((w-2)/2),34,cw?20:22,w-109)
     box(at(w-25)-24,16,48,46,'#1116')
     points(i,at(w-25),39,29,43,face)
     stripe(i,at(w/2)-34,52);arrow(i,at(w-55),39)
    }
    if(cw){
     txt(period,579,39,18,46);txt(clock,635,39,23,62);box(670,16,44,46,white)
     txt(yard,692,39,23,39,'#f34c12');txt(downText,755,39,18,77)
    }else{
     txt(period,356,39,17,41);txt(clock,406,39,23,64);txt(yard,452,39,17,26)
     box(335,61,130,25,ink,5);txt(downText,400,73,18,122)
     txt('SPORTS',765,39,15,55)
    }
   }
  }else if(campus&&feed===18){
   for(const i of [0,1]){
    const left=i?400:48
    box(left,-15,352,78,clubs[i].color);sheen(left,-15,352,78)
    logo(i,i?739:61,24,116)
    print(clubs[i].title,i?573:227,17,32,191,'white','Teko')
    ticks(i,i?573:227,41)
    points(i,i?446:354,23,55,72,'Teko')
    if(ball===i)box(i?405:315,57,80,6,'#ffd443')
   }
   box(204,62,392,37,'#ddd');box(206,64,388,33,'#141418')
   print(period,259,81,22,82,'white','BC');print(clock,355,81,24,94,'white','BC')
   print(state,495,81,22,174,'white','BC')
  }else if(campus){
   for(const i of [0,1]){
    const left=i?400:5
    box(left,-5,395,93,clubs[i].color);box(left,-5,395,93,'#0006');sheen(left,-5,395,93)
    box(left,-5,395,28,'#0006')
    print(clubs[i].title,i?660:140,9,21,250)
    logo(i,i?738:62,55,79)
    print(records[i]||clubs[i].code,i?656:144,53,18,67)
    ticks(i,i?602:198,51,true);points(i,i?535:265,40,56,74)
    if(i===ball)poly([[525,86],[545,86],[535,78]].map(([x,y])=>[i?x:800-x,y]),'white')
   }
   box(316,-5,168,93,grad(0,-5,0,93,['#242b33','#090b0e']))
   print(state,400,9,19,152);print(clock,400,42,29,137)
   print(period,363,73,18,68);print(spot,440,73,18,46)
  }else{
   const curved=n===8
   const sy=curved?362:0
   c.translate(0,-24);c.scale(800/2172,124/362)
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
   // Clean edges and team colors, with a faint texture inside the panels.
   const body=new Path2D(curved?
    'M40 249 Q84 92 272 92 H1900 Q2088 92 2132 249 Z':
    'M62 276 V112 Q62 82 92 82 H2080 Q2110 82 2110 112 V276 Z')
   const bottom=curved?249:276
   const captionY=bottom+32
   box(1086,bottom,curved?1046:1024,64,grad(0,bottom,0,64,curved?['#0b233b','#174468']:['#191b26','#272731']))
   box(1086,bottom+61,curved?1046:1024,3,curved?'#94cbe5':'#6a6b77')
   c.save();c.clip(body)
   for(const i of [0,1]){
    const {code,color}=clubs[i]
    const ink=({BAL:'#40266a',PIT:'#252529',LAC:'#218fc1',NE:'#153357'})[code]||color
    const colors=i?['#101421',ink,ink,ink,code==='PIT'?'#dddde0':ink]:[ink,ink,ink,'#101421']
    box(i*1086,80,1086,200,grad(i*1086,0,1086,0,colors))
   }
   if(nbcPlate.naturalWidth){
    c.save();c.globalAlpha=.14
    c.drawImage(nbcPlate,0,sy,2172,362,0,0,2172,362);c.restore()
   }
   box(0,80,2172,200,grad(0,80,0,200,['#ffffff12','#0000','#0003']))
   if(curved){
    box(0,80,2172,85,grad(0,80,0,85,['#ffffff49','#ffffff16','#ffffff08']))
    box(0,250,2172,30,grad(0,250,0,30,['#ffffff00','#ffffff22']))
   }
   for(const u of [610,1562])box(u,88,3,185,'#ffffff40')
   c.restore();c.strokeStyle=curved?'#aac5d8':'#72717e';c.lineWidth=3;c.stroke(body)
   for(const i of [0,1]){
    const {code,logo:mark}=clubs[i]
    c.save()
    c.beginPath();c.clip(body);c.beginPath();c.rect(i?1820:60,80,291,200);c.clip()
    c.shadowColor='#000b';c.shadowBlur=3*quality
    c.shadowColor=curved?'#ffffff88':'#ffffff70';c.shadowBlur=(curved?10:9)*quality
    const size=curved?265:310
    if(mark?.naturalWidth)c.drawImage(mark,(i?1972:212)-size/2,(curved?178:180)-size/2,size,size)
    c.restore()
    const center=i?1689:481
    c.save();c.shadowColor='#000b';c.shadowBlur=4*quality
    print(code,center,curved?144:145,96,230)
    print(records[i]||'',center,curved?205:218,52,185,'#e3e8f1')
    scoreType(i,i?y:x,i?1398:767,curved?161:174,curved?145:166,'white',250,false,'NBC73')
    c.restore()
    for(let j=-1;j<=1;j++)box((curved?(i?1398:767):center)+j*76-32,curved?237:254,64,9,j+1<(tos[i]??3)?'white':'#ffffff36')
    if(ball===i)poly(i?[[1260,157],[1283,171],[1260,185]]:[[908,157],[885,171],[908,185]],'white')
   }
   c.save();c.translate(1086,174)
   c.beginPath();c.arc(0,0,curved?148:161,0,2*Math.PI)
   c.fillStyle=grad(0,-156,0,310,['#353a47','#141824','#252936']);c.fill()
   c.strokeStyle=grad(-155,0,310,0,['#676c77','#adaeba','#e5e7ed']);c.lineWidth=6;c.stroke()
   c.clip()
   if(curved)box(0,44,150,110,'#9a1832')
   for(let k=-3;k<3;k++){
    c.save();c.translate(0,-59);c.rotate((k+.5)*.49)
    c.fillStyle=curved?'#e4e6ea':'#a8acbb'
    c.fill(new Path2D('M0 -6 L-12 -55 A12 12 0 1 1 12 -55Z'));c.restore()
   }
   c.restore()
   print(clock,1085,curved?168:170,86,266)
   print(period,1028,244,49,99)
   print(curved&&typeof spot==='number'?String(spot).padStart(2,'0'):spot,1142,244,55,83)
   const caption=state.replace(/\b[1-4](ST|ND|RD|TH)\b/g,s=>s.toLowerCase())
   print(caption,1668,captionY,62,720)
   for(const d of [-1,1])for(let j=0;j<2;j++){
    const xx=1668+d*(308+j*34),yy=captionY
    poly([[xx,yy-14],[xx+18*d,yy],[xx,yy+14]],'#ffffff43')
   }

  }
  c.restore()
  return
 }
 const dark='#11141a',gold='#ffd654',urgent=/^0:0/.test(clock)?'#ff7765':'white'
 function team(i,left,width,top,h,mirror=false){
 const ab=String(i?b:a).replaceAll('.','').toUpperCase().trim()
 const code=({WAS:'WSH',JAC:'JAX'})[ab]||ab
 const {color,logo}=teams[code]||{color:'#28364b'}
 const pos=k=>left+width*(mirror?1-k:k)
 c.save();c.beginPath();c.rect(left,top,width,h);c.clip()
 box(left,top,width,h,color)
 if(logo?.naturalWidth){
 c.save();c.globalAlpha=.14
 c.drawImage(logo,pos(.42)-h*1.14,top-h*.58,h*2.28,h*2.28);c.restore()
 }
 if(ball===i){
 box(left,top,width,3,accent)
 for(let j=0;j<3;j++){
 const x=pos(.66-j*.032),dir=mirror?-1:1
 poly([[x,top+5],[x+dir*4,top+9],[x,top+13],[x-dir*3,top+13],[x+dir,top+9],[x-dir*3,top+5]],accent)
 }
 }
 const g=c.createLinearGradient(0,top,0,top+h)
 g.addColorStop(0,'#ffffff31');g.addColorStop(.45,'#ffffff00');g.addColorStop(1,'#0006')
 box(left,top,width,h,g)
 const sz=Math.min(h*.96,width*.30)
 const glow=c.createRadialGradient(pos(.16),top+h/2,0,pos(.16),top+h/2,h*.68)
 glow.addColorStop(0,'#ffffff58');glow.addColorStop(1,'#ffffff00')
 box(left,top,width,h,glow)
 box(left,top,width,1,'#ffffff66')
 box(left,top+h-2,width,2,'#0005')
 box(pos(.676),top+5,1,h-10,'#ffffff35')
 if(logo?.naturalWidth){c.save();c.filter="drop-shadow(0px 2px 2px #0009)";c.drawImage(logo,pos(.16)-sz/2,top+(h-sz)/2,sz,sz);c.restore()}
 box(pos(.84)-width*.16,top,width*.32,h,n===2?'#0005':'#1313134d')
 c.shadowColor='#000a';c.shadowBlur=4
 type(code,pos(.495),top+h*.36,h*.45,'white',width*.335,n===2)
 type(records[i]||'',pos(.495),top+h*.746,h*.244,'#fff',width*.32,false,'BC')
 scoreType(i,i?y:x,pos(.84),top+h*.49,h*.72,'white',width*.285,n===2)
 c.shadowBlur=0
 if(tos[i]!=null)for(let j=0;j<3;j++)box(pos(.84)-21+j*15,top+h-6,12,4,j<tos[i]?accent:'#ffffff40')
 if(ball===i&&football.naturalWidth){
  c.save();c.translate(pos(.308),top+h*.76);c.rotate(.38)
  c.filter='drop-shadow(0px 1px 1px #000)';c.drawImage(football,-11,-11,22,22);c.restore()
 }
 c.restore()
 }
 function timer(x,y,w,size){
 type(period,x-w*.29,y,size*.77,'#eeeeee',w*.37)
 box(x-w*.06,y-10,1,20,'#ffffff50')
 type(clock,x+w*.21,y,size,urgent,w*.48,false,'BC')
 }
 // ESPN strip with team-colored ends and a two-level center clock.
 function espn(state){
 c.save()
 c.clearRect(0,-24,800,124)
 const grad=(x1,y1,x2,y2,colors)=>{
 const g=c.createLinearGradient(x1,y1,x2,y2)
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
 return g
 }

 const glow=(color,radius)=>{c.shadowColor=color;c.shadowBlur=radius*quality}
 glow('#0009',4)
 box(5,8,790,84,'#000',10)
 glow('transparent',0)
 c.save()
 box(7,10,786,79,'#000',9);c.clip()
 const lights=[]
 let downFill="#000",downInk="white"
 for(const i of [0,1]){
 const key=String(i?b:a).replaceAll('.','').toUpperCase().trim()
 const code=campus?key:({WAS:'WSH',JAC:'JAX'})[key]||key
 const logo=teams[code]?.logo
 const team=RBMteams.find(row=>row[0]===code)
 const color=team?.[3]||teams[code]?.color||'#444'
 // Lift dark team colors into a visible halo without changing the white digits.
 const channels=hex=>hex.match(/[a-f0-9]{2}/gi)?.slice(0,3).map(v=>parseInt(v,16))||[180,180,180]
 let rgb=channels(color)
 if(ball===i){
 downFill=Math.max(...rgb)<32 ? team?.[4]||color : color
 const [r,g,b]=channels(downFill)
 if(.299*r+.587*g+.114*b>155)downInk="#111"
 }
 if(Math.max(...rgb)<60)rgb=channels(team?.[4]||'#dddddd')
 const peak=Math.max(...rgb,1)
 const light='rgb('+rgb.map(v=>Math.round(32+223*v/peak)).join(',')+')'
 lights.push(light)
 c.save()
 const at=u=>i?800-u:u
 // Keep the panel black and cast light inward from outside its clipped edge.
 glow(light,30)
 box(i?793:-5,10,12,80,light)
 glow('transparent',0)
 if(logo?.naturalWidth){
 c.save();glow(light,16);c.filter='drop-shadow(1px 0 1px white) drop-shadow(-1px 0 1px white)'
 c.drawImage(logo,at(89)-58,-9,116,116);c.restore()
 }else type(code,at(89),48,31,'white',116)
 c.save()
 glow('#ffffffcc',13)
 scoreType(i,i?y:x,at(246),43,54,'white',83,false,'Barlow')
 glow('#ffffffaa',5)
 scoreType(i,i?y:x,at(246),43,54,'white',83,false,'Barlow');c.restore()
 if(tos[i]!=null)for(let j=0;j<3;j++){
 glow('transparent',0)
 const u=at(246)+23*(j-1)
 poly([[u-6,75],[u+8,75],[u+6,81],[u-8,81]],j<tos[i]?'white':'#ffffff36')
 }
 c.restore()
 }
 const panel=[[299,10],[501,10],[491,40],[309,40]]
 glow(lights[ball]||'transparent',10)
 poly(panel,downFill)
 c.restore()
 // Clip each rim glow to its own half, independent of possession.
 for(const side of [0,1]){
 c.save()
 c.beginPath();c.rect(side*400,-24,400,124);c.clip()
 // Fade the stroke and its shadow into the black base before midfield.
 const rim=c.createLinearGradient(side?793:7,0,side?485:315,0)
 rim.addColorStop(0,lights[side])
 rim.addColorStop(.25,lights[side])
 rim.addColorStop(1,'transparent')
 c.strokeStyle=rim;c.lineWidth=2.5
 glow(lights[side],8)
 c.beginPath();c.roundRect(7,10,786,79,9);c.stroke()
 c.restore()
 }
 if(ball===0||ball===1){
 const x=ball===0?246:554
 c.save()
 glow('#fff',3)
 box(x-54,10,108,4,grad(x-54,0,x+54,0,['#fff0','white','#fff0']))
 poly([[x-20,11],[x+20,11],[x,20]],'white')
 c.restore()
 }
 glow(lights[ball]||'transparent',6)
 type(state.replace(/\b[1-4](ST|ND|RD|TH)\b/g,m=>m.toLowerCase()),400,25,23,downInk,172,false,'Barlow')
 glow('#0009',4)
 box(308,45,184,40,'#444',20)
 box(310,47,180,36,'#000',18)
 glow('transparent',0)
 type(period,343,65,18,'white',42,false,'Barlow')
 type(clock,406,65,25,'white',77,false,'Barlow')
 type(window.rbSpot==null?'–':50-Math.abs(window.rbSpot),463,65,19,'white',31,false,'Barlow')
 c.restore()
 }
 // Pixlr templates, measured in the original 1920 x 1080 document coordinates.
 function broadcast(fox,state){
 const clubs=[a,b].map(raw=>{
 const key=String(raw).replaceAll('.','').trim().toUpperCase()
 const code=campus?key:({WAS:'WSH',JAC:'JAX'})[key]||key
 return {code,color:RBMteams.find(row=>row[0]===code)?.[3]||teams[code]?.color||'#333',logo:teams[code]?.logo}
 })
 c.save()
 if(fox){c.translate(400,1);c.scale(.8,.8);c.translate(-960,-935)}
 else{
 c.translate(400,59);c.scale(.64,.64);c.translate(-960,-970)
 const {x,y,w,h}=window.rbmPxz[1].stack[2].rect
 c.beginPath();c.roundRect(x,y,w,h,8);c.clip()
 }
 // Render original Pixlr stack in document order. Only matchup fields change.
 const layers=window.rbmPxz[fox?0:1].stack
 const quarter=period.match(/^(\d+)(ST|ND|RD|TH)?/)
 const fields={12:clock,13:quarter ? quarter[1]+(['','st','nd','rd','th'][quarter[1]]||'') : period,16:window.rbSpot==null?'–':50-Math.abs(window.rbSpot),17:x,18:y,19:state===possession?'':state.replace(/\b[1-4](?:ST|ND|RD|TH)\b/gi,s=>s.toLowerCase()).replace(/\bGOAL\b/g,'Goal')}
 function tint(color,k){
 return 'rgb('+color.match(/[a-f0-9]{2}/gi).slice(0,3).map(v=>Math.round(parseInt(v,16)*k)).join(',')+')'
 }
 // Carry each main fill all the way under its slanted Pixlr border layers.
 if(fox)for(const [idx,left,right] of [[0,6,5],[11,13,14]]){
 const edge=(id,y)=>{
 const {x,w,r,h,y:top}=layers[id].rect
 return x+w/2+(top+h/2-y)*Math.tan(r*Math.PI/180)
 }
 const stops=layers[idx].format.fill.value.stops
 const grad=c.createLinearGradient(0,939,0,1009)
 const color=clubs[idx===0?0:1].color
 for(const stop of stops)grad.addColorStop(stop.position,tint(color,stop.position ? (idx===0 ? .56 : .27) : 1.08))
 // Join all four outline layers as one continuous band around the inset fill.
 const band=layers[left].rect.w
 const panel=(pad,fill)=>{
 const t=935+pad,b=1012-pad,d=pad-band/2
 poly([[edge(left,t)+d,t],[edge(right,t)-d,t],[edge(right,b)-d,b],[edge(left,b)+d,b]],fill)
 }
 panel(0,color)
 panel(band,grad)
 }
 layers.forEach(({type:kind,rect,format,visible,opacity,content},i)=>{
 if(!visible||(fox?(i>=20||i<17&&kind==='shape'):[5,7,8,14,20].includes(i)))return
 const {x:l,y:t,w,h,r}=rect
 c.save();c.globalAlpha=opacity
 c.translate(l+w/2,t+h/2);c.rotate(r*Math.PI/180)
 if(kind==='image'){
 const mark=fox?(i===3?clubs[0]:clubs[1]).logo:i===15?pxzMark:clubs[i===9?0:1].logo
 if(mark?.naturalWidth){
 if(fox){
 c.translate(i===3?46:-56,974-t-h/2)
 const edge=clubs[i===3?0:1].color
 const scale=Math.max(166/mark.naturalWidth,h/mark.naturalHeight)
 const mw=mark.naturalWidth*scale,mh=mark.naturalHeight*scale
 c.beginPath();c.moveTo(-71,-31);c.lineTo(83,-31);c.lineTo(71,31);c.lineTo(-83,31);c.closePath();c.clip()
 c.filter=`drop-shadow(1px 0 white) drop-shadow(-1px 0 white) drop-shadow(0 1px white) drop-shadow(0 -1px white) drop-shadow(0 0 2px ${edge})`
 c.drawImage(mark,-mw/2,-mh/2,mw,mh)
 }else if(i===15){
 c.filter='grayscale(1) brightness(2)'
 c.drawImage(mark,-w/2+2,-h/2+2,w-4,h-4)
 }
 else{
 const size=105
 c.translate((i===9?620:1300)-l-w/2,967-t-h/2)
 c.beginPath();c.rect(-69,-55,138,110);c.clip()
 c.filter='drop-shadow(1px 1px 1px white) drop-shadow(-1px -1px 1px white)'
 c.drawImage(mark,-size/2,-size/2,size,size)
 }
 }
 }else if(kind==='text'){
 const score=i===17||i===18
 const ink=typeof format.fill.value==='string'?format.fill.value:'white'
 const cx=({13:869,17:749,18:1171})[i]??(l+w/2)
 const cy=score?970:i===19?937:996
 const width=score?96:i===19?266:i===13?89:w
 scoreType(score?i-17:-1,fields[i],cx-l-w/2,cy-t-h/2,i===13?39:format.size,ink,width,false,cbsFonts.get(format.font.content))
 }else{
 const v=format.fill.value
 let fill=v
 if(typeof v==='object'){
 const angle=v.direction*Math.PI/180
 const dx=Math.sin(angle)*w/2,dy=Math.cos(angle)*h/2
 fill=c.createLinearGradient(-dx,-dy,dx,dy)
 for(const stop of v.stops){
 const panel=!fox&&(i===4||i===6)
 fill.addColorStop(stop.position,panel?tint(clubs[i===4?0:1].color,stop.position ? .68 : .94):stop.color)
 }
 }else if(!fox&&i===3)fill=tint(clubs[ball]?.color||'#333333',.68)

 c.fillStyle=fill
 if(format.variant==='path'){
 c.translate(-w/2,-h/2);c.scale(w/100,h/100);c.fill(new Path2D(content))
 }else box(-w/2,-h/2,w,h,fill,format.radii||0)
 }
 c.restore()
 })
 if(fox){
 for(let side=0;side<2;side++){
 c.save()
 c.translate(side?1273:670,947)
 c.transform(1,0,-.19,1,0,0)
 c.beginPath();c.rect(-5,0,10,55);c.clip()
 for(let j=0;j<3;j++){box(-3.5,j*19,7,16,j<(tos[side]??3)?'white':'#ffffff35')}
 c.restore()
 }
 if(ball===0||ball===1){
 c.fillStyle='white';c.beginPath();c.arc(ball?1071:858,974,5,0,Math.PI*2);c.fill()
 }
 for(const [value,left,width,size] of [[x,908,79,54],[y,1022,79,54],[period,719,110,31],[clock,880,155,33],[state===possession?'':state,1125,260,31]]){
 scoreType(size>40?(left===908?0:1):-1,value,left,size>40?974:1034,size,'white',width,false,size>40?foxFace:foxStrip)
 }
 }
 if(!fox)for(const i of [0,1]){
  if(tos[i]==null)continue
  for(let j=0;j<3;j++)box((i?1134:712)+j*27,1008,21,5,j<tos[i]?'white':'#ffffff40')
 }
 if(!fox&&(ball===0||ball===1)&&football.naturalWidth){
 c.drawImage(football,ball?1223:674,994,23,23)
 }
 c.restore()
 }
 if(campus){
 c.clearRect(0,-24,800,124)
 const feeds=[
 ['ABC SATURDAY NIGHT',0,'#f2d18d'],['FOX BIG NOON',1,'#ffdc55'],['ESPN CFB',2,'#ffce50'],
 ['CBS SPORTS',3,'#e9edef'],['NBC BIG TEN',4,'#f4ca74'],['FS1',5,'#e6eaee'],
 ['SEC NETWORK',6,'#ffcf32'],['ACC NETWORK',3,'#e8e9ec'],['BIG TEN NETWORK',1,'#eaeaea'],
 ['ESPN2',5,'#efefef'],['ESPNU',2,'#e9e5dc'],['THE CW',4,'#ff9745'],
 ['CBS SPORTS NET',6,'#d6dade'],['TNT SPORTS',4,'#f4f4f4'],['ESPN+',5,'#ffc646'],
 ['PEACOCK',3,'#f5ce86'],['FS2',2,'#dedede'],['ABC PRIME',0,'#ddd']]
 const [headline,mode,metal]=postseason?['COLLEGE PLAYOFF',0,'#e7c578']:feeds[feed]||feeds[0]
 const spot=window.rbSpot,red=spot!=null&&spot>=30

 const ink='#0b0e14',line=red?'#ff594c':metal
 const yard=spot==null?'LIVE':spot===0?'MIDFIELD':(spot<0?'OWN ':'OPP ')+(50-Math.abs(spot))

 const state=scoring?label:detail||possession
 function panel(i,start,width,y0,h,flip=false){
 const key=String(i?b:a).replaceAll('.','').trim().toUpperCase()
 const club=campus.marks.find(row=>row[0]===key)
 const mark=teams[key]?.logo,col=club?.[3]||ink
 const at=t=>start+width*(flip?1-t:t)
 c.save();c.beginPath();c.rect(start,y0,width,h);c.clip()
 box(start,y0,width,h,col)
 const shade=c.createLinearGradient(at(0),0,at(1),0)
 shade.addColorStop(0,'#0009');shade.addColorStop(.64,'#0002');shade.addColorStop(1,'#0009')
 box(start,y0,width,h,shade)
 const cy=y0+h/2
 for(let j=0;j<3;j++){
 const l=at(.58+j*.035),d=flip?-1:1
 poly([[l, y0],[l+5*d,y0],[l-11*d,y0+h],[l-16*d,y0+h]],'#ffffff18')
 }
 const edge=at(.745)
 box(flip?start:edge,y0,width*.255,h,mode===1?'#131313':'#131313bb')
 box(edge,y0,1,h,'#ffffff66')
 if(mark?.naturalWidth){
 const size=Math.min(h*.96,width*.26)
 c.save();c.filter='drop-shadow(1px 0 white) drop-shadow(-1px 0 white) drop-shadow(0 1px white) drop-shadow(0 -1px white)'
 c.drawImage(mark,at(.145)-size/2,cy-size/2,size,size);c.restore()
 }
 const title=club?.[1]?.toUpperCase()||key
 c.shadowColor='#000';c.shadowBlur=3
 type(title.length>10?key:title,at(.504),cy-h*.12,h*.41,'white',width*.414,mode===1,'BC')
 type(records[i]||key,at(.504),cy+h*.222,h*.23,'white',width*.32,false,'Barlow')
 scoreType(i,i?y:x,at(.87),cy-2,h*.685,'white',width*.223,mode===1,'BC')
 c.shadowBlur=0
 if(tos[i]!=null)for(let j=0;j<3;j++)box(at(.87)-22+j*16,y0+h-7,13,4,j<tos[i]?metal:'#ffffff38')
 if(ball===i){
 box(start,y0,width,3,line)
 if(football.naturalWidth)c.drawImage(football,at(.32)-11,cy+h*.21-11,22,22)
 }
 c.restore()
 }
 if(mode===0){
 box(2,2,796,72,ink)
 panel(0,4,309,5,66);panel(1,487,309,5,66,true)
 box(313,5,174,66,'#242424')
 for(const l of [312,486])box(l,2,2,72,metal)
 timer(400,38,164,31)
 poly([[318,-22],[482,-22],[468,5],[332,5]],ink)
 type(headline,400,-9,16,metal,145,true,'BC')
 box(2,71,796,3,line)
 poly([[170,74],[630,74],[614,99],[186,99]],ink)
 type(tag,237,86,16,metal,87)
 type(state,400,86,19,'white',209,false,'Barlow')
 type(yard,556,86,17,metal,90)
 }else if(mode===1){
 box(3,-18,481,112,ink,5)
 panel(0,6,284,-15,51);panel(1,6,284,39,51)
 box(290,-15,4,105,line)
 type(headline,388,-1,18,metal,165,true,'Barlow')
 timer(388,31,170,31)
 poly([[294,54],[480,54],[480,90],[294,90]],line)
 type(state,387,72,21,ink,177,true,'BC')
 box(484,54,100,36,ink)
 type(yard,534,72,18,'white',92)
 }else if(mode===2){
 box(35,-17,730,104,ink)
 box(35,-17,730,4,metal)
 type(headline,174,-3,18,metal,258,true,'BC')
 type(tag+'  /  '+yard,624,-3,16,'white',260,false,'BC')
 panel(0,38,265,12,52);panel(1,497,265,12,52,true)
 box(303,12,194,52,'#20252e')
 timer(400,38,180,29)
 box(35,67,730,21,metal)
 type(state,400,77,19,ink,650,true,'BC')
 }else if(mode===3){
 box(26,0,748,64,ink)
 panel(0,28,293,2,60);panel(1,479,293,2,60,true)
 timer(400,32,150,28)
 box(85,64,630,30,ink)
 box(85,64,152,30,metal)
 type(headline,161,79,17,ink,140,true,'Barlow')
 type(state,400,79,21,'white',290)
 type(yard,641,79,18,line,122)
 }else if(mode===4){
 box(72,-16,656,109,ink,4)
 box(72,-16,656,3,metal)
 type(headline,400,-1,16,metal,265,true,'Barlow')
 type(tag,132,-1,15,'white',95)
 type(yard,664,-1,16,'white',118)
 panel(0,75,322,12,48);panel(1,403,322,12,48,true)
 timer(238,76,160,23)
 box(399,63,2,24,metal)
 type(state,556,76,19,line,265,false,'Barlow')
 }else if(mode===5){
 box(3,10,794,64,ink)
 box(3,10,102,64,metal)
 type(headline,54,42,22,ink,90,true,'BC')
 panel(0,105,205,10,64);panel(1,312,205,10,64)
 timer(585,42,130,24)
 box(654,10,143,64,line)
 type(state,725,42,21,ink,132,true,'BC')
 box(517,74,280,24,ink)
 type(tag+'    /    '+yard,657,86,16,'white',254)
 }else if(mode===6){
 box(164,-21,472,118,ink,6)
 panel(0,168,246,-17,53);panel(1,168,246,40,53)
 type(headline,524,0,17,metal,200,true,'Barlow')
 timer(522,32,173,30)
 box(416,55,216,38,line)
 type(state,524,74,22,ink,198)
 box(636,55,104,38,ink);type(yard,688,74,17,'white',90)
 }else{
 box(2,5,796,69,ink)
 panel(0,4,245,8,63);panel(1,251,245,8,63)
 timer(569,40,139,27)
 poly([[652,8],[795,8],[795,71],[634,71]],line)
 type(state,719,40,22,ink,134,false,'BC')
 poly([[2,-20],[253,-20],[238,5],[2,5]],ink)
 box(2,-20,6,25,'#ff3541')
 type(headline+'   /   '+tag,124,-7,16,'white',218,true,'BC')
 box(652,-20,146,25,ink)
 type(yard,725,-7,17,metal,135)
 }
 if(red&&!scoring){
 const left=mode===1?484:mode===2?501:mode===4?690:657
 box(left,mode===1?20:mode===4?65:-20,100,25,'#bb1726')
 type('RED ZONE',left+50,mode===1?32:mode===4?77:-8,16,'white',90,true,'BC')
 }
 return
 }
 if(n===0){
 // Curved team wings and a silver rail around the clock.
 c.save();c.beginPath();c.roundRect(34,2,732,65,[10,10,62,62]);c.clip()
 box(34,2,732,65,'#eeeeee')
 team(0,47,273,10,57);team(1,480,273,10,57,true)
 for(const [l,r] of [[34,47],[753,766]])box(l,10,r-l,57,'#131313')
 c.restore()
 poly([[294,8],[506,8],[486,65],[314,65]],'#131313')
 poly([[298,8],[502,8],[483,62],[317,62]],'#242424')
 ;['#f4a825','#fa4d25','#c82963','#735ab7','#21aeed','#40bc60'].forEach((col,i)=>{
 c.save();c.translate(376,27);c.rotate((i-2.5)*.53);box(-2.8,-14,5.6,13,col,3);c.restore()})
 type('NBC  SNF',423,20,14,'white',68,false,'Barlow');timer(400,46,136,26)
 box(296,64,208,31,'#131313',10);box(314,64,172,2,'#d3b572')
 type(detail||possession,400,80,19,'white',181)
 }else if(n===1||n===2){
 broadcast(n===2,detail||possession)
 }else if(n===3){
 espn(scoring?down:detail||possession)
 }else if(n===4){
 // Thursday night strip, mirrored team wings around the two-tier clock.
 c.save()
 c.translate(-9,-28);c.scale(1.4,1.4)
 const grad=(x,y,u,v,colors)=>{
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 }
 const rim=grad(0,26,0,83,['#e1e4e9','#585b65','#edeff8','#737783','#252632','#bbbcc4'])
 const shell=new Path2D('M15 28 Q293 24 574 28 C567 48 554 67 532 80 Q294 85 54 80 C35 67 21 48 15 28Z')
 c.shadowColor='#000';c.shadowBlur=4*quality;c.shadowOffsetY=2
 c.fillStyle='#151521';c.fill(shell);c.shadowBlur=0;c.shadowOffsetY=0
 c.strokeStyle=rim;c.lineWidth=2;c.stroke(shell);c.clip(shell)
 box(15,27,560,56,grad(0,27,0,83,['#10101a','#343340','#090912','#262634','#08080e']))
 for(const i of [0,1]){
  const code=normalize(String(i?b:a).replaceAll('.',''))
  const club=teams[code],color=({NE:'#dc0014',BUF:'#0639a2'})[code]||club?.color||'#293950'
  c.save()
  if(i){c.translate(589,0);c.scale(-1,1)}
  const wing=new Path2D('M14 27 L194 27 Q200 54 214 80 L14 80Z')
  c.clip(wing);box(14,27,200,54,color)
  box(14,27,200,54,grad(114,33,201,57,['#0009','#0001','#ffffff16','#0002','#0008']))
  c.save()
  const panel=new Path2D('M13 28 L111 28 Q116 55 130 79 L13 79Z')
  c.shadowColor='#000';c.shadowBlur=5*quality;c.fillStyle=code==='NE'?'#101933':code==='BUF'?'#fff':color;c.fill(panel)
  c.shadowBlur=0;c.clip(panel)
  if(i){c.translate(144,0);c.scale(-1,1)}
  if(club?.logo.naturalWidth){
   if(code!=='BUF'&&code!=='NE'){c.shadowColor='white';c.shadowBlur=3*quality}
   c.drawImage(club.logo,i?9:17,-3,112,112)
  }else type(code,72,53,22,'white',64,false,'Barlow')
  c.restore()
  poly([[98,65],[123,65],[130,79],[93,79]],'#f0f1fae6')
  box(15,27,200,53,grad(0,27,0,80,['#ffffff35','#ffffff00','#0000','#0001','#0003']))
  c.restore()
  const at=u=>i?589-u:u
  c.save()
  if(i){c.translate(589,0);c.scale(-1,1)}
  const rail=new Path2D('M193 28 Q200 56 214 79')
  for(let j=0;j<3;j++){
   c.setLineDash([15,45]);c.lineDashOffset=-j*18
   c.lineWidth=3;c.strokeStyle=j<(tos[i]??3)?'#fff':'#535668';c.stroke(rail)
  }
  c.restore()
  type(records[i]||code,at(112),72,12,'#192849',25,false,'Barlow')
  c.save();c.shadowColor='#0009';c.shadowBlur=4*quality
  scoreType(i,i?y:x,at(159),53,47,'white',65,false,'Barlow');c.restore()
  if(ball===i)box(at(159)-19,28,38,2,'#fff')
 }
 c.fillStyle=grad(0,27,0,58,['#999fad','#fff','#e8ecf7','#d5deef'])
 c.fill(new Path2D('M245 27 H391 Q387 44 381 58 H256 Q249 44 245 27Z'))
 type('TNF',226,44,25,'#ecedf4',37,true,'Barlow')
 const text=(scoring?down:detail||possession).replace(/\b[1-4](ST|ND|RD|TH)\b/g,m=>m.toLowerCase())
 type(text,318,43,23,'#102b59',114,false,'Barlow')
 type(period.toLowerCase(),236,69,16,'white',34,false,'Barlow')
 type(clock,295,69,21,'white',66,false,'Barlow')
 type(window.rbSpot==null?'–':50-Math.abs(window.rbSpot),351,69,18,'#e3e6ef',31,false,'Barlow')
 c.restore()
 }else if(n===5){
 // Netflix: a shallow curved lower edge and a dark central clock face.
 c.save()
 const shell=new Path2D('M17 3 H783 Q795 3 795 15 V85 Q795 95 783 94 Q400 58 17 94 Q5 95 5 85 V15 Q5 3 17 3Z')
 c.shadowColor='#000';c.shadowBlur=6*quality;c.shadowOffsetY=2
 c.fillStyle='#10151d';c.fill(shell);c.shadowBlur=0;c.shadowOffsetY=0
 c.strokeStyle='#b1b4b7';c.lineWidth=2;c.stroke(shell);c.clip(shell)
 for(const side of [0,1]){
  const code=normalize(String(side?b:a).replaceAll('.',''))
  const club=teams[code]
  c.save()
  if(side){c.translate(800,0);c.scale(-1,1)}
  box(5,4,286,92,club?.color||'#263c55')
  const shade=c.createLinearGradient(0,4,0,90)
  shade.addColorStop(0,'#ffffff20');shade.addColorStop(.45,'#0009');shade.addColorStop(1,'#0000')
  box(5,4,286,92,shade)
  for(let j=0;j<3;j++){
   const u=158+j*37
   c.strokeStyle=j<(tos[side]??3)?'#fff':'#ffffff4a';c.lineWidth=3
   c.beginPath();c.moveTo(u,77-j*2);c.lineTo(u+33,75-j*2);c.stroke()
  }
  c.restore()
  c.save()
  c.beginPath();c.rect(side?655:5,4,140,90);c.clip()
  c.shadowColor='#000';c.shadowBlur=4*quality
  if(club?.logo.naturalWidth)c.drawImage(netflixMark(code,club),side?641:-5,-34,164,164)
  c.restore()
  scoreType(side,side?y:x,side?586:214,40,58,'#fff',99,false,'Barlow')
  if(ball===side){
   const u=side?519:281
   c.save();c.shadowColor='white';c.shadowBlur=7*quality
   poly([[u,34],[u,47],[u+(side?14:-14),40]],'white');c.restore()
  }
 }
 c.restore()
 const center=new Path2D('M289 4 H511 V92 Q400 78 289 92 Z')
 const slate=c.createLinearGradient(0,4,0,92)
 slate.addColorStop(0,'#11171e');slate.addColorStop(1,'#293347')
 c.fillStyle=slate;c.fill(center)
 type(scoring?down:detail||possession,400,23,27,'white',202,false,'Barlow')
 type(period,321,61,20,'#ddd',47,false,'Barlow')
 type(clock,398,60,35,'white',109,false,'Barlow')
 type(window.rbSpot==null?'–':50-Math.abs(window.rbSpot),476,61,21,'#ddd',35,false,'Barlow')
 }else if(n===6){
 box(124,4,552,61,'#52040e',9)
 team(0,127,218,7,55);team(1,455,218,7,55,true)
 const red=c.createLinearGradient(0,6,0,62);red.addColorStop(0,'#ff404c');red.addColorStop(1,'#9e0017')
 poly([[331,5],[469,5],[453,64],[347,64]],red)
 type('RED',400,22,24,'white',90,true);type('ZONE',400,48,26,'white',90,true)
 box(195,64,410,32,'#242424',5);timer(280,80,143,22)
 box(365,68,2,24,'#ff3647');type(detail||possession,486,80,21,'white',212,true)
 }else if(n===7){
 box(21,23,758,55,'#0b0b0b',3)
 box(21,23,68,55,'#e72625',4)
 type('ABC',55,50,22,'white',60,false,'Barlow')
 team(0,89,185,23,55);team(1,274,185,23,55)
 timer(532,50,136,26)
 box(607,23,172,55,'#ffcc39')
 type(detail||possession,693,50,23,'#171515',155,true)
 box(21,79,758,2,'#f0c973')
 }else{
 const metal=c.createLinearGradient(0,0,0,97)
 ;['#fff5ce','#c69341','#ffeaad','#92622a'].forEach((v,i)=>metal.addColorStop(i/3,v))
 poly([[45,5],[755,5],[727,68],[73,68]],metal)
 c.save();c.beginPath();c.moveTo(51,9);c.lineTo(749,9);c.lineTo(725,64);c.lineTo(75,64);c.clip()
 team(0,66,249,9,55);team(1,485,249,9,55,true);c.restore()
 poly([[298,9],[502,9],[484,65],[316,65]],'#131313')
 type('RETRO BOWL',400,22,17,gold,145,false,'Barlow')
 timer(400,48,145,26)
 poly([[266,66],[534,66],[515,96],[285,96]],metal)
 type(detail||possession,400,81,20,'#14111d',205)

 }
}
// Keep the scoreboard separate to avoid GPU state queries and texture uploads.
const football=new Image()
football.onload=()=>logos++
football.src='football.png'

let pending=null
function resume(){window.rbReplayPending=false;window.rbReplayActive=false}
tex.id='gameScore'
tex.hidden=true
document.body.append(tex)
const scoreName=document.createElement('div')
scoreName.id='scoreName';scoreName.hidden=true;document.body.append(scoreName)
window.RBMresultLogo=code=>teams[normalize(code)]?.logo
function showScorer(code,name,now){
 tdAt=scoredAt=now;until=0
 const logo=window.RBMresultLogo(code)
 scoreName.replaceChildren(...(logo?[logo.cloneNode()]:[]),name||'')
}
window.RBMtouchdown=(code,name)=>{
 const now=performance.now()
 if(now-tdAt<1000)return
 tdTeam=normalize(code.replaceAll('.',''));showScorer(tdTeam,name,now);pending=tdTeam
 window.rbReplayPending=true;window.rbCut=now+170
}

let tdTeam="",tdAt=-5000,previous,headline='',until=0
window.RBMscore=(...args)=>{
 const now=performance.now()
 if(previous&&args[0]===previous[0]&&args[1]===previous[1]){
 for(let i=0;i<2;i++){
 const points=Number(args[i+2])-Number(previous[i+2])
 const event=points===2&&window.rbNotice?.label==='SAFETY'&&rbNotice.end>now?'SAFETY':({1:'EXTRA POINT',2:'TWO POINTS',3:'FIELD GOAL'})[points]
 if(points>0){oldScores[i]=previous[i+2];scoreTimes[i]=scoredAt=now}
 if(points>=6&&points<=8){
 const teamCode=normalize(String(args[i]).replaceAll('.',''))
 if(pending!==teamCode||now-tdAt>4200)showScorer(teamCode,'',now)
 pending=null
 }
 if(event){headline=args[i].replaceAll('.','')+'  '+event;until=now+3200}
 }
 }else {until=0;if(!pending)tdAt=-5000}
 previous=args.slice()
 if(now<until)args[6]=headline
 else if(window.rbHighlight&&now-rbHighlight.time<1050)args[6]=rbHighlight.title
 frame=args
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
window.RBMpresent=()=>{
 if(window.rbUserPaused)return;
 const time=performance.now()
 if(!frame&&previous&&time-scoredAt<3600&&time-lastField<250)frame=previous.slice()
 season17.match(!!frame||!!window.rbReplayActive)
 updateCallButton(!!frame)
 document.documentElement.classList.toggle('rbMatch',!!frame||!!window.rbReplayActive)
 scoreName.hidden=!frame||performance.now()-tdAt>=4200
 tex.hidden=!frame
 if(!frame)return
 const now=performance.now()
 tex.classList.remove('high')
 if(window.rbReplayActive)frame[6]='INSTANT REPLAY'
 const notice=window.rbNotice?.end>now?rbNotice:null;const age=now-scoredAt
 clockPulse=age<2100&&!reducedMotion.matches?Math.sin(Math.PI*Math.floor(age/35)/60):0
 for(const side of [0,1]){
  const u=Math.floor((now-scoreTimes[side])/20)/140
  roll[side]=1-Math.pow(1-Math.min(1,u*1.55),1.65)
  pulses[side]=u>=1||reducedMotion.matches?0:Math.sin(Math.PI*u)**.65
 }
 const id=JSON.stringify([n,feed,campus?.id,logos,notice,window.rbSpot,window.RBMweather,frame,clockPulse,pulses,roll]),dirty=key!==id
 if(dirty){tex.classList.toggle("compactFeed",!campus&&(n===1||n===2));paint(frame);if(notice&&scoreName.hidden&&age>2800)bulletin(notice)}
 frame=null
 key=id
}
})()
