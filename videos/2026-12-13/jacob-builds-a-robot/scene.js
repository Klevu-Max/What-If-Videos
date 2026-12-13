/* Jacob builds a robot (build format). An electric humanoid robot in your backyard.
   Real reference (public spec pages of Tesla Optimus Gen 2, Unitree H1, Agility Digit, Boston Dynamics electric Atlas):
   height ~1.6-1.8 m (Optimus 1.73 m), shoulder width ~0.45 m, rotary electric actuators (motor + gearbox in a round housing)
   at hips, knees, ankles, shoulders, elbows and wrists, five-finger hands ~0.18-0.19 m long with tactile / force-sensing
   fingertips, a battery pack in the torso, a head with a dark visor over its cameras. The old hydraulic Atlas carried a
   spinning lidar on its head.
   This model: height 1.72 m (1.77 m with the lidar puck). Foot 0.25 x 0.10 m, ankle axis y 0.09, shin 0.42, thigh 0.42
   (hip axis y 0.93), hip spacing 0.20, waist y 1.03, shoulder axes y 1.44 at x +-0.21 (0.46 m across the shoulder caps),
   upper arm 0.28, forearm 0.265, hand 0.18, head 0.24 tall x 0.18 wide x 0.21 deep.
   Robot frame: faces +z, feet on y = 0, its left side is +x (s = +1).
   Stages: 0 cardboard-box robot with mop arms, 1 bare aluminium skeleton + actuators (2 tips over), 3 + white covers and the
   chest IMU / gyroscope, 4 walks into the fence, 5 + spinning lidar puck, 6 squeezes the trash bag, 7 + fingertip force
   sensors, throws the neighbor's lounger into the pool. */
