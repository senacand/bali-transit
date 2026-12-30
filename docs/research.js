'use strict';
const Research=(()=>{
  const tabs={network:'Design',homes:'Homes',work:'Work',schools:'School',rail:'Rail or bus?',sources:'Sources'};
  const sources={
    bps:['BPS · Sarbagita Commuter Survey 2023','https://www.bps.go.id/id/publication/2024/04/02/00111d1f245ec1f724f646de/statistik-komuter-sarbagita-hasil-survei-komuter-sarbagita-2023.html'],
    prov:['Bali Provincial Profile 2025','https://cloud-ng.baliprov.go.id/landing-baliprov/2026/11/buku-profil-daerah-provinsi-bali-tahun-2025.pdf#page=55'],
    den:['Denpasar city plan 2025–29','https://www.denut.denpasarkota.go.id/public/uploads/download/download_261102110211_rpjmd-semesta-berencana-kota-denpasar-tahun-2025-2029.pdf#page=102'],
    north:['Kuta Utara in Figures 2025','https://diskominfo.badungkab.go.id/storage/diskominfo/file/dda-kecamatan-kuta-utara-2025-fin-20260115103728-JMcc4.pdf#page=54'],
    kuta:['Kuta in Figures 2025','https://badungkab.bps.go.id/id/publication/2025/09/26/15f038e4ba9832297a34e560/kecamatan-kuta-dalam-angka-2025.html'],
    bule:['Buleleng district tables 2024','https://jdih.bulelengkab.go.id/uploads/produk_hukum/2025_pd_5108_008.pdf#page=103'],
    gian:['Gianyar local plan · Table 2.10','https://aset5.gianyarkab.go.id/jdih_gianyar/2025/8/22/2025pb5104022_lampiran.pdf#page=64'],
    hotels:['BPS · Kuta District in Figures 2024','https://badungkab.bps.go.id/en/publication/2024/09/26/06df8435b44bc99f4ddb7900/kuta-district-in-figures-2024.html'],
    itdc:['ITDC · The Nusa Dua, May 2026','https://www.itdc.co.id/press-release/the-nusa-dua-jadi-benchmark-nasional-pengembangan-kawasan-pariwisata-berkelanjutan-20260507094149'],
    market:['Pasar Badung, Denpasar City Council','https://www.dprd.denpasarkota.go.id/sejukmu/baca/pasar-badung-12'],
    ngoerah:['Health Ministry · RSUP Prof. Ngoerah','https://keslan.kemkes.go.id/Wisatamedis/detail/13'],
    renon:['Provincial offices at Renon','https://dpmptsp.baliprov.go.id/kedudukan-dan-alamat'],
    denedu:['BPS · Denpasar in Figures 2026','https://denpasarkota.bps.go.id/id/publication/2026/02/27/401617e32a8661f1226d3139/kota-denpasar-dalam-angka-2026.html'],
    edu:['National school reference directory','https://referensi.data.kemendikdasmen.go.id/'],
    ud:['Udayana campus map','https://fmipa.unud.ac.id/pages/campus-map'],
    undi:['Undiksha campus locations','https://ptm.undiksha.ac.id/lokasi-kampus/'],
    sbus:['Denpasar school bus study, 2020','https://ojs.unud.ac.id/index.php/jmat/article/download/65629/36939#page=4'],
    bbus:['Buleleng school transport service','https://dishub.bulelengkab.go.id/informasi/detail/berita/26_dishub-buleleng-laksanakan-layanan-antar-jemput-pelajar-dengan-bus-sekolah'],
    plan:['Bali planning office · Article 20','https://tarubali.baliprov.go.id/index.php/masa-depan-mobilitas-rencana-sistem-jaringan-kereta-api-di-provinsi-bali'],
    kplan:['Kuta spatial plan · pp. 21–24','https://itr.badungkab.go.id/storage/document/rdtr/perbub-rdtr-kuta.pdf#page=21'],
    singplan:['Singaraja plan · Articles 19–21','https://putr.bulelengkab.go.id/informasi/download/80_perda-5-tahun-2021-rdtr-kota-singaraja.pdf#page=24'],
    bus:['Province · Trans Metro Dewata, 2025','https://www.baliprov.go.id/web/terapkan-gotong-royong-pembiayaan-aktifkan-tmd-gubernur-koster-berhasil-efisiensi-anggaran-hingga-rp-30-m/'],
    study:['Pesiapan–Kuta corridor study, 2023','https://journal.unej.ac.id/BerkalaFSTPT/article/download/628/323#page=5'],
    port:['Bali Provincial Profile · Sea transport','https://cloud-ng.baliprov.go.id/landing-baliprov/2026/11/buku-profil-daerah-provinsi-bali-tahun-2025.pdf#page=181'],
    air:['2025 airport traffic, via ANTARA','https://m.antaranews.com/amp/berita/5348073/penumpang-internasional-bandara-ngurah-rai-2025-capai-63-persen'],
    sanur:['Bali transport agency · Sanur harbour','https://dishub.baliprov.go.id/kadishub-provinsi-bali-dampingi-gubernur-bali-tinjau-kawasan-pelabuhan-sanur'],
    topo:['National roads agency · Bedugul crossing','https://binamarga.pu.go.id/berita/demi-kenyamanan-bina-marga-ingin-shortcut-di-area-bedugul'],
    heritage:['UNESCO · Bali cultural landscape maps','https://whc.unesco.org/en/list/1194/maps/'],
    nyepi:['Bali · Nyepi 2026 guidance','https://kesbangpol.baliprov.go.id/seruan-bersama-tentang-pelaksanaan-hari-suci-nyepi-tahun-baru-caka-1948-tahun-2026/'],
    japan:['Tokyo Metro · Integrated Report 2025','https://www.tokyometro.jp/lang_en/corporate/ir/library/integrated_report/pdf/2025.pdf#page=9'],
    toei:['Toei Subway','https://www.kotsu.metro.tokyo.jp/about/service/subway.html'],
    tbus:['Toei Bus','https://www.kotsu.metro.tokyo.jp/about/service/bus.html'],
    worldpop:['WorldPop · Indonesia 2025, R2025A v1','https://hub.worldpop.org/geodata/summary?id=73823'],
    big:['BIG boundaries via dmxsan','https://huggingface.co/datasets/dmxsan/indonesia-admin-boundaries/tree/main/processed-data/high-detail/04-subdistricts/Bali'],
    osm:['© OpenStreetMap contributors','https://www.openstreetmap.org/copyright'],
    osmdata:['Geofabrik · Nusa Tenggara extract','https://download.geofabrik.de/asia/indonesia/nusa-tenggara/'],
    ne:['Natural Earth','https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/'],
    topo2:['Mapzen Terrain Tiles on AWS','https://registry.opendata.aws/terrain-tiles/'],
    mapzen:['Terrain attribution','https://github.com/tilezen/joerd/blob/master/docs/attribution.md'],
    odbl:['Open Database License 1.0','https://opendatacommons.org/licenses/odbl/1-0/'],
    by:['Creative Commons Attribution 4.0','https://creativecommons.org/licenses/by/4.0/'],
    fonts:['Google Fonts','https://github.com/google/fonts/tree/main/ofl'],
    lucide:['Lucide','https://lucide.dev/license']
  };
  const flows=[['Denpasar','Badung',75717,13620],['Denpasar','Gianyar',5312,0],['Denpasar','Tabanan',1181,0],['Denpasar','Other',623,0],['Badung','Denpasar',32821,17880],['Badung','Gianyar',5042,1651],['Badung','Tabanan',2327,224],['Badung','Other',545,0],['Tabanan','Badung',34674,4152],['Tabanan','Denpasar',13695,5165],['Tabanan','Gianyar',3188,532],['Tabanan','Other',1209,75],['Gianyar','Denpasar',22479,11055],['Gianyar','Badung',13346,1544],['Gianyar','Tabanan',476,0],['Gianyar','Other',5026,696]];
  const link=(id,n)=>`<a href="${sources[id][1]}" target="_blank" rel="noopener noreferrer">${n||sources[id][0]}</a>`;
  function content(tab,part,{act,badge,ico,iconBtn,num}){
    const method=`<p class="caption">Catchments measure straight-line proximity to a proposed stop. They do not estimate passenger demand, access along footpaths or who would use the service.</p>`;
    const source=(...ids)=>`<p class="caption">${ids.map(k=>link(k)).join(' · ')}</p>`;
    const links=(...ids)=>`<div class="lineStrip">${ids.map(id=>`<button ${act('line',id)}>${badge(T.L[id],'smallBadge')}${T.L[id].name}</button>`).join('')}</div>`;
    const go=(txt,id)=>`<button class="primary switchView" ${act('layer',id)}>${ico('Layers',17)}${txt}</button>`;
    const trytrip=(id,title)=>`<button class="textBtn" ${act('quick',id)}>${ico('Directions',18)}${title}</button>`;
    const stats=arr=>`<div class="statGrid">${arr.map(([x,y])=>`<div><b>${x}</b><small>${y}</small></div>`).join('')}</div>`;
    const table=(cols,rows)=>`<table><thead><tr>${cols.map(n=>`<th>${n}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(n=>`<td>${n}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const students=part==='study',col=students?3:2;
    const visible=flows.filter(r=>r[1]!=='Other'&&r[col]>0).sort((a,b)=>b[col]-a[col]).slice(0,7);
    const topFlow=visible[0][col];
    const d=T.access.districts;
    const dps=Object.entries(d).filter(([k])=>k.startsWith('Denpasar ')).reduce((p,[k,a])=>p.map((v,j)=>v+a[j]),[0,0,0]);
    const pct=(a,b)=>(a/b*100).toFixed(1)+'%';
    let html='';
    if(tab==='network')html=`<div class="kicker">Bali · A fictional weekday in WITA</div>
    <h2>What would a railway for everyday Bali look like?</h2>
    <p>Start with where people change trains. Someone coming from Tabanan should be able to turn south at Mengwi for a shift in Kuta. A student from Gianyar should reach Kamboja without going through the airport. Those trips shaped the network.</p>
    ${stats([[T.lines.filter(l=>l.mode==='metro'||l.mode==='rail').length,'metro and regional lines'],[T.stations.filter(p=>p.rail).length,'distinct rail stations'],[num(T.stations.length),'stops across all modes']])}
    <h3>A grid in the south</h3>
    <p>Puputan Badung connects the civic centre to regional trains. The orbital line crosses Ubung, Kesiman, Sumerta, Udayana and Padangsambian, so a change of direction rarely requires a detour downtown. The northern and western crosstown lines give neighbourhoods their own direct services.</p>
    ${links('M5','M11','M12')}
    <h3>Three paths out of the airport</h3>
    <p>Take BA inland for Sanglah and Denpasar, PK to Legian or Jimbaran, or a through regional train to Ubud. A toll-road express bus reaches Nusa Dua. The airport handled about 24.1 million passenger movements in 2025, counting arrivals and departures separately.</p>
    ${links('M1','M3','R6','B25')}${source('air','kplan')}
    <h3>Small towns get a timetable they can remember</h3>
    <p>Hourly trains link the northwest and northeast coasts. A faster service links the Java ferry with Negara, Tabanan and Denpasar. JM makes the extra village stops. The provincial profile reports over seven million passenger arrivals in Gilimanuk during 2025. Only a portion would be potential train users.</p>
    ${links('R1','R4','R5','R9')}${source('port','plan')}
    <h3>Singaraja deserves its own network</h3>
    <p>The Buleleng local and a light metro connect schools, markets, both Undiksha campuses and nearby coastal towns. The fast southern train is the most ambitious idea. It assumes an approximately 30 km base tunnel from Sukasada to Luwus. A surface bus serves Bedugul above it.</p>
    ${links('M13','R2','R8','B27')}${trytrip('sing,pup','Test the Singaraja commute')}
    <div class="fact"><b>What is real?</b> The towns, geographic data and cited travel patterns. All transit lines, stop positions, service times and vehicles are this design. Bali’s spatial plan identifies several related corridors. This alternative takes a more direct northern route. It has no official status.</div>
    <p>The alignment would need village and customary-community consultation, protected landscapes and subak irrigation mapped at site scale, seismic and groundwater studies, safe exits and accessible station entrances. The north tunnel, the Benoa crossing and the national park approach are especially uncertain.</p>
    ${source('plan','singplan','topo','heritage')}
    <h3>Reading the map</h3><p>Solid lines are metros. White ticks identify regional trains, fine dashes show local buses and longer blue dashes mark boats. Dark rings indicate rail or ferry transfers. Zoom in for individual stops. Each moving vehicle uses its line color. Trains face forward, buses appear from the side, and anchors mark boats. Select one for its next arrivals.</p>
    <p>The two letters on each rail symbol identify the line. The number identifies the station along that line, in both directions. Search for <b>BA01</b> or <b>PK18</b> and both take you to Bandara I Gusti Ngurah Rai. Buses retain route numbers.</p>
    <p>Use the simulation clock to change speed or time. The map draws a sample of vehicles when symbols would overlap. The underlying departures continue to run. Select <b>All Bali</b> for the island and <b>Layers</b> for residents, workplaces or schools.</p>`;
    if(tab==='homes')html=`<div class="kicker">Residential geography</div><h2>Where people live</h2>
    <p>Bali’s 2025 provincial profile puts Denpasar at about 762,500 residents and 6,066 people/km², with Gianyar and Badung each close to 1,450/km². Buleleng has more people than Denpasar across a much larger area. The town of Singaraja is a concentration within it.</p>
    ${go('Explore the population grid','population,bali')}
    <p>At village scale, Dalung and Kerobokan Kaja held 53.4% of Kuta Utara’s registered residents in the second half of 2024. Inland routes also serve Sesetan, Pemogan, Pedungan and Panjer, which together accounted for 122,886 residents in Denpasar’s 2024 register.</p>
    ${links('M9','M11','M4','M7')}${source('prov','north','den','bule')}
    <h3>How many people live near service?</h3>
    ${stats([[pct(T.access.railAny,T.access.people),'within 800 m of rail'],[pct(T.access.total,T.access.people),'within range of any mode'],[pct(dps[2],dps[0]),'within range in Denpasar']])}
    ${table(['Area','Rail only','With bus & boat'],[['Bali', [T.access.people,T.access.railAny,T.access.total]],['Denpasar city',dps],...['Kuta','Kuta Utara','Kuta Selatan','Buleleng','Ubud','Tabanan','Gianyar'].map(n=>[n+' district',d[n]])].map(([n,[all,r,t]])=>[n,pct(r,all),pct(t,all)]))}
    ${method}
    <p>Results use roughly 100 m cells from the 2025 WorldPop Indonesia model. Count each populated cell centre on Bali’s islands once within 800 m of a train station or boat landing, or 400 m of a bus stop. The grid totals about ${(T.access.people/1e6).toFixed(2)} million people, separate from the official projection of 4.46 million. For the heat map only, the cells are grouped six by six, roughly 550 m square.</p>
    <p>Tap a district to see its local 2024 register, source and estimated reach. The 57 local counts refer to different half-years. For comparable densities the denominator is each district’s geodesic area in the June 2026 BIG dataset. Local publications may use different boundaries.</p>
    ${source('worldpop','big')}
    <h3>Filling rural gaps</h3><p>The first 64 feeders and rail routes put 45.1% of the population grid in range. After adding 34 feeders and four northern rail stops and adjusting entrances, coverage reaches 54.4%. That puts about 423,000 more people in range by this measure. They include a bus from Tembuku to Bangli station and a northern route from Kintamani to Kubutambahan.</p>${links('B65','B72','B73','B74')}
    <h3>Why the two measures differ</h3>
    <p>People can walk farther along a pleasant street, yet an uncrossable road or river can put even a nearby station out of reach. A real study would rerun this test on continuous sidewalks, safe crossings and station entrances.</p>`;
    if(tab==='work')html=`<div class="kicker">BPS · Sarbagita 2023</div><h2>Badung is a major destination for workers</h2>
    <p>Among commuters crossing city or regency lines, 123,737 went to work in Badung and 68,995 in Denpasar. The leading destination for education was Denpasar. That reversal is one reason trains run frequently in both directions.</p>
    ${stats([['274,255','cross-boundary commuters'],['217,661','going to work'],['56,594','going to school, college or courses']])}
    <div class="splitTabs"><button ${act('flow','work')} class="${!students?'active':''}">Work</button><button ${act('flow','study')} class="${students?'active':''}">Education</button></div>
    <div id="flowCards">${visible.map(r=>`<div class="flow"><span>${r[0]} to ${r[1]}</span><div><i style="width:${r[col]/topFlow*100}%"></i></div><strong>${num(r[col])}</strong></div>`).join('')}</div>
    <p class="caption">Largest seven estimated flows within the four survey jurisdictions. Counts refer to individual people. The survey covered residents aged 5+ returning within 24 hours. Figures exclude tourists. Smaller estimates are less precise. ${link('bps','BPS tables 69–76')}.</p>
    <h3>Go south before downtown</h3><p>Tabanan sent 34,674 workers to Badung against 13,695 to Denpasar. TK carries passengers through Mengwi and Dalung to Simpang Imam Bonjol and Kuta. TG serves Denpasar and continues into Gianyar, avoiding a forced transfer for journeys across the city.</p>
    ${links('M6','R10')}${trytrip('pesi,spk','Try Pesiapan to Sentral Parkir Kuta')}
    <p>Most regular travellers stayed within their home jurisdiction. That was 1,157,867 of 1,432,122, or 80.8%. These local trips make short, frequent services important. Among cross-boundary commuters, 73% left home between 06:00 and 08:59. Another 13.4% arrived home at 20:00 or later, a case for later shift connections.</p>
    <h3>Where the jobs are</h3>
    <p>Kuta, Legian and Seminyak accounted for 353 of 375 hotels in Kuta district in 2023. ITDC estimated about 21,000 workers in The Nusa Dua in 2026. The map also connects Renon’s offices, Pasar Badung, Sanglah hospital, Sempidi and Benoa Port.</p>
    ${go('Show workplace locations','work,south')}
    <p class="caption">Workplace symbols identify a selection of mapped hotels, markets, offices, shops, transport facilities and hospitals. Points have no employee weighting. The commuter survey only identifies the destination regency or city, so station choices use local anchors as well.</p>
    ${source('hotels','itdc','market','ngoerah','renon','bps')}`;
    if(tab==='schools')html=`<div class="kicker">Schools and universities</div><h2>Start at the school gate</h2>
    <p>Denpasar recorded 77,990 secondary enrolments in the first semester of 2025/26. The north had the most overall, while the east held 36% of the city’s vocational pupils. A line built only for beach destinations would miss those patterns.</p>
    ${table(['Denpasar','Junior SMP','Senior SMA','Vocational SMK'],[['North','11,204','6,006','6,322'],['South','10,460','6,124','5,363'],['East','7,079','2,457','8,061'],['West','8,019','4,342','2,553']])}
    <p class="caption">School locations, including public and private schools. Separate madrasah series excluded. ${link('denedu','BPS tables 4.1.5, 4.1.7 and 4.1.8')}.</p>
    ${go('Explore schools on the map','schools,den')}
    <h3>Four places to change how pupils travel</h3>
    <p><b>Kamboja.</b> A station near the GOR and Jalan Kamboja serves SMAN 1, Saraswati and Dwijendra schools. A bus from Antasura reaches the Ratna vocational cluster on the way.</p>
    <p><b>Sidakarya and Batubulan.</b> Put entrances on the school side of Jalan Pendidikan and near the three Sukawati vocational schools. Use sheltered waiting areas, staffed crossings and space for pupils away from moving traffic.</p>
    <p><b>Jimbaran.</b> Students can reach both Udayana and Politeknik Negeri Bali directly on PK and BN. B21 distributes passengers between teaching buildings. The Sudirman campus has its own stop in Denpasar.</p>
    <p><b>Singaraja.</b> SK serves both Undiksha campuses. B31 builds on the local practice of taking pupils between Sukasada and Penarukan with assistance at crossings.</p>
    ${links('M7','M13','B12','B21','B31')}
    <h3>Beyond the office peak</h3>
    <p>The BPS survey found 37,251 tertiary students among 56,594 cross-boundary learners. A Denpasar school transport study documented departures before 06:00 and staggered dismissals from late morning. School routes retain service at midday, including B12, B14 and B16.</p>
    <p class="caption">The school layer combines a deliberately selected set of 105 ministry records with OpenStreetMap school and campus sites. Selected schools include a link to their official record. Of those 105 selected locations, 85 are within 400 m of a proposed stop and all 105 within 800 m, measured in a straight line. This sample is not representative of all schools. A location can mark the grounds instead of an entrance.</p>
    ${source('edu','sbus','bbus','ud','undi','bps')}`;
    if(tab==='rail')html=`<div class="kicker">A generous budget, finite travel time</div><h2>When would a train beat a feeder?</h2>
    <p>Use rail for continuous corridors with several destinations, or where a river, congestion or an awkward transfer makes surface travel slow. Give buses the remaining short trips to school gates, hotel entrances and villages. At a local stop, walking down to a platform can take longer than the surface ride.</p>
    <p>Tokyo combines nine Tokyo Metro lines and four Toei subway lines with extensive suburban rail. Through-running lets some passengers stay aboard across the urban boundary. Toei buses alone averaged about 632,000 daily passengers in FY2024.</p>
    ${source('japan','toei','tbus')}
    <h3>What changed after testing</h3>
    ${table(['Sample journey','First draft','Revised'],[['Pasar Dalung to Ubung','25 min','7 min'],['Seminyak to Udayana Sudirman','28 min','14 min'],['Bandara to Uluwatu','59 min','31 min'],['Keramas to Pelabuhan Sanur','47 min','24 min']])}
    <p class="caption">Model comparison of two alternative designs. Each value averages the suggested itinerary at 30 departure times, every two minutes from 07:00 through 07:58. Includes simulated initial waits, transfers and any modelled walks. These station-to-station examples compare proposals. They do not measure travel today.</p>
    ${links('M11','M12','M3','R11')}
    <p>A separate airport–Nusa Dua tunnel improved one test by only about five minutes. Instead, B25 uses the existing toll-road corridor with the PK and BN interchange as an alternative. The west-side Kuta buses keep stops close to hotels while PK carries longer trips.</p>
    ${trytrip('dps,nusa','Compare trips to Nusa Dua')}
    <h3>Would a bullet train make sense?</h3>
    <p>Regular regional expresses are the better first choice. On the longer lines, adding departures can save more total time than raising top speed. Going from hourly to half-hourly saves 15 minutes of waiting on average for passengers arriving at random.</p>
    ${table(['Ride to Puputan','Distance','Base train','250 km/h test'],[['Gilimanuk','109 km','63 min','51 min'],['Singaraja','64 km','38 min','30 min']])}
    <p>The faster test raises every segment cap to 250 km/h, including approaches. It holds stops, 0.85 m/s² acceleration and braking, dwell and a 10% running margin constant. This generous calculation ignores curvature and gradients. It saves around 12 and 8 minutes respectively, before any transfer or waiting.</p>
    <p>EG and ES therefore use trains capped at 160 km/h, with lower limits on short segments. Trains from Singaraja assume a long base tunnel and separate passing capacity. Sarbagita’s survey did not measure Buleleng residents’ commutes. The north link is a way to open up choices, with uncertain demand.</p>
    ${links('R1','R2','R10')}${source('singplan','plan','study')}`;
    if(tab==='sources')html=`<div class="kicker">Data and assumptions</div><h2>How the concept was built</h2>
    <p>This is an independent thought experiment. Routes and times are invented. The sources below support residential geography and likely destinations. The service model is a design choice.</p>
    <div class="actions"><button class="secondary" ${act('export','network.geojson')}>${ico('Download',17)}Network GeoJSON</button><button class="secondary" ${act('export','lines.csv')}>${ico('Download',17)}Line data</button><button class="secondary" ${act('export','stops.csv')}>${ico('Download',17)}Stop list</button><button class="secondary" ${act('export','flows.csv')}>${ico('Download',17)}Commuter flows</button></div>
    <h3>Operation and routing</h3>
    <p>All times use WITA, UTC+8. The clock starts at local Bali time and runs at 1× unless reduced motion is enabled. Leave now always uses Bali time. Select Morning rush on the clock for a 07:30 simulation at 5×. The example weekday repeats. Peak origin departures run 06:00–09:00 and 15:00–19:00. Regional and village service starts around 05:00. Only selected routes run overnight. Boats are daylight services. Nyepi and disruptions are outside this model.</p>
    <p>Each segment has acceleration, cruising and braking with an allowance for variation. Trains stop for 26–55 seconds. Bus stops take 18–30 seconds. The model assumes reserved lanes or priority, including two-way transit permission where required. Stop symbols represent boarding areas in both directions. Alignments are indicative. Engineering and land requirements remain open.</p>
    <p>The planner checks scheduled departures, including transfers and connections after midnight. Rail transfers allow 2½–3½ minutes, bus transfers about two minutes and boat changes eight. A short walk may count toward the transfer. Walks use 1.23 m/s along connected streets and paths from OpenStreetMap. Each endpoint links to the nearest mapped way within 280 m. If no connected walk is available, a brown dotted estimate uses 1.24 times the direct distance. The search limits access walks to 4.6 km. Choose Stops to set a boarding or arrival stop and enter your own walking time. Arrive by checks for the latest feasible start in whole minutes, including connections on the previous day. Suggested trips balance arrival time with fewer transfers and less walking. Crowding, individual entrance locations, fares, weather and delays are outside the model.</p>
    <h3>References</h3>
    ${[['People and travel',['bps','prov','den','north','kuta','bule','gian','worldpop','big']],['Work, education and civic destinations',['hotels','itdc','market','ngoerah','renon','denedu','edu','ud','undi','sbus','bbus']],['Regional planning and transport',['plan','kplan','singplan','bus','study','port','air','sanur','topo','heritage','nyepi']],['Tokyo comparison',['japan','toei','tbus']]].map(([title,ids])=>`<details><summary>${title}</summary><ul>${ids.map(id=>`<li>${link(id)}</li>`).join('')}</ul></details>`).join('')}
    <h3>Map credits</h3>
    <p class="caption">Streets, land use, shoreline, points of interest and bus paths from ${link('osm')}, via the ${link('osmdata')} dated 29 December 2026. The downloadable transit database and derived OSM data are offered under the ${link('odbl')}. Neighbouring coasts from ${link('ne')}. Relief derived from ${link('topo2')}, accessed 30 December 2026. Global GMTED2010 and SRTM terrain courtesy of the US Geological Survey, ETOPO1 courtesy of NOAA. ${link('mapzen')}.</p>
    <p class="caption">Population from Bondarenko et al. (2025), University of Southampton, ${link('worldpop')}, DOI 10.5258/SOTON/WP00839. Alpha estimates clipped to Bali, rounded and aggregated. ${link('by')} and ODbL where applicable. Boundaries © Badan Informasi Geospasial, June 2026, via ${link('big')}, simplified and indicative. Local registers are linked in district details.</p>
    <p class="caption">Icons from ${link('lucide')}. Inter and Plus Jakarta Sans from ${link('fonts')}. Header illustration generated with OpenAI image generation. All map drawing, search, saved stops and routing run on this device. Location is optional.</p>`;
    return `<div class="modalHead"><div class="brand"><img src="icon.svg" alt=""><h2 id="modalTitle">Why these lines?</h2></div>${iconBtn('X','Close network research','closeModal')}</div>
      <nav class="modalTabs" aria-label="Network research">${Object.entries(tabs).map(([k,v])=>`<button ${act('research',k)} class="${k===tab?'active':''}">${v}</button>`).join('')}</nav>
      <article class="scroller article">${html}</article>`;
  }
  function exportFile(file){
    const el=document.createElement('a');
    let content=window.filesForExport?.[file];
    if(file==='flows.csv')content='home,destination,workers,learners\n'+flows.map(row=>row.join(',')).join('\n');
    let url;
    if(content)url=URL.createObjectURL(new Blob([content],{type:file.endsWith('csv')?'text/csv':'application/geo+json'}));
    el.href=url||file;el.download='Bali-Transit-'+file;document.body.append(el);el.click();el.remove();
    if(url)setTimeout(()=>URL.revokeObjectURL(url),6000);
  }
  return {content,exportFile};
})();
