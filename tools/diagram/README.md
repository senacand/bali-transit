# Peta jaringan kereta Bali

`scheme_layout.py` defines the station positions, bends and line order in an abstract grid. `diagram_layout.py` offsets the symbols at shared platforms and chooses non-overlapping text labels. `scheme_art.py` provides vector drawing functions for the PDF and web diagram. `scheme.py` assembles the map, legend and alphabetical index. The supplied Inter font is covered by the adjacent license.

## Build a copy

Work on a copy of the project. From this directory, use Python 3.11 or later in a virtual environment.

```sh
python -m pip install "numpy>=1.25" "scipy>=1.11" "shapely>=2.0" "fonttools>=4.40" "reportlab>=4.0"
python scheme.py
```

The script reads `../../docs/net.js` and `diagram_labels.json`. It creates a two-page A1 map in `out/` and replaces `schematic.js`, `bali-transit.pdf` and `metroPdf.js` in the `docs/` directory. Temporary font files stay in `tmp/`. Rebuild the offline HTML afterward with `python ../standalone.py`.

## Edit the layout

After changing station labels or coordinates, run `python scheme.py --layout` to regenerate the label placements. The solver chooses one placement for each station from a set of nearby candidates. The printed label cost is an internal measure of crowding. A different solver version may produce a slightly different map.

If you add or remove a line or station, update the stop IDs and paths, index column breaks, displayed totals, and key. The station symbols, codes and web hit targets share the same positions. Check the interchange symbols and end-of-line badges at reading size after any change. The diagram intentionally enlarges the south of Bali. Use the street view or GeoJSON for geographic distances.
