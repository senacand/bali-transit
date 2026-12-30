"""Publish the route strips as linked A4 sheets, using the app's own timetables."""
from scheme_art import *
from reportlab.lib.pagesizes import A4
from collections import defaultdict
import csv
W,H=A4
O.mkdir(exist_ok=True,parents=True)
book=O/'Bali Transit - Jalur bus.pdf'
p=canvas.Canvas(str(book),pagesize=A4,pageCompression=1,invariant=1)
p.setTitle('Bali Transit | Diagram jalur bus')
p.setAuthor('Bali Transit · Konsep independen')
buses=[l for l in net['lines'] if l['mode']=='bus']
codes={l['code']:l for l in net['lines']}
serves=defaultdict(list)
for l in net['lines']:
    for k in l['stops']:serves[k].append(l)
pattern=defaultdict(list)
with (ROOT.parents[1]/'data'/'stopping-patterns.csv').open(encoding='utf-8-sig') as f:
    for row in csv.DictReader(f):
        if row['line'].startswith('B') and codes[row['line']]['mode']=='bus':
            pattern[row['line'],int(row['direction'])].append(row)
metrics={v['code']:v for v in csv.DictReader((DIST/'lines.csv').read_text('utf-8-sig').splitlines())}
def fill(c):p.setFillColor(HexColor(c))
def rect(x,y,w,h,r,c):
    fill(c);p.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)
def txt(x,y,t,sz=9,c=ink,wt=530,align=0,maxw=None):
    t=str(t);w=width(t,sz,wt)
    if maxw and w>maxw:sz=sz*maxw/w;w=maxw
    fill(c);p.setFont('F'+str(wt),sz)
    p.drawString(x-w*align,H-y-sz*.35,t)
def stroke(x,y,X,Y,c,width):
    p.setLineWidth(width);p.setStrokeColor(HexColor(c));p.line(x,H-y,X,H-Y)
def arrow(x,y,w,c):
    stroke(x,y,x+w,y,c,1.1);stroke(x+w-3,y-3,x+w,y,c,1.1);stroke(x+w-3,y+3,x+w,y,c,1.1)
def link(tag,x,y,w,h):
    p.linkRect('',tag,Rect=(x,H-y-h,x+w,H-y),thickness=0)
def badge(l,x,y,w,h,label=None,click=True):
    rect(x,y-h*.5,w,h,h*(.48 if l['mode']=='metro' else .245),l['color'])
    txt(x+w/2,y,label or l['code'],h*.54,white,790,.5,w-4)
    if click and l['mode']=='bus':link(l['code'],x,y-h*.53,w,h*1.06)
def page(n,key,title):
    p.bookmarkPage(key)
    p.addOutlineEntry(title,key,level=0,closed=False)
    rect(26,23,22,22,6,blue);txt(37,34,'B',16,white,790,.5)
    txt(56,34,'Bali Transit',15,ink,790);txt(155,34,'/    Jalur bus',11,slate,620)
    txt(568,34,'SIMULASI    /    BALI',8.7,slate,700,1)
    stroke(26,56,568,56,'#d7e4f3',.85)
    stroke(26,798,568,798,'#d7e4f3',.85)
    txt(26,815,'Jaringan konsep. Rute dan waktu perjalanan merupakan simulasi.',8.6,slate,530)
    txt(565,815,str(n).zfill(3),9.5,blue,790,1)
    link('index1',26,22,205,28)
def stationCode(q,k):
    return q['code']+(str(q['stops'].index(k)+1).zfill(2) if q['mode']!='bus' else '')
assert len(buses)==98
for j in range(2):
    start=j*49
    title='Daftar jalur  /  B%02d – B%02d'%(start+1,start+49)
    page(j+1,'index'+str(j+1),title)
    txt(26,78,title,18.6,ink,790)
    rect(447,66,121,24,6,'#e8f1ff');txt(507,78,'B50 – B98   →' if not j else '←   B01 – B49',10,blue,700,.5)
    link('index'+str(2-j),447,66,121,24)
    txt(26,103,'Pilih jalur untuk melihat urutan halte, menit perjalanan, dan sambungan.',9.7,slate)
    rect(26,118,542,20,4,navy)
    for x,t,al in [(31,'Kode',0),(73,'Nama jalur',0),(222,'Halte awal',0),(371,'Halte akhir',0),(557,'Hal.',1)]:
        txt(x,128,t,8.7,white,700,al)
    for i,l in enumerate(buses[start:start+49]):
        y=146.4+i*13.23
        if i%2==0:rect(26,y-6.5,542,13,2.5,soft)
        badge(l,30,y,29,10.65,click=False)
        txt(73,y,l['name'],8.38,ink,700,0,143)
        for x,k in [(222,l['stops'][0]),(371,l['stops'][-1])]:
            txt(x,y,stops[k][0],8.26,slate,530,0,144)
        txt(557,y,str(start+i+3).zfill(3),8.3,blue,700,1)
        link(l['code'],26,y-6.6,542,13.2)
    p.showPage()
