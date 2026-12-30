from scheme_art import *
from functools import lru_cache
from shapely.affinity import rotate
from scipy.optimize import milp, Bounds,LinearConstraint
from scipy.sparse import coo_array
from itertools import combinations
import time
t0=time.time()
# Displace the local-stop rings just far enough to clear each express track.
here={k:[p for l in stage.values() for name,p in l if name==k] for k in nodes}
poles={}
for k,pts in here.items():
    xx,yy=zip(*pts); multi=len(stationlines[k])>1
    rx=.405 if multi else .33
    x=(max(xx)+min(xx))/2;y=(max(yy)+min(yy))/2
    dx=max(0,max(xx)-min(xx)-.30)/2 if multi else 0
    dy=max(0,max(yy)-min(yy)-.30)/2 if multi else 0
    if k=='semp':x=35.46;dx=.08
    if k=='ked':x=28;y=20.3;dy=.12
    if k=='antu':y=8.26
    if k=='meng':x,y=36,20
    if k=='abian':y=20.78
    if k=='bring' or k in ('kapal','rska','luk'):x=35.02
    if k=='kargo':y+=.075
    if k=='kerta':x=64.55
    if k=='imam':y+=.1
    if k=='jpak':x=59.60
    poles[k]=(round(x,4),round(y,4),rx+dx,rx+dy)
# Place route shields on long stretches and on either side of the centre.
flags=[]
def marks(key,*pts):
    for xy in pts:flags.append((key,*xy,.85) if len(xy)==2 else (key,*xy))
marks('M1',(50,23.55),(50,46.9),(28,62.15),(36.85,52))
marks('M2',(25.1,22),(14.6,38.6),(27.5,41),(52.5,41),(77,53.1))
marks('M3',(21.98,29.02),(17,39),(17,58.05,.71),(23.6,65),(4.5,70))
marks('M4',(43,46.9),(43,36.55),(52,60.5,.73),(57.65,62),(47,66))
marks('M5',(57,47),(37,43.55),(58.2,32),(45,32))
marks('M6',(30.46,24.54),(24,31.2),(24,46.6),(21.2,57))
marks('M7',(63.08,32),(55,39),(62.8,46.2),(63.2,59))
marks('M8',(19.5,59),(47.4,59),(57.4,59))
marks('M9',(33,31.25),(32,39),(35,54))
marks('M10',(77,31,.66),(70,39.75),(70,55.4))
marks('M11',(22.6,34),(35.7,34),(51.95,29),(68.6,30.6))
marks('M12',(20.5,48),(35.7,46.9),(55.6,49.36),(74.35,51))
marks('M13',(52.7,9.7),(56.4,15.65),(66,13))
marks('R1',(7.1,9.4),(13.25,24.6),(26.5,18),(45,35.5))
marks('R2',(61,10.7),(52,17),(42,20),(48.9,37.7))
marks('R3',(53.3,39.6),(60.8,36.06,.73),(84.1,24),(103.8,26))
marks('R4',(7.5,7.54),(27.5,7.54),(44.8,6.0))
marks('R5',(63.3,6.0),(89,8),(105,21.5))
marks('R6',(24.2,58.8),(40.8,43.2),(63.55,35.21),(68,18.1))
marks('R7',(39.6,22),(53,22),(76.7,20.32),(83.7,19))
marks('R8',(36.55,9.91),(55.82,9.49),(72.5,10.2))
marks('R9',(2.92,8.4),(8.7,30.05),(19.95,22.5))
marks('R10',(22,21.87),(37.99,25),(45.06,38.1),(63,39.08),(80.5,27.73))
marks('R11',(75.32,42.32),(82,32,.73),(82,25.5,.76))
marks('R12',(56.1,18),(73.55,18.3),(85.8,17))
marks('F1',(82.7,45.7));marks('F2',(81.4,41.6))
# Some common sections have very close tracks. Keep the badge off to the side
# with a narrow pointer to its own track.
tracks={i:s.LineString([p for _,p in pts]) for i,pts in stage.items()}
badgebounds=[]
leaders=[]
for i,x,y,scale in flags:
    r=.67*scale;w=r if i[0]=='M' else r*1.21
    badgebounds.append(s.box(x-w,y-r,x+w,y+r))
    p=s.Point(x,y);ln=tracks[i];q=ln.interpolate(ln.project(p))
    if p.distance(q)>.35:leaders.append((i,x,y,q.x,q.y))
    if p.distance(q)>2.55:print('leader',i,x,y,round(p.distance(q),2))
dotbounds=[s.box(x-w-.045,y-h-.045,x+w+.045,y+h+.045) for x,y,w,h in poles.values()]
for f,bb in zip(flags,badgebounds):
    for pk,db in zip(poles,dotbounds):
        if bb.intersects(db):print('flag touches stop',f,pk)
for (idx,bb),(j,cc) in combinations(enumerate(badgebounds),2):
    if bb.intersects(cc):print('flags touch',flags[idx],flags[j])
obstacles=dotbounds+badgebounds+[s.box(-1,-1,W+1,4.86),s.box(88.1,30.15,109.5,72.4),s.box(-1,74,W+1,H)]
fast=s.STRtree(obstacles)
critical=s.STRtree([g.buffer(.198) for g in tracks.values()]+[s.LineString([(x,y),(u,v)]).buffer(.08) for _,x,y,u,v in leaders])
namebox={}
def balanced(name):
    parts=name.split(' ')
    if len(parts)<2:return []
    options=[(' '.join(parts[:i]),' '.join(parts[i:])) for i in range(1,len(parts))]
    return list(min(options,key=lambda lines:max(map(len,lines))))
