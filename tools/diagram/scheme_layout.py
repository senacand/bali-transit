"""Hand-set octilinear station plan in design grid units. Bend points do not imply stops."""
from geo import *
from collections import defaultdict
net=json.loads((DIST/'net.js').read_text("utf8").strip().rstrip(';').split('=',1)[1])
lines={l['id']:l for l in net['lines'] if l['mode']!='bus'}
stops=net['stops']
nodes={};stage={};stationlines=defaultdict(list)
W=111
H=W*594/841
unit=34
def positions(txt):
    for row in txt.splitlines():
        for ent in row.split():
            k,x,y=ent.split(':')
            assert k not in nodes,k
            nodes[k]=[float(x),float(y)]
positions("""
gili:5:8 sumb:5:10 mela:5:12 cand:5:14 baliw:5:16 nega2:5:18 neg:5:20 neg3:5:22 mend:5:24 yeh:7:26 mede:9:28 peku:12:28 selem:14:26 baj:16:24 kram:18:22
pesi:20:20 tab:24:20 ked:28:20 abian:32:20 meng:36:20
klamp:10:8 goris:15:8 pemu:20:8 grok:25:8 celukb:30:8 seri:35:8
banj:38:8 dench:41:8 kalias:44:8 lov:47:8 antu:51:8 tukad2:54.65:8 banyu:57:8 sing:61:8 banyun:64:8 pena:67:8 sangsit:70:8 giri:73:8 bungku:76:8 kubu:79:8
air:83:8 bon:87:8 teja:91:8 les:95:8 temb:99:8 tian:102:8 kubu2:105:11 tula:105:14 amed:105:17 culik:105:20 abang:105:23 amla:105:26
lov2:49:10 bakt:54:11 undi:58:11 paket:58:13 suka:55:14 jpak:59.6:14 jinen:62:14 sinab:65:14 luw:48:20
abian2:49:22 pay:54:18 kede:58:18 sayan:62:20 camp:65:20 ubud:68:20 peli:72:20 goa:75:17 pej:78:17 tamp:81:17 tir:84:17 teg:68:16
forest:68:22.5 mas:68:24.5 lodu:69.5:26 singa:71.5:26
gian:82:24 teme:82:21 bang:82:19
banja:86:24 klung:89:24 kus:92:24 bai:95:24 mangg:98:24 candi:100:26 bugb:102.5:26 
suka2:76:26 blah:79:26 smkb:74:28
ja:82:27 meda:82:29 kera:82:31 sidut:82:33 lebi:81:35 benes2:79:37 ketew:76:37 bat2:73:37
cel:77:28 gwang:77:30 batuk:77:32 batu:70:32 titi:70:35 galak:70:37 hang:70:43 kesa:70:47 kauh:70:51 rsbm:70:58
sindhu:77:47 sanur:77:51 sanuk:77:55 merta:77:58 san:77:43 nyuh:85:48 jung:85:40
ked3:24:22 munggu:21:24 seseh:18:27 per:15:30 cgu:12:34
padon:20:31 tibu:17:34 beri:17:37 bra:17:41 kayup:17:42.6 belig:17:44.2 peti:17:45.8 semin:17:48 dhyana:17:49.8 double:17:51.6 legi:17:53.4 melasti:17:55.2 beach:17:57 artk:17:59 kart:17:61 jerman:18:63 dps:21:65
kelan:26:65 kedo:31:65 jimba:36:65 simp:41:65 rsu:41:68 jim:39:70 pnb:34:70 gwk:30:70 ung:26:70 amper:22:70 jeng:18:70 pec:15:70 bing:12:70 padang:9:70 sulu:6:70 ulu:3:70
buduk:32:22.25 dalam:29:26 dal:24:28 dalg:24:34 kaja:24:36.5 keng:24:38.7 kero:24:41 taman:24:44 saras:24:48 nakula:26:50 sun:28:52 spk:28:55 galeri:24:57
tuban:26:63 rayakuta:28:61 dewa:28:59 pasark:22:59 kilap:31:59 kep:35:59 praja:43:59 suw:52:59
bring:36:21.99 kapal:36:23.48 rska:36:25.04 luk:36:26.68 semp:36:28.25 kargo:38:30.25 ubka:40:32 ubung:43:32
dalb:34:30.25 tunas:32:32.25 padka:32:34 gunc:32:37 sari:32:41 tehar:32:45 mar:32:48 sop:33:50 pemo:35:52 pemog:35:56
bany:14.5:34 pandan:21:34 sulak:48:29 pgu:50:29 tonja:54:29 agun:57:29 penat:60:29 penke:65:29
pgu2:50:27 anta:50:25 gatsu:50:32 wang:50:35 satria:50:38 pup:50:41 dauh:50:45 sudir:50:49 sang:47:52 prima:43:52 pedung:39:52 imam:31:52
umal:20.5:41 pad:37:41 mahen:39.25:41 pemec:41.1:41 pasar:43:41 kren:55:41 sumerta:59:41 hayam:62:41 ren:64:43 ren2:67:43
pka:43:35 sut:43:38 tegal:43:45 teuku:43:49 sese1:52:53.5 sese:52:55.3 sese2:52:57 benua:55:62 tanj:60:62 prat:64:62 samu:68:62 nusa:70:64 bual:68:66 mumb:61:66 tama:55:66
nangka:53:32 living:56.5:32 gattim:60:32 kes:62:34 artcen:61.3:38.65 niti:59:45 monang:38:49 gun:37:37.5 gatbar:38.4:35.1
kalang:64.55:32 kerta:64.55:34.25 arts:59:35 kam:55:37 bali:55:43 pan:60:49 tukad:60:51 paker:60:55 sida:60:59 petas:66:59 sidat:65:51 wai:46.5:49
""")
# Send cross-island trains onto independent tracks at the belt line.
# Each token is a named stop, an intermediate bend x,y, or ~name for a pass.
# Optional dx/dy give the displacement of a parallel track.
def path(id,spec='',offset=(0,0)):
    l=lines[id]
    expected=l['stops'] + l['stops'][:1]*int(bool(l.get('loop')))
    actual=[];points=[]
    for t in (spec or ' '.join(expected)).split():
        k,*d=t.split('@')
        dx,dy=map(float,d[0].split(',')) if d else offset
        if ',' in k:
            x,y=map(float,k.split(','));k=''
        else:
            x,y=nodes[k.strip('~')]
            if k.startswith('~'):k=''
            else:
                actual.append(k)
                if id not in stationlines[k]:stationlines[k].append(id)
        points.append((k,[round(x+dx,4),round(y+dy,4)]))
    assert actual==expected,(id,actual,expected)
    stage[id]=points
