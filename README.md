# Bali Transit

[Explore the map](https://balitransit.sena.dev/) · [Bahasa Indonesia](https://balitransit.sena.dev/?lang=id) · [Rail diagram](https://balitransit.sena.dev/?view=diagram) · [Print map and index](https://balitransit.sena.dev/bali-transit.pdf)

![Bali Transit showing the proposed rail network between Denpasar, Kuta and Sanur](images/bali-transit.png)

Bali Transit is a design exercise for a weekday in Bali. All routes, stations, vehicle movements and times are fictional. This map has no official status. It is unsuitable for travel planning on existing services.

**Mulai di sini.** Buka `docs/index.html` di peramban modern. Pilih EN lalu Bahasa Indonesia. Ketuk **Diagram** untuk peta skematis, **Rute** untuk mencoba perjalanan, atau **Mengapa jalur ini?** untuk membaca kajian. Seluruh layanan merupakan simulasi.

## Using the map

Open `docs/index.html` in a current browser. For a local server, run `python -m http.server 8000 --directory docs --bind 127.0.0.1` from the project root, then visit [the local map](http://127.0.0.1:8000/). No package installation or API key is needed to use the map. The basemap, names, graph and timetable are bundled. Location permission is optional. Saved places, recent searches and language preferences use local browser storage where available. Links to sources need an internet connection.

* Search for a banjar, village, landmark, line or station code. BA01, PK18 and UB01 all lead to Bandara I Gusti Ngurah Rai. Paste latitude and longitude to route from a pin. Google Maps URLs containing coordinates work too.
* In **Directions**, set **Depart at** or **Arrive by**. The planner includes waits, walking and transfers. When a pin is involved, **Stops** lets you choose a pickup or drop-off and supply a known walking time. The street trace remains the modelled route. Use **Other boarding stops** to compare pickups that catch the same vehicle.
* Select **Simulate this trip** to play a journey. **Leave now** always uses the current Bali clock. The map's simulation clock can be paused, accelerated or set independently. The morning preset starts at 07:30 WITA.
* Open **Diagram** for the railway and fast boats. Zoom by pinching or scrolling. Choose a station, a line, or a preset area. The A1 PDF has a station index on its second page. The street map contains the feeder bus detail.
* **Layers** shows population density, selected workplaces, and schools and campuses. Select a district away from a station marker to inspect its data. **Why these lines?** contains the methods and references.
* The address bar supports `?lang=id`, `?view=diagram`, `?line=TG` or `?trip=sing,kam`. The last form uses the stable stop IDs in the CSV file.

## Design in numbers

The network has 13 metro lines, 12 regional lines, 98 bus routes and two fast-boat links. There are 1,760 unique boarding locations, including 256 rail stations. The 258 symbols on the diagram include two boat-only destinations. Line kilometres sum services, so shared corridors count more than once.

The [BPS 2023 commuter survey](https://www.bps.go.id/id/publication/2024/04/02/00111d1f245ec1f724f646de/statistik-komuter-sarbagita-hasil-survei-komuter-sarbagita-2023.html) estimated 75,717 residents of Denpasar commuting to Badung for work and 32,821 in the reverse direction. For education, 34,100 crossed into Denpasar from other parts of the four-area survey region. These are people grouped by home and destination jurisdictions. They cannot identify station-to-station demand. The project treats both sides of the urban boundary as important destinations.

The rail network reaches an estimated 1,575,408 of the 4,553,409 residents in the clipped [WorldPop 2025 grid](https://hub.worldpop.org/geodata/summary?id=73823) within 800 m. With 400 m around bus stops and 800 m around boat landings, 2,475,569 fall within reach. That changes island-wide coverage from 34.6% to 54.4%. The calculation uses the centre of each populated grid cell and counts it once. It measures proximity. It cannot predict ridership or prove that any particular entrance is accessible. The independent grid total differs from the official provincial projection. The 57 local registers cover 2024 and are included separately.

The Singaraja express assumes about 30 km of base tunnel through the mountains. The western express runs to the Java ferry in Gilimanuk. Simulated station-to-station times into Puputan Badung are about 38 and 63 minutes respectively. Holding stops, acceleration and dwell constant, an optimistic 250 km/h cap saves about 8 and 12 minutes. Moving from hourly to half-hourly service cuts the expected wait by 15 minutes for passengers arriving randomly. I prioritised frequent regional expresses with a maximum of 160 km/h. A real project would need demand, land, hydrology, geology, safety and heritage studies and consultation with affected communities.

## Files and assumptions

| File or folder | Contents |
| --- | --- |
| `docs/index.html` | The complete static website with local scripts, map data, fonts, and image assets |
| `docs/net.js` | Canonical stops, line paths, colours, frequencies, explanations, and access estimates |
| `docs/network.geojson` | Proposed route lines and boarding points, WGS84 longitude then latitude |
| `docs/stops.csv` | Stop IDs, names, coordinates, services, and public station codes |
| `docs/lines.csv` | Distances, times, service intervals, catchments and design notes in both languages |
| `docs/transit.js`, `docs/walk.js` | Timetables, vehicle positions, transit routing and walks on the street graph |
| `docs/map.js`, `docs/diagram.js` | Geographic and schematic map interactions |
| `docs/research.js`, `docs/locale.js` | Research, source links and language handling |
| `data/references.csv` | Source directory with links |
| `data/worldpop-bali-2025.npz`, `data/population.geojson` | WorldPop grid clipped to Bali and the district boundaries used to measure access |
| `data/coverage-stages.csv` | Station counts and the population within reach at three stages in the design |
| `data/coverage-2025.csv` | Grid estimates for Bali and all 57 kecamatan |
| `data/population.csv`, `data/neighborhoods.csv` | Local registers, dates, density denominators, village samples and sources |
| `data/commute-2023.csv` | Inter-jurisdiction flows for work and education from BPS |
| `data/education-2025-26.csv` | Denpasar secondary enrolments by location of school and level, first semester. Includes public and private schools. Excludes the separate madrasah series |
| `data/education-points.json` | 105 selected school records with official links. Locations may indicate grounds rather than gates |
| `data/education-access.csv` | Closest stop and straight-line distance for each school in the sample |
| `data/origin-departures.csv` | Exact departures at the first stop in each direction, in WITA |
| `data/stopping-patterns.csv` | All 250 directional stop sequences, time offsets in seconds, transfers and diagram grid cells |
| `data/design-comparisons.csv` | Simulated morning travel times for 30 start times per pair, in seconds |
| `tools/` | Table generator, validation scripts and the editable diagram layout |

**Interpreting the timetable.** A direction of 0 follows the listed stop order and 1 reverses it. At the loop, the last row returns to the origin. Add offsets to a departure to obtain the time at each stop. Times can cross midnight into the next WITA day. A zero headway means no departures in that period. The exact departure list takes precedence over a nominal interval. Departures and stations repeat on one representative weekday. The model does not include fares, crowding, delays, weather, Nyepi, or service disruptions.

**Walking and privacy.** Access routing uses an offline OpenStreetMap network. A blue route follows mapped streets with short endpoint connectors. Brown dotted lines show a fallback estimate. Crossings, sidewalks and entrances need field verification. No coordinates entered by the user are included in this repository.

## Working with the source

In the project root, run `node tools/check-network.cjs` to validate codes, paths, scheduled movements, connections and travel from each stop. Run `node tools/tables.cjs` to recreate the line, coverage, service and reference tables. Use Node.js 22 or later. The map and its data are already built. The large JavaScript assets contain compact arrays or compressed geographic layers. The original GIS data downloads are available from the source links.

Try `node tools/check-arrivals.cjs` for arrival deadlines. Run `node tools/compare.cjs` to reproduce the morning travel times from the old layout in `data/historical/initial.js` and the final network. Both use the same routing rules and street graph. For clarity, the historical file uses current labels on shared IDs. Only its geometry, timetables and stopping patterns are used. All eight pairs consist of existing stop IDs. None of these tests use personal addresses.

Use Python 3.11 or later with NumPy, SciPy and Shapely 2 to run `python tools/check-coverage.py`. It independently recalculates the catchments for every line and district from 442,796 grid points. In the NPZ file, `pop` is the estimated population of each cell and `x` and `y` are local coordinates in metres. Longitude = 115 + x / 110100 and latitude = −8 − y / 110600. Each district is evaluated against its own simplified polygon. Boundary differences and rounding can cause a small discrepancy between the sum of the district rows and the independent provincial count.

Run `python tools/standalone.py` for a single offline file at `out/Bali Transit.html`. This uses only the standard library and the files in `docs/`. The single file also supports local data exports without a server.

The diagram is a fixed layout with programmatically placed labels. See `tools/diagram/README.md` for the build instructions. The PDF uses Indonesian station names. On the web, diagram controls and the rest of the interface can be switched between English and Indonesian.

## Publishing

GitHub Pages serves the static files in `docs/` from the `main` branch. The custom hostname is set in `docs/CNAME`. The interactive map uses relative paths. All geographic data, fonts, route calculations and simulations are available locally.

## Credits

Street geography, landmarks, walkways, coastlines and bus paths use [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via the [Geofabrik Nusa Tenggara extract](https://download.geofabrik.de/asia/indonesia/nusa-tenggara.html). The downloadable transit database and derived OSM data are offered under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Neighbouring coasts use Natural Earth. Terrain uses Mapzen, USGS GMTED2010 and SRTM, and NOAA ETOPO1. See the [terrain credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

Population data are derived from Bondarenko et al., University of Southampton, WorldPop Indonesia 2025, R2025A v1, DOI 10.5258/SOTON/WP00839, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Administrative boundaries © Badan Informasi Geospasial, June 2026, via [dmxsan](https://huggingface.co/datasets/dmxsan/indonesia-admin-boundaries). The map uses simplified boundaries.

Inter, Plus Jakarta Sans and Lucide license texts are in `docs/`. The train illustration in `docs/train.webp` was made with OpenAI image generation. The original prompt is in `artwork.txt`.
