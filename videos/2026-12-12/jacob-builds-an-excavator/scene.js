/* Jacob builds an excavator (build format). A ~3.5 t mini excavator in your backyard, digging a pool next to the neighbor's fence.
   Real reference (Bobcat E35z / SANY SY35U spec pages): operating weight ~3.5-3.8 t, transport length ~4.8-4.9 m, width ~1.72 m,
   cab height ~2.5 m, rubber tracks with 300 mm shoes, track gauge ~1.42 m, dozer blade ~1.75 m wide x ~0.33 m high,
   dig depth ~3.1 m, zero tail swing (tail radius ~0.86 m). Boom ~2.5 m, stick ~1.4 m, bucket ~0.5 m wide.
   Machine frame: forward +z, slew centre at the origin, ground at y = 0.
   Stages: 0 seesaw + taped shovel, 1 upper + arm + hydraulic cylinders on a wheeled chassis (no counterweight), 2 + counterweight,
   3 crawler tracks + dozer blade instead of tyres, 4 + slewing ring (the upper turns on a ball-bearing ring). */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const MX = 6.2, MZ = .6, MH = -Math.PI / 2;    // machine spot (faces -x, toward the pit)

  /* ---------- helpers ---------- */
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 14), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const hose = (g, pts, r, mat) => E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2]))), 40, r, 8), mat, g, 0, 0, 0);
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  // a hydraulic cylinder between two anchor objects: barrel (paint) + chrome rod, updated every frame
  const cyls = [];
  function cyl(parent, a, b, rb, mats) { const g = new T.Group(); parent.add(g);
    const barrel = new T.Group(); g.add(barrel); const rod = new T.Group(); g.add(rod);
    E.mesh(new T.CylinderGeometry(rb, rb, 1, 28), mats.paint, barrel, 0, .5, 0);
    E.mesh(new T.CylinderGeometry(rb * 1.18, rb * 1.18, .06, 28), mats.paint, barrel, 0, .03, 0);               // end cap
    E.mesh(new T.CylinderGeometry(rb * 1.22, rb * 1.22, .07, 28), mats.dark, barrel, 0, .965, 0);              // gland nut
    E.mesh(new T.CylinderGeometry(rb * .5, rb * .5, 1, 24), mats.chrome, rod, 0, -.5, 0);                         // piston rod
    E.mesh(new T.CylinderGeometry(rb * .75, rb * .75, rb * 1.4, 20), mats.dark, rod, 0, -.02, 0).rotation.z = Math.PI / 2; // rod eye
    const pe = E.mesh(new T.CylinderGeometry(rb * .75, rb * .75, rb * 1.4, 20), mats.dark, barrel, 0, 0, 0); pe.rotation.z = Math.PI / 2;
    // two small hydraulic ports + hose stubs
    [.12, .82].forEach(y => { E.mesh(new T.CylinderGeometry(rb * .28, rb * .28, rb * .7, 10), mats.dark, barrel, rb * .95, y, 0).rotation.z = Math.PI / 2; });
    const c = { g, a, b, barrel, rod, f: .55 }; cyls.push(c); return c; }
  function updCyl(c) { const p = c.g.parent; p.updateMatrixWorld(true); const A = p.worldToLocal(c.a.getWorldPosition(V3())), B = p.worldToLocal(c.b.getWorldPosition(V3()));
    const d = B.clone().sub(A), L = d.length(), q = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize());
    const bl = Math.max(.2, L * c.f); c.barrel.position.copy(A); c.barrel.quaternion.copy(q); c.barrel.scale.set(1, 1, 1);
    c.barrel.children[0].scale.y = bl; c.barrel.children[0].position.y = bl / 2; c.barrel.children[2].position.y = bl - .035; c.barrel.children[5].position.y = bl * .82;
    c.rod.position.copy(B); c.rod.quaternion.copy(q); c.rod.children[0].scale.y = L - bl * .7; c.rod.children[0].position.y = -(L - bl * .7) / 2; }
  const anchor = (parent, x, y, z) => { const o = new T.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };

  /* ---------- materials ---------- */
  let M;
  function mats() {
    M = {
      yel: K.real('paint', 0xe8a317, { dirt: .3, repeat: [1, 1] }),          // construction yellow, a little dirty
      yelC: K.real('paint', 0xe8a317, { repeat: [1, 1] }),
      grey: K.real('paint', 0x3b3f45, { dirt: .35 }),                        // cast counterweight / frame grey
      dark: K.real('metal', 0x2b2e33, { repeat: [1, 1] }),
      steel: K.real('metal', 0x8e959c, { dirt: .3 }),
      chrome: K.real('chrome', 0xe9edf1),
      rub: K.real('rubber', 0x1c1d20, { repeat: [4, 1] }),
      rubS: K.real('rubber', 0x232427, { repeat: [1, 1] }),
      hose: K.real('rubber', 0x141516, { repeat: [8, 1] }),
      glass: K.glass(0x8fb8d0, { transparent: true, opacity: .32, depthWrite: false }),
      seat: K.real('fabric', 0x1e2024, { repeat: [3, 3] }),
      plas: K.real('plastic', 0x24262b),
      wood: K.real('wood', 0xa8743f, { repeat: [3, .4], dirt: .2 }),
      rust: K.real('rust', 0x6d5a48),
      mud: new T.MeshStandardMaterial({ color: 0x4d3522, roughness: .35, metalness: .05 }),
      dirt: K.real('concrete', 0x6b4a2e, { repeat: [2, 2] }),
      lens: E.std(0xfff3d0, { emissive: 0xffe6a0, emissiveIntensity: .35, roughness: .1 }),
      amber: E.std(0xff9a1a, { emissive: 0xff7a00, emissiveIntensity: .4, roughness: .2 }),
      tape: K.real('fabric', 0x9aa0a6, { repeat: [2, 1] }),
    };
    M.cyl = { paint: M.yel, dark: M.dark, chrome: M.chrome };
  }

  /* ---------- stage 0: playground seesaw with a shovel taped on ---------- */
  function seesaw() {
    const g = S.saw = K.prop(new T.Group()); g.position.set(2.2, 0, 3.8);
    const frame = K.real('paint', 0x2f6db5, { dirt: .3 });
    [-1, 1].forEach(s => { tube(g, [-.35, 0, s * .3], [0, .55, s * .2], .03, frame); tube(g, [.35, 0, s * .3], [0, .55, s * .2], .03, frame);
      E.mesh(new T.CylinderGeometry(.045, .045, .02, 16), M.dark, g, -.35, .01, s * .3); E.mesh(new T.CylinderGeometry(.045, .045, .02, 16), M.dark, g, .35, .01, s * .3); });
    tube(g, [0, .55, -.24], [0, .55, .24], .035, M.steel);
    const pl = S.plank = new T.Group(); pl.position.set(0, .6, 0); g.add(pl);
    box(pl, 3.0, .05, .26, .012, M.wood, 0, 0, 0);
    [[-1.25, 1], [1.25, -1]].forEach(q => { tube(pl, [q[0], .02, 0], [q[0], .34, 0], .018, frame); tube(pl, [q[0], .34, -.16], [q[0], .34, .16], .018, frame);
      [-.16, .16].forEach(z => E.mesh(new T.CylinderGeometry(.024, .024, .1, 12), M.rubS, pl, q[0], .34, z).rotation.x = Math.PI / 2); });
    [-1.45, 1.45].forEach(x => E.mesh(new T.CylinderGeometry(.06, .06, .05, 16), M.rubS, pl, x, -.05, 0));
    K.bolts(pl, [[-.1, .03, -.08], [.1, .03, -.08], [-.1, .03, .08], [.1, .03, .08]], .012);
    // the shovel, taped flat to the left end, blade hanging past the end
    const sh = new T.Group(); sh.position.set(-1.1, .04, 0); pl.add(sh);
    tube(sh, [.2, 0, 0], [-1.0, 0, 0], .018, K.real('wood', 0xc99b62, { repeat: [1, .2] }));
    const bl = new T.Shape(); bl.moveTo(-.14, 0); bl.lineTo(.14, 0); bl.quadraticCurveTo(.16, .22, .02, .34); bl.lineTo(-.02, .34); bl.quadraticCurveTo(-.16, .22, -.14, 0);
    const bg = new T.ExtrudeGeometry(bl, { depth: .006, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, curveSegments: 12 }); bg.rotateX(-Math.PI / 2 + .25); bg.rotateY(Math.PI / 2);
    E.mesh(bg, K.real('metal', 0x5b6168, { dirt: .5 }), sh, -1.0, .0, 0);
    E.mesh(new T.CylinderGeometry(.024, .02, .14, 14), M.steel, sh, -.98, 0, 0).rotation.z = Math.PI / 2;
    [-.05, .1, .25].forEach(x => E.mesh(new T.CylinderGeometry(.03, .03, .05, 16), M.tape, sh, x, 0, 0).rotation.z = Math.PI / 2);
    [.0, .2].forEach(x => E.mesh(new T.BoxGeometry(.05, .012, .28), M.tape, pl, -1.1 + x, .028, 0));
    S.sawDirt = E.mesh(new T.IcosahedronGeometry(.13, 1), M.dirt, sh, -1.22, .07, 0); S.sawDirt.scale.set(1.2, .5, 1);
  }

  /* ---------- the excavator ---------- */
  function wheelSet() { // stage 1-2: wheeled chassis
    const g = new T.Group();
    box(g, 1.25, .32, 2.0, .05, M.grey, 0, .5, 0);
    box(g, 1.5, .06, .5, .02, M.grey, 0, .7, .75); box(g, 1.5, .06, .5, .02, M.grey, 0, .7, -.75);
    S.tyres = [];
    [[-1, .72], [1, .72], [-1, -.72], [1, -.72]].forEach(q => { const w = new T.Group(); w.position.set(q[0] * .74, .38, q[1]); g.add(w); const sp = new T.Group(); w.add(sp);
      const t = E.mesh(K.lathe([[.22, -.14], [.33, -.15], [.37, -.12], [.38, 0], [.37, .12], [.33, .15], [.22, .14]], 40), M.rub, sp, 0, 0, 0); t.rotation.z = Math.PI / 2;
      for (let i = 0; i < 22; i++) { const a = new T.Group(); a.rotation.x = i / 22 * Math.PI * 2; sp.add(a); [-1, 1].forEach(s => { const lug = E.mesh(new T.BoxGeometry(.12, .035, .07), M.rubS, a, s * .07, .38, 0); lug.rotation.y = s * .5; }); }
      const rim = E.mesh(new T.CylinderGeometry(.22, .22, .27, 28, 1, true), K.real('paint', 0xd8d9d4, { dirt: .3 }), sp, 0, 0, 0); rim.rotation.z = Math.PI / 2; rim.material.side = T.DoubleSide;
      const disc = E.mesh(new T.CylinderGeometry(.2, .2, .02, 28), K.real('paint', 0xd8d9d4, { dirt: .3 }), sp, q[0] * .06, 0, 0); disc.rotation.z = Math.PI / 2;
      E.mesh(new T.CylinderGeometry(.07, .08, .08, 18), M.dark, sp, q[0] * .1, 0, 0).rotation.z = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; E.mesh(new T.CylinderGeometry(.012, .012, .04, 6), M.chrome, sp, q[0] * .12, Math.cos(a) * .11, Math.sin(a) * .11).rotation.z = Math.PI / 2; }
      S.tyres.push(sp); });
    tube(g, [-.74, .38, .72], [.74, .38, .72], .05, M.dark); tube(g, [-.74, .38, -.72], [.74, .38, -.72], .05, M.dark);
    return g;
  }
  function trackSet() { // stage 3+: rubber crawler tracks, sprocket, idler, rollers, dozer blade
    const g = new T.Group(); S.trackSpin = [];
    box(g, 1.0, .3, 1.15, .05, M.yel, 0, .42, 0);                                                  // car body
    [-1, 1].forEach(s => { const tg = new T.Group(); tg.position.x = s * .71; g.add(tg);
      // belt: stadium ring extruded across the 0.3 m width
      const R = .25, L = .78, sh = new T.Shape(); sh.absarc(L, R, R, -Math.PI / 2, Math.PI / 2, false); sh.absarc(-L, R, R, Math.PI / 2, Math.PI * 1.5, false);
      const ho = new T.Path(); ho.absarc(L, R, R - .05, -Math.PI / 2, Math.PI / 2, false); ho.absarc(-L, R, R - .05, Math.PI / 2, Math.PI * 1.5, false); sh.holes.push(ho);
      const bg = new T.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, curveSegments: 24 }); bg.translate(0, 0, -.15); bg.rotateY(Math.PI / 2);
      E.mesh(bg, M.rub, tg, 0, 0, 0);
      // tread lugs around the outside (they crawl along the loop)
      const lugs = new T.Group(); tg.add(lugs); const per = 2 * Math.PI * R + 4 * L, n = 40;
      for (let i = 0; i < n; i++) { const lg = E.mesh(new T.BoxGeometry(.28, .028, .06), M.rubS, lugs, 0, 0, 0); lg.userData.k = i / n; }
      lugs.userData = { R, L, per }; S.trackSpin.push(lugs);
      box(tg, .16, .24, 1.45, .03, M.yel, 0, .27, 0);                                                // track frame
      const spr = new T.Group(); spr.position.set(0, R, -L); tg.add(spr); S.trackSpin.push(spr);        // drive sprocket (rear) + travel motor
      E.mesh(new T.CylinderGeometry(.19, .19, .08, 24), M.dark, spr, 0, 0, 0).rotation.z = Math.PI / 2;
      for (let i = 0; i < 12; i++) { const a = new T.Group(); a.rotation.x = i / 12 * Math.PI * 2; spr.add(a); E.mesh(new T.BoxGeometry(.07, .05, .05), M.dark, a, 0, .2, 0); }
      E.mesh(new T.CylinderGeometry(.15, .17, .16, 24), M.yel, spr, s * .14, 0, 0).rotation.z = Math.PI / 2;
      K.bolts(spr, Array.from({ length: 8 }, (_, i) => [s * .225, Math.cos(i * .785) * .11, Math.sin(i * .785) * .11]), .014);
      const idl = new T.Group(); idl.position.set(0, R, L); tg.add(idl); S.trackSpin.push(idl);          // front idler
      E.mesh(new T.CylinderGeometry(.19, .19, .1, 28), M.steel, idl, 0, 0, 0).rotation.z = Math.PI / 2;
      E.mesh(new T.CylinderGeometry(.08, .08, .14, 18), M.dark, idl, 0, 0, 0).rotation.z = Math.PI / 2;
      [-.42, -.14, .14, .42].forEach(z => { E.mesh(new T.CylinderGeometry(.065, .065, .12, 18), M.steel, tg, 0, .1, z).rotation.z = Math.PI / 2; }); // track rollers
      E.mesh(new T.CylinderGeometry(.05, .05, .1, 14), M.steel, tg, 0, .44, 0).rotation.z = Math.PI / 2;                          // carrier roller
      tube(tg, [-s * .08, .42, .35], [-s * .35, .45, .2], .045, M.yel); tube(tg, [-s * .08, .42, -.35], [-s * .35, .45, -.2], .045, M.yel);
    });
    // dozer blade at the front (z ~ 1.15) on two arms + its cylinder
    const bl = S.blade = new T.Group(); bl.position.set(0, .2, 1.2); g.add(bl);
    const pr = new T.Shape(); pr.moveTo(0, -.17); pr.quadraticCurveTo(-.11, 0, 0, .17); pr.lineTo(.03, .17); pr.quadraticCurveTo(-.08, 0, .03, -.17); pr.lineTo(0, -.17);
    const pg = new T.ExtrudeGeometry(pr, { depth: 1.75, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, curveSegments: 16 }); pg.translate(0, 0, -.875); pg.rotateY(Math.PI / 2);
    E.mesh(pg, M.yel, bl, 0, 0, 0);
    box(bl, 1.75, .04, .05, .01, M.steel, 0, -.18, .02);                                               // cutting edge
    [-.6, .6].forEach(x => { box(bl, .05, .3, .2, .01, M.yel, x, 0, -.1); tube(bl, [x, 0, -.12], [x * .7, .15, -.62], .04, M.yel); });
    S.bladeCylA = anchor(g, 0, .52, .55); S.bladeCylB = anchor(bl, 0, .1, -.12);
    const bd = K.decal('WARNING  KEEP CLEAR', .5, .06, '#ffd23f', '#1b1d22'); bd.position.set(.45, .05, .095); bl.add(bd);
    return g;
  }
  function slewRing() { // stage 4: the ball-bearing slewing ring (outer toothed ring, inner ring, balls)
    const g = new T.Group(); g.position.y = .56;
    const lat = (r0, r1, h) => K.lathe([[r0, 0], [r1, 0], [r1, h], [r0, h], [r0, 0]], 64);
    E.mesh(lat(.38, .47, .05), M.steel, g, 0, 0, 0);                    // lower race (fixed to the undercarriage)
    E.mesh(lat(.47, .52, .1), M.dark, g, 0, 0, 0);                      // outer ring
    for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2, t = E.mesh(new T.BoxGeometry(.04, .09, .03), M.dark, g, Math.cos(a) * .535, .05, Math.sin(a) * .535); t.rotation.y = -a; } // gear teeth
    S.balls = new T.Group(); S.balls.position.y = .07; g.add(S.balls);
    for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; E.mesh(new T.SphereGeometry(.035, 16, 12), M.chrome, S.balls, Math.cos(a) * .425, 0, Math.sin(a) * .425); }
    S.upperRace = E.mesh(lat(.36, .46, .05), M.steel, g, 0, .1, 0);    // upper race (bolted to the upper)
    K.bolts(g, Array.from({ length: 20 }, (_, i) => [Math.cos(i * .314) * .41, .155, Math.sin(i * .314) * .41]), .014);
    const pin = E.mesh(new T.CylinderGeometry(.06, .06, .08, 16), M.dark, g, .5, .06, .25);           // slew motor pinion
    E.mesh(new T.CylinderGeometry(.08, .1, .25, 20), K.real('metal', 0x30343a), g, .58, .2, .28);
    return g;
  }
  function upper() {
    const g = new T.Group(); g.position.y = .62;
    // deck: rounded rear (zero tail swing), straight front
    const dk = new T.Shape(); dk.moveTo(-.8, .78); dk.lineTo(.8, .78); dk.lineTo(.8, 0); dk.absarc(0, 0, .8, 0, -Math.PI, true); dk.lineTo(-.8, .78);
    const dg = new T.ExtrudeGeometry(dk, { depth: .14, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, curveSegments: 40 }); dg.rotateX(Math.PI / 2); dg.translate(0, .14, 0);
    E.mesh(dg, M.grey, g, 0, 0, 0);
    // engine hood (right side, rear) with louvres, hinge line, latch and exhaust
    const hood = new T.Group(); g.add(hood);
    const hs = new T.Shape(); hs.moveTo(.02, .4); hs.lineTo(.78, .4); hs.lineTo(.78, 0); hs.absarc(0, 0, .78, 0, -Math.PI * .5, true); hs.lineTo(.02, -.78); hs.lineTo(.02, .4);
    const hg = new T.ExtrudeGeometry(hs, { depth: .42, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, curveSegments: 32 }); hg.rotateX(Math.PI / 2); hg.translate(0, .88, 0);
    E.mesh(hg, M.yel, hood, 0, 0, 0);
    for (let i = 0; i < 7; i++) box(hood, .02, .18, .012, .004, M.dark, .81, .67, -.05 + i * .055);           // louvres on the side
    const grill = E.mesh(new T.PlaneGeometry(.34, .24), M.dark, hood, .812, .67, .1); grill.rotation.y = Math.PI / 2;
    K.panelLine(hood, [.03, .915, .38], [.75, .915, .38]); K.panelLine(hood, [.03, .915, -.6], [.6, .915, -.6]);
    box(hood, .08, .02, .03, .005, M.dark, .5, .915, .39);                                                          // latch
    E.mesh(new T.CylinderGeometry(.04, .045, .32, 18), M.dark, hood, .45, 1.05, -.35); E.mesh(new T.CylinderGeometry(.03, .04, .08, 18), M.chrome, hood, .45, 1.23, -.35); // exhaust
    E.mesh(new T.CylinderGeometry(.06, .06, .04, 20), M.dark, hood, .2, .92, .25);                                // fuel cap
    const dec = K.decal('J35', .22, .09, '#e8a317', '#1b1d22'); dec.position.set(.815, .7, -.3); dec.rotation.y = Math.PI / 2; hood.add(dec);
    const dec2 = K.decal('JACOB', .3, .08, '#e8a317', '#1b1d22'); dec2.position.set(.815, .72, .22); dec2.rotation.y = Math.PI / 2; hood.add(dec2);
    box(g, .6, .3, .55, .04, K.real('metal', 0x4a4f56, { dirt: .4 }), .38, .3, -.3); for (let i = 0; i < 5; i++) box(g, .62, .015, .5, .005, M.dark, .38, .2 + i * .05, -.3); hose(g, [[.1, .4, -.1], [.3, .5, .1], [.5, .42, .3]], .025, M.hose);
    // hydraulic oil tank + valve block (right front) with a sight gauge
    box(g, .36, .38, .32, .03, M.yel, .58, .33, .55); E.mesh(new T.CylinderGeometry(.045, .045, .05, 16), M.dark, g, .6, .54, .55);
    const sg = E.mesh(new T.PlaneGeometry(.04, .14), E.std(0xd7a42a, { emissive: 0x6a4a00, emissiveIntensity: .3 }), g, .765, .33, .55); sg.rotation.y = Math.PI / 2;
    box(g, .3, .14, .24, .02, M.dark, .1, .22, .7);                                                                // control valve block
    for (let i = 0; i < 4; i++) hose(g, [[.0 + i * .06, .25, .72], [.02 + i * .05, .3, .85], [.15, .5 + i * .03, .95]], .014, M.hose);
    // counterweight (stage 2+): cast steel arc on the tail with bolts and a lifting eye
    const cw = S.cw = new T.Group(); g.add(cw);
    const cs = new T.Shape(); cs.absarc(0, 0, .86, -Math.PI * .06, -Math.PI * .72, true); cs.absarc(0, 0, .6, -Math.PI * .72, -Math.PI * .06, false);
    const cgeo = new T.ExtrudeGeometry(cs, { depth: .32, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, curveSegments: 40 }); cgeo.rotateX(Math.PI / 2); cgeo.translate(0, .46, 0);
    E.mesh(cgeo, M.grey, cw, 0, 0, 0);
    [-.5, -.17, .17, .5].forEach(x => { const z = -Math.sqrt(.86 * .86 - x * x); if (x > -.45) E.mesh(new T.CylinderGeometry(.025, .025, .025, 6), M.chrome, cw, x * 1.02, .36, z * 1.02).lookAt(0, .36, 0); });
    const eye = E.mesh(new T.TorusGeometry(.05, .014, 8, 18), M.steel, cw, .1, .52, -.7);
    [.62].forEach(x => E.mesh(new T.CircleGeometry(.045, 16), M.amber, cw, x, .32, -.6).lookAt(x * 4, .32, -4));         // tail lights
    const cwd = K.decal('COUNTERWEIGHT', .44, .07, '#3b3f45', '#e8a317'); cwd.position.set(.12, .3, -.885); cwd.rotation.y = Math.PI; cw.add(cwd);
    // operator cab (left): ROPS posts, roof, tinted glass, door, seat, joysticks, travel levers, mirror, work light
    const cab = new T.Group(); cab.position.set(-.38, .16, .22); g.add(cab);
    const cabP = K.real('paint', 0x2c2f34, { dirt: .2 });
    [[-.4, -.5], [.4, -.5], [-.4, .55], [.4, .55]].forEach(q => box(cab, .07, 1.42, .07, .02, cabP, q[0], .71, q[1]));
    box(cab, .88, .08, 1.18, .03, M.yel, 0, 1.45, .03); box(cab, .82, .04, 1.1, .02, cabP, 0, 1.4, .03);
    const gl = (w, h, x, y, z, ry) => { const p = E.mesh(new T.PlaneGeometry(w, h), M.glass, cab, x, y, z); p.rotation.y = ry; p.userData.noOutline = true; return p; };
    gl(.74, 1.02, 0, .86, .56, 0); gl(.98, 1.18, -.405, .74, .02, -Math.PI / 2); gl(.98, 1.18, .405, .74, .02, Math.PI / 2); gl(.74, .9, 0, .86, -.51, Math.PI);
    box(cab, .76, .04, .04, .01, cabP, 0, .32, .56); box(cab, .04, .04, .98, .01, cabP, -.41, .3, .02);               // frame rails
    box(cab, .02, .02, .5, .005, M.chrome, -.425, .78, .3); E.mesh(new T.BoxGeometry(.03, .05, .1), M.dark, cab, -.43, .62, .25); // door handle + latch
    tube(cab, [-.45, .2, .5], [-.45, 1.1, .5], .015, M.steel);                                                         // grab handle
    tube(cab, [-.45, 1.2, .55], [-.62, 1.25, .62], .012, M.dark); box(cab, .02, .16, .12, .01, M.plas, -.64, 1.25, .63); // mirror
    E.mesh(new T.CylinderGeometry(.002, .002, .55, 4), M.dark, cab, .1, .6, .575).rotation.z = .7;                     // wiper
    const wl = new T.Group(); wl.position.set(.3, 1.52, .5); cab.add(wl); box(wl, .14, .1, .08, .02, M.dark, 0, 0, 0); E.mesh(new T.CircleGeometry(.04, 18), M.lens, wl, 0, 0, .041);
    E.mesh(new T.CylinderGeometry(.05, .06, .08, 16), M.amber, cab, -.25, 1.53, -.35);                                // beacon
    // seat + controls
    box(cab, .48, .1, .46, .04, M.seat, 0, .34, -.05); const bk = box(cab, .48, .55, .1, .04, M.seat, 0, .65, -.3); bk.rotation.x = -.15;
    [-1, 1].forEach(s => { box(cab, .1, .28, .4, .02, M.plas, s * .3, .38, .0); const st = E.mesh(new T.CylinderGeometry(.012, .012, .18, 10), M.dark, cab, s * .3, .6, .12); st.rotation.x = .2;
      E.mesh(new T.SphereGeometry(.03, 14, 10), M.plas, cab, s * .3, .7, .14); });
    [-.06, .06].forEach(x => { const lv = E.mesh(new T.CylinderGeometry(.01, .01, .38, 8), M.dark, cab, x, .45, .45); lv.rotation.x = -.3; });
    box(cab, .5, .08, .14, .02, M.plas, 0, .32, .45);
    // boom swing bracket at the front
    const br = new T.Group(); br.position.set(.2, .25, .88); g.add(br);
    [-1, 1].forEach(s => box(br, .04, .45, .32, .01, M.yel, s * .14, .05, 0)); tube(br, [-.2, .2, .05], [.2, .2, .05], .045, M.chrome); tube(br, [-.2, -.1, .1], [.2, -.1, .1], .035, M.chrome);
    S.boomCylA = anchor(g, .2, .2, .98);
    // ---------- digging arm: boom, stick, bucket (each a group with its pivot at the origin, pointing +z) ----------
    const boom = S.boom = new T.Group(); boom.position.set(.2, .45, .95); g.add(boom);
    const segA = 1.25, kneeA = -.55;                     // boom: first part rises, then bends down (banana boom)
    const b1 = new T.Group(); b1.rotation.x = kneeA; boom.add(b1); box(b1, .2, .24, segA, .03, M.yel, 0, 0, segA / 2);
    const knee = new T.Group(); knee.position.set(0, 0, segA); b1.add(knee); knee.rotation.x = -kneeA + .32;
    box(knee, .2, .22, 1.2, .03, M.yel, 0, 0, .6); E.mesh(new T.CylinderGeometry(.13, .13, .21, 28), M.yel, knee, 0, 0, 0).rotation.z = Math.PI / 2;
    [-1, 1].forEach(s => { E.mesh(new T.CylinderGeometry(.06, .06, .02, 18), M.dark, b1, s * .11, 0, 0).rotation.z = Math.PI / 2; E.mesh(new T.CylinderGeometry(.06, .06, .02, 18), M.dark, knee, s * .11, 0, 1.2).rotation.z = Math.PI / 2; });
    K.panelLine(b1, [.101, .08, .1], [.101, .08, segA - .1]); K.panelLine(knee, [.101, .07, .15], [.101, .07, 1.05]);
    box(b1, .14, .05, .1, .01, M.yel, 0, -.14, .55); S.boomCylB = anchor(b1, 0, -.17, .55);                       // boom cylinder lug
    box(knee, .12, .1, .12, .01, M.yel, 0, .14, .1); S.stickCylA = anchor(knee, 0, .2, .1);                         // stick cylinder lug
    const bdec = K.decal('J35', .3, .1, '#e8a317', '#1b1d22'); bdec.position.set(.102, 0, .55); bdec.rotation.y = Math.PI / 2; knee.add(bdec);
    // hoses along the boom
    for (let i = 0; i < 2; i++) { hose(b1, [[-.05 + i * .1, .13, .05], [-.05 + i * .1, .14, .6], [-.05 + i * .1, .13, segA]], .018, M.hose); hose(knee, [[-.05 + i * .1, .12, 0], [-.05 + i * .1, .13, .6], [-.05 + i * .1, .1, 1.1]], .018, M.hose); }
    const stick = S.stick = new T.Group(); stick.position.set(0, 0, 1.2); knee.add(stick);
    box(stick, .16, .2, 1.45, .03, M.yel, 0, 0, .62); box(stick, .17, .26, .2, .03, M.yel, 0, .1, -.05);
    E.mesh(new T.CylinderGeometry(.05, .05, .2, 16), M.chrome, stick, 0, 0, 0).rotation.z = Math.PI / 2;
    S.stickCylB = anchor(stick, 0, .24, -.12); S.bucketCylA = anchor(stick, 0, .14, .2);
    hose(stick, [[-.04, .11, .05], [-.04, .12, .5], [-.04, .13, .85]], .015, M.hose);
    K.panelLine(stick, [.081, .06, .1], [.081, .06, 1.2]);
    const bucket = S.bucket = new T.Group(); bucket.position.set(0, 0, 1.35); stick.add(bucket);
    // bucket shell: C profile (back curve) extruded across 0.5 m, side plates, teeth, link
    const bp = new T.Shape(); bp.moveTo(0, 0); bp.lineTo(.08, 0); bp.quadraticCurveTo(.34, -.02, .44, -.38); bp.lineTo(.4, -.4); bp.quadraticCurveTo(.3, -.08, .06, -.05); bp.lineTo(0, 0);
    const bpg = new T.ExtrudeGeometry(bp, { depth: .48, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, curveSegments: 20 }); bpg.translate(0, 0, -.24); bpg.rotateY(-Math.PI / 2);
    E.mesh(bpg, M.yel, bucket, 0, 0, 0);
    const side = new T.Shape(); side.moveTo(0, 0); side.lineTo(.1, .02); side.quadraticCurveTo(.4, 0, .44, -.38); side.lineTo(.12, -.22); side.lineTo(0, 0);
    [-1, 1].forEach(s => { const sg2 = new T.ShapeGeometry(side); sg2.rotateY(-Math.PI / 2); const sp = E.mesh(sg2, M.yel, bucket, s * .245, 0, 0); sp.material.side = T.DoubleSide; });
    box(bucket, .5, .03, .06, .01, M.steel, 0, -.385, .42);
    for (let i = 0; i < 4; i++) { const t = E.mesh(new T.ConeGeometry(.03, .12, 4), M.steel, bucket, -.18 + i * .12, -.42, .45); t.rotation.x = Math.PI * .75; t.scale.set(1, 1, .5); }
    [-1, 1].forEach(s => box(bucket, .03, .14, .14, .01, M.yel, s * .07, .06, .02)); E.mesh(new T.CylinderGeometry(.04, .04, .2, 16), M.chrome, bucket, 0, .02, 0).rotation.z = Math.PI / 2;
    S.bucketCylB = anchor(bucket, 0, .12, .12); tube(bucket, [0, .12, .12], [0, .2, -.15], .025, M.dark);         // link
    S.load = E.mesh(new T.IcosahedronGeometry(.2, 2), M.dirt, bucket, 0, -.08, .22); S.load.scale.set(1.15, .7, .9);
    // cylinders
    S.cylBoom = cyl(g, S.boomCylA, S.boomCylB, .065, M.cyl); S.cylStick = cyl(g, S.stickCylA, S.stickCylB, .055, M.cyl); S.cylBucket = cyl(g, S.bucketCylA, S.bucketCylB, .045, M.cyl);
    S.cylStick.f = .6; S.cylBucket.f = .55;
    // driver
    S.drv = K.makeJacob(); cab.add(S.drv.root); S.drv.root.position.set(0, 0, -.05);
    S.drvHead = S.drv.head;
    return g;
  }
  function machine() {
    const g = S.M = K.prop(new T.Group()); const inn = S.Mi = new T.Group(); g.add(inn);
    S.wheels = wheelSet(); inn.add(S.wheels); S.tracks = trackSet(); inn.add(S.tracks);
    S.ped = new T.Group(); inn.add(S.ped); E.mesh(new T.CylinderGeometry(.5, .52, .08, 40), M.grey, S.ped, 0, .6, 0);     // plain turntable (stages 1-3)
    S.ring = slewRing(); inn.add(S.ring);
    S.up = upper(); inn.add(S.up);
    S.cylBlade = cyl(S.tracks, S.bladeCylA, S.bladeCylB, .04, M.cyl);
  }
  // arm pose: boom lift (rad), stick angle, bucket curl
  function arm(a1, a2, a3) { S.boom.rotation.x = -a1; S.stick.rotation.x = a2; S.bucket.rotation.x = a3; cyls.forEach(updCyl); }
  const P_DIG = [-.05, .9, .6], P_UP = [.55, .55, -.3], P_REST = [.1, 1.4, 1.2], P_REACH = [.35, .2, -.2];
  function poseArm(p, q, u) { arm(E.lp(p[0], q[0], u), E.lp(p[1], q[1], u), E.lp(p[2], q[2], u)); }
  function setM(st, o) {
    o = o || {}; S.M.visible = true; S.M.position.set(o.x == null ? MX : o.x, o.y || 0, o.z == null ? MZ : o.z); S.M.rotation.set(0, o.h == null ? MH : o.h, 0);
    S.Mi.position.set(0, 0, 0); S.Mi.rotation.set(0, 0, 0);
    S.wheels.visible = st <= 2; S.tracks.visible = st >= 3; S.cw.visible = st >= 2; S.ring.visible = st >= 4; S.ped.visible = st <= 3;
    S.up.position.y = .62; S.up.rotation.y = o.slew || 0; S.cw.position.set(0, 0, 0); S.load.visible = !!o.load;
    S.up.visible = true; S.boom.visible = true; S.drv.root.visible = o.drv !== false;
    S.drv.pose('sit', E.t); S.drv.face(o.face || 'calm', E.t); S.drv.aL.sh.rotation.set(-1.0, 0, .25); S.drv.aR.sh.rotation.set(-1.0, 0, -.25); S.drv.aL.el.rotation.x = S.drv.aR.el.rotation.x = -.5;
    S.dirtFace.visible = false; poseArm(P_REST, P_REST, 0);
  }
  function tilt(ang, zp) { S.Mi.rotation.x = ang; S.Mi.position.set(0, zp * Math.sin(ang), zp - zp * Math.cos(ang)); }
  function rollTracks(d) { S.trackSpin.forEach(o => { if (o.userData.per) { const { R, L, per } = o.userData; o.children.forEach(m => { let s = ((m.userData.k * per + d) % per + per) % per;
        let y, z, a; const top = 2 * L, arc = Math.PI * R;
        if (s < top) { z = -L + s; y = 2 * R + .014; a = 0; } else if ((s -= top) < arc) { const t = s / R; z = L + Math.sin(t) * (R + .014); y = R + Math.cos(t) * (R + .014); a = t; }
        else if ((s -= arc) < top) { z = L - s; y = -.014; a = Math.PI; } else { s -= top; const t = s / R; z = -L - Math.sin(t) * (R + .014); y = R - Math.cos(t) * (R + .014); a = Math.PI + t; }
        m.position.set(0, y, z); m.rotation.x = a; }); }
      else o.rotation.x = d / .19; }); (S.tyres || []).forEach(t => t.rotation.x = d / .38); }
  const wp = v => { S.M.updateMatrixWorld(true); return S.Mi.localToWorld(V3(v[0], v[1], v[2])); };
  const camM = (o, o2, t, t2, u, fov) => { const a = wp(E.lerp3(o, o2, u)), b = wp(E.lerp3(t, t2, u)); E.look(a.x, a.y, a.z, b.x, b.y, b.z, fov); };
  const bucketW = () => { S.bucket.updateMatrixWorld(true); return S.bucket.localToWorld(V3(0, -.15, .25)); };

  /* ---------- set dressing: the pit, dirt pile, mud, torn lawn ---------- */
  function sets() {
    const g = S.site = K.prop(new T.Group());
    const pit = E.mesh(new T.CircleGeometry(1, 48), K.real('concrete', 0x4a3321, { repeat: [3, 3] }), g, 2.2, .012, .6); pit.rotation.x = -Math.PI / 2; pit.scale.set(1.6, 1.15, 1);
    const pit2 = E.mesh(new T.CircleGeometry(1, 48), new T.MeshStandardMaterial({ color: 0x2c1e13, roughness: 1 }), g, 2.2, .016, .6); pit2.rotation.x = -Math.PI / 2; pit2.scale.set(1.1, .75, 1);
    for (let i = 0; i < 9; i++) { const m = E.mesh(new T.IcosahedronGeometry(E.R2(.25, .5), 2), M.dirt, g, 2.2 + E.R2(-.6, .6), 0, 2.35 + E.R2(-.35, .35)); m.scale.y = .55; }   // spoil pile
    S.mud = E.mesh(new T.CircleGeometry(3.2, 48), M.mud, null, 0, 0, 0); S.mud.rotation.x = -Math.PI / 2; K.prop(S.mud);
    S.torn = new T.Group(); K.prop(S.torn);
    S.poolMud = K.prop(new T.Group()); S.poolMud.position.set(17.5, .33, -.2); for (let i = 0; i < 7; i++) { const m = E.mesh(new T.CircleGeometry(E.R2(.5, .9), 24), new T.MeshStandardMaterial({ color: 0x5a3d24, roughness: .6, transparent: true, opacity: .85 }), S.poolMud, E.R2(-.9, .9), i * .002, E.R2(-.7, .7)); m.rotation.x = -Math.PI / 2; }
    // splat of dirt on Jacob's face
    S.dirtFace = new T.Group(); K.j.head.add(S.dirtFace);
    [[.05, -.03, .125, .042], [-.06, .0, .12, .038], [.0, .07, .13, .04], [-.03, -.07, .12, .03], [.08, .04, .1, .03], [-.08, .06, .1, .03]].forEach(q => { const d = E.mesh(new T.SphereGeometry(q[3], 12, 8), new T.MeshStandardMaterial({ color: 0x4d3522, roughness: .9 }), S.dirtFace, q[0], q[1], q[2]); d.scale.z = .35; d.position.z += .025; });
  }
  function tornLawn(k) { // ring of churned mud around the machine, growing with k (0..1)
    S.torn.visible = true; S.torn.position.set(MX, .02, MZ); while (S.torn.children.length) { const c = S.torn.children[0]; c.geometry.dispose(); S.torn.remove(c); }
    if (k <= 0) return; const r = new T.Mesh(new T.RingGeometry(.65, 1.15, 48, 1, 0, Math.PI * 2 * k), M.mud); r.rotation.x = -Math.PI / 2; S.torn.add(r);
    const r2 = new T.Mesh(new T.RingGeometry(1.35, 1.0 + .8, 48, 1, .3, Math.PI * 2 * k), M.mud); r2.rotation.x = -Math.PI / 2; r2.position.y = .002; S.torn.add(r2);
  }

  function build() {
    mats(); seesaw(); machine(); sets();
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.clods = Pp(260, { color: 0x5a3d24, size: .09, opacity: 1 }); S.oil = Pp(160, { color: 0xffc94a, size: .035, opacity: .9, additive: true });
    S.mudp = Pp(300, { color: 0x4a3220, size: .07, opacity: 1 }); S.grassp = Pp(200, { color: 0x4f9a3a, size: .06, opacity: 1 });
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.06, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
    S.spark = Pp(200, { color: 0xffb340, size: .045, opacity: 1, additive: true });
  }
  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }
  function stars(h) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(h.x + Math.cos(a) * .3, h.y + .22 + Math.sin(a * 2) * .04, h.z + Math.sin(a) * .3); m.rotation.y = E.t * 4; }); }
  function fling(from, to, age, n, P) { P = P || S.clods; P.pts.visible = age > 0; if (age <= 0) return; const dur = 1.0;
    P.set(q => { const k = Math.min(1, (age - q[0] * .25) / dur); if (k < 0) return [from.x, from.y, from.z]; const sx = (q[1] - .5) * .5, sz = (q[2] - .5) * .5;
      return [E.lp(from.x, to.x, k) + sx * k, E.lp(from.y, to.y, k) + Math.sin(k * Math.PI) * 2.2 * (.7 + q[3] * .5), E.lp(from.z, to.z, k) + sz * k]; }); }
  function spray(o, k, P, spread, up) { P.pts.visible = k > 0; if (!k) return; P.set(q => { const ph = (q[0] + E.t * 1.4) % 1, a = q[1] * 6.283, r = spread * ph * (.3 + q[2]);
    return [o.x + Math.cos(a) * r, o.y + up * ph * (1 - ph) * 4 * q[3], o.z + Math.sin(a) * r]; }); }

  const beats = [
    [ // 0 Your friend Jacob wants to dig his own pool. He tapes a shovel to one end of a seesaw.
      (E, u, s) => { S.saw.visible = true; S.plank.rotation.z = .22; S.site.visible = true;
        const j = K.jacob(1.1, 3.15, .15, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.1, 0, .1); j.aL.sh.rotation.set(-1.0, 0, -.2); j.aR.el.rotation.x = -.6;
        E.move([-.6, 1.5, 8.2], [-.4, 1.4, 7.7], [1.0, .8, 3.6], [1.0, .8, 3.6], ease(u), 44); },
      // Boom, he has an excavator.
      (E, u, s) => { S.saw.visible = true; S.plank.rotation.z = .22; S.site.visible = true;
        const j = K.jacob(3.1, 4.5, -.3, 'stand', 'happy', E.t); j.aR.sh.rotation.set(0, 0, -2.5); j.aL.sh.rotation.set(0, 0, .3);
        E.move([2.4, 1.3, 8.6], [2.5, 1.25, 8.2], [2.6, .9, 3.9], [2.6, .95, 3.9], ease(u), 46); },
      // He jumps on the other end... and flings the dirt right into his own face.
      (E, u, s) => { S.saw.visible = true; S.site.visible = true; const tf = W(0, 'flings') - .35, k = E.cl((E.t - tf) * 4, 0, 1), up = E.t < tf ? Math.max(0, Math.sin((E.t - tf + 1.3) * 3)) * .25 : 0;
        S.plank.rotation.z = .22 - k * .44; S.sawDirt.visible = k < .5;
        const j = K.jacob(3.45, 3.8, -Math.PI / 2 + .2, 'stand', k > 0 ? 'shock' : 'happy', E.t, E.lp(.92 + up, .35, k));
        j.aL.sh.rotation.set(0, 0, .9); j.aR.sh.rotation.set(0, 0, -.9);
        const head = K.j.head.getWorldPosition(V3()); fling(V3(.1, 1.3, 3.8), head, E.t - tf, 1); S.dirtFace.visible = E.t - tf > .8; if (E.t - tf > .8 && E.t - tf < 1.1) E.shake = .06;
        E.move([2.2, 1.5, 9.4], [2.2, 1.5, 9.0], [2.2, .9, 3.8], [2.4, 1.0, 3.8], ease(u), 48); },
      // Jacob. Come on, bro.
      (E, u, s) => { S.saw.visible = true; S.plank.rotation.z = -.22; S.site.visible = true; S.sawDirt.visible = false;
        const j = K.jacob(4.0, 4.6, -.5, 'sit', 'tired', E.t, -.36); j.head.rotation.z = Math.sin(E.t * 3) * .12; S.dirtFace.visible = true; stars(K.j.head.getWorldPosition(V3()));
        E.move([2.9, 1.1, 6.6], [3.0, 1.05, 6.3], [4.0, .75, 4.5], [4.0, .75, 4.5], ease(u), 40); }
    ],
    [ // 1 So he builds a steel arm and moves it with long pistons pushed by oil.
      (E, u, s) => { setM(1, { drv: false }); S.site.visible = true; const k = E.easeOut(E.cl(u * 1.6, 0, 1));
        S.boom.visible = true; S.boom.scale.setScalar(Math.max(.001, k)); poseArm(P_REST, P_UP, E.cl(u * 1.4 - .4, 0, 1));
        if (k < 1) { const p = S.boom.getWorldPosition(V3()); S.spark.pts.visible = true; S.spark.set(q => { const ph = (q[0] + E.t * 2) % 1, a = q[1] * 6.283; return [p.x + Math.cos(a) * ph * .5, p.y + ph * .3 - ph * ph * .6, p.z + Math.sin(a) * ph * .5]; }); }
        const j = K.jacob(MX - .6, MZ + 2.4, Math.PI + .3, 'stand', 'calm', E.t); j.aR.sh.rotation.set(-1.4, 0, -.1);
        E.move([MX - 5.6, 2.2, MZ + 6.2], [MX - 5.2, 2.1, MZ + 5.8], [MX - 1.5, 1.4, MZ], [MX - 1.6, 1.5, MZ], ease(u), 46); },
      // These are hydraulic cylinders.
      (E, u, s) => { setM(1, { drv: false }); S.site.visible = true; poseArm(P_REST, P_UP, E.ss(.05, .9, u));
        const c = S.cylBoom; S.oil.pts.visible = true; const A = c.a.getWorldPosition(V3()), B = c.b.getWorldPosition(V3());
        S.oil.set(q => { const ph = (q[0] + E.t * .9) % 1; return [E.lp(A.x, B.x, ph * .55) + (q[1] - .5) * .05, E.lp(A.y, B.y, ph * .55) + (q[2] - .5) * .05, E.lp(A.z, B.z, ph * .55) + (q[3] - .5) * .05]; });
        camM([-1.7, 1.5, 2.7], [-1.6, 1.45, 2.55], [.2, 1.1, 1.3], [.2, 1.15, 1.35], u, 40); },
      // Oil barely squeezes, so a small pump makes a huge push.
      (E, u, s) => { setM(1, { face: 'happy', load: true }); S.site.visible = true; poseArm(P_DIG, P_UP, E.ss(.1, .8, u));
        E.move([MX - 6.8, 1.8, MZ + 5.4], [MX - 6.6, 1.9, MZ + 5.0], [MX - 2.2, 1.3, MZ], [MX - 2.2, 1.6, MZ], ease(u), 46); }
    ],
    [ // 2 But the full bucket is so heavy, the whole machine tips onto its nose.
      (E, u, s) => { setM(1, { face: 'calm', load: true }); S.site.visible = true; const tt = W(2, 'tips') - .4, k = E.easeOut(E.cl((E.t - tt) * 1.4, 0, 1));
        poseArm(P_UP, P_REACH, E.cl(u * 2, 0, 1)); tilt(.42 * k + (k >= 1 ? Math.sin(E.t * 18) * .004 : 0), .72); if (k > 0) S.drv.face('shock', E.t);
        if (k > .95 && E.t - tt < 1.3) { K.dust(wp([0, 0, 2.6]), 1, E.t); E.shake = .08; }
        E.move([MX - 3.4, 1.5, MZ + 7.4], [MX - 3.2, 1.6, MZ + 7.2], [MX - 1.2, .9, MZ], [MX - 1.2, 1.0, MZ], ease(u), 48); },
      // Bro thought he cooked.
      (E, u, s) => { setM(1, { face: 'tired', load: true }); S.site.visible = true; poseArm(P_REACH, P_REACH, 0); tilt(.42, .72); S.drv.aL.sh.rotation.set(0, 0, .2);
        const h = S.drv.head.getWorldPosition(V3()), c = wp(E.lerp3([-.45, 1.75, 1.45], [-.4, 1.72, 1.35], u)); E.look(c.x, c.y, c.z, h.x, h.y - .1, h.z, 34); }
    ],
    [ // 3 So he bolts a heavy iron block onto the back.
      (E, u, s) => { setM(2, { drv: false }); S.site.visible = true; const k = E.easeOut(E.cl(u * 1.5, 0, 1)); S.cw.position.set(0, (1 - k) * 1.6, -(1 - k) * .6); poseArm(P_REST, P_REST, 0);
        if (k > .97) { const p = wp([0, 1.1, -.85]); S.spark.pts.visible = true; S.spark.set(q => { const ph = (q[0] + E.t * 2) % 1, a = q[1] * 6.283; return [p.x + Math.cos(a) * ph * .4, p.y + ph * .2 - ph * ph * .5, p.z + Math.sin(a) * ph * .4]; }); }
        const j = K.jacob(MX + 1.9, MZ - 1.4, -Math.PI / 2 - .6, 'stand', 'calm', E.t); j.aL.sh.rotation.set(-1.3, 0, -.2);
        camM([-2.6, 2.2, -4.0], [-2.4, 2.1, -3.8], [0, .9, -.4], [0, .9, -.45], u, 46); },
      // This is a counterweight.
      (E, u, s) => { setM(2, { drv: false }); S.site.visible = true; poseArm(P_REST, P_REST, 0);
        camM([-.6, 1.25, -2.5], [-.5, 1.2, -2.35], [.15, .85, -.7], [.15, .85, -.7], u, 40); },
      // Now it stays level.
      (E, u, s) => { setM(2, { face: 'happy', load: true }); S.site.visible = true; poseArm(P_DIG, P_UP, E.ss(0, .7, u));
        E.move([MX - 3.4, 1.5, MZ + 7.4], [MX - 3.6, 1.6, MZ + 7.0], [MX - 1.4, 1.1, MZ], [MX - 1.4, 1.2, MZ], ease(u), 46); }
    ],
    [ // 4 But the tires sink deep into the mud.
      (E, u, s) => { setM(2, { face: 'scared' }); S.site.visible = true; S.mud.visible = true; S.mud.position.set(MX, .018, MZ); const k = E.easeOut(E.cl(s * .45, 0, 1));
        S.M.position.y = -.3 * k; poseArm(P_REST, P_REST, 0); rollTracks(E.t * 1.4); spray(wp([.8, .1, .7]), 1, S.mudp, 1.2, 1.6);
        camM([3.4, 1.0, 3.6], [3.2, .95, 3.3], [0, .45, 0], [0, .4, 0], u, 44); },
      // Lowkey stuck forever.
      (E, u, s) => { setM(2, { face: 'tired' }); S.site.visible = true; S.mud.visible = true; S.mud.position.set(MX, .018, MZ); S.M.position.y = -.32; poseArm(P_REST, P_REST, 0);
        S.drv.aL.sh.rotation.set(0, 0, .2); S.drv.aR.sh.rotation.set(-2.4, 0, -.2); S.drv.aR.el.rotation.x = -1.8;
        const h = S.drv.head.getWorldPosition(V3()), c = wp(E.lerp3([-.45, 1.75, 1.45], [-.4, 1.72, 1.35], u)); E.look(c.x, c.y, c.z, h.x, h.y - .1, h.z, 34); }
    ],
    [ // 5 So he swaps the tires for wide rubber belts that spread the weight out.
      (E, u, s) => { setM(3, { drv: false }); S.site.visible = true; S.mud.visible = true; S.mud.position.set(MX, .018, MZ); const k = E.easeOut(E.cl(u * 1.6, 0, 1));
        S.tracks.children.forEach((c, i) => { if (i === 1 || i === 2) c.position.x = (i === 1 ? -1 : 1) * (.71 + (1 - k) * 1.6); }); S.blade.position.z = 1.2 + (1 - k) * 1.2; poseArm(P_REST, P_REST, 0); rollTracks(k * 3);
        const j = K.jacob(MX + 1.2, MZ + 2.4, Math.PI + .5, 'stand', 'happy', E.t); j.aL.sh.rotation.set(-1.4, 0, -.2);
        camM([-3.6, 1.6, 2.6], [-3.4, 1.5, 2.4], [0, .5, .1], [0, .5, .1], u, 44); },
      // These are crawler tracks.
      (E, u, s) => { setM(3, { drv: false }); S.site.visible = true; S.mud.visible = true; S.mud.position.set(MX, .018, MZ); poseArm(P_REST, P_REST, 0); rollTracks(E.t * .5);
        camM([-4.2, 1.1, 1.3], [-4.0, 1.05, 1.1], [-.71, .32, 0], [-.71, .32, -.05], u, 30); },
      // Now it rolls right over the mud.
      (E, u, s) => { const d = s * 1.1; setM(3, { face: 'happy', x: MX + 2.2 - d, z: MZ - .2 }); S.site.visible = true; S.mud.visible = true; S.mud.position.set(MX, .018, MZ); poseArm(P_REST, P_REST, 0); rollTracks(d);
        spray(wp([.71, 0, -1.1]), .6, S.mudp, .5, .5); camM([-3.2, 1.1, 3.6], [-3.0, 1.05, 3.4], [0, .7, .2], [0, .7, .2], u, 44); }
    ],
    [ // 6 But every time he turns to dump the dirt, the tracks tear up the whole lawn.
      (E, u, s) => { const a = s * .9; setM(3, { face: 'calm', load: true, h: MH + a }); S.site.visible = true; poseArm(P_UP, P_UP, 0); rollTracks(E.t * 2.5);
        S.trackSpin.forEach((o, i) => { if (o.userData.per) { /* counter-rotate: one side forward, one back */ } }); tornLawn(E.cl(s / 3.2, 0, 1));
        spray(wp([.8, 0, .9]), 1, S.grassp, 1.5, 1.2); spray(wp([-.8, 0, -.9]), 1, S.mudp, 1.4, 1.0);
        E.move([MX - 3.8, 3.4, MZ + 6.0], [MX - 3.6, 3.5, MZ + 5.8], [MX, .6, MZ], [MX, .6, MZ], ease(u), 48); },
      // It's giving farm.
      (E, u, s) => { setM(3, { face: 'tired', h: MH + 2.9 }); S.site.visible = true; poseArm(P_REST, P_REST, 0); tornLawn(1);
        E.move([MX - 1.0, 7.8, MZ + 6.4], [MX - 1.0, 8.4, MZ + 6.6], [MX, 0, MZ], [MX, 0, MZ], ease(u), 46); }
    ],
    [ // 7 So he sets the cab on a giant ring of steel balls, so only the top spins.
      (E, u, s) => { setM(4, { drv: false }); S.site.visible = true; const k = E.easeOut(E.cl(u * 1.5, 0, 1)); S.up.position.y = .62 + (1 - k) * 1.3; poseArm(P_REST, P_REST, 0);
        S.balls.rotation.y = E.t * .4; const j = K.jacob(MX + .6, MZ + 2.6, Math.PI + .2, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.4, 0, .1);
        camM([-2.4, 1.9, 2.8], [-2.2, 1.7, 2.6], [0, .8, 0], [0, .75, 0], u, 44); },
      // This is a slewing ring.
      (E, u, s) => { setM(4, { drv: false }); S.site.visible = true; S.up.position.y = 1.75; poseArm(P_REST, P_REST, 0); S.up.rotation.y = s * .25; S.balls.rotation.y = s * .12; S.upperRace.rotation.y = s * .25;
        camM([-1.05, 1.15, 1.05], [-.98, 1.1, .98], [0, .6, 0], [0, .6, 0], u, 40); },
      // He swings a little too fast, and the whole scoop lands in your neighbor's pool.
      (E, u, s) => { const ts = W(7, 'swings') - .1, tl = W(7, 'lands') - .1, k = E.cl((E.t - ts) / Math.max(.4, tl - ts), 0, 1);
        setM(4, { face: k > 0 ? 'shock' : 'happy', load: k < .92, slew: Math.PI * E.easeOut(k) * 1.0 }); S.site.visible = true; poseArm(P_UP, P_REACH, E.cl(k * 1.2, 0, 1));
        const from = bucketW(), age = E.t - tl + .9; if (k > .9) fling(from, V3(17.5, .3, -.2), age); const tp = W(7, 'pool') - .1; if (E.t > tp) { K.splash([17.5, .3, -.2], E.t - tp, 1.6); if (E.t - tp < .5) E.shake = .12; }
        S.drv.pose('sit', E.t); if (k > 0) S.drv.face('shock', E.t);
        if (E.t > tp) { S.poolMud.visible = true; const g2 = E.easeOut(E.cl((E.t - tp) * 1.5, 0, 1)); S.poolMud.scale.set(g2, g2, g2); }
        E.look(MX - 3.4, 3.8, MZ + 7.4, MX + 3.6, .9, MZ - 1.0, 56); }
    ],
    [ // 8 Great job, Jacob. You built an excavator. What should he build next?
      (E, u, s) => { setM(4, { drv: false, h: MH + .5 }); S.site.visible = true; poseArm(P_UP, P_UP, 0); tornLawn(1);
        const j = K.jacob(MX - 1.2, MZ + 2.4, .4, 'wave', 'happy', E.t); E.move([MX - 4.6, 1.5, MZ + 7.6], [MX - 5.4, 2.6, MZ + 8.8], [MX - .8, 1.1, MZ + .6], [MX - .8, 1.2, MZ + .6], ease(u), 48); }
    ]
  ];
  const cuts = [['Boom', 'jumps', 'Jacob'], ['These', 'barely'], ['Bro'], ['This', 'Now'], ['Lowkey'], ['These', 'Now'], ["It's"], ['This', 'swings'], []];
  const pre = () => { K.reset(); [S.clods, S.oil, S.mudp, S.grassp, S.spark].forEach(p => p.pts.visible = false); S.stars.visible = false; S.site.visible = false; S.mud.visible = false; S.torn.visible = false;
    S.dirtFace.visible = false; S.sawDirt.visible = true; S.boom.scale.setScalar(1); S.tracks.children.forEach((c, i) => { if (i === 1 || i === 2) c.position.x = (i === 1 ? -1 : 1) * .71; }); S.blade.position.z = 1.2;
    S.balls.rotation.y = 0; S.upperRace.rotation.y = 0; };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  // hero stills (model check): final stage close-ups
  const heroShots = [
    (E_, u, s) => { pre(); setM(4, { drv: true, face: 'happy', h: MH + .6 }); S.site.visible = true; poseArm(P_UP, P_UP, 0); camM([-3.3, 1.7, 3.6], [-3.3, 1.7, 3.6], [0, 1.0, .3], [0, 1, .3], 0, 40); },
    (E_, u, s) => { pre(); setM(4, { drv: true, face: 'happy', h: MH + .6 }); S.site.visible = true; poseArm(P_UP, P_UP, 0); camM([2.6, 1.4, -2.8], [2.6, 1.4, -2.8], [0, .9, 0], [0, .9, 0], 0, 42); },
    (E_, u, s) => { pre(); setM(4, { drv: true, face: 'happy' }); S.site.visible = true; poseArm(P_UP, P_UP, 0); const h = S.drv.head.getWorldPosition(V3()); const c = wp([-.25, 1.5, 1.3]); E.look(c.x, c.y, c.z, h.x, h.y, h.z, 24); },
    (E_, u, s) => { pre(); const j = K.jacob(0, 3, 0, 'stand', 'happy', E.t); E.look(0, 1.62, 4.1, 0, 1.6, 3, 22); },
  ];
  return { setup, beats, cuts, heroShots };
})();
