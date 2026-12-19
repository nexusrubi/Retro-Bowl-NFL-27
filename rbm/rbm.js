(()=>{
const screen=document.querySelector('#canvas'),chip=document.querySelector('#tv'),names=['NBC • SNF','CBS','FOX','ESPN • MNF','Prime • TNF','NFL Network','RedZone','ABC','Retro Bowl']
let n=0,hide,frame,key,logos=0

function show(){chip.hidden=false;chip.textContent=fixture?names[n]:'RBM';clearTimeout(hide);hide=setTimeout(()=>chip.hidden=true,2400)}

async function full(){
 try{
 if(document.fullscreenElement||document.webkitFullscreenElement){
 await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
 }else{
 const root=document.documentElement
 await (root.requestFullscreen||root.webkitRequestFullscreen).call(root,{navigationUI:'hide'})
 if(matchMedia('(pointer:coarse)').matches)await window.screen.orientation?.lock?.('landscape')
 }
 }catch{ /* Orientation lock and browser fullscreen are optional on mobile. */ }
}
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,()=>{
 document.querySelector('#full').textContent=document.fullscreenElement||document.webkitFullscreenElement?'Exit fullscreen':'⛶ Fullscreen'
 requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')))
})
const titles=['Sunday Night Football','NFL on CBS','NFL on FOX','Monday Night Football','Thursday Night Football','NFL Network','RedZone','ABC Primetime','Retro Bowl Championship']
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
const slots={"1-DAL-PHI": "THU", "1-KC-LAC": "FRI", "1-TB-ATL": "SUN", "1-CIN-CLE": "SUN", "1-MIA-IND": "SUN", "1-CAR-JAX": "SUN", "1-LV-NE": "SUN", "1-ARI-NO": "SUN", "1-PIT-NYJ": "SUN", "1-NYG-WSH": "SUN", "1-TEN-DEN": "SUN", "1-SF-SEA": "SUN", "1-DET-GB": "SUN", "1-HOU-LAR": "SUN", "1-BAL-BUF": "SNF", "1-MIN-CHI": "MON", "2-WSH-GB": "THU", "2-CLE-BAL": "SUN", "2-JAX-CIN": "SUN", "2-NYG-DAL": "SUN", "2-CHI-DET": "SUN", "2-NE-MIA": "SUN", "2-SF-NO": "SUN", "2-BUF-NYJ": "SUN", "2-SEA-PIT": "SUN", "2-LAR-TEN": "SUN", "2-CAR-ARI": "SUN", "2-DEN-IND": "SUN", "2-PHI-KC": "SUN", "2-ATL-MIN": "SNF", "2-TB-HOU": "MON", "2-LAC-LV": "MON", "3-MIA-BUF": "THU", "3-ATL-CAR": "SUN", "3-GB-CLE": "SUN", "3-HOU-JAX": "SUN", "3-CIN-MIN": "SUN", "3-PIT-NE": "SUN", "3-LAR-PHI": "SUN", "3-NYJ-TB": "SUN", "3-IND-TEN": "SUN", "3-LV-WSH": "SUN", "3-DEN-LAC": "SUN", "3-NO-SEA": "SUN", "3-DAL-CHI": "SUN", "3-ARI-SF": "SUN", "3-KC-NYG": "SNF", "3-DET-BAL": "MON", "4-SEA-ARI": "THU", "4-MIN-PIT": "INT", "4-WSH-ATL": "SUN", "4-NO-BUF": "SUN", "4-CLE-DET": "SUN", "4-TEN-HOU": "SUN", "4-CAR-NE": "SUN", "4-LAC-NYG": "SUN", "4-PHI-TB": "SUN", "4-IND-LAR": "SUN", "4-JAX-SF": "SUN", "4-BAL-KC": "SUN", "4-CHI-LV": "SUN", "4-GB-DAL": "SNF", "4-NYJ-MIA": "MON", "4-CIN-DEN": "MON", "5-SF-LAR": "THU", "5-MIN-CLE": "INT", "5-HOU-BAL": "SUN", "5-MIA-CAR": "SUN", "5-LV-IND": "SUN", "5-NYG-NO": "SUN", "5-DAL-NYJ": "SUN", "5-DEN-PHI": "SUN", "5-TEN-ARI": "SUN", "5-TB-SEA": "SUN", "5-DET-CIN": "SUN", "5-WSH-LAC": "SUN", "5-NE-BUF": "SNF", "5-KC-JAX": "MON", "6-PHI-NYG": "THU", "6-DEN-NYJ": "INT", "6-LAR-BAL": "SUN", "6-DAL-CAR": "SUN", "6-ARI-IND": "SUN", "6-SEA-JAX": "SUN", "6-LAC-MIA": "SUN", "6-NE-NO": "SUN", "6-CLE-PIT": "SUN", "6-TEN-LV": "SUN", "6-CIN-GB": "SUN", "6-SF-TB": "SUN", "6-DET-KC": "SNF", "6-BUF-ATL": "MON", "6-CHI-WSH": "MON", "7-PIT-CIN": "THU", "7-LAR-JAX": "INT", "7-NO-CHI": "SUN", "7-MIA-CLE": "SUN", "7-LV-KC": "SUN", "7-PHI-MIN": "SUN", "7-CAR-NYJ": "SUN", "7-NE-TEN": "SUN", "7-NYG-DEN": "SUN", "7-IND-LAC": "SUN", "7-GB-ARI": "SUN", "7-WSH-DAL": "SUN", "7-ATL-SF": "SNF", "7-TB-DET": "MON", "7-HOU-SEA": "MON", "8-MIN-LAC": "THU", "8-MIA-ATL": "SUN", "8-CHI-BAL": "SUN", "8-BUF-CAR": "SUN", "8-NYJ-CIN": "SUN", "8-SF-HOU": "SUN", "8-CLE-NE": "SUN", "8-NYG-PHI": "SUN", "8-TB-NO": "SUN", "8-DAL-DEN": "SUN", "8-TEN-IND": "SUN", "8-GB-PIT": "SNF", "8-WSH-KC": "MON", "9-BAL-MIA": "THU", "9-CHI-CIN": "SUN", "9-MIN-DET": "SUN", "9-CAR-GB": "SUN", "9-DEN-HOU": "SUN", "9-ATL-NE": "SUN", "9-SF-NYG": "SUN", "9-IND-PIT": "SUN", "9-LAC-TEN": "SUN", "9-NO-LAR": "SUN", "9-JAX-LV": "SUN", "9-KC-BUF": "SUN", "9-SEA-WSH": "SNF", "9-ARI-DAL": "MON", "10-LV-DEN": "THU", "10-ATL-IND": "INT", "10-NO-CAR": "SUN", "10-NYG-CHI": "SUN", "10-JAX-HOU": "SUN", "10-BUF-MIA": "SUN", "10-BAL-MIN": "SUN", "10-CLE-NYJ": "SUN", "10-NE-TB": "SUN", "10-ARI-SEA": "SUN", "10-LAR-SF": "SUN", "10-DET-WSH": "SUN", "10-PIT-LAC": "SNF", "10-PHI-GB": "MON", "11-NYJ-NE": "THU", "11-WSH-MIA": "INT", "11-CAR-ATL": "SUN", "11-TB-BUF": "SUN", "11-LAC-JAX": "SUN", "11-CHI-MIN": "SUN", "11-GB-NYG": "SUN", "11-CIN-PIT": "SUN", "11-HOU-TEN": "SUN", "11-SF-ARI": "SUN", "11-SEA-LAR": "SUN", "11-BAL-CLE": "SUN", "11-KC-DEN": "SUN", "11-DET-PHI": "SNF", "11-DAL-LV": "MON", "12-BUF-HOU": "THU", "12-NYJ-BAL": "SUN", "12-PIT-CHI": "SUN", "12-NE-CIN": "SUN", "12-NYG-DET": "SUN", "12-MIN-GB": "SUN", "12-IND-KC": "SUN", "12-SEA-TEN": "SUN", "12-JAX-ARI": "SUN", "12-CLE-LV": "SUN", "12-PHI-DAL": "SUN", "12-ATL-NO": "SUN", "12-TB-LAR": "SNF", "12-CAR-SF": "MON", "13-GB-DET": "SUN", "13-KC-DAL": "SUN", "13-CIN-BAL": "THU", "13-CHI-PHI": "FRI", "13-LAR-CAR": "SUN", "13-SF-CLE": "SUN", "13-HOU-IND": "SUN", "13-NO-MIA": "SUN", "13-ATL-NYJ": "SUN", "13-ARI-TB": "SUN", "13-JAX-TEN": "SUN", "13-MIN-SEA": "SUN", "13-LV-LAC": "SUN", "13-BUF-PIT": "SUN", "13-DEN-WSH": "SNF", "13-NYG-NE": "MON", "14-DAL-DET": "THU", "14-SEA-ATL": "SUN", "14-PIT-BAL": "SUN", "14-CIN-BUF": "SUN", "14-TEN-CLE": "SUN", "14-IND-JAX": "SUN", "14-WSH-MIN": "SUN", "14-MIA-NYJ": "SUN", "14-NO-TB": "SUN", "14-DEN-LV": "SUN", "14-LAR-ARI": "SUN", "14-CHI-GB": "SUN", "14-HOU-KC": "SNF", "14-PHI-LAC": "MON", "15-ATL-TB": "THU", "15-CLE-CHI": "SUN", "15-BAL-CIN": "SUN", "15-ARI-HOU": "SUN", "15-NYJ-JAX": "SUN", "15-LAC-KC": "SUN", "15-BUF-NE": "SUN", "15-WSH-NYG": "SUN", "15-LV-PHI": "SUN", "15-GB-DEN": "SUN", "15-DET-LAR": "SUN", "15-CAR-NO": "SUN", "15-IND-SEA": "SUN", "15-TEN-SF": "SUN", "15-MIN-DAL": "SNF", "15-MIA-PIT": "MON", "16-LAR-SEA": "THU", "16-PHI-WSH": "SAT", "16-GB-CHI": "SAT", "16-TB-CAR": "SUN", "16-BUF-CLE": "SUN", "16-LAC-DAL": "SUN", "16-CIN-MIA": "SUN", "16-NYJ-NO": "SUN", "16-MIN-NYG": "SUN", "16-KC-TEN": "SUN", "16-ATL-ARI": "SUN", "16-JAX-DEN": "SUN", "16-PIT-DET": "SUN", "16-LV-HOU": "SUN", "16-NE-BAL": "SNF", "16-SF-IND": "MON", "17-DAL-WSH": "SUN", "17-DET-MIN": "SUN", "17-DEN-KC": "THU", "17-HOU-LAC": "SAT", "17-BAL-GB": "SAT", "17-SEA-CAR": "SUN", "17-ARI-CIN": "SUN", "17-PIT-CLE": "SUN", "17-JAX-IND": "SUN", "17-TB-MIA": "SUN", "17-NE-NYJ": "SUN", "17-NO-TEN": "SUN", "17-NYG-LV": "SUN", "17-PHI-BUF": "SUN", "17-CHI-SF": "SNF", "17-LAR-ATL": "MON", "18-CAR-TB": "SAT", "18-SEA-SF": "SAT", "18-NO-ATL": "SUN", "18-CLE-CIN": "SUN", "18-IND-HOU": "SUN", "18-TEN-JAX": "SUN", "18-GB-MIN": "SUN", "18-DAL-NYG": "SUN", "18-NYJ-BUF": "SUN", "18-DET-CHI": "SUN", "18-LAC-DEN": "SUN", "18-ARI-LAR": "SUN", "18-KC-LV": "SUN", "18-MIA-NE": "SUN", "18-WSH-PHI": "SUN", "18-BAL-PIT": "SNF"}
const normalize=s=>({WAS:'WSH',JAC:'JAX'})[s]||s
let postseason=false,gameWeek=0,fixture='',automatic=0,slot='',art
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
window.RBMfield=(away,home,week,year,playoffs,view)=>{
 const a=normalize(away.replaceAll('.','')),b=normalize(home.replaceAll('.',''))
 const id=[year,week,a,b].join('/')
 if(fixture!==id){
 fixture=id;gameWeek=week;postseason=week>=playoffs;art=null;pending=null;previous=null;tdAt=scoredAt=-5000;resume()
 const code=week+'-'+a+'-'+b
 let seed=0
 for(const ch of id)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0
 const rotation=seed%16
 // Generated fixtures rarely match the real schedule. Give each six-week
 // block a Monday broadcast while preserving all listed games and playoffs.
 const monday=week>0 && (week-1)%6===0
 slot=slots[code]|| (week>=playoffs?(week===playoffs+3?'FINAL':rotation<5?'SAT':'SUN'):monday?'MON':rotation===0?'THU':rotation===1?'MON':rotation===2?'SNF':rotation===3&&week>=15?'SAT':'SUN')
 const afc='BUF MIA NE NYJ DEN KC LAC LV BAL CIN CLE PIT HOU IND JAX TEN'.split(' ').includes(a)
 automatic=({FINAL:8,FRI:5,THU:4,MON:3,SNF:0,SAT:7,INT:5})[slot]??(afc?1:2)
 n=automatic;key=null;previous=null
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
const quality=Math.min(2,Math.max(1,Math.ceil(Math.max(innerWidth,innerHeight)*devicePixelRatio/1000)));tex.width=800*quality;tex.height=124*quality;c.scale(quality,quality);c.translate(0,24)
function box(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
let clockText='',clockPulse=0,scoredAt=-5000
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
for(const key of ['foxFont30','foxBold34'])try{
 const saved=localStorage.getItem(key)
 if(saved?.startsWith('data:font/otf;base64,'))useFoxFont(saved,key==='foxBold34').catch(()=>{})
}catch{}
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
 const accent=['#ebc477','#dadada','#ffd54d','#ff474a','#dadada','#dadada','#ff4b57','#ffca34','#fed486'][n]
 const barY=[4,23,2,19,7,20,4,23,5][n]-23
 const scoring=typeof down==='string'&&/TOUCHDOWN|EXTRA POINT|FIELD GOAL|TWO POINTS/.test(down)
 const label=scoring?down:titles[n].toUpperCase()
 const tag=gameWeek?'WK '+gameWeek:'RBM'
 // Keep the single-strip packages flat, with the clock alongside the down.
 if(![1,2,3].includes(n)){
 poly([[203,barY],[597,barY],[586,barY+23],[214,barY+23]],'#131313f5')
 poly([[203,barY],[280,barY],[289,barY+23],[214,barY+23]],accent)
 type(tag,246,barY+12,15,'#131313',55,false,'Barlow')
 type(label,405,barY+12,17,scoring?accent:'#eeeeee',221,false,'BC')
 box(526,barY+5,1,13,'#ffffff55')
 box(537,barY+9,6,6,'#ff434c',3)
 type(window.RBMweather===2?'SNOW':window.RBMweather===1?'RAIN':'LIVE',562,barY+12,13,'white',32,false,'BC')
 }else if(n!==2&&(scoring||window.RBMweather)){
 const info=scoring?down:window.RBMweather===2?'SNOW':'RAIN'
 box(311,barY,178,23,'#12171f');box(311,barY,4,23,accent)
 type(info,402,barY+12,17,'white',158)
 }
 const period=String(q).replace(/ Qtr/i,'').toUpperCase()
 const detail=String((scoring?previous?.[6]:down)||'').toUpperCase()
 const possession=(ball===0||ball===1)?normalize(String(ball?b:a).replaceAll('.',''))+' BALL':'GAME DAY'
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
 type(i?y:x,pos(.84),top+h*.49,h*.72,'white',width*.285,n===2)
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
 type(i?y:x,at(246),43,54,'white',83,false,'Barlow')
 glow('#ffffffaa',5)
 type(i?y:x,at(246),43,54,'white',83,false,'Barlow');c.restore()
 if(tos[i]!=null)for(let j=0;j<3;j++){
 glow(j<tos[i]?light:'transparent',7)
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
 type(fields[i],cx-l-w/2,cy-t-h/2,i===13?39:format.size,ink,width,false,cbsFonts.get(format.font.content))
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
 for(let j=0;j<3;j++){box(-4.5,j*19,9,17,'#ffffff70');box(-3,j*19-0.5,6,18,j<(tos[side]??3)?'white':'#392b2b')}
 c.restore()
 }
 if(ball===0||ball===1){
 c.fillStyle='white';c.beginPath();c.arc(ball?1071:858,974,5,0,Math.PI*2);c.fill()
 }
 for(const [value,left,width,size] of [[x,908,79,54],[y,1022,79,54],[period,719,110,31],[clock,880,155,33],[state===possession?'':state,1125,260,31]]){
 type(value,left,size>40?974:1034,size,'white',width,false,size>40?foxFace:foxStrip)
 }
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
 const [headline,mode,metal]=postseason?['COLLEGE PLAYOFF',0,'#e7c578']:feeds[(Number(gameWeek)-1+Number(campus.id))%feeds.length]||feeds[0]
 const spot=window.rbSpot,red=spot!=null&&spot>=30

 const ink='#0b0e14',line=red?'#ff594c':metal
 const yard=spot==null?'LIVE':spot===0?'MIDFIELD':(spot<0?'OWN ':'OPP ')+(50-Math.abs(spot))

 const state=scoring?label:detail||possession
 function panel(i,start,width,y0,h,flip=false){
 const key=String(i?b:a).replaceAll('.','').trim().toUpperCase()
 const club=RBMteams.find(row=>row[0]===key)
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
 type(i?y:x,at(.87),cy-2,h*.685,'white',width*.223,mode===1,'BC')
 c.shadowBlur=0
 if(tos[i]!=null)for(let j=0;j<3;j++)box(at(.87)-22+j*16,y0+h-7,13,4,j<tos[i]?metal:'#ffffff38')
 if(ball===i){
 box(start,y0,width,3,line)
 if(football.naturalWidth)c.drawImage(football,at(.32)-11,cy+h*.21-11,22,22)
 }
 c.restore()
 }
 if(headline==='ESPN CFB')return espn(state)
 if(headline==='FOX BIG NOON'||headline==='CBS SPORTS'){
 return broadcast(mode===1,state)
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
 const silver='#dadada'
 c.save();c.beginPath()
 c.moveTo(45,6);c.lineTo(755,6);c.quadraticCurveTo(762,6,760,13)
 c.lineTo(746,62);c.quadraticCurveTo(745,67,738,67)
 c.lineTo(62,67);c.quadraticCurveTo(55,67,54,62)
 c.lineTo(40,13);c.quadraticCurveTo(38,6,45,6);c.closePath();c.clip()
 team(0,40,267,6,61);team(1,493,267,6,61,true)
 poly([[279,6],[521,6],[493,67],[307,67]],'#131313')
 c.restore()
 box(326,9,148,1,'#ffffff70')
 type('PRIME',360,23,15,silver,58,true,'Barlow');type('TNF',435,23,19,'white',56,true,'Barlow')
 timer(400,48,151,27)
 poly([[243,67],[557,67],[540,96],[260,96]],'#191919')
 type(detail||possession,400,81,20,'white',267,true)
 }else if(n===5){
 box(6,20,788,61,'#131313',6)
 box(6,20,91,61,'#242424',6);box(6,77,90,4,'#ee4051')
 type('NFL',51,40,27,'white',65);type('NETWORK',51,65,13,'white',74,false,'Barlow')
 team(0,97,191,20,61);team(1,289,191,20,61)
 timer(555,51,135,27)
 box(632,20,162,61,'#eeeeee')
 box(632,20,162,5,'#c01f3d')
 type(detail||possession,713,52,24,'#131313',145)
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

let tdTeam="",tdAt=-5000,previous,stamp=0,headline='',until=0
window.RBMscore=(...args)=>{
 const now=performance.now()
 if(previous&&now-stamp<2000&&args[0]===previous[0]&&args[1]===previous[1]){
 for(let i=0;i<2;i++){
 const points=Number(args[i+2])-Number(previous[i+2])
 const event=points===2&&window.rbNotice?.label==='SAFETY'&&rbNotice.end>now?'SAFETY':({1:'EXTRA POINT',2:'TWO POINTS',3:'FIELD GOAL'})[points]
 if(points>0)scoredAt=now
 if(points>=6&&points<=8){
 const teamCode=normalize(String(args[i]).replaceAll('.',''))
 if(pending!==teamCode||now-tdAt>2150)showScorer(teamCode,'',now)
 pending=null
 }
 if(event){headline=args[i].replaceAll('.','')+'  '+event;until=now+2350}
 }
 }else {until=0;if(!pending)tdAt=-5000}
 previous=args.slice();stamp=now
 if(now<until)args[6]=headline
 else if(window.rbHighlight&&now-rbHighlight.time<1050)args[6]=rbHighlight.title
 frame=args
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
window.RBMpresent=()=>{
 season17.match(!!frame||!!window.rbReplayActive)
 updateCallButton(!!frame)
 document.documentElement.classList.toggle('rbMatch',!!frame||!!window.rbReplayActive)
 scoreName.hidden=!frame||performance.now()-tdAt>=2150
 tex.hidden=!frame
 if(!frame)return
 const now=performance.now()
 tex.classList.toggle('high',!!window.RBMdialog)
 if(window.rbReplayActive)frame[6]='INSTANT REPLAY'
 const notice=window.rbNotice?.end>now?rbNotice:null;const age=now-scoredAt
 clockPulse=age<900&&!reducedMotion.matches?Math.sin(Math.PI*Math.floor(age/30)/30):0
 const id=JSON.stringify([n,logos,notice,window.rbSpot,window.RBMweather,frame,clockPulse]),dirty=key!==id
 if(dirty){paint(frame);if(notice&&scoreName.hidden)bulletin(notice)}
 frame=null
 key=id
}
})()
