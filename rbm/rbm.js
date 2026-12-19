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
const teams={}
for(const [code,,,color,,url] of RBMteams){
 const logo=new Image;logo.onload=()=>logos++;logo.src=url;teams[code]={color,logo}
}
const tex=document.createElement('canvas'),c=tex.getContext('2d')
tex.width=1600;tex.height=200;c.scale(2,2)
function box(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function type(t,x,y,size,f='#fff',max=150,italic=false){c.fillStyle=f;c.font=(italic?'italic ':'')+'900 '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,max)}
function paint([a,b,x,y,q,clock,down,tos]){
 c.clearRect(0,0,800,100)
 const team=(i,start,w,top,h,mirror=false)=>{
 let code=String(i?b:a).replaceAll('.','').trim().toUpperCase()
 code=({WAS:'WSH',JAC:'JAX'})[code]||code
 const {logo,color}=teams[code]||{color:'#345'}
 const shine=c.createLinearGradient(0,top,0,top+h)
 shine.addColorStop(0,color);shine.addColorStop(1,'#111722')
 box(start,top,w,h,n===0?shine:color)
 const pos=p=>start+w*(mirror?1-p:p)
 c.save();c.beginPath();c.rect(start,top,w,h);c.clip()
 const sz=n===2?h*1.36:h*1.07
 if(logo?.naturalWidth)c.drawImage(logo,pos(.18)-sz/2,top+(h-sz)/2,sz,sz)
 c.shadowColor='#000';c.shadowBlur=5
 type(code,pos(.49),top+h*.46,h*.44,'white',w*.31,n===2)
 if(n===1)box(pos(.84)-w*.16,top,w*.32,h,'#0004')
 type(i?y:x,pos(.84),top+h*.49,h*.69,'white',w*.3,n===2)
 for(let j=0;j<3;j++)box(pos(.49)-19+13*j,top+h-6,11,3,j<tos[i]?'white':'#ffffff40')
 c.restore()
 }
 const time=q+'   '+clock
 down=String(down||'').toUpperCase()
 if(n===2){
 box(151,3,498,60,'#eee',5);team(0,154,245,6,54);team(1,401,245,6,54,true)
 box(179,60,442,34,'#151619',4);box(179,60,70,34,'#f8ca27')
 type('FOX',214,78,23,'#101317');type(time,329,78,21,'white',145);type(down||'NFL',512,78,22,'white',192,true)
 }else if(n===0){
 box(34,6,732,60,'#c6c8cb',30)
 c.save();c.beginPath();c.roundRect(37,9,726,54,28);c.clip()
 team(0,37,286,9,54);team(1,477,286,9,54,true)
 box(323,9,154,54,'#13161d');type('NBC',400,22,16,'#ffda70');type(time,400,45,23,'white',142);c.restore()
 box(302,63,196,31,'#17191f',9);type(down||'SUNDAY NIGHT',400,79,19,'white',175)
 }else if(n===1){
 box(4,29,792,48,'#151e2a');box(4,29,72,48,'#113b7f');type('CBS',40,53,23)
 team(0,76,187,29,48);team(1,263,187,29,48)
 type(time,532,54,23,'white',152);box(614,29,182,48,'#eceff3');type(down||'NFL ON CBS',705,54,21,'#10223b',170)
 box(4,77,792,3,'#4a96f2')
 }else{
 box(1,29,798,49,'#141518');type('ESPN',47,45,21,'white',80,true);type('MNF',47,65,15,'#ff4949')
 team(0,93,172,29,49);team(1,265,172,29,49);type(time,521,54,23,'white',152)
 c.fillStyle='#c3df23';c.beginPath();c.moveTo(609,35);c.lineTo(775,35);c.lineTo(794,54);c.lineTo(775,72);c.lineTo(609,72);c.fill()
 type(down||'MONDAY NIGHT',696,54,21,'#12151a',164,true)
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
