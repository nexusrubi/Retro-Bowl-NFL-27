const missingMarks=new Set(["134002", "3111", "108358", "124386", "3178", "2048", "488", "16111", "492", "2080", "129738", "2098", "2860", "3253", "3210", "108382", "507", "2985", "510", "2161", "513", "316", "2202", "2865", "2219", "125762", "527", "2248", "535", "108354", "111756", "2939", "547", "126110", "2324", "3209", "2877", "2347", "2770", "126146", "274", "2366", "561", "565", "2395", "134001", "3100", "2416", "2904", "425", "3161", "2824", "95", "3179", "599", "127991", "3236", "2831", "2615", "2562", "267", "616", "111610", "2595", "3254", "618", "620", "2637", "2646", "134000", "3214", "3237", "3212", "628", "3080", "2683", "630", "2691", "3211", "134087", "2912", "129741", "3130"])
const schoolLogo=id=>missingMarks.has(id)?null:"college-logos/"+id+".png"
let campus=null
const collegePicker=document.createElement('dialog')
collegePicker.id='collegePicker'
collegePicker.innerHTML='<header>COLLEGE FOOTBALL<button>BACK</button></header><select aria-label="College mode"><option value="pro">MY PRO • College to NFL Draft</option><option value="team">TEAM MODE • College saves</option></select><p>My Pro plays one college season before the NFL draft. Team Mode opens your original college saves.</p><input type="search" placeholder="Search 763 schools" aria-label="Find a school"><main></main>'
document.body.append(collegePicker)
collegePicker.querySelector('button').onclick=()=>collegePicker.close()
collegePicker.onkeydown=e=>e.stopPropagation()
function schoolList(){
 const list=collegePicker.querySelector('main'),term=collegePicker.querySelector('input').value.trim().toLowerCase()
 list.replaceChildren()
 const recent=localStorage.getItem('rbmSchool')
 for(const row of [...schools].sort((a,b)=>Number(b[0]===recent)-Number(a[0]===recent))){
 if(!row.slice(1,4).join(' ').toLowerCase().includes(term))continue
 const btn=document.createElement('button')
 btn.textContent=(row[0]===recent?'LAST • ':'')+row[1]
 const src=schoolLogo(row[0])
 if(src){
 const img=new Image()
 img.loading='lazy';img.decoding='async';img.alt='';img.src=src
 btn.prepend(img)
 }
 btn.style.borderLeftColor='#'+row[4]
 const personal=collegePicker.querySelector('select').value==='pro'
 const draft=personal&&localStorage.getItem(draftKey(row[0]))
 if(draft)btn.append(' • NFL DRAFT')
 btn.onclick=()=>{
 collegePicker.close()
 if(draft){showDraft(JSON.parse(draft));return}
 useSchool(row)
 if(personal)launchPlayer(campus.marks[0])
 else document.getElementById('play').click()
 }
 list.append(btn)
 }
 if(!list.children.length)list.textContent='No schools found.'
 list.scrollTop=0
}
document.getElementById('college').onclick=()=>{schoolList();collegePicker.showModal()}
collegePicker.querySelector('input').oninput=schoolList
collegePicker.querySelector('select').onchange=schoolList
function useSchool(school){
 localStorage.setItem('rbmSchool',school[0])
 const field=[school],used=new Set(['WAS','JAC'])
 const pool='333 61 194 251 130 87 228 201 52 213 30 99 294 197 2 8 57 2633 275 245 248 25 2641 2390 145 24 26 356 68 183 259 38 59 239'.split(' ')
 for(const id of pool){
 const r=schools.find(t=>t[0]===id)
 if(r&&r!==school&&field.length<32)field.push(r)
 }
 for(const t of schools)if(field.length<32&&!field.includes(t))field.push(t)
 const teams=['uid name conference division colhelmet colshirt colpants coltertiary tla defense offense wins losses ties roof rainfall snowfall helmet'.replaceAll(' ','\t')]
 const uniforms=['id\tname\ttla']
 const marks=[]
 for(const [i,[id,full,name,abbr,c1,c2]] of field.entries()){
 const clean=name.normalize('NFD').replace(/[^a-zA-Z0-9 &.-]/g,'').slice(0,15)||'College '+i
 let code=(abbr||clean).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||'UNI'
 for(let j=0;used.has(code);j++)code=code.slice(0,2)+j.toString(36).toUpperCase()
 used.add(code)
 const primary=/^[0-9a-f]{6}$/i.test(c1)&&!/^f{6}$/i.test(c1)?c1:'193a79'
 const accent=/^[0-9a-f]{6}$/i.test(c2)&&c1!==c2?c2:'ffc841',w='ffffff'
 const shirt='$'+primary
 teams.push([i,clean,i>>4,(i>>2)%4,shirt,shirt,'$ffffff','$'+accent,code,5+i%5,5+(i*7)%5,0,0,0,0,25,10,0].join('\t'))
 const sets=[[primary,accent,primary,accent,w,primary,primary,accent],[primary,accent,w,primary,primary,accent,w,primary],[w,primary,accent,primary,w,accent,primary,w],[primary,accent,primary,accent,primary,accent,primary,w]]
 uniforms.push([i,clean,code,...sets.flat().map(v=>'$'+v),0,25,10,shirt].join('\t'))
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path fill="#'+primary+'" stroke="#'+accent+'" stroke-width="5" d="M6 8H74V51L40 75 6 51Z"/><text x="40" y="48" text-anchor="middle" fill="white" font-weight="900" font-family="sans-serif" font-size="25">'+code+'</text></svg>'
 marks.push([code,clean,code,'#'+primary,'#'+accent,schoolLogo(id)||'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)])
 const first='Jay Devon Cam Nico Jude Kai Trey Drew Cole Marcus Eli Jalen Blake Chase Austin Sean'.split(' '),last='Turner Gray Hudson Walker Brooks Cooper West Lewis Graham Bell Reed White King Jones Shaw Davis Cook Scott Perry Foster Price Carter Ross Moore Hill'.split(' ')
 RBMplayers[i]=[1,2,3,4,4,6,7,9,9,10].map((p,k)=>({p,name:first[(i*3+k)%first.length]+' '+last[(i+k*7)%last.length],age:18+(i+k)%4,attributes:[5+(i+k)%3,5+(k%2),5+(k+i)%3,6],stars:3}))
 }
 campus={id:school[0],teams:teams.join('\n')+'\n',uniforms:uniforms.join('\n')+'\n',marks}
 RBMteams.splice(0,RBMteams.length,...marks)
 window.loadCollegeMarks(marks)
 document.querySelector('#players').style.display='none'
 document.querySelector('#players').disabled=true
 const tip=document.getElementById('careerTip')
 tip.textContent=school[1]+' • COLLEGE SAVES';tip.hidden=false
}
