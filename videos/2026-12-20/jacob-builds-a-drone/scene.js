/* Jacob builds a drone (build format). Set: the backyard (E.buildWorld, no river). Drone pad at K.PAD (0, 0, 2).
   Real reference (ArduPilot "What is a multicopter and how does it work", DroneBot Workshop "How does a quadcopter work",
   GetFPV "Motor and propeller rotation"): a quadcopter has four motors on four arms in an X; diagonal pairs spin the same way and
   neighbours spin opposite ways (two clockwise, two counter-clockwise) so the motors' twisting cancels and the yaw axis stays stable;
   it turns by speeding up one diagonal pair and slowing the other. Most use brushless DC motors (a bell of permanent magnets turning
   around fixed electromagnet coils, three wires), each driven by its own ESC; power comes from a LiPo pack of 3.7 V cells. A flight
   controller (autopilot) with MEMS gyroscopes and accelerometers is required for stable flight: it speeds up / slows down motors to
   stay level. A gimbal is a motorised camera mount that holds the camera steady; GPS gives position and return-to-home.
   Our build (real proportions of a DIY camera quad, S500-class): 0.60 m motor-to-motor diagonal, 0.33 m (13 in) two-blade props,
   carbon top/bottom plates 0.20 m, carbon arm tubes 24 mm, landing skids 0.22 m tall, LiPo 0.15 x 0.05 x 0.045 m,
   car battery 0.26 x 0.17 x 0.19 m, gimbal 3-axis under the bottom plate, GPS puck 70 mm on a 0.12 m mast.
   STAGE CHAIN (one visible change each):
     0 cardboard box + one big prop on a motor on top          -> lifts, the box spins the other way like a top, crashes
     1 + carbon X frame: centre plates, four arms, four (brushed) motors, four props, spin arrows (2 CW / 2 CCW)
     2   car battery strapped under it: props roar, it hops and can't take off
     3 + LiPo pack swaps in for the car battery                 -> it lifts and hovers
     4   brushed can motors buzz, smoke, it sinks and bumps down
     5 + brushless outrunner motors drop onto the arms (bells with magnets, three wires)
     6   gust of wind tips it, it flips into the hedge
     7 + flight controller board in the frame stack              -> hovers level in the wind (one side's props speed up)
     8   camera bolted straight under: shakes, phone video is a blur
     9 + 3-axis gimbal holds the camera                         -> drone tilts, camera stays level
    10   flies behind the house, lost
    11 + GPS mast and puck                                      -> flies back home and lands
    12 hero: over the fence, into the neighbor's pool, then flies itself home dripping */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const RD = d => d * Math.PI / 180;
  const PX = 0, PZ = 2, ARM = .3, H0 = .22, PROP = .33;
  let M;
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 16), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  function mats() {
    M = {
      carbon: K.real('carbon', 0x1a1c20, { repeat: [3, 3] }), alu: K.real('metal', 0xb8bec6), aluR: K.real('metal', 0xb0402e), dark: K.real('plastic', 0x24272c),
      rubber: K.real('rubber', 0x1c1d20), card: K.real('plastic', 0xb48a58, { dirt: .3, repeat: [1, 1] }), cardD: K.real('plastic', 0x9a7446, { dirt: .3 }), tape: K.real('plastic', 0xc9a66a),
      prop: K.real('plastic', 0x16181b), propTip: K.real('paint', 0xe8e4da), can: K.real('chrome', 0xc9ccd0), cap: K.real('plastic', 0x2a2c30),
      bell: K.real('metal', 0x3b4f6a), stator: K.real('metal', 0xb87333), magnet: K.real('metal', 0x5a5e66),
      pcb: K.real('plastic', 0x1f6b3a), chip: K.real('plastic', 0x15171a), gold: K.metal(0xd9b44a), red: K.real('plastic', 0xc0392b), blk: K.real('plastic', 0x111215),
      wireR: E.std(0xc0392b, { roughness: .5 }), wireB: E.std(0x15171a, { roughness: .5 }), wireY: E.std(0xd9b032, { roughness: .5 }), wireBl: E.std(0x2f6fb0, { roughness: .5 }),
      lipo: K.real('plastic', 0x2c4f7a), batt: K.real('plastic', 0x1e2023, { dirt: .2 }), white: K.real('plastic', 0xeeeeea), lens: K.glass(0x0e1a26), strap: K.real('fabric', 0x1e2a3a),
      foam: K.real('rubber', 0x3a3c40), ledR: E.std(0xff3b30, { emissive: 0xff2010, emissiveIntensity: 1.2 }), ledG: E.std(0x30d158, { emissive: 0x20c040, emissiveIntensity: 1.2 }),
      hedge: [0x3c8f3a, 0x4aa443, 0x337d33].map(c => E.std(c, { roughness: .9, flatShading: true })),
    };
  }
  /* ---------- a two-blade propeller (tapered, twisted blades, hub); origin at the hub ---------- */
  function propeller(len, tipCol) {
    const g = new T.Group(); const blade = new T.BoxGeometry(len / 2, .004, .034, 24, 1, 1), p = blade.attributes.position; blade.translate(len / 4, 0, 0);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = x / (len / 2), w = E.lp(1.1, .45, u) * (u < .12 ? E.lp(.5, 1, u / .12) : 1), tw = E.lp(.35, .08, u);
      const z = p.getZ(i) * w, y = p.getY(i); p.setXYZ(i, x, y + z * Math.sin(tw), z * Math.cos(tw)); }
    blade.computeVertexNormals();
    [0, Math.PI].forEach(a => { const b = E.mesh(blade, M.prop, g, 0, 0, 0); b.rotation.y = a; if (tipCol) { const t = E.mesh(new T.BoxGeometry(.03, .005, .028), M.propTip, g, Math.cos(a) * (len / 2 - .02), 0, -Math.sin(a) * (len / 2 - .02)); t.rotation.y = a; } });
    E.mesh(new T.CylinderGeometry(.016, .018, .016, 24), M.prop, g, 0, 0, 0); E.mesh(new T.CylinderGeometry(.008, .008, .02, 6), M.alu, g, 0, .008, 0);
    return g;
  }
  /* blur disc shown when a prop spins fast */
  function blurDisc(r) { const m = new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ color: 0x2a2d33, transparent: true, opacity: .22, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.userData.noOutline = true; m.castShadow = false; return m; }
  /* brushed can motor (stages 1-4) and brushless outrunner (5+); origin = mount face, shaft up */
  function brushed() { const g = new T.Group(); E.mesh(new T.CylinderGeometry(.026, .026, .05, 32), M.can, g, 0, .025, 0); E.mesh(new T.CylinderGeometry(.027, .027, .012, 32), M.cap, g, 0, .006, 0);
    [-1, 1].forEach(s => E.mesh(new T.CylinderGeometry(.004, .004, .012, 6), M.gold, g, s * .012, .002, .02)); E.mesh(new T.CylinderGeometry(.004, .004, .016, 10), M.alu, g, 0, .058, 0);
    [0, 1].forEach(i => { const v = new T.Mesh(new T.BoxGeometry(.01, .006, .004), M.cap); v.position.set(Math.cos(i * 3.14) * .02, .045, Math.sin(i * 3.14) * .02); g.add(v); });
    tube(g, [-.012, .004, .022], [-.03, -.004, .07], .0022, M.wireR, 6); tube(g, [.012, .004, .022], [.01, -.004, .07], .0022, M.wireB, 6); return g; }
  function brushless() { const g = new T.Group(); E.mesh(new T.CylinderGeometry(.03, .032, .008, 32), M.alu, g, 0, .004, 0);
    E.mesh(new T.CylinderGeometry(.027, .027, .012, 24), M.stator, g, 0, .014, 0);                                  // copper windings show under the bell
    const bell = E.mesh(new T.CylinderGeometry(.034, .034, .026, 48, 1, true), M.bell, g, 0, .033, 0); bell.material = M.bell;
    E.mesh(new T.CylinderGeometry(.034, .034, .004, 48), M.bell, g, 0, .047, 0);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, s = E.mesh(new T.BoxGeometry(.012, .005, .004), M.dark, g, Math.cos(a) * .018, .0495, Math.sin(a) * .018); s.rotation.y = -a; }   // vent slots
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const m = E.mesh(new T.BoxGeometry(.004, .022, .008), M.magnet, g, Math.cos(a) * .031, .033, Math.sin(a) * .031); m.rotation.y = -a; }
    E.mesh(new T.CylinderGeometry(.004, .004, .016, 10), M.alu, g, 0, .056, 0); const lb = K.decal('BL', .02, .008, '#1b2a3a', '#d8e2ee'); lb.position.set(0, .033, .0345); g.add(lb);
    [M.wireY, M.wireBl, M.wireB].forEach((m, i) => tube(g, [(i - 1) * .006, .006, .03], [(i - 1) * .006, -.004, .085], .0018, m, 6)); return g; }

  function drone() {
    const D = S.dr = K.prop(new T.Group()); S.body = new T.Group(); D.add(S.body);     // D = position/yaw, body = pitch/roll tilt
    // stage 0: cardboard box with taped flaps
    S.cbox = new T.Group(); S.body.add(S.cbox); { const b = box(S.cbox, .4, .26, .3, .006, M.card, 0, .13, 0); box(S.cbox, .41, .004, .06, .001, M.tape, 0, .262, 0); box(S.cbox, .06, .004, .31, .001, M.tape, 0, .262, 0);
      [-1, 1].forEach(s => { const f = box(S.cbox, .41, .004, .02, .001, M.cardD, 0, .2, s * .152); }); const d = K.decal('THIS SIDE UP', .16, .035, '#b48a58', '#3a2a1a'); d.position.set(0, .16, .152); S.cbox.add(d);
      S.m0 = brushed(); S.m0.scale.setScalar(1.6); S.m0.position.set(0, .262, 0); S.cbox.add(S.m0); S.p0 = propeller(.62); S.p0.position.set(0, .262 + .1, 0); S.cbox.add(S.p0); S.b0 = blurDisc(.31); S.b0.position.y = .37; S.cbox.add(S.b0); }
    // stage 1+: carbon X frame
    S.frame = new T.Group(); S.body.add(S.frame);
    { const sh = new T.Shape(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8, r = i % 2 ? .1 : .085; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      const pg = new T.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: true, bevelThickness: .001, bevelSize: .001, bevelSegments: 1 }); pg.rotateX(-Math.PI / 2);
      E.mesh(pg, M.carbon, S.frame, 0, H0, 0); E.mesh(pg, M.carbon, S.frame, 0, H0 + .045, 0);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; E.mesh(new T.CylinderGeometry(.005, .005, .045, 6), M.aluR, S.frame, Math.cos(a) * .075, H0 + .025, Math.sin(a) * .075); }
      K.bolts(S.frame, [...Array(6)].map((_, i) => [Math.cos(i / 6 * 6.283) * .075, H0 + .051, Math.sin(i / 6 * 6.283) * .075]), .004);
      const dc = K.decal('JACOB AERO', .07, .016, '#1a1c20', '#e8e4da'); dc.rotation.x = -Math.PI / 2; dc.position.set(0, H0 + .0515, .06); S.frame.add(dc); }
    S.arms = []; S.mot = []; S.props = []; S.blur = []; S.esc = []; S.arrows = [];
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a), cw = i % 2 === 0;   // 0 front-right (CW), 1 back-right (CCW), 2 back-left (CW), 3 front-left (CCW)
      const arm = new T.Group(); arm.rotation.y = a; S.frame.add(arm); S.arms.push(arm);       // arm points along its local +z
      tube(arm, [0, H0 + .022, .06], [0, H0 + .022, ARM], .012, M.carbon, 24); box(arm, .034, .026, .04, .004, M.aluR, 0, H0 + .022, .085);   // clamp at the frame
      box(arm, .05, .008, .05, .004, M.alu, 0, H0 + .038, ARM); box(arm, .03, .028, .03, .003, M.aluR, 0, H0 + .022, ARM);                   // motor mount
      const esc = box(arm, .02, .012, .05, .004, E.std(0x2a68b0, { roughness: .4 }), 0, H0 + .002, .17); S.esc.push(esc);                    // ESC in blue heat-shrink under the arm
      tube(arm, [0, H0 + .002, .2], [0, H0 + .012, ARM - .02], .002, M.wireB, 6);
      const led = E.mesh(new T.SphereGeometry(.007, 12, 8), i === 0 || i === 3 ? M.ledR : M.ledG, arm, 0, H0 + .004, ARM - .03);
      const mb = new T.Group(); mb.position.set(dx * ARM, H0 + .042, dz * ARM); S.frame.add(mb); const mo = { g: mb, br: brushed(), bl: brushless() }; mb.add(mo.br); mb.add(mo.bl); S.mot.push(mo);
      const pr = propeller(PROP, true); pr.position.set(dx * ARM, H0 + .042 + .066, dz * ARM); S.frame.add(pr); S.props.push(pr); pr.userData.cw = cw;
      const bd = blurDisc(PROP / 2); bd.position.set(dx * ARM, H0 + .042 + .067, dz * ARM); S.frame.add(bd); S.blur.push(bd);
      // spin-direction arrow (explainer graphic): an arc with a head, white = clockwise, gold = counter-clockwise
      const ar = new T.Group(); ar.position.set(dx * ARM, H0 + .042 + .095, dz * ARM); S.frame.add(ar); const col = cw ? 0xffffff : 0xffc83d;
      const am = new T.MeshBasicMaterial({ color: col }); const arc = new T.Mesh(new T.TorusGeometry(.13, .006, 6, 40, Math.PI * 1.3), am); arc.rotation.x = Math.PI / 2; ar.add(arc);
      const hd = new T.Mesh(new T.ConeGeometry(.018, .04, 12), am); const ea = Math.PI * 1.3; hd.position.set(Math.cos(ea) * .13, 0, Math.sin(ea) * .13); hd.rotation.set(0, 0, 0); hd.rotation.x = Math.PI / 2; hd.rotation.z = -ea; ar.add(hd);
      if (!cw) ar.scale.z = -1; ar.userData.noOutline = true; S.arrows.push(ar);
    }
    // landing skids
    S.skid = new T.Group(); S.frame.add(S.skid); [-1, 1].forEach(s => { tube(S.skid, [s * .07, H0, -.05], [s * .13, .012, -.05], .006, M.carbon); tube(S.skid, [s * .07, H0, .05], [s * .13, .012, .05], .006, M.carbon);
      tube(S.skid, [s * .13, .012, -.17], [s * .13, .012, .17], .008, M.carbon); [-1, 1].forEach(e => E.mesh(new T.SphereGeometry(.012, 12, 8), M.foam, S.skid, s * .13, .012, e * .17)); });
    // car battery (stage 2) under the frame, with straps and jumper cables
    S.car = new T.Group(); S.body.add(S.car); { box(S.car, .26, .17, .19, .01, M.batt, 0, -.1, 0); box(S.car, .27, .02, .2, .006, M.batt, 0, -.005, 0);
      [-1, 1].forEach(s => { E.mesh(new T.CylinderGeometry(.012, .014, .025, 16), s > 0 ? M.red : M.blk, S.car, s * .09, .018, .05); });
      const lb = K.decal('12V', .08, .04, '#1e2023', '#e8e4da'); lb.position.set(0, -.08, .096); S.car.add(lb); [-1, 1].forEach(s => box(S.car, .02, .25, .2, .004, M.strap, s * .06, -.07, 0));
      tube(S.car, [.09, .03, .05], [.04, .2, .02], .005, M.wireR); tube(S.car, [-.09, .03, .05], [-.04, .2, .02], .005, M.wireB); }
    S.car.position.y = .0;
    // LiPo pack on the top plate with a strap and balance lead
    S.lipo = new T.Group(); S.frame.add(S.lipo); { box(S.lipo, .15, .045, .05, .006, M.lipo, 0, H0 + .074, 0); const lb = K.decal('LiPo', .06, .02, '#2c4f7a', '#ffffff'); lb.position.set(-.02, H0 + .074, .0255); S.lipo.add(lb);
      const w2 = K.decal('3.7V CELLS', .05, .01, '#2c4f7a', '#d8e2ee'); w2.position.set(.04, H0 + .066, .0255); S.lipo.add(w2); box(S.lipo, .02, .05, .06, .002, M.strap, .03, H0 + .074, 0);
      tube(S.lipo, [-.075, H0 + .07, .01], [-.11, H0 + .055, .03], .003, M.wireR, 6); tube(S.lipo, [-.075, H0 + .07, -.01], [-.11, H0 + .055, -.01], .003, M.wireB, 6); box(S.lipo, .012, .01, .02, .002, M.white, -.08, H0 + .09, 0); }
    // flight controller (stage 7+): green board on rubber dampers between the plates, chip, LED, arrow
    S.fc = new T.Group(); S.frame.add(S.fc); { box(S.fc, .05, .003, .05, .001, M.pcb, 0, H0 + .028, 0); box(S.fc, .014, .003, .014, .001, M.chip, 0, H0 + .031, 0);
      [-1, 1].forEach(a => [-1, 1].forEach(b => E.mesh(new T.SphereGeometry(.004, 8, 6), M.rubber, S.fc, a * .02, H0 + .024, b * .02))); E.mesh(new T.SphereGeometry(.002, 8, 6), M.ledG, S.fc, .018, H0 + .031, -.018);
      const ar = K.decal('GYRO', .02, .008, '#15171a', '#e8e4da'); ar.rotation.x = -Math.PI / 2; ar.position.set(0, H0 + .0331, 0); S.fc.add(ar); for (let i = 0; i < 6; i++) box(S.fc, .003, .002, .006, .0005, M.gold, -.022 + i * .0085, H0 + .03, .023); }
    // camera: fixed mount (stage 8) or in the gimbal (9+)
    S.camFix = new T.Group(); S.frame.add(S.camFix); S.cam1 = camera(); S.cam1.position.set(0, H0 - .045, .11); S.camFix.add(S.cam1); box(S.camFix, .02, .04, .02, .003, M.alu, 0, H0 - .015, .11);
    S.gim = new T.Group(); S.gim.position.set(0, H0 - .004, .11); S.frame.add(S.gim); { box(S.gim, .07, .006, .07, .003, M.alu, 0, 0, 0); [-1, 1].forEach(a => [-1, 1].forEach(b => E.mesh(new T.SphereGeometry(.007, 10, 8), E.std(0xd9a51e, { roughness: .6 }), S.gim, a * .026, -.008, b * .026)));
      box(S.gim, .05, .005, .05, .003, M.alu, 0, -.016, 0); S.gY = new T.Group(); S.gY.position.y = -.02; S.gim.add(S.gY); E.mesh(new T.CylinderGeometry(.02, .02, .016, 24), M.dark, S.gY, 0, -.008, 0);
      box(S.gY, .012, .07, .012, .003, M.alu, .04, -.045, 0); box(S.gY, .05, .01, .012, .003, M.alu, .02, -.012, 0);
      S.gR = new T.Group(); S.gR.position.set(.032, -.075, 0); S.gY.add(S.gR); { const r = E.mesh(new T.CylinderGeometry(.018, .018, .014, 24), M.dark, S.gR, 0, 0, 0); r.rotation.z = Math.PI / 2; }
      box(S.gR, .05, .01, .012, .003, M.alu, -.03, 0, -.012); S.gP = new T.Group(); S.gP.position.set(-.05, 0, -.012); S.gR.add(S.gP); { const p = E.mesh(new T.CylinderGeometry(.016, .016, .012, 24), M.dark, S.gP, 0, 0, 0); p.rotation.x = Math.PI / 2; }
      S.cam2 = camera(); S.cam2.position.set(-.02, 0, .04); S.gP.add(S.cam2); }
    // GPS mast and puck (stage 11+)
    S.gps = new T.Group(); S.gps.position.set(-.06, H0 + .05, -.05); S.frame.add(S.gps); { E.mesh(new T.CylinderGeometry(.004, .004, .12, 10), M.carbon, S.gps, 0, .06, 0); box(S.gps, .02, .006, .02, .002, M.alu, 0, .003, 0);
      E.mesh(K.lathe([[0, .118], [.03, .12], [.036, .128], [.034, .138], [.02, .146], [0, .148]], 40), M.white, S.gps, 0, 0, 0); const a = K.decal('GPS', .02, .008, '#eeeeea', '#2a2c30'); a.rotation.x = -Math.PI / 2; a.position.set(0, .1482, 0); S.gps.add(a);
      E.mesh(new T.SphereGeometry(.003, 8, 6), M.ledG, S.gps, .03, .13, 0); }
  }
  function camera() { const g = new T.Group(); box(g, .05, .04, .06, .006, M.dark, 0, 0, 0); E.mesh(new T.CylinderGeometry(.015, .017, .02, 32), M.blk, g, 0, 0, .038).rotation.x = Math.PI / 2;
    E.mesh(new T.CircleGeometry(.012, 32), M.lens, g, 0, 0, .0485); E.mesh(new T.SphereGeometry(.003, 8, 6), M.ledR, g, .018, .014, .03); return g; }
  function props() {
    // remote controller with a phone clamped on top; the phone screen is a live canvas
    S.ctrl = K.prop(new T.Group()); { const c = S.ctrl; box(c, .19, .09, .035, .012, M.dark, 0, 0, 0); [-1, 1].forEach(s => { box(c, .05, .1, .04, .015, M.dark, s * .085, -.04, -.005); E.mesh(new T.CylinderGeometry(.004, .004, .02, 8), M.alu, c, s * .05, .03, .015).rotation.x = Math.PI / 2 - .3;
        E.mesh(new T.CylinderGeometry(.009, .009, .006, 16), M.rubber, c, s * .05, .034, .024).rotation.x = Math.PI / 2 - .3; }); tube(c, [-.08, .045, -.01], [-.09, .2, -.02], .003, M.alu, 8);
      box(c, .016, .07, .016, .003, M.dark, 0, .07, -.005); box(c, .16, .085, .008, .006, M.blk, 0, .13, -.008);
      S.scrC = document.createElement('canvas'); S.scrC.width = 256; S.scrC.height = 136; S.scrT = new T.CanvasTexture(S.scrC); const sc = new T.Mesh(new T.PlaneGeometry(.15, .078), new T.MeshBasicMaterial({ map: S.scrT })); sc.position.set(0, .13, -.0135); sc.rotation.y = Math.PI; c.add(sc); sc.userData.noOutline = true; }
    // hedge by the side fence (the bushes it flips into)
    S.hedge = K.prop(new T.Group()); for (let i = 0; i < 26; i++) E.mesh(new T.IcosahedronGeometry(E.R2(.35, .55), 1), M.hedge[i % 3], S.hedge, -6.6 + (i % 13) * .36 + E.R2(-.1, .1), E.R2(.35, .85), -.2 + Math.floor(i / 13) * .5 + E.R2(-.1, .1));
    // landing pad (orange H mat)
    S.pad = K.prop(new T.Group()); { const t = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e8762c'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.beginPath(); c.arc(128, 128, 100, 0, 7); c.stroke(); c.fillStyle = '#ffffff'; c.font = '900 120px Mont'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H', 128, 136); });
      const m = new T.Mesh(new T.CircleGeometry(.55, 48), new T.MeshStandardMaterial({ map: t, roughness: .8, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.y = .012; m.receiveShadow = true; S.pad.add(m); S.pad.position.set(PX, 0, PZ); }
    const Pp = (n, o) => { const q = E.particles(n, o); E.scene.add(q.pts); q.pts.visible = false; return q; };
    S.wind = Pp(120, { color: 0xffffff, size: .05, opacity: .7 }); S.bits = Pp(80, { color: 0xb48a58, size: .05, opacity: 1 }); S.drip = Pp(120, { color: 0xbfe8ff, size: .03, opacity: .9 }); S.smoke = Pp(60, { color: 0xbcbcbc, size: .12, opacity: .45 });
    S.nb = E.person({ real: true, shirt: 0xd96a3a, pants: 0x4a5560, shoes: 0x3a2a1e, hair: 0x9a9a94, skin: 0xd8a985 }); K.outline(S.nb.root, .008); E.scene.add(S.nb.root); S.nb.root.visible = false;
  }
  function setup() { T = E.THREE; K = E.buildWorld(E, {}); mats(); drone(); props(); }

  /* ---------- drone state ----------
     st stage; o.p [x,y,z] position (y = lift above ground), o.yaw, o.pitch, o.roll (rad), o.spin 0..1 prop speed, o.fr build-in 0..1 of the frame,
     o.mot 0..1 new motors in (stage 5), o.lipo / o.car / o.fc / o.gim / o.gps 0..1 build-ins, o.arrows 0..1, o.camShake */
  function setD(st, o) {
    o = o || {}; const D = S.dr; D.visible = true; const p = o.p || [PX, 0, PZ]; D.position.set(p[0], p[1], p[2]); D.rotation.set(0, o.yaw || 0, 0); S.body.rotation.set(o.pitch || 0, 0, o.roll || 0);
    const k = v => v == null ? 1 : v;
    S.cbox.visible = st === 0; S.frame.visible = st >= 1;
    const spin = o.spin || 0, ang = (o.spinT == null ? E.t : o.spinT) * 2 * Math.PI * 9 * spin;
    if (st === 0) { S.p0.rotation.y = ang; S.b0.visible = spin > .5; S.b0.material.opacity = .25 * spin; }
    if (st >= 1) { const fr = k(o.fr);
      S.arms.forEach((a, i) => { a.scale.setScalar(Math.max(.01, E.easeOutBack(E.cl(fr * 1.6 - i * .15, 0, 1), 1.2))); });
      const nm = st >= 5 ? k(o.mot) : 0;
      S.mot.forEach((m, i) => { const ki = E.cl(fr * 1.5 - .3 - i * .1, 0, 1); m.g.visible = ki > 0; m.g.scale.setScalar(Math.max(.01, E.easeOutBack(ki, 1.3)));
        const ui = E.cl(nm * 1.4 - i * .12, 0, 1); m.br.visible = ui < .5; m.br.position.y = E.smooth(ui * 2) * .15; m.bl.visible = ui >= .5 || st >= 5 && nm >= 1; m.bl.position.y = ui < 1 ? (1 - E.easeOutBack(E.cl((ui - .5) * 2, 0, 1), 1.2)) * .2 : 0; if (st < 5) { m.br.visible = true; m.bl.visible = false; m.br.position.y = 0; } });
      S.props.forEach((pr, i) => { const ki = E.cl(fr * 1.4 - .4 - i * .1, 0, 1); pr.visible = ki > 0; pr.position.y = H0 + .108 + (1 - E.easeOutBack(ki, 1.3)) * .3;
        pr.rotation.y = (pr.userData.cw ? -1 : 1) * ang * (1 + (o.diff ? o.diff[i] : 0)) + i; S.blur[i].visible = spin > .45 && ki >= 1; S.blur[i].material.opacity = .2 * spin * (1 + (o.diff ? o.diff[i] * 2 : 0)); });
      S.arrows.forEach((a, i) => { const v = o.arrows || 0; a.visible = v > 0; a.scale.set(Math.max(.01, v), 1, (S.props[i].userData.cw ? 1 : -1) * Math.max(.01, v)); a.rotation.y = (S.props[i].userData.cw ? -1 : 1) * E.t * 1.5; });
      S.car.visible = st === 2 || (st === 3 && (o.car || 0) > 0); S.car.position.set(st === 3 ? (1 - k(o.car)) * -1.2 : 0, 0, 0); S.car.rotation.z = st === 3 ? (1 - k(o.car)) * .4 : 0;
      const lk = st >= 3 ? k(o.lipo) : 0; S.lipo.visible = lk > 0; S.lipo.position.set((1 - E.easeOutBack(lk, 1.2)) * .6, -.106, 0);
      const fk = st >= 7 ? k(o.fc) : 0; S.fc.visible = fk > 0; S.fc.position.y = .0245 + (1 - E.easeOutBack(fk, 1.2)) * .4;
      S.camFix.visible = st === 8; S.cam1.position.set((o.camShake || 0) * Math.sin(E.t * 71) * .006, H0 - .045 + (o.camShake || 0) * Math.sin(E.t * 53) * .005, .11); S.cam1.rotation.set((o.camShake || 0) * Math.sin(E.t * 61) * .08, 0, (o.camShake || 0) * Math.sin(E.t * 47) * .1);
      const gk = st >= 9 ? k(o.gim) : 0; S.gim.visible = gk > 0; S.gim.position.y = H0 - .004 - (1 - E.easeOutBack(gk, 1.2)) * .35;
      // gimbal: counter the body's tilt so the camera stays level
      S.gY.rotation.set(0, 0, 0); S.gR.rotation.set(0, 0, -(o.roll || 0) * (o.stab == null ? 1 : o.stab)); S.gP.rotation.set(-(o.pitch || 0) * (o.stab == null ? 1 : o.stab), 0, 0);
      const pk = st >= 11 ? k(o.gps) : 0; S.gps.visible = pk > 0; S.gps.scale.set(1, Math.max(.01, E.easeOutBack(pk, 1.3)), 1);
      S.skid.visible = true; S.esc.forEach(e => e.visible = true);
    }
    D.updateMatrixWorld(true); return S;
  }
  const dW = (x, y, z) => S.body.localToWorld(V3(x, y, z));
  /* hover helper: drone lifts from the pad at t0 over dur seconds to height h with a gentle bob */
  const bob = t => Math.sin(t * 2.1) * .03 + Math.sin(t * 3.7) * .015;

  /* phone screen: what the drone camera sees (sky, horizon, houses); k = shake 0..1 */
  function screen(k, tilt) {
    const c = S.scrC.getContext('2d'), w = 256, h = 136; const jx = k * (Math.sin(E.t * 37) * 18 + Math.sin(E.t * 23) * 10), jy = k * (Math.sin(E.t * 41) * 12 + Math.sin(E.t * 29) * 8), r = k * Math.sin(E.t * 33) * .2 + (tilt || 0);
    c.save(); c.fillStyle = '#87bff0'; c.fillRect(0, 0, w, h); c.translate(w / 2 + jx, h / 2 + jy); c.rotate(r);
    c.fillStyle = '#5fb546'; c.fillRect(-300, 10, 600, 200); c.fillStyle = '#f3e2c3'; c.fillRect(-90, -22, 70, 34); c.fillStyle = '#8b4b3a'; c.beginPath(); c.moveTo(-96, -22); c.lineTo(-55, -50); c.lineTo(-14, -22); c.fill();
    c.fillStyle = '#c9dff2'; c.fillRect(30, -18, 64, 30); c.fillStyle = '#46566b'; c.beginPath(); c.moveTo(25, -18); c.lineTo(62, -44); c.lineTo(99, -18); c.fill(); c.fillStyle = '#35c6ee'; c.fillRect(-20, 30, 60, 18); c.restore();
    if (k > .2) { c.globalAlpha = .35; c.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) c.fillRect(0, (E.t * 900 + i * 40) % h, w, 3); c.globalAlpha = 1; }
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, w, 16); c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(10, 8, 4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 11px Mont'; c.fillText('REC', 18, 12); S.scrT.needsUpdate = true;
  }
  /* Jacob with the controller held in front of his chest (both hands on the grips) */
  function pilot(x, z, ry, face, opts) { opts = opts || {}; const j = K.jacob(x, z, ry, 'stand', face || 'focus', E.t);
    const c = S.ctrl; c.visible = true; const f = V3(Math.sin(ry), 0, Math.cos(ry)); c.position.set(x + f.x * .33, 1.0 + (opts.dy || 0), z + f.z * .33); c.rotation.order = 'YXZ'; c.rotation.set(-.55, ry, 0); c.updateMatrixWorld(true);
    const at = [c.localToWorld(V3(-.088, -.05, .012)), c.localToWorld(V3(.088, -.05, .012))];
    j.act('grip', opts.tau == null ? 2 : opts.tau, { at, palm: [0, .2, -1], look: false }); if (opts.lookAt) j.lookAt(opts.lookAt, .8); return j; }

  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const J = (x, z, ry, pose, face) => K.jacob(x, z, ry, pose || 'stand', face || 'calm', E.t);
  function faceCam(j, d, off, dy) { const h = head(j), ry = j.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(f.z, 0, -f.x); look([h.x + f.x * d + r.x * (off || 0), h.y + (dy || .06), h.z + f.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }
  const JX = 1.25, JZ = .9, JRY = -.85;
  const BUILD = u => E.move([-.5, 1.0, PZ + 1.8], [-.38, .95, PZ + 1.62], [.25, .55, PZ - .2], [.25, .52, PZ - .2], E.smooth(u), 50);
  const WIDE = u => E.move([-1.1, 1.35, PZ + 3.0], [-.9, 1.4, PZ + 2.7], [.45, .62, PZ - .4], [.45, .66, PZ - .4], E.smooth(u), 50);   // Jacob's usual spot, facing the pad
  const closeOn = (p, dx, dy, dz, k, fov) => look([p.x + dx, p.y + dy, p.z + dz], [p.x, p.y, p.z], fov || 40);

  const beats = [
    [ // 0 Your friend Jacob wants a camera in the sky. He bolts one big propeller and a motor onto a box.
      (E, u, s) => { const tb = W(0, 'bolts'); setD(0, {}); const k = E.cl((E.t - tb) / .9, 0, 1); S.m0.position.y = .262 + (1 - E.easeOutBack(E.cl(k * 1.5, 0, 1), 1.2)) * .5; S.p0.position.y = .262 + .1 + (1 - E.easeOutBack(E.cl(k * 1.5 - .5, 0, 1), 1.3)) * .6;
        if (k > .6 && k < .75) E.shake = .03; const j = J(.95, .25, -.46, 'stand', 'focus'); j.act('present', E.t - W(0, 'motor'), { side: 'R' });
        BUILD(u); },
      // Boom, he has a drone. It lifts off... and the whole box spins like a top. It crashes.
      (E, u, s) => { const tl = W(0, 'lifts'), tc = W(0, 'crashes') - .35, sp = E.cl((E.t - W(0, 'Boom')) / .8, 0, 1);
        const lift = E.t < tl ? 0 : E.t < tc ? Math.min(1.3, (E.t - tl) * .55) : Math.max(0, Math.min(1.3, (tc - tl) * .55) - 4.9 * (E.t - tc) ** 2) , yaw = E.t < tl ? 0 : -((E.t - tl) ** 2) * 4.5;
        const crashed = E.t > tc && lift <= 0; setD(0, { p: [PX, Math.max(0, lift), PZ], yaw: crashed ? -((tc - tl) ** 2) * 4.5 : yaw, spin: crashed ? Math.max(0, 1 - (E.t - tc) * 2) : sp, roll: crashed ? .35 : 0 });
        if (crashed) { const age = E.t - tc - Math.sqrt(Math.min(1.3, (tc - tl) * .55) / 4.9); if (age < .2 && age > 0) E.shake = .08; if (age > 0 && age < 1.5) { S.bits.pts.visible = true; S.bits.set(q => { const a = q[0] * 6.28, tt = age * (.7 + q[1] * .5); return [PX + Math.cos(a) * 1.4 * tt, Math.max(.02, .1 + (1.5 + q[2] * 2) * tt - 4.9 * tt * tt), PZ + Math.sin(a) * 1.4 * tt]; }); } }
        const j = J(JX, JZ, JRY, 'stand', E.t > tl + .8 ? 'shock' : 'happy'); if (E.t < tl + .6) j.act('cheer', E.t - W(0, 'drone')); else j.act('flinch', E.t - tl - .8);
        const k = E.smooth(u); look([-1.2, 1.4 + k * .2, PZ + 3.3], [.45, .85, PZ - .4], 52); },
      // Jacob. Come on, bro.
      (E, u, s) => { setD(0, { p: [PX, 0, PZ], roll: .35, yaw: -3 }); const j = J(JX, JZ, JRY + .4, 'stand', 'tired'); j.act('facepalm', E.t - W(0, 'Come') + .1, { side: 'L' }); faceCam(j, 1.6, .2); }
    ],
    [ // 1 So he puts four propellers on four arms.
      (E, u, s) => { const tp = W(1, 'puts') - .2; S.pad.visible = true; setD(1, { fr: E.cl((E.t - tp) / 2.2, 0, 1) });
        if (E.t > tp + .4 && E.t < tp + .55) E.shake = .03; const j = J(.95, .25, -.46, 'stand', 'focus'); j.act('present', E.t - W(1, 'arms'), { side: 'R' });
        BUILD(u); },
      // Two spin one way, two spin the other way. This is a quadcopter.
      (E, u, s) => { S.pad.visible = true; const sp = E.cl((E.t - W(1, 'Two') - .2) / 1.2, 0, 1); setD(1, { spin: sp * .3, spinT: E.t, arrows: E.easeOutBack(E.cl((E.t - W(1, 'Two')) / .6, 0, 1)) });
        const k = E.smooth(u); look([PX + .15 - k * .1, 1.25 + k * .1, PZ + .55 + k * .15], [PX, .25, PZ], 54); },
      // The opposite spins cancel out the twist.
      (E, u, s) => { S.pad.visible = true; setD(1, { spin: 1, arrows: 1 }); const j = J(JX, JZ, JRY, 'stand', 'happy'); j.act('thumbsUp', E.t - W(1, 'cancel'));
        WIDE(u); }
    ],
    [ // 2 But it won't take off.
      (E, u, s) => { S.pad.visible = true; const hop = Math.max(0, Math.sin(E.t * 9) * .02) * E.cl((E.t - W(2, 'take')) / .5, 0, 1); setD(2, { spin: 1, p: [PX, .19 + hop, PZ] });
        const j = pilot(JX, JZ, JRY, 'pain', { tau: E.t - W(2, 'But') - .3 }); if (E.t > W(2, 'take')) { S.bits.pts.visible = false; K.dust(V3(PX, 0, PZ), .4, E.t); }
        WIDE(u); },
      // He's powering it with a car battery.
      (E, u, s) => { S.pad.visible = true; setD(2, { spin: 1, p: [PX, .19 + Math.max(0, Math.sin(E.t * 9) * .02), PZ] }); const c = dW(0, -.1, 0), k = E.smooth(u); look([c.x + .45 - k * .1, c.y + .25, c.z + .7], [c.x, c.y + .05, c.z], 46); },
      // That's an L.
      (E, u, s) => { S.pad.visible = true; setD(2, { spin: Math.max(0, 1 - (E.t - W(2, "That's")) * 1.5), p: [PX, .19, PZ] }); const j = J(JX, JZ, JRY + .3, 'stand', 'tired'); j.act('facepalm', E.t - W(2, 'L') + .05, { side: 'R' }); faceCam(j, 1.7, -.25); }
    ],
    [ // 3 So he swaps it for a flat pack of light cells.
      (E, u, s) => { S.pad.visible = true; const ts = W(3, 'swaps'), tl = W(3, 'flat'); const ck = 1 - E.cl((E.t - ts + .1) / .9, 0, 1); setD(3, { p: [PX, ck > 0 ? .19 * E.smooth(ck) : 0, PZ], car: ck, lipo: E.cl((E.t - tl) / .7, 0, 1) });
        if (E.t > tl + .55 && E.t < tl + .7) E.shake = .03; const j = J(.95, .25, -.46, 'stand', 'focus'); j.act('present', E.t - W(3, 'pack'), { side: 'R' });
        BUILD(u); },
      // This is a lithium polymer battery.
      (E, u, s) => { S.pad.visible = true; setD(3, {}); const c = dW(0, H0 - .03, 0), k = E.smooth(u); look([c.x - k * .02, c.y + .05, c.z + .32], [c.x, c.y, c.z], 40); },
      // Lots of power, not much weight.
      (E, u, s) => { S.pad.visible = true; const tl = W(3, 'Lots') - .1, h = E.smooth(E.cl((E.t - tl) / 2.0, 0, 1)) * 1.5; setD(3, { spin: E.cl((E.t - tl + .4) / .4, 0, 1), p: [PX, h + (h > .5 ? bob(E.t) : 0), PZ] });
        if (E.t > tl && E.t < tl + 1.2) K.dust(V3(PX, 0, PZ), .35 * (1 - (E.t - tl) / 1.2), E.t); pilot(JX, JZ, JRY, 'happy', { tau: E.t - W(3, 'Lots') + .2, lookAt: S.dr.position.clone().add(V3(0, .2, 0)) });
        mv([-1.1, 1.2, PZ + 3.0], [-.9, 1.5, PZ + 2.7], [.45, .62, PZ - .4], [.45, 1.1, PZ - .4], E.smooth(u), 52); }
    ],
    [ // 4 But the old motors buzz, get hot,
      (E, u, s) => { const y = 1.5 + bob(E.t) + Math.sin(E.t * 47) * .006; setD(4, { spin: 1, p: [PX, y, PZ], roll: Math.sin(E.t * 31) * .01 }); const mp = S.mot[0].g.localToWorld(V3(0, .04, 0));
        const sk = E.cl((E.t - W(4, 'hot') + .3) / .8, 0, 1); if (sk > 0) { S.smoke.pts.visible = true; S.smoke.pts.material.opacity = .45 * sk; S.smoke.set(q => { const ph = (q[0] + E.t * .5) % 1; return [mp.x + (q[1] - .5) * .05 + ph * .1, mp.y + ph * .35, mp.z + (q[2] - .5) * .05]; }); }
        look([mp.x + .3, mp.y + .08, mp.z + .32], [mp.x, mp.y + .02, mp.z], 42); },
      // and barely keep up.
      (E, u, s) => { const tb = W(4, 'barely') - .2, d = E.cl((E.t - tb) / 1.8, 0, 1), y = Math.max(0, 1.5 - 1.5 * d * d) ; setD(4, { spin: .85, p: [PX, y + (y > 0 ? Math.sin(E.t * 9) * .03 : 0), PZ], roll: Math.sin(E.t * 5) * .08 * (1 - d) });
        if (y <= 0.01) { const age = E.t - tb - 1.8; if (age < .15) E.shake = .05; K.dust(V3(PX, 0, PZ), .5 * Math.max(0, 1 - age), E.t); }
        pilot(JX, JZ, JRY, d > .5 ? 'shock' : 'focus', { lookAt: S.dr.position.clone() }); mv([-1.1, 1.4, PZ + 3.0], [-.9, 1.2, PZ + 2.7], [.45, 1.0, PZ - .4], [.45, .7, PZ - .4], E.smooth(u), 52); }
    ],
    [ // 5 So he fits magnet motors with no brushes inside.
      (E, u, s) => { S.pad.visible = true; setD(5, { mot: E.cl((E.t - W(5, 'fits') + .1) / 1.6, 0, 1) }); const j = J(.95, .25, -.46, 'stand', 'focus'); j.act('present', E.t - W(5, 'magnet'), { side: 'R' });
        BUILD(u); },
      // These are brushless motors.
      (E, u, s) => { S.pad.visible = true; const sp = E.cl((E.t - W(5, 'brushless') + .2) / .8, 0, 1); setD(5, { spin: sp }); const p = S.mot[0].g.localToWorld(V3(0, .03, 0)), k = E.smooth(u);
        look([p.x + .16 - k * .03, p.y + .07, p.z + .2 - k * .03], [p.x, p.y + .01, p.z], 40); }
    ],
    [ // 6 But one gust of wind tips it over,
      (E, u, s) => { const tg = W(6, 'gust'), g = E.cl((E.t - tg) / 1.0, 0, 1); setD(6, { spin: 1, p: [PX - g * .5, 1.5 + bob(E.t), PZ], roll: E.smooth(g) * .55 + Math.sin(E.t * 8) * .02 * g });
        S.wind.pts.visible = E.t > tg - .3; S.wind.set(q => { const ph = (q[0] + E.t * .9) % 1; return [PX + 3 - ph * 7, .6 + q[1] * 1.8, PZ - 1 + q[2] * 2.5]; });
        pilot(JX, JZ, JRY, g > .3 ? 'scared' : 'focus', { lookAt: S.dr.position.clone() }); mv([-1.0, 1.4, PZ + 3.2], [-1.2, 1.45, PZ + 3.0], [.2, 1.1, PZ - .4], [0, 1.15, PZ - .4], E.smooth(u), 52); },
      // and it flips into the bushes.
      (E, u, s) => { const tf = W(6, 'flips') - .3, f = E.cl((E.t - tf) / 1.0, 0, 1), hx = -3.4, hz = 0;
        const x = E.lp(PX - .5, hx, E.smooth(f)), y = f < 1 ? E.lp(1.5, .9, f) + Math.sin(f * Math.PI) * .4 : .9 + E.wobble(E.t - tf - 1, .05, 3, 4); S.hedge.visible = true;
        setD(6, { spin: f < 1 ? 1 : Math.max(0, 1 - (E.t - tf - 1) * 2), p: [x, y, E.lp(PZ, hz, E.smooth(f))], roll: .55 + E.smooth(f) * 2.6 });
        S.wind.pts.visible = true; S.wind.set(q => { const ph = (q[0] + E.t * .9) % 1; return [PX + 3 - ph * 8, .6 + q[1] * 1.8, PZ - 2 + q[2] * 3]; });
        if (f >= 1 && E.t - tf - 1 < .5) { S.lvs = 1; K.leaves(q => { const tt = E.t - tf - 1, a = q[0] * 6.28; return [hx + Math.cos(a) * 1.2 * tt, Math.max(.05, 1.0 + (1 + q[1] * 2) * tt - 4.9 * tt * tt), hz + Math.sin(a) * tt]; }); }
        const j = J(JX, JZ, JRY - .5, 'stand', 'shock'); j.act('flinch', E.t - tf - 1); look([-1.0, 1.35, PZ + 2.4], [-2.5, 1.0, PZ - 1.6], 54); }
    ],
    [ // 7 So he adds a tiny computer with a gyroscope that feels every tilt.
      (E, u, s) => { S.pad.visible = true; setD(7, { fc: E.cl((E.t - W(7, 'computer') + .2) / .9, 0, 1) }); const j = J(.95, .25, -.46, 'stand', 'focus'); j.act('point', E.t - W(7, 'gyroscope'), { dir: [-.35, -.45, .82] });
        BUILD(u); },
      // This is the flight controller.
      (E, u, s) => { S.pad.visible = true; setD(7, {}); const c = dW(0, H0 + .055, 0), k = E.smooth(u); look([c.x + .03, c.y + .12, c.z + .15 - k * .02], [c.x, c.y, c.z], 40); },
      // It changes each motor's speed to stay level.
      (E, u, s) => { const r = Math.sin(E.t * 2.3) * .05; setD(7, { spin: 1, p: [PX, 1.5 + bob(E.t) * .5, PZ], roll: r, diff: [r * 4, r * 4, -r * 4, -r * 4] });
        S.wind.pts.visible = true; S.wind.set(q => { const ph = (q[0] + E.t * .9) % 1; return [PX + 3 - ph * 7, .6 + q[1] * 1.8, PZ - 1 + q[2] * 2.5]; });
        pilot(JX, JZ, JRY, 'proud', { lookAt: S.dr.position.clone() }); mv([-1.0, 1.5, PZ + 2.8], [-.85, 1.55, PZ + 2.6], [.4, 1.1, PZ - .4], [.4, 1.15, PZ - .4], E.smooth(u), 50); }
    ],
    [ // 8 But the camera shakes so much,
      (E, u, s) => { setD(8, { spin: 1, p: [PX, 1.5 + bob(E.t) * .5, PZ], camShake: 1, roll: Math.sin(E.t * 2.3) * .02 }); const c = dW(0, H0 - .045, .11), k = E.smooth(u); look([c.x + .25, c.y - .02, c.z + .45 - k * .05], [c.x, c.y, c.z], 40); },
      // the video is useless.
      (E, u, s) => { setD(8, { spin: 1, p: [PX, 1.5, PZ], camShake: 1 }); screen(1); pilot(JX, JZ, JRY, 'focus', {}); const c = S.ctrl.localToWorld(V3(0, .13, 0)), p = S.ctrl.localToWorld(V3(.02, .32, -.5)); K.j.root.visible = false;
        look([p.x, p.y, p.z], [c.x, c.y, c.z], 30); },
      // It's giving earthquake.
      (E, u, s) => { setD(8, { spin: 1, p: [PX, 1.5, PZ], camShake: 1 }); screen(1); const j = J(JX, JZ, JRY + .3, 'stand', 'tired'); j.act('shrug', E.t - W(8, 'earthquake')); S.ctrl.visible = false; faceCam(j, 1.8, -.2); }
    ],
    [ // 9 So he hangs the camera on a mount with tiny motors that keep it steady.
      (E, u, s) => { S.pad.visible = true; setD(9, { gim: E.cl((E.t - W(9, 'hangs')) / 1.0, 0, 1) }); const j = J(.95, .25, -.46, 'stand', 'focus'); j.act('present', E.t - W(9, 'mount'), { side: 'R' });
        mv([PX + .55, .45, PZ + 1.0], [PX + .5, .4, PZ + .9], [PX, .16, PZ], [PX, .15, PZ], E.smooth(u), 46); },
      // This is a gimbal.
      (E, u, s) => { S.pad.visible = true; setD(9, { spin: 0 }); const c = dW(0, H0 - .08, .11), k = E.smooth(u); look([c.x + .2 - k * .05, c.y + .02, c.z + .26], [c.x, c.y, c.z], 40); },
      // The drone tilts, but the camera stays still.
      (E, u, s) => { const r = Math.sin((E.t - W(9, 'tilts')) * 2.4) * .3 * E.cl((E.t - W(9, 'tilts') + .3) / .5, 0, 1); setD(9, { spin: 1, p: [PX, 1.5, PZ], roll: r, pitch: r * .5 }); const c = dW(0, H0 - .06, .11);
        look([c.x + .05, c.y + .05, c.z + .9], [c.x, c.y + .02, c.z], 44); }
    ],
    [ // 10 But it flies behind the house,
      (E, u, s) => { const tf = W(10, 'flies') - .3, f = E.cl((E.t - tf) / 3.2, 0, 1), x = E.lp(PX, -2, E.smooth(f)), z = E.lp(PZ, -26, E.smooth(f)), y = 1.5 + Math.sin(f * Math.PI) * 8 + f * 1;
        setD(10, { spin: 1, p: [x, y, z], pitch: -.25 * Math.sin(f * Math.PI) }); pilot(JX, JZ, Math.PI - .2, 'focus', { lookAt: S.dr.position.clone() });
        look([PX + 2.0, 1.6, PZ + 3.6], [E.lp(PX, -2, E.smooth(f)), E.lp(1.5, 5.5, f), E.lp(PZ, -18, E.smooth(f))], 54); },
      // and he has no idea where it is. Bro thought he cooked.
      (E, u, s) => { S.dr.visible = false; const j = J(JX, JZ, -.4, 'stand', 'tired'); if (E.t < W(10, 'Bro') - .2) j.act('scratchHead', E.t - W(10, 'idea')); else j.act('shrug', E.t - W(10, 'cooked')); faceCam(j, 1.9, .3); }
    ],
    [ // 11 So he adds a satellite receiver.
      (E, u, s) => { S.pad.visible = true; setD(11, { gps: E.cl((E.t - W(11, 'satellite') + .2) / .8, 0, 1) }); const j = J(.95, .25, -.46, 'stand', 'focus'); j.act('present', E.t - W(11, 'receiver'), { side: 'R' });
        mv([PX + .8, .9, PZ + 1.6], [PX + .7, .85, PZ + 1.45], [PX - .05, .35, PZ], [PX - .05, .35, PZ], E.smooth(u), 46); },
      // This is GPS.
      (E, u, s) => { S.pad.visible = true; setD(11, {}); const c = S.gps.localToWorld(V3(0, .135, 0)), k = E.smooth(u); look([c.x + .12, c.y + .1, c.z + .22 - k * .03], [c.x, c.y - .01, c.z], 40); },
      // Now the drone knows where it is and can fly home.
      (E, u, s) => { S.pad.visible = true; const tn = W(11, 'Now') - .2, f = E.cl((E.t - tn) / 3.0, 0, 1), x = E.lp(-3, PX, E.smooth(f)), z = E.lp(-22, PZ, E.smooth(f)), y = f < .8 ? 6 - f * 4 : E.lp(2.8, 0, E.smooth((f - .8) / .2));
        setD(11, { spin: f < 1 ? 1 : Math.max(0, 1 - (E.t - tn - 3) * 2), p: [x, y, z], pitch: .2 * Math.sin(f * Math.PI) }); const j = J(JX, JZ, JRY - .3, 'stand', f > .9 ? 'proud' : 'happy'); j.act('point', E.t - W(11, 'knows'), { dir: [-.4, .6, .7] });
        if (f > .9) K.dust(V3(PX, 0, PZ), .3, E.t); look([PX - 1.2, 1.6, PZ + 4.4], [E.lp(PX - 1, PX + .4, f), E.lp(3.5, .6, E.smooth(f)), E.lp(PZ - 6, PZ, f)], 54); }
    ],
    [ // 12 It flies perfectly over the fence... and lands right in the neighbor's pool.
      (E, u, s) => { const t0 = W(12, 'flies') - .4, f = E.cl((E.t - t0) / 2.6, 0, 1), land = W(12, 'lands') + .2, PL = K.POOL;
        let x = E.lp(PX, PL[0] - 1, E.smooth(f)), z = E.lp(PZ, PL[2] + .5, E.smooth(f)), y = 1 + Math.sin(f * Math.PI * .9) * 2.5 + (1 - f) * .5, pitch = .2;
        if (E.t > land - .6) { const d = E.cl((E.t - land + .6) / .6, 0, 1); x = PL[0] - 1 + d * .5; y = Math.max(.25, E.lp(y, .25, d * d)); pitch = .1; }
        setD(12, { spin: E.t > land ? 0 : 1, p: [x, y, z], pitch, roll: E.t > land ? .2 : 0 });
        if (E.t > land) { K.splash([PL[0] - .5, .3, PL[2] + .5], E.t - land, 1.0); if (E.t - land < .2) E.shake = .04; }
        S.nb.root.visible = true; S.nb.root.position.set(22.5, 0, 3.4); S.nb.root.rotation.y = -2.5; S.nb.pose('stand', E.t); S.nb.face(E.t > land ? 'shock' : 'calm', E.t); if (E.t > land) S.nb.act('flinch', E.t - land - .1);
        pilot(JX, JZ, Math.PI / 2 - .2, E.t > land ? 'shock' : 'proud', { lookAt: S.dr.position.clone() });
        const k = E.smooth(E.cl((E.t - t0) / 3, 0, 1)); look([E.lp(PX + 2, 12, k), E.lp(2.4, 4.0, k), E.lp(PZ + 9, PZ + 13, k)], [E.lp(PX + 1, PL[0] - 2, k), E.lp(1.4, 1.0, k), E.lp(PZ, PL[2] + .5, k)], 56); },
      // Great job, Jacob. You built a drone. What should he build next?   (it flies itself home out of the pool, dripping)
      (E, u, s) => { const t0 = W(12, 'Great'), f = E.cl((E.t - t0) / 3.6, 0, 1), PL = K.POOL, tx = JX - .6, tz = JZ + 1.9;
        const x = E.lp(PL[0] - .5, tx, E.smooth(f)), z = E.lp(PL[2] + .5, tz, E.smooth(f)), y = f < .5 ? E.lp(.3, 3.2, E.smooth(f * 2)) : E.lp(3.2, 2.0, E.smooth((f - .5) * 2));
        setD(12, { spin: 1, p: [x, y + bob(E.t) * .5, z], pitch: .15 * Math.sin(f * Math.PI), yaw: -.4 });
        S.drip.pts.visible = E.t - t0 < 4; const dp = S.dr.position; S.drip.set(q => { const ph = (q[0] + (E.t - t0) * 1.2) % 1; return [dp.x + (q[1] - .5) * .5, Math.max(0, dp.y + .2 - ph * ph * 4), dp.z + (q[2] - .5) * .5]; });
        S.nb.root.visible = true; S.nb.root.position.set(16.5, 0, 3.2); S.nb.root.rotation.y = -1.3; S.nb.pose('stand', E.t); S.nb.face('tired', E.t); S.nb.act('facepalm', E.t - t0 - .5);
        J(JX, JZ + .4, .35, 'wave', 'happy');
        mv([JX + 1.0, 1.7, JZ + 4.9], [JX + .85, 1.75, JZ + 4.6], [JX - .3, 1.4, JZ + 1.1], [JX - .3, 1.45, JZ + 1.1], E.smooth(u), 54); }
    ]
  ];
  const cuts = [['Boom', 'Jacob'], ['Two', 'opposite'], ["He's", "That's"], ['This', 'Lots'], ['barely'], ['These'], ['flips'], ['This', 'changes'], ['video', "It's"], ['This', 'tilts'], ['idea'], ['This', 'Now'], ['Great']];
  const pre = () => { K.reset(); S.ctrl.visible = false; S.pad.visible = false; S.hedge.visible = true; [S.wind, S.bits, S.drip, S.smoke].forEach(p => p.pts.visible = false); S.nb.root.visible = false;
    if (S.dr) { S.m0.position.y = .262; S.p0.position.y = .362; } };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); S.pad.visible = true; setD(12, { p: [PX, .6, PZ], spin: 0 }); look([PX + .75, 1.0, PZ + .9], [PX, .72, PZ], 44); },
    (E_, u, s) => { pre(); setD(12, { p: [PX, 1.4, PZ], spin: 1 }); look([PX + 1.2, 1.7, PZ + 1.6], [PX, 1.45, PZ], 44); },
    (E_, u, s) => { pre(); const j = J(2, 6, .3, 'stand', 'happy'); faceCam(j, 1.3, .25); },
  ];
  return { setup, beats, cuts, heroShots };
})();
