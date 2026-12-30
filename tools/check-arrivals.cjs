const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('assert').strict;
global.self=global;for(const name of ['net','walkgraph','walk','transit'])vm.runInThisContext(fs.readFileSync(__dirname+'/../docs/'+name+'.js','utf8'),{filename:name});
Walking.init(zlib.gunzipSync(Buffer.from(walkgraph,'base64')));Walking.transfers();
const {S,L,stations,lines}=T;
const test=(a,b,deadline,mode='any',nearest=false,opts={},verbose=true)=>{
 const before=performance.now(),plans=T.arriveBy(a,b,deadline,mode,nearest,opts),ms=performance.now()-before;
 if(verbose)console.log(a.n,b.n,'deadline',T.clock(deadline),plans.length,plans.map(p=>(p.departure<0?'prev ':'')+T.clock(p.departure)+'-'+T.clock(p.arrival)+' '+p.legs.filter(l=>l.d).map(l=>l.d.l.code).join('/')).join(', '),Math.round(ms)+'ms');
 if(!plans.length)return 0;
 for(const p of plans){
  let t=p.departure;assert(p.arrival<=deadline);
  for(const leg of p.legs){
   assert(leg.start>=t,'order');if(leg.d){assert(leg.start>=t+leg.transfer,'transfer');assert.equal(leg.start,leg.origin+leg.d.dep[leg.i]);assert.equal(leg.end,leg.origin+leg.d.arr[leg.j])}
   else assert.equal(leg.end-leg.start,leg.dur);
   t=leg.end;
  }
  assert.equal(t,p.arrival);
 }
 const later=T.plan(a,b,plans[0].departure+60,mode,nearest,{...opts,deadline});
 assert(!later.length,'Later available');
 return ms;
};
for(const [a,b,t] of [['gili','pup',450],['sing','kam',420],['ubud','dps',420],['pup','dps',5],['nyuh','san',360],['batu','sudir',450],['tab','spk',480],['bat2','tab',960]])test(S[a],S[b],t*60);
let total=0,n=0;
for(let i=0;i<160;i++){const a=stations[(i*97)%stations.length],b=stations[(i*181+17)%stations.length];if(a===b)continue;const ms=test(a,b,(7.5*3600+i*997)%86400,'any',false,{},false);if(ms){total+=ms;n++}}
console.log('passed',n,Math.round(total/n)+'ms mean');

assert.equal(n,160);
