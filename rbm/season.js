const season17=(()=>{
 const el=id=>document.getElementById(id)
 const music=new Audio('stadium.mp3')
 music.loop=true;music.volume=.32
 let muted=localStorage.getItem('rbm-sound')==='off',interacted=false,playing=false
 function sync(){
 for(const btn of document.querySelectorAll('[data-music]')){
 btn.textContent=muted?'MUSIC OFF':'MUSIC ON'
 btn.setAttribute('aria-pressed',String(!muted))
 }
 if(muted||playing||document.hidden||!interacted)music.pause()
 else if(music.paused)music.play().catch(()=>{})
 }
 for(const btn of document.querySelectorAll('[data-music]'))btn.onclick=()=>{
 muted=!muted;localStorage.setItem('rbm-sound',muted?'off':'on');interacted=true;sync()
 }
 function start(e){
 if(!interacted&&!e.target.closest('[data-music]')){interacted=true;sync()}
 }
 document.addEventListener('click',start,true)
 document.addEventListener('visibilitychange',sync);sync()
 let i=0,variant=0
 const locker=el('locker')
 function render(){
 const [team,code,sets]=kits[i],row=RBMteams.find(t=>t[0]===code)
 const [helmet,mark,shirt,sleeve,pants,stripe,sock,cuff]=sets[variant].map(v=>'#'+v)
 const ink=parseInt(shirt.slice(1,3),16)*.3+parseInt(shirt.slice(3,5),16)*.6+parseInt(shirt.slice(5),16)*.1>164?'#09152d':'white'
 el('city').textContent=row?row[1]:team
 el('club').textContent=(row?.[2]||code).toUpperCase()
 el('counter').textContent=String(i+1).padStart(2,'0')+' / 32'
 locker.style.setProperty('--accent',shirt)
 el('uniform').innerHTML=`<svg viewBox="0 0 180 199" shape-rendering="crispEdges" aria-label="${code} uniform">
 <ellipse cx="90" cy="191" rx="61" ry="5" fill="#010619" opacity=".6"/>
 <g stroke="#030c24" stroke-width="3" stroke-linejoin="round">
 <path fill="${sock}" d="M61 145h23v41H61zM96 145h23v41H96z"/>
 <path fill="${pants}" d="M53 103h74v52H96l-6-19-6 19H53z"/>
 <path fill="${shirt}" d="M72 43H50L23 61 12 89l32 12 9-13v29h74V88l9 13 32-12-11-28-27-18h-22L90 55z"/>
 <path fill="${helmet}" d="M61 39V16L74 4h29l15 13v19H97v9H76z"/>
 </g>
 <path fill="${mark}" d="M91 5h10l15 13v7h-10V17z"/>
 <path fill="#06112b" d="M95 24h23v12H95zM57 180h28v11H48v-6zM95 180h28l9 5v6H95z"/>
 <path fill="${cuff}" d="M61 162h22v6H61zM97 162h22v6H97z"/>
 <path fill="${stripe}" d="M56 118h6v36h-6zM118 118h6v36h-6z"/>
 <path fill="${sleeve}" d="M17 81l31 11-4 8-31-12zM163 81l-31 11 4 8 31-12zM68 44l22 19 22-19h-7L90 55 75 44z"/>
 <path fill="${ink}" d="M22 70l29 10-2 4-29-10zM158 70l-29 10 2 4 29-10z"/>
 <path fill="#000" opacity=".22" d="M119 61h8v53H53v-8h66zM54 119h72v6H54z"/>
 <text x="90" y="100" fill="${ink}" font-family="ProPixel" font-size="32" text-anchor="middle">27</text>
 <image href="${row?.[5]||''}" x="65" y="12" width="27" height="27"/>
 </svg>`
 for(const [j,btn] of [...locker.querySelectorAll('[data-kit]')].entries())btn.setAttribute('aria-pressed',String(j===variant))
 }
 el('lockerOpen').onclick=()=>{render();locker.showModal()}
 el('lockerClose').onclick=()=>locker.close()
 function move(step){i=(i+step+32)%32;render()}
 el('prevClub').onclick=()=>move(-1);el('nextClub').onclick=()=>move(1)
 locker.onkeydown=e=>{e.stopPropagation();if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}
 locker.querySelectorAll('[data-kit]').forEach((btn,j)=>btn.onclick=()=>{variant=j;render()})
 let career=false
 el('canvas').addEventListener('pointerdown',()=>{el('careerTip').hidden=true},{once:true})
 el('openPro').onclick=()=>{career=true;el('careerTip').hidden=false;el('play').click()}
 return {
 home(){
 el('careerTip').hidden=true
 if(!career)return
 career=false
 setTimeout(()=>{if(_Vo._jx()===14&&!pathPanel.open)openCareer()},350)
 },
 match(v){
 if(playing!==v){playing=v;sync()}
 }
 }
})()
