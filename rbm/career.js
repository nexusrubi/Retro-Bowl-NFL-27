const rbToneKey=name=>String(name||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().replace(/\s+(jr|sr|ii|iii|iv)$/,'').replace(/\s+/g,'');
let rbToneIndex;
function rbRealPhoto(code,name){
 const img=document.createElement('img');img.className='rb-career-headshot';img.alt='';img.hidden=true;
 if(window.RBMplayerPhoto&&code)window.RBMplayerPhoto(code,name).then(url=>{if(!url)return;img.onload=()=>{img.hidden=false};img.onerror=()=>{img.hidden=true};img.src=url}).catch(()=>{});
 return img;
}
function rbTone(p){
 if(_5n(p,'rbCustom'))return skinColors[_5n(p,'skin')].slice(1).match(/../g).map(v=>parseInt(v,16))
 if(_5n(p,'rbCreated'))return
 const full=_5n(p,'fname')+' '+_5n(p,'lname');
 if(!rbToneIndex){rbToneIndex=new Map();for(const [n,t] of Object.entries(RBMtones)){const k=rbToneKey(n);rbToneIndex.set(k,rbToneIndex.has(k)?null:t)}}
 const rgb=RBMtones[full]||rbToneIndex.get(rbToneKey(full))
 if(rgb)_yn(p,'skin',rgb[1]<96?0:rgb[1]<156?1:2)
 return rgb
}
function rbPath(p,prefix='career_'){
 const pos=Number(_5n(p,'position')),stat=k=>Number(_5n(p,prefix+k))||0
 const [label,value,step]=pos===10?['Field goals',stat('complete'),6]:
 pos>=6?['Tackles',stat('tackles'),25]:pos===5?['Games',stat('games'),5]:
 ['Total yards',stat('yards')+stat('rush_yards'),pos===1?500:180]
 return {label,value,step,games:stat('games'),level:Math.floor(Math.max(0,value)/step)}
}
function proRating(p,k){
 return Math.max(1,Math.min(12,Number(_5n(p,k))+heightBoost(p,k)))
}
function nextBase(p,k){return Math.max(Number(_5n(p,k))+1,proRating(p,k)+1-heightBoost(p,k))}
function trainLimit(p,k){return 12-Math.max(0,heightBoost(p,k))}
function rbTrain(p){
 if(!_5n(p,'rbFocus'))return
 const {level,games}=rbPath(p),old=Number(_5n(p,'rbLevel'))||0
 const k=_5n(p,'rbDrill')||'skill'
 const earned=Math.max(0,level-old)
 const bonus=games>0&&games%2===0&&Number(_5n(p,'rbPaidGame'))!==games?1:0
 if(bonus)_yn(p,'rbPaidGame',games)
 if(!earned&&!bonus)return
 _yn(p,'rbLevel',Math.max(level,old))
 let apply=0
 _yn(p,'max_'+k,12)
 while(apply<earned&&_5n(p,k)<trainLimit(p,k)){
 _yn(p,k,nextBase(p,k))
 apply++
 }
 _yn(p,'rbBank',(Number(_5n(p,'rbBank'))||0)+bonus+earned-apply)
}
const pathPanel=document.createElement('dialog')
pathPanel.id='path'
pathPanel.addEventListener('keydown',event=>event.stopPropagation())
document.body.append(pathPanel)
function heightDelta(h,k){
 const strength=h<=68?-2:h<=71?-1:h<=73?0:h<=76?1:2
 return k==='speed'?-strength:k==='strength'?strength:0
}
function heightBoost(p,k){
 if(k!=='strength'&&k!=='speed')return 0
 return heightDelta(Number(_5n(p,'rbHeight'))||72,k)
}
function heightLabel(h){return Math.floor(h/12)+' FT '+(h%12)+' IN'}
function openCareer(auto=false){
 const panel=pathPanel
 panel.innerHTML='<header><img src="icon-180.png">MY PRO<button>Back</button></header><main></main>'
 panel.querySelector('button').onclick=()=>panel.close()
 if(window.playerTeam){
 const head=panel.querySelector('header')
 head.firstChild.src=playerTeam[5]
 head.childNodes[1].textContent=playerTeam[1]+' '+playerTeam[2]+' / MY PRO'
 head.lastChild.textContent='MAIN MENU'
 head.lastChild.onclick=()=>location.reload()
 }
 const main=panel.querySelector('main')
 panel.showModal()
 panel.onclose=null
 main.textContent='Finish the introduction and open MY PRO from your team home screen.'
 if(typeof global==='undefined'||!global||typeof _Qm!=='function')return
 const club=Object.values(_Qm(92))[0]
 if(!club||club._sp==null||club._sp<0)return
 const roster=Array.from({length:_1n(club._sp)},(_,i)=>_4n(club._sp,i))
 if(!roster.length)return
 if(window.draftRecord&&!roster.some(p=>_5n(p,'rbFocus')))importRookie(club,roster)
 const save=()=>_Qr(club,club)
 function home(p){
 if(!window.playerTeam){dashboard(p);return}
 localStorage.setItem('proName'+proKey(),position(p)+' '+_5n(p,'lname'))
 document.body.classList.remove('playerOnly')
 panel.close()
 }
 const name=p=>_5n(p,'fname')+' '+_5n(p,'lname')
 const position=p=>['','QB','RB','TE','WR','OL','DL','LB','DB','DB','K'][_5n(p,'position')]||'ST'
 function builder(){
 const keys=['skill','strength','speed','stamina']
 const profiles={1:[[8,8,4,6],[10,10,7,10]],2:[[5,7,8,6],[6,9,10,9]],4:[[8,4,8,6],[10,6,10,8]]}
 const slots=[1,2,4].flatMap(pos=>roster.filter(q=>Number(_5n(q,'position'))===pos))
 main.innerHTML='<section><b>CREATE PRO</b><button id="track">Pick player</button></section><section><input placeholder="First name" maxlength="10"><input placeholder="Last name" maxlength="13"></section><section><select id="skin" aria-label="Skin tone"><option value="0">Dark</option><option value="1" selected>Medium</option><option value="2">Light</option></select><select id="slot" aria-label="Replace starter"></select></section><div id="ratings"></div><section><strong></strong><button id="start">Start career</button></section><small>One rookie per roster. Replaces the selected player. Saves with your next game save.</small>'
 const $=s=>main.querySelector(s),sel=$('#slot'),start=$('#start')
 $('#track').onclick=choose
 for(const q of slots)sel.add(new Option(position(q)+' / '+name(q),q))
 if(!slots.length){start.disabled=true;return}
 let values,limits,height=72
 const stature=document.createElement('section')
 stature.innerHTML='<button aria-label="Shorter">−</button><span></span><button aria-label="Taller">+</button>'
 $('#ratings').before(stature)
 function size(){
 stature.firstChild.disabled=height<=66;stature.lastChild.disabled=height>=80
 const d=heightDelta(height,'strength')
 stature.querySelector('span').textContent='HEIGHT '+heightLabel(height)+' • '+(d?'Speed '+(d<0?'+':'')+(-d)+' / Strength '+(d>0?'+':'')+d:'Balanced')
 }
 stature.firstChild.onclick=()=>{height--;draw()}
 stature.lastChild.onclick=()=>{height++;draw()}
 const inputs=[...main.querySelectorAll('input')]
 function valid(){
 return inputs.every(el=>/^[\p{L}' -]+$/u.test(el.value.trim())&&/\p{L}/u.test(el.value))&&values.every((v,i)=>Number.isInteger(v)&&v>=2&&v<=9)&&values.reduce((a,b)=>a+b)===26
 }
 function draw(){
 size()
 const remaining=26-values.reduce((a,b)=>a+b)
 $('strong').textContent=remaining?remaining+' POINTS LEFT':'26 / 26 • USE − TO REALLOCATE'
 start.disabled=!valid()
 $('#ratings').innerHTML=''
 keys.forEach((key,i)=>{
 const row=document.createElement('article')
 const shown=Math.max(1,values[i]+heightDelta(height,key))
 row.innerHTML='<b>'+(Number(_5n(+sel.value,'position'))===1?['Accuracy','Arm','Speed','Stamina'][i]:['Catching','Strength','Speed','Stamina'][i])+'</b><button>−</button><meter max="12" value="'+shown+'"></meter><span>'+shown+' / '+12+'</span><button>+</button>'
 const [minus,plus]=row.querySelectorAll('button')
 minus.disabled=values[i]<=2
 plus.disabled=!remaining||values[i]>=9
 minus.onclick=()=>{values[i]--;draw()}
 plus.onclick=()=>{values[i]++;draw()}
 $('#ratings').append(row)
 })
 }
 sel.onchange=()=>{
 const [initial,caps]=profiles[_5n(+sel.value,'position')]
 values=initial.slice();limits=caps;draw()
 }
 for(const input of inputs)input.oninput=()=>start.disabled=!valid()
 sel.onchange()
 const skin=$('#skin')
 const bar=sel.parentElement
 function cycle(select,caption){
 const btn=document.createElement('button')
 select.hidden=true
 select.after(btn)
 const update=()=>btn.textContent=caption+select.selectedOptions[0].text+' >'
 btn.onclick=()=>{select.selectedIndex=(select.selectedIndex+1)%select.length;select.onchange?.();update()}
 update()
 }
 const look={skin:1,rbFace:0,rbHair:0,rbHairColor:0}
 skin.hidden=true
 const edit=document.createElement('button')
 edit.textContent='Appearance'
 edit.onclick=()=>editLook(look,result=>{Object.assign(look,result);edit.replaceChildren(rbPortrait(look,window.playerTeam),' Edit')})
 skin.after(edit)
 const choices=document.createElement('div')
 choices.className='positions'
 sel.hidden=true
 bar.prepend(choices)
 const note=main.querySelector('small')
 slots.forEach((q,i)=>{
 const pick=document.createElement('button')
 pick.textContent=position(q)+(position(q)==='WR'?slots.slice(0,i+1).filter(r=>position(r)==='WR').length:'')
 pick.onclick=()=>{
 sel.selectedIndex=i;sel.onchange()
 for(const option of choices.children)option.classList.toggle('current',option===pick)
 note.textContent='Replaces '+name(q)+' • One rookie per roster'
 }
 choices.append(pick)
 })
 choices.firstChild.click()
 start.onclick=()=>{
 if(!valid()||!slots.includes(+sel.value))return
 const old=+sel.value,index=roster.indexOf(old),pos=_5n(old,'position')
 const p=_X41(club,club,pos,0,2,4)
 const data={rbDrill:'skill',rbHeight:height,...look,face_x:look.rbHair,face_y:look.rbFace,rbCustom:1,fname:inputs[0].value.trim(),lname:inputs[1].value.trim(),age:21,teamid:club._Er,signed_year:-1,contract:2,condition:100,salary:_5n(old,'salary'),rbCreated:1,rbFocus:1,rbLevel:0,skill_points:0}
 keys.forEach((k,i)=>{data[k]=values[i];data['max_'+k]=12})
 for(const k in data)_yn(p,k,data[k])
 for(const q of roster)_yn(q,'rbFocus',0)
 _RM(club._sp,index,p)
 roster[index]=p
 save()
 home(p)
 }
 }
 function choose(){
 main.innerHTML='<button id="backBuild">Create rookie</button><h2>Choose your player</h2><p>Choose your position. Earn a training point for every milestone.</p>'
 const back=main.querySelector('#backBuild')
 if(roster.some(q=>_5n(q,'rbCreated')))back.remove()
 else back.onclick=builder
 if(window.playerTeam&&!campus){
 const team=depth[club._Er]
 main.querySelector('p').textContent='QB, RB or WR • Choose a player to start in his position. Unrated players use rookie stats.'
 for(const [full,pos,group,num,h] of team){
 const role=({QB:1,RB:2,WR:4})[pos]
 if(!role)continue
 const slot=roster.find(q=>name(q)===full&&position(q)===pos)??roster.find(q=>position(q)===pos)
 if(slot==null)continue
 const row=document.createElement('article'),btn=document.createElement('button')
 row.textContent=pos+'  '+full+(num?'  #'+num:'');row.prepend(rbRealPhoto(window.playerTeam?.[0],full))
 btn.textContent='Select'
 btn.onclick=()=>{
 const [first,...last]=full.split(' ')
 const rated=RBMplayers.flat().find(r=>r.name===full&&r.p===role&&r.attributes)
 const stats=rated?.attributes||({1:[8,8,4,6],2:[5,7,8,6],4:[8,4,8,6]})[role]
 for(const q of roster)_yn(q,'rbFocus',Number(q===slot))
 _yn(slot,'fname',first);_yn(slot,'lname',last.join(' '))
 const parts=h.match(/\d+/g)
 _yn(slot,'rbHeight',parts?.length===2?Number(parts[0])*12+Number(parts[1]):72)
 ;['skill','strength','speed','stamina'].forEach((k,i)=>{_yn(slot,k,stats[i]);_yn(slot,'max_'+k,12)})
 _yn(slot,'age',rated?.age||22)
 _yn(slot,'rbDrill','skill')
 _yn(slot,'rbLevel',rbPath(slot).level)
 rbTone(slot);save();home(slot)
 }
 row.append(btn);main.append(row)
 }
 return
 }
 for(const p of roster){
 if(!proRoles[_5n(p,'position')])continue
 rbTone(p)
 const row=document.createElement('article')
 row.textContent=position(p)+'   '+name(p)
 const btn=document.createElement('button')
 btn.textContent='Select'
 btn.onclick=()=>{
 for(const q of roster)_yn(q,'rbFocus',Number(q===p))
 _yn(p,'rbLevel',rbPath(p).level)
 save()
 home(p)
 }
 row.append(btn);main.append(row)
 }
 }
 function rewards(p){
 main.innerHTML='<section><b>TRAINING CENTER</b><button>BACK</button></section><section><input maxlength="22" placeholder="Promo code" aria-label="Promo code"><button>REDEEM</button></section><p role="status">Earn 1 point every 2 games. Yardage milestones upgrade your training focus.</p><strong></strong><div></div>'
 const [back,redeem]=main.querySelectorAll('button')
 const input=main.querySelector('input'),status=main.querySelector('p')
 const bank=()=>Number(_5n(p,'rbBank'))||0
 back.onclick=()=>dashboard(p)
 function draw(){
 main.querySelector('strong').textContent=bank()+' POINTS AVAILABLE'
 const list=main.querySelector('div')
 list.replaceChildren()
 for(const k of ['skill','strength','speed','stamina']){
 const row=document.createElement('article'),base=Number(_5n(p,k)),v=proRating(p,k)
 row.innerHTML='<b>'+k+'</b><meter max="12" value="'+v+'"></meter><span>'+v+' / 12</span><button>+1</button>'
 const plus=row.querySelector('button')
 plus.disabled=base>=trainLimit(p,k)||!bank()
 plus.onclick=()=>{
 if(bank()<1||_5n(p,k)>=trainLimit(p,k))return
 _yn(p,'rbBank',bank()-1);_yn(p,'max_'+k,12);_yn(p,k,nextBase(p,k));save();draw()
 status.textContent=k.toUpperCase()+'   '+v+' → '+proRating(p,k)+' / 12   •   SAVED'
 }
 list.append(row)
 }
 }
 redeem.onclick=()=>{
 const code=input.value.trim().toUpperCase()
 const codes={RBM27:3,PLAYMAKER:2,SATURDAY:2}
 if(!Object.hasOwn(codes,code)){status.textContent='Code not recognized.';return}
 if(_5n(p,'rbUsed'+code)){status.textContent='Already redeemed on this player.';return}
 _yn(p,'rbUsed'+code,1);_yn(p,'rbBank',bank()+codes[code])
 status.textContent='+'+codes[code]+' training points';input.value='';save();draw()
 }
 input.onkeydown=e=>{if(e.key==='Enter')redeem.click()}
 draw()
 }
 function dashboard(p){
 for(const key of ['skill','strength','speed','stamina'])_yn(p,'max_'+key,12)
 const a=rbPath(p),s=rbPath(p,'season_'),target=(a.level+1)*a.step
 main.innerHTML='<h2></h2><strong></strong><article>Season <span>'+s.games+' GP   /   '+s.value+' '+s.label+'</span></article><article>Career <span>'+a.games+' GP   /   '+a.value+' '+a.label+'</span></article><section>Next milestone<span>'+target+' '+a.label+'</span></section><progress max="'+a.step+'" value="'+Math.max(0,a.value-a.step*a.level)+'"></progress><section>Training focus<select></select></section><p>Earn +1 at each new milestone after a game, up to your attribute limit. Change focus before reaching the limit.</p><button>Switch player</button>'
 main.querySelector('h2').textContent=name(p)
 const bonus=document.createElement('button')
 bonus.textContent='PROMO CODES'
 bonus.id='bonus'
 bonus.onclick=()=>rewards(p)
 main.querySelector('h2').append(bonus)
 const edit=document.createElement('button')
 edit.id='look';edit.append(rbPortrait(getLook(p),window.playerTeam),' Edit')
 edit.onclick=()=>editLook(getLook(p),result=>{
 for(const [k,v] of Object.entries(result))_yn(p,k,v)
 _yn(p,'rbCustom',1);_yn(p,'face_x',result.rbHair);_yn(p,'face_y',result.rbFace)
 save();dashboard(p)
 })
 main.querySelector('h2').prepend(edit);if(!campus&&!_5n(p,'rbCustom')&&!_5n(p,'rbCreated'))main.querySelector('h2').prepend(rbRealPhoto(window.playerTeam?.[0],name(p)))
 main.querySelector('strong').textContent=position(p)+'   /   LEVEL '+(a.level+1)
 const sel=main.querySelector('select')
 for(const key of ['skill','strength','speed','stamina']){
 const v=proRating(p,key),max=12
 const opt=new Option(key.toUpperCase()+'   '+v+' / '+max,key)
 opt.disabled=_5n(p,key)>=trainLimit(p,key);sel.add(opt)
 }
 const preferred=_5n(p,'rbDrill')
 sel.value=[...sel.options].find(o=>o.value===preferred&&!o.disabled)?.value||[...sel.options].find(o=>!o.disabled)?.value||'skill'
 sel.onchange=()=>_yn(p,'rbDrill',sel.value)
 sel.onchange()
 const change=main.querySelector(':scope > button')
 change.onclick=choose
 if(window.playerTeam){
 panel.querySelector('header button').textContent='BACK'
 panel.querySelector('header button').onclick=()=>home(p)
 const stature=document.createElement('section')
 stature.innerHTML='<button aria-label="Shorter">−</button><span></span><button aria-label="Taller">+</button>'
 const h=Number(_5n(p,'rbHeight'))||72
 const value=k=>Math.max(1,Math.min(12,Number(_5n(p,k))+heightBoost(p,k)))
 stature.querySelector('span').textContent='Height '+heightLabel(h)+' • Speed '+value('speed')+' / Strength '+value('strength')
 for(const [button,step] of [[stature.firstChild,-1],[stature.lastChild,1]]){
 button.disabled=h+step<66||h+step>80
 button.onclick=()=>{_yn(p,'rbHeight',h+step);save();dashboard(p)}
 }
 main.querySelector('strong').after(stature)
 localStorage.setItem('proName'+proKey(),position(p)+' '+_5n(p,'lname'))
 change.remove()
 }
 const role=_5n(p,'position')
 main.querySelector('p').textContent=proHelp[role]||'Choose a QB, RB or WR for position lock.'
 const play=document.createElement('button')
 play.textContent=window.playerTeam?'WEEK '+club._Hq+'   '+proWeek(club)+(_JL(club,club,club._Hq)<0?'   /   ADVANCE >':'   /   PLAY >'):'Continue >'
 play.className='current'
 play.onclick=()=>{
 if(window.playerTeam){
 save()

 club._gH=3
 window.proPlay=true
 panel.close()

 return
 }
 panel.close()
 const next=_Jm(club,club,100227)
 if(next&&next._9n&&next._dn!==false)_pm(next,next,next._9n)
 }
 main.append(play)
 const train=document.createElement('button')
 sel.hidden=true;sel.after(train)
 const refresh=()=>train.textContent=sel.selectedOptions[0]?.text+' >'
 train.onclick=()=>{
 for(let i=0;i<sel.length;i++){
 sel.selectedIndex=(sel.selectedIndex+1)%sel.length
 if(!sel.selectedOptions[0].disabled)break
 }
 sel.onchange();save();refresh()
 }
 refresh()
 if(window.playerTeam){

 play.classList.add('kickoff')
 const result=localStorage.getItem('lastGame'+proKey())
 if(result)main.querySelector('strong').append('   /   '+result)
 bonus.textContent='TRAINING + CODES  ('+(Number(_5n(p,'rbBank'))||0)+')'
 return
 }
 const exit=document.createElement('button')
 exit.textContent='Team mode'
 exit.onclick=()=>{for(const q of roster)_yn(q,'rbFocus',0);save();panel.close()}
 main.append(exit)
 if(!roster.some(q=>_5n(q,'rbCreated'))){
 const create=document.createElement('button');create.textContent='Create pro';create.onclick=builder;main.append(create)
 }
 }
 const active=roster.find(p=>_5n(p,'rbFocus'))
 const created=roster.find(p=>_5n(p,'rbCreated'))
 if(active!=null&&proRoles[_5n(active,'position')]){if(auto&&window.playerTeam)home(active);else dashboard(active)}else if(created!=null)choose();else builder()
}

function pickProTeam(){
 const p=pathPanel
 p.className='personal'
 p.innerHTML='<header>MY PRO  /  CHOOSE YOUR TEAM<button>BACK</button></header><main class="clubs"></main>'
 p.querySelector('button').onclick=()=>p.close()
 for(const key of Object.keys(localStorage).filter(k=>k.startsWith('rbDraft25-'))){
 const record=JSON.parse(localStorage.getItem(key)),btn=document.createElement('button')
 btn.textContent=record.team+' • '+record.info.lname+' / '+record.schoolName+' DRAFT'
 btn.onclick=()=>launchDraft(record);p.querySelector('main').append(btn)
 }
 const last=localStorage.getItem('lastPro')
 for(const t of [...RBMteams].sort((a,b)=>(b[0]===last)-(a[0]===last))){
 const btn=document.createElement('button')
 btn.style.setProperty('--club',t[3])
 const profile=localStorage.getItem('proName'+t[0])
 btn.innerHTML='<img alt=""><span></span>'
 btn.firstChild.src=t[5]
 btn.lastChild.textContent=t[2]+(profile?' • RESUME '+profile:'')
 btn.onclick=()=>{localStorage.setItem('lastPro',t[0]);launchPlayer(t)}
 p.querySelector('main').append(btn)
 }
 p.showModal()
}
function proWeek(c){
 const game=_JL(c,c,c._Hq)
 if(game<0)return c._Hq>=c._v91?'POSTSEASON':'BYE WEEK'
 const home=+_5n(game,'home_team')===+c._Er
 const opponent=+_5n(game,home?'away_team':'home_team')
 if(campus)return (home?'VS ':'AT ')+campus.marks[opponent][1]
 const rival=kits[opponent]
 return (home?'VS ':'AT ')+(RBMteams.find(t=>t[0]===rival?.[1])?.[2]||rival?.[0]||'OPPONENT')
}

function proAdvance(c){
 const game=_JL(c,c,c._Hq)
 if(game>=0){
 const away=c._Bc1[0],home=c._Bc1[1]
 const host=+_5n(game,'home_team')===+c._Er
 localStorage.setItem('lastGame'+proKey(),'LAST GAME '+(host?home:away)+'–'+(host?away:home))
 }
 c._gH=1
 do{
 _CL(c,c,false)
 if(c._Hq>=_KL(c,c)){if(campus&&collegeFinish(c))return;_lz(c,c,true);_Qr(c,c);return}
 _Bn1(c,c)
 }while(c._Hq>=c._v91&&_JL(c,c,c._Hq)<0)
 _in(14)
}
