from pathlib import Path
import json,base64
ROOT = Path(__file__).resolve().parent.parent
O = ROOT / 'out'
DIST = ROOT / 'docs'
import mimetypes,re
O.mkdir(exist_ok=True,parents=True)
def read(n):
    return (DIST/n).read_text('utf8')
def data(n):
    typ={'.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}[Path(n).suffix]
    return 'data:'+typ+';base64,'+base64.b64encode((DIST/n).read_bytes()).decode()
def as_script(js):
    return '<script>\n'+re.sub(r'</script',lambda m:'<\\/script',js,flags=re.I)+'\n</script>'
def asjson(v):return json.dumps(v,separators=(',',':'),ensure_ascii=False).replace('</','<\\/')
html=re.sub(r'\?v=[0-9a-f]{12}(?=")','',read('index.html'))
css=read('style.css')
for filename in ['train.webp','inter.woff2','jakarta.woff2']:
    css=css.replace(filename,data(filename))
html=html.replace('<link rel="stylesheet" href="style.css">','<style>\n'+css+'\n</style>')
embed='self.busPdf='+asjson(base64.b64encode((DIST/'bali-transit-bus.pdf').read_bytes()).decode('ascii'))+';\nself.TerrainSrc='+asjson(data('relief.webp'))+';\nself.filesForExport='+asjson({k:read(k) for k in ['network.geojson','stops.csv','lines.csv']})+';'
licenses={p.stem:p.read_text('utf8') for p in DIST.glob('*-license.txt')}
html=html.replace('</head>',as_script(embed)+'<script type="application/json" id="licenses">'+asjson(licenses)+'</script>\n</head>')
html=re.sub(r'<script src="([a-zA-Z0-9_.-]+\.js)"></script>',lambda m:as_script(read(m[1])),html)
html=html.replace('icon.svg',data('icon.svg'))
assert not re.search('(<img src="(?!data:)|<script src=|<link rel="stylesheet")',html)
file=O/'Bali Transit.html';file.write_text(html,'utf8')
print(file,round(file.stat().st_size/1e6,2),'MB')
