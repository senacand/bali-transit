'use strict';
(()=>{
const Q=(selector,root=document)=>root.querySelector(selector),QA=(selector,root=document)=>[...root.querySelectorAll(selector)];
const $=id=>document.getElementById(id), M=BaliMap;
const E=t=>String(t??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const num=n=>Math.round(n).toLocaleString('en-US');
const ico=(n,s=19,cls='')=>`<svg class="ico ${cls}" aria-hidden="true" viewBox="0 0 24 24" style="--i:${s}px">${Glyphs[n]||Glyphs.Circle}</svg>`;
const act=(a,id='')=>`data-action="${a}" data-id="${E(id)}"`;
const iconBtn=(n,title,a,id='',cl='')=>`<button ${act(a,id)} class="iconButton ${cl}" title="${E(title)}" aria-label="${E(title)}">${ico(n,20)}</button>`;
const pill=(name,action,id,active=false)=>`<button ${act(action,id)} class="${active?'pressed':''}" aria-pressed="${!!active}">${name}</button>`;
const chevron=ico('ChevronRight',16,'arrow'),badge=(l,cl='')=>`<span class="badge ${l.mode} ${cl}" style="--tone:${l.color}">${l.code}</span>`;
const roundel=(l,p)=>l.mode==='bus'?badge(l,'smallBadge'):`<span class="roundel" style="--tone:${l.color}" aria-label="${T.code(l,p)}" title="${T.code(l,p)} · ${E(l.name)}"><b>${l.code}</b><span>${T.code(l,p).slice(-2)}</span></span>`;
const badges=lines=>lines.map(l=>badge(l,'smallBadge')).join('');
const modeIcon={metro:'TramFront',rail:'TrainFront',bus:'BusFront',ferry:'Ship'},modeName={all:'All',metro:'Metro',rail:'Regional',bus:'Bus',ferry:'Ferry'};
const at=(a,attr,v)=>a.setAttribute(attr,v);
const head=(title,extra='')=>`<header class="navHead">${iconBtn('ChevronLeft','Back','back')}<h3>${E(title)}</h3>${extra}${iconBtn('X','Close','home')}</header>`;
const heading=(title,small='')=>`<div class="sectionHead"><h3>${title}</h3>${small?`<span>${small}</span>`:''}</div>`;
const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem('bt3'+k))??fallback}catch{return fallback}};
const save=(k,obj)=>{try{localStorage.setItem('bt3'+k,JSON.stringify(obj));return true}catch{return false}};
const panel=$('panelBody'),popover=$('popover'),modal=$('modal');
const mq=matchMedia('(max-width: 740px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const small=()=>mq.matches;
let page='lines',item=null,mode='all',rev=0,stack=[],saved=read('saved',[]),recent=read('recent',[]),searchIndex=[],searchChoice=-1,searchMatches=[],activeField='',openPop='',pinMode='',focusBack=null;
let from=null,to=null,plans=[],planIx=-1,travelMode='any',nearestStops=false,stopPrefs={},leave=null,arrive=false,plannedAt=null,tour=null;
// Bali is on UTC+8 year-round. Keep times continuous through local midnight.
const baliMidnight=Math.floor((Date.now()/1000+28800)/86400)*86400;
const baliNow=()=>Date.now()/1000+28800-baliMidnight;
let synchronized=true,lastRealMinute=null;
let seconds=baliNow(),rate=1,running=!reduced,lastTick=performance.now(),lastMinute=null,lastSecond=null,toastId=null,region='south',ready=false,overrideTitle='',manualZoom=false;
let cachePlaces={},lastScroll={},lastTourFrame=-1;
const quick=[['dps','ubud','Bandara to Ubud'],['sing','pup','Singaraja to Denpasar'],['pesi','spk','Tabanan to Kuta'],['gili','pup','Gilimanuk to Denpasar'],['gian','kam','Gianyar to Kamboja'],['dalg','ubung','Pasar Dalung to Ubung'],['semin','sudir','Seminyak to Udayana'],['dps','ulu','Bandara to Uluwatu'],['tibu','nusa','Tibubeneng to Nusa Dua'],['nyuh','kren','Nusa Penida to Kreneng']];
const curated=['dps','pup','beach','ubud','gili','sing','tab','cgu','san','nusa','legi','sudir','jim','sida','kam'];
const kTypes={library:'Library',fuel:'Fuel station',clinic:'Clinic',hall:'Community hall',city:'City',island:'Island',coords:'Coordinates',banjar:'Banjar',hamlet:'Hamlet',district:'District',neighbourhood:'Neighbourhood',suburb:'Neighbourhood',town:'Town',cafe:'Café',restaurant:'Restaurant',temple:'Place of worship',stay:'Accommodation',school:'School',campus:'University',market:'Market',mall:'Shopping centre',hospital:'Hospital',sight:'Landmark',museum:'Museum',office:'Workplace',port:'Ferry terminal',airport:'Airport',terminal:'Bus terminal',mountain:'Mountain',shop:'Shop',village:'Village',street:'Street',beach:'Beach',park:'Park',stadium:'Stadium',hotel:'Hotel',pin:'Map pin',here:'Current location'};
const get=id=>T.S[id]||T.L[id]||cachePlaces[id]||saved.find(p=>p.id===id)||recent.find(p=>p.id===id);
const typ=p=>!p?'':p.mode?T.modes[p.mode]+' line':p.boards?p.lines.some(l=>l.mode==='ferry')?'Ferry terminal':p.rail?'Station':'Bus stop':kTypes[p.k]||'Place';
const symbols=p=>p.mode?modeIcon[p.mode]:p.rail?'TramFront':p.boards?(p.lines.some(l=>l.mode==='ferry')?'Ship':'BusFront'):({school:'School',campus:'GraduationCap',mountain:'Mountain',beach:'Waves',hospital:'Hospital',airport:'Plane',mall:'ShoppingBag',market:'Store',office:'Building2',pin:'MapPin',port:'Ship',here:'LocateFixed'}[p.k]||'MapPin');
const dot=(p,icon=null)=>`<span class="bubble" style="${p?.k&&M.pointTint[p.k]?'color:'+M.pointTint[p.k]:''}">${ico(icon||symbols(p))}</span>`;
const short=p=>p.mode?p.name:p.n;
const plain=p=>p.mode||p.boards?{id:p.id}:{id:p.id,n:p.n,k:p.k,x:p.x,y:p.y,src:p.src,area:p.area,estimate:p.estimate};
function note(msg,delay=3400){
  clearTimeout(toastId);$('toast').textContent=msg;$('toast').hidden=false;toastId=setTimeout(()=>$('toast').hidden=true,delay);
}
function closePop(){
  popover.style.maxHeight='';
  popover.hidden=true;openPop='';$('regionBtn').classList.remove('on');$('layersBtn').classList.toggle('on',M.opts.overlay!=='none');
}
function sheet(level){
  if(small()){
    document.body.dataset.sheet=level;
    $('grip').setAttribute('aria-expanded',level==='full');
  }else document.body.dataset.sheet='desk';
  M.layout();
}
function reveal(){
  if(document.body.classList.contains('collapsed')){document.body.classList.remove('collapsed');M.layout()}
}
function toggleSheet(){
  if(!small())return;
  if(document.body.dataset.sheet==='full'){
    if(page==='search')return back();
    sheet(['station','line','place','vehicle','area','directions'].includes(page)?'half':'peek');
  }else sheet('full');
}
function refreshSaved(){
  M.set({saved:saved.map(p=>get(p.id)).filter(p=>p&&Number.isFinite(p.x))});
}
function savedButton(p){
  const yes=saved.some(x=>x.id===p.id);
  return iconBtn(yes?'BookmarkCheck':'Bookmark',yes?'Remove from saved':'Save '+short(p),'save',p.id,yes?'saved':'');
}
function toggleSave(p){
  if(!p)return;
  const was=saved.some(v=>v.id===p.id);
  if(was)saved=saved.filter(x=>x.id!==p.id);
  else saved.unshift(plain(p));
  const stored=save('saved',saved);
  if(!p.boards&&!p.mode)cachePlaces[p.id]=p;
  refreshSaved();note(was?'Removed from saved':stored?'Saved on this device':'Saved for this session');
  if(page==='saved')render();
  else QA('[data-action=save]').filter(b=>b.dataset.id===p.id).forEach(b=>b.outerHTML=savedButton(p));
}
function snapshot(){
  return {page,item,mode,rev,from,to,leave,arrive,travelMode,nearestStops,stopPrefs,plannedAt,plans,planIx,optionsView,stationFilter,scroll:Q('.scroller',panel)?.scrollTop||0,view:M.stage().view,level:document.body.dataset.sheet};
}
function clearFocus(){
  M.setFollow(null);M.set({trip:null,focus:null,hover:null,station:null,place:null,from:null,to:null,area:null,filter:mode});
}
function move(pageName,thing,level='half',push=true){
  closePop();closeModal();reveal();stopTour(true);activeField='';pinMode='';
  if(push&&page!=='search'){stack.push(snapshot());if(stack.length>18)stack.shift()}
  page=pageName;item=thing;rev=0;stationFilter='';clearFocus();
  sheet(level);render();
}
function back(){
  if(page==='directions'&&planIx>=0){showOptions();return}
  if(page==='search')activeField='';
  stopTour(true);closePop();pinMode='';
  const state=stack.pop();
  if(!state){home();return}
  ({page,item,mode,rev,from,to,leave,arrive,travelMode,nearestStops,stopPrefs,plannedAt,plans,planIx,optionsView,stationFilter}=state);
  clearFocus();sheet(state.level==='desk'?'half':state.level);
  if(page==='line')M.set({focus:item});
  if(page==='station')M.set({station:item});
  if(page==='place')M.set({place:item});
  if(page==='vehicle'){M.set({focus:item.d.l});M.setFollow(item)}
  if(page==='directions')M.set({trip:plans[planIx],from,to});
  if(page==='area')M.set({area:item,overlay:'population'});
  render();const list=Q('.scroller',panel);if(list)list.scrollTop=state.scroll;
  M.go(state.view,state.view.z,300);updateLegend();
}
function home(reset=false,full=false){
  if(page==='lines'&&!reset)return toggleSheet();
  stack=[];if(reset)mode='all';
  move('lines',null,full?'full':'peek',false);
  if(reset){region='south';M.region('south')}
  else if(lastScroll[mode])Q('.scroller',panel).scrollTop=lastScroll[mode];
}
function tabbar(){
  return `<nav class="mainTabs" aria-label="Map tools">${[['lines','Route','Lines'],['directions','Directions','Directions'],['saved','Bookmark','Saved']].map(([id,i,title])=>`<button ${act(id)} aria-current="${page===id}">${ico(i,18)}${title}</button>`).join('')}</nav>`;
}
function mast(){
  return `<header class="mast"><button class="brand" ${act('reset')} aria-label="Bali Transit, return to South Bali"><img src="icon.svg" alt=""><h1>Bali Transit</h1></button><button class="about" ${act('research','network')}>Network concept ${ico('Info',14)}</button></header>
    <div class="searchWrap desktop"><div class="find">${ico('Search',20)}<input id="quickSearch" type="text" autocomplete="off" placeholder="Search stops, lines or places" aria-label="Search stops, lines or places"><kbd class="key">/</kbd></div></div>`;
}
function mobileBar(){
  return `<div class="mobileBar"><button class="flex grow" ${act('grip')}><h2 style="text-align:left">${page==='lines'?'Bali Transit':page==='saved'?'Saved':'Directions'}</h2>${page==='lines'?'<span class="count">'+T.lines.length+' lines</span>':''}</button>${page==='lines'?iconBtn('Waypoints','Rail diagram','diagram'):''}${iconBtn('BookOpen','Network research','research','network')}${page==='lines'?iconBtn('Search','Search','mobileSearch'):iconBtn('X','Close','home')}</div>`;
}
function foot(){
  return `<footer class="panelFoot"><button ${act('research','network')}>${ico('BookOpen',18)}<span>Methodology · Why these lines?</span></button><button class="note" ${act('research','sources')}>Data &amp; sources ${ico('Info',15)}</button></footer>`;
}
function endpoints(l){
  const concise=p=>p.id==='dps'?'Bandara Ngurah Rai':p.n;
  return l.loop?'Ubung · Renon · Ubung':concise(l.nodes[0])+' – '+concise(l.nodes.at(-1));
}
function freq(l){
  const m=T.interval(l,seconds);
  return m?`<span>${m}</span> min`:'Closed';
}
function lineRow(l){
  return `<button class="row lineRow" ${act('line',l.id)} title="${E(l.code+' · '+l.name+' · '+endpoints(l))}">${badge(l)}
  <div class="grow"><div class="rowTitle truncate">${E(l.name)}</div><div class="desc truncate">${E(endpoints(l))}</div></div>
  <div class="freq" data-freq="${l.id}">${freq(l)}</div>${chevron}</button>`;
}
function list(){
  return `${mast()}${mobileBar()}${tabbar()}<div class="modePills" aria-label="Filter map and lines">${Object.entries(modeName).map(([id,n])=>pill(n,'mode',id,id===mode)).join('')}</div>
  <div class="scroller panelList">${Object.entries(T.modes).map(([id,n])=>{
    if(mode!=='all'&&mode!==id)return '';
    const ls=T.lines.filter(l=>l.mode===id);
    return `${heading(ico(modeIcon[id],18)+' '+n+' <span class="count">'+ls.length+'</span>','Frequency')}${ls.map(lineRow).join('')}`;
  }).join('')}<div class="listFooter">Fictional weekday frequencies at the origin. Times change with the simulation clock.</div></div>${foot()}`;
}
function setMode(id){
  lastScroll[mode]=Q('.scroller',panel)?.scrollTop||0;
  mode=id;
  M.set({filter:id,hover:null,focus:null});
  if(id==='bus'&&!M.opts.buses)M.set({buses:true});
  render();
  if(small()&&document.body.dataset.sheet==='low')sheet('peek');
  if(id==='rail'||id==='ferry'||id==='metro'&&M.stage().view.z<10){
    region=id==='rail'?'bali':id==='metro'?'south':'nusa';
    if(id==='ferry')M.fit([T.S.san,T.S.jung,T.S.nyuh],450);
    else M.region(region);
  }
  if(id==='bus'&&M.stage().view.z<51){region='kuta';M.region('kuta')}
  if(id==='all'&&M.stage().view.z>80){region='south';M.region('south')}
}
function selectLine(l){
  if(!l)return;
  if(page==='lines')lastScroll[mode]=Q('.scroller',panel)?.scrollTop||0;
  move('line',l);M.set({focus:l});fitCurrent();
}
function lineDetail(l){
  const d=l.dirs[rev],headway=T.interval(l,seconds);
  const nodes=d.seq;
  const dest=l.loop?d.target:'To '+d.target;
  return `${head(T.modes[l.mode]+' line',iconBtn('Waypoints',l.mode==='bus'?'Bus diagram':'Rail diagram','diagram',l.id)+savedButton(l))}
    <div class="scroller detailBody"><div class="cover">
    <div class="flex">${badge(l,'heroBadge')}<div class="grow"><h2>${E(l.name)}</h2><div class="mini">${E(endpoints(l))}</div></div></div>
    <div class="infoGrid"><div><b>${l.stops.length}</b><small>Stops</small></div><div><b>${T.kms(l.meters)}</b><small>Length</small></div><div><b>${T.duration(d.duration)}</b><small>End to end</small></div></div>
    <p>${E(l.reason)}</p>
    <div class="buttons"><button class="secondary" ${act('fit')}>${ico('Scan',18)}Show line</button><button class="primary" ${act('lineTrip')}>${ico('Directions',18)}Plan trip</button></div>
    </div>
    <div class="sep">${heading('Service pattern','Simulated weekday')}</div>
    <div class="listFooter" style="border:0;padding-bottom:13px">
    <p><b data-linefreq>${headway?'Every '+headway+' min':'No departures now'}</b> · ${T.clock(d.starts[0])} – ${T.clock(d.starts.at(-1))} WITA</p><p>Peak ${l.head[0]} min · Day ${l.head[1]} min${l.night?' · Overnight '+l.head[3]+' min':''}</p>
    <p>About ${num(Math.round(l.residents/100)*100)} people live within ${l.mode==='bus'?'400':'800'} m of a stop on this line. <button class="textBtn" ${act('research','network')}>Methodology · Why these lines?</button></p>
    </div>
    <div class="splitTabs"><button ${act('reverseLine','0')} class="truncate ${!rev?'active':''}">${E(l.loop?'Clockwise':l.nodes.at(-1).n)}</button><button ${act('reverseLine','1')} class="truncate ${rev?'active':''}">${E(l.loop?'Counterclockwise':l.nodes[0].n)}</button></div>
    ${heading(E(dest),'Ride time')}
    <div style="--tone:${l.color}">${nodes.map((s,i)=>{
      const other=s.lines.filter(x=>x!==l).sort((a,b)=>(a.mode==='bus')-(b.mode==='bus'));
      return `<button class="row stationRow" ${act('station',s.id)}><span class="track"></span>${l.mode==='bus'?'<span class="node"></span>':roundel(l,s)}<div class="grow"><div class="rowTitle">${E(s.n)}</div>${other.length?`<div class="lineStrip">${badges(other.slice(0,6))}${other.length>6?`<small>+${other.length-6}</small>`:''}</div>`:''}</div><span class="dist">${i?T.duration(d.arr[i]):'Start'}</span></button>`;
    }).join('')}</div></div>`;
}
function addRecent(p){
  if(!p||p.k==='here')return;
  recent=[plain(p),...recent.filter(k=>k.id!==p.id)].slice(0,7);save('recent',recent);
}
function selectPoint(s,adjust=true){
  if(!s)return;
  if(s.mode)return selectLine(s);
  if(!s.boards)cachePlaces[s.id]=s;
  if(pinMode){choose(s,pinMode);return}
  move(s.boards?'station':'place',s);M.set(s.boards?{station:s}:{place:s});
  if(adjust)M.go(s,Math.max(M.stage().view.z,s.rail?110:173));
}
function stationNav(s){
  return `<div class="buttons"><button class="primary" ${act('to',s.id)}>${ico('Directions',18)}Directions</button><button class="secondary" ${act('from',s.id)}>${ico('CircleDot',17)}Start here</button></div>`;
}
let stationFilter='';
const dayOffset=t=>Math.floor(t/T.day)-Math.floor(seconds/T.day);
function serviceDay(t){
  const offset=dayOffset(t);
  return offset===0?'':offset===1?'Tomorrow':offset===-1?'Yesterday':(offset>0?'+':'')+offset+' d';
}
function etaText(t){
  const delta=t-seconds;
  if(delta<0)return 'Departed';
  if(delta<30)return 'Now';
  if(delta<3600)return Math.ceil(delta/60)+' min';
  return serviceDay(t)||T.duration(delta);
}
function serviceTabs(s){
  const lines=s.lines;
  return `<div class="stationServices" role="group" aria-label="Filter departures">
    ${lines.length>1?`<button ${act('boardLine')} aria-pressed="${!stationFilter}">All</button>`:''}
    ${lines.map(l=>`<button ${act('boardLine',l.id)} aria-pressed="${stationFilter===l.id}" title="${E(Locale.serviceLabel(l))}">${roundel(l,s)}<span>${E(Locale.serviceLabel(l))}</span></button>`).join('')}
    </div>`;
}
function departRows(s){
  const filter=stationFilter,groups=T.departures(s,seconds).filter(r=>!filter||r.d.l.id===filter);
  return groups.map(({d,i,first,origin})=>{
    const l=d.l,routeName=T.direction(d,i);
    const cols=[0,1,2].map(n=>{
      const o=T.offsetStart(d,origin,n),t=o+d.dep[i];
      return `<button ${act('departure',[l.id,d.rev,o,i].join('|'))} class="schedTime" title="${E(Locale.serviceLabel(l))} · ${T.clock(t)}">${T.clock(t)}${dayOffset(t)?'<sup>+1</sup>':''}</button>`;
    }).join('');
    return `<div class="scheduleLine"><button class="row departRow" ${act('departure',[l.id,d.rev,origin,i].join('|'))}><span class="grow">
      <span class="lineRun">${rideLabel(l,true)}</span><span class="boardTowards"><span>${vehicleName[l.mode]}</span> · <span>Towards ${E(routeName)}</span></span></span>
      <span class="upcoming"><b>${etaText(first)}</b>${chevron}</span></button>
      <div class="boardTimes">${cols}<button class="moreTimes" ${act('departure',[l.id,d.rev,origin,i].join('|'))}><span>Timetable</span>${ico('ChevronRight',14)}</button></div></div>`;
  }).join('');
}
function changeBoard(id){
  stationFilter=id===stationFilter?'':id;
  for(const btn of QA('[data-action=boardLine]',panel))btn.setAttribute('aria-pressed',String(stationFilter===btn.dataset.id));
  const e=$('departures');if(e)e.innerHTML=departRows(item);
}
function stationDetail(s){
  const modes=[...new Set(s.lines.map(l=>T.modes[l.mode]))];
  const near=M.poi.filter(p=>T.dist(p,s)<500).sort((a,b)=>T.dist(a,s)-T.dist(b,s)).slice(0,5);
  return `${head(typ(s),((s.rail||s.lines.some(l=>l.mode==='ferry'))?iconBtn('Waypoints','Rail diagram','diagram',s.id):'')+(s.lines.some(l=>l.mode==='bus')?iconBtn('BusFront','Bus diagram','busDiagram',s.id):'')+savedButton(s))}<div class="scroller detailBody">
    <div class="cover"><h2>${E(s.n)}</h2><div class="mini">${s.area?E(s.area)+' · ':''}${modes.join(' · ')}${s.lines.length>1?' interchange':''}</div>
    ${stationNav(s)}</div>
    ${serviceTabs(s)}
    <div class="sep">${heading('Next departures','Simulation · WITA')}</div>
    <div id="departures">${departRows(s)}</div>
    ${near.length?`<div class="sep">${heading('Nearby','Straight-line distance')}</div>${near.map(p=>placeRow(p,T.kms(T.dist(p,s))+' · '+typ(p))).join('')}`:''}
    <div class="infoNote">About ${num(Math.round(s.pop/100)*100)} modelled residents within ${s.rail||s.lines.some(l=>l.mode==='ferry')?'800':'400'} m. <button class="textBtn" ${act('research','homes')}>How this is counted</button></div>
  </div>`;
}
function placeDetail(p){
  const dist=T.dist,near=T.stations.map(s=>({s,m:dist(p,s)})).sort((a,b)=>a.m-b.m);
  const reachable=T.accessOptions(p),options=reachable.slice(0,5);
  const rail=reachable.find(a=>a.b.rail);
  if(rail&&!options.includes(rail))options.push(rail);
  const lat=(-8-p.y/110600).toFixed(5),lng=(115+p.x/110100).toFixed(5);
  return `${head(typ(p),savedButton(p))}<div class="scroller"><div class="cover">
    <div class="placeType">${ico(symbols(p),17)} ${typ(p)}</div><h2>${E(p.n)}</h2><div class="mini">${p.area?E(p.area)+' · ':''}${p.k==='coords'?'Bali':lat+', '+lng}</div>
    ${p.estimate?'<p>Approximate village centre using the population grid.</p>':''}${p.src?`<p><a href="https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/${E(p.src)}" target="_blank" rel="noopener">Official school record ${ico('ExternalLink',14)}</a></p>`:''}
    ${stationNav(p)}</div>
    <div class="sep">${heading('Closest stops','Walking distance')}</div>
    ${options.length?options.map(({b:s,meters:m,dur,approx})=>placeRow(s,(approx?'≈ ':'')+walkLength(m)+' · '+T.duration(dur)+' · '+s.lines.map(l=>T.code(l,s)).join(' '))).join(''):`<div class="infoNote">The closest proposed stop is ${T.kms(near[0].m)} away. Choose a closer point for directions.</div>`}
    <div class="listFooter">Distances follow mapped paths where available. Check entrances, access and crossings locally.</div>
  </div>`;
}
function chooseVehicle(group,station,x,y){
  openPop='fleet';
  const stop=station?`<button class="choice" ${act('station',station.id)}>${ico('MapPin',18)}<span class="grow"><b>${E(station.n)}</b><small>Departures at this stop</small></span>${chevron}</button>`:'';
  const rows=group.map(v=>{
    const {d,origin,j}=v,i=Math.min(d.len-1,j+(v.at?0:1));
    const detail=group.some(other=>other.d===d&&other!==v)?`<small>Next · ${E(v.nxt.n)} · ${T.clock(v.eta)}</small>`:'';
    return `<button class="choice" ${act('departure',[d.l.id,d.rev,origin,i].join('|'))}>
      <span class="grow">${rideLabel(d.l,true)}<small>Towards ${E(T.direction(d,j))}</small>${detail}</span>${chevron}</button>`;
  }).join('');
  popover.innerHTML=`<div class="between"><h3>Vehicles here</h3>${iconBtn('X','Close menu','closeMenu')}</div>${stop}<div class="picker">${rows}</div>`;
  popover.hidden=false;
  if(Locale.current==='id')Locale.localize(popover);
  popover.scrollTop=0;
  const left=Math.max(12,Math.min(x-popover.offsetWidth/2,innerWidth-popover.offsetWidth-12));
  const below=innerHeight-y-35,above=y-35;
  const down=below>=popover.offsetHeight||below>=above;
  popover.style.maxHeight=Math.max(130,down?below:above)+'px';
  const top=down?y+23:y-popover.offsetHeight-23;
  popover.style.left=left+'px';popover.style.top=Math.max(12,top)+'px';
  Q('button.choice',popover)?.focus({preventScroll:true});
}
function selectVehicle(v){
  v={d:v.d,origin:v.origin,boardIndex:v.boardIndex??Math.min(v.d.len-1,Math.max(0,v.j||0)+(v.at?0:1))};
  move('vehicle',v);M.set({focus:v.d.l});M.setFollow(v);
  const live=T.vehicle(v.d,v.origin,seconds);
  if(live){M.go(live,Math.max(68,M.stage().view.z));M.setFollow(v)}
  else{M.go(v.d.seq[v.boardIndex],Math.max(80,M.stage().view.z));M.setFollow(v)}
}
function switchRun(delta){
  if(page!=='vehicle')return;
  const d=item.d;
  const origin=delta==='nextNow'?T.next(d,item.boardIndex,seconds):T.offsetStart(d,item.origin,Number(delta));
  item={...item,origin};
  const v=T.vehicle(d,origin,seconds);
  if(v)M.go(v,Math.max(62,M.stage().view.z));
  else M.go(d.seq[item.boardIndex],Math.max(70,M.stage().view.z));
  M.setFollow(item);
  render();
}
function rideTimeTabs(v){
  const {d,origin,boardIndex:i}=v;
  const list=[-2,-1,0,1,2].map(delta=>{
    const start=T.offsetStart(d,origin,delta),t=start+d.dep[i],day=dayOffset(t);
    return `<button role="tab" ${act('tabTime',delta)} aria-selected="${delta===0}" tabindex="${delta===0?0:-1}" aria-controls="vehicleInfo" class="runTab${t<seconds?' elapsed':''}"><span>${T.clock(t)}</span>${day?`<small>${day>0?'+':''}${day}</small>`:''}</button>`;
  });
  return `<div class="scheduleTabs">${iconBtn('ChevronLeft','Previous departure','tabTime','-1')}<div role="tablist" aria-label="Departures at this stop">${list.join('')}</div>${iconBtn('ChevronRight','Next departure','tabTime','1')}</div>`;
}
function journeyStop(v,j){
  const {d,origin,boardIndex:i}=v,s=d.seq[j],dep=origin+d.dep[j],arr=origin+d.arr[j];
  const t=(j===i?dep:arr);
  const other=s.lines.filter(l=>l!==d.l);
  const when=dep<seconds?(j===d.len?'Arrived':'Departed'):arr<=seconds?'At stop':etaText(t);
  return `<button class="scheduledStop ${i===j?'selected':''} ${j===d.len?'terminus':''}" data-eta="${j}" ${act('station',s.id)}>
    <span class="stopStem">${d.l.mode==='bus'?'<i></i>':roundel(d.l,s)}</span>
    <span class="grow"><strong>${E(s.n)}</strong>
      <span class="when"><span class="etaValue">${when}</span>${i===j?'<span> · </span><span>Board here</span>':j===d.len?'<span> · </span><span>Last stop</span>':''}</span>
      ${other.length?`<span class="transferBadges" title="${E(other.map(x=>x.name).join(' · '))}">${badges(other)}</span>`:''}
    </span><span class="stopClock">${T.clock(t)}${dayOffset(t)!==dayOffset(origin+d.dep[i])?`<sup>${dayOffset(t)>dayOffset(origin+d.dep[i])?'+1':'−1'}</sup>`:''}</span>
  </button>`;
}
function updateRun(v){
  if(!v||!$('vehicleInfo'))return;
  const {d,origin,boardIndex:i}=v,now=T.vehicle(d,origin,seconds);
  for(const row of QA('[data-eta]',$('vehicleInfo'))){
    const j=+row.dataset.eta,dep=origin+d.dep[j],arr=origin+d.arr[j];
    const msg=dep<seconds?(j===d.len?'Arrived':'Departed'):arr<=seconds?'At stop':etaText(i===j?dep:arr);
    const out=Q('.etaValue',row);
    if(out.dataset.etaText!==msg){out.dataset.etaText=msg;out.textContent=msg}
    row.classList.toggle('passed',dep<seconds);
    row.classList.toggle('isLive',!!now&&j===now.j+(now.at?0:1));
  }
  const badge=$('runClock');
  if(badge)badge.textContent=T.clock(seconds)+' WITA';
  const info=$('runDay');if(info)info.textContent=serviceDay(origin+d.dep[i]);
}
function vehicleDetail(v){
 const {d,origin,boardIndex:i}=v,stop=d.seq[i];
 const before=i?`<details class="earlierList"><summary><span>Previous stops</span><b>${i}</b></summary>${d.seq.slice(0,i).map((s,j)=>journeyStop(v,j)).join('')}</details>`:'';
 return `<header class="runHeader navHead">${iconBtn('ArrowLeft','Back','back')}<span class="grow">
    <button class="lineRun" ${act('line',d.l.id)}>${rideLabel(d.l,true)}</button>
    <h3>Towards ${E(T.direction(d,i))}</h3>
    <span class="runBoard"><span>From</span> ${E(stop.n)} <b id="runDay">${serviceDay(origin+d.dep[i])}</b></span>
    </span>${iconBtn('X','Close','home')}</header>
  ${rideTimeTabs(v)}
  <div id="vehicleInfo" role="tabpanel" class="scroller runPanel" style="--tone:${d.l.color}">
    <div class="timelineTools"><span>${ico('Radio',13)} <span>Simulation</span> <b id="runClock">${T.clock(seconds)} WITA</b></span><button ${act('tabTime','nextNow')}>Next available</button></div>
    ${before}${d.seq.slice(i).map((s,j)=>journeyStop(v,j+i)).join('')}
  </div>
  <div class="runActions"><button class="secondary" ${act('line',d.l.id)}>${ico('Route',16)}View line</button><button class="primary" ${act('follow')}>${ico('Focus',17)}Find vehicle</button></div>`;
}
function placeRow(p,detail='',action='point',idx=-1){
  if(!p)return '';
  const subtitle=detail||(p.mode?endpoints(p):p.boards?typ(p)+' · '+p.lines.map(l=>T.code(l,p)).join(' ')+(p.area?' · '+p.area:''):typ(p)+' · '+(p.area||'Bali'));
  return `<button class="row searchRow" ${act(action,p.id)} ${idx>=0?'data-index="'+idx+'"':''}>${p.mode?badge(p):dot(p)}<div class="grow"><div class="rowTitle truncate">${E(short(p))}</div><div class="desc truncate">${E(subtitle)}</div></div>${chevron}</button>`;
}
function savedPanel(){
  return `${mast()}${mobileBar()}${tabbar()}<div class="scroller">
    ${saved.length?heading('Saved places & lines',saved.length+' saved')+saved.map(({id})=>{const p=get(id);return p&&short(p)?`<div class="savedRow">${placeRow(p)}${savedButton(p)}</div>`:''}).join(''):`<div class="empty">${ico('Bookmark',34)}<h3>Keep your stops handy</h3><p>Use the bookmark on a stop, place or line to save it on this device.</p><button class="secondary" ${act('lines')}>Explore lines</button></div>`}
    ${recent.length?`<div class="sep">${heading('Recently viewed')}</div>${recent.map(({id})=>get(id)).filter(p=>p&&short(p)).map(p=>placeRow(p)).join('')}`:''}
    </div>${foot()}`;
}
const norm=s=>String(s??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function initIndex(){
  let all=[...T.lines,...T.stations,...M.poi,...M.villages,...M.gazetteer];
  if(M.streets.length&&!M.gazetteer.length){
    const added=new Set();
    M.streets.forEach(([len,x,y,deg,rank,n],i)=>{
      if(added.has(n)||len<200)return;
      added.add(n);all.push({id:'str'+i,x,y,n,k:'street'});
    });
  }
  for(const p of Object.values(cachePlaces))if(['pin','here'].includes(p.k))all.push(p);
  searchIndex=all.map(p=>{
    const isLine=!!p.mode,name=norm(short(p));
    const numbers=p.boards?T.codes(p).join(' ').toLowerCase():'';
    const extra={forest:'Wenara Wana Monkey Forest Ubud Mandala Suci',dps:'bali airport DPS bandara denpasar ngurah rai international',pup:'Denpasar alun alun puputan badung',dub:'',benua:'Benoa port pelabuhan',san:'sanur harbor harbour',double:'Double Six beach',sun:'Sunset Road',beach:'Kuta beach',ubi:'',sing:'singa raja buleleng'}[p.id]||'';
    const alias=norm(Locale.searchAliases(p)+' '+extra+' '+(p.src||'')+(p.k==='street'?' '+p.n.replace(/^Jl\./,'Jalan'):'')+(isLine?' '+p.code+' '+p.id+' '+T.modes[p.mode]+' '+endpoints(p):' '+numbers));
    const score=isLine?25:p.rail?27+6*p.p:p.boards?18+p.p*3:p.src?17:p.k==='banjar'?17:p.k==='village'?16:['hamlet','neighbourhood','suburb','town'].includes(p.k)?12:p.k==='hotel'?0:6;
    if(!p.boards&&!p.mode)cachePlaces[p.id]=p;
    const combined=name+' '+alias+' '+norm(p.area)+' '+(p.k==='village'?'desa kelurahan ':p.k==='hamlet'?'banjar dusun ':p.k==='banjar'?'banjar balai bale ':'');
    return {p,name,alias,score,numbers,combined};
  });
}
function coordinate(text){
  let a=String(text).trim().replace(/[−–]/g,'-'),lat,lon;
  if(!/\d/.test(a))return null;
  try{a=decodeURIComponent(a)}catch{}
  const dms=[...a.matchAll(/(\d{1,3})°\s*(\d{1,2})['′]\s*([\d.]+)["″]?\s*([NSEW])/gi)];
  if(dms.length===2){
    for(const [,d,m,s,hemi] of dms){
      const n=(+d+m/60+s/3600)*(/[SW]/i.test(hemi)?-1:1);
      if(/[NS]/i.test(hemi))lat=n;else lon=n;
    }
  }else{
    if(a.includes(';'))a=a.replace(/(\d),(\d)/g,'$1.$2');
    const m=a.match(/!3d([-+\d.]+)!4d([-+\d.]+)/)||a.match(/(?:@|[?&](?:q|query|ll|destination)=|^|\()([-+]?\d{1,3}(?:\.\d+)?)\s*°?\s*([NS])?\s*[,;/+\s]\s*([-+]?\d{1,3}(?:\.\d+)?)\s*°?\s*([EW])?(?:$|[&\s,)#?])/i);
    if(!m)return null;
    if(m.length===3){lat=+m[1];lon=+m[2]}
    else{lat=+m[1]*(/^s$/i.test(m[2])?-1:1);lon=+m[3]*(/^w$/i.test(m[4])?-1:1)}
    if(Math.abs(lat)>90)[lat,lon]=[lon,lat];
  }
  if(!Number.isFinite(lat+lon))return null;
  if(lat< -8.96||lat> -7.97||lon<114.39||lon>115.8)return {error:'These coordinates are outside Bali.'};
  const p=M.ll(lon,lat);
  if(ready&&!M.isLand(p))return {error:'This point is off the mapped shoreline. Pick a point on land in Bali.'};
  const ix=M.areaAt(p),id='xy_'+lat.toFixed(6)+'_'+lon.toFixed(6);
  return cachePlaces[id]={...p,id,k:'coords',n:lat.toFixed(6)+', '+lon.toFixed(6),area:ix>=0?districtInfo[ix][0]+', '+districtInfo[ix][1]:'Bali'};
}
function search(text,placesOnly){
  const q=norm(text).replace(/^br /,'banjar ').replace(/^([a-z]{2})\s?(\d{1,2})$/,(m,c,n)=>c+n.padStart(2,'0'));
  if(!q)return [];
  const words=q.split(' '),matches=[];
  for(const {p,name,alias,score,numbers,combined} of searchIndex){
    if(placesOnly&&p.mode)continue;
    
    if(!combined.includes(words[0])||!words.every(w=>combined.includes(w)))continue;
    if(!words.some(w=>name.includes(w)||alias.includes(w)||p.k==='hamlet'&&w==='banjar'||p.k==='village'&&w==='desa'))continue;
    let priority=score+(name===q?180:p.rail&&alias.includes(q)&&q.length>=4?117:name.startsWith(q)?95:(' '+name).includes(' '+q)?75:name.includes(q)?47:alias.startsWith(q)?35:0);
    if(words.length>1&&words.every(w=>name.includes(w)))priority+=32;
    if((p.k==='banjar'||p.k==='hamlet')&&words.includes('banjar'))priority+=14;
    if(p.mode&&words.length>1&&(' '+alias+' ').includes(' '+q+' '))priority+=85;
    if(p.mode&&[p.id,p.code].some(v=>v.toLowerCase()===q))priority+=270;
    if(numbers&&numbers.split(' ').includes(q))priority+=340;
    if(q.length===1&&p.mode)priority+=25;
    if(q==='denpasar'&&p.id==='pup'||q==='kuta'&&p.id==='beach'||['airport','bandara','dps','bali airport','bandara bali'].includes(q)&&p.id==='dps'||q==='buleleng'&&p.id==='sing'||q==='ngurah rai'&&p.id==='dps'||q==='ubud'&&p.id==='ubud'||q==='kuta central'&&p.id==='spk')priority+=250;
    matches.push({p,priority});
  }
  return matches.sort((a,b)=>b.priority-a.priority||short(a.p).length-short(b.p).length).slice(0,25).map(m=>m.p);
}
function beginSearch(){
  if(page==='search')return;
  move('search',null,'full');
  Q('#searchInput').focus({preventScroll:true});suggest('');
}
function searchPage(){
  return `<div class="searchHeader">${iconBtn('ChevronLeft','Back','back')}<div class="find">${ico('Search',19)}<input id="searchInput" autocomplete="off" autocapitalize="off" placeholder="Search stops, lines or places" aria-label="Search stops, lines or places" type="text">${iconBtn('X','Clear search','clearSearch')}</div></div><div class="scroller suggestions" id="suggestions"></div>`;
}
function suggest(text=''){
  const target=$('suggestions');if(!target)return;
  const find=!!norm(text),pin=coordinate(text);searchChoice=-1;
  let top='';
  if(!find){
    const ordered=[...saved,...recent].map(p=>get(p.id)).filter(p=>p&&short(p)&&(!activeField||!p.mode));
    searchMatches=[...new Set(ordered.concat(curated.map(id=>get(id))))].slice(0,16);
    if(activeField)top=`<div class="quickTrips"><button class="row" ${act('pickMap',activeField)}>${dot(null,'MapPin')}Choose on map</button><button class="row" ${act('locate',activeField)}>${dot(null,'LocateFixed')}Use my location</button></div>`;
    top+=`<div class="searchHelp">Search by name or station code, or paste coordinates such as <button ${act('exampleCoords')}>−8.6784, 115.2197</button></div>`;
    top+=heading(ordered.length?'Saved & suggested':'Popular stops');
  }else if(pin){searchMatches=pin.error?[]:[pin];if(pin.error)top=`<div class="infoNote">${E(pin.error)}</div>`}else searchMatches=search(text,!!activeField);
  target.innerHTML=top+searchMatches.map((p,i)=>placeRow(p,'','choose',i)).join('')+(find&&!searchMatches.length?`<div class="empty">${ico('Search',31)}<h3>No matches</h3><p>Try a banjar, village, school or station number. You can also paste latitude and longitude or choose a point on the map.</p></div>`:'');
  target.scrollTop=0;
}
function pickSearch(p){
  if(!p)return;
  addRecent(p);
  if(activeField){choose(p,activeField);return}
  if(page==='search'){const prev=stack.pop();page=prev?.page||'lines';item=prev?.item;rev=prev?.rev||0}
  selectPoint(p,true);
}
function waypoint(id,p){
  const ab=id==='from'?'A':'B',name=id==='from'?'Starting point':'Destination';
  return `<div class="point"><b>${ab}</b><div class="find ${p?'filled':''}"><input data-field="${id}" placeholder="${name}" aria-label="${name}" type="text" autocomplete="off" autocapitalize="off" value="${p?E(p.n):''}">${p?iconBtn('X','Clear '+name.toLowerCase(),'clearPoint',id):''}</div></div>`;
}
const walkLength=m=>m<2000?m.toLocaleString('en-US')+' m':T.kms(m);
const lockedStops=()=>!!(stopPrefs.board||stopPrefs.exit);
function departLabel(){return leave===null?'Leave now · '+T.clock(baliNow()):arrive?'Arrive by · '+T.clock(leave):T.clock(leave)+' WITA'}
let tripHistory=read('trips',[]),optionsView=null;
if(!Array.isArray(tripHistory))tripHistory=[];
function restoreEndpoint(v){
  if(!v||typeof v.id!=='string')return null;
  if(Object.hasOwn(T.S,v.id))return T.S[v.id];
  if(typeof v.n!=='string'||!Number.isFinite(v.x)||!Number.isFinite(v.y))return null;
  return {n:v.n,id:v.id,x:v.x,y:v.y,k:v.k,src:v.src,area:v.area,estimate:v.estimate};
}
tripHistory=tripHistory.filter(t=>restoreEndpoint(t?.a)&&restoreEndpoint(t?.b)).slice(0,8);
function rememberTrip(){
  if(!plans.length||!from||!to||from.k==='here'||to.k==='here')return;
  const a=plain(from),b=plain(to);
  tripHistory=[{a,b},...tripHistory.filter(t=>t.a.id!==a.id||t.b.id!==b.id)].slice(0,8);
  save('trips',tripHistory);
}
function recentTrips(){
  if(!tripHistory.length)return '';
  return `<div class="historyBlock"><div class="sectionHead"><h3>Recent trips</h3><button class="textBtn" ${act('clearTrips')}>Clear all</button></div>${tripHistory.map((t,i)=>{
    const a=restoreEndpoint(t.a),b=restoreEndpoint(t.b);
    return `<div class="recentTrip"><button class="histChoose" ${act('recentTrip',i)}>${ico('ClockFading',19)}<span class="grow"><b class="truncate">${E(a.n)}</b><small class="truncate">${ico('ArrowRight',14)} ${E(b.n)}</small></span></button>${iconBtn('X','Remove trip','removeTrip',i)}</div>`;
  }).join('')}</div>`;
}
function changeHistory(i){
  if(i===null)tripHistory=[];else tripHistory.splice(i,1);
  save('trips',tripHistory);
  const target=$('routeResults');if(target)target.innerHTML=tripResults();
}
function openRecent(i){
  const t=tripHistory[i];if(!t)return;
  const a=restoreEndpoint(t.a),b=restoreEndpoint(t.b);
  for(const v of [a,b])if(!v.boards)cachePlaces[v.id]=v;
  openDirections(a,b);
}
function directions(){
  if(from&&to&&plans[planIx])return detailPage(plans[planIx]);
  const caption=from&&to?`<button class="tripCaption" ${act('expandPlan')}><span class="truncate">${E(from.n)}</span>${ico('ChevronRight',16)}<span class="truncate">${E(to.n)}</span><b>Edit</b></button>`:'';
  return `${small()?mobileBar():head('Directions')}${caption}<div class="form"><div class="waypoints"><div class="grow">${waypoint('from',from)}${waypoint('to',to)}</div>${iconBtn('ArrowUpDown','Reverse origin and destination','swap','','switch')}</div>
    <div class="options"><button ${act('leave')} title="Departure or arrival time">${ico('Clock3',15)} <span id="departLabel">${departLabel()}</span> ${ico('ChevronDown',13)}</button><button ${act('railOnly')} class="${travelMode==='rail'?'on':''}" aria-pressed="${travelMode==='rail'}">${ico(travelMode==='rail'?'Check':'TramFront',16)}Rail only</button>${(from&&!from.boards||to&&!to.boards)?`<button ${act('stops')} aria-haspopup="dialog" class="${nearestStops||lockedStops()?'on':''}">${ico('Footprints',16)}${nearestStops?'Closest stops':lockedStops()?'My stops':'Stops'} ${ico('ChevronDown',13)}</button>`:''}</div></div>
    <div class="scroller" id="routeResults">${tripResults()}</div><div class="scroller suggestions" id="suggestions" hidden></div>`;
}
function quickRows(){
  return quick.map(([a,b,n])=>`<button class="row" ${act('quick',a+','+b)}>${dot(null,a==='dps'?'Plane':a==='nyuh'?'Ship':a==='semin'?'GraduationCap':'Route')}<div class="grow"><div class="rowTitle">${E(n)}</div><div class="desc truncate">${E(T.S[a].n)} – ${E(T.S[b].n)}</div></div>${chevron}</button>`).join('');
}
const vehicleName={metro:'Metro',rail:'Regional rail',bus:'Bus',ferry:'Fast boat'};

function transportIcon(m,size=16){
  if(m==='metro')return ico('TrainFrontTunnel',size);
  if(m!=='bus')return ico(modeIcon[m],size);
  return `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" style="--i:${size}px"><path d="M4 18H2V6q0-2 2-2h13q2 0 3 3l2 6v5h-2M8 18h8M2 12h19M8 5v7m6-7v7"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="18" r="2.2"/></svg>`;
}
function rideLabel(l,full=false){
  const label=Locale.serviceLabel(l);
  const name=full||l.mode!=='bus'?label:vehicleName.bus;
  return `<span class="rideTag ${l.mode} ${full?'nameTag':''}" title="${E(vehicleName[l.mode]+' · '+label)}">${transportIcon(l.mode,full?17:15)}${badge(l,'smallBadge')}<span>${E(name)}</span></span>`;
}
function rideStrip(p){
  const stages=p.legs.filter(x=>x.d);
  if(!stages.length)return '';
  return `<div class="rideStrip">${stages.map((x,j)=>`<span class="rideGroup">${j?ico('ChevronRight',13):''}${rideLabel(x.d.l,stages.length===1)}</span>`).join('')}</div>`;
}
function changeText(p){
  return p.changes===0?p.legs.some(x=>x.d)?'Direct':'Walking only':p.changes+' transfer'+(p.changes>1?'s':'');
}
function walkInfo(p){
  if(!p.walk)return '';
  const secs=p.legs.reduce((v,x)=>v+(x.d?0:x.dur),0);
  return `<span class="walkAmt">${ico('Footprints',14)} <span>${T.duration(secs)} · ${T.kms(p.walk)}</span></span>`;
}
function clockRange(p){
  return `<div class="journeyTime"><strong>${T.clock(p.departure)}<span> – </span>${T.clock(p.arrival)}${T.dayName(p.arrival,p.departure)}</strong><b>${T.duration(60*(Math.floor(p.arrival/60)-Math.floor(p.departure/60)))}</b></div>`;
}
function tripCard(p,i){
  const first=p.legs.find(x=>x.d);
  const dep=first?T.clock(first.start):'',gap=first&&T.interval(first.d.l,first.origin);
  return `<button class="journey${i===0?' best':''}" ${act('trip',i)}>
    ${clockRange(p)}${rideStrip(p)}
    ${first?`<div class="pickup"><time>${dep}</time><span>from</span><b class="truncate">${E(first.a.n)}</b></div>`:''}
    <div class="rideMeta"><span>${changeText(p)}</span>${walkInfo(p)}${gap?`<span>Every ${gap} min</span>`:''}</div>
    ${p.departure<0?'<div class="prevDay">Leave the previous day</div>':''}
    <div class="rideMore">${i===0&&plans.length>1?`<span>${ico('Check',14)} Suggested</span>`:'<span></span>'}<b><span>Details</span>${ico('ChevronRight',15)}</b></div>
  </button>`;
}
function detailPage(p){
  const description=`<header class="detailNav navHead">${iconBtn('ArrowLeft','Trip options','options')}
    <button class="detailEnds grow" ${act('editTrip')} title="Edit"><span class="truncate"><i>A</i>${E(from.n)}</span><span class="truncate"><i>B</i>${E(to.n)}</span></button>${iconBtn('X','Close','home')}</header>`;
  return `${description}<div id="routeResults" class="scroller journeyView"><div class="journeyIntro">
    ${clockRange(p)}${rideStrip(p)}
    <div class="rideMeta"><span>${changeText(p)}</span>${walkInfo(p)}${p.departure<0?'<span>Leave the previous day</span>':''}</div>
    <div class="detailActions"><button class="primary" ${act('replay')}>${ico('Play',16)}Simulate this trip</button><button class="secondary" ${act('options')}>${ico('List',17)}Trip options</button></div></div>
    ${tripDetail(p)}</div>`;
}
function tripResults(){
  if(pinMode)return `<div class="empty">${ico('MapPin',27)}<h3>Choose ${pinMode==='from'?'your starting point':'a destination'}</h3><p>Tap a station or a point on land.</p><button class="secondary" ${act('cancelPick')}>Cancel</button></div>`;
  if(!from||!to)return `<div class="quickTrips choiceMap"><button class="row" ${act('pickMap',from?'to':'from')}>${dot(null,'MapPin')}Choose on map</button></div>${recentTrips()}<div class="sep">${heading('Try a journey','Simulation')}</div><div class="quickTrips">${quickRows()}</div>`;
  if(!plans.length){
    const same=T.dist(from,to)<8;
    return `<div class="empty">${ico('MapPin',29)}<h3>${same?'You’re already there':'No route found'}</h3><p>${same?'These two points are at the same stop.':travelMode==='rail'?'These points need a bus, a boat or a longer walk.':'Try points closer to a served stop. The model limits access walks to about 4.6 km.'}</p>${travelMode==='rail'&&!same?`<button class="secondary" ${act('railOnly')}>Use all modes</button>`:''}</div>`;
  }
  let header=`<div class="sectionHead optionHead"><h3>${plans.length>1?'Trip options':'Your route'}<span class="numChoices">${plans.length}</span></h3><button class="textBtn" ${act('refreshTrip')}>${ico('RefreshCcw',15)} ${leave===null?'Update':'Recalculate'}</button></div>`;
  if(arrive){
    const margin=Math.floor((leave-plans[0].arrival)/60);
    const info=plans[0].arrival<0?'Arrives the previous day':margin>0?T.duration(margin*60)+' before your deadline':'Arrives on time';
    header+=`<div class="arriveNote">${ico('Clock3',15)} <span>${info}</span></div>`;
  }
  return header+plans.map(tripCard).join('')+`<div class="listFooter">These are fictional services. The estimate includes waiting and transfers. Blue dots follow mapped paths with short links to entrances. Brown dots are estimates where no connected path was found. Verify entrances and crossings locally.</div>`;
}
function upcoming(leg,n){
  const f=T.approach(leg.d,leg.i,seconds),d=leg.d;
  const period=f.atStop?'At stop':f.v?f.minutes+' min':T.clock(f.departure)+T.dayName(f.departure,seconds);
  const progress=f.atStop?'Boarding':f.v?f.stops+' stop'+(f.stops===1?'':'s')+' · '+T.kms(f.meters):'Not yet departed';
  return `<button class="nextArrival" ${act('approach',n)} title="Show the next vehicle on the map"><span><i></i><span>Next here</span> <b>${period}</b></span><small>${progress}</small>${ico('LocateFixed',16)}</button>`;
}
function refreshProximity(){
  if(page!=='directions'||planIx<0||!plans[planIx])return;
  for(const el of QA('[data-next-leg]',panel)){
    const n=+el.dataset.nextLeg,leg=plans[planIx].legs[n];
    if(!leg?.d)continue;
    const html=upcoming(leg,n);
    if(el.lastMarkup!==html&&!el.contains(document.activeElement)){el.innerHTML=html;el.lastMarkup=html}
  }
  const sim=$('proximityClock');if(sim)sim.textContent=T.clock(seconds)+' WITA';
}
function locateNext(n){
  const leg=plans[planIx]?.legs[n];if(!leg?.d)return;
  const run=T.approach(leg.d,leg.i,seconds);
  if(!M.opts.vehicles)M.set({vehicles:true});
  if(small())sheet('half');
  if(run.v)M.fit([leg.a,run.v],430,334);
  else{M.go(leg.a,155);note('This vehicle has not left its first stop yet.')}
}
function tripDetail(t){
  let cursor=t.departure,service=false;
  const displaySpan=(a,b)=>T.duration((Math.floor(b/60)-Math.floor(a/60))*60);
  function stopLine(p,time,l=null){
    return `<div class="stop"><time>${T.clock(time)}</time><button ${act('zoomPoint',p.id)}>${E(p.n)}</button>${l&&l.mode!=='bus'?`<span class="stopID" style="--tone:${l.color}">${T.code(l,p)}</span>`:''}</div>`;
  }
  let detail=t.legs.map((x,legIndex)=>{
    const wait=x.start-cursor;
    const msg=wait>25?`<div class="stepWait">${ico('Clock3',14)} ${service?'Transfer and wait':'Wait'} · ${displaySpan(cursor,x.start)}</div>`:'';
    cursor=x.end;
    if(!x.d)return `<div class="leg walkLeg">${stopLine(x.a,x.start)}<button class="textBtn" ${act('walkZoom',t.legs.indexOf(x))}>${ico('Footprints',16)} Walk about ${walkLength(x.meters)} · ${T.duration(x.dur)} ${ico('Scan',15)}</button>
        ${x.personal?'<p class="walkVia">Your walking time. The map still shows the mapped route.</p>':''}
        ${x.via?.length?`<p class="walkVia">Via ${x.via.slice(0,3).map(E).join(' → ')}${x.via.length>3?' …':''}</p>`:''}
        ${!x.path?'<p class="walkVia">Estimated connection. No continuous footpath found.</p>':x.approx?'<p class="walkVia">Includes an approximate link to the nearest mapped street.</p>':''}
        ${stopLine(x.b,x.end)}
        ${x.a===from&&!from.boards||x.b===to&&!to.boards?`<button class="textBtn changeStop" ${act('stops',x.a===from?'board':'exit')}>${ico('ArrowUpDown',14)} ${x.a===from?'Change boarding stop':'Change arrival stop'}</button>`:''}</div>`;
    service=true;
    const d=x.d,intermediate=d.seq.slice(x.i+1,x.j);
    const stops=`${displaySpan(x.start,x.end)} · ${x.j-x.i} stop${x.j-x.i===1?'':'s'}`;
    return `${msg}<div class="leg" style="--tone:${d.l.color}">${stopLine(x.a,x.start,d.l)}
      <button class="legService" ${act('line',d.l.id)}>${rideLabel(d.l,true)}</button>
      <p class="legMode"><span>${vehicleName[d.l.mode]}</span>${d.l.corridor?' · '+E(d.l.corridor):''}</p>
      <button class="legDirection" ${act('departure',[d.l.id,d.rev,x.origin,x.i].join('|'))}><span>${d.l.loop?'':'Towards '}${E(T.direction(d,x.i))}</span> ${ico('ChevronRight',14)}</button>
      <div data-next-leg="${legIndex}">${upcoming(x,legIndex)}</div>
      ${intermediate.length?`<details><summary>${stops}</summary>${intermediate.map((s,j)=>`<div class="mid">${T.clock(x.origin+d.arr[x.i+1+j])} · ${d.l.mode!=='bus'?T.code(d.l,s)+' · ':''}${E(s.n)}</div>`).join('')}</details>`:`<div class="mid">${stops}</div>`}
      ${stopLine(x.b,x.end,d.l)}</div>`;
  }).join('');
  return `<div class="tripDetails"><p class="simMoment">${ico('Radio',15)} <span>Simulation time</span> <b id="proximityClock">${T.clock(seconds)} WITA</b></p>${detail}<button class="secondary" ${act('fit')}>${ico('Scan',17)}View full route</button></div>`;
}
function openDirections(a=null,b=null){
  move('directions',null,'full',page!=='directions');from=a;to=b;leave=null;arrive=false;travelMode='any';nearestStops=false;stopPrefs={};plans=[];planIx=-1;optionsView=null;
  plan();
}
function plan(fit=true){
  stopTour(true);pinMode='';activeField='';planIx=-1;optionsView=null;
  plannedAt=leave??Math.floor(baliNow());
  plans=from&&to?(arrive?T.arriveBy:T.plan)(from,to,plannedAt,travelMode,nearestStops,stopPrefs):[];
  if(ready)rememberTrip();
  if(small()&&from&&to)sheet('half');
  M.set({from,to,trip:null,filter:'all',focus:null,place:null,station:null});
  render();
  if(fit&&(from||to))fitCurrent();
}
function choose(p,field){
  if(!field||p?.mode)return;
  if(!p?.boards&&p)cachePlaces[p.id]=p;
  if(p)addRecent(p);
  if(field==='from'){from=p;stopPrefs={...stopPrefs,board:'',boardMinutes:null}}
  else{to=p;stopPrefs={...stopPrefs,exit:'',exitMinutes:null}}
  activeField='';pinMode='';
  if(!from||!to)sheet('full');
  plan();
}
function focusField(el){
  activeField=el.dataset.field;
  el.select();if(small())sheet('full');
  $('routeResults').hidden=true;$('suggestions').hidden=false;suggest('');
}
function blurField(){
  if(activeField&&page==='directions'){
    for(const s of QA('.point input',panel))s.value=(s.dataset.field==='from'?from:to)?.n||'';
    activeField='';$('suggestions').hidden=true;$('routeResults').hidden=false;
  }
}
function fitCurrent(){
  if(small()&&document.body.dataset.sheet==='full'&&!['lines','directions'].includes(page))sheet('half');
  if(page==='line')M.fit(item.paths.flatMap(p=>{let a=[];for(let i=0;i<p.length;i+=2)a.push([p[i],p[i+1]]);return a}));
  else if(page==='directions'&&plans[planIx]){
    const a=[];for(const leg of plans[planIx].legs){
      a.push(leg.a,leg.b);
      if(leg.path)for(let i=0;i<leg.path.flat.length;i+=2)a.push([leg.path.flat[i],leg.path.flat[i+1]]);
      if(leg.d)for(const seg of leg.d.pieces.slice(leg.i,leg.j))for(let i=0;i<seg.flat.length;i+=2)a.push([seg.flat[i],seg.flat[i+1]]);
    }
    M.fit(a,490,310);
  }
  else if(page==='directions'&&from&&to)M.fit([from,to]);
  else if(page==='directions'&&(from||to))M.go(from||to,110);
  else if(page==='station'||page==='place')M.go(item,156);
  else if(page==='vehicle')findVehicle();
  else if(page==='area')zoomArea(item);
  else if(mode==='rail'||mode==='ferry'||M.stage().view.z<11){region='bali';M.region(region)}
  else{region='south';M.region(region)}
}
function setItinerary(i){
  if(!plans[i])return;
  optionsView={scroll:$('routeResults')?.scrollTop||0,level:document.body.dataset.sheet,view:M.stage().view,index:i};
  planIx=i;M.set({trip:plans[i]});
  if(small())sheet('half');
  render();fitCurrent();
  Q('.detailNav [data-action=options]',panel)?.focus({preventScroll:true});
}
function showOptions(edit=false){
  stopTour(true);closePop();M.setFollow(null);
  planIx=-1;
  M.set({trip:null,from,to,filter:'all'});
  if(small())sheet(edit?'full':optionsView?.level==='full'?'full':'half');
  render();
  const results=$('routeResults');
  if(results)results.scrollTop=edit?0:optionsView?.scroll||0;
  if(!edit&&optionsView){
    M.go(optionsView.view,optionsView.view.z,255);
    Q('[data-action=trip][data-id="'+optionsView.index+'"]',panel)?.focus({preventScroll:true});
  }else fitCurrent();
}
function findVehicle(){
  const v=T.vehicle(item.d,item.origin,seconds);
  if(v){M.go(v,Math.max(96,M.stage().view.z));M.setFollow(item)}
  else if(item.origin>seconds){
    synchronized=false;seconds=item.origin;updateTime(true);M.go(item.d.seq[0],105);M.setFollow(item);note('Simulation set to this departure');
  }else note('This simulated trip has finished');
}
function stopTour(restore){
  if(!tour)return;
  synchronized=tour.synchronized;
  if(restore){seconds=synchronized?baliNow():tour.savedTime;rate=tour.rate;running=tour.running}
  else{rate=tour.rate;running=tour.running}
  tour=null;lastTourFrame=-1;$('replay').hidden=true;M.set({replay:false});updateTime(true);
}
function replay(){
  if(tour)stopTour(true);
  const trip=plans[planIx];if(!trip)return;
  tour={trip,savedTime:seconds,rate,running,synchronized};synchronized=false;
  $('replay').innerHTML=`<div><b></b><small></small></div>${iconBtn('X','Exit trip simulation','endReplay')}`;
  seconds=trip.departure;rate=Math.min(240,Math.max(15,Math.round((trip.arrival-trip.departure)/36)));running=true;
  M.set({replay:true});if(small())sheet('low');fitCurrent();updateTime(true);
}
function tourUI(){
  if(!tour)return;
  lastTourFrame=Math.floor(seconds);
  const t=tour.trip,leg=t.legs.find(x=>x.end>seconds);
  const title=Q('b',$('replay')),caption=Q('small',$('replay'));
  if(!leg){
    seconds=t.arrival;running=false;
    title.textContent='Arrived at '+to.n;
    caption.textContent=T.clock(seconds)+' WITA · Simulation complete';
  }else{
    const label=leg.start>seconds?'Wait at '+leg.a.n:leg.d?leg.d.l.code+' to '+leg.b.n:'Walk to '+leg.b.n;
    if(title.textContent!==label)title.textContent=label;
    const text=T.duration(t.arrival-seconds)+' left · Simulated trip';
    if(caption.textContent!==text)caption.textContent=text;
  }
  $('replay').hidden=false;
}
function areaPanel(index){
  const [district,reg,count,density,x,y,series,url,source]=districtInfo[index];
  const [total,rail,all]=T.access.districts[district]||[0,0,0];
  const near=T.stations.filter(s=>M.areaAt(s)===index);
  const railStops=near.filter(s=>s.rail);
  return `${head('Population & access')}<div class="scroller detailBody"><div class="cover"><h2>${E(district)}</h2><div class="mini">Kecamatan · ${E(reg)}</div>
  <p><strong>${num(count)} residents</strong> · ${num(density)}/km²</p>
  <p class="small">2024 ${E(series)}. Density uses the June 2026 district boundary area.</p>
  <p><a href="${E(url)}" target="_blank" rel="noopener">${E(source)} ${ico('ExternalLink',14)}</a></p>
  <div class="infoGrid"><div><b>${near.length}</b><small>All stops</small></div><div><b>${railStops.length}</b><small>Rail stops</small></div><div><b>${total?num(100*all/total)+'%':'—'}</b><small>In range</small></div></div>
  <p>In the independent 2025 WorldPop model, ${total?num(100*rail/total):0}% of residents here are within 800 m of rail. Including boats and a 400 m bus radius brings that to ${total?num(100*all/total):0}%.</p>
  <button class="textBtn" ${act('research','homes')}>See the method</button></div>
  <div class="sep">${heading('Proposed stops')}</div>${near.sort((a,b)=>b.p-a.p||b.lines.length-a.lines.length).map(p=>placeRow(p)).join('')||'<div class="infoNote">No proposed stop is inside this boundary.</div>'}</div>`;
}
function zoomArea(index){
  const [, , , ,x,y]=districtInfo[index];
  const pts=T.stations.filter(p=>M.areaAt(p)===index);
  M.fit(pts.concat({x,y}),450,112);
}
function selectArea(index){move('area',index);M.set({area:index,overlay:'population'});zoomArea(index);updateLegend()}
function render(){
  const markup=page==='lines'?list():page==='search'?searchPage():page==='line'?lineDetail(item):page==='station'?stationDetail(item):page==='place'?placeDetail(item):page==='saved'?savedPanel():page==='directions'?directions():page==='vehicle'?vehicleDetail(item):areaPanel(item);
  panel.innerHTML=markup;
  if(page==='vehicle')updateRun(item);
  document.body.dataset.page=page;
  document.body.classList.toggle('planning',page==='directions');
  $('mobileSearch').querySelector('.fakeSearch').textContent=page==='line'?item.name:['station','place'].includes(page)?item.n:'Search Bali Transit';
  updateLegend();
}
function updateLegend(){
  const layer=M.opts.overlay,lg=$('legend');
  $('layersBtn').classList.toggle('on',layer!=='none'||openPop==='layers');
  if(layer==='none'||page==='directions'||page==='vehicle'){lg.hidden=true;return}
  const n={population:'Resident density',schools:'Schools & campuses',work:'Workplaces'}[layer];
  const body=layer==='population'?`<div class="legendColors">${M.areaColors.map(c=>`<span style="background:${c}"></span>`).join('')}</div><div class="legendKeys"><span>0</span><span>1k</span><span>5k</span><span>10k+</span></div><small>People/km² · WorldPop 2025</small><small>Tap a district for local figures.</small>`:layer==='schools'?`<small>School sites and university campuses. Zoom in for names.</small>`:`<small>Selected workplaces, not job counts.</small><div class="legendActions"><b style="background:#d17c19"></b>Services<b style="background:#a44e96"></b>Hotels</div>`;
  lg.innerHTML=`<div class="between"><strong>${n}</strong>${iconBtn('X','Remove map layer','layer','none')}</div>${body}<button class="textBtn" ${act('research',layer==='population'?'homes':layer)}>Research &amp; method ${ico('ChevronRight',14)}</button>`;
  lg.hidden=false;
}
function setLayer(id,loc){
  closeModal();closePop();
  if(page!=='lines')home();
  if(mode!=='all'){mode='all';render()}
  M.set({overlay:id,area:null,filter:'all',focus:null});
  sheet('peek');
  if(loc){region=loc;M.region(loc)}
  else if((id==='work'||id==='schools')&&M.stage().view.z<31)M.region('den');
  updateLegend();
}
const layerRows=[['none','Transit map','Map'],['population','Population','Users'],['work','Workplaces','BriefcaseBusiness'],['schools','Schools & campuses','GraduationCap']];
function choice(action,id,label,icon,active=false,detail='',toggle=false){
 return `<button class="choice ${active&&!toggle?'pressed':''}" ${act(action,id)} aria-pressed="${active}">${ico(icon,18)}<div class="grow">${E(label)}${detail?`<small>${E(detail)}</small>`:''}</div>${toggle?'<span class="switcher"></span>':active?ico('Check',17):''}</button>`;
}
function stopMenu(highlight=''){
  const button=Q('[data-action=stops]',panel);
  if(openPop==='stops'){closePop();return}
  blurField();closePop();openPop='stops';
  const lists={};
  let fields='';
  for(const key of ['board','exit']){
    const start=key==='board',place=start?from:to;
    if(!place||place.boards)continue;
    const list=T.accessOptions(place,travelMode).slice(0,15);
    if(!list.length)continue;
    lists[key]=list;
    const chosen=nearestStops?list[0].b.id:stopPrefs[key]||'';
    fields+=`<div class="stopPick"><label for="select-${key}">${start?'Board at':'Get off at'}</label><select id="select-${key}"><option value="">Automatic</option>${list.map(w=>`<option value="${E(w.b.id)}" ${w.b.id===chosen?'selected':''}>${E(w.b.n)} · ${walkLength(w.meters)}</option>`).join('')}</select><div id="detail-${key}" ${chosen?'':'hidden'}><small></small><label for="time-${key}">My walk (min)<input id="time-${key}" type="number" inputmode="numeric" min="1" max="120" step="1" value="${stopPrefs[key+'Minutes']||''}"></label></div></div>`;
  }
  popover.innerHTML=`<div class="between"><h3>Choose stops</h3>${iconBtn('X','Close menu','closeMenu')}</div>
    ${choice('autoStops','','Best route','Route',!nearestStops&&!lockedStops())}
    ${choice('nearest','','Closest stops','Footprints',nearestStops,'Shortest mapped walks at both ends')}
    ${fields}
    <p>Walking distances follow mapped streets. If you know a shortcut, enter your own time.</p>
    <button class="primary" style="width:100%" ${act('applyStops')}>Apply</button>`;
  for(const [key,list] of Object.entries(lists)){
    const sel=$('select-'+key),mins=$('time-'+key),detail=$('detail-'+key);
    function show(){
      const w=list.find(w=>w.b.id===sel.value);
      detail.hidden=!w;
      if(w){
        Q('small',detail).textContent=w.b.lines.map(l=>l.code).join(' · ')+'  ·  '+T.duration(w.dur)+' walking';
        mins.placeholder=Math.round(w.dur/60);
      }
    }
    show();sel.onchange=()=>{mins.value='';show()};
  }
  positionMenu(button,false);
  if(highlight)$('select-'+highlight)?.focus({preventScroll:true});
}
function openMenu(kind,force=false){
  const was=openPop;
  blurField();closePop();
  if(kind===was&&!force)return;
  let title='',content='',align=null,right=false;
  if(kind==='language'){
    align=small()?Q('#mobileSearch .langSwitch'):$('langBtn');right=small();
    title='Language · Bahasa';content=choice('setLanguage','en','English','Globe',Locale.current==='en')+choice('setLanguage','id','Bahasa Indonesia','Globe',Locale.current==='id');
  }else if(kind==='clock'||kind==='leave'){
    const isTrip=kind==='leave';
    if(!isTrip&&tour)stopTour(true);
    align=isTrip?Q('[data-action=leave]'):$('sim');right=!isTrip;
    title=isTrip?'Trip time':'Simulation time';
    const time=isTrip?leave??baliNow():seconds;
    content=`${isTrip?`<div class="deadlineToggle" id="deadlineToggle"><button data-action="timeType" data-id="depart" aria-pressed="${!arrive}">Depart at</button><button data-action="timeType" data-id="arrive" aria-pressed="${arrive}">Arrive by</button></div>`:''}<div class="between"><input type="time" aria-label="Bali time" class="timeInput" id="clockTime" value="${T.clock(time)}"><span class="small">WITA · UTC+8</span></div>
      <input aria-label="Time of day" type="range" min="0" max="1439" step="1" id="clockSlider" value="${Math.floor(T.mod(time,T.day)/60)}">
      <div class="between"><small>00:00</small><small>12:00</small><small>23:59</small></div>
      ${isTrip?'':`<div class="picker"><small>Simulation speed</small><div class="modePills">${[1,5,15,30,60].map(v=>pill(v+'×','speed',v,rate===v)).join('')}</div></div>`}
      ${isTrip?(!synchronized?`<button class="textBtn" ${act('useMapTime')}>Use map time · ${T.clock(seconds)}</button>`:''):`<button class="textBtn" ${act('rush')}>${ico('Sun',16)}Morning rush · 07:30 at 5×</button>`}
      <div class="flex" style="margin-top:12px"><button class="secondary grow" ${act(isTrip?'leaveNow':'now')}>${isTrip?'Leave now':'Bali now'}</button><button class="primary grow" ${act(isTrip?'applyLeave':'applyTime')}>Apply</button></div>
      <p>${isTrip?'“Leave now” uses the current time in Bali, even if the map clock has changed.':'Vehicles and arrivals are simulated. Small arrows show direction. Tap a numbered marker to see the vehicles there.'}</p>`;
  }else if(kind==='regions'){
    align=$('regionBtn');title='Explore Bali';
    content=Object.entries(M.atlas).map(([id,a])=>choice('region',id,a.n,id==='bali'?'Globe':'MapPin',id===M.stage().region)).join('');
  }else if(kind==='layers'){
    align=$('layersBtn');title='Map layers';
    content=layerRows.map(([id,title,n])=>choice('layer',id,title,n,M.opts.overlay===id)).join('')+
      `<div class="picker">${choice('toggle','vehicles','Moving vehicles','TramFront',M.opts.vehicles,'',true)}${choice('toggle','buses','Local bus routes','BusFront',M.opts.buses,'Visible at closer zooms',true)}</div>
      <div class="picker">${choice('diagram','','Network diagrams','Waypoints')}${choice('research','network','Network research','BookOpen')}${choice('credits','','Sources & map data','Info')}</div>`;
  }
  if(!align)return;
  openPop=kind;popover.innerHTML=`<div class="between"><h3>${title}</h3>${iconBtn('X','Close menu','closeMenu')}</div>${content}`;
  if(kind==='regions')$('regionBtn').classList.add('on');
  if(kind==='layers'){
    $('layersBtn').classList.add('on');
    const key=document.createElement('small');
    key.className='vehicleKey';
    for(const [mode,label] of [['rail','Train'],['bus','Bus'],['ferry','Boat']]){
      const entry=document.createElement('span'),symbol=M.vehicleSymbol(mode);
      symbol.setAttribute('aria-hidden','true');
      entry.append(symbol,label);
      key.append(entry);
    }
    popover.querySelector('[data-id="vehicles"] .grow').append(key);
  }
  positionMenu(align,right);
}
function positionMenu(align,right){
  popover.hidden=false;
  if(Locale.current==='id')Locale.localize(popover);
  const b=align.getBoundingClientRect();
  const left=Math.min(innerWidth-popover.offsetWidth-11,Math.max(11,(right?b.right-popover.offsetWidth:b.left)));
  const top=Math.max(10,Math.min(innerHeight-popover.offsetHeight-12,b.bottom+10));
  popover.style.left=left+'px';popover.style.top=top+'px';
}
function clockVal(){
  const [h,m]=$('clockTime').value.split(':').map(Number);
  if(!Number.isFinite(h+m))return seconds;
  return h*3600+m*60;
}
function setTime(s,real=false){
  stopTour(true);synchronized=real;
  if(real){rate=1;running=!reduced}
  seconds=s;lastTick=performance.now();updateTime(true);closePop();
  // A time jump changes which platforms are occupied. Refit their labels.
  M.invalidate();
}
function refreshPlanTime(){
  const now=Math.floor(baliNow()),minute=Math.floor(now/60);
  if(minute===lastRealMinute)return;
  lastRealMinute=minute;
  if(page!=='directions'||planIx>=0||leave!==null||tour||activeField||pinMode||openPop)return;
  if($('departLabel'))$('departLabel').textContent=departLabel();
  if(!from||!to||Math.floor(plannedAt/60)===minute)return;
  const el=$('routeResults');if(!el)return;
  const y=el.scrollTop;
  plans=T.plan(from,to,now,travelMode,nearestStops,stopPrefs);plannedAt=now;
  el.innerHTML=tripResults();el.scrollTop=y;
}
function refreshDepartures(){
  if(page==='station'&&$('departures'))$('departures').innerHTML=departRows(item);
  if(page==='vehicle')updateRun(item);
  for(const x of QA('[data-freq]'))x.innerHTML=freq(T.L[x.dataset.freq]);
  const v=Q('[data-linefreq]');if(v&&page==='line'){const n=T.interval(item,seconds);v.textContent=n?'Every '+n+' min':'No departures now'}
}
function updateTime(force=false){
  const min=Math.floor(seconds/60);
  refreshPlanTime();
  if(force||min!==lastMinute){
    refreshProximity();
    lastMinute=min;$('time').textContent=T.clock(seconds);
  }
  if(tour&&(force||Math.floor(seconds)!==lastTourFrame))tourUI();
  if(force||lastSecond===null||Math.abs(seconds-lastSecond)>=12){
    lastSecond=Math.floor(seconds);
    if(!force&&document.activeElement?.closest?.('#departures')){}else refreshDepartures();
    if(!force)refreshProximity();
  }
  if(force||$('play').dataset.playing!==String(running)){
    $('play').dataset.playing=String(running);$('play').innerHTML=ico(running?'Pause':'Play',16);
    $('play').title=running?'Pause simulation':'Play simulation';at($('play'),'aria-label',$('play').title);
    document.body.classList.toggle('paused',!running);$('rate').textContent=rate+'×';
  }
  M.drawVehicles(seconds,force);
}
function tick(now){
  if(running&&!document.hidden)seconds=synchronized?baliNow():seconds+Math.max(0,now-lastTick)*rate/1000;
  lastTick=now;if(!$('diagram').open)updateTime();requestAnimationFrame(tick);
}
function onMove(moved=true){
  if(moved&&openPop==='fleet')closePop();
  const st=M.stage();
  if(st.region)region=st.region;
  else{
    const v=st.view;
    let nearest=Object.entries(M.atlas).filter(([k])=>!['bali','south'].includes(k)).sort((a,b)=>T.dist(a[1],v)-T.dist(b[1],v))[0];
    region=v.z<10?'bali':T.dist(M.atlas.south,v)<13500&&v.z<53?'south':T.dist(nearest[1],v)<22000?nearest[0]:'bali';
  }
  $('regionName').textContent=M.atlas[region].n;
}
function openRegion(name){
  closePop();if(page!=='lines')home();
  if(name==='bali'||name==='south'){mode='all';M.set({filter:'all'});render()}
  sheet('peek');region=name;M.region(name);
}
function pinAt(point){
  if(!M.isLand(point)){note('Choose a point on land in Bali.');return null}
  const idx=M.areaAt(point);
  const name=idx>=0?districtInfo[idx][0]:'Bali';
  const p={n:'Pin in '+name,x:Math.round(point.x),y:Math.round(point.y),k:'pin',id:'pin_'+Math.round(point.x)+'_'+Math.round(point.y)};
  cachePlaces[p.id]=p;return p;
}
function mapClick({p,v,l,area,point,direct,group,station,x,y}){
  if(openPop){closePop();return}
  if(activeField)blurField();
  if(pinMode){
    if(!p){const pos=point||v;if(pos)p=pinAt(pos)}
    if(p){const f=pinMode;choose(p,f)}
    return;
  }
  if(p){addRecent(p);selectPoint(p);return}
  if(group){chooseVehicle(group,station,x,y);return}
  if(v){selectVehicle(v);return}
  if(l){selectLine(l);return}
  if(Number.isFinite(area)){selectArea(area);return}
  if(point){
    if(!direct&&['line','station','place','area','vehicle','search'].includes(page)){back();return}
    if(!direct&&page==='directions'&&plans.length){sheet('low');return}
    const pin=pinAt(point);
    if(pin)selectPoint(pin,false);
  }
}
function locationRequest(field){
  if(!navigator.geolocation){note('Location is unavailable in this browser. Choose a point on the map.');return}
  note('Finding your location…');
  navigator.geolocation.getCurrentPosition(({coords})=>{
    const {x,y}=M.ll(coords.longitude,coords.latitude);
    if(x<-65000||x>81000||y<4800||y>96000){note('Your location is outside Bali. You can still pick a point on the map.');return}
    const p={id:'here',n:'My location',k:'here',x,y};cachePlaces.here=p;M.set({user:p});
    if(field)choose(p,field);else selectPoint(p);
  },()=>note('Location unavailable. Try choosing a point on the map instead.'),{timeout:8500,maximumAge:60000});
}
function closeModal(){
  if($('overlay').hidden)return;
  $('overlay').hidden=true;modal.innerHTML='';$('panel').inert=false;
  if(focusBack?.isConnected)focusBack.focus({preventScroll:true});focusBack=null;
}
function research(tab='network',part='work'){
  closePop();
  if($('overlay').hidden)focusBack=document.activeElement;
  $('overlay').hidden=false;$('panel').inert=true;
  modal.innerHTML=Research.content(tab||'network',part,{act,badge,ico,iconBtn,num});
  Q('.modalTabs .active',modal)?.scrollIntoView({inline:'nearest',block:'nearest'});
  if(part==='study'||part==='work'&&tab==='work')Q('#flowCards',modal)?.scrollIntoView({block:'nearest'});
  Q('[data-action=closeModal]',modal)?.focus({preventScroll:true});
}
function handle(button){
  const {action:a,id=''}=button.dataset,p=get(id);
  if(!a)return;
  if(!button.closest('#popover')&&!['regions','layers','clock','leave','stops','language'].includes(a))closePop();
  if(!button.closest('#modal')&&a!=='research'&&a!=='credits')closeModal();
  switch(a){
    case 'language':openMenu('language');break;
    case 'setLanguage':closePop();Locale.choose(id);M.layout();M.invalidate();break;
    case 'diagram':showDiagram(id);break;
    case 'busDiagram':showDiagram(id,'bus');break;
    case 'grip':toggleSheet();break;
    case 'home':home();break;
    case 'reset':home(true);break;
    case 'lines':if(page==='lines'){if(small())toggleSheet();else Q('.scroller',panel).scrollTop=0}else home(false,true);break;
    case 'collapse':document.body.classList.toggle('collapsed');M.layout();break;
    case 'back':back();break;
    case 'mobileSearch':beginSearch();break;
    case 'mode':setMode(id);break;
    case 'saved':move('saved',null,'full',page!=='saved');break;
    case 'save':toggleSave(p);break;
    case 'line':closeModal();selectLine(p);break;
    case 'point':case 'station':closeModal();selectPoint(p);addRecent(p);break;
    case 'boardLine':changeBoard(id);break;
    case 'departure':{
      const [key,r,o,i]=id.split('|'),d=T.L[key].dirs[+r];selectVehicle({d,origin:+o,boardIndex:+i});break;
    }
    case 'tabTime':switchRun(id);break;
    case 'follow':findVehicle();break;
    case 'reverseLine':{const list=Q('.scroller',panel);let top=list.scrollTop;rev=+id;render();Q('.scroller',panel).scrollTop=top;break}
    case 'lineTrip':openDirections(item.dirs[rev].seq[0],item.loop?item.nodes[Math.floor(item.nodes.length/2)]:item.dirs[rev].seq.at(-1));break;
    case 'choose':pickSearch(p);break;
    case 'exampleCoords':{const field=activeField?Q('[data-field='+activeField+']'):$('searchInput');field.focus();field.value='-8.6784, 115.2197';suggest(field.value);break}
    case 'clearSearch':$('searchInput').value='';$('searchInput').focus();suggest('');break;
    case 'directions':if(page==='directions')sheet('full');else openDirections(null,['place','station'].includes(page)?item:null);break;
    case 'expandPlan':sheet('full');break;
    case 'to':openDirections(null,p);break;
    case 'from':openDirections(p,null);break;
    case 'clearPoint':choose(null,id);Q('[data-field='+id+']').focus({preventScroll:true});break;
    case 'quick':{closeModal();const [aa,bb]=id.split(',');openDirections(T.S[aa],T.S[bb]);break}
    case 'pickMap':pinMode=id;activeField='';render();sheet('half');note('Tap a stop or choose a point on land');break;
    case 'cancelPick':pinMode='';render();sheet('full');break;
    case 'swap':[from,to]=[to,from];stopPrefs={board:stopPrefs.exit,exit:stopPrefs.board,boardMinutes:stopPrefs.exitMinutes,exitMinutes:stopPrefs.boardMinutes};plan();break;
    case 'stops':stopMenu(id);break;
    case 'nearest':nearestStops=true;stopPrefs={};closePop();plan();break;
    case 'autoStops':nearestStops=false;stopPrefs={};closePop();plan();break;
    case 'applyStops':{
      const pref={};
      for(const key of ['board','exit']){
        const sel=$('select-'+key),mins=$('time-'+key);
        if(!sel?.value)continue;
        if(mins&&!mins.reportValidity())return;
        pref[key]=sel.value;pref[key+'Minutes']=mins?.value?Number(mins.value):null;
      }
      nearestStops=false;stopPrefs=pref;closePop();plan();break;
    }
    case 'walkZoom':{
      const leg=plans[planIx]?.legs[+id];if(!leg)break;
      const pts=[leg.a,leg.b];
      if(leg.path)for(let i=0;i<leg.path.flat.length;i+=2)pts.push([leg.path.flat[i],leg.path.flat[i+1]]);
      if(small())sheet('half');M.fit(pts,450,810);break;
    }
    case 'railOnly':stopPrefs={};travelMode=travelMode==='any'?'rail':'any';plan();break;
    case 'timeType':for(const opt of QA('#deadlineToggle button'))opt.setAttribute('aria-pressed',String(opt===button));break;
    case 'leaveNow':leave=null;arrive=false;closePop();plan();break;
    case 'useMapTime':arrive=Q('[data-id=arrive]',popover)?.getAttribute('aria-pressed')==='true';leave=Math.floor(seconds/60)*60;closePop();plan();break;
    case 'applyLeave':arrive=Q('[data-id=arrive]',popover)?.getAttribute('aria-pressed')==='true';leave=clockVal();closePop();plan();break;
    case 'refreshTrip':plan();break;
    case 'trip':setItinerary(+id);break;
    case 'options':showOptions();break;
    case 'editTrip':showOptions(true);break;
    case 'recentTrip':openRecent(+id);break;
    case 'removeTrip':changeHistory(+id);break;
    case 'clearTrips':changeHistory(null);break;
    case 'approach':locateNext(+id);break;
    case 'zoomPoint':if(small())sheet('half');if(p)M.go(p,147);break;
    case 'replay':replay();break;
    case 'endReplay':stopTour(true);sheet('half');fitCurrent();break;
    case 'regions':case 'layers':case 'clock':case 'leave':openMenu(a);break;
    case 'region':openRegion(id);break;
    case 'overview':openRegion($('mini').dataset.next||'bali');break;
    case 'layer':{const [layer,loc]=id.split(',');setLayer(layer,loc);break}
    case 'toggle':M.set({[id]:!M.opts[id]});if(id==='buses'&&mode==='bus'&&!M.opts.buses){mode='all';M.set({filter:'all'});if(page==='lines')render()}openMenu('layers',true);break;
    case 'closeMenu':closePop();break;
    case 'play':if(tour&&seconds>=tour.trip.arrival){seconds=tour.trip.departure;running=true}else running=!running;lastTick=performance.now();updateTime(true);break;
    case 'now':setTime(baliNow(),true);break;
    case 'rush':rate=5;running=true;setTime(27000);break;
    case 'speed':rate=+id;running=true;setTime($('clockTime').value===T.clock(seconds)?seconds:clockVal());break;
    case 'applyTime':setTime(clockVal());break;
    case 'plus':M.zoom(1.56);break;
    case 'minus':M.zoom(1/1.56);break;
    case 'locate':locationRequest(id);break;
    case 'fit':if(small()&&page==='directions')sheet('half');fitCurrent();break;
    case 'research':research(id||'network');break;
    case 'credits':research('sources');break;
    case 'flow':{let y=Q('.article',modal)?.scrollTop??0;research('work',id);Q('.article',modal).scrollTop=y;break}
    case 'closeModal':closeModal();break;
    case 'export':Research.exportFile(id);break;
  }
}
function showDiagram(id='',requested){
  closeModal();closePop();stopTour(true);
  const current=id?get(id):['line','station'].includes(page)?item:null;
  Diagram.open({ico,E,badge,roundel,openDirections,selectLine,selectPoint,language:()=>document.documentElement.lang},current,requested);
}
function setup(){
  Locale.apply();
  document.body.classList.toggle('mobile',small());
  document.body.dataset.sheet=small()?'peek':'desk';
  for(const i of QA('[data-icon]'))i.outerHTML=ico(i.dataset.icon,i.dataset.size||19);
  render();
  M.init(mapClick,onMove,()=>{ready=true;initIndex();refreshSaved();if(page==='directions'&&from&&to&&!activeField&&planIx<0)plan(true);if(page==='search')suggest($('searchInput').value);if(activeField)suggest(Q('[data-field='+activeField+']').value)});
  initIndex();refreshSaved();
  const testParams=new URLSearchParams(location.search), stops=(testParams.get('trip')||'').split(',');
  if(stops.length===2&&stops.every(k=>Object.hasOwn(T.S,k)))openDirections(T.S[stops[0]],T.S[stops[1]]);
  else if(testParams.has('line'))selectLine(T.lines.find(l=>[l.code,l.id].includes(testParams.get('line').toUpperCase())));
  const diagramView=testParams.get('view');
  if(['diagram','bali','city','bus'].includes(diagramView)){
    const stop=testParams.get('stop');
    showDiagram(stop&&Object.hasOwn(T.S,stop)?stop:'',diagramView==='diagram'?undefined:diagramView);
  }
  updateTime(true);requestAnimationFrame(tick);
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-action]');
    if(e.target===$('overlay')){closeModal();return}
    if(button&&!button.disabled){handle(button);return}
    if(!e.target.closest('#popover'))closePop();
    if(page==='directions'&&activeField&&!e.target.closest('.form'))blurField();
  });
  panel.addEventListener('focusin',e=>{
    const el=e.target;
    if(el.id==='quickSearch'){beginSearch();return}
    if(el.dataset.field)focusField(el);
  });
  panel.addEventListener('keydown',e=>{
    const el=e.target;
    if(el.classList.contains('runTab')&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();switchRun(e.key==='ArrowLeft'?-1:1);
      Q('.runTab[aria-selected=true]',panel)?.focus({preventScroll:true});return;
    }
    if(el.id!=='searchInput'&&!el.dataset.field)return;
    if(e.key==='Enter'&&searchMatches.length){e.preventDefault();pickSearch(searchMatches[Math.max(0,searchChoice)])}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();searchChoice=Math.max(0,Math.min(searchMatches.length-1,searchChoice+(e.key==='ArrowDown'?1:-1)));
      for(const btn of QA('[data-index]',panel)){
        btn.classList.toggle('resultActive',+btn.dataset.index===searchChoice);
        if(+btn.dataset.index===searchChoice)btn.scrollIntoView({block:'nearest'});
      }
    }
  });
  panel.addEventListener('input',e=>{
    if(e.target.id==='searchInput'||e.target.dataset.field)suggest(e.target.value);
  });
  popover.addEventListener('input',e=>{
    if(e.target.id==='clockTime')$('clockSlider').value=Math.floor(clockVal()/60);
    if(e.target.id==='clockSlider')$('clockTime').value=T.clock(+e.target.value*60);
  });
  let hoverTimer;
  panel.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse'||page!=='lines')return;
    const row=e.target.closest('.lineRow');if(!row||row.contains(e.relatedTarget))return;
    clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>{if(page==='lines')M.set({hover:T.L[row.dataset.id]})},170);
  });
  panel.addEventListener('pointerout',e=>{
    const row=e.target.closest('.lineRow');if(!row||row.contains(e.relatedTarget))return;
    clearTimeout(hoverTimer);if(M.opts.hover)M.set({hover:null});
  });
  let drag=null,offset=0,endTime=0;
  $('panel').addEventListener('pointerdown',e=>{
    if(!small()||e.target.closest('.iconButton, input'))return;
    const p=$('panel');
    if(!e.target.closest('#grip,.mobileBar,.navHead')&&document.body.dataset.sheet!=='peek'&&document.body.dataset.sheet!=='low')return;
    drag={y:e.clientY,initial:p.getBoundingClientRect().height,el:e.target,id:e.pointerId};offset=0;
  });
  window.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    offset=e.clientY-drag.y;
    if(Math.abs(offset)>6){
      drag.el.setPointerCapture(e.pointerId);
      $('panel').style.height=Math.max(95,Math.min(innerHeight-15,drag.initial-offset))+'px';
    }
  });
  function endDrag(e){
    if(!drag||e.pointerId!==drag.id)return;
    if(Math.abs(offset)>6){
      endTime=performance.now();
      const initial=document.body.dataset.sheet;
      const target=$('panel').getBoundingClientRect().height;
      $('panel').style.height='';
      if(offset < -45)sheet(initial==='low'?'half':'full');
      else if(offset>42){
        if(page==='search'){back()}else sheet(target>innerHeight*.55?'half':page==='lines'?'peek':target<180?'low':'half');
      }else M.layout();
    }
    drag=null;
  }
  window.addEventListener('pointerup',endDrag);
  window.addEventListener('pointercancel',endDrag);
  document.addEventListener('click',e=>{if(endTime&&performance.now()-endTime<100){e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener('keydown',e=>{
    if($('diagram').open)return;
    if(e.key==='Escape'){
      if(!$('overlay').hidden)closeModal();
      else if(openPop)closePop();
      else if(tour)stopTour(true);
      else if(activeField)blurField();
      else if(page!=='lines')back();
      else if(mode!=='all')setMode('all');
      else if(M.opts.overlay!=='none')setLayer('none');
      else if(small())sheet('peek');
      return;
    }
    if(!$('overlay').hidden){
      if(e.key==='Tab'){
        const els=QA('button,a[href],summary',modal).filter(x=>x.getClientRects().length);
        const first=els[0],last=els.at(-1);
        if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault()}
        else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}
      }
      return;
    }
    if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
    if(e.key==='/'||e.key==='k'&&(e.ctrlKey||e.metaKey)){e.preventDefault();beginSearch()}
  });
  window.addEventListener('resize',()=>{
    const changed=document.body.classList.contains('mobile')!==small();
    document.body.classList.toggle('mobile',small());
    if(changed)sheet(page==='lines'?'peek':page==='search'?'full':'half');else M.layout();
    if(page==='lines'&&M.stage().region)M.region(M.stage().region,0);
    if(openPop&&openPop!=='stops')openMenu(openPop,true);
  });
  document.addEventListener('visibilitychange',()=>lastTick=performance.now());
}
setup();
})();
