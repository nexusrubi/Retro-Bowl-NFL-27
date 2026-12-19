// Record points at the engine's scoring sites, including simulated drives.
window.RBMresults=(()=>{
 let quarters,totals,players
 function start(){
  quarters=[[0,0,0,0],[0,0,0,0]]
  totals=[0,0];players=[]
 }
 start()
 function points(game){
  const q=Math.max(0,Math.min(4,Number(game._rV||1)-1))
  for(let i=0;i<2;i++){
   const score=Number(game._fE1[i])
   if(!Number.isFinite(score))continue
   quarters[i][q]=(quarters[i][q]||0)+score-totals[i]
   totals[i]=score
  }
 }
 function player(p){
  const get=k=>_Vn(p,k)?_5n(p,k):0
  const s=k=>Number(get('stat_'+k))||0
  const pos=Number(get('position')),role=['','QB','RB','TE','WR','OL','DL','LB','DB','DB','K'][pos]
  if(!role)return
  const lines=[]
  if(pos===1)lines.push(s('complete')+'/'+s('attempts')+' passing',s('yards')+' pass yds',s('touchdowns')+' TD',s('int')+' INT')
  if(pos>=2&&pos<=4)lines.push(s('complete')+' rec',s('yards')+' rec yds',s('touchdowns')+' TD')
  if(s('rush_attempts')||s('rush_yards')||pos===2)lines.push(s('rush_attempts')+' carries',s('rush_yards')+' rush yds',s('rush_touchdowns')+' rush TD')
  if(pos>=6&&pos<=9)lines.push(s('tackles')+' tackles',s('sacks')+' sacks',s('int')+' INT')
  if(pos===10)lines.push(s('complete')+'/'+s('attempts')+' FG',s('complete_XP')+'/'+s('attempts_XP')+' XP')
  if(s('return_attempts'))lines.push(s('return_yards')+' return yds',s('return_tds')+' return TD')
  if(s('fumbles'))lines.push(s('fumbles')+' fumbles')
  if(lines.length)players.push({role,name:[get('fname'),get('lname')].filter(Boolean).join(' '),focus:!!get('rbFocus'),line:lines.join('  ·  ')})
 }
 function finish(game){
  points(game)
  const codes=game._My.slice(0,2).map(t=>String(_5n(t,'tla')).replaceAll('.',''))
  const me=Number(game._No)
  const result={codes,me,quarters,totals,players}
  setTimeout(()=>display(result),100)
 }
 function display({codes,me,quarters,totals,players}){
  const d=document.createElement('dialog')
  d.id='gameResults'
  const add=(parent,tag,text)=>{
   const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
  }
  const header=add(d,'header','FINAL  /  '+(totals[0]===totals[1]?'TIE':totals[me]>totals[1-me]?'WIN':'LOSS'))
  const done=add(header,'button','CONTINUE')
  done.onclick=()=>d.close()
  d.onclose=()=>d.remove()
  const table=add(d,'table','')
  const head=table.insertRow()
  const periods=['Q1','Q2','Q3','Q4']
  if(quarters[0].length>4)periods.push('OT')
  for(const key of ['TEAM',...periods,'FINAL'])add(head,'th',key)
  codes.forEach((code,i)=>{
   const row=table.insertRow()
   const team=add(row,'th',code)
   const logo=window.RBMresultLogo(code)
   if(logo?.naturalWidth)team.prepend(logo.cloneNode())
   for(let j=0;j<periods.length;j++)add(row,'td',quarters[i][j]||0)
   add(row,'td',totals[i])
  })
  add(d,'h2',codes[me]+'  /  PLAYER STATS')
  for(const p of players.sort((a,b)=>Number(b.focus)-Number(a.focus))){
   const row=add(d,'div','')
   if(p.focus)row.className='focus'
   add(row,'strong',p.role+'  '+p.name)
   add(row,'span',p.line)
  }
  if(!players.length)add(d,'p','No individual stats recorded.')
  document.body.append(d);d.showModal()
 }
 return {start,points,player,finish}
})()
