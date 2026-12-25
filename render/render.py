"""Renders the places of the library on a computer with a strong graphics card.

  python render.py              a quick test of the river, then every waiting place in full quality
  python render.py test         only the quick test of the river
  python render.py river mesa   only these places
  python render.py add          put the finished pictures into the library (needs: pip install pillow numpy)

Options: --size 1920  --samples 256  --blender "path to blender.exe"  --cpu
Finished places are skipped, so you can stop with Ctrl+C and start again later."""
import argparse, glob, os, re, shutil, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); S = HERE+'/scene'; OUT = S+'/ev/out'; DONE = S+'/ev/final'
WAITING = 'river rice_terraces lagoon meadow jungle canyon mesa arch glacier tundra snow_village milky_way_lake city_night neon_alley hoodoos cactus_desert oasis volcano lava_field mars moon ice_planet fjord iceberg_bay above_clouds autumn_forest birch_wood redwoods bamboo_grove cherry_blossom tulip_field wheat_field savanna swamp sunken_temple tropical_beach karst_islands lighthouse_cape waterfall hot_springs storm_plains coral_reef kelp_forest glow_forest floating_islands camp_night'.split()

def blender(given):
    env = os.environ.get('BLENDER'); found = [p for p in (given, env, shutil.which('blender')) if p and os.path.exists(p)]
    if found: return found[0]
    ver = lambda p: [int(x) for x in re.findall(r'\d+', os.path.basename(os.path.dirname(p)))]
    c = sorted(glob.glob('C:/Program Files/Blender Foundation/Blender */blender.exe')+glob.glob('/Applications/Blender*.app/Contents/MacOS/Blender'), key=ver)
    if not c: sys.exit('Blender was not found. Get it from https://www.blender.org/download/ and start this again,\nor give its place with --blender "path to blender.exe".')
    return c[-1]

def render(exe, name, width, samples, gpu):
    log = f'{S}/ev/logs/{name}-{width}.log'; os.makedirs(os.path.dirname(log), exist_ok=True); os.makedirs(OUT, exist_ok=True); t = time.time()
    env = dict(os.environ, TH=str(os.cpu_count() or 8), **({'GPU': '1'} if gpu else {})); print(f'{name} ({width} wide, {samples} samples) ...', flush=True)
    with open(log, 'w', encoding='utf8', errors='replace') as f:
        p = subprocess.Popen([exe, '-b', S+'/bl/web-models.blend', '-P', S+'/ev/env.py', '--', name, str(width), str(samples), S+'/bl/'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding='utf8', errors='replace', env=env); ok = False
        try:
            for line in p.stdout:
                f.write(line); ok |= f'DONE {name}' in line
                if 'graphics card' in line: print('  ', line.strip('> \n'), flush=True)
        except KeyboardInterrupt: p.kill(); print('Stopped.'); sys.exit(1)
        p.wait()
    print(f'   {"done" if ok else "FAILED, see "+log} after {time.time()-t:.0f} s', flush=True); return ok

def add():
    try: import numpy, PIL
    except ImportError: sys.exit('First run: pip install pillow numpy')
    P = os.path.dirname(HERE).replace('\\', '/'); names = sorted(os.path.basename(f)[:-6] for f in glob.glob(DONE+'/*_d.png'))
    if not names: sys.exit('There are no finished pictures yet.')
    for c in (['web.py', P+'/assets/environments', *names], ['list.py', P], ['places.py', P]): subprocess.run([sys.executable, *c], cwd=S+'/ev', check=True)
    print('In the library now:', ', '.join(names))

if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('what', nargs='*'); a.add_argument('--size', type=int, default=1920); a.add_argument('--samples', type=int, default=256); a.add_argument('--blender'); a.add_argument('--cpu', action='store_true'); a = a.parse_args()
    if a.what == ['add']: add(); sys.exit()
    known = set(re.findall(r'^def e_(\w+)', open(S+'/ev/env.py', encoding='utf8').read()+open(S+'/ev/nature.py', encoding='utf8').read(), re.M)); test = a.what == ['test']; names = ['river'] if test else a.what or WAITING
    if set(names)-known: sys.exit('Unknown place: '+', '.join(sorted(set(names)-known))+'\nKnown: '+', '.join(sorted(known)))
    exe = blender(a.blender); print('Blender:', exe)
    sys.path.insert(0, HERE); import nature
    if not nature.fetch(S+'/web/de'): sys.exit(1)
    if test or not a.what:
        t = f'{HERE}/test-river.png'
        if test or not os.path.exists(t):
            if not render(exe, 'river', 960, 48, not a.cpu): sys.exit(1)
            shutil.copy(OUT+'/river.png', t); print('   Look at', t)
        if test: sys.exit()
    os.makedirs(DONE, exist_ok=True); bad = []
    for n in names:
        if not a.what and os.path.exists(f'{DONE}/{n}_d.png'): print(n, 'is already finished'); continue
        if render(exe, n, a.size, a.samples, not a.cpu): [shutil.copy(f'{OUT}/{n}{e}.png', DONE) for e in ('', '_d')]
        else: bad.append(n)
    print('Pictures are in', DONE, *(['\nFailed:', *bad] if bad else ['\nPut them into the library with: python render.py add']))
