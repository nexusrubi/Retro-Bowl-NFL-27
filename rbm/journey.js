// A backgrounded WebView may never send touchend or focus.
;(()=>{
 let away=false
 function release(){
 window.resetStick?.()
 window.rbTapPending=false
 if(typeof _Vo==='undefined'||!_Vo||!window._v83?.[0])return
 _KC5()
 if(window._r83){_r83._xD5=0;_r83._yD5=0;_r83._VD5?.()}
 _U73.fill(-1)
 for(const point of _h83)if(point){point._A63=point._Z73=point._v63=point._z63=0}
 for(const point of _v83)if(point)point._w83=0
 _C83=-1
 }
 function leave(){away=true;release()}
 function resume(){
 if(document.hidden)return
 if(away)release()
 away=false
 if(typeof _Vo==='undefined'||!_Vo)return
 _IC5();_425(false)
 if(window.g_WebAudioContext?.state==='suspended')g_WebAudioContext.resume().catch(()=>{})
 }
 for(const event of ['blur','pagehide'])window.addEventListener(event,leave)
 for(const event of ['focus','pageshow'])window.addEventListener(event,resume)
 document.addEventListener('visibilitychange',()=>document.hidden?leave():resume())
 document.addEventListener('resume',resume)
 for(const event of ['pointerdown','touchstart','keydown'])window.addEventListener(event,()=>{
 if(away||window._6U3===false)resume()
 },true)
})()

const skinColors=['#5d3324','#ba8857','#eec39a','#814834','#d7a070','#f6d4b4']
const hairColors=['#191515','#59311c','#ae602d','#e2bc68','#e2e0d8']
function rbPortrait(look,club){
 const cv=document.createElement('canvas'),g=cv.getContext('2d')
 cv.width=cv.height=40;cv.className='playerPic'
 const ink='#160f13',skin=skinColors[look.skin],hair=hairColors[look.rbHairColor],cut=look.rbHair
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const shape=look.rbFace
 rect(0,0,40,40,'#12171e');rect(0,31,40,9,club?.[3]||'#345')
 rect(4,32,5,8,club?.[4]||'white');rect(31,32,5,8,club?.[4]||'white')
 rect(12,30,16,5,ink);rect(15,27,10,6,skin)
 rect(9,7,22,21,ink);rect(11,26,18,5,ink);rect(10,8,20,19,skin)
 rect(7,17,26,6,skin);rect(shape===1?10:12,24,shape===1?20:16,6,skin)
 if(shape===2)rect(14,28,12,3,skin)
 for(const x of [12,23]){
 rect(x,15,5,2,hair);rect(x,18,5,3,'#fff');rect(x+2,18,3,3,ink)
 }
 rect(18,21,4,3,'#0003');rect(16,26,8,1,ink)
 if(shape===1)rect(16,27,6,1,'white')
 if(shape===2){rect(11,23,3,5,hair);rect(26,23,3,5,hair);rect(13,28,14,3,hair)}
 if(shape===3){rect(11,22,6,2,ink);rect(23,22,6,2,ink)}
 if(cut!==4){
 rect(9,6,22,5,hair);rect(11,4,18,3,hair)
 for(const x of [9,28])rect(x,10,3,cut===0?3:6,hair)
 if(cut===1)rect(10,1,20,7,hair)
 if(cut===2)for(let x=7;x<=28;x+=4)rect(x,2+(x%3),5,8+(x%4),hair)
 if(cut===3)for(let x=7;x<=31;x+=4)rect(x,5,2,x<11||x>28?24:8+(x%3),hair)
 }
 return cv
}
function getLook(p){
 return Object.fromEntries(['skin','rbHair','rbFace','rbHairColor'].map(k=>[k,Number(_5n(p,k))||0]))
}
function editLook(look,done){
 const d=document.createElement('dialog')
 d.id='appearance';d.innerHTML='<header>APPEARANCE<button>Cancel</button></header><section><div></div><main></main></section><button>Save look</button>'
 const draft={...look},preview=d.querySelector('div')
 function update(){preview.replaceChildren(rbPortrait(draft,window.playerTeam))}
 for(const [k,title,choices] of [['rbHair','Hair',['Fade','High top','Curls','Locs','Shaved']],['rbHairColor','Color',['Black','Brown','Auburn','Blond','Silver']],['rbFace','Face',['Classic','Square','Beard','Eye black']],['skin','Skin',['Deep','Tan','Light','Brown','Golden','Fair']]]){
 const row=document.createElement('label'),sel=document.createElement('select')
 row.textContent=title
 choices.forEach((v,i)=>sel.add(new Option(v,i)))
 sel.value=draft[k];sel.onchange=()=>{draft[k]=Number(sel.value);update()}
 row.append(sel);d.querySelector('main').append(row)
 }
 d.onkeydown=e=>e.stopPropagation()
 d.querySelector('button').onclick=()=>d.close()
 d.lastChild.onclick=()=>{done(draft);d.close()}
 d.onclose=()=>d.remove()
 document.body.append(d);update();d.showModal()
}