# North and east coast
path('R4','gili klamp goris pemu grok celukb seri lov banyu sing',(0,-.46))
path('R5','sing pena kubu air@0,0 bon@0,0 teja@0,0 les@0,0 temb@0,0 tian@0,0 kubu2@0,0 tula@0,0 amed@0,0 culik@0,0 abang@0,0 amla@0,0',(0,-.46))
path('R8','seri banj dench kalias lov antu tukad2 banyu 58.25,9.55@0,0 undi@.25,0 sing@.25,.32 banyun pena sangsit giri bungku kubu',(0,.32))
path('M13','lov lov2 antu 54,11 bakt undi paket 57,14 suka 55,15.65 57.95,15.65 jpak jinen sinab 67,12 pena')
path('R2','sing@-.22,-.14 undi@-.22,-.14 suka@-.19,-.2 49,20 luw 38.32,20 37.87,19.55 meng@.68,-.45 36.68,27.76 ubung@.3,-.42 47,35.28 47,38 pup@.19,-.26')
path('R7','meng@.1,-.4 38.5,22 abian2 60,22 sayan@0,.32 ubud@0,.32 peli@0,.32 78.16,20.32 gian teme bang')
path('R12','pay kede sayan@0,-.35 camp@0,-.35 ubud@0,-.35 peli@0,-.35 goa pej tamp tir')
path('R11','san@0,-.18 76,42.82 galak bat2 ketew benes2 lebi 82,34 sidut kera meda ja gian')
path('M10','suka2 77,27 cel gwang batuk batu titi galak hang kesa kauh rsbm')
path('F1','san 80,43 nyuh')
path('F2','san 80,43 83,40 jung')
# West coast and through services
path('R1','gili@.36,0 mela@.36,0 neg@.36,0 mend@.36,-.14 9.14,27.64 peku@-.14,-.36 baj@-.25,-.25 pesi@-.28,-.65 tab@0,-.65 meng@0,-.65 36.35,19.35 36.35,27.94 ubung@.14,-.16 46.68,35.46@0,0 46.68,38.1@0,0 pup@-.07,-.04')
# R1 stops at Negara as well
path('R9','gili@-.34,0 sumb@-.34,0 mela@-.34,0 cand@-.34,0 baliw@-.34,0 nega2@-.34,0 neg@-.34,0 neg3@-.34,0 mend@-.34,.14 yeh@-.24,.24 mede@-.14,.34 peku@.14,.34 selem@.24,.24 baj@.24,.24 kram@.24,.24 pesi@.12,-.27 tab@0,-.27')
path('R10','pesi@0,.1 tab@0,.1 ked@0,.1 meng@-.38,.1 semp@-.38,.1 ubung@-.02,.12 46.36,35.6 46.36,38.18 pup@-.22,.34 51.14,41.34 kam@.22,.34 65.42,37.33 batu@.22,.24 smkb@.22,.24 suka2@.14,.32 blah@.14,.32 80.12,26.32 gian@.16,.32')
path('R3','pup 51,41 kam 65,37 batu smkb suka2 blah 80,26 gian banja klung kus bai mangg candi bugb amla')
path('R6','dps@-.12,-.22 20.88,62.12 spk@-.33,-.33 30.95,51.39 34.4,51.39 pemo monang 38,46 pasar 47.32,36.68 kam@-.08,-.32 64.87,36.68 batu@-.22,-.24 smkb@-.3,-.2 72,26 singa lodu mas forest ubud teg')
# Metro
path('M1','dps@0,-.2 24.2,64.8 tuban rayakuta@.16,0 dewa@.16,0 spk@.16,0 sun@.16,0 imam pemo@0,.04 pedung prima sang sudir dauh pup satria wang gatsu pgu pgu2 anta')
path('M2','ked 26,22 ked3 23,22 munggu seseh per 12,33 cgu 12,36 bra umal kero sari pad mahen pemec pasar pup kren sumerta hayam ren ren2 hang san sindhu sanur sanuk merta')
path('M3','dal 23,28 padon tibu beri bra kayup belig peti@-.16,0 semin@-.16,.16 dhyana double legi melasti beach artk kart 17,62 jerman 20,65 dps@0,.17 kelan@0,.17 kedo@0,.17 jimba@0,.17 simp@-.16,.17 rsu@-.16,-.06 jim@-.06,-.16 pnb@0,-.16 gwk ung amper jeng pec bing padang sulu ulu')
path('M4','meng@-.73,.53 bring@-.73,0 kapal@-.73,0 rska@-.73,0 luk@-.73,0 semp@-.73,.23 kargo 39.74,32 ubka ubung pka sut pasar tegal teuku@0,.02 46.31,52.34 sang@0,.34 50.5,52.34 sese1 sese sese2 suw benua tanj prat samu nusa bual mumb tama 43,66 simp@.16,.5 rsu@.16,.06 jim@.06,.16 pnb@0,.16')
path('M5','ubung@0,.34 gatsu nangka living gattim kes 62,37.95 artcen 59,40.95 sumerta niti 55.32,48.68 sudir@0,-.32 teuku@0,-.32 monang@0,-.32 37,47.68 pad gun 37,36 gatbar 41.16,32.34 ubung@0,.34')
path('M6','pesi@0,.49 tab@0,.49 ked@0,.49 abian@0,.49 meng@0,.49 33.76,20.49 buduk 32,23 dalam 27,28 dal dalg kaja keng kero taman saras nakula sun@-.16,.16 spk@-.16,0 25.84,57 galeri beach')
path('M7','penat gattim kalang kerta kes 61,35 arts 57.86,36.14 55.86,36.14 kam kren bali 57,45 niti 62,45 ren 64,45 pan@.16,0 tukad@.16,0 paker@.16,0 sida@.16,0 petas 69,59 rsbm merta')
path('M8','artk pasark dewa kilap kep praja suw sida')
path('M9','semp@-.57,.05 dalb tunas padka gunc sari tehar@-.16,0 mar@-.16,0 32,49 sop pemo pemog kep')
path('M11','cgu bany tibu pandan dalg padka 41,34 ubung sulak pgu tonja agun penat penke 67,29 batu')
path('M12','peti@.16,0 semin@.16,-.16 saras@0,-.16 mar@.16,-.16 tehar@.16,0 33.8,45 monang@.16,.36 teuku@0,.36 wai@0,.36 sudir@0,.36 pan@-.16,.36 tukad@-.16,.16 sidat@0,.16 kauh@0,.16 sanur@0,.16')
assert set(stage)==set(lines)
assert set(nodes)==set(stationlines),set(nodes)^set(stationlines)
