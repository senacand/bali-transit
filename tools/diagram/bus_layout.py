"""Spread dense stops while keeping the route order and the coastline recognisable."""
from scheme_layout import *
from scipy.spatial import cKDTree
def busLayout():
    buses=[line for line in net['lines'] if line['mode']=='bus']
    ids=list(dict.fromkeys(k for l in buses for k in l['stops']))
    physical=np.array([stops[k][1:3] for k in ids],float)
    shore=json.loads((D/'island-shore.json').read_text('utf8'))
    source=[np.array([[(x-6)*1450-66000,(y-5)*1450] for x,y in poly]) for poly in shore]
    limits=np.concatenate([physical]+source,axis=0)
    lo=limits.min(axis=0); extent=limits.max(axis=0)-lo
    # Use smoothed marginal stop density to compress sparsely served mountain areas.
    maps=[]
    for col in range(2):
        grid=np.linspace(lo[col],lo[col]+extent[col],1701)
        points=physical[:,col]
        diff=(grid[:,None]-points[None,:])/3250
        kernel=np.exp(-.5*diff**2).sum(axis=1)**.79
        mass=kernel.cumsum();mass-=mass[0];mass/=mass[-1]
        fraction=.49 if col==0 else .53
        maps.append((grid,(1-fraction)*(grid-lo[col])/extent[col]+fraction*mass))
    def proj(xy):
        return np.column_stack([np.interp(xy[:,i],*maps[i]) for i in range(2)])*[103,70.7]+[4,3.85]
    xy=proj(physical);pos=xy.copy()
    # Reserve a distinct target for every stop. This displacement applies to the diagram alone.
    for step in range(130):
        pairs=cKDTree(pos).query_pairs(.374,output_type='ndarray')
        if not len(pairs):break
        a,b=pairs.T
        delta=pos[a]-pos[b]
        length=np.linalg.norm(delta,axis=1,keepdims=True)
        delta[length[:,0]==0]=[.001,0]
        length=np.maximum(length,.001)
        move=delta*((.375-length)/length)*.41
        np.add.at(pos,a,move);np.add.at(pos,b,-move)
        if step<82:pos+=.046*(xy-pos)
    assert len(cKDTree(pos).query_pairs(.3))==0
    placed=dict(zip(ids,pos.round(4).tolist()))
    labels={}
    for name in ['gili','mela','neg','pup','kubu','amla','spk','beach','dps','tab','batu','ubud','klung','amed','sing','san','gian','nyuh','lov','seri','pesi','meng','ubung','jimba','nusa','peku','baj','suka2','cgu','semin','dal','bang','bai','teg','jung','ulu']:
        labels[name]=placed[name] if name in placed else proj(np.array([stops[name][1:3]])).round(3)[0].tolist()
    def polygon(poly):
        pts=[]
        for a,b in zip(poly,np.roll(poly,-1,axis=0)):
            pts.extend(np.linspace(a,b,max(int(np.linalg.norm(a-b)/480),1),endpoint=False))
        return np.array(s.Polygon(proj(np.array(pts))).simplify(.067).exterior.coords).round(3).tolist()
    return {'nodes':placed,'shore':[polygon(poly) for poly in source],'labels':labels}