const SCENE = (() => {
  let T, K, M; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const ease = u => E.smooth(u);
  const PI = Math.PI;

  /* ---------- helpers ---------- */
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 16), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const hose = (g, pts, r, mat) => E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2]))), 24, r, 8), mat, g, 0, 0, 0);
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const cylX = (g, r, len, mat, x, y, z, seg) => { const m = E.mesh(new T.CylinderGeometry(r, r, len, seg || 32), mat, g, x, y, z); m.rotation.z = PI / 2; return m; };
  const grp = (p, x, y, z) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); p.add(g); return g; };
  const wp = (o, off) => { o.updateWorldMatrix(true, false); const v = o.getWorldPosition(V3()); if (off) v.add(V3(off[0], off[1], off[2])); return v; };
  const lookAt = (c, t, fov) => E.look(c.x, c.y, c.z, t.x, t.y, t.z, fov || 50);

  function mats() {
    M = {
      shell: K.real('plastic', 0xc8cbcc, { repeat: [1, 1], roughness: .85 }),          // satin white covers
      shellD: K.real('plastic', 0xdcdedf, { repeat: [1, 1], roughness: .8 }),
      alu: K.real('metal', 0xaab1b8, { repeat: [1, 2] }),                                // machined aluminium
      gra: K.real('metal', 0x3a3e44, { repeat: [1, 1] }),                                // graphite actuator housings
      graP: K.real('paint', 0x2a2d32, { repeat: [1, 1] }),
      rub: K.real('rubber', 0x1c1d20, { repeat: [2, 2] }),
      acc: K.real('paint', 0xe0661f),                                                    // the one accent: safety orange
      chrome: K.real('chrome', 0xdfe3e7),
      visor: E.std(0x0b0e13, { metalness: .7, roughness: .07, envMap: K.env, envMapIntensity: 1.4 }),
      cable: K.real('rubber', 0x141517, { repeat: [6, 1] }),
      sleeve: K.real('fabric', 0x25282d, { repeat: [10, 1] }),
      pcb: E.std(0x1f5e3c, { roughness: .45 }),
      chip: E.std(0x16171a, { roughness: .35 }),
      ledB: E.std(0x8fdcff, { emissive: 0x4fc8ff, emissiveIntensity: 1.3 }),
      ledG: E.std(0x9dffab, { emissive: 0x2dff60, emissiveIntensity: 1.3 }),
      ledR: E.std(0xff7a6a, { emissive: 0xff2a1a, emissiveIntensity: 1.5 }),
      pad: K.real('rubber', 0x3a4048, { repeat: [1, 1] }), fing: K.real('plastic', 0xc8cbcc, { repeat: [1, 1] }),
      wood: K.real('wood', 0xc9a06a, { repeat: [1, .25] }),
      mop: E.std(0xe7e1d0, { roughness: 1 }),
      bag: K.real('plastic', 0x15161a, { repeat: [3, 3], roughness: .55 }),
      tie: E.std(0xf2c230, { roughness: .6 }),
      lens: E.std(0x20242c, { metalness: .8, roughness: .1, envMap: K.env, envMapIntensity: 1.2 }),
    };
    const cardT = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#c39b6a'; c.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 9) { c.fillStyle = 'rgba(95,62,28,.06)'; c.fillRect(x, 0, 3, h); }
      for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${E.R2(80, 140) | 0},${E.R2(55, 95) | 0},30,${E.R2(.03, .1)})`; c.fillRect(E.R2(0, w), E.R2(0, h), E.R2(1, 3), E.R2(1, 3)); }
      for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(70,45,20,.06)'; c.beginPath(); c.arc(E.R2(0, w), E.R2(0, h), E.R2(20, 70), 0, 7); c.fill(); } });
    cardT.wrapS = cardT.wrapT = T.RepeatWrapping;
    M.card = new T.MeshStandardMaterial({ map: cardT, roughness: .92 });
    M.tape = new T.MeshStandardMaterial({ color: 0xb98a4c, roughness: .25, transparent: true, opacity: .88 });
  }

  /* ---------- stage 0: cardboard box robot ---------- */
  function boxBot() {
    const g = S.bb = K.prop(new T.Group());
    S.bbPiv = grp(g, 0, 0, .19); const inn = grp(S.bbPiv, 0, 0, -.19);
    const cb = (p, w, h, d, y, label) => { const b = grp(p, 0, y, 0);
      E.mesh(K.bevelBox(w, h, d, .01), M.card, b, 0, h / 2, 0);
      E.mesh(new T.BoxGeometry(.072, .003, d + .006), M.tape, b, 0, h + .001, 0);                        // packing tape over the flaps
      E.mesh(new T.BoxGeometry(.072, h * .28, .003), M.tape, b, 0, h * .86, d / 2 + .002);
      E.mesh(new T.BoxGeometry(.072, h * .28, .003), M.tape, b, 0, h * .86, -d / 2 - .002);
      K.panelLine(b, [-w / 2 + .01, h + .003, 0], [-.04, h + .003, 0]); K.panelLine(b, [.04, h + .003, 0], [w / 2 - .01, h + .003, 0]);
      if (label) { const d1 = K.decal(label, w * .5, .05, '#c39b6a', '#3a2a1c'); d1.position.set(w / 2 + .002, h * .45, 0); d1.rotation.y = PI / 2; b.add(d1); }
      return b; };
    S.bbLegs = cb(inn, .46, .42, .36, 0, 'THIS SIDE UP'); S.bbBody = cb(inn, .52, .46, .4, .42, 'FRAGILE');
    S.bbHeadP = grp(inn, 0, .88, 0); S.bbHead = cb(S.bbHeadP, .34, .3, .32, 0, 'KITCHEN');
    const faceT = E.canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#141519'; c.fillStyle = '#141519'; c.lineWidth = 9; c.lineCap = 'round';
      [[80, 100], [178, 96]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 27, 0, 7); c.stroke(); c.beginPath(); c.arc(p[0] + 6, p[1] + 5, 11, 0, 7); c.fill(); });
      c.beginPath(); c.moveTo(68, 172); c.quadraticCurveTo(128, 222, 192, 166); c.stroke(); c.lineWidth = 7;
      c.beginPath(); c.moveTo(52, 58); c.lineTo(104, 66); c.stroke(); c.beginPath(); c.moveTo(154, 64); c.lineTo(206, 52); c.stroke(); });
    const face = S.face = E.mesh(new T.PlaneGeometry(.29, .26), new T.MeshStandardMaterial({ map: faceT, transparent: true, roughness: .9 }), S.bbHead, 0, .15, .163); face.castShadow = false;
    const fr = K.decal('MOVING BOX  2 of 3', .3, .04, '#c39b6a', '#3a2a1c'); fr.position.set(0, .12, .182); S.bbLegs.add(fr);
    // mop arms taped to the sides of the body box
    S.mops = [-1, 1].map(s => { const m = grp(S.bbBody, s * .27, .36, 0); m.rotation.z = -s * 2.6;
      tube(m, [0, -.25, 0], [0, .85, 0], .014, M.wood);
      E.mesh(new T.CylinderGeometry(.03, .022, .08, 16), K.real('plastic', 0x2f6db5), m, 0, .88, 0);
      for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, r = E.R2(.01, .035); const st = E.mesh(new T.CylinderGeometry(.007, .006, E.R2(.26, .34), 5), M.mop, m, Math.cos(a) * r, 1.05, Math.sin(a) * r); st.rotation.set(Math.sin(a) * .35, 0, Math.cos(a) * .35); }
      [-.05, .05].forEach(y => E.mesh(new T.CylinderGeometry(.03, .03, .05, 14), M.tape, m, 0, y, 0));
      return m; });
  }

  /* ---------- the robot ---------- */
  function actuator(parent, r, len, x, y, z) { const m = cylX(parent, r, len, M.gra, x, y, z); cylX(parent, r * 1.04, len * .18, M.graP, x, y, z); return m; }
  function outCap(child, r, x, s) { // aluminium output flange on the moving side, with a bolt circle and an orange index mark (so rotation reads)
    cylX(child, r, .014, M.alu, x, 0, 0); const bl = []; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; bl.push([x + s * .008, Math.cos(a) * r * .68, Math.sin(a) * r * .68]); }
    K.bolts(child, bl, r * .09); box(child, .004, r * .5, .01, .002, M.acc, x + s * .008, r * .55, 0); }
  function leg(R, body, s) {
    const L = { s };
    actuator(body, .056, .075, s * .1, -.02, 0);                                  // hip pitch actuator housing
    E.mesh(new T.CylinderGeometry(.045, .045, .07, 28), M.gra, body, s * .1, .03, -.01).rotation.x = PI / 2; // hip roll actuator
    L.hp = grp(body, s * .1, -.02, 0);
    outCap(L.hp, .05, s * .043, s);
    tube(L.hp, [0, -.04, -.01], [0, -.38, -.01], .028, M.alu, 20); tube(L.hp, [s * .022, -.06, .025], [s * .02, -.36, .02], .012, M.alu, 12);   // thigh strut + tie rod
    hose(L.hp, [[-s * .02, -.05, -.05], [-s * .03, -.2, -.065], [-s * .02, -.36, -.05]], .009, M.sleeve);
    const th = E.mesh(K.lathe([[.06, -.035], [.074, -.1], [.072, -.2], [.064, -.3], [.054, -.37]], 40), M.shell, L.hp, 0, 0, -.005); th.scale.set(.95, 1, 1.08); R.covers.push(th);
    const ts = E.mesh(new T.CylinderGeometry(.0745, .0725, .02, 40, 1, true), M.acc, L.hp, 0, -.15, -.005); ts.scale.set(.96, 1, 1.09); R.covers.push(ts);
    actuator(L.hp, .05, .09, 0, -.42, 0);                                         // knee actuator
    L.kn = grp(L.hp, 0, -.42, 0); outCap(L.kn, .045, s * .05, s);
    tube(L.kn, [0, -.04, 0], [0, -.38, 0], .025, M.alu, 20); tube(L.kn, [0, -.05, -.04], [0, -.33, -.035], .011, M.chrome, 12);
    const sh = E.mesh(K.lathe([[.058, -.03], [.063, -.12], [.054, -.25], [.042, -.37]], 40), M.shell, L.kn, 0, 0, .006); sh.scale.set(.95, 1, 1.12); R.covers.push(sh);
    const kg = box(L.kn, .07, .07, .03, .012, M.shellD, 0, -.01, .052); R.covers.push(kg);
    actuator(L.kn, .033, .085, 0, -.42, 0);                                       // ankle actuator
    L.an = grp(L.kn, 0, -.42, 0);
    [-1, 1].forEach(q => box(L.an, .012, .06, .05, .004, M.alu, q * .048, -.03, 0));
    box(L.an, .1, .024, .25, .008, M.rub, 0, -.078, .045);                         // sole
    box(L.an, .094, .04, .19, .018, M.graP, 0, -.05, .025);                        // foot frame
    const fc = box(L.an, .088, .03, .12, .014, M.shell, 0, -.035, .085); R.covers.push(fc);   // toe cover
    E.mesh(new T.BoxGeometry(.09, .006, .014), M.acc, L.an, 0, -.066, .165);
    return L; }
  function arm(R, chest, s) {
    const A = { s };
    actuator(chest, .055, .08, s * .19, .27, 0);
    A.sh = grp(chest, s * .21, .27, 0); outCap(A.sh, .05, s * .045, s);
    const sc = E.mesh(new T.SphereGeometry(.066, 32, 20, 0, PI * 2, 0, PI * .62), M.shell, A.sh, s * .035, .005, 0); sc.scale.set(1, .9, 1.05); R.covers.push(sc);
    tube(A.sh, [s * .035, -.04, 0], [s * .035, -.25, 0], .021, M.alu, 16);
    hose(A.sh, [[s * .015, -.03, -.04], [s * .02, -.15, -.045], [s * .03, -.25, -.035]], .007, M.sleeve);
    const ua = E.mesh(K.lathe([[.05, -.06], [.051, -.13], [.045, -.24]], 36), M.shell, A.sh, s * .035, 0, 0); R.covers.push(ua);
    actuator(A.sh, .04, .075, s * .035, -.28, 0);
    A.el = grp(A.sh, s * .035, -.28, 0); outCap(A.el, .036, s * .04, s);
    tube(A.el, [0, -.035, 0], [0, -.225, 0], .019, M.alu, 16);
    const fa = E.mesh(K.lathe([[.044, -.04], [.043, -.13], [.034, -.215]], 36), M.shell, A.el, 0, 0, 0); R.covers.push(fa);
    const fs = E.mesh(new T.CylinderGeometry(.0438, .042, .016, 36, 1, true), M.acc, A.el, 0, -.1, 0); R.covers.push(fs);
    E.mesh(new T.CylinderGeometry(.03, .03, .04, 28), M.gra, A.el, 0, -.24, 0);       // wrist actuator
    A.led = E.mesh(new T.SphereGeometry(.005, 10, 8), M.ledB, A.el, s * .03, -.22, .02);
    A.wr = grp(A.el, 0, -.265, 0);
    box(A.wr, .034, .095, .085, .012, M.graP, 0, -.05, 0);                        // palm
    const bh = box(A.wr, .012, .08, .075, .006, M.shell, s * .018, -.05, 0); R.covers.push(bh);
    A.fingers = []; A.pads = [];
    const fz = [-.03, -.01, .01, .03], fl = [[.036, .026, .02], [.042, .03, .022], [.04, .028, .021], [.032, .022, .018]];
    fz.forEach((z, i) => { let p = grp(A.wr, 0, -.098, z); const segs = [];
      fl[i].forEach((len, j) => { const sg = grp(p, 0, 0, 0); box(sg, .017, len * .94, .016, .006, M.fing, 0, -len / 2, 0); if (j < 2) E.mesh(new T.CylinderGeometry(.0065, .0065, .019, 12), M.alu, sg, 0, -len, 0).rotation.z = PI / 2;
        if (j === 2) { const pd = box(sg, .008, len * .9, .0165, .003, M.pad, -s * .009, -len * .5, 0); A.pads.push(pd); const pt = E.mesh(new T.SphereGeometry(.0085, 12, 8), M.pad, sg, -s * .003, -len, 0); pt.scale.set(1, .6, 1); A.pads.push(pt);
          const cb = tube(sg, [-s * .008, -len * .1, .004], [-s * .006, .03, .005], .0015, M.cable, 4); A.pads.push(cb); }
        segs.push(sg); p = grp(sg, 0, -len, 0); });
      A.fingers.push(segs); });
    const th = grp(A.wr, -s * .006, -.035, .045); th.rotation.set(-.5, 0, -s * .5); const tsegs = []; let tp = th;
    [.035, .028].forEach((len, j) => { const sg = grp(tp, 0, 0, 0); box(sg, .018, len, .017, .006, M.fing, 0, -len / 2, 0);
      if (j === 1) { const pd = box(sg, .006, len * .8, .014, .003, M.pad, -s * .0095, -len * .5, 0); A.pads.push(pd); }
      tsegs.push(sg); tp = grp(sg, 0, -len, 0); });
    A.thumb = tsegs;
    return A; }
  function robot() {
    const R = S.R = { covers: [] };
    const root = S.rob = K.prop(new T.Group());
    R.tilt = grp(root, 0, 0, 0); R.off = grp(R.tilt, 0, 0, 0);
    const body = R.body = grp(R.off, 0, .93, 0);
    box(body, .25, .12, .16, .03, M.graP, 0, .03, 0);                               // pelvis block
    box(body, .29, .03, .18, .01, M.alu, 0, .1, 0);
    const hs = box(body, .29, .12, .2, .045, M.shell, 0, .035, .0); R.covers.push(hs);
    R.leg = [-1, 1].map(s => leg(R, body, s));
    const waist = R.waist = grp(body, 0, .1, 0);
    E.mesh(new T.CylinderGeometry(.075, .075, .05, 36), M.gra, waist, 0, .03, 0);    // waist yaw actuator
    [.075, .1, .125].forEach(y => E.mesh(new T.TorusGeometry(.068, .011, 10, 36), M.rub, waist, 0, y, 0).rotation.x = PI / 2); // bellows
    const ab = E.mesh(K.lathe([[.085, .0], [.092, .04], [.088, .085], [.08, .1]], 40), M.shellD, waist, 0, .02, .0); ab.scale.set(1.35, 1, .95); R.covers.push(ab);
    tube(waist, [0, .04, -.03], [0, .2, -.03], .028, M.alu, 16);
    const chest = R.chest = grp(waist, 0, .17, 0);
    box(chest, .29, .26, .16, .03, M.graP, 0, .13, -.01);                         // chest frame / core
    [-1, 1].forEach(q => box(chest, .015, .25, .17, .005, M.alu, q * .148, .13, -.01));
    box(chest, .27, .25, .075, .015, M.alu, 0, .14, -.125);                         // battery pack
    for (let i = 0; i < 5; i++) K.panelLine(chest, [-.12, .05 + i * .045, -.1635], [.12, .05 + i * .045, -.1635]);
    const bd = K.decal('LI-ION 52V  DO NOT PUNCTURE', .2, .022, '#aab1b8', '#1b1d22'); bd.position.set(0, .245, -.164); bd.rotation.y = PI; chest.add(bd);
    box(chest, .1, .02, .02, .006, M.acc, 0, .03, -.165);
    hose(chest, [[.1, .02, -.12], [.13, -.04, -.07], [.11, -.08, -.02]], .01, M.sleeve);
    const tsh = new T.Shape(); tsh.moveTo(-.12, 0); tsh.lineTo(.12, 0); tsh.quadraticCurveTo(.17, .12, .175, .25); tsh.quadraticCurveTo(.17, .29, .12, .295); tsh.lineTo(-.12, .295); tsh.quadraticCurveTo(-.17, .29, -.175, .25); tsh.quadraticCurveTo(-.17, .12, -.12, 0);
    const tg = new T.ExtrudeGeometry(tsh, { depth: .15, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4, curveSegments: 20 }); tg.translate(0, 0, -.075);
    const cs = E.mesh(tg, M.shell, chest, 0, .0, .005); R.covers.push(cs);
    const jd = K.decal('JCB-01', .085, .026, '#e9eae8', '#1b1d22'); jd.position.set(.1, .24, .1115); chest.add(jd); R.covers.push(jd);
    const wd = K.decal('! PINCH POINT', .07, .016, '#ffd23f', '#1b1d22'); wd.position.set(-.11, .045, .1115); chest.add(wd); R.covers.push(wd);
    R.ledStrip = E.mesh(new T.BoxGeometry(.12, .008, .006), M.ledB, chest, 0, .02, .111); R.covers.push(R.ledStrip);
    const bay = box(chest, .15, .11, .01, .004, M.graP, 0, .15, .1105); R.covers.push(bay);
    // IMU / gyroscope module in the chest bay
    R.imu = grp(chest, 0, .15, .114);
    box(R.imu, .1, .075, .004, .001, M.pcb, 0, 0, .002);
    box(R.imu, .056, .044, .016, .004, M.alu, -.008, .002, .012);
    E.mesh(new T.BoxGeometry(.016, .016, .004), M.chip, R.imu, -.008, .006, .021);
    const il = K.decal('IMU  GYRO', .046, .011, '#aab1b8', '#1b1d22'); il.position.set(-.008, -.012, .0205); R.imu.add(il);
    [[.035, .02], [.035, .005], [.035, -.01], [.025, -.028]].forEach(p => E.mesh(new T.BoxGeometry(.006, .004, .004), M.chip, R.imu, p[0], p[1], .006));
    E.mesh(new T.BoxGeometry(.018, .008, .008), E.std(0xf0efe8, { roughness: .5 }), R.imu, .032, -.026, .008);
    R.imuLed = E.mesh(new T.SphereGeometry(.004, 10, 8), M.ledG, R.imu, .04, .03, .006);
    hose(R.imu, [[.032, -.03, .008], [.045, -.05, 0], [.04, -.07, -.03]], .0035, M.cable);
    R.door = grp(chest, -.085, .15, .142); const dr = box(R.door, .17, .125, .01, .004, M.shell, .085, 0, 0); R.covers.push(dr);
    K.panelLine(R.door, [.01, .058, .006], [.16, .058, .006]); K.panelLine(R.door, [.01, -.058, .006], [.16, -.058, .006]);
    K.bolts(R.door, [[.012, .052, .005], [.158, .052, .005], [.012, -.052, .005], [.158, -.052, .005]], .004);
    R.arm = [-1, 1].map(s => arm(R, chest, s));
    // neck + head
    R.neck = grp(chest, 0, .29, 0);
    E.mesh(new T.CylinderGeometry(.032, .036, .07, 28), M.gra, R.neck, 0, .03, 0); const nc = E.mesh(K.lathe([[.05, -.005], [.046, .03], [.038, .06]], 32), M.shellD, R.neck, 0, 0, -.01); R.covers.push(nc);
    hose(R.neck, [[.02, -.01, -.03], [.03, .03, -.04], [.02, .07, -.03]], .006, M.sleeve);
    R.head = grp(R.neck, 0, .065, 0);
    const hd = E.mesh(new T.SphereGeometry(.1, 40, 28), M.shell, R.head, 0, .11, -.005); hd.scale.set(.88, 1.12, 1.02);
    const vz = E.mesh(new T.SphereGeometry(.1025, 40, 20, PI / 2 - .75, 1.5, 1.12, .78), M.visor, R.head, 0, .11, -.005); vz.scale.set(.88, 1.12, 1.02);
    [-1, 1].forEach(q => {  });
    [-1, 1].forEach(q => { cylX(R.head, .03, .012, M.gra, q * .09, .11, -.01); });
    R.lidar = grp(R.head, 0, .228, -.01);
    E.mesh(new T.CylinderGeometry(.044, .05, .016, 36), M.gra, R.lidar, 0, .008, 0);
    R.lidSpin = grp(R.lidar, 0, .016, 0);
    E.mesh(new T.CylinderGeometry(.04, .04, .045, 36), M.graP, R.lidSpin, 0, .0225, 0);
    E.mesh(new T.CylinderGeometry(.0405, .0405, .016, 36, 1, true), M.visor, R.lidSpin, 0, .024, 0);
    E.mesh(new T.BoxGeometry(.006, .012, .004), M.ledR, R.lidSpin, 0, .024, .041);
    E.mesh(new T.BoxGeometry(.012, .036, .003), M.acc, R.lidSpin, .0, .0225, -.0405);
    E.mesh(new T.CylinderGeometry(.036, .04, .008, 36), M.alu, R.lidSpin, 0, .049, 0);
    R.covers.forEach(c => { c.userData.s0 = c.scale.clone(); });
    S.pose = { rest };
  }
  function curl(A, k, th) { A.fingers.forEach((f, i) => f.forEach((sg, j) => { sg.rotation.z = -A.s * k * [1.0, 1.25, .9][j] * (1 - i * .04); }));
    A.thumb.forEach((sg, j) => sg.rotation.z = -A.s * (th == null ? k : th) * [.6, .8][j]); }
  function rest(t) { const R = S.R;
    R.tilt.rotation.set(0, 0, 0); R.body.position.set(0, .93, 0); R.body.rotation.set(0, 0, 0); R.waist.rotation.set(0, Math.sin(t * .6) * .015, 0);
    R.neck.rotation.set(0, Math.sin(t * .45) * .1, 0); R.head.rotation.set(0, 0, 0);
    R.leg.forEach(L => { L.hp.rotation.set(0, 0, 0); L.kn.rotation.set(0, 0, 0); L.an.rotation.set(0, 0, 0); });
    R.arm.forEach(A => { A.sh.rotation.set(.03, 0, A.s * .07); A.el.rotation.set(-.18, 0, 0); A.wr.rotation.set(0, 0, 0); curl(A, .3); }); }
  // stand on the ground with the given knee bend (body height follows the leg geometry, feet flat)
  function crouch(k, lean) { const R = S.R;
    R.leg.forEach(L => { L.hp.rotation.x = -k * .5; L.kn.rotation.x = k; L.an.rotation.x = -k * .5; });
    R.body.position.y = .84 * Math.cos(k * .5) + .09; R.body.rotation.x = 0; R.waist.rotation.x = lean || 0; }
  // walking gait driven by distance travelled d (m): 1.0 m per full cycle, stance foot locked to the ground
  function gait(d, amp) { const R = S.R, ph = d * PI * 2, A = .3 * amp;
    const legF = (L, p) => { const h = -A * Math.sin(p), kn = (.05 + .62 * Math.pow(Math.max(0, Math.cos(p)), 1.5)) * amp;
      L.hp.rotation.set(h, 0, 0); L.kn.rotation.x = kn; L.an.rotation.x = -(h + kn) * .85; return .42 * Math.cos(h) + .42 * Math.cos(h + kn); };
    const hl = legF(R.leg[1], ph), hr = legF(R.leg[0], ph + PI);
    R.body.position.y = Math.max(hl, hr) + .09; R.body.rotation.set(.03 * amp, Math.sin(ph) * .06 * amp, Math.cos(ph) * .025 * amp);
    R.waist.rotation.y = -Math.sin(ph) * .09 * amp;
    R.arm.forEach(A2 => { const p = A2.s > 0 ? ph : ph + PI; A2.sh.rotation.set(.32 * amp * Math.sin(p), 0, A2.s * .08); A2.el.rotation.x = -.25 - .15 * amp * Math.max(0, -Math.sin(p)); }); }
  function setRob(st, x, z, ry, t) { const R = S.R; S.rob.visible = true; S.rob.position.set(x, 0, z); S.rob.rotation.set(0, ry || 0, 0);
    R.tilt.position.set(0, 0, 0); R.off.position.set(0, 0, 0);
    R.covers.forEach(c => { c.visible = st >= 3; c.scale.copy(c.userData.s0); }); R.imu.visible = st >= 3; R.door.rotation.y = 0;
    R.lidar.visible = st >= 5; R.lidar.position.y = .228; R.lidSpin.rotation.y = t * 9;
    R.arm.forEach(A => A.pads.forEach(p => { p.visible = st >= 7; p.scale.set(1, 1, 1); }));
    R.ledStrip.material.emissiveIntensity = 1.1 + .3 * Math.sin(t * 3); R.imuLed.visible = Math.sin(t * 9) > -.3;
    rest(t); }
  function pivot(px, pz, ax, ang) { const R = S.R; R.tilt.position.set(px, 0, pz); R.off.position.set(-px, 0, -pz); R.tilt.rotation.set(ax === 'x' ? ang : 0, 0, ax === 'z' ? ang : 0); }
  // walk the robot along a smooth path (list of [x,z]) at speed sp from shot time t0; returns progress
  function walkPath(pts, s, sp, t0, o) { o = o || {};
    const c = new T.CatmullRomCurve3(pts.map(p => V3(p[0], 0, p[1]))), L = c.getLength(), dur = L / sp + .8, tt = s - (t0 || 0);
    const k = E.smooth(E.cl(tt / dur, 0, 1)), u = E.cl(k, 0, 1), p = c.getPointAt(u), tg = c.getTangentAt(Math.min(.999, Math.max(.001, u)));
    S.rob.position.set(p.x, 0, p.z); S.rob.rotation.y = Math.atan2(tg.x, tg.z); const amp = E.cl(Math.min(tt, dur - tt) / .5, 0, 1);
    if (tt > 0 && tt < dur) gait(k * L, amp); return { k, L, d: k * L, done: tt >= dur }; }

  /* ---------- props: trash bag, lounger, debris ---------- */
  function bag(name) { const g = S[name] = K.prop(new T.Group());
    const ge = new T.IcosahedronGeometry(.2, 4), p = ge.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); const n = 1 + .07 * E.noise.noise3d(v.x * 11, v.y * 11, v.z * 11) + .03 * E.noise.noise3d(v.x * 30, v.y * 30, v.z * 30);
      v.multiplyScalar(n); v.y *= 1.3; if (v.y < -.2) v.y = -.2 + (v.y + .2) * .15; if (v.y > .17) { const q = E.ss(.17, .26, v.y); v.x *= 1 - .75 * q; v.z *= 1 - .75 * q; } p.setXYZ(i, v.x, v.y, v.z); }
    ge.computeVertexNormals(); const b = E.mesh(ge, M.bag, g, 0, .2, 0); g.userData.body = b;
    E.mesh(new T.CylinderGeometry(.012, .045, .1, 16), M.bag, g, 0, .48, 0);
    E.mesh(new T.TorusGeometry(.016, .005, 8, 16), M.tie, g, 0, .5, 0).rotation.x = PI / 2;
    [-1, 1].forEach(q => { const e = E.mesh(new T.BoxGeometry(.05, .012, .003), M.tie, g, q * .03, .52, 0); e.rotation.z = q * .6; });
    const ear = E.mesh(new T.ConeGeometry(.03, .07, 8), M.bag, g, 0, .56, 0); ear.rotation.z = .3;
    return g; }
  function lounger() { // a real pool lounger: aluminium frame, white PVC slats, wheels at the head end, a folded towel. Length along local x.
    const g = S.lng = K.prop(new T.Group()); const fr = K.real('metal', 0xc8cdd2, { dirt: .15 }), sl = K.real('plastic', 0xf0efe9, { repeat: [1, 1] });
    [-1, 1].forEach(z => { tube(g, [-.95, .32, z * .3], [.35, .32, z * .3], .016, fr); tube(g, [.35, .32, z * .3], [.7, .74, z * .3], .016, fr);
      tube(g, [-.85, .32, z * .3], [-.89, .015, z * .3], .015, fr); tube(g, [.25, .32, z * .3], [.29, .07, z * .3], .015, fr);
      E.mesh(new T.CylinderGeometry(.022, .022, .03, 14), M.rub, g, -.89, .015, z * .3);
      const wh = E.mesh(new T.CylinderGeometry(.065, .065, .03, 28), M.rub, g, .3, .065, z * .33); wh.rotation.x = PI / 2;
      const hb = E.mesh(new T.CylinderGeometry(.03, .03, .034, 18), sl, g, .3, .065, z * .33); hb.rotation.x = PI / 2; });
    tube(g, [-.92, .32, -.3], [-.92, .32, .3], .014, fr); tube(g, [.32, .32, -.3], [.32, .32, .3], .014, fr); tube(g, [.68, .72, -.3], [.68, .72, .3], .014, fr);
    for (let i = 0; i < 11; i++) box(g, .085, .014, .58, .005, sl, -.88 + i * .115, .335, 0);
    const bk = grp(g, .37, .34, 0); bk.rotation.z = .87; for (let i = 0; i < 5; i++) box(bk, .085, .014, .58, .005, sl, .02 + i * .1, .0, 0);
    box(g, .55, .03, .42, .012, K.real('fabric', 0x2f6fb0, { repeat: [4, 4] }), -.45, .36, 0);
    return g; }
  function debris() { S.paper = new T.InstancedMesh(new T.PlaneGeometry(.085, .06), new T.MeshStandardMaterial({ color: 0xf4f2ea, roughness: .8, side: T.DoubleSide }), 90);
    S.shred = new T.InstancedMesh(new T.PlaneGeometry(.09, .06), new T.MeshStandardMaterial({ color: 0x141518, roughness: .5, side: T.DoubleSide }), 40);
    S.cans = new T.InstancedMesh(new T.CylinderGeometry(.033, .033, .12, 16), K.real('metal', 0xc23a2a), 6);
    [S.paper, S.shred, S.cans].forEach(m => { m.castShadow = true; E.scene.add(m); m.visible = false; m.userData.seeds = Array.from({ length: m.count }, () => [E.rnd(), E.rnd(), E.rnd(), E.rnd()]); }); }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  function burst(o, age) { [S.paper, S.shred, S.cans].forEach((m, mi) => { m.visible = age > 0; if (age <= 0) return;
    m.userData.seeds.forEach((q, i) => { const a = q[0] * PI * 2, v = (1.2 + q[1] * 2.2) * (mi === 2 ? .6 : 1), up = 1.5 + q[2] * 3, drag = mi === 0 ? 1.8 : .6;
      const tt = age, hor = v * (1 - Math.exp(-drag * tt)) / drag; let y = o.y + up * tt - (mi === 0 ? 2.2 : 4.9) * tt * tt; if (y < .02) y = .02;
      _e.set(q[3] * 9 + tt * (mi === 2 ? 2 : 6) * (y > .03 ? 1 : 0), q[1] * 7 + tt * 3 * (y > .03 ? 1 : 0), q[2] * 5);
      _m.compose(V3(o.x + Math.cos(a) * hor, y, o.z + Math.sin(a) * hor), _q.setFromEuler(_e), V3(1, 1, 1)); m.setMatrixAt(i, _m); });
    m.instanceMatrix.needsUpdate = true; }); }

  function build() { mats(); boxBot(); robot(); bag('bag'); bag('bag2'); lounger(); debris();
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.scan = Pp(900, { color: 0xff2a1a, size: .09, opacity: 1 });
    S.spark = Pp(160, { color: 0xffc860, size: .04, opacity: 1, additive: true });
    S.dustp = Pp(220, { color: 0xb8a582, size: .14, opacity: .55 });
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.05, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
  }
  function setup() { T = E.THREE; K = E.buildWorld(E); build(); if (window.MESHDBG) { let n = 0; S.rob.traverse(o => { if (o.isMesh) n++; }); throw new Error('MESHES ' + n); } }
  function puff(o, age, k) { S.dustp.pts.visible = age > 0 && age < 2; if (!S.dustp.pts.visible) return; S.dustp.pts.material.opacity = .55 * (1 - age / 2) * (k || 1);
    S.dustp.set(q => { const a = q[0] * PI * 2, r = (.3 + q[1] * 1.3) * (1 - Math.exp(-age * 3)); return [o.x + Math.cos(a) * r, o.y + .05 + q[2] * .5 * (1 - Math.exp(-age * 2)), o.z + Math.sin(a) * r]; }); }
  function sparks(p) { S.spark.pts.visible = true; S.spark.set(q => { const ph = (q[0] + E.t * 2.2) % 1, a = q[1] * 6.283; return [p.x + Math.cos(a) * ph * .35, p.y + ph * .25 - ph * ph * .6, p.z + Math.sin(a) * ph * .35]; }); }
  function stars(h) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(h.x + Math.cos(a) * .17, h.y + .2 + Math.sin(a * 2) * .03, h.z + Math.sin(a) * .17); m.rotation.y = E.t * 4; }); }
  // lidar returns: red dots on the ground around the robot inside a sweeping arc, plus hits on nearby boxes / the fence
  function scan(c, t, k) { S.scan.pts.visible = k > 0; if (!k) return; const sw = t * 9;
    S.scan.set((q, i) => { const a = q[0] * PI * 2, d = ((sw - a) % (PI * 2) + PI * 2) % (PI * 2); if (d > 2.6 * k) return [0, -50, 0];
      const r = .7 + q[1] * 2.6; let x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, y = .03;
      if (S.obst && S.obst.visible) { const ox = S.obst.position.x, oz = S.obst.position.z; if (Math.abs(x - ox) < .34 && Math.abs(z - oz) < .3) y = .05 + q[2] * .45; }
      return [x, y, z]; }); }

  const BB = [.4, 3.0], RB = [.5, 3.2], BAGH = .74;
  const beats = [
    [ // 0 Your friend Jacob wants a robot to do his chores. He stacks some boxes, tapes on two mops for arms, and draws a face.
      (E, u, s) => { S.bb.visible = true; S.bb.position.set(BB[0], 0, BB[1]); const t0 = .4;
        [S.bbLegs, S.bbBody, S.bbHeadP].forEach((b, i) => { const base = [0, .42, .88][i], tt = s - t0 - i * 1.1; b.visible = tt >= 0; b.position.y = base + (tt >= 0 ? E.fallY(tt, .6, .25) : 0); });
        S.face.material.opacity = E.cl((s - 5.4) / .5, 0, 1);
        S.mops.forEach((m, i) => { const k = E.easeOutBack(E.cl((s - 3.6 - i * .5) / .5, 0, 1)); m.scale.setScalar(Math.max(.001, k)); });
        const j = K.jacob(-.75, 3.4, .8, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.2, 0, .15); j.aL.sh.rotation.set(-1.1, 0, -.15); j.aR.el.rotation.x = j.aL.el.rotation.x = -.5;
        E.move([.6, 1.25, 5.6], [.5, 1.2, 5.3], [.15, .8, 3.1], [.2, .8, 3.1], ease(u), 50); },
      // Boom, he has a robot.
      (E, u, s) => { S.bb.visible = true; S.bb.position.set(BB[0], 0, BB[1]);
        const j = K.jacob(-.55, 3.55, .5, 'stand', 'happy', E.t); j.aL.sh.rotation.set(0, 0, 2.5); j.aR.sh.rotation.set(0, 0, -.3);
        E.move([1.1, 1.15, 4.9], [1.0, 1.12, 4.7], [.35, .82, 3.0], [.35, .84, 3.0], ease(u), 50); },
      // He gives it a little push... and it falls flat on its face.
      (E, u, s) => { S.bb.visible = true; S.bb.position.set(BB[0], 0, BB[1]); const tf = W(0, 'falls') - .35, tt = E.t - tf, T0 = .75;
        let a = tt <= 0 ? 0 : tt < T0 ? (PI / 2) * Math.pow(tt / T0, 2) : PI / 2 - Math.abs(E.wobble(tt - T0, .1, 2.6, 6));
        if (tt > 0 && tt < .2) a += 0; S.bbPiv.rotation.x = a;
        if (tt > T0) { const h = E.cl((tt - T0) / .6, 0, 1); S.bbHeadP.position.set(0, .88 + E.easeOut(h) * .05, E.easeOut(h) * .32); S.bbHeadP.rotation.x = E.easeOut(h) * .9; puff(V3(BB[0], 0, BB[1] + 1.0), tt - T0, 1); if (tt - T0 < .25) E.shake = .1; }
        S.mops.forEach((m, i) => m.rotation.x = tt > T0 ? Math.sin((tt - T0) * 14) * .12 * Math.exp(-(tt - T0) * 3) : 0);
        const push = E.cl((E.t - (tf - .7)) / .5, 0, 1); const j = K.jacob(BB[0] - .05, BB[1] - .75, 0, 'stand', tt > T0 ? 'shock' : 'calm', E.t);
        j.aR.sh.rotation.set(-1.3 * Math.sin(push * PI) - .2, 0, .1); j.aR.el.rotation.x = -.2;
        E.move([3.1, 1.35, 5.4], [3.0, 1.3, 5.2], [.3, .75, 3.1], [.3, .55, 3.4], ease(u), 50); },
      // Jacob. Come on, bro.
      (E, u, s) => { S.bb.visible = true; S.bb.position.set(BB[0], 0, BB[1]); S.bbPiv.rotation.x = PI / 2; S.bbHeadP.position.set(0, .93, .32); S.bbHeadP.rotation.x = .9;
        const j = K.jacob(BB[0] - .05, BB[1] - .75, .1, 'stand', 'tired', E.t); j.aL.sh.rotation.set(-2.5, 0, -.3); j.aL.el.rotation.x = -1.9; j.head.rotation.x = .15;
        const h = j.head.getWorldPosition(V3()); E.look(h.x + .9, h.y - .05, h.z + 1.75, h.x + .1, h.y - .2, h.z, 50); }
    ],
    [ // 1 So he builds a metal skeleton with an electric motor in every joint.
      (E, u, s) => { setRob(1, RB[0], RB[1], 0, E.t); const R = S.R;
        const kT = E.easeOutBack(E.cl((u - .08) / .3, 0, 1)), kA = E.easeOutBack(E.cl((u - .35) / .3, 0, 1)), kH = E.easeOutBack(E.cl((u - .6) / .25, 0, 1));
        R.waist.position.y = .1 + (1 - kT) * 1.4; R.waist.visible = kT > 0;
        R.arm.forEach(A => { A.sh.position.x = A.s * (.21 + (1 - kA) * .7); A.sh.visible = kA > 0; });
        R.neck.position.y = .29 + (1 - kH) * .8; R.neck.visible = kH > 0;
        if (u > .08 && u < .95) sparks(wp(u < .35 ? R.waist : u < .6 ? R.arm[1].sh : R.neck));
        const j = K.jacob(-.75, 3.8, .55, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.4, 0, .1);
        E.move([-.3, 1.3, 5.7], [-.2, 1.25, 5.4], [.2, .95, 3.2], [.25, .95, 3.2], ease(u), 50); },
      // These are actuators.
      (E, u, s) => { setRob(1, RB[0], RB[1], 0, E.t); const A = S.R.arm[1], e = .9 + .7 * Math.sin(s * 2.2);
        A.sh.rotation.set(-.35, 0, .12); A.el.rotation.x = -e; curl(A, .3 + .3 * Math.sin(s * 2.2));
        const p = wp(A.el); lookAt(V3(p.x + .3, p.y + .05 - .02 * u, p.z + .26 - .03 * u), V3(p.x + .01, p.y - .04, p.z)); },
      // They turn electricity into motion.
      (E, u, s) => { setRob(1, RB[0], RB[1], -.25, E.t); const R = S.R, w = Math.sin(s * 1.6);
        crouch(.35 + .3 * w); R.arm.forEach(A => { A.sh.rotation.set(-.6 - .5 * w, 0, A.s * .15); A.el.rotation.x = -.6 - .3 * w; curl(A, .5 + .4 * w); });
        R.neck.rotation.y = Math.sin(s * 1.1) * .35;
        E.move([1.4, 1.15, 5.1], [1.3, 1.12, 4.9], [.45, .85, 3.2], [.45, .85, 3.2], ease(u), 50); }
    ],
    [ // 2 But the moment it lifts one foot, it tips right over.
      (E, u, s) => { setRob(1, RB[0], RB[1], 0, E.t); const R = S.R, L = R.leg[1];
        const kl = E.smooth(E.cl(s / .7, 0, 1)); L.hp.rotation.x = -.55 * kl; L.kn.rotation.x = 1.0 * kl; L.an.rotation.x = -.3 * kl;
        const tf = W(2, 'tips') - .3, tt = E.t - tf, T0 = .85, AMX = 1.39;
        let a = tt <= 0 ? 0 : tt < T0 ? AMX * Math.pow(tt / T0, 2.2) : AMX - Math.abs(E.wobble(tt - T0, .09, 2.4, 6));
        pivot(-.05, 0, 'z', -a);
        if (tt > 0) { const f = E.cl(tt / T0, 0, 1); R.arm.forEach(A => { A.sh.rotation.set(-.4 * f + Math.sin(E.t * 13 + A.s) * .25 * f * (tt < T0 ? 1 : 0), 0, A.s * (.07 + 1.1 * f)); A.el.rotation.x = -.6 * f; });
          R.neck.rotation.z = .3 * f; }
        if (tt > T0) { puff(wp(R.head), tt - T0, 1); if (tt - T0 < .3) E.shake = .12; }
        const j = K.jacob(-1.0, 3.7, .6, 'stand', tt > T0 ? 'shock' : 'calm', E.t);
        E.move([-.2, 1.3, 6.9], [-.1, 1.25, 6.7], [.6, .7, 3.2], [.9, .5, 3.2], ease(u), 50); },
      // Bro thought he cooked.
      (E, u, s) => { setRob(1, RB[0], RB[1], 0, E.t); const R = S.R; pivot(-.05, 0, 'z', -1.39); R.arm.forEach(A => { A.sh.rotation.set(-.4, 0, A.s * 1.17); A.el.rotation.x = -.6; });
        R.leg[1].hp.rotation.x = -.55; R.leg[1].kn.rotation.x = 1.0; R.neck.rotation.z = .3; R.neck.rotation.y = Math.sin(s * 2) * .15;
        const h = wp(R.head); stars(h);
        const j = K.jacob(h.x - .2, h.z - 1.2, .15, 'stand', 'tired', E.t); j.aL.sh.rotation.set(-2.5, 0, -.3); j.aL.el.rotation.x = -1.9;
        E.look(h.x + .6, .55, h.z + 1.55, h.x - .1, .6, h.z - .3, 50); }
    ],
    [ // 3 So he puts a tiny sensor in its chest that feels when it starts to tip.
      (E, u, s) => { setRob(3, RB[0], RB[1], 0, E.t); const R = S.R;
        R.covers.forEach((c, i) => { const k = E.easeOutBack(E.cl((u - i * .006) / .3, 0, 1)); c.scale.copy(c.userData.s0).multiplyScalar(Math.max(.001, k)); });
        R.door.rotation.y = -1.9; const ki = E.easeOutBack(E.cl((u - .38) / .3, 0, 1)); R.imu.position.z = .114 + (1 - ki) * .35; R.imu.visible = ki > 0;
        const c = wp(R.chest, [0, .15, 0]); const j = K.jacob(RB[0] - .85, RB[1] + .6, .9, 'stand', 'calm', E.t); j.aR.sh.rotation.set(-1.3, 0, .2);
        lookAt(V3(c.x + .3, c.y + .12, c.z + 1.25 - .2 * ease(u)), V3(c.x, c.y - .02, c.z)); },
      // This is a gyroscope.
      (E, u, s) => { setRob(3, RB[0], RB[1], 0, E.t); const R = S.R; R.door.rotation.y = -1.9; R.imuLed.visible = Math.sin(E.t * 12) > 0;
        const c = wp(R.imu); lookAt(V3(c.x + .1, c.y + .06, c.z + .3 - .04 * u), V3(c.x - .004, c.y, c.z + .01)); },
      // Now it catches itself and stays balanced.
      (E, u, s) => { setRob(3, RB[0], RB[1], 0, E.t); const R = S.R, L = R.leg[1];
        const kl = E.smooth(E.cl(s / .6, 0, 1)); L.hp.rotation.x = -.55 * kl; L.kn.rotation.x = 1.0 * kl; L.an.rotation.x = -.3 * kl;
        const tt = Math.max(0, s - .5), th = .17 * Math.exp(-tt * 1.3) * Math.sin(tt * 2.4);
        pivot(-.05, 0, 'z', -th); R.body.rotation.z = th * .9; R.leg[0].an.rotation.z = th * .4;
        R.arm.forEach(A => { A.sh.rotation.set(-.15, 0, A.s * (.12 + Math.max(0, A.s * th) * 6 + .25 * kl)); A.el.rotation.x = -.3; });
        R.imuLed.visible = true;
        const j = K.jacob(-.9, 3.9, .6, 'stand', 'happy', E.t);
        E.move([-.1, 1.3, 5.7], [0, 1.25, 5.5], [.4, .85, 3.2], [.45, .85, 3.2], ease(u), 50); }
    ],
    [ // 4 But it walks straight into the fence.
      (E, u, s) => { setRob(3, 0, 0, PI / 2, E.t); const R = S.R, th = W(4, 'fence') - .1, X1 = 11.73, v = .85;
        if (E.t < th) { const d = v * (th - E.t); S.rob.position.set(X1 - d, 0, 6); gait(-d + 40, 1); }
        else { const tt = E.t - th, back = .28 * (1 - Math.exp(-tt * 6)); S.rob.position.set(X1 - back, 0, 6); rest(E.t);
          R.body.rotation.x = -E.wobble(tt, .22, 1.6, 3.5); R.neck.rotation.x = -E.wobble(tt, .3, 2, 4); R.arm.forEach(A => { A.sh.rotation.set(.4 * Math.exp(-tt * 2), 0, A.s * (.07 + .5 * Math.exp(-tt * 2))); });
          if (tt < .3) E.shake = .1; puff(V3(11.85, .9, 6), tt * .6, .5); }
        const j = K.jacob(9.4, 3.9, .9, 'stand', E.t > th ? 'shock' : 'calm', E.t);
        E.move([9.0, 1.5, 9.0], [9.2, 1.48, 8.8], [11.0, 1.0, 5.7], [11.2, 1.0, 5.7], ease(u), 50); },
      // It can't see anything.
      (E, u, s) => { setRob(3, 0, 0, PI / 2, E.t); const R = S.R, th = .85, X1 = 11.73;
        if (s < th) { const d = .8 * (th - s); S.rob.position.set(X1 - d, 0, 6); gait(-d + 40, E.cl(d * 3, 0, 1)); }
        else { const tt = s - th, back = .25 * (1 - Math.exp(-tt * 6)); S.rob.position.set(X1 - back, 0, 6); rest(E.t); R.body.rotation.x = -E.wobble(tt, .2, 1.6, 3.5); R.neck.rotation.x = -E.wobble(tt, .3, 2, 4); if (tt < .25) E.shake = .08; }
        const j = K.jacob(10.3, 7.6, 2.6, 'stand', 'tired', E.t); j.aR.sh.rotation.set(-2.4, 0, .3); j.aR.el.rotation.x = -1.9; j.head.rotation.x = .2;
        const h = wp(R.head, [0, .1, 0]); E.look(h.x - .2, h.y + .05, h.z + 1.15, h.x + .05, h.y - .15, h.z, 50); }
    ],
    [ // 5 So he adds a spinning laser on its head that measures how far away everything is.
      (E, u, s) => { setRob(5, 2.5, 5.4, 0, E.t); const R = S.R, k = E.easeOutBack(E.cl((u - .1) / .4, 0, 1)); R.lidar.position.y = .228 + (1 - k) * .7; R.lidSpin.rotation.y = E.t * 9 * k;
        if (k > .97) scan(wp(S.rob), E.t, E.cl((u - .55) * 3, 0, 1));
        const j = K.jacob(1.55, 5.9, .9, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.3, 0, .2);
        const h = wp(R.head); E.move([h.x + .4, h.y + .2, h.z + 1.6], [h.x + .35, h.y + .15, h.z + 1.4], [h.x, h.y - .3, h.z], [h.x, h.y - .25, h.z], ease(u), 50); },
      // This is lidar.
      (E, u, s) => { setRob(5, 2.5, 5.4, 0, E.t); const R = S.R; R.neck.rotation.y = Math.sin(s * .8) * .2; scan(wp(S.rob), E.t, 1);
        const h = wp(R.lidar, [0, .03, 0]); lookAt(V3(h.x + .3, h.y + .14, h.z + .55 - .05 * u), V3(h.x, h.y - .08, h.z)); },
      // Now it walks around things.
      (E, u, s) => { setRob(5, 2.5, 5.4, 0, E.t); S.obst.visible = true; const r = walkPath([[3.0, 6.4], [3.7, 7.25], [4.7, 7.25], [5.4, 6.5]], s + 1.3, 1.0, 0);
        scan(wp(S.rob), E.t, 1); S.R.neck.rotation.y = Math.sin(s * 1.3) * .3;
        const rp = wp(S.rob); E.look(E.lp(rp.x, 4.3, .4), 3.0, 11.8, E.lp(rp.x, 4.3, .4), .6, 6.4, 50); }
    ],
    [ // 6 But when it grabs the trash bag,
      (E, u, s) => { setRob(5, 1.8, 5.75, 0, E.t); const R = S.R, A = R.arm[0], tg = W(6, 'grabs') + .1;
        const reach = (kr, kl) => { crouch(1.1 * kr * (1 - kl), .45 * kr * (1 - kl)); A.sh.rotation.set(-.25 * kr - .75 * kl, 0, -.08); A.el.rotation.x = -.1 * kr - .5 * kl; };
        if (S.bagX == null) { reach(1, 0); const h0 = wp(A.wr, [0, -.1, 0]); S.bagX = h0.x; S.bagZ = h0.z; S.bagY0 = h0.y; }
        const kr = E.smooth(E.cl((E.t - (tg - .9)) / .9, 0, 1)), kl = E.smooth(E.cl((E.t - tg - .1) / .9, 0, 1));
        reach(kr, kl); curl(A, E.t > tg ? 1.0 : .2);
        S.bag.visible = true; const hand = wp(A.wr, [0, -.1, 0]);
        if (E.t < tg) { S.bag.position.set(S.bagX, Math.max(0, S.bagY0 - BAGH), S.bagZ); } else S.bag.position.set(hand.x, Math.max(0, hand.y - BAGH), hand.z);
        const j = K.jacob(.7, 6.4, .9, 'stand', 'calm', E.t);
        E.move([3.9, 1.3, 8.0], [3.7, 1.28, 7.7], [1.7, .8, 6.0], [1.7, .9, 6.0], ease(u), 50); },
      // it squeezes so hard the bag explodes.
      (E, u, s) => { setRob(5, 1.8, 5.75, 0, E.t); const R = S.R, A = R.arm[0]; A.sh.rotation.set(-1.0, 0, -.08); A.el.rotation.x = -.6;
        const te = W(6, 'explodes'), sq = E.cl((E.t - (te - 1.1)) / 1.1, 0, 1); curl(A, 1.0 + .35 * sq, 1.2);
        const hand = wp(A.wr, [0, -.1, 0]); S.bag.visible = E.t < te; S.bag.position.set(hand.x, hand.y - BAGH, hand.z);
        S.bag.userData.body.scale.set(1 + .2 * sq + Math.sin(E.t * 40) * .02 * sq, 1 - .12 * sq, 1 + .18 * sq);
        burst(V3(hand.x, hand.y - .3, hand.z), E.t - te); if (E.t > te && E.t - te < .3) E.shake = .12;
        E.look(hand.x - .75, hand.y + .2, hand.z + .8, hand.x + .05, hand.y - .18, hand.z, 50); },
      // That's an L.
      (E, u, s) => { setRob(5, 1.8, 5.75, 0, E.t); const R = S.R, A = R.arm[0]; A.sh.rotation.set(-1.0, 0, -.08); A.el.rotation.x = -.6; curl(A, 1.35, 1.2);
        const hand = wp(A.wr, [0, -.1, 0]); burst(V3(hand.x, hand.y - .3, hand.z), E.t - W(6, 'explodes'));
        const j = K.jacob(.7, 6.4, .5, 'stand', 'tired', E.t); j.aL.sh.rotation.set(-2.5, 0, -.3); j.aL.el.rotation.x = -1.9;
        E.move([1.5, 1.45, 8.9], [1.4, 1.4, 8.6], [1.2, 1.0, 6.0], [1.2, 1.0, 6.0], ease(u), 50); }
    ],
    [ // 7 So he puts pads in its fingertips that feel how hard it's squeezing.
      (E, u, s) => { setRob(7, 1.8, 5.75, 0, E.t); const R = S.R, A = R.arm[0]; A.sh.rotation.set(-1.3, 0, -.12); A.el.rotation.x = -1.85; A.wr.rotation.y = 1.57; curl(A, .15, .3);
        A.pads.forEach((p, i) => { const k = E.easeOutBack(E.cl((u - .15 - i * .06) / .25, 0, 1)); p.scale.setScalar(Math.max(.001, k)); p.visible = k > 0; });
        const h = wp(A.wr, [0, .09, 0]); lookAt(V3(h.x + .06, h.y - .02, h.z + .42 - .06 * u), V3(h.x, h.y, h.z)); },
      // These are force sensors.
      (E, u, s) => { setRob(7, 1.8, 5.75, 0, E.t); const R = S.R, A = R.arm[0]; A.sh.rotation.set(-1.3, 0, -.12); A.el.rotation.x = -1.85; A.wr.rotation.y = 1.57;
        curl(A, .15 + .35 * E.smooth(E.cl(s / 1.4, 0, 1)), .3); A.led.material = M.ledG;
        const h = wp(A.fingers[1][2]); lookAt(V3(h.x + .05, h.y - .02, h.z + .25 - .03 * u), V3(h.x, h.y - .01, h.z)); },
      // Now it holds the bag gently.
      (E, u, s) => { setRob(7, 1.8, 6.0, PI / 2, E.t); const R = S.R, A = R.arm[0]; A.led.material = M.ledG;
        walkPath([[1.4, 6.2], [4.6, 6.2]], s, .75, 0); A.sh.rotation.set(-.45, 0, -.12); A.el.rotation.x = -.35; curl(A, .85);
        S.bag2.visible = true; const hand = wp(A.wr, [0, -.1, 0]); S.bag2.position.set(hand.x, hand.y - BAGH, hand.z); S.bag2.rotation.z = Math.sin(E.t * 3.4) * .06;
        const j = K.walk(K.j, [.9, 5.2], [3.9, 5.2], s, { speed: .72, faceTo: PI / 2 }); K.j.face('happy', E.t);
        const r = wp(S.rob); E.look(r.x - .3, 1.5, r.z + 3.6, r.x + .3, .85, r.z + .4, 50); },
      // Then it decides your neighbor's lawn chair is trash too,
      (E, u, s) => { setRob(7, 15.4, 5.05, PI, E.t); const R = S.R, k = E.smooth(E.cl((s - .5) / 1.6, 0, 1)), kd = E.smooth(E.cl(s / .5, 0, 1)) * (1 - k);
        crouch(.75 * kd, .35 * kd); R.arm.forEach(A => { A.sh.rotation.set(-.8 * (1 - k) * kd - 2.75 * k, 0, A.s * .25); A.el.rotation.x = -.3 * (1 - k); curl(A, .9); });
        S.lng.visible = true; S.lng.position.set(15.4, E.lp(0, 1.55, k), E.lp(4.05, 5.05, k)); S.lng.rotation.set(0, 0, 0);
        R.neck.rotation.y = .25 * (1 - kd); if (s < .5) R.neck.rotation.x = .3;
        E.move([12.5, 1.9, 8.9], [12.7, 1.95, 8.6], [15.5, 1.0, 4.4], [15.5, 1.3, 4.5], ease(u), 50); },
      // and throws it in the pool.
      (E, u, s) => { setRob(7, 15.4, 5.05, PI, E.t); const R = S.R, tp = W(7, 'pool') - .05, tr = Math.min(tp - .55, E.t - s + .3);
        const wind = E.cl((E.t - (tr - .3)) / .3, 0, 1), rel = E.cl((E.t - tr) / .2, 0, 1);
        R.body.rotation.x = -.18 * wind + .45 * rel * Math.exp(-Math.max(0, E.t - tr - .2) * 2); R.arm.forEach(A => { A.sh.rotation.set(-2.75 - .3 * wind + 1.6 * rel, 0, A.s * .25); A.el.rotation.x = -.3 * (1 - rel); curl(A, .9 - .6 * rel); });
        S.lng.visible = true; const P0 = V3(15.4, 1.55 + .1 * wind, 5.05 + .15 * wind), P1 = V3(18.4, .2, -.9);
        if (E.t < tr) { S.lng.position.copy(P0); S.lng.rotation.set(0, 0, 0); }
        else if (E.t < tp) { const f = (E.t - tr) / (tp - tr); S.lng.position.set(E.lp(P0.x, P1.x, f), E.lp(P0.y, P1.y, f) + Math.sin(f * PI) * 2.2, E.lp(P0.z, P1.z, f)); S.lng.rotation.set(f * 2.4, f * .6, f * .9); }
        else { const tt = E.t - tp; S.lng.position.set(P1.x, .24 - .1 * Math.exp(-tt * 3) * Math.cos(tt * 5) + Math.sin(E.t * 1.7) * .015, P1.z); S.lng.rotation.set(2.4 + .04 * Math.sin(E.t * 1.3), .6, .9 - Math.PI * .28 * (1 - Math.exp(-tt * 2))); }
        if (E.t > tp) { K.splash([18.4, .3, -.9], E.t - tp, 1.9); if (E.t - tp < .45) E.shake = .14; }
        const j = K.jacob(13.2, 4.6, 2.0, 'stand', E.t > tp ? 'shock' : 'calm', E.t);
        E.look(12.6, 3.3, 9.6, 16.8, .9, 1.6, 50); }
    ],
    [ // 8 Great job, Jacob. You built a robot. What should he build next?
      (E, u, s) => { setRob(7, .6, 3.1, -.2, E.t); const R = S.R, A = R.arm[1]; A.sh.rotation.set(-.15, 0, 2.55 + .18 * Math.sin(E.t * 5.5)); A.el.rotation.x = -.55; curl(A, .1, .1);
        R.neck.rotation.y = -.15; const j = K.jacob(-.55, 3.35, .25, 'wave', 'happy', E.t);
        E.move([.15, 1.3, 6.5], [.1, 1.45, 7.4], [.05, 1.0, 3.2], [.05, 1.05, 3.2], ease(u), 50); }
    ]
  ];
  const cuts = [['Boom', 'gives', 'Jacob'], ['These', 'They'], ['Bro'], ['This', 'Now'], ["can't"], ['This', 'Now'], ['squeezes', "That's"], ['These', 'Now', 'Then', 'throws'], []];
  const pre = () => { K.reset(); [S.scan, S.spark, S.dustp].forEach(p => p.pts.visible = false); [S.paper, S.shred, S.cans].forEach(m => m.visible = false); S.stars.visible = false;
    S.face.material.opacity = 1;
    S.bbPiv.rotation.set(0, 0, 0); S.bbHeadP.position.set(0, .88, 0); S.bbHeadP.rotation.set(0, 0, 0); [S.bbLegs, S.bbBody, S.bbHeadP].forEach(b => b.visible = true); S.bbLegs.position.y = 0; S.bbBody.position.y = .42;
    S.mops.forEach(m => { m.scale.setScalar(1); m.rotation.x = 0; });
    const R = S.R; R.waist.position.y = .1; R.waist.visible = true; R.neck.position.y = .29; R.neck.visible = true; R.arm.forEach(A => { A.sh.position.x = A.s * .21; A.sh.visible = true; A.led.material = M.ledB; }); R.imu.position.z = .114;
    S.bag.userData.body.scale.set(1, 1, 1); S.bag2.rotation.set(0, 0, 0); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  // hero stills (model check): final stage close-ups
  const heroShots = [
    (E_, u, s) => { pre(); setRob(7, .5, 3.2, .4, 3.2); S.R.lidSpin.rotation.y = 1; lookAt(V3(-.1, 1.1, 5.35), V3(.5, .88, 3.2)); },
    (E_, u, s) => { pre(); setRob(7, .5, 3.2, .4, 3.2); const h = wp(S.R.head, [0, .06, 0]); lookAt(V3(h.x + .35, h.y + .05, h.z + .95), V3(h.x - .02, h.y - .2, h.z)); },
    (E_, u, s) => { pre(); setRob(7, 1.8, 5.75, 0, 3.2); const A = S.R.arm[0]; A.sh.rotation.set(-1.3, 0, -.12); A.el.rotation.x = -1.85; A.wr.rotation.y = 1.57; curl(A, .15, .3); A.led.material = M.ledG;
      const h = wp(A.wr, [0, .09, 0]); lookAt(V3(h.x + .06, h.y - .02, h.z + .4), V3(h.x, h.y, h.z)); },
    (E_, u, s) => { pre(); const j = K.jacob(0, 3, 0, 'stand', 'happy', E.t); const h = j.head.getWorldPosition(V3()); E.look(h.x + .05, h.y + .02, h.z + .55, h.x, h.y, h.z, 50); },
  ];
  return { setup: () => { setup(); S.obst = new T.Group(); S.obst.isObst = true; K.prop(S.obst);
      // obstacle: two leftover moving boxes on the lawn (real cardboard, tape, labels)
      const ob = (w, h, d, x, z, ry, y) => { const b = new T.Group(); b.position.set(x, y || 0, z); b.rotation.y = ry; S.obst.add(b); E.mesh(K.bevelBox(w, h, d, .01), M.card, b, 0, h / 2, 0); E.mesh(new T.BoxGeometry(.072, .003, d + .006), M.tape, b, 0, h + .001, 0);
        const l = K.decal('THIS SIDE UP', w * .5, .05, '#c39b6a', '#3a2a1c'); l.position.set(0, h * .5, d / 2 + .002); b.add(l); };
      ob(.52, .46, .4, 0, 0, .3); ob(.46, .42, .36, .05, .02, -.2, .46); ob(.34, .3, .32, .55, .3, .8);
      S.obst.position.set(4.3, 0, 6.2);
      // where the trash bag sits: under the robot's right hand at the bottom of its reach
      [S.bag, S.bag2].forEach(b => b.scale.set(1, 1.32, 1)); }, beats, cuts, heroShots };
})();
