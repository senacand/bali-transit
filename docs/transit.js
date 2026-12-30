/* Bali Transit – all services, station placements, timings and operating assumptions are fictional.
   Coordinates are local metres. x = (lon−115) × 110100, y = (−lat−8) × 110600. */
'use strict';
const T=(()=>{
  const day=86400, M=60, H=3600, {stops:raw,lines,access}=net;
  const modes={metro:'Metro',rail:'Regional',bus:'Bus',ferry:'Ferry'};
  const stations=Object.entries(raw).map(([id,[n,x,y,p,aliases,pop]],index)=>({id,n,x,y,p,aliases,pop,index,lines:[],boards:[],links:[],rail:false}));
  const S=Object.fromEntries(stations.map(s=>[s.id,s])), L=Object.fromEntries(lines.map(l=>[l.id,l]));
  const publicCodes={"M1":"BA","M2":"SN","M3":"PK","M4":"BN","M5":"LD","M6":"TK","M7":"SD","M8":"TB","M9":"DB","M10":"SM","M11":"LU","M12":"SS","M13":"SK","R1":"EG","R2":"ES","R3":"BT","R4":"PU","R5":"KA","R6":"UB","R7":"BG","R8":"BL","R9":"JM","R10":"TG","R11":"PG","R12":"UL","F1":"NP","F2":"NL"};
  const code=(l,s)=>l.code+(l.mode==='bus'?'':String(l.stops.indexOf(s.id)+1).padStart(2,'0'));
  const codes=s=>s.lines.filter(l=>l.mode!=='bus').map(l=>code(l,s));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const mod=(n,p)=>((n%p)+p)%p;
  const clock=t=>Math.floor(mod(t,day)/3600).toString().padStart(2,'0')+':'+Math.floor(mod(t,3600)/60).toString().padStart(2,'0');
  const duration=t=>{const m=Math.max(1,Math.round(t/60));return m<60?m+' min':Math.floor(m/60)+' hr'+(m%60?' '+m%60+' min':'')};
  const timeLeft=(t,now)=>{let d=t-now;return d<30?'Now':d<3600?Math.ceil(d/60)+' min':clock(t)};
  const kms=m=>m<950?Math.round(m/10)*10+' m':(m/1000).toFixed(m<99950?1:0)+' km';
  const lower=(a,t)=>{let lo=0,hi=a.length;while(lo<hi){const i=(lo+hi)>>1;if(a[i]<t)lo=i+1;else hi=i}return lo};
  function service(l){
    if(l.mode==='ferry')return [[6,9,0],[9,15,1],[15,18,0]];
    const remote=l.mode==='rail'&&l.head[0]>=30||l.mode==='bus'&&l.head[0]>=15;
    if(['B42','B43'].includes(l.id))return [[5.5,9,0],[9,15,1],[15,18,0],[18,19,2]];
    return [[0,4.5,3],[remote?5:4.5,6,1],[6,9,0],[9,15,1],[15,19,0],[19,21,1],[21,remote?23:24,2]];
  }
  function interval(l,t){const h=mod(t,day)/H,block=l.blocks.find(([a,b])=>a<=h&&h<b);return block?l.head[block[2]]:0}
  function timing(l,m,index){
    // Speeds are upper bounds. Use a trapezoidal velocity profile with acceleration,
    // braking, recovery margin and platform time accounted for separately.
    let accel=1.05,margin=1.06,v=l.v||80;
    if(l.mode==='rail'){
      accel=.85; margin=1.10;
      if(m<1700)v=Math.min(85,v);else if(m<3200)v=Math.min(110,v);
      if(l.id==='R2'&&l.stops[index]==='suka')v=150;
      if(l.id==='R1'&&l.stops[index]==='ubung')v=95;
    }
    if(l.mode==='bus'){accel=.9;margin=l.express?1.16:1.34}
    if(l.mode==='ferry'){accel=.18;margin=1.08}
    v=Math.min(v/3.6,Math.sqrt(m*accel));
    const base=m/v+v/accel;
    const dur=Math.ceil((base*margin+(l.mode==='ferry'?130:0))/5)*5;
    return {dur,frac:(v/accel)/base};
  }
  function dwell(l,s){
    if(l.mode==='rail')return s.p>=2?55:40;
    if(l.mode==='bus')return s.rail?30:18;
    return s.p>=2?38:26;
  }
  function schedule(l,dir){
    const out=[];
    // The two directions share a pulse on rural routes. Urban departures are staggered.
    const fixed={'R1':[0,14],'R2':[8,0],'R3':[4,10],'R4':[3,7],'R5':[16,6],'R6':[1,2],'R7':[6,5],'R8':[5,1],'R9':[15,29],'F1':[0,10],'F2':[15,0],'B27':[14,4]};
    const code=Number(l.id.slice(1))+({metro:0,rail:20,bus:50,ferry:40})[l.mode];
    const off=(fixed[l.id]||[code*7+1,code*13+5])[dir];
    for(const [a,b,j] of l.blocks){
      const h=l.head[j]; if(!h)continue;
      const skew=(fixed[l.id]?0:15*((code+dir)%4));
      for(let t=a*H+off%h*60+skew;t<b*H;t+=h*60){
        if(out.length&&t-out[out.length-1]<Math.min(240,h*30))continue;
        out.push(t);
      }
    }
    return out;
  }
  function path(l,i){
    const flat=l.paths[i],cum=[0];
    for(let j=2;j<flat.length;j+=2)cum.push(cum.at(-1)+Math.hypot(flat[j]-flat[j-2],flat[j+1]-flat[j-1]));
    return {flat,cum,len:cum.at(-1),...timing(l,cum.at(-1),i)};
  }
  function atPath(path,f){
    const {flat,cum,len}=path;
    const d=Math.max(0,Math.min(1,f))*len;
    const j=Math.max(1,Math.min(lower(cum,d),cum.length-1)),k=j*2;
    const q=(d-cum[j-1])/(cum[j]-cum[j-1]||1);
    const dx=flat[k]-flat[k-2],dy=flat[k+1]-flat[k-1];
    return {x:flat[k-2]+dx*q,y:flat[k-1]+dy*q,angle:Math.atan2(dy,dx)};
  }
  function easeLeg(f,a){return (f<a?f*f/(2*a):f>1-a?1-a-(1-f)**2/(2*a):f-a*.5)/(1-a)}
  for(const [order,l] of lines.entries()){
    l.code=l.code||publicCodes[l.id]||l.id;l.order=order; l.blocks=service(l);l.nodes=l.stops.map(k=>S[k]);l.seg=l.paths.map((_,i)=>path(l,i));
    l.meters=l.seg.reduce((n,p)=>n+p.len,0);
    for(const s of l.nodes){s.lines.push(l);s.rail ||= l.mode==='metro'||l.mode==='rail'}
  }
  const dirs=[];
  for(const l of lines){
    l.dirs=[0,1].map(rev=>{
      const seq=l.nodes.slice();if(l.loop)seq.push(seq[0]);
      if(rev)seq.reverse();
      const len=seq.length-1;
      const pieces=rev?l.seg.slice().reverse():l.seg.slice();
      const arr=[0],dep=[0];
      for(let j=0;j<len;j++){
        let t=dep[j]+pieces[j].dur;
        arr.push(t);dep.push(t+(j+1<len?dwell(l,seq[j+1]):0));
      }
      const target=l.loop?(rev?'Counterclockwise':'Clockwise'):seq[len].n;
      const d={l,rev,seq,pieces,arr,dep,len,target,starts:schedule(l,rev),duration:arr[len]};
      for(let i=0;i<len;i++)seq[i].boards.push({d,i});
      dirs.push(d);return d;
    });
    l.duration=l.dirs[0].duration;
  }
  function nearest(s,arr=stations){return arr.reduce((best,t)=>!best||dist(s,t)<dist(s,best)?t:best,null)}
  function walk(a,b){let meters=Math.round(dist(a,b)*1.24);return {kind:'walk',a,b,meters,dur:Math.ceil(meters/1.23)}}
  for(const s of stations){
    for(const t of stations){
      if(t.index<=s.index||dist(s,t)>395)continue;
      if(s.lines.some(l=>t.lines.includes(l)))continue;
      s.links.push(walk(s,t));t.links.push(walk(t,s));
    }
  }
  // Generate the first origin departure whose train is still boardable at stop i.
  function next(d,i,ready){
    const rel=ready-d.dep[i],base=Math.floor(rel/day)*day;
    const j=lower(d.starts,rel-base-.0000001);
    return (j<d.starts.length?base+d.starts[j]:base+day+d.starts[0]);
  }
  function offsetStart(d,origin,n){
    const base=Math.floor(origin/day)*day;
    const i=lower(d.starts,origin-base)+n;
    return base+Math.floor(i/d.starts.length)*day+d.starts[mod(i,d.starts.length)];
  }
  function departures(s,now){
    return s.boards.map(({d,i})=>{
      const origin=next(d,i,now), first=origin+d.dep[i];
      const second=next(d,i,first+1)+d.dep[i];
      return {d,i,origin,first,second};
    }).sort((a,b)=>a.first-b.first);
  }
  function vehicle(d,origin,t){
    const u=t-origin;
    if(u<0||u>=d.duration)return null;
    let j=Math.max(0,lower(d.arr,u)-1);
    if(j>=d.len)j=d.len-1;
    let at=u<d.dep[j];
    let f=at?0:Math.min(1,(u-d.dep[j])/(d.arr[j+1]-d.dep[j]));
    const seg=d.pieces[j];
    let h=easeLeg(f,seg.frac);
    const pt=atPath(seg,d.rev?1-h:h);
    if(d.rev)pt.angle+=Math.PI;
    return {d,origin,j,at,f,...pt,eta:origin+d.arr[j+1],nxt:d.seq[j+1],prev:d.seq[j]};
  }
  // Track the next boardable departure at this stop, independent of the
  // departure requested by the rider. The two clocks can differ.
  function approach(d,i,now){
    const origin=next(d,i,now),departure=origin+d.dep[i],arrival=origin+d.arr[i];
    const v=vehicle(d,origin,now),atStop=now>=arrival;
    let meters=0;
    if(!atStop){
      const j=v?v.j:0;
      for(let k=j;k<i;k++){
        const part=d.pieces[k];
        meters+=part.len*(k===j&&v?1-easeLeg(v.f,part.frac):1);
      }
    }
    return {origin,arrival,departure,v,atStop,meters:Math.round(meters),
      stops:atStop?0:i-(v?v.j:0),minutes:Math.ceil(Math.max(0,arrival-now)/60)};
  }
  function vehicles(now,ok=()=>true){
    const result=[];
    for(const d of dirs){
      if(!ok(d.l))continue;
      const base=Math.floor(now/day)*day;
      for(const offset of [base-day,base]){
        if(now-d.duration>offset+day)continue;
        const from=lower(d.starts,now-d.duration-offset);
        for(let i=from;i<d.starts.length&&offset+d.starts[i]<=now;i++){
          const v=vehicle(d,offset+d.starts[i],now);
          if(v)result.push(v);
        }
      }
    }
    return result;
  }
  function accessOptions(place,mode='any'){
    const pool=stations.filter(s=>mode!=='rail'||s.rail);
    let items=pool.map(s=>walk(place,s)).sort((a,b)=>a.meters-b.meters);
    if(typeof Walking!=='undefined'&&Walking.loaded)items=Walking.access(place,items,mode);
    return items.filter(w=>w.meters<=4600);
  }
  function walkLinks(place,mode,stop,minutes){
    const items=accessOptions(place,mode);
    if(!items.length)return [];
    if(stop){
      const w=items.find(x=>x.b.id===stop);
      if(!w)return [];
      return [minutes>=1&&minutes<=120?{...w,dur:minutes*60,personal:true}:w];
    }
    const min=items[0].meters;
    return items.filter(x=>x.meters<=Math.max(place.boards?480:1200,min+560)).slice(0,12);
  }
  const transfer=(s,last,d)=>{
    if(!last)return 0;
    if(last.l.mode==='ferry'||d.l.mode==='ferry')return 480;
    if(last.l.mode==='bus'||d.l.mode==='bus')return 125;
    return s.lines.length>4?210:150;
  };
  function unpack(label){
    const legs=[];let cursor=label;
    while(cursor?.leg){legs.push(cursor.leg);cursor=cursor.parent}
    legs.reverse();
    return {legs,departure:cursor.time,arrival:label.time,walk:legs.filter(x=>x.kind==='walk').reduce((n,l)=>n+l.meters,0),changes:Math.max(0,legs.filter(x=>x.kind==='ride').length-1)};
  }
  function tripCost(t){return t.arrival+Math.min(6,t.changes)*115+t.walk*.22}
  // Round-based earliest arrival search. Each round adds a boarding, with one
  // optional interchange walk per alighting. Route times include waits and dwell.
  function plan(a,b,now,mode='any',nearestStops=false,opts={}){
    if(!a||!b||a===b||dist(a,b)<5)return [];
    let board=walkLinks(a,mode,opts.board,opts.boardMinutes),exit=walkLinks(b,mode,opts.exit,opts.exitMinutes);
    if(nearestStops){board=board.slice(0,1);exit=exit.slice(0,1)}
    const locked=!!(nearestStops||opts.board||opts.exit);
    const main=scan(a,b,now,mode,board,exit,locked,opts);
    if(nearestStops||!main.length)return main;
    // A single earliest-arrival label hides other stops that catch the very
    // same vehicle. Retain a useful nearby choice, even with the same line IDs.
    const first=main[0].legs.find(l=>l.d),last=main[0].legs.findLast(l=>l.d);
    if(!first)return main;
    const additions=[];
    function compare(pool,place,selected,isBoard){
      if(place.boards||pool.length<2)return;
      const direct=pool.reduce((m,w)=>dist(w.b,place)<dist(m.b,place)?w:m);
      const option=pool[0].b!==selected?pool[0]:direct;
      if(option.b===selected||option.meters>pool[0].meters+550)return;
      const pinned=isBoard?{...opts,board:option.b.id}:{...opts,exit:option.b.id};
      const res=scan(a,b,now,mode,isBoard?[option]:board,isBoard?exit:[option],true,pinned)[0];
      if(!res||res.arrival>main[0].arrival+1200)return;
      const ride=res.legs.find(l=>l.d);
      if(!ride)return;
      if(!isBoard&&res.walk>=main[0].walk&&res.arrival>=main[0].arrival)return;
      additions.push(res);
    }
    if(!opts.board)compare(board,a,first.a,true);
    if(!opts.exit)compare(exit,b,last.b,false);
    const unique=new Set();
    return [main[0],...additions,...main.slice(1)].sort((p,q)=>tripCost(p)-tripCost(q)).filter(t=>{
      const k=t.legs.filter(x=>x.d).map(x=>x.d.l.id+'/'+x.a.id+'/'+x.b.id).join(',');
      if(unique.has(k))return false;
      unique.add(k);return true;
    }).slice(0,5);
  }
  // The UI accepts minute-precision requests. On the repeating service day,
  // search for the latest feasible minute, including departures on the
  // previous day. Every result is itself a fully scheduled forward itinerary.
  function arriveBy(a,b,deadline,mode='any',nearest=false,opts={}){
    if(!a||!b||a===b||dist(a,b)<5)return [];
    const wanted={...opts,deadline},cache=new Map();
    const check=m=>{
      if(!cache.has(m))cache.set(m,plan(a,b,m*60,mode,nearest,wanted));
      return cache.get(m);
    };
    const end=Math.floor(deadline/60);
    let lo=end-30,hi=end+1;
    for(let gap=60;!check(lo).length;gap*=2){
      if(gap>2880)return [];
      hi=lo;lo=end-gap;
    }
    while(hi-lo>1){
      const mid=Math.floor((hi+lo)/2);
      if(check(mid).length)lo=mid;else hi=mid;
    }
    const out=[],keys=new Set();
    for(const minute of [lo,lo-6,lo-16,lo-32]){
      for(const p of check(minute)){
        const rides=p.legs.filter(x=>x.d);
        const signature=rides.map(x=>[x.d.l.id,x.a.id,x.b.id].join('/')).join(',');
        if(keys.has(signature))continue;
        let display=p;
        if(rides.length&&minute<lo){
          const first=rides[0],approach=p.legs[0].d?0:p.legs[0].dur;
          const leave=Math.min(lo*60,Math.floor((first.start-first.transfer-approach)/60)*60);
          if(leave>p.departure){
            const legs=p.legs.slice();
            if(approach)legs[0]={...legs[0],start:leave,end:leave+approach};
            display={...p,legs,departure:leave};
          }
        }
        if(display.arrival<=deadline){keys.add(signature);out.push(display)}
      }
      if(out.length>=5)break;
    }
    return out.sort((a,b)=>b.departure-a.departure||tripCost(a)-tripCost(b)).slice(0,5);
  }
  function scan(a,b,now,mode,board,exit,locked,opts){
    const mapped=typeof Walking!=='undefined'&&Walking.loaded;
    const start=Math.ceil(now),root={time:start,walk:0};
    const dest=new Map(exit.map(v=>[v.b,mapped?Walking.reverse(v):walk(v.b,b)])),results=[];
    const best=new Float64Array(stations.length).fill(Infinity);
    const walked=new Float64Array(stations.length).fill(Infinity);
    let reached=Infinity;
    function step(prev,w){
      if(w.meters<8)return prev;
      const end=prev.time+w.dur;
      return {time:end,walk:prev.walk+w.meters,parent:prev,leg:{...w,start:prev.time,end},last:prev.last};
    }
    let frontier=new Map();
    for(const w of board){
      let entry=step(root,w);
      frontier.set(w.b,entry);best[w.b.index]=entry.time;walked[w.b.index]=entry.walk;
    }
    if(dist(a,b)<1100&&!locked){
      const w=mapped?Walking.route(a,[b],1860).get(b):walk(a,b);if(w&&w.meters>7){const res=unpack(step(root,w));results.push(res);reached=res.arrival}
    }
    for(const [p,entry] of frontier)if(!locked&&dest.has(p)&&(!a.boards||!b.boards)&&dist(a,b)<1400){
      const res=unpack(step(entry,dest.get(p)));
      if(res.legs.length){results.push(res);reached=Math.min(reached,res.arrival)}
    }
    for(let round=0;round<9&&frontier.size;round++){
      const after=new Map();
      for(const [s,prev] of frontier){
        if(prev.time>reached+900)continue;
        for(const {d,i} of s.boards){
          if(mode==='rail'&&!['rail','metro'].includes(d.l.mode))continue;
          if(prev.last===d&&!d.l.loop)continue;
          let xfer=transfer(s,prev.last,d);
          if(prev.leg?.kind==='walk'&&prev.last)xfer=Math.max(35,xfer-prev.leg.dur);
          if(prev.last===d&&d.l.loop&&i===0)xfer=0;
          if(d.l.mode==='ferry'&&!prev.last)xfer=300;
          const origin=next(d,i,prev.time+xfer);
          const depart=origin+d.dep[i];
          if(depart>reached+900)continue;
          for(let j=i+1;j<=d.len;j++){
            const target=d.seq[j],arrival=origin+d.arr[j];
            if(arrival>reached+900)break;
            if(arrival>best[target.index]||arrival===best[target.index]&&prev.walk>=walked[target.index])continue;
            best[target.index]=arrival;walked[target.index]=prev.walk;
            const leg={kind:'ride',a:s,b:target,i,j,d,origin,start:depart,end:arrival,transfer:xfer};
            let entry={time:arrival,walk:prev.walk,leg,parent:prev,last:d};
            after.set(target,entry);
            if(dest.has(target)){
              const res=unpack(step(entry,dest.get(target)));
              results.push(res);reached=Math.min(reached,res.arrival);
            }
          }
        }
      }
      frontier=new Map(after);
      for(const [s,prev] of after){
        if(prev.time>reached+900)continue;
        for(const w of s.links){
          if(mode==='rail'&&!w.b.rail)continue;
          if(prev.time+w.dur>=best[w.b.index])continue;
          best[w.b.index]=prev.time+w.dur;walked[w.b.index]=prev.walk+w.meters;
          frontier.set(w.b,step(prev,w));
        }
      }
    }
    const unique=new Set();
    results.sort((t,u)=>tripCost(t)-tripCost(u));
    return results.filter(t=>{
      const k=t.legs.filter(x=>x.d).map(x=>x.d.l.id).join(',');
      if(t.arrival>reached+2700||t.arrival>(opts.deadline??Infinity)||unique.has(k))return false;
      unique.add(k);return true;
    }).slice(0,4);
  }
  const dayName=(t,from)=>Math.floor(t/day)>Math.floor(from/day)?' +1 day':'';
  const direction=(d,i)=>d.l.loop?d.target+' via '+d.seq[i+1].n:d.target;
  return {S,L,code,codes,accessOptions,stations,lines,dirs,access,dist,mod,day,modes,nearest,plan,next,offsetStart,arriveBy,interval,clock,timeLeft,kms,duration,dayName,vehicle,vehicles,approach,departures,direction,walk,atPath,timing,dwell};
})();
