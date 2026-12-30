'use strict';
const Diagram=(()=>{
 const dialog=document.getElementById('diagram'),bus=BusDiagram;
 const {W,H,grid,sheets}=schematic,lines=T.lines.filter(l=>l.mode!=='bus');
 const stations=Object.keys(schematic.nodes).map(id=>T.S[id]);
 const q=s=>dialog.querySelector(s),all=s=>[...dialog.querySelectorAll(s)];
 const t=(en,id)=>document.documentElement.lang==='id'?id:en;
 const trim=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
 const {min,max,hypot}=Math;
 const small=()=>matchMedia('(max-width:740px)').matches;
 const kind=()=>sheet==='bus';
 const localBusGuide=()=>kind()&&!window.busPdf&&location.protocol==='file:';
 const zones={
   bali:{bali:[0,0,W,H,'Overview','Ikhtisar'],north:[2,53,53,72.7,'Singaraja','Singaraja'],west:[2,11,46,39,'West','Barat'],east:[69,7,108,51,'East','Timur'],south:[52,34,98,66,'South','Selatan']},
   city:{city:[0,0,W,H,'Overview','Ikhtisar'],core:[32,25,74,55,'Denpasar','Denpasar'],kuta:[9,37,38,68,'Kuta & Legian','Kuta & Legian'],badung:[11,14,50,44,'Badung','Badung'],bukit:[0,55,77,74,'Bukit','Bukit'],ubud:[50,10,96,35,'Ubud & Gianyar','Ubud & Gianyar']},
   bus:{bus:[0,0,W,H,'Overview','Ikhtisar'],core:[54.1,50.7,71.6,65,'Denpasar','Denpasar'],kuta:[48.1,59.4,59.5,68.9,'Kuta & Legian','Kuta & Legian'],south:[40.4,40.8,81.6,76,'South','Selatan'],north:[23,2.6,68,23,'North','Utara'],west:[1,7,44,43,'West','Barat'],east:[71,9,109,50,'East','Timur'],nusa:[86,56,108,74,'Nusa Penida','Nusa Penida']}
 };
 let api,view={x:W/2,y:H/2,z:10},scope,canvas,focus,zone,pointNow=null,prevTap=0,lastTap=null,dragged=false,searchIndex=-1;
 let sheet='bali',nodes,chosen=null,rev=0,northView=false,busPaint=0,drawer=false,lastList=0;
 const pointers=new Map();
 const cap=()=>kind()?152:114;
 // On a narrow screen the printed legend and station labels would be only a
 // few pixels high. Draw a readable set of hubs until the reader zooms in.
 const important={
   bali:'gili sing pup amla neg ubud dps tab nyuh klung lov seri baj peku amed bang gian san batu kubu temb pemu meng'.split(' '),
   city:'pup dps sanur ubud batu cgu ulu tab nusa gian ubung beach meng semin sudir dalg legi nyuh sang spk semp merta penat bang'.split(' ')
 };
 const shortHub={dps:'Bandara',beach:'Pantai Kuta',san:'Sanur',nyuh:'Banjar Nyuh',pup:'Puputan Badung'};
 const svgNS='http://www.w3.org/2000/svg';
 const measure=document.createElement('canvas').getContext('2d');
 function adapt(w,h){
   const mini=small()&&!northView&&view.z<(sheet==='bali'?10:14.5);
   canvas.classList.toggle('d-compact',mini);
   canvas.classList.toggle('d-only-north',sheet==='bali'&&northView&&small());
   q('.d-scaled')?.remove();
   if(!mini)return;
   const z=view.z,tx=w*.5-view.x*z,ty=h*.5-view.y*z;
   const clip=(x,y)=>[x*z+tx,y*z+ty];
   const base=document.createElementNS(svgNS,'g');
   base.setAttribute('class','d-scaled');
   const active=new Set(focus?.mode?focus.stops:focus?focus.lines.flatMap(l=>l.stops):[]);
   const order=focus?.mode?[focus.stops[0],focus.stops.at(-1),...important[sheet],...focus.stops]:[focus?.id,...important[sheet]];
   const printed=new Set(),blocks=[[w-61,h-130,w,h]];
   if(focus)blocks.push([3,h-q('.d-selection').offsetHeight-18,w-69,h]);
   const out=[];
   for(const k of order){
     if(!k||!nodes[k]||printed.has(k)||sheet==='bali'&&nodes[k][1]>52&&nodes[k][0]<53)continue;
     printed.add(k);
     if(focus&&(!active.has(k)&&focus.id!==k))continue;
     const [x,y]=clip(...nodes[k]);
     if(x<0||x>w||y<0||y>h||blocks.some(b=>x>=b[0]&&y>=b[1]&&x<=b[2]&&y<=b[3]))continue;
     const main=out.length<5, name=(focus?.mode&&k!=='dps'?'':shortHub[k])||T.S[k].n;
     const sz=main?12.5:11.2,wt=main?755:655;
     measure.font=wt+' '+sz+'px Inter,sans-serif';
     const a=measure.measureText(name).width*.5+3.2,b=sz*.64;
     const r=main?4.3:3.15;
     const D=a+r+2,H=b+r+2;
     const slots=[[0,-H],[0,H],[D,0],[-D,0],[D-3,H],[-D+3,-H],[D-3,-H],[-D+3,H]];
     if(k==='pup'||k==='dps')slots.unshift([-D,0]);
     if(k==='amla'||k==='nyuh')slots.unshift([0,H]);
     let stamp='';
     for(const [dx,dy] of slots){
       const X=x+dx,Y=y+dy,area=[X-a,Y-b,X+a,Y+b];
       if(area[0]<5||area[2]>w-5||area[1]<4||area[3]>h-5||blocks.some(p=>p[0]<area[2]&&p[2]>area[0]&&p[1]<area[3]&&p[3]>area[1]))continue;
       blocks.push(area);blocks.push([x-r-1,y-r-1,x+r+1,y+r+1]);
       stamp=`<text x="${dx}" y="${dy+sz*.34}" text-anchor="middle" font-weight="${wt}" font-size="${sz}" stroke-width="3.2" stroke="#fff" fill="#142c4b" paint-order="stroke">${api.E(name)}</text>`;break;
     }
     if(!stamp)continue;
     out.push(`<g data-key="${k}" transform="translate(${nodes[k][0]} ${nodes[k][1]}) scale(${1/z})"><circle r="${r}" fill="#fff" stroke="#16314f" stroke-width="1.8"/>${stamp}</g>`);
   }
   base.innerHTML=out.join('');canvas.appendChild(base);
 }
 function position(){
   if(!dialog.open||!canvas||!canvas.clientWidth)return;
   const w=canvas.clientWidth,h=canvas.clientHeight,base=min(w/W,h/H);
   const requestedY=view.y;
   view.z=max(base*.85,min(view.z,cap()));
   const dx=w/view.z/2,dy=h/view.z/2;
   view.x=min(max(view.x,min(dx*.53,W/2)),max(W-dx*.53,W/2));
   view.y=min(max(view.y,min(dy*.53,H/2)),max(H-dy*.53,H/2));
   if(2*dx>W*1.03)view.x=W/2;
   if(2*dy>H*1.03)view.y=H/2;
   if(northView&&small()){
     view.y=max(52,min(74,requestedY));view.x=max(3,min(52,view.x));
   }
   if(kind()){
     if(!busPaint)busPaint=requestAnimationFrame(()=>{
       busPaint=0;if(kind()&&dialog.open)bus.draw(canvas,view,focus,chosen,rev);
     });
   }else canvas.setAttribute('viewBox',[view.x-dx,view.y-dy,dx*2,dy*2].join(' '));
   if(!kind())adapt(w,h);
   q('.d-percent').textContent=(zone===sheet?100:Math.round(view.z/base*100))+'%';
 }
 function bounds(x,y,u,v,pad=10){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   const take=focus&&!kind()&&!q('.d-selection').hidden?min(q('.d-selection').offsetHeight+24,h*.38):0;
   view.z=min((w-pad*2)/(u-x),(h-take-pad*2)/(v-y),kind()?111:65);
   view.x=(x+u)/2;view.y=(v+y)/2+take/2/view.z;
   position();
 }
 function zoneButtons(){
   for(const b of all('[data-zone]'))b.setAttribute('aria-pressed',String(b.dataset.zone===zone));
   q('.d-hints').hidden=!!focus||zone!==sheet||kind();
 }
 function region(k){
   if(!zones[sheet][k])return;
   clearHighlight();zone=k;northView=k==='north'&&sheet==='bali';zoneButtons();
   if(small()&&k==='bali')bounds(3,7,108,71,4);
   else if(small()&&k==='city')bounds(1,10,98,73,4);
   else if(small()&&k==='north'&&sheet==='bali')bounds(17.9,55,39.3,69,5);
   else bounds(...zones[sheet][k].slice(0,4),k===sheet?3:10);
   if(small()&&k==='core'&&!kind()){view.z=max(view.z,21);view.x=53.4;view.y=39;position()}
 }
 function goTo(item){
   if(!item)return;
   if(item.mode){
     const ids=(!kind()&&sheet==='bali'&&['M13','R8'].includes(item.id))?sheets.bali.inset:nodes;
     const pts=item.nodes.map(n=>ids[n.id]).filter(Boolean);
     if(!pts.length)return;
     const x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),a=kind()?.31:2.5,b=kind()?.32:2;
     bounds(min(...x)-a,min(...y)-b,max(...x)+a,max(...y)+b,kind()?44:19);
   }else{
     const [x,y]=northView&&sheets.bali.inset[item.id]||nodes[item.id];
     view.z=kind()?max(71,min(view.z,119)):max(29,min(view.z,68));
     view.x=x;
     view.y=y+(kind()?0:max(0,(q('.d-selection').offsetHeight-35)*.5/view.z));
     position();
   }
 }
 function scale(f,cx,cy){
   const b=canvas.getBoundingClientRect(),oz=view.z;
   if(cx==null){cx=b.x+b.width/2;cy=b.y+b.height/2}
   view.z=max(.85*min(b.width/W,b.height/H),min(oz*f,cap()));
   view.x+=(cx-b.x-b.width/2)*(1/oz-1/view.z);
   view.y+=(cy-b.y-b.height/2)*(1/oz-1/view.z);
   zone=null;zoneButtons();position();
 }
 function clearHighlight(){
   const had=!!focus;
   focus=chosen=null;rev=0;drawer=false;
   if(kind()){if(had)busPanel();position();return}
   canvas.classList.remove('d-dim');
   all('.d-active').forEach(n=>n.classList.remove('d-active'));
   all('.d-ring').forEach(n=>n.remove());q('.d-selection').hidden=true;
   zoneButtons();if(had)position();
 }
 function suitable(p,prefer=sheet){
   if(!p)return prefer;
   if(p.mode==='bus'||(!p.mode&&!schematic.nodes[p.id]))return 'bus';
   if(prefer==='bus'&&!p.mode&&bus.nodes[p.id])return 'bus';
   if(sheets[prefer]&&(p.mode?sheets[prefer].lines.includes(p.id):sheets[prefer].nodes[p.id]))return prefer;
   if(p.mode)return ['R1','R2','R3','R4','R5','M13','R8','R9'].includes(p.id)?'bali':'city';
   return sheets.city.nodes[p.id]?'city':'bali';
 }
 function railName(p){
    const type={rail:t('Regional rail','Kereta regional'),metro:'Metro',ferry:t('Fast boat','Kapal cepat'),bus:'Bus'};
    return type[p.mode];
 }
 function highlight(p,zoom=true,inset=false){
   if(!p)return;
   const target=suitable(p);
   if(sheet!==target){change(target,p);return}
   const {ico,E,badge,roundel}=api;
   hideResults();q('.d-query').value='';
   if(kind()){
     if(p.mode!=='bus'&&p.mode)return;
     if(!focus)lastList=q('.busScroll')?.scrollTop||0;
     rev=0;focus=p;chosen=null;drawer=false;zone=null;zoneButtons();
     busPanel();if(zoom)goTo(p);else position();return;
   }
   clearHighlight();
   northView=sheet==='bali'&&!!(inset||p.mode&&['M13','R8'].includes(p.id)||!p.mode&&sheets.bali.inset[p.id]&&nodes[p.id][1]>52);
   focus=p;zone=null;zoneButtons();
   const box=q('.d-selection');
   const stop=!p.mode,ls=stop?p.lines.filter(l=>l.mode!=='bus'):[p];
   const keys=new Set(ls.map(l=>l.id)),served=new Set(ls.flatMap(l=>l.stops));
   canvas.classList.add('d-dim');
   for(const el of all('[data-key]'))if(keys.has(el.dataset.key)||served.has(el.dataset.key))el.classList.add('d-active');
   if(stop){
     const spots=[nodes[p.id]];
     if(sheet==='bali'&&sheets.bali.inset[p.id])spots.push(sheets.bali.inset[p.id]);
     for(const [cx,cy] of spots){
       const g=document.createElementNS('http://www.w3.org/2000/svg','circle');
       const radius=sheet==='bali'&&cy<53?1.01:.73;
       for(const [k,v] of Object.entries({cx,cy,r:radius,class:'d-ring',stroke:'#1268ed','stroke-width':.092,fill:'none','pointer-events':'none'}))g.setAttribute(k,v);
       canvas.appendChild(g);
     }
   }
   const otherSheet=sheet==='city'?'bali':'city';
   const alt=!!(stop?sheets[otherSheet].nodes[p.id]:sheets[otherSheet].lines.includes(p.id));
   const numShown=p.mode&&p.stops.filter(k=>nodes[k]).length;
   const [x,y]=(northView&&sheets.bali.inset[p.id])||nodes[p.id]||[];
   const cell=stop?String.fromCharCode(65+min(10,Math.floor(x/10)))+max(1,min(7,1+Math.floor((y-5)/10))):'';
   const detail=stop?`<div class="d-route-list">${ls.map(l=>`<button data-line="${l.id}" title="${E(l.name)}" aria-label="${T.code(l,p)} · ${E(l.name)}">${roundel(l,p)}</button>`).join('')}${bus.nodes[p.id]?`<button class="d-bus-link" data-stop-bus="${p.id}">${ico('BusFront',15)} Bus · ${bus.served(p).length}</button>`:''}</div>`:`<small>${railName(p)} · ${p.stops.length} ${t('stops','titik')} · ${Math.round(p.duration/60)} ${t('min','mnt')}</small>
     <small>${E(p.nodes[0].n)} – ${E(p.loop?p.nodes[0].n:p.nodes.at(-1).n)}</small>`;
   box.innerHTML=`<div class="d-summary">${stop?'':badge(p)}<div class="grow"><h3>${E(stop?p.n:p.name)}${stop?`<span class="d-grid">${cell}</span>`:''}</h3>${detail}</div><button class="iconButton" data-do="clear" aria-label="${t('Close','Tutup')}">${ico('X')}</button></div>
     ${alt?`<button class="d-alternate" data-alternate="${otherSheet}">${t('Open in','Buka di')} ${sheetLabel(otherSheet)}${!stop&&p.stops.filter(k=>sheets[otherSheet].nodes[k]).length>numShown?' · '+t('more stops','halte lainnya'):''} ${ico('ChevronRight',15)}</button>`:''}
     <div class="d-buttons"><button class="secondary" data-do="map">${ico('Map',17)}${t('Show on map','Lihat di peta')}</button>
     ${stop?`<button class="primary" data-do="to">${ico('Directions',17)}${t('Directions','Rute')}</button>`:`<button class="primary" data-do="first">${ico('Scan',17)}${t('Fit line','Lihat jalur')}</button>`}</div>`;
   box.hidden=false;
   if(zoom)goTo(p);
 }
 function hideResults(){
   q('.d-results').hidden=true;q('.d-query').setAttribute('aria-expanded','false');searchIndex=-1;
 }
 function results(search='',lineOnly=false){
   const {ico,E,badge}=api;
   const key=trim(search),els=q('.d-results');
   const arr=[];
   const available=kind()?bus.lines:lines;
   const opts=lineOnly?available:kind()?[...available,...bus.stops]:[...lines,...stations,...bus.lines];
   for(const p of opts){
     const name=p.mode?p.name:p.n;
     const codes=p.mode?[p.code]:T.codes(p);
     const n=trim(name),c=codes.map(trim),alias=trim(Locale.searchAliases(p));
     const rank=!key?1:c.includes(key)?0:n===key?1:n.startsWith(key)?2:c.some(k=>k.startsWith(key))?3:n.includes(key)?4:alias.includes(key)?5:7;
     if(rank<7)arr.push({p,name,rank,codes});
   }
   arr.sort((a,b)=>a.rank-b.rank);
   els.innerHTML=arr.slice(0,key?30:available.length).map(({p,name,codes})=>`<button class="d-result" data-option="${p.id}">${p.mode?badge(p):ico(kind()?'BusFront':p.rail?'TramFront':'Ship',20)}<div class="grow"><b>${E(name)}</b><small>${p.mode?E(p.nodes[0].n)+' – '+E(p.loop?p.nodes[0].n:p.nodes.at(-1).n):kind()?bus.served(p).map(l=>l.code).join(' · '):codes.join(' · ')}</small></div>${p.mode||kind()?'':`<span class="d-grid">${grid[p.id]}</span>`}</button>`).join('')||`<p>${kind()?t('Try a bus stop or a code like B54.','Coba nama halte atau kode seperti B54.'):t('Try a station or a code like BA01.','Coba nama stasiun atau kode seperti BA01.')}</p>`;
   els.hidden=false;els.scrollTop=0;searchIndex=-1;q('.d-query').setAttribute('aria-expanded','true');
 }
 function busRow(l){
   const {ico,E,badge}=api;
   return `<button class="busRow" data-line="${l.id}">${badge(l)}<span class="grow"><b>${E(l.name)}</b><small>${E(l.nodes[0].n)} – ${E(l.nodes.at(-1).n)}</small></span>${ico('ChevronRight',15)}</button>`;
 }
 function busPanel(){
   const side=q('.d-side'),{ico,E,badge}=api;
   const grip=`<button class="d-pull" data-do="pull" aria-label="${t('Resize stop list','Ubah ukuran daftar halte')}" aria-expanded="${drawer}"><i></i></button>`;
   side.classList.toggle('expanded',drawer);
   side.classList.toggle('selected',!!focus);
   if(!focus){
     side.innerHTML=grip+`<div class="busTitle"><h3>${t('Bus routes','Jalur bus')} <span>${bus.lines.length}</span></h3><button data-do="list" class="busLink">${ico('Search',15)}${t('Find line','Cari jalur')}</button></div><div class="busScroll">${bus.lines.map(busRow).join('')}</div>`;
     q('.busScroll').scrollTop=lastList;
     return;
   }
   const back=`<button class="iconButton" data-do="busHome" aria-label="${t('All buses','Semua bus')}">${ico('ArrowLeft',19)}</button>`;
   if(!focus.mode){
     const rail=focus.lines.filter(l=>l.mode!=='bus');
     side.innerHTML=grip+`<div class="busTitle">${back}<h3 class="grow">${E(focus.n)}</h3><button class="iconButton" data-do="map" aria-label="${t('Show on map','Lihat di peta')}">${ico('Map')}</button></div>
     <div class="b-quick"><button class="secondary" data-do="map">${ico('Clock',16)}${t('Timetable','Jadwal')}</button><button class="primary" data-do="to">${ico('Directions',16)}${t('Directions','Rute')}</button></div>
     <div class="busScroll">${rail.length?`<div class="b-interchanges">${rail.map(l=>`<button data-line="${l.id}">${badge(l,'smallBadge')} ${E(l.name)}</button>`).join('')}</div>`:''}${bus.served(focus).map(busRow).join('')}</div>`;
     return;
   }
   const l=focus,d=l.dirs[rev];
   const button=(id,label,g)=>`<button class="iconButton" data-do="${id}" title="${label}" aria-label="${label}">${ico(g,18)}</button>`;
   const a=d.seq[0],b=d.seq.at(-1);
   const rows=d.seq.map((s,i)=>{
     const connections=s.lines.filter(o=>o!==l);
     const transfers=connections.map(o=>`<button data-line="${o.id}" aria-label="${E(railName(o)+' '+o.code+' · '+o.name)}" title="${E(o.name)}">${badge(o,'smallBadge')}</button>`).join('');
     return `<div class="b-stop${chosen===s?' active':''}" data-row="${s.id}"><button class="b-place" data-at="${s.id}" aria-pressed="${chosen===s}"><i>${String(i+1).padStart(2,'0')}</i><b>${E(s.n)}</b><span>${Math.round(d.arr[i]/60)} ${t('min','mnt')}</span></button>
       ${connections.length?`<div class="b-links">${transfers}</div>`:''}
       ${chosen===s?`<div class="b-actions"><button data-do="stopMap">${ico('Clock',14)} ${t('Timetable','Jadwal')}</button><button data-do="stopTo">${ico('Directions',14)} ${t('Directions','Rute')}</button></div>`:''}</div>`;
   }).join('');
   side.innerHTML=grip+`<div class="busTitle">${back}${badge(l)}<h3 class="grow">${E(l.name)}</h3>${button('map',t('Show on map','Lihat di peta'),'Map')}</div>
     <div class="b-pair"><div class="grow"><b>${E(a.n)} → ${E(b.n)}</b>
     <small>${l.stops.length} ${t('stops','halte')} · ${Math.round(d.duration/60)} ${t('min','mnt')} · ${(l.meters/1000).toFixed(1).replace('.',t('.',','))} km</small></div>
     ${button('reverse',t('Reverse service','Balik arah'),'ArrowUpDown')}</div>
     <div class="b-caption"><span>${t('Stop & transfers','Halte dan transit')}</span><span>${t('From start','Dari awal')}</span></div>
     <div class="busScroll busStrip" style="--route:${l.color}">${rows}</div>`;
   if(chosen){
     const el=q('.b-stop.active'),list=q('.busScroll');
     list.scrollTop=el.getBoundingClientRect().top-list.getBoundingClientRect().top-5;
   }
 }
 function atStop(stop){
    if(!focus?.mode)return;
    chosen=stop;zone=null;drawer=false;busPanel();
    goTo(stop);
 }
 function pdf(){
   const a=document.createElement('a'),isBus=kind(),file=isBus?window.busPdf:metroPdf;
   if(file){
     const buf=Uint8Array.from(atob(file),x=>x.charCodeAt(0));
     a.href=URL.createObjectURL(new Blob([buf],{type:'application/pdf'}));
   }else a.href='bali-transit-bus.pdf';
   // Browsers can ignore download for a sibling file on disk. Keep the diagram open.
   if(localBusGuide()){a.target='_blank';a.rel='noopener'}
   else a.download=isBus?'Bali Transit - Jalur bus.pdf':'Bali Transit - Peta jaringan.pdf';
   dialog.appendChild(a);a.click();a.remove();
   if(file)setTimeout(()=>URL.revokeObjectURL(a.href),12000);
 }
 function action(k){
   const p=focus;
   switch(k){
    case 'close':dialog.close();break;
    case 'plus':scale(1.42);break;
    case 'minus':scale(1/1.42);break;
    case 'fit':if(focus){if(kind()){chosen=null;drawer=false;busPanel()}goTo(focus)}else region(sheet);break;
    case 'list':if(!q('.d-results').hidden)hideResults();else results('',true);break;
    case 'clear':clearHighlight();break;
    case 'first':goTo(p);break;
    case 'map':dialog.close();if(p.mode)api.selectLine(p);else api.selectPoint(p,true);break;
    case 'to':dialog.close();api.openDirections(null,p);break;
    case 'stopMap':dialog.close();api.selectPoint(chosen,true);break;
    case 'stopTo':dialog.close();api.openDirections(null,chosen);break;
    case 'pdf':pdf();break;
    case 'pull':drawer=!drawer;q('.d-side').classList.toggle('expanded',drawer);q('.d-pull').setAttribute('aria-expanded',String(drawer));if(focus)goTo(chosen||focus);else position();break;
    case 'busHome':region('bus');break;
    case 'reverse':rev=1-rev;busPanel();position();break;
   }
 }
 const sheetLabel=k=>({bali:t('All Bali','Seluruh Bali'),city:t('Inner City','Dalam Kota'),bus:'Bus'})[k];
 function shortcuts(){
   const {ico,E,badge}=api;
   if(kind())return '';
   const rows=sheet==='bali'?['R1','R2','R3']:['M1','M2','M3'];
   return `<div class="d-quick">${rows.map(i=>{
     const l=T.L[i];return `<button data-line="${i}">${badge(l,'smallBadge')}<span class="grow">${E(l.name)}</span><small>${Math.round(l.meters/1000)} km · ${Math.round(l.duration/60)} ${t('min','mnt')}</small>${ico('ChevronRight',13)}</button>`}).join('')}</div>`;
 }
 // Keep Indonesian place and service names in both languages.
 function svgLabels(){
   if(dialog.lang==='id'||kind())return;
   const labels={
     'Seluruh Bali':'All Bali','Dalam kota  /  Bali Selatan':'Inner City  /  South Bali',
     'Jalur antarkota dan pelabuhan utama. Lihat halaman 2 untuk metro dan semua stasiun di selatan.':'Regional routes and ports. See Inner City for all stations in the south.',
     'Denpasar, Badung, Tabanan dan Gianyar. Panah menunjukkan sambungan ke jalur pada halaman 1.':'Denpasar, Badung, Tabanan and Gianyar. Arrows continue to the island map.',
     'Nomor stasiun':'Station number','Pindah jalur':'Transfer','Tanpa perpindahan':'No transfer','Kapal cepat':'Fast boat','PETA KONSEP':'CONCEPT','U':'N',
     'Ke pusat Denpasar':'To central Denpasar','Perjalanan langsung ke Puputan Badung':'Direct to Puputan Badung','Singaraja dan sekitarnya':'Singaraja area','Perbesaran kawasan utara':'North Bali detail',
     'Setiap 30 menit pada jam sibuk':'Every 30 min at peak hours','Jarak mengikuti rute kereta. Waktu simulasi di luar waktu tunggu.':'Simulated train times exclude waits. Distances follow the rail alignment.',
     'KERETA ANTARKOTA':'REGIONAL RAIL','PETA 02':'MAP 02','Jalur metro dan stasiun':'Metro and local stops','di Bali Selatan':'in South Bali','Jalur penghubung di selatan':'Southern connections',
     'Sambungan antarkota':'Regional connections','Dari Puputan Badung  /  Peta 01':'From Puputan Badung  /  Map 01',
     'Daftar jalur':'Line guide','Menit':'Min','KERETA REGIONAL':'REGIONAL RAIL','KAPAL CEPAT':'FAST BOAT','Jeda saat jam sibuk pagi.':'Morning peak interval.','Indeks stasiun di halaman 3.':'Station index on page 3.',
     'Konsep independen. Semua layanan dan jadwal merupakan simulasi.':'Independent concept. All services and schedules are simulated.',
     'Jarak tidak berskala. Diagram bus tersedia di peta interaktif.':'Not to scale. Use the Bus tab for bus routes.',
     'Peta tidak berskala. Garis pantai © OpenStreetMap contributors · openstreetmap.org/copyright':'Not to scale. Coastline © OpenStreetMap contributors · openstreetmap.org/copyright','Dalam kota':'Inner city'
   };
   for(const el of canvas.querySelectorAll('text')){
     const s=el.textContent,v=labels[s]||s.replace(/^(\d+) menit$/,'$1 min').replace(/^(\d+) JALUR$/,'$1 LINES').replace(/^ke /,'to ');
     if(s!==v)el.textContent=v;
   }
   canvas.setAttribute('aria-label',sheetLabel(sheet));
 }
 function draw(){
   const {ico}=api;
   const search=kind()?t('Find a bus, stop or route code','Cari bus, halte, atau kode jalur'):t('Find a station, code or line','Cari stasiun, kode, atau jalur');
   const pdfLabel=localBusGuide()?t('Open bus guide (PDF) in a new tab','Buka panduan bus (PDF) di tab baru'):kind()?t('Download bus guide (PDF)','Unduh panduan bus (PDF)'):t('Download maps and index (PDF)','Unduh peta dan indeks (PDF)');
   const home=t('Back to map','Kembali ke peta'),title=t('Network diagrams','Diagram jaringan');
   dialog.classList.toggle('busMode',kind());dialog.dataset.atlas=sheet;
   dialog.innerHTML=`<header class="d-head">
     <div class="d-brand"><button class="iconButton" data-do="close" title="${home}" aria-label="${home}">${ico('ArrowLeft',22)}</button>
     <div><h2>${title}</h2><small>${t('Bali Transit · Not to scale','Bali Transit · Tidak berskala')}</small></div></div>
     <nav class="d-sheets" aria-label="${title}">${['bali','city','bus'].map((k,i)=>`<button data-sheet-key="${k}" aria-pressed="${k===sheet}">${ico(['Map','TramFront','BusFront'][i],17)}${sheetLabel(k)}</button>`).join('')}</nav>
     <div class="d-search"><div class="find">${ico('Search',18)}<input class="d-query" type="search" aria-expanded="false" aria-controls="d-results" placeholder="${search}" aria-label="${search}" autocomplete="off"></div>
      <div class="d-results floating" id="d-results" hidden></div>
     </div>
     <button class="secondary" data-do="list" aria-label="${t('All lines','Semua jalur')}">${ico('List',18)}<span>${t('All lines','Semua jalur')}</span></button>
     <button class="primary" data-do="pdf" title="${pdfLabel}" aria-label="${pdfLabel}">${ico(localBusGuide()?'ExternalLink':'Download',18)}<span>PDF</span></button>
   </header>
   <nav class="d-tabs" aria-label="${t('Zoom to a region','Perbesar wilayah')}">${Object.entries(zones[sheet]).map(([k,row])=>`<button data-zone="${k}">${t(row[4],row[5])}</button>`).join('')}</nav>
   <div class="d-work">
    <aside class="d-side" ${kind()?'':'hidden'}></aside>
    <div class="d-board" tabindex="0" aria-label="${t('Pan with arrows, zoom with plus or minus.','Geser dengan tombol panah, perbesar atau perkecil dengan tombol plus dan minus.')}">${kind()?`<canvas class="d-canvas" role="img" aria-label="${t('Bus network','Jaringan bus')}"></canvas>`:sheets[sheet].svg}
      <div class="d-selection floating" hidden></div>
      <div class="d-zoom floating"><button data-do="plus" class="square" aria-label="${t('Zoom in','Perbesar')}">${ico('Plus',21)}</button><button data-do="fit" class="d-percent" title="${t('Fit to screen','Sesuaikan layar')}"></button><button data-do="minus" class="square" aria-label="${t('Zoom out','Perkecil')}">${ico('Minus',21)}</button></div>
    </div>
    <aside class="d-hints" hidden>${shortcuts()}</aside>
   </div>
   <footer class="d-foot">${ico('CircleDot',15)} ${kind()?t('Select a bus or stop. Zoom for more stops.','Pilih bus atau halte. Perbesar untuk melihat halte lainnya.'):t('Select a station or line. Pinch or scroll to zoom.','Pilih stasiun atau jalur. Cubit atau gulir untuk memperbesar.')}<span>${kind()?t('98 routes · 1,727 boarding points','98 jalur · 1.727 titik naik'):sheet==='bali'?t('See Inner City for the full southern network.','Lihat Dalam Kota untuk semua jalur di selatan.'):t('Arrows connect to All Bali.','Panah mengarah ke Seluruh Bali.')}</span></footer>`;
   scope=q('.d-board');canvas=q('.d-board>svg,.d-board>canvas');
   if(kind())busPanel();
   else{canvas.setAttribute('width','100%');canvas.setAttribute('height','100%');canvas.style.letterSpacing='normal';svgLabels()}
   q('.d-query').oninput=e=>results(e.target.value);
   q('.d-query').onclick=e=>{if(q('.d-results').hidden)results(e.target.value)};
   q('.d-query').onfocus=e=>results(e.target.value);
   q('.d-query').onkeydown=e=>{
     const rows=all('.d-result');
     if(e.key==='Enter'&&rows.length){e.preventDefault();rows[max(searchIndex,0)]?.click();e.target.blur()}
     if(['ArrowDown','ArrowUp'].includes(e.key)){
       e.preventDefault();searchIndex=max(0,min(rows.length-1,searchIndex+(e.key==='ArrowDown'?1:-1)));
       rows.forEach((r,i)=>r.classList.toggle('on',i===searchIndex));rows[searchIndex]?.scrollIntoView({block:'nearest'});
     }
   };
   hook();
 }
function hook(){
   const coords=e=>({x:e.clientX,y:e.clientY});
   const measure=()=>{
      const [a,b]=pointers.values();
      if(!a)return null;
      return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:hypot(a.x-b.x,a.y-b.y)}:{...a,d:0};
   };
   canvas.onpointerdown=e=>{
     if(e.button!==0)return;
     hideResults();if(document.activeElement===q('.d-query'))document.activeElement.blur();
     if(!pointers.size){pointNow={...coords(e),target:e.target};dragged=false}else dragged=true;
     pointers.set(e.pointerId,coords(e));canvas.setPointerCapture(e.pointerId);
   };
   canvas.onpointermove=e=>{
     if(!pointers.has(e.pointerId)){
       if(kind()&&e.pointerType==='mouse'){
         const b=canvas.getBoundingClientRect();canvas.style.cursor=bus.hit(e.clientX-b.x,e.clientY-b.y)?'pointer':'grab';
       }
       return;
     }
     const old=measure();pointers.set(e.pointerId,coords(e));const now=measure();
     if(!dragged&&pointNow&&hypot(now.x-pointNow.x,now.y-pointNow.y)<5)return;
     dragged=true;view.x-=(now.x-old.x)/view.z;view.y-=(now.y-old.y)/view.z;
     zone=null;zoneButtons();if(now.d&&old.d)scale(now.d/old.d,now.x,now.y);else position();
     canvas.classList.add('dragging');
   };
   canvas.onpointerup=e=>{
     if(!pointers.has(e.pointerId))return;
     pointers.delete(e.pointerId);
     if(pointers.size)return;
     canvas.classList.remove('dragging');
     if(dragged||!pointNow)return;
     if(kind()){
       const b=canvas.getBoundingClientRect(),obj=bus.hit(e.clientX-b.x,e.clientY-b.y);
       if(obj){
         if(focus?.mode&&!obj.mode&&focus.nodes.includes(obj))atStop(obj);
         else highlight(obj);
         return;
       }
     }
     const k=pointNow.target.closest('[data-key]')?.dataset.key;
     if(k){highlight(T.L[k]||T.S[k],!T.L[k]||view.z<17,!!pointNow.target.closest('.d-north'));return}
     const time=performance.now();
     if(lastTap&&time-prevTap<330&&hypot(lastTap.x-e.clientX,lastTap.y-e.clientY)<25){scale(1.65,e.clientX,e.clientY);prevTap=0;return}
     if(focus)clearHighlight();
     lastTap=coords(e);prevTap=time;
   };
   canvas.onpointercancel=e=>{pointers.delete(e.pointerId);dragged=true;canvas.classList.remove('dragging')};
   canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-max(-350,min(350,e.deltaY*(e.deltaMode===1?25:1)))*.0022),e.clientX,e.clientY)};
   dialog.onclick=e=>{
     const el=e.target.closest('button');
     if(!e.target.closest('.d-search')&&el?.dataset.do!=='list')hideResults();
     if(!el)return;
     const {do:k,zone,option,line,sheetKey,alternate,stopBus,at}=el.dataset;
     if(k)action(k);
     else if(sheetKey)change(sheetKey);
     else if(alternate)change(alternate,focus);
     else if(stopBus)change('bus',T.S[stopBus]);
     else if(at)atStop(T.S[at]);
     else if(zone)region(zone);
     else if(option||line){
       const p=T.L[option||line]||T.S[option];
       if(kind()&&p.mode==='bus'&&focus?.mode===undefined&&focus&&p.nodes.includes(focus)){
         const stop=focus;highlight(p);chosen=stop;busPanel();position();
       }else if(kind()&&p.mode==='bus'&&el.closest('.b-stop')){
         const stop=T.S[el.closest('.b-stop').dataset.row];highlight(p);chosen=stop;busPanel();position();
       }else highlight(p);
     }
   };
   dialog.onkeydown=e=>{
     if(e.key==='Escape'&&!q('.d-results').hidden){e.preventDefault();hideResults();q('.d-query').blur();return}
     if(e.target.tagName==='INPUT'||e.target.closest('.busScroll'))return;
     const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
     if(d){view.x+=80*d[0]/view.z;view.y+=80*d[1]/view.z;zone=null;zoneButtons();position()}
     else if(e.key==='+')scale(1.35);else if(e.key==='-')scale(1/1.35);else if(e.key==='Home')region(sheet);
     else if(e.key==='/')q('.d-query').focus();else return;
     e.preventDefault();
   };
 }
 function change(k,p=null){
   if(!['bus','city','bali'].includes(k))k='bali';
   sheet=p?suitable(p,k):k;
   pointers.clear();pointNow=null;lastTap=null;focus=chosen=null;zone=null;drawer=false;rev=0;
   nodes=kind()?bus.nodes:sheets[sheet].nodes;
   draw();scope.focus({preventScroll:true});region(sheet);
   if(p)highlight(p);
 }
 function open(params,p,requested){
   api=params;dialog.lang=api.language();dialog.showModal();
   let k=requested||'bali';
   if(!requested&&p){
     if(p.mode)k=suitable(p,'auto');
     else if(!p.rail&&bus.nodes[p.id]&&!schematic.nodes[p.id])k='bus';
     else if(sheets.city.nodes[p.id])k='city';
   }
   change(k,p);
 }
 dialog.onclose=()=>{pointers.clear();focus=chosen=null};
 window.addEventListener('resize',()=>{if(dialog.open){if(zone)region(zone);else if(focus)goTo(chosen||focus);else position()}});
 return {open};
})();
