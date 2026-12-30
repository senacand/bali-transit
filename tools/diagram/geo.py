from pathlib import Path
import json, math, base64, shutil
import numpy as np
import shapely as s
ROOT = Path(__file__).resolve().parent
D = ROOT
O = ROOT / "out"
DIST = ROOT.parents[1] / "docs"
def get(n):
    return json.loads((D/(n+'.json')).read_text('utf8'))
def put(n,x):
    (D/(n+'.json')).write_text(json.dumps(x,ensure_ascii=False),encoding='utf8')
def dump(n,obj):
    (DIST/(n+'.js')).write_text('self.'+n+'='+json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';\n',encoding='utf8')
