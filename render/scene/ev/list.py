# names, groups, phone focus, air and sound -> environments.js; colours are measured from the picture
import sys,os,re,json,numpy as np
from PIL import Image
P=sys.argv[1]
L='''canyon|River canyon|Desert|.5|dust|stream
mesa|Table mountains|Desert|.36|dust|wind
arch|Stone arch|Desert|.5|dust|wind
hoodoos|Stone needles|Desert|.5|dust|wind
cactus_desert|Cactus desert|Desert|.25|dust|crickets
oasis|Oasis|Desert|.78|pollen|birds
salt_flat|Salt flat|Desert|.7|dust|wind
volcano|Volcano at night|Fire and space|.5|sparks|fire
lava_field|Lava field|Fire and space|.7|sparks|fire
mars|Mars|Fire and space|.4|sand|wind
moon|Moon with Earth above|Fire and space|.6|none|space
ringed_planet|Ringed planet|Fire and space|.42|none|space
ice_planet|Ice planet|Fire and space|.4|snow|space
nebula|Inside a nebula|Fire and space|.5|dust|space
fjord|Fjord|Mountains and ice|.62|mist|waves
glacier|Glacier|Mountains and ice|.4|snow|wind-snow
iceberg_bay|Bay of icebergs|Mountains and ice|.65|snow|waves
tundra|Autumn tundra|Mountains and ice|.45|mist|wind
above_clouds|Above the clouds|Mountains and ice|.5|mist|wind
snow_village|Village in the snow|Mountains and ice|.3|snow|wind-snow
ice_cave|Ice cave|Mountains and ice|.5|snow|wind-snow
hot_springs|Hot springs|Mountains and ice|.5|mist|bubbles
autumn_forest|Autumn forest|Forest|.5|leaves|wind-trees
birch_wood|Birch wood|Forest|.4|pollen|birds
redwoods|Giant trees|Forest|.5|pollen|wind-trees
bamboo_grove|Bamboo grove|Forest|.5|pollen|wind-trees
jungle|Jungle|Forest|.4|pollen|birds
swamp|Swamp|Forest|.5|glow|crickets
sunken_temple|Lost temple|Forest|.5|pollen|birds
glow_forest|Glowing forest|Forest|.5|glow|crickets
waterfall|Waterfall|Forest|.5|mist|stream
cherry_blossom|Cherry blossom|Fields|.7|petals|birds
lavender_field|Lavender field|Fields|.5|pollen|crickets
tulip_field|Tulip field|Fields|.6|pollen|birds
sunflower_field|Sunflowers|Fields|.4|pollen|crickets
wheat_field|Wheat field|Fields|.36|pollen|wind
meadow|Flower meadow|Fields|.5|pollen|birds
rice_terraces|Rice terraces|Fields|.6|pollen|stream
savanna|Savanna|Fields|.5|dust|crickets
storm_plains|Storm over the plains|Fields|.5|dust|thunder-far
tropical_beach|Tropical beach|Water|.5|mist|waves
karst_islands|Limestone islands|Water|.5|mist|waves
river|Mountain river|Water|.5|mist|stream
lagoon|Lagoon|Water|.5|mist|waves
basalt_coast|Basalt coast|Water|.5|mist|waves
lighthouse_cape|Lighthouse|Water|.5|mist|waves
coral_reef|Coral reef|Water|.5|bubbles|underwater
kelp_forest|Kelp forest|Water|.5|bubbles|underwater
milky_way_lake|Lake under the Milky Way|Water|.5|mist|crickets
camp_night|Night camp|Fantasy and city|.5|sparks|fire
crystal_cave|Crystal cave|Fantasy and city|.5|glow|warm-swell
floating_islands|Floating islands|Fantasy and city|.5|mist|wind
city_night|City at night|Fantasy and city|.5|dust|rain
neon_alley|Neon alley|Fantasy and city|.5|dust|rain
gallery|Gallery|Rooms|.5|dust|none
greenhouse|Greenhouse|Rooms|.5|pollen|birds
studio|Photo studio|Rooms|.5|dust|none'''
hx=lambda c:'#%02x%02x%02x'%tuple(int(min(255,max(0,v))) for v in c); out=[]
for l in L.split('\n'):
    n,t,g,f,a,s=l.split('|'); p=f'{P}/assets/environments/{n}-thumb.webp'
    if not os.path.exists(p): continue
    im=np.asarray(Image.open(p).convert('RGB').resize((96,54))).reshape(-1,3).astype(float); lu=im@[.3,.59,.11]; o=np.argsort(lu); k=len(o); d,b=im[o[:k//8]].mean(0),im[o[-k//10:]].mean(0); mid=im[o[k//5:-k//5]]; sa=mid.max(1)-mid.min(1); m=mid[np.argsort(-sa)[:len(mid)//4]].mean(0)
    out.append(f"  {n}: ['{t}', '{g}', {f}, '{a}', ['{hx(d)}', '{hx(m)}', '{hx(b)}'], '{s}'],")
f=P+'/assets/environments.js'; s=open(f,encoding='utf8').read()
body='{\n'+'\n'.join(out)+'\n}'; s=re.sub(r"/\*LIST\*/.*?/\*END\*/",lambda m:'/*LIST*/'+body+'/*END*/',s,flags=re.S); open(f,'w',encoding='utf8',newline='\n').write(s); print(len(out))
