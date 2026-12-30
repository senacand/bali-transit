const fs=require('fs'),vm=require('vm'),zlib=require('zlib'),assert=require('assert');
function load(f){
 const context={self:{},TextDecoder,console};
 for(const path of [f,'docs/walk','docs/walkgraph','docs/transit']){
  vm.runInNewContext(fs.readFileSync(__dirname+'/../'+path+'.js','utf8'),context);Object.assign(context,context.self);
 }
 context.raw=zlib.gunzipSync(Buffer.from(context.walkgraph,'base64'));
 return vm.runInNewContext('Walking.init(raw);Walking.transfers();T',context);
}
const base=load('data/historical/initial'),after=load('docs/net');
const cases=[['dalg','ubung'],['semin','sudir'],['dps','ulu'],['kera','san'],['dps','nusa'],['sing','pup'],['gili','pup'],['tab','pup']];
const comparisons=[];
for(let [a,b] of cases){
 const row={a,b};let out=[a,b];
 for(let T of [base,after]){
 let ts=[],ch=[];
 for(let t=7*3600;t<8*3600;t+=120){
  let plan=T.plan(T.S[a],T.S[b],t)[0];assert(plan);ts.push(plan.arrival-t);ch.push(plan.legs.filter(l=>l.d).map(x=>x.d.l.code).join('+'));
 }
 row[T===base?'first':'revised']=ts;
 out.push(Math.round(ts.reduce((a,b)=>a+b,0)/ts.length/60),ch.sort((a,b)=>ch.filter(v=>v===b).length-ch.filter(v=>v===a).length)[0]);
 }
 console.log(out.join(' '));comparisons.push(row);
}

const cells=[['from_id','to_id','from_stop','to_stop','departure_WITA','initial_seconds','revised_seconds']];
for(const v of comparisons) for(let i=0;i<30;i++) cells.push([v.a,v.b,after.S[v.a].n,after.S[v.b].n,'07:'+String(i*2).padStart(2,'0'),v.first[i],v.revised[i]]);
const quote=x=>/[",\r\n]/.test(x)?'"'+String(x).replaceAll('"','""')+'"':String(x);
const csv='\uFEFF'+cells.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
assert.strictEqual(csv, fs.readFileSync(__dirname+'/../data/design-comparisons.csv','utf8'));
console.log('Verified 240 simulated departures.');
