"""Produce the static Busan model data. Run from the project root."""
import json
import math
import random
from pathlib import Path
from subprocess import run

import numpy as np
from PIL import Image
from shapely import Polygon, LineString, Point, box, union_all, polygonize, get_parts, make_valid
from shapely.affinity import rotate
from shapely.geometry import shape

cache = Path('data')
cache.mkdir(exist_ok=True)
rng = random.Random(1876)
area = box(-1000, -1000, 1000, 1000)
lon0, lat0 = 129.0344, 35.0984


def fetch(name, *args):
    target = cache / name
    if not target.exists():
        run(['curl', '--compressed', '-fsSL', '--retry', '2', *args, '-o', str(target)], check=True)
    return target


overpass = ('[out:json][timeout:60][bbox:35.088,129.022,35.109,129.047];'
            '(way[building];way[highway];way[natural];way[landuse];way[leisure];'
            'way[man_made];way[amenity=parking];node[tourism];node[historic];node[natural=tree];);out geom;')
osm = json.loads(fetch('busan.json', '-G', '--data-urlencode', 'data='+overpass,
                       'https://overpass-api.de/api/interpreter').read_text())
if not (cache / 'build.geojson').exists():
    run(['overturemaps', 'download', '--release=2026-11-18.0',
         '--bbox=129.0233,35.0892,129.0455,35.1076', '-f', 'geojson',
         '--type=building', '-o', 'data/build.geojson'], check=True)


def local(lon, lat):
    return round((lon-lon0)*91195, 1), round((lat0-lat)*110941, 1)


def coords(g):
    return [[round(x, 1), round(y, 1)] for x, y in g.coords]


def contour(g):
    return coords(g.exterior)[:-1]


def polygons(geom):
    return [p for p in get_parts(geom) if p.geom_type == 'Polygon' and p.area > 2]


ways = {w['id']: (w['tags'], LineString([local(p['lon'], p['lat']) for p in w['geometry']]))
        for w in osm['elements'] if w['type'] == 'way'}
coast = union_all([g for t, g in ways.values() if t.get('natural') == 'coastline'])
blocks = get_parts(polygonize(get_parts(union_all([area.boundary, coast]))))
ocean = next(g for g in blocks if g.contains(Point(700, 50)))
land = area.difference(ocean)
parks = [p for t, g in ways.values() if t.get('leisure') == 'park'
         for p in polygons(Polygon(g).buffer(0).intersection(land))]

