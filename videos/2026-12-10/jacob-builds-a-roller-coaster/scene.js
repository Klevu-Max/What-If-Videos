/* Jacob builds a roller coaster (build format). The coaster runs along +x at z = 4 from a station in the left neighbor's yard,
   up a lift hill, down a drop, over an airtime hill, through a loop (round -> teardrop) that shifts it to z = 1.5,
   then onto a raised brake run that ends just before the fence to the neighbor's pool.
   The track is built from short segments so it can be revealed by x (build-up) and the loop can morph. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const LX = 7, LY = 1.15, LR = 3.6, LZ0 = 4, LZ1 = 1.5, RW = .45;

  function stick(m, a, b, ext) { const v = new T.Vector3().subVectors(b, a), L = v.length() + (ext || 0); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); return m; }
  const basis = (f) => { const l = V(0, 0, 1), u = new T.Vector3().crossVectors(l, f).normalize(), l2 = new T.Vector3().crossVectors(f, u).normalize(); return { f, u, l: l2 }; };

  // ---------- track geometry ----------
  const ptsA = [[-25, .9, 4], [-21, .9, 4], [-19.5, 1.2, 4], [-18, 2.6, 4], [-13.2, 10.4, 4], [-11.9, 11.9, 4], [-10.6, 12.3, 4], [-9.3, 11.8, 4], [-7.4, 8, 4], [-5.7, 3, 4], [-4.2, 1.3, 4],
    [-2.6, 1.7, 4], [-1.2, 4.8, 4], [.2, 6, 4], [1.6, 4.8, 4], [3, 1.6, 4], [4.6, 1.15, 4], [LX, LY, LZ0]];
  const ptsB = [[LX, LY, LZ1], [8.4, 1.3, LZ1], [9.4, 2.2, LZ1], [10.2, 2.6, LZ1], [11.7, 2.6, LZ1]];
  function loopPts(m) { const out = [], n = 72, Hh = 2 * LR * (1 + .18 * m), Wd = LR * (1 + .05 * m), k = .45 * m;
    for (let i = 0; i <= n; i++) { const th = i / n * Math.PI * 2; out.push(V(LX + Wd * Math.sin(th) * (1 + k * Math.cos(th)), LY + Hh * (1 - Math.cos(th)) / 2, E.lp(LZ0, LZ1, E.ss(.15, .85, i / n)))); } return out; }
  function spaced(p, step) { const c = new T.CatmullRomCurve3(p.map(q => V(...q)), false, 'centripetal'); const n = Math.ceil(c.getLength() / step); return c.getSpacedPoints(n); }

  // a run of track built from segments; positions computed by lay()
  function makeRun(n, g, withSupports) {
    const r = { n, rails: [], spine: [], ties: [], sup: [], g };
    for (let i = 0; i < n; i++) { r.rails.push(E.mesh(S.railG, S.railM, g), E.mesh(S.railG, S.railM, g)); r.spine.push(E.mesh(S.spineG, S.spineM, g)); if (i % 2 === 0) r.ties.push(E.mesh(S.tieG, S.tieM, g)); }
    return r;
  }
  function lay(r, P) { // P = points (n+1)
    let ti = 0; r.xs = [];
    for (let i = 0; i < r.n; i++) { const a = P[i], b = P[i + 1], f = new T.Vector3().subVectors(b, a).normalize(), B = basis(f);
      const off = (p, s, d) => p.clone().addScaledVector(B.l, s).addScaledVector(B.u, d);
      stick(r.rails[2 * i], off(a, -RW, 0), off(b, -RW, 0), .06); stick(r.rails[2 * i + 1], off(a, RW, 0), off(b, RW, 0), .06); stick(r.spine[i], off(a, 0, -.42), off(b, 0, -.42), .1);
      r.xs.push(a.x);
      if (i % 2 === 0) { const t = r.ties[ti++]; t.position.copy(off(a, 0, -.2)); t.setRotationFromMatrix(new T.Matrix4().makeBasis(B.f, B.u, B.l)); } }
  }
  function supports(P, g) { const list = [];
    for (let i = 3; i < P.length - 1; i += 5) { const a = P[i], f = new T.Vector3().subVectors(P[i + 1], a).normalize(), B = basis(f); if (B.u.y < .5) continue;
      const top = a.clone().addScaledVector(B.u, -.5); if (top.y < .5) continue;
      const c = stick(E.mesh(S.supG, S.supM, g), V(top.x, 0, top.z), top); const ft = E.mesh(S.footG, S.footM, g, top.x, .1, top.z); list.push({ m: [c, ft], x: top.x }); }
    return list; }

  function cart() {
    const g = K.prop(new T.Group()); const red = K.mat(0xd8342c, { roughness: .35, metalness: .2 }), yel = K.mat(0xffc21a, { roughness: .4 }), dk = K.mat(0x2a2f36, { metalness: .5, roughness: .4 }), chrome = K.mat(0xcfd6dc, { metalness: .9, roughness: .25 });
    E.mesh(new T.BoxGeometry(1.9, .1, .9), dk, g, 0, .27, 0);
    E.mesh(new T.RoundedBoxGeometry(1.7, .5, 1.12, 3, .14), red, g, -.1, .58, 0);
    const nose = E.mesh(new T.SphereGeometry(.56, 24, 16, 0, Math.PI), red, g, .75, .58, 0); nose.rotation.y = Math.PI / 2; nose.scale.set(1, .9, .75);
    E.mesh(new T.BoxGeometry(1.72, .08, 1.14), yel, g, -.1, .52, 0);
    [-1, 1].forEach(s => { E.mesh(new T.CircleGeometry(.07, 16), K.mat(0xfff6d0, { emissive: 0xfff0b0, emissiveIntensity: .9 }), g, 1.16, .66, s * .22).rotation.y = Math.PI / 2;
      const d = K.decal('J1', .36, .22, '#ffc21a', '#1b1d22'); d.position.set(-.2, .62, s * .565); d.rotation.y = s > 0 ? 0 : Math.PI; g.add(d); });
    E.mesh(new T.RoundedBoxGeometry(.25, .7, .9, 2, .08), K.mat(0x1f2a36, { roughness: .7 }), g, -.78, .95, 0);
    S.lap = E.mesh(new T.TorusGeometry(.32, .045, 8, 20, Math.PI), yel, g, .05, .9, 0); S.lap.rotation.set(0, Math.PI / 2, Math.PI / 2 + .3);
    // bogies: road wheel on top of each rail, side wheel outside, upstop wheel underneath
    S.upstop = []; const wG = new T.CylinderGeometry(.11, .11, .08, 18), hubM = yel;
    [.62, -.62].forEach(x => [-1, 1].forEach(s => { const z = s * RW, b = new T.Group(); b.position.set(x, 0, z); g.add(b);
      E.mesh(new T.BoxGeometry(.34, .1, .08), dk, b, 0, .27, s * .17); E.mesh(new T.BoxGeometry(.3, .44, .06), dk, b, 0, .03, s * .2);
      const w1 = E.mesh(wG, dk, b, 0, .18, 0); w1.rotation.x = Math.PI / 2; E.mesh(new T.CylinderGeometry(.05, .05, .09, 10), hubM, w1, 0, 0, 0);
      const w2 = E.mesh(wG, dk, b, 0, 0, s * .19); E.mesh(new T.CylinderGeometry(.05, .05, .09, 10), hubM, w2, 0, 0, 0);
      const ug = new T.Group(); b.add(ug); const w3 = E.mesh(wG, dk, ug, 0, -.18, 0); w3.rotation.x = Math.PI / 2; E.mesh(new T.CylinderGeometry(.05, .05, .09, 10), K.mat(0x2fd06a), w3, 0, 0, 0);
      E.mesh(new T.BoxGeometry(.1, .1, .3), dk, ug, 0, -.18, s * .1); S.upstop.push(ug); }));
    S.fin = E.mesh(new T.BoxGeometry(1.1, .3, .025), K.mat(0xc8763a, { metalness: .85, roughness: .3 }), g, -.05, .05, 0);
    E.mesh(new T.BoxGeometry(.12, .16, .06), dk, g, -.3, .14, 0);
    S.cj = K.makeJacob(); g.add(S.cj.root); S.cj.root.position.set(-.38, .3, 0); S.cj.root.rotation.y = Math.PI / 2;
    K.outline(g, .02); return g;
  }
  function wagonProps() {
    S.ramp = K.prop(new T.Group()); const wood = K.mat(0xb07a45, { roughness: .8 }), wood2 = K.mat(0x9a6a3a, { roughness: .8 }), al = K.mat(0xc9d1d8, { metalness: .8, roughness: .3 });
    const A = V(-4, 2.8, 5.5), Bp = V(5, 0, 5.5), L = A.distanceTo(Bp), ang = Math.atan2(A.y - Bp.y, Bp.x - A.x);
    S.rampG = new T.Group(); S.rampG.position.copy(A); S.rampG.rotation.z = -ang; S.ramp.add(S.rampG); S.rampL = L;
    S.planks = []; for (let i = 0; i < 9; i++) { const p = E.mesh(new T.BoxGeometry(L / 9 - .03, .06, .9), i % 2 ? wood : wood2, S.rampG, (i + .5) * L / 9, 0, 0); S.planks.push(p);
      K.bolts(p, [[-.4, .035, -.35], [-.4, .035, .35], [.4, .035, -.35], [.4, .035, .35]], .02); }
    [-1, 1].forEach(s => E.mesh(new T.BoxGeometry(L, .14, .05), wood2, S.rampG, L / 2, .06, s * .46));
    // A-frame step ladder under the top end
    const lad = new T.Group(); lad.position.set(A.x - .1, 0, A.z); S.ramp.add(lad);
    [-1, 1].forEach(s => [-1, 1].forEach(d => { const m = stick(E.mesh(new T.CylinderGeometry(.035, .035, 1, 8), al, lad), V(d * .7, 0, s * .42), V(d * .08, 2.75, s * .36)); }));
    for (let k = 1; k < 6; k++) { const y = k * .46, x = .7 - (.62 * y / 2.75); E.mesh(new T.BoxGeometry(.12, .04, .84), al, lad, -x, y, 0); }
    E.mesh(new T.BoxGeometry(.4, .06, .9), K.mat(0xd8342c), lad, 0, 2.78, 0);
    K.outline(S.ramp, .02);
    S.wagon = K.prop(new T.Group()); const wr = K.mat(0xd8342c, { roughness: .4, metalness: .2 });
    E.mesh(new T.RoundedBoxGeometry(1.2, .28, .64, 2, .04), wr, S.wagon, 0, .36, 0); E.mesh(new T.BoxGeometry(1.16, .04, .6), K.mat(0x1b1d22), S.wagon, 0, .5, 0);
    E.mesh(new T.BoxGeometry(1.24, .05, .68), K.mat(0xf4f4f0), S.wagon, 0, .5, 0);
    [[-.42, -.34], [.42, -.34], [-.42, .34], [.42, .34]].forEach(q => { const w = E.mesh(new T.CylinderGeometry(.15, .15, .07, 18), K.mat(0x1b1d22), S.wagon, q[0], .15, q[1]); w.rotation.x = Math.PI / 2;
      E.mesh(new T.CylinderGeometry(.07, .07, .08, 12), K.mat(0xf4f4f0), w, 0, 0, 0); });
    stick(E.mesh(new T.CylinderGeometry(.025, .025, 1, 6), K.mat(0x1b1d22), S.wagon), V(.6, .3, 0), V(1.3, .75, 0)); E.mesh(new T.CylinderGeometry(.03, .03, .3, 8), K.mat(0x1b1d22), S.wagon, 1.32, .76, 0).rotation.x = Math.PI / 2;
    const dw = K.decal('JACOB', .6, .16, '#d8342c', '#ffffff'); dw.position.set(0, .37, .325); S.wagon.add(dw);
    S.wj = K.makeJacob(); S.wagon.add(S.wj.root); S.wj.root.position.set(-.25, .12, 0); S.wj.root.rotation.y = Math.PI / 2;
    K.outline(S.wagon, .02);
  }
  function station() {
    const g = S.station = new T.Group(); S.trk.add(g); const wood = K.mat(0xb07a45, { roughness: .8 }), wh = K.mat(0xf4f4f0), rd = K.mat(0xd8342c);
    E.mesh(new T.BoxGeometry(5, .2, 2), wood, g, -23, .8, 5.7); for (let i = 0; i < 4; i++) E.mesh(new T.BoxGeometry(.2, .9, .2), wood, g, -25.2 + i * 1.45, .4, 6.4);
    [[-25.3, 4.9], [-20.7, 4.9], [-25.3, 6.6], [-20.7, 6.6]].forEach(q => E.mesh(new T.CylinderGeometry(.08, .08, 3, 8), wh, g, q[0], 2.3, q[1]));
    const roof = new T.CylinderGeometry(2.1, 2.1, 5.2, 3, 1); roof.rotateZ(Math.PI / 2); E.mesh(roof, rd, g, -23, 4.1, 5.0).scale.set(1, .5, 1);
    const sg = K.decal('JACOB COASTER', 3.6, .55, '#ffc21a', '#1b1d22'); sg.position.set(-23, 3.4, 6.75); g.add(sg);
    for (let i = 0; i < 6; i++) E.mesh(new T.CylinderGeometry(.04, .04, .9, 6), wh, g, -25.2 + i * .9, 1.35, 6.6); E.mesh(new T.BoxGeometry(4.6, .06, .06), wh, g, -23, 1.8, 6.6);
  }
  function brakes() {
    const g = S.brk = new T.Group(); S.trk.add(g); S.mags = [];
    const P = S.sampB; for (let i = 6; i < P.length - 2; i += 2) { const a = P[i], f = new T.Vector3().subVectors(P[i + 1], a).normalize(); if (a.x < 9.9) continue; const B = basis(f);
      const m = new T.Group(); m.position.copy(a.clone().addScaledVector(B.u, -.08)); m.setRotationFromMatrix(new T.Matrix4().makeBasis(B.f, B.u, B.l)); g.add(m);
      [-1, 1].forEach(s => { E.mesh(new T.BoxGeometry(.36, .26, .08), K.mat(0x2a2f36, { metalness: .6 }), m, 0, -.06, s * .07); E.mesh(new T.BoxGeometry(.36, .06, .085), K.mat(s > 0 ? 0xe5322d : 0xcfd6dc, { metalness: .5 }), m, 0, .08, s * .07); });
      S.mags.push(m); }
    S.buffer = E.mesh(new T.BoxGeometry(.3, .7, 1.2), K.mat(0xffc21a), g, 11.85, 2.75, LZ1); const bs = K.decal('STOP', .9, .3, '#1b1d22', '#ffc21a'); bs.position.set(-.16, .05, 0); bs.rotation.y = -Math.PI / 2; S.buffer.add(bs);
  }

  function setup() {
    T = E.THREE; K = E.buildWorld(E); K.yardGroup.children.forEach(c => { if (c.isGroup && ((Math.abs(c.position.x + 24) < .01 && Math.abs(c.position.z - 4) < .01) || (Math.abs(c.position.x + 13) < .01 && Math.abs(c.position.z - 12) < .01))) c.visible = false; });
    S.railG = new T.CylinderGeometry(.07, .07, 1, 8); S.spineG = new T.CylinderGeometry(.17, .17, 1, 12); S.tieG = new T.BoxGeometry(.14, .12, 1.05); S.supG = new T.CylinderGeometry(.16, .16, 1, 10); S.footG = new T.CylinderGeometry(.45, .5, .2, 12);
    S.railM = K.mat(0xffc21a, { roughness: .35, metalness: .3 }); S.spineM = K.mat(0xd8342c, { roughness: .4, metalness: .2 }); S.tieM = K.mat(0x3a4048, { metalness: .5 }); S.supM = K.mat(0xf4f4f0, { roughness: .5 }); S.footM = K.mat(0xa9a59c, { roughness: 1 });
    S.trk = K.prop(new T.Group());
    S.sampA = spaced(ptsA, .5); S.sampB = spaced(ptsB, .5);
    S.runA = makeRun(S.sampA.length - 1, S.trk); lay(S.runA, S.sampA); S.runB = makeRun(S.sampB.length - 1, S.trk); lay(S.runB, S.sampB);
    S.runL = makeRun(72, S.trk); S.morph = -1; setLoop(0);
    S.supA = supports(S.sampA, S.trk).concat(supports(S.sampB, S.trk));
    S.loopLegs = [[LX - 1.3, LZ0 - .6], [LX + 1.3, LZ1 + .6]].map(q => E.mesh(S.supG, S.supM, S.trk));
    station(); brakes();
    // lift chain between the rails (links move along the lift section)
    S.sL0 = sOnA(-19.4); S.sL1 = sOnA(-11.8); S.links = []; for (let i = 0; i < 70; i++) S.links.push(E.mesh(new T.BoxGeometry(.16, .05, .07), K.mat(0x2a2f36, { metalness: .7, roughness: .35 }), S.trk));
    S.gear = new T.Group(); S.trk.add(S.gear); const gp = atS(S.sL0 + .3); S.gear.position.copy(gp.p.clone().addScaledVector(gp.B.u, -.55)); S.gear.rotation.z = Math.atan2(gp.B.f.y, gp.B.f.x);
    E.mesh(new T.CylinderGeometry(.32, .32, .12, 14), K.mat(0x8f99a3, { metalness: .8 }), S.gear, 0, 0, 0).rotation.x = Math.PI / 2;
    for (let k = 0; k < 10; k++) { const t = E.mesh(new T.BoxGeometry(.1, .12, .12), K.mat(0x8f99a3, { metalness: .8 }), S.gear, Math.cos(k * .628) * .36, Math.sin(k * .628) * .36, 0); t.rotation.z = k * .628; }
    E.mesh(new T.RoundedBoxGeometry(.6, .45, .5, 2, .06), K.mat(0x2f6fd6, { metalness: .4 }), S.gear, 0, -.1, -.45);
    K.outline(S.trk, .03);
    S.cart = cart(); wagonProps();
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.07, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
    S.float = K.prop(new T.Group()); E.mesh(new T.TorusGeometry(.75, .28, 14, 30), K.mat(0x35d0a0, { roughness: .35 }), S.float, 0, 0, 0).rotation.x = Math.PI / 2;
    S.nb = E.person({ shirt: 0xe8902a, pants: 0x3b4b6b, hair: 0x9a9a9a, skin: 0xe2b18c }); S.float.add(S.nb.root); S.nb.root.position.set(0, -.55, 0); K.outline(S.float, .02);
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.speed = Pp(200, { color: 0xffffff, size: .06, opacity: .8 }); S.eddy = Pp(160, { color: 0x6fd0ff, size: .05, opacity: .9, additive: true });
  }
  function setLoop(m) { if (Math.abs(m - S.morph) < 1e-4) return; S.morph = m; S.sampL = loopPts(m); lay(S.runL, S.sampL); buildPath();
    if (S.loopLegs) { const bot = S.sampL[0]; stick(S.loopLegs[0], V(LX - 1.3, 0, LZ0 - .6), V(LX - .3, LY - .55, LZ0 - .2)); stick(S.loopLegs[1], V(LX + 1.3, 0, LZ1 + .6), V(LX + .3, LY - .55, LZ1 + .2)); } }
  function buildPath() { const all = S.sampA.concat(S.sampL.slice(1), S.sampB.slice(1)); S.path = all; S.cum = [0];
    for (let i = 1; i < all.length; i++) S.cum.push(S.cum[i - 1] + all[i].distanceTo(all[i - 1]));
    S.sLoop0 = S.cum[S.sampA.length - 1]; S.sLoop1 = S.cum[S.sampA.length - 1 + S.sampL.length - 1]; S.sEnd = S.cum[all.length - 1]; }
  function atS(s) { const c = S.cum, P = S.path; s = E.cl(s, 0, c[c.length - 1] - 1e-3); let lo = 0, hi = c.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (c[mid] <= s) lo = mid; else hi = mid; }
    const k = (s - c[lo]) / (c[hi] - c[lo] || 1), p = P[lo].clone().lerp(P[hi], k), f = new T.Vector3().subVectors(P[hi], P[lo]).normalize(); return { p, B: basis(f) }; }
  function sOnA(x) { for (let i = 0; i < S.sampA.length; i++) if (S.sampA[i].x >= x) return S.cum[i]; return 0; }
  function placeCart(s) { const a = atS(s); S.cart.visible = true; S.cart.position.copy(a.p); S.cart.setRotationFromMatrix(new T.Matrix4().makeBasis(a.B.f, a.B.u, a.B.l)); S.cart.updateMatrixWorld(true); return a; }
  const cl2w = v => S.cart.localToWorld(V(...v));
  function trackOn(x) { // show the track up to x (build-up); x = Infinity shows all
    S.trk.visible = true; [S.runA, S.runB, S.runL].forEach(r => { for (let i = 0; i < r.n; i++) { const v = r.xs[i] < x; r.rails[2 * i].visible = r.rails[2 * i + 1].visible = r.spine[i].visible = v; if (i % 2 === 0) r.ties[i / 2].visible = v; } });
    if (S.runL.xs) { const v = x > LX + LR + 1; for (let i = 0; i < S.runL.n; i++) { S.runL.rails[2 * i].visible = S.runL.rails[2 * i + 1].visible = S.runL.spine[i].visible = v; if (i % 2 === 0) S.runL.ties[i / 2].visible = v; } }
    S.supA.forEach(sp => sp.m.forEach(m => m.visible = sp.x < x)); S.loopLegs.forEach(m => m.visible = x > LX + LR + 1); S.station.visible = x > -20;
  }
  function chain(on, off) { S.links.forEach((l, i) => { l.visible = on; if (!on) return; const L = S.sL1 - S.sL0, s = S.sL0 + ((i * L / 70 + (off || 0)) % L + L) % L, a = atS(s);
    l.position.copy(a.p.clone().addScaledVector(a.B.u, -.12)); l.setRotationFromMatrix(new T.Matrix4().makeBasis(a.B.f, a.B.u, a.B.l)); l.rotation.x += (i % 2) * 1.57; }); S.gear.visible = on; S.gear.children[0].rotation.y = (off || 0) * 3; }
  function handsUp(p, k) { p.pose('sit', E.t); const w = Math.sin(E.t * 6) * .1; p.aL.sh.rotation.set(-2.9 + w, 0, -.35); p.aR.sh.rotation.set(-2.9 - w, 0, .35); p.aL.el.rotation.x = p.aR.el.rotation.x = -.2; }
  function speedLines(a, k) { S.speed.pts.visible = true; S.speed.set(q => { const ph = (q[0] + E.t * 2.5) % 1; const p = a.p.clone().addScaledVector(a.B.f, 3 - ph * 7).addScaledVector(a.B.u, (q[1] - .3) * 2.5).addScaledVector(a.B.l, (q[2] - .5) * 3.5); return [p.x, p.y, p.z]; }); }
  function stars(c) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(c.x + Math.cos(a) * .35, c.y + Math.sin(a * 2) * .04, c.z + Math.sin(a) * .35); m.rotation.y = E.t * 4; }); }
  function rampPos(k) { const p = V(k * S.rampL, .03, 0).applyMatrix4(S.rampG.matrixWorld); return p; }
  function coaster(o) { o = o || {}; trackOn(o.x == null ? Infinity : o.x); setLoop(o.m || 0); chain(!!o.chain, o.off); S.brk.visible = !!o.brakes; S.mags.forEach(m => m.scale.set(1, 1, 1)); S.buffer.visible = !!o.brakes;
    S.cart.visible = false; S.upstop.forEach(u => u.position.y = o.noUp ? -.5 : 0); S.upstop.forEach(u => u.visible = !o.noUp); S.fin.visible = !!o.brakes; S.cj.root.scale.set(1, 1, 1); handsUp(S.cj); S.cj.face('happy', E.t); }

  const beats = [
    [ // 0 Your friend Jacob nails a long wooden ramp to a ladder and rides a wagon down it.
      (E, u, s) => { S.ramp.visible = true; S.ramp.updateMatrixWorld(true); S.planks.forEach((p, i) => { const k = E.easeOut(E.cl(u * 1.4 * 9 - i, 0, 1)); p.visible = k > 0; p.position.y = (1 - k) * .8; });
        S.wagon.visible = true; S.wagon.position.set(-5.3, 0, 7.2); S.wagon.rotation.set(0, -.4, 0); S.wj.root.visible = false; K.jacob(-2.4, 7.4, -1.2, 'stand', 'happy', E.t);
        E.move([4, 2.4, 14], [3.4, 2.6, 13.2], [-.8, 1.3, 6], [-.8, 1.4, 6], ease(u), 48); },
      // Boom, he has a roller coaster.
      (E, u, s) => { S.ramp.visible = true; S.ramp.updateMatrixWorld(true); S.wagon.visible = true; const p = rampPos(.04); S.wagon.position.copy(p); S.wagon.rotation.set(0, 0, S.rampG.rotation.z);
        S.wj.root.visible = true; S.wj.pose('sit', E.t); S.wj.aR.sh.rotation.set(-2.6, 0, .4); S.wj.face('happy', E.t); E.move([-1, 2.2, 8.8], [-1.3, 2.3, 8.3], [-3.6, 3.3, 5.5], [-3.6, 3.4, 5.5], ease(u), 48); },
      // Halfway down, the wagon tips right off the side.
      (E, u, s) => { S.ramp.visible = true; S.ramp.updateMatrixWorld(true); S.wagon.visible = true; S.wj.root.visible = true; const k = Math.min(.5, .04 + s * s * .12), tt = W(0, 'tips') - .25, d = Math.max(0, E.t - tt);
        const p = rampPos(k); S.wagon.position.copy(p); S.wagon.rotation.set(0, 0, S.rampG.rotation.z);
        if (d > 0) { S.wagon.position.x += Math.min(d, .55) * 2.5; S.wagon.position.z += Math.min(d, .55) * 1.6; S.wagon.rotation.x = -Math.min(2.6, d * 3.2); S.wagon.position.y = Math.max(.62 * Math.min(1, d * 3.2 / 2.6), p.y + d * 1.2 - d * d * 5); }
        S.wj.pose(d > 0 ? 'fall' : 'sit', E.t); S.wj.face(d > 0 ? 'shock' : 'happy', E.t); if (d > .4) { S.wj.root.visible = false; const w = S.wagon.position, k2 = Math.min(1, (d - .4) * 2.5); K.jacob(w.x - 1.4 + k2 * .3, w.z + 1.3 + k2 * .9, -.9, k2 < 1 ? 'fall' : 'lie', 'shock', E.t, Math.max(0, (1 - k2) * 1.2)); } if (d > .7) K.dust(V(S.wagon.position.x, .1, S.wagon.position.z - .5), .45, E.t); if (d > .7 && d < 1) E.shake = .15;
        E.look(4.2, 2.6, 13, 1.4, .8, 6.6, 48); },
      // Jacob. Come on, bro.
      (E, u, s) => { S.ramp.visible = true; S.wagon.visible = true; S.wj.root.visible = false; S.wagon.position.set(2.2, .62, 7.8); S.wagon.rotation.set(Math.PI, .4, 0);
        S.wagon.children.forEach(c => { if (c.geometry && c.geometry.type === 'CylinderGeometry' && c.position.y === .15) c.rotation.y = E.t * 4; });
        const j = K.jacob(1.2, 8.4, .4, 'sit', 'tired', E.t, -.36); j.head.rotation.z = Math.sin(E.t * 3) * .15; stars(V(1.2, 1.3, 8.4)); E.move([2.4, 1.3, 11.6], [2.2, 1.25, 11.2], [1.5, .9, 8.2], [1.5, .95, 8.2], ease(u), 42); }
    ],
    [ // 1 So he builds a steel track, and adds extra wheels that grip the rails from underneath.
      (E, u, s) => { coaster({ x: -26 + E.easeOut(E.cl(u * 1.25, 0, 1)) * 40 }); K.jacob(-17, 9, -.5, 'stand', 'happy', E.t); E.move([18, 8, 30], [16, 9.5, 28], [-7, 5, 3], [-7, 5.5, 3], ease(u), 50); },
      // These are upstop wheels.
      (E, u, s) => { coaster({}); placeCart(sOnA(-3.2)); const k = E.easeOut(E.cl(u * 2.2, 0, 1)); S.upstop.forEach(g => { g.visible = true; g.position.y = -.5 * (1 - k); });
        const c = cl2w([.62, -.05, RW]); E.look(c.x + .35, c.y - .2, c.z + 1.4, c.x, c.y - .05, c.z, 44); },
      // Now the cart can't fly off.
      (E, u, s) => { coaster({}); const s0 = sOnA(.2), a = placeCart(s0 - 5 + u * 10); handsUp(S.cj); S.cj.body.position.y = .12 + Math.sin(E.t * 9) * .03; speedLines(a);
        E.look(a.p.x - 2.5, a.p.y + 1.6, a.p.z + 6.5, a.p.x, a.p.y + .6, a.p.z, 50); }
    ],
    [ // 2 But the cart is too slow to get up the first hill.
      (E, u, s) => { coaster({}); const s0 = S.cum[6], sm = S.sL0 + 3.2, v = Math.sin(Math.PI * Math.min(1, u * 1.05)); placeCart(s0 + (sm - s0) * v); S.cj.pose('sit', E.t); S.cj.face(u > .45 ? 'scared' : 'tired', E.t);
        const c = S.cart.position; E.look(c.x + 2, c.y + 2.2, c.z + 8.5, c.x + 1.8, c.y + 1.4, c.z, 48); }
    ],
    [ // 3 So he adds a chain that drags the cart all the way to the top.
      (E, u, s) => { const k = E.cl(u * 2.2, 0, 1); coaster({ chain: true, off: E.t * .9 }); S.links.forEach((l, i) => l.visible = i / 70 < k); const a = placeCart(S.sL0 + E.cl(u * 1.4 - .3, 0, 1) * (S.sL1 - S.sL0 - 1.5));
        S.cj.pose('sit', E.t); S.cj.face('happy', E.t); E.look(-8, 6.5, 19, -15.5, 6.5, 4, 52); },
      // This is a lift hill.
      (E, u, s) => { coaster({ chain: true, off: E.t * .9 }); const sm = S.sL0 + (S.sL1 - S.sL0) * .55 + s * .9, a = placeCart(sm); S.cj.pose('sit', E.t); S.cj.face('happy', E.t);
        const c = cl2w([-.4, -.1, 0]); E.look(c.x - .8, c.y + 1.4, c.z + 2.6, c.x + .2, c.y - .1, c.z, 46); },
      // Then gravity does the rest.
      (E, u, s) => { coaster({ chain: true, off: E.t * .9 }); const sc = sOnA(-10.6), a = placeCart(sc - 1.2 + (sOnA(-4.4) - sc + 1.2) * u * u); handsUp(S.cj); if (u > .3) speedLines(a);
        E.look(-8.2, 14.2, 8.8, -8.6, 7, 4, 56); }
    ],
    [ // 4 [dryly] But at the bottom of the round loop,
      (E, u, s) => { coaster({}); const a = placeCart(S.sLoop0 - 6 + u * 9); handsUp(S.cj); speedLines(a); E.look(LX - 1, 4.8, 20, LX - 1, 4.4, 3, 50); },
      // Jacob gets squished flat into his seat.
      (E, u, s) => { coaster({}); const a = placeCart(S.sLoop0 - 1 + u * 1.6); S.cj.pose('sit', E.t); S.cj.face('pain', E.t); const k = E.easeOut(E.cl(u * 3, 0, 1)); S.cj.root.scale.set(1 + .25 * k, 1 - .38 * k, 1 + .25 * k);
        S.cj.aL.sh.rotation.set(0, 0, -.9 * k); S.cj.aR.sh.rotation.set(0, 0, .9 * k); speedLines(a); E.shake = .06;
        const c = cl2w([1.6, 1.1, .9]), t = cl2w([-.4, .9, 0]); E.look(c.x, c.y, c.z, t.x, t.y, t.z, 50); }
    ],
    [ // 5 So he reshapes it like a teardrop, tight at the top and wider at the bottom.
      (E, u, s) => { const m = E.ease(E.cl(u * 1.4 - .1, 0, 1)); coaster({ m }); K.jacob(LX - 4.5, 6.2, .3, 'stand', 'happy', E.t); E.look(LX - 2, 4.6, 19, LX, 4.6, 2.8, 50); },
      // This is a clothoid loop.
      (E, u, s) => { coaster({ m: 1 }); const a = placeCart(S.sLoop0 - 3 + u * (S.sLoop1 - S.sLoop0 + 4)); handsUp(S.cj); E.look(LX + 7, 5.5, 15, LX, 4.8, 2.8, 50); },
      // Now the ride is smooth.
      (E, u, s) => { coaster({ m: 1 }); const a = placeCart(S.sLoop0 + (S.sLoop1 - S.sLoop0) * (.3 + .4 * u)); handsUp(S.cj); speedLines(a);
        const c = cl2w([1.7, 1.2, 1.1]), t = cl2w([-.4, .95, 0]); E.look(c.x, c.y, c.z, t.x, t.y, t.z, 50); }
    ],
    [ // 6 But at the end, the cart won't stop...
      (E, u, s) => { coaster({ m: 1 }); const a = placeCart(S.sLoop1 + (S.sEnd - S.sLoop1 - .6) * Math.min(1, u * 1.1)); S.cj.pose('sit', E.t); S.cj.face(u > .5 ? 'scared' : 'happy', E.t); speedLines(a);
        E.look(a.p.x - 3.5, a.p.y + 1.8, a.p.z - 5.5, a.p.x + 1.5, a.p.y + .4, a.p.z, 50); },
      // and rolls straight into your neighbor's pool. [chuckles]
      (E, u, s) => { coaster({ m: 1 }); const P = K.POOL, tl = W(6, 'pool') - 1.25, d = E.t - tl;
        if (d < 0) placeCart(S.sEnd - .3 + d * 6); else { const e = atS(S.sEnd - .05); S.cart.visible = true; const tt = Math.min(d, 1.25);
          S.cart.position.set(e.p.x + tt * 5.7, Math.max(.05, e.p.y + 1.4 * tt - 2.6 * tt * tt), e.p.z - tt * 1.6); S.cart.rotation.set(0, 0, -Math.min(.5, tt * .5)); if (d > 1.25) { S.cart.position.y = .05 + Math.sin(E.t * 3) * .04; S.cart.rotation.z = -.2; }
          if (d > 1.2) { K.splash([S.cart.position.x, .3, S.cart.position.z], d - 1.2, 1.5); if (d < 1.6) E.shake = .2; } }
        S.cj.pose(d > 0 ? 'panic' : 'sit', E.t); S.cj.face(d > 0 ? 'shock' : 'scared', E.t);
        S.float.visible = true; S.float.position.set(P[0] + 1.6, .35 + (d > 1.3 ? Math.abs(Math.sin(E.t * 4)) * .3 : 0), P[2] - 1.2); S.nb.pose('sit', E.t); S.nb.face(d > 1.2 ? 'shock' : 'happy', E.t);
        E.look(22.5, 4.6, 11.5, 15.5, 1.4, -.2, 52); }
    ],
    [ // 7 So he puts metal fins under the cart and strong magnets along the track.
      (E, u, s) => { coaster({ m: 1, brakes: true }); const a = placeCart(sOnB(10.3)); const k = E.easeOut(E.cl(u * 2, 0, 1)), k2 = E.easeOut(E.cl(u * 2 - .8, 0, 1)); S.fin.scale.set(1, Math.max(.01, k), 1); S.fin.position.y = .2 - .15 * k;
        S.mags.forEach((m, i) => m.scale.setScalar(Math.max(.01, E.easeOut(E.cl(u * 2.4 - .9 - i * .08, 0, 1))))); S.buffer.visible = u > .6; S.cj.pose('sit', E.t); S.cj.face('calm', E.t);
        const c = a.p; E.look(c.x + 1.8, c.y + .9, c.z + 3.6, c.x - .2, c.y - .1, c.z, 46); },
      // These are magnetic brakes.
      (E, u, s) => { coaster({ m: 1, brakes: true }); const a = placeCart(sOnB(10.0) + u * 1.2); const f = cl2w([-.05, .05, 0]); S.eddy.pts.visible = true;
        S.eddy.set(q => { const ang = q[0] * 6.283 + E.t * 5, r = .1 + q[1] * .18; return [f.x + (q[2] - .5) * 1.1, f.y + Math.sin(ang) * r * .6, f.z + Math.cos(ang) * r * .3]; });
        E.look(f.x + 1.1, f.y - .15, f.z + 2.6, f.x, f.y - .05, f.z, 42); },
      // Now it glides to a gentle stop.
      (E, u, s) => { coaster({ m: 1, brakes: true }); const s0 = sOnB(9.2), s1 = sOnB(11.1); placeCart(s0 + (s1 - s0) * (1 - Math.pow(1 - Math.min(1, u * 1.3), 3))); S.cj.pose('sit', E.t); S.cj.aR.sh.rotation.set(-1.2, 0, .3); S.cj.face('happy', E.t);
        E.look(14.5, 4.2, 8.5, 10.3, 2.8, 1.5, 48); }
    ],
    [ // 8 Great job, Jacob. You built a roller coaster.
      (E, u, s) => { coaster({ m: 1, brakes: true }); placeCart(S.cum[7]); S.cj.root.visible = false; K.jacob(-22.2, 6, .3, 'wave', 'happy', E.t, .9);
        E.move([-20.6, 2.6, 10], [8, 12, 33], [-22.4, 2.1, 6], [-6, 5.5, 3], ease(u), 48); }
    ]
  ];
  function sOnB(x) { const off = S.cum[S.sampA.length - 1 + S.sampL.length - 1]; for (let i = 0; i < S.sampB.length; i++) if (S.sampB[i].x >= x) return off + S.cum[S.sampA.length - 1 + S.sampL.length - 1 + i] - off; return S.sEnd; }
  const cuts = [['Boom', 'Halfway', 'Jacob'], ['These', 'Now'], [], ['This', 'Then'], ['Jacob'], ['This', 'Now'], ['and'], ['These', 'Now'], []];
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { K.reset(); [S.speed, S.eddy].forEach(p => p.pts.visible = false); S.stars.visible = false; S.cj.root.visible = true; S.cj.body.position.y = 0;
    S.ramp.visible = false; S.wagon.visible = false; S.planks.forEach(p => { p.visible = true; p.position.y = 0; }); S.fin.scale.set(1, 1, 1); S.fin.position.y = .05; return f(E_, u, s, d); }; }));
  return { setup, beats, cuts };
})();
