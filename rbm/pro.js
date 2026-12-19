// One controller per football. A new formation resolves its own on-field actors.
const proRoles={1:'QB',2:'RB',4:'WR'}
const proHelp={1:'Drag back and release to pass. Pull forward to scramble. Teammates run their own catches.',2:'Tap or press Space for a handoff. Drag or use WASD to cut once you have the ball.',4:'Tap or press Space to snap. Drag or use WASD to run your route. CALL or Space targets you. Keep dragging to run after the catch.'}
let proBall=null
function proAction(){
 const b=proBall
 if(!b?.pro||b.pro.role===1||!window.RBMlive||pathPanel.open||b._Lu1)return
 if(b._qA===0)b.pro.snap=true
 else if(b._qA===2)b.pro.call=true
}
document.getElementById('canvas').addEventListener('pointerdown',e=>{
 if(e.isPrimary&&proBall?._qA===0)proAction()
})
const callButton=document.getElementById('askBall')
function updateCallButton(live){
 const b=proBall
 const show=live&&window.RBMlive&&b?.pro?.role===4&&b.pro.hero&&b._qA===2&&!b._Lu1&&!b.pro.call&&!window.rbReplayActive
 if(callButton.hidden===!!show)callButton.hidden=!show
}
callButton.addEventListener('pointerdown',e=>{
 e.preventDefault();e.stopPropagation()
 if(proBall?._qA===2)proAction()
})
callButton.addEventListener('click',e=>{
 if(!e.detail&&proBall?._qA===2)proAction()
})
for(const type of ['touchstart','touchmove','touchend','pointerup','mousedown','mouseup'])callButton.addEventListener(type,e=>e.stopPropagation())
addEventListener('keydown',e=>{
 if(!e.repeat&&e.code==='Space'&&proBall?.pro&&window.RBMlive&&!pathPanel.open){e.preventDefault();proAction()}
})
function proInit(b){
 const c=_Jm(b,b,92)
 if(c._LF||c._sp==null)return null
 for(let i=0;i<_1n(c._sp);i++){
 const id=_4n(c._sp,i),role=Number(_5n(id,'position'))
 if(!proRoles[role]||!_5n(id,'rbFocus'))continue
 const players=Object.values(_Qm(102))
 const hero=players.find(o=>o._4q===id&&o._K71)
 if(hero)hero.proStar=true
 return {id,hero,role,players,ticks:0}
 }
 return null
}
function proStep(b,m){
 proBall=b
 if(b.pro===undefined)b.pro=proInit(b)
 const pro=b.pro
 if(!pro||b._Lu1)return false
 if(m._Lo===3)return false
 if(m._Lo)return proKick(b)
 const {hero,role}=pro
 if(role===1&&hero)return false
 if(b._qA===0){
 b.x=m._Vg1;b.y=m._Xg1
 if(hero&&!pro.snap){_Is1(b,b);return true}
 if(!hero&&++pro.ticks<40)return true
 pro.ticks=0
 _Ts1(b,b);_wz(b,116);_wz(b,118)
 if(hero&&(role===2||(role===4&&Math.random()<.1&&pro.players.some(p=>p._4r===2)))){
 b._qA=19;m._Rs1=_Vo._Ys();m._Ss1=true
 }else b._qA=2
 return true
 }
 if(b._qA!==2)return false
 const qb=pro.players.find(o=>o.id===b._J71)
 if(!qb)return false
 if(!_Ys1(qb._Zs1)&&!__s1(qb,b)&&qb._S71<10)_0t1(qb,b,11)
 _Is1(b,qb)
 const t=++pro.ticks
 if(t<20||(!pro.call&&t<92))return true
 const target=readCoverage(pro,qb,Object.values(_Qm(100)).filter(o=>!o._K71))
 pro.target=target
 if(!target){_it1(b,b,false);return true}
 // Lead the receiver using the same drag and gravity as the game's forward pass.
 const vx=Math.max(-2.6,Math.min(2.6,target._Rb)),vy=Math.max(-1.9,Math.min(1.9,target._Sb))
 let dx,dy,v=5
 for(let i=0;i<4;i++){
 const frames=Math.max(8,8.75*v)
 dx=Math.max(200,Math.min(2400,target.x+vx*frames*(pro.call?.65:1)))-qb.x
 dy=Math.max(144,Math.min(456,target.y+vy*frames*(pro.call?.45:1)))-qb.y
 const d=Math.hypot(dx,dy)
 let low=1,high=100*qb._nt1
 for(let j=0;j<10;j++){
 const mid=(low+high)/2
 if(mid*.986*(1-Math.pow(.986,8.75*mid))/.014<d)low=mid
 else high=mid
 }
 v=high
 }
 pro.landing=[qb.x+dx,qb.y+dy]
 b._8t1=Math.atan2(dy,dx)*180/Math.PI
 b._mt1=v;b._ot1=v*.35;b._kt1=false;b._Us1=v/qb._nt1
 _pt1(b,b)
 return true
}
function proKick(b){
 if(b._qA>2)return false
 if(b._qA===0){
 const m=_Jm(b,b,99)
 b.x=m._Vg1;b.y=m._Xg1;_Is1(b,b)
 if(++b.pro.ticks>=32){b._Rt1=50;b._qA=1}
 return true
 }
 if(b._qA===1){
 b._qA=2;_wz(b,10)
 const k=_Jm(b,b,b._J71)
 _0t1(k,b,14)
 return true
 }
 if(b._J71>0){
 const k=_Jm(b,b,b._J71)
 _Is1(b,b)
 if(Math.hypot(b.x-k.x,b.y-k.y)>12&&++b.pro.ticks<110)return true
 b._8t1=(k._H71===-1?180:0)+_OF(-1,1)*Math.max(.8,5-.4*k._as1)
 b._mt1=100*k._1u1;b._ot1=b._mt1*.4
 _2u1(b,b)
 return true
 }
 return false
}
function proRun(o,b){
 if(b._Lu1||o._uv1||o._wu1!==2||window.rbReplayActive)return
 if(b.pro&&b.pro.hero!==o){
 o.rbSteer=null
 if(b._qA===5&&b._J71===o.id&&o._K71){o._I71=o._H71===1?0:180;o._G71=1}
 return
 }
 if(b._qA===5&&b._J71===o.id&&o._K71&&o.rbReception===b.id){
 // Keep a held drag across the catch, and brake instead of running on release.
 const input=window.RBMstick()
 o.rbSteer=input||[0,0]
 if(!input){o._Rb*=.35;o._Sb*=.35}
 return
 }
 if(!b.pro)return
 if(b.pro.hero===o){
 if(b.pro.role===4&&(b._qA===2||b._qA===3)){
 let stick=window.RBMstick()
 if(b._qA===3&&b.pro.target===o&&b.pro.landing){
 const path=_Jm(o,o,106)
 const [tx,ty]=path?._j81?[path._j81,path._k81]:b.pro.landing
 const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy)
 if(b.pro.call||!stick||d<52){
 const scale=Math.max(12,d)
 stick=[dx/scale,dy/scale]
 if(d<12){o._Rb*=.5;o._Sb*=.5}
 }
 }
 if(!stick)return
 const [x,y]=stick
 o._I71=Math.atan2(-y,x)*180/Math.PI
 o._G71=1
 o._Rb=o._Rb*.75+x*o._Ex1*3.9
 o._Sb=o._Sb*.75+y*o._Ex1*2.9
 }

 }
}
function proMark(o){
 if(!proBall?.pro||proBall._Lu1||window.rbReplayActive)return
 if(proBall.pro.hero!==o)return
 const b=proBall,role=b.pro.role
 const hint=b._qA===0?(role===1?'QB':role===2?'RB  TAP':'WR  TAP'):'YOU'
 const y=o.y-57,w=hint.length*4+6
 _zK1(o.x-w,y-8,o.x+w,y+8,0,0,0,0,0)
 for(let j=0;j<5;j++)_zK1(o.x-5+j,y+8+j,o.x+5-j,y+9+j,65535,65535,65535,65535,0)
 _Os(global._dw);_tt(1);_do(1);_3w(o,o,o.x,y,hint,1,1,0,65535,65535,65535,65535,1)
}
function hasPro(c){
 for(let i=0;i<_1n(c._sp);i++){
 const p=_4n(c._sp,i)
 if(_5n(p,'rbFocus')&&proRoles[_5n(p,'position')])return true
 }
 return false
}