# Heights have noisy rooftop samples. Smooth the city and blend it into level quays.
tiles = [Image.open(fetch(f'{n}.png', f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/7032/{n}.png'))
         for n in [3241, 3242]]
dem = np.vstack([np.asarray(im, float) for im in tiles]) @ [256, 1, 1/256] - 32768
for _ in range(5):
    a = np.pad(dem, 1, mode='edge')
    dem = (a[1:-1, :-2] + a[1:-1, 2:] + a[:-2, 1:-1] + a[2:, 1:-1] + 4 * dem)/8


def smooth(v):
    t = max(0, min(1, v))
    return t*t*(3-2*t)


def height(x, z):
    u = ((x/91195+lon0+180) / 360 * 8192 - 7032)*256 - .5
    v = ((1-math.asinh(math.tan(math.radians(lat0-z/110941)))/math.pi)*4096 - 3241)*256 - .5
    u = max(0, u)
    i, j = int(u), int(v)
    h = (dem[j:j+2, i:i+2] @ [1+i-u, u-i]) @ [1+j-v, v-j]
    h = 4.5 + max(0, h-9)*smooth((coast.distance(Point(x,z))-12)/105)
    # Terrace the tower, the plaza and the bell along the axis of the actual staircase.
    a, b = abs(.8716*(x+198)-.4902*(z+321)), .4902*(x+198)+.8716*(z+321)
    top = 65 - 12*smooth((b-19)/33) - 5*smooth((b-120)/14)
    blend = smooth((97-a)/54)*smooth((b+70)/46)*smooth((222-b)/64)
    return round(10 * (h + (top-h)*blend))


grid = [height(x,z) for z in range(-1000,1001,10) for x in range(-1000,1001,10)]
assert len(grid) == 201*201 and 640 <= grid[68*201+80] <= 655

roads, paving, strips, traffic = [], [], [], []
walk = {'steps', 'path', 'footway', 'cycleway', 'pedestrian'}
widths = {'trunk': 11, 'primary': 16, 'secondary': 10, 'tertiary': 7, 'residential': 5,
          'service': 3.5, 'unclassified': 5, 'steps': 2, 'footway': 1.8, 'path': 1.6,
          'cycleway': 2, 'pedestrian': 6}
for key, (t, g) in ways.items():
    kind = t.get('highway', '')
    if not kind or 'tunnel' in t or t.get('indoor') == 'yes' or t.get("access") == "private":
        continue
    if g.is_ring and t.get('area') == 'yes':
        paving.append(Polygon(g))
        continue
    bridge = 'bridge' in t
    if bridge and key not in [117608555, 59528595]:
        continue
    lanes = t.get('lanes', '')
    w = int(lanes)*3.2 if lanes.isdigit() else widths.get(kind, 4)
    if key == 46725126:
        w = 4
    if key == 117608555:
        w = 25.3
    if key == 59528595:
        w = 19
    category = 4 if bridge else 0 if kind in walk else 3 if w >= 9 else 2 if w > 5 else 1
    for line in get_parts(g.intersection(area)):
        if line.length < .5:
            continue
        points = coords(line.simplify(.25))
        roads.append([category, round(w,1), points])
        strips.append(line.buffer(7.2 if key==46725126 else w/2 + (1.6 if w>7 else .7), quad_segs=2))
        if category == 3 and line.length > 180:
            traffic.append([len(roads)-1, t.get('oneway') == 'yes'])

# Keep surveyed footprints, then add only non-overlapping Overture features.
buildings, used = [], []
special = {480601129, 690176796, 690176797, 1292592748, 382696296, 243769199, 764492639}
protected = [Polygon(ways[k][1]).buffer(1) for k in special]
protected += [box(128,-100,300,222), box(-253,-365,-97,-180),
              box(-434,160,-266,229), box(8,188,152,267),
              LineString([(146,166),(233,478)]).buffer(14.2)]
base = land.buffer(-4)
roadbed = union_all(strips)
exclusion = union_all(protected)
open_land = base.difference(union_all([exclusion, roadbed, *parks, *paving]))
edge = coast.buffer(12)
shipping = union_all([box(318,-1000,1000,192), box(-1000,340,-702,1000),
                      box(-290,450,160,980), box(255,145,1000,315)])
counts = [0,0,0]


def add_building(g, source, h=None):
    if g.area < 19 or g.minimum_rotated_rectangle.area > g.area*3 or g.length > 800:
        return
    x, z = g.centroid.coords[0]
    if not h:
        warehouse = shipping.contains(Point(x,z))
        tall = x > -290 and x < 330 and z < 120 and g.area > 340
        floors = rng.randint(1,3) if warehouse else rng.randint(5,13) if tall else rng.randint(2,6)
        if z < -570 and x < -285:
            floors = rng.randint(1,4)
        if g.area < 95:
            floors = min(3, floors)
        h = floors*3.2 + rng.uniform(0,1.4)
    ring = contour(g.simplify(.38))
    if len(ring) < 3:
        return
    buildings.append([round(h,1), ring])
    counts[source] += 1
    used.append(g)


for key, (t,g) in ways.items():
    if not t.get('building') or key in special or not g.is_ring:
        continue
    building = Polygon(g).buffer(0)
    h = t.get('height', '')
    floors = t.get('building:levels','')
    value = float(h) if h.replace('.','').isdigit() else int(floors)*3.2 if floors.isdigit() else 0
    for p in polygons(building.intersection(base).difference(exclusion)):
        if p.area > building.area*.4:
            add_building(p,0,value)

vacant = open_land.difference(union_all(used).buffer(.45))
for feature in json.loads((cache / 'build.geojson').read_text())['features']:
    props = feature['properties']
    if props['sources'][0]['dataset'] == 'OpenStreetMap':
        continue
    geom = shape(feature['geometry'])
    for p in get_parts(geom):
        p = make_valid(Polygon([local(*v) for v in p.exterior.coords]))
        for part in polygons(p.intersection(vacant)):
            if part.area > .65*p.area:
                add_building(part,1,props.get('height'))

# Subdivide gaps along the street grid; these lots are illustrative, not survey data.
vacant = open_land.difference(union_all(used).buffer(1)).difference(edge)
vacant = vacant.difference(union_all([box(310,-1000,1000,150), box(-740,-1000,-380,-900),
                                   box(730,300,940,550), box(-800,305,-670,1000)]))
for block in polygons(vacant.buffer(-2.4,quad_segs=1).buffer(2.1,quad_segs=1)):
    if block.area < 95:
        continue
    a,b,*_ = block.minimum_rotated_rectangle.exterior.coords
    angle = math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))
    aligned = rotate(block, -angle, origin=(0,0))
    x0,z0,x1,z1 = aligned.bounds
    z = z0
    while z < z1-5:
        depth = rng.uniform(12,25)
        x = x0
        while x < x1-5:
            width = rng.uniform(9,22)
            if rng.random() > .091:
                for lot in polygons(aligned.intersection(box(x,z,x+width-.85,z+depth-1.4))):
                    if lot.area > 58 and lot.length < lot.area*.62:
                        add_building(rotate(lot,angle,origin=(0,0)),2)
            x += width
        z += depth

# Plant trees clear of the paths, plazas, landmarks, and building roofs.
plaza = rotate(box(-226,-353,-170,-157), -29.36, origin=(-198,-321))
green = union_all(parks+[box(-740,-1000,-380,-900)]).intersection(land)
apron = rotate(box(-216,-194,-158,-129), -29.36, origin=(-198,-321))
groves = green.difference(union_all([plaza, apron, *paving, *protected[:4], *used, roadbed]).buffer(1.6))
trees = []
for p in polygons(groves):
    x0,z0,x1,z1 = p.bounds
    for x in np.arange(x0,x1,5.0):
        for z in np.arange(z0,z1,5.0):
            q = Point(x+rng.uniform(-2,2), z+rng.uniform(-2,2))
            if p.contains(q) and rng.random()>.08:
                trees.append([round(q.x,1),round(q.y,1)])
print('Buildings (OSM, Overture, estimated):', counts, 'Trees:',len(trees),'Roads:',len(roads))
assert counts[0]>500 and counts[1]>500 and counts[2]>300 and len(trees)>1000
assert land.contains(Point(-198,-321)) and not land.contains(Point(190,322))
result = dict(land=[contour(g) for g in polygons(land)], parks=[contour(g) for g in polygons(green)],
              paving=[contour(g) for g in paving], roads=roads, traffic=traffic,
              buildings=buildings, trees=trees, heights=grid, counts=counts, street=coords(ways[46725126][1]),
              coast=[coords(g) for g in get_parts(coast.intersection(area)) if g.length>3])
Path('public/busan.json').write_text(json.dumps(result, separators=(',',':')))
