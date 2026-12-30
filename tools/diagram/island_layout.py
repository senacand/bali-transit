"""Island overview in diagram units. Place the towns against a simplified shoreline.
Secondary stops appear in the northern inset or on the urban sheet."""
from diagram_layout import *
from island_coast import COAST, validate_coast
from collections import defaultdict
import csv
# Map coastal nodes to the nearest straight or 45 degree corridor.
P={}
for ent in """
gili:8.85:17.55 klamp:14:17.55 goris:20.2:16.05 pemu:25.7:16.05 grok:35.8:19.75 celukb:40.7:19.75 seri:46.5:19.75 lov:53:17.25 banyu:56.75:13.5 sing:59.5:13.5
pena:62.6:11 kubu:66.45:11 air:71:11 bon:75:14.1 teja:79.5:14.1 les:82.5:17.1 temb:86.2:17.1 tian:89.9:20.8 kubu2:93.3:24.2 tula:96.65:27.55 amed:100:30.9 culik:97.65:33.25 abang:97.65:36.3 amla:97.65:39.6
sumb:8.85:21.55 mela:12.4:25.1 cand:15.6:28.3 baliw:18.9:31.6 nega2:21.5:31.6 neg:24.35:31.6 neg3:27.2:31.6 mend:30.5:31.6 yeh:33.45:34.55 mede:37.5:34.55 peku:41.4:36.8 selem:47.65:43.05 baj:52.35:43.05 kram:55.7:46.4 pesi:58.45:46.4 tab:61:46.4
undi:59.5:16.25 suka:59.5:19.25 luw:64.3:35.6 meng:64.3:46.4 ubung:67.55:52.45 pup:67.55:55.5
kam:69.7:55.5 batu:72:53.2 suka2:74.7:50.5 gian:78:47.2 banja:80.95:47.2 klung:83.9:47.2 kus:86.75:47.2 bai:89.75:47.2 mangg:92.2:44.75 candi:94.8:42.15 bugb:96.3:40.65
dps:63.65:61.65 spk:65.95:59.35 ubud:71.5:43.6 teg:71.5:39.2 pay:68.35:38.55 sayan:68.35:43.6 tir:75.65:36.85 bang:80.4:39.4
san:72:56.75 kera:78:51.65 nyuh:89.65:57.4 jung:83.95:55.42
""".split():
    key,x,y=ent.split(':');P[key]=(float(x),float(y))
assert set(P)<=set(stops)
mainRoutes={}
hits=defaultdict(list)
def mainPath(line,txt,offset=(0,0)):
    pts=[];seen=[]
    for marker in txt.split():
        k,*custom=marker.split('@')
        dx,dy=map(float,custom[0].split(',')) if custom else offset
        if ',' in k:
            x,y=map(float,k.split(',')); k=''
        else:
            x,y=P[k];seen.append(k)
            hits[k].append((line,x+dx,y+dy))
        pts.append((k,[x+dx,y+dy]))
    assert seen==[k for k in lines[line]['stops'] if k in seen],(line,seen)
    mainRoutes[line]=pts
