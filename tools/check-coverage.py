"""Reproduce published coverage and proximity tables from the bundled 2025 population grid and proposed stops."""
from pathlib import Path
import csv, json
import numpy as np
import shapely as shp
from scipy.spatial import cKDTree

base = Path(__file__).resolve().parent.parent
data = base / "data"
net = json.loads((base / "docs/net.js").read_text("utf8").strip().rstrip(";").split("=", 1)[1])
stops, lines = net["stops"], net["lines"]
cells = np.load(data / "worldpop-bali-2025.npz", allow_pickle=False)
xy = np.column_stack([cells["x"], cells["y"]])
pop = cells["pop"]
access = net["access"]

def local(x, y, z=None):
    return (np.asarray(x) - 115) * 110100, (-np.asarray(y) - 8) * 110600

def proximity(ids, radius):
    tree = cKDTree([stops[i][1:3] for i in ids])
    return tree.query(xy, distance_upper_bound=radius + 1)[0] <= radius

def count(mask):
    return round(float(pop[mask].sum()))

rail = np.zeros(len(xy), dtype=bool)
any_mode = rail.copy()
for mode in ("metro", "rail", "bus", "ferry"):
    keys = {k for line in lines if line["mode"] == mode for k in line["stops"]}
    mask = proximity(keys, 400 if mode == "bus" else 800)
    assert access[mode] == count(mask), mode
    any_mode |= mask
    if mode in ("metro", "rail"):
        rail |= mask

def result(ids):
    return [round(float(pop[ids].sum())), count(ids[rail[ids]]), count(ids[any_mode[ids]])]

total = result(np.arange(len(pop)))
assert total == [access["people"], access["railAny"], access["total"]]
print("Province, rail, all modes", total)
features = json.loads((data/"population.geojson").read_text("utf-8-sig"))["features"]
districts = {"Bali": total}
for feature in features:
    region = shp.transform(shp.geometry.shape(feature["geometry"]), lambda a: np.column_stack(local(*a.T)))
    name = feature["properties"]["district"]
    x1, y1, x2, y2 = region.bounds
    x, y = xy.T
    ids = np.where((x >= x1) & (x <= x2) & (y >= y1) & (y <= y2))[0]
    districts[name] = result(ids[shp.contains_xy(region, *xy[ids].T)])
    assert districts[name] == access["districts"][name], name
with (data/"coverage-2025.csv").open(encoding="utf-8-sig", newline="") as f:
    rows = list(csv.reader(f))[1:]
    assert len(rows) == len(districts)
    for name, p, r, a, *_ in rows:
        assert districts[name] == list(map(int, (p, r, a)))
print("Districts checked", len(districts) - 1)

for line in lines:
    mask = proximity(line["stops"], 400 if line["mode"] == "bus" else 800)
    assert count(mask) == line["residents"], line["code"]
print("Individual lines checked", len(lines))

schools = json.loads((data/"education-points.json").read_text("utf-8-sig"))
points = np.array([local(a["lon"], a["lat"]) for a in schools]).round()
stop_ids = list(stops)
dist, idx = cKDTree([stops[k][1:3] for k in stop_ids]).query(points)
with (data/"education-access.csv").open(encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))
    assert len(rows) == len(schools)
    for school, row, gap, i in zip(schools, rows, dist, idx):
        assert school["npsn"] == row["npsn"] and abs(float(row["straight_line_m"]) - gap) <= 0.051
        assert row["nearest_stop_id"] == stop_ids[i]
print("Schools within 400 m and 800 m", int((dist <= 400).sum()), int((dist <= 800).sum()))
