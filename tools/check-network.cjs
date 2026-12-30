const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('assert').strict;
global.self=global;
for(const name of ['net','walkgraph','walk','transit','lineCopyID','schematic','districtInfo'])vm.runInThisContext(fs.readFileSync(__dirname+'/../docs/'+name+'.js','utf-8'),{filename:name});
Walking.init(zlib.gunzipSync(Buffer.from(walkgraph,'base64')));Walking.transfers();
const {S,L,stations,lines}=T;
console.log('Total',lines.length,stations.length, 'Lines by mode',Object.entries(T.modes).map(([k])=>[k,lines.filter(l=>l.mode===k).length]), 'moving at 7:30',T.vehicles(27000).length);
console.log('Unsnapped',stations.filter(s=>!Walking.snap(s)).map(s=>s.n).join(','),'displaced 100m',stations.filter(s=>Walking.snap(s)?.dist>100).map(s=>s.n).join(','));
console.log('Stops with no way to reach themselves',stations.filter(s=>!T.accessOptions(s).some(w=>w.b===s)).map(s=>s.n).join(','));
assert.equal(new Set(stations.map(p=>p.n)).size,stations.length);assert.equal(new Set(lines.map(l=>l.code)).size,lines.length);
assert.equal(stations.filter(s=>s.rail).length,256);assert.equal(Object.keys(schematic.nodes).length,258);
for(const l of lines){
 assert(lineCopyID[l.id]);assert(l.reason&&l.stops.length>1&&l.code&&!l.name.includes('Sarbagita'));
 for(const s of l.nodes){
   if(l.mode!=='bus'){assert(schematic.nodes[s.id]);assert(schematic.svg.includes(s.n.replaceAll('&','&amp;').split(' ')[0]))}
 }
 for(const d of l.dirs){
  assert(d.starts.length);assert.equal(d.pieces.length,d.len);
  for(let j=0;j<d.len;j++){
   const seg=d.pieces[j];assert.ok(seg.len>15);
   for(let k=0;k<2;k++)assert.ok(T.dist(T.atPath(seg,+!!(d.rev^k)),d.seq[j+k])<1.1,l.id);
   for(let t of [0,1200,18100,24150,43320,86523]){
     const start=T.next(d,j,t);
     assert.ok(start+d.dep[j]>=t);
     let v=T.vehicle(d,start,start+d.dep[j]+.001);assert.equal(v.j,j);assert.ok(T.dist(v,d.seq[j])<1,l.id);
   }
  }
 }
}
const reachable=new Set([S.pup]);for(const s of reachable){s.lines.forEach(l=>l.nodes.forEach(p=>reachable.add(p)));for(const w of s.links)reachable.add(w.b)}
console.log('connected',reachable.size,'of',stations.length);assert.equal(reachable.size,stations.length);
const disconnected=[],stats=[];
const verify=(p,start)=>{
 assert(p.legs.length);let t=start;
 for(const l of p.legs){
  assert(l.start>=t);assert(l.end>l.start);t=l.end;
  if(l.d){
    assert.equal(l.start,l.origin+l.d.dep[l.i]);assert.equal(l.end,l.origin+l.d.arr[l.j]);
    assert.equal(l.d.seq[l.i].id,l.a.id);assert.equal(l.d.seq[l.j].id,l.b.id);
  }else if(l.path){assert(Math.abs(l.path.len-l.meters)<1)}
 }
 assert.equal(p.arrival,t);assert.equal(p.departure,start);
}
for(let i=0;i<stations.length;i++){
 const a=stations[i],b=i%2===0?S.pup:stations[(i*157+323)%stations.length];if(a===b)continue;
 const start=[7*3600,7.5*3600,15*3600,20*3600,23.95*3600,4.5*3600][i%6];const before=performance.now();
 const trips=T.plan(a,b,start);stats.push(performance.now()-before);
 if(!trips.length)disconnected.push(a.n+' > '+b.n);
 for(const p of trips)verify(p,start);
}
stats.sort((a,b)=>a-b);console.log('sampled',stats.length,'missing',disconnected.length,disconnected.slice(0,22).join(' / '),'median',Math.round(stats[Math.floor(stats.length/2)]),'ms, p95',Math.round(stats[Math.floor(stats.length*.95)]),'ms');
console.log('district types',Array.from(new Set(districtInfo.map(v=>v[6]))));

assert.equal(disconnected.length,0);
assert(stations.every(s=>Walking.snap(s)?.dist<=100));
