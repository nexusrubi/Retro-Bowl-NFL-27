function rbTone(p){
 if(_5n(p,'rbCreated'))return
 const rgb=RBMtones[_5n(p,'fname')+' '+_5n(p,'lname')]
 if(rgb)_yn(p,'skin',rgb[1]<96?0:rgb[1]<156?1:2)
 return rgb
}
function rbPath(p,prefix='career_'){
 const pos=Number(_5n(p,'position')),stat=k=>Number(_5n(p,prefix+k))||0
 const [label,value,step]=pos===10?['Field goals',stat('complete'),6]:
 pos>=6?['Tackles',stat('tackles'),25]:pos===5?['Games',stat('games'),5]:
 ['Total yards',stat('yards')+stat('rush_yards'),pos===1?1000:400]
 return {label,value,step,games:stat('games'),level:Math.floor(Math.max(0,value)/step)}
}
function rbTrain(p){
 if(!_5n(p,'rbFocus'))return
 const level=rbPath(p).level,old=Number(_5n(p,'rbLevel'))||0
 if(level<=old)return
 _yn(p,'rbLevel',level)
 const k=_5n(p,'rbDrill')
 _yn(p,k,Math.min(_5n(p,'max_'+k),Number(_5n(p,k))+level-old))
}
const pathPanel=document.createElement('dialog')
pathPanel.id='path'
document.body.append(pathPanel)
function openCareer(){
 const panel=pathPanel
 panel.innerHTML='<header><img src="shield.svg">MY PRO<button>Back</button></header><main></main>'
 panel.querySelector('button').onclick=()=>panel.close()
 const main=panel.querySelector('main')
 panel.showModal()
 main.textContent='Open or start a save, finish the introduction, then tap the top edge and choose Career to select your player.'
 if(typeof global==='undefined'||!global||typeof _Qm!=='function')return
 const club=Object.values(_Qm(92))[0]
 if(!club||club._sp==null||club._sp<0)return
 const roster=Array.from({length:_1n(club._sp)},(_,i)=>_4n(club._sp,i))
 if(!roster.length)return
 const name=p=>_5n(p,'fname')+' '+_5n(p,'lname')
 const position=p=>['','QB','RB','TE','WR','OL','DL','LB','DB','DB','K'][_5n(p,'position')]||'ST'
 function builder(){
 const keys=['skill','strength','speed','stamina']
 const profiles={1:[[6,6,3,5],[10,10,7,10]],2:[[4,5,6,5],[6,9,10,9]],4:[[6,3,6,5],[10,6,10,8]]}
 const slots=[1,2,4].flatMap(pos=>roster.filter(q=>Number(_5n(q,'position'))===pos))
 main.innerHTML='<section><b>CREATE PRO</b><button id="track">Use current player</button></section><section><input placeholder="First name" maxlength="10"><input placeholder="Last name" maxlength="13"></section><section><select id="skin" aria-label="Skin tone"><option value="0">Dark</option><option value="1" selected>Medium</option><option value="2">Light</option></select><select id="slot" aria-label="Replace starter"></select></section><div id="ratings"></div><section><strong></strong><button id="start">Start career</button></section><small>One rookie per roster. Replaces the selected player. Saves with your next game save.</small>'
 const $=s=>main.querySelector(s),sel=$('#slot'),start=$('#start')
 $('#track').onclick=choose
 for(const q of slots)sel.add(new Option(position(q)+' / '+name(q),q))
 if(!slots.length){start.disabled=true;return}
 let values,limits
 const inputs=[...main.querySelectorAll('input')]
 function valid(){
 return inputs.every(el=>/^[\p{L}' -]+$/u.test(el.value.trim())&&/\p{L}/u.test(el.value))&&values.every((v,i)=>Number.isInteger(v)&&v>=2&&v<=Math.min(7,limits[i]))&&values.reduce((a,b)=>a+b)===20
 }
 function draw(){
 const remaining=20-values.reduce((a,b)=>a+b)
 $('strong').textContent=remaining+' POINTS LEFT'
 start.disabled=!valid()
 $('#ratings').innerHTML=''
 keys.forEach((key,i)=>{
 const row=document.createElement('article')
 row.innerHTML='<b>'+(Number(_5n(+sel.value,'position'))===1?['Accuracy','Arm','Speed','Stamina'][i]:['Catching','Strength','Speed','Stamina'][i])+'</b><button>−</button><meter max="10" value="'+values[i]+'"></meter><span>'+values[i]+' / '+Math.min(7,limits[i])+'</span><button>+</button>'
 const [minus,plus]=row.querySelectorAll('button')
 minus.disabled=values[i]<=2
 plus.disabled=!remaining||values[i]>=Math.min(7,limits[i])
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
 start.onclick=()=>{
 if(!valid()||!slots.includes(+sel.value))return
 const old=+sel.value,index=roster.indexOf(old),pos=_5n(old,'position')
 const p=_X41(club,club,pos,0,2,4)
 const data={skin:Number($('#skin').value),fname:inputs[0].value.trim(),lname:inputs[1].value.trim(),age:21,teamid:club._Er,signed_year:-1,contract:2,condition:100,salary:_5n(old,'salary'),rbCreated:1,rbFocus:1,rbLevel:0,skill_points:0}
 keys.forEach((k,i)=>{data[k]=values[i];data['max_'+k]=Math.min(limits[i],values[i]+3)})
 for(const k in data)_yn(p,k,data[k])
 for(const q of roster)_yn(q,'rbFocus',0)
 _RM(club._sp,index,p)
 roster[index]=p
 dashboard(p)
 }
 }
 function choose(){
 main.innerHTML='<h2>Choose your player</h2><p>Play your regular schedule. Reach milestones to improve one attribute. Progress follows this roster and saves with the game.</p>'
 for(const p of roster){
 rbTone(p)
 const row=document.createElement('article')
 row.textContent=position(p)+'   '+name(p)
 const btn=document.createElement('button')
 btn.textContent='Select'
 btn.onclick=()=>{
 for(const q of roster)_yn(q,'rbFocus',Number(q===p))
 _yn(p,'rbLevel',rbPath(p).level)
 dashboard(p)
 }
 row.append(btn);main.append(row)
 }
 }
 function dashboard(p){
 const a=rbPath(p),s=rbPath(p,'season_'),target=(a.level+1)*a.step
 main.innerHTML='<h2></h2><strong></strong><article>Season <span>'+s.games+' GP   /   '+s.value+' '+s.label+'</span></article><article>Career <span>'+a.games+' GP   /   '+a.value+' '+a.label+'</span></article><section>Next milestone<span>'+target+' '+a.label+'</span></section><progress max="'+a.step+'" value="'+Math.max(0,a.value-a.step*a.level)+'"></progress><section>Training focus<select></select></section><p>Earn +1 at each new milestone after a game, up to your attribute limit. Change focus before reaching the limit.</p><button>Switch player</button>'
 main.querySelector('h2').textContent=name(p)
 main.querySelector('strong').textContent=position(p)+'   /   LEVEL '+(a.level+1)
 const sel=main.querySelector('select')
 for(const key of ['skill','strength','speed','stamina']){
 const v=_5n(p,key),max=_5n(p,'max_'+key)
 const opt=new Option(key.toUpperCase()+'   '+v+' / '+max,key)
 opt.disabled=v>=max;sel.add(opt)
 }
 const preferred=_5n(p,'rbDrill')
 sel.value=[...sel.options].find(o=>o.value===preferred&&!o.disabled)?.value||[...sel.options].find(o=>!o.disabled)?.value||'skill'
 sel.onchange=()=>_yn(p,'rbDrill',sel.value)
 sel.onchange()
 main.querySelector('button').onclick=choose
 if(!roster.some(q=>_5n(q,'rbCreated'))){
 const create=document.createElement('button');create.textContent='Create pro';create.onclick=builder;main.append(create)
 }
 }
 const active=roster.find(p=>_5n(p,'rbFocus'))
 const created=roster.find(p=>_5n(p,'rbCreated'))
 if(active!=null)dashboard(active);else if(created!=null)choose();else builder()
}
