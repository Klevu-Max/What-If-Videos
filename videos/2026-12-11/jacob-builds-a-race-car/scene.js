/* Jacob builds a race car (build format). A stadium-oval track on your lawn; the car's nose points +z in its own frame.
   Stages: 0 shopping cart + leaf blower, 1 space frame + engine + hard plastic wheels, 2 + body, front and rear (inverted) wings,
   3 + slick tires (small solid brake discs), 4 + big ventilated disc brakes with calipers. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- track: stadium oval, straights along x at z = 9 and z = -5, end circles r = 7 ---------- */
  const RT = 6.5, XL = -7, XR = 3, ZC = 2, LS = XR - XL, LEN = 2 * LS + 2 * Math.PI * RT;
  function path(d) { // position + heading on the racing line
    d = ((d % LEN) + LEN) % LEN;
    if (d < LS) return { x: XL + d, z: ZC + RT, h: Math.PI / 2 };
    d -= LS; if (d < Math.PI * RT) { const a = d / RT; return { x: XR + RT * Math.sin(a), z: ZC + RT * Math.cos(a), h: Math.PI / 2 + a }; }
    d -= Math.PI * RT; if (d < LS) return { x: XR - d, z: ZC - RT, h: -Math.PI / 2 };
    d -= LS; const a = d / RT; return { x: XL - RT * Math.sin(a), z: ZC - RT * Math.cos(a), h: -Math.PI / 2 + a };
  }
  function buildTrack() {
    const g = S.track = K.prop(new T.Group());
    const N = 220, Wd = 4.4, pos = [], idx = [], uv = [];
    for (let i = 0; i <= N; i++) { const p = path(i / N * LEN), nx = Math.cos(p.h), nz = -Math.sin(p.h);
      pos.push(p.x + nx * Wd / 2, .045, p.z + nz * Wd / 2, p.x - nx * Wd / 2, .045, p.z - nz * Wd / 2); uv.push(i / N * 30, 0, i / N * 30, 1);
      if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const at = E.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#44474f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${E.R2(30, 120)},${E.R2(30, 120)},${E.R2(40, 130)},.35)`; c.fillRect(E.R2(0, w), E.R2(0, h), 2, 2); }
      c.fillStyle = '#f4f4f4'; c.fillRect(0, 6, w, 7); c.fillRect(0, h - 13, w, 7); c.fillStyle = '#ffd23f'; for (let x = 0; x < w; x += 64) c.fillRect(x, h / 2 - 2, 30, 4); });
    at.wrapS = T.RepeatWrapping;
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: at, roughness: .8 })); m.receiveShadow = true; g.add(m);
    // red/white curbs on the outside of both turns
    const cr = K.mat(0xe5322d, { roughness: .5 }), cw = K.mat(0xf6f6f6, { roughness: .5 }), cg = new T.BoxGeometry(.9, .08, .5);
    for (let i = 0; i < 44; i++) { const d = LS + (i < 22 ? i / 22 : 1 + LS / (Math.PI * RT) + (i - 22) / 22) * Math.PI * RT, p = path(d), nx = Math.cos(p.h), nz = -Math.sin(p.h);
      const c = E.mesh(cg, i % 2 ? cr : cw, g, p.x - nx * 2.45, .06, p.z - nz * 2.45); c.rotation.y = p.h + Math.PI / 2; }
    // start / finish line, checkered
    const ck = E.canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 16, j * 16, 16, 16); } });
    const sf = new T.Mesh(new T.PlaneGeometry(4.4, 1.1), new T.MeshStandardMaterial({ map: ck, roughness: .6 })); sf.rotation.set(-Math.PI / 2, 0, Math.PI / 2); sf.position.set(-3, .05, ZC + RT); g.add(sf);
    // tire stacks and cones on the outside of the turns
    const tm = K.mat(0x1d1f24, { roughness: .8 }), tw = K.mat(0xffffff, { roughness: .6 });
    [[10.2, 9.6], [10.2, -5.6], [-14.2, 9.6], [-14.2, -5.6]].forEach(q => { for (let k = 0; k < 3; k++) { E.mesh(new T.TorusGeometry(.32, .14, 10, 20), tm, g, q[0], .14 + k * .26, q[1]).rotation.x = Math.PI / 2;
      E.mesh(new T.TorusGeometry(.32, .03, 6, 20), tw, g, q[0], .14 + k * .26, q[1]).rotation.x = Math.PI / 2; } });
    const co = K.gloss(0xff7a1a), cs = K.mat(0xffffff);
    S.cones = []; [[0, 5.9], [2, 5.9], [-11, 2], [7.5, 11.0]].forEach(q => { const c = new T.Group(); c.position.set(q[0], 0, q[1]); g.add(c); E.mesh(new T.ConeGeometry(.17, .5, 20), co, c, 0, .27, 0); E.mesh(new T.CylinderGeometry(.11, .135, .08, 20), cs, c, 0, .28, 0); E.mesh(new T.BoxGeometry(.42, .04, .42), co, c, 0, .02, 0); S.cones.push(c); });
    // a pit board
    const pb = new T.Group(); pb.position.set(-9, 0, 12.3); g.add(pb); E.mesh(new T.CylinderGeometry(.04, .04, 1.6, 8), K.metal(0xc0c6cc), pb, -.6, .8, 0); E.mesh(new T.CylinderGeometry(.04, .04, 1.6, 8), K.metal(0xc0c6cc), pb, .6, .8, 0);
    const dec = K.decal('JACOB GP', 1.6, .5, '#1b1d22', '#ffc21a'); dec.position.set(0, 1.45, .03); pb.add(dec); dec.rotation.y = Math.PI;
    K.outline(g, .03);
    // flatten the grass tufts that would poke through the asphalt
    K.yardGroup.children.forEach(c => { if (c.isInstancedMesh && c.count > 3000) { const mx = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3();
      for (let i = 0; i < c.count; i++) { c.getMatrixAt(i, mx); mx.decompose(p, q, s); let near = false;
        for (let k = 0; k < 160 && !near; k++) { const pp = path(k / 160 * LEN); if (Math.hypot(pp.x - p.x, pp.z - p.z) < 2.9) near = true; }
        if (near) { s.set(0, 0, 0); mx.compose(p, q, s); c.setMatrixAt(i, mx); } } c.instanceMatrix.needsUpdate = true; } });
  }

  /* ---------- parts ---------- */
  const tube = (g, a, b, r, mat) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, 10), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  function cart() {
    const g = new T.Group(), ch = K.metal(0xd6dbe0, { roughness: .3 }), red = K.gloss(0xe5322d), blk = K.mat(0x22252b, { roughness: .7 });
    const x0 = .3, y0 = .42, y1 = .95, zf = .55, zb = -.5;
    // wire basket: rims, verticals, floor grid
    [[y0, .26, .45], [y1, .3, .55]].forEach(q => { const [y, w, zfr] = q, zbk = zb - (y - y0) * .2;
      tube(g, [-w, y, zfr], [w, y, zfr], .012, ch); tube(g, [-w, y, zbk], [w, y, zbk], .012, ch); tube(g, [-w, y, zbk], [-w, y, zfr], .012, ch); tube(g, [w, y, zbk], [w, y, zfr], .012, ch); });
    for (let i = 0; i <= 8; i++) { const k = i / 8, z1 = E.lp(.45, zb, k), z2 = E.lp(.55, zb - .1, k); tube(g, [-.26, y0, z1], [-.3, y1, z2], .006, ch); tube(g, [.26, y0, z1], [.3, y1, z2], .006, ch); }
    for (let i = 0; i <= 6; i++) { const k = i / 6, x1 = E.lp(-.26, .26, k), x2 = E.lp(-.3, .3, k); tube(g, [x1, y0, .45], [x2, y1, .55], .006, ch); tube(g, [x1, y0, zb], [x2, y1, zb - .1], .006, ch); tube(g, [x1, y0, .45], [x1, y0, zb], .006, ch); }
    for (let i = 1; i < 4; i++) { const y = E.lp(y0, y1, i / 4); tube(g, [-.3, y, .5], [.3, y, .5], .006, ch); }
    // chassis + handle
    tube(g, [-.24, .16, .45], [-.24, .16, -.55], .016, ch); tube(g, [.24, .16, .45], [.24, .16, -.55], .016, ch); tube(g, [-.24, .16, -.55], [-.3, 1.0, -.62], .016, ch); tube(g, [.24, .16, -.55], [.3, 1.0, -.62], .016, ch);
    tube(g, [-.24, .16, .45], [-.24, y0, .45], .012, ch); tube(g, [.24, .16, .45], [.24, y0, .45], .012, ch);
    const hd = E.mesh(new T.CylinderGeometry(.03, .03, .68, 14), red, g, 0, 1.02, -.66); hd.rotation.z = Math.PI / 2;
    [-.36, .36].forEach(x => E.mesh(new T.SphereGeometry(.035, 10, 8), red, g, x, 1.02, -.66));
    const ct = K.decal('MART', .3, .08, '#e5322d', '#ffffff'); ct.position.set(0, .8, .53); ct.rotation.x = -.2; g.add(ct);
    // casters
    S.cartW = []; [[-.22, .45], [.22, .45], [-.22, -.5], [.22, -.5]].forEach(q => { const f = new T.Group(); f.position.set(q[0], .16, q[1]); g.add(f);
      E.mesh(new T.BoxGeometry(.04, .08, .06), ch, f, 0, -.04, 0); const w = new T.Group(); w.position.set(0, -.085, 0); f.add(w);
      const wh = E.mesh(new T.CylinderGeometry(.075, .075, .04, 16), blk, w, 0, 0, 0); wh.rotation.z = Math.PI / 2; E.mesh(new T.CylinderGeometry(.03, .03, .045, 10), red, w, 0, 0, 0).rotation.z = Math.PI / 2; S.cartW.push(w); });
    // leaf blower strapped to the back
    const bl = S.blower = new T.Group(); bl.position.set(0, .62, -.72); g.add(bl);
    const org = K.gloss(0xff8a1a), gry = K.mat(0x3a3f46, { roughness: .5 });
    E.mesh(new T.RoundedBoxGeometry(.34, .34, .28, 3, .08), org, bl, 0, 0, 0);
    E.mesh(K.lathe([[0, -.16], [.14, -.16], [.16, -.1], [.16, .1], [.14, .16], [0, .16]], 28), gry, bl, .2, 0, 0).rotation.z = Math.PI / 2;
    for (let i = 0; i < 6; i++) E.mesh(new T.BoxGeometry(.02, .24, .02), K.mat(0x1b1d22), bl, .29, -.1 + i * .04, .02).rotation.x = Math.PI / 2;
    const nz = E.mesh(new T.CylinderGeometry(.06, .08, .9, 16), org, bl, 0, -.08, -.5); nz.rotation.x = Math.PI / 2 + .25;
    E.mesh(new T.CylinderGeometry(.065, .065, .06, 16), gry, bl, 0, -.19, -.93).rotation.x = Math.PI / 2 + .25;
    E.mesh(new T.TorusGeometry(.1, .025, 8, 16, Math.PI), gry, bl, 0, .17, 0).rotation.y = Math.PI / 2;
    [-.12, .12].forEach(x => E.mesh(new T.BoxGeometry(.05, .4, .32), K.mat(0x111111), bl, x, -.02, .02));
    const bd = K.decal('BLOW 3000', .26, .07, '#ff8a1a', '#1b1d22'); bd.position.set(-.172, .05, 0); bd.rotation.y = -Math.PI / 2; bl.add(bd);
    S.nozzle = V3(0, .5, -1.25);
    return g;
  }
  function wheel(kind) { // kind 'plastic' | 'slick'; disc parts added separately
    const g = new T.Group(), spin = new T.Group(); g.add(spin); g.userData.spin = spin;
    if (kind === 'plastic') {
      const wh = E.mesh(K.lathe([[.1, -.06], [.24, -.06], [.25, 0], [.24, .06], [.1, .06]], 32), K.gloss(0xf2f2ee), spin, 0, 0, 0); wh.rotation.z = Math.PI / 2;
      E.mesh(new T.CylinderGeometry(.1, .1, .14, 18), K.gloss(0xffc21a), spin, 0, 0, 0).rotation.z = Math.PI / 2;
      for (let i = 0; i < 4; i++) { const b = E.mesh(new T.BoxGeometry(.02, .3, .03), K.mat(0xcfcfc8), spin, .062, 0, 0); b.rotation.x = i * Math.PI / 4; }
      g.userData.r = .25;
    } else {
      const tire = E.mesh(K.lathe([[.19, -.17], [.27, -.17], [.3, -.14], [.31, 0], [.3, .14], [.27, .17], [.19, .17]], 40), K.mat(0x1f2126, { roughness: .55 }), spin, 0, 0, 0); tire.rotation.z = Math.PI / 2;
      [-1, 1].forEach(s => { const band = E.mesh(new T.TorusGeometry(.245, .008, 6, 40), K.mat(0xffd23f, { roughness: .4 }), spin, s * .172, 0, 0); band.rotation.y = Math.PI / 2; });
      const rim = E.mesh(new T.CylinderGeometry(.19, .19, .3, 32, 1, true), K.metal(0xd9dde2), spin, 0, 0, 0); rim.rotation.z = Math.PI / 2; rim.material.side = T.DoubleSide;
      E.mesh(new T.CylinderGeometry(.05, .05, .08, 16), K.metal(0xffc21a), spin, .12, 0, 0).rotation.z = Math.PI / 2;
      for (let i = 0; i < 5; i++) { const a = new T.Group(); a.rotation.x = i * Math.PI * 2 / 5; spin.add(a); E.mesh(new T.BoxGeometry(.03, .15, .035), K.metal(0xd9dde2), a, .125, .1, 0); }
      const tx = K.decal('SLICK', .2, .06, '#1f2126', '#ffd23f'); tx.position.set(.176, 0, .23); tx.rotation.y = Math.PI / 2; spin.add(tx);
      g.userData.r = .31;
    }
    return g;
  }
  function brakeDisc(big) { // disc (spins) + caliper (fixed); faces +x
    const g = new T.Group(), sp = new T.Group(); g.add(sp); g.userData.spin = sp;
    const r = big ? .17 : .11, hot = K.metal(0xa9b0b8, { roughness: .35 });
    if (!big) { const d = E.mesh(new T.CylinderGeometry(r, r, .02, 28), hot, sp, 0, 0, 0); d.rotation.z = Math.PI / 2; g.userData.glow = [d.material]; }
    else {
      const mats = []; [-.022, .022].forEach(x => { const m2 = hot.clone(); mats.push(m2); const d = E.mesh(new T.RingGeometry(.045, r, 40), m2, sp, x, 0, 0); d.rotation.y = Math.PI / 2; d.material.side = T.DoubleSide; });
      for (let i = 0; i < 18; i++) { const a = new T.Group(); a.rotation.x = i * Math.PI * 2 / 18; sp.add(a); E.mesh(new T.BoxGeometry(.04, .11, .012), K.metal(0x7e858d), a, 0, .11, 0); }   // the vanes (air channels)
      for (let i = 0; i < 12; i++) { const a = i * Math.PI * 2 / 12; E.mesh(new T.CylinderGeometry(.008, .008, .006, 8), K.mat(0x22252b), sp, .026, Math.cos(a) * .13, Math.sin(a) * .13).rotation.z = Math.PI / 2; }
      E.mesh(new T.CylinderGeometry(.055, .055, .07, 18), K.metal(0xffc21a), sp, 0, 0, 0).rotation.z = Math.PI / 2;
      g.userData.glow = mats;
    }
    const cal = E.mesh(new T.RoundedBoxGeometry(.09, big ? .12 : .08, big ? .17 : .1, 2, .02), K.gloss(0xe5322d), g, 0, r - .02, -r * .55);
    const cd = K.decal('J', .05, .05, '#e5322d', '#ffffff'); cd.position.set(.047, r - .02, -r * .55); cd.rotation.y = Math.PI / 2; g.add(cd);
    return g;
  }
  function car() {
    const g = new T.Group(); S.carBody = g;
    const red = K.gloss(0xe5322d), node = K.metal(0xc8ced4), blk = K.mat(0x22252b, { roughness: .6 });
    // ---- space frame (stage 1+)
    const F = S.frame = new T.Group(); g.add(F); S.frameTubes = [];
    const P = { // frame nodes
      a: [-.42, .2, -1.25], b: [.42, .2, -1.25], c: [-.45, .2, -.4], d: [.45, .2, -.4], e: [-.38, .2, .55], f: [.38, .2, .55], g: [-.2, .2, 1.55], h: [.2, .2, 1.55],
      A: [-.36, .62, -1.15], B: [.36, .62, -1.15], C: [-.45, .62, -.4], D: [.45, .62, -.4], E: [-.34, .58, .5], F: [.34, .58, .5], G: [-.16, .42, 1.5], H: [.16, .42, 1.5],
      R1: [-.3, 1.25, -.45], R2: [.3, 1.25, -.45] };
    const edges = ['ab', 'cd', 'ef', 'gh', 'ac', 'bd', 'ce', 'df', 'eg', 'fh', 'AB', 'CD', 'EF', 'GH', 'AC', 'BD', 'CE', 'DF', 'EG', 'FH', 'aA', 'bB', 'cC', 'dD', 'eE', 'fF', 'gG', 'hH',
      'aC', 'bD', 'cE', 'dF', 'eG', 'fH', 'Ab', 'CR1', 'DR2', 'R1R2', 'R1A', 'R2B', 'ad', 'cf'];
    edges.forEach((e, i) => { const k = e.length === 2 ? [e[0], e[1]] : e.startsWith('R') ? [e.slice(0, 2), e.slice(2)] : [e[0], e.slice(1)];
      const m = tube(F, P[k[0]], P[k[1]], .028, red); S.frameTubes.push(m); });
    Object.values(P).forEach(p => E.mesh(new T.SphereGeometry(.042, 12, 10), node, F, p[0], p[1], p[2]));
    // seat, wheel, pedals
    E.mesh(new T.RoundedBoxGeometry(.5, .1, .62, 3, .04), blk, F, 0, .26, -.2); const bk = E.mesh(new T.RoundedBoxGeometry(.5, .55, .1, 3, .04), blk, F, 0, .52, -.52); bk.rotation.x = -.2;
    E.mesh(new T.BoxGeometry(.06, .5, .02), K.mat(0x2f7bff), F, -.13, .55, -.46).rotation.x = -.2; E.mesh(new T.BoxGeometry(.06, .5, .02), K.mat(0x2f7bff), F, .13, .55, -.46).rotation.x = -.2; // belts
    S.steer = new T.Group(); S.steer.position.set(0, .66, .38); S.steer.rotation.x = -1.1; F.add(S.steer);
    E.mesh(new T.TorusGeometry(.14, .022, 10, 28), blk, S.steer, 0, 0, 0); E.mesh(new T.CylinderGeometry(.045, .045, .03, 16), K.metal(0xffc21a), S.steer, 0, 0, 0).rotation.x = Math.PI / 2;
    tube(F, [0, .6, .45], [0, .35, .9], .018, node);
    // engine behind the seat
    const en = S.engine = new T.Group(); en.position.set(0, .45, -.95); F.add(en);
    E.mesh(new T.RoundedBoxGeometry(.5, .32, .46, 3, .05), K.metal(0xb8bec6), en, 0, 0, 0);
    E.mesh(new T.RoundedBoxGeometry(.44, .1, .4, 2, .03), K.gloss(0xe5322d), en, 0, .2, 0);
    for (let i = 0; i < 6; i++) E.mesh(new T.BoxGeometry(.54, .018, .36), K.metal(0x7e858d), en, 0, -.12 + i * .045, 0);
    [-.12, 0, .12].forEach(x => { E.mesh(K.lathe([[.05, 0], [.04, .08], [.035, .14], [.06, .2]], 18), K.metal(0xe8c24a), en, x, .25, .05); });     // intake trumpets
    [-.18, .18].forEach(x => { const c = new T.CatmullRomCurve3([V3(x, -.05, -.2), V3(x * 1.2, -.08, -.38), V3(x * 1.3, .02, -.5)]);
      E.mesh(new T.TubeGeometry(c, 16, .035, 10), K.metal(0xd9dde2), en, 0, 0, 0); E.mesh(new T.CylinderGeometry(.045, .04, .06, 12), K.mat(0x2a2a2a), en, x * 1.3, .02, -.52).rotation.x = Math.PI / 2; });
    S.exhaust = V3(0, .47, -1.5);
    // suspension: wishbones + coilover shocks (all stages 1+)
    const yel = K.gloss(0xffc21a);
    [[1.1, .2], [-1.1, -.4]].forEach(q => [-1, 1].forEach(s => { const z = q[0];
      tube(F, [s * .38, .22, z + .12], [s * .74, .22, z], .016, node); tube(F, [s * .38, .22, z - .12], [s * .74, .22, z], .016, node); tube(F, [s * .36, .46, z], [s * .72, .32, z], .016, node);
      const sh = new T.Group(); F.add(sh); sh.position.set(s * .55, .4, z); sh.rotation.z = s * .9;
      E.mesh(new T.CylinderGeometry(.025, .025, .26, 10), K.metal(0xd9dde2), sh, 0, 0, 0);
      const coil = new T.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => V3(Math.cos(i * .63) * .045, -.1 + i * .0034, Math.sin(i * .63) * .045)));
      E.mesh(new T.TubeGeometry(coil, 80, .009, 6), yel, sh, 0, 0, 0); }));
    // ---- body + wings (stage 2+)
    const B = S.body = new T.Group(); g.add(B); const blu = K.gloss(0x1f6fe0), ylw = K.gloss(0xffc21a), car2 = K.gloss(0xffffff);
    const nose = E.mesh(K.lathe([[0, 0], [.07, .04], [.13, .22], [.19, .55], [.25, .95], [.28, 1.25]], 32), blu, B, 0, .34, 1.85); nose.rotation.x = -Math.PI / 2; nose.scale.set(1.15, .7, 1);
    E.mesh(new T.TorusGeometry(.28, .02, 8, 32), ylw, B, 0, .34, .6).scale.set(1.15, .7, 1);
    [-1, 1].forEach(s => { E.mesh(new T.RoundedBoxGeometry(.3, .3, 1.05, 3, .09), blu, B, s * .58, .34, -.4);
      E.mesh(new T.RoundedBoxGeometry(.31, .06, 1.06, 2, .02), ylw, B, s * .58, .3, -.4);
      const nd = new T.Group(); nd.position.set(s * .735, .38, -.35); nd.rotation.y = s * Math.PI / 2; B.add(nd);
      E.mesh(new T.CircleGeometry(.12, 28), car2, nd, 0, 0, 0).userData.noOutline = true; const n7 = K.decal('7', .16, .16, '#ffffff', '#1b1d22'); n7.position.z = .002; nd.add(n7);
      E.mesh(new T.CylinderGeometry(.07, .09, .05, 20, 1, true), K.mat(0x1b1d22), B, s * .58, .38, .14).rotation.x = Math.PI / 2; }); // side pod intakes
    const nn = K.decal('JACOB', .3, .08, '#1f6fe0', '#ffffff'); nn.position.set(0, .56, 1.1); nn.rotation.x = -Math.PI / 2 + .25; B.add(nn);
    // front wing
    S.fwing = new T.Group(); S.fwing.position.set(0, .14, 1.95); B.add(S.fwing);
    const af = (w, chord, thick, mat, par, inv) => { const sh = new T.Shape(); sh.moveTo(-chord / 2, 0); sh.bezierCurveTo(-chord * .4, thick * (inv ? -1 : 1), chord * .1, thick * (inv ? -1.1 : 1.1), chord / 2, 0);
      sh.bezierCurveTo(chord * .1, thick * (inv ? .15 : -.15), -chord * .3, thick * (inv ? .2 : -.2), -chord / 2, 0);
      const geo = new T.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 2, curveSegments: 16 }); geo.translate(0, 0, -w / 2); geo.rotateY(Math.PI / 2);
      const m = E.mesh(geo, mat, par, 0, 0, 0); return m; };
    af(1.7, .34, .07, ylw, S.fwing, true).rotation.x = Math.PI;      // (rotated so the curved side points down)
    [-.86, .86].forEach(x => E.mesh(new T.RoundedBoxGeometry(.03, .2, .42, 2, .01), blu, S.fwing, x, .06, 0));
    // rear wing on two struts
    S.rwing = new T.Group(); S.rwing.position.set(0, 1.12, -1.5); B.add(S.rwing);
    S.rwFoil = af(1.45, .48, .1, ylw, S.rwing, true); S.rwFoil.rotation.x = Math.PI + .12;
    const ef = K.gloss(0x1f6fe0); [-.74, .74].forEach(x => { E.mesh(new T.RoundedBoxGeometry(.035, .42, .62, 2, .012), ef, S.rwing, x, -.05, 0);
      const d = K.decal('7', .2, .2, '#1f6fe0', '#ffffff'); d.position.set(x + Math.sign(x) * .02, -.05, 0); d.rotation.y = Math.sign(x) * Math.PI / 2; S.rwing.add(d); });
    [-.25, .25].forEach(x => { E.mesh(new T.BoxGeometry(.04, .7, .1), K.mat(0x22252b, { roughness: .5 }), S.rwing, x, -.4, .02); });
    K.bolts(S.rwing, [[-.25, -.05, .07], [.25, -.05, .07], [-.25, -.7, .08], [.25, -.7, .08]], .018);
    // ---- wheels: plastic (stage 1-2) and slicks (3+), discs on the outer face
    S.wheels = []; [[-1, 1.1], [1, 1.1], [-1, -1.1], [1, -1.1]].forEach(q => { const hub = new T.Group(); hub.position.set(q[0] * .86, 0, q[1]); g.add(hub);
      const pw = wheel('plastic'), sw = wheel('slick'); hub.add(pw); hub.add(sw); if (q[0] < 0) { pw.rotation.y = sw.rotation.y = Math.PI; }
      const d0 = brakeDisc(false), d1 = brakeDisc(true); [d0, d1].forEach(d => { hub.add(d); d.position.x = q[0] * .19; if (q[0] < 0) d.rotation.y = Math.PI; });
      S.wheels.push({ hub, pw, sw, d0, d1, side: q[0], front: q[1] > 0 }); });
    // the driver
    S.drv = K.makeJacob(); g.add(S.drv.root);
    return g;
  }
  function build() {
    buildTrack();
    S.car = K.prop(new T.Group()); S.carIn = new T.Group(); S.car.add(S.carIn);
    S.cart = cart(); S.carIn.add(S.cart); car(); S.carIn.add(S.carBody);
    K.outline(S.cart, .012); K.outline(S.frame, .018); K.outline(S.body, .025); S.wheels.forEach(w => { K.outline(w.pw, .015); K.outline(w.sw, .018); K.outline(w.d1, .01); });
    S.drvCart = K.makeJacob(); S.cart.add(S.drvCart.root);
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.07, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
    // down-force arrows
    S.arrows = K.prop(new T.Group()); [-.45, 0, .45].forEach(x => { const a = new T.Group(); a.position.x = x; S.arrows.add(a); const gm = K.mat(0x22b14c, { emissive: 0x0d6a25, emissiveIntensity: .5 });
      E.mesh(new T.CylinderGeometry(.04, .04, .35, 12), gm, a, 0, .25, 0); E.mesh(new T.ConeGeometry(.1, .18, 16), gm, a, 0, 0, 0).rotation.x = Math.PI; }); K.outline(S.arrows, .015);
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.air = Pp(500, { color: 0xffffff, size: .05, opacity: .8 }); S.spark = Pp(250, { color: 0xffa12a, size: .06, opacity: 1, additive: true });
    S.tsmk = Pp(400, { color: 0xeeeeee, size: .9, opacity: .45 }); S.hot = Pp(200, { color: 0xff5a1a, size: .05, opacity: .9, additive: true });
  }
  /* stage + placement */
  function setCar(st, x, z, h, y) {
    S.car.visible = true; S.car.position.set(x, y || 0, z); S.car.rotation.set(0, h || 0, 0); S.carIn.rotation.set(0, 0, 0); S.carIn.position.set(0, 0, 0);
    S.cart.visible = st === 0; S.carBody.visible = st >= 1; S.body.visible = st >= 2; S.frameTubes.forEach(m => m.scale.set(1, 1, 1));
    S.rwing.position.y = 1.12; S.fwing.position.z = 1.95; S.rwing.scale.set(1, 1, 1);
    S.wheels.forEach(w => { w.pw.visible = st <= 2; w.sw.visible = st >= 3; w.d0.visible = st === 3; w.d1.visible = st >= 4; w.hub.position.y = st >= 3 ? .31 : .25; w.sw.scale.set(1, 1, 1); w.sw.position.x = 0; w.d1.position.x = w.side * .19;
      [w.d0, w.d1].forEach(d => d.userData.glow.forEach(m => { m.emissive && m.emissive.setHex(0x000000); m.emissiveIntensity = 0; })); });
    S.carBody.position.y = st >= 3 ? .06 : 0;
    const d = st === 0 ? S.drvCart : S.drv; S.drv.root.visible = st >= 1; S.drvCart.root.visible = st === 0;
    d.root.position.set(0, st === 0 ? .45 : -.08, st === 0 ? -.1 : -.25); d.root.rotation.set(0, 0, 0); d.pose('sit', E.t); d.face('happy', E.t);
    if (st >= 1) { S.drv.aL.sh.rotation.set(-1.2, 0, .2); S.drv.aR.sh.rotation.set(-1.2, 0, -.2); S.drv.aL.el.rotation.x = S.drv.aR.el.rotation.x = -.3; }
  }
  function rollW(dist) { const a = -dist / .25; S.cartW.forEach(w => w.rotation.x = dist / .075); S.wheels.forEach(w => { const r = w.sw.visible ? .31 : .25, ang = dist / r;
    w.pw.userData.spin.rotation.x = ang * (w.side < 0 ? -1 : 1); w.sw.userData.spin.rotation.x = ang * (w.side < 0 ? -1 : 1); w.d0.userData.spin.rotation.x = w.d1.userData.spin.rotation.x = ang * (w.side < 0 ? -1 : 1); }); }
  function onPath(st, d, lift) { const p = path(d); setCar(st, p.x, p.z, p.h, lift); rollW(d); return p; }
  const wp = v => { S.car.updateMatrixWorld(true); return S.carIn.localToWorld(V3(v[0], v[1], v[2])); };
  const camC = (o, o2, t, t2, u, fov) => { const a = wp(E.lerp3(o, o2, u)), b = wp(E.lerp3(t, t2, u)); E.look(a.x, a.y, a.z, b.x, b.y, b.z, fov); };
  function stars(head) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(head.x + Math.cos(a) * .35, head.y + .25 + Math.sin(a * 2) * .04, head.z + Math.sin(a) * .35); m.rotation.y = E.t * 4; }); }
  function blowerAir(k) { const o = wp([0, .45, -1.3]), back = wp([0, .3, -4]).sub(o); S.air.pts.visible = true; S.air.pts.material.size = .05;
    S.air.set(q => { const ph = (q[0] + E.t * 1.6) % 1, a = q[1] * 6.283, r = .1 + ph * .6 * q[2]; return [o.x + back.x * ph * k + Math.cos(a) * r, o.y + back.y * ph * k + Math.sin(a) * r * .5 + .05, o.z + back.z * ph * k + Math.sin(a) * r]; }); }
  function glow(k) { S.wheels.forEach(w => [w.d0, w.d1].forEach(d => d.userData.glow.forEach(m => { m.emissive.setHex(0xff4a10); m.emissiveIntensity = k * 1.6; }))); }
  function tireSmoke(k, rear) { const ps = S.wheels.filter(w => !w.front).map(w => w.hub.localToWorld(V3(0, -.2, 0))); S.tsmk.pts.visible = k > 0; S.tsmk.pts.material.opacity = .45 * k;
    S.tsmk.set(q => { const o = ps[q[3] < .5 ? 0 : 1], ph = (q[0] + E.t * .5) % 1, a = q[1] * 6.283, r = .2 + ph * 1.6 * q[2]; const b = wp([0, 0, -1]).sub(wp([0, 0, 0]));
      return [o.x + Math.cos(a) * r + b.x * ph * 2.5, o.y + ph * 1.4 * q[2] + .1, o.z + Math.sin(a) * r + b.z * ph * 2.5]; }); }

  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }

  const D0 = 4; // where the race-car laps start on the oval
  const beats = [
    [ // 0 Your friend Jacob straps a leaf blower to the back of a shopping cart.
      (E, u, s) => { setCar(0, -1, 9, Math.PI / 2 - .5); const k = E.easeOut(E.cl(u * 1.8, 0, 1)); S.blower.position.set(0, .62 + (1 - k) * .9, -.72 - (1 - k) * .3); S.blower.rotation.z = (1 - k) * .6;
        S.drvCart.root.visible = false; const j = K.jacob(-2.3, 8.0, .9, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.4, 0, .2); j.aL.sh.rotation.set(-1.4, 0, -.2);
        E.move([-4.4, 1.7, 13.0], [-4.1, 1.6, 12.6], [-1.6, .75, 8.6], [-1.6, .8, 8.6], ease(u), 50); },
      // Boom, he has a race car.
      (E, u, s) => { setCar(0, -1, 9, Math.PI / 2 - .5); S.drvCart.face('happy', E.t); S.drvCart.aR.sh.rotation.set(0, 0, 2.6); blowerAir(.6); S.blower.position.x = Math.sin(E.t * 50) * .006;
        E.move([-3.8, .9, 11.6], [-3.5, .9, 11.3], [-1.0, .8, 9.0], [-1.0, .85, 9.0], ease(u), 46); },
      // He hits the first corner... and the cart flips right over.
      (E, u, s) => { const tf = W(0, 'flips') - .15, dd = Math.max(0, E.t - tf), d0 = 4 + s * 4;
        const p = path(Math.min(d0, 4 + (tf - (E.t - s)) * 4)); const vx = Math.cos(p.h), vz = -Math.sin(p.h);
        const slide = dd > 0 ? Math.min(1.1, dd * 2.2 - dd * dd * 1.0) : 0, roll = E.cl(dd * 3.2, 0, Math.PI);
        setCar(0, p.x + Math.sin(p.h) * slide + vx * slide * .6, p.z + Math.cos(p.h) * slide + vz * slide * .6, p.h, (1 - Math.cos(roll)) * .49 + Math.sin(roll) * .45); S.carIn.rotation.z = -roll; rollW(d0);
        S.drvCart.face(dd > 0 ? 'shock' : 'happy', E.t); if (dd > 0) { S.drvCart.pose('panic', E.t); K.dust(V3(S.car.position.x, 0, S.car.position.z), Math.min(1, dd * 2), E.t); if (dd < .5) E.shake = .1; } else blowerAir(.8);
        const pf = path(4 + (tf - (E.t - s)) * 4), cp = S.car.position; E.look(pf.x + 1.2, 2.1, pf.z + 5.6, cp.x, .5, cp.z, 46); },
      // Jacob. Come on, bro.
      (E, u, s) => { setCar(0, 6.0, 10.2, 1.9, .98); S.carIn.rotation.z = Math.PI; S.drvCart.root.visible = false; rollW(E.t * 2);
        const j = K.jacob(4.6, 11.2, .6, 'sit', 'tired', E.t, -.36); j.head.rotation.z = Math.sin(E.t * 3) * .15; stars(V3(4.6, 1.55, 11.2));
        E.move([3.1, 1.25, 14.4], [3.2, 1.2, 14.0], [5.1, .8, 10.6], [5.1, .8, 10.6], ease(u), 44); }
    ],
    [ // 1 So he welds a low, wide cage of steel tubes, all joined in triangles.
      (E, u, s) => { setCar(1, -1, 9.5, Math.PI / 2 + .4); S.body.visible = false; const n = S.frameTubes.length, k = E.cl(u * 1.3, 0, 1) * n;
        S.frameTubes.forEach((m, i) => m.scale.set(1, E.cl(k - i, .001, 1), 1)); S.drv.root.visible = false; S.wheels.forEach(w => w.hub.visible = u > .55);
        const tip = S.frameTubes[Math.min(n - 1, Math.floor(k))]; if (u < .78) { const p = tip.getWorldPosition(V3()); S.spark.pts.visible = true; S.spark.set(q => { const ph = (q[0] + E.t * 2) % 1, a = q[1] * 6.283; return [p.x + Math.cos(a) * ph * .5, p.y + ph * .35 - ph * ph * .7, p.z + Math.sin(a) * ph * .5]; }); }
        const j = K.jacob(-1.6, 11.1, Math.PI - .3, 'stand', 'calm', E.t); j.aR.sh.rotation.set(-1.3, 0, -.1);
        E.move([1.9, 1.9, 12.4], [1.7, 1.8, 12.1], [-1.4, .5, 9.6], [-1.4, .55, 9.6], ease(u), 46); },
      // This is a space frame.
      (E, u, s) => { setCar(1, -1, 9.5, Math.PI / 2 + .4); S.body.visible = false; S.drv.root.visible = false; S.wheels.forEach(w => w.hub.visible = true);
        camC([1.7, 1.75, .9], [1.6, 1.6, .5], [0, .35, -.15], [0, .35, -.2], u, 42); },
      // Now it stays flat in the corners.
      (E, u, s) => { const d = LS + 1 + s * 6.5, p = onPath(1, d); S.body.visible = false; S.drv.face('happy', E.t);
        E.look(XR + 5.6, 2.4, ZC + 5.5, p.x, .5, p.z, 46); }
    ],
    [ // 2 But at top speed, air sneaks under the nose
      (E, u, s) => { const d = 2 + s * 8, p = onPath(1, d); S.body.visible = false; const n0 = wp([0, .12, 3.4]);
        S.air.pts.visible = true; S.air.pts.material.size = .045; S.air.set(q => { const ph = (q[0] + E.t * 1.8) % 1, x = (q[1] - .5) * 1.4, zz = 3 - ph * 5.5, y = .05 + q[2] * .25 + (zz < 1.6 ? .12 * E.ss(1.6, .5, zz) : 0); const v = wp([x, y, zz]); return [v.x, v.y, v.z]; });
        camC([2.3, .45, 2.6], [2.2, .45, 2.4], [0, .35, .6], [0, .35, .5], u, 44); },
      // and lifts the front wheels. It's giving airplane.
      (E, u, s) => { const d = 7 + s * 7, p = onPath(1, d); S.body.visible = false; const lift = E.easeOut(E.cl(s * 1.2, 0, 1)) * .55 + Math.sin(E.t * 9) * .02;
        S.carIn.rotation.x = -lift; S.carIn.position.y = Math.sin(lift) * 1.1; S.drv.pose('panic', E.t); S.drv.face('scared', E.t); S.drv.root.position.set(0, -.08, -.25);
        E.look(p.x - 1.5, 1.1, p.z + 5.6, p.x, .75, p.z, 46); }
    ],
    [ // 3 So he bolts on a wing, flipped upside down, so the air pushes the car into the road.
      (E, u, s) => { setCar(2, -1, 9.5, Math.PI / 2 + .55); S.drv.root.visible = false; const k = E.easeOut(E.cl(u * 1.6, 0, 1)); S.rwing.position.y = 1.12 + (1 - k) * 1.6; S.rwing.rotation.z = (1 - k) * .3;
        const k2 = E.easeOut(E.cl(u * 2.5, 0, 1)); S.fwing.position.z = 1.95 + (1 - k2) * 1.2;
        const j = K.jacob(-3.2, 10.6, Math.PI / 2 + .9, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.6, 0, .2);
        camC([-2.2, 1.9, -3.2], [-2, 1.8, -3], [0, .8, -.6], [0, .8, -.7], u, 46); },
      // This is downforce.
      (E, u, s) => { const d = 4 + s * 3, p = onPath(2, d); S.rwing.updateMatrixWorld(true); const c = S.rwing.localToWorld(V3(0, 0, 0)), dir = wp([0, 0, -1]).sub(wp([0, 0, 0]));
        S.air.pts.visible = true; S.air.pts.material.size = .04; S.air.set(q => { const ph = (q[0] + E.t * 1.2) % 1, zz = .9 - ph * 1.9, x = (q[1] - .5) * 1.3, top = q[2] < .5;
          const y = Math.abs(zz) < .26 ? (top ? .1 + .03 * Math.cos(zz * 6) : -.08 - .05 * Math.cos(zz * 6)) : (zz < -.26 ? (top ? .1 : -.08) + (-.26 - zz) * .7 : (top ? .12 : -.1)); const v = S.rwing.localToWorld(V3(x, y, zz)); return [v.x, v.y, v.z]; });
        S.arrows.visible = true; S.arrows.position.copy(c).add(V3(0, .3 + Math.abs(Math.sin(E.t * 5)) * .08, 0)); S.arrows.rotation.y = p.h;
        camC([1.7, 1.55, -2.4], [1.6, 1.5, -2.3], [0, 1.0, -1.45], [0, 1.0, -1.45], u, 40); },
      // Now the tires stay planted.
      (E, u, s) => { const d = 6 + s * 9, p = onPath(2, d); S.drv.face('happy', E.t);
        camC([2.6, .55, 2.4], [2.6, .55, 2.0], [0, .4, -.2], [0, .4, -.2], u, 44); }
    ],
    [ // 4 But his hard plastic wheels just spin and smoke.
      (E, u, s) => { setCar(2, -1, 9.5, Math.PI / 2); rollW(E.t * 14); S.wheels.filter(w => w.front).forEach(w => { w.pw.userData.spin.rotation.x = 0; }); tireSmoke(Math.min(1, s * 1.5)); S.drv.face('calm', E.t);
        camC([-1.6, .35, -2.0], [-1.5, .35, -1.9], [-.8, .25, -1.1], [-.8, .25, -1.1], u, 46); },
      // Bro thought he cooked.
      (E, u, s) => { setCar(2, -1, 9.5, Math.PI / 2); rollW(E.t * 14); tireSmoke(1); S.drv.face('tired', E.t); S.drv.aL.sh.rotation.set(0, 0, 0);
        E.move([3.6, 1.6, 13.2], [3.2, 1.5, 12.8], [-1.2, .8, 9.5], [-1.2, .8, 9.5], ease(u), 44); }
    ],
    [ // 5 So he fits wide, soft rubber tires with no tread at all.
      (E, u, s) => { setCar(3, -1, 9.5, Math.PI / 2 + .5); S.drv.root.visible = false; S.wheels.forEach((w, i) => { const k = E.easeOut(E.cl(u * 1.8 - i * .15, 0, 1)); w.sw.position.x = w.side * (1 - k) * .9; w.sw.scale.set(.2 + .8 * k, 1, 1); w.d0.visible = false; });
        const j = K.jacob(-3.4, 11.2, Math.PI / 2 + .7, 'stand', 'happy', E.t); j.aL.sh.rotation.set(-1.3, 0, -.2);
        E.move([2.8, 1.4, 12.6], [2.6, 1.3, 12.3], [-.8, .35, 9.6], [-.8, .35, 9.6], ease(u), 44); },
      // These are slicks.
      (E, u, s) => { setCar(3, -1, 9.5, Math.PI / 2); S.wheels.forEach(w => w.d0.visible = false); rollW(E.t * .4); camC([1.95, .5, 1.85], [1.85, .48, 1.75], [.86, .28, 1.1], [.86, .28, 1.1], u, 38); },
      // More rubber touches the road, so they grip.
      (E, u, s) => { const d = 1 + s * s * 2.4, p = onPath(3, d); S.wheels.forEach(w => w.d0.visible = false); S.drv.face('happy', E.t); S.carIn.rotation.x = .04;
        K.dust(wp([0, 0, -1.5]), .6, E.t); camC([2.6, .6, 3.4], [2.4, .6, 3.0], [0, .4, 0], [0, .4, 0], u, 44); }
    ],
    [ // 6 But after a few laps, the brakes get so hot they glow
      (E, u, s) => { const d = LS + 2 + s * 1.2, p = onPath(3, d); const tg = W(6, 'glow') - .3, k = E.cl((E.t - tg) * 1.5, 0, 1); glow(.25 + .75 * k);
        const w = S.wheels[1]; const c = w.hub.localToWorld(V3(.19, 0, 0)); if (k > 0) { S.hot.pts.visible = true; S.hot.set(q => { const ph = (q[0] + E.t * 1.4) % 1, a = q[1] * 6.283; return [c.x + Math.cos(a) * .12 + (q[2] - .5) * .2, c.y + ph * .6, c.z + Math.sin(a) * .12]; }); }
        camC([1.55, .45, 1.65], [1.5, .45, 1.55], [.9, .32, 1.1], [.9, .32, 1.1], u, 34); },
      // and stop working...
      (E, u, s) => { const d = LS + 3 + s * 6, p = onPath(3, d); glow(1); S.drv.pose('panic', E.t); S.drv.face('scared', E.t); S.drv.root.position.set(0, -.08, -.25);
        E.look(XR + 5.4, 3.0, ZC + 10.5, p.x, .5, p.z, 46); },
      // and he slides straight into your neighbor's pool. [chuckles]
      (E, u, s) => { const tp = W(6, 'pool') - .45, a = [9, 9.6], b = [19, -1], k = E.cl(s / Math.max(.3, tp - (E.t - s)), 0, 1), dd = Math.max(0, E.t - tp);
        const x = E.lp(a[0], b[0], k), z = E.lp(a[1], b[1], k), y = k < 1 ? Math.sin(k * Math.PI) * 2.2 * E.ss(.2, .45, k) + .02 : Math.max(-.45, .02 - dd * 1.2);
        setCar(3, x, z, Math.atan2(b[0] - a[0], b[1] - a[1]), y); glow(1); S.carIn.rotation.z = Math.sin(E.t * 2) * .1 * k; rollW(E.t * 10);
        S.drv.pose('panic', E.t); S.drv.face(dd > 0 ? 'shock' : 'scared', E.t); S.drv.root.position.set(0, -.08, -.25);
        if (dd > 0) { K.splash([19, .3, -1], dd, 1.5); if (dd < .6) E.shake = .2 * (1 - dd / .6); }
        E.look(23.8, 3.6, 7.5, E.lp(15, 19, k), .8, E.lp(4, -1, k), 50); }
    ],
    [ // 7 So he adds big discs with air channels inside, so they cool down as they spin.
      (E, u, s) => { setCar(4, -1, 9.5, Math.PI / 2 - .25); const w = S.wheels[1]; w.sw.position.x = 1.3; w.sw.visible = true; const k = E.easeOut(E.cl(u * 1.7, 0, 1));
        w.d1.position.x = .19 + (1 - k) * .9; S.drv.root.visible = false; w.d1.userData.spin.rotation.x = E.t * 1.5;
        const c = w.hub.localToWorld(V3(.19, 0, 0)); if (k > .9) { S.air.pts.visible = true; S.air.pts.material.size = .025; S.air.set(q => { const ph = (q[0] + E.t * 1.2) % 1, a = q[1] * 6.283 + E.t * 1.5, r = .05 + ph * .5; const v = w.hub.localToWorld(V3(.19 + (q[2] - .5) * .03, Math.cos(a) * r, Math.sin(a) * r)); return [v.x, v.y, v.z]; }); }
        camC([1.6, .55, 1.95], [1.5, .52, 1.85], [.98, .31, 1.1], [.98, .31, 1.1], u, 36); },
      // These are ventilated disc brakes.
      (E, u, s) => { setCar(4, -1, 9.5, Math.PI / 2 - .25); const w = S.wheels[1]; w.sw.visible = false; S.drv.root.visible = false; w.d1.userData.spin.rotation.x = E.t * 2;
        S.air.pts.visible = true; S.air.pts.material.size = .02; S.air.set(q => { const ph = (q[0] + E.t * 1.5) % 1, a = q[1] * 6.283 + E.t * 2, r = .06 + ph * .3; const v = w.hub.localToWorld(V3(.19 + (q[2] - .5) * .03, Math.cos(a) * r, Math.sin(a) * r)); return [v.x, v.y, v.z]; });
        camC([1.5, .58, 1.62], [1.46, .56, 1.56], [1.02, .31, 1.1], [1.02, .31, 1.1], u, 34); },
      // No cap, now he stops on a dime.
      (E, u, s) => { const ts = W(7, 'stops') - .2, dt = E.t - ts, d = dt < 0 ? -dt * 9 : -Math.min(.35, dt * 1.2) * 1.4; const dist = 2 - d; const p = onPath(4, dist); rollW(dist);
        S.carIn.rotation.x = dt > 0 ? .07 * Math.exp(-dt * 3) * Math.cos(dt * 9) : 0; S.drv.face(dt > 0 ? 'happy' : 'calm', E.t); if (dt > 0 && dt < 1) K.dust(wp([0, 0, 1]), 1 - dt, E.t);
        E.look(-4.4, .7, 12.9, -5.2, .5, 9, 46); }
    ],
    [ // 8 Great job, Jacob. You built a race car. What should he build next?
      (E, u, s) => { setCar(4, -3, 9, Math.PI / 2 - .35); S.drv.root.visible = false; rollW(0);
        const j = K.jacob(-1.8, 7.4, .3, 'wave', 'happy', E.t); E.move([1.2, 1.4, 13.6], [3.2, 2.8, 15.2], [-1.6, .85, 9.0], [-1.6, .9, 8.8], ease(u), 46); }
    ]
  ];
  const cuts = [['Boom', 'hits', 'Jacob'], ['This', 'Now'], ['and'], ['This', 'Now'], ['Bro'], ['These', 'More'], ['stop', 'slides'], ['These', 'No'], []];
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { K.reset(); S.track.visible = true; [S.air, S.spark, S.tsmk, S.hot].forEach(p => p.pts.visible = false); S.stars.visible = false; S.arrows.visible = false;
    S.blower.position.set(0, .62, -.72); S.blower.rotation.set(0, 0, 0); S.wheels.forEach(w => w.hub.visible = true); return f(E_, u, s, d); }; }));
  const hero = (E_, u, s) => { K.reset(); S.track.visible = true; [S.air, S.spark, S.tsmk, S.hot].forEach(p => p.pts.visible = false); S.stars.visible = false; S.arrows.visible = false; S.wheels.forEach(w => w.hub.visible = true);
    setCar(4, -1, 9, Math.PI / 2 - .6); E.look(2.6, 1.5, 12.4, -1, .5, 9, 40); };
  return { setup, beats, cuts, hero };
})();
