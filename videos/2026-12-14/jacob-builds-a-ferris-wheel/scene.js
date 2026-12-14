/* Jacob builds a Ferris wheel (build format).
   Real reference: a transportable "Big Eli No. 5"-class wheel (Eli Bridge Co.): about 13-14 m tall, 12 bench seats between two
   parallel lattice rims, wheel ~12.4 m across, the hub turning on a fixed axle that sits in bearings on top of two A-frame towers
   (one each side of the wheel), spokes = thin steel rods in tension (like a bicycle wheel), seats hang from pins on the rim so gravity
   keeps them level, driven by electric motors turning rubber tyres that press on the rim, a brake at the loading platform.
   Model: hub at y = 7.4, rim outer radius 6.2, rims at z = +-0.75, seat pins at r = 6.0, seats hang 1.0 m below the pin,
   A-frames at z = +-1.75 with legs spread to x = +-4.3, loading platform 0.35 m high under the bottom seat.
   Stages: 0 wooden ring + bolted chairs (no axle), 1 + steel hub / wooden spokes / axle on A-frames, 2 = 1 (chairs rigid),
   3 wooden ring + hanging gondolas, 4 steel lattice rims + tension spokes + 12 gondolas, 5 + friction drive + brake. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const BX = 4, BZ = -1, HUB = 7.4, R = 6.2, RZ = .75, PIN = 6.0, HANG = 1.0, ROLLY = R + .07;

  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 12), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const hose = (g, pts, r, mat) => E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2]))), 64, r, 8, false), mat, g, 0, 0, 0);

  let M;
  function mats() {
    M = {
      steel: K.real('paint', 0xdcd9cf, { dirt: .3 }), steelC: K.real('paint', 0xdcd9cf),
      hub: K.real('metal', 0x9aa0a8, { dirt: .3 }), dark: K.real('metal', 0x34383e, { dirt: .2 }), chrome: K.real('chrome', 0xe9edf1),
      wood: K.real('wood', 0xb98a55, { repeat: [3, 1], dirt: .3 }), woodD: K.real('wood', 0x8f6538, { repeat: [3, 1], dirt: .3 }), deck: K.real('wood', 0xa07a4e, { repeat: [4, 2], dirt: .35 }),
      rub: K.real('rubber', 0x1c1d20, { repeat: [6, 1] }), conc: K.real('concrete', 0xb9b4aa, { dirt: .3 }),
      chair: K.real('plastic', 0xe9e6dc, { dirt: .2 }), seatC: [0xa8322d, 0x2f7f86, 0xc9962b].map(c => K.real('paint', c, { dirt: .2 })),
      cushion: K.real('leather', 0x2a2c30), red: K.real('paint', 0xb0302a, { dirt: .2 }), yellow: K.real('paint', 0xd9a423, { dirt: .25 }),
      bulb: E.std(0xfff0c0, { emissive: 0xffd27a, emissiveIntensity: .9, roughness: .3 }), motor: K.real('paint', 0x3d5a73, { dirt: .25 }),
    };
  }

  /* ---------- the plain patio chair (stage 0-2), bolted to the ring ---------- */
  function chair(g) {
    const c = new T.Group(); g.add(c);
    box(c, .48, .05, .46, .02, M.chair, 0, .45, .23);                                    // seat
    const bk = box(c, .48, .46, .04, .02, M.chair, 0, .7, .02); bk.rotation.x = -.12;      // backrest
    for (let i = 0; i < 4; i++) box(c, .36, .035, .012, .005, K.real('plastic', 0xcfcbbf), 0, .56 + i * .09, .045);   // back slats
    [[-.21, .04], [.21, .04], [-.21, .42], [.21, .42]].forEach(q => tube(c, [q[0], 0, q[1]], [q[0], .44, q[1]], .02, M.chair));
    [-.24, .24].forEach(x => { tube(c, [x, .62, .05], [x, .62, .44], .018, M.chair); tube(c, [x, .45, .42], [x, .62, .44], .016, M.chair); });   // arms
    box(c, .5, .06, .1, .01, M.dark, 0, .03, -.02); K.bolts(c, [[-.18, .07, -.02], [.18, .07, -.02]], .015);         // steel bracket bolted to the ring
    return c;
  }
  /* ---------- a gondola: bench between two hanger bars, rider faces +x ---------- */
  function gondola(i) {
    const g = new T.Group(), sm = M.seatC[i % 3];
    [-1, 1].forEach(s => { box(g, .07, .92, .025, .008, M.steel, 0, -.47, s * .6);
      E.mesh(new T.CylinderGeometry(.06, .06, .09, 20), M.dark, g, 0, 0, s * .6).rotation.x = Math.PI / 2;            // pin bearing sleeve
      // shaped side panel
      const sh = new T.Shape(); sh.moveTo(-.34, -1.0); sh.lineTo(.36, -1.0); sh.quadraticCurveTo(.42, -.9, .38, -.72); sh.lineTo(.12, -.72); sh.quadraticCurveTo(-.2, -.72, -.3, -.3); sh.lineTo(-.38, -.3); sh.lineTo(-.34, -1.0);
      const pg = new T.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }); pg.translate(0, 0, -.015);
      E.mesh(pg, sm, g, 0, 0, s * .6);
      const d = K.decal(String(i + 1), .14, .14, '#f3efe4', '#1b1d22'); d.position.set(0, -.86, s * .63); if (s < 0) d.rotation.y = Math.PI; g.add(d); });
    box(g, .62, .1, 1.2, .03, sm, 0, -.9, 0);                                              // seat tub
    box(g, .5, .07, 1.12, .03, M.cushion, -.03, -.82, 0);                                  // cushion
    const bk = box(g, .07, .5, 1.12, .03, M.cushion, -.3, -.56, 0); bk.rotation.z = -.12;  // back cushion
    box(g, .04, .62, 1.2, .015, sm, -.35, -.62, 0).rotation.z = -.12;                       // back shell
    box(g, .22, .03, 1.1, .01, K.real('metal', 0x8a9097), .44, -.98, 0);                   // footrest plate
    tube(g, [.3, -.58, -.56], [.3, -.58, .56], .022, M.chrome); [-.4, .4].forEach(z => tube(g, [.3, -.58, z], [.3, -.84, z], .018, M.chrome));   // lap bar
    E.mesh(new T.CylinderGeometry(.03, .03, .08, 12), M.dark, g, .3, -.58, .58).rotation.x = Math.PI / 2;           // lap bar latch
    tube(g, [-.02, -.06, -.6], [-.02, -.06, .6], .02, M.steel);                             // spreader bar under the pin
    return g;
  }

  function wheel() {
    const W0 = S.W = K.prop(new T.Group()), rot = S.rot = new T.Group(); W0.add(rot);
    // ---- wooden ring (stages 0-3): 24 laminated segments with steel splice plates ----
    const wr = S.wring = new T.Group(); rot.add(wr); S.wsegs = [];
    const n = 24, rm = R - .175, L = 2 * Math.PI * rm / n * 1.01;
    for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2, sg = new T.Group(); sg.position.set(Math.cos(a) * rm, Math.sin(a) * rm, 0); sg.rotation.z = a + Math.PI / 2; wr.add(sg);
      box(sg, L, .35, .5, .03, i % 2 ? M.wood : M.woodD, 0, 0, 0); S.wsegs.push(sg);
      const pl = box(sg, .26, .28, .015, .004, M.dark, L / 2, 0, .26); K.bolts(sg, [[L / 2 - .08, .08, .27], [L / 2 + .08, .08, .27], [L / 2 - .08, -.08, .27], [L / 2 + .08, -.08, .27]], .018); }
    // wooden spokes + steel hub (stage >= 1)
    const ws = S.wspk = new T.Group(); rot.add(ws);
    for (let i = 0; i < 4; i++) { const b = box(ws, .24, 2 * (R - .3), .22, .02, M.woodD, 0, 0, -.02); b.rotation.z = i / 4 * Math.PI + Math.PI / 8; }
    // bolted chairs (stage 0-2): 8, feet toward the rim, facing +z
    S.chairs = []; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI * 2, cg = new T.Group(); cg.position.set(Math.cos(a) * 5.98, Math.sin(a) * 5.98, .27); cg.rotation.z = a + Math.PI / 2; rot.add(cg); chair(cg); S.chairs.push(cg); }
    S.rc = K.makeJacob(); S.chairs[0].add(S.rc.root); S.rc.root.position.set(0, -.04, .26);
    // cantilever pins for the wood-ring gondolas (stage 3)
    S.cpins = new T.Group(); rot.add(S.cpins); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI * 2; tube(S.cpins, [Math.cos(a) * 5.85, Math.sin(a) * 5.85, .25], [Math.cos(a) * 5.85, Math.sin(a) * 5.85, 1.62], .05, M.dark); }
    // ---- steel wheel (stage 4+) ----
    const sw = S.swheel = new T.Group(); rot.add(sw); S.spokes = [];
    const bulbsG = new T.SphereGeometry(.045, 8, 6), bulbs = [];
    [-RZ, RZ].forEach(z => { const rim = new T.Group(); rim.position.z = z; sw.add(rim);
      E.mesh(new T.TorusGeometry(R - .07, .075, 10, 160), M.steel, rim, 0, 0, 0);                       // outer chord
      E.mesh(new T.TorusGeometry(R - .7, .065, 10, 160), M.steel, rim, 0, 0, 0);                        // inner chord
      for (let i = 0; i < 48; i++) { const a0 = i / 48 * Math.PI * 2, a1 = (i + 1) / 48 * Math.PI * 2, ro = R - .07, ri = R - .7;   // zigzag lacing
        tube(rim, [Math.cos(a0) * ri, Math.sin(a0) * ri, 0], [Math.cos(a1) * ro, Math.sin(a1) * ro, 0], .028, M.steel, 6);
        bulbs.push([Math.cos(a0 + .06) * (R + .02), Math.sin(a0 + .06) * (R + .02), z + Math.sign(z) * .03]); }
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + (z > 0 ? .1 : -.1);          // tension spokes: rod + turnbuckle
        const sp = new T.Group(); rim.add(sp); S.spokes.push(sp); sp.userData.a = a;
        tube(sp, [Math.cos(a) * .75, Math.sin(a) * .75, -Math.sign(z) * .18], [Math.cos(a) * (R - .72), Math.sin(a) * (R - .72), 0], .024, M.steelC, 8);
        const tb = tube(sp, [Math.cos(a) * 3.0, Math.sin(a) * 3.0, -Math.sign(z) * .1], [Math.cos(a) * 3.35, Math.sin(a) * 3.35, -Math.sign(z) * .09], .045, M.dark, 10);
        for (let k = 1; k <= 4; k++) bulbs.push([Math.cos(a) * (1.1 + k * 1.0), Math.sin(a) * (1.1 + k * 1.0), z - Math.sign(z) * .18 * (1 - k * .22)]); } });
    { const im = new T.InstancedMesh(bulbsG, M.bulb, bulbs.length), mx = new T.Matrix4(); bulbs.forEach((p, i) => { mx.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, mx); }); sw.add(im); }
    for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + Math.PI / 12 + i / 12 * Math.PI * 2;         // seat pins + gussets between the rims
      tube(sw, [Math.cos(a) * PIN, Math.sin(a) * PIN, -RZ], [Math.cos(a) * PIN, Math.sin(a) * PIN, RZ], .045, M.dark, 12);
      const a2 = a + Math.PI / 12; tube(sw, [Math.cos(a) * (R - .7), Math.sin(a) * (R - .7), -RZ], [Math.cos(a2) * (R - .7), Math.sin(a2) * (R - .7), RZ], .03, M.steel, 6); }
    const dec = K.decal("JACOB'S WHEEL", 2.2, .34, '#b0302a', '#f3efe4'); dec.position.set(0, -1.9, RZ + .2); sw.add(dec);
    // ---- hub + axle (stage >= 1) ----
    const hb = S.hub = new T.Group(); rot.add(hb);
    E.mesh(new T.CylinderGeometry(.5, .5, 1.0, 40), M.hub, hb, 0, 0, 0).rotation.x = Math.PI / 2;
    S.hflange = [-1, 1].map(s => { const f = E.mesh(new T.CylinderGeometry(.82, .82, .05, 48), M.hub, hb, 0, 0, s * .55); f.rotation.x = Math.PI / 2;
      const bp = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; bp.push([Math.cos(a) * .7, Math.sin(a) * .7, s * .59]); } K.bolts(hb, bp, .028); return f; });
    S.axle = new T.Group(); W0.add(S.axle);                                                                // the axle does not turn with the wheel
    E.mesh(new T.CylinderGeometry(.13, .13, 3.9, 32), K.real('metal', 0x9aa1a8), S.axle, 0, 0, 0).rotation.x = Math.PI / 2;
    [-1, 1].forEach(s => E.mesh(new T.CylinderGeometry(.2, .2, .1, 6), M.dark, S.axle, 0, 0, s * 1.98).rotation.x = Math.PI / 2);   // end nuts
    // gondolas live in W0 (not rotating), placed each frame
    S.gond = []; for (let i = 0; i < 12; i++) { const gd = gondola(i); W0.add(gd); S.gond.push(gd); }
    S.rg = K.makeJacob(); S.gond[0].add(S.rg.root); S.rg.root.position.set(-.04, -1.32, 0); S.rg.root.rotation.y = Math.PI / 2;
  }

  /* ---------- A-frames, platform ---------- */
  function frames() {
    const g = S.AF = K.prop(new T.Group()); g.position.set(BX, 0, BZ);
    const leg = (x0, z) => { const top = [0, HUB - .35, z], bot = [x0, 0, z], d = Math.hypot(x0, HUB); const nx = HUB / d * Math.sign(x0), ny = -x0 / d * Math.sign(x0) * 0;
      [-.17, .17].forEach(dz => tube(g, [top[0], top[1], z + dz], [bot[0], .25, z + dz], .075, M.steel, 10));
      const nseg = 11; for (let i = 0; i < nseg; i++) { const u0 = i / nseg, u1 = (i + 1) / nseg, p0 = [x0 * u0, (HUB - .35) * (1 - u0) + .25 * u0], p1 = [x0 * u1, (HUB - .35) * (1 - u1) + .25 * u1];
        tube(g, [p0[0], p0[1], z + (i % 2 ? .17 : -.17)], [p1[0], p1[1], z + (i % 2 ? -.17 : .17)], .025, M.steel, 6); }
      box(g, .6, .06, .6, .01, M.dark, x0, .26, z); K.bolts(g, [[x0 - .22, .3, z - .22], [x0 + .22, .3, z - .22], [x0 - .22, .3, z + .22], [x0 + .22, .3, z + .22]], .03);
      box(g, .9, .24, .9, .03, M.conc, x0, .1, z); };
    [-1.75, 1.75].forEach(z => { leg(-4.3, z); leg(4.3, z);
      tube(g, [-3.0, 2.25, z], [3.0, 2.25, z], .07, M.steel); tube(g, [-1.6, 4.85, z], [1.6, 4.85, z], .06, M.steel);
      tube(g, [-3.0, 2.25, z], [0, 4.85, z], .04, M.steel); tube(g, [3.0, 2.25, z], [0, 4.85, z], .04, M.steel);
      // pillow-block bearing at the apex: base, cap (the cap pops off in beat 8), bolts
      box(g, .7, .3, .5, .03, M.hub, 0, HUB - .32, z);
      const cap = new T.Group(); cap.position.set(0, HUB, z); g.add(cap); if (z > 0) S.cap = cap; else S.cap2 = cap;
      const cg = new T.CylinderGeometry(.3, .3, .44, 32, 1, false, 0, Math.PI); E.mesh(cg, M.hub, cap, 0, 0, 0).rotation.set(Math.PI / 2, 0, Math.PI / 2 * 0);
      box(cap, .7, .06, .46, .02, M.hub, 0, .0, 0);
      E.mesh(new T.CylinderGeometry(.04, .04, .06, 10), K.real('metal', 0xc9a85a), cap, 0, .3, 0);    // grease nipple
      const bl = [-.27, .27].map(x => { const b = new T.Group(); b.position.set(x, .05, 0); cap.add(b); E.mesh(new T.CylinderGeometry(.05, .05, .08, 6), M.dark, b, 0, .04, 0); E.mesh(new T.CylinderGeometry(.022, .022, .4, 10), K.real('metal', 0x9aa1a8), b, 0, -.12, 0); return b; });
      if (z > 0) S.bolts = bl; });
    // cross braces between the two towers
    [-1, 1].forEach(s => { tube(g, [s * 3.0, 2.25, -1.75], [s * 3.0, 2.25, 1.75], .05, M.steel); tube(g, [s * 4.3, .3, -1.75], [s * 4.3, .3, 1.75], .06, M.steel);
      if (s < 0) tube(g, [s * 4.3, .3, -1.75], [s * 3.0, 2.25, 1.75], .035, M.steel); });
    // loading platform under the bottom seat, steps, railings, operator stand
    const p = S.plat = new T.Group(); g.add(p);
    box(p, 3.4, .12, 2.6, .02, M.deck, 0, .35, 0); for (let i = 0; i < 12; i++) box(p, .012, .01, 2.6, .002, E.std(0x5a4128), -1.65 + i * .3, .41, 0);
    [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]].forEach(q => box(p, .14, .3, .14, .01, M.woodD, q[0], .15, q[1]));
    for (let i = 0; i < 3; i++) box(p, .36, .06, 1.4, .01, M.deck, -1.9 - i * .36, .27 - i * .1, 0);
    [-1.25, 1.25].forEach(z => { tube(p, [-1.6, 1.4, z], [-.7, 1.4, z], .03, M.yellow); [-1.6, -.7].forEach(x => tube(p, [x, .41, z], [x, 1.4, z], .03, M.yellow)); });
    const op = new T.Group(); op.position.set(-2.6, 0, 1.9); p.add(op);
    box(op, .5, 1.0, .35, .02, M.motor, 0, .5, 0); box(op, .55, .04, .4, .01, M.dark, 0, 1.02, 0);
    [[-.12, 0xd02a20], [0, 0x2fb050], [.12, 0xe0b020]].forEach(q => E.mesh(new T.CylinderGeometry(.035, .035, .03, 14), E.std(q[1], { emissive: q[1], emissiveIntensity: .3 }), op, q[0], 1.05, .05));
    const sg = K.decal('PLEASE WAIT HERE', .8, .18, '#d9a423', '#1b1d22'); sg.position.set(-2.4, 1.55, 1.3); p.add(sg); tube(p, [-2.4, 0, 1.28], [-2.4, 1.45, 1.28], .025, M.dark);
  }
  /* ---------- friction drive + brake (stage 5) ---------- */
  function drive() {
    const g = S.DR = K.prop(new T.Group()); g.position.set(BX, 0, BZ); S.tires = []; S.units = [];
    const phi = .32, rr = .32, c = [Math.sin(phi) * (R + rr), HUB - Math.cos(phi) * (R + rr)];
    [-RZ, RZ].forEach(z => { const u = new T.Group(); u.position.set(c[0], c[1], z); g.add(u); S.units.push(u);
      const t = new T.Group(); u.add(t); S.tires.push(t);
      E.mesh(new T.CylinderGeometry(rr, rr, .24, 40), M.rub, t, 0, 0, 0).rotation.x = Math.PI / 2;
      [-1, 1].forEach(s => E.mesh(new T.TorusGeometry(rr - .02, .025, 8, 40), M.rub, t, 0, 0, s * .12));
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, tr = box(t, .03, .02, .25, .005, M.rub, Math.cos(a) * rr, Math.sin(a) * rr, 0); tr.rotation.z = a; }   // tread lugs
      E.mesh(new T.CylinderGeometry(.16, .16, .26, 28), M.chrome, t, 0, 0, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; E.mesh(new T.CylinderGeometry(.018, .018, .28, 6), M.dark, t, Math.cos(a) * .1, Math.sin(a) * .1, 0).rotation.x = Math.PI / 2; }
      const s = Math.sign(z);
      box(u, .44, .4, .3, .04, M.dark, 0, 0, s * .32);                                                     // gearbox
      const mo = E.mesh(new T.CylinderGeometry(.2, .2, .5, 32), M.motor, u, 0, 0, s * .72); mo.rotation.x = Math.PI / 2;   // electric motor
      for (let i = 0; i < 7; i++) E.mesh(new T.TorusGeometry(.2, .018, 6, 32), M.motor, u, 0, 0, s * (.53 + i * .06));       // cooling fins
      box(u, .16, .14, .2, .02, M.dark, 0, .22, s * .7); hose(u, [[0, .28, s * .7], [.2, .45, s * .6], [.5, .3, s * .3], [.6, -1.0, s * .2]], .02, M.rub);   // terminal box + cable
      const lbl = K.decal('DRIVE 2', .3, .08, '#f3efe4', '#1b1d22'); lbl.position.set(0, .03, s * .475); if (s < 0) lbl.rotation.y = Math.PI; u.add(lbl);
      // pivot arm + spring pushing the tyre onto the rim, pedestal from the ground
      tube(u, [0, 0, s * .32], [.6, -.6, s * .32], .05, M.steel); tube(g, [c[0] + .6, 0, z + s * .32], [c[0] + .6, c[1] - .6, z + s * .32], .08, M.steel);
      box(g, .5, .06, .5, .01, M.dark, c[0] + .6, .03, z + s * .32); box(g, .7, .2, .7, .02, M.conc, c[0] + .6, .1, z + s * .32);
      const hel = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2 * 7, y = i / 60 * .55; hel.push([c[0] + .95 + Math.cos(a) * .06, c[1] - .9 + y, z + s * .32 + Math.sin(a) * .06]); }
      hose(g, hel, .012, M.yellow); });
    // brake caliper on the other side of the bottom
    const b = S.brake = new T.Group(); const pb = -.3, br = R - .07; b.position.set(-Math.sin(-pb) * br * 0 - Math.sin(.3) * br, HUB - Math.cos(.3) * br, RZ); g.add(b);
    S.pads = [-1, 1].map(s => { const p = box(b, .3, .1, .2, .02, M.red, 0, s * .2, 0); return p; });
    box(b, .1, .5, .22, .02, M.red, -.2, 0, 0); E.mesh(new T.CylinderGeometry(.06, .06, .2, 16), M.chrome, b, -.2, .3, 0);
    const bl = K.decal('BRAKE', .28, .07, '#b0302a', '#ffffff'); bl.position.set(-.2, 0, .12); b.add(bl);
    tube(g, [b.position.x - .2, 0, RZ], [b.position.x - .2, b.position.y - .25, RZ], .07, M.steel); box(g, .5, .2, .5, .02, M.conc, b.position.x - .2, .1, RZ);
    hose(g, [[b.position.x - .2, b.position.y + .3, RZ + .05], [b.position.x - .9, b.position.y + .2, RZ + .3], [-2.6, 1.0, 1.9 - BZ * 0 + .0]], .015, M.rub);
  }

  /* ---------- fence between the yards (x = 12): a gap breaks between z -2.6 and 0.6 ---------- */
  function fenceSetup() {
    S.fim = null; S.frails = [];
    K.yardGroup.children.forEach(c => {
      if (c.isInstancedMesh && c.count > 150) { const m = new T.Matrix4(), p0 = V3(), p1 = V3(); c.getMatrixAt(0, m); p0.setFromMatrixPosition(m); c.getMatrixAt(1, m); p1.setFromMatrixPosition(m);
        if (Math.abs(p0.x - 12) < .05 && Math.abs(p1.x - 12) < .05 && p1.z < p0.z) S.fim = c; }
      if (c.isMesh && c.geometry && c.geometry.type === 'BoxGeometry' && Math.abs(c.geometry.parameters.width - 30) < .01 && c.position.x > 11.5 && c.position.x < 12.5) S.frails.push(c); });
    S.gapIdx = []; S.fmat = []; const z0 = -2.6, z1 = .6;
    if (S.fim) { const m = new T.Matrix4(), p = V3(); for (let i = 0; i < S.fim.count; i++) { S.fim.getMatrixAt(i, m); p.setFromMatrixPosition(m); if (p.z > z0 && p.z < z1) { S.gapIdx.push(i); S.fmat.push(m.clone()); } } }
    const g = S.brk = K.prop(new T.Group()), fm = E.std(0xeee3cd, { roughness: .75 });
    [.35, 1.25].forEach(y => { [[16, z1], [z0, -14]].forEach(q => { const L = q[0] - q[1]; const r = E.mesh(new T.BoxGeometry(L, .09, .04), fm, g, 11.96, y, (q[0] + q[1]) / 2); r.rotation.y = Math.PI / 2; }); });
    const sh = new T.Shape(); sh.moveTo(-.045, 0); sh.lineTo(.045, 0); sh.lineTo(.045, 1.55); sh.lineTo(0, 1.68); sh.lineTo(-.045, 1.55); sh.lineTo(-.045, 0);
    const pg = new T.ExtrudeGeometry(sh, { depth: .025, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 1 }); pg.translate(0, 0, -.0125);
    S.picks = []; for (let i = 0; i < 22; i++) { const p = new T.Group(); g.add(p); const m = E.mesh(pg, fm, p, 0, 0, 0); m.rotation.y = Math.PI / 2; p.userData = { z: z0 + .05 + i * .14, a: E.R2(7, 14), dx: E.R2(.3, 1.6), sp: E.R2(-.6, .6), d: E.R2(0, .1) }; S.picks.push(p); }
  }
  function fence(age) {
    const broken = age >= 0; S.frails.forEach(r => r.visible = !broken); S.brk.visible = broken;
    if (S.fim) { const z = new T.Matrix4().makeScale(0, 0, 0); S.gapIdx.forEach((i, k) => S.fim.setMatrixAt(i, broken ? z : S.fmat[k])); S.fim.instanceMatrix.needsUpdate = true; }
    if (!broken) return;
    S.picks.forEach(p => { const d = p.userData, t = Math.max(0, age - d.d), a = Math.min(Math.PI / 2 - .04, .5 * d.a * t * t);
      p.position.set(12 + d.dx * E.easeOut(Math.min(1, t * 1.6)), .06, d.z + d.sp * E.easeOut(Math.min(1, t * 1.6)) * .5); p.rotation.set(0, d.sp * .6, -a); });
  }

  /* ---------- state ---------- */
  // st: 0 ring only, 1 hub/spokes/axle/frames + chairs, 3 wood + gondolas, 4 steel + gondolas, 5 + drive
  function setW(st, o) {
    o = o || {}; const Wg = S.W; Wg.visible = true;
    Wg.position.set(BX + (o.x || 0), o.y == null ? (st === 0 ? ROLLY : HUB) : o.y, BZ + (o.z || 0)); Wg.rotation.set(o.tx || 0, 0, o.tz || 0);
    const ang = o.a || 0; S.rot.rotation.z = ang;
    const wood = st <= 3; S.wring.visible = wood; S.wspk.visible = wood && st >= 1; S.hub.visible = st >= 1; S.axle.visible = st >= 1 && o.axle !== false;
    S.chairs.forEach(c => c.visible = st <= 2); S.rc.root.visible = st <= 2 && o.rider !== false; S.cpins.visible = st === 3; S.swheel.visible = st >= 4;
    S.wsegs.forEach(s => { s.visible = true; s.userData.off = null; });
    S.AF.visible = st >= 1 && o.frames !== false; S.DR.visible = st >= 5 && o.drive !== false;
    // gondolas
    const ng = st === 3 ? 8 : st >= 4 ? 12 : 0, gz = st === 3 ? .95 : 0, rp = st === 3 ? 5.85 : PIN, a0 = st === 3 ? -Math.PI / 2 : -Math.PI / 2 + Math.PI / 12;
    S.gond.forEach((g, i) => { g.visible = i < ng && o.gond !== false; if (!g.visible) return; const a = a0 + i / ng * Math.PI * 2 + ang;
      g.position.set(Math.cos(a) * rp, Math.sin(a) * rp, gz); g.rotation.set(0, 0, (o.swing ? o.swing(i, a) : 0) - (o.tz || 0)); g.scale.setScalar(1); });
    S.rg.root.visible = ng > 0 && o.rider !== false;
    const fr = o.face || 'calm'; [S.rc, S.rg].forEach(p => { p.pose('sit', E.t); p.face(fr, E.t); p.aL.sh.rotation.set(-.5, 0, .25); p.aR.sh.rotation.set(-.5, 0, -.25); p.aL.el.rotation.x = p.aR.el.rotation.x = -.9; });
    return Wg;
  }
  const gw = (i) => { S.W.updateMatrixWorld(true); return S.gond[i].localToWorld(V3(0, -.6, 0)); };
  // keep a hanging seat from going through the floor (it tilts about its pin)
  const floorSwing = (floor) => (i, a) => { const g = S.gond[i]; S.W.updateMatrixWorld(true); const p = S.W.localToWorld(g.position.clone()); const h = p.y - floor;
    if (h >= 1.02) return 0; const k = Math.acos(E.cl(h / 1.02, -1, 1)); return k * (Math.cos(a) >= 0 ? 1 : -1); };

  function build() { mats(); wheel(); frames(); drive(); fenceSetup();
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.chips = Pp(260, { color: 0xc89a62, size: .09, opacity: 1 }); S.creak = Pp(120, { color: 0xd8c39a, size: .25, opacity: .55 });
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.06, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
    S.nut = K.prop(new T.Group()); E.mesh(new T.CylinderGeometry(.05, .05, .08, 6), M.dark, S.nut, 0, .04, 0); E.mesh(new T.CylinderGeometry(.022, .022, .4, 10), K.real('metal', 0x9aa1a8), S.nut, 0, -.12, 0);
  }
  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }
  const W3 = v => V3(BX + v[0], v[1], BZ + v[2]);
  const look = (p, t, fov) => E.look(BX + p[0], p[1], BZ + p[2], BX + t[0], t[1], BZ + t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => { const a = E.lerp3(p0, p1, u), b = E.lerp3(t0, t1, u); look(a, b, fov); };
  // chips flying off a point
  function chips(p, age, k) { S.chips.pts.visible = age > 0 && age < 2.5; if (!S.chips.pts.visible) return;
    S.chips.set(q => { const a = q[0] * 6.283, v = 1 + q[1] * 3 * (k || 1), tt = age * (.6 + q[2] * .6); return [p.x + Math.cos(a) * v * tt * .7, Math.max(.03, p.y + (1 + q[3] * 3) * tt - 4.9 * tt * tt), p.z + Math.sin(a) * v * tt * .5 + (q[3] - .5) * .4]; }); }
  function starsAt(h) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(h.x + Math.cos(a) * .3, h.y + .25 + Math.sin(a * 2) * .04, h.z + Math.sin(a) * .3); m.rotation.y = E.t * 4; }); }
  // rider pose helpers
  const scaredArms = p => { p.aL.sh.rotation.set(-2.6, 0, .5); p.aR.sh.rotation.set(-2.6, 0, -.5); p.aL.el.rotation.x = p.aR.el.rotation.x = -.2; };

  /* ---------- beat 8 roll-away path ---------- */
  function rollState(t) {   // t = seconds since the wheel lets go
    const drop = .55;   // falls from the bearings onto the platform deck
    if (t < drop) { const y = Math.max(ROLLY + .41, HUB - .5 * 9.81 * t * t); return { x: .05 * t, y, a: -.3 * t, sp: 0 }; }
    const tt = t - drop, xEnd = 14.6, acc = 4.2, x = Math.min(xEnd, .5 * acc * tt * tt), y = x < 1.7 ? ROLLY + .41 : Math.max(ROLLY - 1.7, ROLLY - (x > 9.6 ? (x - 9.6) * .5 : 0));
    return { x, y: x > 1.7 && x < 9.6 ? ROLLY : y, a: -x / R, sp: acc * tt };
  }

  const beats = [
    [ // 0 Your friend Jacob wants a Ferris wheel in the backyard. He stands a giant wooden ring on its edge and bolts some chairs on.
      (E, u, s) => { setW(0, { rider: false, a: 0 }); const nc = Math.floor(E.cl(u * 1.4, 0, 1) * 8.99); S.chairs.forEach((c, i) => { c.visible = i < nc; c.scale.setScalar(i === nc - 1 ? E.easeOutBack(E.cl((u * 1.4 * 9 - i) , 0, 1)) : 1); });
        const j = K.jacob(BX - 1.2, BZ + 1.6, .4, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.9, 0, -.1); j.aR.el.rotation.x = -.5 - Math.abs(Math.sin(E.t * 7)) * .3;
        mv([-5, 2.6, 14.5], [-4.2, 3.0, 13.8], [0, 5.0, 0], [0, 5.3, 0], E.smooth(u), 56); },
      // Boom, he has a Ferris wheel.
      (E, u, s) => { setW(0, { face: 'happy', a: 0 }); S.chairs.forEach(c => c.scale.setScalar(1));
        const j = K.jacob(BX + 2.0, BZ + 2.4, -.3, 'stand', 'happy', E.t); j.aR.sh.rotation.set(0, 0, -2.5);
        mv([5.5, 1.3, 13.5], [5.0, 1.2, 12.8], [0, 5.8, 0], [0, 6.0, 0], E.smooth(u), 56); },
      // It rolls away across the lawn.
      (E, u, s) => { const t0 = W(0, 'rolls') - .4, d = Math.max(0, E.t - t0), x = .5 * .9 * d * d; setW(0, { x, a: -x / R, face: 'scared', tx: Math.min(.06, d * .02) });
        scaredArms(S.rc); const j = K.jacob(BX + 2.0, BZ + 2.4, -.3 + Math.min(1, d) * .8, 'stand', 'shock', E.t); j.aL.sh.rotation.set(-1.3, 0, .2); j.aR.sh.rotation.set(-1.3, 0, -.2);
        K.dust(W3([x, 0, 0]), .5, E.t); mv([-2, 3, 19], [-1, 3.2, 19.5], [x * .6, 5, 0], [x * .7 + 1, 5, 0], E.smooth(u), 56); },
      // Jacob. Come on, bro.
      (E, u, s) => { setW(0, { x: 7.0, a: -7.0 / R + .05, face: 'tired', rider: false }); const j = K.jacob(BX + 2.6, BZ + 3.0, .25, 'stand', 'tired', E.t);
        j.aR.sh.rotation.set(-2.6, 0, .2); j.aR.el.rotation.x = -1.9; j.head.rotation.z = Math.sin(E.t * 3) * .08;
        const h = K.j.head.getWorldPosition(V3()); E.look(h.x + .5, h.y + .05, h.z + 1.75, h.x, h.y - .1, h.z, 40); }
    ],
    [ // 1 So he puts the wheel on a steel shaft, held up by two pairs of legs.
      (E, u, s) => { const k = E.easeOutBack(E.cl(u * 1.6, 0, 1), 1.1); setW(1, { rider: false, y: HUB - (1 - E.cl(k, 0, 1)) * (HUB - ROLLY), a: .05 });
        S.AF.position.y = (1 - k) * -7.5; S.axle.position.z = (1 - E.cl(u * 1.6 - .3, 0, 1)) * 4;
        if (u * 1.6 > .95 && u * 1.6 < 1.3) { E.shake = .06; K.dust(W3([4.3, 0, 1.75]), .8, E.t); }
        K.walk(K.j, [BX - 7, BZ + 4], [BX - 5.3, BZ + 3.4], s, { speed: .9, faceTo: 1.2 });
        mv([-9.5, 4.0, 18], [-9, 4.5, 17.5], [0, 5.2, 0], [0, 5.6, 0], E.smooth(u), 56); },
      // This is an axle on an A frame.
      (E, u, s) => { setW(1, { rider: false, a: .05 + s * .02 }); K.jacob(BX - 5.3, BZ + 3.4, 1.2, 'stand', 'happy', E.t);
        mv([2.2, HUB + .6, 4.6], [1.9, HUB + .4, 4.3], [0, HUB - .4, 1.2], [0, HUB - .5, 1.2], E.smooth(u), 50); }
    ],
    [ // 2 But the chairs are bolted on stiff, so at the top, he's hanging upside down.
      (E, u, s) => { const a = E.lp(-.2, 1.2, E.smooth(u)); setW(2, { a, face: 'calm' });
        const j = K.jacob(BX - 4.8, BZ + 3.6, .6, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.4, 0, -.1);
        mv([-3, 2.5, 16], [-2.6, 2.7, 15.6], [0, 6.2, 0], [0, 6.6, 0], E.smooth(u), 56); },
      // upside down.
      (E, u, s) => { setW(2, { a: Math.PI + .02 * Math.sin(E.t * 2), face: 'scared' }); const r = S.rc; r.aL.sh.rotation.set(-3.0, 0, .35); r.aR.sh.rotation.set(-3.0, 0, -.35); r.aL.el.rotation.x = r.aR.el.rotation.x = -.1;
        r.head.rotation.x = -.3; const h = r.head.getWorldPosition(V3()); E.look(h.x + .6, h.y - 1.4, h.z + 3.0, h.x, h.y - .3, h.z, 46); },
      // Bro thought he cooked.
      (E, u, s) => { setW(2, { a: Math.PI, face: 'scared' }); const r = S.rc; r.aL.sh.rotation.set(-3.0, 0, .35 + Math.sin(E.t * 4) * .1); r.aR.sh.rotation.set(-3.0, 0, -.35);
        const j = K.jacob(BX - 4.8, BZ + 3.6, .6, 'stand', 'tired', E.t);
        mv([2, .7, 14], [2.2, .7, 13.6], [0, 9.5, 0], [0, 9.8, 0], E.smooth(u), 56); }
    ],
    [ // 3 So he hangs every seat from a pin, so gravity keeps it level.
      (E, u, s) => { setW(3, { a: 0, rider: false, swing: (i) => E.wobble(s - .3 - i * .12, .5, .7, 1.4) }); S.gond.forEach((g, i) => { const k = E.easeOutBack(E.cl(u * 2 - i * .1, 0, 1)); g.scale.setScalar(Math.max(.001, k)); });
        const j = K.jacob(BX - 4.8, BZ + 3.6, .6, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.6, 0, -.1);
        mv([-6.5, 4, 18.5], [-6, 4.4, 18], [0, 6, 0], [0, 6.3, 0], E.smooth(u), 56); },
      // These are gondolas.
      (E, u, s) => { const a = -Math.PI / 2 + s * .05; setW(3, { a, face: 'happy', swing: (i) => Math.sin(E.t * 1.6 + i) * .05 }); const p = gw(0);
        E.look(p.x + 1.3, p.y + .7, p.z + 3.0, p.x, p.y + .05, p.z, 48); },
      // Now he stays upright all the way around.
      (E, u, s) => { const a = 1.0 + s * .38; setW(3, { a, face: 'happy', swing: (i) => Math.sin(E.t * 1.2 + i) * .04 }); S.rg.aR.sh.rotation.set(-2.6, 0, -.4); S.rg.aR.el.rotation.x = -.3;
        mv([-1, 4, 21], [-.5, 4.6, 20.5], [0, 7.2, 0], [0, 7.4, 0], E.smooth(u), 56); }
    ],
    [ // 4 But the heavy wooden ring starts to sag,
      (E, u, s) => { const k = E.smooth(u); setW(3, { a: 2.2, face: 'scared', swing: (i) => Math.sin(E.t * 2 + i) * .08 * k });
        S.rot.scale.set(1 + .05 * k, 1 - .07 * k + E.wobble(s - .4, .01, 2, 1), 1); S.creak.pts.visible = k > .3; S.creak.set(q => { const a = q[0] * 6.28, ph = (q[1] + E.t * .5) % 1; return [BX + Math.cos(a) * 6.2, HUB + Math.sin(a) * 6 * (1 - .07 * k) - ph * 1.5, BZ + (q[2] - .5) * .5]; });
        mv([3, 2, 20], [2.4, 2.2, 19], [0, 6.6, 0], [0, 6.4, 0], E.smooth(u), 56); },
      // and then it cracks.
      (E, u, s) => { const tc = W(4, 'cracks') - .05, d = Math.max(0, E.t - tc); setW(3, { a: 2.2, face: 'scared', swing: (i) => E.wobble(d - i * .02, .45, 1.1, 1.2) + (d > 0 ? 0 : Math.sin(E.t * 2 + i) * .08) });
        S.rot.scale.set(1.05 + Math.min(.06, d * .1), .93 - Math.min(.12, d * .25), 1);
        [2, 3, 4].forEach((k, n) => { const sg = S.wsegs[k], dd = Math.max(0, d - n * .07); sg.position.y = Math.sin((k + .5) / 24 * 6.283) * (R - .175) - 4.9 * dd * dd * .3; sg.rotation.x = dd * 1.2; });
        if (d > 0 && d < .4) E.shake = .1; chips(W3([5.4, 9.8, .3]), d, 1.4);
        mv([-1.5, 3, 19], [-1.2, 3.1, 18.5], [1.5, 7, 0], [1.7, 6.8, 0], E.smooth(u), 56); }
    ],
    [ // 5 So he swaps it for a light steel rim,
      (E, u, s) => { const k = E.easeOutBack(E.cl(u * 1.8, 0, 1), 1.1); setW(4, { a: 0, rider: false, gond: false });
        S.swheel.scale.setScalar(Math.max(.001, E.cl(k, 0, 1.2))); S.spokes.forEach((sp, i) => sp.visible = u > .3 + (i % 16) / 40);
        const j = K.jacob(BX - 5.2, BZ + 3.2, .7, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.5, 0, -.1);
        mv([-8, 3.5, 20], [-7.5, 4.0, 19.5], [0, 6.4, 0], [0, 6.8, 0], E.smooth(u), 56); },
      // pulled tight to the middle by thin rods, like a bike wheel.
      (E, u, s) => { setW(4, { a: 0, rider: false, gond: false }); S.spokes.forEach(sp => sp.visible = true);
        mv([2.4, HUB + 1.6, 4.4], [2.0, HUB + 1.9, 4.0], [3.0, HUB + 1.0, 0], [2.6, HUB + 1.4, 0], E.smooth(u), 52); },
      // These are spokes in tension.
      (E, u, s) => { setW(4, { a: s * .05, face: 'happy' });
        mv([-1.2, HUB + 1.2, 2.7], [-1.4, HUB + 1.5, 2.5], [-3.2, HUB + 3.2, 0], [-3.4, HUB + 3.4, 0], E.smooth(u), 52); }
    ],
    [ // 6 But turning the whole thing by hand is lowkey impossible.
      (E, u, s) => { setW(4, { a: .004 * Math.sin(E.t * 9), rider: false, swing: (i) => Math.sin(E.t * 9 + i) * .01 });
        const j = K.jacob(BX - 2.1, BZ - .3, 1.45, 'stand', 'pain', E.t, .3); j.spine.rotation.x = .5; j.aL.sh.rotation.set(-1.6, 0, .3); j.aR.sh.rotation.set(-1.6, 0, -.3); j.lL.hp.rotation.x = -.5; j.lR.hp.rotation.x = .35; j.lL.kn.rotation.x = .5;
        mv([-.4, 1.9, 6.0], [-.5, 1.8, 5.7], [-2.0, 1.2, -.3], [-2.0, 1.2, -.3], E.smooth(u), 52); },
      // lowkey impossible.
      (E, u, s) => { setW(4, { a: 0, rider: false }); const j = K.jacob(BX - 2.1, BZ - .3, 1.45, 'stand', 'pain', E.t, .3); j.spine.rotation.x = .55; j.aL.sh.rotation.set(-1.6, 0, .3); j.aR.sh.rotation.set(-1.6, 0, -.3); j.lL.hp.rotation.x = -.5; j.lR.hp.rotation.x = .35; j.lL.kn.rotation.x = .5;
        j.head.rotation.x = -.3 + Math.sin(E.t * 14) * .02; mv([-5.5, 1.1, 2.6], [-5.3, 1.0, 2.4], [-2.0, 1.6, -.3], [-2.0, 1.8, -.3], E.smooth(u), 50); }
    ],
    [ // 7 So he adds motors with rubber tires that press on the rim and push it around.
      (E, u, s) => { const k = E.easeOutBack(E.cl(u * 1.7, 0, 1), 1.2), sp = E.cl(u * 2 - 1.2, 0, 1) * .25; setW(5, { a: sp * (s - 2), rider: false, swing: (i) => -.06 * E.cl(u * 2 - 1.2, 0, 1) });
        S.units.forEach(un => un.position.x = Math.sin(.32) * (R + .32) + (1 - k) * 1.4); S.tires.forEach(t => t.rotation.z = -(S.rot.rotation.z) * R / .32);
        const j = K.jacob(BX - 4.6, BZ + 3.4, .9, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.4, 0, -.1);
        mv([6.8, 2.6, 6.8], [6.4, 2.7, 6.4], [2.0, 1.5, 0], [2.0, 1.6, 0], E.smooth(u), 52); },
      // This is a friction drive.
      (E, u, s) => { const a = .15 * (W(7, 'This') - W(7, 'So') ) * 0 + .25 * s; setW(5, { a, face: 'happy', swing: () => -.05 }); S.tires.forEach(t => t.rotation.z = -a * R / .32);
        mv([2.9, 2.2, -3.0], [3.1, 2.1, -2.9], [2.04, 1.1, -.75], [2.04, 1.1, -.75], E.smooth(u), 48); },
      // And a brake stops it at the platform.
      (E, u, s) => { const tb = W(7, 'stops') - W(7, 'And') + .1, w0 = .25, d = Math.max(0, s - tb), a = w0 * Math.min(s, tb) + (d > 0 ? w0 * .7 * (1 - Math.exp(-d / .7)) : 0), sl = d > 0 ? Math.exp(-d / .7) : 1;
        const aEnd = w0 * tb + w0 * .7, sh = -aEnd; setW(5, { a: a + sh, face: 'happy', swing: (i) => d > 0 ? E.wobble(d, .22, .8, 1.5) : -.05 });
        S.pads.forEach((p, i) => p.position.y = (i ? 1 : -1) * (.2 - .08 * E.cl(d * 6 + (s > tb - .15 ? .3 : 0), 0, 1)));
        mv([-4.5, 2.4, 13], [-4, 2.6, 12.4], [-.5, 2.4, 0], [-.4, 2.6, 0], E.smooth(u), 54); }
    ],
    [ // 8 He's so locked in, he forgets to tighten the axle bolt...
      (E, u, s) => { const tb = W(8, 'bolt') - .3, d = Math.max(0, E.t - tb); setW(5, { a: .12 * s, face: 'happy', swing: () => -.04 });
        S.bolts.forEach((b, i) => { const dd = Math.max(0, d - i * .25); b.rotation.y = -E.t * 6 * (dd > 0 ? 1 : .3) ; b.position.y = .05 + Math.min(.25, (E.t - (tb - 1.4)) * .12) + (dd > 0 ? -4.9 * dd * dd : 0); b.position.x = (i ? .27 : -.27) + dd * (i ? .4 : -.4); b.visible = b.position.y > -2.5; });
        mv([.8, HUB + .4, 2.8], [.7, HUB + .35, 2.65], [0, HUB + .1, 1.75], [0, HUB + .1, 1.75], E.smooth(u), 48); },
      // and the whole wheel rolls into your neighbor's pool.
      (E, u, s) => { const tg = W(8, 'whole') - .25, t = Math.max(0, E.t - tg), r = rollState(t), poolT = W(8, 'pool') - .15;
        setW(5, { x: r.x, y: r.y, a: .12 * (tg - W(8, "He's")) + r.a, drive: true, face: 'scared', tx: r.x > 13 ? Math.min(.09, (r.x - 13) * .05) + E.wobble(E.t - poolT, .02, 1, 1.5) : 0, swing: floorSwing(r.x < 1.7 ? .41 : r.x > 10 ? -.5 : 0) });
        S.axle.position.set(0, 0, 0); S.cap.rotation.x = -Math.min(1.8, t * 4); S.cap2.rotation.x = Math.min(1.8, t * 4); S.bolts.forEach(b => b.visible = false);
        scaredArms(S.rg); fence(BX + r.x + R > 12 ? E.t - (poolT - 1.0) : -1);
        if (t > .5 && t < 1) { E.shake = .1; K.dust(W3([r.x, .4, 0]), 1, E.t); }
        if (E.t > poolT) { K.splash([BX + r.x, .3, BZ], E.t - poolT, 2.4); if (E.t - poolT < .4) E.shake = .12; }
        E.look(BX + 5, 8.0, 14.5, BX + Math.min(r.x, 14) * .7 + 1, 4.6, BZ, 56); }
    ],
    [ // 9 Great job, Jacob. You built a Ferris wheel. What should he build next?
      (E, u, s) => { const r = rollState(30); setW(5, { x: r.x, y: r.y, a: r.a, face: 'happy', tx: .09, rider: false, swing: floorSwing(-.5) }); S.axle.position.set(0, 0, 0);
        S.cap.rotation.x = -1.8; S.cap2.rotation.x = 1.8; S.bolts.forEach(b => b.visible = false); fence(5); K.splash([BX + r.x, .3, BZ], 2.2 + s * .3, 1.2);
        const j = K.jacob(14.3, 4.3, -.3, 'wave', 'happy', E.t);
        E.move([11.6, 2.7, 14.2], [12.0, 3.0, 14.8], [16.8, 4.4, -1.5], [17.0, 4.6, -1.5], E.smooth(u), 56); }
    ]
  ];
  const cuts = [['Boom', 'It', 'Jacob'], ['This'], ['upside', 'Bro'], ['These', 'Now'], ['then'], ['pulled', 'These'], ['lowkey'], ['This', 'And'], ['and'], []];
  const pre = () => { K.reset(); S.chips.pts.visible = S.creak.pts.visible = false; S.stars.visible = false; S.nut.visible = false; fence(-1);
    S.rot.scale.set(1, 1, 1); S.swheel.scale.setScalar(1); S.AF.position.y = 0; S.axle.position.set(0, 0, 0); S.spokes.forEach(sp => sp.visible = true);
    S.chairs.forEach(c => c.scale.setScalar(1)); S.wsegs.forEach((sg, k) => { const a = (k + .5) / 24 * Math.PI * 2; sg.position.set(Math.cos(a) * (R - .175), Math.sin(a) * (R - .175), 0); sg.rotation.set(0, 0, a + Math.PI / 2); });
    S.cap.rotation.set(0, 0, 0); S.cap2.rotation.set(0, 0, 0); S.bolts.forEach((b, i) => { b.visible = true; b.position.set(i ? .27 : -.27, .05, 0); b.rotation.set(0, 0, 0); });
    S.units.forEach(un => un.position.x = Math.sin(.32) * (R + .32)); S.pads.forEach((p, i) => p.position.y = (i ? 1 : -1) * .2); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setW(5, { a: .2, face: 'happy', swing: () => 0 }); K.jacob(BX - 3.2, BZ + 3.2, .6, 'stand', 'happy', E.t); mv([-9, 2.2, 15.5], [-9, 2.2, 15.5], [0, 6.6, 0], [0, 6.6, 0], 0, 56); },
    (E_, u, s) => { pre(); setW(5, { a: .2, face: 'happy' }); mv([2.9, 2.2, -3.0], [2.9, 2.2, -3.0], [2.04, 1.1, -.75], [2.04, 1.1, -.75], 0, 50); },
    (E_, u, s) => { pre(); setW(5, { a: -Math.PI / 2 - Math.PI / 12, face: 'happy' }); const p = gw(0); E.look(p.x + 1.4, p.y + .5, p.z + 3.0, p.x, p.y, p.z, 48); },
    (E_, u, s) => { pre(); setW(5, { a: .2, face: 'happy' }); mv([2.6, HUB - .6, 5.6], [2.6, HUB - .6, 5.6], [0, HUB, 0], [0, HUB, 0], 0, 50); },
    (E_, u, s) => { pre(); const j = K.jacob(0, 3, 0, 'stand', 'happy', E.t); E.look(0, 1.62, 4.05, 0, 1.6, 3, 22); },
    (E_, u, s) => { pre(); setW(1, { a: .05, face: 'happy' }); mv([-7, 3.5, 17], [-7, 3.5, 17], [0, 6, 0], [0, 6, 0], 0, 56); },
  ];
  return { setup, beats, cuts, heroShots };
})();
