import csv,json,math,datetime
from pathlib import Path
r=Path('work')
a=list(csv.DictReader(open(r/'stats')))
ages={x['gsis_id']:x['birth_date'] for x in csv.DictReader(open(r/'rosters'))}
groups={'QB':1,'RB FB':2,'TE':3,'WR':4,'OT G C OL':5,'DE DT DL NT':6,'LB ILB OLB MLB':7,'CB SAF DB S FS SS':9,'K':10,'P':11,'LS':12}
caps={1:[10,10,7,10],2:[6,9,10,9],3:[8,8,7,10],4:[10,6,10,8],5:[10,10,5,10],6:[10,10,5,10],7:[8,8,7,10],9:[8,6,9,10],10:[10,10,7,10]}
teams=[x['tla'].replace('.','') for x in csv.DictReader(open(r/'full/html5game/Teams.txt'),delimiter='\t')]
league={i:[] for i in teams}
for x in a:
 pos=x['position'];p=next(v for k,v in groups.items() if pos in k.split())
 team={'LA':'LAR','JAX':'JAC'}.get(x['recent_team'],x['recent_team'])
 def n(k):return float(x[k] or 0)
 gp=n('games')
 age=ages.get(x['player_id'])
 age=(2025-int(age[:4])-(age[5:]>'09-04')) if age else None
 def fmt(s):return '   ·   '.join(f'{n(k):g} {label}' for k,label in [z.split(':') for z in s.split()])
 rush=n('rushing_yards'); rec=n('receiving_yards')
 if p==1:
  value=n('passing_yards')/180+1.4*n('passing_tds')-n('passing_interceptions')+rush/55+n('rushing_tds')+n('passing_epa')/8
  line=fmt('passing_yards:YDS passing_tds:TD passing_interceptions:INT rushing_yards:RUSH')
 elif p in (2,3,4):
  value=rush+rec+60*(n('receiving_tds')+n('rushing_tds'))+n('receptions')*2
  line=fmt('rushing_yards:RUSH rushing_tds:TD receiving_yards:REC-YD receptions:REC' if p==2 else 'receptions:REC receiving_yards:YDS receiving_tds:TD targets:TGT')
 elif p in (6,7,9):
  value=n('def_tackles_solo')+n('def_tackle_assists')*.5+8*n('def_sacks')+3*n('def_tackles_for_loss')+11*n('def_interceptions')+4*n('def_pass_defended')+6*n('def_fumbles_forced')
  line=fmt('def_tackles_solo:SOLO def_sacks:SACK def_interceptions:INT def_pass_defended:PD')
 elif p==10:
  value=n('fg_made')-1.6*n('fg_missed')+.6*n('fg_made_50_59')+n('pat_made')*.1
  line=fmt('fg_made:FG fg_att:ATT fg_long:LONG pat_made:PAT')
 else:
  value=gp
  line=fmt('pt_att:PUNTS pt_yards:YDS') if p==11 else fmt('penalties:PEN penalty_yards:YDS')
 league[team].append(dict(name=x['player_display_name'],pos=pos,p=p,v=value,age=age,g=int(gp),line=line,rush=rush))
for t,rows in league.items():
 chosen=[]
 for p in [1,2,3,4,4,6,7,9,9,10]:
  u=max((o for o in rows if o['p']==p and o not in chosen),key=lambda o:o['v'])
  chosen.append(u)
 league[t]=chosen+sorted([o for o in rows if o not in chosen],key=lambda o:o['pos'])
for p,cap in caps.items():
 pool=sorted([o for rows in league.values() for o in rows[:10] if o['p']==p],key=lambda o:o['v'])
 for i,o in enumerate(pool):
  pct=i/(len(pool)-1)
  stars=4+round(6*pct)
  c=cap.copy()
  if p==1:c[2]=min(7,2+round(o['rush']/95))
  target=round(sum(cap)*stars/10)
  while sum(c)>target:
   j=max(range(4),key=lambda j:c[j]/cap[j]+([-.12,0,.08 if p==1 else -.08,.12*(1-o['g']/17)][j]))
   c[j]-=1
  o.update(attributes=c,stars=math.floor(sum(c)*10/sum(cap)+.5)/2)
for t,rows in league.items():print(t,rows[0]['name'],rows[0]['stars'])
assert len(league)==32 and sum(map(len,league.values()))==2019
(r/'players.js').write_text('const RBMplayers='+json.dumps(list(league.values()),separators=(',',':'))+';\n')
