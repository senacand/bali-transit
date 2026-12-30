from island_layout import *
from bus_layout import busLayout
import argparse
from collections import Counter
parser=argparse.ArgumentParser()
parser.add_argument('--layout',action='store_true')
parser.add_argument('--draft',action='store_true')
args=parser.parse_args()
if args.layout or not (D/'diagram_labels.json').exists():put('diagram_labels',optimize())
labels=get('diagram_labels')
O.mkdir(exist_ok=True,parents=True)
file=TMP/'draft.pdf' if args.draft else O/'Bali Transit - Peta jaringan.pdf'
a=Art(file)
def header(title,sub):
    trainicon(a,1.63,1.13,2.72)
    a.text(5.02,2.46,'Bali Transit',1.52,ink,790,'left')
    a.line(14.42,1.51,14.42,3.47,'#cbd6e3',.078)
    a.text(15.31,2.07,title,.95,ink,700,'left')
    a.text(15.34,3.18,sub,.55,slate,530,'left')
    a.line(1.66,4.58,109.34,4.58,'#d8e2ed',.057)
def footer(index):
    a.rect(0,74.8,W,H-74.8,0,white)
    a.line(1.66,74.86,109.34,74.86,'#d8e2ed',.057)
    a.text(1.73,76.53,'BALI  TRANSIT',.63,blue,790,'left')
    a.text(7.32,76.53,'Konsep independen. Semua layanan dan jadwal merupakan simulasi.',.58,slate,530,'left')
    a.text(58.7,76.53,'Peta tidak berskala. Garis pantai © OpenStreetMap contributors · openstreetmap.org/copyright' if index==1 else 'Jarak tidak berskala. Diagram bus tersedia di peta interaktif.',.566,slate,530)
    a.text(105.98,76.53,['','Seluruh Bali','Dalam kota','Indeks stasiun'][index],.63,ink,700,'right')
    a.rect(106.81,75.82,2.59,1.44,.38,navy)
    a.text(108.1,76.53,'0'+str(index),.67,white,790)
def number(k,id):return str(lines[id]['stops'].index(k)+1).zfill(2)
def codes(k):return [lines[i]['code']+number(k,i) for i in stationlines[k]]
def llcell(x,y):return chr(65+min(10,int(x/10)))+str(max(1,min(7,int((y-5)/10)+1)))
def shore():
    a.rect(0,0,W,H,0,white)
    a.path([('M',0,23),('L',11.35,34.35),('Q',11.95,34.95,11.95,35.92),('L',11.95,37.25),('Q',11.95,38,12.6,38.65),('L',14.8,40.85),('Q',15.55,41.6,15.55,42.55),('L',15.55,62.44),('Q',15.55,63.1,16.1,63.65),('L',19.36,66.91),('Q',20.06,67.61,21.07,67.61),('L',26.68,67.61),('Q',27.16,67.61,27.16,68.02),('Q',27.16,68.53,26.63,68.53),('L',4.2,68.53),('Q',3.12,68.53,2.37,69.28),('L',0,71.65),('Z',)],fill=sea)
    a.path([('M',W,27.97),('L',87.23,27.97),('Q',85.9,27.97,85.08,28.79),('L',84.7,29.17),('Q',84,29.87,84,31),('L',84,33.57),('Q',84,34.36,83.37,34.99),('L',79.74,38.62),('Q',79,39.36,79,40.71),('L',79,57.69),('Q',79,58.54,78.44,59.1),('L',73.04,64.5),('Q',72.32,65.22,72.32,66.2),('L',72.32,68.1),('Q',72.32,69,71.52,69.8),('L',66.42,74.9),('L',W,74.9),('Z',)],fill=sea)
    for x,y,w,h in [(85.12,40,3.67,2.79),(85,48,4.97,5.29)]:
        a.rect(x-w/2,y-h/2,w,h,.81,white)
    a.text(7.08,50.06,'S A M U D R A',.66,'#76b3d3',620)
    a.text(7.08,51.14,'H I N D I A',.66,'#76b3d3',620)
    a.text(82.08,57.96,'S E L A T',.5,'#76b3d3',620)
    a.text(82.08,58.83,'B A D U N G',.5,'#76b3d3',620)

def grid():
    for i in range(11):
        x=5+10*i
        for y in (5.16,74.2):
            a.text(x,y,chr(65+i),.455,'#7c8da4',700)
    for i in range(1,8):
        for x in (.5,W-.5):a.text(x,10*i,str(i),.46,'#7c8da4',700)
