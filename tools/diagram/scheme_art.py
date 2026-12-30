from scheme_layout import *
from fontTools.ttLib import TTFont as TT
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from xml.sax.saxutils import escape,quoteattr
from contextlib import contextmanager
import sys
TMP=ROOT/'tmp'/'pdfs';TMP.mkdir(exist_ok=True,parents=True)
for weight in (450,530,620,700,790):
    where=TMP/('InterAtlas-v2-'+str(weight)+'.ttf')
    if not where.exists():
        f=TT(str(D/'inter.ttf'),recalcTimestamp=False)
        instantiateVariableFont(f,{'wght':weight,'opsz':14},inplace=True)
        for rec in f['name'].names:
            if rec.nameID in (1,3,4,6,16):
                rec.string=('InterAtlas-'+str(weight)).encode(rec.getEncoding())
        f.save(where)
    pdfmetrics.registerFont(TTFont('F'+str(weight),str(where)))
ink='#132946'
slate='#465975'
muted='#6b7d91'
sea='#e0f3fe'
teal='#027c76'
navy='#153657'
blue='#1361db'
white='#ffffff'
soft='#f0f4fa'
def width(t,sz,weight=530):return pdfmetrics.stringWidth(t,'F'+str(weight),sz)
def dstr(v):return str(round(v,4)).rstrip('0').rstrip('.') if '.' in str(round(v,4)) else str(int(v))
def pathstr(cmd):
    return ''.join(c[0]+' '.join(dstr(v) for v in c[1:]) for c in cmd)
def tidy(pts,r=.57,closed=False):
    p=[np.array(pts[0],float)]
    for x in pts[1:]:
        x=np.array(x,float)
        if np.linalg.norm(p[-1]-x)<.025:continue
        if len(p)>1:
            a=p[-1]-p[-2];b=x-p[-1]
            if a@b>0 and abs(a[0]*b[1]-a[1]*b[0])/(np.linalg.norm(a)*np.linalg.norm(b))<.004:p.pop()
        p.append(x)
    if len(p)<2:return []
    if closed:p=[(p[0]+p[1])*.5]+p[1:]+[(p[0]+p[1])*.5]
    cmd=[('M',*p[0])]
    for a,b,c in zip(p,p[1:],p[2:]):
        u=a-b;v=c-b;du=np.linalg.norm(u);dv=np.linalg.norm(v)
        d=min(r,du*.48,dv*.48)
        aa=b+u*d/du;cc=b+v*d/dv
        cmd+=[('L',*aa),('Q',*b,*cc)]
    cmd.append(('L',*p[-1]))
    return cmd
