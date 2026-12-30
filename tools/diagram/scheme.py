from diagram_layout import *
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
    a.text(56,76.53,'Peta tidak berskala. Rute bus pengumpan tersedia di peta interaktif.',.57,slate,530)
    a.text(105.98,76.53,'Peta jaringan' if index==1 else 'Indeks stasiun',.63,ink,700,'right')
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

    # Treat the white centre of the island as the principal transit canvas.
    for x,y,txt in [(18,14.95,'J E M B R A N A'),(40,13.42,'B U L E L E N G'),(94.5,20.15,'K A R A N G A S E M'),(27.45,14.95,'T A B A N A N'),(26,39.55,'B A D U N G'),(49.1,59.98,'D E N P A S A R')]:
        if txt[0]=='B' and y>35 or y>50:continue
        a.text(x,y,txt,.63,'#b0bece',620)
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
def legend():
    x=88.63
    a.rect(x,30.28,20.67,42.38,.95,white,'#c1dded',.055)
    a.text(x+1.14,31.92,'Daftar jalur',.98,ink,790,'left')
    a.text(x+19.49,31.87,'Jeda (menit)',.52,slate,620,'right')
    y=33.6
    for mode,title in [('metro','Metro'),('rail','Kereta regional'),('ferry','Kapal cepat')]:
        a.rect(x+.83,y-.55,19.07,1.09,.25,'#edf3fb')
        a.text(x+1.16,y,title.upper(),.512,'#3c587c',790,'left')
        group=[line for line in lines.values() if line['mode']==mode]
        a.text(x+19.5,y,str(len(group))+' JALUR',.45,'#5a7192',700,'right')
        y+=1.17
        for l in group:
            id=l['id'];c=l['code']
            a.group('d-code d-row',id,c+' · '+l['name'])
            a.rect(x+.92,y-.532,18.8,1.066,.16,white)
            a.badge(id,x+1.82,y,.815,False)
            a.text(x+3.17,y,l['name'],.585,ink,620,'left')
            a.text(x+19.43,y,str(l['head'][0]),.58,slate,620,'right')
            a.done()
            y+=1.134
        y+=.25
    a.line(x+1.1,69.54,x+19.53,69.54,'#e0e6ed',.044)
    a.text(x+1.25,70.48,'Jeda antarangkutan saat jam sibuk pagi.',.507,slate,530,'left')
    a.text(x+1.25,71.39,'Lihat halaman 2 untuk indeks dan kode stasiun.',.507,slate,530,'left')
def draw_network():
    for id,path in stage.items():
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
        a.group('d-code',id)
        a.line(x,y,X,Y,white,.143)
        a.line(x,y,X,Y,lines[id]['color'],.061)
        a.done()
    for id,x,y,scale in flags:a.badge(id,x,y,scale)
    for k,(x,y,rx,ry) in poles.items():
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
        a.group('d-name',k,stops[k][0]+' · '+' / '.join(codes(k)))
        for j,t in enumerate(rows):
            shift=sz*1.09*(j-(len(rows)-1)/2)
            a.text(x-math.sin(math.radians(ang))*shift,y+math.cos(math.radians(ang))*shift,t,sz,ink if wt>=620 else '#21374c',wt,ang=ang,halo=.073)
        a.done()
def second():
    a.showpage();a.out=[]
    a.rect(0,0,W,H,0,white)
    header('Indeks stasiun dan pelabuhan','256 stasiun kereta dan 2 pelabuhan di seberang Selat Badung')
    a.text(65.9,1.94,'Cari nama, lalu cocokkan petak pada halaman 1.',.65,ink,620,'left')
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
            a.text(x+19.56,y,llcell(*poles[k][:2]),.58,slate,700)
            stations=sorted(stationlines[k],key=lambda z:(z[0]!='M',z[0]!='R',int(z[1:])))
            step=1.83 if len(stations)<5 else min(1.79,8.35/len(stations))
            for ic,id in enumerate(stations):
                code=lines[id]['code']+number(k,id)
                cx=x+10.43+step*ic
                a.rect(cx,y-.365,step-.1,.73,.15,lines[id]['color'])
                a.text(cx+(step-.1)/2,y,code,.435,white,790,fit=step-.25)
    footer(2)
shore()
header('Peta jaringan kereta Bali','256 stasiun   /   13 jalur metro   /   12 jalur regional   /   2 lintasan kapal cepat')
key();legend();grid();draw_network();footer(1)
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+str(W)+' '+dstr(H)+'" width="'+str(W*unit)+'" height="'+str(round(H*unit))+'" font-family="Inter, sans-serif" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Peta jaringan kereta Bali">'+''.join(a.out)+'</svg>'
dump('schematic',{'W':W,'H':H,'unit':unit,'svg':svg,'nodes':{k:p[:2] for k,p in poles.items()},'grid':{k:llcell(*p[:2]) for k,p in poles.items()}})
second();a.finish()
if not args.draft:dump('metroPdf',base64.b64encode(file.read_bytes()).decode('ascii'))
print('PDF',file,round(file.stat().st_size/1000),'KB / diagram',len(svg))

if not args.draft:shutil.copyfile(file,DIST/'bali-transit.pdf')
