/* Build format test: "Jacob builds a rocket in your backyard".
   One sunny suburban world (your yard, your house, the neighbor's pool) plus an engine test stand,
   the full rocket, and a space set. Cuts land on spoken words (SCENE.cuts).                        */
const SCENE = (() => {
  let T; const S = {};
  const POOL = [19, 0, -1];            // neighbor's pool centre
  const PAD = [0, 0, 2];               // launch pad
  const HOUSE = [-2, 0, -20];          // your house
  const STAND = [-5.5, 0, 5];          // engine test stand

  /* ---------- small builders ---------- */
  function lathe(prof, seg) { return new T.LatheGeometry(prof.map(p => new T.Vector2(p[0], p[1])), seg || 40); }
  function house(g, x, z, body, roof, rot) {
    const h = new T.Group(); h.position.set(x, 0, z); h.rotation.y = rot || 0; g.add(h);
    E_.mesh(new T.RoundedBoxGeometry(12, 6, 8, 2, .15), E_.std(body, { roughness: .8 }), h, 0, 3, 0);
    const rg = new T.CylinderGeometry(5.4, 5.4, 12.8, 3, 1); rg.rotateZ(Math.PI / 2); rg.rotateX(-Math.PI / 2); rg.scale(1, .62, 1);
    E_.mesh(rg, E_.std(roof, { roughness: .7 }), h, 0, 6 + 2.7 * .62, 0);
    const gl = E_.std(0x2b4f73, { roughness: .1, metalness: .3 }), fr = E_.std(0xffffff, { roughness: .6 });
    [[-3.6, 4.1], [3.6, 4.1], [-3.6, 1.7], [3.6, 1.7]].forEach(p => { E_.mesh(new T.BoxGeometry(2.1, 1.5, .1), fr, h, p[0], p[1], 4.02); E_.mesh(new T.BoxGeometry(1.8, 1.2, .12), gl, h, p[0], p[1], 4.04); });
    E_.mesh(new T.BoxGeometry(1.6, 2.8, .14), E_.std(0x8a4b2a, { roughness: .6 }), h, 0, 1.4, 4.03);
    E_.mesh(new T.BoxGeometry(1.6, 1.3, .1), fr, h, 0, 4.1, 4.02); E_.mesh(new T.BoxGeometry(1.3, 1.0, .12), gl, h, 0, 4.1, 4.04);
    return h;
  }
  function tree(g, x, z, s) {
    const t = new T.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); g.add(t);
    E_.mesh(new T.CylinderGeometry(.25, .35, 3, 8), E_.std(0x6b4a2f, { roughness: .9 }), t, 0, 1.5, 0);
    const lm = E_.std(0x3f9a3a, { roughness: .85 });
    [[0, 4, 0, 1.9], [1, 3.4, .4, 1.3], [-.9, 3.5, -.3, 1.4], [.2, 5, .2, 1.3]].forEach(q => E_.mesh(new T.IcosahedronGeometry(q[3], 1), lm, t, q[0], q[1], q[2]));
  }
  function fenceLine(g, a, b) {
    const m = E_.std(0xe9dcc4, { roughness: .8 }), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), n = Math.floor(L / .5);
    for (let i = 0; i <= n; i++) { const k = i / n; E_.mesh(new T.BoxGeometry(.38, 1.8, .08), m, g, a[0] + dx * k, .9, a[1] + dz * k).rotation.y = -Math.atan2(dz, dx); }
    [.5, 1.4].forEach(y => { const r = E_.mesh(new T.BoxGeometry(L, .12, .06), m, g, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); r.rotation.y = -Math.atan2(dz, dx); });
  }
  let E_;

  /* ---------- the bottle rocket: 40 taped soda bottles ---------- */
  function bottleRocket() {
    const g = new T.Group();
    const bg = lathe([[0, 0], [.055, 0], [.06, .02], [.06, .22], [.05, .27], [.022, .31], [.02, .34], [0, .34]], 18);
    const bm = new T.MeshStandardMaterial({ color: 0xa9e3d2, roughness: .15, metalness: 0, transparent: true, opacity: .7 });
    const lab = E_.std(0xd8262a, { roughness: .5 }), cap = E_.std(0x1f5fd1, { roughness: .4 });
    const hex = [[0, 0]]; for (let i = 0; i < 6; i++) hex.push([Math.cos(i * 1.047) * .125, Math.sin(i * 1.047) * .125]);
    for (let i = 0; i < 6; i++) hex.push([Math.cos(i * 1.047 + .52) * .225, Math.sin(i * 1.047 + .52) * .225]);
    let c = 0;
    for (let layer = 0; layer < 3; layer++) hex.forEach(p => { if (c >= 39) return; c++;
      const y = layer * .34; E_.mesh(bg, bm, g, p[0], y, p[1]); E_.mesh(new T.CylinderGeometry(.062, .062, .07, 18, 1, true), lab, g, p[0], y + .12, p[1]); E_.mesh(new T.CylinderGeometry(.022, .022, .02, 10), cap, g, p[0], y + .345, p[1]); });
    E_.mesh(bg, bm, g, 0, 1.02, 0).scale.set(1.2, 1.2, 1.2);                     // bottle #40 is the nose
    const tape = E_.std(0x9aa0a6, { roughness: .35, metalness: .4 });
    [.06, .3, .55, .78, .98].forEach(y => E_.mesh(new T.CylinderGeometry(.3, .3, .05, 32, 1, true), tape, g, 0, y, 0));
    return g;
  }

  /* ---------- rocket engine (test stand / closeups) ---------- */
  function engine() {
    const g = new T.Group();
    S.hot = new T.MeshStandardMaterial({ color: 0x9da4ad, roughness: .35, metalness: .75, emissive: 0x000000 });
    S.chamber = E_.mesh(lathe([[0, 1.15], [.22, 1.12], [.36, 1.0], [.38, .85], [.38, .45], [.3, .3], [.16, .16], [.15, .12]]), S.hot, g);
    E_.mesh(new T.CylinderGeometry(.42, .42, .1, 40), E_.std(0x55595f, { metalness: .7, roughness: .4 }), g, 0, 1.17, 0);   // injector plate
    // feed lines: blue = oxygen, orange = fuel
    S.lineO = E_.mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-.15, 1.2, 0), new T.Vector3(-.2, 1.7, 0), new T.Vector3(-1.2, 1.4, -1.0), new T.Vector3(-1.6, 1.2, -1.4)]), 30, .05, 10), E_.std(0x2e7fe8, { roughness: .4 }), g);
    S.lineF = E_.mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.15, 1.2, 0), new T.Vector3(.2, 1.7, 0), new T.Vector3(1.2, 1.4, -1.0), new T.Vector3(1.6, 1.2, -1.4)]), 30, .05, 10), E_.std(0xf08a1c, { roughness: .4 }), g);
    // regenerative cooling: a blue coil wrapped around the chamber wall
    const pts = []; for (let i = 0; i <= 260; i++) { const a = i / 260 * Math.PI * 2 * 11, y = .3 + i / 260 * .82; const r = y < .45 ? .3 + (y - .3) / .15 * .085 : .392; pts.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    S.coilCurve = new T.CatmullRomCurve3(pts);
    S.coil = E_.mesh(new T.TubeGeometry(S.coilCurve, 600, .022, 6), E_.std(0x4fb6ff, { roughness: .3, metalness: .4, emissive: 0x0b3d66, emissiveIntensity: .6 }), g);
    S.flow = E_.particles(260, { color: 0xbfe9ff, size: .06, opacity: .95, additive: true }); g.add(S.flow.pts);
    // bell nozzle
    S.nozzle = E_.mesh(lathe([[.16, .14], [.2, .05], [.3, -.25], [.45, -.7], [.58, -1.15], [.6, -1.2]], 48), new T.MeshStandardMaterial({ color: 0x6d737b, roughness: .3, metalness: .85, side: T.DoubleSide }), g);
    // gimbal: ring + pins
    S.gimbal = new T.Group(); g.add(S.gimbal);
    E_.mesh(new T.TorusGeometry(.5, .05, 10, 40), E_.std(0xf2c230, { metalness: .6, roughness: .3 }), S.gimbal, 0, 1.0, 0).rotation.x = Math.PI / 2;
    [-1, 1].forEach(s => E_.mesh(new T.CylinderGeometry(.07, .07, .35, 12), E_.std(0xf2c230, { metalness: .6, roughness: .3 }), S.gimbal, s * .62, 1.0, 0).rotation.z = Math.PI / 2);
    // drips of molten metal
    S.drips = E_.particles(90, { color: 0xffa040, size: .09, opacity: 1, additive: true }); g.add(S.drips.pts);
    return g;
  }

  /* ---------- full rocket: stage 1 + stage 2 + capsule ---------- */
  function rocket() {
    const r = new T.Group(), white = E_.std(0xf4f5f7, { roughness: .45 }), red = E_.std(0xd8262a, { roughness: .5 }), dark = E_.std(0x24272c, { roughness: .5 });
    S.s1 = new T.Group(); r.add(S.s1);
    S.s1body = E_.mesh(new T.CylinderGeometry(.7, .7, 5, 40), white, S.s1, 0, 3.0, 0);
    E_.mesh(new T.CylinderGeometry(.71, .71, .5, 40), red, S.s1, 0, 4.6, 0);
    E_.mesh(new T.CylinderGeometry(.71, .71, .18, 40), dark, S.s1, 0, 1.2, 0);
    for (let i = 0; i < 4; i++) { const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(.9, -.5); f.lineTo(.9, -1.1); f.lineTo(0, -.3); const m = E_.mesh(new T.ExtrudeGeometry(f, { depth: .06, bevelEnabled: false }), red, S.s1, 0, 2.1, 0); m.geometry.translate(.66, 0, -.03); m.rotation.y = i * Math.PI / 2 + Math.PI / 4; }
    S.bell = E_.mesh(lathe([[.2, .5], [.25, .4], [.4, 0], [.48, -.2], [.5, -.25]], 32), new T.MeshStandardMaterial({ color: 0x3b3f45, roughness: .4, metalness: .8, side: T.DoubleSide }), S.s1, 0, .25, 0);
    S.s1hinge = E_.mesh(new T.TorusGeometry(.32, .05, 8, 30), E_.std(0xf2c230, { metalness: .6 }), S.s1, 0, .78, 0); S.s1hinge.rotation.x = Math.PI / 2;
    // x-ray tanks inside stage 1
    S.tankO = E_.mesh(new T.CylinderGeometry(.55, .55, 1.8, 30), new T.MeshStandardMaterial({ color: 0x3b8cff, emissive: 0x1050aa, emissiveIntensity: .5 }), S.s1, 0, 4.0, 0);
    S.tankF = E_.mesh(new T.CylinderGeometry(.55, .55, 1.8, 30), new T.MeshStandardMaterial({ color: 0xff8a1c, emissive: 0xaa4a00, emissiveIntensity: .5 }), S.s1, 0, 2.0, 0);
    S.tankShell = [S.tankO, S.tankF].map(t => { const m = E_.mesh(new T.CylinderGeometry(.57, .57, 1.84, 30, 1, true), new T.MeshStandardMaterial({ color: 0x9ad0ff, emissive: 0x2a6aa8, emissiveIntensity: .5, transparent: true, opacity: .45, depthWrite: false }), S.s1, 0, t.position.y, 0); return m; });
    S.s2 = new T.Group(); S.s2.position.y = 5.5; r.add(S.s2);
    E_.mesh(new T.CylinderGeometry(.6, .7, 2.2, 40), white, S.s2, 0, 1.1, 0);
    E_.mesh(new T.CylinderGeometry(.61, .61, .14, 40), dark, S.s2, 0, .2, 0);
    S.bell2 = E_.mesh(lathe([[.15, .2], [.22, 0], [.35, -.35]], 28), new T.MeshStandardMaterial({ color: 0x3b3f45, roughness: .4, metalness: .8, side: T.DoubleSide }), S.s2, 0, 0, 0);
    S.cap = capsule(); S.cap.position.y = 2.2; S.s2.add(S.cap);
    return r;
  }
  function capsule() {
    const c = new T.Group();
    S.capBody = E_.mesh(lathe([[0, 1.25], [.22, 1.25], [.32, 1.15], [.62, .2], [.7, .05], [.7, 0], [0, 0]], 40), E_.std(0xe8e9ec, { roughness: .4 }), c);
    E_.mesh(new T.CylinderGeometry(.13, .13, .12, 16), E_.std(0x2a2d33), c, 0, 1.3, 0);
    [0, 2.1, 4.2].forEach(a => { const w = E_.mesh(new T.CircleGeometry(.12, 20), E_.std(0x1d3550, { roughness: .1, metalness: .4 }), c, Math.sin(a) * .5, .7, Math.cos(a) * .5); w.lookAt(Math.sin(a) * 2, .9, Math.cos(a) * 2); });
    S.shieldMat = new T.MeshStandardMaterial({ color: 0x5a3a24, roughness: .95, emissive: 0x000000 });
    S.shield = E_.mesh(new T.CylinderGeometry(.73, .66, .16, 40), S.shieldMat, c, 0, -.06, 0);
    S.chutes = new T.Group(); c.add(S.chutes);
    const cm = [E_.std(0xff6a1a, { roughness: .7, side: T.DoubleSide }), E_.std(0xffffff, { roughness: .7, side: T.DoubleSide })];
    [[-1.3, 0], [1.3, 0], [0, 1.3]].forEach((p, i) => {
      const ch = new T.Group(); ch.position.set(p[0] * 1.5, 5.2, p[1] * 1.5 - .6); ch.scale.setScalar(1.5); S.chutes.add(ch);
      const geo = new T.SphereGeometry(1.5, 24, 12, 0, Math.PI * 2, 0, Math.PI * .42);
      const col = new Float32Array(geo.attributes.position.count * 3); // stripes
      for (let k = 0; k < geo.attributes.position.count; k++) { const x = geo.attributes.position.getX(k), z = geo.attributes.position.getZ(k); const s = Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI / 6)) % 2; const c3 = s ? [1, .42, .1] : [1, 1, 1]; col.set(c3, k * 3); }
      geo.setAttribute('color', new T.BufferAttribute(col, 3));
      E_.mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: T.DoubleSide }), ch, 0, 0, 0);
      const lp = [], top = [[1.4, .5], [-1.4, .5], [0, 1.4], [0, -1.4]];
      top.forEach(q => { lp.push(new T.Vector3(q[0] * .7, .55, q[1] * .7), new T.Vector3(-ch.position.x / 1.5, (-ch.position.y + 1.25) / 1.5, -ch.position.z / 1.5)); });
      const lg = new T.BufferGeometry().setFromPoints(lp); ch.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x333333 })));
    });
    return c;
  }

  /* ---------- fire, smoke, splash, leaves ---------- */
  function fx() {
    S.fire = E_.particles(1400, { color: 0xffa12a, size: .35, opacity: .9, additive: true });
    S.core = E_.particles(500, { color: 0xfff1b0, size: .22, opacity: 1, additive: true });
    S.smoke = E_.particles(500, { color: 0xe9e9e9, size: 1.3, opacity: .4 });
    S.splash = E_.particles(700, { color: 0xe9f8ff, size: .22, opacity: .95 });
    S.leaves = E_.particles(400, { color: 0xc7d84a, size: .16, opacity: 1 });
    S.plasma = E_.particles(700, { color: 0xff6a1a, size: .32, opacity: .8, additive: true });
    S.flakes = E_.particles(240, { color: 0xffb060, size: .12, opacity: 1, additive: true });
    [S.fire, S.core, S.smoke, S.splash, S.leaves, S.plasma, S.flakes].forEach(p => { E_.scene.add(p.pts); p.pts.visible = false; });
  }
  const V = (x, y, z) => new T.Vector3(x, y, z);
  /* flame out of a point. mode 'jet' = tight column along dir, 'spray' = fan in every direction, 'small' = fuse */
  function flame(origin, dir, mode, k, t) {
    const on = k > 0; S.fire.pts.visible = S.core.pts.visible = on; if (!on) return;
    const d = dir.clone().normalize(), up = Math.abs(d.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), a1 = V().crossVectors(d, up).normalize(), a2 = V().crossVectors(d, a1);
    const L = mode === 'jet' ? 3.2 : mode === 'small' ? .5 : 1.8, sz = mode === 'small' ? .25 : 1;
    const place = (s, spread, len, speed) => { const ph = (s[0] + t * speed * (.8 + s[1] * .4)) % 1, ang = s[2] * 6.283;
      let rr = spread * (mode === 'spray' ? ph * 1.6 : (.25 + ph * .6)) * Math.sqrt(s[3]);
      const along = mode === 'spray' ? ph * len * .35 : ph * len * k;
      const p = origin.clone().addScaledVector(d, along).addScaledVector(a1, Math.cos(ang) * rr).addScaledVector(a2, Math.sin(ang) * rr);
      if (mode === 'spray') { const out = V(Math.cos(ang), (s[1] - .3) * .8, Math.sin(ang)).normalize(); p.copy(origin).addScaledVector(out, ph * len * 1.4 * k).addScaledVector(d, ph * .4); }
      return [p.x, p.y, p.z]; };
    S.fire.set(s => place(s, (mode === 'jet' ? .32 : .5) * sz, L, 2.2));
    S.core.set(s => place(s, (mode === 'jet' ? .12 : .25) * sz, L * .55, 3));
    S.fire.pts.material.size = (mode === 'small' ? .12 : mode === 'jet' ? .3 : .26) * (.9 + .1 * Math.sin(t * 40));
    S.core.pts.material.size = mode === 'small' ? .08 : .16;
  }
  function smoke(origin, k, t, spread, rise) {
    S.smoke.pts.visible = k > 0; if (!k) return; S.smoke.pts.material.opacity = .4 * Math.min(1, k);
    S.smoke.set(s => { const ph = (s[0] + t * .25) % 1, a = s[1] * 6.283, r = (spread || 4) * ph * (.4 + s[2]);
      return [origin.x + Math.cos(a) * r, origin.y + ph * (rise || 1.2) + s[3] * .8, origin.z + Math.sin(a) * r]; });
  }
  function splash(at, age) {
    S.splash.pts.visible = age > 0 && age < 2.4; if (!S.splash.pts.visible) return;
    S.splash.set(q => { const a = q[0] * 6.283, v = 1.5 + q[1] * 3, up = 4 + q[2] * 6, tt = age * (.7 + q[3] * .5);
      return [at[0] + Math.cos(a) * v * tt, Math.max(-.1, up * tt - 6 * tt * tt) + .1, at[2] + Math.sin(a) * v * tt]; });
  }
  function off(...ps) { ps.forEach(p => p.pts.visible = false); }

  /* ---------- per-shot helpers ---------- */
  function jacob(x, z, ry, pose, face, t) { S.j.root.visible = true; S.j.root.position.set(x, 0, z); S.j.root.rotation.set(0, ry, 0); S.j.pose(pose, t); S.j.face(face, t); }
  function yard(E) { E.only('yard'); E_.scene.background = null; S.j.root.visible = false; S.br.visible = false; S.eng.visible = false; S.rk.visible = false; S.stand.visible = false;
    off(S.fire, S.core, S.smoke, S.splash, S.leaves, S.plasma, S.flakes); S.eng.position.set(STAND[0], 2.0, STAND[2]); S.eng.rotation.set(0, 0, 0); S.eng.scale.setScalar(1);
    S.rk.position.set(...PAD); S.rk.rotation.set(0, 0, 0); S.s1.visible = S.s2.visible = true; S.s1.position.set(0, 0, 0); S.s1.rotation.set(0, 0, 0); S.s2.position.set(0, 5.5, 0); S.s2.rotation.set(0, 0, 0);
    S.cap.position.set(0, 2.2, 0); S.cap.rotation.set(0, 0, 0); S.s2.add(S.cap); S.chutes.visible = false; S.shield.visible = false; S.shieldMat.emissive.setHex(0); S.capBody.material.emissive.setHex(0);
    xray(0); S.nozzle.visible = S.gimbal.visible = S.coil.visible = false; E_.scene.fog = S.fog;
    S.chamber.material.transparent = false; S.chamber.material.opacity = 1; S.chamber.material.depthWrite = true; S.gimbal.scale.setScalar(1); S.nozzle.position.y = 0; S.nozzle.rotation.y = 0;
    S.tankO.position.y = 4; S.tankF.position.y = 2; S.tankO.scale.y = S.tankF.scale.y = 1; S.chutes.scale.setScalar(1); S.chutes.position.y = 0; S.j.root.rotation.z = 0; S.flow.pts.visible = false; S.drips.pts.visible = false; heat(0); S.capWater.visible = false; }
  function heat(k) { S.hot.emissive.setRGB(1 * k, .32 * k * k, .05 * k * k); S.hot.color.setHex(0x9da4ad).lerp(new T.Color(0xff8c3a), k * .6); }
  function xray(k) { S.s1body.material.transparent = k > 0; S.s1body.material.opacity = 1 - .85 * k; S.s1body.material.depthWrite = k < .5; [S.tankO, S.tankF, ...S.tankShell].forEach(m => m.visible = k > 0); }
  const engWorld = (local) => { S.eng.updateMatrixWorld(true); return S.eng.localToWorld(local.clone()); };
  function engineFire(mode, k, t) {
    const ex = S.nozzle.visible ? engWorld(V(0, -1.2, 0)) : engWorld(V(0, .12, 0)), dn = engWorld(V(0, -1, 0)).sub(engWorld(V(0, 0, 0)));
    flame(ex, dn, mode, k, t);
  }
  function rocketFire(stage, k, t) {
    S.rk.updateMatrixWorld(true);
    const g = stage === 2 ? S.s2 : S.s1, ex = g.localToWorld(V(0, stage === 2 ? -.35 : 0, 0)), dn = g.localToWorld(V(0, -1, 0)).sub(g.localToWorld(V(0, 0, 0)));
    flame(ex, dn, 'jet', k, t);
    S.fire.pts.material.size = .7; S.core.pts.material.size = .4;
    S.fire.set(s => { const ph = (s[0] + t * 2.4) % 1, a = s[2] * 6.283, r = .45 * (.3 + ph * .9) * Math.sqrt(s[3]); const p = ex.clone().addScaledVector(dn, ph * 5 * k);
      return [p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r]; });
  }
  function space(E) { E.only('space'); E_.scene.fog = null; E_.scene.background = new T.Color(0x02030a); S.rk.visible = true; S.j.root.visible = false;
    off(S.fire, S.core, S.smoke, S.splash, S.leaves, S.plasma, S.flakes); S.chutes.visible = false; xray(0); }

  function setup(E) {
    T = E.THREE; E_ = E;
    E.grade.uniforms.uVig.value = .16; E.grade.uniforms.uSat.value = 1.2; E.grade.uniforms.uCon.value = 1.04; E.grade.uniforms.uGrain.value = .015;
    E.bloom.strength = .3; E.bloom.threshold = .82;
    const g = E.group('yard');
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p;void main(){float k=smoothstep(-.05,.6,normalize(p).y);gl_FragColor=vec4(mix(vec3(.78,.9,1.),vec3(.24,.56,.95),k),1.);}' });
    g.add(new T.Mesh(new T.SphereGeometry(1500, 32, 16), S.sky));
    S.fog = E.scene.fog = new T.Fog(0xc8e2fa, 80, 700);
    g.add(new T.HemisphereLight(0xffffff, 0x6f8a52, .75));
    S.sun = new T.DirectionalLight(0xfff3dc, 1.05); S.sun.position.set(30, 45, 25); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -35, right: 35, top: 35, bottom: -35, far: 160 }); S.sun.shadow.camera.updateProjectionMatrix(); S.sun.shadow.bias = -.0005;
    g.add(S.sun); g.add(S.sun.target);
    const grassT = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5fb546'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = `hsl(${95 + E.R2(-8, 10)},${50 + E.R2(-10, 10)}%,${38 + E.R2(-8, 10)}%)`; c.fillRect(E.R2(0, w), E.R2(0, h), 2, E.R2(3, 7)); } });
    grassT.wrapS = grassT.wrapT = T.RepeatWrapping; grassT.repeat.set(60, 60);
    const ground = E.mesh(new T.PlaneGeometry(1400, 1400), new T.MeshStandardMaterial({ map: grassT, roughness: .95 }), g, 0, 0, 0); ground.rotation.x = -Math.PI / 2;
    // clouds
    const cm = E.std(0xffffff, { roughness: 1, emissive: 0xffffff, emissiveIntensity: .25 });
    for (let i = 0; i < 14; i++) { const cg = new T.Group(); cg.position.set(E.R2(-300, 300), E.R2(60, 130), E.R2(-500, -150)); g.add(cg); for (let k = 0; k < 6; k++) { const m = E.mesh(new T.IcosahedronGeometry(E.R2(8, 15), 1), cm, cg, k * 10 - 25 + E.R2(-4, 4), E.R2(-3, 4), E.R2(-5, 5)); m.castShadow = false; } }
    // houses, fences, trees, patio, pool
    house(g, HOUSE[0], HOUSE[2], 0xf3e2c3, 0x8b4b3a, 0);
    house(g, 24, -15, 0xc9dff2, 0x46566b, -.15);
    house(g, -30, -12, 0xf2d0c2, 0x5a4636, .2);
    fenceLine(g, [-16, -14], [-16, 16]); fenceLine(g, [-16, 16], [12, 16]); fenceLine(g, [12, 16], [12, -14]);
    fenceLine(g, [12, 16], [30, 16]); fenceLine(g, [30, 16], [30, -10]);
    [[-12, -10, 1.1], [9, -9, .9], [-13, 12, 1.2], [27, 11, 1], [36, -2, 1.3], [-24, 4, 1.2]].forEach(q => tree(g, q[0], q[1], q[2]));
    const deck = E.std(0xf4f1ea, { roughness: .7 });
    E.mesh(new T.BoxGeometry(11, .25, 8), deck, g, POOL[0], .12, POOL[2]);
    S.water = E.mesh(new T.BoxGeometry(9, .1, 6), new T.MeshStandardMaterial({ color: 0x35c6ee, roughness: .08, metalness: .1, emissive: 0x0a6f9a, emissiveIntensity: .35 }), g, POOL[0], .27, POOL[2]);
    S.capWater = new T.Group(); g.add(S.capWater);
    // launch pad + test stand
    E.mesh(new T.CylinderGeometry(2.2, 2.4, .3, 40), E.std(0xb9b6ae, { roughness: .9 }), g, PAD[0], .15, PAD[2]);
    S.stand = new T.Group(); S.stand.position.set(STAND[0], 0, STAND[2]); g.add(S.stand);
    const st = E.std(0x5d6670, { metalness: .6, roughness: .4 });
    [-1, 1].forEach(x => E.mesh(new T.BoxGeometry(.16, 3.7, .16), st, S.stand, x * 1.6, 1.85, -1.4));
    E.mesh(new T.BoxGeometry(3.6, .18, .18), st, S.stand, 0, 3.6, -1.4); E.mesh(new T.BoxGeometry(.18, .18, 1.5), st, S.stand, 0, 3.6, -.7); E.mesh(new T.CylinderGeometry(.06, .06, .3, 8), st, S.stand, 0, 3.4, 0);
    E.mesh(new T.CylinderGeometry(.42, .42, 1.6, 24), E.std(0x2e7fe8, { roughness: .35, metalness: .3 }), S.stand, -1.6, 2.6, -1.4);
    E.mesh(new T.CylinderGeometry(.42, .42, 1.6, 24), E.std(0xf08a1c, { roughness: .35, metalness: .3 }), S.stand, 1.6, 2.6, -1.4);
    // actors
    S.j = E.person({ shirt: 0x2fae57, pants: 0x3a3f4a, shoes: 0xf2f2f2, hair: 0x2a1a10, skin: 0xc98d62 }); g.add(S.j.root);
    S.br = bottleRocket(); E.scene.add(S.br);
    S.eng = engine(); E.scene.add(S.eng);
    S.rk = rocket(); E.scene.add(S.rk);
    fx();

    // space set
    const sp = E.group('space');
    sp.add(new T.HemisphereLight(0xbfd6ff, 0x000000, .35));
    const sun2 = new T.DirectionalLight(0xffffff, 1.3); sun2.position.set(40, 30, 30); sp.add(sun2);
    const et = E.canvasTex(1024, 512, (c, w, h) => { const img = c.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const lo = x / w * 6.283, la = (y / h - .5) * 3.1416, px = Math.cos(la) * Math.cos(lo), py = Math.sin(la), pz = Math.cos(la) * Math.sin(lo);
        const n = E.fbm3(px * 1.6, py * 1.6, pz * 1.6, 5), cl = E.fbm3(px * 3 + 9, py * 3, pz * 3, 4); let r, gg, b;
        if (n > .08) { r = 70 + n * 160; gg = 130 + n * 60; b = 60; } else { r = 20; gg = 70 + n * 60; b = 150 + n * 120; }
        if (Math.abs(py) > .86) { r = gg = b = 235; } const ck = Math.max(0, cl - .18) * 2.2; r += (255 - r) * Math.min(1, ck); gg += (255 - gg) * Math.min(1, ck); b += (255 - b) * Math.min(1, ck);
        const i = (y * w + x) * 4; img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255; }
      c.putImageData(img, 0, 0); });
    S.earth = E.mesh(new T.SphereGeometry(400, 96, 64), new T.MeshStandardMaterial({ map: et, roughness: .85 }), sp, 0, -420, 0);
    S.atmo = new T.Mesh(new T.SphereGeometry(412, 96, 64), new T.ShaderMaterial({ transparent: true, side: T.BackSide, blending: T.AdditiveBlending, depthWrite: false,
      vertexShader: 'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying vec3 n;varying vec3 v;void main(){float k=pow(1.-abs(dot(n,v)),2.);gl_FragColor=vec4(vec3(.35,.65,1.)*k*1.6,k);}' }));
    S.atmo.position.copy(S.earth.position); sp.add(S.atmo);
    const stars = E.particles(1600, { color: 0xffffff, size: 2.2, opacity: .9 }); sp.add(stars.pts);
    stars.set(s => { const th = s[0] * 6.283, ph = Math.acos(2 * s[1] - 1), R = 1200; return [R * Math.sin(ph) * Math.cos(th), Math.abs(R * Math.cos(ph)) * .9 + 50, R * Math.sin(ph) * Math.sin(th)]; });
  }

  /* ---------- shots ---------- */
  const W = (bi, w, n) => E_.word(bi, w, n);
  const arc = (p0, p1, h, k) => [E_.lp(p0[0], p1[0], k), E_.lp(p0[1], p1[1], k) + 4 * h * k * (1 - k), E_.lp(p0[2], p1[2], k)];
  const BR0 = [1.5, 0, 6];   // where Jacob builds the bottle rocket

  const beats = [
    [ // 0: Your friend Jacob tapes forty soda bottles together in your backyard.
      (E, u) => { yard(E); S.br.visible = true; S.br.position.set(...BR0); S.br.rotation.set(0, 0, 0);
        jacob(BR0[0] - 1.1, BR0[2] + .5, 1.3, 'stand', 'happy', E.t); S.j.root.children[0].rotation.y = 0;
        E.move([6.5, 2.6, 13.5], [5.2, 2.2, 12], [BR0[0] - .5, 1, BR0[2]], [BR0[0] - .5, 1, BR0[2]], E.ease(u), 46); },
      // Boom, he has a ROCKET! He lights it...
      (E, u, s) => { yard(E); S.br.visible = true; S.br.position.set(...BR0);
        jacob(BR0[0] - 1.3, BR0[2] + .9, 1.1, E.t > W(0, 'lights') ? 'stand' : 'wave', 'happy', E.t);
        if (E.t > W(0, 'lights')) flame(V(BR0[0], .02, BR0[2]), V(0, -1, 0), 'small', 1, E.t);
        E.move([BR0[0] + 1.6, .35, BR0[2] + 3.2], [BR0[0] + 1.2, .45, BR0[2] + 2.8], [BR0[0], .8, BR0[2]], [BR0[0], .9, BR0[2]], E.ease(u), 50); },
      // and it flies straight into your neighbor's pool.
      (E, u, s) => { yard(E); S.br.visible = true; const t0 = W(0, 'and'), t1 = W(0, 'pool'), k = E.cl((E.t - t0) / (t1 - t0), 0, 1);
        const p = arc([BR0[0], 0, BR0[2]], [POOL[0], 0, POOL[2]], 9, k), q = arc([BR0[0], 0, BR0[2]], [POOL[0], 0, POOL[2]], 9, Math.min(1, k + .02));
        S.br.position.set(...p); const d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (d.length() > 1e-4) S.br.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
        if (k >= 1) { S.br.position.y = .1; S.br.rotation.set(1.4, 0, .3); }
        S.br.updateMatrixWorld(true); if (k < 1) flame(S.br.localToWorld(V(0, 0, 0)), S.br.localToWorld(V(0, -1, 0)).sub(S.br.position), 'small', 1, E.t); else off(S.fire, S.core);
        splash(POOL, E.t - t1); jacob(BR0[0] - 1.3, BR0[2] + .9, 1.1, 'stand', k < .9 ? 'happy' : 'shock', E.t);
        E.move([3, 6.5, 13], [4, 6.8, 13.5], [8, 4, 0], [17, 1, -1], E.ease(E.cl(k * 1.1, 0, 1)), 54); if (E.t > t1) E.shake = .3 * Math.exp(-(E.t - t1) * 5); },
      // Jacob. Come on, bro.
      (E, u, s) => { yard(E); S.br.visible = true; S.br.position.set(POOL[0] + .5, .15, POOL[2]); S.br.rotation.set(1.4, 0, .3);
        jacob(BR0[0] - 1.3, BR0[2] + .9, 1.1, 'stand', 'shock', E.t); S.j.root.rotation.y = .6;
        E.move([BR0[0] + 1.2, 1.7, BR0[2] + 4], [BR0[0] + 1, 1.65, BR0[2] + 3.4], [BR0[0] - 1.3, 1.45, BR0[2] + .9], [BR0[0] - 1.3, 1.5, BR0[2] + .9], E.ease(u), 40); }
    ],
    [ // 1: So he builds a real engine that burns fuel and oxygen together.
      (E, u) => { yard(E); S.stand.visible = S.eng.visible = true; jacob(STAND[0] + 2.6, STAND[2] + 1.6, -1.1, 'stand', 'happy', E.t);
        engineFire('spray', 0, E.t); E.move([STAND[0] + 7, 3, STAND[2] + 9], [STAND[0] + 5, 2.6, STAND[2] + 7.5], [STAND[0], 2, STAND[2]], [STAND[0], 2.2, STAND[2]], E.ease(u), 48); },
      // This is a combustion chamber.
      (E, u, s) => { yard(E); S.stand.visible = S.eng.visible = true; heat(.25 * u); engineFire('spray', E.cl(s * 3, 0, 1) * .7, E.t);
        E.move([STAND[0] + 2.4, 2.9, STAND[2] + 2.6], [STAND[0] + 1.6, 2.7, STAND[2] + 2.3], [STAND[0], 2.8, STAND[2]], [STAND[0], 2.7, STAND[2]], E.ease(u), 46); },
      // But it gets so hot... the engine starts melting itself.
      (E, u, s) => { yard(E); S.stand.visible = S.eng.visible = true; const k = E.cl(.3 + u * 1.1, 0, 1); heat(k); engineFire('spray', .8, E.t);
        S.drips.pts.visible = E.t > W(1, 'melting') - .3; S.drips.set(q => { const ph = (q[0] + E.t * .9) % 1, a = q[1] * 6.283; return [Math.cos(a) * .38, .5 - ph * 2.2, Math.sin(a) * .38]; });
        S.eng.position.x = STAND[0] + Math.sin(E.t * 40) * .01 * k;
        if (u > .45) { jacob(STAND[0] + 2.6, STAND[2] + 1.6, -1.1, 'panic', 'scared', E.t); E.move([STAND[0] + 5.5, 2.4, STAND[2] + 4.5], [STAND[0] + 5.8, 2.5, STAND[2] + 5], [STAND[0] + 1, 2, STAND[2]], [STAND[0] + 1, 2, STAND[2]], E.ease((u - .45) / .55), 48); }
        else E.move([STAND[0] + 1.7, 2.2, STAND[2] + 1.9], [STAND[0] + 1.5, 2.3, STAND[2] + 1.6], [STAND[0], 2.6, STAND[2]], [STAND[0], 2.6, STAND[2]], E.ease(u / .45), 46);
        E.shake = .15 * k; }
    ],
    [ // 2: So he pumps freezing cold fuel through tiny pipes inside the walls before he burns it.
      (E, u, s) => { yard(E); S.stand.visible = S.eng.visible = true; S.coil.visible = true; S.flow.pts.visible = true; heat(.4 * (1 - u));
        S.chamber.material.transparent = true; S.chamber.material.opacity = .55; S.chamber.material.depthWrite = false;
        S.flow.set(q => { const p = S.coilCurve.getPointAt((q[0] + E.t * .12) % 1); return [p.x * 1.03, p.y, p.z * 1.03]; });
        E.move([STAND[0] + 1.9, 2.6, STAND[2] + 2.2], [STAND[0] + 1.3, 3.2, STAND[2] + 2.0], [STAND[0], 2.6, STAND[2]], [STAND[0], 2.8, STAND[2]], E.ease(u), 46); },
      // This is regenerative cooling.
      (E, u, s) => { yard(E); S.stand.visible = S.eng.visible = true; S.coil.visible = true; S.flow.pts.visible = true; S.chamber.material.opacity = 1; S.chamber.material.transparent = false; S.chamber.material.depthWrite = true; heat(0);
        S.flow.set(q => { const p = S.coilCurve.getPointAt((q[0] + E.t * .12) % 1); return [p.x * 1.03, p.y, p.z * 1.03]; });
        engineFire('spray', .8, E.t); E.move([STAND[0] - 2.6, 2.4, STAND[2] + 2.4], [STAND[0] - 2.0, 2.5, STAND[2] + 2.8], [STAND[0], 2.5, STAND[2]], [STAND[0], 2.5, STAND[2]], E.ease(u), 46); },
      // The fuel is literally the air conditioning.
      (E, u, s) => { yard(E); S.stand.visible = S.eng.visible = true; S.coil.visible = true; engineFire('spray', .8, E.t);
        jacob(STAND[0] + 2.4, STAND[2] + 1.8, -.9, 'wave', 'happy', E.t);
        E.move([STAND[0] + 4.2, 2, STAND[2] + 5.6], [STAND[0] + 3.8, 1.9, STAND[2] + 5.1], [STAND[0] + 1.6, 1.6, STAND[2] + 1.2], [STAND[0] + 1.6, 1.6, STAND[2] + 1.2], E.ease(u), 46); }
    ],
    [ // 3: But the flames spray out in every direction.
      (E, u, s) => { yard(E); S.stand.visible = S.eng.visible = true; S.coil.visible = true; engineFire('spray', 1.25, E.t); E.shake = .2;
        S.leaves.pts.visible = true; S.leaves.set(q => { const ph = (q[0] + E.t * .6) % 1, a = q[1] * 6.283; return [STAND[0] + Math.cos(a) * (1 + ph * 9), ph * 3 * q[2] + .2, STAND[2] + Math.sin(a) * (1 + ph * 9)]; });
        E.move([STAND[0] + 6, 2.2, STAND[2] + 7], [STAND[0] + 6.5, 2.4, STAND[2] + 8], [STAND[0], 1.6, STAND[2]], [STAND[0], 1.6, STAND[2]], E.ease(u), 50); },
      // It's basically a really expensive leaf blower.
      (E, u, s) => { yard(E); S.stand.visible = S.eng.visible = true; S.coil.visible = true; engineFire('spray', 1.25, E.t);
        jacob(STAND[0] + 2.8, STAND[2] + 1.6, -1.2, 'stand', 'tired', E.t); S.j.root.rotation.z = Math.sin(E.t * 12) * .02;
        S.leaves.pts.visible = true; S.leaves.set(q => { const ph = (q[0] + E.t * .8) % 1; return [STAND[0] + 1 + ph * 6, .3 + q[1] * 2.4 + Math.sin(ph * 9 + q[2] * 6) * .3, STAND[2] + (q[2] - .5) * 3 + 1.6]; });
        E.move([STAND[0] + 4.6, 1.75, STAND[2] + 3.6], [STAND[0] + 4.4, 1.75, STAND[2] + 3.3], [STAND[0] + 2.8, 1.5, STAND[2] + 1.6], [STAND[0] + 2.8, 1.55, STAND[2] + 1.6], E.ease(u), 38); }
    ],
    [ // 4: So he adds a giant bell to the bottom that pushes all the gas one way.
      (E, u, s) => { yard(E); S.stand.visible = S.eng.visible = true; S.coil.visible = true; S.nozzle.visible = true;
        const k = E.easeOut(E.cl(u * 1.6, 0, 1)); S.nozzle.position.y = -1.6 * (1 - k); S.nozzle.rotation.y = (1 - k) * 2;
        E.move([STAND[0] + 3.2, 1.3, STAND[2] + 3.4], [STAND[0] + 2.6, 1.5, STAND[2] + 3.0], [STAND[0], 1.6, STAND[2]], [STAND[0], 1.8, STAND[2]], E.ease(u), 48); },
      // This is a nozzle.
      (E, u, s) => { yard(E); S.stand.visible = S.eng.visible = true; S.coil.visible = true; S.nozzle.visible = true; S.nozzle.position.y = 0; S.nozzle.rotation.y = 0; engineFire('jet', E.cl(s * 3, 0, 1), E.t);
        smoke(V(STAND[0], 0, STAND[2]), .7, E.t, 3, .8);
        E.move([STAND[0] - 3.6, 1.4, STAND[2] + 3.4], [STAND[0] - 3.2, 1.5, STAND[2] + 3.8], [STAND[0], 1.2, STAND[2]], [STAND[0], 1.2, STAND[2]], E.ease(u), 50); },
      // And finally... it lifts off!
      (E, u, s) => { yard(E); S.rk.visible = true; const tl = W(4, 'lifts'), k = Math.max(0, E.t - tl); S.rk.position.y = .3 + 1.2 * k * k;
        rocketFire(1, E.t > tl - .6 ? 1 : 0, E.t); smoke(V(PAD[0], 0, PAD[2]), E.t > tl - .6 ? 1 : 0, E.t, 7, 1.5); E.shake = E.t > tl - .6 ? .35 : 0;
        jacob(PAD[0] + 9, PAD[2] + 9, -2.2, E.t > tl ? 'wave' : 'stand', 'happy', E.t);
        E.move([PAD[0] + 7, 1.4, PAD[2] + 11], [PAD[0] + 7.5, 1.5, PAD[2] + 11.5], [PAD[0], 3.6, PAD[2]], [PAD[0], 5 + k * 2, PAD[2]], E.ease(u), 54); }
    ],
    [ // 5: But it starts tipping over...
      (E, u, s) => { yard(E); S.rk.visible = true; const a = E.t - W(5, 'But'); S.rk.position.set(PAD[0] - a * 1.2, 4 + a * 4, PAD[2] - a * .8); S.rk.rotation.set(-.15 * a * a * .3, 0, .22 * a * a * .4 + .05);
        rocketFire(1, 1, E.t); smoke(V(PAD[0], 0, PAD[2]), .7, E.t, 8, 1.2);
        E.move([10, 2, 22], [10, 2.2, 22], [0, 6, 0], [-2, 9, -2], E.ease(u), 54); },
      // and heading straight for your house.
      (E, u, s) => { yard(E); S.rk.visible = true; const k = E.ease(u); S.rk.position.set(E.lp(-3, HOUSE[0], k * .55), E.lp(13, 8, k), E.lp(-1, HOUSE[2] + 5, k * .55)); S.rk.rotation.set(-1.2, 0, .5);
        rocketFire(1, 1, E.t); E.shake = .25;
        E.look(7, 3.5, 8, E.lp(-2.5, -2, u), E.lp(9, 7, u), E.lp(-6, -12, u), 56); }
    ],
    [ // 6: So he puts the engine on a hinge so it can steer itself.
      (E, u, s) => { yard(E); S.stand.visible = S.eng.visible = true; S.nozzle.visible = S.coil.visible = S.gimbal.visible = true;
        const sc = E.easeOut(E.cl(u * 2, 0, 1)); S.gimbal.scale.setScalar(.5 + .5 * sc); S.eng.rotation.z = Math.sin(E.t * 2.6) * .28 * E.cl(u * 2 - .6, 0, 1);
        E.move([STAND[0] + 2.8, 2.5, STAND[2] + 3.2], [STAND[0] + 2.4, 2.7, STAND[2] + 2.8], [STAND[0], 2.4, STAND[2]], [STAND[0], 2.6, STAND[2]], E.ease(u), 46); },
      // This is thrust vectoring.
      (E, u, s) => { yard(E); S.stand.visible = S.eng.visible = true; S.nozzle.visible = S.coil.visible = S.gimbal.visible = true; S.gimbal.scale.setScalar(1);
        S.eng.rotation.z = Math.sin(E.t * 2.6) * .3; engineFire('jet', 1, E.t); smoke(V(STAND[0], 0, STAND[2]), .6, E.t, 3, .8);
        E.move([STAND[0] - .5, 1.6, STAND[2] + 5.5], [STAND[0] - .3, 1.7, STAND[2] + 6], [STAND[0], 1.3, STAND[2]], [STAND[0], 1.3, STAND[2]], E.ease(u), 52); },
      // Now it flies perfectly straight.
      (E, u, s) => { yard(E); S.rk.visible = true; S.rk.position.set(PAD[0], 30 + (E.t - W(6, 'Now')) * 14, PAD[2]); S.rk.rotation.set(0, E.t * .3, 0); S.s1.rotation.set(0, 0, 0);
        rocketFire(1, 1, E.t); const y = S.rk.position.y;
        E.look(PAD[0] + 9, y - 7, PAD[2] + 12, PAD[0], y + 3, PAD[2], 50); }
    ],
    [ // 7: But halfway up, it runs out of fuel.
      (E, u, s) => { yard(E); S.rk.visible = true; const tf = W(7, 'fuel'), y = 120 + (E.t - TL.beats[7].t0) * 10; S.rk.position.set(PAD[0], y, PAD[2]); S.rk.rotation.set(0, E.t * .3, 0);
        rocketFire(1, E.t < tf ? 1 : Math.max(0, 1 - (E.t - tf) * 3) * (Math.sin(E.t * 50) > 0 ? 1 : .3), E.t);
        E.look(PAD[0] + 7, y - 1.5, PAD[2] + 8, PAD[0], y + 4, PAD[2], 50); },
      // All those empty tanks are just dead weight.
      (E, u, s) => { yard(E); S.rk.visible = true; xray(1); S.tankO.scale.y = S.tankF.scale.y = .06; S.tankO.position.y = 3.15; S.tankF.position.y = 1.15;
        const y = 140 - u * 3; S.rk.position.set(PAD[0], y, PAD[2]); S.rk.rotation.set(0, .4, Math.sin(u * 3) * .08 + u * .2);
        E.look(PAD[0] + 7.5, y - 1, PAD[2] + 9, PAD[0], y + 4.5, PAD[2], 50); }
    ],
    [ // 8: So he stacks two rockets on top of each other.
      (E, u, s) => { yard(E); S.rk.visible = true; S.rk.position.set(...PAD); S.rk.position.y = .3; S.tankO.position.y = 4; S.tankF.position.y = 2; S.tankO.scale.y = S.tankF.scale.y = 1;
        const k = E.easeOut(E.cl(u * 1.5, 0, 1)); S.s2.position.y = 5.5 + 7 * (1 - k);
        jacob(PAD[0] + 3.5, PAD[2] + 3, -.9, 'wave', 'happy', E.t);
        E.move([PAD[0] + 8, 3, PAD[2] + 13], [PAD[0] + 7, 3.4, PAD[2] + 12], [PAD[0], 4.5, PAD[2]], [PAD[0], 4.5, PAD[2]], E.ease(u), 52); },
      // When the bottom one runs dry, it drops off.
      (E, u, s) => { yard(E); S.rk.visible = true; const y = 200 + u * 20, td = W(8, 'drops'), a = Math.max(0, E.t - td);
        S.rk.position.set(PAD[0], y, PAD[2]); S.rk.rotation.set(0, 0, 0);
        S.s1.position.set(a * .6, -a * a * 5 - a * 3, 0); S.s1.rotation.set(0, 0, a * .5);
        if (a <= 0) rocketFire(1, Math.sin(E.t * 30) > 0 ? .5 : .2, E.t); else rocketFire(2, E.cl(a * 3 - .3, 0, 1), E.t);
        E.look(PAD[0] + 7, y - 1, PAD[2] + 10, PAD[0], y + 4, PAD[2], 54); },
      // And the top one shoots into SPACE!
      (E, u, s) => { space(E); S.s1.visible = false; S.rk.position.set(0, -6 + u * 6, 0); S.rk.rotation.set(0, 0, -.3); S.s2.position.set(0, 5.5, 0);
        rocketFire(2, 1, E.t); E.move([10, 3, 14], [9, 4, 12], [0, 4, 0], [0, 6, 0], E.ease(u), 50); }
    ],
    [ // 9: But coming back down,
      (E, u, s) => { space(E); S.s1.visible = false; S.rk.position.set(0, 0, 0); S.s2.visible = true;
        const k = E.ease(u); S.s2.position.set(0, 5.5 - k * 3, 0); S.cap.position.set(0, 2.2 + k * 2, 0); S.cap.rotation.set(0, 0, k * Math.PI);
        E.look(8, 7, 11, 0, 6, 0, 50); },
      // it hits the air so fast the capsule glows like a meteor.
      (E, u, s) => { space(E); S.s1.visible = false; S.s2.visible = false; E.scene.attach(S.cap);
        const y = 10 - u * 4; S.cap.position.set(0, y, 0); S.cap.rotation.set(.3, 0, .2);
        const k = E.cl((E.t - W(9, 'hits')) / .8, 0, 1); S.capBody.material.emissive.setRGB(.9 * k, .3 * k, .05 * k);
        S.plasma.pts.visible = true; S.plasma.set(q => { const ph = (q[0] + E.t * 2) % 1, a = q[1] * 6.283, r = (.55 + ph * .9) * (.5 + q[2] * .5) * (1 - .35 * ph); return [Math.cos(a) * r - .3 * ph * 2, y - .25 + ph * 6, Math.sin(a) * r - .8]; });
        S.plasma.pts.material.opacity = .85 * k; E.shake = .3 * k; E.tint = [1.05, .97, .9];
        E.look(4.2, y - .6, 5.2, 0, y + 1.2, 0, 50); }
    ],
    [ // 10: So he covers the bottom in a shield
      (E, u, s) => { yard(E); S.rk.visible = true; S.s1.visible = S.s2.visible = false; E.scene.attach(S.cap); S.cap.position.set(PAD[0], 1.6, PAD[2]); S.cap.rotation.set(0, E.t * .3, 0);
        S.shield.visible = true; const k = E.easeOut(E.cl(u * 1.4, 0, 1)); S.shield.position.y = -.06 - 1.4 * (1 - k);
        jacob(PAD[0] + 2.4, PAD[2] + 1.4, -1.2, 'stand', 'happy', E.t);
        E.move([PAD[0] + 3.2, 2.4, PAD[2] + 4.2], [PAD[0] + 2.8, 2.6, PAD[2] + 3.6], [PAD[0], 1.5, PAD[2]], [PAD[0], 1.6, PAD[2]], E.ease(u), 46); },
      // that slowly burns away and carries the heat with it.
      (E, u, s) => { yard(E); space(E); S.s1.visible = S.s2.visible = false; E.scene.attach(S.cap); S.shield.visible = true; S.shield.position.y = -.06;
        const y = 10 - u * 4; S.cap.position.set(0, y, 0); S.cap.rotation.set(.3, 0, .2); S.capBody.material.emissive.setHex(0);
        S.shieldMat.emissive.setRGB(1, .35, .05); S.plasma.pts.visible = true; S.plasma.pts.material.opacity = .8;
        S.plasma.set(q => { const ph = (q[0] + E.t * 2) % 1, a = q[1] * 6.283, r = (.55 + ph * .9) * (.5 + q[2] * .5) * (1 - .35 * ph); return [Math.cos(a) * r - .6 * ph, y - .25 + ph * 6, Math.sin(a) * r - .8]; });
        S.flakes.pts.visible = true; S.flakes.set(q => { const ph = (q[0] + E.t * 1.2) % 1, a = q[1] * 6.283, r = .7 + ph * 1.2; return [Math.cos(a) * r, y - .2 + ph * 4, Math.sin(a) * r]; });
        E.shake = .2; E.look(4.2, y - .6, 5.2, 0, y + 1.2, 0, 50); },
      // This is an ablative heat shield.
      (E, u, s) => { yard(E); space(E); S.s1.visible = S.s2.visible = false; E.scene.attach(S.cap); S.shield.visible = true; S.shield.position.y = -.06;
        const y = 6; S.cap.position.set(0, y, 0); S.cap.rotation.set(.15, E.t * .2, 0); S.shieldMat.emissive.setRGB(.8, .25, .03);
        S.flakes.pts.visible = true; S.flakes.set(q => { const ph = (q[0] + E.t * 1.2) % 1, a = q[1] * 6.283, r = .7 + ph * 1.2; return [Math.cos(a) * r, y + .2 + ph * 4, Math.sin(a) * r]; });
        E.move([2.8, y - 1.6, 2.8], [2.4, y - 1.4, 3.1], [0, y + .3, 0], [0, y + .4, 0], E.ease(u), 46); }
    ],
    [ // 11: Then the parachutes pop open,
      (E, u, s) => { yard(E); S.rk.visible = true; S.s1.visible = S.s2.visible = false; E.scene.attach(S.cap); S.shield.visible = true;
        const y = 60 - u * 8; S.cap.position.set(POOL[0] - 10, y, POOL[2]); S.cap.rotation.set(0, 0, 0); S.chutes.visible = true;
        const k = E.easeOut(E.cl((E.t - W(11, 'pop')) / .35, 0, 1)); S.chutes.scale.set(.2 + .8 * k, .3 + .7 * k, .2 + .8 * k);
        E.look(POOL[0] - 10 + 5, y - 1, POOL[2] + 9, POOL[0] - 10, y + 3.4, POOL[2], 52); },
      // and it splashes down gently...
      (E, u, s) => { yard(E); S.rk.visible = true; S.s1.visible = S.s2.visible = false; E.scene.attach(S.cap); S.shield.visible = true; S.chutes.visible = true; S.chutes.scale.setScalar(1);
        const y = 40 - u * 22; S.cap.position.set(E.lp(POOL[0] - 8, POOL[0], u), y, POOL[2]); S.cap.rotation.set(0, 0, Math.sin(E.t * 1.5) * .06);
        E.look(POOL[0] - 9, y - 4, POOL[2] + 9, E.lp(POOL[0] - 8, POOL[0], u), y + 1.5, POOL[2], 54); },
      // right in your neighbor's pool.
      (E, u, s) => { yard(E); S.rk.visible = true; S.s1.visible = S.s2.visible = false; E.scene.attach(S.cap); S.shield.visible = true; S.chutes.visible = true;
        const tp = W(11, 'pool'), k = E.cl((E.t - (tp - 1.0)) / 1.0, 0, 1); S.cap.position.set(POOL[0], E.lp(9, .15, k), POOL[2]); S.cap.rotation.set(0, 0, 0);
        S.chutes.scale.set(1, 1 - .7 * E.cl((E.t - tp) / .8, 0, 1), 1); S.chutes.position.y = -3.6 * E.cl((E.t - tp) / .8, 0, 1);
        splash(POOL, E.t - tp); if (E.t > tp) E.shake = .3 * Math.exp(-(E.t - tp) * 5);
        E.look(POOL[0] - 5, 2.4, POOL[2] + 11, POOL[0], 2, POOL[2], 54); },
      // Again.
      (E, u, s) => { yard(E); S.rk.visible = true; S.s1.visible = S.s2.visible = false; E.scene.attach(S.cap); S.shield.visible = true; S.chutes.visible = true; S.chutes.scale.set(1, .3, 1); S.chutes.position.y = -3.6;
        S.cap.position.set(POOL[0], .15, POOL[2]); S.br.visible = true; S.br.position.set(POOL[0] + 2.6, .15, POOL[2] + 1); S.br.rotation.set(1.4, 0, .3);
        jacob(POOL[0] - 6.5, POOL[2] + 4, 1.2, 'stand', 'shock', E.t);
        E.move([POOL[0] - 9, 1.9, POOL[2] + 9], [POOL[0] - 9.2, 2, POOL[2] + 9.6], [POOL[0] - 2, 1, POOL[2]], [POOL[0] - 2, 1, POOL[2]], E.ease(u), 52); }
    ],
    [ // 12: Great job, Jacob. You built a rocket.
      (E, u, s) => { yard(E); S.rk.visible = true; S.s1.visible = S.s2.visible = false; E.scene.attach(S.cap); S.shield.visible = true; S.chutes.visible = true; S.chutes.scale.set(1, .3, 1); S.chutes.position.y = -3.6;
        S.cap.position.set(POOL[0], .15, POOL[2]); S.br.visible = true; S.br.position.set(POOL[0] + 2.6, .15, POOL[2] + 1); S.br.rotation.set(1.4, 0, .3);
        jacob(POOL[0] - 6.5, POOL[2] + 4, .9, 'wave', 'happy', E.t);
        E.move([POOL[0] - 6, 1.7, POOL[2] + 8], [POOL[0] - 4, 6, POOL[2] + 16], [POOL[0] - 5, 1.3, POOL[2] + 3], [POOL[0] - 2, 1, POOL[2]], E.ease(u), 46); }
    ]
  ];
  const cuts = [['Boom', 'and', 'Jacob'], ['This', 'But'], ['This', 'The'], ["It's"], ['This', 'And'], ['and'], ['This', 'Now'], ['All'], ['When', 'And'], ['hits'], ['slowly', 'This'], ['and', 'right', 'Again'], []];
  return { setup, beats, cuts };
})();
