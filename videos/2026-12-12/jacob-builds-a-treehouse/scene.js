/* Jacob builds a treehouse (build format). A single-tree platform treehouse in your backyard, next to the neighbor's fence and pool.
   Real reference (Wikipedia "Treehouse attachment bolt", Nelson Treehouse "Hardware highlight: the TAB", Treehouse Supplies "Universal
   Floating Bracket"): a TAB is a big threaded steel bolt with a ~3 in (76 mm) collar ("boss") and a long perch/arm ending in a nut; one
   large bolt wounds the tree less than many small fasteners. A floating bracket (3/8 in steel base plate, UHMW plastic pad, uplift
   arrestor) lets the TAB move horizontally under the beam as the tree sways. Knee braces (4x4 or 4x6) run from a lower bracket on
   the trunk up to the beam, making a triangle. Railings use 2x2 balusters about 4 in apart and ~36 in high.
   Platform here: deck ~3 m above the lawn, 3.6 m x 2.5 m, two 4x12 glulam beams (0.09 x 0.29 m) on two TABs, 2x8 joists at 40 cm,
   5/4x6 decking, trunk ~0.65 m across at the base, ~0.6 m at the beams.
   Stages: 0 old door nailed onto a skinny branch, 1 TABs + beams + joists + deck (rigid), 2 floating brackets, 3 + knee braces,
   4 + railing with balusters. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const TX = 8.8, TZ = -.4, PY = 2.45;          // tree position, TAB height
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 14), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  let M;
  function mats() {
    const bark = E.canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#5f4733'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { const x = E.R2(0, w); c.fillStyle = `rgba(35,24,14,${E.R2(.35, .7)})`; c.beginPath(); c.moveTo(x, 0); for (let y = 0; y <= h; y += 16) c.lineTo(x + Math.sin(y * .05 + i) * 4 + E.R2(-2, 2), y); c.lineTo(x + 3, h); for (let y = h; y >= 0; y -= 16) c.lineTo(x + 3 + Math.sin(y * .05 + i) * 4, y); c.fill(); }
      for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${E.R2(120, 160)},${E.R2(100, 130)},${E.R2(80, 100)},${E.R2(.05, .2)})`; c.fillRect(E.R2(0, w), E.R2(0, h), E.R2(2, 6), E.R2(4, 14)); } });
    bark.wrapS = bark.wrapT = T.RepeatWrapping; bark.repeat.set(3, 3);
    const bump = E.canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#909090'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = E.R2(0, w); c.fillStyle = '#202020'; c.fillRect(x, 0, E.R2(2, 5), h); } });
    bump.wrapS = bump.wrapT = T.RepeatWrapping; bump.repeat.set(3, 3);
    M = {
      bark: new T.MeshStandardMaterial({ map: bark, bumpMap: bump, bumpScale: .04, roughness: .95 }),
      lum: K.real('wood', 0xc49a63, { repeat: [3, .5], dirt: .2 }),           // pressure-treated pine
      lumD: K.real('wood', 0xa97d4c, { repeat: [3, .5], dirt: .25 }),
      deck: K.real('wood', 0xb98b58, { repeat: [4, .3], dirt: .2 }),
      glu: K.real('wood', 0xd2a86e, { repeat: [5, .6] }),                     // glulam beam
      steel: K.real('metal', 0x8b9299, { dirt: .3 }), dark: K.real('metal', 0x2e3237, { dirt: .2 }), galv: K.real('metal', 0xb9c0c6, { dirt: .25 }),
      uhmw: K.real('plastic', 0xf1f1ec), door: K.real('paint', 0x6f8a78, { dirt: .5 }), doorE: K.real('wood', 0x8a6a48, { dirt: .4 }),
      brass: K.metal(0xc9a24a), bag: K.real('fabric', 0x24497a, { repeat: [3, 3] }), bagI: K.real('fabric', 0xc84b2f, { repeat: [3, 3] }),
      rope: K.real('fabric', 0xc8b48a, { repeat: [1, 8] }),
    };
    M.leaf = [0x3f8f37, 0x4a9e3e, 0x357d31, 0x56a845, 0x2f7230].map(c => E.std(c, { roughness: .85, flatShading: true }));
  }

  /* ---------- the hero tree: big oak-like tree with a flared trunk, real limbs and a full crown ---------- */
  function tree() {
    const g = S.tree = K.prop(new T.Group()); g.position.set(TX, 0, TZ);
    E.mesh(K.lathe([[.62, 0], [.46, .25], [.36, .7], [.33, 1.5], [.31, 2.6], [.29, 3.6], [.25, 4.6], [.17, 5.8], [.08, 6.9], [0, 7.2]], 40), M.bark, g, 0, 0, 0);
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + .3; tube(g, [Math.cos(a) * .3, .12, Math.sin(a) * .3], [Math.cos(a) * .75, -.02, Math.sin(a) * .75], .09, M.bark, 10); } // root flare
    const limb = (pts, r0, r1) => { const c = new T.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2]))); const n = 3; for (let i = 0; i < n; i++) {
        const sub = []; for (let k = 0; k <= 8; k++) sub.push(c.getPoint((i + k / 8) / n)); E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(sub), 12, E.lp(r0, r1, (i + .5) / n), 10), M.bark, g, 0, 0, 0); }
      return c.getPoint(1); };
    const tips = [];
    [[0, 4.2, 3.4, 6.8, .15], [1.3, 4.6, 3.0, 7.2, .13], [2.5, 4.0, 3.2, 6.4, .14], [3.8, 4.8, 2.8, 7.6, .12], [5.0, 4.3, 3.3, 6.9, .14], [.6, 5.6, 2.0, 8.2, .1], [3.1, 5.9, 1.8, 8.4, .1]].forEach(q => {
      const a = q[0], y0 = q[1], R = q[2], y1 = q[3]; const tip = limb([[Math.cos(a) * .15, y0, Math.sin(a) * .15], [Math.cos(a) * R * .45, y0 + (y1 - y0) * .55, Math.sin(a) * R * .45], [Math.cos(a) * R, y1, Math.sin(a) * R]], q[4], .04);
      tips.push(tip); tips.push(V3(Math.cos(a) * R * .55, y0 + (y1 - y0) * .7, Math.sin(a) * R * .55));
      tube(g, [Math.cos(a) * R * .6, y0 + (y1 - y0) * .65, Math.sin(a) * R * .6], [Math.cos(a + .6) * R * .9, y1 - .2, Math.sin(a + .6) * R * .9], .035, M.bark, 8); tips.push(V3(Math.cos(a + .6) * R * .9, y1 - .2, Math.sin(a + .6) * R * .9)); });
    S.crown = new T.Group(); g.add(S.crown);
    tips.concat([V3(0, 8.6, 0), V3(.8, 8.0, .6), V3(-.8, 7.8, -.5)]).forEach((p, i) => { for (let k = 0; k < 5; k++) { const m = E.mesh(new T.IcosahedronGeometry(E.R2(.7, 1.25), 1), M.leaf[(i + k) % 5], S.crown, p.x + E.R2(-.8, .8), p.y + E.R2(-.4, .7), p.z + E.R2(-.8, .8)); m.rotation.set(E.R2(0, 3), E.R2(0, 3), 0); } });
    // the skinny branch for stage 0 (sticks out toward -x at 2.2 m) and its stub
    S.skinny = new T.Group(); S.skinny.position.set(-.28, 2.2, .2); g.add(S.skinny); tube(S.skinny, [0, 0, 0], [-.5, .03, 0], .05, M.bark, 10);
    S.snap = new T.Group(); S.snap.position.set(-.5, .03, 0); S.skinny.add(S.snap); tube(S.snap, [0, 0, 0], [-1.7, .15, .05], .04, M.bark, 10); tube(S.snap, [-1.0, .1, 0], [-1.5, .55, .3], .018, M.bark, 6);
    [[-1.6, .2, .05], [-1.5, .6, .3]].forEach(p => { for (let k = 0; k < 2; k++) E.mesh(new T.IcosahedronGeometry(.3, 1), M.leaf[k], S.snap, p[0] + k * .2, p[1] + .1, p[2]); });
    return g;
  }
  /* TAB: boss/collar out of the bark, arm (perch) and K-nut; arm points along local +z */
  function tab(parent, x, y, z, dir) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = dir; parent.add(g);
    E.mesh(new T.CylinderGeometry(.038, .038, .12, 24), M.galv, g, 0, 0, .06).rotation.x = Math.PI / 2;            // boss
    E.mesh(new T.CylinderGeometry(.05, .05, .02, 6), M.galv, g, 0, 0, .12).rotation.x = Math.PI / 2;              // collar flat
    E.mesh(new T.CylinderGeometry(.019, .019, .26, 18), M.galv, g, 0, 0, .25).rotation.x = Math.PI / 2;            // arm
    E.mesh(new T.CylinderGeometry(.032, .032, .035, 6), M.dark, g, 0, 0, .39).rotation.x = Math.PI / 2;            // K-nut
    for (let i = 0; i < 5; i++) E.mesh(new T.TorusGeometry(.019, .003, 4, 14), M.dark, g, 0, 0, .33 + i * .01);    // thread on the end
    return g;
  }
  /* ---------- the platform (in its own group so it can stay put while the tree sways) ---------- */
  function platform() {
    const P = S.plat = K.prop(new T.Group()); P.position.set(TX, PY, TZ);
    const tilt = S.tiltG = new T.Group(); P.add(tilt);           // sag pivot at the trunk
    // beams (glulam 4x12) along x, both sides of the trunk
    S.beams = []; [-1, 1].forEach(s => { const b = box(tilt, 3.6, .29, .09, .01, M.glu, .9, .2, s * .45); S.beams.push(b);
      K.bolts(tilt, [[-.6, .2, s * .497], [2.4, .2, s * .497], [.9, .3, s * .497]], .012); });
    // joists (2x8) across the beams, every 0.4 m, skipping the trunk
    S.joists = []; for (let x = -.85; x <= 2.7; x += .4) { if (Math.abs(x) < .38) continue; const j = box(tilt, .04, .19, 2.5, .005, M.lum, x, .44, 0); S.joists.push(j);
      [-1, 1].forEach(s => { box(tilt, .1, .1, .002, .0, M.galv, x, .39, s * .497); }); }
    [-1, 1].forEach(s => box(tilt, 3.6, .19, .04, .005, M.lumD, .9, .44, s * 1.25));                                   // rim joists
    box(tilt, .04, .19, .5, .005, M.lumD, -.38, .44, 0); box(tilt, .04, .19, .5, .005, M.lumD, .38, .44, 0);            // blocking round the trunk
    // decking boards along x with a gap round the trunk
    S.boards = []; for (let z = -1.2; z <= 1.21; z += .15) { if (Math.abs(z) < .4) { [[-.95, -.42], [.42, 2.75]].forEach(r => { const b = box(tilt, r[1] - r[0], .025, .135, .006, M.deck, (r[0] + r[1]) / 2, .552, z); S.boards.push(b); }); }
      else { const b = box(tilt, 3.7, .025, .135, .006, M.deck, .9, .552, z); S.boards.push(b); } }
    S.boards.forEach(b => b.userData.p0 = b.position.clone());
    for (let i = 0; i < 40; i++) { const x = -.85 + (i % 10) * .4 + (Math.abs(-.85 + (i % 10) * .4) < .38 ? .4 : 0), z = -1.2 + Math.floor(i / 10) * .6 + .02; E.mesh(new T.CylinderGeometry(.005, .005, .004, 6), M.dark, tilt, x, .566, z); } // screw heads
    // floating brackets under each beam on the TAB arm: base plate, white UHMW pad, uplift arrestor strap
    S.brackets = new T.Group(); tilt.add(S.brackets); S.fixed = new T.Group(); tilt.add(S.fixed);
    [-1, 1].forEach(s => { const z = s * .45;
      box(S.brackets, .32, .012, .16, .002, M.dark, 0, .05, z); box(S.brackets, .3, .012, .13, .002, M.uhmw, 0, .038, z);
      [-1, 1].forEach(e => { box(S.brackets, .012, .12, .1, .002, M.dark, e * .07, -.0, z); });
      box(S.brackets, .16, .012, .1, .002, M.dark, 0, -.06, z);
      K.bolts(S.brackets, [[-.13, .06, z - .06], [.13, .06, z - .06], [-.13, .06, z + .06], [.13, .06, z + .06]], .009);
      const dec = K.decal('UHMW', .1, .03, '#f1f1ec', '#2e3237'); dec.position.set(.0, .038, z + s * .066); dec.rotation.y = s > 0 ? 0 : Math.PI; S.brackets.add(dec);
      // rigid version (stage 1): a lag-bolted steel strap
      box(S.fixed, .14, .14, .006, .002, M.steel, 0, .02, z + s * .048); K.bolts(S.fixed, [[-.04, .05, z + s * .052], [.04, .05, z + s * .052], [0, -.02, z + s * .052]], .012); });
    // knee braces (4x4) from a lower trunk bracket up to the beams at x = 1.9
    S.braces = []; [-1, 1].forEach(s => { const g = new T.Group(); tilt.add(g); S.braces.push(g); const a = [.33, -1.35, s * .45], b = [1.95, .05, s * .45];
      tube(g, a, b, .045, M.lumD, 4).rotation.y += Math.PI / 4;
      box(g, .14, .2, .1, .01, M.dark, .3, -1.35, s * .45); K.bolts(g, [[.36, -1.3, s * .505], [.36, -1.4, s * .505]], .012);
      box(g, .12, .012, .14, .002, M.dark, 1.95, .055, s * .45); K.bolts(g, [[1.9, .0, s * .5], [2.0, .0, s * .5]], .01); });
    // railing: 4x4 posts, top and bottom rails, 2x2 balusters about 10 cm on centre (gap at the ladder)
    const R = S.rail = new T.Group(); tilt.add(R);
    const posts = [[-.92, -1.22], [2.72, -1.22], [-.92, 1.22], [2.72, 1.22], [.9, -1.22], [.9, 1.22], [-.92, -.2]];
    posts.forEach(p => box(R, .09, 1.05, .09, .01, M.lumD, p[0], 1.07, p[1]));
    const runs = [[[-.92, -1.22], [2.72, -1.22]], [[-.92, 1.22], [2.72, 1.22]], [[2.72, -1.22], [2.72, 1.22]], [[-.92, -1.22], [-.92, .2]]];
    S.bal = []; const bg = new T.BoxGeometry(.038, .86, .038);
    runs.forEach(r => { const dx = r[1][0] - r[0][0], dz = r[1][1] - r[0][1], L = Math.hypot(dx, dz), ang = -Math.atan2(dz, dx);
      [1.52, .64].forEach(y => { const m = box(R, L, y > 1 ? .04 : .09, y > 1 ? .14 : .04, .006, M.lum, (r[0][0] + r[1][0]) / 2, y + (y > 1 ? .07 : 0), (r[0][1] + r[1][1]) / 2); m.rotation.y = ang; });
      const n = Math.floor(L / .1); for (let i = 1; i < n; i++) { const k = i / n, b = E.mesh(bg, M.lum, R, r[0][0] + dx * k, 1.08, r[0][1] + dz * k); b.rotation.y = ang; S.bal.push(b); } });
    // ladder on the -x side
    const L = S.ladder = new T.Group(); L.position.set(-1.0, 0, .62); tilt.add(L);
    [-.22, .22].forEach(z => tube(L, [-.9, -PY, z], [0, .55, z], .035, M.lumD, 6));
    for (let i = 1; i < 10; i++) { const k = i / 10; tube(L, [-.9 + .9 * k, -PY + (PY + .55) * k, -.22], [-.9 + .9 * k, -PY + (PY + .55) * k, .22], .02, M.lum, 8); }
    // sleeping bag + pillow (beat 6)
    S.bag = new T.Group(); tilt.add(S.bag); box(S.bag, 1.9, .14, .75, .06, M.bag, 1.6, .64, -.2); box(S.bag, .5, .1, .6, .04, M.bagI, .7, .68, -.2);
    // TABs (fixed to the tree, so they sway with it)
    S.tabs = [tab(S.tree, 0, PY, .26, 0), tab(S.tree, 0, PY, -.26, Math.PI)]; S.tabs2 = [tab(S.tree, .26, PY - 1.35, .45, 0), tab(S.tree, .26, PY - 1.35, -.45, Math.PI)];
    S.tabs2.forEach(t => t.scale.setScalar(.8));
    K.prop(S.tree);
  }
  /* stage 0: an old panel door nailed on the skinny branch */
  function door() {
    const d = S.door = new T.Group(); S.snap.add(d); d.position.set(-.9, .07, 0);
    box(d, 2.0, .04, .8, .008, M.door, 0, 0, 0);
    [[-.5, -.2], [-.5, .2], [.45, -.2], [.45, .2]].forEach(q => box(d, .7, .012, .26, .004, M.doorE, q[0], .024, q[1]));
    E.mesh(new T.SphereGeometry(.03, 14, 10), M.brass, d, .1, .03, .35); box(d, .02, .045, .1, .003, M.brass, .1, .0, .4);
    [-.8, -.3, .3, .8].forEach(x => E.mesh(new T.CylinderGeometry(.006, .006, .005, 8), M.dark, d, x, .022, 0));
  }

  function build() {
    mats(); tree(); platform(); door();
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.chips = Pp(200, { color: 0xd8b27a, size: .05, opacity: 1 }); S.wind = Pp(300, { color: 0xffffff, size: .05, opacity: .7 }); S.leafP = Pp(200, { color: 0x4f9a3a, size: .08, opacity: 1 });
    S.zz = K.prop(new T.Group()); [0, 1, 2].forEach(i => { const z = K.decal('Z', .18 - i * .03, .18 - i * .03, '#ffffff', '#3a5fd0'); z.position.set(i * .15, i * .22, 0); S.zz.add(z); });
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.06, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
  }
  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }

  /* ---------- stage control ---------- */
  function setT(st, o) {
    o = o || {}; S.tree.visible = true; S.tree.rotation.set(0, 0, o.sway || 0); S.plat.visible = st >= 1; S.plat.rotation.set(0, 0, 0); S.tiltG.rotation.set(0, 0, 0); S.tiltG.position.set(0, 0, 0);
    S.skinny.visible = st === 0; S.snap.rotation.set(0, 0, 0); S.door.visible = st === 0;
    S.tabs.forEach(t => t.visible = st >= 1); S.tabs2.forEach(t => t.visible = st >= 3); S.brackets.visible = st >= 2; S.fixed.visible = st === 1;
    S.braces.forEach(b => { b.visible = st >= 3; b.scale.set(1, 1, 1); }); S.rail.visible = st >= 4; S.ladder.visible = st >= 1; S.bag.visible = !!o.bag;
    S.bal.forEach(b => b.scale.set(1, 1, 1)); S.boards.forEach(b => { b.position.copy(b.userData.p0); b.rotation.set(0, 0, 0); }); S.beams.forEach(b => b.rotation.set(0, 0, 0));
  }
  const deckY = PY + .565;
  function onDeck(x, z, ry, pose, face, y) { return K.jacob(TX + x, TZ + z, ry, pose, face, E.t, deckY + (y || 0)); }
  function stars(h) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(h.x + Math.cos(a) * .3, h.y + .22 + Math.sin(a * 2) * .04, h.z + Math.sin(a) * .3); m.rotation.y = E.t * 4; }); }
  function windLines(k) { S.wind.pts.visible = true; S.wind.set(q => { const ph = (q[0] + E.t * .9) % 1; return [TX - 8 + ph * 16, .8 + q[1] * 6, TZ - 3 + q[2] * 6]; }); S.wind.pts.material.opacity = .6 * k; }
  function leaves(k) { S.leafP.pts.visible = true; S.leafP.set(q => { const ph = (q[0] + E.t * .3) % 1; return [TX - 2 + q[1] * 4 + ph * 4, 7 - ph * 6.5 + Math.sin(E.t * 3 + q[2] * 9) * .2, TZ - 2 + q[2] * 4]; }); }
  const camW = (a, b, ta, tb, u, f) => E.move([TX + a[0], a[1], TZ + a[2]], [TX + b[0], b[1], TZ + b[2]], [TX + ta[0], ta[1], TZ + ta[2]], [TX + tb[0], tb[1], TZ + tb[2]], ease(u), f);

  const beats = [
    [ // 0 Your friend Jacob nails an old door flat onto one skinny branch.
      (E, u, s) => { setT(0); const j = onDeck(-1.4, .9, Math.PI * .85, 'stand', 'happy', -deckY); j.aR.sh.rotation.set(-2.2, 0, .1); j.aR.el.rotation.x = -.4 - Math.abs(Math.sin(E.t * 9)) * .6;
        const n = Math.floor(E.t * 3) % 2; if (n) { S.chips.pts.visible = true; const p = V3(TX - 1.2, 2.3, TZ + .2); S.chips.set(q => { const ph = (q[0] + E.t * 3) % 1; return [p.x + (q[1] - .5) * ph * .6, p.y + ph * .3 - ph * ph * .8, p.z + (q[2] - .5) * ph * .6]; }); }
        camW([-3.9, 3.6, 4.6], [-3.6, 3.5, 4.3], [-1.4, 2.0, .3], [-1.4, 2.0, .3], u, 44); },
      // Boom, he has a treehouse.
      (E, u, s) => { setT(0); const j = K.jacob(TX - 1.5, TZ + .3, Math.PI * .25, 'stand', 'happy', E.t, 2.32); j.aR.sh.rotation.set(0, 0, -2.6); j.aL.sh.rotation.set(0, 0, 2.6);
        camW([-4.6, 3.8, 5.0], [-4.3, 3.7, 4.7], [-1.4, 3.1, .2], [-1.4, 3.1, .2], u, 46); },
      // He climbs on... and the branch snaps right off.
      (E, u, s) => { setT(0); const ts = W(0, 'snaps') - .1, d = Math.max(0, E.t - ts); const k = E.cl(d * 2.2, 0, 1);
        S.snap.rotation.z = k * 1.2; const fall = d > .3 ? Math.min(2.3, (d - .3) * (d - .3) * 9.8 / 2) : 0; S.snap.position.y = .03 - fall * .7;
        const j = K.jacob(TX - 1.5, TZ + .3, Math.PI * .25, d > 0 ? 'panic' : 'stand', d > 0 ? 'shock' : 'happy', E.t, Math.max(0, 2.32 - fall - k * .2)); if (d < .3) S.chips.pts.visible = false;
        if (d > 0 && d < .4) { S.chips.pts.visible = true; const p = V3(TX - .8, 2.25, TZ + .2); S.chips.set(q => { const ph = (q[0] + d * 2) % 1; return [p.x + (q[1] - .5) * ph, p.y + ph * .4 - ph * ph, p.z + (q[2] - .5) * ph]; }); E.shake = .05; }
        if (fall >= 2.3 && d < 1.3) { K.dust(V3(TX - 1.6, 0, TZ + .3), 1, E.t); E.shake = .1; }
        camW([-4.6, 2.8, 5.6], [-4.8, 2.7, 5.8], [-1.3, 1.5, .2], [-1.3, 1.4, .2], u, 48); },
      // Jacob. Come on, bro.
      (E, u, s) => { setT(0); S.snap.visible = false; S.skinny.visible = true; const j = K.jacob(TX - 1.6, TZ + .5, .6, 'sit', 'tired', E.t, -.36); j.head.rotation.z = Math.sin(E.t * 3) * .12;
        stars(K.j.head.getWorldPosition(V3())); const dd = new T.Group(); S.door.visible = false;
        camW([-3.4, 1.2, 3.4], [-3.2, 1.15, 3.2], [-1.6, .8, .5], [-1.6, .8, .5], u, 40); }
    ],
    [ // 1 So he screws one huge steel bolt deep into the trunk, with a thick collar to carry the beam.
      (E, u, s) => { setT(1); S.plat.visible = false; const k = E.easeOut(E.cl(u * 1.4, 0, 1)); S.tabs.forEach(t => { t.visible = true; t.position.z = Math.sign(t.position.z) * (.26 + (1 - k) * .35); t.rotation.z = u * 20; });
        const j = K.jacob(TX - .45, TZ + .85, Math.PI / 2 + .5, 'stand', 'calm', E.t); j.aL.sh.rotation.set(-2.6, 0, -.1); j.aL.el.rotation.x = -.2; S.ladder.visible = false;
        camW([1.5, PY - .2, 3.0], [1.35, PY - .2, 2.7], [-.1, PY - .4, .3], [-.1, PY - .4, .3], u, 42); },
      // This is a treehouse attachment bolt.
      (E, u, s) => { setT(1); S.plat.visible = false; camW([.75, PY + .2, 1.05], [.68, PY + .18, .95], [0, PY, .4], [0, PY, .4], u, 34); },
      // One big hole hurts the tree less than lots of nails.
      (E, u, s) => { setT(1); const k = E.easeOut(E.cl(u * 1.5, 0, 1)); S.plat.position.y = PY + (1 - k) * 2.2; S.plat.visible = true;
        const j = onDeck(1.6, -.3, -Math.PI / 2, 'stand', 'happy'); j.root.position.y = deckY + (1 - k) * 2.2;
        camW([-2.4, 3.4, 7.6], [-2.2, 3.3, 7.2], [.8, 2.7, 0], [.8, 2.7, 0], u, 46); }
    ],
    [ // 2 But when the wind blows, the tree sways, and the stiff floor starts ripping apart.
      (E, u, s) => { const sw = Math.sin(E.t * 2.2) * .045 * E.cl(s * .6, 0, 1); setT(1, { sway: sw }); S.plat.rotation.z = sw; S.plat.position.set(TX - Math.sin(sw) * PY, PY * Math.cos(sw), TZ);
        windLines(1); leaves(1); const tr = W(2, 'ripping') - .3, d = Math.max(0, E.t - tr);
        S.boards.forEach((b, i) => { if (i % 3 === 1 && d > 0) { const r = E.cl(d * 1.5 - (i % 5) * .1, 0, 1); b.position.y = b.userData.p0.y + r * .12; b.rotation.z = r * .25 * (i % 2 ? 1 : -1); b.rotation.x = r * .15; } });
        if (d > 0) { S.beams[1].rotation.z = Math.min(.05, d * .04); S.chips.pts.visible = true; const p = V3(TX + .9, PY + .5, TZ); S.chips.set(q => { const ph = (q[0] + E.t * 1.5) % 1; return [p.x + (q[1] - .5) * 3, p.y + ph * .6 - ph * ph, p.z + (q[2] - .5) * 2.4]; }); }
        const j = onDeck(1.5, 0, -Math.PI / 2 - .4, d > 0 ? 'panic' : 'stand', d > 0 ? 'scared' : 'calm'); j.root.position.x += Math.sin(sw) * 0;
        camW([-2.6, 5.0, 8.0], [-2.4, 5.1, 7.6], [.9, 3.0, 0], [.9, 3.0, 0], u, 46); },
      // This is not it.
      (E, u, s) => { setT(1); S.boards.forEach((b, i) => { if (i % 3 === 1) { b.position.y = b.userData.p0.y + .12; b.rotation.z = .25 * (i % 2 ? 1 : -1); b.rotation.x = .15; } });
        const j = onDeck(1.5, 0, .8, 'stand', 'tired'); j.aL.sh.rotation.set(0, 0, .3); const h = K.j.head.getWorldPosition(V3());
        E.move([h.x + 1.4, h.y + .1, h.z + 1.3], [h.x + 1.3, h.y + .1, h.z + 1.2], [h.x, h.y - .15, h.z], [h.x, h.y - .15, h.z], ease(u), 38); }
    ],
    [ // 3 So he rests the beam on a bracket with a slippery pad, so the bolt can slide when the tree sways.
      (E, u, s) => { setT(2); const k = E.easeOut(E.cl(u * 1.6, 0, 1)); S.brackets.position.y = -(1 - k) * .5; S.brackets.children.forEach(c => c.visible = k > .02);
        camW([.85, PY - .1, 1.25], [.8, PY - .08, 1.15], [0, PY + .05, .45], [0, PY + .05, .45], u, 34); },
      // This is a floating bracket.
      (E, u, s) => { const sw = Math.sin(E.t * 2.2) * .03; setT(2, { sway: sw }); windLines(.6);
        camW([.62, PY - .02, 1.0], [.58, PY - .02, .95], [0, PY + .03, .45], [0, PY + .03, .45], u, 30); },
      // Now the tree moves and the floor stays put.
      (E, u, s) => { const sw = Math.sin(E.t * 2.2) * .045; setT(2, { sway: sw }); windLines(1); leaves(1);
        const j = onDeck(1.6, -.2, -Math.PI / 2 - .3, 'stand', 'happy'); camW([-2.6, 5.0, 8.0], [-2.4, 5.1, 7.6], [.9, 3.0, 0], [.9, 3.0, 0], u, 46); }
    ],
    [ // 4 But the far edge of the floor sags and wobbles.
      (E, u, s) => { setT(2); const k = E.easeOut(E.cl(s * .9, 0, 1)), wob = Math.sin(E.t * 9) * .012 * k; S.tiltG.rotation.z = -(.07 * k + wob);
        const j = onDeck(2.3, 0, -Math.PI / 2, 'stand', 'scared'); S.plat.updateMatrixWorld(true); const p = S.tiltG.localToWorld(V3(2.3, .565, 0)); j.root.position.y = p.y - TZ * 0 + Math.abs(Math.sin(E.t * 4.5)) * .25 * k; j.root.position.x = p.x;
        camW([1.0, 1.6, 6.8], [1.2, 1.7, 6.4], [1.4, 2.6, 0], [1.4, 2.6, 0], u, 48); },
      // Lowkey a trampoline.
      (E, u, s) => { setT(2); const wob = Math.sin(E.t * 9) * .02; S.tiltG.rotation.z = -(.07 + wob); const j = onDeck(2.3, 0, -Math.PI / 2 + .6, 'panic', 'shock');
        S.plat.updateMatrixWorld(true); const p = S.tiltG.localToWorld(V3(2.3, .565, 0)); j.root.position.set(p.x, p.y + Math.abs(Math.sin(E.t * 5)) * .5, p.z);
        camW([2.9, 2.7, 5.0], [2.7, 2.8, 4.7], [2.2, 3.3, 0], [2.2, 3.35, 0], u, 44); }
    ],
    [ // 5 So he adds angled beams from the trunk out to the edge, making strong triangles.
      (E, u, s) => { setT(3); S.braces.forEach((b, i) => { const k = E.easeOut(E.cl(u * 1.6 - i * .2, 0, 1)); b.position.y = -(1 - k) * 1.5; b.visible = k > .02; }); S.tabs2.forEach(t => t.visible = true);
        const j = K.jacob(TX + 2.4, TZ + 2.2, .2, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.9, 0, .2);
        camW([3.0, 1.2, 5.6], [2.8, 1.3, 5.3], [.9, 1.9, 0], [.9, 2.0, 0], u, 46); },
      // These are knee braces.
      (E, u, s) => { setT(3); camW([2.2, 1.3, 2.4], [2.05, 1.32, 2.25], [1.05, 1.8, .45], [1.05, 1.8, .45], u, 40); },
      // Now it's rock solid.
      (E, u, s) => { setT(3); const j = onDeck(2.3, 0, -Math.PI / 2 + .8, 'stand', 'happy', Math.abs(Math.sin(E.t * 5)) * .25); j.aR.sh.rotation.set(0, 0, -2.4); j.aL.sh.rotation.set(0, 0, 2.4);
        camW([1.0, 1.6, 6.8], [1.2, 1.7, 6.4], [1.4, 2.6, 0], [1.4, 2.7, 0], u, 48); }
    ],
    [ // 6 But there are no walls, so he rolls off the edge in his sleep... right into your neighbor's pool.
      (E, u, s) => { setT(3, { bag: true }); const tr = W(6, 'rolls') - .2, tp = W(6, 'pool') - .15, d = Math.max(0, E.t - tr), k = E.cl(d / Math.max(.5, tp - tr), 0, 1);
        let x = 1.6 + k * 1.4, y = deckY + .14, z = -.2; const j = K.jacob(0, 0, 0, 'lie', 'sleepy', E.t); j.root.rotation.set(0, Math.PI / 2, 0);
        if (k > 0) { const kk = E.cl((k - .25) / .75, 0, 1); x = 1.6 + 1.2 * E.cl(k * 4, 0, 1) + kk * (17.0 - TX - 2.8); y = (deckY + .14) * (1 - kk) + .1 * kk + Math.sin(kk * Math.PI) * 1.6; j.root.rotation.x = -k * 7; j.face(kk > .1 ? 'shock' : 'sleepy', E.t); if (kk > .1) j.pose('panic', E.t); }
        j.root.position.set(TX + x, y, TZ + z); if (E.t > tp) { K.splash([17.0, .3, TZ], E.t - tp, 1.5); j.root.position.set(17.0, Math.max(-.6, .2 - (E.t - tp) * 1.5), TZ); if (E.t - tp < .4) E.shake = .1; }
        if (k === 0) { S.zz.visible = true; S.zz.position.set(TX + 1.6, deckY + 1.2 + Math.sin(E.t * 2) * .05, TZ - .2); S.zz.lookAt(E.cam.position); }
        E.move([TX + 2.0, 4.6, TZ + 9.6], [TX + 2.6, 4.4, TZ + 9.4], [TX + 1.9, 2.8, TZ], [TX + 4.6, 1.6, TZ], ease(u), 50); }
    ],
    [ // 7 So he adds a railing with posts set close together, so nobody slips through.
      (E, u, s) => { setT(4); const n = S.bal.length; S.bal.forEach((b, i) => { const k = E.easeOut(E.cl(u * 1.5 * n / n - i / n * .8, 0, 1) * 1.0); b.scale.set(1, Math.max(.001, k), 1); });
        const kr = E.easeOut(E.cl(u * 2, 0, 1)); S.rail.position.y = -(1 - kr) * .6;
        const j = onDeck(1.0, .6, -Math.PI / 2 - .3, 'stand', 'happy'); j.aR.sh.rotation.set(-1.5, 0, .2);
        camW([-2.4, 3.6, 6.8], [-2.2, 3.7, 6.4], [1.0, 3.1, 0], [1.0, 3.2, 0], u, 46); },
      // These are balusters.
      (E, u, s) => { setT(4); camW([1.9, PY + 1.15, 2.75], [1.8, PY + 1.12, 2.6], [1.1, PY + 1.05, 1.22], [1.0, PY + 1.05, 1.22], u, 38); },
      // No cap, it's a penthouse.
      (E, u, s) => { setT(4); const j = onDeck(1.8, .2, .74, 'stand', 'happy'); j.aL.sh.rotation.set(-.4, 0, 1.1); j.aR.sh.rotation.set(-.4, 0, -1.1); j.aL.el.rotation.x = j.aR.el.rotation.x = -2.0;
        const h = K.j.head.getWorldPosition(V3()); E.move([h.x + 2.0, h.y + .2, h.z + 2.2], [h.x + 1.8, h.y + .15, h.z + 2.0], [h.x, h.y - .35, h.z], [h.x, h.y - .35, h.z], ease(u), 40); }
    ],
    [ // 8 Great job, Jacob. You built a treehouse. What should he build next?
      (E, u, s) => { setT(4); const j = onDeck(1.9, .3, -.2, 'wave', 'happy'); camW([-1.6, 3.4, 8.4], [-2.4, 4.0, 9.4], [.9, 3.4, 0], [.9, 3.6, 0], u, 46); }
    ]
  ];
  const cuts = [['Boom', 'climbs', 'Jacob'], ['This', 'One'], ['This'], ['This', 'Now'], ['Lowkey'], ['These', 'Now'], [], ['These', 'No'], []];
  const pre = () => { K.reset(); [S.chips, S.wind, S.leafP].forEach(p => p.pts.visible = false); S.zz.visible = false; S.stars.visible = false; S.plat.position.set(TX, PY, TZ);
    S.brackets.position.y = 0; S.brackets.children.forEach(c => c.visible = true); S.braces.forEach(b => { b.position.y = 0; }); S.rail.position.y = 0; S.snap.position.set(-.5, .03, 0); S.snap.visible = true;
    S.tabs.forEach(t => { t.position.z = Math.sign(t.position.z) * .26; t.rotation.z = 0; }); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setT(4); const j = onDeck(1.9, .3, -.2, 'stand', 'happy'); camW([-2.4, 2.6, 7.4], [-2.4, 2.6, 7.4], [.9, 3.0, 0], [.9, 3.0, 0], 0, 46); },
    (E_, u, s) => { pre(); setT(4); camW([2.2, 1.3, 2.4], [2.2, 1.3, 2.4], [.8, 2.0, .3], [.8, 2.0, .3], 0, 44); },
    (E_, u, s) => { pre(); setT(4); camW([.62, PY - .02, 1.0], [.62, PY - .02, 1.0], [0, PY + .03, .45], [0, PY + .03, .45], 0, 30); },
    (E_, u, s) => { pre(); setT(4); camW([-7, 5, 10], [-7, 5, 10], [0, 4, 0], [0, 4, 0], 0, 50); },
  ];
  return { setup, beats, cuts, heroShots };
})();

;(function(){ if (typeof window!=='undefined' && window.__HERO) { const H=SCENE.heroShots; SCENE.beats=SCENE.beats.map((b,i)=>[H[Math.min(i,H.length-1)]]); SCENE.cuts=SCENE.beats.map(()=>[]); } })();