# Price a little extra off-axis distance to favour natural station-label positions.
def generate(k):
    x,y,rx,ry=poles[k];name=stops[k][0]
    hub=len(stationlines[k])>1
    wt=700 if hub else 530
    sz=.63 if hub else .575
    if k in ('gili','neg','dps','sing','ubung','pup','tab','ubud','beach','gian','amla','san','nusa','ulu'):sz=.71;wt=790
    order='rlud'
    if y<9.1:order='udrl'
    if x<=5.5 and y>9:order='rlud'
    if 40<y<62 and x<18:order='lrud'
    if y>=64:order='durl'
    if 100<x<107 and y>10:order='lrdu'
    if k in ('lodu','teg','suka2','sang','kam','pup','ked','tab','pesi','meng'):order='udrl'
    if k in ('pad','mahen','pemec','pasar','gatsu','ubung','sudir','teuku','monang','dps','kero','bra','artk','sari','haya','way','tibu','sida'):order='du lr'.replace(' ','')
    poss=[]
    for rows in ([name],balanced(name)):
        if not rows:continue
        w=max(width(t,sz,wt) for t in rows)
        h=sz*(.98+1.09*(len(rows)-1))
        for idx,side in enumerate(order):
            vx,vy={'u':(0,-1),'d':(0,1),'l':(-1,0),'r':(1,0)}[side]
            base=.122+(.06 if hub else 0)
            for a in (0,.38,-.38,.92,-.92,1.45,-1.45,2.05,-2.05):
                for extra in (0,.53,1.12):
                    if vx and abs(a)>1.03:continue
                    if not vx and abs(a)>w/2+.1:continue
                    xx=x+vx*(rx+w/2+base+extra)+(a if not vx else 0)
                    yy=y+vy*(ry+h/2+base+extra)+(a if vx else 0)
                    rect=s.box(xx-w/2-.055,yy-h/2-.032,xx+w/2+.055,yy+h/2+.032)
                    charge=.46*idx+.27*(len(rows)-1)+abs(a)*(.75 if not vx else 2.5)+extra*4.6
                    if not vx and abs(a)>w/2-.31:charge+=1
                    if side in 'ud' and y<9.1 and side=='d':charge+=.68
                    poss.append((charge,rect,(xx,yy,sz,wt,rows,0)))
        for side in (-1,1):
            for ang in (-43,43):
                for ext in (.03,.68):
                    extra=ext+max(rx,ry)+.15+w/2
                    rad=math.radians(ang)
                    xx=x+math.cos(rad)*extra*side;yy=y+math.sin(rad)*extra*side
                    box=rotate(s.box(xx-w/2-.06,yy-h/2-.026,xx+w/2+.06,yy+h/2+.026),ang,origin=(xx,yy))
                    poss.append((3.32+ext*4.6+.4*len(rows),box,(xx,yy,sz,wt,rows,ang)))
    geoms=[p[1] for p in poss]
    obs=fast.query(geoms,predicate='intersects')[0]
    hit=critical.query(geoms,predicate='intersects')[0]
    charges=np.bincount(obs,minlength=len(poss))*215+np.bincount(hit,minlength=len(poss))*19
    return sorted([(p[0]+charges[i],p[1],p[2]) for i,p in enumerate(poss) if p[1].bounds[0]>.72 and p[1].bounds[2]<W-.72],key=lambda p:p[0])[:23]
def optimize():
    costs=[];opts=[];tag=[];rects=[]
    for i,key in enumerate(poles):
        pool=generate(key)
        if pool[0][0]>13:print('weak',key,round(pool[0][0],1))
        for price,rect,candidate in pool:
            costs.append(price);opts.append(candidate);tag.append(i);rects.append(rect)
    tag=np.array(tag,dtype='int32');n=len(costs);count=len(poles)
    tree=s.STRtree(rects)
    I,J=tree.query(rects,predicate='intersects')
    mask=(I<J)&(tag[I]!=tag[J])
    I,J=I[mask],J[mask];L=len(I)
    rows=np.arange(L,dtype='int32')+count
    ridx=np.concatenate((tag,rows,rows));cidx=np.concatenate((np.arange(n,dtype='int32'),I,J))
    A=coo_array((np.ones(len(ridx)),(ridx.astype('int32'),cidx.astype('int32'))),shape=(count+L,n))
    bounds=LinearConstraint(A,np.r_[np.ones(count),np.zeros(L)],np.ones(count+L))
    print('layout',n,'positions',L,'constraints',round(time.time()-t0,2),flush=True)
    res=milp(costs,integrality=np.ones(n),bounds=Bounds(0,1),constraints=bounds,options={'time_limit':20,'mip_rel_gap':0.001})
    if res.x is None:raise Exception(res.message)
    print('label cost',res.fun,'time',round(time.time()-t0,2))
    out={}
    for j in np.where(res.x>.5)[0]:
        k=list(poles)[tag[j]]
        out[k]=opts[j]
        if costs[j]>14:print('review label',k,round(costs[j],1),opts[j])
    assert len(out)==count
    return out
if __name__=='__main__':
    put('diagram_labels',optimize())
