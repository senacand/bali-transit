'use strict';
// Public street graph. Edge ends and projection on the nearest mapped way are
// retained so a path can start halfway along a road. A position is never stored
// or transmitted by the graph. All shortest-path searches run in this tab.
const Walking=(()=>{
let x,y,head,to,link,length,name,names,loaded=false,components,sizes,prev,cost,edgeFrom,stamp,serial=0;
let buckets=new Map(),anchors=new WeakMap(),routes=new Map();
const key=(ix,iy)=>ix*4096+iy, zone=v=>Math.floor(v/320);
function init(a){
 let i=0;
 const read=()=>{let v=0,k=0,n;do{n=a[i++];v|=(n&127)<<k;k+=7}while(n>127);return v};
 const zig=()=>{let v=read();return (v>>1)^-(v&1)};
 const pos=read();names=JSON.parse(new TextDecoder().decode(a.subarray(i,i+pos)));i+=pos;
 const n=read(),m=read();let q=0;
 x=new Int32Array(n);y=new Int32Array(n);head=new Int32Array(n).fill(-1);
 to=new Int32Array(2*m);link=new Int32Array(2*m);length=new Float32Array(2*m);name=new Uint16Array(2*m);
 const put=(u,v,t)=>{to[q]=v;name[q]=t;link[q]=head[u];head[u]=q++};
 let xx=0,yy=0;
 for(let j=0;j<n;j++){
   x[j]=xx+=zig();y[j]=yy+=zig();
   for(let k=read();k>0;k--){let v=j+read(),tag=read();put(j,v,tag);put(v,j,tag)}
 }
 components=new Int32Array(n).fill(-1);sizes=[];
 const queue=new Int32Array(n);
 for(let k=0;k<n;k++){
   if(components[k]!==-1)continue;
   let h=0,r=0,c=sizes.length;queue[r++]=k;components[k]=c;
   while(h<r){
     const u=queue[h++];
     for(let a=head[u];a!==-1;a=link[a]){
       let v=to[a];if(components[v]!==-1)continue;
       queue[r++]=v;components[v]=c;
     }
   }
   sizes.push(r);
 }
 for(let a=0;a<q;a+=2){
   const u=to[a+1],v=to[a];
   const d=Math.hypot(x[u]-x[v],y[u]-y[v]);
   length[a]=length[a+1]=Math.max(d,.05);
   if(sizes[components[u]]<45)continue;
   for(let ix=zone(Math.min(x[u],x[v]));ix<=zone(Math.max(x[u],x[v]));ix++){
     for(let iy=zone(Math.min(y[u],y[v]));iy<=zone(Math.max(y[u],y[v]));iy++){
       const k=key(ix,iy);if(!buckets.has(k))buckets.set(k,[]);
       buckets.get(k).push(a);
     }
   }
 }
 prev=new Int32Array(n);cost=new Float64Array(n);edgeFrom=new Int32Array(n);stamp=new Uint32Array(n);
 loaded=true;
}
function snap(p){
 if(anchors.has(p))return anchors.get(p);
 let min=Infinity,hit=null;
 const ix=zone(p.x),iy=zone(p.y);
 for(let k=ix-1;k<=ix+1;k++)for(let j=iy-1;j<=iy+1;j++){
   for(const a of buckets.get(key(k,j))||[]){
     const u=to[a+1],v=to[a],dx=x[v]-x[u],dy=y[v]-y[u];
     const f=Math.min(1,Math.max(0,((p.x-x[u])*dx+(p.y-y[u])*dy)/(length[a]*length[a])));
     const X=x[u]+f*dx,Y=y[u]+f*dy,ds=(p.x-X)**2+(p.y-Y)**2;
     if(ds<min){
       min=ds;hit={X,Y,u,v,f,a,n:name[a],dist:Math.sqrt(ds),along:f*length[a],rest:(1-f)*length[a],group:components[u]};
     }
   }
 }
 if(hit?.dist>280)hit=null;
 anchors.set(p,hit);return hit;
}
function island(p){
 if(p.x<45300||p.y<69900)return 0;
 // Main islands and adjacent Ceningan are connected by distinct services.
 if(p.x<52600&&p.y<79100)return 1;
 return 2;
}
function same(a,b){
 if(!loaded)return true;
 const s=snap(a),d=snap(b);if(s&&d&&s.group===d.group)return true;
 return island(a)===island(b);
}
function describe(pts,ways,a,b,approx=false){
 const flat=[],cum=[],via=[];let len=0;
 for(let j=0;j<pts.length;j++){
   const [X,Y]=pts[j];
   if(!isFinite(X+Y))continue;
   let d=0;
   if(flat.length){
     d=Math.hypot(X-flat.at(-2),Y-flat.at(-1));
     if(d<.02)continue;
     len+=d;
   }
   flat.push(X,Y);cum.push(len);
   const street=names[ways[j]];
   if(street&&via.at(-1)!==street)via.push(street);
 }
 const meters=Math.round(len);
 return {kind:'walk',meters,dur:Math.ceil(meters/1.23),a,b,path:flat.length>2?{flat,cum,len}:null,via,approx};
}
function reverse(w){
 if(!w.path)return {...w,a:w.b,b:w.a};
 const {len,cum,flat}=w.path;
 const ar=[];for(let j=flat.length-2;j>=0;j-=2)ar.push(flat[j],flat[j+1]);
 return {...w,a:w.b,b:w.a,path:{len,cum:cum.map(m=>len-m).reverse(),flat:ar},via:w.via.slice().reverse()};
}
// One binary-heap Dijkstra expansion supplies all local access candidates.
function route(origin,list,limit=4600){
 const start=snap(origin);
 const result=new Map(),targets=[];
 // A passenger starting at a station can always board there, even if
 // the public walking network does not yet have the station's entrance.
 if(!start||!list.length){
   if(list.includes(origin))result.set(origin,{kind:'walk',a:origin,b:origin,dur:0,meters:0});
   return result;
 }
 for(const p of list){
   if(origin===p||T.dist(p,origin)<2){result.set(p,{kind:'walk',a:origin,b:p,dur:0,meters:0});continue}
   const end=snap(p);if(!end||end.group!==start.group)continue;
   if(end.a===start.a){
     result.set(p,describe([[origin.x,origin.y],[start.X,start.Y],[end.X,end.Y],[p.x,p.y]],[0,0,end.n,0],origin,p,end.dist+start.dist>100));continue
   }
   targets.push([p,end]);
 }
 if(!targets.length)return result;
 const heapN=[],heapC=[];let h=0;
 const id=++serial;
 function push(v,d,u,e){
   if(d>limit||stamp[v]===id&&d>=cost[v])return;
   cost[v]=d;stamp[v]=id;prev[v]=u;edgeFrom[v]=e;
   let a=h++;
   while(a){const b=(a-1)>>1;if(heapC[b]<=d)break;heapN[a]=heapN[b];heapC[a]=heapC[b];a=b}
   heapN[a]=v;heapC[a]=d;
 }
 push(start.u,start.dist+start.along,-1,start.n);
 push(start.v,start.dist+start.rest,-1,start.n);
 while(h){
   const u=heapN[0],base=heapC[0];
   h--;
   if(h){
     let a=0;
     while(a*2+1<h){
       let k=a*2+1;if(k+1<h&&heapC[k+1]<heapC[k])k++;
       if(heapC[k]>=heapC[h])break;
       heapN[a]=heapN[k];heapC[a]=heapC[k];a=k;
     }
     heapN[a]=heapN[h];heapC[a]=heapC[h];
   }
   if(base!==cost[u])continue;
   for(let e=head[u];e!==-1;e=link[e])push(to[e],base+length[e],u,name[e]);
 }
 for(const [p,end] of targets){
   const c1=stamp[end.u]===id?cost[end.u]+end.along:Infinity;
   const c2=stamp[end.v]===id?cost[end.v]+end.rest:Infinity;
   if(Math.min(c1,c2)+end.dist>limit)continue;
   const pts=[[p.x,p.y],[end.X,end.Y]],ways=[0,end.n];
   let v=c1<c2?end.u:end.v;
   while(v>=0){pts.push([x[v],y[v]]);ways.push(edgeFrom[v]);v=prev[v]}
   pts.push([start.X,start.Y],[origin.x,origin.y]);ways.push(0,0);
   const trip=describe(pts.reverse(),ways.reverse(),origin,p,end.dist+start.dist>100);
   result.set(p,trip);
 }
 return result;
}
function access(p,items,mode){
 if(!loaded)return items;
 const cacheKey=[p.id,p.x,p.y,mode].join('|');
 if(routes.has(cacheKey))return routes.get(cacheKey);
 const d=items[0]?.meters/1.24||0;
 const max=p.boards?630:Math.min(4600,Math.max(1520,d*1.6+720));
 const list=items.filter(w=>w.meters<=max*1.24).slice(0,45).map(w=>w.b);
 let paths=route(p,list,p.boards?650:Math.min(4600,max*1.75));
 let good=list.map(s=>paths.get(s)).filter(Boolean);
 if(!good.length&&!p.boards&&max<4600){
   const more=items.filter(w=>w.meters<=4600*1.24).slice(0,80).map(w=>w.b);
   paths=route(p,more,4600);good=[...paths.values()];
 }
 if(!good.length&&!p.boards){
   good=items.filter(w=>same(p,w.b)&&w.meters<=4600).slice(0,6).map(w=>({...w,approx:true}));
 }
 good.sort((a,b)=>a.meters-b.meters);
 if(routes.size>100)routes.clear();routes.set(cacheKey,good);return good;
}
function transfers(){
 for(const p of T.stations){
   if(!p.links.length)continue;
   const options=route(p,p.links.map(w=>w.b),600);
   p.links=[...options.values()].filter(w=>w.meters>0&&w.meters<=500);
 }
}
return {init,route,access,same,reverse,snap,transfers,get loaded(){return loaded}};
})();
