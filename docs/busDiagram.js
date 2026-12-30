'use strict';
// The diagram has its own projection. Map positions, timetable and stop order
// always come from the same network used by Directions.
const BusDiagram=(()=>{
 const {nodes,shore,labels}=schematic.bus;
 const lines=T.lines.filter(l=>l.mode==='bus'), stops=Object.keys(nodes).map(k=>T.S[k]);
 const served=s=>s.lines.filter(l=>l.mode==='bus');
 const major=['pup','gili','sing','amla','tab','ubud','neg','nyuh','dps','gian','beach','san','bang','batu','klung','seri','cgu','amed','kubu','peku','meng','ulu','nusa','ubung','lov','teg','bai','suka2','dal','baj','semin','spk','jimba','mela','pesi','jung'];
 const towns={pup:'Denpasar',beach:'Kuta',dps:'Bandara Ngurah Rai',san:'Sanur',nyuh:'Nusa Penida',jung:'Nusa Lembongan'};
 const keep=new Set(major);
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const coastline=new Path2D();
 for(const poly of shore){
   poly.forEach(([x,y],i)=>i?coastline.lineTo(x,y):coastline.moveTo(x,y));coastline.closePath();
 }
 function trace(l){
   const p=new Path2D(),pts=[];
   l.stops.forEach((id,i)=>{
     const [x,y]=nodes[id];
     if(i){
       const [a,b]=pts.at(-1),dx=x-a,dy=y-b,d=Math.min(Math.abs(dx),Math.abs(dy));
       if(d>.045&&Math.abs(Math.abs(dx)-Math.abs(dy))>.065){
         if(i%2)pts.push([a+Math.sign(dx)*d,b+Math.sign(dy)*d]);
         else pts.push([x-Math.sign(dx)*d,y-Math.sign(dy)*d]);
       }
     }
     pts.push([x,y]);
   });
   p.moveTo(...pts[0]);
   for(let j=1;j<pts.length-1;j++){
     const [a,b]=pts[j-1],[x,y]=pts[j],[u,v]=pts[j+1];
     const l0=Math.hypot(a-x,b-y),l1=Math.hypot(u-x,v-y);
     const r=Math.min(l0*.26,l1*.26,.13);
     p.lineTo(x+(a-x)*r/l0,y+(b-y)*r/l0);
     p.quadraticCurveTo(x,y,x+(u-x)*r/l1,y+(v-y)*r/l1);
   }
   p.lineTo(...pts.at(-1));return p;
 }
 const paths=new Map(lines.map(l=>[l,trace(l)]));
 const ranked=[...stops].sort((a,b)=>{
   const score=s=>Number(keep.has(s.id))*100+Number(s.rail)*20+Math.min(s.lines.length,8)*2+s.p;
   return score(b)-score(a);
 });
 let targets=[],trackOrder=[],last=null;
 const hitBox=(x,y,b,margin=0)=>x>=b[0]-margin&&x<=b[2]+margin&&y>=b[1]-margin&&y<=b[3]+margin;
 function hit(x,y){
   if(!last)return;
   for(let i=targets.length-1;i>=0;i--)if(hitBox(x,y,targets[i].box,2))return targets[i].obj;
   const {left,top,z,c}=last;
   c.save();c.setTransform(1,0,0,1,0,0);c.lineWidth=15/z;
   let result;
   for(const l of trackOrder)if(c.isPointInStroke(paths.get(l),left+x/z,top+y/z)){result=l;break}
   c.restore();return result;
 }
 function draw(canvas,view,focus,chosen,rev){
   const w=canvas.clientWidth,h=canvas.clientHeight,c=canvas.getContext('2d',{alpha:false});
   if(!w||!h)return;
   const r=Math.min(devicePixelRatio||1,2);
   if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){
     canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);
   }
   const {x,y,z}=view,left=x-w/2/z,top=y-h/2/z;
   const xy=([x,y])=>[(x-left)*z,(y-top)*z];
   const route=focus?.mode?focus:null,station=chosen||(!route&&focus);
   const strong=route?[route]:station?served(station):[],selected=new Set(strong);
   const chosenStops=new Set(strong.flatMap(l=>l.stops));
   const use=route?.dirs[rev];
   const sequence=new Map(use?.seq.map((el,i)=>[el.id,i+1])||[]);
   const detail=z>35,close=z>52;
   const unit=clamp(z/15,.6,1.6),lw=clamp(z*.158,1.7,4.3);
   last={c,z,left,top};targets=[];trackOrder=[];
   c.setTransform(r,0,0,r,0,0);c.fillStyle='#e3f4fc';c.fillRect(0,0,w,h);
   c.save();c.scale(z,z);c.translate(-left,-top);
   c.lineCap='round';c.lineJoin='round';
   c.strokeStyle='#cdeaf7';c.lineWidth=.72;c.stroke(coastline);
   c.fillStyle='#fffefd';c.fill(coastline);
   c.strokeStyle='#b4d8e7';c.lineWidth=.086;c.stroke(coastline);
   for(const l of [...lines.filter(l=>!selected.has(l)),...strong]){
     const active=selected.has(l),path=paths.get(l);
     const stroke=active?clamp(lw+2.15,4.3,6.9):lw;
     c.globalAlpha=active?1:strong.length?.19:.92;
     c.strokeStyle='#ffffff';c.lineWidth=(stroke+(active?4:1.68))/z;c.stroke(path);
     c.strokeStyle=l.color;c.lineWidth=stroke/z;c.stroke(path);trackOrder.unshift(l);
   }
   c.restore();c.lineCap='round';c.lineJoin='round';
   c.textBaseline='middle';c.textAlign='center';
   const rects=[w<741?[w-56,h-120,w,h]:[w-77,h-149,w,h]],rect=(x,y,rx,ry)=>[x-rx,y-ry,x+rx,y+ry];
   const space=(q,pad=3)=>q[0]>=pad&&q[1]>=pad&&q[2]<w-pad&&q[3]<h-pad&&!rects.some(p=>p[0]<q[2]&&p[2]>q[0]&&p[1]<q[3]&&p[3]>q[1]);
   const ring=(x,y,r,fill,col,weight)=>{
     c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();if(col){c.lineWidth=weight;c.strokeStyle=col;c.stroke()}
   };
   const label=(obj,txt,x,y,R=5,sz=12,color='#122d4d',weight=670)=>{
     c.font=weight+' '+sz+'px Inter,sans-serif';
     const a=c.measureText(txt).width*.5+3,b=sz*.61+1;
     const d=a+R+2,e=b+R+1;
     for(const [dx,dy] of [[d,0],[-d,0],[0,-e],[0,e],[d-3,-e+1],[-d+3,e-1],[d-3,e-1],[-d+3,-e+1]]){
       const X=x+dx,Y=y+dy,q=rect(X,Y,a,b);
       if(!space(q))continue;
       c.strokeStyle='#fffffffa';c.lineWidth=4.1;c.strokeText(txt,X,Y);
       c.fillStyle=color;c.fillText(txt,X,Y);
       targets.push({box:q,obj});rects.push(q);return true;
     }
   };
   const drawn=new Map(),interchanges=[];
   // Prioritise selected stops, then stations and transfers. Keep nearby
   // numbered markers apart at small zooms, revealing the rest on zoom.
   const primary=major.map(id=>T.S[id]).filter(s=>nodes[s?.id]);
   const order=[...(station?[station]:[]),...(use?[use.seq[0],use.seq.at(-1)]:[]),...primary,...(route?.nodes||[]),...ranked];
   const named=new Set();
   for(const s of order){
     if(drawn.has(s.id)||!nodes[s.id])continue;
     const [x,y]=xy(nodes[s.id]);
     if(x<-16||x>w+16||y<-16||y>h+16)continue;
     const hot=chosenStops.has(s.id),chosen=station===s;
     if(strong.length&&!hot)continue;
     const hub=s.lines.length>1||s.rail,number=sequence.get(s.id),big=keep.has(s.id);
     if(!hot&&!hub&&!big&&!detail)continue;
     if(!hot&&!big&&z<8)continue;
     if(!hot&&!big&&z<13&&(!s.rail||s.lines.length<4))continue;
     let radius=hot?clamp(z*.13,3.1,10.3):big?clamp(z*.34,3,6.1):hub?clamp(z*.168,1.8,5.1):2.55;
     if(chosen)radius=Math.max(7.7,radius);
     const q=rect(x,y,radius+.8,radius+.8);
     if(!chosen&&(!hot||z<35)&&rects.some(b=>hitBox(x,y,b,radius)))continue;
     const line=hot?(route||served(s).find(l=>selected.has(l))):served(s)[0];
     if(!line)continue;
     if(chosen){ring(x,y,radius+7,'#1d68ff20','#1262f3',2.2)}
     const numeric=number&&radius>=7.4;
     ring(x,y,radius,numeric?line.color:'white',hub?'#1c344e':line.color,hot||big?1.9:1.45);
     if(numeric){
       c.fillStyle='#fff';c.font='740 '+Math.min(10.5,radius*1.04)+'px Inter,sans-serif';c.fillText(number,x,y+.1);
     }else if(s.rail&&radius>3.7)ring(x,y,radius*.41,line.color);
     const entry={obj:s,box:rect(x,y,Math.max(radius,6),Math.max(radius,6))};
     targets.push(entry);rects.push(q);drawn.set(s.id,[x,y,radius]);
     if(hub)interchanges.push(s);
     if(!strong.length&&big)write(s,true);
   }
   function write(s,special=false){
     if(!s||named.has(s.id)||!drawn.has(s.id))return;
     const [x,y,radius]=drawn.get(s.id),hub=s.lines.length>1||s.rail,hot=chosenStops.has(s.id);
     if(!hot&&!special&&!close&&!hub)return;
     const txt=!hot&&z<24&&towns[s.id]||s.n;
     if(label(s,txt,x,y,radius,special?(w<580?12.4:14.6):hot?12.3:hub?11.6:11.25,special?'#102e54':hot?'#162d48':'#435b73',special?775:hub?690:550))named.add(s.id);
   }
   write(station,true);
   if(use){write(use.seq[0],true);write(use.seq.at(-1),true)}
   for(const k of major)write(T.S[k],true);
   if(strong.length||z>26){
     for(const s of interchanges)write(s);
     if(use)for(const s of use.seq)write(s);
   }

   for(const l of strong.length?strong:lines){
     const hot=selected.has(l);
     if(!hot&&w<560&&z<6&&l.nodes.length<19)continue;
     const candidates=l.nodes.map((s,i)=>i).sort((a,b)=>Math.abs(a-l.nodes.length/2)-Math.abs(b-l.nodes.length/2));
     for(const j of candidates){
       const [x,y]=xy(nodes[l.nodes[j].id]);
       if(x<0||x>w||y<0||y>h)continue;
       const sz=hot?11.5:clamp(9.8+unit*.68,10,11.25);
       c.font='740 '+sz+'px Inter,sans-serif';
       const a=c.measureText(l.code).width*.5+5,b=sz*.56+3;
       let ok=false;
       for(const [dx,dy] of [[0,-b-8],[a+8,0],[0,b+8],[-a-8,0]]){
         const X=x+dx,Y=y+dy,q=rect(X,Y,a+3,b+3);
         if(!space(q,8))continue;
         c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=1;c.strokeStyle=l.color;c.stroke();
         c.beginPath();c.roundRect(X-a,Y-b,a*2,b*2,4.3);c.strokeStyle='#fff';c.lineWidth=3;c.stroke();c.fillStyle=l.color;c.fill();
         c.fillStyle='#fff';c.fillText(l.code,X,Y+.2);
         rects.push(q);targets.push({box:q,obj:l});ok=true;break;
       }
       if(ok)break;
     }
   }
   if(!strong.length&&z>20)for(const s of ranked)write(s);
 }
 return {nodes,labels,lines,stops,served,draw,hit};
})();
