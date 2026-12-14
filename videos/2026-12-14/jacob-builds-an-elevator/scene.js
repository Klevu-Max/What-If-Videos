/* Jacob builds an elevator (build format). A backyard lookout tower with an outdoor lift beside it.
   Real reference (traction lift / outdoor residential lift): a car on a "car sling" (two side stiles + crosshead + plank) with
   guide shoes running on two vertical T-section steel guide rails, hung from steel cables that run over a grooved traction
   sheave driven by a geared electric motor at the top, the other cable end carrying a counterweight (a frame of stacked steel
   plates, roughly the car plus about half its load) on its own small rails; safety gear on the car stiles: wedge jaws that grab
   the guide rails when the car overspeeds. Car ~1.1 x 1.1 m floor, ~2.3 m to the crosshead; sheave ~0.95 m across.
   Lookout tower: 3 x 3 m, four 0.15 m timber posts, X bracing, deck at 7.0 m with joists, railings and a gable roof, ladder.
   Layout: tower centre (8, -1); hoistway in front of it at x = 8, z = 1.75; head frame columns at x = 8 +- 0.95, top beam at 10.6 m,
   sheave centre at (8, 10.2, 1.275), counterweight at z = 0.8; diving board off the deck toward the neighbor's pool (+x).
   Stages: 0 basket + rope over the railing, 1 head frame + sheave + motor + cable + car, 2 + counterweight, 3 + guide rails + shoes,
   4 + safety gear jaws, 5 + diving board. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const TX = 8, TZ = -1, DECK = 7.0, HX = 8, HZ = 1.75, SY = 10.2, SZ = 1.275, SR = .475, CWZ = .8, TOPY = 10.6;

  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 12), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const beam = (g, a, b, w, d, mat) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(); const m = E.mesh(K.bevelBox(w, L, d, .01), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  // steel H-column along y (two flanges + web)
  const hcol = (g, x, z, y0, y1, w, mat, rotY) => { const c = new T.Group(); c.position.set(x, (y0 + y1) / 2, z); c.rotation.y = rotY || 0; g.add(c); const L = y1 - y0;
    [-1, 1].forEach(s => box(c, w, L, .012, .003, mat, 0, 0, s * w / 2)); box(c, .012, L, w, .003, mat, 0, 0, 0); return c; };

  let M;
  function mats() {
    M = {
      post: K.real('wood', 0x8d6a45, { repeat: [1, 4], dirt: .35 }), plank: K.real('wood', 0xa98157, { repeat: [3, 1], dirt: .3 }), roof: K.real('wood', 0x6f4b2e, { repeat: [4, 2] }),
      steel: K.real('paint', 0x3c4a57, { dirt: .3 }), yellow: K.real('paint', 0xe0a923, { dirt: .3 }), rail: K.real('metal', 0xa9b0b7, { dirt: .25 }), dark: K.real('metal', 0x2d3035, { dirt: .3 }),
      cable: K.real('metal', 0x9aa0a6, { repeat: [1, 30] }), rope: K.real('fabric', 0xd8c79e, { repeat: [1, 30] }), conc: K.real('concrete', 0xb5b0a6, { dirt: .3 }),
      carP: K.real('paint', 0xd9d4c8, { dirt: .2 }), mesh: null, chrome: K.real('chrome', 0xe9edf1), rub: K.real('rubber', 0x1c1d20), motor: K.real('paint', 0x2f6a8a, { dirt: .25 }),
      basket: K.real('plastic', 0x3f8fd0, { dirt: .1 }), board: K.real('paint', 0xf1efe8, { dirt: .15 }), grip: K.real('rubber', 0x2c8fb8, { repeat: [6, 1] }), red: K.real('paint', 0xb0302a, { dirt: .2 }),
      plate: K.real('rust', 0x5d5a57, { repeat: [1, .3] }), lamp: E.std(0xfff6dc, { emissive: 0xffe6a0, emissiveIntensity: .8 }),
    };
    M.mesh = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .6, metalness: .3, transparent: true, side: T.DoubleSide, alphaTest: .4,
      map: E.canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#c9ccd0'; for (let i = 0; i < w; i += 16) { c.fillRect(i, 0, 3, h); c.fillRect(0, i, w, 3); } c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); c.fillRect(0, 0, 8, h); c.fillRect(w - 8, 0, 8, h); }) });
  }

  /* ---------- lookout tower ---------- */
  function tower() {
    const g = S.tower = new T.Group(); g.position.set(TX, 0, TZ); K.yardGroup.add(g);
    const P = [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]];
    P.forEach(p => { box(g, .15, DECK + 2.3, .15, .01, M.post, p[0], (DECK + 2.3) / 2, p[1]); box(g, .4, .2, .4, .02, M.conc, p[0], .08, p[1]); });
    // X bracing on each side, two storeys
    [[-1.5, -1.5, 1.5, -1.5], [-1.5, 1.5, 1.5, 1.5], [-1.5, -1.5, -1.5, 1.5], [1.5, -1.5, 1.5, 1.5]].forEach(q => {
      [[.4, 3.6], [3.6, 6.8]].forEach(h => { const off = .09 * (q[0] === q[2] ? Math.sign(q[0]) : 0), offz = .09 * (q[1] === q[3] ? Math.sign(q[1]) : 0);
        beam(g, [q[0] + off, h[0], q[1] + offz], [q[2] + off, h[1], q[3] + offz], .12, .04, M.plank); beam(g, [q[2] + off, h[0], q[3] + offz], [q[0] + off, h[1], q[1] + offz], .12, .04, M.plank); });
      beam(g, [q[0], 3.6, q[1]], [q[2], 3.6, q[3]], .14, .06, M.plank); });
    // deck: joists, boards, fascia
    for (let i = 0; i < 7; i++) box(g, 3.3, .18, .05, .005, M.plank, 0, DECK - .12, -1.5 + i * .5);
    for (let i = 0; i < 22; i++) box(g, .13, .03, 3.3, .004, M.plank, -1.62 + i * .155, DECK + .015, 0);
    // railings with balusters (an opening on the front for the lift and on +x for the board)
    const rail = (a, b, gap) => { beam(g, [a[0], DECK + 1.0, a[1]], [b[0], DECK + 1.0, b[1]], .1, .05, M.plank); beam(g, [a[0], DECK + .45, a[1]], [b[0], DECK + .45, b[1]], .07, .04, M.plank);
      const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .14); for (let i = 1; i < n; i++) { const k = i / n, x = E.lp(a[0], b[0], k), z = E.lp(a[1], b[1], k); if (gap && gap(x, z)) continue; box(g, .04, .95, .04, .005, M.plank, x, DECK + .5, z); } };
    rail([-1.5, -1.5], [1.5, -1.5]); rail([-1.5, -1.5], [-1.5, 1.5]); rail([1.5, -1.5], [1.5, 1.5], (x, z) => Math.abs(z) < .4);
    S.frontRail = new T.Group(); g.add(S.frontRail); { const gg = g; const fr = S.frontRail; beam(fr, [-1.5, DECK + 1.0, 1.5], [1.5, DECK + 1.0, 1.5], .1, .05, M.plank); }
    for (let i = 1; i < 21; i++) { const x = -1.5 + i * .143; if (Math.abs(x) < .6) continue; box(g, .04, .95, .04, .005, M.plank, x, DECK + .5, 1.5); }
    // gable roof on the posts
    const rg = new T.CylinderGeometry(2.1, 2.1, 3.7, 3, 1); rg.rotateZ(Math.PI / 2); rg.scale(1, .5, 1); E.mesh(rg, M.roof, g, 0, DECK + 2.3 + .52, 0).rotation.x = Math.PI;
    box(g, 3.4, .12, 3.4, .01, M.plank, 0, DECK + 2.32, 0);
    // ladder on the -x side
    [-.25, .25].forEach(z => box(g, .06, DECK + 1.0, .09, .01, M.plank, -1.7, (DECK + 1.0) / 2, z)); for (let i = 0; i < 26; i++) tube(g, [-1.7, .3 + i * .3, -.25], [-1.7, .3 + i * .3, .25], .02, M.post);
    const sg = K.decal('LOOKOUT', .9, .22, '#6f4b2e', '#f3efe4'); sg.position.set(0, DECK - .12, 1.68); g.add(sg);
  }

  /* ---------- hoist: head frame, sheave, motor ---------- */
  function hoist() {
    const g = S.hoist = K.prop(new T.Group());
    [-1, 1].forEach(s => { hcol(g, HX + s * .95, HZ, 0, TOPY, .16, M.steel); box(g, .4, .03, .4, .005, M.dark, HX + s * .95, .03, HZ); box(g, .6, .2, .6, .02, M.conc, HX + s * .95, .1, HZ);
      for (let y = 2.5; y < TOPY; y += 2.6) beam(g, [HX + s * .95, y, HZ - .08], [HX + s * 1.5, y, .5], .08, .08, M.steel); });   // ties back to the tower
    beam(g, [HX - 1.1, TOPY, HZ], [HX + 1.1, TOPY, HZ], .22, .2, M.steel); beam(g, [HX - 1.1, TOPY, .75], [HX + 1.1, TOPY, .75], .2, .18, M.steel);
    [-1, 1].forEach(s => beam(g, [HX + s * .95, TOPY, .75], [HX + s * .95, TOPY, HZ], .16, .16, M.steel)); [-1, 1].forEach(s => beam(g, [HX + s * 1.0, TOPY, .75], [HX + s * 1.5, TOPY - .3, .5], .1, .1, M.steel));
    box(g, 1.2, .04, 1.2, .01, M.dark, HX, TOPY + .12, SZ);                                    // machine bedplate
    // sheave with 3 rope grooves, bearings, gear motor
    const sv = S.sheave = new T.Group(); sv.position.set(HX, SY, SZ); g.add(sv);
    const prof = [[0, -.12], [.42, -.12], [.475, -.11], [.475, -.09], [.455, -.075], [.475, -.06], [.475, -.045], [.455, -.03], [.475, -.015], [.475, .0], [.455, .015], [.475, .03], [.475, .045], [.455, .06], [.475, .075], [.475, .11], [.42, .12], [0, .12]];
    const sg = K.lathe(prof, 64); sg.rotateZ(Math.PI / 2); E.mesh(sg, K.real('metal', 0x7d848c), sv, 0, 0, 0);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; E.mesh(new T.CylinderGeometry(.06, .06, .26, 16), M.dark, sv, 0, Math.cos(a) * .25, Math.sin(a) * .25).rotation.z = Math.PI / 2; }   // spoke holes / bolts
    E.mesh(new T.CylinderGeometry(.06, .06, 1.2, 20), K.real('metal', 0x9aa1a8), g, HX, SY, SZ).rotation.z = Math.PI / 2;      // shaft
    [-.5, .5].forEach(x => { box(g, .14, .62, .2, .02, M.steel, HX + x, SY + .27, SZ); box(g, .2, .14, .26, .02, M.dark, HX + x, SY, SZ); });   // pedestals + bearings
    const mo = new T.Group(); mo.position.set(HX + .95, TOPY + .4, SZ); g.add(mo); S.motorG = mo;
    box(mo, .42, .42, .4, .04, M.motor, -.25, 0, 0);                                            // gearbox
    E.mesh(new T.CylinderGeometry(.18, .18, .5, 32), M.motor, mo, .2, 0, 0).rotation.z = Math.PI / 2;
    for (let i = 0; i < 8; i++) E.mesh(new T.TorusGeometry(.18, .015, 6, 32), M.motor, mo, .0 + i * .06, 0, 0).rotation.y = Math.PI / 2;
    box(mo, .14, .12, .16, .02, M.dark, .2, .22, 0); E.mesh(new T.CylinderGeometry(.13, .13, .08, 28), M.red, mo, .49, 0, 0).rotation.z = Math.PI / 2;   // brake drum
    const lb = K.decal('HOIST 3 kW', .3, .07, '#2f6a8a', '#ffffff'); lb.position.set(-.25, 0, .202); mo.add(lb);
    tube(g, [HX + .7, TOPY + .4, SZ], [HX + .5, SY, SZ], .05, M.dark);                         // drive shaft down to the sheave
    E.mesh(new T.CylinderGeometry(.16, .16, .1, 28), M.dark, g, HX + .62, SY, SZ).rotation.z = Math.PI / 2;
    // control cabinet at the bottom
    box(g, .5, .7, .25, .02, K.real('paint', 0x8a9097, { dirt: .3 }), HX + 1.45, 1.1, HZ); E.mesh(new T.CylinderGeometry(.05, .05, .03, 20), E.std(0xd02a20, { emissive: 0xd02a20, emissiveIntensity: .3 }), g, HX + 1.45, 1.25, HZ + .14).rotation.x = Math.PI / 2;
    const wl = K.decal('DANGER', .3, .07, '#e0a923', '#1b1d22'); wl.position.set(HX + 1.45, .95, HZ + .13); g.add(wl);
    // pit buffers
    [-.3, .3].forEach(x => { E.mesh(new T.CylinderGeometry(.08, .1, .3, 20), M.yellow, g, HX + x, .15, HZ); const hel = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2 * 5; hel.push(V3(HX + x + Math.cos(a) * .07, .3 + i / 40 * .25, HZ + Math.sin(a) * .07)); }
      E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hel), 80, .012, 6), M.dark, g, 0, 0, 0); });
    // cables (3 ropes each side), rebuilt per frame by length
    S.cabCar = [-.045, 0, .045].map(x => { const m = E.mesh(new T.CylinderGeometry(.008, .008, 1, 8), M.cable, g, 0, 0, 0); m.userData.x = x; return m; });
    S.cabCw = [-.045, 0, .045].map(x => { const m = E.mesh(new T.CylinderGeometry(.008, .008, 1, 8), M.cable, g, 0, 0, 0); m.userData.x = x; return m; });
    // guide rails (stage 3) for the car and the counterweight
    const gr = S.grails = new T.Group(); g.add(gr);
    [-1, 1].forEach(s => { const x = HX + s * .7; box(gr, .016, TOPY - .2, .09, .003, M.rail, x, (TOPY - .2) / 2, HZ); box(gr, .09, TOPY - .2, .016, .003, M.rail, x + s * .04, (TOPY - .2) / 2, HZ);   // T-section
      for (let y = 1.2; y < TOPY; y += 1.5) { beam(gr, [x + s * .02, y, HZ], [HX + s * .95, y, HZ], .06, .06, M.dark); K.bolts(gr, [[x + s * .03, y + .03, HZ + .05], [x + s * .03, y - .03, HZ + .05]], .012); } });
    [-1, 1].forEach(s => box(gr, .05, TOPY - .3, .05, .005, M.rail, HX + s * .34, (TOPY - .3) / 2, CWZ));
  }

  /* ---------- the car (car sling + platform + mesh walls + gate), and its safety gear ---------- */
  function car() {
    const c = S.car = K.prop(new T.Group());
    box(c, 1.12, .1, 1.12, .01, M.steel, 0, .05, 0); box(c, 1.1, .015, 1.1, .003, K.real('rubber', 0x3a3d42, { repeat: [5, 5] }), 0, .108, 0);   // platform + floor
    [-1, 1].forEach(s => { hcol(c, s * .6, 0, 0, 2.35, .12, M.yellow); });                         // stiles
    box(c, 1.34, .16, .16, .01, M.yellow, 0, 2.4, 0); box(c, 1.34, .14, .14, .01, M.yellow, 0, -.04, 0);   // crosshead + plank
    E.mesh(new T.CylinderGeometry(.05, .05, .1, 16), M.dark, c, 0, 2.52, 0);                     // rope hitch
    // walls: posts, top rail, mesh panels on back and sides, folding gate front
    [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55]].forEach(q => box(c, .04, 1.1, .04, .005, M.carP, q[0], .65, q[1]));
    [[0, -.55, 1.1, 0], [-.55, 0, 1.1, Math.PI / 2], [.55, 0, 1.1, Math.PI / 2]].forEach(q => { const p = E.mesh(new T.PlaneGeometry(q[2], 1.0), M.mesh, c, q[0], .62, q[1]); p.rotation.y = q[3]; p.castShadow = false;
      const tr = box(c, q[3] ? .04 : 1.14, .05, q[3] ? 1.14 : .04, .01, M.carP, q[0], 1.2, q[1]); });
    S.gate = []; for (let i = 0; i < 6; i++) { const b = box(c, .02, 1.05, .02, .004, M.chrome, -.5 + i * .2, .65, .56); S.gate.push(b); } [.2, 1.1].forEach(y => box(c, 1.1, .02, .02, .004, M.chrome, 0, y, .56));
    box(c, .9, .05, 1.1, .01, M.carP, 0, 2.2, 0); E.mesh(new T.CircleGeometry(.08, 20), M.lamp, c, 0, 2.17, 0).rotation.x = Math.PI / 2;   // canopy + light
    box(c, .1, .2, .06, .01, M.dark, -.45, 1.3, -.5); [[1.35, 0x22cc44], [1.25, 0xd02a20]].forEach(q => E.mesh(new T.CylinderGeometry(.018, .018, .02, 12), E.std(q[1], { emissive: q[1], emissiveIntensity: .4 }), c, -.45, q[0], -.47).rotation.x = Math.PI / 2);   // push-button station
    const cp = K.decal('CAPACITY 2 PERSONS', .42, .06, '#f3efe4', '#1b1d22'); cp.position.set(.1, 1.35, -.53); c.add(cp);
    // guide shoes (stage 3): slide shoes top and bottom of each stile
    S.shoes = new T.Group(); c.add(S.shoes); [-1, 1].forEach(s => [.15, 2.3].forEach(y => { box(S.shoes, .1, .14, .14, .01, M.dark, s * .69, y, 0); box(S.shoes, .03, .12, .1, .005, K.real('plastic', 0xe0e0d8), s * .72, y, 0); }));
    // safety gear (stage 4): wedge jaws at the bottom of each stile, either side of the rail
    S.sg = new T.Group(); c.add(S.sg); S.jaws = [];
    [-1, 1].forEach(s => { box(S.sg, .14, .22, .2, .01, M.red, s * .7, .35, 0); [-1, 1].forEach(k => { const j = box(S.sg, .05, .14, .03, .005, M.dark, s * .705, .35, k * .06); j.userData.k = k; S.jaws.push(j); });
      tube(S.sg, [s * .64, .48, .08], [s * .4, 1.9, .08], .008, M.dark); });
    const gl = K.decal('SAFETY GEAR', .24, .05, '#b0302a', '#ffffff'); gl.position.set(.7, .35, .101); S.sg.add(gl);
    S.rd = K.makeJacob(); c.add(S.rd.root); S.rd.root.position.set(.05, .11, .05);
  }
  function cw() {
    const g = S.cw = K.prop(new T.Group());
    [-1, 1].forEach(s => box(g, .05, 1.3, .12, .005, M.steel, s * .3, .65, 0)); box(g, .66, .1, .16, .01, M.steel, 0, 1.33, 0); box(g, .66, .1, .16, .01, M.steel, 0, .02, 0);
    for (let i = 0; i < 9; i++) box(g, .54, .12, .12, .008, M.plate, 0, .14 + i * .13, 0);
    E.mesh(new T.CylinderGeometry(.04, .04, .1, 12), M.dark, g, 0, 1.42, 0);
    [-1, 1].forEach(s => [.1, 1.2].forEach(y => box(g, .06, .08, .08, .01, M.dark, s * .33, y, 0)));
    const d = K.decal('CW', .14, .08, '#3c4a57', '#e0a923'); d.position.set(0, 1.33, .081); g.add(d);
  }
  function basket() {
    const g = S.bk = K.prop(new T.Group());
    const sh = new T.Shape(); sh.moveTo(-.33, -.24); sh.lineTo(.33, -.24); sh.lineTo(.33, .24); sh.lineTo(-.33, .24); sh.lineTo(-.33, -.24);
    box(g, .62, .03, .44, .02, M.basket, 0, .015, 0);
    [[0, .23, .66, .02], [0, -.23, .66, .02]].forEach(q => box(g, q[2], .42, q[3], .008, M.basket, q[0], .22, q[1])); [-.32, .32].forEach(x => box(g, .02, .42, .46, .008, M.basket, x, .22, 0));
    for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) { [-1, 1].forEach(s => box(g, .07, .05, .008, .003, K.real('plastic', 0x1c4f78), -.25 + i * .1, .12 + k * .1, s * .243)); }   // vent holes
    [-1, 1].forEach(s => box(g, .14, .03, .03, .008, M.basket, s * .25, .41, .0));
    S.rb = K.makeJacob(); g.add(S.rb.root); S.rb.root.position.set(0, .03, 0); S.rope = E.mesh(new T.CylinderGeometry(.012, .012, 1, 8), M.rope, K.yardGroup, 0, 0, 0); S.rope2 = E.mesh(new T.CylinderGeometry(.012, .012, 1, 8), M.rope, K.yardGroup, 0, 0, 0);
  }
  function board() {
    const g = S.board = K.prop(new T.Group()); g.position.set(TX + 1.5, DECK + .03, TZ);
    box(g, .3, .2, .3, .02, M.steel, .3, .1, 0); box(g, .25, .2, .3, .02, M.steel, 1.2, .1, 0);       // anchor + fulcrum stands
    const b = S.plank = new T.Group(); b.position.set(1.2, .22, 0); g.add(b);
    box(b, 3.4, .06, .5, .02, M.board, .5, 0, 0); box(b, 2.4, .006, .44, .002, M.grip, 1.0, .033, 0);
    const lb = K.decal('NO RUNNING', .5, .07, '#f1efe8', '#b0302a'); lb.position.set(-.3, 0, .252); b.add(lb);
  }
  const setCable = (m, a, b) => { const v = V3(b.x - a.x, b.y - a.y, b.z - a.z), L = v.length(); m.visible = L > .01; m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); };

  /* ---------- state ---------- */
  // st >= 1 hoist + car, >= 2 counterweight, >= 3 guide rails, >= 4 safety gear, 5 board. o.y car floor height, o.sw swing angle (rad, about x, toward -z), o.cwY counterweight bottom
  function setL(st, o) {
    o = o || {}; S.hoist.visible = st >= 1; S.car.visible = st >= 1 && o.car !== false; S.cw.visible = st >= 2 && o.cwOn !== false; S.grails.visible = st >= 3; S.shoes.visible = st >= 3; S.sg.visible = st >= 4; S.board.visible = st >= 5 && o.board !== false;
    const y = o.y || 0, sw = o.sw || 0, L = SY - (y + 2.52);   // pendulum from the sheave tangent point
    const piv = V3(HX, SY, HZ); S.car.position.set(HX + (o.sx || 0), SY - Math.cos(sw) * L - 2.52, HZ - Math.sin(sw) * L); S.car.rotation.set(-sw, 0, o.roll || 0);
    S.sheave.rotation.x = o.sa == null ? -y / SR : o.sa;
    const top = V3(HX, SY, HZ), hit = S.car.localToWorld ? (S.car.updateMatrixWorld(true), S.car.localToWorld(V3(0, 2.52, 0))) : top;
    S.cabCar.forEach(m => { const xo = m.userData.x; if (o.cut != null) { setCable(m, V3(HX + xo, SY, HZ), V3(HX + xo + o.cut.x, SY - o.cut.l, HZ + o.cut.z)); } else setCable(m, V3(HX + xo, SY, HZ), V3(hit.x + xo, hit.y, hit.z)); });
    const cwY = o.cwY == null ? Math.max(.05, DECK + .6 - y) : o.cwY; S.cw.position.set(HX, cwY, CWZ);
    S.cabCw.forEach(m => { const xo = m.userData.x; if (!S.cw.visible || o.cwCable === false) { m.visible = false; return; } setCable(m, V3(HX + xo, SY, CWZ), V3(HX + xo, cwY + 1.42, CWZ)); });
    if (st >= 1 && st < 2) S.cabCw.forEach(m => m.visible = false);
    const r = S.rd; r.root.visible = o.rider !== false; r.pose(o.pose || 'stand', E.t); r.face(o.face || 'calm', E.t);
    S.jaws.forEach(j => j.position.z = j.userData.k * (.06 - (o.jaw || 0) * .03));
    return S.car;
  }
  function build() { mats(); tower(); hoist(); car(); cw(); basket(); board();
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.smk = Pp(200, { color: 0x6a6a6a, size: .5, opacity: .45 }); S.spk = Pp(300, { color: 0xffb040, size: .06, opacity: 1, additive: true });
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.06, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
  }
  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }
  function starsAt(h) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(h.x + Math.cos(a) * .3, h.y + .25 + Math.sin(a * 2) * .04, h.z + Math.sin(a) * .3); m.rotation.y = E.t * 4; }); }
  function smoke(p, k) { S.smk.pts.visible = k > 0; if (!k) return; S.smk.set(q => { const ph = (q[0] + E.t * .4) % 1; return [p.x + (q[1] - .5) * .5 * ph + ph * .6, p.y + ph * 2.2, p.z + (q[2] - .5) * .5 * ph]; }); }
  function sparks(ps, k) { S.spk.pts.visible = k > 0; if (!k) return; S.spk.set((q, i) => { const p = ps[i % ps.length], ph = (q[0] + E.t * 2.5) % 1, a = q[1] * 6.283; return [p.x + Math.cos(a) * ph * .5 * k, p.y - ph * ph * .8 + ph * .3 * q[2], p.z + Math.sin(a) * ph * .5 * k]; }); }
  const head = p => p.head.getWorldPosition(V3());
  // basket on the rope: height y (bottom), rope over the railing beam at the front of the deck
  function setB(y, face, pull) {
    const b = S.bk; b.visible = true; b.position.set(TX + .5, y, TZ + 2.6); b.rotation.set(0, .1, Math.sin(E.t * 1.3) * .03);
    const r = S.rb; r.root.visible = true; r.pose('stand', E.t); r.face(face || 'calm', E.t); const ph = (pull || 0);
    r.aL.sh.rotation.set(-2.7 + Math.sin(ph) * .3, 0, .15); r.aR.sh.rotation.set(-2.7 - Math.sin(ph) * .3, 0, -.15); r.aL.el.rotation.x = -.4 - Math.max(0, Math.sin(ph)) * .6; r.aR.el.rotation.x = -.4 - Math.max(0, -Math.sin(ph)) * .6; r.lL.kn.rotation.x = r.lR.kn.rotation.x = .15;
    const over = V3(TX + .5, DECK + 1.05, TZ + 2.5), h1 = b.localToWorld ? (b.updateMatrixWorld(true), b.localToWorld(V3(-.25, .42, 0))) : over, hand = head(r).add(V3(0, .45, .05));
    setCable(S.rope, h1, over); setCable(S.rope2, over, hand); S.rope.visible = S.rope2.visible = true;
  }
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);

  const beats = [
    [ // 0 Your friend Jacob is tired of climbing his lookout tower. He ties a rope to a laundry basket and pulls himself up.
      (E, u, s) => { const k = E.cl((E.t - W(0, 'pulls')) / 1.6, 0, 1); setB(k * 1.2 + Math.sin(E.t * 5) * .02 * k, 'happy', E.t * 5);
        mv([TX - 7.5, 3.2, 13.5], [TX - 6.5, 3.6, 12.8], [TX, 4.2, TZ], [TX, 4.6, TZ], E.smooth(u), 54); },
      // Boom, he has an elevator.
      (E, u, s) => { const y = 1.2 + s * .55; setB(y, 'happy', E.t * 5); E.move([TX + 3.2, y + 1.2, 7.5], [TX + 3.0, y + 1.6, 7.2], [TX + .5, y + .9, TZ + 2.6], [TX + .5, y + 1.2, TZ + 2.6], E.smooth(u), 50); },
      // Then his arms get tired... and he drops straight back down.
      (E, u, s) => { const td = W(0, 'drops') - .2, d = Math.max(0, E.t - td), y0 = 2.8, y = d > 0 ? E.fallY(d, y0, .2) : y0 + Math.sin(E.t * 3) * .03;
        setB(y, d > 0 ? 'shock' : 'tired', d > 0 ? 0 : E.t * 1.2); if (d > 0) { S.rb.aL.sh.rotation.set(-2.9, 0, .6); S.rb.aR.sh.rotation.set(-2.9, 0, -.6); }
        const tl = Math.sqrt(2 * y0 / 9.81); if (d > tl && d < tl + .3) E.shake = .1; if (d > tl) K.dust(V3(TX + .5, 0, TZ + 2.6), 1 - (d - tl) * .6, E.t);
        mv([TX - 3.5, 2.0, 9.6], [TX - 3.3, 1.8, 9.3], [TX + .5, 2.3, TZ + 2.6], [TX + .5, 1.2, TZ + 2.6], E.smooth(u), 52); },
      // Jacob. Come on, bro.
      (E, u, s) => { setB(0, 'tired', 0); const r = S.rb; r.aL.sh.rotation.set(0, 0, .2); r.aR.sh.rotation.set(-2.6, 0, .2); r.aR.el.rotation.x = -1.9; r.head.rotation.z = Math.sin(E.t * 3) * .08;
        const h = head(r); E.look(h.x + .5, h.y + .05, h.z + 1.75, h.x, h.y - .1, h.z, 40); }
    ],
    [ // 1 So he runs a steel cable over a grooved wheel at the top, turned by a motor.
      (E, u, s) => { const k = E.easeOutBack(E.cl(u * 1.6, 0, 1)); setL(1, { y: 0, face: 'happy' }); S.hoist.position.y = (1 - k) * -11; if (u * 1.6 > .95 && u * 1.6 < 1.3) { E.shake = .06; K.dust(V3(HX, 0, HZ), .8, E.t); }
        mv([TX - 9, 4.5, 14.5], [TX - 8.2, 5.2, 14], [TX, 5.2, 0], [TX, 5.6, 0], E.smooth(u), 56); },
      // This is a sheave.
      (E, u, s) => { setL(1, { y: 0, sa: -s * .3 }); mv([HX + 1.5, SY - .7, SZ + 2.3], [HX + 1.35, SY - .65, SZ + 2.1], [HX, SY, SZ], [HX, SY, SZ], E.smooth(u), 48); }
    ],
    [ // 2 But the motor is way too weak to lift him.
      (E, u, s) => { const j = Math.abs(Math.sin(E.t * 17)) * .015; setL(1, { y: j, face: 'calm', sa: Math.sin(E.t * 17) * .02 }); S.motorG.position.y = TOPY + .4 + Math.sin(E.t * 40) * .01;
        smoke(V3(HX + 1.15, TOPY + .6, SZ), E.cl(u * 2, 0, 1)); mv([HX - 3.0, TOPY + 1.6, SZ + 3.6], [HX - 2.7, TOPY + 1.4, SZ + 3.3], [HX + .9, TOPY + .3, SZ], [HX + .9, TOPY + .3, SZ], E.smooth(u), 50); },
      // It's giving dying lawnmower.
      (E, u, s) => { setL(1, { y: Math.abs(Math.sin(E.t * 9)) * .01, face: 'tired' }); smoke(V3(HX + 1.15, TOPY + .6, SZ), 1); S.rd.head.rotation.x = -.5;
        const h = head(S.rd); E.look(h.x + .5, h.y - .2, h.z + 1.6, h.x, h.y, h.z, 42); }
    ],
    [ // 3 So he hangs a heavy block on the other end of the cable.
      (E, u, s) => { const k = E.easeOutBack(E.cl(u * 1.6, 0, 1), 1.1); setL(2, { y: 0, cwY: DECK + .6 + (1 - k) * 2.5, face: 'happy' }); S.cabCw.forEach(m => m.visible = k > .3);
        mv([HX - 3.6, DECK + 2.2, 5.6], [HX - 3.2, DECK + 2.0, 5.2], [HX, DECK + 1.6, CWZ], [HX, DECK + 1.5, CWZ], E.smooth(u), 50); },
      // This is a counterweight.
      (E, u, s) => { setL(2, { y: 0, face: 'happy' }); mv([HX + .55, DECK + 1.7, 3.5], [HX + .5, DECK + 1.6, 3.3], [HX, DECK + 1.1, CWZ], [HX, DECK + 1.1, CWZ], E.smooth(u), 46); },
      // It balances the car, so the motor only lifts the difference.
      (E, u, s) => { const y = E.smooth(E.cl(s / 3.2, 0, 1)) * 3.5; setL(2, { y, face: 'happy' }); S.rd.aR.sh.rotation.set(-2.6, 0, -.2);
        mv([HX - 6.5, 3.5, 12.5], [HX - 6.0, 4.2, 12.0], [HX, 4.0, HZ], [HX, 4.8, HZ], E.smooth(u), 54); }
    ],
    [ // 4 But the car swings around
      (E, u, s) => { const sw = Math.sin(s * 2.4) * .06 * Math.min(1, s); setL(2, { y: 3.5, sw, face: 'scared', roll: Math.sin(s * 1.7) * .03 });
        mv([HX - 5.5, 4.0, 9.5], [HX - 5.2, 4.1, 9.0], [HX, 4.6, HZ], [HX, 4.6, HZ - .2], E.smooth(u), 52); },
      // and smacks into the tower.
      (E, u, s) => { const th = W(4, 'tower') - .2, d = E.t - th, sw = d < 0 ? E.lp(.05, .11, E.smooth(E.cl(1 + d / .6, 0, 1))) : .11 - E.wobble(d, .04, 2.5, 3) - Math.min(.04, d * .1);
        setL(2, { y: 3.5, sw, face: d > 0 ? 'pain' : 'scared' }); if (d > 0 && d < .4) { E.shake = .12; } if (d > .5) starsAt(head(S.rd));
        mv([HX + 5.0, 4.6, HZ + 3.2], [HX + 4.8, 4.7, HZ + 3.0], [HX, 4.9, HZ - .5], [HX, 4.9, HZ - .5], E.smooth(u), 50); }
    ],
    [ // 5 So he adds tall steel tracks for the car to slide along.
      (E, u, s) => { setL(3, { y: 0, face: 'happy' }); S.grails.position.y = (1 - E.easeOutBack(E.cl(u * 1.6, 0, 1))) * -11; S.shoes.scale.setScalar(Math.max(.01, E.easeOutBack(E.cl(u * 2 - 1.1, 0, 1))));
        if (u * 1.6 > .95 && u * 1.6 < 1.25) E.shake = .05; mv([TX - 8, 5.5, 13.5], [TX - 7.3, 5.8, 13.0], [TX, 5.0, HZ], [TX, 5.2, HZ], E.smooth(u), 56); },
      // These are guide rails.
      (E, u, s) => { setL(3, { y: 2.2 + s * .3, face: 'happy' }); mv([HX + 1.6, 2.6, HZ + 1.4], [HX + 1.5, 2.8, HZ + 1.3], [HX + .7, 2.5, HZ], [HX + .7, 2.9, HZ], E.smooth(u), 48); },
      // Now it rides straight up and down.
      (E, u, s) => { const y = 1 + Math.sin(s * .9) * 3 + 3; setL(3, { y, face: 'happy' }); S.rd.aR.sh.rotation.set(-2.6, 0, -.3);
        mv([HX - 6.5, 4.5, 12.5], [HX - 6.0, 5.0, 12.0], [HX, 4.8, HZ], [HX, 5.0, HZ], E.smooth(u), 56); }
    ],
    [ // 6 But what if the cable ever snaps?
      (E, u, s) => { setL(3, { y: 5.0, face: 'calm' }); mv([HX + .9, SY - .4, HZ + 1.4], [HX + .8, SY - .6, HZ + 1.3], [HX, SY - 1.2, HZ], [HX, SY - 1.6, HZ], E.smooth(u), 48);
        S.cabCar.forEach((m, i) => m.rotation.z += Math.sin(E.t * 30 + i) * .002); },
      // Lowkey terrifying.
      (E, u, s) => { setL(3, { y: 5.0, face: 'scared' }); S.rd.head.rotation.x = -.45; const r = S.rd; r.aL.sh.rotation.set(-.6, 0, .6); r.aR.sh.rotation.set(-.6, 0, -.6);
        const h = head(r); E.look(h.x + .6, h.y - .1, h.z + 1.6, h.x, h.y + .05, h.z, 42); }
    ],
    [ // 7 So he adds steel jaws that grab the rails if the car falls too fast.
      (E, u, s) => { setL(4, { y: 4.0, face: 'happy', jaw: E.cl(Math.sin(s * 2) * .5 + .5, 0, 1) * (u > .5 ? 1 : 0) }); S.sg.scale.setScalar(Math.max(.01, E.easeOutBack(E.cl(u * 2.2, 0, 1))));
        mv([HX + 2.0, 5.0, HZ + 1.4], [HX + 1.9, 4.9, HZ + 1.3], [HX + .7, 4.3, HZ], [HX + .7, 4.35, HZ], E.smooth(u), 48); },
      // This is a safety brake.
      (E, u, s) => { setL(4, { y: 4.0, face: 'happy', jaw: 0 }); mv([HX + 1.6, 4.6, HZ + .95], [HX + 1.55, 4.55, HZ + .9], [HX + .7, 4.35, HZ], [HX + .7, 4.35, HZ], E.smooth(u), 46); },
      // He tests it... and the car stops dead.
      (E, u, s) => { const tc = W(7, 'and') - .25, d = Math.max(0, E.t - tc), fall = Math.min(.9, .5 * 9.81 * d * d), stop = .5 * 9.81 * d * d >= .9, ds = d - Math.sqrt(2 * .9 / 9.81);
        const y = 4.0 - fall + (stop ? E.wobble(ds, .02, 6, 8) : 0);
        setL(4, { y, face: E.t > tc ? (stop ? 'shock' : 'scared') : 'calm', jaw: stop ? 1 : 0, cut: E.t > tc ? { x: Math.sin(d * 9) * .3 * Math.exp(-d * 2), l: Math.max(.6, 2.2 - d * 2), z: -.2 } : null, cwY: E.t > tc ? Math.max(.05, DECK + .6 - 4 - .5 * 9.81 * d * d * .6) : null, cwCable: E.t > tc ? false : true });
        if (stop && ds < .7) { const c = S.car; c.updateMatrixWorld(true); sparks([c.localToWorld(V3(-.7, .35, 0)), c.localToWorld(V3(.7, .35, 0))], 1); } if (stop && ds < .25) E.shake = .1;
        mv([HX - 4.6, 4.5, HZ + 6.2], [HX - 4.4, 4.2, HZ + 5.9], [HX, 3.6, HZ], [HX, 3.4, HZ], E.smooth(u), 52); },
      // No cap, that's a W.
      (E, u, s) => { setL(4, { y: 3.1, face: 'happy', jaw: 1, cut: { x: 0, l: .6, z: -.2 }, cwY: .05, cwCable: false }); S.rd.aR.sh.rotation.set(-2.7, 0, -.3); S.rd.aL.sh.rotation.set(-2.7, 0, .3);
        const h = head(S.rd); E.look(h.x + .4, h.y + .1, h.z + 2.0, h.x, h.y - .2, h.z, 46); }
    ],
    [ // 8 He's so locked in, he adds a diving board to the top floor...
      (E, u, s) => { setL(5, { y: DECK, face: 'happy', rider: false }); const k = E.easeOutBack(E.cl(u * 1.8, 0, 1)); S.plank.position.x = 1.2 - (1 - k) * 2.5; S.plank.scale.x = Math.max(.05, k);
        const j = K.jacob(TX + 1.0, TZ + .3, Math.PI / 2, 'stand', 'happy', E.t, DECK + .03); j.aR.sh.rotation.set(-1.4, 0, -.1);
        mv([TX + 7.5, DECK + 2.6, 6.5], [TX + 7.0, DECK + 2.4, 6.1], [TX + 2.2, DECK, TZ], [TX + 2.4, DECK, TZ], E.smooth(u), 52); },
      // aimed right at your neighbor's pool.
      (E, u, s) => { setL(5, { y: DECK, rider: false }); const t0 = W(8, 'pool') - .9, d = E.t - t0;
        // walk out, bounce, dive in a parabola into the pool
        const xEnd = TX + 1.5 + 1.2 + .5 + 1.6;   // board tip
        if (d < 0) { const j = K.jacob(E.lp(TX + 1.6, xEnd - .3, E.cl((s) / 1.2, 0, 1)), TZ, Math.PI / 2, s < 1.2 ? 'walk' : 'stand', 'happy', s * 6, DECK + .3); S.plank.rotation.z = 0; }
        else { const T0 = .25, bounce = d < T0 ? Math.sin(d / T0 * Math.PI) : 0; S.plank.rotation.z = -bounce * .06 + (d > T0 ? E.wobble(d - T0, .04, 3, 3) : 0);
          const td = Math.max(0, d - T0), vx = 1.5, vy = 4.0, x = xEnd - .3 + vx * td, y = DECK + .3 + vy * td - 4.9 * td * td;
          const j = K.jacob(x, TZ, Math.PI / 2, d < T0 ? 'stand' : 'fall', 'happy', E.t, Math.max(-1.5, y)); j.root.rotation.z = -Math.min(2.9, td * 2.6); if (d < T0) { j.lL.kn.rotation.x = j.lR.kn.rotation.x = bounce * .8; }
          j.aL.sh.rotation.set(-3.0, 0, .1); j.aR.sh.rotation.set(-3.0, 0, -.1);
          if (y < .3) { const tp = td - (vy + Math.sqrt(vy * vy + 4 * 4.9 * (DECK))) / 9.8; K.splash([x, .3, TZ], Math.max(0, tp + .05), 1.4); j.root.visible = y > -1.2; } }
        mv([17.5, 3.2, 9.5], [17.2, 3.3, 9.2], [13.0, 4.6, TZ], [13.8, 3.8, TZ], E.smooth(u), 56); }
    ],
    [ // 9 Great job, Jacob. You built an elevator. What should he build next?
      (E, u, s) => { setL(5, { y: DECK, rider: false }); K.splash([15.0, .3, TZ + .6], 2.4 + s * .4, .7);
        const j = K.jacob(15.0, TZ + 1.0, .3, 'wave', 'happy', E.t, -.95);
        mv([16.8, 3.0, 8.5], [17.0, 3.2, 8.9], [11.5, 4.2, -2], [11.5, 4.4, -2], E.smooth(u), 56); }
    ]
  ];
  const cuts = [['Boom', 'Then', 'Jacob'], ['This'], ["It's"], ['This', 'It'], ['smacks'], ['These', 'Now'], ['Lowkey'], ['This', 'He', 'No'], ['aimed'], []];
  const pre = () => { K.reset(); S.tower.visible = true; S.rope.visible = S.rope2.visible = false; S.smk.pts.visible = S.spk.pts.visible = false; S.stars.visible = false;
    S.hoist.position.y = 0; S.grails.position.y = 0; S.shoes.scale.setScalar(1); S.sg.scale.setScalar(1); S.plank.position.x = 1.2; S.plank.scale.x = 1; S.plank.rotation.z = 0; S.motorG.position.y = TOPY + .4;
    S.rd.head.rotation.set(0, 0, 0); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setL(5, { y: 3.0, face: 'happy' }); look([TX - 7, 4.6, 12], [TX, 5.0, 0], 56); },
    (E_, u, s) => { pre(); setL(5, { y: 2.0, face: 'happy' }); look([HX + 2.6, 3.2, HZ + 3.0], [HX, 3.0, HZ], 50); },
    (E_, u, s) => { pre(); setL(5, { y: 0, face: 'happy' }); look([HX + 1.5, SY - .7, SZ + 2.3], [HX, SY, SZ], 48); },
    (E_, u, s) => { pre(); setL(5, { y: 4.0, face: 'happy' }); look([HX + 1.6, 4.6, HZ + .95], [HX + .7, 4.35, HZ], 46); },
    (E_, u, s) => { pre(); setL(5, { y: 0, face: 'happy' }); look([HX + .55, DECK + 1.7, 3.5], [HX, DECK + 1.1, CWZ], 46); },
    (E_, u, s) => { pre(); setB(1.0, 'happy', 0); look([TX + 3.2, 2.2, 7.5], [TX + .5, 1.9, TZ + 2.6], 50); },
  ];
  return { setup, beats, cuts, heroShots };
})();
