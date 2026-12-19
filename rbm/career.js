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
 main.innerHTML='<h2>Create your player</h2><p>Build a rookie for your team. This replaces a roster slot of the selected position.</p><article>First name<input id="rbFirst" maxlength="18" placeholder="First name"></article><article>Last name<input id="rbLast" maxlength="18" placeholder="Last name"></article><article>Position<select id="rbPos"><option value="1">QB</option><option value="2">RB</option><option value="4">WR</option></select></article><article>Appearance<select id="rbSkin"><option value="0">1</option><option value="1">2</option><option value="2">3</option></select></article><p id="rbError"></p><button id="rbNext">Continue</button>';
 main.querySelector('#rbNext').onclick=()=>{
 const first=main.querySelector('#rbFirst').value.trim(),last=main.querySelector('#rbLast').value.trim(),pos=Number(main.querySelector('#rbPos').value),skin=Number(main.querySelector('#rbSkin').value);
 const p=roster.find(q=>Number(_5n(q,'position'))===pos);
 if(!first||!last||p==null){main.querySelector('#rbError').textContent='Enter both names and select a position available on your roster.';return}
 configure(p,{first,last,skin});
 };
 }
 function configure(p,profile){
 const keys=['skill','strength','speed','stamina'],base=keys.map(k=>Math.max(1,Math.min(4,Number(_5n(p,k))||1))),caps=keys.map(k=>Math.max(1,Math.min(6,Number(_5n(p,'max_'+k))||6))),budget=4;
 main.innerHTML='<h2>Customize attributes</h2><p>Allocate up to 4 bonus points. Starting ratings cannot exceed 6 or the player potential.</p><section id="rbBudget"></section>';
 const inputs=keys.map((k,i)=>{const row=document.createElement('article');row.textContent=k.toUpperCase();const input=document.createElement('input');input.type='range';input.min=0;input.max=Math.max(0,caps[i]-base[i]);input.value=0;const label=document.createElement('span');row.append(input,label);main.append(row);return {input,label}});
 const total=()=>inputs.reduce((a,o)=>a+Number(o.input.value),0);
 function refresh(){inputs.forEach((o,i)=>{o.input.max=Math.min(Math.max(0,caps[i]-base[i]),budget-total()+Number(o.input.value));o.label.textContent=base[i]+Number(o.input.value)});main.querySelector('#rbBudget').textContent=(budget-total())+' points remaining'}
 inputs.forEach(o=>o.input.oninput=refresh);refresh();
 const btn=document.createElement('button');btn.textContent='Start career';btn.onclick=()=>{if(total()>budget)return; if(profile){for(const q of roster)_yn(q,'rbFocus',Number(q===p));_yn(p,'fname',profile.first);_yn(p,'lname',profile.last);_yn(p,'skin',profile.skin);_yn(p,'rbLevel',rbPath(p).level);_yn(p,'rbDrill','skill');keys.forEach((k,i)=>_yn(p,k,Math.min(caps[i],base[i]+Number(inputs[i].input.value))));_yn(p,'rbConfigured',1)}dashboard(p)};main.append(btn);
 }
 function dashboard(p){
 const a=rbPath(p),s=rbPath(p,'season_'),target=(a.level+1)*a.step
 main.innerHTML='<h2></h2><strong></strong><article>Season <span>'+s.games+' GP   /   '+s.value+' '+s.label+'</span></article><article>Career <span>'+a.games+' GP   /   '+a.value+' '+a.label+'</span></article><section>Next milestone<span>'+target+' '+a.label+'</span></section><progress max="'+a.step+'" value="'+Math.max(0,a.value-a.step*a.level)+'"></progress><section>Training focus<select></select></section><p>Earn +1 at each new milestone after a game, up to your attribute limit. Change focus before reaching the limit.</p><button>Create another player</button>'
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