def key():
    a.line(59.3,2.46,61.65,2.46,blue,.235)
    a.dot(60.47,2.46,.475,white,blue,.117);a.text(60.47,2.46,'07',.38,blue,790)
    a.text(62.07,2.45,'Nomor stasiun',.62,ink,620,'left')
    a.line(69.3,2.46,71.61,2.46,'#db337e',.23)
    a.line(70.45,1.53,70.45,3.37,blue,.23)
    a.dot(70.45,2.46,.51,white,ink,.117)
    a.text(72.05,2.45,'Pindah jalur',.62,ink,620,'left')
    a.line(78.9,2.46,81.21,2.46,teal,.21)
    a.line(80.05,1.53,80.05,3.37,white,.47)
    a.line(80.05,1.53,80.05,3.37,blue,.21)
    a.text(81.66,2.45,'Tanpa perpindahan',.62,ink,620,'left')
    a.line(91.2,2.46,93.67,2.46,'#197398',.24,[.35,.35])
    a.text(94.17,2.45,'Kapal cepat',.62,ink,620,'left')
    a.rect(101.85,1.48,7.55,1.92,.46,'#ebf2fe')
    a.text(105.6,2.45,'PETA KONSEP',.59,blue,790)

def legend(order):
    x=94.25
    a.rect(x,27.69,15.3,44.38,.86,white,'#c1dded',.055)
    a.text(x+1.04,29.55,'Daftar jalur',.97,ink,790,'left')
    a.text(x+14.37,29.53,'Menit',.65,slate,620,'right')
    y=31.44
    for mode,title in [('metro','Metro'),('rail','Kereta regional'),('ferry','Kapal cepat')]:
        a.rect(x+.76,y-.62,13.78,1.24,.25,'#edf3fb')
        a.text(x+1.04,y,title.upper(),.565,'#3c587c',790,'left')
        group=[l for l in lines.values() if l['id'] in order and l['mode']==mode]
        a.text(x+14.32,y,str(len(group))+' JALUR',.51,'#5a7192',700,'right')
        y+=1.48
        for l in group:
            id=l['id'];c=l['code']
            a.group('d-code d-row',id,c+' · '+l['name'])
            a.rect(x+.9,y-.675,13.65,1.35,.17,white)
            a.badge(id,x+1.74,y,.98,False)
            a.text(x+3,y,l['name'],.687,ink,620,'left',fit=9.5)
            a.text(x+14.21,y,str(l['head'][0]),.69,slate,620,'right')
            a.done()
            y+=1.37
        y+=.39
    a.line(x+1.1,68.25,x+14.22,68.25,'#e0e6ed',.055)
    a.text(x+1,69.24,'Jeda saat jam sibuk pagi.',.645,slate,530,'left')
    a.text(x+1,70.43,'Indeks stasiun di halaman 3.',.645,slate,530,'left')
def place(tx,ty,k):
    a.pdf.saveState();a.pdf.translate(tx,ty);a.pdf.scale(k,k)
    a.write(f'<g transform="translate({tx} {ty}) scale({k})">')
def pop():
    a.done();a.pdf.restoreState()
def cut(line,start=None,finish=None):
    p=stage[line]
    first=next(i for i,q in enumerate(p) if q[0]==start) if start else 0
    last=next(i for i,q in enumerate(p) if q[0]==finish)+1 if finish else len(p)
    return p[first:last]
def used(route):
    return {k for r in route.values() for k,_ in r if k}
def north():
    a.rect(2.37,53.44,50.5,18.85,.85,white,'#b5d4e7',.091)
    a.text(3.77,55.34,'Singaraja dan sekitarnya',1.13,ink,790,'left')
    for j,i in enumerate(['M13','R8']):
        a.badge(i,27.54+10.68*j,55.34,1.13)
        a.text(28.73+10.68*j,55.36,lines[i]['name'],.73,ink,620,'left')
    a.line(3.77,56.92,51.64,56.92,'#d9e6ee',.08)
    r={'R4':cut('R4','seri'),'R5':cut('R5',finish='kubu'),'R8':stage['R8'],'M13':stage['M13'],'R2':cut('R2',finish='suka')}
    k=.975;tx=5.42-35*k;ty=60.23-8*k
    a.write('<g class="d-north">')
    place(tx,ty,k)
    draw_network(r,lambda i,x,y:i in r and x>=35 and x<79 and y<16)
    pop();a.done()
    a.text(3.76,70.63,'Perbesaran kawasan utara',.69,slate,620,'left')
    a.badge('R4',22.01,70.66,1.04);a.text(23.24,70.68,'ke Gilimanuk',.67,ink,620,'left')
    a.badge('R2',31.91,70.66,1.04);a.text(33.12,70.68,'ke Denpasar',.67,ink,620,'left')
    a.badge('R5',41.2,70.66,1.04);a.text(42.45,70.68,'ke Amlapura',.67,ink,620,'left')
    return {n:[round(p[0]*k+tx,4),round(p[1]*k+ty,4)] for n,p in poles.items() if n in used(r)}
