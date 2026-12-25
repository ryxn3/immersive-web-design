"""Downloads the photographed ground, scanned plants, rocks and skies the scenes use (Poly Haven, CC0, about 500 MB).
Every file is checked against the checksum Poly Haven gives. Files that are already there are kept."""
import hashlib, json, os, shutil, urllib.request
from concurrent.futures import ThreadPoolExecutor
TEX = 'aerial_grass_rock aerial_rocks_02 brown_mud_02 brown_mud_leaves_01 burned_ground_01 cliff_side coast_sand_01 coast_sand_rocks_02 coral_gravel dark_rock dry_river_pebbles forest_floor forest_ground_04 forest_leaves_02 forest_leaves_03 forrest_ground_01 ganges_river_pebbles leafy_grass marble_cliff_03 moon_01 mossy_rock red_laterite_soil_stones red_sand river_small_rocks rock_06 rock_boulder_dry rock_face_03 rocky_terrain_02 sand_01 snow_02 snow_field_aerial sparse_grass withered_grass'.split()
MOD = 'boulder_01 celandine_01 dandelion_01 dead_tree_trunk dead_tree_trunk_02 dry_branches_medium_01 fern_02 fir_sapling fir_sapling_medium grass_medium_01 moss_01 namaqualand_boulder_02 namaqualand_boulder_04 namaqualand_boulder_06 nettle_plant pine_sapling_small rock_07 rock_09 rock_moss_set_01 rock_moss_set_02 root_cluster_01 shrub_02 stone_01 tree_stump_01 weed_plant_02'.split()
SKY = ['kloofendal_misty_morning_puresky']
UA = {'User-Agent': 'immersive-web-design-render/1.0'}

def get(url):
    for _ in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
        except Exception as e: err = e
    raise err

def save(x, path, base):
    path = os.path.abspath(path)
    assert path.startswith(os.path.abspath(base)+os.sep) and x['url'].startswith('https://dl.polyhaven.org/'), 'unexpected address'
    if os.path.exists(path) and os.path.getsize(path) == x['size']: return
    os.makedirs(os.path.dirname(path), exist_ok=True); data = get(x['url'])
    assert hashlib.md5(data).hexdigest() == x['md5'], 'damaged download'
    with open(path, 'wb') as f: f.write(data)

def fetch(to):
    if os.path.exists(to+'/complete.txt'): return True
    os.makedirs(to, exist_ok=True); assert shutil.disk_usage(to).free > 3e9, 'less than 3 GB free on this drive'
    print('Downloading plants, rocks and skies (once)...', flush=True); bad = []
    def one(job):
        kind, i = job
        try:
            f = json.loads(get('https://api.polyhaven.com/files/'+i))
            if kind == 't':
                for m, r in (('Diffuse','2k'), ('Rough','1k'), ('Displacement','1k')): save(f[m][r]['jpg'], f'{to}/tex/{i}-{m}.jpg', to)
            elif kind == 'm':
                g = f['gltf']['2k']['gltf']; save(g, f'{to}/mod/{i}/{i}.gltf', to)
                for n, x in g.get('include', {}).items(): save(x, f'{to}/mod/{i}/{n}', f'{to}/mod/{i}')
            else: save(f['hdri']['4k']['hdr'], f'{to}/sky/{i}.hdr', to)
            print('  ', i, flush=True)
        except Exception as e: bad.append(f'{i}: {e!r}')
    with ThreadPoolExecutor(5) as t: list(t.map(one, [('m', i) for i in MOD]+[('t', i) for i in TEX]+[('s', i) for i in SKY]))
    if bad: print('These did not download, start again to retry:', *bad, sep='\n  '); return False
    open(to+'/complete.txt', 'w').write('ok'); return True
