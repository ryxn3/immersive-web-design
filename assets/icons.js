/* Icons: line icons that move, each in its own way. No dependencies, plain script, drawn as SVG in the text colour.
   <button><i data-icon="bell"></i> Notifications</button>          moves when the button is pointed at or focused
   data-on="view"   once, when it scrolls into sight      data-on="loop"   all the time      data-on="click"
   Two-state icons (menu, play, like, lock, eye, theme ...):  <button data-icon="menu" aria-label="Menu" aria-pressed="false"></button>
     On a button they flip by themselves on click and keep aria-pressed right. Set aria-pressed (or aria-expanded) yourself and the icon follows.
   Size and colour come from the text: font-size and color. Line thickness: --icon-line: 1.5
   By hand: Icons.play(element); Icons.svg('bell') gives the SVG text; Icons.svg('bell', { alone: true }) one that also moves in an <img> or on its own. */
(() => {
  // A part is "path>movement@x,y+delay". In paths, O x,y,r is a circle and R x,y,w,h,r a rounded rectangle. A fourth field moves the whole icon.
  // Two-state parts: >A only when off, >B only when on, >T{...} moved by this transform when on, >F filled when on.
  const gear = (() => { let d = ''; for (let i = 0; i < 8; i++) for (const [a, r] of [[-.30, 6.7], [-.19, 9.2], [.19, 9.2], [.30, 6.7]]) { const t = (i + a * 1.05) * Math.PI / 4 * 1; d += `${d ? 'L' : 'M'}${(12 + r * Math.sin(t)).toFixed(2)} ${(12 - r * Math.cos(t)).toFixed(2)}`; } return d + 'z'; })();
  const rays = (n, a, b, off = 0) => Array.from({ length: n }, (_, i) => { const t = (i + off) / n * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); return `M${(12 + a * s).toFixed(2)} ${(12 - a * c).toFixed(2)}L${(12 + b * s).toFixed(2)} ${(12 - b * c).toFixed(2)}`; });
  const L = {
    // interface
    search: ['Interface', 'Search', 'O10.5,10.5,6.5|M15.3 15.3L21 21', 'look'],
    settings: ['Interface', 'Settings', gear + '|O12,12,2.9', 'turn'],
    sliders: ['Interface', 'Adjust', 'M3 7.5h18M3 16.5h18>dim|O8.5,7.5,2.3>slideR>S|O15.5,16.500,2.3>slideL>S'],
    home: ['Interface', 'Home', 'M3 11.8L12 4l9 7.800|M5.800 9.500V20h12.400V9.500|M9.800 20v-5.800h4.400V20>growY@12,20'],
    bell: ['Interface', 'Bell', 'M5 17.5h14l-1.300-2.200V11a5.700 5.700 0 0 0-11.400 0v4.300z>swing@12,3|M10 20.300a2.200 2.200 0 0 0 4 0>shake|M12 5.300V3.500>swing@12,3'],
    trash: ['Interface', 'Bin', 'M4 6.800h16M9.300 6.800V4.300h5.400v2.500>lid@20,6.800|M6 6.800l.9 13.200h10.200L18 6.800|M10.200 10.800v5.400M13.800 10.800v5.400'],
    edit: ['Interface', 'Edit', 'M4.500 19.500l1-4.300L16 4.700l3.300 3.300L8.800 18.500zM13.600 7.100l3.300 3.300>write|M13 20h7.500>draw+.15'],
    link: ['Interface', 'Link', 'M10.300 13.700a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500>nudgeUR|M13.700 10.300a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 10.700 19l1.500-1.500>nudgeDL'],
    share: ['Interface', 'Share', 'M8.300 10.800l7.400-4.100M8.300 13.200l7.400 4.100>draw|O6,12,2.600|O18,5.500,2.600>pop+.25|O18,18.500,2.600>pop+.35'],
    filter: ['Interface', 'Filter', 'M3.500 5h17l-6.700 8v6.500l-3.600-2V13z', 'swing@12,3'],
    grid: ['Interface', 'Grid', 'R4,4,6.500,6.500,1>pop|R13.500,4,6.500,6.500,1>pop+.08|R13.500,13.500,6.500,6.500,1>pop+.16|R4,13.500,6.500,6.500,1>pop+.24'],
    list: ['Interface', 'List', 'M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01|M9 6.500h11>draw|M9 12h11>draw+.12|M9 17.500h11>draw+.24'],
    plus: ['Interface', 'Add', 'M12 5v14M5 12h14', 'quarter'],
    zoom: ['Interface', 'Zoom in', 'O10.500,10.500,6.500|M15.300 15.300L21 21|M10.500 7.800v5.400M7.800 10.500h5.400>pop@10.500,10.500'],
    info: ['Interface', 'Information', 'O12,12,9|M12 11v5.500>hop|M12 7.700h.01>hop+.08'],
    help: ['Interface', 'Help', 'O12,12,9|M9.300 9.500a2.700 2.700 0 1 1 4 2.400c-.9.500-1.300 1-1.300 2.100>draw|M12 17h.01>hop+.3'],
    warning: ['Interface', 'Warning', 'M12 4L21.300 20H2.700z|M12 10v4.500>shake|M12 17.200h.01>shake+.08'],
    done: ['Interface', 'Done', 'O12,12,9>draw|M7.800 12.300l3 3 5.600-6.200>draw+.25'],
    failed: ['Interface', 'Failed', 'O12,12,9|M9 9l6 6M15 9l-6 6>pop@12,12', 'shake'],
    refresh: ['Interface', 'Refresh', 'M19.800 13.500A8 8 0 1 1 18 6.700l2 2M20 4v4.700h-4.700', 'spin'],
    loading: ['Interface', 'Loading', rays(8, 5.500, 9).map((d, i) => `${d}>blip+${(i * .09).toFixed(2)}`).join('|')],
    login: ['Interface', 'Sign in', 'M13 4h6.500v16H13|M3.500 12H15M11 8l4 4-4 4>nudgeR'],
    logout: ['Interface', 'Sign out', 'M11 4H4.500v16H11|M9 12h11.500M16.500 8l4 4-4 4>nudgeR'],
    key: ['Interface', 'Key', 'O7.500,16.500,4|M10.400 13.600L20 4M16 8l3 3M13.300 10.700l2 2', 'swing@7.500,16.500'],
    shield: ['Interface', 'Protected', 'M12 3.300l7.500 2.700v5.500c0 4.700-3.100 7.800-7.500 9.500-4.400-1.700-7.500-4.800-7.500-9.500V6z|M8.500 11.800l2.600 2.600 4.500-4.900>draw'],
    fingerprint: ['Interface', 'Fingerprint', 'M5.500 9a7.200 7.200 0 0 1 13.300 2.500c.2 2 .1 4-.3 6>draw|M5 13c.1 1.800-.2 3-.7 4.300>draw+.1|M8.300 12.300a3.800 3.800 0 0 1 7.500 0c.2 3-.2 5.800-1 8.200>draw+.2|M8.300 15.500c-.1 1.900-.5 3.400-1.200 4.800>draw+.3|M12 12c.200 3.400-.300 6.400-1.300 9>draw+.4'],
    cursor: ['Interface', 'Click', 'M9.500 9.500l10.500 4-4.700 1.800L13.500 20z>press|M9 3.500v2.500M3.500 9H6M5 5l1.800 1.800M13 5l-1.500 1.700M5 13l1.700-1.500>burst@9.500,9.500'],
    expand: ['Interface', 'Full screen', 'M14.500 4H20v5.500M20 4l-6 6>nudgeUR|M9.500 20H4v-5.500M4 20l6-6>nudgeDL'],
    layers: ['Interface', 'Layers', 'M12 3.500l9 4.700-9 4.700-9-4.700z>nudgeU|M3 12.200l9 4.700 9-4.700|M3 16.200l9 4.700 9-4.700>nudgeD'],
    // arrows
    'arrow-right': ['Arrows', 'Right', 'M4 12h16M14 6l6 6-6 6', 'passR'],
    'arrow-left': ['Arrows', 'Left', 'M20 12H4M10 6l-6 6 6 6', 'passL'],
    'arrow-up': ['Arrows', 'Up', 'M12 20V4M6 10l6-6 6 6', 'passU'],
    'arrow-down': ['Arrows', 'Down', 'M12 4v16M6 14l6 6 6-6', 'passD'],
    external: ['Arrows', 'Open elsewhere', 'M11 5H5v14h14v-6|M14 4h6v6M20 4l-9 9>nudgeUR'],
    next: ['Arrows', 'Next', 'M6 6l6 6-6 6>nudgeR|M13 6l6 6-6 6>nudgeR+.08'],
    down: ['Arrows', 'More below', 'M6 6l6 6 6-6>nudgeD|M6 13l6 6 6-6>nudgeD+.08'],
    undo: ['Arrows', 'Undo', 'M8.500 5L4 9.500 8.500 14>nudgeL|M4 9.500h10.500a5 5 0 0 1 0 10H8>drawback'],
    redo: ['Arrows', 'Redo', 'M15.500 5L20 9.500 15.500 14>nudgeR|M20 9.500H9.500a5 5 0 0 0 0 10H16>drawback'],
    swap: ['Arrows', 'Swap', 'M4 8.500h15M15 4.500l4 4-4 4>nudgeR|M20 16H5M9 12l-4 4 4 4>nudgeL'],
    download: ['Arrows', 'Download', 'M12 3.500v11M7.500 10.500L12 15l4.500-4.500>passD|M4 16v4h16v-4'],
    upload: ['Arrows', 'Upload', 'M12 15V4M7.500 8L12 3.500 16.500 8>passU|M4 16v4h16v-4'],
    scroll: ['Arrows', 'Scroll', 'R7,3,10,18,5|M12 7v3.500>nudgeD'],
    move: ['Arrows', 'Move', 'M12 12V3M9 6l3-3 3 3>nudgeU|M12 12v9M9 18l3 3 3-3>nudgeD|M12 12H3M6 9l-3 3 3 3>nudgeL|M12 12h9M18 9l3 3-3 3>nudgeR'],
    // sound, picture, devices
    camera: ['Media', 'Camera', 'M3.500 7.500H8L9.500 5h5L16 7.500h4.500V19h-17z|O12,13,3.500>shutter', 'press'],
    image: ['Media', 'Picture', 'R3.500,4.500,17,15,1.500|M4 17l5-5.500 4 4 2.500-2.500 4.500 4.500>growY@12,19.500|O15.500,9,1.500>rise'],
    video: ['Media', 'Video', 'R3,6.500,12,11,1.500|M15 10.500l6-3v9l-6-3>nudgeR'],
    mic: ['Media', 'Microphone', 'R9,3,6,11.500,3>hop|M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M8.500 21h7'],
    headphones: ['Media', 'Headphones', 'M4 17v-4.500a8 8 0 0 1 16 0V17|R3.500,14,4,6,1.500>pop|R16.500,14,4,6,1.500>pop+.1', 'tilt'],
    music: ['Media', 'Music', 'M9 17.500V5.500l11-2v12|O6.500,17.500,2.500|O17.500,15.500,2.500', 'swing@12,3'],
    bars: ['Media', 'Sound level', 'M4.500 9.500v5>bar|M9.500 5v14>bar+.1|M14.500 8v8>bar+.2|M19.500 10.500v3>bar+.05'],
    record: ['Media', 'Vinyl', 'O12,12,9|O12,12,2.500|M12 6a6 6 0 0 1 6 6M12 18a6 6 0 0 1-6-6', 'spin'],
    film: ['Media', 'Film', 'M3.500 10h17v10h-17z|M3.500 10L3 6.500 19.700 3l.6 3.500zM8 5.500l2.500 3M13 4.500l2.500 3>lid@3.500,10'],
    radio: ['Media', 'Broadcast', 'O12,12,2|M8.200 8.200a5.400 5.400 0 0 0 0 7.600M15.800 8.200a5.400 5.400 0 0 1 0 7.600>wave|M5.300 5.300a9.500 9.500 0 0 0 0 13.400M18.700 5.300a9.500 9.500 0 0 1 0 13.400>wave+.15'],
    wifi: ['Media', 'Wi-Fi', 'M12 18.800h.01|M8.700 15.300a4.700 4.700 0 0 1 6.600 0>wave|M5.700 12a9 9 0 0 1 12.600 0>wave+.12|M2.700 8.700a13.200 13.200 0 0 1 18.600 0>wave+.24'],
    battery: ['Media', 'Charging', 'R2.500,7.500,16.500,9,2|M21.500 10.500v3|M11.500 9l-3 3.200h4.500L10 15.500>flick'],
    monitor: ['Media', 'Screen', 'R3,4,18,12.500,1.500|M12 16.500V20M8 20h8|M7 12.500l3-3 2.500 2 4-4>draw'],
    phone: ['Media', 'Mobile', 'R7,2.500,10,19,2|M11 18.500h2', 'buzz'],
    keyboard: ['Media', 'Keyboard', 'R2.500,6,19,12,1.500|M6 9.700h.01>press|M9.500 9.700h.01>press+.1|M13 9.700h.01>press+.25|M17 9.700h1>press+.15|M7.500 14.300h9>press+.3'],
    printer: ['Media', 'Printer', 'M7 8.500V3.500h10v5|M7 17H3.500V8.500h17V17H17|M7 14h10v6.500H7z>feed'],
    chip: ['Media', 'Chip', 'R6.500,6.500,11,11,1.500|R10,10,4,4,.5>flick|M9.500 6.500v-3M14.500 6.500v-3M9.500 20.500v-3M14.500 20.500v-3M6.500 9.500h-3M6.500 14.500h-3M20.500 9.500h-3M20.500 14.500h-3>draw'],
    // shop
    cart: ['Shop', 'Cart', 'M2.500 4h3l2.700 11h10l2.300-8H6.300|O9.500,19,1.500|O16.500,19,1.500', 'drive'],
    bag: ['Shop', 'Bag', 'M5.500 8h13l1 12.500h-15z|M8.500 11V7a3.500 3.500 0 0 1 7 0v4>nudgeU'],
    tag: ['Shop', 'Price tag', 'M3.500 11.500v-8h8l9 9-8 8z|M8 8h.01', 'swing@7,7'],
    gift: ['Shop', 'Gift', 'M4.500 12v8.500h15V12|M3.500 8h17v4h-17z>lid@20.500,12|M12 8v12.500|M12 8C8 8 7 6.800 7.200 5.300 7.500 3 11 3 12 8c1-5 4.500-5 4.800-2.700C17 6.800 16 8 12 8z>hop'],
    card: ['Shop', 'Bank card', 'R2.500,5,19,14,2|M2.500 9.500h19>draw|M6 15h4>draw+.2', 'tilt'],
    wallet: ['Shop', 'Wallet', 'M18.500 8V4.500l-14 2a1.500 1.500 0 0 0-1 1.500|M3.500 8h17v12h-17z|M20.500 11.700h-4a2.300 2.300 0 0 0 0 4.600h4>nudgeR'],
    receipt: ['Shop', 'Receipt', 'M5.500 3v18l2.200-1.500L9.800 21l2.200-1.500 2.200 1.500 2.100-1.500 2.200 1.500V3l-2.200 1.500L14.200 3 12 4.500 9.800 3 7.700 4.500z|M9 9.500h6>draw|M9 13.500h4>draw+.15'],
    truck: ['Shop', 'Delivery', 'M2.500 6h11v11h-11z|M13.500 10h4.300l3.700 3.500V17h-8|O7,18,2|O17.300,18,2', 'drive'],
    box: ['Shop', 'Parcel', 'M12 3l8 4.300v9.400L12 21l-8-4.300V7.300z|M4 7.300l8 4.400 8-4.400M12 11.700V21|M8 5.200l8 4.300>draw', 'hop'],
    percent: ['Shop', 'Discount', 'M19 5L5 19|O7,7,2.500>pop|O17,17,2.500>pop+.12'],
    store: ['Shop', 'Shop', 'M5 11.500V20h14v-8.500|M4.500 4h15l1.500 5.200a2.300 2.300 0 0 1-4.500 0 2.300 2.300 0 0 1-4.500 0 2.300 2.300 0 0 1-4.500 0 2.300 2.300 0 0 1-4.500 0z>swing@12,4|M10 20v-5h4v5'],
    coins: ['Shop', 'Money', 'M4 8c0-1.700 2.700-3 6-3s6 1.300 6 3-2.700 3-6 3-6-1.300-6-3z>hop|M4 8v4c0 1.700 2.700 3 6 3M4 12v4c0 1.700 2.700 3 6 3|M10 14c0-1.700 2.500-3 5.500-3s5.500 1.300 5.500 3-2.500 3-5.500 3-5.500-1.300-5.500-3zM10 14v3.500c0 1.700 2.500 3 5.500 3s5.500-1.300 5.500-3V14'],
    // people and messages
    user: ['People', 'Person', 'O12,8,4>hop|M4.500 20.500c.7-4 3.600-6 7.500-6s6.800 2 7.500 6'],
    users: ['People', 'Group', 'O9,8.500,3.500>hop|M2.500 20c.5-3.700 3-5.500 6.500-5.500s6 1.800 6.500 5.500|M15.500 5.200a3.500 3.500 0 0 1 0 6.600>hop+.12|M18 14.800c2 .8 3.200 2.500 3.500 5.200'],
    smile: ['People', 'Smile', 'O12,12,9|M9 9.500v.8M15 9.500v.8>blink|M7.800 14c1 1.900 2.400 2.800 4.200 2.800s3.200-.9 4.200-2.800>draw'],
    mail: ['People', 'Letter', 'R3,5,18,14,1.500|M3.500 6.500l8.500 7 8.500-7>flap@12,6'],
    chat: ['People', 'Chat', 'M4 4.500h16v12h-9L6.500 20.500v-4H4z|M8.500 10.500h.01>hop|M12 10.500h.01>hop+.12|M15.500 10.500h.01>hop+.24'],
    call: ['People', 'Call', 'M5 3.500h4l1.700 4.700-2.300 1.900a12 12 0 0 0 5.500 5.500l1.900-2.300 4.700 1.700v4c0 .8-.7 1.500-1.500 1.500C10.700 20 4 13.300 3.500 5c0-.8.700-1.500 1.500-1.500z', 'buzz'],
    send: ['People', 'Send', 'M21 3L3 10.500l7 3.500 3.500 7zM10 14L21 3', 'fly'],
    at: ['People', 'At sign', 'O12,12,4|M16 8v5.500a2.500 2.500 0 0 0 5 0V12a9 9 0 1 0-4 7.500>draw'],
    thumb: ['People', 'Thumbs up', 'M3.500 10.500h4v10h-4z|M7.500 11.500L11 3.500c1.700 0 2.700 1.200 2.500 2.800L13 10h6.500l-1.500 9c-.1.900-.8 1.500-1.700 1.500H7.500>thumb@7.500,20'],
    hand: ['People', 'Hello', 'M8 13V6a1.500 1.500 0 0 1 3 0v5V4.500a1.500 1.500 0 0 1 3 0V11V6a1.500 1.500 0 0 1 3 0v8c0 4-2.300 6.500-6 6.500-3 0-4.700-1.500-6-4l-2-3.800a1.500 1.500 0 0 1 2.600-1.500z', 'wave2@11,20'],
    crown: ['People', 'Crown', 'M4 17.500L3 7l5 4 4-6.500L16 11l5-4-1 10.500z|M4.500 20.500h15', 'hop'],
    award: ['People', 'Award', 'O12,9,5.500|M8.500 13.500L7 21l5-2.700L17 21l-1.500-7.500|M12 6.500l.8 1.700 1.800.200-1.300 1.300.300 1.800-1.600-.8-1.600.8.300-1.800-1.300-1.300 1.8-.2z>fifth@12,9'],
    calendar: ['People', 'Calendar', 'R3.500,5,17,15.500,1.500|M3.500 10h17|M8 3v4M16 3v4>nudgeU|M8.500 15l2.500 2.500 4.500-4.500>draw'],
    clock: ['People', 'Clock', 'O12,12,9|M12 12V6.500>spin@12,12|M12 12l3.500 2>slow@12,12'],
    alarm: ['People', 'Alarm', 'O12,13,7.500|M12 9v4l2.500 1.500|M3 6.500l3.500-3M21 6.500l-3.500-3>shake', 'buzz'],
    hourglass: ['People', 'Hourglass', 'M6 3h12M6 21h12M7.500 3v3.500L12 12l-4.500 5.500V21M16.500 3v3.500L12 12l4.500 5.500V21', 'half'],
    // weather and nature
    sun: ['Nature', 'Sun', 'O12,12,4|' + rays(8, 6.800, 9.300).join('') + '>turn@12,12'],
    moon: ['Nature', 'Moon', 'M20 14.500A8.300 8.300 0 0 1 9.500 4a8.300 8.300 0 1 0 10.500 10.500z>tilt|M16.500 4.500v3M15 6h3>burst+.1|M20 9.300h.01>flick'],
    cloud: ['Nature', 'Cloud', 'M7 19a4.300 4.300 0 0 1-.5-8.600 5.800 5.800 0 0 1 11.200 1A3.900 3.900 0 0 1 17.500 19z', 'drift'],
    rain: ['Nature', 'Rain', 'M7 15a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.700 1 3.600 3.600 0 0 1-.2 7z|M8 18l-1 2.500>fall|M12.500 18l-1 2.500>fall+.12|M17 18l-1 2.500>fall+.24'],
    snow: ['Nature', 'Snow', rays(6, 0, 9).join('') + rays(6, 5.500, 5.501).map(() => '').join('') + [0, 1, 2, 3, 4, 5].map(i => { const t = i * Math.PI / 3, p = (r, a) => `${(12 + r * Math.sin(t + a)).toFixed(2)} ${(12 - r * Math.cos(t + a)).toFixed(2)}`; return `M${p(8, .32)}L${p(5.300, 0)}L${p(8, -.32)}`; }).join(''), 'turn'],
    storm: ['Nature', 'Lightning', 'M7 14.500A4 4 0 0 1 6.500 7 5.500 5.500 0 0 1 17.200 8a3.600 3.600 0 0 1 .3 6.500|M13 10.500l-3.500 5.200h4.500L10.500 21>flick'],
    wind: ['Nature', 'Wind', 'M3 9.500h11a2.700 2.700 0 1 0-2.500-3.700>draw|M3 13.500h15.500a2.700 2.700 0 1 1-2.500 3.700>draw+.12|M3 17.500h7a2 2 0 1 1-1.900 2.600>draw+.24'],
    umbrella: ['Nature', 'Umbrella', 'M3 12.500a9 9 0 0 1 18 0c-1.500-1.500-3.500-1.500-4.500 0-1.500-1.500-3.500-1.500-4.500 0-1-1.500-3-1.500-4.500 0-1-1.500-3-1.500-4.500 0z>open@12,12|M12 3.500V2.500M12 12.500V19a2 2 0 0 1-4 0'],
    thermometer: ['Nature', 'Temperature', 'M9.500 13.800V5.500a2.500 2.500 0 0 1 5 0v8.300a4.200 4.200 0 1 1-5 0z|M12 17.300V9>growY@12,17.300|M17.500 6h2.500M17.500 10h2.500'],
    rainbow: ['Nature', 'Rainbow', 'M3 18a9 9 0 0 1 18 0>draw|M6.500 18a5.500 5.500 0 0 1 11 0>draw+.12|M10 18a2 2 0 0 1 4 0>draw+.24'],
    leaf: ['Nature', 'Leaf', 'M5.500 18.500C2.500 9.500 9 4 20 4c.500 11-5 17.500-14.500 14.500z|M3.500 20.500L14 10>draw', 'swing@3.500,20.500'],
    flower: ['Nature', 'Flower', [0, 1, 2, 3, 4].map(i => { const t = i * Math.PI * .4, p = (r, a) => `${(12 + r * Math.sin(t + a)).toFixed(2)} ${(9 - r * Math.cos(t + a)).toFixed(2)}`; return `M${p(1.900, -.4)}C${p(8.2, -.72)} ${p(8.2, .72)} ${p(1.900, .4)}`; }).join('') + '>fifth@12,9|O12,9,1.900|M12 14.500V21.500M12 20c-2.500 0-4-1-4.500-3 2.300 0 4 .800 4.500 3z'],
    tree: ['Nature', 'Tree', 'M12 3l5 6h-2.500l4 5H15l4 4.500H5L9 14H5.500l4-5H7z|M12 18.500V22', 'sway@12,22'],
    flame: ['Nature', 'Flame', 'M12 21.500c-4 0-6.500-2.700-6.500-6.200 0-4.300 4.500-6.300 4.800-12.300 3.500 2 5 4.800 4.700 7.500 1-.400 1.500-1.300 1.700-2.500 1.300 1.800 1.800 4 1.800 6.500 0 4.300-2.500 7-6.500 7z>burn@12,21.500|M12 21.500c-1.800 0-2.800-1.200-2.800-2.800 0-1.900 1.800-2.700 2.300-4.700 2.200 1.200 3.300 2.900 3.300 4.700 0 1.700-1 2.800-2.800 2.800z>burn@12,21.500+.1'],
    drop: ['Nature', 'Water', 'M12 3c4 4.800 6.500 8 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 11 8 7.800 12 3z|M9 15a3 3 0 0 0 2.500 2.800>draw', 'hop'],
    waves: ['Nature', 'Waves', 'M2 8c2 0 3-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2>nudgeR|M2 13c2 0 3-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2>nudgeL|M2 18c2 0 3-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2>nudgeR+.1'],
    mountain: ['Nature', 'Mountains', 'M2.500 19.500l7-12.500 4.300 7.500 2.200-3.500 5.500 8.500z>draw|M7.300 11l2.200 1.500 2.200-1.500|O17,6,2>rise'],
    fish: ['Nature', 'Fish', 'M3 12c2.500-4 5.500-6 9-6s5.500 2.200 7 6c-1.500 3.800-3.500 6-7 6s-6.500-2-9-6z|M3 12L2 7.500M3 12l-1 4.500>sway@4,12|M15.500 10.500h.01M10.500 9.500c1 1.700 1 3.300 0 5', 'swim'],
    cat: ['Nature', 'Cat', 'M4 4.500l4 2.300c2.600-.8 5.400-.8 8 0l4-2.300v9.500c0 4-3.300 6.500-8 6.500s-8-2.500-8-6.500z|M8.800 11.500v1M15.200 11.500v1>blink|M12 15.200v.8M10.300 17c.700.500 1.300.300 1.700-.300.400.600 1 .8 1.700.3', 'tilt'],
    paw: ['Nature', 'Paw', 'M12 12.500c2.800 0 5 2.700 5 5 0 2-1.500 3-3 2.700-1.300-.300-2.700-.300-4 0-1.500.300-3-.700-3-2.700 0-2.300 2.200-5 5-5z>pop|O5.300,11,1.700>pop+.05|O9.300,6.500,1.800>pop+.12|O14.700,6.500,1.800>pop+.19|O18.700,11,1.700>pop+.26'],
    bug: ['Nature', 'Bug', 'M12 6.500c3 0 5 2.300 5 6s-2 7.500-5 7.500-5-3.800-5-7.500 2-6 5-6zM12 10v10M9 7L7 3.500M15 7l2-3.500|M7 11L3.500 9M7 14.500H3M7.500 17.500L4.500 20M17 11l3.500-2M17 14.500h4M16.500 17.500l3 2.500>shake', 'buzz'],
    // places, travel, food
    pin: ['Places', 'Place', 'M12 21.500C7.500 17 5 13.500 5 10a7 7 0 0 1 14 0c0 3.500-2.500 7-7 11.500z|O12,10,2.500', 'drop'],
    map: ['Places', 'Map', 'M3 6l6-2.500 6 2.500 6-2.500V18l-6 2.500L9 18l-6 2.500zM9 3.500V18M15 6v14.500>unfold'],
    compass: ['Places', 'Compass', 'O12,12,9|M15.800 8.200l-2.300 5.300-5.300 2.300 2.300-5.300z>needle@12,12'],
    globe: ['Places', 'World', 'O12,12,9|M3 12h18|M12 3c2.700 2.700 4 5.700 4 9s-1.300 6.300-4 9c-2.700-2.700-4-5.700-4-9s1.300-6.300 4-9z>flipY@12,12'],
    plane: ['Places', 'Flight', 'M21 3.500c-1-1-2.700-.7-3.700.300L14 7 4.500 4.500 3 6l7.500 4.500L7 14l-3-.500-1 1 3.500 2 2 3.500 1-1-.500-3 3.500-3.500L17 20l1.500-1.500L16 9l3.300-3.300c1-1 2.700-1.200 1.700-2.200z', 'fly'],
    car: ['Places', 'Car', 'M3 16.500v-4l2.500-1L7.500 7h8.500l2.500 4.500 2.500 1v4zM5.500 11.500h13|O7.500,17,1.800|O16.500,17,1.800', 'drive'],
    bike: ['Places', 'Bicycle', 'O6,16,4>spin|O18,16,4>spin|M6 16l3.500-7.500h6L18 16M9.500 8.500L12 16l3.500-7.500M12 16H6M8 6.500h3M15.500 8.500L14.500 5.500h2.500'],
    train: ['Places', 'Train', 'R5.500,3,13,14.500,3|M5.500 11h13M12 3v8M9 14.300h.01M15 14.300h.01|M8.500 17.500L6 21.500M15.500 17.500l2.500 4', 'buzz'],
    ship: ['Places', 'Ship', 'M4 13l8-2.500 8 2.500-2 5.500H6zM7 12V7h10v5M12 7V3.500>rock@12,19|M2.500 21c1.500 0 2-1 3.500-1s2 1 3.500 1 2-1 3.500-1 2 1 3.500 1 2-1 3.500-1>nudgeR'],
    anchor: ['Places', 'Anchor', 'O12,5.500,2.300|M12 7.800V21M8 11.500h8M4 13.500c0 4.500 3.500 7.500 8 7.500s8-3 8-7.500M4 13.500l-1.500 2M4 13.500l2 1.500M20 13.500l1.500 2M20 13.500l-2 1.500', 'swing@12,5.500'],
    tent: ['Places', 'Tent', 'M12 4.500L3 20h18zM12 4.500l-1.500-2M12 4.500l1.500-2|M12 11l-4.500 9h9z>growY@12,20'],
    building: ['Places', 'Building', 'R5,3,14,18,1|M10 21v-4h4v4|M9 7.500h.01M15 12.500h.01>flick|M15 7.500h.01M9 12.500h.01>flick+.2|M12 7.500h.01M12 12.500h.01>flick+.35'],
    bed: ['Places', 'Bed', 'M3 5v15M3 16.500h18M21 20v-6.500a3 3 0 0 0-3-3h-7v6|O7,12,2>hop'],
    coffee: ['Places', 'Coffee', 'M4 10h13v5.500a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11.500h1.500a2.500 2.500 0 0 1 0 5H17|M8 7c-1-1.500 1-2 0-4>steam|M12.500 7c-1-1.500 1-2 0-4>steam+.15'],
    food: ['Places', 'Food', 'M7 3v18M4 3v4.500a3 3 0 0 0 6 0V3>nudgeU|M17 21V3c-2.500 1.500-3.500 4.500-3.500 8.500 0 1.500 1 2.500 3.500 2.500>nudgeU+.12'],
    pizza: ['Places', 'Pizza', 'M3.500 7.500C8.700 4.200 15.300 4.200 20.500 7.500L12 21.500z|M5 10c4.400-2.600 9.600-2.600 14 0|O10,13,1.200>pop|O14,12.500,1.200>pop+.1|M12 17h.01>pop+.2', 'tilt'],
    wine: ['Places', 'Drink', 'M7.500 3h9l.5 5a5 5 0 0 1-10 0zM12 13v7.500M8.500 20.500h7|M7 8c1.700-1 3.300 1 5 0s3.300-1 5 0>nudgeR', 'tilt'],
    cake: ['Places', 'Birthday', 'M4 20.500v-8h16v8zM4 16c1.300 1.300 2.700 1.300 4 0 1.300 1.300 2.700 1.300 4 0 1.300 1.300 2.700 1.300 4 0 1.300 1.300 2.700 1.300 4 0M12 12.500V8|M12 6.300c-1.300-1-.5-2.300 0-3.300.5 1 1.300 2.300 0 3.300z>burn@12,6.300'],
    icecream: ['Places', 'Ice cream', 'M7 11.500a5.500 5.500 0 1 1 10 0>hop|M5.500 11.500h13L12 21.500zM9.500 11.500l4.500 7M14.500 11.500l-4.500 7'],
    // work and play
    file: ['Work and play', 'Document', 'M5.500 3h8.500l4.500 4.500V21h-13zM14 3v4.500h4.500|M9 12h6>draw|M9 16h4>draw+.15'],
    folder: ['Work and play', 'Folder', 'M3 19.500V5h6.500l2 2.500H20v3|M3 19.500l3-9h16l-3 9z>open2@12,19.500'],
    book: ['Work and play', 'Book', 'M12 6.500C9.500 4.700 6.500 4.300 3 4.500v14c3.500-.2 6.500.2 9 2z|M12 6.500c2.500-1.800 5.500-2.200 9-2v14c-3.500-.2-6.500.2-9 2z>pageturn@12,12'],
    clipboard: ['Work and play', 'Checklist', 'M8.500 4.500H5V21h14V4.500h-3.500|R8.500,3,7,3.500,1|M8.500 11l1.200 1.200L12 10M14 11h2>draw|M8.500 16l1.200 1.200L12 15M14 16h2>draw+.2'],
    briefcase: ['Work and play', 'Work', 'R3,7.500,18,12.500,1.500|M8.500 7.500V4h7v3.500>nudgeU|M3 12.500c5.500 2.300 12.500 2.300 18 0M12 13.200v2'],
    chart: ['Work and play', 'Chart', 'M4 3.500V20h17|M8.500 20v-6>growY@8.500,20|M13 20V8>growY@13,20+.1|M17.500 20v-9>growY@17.500,20+.2'],
    trend: ['Work and play', 'Growth', 'M3 17.500l6-6 4 4 8-9>draw|M15.500 6.500H21V12>pop+.3'],
    pie: ['Work and play', 'Share of', 'M11 4.500V13h8.500A8.500 8.500 0 1 1 11 4.500z|M14.500 3a7 7 0 0 1 6.500 6.500h-6.500z>nudgeUR'],
    target: ['Work and play', 'Goal', 'O11,13,8|O11,13,3.800|M11 13l7-7M18 6V3l3 0M18 6h3l0-3>dart'],
    bulb: ['Work and play', 'Idea', 'M9 17.500c0-2-3.500-3.500-3.500-8a6.500 6.500 0 0 1 13 0c0 4.500-3.500 6-3.500 8zM9.500 20.800h5|M10 10.500l2 2 2-2M12 12.500v5>flick'],
    magnet: ['Work and play', 'Magnet', 'M4.500 4h4.500v8.500a3 3 0 0 0 6 0V4h4.500v8.500a7.500 7.500 0 0 1-15 0zM4.500 8H9M15 8h4.500', 'shake'],
    wrench: ['Work and play', 'Repair', 'M20 7.500l-3.300 3.300-3.500-3.500L16.500 4a5.500 5.500 0 0 0-7 7L3.500 17l3.500 3.500 6-6a5.500 5.500 0 0 0 7-7z', 'swing@6,18'],
    hammer: ['Work and play', 'Build', 'M13 8.500L3.500 18l2.500 2.500 9.500-9.500M10.500 6l3-2.500c2.500 0 4.500 1 6 2.500l-1.500 1.500 3 3-2.500 2.500-3-3-1 1z', 'hit@4.500,19.500'],
    ruler: ['Work and play', 'Measure', 'M16.500 3L21 7.500 7.500 21 3 16.500zM13.500 6l2 2M10.500 9l1.300 1.300M7.500 12l2 2', 'nudgeUR'],
    palette: ['Work and play', 'Colours', 'M12 3.500c-5 0-9 3.700-9 8.500s4 8.500 8.500 8.500c1.700 0 2.200-1.200 1.700-2.500-.7-1.800.3-3 2-3H18c2 0 3-1.300 3-3.500 0-4.500-4-8-9-8z|M7.500 12h.01>pop|M9.500 8h.01>pop+.1|M14 7.300h.01>pop+.2|M17.300 10.500h.01>pop+.3'],
    brush: ['Work and play', 'Paint', 'M20.500 3.500L10.500 12l2 2zM9.500 13.500c-2.500 0-3.500 1.500-3.500 3.500 0 1.500-1 2.500-2.500 2.700 3 1.500 8 .8 8-3.700', 'write'],
    scissors: ['Work and play', 'Cut', 'M20 5L8.300 14.700M14 14l6 5M8.300 9.300l3 2.500|O6,7.500,2.700>snipA@12,12|O6,16.500,2.700>snipB@12,12'],
    code: ['Work and play', 'Code', 'M8 7l-5 5 5 5>nudgeL|M16 7l5 5-5 5>nudgeR|M13.700 4.500l-3.400 15>draw'],
    terminal: ['Work and play', 'Terminal', 'R3,4,18,16,1.500|M7 9l3 3-3 3>draw|M12.500 15.500H17>blip+.3'],
    branch: ['Work and play', 'Branch', 'M6.500 8v8M17.500 8.500c0 4.500-4.500 4.500-8.500 5.500>draw|O6.500,5.500,2.300|O6.500,18.500,2.300>pop+.2|O17.500,6,2.300>pop+.3'],
    database: ['Work and play', 'Database', 'M4.500 6c0-1.700 3.400-3 7.500-3s7.500 1.300 7.500 3-3.400 3-7.500 3-7.500-1.300-7.500-3zM4.500 6v12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3V6|M4.500 12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3>nudgeD'],
    flask: ['Work and play', 'Experiment', 'M9 3h6M10 3v6.500L4.500 19c-.6 1 .1 2 1.200 2h12.600c1.100 0 1.800-1 1.200-2L14 9.500V3M7.200 14.500h9.600|M10.500 17.700h.01>bubble|M13.500 18.300h.01>bubble+.2', 'tilt'],
    atom: ['Work and play', 'Atom', 'M12 12h.01|M12 8c5 0 9 1.800 9 4s-4 4-9 4-9-1.800-9-4 4-4 9-4z>turn@12,12|M15.500 10c2.500 4.300 3 8.700 1 9.800s-5.500-1.500-8-5.800-3-8.700-1-9.800 5.500 1.500 8 5.800z>turn@12,12+.05|M8.500 10c-2.500 4.300-3 8.700-1 9.800s5.500-1.500 8-5.800 3-8.700 1-9.800-5.500 1.500-8 5.800z>turn@12,12+.1'],
    puzzle: ['Work and play', 'Puzzle', 'M4 8h4.500a2.500 2.500 0 1 1 5 0H18v4.500a2.500 2.500 0 1 1 0 5V21H4v-4.500a2.500 2.500 0 1 0 0-4.500z', 'tilt'],
    flag: ['Work and play', 'Flag', 'M5 21.500V3.500|M5 4.500c4.500-2 7.500 2 14 0V14c-6.500 2-9.500-2-14 0>sway@5,9'],
    trophy: ['Work and play', 'Winner', 'M7 3.500h10v6a5 5 0 0 1-10 0zM7 5.500H3.500c0 3.500 1 5 3.800 5.300M17 5.500h3.500c0 3.500-1 5-3.800 5.300|M12 14.500V18M8 20.500c0-1.700 1.500-2.500 4-2.500s4 .8 4 2.500z', 'hop'],
    dice: ['Work and play', 'Chance', 'R4,4,16,16,2.500|O8.5,8.5,.5|O15.5,15.5,.5|O12,12,.5|O15.5,8.5,.5|O8.5,15.5,.5', 'roll'],
    gamepad: ['Work and play', 'Game', 'M7.500 7h9c3 0 5 3.500 5 8.500 0 3.500-3.500 3.500-5 .5h-9c-1.500 3-5 3-5-.5 0-5 2-8.500 5-8.500z|M8 9.800v4M6 11.800h4>press|M15 13h.01>press+.15|M17.300 10.700h.01>press+.3', 'tilt'],
    ghost: ['Work and play', 'Ghost', 'M5 20.500V11a7 7 0 0 1 14 0v9.500l-2.300-2-2.400 2-2.300-2-2.300 2-2.400-2z|M9.500 10v1.200M14.500 10v1.200>blink', 'float'],
    robot: ['Work and play', 'Robot', 'R4,8,16,12,2.500|M12 8V4.500M2 13v3M22 13v3|O12,3.500,1>flick|M9 12.500v1.500M15 12.500v1.500>blink|M9.500 17h5', 'tilt'],
    rocket: ['Work and play', 'Rocket', 'M12 2.500c3.500 2.700 5 6 5 9.500v4.500H7V12c0-3.500 1.500-6.800 5-9.500z|O12,10,2|M7 12l-3 3.500v3l3-2M17 12l3 3.500v3l-3-2|M10 19v2M14 19v2M12 19v3>burn@12,18.500', 'launch'],
    sparkles: ['Work and play', 'Magic', 'M10 5l1.800 5.200L17 12l-5.200 1.800L10 19l-1.800-5.200L3 12l5.200-1.800z>pop@10,12|M18.500 3v4M16.500 5h4>burst+.15|M18.500 17.500v3M17 19h3>burst+.3'],
    // two states: the second one shows when aria-pressed or aria-expanded is true
    menu: ['Two states', 'Menu and close', 'M4 6.500h16>T{translate(0px,5.5px) rotate(45deg)}|M4 12h16>T{scaleX(0)}|M4 17.500h16>T{translate(0px,-5.5px) rotate(-45deg)}'],
    play: ['Two states', 'Play and pause', 'M7 4.500l12 7.500-12 7.500z>A|M8 5v14M16 5v14>B'],
    like: ['Two states', 'Like', 'M12 20.500C6 16.300 3 13 3 9.200 3 6.300 5.200 4.200 7.800 4.200c1.800 0 3.300.9 4.200 2.500.9-1.600 2.400-2.500 4.200-2.500 2.600 0 4.800 2.100 4.800 5 0 3.800-3 7.100-9 11.300z>F'],
    star: ['Two states', 'Favourite', 'M12 3.300l2.700 5.600 6.100.8-4.500 4.200 1.100 6.100L12 17l-5.400 3 1.100-6.100-4.500-4.200 6.100-.8z>F'],
    save: ['Two states', 'Save', 'M6 3.500h12V20.500l-6-4.500-6 4.500z>F'],
    lock: ['Two states', 'Lock and unlock', 'R5,10.500,14,10,1.500|M8 10.500V7.500a4 4 0 0 1 8 0v3>T{translateY(-2.500px) rotate(-14deg)}@8,10.500|M12 14.500v2.500'],
    eye: ['Two states', 'Show and hide', 'M2.500 12C5 7.800 8.200 5.700 12 5.700s7 2.100 9.500 6.300c-2.500 4.200-5.700 6.300-9.500 6.300S5 16.200 2.500 12z|O12,12,3|M4 4l16 16>B'],
    sound: ['Two states', 'Sound and mute', 'M4 9.500h3.500L12 5.500v13L7.500 14.500H4z|M15.300 9.200a4 4 0 0 1 0 5.600>A|M17.800 6.700a7.500 7.500 0 0 1 0 10.600>A|M16 9.500l5 5M21 9.500l-5 5>B'],
    theme: ['Two states', 'Day and night', rays(8, 6.800, 9.300).join('') + '>A|O12,12,4>A|M20 14.500A8.300 8.300 0 0 1 9.500 4a8.300 8.300 0 1 0 10.500 10.500z>B'],
    more: ['Two states', 'Open and close', 'M12 5v14>T{rotate(90deg) scaleY(0)}@12,12|M5 12h14>T{rotate(180deg)}@12,12'],
    chevron: ['Two states', 'Unfold', 'M5.500 9l6.500 6.500L18.500 9>T{rotateX(180deg)}@12,12'],
    copy: ['Two states', 'Copy and copied', 'R8.500,8.500,12,12,1.500>A|M15.500 8.500V3.500h-12v12h5>A|M4.500 12.500l5 5L20 6.500>B'],
    switch: ['Two states', 'Switch', 'R2,6,20,12,6|O8,12,3.200>T{translateX(8px)}'],
    checkbox: ['Two states', 'Tick box', 'R4,4,16,16,2|M8 12.200l2.900 2.900L16.300 9>B'],
    mute: ['Two states', 'Microphone off', 'R9,3,6,11.500,3|M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M8.500 21h7|M4 4l16 16>B'],
    follow: ['Two states', 'Follow', 'O9.500,8,4|M2.500 20.500c.6-4 3.300-6 7-6 1.700 0 3.200.4 4.400 1.300|M18.500 13.500v6M15.500 16.500h6>A|M15 17l2.300 2.300 4.200-4.600>B'],
    fullscreen: ['Two states', 'Large and small', 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5>A|M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5>B'],
  };
  // movements end where they began, so an interrupted one never leaves an icon crooked
  const M = {
    draw: ['0%{stroke-dashoffset:1}100%{stroke-dashoffset:0}', .6], drawback: ['0%{stroke-dashoffset:-1}100%{stroke-dashoffset:0}', .6], swing: ['20%{rotate:15deg}40%{rotate:-12deg}60%{rotate:8deg}80%{rotate:-4deg}', .9], sway: ['30%{rotate:5deg;scale:.94 1}65%{rotate:-4deg;scale:1.03 1}', 1.1], tilt: ['35%{rotate:-13deg}70%{rotate:6deg}', .7], shake: ['20%{translate:-1.6px}40%{translate:1.6px}60%{translate:-1px}80%{translate:.8px}', .45], buzz: ['15%{rotate:-9deg}30%{rotate:9deg}45%{rotate:-9deg}60%{rotate:9deg}80%{rotate:-4deg}', .5],
    spin: ['100%{rotate:360deg}', .9], slow: ['60%{rotate:40deg}', .9], fifth: ['100%{rotate:144deg}', .8], turn: ['100%{rotate:180deg}', .9], quarter: ['100%{rotate:90deg}', .4], half: ['0%,15%{rotate:0deg}85%,100%{rotate:180deg}', 1], roll: ['0%{rotate:0deg}50%{rotate:220deg;translate:0 -3px}100%{rotate:360deg}', .8], needle: ['30%{rotate:110deg}55%{rotate:-40deg}80%{rotate:12deg}', 1.1],
    hop: ['35%{translate:0 -3px}60%{translate:0 .5px}80%{translate:0 -.8px}', .5], pop: ['0%{scale:.3}60%{scale:1.18}', .45], press: ['40%{scale:.82}', .35], burst: ['0%{scale:.2;opacity:0}60%{scale:1.2;opacity:1}', .5], beat: ['25%{scale:1.18}45%{scale:.96}65%{scale:1.12}', .7], shutter: ['45%{scale:.25}', .4], blink: ['0%,30%,60%,100%{scale:1 1}15%,45%{scale:1 .1}', .8], dim: ['50%{opacity:.35}', .7],
    nudgeR: ['45%{translate:2.4px}', .5], nudgeL: ['45%{translate:-2.4px}', .5], nudgeU: ['45%{translate:0 -2.2px}', .5], nudgeD: ['45%{translate:0 2.2px}', .5], nudgeUR: ['45%{translate:1.8px -1.8px}', .5], nudgeDL: ['45%{translate:-1.8px 1.8px}', .5], slideR: ['50%{translate:6px}', .8], slideL: ['50%{translate:-6px}', .8],
    passR: ['49%{translate:26px}50%{translate:-26px;opacity:0}51%{opacity:1}', .55], passL: ['49%{translate:-26px}50%{translate:26px;opacity:0}51%{opacity:1}', .55], passU: ['49%{translate:0 -26px;opacity:0}50%{translate:0 16px;opacity:0}', .6], passD: ['49%{translate:0 14px;opacity:0}50%{translate:0 -20px;opacity:0}', .6], fly: ['49%{translate:26px -26px}50%{translate:-26px 26px;opacity:0}51%{opacity:1}', .75], drive: ['12%{translate:-2px}49%{translate:28px}50%{translate:-28px;opacity:0}51%{opacity:1}', .9], launch: ['12%{translate:0 1.5px}49%{translate:0 -28px}50%{translate:0 28px;opacity:0}51%{opacity:1}', .95],
    drop: ['0%{translate:0 -14px;opacity:0}45%{translate:0 0;scale:1 1;opacity:1}60%{scale:1.12 .88}78%{translate:0 -2px;scale:1}', .65], rise: ['0%{translate:0 7px;opacity:0}', .6], growY: ['0%{scale:1 0}70%{scale:1 1.06}', .5], lid: ['40%{rotate:16deg;translate:0 -1.4px}', .6], look: ['25%{translate:-2px -1px}50%{translate:1.5px -2px}75%{translate:1px 1.500px}', .9], write: ['25%{translate:1.600px -1.200px}50%{translate:3px .6px}75%{translate:1.400px .4px}', .8], flick: ['0%,40%,70%{opacity:1}20%,55%{opacity:.1}', .7], blip: ['0%{opacity:1}100%{opacity:.25}', .8], bar: ['25%{scale:1 .35}50%{scale:1 1.25}75%{scale:1 .6}', .8], wave: ['0%{opacity:.1}60%{opacity:1}', .5], feed: ['0%{translate:0 -6px;scale:1 .2}', .7], flap: ['45%{scale:1 -.55}', .7], fall: ['0%{translate:.8px -2.500px;opacity:0}50%{opacity:1}100%{translate:0 0}', .5], open: ['0%{scale:.12 1}65%{scale:1.05 1}', .6], open2: ['45%{transform:skewX(-14deg) scaleY(.8)}', .6], unfold: ['0%{scale:.3 1}65%{scale:1.05 1}', .6], flipY: ['100%{scale:-1 1}', .7], pageturn: ['50%{scale:.1 1.05}', .7], burn: ['20%{scale:.92 1.1}40%{scale:1.05 .92}60%{scale:.94 1.08}80%{scale:1.03 .96}', .9], steam: ['0%{translate:0 3px;opacity:0}50%{opacity:1}75%{translate:0 -1px;opacity:.5}', .9], drift: ['50%{translate:3px}', 1], float: ['30%{translate:1px -2.500px}70%{translate:-1px 1px}', 1.1], rock: ['30%{rotate:6deg}70%{rotate:-6deg}', 1.1], swim: ['30%{translate:2px -1px;rotate:-5deg}70%{translate:-1px .8px;rotate:4deg}', 1], thumb: ['40%{rotate:-14deg;translate:0 -1.500px}', .55], wave2: ['20%{rotate:-16deg}40%{rotate:12deg}60%{rotate:-12deg}80%{rotate:8deg}', .9], hit: ['30%{rotate:-26deg}50%{rotate:12deg}65%{rotate:2deg}', .6], dart: ['0%{translate:7px -7px;opacity:0}45%{translate:-.5px .5px;opacity:1}60%{translate:.6px -.6px}', .5], bubble: ['0%{translate:0 2px;opacity:0}60%{translate:0 -4px;opacity:1}80%{opacity:0}100%{translate:0 0;opacity:1}', .8], snipA: ['50%{rotate:-14deg}', .3], snipB: ['50%{rotate:14deg}', .3],
  };
  const CSS = `.ic{width:1em;height:1em;display:block;overflow:hidden;fill:none;stroke:currentColor;stroke-width:var(--icon-line,1.75);stroke-linecap:round;stroke-linejoin:round}.ic [data-m]{transform-box:fill-box;transform-origin:center}.ic .o{transform-box:view-box}.ic.go [data-m]{animation:var(--n) var(--t) var(--d,0s) cubic-bezier(.45,.05,.3,1) backwards}.ic.loop [data-m]{animation-iteration-count:infinite}.ic .dr{stroke-dasharray:1}.ic .S{fill:var(--icon-back,Canvas)}.ic .A,.ic .B{stroke-dasharray:1;transition:stroke-dashoffset .35s,opacity .15s}.ic .B{stroke-dashoffset:1;opacity:0}.ic.on .A{stroke-dashoffset:-1;opacity:0}.ic.on .B{stroke-dashoffset:0;opacity:1;transition-delay:.12s}.ic .T,.ic .F{transform-box:fill-box;transform-origin:center;transition:transform .35s cubic-bezier(.6,0,.2,1),fill .2s}.ic .T.o{transform-box:view-box}.ic.on .T{transform:var(--T)}.ic .F{fill:transparent}.ic.on .F{fill:currentColor;animation:ic-pop .45s}[data-icon]{display:inline-block;vertical-align:-.14em}button[data-icon]{vertical-align:middle}` + Object.entries(M).map(([k, [f]]) => `@keyframes ic-${k}{${f}}`).join('') + '@media (prefers-reduced-motion:reduce){.ic *{animation:none!important;transition:none!important}}';
  const shape = d => d.replace(/([OR])([\d.,-]+)/g, (_, k, v) => { const [x, y, a, b, r = 0] = v.split(',').map(Number); if (k === 'O') return `M${x - a} ${y}a${a} ${a} 0 1 1 ${2 * a} 0a${a} ${a} 0 1 1 ${-2 * a} 0z`; return `M${x + r} ${y}h${a - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${b - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - a}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - b}a${r} ${r} 0 0 1 ${r} ${-r}z`; }).replace(/\d*\.\d+/g, n => +(+n).toFixed(2)).replace(/([hvlLHVM\s,-]|^)0\./g, '$1.');
  const move = m => { const [, n, o, d] = m.match(/^(\w+)(?:@([\d.]+,[\d.]+))?(?:\+([\d.]+))?$/) ?? []; if (!M[n]) throw new Error(`Icons: no movement "${m}"`); return { n, o, d, style: `--n:ic-${n};--t:${M[n][1]}s${d ? `;--d:${d}s` : ''}${o ? `;transform-origin:${o.split(',').map(v => +v + 'px').join(' ')}` : ''}` }; };
  function svg(name, { alone = false, size, color, line } = {}) {
    const e = L[name]; if (!e) throw new Error(`Icons: there is no icon "${name}"`);
    const parts = e[2].split('|').map(p => { const [d, m, extra] = p.split('>'); const path = (c, s) => `<path${c ? ` class="${c}"` : ''}${s ?? ''} d="${shape(d)}"/>`; if (!m) return path(''); if (/^[ABF]$/.test(m)) return path(m, m === 'F' ? '' : ' pathLength="1"'); if (m[0] === 'T') { const [, t, o] = m.match(/^T\{(.+)\}(?:@([\d.,]+))?$/); return path('T' + (o ? ' o' : ''), ` style="--T:${t}${o ? `;transform-origin:${o.split(',').map(v => +v + 'px').join(' ')}` : ''}"`); } const a = move(m), c = [a.o && 'o', a.n.startsWith('draw') && 'dr', extra].filter(Boolean).join(' '); return path(c, ` data-m style="${a.style}"${a.n.startsWith('draw') ? ' pathLength="1"' : ''}`); }).join('');
    let inner = parts; if (e[3]) { const a = move(e[3]); inner = `<g data-m${a.o ? ' class="o"' : ' class="o"'} style="${a.style}${a.o ? '' : ';transform-origin:12px 12px'}">${parts}</g>`; }
    const used = new Set([...inner.matchAll(/ic-(\w+)/g)].map(m => m[1])); if (/class="F"/.test(inner)) used.add('pop');
    return `<svg xmlns="http://www.w3.org/2000/svg" class="ic" viewBox="0 0 24 24" aria-hidden="true"${alone ? ` width="${size ?? 48}" height="${size ?? 48}" style="${color ? `color:${color};` : ''}${line ? `--icon-line:${line}` : ''}"` : ''}>${alone ? `<style>${CSS.slice(0, CSS.indexOf('[data-icon]'))}.ic{width:auto;height:auto}.ic:hover [data-m]{animation:var(--n) var(--t) var(--d,0s) cubic-bezier(.45,.05,.3,1) backwards}${[...used].map(k => `@keyframes ic-${k}{${M[k][0]}}`).join('')}</style>` : ''}${inner}</svg>`;
  }
  const play = el => { const s = el.matches?.('svg') ? el : el.querySelector('svg.ic'); if (!s) return; s.classList.remove('go'); s.getBoundingClientRect(); s.classList.add('go'); };
  let sheet, eyes; const see = new Map();
  function put(el, name = el.dataset.icon) {
    if (!sheet) { sheet = document.head.appendChild(document.createElement('style')); sheet.textContent = CSS; } if (el._icon) el._icon.abort(); const stop = el._icon = new AbortController(), o = { signal: stop.signal }; el.querySelector(':scope > svg.ic')?.remove(); el.insertAdjacentHTML('afterbegin', svg(name)); const s = el.firstElementChild, host = el.closest('a,button,label,summary,[data-icon-area]') ?? el, on = el.dataset.on ?? 'hover', two = L[name][0] === 'Two states';
    if (two) { const own = host.matches('button,summary,[aria-pressed],[aria-expanded]'), key = host.hasAttribute('aria-expanded') ? 'aria-expanded' : 'aria-pressed', sync = () => s.classList.toggle('on', host.getAttribute(key) === 'true'); if (own) { if (!host.hasAttribute(key)) host.setAttribute(key, 'false'); sync(); const w = new MutationObserver(sync); w.observe(host, { attributes: true, attributeFilter: [key] }); stop.signal.addEventListener('abort', () => w.disconnect()); if (!('manual' in el.dataset)) host.addEventListener('click', () => host.setAttribute(key, host.getAttribute(key) !== 'true'), o); } return s; }
    if (on === 'loop') s.classList.add('go', 'loop'); else if (on === 'view') { eyes ??= new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { play(e.target); eyes.unobserve(e.target); } }), { threshold: .6 }); eyes.observe(el); } else if (on === 'click') host.addEventListener('click', () => play(s), o); else { host.addEventListener('pointerenter', () => play(s), o); host.addEventListener('focus', () => host.matches(':focus-visible') && play(s), o); }
    return s;
  }
  const scan = (root = document) => root.querySelectorAll('[data-icon]').forEach(e => { try { put(e); } catch (x) { console.warn(x.message); } });
  globalThis.Icons = { put, scan, svg, play, names: Object.keys(L), info: Object.fromEntries(Object.entries(L).map(([k, [group, title]]) => [k, { group, title }])) };
  if (typeof document !== 'undefined') document.readyState === 'loading' ? addEventListener('DOMContentLoaded', () => scan()) : scan();
})();
