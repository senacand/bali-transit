'use strict';
const Locale=(()=>{
 const dictionary=new Map(Object.entries(self.articlesID||{}));
 // Only rider-facing train labels use a qualifier. Keep names and station codes intact.
 const serviceLabel=l=>l.mode==='rail'||l.mode==='metro'?l.name+' Line':l.name;
 const aliases=new Map();
 for(const l of T.lines){
   if(self.lineCopyID?.[l.id])dictionary.set(l.reason,lineCopyID[l.id]);
   const label=serviceLabel(l);
   if(label===l.name)continue;
   const local='Jalur '+l.name;
   dictionary.set(label,local);
   aliases.set(l,[l.aliases,label,local,l.code+' '+label,l.code+' '+local].join(' '));
 }
 const searchAliases=p=>aliases.get(p)||p.aliases||'';
 const entries=`
Filter departures|Saring keberangkatan
Previous departure|Keberangkatan sebelumnya
Next departure|Keberangkatan berikutnya
Departures at this stop|Keberangkatan di sini
Board here|Naik di sini
Last stop|Tujuan akhir
Previous stops|Perhentian sebelumnya
Timetable|Jadwal
Next available|Jadwal terdekat
From|Dari
Tomorrow|Besok
Yesterday|Kemarin
Departed|Sudah berangkat
Arrived|Sudah tiba
Recent trips|Riwayat perjalanan
Clear all|Hapus semua
Remove trip|Hapus perjalanan
Boat|Kapal
Fast boat|Kapal cepat
Regional rail|Kereta regional
from|dari
Details|Rincian
Next here|Berikutnya
At stop|Sudah tiba
Boarding|Naik sekarang
Not yet departed|Belum berangkat
This vehicle has not left its first stop yet.|Kendaraan belum berangkat dari perhentian pertama.
Show the next vehicle on the map|Lihat kendaraan berikutnya di peta
Bali Transit · Interactive network concept|Bali Transit · Konsep jaringan interaktif
Interactive map of Bali. Use the arrow keys to pan, plus and minus to zoom, Home for the whole island, Enter to drop a pin.|Peta interaktif Bali. Geser dengan tombol panah, ubah skala dengan plus dan minus, tekan Home untuk seluruh Bali dan Enter untuk menandai lokasi.
South Bali|Bali Selatan
All Bali|Seluruh Bali
East Bali|Bali Timur
Nusa Islands|Kepulauan Nusa
Zoom to a region|Perbesar wilayah
Map layers|Lapisan peta
Layers|Lapisan
Pause simulation|Jeda simulasi
Play simulation|Mulai simulasi
Simulation|Simulasi
Simulation clock and time settings|Jam simulasi dan pengaturan waktu
Change simulation speed|Ubah kecepatan simulasi
Fit to map|Sesuaikan peta
Fit selection or network|Lihat area pilihan atau seluruh jaringan
Use my location|Gunakan lokasi saya
Zoom in|Perbesar
Zoom out|Perkecil
Map sources|Sumber peta
Map data|Data peta
Open network|Buka jaringan
Search Bali Transit|Cari di Bali Transit
Directions|Rute
Bali Transit explorer|Jelajahi Bali Transit
Expand or collapse panel|Buka atau tutup panel
Collapse sidebar|Tutup panel samping
Street data needs a current browser with gzip support. Please try an updated version of Chrome, Edge, Firefox or Safari.|Data jalan memerlukan peramban dengan dukungan gzip. Gunakan versi terbaru Chrome, Edge, Firefox, atau Safari.
Back|Kembali
Close|Tutup
All|Semua
Regional|Regional
Ferry|Kapal
Library|Perpustakaan
Fuel station|SPBU
Clinic|Klinik
Community hall|Balai warga
City|Kota
Island|Pulau
Coordinates|Koordinat
Hamlet|Dusun
District|Kecamatan
Neighbourhood|Lingkungan
Town|Kota
Café|Kafe
Restaurant|Restoran
Place of worship|Tempat ibadah
Accommodation|Penginapan
School|Sekolah
University|Perguruan tinggi
Market|Pasar
Shopping centre|Pusat perbelanjaan
Hospital|Rumah sakit
Landmark|Tengara
Workplace|Tempat kerja
Ferry terminal|Pelabuhan
Airport|Bandara
Bus terminal|Terminal bus
Mountain|Gunung
Shop|Toko
Village|Desa
Street|Jalan
Beach|Pantai
Park|Taman
Stadium|Stadion
Map pin|Pin peta
Current location|Lokasi saat ini
Your location|Lokasi Anda
My location|Lokasi saya
Station|Stasiun
Bus stop|Halte bus
Metro line|Jalur metro
Regional line|Jalur regional
Ferry line|Lintasan kapal
Bus line|Rute bus
Place|Tempat
Remove from saved|Hapus dari daftar
Removed from saved|Dihapus dari daftar
Saved on this device|Disimpan di perangkat ini
Saved for this session|Disimpan selama sesi ini
Map tools|Menu peta
Lines|Jalur
Saved|Tersimpan
Bali Transit, return to South Bali|Bali Transit, kembali ke Bali Selatan
Network concept|Konsep jaringan
Search stops, lines or places|Cari halte, jalur, atau tempat
Network research|Kajian jaringan
Search|Cari
Why these lines?|Mengapa jalur ini?
Methodology · Why these lines?|Metodologi · Mengapa jalur ini?
Data & sources|Data & sumber
Line data|Data jalur
Closed|Tutup
Filter map and lines|Saring peta dan jalur
Frequency|Jeda
Fictional weekday frequencies at the origin. Times change with the simulation clock.|Jeda keberangkatan dari titik awal pada hari kerja simulasi. Waktu mengikuti jam simulasi.
Stops|Perhentian
Length|Panjang
End to end|Waktu tempuh
Show line|Lihat jalur
Plan trip|Cari rute
Service pattern|Pola layanan
Simulated weekday|Simulasi hari kerja
No departures now|Belum ada keberangkatan
Clockwise|Searah jarum jam
Counterclockwise|Berlawanan arah jarum jam
Ride time|Durasi
Start|Awal
Start here|Mulai di sini
Next departures|Jadwal berikutnya
Simulation · WITA|Simulasi · WITA
Nearby|Di sekitar
Straight-line distance|Jarak lurus
How this is counted|Cara menghitungnya
Approximate village centre using the population grid.|Perkiraan pusat desa berdasarkan sebaran penduduk.
Official school record|Data resmi sekolah
Closest stops|Terdekat
Walking distance|Jarak jalan kaki
Distances follow mapped paths where available. Check entrances, access and crossings locally.|Jarak mengikuti jalan yang dipetakan jika tersedia. Periksa pintu masuk, akses, dan penyeberangan di lokasi.
Trip complete|Perjalanan selesai
Completed stops|Perhentian yang dilalui
Stops ahead|Perhentian berikutnya
Simulated arrival|Simulasi kedatangan
Simulated service|Simulasi layanan
View line|Lihat jalur
Find vehicle|Cari kendaraan
Saved places & lines|Tempat dan jalur tersimpan
Keep your stops handy|Simpan perhentian favorit
Use the bookmark on a stop, place or line to save it on this device.|Ketuk ikon penanda pada halte, stasiun, tempat, atau jalur untuk menyimpannya di perangkat ini.
Explore lines|Jelajahi jalur
Recently viewed|Baru dilihat
Clear search|Hapus pencarian
Choose on map|Pilih di peta
Search by name or station code, or paste coordinates such as|Cari nama atau kode stasiun, atau tempel koordinat seperti
Saved & suggested|Tersimpan & rekomendasi
Popular stops|Perhentian populer
No matches|Tidak ada hasil
Try a banjar, village, school or station number. You can also paste latitude and longitude or choose a point on the map.|Coba nama banjar, desa, sekolah, atau nomor stasiun. Anda juga bisa menempelkan koordinat lintang dan bujur atau memilih titik di peta.
Starting point|Titik awal
Destination|Tujuan
Clear starting point|Hapus titik awal
Clear destination|Hapus tujuan
Edit|Ubah
Reverse origin and destination|Tukar titik awal dan tujuan
Set departure time|Atur jam keberangkatan
Departure or arrival time|Waktu berangkat atau tiba
Trip time|Waktu perjalanan
Arrive by|Tiba sebelum
Arrives on time|Tiba tepat waktu
Arrives the previous day|Tiba sehari sebelumnya
Leave the previous day|Berangkat sehari sebelumnya
Start the previous day to make this connection.|Berangkat sehari sebelumnya untuk mengejar jadwal ini.
Rail only|Kereta saja
My stops|Pilihan saya
Choose your starting point|Pilih titik awal
Choose a destination|Pilih tujuan
Tap a station or a point on land.|Ketuk stasiun atau titik di daratan.
Cancel|Batal
Try a journey|Coba perjalanan
You’re already there|Anda sudah sampai
No route found|Rute tidak ditemukan
These two points are at the same stop.|Kedua titik ada di perhentian yang sama.
These points need a bus, a boat or a longer walk.|Perjalanan ini memerlukan bus, kapal, atau jalan kaki yang lebih jauh.
Try points closer to a served stop. The model limits access walks to about 4.6 km.|Pilih titik yang lebih dekat ke perhentian. Model ini membatasi jarak jalan kaki ke perhentian sekitar 4,6 km.
Use all modes|Gunakan semua moda
Trip options|Pilihan rute
Your route|Rute Anda
Update|Perbarui
Recalculate|Hitung ulang
Direct|Langsung
Walking only|Jalan kaki
Suggested|Disarankan
Other boarding stops|Pilihan tempat naik
These are fictional services. The estimate includes waiting and transfers. Blue dots follow mapped paths with short links to entrances. Brown dots are estimates where no connected path was found. Verify entrances and crossings locally.|Layanan ini hanya simulasi. Durasi mencakup waktu tunggu dan transit. Titik biru mengikuti jalan yang dipetakan dengan sambungan pendek ke pintu masuk. Titik cokelat menunjukkan perkiraan saat jalur terputus. Periksa pintu masuk dan penyeberangan di lokasi.
Transfer and wait|Transit dan tunggu
Wait|Tunggu
Your walking time. The map still shows the mapped route.|Sesuai waktu jalan kaki Anda. Peta tetap menampilkan jalur yang dipetakan.
Estimated connection. No continuous footpath found.|Sambungan perkiraan. Jalur jalan kaki yang tersambung tidak ditemukan.
Includes an approximate link to the nearest mapped street.|Termasuk perkiraan sambungan ke jalan terdekat di peta.
Change boarding stop|Ubah tempat naik
Change arrival stop|Ubah tempat turun
Simulate this trip|Simulasikan perjalanan
View full route|Lihat seluruh rute
Simulation set to this departure|Simulasi dimulai saat keberangkatan ini
This simulated trip has finished|Simulasi perjalanan ini sudah selesai
Exit trip simulation|Keluar dari simulasi perjalanan
Simulation complete|Simulasi selesai
Simulated trip|Simulasi perjalanan
Population & access|Penduduk & akses
All stops|Semua titik
Rail stops|Stasiun
In range|Terjangkau
See the method|Lihat metode
Proposed stops|Usulan perhentian
No proposed stop is inside this boundary.|Belum ada usulan perhentian di wilayah ini.
Transit map|Peta transportasi
Population|Penduduk
Workplaces|Tempat kerja
Schools & campuses|Sekolah & kampus
Resident density|Kepadatan penduduk
People/km² · WorldPop 2025|Jiwa/km² · WorldPop 2025
Tap a district for local figures.|Ketuk kecamatan untuk melihat datanya.
School sites and university campuses. Zoom in for names.|Lokasi sekolah dan kampus. Perbesar untuk melihat nama.
Selected workplaces, not job counts.|Lokasi tempat kerja terpilih, tanpa data jumlah pekerja.
Services|Jasa
Hotels|Hotel
Remove map layer|Hapus lapisan peta
Research & method|Kajian & metode
Board at|Naik di
Get off at|Turun di
Automatic|Otomatis
My walk (min)|Jalan kaki (mnt)
Choose stops|Pilih perhentian
Close menu|Tutup menu
Best route|Rute terbaik
Shortest mapped walks at both ends|Jarak jalan kaki terpendek di awal dan akhir
Walking distances follow mapped streets. If you know a shortcut, enter your own time.|Jarak jalan kaki mengikuti jalan di peta. Jika tahu jalan pintas, masukkan waktu Anda sendiri.
Apply|Terapkan
Depart at|Berangkat pukul
Simulation time|Waktu simulasi
Bali time|Waktu Bali
Time of day|Jam
Simulation speed|Kecepatan simulasi
Morning rush · 07:30 at 5×|Jam sibuk pagi · 07:30 pada 5×
Leave now|Sekarang
Bali now|Waktu Bali
“Leave now” uses the current time in Bali, even if the map clock has changed.|“Sekarang” mengikuti waktu Bali saat ini meskipun jam simulasi sudah diubah.
Vehicles here|Kendaraan di sini
Vehicles and arrivals are simulated. Small arrows show direction. Tap a numbered marker to see the vehicles there.|Pergerakan dan waktu tiba kendaraan adalah simulasi. Panah kecil menunjukkan arah perjalanan. Ketuk penanda bernomor untuk melihat daftar kendaraan di sana.
Explore Bali|Jelajahi Bali
Moving vehicles|Kendaraan bergerak
Train|Kereta
Local bus routes|Rute bus lokal
Visible at closer zooms|Terlihat saat peta diperbesar
Sources & map data|Sumber & data peta
Choose a point on land in Bali.|Pilih titik di daratan Bali.
Location is unavailable in this browser. Choose a point on the map.|Lokasi tidak tersedia di peramban ini. Pilih titik di peta.
Finding your location…|Mencari lokasi Anda…
Your location is outside Bali. You can still pick a point on the map.|Lokasi Anda di luar Bali. Anda tetap bisa memilih titik di peta.
Location unavailable. Try choosing a point on the map instead.|Lokasi tidak tersedia. Coba pilih titik di peta.
Tap a stop or choose a point on land|Ketuk perhentian atau pilih titik di daratan
Close network research|Tutup kajian jaringan
These coordinates are outside Bali.|Koordinat ini berada di luar Bali.
This point is off the mapped shoreline. Pick a point on land in Bali.|Titik ini berada di luar garis pantai pada peta. Pilih titik di daratan Bali.
Diagram|Diagram
Rail diagram|Diagram kereta
Bus diagram|Diagram bus
Network diagrams|Diagram jaringan
Now|Kini
min|mnt
Bali time (WITA)|Waktu Bali (WITA)
Bali Sea|Laut Bali
Indian Ocean|Samudra Hindia
Badung Strait|Selat Badung
Bali Strait|Selat Bali
Lombok Strait|Selat Lombok
Benoa Bay|Teluk Benoa
Jimbaran Bay|Teluk Jimbaran
JAVA|JAWA
Mount Agung|Gunung Agung
Mount Batur|Gunung Batur
Lake Batur|Danau Batur
Lake Beratan|Danau Beratan
Mount Batukaru|Gunung Batukaru
Use map time|Ikuti jam peta
`;
 for(const row of entries.trim().split('\n')){const [en,id]=row.split('|');dictionary.set(en,id)}
let lang='en';
 try{lang=localStorage.getItem('bt3language')==='id'?'id':'en'}catch{}
 const specified=new URLSearchParams(location.search).get('lang');
 if(['en','id'].includes(specified))lang=specified;
 const originals=new WeakMap(),attrs=['title','aria-label','placeholder','aria-description'];
 const group=n=>n.replaceAll(',','.');
 const patterns=[
  [/^Save (.+)$/,'Simpan $1'],[/^(\d+) lines$/,'$1 jalur'],[/^(\d+) saved$/,'$1 tersimpan'],
  [/^About ([\d,]+) people live within (\d+) m of a stop on this line\.$/,(_,n,m)=>'Sekitar '+group(n)+' orang tinggal dalam radius '+m+' m dari perhentian di jalur ini.'],
  [/^About ([\d,]+) modelled residents within (\d+) m\.$/,(_,n,m)=>'Perkiraan '+group(n)+' penduduk dalam radius '+m+' m.'],
  [/^The closest proposed stop is (.+) away. Choose a closer point for directions\.$/,'Usulan perhentian terdekat berjarak $1. Pilih lokasi yang lebih dekat untuk mencari rute.'],
  [/^In the independent 2025 WorldPop model, (\d+)% of residents here are within 800 m of rail. Including boats and a 400 m bus radius brings that to (\d+)%\.$/,'Menurut model WorldPop 2025, $1% penduduk di sini tinggal dalam radius 800 m dari stasiun. Cakupan menjadi $2% jika ditambah pelabuhan dan radius 400 m dari halte bus.'],
  [/^2024 H([12]) civil register\. Density uses the June 2026 district boundary area\.$/,'Data kependudukan semester $1 tahun 2024. Kepadatan dihitung dari luas kecamatan menurut batas Juni 2026.'],
  [/^(\d[\d,]*) residents$/,(_,n)=>group(n)+' penduduk'],
  [/^([\d,]+)\/km²$/,(_,n)=>group(n)+'/km²'],[/^(\d[\d,]*\.\d+)%$/,(_,n)=>n.replace('.',',')+'%'],
  [/^([\d,]+)$/,(_,n)=>group(n)],[/^(\d[\d,]*) m(?= |$)/,(_,n)=>group(n)+' m'],
  [/^(\d+) (stops?|transfers?)$/,(_,n,kind)=>n+(kind[0]==='s'?' perhentian':' kali transit')],
  [/^(\d+) min walking$/,'$1 mnt jalan kaki'],[/^Leave now · /,'Sekarang · '],[/^Use map time · /,'Ikuti jam peta · '],
  [/^(\d\d:\d\d) departure · Bali time \(WITA\)$/,'Berangkat pukul $1 · Waktu Bali (WITA)'],
  [/^Walk about /,'Jalan kaki sekitar '],[/^Walk to /,'Jalan kaki ke '],[/^Wait at /,'Tunggu di '],[/^Arrived at /,'Tiba di '],
  [/^At /,'Di '],[/^Next$/, 'Berikutnya'],[/^Next · /,'Berikutnya · '],[/^Starts at /,'Mulai pukul '],[/^then /,'lalu '],
  [/^Pin in /,'Pin di '],[/^Via /,'Melalui '],[/^To /,'Ke '],[/^Towards /,'Arah '],
  [/^Clockwise\b/,'Searah jarum jam'],[/^Counterclockwise\b/,'Berlawanan arah jarum jam'],
  [/^Every (\d+) min$/,'Setiap $1 mnt'],[/^Peak (\d+) min$/,'Jam sibuk $1 mnt'],[/^Day (\d+) min$/,'Siang $1 mnt'],[/^Overnight (\d+) min$/,'Dini hari $1 mnt'],
  [/^(\w.*) district$/,'Kec. $1'],[/^([\w ]+) to (.+)$/,'$1 ke $2']
 ];
 function word(s){
   if(dictionary.has(s))return dictionary.get(s);
   if(/^\d\d:\d\d departure/.test(s))return 'Berangkat pukul '+s.slice(0,5)+' · Waktu Bali (WITA)';
   if(/^2024 H1 population aggregate/.test(s))return 'Rekap penduduk semester I 2024. Kepadatan dihitung dari luas kecamatan menurut batas Juni 2026.';
   if(/^2024 H1 Ministry of Home Affairs/.test(s))return 'Data Kemendagri semester I 2024. Kepadatan dihitung dari luas kecamatan menurut batas Juni 2026.';
   if(s.includes(' · '))return s.split(' · ').map(x=>word(x.trim())).join(' · ');
   for(const [p,repl] of patterns)if(p.test(s)){s=s.replace(p,repl);break}
   return s.replace(/(^|\s)Ferry\b/g,'$1Kapal').replace(/\binterchange$/,'· transit')
    .replace(/\bNow\b/,'Kini').replace(/\bmin\b/g,'mnt').replace(/\bhr\b/g,'jam').replace(/\+1 day/,'+1 hari')
    .replace(/([\d.]+) km\b/g,(_,n)=>n.replace('.',',')+' km').replace(/\b(\d+),(\d{3}) m\b/g,'$1.$2 m')
    .replace(/ before your deadline$/,' sebelum waktu tujuan').replace(/ walking$/,' jalan kaki').replace(/ left$/,' tersisa').replace(/ from /,' dari ').replace(/ to /,' ke ').replace(/, table /,', tabel ');
 }
 function translate(str){
   if(lang==='en'||!str)return str;
   const trimmed=str.trim();if(!trimmed)return str;
   return str.replace(trimmed,()=>word(trimmed));
 }
 function set(node,attr){
   const isText=!attr,value=isText?node.data:node.getAttribute(attr);
   if(!value?.trim())return;
   let rec=originals.get(node);
   const original=rec?.[attr]?.translated===value?rec[attr].source:value;
   const translated=translate(original);
   if(translated===value)return;
   if(!rec){rec={};originals.set(node,rec)}
   rec[attr]={source:original,translated};
   if(isText)node.data=translated;else node.setAttribute(attr,translated);
 }
 const skip='script,style,svg,#diagram,[data-no-translate]';
 function localize(el){
   if(el.nodeType===3){
     if(!el.parentElement?.closest(skip))set(el,'');return;
   }
   if(el.nodeType!==1||el.closest(skip))return;
   const all=[el,...el.querySelectorAll('[aria-label],[placeholder],[title],[aria-description]')];
   for(const e of all)if(!e.closest(skip))for(const a of attrs)if(e.hasAttribute(a))set(e,a);
   const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
   for(let n;(n=walker.nextNode());)if(n.data.trim()&&!n.parentElement.closest(skip))set(n,'');
 }
 const observer=new MutationObserver(changes=>{
   if(lang!=='id')return;
   for(const change of changes){
     if(change.type==='childList')for(const n of change.addedNodes)localize(n);
     else if(change.type==='characterData')localize(change.target);
     else if(!change.target.closest(skip))set(change.target,change.attributeName);
   }
 });
 function apply(){
   observer.disconnect();
   document.documentElement.lang=lang;
   localize(document.body);localize(document.querySelector('title'));
   for(const el of document.querySelectorAll('.langSwitch span'))el.textContent=lang.toUpperCase();
   if(lang==='id')observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrs});
 }
 function choose(key){
   if(!['en','id'].includes(key))return;
   lang=key;
   try{localStorage.setItem('bt3language',key)}catch{}
   apply();
 }
 return {choose,apply,translate,localize,serviceLabel,searchAliases,get current(){return lang}};
})();
