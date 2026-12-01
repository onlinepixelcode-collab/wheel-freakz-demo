/* =========================================================
   WHEEL FREAKZ — site data
   Real business details from wheelfreakz.co.za, Google Business profile and Instagram.
   PRICES MARKED `demo: true` ARE DEMO PRICING for this Pixel Code demo — not the client's confirmed prices.
   Wheel fitment specs per size (PCD / offset / bore) are demo catalogue data — confirm with the team.
   ========================================================= */
(function () {
  const B = {
    name: 'Wheel Freakz',
    tagline: 'Only the best Dynamic Wheel Solutions for you',
    since: 2001,
    owner: 'Shaheed Bhayat',
    phone1: '082 349 9874', phone1Intl: '+27823499874',
    phone2: '011 838 7852', phone2Intl: '+27118387852',
    whatsapp: 'https://wa.me/27823499874',
    address: '65 Beyers Naudé Drive, Franklin Roosevelt Park, Randburg, 2195',
    addressShort: '65 Beyers Naudé Dr, Randburg',
    oldAddress: '15 Dolly Rathebe Rd, Fordsburg',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Wheel+Freakz+65+Beyers+Naud%C3%A9+Dr+Franklin+Roosevelt+Park+Randburg',
    mapsEmbed: 'https://www.google.com/maps?q=Wheel%20Freakz%2C%2065%20Beyers%20Naud%C3%A9%20Dr%2C%20Franklin%20Roosevelt%20Park%2C%20Randburg&output=embed',
    hours: [
      { d: 'Monday – Friday', h: '09:00 – 17:00', days: [1, 2, 3, 4, 5], open: 9, close: 17 },
      { d: 'Saturday', h: '09:00 – 15:00', days: [6], open: 9, close: 15 },
      { d: 'Sunday', h: 'Closed', days: [0] },
    ],
    instagram: 'https://www.instagram.com/wheel_freakz/', igHandle: '@wheel_freakz', igFollowers: '30K+',
    facebook: 'https://www.facebook.com/search/top?q=Wheel%20Freakz%20Franklin%20Roosevelt%20Park', fbFollowers: '25.8K+',
    youtube: 'https://www.youtube.com/results?search_query=wheel+freakz',
    googleRating: 5.0, googleCount: 10,
    googleUrl: 'https://www.google.com/search?q=Wheel+Freakz+Randburg+reviews',
    stats: [
      { n: 1000, suf: '+', k: 'Happy clients' },
      { n: 500, suf: '+', k: 'Vehicles repaired' },
      { n: 2001, suf: '', k: 'Fitting since', plain: true },
      { n: 300, suf: '+', k: 'Wheel styles' },
    ],
    brandsStocked: ['BBS', 'Work Wheels', 'H&R', 'KW Suspension', 'RaceChip', 'JOM', 'FK'],
  };

  /* ---------- Wheels: in-store range (real Wheel Freakz stock photos) ---------- */
  // sizes: d = diameter, w = width (J), et = offset, pcd = drillings offered, cb = centre bore (hub rings supplied), p = demo price per wheel (ZAR)
  const S = (d, w, et, pcd, cb, p, extra) => ({ d, w, et, pcd, cb, p, ...(extra || {}) });
  const P4 = ['4x100', '4x108'], P45 = ['4x100', '5x100'], P5 = ['5x100', '5x112', '5x114.3'], P5B = ['5x112', '5x120'], P5C = ['5x112', '5x120', '5x114.3'];
  const wheels = [
    { id: 'apex-10', n: 'w01', name: 'Apex 10', look: 'Multi-spoke', style: 'multi-10', finish: 'machined-black', colour: 'Black machined', build: 'Cast', sizes: [S(17, 7.5, 40, P5, 73.1, 2250), S(18, 8, 38, P5, 73.1, 2650), S(19, 8.5, 35, P5B, 73.1, 3150)], stock: 'in', tags: ['Daily', 'Hot hatch'], desc: 'Ten crisp spokes with a diamond-cut face over gloss black. A sharp, clean upgrade for hatches and sedans.' },
    { id: 'honeycomb-classic', n: 'w02', name: 'Honeycomb Classic', look: 'Mesh', style: 'mesh-lm', finish: 'gold', lip: 'chrome', rivets: true, colour: 'Gold / polished lip', build: 'Cast', sizes: [S(15, 7, 25, P4, 73.1, 1650), S(16, 7, 25, ['4x100', '5x100'], 73.1, 1850)], stock: 'in', tags: ['Old school', 'Stance'], desc: 'Gold honeycomb face, polished step lip. Made for Citi Golfs, E30s and Mk2s that want the period-correct look.' },
    { id: 'twist-dish', n: 'w03', name: 'Twist Dish', look: 'Deep dish', style: 'deep-3', finish: 'gold', lip: 'gold', colour: 'Gold chrome', build: 'Cast', sizes: [S(15, 8, 20, ['4x100'], 73.1, 1950), S(17, 8, 30, P45, 73.1, 2450)], stock: 'in', tags: ['Show', 'Old school'], desc: 'Twisted spokes, gold-chrome finish and proper dish. A show-car wheel that turns every head at the meet.' },
    { id: 'stepped-lip', n: 'w04', name: 'Stepped Lip', look: 'Deep dish', style: 'deep-5', finish: 'gloss-black', lip: 'chrome', rivets: true, colour: 'Gloss black / polished lip', build: 'Cast', sizes: [S(15, 8, 20, ['4x100', '4x114.3'], 73.1, 1950), S(17, 8.5, 25, P5B, 73.1, 2650)], stock: 'in', tags: ['Stance'], desc: 'Gloss black face sunk behind a polished stepped lip with gold-look rivets.' },
    { id: 'turbine-20-hyper', n: 'w05', name: 'Turbine 20 Hyper', look: 'Multi-spoke', style: 'multi-20', finish: 'hyper-silver', colour: 'Hyper silver', build: 'Cast', sizes: [S(17, 7.5, 35, ['5x100', '5x112'], 73.1, 2150), S(18, 8, 35, P5B, 73.1, 2550)], stock: 'in', tags: ['Euro'], desc: 'Twenty fine spokes in hyper silver — the clean Euro look for VW, Audi and BMW.' },
    { id: 'bruiser-twin-5', n: 'w06', name: 'Bruiser Twin-5', look: '5-spoke', style: 'split-5', finish: 'gloss-black', colour: 'Gloss black', build: 'Flow-formed', sizes: [S(20, 9, 45, P5B, 72.6, 4650), S(22, 9.5, 42, ['5x120', '5x112'], 72.6, 5950)], stock: 'order', tags: ['SUV'], desc: 'Big-diameter twin-spoke for SUVs: X5, Tiguan, Touareg and the new Defender. Flow-formed for strength with less weight.' },
    { id: 'turbine-20-dark', n: 'w07', name: 'Turbine 20 Dark', look: 'Multi-spoke', style: 'multi-20', finish: 'gunmetal', colour: 'Gunmetal', build: 'Cast', sizes: [S(17, 7.5, 35, ['5x100', '5x112'], 73.1, 2150), S(18, 8, 35, P5B, 73.1, 2550)], stock: 'in', tags: ['Euro'], desc: 'The Turbine 20 in a darker gunmetal — subtle from a distance, detailed up close.' },
    { id: 'arrow-ff', n: 'w08', name: 'Arrow FF', look: '5-spoke', style: 'split-5', finish: 'matte-black', colour: 'Matte black', build: 'Flow-formed', sizes: [S(18, 8.5, 35, P5B, 72.6, 3250), S(19, 8.5, 35, P5B, 72.6, 3650), S(19, 9.5, 38, P5B, 72.6, 3850), S(20, 9, 35, P5B, 72.6, 4250)], stock: 'in', tags: ['Performance', 'Staggered'], desc: 'Sharp split five-spoke in matte black. Flow-formed barrel, offered square or staggered for BMW and Merc.' },
    { id: 'vortex', n: 'w09', name: 'Vortex Directional', look: 'Concave', style: 'turbine', finish: 'brushed-silver', colour: 'Brushed silver', build: 'Flow-formed', sizes: [S(18, 8, 35, ['5x100', '5x112'], 57.1, 3150), S(19, 8.5, 35, P5B, 66.6, 3550)], stock: 'in', tags: ['Show', 'Euro'], desc: 'Directional turbine blades with a brushed face. Left- and right-hand wheels so the blades always sweep forward.' },
    { id: 'window-5', n: 'w10', name: 'Window 5', look: '5-spoke', style: '5-spoke', finish: 'brushed-silver', colour: 'Silver / window lip', build: 'Cast', sizes: [S(15, 7, 25, ['4x100'], 73.1, 1650), S(17, 7.5, 35, P45, 73.1, 2150)], stock: 'in', tags: ['Old school'], desc: 'Classic five-spoke with a slotted window ring and red centre cap.' },
    { id: 'lm-mesh', n: 'w12', name: 'LM Mesh', look: 'Mesh', style: 'mesh-lm', finish: 'brushed-silver', lip: 'chrome', colour: 'Silver / polished lip', build: 'Cast', sizes: [S(17, 7.5, 35, ['5x100', '5x112'], 73.1, 2450), S(18, 8.5, 35, P5B, 73.1, 2950), S(19, 8.5, 35, P5B, 73.1, 3450), S(19, 9.5, 35, P5B, 73.1, 3650)], stock: 'in', tags: ['Euro', 'Staggered'], desc: 'Deep cross-spoke mesh behind a polished lip. The timeless motorsport look, offered square or staggered.' },
    { id: 'fifteen-hyper', n: 'w13', name: '15-Spoke Hyper', look: 'Multi-spoke', style: 'multi-20', finish: 'hyper-silver', colour: 'Hyper silver', build: 'Cast', sizes: [S(17, 7, 40, ['5x100', '5x114.3'], 73.1, 1950), S(18, 8, 40, ['5x112'], 66.6, 2350)], stock: 'in', tags: ['Daily'], desc: 'Fifteen slim spokes and a bright hyper silver finish. Light, clean and easy to keep looking new.' },
    { id: 'rally-mesh', n: 'w14', name: 'Rally Mesh', look: 'Mesh', style: 'mesh', finish: 'matte-black', colour: 'Matte black', build: 'Flow-formed', sizes: [S(18, 8.5, 35, P5B, 72.6, 3150), S(19, 8.5, 35, P5B, 72.6, 3550), S(19, 9.5, 40, P5B, 72.6, 3750), S(20, 9, 35, P5B, 72.6, 4150), S(20, 10, 40, P5B, 72.6, 4350)], stock: 'in', tags: ['Performance', 'Staggered'], desc: 'Concave 10×2 mesh in matte black. Our go-to for BMW M cars and Golf R builds — square or staggered.' },
    { id: 'cross-lace', n: 'w15', name: 'Cross-Lace', look: 'Mesh', style: 'mesh-lm', finish: 'hyper-silver', lip: 'chrome', colour: 'Silver / polished lip', build: 'Cast', sizes: [S(16, 7, 25, P4, 73.1, 1850), S(17, 7.5, 30, ['4x100', '5x100', '5x112'], 73.1, 2250)], stock: 'in', tags: ['Old school', 'Euro'], desc: 'A cross-laced mesh with a polished lip — at home on a Mk2, E30 or W202.' },
    { id: 'satellite-3', n: 'w17', name: 'Satellite 3', look: 'Deep dish', style: 'deep-3', finish: 'brushed-silver', lip: 'chrome', rivets: true, colour: 'Brushed / polished lip', build: 'Cast', sizes: [S(15, 8, 20, ['4x100'], 73.1, 1950)], stock: 'in', tags: ['Show', 'Old school'], desc: 'Three brushed spokes floating in a deep polished dish with rivet detail.' },
    { id: 'bronze-10', n: 'w18', name: 'Bronze 10', look: 'Multi-spoke', style: 'multi-10', finish: 'satin-bronze', lip: 'gold', colour: 'Bronze / gold lip', build: 'Cast', sizes: [S(17, 7.5, 35, ['4x100', '5x100', '5x114.3'], 73.1, 2250), S(18, 8.5, 35, ['5x114.3', '5x112'], 73.1, 2750)], stock: 'in', tags: ['JDM'], desc: 'Ten-spoke bronze with a gold lip — a JDM favourite for Civics, Silvias and 86s.' },
    { id: 'spinner-20', n: 'w19', name: 'Spinner 20', look: 'Multi-spoke', style: 'multi-20', finish: 'gloss-black', colour: 'Gloss black', build: 'Cast', sizes: [S(17, 7.5, 35, ['5x112', '5x120'], 73.1, 2150), S(18, 8, 35, P5B, 73.1, 2550)], stock: 'in', tags: ['Euro'], desc: 'Twenty-spoke gloss black — a stealthy daily upgrade.' },
    { id: 'black-lace', n: 'w20', name: 'Black Lace', look: 'Mesh', style: 'mesh-lm', finish: 'gloss-black', lip: 'chrome', rivets: true, colour: 'Black / polished lip', build: 'Cast', sizes: [S(15, 8, 20, ['4x100'], 73.1, 1850), S(16, 8, 20, P4, 73.1, 2050)], stock: 'in', tags: ['Old school', 'Stance'], desc: 'Black lattice face, red centre cap, polished lip and rivets. Pure old-school.' },
    { id: 'six-bronze', n: 'w21', name: 'Six Bronze', look: '6-spoke', style: '6-spoke', finish: 'satin-bronze', colour: 'Satin bronze', build: 'Flow-formed', sizes: [S(15, 8, 25, ['4x100'], 73.1, 2050), S(17, 8, 30, ['4x100', '5x100', '5x114.3'], 73.1, 2650), S(18, 9, 30, ['5x114.3', '5x120'], 73.1, 3250)], stock: 'in', tags: ['JDM', 'Track'], desc: 'Six fat spokes in satin bronze with a deep lip. Track-bred looks that suit everything from a Polo to an S15.' },
    { id: 'twin-7', n: 'w22', name: 'Twin 7', look: 'Multi-spoke', style: 'y-spoke', finish: 'brushed-silver', lip: 'chrome', colour: 'Silver / polished lip', build: 'Cast', sizes: [S(17, 8, 35, P5B, 73.1, 2450), S(18, 8.5, 35, P5B, 73.1, 2950), S(18, 9.5, 38, P5B, 73.1, 3150)], stock: 'in', tags: ['Euro', 'Staggered'], desc: 'Seven twin spokes over a polished lip. Square or staggered for BMW and Merc.' },
    { id: 'radial-20', n: 'w24', name: 'Radial 20', look: 'Multi-spoke', style: 'multi-20', finish: 'brushed-silver', lip: 'chrome', colour: 'Silver / polished lip', build: 'Cast', sizes: [S(15, 7, 25, ['4x100'], 73.1, 1650)], stock: 'in', tags: ['Old school'], desc: 'A twenty-spoke radial design with a polished lip — the classic Euro 15.' },
    { id: 'rivet-20', n: 'w25', name: 'Rivet 20', look: 'Multi-spoke', style: 'multi-20', finish: 'brushed-silver', lip: 'chrome', rivets: true, colour: 'Silver / riveted lip', build: 'Cast', sizes: [S(15, 8, 20, ['4x100'], 73.1, 1850), S(16, 8, 20, P45, 73.1, 2050)], stock: 'in', tags: ['Old school', 'Stance'], desc: 'Twenty spokes, deep riveted lip. Low, wide and loud.' },
    { id: 'y10-gloss', n: 'w26', name: 'Y-10 Gloss', look: 'Multi-spoke', style: 'multi-10', finish: 'gloss-black', colour: 'Gloss black', build: 'Flow-formed', sizes: [S(18, 8, 40, ['5x112'], 57.1, 2950), S(19, 8.5, 35, P5B, 66.6, 3450)], stock: 'in', tags: ['Euro', 'Performance'], desc: 'Ten Y-spokes in gloss black with a flow-formed barrel for VAG and G-series BMW.' },
    { id: 'fan-turbine-red', n: 'w27', name: 'Fan Turbine', look: 'Turbine', style: 'turbine', finish: 'brushed-silver', lip: 'chrome', colour: 'Silver / red cap', build: 'Cast', sizes: [S(15, 8, 20, ['4x100'], 73.1, 1950)], stock: 'in', tags: ['Old school', 'Show'], desc: 'The 80s turbine fan, rebuilt: polished blades, red cap, deep lip.' },
    { id: 'fan-turbine-rivet', n: 'w28', name: 'Fan Turbine Rivet', look: 'Turbine', style: 'turbine', finish: 'brushed-silver', lip: 'chrome', rivets: true, colour: 'Silver / riveted lip', build: 'Cast', sizes: [S(16, 8, 20, P4, 73.1, 2150)], stock: 'in', tags: ['Old school', 'Show'], desc: 'Turbine blades framed by gold-look rivets and a polished lip.' },
    { id: 'bronze-fan', n: 'w29', name: 'Bronze Fan', look: 'Turbine', style: 'turbine', finish: 'satin-bronze', lip: 'chrome', colour: 'Bronze / polished lip', build: 'Cast', sizes: [S(15, 7, 25, ['4x100'], 73.1, 1750)], stock: 'in', tags: ['Old school'], desc: 'A bronze turbine with a polished lip for the period-correct build.' },
    { id: 'split-y', n: 'w30', name: 'Split Y', look: 'Concave', style: 'split-5', finish: 'brushed-silver', colour: 'Brushed silver', build: 'Flow-formed', sizes: [S(18, 8, 35, P5B, 72.6, 3050), S(19, 8.5, 35, P5B, 72.6, 3450), S(19, 9.5, 38, P5B, 72.6, 3650)], stock: 'in', tags: ['Performance', 'Staggered'], desc: 'Concave split-Y spokes with a brushed finish. Square or staggered.' },
    { id: 'star-twist', n: 'w31', name: 'Star Twist', look: '5-spoke', style: 'star-5', finish: 'gloss-black', lip: 'chrome', colour: 'Black / polished lip', build: 'Cast', sizes: [S(15, 8, 20, P4, 73.1, 1850), S(17, 8, 30, P45, 73.1, 2350)], stock: 'in', tags: ['Stance'], desc: 'Twisted five-point star in gloss black with a polished lip.' },
    { id: 'tri-dish', n: 'w32', name: 'Tri-Dish', look: 'Deep dish', style: 'deep-3', finish: 'gloss-black', lip: 'chrome', rivets: true, colour: 'Black / riveted lip', build: 'Cast', sizes: [S(15, 8, 15, ['4x100'], 73.1, 1950)], stock: 'in', tags: ['Show', 'Old school'], desc: 'Three spokes, big dish, rivets all round.' },
    { id: 'twin-5-rivet', n: 'w33', name: 'Twin-5 Rivet', look: '5-spoke', style: 'split-5', finish: 'brushed-silver', lip: 'chrome', rivets: true, colour: 'Silver / riveted lip', build: 'Cast', sizes: [S(17, 8, 30, ['4x100', '5x100', '5x112'], 73.1, 2350)], stock: 'in', tags: ['Euro'], desc: 'Twin five-spoke with a riveted polished lip — Euro classic.' },
    { id: 'flow-10', n: 'w34', name: 'Flow 10', look: 'Concave', style: 'flow', finish: 'brushed-silver', colour: 'Brushed silver', build: 'Flow-formed', sizes: [S(18, 8, 35, P5C, 66.6, 2950), S(19, 8.5, 35, P5C, 66.6, 3350)], stock: 'in', tags: ['Performance'], desc: 'Ten directional spokes in brushed silver — light, strong and sharp.' },
    { id: 'mini-mesh', n: 'w35', name: 'Mini Mesh', look: 'Mesh', style: 'mesh-lm', finish: 'hyper-silver', lip: 'chrome', colour: 'Silver / red cap', build: 'Cast', sizes: [S(15, 7, 25, ['4x100'], 73.1, 1650)], stock: 'in', tags: ['Old school'], desc: 'Compact cross-spoke mesh with a red cap — the Citi and Mk1 favourite.' },
    { id: 'star-5-deep', n: 'w36', name: 'Star 5 Deep', look: '5-spoke', style: 'star-5', finish: 'gloss-black', lip: 'chrome', colour: 'Black / polished lip', build: 'Cast', sizes: [S(17, 8, 30, P5, 73.1, 2450), S(18, 8.5, 30, P5, 73.1, 2950)], stock: 'in', tags: ['Stance', 'JDM'], desc: 'A sharp five-point star with a deep polished lip.' },
  ].map(w => ({ ...w, brand: 'Wheel Freakz Select', range: 'instore', img: `assets/img/wheels/${w.n}.jpg`, render: `assets/img/wheels/cut/${w.n}.webp`, real: true, demo: true }));

  /* ---------- Wheels: the rest of the in-store wall (every wheel from the old /wheels/ gallery) ---------- */
  // [photo id, style, finish, lip, rivets, diameters]. Diameters come from the old site's size filter; widths, offsets and drillings are typical
  // for each diameter and are confirmed by the team on the quote.
  const WM = [["w37","mesh-lm","gold","chrome",0,[15]],["w38","mesh-lm","brushed-silver","chrome",0,[17]],["w39","multi-20","gloss-black","",0,[18,19]],["w40","split-5","hyper-silver","",0,[17]],["w41","split-5","gunmetal","",0,[19]],["w42","y-spoke","gloss-black","",0,[19]],["w43","deep-5","gloss-black","chrome",1,[17]],["w44","mesh-lm","gloss-black","chrome",0,[17]],["w45","deep-5","gold","",0,[15,17]],["w46","mesh-lm","hyper-silver","chrome",0,[15]],["w47","deep-3","brushed-silver","chrome",1,[15]],["w48","multi-10","hyper-silver","",0,[15]],["w49","multi-20","gloss-black","chrome",1,[15]],["w50","6-spoke","hyper-silver","",0,[15]],["w51","multi-20","machined-black","",0,[15]],["w52","deep-5","gloss-black","chrome",0,[15]],["w53","deep-5","gloss-black","chrome",0,[15]],["w54","6-spoke","brushed-silver","chrome",0,[15]],["w55","mesh","gloss-black","",0,[15]],["w56","5-spoke","brushed-silver","chrome",0,[15]],["w57","turbine","brushed-silver","",0,[15]],["w58","turbine","brushed-silver","",0,[15]],["w59","multi-20","gold","chrome",0,[15]],["w60","6-spoke","green","",0,[15]],["w61","mesh-lm","gold","chrome",0,[15]],["w62","mesh-lm","brushed-silver","chrome",0,[15]],["w63","mesh-lm","gold","chrome",0,[17]],["w64","multi-20","machined-black","",0,[17]],["w65","deep-5","brushed-silver","chrome",0,[15]],["w66","6-spoke","hyper-silver","chrome",0,[15]],["w67","multi-20","gloss-black","chrome",0,[18]],["w68","5-spoke","gunmetal","chrome",0,[15]],["w69","deep-3","red","chrome",1,[15]],["w70","multi-10","satin-bronze","",0,[18]],["w71","5-spoke","hyper-silver","",0,[19]],["w72","deep-5","gloss-black","chrome",0,[17]],["w73","multi-20","gloss-black","chrome",0,[17]],["w74","deep-5","gloss-black","chrome",1,[17]],["w75","mesh-lm","hyper-silver","blue",0,[18,19,20]],["w76","multi-20","gloss-black","",0,[18]],["w77","star-5","gloss-black","chrome",0,[19]],["w78","multi-10","hyper-silver","",0,[19]],["w79","split-5","brushed-silver","chrome",0,[17]],["w80","deep-5","gunmetal","chrome",1,[17]],["w81","5-spoke","hyper-silver","",0,[17]],["w82","5-spoke","hyper-silver","",0,[17]],["w83","multi-10","brushed-silver","chrome",0,[17]],["w84","multi-10","gunmetal","",0,[17]],["w85","5-spoke","gloss-black","chrome",0,[17]],["w86","multi-20","brushed-silver","chrome",0,[15]],["w87","mesh-lm","gloss-black","chrome",0,[15]],["w88","deep-5","gloss-black","chrome",0,[15]],["w89","split-5","gunmetal","",0,[17]],["w90","multi-10","matte-black","",0,[17]],["w91","y-spoke","gloss-black","",0,[18,19]],["w92","6-spoke","red","",0,[15]],["w93","mesh","gloss-black","",0,[17]],["w94","multi-10","hyper-silver","",0,[15]],["w95","mesh","gloss-black","",0,[19]],["w96","mesh","machined-black","",0,[20]],["w97","turbine","gloss-black","chrome",0,[15]],["w98","multi-20","satin-bronze","chrome",0,[15]],["w99","5-spoke","brushed-silver","chrome",0,[15]],["w100","5-spoke","brushed-silver","blue",0,[19]],["w101","turbine","brushed-silver","chrome",0,[15]],["w102","mesh-lm","gloss-black","chrome",0,[15]],["w103","split-5","gunmetal","",0,[20]],["w104","multi-20","machined-black","",0,[19,20]],["w105","multi-20","hyper-silver","chrome",0,[17]],["w106","split-5","gloss-black","",0,[19]],["w107","mesh","gunmetal","",0,[19]],["w108","mesh","gunmetal","",0,[20]],["w109","mesh","gloss-black","",0,[20]],["w110","mesh-lm","brushed-silver","chrome",0,[15]],["w111","mesh-lm","hyper-silver","chrome",0,[17]],["w112","star-5","gloss-black","chrome",0,[17]],["w113","mesh-lm","matte-black","",0,[17]],["w114","star-5","brushed-silver","chrome",0,[17]],["w115","split-5","machined-black","",0,[17]],["w116","mesh-lm","hyper-silver","blue",0,[18,19,20,21]],["w117","multi-20","brushed-silver","chrome",0,[17]],["w118","mesh-lm","brushed-silver","chrome",0,[15]],["w119","multi-10","hyper-silver","chrome",0,[17]],["w120","deep-5","gloss-black","chrome",0,[15]],["w121","mesh-lm","gloss-black","chrome",1,[15]],["w122","flow","hyper-silver","",0,[20]],["w123","mesh-lm","gloss-black","chrome",0,[15]],["w124","turbine","brushed-silver","",0,[15]],["w125","mesh","hyper-silver","",0,[19]],["w126","turbine","brushed-silver","",0,[19]],["w127","multi-20","brushed-silver","",0,[19]],["w128","turbine","brushed-silver","chrome",0,[15]],["w129","6-spoke","hyper-silver","",0,[15]],["w130","6-spoke","brushed-silver","chrome",0,[15]],["w131","mesh-lm","hyper-silver","chrome",0,[17]],["w132","multi-10","machined-black","",0,[20]],["w133","split-5","machined-black","",0,[20]],["w134","multi-20","brushed-silver","",0,[17]],["w135","multi-10","machined-black","",0,[19]],["w136","split-5","machined-black","",0,[20]],["w137","5-spoke","brushed-silver","chrome",0,[17]],["w138","mesh-lm","brushed-silver","chrome",0,[18]],["w139","multi-20","gloss-black","",0,[19]],["w140","mesh-lm","hyper-silver","chrome",0,[15]],["w141","y-spoke","hyper-silver","",0,[18]],["w142","multi-10","brushed-silver","chrome",0,[15]],["w143","y-spoke","machined-black","",0,[19]],["w144","multi-20","hyper-silver","",0,[20]],["w145","multi-10","hyper-silver","",0,[20]],["w146","y-spoke","hyper-silver","",0,[19]],["w147","multi-10","hyper-silver","",0,[19]],["w148","split-5","gunmetal","",0,[19]],["w149","split-5","machined-black","",0,[20]],["w150","deep-5","gloss-black","chrome",0,[19]],["w151","mesh-lm","brushed-silver","chrome",0,[17]],["w152","flow","hyper-silver","",0,[18,19]],["w153","5-spoke","hyper-silver","",0,[19]],["w154","multi-10","hyper-silver","",0,[22]],["w155","multi-10","gloss-black","gold",0,[18,19]],["w156","multi-10","brushed-silver","chrome",0,[17]],["w157","mesh","hyper-silver","",0,[20]],["w158","turbine","gloss-black","",0,[18]],["w159","multi-20","hyper-silver","",0,[19]],["w160","split-5","machined-black","",0,[20]],["w161","split-5","gunmetal","",0,[19]],["w162","mesh","matte-black","",0,[19]],["w163","turbine","brushed-silver","",0,[17]],["w164","deep-5","brushed-silver","chrome",0,[15]],["w165","multi-10","satin-bronze","",0,[18,19]],["w166","multi-20","machined-black","",0,[19]],["w167","5-spoke","brushed-silver","chrome",0,[17]],["w168","mesh","hyper-silver","",0,[18]],["w169","deep-5","brushed-silver","chrome",1,[18,19]],["w170","mesh","gloss-black","",0,[18,19]],["w171","mesh-lm","gold","chrome",0,[20]],["w172","5-spoke","machined-black","",0,[18]],["w173","mesh-lm","hyper-silver","blue",0,[15,17]],["w174","turbine","brushed-silver","chrome",1,[15,17]],["w175","5-spoke","gunmetal","",0,[17]],["w176","mesh","gunmetal","",0,[15]],["w177","turbine","gloss-black","chrome",0,[15]],["w178","turbine","brushed-silver","chrome",0,[17]],["w179","6-spoke","gunmetal","chrome",0,[15]],["w180","multi-20","brushed-silver","",0,[17]],["w181","multi-10","brushed-silver","chrome",0,[17]],["w182","mesh-lm","brushed-silver","chrome",0,[17]],["w183","mesh-lm","gloss-black","chrome",1,[19]],["w184","mesh-lm","machined-black","chrome",0,[15]],["w185","multi-10","machined-black","",0,[15]],["w186","deep-5","brushed-silver","chrome",0,[15]]];

  (() => {
    const FAM = { 'mesh-lm': 'Lattice', mesh: 'Mesh', 'multi-20': 'Radial', 'multi-10': 'Spoke', 'split-5': 'Twin-5', 'star-5': 'Star', '5-spoke': 'Five', '6-spoke': 'Six', 'deep-3': 'Tri-Dish', 'deep-5': 'Dish', turbine: 'Turbo', flow: 'Flow', 'y-spoke': 'Y-Spoke' };
    const LOOK = { 'mesh-lm': 'Mesh', mesh: 'Mesh', 'multi-20': 'Multi-spoke', 'multi-10': 'Multi-spoke', 'y-spoke': 'Multi-spoke', 'split-5': '5-spoke', 'star-5': '5-spoke', '5-spoke': '5-spoke', '6-spoke': '6-spoke', 'deep-3': 'Deep dish', 'deep-5': 'Deep dish', turbine: 'Turbine', flow: 'Concave' };
    const FIN = { gold: ['Gold', 'Gold'], 'brushed-silver': ['Silver', 'Brushed silver'], 'hyper-silver': ['Hyper', 'Hyper silver'], 'gloss-black': ['Black', 'Gloss black'], 'matte-black': ['Matte', 'Matte black'], 'machined-black': ['Machined', 'Black machined'], gunmetal: ['Gunmetal', 'Gunmetal'], 'satin-bronze': ['Bronze', 'Satin bronze'], red: ['Red', 'Candy red'], green: ['Lime', 'Lime green'] };
    const LIPTXT = { chrome: 'polished lip', gold: 'gold lip', blue: 'blue lip' };
    const CLASSIC = ['mesh-lm', 'deep-3', 'deep-5', 'turbine'];
    const DESC = {
      Mesh: 'A cross-spoke mesh face', 'Multi-spoke': 'Fine spokes for a clean, busy face', '5-spoke': 'Five strong spokes that show off the brakes', '6-spoke': 'Six thick spokes, motorsport style',
      'Deep dish': 'Big dish and stepped lip for the stance look', Turbine: 'Directional fan blades, period-correct', Concave: 'Concave flowing spokes with real depth' };
    const used = new Set(wheels.map(w => w.name)), seen = {};
    const spec = (d, style) => {
      const classic = CLASSIC.includes(style), deep = /^deep|turbine/.test(style);
      const W = { 15: deep ? 8 : 7, 16: 7, 17: deep ? 8 : 7.5, 18: 8, 19: 8.5, 20: 9, 21: 9.5, 22: 9.5 }[d];
      const ET = { 15: deep ? 20 : 25, 16: 25, 17: deep ? 30 : 35, 18: 35, 19: 35, 20: 35, 21: 40, 22: 40 }[d];
      const pcd = d <= 15 ? ['4x100', '4x108'] : d === 17 ? (classic ? ['4x100', '5x100', '5x112'] : ['5x100', '5x112', '5x114.3']) : d === 18 ? ['5x112', '5x120', '5x114.3'] : ['5x112', '5x120'];
      const p = ({ 15: 1750, 16: 1950, 17: 2250, 18: 2750, 19: 3250, 20: 4150, 21: 4650, 22: 5450 }[d]) + (deep ? 200 : 0);
      return S(d, W, ET, pcd, d >= 19 ? 72.6 : 73.1, p);
    };
    WM.forEach(([n, style, finish, lip, rivets, ds]) => {
      const fam = FAM[style], [fl, fc] = FIN[finish] || ['', finish];
      let base = `${fam} ${fl}`, name = base;
      seen[base] = (seen[base] || 0) + 1; if (seen[base] > 1 || used.has(name)) { let k = seen[base] + (used.has(base) ? 1 : 0); name = `${base} ${k}`; while (used.has(name)) name = `${base} ${++k}`; }
      used.add(name);
      const look = LOOK[style], big = Math.max(...ds);
      const build = style === 'flow' || (big >= 18 && !CLASSIC.includes(style)) ? 'Flow-formed' : 'Cast';
      const tags = CLASSIC.includes(style) ? (big <= 15 ? ['Old school', 'Show'] : ['Stance', 'Old school']) : big >= 19 ? ['Euro', 'Performance'] : big >= 18 ? ['Euro', 'Daily'] : ['Daily', 'Hot hatch'];
      const colour = fc + (lip ? ` / ${LIPTXT[lip]}` : '') + (rivets ? ' · rivets' : '');
      wheels.push({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), n, name, look, style, finish, ...(lip ? { lip } : {}), ...(rivets ? { rivets: true } : {}), colour, build,
        sizes: ds.map(d => spec(d, style)), stock: 'in', tags, desc: `${DESC[look]} in ${fc.toLowerCase()}${lip ? ' with a ' + LIPTXT[lip] : ''}. On the wall in our Randburg showroom.`,
        brand: 'Wheel Freakz Select', range: 'instore', img: `assets/img/wheels/${n}.jpg`, render: `assets/img/wheels/cut/${n}.webp`, real: true, demo: true });
    });
  })();

  /* ---------- Wheels: brand catalogue (special order, made to your fitment) ---------- */
  const BS = (d, w, et, p) => ({ d, w, et, pcd: ['custom'], cb: 'custom', p });
  const brandWheels = [
    { id: 'rotiform-grz', brand: 'Rotiform', name: 'GRZ', look: 'Mesh', style: 'mesh', finish: 'gloss-black', colour: 'Gloss black', build: 'Cast', sizes: [BS(19, 8.5, 45, 9500), BS(20, 9, 35, 10500)], desc: 'Rotiform’s modern mesh. Fitted on a VW stance build with Cobra springs on 20s — see the Portfolio.' },
    { id: 'rotiform-blq', brand: 'Rotiform', name: 'BLQ', look: 'Mesh', style: 'mesh-lm', finish: 'brushed-silver', colour: 'Silver', build: 'Cast', sizes: [BS(18, 8.5, 45, 8900), BS(19, 8.5, 45, 9800), BS(20, 9, 35, 10800)], desc: 'The block-mesh icon of the stance scene.' },
    { id: 'rotiform-las-r', brand: 'Rotiform', name: 'LAS-R', look: 'Concave', style: 'turbine', finish: 'gloss-black', colour: 'Gloss black', build: 'Cast', sizes: [BS(18, 8.5, 45, 8900), BS(19, 8.5, 45, 9800)], desc: 'Directional aero spokes inspired by vintage race wheels.' },
    { id: 'bbs-lm', brand: 'BBS', name: 'LM', look: 'Mesh', style: 'mesh-lm', finish: 'gold', lip: 'chrome', colour: 'Gold / diamond-cut lip', build: 'Multi-piece', sizes: [BS(18, 8.5, 35, 21500), BS(19, 9, 35, 24500), BS(19, 10, 35, 25500)], desc: 'The two-piece legend. Gold centre, diamond-cut lip.' },
    { id: 'bbs-ch-r', brand: 'BBS', name: 'CH-R', look: 'Multi-spoke', style: 'y-spoke', finish: 'gunmetal', lip: 'chrome', colour: 'Satin titanium', build: 'Flow-formed', sizes: [BS(19, 8.5, 35, 14500), BS(20, 9, 35, 16500)], desc: 'Motorsport-derived spokes, flow-formed for low weight.' },
    { id: 'bbs-fi-r', brand: 'BBS', name: 'FI-R', look: 'Concave', style: 'forged-mono', finish: 'matte-black', colour: 'Satin black', build: 'Forged', sizes: [BS(20, 9, 30, 32500), BS(21, 10, 30, 35500)], desc: 'Forged monoblock with a super-light, super-stiff profile.' },
    { id: 'work-meister-s1', brand: 'Work Wheels', name: 'Meister S1', look: 'Deep dish', style: 'deep-5', finish: 'white', lip: 'chrome', rivets: true, colour: 'White / polished lip', build: 'Multi-piece', sizes: [BS(17, 9, 20, 16500), BS(18, 9.5, 20, 18500), BS(18, 10.5, 15, 19500)], desc: 'Three-piece five-spoke built to your exact width and offset in Japan.' },
    { id: 'work-cr-kiwami', brand: 'Work Wheels', name: 'Emotion CR Kiwami', look: 'Multi-spoke', style: 'y-spoke', finish: 'gunmetal', colour: 'Glim black', build: 'Cast', sizes: [BS(17, 8, 35, 9500), BS(18, 8.5, 38, 10500)], desc: 'Twin five-spoke JDM staple.' },
    { id: 'vossen-cvt', brand: 'Vossen', name: 'CVT', look: 'Concave', style: 'flow', finish: 'gloss-black', colour: 'Gloss graphite', build: 'Cast', sizes: [BS(19, 8.5, 35, 8500), BS(20, 9, 35, 9500), BS(20, 10.5, 42, 9900)], desc: 'Directional concave — “19” CVT always a classic” as we said on the ‘gram.' },
    { id: 'vossen-hf2', brand: 'Vossen', name: 'HF-2', look: '5-spoke', style: 'split-5', finish: 'brushed-silver', colour: 'Brushed silver', build: 'Flow-formed', sizes: [BS(19, 8.5, 35, 9200), BS(20, 9, 35, 9900), BS(20, 10.5, 42, 10400)], desc: 'Hybrid-forged split five-spoke.' },
    { id: '69-ff3', brand: '69 Wheels', name: 'FF3', look: 'Concave', style: 'forged-mono', finish: 'gloss-black', colour: 'Gloss black', build: 'Forged', sizes: [BS(19, 9.5, 22, 22500), BS(20, 10.5, 20, 24500), BS(20, 11, 25, 25500)], desc: 'Maximum concavity forged wheel — fitted on BMW G8X M3 / M4 builds.' },
    { id: 'forged-sa-ed26', brand: 'Forged SA', name: "Edition '26", look: 'Concave', style: 'forged-mono', finish: 'satin-bronze', colour: 'Satin bronze', build: 'Forged', sizes: [BS(19, 9, 25, 23500), BS(20, 10, 25, 25500), BS(22, 10, 35, 29500), BS(23, 10.5, 35, 32500)], desc: 'Locally forged monoblock. Fitted on an Audi RS on 19s; 23s on a Defender.' },
    { id: 'ag-m590', brand: 'Avant Garde', name: 'M590', look: '5-spoke', style: 'split-5', finish: 'gunmetal', colour: 'Gloss gunmetal', build: 'Flow-formed', sizes: [BS(18, 8.5, 35, 6500), BS(19, 8.5, 35, 7200), BS(20, 9, 35, 7900)], desc: 'Split five-spoke with a concave profile.' },
    { id: 'ag-m580', brand: 'Avant Garde', name: 'M580', look: 'Mesh', style: 'mesh', finish: 'brushed-silver', colour: 'Silver machined', build: 'Flow-formed', sizes: [BS(18, 8.5, 35, 6500), BS(19, 8.5, 35, 7200)], desc: 'A modern take on the classic mesh.' },
    { id: 'giovanna-haleb', brand: 'Giovanna', name: 'Haleb', look: 'Multi-spoke', style: 'multi-20', finish: 'chrome', colour: 'Chrome', build: 'Cast', sizes: [BS(20, 8.5, 35, 5900), BS(22, 9, 35, 7200)], desc: 'Big-diameter luxury multi-spoke.' },
    { id: 'giovanna-kilis', brand: 'Giovanna', name: 'Kilis', look: 'Concave', style: 'flow', finish: 'gloss-black', colour: 'Gloss black', build: 'Cast', sizes: [BS(20, 8.5, 35, 5900), BS(22, 9, 35, 7200)], desc: 'Directional concave in gloss black.' },
  ].map(w => ({ ...w, range: 'order', stock: 'order', img: null, render: `assets/img/renders/${w.id}.png`, demo: true }));

  /* ---------- Wheel & tyre brands ---------- */
  const brands = [
    { slug: 'rotiform', name: 'Rotiform', type: 'wheel', country: 'USA', story: 'Born in the US stance scene, Rotiform blends race-car heritage with show-car style. Mesh, aero and monoblock designs that define the VW and Audi scene.', seen: true },
    { slug: 'bbs', name: 'BBS', type: 'wheel', country: 'Germany', story: 'German motorsport royalty since 1970. The LM, RS and CH-R are some of the most recognisable wheels ever made. Listed on our Google profile as a brand we stock.', seen: true },
    { slug: 'work-wheels', name: 'Work Wheels', type: 'wheel', country: 'Japan', story: 'Osaka-built since 1977. Multi-piece wheels made to your exact width and offset — the gold standard of JDM fitment.', seen: true },
    { slug: 'vossen', name: 'Vossen', type: 'wheel', country: 'USA', story: 'Concave, directional and hybrid-forged designs for modern performance cars and SUVs.', seen: true },
    { slug: '69-wheels', name: '69 Wheels', type: 'wheel', country: '—', story: 'Forged designs chasing maximum concavity — fitted on BMW G8X M3 and M4 builds at the shop.', seen: true },
    { slug: 'forged-sa', name: 'Forged SA', type: 'wheel', country: 'South Africa', story: "Locally forged monoblock wheels, made to order. The Forged SA Edition '26 has graced Audi RS and Defender builds at Wheel Freakz.", seen: true },
    { slug: 'avant-garde', name: 'Avant Garde', type: 'wheel', country: 'USA', story: 'AG Wheels: flow-formed and forged designs with a clean, modern edge.', seen: true },
    { slug: 'giovanna', name: 'Giovanna', type: 'wheel', country: 'USA', story: 'Luxury large-diameter wheels for SUVs and executive cars.', seen: true },
    { slug: 'wheel-freakz-select', name: 'Wheel Freakz Select', type: 'wheel', country: 'In-store', story: 'Our in-store range: 300+ styles on the wall in Randburg, from 15" old-school dishes to 22" SUV wheels. Every set is fitted and balanced in-house.', seen: true },
    { slug: 'h-r', name: 'H&R', type: 'suspension', country: 'Germany', story: 'Lowering springs, coilovers and hub-centric spacers. On our Google profile list of brands.', seen: true },
    { slug: 'kw', name: 'KW Suspension', type: 'suspension', country: 'Germany', story: 'Adjustable coilovers from street to track.', seen: true },
    { slug: 'jom', name: 'JOM', type: 'suspension', country: 'Germany', story: 'Affordable coilovers and lowering kits — fitted on Audi A3 builds at the shop.', seen: true },
    { slug: 'fk', name: 'FK', type: 'suspension', country: 'Germany', story: 'Coilovers and lowering springs for daily stance.', seen: true },
    { slug: 'racechip', name: 'RaceChip', type: 'tuning', country: 'Germany', story: 'Plug-in performance tuning modules.', seen: true },
    { slug: 'michelin', name: 'Michelin', type: 'tyre', country: 'France', story: 'Pilot Sport, Primacy and CrossClimate — benchmark performance and long life.' },
    { slug: 'pirelli', name: 'Pirelli', type: 'tyre', country: 'Italy', story: 'P Zero and Scorpion: OE on many performance cars.' },
    { slug: 'continental', name: 'Continental', type: 'tyre', country: 'Germany', story: 'SportContact and PremiumContact — strong wet braking.' },
    { slug: 'bridgestone', name: 'Bridgestone', type: 'tyre', country: 'Japan', story: 'Potenza and Turanza, including run-flat options.' },
    { slug: 'goodyear', name: 'Goodyear', type: 'tyre', country: 'USA', story: 'Eagle F1 and Wrangler ranges.' },
    { slug: 'dunlop', name: 'Dunlop', type: 'tyre', country: 'UK / Japan', story: 'Sport Maxx performance, Grandtrek SUV.' },
    { slug: 'hankook', name: 'Hankook', type: 'tyre', country: 'South Korea', story: 'Ventus performance tyres at sharp value.' },
    { slug: 'yokohama', name: 'Yokohama', type: 'tyre', country: 'Japan', story: 'Advan performance — a JDM favourite.' },
    { slug: 'bfgoodrich', name: 'BFGoodrich', type: 'tyre', country: 'USA', story: 'The KO2 all-terrain legend.' },
    { slug: 'toyo', name: 'Toyo', type: 'tyre', country: 'Japan', story: 'Proxes performance and Open Country off-road.' },
    { slug: 'falken', name: 'Falken', type: 'tyre', country: 'Japan', story: 'Azenis performance tyres.' },
    { slug: 'kumho', name: 'Kumho', type: 'tyre', country: 'South Korea', story: 'Ecsta sport tyres.' },
    { slug: 'general', name: 'General Tire', type: 'tyre', country: 'USA', story: 'Grabber all-terrain for bakkies and SUVs.' },
  ];

  /* ---------- Tyres (demo catalogue — available to order in listed size ranges) ---------- */
  // r = ratings out of 10 (demo): mileage, dry, wet, noise (quietness), comfort
  const tyres = [
    { id: 'michelin-ps4s', brand: 'Michelin', name: 'Pilot Sport 4S', type: 'performance', tier: 'premium', rims: [17, 23], widths: [205, 335], profiles: [25, 50], base: 3650, r: [8, 10, 9, 7, 7], rft: false, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'The benchmark ultra-high-performance tyre. Huge dry grip, confident in the wet and surprisingly long-lasting.' },
    { id: 'pirelli-pzero-pz4', brand: 'Pirelli', name: 'P Zero (PZ4)', type: 'performance', tier: 'premium', rims: [18, 22], widths: [225, 335], profiles: [25, 45], base: 3550, r: [7, 10, 8, 7, 7], rft: true, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'OE on many BMW M and Mercedes-AMG models. Sharp steering and run-flat options.' },
    { id: 'conti-sc7', brand: 'Continental', name: 'SportContact 7', type: 'performance', tier: 'premium', rims: [18, 23], widths: [225, 325], profiles: [25, 45], base: 3450, r: [8, 9, 10, 7, 7], rft: false, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'Class-leading wet braking with strong dry grip.' },
    { id: 'bridgestone-potenza-sport', brand: 'Bridgestone', name: 'Potenza Sport', type: 'performance', tier: 'performance', rims: [17, 22], widths: [205, 315], profiles: [25, 50], base: 3050, r: [7, 9, 9, 7, 7], rft: false, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'Precise handling and stable high-speed manners.' },
    { id: 'goodyear-f1-asym6', brand: 'Goodyear', name: 'Eagle F1 Asymmetric 6', type: 'performance', tier: 'performance', rims: [17, 22], widths: [205, 315], profiles: [25, 50], base: 2950, r: [8, 9, 9, 8, 8], rft: false, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'Grippy, quiet and efficient — a well-rounded performance tyre.' },
    { id: 'dunlop-rt2', brand: 'Dunlop', name: 'Sport Maxx RT2', type: 'performance', tier: 'performance', rims: [16, 21], widths: [195, 305], profiles: [30, 55], base: 2550, r: [7, 8, 8, 7, 7], rft: false, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'Sporty feel at a sensible price.' },
    { id: 'hankook-s1-evo3', brand: 'Hankook', name: 'Ventus S1 evo3', type: 'performance', tier: 'value', rims: [16, 22], widths: [195, 315], profiles: [25, 55], base: 2150, r: [7, 8, 8, 7, 7], rft: false, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'Big-brand performance for less.' },
    { id: 'yokohama-v107', brand: 'Yokohama', name: 'Advan Sport V107', type: 'performance', tier: 'performance', rims: [17, 22], widths: [205, 315], profiles: [25, 50], base: 2750, r: [7, 9, 8, 7, 7], rft: false, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'Japanese precision and strong grip.' },
    { id: 'falken-fk520', brand: 'Falken', name: 'Azenis FK520', type: 'performance', tier: 'value', rims: [17, 21], widths: [205, 305], profiles: [30, 50], base: 1950, r: [7, 8, 8, 7, 7], rft: false, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'Value-packed UHP tyre with good wet grip.' },
    { id: 'kumho-ps71', brand: 'Kumho', name: 'Ecsta PS71', type: 'performance', tier: 'value', rims: [16, 20], widths: [195, 295], profiles: [30, 55], base: 1750, r: [7, 7, 7, 7, 7], rft: false, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'Affordable sporty tyre for hot hatches and sedans.' },
    { id: 'michelin-cup2', brand: 'Michelin', name: 'Pilot Sport Cup 2', type: 'track', tier: 'premium', rims: [18, 21], widths: [225, 325], profiles: [25, 40], base: 5250, r: [5, 10, 6, 6, 5], rft: false, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'Road-legal track tyre for track days and serious performance cars.' },
    { id: 'michelin-primacy4p', brand: 'Michelin', name: 'Primacy 4+', type: 'touring', tier: 'premium', rims: [15, 20], widths: [185, 275], profiles: [40, 65], base: 2350, r: [10, 8, 9, 9, 9], rft: false, xl: false, warranty: 'Manufacturer warranty against defects', desc: 'Long-lasting, quiet and safe — the comfort pick.' },
    { id: 'conti-pc7', brand: 'Continental', name: 'PremiumContact 7', type: 'touring', tier: 'premium', rims: [16, 21], widths: [195, 285], profiles: [35, 60], base: 2450, r: [9, 8, 9, 9, 9], rft: false, xl: false, warranty: 'Manufacturer warranty against defects', desc: 'Balanced comfort tyre with great braking.' },
    { id: 'bridgestone-t6', brand: 'Bridgestone', name: 'Turanza 6', type: 'touring', tier: 'performance', rims: [15, 21], widths: [185, 285], profiles: [35, 65], base: 1950, r: [9, 7, 8, 9, 9], rft: true, xl: false, warranty: 'Manufacturer warranty against defects', desc: 'Quiet and comfortable, with run-flat options.' },
    { id: 'michelin-cc2', brand: 'Michelin', name: 'CrossClimate 2', type: 'all-season', tier: 'premium', rims: [15, 20], widths: [185, 275], profiles: [40, 65], base: 2450, r: [9, 7, 9, 8, 8], rft: false, xl: false, warranty: 'Manufacturer warranty against defects', desc: 'All-season grip from summer heat to winter rain.' },
    { id: 'michelin-ps4-suv', brand: 'Michelin', name: 'Pilot Sport 4 SUV', type: 'performance', tier: 'premium', rims: [18, 23], widths: [235, 325], profiles: [30, 55], base: 3950, r: [8, 9, 9, 8, 8], rft: false, xl: true, warranty: 'Manufacturer warranty against defects', desc: 'Sports-car grip for performance SUVs.' },
    { id: 'bfg-ko2', brand: 'BFGoodrich', name: 'All-Terrain T/A KO2', type: 'all-terrain', tier: 'premium', rims: [15, 20], widths: [215, 315], profiles: [55, 85], base: 3450, r: [9, 7, 7, 6, 7], rft: false, xl: false, lt: true, warranty: 'Manufacturer warranty against defects', desc: 'The all-terrain legend. Tough sidewalls for SA gravel and highways.' },
    { id: 'toyo-at3', brand: 'Toyo', name: 'Open Country A/T III', type: 'all-terrain', tier: 'performance', rims: [15, 22], widths: [215, 315], profiles: [45, 85], base: 2950, r: [9, 7, 8, 7, 7], rft: false, xl: false, lt: true, warranty: 'Manufacturer warranty against defects', desc: 'Quiet on-road manners with real off-road ability.' },
    { id: 'general-at3', brand: 'General Tire', name: 'Grabber AT3', type: 'all-terrain', tier: 'value', rims: [15, 22], widths: [215, 315], profiles: [45, 85], base: 2450, r: [8, 7, 7, 7, 7], rft: false, xl: false, lt: true, warranty: 'Manufacturer warranty against defects', desc: 'Proven all-terrain at a sharp price.' },
    { id: 'bfg-km3', brand: 'BFGoodrich', name: 'Mud-Terrain T/A KM3', type: 'mud-terrain', tier: 'premium', rims: [15, 20], widths: [235, 315], profiles: [60, 85], base: 3850, r: [7, 6, 6, 4, 5], rft: false, xl: false, lt: true, warranty: 'Manufacturer warranty against defects', desc: 'Serious mud and rock traction.' },
    { id: 'toyo-mt', brand: 'Toyo', name: 'Open Country M/T', type: 'mud-terrain', tier: 'performance', rims: [15, 22], widths: [235, 315], profiles: [55, 85], base: 3550, r: [7, 6, 6, 4, 5], rft: false, xl: false, lt: true, warranty: 'Manufacturer warranty against defects', desc: 'Aggressive mud-terrain with a tough build.' },
    { id: 'bridgestone-s001-rft', brand: 'Bridgestone', name: 'Potenza S001 RFT', type: 'run-flat', tier: 'performance', rims: [17, 20], widths: [205, 305], profiles: [30, 50], base: 3250, r: [7, 8, 8, 7, 6], rft: true, xl: false, warranty: 'Manufacturer warranty against defects', desc: 'Run-flat performance tyre — OE on many BMWs.' },
  ].map(t => ({ ...t, demo: true }));

  /* ---------- Services ---------- */
  const services = [
    { id: 'tyre-fitment', name: 'Tyre Fitment', icon: 'tyre', mins: 60, from: 0, fromLabel: 'Free with tyres', short: 'Fitting, balancing and new valves.', steps: ['Check sizes & load/speed ratings', 'Remove, fit and seat beads', 'Computer balance', 'Torque to spec'], demo: true },
    { id: 'wheel-fitment', name: 'Wheel Fitment', icon: 'wheel', mins: 90, from: 0, fromLabel: 'Free with wheel sets', short: 'Fit, balance, hub rings and torque check.', steps: ['Test-fit for clearance', 'Hub-centric rings & correct bolts', 'Balance & fit', 'Torque & re-check'], demo: true },
    { id: 'shocks', name: 'Shocks', icon: 'shock', mins: 180, from: 650, short: 'Shock absorber replacement, front and rear.', steps: ['Inspect mounts & bushes', 'Replace shocks', 'Check ride height', 'Road test'], demo: true },
    { id: 'suspension', name: 'Suspension', icon: 'spring', mins: 240, from: 1450, short: 'Lowering springs and coilover installs.', steps: ['Pick target height', 'Install springs/coilovers', 'Set height & preload', 'Road test & re-torque'], demo: true },
    { id: 'brakes', name: 'Brakes', icon: 'brake', mins: 120, from: 550, short: 'Pads, discs, calipers and big brake kits.', steps: ['Measure discs & pads', 'Replace parts', 'Bleed if required', 'Bed-in & road test'], demo: true },
    { id: 'spacers', name: 'Wheel Spacers', icon: 'spacer', mins: 45, from: 350, short: 'Hub-centric spacers and extended bolts.', steps: ['Measure required flush', 'Hub-centric spacer fit', 'Extended bolts', 'Torque check'], demo: true },
    { id: 'balancing', name: 'Balancing', icon: 'balance', mins: 40, from: 80, fromLabel: 'from R80 per wheel', short: 'Computerised wheel balancing.', steps: ['Clean rim', 'Spin balance', 'Fit weights', 'Re-check'], demo: true },
    { id: 'puncture', name: 'Puncture & Repairs', icon: 'puncture', mins: 30, from: 150, short: 'Puncture plugs and patches, valve swaps.', steps: ['Locate puncture', 'Assess repairability', 'Plug/patch', 'Pressure & balance'], demo: true },
    { id: 'service', name: 'Vehicle Service', icon: 'service', mins: 180, from: 1850, short: 'Services, diagnostics, repairs and maintenance.', steps: ['Diagnostics scan', 'Oil & filters', 'Inspection report', 'Reset service light'], demo: true },
    { id: 'custom', name: 'Custom Build Consultation', icon: 'build', mins: 60, from: 0, fromLabel: 'Free consult', short: 'Plan your wheels, stance and brakes with the team.', steps: ['Look & goals', 'Fitment measure', 'Options & quote', 'Book the build'], demo: true },
  ];

  /* ---------- Suspension / brakes / accessories (demo catalogue) ---------- */
  const suspension = [
    { id: 'hr-springs', brand: 'H&R', name: 'Sport Springs', kind: 'springs', drop: [30, 40], price: 4950, comfort: 7, adjust: 'Fixed drop', desc: 'Progressive-rate lowering springs. Lower, flatter and still comfortable.' },
    { id: 'fk-springs', brand: 'FK', name: 'Lowering Springs', kind: 'springs', drop: [30, 50], price: 2950, comfort: 6, adjust: 'Fixed drop', desc: 'Budget-friendly drop for daily stance.' },
    { id: 'jom-coilover', brand: 'JOM', name: 'Blueline Coilovers', kind: 'coilovers', drop: [30, 70], price: 8950, comfort: 6, adjust: 'Height adjustable', desc: 'Height-adjustable coilovers — fitted on Audi A3 builds at the shop.' },
    { id: 'fk-coilover', brand: 'FK', name: 'Highsport Coilovers', kind: 'coilovers', drop: [30, 75], price: 9950, comfort: 6, adjust: 'Height + damping', desc: 'Height and damping adjustable.' },
    { id: 'kw-v1', brand: 'KW Suspension', name: 'Variant 1', kind: 'coilovers', drop: [25, 55], price: 18950, comfort: 8, adjust: 'Height adjustable', desc: 'TÜV-approved inox coilovers with pre-set damping.' },
    { id: 'kw-v3', brand: 'KW Suspension', name: 'Variant 3', kind: 'coilovers', drop: [25, 55], price: 32950, comfort: 9, adjust: 'Height + bump + rebound', desc: 'Separate bump and rebound adjustment — street and track.' },
    { id: 'hr-shocks', brand: 'H&R', name: 'Performance Shocks', kind: 'shocks', drop: [0, 0], price: 5950, comfort: 8, adjust: 'Pair', desc: 'Matched shocks for lowered or stock cars.' },
  ].map(x => ({ ...x, demo: true }));

  const brakes = [
    { id: 'pads-perf', name: 'Performance Brake Pads', kind: 'pads', price: 1450, desc: 'Low-dust ceramic performance pads (per axle).' },
    { id: 'discs-slotted', name: 'Slotted & Drilled Discs', kind: 'discs', price: 3250, desc: 'Cross-drilled, slotted discs for cooler, stronger stops (pair).' },
    { id: 'bbk-4pot', name: '4-Pot Big Brake Kit', kind: 'kit', price: 18950, minWheel: 18, disc: 355, desc: '355 mm two-piece discs with 4-piston calipers. Needs 18" wheels minimum.' },
    { id: 'bbk-6pot', name: '6-Pot Big Brake Kit', kind: 'kit', price: 27950, minWheel: 19, disc: 380, desc: '380 mm floating discs with 6-piston calipers. Needs 19" wheels minimum.' },
    { id: 'caliper-paint', name: 'Caliper Painting', kind: 'paint', price: 2450, desc: 'High-temp caliper paint in Freakz Red or any colour (set of 4).' },
    { id: 'brake-fluid', name: 'Brake Fluid Flush', kind: 'service', price: 650, desc: 'DOT 4 high-temp fluid flush and bleed.' },
  ].map(x => ({ ...x, demo: true }));

  const accessories = [
    { id: 'spacer-hc-10', cat: 'spacers', brand: 'H&R', name: 'Hub-centric Spacers 10 mm', price: 1450, desc: 'Pair, hub-centric, with matching bolts.' },
    { id: 'spacer-hc-15', cat: 'spacers', brand: 'H&R', name: 'Hub-centric Spacers 15 mm', price: 1650, desc: 'Pair, bolt-on with extended bolts.' },
    { id: 'spacer-hc-20', cat: 'spacers', brand: 'H&R', name: 'Hub-centric Spacers 20 mm', price: 1850, desc: 'Pair, bolt-on, for flush fitment.' },
    { id: 'locknuts', cat: 'locking', brand: 'Wheel Freakz', name: 'Locking Wheel Nuts / Bolts', price: 650, desc: 'Set of 4 with coded key. Specify thread and seat.' },
    { id: 'bolts-ext', cat: 'bolts', brand: 'Wheel Freakz', name: 'Extended Wheel Bolts (set of 20)', price: 950, desc: 'For spacers. Correct thread and seat for your car.' },
    { id: 'hub-rings', cat: 'rings', brand: 'Wheel Freakz', name: 'Hub-centric Rings (set of 4)', price: 250, desc: 'Match aftermarket bores to your hub. Included free with wheel sets.' },
    { id: 'centre-caps', cat: 'caps', brand: 'Wheel Freakz', name: 'Centre Caps (set of 4)', price: 450, desc: 'Replacement and custom centre caps.' },
    { id: 'tpms', cat: 'tpms', brand: 'Wheel Freakz', name: 'TPMS Sensors (set of 4)', price: 3450, desc: 'Programmed to your car; transfer or new.' },
    { id: 'valves', cat: 'valves', brand: 'Wheel Freakz', name: 'Alloy Valve Stems (set of 4)', price: 280, desc: 'Coloured alloy valves — red, black or silver.' },
    { id: 'racechip', cat: 'tuning', brand: 'RaceChip', name: 'RaceChip GTS', price: 7950, desc: 'Plug-in tuning module with app control.' },
  ].map(x => ({ ...x, demo: true }));

  /* ---------- Real builds (photos from wheelfreakz.co.za gallery) ---------- */
  const IMG = 'assets/img/builds/';
  const builds = [
    { id: 'f80-blue', car: 'BMW F80 M3', make: 'BMW', img: 'f80-blue', wheel: 'Silver mesh, polished lip', size: '19"', look: 'Mesh', work: ['Wheel fitment', 'Lowered'] },
    { id: 'g20-lime', car: 'BMW G20 3 Series', make: 'BMW', img: 'g20-lime', wheel: 'Silver 6-spoke', look: '6-spoke', work: ['Wheel fitment'] },
    { id: 'a5-white', car: 'Audi A5 Sportback', make: 'Audi', img: 'a5-white', wheel: 'Gold mesh, polished lip', look: 'Mesh', work: ['Wheel fitment', 'Lowered'] },
    { id: 'supra-a90-red', car: 'Toyota GR Supra (A90)', make: 'Toyota', img: 'supra-a90-red', wheel: 'Gloss black split-spoke', look: '5-spoke', work: ['Wheel fitment'] },
    { id: 'm4-orange', car: 'BMW F82 M4', make: 'BMW', img: 'm4-orange', wheel: 'Gloss black concave', look: 'Concave', work: ['Wheel fitment'] },
    { id: 'gtr-front', car: 'Nissan GT-R (R35)', make: 'Nissan', img: 'gtr-front', wheel: 'Black multi-spoke, polished lip', look: 'Multi-spoke', work: ['Wheel fitment'] },
    { id: 'e30-red', car: 'BMW E30 3 Series', make: 'BMW', img: 'e30-red', wheel: 'Silver cross-spoke mesh', size: '15"', look: 'Mesh', work: ['Wheel fitment', 'Lowered'] },
    { id: 'tiguan-white', car: 'VW Tiguan', make: 'Volkswagen', img: 'tiguan-white', wheel: 'Silver mesh', look: 'Mesh', work: ['Wheel fitment', 'Lowered'] },
    { id: 'golf7-blue', car: 'VW Golf 7', make: 'Volkswagen', img: 'golf7-blue', wheel: 'Mesh multi-spoke', look: 'Mesh', work: ['Wheel fitment', 'Lowered'] },
    { id: 's3-yellow', car: 'Audi S3 (8Y)', make: 'Audi', img: 's3-yellow', wheel: 'White mesh', look: 'Mesh', work: ['Wheel fitment'] },
    { id: 'rs3-blue', car: 'Audi RS3 Sedan', make: 'Audi', img: 'rs3-blue', wheel: 'Gloss black multi-spoke', look: 'Multi-spoke', work: ['Wheel fitment', 'Lowered'] },
    { id: 'supra-a80-red', car: 'Toyota Supra (A80)', make: 'Toyota', img: 'supra-a80-red', wheel: 'Silver multi-spoke', look: 'Multi-spoke', work: ['Wheel fitment'] },
    { id: 'c63-white', car: 'Mercedes-AMG C 63 (W205)', make: 'Mercedes-Benz', img: 'c63-white', wheel: 'Silver mesh', look: 'Mesh', work: ['Wheel fitment'] },
    { id: 'm2-white', car: 'BMW M2', make: 'BMW', img: 'm2-white', wheel: 'Silver mesh, polished lip', look: 'Mesh', work: ['Wheel fitment', 'Service'] },
    { id: 'golf2-white-side', car: 'VW Golf 2', make: 'Volkswagen', img: 'golf2-white-side', wheel: 'Polished deep-dish', size: '15"', look: 'Deep dish', work: ['Wheel fitment', 'Lowered'] },
    { id: 'jetta3-white-side', car: 'VW Jetta 3', make: 'Volkswagen', img: 'jetta3-white-side', wheel: 'Silver multi-spoke', look: 'Multi-spoke', work: ['Wheel fitment', 'Lowered'] },
    { id: 'panamera-silver', car: 'Porsche Panamera', make: 'Porsche', img: 'panamera-silver', wheel: 'Gloss black multi-spoke', look: 'Multi-spoke', work: ['Wheel fitment'] },
    { id: 'm135i-blue', car: 'BMW M135i (F20)', make: 'BMW', img: 'm135i-blue', wheel: 'Silver split-spoke', look: '5-spoke', work: ['Wheel fitment'] },
    { id: 'golf7r-grey', car: 'VW Golf 7 R', make: 'Volkswagen', img: 'golf7r-grey', wheel: 'Silver multi-spoke', look: 'Multi-spoke', work: ['Wheel fitment'] },
    { id: 'e-coupe-white', car: 'Mercedes-Benz E-Class Coupé', make: 'Mercedes-Benz', img: 'e-coupe-white', wheel: 'Silver multi-spoke', look: 'Multi-spoke', work: ['Wheel fitment'] },
    { id: 'g20-white-mesh', car: 'BMW G20 3 Series', make: 'BMW', img: 'g20-white-mesh', wheel: 'Silver mesh', look: 'Mesh', work: ['Wheel fitment', 'Lowered'] },
    { id: 'gtr-side', car: 'Nissan GT-R (R35)', make: 'Nissan', img: 'gtr-side', wheel: 'Black multi-spoke', look: 'Multi-spoke', work: ['Wheel fitment'] },
    { id: 'w202-red', car: 'Mercedes-Benz C-Class (W202)', make: 'Mercedes-Benz', img: 'w202-red', wheel: 'Silver mesh', look: 'Mesh', work: ['Wheel fitment', 'Lowered'] },
    { id: 'tt-white', car: 'Audi TT', make: 'Audi', img: 'tt-white', wheel: 'Black machined multi-spoke', look: 'Multi-spoke', work: ['Wheel fitment'] },
    { id: 'f30-white', car: 'BMW F30 3 Series', make: 'BMW', img: 'f30-white', wheel: 'Silver mesh', look: 'Mesh', work: ['Wheel fitment'] },
    { id: 'golf7gti-white', car: 'VW Golf 7 GTI', make: 'Volkswagen', img: 'golf7gti-white', wheel: 'Silver split-spoke', look: '5-spoke', work: ['Wheel fitment'] },
    { id: 'a3-silver', car: 'Audi A3 Sedan', make: 'Audi', img: 'a3-silver', wheel: 'Silver concave 5-spoke', look: '5-spoke', work: ['Wheel fitment', 'Lowered'] },
    { id: 'm140i-grey', car: 'BMW M140i', make: 'BMW', img: 'm140i-grey', wheel: 'Black split-spoke', look: '5-spoke', work: ['Wheel fitment', 'Lowered'] },
    { id: 'f80-grey', car: 'BMW F80 M3', make: 'BMW', img: 'f80-grey', wheel: 'Gunmetal mesh', look: 'Mesh', work: ['Wheel fitment'] },
    { id: 'e82-white', car: 'BMW 1 Series Coupé (E82)', make: 'BMW', img: 'e82-white', wheel: 'Silver multi-spoke', look: 'Multi-spoke', work: ['Wheel fitment'] },
    { id: 'polo-grey', car: 'VW Polo', make: 'Volkswagen', img: 'polo-grey', wheel: 'Gloss black', look: 'Multi-spoke', work: ['Wheel fitment', 'Lowered'] },
    { id: 'golf5-black', car: 'VW Golf 5 GTI', make: 'Volkswagen', img: 'golf5-black', wheel: 'White mesh', look: 'Mesh', work: ['Wheel fitment'] },
    { id: 'jetta3-teal', car: 'VW Jetta 3', make: 'Volkswagen', img: 'jetta3-teal', wheel: 'Polished directional', look: 'Turbine', work: ['Wheel fitment', 'Lowered'] },
    { id: 'ute-silver', car: 'Chevrolet Utility', make: 'Chevrolet', img: 'ute-silver', wheel: 'Polished 3-spoke dish', look: 'Deep dish', work: ['Wheel fitment', 'Lowered'] },
    { id: 'supra-a80-studio', car: 'Toyota Supra (A80)', make: 'Toyota', img: 'supra-a80-studio', wheel: 'Silver multi-spoke', look: 'Multi-spoke', work: ['Wheel fitment'] },
    { id: 'm2-road', car: 'BMW M2', make: 'BMW', img: 'm2-road', wheel: 'Silver split-spoke', look: '5-spoke', work: ['Wheel fitment'] },
  ].map(b => ({ ...b, src: IMG + b.img + '.jpg', sm: IMG + b.img + '-sm.jpg' }));

  // Builds from the brief / Instagram captions (no photo on file)
  const igBuilds = [
    { car: 'VW stance build', detail: '20" Rotiform GRZ with Cobra springs' },
    { car: 'Audi RS', detail: "19\" Forged SA Edition '26" },
    { car: 'VW Tiguan R', detail: 'On silver wheels' },
    { car: 'Land Rover Defender', detail: '23" forged monoblocks' },
    { car: 'Nissan S15 Silvia', detail: 'JDM fitment' },
    { car: 'BMW G8X M3 / M4', detail: '69 Wheels FF3 — maximum concavity' },
    { car: 'VW Polo AW', detail: 'On Rotiform' },
    { car: 'Audi A3', detail: 'JOM coilovers, fitted with 18s' },
    { car: 'VW Golf Mk1', detail: '15" 7K Twist wheels' },
    { car: 'BMW E34', detail: 'On 18s, lowered just right' },
    { car: 'VW Polo 6R', detail: 'Porsche-style mesh wheels, lowered' },
    { car: 'VW Golf 7 R', detail: '“7R FREAK’D”' },
  ];

  /* ---------- Real Google reviews (Wheel Freakz Google Business profile) ---------- */
  const reviews = [
    { name: 'Imraan K.', meta: 'Local Guide', when: '2 weeks ago', stars: 5, text: 'Shaheed and his team at Wheel Freakz are easily the best in the business. The customer service is super friendly, and their expertise gives you total confidence in their work. They installed a set of coilovers on my car and nailed…' },
    { name: 'Daneev S.', meta: 'Local Guide', when: '2 years ago', stars: 5, text: 'What an amazing business to deal with. All staff including the owner gets to work on the vehicles. The quality of workmanship is excellent and service is fantastic. Will definitely visit Shaheed and team again to work on my cars.' },
    { name: 'Ultra Racing SA', meta: 'Google review', when: 'a year ago', stars: 5, text: 'Thank you for always providing superb service and workmanship. Would highly recommend Shaheed and the team at Wheel Freakz for all your Suspension and Wheels. Friendly personalised service with outstanding attention to the finer details.' },
    { name: 'Zaahid V.', meta: 'Local Guide', when: '2 years ago', stars: 5, text: 'The service and quality is unmatched. For a small store, they go the extra mile to help clients, I drive all the way from Pta because I never have any issues, and work is done 100%…' },
    { name: 'Reabetswe R.', meta: 'Local Guide', when: '2 years ago', stars: 5, text: 'Great service, awesome and friendly staff… Can’t put a foot wrong with the gents and ladies at Wheel Freakz.' },
    { name: 'Yousuf K.', meta: 'Local Guide', when: '6 months ago', stars: 5, text: 'Thank you for the good service and assistance with resolving my difficult situation.' },
    { name: 'Tariq M.', meta: 'Local Guide', when: '2 years ago', stars: 5, text: 'Amazing service, fantastic prices.' },
  ];

  /* ---------- Packages (demo) ---------- */
  const packages = [
    { id: 'pkg-golf7r', title: 'Golf 7 / 8 R Street', car: 'VW Golf 7 R', make: 'Volkswagen', wheel: 'rally-mesh', size: 19, tyre: 'michelin-ps4s', tyreSize: '235/35 R19', price: 31950, was: 35400 },
    { id: 'pkg-m3-f80', title: 'F80 M3 Staggered', car: 'BMW F80 M3', make: 'BMW', wheel: 'arrow-ff', size: 19, tyre: 'pirelli-pzero-pz4', tyreSize: '255/35 R19 · 275/35 R19', price: 46950, was: 51200 },
    { id: 'pkg-g20', title: 'G20 3 Series Mesh', car: 'BMW G20 3 Series', make: 'BMW', wheel: 'lm-mesh', size: 19, tyre: 'conti-sc7', tyreSize: '225/40 R19 · 255/35 R19', price: 39950, was: 43800 },
    { id: 'pkg-polo', title: 'Polo GTI Daily', car: 'VW Polo GTI', make: 'Volkswagen', wheel: 'apex-10', size: 18, tyre: 'hankook-s1-evo3', tyreSize: '215/40 R18', price: 17950, was: 19800 },
    { id: 'pkg-citi', title: 'Citi / Mk1 Old School', car: 'VW Citi Golf', make: 'Volkswagen', wheel: 'honeycomb-classic', size: 15, tyre: 'falken-fk520', tyreSize: '195/50 R15', price: 10950, was: 12400 },
    { id: 'pkg-hilux', title: 'Hilux All-Terrain', car: 'Toyota Hilux', make: 'Toyota', wheel: null, wheelNote: 'Your OEM wheels', size: 17, tyre: 'bfg-ko2', tyreSize: '265/65 R17', price: 15950, was: 17600 },
    { id: 'pkg-supra', title: 'GR Supra Performance', car: 'Toyota GR Supra', make: 'Toyota', wheel: 'split-y', size: 19, tyre: 'michelin-ps4s', tyreSize: '255/35 R19 · 275/35 R19', price: 45950, was: 49900 },
    { id: 'pkg-defender', title: 'Defender 22" Road', car: 'Land Rover Defender', make: 'Land Rover', wheel: 'bruiser-twin-5', size: 22, tyre: 'michelin-ps4-suv', tyreSize: '275/45 R22', price: 49950, was: 54800 },
  ].map(x => ({ ...x, demo: true }));

  /* ---------- Deals (demo offers, countdown targets relative to now) ---------- */
  const now = Date.now(), H = 3600e3;
  const deals = [
    { id: 'deal-ps4s', title: 'Buy 3 Michelin Pilot Sport 4S, get the 4th at half price', kind: 'tyre', ref: 'michelin-ps4s', ends: now + 52 * H, badge: 'Tyre deal' },
    { id: 'deal-rally', title: 'Rally Mesh 19" set + free fitment & alignment check', kind: 'wheel', ref: 'rally-mesh', ends: now + 5 * 24 * H, badge: 'Wheel set' },
    { id: 'deal-coilovers', title: 'JOM coilovers — fitted, set up and road tested', kind: 'suspension', ref: 'jom-coilover', ends: now + 9 * 24 * H, badge: 'Suspension' },
    { id: 'deal-calipers', title: 'Caliper painting in Freakz Red with any brake job', kind: 'brakes', ref: 'caliper-paint', ends: now + 3 * 24 * H, badge: 'Brakes' },
    { id: 'deal-spacers', title: 'Free hub-centric rings & locking nuts with every wheel set', kind: 'accessory', ref: 'locknuts', ends: now + 14 * 24 * H, badge: 'Accessories' },
  ].map(x => ({ ...x, demo: true }));

  /* ---------- FAQ ---------- */
  const faqs = [
    { c: 'Fitment', q: 'How do I know a wheel will fit my car?', a: 'Every wheel must match your car’s PCD (bolt pattern) exactly, have a centre bore equal to or bigger than your hub (we fit hub-centric rings to close any gap), sit inside your safe offset range and clear your brakes. Pick your car in the Garage chip and every product shows a clear “Fits” or “Doesn’t fit” badge.' },
    { c: 'Fitment', q: 'What do the numbers on my tyre mean?', a: 'Take 255/35 R19 96Y: 255 is the width in mm, 35 is the sidewall height as a % of the width, R means radial, 19 is the rim diameter in inches, 96 is the load index (710 kg per tyre) and Y is the speed rating (300 km/h). Use the Fitment Guide decoder for any size.' },
    { c: 'Fitment', q: 'What is offset (ET)?', a: 'Offset is the distance in millimetres from the wheel’s centreline to its mounting face. Lower offset pushes the wheel out towards the arch; higher offset pulls it in. Too low rubs the fender, too high can hit the suspension or brakes.' },
    { c: 'Fitment', q: 'Can I go bigger than my factory wheels?', a: 'Yes — plus-sizing (+1, +2) keeps the overall diameter the same by using a lower-profile tyre, so your speedo stays accurate. Ride gets firmer and you need to check brake and arch clearance. Freakz AI and the Fitment Guide show the sizes that work.' },
    { c: 'Fitment', q: 'Do you fit staggered setups?', a: 'Yes. Staggered means wider wheels and tyres at the rear. Many BMW M and Mercedes-AMG models come staggered from the factory. Remember you can’t rotate tyres front-to-rear on a staggered car.' },
    { c: 'Booking', q: 'Do I need to book?', a: 'Booking guarantees a bay and time. Walk-ins are welcome when a bay is free. Book online in under two minutes, or WhatsApp us on 082 349 9874.' },
    { c: 'Booking', q: 'How long does a wheel fitment take?', a: 'A straight swap with balancing takes about 60–90 minutes. Suspension jobs take 3–4 hours. You’ll see an estimated job time when you book.' },
    { c: 'Booking', q: 'Can I bring my own wheels or tyres?', a: 'Yes — choose “I’m bringing my own” when you book. We’ll check them for damage and fitment before we fit.' },
    { c: 'Store', q: 'Where are you?', a: 'Our new store is at 65 Beyers Naudé Drive, Franklin Roosevelt Park, Randburg, 2195. Open Monday–Friday 09:00–17:00 and Saturday 09:00–15:00. Closed Sundays.' },
    { c: 'Store', q: 'Have you moved from Fordsburg?', a: 'Our Google listing shows the new Randburg store at 65 Beyers Naudé Drive. If you’re unsure, call 011 838 7852 or WhatsApp 082 349 9874 before you visit.' },
    { c: 'Products', q: 'Are the prices on the site final?', a: 'Prices on this demo site are demo pricing. Final pricing depends on size, stock and current specials — request a quote and we’ll confirm.' },
    { c: 'Products', q: 'Do you sell suspension and brakes too?', a: 'Yes: lowering springs, coilovers (H&R, KW, JOM, FK), shocks, big brake kits, pads, discs and caliper painting. We’re a one-stop shop.' },
    { c: 'Products', q: 'What are hub-centric spacers?', a: 'Spacers that centre on your hub (not just the bolts) to push the wheel out for a flush fitment. They’re safer and smoother than lug-centric spacers. We supply the correct extended bolts.' },
    { c: 'Payment', q: 'Can I buy online?', a: 'No — the website works on quotes. Add wheels, tyres or parts to “My quote”, send the request, and the team confirms stock, fitment and the final price on WhatsApp, a call or email. Payment is arranged with the team once you accept the quote; nothing is charged on the website.' },
    { c: 'Payment', q: 'Do I need to pay a deposit?', a: 'Standard fitments don’t need a deposit. Special-order wheels and big jobs may need a deposit — your written quote shows if one applies.' },
  ];

  /* New in store — real stock photos from the Wheel Freakz gallery (sizes/PCD/price confirmed on request) */
  const NA = d => 'Just landed in store. ' + d + ' Ask for available sizes, PCD and a quote.';
  const newArrivals = [
    { id: 's01', img: 'assets/img/wheels/new/s01.webp', title: 'Work Emotion · polished lip', desc: NA('Work Emotion two-piece in a polished finish with a deep stepped lip.') },
    { id: 's02', img: 'assets/img/wheels/new/s02.webp', title: 'Lenso Conquista · flow-formed', desc: NA('Lenso Conquista flow-formed five-spoke in silver with a machined face.') },
    { id: 's03', img: 'assets/img/wheels/new/s03.webp', title: 'SEVENK Super Fin · gold rivets', desc: NA('SEVENK Super Fin turbofan face, polished lip and gold rivets.') },
    { id: 's04', img: 'assets/img/wheels/new/s04.webp', title: 'Work VS · mesh, step lip', desc: NA('Work VS mesh centre in hyper silver with a polished step lip.') },
    { id: 's05', img: 'assets/img/wheels/new/s05.webp', title: 'Rotiform · multi-spoke gunmetal', desc: NA('Rotiform multi-spoke mesh in satin gunmetal.') },
    { id: 's06', img: 'assets/img/wheels/new/s06.webp', title: 'Work · star, black machined', desc: NA('Work two-piece star design, black with machined spokes and a polished lip.') },
    { id: 's07', img: 'assets/img/wheels/new/s07.webp', title: 'Silver split-spoke', desc: NA('Clean split-spoke design in bright silver.') },
    { id: 's08', img: 'assets/img/wheels/new/s08.webp', title: 'Silver Y-spoke · 8.5J×19', desc: NA('Classic Y-spoke in silver, 8.5J × 19 as stamped on the wheel.') },
    { id: 's09', img: 'assets/img/wheels/new/s09.webp', title: 'Silver mesh-spoke · machined', desc: NA('Organic mesh-spoke design with a machined silver face.') },
    { id: 's10', img: 'assets/img/wheels/new/s10.webp', title: 'Gold multi-spoke · polished lip', desc: NA('Gold 16-spoke two-piece look with a polished outer lip.') },
    { id: 'n01', img: 'assets/img/wheels/new/n01.webp', title: 'White mesh · polished lip', desc: NA('Classic cross-spoke mesh in gloss white with a deep polished lip.') },
    { id: 'n02', img: 'assets/img/wheels/new/n02.webp', title: 'Gold multi-spoke · polished lip', desc: NA('Retro multi-spoke face in gold with a polished step lip.') },
    { id: 'n03', img: 'assets/img/wheels/new/n03.webp', title: 'Silver split 5-spoke', desc: NA('Sharp split five-spoke in hyper silver.') },
    { id: 'n06', img: 'assets/img/wheels/new/n06.webp', title: 'Turbofan · machined black', desc: NA('Turbofan-style blades, machined face over black.') },
    { id: 'n08', img: 'assets/img/wheels/new/n08.webp', title: 'Polished 3-blade dish', desc: NA('Smooth three-blade dish with a fully polished face.') },
    { id: 'n10', img: 'assets/img/wheels/new/n10.webp', title: 'Gold 5-spoke · riveted lip', desc: NA('Curved gold five-spoke with a riveted polished lip.') },
    { id: 'n12', img: 'assets/img/wheels/new/n12.webp', title: 'Silver dish · riveted lip', desc: NA('Ten-spoke dish face with a riveted polished outer lip.') },
    { id: 'n13', img: 'assets/img/wheels/new/n13.webp', title: 'Machined fan-blade', desc: NA('Fan-blade face with a bright machined finish.') },
    { id: 'n14', img: 'assets/img/wheels/new/n14.webp', title: 'Black mesh · riveted lip', desc: NA('Gloss black mesh centre, riveted polished lip.') },
  ];

  window.WF_DATA = { newArrivals, business: B, wheels, brandWheels, allWheels: wheels.concat(brandWheels), brands, tyres, services, suspension, brakes, accessories, builds, igBuilds, reviews, packages, deals, faqs };
})();
