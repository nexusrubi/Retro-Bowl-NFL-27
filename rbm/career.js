function rbTone(p){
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
document.querySelector('#career').onclick=()=>{
 const panel=pathPanel
 panel.innerHTML='<header>RBM / PLAYER CAREER<button>Close</button></header><main></main>'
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
 }
 const active=roster.find(p=>_5n(p,'rbFocus'))
 if(active!=null)dashboard(active);else choose()
}