def city():
    order={i:pts for i,pts in stage.items() if i not in ('M13','R4','R5','R8')}
    order.update(R1=[('',[11,19.35])]+cut('R1','pesi'),R9=[('',[11,19.73])]+cut('R9','pesi'),
        R2=[('',[53,16]),('',[49,20])]+cut('R2','luw'),R3=cut('R3',finish='klung')+[('',[94,24])])
    def isLocal(i,x,y):
        if i not in order:return False
        if i=='R1':return x>=21
        if i=='R9':return False
        if i=='R2':return y>=17
        if i=='R3':return x<=89
        return True
    k=1.07;tx=0;ty=-4.77
    place(tx,ty,k);shore()
    for name,x,y in [('T A B A N A N',21.95,15.04),('B A D U N G',32.69,15.04),('G I A N Y A R',88.83,15.04)]:
        a.text(x,y,name,.672,'#8b9daf',700)
    draw_network(order,isLocal)
    for i,x,y in [('R1',11,19.35),('R9',11,19.73),('R2',53,16),('R3',94,24)]:
        l=lines[i]
        a.group('d-code',i,l['name'])
        dx,dy=(1,0) if i=='R3' else (.707,-.707) if i=='R2' else (-1,0)
        a.path([('M',x+.64*dx,y+.64*dy),('L',x-.12*dx+.29*dy,y-.12*dy-.29*dx),('L',x-.12*dx-.29*dy,y-.12*dy+.29*dx),('Z',)],fill=l['color'])
        a.done()
    a.text(8.95,19.52,'ke Gilimanuk',.84,ink,700,'right')
    a.badge('R1',13.05,18.14,1.06);a.badge('R9',13.05,21,1.06)
    a.text(54.21,15.1,'ke Singaraja',.79,ink,700,'left')
    a.text(93.88,22.88,'ke Amlapura',.79,ink,700)
    a.badge('R3',91.14,24,.92)
    pop()
    a.group('d-print')
    a.rect(0,0,W,9.2,0,white)
    a.rect(1.67,5.95,107.65,2.79,.46,'#eff5fe')
    a.text(2.67,7.32,'Sambungan antarkota',.81,ink,790,'left')
    for n,(i,dest) in enumerate([('R1','Gilimanuk'),('R2','Singaraja'),('R3','Amlapura')]):
        l=lines[i];row=metrics[l['code']]
        x=19.17+22.4*n
        a.badge(i,x,7.32,1.37)
        a.text(x+1.76,7.32,dest,.85,ink,700,'left')
        a.text(x+9.05,7.34,str(int(float(row['one_way_min'])+.5))+' menit',.78,l['color'],700,'left')
    a.text(108.3,7.32,'Dari Puputan Badung  /  Peta 01',.73,slate,620,'right')
    legend(order)
    a.done()
    return {n:[round(p[0]*k+tx,4),round(p[1]*k+ty,4)] for n,p in poles.items() if n in used(order)},list(order)
def draw_network(route,include):
    take=used(route)
    for id,path in route.items():
        a.group('d-line',id,lines[id]['code']+' · '+lines[id]['name'])
        cmd=tidy([p for k,p in path],.44,lines[id].get('loop',False))
        sw=.248 if id[0]=='M' else .226
        if id[0]=='F':
            a.path(cmd,lines[id]['color'],.225,dash=[.34,.32])
        else:
            a.path(cmd,white,sw+.119)
            a.path(cmd,lines[id]['color'],sw)
        a.done()
    for id,x,y,X,Y in leaders:
        if not include(id,x,y):continue
        a.group('d-code',id)
        a.line(x,y,X,Y,white,.143)
        a.line(x,y,X,Y,lines[id]['color'],.061)
        a.done()
    for id,x,y,scale in flags:
        if include(id,x,y):a.badge(id,x,y,scale)
    for k,(x,y,rx,ry) in poles.items():
        if k not in take:continue
        paths=stationlines[k];id=paths[0];h=len(paths)>1;col=ink if h else lines[id]['color']
        a.group('d-stop',k,stops[k][0]+' · '+' / '.join(codes(k)))
        if not h and (x,y)!=tuple(here[k][0]):a.line(x,y,*here[k][0],col,.23)
        if abs(rx-ry)<.01:
            a.dot(x,y,rx+.064,white)
            a.dot(x,y,rx,white,col,.108 if h else .089)
        else:
            a.rect(x-rx-.062,y-ry-.062,2*rx+.124,2*ry+.124,min(rx,ry)+.062,white)
            a.rect(x-rx,y-ry,2*rx,2*ry,min(rx,ry),white,col,.108)
        if not h:a.text(x,y,number(k,id),.316,ink,790)
        if h and len(paths)>3:a.dot(x,y,.123,ink)
        a.done()
    for k,(x,y,sz,wt,rows,ang) in labels.items():
        if k not in take:continue
        a.group('d-name',k,stops[k][0]+' · '+' / '.join(codes(k)))
        for j,t in enumerate(rows):
            shift=sz*1.09*(j-(len(rows)-1)/2)
            a.text(x-math.sin(math.radians(ang))*shift,y+math.cos(math.radians(ang))*shift,t,sz,ink if wt>=620 else '#21374c',wt,ang=ang,halo=.073)
        a.done()