// A call raises priority but the QB still reads separation and the sticks.
function readCoverage(pro,qb,defenders){
 const eligible=pro.players.filter(o=>[2,3,4].includes(o._4r)&&o._K71&&!o._uv1&&o.y>=132&&o.y<=468)
 if(pro.call&&pro.hero&&eligible.includes(pro.hero))return pro.hero
 const choices=eligible.map(o=>{
 const gap=Math.min(90,...defenders.map(d=>Math.hypot(o.x-d.x,o.y-d.y)))
 const depth=(o.x-qb.x)*qb._H71
 const range=Math.hypot(o.x-qb.x,o.y-qb.y)
 const route=depth<0?.18:depth<55?.65:1
 const bonus=o===pro.hero&&pro.call?5:1
 return {o,weight:(.15+gap/36)*route*bonus*(range>450?.12:1)}
 })
 let roll=Math.random()*choices.reduce((sum,c)=>sum+c.weight,0)
 return choices.find(c=>(roll-=c.weight)<=0)?.o||choices[0]?.o
}
function rbPenalty(m,roll=Math.random()){
 if(m._Lo||m._Oo<1||m._Oo>4||!Number.isFinite(m._r11)||Math.abs(m._r11)>=49||roll>=.044)return
 const defense=roll<.022
 const yards=Math.min(5,Math.max(1,Math.floor((50-(defense?m._r11:-m._r11))/2)))
 const delta=defense?yards:-yards
 m._r11+=delta
 m._ky-=delta
 if(m._ky<=0){m._Oo=1;m._ky=Math.min(10,50-m._r11)}
 window.rbNotice={label:defense?'DEFENSE • OFFSIDE':'OFFENSE • FALSE START',detail:yards+' YD PENALTY',end:performance.now()+3200}
}
function rbSafety(){
 window.rbNotice={label:'SAFETY',detail:'DEFENSE  +2',end:performance.now()+3800}
}

// Applied once when the engine builds the focused player's on-field actor.
function proAttributes(o,p){
 const speed=proRating(p,'speed'),strength=proRating(p,'strength')
 const stamina=proRating(p,'stamina'),skill=proRating(p,'skill')
 const qb=o._4r===1,rb=o._4r===2
 const attempts=Number(_5n(p,'stat_attempts'))||0
 const yards=(Number(_5n(p,'stat_yards'))||0)+(Number(_5n(p,'stat_rush_yards'))||0)
 const load=Math.min(1,Math.max(0,yards)/300+attempts/40)
 const wear=(12-stamina)/11
 o.rbFatigue=.00008+.00155*wear
 o._Fx1=stamina
 o._Ex1=((qb ? .062 : rb ? .084 : .09)+speed*.0075)*(1-load*.27*wear)
 o._Cx1=1.4+strength*.28
 o._Zv1=o._as1=skill
 o.rbReach=14+skill*1.5
 if(qb){
 o._nt1=(.074+.0058*strength)*(1-Math.min(1,attempts/30)*.22*wear)
 }else{
 o._Gx1=Number(Math.random()<strength*.08)+Number(Math.random()<Math.max(0,strength-5)*.095)
 }
}
