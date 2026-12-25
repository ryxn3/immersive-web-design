/* Textures: 102 photographed materials as page backgrounds and for 3D. They repeat without a seam. Public domain (CC0) from polyhaven.com.
   <section data-texture="red_brick">                      put it on any element, the content stays on top
   Options: data-size="900" how wide one tile is in pixels   data-calm=".5" quieter, for text on top (0 to 1)   data-tint="#7a4b2a" colour it   data-fixed stays still while the page scrolls
   By hand: Textures.put(element, 'oak_veneer', { size, calm, tint })   Textures.css('oak_veneer', { size })   Textures.names   Textures.info[name]
   In three.js: mesh.material = Textures.material(THREE, 'red_brick', { repeat: [2, 1] })      colour, bumps, shine and shadows in the cracks
   Files: textures/<name>.webp has light baked in, for pages.   textures/maps/<name>-color, -normal, -arm.webp are for 3D (arm = shadow, roughness, metal). */
(() => {
  const BASE = new URL('textures/', document.currentScript?.src ?? location.href).href;
  // name: [title, group, average colour, width of one tile in metres]
  const L = {
    oak_veneer: ['Oak veneer', 'Wood', '#a48159', 1.83],
    walnut_veneer: ['Walnut veneer', 'Wood', '#ac8b73', 1.0],
    european_walnut_veneer: ['European walnut veneer', 'Wood', '#ad8b71', 1.0],
    black_oak_veneer: ['Black oak veneer', 'Wood', '#6c6359', 1.0],
    rosewood: ['Rosewood', 'Wood', '#703410', 2.43],
    white_maple_veneer: ['White maple veneer', 'Wood', '#e8d8bc', 1.0],
    olive_veneer: ['Olive veneer', 'Wood', '#dcbb9a', 1.0],
    herringbone_parquet: ['Herringbone parquet', 'Wood', '#96724f', 3.4],
    diagonal_parquet: ['Diagonal parquet', 'Wood', '#a76837', 2.36],
    wood_floor_deck: ['Wood floor deck', 'Wood', '#6d330e', 1.8],
    wood_table_worn: ['Wood table worn', 'Wood', '#543015', 0.55],
    weathered_brown_planks: ['Weathered brown planks', 'Wood', '#614c3a', 1.8],
    blue_painted_planks: ['Blue painted planks', 'Wood', '#536363', 1.0],
    black_painted_planks: ['Black painted planks', 'Wood', '#191b20', 1.6],
    wood_peeling_paint_weathered: ['Wood peeling paint weathered', 'Wood', '#48443b', 0.76],
    bamboo_wall: ['Bamboo wall', 'Wood', '#816851', 2.0],
    plywood: ['Plywood', 'Wood', '#7d6040', 0.5],
    oriented_strand_board: ['Oriented strand board', 'Wood', '#bd9872', 2.51],
    bark_brown: ['Bark brown', 'Wood', '#554d39', 1.0],
    pine_bark: ['Pine bark', 'Wood', '#65513f', 2.0],
    marble: ['Marble slabs', 'Stone', '#b49f7b', 1.5],
    granite_tile: ['Granite tile', 'Stone', '#4f4f50', 2.3],
    grey_stone: ['Polished grey stone', 'Stone', '#655e55', 1.7],
    slab_tiles: ['Slab tiles', 'Stone', '#3e3a34', 2.37],
    cobblestone_floor: ['Cobblestone floor', 'Stone', '#8a8479', 2.0],
    mossy_cobblestone: ['Mossy cobblestone', 'Stone', '#766b4c', 2.0],
    large_pebbles: ['Large pebbles', 'Stone', '#3f372f', 2.0],
    rock_boulder_dry: ['Rock boulder dry', 'Stone', '#a89c8d', 1.8],
    rock_face: ['Rock face', 'Stone', '#836950', 2.7],
    cliff_side: ['Cliff side', 'Stone', '#7d5332', 1.83],
    mossy_rock: ['Mossy rock', 'Stone', '#6a6855', 3.0],
    stone_wall: ['Stone wall', 'Stone', '#9e8e77', 2.0],
    castle_slate: ['Castle slate wall', 'Stone', '#756b57', 2.5],
    marble_mosaic_tiles: ['Marble mosaic tiles', 'Stone', '#836f60', 2.0],
    terrazzo_tiles: ['Terrazzo tiles', 'Stone', '#8c6f59', 2.0],
    red_brick: ['Red brick', 'Brick', '#8f6750', 1.4],
    old_red_brick: ['Old red brick', 'Brick', '#665048', 1.0],
    castle_brick: ['Castle brick', 'Brick', '#6d513d', 1.5],
    basket_brick: ['Basketweave brick', 'Brick', '#837262', 2.0],
    herringbone_brick: ['Herringbone brick', 'Brick', '#4c392a', 1.8],
    concrete_block_wall: ['Concrete block wall', 'Brick', '#453e32', 2.0],
    sandstone_blocks: ['Sandstone blocks', 'Brick', '#ad9a83', 3.0],
    concrete_floor_worn: ['Concrete floor worn', 'Concrete and plaster', '#575855', 3.0],
    concrete_wall: ['Concrete wall', 'Concrete and plaster', '#8d8470', 2.16],
    brushed_concrete: ['Brushed concrete', 'Concrete and plaster', '#6a6257', 2.5],
    gravel_concrete: ['Gravel concrete', 'Concrete and plaster', '#5c5b54', 2.1],
    peeling_painted_wall: ['Peeling painted wall', 'Concrete and plaster', '#936a5b', 1.8],
    white_plaster: ['White plaster', 'Concrete and plaster', '#827c70', 1.0],
    beige_wall: ['Beige wall', 'Concrete and plaster', '#a08e7a', 3.0],
    clay_plaster: ['Clay plaster', 'Concrete and plaster', '#745c3d', 2.0],
    patterned_plaster_wall: ['Patterned plaster wall', 'Concrete and plaster', '#b69b87', 1.8],
    damaged_plaster: ['Damaged plaster', 'Concrete and plaster', '#958473', 1.85],
    long_white_tiles: ['Long white tiles', 'Tiles', '#cec8b8', 1.27],
    interior_tiles: ['Interior tiles', 'Tiles', '#ae9b87', 1.9],
    clay_roof_tiles: ['Clay roof tiles', 'Tiles', '#8b4c29', 2.5],
    rounded_square_tiled_wall: ['Rounded square tiled wall', 'Tiles', '#837564', 2.0],
    patio_tiles: ['Patio tiles', 'Tiles', '#b28257', 2.15],
    denim_fabric: ['Denim fabric', 'Cloth', '#44647e', 0.1],
    rough_linen: ['Rough linen', 'Cloth', '#8ba3c4', 0.27],
    hessian: ['Hessian', 'Cloth', '#8c7859', 0.27],
    velour_velvet: ['Velour velvet', 'Cloth', '#ac2d47', 0.28],
    ribbed_corduroy: ['Ribbed corduroy', 'Cloth', '#858b7a', 0.27],
    curly_teddy_natural: ['Curly teddy natural', 'Cloth', '#d6c1ac', 0.34],
    knitted_fleece: ['Knitted fleece', 'Cloth', '#554c3f', 0.27],
    wool_boucle: ['Wool boucle', 'Cloth', '#756c60', 0.31],
    herringbone_wool: ['Herringbone wool', 'Cloth', '#77736f', 0.27],
    gingham_check: ['Gingham check', 'Cloth', '#7b9285', 0.28],
    quatrefoil_jacquard: ['Quatrefoil jacquard', 'Cloth', '#960421', 0.28],
    floral_jacquard: ['Floral jacquard', 'Cloth', '#414044', 0.25],
    crepe_satin: ['Crepe satin', 'Cloth', '#dcae77', 0.26],
    tatami_mat: ['Tatami mat', 'Cloth', '#8f8260', 1.8],
    brown_leather: ['Brown leather', 'Leather', '#502d11', 0.4],
    leather_red: ['Leather red', 'Leather', '#a19e8c', 0.6],
    leather_white: ['Leather white', 'Leather', '#93907e', 0.3],
    soft_leather: ['Soft leather', 'Leather', '#714316', 0.5],
    metal_plate: ['Metal plate', 'Metal', '#3d311c', 0.5],
    corrugated_iron: ['Corrugated iron', 'Metal', '#adb6b1', 1.12],
    green_metal_rust: ['Green metal rust', 'Metal', '#3e4c33', 1.0],
    rust: ['Coarse rust', 'Metal', '#633a20', 2.2],
    rusty_metal: ['Rusty metal', 'Metal', '#a48956', 1.0],
    blue_metal: ['Blue painted metal', 'Metal', '#2a404f', 2.5],
    metal_grate_rusty: ['Metal grate rusty', 'Metal', '#835433', 0.5],
    container: ['Shipping container', 'Metal', '#59844e', 1.94],
    mossy_leaves: ['Mossy leaves', 'Ground', '#7f6434', 3.0],
    forest_floor: ['Forest floor', 'Ground', '#7a714e', 2.0],
    leafy_grass: ['Leafy grass', 'Ground', '#8e7c54', 2.0],
    mud_leaves: ['Leaves on mud', 'Ground', '#605030', 1.3],
    coast_sand: ['Coast sand', 'Ground', '#83735c', 15.0],
    beach_above: ['Beach from above', 'Ground', '#877d72', 30.0],
    sand: ['Sand', 'Ground', '#a2926d', 1.5],
    snow: ['Fresh snow', 'Ground', '#919192', 2.0],
    footprint_snow: ['Trampled snow', 'Ground', '#b4b2b1', 2.0],
    ganges_river_pebbles: ['Ganges river pebbles', 'Ground', '#786e62', 2.16],
    gravel_floor: ['Gravel floor', 'Ground', '#9d998f', 2.0],
    cracked_mud: ['Cracked mud', 'Ground', '#c39f7a', 1.5],
    moon_dust: ['Moon dust', 'Ground', '#7d766c', 3.1],
    asphalt: ['Asphalt', 'Ground', '#54544f', 3.0],
    red_sand: ['Red sand', 'Ground', '#7e5844', 3.0],
    running_track: ['Running track', 'More', '#6a7b83', 2.42],
    polystyrene: ['Polystyrene', 'More', '#d7d9d9', 1.5],
    thatch: ['Thatched roof', 'More', '#4e4a44', 0.54],
    decrepit_wallpaper: ['Decrepit wallpaper', 'More', '#7a6d60', 2.5],
  };
  const url = (n, map) => { if (!L[n]) throw new Error(`Textures: "${n}" does not exist`); return BASE + (map ? `maps/${n}-${map}` : n) + '.webp'; };
  const css = (n, { size = 900, calm = 0 } = {}) => { const v = Math.min(1, Math.max(0, +calm)), t = L[n]?.[2], a = Math.round(v * 255).toString(16).padStart(2, '0'); return (v ? `linear-gradient(${t}${a}, ${t}${a}), ` : '') + `url("${url(n)}") 0 0 / ${+size}px`; };
  function put(el, name, o = {}) {
    el = typeof el === 'string' ? document.querySelector(el) : el; const d = { ...el.dataset, ...o }; name ??= d.texture;
    el.style.background = css(name, d); el.style.backgroundColor = L[name][2]; if (d.fixed != null && d.fixed !== false) el.style.backgroundAttachment = 'fixed';
    el._tint?.remove(); el._tint = null;
    if (d.tint) { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.style.isolation = 'isolate'; const i = el._tint = document.createElement('i'); i.setAttribute('aria-hidden', 'true'); i.style.cssText = 'position:absolute;inset:0;z-index:-1;mix-blend-mode:color;pointer-events:none'; i.style.background = d.tint; el.prepend(i); }
    return el;
  }
  function material(THREE, name, { repeat = [1, 1], normal = 1, onLoad, ...rest } = {}) {
    const load = new THREE.TextureLoader(new THREE.LoadingManager(onLoad)), get = (map, colour) => { const t = load.load(url(name, map)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; if (colour) t.colorSpace = THREE.SRGBColorSpace; return t; }, arm = get('arm');
    return new THREE.MeshStandardMaterial({ map: get('color', true), normalMap: get('normal'), normalScale: new THREE.Vector2(normal, normal), aoMap: arm, roughnessMap: arm, metalnessMap: arm, roughness: 1, metalness: 1, ...rest });
  }
  const scan = (root = document) => root.querySelectorAll('[data-texture]').forEach(e => put(e));
  globalThis.Textures = { put, scan, css, url, material, names: Object.keys(L), info: Object.fromEntries(Object.entries(L).map(([k, [title, group, tone, metres]]) => [k, { title, group, tone, metres }])) };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', () => scan()) : scan();
})();
