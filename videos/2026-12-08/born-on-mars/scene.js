/* What if you were born on Mars? (running clock, Max) */
const SCENE = (() => {
  let T, S = {};
  /* ---------- shared building blocks ---------- */
  const SKYV = 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  function rep(t, x, y) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; }
  function speckle(E, base, dots, n, size) { // mottled natural texture
    return E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) { c.globalAlpha = .12 + E.rnd() * .4; c.fillStyle = E.pick(dots); const r = 1 + E.rnd() * size; c.beginPath(); c.ellipse(E.rnd() * w, E.rnd() * h, r, r * (.4 + E.rnd() * .6), E.rnd() * 3, 0, 7); c.fill(); } c.globalAlpha = 1; });
  }
  function woodTex(E, base, dark) {
    return E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 4; k++) { c.fillStyle = `rgba(0,0,0,${E.rnd() * .16})`; c.fillRect(k * 128, 0, 128, h); }
      for (let i = 0; i < 420; i++) { c.strokeStyle = dark; c.globalAlpha = .08 + E.rnd() * .2; c.lineWidth = .6 + E.rnd() * 2; let x = E.rnd() * w; c.beginPath(); c.moveTo(x, 0); for (let y = 0; y <= h; y += 64) { x += (E.rnd() - .5) * 7; c.lineTo(x, y); } c.stroke(); }
      c.globalAlpha = 1; c.fillStyle = 'rgba(20,12,6,.6)'; for (let k = 0; k < 4; k++) c.fillRect(k * 128, 0, 3, h); });
  }
  function rockGeo(E, amp, det, seed) { const g = new T.IcosahedronGeometry(1, det || 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = 1 + E.fbm3(a * 1.7 + seed, b * 1.7, c * 1.7, 4) * amp; p.setXYZ(i, a * n, b * n * .75, c * n); }
    g.computeVertexNormals(); return g; }
  function inst(E, geo, mat, n, parent, f, shadow) { // instanced scatter: f(dummy, i) places one; returns the mesh
    const m = new T.InstancedMesh(geo, mat, n), d = new T.Object3D(); m.frustumCulled = false; m.castShadow = shadow !== false; m.receiveShadow = true;
    for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); f(d, i, m); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } parent.add(m); return m; }
  function tube(pts, r, mat, parent, seg) { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))); const m = new T.Mesh(new T.TubeGeometry(c, seg || pts.length * 6, r, 8), mat); m.castShadow = true; parent.add(m); return m; }
  function scanStage(E, col, ring) { // dark "scan" set for the see-through Max
    const xg = E.group('xray');
    xg.add(new T.Mesh(new T.SphereGeometry(500, 24, 14), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { c: { value: new T.Color(col) } }, vertexShader: SKYV,
      fragmentShader: 'uniform vec3 c;varying vec3 p;void main(){vec3 n=normalize(p);float k=smoothstep(-.6,.7,n.y);vec2 g=abs(fract(vec2(atan(n.x,n.z)*9.,n.y*14.))-.5);float l=smoothstep(.485,.5,max(g.x,g.y));gl_FragColor=vec4(mix(c*2.1,c*.4,k)+c*l*.9,1.);}' })));
    xg.add(new T.HemisphereLight(0x7a92c8, 0x141820, .85)); const xl = new T.DirectionalLight(0xc8dcff, .55); xl.position.set(-7, 10, 9); xg.add(xl);
    E.mesh(new T.CylinderGeometry(2.1, 2.3, .14, 64), E.std(0x18222f, { roughness: .5, metalness: .5 }), xg, 0, -.09, 0);
    S.rings = []; for (let i = 0; i < 4; i++) { const r = E.mesh(new T.TorusGeometry(.75 + i * .42, .013, 6, 80), new T.MeshBasicMaterial({ color: ring, transparent: true, opacity: .55 - i * .1 }), xg, 0, .0, 0); r.rotation.x = Math.PI / 2; S.rings.push(r); }
    S.scan = E.mesh(new T.TorusGeometry(.62, .008, 6, 64), new T.MeshBasicMaterial({ color: ring, transparent: true, opacity: .6 }), xg, 0, 1, 0); S.scan.rotation.x = Math.PI / 2;
    S.X = E.xray(); xg.add(S.X.root); const xp = S.X.person, shells = new Set();
    xp.root.traverse(m => { if (m.isMesh && m.material.transparent) { if (m.material.opacity > .3) { m.material.opacity = .1; } else shells.add(m.material); } }); shells.forEach(m => { m.opacity = .24; m.emissiveIntensity = .75; });
    S.X.brain.material.color.set(0xd9788e); S.boneM = E.std(0xe9e2cf, { emissive: 0xe9e2cf, emissiveIntensity: .28, roughness: .5 }); // limb bones with rounded ends
    const bone = (p, len, r) => { const b = new T.Group(); p.add(b); const sh = E.mesh(new T.CylinderGeometry(r, r, len * .86, 12, 1), S.boneM, b, 0, -len / 2, 0); [-.02, .02].forEach(q => [.04, -len + .03].forEach(y => E.mesh(new T.SphereGeometry(r * 1.5, 12, 10), S.boneM, b, q * r * 40, y - .03, 0))); return b; };
    S.legBones = []; [xp.lL, xp.lR].forEach(l => { S.legBones.push(bone(l.hp, .42, .021), bone(l.kn, .4, .018)); }); [xp.aL, xp.aR].forEach(a => { bone(a.up, .27, .017); bone(a.fo, .25, .014); });
    const pel = E.mesh(new T.TorusGeometry(.1, .026, 10, 30), S.boneM, xp.hips, 0, .03, 0); pel.rotation.x = 1.2; pel.scale.set(1.2, .8, 1); S.mote = E.particles(160, { color: ring, size: .035, opacity: .5, additive: true }); xg.add(S.mote.pts); return xg;
  }
  function scan(E, st, pose, o) { o = o || {}; const t = E.t; E.only('xray'); E.scene.fog.near = 300; E.scene.fog.far = 900; S.X.root.scale.setScalar(o.scale || 1); S.X.root.position.set(0, 0, 0); S.X.root.rotation.set(0, (o.ry == null ? .25 : o.ry) + Math.sin(t * .3) * .12, 0);
    S.X.pose(pose || 'stand', t); S.X.update(t, st); S.scan.position.y = (.15 + (Math.sin(t * 1.3) * .5 + .5) * 1.6) * (o.scale || 1);
    S.mote.set(s => [(s[0] - .5) * 4, (s[1] * 3 + t * .2) % 3, (s[2] - .5) * 3 - .4]); E.tint = [.97, 1, 1.05]; }
  function around(E, p, a0, d0, h0, a1, d1, h1, u, turn, ty0, fov) { // orbit the camera around Max; he faces it, turned by `turn`
    const o = p.root.position, sc = .5 + .5 * p.root.scale.x, ty = o.y + (ty0 == null ? 1 : ty0) * p.root.scale.x, a = E.lp(a0, a1, u), d = E.lp(d0, d1, u) * sc, h = E.lp(h0, h1, u) * sc;
    if (turn !== null) p.root.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)) + (turn == null ? .3 : turn);
    E.look(o.x + Math.cos(a) * d, o.y + h, o.z + Math.sin(a) * d, o.x, ty, o.z, fov || 50);
    if (S.fill) { S.fill.position.set(o.x + Math.cos(a + .5) * d * 1.4, o.y + h + 2, o.z + Math.sin(a + .5) * d * 1.4); S.fill.target.position.set(o.x, ty, o.z); } }
  function lights(E, g, hemi, sun, pos, r) { S.hemi = new T.HemisphereLight(hemi[0], hemi[1], hemi[2]); g.add(S.hemi); S.sun = new T.DirectionalLight(sun[0], sun[1]); S.sun.position.set(...pos); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048); S.sun.shadow.bias = -.0006; S.sun.shadow.normalBias = .03;
    Object.assign(S.sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, far: 150 }); S.sun.shadow.camera.updateProjectionMatrix(); g.add(S.sun); g.add(S.sun.target); S.fill = new T.DirectionalLight(0xfff0e0, .4); g.add(S.fill); g.add(S.fill.target); }
  const bt = i => TL.beats[i].t0;
  /* ---------- Mars ---------- */
  const PAD = 14;
  let E0; const gy = (x, z) => { const d = Math.hypot(x, z), f = Math.min(1, Math.max(0, (d - PAD) / 30)); let y = E0.fbm3(x * .018, 3, z * .018, 5) * 5 * f + E0.fbm3(x * .35, 1, z * .35, 3) * .05;
    [[34, -46, 11], [-46, -70, 16], [60, 20, 12], [-40, 30, 9]].forEach(c => { const q = Math.hypot(x - c[0], z - c[1]) / c[2]; if (q < 1.7) y += q < 1 ? (q * q - .75) * c[2] * .22 : c[2] * .055 * Math.max(0, 1 - (q - 1) / .7); }); return y; };
  function panelTex(E, base, line) { return E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = `rgba(0,0,0,${E.rnd() * .09})`; c.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); c.strokeStyle = line; c.lineWidth = 3; c.strokeRect(x * 128 + 2, y * 128 + 2, 124, 124);
      c.fillStyle = 'rgba(60,60,70,.45)'; [[10, 10], [114, 10], [10, 114], [114, 114]].forEach(q => { c.beginPath(); c.arc(x * 128 + q[0] + 2, y * 128 + q[1] + 2, 3, 0, 7); c.fill(); }); }
      c.fillStyle = 'rgba(176,92,48,.16)'; for (let i = 0; i < 260; i++) c.fillRect(E.rnd() * w, h * .55 + E.rnd() * h * .45, 2 + E.rnd() * 14, 2 + E.rnd() * 5); }); }
  function habitat(E, g, x, z) { const b = new T.Group(); b.position.set(x, gy(x, z), z); g.add(b);
    const wh = E.std(0xe8e4dc, { map: rep(panelTex(E, '#ece8e0', 'rgba(90,90,100,.5)'), 3, 1), roughness: .5 }), dk = E.std(0x4d535e, { roughness: .45, metalness: .5 }), or = E.std(0xe07a2c, { roughness: .5 });
    S.hglow = new T.MeshStandardMaterial({ color: 0xffdf9c, emissive: 0xffc468, emissiveIntensity: .8, roughness: .3 });
    const dome = E.mesh(new T.SphereGeometry(5, 48, 24, 0, 7, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0x9fd8d0, transparent: true, opacity: .3, roughness: .08, metalness: .3 }), b, 0, .8, 0); dome.castShadow = false;
    const wire = new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(5.03, 3), 1), new T.LineBasicMaterial({ color: 0xffffff })); // hidden guide for the struts
    const ep = wire.geometry.attributes.position, sg = new T.CylinderGeometry(.045, .045, 1, 6), V = (i) => new T.Vector3(ep.getX(i), ep.getY(i), ep.getZ(i)), seg = []; for (let i = 0; i < ep.count; i += 2) { const p = V(i), q = V(i + 1); if (p.y > -.1 && q.y > -.1) seg.push([p, q]); }
    inst(E, sg, E.std(0xf2f2f2, { roughness: .4, metalness: .3 }), seg.length, b, (d, i) => { const [p, q] = seg[i]; d.position.copy(p).add(q).multiplyScalar(.5); d.position.y += .8; d.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize()); d.scale.set(1, p.distanceTo(q), 1); });
    E.mesh(new T.CylinderGeometry(5.15, 5.4, .9, 48), wh, b, 0, .45, 0); E.mesh(new T.TorusGeometry(5.12, .1, 8, 64), or, b, 0, .86, 0).rotation.x = Math.PI / 2;
    inst(E, new T.IcosahedronGeometry(.6, 2), E.std(0x4c9a44, { roughness: .9 }), 40, b, d => { const a = E.R2(0, 6.28), r = E.R2(0, 3.8); d.position.set(Math.cos(a) * r, 1 + E.R2(0, 1.1), Math.sin(a) * r); d.scale.set(E.R2(.5, 1.2), E.R2(.6, 1.8), E.R2(.5, 1.2)); d.rotation.set(E.rnd() * 3, E.rnd() * 3, 0); });
    const mod = (mx, mz, ry, len) => { const m = new T.Group(); m.position.set(mx, 0, mz); m.rotation.y = ry; b.add(m); const c = E.mesh(new T.CylinderGeometry(1.7, 1.7, len, 32), wh, m, 0, 1.75, 0); c.rotation.z = Math.PI / 2;
      [-1, 1].forEach(s => { const e = E.mesh(new T.SphereGeometry(1.7, 32, 16), wh, m, s * len / 2, 1.75, 0); e.scale.x = .35; }); for (let k = -len / 2; k <= len / 2 + .1; k += len / 4) { const r = E.mesh(new T.TorusGeometry(1.73, .07, 8, 40), dk, m, k, 1.75, 0); r.rotation.y = Math.PI / 2; }
      for (let k = -1; k <= 1; k++) { const px = k * len * .25 + len * .125 * (k ? 0 : 1); const f = E.mesh(new T.TorusGeometry(.36, .07, 10, 28), dk, m, px, 2.1, 1.66); const w = E.mesh(new T.CircleGeometry(.34, 24), S.hglow, m, px, 2.1, 1.69); f.rotation.x = w.rotation.x = -.2; }
      [-1, 1].forEach(s => [-1, 1].forEach(q => { const l = E.mesh(new T.CylinderGeometry(.08, .1, 1.1, 8), dk, m, s * len * .36, .4, q * 1.05); l.rotation.x = -q * .35; E.mesh(new T.CylinderGeometry(.28, .32, .1, 14), dk, m, s * len * .36, .05, q * 1.25); })); return m; };
    mod(8.6, 1, .15, 7); mod(-8.4, -.5, -.3, 6); const al = mod(2.6, 6.6, 1.2, 3.2); E.mesh(new T.RoundedBoxGeometry(.2, 2, 1.4, 3, .08), or, al, -2.2, 1.6, 0); E.mesh(new T.TorusGeometry(.2, .03, 8, 20), dk, al, -2.34, 1.6, 0).rotation.y = Math.PI / 2;
    E.mesh(new T.CylinderGeometry(.07, .1, 7, 10), dk, b, 5.8, 3.5, -5); for (let i = 1; i < 6; i++) E.mesh(new T.CylinderGeometry(.03, .03, .9 - i * .1, 6), dk, b, 5.8, 1 + i * 1.1, -5).rotation.z = Math.PI / 2;
    const dish = E.mesh(new T.SphereGeometry(1.3, 28, 12, 0, 7, 0, 1.0), E.std(0xf0f0f0, { side: T.DoubleSide, roughness: .4 }), b, 5.8, 6.4, -4.5); dish.rotation.x = -2.2; S.beacon = E.mesh(new T.SphereGeometry(.12, 12, 8), new T.MeshBasicMaterial({ color: 0xff3b2a }), b, 5.8, 7.15, -5);
    const sol = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#16264f'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(190,210,255,.55)'; c.lineWidth = 2; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); } });
    for (let i = 0; i < 5; i++) { const s = new T.Group(); s.position.set(14 + i * 3.6, 0, 7 - i * 1.2); s.rotation.y = -.2; b.add(s); E.mesh(new T.CylinderGeometry(.07, .09, 1.5, 8), dk, s, 0, .75, 0); const pl = new T.Group(); pl.position.y = 1.6; pl.rotation.x = .55; s.add(pl); E.mesh(new T.BoxGeometry(3, .08, 1.9), E.std(0xffffff, { map: sol, roughness: .2, metalness: .4 }), pl); E.mesh(new T.BoxGeometry(3.12, .06, 2.02), E.std(0xcfd3da, { metalness: .6, roughness: .3 }), pl, 0, -.04, 0); } return b; }
  function rover(E, g, x, z, ry) { const r = new T.Group(); r.position.set(x, gy(x, z), z); r.rotation.y = ry; g.add(r); const wh = E.std(0xe9e6df, { map: panelTex(E, '#ece9e2', 'rgba(90,90,100,.5)'), roughness: .5 }), dk = E.std(0x33373f, { roughness: .6, metalness: .4 });
    E.mesh(new T.RoundedBoxGeometry(3.6, .5, 1.7, 4, .15), dk, r, 0, .95, 0); E.mesh(new T.RoundedBoxGeometry(2.3, 1.25, 1.75, 5, .35), wh, r, -.4, 1.75, 0); E.mesh(new T.RoundedBoxGeometry(.5, .75, 1.45, 4, .18), E.std(0x243a4e, { roughness: .08, metalness: .6 }), r, .68, 1.85, 0); E.mesh(new T.BoxGeometry(2, .12, 1.77), E.std(0xe07a2c), r, -.45, 1.4, 0);
    [-1.25, 0, 1.25].forEach(q => [-1, 1].forEach(s => { const w = new T.Group(); w.position.set(q, .52, s * 1.02); r.add(w); E.mesh(new T.CylinderGeometry(.5, .5, .38, 24), dk, w).rotation.x = Math.PI / 2; E.mesh(new T.CylinderGeometry(.24, .24, .42, 16), E.std(0xb9bec6, { metalness: .7, roughness: .3 }), w).rotation.x = Math.PI / 2; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, t = E.mesh(new T.BoxGeometry(.1, .07, .4), E.std(0x555b66), w, Math.cos(a) * .5, Math.sin(a) * .5, 0); t.rotation.z = a + 1.57; } }));
    [-.5, .5].forEach(s => E.mesh(new T.SphereGeometry(.13, 14, 10), new T.MeshBasicMaterial({ color: 0xfff1c9 }), r, 1.8, 1.05, s)); E.mesh(new T.CylinderGeometry(.025, .025, 1.5, 6), dk, r, -1.3, 3, .6); return r; }

  function interior(E) { const g = E.group('hab');
    const fl = panelTex(E, '#8c929b', 'rgba(40,44,52,.7)'); E.mesh(new T.CylinderGeometry(5.6, 5.6, .16, 64), E.std(0xc4c8ce, { map: rep(fl, 4, 4), roughness: .6, metalness: .15 }), g, 0, .02, 0);
    const rug = E.canvasTex(512, 512, (c, w) => { c.fillStyle = '#23506b'; c.fillRect(0, 0, w, w); ['#b98436', '#23506b', '#a84c2e', '#23506b', '#a8834f'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(256, 256, 240 - i * 42, 0, 7); c.fill(); }); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(0,0,0,${E.rnd() * .12})`; c.fillRect(E.rnd() * w, E.rnd() * w, 2, 5); } });
    E.mesh(new T.CylinderGeometry(1.75, 1.78, .05, 64), E.std(0xffffff, { map: rug, roughness: 1 }), g, 0, .12, 0);
    const wl = E.std(0xe9e6e0, { map: rep(panelTex(E, '#b4b4b4', 'rgba(80,84,96,.6)'), 6, 1), roughness: .55, side: T.BackSide }), fr = E.std(0xb7b9bd, { roughness: .45 }), dk = E.std(0x515864, { roughness: .5, metalness: .4 });
    const arc = (y, h, a0, a1, m) => { const c = new T.Mesh(new T.CylinderGeometry(5.5, 5.5, h, 64, 1, true, a0, a1), m); c.position.y = y; c.receiveShadow = true; g.add(c); return c; };
    arc(.5, .85, 0, 6.283, wl); arc(3.55, .6, 0, 6.283, wl); arc(2.1, 2.4, -1.0, 2.0, wl); // solid wall only behind the camera; window on the far side
    [.95, 3.25].forEach(y => E.mesh(new T.TorusGeometry(5.46, .07, 10, 90), fr, g, 0, y, 0).rotation.x = Math.PI / 2);
    for (let i = 0; i < 9; i++) { const a = 1.1 + i * (6.283 - 2.2) / 8; E.mesh(new T.RoundedBoxGeometry(.14, 2.4, .16, 3, .04), fr, g, Math.sin(a) * 5.45, 2.1, Math.cos(a) * 5.45).rotation.y = a; }
    const strip = new T.MeshStandardMaterial({ color: 0xfff3dc, emissive: 0xffe8c0, emissiveIntensity: .3 }); E.mesh(new T.TorusGeometry(5.25, .05, 8, 90), strip, g, 0, 3.62, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; tube([[Math.cos(a) * 5.4, 3.8, Math.sin(a) * 5.4], [Math.cos(a) * 4.3, 5.2, Math.sin(a) * 4.3], [Math.cos(a) * 2.3, 6.1, Math.sin(a) * 2.3], [0, 6.4, 0]], .05, fr, g, 18).castShadow = false; }
    [[4.3, 5.2], [2.3, 6.1]].forEach(q => { const r = E.mesh(new T.TorusGeometry(q[0], .04, 8, 60), fr, g, 0, q[1], 0); r.rotation.x = Math.PI / 2; r.castShadow = false; });
    const rack = (x, z, ry) => { const r = new T.Group(); r.position.set(x, .1, z); r.rotation.y = ry; g.add(r); [-1, 1].forEach(s => [-.3, .3].forEach(q => E.mesh(new T.CylinderGeometry(.03, .03, 2.5, 8), dk, r, s * .95, 1.25, q)));
      for (let k = 0; k < 3; k++) { const y = .35 + k * .8; E.mesh(new T.RoundedBoxGeometry(1.95, .16, .66, 3, .05), fr, r, 0, y, 0); E.mesh(new T.BoxGeometry(1.8, .03, .1), new T.MeshStandardMaterial({ color: 0xff9ad8, emissive: 0xff62c0, emissiveIntensity: .8 }), r, 0, y + .7, 0);
        const lg = new T.SphereGeometry(.12, 10, 6); lg.scale(.5, 1, .18); lg.translate(0, .11, 0); inst(E, lg, E.std(E.pick([0x55a83e, 0x6fbf4a, 0x3f8f4a]), { roughness: .7 }), 70, r, (d, i) => { const px = -.8 + (i % 7) * .27, a = E.R2(0, 6.28); d.position.set(px, y + .1, E.R2(-.1, .1)); d.rotation.set(Math.cos(a) * .8, a, Math.sin(a) * .8); d.scale.setScalar(E.R2(.7, 1.4)); });
        if (k === 1) inst(E, new T.SphereGeometry(.05, 12, 10), E.std(0xe23b2a, { roughness: .3 }), 9, r, (d, i) => d.position.set(-.8 + i * .2, y + .2 + E.R2(0, .12), .2)); } };
    rack(-3.5, -1.6, .95); rack(3.6, -1.5, -.95); rack(-4.2, .8, 1.5);
    const desk = new T.Group(); desk.position.set(3.9, .1, .9); desk.rotation.y = -1.45; g.add(desk); E.mesh(new T.RoundedBoxGeometry(1.7, .08, .7, 3, .03), E.std(0xb98a58, { map: woodTex(E, '#b98a58', '#6b4522'), roughness: .6 }), desk, 0, .8, 0); [-1, 1].forEach(s => E.mesh(new T.RoundedBoxGeometry(.07, .8, .6, 2, .02), dk, desk, s * .75, .4, 0));
    const scr = E.canvasTex(256, 160, (c) => { c.fillStyle = '#0c2030'; c.fillRect(0, 0, 256, 160); c.strokeStyle = '#5fe0c8'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x < 256; x += 4) c.lineTo(x, 90 + Math.sin(x * .07) * 22 + Math.sin(x * .2) * 9); c.stroke(); c.fillStyle = '#ff9f55'; c.beginPath(); c.arc(206, 36, 18, 0, 7); c.fill(); }); E.mesh(new T.RoundedBoxGeometry(.9, .56, .05, 3, .02), dk, desk, 0, 1.2, -.15); E.mesh(new T.PlaneGeometry(.82, .48), new T.MeshBasicMaterial({ map: scr }), desk, 0, 1.2, -.12);
    S.cr = new T.Group(); g.add(S.cr); const shell = new T.SphereGeometry(.52, 40, 20, 0, 6.3, Math.PI * .5, Math.PI * .5); shell.scale(.78, .7, 1.12); E.mesh(shell, E.std(0xc9cbd0, { side: T.DoubleSide, roughness: .4 }), S.cr, 0, .78, .12); const rim = E.mesh(new T.TorusGeometry(.5, .04, 10, 48), E.std(0xe07a2c, { roughness: .4 }), S.cr, 0, .78, .12); rim.rotation.x = Math.PI / 2; rim.scale.set(.82, 1.16, 1); E.mesh(new T.CylinderGeometry(.07, .12, .42, 14), dk, S.cr, 0, .26, .1); E.mesh(new T.CylinderGeometry(.36, .42, .07, 28), dk, S.cr, 0, .09, .1);
    const bl = new T.SphereGeometry(1, 36, 22), q = bl.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) * (1 + E.fbm3(q.getX(i) * 3, 2, q.getZ(i) * 3, 3) * .35)); bl.computeVertexNormals(); E.mesh(bl, E.std(0x4f8fae, { roughness: 1 }), S.cr, 0, .78, .3).scale.set(.33, .13, .34);
    // mobile: small planets hanging over the cradle
    S.mob = new T.Group(); S.mob.position.set(0, 1.95, 0); S.cr.add(S.mob); E.mesh(new T.TorusGeometry(.34, .012, 8, 40), dk, S.mob).rotation.x = Math.PI / 2; [[0x4b8fd8, .07], [0xd2693a, .055], [0xe8c88c, .09], [0xb9b9b9, .04]].forEach((c, i) => { const a = i * 1.57; E.mesh(new T.CylinderGeometry(.004, .004, .3, 4), dk, S.mob, Math.cos(a) * .34, -.15, Math.sin(a) * .34); E.mesh(new T.SphereGeometry(c[1], 18, 14), E.std(c[0], { map: speckle(E, '#ffffff', ['#999', '#ccc'], 200, 30) }), S.mob, Math.cos(a) * .34, -.33, Math.sin(a) * .34); if (i === 2) E.mesh(new T.TorusGeometry(.13, .012, 6, 30), E.std(0xd9b77a), S.mob, Math.cos(a) * .34, -.33, Math.sin(a) * .34).rotation.x = 1.2; });
    S.habL = new T.PointLight(0xffe6c4, .3, 14); S.habL.position.set(0, 3.2, 2); g.add(S.habL);
  }

  function setup(E) { T = E.THREE; E0 = E; E.cam.setViewOffset(1080, 1920, -170, 0, 1080, 1920);
    const g = E.group('ext');
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { dusk: { value: 0 }, storm: { value: 0 }, sd: { value: new T.Vector3(0, .1, -1) } }, vertexShader: SKYV,
      fragmentShader: `uniform float dusk,storm;uniform vec3 sd;varying vec3 p;void main(){vec3 n=normalize(p);float k=smoothstep(-.05,.6,n.y);vec3 d=mix(vec3(.82,.6,.42),vec3(.55,.36,.25),k);vec3 q=mix(vec3(.34,.24,.22),vec3(.05,.04,.07),k);vec3 c=mix(d,q,dusk);
        float s=max(dot(n,normalize(sd)),0.);c+=vec3(.25,.45,.7)*pow(s,18.)*(.25+dusk*.6)+vec3(.8,.9,1.)*smoothstep(.9994,.9997,s)*.8;c=mix(c,vec3(.46,.22,.1),storm);gl_FragColor=vec4(c,1.);}` });
    g.add(new T.Mesh(new T.SphereGeometry(900, 48, 24), S.sky)); E.scene.fog = new T.Fog(0xc98f66, 30, 330);
    lights(E, g, [0xf2d2b4, 0x6b3a22, .62], [0xffe6cc, .9], [-20, 24, 16], 26);
    const tg = new T.PlaneGeometry(420, 420, 230, 230); tg.rotateX(-Math.PI / 2); const tp = tg.attributes.position, col = new Float32Array(tp.count * 3), c1 = new T.Color(0xc46a3c), c2 = new T.Color(0x8c4426), c3 = new T.Color(0xd99262);
    for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i); tp.setY(i, gy(x, z)); const n = E.fbm3(x * .05, 7, z * .05, 4), c = c1.clone().lerp(n > 0 ? c3 : c2, Math.min(1, Math.abs(n) * 1.6)); col.set([c.r, c.g, c.b], i * 3); }
    tg.setAttribute('color', new T.BufferAttribute(col, 3)); tg.computeVertexNormals(); E.mesh(tg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: rep(speckle(E, '#e8e0da', ['#fff', '#b59c8c', '#8d7566', '#cbb8aa'], 5200, 4), 70, 70) }), g);
    [1, 2, 3].forEach(k => inst(E, rockGeo(E, .55, 3, k * 5), E.std([0x9a5232, 0x7d4029, 0xb36a45][k - 1], { roughness: .95, map: speckle(E, '#ddd', ['#fff', '#888', '#aaa'], 900, 9) }), 130, g, d => { const a = E.R2(0, 6.283), r = 5.8 + Math.pow(E.rnd(), 1.7) * 95, x = Math.cos(a) * r, z = Math.sin(a) * r, s = E.R2(.08, .5) * (r > 20 ? 2.4 : 1); d.position.set(x, gy(x, z) + s * .1, z); d.rotation.set(E.rnd() * .6, E.rnd() * 6, E.rnd() * .6); d.scale.set(s * E.R2(.8, 1.5), s * E.R2(.5, .9), s); }));
    // layered mesas on the horizon
    for (let i = 0; i < 9; i++) { const a = -2.9 + i * .34 + E.R2(-.1, .1), r = E.R2(135, 230), h = E.R2(16, 42), m = new T.CylinderGeometry(.72, 1.25, 1, 72, 26, false), p = m.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), n = 1 + E.fbm3(x * 2 + i * 9, y * .6, z * 2, 5) * .5 + Math.sin(y * 42) * .035; p.setXYZ(k, x * n, y + (y > .45 ? E.fbm3(x * 2, i, z * 2, 3) * .08 : 0), z * n); } m.computeVertexNormals(); const o = E.mesh(m, E.std(i % 2 ? 0xa85a37 : 0x934c30, { roughness: 1 }), g, Math.cos(a) * r, h * .42, Math.sin(a) * r); o.scale.set(h * E.R2(.9, 1.7), h, h); o.rotation.y = E.R2(0, 6); }
    S.base = habitat(E, g, -13, -27); rover(E, g, 5.2, -11.5, .5);
    interior(E);
    const P = (o, h) => { const p = E.max(o); if (h) p.head.scale.setScalar(h); p.root.visible = false; g.add(p.root); if (o.suit) { // readable gold visor, red bands like Max's hoodie, hoses
        const red = E.std(0xd23a2e, { roughness: .6 }), gy2 = E.std(0x6c7482, { roughness: .5 }); p.helmet.material.color.set(0xd2d4d8); const vg = new T.SphereGeometry(.247, 36, 24, Math.PI * .5 - 1.02, 2.04, 1.02, 1.0); E.mesh(vg, E.std(0xc98a2a, { metalness: .75, roughness: .18, emissive: 0x4a2a06 }), p.head, 0, .02, 0); const vr = E.mesh(new T.TorusGeometry(.2, .018, 8, 40), gy2, p.head, 0, .0, .155); vr.scale.set(1.04, .6, 1);
        E.mesh(new T.TorusGeometry(.17, .035, 10, 30), gy2, p.neck, 0, .02, 0).rotation.x = Math.PI / 2; [p.aL, p.aR].forEach(a => { E.mesh(new T.CylinderGeometry(.073, .073, .07, 18, 1, true), red, a.up, 0, -.14, 0); E.mesh(new T.CylinderGeometry(.068, .068, .05, 18, 1, true), gy2, a.fo, 0, -.22, 0); }); [p.lL, p.lR].forEach(l => { E.mesh(new T.CylinderGeometry(.085, .085, .08, 18, 1, true), red, l.hp, 0, -.2, 0); E.mesh(new T.SphereGeometry(.07, 14, 10), gy2, l.kn, 0, 0, .03); });
        [-1, 1].forEach(s => tube([[s * .07, .26, .16], [s * .17, .24, .17], [s * .2, .4, .08], [s * .15, .5, -.12]], .016, gy2, p.spine, 16)); } return p; };
    S.P = { baby: P({ scale: .46 }, 1.6), kid: P({ scale: .62 }, 1.3), boy: P({ scale: .78 }, 1.15), teen: P({ scale: .93 }, 1.04), man: P({}), mid: P({ hair: 0x77695e }), g60: P({ hair: 0xa9a39b }), old: P({ scale: .95, hair: 0xebe8e2 }), skid: P({ suit: true, scale: .62 }, 1.15), sboy: P({ suit: true, scale: .78 }, 1.08), sman: P({ suit: true }) };
    S.earth = E.mesh(new T.SphereGeometry(2.1, 16, 12), new T.MeshBasicMaterial({ color: 0x9fd0ff, fog: false }), g, 60, 190, -500); S.earth.castShadow = false;
    S.dust = E.particles(1500, { color: 0xd89868, size: .16, opacity: .4 }); g.add(S.dust.pts);
    const xg = scanStage(E, 0x1c1424, 0xff9a5c);
    S.ray = []; const rm = new T.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: .75 }); for (let i = 0; i < 34; i++) { const m = new T.Mesh(new T.CylinderGeometry(.006, .012, .6, 6), rm); m.rotation.z = .5; xg.add(m); S.ray.push([m, E.rnd(), E.rnd(), E.rnd()]); }
    // germs: spiky virus-like balls
    S.germ = []; for (let i = 0; i < 12; i++) { const v = new T.Group(), c = E.pick([0x7bd64a, 0xc65be0, 0xf0a13a]), m = E.std(c, { emissive: c, emissiveIntensity: .25, roughness: .5 }); const b = E.mesh(rockGeo(E, .18, 3, i), m, v); b.scale.setScalar(.1); for (let k = 0; k < 22; k++) { const y = 1 - 2 * (k + .5) / 22, r = Math.sqrt(1 - y * y), a = k * 2.4, d = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); const s = E.mesh(new T.CylinderGeometry(.005, .007, .05, 5), m, v, d.x * .115, d.y * .115, d.z * .115); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); E.mesh(new T.SphereGeometry(.015, 8, 6), m, v, d.x * .143, d.y * .143, d.z * .143); } xg.add(v); S.germ.push([v, E.rnd(), E.rnd(), E.rnd()]); }
  }
  /* ---------- per frame ---------- */
  function world(E, dusk, storm, inside) { E.only(...(inside ? ['ext', 'hab'] : ['ext'])); S.sky.uniforms.dusk.value = dusk; S.sky.uniforms.storm.value = storm; S.sky.uniforms.sd.value.set(.25, .34 - dusk * .24, -1);
    const f = new T.Color(0xc98f66).lerp(new T.Color(0x3a2522), dusk).lerp(new T.Color(0x75391a), storm); E.scene.fog.color.copy(f); E.scene.fog.near = E.lp(30, 4, storm); E.scene.fog.far = E.lp(330, 46, storm);
    S.hemi.intensity = .62 - dusk * .28 - storm * .12; S.sun.intensity = .9 - dusk * .6 - storm * .6; S.fill.intensity = .42; S.habL.intensity = .14 + dusk * .2 + storm * .22; if (inside) { S.sun.intensity *= .72; S.hemi.intensity *= .88; S.fill.intensity = .28 + dusk * .22 + storm * .1; } S.hglow.emissiveIntensity = .6 + dusk * .7; S.earth.visible = dusk > .6; S.beacon.visible = (E.t % 1.2) < .6;
    Object.values(S.P).forEach(p => p.root.visible = false); S.cr.visible = false; S.mob.rotation.y = E.t * .5;
    const c = E.cam.position, t = E.t, v = 1 + storm * 13; S.dust.pts.visible = !inside; S.dust.pts.material.opacity = .22 + storm * .3; S.dust.set(s => [c.x - 13 + (s[0] * 26 + t * v * (.6 + s[3] * .8)) % 26, .1 + s[1] * s[1] * (2 + storm * 8) + Math.sin(t * 2 + s[2] * 9) * .1, c.z - 2.4 - s[2] * 22]); if (storm) E.tint = [1.05, .95, .86]; }
  function who(E, n, x, z, pose, face, inside) { const p = S.P[n]; p.root.visible = true; p.root.position.set(x, inside ? .13 : gy(x, z), z); p.pose(pose, E.t); p.face(face, E.t); return p; }
  function baby(E, face) { const p = who(E, 'baby', 0, 0, 'sit', face, true); p.root.position.y = .64; p.root.rotation.y = 0; S.cr.visible = true; const w = Math.sin(E.t * 2.4) * .3; p.aL.sh.rotation.x = -1.5 + w; p.aR.sh.rotation.x = -1.4 - w; p.lL.hp.rotation.x = p.lR.hp.rotation.x = -1.45; p.lL.kn.rotation.x = p.lR.kn.rotation.x = .3; return p; }
  function rays(E, on) { S.ray.forEach(r => { r[0].visible = on; if (on) { const k = (E.t * (.9 + r[3] * .6) + r[1]) % 1; r[0].position.set((r[2] - .5) * 1.9 - .9 + k * 1.5, 2.6 - k * 2.7, (r[3] - .5) * 1.2); } }); }
  function germs(E, on) { S.germ.forEach((v, i) => { v[0].visible = on; if (on) { const a = v[1] * 6.28 + E.t * (.25 + v[2] * .2), r = .55 + v[3] * .45; v[0].position.set(Math.cos(a) * r, .5 + v[2] * 1.25 + Math.sin(E.t + i) * .06, Math.sin(a) * r); v[0].rotation.set(E.t * .5 + i, E.t * .7, 0); v[0].scale.setScalar(.7 + v[3] * .5); } }); }
  const H = Math.PI / 2, IN = true;
  const beats = [
    [ (E, u) => { world(E, .05, 0, IN); const p = baby(E, 'happy'); E.move([.9, 1.75, 2.7], [.65, 1.6, 2.35], [0, 1.25, 0], [0, 1.2, 0], E.ease(u), 50); S.fill.position.set(2, 4, 5); S.fill.target.position.set(0, 1, 0); },
      (E, u) => { world(E, .05, 0); const p = who(E, 'sman', 1, 0, 'wave', 'calm'); around(E, p, 1.35, 6.8, 2, 1.45, 6.2, 1.8, E.ease(u), .2); } ],
    [ (E, u) => { world(E, .1, 0, IN); baby(E, 'calm'); E.move([-1.2, 1.9, 2.5], [-.7, 1.7, 2.4], [0, 1.2, 0], [0, 1.2, 0], E.ease(u), 50); S.fill.position.set(-2, 4, 5); S.fill.target.position.set(0, 1, 0); },
      (E, u) => { world(E, .1, 0); const p = who(E, 'sman', -9, -14.5, 'walk', 'calm'); E.move([2, 3.4, 1], [0, 3, -1.5], [-10, 2.2, -20], [-10.5, 2.2, -20], E.ease(u), 50); p.root.rotation.y = 2.8; } ],
    [ (E, u) => { world(E, .12, 0); const p = who(E, 'skid', .5, -1, 'walk', 'calm'); around(E, p, 1.15, 5.6, 1.7, 1.3, 5, 1.5, E.ease(u), .35); },
      (E, u) => { scan(E, { bpm: 100, breath: 22, brain: .35 }, 'stand', { scale: .66 }); S.X.person.head.scale.setScalar(1.3); rays(E, true); germs(E, false); E.move([.9, 1.15, 2.6], [.6, 1, 2.4], [0, .72, 0], [0, .72, 0], E.ease(u), 50); } ],
    [ (E, u) => { world(E, .25, E.ss(0, .7, u) * .55 + .2); const p = who(E, 'sman', .5, -2, 'stand', 'calm'); p.mix([['stand', .4], ['weak', .6]], E.t, 1); p.spine.rotation.x += .15; around(E, p, 1.2, 5.6, 1.6, 1.35, 5, 1.5, E.ease(u), .4); },
      (E, u) => { world(E, .4, .92, IN); const p = who(E, 'teen', 0, 0, 'stand', 'scared', IN); around(E, p, H - .4, 4.4, 1.6, H - .2, 4, 1.5, E.ease(u), .35); } ],
    [ (E, u) => { scan(E, { bpm: 62, breath: 13, brain: .25 }, 'stand'); S.X.person.head.scale.setScalar(1); rays(E, false); germs(E, false); E.move([1.5, 1.4, 3.1], [1.1, 1.3, 2.8], [0, 1.08, 0], [0, 1.08, 0], E.ease(u), 50); },
      (E, u, s) => { world(E, .3, 0, IN); const p = who(E, 'man', 0, 0, 'stand', 'calm', IN), hop = Math.abs(Math.sin(s * 1.35)); p.root.position.y += hop * .55; p.mix([['stand', 1 - hop * .6], ['fall', hop * .6]], E.t * .3, 1); p.face('happy', E.t); around(E, { root: { position: new T.Vector3(0, .13, 0), scale: { x: 1 }, rotation: p.root.rotation } }, H + .4, 4.5, 1.6, H + .25, 4.3, 1.6, E.ease(u), .1, 1.2); } ],
    [ (E, u) => { world(E, .9, 0, IN); const p = who(E, 'mid', .3, -1.2, 'stand', 'calm', IN); around(E, p, H + .5, 4.4, 1.5, H + .3, 4.1, 1.3, E.ease(u), .9, 1.15); },
      (E, u, s) => { world(E, .8, 0, IN); const k = E.ss(.2, 1.2, s), p = who(E, 'mid', 0, 0, 'stand', 'pain', IN); p.mix([['stand', 1 - k], ['slump', k]], E.t, 1); p.body.position.y -= .12 * k; p.lL.hp.rotation.x -= .35 * k; p.lR.hp.rotation.x -= .35 * k; p.lL.kn.rotation.x += .4 * k; p.lR.kn.rotation.x += .4 * k; p.face(k > .4 ? 'pain' : 'calm', E.t); around(E, p, H - .35, 4.2, 1.5, H - .2, 3.9, 1.4, E.ease(u), .3, .95); E.tint = [.93, 1, 1.1]; } ],
    [ (E, u) => { scan(E, { bpm: 88, breath: 20, lungs: .35, brain: .5 }, 'stand'); rays(E, false); germs(E, true); E.move([-1.5, 1.4, 3.1], [-1.1, 1.3, 2.8], [0, 1.08, 0], [0, 1.08, 0], E.ease(u), 50); },
      (E, u) => { world(E, .55, 0, IN); const p = who(E, 'g60', 0, 0, 'shiver', 'tired', IN); p.tint('pale', .4); around(E, p, H + .3, 4.3, 1.5, H + .15, 4, 1.4, E.ease(u), .2, 1); } ],
    [ (E, u) => { world(E, .93, 0, IN); const p = who(E, 'old', 0, -.4, 'stand', 'tired', IN); p.spine.rotation.x += .16; p.head.rotation.x -= .1; around(E, p, H - .4, 4.4, 1.6, H - .2, 4, 1.5, E.ease(u), .35, 1.05); },
      (E, u) => { world(E, 1, 0); const p = who(E, 'sman', 1.4, 0, 'stand', 'calm'); p.root.rotation.y = 2.8; E.move([2.6, 2, 6], [4.2, 4.4, 11], [1, 1.8, 0], [.2, 2.2, -3], E.ease(u), 50); } ]
  ];
  return { setup, beats };
})();
