"""Coastline for the All Bali rail diagram, in the same grid as the tracks.

Use the six main silhouettes of the OSM reference but draw the bays between
corridors. These paths are for the schematic and its printable sheet only.
"""
from geo import np, s

COAST = {
    'Bali': [
        # Bali Barat, Teluk Terima and the north coast
        ('M', 5.52, 13.18),
        ('Q', 5.28, 10.52, 7.65, 10.52),
        ('L', 11.33, 10.52),
        ('C', 13.73, 10.52, 14.32, 13.79, 15.97, 13.79),
        ('C', 17.63, 13.79, 18.27, 12.4, 19.93, 12.4),
        ('Q', 20.63, 12.4, 21.45, 12.72),
        ('C', 23.35, 13.46, 25.84, 12.61, 28.88, 13.32),
        ('C', 33.49, 14.4, 36.15, 16.73, 41.49, 16.73),
        ('L', 46.12, 16.73),
        ('C', 52.1, 16.73, 54.08, 11.06, 59.24, 9.22),
        ('C', 64.63, 7.30, 67.85, 7.49, 71.55, 8.04),
        # Buleleng, Tulamben and the eastern cape
        ('C', 75.03, 8.56, 77.23, 10.49, 80.62, 11.19),
        ('C', 85.95, 12.29, 89.06, 15.38, 92.69, 18.92),
        ('C', 95.88, 22.04, 98.18, 25.86, 101.92, 28.32),
        ('C', 104.92, 30.29, 106.46, 32.58, 105.48, 35.73),
        ('C', 104.62, 38.49, 101.78, 39.02, 100.69, 41.03),
        ('Q', 99.41, 43.39, 97.96, 43.96),
        # Padangbai and the coast towards Sanur
        ('C', 94.97, 45.14, 94.49, 50.43, 89.49, 50.43),
        ('C', 85.85, 50.43, 83.20, 51.68, 80.44, 54.15),
        ('L', 77.71, 56.59),
        ('C', 75.89, 58.22, 76.56, 60.29, 73.47, 61.03),
        ('C', 71.88, 61.41, 70.62, 60.39, 69.02, 60.39),
        # Teluk Benoa and the Bukit peninsula
        ('C', 66.51, 60.39, 66.18, 63.44, 68.15, 63.44),
        ('C', 69.01, 63.44, 68.96, 62.01, 69.55, 62.01),
        ('C', 70.13, 62.01, 70.45, 64.24, 70.45, 65.37),
        ('C', 70.45, 68.57, 67.28, 70.41, 63.09, 70.41),
        ('C', 60.65, 70.41, 56.54, 69.81, 56.54, 68.05),
        ('C', 56.54, 66.19, 60.52, 65.98, 60.67, 63.09),
        # South Badung, Tabanan and the long west coast
        ('C', 60.88, 59.16, 57.47, 55.7, 54.33, 52.12),
        ('C', 51.75, 49.19, 50.09, 47.78, 46.88, 46.12),
        ('C', 43.21, 44.22, 41.92, 40.18, 37.47, 39.17),
        ('C', 31.86, 37.90, 31.06, 35.71, 26.94, 35.71),
        ('L', 22.91, 35.71),
        ('C', 18.99, 35.71, 16.52, 34.45, 13.83, 31.76),
        ('L', 9.57, 27.5),
        ('C', 6.48, 24.41, 5.59, 22.23, 5.95, 18.48),
        ('C', 6.15, 16.39, 5.62, 14.25, 5.52, 13.18),
        ('Z',)
    ],
    'Nusa Penida': [
        ('M', 87.22, 57.90),
        ('C', 87.66, 55.01, 89.73, 54.65, 91.42, 55.13),
        ('C', 93.48, 55.71, 95.64, 54.85, 96.73, 56.7),
        ('C', 96.72, 58.61, 99.72, 60.4, 99.72, 62.93),
        ('Q', 99.72, 64.1, 98.23, 64.92),
        ('C', 96.38, 65.94, 97.75, 68.35, 94.35, 66.76),
        ('L', 89.56, 64.52),
        ('C', 86.34, 63.01, 86.86, 60.27, 87.22, 57.90),
        ('Z',)
    ],
    'Nusa Lembongan': [
        ('M', 81.11, 56.88),
        ('C', 81.11, 55.76, 81.97, 53.10, 83.39, 53.10),
        ('C', 85.28, 53.10, 86.48, 54.14, 86.48, 55.29),
        ('C', 86.48, 56.39, 85.56, 57.03, 84.48, 57.73),
        ('C', 83.13, 58.61, 81.11, 58.31, 81.11, 56.88),
        ('Z',)
    ],
    'Nusa Ceningan': [
        ('M', 83.87, 58.98),
        ('C', 83.76, 58.59, 85.86, 57.31, 86.2, 57.59),
        ('C', 86.69, 58, 84.10, 59.81, 83.87, 58.98),
        ('Z',)
    ],
    'Serangan': [
        ('M', 70.91, 61.96),
        ('C', 70.91, 61.36, 73.49, 62.22, 72.80, 62.97),
        ('C', 72.29, 63.53, 70.91, 62.97, 70.91, 61.96),
        ('Z',)
    ],
    'Menjangan': [
        ('M', 14.32, 10.69),
        ('C', 14.32, 10.17, 17.11, 9.97, 17.11, 10.62),
        ('C', 17.11, 11.3, 14.32, 11.47, 14.32, 10.69),
        ('Z',)
    ]
}

def flatten(commands):
    """Sample the curves actually drawn, including the rounded bends between stops."""
    pts = []
    t = np.linspace(0, 1, 49)[1:,None]
    for op, *args in commands:
        if op in ('M', 'L'):
            pts.append(args)
        elif op in ('C', 'Q'):
            controls = np.vstack([pts[-1], np.reshape(args, (-1, 2))])
            curve = controls[None, :, :]
            for i in range(1, len(controls)):
                curve = (1-t[:,None])*curve[:,:-1] + t[:,None]*curve[:,1:]
            pts.extend(curve[:,0])
        elif op == 'Z':
            pts.append(pts[0])
        else:
            raise ValueError(op)
    return pts

def validate_coast(positions, hits, paths):
    land = {k:s.Polygon(flatten(cmd)) for k,cmd in COAST.items()}
    assert s.MultiPolygon(list(land.values())).is_valid, 'Schematic islands overlap'
    islands = {'nyuh':'Nusa Penida', 'jung':'Nusa Lembongan'}
    for k, p in positions.items():
        body = land[islands.get(k, 'Bali')]
        # Include the offsets of platforms at interchanges, not just the nominal point.
        outline = s.MultiPoint([p] + [xy for _, *xy in hits[k]]).convex_hull
        assert body.contains(outline.buffer(1.6)), ('Check station clearance', k)
    for k, cmds in paths.items():
        path = s.LineString(flatten(cmds))
        if k.startswith('F'):
            dest = 'Nusa Penida' if k == 'F1' else 'Nusa Lembongan'
            touched = {name for name,body in land.items() if path.intersects(body)}
            assert touched == {'Bali',dest}, ('Unexpected ferry landfall', k, touched)
            assert path.difference(land['Bali'].union(land[dest])).geom_type == 'LineString', k
        else:
            assert land['Bali'].contains(path.buffer(1.2)), ('Check track clearance', k)
    exits = [s.LineString(flatten(paths[k])) for k in ('R11','F1','F2')]
    for i, a in enumerate(exits):
        assert all(a.disjoint(b) for b in exits[:i]), 'Paths cross by Pelabuhan Sanur'
