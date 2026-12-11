/* Jacob builds a dam (build format) on the river behind your house (E.buildWorld river: true; the river flows toward +x at z = -60).
   The dam's upstream face is at x = -12 (lake on the -x side), crest at y = -1, river bed at y = -7.
   Stages: 0 sandbag wall, 1 concrete gravity dam, 2 + spillway chute, 3 + stilling basin, 4 + penstock, powerhouse, turbine and power line. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const X0 = -12, XB = -4, CREST = -1, BED = -7.2, Z0 = -86, Z1 = -34, SZ = -47, PZ = -64;   // dam faces, crest, bed, ends, spillway z, penstock z
  const chuteY = x => x < -9.5 ? -1.35 : x < 4 ? E.lp(-1.35, -7, (x + 9.5) / 13.5) : -7;

  function waterMat(c) { return new T.MeshStandardMaterial({ color: c || 0x2a7fb8, roughness: .5, metalness: .05, emissive: 0x062a44, emissiveIntensity: .15, transparent: true, opacity: .93, envMap: K.env, envMapIntensity: .35 }); }
  function flowTex() { const t = E.canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#3d9ad6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${E.R2(.25, .7)})`; c.fillRect(E.R2(0, w), E.R2(0, h), E.R2(2, 5), E.R2(20, 60)); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
  function build() {
    K.riverWater.visible = false;
    // ---- water: lake (upstream of xb) and river (downstream), each a unit-wide plane scaled along x
    S.up = new T.Mesh(new T.PlaneGeometry(1, 80), waterMat()); S.up.rotation.x = -Math.PI / 2; S.dn = new T.Mesh(new T.PlaneGeometry(1, 80), waterMat()); S.dn.rotation.x = -Math.PI / 2;
    S.waterG = K.prop(new T.Group()); S.waterG.add(S.up, S.dn);
    // ---- sandbags (instanced): a tapered pile across the channel at x = -8
    const bagGeo = new T.SphereGeometry(.5, 10, 8); bagGeo.scale(1.35, .62, .85);
    S.bags = new T.InstancedMesh(bagGeo, new T.MeshStandardMaterial({ roughness: .9 }), 1800); S.bagData = []; const c = new T.Color();
    for (let r = 0; r < 12; r++) { const y = BED + .3 + r * .56, half = 3.6 - r * .28; for (let z = -84; z < -36; z += 1.3) { const zz = z + (r % 2) * .65, d = Math.abs(zz + 60);
      const ground = -7 * E.ss(24, 16, d); if (y < ground - .2) continue; for (let x = -half; x <= half; x += .9) { if (S.bagData.length >= 1800) break;
        S.bagData.push({ p: V3(-8 + x, y, zz), r: E.R2(-.15, .15), k: E.rnd(), mid: d < 6 }); } } }
    S.bagData.forEach((b, i) => S.bags.setColorAt(i, c.setHSL(.11, .45, E.R2(.55, .68)))); S.bags.count = S.bagData.length; S.bags.castShadow = S.bags.receiveShadow = true;
    S.bagG = K.prop(new T.Group()); S.bagG.add(S.bags); S.bagMx = new T.Matrix4(); S.bagQ = new T.Quaternion();
    S.carry = new T.Group(); S.bagG.add(S.carry); E.mesh(bagGeo, K.mat(0xd9b77a, { roughness: .9 }), S.carry, 0, 0, 0); K.outline(S.carry, .015);
    // ---- the gravity dam: a trapezoid (vertical upstream face, sloped downstream face) extruded along z, poured in lifts
    const conc = new T.MeshStandardMaterial({ color: 0xa8a294, roughness: .9, map: E.canvasTex(256, 256, (c2, w, h) => { c2.fillStyle = '#c4beb0'; c2.fillRect(0, 0, w, h);
      for (let i = 0; i < 1500; i++) { c2.fillStyle = `rgba(90,85,75,${E.R2(.03, .12)})`; c2.fillRect(E.R2(0, w), E.R2(0, h), 3, 3); } c2.fillStyle = 'rgba(80,75,65,.35)'; c2.fillRect(0, 0, w, 3); c2.fillRect(0, 0, 3, h); }) });
    conc.map.wrapS = conc.map.wrapT = T.RepeatWrapping; conc.map.repeat.set(.25, .25);
    S.dam = K.prop(new T.Group()); S.lifts = [];
    const H = CREST - BED, NL = 6; for (let i = 0; i < NL; i++) { const y0 = BED + i * H / NL, y1 = BED + (i + 1) * H / NL, xw = y => E.lp(XB, X0 + 2.5, (y - BED) / H);
      const sh = new T.Shape(); sh.moveTo(X0, y0); sh.lineTo(xw(y0), y0); sh.lineTo(xw(y1), y1); sh.lineTo(X0, y1); sh.lineTo(X0, y0);
      const geo = new T.ExtrudeGeometry(sh, { depth: Z1 - Z0, bevelEnabled: false }); geo.translate(0, 0, Z0);
      const uv = geo.attributes.uv, pos = geo.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, pos.getZ(k) + pos.getX(k), pos.getY(k));
      const m = E.mesh(geo, conc, S.dam, 0, 0, 0); S.lifts.push(m); }
    const dk = K.mat(0x6f6b62, { roughness: .9 });
    for (let z = Z0 + 4; z < Z1; z += 4) { E.mesh(new T.BoxGeometry(.06, H, .12), dk, S.dam, X0 - .02, BED + H / 2, z); const s = new T.Mesh(new T.BoxGeometry(.06, H * 1.2, .12), dk); s.position.set((XB + X0 + 2.5) / 2 + .03, BED + H / 2, z); s.rotation.z = Math.atan2(XB - X0 - 2.5, H); S.dam.add(s); }
    // crest walkway: railings, lamps, sign
    const yel = K.gloss(0xffc21a), rail = K.metal(0xc0c6cc);
    for (let z = Z0 + 1; z < Z1 - .5; z += 2) [X0 + .15, X0 + 2.35].forEach(x => E.mesh(new T.CylinderGeometry(.04, .04, 1, 8), yel, S.dam, x, CREST + .5, z));
    [X0 + .15, X0 + 2.35].forEach(x => [.55, .95].forEach(y => { const r = E.mesh(new T.CylinderGeometry(.03, .03, Z1 - Z0 - 2, 8), rail, S.dam, x, CREST + y, (Z0 + Z1) / 2); r.rotation.x = Math.PI / 2; }));
    for (let z = Z0 + 6; z < Z1; z += 12) { E.mesh(new T.CylinderGeometry(.06, .08, 2.6, 10), K.mat(0x2a2d33), S.dam, X0 + 2.35, CREST + 1.3, z); E.mesh(new T.SphereGeometry(.18, 16, 12), K.mat(0xfff3c4, { emissive: 0xffe08a, emissiveIntensity: .6 }), S.dam, X0 + 2.35, CREST + 2.65, z); }
    const sign = K.decal('JACOB DAM', 8, 1.4, '#1f6fe0', '#ffffff'); sign.position.set((XB + X0 + 2.5) / 2 + .2, BED + H * .62, -58); sign.rotation.set(0, Math.PI / 2, -Math.atan2(XB - X0 - 2.5, H)); S.dam.add(sign);
    K.outline(S.dam, .05);
    // pressure arrows on the upstream face (longer = deeper)
    S.arrows = K.prop(new T.Group()); [0, 1, 2, 3].forEach(i => { const a = new T.Group(), L = .8 + i * .9, y = CREST - 1 - i * 1.4; a.position.set(X0 - .2, y, -56); S.arrows.add(a);
      const gm = K.mat(0x2f7bff, { emissive: 0x0a3a9a, emissiveIntensity: .5 }); const sh = E.mesh(new T.CylinderGeometry(.12, .12, L, 12), gm, a, -L / 2 - .3, 0, 0); sh.rotation.z = Math.PI / 2;
      E.mesh(new T.ConeGeometry(.3, .5, 16), gm, a, -.15, 0, 0).rotation.z = -Math.PI / 2; }); K.outline(S.arrows, .03);
    // ---- spillway chute near your bank (z = SZ), from an inlet lip upstream, over the crest and down the downstream face
    S.spill = K.prop(new T.Group()); S.segs = [];
    const wallM = new T.MeshStandardMaterial({ color: 0x9d988b, roughness: .9 }), N = 24, xs = Array.from({ length: N + 1 }, (_, i) => E.lp(-14, 6, i / N));
    for (let i = 0; i < N; i++) { const a = xs[i], b = xs[i + 1], ya = chuteY(a), yb = chuteY(b), seg = new T.Group(); S.spill.add(seg); S.segs.push(seg);
      const L = Math.hypot(b - a, yb - ya), ang = Math.atan2(yb - ya, b - a), cx = (a + b) / 2, cy = (ya + yb) / 2;
      const fl = E.mesh(new T.BoxGeometry(L + .05, .4, 4.6), wallM, seg, cx, cy - .2, SZ); fl.rotation.z = ang;
      [-1, 1].forEach(s => { const w2 = E.mesh(new T.BoxGeometry(L + .05, 1.5, .35), wallM, seg, cx, cy + .55, SZ + s * 2.45); w2.rotation.z = ang; });
      if (i % 3 === 0) [-1, 1].forEach(s => E.mesh(new T.BoxGeometry(.12, 1.6, .38), K.mat(0x8f8a7e), seg, cx, cy + .6, SZ + s * 2.47).rotation.z = ang); }
    const st = E.mesh(new T.CylinderGeometry(.06, .06, 1.8, 8), yel, S.spill, -14, -.3, SZ - 2.6); const sd = K.decal('SPILLWAY', 2.4, .5, '#ffc21a', '#1b1d22'); sd.position.set(-14, .5, SZ - 2.6); sd.rotation.y = Math.PI / 2; S.spill.add(sd);
    K.outline(S.spill, .04);
    // chute water: a strip following the floor, with a scrolling texture
    const pts = []; xs.forEach(x => pts.push(x)); const wg = new T.BufferGeometry(), wp = [], wu = [], wi = [];
    pts.forEach((x, i) => { const y = chuteY(x) + .12; wp.push(x, y, SZ - 2.2, x, y, SZ + 2.2); wu.push(0, i / N * 6, 1, i / N * 6); if (i < N) { const k = i * 2; wi.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } });
    wg.setAttribute('position', new T.Float32BufferAttribute(wp, 3)); wg.setAttribute('uv', new T.Float32BufferAttribute(wu, 2)); wg.setIndex(wi); wg.computeVertexNormals();
    S.chuteTex = flowTex(); S.chuteW = new T.Mesh(wg, new T.MeshStandardMaterial({ map: S.chuteTex, roughness: .2, emissive: 0x0a3f62, emissiveIntensity: .3, transparent: true, opacity: .95, side: T.DoubleSide })); S.spill.add(S.chuteW);
    // overtopping sheet down the whole downstream face
    S.sheetTex = flowTex(); S.sheetTex.repeat.set(10, 1);
    const sl = Math.hypot(XB - X0 - 2.5, CREST - BED); S.sheet = new T.Mesh(new T.PlaneGeometry(Z1 - Z0 - 4, sl), new T.MeshStandardMaterial({ map: S.sheetTex, roughness: .2, transparent: true, opacity: .85, emissive: 0x0a3f62, emissiveIntensity: .3, side: T.DoubleSide }));
    S.sheet.position.set((XB + X0 + 2.5) / 2 + .15, (CREST + BED) / 2, (Z0 + Z1) / 2); S.sheet.rotation.set(0, Math.PI / 2, 0); S.sheet.rotateX(-Math.atan2(XB - X0 - 2.5, CREST - BED)); S.sheetG = K.prop(new T.Group()); S.sheetG.add(S.sheet);
    // ---- the hole (scour) and the stilling basin at the foot of the chute
    S.hole = K.prop(new T.Group()); const hm = E.mesh(K.lathe([[0, -3], [1.5, -2.8], [2.8, -2], [3.6, -.8], [4.2, .4], [4.6, .7], [5.2, .3], [5.8, 0]], 32), K.mat(0x5a4228, { roughness: 1, side: T.DoubleSide }), S.hole, 0, 0, 0);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; E.mesh(new T.DodecahedronGeometry(E.R2(.3, .6), 0), K.mat(0x8a7a62, { roughness: 1 }), S.hole, Math.cos(a) * 5, .1, Math.sin(a) * 4); }
    S.hole.position.set(8.5, BED + .05, SZ);
    S.basin = K.prop(new T.Group()); S.basin.position.set(8.5, BED, SZ); const bm = new T.MeshStandardMaterial({ color: 0x9d988b, roughness: .9 });
    E.mesh(new T.BoxGeometry(9, .4, 6.4), bm, S.basin, 0, -2.2, 0); [-1, 1].forEach(s => E.mesh(new T.BoxGeometry(9, 3.8, .45), bm, S.basin, 0, -.3, s * 3.0)); E.mesh(new T.BoxGeometry(.5, 3.0, 6.4), bm, S.basin, 4.3, -.7, 0);
    [-1, 1].forEach(s => { for (let x = -4; x <= 4; x += 2) E.mesh(new T.BoxGeometry(.12, 3.85, .5), K.mat(0x7d786c), S.basin, x, -.3, s * 3.0); });
    S.baffles = []; [[-1, -1.6], [-1, 0], [-1, 1.6], [1.2, -.8], [1.2, .8]].forEach(q => { const b = E.mesh(new T.RoundedBoxGeometry(.8, 2.2, .8, 2, .08), K.mat(0xd9a93a, { roughness: .6 }), S.basin, q[0], -1.0, q[1]); S.baffles.push(b); });
    E.mesh(new T.BoxGeometry(.6, .5, 6.4), K.mat(0xa8a294), S.basin, 3.7, -1.75, 0);       // end sill
    S.basinW = E.mesh(new T.BoxGeometry(8.6, .1, 5.6), waterMat(0x3d9ad6), S.basin, 0, -.5, 0); K.outline(S.basin, .035);
    // ---- penstock, powerhouse with a cut-away turbine and generator, power line to the neighbor's pool
    S.power = K.prop(new T.Group());
    const pcur = new T.CatmullRomCurve3([V3(X0 - 3, -3.6, PZ), V3(X0 + 1, -3.6, PZ), V3(-7.0, -3.3, PZ), V3(-4.5, -4.8, PZ), V3(-2.4, -5.8, PZ), V3(-1.2, -5.9, PZ)]);
    S.pen = E.mesh(new T.TubeGeometry(pcur, 60, .75, 20), K.gloss(0x1f6fe0), S.power, 0, 0, 0); S.penCount = S.pen.geometry.index.count;
    E.mesh(K.lathe([[.75, 0], [1.1, -.4], [1.5, -.6]], 24), K.gloss(0x1f6fe0), S.power, X0 - 3, -3.6, PZ).rotation.z = -Math.PI / 2;      // intake bellmouth
    for (let i = 1; i < 6; i++) { const p = pcur.getPoint(i / 6), tg = pcur.getTangent(i / 6); const r = E.mesh(new T.TorusGeometry(.8, .08, 8, 24), K.metal(0xc0c6cc), S.power, p.x, p.y, p.z); r.quaternion.setFromUnitVectors(V3(0, 0, 1), tg); }
    const ph = S.ph = new T.Group(); ph.position.set(1.5, BED, PZ); S.power.add(ph); const brick = K.gloss(0xd65a3a, { roughness: .6 });
    E.mesh(new T.RoundedBoxGeometry(5.5, .4, 6.5, 2, .1), K.mat(0x9a958a), ph, 0, .2, 0);
    S.phWalls = []; [[0, 2.4, -3.1, 5.5, 4.4, .3], [-2.6, 2.4, 0, .3, 4.4, 6.5], [2.6, 2.4, 0, .3, 4.4, 6.5]].forEach(q => { S.phWalls.push(E.mesh(new T.BoxGeometry(q[3], q[4], q[5]), brick, ph, q[0], q[1], q[2])); });
    S.phFront = E.mesh(new T.BoxGeometry(5.5, 4.4, .3), brick, ph, 0, 2.4, 3.1); S.phRoof = E.mesh(new T.RoundedBoxGeometry(6, .4, 7, 2, .1), K.mat(0x46566b), ph, 0, 4.8, 0);
    const pd = K.decal('POWER', 2.6, .7, '#ffc21a', '#1b1d22'); pd.position.set(2.77, 3.8, 0); pd.rotation.y = Math.PI / 2; ph.add(pd);
    // spiral casing + runner (turbine), shaft, generator
    E.mesh(new T.TorusGeometry(1.4, .45, 14, 40, Math.PI * 1.75), K.gloss(0x1f6fe0), ph, 0, 1.2, 0).rotation.x = Math.PI / 2;
    S.runner = new T.Group(); S.runner.position.set(0, 1.2, 0); ph.add(S.runner); const gold = K.metal(0xd9a93a);
    E.mesh(new T.CylinderGeometry(.35, .5, .5, 24), gold, S.runner, 0, 0, 0); for (let i = 0; i < 12; i++) { const a = new T.Group(); a.rotation.y = i * Math.PI / 6; S.runner.add(a); const bl = E.mesh(new T.BoxGeometry(.6, .5, .06), gold, a, .7, 0, 0); bl.rotation.set(.5, .4, 0); }
    E.mesh(new T.TorusGeometry(.95, .06, 8, 32), gold, S.runner, 0, -.22, 0).rotation.x = Math.PI / 2;
    E.mesh(new T.CylinderGeometry(.12, .12, 1.4, 12), K.metal(0xc0c6cc), ph, 0, 2.1, 0);
    S.gen = new T.Group(); S.gen.position.set(0, 3.2, 0); ph.add(S.gen); E.mesh(new T.CylinderGeometry(1.1, 1.1, 1.0, 32), K.gloss(0xe5322d), S.gen, 0, 0, 0);
    [-.4, .4].forEach(y => E.mesh(new T.TorusGeometry(1.12, .05, 8, 40), K.gloss(0xffc21a), S.gen, 0, y, 0).rotation.x = Math.PI / 2);
    const gd = K.decal('GENERATOR', 1.4, .32, '#e5322d', '#ffffff'); gd.position.set(0, 0, 1.11); S.gen.add(gd);
    S.genRot = new T.Group(); S.gen.add(S.genRot); for (let i = 0; i < 6; i++) E.mesh(new T.BoxGeometry(.2, .2, .2), K.gloss(0xffc21a), S.genRot, Math.cos(i) * .6, .55, Math.sin(i) * .6);
    // transformer + power poles + wires to the neighbor's pool
    E.mesh(new T.RoundedBoxGeometry(1.2, 1.2, 1.2, 2, .1), K.mat(0x7d868f), ph, 1.5, 5.6, 1.8);
    const poles = [[5, -6.5, PZ - 4.5], [6, 0, -38], [10, 0, -24], [15, 0, -12], [17, 0, -5.5]]; S.wires = [];
    poles.forEach(p => { E.mesh(new T.CylinderGeometry(.14, .18, 7, 10), K.mat(0x6b4a2f, { roughness: .9 }), S.power, p[0], p[1] + 3.5, p[2]); E.mesh(new T.BoxGeometry(.18, .18, 1.6), K.mat(0x6b4a2f), S.power, p[0], p[1] + 6.6, p[2]).rotation.y = .5; });
    const wm = K.mat(0x2a2d33, { emissive: 0xffd23f, emissiveIntensity: 0 }); S.wireM = wm;
    for (let i = 0; i < poles.length - 1; i++) { const a = V3(poles[i][0], poles[i][1] + 6.7, poles[i][2]), b = V3(poles[i + 1][0], poles[i + 1][1] + 6.7, poles[i + 1][2]), m = a.clone().add(b).multiplyScalar(.5); m.y -= 1;
      E.mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, m, b), 20, .04, 5), wm, S.power, 0, 0, 0); }
    K.outline(S.power, .04);
    // pool lights: posts and bulbs around the neighbor's pool
    S.poolL = K.prop(new T.Group()); S.bulbs = []; const cors = [[13.7, -5.2], [24.3, -5.2], [24.3, 3.2], [13.7, 3.2]];
    cors.forEach(p => E.mesh(new T.CylinderGeometry(.06, .06, 2.6, 8), K.mat(0x2a2d33), S.poolL, p[0], 1.3, p[1]));
    for (let i = 0; i < 4; i++) { const a = cors[i], b = cors[(i + 1) % 4]; for (let k = 1; k < 10; k++) { const u = k / 10, y = 2.5 - Math.sin(u * Math.PI) * .5;
      const bm2 = new T.MeshStandardMaterial({ color: [0xff5d8f, 0xffd23f, 0x5df0ff, 0x7dff6a][k % 4], emissive: [0xff5d8f, 0xffd23f, 0x5df0ff, 0x7dff6a][k % 4], emissiveIntensity: 0, roughness: .3 });
      S.bulbs.push(E.mesh(new T.SphereGeometry(.12, 12, 10), bm2, S.poolL, E.lp(a[0], b[0], u), y, E.lp(a[1], b[1], u))); } }
    // particles
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.jet = Pp(600, { color: 0xe9f8ff, size: .2, opacity: .9 }); S.foam = Pp(700, { color: 0xffffff, size: .35, opacity: .8 }); S.mud = Pp(400, { color: 0x6b4a2f, size: .3, opacity: .9 });
    S.rain = Pp(1500, { color: 0xcfe6ff, size: .08, opacity: .7 }); S.pulse = Pp(120, { color: 0xffe066, size: .35, opacity: 1, additive: true });
  }
  /* placement helpers */
  function water(upY, dnY, xb) { S.waterG.visible = true; xb = xb == null ? X0 : xb; const L = 700;
    S.up.scale.x = L; S.up.position.set(xb - L / 2, upY, -60); S.dn.scale.x = L; S.dn.position.set(xb + L / 2, dnY, -60); }
  function stage(st) { S.dam.visible = st >= 1; S.spill.visible = st >= 2; S.basin.visible = st >= 3; S.power.visible = st >= 4; S.poolL.visible = st >= 4;
    S.lifts.forEach(m => m.visible = true); S.segs.forEach(m => m.visible = true); S.chuteW.visible = st >= 2; S.segs.forEach(m => m.position.y = 0); S.basin.position.y = BED + 2.4; S.pen.geometry.setDrawRange(0, S.penCount); S.phFront.visible = true; S.phRoof.visible = true;
    S.runner.rotation.y = E.t * 3; S.genRot.rotation.y = E.t * 3; S.chuteTex.offset.y = E.t * 2.2; S.sheetTex.offset.y = E.t * 1.8; S.wireM.emissiveIntensity = 0; S.bulbs.forEach(b => b.material.emissiveIntensity = 0);
    K.water.material.emissiveIntensity = .35; }
  function bags(n, wash) { S.bagG.visible = true; const m = S.bagMx, q = S.bagQ; let k = 0;
    S.bagData.forEach((b, i) => { if (i >= n) { m.makeScale(0, 0, 0); S.bags.setMatrixAt(i, m); return; } const p = b.p.clone(); let rot = b.r;
      if (wash > 0 && b.mid) { const d = Math.max(0, wash - b.k * .4); p.x += d * d * 6 + d * 3; p.y += Math.sin(d * 3 + b.k * 5) * .4 - d * .4; p.z += (b.k - .5) * d * 3; rot += d * 4 * (b.k - .5); }
      q.setFromAxisAngle(V3(0, 1, 0), rot); m.compose(p, q, V3(1, 1, 1)); S.bags.setMatrixAt(i, m); }); S.bags.instanceMatrix.needsUpdate = true; }
  function rain(k, c) { S.rain.pts.visible = k > 0; if (!k) return; E.tint = [.78, .82, .92]; S.rain.set(q => { const ph = (q[0] + E.t * 1.6) % 1; return [c.x + (q[1] - .5) * 40, c.y + 14 - ph * 22, c.z + (q[2] - .5) * 40]; }); }
  function jacobAt(x, y, z, ry, pose, face) { return K.jacob(x, z, ry, pose, face, E.t, y); }

  function setup() { T = E.THREE; K = E.buildWorld(E, { river: true }); build(); }

  const beats = [
    [ // 0 Your friend Jacob tries to stop the river behind your house with a wall of sandbags.
      (E, u, s) => { water(-2.2, -2.6, -8); const n = Math.floor(E.lp(400, S.bagData.length, E.easeOut(E.cl(u * 1.3, 0, 1)))); bags(n, 0);
        const j = jacobAt(-3.6, 0, -36.4, Math.PI + .5, 'walk', 'happy'); S.carry.position.set(-3.65, 2.1, -36.25); S.carry.visible = true; j.aR.sh.rotation.set(-2.9, 0, .2); j.aL.sh.rotation.set(-2.9, 0, -.2);
        E.move([-1.2, 2.0, -30.5], [-1.5, 1.9, -31], [-7, -1.5, -44], [-7, -1.6, -45], ease(u), 50); },
      // Boom, he has a dam.
      (E, u, s) => { water(-2.2, -3.2, -8); bags(9999, 0); S.carry.visible = false; const j = jacobAt(-8, -.75, -48, Math.PI / 2 + .9, 'stand', 'happy'); j.aR.sh.rotation.set(0, 0, 2.6);
        E.move([-1.5, 1.2, -42.5], [-1.9, 1.3, -43], [-8, -.2, -49], [-8, -.1, -49], ease(u), 48); },
      // The water pushes through the gaps, and the whole pile washes away.
      (E, u, s) => { const tw = W(0, 'washes') - .6, w = Math.max(0, E.t - tw) * .7; water(-2.2 - Math.min(.6, w * .5), -3.2 + Math.min(1, w * .8), -8); bags(9999, w); S.carry.visible = false;
        S.jet.pts.visible = true; S.jet.set(q => { const ph = (q[0] + E.t * 1.3) % 1, z = -66 + q[1] * 12, y = -3.4 - q[2] * 2.5; return [-5 + ph * (4 + w * 4), y + ph * .6 - ph * ph * 1.6, z]; });
        if (w > 0) { S.foam.pts.visible = true; S.foam.set(q => { const ph = (q[0] + E.t * .9) % 1; return [-8 + ph * 25, -2.5 + q[2] * .5, -66 + q[1] * 12]; }); }
        const j = jacobAt(-3, 0, -35.4, Math.PI, 'stand', w > 0 ? 'shock' : 'calm'); E.move([3, 3.5, -36], [2.6, 3.3, -36.5], [-6, -3, -56], [-6, -3, -56], ease(u), 50); },
      // Jacob. Come on, bro.
      (E, u, s) => { water(-2.2, -2.2, -8); bags(9999, 3); S.carry.visible = false; const j = jacobAt(-4, 0, -34.8, Math.PI - .3, 'sit', 'tired'); j.root.position.y = -.36; j.head.rotation.z = Math.sin(E.t * 2) * .12;
        E.move([-2.6, 1.4, -31.6], [-2.8, 1.35, -32], [-4.2, .7, -35], [-4.2, .7, -35], ease(u), 44); }
    ],
    [ // 1 So he pours a huge concrete wall, much wider at the bottom,
      (E, u, s) => { stage(1); water(-2.6, -6.75); const k = E.cl(u * 1.25, 0, 1) * 6; S.lifts.forEach((m, i) => { m.visible = i < k; m.scale.y = 1; });
        E.move([12, 4, -30], [11, 3.6, -31], [-8, -4, -60], [-8, -4, -60], ease(u), 50); },
      // because water pushes hardest down deep.
      (E, u, s) => { stage(1); water(-1.8, -6.75); S.arrows.visible = true; S.up.material.opacity = .4; S.arrows.children.forEach((a, i) => a.scale.set(E.easeOut(E.cl(u * 3 - i * .4, 0, 1)), 1, 1));
        E.move([-21, 2.5, -44], [-20.5, 2.3, -44.8], [-12, -4, -56], [-12, -4, -56], ease(u), 48); },
      // This is a gravity dam.
      (E, u, s) => { stage(1); water(-1.8, -6.75); E.move([7, 4.5, -37], [6.5, 4.2, -37.8], [-8, -4, -52], [-8, -4, -53], ease(u), 50); },
      // Its own weight holds the water back.
      (E, u, s) => { stage(1); water(-1.8 + Math.sin(E.t * 1.5) * .05, -6.75); const j = jacobAt(-10.8, CREST, -38.5, Math.PI / 2 + 1, 'stand', 'happy'); j.aR.sh.rotation.set(-1.2, 0, .4);
        E.move([6, 3.5, -27], [5.4, 3.3, -27.8], [-9, -2.5, -46], [-9, -2.5, -47], ease(u), 48); }
    ],
    [ // 2 But after a big storm, the lake rises right over the top.
      (E, u, s) => { stage(1); const lv = E.lp(-1.8, -.65, E.cl(u * 1.4, 0, 1)); water(lv, -6.6); rain(1, V3(-6, 0, -45)); const over = lv > CREST;
        S.sheetG.visible = over; if (over) { S.jet.pts.visible = true; S.jet.set(q => { const ph = (q[0] + E.t * 1.2) % 1, z = Z0 + 4 + q[1] * (Z1 - Z0 - 8); return [E.lp(X0 + 2.5, XB + 1, ph), E.lp(CREST, BED + .3, ph) + .15, z]; }); }
        E.move([12, 3.5, -30], [11.5, 3.2, -30.5], [-9, -2.5, -58], [-9, -2.5, -58], ease(u), 50); },
      // Lowkey terrifying.
      (E, u, s) => { stage(1); water(-.65, -6.2); rain(1, V3(0, 0, -36)); S.sheetG.visible = true; S.mud.pts.visible = true; S.mud.set(q => { const ph = (q[0] + E.t * .9) % 1; return [XB + ph * 3, BED + .3 + Math.sin(ph * 3) * 1.4 * q[2], Z0 + 6 + q[1] * 44]; });
        const j = jacobAt(-1, 0, -35.2, Math.PI + .6, 'stand', 'scared'); j.pose('panic', E.t); E.move([2.6, 1.4, -30.8], [2.3, 1.35, -31.2], [-1.4, 1, -36.2], [-1.4, 1, -36.2], ease(u), 46); }
    ],
    [ // 3 So he builds a smooth concrete chute on the side for the extra water.
      (E, u, s) => { stage(2); water(-1.6, -6.75); S.chuteW.visible = false; const k = E.cl(u * 1.4, 0, 1) * S.segs.length; S.segs.forEach((m, i) => { m.visible = i < k; m.position.y = i < k - 1 ? 0 : (1 - (k - i)) * 2; });
        E.move([14, 5, -34], [13, 4.7, -34.6], [-3, -4, -47], [-3, -4, -47], ease(u), 48); },
      // This is a spillway.
      (E, u, s) => { stage(2); water(-1.3, -6.75); S.foam.pts.visible = true; S.foam.set(q => { const ph = (q[0] + E.t * .8) % 1, x = E.lp(-9, 4, ph); return [x, chuteY(x) + .25 + q[2] * .3, SZ + (q[1] - .5) * 4]; });
        E.move([2, 2.2, -40.5], [1.6, 2.0, -40.8], [-5, -3.5, -47], [-5, -3.6, -47], ease(u), 50); },
      // Now floods go around it, not over it.
      (E, u, s) => { stage(2); water(-1.3, -6.75); rain(.6, V3(0, 0, -40)); E.move([16, 6, -30], [15, 5.8, -30.4], [-6, -3, -55], [-6, -3, -55], ease(u), 50); }
    ],
    [ // 4 [dryly] But the water comes down so fast, it digs a giant hole at the bottom.
      (E, u, s) => { stage(2); water(-1.3, -7.4); S.hole.visible = true; S.hole.scale.setScalar(.3 + .7 * E.easeOut(E.cl(u * 1.3, 0, 1)));
        S.mud.pts.visible = true; S.mud.set(q => { const ph = (q[0] + E.t * 1.1) % 1, a = q[1] * 6.283; return [8.5 + Math.cos(a) * ph * 5, BED + ph * 4 * q[2] - ph * ph * 3, SZ + Math.sin(a) * ph * 4]; }); E.shake = .02;
        E.move([15, 1, -40], [14.6, .8, -40.6], [8, -6.5, -47], [8, -6.6, -47], ease(u), 48); },
      // That's an L.
      (E, u, s) => { stage(2); water(-1.3, -7.4); S.hole.visible = true; S.hole.scale.setScalar(1); const j = jacobAt(12.5, -6.6, -41.6, Math.PI + .5, 'stand', 'tired');
        E.move([16.2, -4.8, -37.4], [15.9, -4.9, -37.8], [11.5, -5.6, -42.6], [11.5, -5.6, -42.6], ease(u), 46); }
    ],
    [ // 5 So he adds a deep concrete pool with big blocks at the end of the chute.
      (E, u, s) => { stage(3); water(-1.3, -7.4); const k = E.easeOut(E.cl(u * 1.5, 0, 1)); S.basin.position.y = BED + 2.4 + (1 - k) * 6; S.baffles.forEach((b, i) => b.scale.setScalar(E.easeOut(E.cl(u * 2.2 - .6 - i * .15, .01, 1))));
        S.basinW.visible = u > .7; E.move([17, 4, -38], [16.5, 3.8, -38.5], [8, -5.5, -47], [8, -5.5, -47], ease(u), 48); },
      // This is a stilling basin.
      (E, u, s) => { stage(3); water(-1.3, -7.4); S.foam.pts.visible = true; S.foam.set(q => { const ph = (q[0] + E.t * .7) % 1, a = q[1] * 6.283 + E.t * 2; return [5.5 + ph * 5 + Math.cos(a) * .6, BED + 2.0 + Math.abs(Math.sin(a * 2)) * .9 * (1 - ph), SZ + (q[2] - .5) * 5]; });
        E.move([13.6, 1.8, -40.5], [13.3, 1.6, -40.9], [8, -5.2, -47], [8, -5.2, -47], ease(u), 46); },
      // The water churns, slows down, and flows away calmly.
      (E, u, s) => { stage(3); water(-1.3, -6.75); S.foam.pts.visible = true; S.foam.set(q => { const ph = (q[0] + E.t * .5) % 1; return [12 + ph * 12, -6.7 + q[2] * .15, SZ + (q[1] - .5) * 5 * (1 + ph)]; }); S.foam.pts.material.opacity = .6;
        E.move([24, 3, -38], [23, 2.8, -38.6], [8, -5.5, -50], [8, -5.5, -50], ease(u), 48); }
    ],
    [ // 6 But now he has a whole lake that just sits there doing nothing.
      (E, u, s) => { stage(3); water(-1.3, -6.75); const j = jacobAt(-10.8, CREST, -44, -Math.PI / 2, 'stand', 'calm'); E.move([-5, 5, -35], [-5.6, 5.2, -35.4], [-30, -1, -60], [-32, -1, -60], ease(u), 50); },
      (E, u, s) => { stage(3); water(-1.3, -6.75); const j = jacobAt(-10.8, CREST, -50, Math.PI / 2, 'sit', 'tired'); j.root.position.y = CREST - .36 + .4; j.head.rotation.x = .3;
        E.move([-6.8, .9, -47.4], [-7.1, .85, -47.7], [-10.8, .1, -50], [-10.8, .1, -50], ease(u), 44); }
    ],
    [ // 7 So he runs a pipe through the dam to a spinning wheel that drives a generator.
      (E, u, s) => { stage(4); water(-1.3, -6.75); const k = E.easeOut(E.cl(u * 1.5, 0, 1)); S.pen.geometry.setDrawRange(0, Math.floor(S.penCount * k / 6) * 6); S.ph.scale.setScalar(E.easeOut(E.cl(u * 2 - .5, .01, 1)));
        S.phFront.visible = false; E.move([14, 3, -52], [13.4, 2.8, -52.8], [-4, -5, -64], [-4, -5, -64], ease(u), 50); },
      // This is a hydroelectric turbine.
      (E, u, s) => { stage(4); water(-1.3, -6.75); S.phFront.visible = false; S.phRoof.visible = false; S.ph.scale.setScalar(1);
        S.jet.pts.visible = true; S.jet.pts.material.size = .12; S.jet.set(q => { const ph = (q[0] + E.t * 1.5) % 1, a = q[1] * 6.283 + ph * 4; return [1.5 + Math.cos(a) * 1.4 * (1 - ph * .6), BED + 1.2 + (q[2] - .5) * .5, PZ + Math.sin(a) * 1.4 * (1 - ph * .6)]; });
        E.move([5.2, -1.4, PZ + 5.2], [5.0, -1.5, PZ + 4.9], [1.5, -5.4, PZ], [1.5, -5.3, PZ], ease(u), 46); },
      // Now falling water makes electricity,
      (E, u, s) => { stage(4); water(-1.3, -6.75); S.ph.scale.setScalar(1); S.wireM.emissiveIntensity = .9 + .5 * Math.sin(E.t * 10);
        S.pulse.pts.visible = true; const P = [[5, -6.5 + 6.7, PZ - 4.5], [6, 6.7, -38], [10, 6.7, -24], [15, 6.7, -12], [17, 6.7, -5.5]];
        S.pulse.set((q, i) => { const ph = (q[0] + E.t * .5) % 1 * 4, k2 = Math.floor(ph), f = ph - k2, a = P[k2], b = P[k2 + 1]; return [E.lp(a[0], b[0], f), E.lp(a[1], b[1], f) - Math.sin(f * Math.PI), E.lp(a[2], b[2], f)]; });
        E.move([-2, 7, -32], [-1.5, 7.2, -32.6], [12, 3, -20], [12.5, 3, -20], ease(u), 52); },
      // and your neighbor's pool lights up. [chuckles]
      (E, u, s) => { stage(4); const tl = W(7, 'lights') - .2, k = E.cl((E.t - tl) * 3, 0, 1); S.bulbs.forEach((b, i) => b.material.emissiveIntensity = k * (1.1 + .3 * Math.sin(E.t * 6 + i)));
        K.water.material.emissiveIntensity = .35 + k * 1.1; S.wireM.emissiveIntensity = 1;
        E.move([10.5, 4.2, 11], [10.2, 4.1, 10.6], [19, .6, -1], [19, .6, -1], ease(u), 50); }
    ],
    [ // 8 Great job, Jacob. You built a dam. What should he build next?
      (E, u, s) => { stage(4); water(-1.3, -6.75); S.ph.scale.setScalar(1); S.wireM.emissiveIntensity = .9; S.foam.pts.visible = true; S.foam.set(q => { const ph = (q[0] + E.t * .8) % 1, x = E.lp(-9, 4, ph); return [x, chuteY(x) + .25 + q[2] * .3, SZ + (q[1] - .5) * 4]; });
        const j = jacobAt(-10.8, CREST, -40.5, .6, 'wave', 'happy');
        E.move([-7.4, .9, -36.6], [-5.8, 2.6, -34], [-10.6, .1, -41], [-10.4, -.5, -43], ease(u), 48); }
    ]
  ];
  const cuts = [['Boom', 'The', 'Jacob'], ['because', 'This', 'Its'], ['Lowkey'], ['This', 'Now'], ["That's"], ['This', 'The'], ['just'], ['This', 'Now', 'and'], []];
  const hero = (E_, u, s) => { K.reset(); K.riverWater.visible = false; [S.jet, S.foam, S.mud, S.rain, S.pulse].forEach(p => p.pts.visible = false);
    stage(4); water(-1.3, -6.75); S.ph.scale.setScalar(1); E.look(18, 9, -26, -4, -4, -54, 50); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { K.reset(); K.riverWater.visible = false; [S.jet, S.foam, S.mud, S.rain, S.pulse].forEach(p => p.pts.visible = false);
    S.jet.pts.material.size = .2; S.foam.pts.material.opacity = .8; S.up.material.opacity = .93; S.carry.visible = false; S.ph.scale.setScalar(1); S.basin.position.y = BED + 2.4; S.baffles.forEach(b2 => b2.scale.setScalar(1)); S.basinW.visible = true;
    S.hole.scale.setScalar(1); stage(-1); return f(E_, u, s, d); }; }));
  return { setup, beats, cuts, hero };
})();
