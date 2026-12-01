/* =========================================================
   WHEEL FREAKZ — Shop by vehicle type
   One source of truth for the home selector, wheels.html?vt= and tyres.html?vt=.
   Every type is an honest filter over the real catalogue in data.js:
   - wheels: a wheel matches when at least one of its sizes sits in the diameter range AND is drilled
     for one of the PCDs (brand-catalogue wheels are drilled to order: `custom` matches 4/5-stud PCDs only),
     plus an optional style test for performance / classic builds.
   - tyres: the tyre types we recommend, checked against a typical factory size for that kind of car
     (the size is pre-filled on tyres.html and can be changed there).
   ========================================================= */
(function () {
  // brand-catalogue wheels are drilled to order for 4- and 5-stud hubs only (same rule as WFFit.wheelSizeFit),
  // so they never count as a 6-stud bakkie wheel
  const has = (arr, list) => arr.some(p => list.includes(p)) || (arr.includes('custom') && list.some(p => parseInt(p, 10) < 6));
  const T = [
    {
      id: 'passenger', label: 'Passenger car', short: 'Car', examples: 'Polo · Golf · Corolla · Swift · 3 Series · C-Class',
      img: 'assets/img/builds/g20-white.jpg', pos: '55% 60%', alt: 'White BMW 3 Series sedan on aftermarket wheels in the Wheel Freakz bay',
      d: [14, 20], pcd: ['4x100', '4x108', '5x100', '5x108', '5x112', '5x114.3', '5x120'],
      tyreTypes: ['touring', 'all-season', 'performance', 'run-flat'], size: '205/55 R16',
      line: 'Hatchbacks, sedans and coupés: from comfortable 15" sets to staggered 20" performance fitments.',
      tyreText: 'Comfort · All-season · Sport · Run-flat',
    },
    {
      id: 'suv', label: 'SUV & crossover', short: 'SUV', examples: 'Tiguan · X3 · GLC · Q5 · RAV4 · Haval H6',
      img: 'assets/img/builds/tiguan-white.jpg', pos: '50% 62%', alt: 'White VW Tiguan SUV on silver mesh wheels with a roof box',
      d: [17, 22], pcd: ['5x108', '5x112', '5x114.3', '5x120', '5x130'],
      tyreTypes: ['touring', 'all-season', 'performance'], size: '235/55 R19',
      line: 'Big-diameter wheels rated for the weight, with quiet road tyres.',
      tyreText: 'Comfort · All-season · SUV sport',
    },
    {
      id: 'bakkie', label: 'Bakkie & 4x4', short: 'Bakkie', examples: 'Hilux · Ranger · Fortuner · Navara · D-Max',
      img: 'assets/img/builds/ute-silver.jpg', pos: '62% 60%', alt: 'Lowered silver Chevrolet Utility bakkie on polished deep-dish wheels',
      d: [16, 22], pcd: ['6x139.7', '6x114.3'],
      tyreTypes: ['all-terrain', 'mud-terrain'], size: '265/65 R17',
      line: 'From lowered half-tons like this Utility to six-stud double-cabs: load-rated wheels and A/T or M/T rubber.',
      emptyText: 'Six-stud bakkie wheels (6x139.7 / 6x114.3) aren’t in the online catalogue — we source them to your bakkie’s exact PCD, offset and load rating. Request a quote, or add your bakkie in the finder to check fitment.',
      tyreText: 'All-terrain · Mud-terrain',
      note: 'Half-ton bakkies (Utility, NP200, Bantam) are 4-stud, and the 2010–2022 Amarok is 5x120: use the finder for those.',
    },
    {
      id: 'commercial', label: 'Light commercial', short: 'Van', examples: 'Quantum · H-1 / Staria · Transporter · Vito · Sprinter',
      img: '', d: [15, 18], pcd: ['5x112', '5x120', '5x130', '5x160', '6x130', '6x139.7'], quoteOnly: true,
      tyreTypes: ['commercial'], size: '215/65 R16',
      line: 'Vans, taxis and panel vans need load-rated wheels and C-rated tyres, sourced to your van’s exact PCD, offset and load rating.',
      emptyText: 'Load-rated van wheels aren’t in the online catalogue: we source them to your van’s exact PCD, offset and load rating. Request a quote, or add your van in the finder to check fitment.',
      tyreText: 'C-rated commercial',
      note: 'Bakkies are under Bakkie & 4x4.',
    },
  ];
  // no longer shown as groups; kept so older ?vt=performance / ?vt=classic links still filter
  const EXTRA = [
    {
      id: 'performance', label: 'Performance', short: 'Sport', examples: 'M3 / M4 · AMG · RS · GTI / R · Type R',
      img: 'assets/img/builds/m4-orange.jpg', pos: '42% 55%', alt: 'Orange BMW M4 on black wheels outside the shop',
      d: [18, 20], pcd: ['5x112', '5x120', '5x114.3'],
      style: w => !(w.tags || []).includes('SUV') && ['Flow-formed', 'Forged', 'Multi-piece'].includes(w.build) || (w.tags || []).some(t => /performance|staggered|track/i.test(t)),
      tyreTypes: ['performance', 'track'], size: '255/35 R19',
      line: 'Flow-formed and forged sets, staggered fitments, ultra-high-performance tyres.',
      tyreText: 'Performance · Track',
    },
    {
      id: 'classic', label: 'Classic & retro', short: 'Retro', examples: 'Golf 1 & 2 · Jetta · E30 · Citi Golf · 2002',
      img: 'assets/img/builds/e30-red.jpg', pos: '48% 58%', alt: 'Red BMW E30 on silver mesh wheels on the ramp',
      d: [15, 17], pcd: ['4x100', '4x108', '5x100', '5x112'],
      style: w => ['Deep dish', 'Mesh', 'Turbine'].includes(w.look) || (w.tags || []).includes('Old school'),
      tyreTypes: ['touring', 'all-season', 'performance'], size: '195/50 R15',
      line: 'Deep dish, mesh and turbine fans in 15–17", the old-school way.',
      tyreText: 'Comfort · All-season',
    },
  ];
  const byId = id => T.concat(EXTRA).find(t => t.id === id) || null;
  const sizeOK = (vt, s) => s.d >= vt.d[0] && s.d <= vt.d[1] && (!vt.wMax || s.w <= vt.wMax) && has(s.pcd, vt.pcd);
  const wheelOK = (vt, w) => !!vt && !vt.quoteOnly && (!vt.style || vt.style(w)) && w.sizes.some(s => sizeOK(vt, s));
  const tyreOK = (vt, t) => {
    const F = window.WFFit; if (!vt || !vt.tyreTypes.includes(t.type)) return false;
    return F ? F.tyreAvail(t, vt.size) : true;
  };
  const counts = vt => {
    const D = window.WF_DATA || {};
    return { wheels: (D.allWheels || []).filter(w => wheelOK(vt, w)).length, tyres: (D.tyres || []).filter(t => tyreOK(vt, t)).length };
  };
  const pcdText = vt => vt.pcd.join(' · ');
  const diaText = vt => `${vt.d[0]}–${vt.d[1]}"`;
  window.WF_VT = { list: T, byId, wheelOK, tyreOK, sizeOK, counts, pcdText, diaText };
})();
