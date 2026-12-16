/* Jacob builds a tower crane (build format). Set: the backyard (E.buildWorld, no river). Crane on a pad at C = (-8, -3), jib pointing +x
   (over the fence toward the neighbor's pool), later slewed toward the roof deck on Jacob's house.
   Real reference (HowStuffWorks "How Tower Cranes Work", SkyriseCities "parts of a tower crane", HSE weathervaning notes, crane
   maker brochures): a flat-top tower crane = concrete base pad with anchors -> MAST of bolted square lattice sections (about 1.6 m
   square, a few metres tall each, braced in triangles, ladder inside) -> SLEWING UNIT (slewing bearing with a ring gear turned by
   electric slewing motors through small pinions) -> turntable with the operator CAB -> JIB (long triangular lattice working arm,
   the load trolley runs on its bottom chords) and COUNTER-JIB (short machinery arm with walkway, hoist winch and the concrete
   COUNTERWEIGHT blocks). The TROLLEY carries the hoist rope down to the hook block. A CLIMBING FRAME (cage around the mast with
   hydraulic cylinders) jacks the top up and a new mast section is slid in, so the crane raises itself.
   Our scale: mast sections 1.6 m square x 4.5 m, 2 sections (3 after climbing), head/slewing 0.9 m, jib 18.6 m in 3 bolted
   segments, counter-jib 7 m with 4 slabs, hot tub 2.1 x 2.1 x 0.9 m (acrylic shell, wood-slat cabinet, vinyl cover).
   STAGE CHAIN (one visible change each):
     0 4x4 fence post + rope over the top + hot tub on the lawn             -> post bends and snaps, tub drops
     1 + concrete pad with anchors, 2 lattice mast sections stacked + bolted   (rope from the top just hangs by the tower)
     2   rope hung from the mast top, tub dangling next to the tower           -> can't reach anywhere
     3 + fixed head, cab and 3 jib segments sliding out one by one; hook at the tip
     4   tub on the tip hook -> whole crane tips over, tub dunked in the neighbor's pool
     5 + counter-jib slides out the back, 4 concrete counterweight slabs drop on, hoist winch
     6   hook only at the tip: dangles far from the tub
     7 + trolley rolls onto the bottom chords and out along the jib; hook drops, lifts the tub
     8   roof behind him: Jacob pushes the mast base, nothing moves
     9 + slewing ring gear grows + 2 slewing motors drop in; the jib swings around
    10   too short: tub smacks the front gutter
    11 + climbing frame cage with hydraulic cylinders jacks the top up, new mast section slides in (3 sections)
    12   hero: tub set on the roof deck, Jacob waves; the neighbor looks up */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const CX = -8, CZ = -3, PADT = .6, SH = 4.5, SW = 1.6, HEAD = .9, JL = 18.6, SEG = 6.2, SL = 1.1;
  const DECK = [-4, 11.15, -19.6], T0 = [10.5, -3], T1 = [3, -3];
  const A_DECK = Math.atan2(-(DECK[2] - CZ), DECK[0] - CX), R_DECK = Math.hypot(DECK[0] - CX, DECK[2] - CZ);
  let M;
  /* ---------- geometry helpers: merge many small bars into one mesh per material ---------- */
  const BGU = () => THREE.BufferGeometryUtils;
  function Merger() { const list = []; return {
    bar(a, b, w, d) { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(); const g = new T.BoxGeometry(w, L, d || w);
      const m = new T.Matrix4().compose(V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), v.normalize()), V3(1, 1, 1)); g.applyMatrix4(m); list.push(g); },
    tube(a, b, r, seg) { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(); const g = new T.CylinderGeometry(r, r, L, seg || 8);
      const m = new T.Matrix4().compose(V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), v.normalize()), V3(1, 1, 1)); g.applyMatrix4(m); list.push(g); },
    box(w, h, d, x, y, z) { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); list.push(g); },
    add(g) { list.push(g); },
    done(parent, mat) { if (!list.length) return null; let g; const U = BGU();
      if (U && U.mergeBufferGeometries) { list.forEach(q => { if (q.index) { const n = q.toNonIndexed(); q.dispose(); list[list.indexOf(q)] = n; } }); g = U.mergeBufferGeometries(list.map(q => { if (q.attributes.uv2) q.deleteAttribute('uv2'); return q; }), false); }
      if (!g) { list.forEach(q => E.mesh(q, mat, parent, 0, 0, 0)); return null; }
      return E.mesh(g, mat, parent, 0, 0, 0); } }; }
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 10), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const setTube = (m, a, b) => { const v = V3(b.x - a.x, b.y - a.y, b.z - a.z), L = Math.max(.001, v.length()); m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); m.scale.set(1, L, 1); };
  const line = (mat, r) => { const m = new T.Mesh(new T.CylinderGeometry(r || .012, r || .012, 1, 6), mat); m.castShadow = true; E.scene.add(m); m.visible = false; return m; };

  function mats() {
    const stripe = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d9a51e'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d1f22'; for (let i = -4; i < 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64 + 32, 0); c.lineTo(i * 64 + 32 + h, h); c.lineTo(i * 64 + h, h); c.fill(); } });
    M = {
      yel: K.real('paint', 0xd6a21f, { dirt: .25, repeat: [2, 2] }), yelD: K.real('paint', 0xb9871a, { dirt: .3 }), conc: K.real('concrete', 0x75716a, { dirt: .45, repeat: [2, 2] }),
      cw: K.real('concrete', 0x8a877f, { dirt: .5, repeat: [1, 1] }), steel: K.real('metal', 0x9aa1a8, { dirt: .2 }), chrome: K.real('chrome', 0xd8dde2), dark: K.real('paint', 0x2b2e33, { dirt: .2 }),
      grey: K.real('paint', 0x8c939a, { dirt: .2 }), rub: K.real('rubber', 0x1c1d20), wire: K.real('metal', 0x55595e), strap: K.real('fabric', 0x2f6fb0),
      post: K.real('wood', 0x8b6b49, { repeat: [1, 3], dirt: .3 }), rope: K.real('fabric', 0xc9b48a), deck: K.real('wood', 0x9a7550, { repeat: [3, 1], dirt: .25 }),
      slat: K.real('wood', 0x6b4a33, { repeat: [6, 1] }), shell: K.real('plastic', 0xc9ced2), cover: K.real('leather', 0x5f656c), water: E.std(0x3fb6d8, { roughness: .15, emissive: 0x0b5f7a, emissiveIntensity: .35 }),
      glass: K.glass(0x7fa6bf), stripe: new T.MeshStandardMaterial({ map: stripe, roughness: .5 }), red: E.std(0xff3020, { emissive: 0xff2010, emissiveIntensity: 1.2 }),
      grate: new T.MeshStandardMaterial({ roughness: .6, metalness: .5, envMap: K.env, transparent: true, alphaTest: .4, side: T.DoubleSide, map: E.canvasTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#7b8288'; for (let i = 0; i < w; i += 16) { c.fillRect(i, 0, 4, h); c.fillRect(0, i, w, 3); } }) }),
    };
    M.grate.map.wrapS = M.grate.map.wrapT = T.RepeatWrapping; M.grate.map.repeat.set(8, 1);
  }

  /* ---------- one mast section: 4 chords, horizontals, zig-zag lacing on each face, ladder inside, fishplates + bolts ---------- */
  function mastSection() {
    const g = new T.Group(), Y = new Merger(), D = new Merger(), h = SW / 2 - .07;
    [[-h, -h], [h, -h], [h, h], [-h, h]].forEach(p => Y.bar([p[0], 0, p[1]], [p[0], SH, p[1]], .14));
    const faces = [[[-h, -h], [h, -h]], [[h, -h], [h, h]], [[h, h], [-h, h]], [[-h, h], [-h, -h]]];
    faces.forEach(f => { [0.08, SH - .08].forEach(y => Y.tube([f[0][0], y, f[0][1]], [f[1][0], y, f[1][1]], .045));
      const n = 3; for (let i = 0; i < n; i++) { const y0 = .08 + i * (SH - .16) / n, y1 = .08 + (i + 1) * (SH - .16) / n, a = i % 2 ? f[1] : f[0], b = i % 2 ? f[0] : f[1]; Y.tube([a[0], y0, a[1]], [b[0], y1, b[1]], .04); } });
    // ladder on the inside of one face + a rest platform
    [-.2, .2].forEach(x => D.bar([x, .05, -h + .25], [x, SH - .05, -h + .25], .035, .05)); for (let y = .3; y < SH; y += .3) D.tube([-.2, y, -h + .25], [.2, y, -h + .25], .014);
    [[-h, -h], [h, -h], [h, h], [-h, h]].forEach(p => { [.03, SH - .03].forEach(y => D.box(.22, .06, .22, p[0], y, p[1])); });
    Y.done(g, M.yel); D.done(g, M.dark);
    const bp = []; [[-h, -h], [h, -h], [h, h], [-h, h]].forEach(p => [-.07, .07].forEach(o => bp.push([p[0] + o, SH - .03, p[1] + (p[1] > 0 ? .12 : -.12)]))); K.bolts(g, bp, .025);
    const lb = K.decal('MS-45', .3, .1, '#1d1f22', '#d6a21f'); lb.position.set(0, 1.0, h + .08); g.add(lb);
    return g;
  }
  /* ---------- a triangular jib segment (length L along +x): 2 bottom chords (trolley rails) + top chord + lacing ---------- */
  function jibSeg(L, tip) {
    const g = new T.Group(), Y = new Merger(), bw = .6, ht = 1.3, n = Math.round(L / 1.55);
    [-bw, bw].forEach(z => Y.bar([0, 0, z], [L, 0, z], .14, .12)); Y.tube([0, ht, 0], [L, ht, 0], .07, 10);
    for (let i = 0; i <= n; i++) { const x = i * L / n; Y.tube([x, 0, -bw], [x, 0, bw], .035); }
    for (let i = 0; i < n; i++) { const x0 = i * L / n, x1 = (i + 1) * L / n; [-bw, bw].forEach(z => { Y.tube([x0, 0, z], [(x0 + x1) / 2, ht, 0], .035); Y.tube([(x0 + x1) / 2, ht, 0], [x1, 0, z], .035); });
      Y.tube([x0, 0, -bw], [x1, 0, bw], .028); }
    [0, L].forEach(x => { Y.box(.08, .3, 1.45, x, 0, 0); });
    Y.done(g, M.yel);
    const bp = []; [-bw, bw].forEach(z => [.12, L - .12].forEach(x => bp.push([x, .1, z + (z > 0 ? .08 : -.08)]))); K.bolts(g, bp, .03);
    if (tip) { box(g, .3, .5, 1.3, .03, M.yel, L - .1, .3, 0); const lt = E.mesh(new T.SphereGeometry(.09, 14, 10), M.red, g, L, ht + .1, 0); S.tipLight = lt; }
    return g;
  }

  function crane() {
    const tilt = S.tilt = K.prop(new T.Group()); tilt.position.set(CX + 2.5, 0, CZ);
    const rig = S.rig = new T.Group(); rig.position.set(-2.5, 0, 0); tilt.add(rig);
    // pad + anchors
    const pad = S.pad = new T.Group(); rig.add(pad);
    box(pad, 5, PADT, 5, .04, M.conc, 0, PADT / 2, 0);
    const h = SW / 2 - .07; [[-h, -h], [h, -h], [h, h], [-h, h]].forEach(p => { box(pad, .5, .35, .5, .02, M.dark, p[0], PADT + .17, p[1]); K.bolts(pad, [[p[0] - .17, PADT + .36, p[1] - .17], [p[0] + .17, PADT + .36, p[1] - .17], [p[0] - .17, PADT + .36, p[1] + .17], [p[0] + .17, PADT + .36, p[1] + .17]], .04); });
    S.bolts = []; [[-h, -h], [h, -h], [h, h], [-h, h]].forEach(p => S.bolts.push(V3(p[0] + .17, PADT + .4, p[1] + .17)));
    const sg = K.decal('DANGER  KEEP CLEAR', 1.6, .25, '#e0a923', '#1b1d22'); sg.position.set(0, PADT * .55, 2.51); pad.add(sg);
    // mast sections (index 2 = the one slid in by the climbing frame)
    S.secs = [0, 1, 2].map(i => { const s = mastSection(); s.position.set(0, PADT + i * SH, 0); rig.add(s); return s; });
    // head: fixed collar (stage 3+), slewing bearing + ring gear + motors (stage 9), turntable, cab, platform
    const top = S.top = new T.Group(); rig.add(top);
    const col = S.collar = new T.Group(); top.add(col); box(col, 1.9, .35, 1.9, .04, M.yel, 0, .18, 0); box(col, 1.7, .25, 1.7, .03, M.yelD, 0, .5, 0);
    const sl = S.slewRing = new T.Group(); top.add(sl);
    E.mesh(new T.CylinderGeometry(.98, .98, .2, 48), M.steel, sl, 0, .45, 0);
    { const tg = new Merger(); for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; const g = new T.BoxGeometry(.06, .16, .05); g.rotateY(-a); g.translate(Math.cos(a) * 1.01, .45, Math.sin(a) * 1.01); tg.add(g); } tg.done(sl, M.steel); }
    S.motors = [-1, 1].map(s => { const m = new T.Group(); m.position.set(s * .55, .55, .62); top.add(m); E.mesh(new T.CylinderGeometry(.16, .16, .55, 24), M.grey, m, 0, .45, 0);
      E.mesh(new T.CylinderGeometry(.19, .19, .08, 24), M.dark, m, 0, .74, 0); E.mesh(new T.CylinderGeometry(.12, .14, .25, 20), M.yelD, m, 0, .08, 0); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; box(m, .02, .4, .05, .005, M.grey, Math.cos(a) * .17, .45, Math.sin(a) * .17).rotation.y = -a; }
      E.mesh(new T.CylinderGeometry(.07, .07, .12, 12), M.steel, m, 0, -.1, 0); const cb = tube(m, [0, .7, .1], [0, .9, .4], .02, M.rub); return m; });
    const sw = S.slew = new T.Group(); sw.position.y = HEAD; top.add(sw);
    box(sw, 2.2, .22, 2.0, .03, M.yel, 0, -.11, 0);
    // walkway platform + railing around the head
    { const P = new Merger(); [[-1.6, 1.6], [1.6, 1.6], [1.6, -1.6], [-1.6, -1.6]].forEach((p, i, a) => { const q = a[(i + 1) % 4]; P.tube([p[0], 1.0 - HEAD, p[1]], [q[0], 1.0 - HEAD, q[1]], .025); P.tube([p[0], .5 - HEAD, p[1]], [q[0], .5 - HEAD, q[1]], .02); P.tube([p[0], -HEAD, p[1]], [p[0], 1.0 - HEAD, p[1]], .025); }); P.done(top, M.yel);
      const gp = E.mesh(new T.BoxGeometry(3.2, .03, 3.2), M.grate, top, 0, -.0, 0); gp.material = M.grate.clone(); gp.material.map = M.grate.map.clone(); gp.material.map.needsUpdate = true; gp.material.map.repeat.set(10, 10); }
    // cab
    const cab = S.cab = new T.Group(); cab.position.set(.4, .05, 1.55); sw.add(cab);
    box(cab, 1.5, 2.0, 1.3, .08, K.real('paint', 0xbfbcb2, { dirt: .3 }), 0, 1.0, 0); box(cab, .06, 1.8, .9, .02, M.dark, -.76, 1.0, 0); box(cab, .04, .2, .04, .01, M.steel, -.8, 1.0, .3);
    [-.5, 0, .5].forEach(z => box(cab, .02, .3, .02, .005, M.dark, .78, 1.9, z * .8)); box(cab, 1.4, .06, .06, .01, M.dark, 0, .4, .67); box(cab, 1.56, .12, 1.36, .04, M.dark, 0, 2.02, 0);
    E.mesh(new T.PlaneGeometry(1.3, 1.25), M.glass, cab, 0, 1.15, .66); E.mesh(new T.PlaneGeometry(1.1, 1.25), M.glass, cab, .76, 1.15, 0).rotation.y = Math.PI / 2;
    E.mesh(new T.PlaneGeometry(1.1, .5), M.glass, cab, .2, .08, .2).rotation.x = Math.PI / 2;
    [[-.65, .66], [.65, .66]].forEach(q => box(cab, .07, 1.35, .07, .02, M.dark, q[0], 1.15, q[1] + .01)); tube(cab, [-.3, 1.8, .7], [.25, 1.3, .7], .012, M.dark);
    box(cab, .5, .35, .3, .03, K.real('plastic', 0xd8d8d2), -.3, 2.25, -.3); E.mesh(new T.CylinderGeometry(.13, .13, .02, 20), M.dark, cab, -.3, 2.43, -.3);
    { const an = new T.Group(); an.position.set(.5, 2.1, -.4); cab.add(an); tube(an, [0, 0, 0], [0, .8, 0], .015, M.steel); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; tube(an, [0, .82, 0], [Math.cos(a) * .15, .82, Math.sin(a) * .15], .006, M.steel); E.mesh(new T.SphereGeometry(.04, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.dark, an, Math.cos(a) * .15, .82, Math.sin(a) * .15).rotation.z = Math.PI / 2; } S.anemo = an; }
    const cl = K.decal('JACOB LIFT CO.', 1.2, .22, '#1d1f22', '#ffffff'); cl.position.set(0, 1.85, .67); cab.add(cl);
    // jib root frame
    box(sw, .5, 1.5, 1.5, .03, M.yel, .9, .75, 0);
    // jib (3 segments that slide out)
    const jib = S.jib = new T.Group(); jib.position.set(1.0, 0, 0); sw.add(jib); S.jsegs = [0, 1, 2].map(i => { const s = jibSeg(SEG, i === 2); s.position.x = i * SEG; jib.add(s); return s; });
    const ban = K.decal('JACOB LIFT CO.', 3.2, .55, '#1d1f22', '#d6a21f'); ban.position.set(3.5, .65, .66); jib.add(ban); const ban2 = ban.clone(); ban2.rotation.y = Math.PI; ban2.position.z = -.66; jib.add(ban2);
    // tip sheave block (hook hangs here before the trolley exists)
    const ts = S.tipSheave = new T.Group(); ts.position.set(JL - .25, -.1, 0); jib.add(ts); box(ts, .3, .3, .25, .02, M.yelD, 0, -.1, 0); E.mesh(new T.CylinderGeometry(.13, .13, .06, 24), M.steel, ts, 0, -.25, 0).rotation.x = Math.PI / 2;
    // counter-jib: twin beams, grating walkway, rails, winch, cabinet, counterweight slabs
    const cj = S.cj = new T.Group(); cj.position.set(-1.0, 0, 0); sw.add(cj);
    { const Y = new Merger(); [-.75, .75].forEach(z => { Y.bar([0, .1, z], [-7, .1, z], .14, .24); Y.tube([0, 1.1, z], [-7, 1.1, z], .025); Y.tube([0, .65, z], [-7, .65, z], .02); for (let x = 0; x >= -7; x -= 1.4) Y.tube([x, .2, z], [x, 1.1, z], .025); });
      for (let x = -.5; x >= -7; x -= 1.4) Y.bar([x, .1, -.75], [x, .1, .75], .1); Y.done(cj, M.yel);
      const gr = E.mesh(new T.BoxGeometry(7, .03, 1.4), M.grate.clone(), cj, -3.5, .23, 0); gr.material.map = M.grate.map.clone(); gr.material.map.needsUpdate = true; gr.material.map.repeat.set(20, 4); }
    const wn = S.winch = new T.Group(); wn.position.set(-2.4, .25, 0); cj.add(wn);
    box(wn, 1.4, .12, 1.0, .02, M.dark, 0, .06, 0); const drum = E.mesh(new T.CylinderGeometry(.32, .32, .8, 32), new T.MeshStandardMaterial({ roughness: .5, metalness: .6, envMap: K.env, map: E.canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#4d5156'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { c.fillStyle = '#787d83'; c.fillRect(0, y, w, 3); } }) }), wn, 0, .5, 0); drum.rotation.x = Math.PI / 2; S.drum = drum;
    [-1, 1].forEach(s => E.mesh(new T.CylinderGeometry(.4, .4, .05, 32), M.yelD, wn, 0, .5, s * .42).rotation.x = Math.PI / 2);
    box(wn, .5, .45, .45, .04, M.grey, .7, .45, .2); E.mesh(new T.CylinderGeometry(.18, .18, .5, 24), M.grey, wn, .7, .45, -.2).rotation.x = Math.PI / 2;
    box(cj, .5, .9, .6, .03, K.real('paint', 0xdedbd2), -4.2, .7, .5); const ev = K.decal('400V', .2, .08, '#e0a923', '#1b1d22'); ev.position.set(-4.2, .9, .81); cj.add(ev);
    S.cws = [0, 1, 2, 3].map(i => { const m = new T.Group(); cj.add(m); box(m, .38, 2.2, 1.7, .03, M.cw, 0, 0, 0); const l = K.decal('2 t', .26, .14, '#d8d4cc', '#2a2b2e'); l.position.set(-.2, .7, 0); l.rotation.y = -Math.PI / 2; m.add(l);
      E.mesh(new T.TorusGeometry(.06, .015, 6, 12), M.steel, m, 0, 1.12, -.5).rotation.x = Math.PI / 2; E.mesh(new T.TorusGeometry(.06, .015, 6, 12), M.steel, m, 0, 1.12, .5).rotation.x = Math.PI / 2; m.userData.x = -5.4 - i * .4; return m; });
    // trolley (rides on the bottom chords)
    const tr = S.trol = new T.Group(); jib.add(tr);
    box(tr, .9, .14, 1.55, .02, M.yelD, 0, -.12, 0); [-.68, .68].forEach(z => { box(tr, .9, .45, .08, .02, M.yel, 0, -.35, z); [-.3, .3].forEach(x => { E.mesh(new T.CylinderGeometry(.09, .09, .06, 20), M.dark, tr, x, .12, z * .88).rotation.x = Math.PI / 2; }); });
    [-.25, .25].forEach(x => E.mesh(new T.CylinderGeometry(.12, .12, .05, 24), M.steel, tr, x, -.5, 0).rotation.x = Math.PI / 2);
    const tl = K.decal('TROLLEY', .5, .1, '#d6a21f', '#1d1f22'); tl.position.set(0, -.35, .73); tr.add(tl);
    // hook block (world-space, placed each frame) + hoist ropes + slings
    const hb = S.hook = K.prop(new T.Group());
    box(hb, .55, .55, .3, .04, M.stripe, 0, 0, 0); [-1, 1].forEach(s => E.mesh(new T.CylinderGeometry(.16, .16, .04, 24), M.steel, hb, 0, .12, s * .17).rotation.x = Math.PI / 2);
    E.mesh(new T.CylinderGeometry(.06, .06, .25, 16), M.steel, hb, 0, -.38, 0); const hk = E.mesh(new T.TorusGeometry(.14, .045, 10, 24, Math.PI * 1.45), M.steel, hb, .02, -.62, 0); hk.rotation.z = Math.PI * .85;
    E.mesh(new T.CylinderGeometry(.05, .05, .06, 12), M.dark, hb, 0, -.5, 0);
    S.ropes = [line(M.wire, .012), line(M.wire, .012)]; S.runRope = line(M.wire, .01); S.slings = [0, 1, 2, 3].map(() => line(M.strap, .025));
    // climbing frame (stage 11): cage around the mast top, 2 hydraulic cylinders, side beam with the new section
    const cf = S.climb = new T.Group(); rig.add(cf);
    { const Y = new Merger(), w = SW / 2 + .28; [[-w, -w], [w, -w], [w, w], [-w, w]].forEach(p => Y.bar([p[0], 0, p[1]], [p[0], 6, p[1]], .16));
      [0, 2, 4, 6].forEach(y => [[[-w, -w], [w, -w]], [[w, -w], [w, w]], [[-w, w], [-w, -w]]].forEach(f => Y.bar([f[0][0], y, f[0][1]], [f[1][0], y, f[1][1]], .1)));
      for (let i = 0; i < 3; i++) [[[-w, -w], [w, -w]], [[-w, w], [-w, -w]]].forEach(f => Y.tube([f[0][0], i * 2, f[0][1]], [f[1][0], i * 2 + 2, f[1][1]], .04));
      Y.bar([w, 5.6, -.5], [w + 4.2, 5.6, -.5], .2, .14); Y.bar([w, 5.6, .5], [w + 4.2, 5.6, .5], .2, .14); Y.done(cf, M.yelD);
      const pl = E.mesh(new T.BoxGeometry(2.6, .04, 2.6), M.grate, cf, 0, 2.0, 0); }
    S.cyl = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * (SW / 2 + .28), 0, 0); cf.add(g); E.mesh(new T.CylinderGeometry(.13, .13, 2.2, 20), M.yel, g, 0, 1.1, 0);
      const rod = E.mesh(new T.CylinderGeometry(.065, .065, 2.2, 16), M.chrome, g, 0, 2.2, 0); g.userData.rod = rod; tube(g, [0, .3, 0], [s * -.2, 1.6, .2], .02, M.rub); return g; });
    { const pb = new T.Group(); pb.position.set(SW / 2 + .28 + 1.0, 4.6, -.85); cf.add(pb); box(pb, .5, .9, .35, .04, K.real('paint', 0xdedbd2), 0, 0, 0); E.mesh(new T.CylinderGeometry(.12, .12, .22, 20), M.dark, pb, 0, .1, .25).rotation.x = Math.PI / 2; }
    const ns = S.newSec = S.secs[2];
  }

  /* ---------- hot tub, fence post, rope, roof deck, neighbor ---------- */
  function tub() {
    const g = S.tub = K.prop(new T.Group()), w = 2.1, h = .9;
    box(g, w, h - .1, w, .12, M.slat, 0, -.05, 0);
    { const P = new Merger(); for (let i = 0; i < 22; i++) { const x = -w / 2 + .06 + i * (w - .12) / 21; [-1, 1].forEach(s => { P.box(.03, h - .16, .015, x, -.06, s * (w / 2 + .005)); P.box(.015, h - .16, .03, s * (w / 2 + .005), -.06, x); }); } P.done(g, K.real('wood', 0x553a28)); }
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => box(g, .14, h - .05, .14, .03, K.real('wood', 0x4e3524), q[0] * (w / 2 - .04), -.05, q[1] * (w / 2 - .04)));
    box(g, w + .04, .08, w + .04, .03, M.dark, 0, -h / 2 + .03, 0);
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(q => box(g, q[0] ? .16 : w + .06, .07, q[0] ? w + .06 : .16, .03, M.shell, q[0] * (w / 2 - .05), h / 2 - .06, q[1] * (w / 2 - .05)));
    box(g, w - .2, .6, w - .2, .1, K.real('plastic', 0x9aa3aa), 0, h / 2 - .36, 0);
    // vinyl cover with a centre fold and straps
    const cv = S.tubCover = new T.Group(); g.add(cv); [-1, 1].forEach(s => { const c = box(cv, w / 2 - .02, .11, w, .05, M.cover, s * (w / 4 + .005), h / 2 + .03, 0); }); box(cv, .04, .1, w, .01, M.dark, 0, h / 2 + .02, 0);
    [-.7, .7].forEach(z => [-1, 1].forEach(s => box(cv, .06, .2, .02, .005, M.dark, s * (w / 2 + .02), h / 2 - .05, z)));
    // open-tub detail (shown on the roof at the end): water, seats, jets, headrests
    const op = S.tubOpen = new T.Group(); g.add(op); E.mesh(new T.BoxGeometry(w - .25, .02, w - .25), M.water, op, 0, h / 2 - .1 + .045, 0);
    [[-.65, -.65], [.65, -.65], [-.65, .65]].forEach(q => { box(op, .3, .1, .14, .04, M.dark, q[0], h / 2 - .02, q[1] + (q[1] > 0 ? .2 : -.2)); });
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; E.mesh(new T.CircleGeometry(.03, 16), M.chrome, op, Math.cos(a) * .8, h / 2 - .2, Math.sin(a) * .8); }
    const pn = K.decal('SPA', .18, .07, '#2b2e33', '#7fd0ff'); pn.position.set(.6, h / 2 - .02, .98); pn.rotation.x = -Math.PI / 2; op.add(pn);
    S.tubCorners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => V3(q[0] * (w / 2 - .05), h / 2 + .05, q[1] * (w / 2 - .05)));
  }
  function yardProps() {
    // stage 0: a 4x4 fence post with a rope over the top (bottom stays in the ground; the upper piece breaks off)
    const p = S.post = K.prop(new T.Group()); p.position.set(9.0, 0, -3);
    S.postLow = box(p, .09, .45, .09, .01, M.post, 0, .22, 0);
    const up = S.postUp = new T.Group(); up.position.y = .45; p.add(up); box(up, .09, 2.35, .09, .01, M.post, 0, 1.17, 0); box(up, .13, .05, .13, .01, M.post, 0, 2.37, 0);
    S.splint = [0, 1, 2, 3, 4].map(i => { const m = E.mesh(new T.BoxGeometry(.02, E.R2(.1, .25), .02), M.post, p, 0, .45, 0); m.visible = false; return m; });
    S.rope = [line(M.rope, .015), line(M.rope, .015)];
    // roof deck on the ridge: deck boards, joists, posts down to the roof, railing on 3 sides
    const d = S.deck = K.prop(new T.Group()); d.position.set(DECK[0], 0, DECK[2]);
    box(d, 3.8, .08, 3.4, .01, M.deck, 0, DECK[1] - .04, 0); for (let i = 0; i < 8; i++) box(d, 3.8, .012, .02, .002, M.dark, 0, DECK[1] + .002, -1.6 + i * .45);
    [-1.6, 0, 1.6].forEach(x => box(d, .08, .22, 3.3, .01, M.deck, x, DECK[1] - .19, 0));
    [[-1.7, -1.4], [1.7, -1.4], [-1.7, 1.4], [1.7, 1.4]].forEach(q => { const ry = 11 - Math.abs(DECK[2] + q[1] + 20) * (5 / 4.7); box(d, .12, DECK[1] - ry, .12, .01, M.deck, q[0], (DECK[1] + ry) / 2 - .1, q[1]); });
    { const R = new Merger(); [[[-1.85, -1.65], [1.85, -1.65]], [[-1.85, -1.65], [-1.85, 1.65]], [[1.85, -1.65], [1.85, 1.65]]].forEach(f => { R.bar([f[0][0], DECK[1] + 1.0, f[0][1]], [f[1][0], DECK[1] + 1.0, f[1][1]], .07);
      const n = 10; for (let i = 0; i <= n; i++) { const x = E.lp(f[0][0], f[1][0], i / n), z = E.lp(f[0][1], f[1][1], i / n); R.bar([x, DECK[1], z], [x, DECK[1] + 1.0, z], .04); } }); R.done(d, K.real('wood', 0xeae6dc)); }
    // the front gutter of the house (found in the yard) for the smack
    K.yardGroup.traverse(m => { if (m.isMesh && m.geometry.parameters && m.geometry.parameters.height === 12.9 && m.geometry.parameters.radiusTop === .09) { const wp = m.getWorldPosition(V3()); if (wp.z > -17) { S.gutter = m; S.gut0 = { p: m.position.clone(), r: m.rotation.clone() }; } } });
    S.nb = E.person({ real: true, shirt: 0xd96a3a, pants: 0x4a5560, shoes: 0x3a2a1e, hair: 0x9a9a94, skin: 0xd8a985 }); K.outline(S.nb.root, .008); E.scene.add(S.nb.root); S.nb.root.visible = false;
    // wrench in Jacob's right hand
    const wr = S.wrench = new T.Group(); K.j.aR.wr.add(wr); wr.position.set(0, -.09, .03); wr.visible = false; box(wr, .03, .32, .015, .005, M.steel, 0, -.12, 0); E.mesh(new T.TorusGeometry(.03, .012, 6, 14), M.steel, wr, 0, -.3, 0);
    const Pp = (n, o) => { const q = E.particles(n, o); E.scene.add(q.pts); q.pts.visible = false; return q; };
    S.drip = Pp(120, { color: 0xbfeaff, size: .06, opacity: .9 }); S.chips = Pp(60, { color: 0x8b6b49, size: .07, opacity: 1 }); S.spark = Pp(60, { color: 0xffd36a, size: .06, opacity: 1, additive: true });
  }

  function setup() { T = E.THREE; K = E.buildWorld(E, {}); mats(); crane(); tub(); yardProps(); }

  /* ---------- crane state ----------
     st stage; o.pad 0..1, o.sec 0..2 stacking (sections land one by one), o.jib 0..1 slide out, o.cj 0..1 counter-jib slide, o.cw 0..4 slabs,
     o.trol 0..1 trolley appears, o.r trolley radius from the mast centre, o.drop hook eye below trolley/tip, o.a slew angle, o.tilt (rad),
     o.ring 0..1 slewing ring + motors, o.climb {k, lift 0..1, slide 0..1}                                                      */
  const nsec = st => st >= 11 ? 3 : 2;
  function setC(st, o) {
    o = o || {}; S.tilt.visible = st >= 1; if (!S.tilt.visible) return;
    S.tilt.rotation.z = -(o.tilt || 0);
    const pk = o.pad == null ? 1 : o.pad; S.pad.scale.set(1, Math.max(.01, E.easeOutBack(pk, 1.2)), 1);
    const sp = o.sec == null ? 9 : o.sec, n = o.climb ? 2 : nsec(st);
    S.secs.forEach((s, i) => { const u = E.cl(sp - i, 0, 1); s.visible = i < n && u > 0; s.position.set(0, PADT + i * SH + (1 - E.easeOutBack(u, 1.1)) * 7, 0); s.position.x = 0; });
    let topY = PADT + n * SH;
    const cl = o.climb; S.climb.visible = !!cl || st >= 11;
    if (S.climb.visible) { const k = cl ? cl.k : 1, lift = cl ? cl.lift : 0, sl = cl ? cl.slide : 1;
      S.climb.position.set(0, PADT + 2 * SH - 4.3 - (1 - E.easeOutBack(k, 1.1)) * 6 + (st >= 11 && !cl ? SH : 0), 0); S.climb.visible = k > 0;
      S.cyl.forEach(c => { c.userData.rod.position.y = 2.2 + lift * SH * .45; c.userData.rod.scale.y = 1 + lift * 1.2; });
      if (cl) { topY = PADT + 2 * SH + lift * SH; const ns = S.secs[2]; ns.visible = sl > 0; ns.position.set((1 - E.easeOutBack(sl, 1.05)) * 4.2, PADT + 2 * SH, 0); } }
    S.top.position.y = topY; S.topY = topY;
    S.top.visible = st >= 3 || !!o.headOnly; S.slew.visible = st >= 3; S.collar.visible = S.top.visible;
    const rg = st >= 9 ? (o.ring == null ? 1 : o.ring) : 0; S.slewRing.visible = rg > 0; S.collar.children[0].visible = rg < .5; S.slewRing.scale.set(Math.max(.01, E.easeOutBack(rg)), 1, Math.max(.01, E.easeOutBack(rg)));
    S.motors.forEach((m, i) => { const u = E.cl(rg * 2 - .6 - i * .3, 0, 1); m.visible = u > 0; m.position.y = .55 + (1 - E.easeOutBack(u)) * 3; m.rotation.y = (o.a || 0) * 6; });
    S.slew.rotation.y = o.a || 0;
    const jk = o.jib == null ? 1 : o.jib; S.jsegs.forEach((s, i) => { const u = E.cl(jk * 3 - i, 0, 1); s.visible = u > 0; s.position.x = i * SEG - (1 - E.easeOutBack(u, 1.05)) * SEG * .95; });
    S.tipSheave.visible = st < 7 && jk >= 1;
    const ck = st >= 5 ? (o.cj == null ? 1 : o.cj) : 0; S.cj.visible = ck > 0; S.cj.position.x = -1.0 + (1 - E.easeOutBack(ck, 1.05)) * 6.5;
    const cw = st >= 5 ? (o.cw == null ? 4 : o.cw) : 0; S.cws.forEach((m, i) => { const u = E.cl(cw - i, 0, 1); m.visible = u > 0 && ck > .5; m.position.set(m.userData.x, -.6 + 5 * (1 - u * u), 0); });
    const tk = st >= 7 ? (o.trol == null ? 1 : o.trol) : 0; S.trol.visible = tk > 0; S.trol.scale.setScalar(Math.max(.01, E.easeOutBack(tk)));
    const r = o.r == null ? 11 : o.r; S.trol.position.set(r - 1.0, 0, 0);
    S.ropeR = st >= 7 ? r : JL - .25 + 2.0; S.anemo.rotation.y = E.t * 6;
    return S;
  }
  // world position of the rope head (trolley sheaves or the tip sheave) and the hook eye; places hook block + ropes
  function headPos(st) { S.tilt.updateMatrixWorld(true); return st >= 7 ? S.trol.localToWorld(V3(0, -.55, 0)) : S.tipSheave.localToWorld(V3(0, -.3, 0)); }
  const dropTo = (st, y) => headPos(st).y - y - .9 - SL;   // drop that puts the tub bottom at height y
  function hookAt(st, drop, swing) {
    const head = headPos(st);
    const sw = swing || [0, 0]; const eye = V3(head.x + sw[0], head.y - drop, head.z + sw[1]);
    S.hook.visible = true; S.hook.position.set(eye.x, eye.y + .62, eye.z); S.hook.rotation.set(0, S.slew.rotation.y, 0);
    const top = V3(eye.x, eye.y + .9, eye.z);
    S.ropes.forEach((m, i) => { m.visible = true; const o = (i ? .12 : -.12); setTube(m, V3(head.x + o * Math.sin(S.slew.rotation.y), head.y, head.z + o * Math.cos(S.slew.rotation.y)), V3(top.x + o * Math.sin(S.slew.rotation.y), top.y, top.z + o * Math.cos(S.slew.rotation.y))); });
    if (st >= 5) { const wd = S.drum.getWorldPosition(V3()); S.runRope.visible = true; setTube(S.runRope, wd.clone().add(V3(0, .3, 0)), head.clone().add(V3(0, .5, 0))); }
    return eye;
  }
  // hot tub hanging from the hook eye (slings), or standing at a spot
  function tubHang(eye, ry, tilt) { S.tub.visible = true; S.tub.position.set(eye.x, eye.y - SL - .45, eye.z); S.tub.rotation.set(tilt ? tilt[0] : 0, ry || 0, tilt ? tilt[1] : 0); slings(eye); }
  function tubAt(x, y, z, ry) { S.tub.visible = true; S.tub.position.set(x, y + .45, z); S.tub.rotation.set(0, ry || 0, 0); }
  function slings(eye) { S.tub.updateMatrixWorld(true); S.slings.forEach((m, i) => { m.visible = true; setTube(m, eye, S.tub.localToWorld(S.tubCorners[i].clone())); }); }
  const tubLiftY = (n) => PADT + n * SH + HEAD - .55 - .9 - SL - .45;   // tub centre height with the hook fully up

  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const J = (x, z, ry, pose, face, y) => K.jacob(x, z, ry, pose || 'stand', face || 'calm', E.t, y);
  function faceCam(j, d, off, dy) { const h = head(j), ry = j.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(f.z, 0, -f.x); look([h.x + f.x * d + r.x * (off || 0), h.y + (dy || .06), h.z + f.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }
  const jibDir = a => V3(Math.cos(a), 0, -Math.sin(a));
  const atR = (r, a, y) => { const d = jibDir(a); return [CX + d.x * r, y, CZ + d.z * r]; };

  /* stage 0: rope over the post; lift 0..1, bend 0..1, snap time */
  function post0(lift, bend, tSnap) {
    S.post.visible = true; const snapped = tSnap != null && E.t > tSnap, ds = snapped ? E.t - tSnap : 0;
    S.postUp.rotation.z = snapped ? Math.min(1.45, .5 * ds * ds * 6 + .25) : bend * .25; S.postUp.position.x = snapped ? Math.min(.6, ds * .8) : 0;
    S.splint.forEach((m, i) => { m.visible = snapped; m.position.set(.02 * (i - 2), .46 + .02 * i, (i % 2 - .5) * .04); m.rotation.set(i * .3, 0, .4 - i * .2); });
    if (snapped && ds < 1.2) { S.chips.pts.visible = true; S.chips.set(q => { const tt = ds * (.6 + q[3] * .5); return [9.0 + (q[0] - .3) * 3 * tt, Math.max(0, .5 + (2 + q[1] * 3) * tt - 4.9 * tt * tt), -3 + (q[2] - .5) * 2.4 * tt]; }); }
    S.post.updateMatrixWorld(true); const topP = S.postUp.localToWorld(V3(0, 2.4, 0));
    const tubY = snapped ? E.fallY(ds - .2, lift * .35, .25) : lift * .35; tubAt(T0[0], Math.max(0, tubY), T0[1]); S.tub.rotation.z = snapped && ds > .2 && ds < 1 ? E.wobble(ds - .2, .05, 3, 4) : 0;
    const tp = S.tub.localToWorld(V3(-1.0, .5, 0));
    S.rope[0].visible = true; setTube(S.rope[0], topP, snapped ? tp.clone().add(V3(-.6, -.3, 0)) : tp);
    return { topP, tubY, ds, snapped };
  }

  const beats = [
    [ // 0 Your friend Jacob wants to put a hot tub on his roof.
      (E, u, s) => { tubAt(T0[0], 0, T0[1]); S.deck.visible = true; const j = J(8.6, -.6, -2.6, 'stand', 'calm'); j.act('point', E.t - W(0, 'roof') + .2, { dir: [-.4, .55, -.75] });
        mv([11.2, 1.6, 3.2], [11.0, 1.9, 2.9], [3, 3.4, -12], [2.5, 4.4, -13], E.smooth(u), 58); },
      // He ties a rope over a fence post and pulls. Boom, he has a crane.
      (E, u, s) => { S.deck.visible = true; const lift = E.cl((E.t - W(0, 'pulls')) / 1.2, 0, 1); const r = post0(lift, lift * .5, null);
        const j = J(6.0, -3.15, Math.PI / 2, 'stand', E.t > W(0, 'Boom') ? 'proud' : 'focus'); const rp = V3(6.55, 1.15, -3.0);
        S.rope[1].visible = true; setTube(S.rope[1], r.topP, rp); j.act('pull', E.t - W(0, 'pulls') + .3, { at: rp });
        mv([7.9, 1.6, 3.8], [7.8, 1.7, 3.5], [7.9, 1.2, -3], [8.0, 1.4, -3], E.smooth(u), 54); },
      // The post bends... snaps... and the tub drops right back down.
      (E, u, s) => { const bend = E.cl((E.t - W(0, 'bends')) / 1.0, 0, 1); const r = post0(1, .5 + bend * .5, W(0, 'snaps') + .15);
        const j = J(6.0, -3.15, Math.PI / 2, 'stand', r.snapped ? 'shock' : 'focus'); const rp = V3(6.55, 1.15, -3.0);
        if (!r.snapped) { S.rope[1].visible = true; setTube(S.rope[1], r.topP, rp); j.act('pull', 1, { at: rp, strain: 1 }); } else { j.act('flinch', E.t - W(0, 'snaps') - .2); }
        const land = W(0, 'snaps') + .15 + .2 + Math.sqrt(2 * .35 / 9.81); if (E.t > land && E.t < land + 1.4) { K.dust(V3(T0[0], 0, T0[1]), .7, E.t); if (E.t < land + .3) E.shake = .08; }
        mv([10.6, 1.4, 1.2], [10.5, 1.5, 1.0], [8.7, 1.1, -3], [8.9, .9, -3], E.smooth(u), 52); },
      // Jacob. Come on, bro.
      (E, u, s) => { post0(1, 1, W(0, 'snaps') + .15); const j = J(6.0, -3.15, Math.PI / 2 + .5, 'stand', 'tired'); j.act('facepalm', E.t - W(0, 'Jacob', 1) - .3, { side: 'L' }); faceCam(j, 1.6, -.3); }
    ],
    [ // 1 So he stacks a tower of steel sections, braced in triangles,
      (E, u, s) => { S.deck.visible = true; const t0 = W(1, 'stacks'); setC(1, { pad: E.cl((E.t - t0 + .5) / .6, 0, 1), sec: E.cl((E.t - t0 - .3) / .9, 0, 2.2) });
        [0, 1].forEach(i => { const tl = t0 + .3 + (i + 1) * .9; if (E.t > tl - .05 && E.t < tl + .25) E.shake = .06; if (E.t > tl && E.t < tl + 1.2) K.dust(V3(CX, PADT + i * SH, CZ), .5, E.t); });
        tubAt(T0[0] - 2.5, 0, T0[1] + 1.5, .4); const j = J(CX + 4.6, CZ + 4.2, -2.4, 'stand', 'focus'); j.act('present', E.t - W(1, 'tower'), { side: 'L' });
        mv([CX + 8, 2.4, CZ + 10], [CX + 7.6, 3.0, CZ + 9.6], [CX + 1, 4.2, CZ], [CX + 1, 5.0, CZ], E.smooth(u), 58); },
      // and bolts it to a concrete pad. This is the mast.
      (E, u, s) => { S.deck.visible = true; setC(1); S.tilt.updateMatrixWorld(true); const bp = S.rig.localToWorld(S.bolts[2].clone());
        const j = J(bp.x + .62, bp.z + .5, -2.2, 'stand', 'focus'); S.wrench.visible = true; const ph = Math.sin(E.t * 7) * .06;
        j.reach('R', bp.clone().add(V3(.02 + ph, .3, .05)), { hand: 'grip' }); j.reach('L', V3(bp.x - .25, PADT + .95, bp.z - .45), { hand: 'flat' });
        const k = E.smooth(E.cl((E.t - W(1, 'This') + .2) / 2.0, 0, 1)); look([CX + 3.4, E.lp(1.3, 2.0, k), CZ + 3.6], [CX + .4, E.lp(.8, 8.5, k), CZ + .4], E.lp(48, 58, k)); }
    ],
    [ // 2 But the rope just hangs straight down next to the tower.
      (E, u, s) => { S.deck.visible = true; setC(2); const tp = V3(CX + .9, PADT + 2 * SH + .1, CZ); const sw = Math.sin(E.t * 1.3) * .15;
        tubAt(CX + 1.3 + sw * .3, 1.2 + Math.sin(E.t * 1.3 + .4) * .05, CZ + 1.4); S.tub.rotation.y = .3 + sw; const tt = S.tub.position.clone().add(V3(0, .5, 0));
        S.rope[0].visible = true; setTube(S.rope[0], tp, tt); S.rope[1].visible = true; setTube(S.rope[1], tp, V3(CX + 3.1, 1.2, CZ + 2.4));
        const j = J(CX + 3.5, CZ + 2.6, -2.1, 'stand', 'focus'); j.act('pull', E.t - W(2, 'rope') + .3, { at: V3(CX + 3.1, 1.25, CZ + 2.4) });
        mv([CX + 9, 1.8, CZ + 8], [CX + 8.6, 2.2, CZ + 7.6], [CX + .5, 4.2, CZ - .5], [CX + .5, 4.8, CZ - .5], E.smooth(u), 58); },
      // It's giving very tall flagpole.
      (E, u, s) => { setC(2); const j = J(CX + 3.5, CZ + 2.6, -2.1 + .6, 'stand', 'tired'); j.act('shrug', E.t - W(2, 'tall') - .1); faceCam(j, 1.7, .35, .12); }
    ],
    [ // 3 So he slides a long arm out from the top.
      (E, u, s) => { S.deck.visible = true; const k = E.cl((E.t - W(3, 'slides') + .1) / 2.4, 0, 1); setC(3, { jib: k, a: 0 });
        [0, 1, 2].forEach(i => { const tl = W(3, 'slides') - .1 + (i + 1) * .8; if (E.t > tl - .05 && E.t < tl + .15) E.shake = .04; });
        const j = J(CX + 4.5, CZ + 3.2, 2.4, 'stand', 'focus'); j.act('point', E.t - W(3, 'arm'), { dir: [.6, .7, -.2] });
        mv([CX - 2.5, 1.4, CZ + 9], [CX - 2.8, 1.5, CZ + 9.4], [CX + 9, 9.5, CZ - 1], [CX + 11, 9.0, CZ - 1], E.smooth(u), 60); },
      // This is the jib. It carries the load.
      (E, u, s) => { S.deck.visible = true; setC(3, { a: 0 }); const y = S.topY + HEAD; const eye = hookAt(3, 1.5);
        const k = E.smooth(u); look([CX + E.lp(5, 12, k), y + 2.6, CZ + 5.2], [CX + E.lp(7, 15, k), y + .3, CZ], 48); }
    ],
    [ // 4 But with the tub on the end, the whole crane leans over... and dunks it in the neighbor's pool.
      (E, u, s) => { const tl = W(4, 'leans') - .2, td = W(4, 'dunks'), lift = E.smooth(E.cl((E.t - W(4, 'tub')) / 1.6, 0, 1));
        const tilt = E.t < tl ? 0 : E.cl(.5 * 1.6 * Math.pow(E.t - tl, 2), 0, .36) + (E.t > td ? E.wobble(E.t - td, .02, 1.2, 3) : 0); setC(4, { a: 0, tilt });
        const eye = hookAt(4, E.lp(dropTo(4, 0), dropTo(4, 1.6), lift));
        // pendulum: the tub swings out as the crane goes over
        const swing = tilt * 6.5 + (E.t > tl ? E.wobble(E.t - tl, .25, .6, 1.2) : 0); let ty = eye.y - SL - .45; const pos = V3(eye.x + swing, ty, eye.z);
        const wet = pos.y < .9 && pos.x > 14.3; if (pos.y < .45) pos.y = .45; if (wet) pos.y = Math.max(.15, pos.y - .3);
        S.tub.visible = true; S.tub.position.copy(pos); S.tub.rotation.set(0, 0, -tilt * .8 + (E.t > tl ? E.wobble(E.t - tl, .08, .8, 1.5) : 0)); slings(eye);
        if (E.t > td) { K.splash([16.4, .3, CZ], E.t - td, 1.6); if (E.t - td < .3) E.shake = .12; } if (E.t > tl && E.t < td + .6) K.dust(V3(CX - 2.5, 0, CZ), .6, E.t);
        J(CX + 5.5, CZ + 5.5, 1.9, 'stand', E.t > tl ? 'scared' : 'happy').act(E.t > tl ? 'flinch' : 'thumbsUp', E.t > tl ? E.t - tl - .3 : E.t - W(4, 'tub') - .8);
        { const k = E.smooth(E.cl((E.t - tl + .3) / 2.6, 0, 1)); look([2, 3.2, 13], [E.lp(CX + 6, S.tub.position.x, k), E.lp(6.5, S.tub.position.y + 1.2, k), E.lp(CZ, CZ, k)], 60); } },
      // That's an L.
      (E, u, s) => { setC(4, { a: 0, tilt: .36 }); const j = J(CX + 5.5, CZ + 5.5, 1.3, 'stand', 'tired'); j.act('facepalm', E.t - W(4, "That's") - .1); faceCam(j, 1.6, .3); }
    ],
    [ // 5 So he adds a short arm out the back, stacked with concrete blocks.
      (E, u, s) => { S.deck.visible = true; const ck = E.cl((E.t - W(5, 'adds') + .1) / 1.4, 0, 1), cw = E.cl((E.t - W(5, 'stacked') + .1) / .45, 0, 4); setC(5, { a: 0, cj: ck, cw });
        [0, 1, 2, 3].forEach(i => { const tl = W(5, 'stacked') - .1 + (i + 1) * .45; if (E.t > tl - .03 && E.t < tl + .12) E.shake = .05; });
        tubAt(T1[0], 0, T1[1], .2); const j = J(CX - 3, CZ + 4.5, -2.6, 'stand', 'focus'); j.act('present', E.t - W(5, 'back'), { side: 'R' });
        mv([CX - 7, 3.0, CZ + 13], [CX - 7.3, 3.6, CZ + 12.5], [CX - 3, 9.0, CZ], [CX - 3.5, 9.6, CZ], E.smooth(u), 54); },
      // These are counterweights. They balance the load.
      (E, u, s) => { S.deck.visible = true; setC(5, { a: 0 }); const cwp = S.cws[1].getWorldPosition(V3()); const k = E.smooth(u);
        look([cwp.x - 3.2 + k * .6, cwp.y + .6 + k * .8, cwp.z + 3.4 + k * 1.5], [cwp.x + k * 2.5, cwp.y + .2, cwp.z], 50); }
    ],
    [ // 6 But the hook only hangs from the very tip of the arm.
      (E, u, s) => { S.deck.visible = true; setC(6, { a: 0 }); const eye = hookAt(6, 3.0 + Math.sin(E.t * 1.2) * .1, [Math.sin(E.t * 1.1) * .2, 0]);
        tubAt(T1[0], 0, T1[1], .2); S.drip.pts.visible = true; S.drip.set(q => { const ph = (q[0] + E.t * .8) % 1; return [T1[0] + (q[1] - .5) * 2.1, .9 - ph * .9, T1[1] + (q[2] - .5) * 2.1]; });
        const j = J(T1[0] - 2.0, T1[1] + 2.2, 1.2, 'stand', 'calm'); j.act('point', E.t - W(6, 'tip') + .1, { dir: [.75, .6, -.2] });
        mv([T1[0] - 6, 2.2, T1[1] + 11], [T1[0] - 6.3, 2.5, T1[1] + 10.5], [T1[0] + 4, 4.5, T1[1] - 1], [T1[0] + 4.5, 5, T1[1] - 1], E.smooth(u), 58); }
    ],
    [ // 7 So he adds a little cart on wheels that rolls along the jib.
      (E, u, s) => { S.deck.visible = true; const tk = E.cl((E.t - W(7, 'cart') + .3) / .7, 0, 1), r = 2.6 + E.smooth(E.cl((E.t - W(7, 'rolls')) / 1.6, 0, 1)) * (11 - 2.6);
        setC(7, { a: 0, trol: tk, r }); if (tk > 0) hookAt(7, .9); tubAt(T1[0], 0, T1[1], .2);
        const y = S.topY + HEAD; const k = E.smooth(u); look([CX + 3 + k * 5, y - 1.8, CZ + 5.5], [CX + 4 + k * 6, y - .3, CZ], 50); },
      // This is the trolley. Now the load moves in and out.
      (E, u, s) => { S.deck.visible = true; const tL = W(7, 'Now'), dropT = E.cl((E.t - tL + 1.4) / 1.2, 0, 1), lift = E.smooth(E.cl((E.t - tL - .3) / 1.6, 0, 1));
        setC(7, { a: 0, r: 11 }); const dropMax = dropTo(7, 0);
        const d = E.t < tL - .2 ? E.lp(.9, dropMax, E.smooth(dropT)) : E.lp(dropMax, .9, lift); const eye = hookAt(7, d);
        if (E.t < tL - .2) tubAt(T1[0], 0, T1[1], 0); else { tubHang(eye, 0); }
        J(T1[0] - 2.2, T1[1] + 2.4, 1.0, 'stand', lift > .3 ? 'happy' : 'focus').act('point', E.t - W(7, 'trolley') + .1, { dir: [.5, .8, -.3] });
        mv([T1[0] - 3, 2.0, T1[1] + 13], [T1[0] - 4, 2.6, T1[1] + 13.5], [T1[0], 6.0, T1[1] - 1], [T1[0], 6.5, T1[1] - 1], E.smooth(u), 60); }
    ],
    [ // 8 But the roof is behind him.
      (E, u, s) => { S.deck.visible = true; setC(8, { a: 0, r: 11 }); const eye = hookAt(8, .9 + 1.5, [Math.sin(E.t * 1.1) * .1, 0]); tubHang(eye, 0);
        const j = J(CX + 2.6, CZ + 1.6, 2.0, 'stand', 'calm'); j.act('point', E.t - W(8, 'behind') + .1, { dir: [-.2, .5, -1] });
        mv([CX + 7, 2.5, CZ + 15], [CX + 7.5, 2.7, CZ + 14.8], [CX + 1, 7, CZ - 10], [CX + 1, 7.5, CZ - 10], E.smooth(u), 62); },
      // He tries to push the whole tower around.
      (E, u, s) => { setC(8, { a: 0, r: 11 }); S.tilt.updateMatrixWorld(true); const h = SW / 2 - .07; const a = S.rig.localToWorld(V3(h + .07, PADT + 1.25, h - .25)), b = S.rig.localToWorld(V3(h - .25, PADT + 1.45, h + .07));
        const j = J(CX + h + .55, CZ + h + .55, -Math.PI * .75, 'stand', 'pain'); j.act('push', E.t - W(8, 'push') + .2, { at: [a, b], strain: 1 });
        look([CX + 3.6, 1.4, CZ + 2.2], [CX + .8, 1.25, CZ + .7], 50); },
      // Bro thought he cooked.
      (E, u, s) => { setC(8, { a: 0, r: 11 }); const h = SW / 2 - .07; const j = J(CX + h + .75, CZ + h + .75, -Math.PI * .75 + .6, 'stand', 'tired'); j.act('shrug', E.t - W(8, 'thought') - .1); faceCam(j, 1.7, -.3); }
    ],
    [ // 9 So he puts a big ring gear and a motor at the top,
      (E, u, s) => { S.deck.visible = true; const rg = E.cl((E.t - W(9, 'ring') + .3) / 1.6, 0, 1); setC(9, { a: 0, r: 11, ring: rg }); const eye = hookAt(9, 2.4); tubHang(eye, 0);
        if (rg > .5 && rg < .95) { S.spark.pts.visible = true; const p = S.top.localToWorld(V3(0, .45, 1.0)); S.spark.set(q => { const tt = (q[0] + E.t * 2) % 1 * .5; return [p.x + (q[1] - .5) * 2 * tt, p.y + (3 * q[2]) * tt - 4.9 * tt * tt, p.z + (q[3] - .2) * 2 * tt]; }); }
        S.tilt.updateMatrixWorld(true); const jp = S.top.localToWorld(V3(-.45, 0, -1.45)); const j = J(jp.x, jp.z, 2.3, 'stand', 'focus', jp.y); j.act('present', E.t - W(9, 'motor'), { side: 'L' });
        const c = S.top.localToWorld(V3(0, .5, 0)); mv([c.x + 1.6, c.y - .5, c.z - 5.4], [c.x + 1.5, c.y - .3, c.z - 5.1], [c.x - .3, c.y + .5, c.z - .5], [c.x - .3, c.y + .6, c.z - .5], E.smooth(u), 54); },
      // so the arms can swing around. This is the slewing unit.
      (E, u, s) => { S.deck.visible = true; const a = E.smooth(E.cl((E.t - W(9, 'swing') + .2) / 2.6, 0, 1)) * .72; setC(9, { a, r: 11 });
        const eye = hookAt(9, 2.4, [Math.sin(a * 3) * .3, 0]); tubHang(eye, a); S.tilt.updateMatrixWorld(true);
        const c = S.top.localToWorld(V3(0, .45, 0)); const k = E.smooth(E.cl((E.t - W(9, 'This')) / 1.6, 0, 1));
        look([E.lp(c.x + 14, c.x + 2.8, k), E.lp(c.y + 2, c.y + .6, k), E.lp(c.z + 16, c.z + 2.6, k)], [E.lp(c.x + 4, c.x, k), E.lp(c.y - 1.5, c.y + .2, k), E.lp(c.z - 2, c.z, k)], E.lp(58, 46, k)); }
    ],
    [ // 10 But the crane is too short, and the tub smacks into the gutter.
      (E, u, s) => { S.deck.visible = true; const ts = W(10, 'smacks'), aHit = 1.05, rHit = 14.2;
        const a = E.t < ts ? E.lp(.72, aHit, E.smooth(E.cl((E.t - W(10, 'But')) / (ts - W(10, 'But')), 0, 1))) : aHit - (1 - Math.exp(-(E.t - ts) * 4)) * .05 + E.wobble(E.t - ts, .015, 1.2, 2);
        const r = E.lp(11, rHit, E.smooth(E.cl((E.t - W(10, 'But')) / 1.5, 0, 1))); setC(10, { a, r });
        const sw = E.t > ts ? [E.wobble(E.t - ts, .35, .7, 1.5) * Math.sin(a), E.wobble(E.t - ts, .35, .7, 1.5) * Math.cos(a)] : [0, 0];
        const eye = hookAt(10, 2.4 + .3, sw); tubHang(eye, a, E.t > ts ? [E.wobble(E.t - ts, .12, 1, 2), 0] : null);
        if (S.gutter) { const k = E.t > ts ? 1 : 0; S.gutter.position.y = S.gut0.p.y - k * .35; S.gutter.rotation.set(S.gut0.r.x + k * .5, S.gut0.r.y, S.gut0.r.z + k * .06); }
        if (E.t > ts && E.t < ts + .3) E.shake = .1; if (E.t > ts && E.t < ts + 1) { S.chips.pts.visible = true; S.chips.pts.material.color.setHex(0xdddddd); S.chips.set(q => { const tt = (E.t - ts) * (.6 + q[3] * .5); return [-1 + (q[0] - .5) * 3 * tt * 2, 6 + (2 * q[1]) * tt - 4.9 * tt * tt, -15.3 + (q[2] - .2) * 2 * tt]; }); }
        const j = J(-1.5, -6.5, Math.PI, 'stand', E.t > ts ? 'shock' : 'calm'); if (E.t > ts) j.act('flinch', E.t - ts - .15);
        mv([6.5, 5.0, -6.0], [6.7, 5.2, -6.2], [-1, 6.5, -14.5], [-1, 6.6, -14.5], E.smooth(u), 56); }
    ],
    [ // 11 So he jacks up the top and slides in a new section.
      (E, u, s) => { const t0 = W(11, 'So'), k = E.cl((E.t - t0 + .2) / .7, 0, 1), lift = E.smooth(E.cl((E.t - W(11, 'jacks') + .1) / 1.2, 0, 1)), sl = E.cl((E.t - W(11, 'slides') + .05) / 1.1, 0, 1);
        setC(11, { a: 1.0, r: 9, climb: { k, lift, slide: sl } }); const eye = hookAt(11, 2.4); tubHang(eye, 1.0);
        if (sl >= 1 && E.t < W(11, 'slides') + 1.4) E.shake = .04;
        S.tilt.updateMatrixWorld(true); const pb = S.climb.localToWorld(V3(SW / 2 + .28 + 1.0, 4.6, -.85)); const j = J(pb.x + .2, pb.z - .6, -.4, 'stand', 'focus', S.climb.position.y + 2.0 + .02);
        const bt = S.climb.localToWorld(V3(SW / 2 + .28 + 1.0, 4.72, -.6)); j.reach('R', bt, { hand: 'flat' });
        const c = V3(CX, PADT + 2 * SH, CZ); mv([c.x + 9.5, c.y + .5, c.z + 9], [c.x + 9.0, c.y + 1.5, c.z + 8.5], [c.x + .8, c.y + 1.2, c.z], [c.x + .8, c.y + 2.2, c.z], E.smooth(u), 54); },
      // This is a climbing frame. The crane makes itself taller.
      (E, u, s) => { S.deck.visible = true; setC(11, { a: 1.0, r: 9 }); const eye = hookAt(11, 2.4); tubHang(eye, 1.0); const k = E.smooth(E.cl((E.t - W(11, 'The', 1) + .3) / 2.4, 0, 1));
        const c = V3(CX, PADT + 2 * SH + 2.5, CZ); J(CX + 2.6, CZ + 2.4, 2.4, 'stand', 'proud').act('thumbsUp', E.t - W(11, 'taller'));
        look([E.lp(c.x + 6, c.x + 18, k), E.lp(c.y - 1, 6, k), E.lp(c.z + 5.5, 14, k)], [c.x, E.lp(c.y, 8, k), c.z], E.lp(48, 62, k)); }
    ],
    [ // 12 The tub lands on the roof. The neighbor wants one too.
      (E, u, s) => { S.deck.visible = true; const tl = W(12, 'lands') + .3, a = A_DECK, r = R_DECK; setC(12, { a, r });
        const dD = dropTo(12, DECK[1]), d = E.lp(Math.min(.9, dD - 1.5), dD, E.smooth(E.cl((E.t - tl + 1.6) / 1.6, 0, 1)));
        const eye = hookAt(12, d); tubHang(eye, a);
        if (E.t > tl && E.t < tl + .25) E.shake = .05; S.nb.root.visible = true; S.nb.root.position.set(20, 0, 7); S.nb.root.rotation.y = -2.5; S.nb.pose('stand', E.t); S.nb.face('happy', E.t); S.nb.act('point', E.t - W(12, 'neighbor') - .5, { dir: [-.7, .5, -.6] });
        const j = J(DECK[0] - 1.1, DECK[2] - .9, .6, 'stand', 'happy', DECK[1]);
        mv([3.5, 14.5, -9], [3.2, 14.2, -9.5], [-4, 11, -19.4], [-4, 11.2, -19.6], E.smooth(u), 54); },
      // Great job, Jacob. You built a tower crane. What should he build next?
      (E, u, s) => { S.deck.visible = true; setC(12, { a: A_DECK, r: R_DECK - 2 }); const eye = hookAt(12, 2.0); S.tub.visible = true; tubAt(DECK[0], DECK[1], DECK[2] + .3, A_DECK); S.tubCover.visible = false;
        S.slings.forEach(m => m.visible = false); S.nb.root.visible = true; S.nb.root.position.set(20, 0, 7); S.nb.root.rotation.y = -2.5; S.nb.pose('wave', E.t); S.nb.face('happy', E.t);
        J(DECK[0] + 1.2, DECK[2] + .9, .3, 'wave', 'happy', DECK[1]);
        mv([8, 4, 14.5], [7.5, 4.4, 14], [-4, 8.5, -10], [-4.2, 8.8, -10.5], E.smooth(u), 64); }
    ]
  ];
  const cuts = [['ties', 'The', 'Jacob'], ['bolts'], ["It's"], ['This'], ["That's"], ['These'], [], ['This'], ['He', 'Bro'], ['arms'], [], ['This'], ['Great']];
  const pre = () => { K.reset(); [S.wrench].forEach(m => m.visible = false); S.tubCover.visible = true; S.tubOpen.visible = true; S.post.visible = false;
    S.rope.concat(S.ropes, S.slings, [S.runRope]).forEach(m => m.visible = false); S.hook.visible = false; S.drip.pts.visible = S.chips.pts.visible = S.spark.pts.visible = false; S.chips.pts.material.color.setHex(0x8b6b49);
    S.nb.root.visible = false; S.tilt.rotation.z = 0; S.tub.rotation.set(0, 0, 0);
    if (S.gutter) { S.gutter.position.copy(S.gut0.p); S.gutter.rotation.copy(S.gut0.r); } S.secs[2].position.x = 0; };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); S.deck.visible = true; setC(12, { a: .5, r: 12 }); const eye = hookAt(12, 3); tubHang(eye, .5); look([-1, 3, 15], [-1, 7, -6], 62); },
    (E_, u, s) => { pre(); setC(12, { a: .5, r: 12 }); hookAt(12, 3); const c = S.top.localToWorld(V3(0, .9, 0)); look([c.x + 5.5, c.y + 1.2, c.z + 6], [c.x + .5, c.y + .3, c.z], 50); },
    (E_, u, s) => { pre(); setC(12, { a: .5, r: 12 }); look([CX + 4.5, 2.5, CZ + 5], [CX, 2.2, CZ], 50); },
    (E_, u, s) => { pre(); S.deck.visible = true; tubAt(2, 0, 2, .5); S.tubCover.visible = false; look([5.0, 2.4, 5.4], [2, .4, 2], 46); },
    (E_, u, s) => { pre(); const j = J(2, 6, .3, 'stand', 'happy'); faceCam(j, 1.3, .25); },
  ];
  return { setup, beats, cuts, heroShots };
})();