# Local and through trains remain visually separated, including at shared stops.
mainPath('R9','gili@-.32,0 sumb@-.32,0 mela@-.22,.22 cand@-.22,.22 baliw@-.14,.32 nega2 neg neg3 mend@-.14,.32 yeh@-.14,.32 mede 39.15,34.55 peku@-.22,.22 selem@-.14,.32 baj@-.14,.32 kram@-.14,.32 pesi tab',(0,.32))
mainPath('R1','gili@.32,0 8.85,21.55@.32,-.14 mela@.22,-.22 18.9,31.6@.14,-.32 neg mend@.14,-.32 33.45,34.55@.14,-.32 39.15,34.55@.14,-.32 peku@.22,-.22 47.65,43.05@.14,-.32 baj@.14,-.32 55.7,46.4@.14,-.32 pesi tab meng@-.34,-.32 64.3,49.2@-.34,.14 ubung@-.34,.14 pup@-.34,0',(0,-.32))
mainPath('R2','sing undi suka 64.3,24.05 luw meng 64.3,49.2 ubung pup')
mainPath('R4','gili klamp 18.7,17.55 goris pemu 32.1,16.05 grok celukb seri 50.5,19.75 lov banyu sing')
mainPath('R5','sing 60.1,13.5 pena kubu air 71.9,11 bon teja les temb tian kubu2 tula amed culik abang amla')
mainPath('R3','pup kam batu suka2 gian banja klung kus bai mangg candi bugb amla')
mainPath('R10','pesi@0,.96 tab@0,.96 meng@-.96,.96 64.3,49.2@-.96,.4 ubung pup@-.96,.96 kam@.4,.96 batu@.65,.65 suka2@.65,.65 gian@.65,.65',(-.96,.4))
mainPath('R6','dps spk 65.95,58.25 kam@-.3,-.65 batu@-.5,-.5 ubud teg')
mainPath('R7','meng@.38,-.56 66.54,43.6 sayan ubud 74.4,43.6 gian 80.4,44.8 bang')
mainPath('R12','pay sayan@.2,-.52 ubud@0,-.52 74.12,43.08 75.65,41.55 tir')
# Three distinct exits at Pelabuhan Sanur keep the boat strokes clear of PG.
mainPath('R11','san@0,-.61 75.65,56.14 78.5,53.29 kera@.5,0 gian@.5,0')
mainPath('F1','san@0,.61 75.71,57.36 78.75,60.4 86.65,60.4 nyuh')
mainPath('F2','san 76,56.75 77.33,55.42 jung')
assert set(P)==set(hits)
metrics={row['code']:row for row in csv.DictReader((DIST/'lines.csv').read_text('utf-8-sig').splitlines())}
def overview_art(a):
    a.rect(0,0,W,H,0,white)
    a.rect(0,4.6,W,70.25,0,'#e5f5fc')
    paths={k:tidy([p for _,p in route],.78) for k,route in mainRoutes.items()}
    validate_coast(P,hits,paths)
    for name,cmd in COAST.items():
        a.write(f'<g class="d-shore" data-island="{name}" aria-hidden="true">')
        a.path(cmd,'#cceaf8',.56,'#ffffff')
        a.path(cmd,'#a8d5e7',.11,'#fffefd')
        a.done()
    a.group('d-substrate')
    # North arrow, ocean and island names provide orientation at a glance.
    a.path([('M',106.45,8.68),('L',105.61,11.27),('L',106.45,10.79),('L',107.29,11.27),('Z',)],fill=navy)
    a.text(106.45,7.63,'U',.87,navy,790)
    for x,y,t,r in [(37,10.2,'L A U T   B A L I',0),(63.4,72.27,'S A M U D R A   H I N D I A',0),(80.65,63.35,'S E L A T   B A D U N G',0),(108.03,35.8,'S E L A T   L O M B O K',-90)]:
        a.text(x,y,t,.69,'#6899b4',620,ang=r)
    for x,y,t in [(25.4,24.4,'J E M B R A N A'),(58.98,26.6,'B U L E L E N G'),(55.1,38.2,'T A B A N A N'),(86,34.8,'K A R A N G A S E M'),(79,27,'B A N G L I'),(92.4,62.8,'N U S A   P E N I D A')]:
        a.text(x,y,t,.69,'#91a4b0',700)
    for x,y,t in [(90.16,31.2,'Gunung Agung'),(79.08,23.54,'Gunung Batur'),(61.03,30.62,'Bedugul')]:
        a.path([('M',x-.86,y+.43),('L',x,y-.85),('L',x+.86,y+.43),('Z',)],fill='#a8cab8')
        a.text(x,y+1.19,t,.63,'#6b9486',620)
    a.rect(54.6,48.7,8,2.27,.36,'#edf3ff','#bdd6ff',.06)
    a.text(58.6,49.82,'PETA 02',.86,blue,790)
    a.line(62.73,49.85,63.56,50.68,blue,.13)
    a.line(63.56,50.68,63.56,50.02,blue,.13);a.line(63.56,50.68,62.9,50.68,blue,.13)
    a.text(58.64,51.95,'Jalur metro dan stasiun',.68,slate,620)
    a.text(58.64,52.95,'di Bali Selatan',.68,slate,620)
    a.done()
    for line,pts in mainRoutes.items():
        l=lines[line];boat=line[0]=='F'; w=.42 if line in ('R1','R2','R3','R4','R5') else .29
        if line=='R10':w=.27
        a.group('d-line',line,l['code']+' · '+l['name'])
        cmd=paths[line]
        a.path(cmd,white,w+.19)
        a.path(cmd,l['color'],w,dash=[.51,.53] if boat else None)
        a.done()
    for k,(x,y) in P.items():
        pts=hits[k];ids=stationlines[k]
        many=len(ids)>1
        x0=min(q[1] for q in pts);x1=max(q[1] for q in pts);y0=min(q[2] for q in pts);y1=max(q[2] for q in pts)
        title=stops[k][0]+' · '+' / '.join(lines[j]['code'] for j in ids)
        a.group('d-stop',k,title)
        if many:
            r=.433 if k not in ('gili','sing','pup','amla','gian') else .67
            a.rect(x0-r,y0-r,x1-x0+2*r,y1-y0+2*r,r+min(x1-x0,y1-y0)/2,white,ink,.153)
            if r>.6:a.dot((x0+x1)/2,(y0+y1)/2,.195,ink)
        else:
            line=ids[0]
            a.dot(x0,y0,.47,white,lines[line]['color'],.134)
            a.text(x0,y0,str(lines[line]['stops'].index(k)+1).zfill(2),.395,ink,790)
        a.done()
    a.group('d-island-detail')
    # Label anchors are set separately from station positions so that camera
    # targeting, the page index and transfer shields refer to the stop itself.
    tags={}
    def pin(k,x,y,a='center',sz=.86,wt=620,sub=None):
        tags[k]=(x,y,a,sz,wt,sub)
    def above(k,y,sz=.86,wt=620):pin(k,P[k][0],y,'center',sz,wt)
    def side(k,dx,dy=0,sz=.85,wt=620):
        x,y=P[k];pin(k,x+dx,y+dy,'right' if dx<0 else 'left',sz,wt)
    pin('gili',9.97,15.54,'center',1.46,790)
    for k,y in [('klamp',19.05),('goris',14.5),('pemu',17.65),('grok',21.22),('celukb',18.15),('seri',21.34),('lov',18.88),('banyu',12.08),('pena',9.52),('kubu',12.55),('air',9.48),('bon',15.63),('teja',12.65),('les',18.55),('temb',15.68)]:
        above(k,y)
    pin('sing',58.84,7.26,'center',1.55,790)
    a.path([('M',59.5,8.37),('L',59.5,12.41)],'#6985a3',.101)
    side('undi',1.18);side('suka',1.12);side('tian',-1.18,.23)
    side('kubu2',-1.2,.32);side('tula',-1.16,.28);side('amed',1.06,.15,.96,700)
    side('culik',-1.12);side('abang',1.15)
    side('amla',-1.35,-.58,1.21,790)
    side('sumb',1.23);side('mela',1.23,-.11,.94,700);side('cand',1.23,-.29)
    pin('baliw',18.70,33.33);pin('nega2',20.65,29.87,'center',.76,620)
    above('neg',33.65,1.16,790);pin('neg3',27.07,33.42,'left',.78);above('mend',29.97,.94,700)
    pin('yeh',33.06,36.09);above('mede',33);side('peku',1.37,-.15,1.02,700)
    pin('selem',47.74,44.76);above('baj',41.38,.94,700);pin('kram',53.68,47.92)
    pin('pesi',58.12,44.14,'center',.78)
    pin('tab',61.06,42.92,'center',1.05,790);a.line(61,43.9,61,45.06,slate,.08)
    side('luw',-1.15,.05,1,700);side('meng',1.19,.91,.97,700)
    side('ubung',-1.92,.52);side('pup',-2.03,.18,1.11,790)
    pin('kam',69.38,59.45,'center',.815);a.line(69.38,58.7,69.7,57.55,slate,.08)
    side('batu',1.49,.76,.778);pin('suka2',73.82,48.97,'center',.75);pin('gian',77.91,43.21,'center',1.05,790);a.line(78,44.12,78,46.22,slate,.08)
    pin('banja',81.57,48.85,'center',.72);above('klung',45.63,.85,700);pin('kus',86.14,48.86,'center',.746)
    pin('bai',90.88,48.82,'center',.945,700)
    side('mangg',-1.04,-.29);side('candi',-1.18,-.05);side('bugb',-1.16,-.33,.77)
    pin('dps',62.95,63.38,'center',1.02,790,'Bandara I Gusti Ngurah Rai');side('spk',-1.06,.02)
    pin('ubud',72.19,45.23,'left',1.05,790);above('teg',37.74,.8)
    pin('pay',68.61,36.16,'center',.82);side('sayan',-1.0,-.97,.79);above('tir',35.46);side('bang',1.07,0,.97,700)
    pin('san',73.88,58.85,'center',.82,700,('Pelabuhan','Sanur'))
    pin('kera',79.44,50.97,'left',.79)
    side('nyuh',1.19,0,.91,700);pin('jung',84.36,52.14,'center',.91,700)
    a.line(83.95,52.83,83.95,54.55,slate,.08)
    assert set(tags)==set(P)
    for k,(x,y,alignment,sz,wt,sub) in tags.items():
        a.group('d-name',k,stops[k][0])
        rows=sub if isinstance(sub,tuple) else [sub or stops[k][0]]
        for j,row in enumerate(rows):
            a.text(x,y+j*sz*1.16,row,sz,ink,wt,alignment,halo=.205)
        a.done()
    for line,x,y in [('R4',30,16.05),('R4',49,19.75),('R5',69,11),('R5',84.36,17.1),('R5',97.65,37.93),('R3',85.27,47.2),('R3',73.36,51.84),('R2',64.3,29.45),('R2',64.3,40.61),('R1',45.78,39.63),('R9',43.59,41.34),('R6',71.5,47.58),('R7',80.4,42.35),('R10',67.03,54.31),('R12',75.65,39.72),('R11',78.5,50.37),('F1',80.52,60.4),('F2',79.08,55.42)]:
        if line in ('R9','R1'):
            end={(45.78,39.63):(44.59,39.51),(43.59,41.34):(44.48,40.39)}[x,y]
            a.line(x,y,*end,lines[line]['color'],.11)
        a.badge(line,x,y,.98 if line in ('R10','R3','F1','F2','R11') else 1.2)
    # Quick lookup by line colour, with separate journey lengths and durations.
    a.rect(33.6,22.82,21.24,8.48,.68,soft)
    a.text(34.66,24.04,'KERETA ANTARKOTA',.65,slate,790,'left')
    for j,line in enumerate(['R1','R2','R3','R4','R5','R9']):
        x=34.69+10.14*(j//3);y=25.85+1.89*(j%3)
        a.group('d-code d-row',line,lines[line]['name'])
        a.badge(line,x+.77,y,1.02,False)
        a.text(x+1.94,y,lines[line]['name'],.71,ink,700,'left',fit=7.64)
        a.done()
    a.text(2.57,38.89,'Ke pusat Denpasar',1.42,ink,790,'left')
    a.text(2.64,40.68,'Perjalanan langsung ke Puputan Badung',.83,slate,530,'left')
    for j,line in enumerate(['R1','R2']):
        l=lines[line];row=metrics[l['code']];x=2.4+19.33*j;y=42.4
        a.group('d-code d-row',line,l['name'])
        a.rect(x,y,18.43,7.66,.75,white,'#c5dfed',.096)
        a.badge(line,x+2.02,y+1.73,1.57,False)
        a.text(x+3.98,y+1.73,stops[l['stops'][0]][0],1.25,ink,790,'left')
        a.text(x+1,y+4.06,str(int(float(row['one_way_min'])+.5))+' menit',1.29,l['color'],790,'left')
        a.text(x+17.39,y+4.06,str(round(float(row['route_km'])))+' km',1.01,slate,620,'right')
        a.line(x+1,y+5.37,x+17.41,y+5.37,'#e1ebf3',.063)
        a.text(x+1,y+6.51,'Setiap '+str(l['head'][0])+' menit pada jam sibuk',.69,slate,530,'left')
        a.done()
    a.text(2.65,51.45,'Jarak mengikuti rute kereta. Waktu simulasi di luar waktu tunggu.',.66,slate,530,'left')
    a.rect(57.53,56.85,7.96,1.12,.14,'#e3f1fe')
    a.text(64.79,57.41,'D E N P A S A R',.74,blue,790,'right')
    a.text(77.05,68.78,'Jalur penghubung di selatan',.87,ink,790,'left')
    for j,i in enumerate(['R6','R10','R7','R11','R12','F1','F2']):
        l=lines[i];x=77.05+8.16*(j%4);y=70.52+1.8*(j//4)
        a.group('d-code d-row',i,l['name'])
        a.badge(i,x+.79,y,1,False)
        a.text(x+1.9,y,l['name'],.66,ink,620,'left',fit=5.99)
        a.done()
    a.done()