const nflClubs=RBMteams.slice()
const draftKey=id=>'rbDraft25-'+id
function proKey(){return campus?'college-'+campus.id:window.draftRecord?'draft-'+draftRecord.school:playerTeam[0]}
function launchPlayer(team){
 window.playerTeam=team
 const p=pathPanel
 p.className='personal'
 p.style.setProperty('--club',team[3]);p.style.setProperty('--trim',team[4])
 p.oncancel=e=>e.preventDefault()
 p.innerHTML='<header>MY PRO<button>MAIN MENU</button></header><main><h2></h2></main>'
 p.querySelector('h2').textContent='Opening '+team[2]+'…'
 p.querySelector('button').onclick=()=>location.reload()
 if(!p.open)p.showModal()
 document.body.classList.add('playerOnly')
 document.getElementById('play').click()
}
function collegeFinish(c){
 const id=campus.id
 const p=Array.from({length:_1n(c._sp)},(_,i)=>_4n(c._sp,i)).find(p=>_5n(p,'rbFocus'))
 if(p==null)return false
 const info=getLook(p)
 for(const key of ['fname','lname','position','speed','strength','skill','stamina','rbHeight','rbDrill','rbBank','rbUsedRBM27','rbUsedPLAYMAKER','rbUsedSATURDAY'])info[key]=_5n(p,key)
 const yards=rbPath(p,'season_').value,td=Number(_5n(p,'season_touchdowns')||0)+Number(_5n(p,'season_rush_touchdowns')||0)
 const production=yards/(info.position===1?3400:1300)+td/50
 const pick=Math.max(1,Math.min(224,Math.round(221-160*production-3*(info.speed+info.skill+info.strength+info.stamina-26))))
 const team=nflClubs[(Number(id)+pick-1)%32]
 const record={school:id,schoolName:campus.marks[0][1],info,yards,td,pick,team:team[0]}
 localStorage.setItem(draftKey(id),JSON.stringify(record))
 if(_Vo._jx()!==14)_in(14)
 showDraft(record)
 return true
}
function showDraft(record){
 const team=nflClubs.find(t=>t[0]===record.team),p=pathPanel
 p.onclose=null;p.className='personal';p.style.setProperty('--club',team[3]);p.style.setProperty('--trim',team[4])
 p.innerHTML='<header>NFL DRAFT<button>Main menu</button></header><main class="draft"><h2></h2><section></section><strong></strong><p></p><button class="current">Continue to NFL</button></main>'
 p.querySelector('header button').onclick=()=>location.reload()
 p.querySelector('h2').textContent='ROUND '+Math.ceil(record.pick/32)+'   •   PICK '+record.pick
 const logo=new Image();logo.src=team[5]
 p.querySelector('section').append(rbPortrait(record.info,team),logo)
 p.querySelector('strong').textContent=team[1]+' '+team[2]
 p.querySelector('p').textContent=record.info.fname+' '+record.info.lname+' • '+record.schoolName+' • '+record.yards+' YDS • '+record.td+' TD'
 p.querySelector('main button').onclick=()=>{sessionStorage.setItem('draftLaunch',record.school);location.reload()}
 p.oncancel=e=>e.preventDefault()
 if(!p.open)p.showModal()
}
function launchDraft(record){
 window.draftRecord=record
 launchPlayer(nflClubs.find(t=>t[0]===record.team))
}
function importRookie(club,roster){
 const info=draftRecord.info
 const i=roster.findIndex(q=>Number(_5n(q,'position'))===Number(info.position))
 if(i<0)return
 const p=_X41(club,club,info.position,0,2,4)
 const data={...info,teamid:club._Er,age:21,condition:100,salary:_5n(roster[i],'salary'),signed_year:-1,contract:2,rbCreated:1,rbCustom:1,rbFocus:1,rbLevel:0,skill_points:0}
 for(const k of ['speed','strength','skill','stamina'])data['max_'+k]=12
 for(const [k,v] of Object.entries(data))if(v!=null)_yn(p,k,v)
 _RM(club._sp,i,p);roster[i]=p;_Qr(club,club)
}
