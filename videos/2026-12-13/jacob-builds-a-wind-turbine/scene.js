/* Jacob builds a wind turbine (build format). A Vestas-V27-class machine in your backyard.
   Real reference (thewindpower.net / wind-turbine-models.com, V27-225 kW): 3-blade upwind rotor, 27 m rotor diameter
   (13.5 m radius, ~573 m2 swept), pitch-regulated, geared drivetrain with an asynchronous generator, hub height ~30 m class.
   Built here in real metres (tubular steel tower 30 m, base dia ~2.8 m -> top ~1.8 m, nacelle ~5.8 x 2.2 x 2.4 m, spinner
   ~1.9 m dia, blades 12.75 m with ~1.55 m max chord tapering to ~0.4 m, ~15 deg root twist to 0 at the tip), then the whole
   machine is scaled uniformly by SC = 0.6 so it fits the yard while keeping real proportions (hub ~18.9 m above the lawn).
   Machine frame: tower axis = origin, rotor faces +z (upwind), nacelle yaw about y.
   Stages: 0 bike wheel + 3 boards on a post, 1 tower + nacelle + airfoil rotor (no generator), 2 + gearbox + generator,
   4 + yaw drive motors (nacelle turns into the wind, +x), 6 + pitch motors (blades feather). */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const SC = .6, TX = 0, TZ = -4, YAWH = 30.25;     // tower spot, nacelle height (real metres)
  const PX = -2.6, PZ = 5.2;                         // stage-0 post

  /* ---------- helpers ---------- */
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 14), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const hose = (g, pts, r, mat, n) => E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2]))), n || 40, r, 8), mat, g, 0, 0, 0);
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const cylZ = (g, r, L, mat, x, y, z, seg) => { const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 32), mat, g, x, y, z); m.rotation.x = Math.PI / 2; return m; };
  function gear(r, n, th, mat) { // a spur gear: disc + instanced teeth + hub, axis along z
    const g = new T.Group(); cylZ(g, r, th, mat, 0, 0, 0, 48); cylZ(g, r * .35, th * 1.6, mat, 0, 0, 0, 24);
    const tg = new T.BoxGeometry(r * 2 * Math.PI / n * .55, r * .16, th); const im = new T.InstancedMesh(tg, mat, n); const mx = new T.Matrix4(), q = new T.Quaternion();
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; q.setFromAxisAngle(V3(0, 0, 1), a - Math.PI / 2); mx.compose(V3(Math.cos(a) * (r + r * .07), Math.sin(a) * (r + r * .07), 0), q, V3(1, 1, 1)); im.setMatrixAt(i, mx); }
    im.castShadow = true; g.add(im);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; cylZ(g, r * .08, th * 1.05, M.dark, Math.cos(a) * r * .62, Math.sin(a) * r * .62, 0, 12); }   // lightening holes (dark)
    return g; }
  const ringBolts = (g, r, n, y, br, axis) => K.bolts(g, Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return axis === 'z' ? [Math.cos(a) * r, Math.sin(a) * r, y] : [Math.cos(a) * r, y, Math.sin(a) * r]; }), br);

  /* ---------- materials ---------- */
  let M;
  function mats() {
    M = {
      tower: K.real('paint', 0xd6dad9, { dirt: .18, repeat: [3, 8] }),            // RAL 7035-ish light grey
      white: K.real('paint', 0xdcdfdd, { repeat: [1, 6], side: THREE.DoubleSide }), // blade gelcoat
      red: K.real('paint', 0xc8352c, { repeat: [1, 1], side: THREE.DoubleSide }),
      nac: K.real('paint', 0xd9dcd9, { dirt: .15, repeat: [2, 2] }),
      steel: K.real('metal', 0x9aa1a8, { dirt: .25 }),
      dark: K.real('metal', 0x34383e, { repeat: [1, 1] }),
      cast: K.real('paint', 0x5a6068, { dirt: .2 }),
      gbox: K.real('paint', 0x5f7a6c, { dirt: .2 }),        // gearbox green-grey
      gen: K.real('paint', 0x2f5c86, { dirt: .1 }),         // generator blue
      chrome: K.real('chrome', 0xe9edf1),
      rub: K.real('rubber', 0x1c1d20, { repeat: [6, 1] }),
      cable: K.real('rubber', 0x141516, { repeat: [10, 1] }),
      conc: K.real('concrete', 0xa9a49a, { repeat: [3, 3] }),
      wood: K.real('wood', 0xa8743f, { repeat: [1, .3], dirt: .2 }),
      plank: K.real('wood', 0xc49a63, { repeat: [2, .3] }),
      alu: K.real('metal', 0xc5cbd1),
      cab: K.real('paint', 0xb9bcb8, { dirt: .25 }),
      grate: K.real('metal', 0x7d848b, { dirt: .3 }),
      plas: K.real('plastic', 0x24262b),
      amber: E.std(0xff9a1a, { emissive: 0xff7a00, emissiveIntensity: .4, roughness: .2 }),
      redL: E.std(0xff2a1a, { emissive: 0xff1a00, emissiveIntensity: 1.2, roughness: .2 }),
      bulbOff: E.std(0xf3efe2, { roughness: .2, transparent: true, opacity: .85 }),
      bulbOn: E.std(0xfff2c0, { emissive: 0xffd27a, emissiveIntensity: 2.2, roughness: .2 }),
      tableM: K.real('paint', 0x2f4a3c, { repeat: [1, 1] }),
      blur: new THREE.MeshBasicMaterial({ color: 0xf2f4f5, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }),
      wind: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false }),
    };
  }

  /* ---------- stage 0: bike wheel + three boards on a post ---------- */
  function wheelPole() {
    const g = S.wp = K.prop(new T.Group()); g.position.set(PX, 0, PZ);
    box(g, .1, 2.7, .1, .01, M.wood, 0, 1.35, 0);                                                    // 4x4 post
    E.mesh(new T.CylinderGeometry(.18, .2, .06, 20), K.real('concrete', 0x8f8a80), g, 0, .03, 0);   // post footing
    box(g, .06, .16, .2, .01, M.dark, 0, 2.6, .08);                                                    // fork bracket
    const w = S.wheel = new T.Group(); w.position.set(0, 2.6, .2); g.add(w);
    E.mesh(new T.TorusGeometry(.311, .012, 10, 64), M.alu, w, 0, 0, 0);                              // rim
    E.mesh(new T.TorusGeometry(.334, .019, 12, 64), M.rub, w, 0, 0, 0);                              // tyre
    cylZ(w, .025, .1, M.alu, 0, 0, 0, 16); cylZ(w, .009, .16, M.chrome, 0, 0, 0, 8);                  // hub + axle
    for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, s = i % 2 ? .03 : -.03; tube(w, [Math.cos(a + .2) * .02, Math.sin(a + .2) * .02, s], [Math.cos(a) * .3, Math.sin(a) * .3, 0], .0016, M.chrome, 4); }
    S.boards = [];
    for (let i = 0; i < 3; i++) { const b = new T.Group(); E.scene.add(b); K.props.push(b); b.visible = false;
      box(b, 1.1, .14, .02, .004, M.plank, 0, 0, 0); K.bolts(b, [[-.3, .03, .012], [-.3, -.03, .012], [-.26, 0, .012]], .007); S.boards.push(b); }
    // stack of spare boards + hammer on the grass
    S.pile = K.prop(new T.Group()); S.pile.position.set(PX - 1.1, 0, PZ + .9);
    for (let i = 0; i < 3; i++) { const p = box(S.pile, 1.1, .02, .14, .004, M.plank, 0, .012 + i * .021, i * .03); p.rotation.y = i * .06; }
  }
  function boardPose(i, wheelRot, k, ts, flex) { // place board i on the wheel, or falling after ts
    const b = S.boards[i]; b.visible = true; const a = wheelRot + i * 2 * Math.PI / 3 + Math.PI / 2, r = .62;
    const cx = PX + Math.cos(a) * r, cy = 2.6 + Math.sin(a) * r, cz = PZ + .245;
    const dt = ts == null ? -1 : E.t - ts - i * .14;
    if (dt <= 0) { b.position.set(cx, cy, cz); b.rotation.set(flex ? Math.sin(E.t * 11 + i * 2) * .12 * flex : 0, 0, a); b.scale.setScalar(k); return; }
    const y = .02 + E.fallY(dt, cy - .02, .28), land = E.cl((cy - y) / cy, 0, 1);
    b.position.set(cx + Math.cos(a) * .9 * Math.min(dt, 1.1), y + .05 * (1 - land), cz + .5 * Math.min(dt, 1.1));
    b.rotation.set(E.lp(0, Math.PI / 2, land), dt * .8 * (1 - land), a + dt * 4 * (1 - land) + (i - 1) * .4); b.scale.setScalar(1);
  }

  /* ---------- the turbine ---------- */
  // blade loft: airfoil sections (NACA-style thickness, small camber) blending from the round root, with taper and twist. Blade along +y.
  const RR = 13.5;
  function bladeGeo(y0, y1, n, m) {
    const chord = y => y < 1.6 ? .7 : y < 3.4 ? E.lp(.7, 1.55, E.smooth((y - 1.6) / 1.8)) : E.lp(1.55, .42, (y - 3.4) / (RR - 3.4));
    const tr = y => y < 3.4 ? .36 : E.lp(.3, .15, (y - 3.4) / (RR - 3.4));
    const twist = y => y < 3 ? .26 : E.lp(.26, 0, Math.pow((y - 3) / (RR - 3), .8));
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const y = y0 + (y1 - y0) * i / n, w = E.smooth((y - 1.4) / 2.2), c = chord(y), t = tr(y), tw = -twist(y);
      const tip = y > RR - .45 ? Math.max(.06, Math.sqrt(1 - Math.pow((y - (RR - .45)) / .45, 2))) : 1;
      for (let k = 0; k <= m; k++) {
        const th = k / m * Math.PI * 2, sg = th <= Math.PI ? 1 : -1, x = (1 + Math.cos(th)) / 2;
        const yt = 5 * t * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x * x * x - .1036 * x * x * x * x);
        const zc = -.1 * x * (1 - x) * (w);
        let xa = (.3 - x) * c, za = (zc + sg * yt) * c;
        const xc = -.35 * Math.cos(th), zcir = .35 * Math.sin(th);
        let X = E.lp(xc, xa, w) * tip, Z = E.lp(zcir, za, w) * tip;
        const ca = Math.cos(tw), sa = Math.sin(tw); const X2 = X * ca + Z * sa, Z2 = -X * sa + Z * ca;
        pos.push(X2, y, Z2); uv.push(k / m, y / RR);
      }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = i * (m + 1) + k, b = a + m + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function bladeMeshes(parent) { // white blade + red tip band + root flange with bolts
    E.mesh(bladeGeo(.75, 11.7, 46, 44), M.white, parent, 0, 0, 0);
    E.mesh(bladeGeo(11.7, RR, 10, 44), M.red, parent, 0, 0, 0);
    E.mesh(new T.CylinderGeometry(.37, .37, .08, 40), M.cast, parent, 0, .98, 0);                     // root flange
    ringBolts(parent, .33, 16, 1.03, .018);
    const lr = K.decal('J27-13', .5, .12, '#f0f1ee', '#3a3f45'); lr.position.set(0, 2.3, .3); lr.rotation.y = 0; parent.add(lr);   // blade id label
  }
  function turbine() {
    const g = S.T = K.prop(new T.Group()); g.position.set(TX, 0, TZ); g.scale.setScalar(SC);
    // foundation pad (octagonal concrete) + gravel + transformer cabinet + stairs
    E.mesh(new T.CylinderGeometry(3.4, 3.6, .35, 8), M.conc, g, 0, .17, 0).rotation.y = Math.PI / 8;
    const sh = S.shk = new T.Group(); g.add(sh);           // everything above the pad (shakes in the storm)
    E.mesh(K.lathe([[1.42, 0], [1.4, 1.5], [1.25, 10], [1.1, 20], [.92, 29.9], [0, 29.9]], 56), M.tower, sh, 0, .35, 0);
    [.5, 10.3, 20.3, 30.1].forEach((y, i) => { const r = [1.42, 1.25, 1.1, .93][i]; E.mesh(new T.TorusGeometry(r + .01, .045, 8, 56), M.tower, sh, 0, y, 0).rotation.x = Math.PI / 2; });
    // door with frame, handle, vent + stairs with grating and railings
    const dg = new T.Group(); dg.position.set(0, .35, 0); sh.add(dg);
    box(dg, 1.0, 2.25, .12, .05, M.tower, 0, 1.55, 1.39); box(dg, .82, 2.05, .06, .03, K.real('paint', 0xd7dad8, { dirt: .2 }), 0, 1.55, 1.44);
    box(dg, .04, .16, .05, .01, M.dark, .3, 1.5, 1.49); box(dg, .4, .18, .02, .005, M.dark, 0, 2.3, 1.48);
    for (let i = 0; i < 5; i++) box(dg, .36, .012, .02, .003, M.steel, 0, 2.24 + i * .03, 1.49);
    const dd = K.decal('DANGER  HIGH VOLTAGE', .6, .1, '#ffd23f', '#1b1d22'); dd.position.set(0, 1.95, 1.475); dg.add(dd);
    box(dg, 1.4, .06, 1.0, .01, M.grate, 0, .45, 1.95);                                                    // landing
    for (let i = 0; i < 3; i++) box(dg, 1.2, .04, .3, .01, M.grate, 0, .12 + i * .11, 2.6 + (2 - i) * .25 - .25); // steps
    [-1, 1].forEach(s => { tube(dg, [s * .68, .45, 1.5], [s * .68, 1.45, 1.5], .025, M.steel); tube(dg, [s * .68, .45, 2.42], [s * .68, 1.45, 2.42], .025, M.steel);
      tube(dg, [s * .68, 1.45, 1.5], [s * .68, 1.45, 2.42], .025, M.steel); tube(dg, [s * .62, .12, 3.1], [s * .62, 1.1, 3.1], .022, M.steel); tube(dg, [s * .62, 1.1, 3.1], [s * .68, 1.45, 2.42], .022, M.steel);
      tube(dg, [s * .68, .95, 1.5], [s * .68, .95, 2.42], .018, M.steel); });
    // transformer / controller cabinet beside the tower
    const cb = new T.Group(); cb.position.set(3.0, .35, 1.6); sh.add(cb);
    box(cb, 1.3, 1.9, .8, .03, M.cab, 0, .95, 0); for (let i = 0; i < 8; i++) box(cb, .8, .02, .02, .005, M.dark, 0, .35 + i * .06, .41);
    K.panelLine(cb, [-.01, .1, .405], [-.01, 1.8, .405]); box(cb, .03, .14, .04, .01, M.dark, .12, 1.1, .42);
    const cd = K.decal('CAUTION', .4, .1, '#ffd23f', '#1b1d22'); cd.position.set(-.35, 1.5, .41); cb.add(cd);
    hose(sh, [[2.4, .5, 1.4], [1.6, .4, 1.3], [1.2, .38, 1.0]], .06, M.cable);
    // yaw bearing at the tower top: toothed ring, fixed to the tower
    const yb = S.yawRing = new T.Group(); yb.position.y = YAWH - .2; sh.add(yb);
    E.mesh(new T.CylinderGeometry(1.0, 1.0, .16, 56), M.dark, yb, 0, 0, 0);
    { const n = 72, im = new T.InstancedMesh(new T.BoxGeometry(.05, .14, .06), M.dark, n), mx = new T.Matrix4(), q = new T.Quaternion();
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; q.setFromAxisAngle(V3(0, 1, 0), -a); mx.compose(V3(Math.cos(a) * 1.03, 0, Math.sin(a) * 1.03), q, V3(1, 1, 1)); im.setMatrixAt(i, mx); } yb.add(im); }
    ringBolts(yb, .9, 24, .09, .02);
    // nacelle
    const nc = S.nac = new T.Group(); nc.position.y = YAWH; sh.add(nc);
    box(nc, 1.5, .3, 4.6, .03, M.cast, 0, .3, -.1);                                                          // bedplate
    box(nc, 2.2, 1.25, 5.8, .12, M.nac, 0, .8, -.3);                                                         // lower shell
    for (let s = -1; s <= 1; s += 2) { for (let i = 0; i < 7; i++) box(nc, .03, .5, .05, .01, M.dark, s * 1.105, .85, -2.6 + i * .12); // side louvres
      K.panelLine(nc, [s * 1.105, .3, 1.6], [s * 1.105, 1.35, 1.6]); K.panelLine(nc, [s * 1.105, .3, -1.2], [s * 1.105, 1.35, -1.2]); }
    box(nc, 1.6, .9, .06, .03, M.dark, 0, .9, -3.22);                                                         // rear grille
    const cv = S.cover = new T.Group(); cv.position.set(1.1, 1.42, -.3); nc.add(cv);                      // top cover (hinged on +x edge)
    box(cv, 2.2, 1.15, 5.8, .3, M.nac, -1.1, .57, 0);
    K.panelLine(cv, [-1.6, 1.15, -1.0], [-.6, 1.15, -1.0]); K.panelLine(cv, [-1.6, 1.15, -2.2], [-.6, 1.15, -2.2]);
    K.panelLine(cv, [-1.6, 1.15, -1.0], [-1.6, 1.15, -2.2]); K.panelLine(cv, [-.6, 1.15, -1.0], [-.6, 1.15, -2.2]);    // roof hatch
    box(cv, .08, .03, .03, .01, M.dark, -1.1, 1.16, -1.05);
    [-1, 1].forEach(s => { const d = K.decal('J27', .7, .26, '#e9ebe8', '#2f5c86'); d.position.set(-1.1 + s * 1.106, .55, .9); d.rotation.y = s * Math.PI / 2; cv.add(d); });
    // met mast on the roof: cup anemometer, wind vane, aviation light
    const mm = new T.Group(); mm.position.set(-1.1, 1.15, -2.6); cv.add(mm);
    tube(mm, [0, 0, 0], [0, .9, 0], .03, M.steel); tube(mm, [-.45, .9, 0], [.45, .9, 0], .025, M.steel);
    tube(mm, [-.45, .9, 0], [-.45, 1.15, 0], .015, M.steel); tube(mm, [.45, .9, 0], [.45, 1.15, 0], .015, M.steel);
    S.cups = new T.Group(); S.cups.position.set(-.45, 1.17, 0); mm.add(S.cups);
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; tube(S.cups, [0, 0, 0], [Math.cos(a) * .16, 0, Math.sin(a) * .16], .006, M.steel);
      const c = E.mesh(new T.SphereGeometry(.045, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.plas, S.cups, Math.cos(a) * .18, 0, Math.sin(a) * .18); c.rotation.set(0, -a, Math.PI / 2); c.material.side = T.DoubleSide; }
    S.vane = new T.Group(); S.vane.position.set(.45, 1.17, 0); mm.add(S.vane); tube(S.vane, [0, 0, -.18], [0, 0, .18], .008, M.steel);
    E.mesh(new T.BoxGeometry(.004, .12, .14), M.plas, S.vane, 0, 0, -.2); E.mesh(new T.ConeGeometry(.02, .05, 10), M.plas, S.vane, 0, 0, .2).rotation.x = Math.PI / 2;
    S.avl = E.mesh(new T.SphereGeometry(.07, 16, 12), M.redL, mm, 0, .98, 0); E.mesh(new T.CylinderGeometry(.06, .07, .06, 16), M.dark, mm, 0, .92, 0);
    // drivetrain (stage 2+): main bearing, main shaft, gear pair, gearbox, brake disc, coupling, generator, cables, controller
    const dt = S.drive = new T.Group(); nc.add(dt);
    box(dt, .9, .8, .6, .06, M.cast, 0, 1.0, 2.1); cylZ(dt, .36, .66, M.cast, 0, 1.3, 2.1, 40);               // main bearing housing
    S.shaft = cylZ(dt, .17, 1.9, M.steel, 0, 1.3, 2.2, 32);
    const gb = S.gbox = new T.Group(); dt.add(gb);
    box(gb, 1.35, 1.35, 1.1, .12, M.gbox, 0, 1.45, .55); cylZ(gb, .62, .5, M.gbox, 0, 1.3, -.2, 48); for (let i = 0; i < 3; i++) cylZ(gb, .66, .05, M.gbox, 0, 1.3, -.4 + i * .2, 48); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(gb, .04, .12, .45, .01, M.gbox, Math.cos(a) * .64, 1.3 + Math.sin(a) * .64, -.2).rotation.z = a; } for (let i = 0; i < 4; i++) box(gb, 1.4, .05, .06, .01, M.gbox, 0, 1.0 + i * .3, .03);   // housing + ribs
    [-1, 1].forEach(s => { box(gb, .5, .18, .3, .04, M.gbox, s * .85, .75, .55); E.mesh(new T.CylinderGeometry(.09, .09, .14, 18), M.rub, gb, s * 1.0, .6, .55); }); // torque arms + rubber mounts
    K.bolts(gb, Array.from({ length: 10 }, (_, i) => [-.6 + i * .133, 2.13, 1.1]), .022); K.bolts(gb, Array.from({ length: 10 }, (_, i) => [-.6 + i * .133, .79, 1.1]), .022);
    E.mesh(new T.CylinderGeometry(.06, .06, .05, 16), M.dark, gb, .3, 2.14, .3); hose(gb, [[.5, 2.1, .2], [.75, 2.0, -.4], [.6, 1.6, -.8]], .025, M.cable);  // oil filler + hose
    const gl = K.decal('GEARBOX', .6, .14, '#5f7a6c', '#f0f1ee'); gl.position.set(-.678, 1.45, .55); gl.rotation.y = -Math.PI / 2; gb.add(gl);
    S.bigG = gear(.45, 40, .1, M.steel); S.bigG.position.set(0, 1.3, 1.2); gb.add(S.bigG);
    S.pin = gear(.15, 14, .1, M.steel); S.pin.position.set(0, 1.92, 1.2); gb.add(S.pin);
    S.hss = cylZ(gb, .07, 2.2, M.chrome, 0, 1.92, -.6, 20);                                                   // high-speed shaft
    S.disc = new T.Group(); S.disc.position.set(0, 1.92, -.45); gb.add(S.disc); cylZ(S.disc, .3, .03, M.steel, 0, 0, 0, 40);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; cylZ(S.disc, .03, .04, M.dark, Math.cos(a) * .22, Math.sin(a) * .22, 0, 10); }
    box(gb, .16, .2, .1, .02, K.real('paint', 0xc8352c), .3, 1.92, -.45);                                     // brake caliper
    const gn = new T.Group(); gn.position.set(0, 1.92, -1.55); gb.add(gn);
    cylZ(gn, .4, 1.2, M.gen, 0, 0, 0, 40); cylZ(gn, .43, .08, M.gen, 0, 0, .6, 40); cylZ(gn, .43, .08, M.gen, 0, 0, -.6, 40);
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; if (Math.sin(a) > .75) continue; const f = box(gn, .035, .06, 1.05, .01, M.gen, Math.cos(a) * .43, Math.sin(a) * .43, 0); f.rotation.z = a; }
    box(gn, .3, .2, .3, .03, M.gen, 0, .46, .15); hose(gn, [[.1, .5, .25], [.25, .3, .9], [.2, -1.2, 1.3], [0, -1.8, 1.4]], .04, M.cable); hose(gn, [[-.1, .5, .25], [-.25, .3, .9], [-.2, -1.2, 1.25], [-.05, -1.8, 1.35]], .04, M.cable);
    box(dt, .8, 1.0, .4, .03, M.cab, .5, .95, -2.75); const cc = K.decal('CONTROL', .4, .1, '#b9bcb8', '#1b1d22'); cc.position.set(.5, 1.2, -2.54); dt.add(cc);
    // yaw drive motors (stage 4+): hang under the nacelle, pinions mesh with the tower-top ring
    S.yawMot = new T.Group(); nc.add(S.yawMot); S.yawPins = [];
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(q => { const a = Math.atan2(q[1], q[0]), r = 1.2; const m = new T.Group(); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); S.yawMot.add(m);
      E.mesh(new T.CylinderGeometry(.17, .17, .6, 24), K.real('paint', 0x5a86ad), m, 0, -.62, 0); E.mesh(new T.CylinderGeometry(.2, .2, .26, 24), M.gbox, m, 0, -.22, 0); E.mesh(new T.CylinderGeometry(.12, .17, .1, 24), M.dark, m, 0, -.96, 0);
      for (let i = 0; i < 8; i++) { const b = i / 8 * Math.PI * 2; E.mesh(new T.BoxGeometry(.02, .38, .03), K.real('paint', 0x5a86ad), m, Math.cos(b) * .175, -.62, Math.sin(b) * .175).rotation.y = -b; }
      const p = gear(.09, 12, .12, M.steel); p.rotation.x = Math.PI / 2; p.position.y = -.2; const pg = new T.Group(); pg.position.set(-Math.cos(a) * .13, 0, -Math.sin(a) * .13); m.add(pg); pg.add(p); S.yawPins.push(pg);
      box(m, .24, .06, .24, .02, M.cast, 0, .02, 0); hose(m, [[0, -.7, 0], [.05, -.78, .05], [.1, -.7, .1]], .015, M.cable, 10); });
    // rotor: hub, spinner, three blades with pitch bearings (pitch motors stage 6+)
    const rt = S.rot = new T.Group(); rt.position.set(0, 1.3, 3.2); nc.add(rt);
    cylZ(rt, .7, .3, M.cast, 0, 0, -.45, 40); ringBolts(rt, .6, 20, -.6, .025, 'z');
    const sp = K.lathe([[.98, 0], [1.0, .35], [.95, .8], [.8, 1.3], [.56, 1.72], [.28, 2.02], [.06, 2.18], [0, 2.2]], 56); sp.rotateX(Math.PI / 2);
    E.mesh(sp, M.nac, rt, 0, 0, -.35);
    S.blades = []; S.pitchG = []; S.pitchMot = [];
    for (let i = 0; i < 3; i++) { const bg = new T.Group(); bg.rotation.z = i * Math.PI * 2 / 3; bg.position.z = .25; rt.add(bg);
      E.mesh(new T.TorusGeometry(.42, .07, 12, 40), M.cast, bg, 0, .9, 0).rotation.x = Math.PI / 2;           // pitch bearing outer ring
      ringBolts(bg, .48, 18, .92, .02);
      const pg = new T.Group(); bg.add(pg); bladeMeshes(pg); S.pitchG.push(pg); S.blades.push(bg);
      const pm = new T.Group(); bg.add(pm); E.mesh(new T.CylinderGeometry(.09, .09, .36, 20), K.real('paint', 0x3b5f7d), pm, .58, .78, .16); E.mesh(new T.CylinderGeometry(.11, .11, .16, 20), M.gbox, pm, .58, .98, .16);
      E.mesh(new T.CylinderGeometry(.07, .07, .05, 12), M.dark, pm, .58, 1.08, .16); hose(pm, [[.58, .6, .16], [.45, .5, .1], [.2, .45, 0]], .02, M.cable, 10); S.pitchMot.push(pm); }
    { const g = bladeGeo(6.6, 6.61, 1, 64), p = g.attributes.position, pts = []; for (let k = 0; k <= 64; k++) pts.push(V3(p.getX(k) * 1.06, 6.6, p.getZ(k) * 1.06));
      S.sec = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 128, .03, 8, true), E.std(0xffc21a, { emissive: 0xffa000, emissiveIntensity: .8 })); S.sec.castShadow = false; S.pitchG[0].add(S.sec); }
    S.blurD = E.mesh(new T.RingGeometry(1.0, RR, 64), M.blur, rt, 0, 0, .4); S.blurD.castShadow = false;
    // the blade that flies off (a world copy)
    S.fly = K.prop(new T.Group()); const fi = new T.Group(); fi.position.y = -6.5; S.fly.add(fi); bladeMeshes(fi); S.fly.scale.setScalar(SC);
  }
  /* stage control */
  function setT(st, o) {
    o = o || {}; S.T.visible = st >= 1; S.wp.visible = st === 0; S.pile.visible = st === 0 && !!o.pile; S.boards.forEach(b => b.visible = false);
    S.shk.rotation.set(o.shx || 0, 0, o.shz || 0);
    S.nac.rotation.y = o.yaw || 0; S.drive.visible = st >= 2 || !!o.drive; S.yawMot.visible = st >= 4; S.pitchMot.forEach(p => p.visible = st >= 6);
    S.cover.rotation.z = -(o.open || 0) * 1.25; S.cover.position.y = 1.42 + (o.open || 0) * .25;
    const sp = o.spin == null ? E.t * .8 : o.spin; S.rot.rotation.z = -sp;
    S.pitchG.forEach(p => { p.rotation.y = o.pitch || 0; p.position.y = 0; p.rotation.x = 0; p.rotation.z = 0; }); S.blades.forEach(b => b.visible = true);
    S.blurD.visible = (o.blur || 0) > 0; if (S.blurD.visible) M.blur.opacity = .22 * o.blur;
    S.bigG.rotation.z = -sp; S.pin.rotation.z = sp * 3; S.disc.rotation.z = sp * 3; S.hss.rotation.y = sp * 3;
    S.cups.rotation.y = E.t * (o.storm ? 14 : 5); S.vane.rotation.y = o.vane || 0; S.avl.visible = Math.floor(E.t * 1.2) % 2 === 0;
    S.yawPins.forEach(p => p.rotation.y = (o.yaw || 0) * 10);
    lights(o.lights == null ? st >= 2 : o.lights); S.scrE.visible = !(o.lights == null ? st >= 2 : o.lights); S.scrC.visible = !S.scrE.visible;
  }
  const wpN = v => { S.T.updateMatrixWorld(true); return S.nac.localToWorld(V3(v[0], v[1], v[2])); };
  const wpT = v => { S.T.updateMatrixWorld(true); return S.T.localToWorld(V3(v[0], v[1], v[2])); };
  const camN = (o, o2, t, t2, u, fov) => { const a = wpN(E.lerp3(o, o2, u)), b = wpN(E.lerp3(t, t2, u)); E.look(a.x, a.y, a.z, b.x, b.y, b.z, fov); };
  const HUB = () => wpN([0, 1.3, 3.4]);

  /* ---------- yard dressing: garden table + phone + charger, string lights ---------- */
  function sets() {
    const g = S.site = K.prop(new T.Group());
    const tb = new T.Group(); tb.position.set(3.6, 0, 3.4); g.add(tb);
    E.mesh(new T.CylinderGeometry(.42, .42, .025, 40), S.tm = M.tableM, tb, 0, .72, 0); E.mesh(new T.TorusGeometry(.42, .012, 8, 40), M.tableM, tb, 0, .72, 0).rotation.x = Math.PI / 2;
    E.mesh(new T.CylinderGeometry(.025, .03, .7, 14), M.tableM, tb, 0, .36, 0); [0, 1, 2].forEach(i => { const a = i * 2.09; tube(tb, [0, .08, 0], [Math.cos(a) * .3, .01, Math.sin(a) * .3], .015, M.tableM); });
    const ph = S.phone = new T.Group(); ph.position.set(.05, .742, .1); ph.rotation.y = -.3; tb.add(ph);
    box(ph, .075, .009, .155, .004, K.real('plastic', 0x1b1d22), 0, 0, 0);
    const scr = (c1, c2, txt) => { const t = E.canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#07090c'; c.fillRect(0, 0, w, h); c.strokeStyle = c1; c.lineWidth = 6; c.strokeRect(34, 80, 60, 110); c.fillRect(52, 70, 24, 10);
      c.fillStyle = c2; if (txt === '0%') c.fillRect(40, 176, 48, 8); else c.fillRect(40, 96, 48, 88); c.fillStyle = c1; c.font = '900 30px Mont'; c.textAlign = 'center'; c.fillText(txt, 64, 230); });
      const m = new T.Mesh(new T.PlaneGeometry(.068, .146), new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .9, roughness: .2 })); m.rotation.x = -Math.PI / 2; m.position.y = .0052; ph.add(m); return m; };
    S.scrE = scr('#e5322d', '#e5322d', '0%'); S.scrC = scr('#22b14c', '#22b14c', 'ON');
    hose(g, [[TX + 1.9, .05, TZ + 1.4], [2.6, .03, 0], [3.5, .03, 3.2], [3.58, .1, 3.4], [3.6, .7, 3.45], [3.66, .745, 3.55], [3.68, .748, 3.48]], .006, M.cable, 60); // charger cable
    // string lights between two posts
    S.bulbs = []; [[-6.5, 7], [6.5, 7]].forEach(p => { box(g, .09, 3.0, .09, .01, M.wood, p[0], 1.5, p[1]); E.mesh(new T.CylinderGeometry(.14, .16, .05, 16), K.real('concrete', 0x8f8a80), g, p[0], .025, p[1]); });
    const cat = []; for (let i = 0; i <= 40; i++) { const k = i / 40; cat.push([E.lp(-6.5, 6.5, k), 2.92 - Math.sin(k * Math.PI) * .55, 7]); }
    hose(g, cat, .006, M.cable, 80);
    for (let i = 1; i < 16; i++) { const k = i / 16, x = E.lp(-6.5, 6.5, k), y = 2.92 - Math.sin(k * Math.PI) * .55;
      E.mesh(new T.CylinderGeometry(.012, .012, .04, 8), M.plas, g, x, y - .03, 7); const b = E.mesh(new T.SphereGeometry(.065, 14, 10), M.bulbOff, g, x, y - .08, 7); b.scale.y = 1.3; b.castShadow = false; S.bulbs.push(b); }
    hose(g, [[TX + 2.3, .05, TZ + 1.0], [1.0, .03, 3], [6.5, .03, 6.8], [6.5, .2, 6.95]], .008, M.cable, 40);
  }
  function lights(on, k) { S.bulbs.forEach((b, i) => b.material = on && (k == null || i / S.bulbs.length < k) ? M.bulbOn : M.bulbOff); }

  /* wind streaks (thin white lines that fly along the wind and fade), rain, leaves */
  function wind(c, dir, k, spread, len) {
    S.wind.visible = k > 0; if (!k) return; const d = V3(dir[0], dir[1], dir[2]).normalize(), up = V3(0, 1, 0), side = V3().crossVectors(d, up).normalize();
    S.wind.children.forEach((m, i) => { const sd = S.wseed[i], ph = (sd[0] + E.t * (.35 + sd[1] * .25)) % 1;
      const p = V3(c[0], c[1], c[2]).addScaledVector(d, (ph - .5) * len).addScaledVector(side, (sd[2] - .5) * spread).addScaledVector(up, (sd[3] - .5) * spread * .6);
      m.position.copy(p); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d); m.scale.set(1, 1.5 + sd[1] * 2, 1); m.visible = Math.sin(ph * Math.PI) > .15; });
    M.wind.opacity = .5 * Math.min(1, k);
  }
  function rain(c, k) { S.rain.pts.visible = k > 0; if (!k) return; S.rain.set(q => { const ph = (q[0] + E.t * 1.6) % 1; return [c[0] + (q[1] - .5) * 40 - ph * 6, c[1] + 18 - ph * 22, c[2] + (q[2] - .5) * 40]; }); }
  function leaves(c, dir, k) { K.lv.pts.visible = k > 0; if (!k) return; K.leaves(q => { const ph = (q[0] + E.t * .4) % 1; return [c[0] + dir[0] * (ph - .5) * 24 + (q[1] - .5) * 10, c[1] + Math.sin(ph * 9 + q[2] * 6) * .8 + q[3] * 4, c[2] + dir[2] * (ph - .5) * 24 + (q[2] - .5) * 10]; }); }

  function build() {
    mats(); wheelPole(); turbine(); sets();
    S.wind = K.prop(new T.Group()); S.wseed = []; const wg = new T.CylinderGeometry(.012, .012, 1, 4);
    for (let i = 0; i < 46; i++) { const m = new T.Mesh(wg, M.wind); m.castShadow = false; S.wind.add(m); S.wseed.push([E.rnd(), E.rnd(), E.rnd(), E.rnd()]); }
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.rain = Pp(1500, { color: 0xcfe0ff, size: .06, opacity: .55 }); S.spark = Pp(160, { color: 0xffb340, size: .05, opacity: 1, additive: true });
    S.boltsF = K.prop(new T.Group()); for (let i = 0; i < 6; i++) E.mesh(new T.CylinderGeometry(.02, .02, .1, 8), M.steel, S.boltsF, 0, 0, 0);
    // hammer for Jacob's hand
    S.ham = new T.Group(); K.j.aR.wr.add(S.ham); S.ham.position.set(0, -.07, .02);
    tube(S.ham, [0, 0, -.06], [0, 0, .26], .013, K.real('wood', 0xc99b62, { repeat: [1, .2] })); box(S.ham, .03, .03, .12, .008, M.dark, 0, .0, .29).rotation.y = Math.PI / 2;
    S.ham.traverse(m => m.userData.noOutline = true);
  }
  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }

  /* ---------- shots ---------- */
  const st0 = (o) => { setT(0, o || {}); S.site.visible = true; };
  const beats = [
    [ // 0 Your friend Jacob wants free electricity.
      (E, u, s) => { st0({ pile: true }); S.wheel.rotation.set(0, 0, 0);
        K.walk(K.j, [PX - 2.4, PZ + 2.8], [PX - .9, PZ + 1.2], s, { speed: 1.3, faceTo: Math.PI * .85, face: 'happy' });
        E.move([PX - 1.5, 1.7, PZ + 7.8], [PX - 1.1, 1.65, PZ + 7.2], [PX - 1.2, 1.5, PZ], [PX - 1.0, 1.6, PZ], E.smooth(u), 46); },
      // He nails three flat boards to a bike wheel on a pole.
      (E, u, s) => { st0({}); S.wheel.rotation.set(0, 0, 0); const j = K.jacob(PX - .55, PZ + .95, Math.PI * .82, 'stand', 'calm', E.t); S.ham.visible = true;
        const hit = Math.abs(Math.sin(s * 5.5)); j.aR.sh.rotation.set(-2.2 + hit * .9, 0, -.1); j.aR.el.rotation.x = -.7 + hit * .4; j.aL.sh.rotation.set(-1.4, 0, .2); j.aL.el.rotation.x = -.4;
        for (let i = 0; i < 3; i++) { const k = E.easeOutBack(E.cl((s - i * .8) / .45, 0, 1)); if (k > 0) boardPose(i, 0, Math.max(.001, k)); }
        if (Math.sin(s * 5.5) < -.9) E.shake = .03;
        E.move([PX + 1.2, 2.3, PZ + 3.2], [PX + 1.0, 2.25, PZ + 3.0], [PX - .1, 2.2, PZ], [PX - .1, 2.25, PZ], E.smooth(u), 44); },
      // Boom, he has a wind turbine.
      (E, u, s) => { st0({}); const r = s * .35; S.wheel.rotation.z = r; for (let i = 0; i < 3; i++) boardPose(i, r, 1);
        const j = K.jacob(PX + 1.0, PZ + 1.2, -.35, 'stand', 'happy', E.t); j.aR.sh.rotation.set(0, 0, -2.6); j.aL.sh.rotation.set(0, 0, .25);
        E.move([PX + .4, .9, PZ + 5.4], [PX + .5, .85, PZ + 5.0], [PX, 2.2, PZ], [PX, 2.2, PZ], E.smooth(u), 50); },
      // The wind blows... and the boards just wobble and snap off.
      (E, u, s) => { st0({}); const ts = W(0, 'snap'), k = E.cl((E.t - W(0, 'blows')) / 1.5, 0, 1), r = (E.t - W(0, 'blows')) * 1.1 * k;
        S.wheel.rotation.set(0, Math.sin(E.t * 9) * .09 * k, r); for (let i = 0; i < 3; i++) boardPose(i, Math.min(r, (ts - W(0, 'blows')) * 1.1), 1, ts, k);
        wind([PX, 2.4, PZ], [0, 0, -1], 1, 6, 14); const j = K.jacob(PX + 1.5, PZ + 1.7, -.5, 'stand', E.t > ts ? 'shock' : 'calm', E.t);
        if (E.t > ts + .25 && E.t < ts + .6) E.shake = .06;
        E.move([PX + 2.6, 1.9, PZ + 6.4], [PX + 2.4, 1.8, PZ + 6.0], [PX, 1.5, PZ], [PX, 1.4, PZ], E.smooth(u), 52); },
      // Jacob. Come on, bro.
      (E, u, s) => { st0({}); S.wheel.rotation.set(0, 0, 1.2); for (let i = 0; i < 3; i++) boardPose(i, 1.0, 1, -10);
        const j = K.jacob(PX + 1.1, PZ + 1.5, -.25, 'stand', 'tired', E.t); j.head.rotation.x = .15; j.aR.sh.rotation.set(-.3, 0, -.2); j.aL.sh.rotation.set(-.3, 0, .2);
        const h = K.j.head.getWorldPosition(V3()); E.move([h.x - .3, h.y + .05, h.z + 2.3], [h.x - .25, h.y + .02, h.z + 2.0], [h.x, h.y - .2, h.z], [h.x, h.y - .22, h.z], E.smooth(u), 40); }
    ],
    [ // 1 So he builds long, curved blades,
      (E, u, s) => { setT(1, { spin: .25 }); S.site.visible = true;
        S.blades.forEach((b, i) => { const k = E.easeOutBack(E.cl((s - .3 - i * .55) / .9, 0, 1), 1.1); S.pitchG[i].position.y = (1 - k) * 14; S.pitchG[i].visible = k > 0; });
        const j = K.jacob(TX + 3.2, TZ + 6.0, Math.PI + .5, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-2.6, 0, -.1);
        E.move([TX + 8, 3.0, TZ + 30], [TX + 7, 3.4, TZ + 28], [TX, 12, TZ], [TX, 12.5, TZ], E.smooth(u), 50); },
      // thick at the front and thin at the back.
      (E, u, s) => { setT(1, { spin: Math.PI / 2 }); S.site.visible = true;
        camN([5.0, 4.4, 11.5], [9.0, 4.2, 11.3], [5.5, 1.2, 3.45], [9.5, 1.2, 3.45], E.smooth(u), 46); },
      // This is an airfoil, shaped like an airplane wing.
      (E, u, s) => { setT(1, { spin: Math.PI / 2 }); S.site.visible = true; S.sec.visible = true; S.sec.material.emissiveIntensity = .6 + .4 * Math.sin(E.t * 5);
        camN([12.2, 2.1, 4.9], [12.0, 2.0, 4.7], [6.6, 1.3, 3.45], [6.6, 1.3, 3.45], E.smooth(u), 40); },
      // The wind lifts each blade around, so it spins.
      (E, u, s) => { setT(1, { spin: s * s * .12 + .25 }); S.site.visible = true; wind(wpN([0, 1.3, 9]).toArray(), [0, 0, -1], 1, 14, 18);
        const j = K.jacob(TX + 2.6, TZ + 5.6, Math.PI + .3, 'stand', 'happy', E.t);
        E.move([TX - 7, 4.0, TZ + 30], [TX - 6, 4.3, TZ + 29], [TX, 11.5, TZ], [TX, 11.5, TZ], E.smooth(u), 50); }
    ],
    [ // 2 But the blades turn slowly,
      (E, u, s) => { setT(1, { spin: E.t * .45 }); S.site.visible = true; const j = K.jacob(TX + 1.6, TZ + 5.2, Math.PI + .2, 'stand', 'calm', E.t); j.head.rotation.x = -.5;
        E.move([TX + 4.8, 1.3, TZ + 10.5], [TX + 4.5, 1.2, TZ + 10.0], [TX, 13, TZ + 1], [TX, 13.5, TZ + 1], E.smooth(u), 52); },
      // and his phone charger gets nothing.
      (E, u, s) => { setT(1, { spin: E.t * .45 }); S.site.visible = true;
        E.move([3.95, 1.25, 4.05], [3.9, 1.15, 3.95], [3.65, .74, 3.5], [3.65, .74, 3.5], E.smooth(u), 40); },
      // That's an L.
      (E, u, s) => { setT(1, { spin: E.t * .45 }); S.site.visible = true; const j = K.jacob(3.0, 3.9, .7, 'stand', 'tired', E.t); j.head.rotation.x = .25;
        const h = K.j.head.getWorldPosition(V3()); E.move([h.x + 1.0, h.y + .1, h.z + 2.1], [h.x + .9, h.y + .05, h.z + 1.9], [h.x + .2, h.y - .35, h.z], [h.x + .2, h.y - .35, h.z], E.smooth(u), 42); }
    ],
    [ // 3 So he adds a box of gears that turns the slow spin into a fast one
      (E, u, s) => { const op = E.smooth(E.cl(s / .9, 0, 1)); setT(2, { spin: E.t * .45, open: op, lights: false }); S.site.visible = true;
        const k = E.cl((s - .9) / 1.2, 0, 1); S.gbox.position.y = (1 - E.easeOutBack(k, 1.2)) * 4.5; S.gbox.visible = k > 0;
        if (k >= 1 && s < 2.6) { E.shake = .05; const p = wpN([0, 1.0, .55]); S.spark.pts.visible = true; S.spark.set(q => { const ph = (q[0] + E.t * 2) % 1, a = q[1] * 6.283; return [p.x + Math.cos(a) * ph * .6, p.y + ph * .3 - ph * ph * .7, p.z + Math.sin(a) * ph * .6]; }); }
        camN([-5.2, 5.2, 3.6], [-4.8, 5.0, 3.0], [0, 1.2, .2], [0, 1.3, .2], E.smooth(u), 48); },
      // for the generator. (slow gear, fast pinion)
      (E, u, s) => { setT(2, { spin: E.t * .5, open: 1, lights: false }); S.site.visible = true;
        camN([-1.9, 2.5, 2.6], [-1.8, 2.45, 2.4], [0, 1.6, 1.15], [0, 1.6, 1.1], E.smooth(u), 44); },
      // This is a gearbox.
      (E, u, s) => { setT(2, { spin: E.t * .5, open: 1, lights: false }); S.site.visible = true;
        camN([-2.3, 3.1, 1.6], [-2.1, 3.0, 1.3], [-.5, 1.5, .4], [-.5, 1.5, .3], E.smooth(u), 46); },
      // Now the lights come on.
      (E, u, s) => { const k = E.cl(s / 1.0, 0, 1); setT(2, { spin: E.t * .5 }); lights(true, k); S.site.visible = true; S.scrE.visible = k < .5; S.scrC.visible = k >= .5;
        const j = K.jacob(1.6, 6.0, .3, 'stand', 'happy', E.t); j.aR.sh.rotation.set(0, 0, -2.6); j.aL.sh.rotation.set(0, 0, 2.6);
        E.move([.8, 1.6, 13.5], [.6, 1.7, 13.0], [0, 3.4, 4], [0, 3.6, 4], E.smooth(u), 52); }
    ],
    [ // 4 But the wind changes direction,
      (E, u, s) => { const k = E.smooth(E.cl(s / 1.2, 0, 1)); setT(2, { spin: 2 + E.t * .5 * (1 - k) + 0, vane: k * Math.PI / 2 }); S.site.visible = true;
        wind(wpN([10, 1.3, 1]).toArray(), [-1, 0, 0], 1, 14, 24); leaves([0, 1, 2], [-1, 0, 0], 1);
        const j = K.jacob(2.2, 5.4, Math.PI + .4, 'stand', 'calm', E.t); j.head.rotation.y = .6;
        E.move([-10, 5, 26], [-9.5, 5.4, 25], [0, 11, -4], [0, 11.5, -4], E.smooth(u), 52); },
      // and the blades sit sideways.
      (E, u, s) => { setT(2, { spin: 2.05, vane: Math.PI / 2 }); S.site.visible = true; wind(wpN([6, 1.3, 1]).toArray(), [-1, 0, 0], 1, 16, 24);
        const j = K.jacob(2.0, 5.0, Math.PI - .4, 'stand', 'tired', E.t); j.aR.sh.rotation.set(-2.7, 0, -.3); j.aR.el.rotation.x = -1.6;
        E.move([14, 26, 16], [13, 25.5, 15], [0, 15, -4], [0, 15, -4], E.smooth(u), 52); }
    ],
    [ // 5 So he adds a motor up top
      (E, u, s) => { setT(4, { spin: 2.05, vane: Math.PI / 2 }); S.site.visible = true;
        const k = E.easeOutBack(E.cl((s - .2) / 1.0, 0, 1), 1.2); S.yawMot.position.y = -(1 - k) * 1.8; S.yawMot.visible = k > 0;
        if (k > .95 && s < 1.6) E.shake = .04;
        camN([-3.8, -1.9, 2.6], [-3.6, -1.8, 2.4], [-.3, -.3, .3], [-.3, -.3, .3], E.smooth(u), 50); },
      // that turns the whole head to face the wind.
      (E, u, s) => { const y = E.smooth(E.cl((s - .2) / 2.0, 0, 1)) * Math.PI / 2; setT(4, { spin: 2.05 + E.cl(s - 1.6, 0, 9) * E.cl(s - 1.6, 0, 9) * .25, yaw: y, vane: Math.PI / 2 - y }); S.site.visible = true;
        wind(wpN([0, 1.3, 9]).toArray().map((v, i) => i === 0 ? 14 : v), [-1, 0, 0], 1, 14, 22);
        E.move([18, 10, 22], [17, 10.5, 21], [0, 16, -4], [0, 16, -4], E.smooth(u), 52); },
      // This is a yaw drive.
      (E, u, s) => { const y = Math.PI / 2 - .15 + E.smooth(u) * .15; setT(4, { spin: E.t * .6, yaw: y }); S.site.visible = true;
        S.T.updateMatrixWorld(true); const a = S.yawRing.localToWorld(V3(-3.4, -1.7, 3.0)), b = S.yawRing.localToWorld(V3(-.3, -.1, .3)), a2 = S.yawRing.localToWorld(V3(-3.2, -1.6, 2.8));
        E.move(a.toArray(), a2.toArray(), b.toArray(), b.toArray(), E.smooth(u), 50); }
    ],
    [ // 6 But a storm hits,
      (E, u, s) => { E.tint = [.5, .55, .68]; setT(4, { spin: E.t * .6 + s * s * .8, yaw: Math.PI / 2, storm: true }); S.site.visible = true;
        rain([2, 0, 4], 1); wind([8, 8, 2], [-1, -.1, 0], 1, 20, 30); leaves([0, 1, 2], [-1, 0, 0], 1);
        const j = K.jacob(2.6, 5.0, .4, 'stand', 'scared', E.t);
        E.move([10, 4.5, 30], [9.5, 4.8, 29], [0, 11, -4], [0, 11.2, -4], E.smooth(u), 52); },
      // the blades spin way too fast, and the whole tower shakes.
      (E, u, s) => { E.tint = [.5, .55, .68]; const sh = Math.sin(E.t * 17) * .006 + Math.sin(E.t * 11.3) * .004; setT(4, { spin: E.t * 9, yaw: Math.PI / 2, storm: true, blur: 1, shz: sh, shx: sh * .7 }); S.site.visible = true;
        rain(HUB().toArray().map((v, i) => i === 1 ? v - 14 : v), 1); wind(HUB().toArray(), [-1, 0, 0], 1, 14, 26); E.shake = .05;
        camN([7.5, 4.2, 14], [7, 4.4, 13], [0, 1.2, 2.8], [0, 1.2, 2.8], E.smooth(u), 52); },
      // It's giving washing machine.
      (E, u, s) => { E.tint = [.5, .55, .68]; const sh = Math.sin(E.t * 17) * .008 + Math.sin(E.t * 11.3) * .005; setT(4, { spin: E.t * 9, yaw: Math.PI / 2, storm: true, blur: 1, shz: sh, shx: sh * .7 }); S.site.visible = true;
        rain([TX, 0, TZ + 4], 1); leaves([0, 1, 0], [-1, 0, 0], 1); E.shake = .08;
        const j = K.jacob(TX + .55, TZ + 2.05, Math.PI * .95, 'stand', 'scared', E.t, .27); j.aR.sh.rotation.set(-1.4, 0, -.5); j.aL.sh.rotation.set(-1.4, 0, .5);
        E.move([TX + 3.4, 1.0, TZ + 7.2], [TX + 3.1, .95, TZ + 6.8], [TX, 3.4, TZ], [TX, 3.8, TZ], E.smooth(u), 54); }
    ],
    [ // 7 So he lets each blade twist on its base,
      (E, u, s) => { E.tint = [.72, .76, .86]; const k = E.easeOutBack(E.cl(s / .7, 0, 1)); setT(6, { spin: 1.0 + s * .9, yaw: Math.PI / 2, storm: true, pitch: -E.smooth(E.cl((s - .8) / 1.6, 0, 1)) * 1.35 });
        S.pitchMot.forEach(p => p.position.x = (1 - k) * 1.2); S.site.visible = true; rain(HUB().toArray().map((v, i) => i === 1 ? v - 14 : v), .6);
        camN([4.0, 4.6, 6.8], [3.7, 4.4, 6.5], [0, 2.3, 3.4], [0, 2.4, 3.4], E.smooth(u), 48); },
      // turning its edge into the wind to slow down.
      (E, u, s) => { E.tint = [.76, .8, .88]; const r = 3.2, tau = 1.6; setT(6, { spin: 3.2 + r * tau * (1 - Math.exp(-s / tau)), yaw: Math.PI / 2, pitch: -1.35 }); S.site.visible = true;
        wind(wpN([0, 1.3, 10]).toArray(), [-1, 0, 0], .8, 14, 22);
        camN([-7, 6, 13], [-6.5, 6.2, 12.4], [0, 1.3, 3], [0, 1.3, 3], E.smooth(u), 52); },
      // This is pitch control.
      (E, u, s) => { setT(6, { spin: 8.4 + .3 * s, yaw: Math.PI / 2, pitch: -1.35 }); S.site.visible = true;
        const j = K.jacob(4.0, 4.2, -.6, 'stand', 'happy', E.t);
        E.move([12, 3.5, 14.5], [11.5, 3.7, 14], [1, 11, -4], [1, 11.4, -4], E.smooth(u), 52); },
      // But one blade wasn't bolted tight,
      (E, u, s) => { setT(6, { spin: 9.1, yaw: Math.PI / 2, pitch: -1.35 }); S.site.visible = true; const w = s > .6 ? Math.sin(E.t * 26) * .03 * E.cl(s - .6, 0, 1) : 0;
        const pg = S.pitchG[0]; pg.position.y = E.cl(s - .8, 0, 2) * .06; pg.rotation.x = w; pg.rotation.z = w * .6;
        S.boltsF.visible = s > 1.1; S.boltsF.children.forEach((b, i) => { const p0 = S.blades[0].localToWorld(V3(Math.cos(i) * .33 * 1, 1.05, Math.sin(i) * .33)), dt = s - 1.1 - i * .15;
          b.visible = dt > 0; b.position.set(p0.x + dt * .4 * Math.cos(i), p0.y - 4.9 * dt * dt, p0.z + dt * .4 * Math.sin(i)); b.rotation.set(dt * 9, dt * 5, 0); });
        const r = S.blades[0]; S.T.updateMatrixWorld(true); const c = r.localToWorld(V3(0, 1.0, 0)), cam = r.localToWorld(V3(3.6, 3.4, 3.8));
        E.look(cam.x, cam.y, cam.z, c.x, c.y, c.z, 48); },
      // and it flies straight into your neighbor's pool.
      (E, u, s) => { const tf = W(7, 'flies') - .1, tp = W(7, 'pool') - .05; setT(6, { spin: 9.1 + Math.max(0, E.t - tf) * .4, yaw: Math.PI / 2, pitch: -1.35 }); S.site.visible = true;
        const fl = E.t > tf; S.pitchG[0].visible = !fl; S.fly.visible = fl;
        if (fl) { S.T.updateMatrixWorld(true); S.rot.rotation.z = -9.1; S.T.updateMatrixWorld(true);
          const p0 = S.pitchG[0].localToWorld(V3(0, 6.5, 0)), q0 = S.pitchG[0].getWorldQuaternion(new T.Quaternion()), Tt = tp - tf, t = Math.min(E.t - tf, Tt);
          S.rot.rotation.z = -(9.1 + Math.max(0, E.t - tf) * .4);
          const end = V3(K.POOL[0] - 1.2, .45, K.POOL[2] + .4), vy = (end.y - p0.y + 4.905 * Tt * Tt) / Tt;
          S.fly.position.set(E.lp(p0.x, end.x, t / Tt), p0.y + vy * t - 4.905 * t * t, E.lp(p0.z, end.z, t / Tt));
          S.fly.quaternion.copy(q0); S.fly.rotateX(t * 1.4); S.fly.rotateZ(-t * 1.6);
          if (E.t > tp) { S.fly.position.y = .45 - E.cl((E.t - tp) * .6, 0, .35); } }
        if (E.t > tp) { K.splash([K.POOL[0] - 1.2, .3, K.POOL[2] + .4], E.t - tp, 2.0); if (E.t - tp < .5) E.shake = .12; }
        const j = K.jacob(5.0, 6.5, E.t > tf ? Math.PI / 2 + .3 : .2, 'stand', E.t > tf ? 'shock' : 'calm', E.t);
        E.move([-12, 11, 30], [-11.5, 10.8, 29.5], [10, 7, -2], [10.5, 6.6, -2], E.smooth(u), 52); }
    ],
    [ // 8 Great job, Jacob.
      (E, u, s) => { setT(6, { spin: E.t * .7, yaw: Math.PI / 2 - .55 }); S.site.visible = true; S.pitchG[0].visible = false; S.fly.visible = true; S.fly.position.set(K.POOL[0] - 1.2, .1, K.POOL[2] + .4); S.fly.rotation.set(Math.PI / 2, .4, .3);
        const j = K.jacob(4.2, 6.6, .25, 'wave', 'happy', E.t);
        E.move([6.0, 1.8, 12.5], [5.7, 1.9, 12.0], [3.6, 3.2, 4], [3.6, 3.4, 4], E.smooth(u), 52); },
      // You built a wind turbine. What should he build next?
      (E, u, s) => { setT(6, { spin: E.t * .7, yaw: Math.PI / 2 - .55 }); S.site.visible = true; S.pitchG[0].visible = false; S.fly.visible = true; S.fly.position.set(K.POOL[0] - 1.2, .1, K.POOL[2] + .4); S.fly.rotation.set(Math.PI / 2, .4, .3);
        const j = K.jacob(4.0, 6.5, .15, 'wave', 'happy', E.t);
        E.move([7.5, 8.0, 30.5], [8.2, 8.6, 32.0], [2.4, 10.2, -4], [2.4, 10.4, -4], E.smooth(u), 52); }
    ]
  ];
  const cuts = [['nails', 'Boom', 'blows', 'Jacob'], ['thick', 'This', 'lifts'], ['phone', "That's"], ['fast', 'This', 'Now'], ['blades'], ['turns', 'This'], ['spin', "It's"], ['turning', 'This', 'But', 'flies'], ['You']];
  const pre = () => { K.reset(); [S.rain, S.spark].forEach(p => p.pts.visible = false); S.wind.visible = false; S.site.visible = false; S.ham.visible = false; S.boltsF.visible = false; S.sec.visible = false;
    S.gbox.position.y = 0; S.gbox.visible = true; S.yawMot.position.y = 0; S.pitchG.forEach(p => { p.visible = true; p.position.y = 0; }); S.pitchMot.forEach(p => p.position.x = 0); S.fly.visible = false; };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  // hero stills (model check): full turbine, nacelle/hub/blade roots, gearbox cutaway, Jacob's face
  const heroShots = [
    (E_, u, s) => { pre(); setT(6, { spin: .35 }); S.site.visible = true; K.jacob(2.6, 3.6, .3, 'stand', 'happy', E.t); E.look(7, 7, 30, 0, 12, -4, 50); },
    (E_, u, s) => { pre(); setT(6, { spin: .35 }); S.site.visible = true; camN([7.5, 3.6, 10.5], [7.5, 3.6, 10.5], [0, 1.0, 1.4], [0, 1.0, 1.4], 0, 50); },
    (E_, u, s) => { pre(); setT(6, { spin: .35, open: 1 }); S.site.visible = true; camN([-3.4, 3.4, 1.8], [-3.4, 3.4, 1.8], [0, 1.4, .3], [0, 1.4, .3], 0, 50); },
    (E_, u, s) => { pre(); setT(6, {}); S.site.visible = true; K.jacob(0, 3, 0, 'stand', 'happy', E.t); E.look(0, 1.62, 4.1, 0, 1.6, 3, 22); },
  ];
  return { setup, beats, cuts, heroShots };
})();