for pos,l in enumerate(buses):
    id=l['code'];color=l['color'];ks=l['stops'];v=metrics[id];direction=pattern[id,0];rev=pattern[id,1][::-1]
    assert ks==[q['stop_id'] for q in direction]==[q['stop_id'] for q in rev]
    page(pos+3,id,id+'   '+l['name'])
    badge(l,26,87,60,31,click=False)
    txt(96,87,l['name'],19.6,ink,790,0,335)
    rect(447,73,121,27,6,'#e8f1ff');txt(507.5,86,'←   Daftar jalur',10,blue,700,.5)
    link('index1' if pos<49 else 'index2',447,73,121,27)
    ends=stops[ks[0]][0]+'    ↔    '+stops[ks[-1]][0]
    txt(26,119,ends,12.5,slate,620,0,533)
    rect(26,138,542,46,7,soft)
    for j,(k,v0) in enumerate([('Panjang rute',('{:.1f}'.format(float(v['route_km']))+' km').replace('.',',')),('Jumlah halte',str(len(ks))+' halte'),('Satu arah',str(int(float(v['one_way_min'])+.5))+' menit'),('Jeda jam sibuk',str(l['head'][0])+' menit')]):
        x=39+135*j;txt(x,151,k,8.5,slate,620);txt(x,169,v0,12.4,color,790)
    txt(27,201,'Kolom waktu menunjukkan menit sejak berangkat dari ujung jalur yang dipilih.',9,slate,530)
    rect(26,214,542,22,4,navy)
    for x,title,al in [(44,'No.',.5),(67,'Halte',0),(272,'Dari awal ↓',.5),(336,'Dari akhir ↑',.5),(384,'Sambungan',0)]:
        txt(x,225,title,8.7,white,700,al)
    n=len(ks);step=min(38,501/max(n-1,1));fs=min(11.4,step*.64)
    for i,k in enumerate(ks):
        y=249+i*step
        if i%2==0:rect(58,y-step*.4,510,step*.80,3,'#f2f6fa')
    stroke(44,249,44,249+(n-1)*step,color,3.5)
    for i,k in enumerate(ks):
        y=249+i*step;stop=stops[k][0];others=[q for q in serves[k] if q!=l];transfer=len(others)>0
        r=min(8.5,step*.425)
        p.setLineWidth(1.3);p.setStrokeColor(HexColor(color));fill(color if transfer else white)
        p.circle(44,H-y,r,stroke=1,fill=1)
        txt(44,y,str(i+1).zfill(2),r*.94,white if transfer else color,790,.5)
        txt(67,y,stop,fs,ink,700 if transfer else 530,0,172)
        for x,z in [(272,direction[i]),(336,rev[i])]:
            minutes=int(float(z['arrival_seconds_from_origin'])/60+.5)
            txt(x,y,minutes,fs*.95,color if x==272 else slate,700,.5)
        others.sort(key=lambda q:(q['mode']=='bus',q['mode']=='ferry',q['code']))
        delta=min(36.8,185/max(1,len(others)))
        for j,other in enumerate(others):
            badge(other,382+j*delta,y,delta-2.6,min(14.8,step*.78),stationCode(other,k))
    txt(26,784,'B01–B98 adalah bus. Kode lain menandai stasiun kereta atau pelabuhan. Ketuk kode bus untuk berpindah jalur.',8.5,slate,530,0,542)
    p.showPage()
p.save()
shutil.copyfile(book,DIST/'bali-transit-bus.pdf')
print(book.name,book.stat().st_size,'bytes, pages',len(buses)+2)
