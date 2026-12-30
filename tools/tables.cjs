'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const website=process.argv[2]||path.join(__dirname,'..','docs');
const data=process.argv[3]||path.join(__dirname,'..','data');
fs.mkdirSync(data,{recursive:true});
global.self=global;
for(const name of ['net','transit','lineCopyID','schematic','research'])vm.runInThisContext(fs.readFileSync(path.join(website,name+'.js'),'utf-8'),{filename:name});
const cell=v=>v==null?'':/["\n\r,]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':String(v);
function csv(dir,f,arr){fs.writeFileSync(path.join(dir,f),'\uFEFF'+arr.map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n','utf8')}
const rounded=v=>Math.round(v*100)/100;
const lines=[['code','line_name','mode','first_stop','last_stop','stops','route_km','one_way_min','am_peak_interval_min','midday_interval_min','evening_interval_min','night_interval_min','radius_m','nearby_people_WorldPop_2025','rationale_en','alasan_id','status']];
const seq=[['line','line_name','direction','sequence','station_code','stop_id','stop_name','local_map_grid','arrival_seconds_from_origin','departure_seconds_from_origin','towards','connections']];
const dep=[['line','direction','from','towards','first_WITA','last_WITA','total_origin_departures','all_origin_departures_WITA']];
for(const l of T.lines){
 const first=l.nodes[0].n,last=l.loop?first:l.nodes.at(-1).n;
 lines.push([l.code,l.name,l.mode,first,last,l.stops.length,rounded(l.meters/1000),rounded(l.duration/60),...l.head,l.mode==='bus'?400:800,l.residents,l.reason,lineCopyID[l.id],'Fictional']);
 for(const d of l.dirs){
   const t=x=>T.clock(x)+':'+String(Math.floor(x)%60).padStart(2,'0');
   dep.push([l.code,d.rev,d.seq[0].n,d.target,t(d.starts[0]),t(d.starts.at(-1)),d.starts.length,d.starts.map(t).join(' ')]);
   d.seq.forEach((s,j)=>seq.push([l.code,l.name,d.rev,j+1,l.mode==='bus'?'':T.code(l,s),s.id,s.n,schematic.grid[s.id]||'',d.arr[j],j===d.len?'':d.dep[j],d.target,s.lines.filter(x=>x.id!==l.id).map(x=>x.code).join(' ')]));
 }
}
csv(website,'lines.csv',lines);csv(data,'stopping-patterns.csv',seq);csv(data,'origin-departures.csv',dep);
const coverage=[['district','population_WorldPop_2025','near_rail_800m','near_any_rail_ferry_800m_bus_400m','rail_pct','any_pct']];
function row([k,[n,r,t]]){return [k,n,r,t,rounded(100*r/n),rounded(100*t/n)]}
coverage.push(row(['Bali',[T.access.people,T.access.railAny,T.access.total]]),...Object.entries(T.access.districts).map(row));
csv(data,'coverage-2025.csv',coverage);
const src=fs.readFileSync(path.join(website,'research.js'),'utf8');
const links=vm.runInNewContext('('+src.split('const sources=')[1].split(';\n')[0].replace(/;\r?[\s\S]*$/,'')+')');
csv(data,'references.csv',[['key','reference','url'],...Object.entries(links).map(([k,v])=>[k,...v])]);
console.log('lines',lines.length-1,'patterns',seq.length-1,'departure sets',dep.length-1,'district coverage rows',coverage.length-1,'references',Object.keys(links).length);