def indexPage(index):
    a.showpage();a.out=[]
    a.rect(0,0,W,H,0,white)
    header('Indeks stasiun dan pelabuhan','256 stasiun kereta dan 2 pelabuhan di seberang Selat Badung')
    a.text(65.9,1.94,'Petak 01 untuk Seluruh Bali dan 02 untuk Dalam kota.',.65,ink,620,'left')
    a.text(65.9,3.04,'Huruf menunjukkan kolom. Angka menunjukkan baris.',.59,slate,530,'left')
    a.rect(97.86,1.34,11.5,2.27,.42,'#e8f0fc')
    a.text(103.63,2.46,'A–K    /    1–7',.76,blue,790)
    sortedkeys=sorted(nodes,key=lambda k:stops[k][0].lower())
    offsets=[0,52,104,156,207,len(nodes)]
    for i in range(5):
        x=1.66+i*21.67
        keys=sortedkeys[offsets[i]:offsets[i+1]]
        a.rect(x,5.48,20.9,1.5,.34,navy)
        a.text(x+.53,6.22,'Stasiun',.6,white,700,'left')
        a.text(x+19.45,6.22,'Petak',.59,white,700)
        for j,k in enumerate(keys):
            y=7.83+j*1.279;name=stops[k][0]
            if j%2==0:a.rect(x,y-.61,20.9,1.235,.163,soft)
            a.text(x+.36,y,name,.612,ink,620,'left',fit=9.67)
            a.text(x+19.56,y,index[k],.53,slate,700)
            stations=sorted(stationlines[k],key=lambda z:(z[0]!='M',z[0]!='R',int(z[1:])))
            step=min(1.83,8.03/len(stations))
            for ic,id in enumerate(stations):
                code=lines[id]['code']+number(k,id)
                cx=x+10.43+step*ic
                a.rect(cx,y-.365,step-.1,.73,.15,lines[id]['color'])
                a.text(cx+(step-.1)/2,y,code,.435,white,790,fit=step-.25)
    footer(3)
def snapshot(title):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+str(W)+' '+dstr(H)+'" width="'+str(W*unit)+'" height="'+str(round(H*unit))+'" font-family="Inter, sans-serif" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="'+title+'">'+''.join(a.out)+'</svg>'
overview_art(a)
a.group('d-inset')
detail=north()
a.done()
a.group('d-print')
header('Seluruh Bali','Jalur antarkota dan pelabuhan utama. Lihat halaman 2 untuk metro dan semua stasiun di selatan.')
key();grid();footer(1);a.done()
outer={**detail,**P}
island={'svg':snapshot('Seluruh Bali'),'nodes':outer,'inset':detail,'lines':list(mainRoutes)+['R8','M13']}
a.showpage();a.out=[]
inner,urban=city()
a.group('d-print')
header('Dalam kota  /  Bali Selatan','Denpasar, Badung, Tabanan dan Gianyar. Panah menunjukkan sambungan ke jalur pada halaman 1.')
key();grid();footer(2);a.done()
central={'svg':snapshot('Dalam kota · Bali Selatan'),'nodes':inner,'lines':urban}
allNodes={**outer,**inner}
assert set(allNodes)==set(nodes),set(allNodes)^set(nodes)
for key,series in lines.items():
    assert set(series['stops'])<=set(k for sheet in (island,central) if key in sheet['lines'] for k in sheet['nodes']),key
index={k:('02 · ' if k in inner else '01 · ')+llcell(*p) for k,p in allNodes.items()}
indexPage(index);a.finish()
if not args.draft:
    dump('schematic',{'W':W,'H':H,'unit':unit,'nodes':allNodes,'grid':index,'sheets':{'bali':island,'city':central},'bus':busLayout()})
    dump('metroPdf',base64.b64encode(file.read_bytes()).decode('ascii'))
    shutil.copyfile(file,DIST/'bali-transit.pdf')
print('PDF',file,round(file.stat().st_size/1000),'KB / Bali',len(outer),'city',len(inner),'combined',len(allNodes))
