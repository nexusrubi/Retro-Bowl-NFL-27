(()=>{
const screen=document.querySelector('#canvas'),chip=document.querySelector('#tv'),names=['NBC','CBS','FOX','ESPN']
let n=0,hide,frame,key,upload,logos=0
try{n=Number(localStorage.RBMchannel)||0}catch{}
function show(){chip.hidden=false;chip.textContent=names[n]+'  ▸';clearTimeout(hide);hide=setTimeout(()=>chip.hidden=true,2400)}
function change(i){n=i;try{localStorage.RBMchannel=n}catch{}show()}
function full(){if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{});else document.exitFullscreen()}
chip.onclick=()=>change((n+1)%4)
document.querySelector('#full').onclick=full
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.repeat)return;if(e.code==='KeyF')full();if(/^Digit[1-4]$/.test(e.code))change(Number(e.key)-1)})
addEventListener('pointermove',e=>{if(e.clientY<32)show()})
addEventListener('pointerdown',e=>{if(e.clientY<40)show()})
show()
for(const f of ['800 24px Barlow','700 24px BC','700 24px Teko'])document.fonts.load(f).then(()=>logos++)
const teams={}
for(const [code,,,color,,url] of RBMteams){
 const logo=new Image;logo.onload=()=>logos++;logo.src=url;teams[code]={color,logo}
}
const tex=document.createElement('canvas'),c=tex.getContext('2d')
tex.width=1600;tex.height=200;c.scale(2,2)
function box(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function type(t,x,y,size,f='#fff',max=150,italic=false,face=['BC','Barlow','Teko','Barlow'][n]){
 c.save();c.fillStyle=f;c.translate(x,y);if(italic)c.transform(1,0,-.16,1,0,0)
 c.font=(face==='Barlow'?800:700)+' '+size*(face==='Teko'?1.23:face==='BC'?1.12:1)+'px '+face+',Arial'
 c.textAlign='center';c.textBaseline='alphabetic'
 const m=c.measureText(t);c.fillText(t,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,max);c.restore()
}
function poly(points,color){c.fillStyle=color;c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fill()}
function paint([a,b,x,y,q,clock,down,tos,ball,records=[]]){
 c.clearRect(0,0,800,100)
 const period=String(q).replace(/ Qtr/i,'').toUpperCase()
 const detail=String(down||'').toUpperCase()
 const dark='#11141a',gold='#ffd654',urgent=/^0:0/.test(clock)?'#ff7765':'white'
 function team(i,left,width,top,h,mirror=false){
 const ab=String(i?b:a).replaceAll('.','').toUpperCase().trim()
 const code=({WAS:'WSH',JAC:'JAX'})[ab]||ab
 const {color,logo}=teams[code]||{color:'#28364b'}
 const pos=k=>left+width*(mirror?1-k:k)
 c.save();c.beginPath();c.rect(left,top,width,h);c.clip()
 box(left,top,width,h,color)
 const g=c.createLinearGradient(0,top,0,top+h)
 g.addColorStop(0,'#ffffff31');g.addColorStop(.45,'#ffffff00');g.addColorStop(1,'#0006')
 box(left,top,width,h,g)
 const sz=h*(n===2?1.58:1.13)
 if(logo?.naturalWidth){c.save();c.filter="drop-shadow(1px 0 white) drop-shadow(-1px 0 white) drop-shadow(0 1px white) drop-shadow(0 -1px white)";c.drawImage(logo,pos(.16)-sz/2,top+(h-sz)/2,sz,sz);c.restore()}
 box(pos(.84)-width*.16,top,width*.32,h,n===2?'#0005':'#080c194d')
 c.shadowColor='#000a';c.shadowBlur=4
 type(code,pos(.495),top+h*.36,h*.45,'white',width*.335,n===2)
 type(records[i]||'',pos(.495),top+h*.746,h*.244,'#fff',width*.32,false,'BC')
 type(i?y:x,pos(.84),top+h*.49,h*.72,'white',width*.285,n===2)
 c.shadowBlur=0
 if(tos[i]!=null)for(let j=0;j<3;j++)box(pos(.84)-21+j*15,top+h-5,13,3,j<tos[i]?'white':'#ffffff40')
 if(ball===i){const px=pos(.322),py=top+h*.75;poly([[px-6,py-4],[px+6,py-4],[px,py+4]],gold)}
 c.restore()
 }
 function timer(x,y,w,size){
 type(period,x-w*.29,y,size*.77,'#e7ebf2',w*.37)
 box(x-w*.06,y-10,1,20,'#ffffff50')
 type(clock,x+w*.21,y,size,urgent,w*.48,false,'BC')
 }
 if(n===0){
 box(36,4,728,63,'#a9afb7',32)
 c.save();c.beginPath();c.roundRect(39,7,722,57,29);c.clip()
 team(0,39,279,7,57);team(1,482,279,7,57,true)
 box(318,7,164,57,'#10131b')
 ;['#f4a825','#fa4d25','#c82963','#735ab7','#21aeed','#40bc60'].forEach((col,i)=>{
 c.save();c.translate(376,27);c.rotate((i-2.5)*.53);box(-2.8,-14,5.6,13,col,3);c.restore()})
 type('NBC',414,20,14,'white',40,false,'Barlow');timer(400,46,136,26);c.restore()
 box(296,64,208,31,'#141922',10);box(314,64,172,2,'#d3b572')
 type(detail||'SUNDAY NIGHT FOOTBALL',400,80,19,'white',181)
 }else if(n===1){
 box(5,23,790,54,'#181e26');box(5,23,54,54,'#121723')
 c.fillStyle='white';c.beginPath();c.arc(32,50,19,0,7);c.fill()
 c.fillStyle=dark;c.beginPath();c.ellipse(32,50,17,10,0,0,7);c.fill()
 c.strokeStyle='white';c.lineWidth=2;c.beginPath();c.arc(32,50,9,0,7);c.stroke()
 team(0,59,196,23,54);team(1,255,196,23,54)
 timer(528,50,145,26);box(605,23,4,54,gold);box(609,23,186,54,'#e8ebee')
 type(detail||'NFL ON CBS',702,50,22,dark,170)
 }else if(n===2){
 box(146,2,508,58,'#eee',5);team(0,149,250,5,52);team(1,401,250,5,52,true)
 box(164,58,472,36,'#151619',4);box(164,58,76,36,gold)
 type('FOX',202,76,23,dark,63,false,'Barlow');timer(319,76,149,24)
 box(402,64,2,24,'#ffffff44');type(detail||'NFL ON FOX',518,76,22,'white',212,true)
 }else{
 box(2,23,796,54,'#16171a')
 type('ESPN',47,40,20,'white',78,true);box(12,36,70,2,dark);type('MNF',47,62,18,'#ef4545',78,true)
 team(0,92,184,23,54);team(1,276,184,23,54)
 timer(534,50,139,25)
 poly([[610,30],[775,30],[794,50],[775,70],[610,70]],'#c4e127')
 type(detail||'MONDAY NIGHT',696,50,21,dark,158,true)
 }
}
// Composite the broadcast texture in the game's WebGL framebuffer after the game flush.
function compositor(g){
 const vao=g.getExtension('OES_vertex_array_object'),v=vao.createVertexArrayOES(),buf=g.createBuffer(),p=g.createProgram(),texture=g.createTexture()
 for(const [kind,src] of [[g.VERTEX_SHADER,'attribute vec2 a;varying vec2 uv;void main(){uv=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}'],[g.FRAGMENT_SHADER,'precision mediump float;varying vec2 uv;uniform sampler2D s;void main(){gl_FragColor=texture2D(s,uv);}']]){
 const sh=g.createShader(kind);g.shaderSource(sh,src);g.compileShader(sh);g.attachShader(p,sh)}
 g.bindAttribLocation(p,0,'a');g.linkProgram(p)
 const get=k=>g.getParameter(g[k]),prior=()=>g.getParameter(vao.VERTEX_ARRAY_BINDING_OES),old=prior(),prev=get('ARRAY_BUFFER_BINDING')
 vao.bindVertexArrayOES(v);g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.enableVertexAttribArray(0);vao.bindVertexArrayOES(old);g.bindBuffer(g.ARRAY_BUFFER,prev)
 return dirty=>{
 const program=get('CURRENT_PROGRAM'),view=get('VIEWPORT'),active=get('ACTIVE_TEXTURE'),obj=prior(),fb=get('FRAMEBUFFER_BINDING')
 const caps=[g.DEPTH_TEST,g.CULL_FACE,g.SCISSOR_TEST,g.BLEND,g.STENCIL_TEST],enabled=caps.map(k=>g.isEnabled(k)),blend=['BLEND_SRC_RGB','BLEND_DST_RGB','BLEND_SRC_ALPHA','BLEND_DST_ALPHA'].map(get)
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.activeTexture(g.TEXTURE0);const saved=get('TEXTURE_BINDING_2D')
 g.bindTexture(g.TEXTURE_2D,texture)
 if(dirty){
 const flip=get('UNPACK_FLIP_Y_WEBGL'),pre=get('UNPACK_PREMULTIPLY_ALPHA_WEBGL')
 g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,tex)
 g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,flip);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre)
 for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)}
 caps.forEach(k=>g.disable(k));g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)
 const w=Math.round(screen.width*(n===2?.65:.69))
 g.viewport((screen.width-w)>>1,screen.height*.023,w,w/8)
 g.useProgram(p);vao.bindVertexArrayOES(v);g.drawArrays(g.TRIANGLE_STRIP,0,4)
 vao.bindVertexArrayOES(obj);g.useProgram(program);g.viewport(...view);g.blendFuncSeparate(...blend);caps.forEach((k,i)=>enabled[i]?g.enable(k):g.disable(k));g.bindTexture(g.TEXTURE_2D,saved);g.activeTexture(active);g.bindFramebuffer(g.FRAMEBUFFER,fb)
 }
}
window.RBMscore=(...args)=>frame=args
window.RBMpresent=()=>{
 if(!frame)return
 const id=JSON.stringify([n,logos,frame]),dirty=key!==id
 if(dirty)paint(frame)
 frame=null
 if(!upload){const gl=screen.getContext('webgl');upload=gl?compositor(gl):()=>screen.getContext('2d').drawImage(tex,screen.width*.155,screen.height*.89,screen.width*.69,screen.width*.08625)}
 upload(dirty);key=id
}
})()
