/* Jacob builds a train (build format). A backyard ride-on miniature railway, like the real 7 1/4 inch (184 mm) gauge
   garden railways: steel rails ~35 mm tall with a head, web and foot, on wooden ties ~0.4 m long; sit-astride riding cars
   ~1.5 m long, ~0.36 m wide, seat ~0.4 m up, each on two pivoting bogies (trucks) with two wheelsets; wheels ~0.13 m across with
   the flange on the INSIDE edge and a coned tread (real taper about 1 in 20, drawn a little stronger here so it reads);
   a battery-electric diesel-outline switcher locomotive (~1:8 of a 13.6 m end-cab switcher: long hood, cab at the rear,
   end platforms with handrails, safety-stripe ends) with traction motors geared to the axles, driven from a riding
   trolley behind it; knuckle couplers on every car.
   Track: straight from (-10, 12) to (-10, 6.5) heading -z, a 7.5 m radius curve to (-2.5, -1), straight to the end at (9.5, -1),
   pointing at the neighbor's pool (x 14.5..23.5, z -4..2).
   Stages: wheels 0 flat, 1 flanged, 2 flanged + tapered tread. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const G = .184, WR = .065, TIE = .05, RAIL = .036, RT = TIE + RAIL, AXY = RT + WR;     // gauge, wheel radius, tie top, rail top, axle height
  const CR = 7.5, CC = [-2.5, 6.5], L1 = 5.5, L2 = Math.PI / 2 * CR, L3 = 12, LT = L1 + L2 + L3;

  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 12), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const hose = (g, pts, r, mat) => E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2]))), 64, r, 8, false), mat, g, 0, 0, 0);

  /* track path: s (m) -> x, z, heading h (atan2(dx, dz), so a group with rotation.y = h faces along the track with local +z) */
  function P(s) {
    if (s < 0) { const p = P(0); return { x: p.x, z: p.z - s, h: Math.PI }; }
    if (s < L1) return { x: -10, z: 12 - s, h: Math.PI };
    if (s < L1 + L2) { const th = Math.PI + (s - L1) / CR; return { x: CC[0] + Math.cos(th) * CR, z: CC[1] + Math.sin(th) * CR, h: Math.atan2(-Math.sin(th), Math.cos(th)) }; }
    return { x: -2.5 + (s - L1 - L2), z: -1, h: Math.PI / 2 };
  }

  let M;
  function mats() {
    M = {
      tie: K.real('wood', 0x7a5a3c, { repeat: [1, .3], dirt: .4 }), rail: K.real('rust', 0x6e5a4a, { repeat: [4, .2] }), railTop: K.real('metal', 0xb9bec4, { repeat: [4, .2] }),
      wheel: K.real('metal', 0x8a9097, { dirt: .3 }), wheelTread: K.real('metal', 0xc4c9cf), dark: K.real('metal', 0x2e3136, { dirt: .3 }), black: K.real('paint', 0x1d1f22, { dirt: .3 }),
      body: K.real('paint', 0x2f5a3e, { dirt: .2 }), bodyC: K.real('paint', 0x2f5a3e), yellow: K.real('paint', 0xe0b028, { dirt: .25 }), red: K.real('paint', 0xa8322d, { dirt: .25 }),
      grey: K.real('paint', 0x5d6268, { dirt: .3 }), seat: K.real('wood', 0xb58a58, { repeat: [3, 1], dirt: .2 }), chrome: K.real('chrome', 0xe9edf1), rub: K.real('rubber', 0x1c1d20),
      glass: K.glass(0x9fc7e0), lamp: E.std(0xfff6dc, { emissive: 0xffe6a0, emissiveIntensity: .8, roughness: .2 }), wagon: K.real('paint', 0xb3342b, { dirt: .3 }), rope: K.real('fabric', 0xc8b48a, { repeat: [8, 1] }),
      spark: null,
    };
  }

  /* ---------- track: ties + rail segments (I-section), laid along the path ---------- */
  function track() {
    const g = S.track = K.prop(new T.Group()); S.ties = []; S.rails = [];
    const nT = Math.floor(LT / .42), tg = K.bevelBox(.42, .06, .09, .01);
    const tim = new T.InstancedMesh(tg, M.tie, nT + 1); tim.castShadow = tim.receiveShadow = true; g.add(tim); S.tim = tim; S.nT = nT;
    // rail profile: foot 50 mm, web 8 mm, head 25 mm, 36 mm tall
    const sh = new T.Shape(); [[-.025, 0], [.025, 0], [.025, .006], [.005, .01], [.004, .026], [.0125, .028], [.0125, .036], [-.0125, .036], [-.0125, .028], [-.004, .026], [-.005, .01], [-.025, .006]].forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]));
    const SEG = .3, rg = new T.ExtrudeGeometry(sh, { depth: SEG + .004, bevelEnabled: false }); rg.translate(0, 0, -SEG / 2);
    const nR = Math.ceil(LT / SEG); S.nR = nR;
    S.rim = [-1, 1].map(() => { const im = new T.InstancedMesh(rg, M.rail, nR); im.castShadow = true; g.add(im); return im; });
    const capG = new T.BoxGeometry(.025, .004, SEG + .004); S.cap = [-1, 1].map(() => { const im = new T.InstancedMesh(capG, M.railTop, nR); g.add(im); return im; });
    const clipG = new T.BoxGeometry(.03, .012, .03); S.clip = new T.InstancedMesh(clipG, M.dark, (nT + 1) * 4); g.add(S.clip);
    S.trackLen = LT; layTrack(1, 1);
    // end of the track: nothing (that's the joke), plus a spare stack of ties
    for (let i = 0; i < 4; i++) box(g, .42, .06, .09, .01, M.tie, -13 + (i % 2) * .05, .03 + i * .06, 9 + (i % 2 ? .3 : 0)).rotation.y = i % 2 ? Math.PI / 2 : 0;
  }
  // kTies, kRails: 0..1 how much of the track (by length) has ties / rails, ties drop in with a little bounce
  function layTrack(kT, kR, s0) {
    const mx = new T.Matrix4(), q = new T.Quaternion(), up = V3(0, 1, 0), one = V3(1, 1, 1), zero = V3(0, 0, 0);
    for (let i = 0; i <= S.nT; i++) { const s = i * .42, p = P(s), vis = s / LT <= kT; const drop = s0 == null ? 0 : Math.max(0, 1 - E.cl((kT * LT - s) / 1.2, 0, 1));
      q.setFromAxisAngle(up, p.h); mx.compose(V3(p.x, .03 + drop * .6, p.z), q, vis ? one : zero); S.tim.setMatrixAt(i, mx);
      [-1, 1].forEach((sd, k) => [-1, 1].forEach((ss, k2) => { const o = sd * G / 2 + ss * .022, c = Math.cos(p.h), sn = Math.sin(p.h);
        mx.compose(V3(p.x + c * o, .066, p.z - sn * o), q, (vis && s / LT <= kR) ? one : zero); S.clip.setMatrixAt(i * 4 + k * 2 + k2, mx); })); }
    S.tim.instanceMatrix.needsUpdate = true; S.clip.instanceMatrix.needsUpdate = true;
    [-1, 1].forEach((sd, k) => { for (let i = 0; i < S.nR; i++) { const s = (i + .5) * .3, p = P(Math.min(s, LT - .15)), c = Math.cos(p.h), sn = Math.sin(p.h), o = sd * (G / 2 + .0125);
      const vis = s / LT <= kR, slide = s0 == null ? 0 : Math.max(0, (s - (kR * LT - 1.5)) / 1.5);
      q.setFromAxisAngle(up, p.h); mx.compose(V3(p.x + c * o + sd * c * slide * .5, TIE + slide * .3, p.z - sn * o - sd * sn * slide * .5), q, vis ? one : zero); S.rim[k].setMatrixAt(i, mx);
      mx.compose(V3(p.x + c * o + sd * c * slide * .5, TIE + RAIL - .001 + slide * .3, p.z - sn * o - sd * sn * slide * .5), q, vis ? one : zero); S.cap[k].setMatrixAt(i, mx); }
      S.rim[k].instanceMatrix.needsUpdate = true; S.cap[k].instanceMatrix.needsUpdate = true; });
  }

  /* ---------- wheelsets: 3 profiles (flat, flanged, flanged + coned tread) ---------- */
  const profs = [
    [[0, -.028], [.06, -.028], [.065, -.026], [.065, .026], [.06, .028], [0, .028]],
    [[0, -.03], [.06, -.03], [.065, -.026], [.065, .016], [.068, .019], [.079, .023], [.081, .027], [.078, .031], [.06, .032], [0, .032]],
    [[0, -.03], [.055, -.03], [.0595, -.027], [.0605, -.02], [.065, .016], [.068, .019], [.079, .023], [.081, .027], [.078, .031], [.06, .032], [0, .032]],
  ];
  let WG;
  function wheelGeos() { WG = profs.map(pr => { const g = K.lathe(pr, 48); g.rotateZ(Math.PI / 2); return g; }); }   // lathe axis -> x (axle axis); +x = inner side
  function wheelset(parent, x, z) {   // parent local: +z along the track, axle along x
    const ws = new T.Group(); ws.position.set(x, 0, z); parent.add(ws); ws.userData.spin = new T.Group(); ws.add(ws.userData.spin); const sp = ws.userData.spin;
    tube(sp, [-G / 2 - .03, 0, 0], [G / 2 + .03, 0, 0], .012, M.wheel, 12);
    ws.userData.w = [-1, 1].map(s => { const wg = new T.Group(); wg.position.x = s * G / 2; wg.scale.x = s; sp.add(wg);       // flange toward the centre
      const v = WG.map((geo, k) => { const m = E.mesh(geo, k === 0 ? M.wheel : M.wheel, wg, 0, 0, 0); return m; });
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; E.mesh(new T.CylinderGeometry(.006, .006, .012, 6), M.dark, wg, .03, Math.cos(a) * .03, Math.sin(a) * .03).rotation.z = Math.PI / 2; }
      return v; });
    return ws;
  }
  function setProf(ws, k) { ws.userData.w.forEach(v => v.forEach((m, i) => m.visible = i === k)); }

  /* ---------- bogie (truck): side frames, springs, journal boxes, 2 wheelsets ---------- */
  function bogie(parent, z) {
    const b = new T.Group(); b.position.set(0, 0, z); parent.add(b); b.userData.ws = [];
    [-.11, .11].forEach(wz => b.userData.ws.push(wheelset(b, 0, wz)));
    [-1, 1].forEach(s => { const x = s * (G / 2 + .055);
      box(b, .012, .05, .34, .006, M.dark, x, .005, 0);                                   // side frame
      [-.11, .11].forEach(wz => { box(b, .03, .04, .04, .006, M.grey, x, 0, wz); E.mesh(new T.CylinderGeometry(.012, .012, .02, 12), M.dark, b, x + s * .02, 0, wz).rotation.z = Math.PI / 2; });   // axle boxes
      const hel = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2 * 5; hel.push([x + Math.cos(a) * .012, .03 + i / 40 * .04, Math.sin(a) * .012]); } hose(b, hel, .003, M.yellow);   // coil spring
      box(b, .01, .03, .05, .004, M.dark, x - s * .012, -.012, -.11 - .045); box(b, .01, .03, .05, .004, M.dark, x - s * .012, -.012, .11 + .045); });   // brake shoes
    box(b, G + .14, .02, .06, .005, M.dark, 0, .07, 0);                                   // bolster
    E.mesh(new T.CylinderGeometry(.025, .025, .02, 20), M.grey, b, 0, .085, 0);          // centre pivot
    return b;
  }
  /* knuckle coupler on a car end (local +z or -z), knuckle opens/closes */
  function coupler(parent, z, dir) {
    const c = new T.Group(); c.position.set(0, .2, z); c.rotation.y = dir > 0 ? 0 : Math.PI; parent.add(c);
    box(c, .04, .03, .12, .006, M.dark, 0, 0, .06);                                       // shank
    box(c, .07, .05, .04, .008, M.dark, 0, 0, .13);                                       // head
    const kn = new T.Group(); kn.position.set(.03, 0, .15); c.add(kn); c.userData.kn = kn;
    box(kn, .028, .045, .05, .008, M.dark, -.012, 0, .02);                                 // knuckle
    E.mesh(new T.CylinderGeometry(.006, .006, .06, 8), M.chrome, c, .03, 0, .15);          // knuckle pin
    tube(c, [-.04, .04, .12], [-.1, .06, .12], .004, M.chrome);                             // uncoupling lever
    return c;
  }

  /* ---------- riding car (sit-astride), optional pedal crank ---------- */
  function ridingCar(len, pedal) {
    const g = new T.Group(); g.userData.len = len; const bz = len / 2 - .3;
    g.userData.bog = [bogie(g, -bz), bogie(g, bz)];
    const fr = new T.Group(); fr.position.y = AXY; g.add(fr); g.userData.body = fr;
    [-1, 1].forEach(s => { box(fr, .03, .08, len, .008, M.black, s * .16, .12, 0);         // side sills (steel channel)
      box(fr, .14, .015, len - .1, .004, K.real('wood', 0x8f6a44, { repeat: [2, 1] }), s * .27, .06, 0); // footboards
      [-.3, .3].forEach(z => tube(fr, [s * .17, .1, z * len / 1.6], [s * .27, .065, z * len / 1.6], .008, M.black)); });
    [-1, 1].forEach(e => { box(fr, .4, .1, .04, .008, M.red, 0, .12, e * len / 2); K.bolts(fr, [[-.15, .14, e * (len / 2 + .021)], [.15, .14, e * (len / 2 + .021)]], .006);   // buffer beams
      g.userData['c' + (e > 0 ? 'F' : 'R')] = coupler(g, e * len / 2, e); });
    for (let i = 0; i < 3; i++) box(fr, .3, .025, len - .12, .006, M.seat, 0, .17 + i * .0001, 0).scale.set(1 - i * .0, 1, 1);
    box(fr, .3, .03, len - .12, .008, M.seat, 0, .175, 0); [-.1, 0, .1].forEach(x => box(fr, .004, .002, len - .14, .001, E.std(0x5a4128), x, .192, 0));
    box(fr, .2, .05, len - .3, .02, K.real('fabric', 0x3d4a5a, { repeat: [2, 4] }), 0, .215, 0);   // seat pad
    if (pedal) { const pc = new T.Group(); pc.position.set(0, .12, len / 2 - .25); fr.add(pc); g.userData.crank = pc;
      E.mesh(new T.CylinderGeometry(.08, .08, .006, 32), M.dark, pc, .06, 0, 0).rotation.z = Math.PI / 2;            // chainring
      [-1, 1].forEach(s => { const arm = new T.Group(); arm.rotation.x = s > 0 ? 0 : Math.PI; arm.position.x = s * .07; pc.add(arm); box(arm, .015, .16, .02, .005, M.chrome, 0, -.08, 0);
        box(arm, .09, .02, .05, .006, M.rub, s * .05, -.16, 0); });
      tube(fr, [.06, .12 - .08, len / 2 - .25], [.06, -.06, -len / 2 + .4], .004, M.dark); tube(fr, [.06, .12 + .08, len / 2 - .25], [.06, -.02, -len / 2 + .4], .004, M.dark);   // chain
      box(fr, .03, .25, .03, .006, M.dark, 0, .3, len / 2 - .08); tube(fr, [-.2, .42, len / 2 - .08], [.2, .42, len / 2 - .08], .012, M.chrome); [-1, 1].forEach(s => tube(fr, [s * .14, .42, len / 2 - .08], [s * .2, .42, len / 2 - .08], .018, M.rub)); }
    return g;
  }

  /* ---------- locomotive (battery-electric switcher, ~1:8) + its driving trolley ---------- */
  function loco() {
    const g = new T.Group(); g.userData.len = 1.75; const bz = .55;
    g.userData.bog = [bogie(g, -bz), bogie(g, bz)];
    g.userData.bog.forEach(b => { box(b, .1, .05, .07, .01, M.grey, 0, -.01, -.03); box(b, .1, .05, .07, .01, M.grey, 0, -.01, .03); });   // traction motors on the axles
    const f = new T.Group(); f.position.y = AXY; g.add(f); g.userData.body = f;
    box(f, .42, .035, 1.75, .006, M.black, 0, .1, 0);                                                 // running board / frame
    [-1, 1].forEach(s => box(f, .02, .06, 1.75, .004, M.yellow, s * .21, .07, 0));                     // yellow sill stripe
    // fuel/battery tank between the trucks, air reservoirs
    box(f, .3, .1, .5, .03, M.black, 0, .025, 0); [-1, 1].forEach(s => { const ar = E.mesh(new T.CylinderGeometry(.025, .025, .4, 20), M.grey, f, s * .17, .035, 0); ar.rotation.x = Math.PI / 2; });
    const dl = K.decal('BATTERY 48V', .2, .04, '#1d1f22', '#e0b028'); dl.position.set(.151, .03, 0); dl.rotation.y = Math.PI / 2; f.add(dl);
    // long hood (front +z): rounded, side doors, louvres, radiator, stack, lights
    const hood = box(f, .3, .34, .95, .05, M.body, 0, .29, .32);
    for (let i = 0; i < 5; i++) { const z = -.08 + i * .18; [-1, 1].forEach(s => { K.panelLine(f, [s * .151, .14, z], [s * .151, .44, z]); E.mesh(new T.SphereGeometry(.006, 8, 6), M.chrome, f, s * .153, .3, z + .09); }); }
    [-1, 1].forEach(s => { for (let i = 0; i < 8; i++) box(f, .004, .006, .12, .002, M.black, s * .152, .38 - i * .012, .66); });   // louvres
    box(f, .24, .18, .012, .004, M.black, 0, .3, .797); for (let i = 0; i < 9; i++) box(f, .22, .006, .006, .001, M.grey, 0, .22 + i * .018, .803);   // radiator grille
    E.mesh(new T.CylinderGeometry(.022, .026, .06, 20), M.black, f, 0, .49, .5);                     // exhaust stack
    E.mesh(new T.CylinderGeometry(.03, .03, .02, 24), M.chrome, f, 0, .47, .79).rotation.x = Math.PI / 2; E.mesh(new T.CircleGeometry(.024, 24), M.lamp, f, 0, .47, .801);   // headlight
    const nb = K.decal('1214', .08, .03, '#1d1f22', '#ffffff'); nb.position.set(0, .43, .796); f.add(nb);
    E.mesh(new T.CylinderGeometry(.008, .014, .06, 12), M.chrome, f, .06, .49, .3).rotation.x = -Math.PI / 2; E.mesh(new T.CylinderGeometry(.008, .014, .05, 12), M.chrome, f, .03, .49, .3).rotation.x = Math.PI / 2;   // horn
    // safety chevrons on the nose
    for (let i = 0; i < 4; i++) { const c = box(f, .07, .015, .004, .002, M.yellow, -.09 + i * .06, .14, .8); c.rotation.z = .6; }
    // cab (rear), windows, roof, doors
    const cab = box(f, .4, .46, .32, .03, M.body, 0, .35, -.3);
    box(f, .44, .03, .38, .012, M.black, 0, .595, -.3);                                              // roof overhang
    [[0, .44, -.139, .3, .12, 0], [0, .44, -.461, .3, .12, Math.PI]].forEach(q => { const gl = box(f, q[3], q[4], .008, .006, M.glass, q[0], q[1], q[2]); gl.rotation.y = q[5]; });
    [-1, 1].forEach(s => { const gl = box(f, .008, .12, .2, .006, M.glass, s * .201, .44, -.3); K.panelLine(f, [s * .202, .14, -.42], [s * .202, .52, -.42]); E.mesh(new T.SphereGeometry(.006, 8, 6), M.chrome, f, s * .204, .3, -.4); });
    const lbl = K.decal('J&Y RAIL', .2, .05, '#2f5a3e', '#e0b028'); [-1, 1].forEach(s => { const d = lbl.clone(); d.position.set(s * .152, .3, .3); d.rotation.y = s * Math.PI / 2; f.add(d); });
    // end platforms with handrails and steps
    [-1, 1].forEach(e => { const z = e > 0 ? .84 : -.84;
      [-.19, .19].forEach(x => { tube(f, [x, .12, z], [x, .32, z], .007, M.yellow); }); tube(f, [-.19, .32, z], [.19, .32, z], .007, M.yellow);
      [-1, 1].forEach(s => { box(f, .06, .01, .05, .003, M.black, s * .22, -.02, z - e * .02); box(f, .06, .01, .05, .003, M.black, s * .22, .04, z - e * .02); });
      E.mesh(new T.CylinderGeometry(.018, .018, .01, 16), M.lamp, f, .14, .22, z + e * .006).rotation.x = Math.PI / 2;
      g.userData['c' + (e > 0 ? 'F' : 'R')] = coupler(g, e * .875, e); });
    [-1, 1].forEach(s => tube(f, [s * .2, .32, -.12], [s * .2, .32, .76], .006, M.yellow));            // side handrails
    // driving trolley behind (rigidly coupled), with a control box
    const tr = g.userData.trolley = ridingCar(1.1, false); tr.position.z = -1.48; g.add(tr);
    const cb = new T.Group(); cb.position.set(0, AXY + .3, -1.0); g.add(cb);
    box(cb, .14, .1, .1, .015, M.grey, 0, 0, 0); E.mesh(new T.CylinderGeometry(.012, .012, .06, 10), M.red, cb, .03, .07, 0).rotation.x = -.4; E.mesh(new T.CylinderGeometry(.01, .01, .01, 12), E.std(0x22cc44, { emissive: 0x22cc44, emissiveIntensity: .8 }), cb, -.03, .055, .03);
    tube(g, [0, AXY + .23, -.95], [0, AXY + .25, -.88], .006, M.rub);
    return g;
  }

  /* ---------- stage 0 props: bike + garden wagons ---------- */
  function bike() {
    const g = S.bike = K.prop(new T.Group()); const fm = K.real('paint', 0x2c5f9e, { dirt: .2 });
    S.bw = [-.52, .52].map(z => { const w = new T.Group(); w.position.set(0, .34, z); g.add(w);
      E.mesh(new T.TorusGeometry(.31, .028, 12, 48), M.rub, w, 0, 0, 0).rotation.y = Math.PI / 2; E.mesh(new T.TorusGeometry(.285, .008, 8, 48), M.chrome, w, 0, 0, 0).rotation.y = Math.PI / 2;
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; tube(w, [0, 0, 0], [0, Math.cos(a) * .28, Math.sin(a) * .28], .0025, M.chrome, 4); }
      E.mesh(new T.CylinderGeometry(.025, .025, .1, 12), M.chrome, w, 0, 0, 0).rotation.z = Math.PI / 2; return w; });
    const BB = [0, .3, -.05], ST = [0, .88, -.18], HT = [0, .82, .4];
    tube(g, BB, ST, .018, fm); tube(g, ST, HT, .017, fm); tube(g, BB, HT, .02, fm); tube(g, BB, [0, .34, -.52], .012, fm); tube(g, ST, [0, .34, -.52], .011, fm);
    tube(g, HT, [0, .34, .52], .016, fm); tube(g, [0, .82, .4], [0, 1.0, .36], .014, M.chrome); tube(g, [-.28, 1.0, .33], [.28, 1.0, .33], .012, M.chrome);
    [-1, 1].forEach(s => tube(g, [s * .22, 1.0, .33], [s * .29, 1.0, .33], .016, M.rub));
    box(g, .12, .05, .26, .02, M.black, 0, .95, -.2);                                          // saddle
    S.crank = new T.Group(); S.crank.position.set(0, .3, -.05); g.add(S.crank); E.mesh(new T.CylinderGeometry(.09, .09, .006, 32), M.chrome, S.crank, .05, 0, 0).rotation.z = Math.PI / 2;
    [-1, 1].forEach(s => { const a = new T.Group(); a.rotation.x = s > 0 ? 0 : Math.PI; a.position.x = s * .07; S.crank.add(a); box(a, .015, .17, .02, .005, M.chrome, 0, -.085, 0); box(a, .1, .02, .06, .006, M.rub, s * .05, -.17, 0); });
    S.rider = K.makeJacob(); g.add(S.rider.root); S.rider.root.position.set(0, .45, -.12);
  }
  function gwagon(i) {
    const g = K.prop(new T.Group()), tray = new T.Group(); tray.position.y = .3; g.add(tray);
    box(tray, .46, .03, .9, .02, M.wagon, 0, 0, 0); [-1, 1].forEach(s => { box(tray, .02, .16, .9, .01, M.wagon, s * .23, .08, 0); box(tray, .46, .16, .02, .01, M.wagon, 0, .08, s * .45); });
    [-1, 1].forEach(s => { tube(tray, [s * .235, .165, -.45], [s * .235, .165, .45], .012, M.wagon); tube(tray, [-.235, .165, s * .45], [.235, .165, s * .45], .012, M.wagon); });   // rolled rim
    const dc = K.decal('GARDEN HAULER', .5, .07, '#b3342b', '#f3efe4'); dc.position.set(.241, .08, 0); dc.rotation.y = Math.PI / 2; tray.add(dc);
    g.userData.wh = []; [[-.3, -.33], [.3, -.33], [-.3, .33], [.3, .33]].forEach(q => { const w = new T.Group(); w.position.set(q[0], .12, q[1]); g.add(w); g.userData.wh.push(w);
      E.mesh(new T.CylinderGeometry(.12, .12, .06, 28), M.rub, w, 0, 0, 0).rotation.z = Math.PI / 2; E.mesh(new T.CylinderGeometry(.06, .06, .065, 20), K.real('plastic', 0xe9e6dc), w, 0, 0, 0).rotation.z = Math.PI / 2; });
    tube(g, [-.3, .12, -.33], [.3, .12, -.33], .01, M.dark); tube(g, [-.3, .12, .33], [.3, .12, .33], .01, M.dark);
    box(g, .1, .06, .1, .01, M.dark, 0, .2, .33); tube(g, [0, .2, .4], [0, .55, .9], .012, M.dark); tube(g, [-.08, .58, .92], [.08, .58, .92], .015, M.rub);   // pull handle
    return g;
  }

  /* ---------- place a vehicle on the track at arc length s (car centre), offset sideways d, extra drop/tilt ---------- */
  function onTrack(v, s, o) {
    o = o || {}; const half = v.userData.len / 2 - (v === S.L ? .32 : .3), a = P(s - (v === S.L ? .55 : half)), b = P(s + (v === S.L ? .55 : half));
    const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, h = Math.atan2(b.x - a.x, b.z - a.z), d = o.d || 0;
    v.visible = true; v.position.set(cx + Math.cos(h) * d, (o.y || 0), cz - Math.sin(h) * d); v.rotation.set(o.pitch || 0, h, o.roll || 0);
    const bs = v.userData.bog; [a, b].forEach((p, i) => { let dh = p.h - h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); bs[i].rotation.y = dh; });
    const spin = -(s / WR); bs.forEach(bg => bg.userData.ws.forEach(ws => { ws.userData.spin.rotation.x = spin * (o.spin == null ? 1 : o.spin); ws.position.y = AXY; setProf(ws, S.prof); }));
    if (v.userData.trolley) { const tb = v.userData.trolley.userData.bog; tb.forEach(bg => bg.userData.ws.forEach(ws => { ws.userData.spin.rotation.x = spin; ws.position.y = AXY; setProf(ws, S.prof); })); }
    return v;
  }
  function build() {
    mats(); wheelGeos(); track(); bike(); S.gw = [0, 1, 2].map(gwagon);
    S.cars = [0, 1, 2].map(i => K.prop(ridingCar(1.5, i === 0))); S.L = K.prop(loco()); S.L.rotation.order = 'YXZ';
    S.riders = [K.makeJacob()]; S.cars[0].userData.body.add(S.riders[0].root); S.riders[0].root.position.set(0, -.26, .05);
    S.lr = K.makeJacob(); S.L.add(S.lr.root); S.lr.root.position.set(0, -.11, -1.45);
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.spk = Pp(300, { color: 0xffb040, size: .035, opacity: 1, additive: true }); S.dust2 = Pp(200, { color: 0xc9b48a, size: .25, opacity: .45 });
    S.sweat = Pp(30, { color: 0xbfe6ff, size: .04, opacity: .9 });
    fenceSetup();
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.05, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
  }
  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }

  /* fence between the yards (x = 12) breaks between z -2.2 and 0.2 */
  function fenceSetup() {
    S.fim = null; S.frails = [];
    K.yardGroup.children.forEach(c => {
      if (c.isInstancedMesh && c.count > 150) { const m = new T.Matrix4(), p0 = V3(), p1 = V3(); c.getMatrixAt(0, m); p0.setFromMatrixPosition(m); c.getMatrixAt(1, m); p1.setFromMatrixPosition(m);
        if (Math.abs(p0.x - 12) < .05 && Math.abs(p1.x - 12) < .05 && p1.z < p0.z) S.fim = c; }
      if (c.isMesh && c.geometry && c.geometry.type === 'BoxGeometry' && Math.abs(c.geometry.parameters.width - 30) < .01 && c.position.x > 11.5 && c.position.x < 12.5) S.frails.push(c); });
    S.gapIdx = []; S.fmat = []; const z0 = -2.2, z1 = .2;
    if (S.fim) { const m = new T.Matrix4(), p = V3(); for (let i = 0; i < S.fim.count; i++) { S.fim.getMatrixAt(i, m); p.setFromMatrixPosition(m); if (p.z > z0 && p.z < z1) { S.gapIdx.push(i); S.fmat.push(m.clone()); } } }
    const g = S.brk = K.prop(new T.Group()), fm = E.std(0xeee3cd, { roughness: .75 });
    [.35, 1.25].forEach(y => { [[16, z1], [z0, -14]].forEach(q => { const L = q[0] - q[1]; const r = E.mesh(new T.BoxGeometry(L, .09, .04), fm, g, 11.96, y, (q[0] + q[1]) / 2); r.rotation.y = Math.PI / 2; }); });
    const sh = new T.Shape(); sh.moveTo(-.045, 0); sh.lineTo(.045, 0); sh.lineTo(.045, 1.55); sh.lineTo(0, 1.68); sh.lineTo(-.045, 1.55); sh.lineTo(-.045, 0);
    const pg = new T.ExtrudeGeometry(sh, { depth: .025, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 1 }); pg.translate(0, 0, -.0125);
    S.picks = []; for (let i = 0; i < 17; i++) { const p = new T.Group(); g.add(p); const m = E.mesh(pg, fm, p, 0, 0, 0); m.rotation.y = Math.PI / 2; p.userData = { z: z0 + .05 + i * .14, a: E.R2(7, 14), dx: E.R2(.3, 1.4), sp: E.R2(-.6, .6), d: E.R2(0, .1) }; S.picks.push(p); }
  }
  function fence(age) {
    const broken = age >= 0; S.frails.forEach(r => r.visible = !broken); S.brk.visible = broken;
    if (S.fim) { const z = new T.Matrix4().makeScale(0, 0, 0); S.gapIdx.forEach((i, k) => S.fim.setMatrixAt(i, broken ? z : S.fmat[k])); S.fim.instanceMatrix.needsUpdate = true; }
    if (!broken) return;
    S.picks.forEach(p => { const d = p.userData, t = Math.max(0, age - d.d), a = Math.min(Math.PI / 2 - .04, .5 * d.a * t * t);
      p.position.set(12 + d.dx * E.easeOut(Math.min(1, t * 1.6)), .06, d.z + d.sp * E.easeOut(Math.min(1, t * 1.6)) * .5); p.rotation.set(0, d.sp * .6, -a); });
  }

  /* train: cars behind a lead vehicle. lead = 'pedal' (car 0 pedal car + 2 cars) or 'loco' (loco + cars 1, 2) */
  const GAP = .02;
  function train(sLead, o) {
    o = o || {}; const lead = o.lead || 'pedal'; let s = sLead; const out = [];
    if (lead === 'loco') { onTrack(S.L, s, o.L || {}); out.push(S.L); s -= 2.03 + .3 + .75 + GAP; s -= o.gap || 0; }
    else { onTrack(S.cars[0], s, (o.c && o.c[0]) || {}); out.push(S.cars[0]); s -= 1.5 + GAP + .32; }
    (lead === 'loco' ? [1, 2] : [1, 2]).forEach(i => { onTrack(S.cars[i], s, (o.c && o.c[i]) || {}); out.push(S.cars[i]); s -= 1.5 + GAP + .32; });
    S.cars[0].visible = lead !== 'loco' || o.car0; S.riders[0].root.visible = S.cars[0].visible && lead !== 'loco';
    const r = S.riders[0]; r.pose('sit', E.t); r.face(o.face || 'calm', E.t); r.lL.hp.rotation.set(-1.3, 0, -.35); r.lR.hp.rotation.set(-1.3, 0, .35);
    const pa = o.pedal == null ? 0 : o.pedal; if (S.cars[0].userData.crank) S.cars[0].userData.crank.rotation.x = pa;
    r.lL.kn.rotation.x = 1.3 + Math.sin(pa) * .5; r.lR.kn.rotation.x = 1.3 - Math.sin(pa) * .5; r.lL.hp.rotation.x = -1.1 - Math.sin(pa) * .3; r.lR.hp.rotation.x = -1.1 + Math.sin(pa) * .3;
    r.aL.sh.rotation.set(-1.25, 0, .15); r.aR.sh.rotation.set(-1.25, 0, -.15); r.aL.el.rotation.x = r.aR.el.rotation.x = -.35; r.spine.rotation.x = .25;
    const l = S.lr; l.root.visible = lead === 'loco'; l.pose('sit', E.t); l.face(o.face || 'happy', E.t); l.lL.hp.rotation.set(-1.25, 0, -.4); l.lR.hp.rotation.set(-1.25, 0, .4); l.lL.kn.rotation.x = l.lR.kn.rotation.x = 1.5;
    l.aR.sh.rotation.set(-1.2, 0, -.05); l.aR.el.rotation.x = -.6; l.aL.sh.rotation.set(-.4, 0, .25); l.spine.rotation.x = .18;
    return out;
  }
  const wpos = (obj, v) => { let r = obj; while (r.parent) r = r.parent; r.updateMatrixWorld(true); return obj.localToWorld(V3(v[0], v[1], v[2])); };
  function sparks(pts, k) { S.spk.pts.visible = k > 0; if (!k) return; S.spk.set((q, i) => { const p = pts[i % pts.length], ph = (q[0] + E.t * 2.4) % 1, a = q[1] * 6.283;
    return [p.x + Math.cos(a) * ph * .35 * k, p.y + ph * (1 - ph) * .5 * q[2] * 2 * k, p.z + Math.sin(a) * ph * .35 * k]; }); }
  function starsAt(h) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(h.x + Math.cos(a) * .3, h.y + .25 + Math.sin(a * 2) * .04, h.z + Math.sin(a) * .3); m.rotation.y = E.t * 4; }); }
  // front-on view of a car's leading wheelset, from the track ahead (shows tread, flange and rail head in section)
  function frontCam(car, d, h, side, fov) { car.userData.cF.visible = false; const ws = car.userData.bog[1].userData.ws[1], c = wpos(ws, [0, 0, 0]), o = wpos(car, [0, 0, 0]), f = wpos(car, [0, 0, 1]).sub(o), sd = wpos(car, [1, 0, 0]).sub(o);
    E.look(c.x + f.x * d + sd.x * (side || 0), c.y + h, c.z + f.z * d + sd.z * (side || 0), c.x, c.y - .02, c.z, fov || 46); }
  function sideCam(obj, car, d, h, fov) { const c = wpos(obj, [0, 0, .15]), o = wpos(car, [0, 0, 0]), sd = wpos(car, [1, 0, 0]).sub(o), f = wpos(car, [0, 0, 1]).sub(o);
    E.look(c.x + sd.x * d + f.x * .15, c.y + h, c.z + sd.z * d + f.z * .15, c.x, c.y, c.z, fov || 44); }
  const camAt = (p, off, tgt, fov) => E.look(p.x + off[0], p.y + off[1], p.z + off[2], p.x + tgt[0], p.y + tgt[1], p.z + tgt[2], fov || 48);

  /* motion profile on the track: s(t) with ease-in from rest, cruise v */
  const run = (t, s0, v, acc) => { if (t <= 0) return s0; const ta = v / acc; return t < ta ? s0 + .5 * acc * t * t : s0 + .5 * v * ta + v * (t - ta); };

  /* ---------- stage-0 bike ride ---------- */
  function bikeScene(d, face) {   // d = seconds since he pedals off (<=0: standing still)
    const v = 2.2, x0 = -6, xb = x0 + (d > 0 ? run(d, 0, v, 1.6) : 0), z = 5;
    S.bike.visible = true; S.bike.position.set(xb, 0, z); S.bike.rotation.set(0, Math.PI / 2, d > 0 ? Math.sin(d * 3) * .04 : 0);
    S.bw.forEach(w => w.rotation.x = (xb - x0) / .34); S.crank.rotation.x = (xb - x0) / .34 / 2.2;
    const r = S.rider; r.pose('sit', E.t); r.face(face || 'happy', E.t); r.spine.rotation.x = .35; r.aL.sh.rotation.set(-1.2, 0, .12); r.aR.sh.rotation.set(-1.2, 0, -.12); r.aL.el.rotation.x = r.aR.el.rotation.x = -.3;
    const pa = S.crank.rotation.x; r.lL.hp.rotation.x = -1.0 - Math.sin(pa) * .45; r.lR.hp.rotation.x = -1.0 + Math.sin(pa) * .45; r.lL.kn.rotation.x = 1.1 + Math.cos(pa) * .45; r.lR.kn.rotation.x = 1.1 - Math.cos(pa) * .45;
    // garden wagons: tied in a line behind, then each rolls its own way once the rope tugs
    const off = [[-1.3, 0], [-2.5, 0], [-3.7, 0]], dirs = [[.4, .9, 0], [-.6, -.7, 0], [.15, 1.4, 1]];
    S.gw.forEach((g, i) => { g.visible = true; const dd = Math.max(0, d - .3 - i * .25), sep = Math.min(1, dd * .9);
      const fx = x0 + off[i][0] + (d > 0 ? run(Math.max(0, d - .2 - i * .2), 0, 1.4 - i * .25, 1.4) : 0), fz = z + dirs[i][0] * sep * sep * 2.2 * (1 + i * .3);
      const yaw = Math.PI / 2 + dirs[i][1] * sep * (1 + .4 * i), tip = dirs[i][2] ? Math.min(Math.PI / 2 - .2, Math.max(0, dd - 1.2) * 2.2) : 0;
      g.position.set(fx, tip ? Math.sin(tip) * .23 : 0, fz); g.rotation.set(0, yaw, tip); g.userData.wh.forEach(w => w.rotation.x = (fx - x0) / .12); });
    return { xb, z };
  }

  const beats = [
    [ // 0 Your friend Jacob wants his own train. He ties three wagons behind his bike.
      (E, u, s) => { bikeScene(0, 'happy'); S.rider.root.visible = false; const j = K.jacob(-8.2, 5.7, -1.2, 'stand', 'happy', E.t); j.spine.rotation.x = .6; j.aR.sh.rotation.set(-1.3, 0, -.1); j.aL.sh.rotation.set(-1.2, 0, .2); j.aR.el.rotation.x = -.5 - Math.sin(E.t * 6) * .2;
        E.move([-6.0, 2.4, 11.5], [-5.6, 2.3, 11.0], [-7.6, .4, 5], [-7.4, .4, 5], E.smooth(u), 50); },
      // Boom, he has a train.
      (E, u, s) => { bikeScene(0, 'happy'); S.rider.aR.sh.rotation.set(0, 0, -2.5); S.rider.aR.el.rotation.x = 0;
        E.move([-3.2, 1.0, 8.0], [-3.4, 1.0, 7.6], [-7.0, .6, 5], [-7.0, .6, 5], E.smooth(u), 50); },
      // He pedals off... and the wagons roll every which way.
      (E, u, s) => { const t0 = W(0, 'pedals'), d = E.t - t0 + .2, b = bikeScene(d, E.t > W(0, 'roll') ? 'shock' : 'happy');
        if (d > 1.4) K.dust(V3(-8, 0, 6.4), .5, E.t);
        E.move([-4.5, 3.4, 13.5], [-2.5, 3.6, 13.5], [-6.5, .3, 5.6], [-4.8, .3, 5.6], E.smooth(u), 52); },
      // Jacob. Come on, bro.
      (E, u, s) => { bikeScene(8, 'tired'); S.bike.visible = true; S.rider.root.visible = false; S.bike.position.set(-1.0, 0, 5); S.bike.rotation.set(0, Math.PI / 2, 1.45);
        const j = K.jacob(-1.6, 6.2, -.3, 'stand', 'tired', E.t); j.aR.sh.rotation.set(-2.6, 0, .2); j.aR.el.rotation.x = -1.9; j.head.rotation.z = Math.sin(E.t * 3) * .08;
        const h = K.j.head.getWorldPosition(V3()); E.look(h.x + .5, h.y + .05, h.z + 1.75, h.x, h.y - .1, h.z, 40); }
    ],
    [ // 1 So he lays two steel rails on wooden beams across the lawn.
      (E, u, s) => { S.track.visible = true; layTrack(E.cl(u * 1.6, 0, 1), E.cl(u * 1.6 - .35, 0, 1), 1); K.walk(K.j, [-12, 9], [-11.2, 7], s, { speed: .8, faceTo: 1.4 });
        E.move([-3.5, 5.5, 14.5], [-3.0, 5.2, 13.8], [-6.5, 0, 5], [-6.0, 0, 4.5], E.smooth(u), 54); },
      // These are rails and ties.
      (E, u, s) => { S.track.visible = true; const p = P(8.3); E.move([p.x - 1.0, .45, p.z + .7], [p.x - .9, .4, p.z + .62], [p.x + .25, .02, p.z - .35], [p.x + .3, .02, p.z - .4], E.smooth(u), 46); }
    ],
    [ // 2 But the flat wheels slide right off the rails.
      (E, u, s) => { S.track.visible = true; S.prof = 0; const t0 = W(2, 'But') - .1, d = Math.max(0, E.t - t0), sL = run(d, L1 + .4, 1.4, 1.2), off = E.cl((d - 1.4) * .5, 0, .5);
        const o = { c: [0, 1, 2].map(i => ({ d: off * off * (1.6 + i * .3) * 1.3, y: off > .08 ? -RAIL : 0, roll: off > .08 ? E.wobble(d - 1.8 - i * .1, .12, 2, 3) : 0 })), pedal: d * 6, face: off > .1 ? 'shock' : 'happy' };
        train(sL - Math.max(0, off - .2) * 2, o); if (off > .08 && off < .45) { S.dust2.pts.visible = true; const p = S.cars[0].position; S.dust2.set(q => { const ph = (q[0] + E.t) % 1; return [p.x + (q[1] - .5) * 1.5, ph * .3, p.z + (q[2] - .5) * 1.5]; }); }
        const c = P(L1 + 2.5); E.move([c.x - 3.5, 2.0, c.z + 4.2], [c.x - 3.2, 1.9, c.z + 3.8], [c.x + .4, .2, c.z - .4], [c.x + .8, .2, c.z - .8], E.smooth(u), 50); },
      // That's an L.
      (E, u, s) => { S.track.visible = true; S.prof = 0; const sL = L1 + 3.4; train(sL, { c: [0, 1, 2].map(i => ({ d: .45 * (1.6 + i * .3) * .9, y: -RAIL, roll: .1 })), face: 'tired' });
        const w = wpos(S.cars[0], [0, 0, 0]); E.look(w.x + 2.2, w.y + 1.3, w.z + 1.6, w.x, w.y + .4, w.z, 46); }
    ],
    [ // 3 So he gives every wheel a lip on the inside edge.
      (E, u, s) => { S.track.visible = true; const k = E.cl(u * 1.5 - .2, 0, 1); S.prof = k > .5 ? 1 : 0; train(L1 - .6, {}); S.riders[0].root.visible = false;
        const ws = S.cars[0].userData.bog[1].userData.ws[1]; if (k > .5) ws.userData.w.forEach(v => { const sc = E.easeOutBack(E.cl((k - .5) * 3, 0, 1)); v[1].scale.set(1, .85 + .15 * sc, .85 + .15 * sc); });
        frontCam(S.cars[0], .6, .03, .09); },
      // This is a flange.
      (E, u, s) => { S.track.visible = true; S.prof = 1; train(L1 - 1.2 + s * .3, { pedal: s * 2, face: 'happy' });
        frontCam(S.cars[0], .55, .02, .09); },
      // Now they stay on.
      (E, u, s) => { S.track.visible = true; S.prof = 1; const sL = run(s, L1 + .2, 1.6, 1.4); train(sL, { pedal: s * 6, face: 'happy' }); S.riders[0].aR.sh.rotation.set(-2.6, 0, -.2);
        const p = P(sL - 1); E.look(p.x + 3.6, 1.6, p.z + 3.4, p.x, .4, p.z - .5, 50); }
    ],
    [ // 4 But on the curve, the wheels grind and screech.
      (E, u, s) => { S.track.visible = true; S.prof = 1; const sL = L1 + 6 + s * 1.0; train(sL, { pedal: s * 4, face: 'pain', c: [0, 1, 2].map(i => ({ roll: Math.sin(E.t * 23 + i) * .006 })) });
        const pts = []; S.cars.forEach(c => c.userData.bog.forEach(b => b.userData.ws.forEach(w => [-1, 1].forEach(sd => pts.push(wpos(w, [sd * G / 2, -WR + .01, 0])))))); sparks(pts, 1);
        const p = P(sL - .6); E.look(p.x - 2.2, 1.0, p.z + 2.4, p.x, .25, p.z, 48); },
      // The outside wheel has farther to go.
      (E, u, s) => { S.track.visible = true; S.prof = 1; const sL = L1 + 9.5 + s * .6; train(sL, { pedal: s * 3, face: 'pain' });
        const pts = []; S.cars[0].userData.bog.forEach(b => b.userData.ws.forEach(w => [-1, 1].forEach(sd => pts.push(wpos(w, [sd * G / 2, -WR + .01, 0]))))); sparks(pts, .7);
        const p = P(sL); E.look(CC[0] + Math.cos(Math.PI * 1.3) * 5.0, 5.2, CC[1] + Math.sin(Math.PI * 1.3) * 5.0 + 1.5, p.x, .2, p.z, 50); }
    ],
    [ // 5 So he makes each wheel slightly cone shaped.
      (E, u, s) => { S.track.visible = true; S.prof = u > .45 ? 2 : 1; train(L1 + 7, {}); S.riders[0].root.visible = false;
        frontCam(S.cars[0], .6, .03, .09); },
      // This is a tapered tread.
      (E, u, s) => { S.track.visible = true; S.prof = 2; train(L1 + 7.3 + s * .3, { pedal: s * 2 });
        frontCam(S.cars[0], .55, .02, -.09); },
      // On curves, the outside wheel rides its wider part, so the axle steers itself.
      (E, u, s) => { S.track.visible = true; S.prof = 2; const sL = L1 + 5 + s * 1.3; train(sL, { pedal: s * 6, face: 'happy', c: [0, 1, 2].map(() => ({ d: .006 })) });
        const p = P(sL - .8); E.look(p.x - 3.4, 2.6, p.z + 1.4, p.x, .3, p.z - .4, 50); }
    ],
    [ // 6 But pedaling a train is lowkey exhausting.
      (E, u, s) => { S.track.visible = true; S.prof = 2; const sL = L1 + L2 + 1 + s * .35; train(sL, { pedal: s * 3, face: 'tired' }); const r = S.riders[0]; r.spine.rotation.x = .55; r.head.rotation.x = .3;
        S.sweat.pts.visible = true; const h = r.head.getWorldPosition(V3()); S.sweat.set(q => { const ph = (q[0] + E.t * .8) % 1; return [h.x + (q[1] - .5) * .25, h.y + .08 - ph * .4, h.z + (q[2] - .5) * .25]; });
        E.look(h.x + 1.2, h.y + .2, h.z + 1.5, h.x, h.y - .25, h.z, 44); },
      // So he builds an engine car with electric motors on the axles.
      (E, u, s) => { S.track.visible = true; S.prof = 2; const sL = L1 + L2 + 4; train(sL, { lead: 'loco', face: 'happy' }); S.lr.root.visible = false;
        const b = S.L.userData.body, kf = E.easeOutBack(E.cl(u * 2.2, 0, 1)), kb = E.easeOutBack(E.cl(u * 2.2 - .6, 0, 1)), kt = E.easeOutBack(E.cl(u * 2.2 - 1.1, 0, 1));
        b.position.y = AXY + (1 - kb) * 1.6; S.L.userData.bog.forEach(bg => bg.position.y = (1 - kf) * 1.0); S.L.userData.trolley.position.y = (1 - kt) * 1.2;
        if (u * 2.2 > 1.55 && u * 2.2 < 1.9) E.shake = .05;
        const p = P(sL); K.jacob(p.x - .6, p.z + 1.9, Math.PI * .85, 'stand', 'happy', E.t).aR.sh.rotation.set(-1.4, 0, -.1); E.look(p.x + 2.6, 1.3, p.z + 2.6, p.x - .3, .3, p.z, 48); },
      // This is a locomotive.
      (E, u, s) => { S.track.visible = true; S.prof = 2; const sL = L1 + L2 + 4; train(sL, { lead: 'loco', face: 'happy' });
        const p = P(sL); E.look(p.x + 1.7, .75, p.z + 1.35, p.x - .1, .35, p.z, 46); },
      // He speeds off... and leaves the wagons behind.
      (E, u, s) => { S.track.visible = true; S.prof = 2; const t0 = W(6, 'speeds') - .1, d = Math.max(0, E.t - t0), sL = run(d, L1 + L2 + 4, 2.4, 1.6), gap = sL - (L1 + L2 + 4);
        train(sL, { lead: 'loco', gap, face: 'happy' }); S.lr.aR.sh.rotation.set(-2.5, 0, -.3);
        const p = P(L1 + L2 + 2.0); E.look(p.x - 1.5, 1.6, p.z + 4.2, p.x + 2.4 + gap * .4, .3, p.z, 50); }
    ],
    [ // 7 So he links the cars with steel knuckles that lock together.
      (E, u, s) => { S.track.visible = true; S.prof = 2; const sL = L1 + L2 + 5.5; train(sL, { lead: 'loco', gap: .12 * (1 - E.smooth(E.cl(u * 1.4, 0, 1))) }); S.lr.root.visible = false;
        const cr = S.cars[1].userData.cF, cl = S.L.userData.trolley.userData.cR, k = E.cl(u * 1.4 - .55, 0, 1);
        [cr, cl].forEach(c => c.userData.kn.rotation.y = -(1 - E.easeOutBack(k)) * 1.1);
        if (k > .1 && k < .25) E.shake = .04;
        sideCam(cr, S.cars[1], 1.0, .2); },
      // This is a coupler.
      (E, u, s) => { S.track.visible = true; S.prof = 2; const sL = L1 + L2 + 5.5 + s * .15; train(sL, { lead: 'loco' });
        sideCam(S.cars[1].userData.cF, S.cars[1], -1.0, .18); },
      // No cap, it's giving real railroad.
      (E, u, s) => { S.track.visible = true; S.prof = 2; const sL = 6.5 + s * 2.2; train(sL, { lead: 'loco', face: 'happy' }); S.lr.aL.sh.rotation.set(-2.6, 0, .3);
        E.move([-15.5, 3.2, 8.5], [-15.0, 3.0, 7.6], [-8.3, .3, 1.5], [-7.2, .3, .8], E.smooth(u), 52); }
    ],
    [ // 8 He's so locked in, he forgets to build the end of the track...
      (E, u, s) => { S.track.visible = true; S.prof = 2; const sL = L1 + L2 + 3 + s * 2.4; train(sL, { lead: 'loco', face: 'happy' }); S.lr.aL.sh.rotation.set(-2.6, 0, .3);
        E.move([9.8, .5, -1.8], [9.9, .5, -1.75], [6.0, .15, -1], [6.0, .15, -1], E.smooth(u), 48); },
      // and rolls straight into your neighbor's pool.
      (E, u, s) => { S.track.visible = true; S.prof = 2; const t0 = W(8, 'and'), tp = W(8, 'pool') - .2, d = E.t - t0;
        // lead nose leaves the rail end at x = 9.5 after .5 s, rolls over grass, through the fence, nose-dives into the pool
        const xN0 = 9.5, sL0 = L1 + L2 + 12 - .875 - .2 - 2.4 * .5, v = 2.4;
        let sL = sL0 + v * Math.max(0, d), x = -2.5 + (sL - L1 - L2), off = Math.max(0, x + .875 - xN0);
        const inPool = Math.max(0, E.t - tp);
        train(Math.min(sL, LT - .85), { lead: 'loco', face: off > 0 ? 'scared' : 'happy' }); S.lr.aL.sh.rotation.set(-2.6, 0, .4); S.lr.aR.sh.rotation.set(-2.6, 0, -.4);
        if (off > 0) { const xx = Math.min(16.0, -2.5 + (sL - L1 - L2)); const bump = Math.abs(Math.sin(xx * 5)) * .03;
          S.L.position.set(xx, -AXY + .12 + bump + (inPool > 0 ? -Math.min(.05, inPool * 1.2) : 0), -1); S.L.rotation.set(inPool > 0 ? Math.min(.25, inPool * 1.0) + E.wobble(inPool - .4, .05, 1.2, 2) : Math.sin(xx * 3) * .03, Math.PI / 2, Math.sin(xx * 4) * .03);
          S.cars[1].visible = S.cars[2].visible = true; }
        fence(-2.5 + (sL - L1 - L2) + .9 > 12 ? E.t - (tp - .9) : -1);
        if (inPool > 0) { K.splash([15.4, .3, -1], inPool, 1.0); if (inPool < .3) E.shake = .08; }
        E.move([18.5, 4.6, 7.6], [18.2, 4.4, 7.2], [11.5, .3, -1], [14.0, .2, -1.2], E.smooth(u), 52); }
    ],
    [ // 9 Great job, Jacob. You built a train. What should he build next?
      (E, u, s) => { S.track.visible = true; S.prof = 2; fence(5); S.prof = 2; train(LT - .85, { lead: 'loco' }); S.lr.root.visible = false;
        S.L.position.set(16.0, -AXY + .12 - .05, -1); S.L.rotation.set(.25, Math.PI / 2, .03); K.splash([15.4, .3, -1], 3 + s * .3, .8);
        const j = K.jacob(14.0, 2.3, -.25, 'wave', 'happy', E.t);
        E.move([13.0, 1.8, 6.0], [13.2, 2.0, 6.4], [15.6, .6, -.6], [15.7, .7, -.6], E.smooth(u), 52); }
    ]
  ];
  const cuts = [['Boom', 'pedals', 'Jacob'], ['These'], ["That's"], ['This', 'Now'], ['outside'], ['This', 'On'], ['So', 'This', 'He'], ['This', 'No'], ['and'], []];
  const pre = () => { K.reset(); S.prof = 2; S.spk.pts.visible = S.dust2.pts.visible = S.sweat.pts.visible = false; S.stars.visible = false; fence(-1); layTrack(1, 1);
    [S.L, ...S.cars].forEach(v => { v.userData.body.position.y = AXY; v.userData.bog.forEach(b => { b.position.y = 0; b.userData.ws.forEach(w => { w.position.y = AXY; w.userData.w.forEach(x => x.forEach(m => m.scale.set(1, 1, 1))); }); }); });
    S.L.userData.trolley.position.y = 0; S.lr.root.visible = true; S.rider.root.visible = true;
    S.cars.forEach(c => ['cF', 'cR'].forEach(k => { c.userData[k].userData.kn.rotation.y = 0; c.userData[k].visible = true; })); S.L.userData.cR.userData.kn.rotation.y = 0; S.L.userData.trolley.userData.cR.userData.kn.rotation.y = 0; };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); S.track.visible = true; const sL = L1 + L2 + 4; train(sL, { lead: 'loco', face: 'happy' }); const p = P(sL); E.look(p.x + 2.0, .9, p.z + 1.6, p.x - .1, .35, p.z, 46); },
    (E_, u, s) => { pre(); S.track.visible = true; const sL = L1 + L2 + 4; train(sL, { lead: 'loco', face: 'happy' }); const p = P(sL); E.look(p.x - 1.2, 1.1, p.z + 1.9, p.x - .6, .3, p.z, 46); },
    (E_, u, s) => { pre(); S.track.visible = true; S.prof = 2; train(L1 + 7.3, {}); frontCam(S.cars[0], .55, .02, -.09); },
    (E_, u, s) => { pre(); S.track.visible = true; train(L1 + L2 + 5.5, { lead: 'loco' }); sideCam(S.cars[1].userData.cF, S.cars[1], -1.0, .18); },
    (E_, u, s) => { pre(); bikeScene(0, 'happy'); E.move([-3.2, 1.0, 8.0], [-3.2, 1.0, 8.0], [-7.0, .6, 5], [-7.0, .6, 5], 0, 50); },
    (E_, u, s) => { pre(); S.track.visible = true; const p = P(8.3); E.look(p.x - 1.0, .45, p.z + .7, p.x + .25, .02, p.z - .35, 46); },
  ];
  return { setup, beats, cuts, heroShots };
})();
