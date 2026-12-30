'use strict';
const BaliMap=(()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rad=Math.PI/180;
const ll=(lon,lat)=>({x:(lon-115)*110100,y:(-lat-8)*110600});
const pos=(x,y)=>({x:x*11.01,y:y*11.06});
const atlas={
  south:{n:'South Bali',x:22500,y:76500,w:20400,h:21600},
  bali:{n:'All Bali',x:8040,y:50800,w:149000,h:94800},
  den:{n:'Denpasar',x:24300,y:73750,w:10300,h:10800},
  kuta:{n:'Kuta & Legian',x:19320,y:79000,w:5400,h:8000},
  air:{n:'Bandara & Jimbaran',x:19300,y:84980,w:6900,h:9500},
  canggu:{n:'Canggu & Seminyak',x:17000,y:72420,w:8500,h:9300},
  sanur:{n:'Sanur',x:27970,y:75690,w:7000,h:7600},
  ubud:{n:'Ubud & Gianyar',x:31300,y:57500,w:15100,h:15300},
  tab:{n:'Tabanan & Mengwi',x:16000,y:60900,w:11400,h:9500},
  north:{n:'Singaraja & Lovina',x:8240,y:15250,w:19000,h:13000},
  west:{n:'Gilimanuk & Negara',x:-46900,y:29700,w:44700,h:35200},
  east:{n:'East Bali',x:53100,y:49200,w:56800,h:44000},
  nusa:{n:'Nusa Islands',x:57600,y:81710,w:26700,h:21500}
};
const groups={},labels=[],areas=[],major=[],villagesList=[],poi=[],streetsText=[],gazetteer=[];
let land=new Path2D(),coarse=new Path2D(),neighbours=new Path2D(),popCanvas,hasRelief=false;
const relief=new Image();
const shapes=new Map(),lineById=new Map(),routes=[],sprites=new Map();
const iconPaths={Plane:'M22.1 2c1 1-.7 3.5-2.2 5L16 11l1 9-1.8 1.7-3.9-7.4-4.8 4 .5 2.3-1.3 1.3-2-3.6L.5 16l1.4-1.1 2.5.7 4.1-4.8-7-4 1.6-1.7L12 6.6l4-3.4C18 1.5 21.2 1 22.1 2Z',School:'M2 9 12 4l10 5-10 5ZM6 12v5c4 3 8 3 12 0v-5m4-3v8',Port:'M12 8v13m-8-7C5 22 19 22 20 14m-18 2 2-3 3 2m10 0 3-2 2 3M8 11h8M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0',Work:'M3 7h18v13H3ZM9 7V4h6v3M3 12h18m-9-2v4',Hospital:'M12 6v12M6 12h12',Mountain:'m2 19 6-13 4 7 3-10 7 16Z',Heart:'M12 21 3 12C-3 4 8-1 12 7 16-1 27 4 21 12Z',Star:'M12 2 15 8 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 8Z',Tree:'M12 2 4 11h4l-5 6h18l-5-6h4ZM12 17v5'};
for(const [key,d] of Object.entries(iconPaths))shapes.set(key,new Path2D(d));
const natural=[
  ['Bali Sea',1200,-170,1,19,1],['Indian Ocean',-1770,7780,1,14,1],['Indian Ocean',1263,7810,16,44,1],['Badung Strait',3503,7360,10,31,1],['Badung Strait',3017,7255,32,60,1],
  ['Bali Strait',-6035,2857,5,34,1,-69],['Lombok Strait',7270,5450,6,21,1,-72],['Benoa Bay',1975,7468,35,200,1],['Jimbaran Bay',1428,7671,42,280,1],['Bali Sea',1380,440,18,70,1],['Badung Strait',2775,7573,60,180,1],
  ['JAVA',-6770,2100,2,17,2],['LOMBOK',8840,5930,1,16,2],['NUSA PENIDA',5360,7470,4,22,2],['Nusa Lembongan',4482,6874,17,60,2],
  ['Mount Agung',5081,3429,4,70,3],['Mount Batur',3757,2420,5,72,3],['Lake Batur',4132,2608,11,60,1],['Bali Barat',-4871,2124,6,25,4],['Tamblingan',973,2650,14,82,1],['Lake Beratan',1734,2684,22,90,1],['Mount Batukaru',901,3360,10,65,3]
];
const primary=[
  ['Denpasar','pup',1,23],['Kuta','beach',10,19],['Singaraja','sing',1,19],['Gilimanuk','gili',1,17],['Amlapura','amla',1,16],['Negara','neg',1,16],['Ubud','ubud',1,17],['Tabanan','tab',1,17],['Sanur','sanur',15,18],['Canggu','cgu',12,18],['Jimbaran','jimba',15,17],['Nusa Dua','nusa',9,17],['Gianyar','gian',5,16],['Semarapura','klung',7,15],['Bangli','bang',5,16],['Mengwi','meng',14,16],['Seminyak','semin',16,16],['Legian','legi',21,15],['Kerobokan','kero',30,15],['Uluwatu','ulu',9,16],['Lovina','lov',5,15],['Seririt','seri',5,15],['Pemuteran','pemu',5,15],['Kintamani','kint',6,15],['Bedugul','bed',6,15],['Padangbai','bai',7,15],['Amed','amed',5,15],['Tulamben','tula',11,14],['Tejakula','teja',5,15],['Pekutatan','peku',6,15],['Bajera','baj',8,15],['Sukawati','suka2',16,15],['Dalung','dal',22,15],['Batubulan','batu',24,15],['Benoa','tanj',25,15],['Ungasan','ung',17,15],['Pecatu','pec',18,15],['Sempidi','semp',28,15],['Renon','ren',41,15],['Sesetan','sese',43,15],['Ubung','ubung',25,15]
];
const jobs=new Set(['market','hospital','airport','port','office','hotel','mall','shop','terminal']);
const schools=new Set(['campus','school']);
const pointTint={office:'#7665b6',campus:'#8263dc',school:'#8555cb',port:'#207bb7',hospital:'#ce5363',airport:'#2162cc',mall:'#9472c5',shop:'#8a74b7',park:'#2c965f',stadium:'#399673',beach:'#248a9f',terminal:'#1b78ab',market:'#b27121',mountain:'#418457',hotel:'#b35e92',sight:'#41897b',museum:'#9855a5'};
const areaColors=['#f6eed3','#ffdaa4','#fdaa66','#f97453','#c93352','#832451'];
const opts={labels:true,vehicles:true,buses:true,filter:'all',overlay:'none',focus:null,hover:null,trip:null,station:null,place:null,from:null,to:null,saved:[],user:null};
let canvas,layer,mini,c,u,wrap,w,h,ratio=1,ctr={x:0,y:0},port,worldWidth,worldHeight;
let view={x:22500,y:76500,z:36},viewId='south',gesture=null,flyToken=0,raf=0,settle=0,panFast=false,dayTime=27000,hovered=null,lastVehicle=0,paintId=0,firstDraw=false,mouseXY=null;
let stationHits=[],hitLabels=[],vehicleHits=[],poiHits=[],visibleLines=[],densityLegend=false,baseReady=false,rootScale=1;
let clickFn=()=>{},moveFn=()=>{},readyFn=()=>{},loadingDone=false,follow=null;
const scale=()=>view.z/1000;
const project=(x,y)=>[ctr.x+(x-view.x)*scale(),ctr.y+(y-view.y)*scale()];
const world=(x,y)=>({x:view.x+(x-ctr.x)/scale(),y:view.y+(y-ctr.y)/scale()});
const screen=a=>project(a.x,a.y);
let ox=0,oy=0,snapshot=null,motion=null,paintingMap=false;
const inScreen=(x,y,p=0)=>paintingMap?x>=-ox-p&&y>=-oy-p&&x<=w+ox+p&&y<=h+oy+p:x>=-p&&y>=-p&&x<=w+p&&y<=h+p;
const hitPad=()=>window.matchMedia('(pointer:coarse)').matches?8:0;
let minZ=3;
function layout(){
  const box=wrap.getBoundingClientRect();
  w=Math.round(box.width);h=Math.round(box.height);
  ratio=Math.min(devicePixelRatio||1,w<800?2.25:2);
  if(w<1||h<1)return;
  const margin=clamp((Math.sqrt(6200000/(w*h*ratio**2))-1)*.5,0,.195);
  ox=Math.ceil(w*margin*ratio)/ratio;oy=Math.ceil(h*margin*ratio)/ratio;
  snapshot=null;
  for(const el of [canvas,layer]){
    const dx=el===canvas?ox:0,dy=el===canvas?oy:0;
    const width=Math.round((w+2*dx)*ratio),height=Math.round((h+2*dy)*ratio);
    if(el.width!==width||el.height!==height){
      el.width=width;el.height=height;
      if(el===canvas)Object.assign(el.style,{left:-dx+'px',top:-dy+'px',right:'auto',bottom:'auto',width:(w+2*dx)+'px',height:(h+2*dy)+'px',transformOrigin:'0 0'});
    }
  }
  rootScale=clamp(parseFloat(getComputedStyle(document.documentElement).fontSize)/16,.9,1.4);
  const mobile=document.body.classList.contains('mobile'),closed=document.body.classList.contains('collapsed');
  const panel=document.getElementById('panel').getBoundingClientRect();
  const top=mobile?Math.max(96,document.getElementById('tools').getBoundingClientRect().bottom+4):Math.max(68,document.getElementById('sim').getBoundingClientRect().bottom+2);
  port={x0:mobile?12:closed?18:panel.right+16,y0:top,x1:w-(mobile?12:16),y1:mobile?Math.min(h-30,Math.max(h*.43,panel.top-16)):h-24};
  if(mobile&&document.body.dataset.sheet==='full')port.y1=Math.round(h*.69);
  ctr={x:(port.x0+port.x1)/2,y:(port.y0+port.y1)/2};
  worldWidth=port.x1-port.x0;worldHeight=port.y1-port.y0;
  minZ=Math.max(1.15,Math.min(worldWidth/165,worldHeight/112)*.78);
  if(!firstDraw){firstDraw=true;region('south',0)}
  else{bound();invalidate()}
}
function bound(){
  view.z=clamp(view.z,minZ,940);
  const hx=Math.max(2900,worldWidth/scale()*.21),hy=Math.max(2800,worldHeight/scale()*.21);
  view.x=clamp(view.x,-63600-hx,78900+hx);
  view.y=clamp(view.y,6400-hy,95600+hy);
}
function fly(x,y,z,time=460){
  const id=++flyToken,ctx={...view};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)time=0;
  let start=performance.now();
  z=clamp(z,minZ,940);
  const tick=ts=>{
    if(id!==flyToken)return;
    const v=time?clamp((ts-start)/time,0,1):1,e=1-(1-v)**3;
    view={x:ctx.x+(x-ctx.x)*e,y:ctx.y+(y-ctx.y)*e,z:ctx.z*(z/ctx.z)**e};
    bound();invalidate(v<.995);
    if(v<1)requestAnimationFrame(tick);else moveFn();
  };
  tick(start);
}
function region(id,time){
  viewId=id;const a=atlas[id];if(!a)return;
  let ratio=Math.min(worldWidth/a.w,worldHeight/a.h)*1000;
  if(id==='south'){
    const narrow=worldWidth<670;
    ratio=narrow?Math.min(worldWidth/17.1,worldHeight/18.9):Math.min(worldWidth/20.8,worldHeight/21.55);
    if(worldHeight<580&&worldWidth>650)ratio*=1.09;
    if(worldWidth<500)ratio=Math.min(worldWidth/18.05,worldHeight/16.4);
  }
  fly(a.x,a.y,ratio,time);
}
function fit(pts,time=500,max=250){
  if(!pts?.length)return;
  viewId=null;
  let x=Infinity,X=-Infinity,y=Infinity,Y=-Infinity;
  for(const p of pts){
    const px=p.x??p[0],py=p.y??p[1];x=Math.min(x,px);X=Math.max(X,px);y=Math.min(y,py);Y=Math.max(Y,py)
  }
  const mob=w<740;
  const pinned=!!(opts.trip||opts.from||opts.to);
  const z=Math.min(Math.max(136,worldWidth-(mob?80:184))/Math.max(650,X-x),Math.max(72,worldHeight-(mob?(pinned?116:76):134))/Math.max(650,Y-y))*1000;
  fly((x+X)/2,(y+Y)/2,Math.min(z,max),time);
}
function zoom(factor,px=ctr.x,py=ctr.y,time=255){
  viewId=null;const pivot=world(px,py),z=clamp(view.z*factor,minZ,940);
  fly(pivot.x-(px-ctr.x)*1000/z,pivot.y-(py-ctr.y)*1000/z,z,time);
}
function go(p,z=135,time=420){viewId=null;fly(p.x,p.y,z,time)}
async function decode(base){
  const a=atob(base),src=new Uint8Array(a.length);
  for(let i=0;i<a.length;i++)src[i]=a.charCodeAt(i);
  if(!self.DecompressionStream)throw new Error('A modern browser is required for offline street data.');
  const stream=new Blob([src]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function unpack(data){return JSON.parse(new TextDecoder().decode(await decode(data)))}
function parseGeo(arr,scene=baseScene()){
  const {land,coarse,neighbours,areas,groups}=scene;
  let i=0;
  function read(){let v=0,bit=0,num;do{num=arr[i++];v|=(num&127)<<bit;bit+=7}while(num&128);return v}
  const val=()=>{const a=read();return (a>>1)^(-(a&1))};
  const local={};
  while(i<arr.length){
    const k=arr[i++],n=read();let x=0,y=0;
    let x0=1e10,y0=1e10,x1=-1e10,y1=-1e10;
    const ar=[];
    for(let j=0;j<n;j++){
      x+=val();y+=val();
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      ar.push(x,y);
    }
    const fill=k<12||k===16||k===17||k>=50;
    const size=Math.max(x1-x0,y1-y0);
    const bucket=k>=50||k<2?0:k>=20?1:size>400?3:size>130?2:size>42?1:0;
    let pid=k<2||k>=50?k:k+' '+bucket+' '+(x0>>12)+' '+(y0>>12);
    let g=local[pid];
    if(!g){
      g=local[pid]={x0,y0,x1,y1,bucket,k,p:k===0?neighbours:k===1?land:new Path2D()};
      (groups[k]??=[]).push(g);
      if(k>=50)areas[k-50]=g;
    }
    g.x0=Math.min(g.x0,x0);g.x1=Math.max(g.x1,x1);
    g.y0=Math.min(g.y0,y0);g.y1=Math.max(g.y1,y1);
    const p=g.p;p.moveTo(ar[0],ar[1]);
    for(let j=2;j<ar.length;j+=2)p.lineTo(ar[j],ar[j+1]);
    if(fill)p.closePath();
    if(k===1&&size>400){
      coarse.moveTo(ar[0],ar[1]);let px=ar[0],py=ar[1];
      for(let j=2;j<ar.length;j+=2)if(Math.hypot(ar[j]-px,ar[j+1]-py)>105){coarse.lineTo(ar[j],ar[j+1]);px=ar[j];py=ar[j+1]}
      coarse.closePath();
    }
  }
}
const idle=()=>new Promise(resolve=>setTimeout(resolve,12));
async function loadData(){
  try{
    relief.onload=()=>{hasRelief=true;invalidate()};
    relief.src=window.TerrainSrc||'relief.webp';
    parseGeo(await decode(coast));
    parseGeo(await decode(arterials));
    await relief.decode().then(()=>{hasRelief=true}).catch(()=>{});
    baseReady=true;previewIsland();invalidate();
    const background=prepareBackground();
    parseGeo(await decode(districts));
    const pop=new Uint16Array((await decode(popgrid)).buffer),[, ,dx,dy,W,H]=popdef;
    popCanvas=document.createElement('canvas');popCanvas.width=W;popCanvas.height=H;
    const p=popCanvas.getContext('2d'),a=p.createImageData(W,H);
    for(let i=0;i<pop.length;i++){
      const value=pop[i]*1e6/(dx*dy);
      if(!value)continue;
      const j=value<250?0:value<1000?1:value<2500?2:value<5000?3:value<10000?4:5;
      a.data.set([...areaColors[j].slice(1).match(/../g).map(x=>parseInt(x,16)),160+13*j],i*4);
    }
    p.putImageData(a,0,0);
    const pts=await unpack(interest);
    for(let i=0;i<pts.length;i++){
      const [n,k,x,y,src]=pts[i];poi.push({id:'poi'+i,n,k,x,y,src,p:src?3:0});
    }
    villagesList.push(...(await unpack(villages)).map(([n,k,x,y],i)=>({id:'vlg'+i,n,k,x,y})));
    streetsText.push(...await unpack(roadnames));
    if(window.placenames){
      const [admin,stationLocal,pi,vi,extra]=await unpack(placenames);
      const decorate=(p,i)=>{
        if(!admin[i])return;
        const [v,d,k]=admin[i];
        const here=[v,d,k].filter((name,j,a)=>name&&a.indexOf(name)===j&&name.toLowerCase()!==p.n.toLowerCase());
        p.area=here.join(', ')||k;
        p.village=v;p.district=d;p.regency=k;
      };
      for(const s of T.stations)decorate(s,stationLocal[s.id]);
      poi.forEach((s,i)=>decorate(s,pi[i]));
      villagesList.forEach((s,i)=>decorate(s,vi[i]));
      extra.forEach(([n,k,x,y,loc,estimate],i)=>{
        const s={id:'geo'+i,n,k,x,y,estimate};decorate(s,loc);gazetteer.push(s);
      });
    }
    await background;
    if(window.walkgraph){
      await idle();
      Walking.init(await decode(walkgraph));
      Walking.transfers();
    }
    loadingDone=true;readyFn();document.body.dataset.ready='true';
  }catch(e){console.error(e);document.getElementById('loadError').hidden=false}
}
function geoVisible(g,b){return g.x1>b.x0&&g.x0<b.x1&&g.y1>b.y0&&g.y0<b.y1}

// Cached terrain and street layers share one renderer. The worker receives only
// the bundled map geometry and a local viewport; no map service is contacted.
function picture(c,frame,scene){
  const {x,y,z,width,height,res}=frame;
  const k=z/1000,px=1/k;
  const b={x0:x-px*30,y0:y-px*30,x1:x+px*(width/res+30),y1:y+px*(height/res+30)};
  const {land,neighbours,coarse,groups,relief,reliefDef}=scene;
  c.fillStyle='#a7d7f8';c.fillRect(0,0,width,height);
  c.save();c.scale(k*res,k*res);c.translate(-x,-y);
  const hasRelief=!!relief;
  c.lineCap=c.lineJoin='round';
  let shape=z<13?coarse:land;
  const lines=(p,col,str)=>{c.strokeStyle=col;c.lineWidth=str*px;c.stroke(p)};
  c.fillStyle='#e1ebdc';c.fill(neighbours);
  lines(neighbours,'#96cfe7',1.5);
  lines(shape,'#a7dcf4',Math.min(z*1.25,66));
  lines(shape,'#b1e2f3',Math.min(z*.63,38));
  lines(shape,'#bde7f2',Math.min(z*.31,20));
  lines(shape,'#88c7de',1.2);
  c.fillStyle='#eef0ea';c.fill(shape);
  if(hasRelief){
    c.save();c.clip(shape);
    const [x,y,X,Y]=reliefDef;
    c.drawImage(relief,x,y,X-x,Y-y);c.restore();
  }
  function polygons(type,col,min){
    c.fillStyle=col;
    for(const g of groups[type]||[])if(g.bucket>=min&&geoVisible(g,b))c.fill(g.p);
  }
  function stroke(type,col,str,min=0){
    c.strokeStyle=col;c.lineWidth=str*px;
    for(const g of groups[type]||[])if(g.bucket>=min&&geoVisible(g,b))c.stroke(g.p);
  }
  let min=z<11?3:z<29?2:z<90?1:0;
  {
    polygons(2,'#d4ebce99',Math.max(min,z<100?2:0));
    polygons(3,'#b6dfbcba',min);
    polygons(7,'#e9ebefad',min);
    polygons(4,'#baebc1c4',min);
    polygons(17,'#d9e6d9',Math.max(min,z<90?3:0));
    polygons(16,'#f3e7dbae',Math.max(min,z<62?2:0));
    polygons(8,'#d9dfe8',min);
    polygons(9,'#e0ddf0',min);
    polygons(10,'#f6d9db',min);
    polygons(11,'#bce4c4',min);
    polygons(5,'#fff0c8',min);
  }
  polygons(6,'#9dd3ef',min);
  if(z>7)stroke(13,'#a5d3ec',clamp(z*.014,1.1,9),0);
  if(z>39)stroke(14,'#b4daed',clamp(z*.006,.8,3));
  if(z>24)stroke(15,'#b6c0d2',clamp(z*.023,1.4,17));
  stroke(12,'#a7b2c6',clamp(z*.084,2.4,63));
  if(z>=11){
    const rw=clamp((z/34)**.62,.55,7);
    {
      if(z>154)stroke(26,'#ffffffad',Math.max(1.2,rw*.64));
      if(z>45)stroke(25,'#ffffffda',Math.max(1,rw*.88));
      if(z>100)stroke(24,'#d7dbe1',rw*1.5+.74);
      if(z>16)stroke(24,z>=30?'#fff':'#ffffffb8',Math.max(.75,rw*1.38));
    }
    if(z>20)stroke(23,'#d4d8dd',rw*1.87+1.2);
    if(z>15)stroke(22,'#d4d7d8',rw*2.04+1.4);
    stroke(21,'#d1d5d7',rw*2.35+1.4);
    stroke(20,'#d2d4ce',rw*2.7+1.65);
    if(z>14)stroke(23,'#fff',rw*1.87);
    stroke(22,'#fff',rw*2.12);stroke(21,'#fffdf5',rw*2.35);
    stroke(20,'#fff9de',rw*2.75);
  }else{
    stroke(22,'#ffffffc4',.78);stroke(21,'#ffffffef',1.25);stroke(20,'#fffdf4',1.85);
  }
  c.restore();
}
function backgroundThread(){
  let scene,ctx;
  self.onmessage=async({data})=>{
    try{
      if(data.shape){
        scene={groups:{},areas:[],land:new Path2D(),coarse:new Path2D(),neighbours:new Path2D(),relief:data.relief,reliefDef:data.reliefDef};
        for(const raw of data.shape)parseGeo(await decode(raw),scene);
        self.postMessage({ready:true});
        return;
      }
      const {width,height}=data;
      if(!ctx||ctx.canvas.width!==width||ctx.canvas.height!==height){
        ctx=new OffscreenCanvas(width,height).getContext('2d',{alpha:false});
      }
      picture(ctx,data,scene);
      const raster=ctx.canvas.transferToImageBitmap();
      self.postMessage({raster,...data},[raster]);
    }catch(e){self.postMessage({failure:e.message})}
  };
}
let worker=null,painting=false,buffer=null,scenery=null,groundReady=false,localGround=false;
const baseScene=()=>({land,coarse,neighbours,groups,areas,relief:hasRelief?relief:null,reliefDef});
function previewIsland(){
  // A small, always available underlay also fills the margins of long pans.
  const raster=document.createElement('canvas'),f={x:-85200,y:-3500,z:12,width:2220,height:1320,res:1,raster};
  raster.width=f.width;raster.height=f.height;
  picture(raster.getContext('2d',{alpha:false}),f,baseScene());scenery=f;
}
async function localBackground(){
  if(localGround)return;
  localGround=true;worker?.terminate();worker=null;painting=false;
  await idle();parseGeo(await decode(green));
  await idle();parseGeo(await decode(streets));
  groundReady=true;invalidate();
}
async function prepareBackground(){
  if(!window.OffscreenCanvas||!window.Worker||!window.createImageBitmap)return localBackground();
  let bitmap,url;
  try{
    const source=["'use strict'; const clamp="+clamp.toString()+";",decode,parseGeo,geoVisible,picture,'('+backgroundThread+')()'].join('\n');
    url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
    worker=new Worker(url);
    worker.onerror=e=>{e.preventDefault();localBackground()};
    worker.onmessage=({data})=>{
      if(data.failure){localBackground();return}
      if(data.ready){groundReady=true;requestBackground();return}
      painting=false;
      if(buffer?.raster?.close)buffer.raster.close();
      buffer=data;
      if(!raf)raf=requestAnimationFrame(draw);
    };
    if(hasRelief)bitmap=await createImageBitmap(relief);
    worker.postMessage({shape:[coast,arterials,green,streets],relief:bitmap,reliefDef},bitmap?[bitmap]:[]);
  }catch(e){bitmap?.close();return localBackground()}
  finally{if(url)URL.revokeObjectURL(url)}
}
function onScreen(f){
  const [x,y]=project(f.x,f.y),k=view.z/f.z/f.res;
  return {x,y,width:f.width*k,height:f.height*k};
}
function requestBackground(){
  if(!groundReady||painting||!w||!h)return;
  const res=Math.min(ratio,Math.sqrt(5700000/(w*h)));
  const pad=Math.max(0,Math.min(.21,(Math.sqrt(6500000/(w*h*res*res))-1)*.5));
  const dx=Math.ceil(w*pad*res),dy=Math.ceil(h*pad*res);
  if(buffer){
    const s=onScreen(buffer),q=view.z/buffer.z;
    const fill=Math.min(-s.x,-s.y,s.width+s.x-w,s.height+s.y-h);
    if(panFast&&q>.65&&q<1.64&&fill>=0)return;
    if(!panFast&&Math.abs(q-1)<.00001&&Math.abs(buffer.res-res)<.001&&fill>=Math.min(dx,dy)/res*.38-1)return;
    if(panFast&&!worker)return;
  }
  const f={...world(-dx/res,-dy/res),z:view.z,width:Math.round(w*res)+dx*2,height:Math.round(h*res)+dy*2,res};
  if(worker){painting=true;worker.postMessage(f);return}
  const raster=document.createElement('canvas');raster.width=f.width;raster.height=f.height;
  picture(raster.getContext('2d',{alpha:false}),f,baseScene());
  buffer={...f,raster};
}
function putFrame(c,f,s){
  const same=Math.abs(view.z-f.z)<.00001&&Math.abs(f.res-ratio)<.001;
  const x=same?Math.round(s.x*ratio)/ratio:s.x,y=same?Math.round(s.y*ratio)/ratio:s.y;
  c.drawImage(f.raster,x,y,s.width,s.height);
}
function base(c,z,b){
  requestBackground();
  const s=buffer&&onScreen(buffer);
  if(!s||s.x>-ox||s.y>-oy||s.width+s.x<w+ox||s.height+s.y<h+oy){
    c.fillStyle='#a7d7f8';c.fillRect(-ox,-oy,w+2*ox,h+2*oy);
    if(scenery)putFrame(c,scenery,onScreen(scenery));
  }
  if(buffer)putFrame(c,buffer,s);
  if(!baseReady||opts.overlay!=='population'&&opts.area==null)return;
  const k=scale(),px=1/k,shape=z<13?coarse:land;
  c.save();c.translate(ctr.x-view.x*k,ctr.y-view.y*k);c.scale(k,k);
  const lines=(p,col,str)=>{c.strokeStyle=col;c.lineWidth=str*px;c.stroke(p)};
  if(opts.overlay==='population'&&popCanvas){
    const [x,y,dx,dy,W,H]=popdef;
    c.save();c.clip(shape);c.imageSmoothingEnabled=z<10;c.drawImage(popCanvas,x,y,dx*W,dy*H);c.restore();
    c.setLineDash([2.8*px,3.4*px]);
    for(const g of areas)if(geoVisible(g,b))lines(g.p,'#705754a0',1.05);
    c.setLineDash([]);
  }
  if(opts.area!==undefined&&opts.area!==null&&areas[opts.area]){
    const g=areas[opts.area];c.fillStyle='#ffedbf30';c.fill(g.p);lines(g.p,'#5a3836',2.6);
  }
  c.restore();
}
// A single path model drives drawing, hit testing and animation.
function buildLines(){
  for(const l of T.lines){
    const p=new Path2D(),each=[];
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(let i=0;i<l.paths.length;i++){
      const a=l.paths[i],sub=new Path2D();
      if(!i)p.moveTo(a[0],a[1]);sub.moveTo(a[0],a[1]);
      for(let j=0;j<a.length;j+=2){
        const x=a[j],y=a[j+1];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
        if(j){p.lineTo(x,y);sub.lineTo(x,y)}
      }
      each.push(sub);
    }
    const segments=l.paths.map(pts=>{
      let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
      for(let i=0;i<pts.length;i+=2){
        x0=Math.min(x0,pts[i]);x1=Math.max(x1,pts[i]);y0=Math.min(y0,pts[i+1]);y1=Math.max(y1,pts[i+1]);
      }
      return {pts,x0,x1,y0,y1};
    });
    const s={l,p,x0,x1,y0,y1,each,segments};
    routes.push(s);lineById.set(l.id,s);
  }
}
function included(l,z){
  if(opts.focus||opts.trip||l===opts.hover)return true;
  if(opts.filter!=='all')return opts.filter===l.mode;
  return l.mode!=='bus'||(opts.buses&&z>18);
}
function mwidth(l,z,focus){
  const extra=focus?1.35:0;
  if(l.mode==='bus')return z<75&&opts.filter!=='bus'&&!focus?1.55:clamp(2.5+z*.006,2.6,5)+extra;
  if(l.mode==='ferry')return 2.45+extra;
  const wid=l.mode==='metro'?clamp(3.3+Math.log2(z/18)*1.2,2,7.8):clamp(3.5+Math.log2(z/9)*.4,2,6.9);
  return wid+extra;
}
function railbed(z,b){
  let k=scale(),px=1/k;
  const trip=opts.trip,filter=opts.filter,primary=opts.focus||opts.hover;
  const routed=trip&&new Set(trip.legs.filter(p=>p.d).map(p=>p.d.l));
  let list=routes.filter(g=>included(g.l,z)&&geoVisible(g,b));
  const ranks={bus:0,ferry:1,rail:2,metro:3};
  list.sort((g,h)=>ranks[g.l.mode]-ranks[h.l.mode]||h.l.order-g.l.order);
  if(primary)list.sort((a,b)=>(a.l===primary)-(b.l===primary));
  visibleLines=list;
  c.save();c.translate(ctr.x-view.x*k,ctr.y-view.y*k);c.scale(k,k);
  c.lineCap='round';c.lineJoin='round';
  function draw(p,l,foc,fr=1){
    const weight=mwidth(l,z,foc),bus=l.mode==='bus',boat=l.mode==='ferry',regional=l.mode==='rail';
    c.globalAlpha=fr;
    c.setLineDash([]);
    if(!bus||foc||!panFast&&(z>75||filter==='bus')){
      c.lineWidth=(weight+(foc?4.8:bus?2.2:2.9))*px;
      c.strokeStyle=bus?'#ffffffdd':'#fffffffa';c.stroke(p);
    }
    c.lineWidth=weight*px;c.strokeStyle=l.color;
    if(bus&&!foc&&!panFast)c.setLineDash([3*px,3.2*px]);
    if(boat)c.setLineDash([6*px,5.3*px]);
    c.stroke(p);
    if(regional&&weight>=3.1&&z>=4&&(!panFast||foc)){
      c.lineWidth=weight*.31*px;c.strokeStyle='#ffffffdc';c.lineCap='butt';c.setLineDash([5*px,5*px]);c.stroke(p);c.lineCap='round';
    }
  }
  for(const g of list){
    const l=g.l,bus=l.mode==='bus',selected=primary===l;
    if((trip||primary)&&!selected&&bus&&!routed?.has(l))continue;
    if(!selected&&!trip&&!primary&&filter==='all'&&z<10&&l.mode==='metro'){
      c.globalAlpha=.84;c.setLineDash([]);c.lineWidth=clamp(z*.32,.9,2.15)*px;
      c.strokeStyle=l.color;c.stroke(g.p);continue;
    }
    let strength=1;
    if(bus&&filter!=='bus'&&!selected)strength=.37*smooth((z-18)/13)+.43*smooth((z-45)/64);
    if(opts.overlay!=='none')strength*=bus?.42:.79;
    if(!selected&&primary)strength*=opts.hover?.33:.20;
    if(trip)strength=routed.has(l)?.36:.12;
    if(panFast&&!selected){
      // Cull segments outside the padded view before the canvas tessellates them.
      let path,first=true;
      for(const part of g.segments){
        if(!geoVisible(part,b)){first=true;continue}
        const pts=part.pts;path??=new Path2D();
        if(first){path.moveTo(pts[0],pts[1]);first=false}
        let prev=0;
        for(let i=2;i<pts.length;i+=2){
          if(i<pts.length-2&&Math.abs(pts[i]-pts[prev])+Math.abs(pts[i+1]-pts[prev+1])<px*.85)continue;
          path.lineTo(pts[i],pts[i+1]);prev=i;
        }
      }
      if(path)draw(path,l,false,strength);
    }else draw(g.p,l,selected,strength);
  }
  if(trip){
    for(const leg of trip.legs){
      if(leg.kind==='walk'){
        c.globalAlpha=1;c.beginPath();c.moveTo(leg.a.x,leg.a.y);
        const wpath=leg.path?.flat;
        if(wpath)for(let j=2;j<wpath.length;j+=2)c.lineTo(wpath[j],wpath[j+1]);
        else c.lineTo(leg.b.x,leg.b.y);
        c.setLineDash([]);c.lineWidth=7*px;c.strokeStyle='#ffffffeb';c.stroke();
        c.strokeStyle=leg.path?'#1553cc':'#705741';c.setLineDash([.65*px,6.1*px]);c.lineWidth=4.5*px;c.stroke();
      }else{
        const g=lineById.get(leg.d.l.id),p=new Path2D();
        for(let i=leg.i;i<leg.j;i++)p.addPath(g.each[leg.d.rev?g.each.length-1-i:i]);
        draw(p,g.l,true);
      }
    }
  }
  c.restore();
}
function circle(ctx,x,y,r,fill,line=null,lw=1){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(line){ctx.lineWidth=lw;ctx.strokeStyle=line;ctx.stroke()}
}
function box(ctx,x,y,W,H,R,fill,line=null,lw=1){
  ctx.beginPath();ctx.roundRect(x,y,W,H,R);if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(line){ctx.strokeStyle=line;ctx.lineWidth=lw;ctx.stroke()}
}
function pic(ctx,name,x,y,size,col){
  ctx.save();ctx.translate(x-size/2,y-size/2);ctx.scale(size/24,size/24);
  ctx.strokeStyle=ctx.fillStyle=col;ctx.lineWidth=name==='Hospital'?5:2.3;
  ctx.lineCap=ctx.lineJoin='round';const shape=shapes.get(name);
  if(shape){if(['Plane','Heart','Star'].includes(name))ctx.fill(shape);else ctx.stroke(shape)}
  ctx.restore();
}
function font(sz,weight=550,face='Inter',italic=''){
  c.font=italic+' '+weight+' '+(sz*rootScale)+'px '+face+',sans-serif';
}
let grid={},textBoxes=[],reserved=[],lineLabels=[];
const gridKey=(x,y)=>(x>>6)*8192+(y>>6);
function cells(b,fn){
  for(let i=(b[0]>>6);i<=(b[2]>>6);i++)
    for(let j=(b[1]>>6);j<=(b[3]>>6);j++)if(fn(i*8192+j))return true;
  return false;
}
function free(b,level=0){
  return !cells(b,k=>grid[k]?.some(a=>a[4]>=level&&b[0]<a[2]&&b[2]>a[0]&&b[1]<a[3]&&b[3]>a[1]));
}
function reserve(b,level=2){
  b[4]=level;cells(b,k=>{(grid[k]??=[]).push(b)});
}
function screenBox(x,y,xr,yr){return [x-xr,y-yr,x+xr,y+yr]}
function ink(n,x,y,color,halo='#ffffffef',weight=3.6){
  c.lineJoin='round';c.lineWidth=weight;c.strokeStyle=halo;c.fillStyle=color;
  if(weight)c.strokeText(n,x,y);c.fillText(n,x,y);
}
const preferred={pup:'r',beach:'l',cgu:'l',sanur:'r',san:'r',jimba:'l',nusa:'r',legi:'l',semin:'l',dal:'l',sing:'a',ubud:'r',kero:'a',sese:'l',benua:'r',dps:'l',ung:'l',gili:'a',merta:'r',tanj:'r',sang:'l',spk:'r',pnb:'l',pesi:'l',bra:'l',gwk:'r',ubung:'a',tab:'a'};
function word(s,name,sz,weight,color,rad=8,level=0,bold=false,pref=null,enter=true){
  if(!name||!s)return false;
  const [x,y]=screen(s);if(!inScreen(x,y,40))return false;
  font(sz,weight,bold?'Jakarta':'Inter');
  const W=c.measureText(name).width,H=sz*rootScale;
  const r=W/2+rad+1,t=H/2+rad+1;
  const places={r:[r,0],l:[-r,0],a:[0,-t],b:[0,t],ar:[r-2,-t+3],al:[-r+2,-t+3],br:[r-2,t-3],bl:[-r+2,t-3]};
  const preferredSide=pref||preferred[s.id];
  let positions=['r','l','a','b','ar','al','br','bl'];
  if(preferredSide)positions.unshift(preferredSide);
  // A vehicle at the platform can be larger than the stop ring. Retry a
  // little farther out before giving up the station name.
  for(const offset of s.lines?[0,7,14]:[0])for(const which of positions){
    const [dx,dy]=places[which],cx=x+dx+Math.sign(dx)*offset,cy=y+dy+Math.sign(dy)*offset;
    const rect=screenBox(cx,cy,W/2+3,H*.62+2);
    if(!free(rect,level)||rect[0]<1-ox||rect[2]>w-1+ox||rect[1]<2-oy||rect[3]>h-2+oy)continue;
    ink(name,cx,cy,color,'#fffffff5',bold?4.5:3.7);
    if(enter)hitLabels.push({b:rect,s});
    textBoxes.push(rect);reserve(rect,3);return true;
  }
  return false;
}
function markers(z){
  const small=z<14,def=opts.filter==='all',route=opts.focus||opts.hover;
  const tripkeys=new Set(),endpoints=new Set();
  if(opts.trip)for(const leg of opts.trip.legs){
    endpoints.add(leg.a);endpoints.add(leg.b);
    if(leg.d)leg.d.seq.slice(leg.i,leg.j+1).forEach(x=>tripkeys.add(x));
  }
  const choices=[];
  for(const s of T.stations){
    const [x,y]=screen(s);if(!inScreen(x,y,36))continue;
    const crucial=opts.station===s||endpoints.has(s);
    const has=crucial||(route?.nodes.includes(s))||tripkeys.has(s);
    if(!has&&(opts.focus||opts.trip))continue;
    const lines=s.lines.filter(l=>has?(!route||crucial||l===route):def?l.mode!=='bus'||opts.buses:l.mode===opts.filter);
    if(!lines.length)continue;
    const metro=lines.some(l=>l.mode==='metro'),rail=lines.some(l=>l.mode==='rail'),ferry=lines.some(l=>l.mode==='ferry');
    const bus=!metro&&!rail&&!ferry;
    const big=lines.filter(l=>l.mode!=='bus').length>=2;
    if(!has){
      if(!def&&opts.filter==='bus'&&z<18&&!s.rail&&s.p<1)continue;
      if(bus&&def&&(z<78||!opts.buses)&&!(z>53&&s.p>=1))continue;
      if(small&&def&&!rail&&!ferry&&s.p<3)continue;
      if(z<6&&!s.p||z<13&&!s.p&&!rail&&def)continue;
      if(opts.overlay!=='none'&&z<30&&!big&&!s.p)continue;
    }
    const score=(has?32:0)+(crucial?100:0)+s.p*7+(big?5:0)+(rail?2:0)+(bus?0:1);
    const col=route&&has?route.color:lines[0].color;
    choices.push({x,y,s,score,big,has,bus,rail,ferry,col,crucial});
  }
  choices.sort((a,b)=>b.score-a.score);
  const drawable=[];
  for(const a of choices){
    const {x,y,has,big,bus,col,crucial,s}=a;
    if(!has&&z<75&&!free(screenBox(x,y,z<13?4:2.4,z<13?4:2.4)))continue;
    if(has&&!crucial&&z<24&&drawable.some(t=>Math.hypot(t.x-x,t.y-y)<(z<12?8.5:6)))continue;
    const r=crucial?6.4:has&&z<19?clamp(1.6+z*.115,2.1,3.75):bus?clamp(z*.011+1.65,2.1,4.2)+(has?1:0):big&&!route?clamp(4+z*.034,4.55,7.2):clamp(2.5+z*.027,2.7,5.4)+(has?1:0);
    a.r=r;
    if(s===opts.station){circle(c,x,y,15,'#2064ff2b','#2866e4',1.6);circle(c,x,y,10,'#fff','#245cee',3)}
    if(big&&!route&&!opts.trip){
      circle(c,x,y,r+1.15,'#fff','#ffffff',1.2);
      circle(c,x,y,r-.45,'#fff','#253752',2.15);
    }else{
      circle(c,x,y,r,'#fff',crucial?'#172944':col,bus?1.65:has?2.45:1.9);
    }
    const rect=screenBox(x,y,r+.7,r+.7);
    reserve(rect,big||crucial?1:0);reserved.push(rect);stationHits.push(a);drawable.push(a);
  }
  return drawable;
}
function cityText(z,drawn){
  const done=new Set(),seen=new Set();
  if(opts.station&&word(opts.station,opts.station.n,15,760,'#16325b',14,2,true))done.add(opts.station.id);
  if(opts.trip)for(const leg of opts.trip.legs){
    for(const s of [leg.a,leg.b])if(!done.has(s.id)&&word(s,w<500&&s.id==='dps'?'Bandara DPS':s.n,14,740,'#162c50',s===opts.from||s===opts.to?21:11,2,true))done.add(s.id);
  }
  if(z>11&&!opts.trip){
    const d=T.S.dps,[x,y]=screen(d);
    if(inScreen(x,y,10)){
      const r=z<27?10:12;
      circle(c,x,y,r,'#2672c7','#fff',2);pic(c,'Plane',x,y,r*1.42,'#fff');
      if(!done.has(d.id)&&word(d,z<23?'Bandara DPS':z<55?'Bandara Ngurah Rai':d.n,z<28?12.5:14,680,'#195497',r+4,1,true,'l'))done.add('dps');
      stationHits.push({x,y,s:d,r,score:90});
    }
  }
  const focus=opts.focus||opts.hover;
  if(focus){
    for(const a of drawn.filter(q=>q.has).sort((a,b)=>+([focus.nodes[0],focus.nodes.at(-1)].includes(b.s))-+([focus.nodes[0],focus.nodes.at(-1)].includes(a.s)))){
      if(done.has(a.s.id))continue;
      if(word(a.s,a.s.n,13.4,675,'#172c4a',a.r+4,0))done.add(a.s.id);
    }
  }
  for(const [name,id,threshold,size] of primary){
    if(z<threshold||z>380||done.has(id))continue;
    const s=T.S[id], [x,y]=screen(s);
    if(!inScreen(x,y,12))continue;
    if(opts.trip&&z>100)continue;
    let main=name==='Denpasar';
    const sz=clamp(size*(z<9?.84:z<17?.92:1),12,24);
    if(word(s,name,sz,main?795:735,opts.trip||focus?'#627185':main?'#1c2f47':'#263b52',z<10?7:z<35?9:11,main||z<14||w<520&&['semin','cgu'].includes(id)?2:1,true,null,s.n===name||id==='pup'||id==='beach')){
      seen.add(name.toLowerCase());
      if(z<108||name===s.n)done.add(id);
    }
  }
  if(!opts.trip&&!focus&&opts.filter==='all'&&opts.overlay==='none')badges(z);
  // Keep the ordinary stop names sparse at regional scales and progressively reveal them.
  for(const a of drawn){
    const {s,r,big,bus,has}=a;if(done.has(s.id)||seen.has(s.n.toLowerCase()))continue;
    if(!has){
      if(panFast&&!s.p&&!big)continue;
      if(z<11||z<21&&s.p<2||z<28&&!s.p&&!big)continue;
      if(z<49&&!s.p&&!big&&opts.filter==='all')continue;
      if(bus&&z<133&&opts.filter!=='bus'&&s.p<1)continue;
      if(opts.overlay!=='none'&&z<70&&!s.p)continue;
    }
    const sz=has?13.3:clamp((big?12.6:11.8)+(z-40)*.009,11.8,14);
    const n=s.n;
    if(word(s,n,sz,has?700:big?655:545,bus?'#435c70':has?'#19345a':'#334661',r+3,0))seen.add(n.toLowerCase());
  }
  for(const [name,mx,my,lo,hi,type,angle] of natural){
    const n=Locale.translate(name);
    if(z<lo||z>hi)continue;
    const [x,y]=screen(pos(mx,my));if(!inScreen(x,y))continue;
    const sz=type===1?clamp(12+z*.065,12.5,17):type===2?14:12.5;
    font(sz,type===1?540:635,'Inter',type===1?'italic':'');
    const width=c.measureText(n).width,rect=screenBox(x,y,angle?12:width*.5+3,angle?width*.48:sz*.75+1);
    if(!free(rect)||rect[0]<1||rect[2]>=w||rect[1]<2||rect[3]>=h)continue;
    c.save();c.translate(x,y);c.rotate((angle||0)*rad);
    if(type===1){c.fillStyle='#407ba4';c.fillText(n,0,0)}
    else{ink(n,0,0,type===2?'#738076':'#3b7854','#ffffffe0',3);if(type===3)pic(c,'Mountain',-width/2-11,0,15,'#397854')}
    c.restore();reserve(rect);textBoxes.push(rect);
  }
  if(!panFast)otherLabels(z,seen);
}
function badges(z){
  const used=[];
  for(const l of T.lines){
    if(l.mode==='bus'||l.mode==='ferry')continue;
    if(z<12&&l.mode==='metro')continue;
    const total=l.seg.length;
    let count=0;
    const order=['M1','M3','M2','M4','M5','M6','M9','M10','M8'].indexOf(l.id);
    const anchor={M1:[8,2,17],M2:[2,14,6],M3:[4,16,20],M4:[17,4,23],M5:[1,6,12],M6:[5,12],M7:[10,1],M8:[4],M9:[5],M10:[5]};
    for(const j of [...(anchor[l.id]||[]),...Array.from({length:total},(_,i)=>(i+Math.floor(total*.57))%total)]){
      const seg=l.seg[j];if(!seg||seg.len*scale()<32||count>=Math.ceil((w+h)/1450))continue;
      const p=T.atPath(seg,.5),[x,y]=screen(p);
      if(x<port.x0+18||x>port.x1-20||y<port.y0+8||y>port.y1-18)continue;
      if(z>13&&z<60&&l.mode==='rail'&&p.x>16800&&p.y>63500&&p.x<30000)continue;
      if(used.some(q=>Math.hypot(q[0]-x,q[1]-y)<(q[2]===l?375:l.mode==='rail'?92:78)))continue;
      const W=l.code.length===2?28:31,H=17,rect=screenBox(x,y,W/2+3,H/2+3);
      if(!free(rect))continue;
      c.save();c.shadowColor='#1f30412b';c.shadowBlur=3;c.shadowOffsetY=1;
      box(c,x-W/2,y-H/2,W,H,5,l.color,'#fff',1.7);c.restore();
      font(10.8,780);c.fillStyle='white';c.fillText(l.code,x,y+.5);
      reserve(rect,3);textBoxes.push(rect);lineLabels.push({b:rect,l});used.push([x,y,l]);count++;
    }
  }
}
function otherLabels(z,seen){
  const school=opts.overlay==='schools',work=opts.overlay==='work';
  if(school||work||z>76){
    const show=[];
    for(const p of poi){
      const [x,y]=screen(p);if(!inScreen(x,y,15))continue;
      if(school&&!schools.has(p.k)||work&&!jobs.has(p.k))continue;
      if(!school&&!work){
        if(z<125&&!['hospital','campus','museum','market','park','mall','sight','port','beach'].includes(p.k))continue;
        if(p.k==='hotel'&&z<258||z<150&&p.k==='office')continue;
      }
      show.push(p);
    }
    show.sort((a,b)=>b.p-a.p||(['hotel','shop'].includes(a.k)?1:0)-(['hotel','shop'].includes(b.k)?1:0));
    for(const p of show){
      const [x,y]=screen(p),bubble=school||work,kind=p.k;
      const radius=bubble?clamp(z/10,3.6,9.5)+(p.src?1.3:0):6.7;
      if(!free(screenBox(x,y,radius+1,radius+1)))continue;
      const color=work?(kind==='hotel'?'#a44e96':kind==='hospital'?'#d45554':'#d17c19'):pointTint[kind]||'#895ea6';
      circle(c,x,y,radius,color,'#fff',1.45);
      if(radius>=6.2)pic(c,schools.has(kind)?'School':kind==='hospital'?'Hospital':kind==='port'?'Port':['park','sight','beach','mountain'].includes(kind)?'Tree':'Work',x,y,radius*1.49,'#fff');
      poiHits.push({s:p,x,y,r:radius});reserve(screenBox(x,y,radius,radius));
      if(z>130||(z>47&&bubble&&(p.p||kind!=='hotel'&&z>80))){
        if(!seen.has(p.n.toLowerCase())&&word(p,p.n.length>35?p.n.slice(0,34)+'…':p.n,12.2,620,color,radius+4,0))seen.add(p.n.toLowerCase());
      }
    }
  }
  if(z>22){
    for(const p of villagesList){
      const [x,y]=screen(p);if(!inScreen(x,y)||seen.has(p.n.toLowerCase())||p.n.length>28)continue;
      if(z<98&&!['village','suburb'].includes(p.k))continue;
      if(z<150&&(p.n.includes('Denpasar')||p.n.startsWith('Kelurahan')))continue;
      let big=p.k==='suburb'||p.k==='village';
      const n=big?p.n.toUpperCase():p.n;
      font(big?12.4:11.8,big?655:570);
      const r=screenBox(x,y,c.measureText(n).width*.5+5,10);
      if(!free(r)||r[0]<0||r[2]>=w||r[1]<0||r[3]>=h)continue;
      ink(n,x,y,'#6c7984','#ffffffe8',3.8);reserve(r);textBoxes.push(r);seen.add(p.n.toLowerCase());
      hitLabels.push({b:r,s:p});
    }
  }
  if(z>44&&opts.overlay==='none'){
    const names=new Set();
    for(const [length,X,Y,deg,rank,n] of streetsText){
      const [x,y]=project(X,Y);if(!inScreen(x,y)||z<125&&rank>22||names.has(n))continue;
      const fs=clamp(z*.04+8.6,10.8,12.3);
      font(fs,515);const W=c.measureText(n).width;if(length*scale()<W*1.1)continue;
      const angle=deg*rad;const rect=screenBox(x,y,Math.abs(Math.cos(angle))*W*.47+6,Math.abs(Math.sin(angle))*W*.47+6);
      if(!free(rect)||rect[0]<0||rect[2]>=w||rect[1]<0||rect[3]>=h)continue;
      c.save();c.translate(x,y);c.rotate(angle);ink(n,0,0,'#77818c','#ffffffef',3);c.restore();names.add(n);reserve(rect);
    }
  }
}
function pin(p,fill='#1466dc',letter=''){
  if(!p)return;
  const [x,y]=screen(p);if(!inScreen(x,y,50))return;
  c.save();c.translate(x,y);c.shadowColor='#1734513d';c.shadowBlur=5;c.shadowOffsetY=2;
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-4,-9,-15,-16,-15,-26);c.arc(0,-26,15,Math.PI,2*Math.PI);c.bezierCurveTo(15,-16,4,-9,0,0);c.closePath();
  c.fillStyle=fill;c.fill();c.lineWidth=2;c.strokeStyle='white';c.stroke();c.shadowColor='transparent';
  if(letter){c.fillStyle='white';font(15,780);c.fillText(letter,0,-25.5)}else circle(c,0,-26,5,'#fff');
  c.restore();stationHits.unshift({x,y:y-22,r:17,s:p,score:300});
}
function shadePins(){
  for(const p of opts.saved){
    if(opts.trip||opts.focus||opts.station===p||opts.place===p)continue;
    const [x,y]=screen(p);if(!inScreen(x,y))continue;
    circle(c,x,y,9,'#ffb52d','#fff',2);pic(c,'Star',x,y,13,'#fff');
    stationHits.unshift({x,y,r:9,s:p,score:95});
  }
  if(opts.user){let [x,y]=screen(opts.user);circle(c,x,y,24,'#2877ff25');circle(c,x,y,7,'#2877ff','#fff',2.5)}
  if(opts.place&&!opts.trip)pin(opts.place,'#e34549');
  if(opts.trip||opts.from||opts.to){
    pin(opts.from,'#1966e9','A');pin(opts.to,'#dc4449','B');
  }
}
function updateMini(){
  if(!mini||!baseReady)return;
  const v=mini.getContext('2d');
  const width=mini.clientWidth,height=mini.clientHeight;
  if(!width||!height)return;
  mini.width=Math.round(width*ratio);mini.height=Math.round(height*ratio);
  v.setTransform(ratio,0,0,ratio,0,0);
  const whole=view.z<10&&view.x<46000&&!opts.focus||viewId==='bali';
  const a=whole?atlas.south:atlas.bali;
  const k=whole?Math.min(width/33200,height/23400):Math.min(width/160000,height/99000);
  v.fillStyle='#acd8f5';v.fillRect(0,0,width,height);v.save();v.translate(width/2-k*a.x,height/2-k*a.y-height*.055);v.scale(k,k);
  v.fillStyle='#cae1d2';v.fill(neighbours);v.fillStyle='#d3e5bd';v.fill(coarse);
  v.save();v.clip(coarse);
  if(hasRelief){const [x,y,X,Y]=reliefDef;v.drawImage(relief,x,y,X-x,Y-y)}
  v.restore();
  v.lineJoin='round';v.lineCap='round';
  for(const g of routes){
    if(g.l.mode==='bus'||g.l.mode==='ferry'||!whole&&g.l.mode==='metro'&&g.l.order>4)continue;
    v.lineWidth=(whole?1.65:1.22)/k;v.strokeStyle=g.l.color;v.stroke(g.p);
  }
  if(!whole){
    const ww=clamp(worldWidth/scale(),8000,160000),hh=clamp(worldHeight/scale(),5500,120000);
    v.fillStyle='#2966c91c';v.strokeStyle='#145ce5';v.lineWidth=1.6/k;
    v.fillRect(view.x-ww/2,view.y-hh/2,ww,hh);v.strokeRect(view.x-ww/2,view.y-hh/2,ww,hh);
  }
  v.restore();
  mini.dataset.next=whole?'south':'bali';
  document.getElementById('miniText').textContent=whole?'South Bali':'All Bali';
}
function updateScale(){
  const len=85/scale();
  const unit=Math.pow(10,Math.floor(Math.log10(len)));
  const meters=(len/unit>=5?5:len/unit>=2?2:1)*unit;
  const elem=document.getElementById('scale');
  elem.textContent=meters>=1000?meters/1000+' km':meters+' m';elem.style.width=Math.round(meters*scale())+'px';
}
function spaceForControls(){
  // Reserve screen rectangles before placing station names so endpoint flags,
  // the map tools and the open sheet cannot conceal important labels.
  for(const id of ['panel','sim','mobileSearch','tools','legend','replay','zoom','overview','credit','reopen','slide']){
    const el=document.getElementById(id);
    if(!el||el.hidden)continue;
    const r=el.getBoundingClientRect();
    if(r.width&&r.height)reserve([r.left-2,r.top-2,r.right+2,r.bottom+2],5);
  }
  for(const p of [opts.from,opts.to,opts.place]){
    if(!p)continue;
    const [x,y]=screen(p);
    if(inScreen(x,y,40))reserve([x-17,y-43,x+17,y-3],5);
  }
}
// Move the existing cartography with the compositor during gestures. A margin
// hides the edge on a normal drag. A long drag or large zoom repaints in place.
// The vehicle canvas remains at screen resolution and follows the live projection.
function movePicture(){
  if(!panFast||!snapshot)return false;
  const q=view.z/snapshot.z;
  const [x,y]=project(snapshot.x,snapshot.y);
  if(q>1.58||x>.01||y>.01||x+(w+2*ox)*q<w-.01||y+(h+2*oy)*q<h-.01)return false;
  const a=x+ox*q,b=y+oy*q;
  motion={a,b,q};
  canvas.style.transform=`translate3d(${x+ox}px,${y+oy}px,0) scale(${q})`;
  return true;
}
function restoreSurface(){
  if(!motion)return;
  canvas.style.transform='';motion=null;
}
function draw(){
  raf=0;if(!c||!w)return;
  if(movePicture()){
    requestBackground();updateScale();
    paintId++;drawVehicles(dayTime,true);
    return;
  }
  restoreSurface();
  c.setTransform(ratio,0,0,ratio,ox*ratio,oy*ratio);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  stationHits=[];hitLabels=[];vehicleHits=[];poiHits=[];grid={};textBoxes=[];reserved=[];lineLabels=[];
  const a=world(-26-ox,-26-oy),b=world(w+ox+26,h+oy+26),bounds={x0:a.x,y0:a.y,x1:b.x,y1:b.y};
  base(c,view.z,bounds);
  paintingMap=true;
  railbed(view.z,bounds);
  const drawn=markers(view.z);
  const fleet=vehicleFrame(dayTime);
  // Give labels the chance to choose another side of the track.
  for(const {x,y,r,group} of fleet)if(r>=7){
    reserve(screenBox(x,y,r+1,r+1),2);
    if(group)reserve(screenBox(x+r*.84,y-r*.84,7,7),2);
  }
  spaceForControls();cityText(view.z,drawn);
  shadePins();updateScale();if(!panFast||!mini.dataset.next)updateMini();
  paintingMap=false;
  snapshot=baseReady?{...world(-ox,-oy),z:view.z}:null;
  paintId++;drawVehicles(dayTime,true,fleet);
}
function invalidate(fast=false){
  if(fast){panFast=true;clearTimeout(settle);settle=setTimeout(()=>{panFast=false;invalidate()},110)}
  else if(!gesture){clearTimeout(settle);panFast=false}
  if(!raf)raf=requestAnimationFrame(draw);
}
function inside(x,y,b,pad=0){return x>=b[0]-pad&&x<=b[2]+pad&&y>=b[1]-pad&&y<=b[3]+pad}
function iconFor(l,active=false){
  const id=l.id+(active?'+':'');
  if(sprites.has(id))return sprites.get(id);
  const bus=l.mode==='bus',ferry=l.mode==='ferry';
  const cvs=document.createElement('canvas');cvs.width=cvs.height=96;
  const v=cvs.getContext('2d');v.scale(3,3);v.translate(16,16);
  v.shadowColor='#0e294868';v.shadowBlur=6;v.shadowOffsetY=3;
  const fill=l.color;
  if(active)circle(v,0,0,14,fill+'39');
  circle(v,0,0,10.4,fill,'#fff',2);
  v.shadowColor='transparent';
  if(bus){
    // A side view keeps the wheels and long windows distinct from a train cab at map scale.
    box(v,-7,-4.7,14,8.4,1.8,'#fff');
    box(v,-5.6,-3.2,3,3.6,.5,fill);
    box(v,-1.45,-3.2,3,3.6,.5,fill);
    box(v,2.7,-3.2,2.95,4.8,.6,fill);
    for(const x of [-4,4]){
      circle(v,x,3.7,2.22,fill);
      circle(v,x,3.7,1.43,'#fff');
    }
  }else if(ferry){
    pic(v,'Port',0,0,14,'#fff');
  }else{
    box(v,-5.25,-6,10.5,10,2.75,'#fff');
    box(v,-3.65,-4.2,7.3,4,1,fill);
    circle(v,-2.85,2,1,fill);circle(v,2.85,2,1,fill);
    v.beginPath();v.moveTo(-2,4);v.lineTo(-4,6);v.moveTo(2,4);v.lineTo(4,6);
    v.strokeStyle='#fff';v.lineWidth=1.45;v.lineCap='round';v.stroke();
  }
  sprites.set(id,cvs);return cvs;
}
function vehicleSymbol(mode){
  return iconFor({id:'key-'+mode,mode,color:'#405b7e'});
}
// Every active run has a marker. Use a compact arrow in tight spaces and
// expand it into a mode icon as the available space grows. Neither the
// screen edges nor the placement of place names decide which runs exist.
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function arrowFor(l){
  const key=l.id+'-arrow';
  if(sprites.has(key))return sprites.get(key);
  const cvs=document.createElement('canvas');cvs.width=cvs.height=48;
  const v=cvs.getContext('2d');v.translate(24,24);v.scale(3,3);
  v.beginPath();v.moveTo(6,0);v.lineTo(-4.8,-5);v.lineTo(-3.1,0);v.lineTo(-4.8,5);v.closePath();
  v.lineJoin='round';v.strokeStyle='#fff';v.lineWidth=2.6;v.stroke();v.fillStyle=l.color;v.fill();
  sprites.set(key,cvs);return cvs;
}
function countSymbol(n){
  const key='count-'+n;
  if(sprites.has(key))return sprites.get(key);
  const cvs=document.createElement('canvas');cvs.width=cvs.height=48;
  const v=cvs.getContext('2d');v.scale(3,3);
  circle(v,8,8,6.8,'#20385a','#fff',1.35);
  v.fillStyle='#fff';v.textAlign='center';v.textBaseline='middle';
  v.font='750 '+(n>9?8:9.5)+'px Inter,sans-serif';v.fillText(n,8,8.3);
  sprites.set(key,cvs);return cvs;
}
// Inspect the centre cell first. Once the closest run is inside the
// compact radius, inspecting more neighbours cannot change the result.
const neighborCells=[0,1,-1,8192,-8192,8191,-8191,8193,-8193];
function iconSpace(bins,key,x,y,gap){
  let dist2=gap*gap;
  const compact2=(gap*.48)**2;
  for(const offset of neighborCells){
    const bucket=bins.get(key+offset);if(!bucket)continue;
    for(const q of bucket){
      const d=(x-q.x)**2+(y-q.y)**2;
      if(d<=compact2)return 0;
      if(d<dist2)dist2=d;
    }
  }
  return smooth((Math.sqrt(dist2)/gap-.48)/.52);
}
function vehicleFrame(t){
  const {trip,focus,filter,hover}=opts;
  if(!opts.vehicles&&!follow&&!opts.replay)return [];
  const z=view.z,main=!trip&&!focus&&filter==='all';
  const travel=trip?.legs.find(leg=>leg.start<=t&&leg.end>t);
  const marked=follow&&T.vehicle(follow.d,follow.origin,t)||travel?.d&&T.vehicle(travel.d,travel.origin,t);
  const priority=[];
  if(marked)priority.push(marked);
  if(trip&&opts.vehicles&&!opts.replay){
    for(const leg of trip.legs)if(leg.d){
      const run=T.approach(leg.d,leg.i,t);
      if(run.v&&!priority.some(v=>v.d===run.v.d&&v.origin===run.v.origin))priority.push({...run.v,approach:run});
    }
  }
  const active=l=>{
    if(trip)return trip.legs.some(leg=>leg.d?.l===l);
    if(focus)return l===focus;
    if(filter!=='all')return filter===l.mode;
    return opts.buses||l.mode!=='bus';
  };
  const gap=main?clamp(82-z*.52,25,81):focus?23:clamp(41-z*.21,24,39);
  const pool=[];
  function add(v,pinned){
    const [x,y]=screen(v);
    // Include neighbours just outside the window so panning has no effect
    // on the size of a marker that stays in view.
    if(!inScreen(x,y,gap+24))return;
    const l=v.d.l,bus=l.mode==='bus';
    // Break ties by scheduled run so the order survives every redraw.
    const seed=(l.order*3877+v.d.rev*1303+Math.floor(T.mod(v.origin,T.day)/43)*1987)%3817;
    const rank=pinned?(v===marked?-3:-2):hover===l?-1:(main&&bus?.32:0)+seed/3817;
    pool.push({v,x,y,rank,pinned});
  }
  for(const v of priority)add(v,true);
  if(opts.vehicles)for(const v of T.vehicles(t,active)){
    if(!priority.some(p=>p.d===v.d&&p.origin===v.origin))add(v,false);
  }
  pool.sort((a,b)=>a.rank-b.rank);
  // Only the distance to a higher priority run matters. An icon growing at
  // one end of a line cannot make a different one disappear down the line.
  const bins=new Map(),covers=new Map(),entries=[];
  const size=trip?27.7:focus?32*clamp(.66+z*.011,.76,1.06):main?32*clamp(.82+(z-32)*.00185,.75,1.08):30.7;
  const small=main?clamp(6+z*.082,6,15.5):14;
  const busDetail=main?smooth((z-5)/18):1;
  const muted=main?1-smooth((z-21)/70):0;
  for(const m of pool){
    const {x,y,v,pinned}=m,l=v.d.l,bus=l.mode==='bus';
    const i=Math.floor(x/gap),j=Math.floor(y/gap);
    const key=i*8192+j;
    const factor=bus&&l!==hover?busDetail:1;
    m.detail=pinned?1:factor?factor*iconSpace(bins,key,x,y,gap):0;
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push(m);
    if(!inScreen(x,y,24))continue;
    m.size=pinned?(v.approach?37.4:44):size;
    m.small=small;
    m.r=Math.max(small*.4,m.size*.36*m.detail);
    m.opacity=pinned?1:trip?.72:hover&&l!==hover?.44:1-(1-m.detail)*(bus?.62:.5)*muted;
    // Keep co-located services accessible under the foremost symbol.
    const owner=covers.get(gridKey(x,y))?.find(q=>(x-q.x)**2+(y-q.y)**2<=(q.r+1)**2);
    if(owner){
      (owner.group??=[owner.v]).push(v);
      m.owner=owner;
    }else if(m.r>=7){
      cells(screenBox(x,y,m.r+1,m.r+1),key=>{
        if(!covers.has(key))covers.set(key,[]);
        covers.get(key).push(m);
      });
    }
    entries.push(m);
  }
  return entries.reverse();
}
let lastNow=0,lastStamp=-1;
function drawVehicles(t,force=false,fleet=null){
  dayTime=t;if(!u||!baseReady)return;
  const ts=performance.now();
  // At island scale a vehicle needs several ticks to move a fraction of
  // a pixel. Always refresh for a gesture, a clock change or a new second.
  if(!force&&(raf||ts-lastVehicle<32||paintId===lastStamp&&Math.floor(t)===Math.floor(lastNow)&&Math.abs(t-lastNow)<Math.min(.25,2/view.z)))return;
  lastVehicle=ts;lastNow=dayTime;lastStamp=paintId;
  u.setTransform(ratio,0,0,ratio,0,0);u.clearRect(0,0,w,h);
  vehicleHits=fleet||vehicleFrame(t);
  for(const {v,x,y,small,detail,opacity} of vehicleHits){
    if(detail===1)continue;
    const side=small*(1+detail*.5),a=ratio*Math.cos(v.angle),b=ratio*Math.sin(v.angle);
    u.globalAlpha=opacity*(1-detail);
    u.setTransform(a,b,-b,a,x*ratio,y*ratio);
    u.drawImage(arrowFor(v.d.l),-side/2,-side/2,side,side);
  }
  u.setTransform(ratio,0,0,ratio,0,0);u.globalAlpha=1;
  for(const {v:item,x,y,r,group,size,opacity,detail,pinned:isFocused} of vehicleHits){
    if(!detail)continue;
    const l=item.d.l,bus=l.mode==='bus',z=view.z,exclusive=opts.focus||opts.hover===l;
    const sz=size*(.6+.4*detail),factor=sz/32;
    u.globalAlpha=opacity*detail;
    if(item.approach){
      circle(u,x,y,17.2,'#ffffffec',l.color,2);
    }
    if(z>=75||exclusive||isFocused){
      u.save();u.translate(x,y);u.rotate(item.angle);u.scale(factor,factor);
      u.beginPath();u.moveTo(8,-4);u.lineTo(15,0);u.lineTo(8,4);u.lineWidth=2.5;u.strokeStyle='white';u.stroke();u.fillStyle=l.color;u.fill();u.restore();
    }
    if(bus&&Math.cos(item.angle)<0){u.save();u.translate(x,y);u.scale(-1,1);u.drawImage(iconFor(l,isFocused),-sz/2,-sz/2,sz,sz);u.restore()}
    else u.drawImage(iconFor(l,isFocused),x-sz/2,y-sz/2,sz,sz);
    u.globalAlpha=1;
    if(group)u.drawImage(countSymbol(group.length),x+r*.84-8,y-r*.84-8,16,16);
    if(item.approach&&z>=33){
      const routeTag=l.code+' · '+(item.approach.atStop?(document.documentElement.lang==='id'?'Kini':'Now'):item.approach.minutes+(document.documentElement.lang==='id'?' mnt':' min'));
      u.font='690 11px Inter,sans-serif';
      const width=u.measureText(routeTag).width+14;
      const slots=[[x-width/2,y-40],[x-width/2,y+21],[x+21,y-10],[x-width-21,y-10]];
      const chosen=slots.find(([a,b])=>a>0&&b>0&&a+width<w&&b+20<h&&!textBoxes.some(k=>k[2]>=a&&k[0]<=a+width&&k[3]>=b&&k[1]<=b+20));
      if(chosen){
        const [a,b]=chosen;
        box(u,a,b,width,19,7,l.color,'#fff',1.6);
        u.fillStyle='#fff';u.textAlign='center';u.textBaseline='middle';u.fillText(routeTag,a+width/2,b+9.8);
      }
    }
  }
  const travel=opts.replay&&opts.trip?.legs.find(leg=>leg.start<=t&&leg.end>t);
  if(travel?.kind==='walk'){
    const f=(t-travel.start)/(travel.end-travel.start);
    const [x,y]=travel.path?screen(T.atPath(travel.path,f)):project(travel.a.x*(1-f)+travel.b.x*f,travel.a.y*(1-f)+travel.b.y*f);
    circle(u,x,y,9,'#205be7','#ffffff',3);
  }
}
function pointInPath(x,y,p){
  c.save();c.setTransform(1,0,0,1,0,0);
  const yes=c.isPointInPath(p,x,y);c.restore();return yes;
}
function areaAt(p){return areas.findIndex(g=>p.x>=g.x0&&p.x<=g.x1&&p.y>=g.y0&&p.y<=g.y1&&pointInPath(p.x,p.y,g.p))}
function isLand(p){return pointInPath(p.x,p.y,land)}
function hit(x,y,accurate=false){
  const pad=accurate?hitPad():0;
  const circleHit=(list,maxD)=>{
    let best=Infinity,p=null;
    for(const v of list){
      const distance=Math.hypot(v.x-x,v.y-y);
      if(distance<=Math.max(maxD,v.r||0)+pad&&distance<best){best=distance;p=v}
    }
    return p;
  };
  const mark=circleHit(stationHits.filter(s=>s.score>200),10);if(mark)return {p:mark.s};
  const st=circleHit(stationHits,accurate?10:6);
  const nearest=circleHit(vehicleHits,5);
  const direct=nearest&&Math.hypot(nearest.x-x,nearest.y-y)<Math.min(4,nearest.r);
  const badge=!direct&&vehicleHits.find(m=>m.group&&Math.hypot(m.x+m.r*.84-x,m.y-m.r*.84-y)<=7);
  const closest=badge||nearest;
  const vehicle=closest?.owner||closest;
  if(vehicle&&(badge||!st||Math.hypot(closest.x-x,closest.y-y)<Math.hypot(st.x-x,st.y-y)+1)){
    let group=vehicle.group;
    // Compact arrows can share a platform too. Resolve these on demand,
    // avoiding a second layer of count badges across a zoomed-out city.
    if(!group&&vehicle.r<7){
      const near=vehicleHits.filter(m=>!m.owner&&m.r<7&&Math.hypot(vehicle.x-m.x,vehicle.y-m.y)<vehicle.r);
      if(near.length>1)group=near.map(m=>m.v);
    }
    // A few screen pixels may be kilometres apart on the overview.
    // Offer a station only when a run is actually at its platform.
    let station;
    if(group)for(const run of group){
      const stop=run.at||run.f<.5?run.prev:run.nxt;
      if(T.dist(stop,run)<=20){station=stop;break}
    }
    return {v:vehicle.v,group,station,x:vehicle.x,y:vehicle.y};
  }
  if(st)return {p:st.s};
  const poiHit=circleHit(poiHits,8);if(poiHit)return {p:poiHit.s};
  const label=hitLabels.find(a=>inside(x,y,a.b,0));if(label)return {p:label.s};
  const chip=lineLabels.find(a=>inside(x,y,a.b,3));if(chip)return {l:chip.l,point:world(x,y)};
  const worldPt=world(x,y);
  c.save();c.setTransform(1,0,0,1,0,0);
  c.lineWidth=(accurate?14+pad:8)/scale();
  let found=null;
  for(let i=visibleLines.length-1;i>=0;i--){
    const g=visibleLines[i];if(opts.focus&&g.l!==opts.focus||opts.trip)continue;
    const r=c.lineWidth;
    if(worldPt.x<g.x0-r||worldPt.x>g.x1+r||worldPt.y<g.y0-r||worldPt.y>g.y1+r)continue;
    if(c.isPointInStroke(g.p,worldPt.x,worldPt.y)){found={l:g.l,point:worldPt};break}
  }
  c.restore();
  if(found)return found;
  if(accurate&&opts.overlay==='population'){
    const area=areaAt(worldPt);if(area>=0)return {area,point:worldPt};
  }
  return {point:worldPt};
}
function installEvents(){
  const pts=new Map(),tip=document.getElementById('hint');
  let lastWheel=0,lastTap=0,mouseTimer=0,groupTap=null;
  function reset(){
    const arr=[...pts.values()];if(!arr.length){gesture=null;return}
    const p=arr[0],q=arr[1]||p,mid={x:(p.x+q.x)/2,y:(p.y+q.y)/2};
    gesture={pivot:world(mid.x,mid.y),z:view.z,start:mid,r:T.dist(p,q)||1,drag:arr.length>1||gesture?.drag};
  }
  const closeTip=()=>{clearTimeout(mouseTimer);tip.hidden=true;hovered=null};
  wrap.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(e.target!==layer&&e.target!==canvas&&e.target!==wrap)return;
    groupTap=null;closeTip();++flyToken;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    wrap.setPointerCapture(e.pointerId);reset();wrap.classList.add('dragging');
  });
  wrap.addEventListener('pointermove',e=>{
    if(!pts.has(e.pointerId)||!gesture){
      if(panFast||e.pointerType!=='mouse'||e.target!==layer)return;
      const x=e.clientX,y=e.clientY;
      if(mouseXY&&Math.hypot(mouseXY.x-x,mouseXY.y-y)<2)return;
      mouseXY={x,y};const result=hit(x,y);closeTip();
      const v=result.v,p=result.p,l=result.l;
      wrap.style.cursor=p||l||v?'pointer':'grab';
      if(v||p||l)mouseTimer=setTimeout(()=>{
        tip.textContent=result.group?[...new Set(result.group.map(a=>a.d.l.code))].join(' · '):v?(v.d.l.code+'  ·  '+v.d.target):p?p.n+(p.rail?' · '+T.codes(p).join(' '):''):(l.code+'  ·  '+l.name);
        tip.hidden=false;tip.style.left=clamp(x+10,5,w-tip.offsetWidth-7)+'px';tip.style.top=Math.max(5,y-45)+'px';
      },140);
      return;
    }
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const [p,q=p]=[...pts.values()];
    const point={x:(p.x+q.x)/2,y:(p.y+q.y)/2};
    gesture.drag ||= T.dist(gesture.start,point)>4||pts.size>1;
    if(!gesture.drag)return;
    viewId=null;
    view.z=clamp(gesture.z*(pts.size>1?T.dist(p,q)/gesture.r:1),minZ,940);
    view.x=gesture.pivot.x-(point.x-ctr.x)/scale();view.y=gesture.pivot.y-(point.y-ctr.y)/scale();
    bound();invalidate(true);
  });
  function end(e){
    if(!pts.has(e.pointerId))return;
    const click=gesture&&!gesture.drag&&e.type==='pointerup';
    pts.delete(e.pointerId);reset();
    if(!pts.size){
      wrap.classList.remove('dragging');invalidate();moveFn(!click);
      if(click){
        if(motion){cancelAnimationFrame(raf);panFast=false;draw()}
        const now=performance.now(),x=e.clientX,y=e.clientY;
        if(lastTap&&now-lastTap<290&&Math.hypot(lastTap.x-x,lastTap.y-y)<25){clearTimeout(lastTap.timer);zoom(1.65,x,y);lastTap=null;return}
        const r=hit(x,y,true);
        if(r.point){const timer=setTimeout(()=>clickFn(r),280);lastTap={timer,x,y,valueOf(){return now}}}
        else if(r.group){lastTap=null;groupTap=r}
        else{lastTap=null;clickFn(r)}
      }
    }
  }
  wrap.addEventListener('pointerup',end);wrap.addEventListener('pointercancel',end);
  // Open the picker on click. Opening it on pointerup would let the same
  // touch activate a newly inserted service button in Firefox.
  wrap.addEventListener('click',e=>{
    if(!groupTap)return;
    const r=groupTap;groupTap=null;e.stopPropagation();clickFn(r);
  });
  wrap.addEventListener('pointerleave',closeTip);
  wrap.addEventListener('wheel',e=>{
    e.preventDefault();closeTip();
    const delta=e.deltaY*(e.deltaMode===1?16:1);
    const factor=Math.exp(-clamp(delta*(e.ctrlKey?.009:.00265),-.52,.52));
    zoom(factor,e.clientX,e.clientY,0);invalidate(true);
  },{passive:false});
  wrap.addEventListener('contextmenu',e=>{
    e.preventDefault();clickFn({point:world(e.clientX,e.clientY),direct:true});
  });
  wrap.addEventListener('keydown',e=>{
    if(e.key==='+'||e.key==='=')zoom(1.5);
    else if(e.key==='-')zoom(1/1.5);
    else if(e.key==='Home')region('bali');
    else if(e.key.startsWith('Arrow')){
      let {x,y,z}=view;
      const f=100/scale();
      if(e.key==='ArrowUp')y-=f;if(e.key==='ArrowDown')y+=f;
      if(e.key==='ArrowLeft')x-=f;if(e.key==='ArrowRight')x+=f;
      viewId=null;fly(x,y,z,120);
    }else if(e.key==='Enter'){clickFn({point:{x:view.x,y:view.y}})}
    else return;
    e.preventDefault();
  });
}
function init(onClick,onMove,onReady){
  clickFn=onClick;moveFn=onMove;readyFn=onReady;
  wrap=document.getElementById('map');canvas=document.getElementById('geo');layer=document.getElementById('vehicles');mini=document.getElementById('mini');
  c=canvas.getContext('2d',{alpha:false});u=layer.getContext('2d');buildLines();installEvents();layout();loadData();document.fonts.ready.then(()=>invalidate());
}
function set(incoming){snapshot=null;Object.assign(opts,incoming);invalidate()}
function setFollow(v){follow=v;invalidate()}
function stage(){return {view:{...view},port:{...port},region:viewId,ready:loadingDone,follow}}
return {init,layout,invalidate,drawVehicles,vehicleSymbol,region,fit,go,stage,zoom,set,setFollow,opts,atlas,ll,pos,project,screen,isLand,areaAt,poi,gazetteer,villages:villagesList,streets:streetsText,jobs,schools,areaColors,pointTint,hit};
})();
