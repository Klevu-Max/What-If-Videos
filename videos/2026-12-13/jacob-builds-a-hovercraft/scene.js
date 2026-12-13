/* Jacob builds a hovercraft (build format). A small one/two-seat recreational hovercraft in your backyard.
   Real reference (small recreational craft, e.g. Universal Hovercraft / Hovpod / Renegade class): hull ~4.0 m long x ~1.9 m wide,
   hull side ~0.35 m deep with a rounded bow and flat deck, black neoprene bag skirt with finger segments ~0.4 m deep, a ~0.6 m lift
   fan in a round duct in the front deck blowing down into the cushion, a ~1.05 m thrust fan in a ring duct at the stern with a
   wire guard on the intake side, 3 vertical rudder vanes in the fan's slipstream linked to the handlebar, padded bench seat,
   small engine behind the seat driving the fan with a belt, rub strake, grab rails, navigation lights.
   Craft frame: bow +z, hull bottom at y = 0 (hovering: craft y ~0.44, skirt fingers just clear the grass).
   Stages: 0 plywood sheet + taped leaf blower, 1 hull + lift fan (no skirt), 2 + skirt, 3 + thrust fan duct + engine, 4 + rudders. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const DECK = .38, HOV = .44, REST = .3;          // deck height above the hull bottom, hover and resting craft heights
  const C0 = [0, 3.2], H0 = Math.PI / 2;           // build spot on your lawn, bow toward +x

  /* ---------- helpers ---------- */
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 14), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const hose = (g, pts, r, mat, closed) => E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2])), !!closed), 120, r, 10, !!closed), mat, g, 0, 0, 0);
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);

  /* hull outline in the craft's x/z plane (bow +z), as a list of points; shapes use y = -z */
  function outlinePath() {
    const p = new T.Path(); const P = (x, z) => [x, -z];
    p.moveTo(...P(-.7, -2)); p.lineTo(...P(.7, -2)); p.quadraticCurveTo(...P(.95, -2), ...P(.95, -1.75)); p.lineTo(...P(.95, .8));
    p.bezierCurveTo(...P(.95, 1.55), ...P(.55, 2.0), ...P(0, 2.0)); p.bezierCurveTo(...P(-.55, 2.0), ...P(-.95, 1.55), ...P(-.95, .8));
    p.lineTo(...P(-.95, -1.75)); p.quadraticCurveTo(...P(-.95, -2), ...P(-.7, -2)); return p; }
  let OUT;   // [{x, z, nx, nz}] evenly spaced outline points with outward normals
  function outline() { const pts = outlinePath().getSpacedPoints(160); pts.pop(); const n = pts.length;
    OUT = pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; let tx = b.x - a.x, tz = -(b.y - a.y), L = Math.hypot(tx, tz); tx /= L; tz /= L;
      let nx = tz, nz = -tx; if (nx * p.x + nz * (-p.y) < 0) { nx = -nx; nz = -nz; } return { x: p.x, z: -p.y, nx, nz, tx, tz }; }); }
  const offPts = d => OUT.map(o => [o.x + o.nx * d, o.z + o.nz * d]);
  function shapeFrom(pts) { const s = new T.Shape(); s.moveTo(pts[0][0], -pts[0][1]); pts.slice(1).forEach(p => s.lineTo(p[0], -p[1])); s.closePath(); return s; }
  const ext = (shape, depth, bev) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: !!bev, bevelSize: bev || 0, bevelThickness: bev || 0, bevelSegments: 3, curveSegments: 48 });
    g.rotateX(-Math.PI / 2); g.translate(0, bev || 0, 0); return g; };

  /* ---------- materials ---------- */
  let M;
  function mats() {
    M = {
      hull: K.real('paint', 0xdedcd5, { dirt: .25, repeat: [1, 1] }),          // white gelcoat
      blue: K.real('paint', 0x1d4f8c, { dirt: .15, repeat: [1, 1] }),          // deep metallic blue accent
      blueC: K.real('paint', 0x1d4f8c, { repeat: [1, 1] }),
      grey: K.real('plastic', 0x3a3e44, { repeat: [2, 2] }),
      dark: K.real('metal', 0x2b2e33, { repeat: [1, 1] }),
      alu: K.real('metal', 0xaab1b8, { dirt: .2 }),
      chrome: K.real('chrome', 0xe9edf1),
      rub: K.real('rubber', 0x1b1c1f, { repeat: [10, 1], dirt: .3 }),
      skirt: K.real('rubber', 0x202226, { repeat: [24, 1.5], dirt: .35 }),
      finger: K.real('rubber', 0x26282c, { repeat: [1, 1], dirt: .4 }),
      nonslip: K.real('rubber', 0x55595f, { repeat: [6, 6] }),
      seat: K.real('leather', 0x2a2c30, { repeat: [2, 2] }),
      blade: K.real('carbon', 0x15171a, { repeat: [2, 2] }),
      wood: K.real('wood', 0xcfa46c, { repeat: [2, 1], dirt: .2 }),
      orange: K.real('plastic', 0xd9601e, { repeat: [1, 1], dirt: .2 }),
      tape: K.real('fabric', 0x9aa0a6, { repeat: [2, 1] }),
      red: E.std(0xff3020, { emissive: 0xc01000, emissiveIntensity: .6, roughness: .2 }),
      green: E.std(0x20e060, { emissive: 0x00a030, emissiveIntensity: .6, roughness: .2 }),
      white: E.std(0xfff6dc, { emissive: 0xffe6a0, emissiveIntensity: .5, roughness: .2 }),
      gauge: E.std(0x101214, { roughness: .15, metalness: .3 }),
      fence: E.std(0xeee3cd, { roughness: .75 }),
    };
  }

  /* ---------- stage 0: plywood sheet with a leaf blower taped on ---------- */
  function board() {
    const g = S.board = K.prop(new T.Group()); const inn = S.boardIn = new T.Group(); g.add(inn);
    box(inn, 2.44, .018, 1.22, .004, M.wood, 0, .009, 0);                                 // full 8x4 ft plywood sheet
    [-1, 1].forEach(s => box(inn, 2.44, .012, .006, .002, K.real('wood', 0xb88a52), 0, .009, s * .613));   // ply edge lines
    const bl = S.blower = new T.Group(); bl.position.set(.25, .02, 0); bl.rotation.y = .55; inn.add(bl);
    box(bl, .38, .26, .24, .05, M.orange, 0, .14, 0);                                       // engine housing
    const vol = E.mesh(new T.CylinderGeometry(.15, .15, .14, 32), K.real('plastic', 0x4a4d52), bl, .2, .15, 0); vol.rotation.x = Math.PI / 2;   // fan volute
    E.mesh(new T.TorusGeometry(.12, .018, 10, 24, Math.PI), K.real('plastic', 0x2a2c30), bl, -.02, .27, 0);                         // handle
    const nz = E.mesh(new T.CylinderGeometry(.04, .055, .8, 24), K.real('plastic', 0x5b5f65), bl, .58, .1, 0); nz.rotation.z = Math.PI / 2 - .08; // nozzle tube
    E.mesh(new T.TorusGeometry(.042, .008, 8, 20), K.real('plastic', 0x2a2c30), bl, .98, .07, 0).rotation.y = Math.PI / 2;
    E.mesh(new T.CylinderGeometry(.07, .07, .1, 20), K.real('plastic', 0xe9e2c8, { transparent: true, opacity: .8 }), bl, -.12, .12, .13).rotation.x = Math.PI / 2; // fuel tank
    E.mesh(new T.CylinderGeometry(.03, .03, .04, 12), M.dark, bl, -.12, .12, .19).rotation.x = Math.PI / 2;
    const dc = K.decal('BLAST 450', .22, .05, '#d9601e', '#1b1d22'); dc.position.set(0, .15, .121); bl.add(dc);
    [-.12, .08, .3, .5].forEach((x, i) => box(bl, .05, .012, .5, .004, M.tape, x, .01 + (i < 2 ? .25 : .07), 0));   // duct tape straps
    S.tapes = []; for (let i = 0; i < 5; i++) { const t = box(inn, .06, .01, .45, .003, M.tape, -.2 + i * .16, .022, .28 * (i % 2 ? 1 : -1)); t.rotation.y = .5; S.tapes.push(t); }
  }

  /* ---------- the hovercraft ---------- */
  function hull(g) {
    const hs = shapeFrom(offPts(0)); const hole = new T.Path(); hole.absarc(0, -1.2, .34, 0, Math.PI * 2, true); hs.holes.push(hole);
    E.mesh(ext(hs, DECK - .08, .04), M.hull, g, 0, 0, 0);                                                         // hull (fibreglass)
    { const bs = shapeFrom(offPts(.042)), bh = new T.Path(); bh.absarc(0, -1.2, .34, 0, Math.PI * 2, true); bs.holes.push(bh); E.mesh(ext(bs, .13, 0), M.blue, g, 0, .1, 0); }   // blue accent band
    // bow storage hatch: seam lines, hinges, latch
    [[-.45, .62, .45, .62], [.45, .62, .45, .82], [-.45, .62, -.45, .82]].forEach(q => K.panelLine(g, [q[0], DECK + .002, q[1]], [q[2], DECK + .002, q[3]]));
    [[-.75, 1.62], [.75, 1.62]].forEach(q => { box(g, .16, .03, .05, .01, M.alu, q[0], DECK + .015, q[1]); K.bolts(g, [[q[0] - .05, DECK + .03, q[1]], [q[0] + .05, DECK + .03, q[1]]], .008); });   // mooring cleats
    hose(g, offPts(.06).map(p => [p[0], .31, p[1]]), .035, M.rub, true);                                        // rub strake
    // deck details: non-slip cockpit floor, cockpit coaming
    E.mesh(K.bevelBox(1.5, .012, 1.25, .004), M.nonslip, g, 0, DECK + .006, -.15);
    E.mesh(new T.RingGeometry(.4, .62, 48), M.nonslip, g, 0, DECK + .004, 1.2).rotation.x = -Math.PI / 2;   // non-slip pad around the lift duct
    // lift fan: duct lip, fan, guard
    const lf = S.liftFan = new T.Group(); lf.position.set(0, 0, 1.2); g.add(lf);
    E.mesh(new T.TorusGeometry(.345, .03, 12, 48), M.grey, lf, 0, DECK, 0).rotation.x = Math.PI / 2;
    E.mesh(new T.CylinderGeometry(.34, .34, DECK - .02, 40, 1, true), Object.assign(K.real('plastic', 0x2a2c30), { side: T.BackSide }), lf, 0, DECK / 2, 0);
    S.liftRot = new T.Group(); S.liftRot.position.y = .2; lf.add(S.liftRot);
    E.mesh(new T.CylinderGeometry(.07, .07, .08, 24), M.alu, S.liftRot, 0, 0, 0);
    E.mesh(new T.ConeGeometry(.07, .07, 24), M.alu, S.liftRot, 0, .075, 0);
    for (let i = 0; i < 8; i++) { const a = new T.Group(); a.rotation.y = i / 8 * Math.PI * 2; S.liftRot.add(a); const b = box(a, .26, .012, .09, .004, M.blade, .19, 0, 0); b.rotation.x = .38; }
    E.mesh(new T.CylinderGeometry(.06, .08, .1, 20), M.dark, lf, 0, .1, 0);                                     // fan motor
    E.mesh(new T.CircleGeometry(.34, 40), K.real("plastic", 0x1e2024), lf, 0, .025, 0).rotation.x = -Math.PI / 2;   // plenum floor
    const gw = M.chrome; [.24, .13].forEach(r => E.mesh(new T.TorusGeometry(r, .006, 6, 40), gw, lf, 0, DECK + .02, 0).rotation.x = Math.PI / 2);
    for (let i = 0; i < 6; i++) { const s = E.mesh(new T.CylinderGeometry(.006, .006, .68, 6), gw, lf, 0, DECK + .02, 0); s.rotation.set(Math.PI / 2, 0, i / 6 * Math.PI); }
    // console + handlebar + gauges
    { const cp = new T.Shape(); cp.moveTo(.4, 0); cp.lineTo(.74, 0); cp.lineTo(.74, .14); cp.quadraticCurveTo(.72, .3, .5, .4); cp.lineTo(.4, .4); cp.lineTo(.4, 0);
      const cg = new T.ExtrudeGeometry(cp, { depth: 1.0, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 16 }); cg.translate(0, 0, -.5); cg.rotateY(-Math.PI / 2);
      E.mesh(cg, M.hull, g, 0, DECK, 0); const cg2 = cg.clone(); E.mesh(cg2, M.blue, g, 0, DECK + .03, 0).scale.set(1.01, .2, 1.0); }   // sloped dash console
    [-.18, .18].forEach(x => { const ga = E.mesh(new T.CylinderGeometry(.055, .055, .02, 28), M.gauge, g, x, DECK + .38, .5); ga.rotation.x = -.35;
      E.mesh(new T.TorusGeometry(.056, .008, 8, 28), M.chrome, g, x, DECK + .385, .5).rotation.x = Math.PI / 2 - .35; });
    E.mesh(new T.CylinderGeometry(.018, .018, .03, 12), M.chrome, g, 0, DECK + .39, .52);                         // key switch
    const reg = K.decal('JH-2213', .42, .09, '#f2f0ea', '#1b1d22'); reg.position.set(0, DECK + .08, .768); g.add(reg);
    tube(g, [0, DECK + .38, .48], [0, DECK + .58, .4], .025, M.dark);                                               // handlebar stem
    S.bar = new T.Group(); S.bar.position.set(0, DECK + .6, .4); g.add(S.bar);
    tube(S.bar, [-.36, 0, 0], [.36, 0, 0], .016, M.dark); [-1, 1].forEach(s => { tube(S.bar, [s * .3, 0, 0], [s * .42, 0, 0], .024, M.rub); E.mesh(new T.SphereGeometry(.024, 12, 8), M.rub, S.bar, s * .42, 0, 0); });
    box(S.bar, .05, .025, .06, .008, M.grey, .26, .02, .04);                                                         // throttle lever
    // bench seat
    box(g, 1.1, .28, .56, .04, M.grey, 0, DECK + .14, -.27); box(g, 1.12, .12, .6, .05, M.seat, 0, DECK + .34, -.27);
    const bk = box(g, 1.1, .45, .1, .05, M.seat, 0, DECK + .62, -.6); bk.rotation.x = -.18;
    for (let i = 0; i < 3; i++) box(g, .008, .1, .6, .003, E.std(0x1a1b1e), -.37 + i * .37, DECK + .36, -.27);     // seat stitching seams
    // grab rails on stanchions along both sides
    [-1, 1].forEach(s => { tube(g, [s * .86, DECK + .14, -1.55], [s * .86, DECK + .14, .3], .016, M.chrome);
      [-1.55, -.6, .3].forEach(z => tube(g, [s * .86, DECK, z], [s * .86, DECK + .14, z], .014, M.chrome)); });
    // nav lights (red port / green starboard)
    const nl = (x, z, m) => { E.mesh(new T.BoxGeometry(.07, .05, .05), M.dark, g, x, DECK + .03, z); E.mesh(new T.SphereGeometry(.028, 14, 10), m, g, x, DECK + .06, z); };
    nl(-.62, 1.55, M.red); nl(.62, 1.55, M.green);
    E.mesh(new T.TorusGeometry(.06, .012, 8, 18), M.chrome, g, 0, .2, 2.06).rotation.y = Math.PI / 2;            // bow towing eye
    // J-HOVER on both sides of the blue band
    [-1, 1].forEach(s => { const d = K.decal('J-HOVER', .7, .1, '#1d4f8c', '#ffffff'); d.position.set(s * 1.0, .165, -.6); d.rotation.y = s * Math.PI / 2; g.add(d); });
    // bottom drain plugs + lift-cushion feed slots hinted on the side
    [-1, 1].forEach(s => K.bolts(g, [[s * .98, .3, -1.2], [s * .98, .3, .2]], .015));
  }
  function skirt(g) {
    const sk = S.skirt = new T.Group(); g.add(sk);
    hose(sk, offPts(.1).map(p => [p[0], -.15, p[1]]), .19, M.skirt, true);                                          // inflated bag
    const pts = offPts(.18), n = pts.length, fg = K.bevelBox(.11, .14, .22, .03);
    const im = new T.InstancedMesh(fg, M.finger, Math.ceil(n / 2)), mx = new T.Matrix4(), q = new T.Quaternion();
    for (let i = 0, k = 0; i < n; i += 2, k++) { const o = OUT[i]; q.setFromAxisAngle(V3(0, 1, 0), Math.atan2(o.nx, o.nz)); mx.compose(V3(pts[i][0], -.35, pts[i][1]), q, V3(1, 1, 1)); im.setMatrixAt(k, mx); }
    im.castShadow = im.receiveShadow = true; sk.add(im);
    hose(sk, offPts(.03).map(p => [p[0], -.01, p[1]]), .02, M.dark, true);                                          // skirt clamp strip
  }
  function thrust(g) {
    const t = S.thrust = new T.Group(); g.add(t); const cy = DECK + .62, cz = -1.5;
    const prof = [[.53, -.19], [.6, -.18], [.635, -.08], [.64, .06], [.6, .19], [.53, .19], [.53, -.19]];
    const dg = K.lathe(prof, 72); dg.rotateX(Math.PI / 2); E.mesh(dg, M.blueC, t, 0, cy, cz);                   // ring duct
    [-1, 1].forEach(s => { const br = box(t, .06, .4, .34, .02, M.blue, s * .45, DECK + .12, cz); br.rotation.z = s * -.55; });   // duct brackets
    tube(t, [-.55, cy + .55, cz - .05], [-.7, DECK, -1.1], .018, M.alu); tube(t, [.55, cy + .55, cz - .05], [.7, DECK, -1.1], .018, M.alu); // stays
    S.fan = new T.Group(); S.fan.position.set(0, cy, cz - .02); t.add(S.fan);
    E.mesh(new T.CylinderGeometry(.11, .11, .1, 28), M.alu, S.fan, 0, 0, 0).rotation.x = Math.PI / 2;
    E.mesh(new T.ConeGeometry(.11, .14, 28), M.alu, S.fan, 0, 0, -.12).rotation.x = -Math.PI / 2;               // spinner
    for (let i = 0; i < 6; i++) { const a = new T.Group(); a.rotation.z = i / 6 * Math.PI * 2; S.fan.add(a); const b = box(a, .085, .42, .016, .006, M.blade, 0, .31, 0); b.rotation.y = .42; }
    // intake guard (faces the driver)
    const gz = cz + .21; [.18, .34, .5].forEach(r => E.mesh(new T.TorusGeometry(r, .006, 6, 56), M.chrome, t, 0, cy, gz));
    E.mesh(new T.TorusGeometry(.6, .012, 8, 64), M.chrome, t, 0, cy, gz);
    for (let i = 0; i < 8; i++) { const s = E.mesh(new T.CylinderGeometry(.006, .006, 1.2, 6), M.chrome, t, 0, cy, gz); s.rotation.z = i / 8 * Math.PI; }
    // engine + belt drive
    box(t, .46, .36, .4, .04, M.dark, 0, DECK + .2, -.95);
    for (let i = 0; i < 6; i++) box(t, .5, .012, .3, .004, M.alu, 0, DECK + .3 + i * .03, -.95);                  // cylinder fins
    E.mesh(new T.CylinderGeometry(.09, .09, .12, 24), M.blueC, t, -.3, DECK + .34, -.95).rotation.z = Math.PI / 2;   // air filter
    E.mesh(new T.CylinderGeometry(.05, .05, .06, 24), M.alu, t, .26, DECK + .25, -1.05).rotation.z = Math.PI / 2;     // pulley
    tube(t, [.27, DECK + .25, -1.05], [.27, cy, cz + .06], .012, M.rub); tube(t, [.27, DECK + .25 - .05, -1.05], [.27, cy - .1, cz + .06], .012, M.rub); // belt
    E.mesh(new T.CylinderGeometry(.03, .03, .05, 12), M.dark, t, .2, DECK + .06, -1.3);                                // fuel cap
    hose(t, [[.24, DECK + .2, -.8], [.5, DECK + .3, -.7], [.62, DECK + .5, -.95], [.66, DECK + .75, -1.15]], .025, M.alu);   // exhaust
    E.mesh(new T.CylinderGeometry(.045, .045, .22, 18), M.chrome, t, .66, DECK + .8, -1.2).rotation.x = .4;           // muffler
    E.mesh(new T.SphereGeometry(.035, 14, 10), M.white, t, 0, cy + .66, cz);                                          // stern light on top of the duct
    const dd = K.decal('KEEP CLEAR', .34, .06, '#ffd23f', '#1b1d22'); dd.position.set(.45, cy + .45, gz + .01); dd.rotation.z = -.7; t.add(dd);
  }
  function rudders(g) {
    const r = S.rud = new T.Group(); g.add(r); const cy = DECK + .62; S.vanes = [];
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0, .03, .07, .028); sh.lineTo(.24, .003); sh.lineTo(.24, -.003); sh.lineTo(.07, -.028); sh.quadraticCurveTo(0, -.03, 0, 0);
    const vg = new T.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, curveSegments: 12 }); vg.rotateX(-Math.PI / 2); vg.rotateY(Math.PI / 2); vg.translate(0, -.5, 0);
    [-.36, 0, .36].forEach(x => { const v = new T.Group(); v.position.set(x, cy, -1.74); r.add(v); E.mesh(vg, K.real('plastic', 0x40444a, { dirt: .2 }), v, 0, 0, 0);
      E.mesh(new T.CylinderGeometry(.012, .012, 1.12, 8), M.alu, v, 0, 0, 0); box(v, .02, .06, .1, .005, M.alu, 0, .52, -.06); S.vanes.push(v); });
    S.link = box(r, .84, .02, .03, .005, M.alu, 0, cy + .56, -1.8);
    hose(r, [[.42, DECK + .6, .4], [.75, DECK + .3, .0], [.8, DECK + .3, -1.0], [.5, cy + .56, -1.8]], .01, M.dark);     // steering cable
  }
  function craft() {
    const g = S.C = K.prop(new T.Group()); const inn = S.Ci = new T.Group(); g.add(inn);
    hull(inn); skirt(inn); thrust(inn); rudders(inn);
    S.drv = K.makeJacob(); inn.add(S.drv.root); S.drv.root.position.set(0, DECK + .4 - .5, -.24);
  }
  let fanA = 0;
  function setC(st, o) {
    o = o || {}; const C = S.C; C.visible = true; C.position.set(o.x == null ? C0[0] : o.x, o.y == null ? (st >= 2 ? HOV : 0) : o.y, o.z == null ? C0[1] : o.z);
    C.rotation.set(0, o.h == null ? H0 : o.h, 0); S.Ci.rotation.set(o.pitch || 0, 0, o.roll || 0); S.Ci.position.set(0, 0, 0);
    S.skirt.visible = st >= 2; S.skirt.scale.set(1, o.sk == null ? 1 : o.sk, 1); S.thrust.visible = st >= 3; S.rud.visible = st >= 4;
    S.liftRot.rotation.y = o.lift == null ? E.t * 24 : o.lift; S.fan.rotation.z = o.fan == null ? (st >= 3 ? -E.t * 20 : 0) : o.fan;
    const ra = o.rud || 0; S.vanes.forEach(v => v.rotation.y = ra); S.link.position.x = Math.sin(ra) * -.14; S.bar.rotation.y = ra * .5;
    const d = S.drv; d.root.visible = o.drv !== false; d.pose('sit', E.t); d.face(o.face || 'calm', E.t);
    d.aL.sh.rotation.set(-1.05, 0, .22); d.aR.sh.rotation.set(-1.05, 0, -.22); d.aL.el.rotation.x = d.aR.el.rotation.x = -.55;
    return C; }
  const wp = v => { S.C.updateMatrixWorld(true); return S.Ci.localToWorld(V3(v[0], v[1], v[2])); };
  const camC = (o, o2, t, t2, u, fov) => { const a = wp(E.lerp3(o, o2, u)), b = wp(E.lerp3(t, t2, u)); E.look(a.x, a.y, a.z, b.x, b.y, b.z, fov); };
  const bob = (t, k) => (Math.sin(t * 2.1) * .014 + Math.sin(t * 3.7 + 1) * .007) * (k == null ? 1 : k);

  /* ---------- the fence between the yards (x = 12): break a gap between the posts at z 3.5 and 6 ---------- */
  function fenceSetup() {
    S.fim = null; S.frails = [];
    K.yardGroup.children.forEach(c => {
      if (c.isInstancedMesh && c.count > 150) { const m = new T.Matrix4(), p0 = V3(), p1 = V3(); c.getMatrixAt(0, m); p0.setFromMatrixPosition(m); c.getMatrixAt(1, m); p1.setFromMatrixPosition(m);
        if (Math.abs(p0.x - 12) < .05 && Math.abs(p1.x - 12) < .05 && p1.z < p0.z) S.fim = c; }
      if (c.isMesh && c.geometry && c.geometry.type === 'BoxGeometry' && Math.abs(c.geometry.parameters.width - 30) < .01 && c.position.x > 11.5 && c.position.x < 12.5) S.frails.push(c); });
    S.gapIdx = []; S.fmat = [];
    if (S.fim) { const m = new T.Matrix4(), p = V3(); for (let i = 0; i < S.fim.count; i++) { S.fim.getMatrixAt(i, m); p.setFromMatrixPosition(m); if (p.z > 3.6 && p.z < 5.9) { S.gapIdx.push(i); S.fmat.push(m.clone()); } } }
    const g = S.brk = K.prop(new T.Group());
    [.35, 1.25].forEach(y => { [[16, 5.95], [3.55, -14]].forEach(q => { const L = q[0] - q[1]; const r = E.mesh(new T.BoxGeometry(L, .09, .04), M.fence, g, 11.96, y, (q[0] + q[1]) / 2); r.rotation.y = Math.PI / 2; }); });
    const sh = new T.Shape(); sh.moveTo(-.045, 0); sh.lineTo(.045, 0); sh.lineTo(.045, 1.55); sh.lineTo(0, 1.68); sh.lineTo(-.045, 1.55); sh.lineTo(-.045, 0);
    const pg = new T.ExtrudeGeometry(sh, { depth: .025, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 1 }); pg.translate(0, 0, -.0125);
    S.picks = []; for (let i = 0; i < 17; i++) { const p = new T.Group(); g.add(p); const m = E.mesh(pg, M.fence, p, 0, 0, 0); m.rotation.y = Math.PI / 2; p.userData = { z: 3.62 + i * .14, a: E.R2(7, 14), dx: E.R2(.1, .9), sp: E.R2(-.5, .5), d: E.R2(0, .12) }; S.picks.push(p); }
    S.rbits = [0, 1].map(i => { const p = new T.Group(); g.add(p); const r = E.mesh(new T.BoxGeometry(2.4, .09, .04), M.fence, p, 0, 0, 0); r.rotation.y = Math.PI / 2; p.userData = { y: i ? 1.25 : .35 }; return p; });
  }
  function fence(age) {   // age < 0: intact; age >= 0 seconds since the crash
    const broken = age >= 0; S.frails.forEach(r => r.visible = !broken); S.brk.visible = broken;
    if (S.fim) { const z = new T.Matrix4().makeScale(0, 0, 0); S.gapIdx.forEach((i, k) => S.fim.setMatrixAt(i, broken ? z : S.fmat[k])); S.fim.instanceMatrix.needsUpdate = true; }
    if (!broken) return;
    S.picks.forEach(p => { const d = p.userData, t = Math.max(0, age - d.d), a = Math.min(Math.PI / 2 - .04, .5 * d.a * t * t), land = a >= Math.PI / 2 - .05;
      const slide = Math.min(1, t * 1.6); p.position.set(12 + d.dx * E.easeOut(slide), .06 + (land ? 0 : 0), d.z + d.sp * E.easeOut(slide) * .4); p.rotation.set(0, d.sp * .5, -a - (land ? E.wobble(t - 1, .06, 3, 6) : 0)); });
    S.rbits.forEach((p, i) => { const t = age, y0 = p.userData.y, y = Math.max(.03, E.fallY(t, y0 - .03, .25) + .03); p.position.set(12.3 + i * .5 + Math.min(.5, t * .6), y, 4.75 + (i ? .3 : -.2)); p.rotation.set(0, (i ? .25 : -.35) * Math.min(1, t * 2), Math.min(1, t * 2) * (i ? .2 : -.15)); });
  }

  /* ---------- particles ---------- */
  function build() {
    mats(); outline(); board(); craft(); fenceSetup();
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.air = Pp(600, { color: 0xd9cba6, size: .18, opacity: .6 }); S.grassp = Pp(260, { color: 0x4f9a3a, size: .05, opacity: 1 });
    S.jet = Pp(300, { color: 0xf2f6fa, size: .07, opacity: .45 }); S.dustp = Pp(300, { color: 0xc9b48a, size: .22, opacity: .45 });
    S.windp = Pp(480, { color: 0xffffff, size: .14, opacity: .8 });
    S.wseed = Array.from({ length: 80 }, () => [E.rnd(), E.rnd(), E.rnd(), E.rnd()]);
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.06, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
  }
  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }
  function stars(h) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(h.x + Math.cos(a) * .3, h.y + .25 + Math.sin(a * 2) * .04, h.z + Math.sin(a) * .3); m.rotation.y = E.t * 4; }); }
  // air rushing out from under the hull edge (k strength, spread metres, lift = height of the streams)
  function airOut(k, spread, lift, P, rate) { P = P || S.air; P.pts.visible = k > 0; if (!k) return; S.C.updateMatrixWorld(true); const m = S.C.matrixWorld, by = S.C.position.y;
    P.set(q => { const o = OUT[Math.floor(q[0] * OUT.length)], ph = (q[1] + E.t * (rate || 1.6)) % 1, d = .1 + ph * spread * (.5 + q[2] * .7);
      const v = V3(o.x + o.nx * d + o.tx * (q[3] - .5) * .3, 0, o.z + o.nz * d + o.tz * (q[3] - .5) * .3).applyMatrix4(m); return [v.x, .03 + ph * (1 - ph) * lift * q[3] * 4 * k, v.z]; }); }
  function jet(k) { S.jet.pts.visible = k > 0; if (!k) return; S.jet.set(q => { const ph = (q[0] + E.t * 1.8) % 1, a = q[1] * 6.283, r = .45 * Math.sqrt(q[2]) + ph * .5;
    const v = wp([Math.cos(a) * r, DECK + .62 + Math.sin(a) * r * .8 + ph * .2, -1.75 - ph * 3.5 * k]); return [v.x, v.y, v.z]; }); }
  function windLines(k) { S.windp.pts.visible = k > 0; if (!k) return; const c = S.C.position;
    S.windp.set((q, i) => { const L = Math.floor(i / 6), r = S.wseed[L], ph = (r[0] + E.t * .45) % 1; return [c.x + 8 - ph * 16 - (i % 6) * .13, .3 + r[1] * 2.4, c.z - 3.5 + r[2] * 8]; }); }
  function grassSpray(k, side) { S.grassp.pts.visible = k > 0; if (!k) return; S.C.updateMatrixWorld(true); const m = S.C.matrixWorld;
    S.grassp.set(q => { const ph = (q[0] + E.t * 1.3) % 1, z = -1.8 + q[1] * 3.6; const v = V3(side * (1.15 + ph * 1.6), 0, z - ph * .8).applyMatrix4(m); return [v.x, .05 + ph * (1 - ph) * 2.4 * q[2], v.z]; }); }

  /* ---------- motion paths ---------- */
  // beat 5: speeds off along z = 4.75 toward the fence (bow hits the pickets at x = 12)
  const RUNZ = 4.75, XHIT = 12 - 2.25;
  function runX(t, tf) { // position at time t for an impact at tf; accelerates from rest at tf - 3.2 (smooth), 5 m/s at impact
    const t0 = tf - 3.0, u = E.cl((t - t0) / 3.0, 0, 1); return XHIT - 7.5 * (1 - u * u); }
  // beat 7: through the fence gap and over the neighbor's pool
  const PATH7 = new THREE.CatmullRomCurve3([V3(4.0, 0, 4.75), V3(8.0, 0, 4.75), V3(12, 0, 4.75), V3(15.2, 0, 3.2), V3(18.2, 0, .2), V3(19.6, 0, -1.2), V3(20.2, 0, -1.6)]);
  const groundY = (x, z) => { const dx = Math.abs(x - K.POOL[0]), dz = Math.abs(z - K.POOL[2]); return Math.max(E.ss(6.2, 5.4, dx) * E.ss(4.6, 3.9, dz) * .25, E.ss(4.9, 4.2, dx) * E.ss(3.4, 2.8, dz) * .32); };

  const beats = [
    [ // 0 Your friend Jacob wants a car that floats on air. He tapes a leaf blower to a sheet of plywood.
      (E, u, s) => { S.board.visible = true; S.board.position.set(.6, 0, 3.4); S.board.rotation.y = .2; S.boardIn.rotation.set(0, 0, 0);
        const nT = Math.floor(E.cl(u * 1.6, 0, 1) * 5.99); S.tapes.forEach((t, i) => t.visible = i < nT);
        const j = K.jacob(-1.05, 3.3, Math.PI / 2, 'stand', 'happy', E.t); j.spine.rotation.x = .55; j.aR.sh.rotation.set(-1.3, 0, -.1); j.aL.sh.rotation.set(-1.2, 0, .2); j.aR.el.rotation.x = -.4 - Math.sin(E.t * 6) * .15; j.head.rotation.x = .35;
        E.move([.9, 2.8, 8.4], [.8, 2.7, 8.0], [.35, .2, 3.4], [.35, .2, 3.4], E.smooth(u), 44); },
      // Boom, he has a hovercraft.
      (E, u, s) => { S.board.visible = true; S.board.position.set(.6, 0, 3.4); S.board.rotation.y = .2; S.boardIn.rotation.set(0, 0, 0);
        const j = K.jacob(-.9, 3.9, .5, 'stand', 'happy', E.t); j.aR.sh.rotation.set(0, 0, -2.5); j.aL.sh.rotation.set(0, 0, .3);
        E.move([1.4, 2.3, 9.0], [1.3, 2.2, 8.6], [.1, .45, 3.5], [.1, .5, 3.5], E.smooth(u), 46); },
      // He turns it on... and the board just spins in circles across the grass.
      (E, u, s) => { const ton = W(0, 'on') + .35, k = E.cl((E.t - ton) / 1.2, 0, 1), sp = E.t < ton ? 0 : (E.t - ton) - 1.2 * (1 - k) * .5;   // ramp up
        const ang = Math.max(0, sp) * 1.6, cx = .6 + 1.3 * Math.sin(ang * .5), cz = 3.4 + .9 * (1 - Math.cos(ang * .5));
        S.board.visible = true; S.board.position.set(cx, 0, cz); S.board.rotation.y = .2 + Math.max(0, sp) * 4.2 * Math.min(1, k + .2); S.boardIn.rotation.set(Math.sin(E.t * 23) * .012 * k, 0, Math.sin(E.t * 19) * .012 * k);
        S.tapes.forEach(t => t.visible = true);
        if (k > 0) { K.dust(V3(cx, 0, cz), .8 * k, E.t); S.grassp.pts.visible = true; S.grassp.set(q => { const ph = (q[0] + E.t * 1.4) % 1, a = q[1] * 6.283; return [cx + Math.cos(a) * (1.2 + ph * 1.5), .05 + ph * (1 - ph) * 1.6 * q[2], cz + Math.sin(a) * (1.2 + ph * 1.5)]; }); }
        const jk = E.ss(0, 1.2, E.t - ton); const j = K.jacob(E.lp(-.9, -2.0, jk), E.lp(3.9, 5.0, jk), .6, 'stand', k > 0 ? 'shock' : 'happy', E.t); if (k > 0) { j.aL.sh.rotation.set(-.6, 0, .9); j.aR.sh.rotation.set(-.6, 0, -.9); j.spine.rotation.x = -.15; }
        E.move([-1.2, 2.7, 8.6], [-1.0, 2.8, 8.4], [.9, .1, 3.9], [1.1, .1, 4.0], E.smooth(u), 50); },
      // Jacob. Come on, bro.
      (E, u, s) => { S.board.visible = true; S.board.position.set(1.9, 0, 4.4); S.board.rotation.y = 2.4; S.boardIn.rotation.set(0, 0, 0); S.tapes.forEach(t => t.visible = true);
        const j = K.jacob(-.2, 5.6, .35, 'stand', 'tired', E.t); j.head.rotation.z = Math.sin(E.t * 3) * .1; j.aL.sh.rotation.set(0, 0, .15); j.aR.sh.rotation.set(-2.6, 0, .2); j.aR.el.rotation.x = -1.9;
        const h = K.j.head.getWorldPosition(V3()); E.look(h.x + .55, h.y + .05, h.z + 1.75, h.x, h.y - .1, h.z, 40); }
    ],
    [ // 1 So he builds a light hull with a big fan in the middle, blowing straight down.
      (E, u, s) => { const k = E.easeOutBack(E.cl(u * 2.2, 0, 1)), kf = E.easeOutBack(E.cl(u * 2.2 - 1, 0, 1));
        setC(1, { drv: false, y: (1 - k) * 1.2, lift: E.t * 24 * E.cl(u * 2 - 1, 0, 1) }); S.liftRot.position.y = .2 + (1 - kf) * 1.4;
        if (k > .95 && s < 1.8) { K.dust(V3(C0[0], 0, C0[1]), 1 - E.cl((s - .9) * 1.5, 0, 1), E.t); if (s < 1.2) E.shake = .06; }
        K.walk(K.j, [-3.6, -.4], [-2.3, .9], s, { speed: .9, faceTo: 1.9, end: 'stand' });
        E.move([-5.4, 2.6, 8.6], [-5.0, 2.5, 8.2], [0, .3, 3.2], [0, .35, 3.2], E.smooth(u), 46); },
      // This is a lift fan.
      (E, u, s) => { setC(1, { drv: false, y: .01 }); airOut(.5, .8, .2);
        camC([1.35, 1.3, 2.0], [1.25, 1.2, 1.9], [0, .3, 1.15], [0, .28, 1.15], E.smooth(u), 40); }
    ],
    [ // 2 But the air just rushes out the sides, and it barely lifts off the ground.
      (E, u, s) => { const y = .015 + Math.abs(Math.sin(E.t * 9)) * .025; setC(1, { face: 'calm', y, pitch: Math.sin(E.t * 7) * .008, roll: Math.sin(E.t * 5.3) * .01 }); airOut(1, 2.2, .7); K.dust(V3(C0[0], 0, C0[1]), .5, E.t);
        E.move([-.4, 1.1, 11.6], [-.2, 1.0, 11.2], [0, .35, 3.2], [0, .35, 3.2], E.smooth(u), 48); },
      // Lowkey sad.
      (E, u, s) => { setC(1, { face: 'tired', y: .015 }); airOut(.6, 1.6, .4); S.drv.head.rotation.x = .3; S.drv.aL.sh.rotation.set(-.3, 0, .1); S.drv.aR.sh.rotation.set(-.3, 0, -.1);
        const h = S.drv.head.getWorldPosition(V3()), c = wp(E.lerp3([.2, 1.55, 1.6], [.18, 1.5, 1.45], E.smooth(u))); E.look(c.x, c.y, c.z, h.x, h.y - .1, h.z, 40); }
    ],
    [ // 3 So he wraps a rubber curtain around the bottom to trap the air.
      (E, u, s) => { const k = E.easeOutBack(E.cl(u * 1.5, 0, 1), 1.1); setC(2, { drv: false, y: REST * E.cl(k, 0, 1.05), sk: Math.max(.05, k * .75), lift: 0 });
        const j = K.jacob(-1.6, .6, 1.2, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.4, 0, -.1); j.spine.rotation.x = .2;
        E.move([-4.6, 1.3, 7.4], [-4.2, 1.2, 7.1], [0, .25, 3.2], [0, .25, 3.2], E.smooth(u), 46); },
      // This is a skirt.
      (E, u, s) => { setC(2, { drv: false, y: REST + .04, sk: .82 + Math.sin(E.t * 5) * .02, lift: E.t * 10 });
        camC([-1.9, .55, 1.6], [-1.85, .5, 1.3], [-.9, .05, .2], [-.9, .05, .1], E.smooth(u), 40); },
      // Now it floats on a cushion of air.
      (E, u, s) => { const k = E.spring(s, 1.4, .5); setC(2, { face: 'happy', y: E.lp(REST, HOV, k) + bob(E.t, k), sk: E.lp(.75, 1, k), pitch: bob(E.t * 1.3) * .6 });
        airOut(.5, .9, .15, null, 2.2); E.move([-2.8, 1.6, 9.2], [-2.6, 1.7, 8.8], [0, .6, 3.2], [0, .65, 3.2], E.smooth(u), 46); }
    ],
    [ // 4 But with nothing touching the ground, it just drifts wherever the wind pushes it.
      (E, u, s) => { const t0 = W(4, 'But') - .1, d = Math.max(0, E.t - t0), x = C0[0] - .3 * d * d * .5 - .15 * d;
        setC(2, { face: 'scared', x, h: H0 + d * .28, y: HOV + bob(E.t), roll: Math.sin(E.t * 1.4) * .02 }); S.drv.head.rotation.y = Math.sin(E.t * 2.1) * .5;
        windLines(1); airOut(.4, .8, .12);
        E.move([1.8, 2.0, 10.4], [1.4, 2.2, 10.2], [x - .5, .6, 3.2], [x - .8, .6, 3.2], E.smooth(u), 48); },
      // wherever the wind pushes it.
      (E, u, s) => { const t0 = W(4, 'But') - .1, d = Math.max(0, E.t - t0), x = C0[0] - .3 * d * d * .5 - .15 * d;
        setC(2, { face: 'scared', x, h: H0 + d * .28, y: HOV + bob(E.t), roll: Math.sin(E.t * 1.4) * .02 }); S.drv.aR.sh.rotation.set(-2.6, 0, -.3); S.drv.aR.el.rotation.x = -.3;
        windLines(1); airOut(.4, .8, .12);
        E.move([x + 2.5, 7.5, 9.0], [x + 2.2, 7.8, 9.2], [x - .4, 0, 3.2], [x - .7, 0, 3.2], E.smooth(u), 48); }
    ],
    [ // 5 So he adds a second fan at the back that blows air behind him.
      (E, u, s) => { const k = E.easeOutBack(E.cl(u * 1.7, 0, 1), 1.2); setC(3, { drv: false, y: REST, sk: .75, lift: 0, fan: 0 }); S.thrust.position.y = (1 - k) * 1.6;
        if (u * 1.7 > .95 && u * 1.7 < 1.4) { K.dust(wp([0, -REST, -1.5]), .8, E.t); E.shake = .05; }
        S.thrust.rotation.x = E.wobble(s - .6 / 1.7 * 3, .02, 4, 5);
        const j = K.jacob(-1.0, .8, .7, 'stand', 'happy', E.t); j.aL.sh.rotation.set(-1.3, 0, -.2);
        camC([-3.2, 2.3, -3.6], [-3.0, 2.1, -3.4], [0, .9, -1.2], [0, .9, -1.2], E.smooth(u), 46); },
      // This is a thrust fan.
      (E, u, s) => { setC(3, { y: HOV + bob(E.t), face: 'happy' }); jet(.8); airOut(.4, .8, .12);
        camC([1.5, 1.45, -3.0], [1.35, 1.4, -2.8], [0, 1.0, -1.5], [0, 1.0, -1.5], E.smooth(u), 40); },
      // He speeds off... and can't turn.
      (E, u, s) => { const tf = W(5, 'fence'), x = runX(E.t, tf); setC(3, { x, z: RUNZ, y: HOV + bob(E.t), face: E.t > W(5, 'turn') - .3 ? 'scared' : 'happy', pitch: -.03 * E.cl((E.t - (tf - 3)) * 2, 0, 1) });
        S.drv.aL.sh.rotation.set(-1.35, 0, .3); S.drv.aR.sh.rotation.set(-1.35, 0, -.3); S.drv.spine.rotation.x = -.1; jet(1); airOut(.5, 1.2, .15); grassSpray(.6, -1); grassSpray(.6, 1);
        E.look(x - 4.6, 1.5, RUNZ + 6.0, x + 1.2, .7, RUNZ, 50); },
      // Straight into the fence. That's an L.
      (E, u, s) => { const tf = W(5, 'fence') - .05, a = E.t - tf; let x = runX(E.t, tf + .05);
        if (a > 0) x = XHIT + .35 * Math.min(1, a * 4) - .25 * E.easeOut(E.cl((a - .25) * 2, 0, 1));
        setC(3, { x, z: RUNZ, y: (a > 0 ? E.lp(HOV, REST, E.cl(a * 2, 0, 1)) : HOV) + bob(E.t), sk: a > 0 ? E.lp(1, .75, E.cl(a * 2, 0, 1)) : 1, face: a > 0 ? 'shock' : 'scared',
          pitch: a > 0 ? -E.wobble(a, .12, 2.5, 4) : -.03, fan: -E.t * 20 * (a > 0 ? Math.exp(-a * 1.2) : 1), lift: E.t * 24 * (a > 0 ? Math.exp(-a * 1.5) : 1) });
        fence(a); if (a > 0 && a < 2) K.dust(V3(12.2, 0, RUNZ), 1 - a * .5, E.t); if (a > 0 && a < .45) E.shake = .12; if (a < 0) jet(1);
        if (a > 0) { S.drv.spine.rotation.x = .35 * Math.exp(-a * 3); }
        if (a > .8) stars(S.drv.head.getWorldPosition(V3()));
        E.look(6.6, 2.3, RUNZ + 6.8, 11.0, .7, RUNZ, 50); }
    ],
    [ // 6 So he puts tall flaps behind the fan that bend the air left or right.
      (E, u, s) => { const k = E.easeOutBack(E.cl(u * 1.6, 0, 1), 1.3); setC(4, { drv: false, y: REST, sk: .75, lift: 0, fan: 0 }); S.rud.position.y = (1 - k) * 1.3;
        S.vanes.forEach((v, i) => v.rotation.y = E.wobble(s - .55 * 3.8 / 1.6 - i * .05, .12, 3, 4)); fence(5);
        const j = K.jacob(-1.4, 1.2, .5, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.5, 0, .1);
        camC([-2.4, 2.0, -3.0], [-2.2, 1.9, -2.8], [0, 1.0, -1.5], [0, 1.05, -1.6], E.smooth(u), 44); },
      // These are rudders.
      (E, u, s) => { const ra = Math.sin(s * 2.4) * .45; setC(4, { y: HOV + bob(E.t), face: 'happy', rud: ra }); jet(.9); fence(5);
        S.jet.set(q => { const ph = (q[0] + E.t * 1.8) % 1, a = q[1] * 6.283, r = .4 * Math.sqrt(q[2]) + ph * .4; const v = wp([Math.cos(a) * r - Math.sin(ra) * ph * 2.4, DECK + .62 + Math.sin(a) * r * .8, -1.85 - ph * 2.8]); return [v.x, v.y, v.z]; });
        camC([2.0, 2.0, -4.3], [1.8, 1.95, -4.1], [0, .95, -1.7], [0, .95, -1.7], E.smooth(u), 40); },
      // Now he steers like a pro.
      (E, u, s) => { const w = .55, a = s * w + .4, R = 5.2, cx = -1, cz = 2.0, x = cx + Math.sin(a) * R, z = cz + Math.cos(a) * R;
        setC(4, { x, z, h: a + Math.PI / 2 + .12, y: HOV + bob(E.t), roll: -.07, face: 'happy', rud: -.35 }); fence(5);
        S.drv.spine.rotation.z = .12; jet(1); grassSpray(1, 1); airOut(.4, 1.0, .15);
        E.look(cx + Math.sin(a) * R * .6 + 1.5, 3.4, cz + Math.cos(a) * R * .6 + 9.5, cx + Math.sin(a) * R * .8, .5, cz + Math.cos(a) * R * .8, 50); }
    ],
    [ // 7 He's so locked in, he glides right over your neighbor's pool...
      (E, u, s) => { const t0 = W(7, "He's") - .15, t1 = W(7, 'pool') + .5, k = E.smooth(E.cl((E.t - t0) / (t1 - t0), 0, 1)) * .9 + .1 * E.cl((E.t - t0) / (t1 - t0), 0, 1);
        const p = PATH7.getPointAt(Math.min(1, k * .84)), tg = PATH7.getTangentAt(Math.min(1, k * .84)), gy = groundY(p.x, p.z);
        setC(4, { x: p.x, z: p.z, h: Math.atan2(tg.x, tg.z), y: gy + HOV + bob(E.t), face: 'happy', rud: E.cl(-(tg.z) * .6, -.3, .3) }); fence(5); jet(1);
        S.drv.aR.sh.rotation.set(-2.7, 0, -.3); S.drv.aR.el.rotation.x = -.2;
        if (gy > .28) { S.air.pts.visible = true; S.C.updateMatrixWorld(true); const m = S.C.matrixWorld; S.air.set(q => { const o = OUT[Math.floor(q[0] * OUT.length)], ph = (q[1] + E.t * 2) % 1; const v = V3(o.x + o.nx * (.2 + ph * .7), 0, o.z + o.nz * (.2 + ph * .7)).applyMatrix4(m); return [v.x, .33 + ph * (1 - ph) * .9 * q[2], v.z]; }); }
        E.look(8.6, 4.4, 12.6, E.lp(10, 17.5, E.smooth(u)), .4, E.lp(4.5, .5, E.smooth(u)), 50); },
      // and the engine dies.
      (E, u, s) => { const td = W(7, 'dies') - .1, a = Math.max(0, E.t - td), p = PATH7.getPointAt(.84), tg = PATH7.getTangentAt(.84);
        const drop = E.cl((a - .35) / .5, 0, 1), fy = .32 + HOV, flo = .2 + E.wobble(a - .75, .04, 1.4, 1.6), y = a < .35 ? fy : Math.max(flo, fy - 9.81 * .5 * Math.pow(a - .35, 2));
        const fan = -(td * 20 + 20 * 1.1 * (1 - Math.exp(-a / 1.1))), lift = td * 24 + 24 * .9 * (1 - Math.exp(-a / .9));
        setC(4, { x: p.x + Math.min(.4, a * .3), z: p.z - Math.min(.3, a * .2), h: Math.atan2(tg.x, tg.z) + a * .05, y: (a > 0 ? y : fy + bob(E.t)), sk: E.lp(1, .45, drop), fan, lift, face: a > .5 ? 'tired' : 'calm',
          pitch: E.wobble(a - .75, .03, 1.2, 1.5), roll: E.wobble(a - .8, .025, 1.0, 1.4) });
        fence(5); if (a < .2) jet(1 - a * 5);
        const ts = td + .75; if (E.t > ts) { K.splash([p.x, .32, p.z], E.t - ts, 1.4); if (E.t - ts < .35) E.shake = .1; }
        E.look(p.x + 4.6, 2.2, p.z + 5.6, p.x, .5, p.z, 50); }
    ],
    [ // 8 Great job, Jacob. You built a hovercraft. What should he build next?
      (E, u, s) => { const p = PATH7.getPointAt(.84); setC(4, { x: p.x + .4, z: p.z - .3, h: 2.6, y: .2 + bob(E.t, 1.6), sk: .45, lift: 0, fan: 0, drv: false, pitch: bob(E.t * 1.2) * 1.4 }); fence(5);
        K.splash([p.x, .32, p.z], 3, 1);
        const jx = Math.min(22.4, p.x + 2.9), j = K.jacob(jx, 2.4, -.45, 'wave', 'happy', E.t, .25), mx = (p.x + .4 + jx) / 2 - .8;
        E.move([mx + .2, 3.2, 10.6], [mx + .4, 3.7, 11.2], [mx, .8, .8], [mx, .85, .7], E.smooth(u), 50); }
    ]
  ];
  const cuts = [['Boom', 'turns', 'Jacob'], ['This'], ['Lowkey'], ['This', 'Now'], ['wherever'], ['This', 'speeds', 'Straight'], ['These', 'Now'], ['engine'], []];
  const pre = () => { K.reset(); [S.air, S.grassp, S.jet, S.dustp].forEach(p => p.pts.visible = false); S.stars.visible = false; S.windp.pts.visible = false; fence(-1);
    S.liftRot.position.y = .2; S.thrust.position.y = 0; S.thrust.rotation.x = 0; S.rud.position.y = 0; S.tapes.forEach(t => t.visible = true); S.drv.head.rotation.set(0, 0, 0); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  // hero stills (model check): final stage close-ups
  const heroShots = [
    (E_, u, s) => { pre(); setC(4, { y: HOV, face: 'happy', h: H0 + .5, rud: .15 }); camC([4.9, 2.0, 5.0], [4.9, 2.0, 5.0], [0, .55, .1], [0, .55, .1], 0, 40); },
    (E_, u, s) => { pre(); setC(4, { y: HOV, face: 'happy', h: H0 + .5, rud: -.25 }); camC([-3.8, 2.2, -5.0], [-3.8, 2.2, -5.0], [0, .75, -.8], [0, .75, -.8], 0, 42); },
    (E_, u, s) => { pre(); const j = K.jacob(0, 3, 0, 'stand', 'happy', E.t); E.look(0, 1.62, 4.05, 0, 1.6, 3, 22); },
    (E_, u, s) => { pre(); setC(4, { y: HOV, face: 'happy', h: H0 + .5 }); camC([.9, 1.75, 1.85], [.9, 1.75, 1.85], [0, .3, 1.2], [0, .3, 1.2], 0, 40); },
  ];
  return { setup, beats, cuts, heroShots };
})();
