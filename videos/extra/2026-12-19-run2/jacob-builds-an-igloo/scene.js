/* Jacob builds an igloo (build format). Set: the backyard (E.buildWorld, no river) turned to winter: snow ground, snow on roofs,
   falling snow, the neighbor's pool frozen. Build site C = (6.0, 0, 1) on a packed snow pad (top 0.45 m), tunnel facing +z.
   Real reference (Wikipedia "Igloo", Canadian Encyclopedia "Igloo", Fine Homebuilding "Igloo" 1981, BYU "How to build an igloo"):
   blocks are cut with a snow saw / knife from hard, wind-packed snow, roughly 60-90 cm long, ~40 cm high, ~20 cm thick; laid in ONE
   rising spiral (the first course is cut into a ramp), each block leaning inward more than the one below, giving a catenary-shaped
   dome that stands in pure compression; a family igloo is ~3 m across inside and ~2 m high; the last block, the key block, is shaped
   to plug the hole at the top; gaps are filled with loose snow (chinking); the entrance tunnel is dug lower than the floor so cold
   air sinks into it (cold trap); a raised snow sleeping platform sits where the warm air collects; a small vent near the top lets
   stale air out; a lamp inside melts the inner surface a little, which refreezes into an ice glaze that strengthens the walls.
   Our model: dome midline base radius 1.65 m (inside ~3.0 m across), midline height 2.05 m above the floor, blocks 0.36-0.8 m long x
   0.40 m high x 0.24 m thick, ~60 blocks in one spiral, key block 0.88 m across, tunnel 1.4 m wide x 0.95 m high x 2.2 m long with
   its floor 0.45 m below the igloo floor, sleeping platform 0.45 m high.
   STAGE CHAIN (one visible change each):
     0 four walls of fluffy shovelled snow + a piled snow roof            -> the roof caves in on Jacob
     1 + snow saw: a block cut out of a hard wind-packed drift; blocks stacked as square walls
     2 + flat slab roof on the square                                     -> slides off, over the fence, skates across the frozen pool
     3 square gone; blocks re-laid in a circle as one climbing spiral, each leaning in (catenary dome, open top)
     4 + key block dropped into the hole at the top
     5   wind streams through the gaps -> + chinking: loose snow packed into every seam
     6   no door -> + entrance tunnel (trench + arched vault) whose floor dips below the igloo floor (cold trap)
     7 + raised snow bench inside (sleeping platform) + sleeping bag
     8   lamp on, air goes hazy -> + vent hole near the top, steam out
     9   walls drip -> + ice glaze on the inside surface
    10   hero: cozy inside, Jacob waving at the tunnel */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const CX = 6.0, CZ = 1, F0 = .45, RM = 1.65, HM = 2.05, BH = .40, BT = .24;
  const cw = (x, y, z) => V3(CX + x, y, CZ + z);
  let M;
  /* ---------- catenary profile of the dome midline: y(r) = HM - a (cosh(r/a) - 1), y(RM) = 0 ---------- */
  let A = 1; { let lo = .2, hi = 20; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (m * (Math.cosh(RM / m) - 1) > HM) lo = m; else hi = m; } A = (lo + hi) / 2; }
  const PROF = []; { let s = 0, pr = RM, py = 0; for (let i = 0; i <= 400; i++) { const r = RM * (1 - i / 400), y = HM - A * (Math.cosh(r / A) - 1); if (i) s += Math.hypot(r - pr, y - py); PROF.push({ s, r, y }); pr = r; py = y; } }
  const prof = s => { let i = 1; while (i < PROF.length - 1 && PROF[i].s < s) i++; const a = PROF[i - 1], b = PROF[i], u = E.cl((s - a.s) / Math.max(1e-6, b.s - a.s), 0, 1);
    const r = E.lp(a.r, b.r, u), y = E.lp(a.y, b.y, u), phi = Math.atan2(a.r - b.r, b.y - a.y); return { r, y, phi }; };
  const rAtY = yy => { for (let i = 1; i < PROF.length; i++) if (PROF[i].y >= yy) return PROF[i].r; return 0; };
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 10), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };

  function mats() {
    const snowCanvas = (base, sparkle, seams) => E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const v = E.R2(-14, 10); c.fillStyle = `rgba(${150 + v},${170 + v},${200 + v},${E.R2(.03, .12)})`; c.fillRect(E.R2(0, w), E.R2(0, h), E.R2(1, 4), E.R2(1, 3)); }
      for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(140,165,200,${E.R2(.03, .07)})`; c.beginPath(); c.ellipse(E.R2(0, w), E.R2(0, h), E.R2(30, 90), E.R2(6, 18), E.R2(-.3, .3), 0, 7); c.fill(); }
      if (seams) { c.strokeStyle = 'rgba(120,145,180,.75)'; c.lineWidth = 9; c.strokeRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.strokeRect(9, 9, w - 18, h - 18);
        for (let y = 40; y < h - 20; y += E.R2(26, 50)) { c.strokeStyle = `rgba(150,170,200,${E.R2(.15, .3)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(14, y); c.lineTo(w - 14, y + E.R2(-6, 6)); c.stroke(); } }
      for (let i = 0; i < sparkle; i++) { c.fillStyle = 'rgba(255,255,255,.95)'; c.fillRect(E.R2(0, w), E.R2(0, h), 2, 2); } });
    const mk = (tex, rx, ry, o) => { const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry);
      return new T.MeshStandardMaterial(Object.assign({ map: t, color: 0xc3cfdc, roughness: .9, bumpMap: t, bumpScale: .012 }, o || {})); };
    const plain = snowCanvas('#f1f4f8', 160, false), block = snowCanvas('#eef2f7', 90, true), fluffy = snowCanvas('#f6f8fb', 260, false);
    M = { plain, block, mk,
      ground: mk(plain, 90, 90), pad: mk(plain, 3, 3, { side: T.DoubleSide }), blockM: [mk(block, 1, 1), mk(block, 1, 1, { color: 0xbac7d5 }), mk(block, 1, 1, { color: 0xc8d2de })],
      fluffy: mk(fluffy, 1.5, 1, { color: 0xcbd5e0, roughness: 1, bumpScale: .03 }), drift: mk(plain, 2, 1, { color: 0xbfcbd8 }), cut: mk(block, 1, 1, { color: 0xa7b8ca }),
      tunnel: mk(block, 3, 2, { side: T.DoubleSide }), roofSnow: mk(plain, 6, 3, { color: 0xccd6e0 }), section: mk(plain, 2, 1, { color: 0x8fa3ba, side: T.DoubleSide }),
      ice: new T.MeshPhysicalMaterial({ color: 0x8fc6ea, roughness: .04, metalness: .1, clearcoat: 1, clearcoatRoughness: .03, transparent: true, opacity: 0, envMap: K.env, envMapIntensity: 2.2, emissive: 0x2a6a95, emissiveIntensity: .4, side: T.DoubleSide, depthWrite: false }),
      wood: K.real('wood', 0x8a6a48, { repeat: [1, 3] }), alu: K.real('metal', 0xb8bec4), steel: K.real('metal', 0x8e959c, { dirt: .2 }), grip: K.real('rubber', 0x22252a),
      bag: K.real('fabric', 0x9a3a2e), bagIn: K.real('fabric', 0x2f4f6f), brass: K.real('metal', 0xb48a3c), glassW: new T.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb35a, emissiveIntensity: 0, roughness: .2 }),
      dark: new T.MeshStandardMaterial({ color: 0x3a4656, roughness: 1 }) };
  }
  /* ---------- winter yard ---------- */
  function winter() {
    K.grass.map = M.ground.map; K.grass.color.setHex(0xb7c4d2); K.grass.bumpMap = M.ground.map; K.grass.bumpScale = .01; K.grass.needsUpdate = true;
    E.bloom.threshold = .97; E.bloom.strength = .15; K.sun.intensity = .82; K.yardGroup.children.forEach(c => { if (c.isHemisphereLight) c.intensity = .62; });
    E.grade.uniforms.uSat.value = 1.08;
    const roofs = [];
    K.yardGroup.traverse(m => { if (m.isInstancedMesh && m.geometry.type === 'ConeGeometry') m.visible = false;
      if (m.isInstancedMesh && m.geometry.type === 'IcosahedronGeometry' && m.geometry.parameters.radius < .1) m.visible = false;
      if (m.isMesh && !m.isInstancedMesh && m.geometry.type === 'CylinderGeometry' && m.geometry.parameters.radialSegments === 3 && m.geometry.parameters.height > 12) roofs.push(m);
      if (m.isMesh && m.material && m.material.flatShading && m.material.color) { const c = m.material.color; if (c.g > c.r && c.g > c.b) c.lerp(new T.Color(0xe8eef2), .42); } });
    roofs.forEach(m => { const c = new T.Mesh(m.geometry, M.roofSnow); c.position.copy(m.position); c.position.y += .12; c.rotation.copy(m.rotation); c.scale.copy(m.scale).multiplyScalar(1.02); c.receiveShadow = true; m.parent.add(c); });
    // fence-top snow along the fence lines (thin rounded strips on the top rail)
    [[[-16, -14], [-16, 16]], [[-16, 16], [12, 16]], [[12, 16], [12, -14]], [[12, 16], [30, 16]], [[30, 16], [30, -10]]].forEach(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const m = E.mesh(new T.CylinderGeometry(.06, .06, L, 8), M.roofSnow, K.yardGroup, (a[0] + b[0]) / 2, 1.32, (a[1] + b[1]) / 2); m.rotation.z = Math.PI / 2; m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); m.scale.set(1, 1, .7); });
    { const bank = E.mesh(new T.LatheGeometry([[0, 1.55], [.35, 1.5], [.8, 1.0], [1.0, .3], [1.05, 0]].map(q => new T.Vector2(q[0], q[1])), 40), M.drift, K.yardGroup, 11.6, 0, 1); bank.scale.set(1.6, 1, 4.2); }
    S.poolC = K.water.material.color.getHex(); K.water.material = new T.MeshStandardMaterial({ color: 0xcfe3ee, roughness: .35, metalness: .05, emissive: 0x0b2a3a, emissiveIntensity: .08,
      map: E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#dfeef6'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(150,185,210,.6)'; c.lineWidth = 2; for (let i = 0; i < 18; i++) { c.beginPath(); let x = E.R2(0, w), y = E.R2(0, h); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += E.R2(-40, 40); y += E.R2(-40, 40); c.lineTo(x, y); } c.stroke(); } }) });
  }
  /* ---------- the build site: snow pad (split so the tunnel trench and a cutaway can open it) ---------- */
  function pad() {
    const g = S.pad = K.prop(new T.Group()); g.position.set(CX, 0, CZ); const PW = .5;
    const profMain = [[0, F0], [2.5, F0], [2.9, .16], [3.1, 0]].map(q => new T.Vector2(q[0], q[1]));
    const profOut = [[1.5, 0], [1.5, F0], [2.5, F0], [2.9, .16], [3.1, 0]].map(q => new T.Vector2(q[0], q[1]));
    S.padR = E.mesh(new T.LatheGeometry(profMain, 40, PW, Math.PI - PW), M.pad, g, 0, 0, 0);
    S.padL = E.mesh(new T.LatheGeometry(profMain, 40, Math.PI, Math.PI - PW), M.pad, g, 0, 0, 0);
    S.wedgeOut = E.mesh(new T.LatheGeometry(profOut, 10, -PW, 2 * PW), M.pad, g, 0, 0, 0);
    S.wedgeInR = E.mesh(new T.CylinderGeometry(1.5, 1.5, F0, 10, 1, false, 0, PW), M.pad, g, 0, F0 / 2, 0);
    S.wedgeInL = E.mesh(new T.CylinderGeometry(1.5, 1.5, F0, 10, 1, false, -PW, PW), M.pad, g, 0, F0 / 2, 0);
    const wallSh = new T.Shape(); [[1.5, 0], [1.5, F0], [2.5, F0], [2.9, .16], [3.1, 0]].forEach((q, i) => i ? wallSh.lineTo(q[0], q[1]) : wallSh.moveTo(q[0], q[1]));
    S.trench = [PW, -PW].map(ph => { const m = E.mesh(new T.ShapeGeometry(wallSh), M.section, g, 0, 0, 0); m.rotation.y = ph - Math.PI / 2; return m; });
    const sec = new T.Shape(); [[-3.1, 0], [-2.9, .16], [-2.5, F0], [1.5, F0], [1.5, 0]].forEach((q, i) => i ? sec.lineTo(q[0], q[1]) : sec.moveTo(q[0], q[1]));
    S.section = E.mesh(new T.ShapeGeometry(sec), M.section, g, 0, 0, 0); S.section.rotation.y = -Math.PI / 2;
    S.secFull = E.mesh(new T.ShapeGeometry((() => { const s2 = new T.Shape(); [[-3.1, 0], [-2.9, .16], [-2.5, F0], [2.5, F0], [2.9, .16], [3.1, 0]].forEach((q, i) => i ? s2.lineTo(q[0], q[1]) : s2.moveTo(q[0], q[1])); return s2; })()), M.section, g, 0, 0, 0); S.secFull.rotation.y = -Math.PI / 2;
  }
  /* ---------- the dome: one spiral of blocks ---------- */
  function dome() {
    const g = S.dome = K.prop(new T.Group()); g.position.set(CX, F0, CZ);
    S.blocks = []; const geoC = {}; let th = 0, sEnd = 0;
    for (let n = 0; n < 200; n++) { const rev = th / (2 * Math.PI); let bottom, hh; if (rev < 1) { hh = BH * Math.max(.2, rev + .05); bottom = 0; } else { bottom = BH * (rev - 1) + .05 * BH; hh = BH; }
      const sc = bottom + hh / 2, P = prof(sc); if (P.r < .5) break; const len = Math.min(.8, Math.max(.36, P.r * .5)), dth = len / P.r, tc = th + dth / 2;
      const key = len.toFixed(2) + ':' + hh.toFixed(2); const geo = geoC[key] || (geoC[key] = K.bevelBox(len, hh, BT, .035));
      const m = new T.Mesh(geo, M.blockM[n % 3]); m.castShadow = m.receiveShadow = true; m.rotation.order = 'YXZ';
      m.position.set(P.r * Math.cos(tc), P.y, P.r * Math.sin(tc)); m.rotation.set(-P.phi, Math.PI / 2 - tc, 0); g.add(m);
      m.userData = { th: tc, len, hh, bottom, s: sc, r: P.r, y: P.y, phi: P.phi, dth, base: m.position.clone() }; S.blocks.push(m); th += dth; sEnd = bottom + hh; }
    S.sEnd = sEnd; const NB = S.blocks.length; S.blocks.forEach((m, i) => m.userData.k = i / NB);
    const top = prof(sEnd - .02); S.topY = top.y; S.topR = top.r;
    // key block: a tapered plug shaped to the hole
    S.key = new T.Group(); g.add(S.key); S.key.position.set(0, top.y - .02, 0);
    S.keyH = [Math.PI, 0].map(t0 => E.mesh(new T.CylinderGeometry(top.r + .12, top.r - .02, BT + .02, 24, 1, false, t0, Math.PI), M.blockM[0], S.key, 0, 0, 0));
    // chinking: loose snow packed into the seams (instanced lumps along each vertical seam and the spiral joint)
    const lump = new T.IcosahedronGeometry(.07, 1); S.lumps = new T.InstancedMesh(lump, M.blockM[2], NB * 2); S.lumps.castShadow = false; g.add(S.lumps); S.lumpD = [];
    S.blocks.forEach(m => { const u = m.userData; [[u.th + u.dth / 2, u.y], [u.th, u.y + u.hh / 2]].forEach(q => { const P = prof(u.s + (q[1] - u.y)); S.lumpD.push({ x: (P.r + BT * .52) * Math.cos(q[0]), y: q[1], z: (P.r + BT * .52) * Math.sin(q[0]), th: q[0], phi: P.phi, s: E.R2(.8, 1.3) }); }); });
    // ice glaze: a thin glossy shell on the inside surface (two halves so the cutaway can drop the near half)
    const inner = PROF.filter((p, i) => i % 8 === 0).map(p => { const P = prof(p.s); return new T.Vector2(Math.max(0, P.r - (BT / 2 + .03) * Math.cos(P.phi)), P.y - (BT / 2 + .03) * Math.sin(P.phi)); });
    S.glaze = [new T.LatheGeometry(inner, 48, Math.PI, Math.PI), new T.LatheGeometry(inner, 48, 0, Math.PI)].map(geo => { const m = new T.Mesh(geo, M.ice); m.renderOrder = 2; g.add(m); return m; });
    // vent: a small round hole near the top on the camera side, with a lip of packed snow
    const vs = sEnd - .5, VP = prof(vs), vth = Math.PI / 4 + .1; S.vent = new T.Group(); g.add(S.vent);
    const n = V3(Math.cos(VP.phi) * Math.cos(vth), Math.sin(VP.phi), Math.cos(VP.phi) * Math.sin(vth)); S.ventN = n;
    S.vent.position.set((VP.r + BT / 2 + .005) * Math.cos(vth), VP.y, (VP.r + BT / 2 + .005) * Math.sin(vth)); S.vent.quaternion.setFromUnitVectors(V3(0, 0, 1), n);
    E.mesh(new T.CircleGeometry(.075, 24), new T.MeshBasicMaterial({ color: 0x1d2633 }), S.vent, 0, 0, .006); E.mesh(new T.TorusGeometry(.085, .028, 8, 24), M.fluffy, S.vent, 0, 0, 0);
    S.pole = E.mesh(new T.CylinderGeometry(.012, .012, 1.0, 8), M.alu, g, 0, 0, 0); S.pole.visible = false;
    // tunnel: arched vault of snow blocks (two halves) from the dome wall out to the entrance, plus a warm glow inside
    const ash = new T.Shape(); ash.moveTo(-.72, 0); ash.lineTo(-.72, .25); ash.absarc(0, .25, .72, Math.PI, Math.PI / 2, true); ash.lineTo(0, .78); ash.absarc(0, .25, .53, Math.PI / 2, Math.PI, false); ash.lineTo(-.53, 0); ash.lineTo(-.72, 0);
    const ageo = new T.ExtrudeGeometry(ash, { depth: 2.2, bevelEnabled: false, curveSegments: 20 });
    S.tunnel = [1, -1].map(sx => { const t2 = new T.Group(); t2.position.set(0, -F0, 1.42); t2.scale.x = sx; g.add(t2); E.mesh(ageo, M.tunnel, t2, 0, 0, 0);
      for (let k = 0; k < 4; k++) E.mesh(new T.TorusGeometry(.72, .018, 6, 20, Math.PI / 2), M.cut, t2, 0, .25, .02 + k * .55).rotation.z = Math.PI / 2; return t2; });
    S.glow = E.mesh(new T.PlaneGeometry(1.0, .6), new T.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0 }), g, 0, -F0 + .32, 1.5);
    // sleeping platform: raised snow bench across the back half, sleeping bag + pillow, oil lamp
    const bs = new T.Shape(); { const R = 1.42, x0 = -.35; const a0 = Math.acos(x0 / R); bs.moveTo(x0, -Math.sqrt(R * R - x0 * x0)); bs.absarc(0, 0, R, -a0, -2 * Math.PI + a0, true); bs.lineTo(x0, -Math.sqrt(R * R - x0 * x0)); }
    const bg = new T.ExtrudeGeometry(bs, { depth: .4, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 3, curveSegments: 40 }); bg.rotateX(-Math.PI / 2);
    S.bench = new T.Group(); g.add(S.bench); E.mesh(bg, M.blockM[1], S.bench, 0, 0, 0);
    S.bag = new T.Group(); g.add(S.bag); S.bag.position.set(-.85, .48, .1);
    E.mesh(K.bevelBox(.64, .1, 1.9, .045), M.bag, S.bag, 0, .05, 0); E.mesh(K.bevelBox(.5, .02, 1.2, .01), M.bagIn, S.bag, .05, .1, .25);
    tube(S.bag, [.32, .08, -.9], [.32, .08, .9], .012, M.steel); E.mesh(K.bevelBox(.45, .1, .3, .04), K.real('fabric', 0xe8e2d4), S.bag, 0, .15, -.85);
    S.lamp = new T.Group(); g.add(S.lamp); S.lamp.position.set(-1.0, .45, .55);
    E.mesh(new T.CylinderGeometry(.07, .08, .05, 20), M.steel, S.lamp, 0, .025, 0); E.mesh(new T.CylinderGeometry(.06, .06, .14, 20), M.glassW, S.lamp, 0, .12, 0);
    E.mesh(new T.CylinderGeometry(.075, .065, .03, 20), M.steel, S.lamp, 0, .2, 0); E.mesh(new T.TorusGeometry(.06, .006, 6, 16, Math.PI), M.steel, S.lamp, 0, .21, 0);
    [0, 1, 2, 3].forEach(k => { const a = k * Math.PI / 2; tube(S.lamp, [Math.cos(a) * .065, .05, Math.sin(a) * .065], [Math.cos(a) * .065, .19, Math.sin(a) * .065], .005, M.steel); });
    S.light = new T.PointLight(0xffc890, 0, 4, 1.8); S.light.position.set(CX - 1.0, F0 + .45 + .3, CZ + .55); E.scene.add(S.light); S.fill = new T.PointLight(0xe6eeff, 0, 9, 1.2); S.fill.position.set(CX + 2.6, F0 + 2.0, CZ + .8); E.scene.add(S.fill);
  }
  /* ---------- the other props ---------- */
  function props() {
    // stage 0: fluffy shovelled walls + piled roof + the cave-in pile
    const f = S.fort = K.prop(new T.Group()); f.position.set(CX, F0, CZ);
    const lumpy = (w, h, d, seg, amp) => { const geo = new T.BoxGeometry(w, h, d, seg[0], seg[1], seg[2]); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = E.noise.noise3d(x * 2.1, y * 2.1, z * 2.1) * amp + E.noise.noise3d(x * 6, y * 6, z * 6) * amp * .3; p.setXYZ(i, x * (1 + n * .6), y + n * .5 + (y > 0 ? -Math.abs(x) * .06 : 0), z + n); }
      geo.computeVertexNormals(); return geo; };
    S.fw = [[0, -1, 0], [0, 1, 0], [-1, 0, 1], [1, 0, 1]].map((q, i) => { const g = new T.Group(); g.position.set(q[0] * .9, 0, q[1] * .9); g.rotation.y = q[2] * Math.PI / 2; f.add(g);
      const piv = new T.Group(); g.add(piv); E.mesh(lumpy(2.2, 1.1, .42, [14, 8, 3], .07), M.fluffy, piv, 0, .55, 0); g.userData.piv = piv; g.userData.so = q[0] + q[1]; return g; });
    S.froof = E.mesh(lumpy(2.4, .32, 2.4, [12, 3, 12], .09), M.fluffy, f, 0, 1.25, 0);
    S.pile = E.mesh(new T.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.fluffy, f, 0, 0, 0);
    S.pileJ = E.mesh(new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.fluffy, E.scene, 0, 0, 0); S.pileJ.visible = false;
    // snow drift (hard, wind-packed) where the blocks are cut
    const D = S.D = V3(CX - 5.2, 0, CZ + 2.5); const d = S.drift = K.prop(new T.Group()); d.position.copy(D);
    const dm = E.mesh(new T.LatheGeometry([[0, 1.0], [1.0, 1.0], [1.25, .8], [1.45, .2], [1.55, 0]].map(q => new T.Vector2(q[0], q[1])), 48), M.drift, d, 0, 0, 0); dm.scale.set(1.7, 1, 1);
    S.cuts = []; [[.55, -.35], [1.15, -.35], [-.05, -.35]].forEach(q => { const c = box(d, .82, .04, .26, .01, M.cut, q[0], .99, q[1]); S.cuts.push(c); });
    S.cutBlock = box(d, .8, .4, .24, .035, M.blockM[0], -.25, .8, .55); S.cutBlock.visible = false;
    S.slot = box(d, .82, .03, .26, .01, M.dark, -.25, 1.0, .55);
    // stack of cut blocks waiting by the pad
    S.stack = K.prop(new T.Group()); S.stack.position.set(CX + 2.6, 0, CZ + 2.7); S.stack.rotation.y = .4;
    [[0, .2, 0, 0], [.82, .2, .05, .05], [.4, .6, 0, -.04], [-.1, .2, .5, 1.5]].forEach((q, i) => { const m = box(S.stack, .8, .4, .24, .035, M.blockM[i % 3], q[0], q[1], q[2]); m.rotation.y = q[3]; });
    // square hut (stage 1-2): 5 courses x 12 blocks, running bond, plus the flat slab roof
    const sq = S.sq = K.prop(new T.Group()); sq.position.set(CX, F0, CZ); S.sqb = [];
    for (let c = 0; c < 5; c++) { const sh = c % 2 ? .43 : 0;
      for (let k = 0; k < 3; k++) [-1, 1].forEach(s => { let m = box(sq, .86, .39, .24, .035, M.blockM[(c + k) % 3], -1.3 + .433 + k * .866 + (s > 0 ? 0 : 0), .2 + c * .4, s * 1.18); S.sqb.push(m); m = box(sq, .24, .39, .78, .035, M.blockM[(c + k + 1) % 3], s * 1.18, .2 + c * .4, -1.06 + .353 + k * .707); S.sqb.push(m); }); }
    S.sqb.forEach((m, i) => { m.userData.base = m.position.clone(); m.userData.k = Math.floor(m.position.y / .4) / 5 + (Math.atan2(m.position.z, m.position.x) + Math.PI) / (2 * Math.PI) / 5; });
    S.sqb.sort((a, b) => a.userData.k - b.userData.k); S.sqb.forEach((m, i) => m.userData.i = i);
    S.slab = K.prop(new T.Group()); box(S.slab, 2.8, .2, 2.8, .05, M.blockM[2], 0, 0, 0); [-.9, 0, .9].forEach(x => box(S.slab, .02, .205, 2.78, .005, M.cut, x, 0, 0));
    S.keyHeld = K.prop(new T.Group()); box(S.keyHeld, .42, .4, .42, .03, M.blockM[2], 0, .2, 0); E.mesh(new T.CylinderGeometry(S.topR + .12, S.topR - .02, BT, 40), M.blockM[0], S.keyHeld, 0, .4 + BT / 2, 0);
    // Jacob's tools in his right hand: aluminium snow shovel and a snow saw
    const wr = K.j.aR.wr;
    S.shovel = new T.Group(); wr.add(S.shovel); S.shovel.position.set(0, -.08, .02);
    tube(S.shovel, [0, .45, 0], [0, -.75, 0], .016, M.wood); tube(S.shovel, [-.07, .48, 0], [.07, .48, 0], .018, M.grip);
    const scoop = box(S.shovel, .3, .36, .02, .01, M.alu, 0, -.93, .04); scoop.rotation.x = .25; box(S.shovel, .3, .03, .06, .01, M.alu, 0, -.76, .02);
    S.saw = new T.Group(); wr.add(S.saw); S.saw.position.set(0, -.08, .02);
    box(S.saw, .035, .14, .05, .015, M.grip, 0, .02, 0); const bl = new T.Shape(); bl.moveTo(-.006, 0); for (let i = 0; i <= 16; i++) bl.lineTo(.03 + (i % 2) * .012, -i * .03); bl.lineTo(-.03, -.48); bl.lineTo(-.03, 0);
    const bm = E.mesh(new T.ExtrudeGeometry(bl, { depth: .004, bevelEnabled: false }), M.alu, S.saw, 0, -.06, -.002); bm.rotation.y = Math.PI / 2;
    // particles
    const Pp = (n, o) => { const q = E.particles(n, o); E.scene.add(q.pts); q.pts.visible = false; return q; };
    S.flakes = Pp(2200, { color: 0xffffff, size: .06, opacity: .9 }); S.burst = Pp(320, { color: 0xf4f7fb, size: .12, opacity: .95 }); S.chips = Pp(120, { color: 0xeef3f8, size: .06, opacity: 1 });
    S.wind = Pp(260, { color: 0xffffff, size: .05, opacity: .8 }); S.cold = Pp(260, { color: 0x6fa6e6, size: .14, opacity: .75 }); S.warm = Pp(160, { color: 0xffb36a, size: .09, opacity: .55, additive: true });
    S.haze = Pp(260, { color: 0x9a9a96, size: .45, opacity: .22 }); S.steam = Pp(200, { color: 0xd7dee6, size: .28, opacity: .7 }); S.drips = Pp(40, { color: 0x9ed4ff, size: .05, opacity: .95 }); S.spark = Pp(160, { color: 0xffffff, size: .035, opacity: 1, additive: true });
    S.fx = [S.flakes, S.burst, S.chips, S.wind, S.cold, S.warm, S.haze, S.steam, S.drips, S.spark];
  }
  function setup() { T = E.THREE; K = E.buildWorld(E, {}); mats(); winter(); pad(); dome(); props(); }

  /* ---------- state ---------- */
  const dm = new THREE.Matrix4(), dq = new THREE.Quaternion(), ds = new THREE.Vector3(), dp = new THREE.Vector3();
  function setK(st, o) {
    o = o || {}; S.pad.visible = true;
    const cut = !!o.cut, dig = st >= 6 ? (o.dig == null ? 1 : o.dig) : 0;
    S.padR.visible = !cut; S.wedgeInR.visible = !cut; S.section.visible = cut && dig > .05; S.secFull.visible = cut && dig <= .05;
    S.wedgeOut.visible = dig <= .05; S.trench[0].visible = dig > .05 && !cut; S.trench[1].visible = dig > .05;
    // stage 0 fort
    S.fort.visible = st === 0; if (st === 0) { const wl = o.wl == null ? 1 : o.wl, col = o.col == null ? -1 : o.col;
      S.fw.forEach((g, i) => { const u = E.cl(wl * 4 - i * .7, 0, 1); g.visible = u > 0; const piv = g.userData.piv; piv.scale.y = Math.max(.01, E.easeOutBack(u, 1.2)); piv.rotation.x = 0; piv.position.y = 0;
        if (col >= 0) { const k = E.cl(col / .7, 0, 1); piv.rotation.x = g.userData.so * (k * k * 1.15 + E.wobble(col - .7, .05, 3, 5)); piv.scale.y = 1 - .45 * k; } });
      const rf = o.roof == null ? 0 : o.roof; S.froof.visible = rf > 0; S.froof.scale.set(1, Math.max(.01, rf), 1); S.froof.position.y = 1.12 + .16 * rf;
      if (col >= 0) { S.froof.position.y = Math.max(.25, 1.28 - 4.9 * col * col); S.froof.scale.y = 1 - .5 * E.cl(col / .5, 0, 1); }
      const pl = col >= 0 ? E.easeOut(E.cl((col - .25) / .6, 0, 1)) : 0; S.pile.visible = pl > 0; S.pile.scale.set(1.75 * pl + .01, .75 * pl + .01, 1.75 * pl + .01); }
    // stage 1-2 square
    S.sq.visible = st === 1 || st === 2; if (S.sq.visible) { const sq = o.sq == null ? 1 : o.sq, N = S.sqb.length;
      S.sqb.forEach(m => { const u = E.cl(sq * (N + 3) - m.userData.i, 0, 3) / 3; m.visible = u > 0; m.position.copy(m.userData.base); m.position.y += (1 - E.easeOutBack(u, 1.3)) * .7; }); }
    // dome
    S.dome.visible = st >= 3; if (st >= 3) { const lay = st > 3 ? 1 : (o.lay == null ? 1 : o.lay), N = S.blocks.length, chink = st > 5 ? 1 : st === 5 ? (o.chink == null ? 0 : o.chink) : 0;
      S.blocks.forEach((m, i) => { const ud = m.userData, u = E.cl(lay * (N + 3) - i, 0, 3) / 3; const door = dig > .2 && ud.bottom < .78 && Math.abs(Math.atan2(Math.sin(ud.th - Math.PI / 2), Math.cos(ud.th - Math.PI / 2))) < .5;
        m.visible = u > 0 && !door && !(cut && ud.base.x > .02); m.position.copy(ud.base); m.position.y += (1 - E.easeOutBack(u, 1.4)) * .55;
        m.scale.set(.9 + .1 * chink, .95 + .05 * chink, 1); });
      const key = st > 4 ? 1 : st === 4 ? (o.key == null ? 0 : o.key) : 0; S.key.visible = key > 0; S.keyH[1].visible = !cut; S.key.position.y = S.topY - .02 + (o.keyY || 0);
      S.lumps.visible = chink > 0; if (chink > 0) { S.lumpD.forEach((L, i) => { const k = E.cl(chink * 1.4 - (i / S.lumpD.length) * .4, 0, 1) * L.s; const vis = !(cut && L.x > .02);
        dp.set(L.x, L.y, L.z); dq.setFromEuler(new THREE.Euler(-L.phi, Math.PI / 2 - L.th, 0, 'YXZ')); ds.set(vis ? k * .45 + .001 : .001, vis ? k * .85 + .001 : .001, vis ? k * .2 + .001 : .001); dm.compose(dp, dq, ds); S.lumps.setMatrixAt(i, dm); });
        S.lumps.instanceMatrix.needsUpdate = true; }
      S.tunnel.forEach((t2, i) => { t2.visible = dig > 0 && !(cut && i === 0); t2.scale.z = Math.max(.01, E.easeOutBack(E.cl(dig, 0, 1), 1.1)); });
      const bench = st > 7 ? 1 : st === 7 ? (o.bench == null ? 0 : o.bench) : 0; S.bench.visible = bench > 0; S.bench.scale.set(1, Math.max(.01, E.easeOutBack(bench, 1.3)), 1);
      S.bag.visible = st >= 7 && (o.bag == null ? bench >= 1 : o.bag); S.lamp.visible = st >= 8 || !!o.lamp; const li = o.light == null ? (st >= 8 ? .8 : 0) : o.light; S.light.intensity = li * 1.1; S.fill.intensity = cut ? 1.6 : 0; M.glassW.emissiveIntensity = li * 2;
      const vent = st > 8 ? 1 : st === 8 ? (o.vent == null ? 0 : o.vent) : 0; S.vent.visible = vent > 0; S.vent.scale.setScalar(Math.max(.01, E.easeOutBack(vent, 1.5)));
      const gl = st > 9 ? 1 : st === 9 ? (o.glaze == null ? 0 : o.glaze) : 0; S.glaze[0].visible = gl > 0; S.glaze[1].visible = gl > 0 && !cut; M.ice.opacity = .72 * gl; M.ice.color.setHex(o.wet ? 0xbfe2f6 : 0x6eaed8);
      S.glow.material.opacity = st >= 8 && !cut ? .7 * (o.glowK == null ? 1 : o.glowK) : 0; S.glow.visible = S.glow.material.opacity > 0; }
    S.dome.updateMatrixWorld(true); return S;
  }
  /* ---------- helpers ---------- */
  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const L3 = a => [CX + a[0], a[1], CZ + a[2]];
  const lk = (p, t, fov) => look(L3(p), L3(t), fov);
  const mvL = (p0, p1, t0, t1, u, fov) => E.move(L3(p0), L3(p1), L3(t0), L3(t1), u, fov || 50);
  const J = (x, z, ry, pose, face, y) => K.jacob(CX + x, CZ + z, ry, pose || 'stand', face || 'calm', E.t, y);
  const faceAt = (x, z) => (px, pz) => Math.atan2(x - px, z - pz);
  function faceCam(j, d, off, dy) { const h = head(j), ry = j.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(f.z, 0, -f.x); look([h.x + f.x * d + r.x * (off || 0), h.y + (dy || .06), h.z + f.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }
  const jl = (j, x, y, z) => { j.root.updateMatrixWorld(true); return j.root.localToWorld(V3(x, y, z)); };
  function snowfall(k) { S.flakes.pts.visible = true; S.flakes.pts.material.opacity = .9 * (k == null ? 1 : k); const t = E.t;
    S.flakes.set(q => [CX - 14 + q[0] * 28 + Math.sin(t * .6 + q[3] * 9) * .4, 9 - ((q[1] * 9 + t * .7 * (.7 + q[3] * .6)) % 9), CZ - 12 + q[2] * 26]); }
  function burst(o, age, n, sc) { S.burst.pts.visible = age >= 0 && age < 1.6; if (!S.burst.pts.visible) return; sc = sc || 1;
    S.burst.set(q => { const a = q[0] * 6.283, v = (.6 + q[1] * 1.8) * sc, tt = age * (.6 + q[3] * .5); return [o.x + Math.cos(a) * v * tt, Math.max(o.y * 0 + .02, o.y + (1 + q[2] * 2.2) * sc * tt - 4.9 * tt * tt), o.z + Math.sin(a) * v * tt]; }); }
  function chipsAt(o, t, dir) { S.chips.pts.visible = true; S.chips.set(q => { const tt = ((q[0] + t * 1.4) % 1) * .6; return [o.x + (dir ? dir.x : 0) * tt + (q[1] - .5) * .6 * tt, Math.max(0, o.y + (1.4 + q[2] * 1.2) * tt - 4.9 * tt * tt), o.z + (dir ? dir.z : 0) * tt + (q[3] - .5) * .6 * tt]; }); }
  // repeated strike: tau runs -0.6 .. +0.6 every period, the first strike lands 0.6 s after t0
  const rep = (t0, per) => ((Math.max(0, E.t - t0) % (per || 1.2)) - .6);
  // the roof slab's path: tilts and slides off the square (ts), flies over the fence, lands at the pool and skates across the ice
  const SLK = [[0, 0, 2.55, 0], [.45, 1.45, 2.45, -.3], [.85, 2.7, .62, -.15], [1.1, 3.7, .14, 0], [1.22, 4.1, .45, .3], [1.32, 4.45, 1.15, .45], [1.45, 5.1, 1.72, .3], [1.55, 5.6, 1.95, .2], [1.7, 6.35, 2.15, .1], [1.95, 7.9, 1.3, -.05], [2.2, 8.9, .33, 0]];
  const SLC = new THREE.CatmullRomCurve3(SLK.map(k => new THREE.Vector3(k[1], k[2], k[3])));
  function slabAt(ts) { const d = E.t - ts; let x = 0, y = SLK[0][2], rz = 0, ry = 0, landed = -1;
    if (d > 0 && d < 2.2) { let i = 1; while (SLK[i][0] < d) i++; const f = (d - SLK[i - 1][0]) / (SLK[i][0] - SLK[i - 1][0]), q = SLC.getPoint((i - 1 + f) / (SLK.length - 1)); x = q.x; y = q.y; rz = q.z; }
    else if (d >= 2.2) { landed = d - 2.2; const tau = Math.min(2, landed); x = 8.9 + 5 * tau - 1.25 * tau * tau; y = .33 + Math.abs(E.wobble(landed, .06, 3, 6)); rz = E.wobble(landed, .2, 2.5, 4); ry = 2.6 * tau - .65 * tau * tau; }
    return { p: cw(x, y, 0), rz, ry, landed }; }
  function placeSlab(ts) { const s = slabAt(ts); S.slab.visible = true; S.slab.position.copy(s.p); S.slab.rotation.set(0, s.ry, s.rz); return s; }

  const beats = [
    [ // 0 Your friend Jacob wants to sleep outside in the snow. He shovels fluffy snow into four walls.
      (E, u, s) => { snowfall(); const wl = E.cl((E.t - W(0, 'shovels') + .1) / 2.4, 0, 1); setK(0, { wl, roof: 0 }); S.shovel.visible = true;
        const j = J(1.6, .3, -Math.PI / 2 + .4, 'stand', E.t > W(0, 'shovels') ? 'focus' : 'happy', F0); const at = jl(j, .24, .02, .66);
        j.act('hammer', rep(.35, 1.2), { at }); if (wl > 0 && wl < 1) chipsAt(at, E.t, V3(-.7, 0, -.7));
        mvL([3.0, 1.9, 6.0], [2.5, 1.75, 5.2], [1.0, .95, .2], [1.0, .95, .2], E.smooth(u), 50); },
      // Boom, he has an igloo. He piles on a roof...
      (E, u, s) => { snowfall(); const tp = W(0, 'piles'); const rf = E.cl((E.t - tp) / 1.6, 0, 1); setK(0, { roof: E.easeOutBack(rf, 1.2) }); S.shovel.visible = true;
        const j = J(1.6, .3, -Math.PI / 2 + .4, 'stand', E.t < tp ? 'proud' : 'focus', F0); const at = jl(j, .2, .85, .6);
        if (E.t < tp - .1) j.act('present', E.t - W(0, 'igloo'), { side: 'L' }); else if (E.t < tp + .5) j.reach('R', at, { w: E.smooth((E.t - tp + .1) / .6), hand: 'grip' }); else { j.act('hammer', rep(tp + .5, 1.1), { at }); if (rf < 1) chipsAt(at, E.t, V3(-.5, .2, -.5)); }
        mvL([3.0, 1.75, 4.4], [2.7, 1.85, 4.0], [1.0, 1.05, .2], [1.0, 1.05, .2], E.smooth(u), 50); },
      // and the whole thing caves in on him. Jacob. Come on, bro.
      (E, u, s) => { snowfall(); const tc = W(0, 'caves') - .05, col = E.t - tc; setK(0, { roof: 1, col }); S.shovel.visible = E.t < tc + .3;
        if (col > -.1) burst(cw(.7, F0 + .6, .2), col - .1, 1, 1.1); if (col > .25 && col < .45) E.shake = .08;
        const pj = E.easeOut(E.cl((col - .2) / .5, 0, 1)); S.pileJ.visible = pj > 0; S.pileJ.position.copy(cw(1.6, F0, .3)); S.pileJ.scale.set(.85 * pj + .01, .68 * pj + .01, .85 * pj + .01);
        const tf = W(0, 'Jacob', 1); const j = J(1.6, .3, -Math.PI / 2 + .55, 'stand', E.t < tf ? 'shock' : 'tired', F0);
        if (E.t < tf - .05) j.act('flinch', col - .15); else j.act('facepalm', E.t - tf - .6, { side: 'L' });
        const k = E.smooth(E.cl((E.t - (tf - .9)) / 1.4, 0, 1)); const h = head(j), ry = j.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(f.z, 0, -f.x);
        const pw = L3([3.2, 2.2, 5.6]), tw = L3([.9, .8, .3]), pc = [h.x + f.x * 1.7 + r.x * .35, h.y + .08, h.z + f.z * 1.7 + r.z * .35], tcm = [h.x, h.y - .05, h.z];
        E.move(pw, pc, tw, tcm, k, 50); }
    ],
    [ // 1 So he saws chunks out of hard, wind packed snow.
      (E, u, s) => { snowfall(); setK(1, { sq: 0 }); S.sq.visible = false; S.saw.visible = true; const D = S.D, tp = W(1, 'snow') + .1, pu = E.cl((E.t - tp) / .7, 0, 1);
        S.cutBlock.visible = true; S.slot.visible = pu > 0; S.cutBlock.position.set(-.25 + pu * .1, .8 + E.easeOutBack(pu, 1.6) * .42, .55 - pu * .2); S.cutBlock.rotation.z = pu * .12;
        const j = J(D.x - CX - .05, D.z - CZ + 1.42, Math.PI, 'stand', 'focus', 0); const prog = E.cl((E.t - W(1, 'saws')) / 2.0, 0, 1);
        const at = V3(D.x - .2, 1.04 - prog * .12, D.z + .62 + Math.sin(Math.max(0, E.t - W(1, 'saws')) * 7) * .1);
        if (E.t < tp - .1) { j.act('grip', E.t - W(1, 'saws') - .2, { at: [null, at], hands: 'grip' }); if (prog > 0) chipsAt(at, E.t, V3(.3, 0, .5)); } else j.act('present', E.t - tp - .7, { side: 'L', dir: [-.7, .2, .7] });
        look([D.x + 3.3, 1.55, D.z + 1.6], [D.x - .15, 1.0, D.z + .95], 50); },
      // These are snow blocks. They're mostly trapped air, so they hold in heat.
      (E, u, s) => { snowfall(); const sq = E.cl((E.t - W(1, "They're") + .3) / 3.6, 0, 1); setK(1, { sq }); S.stack.visible = true;
        const j = J(-1.7, 1.6, 2.33, 'stand', 'focus', F0); j.act('present', E.t - W(1, 'air'), { side: 'R' });
        const k = E.smooth(E.cl((E.t - W(1, "They're") + .4) / 3.2, 0, 1)); mvL([3.4, .95, 4.05], [4.8, 3.3, 8.6], [2.55, .3, 2.7], [0, 1.0, 0], k, 50); }
    ],
    [ // 2 But he stacks a square, and the flat roof slides off
      (E, u, s) => { snowfall(); const sq = E.cl(.85 + (E.t - W(2, 'But') + .2) / 2.2, 0, 1); setK(2, { sq }); const tr = W(2, 'stacks') + .7, ts = W(2, 'slides');
        if (E.t < ts) { const k = E.spring(E.t - tr, 2.2, .5); S.slab.visible = E.t > tr; S.slab.position.copy(cw(0, F0 + 2.1 + (1 - k) * 1.0, 0)); S.slab.rotation.set(0, 0, 0); if (E.t > tr + .25 && E.t < tr + .4) E.shake = .05; } else placeSlab(ts);
        const j = J(-1.7, 1.6, 2.33, 'stand', E.t > ts + .3 ? 'shock' : 'focus', F0); j.act('point', E.t - W(2, 'flat') - .1, { dir: [.1, .6, .8] });
        look(L3([2.6, 3.2, 12.2]), L3([2.6, 1.3, 0]), 50); },
      // and skates across the neighbor's frozen pool.
      (E, u, s) => { snowfall(); setK(2); const sl = placeSlab(W(2, 'slides')); if (sl.landed >= 0 && sl.landed < .2) E.shake = .06; if (sl.landed >= 0) burst(sl.p.clone().setY(.35), sl.landed, 1, .5);
        const p = sl.p, k = E.smooth(u); look([17.8 - k * .5, 2.9, 8.8], [E.lp(p.x, 16, .35), E.lp(p.y, .6, .5), E.lp(p.z, 0, .3)], 50); },
      // That's an L.
      (E, u, s) => { snowfall(); setK(2); const j = J(-1.7, 1.9, .35, 'stand', 'tired', F0); j.act('shrug', E.t - W(2, 'L')); faceCam(j, 1.6, -.3); }
    ],
    [ // 3 So he lays them in a circle, in one spiral that climbs,
      (E, u, s) => { snowfall(); const lay = E.cl((E.t - W(3, 'lays') + .2) / (W(3, 'This') + .5 - W(3, 'lays')), 0, 1); setK(3, { lay }); const j = J(2.0, 1.2, -2.11, 'stand', 'focus', F0);
        j.act('present', E.t - W(3, 'circle'), { side: 'R' }); mvL([5.2, 4.8, 6.4], [4.8, 4.4, 6.0], [0, .8, 0], [0, .9, 0], E.smooth(u), 50); },
      // each block leaning in a bit more.
      (E, u, s) => { snowfall(); const lay = E.cl((E.t - W(3, 'lays') + .2) / (W(3, 'This') + .5 - W(3, 'lays')), 0, 1); setK(3, { lay });
        mvL([2.9, 2.2, 1.9], [2.6, 2.4, 1.6], [.8, 1.4, .4], [.6, 1.6, .3], E.smooth(u), 50); },
      // This is a catenary dome. The weight just squeezes the snow.
      (E, u, s) => { snowfall(); const lay = E.cl((E.t - W(3, 'lays') + .2) / (W(3, 'This') + .5 - W(3, 'lays')), 0, 1); setK(3, { lay }); const j = J(.9, 2.05, -2.73, 'stand', 'proud', F0);
        j.act('present', E.t - W(3, 'catenary'), { side: 'R' }); mvL([-.9, 1.5, 7.4], [.6, 1.7, 7.1], [0, 1.25, 0], [.2, 1.25, 0], E.smooth(u), 50); }
    ],
    [ // 4 But there's a hole at the top. So he shapes one last block (cutaway, Jacob inside)
      (E, u, s) => { snowfall(.6); setK(4, { key: 0, cut: true }); const tsw = W(4, 'shapes') - .05; S.saw.visible = true;
        const ped = cw(.42, F0, -.12); const j = J(-.35, .1, Math.PI / 2, 'stand', E.t < tsw ? 'tired' : 'focus', F0);
        S.keyHeld.visible = true; S.keyHeld.position.copy(ped);
        { const at = V3(ped.x - .02 + Math.sin(Math.max(0, E.t - W(4, 'hole')) * 7) * .1, F0 + .4 + BT + .01, ped.z - .14); j.act('grip', E.t - W(4, 'hole') - .2, { at: [null, at], hands: 'grip' }); if (E.t > W(4, 'hole')) chipsAt(at, E.t, V3(.4, 0, 0)); }
        lk([3.5, 2.0, 1.7], [-.1, 1.75, 0], 50); },
      // and drops it in. This is the key block.
      (E, u, s) => { snowfall(); const kd = E.t - W(4, 'drops'); setK(4, { key: 1, keyY: E.fallY(kd, 1.1, .15) }); const land = Math.sqrt(2.2 / 9.81);
        if (kd > land - .02 && kd < land + .12) E.shake = .06; burst(cw(0, F0 + S.topY + .1, 0), kd - land, 1, .35); mvL([2.9, 4.5, 3.5], [2.5, 4.2, 3.0], [0, 2.3, 0], [0, 2.35, 0], E.smooth(u), 50); }
    ],
    [ // 5 But wind whistles through the cracks. (cutaway)
      (E, u, s) => { snowfall(.6); setK(5, { chink: 0, cut: true }); const j = J(-.3, .25, Math.PI / 2, 'stand', 'cold', F0); j.tint('cold', .45); j.act('flinch', E.t - W(5, 'whistles') - .1);
        S.wind.pts.visible = true; S.wind.set(q => { const ph = (q[0] + E.t * 1.3) % 1; return [CX - 2.4 + ph * 3.2, F0 + .3 + q[1] * 1.6 + Math.sin(ph * 9 + q[2] * 6) * .05, CZ - 1.1 + q[2] * 2.2]; });
        lk([3.1, 1.7, 1.0], [-.5, 1.3, 0], 50); },
      // So he packs loose snow into every gap.
      (E, u, s) => { snowfall(); const ch = E.cl((E.t - W(5, 'packs') + .1) / 2.2, 0, 1); setK(5, { chink: ch }); const th = Math.PI / 4, yy = 1.25, ro = rAtY(yy) + BT / 2 + .02;
        const pts = [th - .12, th + .12].map(a => cw(ro * Math.cos(a), F0 + yy, ro * Math.sin(a))); const rr = ro + .5; const j = J(rr * Math.cos(th), rr * Math.sin(th), Math.atan2(-Math.cos(th), -Math.sin(th)), 'stand', 'focus', F0);
        const lp = pts.map(p => j.root.worldToLocal(p.clone())); const at = lp[0].x < lp[1].x ? pts : [pts[1], pts[0]];
        j.act('push', E.t - W(5, 'packs') - .4, { at }); if (ch > 0 && ch < 1) chipsAt(at[1], E.t, V3(0, .2, 0));
        const a2 = th + 1.0, rc = 4.4; mvL([rc * Math.cos(a2), 1.8, rc * Math.sin(a2)], [(rc - .3) * Math.cos(a2 - .08), 1.8, (rc - .3) * Math.sin(a2 - .08)], [1.5 * Math.cos(th), 1.4, 1.5 * Math.sin(th)], [1.5 * Math.cos(th), 1.4, 1.5 * Math.sin(th)], E.smooth(u), 50); },
      // This is called chinking.
      (E, u, s) => { snowfall(); setK(6, { dig: 0 }); const a = Math.PI / 4 - .3, k = E.smooth(u);
        mvL([2.9 * Math.cos(a), 1.65, 2.9 * Math.sin(a)], [2.6 * Math.cos(a + .1), 1.6, 2.6 * Math.sin(a + .1)], [1.5 * Math.cos(a), 1.2, 1.5 * Math.sin(a)], [1.5 * Math.cos(a + .1), 1.2, 1.5 * Math.sin(a + .1)], k, 50); }
    ],
    [ // 6 But he's stuck outside, with no door. Bro thought he cooked.
      (E, u, s) => { snowfall(); setK(6, { dig: 0 }); const j = K.walk(K.j, [CX + 2.35, CZ - .3], [CX + 1.35, CZ + 1.95], s, { speed: 1.4, y: F0, faceTo: .45, face: E.t > W(6, 'door') ? 'tired' : 'calm' });
        const tsw = W(6, 'Bro') + .3; if (E.t < tsw) j.act('scratchHead', E.t - W(6, 'door') - .3); else j.act('shrug', E.t - W(6, 'cooked') - .1);
        mvL([2.2, 2.4, 8.0], [1.9, 2.5, 7.6], [.6, 1.1, .6], [.7, 1.1, .7], E.smooth(u), 50); },
      // So he digs a tunnel that dips below the floor.
      (E, u, s) => { snowfall(); const dig = E.cl((E.t - W(6, 'digs') + .1) / 2.4, 0, 1); setK(6, { dig }); S.shovel.visible = true; const j = J(1.2, 3.55, -Math.PI / 2 + .25, 'stand', 'focus', 0);
        const at = jl(j, .22, .02, .66); j.act('hammer', rep(W(6, 'digs') - .6, 1.2), { at }); if (dig < 1) chipsAt(cw(0, .05, 1.42 + 2.2 * dig), E.t, V3(.8, 0, .3));
        mvL([4.3, 2.4, 7.5], [3.9, 2.5, 7.2], [.2, .5, 2.4], [.1, .5, 2.3], E.smooth(u), 50); },
      // This is a cold trap. Cold air sinks and stays down there. (cutaway section)
      (E, u, s) => { snowfall(.5); setK(6, { cut: true }); const j = J(-.45, .15, Math.PI / 2, 'stand', 'focus', F0); j.act('point', E.t - W(6, 'trap'), { dir: [-.65, -.45, .6] });
        const tc = W(6, 'Cold', 1); S.cold.pts.visible = E.t > tc - .3; if (S.cold.pts.visible) { const age = E.t - tc + .3; S.cold.set(q => { const ph = (q[0] + age * .35) % 1, z = 1.0 + q[1] * 2.5, sink = Math.min(1, ph * 1.6);
          return [CX - .45 + q[2] * .9, Math.max(.06, F0 + .4 - sink * (z > 1.5 ? .85 : .35) + q[3] * .12), CZ + z]; }); }
        mvL([3.6, 1.9, 3.1], [3.4, 1.85, 3.2], [-.4, .8, 1.0], [-.4, .75, 1.1], E.smooth(u), 50); }
    ],
    [ // 7 But on the floor, he's still cold. (cutaway)
      (E, u, s) => { snowfall(.5); setK(7, { bench: 0, cut: true }); const j = J(-.15, .75, 0, 'lie', 'cold', F0); j.tint('cold', .5); const h = head(j); look([h.x + 1.7, h.y + 1.0, h.z + .9], [h.x, h.y, h.z + .35], 50); },
      // So he builds a raised snow bench.
      (E, u, s) => { snowfall(.5); const b = E.cl((E.t - W(7, 'builds') + .1) / 1.4, 0, 1); setK(7, { bench: b, bag: false, cut: true }); if (b > 0 && b < 1) burst(cw(-.9, F0 + .3, 0), (E.t - W(7, 'builds')) % .8, 1, .4);
        const j = J(.1, -1.05, -.76, 'stand', 'focus', F0); j.act('present', E.t - W(7, 'bench'), { side: 'R' }); mvL([3.9, 2.1, .0], [3.7, 2.1, -.1], [-.4, .9, -.4], [-.4, .9, -.45], E.smooth(u), 50); },
      // This is a sleeping platform. Warm air rises, so up here is warmer.
      (E, u, s) => { snowfall(.5); setK(7, { bench: 1, cut: true }); const j = J(-.85, .95, 0, 'lie', 'happy', F0 + .53);
        const tw = W(7, 'Warm'); S.warm.pts.visible = E.t > tw - .3; if (S.warm.pts.visible) S.warm.set(q => { const ph = (q[0] + E.t * .3) % 1; return [CX - 1.3 + q[1] * 1.6, F0 + .2 + ph * 1.8, CZ - 1.0 + q[2] * 2.0]; });
        mvL([2.4, 1.9, 1.6], [2.1, 1.75, 1.4], [-.8, 1.0, 0], [-.8, 1.0, -.1], E.smooth(u), 50); }
    ],
    [ // 8 But with a lamp on, the air gets stuffy. (cutaway)
      (E, u, s) => { snowfall(.5); const hz = E.cl((E.t - W(8, 'lamp')) / 1.8, 0, 1); setK(8, { vent: 0, cut: true, light: E.cl((E.t - W(8, 'lamp') + .2) / .3, 0, 1) * .8 });
        S.haze.pts.visible = hz > 0; S.haze.pts.material.opacity = .26 * hz; S.haze.set(q => [CX - 1.2 + q[0] * 1.4 + Math.sin(E.t * .5 + q[3] * 6) * .1, F0 + .6 + q[1] * 1.4, CZ - 1.0 + q[2] * 2.0]);
        const j = J(-.62, -.3, Math.PI / 2, 'sit', 'tired', F0 + .03); j.act('shrug', E.t - W(8, 'stuffy')); mvL([2.6, 1.6, .5], [2.4, 1.6, .3], [-.6, 1.2, -.1], [-.6, 1.2, -.2], E.smooth(u), 50); },
      // So he pokes a small hole near the top. This is a vent.
      (E, u, s) => { snowfall(); const tp = W(8, 'pokes'), pk = E.t - tp, v = E.cl((pk - .5) / .4, 0, 1); setK(8, { vent: v, glowK: 1 });
        S.pole.visible = pk > 0 && pk < 1.4; if (S.pole.visible) { const out = Math.sin(E.cl(pk / 1.4, 0, 1) * Math.PI) * .35; const vp = S.vent.position.clone().addScaledVector(S.ventN, out - .45); S.pole.position.copy(vp); S.pole.quaternion.setFromUnitVectors(V3(0, 1, 0), S.ventN); }
        const st = E.t - tp - .9; S.steam.pts.visible = st > 0; if (st > 0) { const o = S.dome.localToWorld(S.vent.position.clone()); S.steam.set(q => { const ph = (q[0] + E.t * .35) % 1; return [o.x + S.ventN.x * .2 + ph * .8 + (q[1] - .5) * .3 * ph, o.y + ph * 1.6, o.z + S.ventN.z * .2 + (q[2] - .5) * .3 * ph]; }); S.steam.pts.material.opacity = .7 * E.cl(st, 0, 1); }
        const vw = S.dome.localToWorld(S.vent.position.clone()), n = S.ventN, hl = Math.hypot(n.x, n.z), k = E.smooth(u), d = 2.5 - k * .7; look([vw.x + n.x / hl * d, vw.y + .35, vw.z + n.z / hl * d], [vw.x, vw.y + .3, vw.z], 50); }
    ],
    [ // 9 But the walls start to drip. (cutaway)
      (E, u, s) => { snowfall(.5); setK(9, { glaze: 0, cut: true }); const j = J(-.62, -.3, Math.PI / 2, 'sit', 'calm', F0 + .03); const h = head(j); const th = W(9, 'drip') + .05;
        S.drips.pts.visible = true; S.drips.set((q, i) => { if (i === 0) { const d = E.t - (th - .45); return d < 0 ? [h.x, F0 + 2.1, h.z] : d < .45 ? [h.x, F0 + 2.1 - 4.9 * d * d * (F0 + 2.1 - h.y - .12) / (4.9 * .2025), h.z] : [h.x, -9, h.z]; }
          const ph = (q[0] + E.t * .8) % 1; return [CX - 1.2 + q[1] * 1.1, F0 + 1.9 - ph * ph * 1.9, CZ - .9 + q[2] * 1.8]; });
        if (E.t > th - .05) { j.act('flinch', E.t - th); j.face('shock', E.t); } mvL([2.0, 1.7, .2], [1.8, 1.7, .1], [-.6, 1.4, -.25], [-.6, 1.4, -.3], E.smooth(u), 50); },
      // So he lets the inside melt a little, then freeze again.
      (E, u, s) => { snowfall(.5); const g1 = E.cl((E.t - W(9, 'melt') + .2) / 1.0, 0, 1), fz = E.t > W(9, 'freeze'); setK(9, { glaze: g1, wet: !fz, cut: true, light: 1.1 });
        const j = J(-.62, -.3, Math.PI / 2, 'sit', 'focus', F0 + .03); j.act('present', E.t - W(9, 'freeze'), { side: 'L', dir: [-.75, .35, .55] });
        S.spark.pts.visible = fz; if (fz) S.spark.set(q => { const P = prof(q[0] * (S.sEnd - .3)), a = Math.PI * (1 + q[1]); const r = P.r - BT / 2 - .02; return [CX + r * Math.cos(a), F0 + P.y + Math.sin(E.t * 9 + q[2] * 20) * .002, CZ + r * Math.sin(a)]; });
        mvL([3.0, 1.9, 1.0], [2.8, 1.9, .8], [-.7, 1.3, 0], [-.7, 1.3, -.1], E.smooth(u), 50); },
      // This is an ice glaze. It makes the walls stronger.
      (E, u, s) => { snowfall(.5); setK(9, { glaze: 1, cut: true, light: 1.1 }); S.spark.pts.visible = true; S.spark.set(q => { const P = prof(q[0] * (S.sEnd - .3)), a = Math.PI * (1 + q[1]); const r = P.r - BT / 2 - .02; return [CX + r * Math.cos(a), F0 + P.y, CZ + r * Math.sin(a)]; });
        S.spark.pts.material.opacity = .6 + .4 * Math.sin(E.t * 7); mvL([.9, 1.6, 1.2], [.7, 1.5, 1.0], [-1.4, 1.2, -.5], [-1.4, 1.3, -.6], E.smooth(u), 50); }
    ],
    [ // 10 Lowkey cozy. Great job, Jacob.
      (E, u, s) => { snowfall(.5); setK(10, { cut: true, light: 1 }); J(-.85, .95, 0, 'lie', 'happy', F0 + .53); mvL([2.2, 1.85, 1.5], [1.9, 1.65, 1.3], [-.8, 1.0, 0], [-.8, 1.0, -.1], E.smooth(u), 50); },
      // You built an igloo. What should he build next?
      (E, u, s) => { snowfall(); setK(10, { light: 1 }); J(1.55, 3.55, .05, 'wave', 'happy', 0);
        const st = S.steam; st.pts.visible = true; const o = S.dome.localToWorld(S.vent.position.clone()); st.set(q => { const ph = (q[0] + E.t * .35) % 1; return [o.x + S.ventN.x * .2 + ph * .8 + (q[1] - .5) * .3 * ph, o.y + ph * 1.6, o.z + S.ventN.z * .2 + (q[2] - .5) * .3 * ph]; });
        mvL([2.6, 2.1, 7.6], [2.3, 2.2, 7.2], [.3, 1.05, 1.4], [.3, 1.1, 1.4], E.smooth(u), 50); }
    ]
  ];
  const cuts = [['Boom', 'caves'], ['These'], ['skates', "That's"], ['each', 'This'], ['drops'], ['So', 'This'], ['So', 'This'], ['So', 'This'], ['So'], ['So', 'This'], ['You']];
  const pre = () => { K.reset(); S.fx.forEach(p => p.pts.visible = false); S.shovel.visible = false; S.saw.visible = false; S.pileJ.visible = false; S.pole.visible = false; S.drift.visible = true;
    S.cutBlock.visible = false; S.slot.visible = false; S.cuts.forEach(c => c.visible = true); if (S.keyHeld) S.keyHeld.visible = false; S.light.intensity = 0; S.fill.intensity = 0; M.glassW.emissiveIntensity = 0; K.j.tint('cold', 0);
    S.haze.pts.material.opacity = .22; S.steam.pts.material.opacity = .7; S.spark.pts.material.opacity = 1; };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setK(10, { light: 1 }); snowfall(); lk([2.4, 1.6, 5.9], [-.1, 1.05, .2], 50); },
    (E_, u, s) => { pre(); setK(10, { light: 1 }); const j = J(.95, 3.85, .1, 'stand', 'happy', 0); faceCam(j, 1.25, .2); },
    (E_, u, s) => { pre(); setK(10, { cut: true, light: 1 }); J(-.85, .95, 0, 'lie', 'happy', F0 + .53); lk([3.2, 2.1, 1.6], [-.6, 1.0, 0], 50); },
    (E_, u, s) => { pre(); setK(2); S.slab.visible = true; S.slab.position.copy(cw(0, F0 + 2.1, 0)); look(L3([4.5, 2.6, 6.5]), L3([0, 1.2, 0]), 50); },
    (E_, u, s) => { pre(); setK(10, { cut: true, light: 1 }); lk([3.5, 2.5, 2.5], [-.3, .45, 1.5], 50); },
  ];
  return { setup, beats, cuts, heroShots };
})();
