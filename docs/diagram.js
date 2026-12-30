'use strict';
const Diagram=(()=>{
 const dialog=document.getElementById('diagram');
 const {W,H,nodes,svg,grid}=schematic,lines=T.lines.filter(l=>l.mode!=='bus');
 const stations=Object.keys(nodes).map(id=>T.S[id]);
 const q=s=>dialog.querySelector(s),all=s=>[...dialog.querySelectorAll(s)];
 const selectLang=(en,id)=>document.documentElement.lang==='id'?id:en;
 const trim=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
 const zones={
  bali:[0,0,W,H,'All Bali','Seluruh Bali'],south:[8,26,80,72,'South Bali','Bali Selatan'],core:[29,27,69,56,'Denpasar','Denpasar'],
  kuta:[10,40,34,67,'Kuta','Kuta'],north:[31,5.3,81,19,'North','Utara'],west:[1.1,5.5,39,33,'West','Barat'],east:[65,5.5,109,38,'East','Timur']
 };
 let api,view={x:W/2,y:H/2,z:10},scope,canvas,focus,zone,pointNow=null,prevTap=0,lastTap=null,dragged=false,searchIndex=-1;
 const pointers=new Map();
 const small=()=>matchMedia('(max-width:740px)').matches;
 const {min,max,hypot}=Math;
 function position(){
   if(!dialog.open||!canvas.clientWidth)return;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   const base=min(w/W,h/H);
   view.z=max(base*.85,min(view.z,114));
   const dx=w/view.z/2,dy=h/view.z/2;
   view.x=min(max(view.x,min(dx*.6,W/2)),max(W-dx*.6,W/2));
   view.y=min(max(view.y,min(dy*.6,H/2)),max(H-dy*.6,H/2));
   if(2*dx>W*1.03)view.x=W/2;
   if(2*dy>H*1.03)view.y=H/2;
   canvas.setAttribute('viewBox',[view.x-dx,view.y-dy,dx*2,dy*2].join(' '));
   q('.d-percent').textContent=Math.round(view.z/base*100)+'%';
 }
 function bounds(x,y,u,v,pad=10){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   const take=focus&&!q('.d-selection').hidden?Math.min(q('.d-selection').offsetHeight+24,h*.38):0;
   view.z=min((w-pad*2)/(u-x),(h-take-pad*2)/(v-y),58);
   view.x=(x+u)/2;view.y=(v+y)/2+take/2/view.z;
   position();
 }
 function zoneButtons(){
   for(const b of all('[data-zone]'))b.setAttribute('aria-pressed',String(b.dataset.zone===zone));
 }
 function region(k){
   clearHighlight();zone=k;zoneButtons();
   bounds(...zones[k].slice(0,4),k==='bali'?5:12);
   if(small()&&k==='core'){view.z=max(view.z,22);view.x=49.2;view.y=41;position()}
 }
 function goTo(item){
   if(!item)return;
   if(item.mode){
     const pts=item.nodes.map(n=>nodes[n.id]),x=pts.map(p=>p[0]),y=pts.map(p=>p[1]);
     bounds(min(...x)-2.7,min(...y)-2.1,max(...x)+2.7,max(...y)+2.1,19);
   }else{
     const [x,y]=nodes[item.id];
     view.z=max(27,min(view.z,64));view.x=x;
     view.y=y+max(0,(q('.d-selection').offsetHeight-35)*.5/view.z);
     position();
   }
 }
 function scale(f,cx,cy){
   const b=canvas.getBoundingClientRect(),oz=view.z;
   if(cx==null){cx=b.x+b.width/2;cy=b.y+b.height/2}
   view.z=max(.85*min(b.width/W,b.height/H),min(oz*f,114));
   view.x+=(cx-b.x-b.width/2)*(1/oz-1/view.z);
   view.y+=(cy-b.y-b.height/2)*(1/oz-1/view.z);
   zone=null;zoneButtons();position();
 }
 function clearHighlight(){
   focus=null;
   canvas.classList.remove('d-dim');
   all('.d-active').forEach(n=>n.classList.remove('d-active'));
   q('.d-ring')?.remove();q('.d-selection').hidden=true;
 }
 function highlight(p,zoom=true){
   if(!p||!p.mode&&!nodes[p.id]||p.mode==='bus')return;
   const {ico,E,badge,roundel}=api,t=selectLang;
   hideResults();q('.d-query').value='';clearHighlight();zone=null;zoneButtons();
   const box=q('.d-selection');
   focus=p;
   const stop=!p.mode,ls=stop?p.lines.filter(l=>l.mode!=='bus'):[p];
   let codes=ls.map(l=>l.code);
   const keys=new Set(ls.map(l=>l.id)),served=new Set(ls.flatMap(l=>l.stops));
   canvas.classList.add('d-dim');
   for(const el of all('[data-key]'))if(keys.has(el.dataset.key)||served.has(el.dataset.key))el.classList.add('d-active');
   if(stop){
     const [cx,cy]=nodes[p.id];
     const g=document.createElementNS('http://www.w3.org/2000/svg','circle');
     for(const [k,v] of Object.entries({cx,cy,r:.63,class:'d-ring',stroke:'#1268ed','stroke-width':.072,fill:'none','pointer-events':'none'}))g.setAttribute(k,v);
     canvas.appendChild(g);
   }
   const detail=stop?`<div class="d-route-list">${ls.map(l=>`<button data-line="${l.id}" title="${E(l.name)}" aria-label="${T.code(l,p)} · ${E(l.name)}">${roundel(l,p)}</button>`).join('')}</div>`:`<small>${p.stops.length} ${t('stops','titik')} · ${E(p.nodes[0].n)} – ${E(p.loop?p.nodes[0].n:p.nodes.at(-1).n)}</small>`;
   box.innerHTML=`<div class="d-summary">${stop?'':badge(p)}<div class="grow"><h3>${E(stop?p.n:p.name)}${stop?`<span class="d-grid">${grid[p.id]}</span>`:''}</h3>${detail}</div><button class="iconButton" data-do="clear" aria-label="${t('Close','Tutup')}">${ico('X')}</button></div>
     <div class="d-buttons"><button class="secondary" data-do="map">${ico('Map',17)}${t('Show on map','Lihat di peta')}</button>
     ${stop?`<button class="primary" data-do="to">${ico('Directions',17)}${t('Directions','Rute')}</button>`:`<button class="primary" data-do="first">${ico('Scan',17)}${t('Fit line','Lihat jalur')}</button>`}</div>`;
   box.hidden=false;
   if(zoom)goTo(p);
 }
 function hideResults(){
   q('.d-results').hidden=true;q('.d-query').setAttribute('aria-expanded','false');searchIndex=-1;
 }
 function results(search='',lineOnly=false){
   const {ico,E,badge}=api,t=selectLang;
   const key=trim(search),els=q('.d-results');
   const arr=[];
   for(const p of lineOnly?lines:[...lines,...stations]){
     const name=p.mode?p.name:p.n;
     const codes=p.mode?[p.code]:T.codes(p);
     const n=trim(name),c=codes.map(trim),alias=trim(p.aliases||'');
     const rank=!key?1:c.includes(key)?0:n===key?1:n.startsWith(key)?2:c.some(k=>k.startsWith(key))?3:n.includes(key)?4:alias.includes(key)?5:7;
     if(rank<7)arr.push({p,name,rank,codes});
   }
   arr.sort((a,b)=>a.rank-b.rank);
   els.innerHTML=arr.slice(0,key?26:27).map(({p,name,codes})=>`<button class="d-result" data-option="${p.id}">${p.mode?badge(p):ico(p.rail?'TramFront':'Ship',20)}<div class="grow"><b>${E(name)}</b><small>${p.mode?E(p.nodes[0].n)+' – '+E(p.loop?p.nodes[0].n:p.nodes.at(-1).n):codes.join(' · ')}</small></div>${p.mode?'':`<span class="d-grid">${grid[p.id]}</span>`}</button>`).join('')||`<p>${t('Try a rail station or a code like BA01.','Coba nama stasiun atau kode seperti BA01.')}</p>`;
   els.hidden=false;els.scrollTop=0;searchIndex=-1;q('.d-query').setAttribute('aria-expanded','true');
 }
 function action(k){
   const p=focus;
   switch(k){
    case 'close':dialog.close();break;
    case 'plus':scale(1.42);break;
    case 'minus':scale(1/1.42);break;
    case 'fit':if(focus)goTo(focus);else region('bali');break;
    case 'list':if(!q('.d-results').hidden)hideResults();else results('',true);break;
    case 'clear':clearHighlight();break;
    case 'first':goTo(p);break;
    case 'map':dialog.close();if(p.mode)api.selectLine(p);else api.selectPoint(p,true);break;
    case 'to':dialog.close();api.openDirections(null,p);break;
    case 'pdf':{
      const a=document.createElement('a'),buf=Uint8Array.from(atob(metroPdf),x=>x.charCodeAt(0));
      a.href=URL.createObjectURL(new Blob([buf],{type:'application/pdf'}));
      a.download='Bali Transit - Peta jaringan.pdf';dialog.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),12000);break;
    }
   }
 }
 function draw(){
   const {ico}=api,t=selectLang;
   dialog.innerHTML=`<header class="d-head">
     <div class="d-brand"><button class="iconButton" data-do="close" title="${t('Back to map','Kembali ke peta')}" aria-label="${t('Back to map','Kembali ke peta')}">${ico('ArrowLeft',22)}</button>
     <div><h2>${t('Rail diagram','Diagram kereta')}</h2><small>${t('Bali Transit · Not to scale','Bali Transit · Tidak berskala')}</small></div></div>
     <div class="d-search"><div class="find">${ico('Search',18)}<input class="d-query" type="search" aria-expanded="false" aria-controls="d-results" placeholder="${t('Find a station, code or line','Cari stasiun, kode, atau jalur')}" aria-label="${t('Find a station, code or line','Cari stasiun, kode, atau jalur')}" autocomplete="off"></div>
      <div class="d-results floating" id="d-results" hidden></div>
     </div>
     <button class="secondary" data-do="list" aria-label="${t('All lines','Semua jalur')}">${ico('List',18)}<span>${t('All lines','Semua jalur')}</span></button>
     <button class="primary" data-do="pdf" title="${t('Download map and index (PDF)','Unduh peta dan indeks (PDF)')}">${ico('Download',18)}<span>PDF</span></button>
   </header>
   <nav class="d-tabs" aria-label="${t('Zoom to a region','Perbesar wilayah')}">${Object.entries(zones).map(([k,row])=>`<button data-zone="${k}">${t(row[4],row[5])}</button>`).join('')}</nav>
   <div class="d-board" tabindex="0" aria-label="${t('Pan with arrows, zoom with plus or minus.','Geser dengan tombol panah, perbesar atau perkecil dengan tombol plus dan minus.')}">${svg}
      <div class="d-selection floating" hidden></div>
      <div class="d-zoom floating"><button data-do="plus" class="square" aria-label="${t('Zoom in','Perbesar')}">${ico('Plus',21)}</button><button data-do="fit" class="d-percent" title="${t('Fit to screen','Sesuaikan layar')}"></button><button data-do="minus" class="square" aria-label="${t('Zoom out','Perkecil')}">${ico('Minus',21)}</button></div>
   </div>
   <footer class="d-foot">${ico('CircleDot',15)} ${t('Select a station or line to explore it. Pinch or scroll to zoom.','Pilih stasiun atau jalur. Cubit atau gulir untuk memperbesar.')}<span>${t('Bus routes appear on the street map.','Rute bus tersedia di peta jalan.')}</span></footer>`;
   scope=q('.d-board');canvas=q('.d-board>svg');canvas.setAttribute('width','100%');canvas.setAttribute('height','100%');
   canvas.style.letterSpacing='normal';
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
     if(!pointers.has(e.pointerId))return;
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
     const k=pointNow.target.closest('[data-key]')?.dataset.key;
     if(k){highlight(T.L[k]||T.S[k],!T.L[k]||view.z<17);return}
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
     const {do:k,zone,option,line}=el.dataset;
     if(k)action(k);else if(zone)region(zone);else if(option||line)highlight(T.L[option||line]||T.S[option]);
   };
   dialog.onkeydown=e=>{
     if(e.key==='Escape'&&!q('.d-results').hidden){e.preventDefault();hideResults();q('.d-query').blur();return}
     if(e.target.tagName==='INPUT')return;
     const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
     if(d){view.x+=80*d[0]/view.z;view.y+=80*d[1]/view.z;position()}
     else if(e.key==='+')scale(1.35);else if(e.key==='-')scale(1/1.35);else if(e.key==='Home')region('bali');
     else if(e.key==='/')q('.d-query').focus();else return;
     e.preventDefault();
   };
 }
 function open(params,p){
    api=params;
    if(!canvas||dialog.lang!==api.language()){
      dialog.lang=api.language();draw();
    }
    pointers.clear();dialog.showModal();hideResults();q('.d-query').value='';
    scope.focus({preventScroll:true});region(small()?'core':'bali');if(p)highlight(p);
 }
 dialog.onclose=()=>{pointers.clear();focus=null};
 window.addEventListener('resize',()=>{if(dialog.open){if(zone)region(zone);else position()}});
 return {open};
})();