class Art:
    def __init__(self,file):
        self.out=[]
        self.pdf=canvas.Canvas(str(file),pagesize=(841/25.4*72,594/25.4*72),pageCompression=1,invariant=1)
        self.pdf.setTitle('Bali Transit | Peta jaringan kereta')
        self.pdf.setAuthor('Bali Transit · Konsep independen')
        self.R=841/25.4*72/W
        self.frame()
    def frame(self):
        p=self.pdf;p.translate(0,H*self.R);p.scale(self.R,-self.R)
        p.setLineCap(1);p.setLineJoin(1)
    def showpage(self):self.pdf.showPage();self.frame()
    def finish(self):self.pdf.save()
    def write(self,s):self.out.append(s)
    def group(self,cl='',key='',title=''):
        attrs='class="'+cl+'"'
        if key:attrs+=' data-key="'+key+'"'
        self.write('<g '+attrs+'>'+('<title>'+escape(title)+'</title>' if title else ''))
    def done(self):self.write('</g>')
    def sty(self,fill=None,stroke=None,sw=0,dash=None):
        p=self.pdf
        w=' fill="'+(fill or 'none')+'"'
        if fill:p.setFillColor(HexColor(fill))
        if stroke:
            p.setStrokeColor(HexColor(stroke));p.setLineWidth(sw)
            w+=' stroke="'+stroke+'" stroke-width="'+dstr(sw)+'"'
        if dash:p.setDash(dash);w+=' stroke-dasharray="'+' '.join(map(str,dash))+'"'
        elif stroke:p.setDash()
        return w
    def path(self,cmd,stroke=None,sw=.2,fill=None,dash=None):
        if not cmd:return
        p=self.pdf;sty=self.sty(fill,stroke,sw,dash)
        g=p.beginPath();x=y=0
        for c in cmd:
            op=c[0];v=c[1:]
            if op=='M':g.moveTo(*v)
            elif op=='L':g.lineTo(*v)
            elif op=='Q':
                a,b,d,e=v;g.curveTo(x/3+2*a/3,y/3+2*b/3,d/3+2*a/3,e/3+2*b/3,d,e)
            elif op=='C':g.curveTo(*v)
            elif op=='Z':g.close()
            if len(v):x,y=v[-2:]
        p.drawPath(g,stroke=int(bool(stroke)),fill=int(bool(fill)))
        self.write('<path d="'+pathstr(cmd)+'"'+sty+'/>')
    def line(self,x,y,X,Y,col,sw=.08,dash=None):self.path([('M',x,y),('L',X,Y)],col,sw,dash=dash)
    def rect(self,x,y,w,h,r,col,stroke=None,sw=0):
        sty=self.sty(col,stroke,sw)
        self.pdf.roundRect(x,y,w,h,r,stroke=int(bool(stroke)),fill=int(bool(col)))
        self.write(f'<rect x="{dstr(x)}" y="{dstr(y)}" width="{dstr(w)}" height="{dstr(h)}" rx="{dstr(r)}"'+sty+'/>')
    def dot(self,x,y,r,col,stroke=None,sw=0):
        sty=self.sty(col,stroke,sw)
        self.pdf.circle(x,y,r,stroke=int(bool(stroke)),fill=int(bool(col)))
        self.write(f'<circle cx="{dstr(x)}" cy="{dstr(y)}" r="{dstr(r)}"'+sty+'/>')
    def text(self,x,y,t,sz=.54,color=ink,wt=530,align='center',ang=0,halo=0,fit=None):
        if not t:return
        w=width(t,sz,wt)
        if fit and w>fit:sz=sz*fit/w;w=fit
        off={'left':0,'center':-.5,'right':-1}[align]*w
        base=sz*.354
        p=self.pdf;p.saveState();p.translate(x,y);p.rotate(ang);p.scale(1,-1)
        p.setFont('F'+str(wt),sz)
        if halo:
            p.setStrokeColor(HexColor(white));p.setLineWidth(halo);p.setDash()
            a=p.beginText(off,-base);a.setFont('F'+str(wt),sz);a.setTextRenderMode(1);a.textOut(t);a.setTextRenderMode(0);p.drawText(a)
        p.setFillColor(HexColor(color));p.drawString(off,-base,t);p.restoreState()
        extra=(f' stroke="{white}" stroke-width="{halo}" paint-order="stroke"' if halo else '')
        tr=f' transform="rotate({ang} {dstr(x)} {dstr(y)})"' if ang else ''
        self.write(f'<text x="{dstr(x+off)}" y="{dstr(y+base)}" font-size="{dstr(sz)}" font-weight="{wt}" fill="{color}"{tr}{extra}>{escape(t)}</text>')
    def badge(self,id,x,y,scale=1,interactive=True):
        l=lines[id];col=l['color'];code=l['code'];r=scale
        if interactive:self.group('d-code',id,code+' · '+l['name'])
        if l['mode']=='metro':self.dot(x,y,.62*r,col,white,.08*r)
        else:self.rect(x-.748*r,y-.515*r,1.496*r,1.03*r,.245*r,col,white,.08*r)
        self.text(x,y,code,.51*r,white,790)
        if interactive:self.done()
def trainicon(a,x,y,w):
    a.rect(x,y,w,w,w*.285,blue)
    a.rect(x+.216*w,y+.165*w,w*.568,w*.567,w*.138,white)
    for dx in [.41,.59]:a.rect(x+(dx-.074)*w,y+.327*w,w*.148,w*.147,w*.023,blue)
    a.rect(x+.423*w,y+.22*w,.154*w,.045*w,.016,blue)
    for dx in [.34,.66]:
        a.dot(x+dx*w,y+.599*w,.043*w,blue)
        a.line(x+dx*w,y+.69*w,x+(.26 if dx<.5 else .74)*w,y+.818*w,white,w*.067)
    a.line(x+.29*w,y+.758*w,x+.71*w,y+.758*w,white,w*.052)
