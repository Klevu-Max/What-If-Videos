/* What if Yellowstone's supervolcano erupted today? (v2 escalation short) */
const SCENE = (() => {
  const S = {};
  let T;
  const frac = x => x - Math.floor(x);
  const hash = n => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);

  /* ================= LANDSCAPE: caldera, forest, lake, eruption column ================= */
  const skyFS = `uniform vec3 top,hor;uniform float storm,glow;varying vec3 vWP;
    void main(){vec3 d=normalize(vWP);float k=smoothstep(-.05,.5,d.y);vec3 c=mix(hor,top,k);
      vec3 st=mix(vec3(.46,.38,.32),vec3(.14,.12,.12),k);c=mix(c,st,storm);
      c+=vec3(1.,.35,.08)*glow*smoothstep(.35,-.05,d.y)*.6;gl_FragColor=vec4(c,1.);}`;
  function makeSky(E, parent) {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false,
      uniforms: { top: { value: new T.Color(0x2f6cb8) }, hor: { value: new T.Color(0xa8c8e6) }, storm: { value: 0 }, glow: { value: 0 } },
      vertexShader: 'varying vec3 vWP;void main(){vWP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: skyFS });
    const sky = new T.Mesh(new T.SphereGeometry(9000, 32, 16), m); parent.add(sky); return m;
  }
  function terrainH(E, x, z) {
    const r = Math.hypot(x, z);
    let h = (E.fbm3(x * .0016, 0, z * .0016, 5) * .5 + .5) * 70 - 18;
    h += Math.pow(Math.max(0, E.fbm3(x * .003 + 7, 1, z * .003, 4)), 1.5) * 110;
    const rim = Math.exp(-Math.pow((r - 170) / 50, 2)) * 26;
    const bowl = E.ss(220, 60, r);
    return E.lp(h, 4, bowl) + rim;
  }
  function buildLand(E) {
    const g = E.group('land');
    S.landSky = makeSky(E, g);
    const geo = new T.PlaneGeometry(7000, 7000, 260, 260); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = terrainH(E, x, z); p.setY(i, h);
      const n = E.fbm3(x * .02, 3, z * .02, 2) * .5 + .5;
      let c = [.2 + n * .06, .36 + n * .08, .17];
      if (h > 55) c = E.lerp3(c, [.46, .43, .4], E.ss(55, 80, h));
      if (h > 95) c = E.lerp3(c, [.92, .94, .97], E.ss(95, 115, h));
      if (Math.hypot(x, z) < 210 && h < 14) c = E.lerp3(c, [.62, .55, .42], .55);
      col.set(c, i * 3);
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const ground = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); ground.receiveShadow = true; g.add(ground);
    // ash blanket that fades in over the landscape
    S.ashMat = new T.MeshStandardMaterial({ color: 0x8a8580, roughness: 1, transparent: true, opacity: 0 });
    const ash = new T.Mesh(geo, S.ashMat); ash.position.y = .4; g.add(ash);
    // lake inside the caldera
    S.lake = new T.Mesh(new T.CircleGeometry(120, 64), E.std(0x1d5f8a, { roughness: .15, metalness: .3 }));
    S.lake.rotation.x = -Math.PI / 2; S.lake.position.set(-60, 6.5, 70); g.add(S.lake);
    // pine forest
    const N = 5000, cone = new T.ConeGeometry(1.8, 7, 7); cone.translate(0, 3.5, 0);
    S.trees = new T.InstancedMesh(cone, E.std(0xffffff, { roughness: .85 }), N); S.trees.castShadow = true;
    const m = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pos = new T.Vector3(), c = new T.Color();
    let k = 0;
    for (let i = 0; i < N * 3 && k < N; i++) {
      const a = E.rnd() * 6.283, r = 60 + Math.pow(E.rnd(), .7) * 900, x = Math.cos(a) * r, z = Math.sin(a) * r, h = terrainH(E, x, z);
      if (h > 60 || Math.hypot(x + 60, z - 70) < 128) continue;
      const s = E.R2(1.2, 2.6); pos.set(x, h - .3, z); sc.set(s, s * E.R2(.9, 1.4), s); m.compose(pos, q, sc); S.trees.setMatrixAt(k, m);
      c.setHSL(E.R2(.28, .36), E.R2(.35, .55), E.R2(.16, .26)); S.trees.setColorAt(k, c); k++;
    }
    S.trees.count = k; g.add(S.trees);
    // glowing fissure ring
    S.ring = new T.Mesh(new T.TorusGeometry(150, 1.8, 8, 160), new T.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0 }));
    S.ring.rotation.x = Math.PI / 2; S.ring.position.y = 10; g.add(S.ring);
    // steam vents before the eruption
    const sv = 300, sp = new Float32Array(sv * 3); S.steam = [];
    for (let i = 0; i < sv; i++) S.steam.push([E.R2(-160, 160), E.R2(-160, 160), E.rnd(), E.R2(.6, 1.4)]);
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
    S.steamPts = new T.Points(sg, new T.PointsMaterial({ color: 0xf2f2f2, size: 5, transparent: true, opacity: .35, depthWrite: false })); g.add(S.steamPts);
    // eruption column: instanced puffs
    S.NP = 1100;
    S.puffs = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), E.std(0xffffff, { roughness: 1 }), S.NP); S.puffs.castShadow = false;
    S.puffs.instanceColor = new T.InstancedBufferAttribute(new Float32Array(S.NP * 3), 3);
    S.pf = []; for (let i = 0; i < S.NP; i++) S.pf.push([E.rnd(), E.rnd() * 6.283, Math.sqrt(E.rnd()), E.R2(.7, 1.3), E.R2(.03, .07), E.rnd()]);
    g.add(S.puffs);
    // lava fountains
    S.NL = 500; S.lava = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xffa43a }), S.NL);
    S.lv = []; for (let i = 0; i < S.NL; i++) S.lv.push([E.R2(-90, 90), E.R2(-90, 90), E.R2(14, 30), E.rnd(), E.R2(-5, 5), E.R2(-5, 5), E.R2(.8, 2)]); g.add(S.lava);
    // ground shock ring of dust
    S.shock = new T.Mesh(new T.TorusGeometry(1, .18, 10, 120), new T.MeshStandardMaterial({ color: 0xa89a88, roughness: 1, transparent: true, opacity: 0 }));
    S.shock.rotation.x = Math.PI / 2; g.add(S.shock);
    // lightning bolts inside the plume
    S.bolts = [];
    for (let b = 0; b < 6; b++) {
      const pts = []; let x = E.R2(-60, 60), y = E.R2(120, 380), z = E.R2(-60, 60);
      for (let k2 = 0; k2 < 12; k2++) { pts.push(new T.Vector3(x, y, z)); x += E.R2(-14, 14); y -= E.R2(6, 14); z += E.R2(-14, 14); }
      const l = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xd8e6ff, transparent: true, opacity: 0 }));
      g.add(l); S.bolts.push(l);
    }
    // falling ash near the camera
    const na = 3000, ap = new Float32Array(na * 3); S.ashFall = [];
    for (let i = 0; i < na; i++) S.ashFall.push([E.rnd(), E.rnd(), E.rnd(), E.R2(.6, 1.4)]);
    const ag = new T.BufferGeometry(); ag.setAttribute('position', new T.BufferAttribute(ap, 3));
    S.ashPts = new T.Points(ag, new T.PointsMaterial({ color: 0x7d7670, size: 1.6, transparent: true, opacity: 0, depthWrite: false })); g.add(S.ashPts);
    // a jetliner for scale at 10 km (=100 units)
    S.jet = new T.Group(); g.add(S.jet);
    const white = E.std(0xf4f6f8, { roughness: .35, metalness: .2 });
    const fus = E.mesh(new T.CylinderGeometry(2.2, 2.2, 22, 16), white, S.jet); fus.rotation.z = Math.PI / 2; E.mesh(new T.SphereGeometry(2.2, 16, 12), white, S.jet, 11, 0, 0); const tl = E.mesh(new T.SphereGeometry(2.2, 16, 12), white, S.jet, -11, 0, 0); tl.scale.x = 1.6;
    const wing = E.mesh(new T.BoxGeometry(6, .5, 34), white, S.jet, 1, -.6, 0); wing.rotation.y = .25;
    E.mesh(new T.BoxGeometry(4, 7, .5), E.std(0xd7263d), S.jet, -11.5, 3.5, 0);
    E.mesh(new T.BoxGeometry(3, .4, 12), white, S.jet, -11, .5, 0);
    S.jet.scale.setScalar(1.6);
  }
  function plumeH(te) { return te <= 0 ? 0 : Math.min(500, 60 + te * 48); }
  function setEruption(E, te, k) { // te = seconds since the blast, k = overall intensity
    const m = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pos = new T.Vector3(), c = new T.Color();
    const H = plumeH(te), umb = E.ss(300, 500, H) * Math.min(1, Math.max(0, te - 8) / 10);
    for (let i = 0; i < S.NP; i++) {
      const p = S.pf[i];
      if (te <= 0) { m.makeScale(0, 0, 0); S.puffs.setMatrixAt(i, m); continue; }
      const kk = frac(p[0] + te * p[4]);
      let y = kk * H;
      let r = (14 + y * .16) * p[2];
      const top = umb > 0 && kk > .8 ? (kk - .8) / .2 : 0;
      if (top > 0) { r += top * 520 * umb * (.4 + .6 * p[2]); y = H - 30 + Math.sin(p[1] * 3 + te) * 15 - top * 25; }
      const a = p[1] + te * .05;
      pos.set(Math.cos(a) * r, y + 4, Math.sin(a) * r);
      const s = (10 + y * .09 + top * 40) * p[3] * (.85 + .2 * Math.sin(te * .8 + i)) * E.ss(0, .08, kk) * Math.min(1, te * 1.5);
      sc.set(s, s * .9, s); m.compose(pos, q, sc); S.puffs.setMatrixAt(i, m);
      const hot = E.ss(60, 0, y) * (.6 + .4 * p[5]);
      const g0 = .3 + p[5] * .14 - top * .06;
      c.setRGB(E.lp(g0, 1, hot), E.lp(g0 * .95, .45, hot), E.lp(g0 * .9, .12, hot));
      S.puffs.setColorAt(i, c);
    }
    S.puffs.instanceMatrix.needsUpdate = true; S.puffs.instanceColor.needsUpdate = true;
    for (let i = 0; i < S.NL; i++) {
      const L = S.lv[i], P = 2.4, s = frac(te / P + L[3]) * P;
      if (te <= 0) { m.makeScale(0, 0, 0); S.lava.setMatrixAt(i, m); continue; }
      const y = L[2] * s * 3 - 9.8 * s * s * 1.2;
      pos.set(L[0] * .4 + L[4] * s * 6, Math.max(0, y) + 6, L[1] * .4 + L[5] * s * 6); const ss = y > 0 ? L[6] : 0; sc.set(ss, ss, ss); m.compose(pos, q, sc); S.lava.setMatrixAt(i, m);
    }
    S.lava.instanceMatrix.needsUpdate = true;
    S.ring.material.opacity = te > -1.5 ? E.cl((te + 1.5) / 1.5, 0, 1) * .95 : 0;
    const sr = Math.max(0, te) * 160; S.shock.scale.set(sr, sr, 60 + sr * .1); S.shock.position.y = 8; S.shock.material.opacity = te > 0 ? .7 * Math.exp(-te / 2.5) : 0;
    S.bolts.forEach((b, i) => { const f = Math.floor(te * 7 + i * 3); b.material.opacity = te > 2 && hash(f * 1.7 + i) > .8 ? 1 : 0; b.scale.setScalar(H / 400); });
    S.ashMat.opacity = E.cl(k, 0, 1) * .85;
    S.landSky.uniforms.storm.value = E.cl(k * 1.1, 0, .95); S.landSky.uniforms.glow.value = te > 0 ? .5 : 0;
    const sp = S.steamPts.geometry.attributes.position;
    S.steam.forEach((s, i) => { const kk = frac(s[2] + E.t * .25 * s[3]); sp.array.set([s[0], 8 + kk * 40, s[1]], i * 3); }); sp.needsUpdate = true;
    S.steamPts.material.opacity = te > 0 ? 0 : .3;
  }
  function ashFall(E, k, cx, cy, cz, spread) {
    const ap = S.ashPts.geometry.attributes.position;
    S.ashFall.forEach((a, i) => { const y = frac(a[1] - E.t * .12 * a[3]); ap.array.set([cx + (a[0] - .5) * spread + Math.sin(E.t + i) * 2, cy + (y - .5) * spread * .7, cz + (a[2] - .5) * spread], i * 3); });
    ap.needsUpdate = true; S.ashPts.material.opacity = k;
  }

  /* ================= CITY under ash ================= */
  function facadeTex(E, base) {
    return E.canvasTex(128, 256, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 14; r++) for (let k = 0; k < 4; k++) { const on = E.rnd() < .45; g.fillStyle = on ? '#ffd58a' : '#22364d'; g.fillRect(10 + k * 29, 10 + r * 17.6, 20, 11); }
    });
  }
  function buildCity(E) {
    const c = E.group('city');
    S.citySky = makeSky(E, c);
    S.cityGround = E.std(0x6a8f4a, { roughness: .95 });
    const ground = E.mesh(new T.PlaneGeometry(3000, 3000), S.cityGround, c); ground.rotation.x = -Math.PI / 2;
    const road = E.mesh(new T.PlaneGeometry(1200, 12), E.std(0x3a3d42, { roughness: .85 }), c, 0, .03, 0); road.rotation.x = -Math.PI / 2;
    [-7.5, 7.5].forEach(z => E.mesh(new T.BoxGeometry(1200, .3, 3), E.std(0xbdb8ae, { roughness: .9 }), c, 0, .15, z));
    S.caps = [];
    const capMat = E.std(0x9a958e, { roughness: 1 });
    const cols = ['#b49a7a', '#8fa3b5', '#9a8270', '#c2ad94', '#7d93a8', '#a88f78', '#c7bcae'];
    for (let row = 0; row < 3; row++) for (let x = -200; x < 200; x += E.R2(13, 19)) {
      const w = E.R2(9, 13), d = E.R2(9, 12), h = row === 0 ? E.R2(10, 24) : E.R2(18, 46), z = -16 - row * 16 - E.R2(0, 3);
      const tex = facadeTex(E, E.pick(cols)); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, Math.max(1, Math.round(h / 28)));
      E.mesh(new T.RoundedBoxGeometry(w, h, d, 3, .7), E.std(0xffffff, { map: tex, emissive: 0xffc070, emissiveMap: tex, emissiveIntensity: .25, roughness: .6 }), c, x, h / 2, z);
      const cap = E.mesh(new T.RoundedBoxGeometry(w + .3, 1, d + .3, 2, .45), capMat, c, x, h, z); S.caps.push({ o: cap, y: h });
    }
    // parked cars with ash caps
    const carCols = [0xd7263d, 0x1b998b, 0xf46036, 0x2e86de, 0xf9c80e, 0xeeeeee, 0x222222];
    const glass = E.std(0x1a2533, { roughness: .1, metalness: .6 }), tyre = E.std(0x111111, { roughness: .9 }), wheelG = new T.CylinderGeometry(.42, .42, .3, 16);
    for (let i = 0; i < 30; i++) {
      const car = new T.Group(), x = -150 + i * 10 + E.R2(-2, 2), z = E.pick([-2.8, 2.8]); car.position.set(x, .45, z); c.add(car);
      E.mesh(new T.RoundedBoxGeometry(4.2, 1.1, 2, 3, .35), E.std(E.pick(carCols), { roughness: .3, metalness: .4 }), car, 0, .45, 0);
      E.mesh(new T.RoundedBoxGeometry(2.3, .9, 1.8, 3, .3), glass, car, -.2, 1.25, 0);
      [[-1.3, .95], [1.3, .95], [-1.3, -.95], [1.3, -.95]].forEach(q => { const wh = E.mesh(wheelG, tyre, car, q[0], 0, q[1]); wh.rotation.x = Math.PI / 2; });
      const cap = E.mesh(new T.RoundedBoxGeometry(2.5, 1, 2, 2, .45), capMat, car, -.2, 1.7, 0); S.caps.push({ o: cap, y: 1.7, car: true });
    }
    // trees
    const leaf = E.std(0x4f8a3f, { roughness: .8 }), bark = E.std(0x6b4a2f, { roughness: .9 }), ico = new T.IcosahedronGeometry(1, 2);
    for (let x = -150; x < 150; x += 12) [-10.5, 10.5].forEach(z => {
      const t = new T.Group(); t.position.set(x + E.R2(-2, 2), 0, z); c.add(t);
      E.mesh(new T.CylinderGeometry(.22, .32, 3.2, 8), bark, t, 0, 1.6, 0);
      for (let k = 0; k < 3; k++) { const b = E.mesh(ico, leaf, t, E.R2(-.6, .6), 3.6 + k * .7, E.R2(-.6, .6)); b.scale.setScalar(E.R2(1.3, 1.9)); }
      const cap = E.mesh(new T.SphereGeometry(1.9, 16, 8, 0, 6.283, 0, 1.3), capMat, t, 0, 4.4, 0); S.caps.push({ o: cap, y: 4.4, tree: true });
    });
    // rising ash layer on the ground
    S.ashLayer = E.mesh(new T.BoxGeometry(3000, 1, 3000), E.std(0x8f8a84, { roughness: 1 }), c, 0, -1, 0);
    // distant plume behind the skyline
    S.farPlume = [];
    const pm = E.std(0x4a4440, { roughness: 1 });
    for (let i = 0; i < 70; i++) {
      const y = i < 50 ? i * 22 : 1050 + E.R2(-40, 40), r = i < 50 ? 40 + i * 3 : E.R2(100, 600), a = E.rnd() * 6.283;
      const m = E.mesh(new T.IcosahedronGeometry(1, 2), pm, c, -500 + Math.cos(a) * r * .5, y, -2600 + Math.sin(a) * r * .3);
      m.scale.setScalar(i < 50 ? 70 + i * 2 : E.R2(120, 200)); m.castShadow = false;
    }
    const na = 4000, ap = new Float32Array(na * 3); S.cityAsh = [];
    for (let i = 0; i < na; i++) S.cityAsh.push([E.R2(-80, 80), E.rnd(), E.R2(-40, 30), E.R2(.6, 1.4)]);
    const ag = new T.BufferGeometry(); ag.setAttribute('position', new T.BufferAttribute(ap, 3));
    S.cityAshPts = new T.Points(ag, new T.PointsMaterial({ color: 0xb0aaa2, size: .35, transparent: true, opacity: .9, depthWrite: false })); c.add(S.cityAshPts);
  }
  function cityAsh(E, depth, storm) { // depth in units (1 unit = 1 m)
    S.ashLayer.position.y = -.5 + depth;
    S.caps.forEach(c => { const d = c.car ? Math.min(depth, 1.2) : depth; c.o.scale.y = Math.max(.01, d * (c.tree ? .8 : 1)); c.o.position.y = c.y + (c.tree ? 0 : d * .5 - .1); c.o.visible = depth > .02; });
    S.citySky.uniforms.storm.value = storm;
    const ap = S.cityAshPts.geometry.attributes.position;
    S.cityAsh.forEach((a, i) => { const y = frac(a[1] - E.t * .15 * a[3]) * 40; ap.array.set([a[0] + Math.sin(E.t * .7 + i) * 1.5, y, a[2]], i * 3); }); ap.needsUpdate = true;
  }

  /* ================= SPACE: globe with spreading ash ================= */
  function earthTextures(E) {
    const w = 1024, h = 512, hd = new Uint8Array(w * h * 4), cd = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      const lat = (y / (h - 1) - .5) * Math.PI;
      for (let x = 0; x < w; x++) {
        const lon = x / w * 2 * Math.PI, cx = Math.cos(lat) * Math.cos(lon), cy = Math.sin(lat), cz = Math.cos(lat) * Math.sin(lon);
        const e = E.fbm3(cx * 1.6 + 3, cy * 1.6, cz * 1.6, 6) * .5 + .5, d = E.fbm3(cx * 7, cy * 7 + 9, cz * 7, 3) * .5 + .5, c = E.fbm3(cx * 2.6 + 11, cy * 4.5, cz * 2.6, 5) * .5 + .5;
        const i = (y * w + x) * 4;
        hd[i] = Math.round(E.cl(e * 1.15 - .08, 0, 1) * 255); hd[i + 1] = Math.round(d * 255); hd[i + 3] = 255;
        cd[i] = cd[i + 1] = cd[i + 2] = 255; cd[i + 3] = Math.round(E.ss(.52, .7, c + (d - .5) * .25) * 230);
      }
    }
    // find a big land area around 44°N for "Yellowstone"
    let best = -1, bx = 0, by = 0;
    for (let y = Math.round(h * .72); y < h * .78; y += 4) for (let x = 0; x < w; x += 8) {
      let n = 0; for (let dy = -40; dy <= 40; dy += 8) for (let dx = -80; dx <= 80; dx += 8) { const yy = E.cl(y + dy, 0, h - 1), xx = ((x + dx) % w + w) % w; if (hd[(yy * w + xx) * 4] > .58 * 255) n++; }
      if (n > best) { best = n; bx = x; by = y; }
    }
    const mk = d => { const t = new T.DataTexture(d, w, h, T.RGBAFormat); t.wrapS = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
    return { height: mk(hd), clouds: mk(cd), u: bx / w, v: by / h };
  }
  const earthVS = `varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vUv=uv;vWN=normalize(mat3(modelMatrix)*normal);vec4 wp=modelMatrix*vec4(position,1.);vWP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const earthFS = `uniform sampler2D hmap;uniform vec3 sunDir,ashC;uniform float ashR,haze;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vec4 tx=texture2D(hmap,vUv);float h=tx.r,dt=tx.g;float alat=abs(vUv.y-.5)*2.;
      vec3 land=mix(vec3(.16,.38,.13),vec3(.42,.47,.2),dt);land=mix(land,vec3(.62,.5,.3),smoothstep(.6,.75,h));
      vec3 col;bool water=h<.56;
      if(water){float d=clamp((.56-h)*5.,0.,1.);col=mix(vec3(.06,.42,.62),vec3(.01,.07,.24),d);}else col=land;
      col=mix(col,vec3(.93,.96,1.),smoothstep(.8,.9,alat+dt*.06));
      float ph=vUv.x*6.28318,la=(vUv.y-.5)*3.14159;vec3 d=vec3(-cos(ph)*cos(la),sin(la),sin(ph)*cos(la));
      float ang=acos(clamp(dot(d,ashC),-1.,1.));float e=ashR*(.75+.5*dt);
      float a=smoothstep(e,e*.7,ang)*step(.001,ashR);
      col=mix(col,mix(vec3(.46,.4,.34),vec3(.26,.23,.21),smoothstep(e*.6,0.,ang)),a*.95);
      col=mix(col,vec3(.6,.55,.45),haze*.55);
      vec3 n=normalize(vWN);float ndl=dot(n,sunDir);float lit=smoothstep(-.08,.35,ndl)*(1.-haze*.35);
      vec3 v=normalize(cameraPosition-vWP);float sp=water&&a<.5?pow(max(dot(reflect(-sunDir,n),v),0.),60.)*.9*(1.-haze):0.;
      gl_FragColor=vec4(col*(lit*1.2+.035)+vec3(1.,.95,.85)*sp*lit,1.);}`;
  const cloudFS = `uniform sampler2D cmap;uniform vec3 sunDir;uniform float off,fadeA;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){float a=texture2D(cmap,vUv+vec2(off,0.)).a*fadeA;float l=smoothstep(-.1,.3,dot(normalize(vWN),sunDir));
      gl_FragColor=vec4(vec3(1.)*(l*1.1+.03),a*(.25+.75*l));}`;
  const atmoFS = `uniform vec3 sunDir;uniform vec3 tint;varying vec3 vWN;varying vec3 vWP;
    void main(){vec3 n=normalize(vWN),v=normalize(cameraPosition-vWP);float f=pow(1.-max(dot(n,v),0.),2.6);
      float l=smoothstep(-.35,.4,dot(n,sunDir));gl_FragColor=vec4(tint*f*(.25+1.4*l),f*l);}`;
  function uvDir(u, v) { const ph = u * Math.PI * 2, la = (v - .5) * Math.PI; return new T.Vector3(-Math.cos(ph) * Math.cos(la), Math.sin(la), Math.sin(ph) * Math.cos(la)); }
  function buildSpace(E) {
    const sp = E.group('space');
    S.tex = earthTextures(E);
    S.yDir = uvDir(S.tex.u, S.tex.v);
    const r = 10;
    S.emat = new T.ShaderMaterial({ uniforms: { hmap: { value: S.tex.height }, sunDir: { value: new T.Vector3(1, 0, 0) }, ashC: { value: S.yDir.clone() }, ashR: { value: 0 }, haze: { value: 0 } }, vertexShader: earthVS, fragmentShader: earthFS });
    sp.add(new T.Mesh(new T.SphereGeometry(r, 128, 96), S.emat));
    S.cmat = new T.ShaderMaterial({ uniforms: { cmap: { value: S.tex.clouds }, sunDir: S.emat.uniforms.sunDir, off: { value: 0 }, fadeA: { value: .35 } }, vertexShader: earthVS, fragmentShader: cloudFS, transparent: true, depthWrite: false });
    sp.add(new T.Mesh(new T.SphereGeometry(r * 1.012, 96, 64), S.cmat));
    S.amat = new T.ShaderMaterial({ uniforms: { sunDir: S.emat.uniforms.sunDir, tint: { value: new T.Vector3(.35, .6, 1) } }, vertexShader: earthVS, fragmentShader: atmoFS, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    sp.add(new T.Mesh(new T.SphereGeometry(r * 1.045, 96, 64), S.amat));
    // haze shell
    S.hazeMat = new T.MeshBasicMaterial({ color: 0xc9b48a, transparent: true, opacity: 0, depthWrite: false });
    sp.add(new T.Mesh(new T.SphereGeometry(r * 1.03, 64, 48), S.hazeMat));
    // Yellowstone marker + pins for far cities (east)
    S.dot = new T.Mesh(new T.SphereGeometry(.16, 16, 12), new T.MeshBasicMaterial({ color: 0xff3b1f })); S.dot.position.copy(S.yDir).multiplyScalar(r * 1.015); sp.add(S.dot);
    const east = new T.Vector3(0, 1, 0).cross(S.yDir).normalize().negate(); // eastward on the sphere
    const south = S.yDir.clone().cross(east).normalize();
    S.pins = [];
    [[.47, .1], [.44, -.3], [.24, -.05]].forEach(([d, sd]) => {
      const dir = S.yDir.clone().applyAxisAngle(south, -d).applyAxisAngle(S.yDir, 0).add(south.clone().multiplyScalar(sd * .5)).normalize();
      const pin = new T.Mesh(new T.SphereGeometry(.12, 12, 8), new T.MeshBasicMaterial({ color: 0xffd21f })); pin.position.copy(dir).multiplyScalar(r * 1.02); sp.add(pin); S.pins.push(pin);
    });
    S.east = east; S.south = south;
    // stars
    const n = 5000, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = E.rnd() * 2 - 1, a = E.rnd() * 6.283, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * 4000, u * 4000, Math.sin(a) * s * 4000], i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
    sp.add(new T.Points(g, new T.PointsMaterial({ color: 0xdfe6ff, size: 2, sizeAttenuation: false })));
    S.sunMesh = new T.Mesh(new T.SphereGeometry(28, 32, 24), new T.MeshBasicMaterial({ color: 0xfff3d6 })); sp.add(S.sunMesh);
  }
  // camera looking at a point on the globe: dir rotated by (yaw east, pitch north), distance from centre
  function globeCam(E, yaw, pitch, dist, fov, lookOff) {
    const d = S.yDir.clone().applyAxisAngle(new T.Vector3(0, 1, 0), yaw); d.applyAxisAngle(new T.Vector3().crossVectors(d, new T.Vector3(0, 1, 0)).normalize(), -pitch);
    const sun = d.clone().applyAxisAngle(new T.Vector3(0, 1, 0), -.5); sun.y += .25; sun.normalize();
    S.emat.uniforms.sunDir.value.copy(sun); S.sunMesh.position.copy(sun).multiplyScalar(1500).add(new T.Vector3(0, 0, 0));
    const lo = lookOff || [0, 0, 0];
    E.look(d.x * dist, d.y * dist, d.z * dist, lo[0], lo[1], lo[2], fov);
    E.scene.background = new T.Color(0x000000);
  }

  /* ================= SHOTS ================= */
  const B = i => TL.beats[i];
  const eruptT = () => B(0).t1 - 1.5;
  const te = () => E_.t - eruptT();
  let E_;
  function land(E, k) { E_ = E; E.only('land'); E.scene.background = null; setEruption(E, te(), k); }

  const beats = [
    [ // hook: calm caldera, then it blows
      (E, u) => { land(E, 0); ashFall(E, 0, 0, 0, 0, 10); S.jet.visible = false;
        E.move([430, 300, 600], [380, 260, 520], [0, 10, 40], [0, 20, 30], E.ease(u), 48); E.shake = .15 * u; },
      (E, u, s) => { land(E, 0); ashFall(E, 0, 0, 0, 0, 10); S.jet.visible = false; const t = te();
        E.move([380, 220, 520], [460, 200, 620], [0, 60, 0], [0, 140, 0], E.easeOut(u), 52);
        if (t > 0) { E.shake = 2.2 * Math.exp(-t * 1.5) + .4; E.flash = .8 * Math.exp(-t * 10); E.tint = [1.08, 1, .92]; } else E.shake = .3; }
    ],
    [ // 0 seconds: 1,000 km³ blasts out
      (E, u) => { land(E, .1 + u * .1); S.jet.visible = false; ashFall(E, 0, 0, 0, 0, 10);
        E.move([560, 120, 700], [520, 140, 640], [0, 170, 0], [0, 210, 0], E.ease(u), 52); E.shake = .6; E.tint = [1.06, 1, .92]; },
      (E, u) => { land(E, .2); S.jet.visible = false; ashFall(E, .8, -110, 40, 140, 160);
        E.move([-115, 22, 145], [-105, 26, 135], [0, 90, 0], [0, 150, 0], E.ease(u), 64); E.shake = .9; E.tint = [1.08, .98, .9]; },
      (E, u) => { land(E, .25); S.jet.visible = false; ashFall(E, 0, 0, 0, 0, 10);
        const a = .9 + u * .5; E.look(Math.cos(a) * 700, 420, Math.sin(a) * 700, 0, 120, 0, 50); E.shake = .5; E.tint = [1.05, .98, .9]; }
    ],
    [ // minutes later: 50 km column, jets fly at 10 km
      (E, u) => { land(E, .35); ashFall(E, 0, 0, 0, 0, 10); S.jet.visible = true;
        S.jet.position.set(-620 + u * 200, 100, 300); S.jet.rotation.set(0, 0, 0);
        E.move([-250, 230, 2300], [-200, 240, 2150], [-180, 260, 0], [-160, 265, 0], E.ease(u), 30); E.shake = .3; E.tint = [1.04, .98, .92]; },
      (E, u) => { land(E, .4); ashFall(E, 0, 0, 0, 0, 10); S.jet.visible = true;
        S.jet.position.set(-420 + u * 120, 100, 120); S.jet.rotation.set(0, -.2, 0);
        E.move([-560, 130, 260], [-540, 140, 240], [-200, 200, 0], [-160, 280, 0], E.ease(u), 55); E.shake = .25; },
      (E, u) => { land(E, .45); ashFall(E, 0, 0, 0, 0, 10); S.jet.visible = false;
        E.move([800, 900, 1300], [700, 880, 1200], [0, 420, 0], [0, 440, 0], E.ease(u), 50); E.shake = .35; E.tint = [1.02, .97, .92]; }
    ],
    [ // hours later: cities buried
      (E, u) => { E.only('city'); E.scene.background = null; cityAsh(E, .15 + u * .25, .9);
        E.move([-60, 14, 40], [-50, 12, 34], [0, 12, -20], [10, 12, -20], E.ease(u), 55); E.tint = [1.02, .98, .92]; E.shake = .15; },
      (E, u) => { E.only('city'); cityAsh(E, .4 + u * .35, .92);
        E.move([-14, 2.6, 9], [-8, 2.6, 7.5], [10, 1.2, 0], [16, 1.4, 0], E.ease(u), 58); E.tint = [1, .97, .92]; E.shake = .1; },
      (E, u) => { E.only('city'); cityAsh(E, .75 + u * .4, .95);
        E.move([30, 46, 70], [20, 40, 60], [0, 8, -10], [0, 8, -12], E.ease(u), 52); E.tint = [.98, .95, .9]; E.shake = .2; }
    ],
    [ // days later: ash spreads 1,500 km
      (E, u) => { E.only('space'); S.emat.uniforms.ashR.value = .03 + E.ease(u) * .1; S.emat.uniforms.haze.value = 0; S.hazeMat.opacity = 0; S.pins.forEach(p => p.visible = false);
        globeCam(E, .1, .12, 32, 40); S.cmat.uniforms.off.value = -E.t * .004; },
      (E, u) => { E.only('space'); S.emat.uniforms.ashR.value = .13 + E.ease(u) * .11; S.pins.forEach(p => p.visible = false);
        globeCam(E, .35 - u * .1, .25, 50, 40); S.cmat.uniforms.off.value = -E.t * .004; }
    ],
    [ // weeks later: coast to coast
      (E, u) => { E.only('space'); S.emat.uniforms.ashR.value = .24 + E.ease(u) * .12; S.pins.forEach(p => p.visible = true);
        globeCam(E, .3, .2, 46, 40); S.cmat.uniforms.off.value = -E.t * .004; E.tint = [1, .98, .95]; },
      (E, u) => { E.only('space'); S.emat.uniforms.ashR.value = .36 + E.ease(u) * .12; S.pins.forEach(p => p.visible = true);
        globeCam(E, .45 + u * .1, .05, 58, 40); S.cmat.uniforms.off.value = -E.t * .004; E.tint = [1, .97, .93]; }
    ],
    [ // years later: global haze
      (E, u) => { E.only('space'); S.emat.uniforms.ashR.value = .48 + u * .3; S.emat.uniforms.haze.value = E.ease(u) * .7; S.hazeMat.opacity = E.ease(u) * .18; S.pins.forEach(p => p.visible = true);
        S.amat.uniforms.tint.value.set(.75, .62, .45); globeCam(E, .5 + u * .6, .1, 60, 40); E.tint = [1.02, .96, .88]; },
      (E, u) => { E.only('space'); S.emat.uniforms.ashR.value = .9; S.emat.uniforms.haze.value = .7 + u * .25; S.hazeMat.opacity = .2 + u * .1; S.pins.forEach(p => p.visible = false);
        S.amat.uniforms.tint.value.set(.75, .6, .42); globeCam(E, 1.3 + u * .5, .2, 64 - u * 6, 40); E.tint = [1, .93, .84]; }
    ]
  ];

  function setup(E) {
    T = E.THREE; E_ = E;
    const hemi = new T.HemisphereLight(0xd6e8ff, 0x4a3b2a, .5); E.scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff0d8, .95); sun.position.set(-300, 500, 400); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -200, right: 200, top: 200, bottom: -200, far: 1500 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006;
    E.scene.add(sun); E.scene.add(sun.target);
    buildLand(E); buildCity(E); buildSpace(E);
  }
  return { setup, beats };
})();
