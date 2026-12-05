/* What if you were trapped under rubble after an earthquake? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  const CUT = 1.25; // the cut-away plane (front face of the rubble, z)

  function vcolor(geo, f) { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; } geo.setAttribute('color', new T.BufferAttribute(c, 3)); }

  // broken concrete slab: a segmented box with ragged, eroded edges, bumpy faces and darker broken edges
  function slabGeo(E, w, t, d, seed, rag) {
    rag = rag == null ? 1 : rag;
    const g = new T.BoxGeometry(w, t, d, Math.max(4, Math.round(w * 7)), 3, Math.max(4, Math.round(d * 7))), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const ex = Math.abs(x) / (w / 2), ez = Math.abs(z) / (d / 2), edge = E.ss(.82, 1, Math.max(ex, ez));
      const n1 = E.fbm3(x * 1.3 + seed, 0, z * 1.3, 4), n2 = E.fbm3(x * 4 + seed, 0, z * 4 + seed, 3), n3 = E.fbm3(x * 6, y * 6 + seed, z * 6, 2);
      // erode the outline inward with noise (broken edge), crumble thickness at the edges
      const er = (Math.abs(n1) * .55 + Math.abs(n2) * .18) * rag * edge;
      if (ex > ez) x -= Math.sign(x) * (er + n3 * .03 * edge); else z -= Math.sign(z) * (er + n3 * .03 * edge);
      y += n2 * .008 + (y > 0 ? -1 : 1) * edge * Math.abs(n2) * t * .35 * rag;
      p.setXYZ(i, x, y + E.fbm3(x * .4 + seed, 0, z * .4, 2) * .03, z);
    }
    g.computeVertexNormals();
    { const nr = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(nr.getX(i)), ay = Math.abs(nr.getY(i)), az = Math.abs(nr.getZ(i));
      if (ay > ax && ay > az) uv.setXY(i, x * .35, z * .35); else if (ax > az) uv.setXY(i, z * .35, y * .35); else uv.setXY(i, x * .35, y * .35); } uv.needsUpdate = true; }
    vcolor(g, (x, y, z) => { const v = .82 + E.fbm3(x * 3 + seed, y * 3, z * 3, 3) * .22, ed = E.ss(.75, 1, Math.max(Math.abs(x) / (w / 2), Math.abs(z) / (d / 2)));
      const k = v * (1 - ed * .25); return [k * .98, k * .95, k * .9]; });
    return g;
  }
  // irregular concrete / brick chunk
  function chunkGeo(E, seed, det, sharp) {
    const g = new T.SphereGeometry(1, [10, 14, 20][det == null ? 2 : det], [7, 10, 14][det == null ? 2 : det]), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      let n = 1 + E.fbm3(x * 1.2 + seed, y * 1.2, z * 1.2, 4) * .5 - Math.abs(E.fbm3(x * 2.6 + seed, y * 2.6, z * 2.6, 2)) * (sharp || .35);
      // flatten toward a blocky shape
      const bx = Math.sign(x) * Math.pow(Math.abs(x), .6), by = Math.sign(y) * Math.pow(Math.abs(y), .6), bz = Math.sign(z) * Math.pow(Math.abs(z), .6);
      p.setXYZ(i, E.lp(x, bx, .55) * n, E.lp(y, by, .55) * n * .7, E.lp(z, bz, .55) * n); }
    g.computeVertexNormals();
    return g;
  }
  function rebar(E, parent, pts, mat) { const c = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))); return E.mesh(new T.TubeGeometry(c, 24, .016, 6), mat, parent); }

  function setup(E) {
    T = E.THREE;
    const g = E.group('quake');
    // ---------- textures ----------
    const concTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#a3a097'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const s = E.rnd() * 3 + .5, v = 120 + E.rnd() * 90 | 0; c.fillStyle = `rgba(${v},${v - 4},${v - 10},${.25 + E.rnd() * .5})`; c.beginPath(); c.arc(E.rnd() * w, E.rnd() * h, s, 0, 6.283); c.fill(); } // aggregate
      for (let i = 0; i < 40; i++) { const gr = c.createRadialGradient(0, 0, 0, 0, 0, 60); const x = E.rnd() * w, y = E.rnd() * h; c.save(); c.translate(x, y); gr.addColorStop(0, 'rgba(70,60,50,.18)'); gr.addColorStop(1, 'rgba(70,60,50,0)'); c.fillStyle = gr; c.fillRect(-60, -60, 120, 120); c.restore(); } // stains
      c.strokeStyle = 'rgba(40,36,32,.55)'; for (let i = 0; i < 26; i++) { let x = E.rnd() * w, y = E.rnd() * h; c.lineWidth = .6 + E.rnd() * 1.4; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (E.rnd() - .5) * 40; y += (E.rnd() - .5) * 40; c.lineTo(x, y); } c.stroke(); } // cracks
    });
    concTex.wrapS = concTex.wrapT = T.RepeatWrapping; concTex.repeat.set(1.5, 1.5);
    const conc = new T.MeshStandardMaterial({ map: concTex, vertexColors: true, roughness: .92 });
    const brickTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#8f8678'; c.fillRect(0, 0, w, h); const bw = 64, bh = 26;
      for (let r = 0; r < h / bh; r++) for (let k = -1; k < w / bw + 1; k++) { const x = k * bw + (r % 2) * bw / 2, v = E.rnd(); c.fillStyle = `rgb(${118 + v * 40 | 0},${66 + v * 22 | 0},${52 + v * 16 | 0})`; c.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6);
        c.fillStyle = `rgba(0,0,0,${E.rnd() * .15})`; c.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6); }
      for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(230,220,200,${E.rnd() * .25})`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 2); } });
    brickTex.wrapS = brickTex.wrapT = T.RepeatWrapping;
    const brick = new T.MeshStandardMaterial({ map: brickTex, roughness: .9 });
    const brickC = new T.MeshStandardMaterial({ map: concTex, color: 0xc0725a, roughness: .9 });
    const tileTex = E.canvasTex(512, 512, (c, w, h) => { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = E.rnd() * 18; c.fillStyle = `rgb(${196 - v},${186 - v},${168 - v})`; c.fillRect(i * s, j * s, s, s); c.strokeStyle = '#6d665c'; c.lineWidth = 3; c.strokeRect(i * s, j * s, s, s); }
      for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(150,135,110,${E.rnd() * .35})`; c.beginPath(); c.arc(E.rnd() * w, E.rnd() * h, E.rnd() * 6, 0, 6.283); c.fill(); } // dust
      c.strokeStyle = 'rgba(30,28,25,.7)'; for (let i = 0; i < 10; i++) { let x = E.rnd() * w, y = E.rnd() * h; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (E.rnd() - .5) * 70; y += (E.rnd() - .5) * 70; c.lineTo(x, y); } c.stroke(); } });
    tileTex.wrapS = tileTex.wrapT = T.RepeatWrapping; tileTex.repeat.set(3, 3);
    const asphTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#3c3d40'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 14000; i++) { const v = 40 + E.rnd() * 50 | 0; c.fillStyle = `rgba(${v},${v},${v + 3},.6)`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 2); }
      for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(170,158,135,${E.rnd() * .3})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1 + E.rnd() * 2, 1 + E.rnd() * 2); } // dust grit
      c.fillStyle = '#d8c25a'; for (let y = 0; y < h; y += 128) c.fillRect(w / 2 - 6, y, 12, 70); // centre line
      c.strokeStyle = 'rgba(15,15,15,.3)'; for (let i = 0; i < 8; i++) { let x = E.rnd() * w, y = E.rnd() * h; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (E.rnd() - .5) * 60; y += (E.rnd() - .5) * 60; c.lineTo(x, y); } c.stroke(); } });
    asphTex.wrapS = asphTex.wrapT = T.RepeatWrapping; asphTex.repeat.set(36, 36);
    const rustTex = E.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#6e3f22'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${120 + E.rnd() * 80 | 0},${60 + E.rnd() * 30 | 0},30,.6)`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 2); } });
    const rust = new T.MeshStandardMaterial({ map: rustTex, roughness: .7, metalness: .4 });
    const woodTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7a5434'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { c.strokeStyle = `rgba(${60 + E.rnd() * 40 | 0},35,18,.35)`; c.beginPath(); c.moveTo(0, y); for (let x = 0; x < w; x += 16) c.lineTo(x, y + Math.sin(x * .05 + y) * 2); c.stroke(); } });
    const wood = new T.MeshStandardMaterial({ map: woodTex, roughness: .75 });

    // ---------- sky, fog, lights ----------
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { day: { value: 1 }, dust: { value: .6 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float day,dust;varying vec3 p;void main(){vec3 d=normalize(p);float k=smoothstep(-.05,.55,d.y);vec3 c=mix(vec3(.82,.74,.62),vec3(.36,.5,.68),k);c=mix(c,mix(vec3(.78,.64,.48),vec3(.55,.5,.45),k),dust);vec3 n=mix(vec3(.08,.1,.17),vec3(.01,.02,.06),k);gl_FragColor=vec4(mix(n,c,day),1.);}' });
    g.add(new T.Mesh(new T.SphereGeometry(900, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xb9a58c, 20, 160);
    S.hemi = new T.HemisphereLight(0xe6dccb, 0x4a4036, .55); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xffe7c4, .9); S.sun.position.set(-14, 22, 16); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 90 }); S.sun.shadow.camera.updateProjectionMatrix();
    S.sun.shadow.bias = -.0005; g.add(S.sun); g.add(S.sun.target); S.sun.target.position.set(0, 1, 0);
    S.fill = new T.PointLight(0xffd8a8, .7, 7, 1.5); S.fill.position.set(-.2, .9, 1.9); g.add(S.fill); // light reaching into the void
    S.work = new T.SpotLight(0xf2f5ff, 0, 40, .55, .5, 1); S.work.position.set(-5, 6.2, 5.5); S.work.target.position.set(0, 1.5, 0); g.add(S.work); g.add(S.work.target);
    { const n = 1800, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = E.rnd() * .9 + .1, a = E.rnd() * 6.283, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * 800, u * 800, Math.sin(a) * s * 800], i * 3); }
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(p, 3));
      S.stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); g.add(S.stars); }

    // ---------- street ----------
    const st = new T.PlaneGeometry(140, 140, 70, 70); st.rotateX(-Math.PI / 2);
    { const p = st.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, E.fbm3(x * .08, z * .08, 3, 3) * .08 * E.ss(4, 9, Math.hypot(x, z))); } st.computeVertexNormals(); }
    const street = E.mesh(st, new T.MeshStandardMaterial({ map: asphTex, roughness: .95 }), g, 0, -.02, 0); street.castShadow = false;
    // kerb + pavement along the front
    // low debris on the street in front of the void (foreground depth, kept below the eye line)
    for (let i = 0; i < 26; i++) { const x = E.rnd() < .5 ? E.R2(-4.5, -2.2) : E.R2(1.8, 4.5), z = E.R2(CUT + .1, CUT + 1.0), s = E.R2(.04, .14); const m = E.mesh(chunkGeo(E, 900 + i, 1), i % 4 ? conc : brickC, g, x, s * .3, z); m.scale.set(s * E.R2(1, 1.8), s * .7, s * E.R2(.8, 1.4)); m.rotation.set(E.R2(0, 3), E.R2(0, 3), E.R2(0, 3)); }
    // broken asphalt plates near the pile
    for (let i = 0; i < 14; i++) { const x = E.R2(-9, 9), z = E.R2(2.8, 9); if (Math.abs(x - 4.2) < 2.4 && z < 6) continue; const m = E.mesh(slabGeo(E, E.R2(.6, 1.6), .12, E.R2(.5, 1.2), i * 9, 1.2), new T.MeshStandardMaterial({ map: asphTex, vertexColors: true, roughness: .95 }), g, x, .03, z); m.rotation.set(E.R2(-.15, .15), E.R2(0, 3), E.R2(-.15, .15)); }

    // ---------- the void pocket (ground floor, cut-away) ----------
    // floor slab with tiles and a ragged front edge, foundation below
    const fl = slabGeo(E, 9, .3, 6.5, 11, .5); const floor = E.mesh(fl, new T.MeshStandardMaterial({ map: tileTex, vertexColors: true, roughness: .85 }), g, 0, -.13, CUT - 3.25);
    const fnd = E.mesh(slabGeo(E, 9.4, .7, 6.6, 12, .7), conc, g, 0, -.62, CUT - 3.3);
    // slab A: the fallen ceiling leaning over the person (high on the left, resting on the floor at the right)
    S.slabs = [];
    const addSlab = (geo, mat, x, y, z, rx, ry, rz, drop) => { const m = E.mesh(geo, mat, g, x, y, z); m.rotation.set(rx, ry, rz); S.slabs.push({ m, y, rz, drop: drop || 6 }); return m; };
    S.A = addSlab(slabGeo(E, 5.6, .34, 5.2, 21), conc, .15, .82, CUT - 2.6, 0, 0, -.27, 5);
    // column stub holding up the high end, with bent rebar
    const col = E.mesh(slabGeo(E, .55, 1.15, .55, 31, .6), conc, g, -2.55, .5, -.2); col.rotation.set(.05, .2, .04);
    [[-.18, -.15], [.16, -.12], [-.16, .18], [.18, .15]].forEach((q, i) => rebar(E, g, [[-2.55 + q[0], .9, -.2 + q[1]], [-2.55 + q[0] * 1.2, 1.25, -.2 + q[1] * 1.3], [-2.5 + q[0] * 2 + .1 * i, 1.45, -.1 + q[1] * 2]], rust));
    // slab B above (tilted the other way), slab C on top and a pile of chunks
    S.B = addSlab(slabGeo(E, 6.4, .32, 5.4, 41), conc, -.3, 2.0, CUT - 2.75, .03, .05, .2, 6);
    S.C = addSlab(slabGeo(E, 7, .34, 5.6, 51), conc, .4, 3.05, CUT - 2.9, -.04, -.04, -.08, 7);
    // wedge chunks between slabs (keep the layers apart like a real pancake collapse)
    const chunks = [[-2.3, 1.55, .6, .55], [1.8, 1.35, .7, .45], [2.6, .32, .9, .42], [-1.4, 2.62, .5, .45], [1.9, 2.55, .2, .5], [-3, 2.4, -.5, .6], [3.1, 1.9, -.2, .5], [-.6, 1.5, -1.2, .4]];
    chunks.forEach((q, i) => { const m = E.mesh(chunkGeo(E, i * 5.3, 2), conc, g, q[0], q[1], q[2]); m.scale.set(q[3] * E.R2(1, 1.5), q[3] * E.R2(.6, .9), q[3] * E.R2(.8, 1.2)); m.rotation.set(E.R2(0, 3), E.R2(0, 3), E.R2(0, 3)); vcolor(m.geometry, (x, y, z) => { const v = .78 + E.fbm3(x * 3, y * 3 + i, z * 3, 2) * .25; return [v, v * .97, v * .92]; }); S.slabs.push({ m, y: q[1], rz: m.rotation.z, drop: 5 + i * .3 }); });
    // exposed rebar sticking out of the slab edges at the cut face
    [[S.A, 7], [S.B, 9], [S.C, 8]].forEach(([sl, n], k) => { for (let i = 0; i < n; i++) { const x = -2.6 + i * (5.2 / n) + E.R2(-.2, .2); const y0 = sl.position.y + (k === 0 ? -x * .27 : k === 1 ? x * .2 : -x * .08) + E.R2(-.05, .05), z0 = CUT - .12;
      const r = rebar(E, g, [[x, y0, z0 - .6], [x + E.R2(-.05, .05), y0 + E.R2(-.04, .04), z0 + .05], [x + E.R2(-.25, .25), y0 + (k === 0 ? E.R2(.05, .3) : E.R2(-.25, .15)), z0 + E.R2(.2, .45)]], rust); S.slabs.push({ m: r, y: 0, rz: 0, drop: [5, 6, 7][k] }); } });
    // the back of the pocket: broken brick wall, a cabinet that is holding the slab up, a water pipe, books
    const bw = new T.BoxGeometry(6, 1.9, .22, 40, 12, 2); { const p = bw.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > 0) y -= Math.abs(E.fbm3(x * .9, 7, 1, 3)) * .25 + E.ss(-1, 3, x) * .9; p.setXYZ(i, x, y, z + E.fbm3(x * 2, y * 2, 3, 2) * .03); } bw.computeVertexNormals(); }
    brickTex.repeat.set(1, .25); const bwm = E.mesh(bw, brick, g, 0, .9, -1.15);
    for (let i = 0; i < 22; i++) { const m = E.mesh(chunkGeo(E, 80 + i, 1, .2), i % 3 ? brickC : conc, g, E.R2(-2.4, 2.8), .07, E.R2(-1.05, -.6)); m.scale.set(E.R2(.08, .2), E.R2(.06, .12), E.R2(.06, .14)); m.rotation.set(E.R2(0, 3), E.R2(0, 3), E.R2(0, 3)); }
    const cab = new T.Group(); cab.position.set(-1.8, 0, -.75); cab.rotation.set(0, .25, -.08); g.add(cab);
    E.mesh(new T.RoundedBoxGeometry(.8, 1.05, .45, 3, .03), wood, cab, 0, .53, 0);
    [-.19, .19].forEach(x => { E.mesh(new T.RoundedBoxGeometry(.36, .9, .03, 2, .01), wood, cab, x, .55, .235); E.mesh(new T.CylinderGeometry(.012, .012, .08, 8), E.std(0xb8a46a, { metalness: .8, roughness: .3 }), cab, x * .25, .62, .26); });
    E.mesh(new T.RoundedBoxGeometry(.86, .05, .5, 2, .02), wood, cab, 0, 1.07, 0);
    const pipeM = E.std(0x8c949c, { metalness: .75, roughness: .35 });
    E.mesh(new T.CylinderGeometry(.045, .045, 5.4, 14), pipeM, g, .2, .32, -.95).rotation.z = Math.PI / 2;
    [-2, -.6, .8, 2.2].forEach(x => { E.mesh(new T.TorusGeometry(.055, .015, 8, 16), pipeM, g, x, .32, -.95).rotation.y = Math.PI / 2; E.mesh(new T.BoxGeometry(.04, .12, .08), rust, g, x, .23, -1.0); });
    const bookC = [0x8a2b2b, 0x2b4f8a, 0xc9a24a, 0x2f6b3f, 0xddd6c8];
    for (let i = 0; i < 9; i++) { const b = E.mesh(new T.RoundedBoxGeometry(.16, .04, .22, 1, .01), E.std(bookC[i % 5], { roughness: .7 }), g, E.R2(-2.2, -.9), .03 + (i % 3) * .04, E.R2(-.4, .4)); b.rotation.y = E.R2(0, 3); }
    // broken chair near the feet
    const ch = new T.Group(); ch.position.set(2.0, .02, -.35); ch.rotation.set(0, -.6, 1.25); g.add(ch);
    E.mesh(new T.RoundedBoxGeometry(.42, .05, .42, 2, .02), wood, ch, 0, .45, 0);
    [[-.18, -.18], [.18, -.18], [-.18, .18]].forEach(q => E.mesh(new T.CylinderGeometry(.02, .018, .45, 8), wood, ch, q[0], .22, q[1]));
    E.mesh(new T.RoundedBoxGeometry(.42, .4, .04, 2, .02), wood, ch, 0, .7, -.2);
    // plastic water bottle (empty) by the head
    const bot = new T.Group(); bot.position.set(-1.35, .07, .55); bot.rotation.set(0, .7, Math.PI / 2); g.add(bot);
    E.mesh(new T.CylinderGeometry(.05, .05, .2, 16), new T.MeshStandardMaterial({ color: 0xbfe3f2, roughness: .1, transparent: true, opacity: .55 }), bot, 0, 0, 0);
    E.mesh(new T.CylinderGeometry(.022, .03, .05, 12), new T.MeshStandardMaterial({ color: 0xbfe3f2, roughness: .1, transparent: true, opacity: .55 }), bot, 0, .12, 0);
    E.mesh(new T.CylinderGeometry(.024, .024, .025, 12), E.std(0x2a6fd6), bot, 0, .155, 0);
    E.mesh(new T.CylinderGeometry(.051, .051, .07, 16), E.std(0xe03a2a), bot, 0, -.02, 0);
    // a hanging electrical cable
    rebar(E, g, [[.9, 1.0, .6], [1.0, .75, .7], [1.15, .62, .5], [1.2, .5, .62]], E.std(0x1b1b1b, { roughness: .5 }));

    // ---------- the rubble pile above and the broken building ----------
    for (let i = 0; i < 60; i++) {
      const x = E.R2(-5, 5), z = E.R2(-6, CUT - .45), top = 3.3 + (1 - Math.abs(x) / 5) * 1.4 * (1 - Math.abs(z + 2) / 5);
      const s = i < 26 ? E.R2(.35, .9) : E.R2(.1, .3), m = E.mesh(chunkGeo(E, 200 + i, i < 26 ? 2 : 1), i % 4 === 0 ? brickC : conc, g, x, top + E.R2(-.3, .2), z);
      m.scale.set(s * E.R2(1, 1.6), s * E.R2(.5, .9), s * E.R2(.8, 1.3)); m.rotation.set(E.R2(0, 3), E.R2(0, 3), E.R2(0, 3));
      if (m.material === conc) vcolor(m.geometry, (a, b, c) => { const v = .75 + E.fbm3(a * 3, b * 3 + i, c * 3, 2) * .25; return [v, v * .97, v * .92]; });
      S.slabs.push({ m, y: m.position.y, rz: m.rotation.z, drop: 8 + E.R2(0, 3) });
    }
    for (let i = 0; i < 5; i++) { const m = addSlab(slabGeo(E, E.R2(2, 3.5), .3, E.R2(1.6, 2.6), 300 + i), conc, E.R2(-3.5, 3.5), 3.7 + E.R2(0, .8), E.R2(-4, -1), E.R2(-.5, .5), E.R2(0, 3), E.R2(-.6, .6), 9); }
    // standing side walls of the building with window openings and floor stubs
    const facadeTex = E.canvasTex(512, 1024, (c, w, h) => { c.fillStyle = '#c9b89b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { c.fillStyle = `rgba(${120 + E.rnd() * 60 | 0},${105 + E.rnd() * 50 | 0},90,.25)`; c.fillRect(E.rnd() * w, E.rnd() * h, 3, 3); }
      for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) { const x = 40 + k * 160, y = 40 + r * 165; c.fillStyle = '#2b2a2c'; c.fillRect(x, y, 110, 110); c.fillStyle = 'rgba(140,160,175,.35)'; c.fillRect(x + 8, y + 8, 44, 94); c.strokeStyle = '#ddd4c2'; c.lineWidth = 8; c.strokeRect(x, y, 110, 110); c.fillStyle = '#9c8f78'; c.fillRect(x - 8, y + 110, 126, 12); }
      c.strokeStyle = 'rgba(40,30,25,.7)'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { let x = E.rnd() * w, y = E.rnd() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 10; k++) { x += (E.rnd() - .5) * 60; y += E.rnd() * 50; c.lineTo(x, y); } c.stroke(); } });
    const facade = new T.MeshStandardMaterial({ map: facadeTex, roughness: .9 });
    [[-5.6, 1], [5.8, -1]].forEach(([x, sd], k) => {
      const hgt = 9 + k * 2.5, wg = new T.BoxGeometry(.35, hgt, 7, 2, 50, 30), p = wg.attributes.position;
      for (let i = 0; i < p.count; i++) { let X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); if (Y > -hgt / 2 + 3) Y = Math.min(Y, hgt / 2 - (Math.abs(E.fbm3(Z * .5 + k * 9, 1, 2, 4)) * 4 + E.ss(-3.5, 3.5, Z * sd) * 3.5)); p.setXYZ(i, X + E.fbm3(Y * .3, Z * .3, k, 2) * .05, Y, Z); }
      wg.computeVertexNormals(); const wm = E.mesh(wg, facade, g, x, hgt / 2 - .05, CUT - 3.6); wm.rotation.y = sd * .03;
      for (let f = 1; f < 4; f++) { const m = E.mesh(slabGeo(E, 1.2, .25, 6.4, 400 + f * 7 + k, 1.4), conc, g, x + sd * .7, f * 2.9, CUT - 3.6); m.rotation.z = sd * E.R2(-.25, .05); }
    });
    // ---------- the city behind: damaged buildings with broken tops ----------
    const cityTex = E.canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#bfb19a'; c.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let k = 0; k < 5; k++) { c.fillStyle = E.rnd() < .2 ? '#151515' : '#3a3c40'; c.fillRect(14 + k * 48, 14 + r * 31, 30, 20); }
      for (let i = 0; i < 2000; i++) { c.fillStyle = `rgba(90,80,70,${E.rnd() * .2})`; c.fillRect(E.rnd() * w, E.rnd() * h, 3, 3); } });
    for (let i = 0; i < 26; i++) { const x = E.R2(-60, 60), z = -E.R2(16, 70), w = E.R2(5, 12), hgt = E.R2(8, 26), d = E.R2(5, 10);
      if (Math.abs(x) < 8 && z > -22) continue;
      const bg = new T.BoxGeometry(w, hgt, d, 10, 14, 6), p = bg.attributes.position; for (let j = 0; j < p.count; j++) { let X = p.getX(j), Y = p.getY(j), Z = p.getZ(j); if (Y > 0) Y = Math.min(Y, hgt / 2 - Math.abs(E.fbm3(X * .3 + i, Z * .3, 2, 3)) * hgt * (i % 3 === 0 ? .9 : .25)); p.setXYZ(j, X, Y, Z); } bg.computeVertexNormals();
      const t2 = cityTex.clone(); t2.needsUpdate = true; t2.wrapS = t2.wrapT = T.RepeatWrapping; t2.repeat.set(w / 10, hgt / 20);
      const m = E.mesh(bg, new T.MeshStandardMaterial({ map: t2, color: new T.Color().setHSL(.08, .12, E.R2(.45, .7)), roughness: .9 }), g, x, hgt / 2 - .1, z); m.rotation.set(0, E.R2(-.2, .2), E.R2(-.04, .04)); m.castShadow = false; }
    // rubble mounds along the street
    for (let i = 0; i < 40; i++) { const x = E.R2(-30, 30), z = E.R2(-14, -7) - (Math.abs(x) < 6 ? 0 : 0); const s = E.R2(.4, 1.6), m = E.mesh(chunkGeo(E, 500 + i, 1), i % 3 ? conc : brickC, g, x, s * .2, z); m.scale.set(s * 1.4, s * .6, s); m.rotation.y = E.R2(0, 3); if (m.material === conc) vcolor(m.geometry, () => [.8, .78, .74]); }
    // leaning power pole with sagging wires
    const pole = new T.Group(); pole.position.set(-8.5, 0, 3.4); pole.rotation.z = -.18; g.add(pole);
    E.mesh(new T.CylinderGeometry(.11, .15, 8.5, 12), wood, pole, 0, 4.25, 0);
    E.mesh(new T.RoundedBoxGeometry(1.8, .12, .12, 2, .03), wood, pole, 0, 7.7, 0);
    [-.75, 0, .75].forEach(x => E.mesh(new T.CylinderGeometry(.04, .05, .14, 10), E.std(0x5a7d6a, { roughness: .3 }), pole, x, 7.83, 0));
    [-.75, 0, .75].forEach((x, i) => { const a = new T.Vector3(-8.5 + x + 1.4, 7.6, 3.4), b = new T.Vector3(10, 3 + i * .6, 4.5); const pts = []; for (let k = 0; k <= 20; k++) { const v = a.clone().lerp(b, k / 20); v.y -= Math.sin(k / 20 * Math.PI) * 2.2; pts.push(v); } E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .015, 5), E.std(0x111111), g); });

    // ---------- crushed car in front of the building ----------
    const car = new T.Group(); car.position.set(4.4, 0, 3.2); car.rotation.y = -.35; g.add(car); S.car = car;
    const paintTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#9a2f2a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(200,185,160,${E.rnd() * .45})`; c.beginPath(); c.arc(E.rnd() * w, E.rnd() * h, E.rnd() * 3, 0, 6.283); c.fill(); } for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(230,220,200,.5)'; c.beginPath(); const x = E.rnd() * w, y = E.rnd() * h; c.moveTo(x, y); c.lineTo(x + E.rnd() * 40, y + E.rnd() * 6); c.stroke(); } });
    const paint = new T.MeshStandardMaterial({ map: paintTex, roughness: .45, metalness: .3 }), glass = new T.MeshStandardMaterial({ color: 0x20262c, roughness: .08, metalness: .6 }), trim = E.std(0x1c1c1e, { roughness: .6 }), chrome = E.std(0xc8ccd0, { metalness: .9, roughness: .2 });
    E.mesh(new T.RoundedBoxGeometry(4.2, .72, 1.8, 4, .22), paint, car, 0, .62, 0);
    const cabin = E.mesh(new T.RoundedBoxGeometry(2.2, .62, 1.6, 4, .2), paint, car, -.2, 1.15, 0); cabin.scale.set(1, .72, 1); cabin.rotation.z = .04; // roof crushed down
    [[-.2, 1.17, .81, 2.0, .36], [-.2, 1.17, -.81, 2.0, .36]].forEach(q => { const m = E.mesh(new T.PlaneGeometry(q[3], q[4]), glass, car, q[0], q[1], q[2]); if (q[2] < 0) m.rotation.y = Math.PI; });
    const ws = E.mesh(new T.PlaneGeometry(1.45, .5), glass, car, .93, 1.12, 0); ws.rotation.set(0, Math.PI / 2, -.55); ws.rotation.order = 'YXZ'; ws.rotation.x = -.9;
    E.mesh(new T.RoundedBoxGeometry(.2, .1, 1.9, 2, .04), trim, car, 2.08, .42, 0); E.mesh(new T.RoundedBoxGeometry(.2, .1, 1.9, 2, .04), trim, car, -2.08, .42, 0);
    [[2.1, .7, .6], [2.1, .7, -.6]].forEach(q => E.mesh(new T.SphereGeometry(.13, 16, 10), new T.MeshStandardMaterial({ color: 0xfff2d0, emissive: 0x332a10, roughness: .1 }), car, q[0], q[1], q[2]).scale.set(.4, .7, 1.2));
    [[-2.1, .72, .65], [-2.1, .72, -.65]].forEach(q => E.mesh(new T.RoundedBoxGeometry(.06, .16, .34, 1, .02), new T.MeshStandardMaterial({ color: 0xaa1010, emissive: 0x220000, roughness: .2 }), car, q[0], q[1], q[2]));
    E.mesh(new T.RoundedBoxGeometry(.6, .18, .06, 1, .02), E.std(0xe8e4d6), car, 2.12, .52, 0).rotation.y = Math.PI / 2; // plate
    [[1.4, .92], [1.4, -.92], [-1.35, .92], [-1.35, -.92]].forEach(q => { const wh = new T.Group(); wh.position.set(q[0], .36, q[1]); car.add(wh);
      E.mesh(new T.TorusGeometry(.27, .1, 12, 24), trim, wh, 0, 0, 0); E.mesh(new T.CylinderGeometry(.2, .2, .12, 18), chrome, wh, 0, 0, 0).rotation.x = Math.PI / 2;
      for (let s = 0; s < 5; s++) { const sp = E.mesh(new T.BoxGeometry(.04, .32, .03), chrome, wh, 0, 0, Math.sign(q[1]) * .07); sp.rotation.z = s * 1.257; } });
    [.85, -.85].forEach(z => E.mesh(new T.RoundedBoxGeometry(.18, .1, .12, 1, .03), trim, car, .7, 1.02, z * 1.08)); // mirrors
    { const m = E.mesh(slabGeo(E, 1.8, .26, 1.3, 600, 1), conc, car, -.1, 1.55, .1); m.rotation.set(.2, .4, -.15); } // slab on the roof
    for (let i = 0; i < 8; i++) { const m = E.mesh(chunkGeo(E, 700 + i, 1), conc, car, E.R2(-2, 2), E.R2(.95, 1.3), E.R2(-.7, .7)); m.scale.setScalar(E.R2(.06, .16)); }

    // ---------- rescuers on top of the pile, work light tower ----------
    S.res = [];
    [[-1.4, -1.6, 0xff7a1a], [1.5, -2.2, 0xf2c21b], [.2, -3.6, 0xff7a1a]].forEach((q, i) => {
      const r = E.person({ shirt: q[2], pants: 0x2a3550, skin: [0xc58c66, 0xe0a77d, 0x8d5a3b][i], hair: 0x222222, scale: .9 }); g.add(r.root);
      const hel = E.mesh(new T.SphereGeometry(.17, 20, 12, 0, Math.PI * 2, 0, Math.PI * .5), E.std(i === 1 ? 0xffffff : 0xf2c21b, { roughness: .4 }), r.head, 0, .05, 0); hel.scale.set(1, 1.05, 1.1);
      E.mesh(new T.TorusGeometry(.17, .02, 6, 24), E.std(0x333333), r.head, 0, .05, 0).rotation.x = Math.PI / 2;
      const lamp = E.mesh(new T.CylinderGeometry(.035, .035, .04, 12), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 0 }), r.head, 0, .13, .16); lamp.rotation.x = Math.PI / 2;
      [.12, .3].forEach(y => E.mesh(new T.TorusGeometry(.205, .02, 6, 28), E.std(0xd8e0e0, { emissive: 0x404040, roughness: .3 }), r.spine, 0, y, 0).rotation.x = Math.PI / 2); // reflective stripes
      S.res.push({ r, lamp, x: q[0], z: q[1], ph: i * 1.7 });
    });
    const tower = new T.Group(); tower.position.set(-5, 0, 5.5); g.add(tower);
    E.mesh(new T.RoundedBoxGeometry(1.6, .6, 1, 2, .08), E.std(0xe8b81a, { roughness: .5 }), tower, 0, .45, 0);
    [-.6, .6].forEach(x => E.mesh(new T.TorusGeometry(.18, .07, 10, 18), trim, tower, x, .18, .52));
    E.mesh(new T.CylinderGeometry(.05, .07, 5.6, 10), E.std(0x9a9ea4, { metalness: .7, roughness: .4 }), tower, 0, 3.4, 0);
    const lampHead = new T.Group(); lampHead.position.set(0, 6.2, 0); lampHead.lookAt(5, 1.5, -5.5); tower.add(lampHead);
    E.mesh(new T.RoundedBoxGeometry(1.1, .35, .2, 2, .04), E.std(0x2a2a2a), lampHead, 0, 0, 0);
    S.lampPanel = [-.28, .28].map(x => E.mesh(new T.PlaneGeometry(.45, .25), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 }), lampHead, x, 0, .11));

    // ---------- the person ----------
    S.p = E.person({ shirt: 0x6f7f8c, pants: 0x2f3a52, shoes: 0x3a3028, skin: 0xd8a07c, hair: 0x2e2018 });
    g.add(S.p.root);
    // dust on the clothes: lighter speckle texture on the shirt and trousers
    const dustTex = E.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(200,185,160,${E.rnd() * .35})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1.5, 1.5); } });
    S.p.root.traverse(o => { if (o.isMesh && o.material && (o.material.color.getHex() === 0x6f7f8c || o.material.color.getHex() === 0x2f3a52)) { o.material.map = dustTex; o.material.needsUpdate = true; } });

    // ---------- particles ----------
    S.motes = E.particles(420, { color: 0xf0dcc0, size: .03, opacity: .55 }); g.add(S.motes.pts);
    S.cloud = E.particles(700, { color: 0xbfae94, size: 1.1, opacity: .22 }); g.add(S.cloud.pts);
    S.grit = E.particles(260, { color: 0xb8ad9c, size: .04, opacity: .8 }); g.add(S.grit.pts);
    S.breath = E.particles(90, { color: 0xffffff, size: .07, opacity: .2 }); g.add(S.breath.pts);
    // light shaft through a crack into the void
    S.shaft = new T.Mesh(new T.CylinderGeometry(.03, .32, 2.6, 24, 1, true), new T.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: .1, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
    S.shaft.position.set(-.9, 1.35, .35); S.shaft.rotation.z = .35; g.add(S.shaft);
    // rescuer torch beam for the final beat
    S.beam = new T.Mesh(new T.CylinderGeometry(.04, .55, 3.4, 24, 1, true), new T.MeshBasicMaterial({ color: 0xfff6dc, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
    g.add(S.beam);
  }

  /* ---------- per-frame helpers ---------- */
  const B = i => TL.beats[i];
  // world mood: day 1 = daylight, 0 = night; cold 0..1; dust haze 0..1
  function mood(E, day, cold, dust) {
    E.only('quake');
    S.sky.uniforms.day.value = day; S.sky.uniforms.dust.value = dust;
    E.scene.fog.color.copy(new T.Color(0x0c111d).lerp(new T.Color(0xb9a58c).lerp(new T.Color(0x9aa6b4), 1 - dust), day));
    E.scene.fog.near = 12 + (1 - dust) * 30; E.scene.fog.far = 90 + (1 - dust) * 120 - (1 - day) * 30;
    S.hemi.intensity = .2 + day * .38; S.hemi.color.copy(new T.Color(0x6a7fa8).lerp(new T.Color(0xe6dccb), day));
    S.sun.intensity = .18 + day * .72; S.sun.color.copy(new T.Color(0x7f95c4).lerp(new T.Color(0xffe2bc), day));
    S.fill.intensity = .55 + (1 - day) * .25; S.fill.color.copy(new T.Color(0x9fb2d8).lerp(new T.Color(0xffd8a8), day));
    S.stars.material.opacity = (1 - day) * .8;
    const night = 1 - day; S.work.intensity = night * 2.2; S.lampPanel.forEach(m => m.material.emissiveIntensity = night * 2.5);
    S.res.forEach(o => o.lamp.material.emissiveIntensity = night * 3);
    S.shaft.material.opacity = .02 + day * .1; S.shaft.material.color.copy(new T.Color(0x9fb4e0).lerp(new T.Color(0xffe2b0), day));
    E.tint = [1 - cold * .12 - night * .04, 1 - cold * .05, 1 + cold * .08 + night * .04];
    S.beam.material.opacity = 0;
  }
  function settle(E, k) { // k 0..1: the collapse, slabs falling into place
    S.slabs.forEach(o => { const f = E.cl((k - (o.drop - 5) * .05) / .7, 0, 1), e = f * f; o.m.position.y = o.y + (1 - e) * o.drop * (o.y === 0 ? 1 : 1) + (o.y === 0 ? 0 : 0); if (o.y === 0) o.m.position.y = (1 - e) * o.drop; });
  }
  // the person lying in the pocket, rolled toward the camera so the face reads
  const PX = 1.55, PY = .2, PZ = .1;
  function person(E, pose, face, k, roll) {
    S.p.root.position.set(PX, PY, PZ); S.p.root.rotation.set(roll == null ? .55 : roll, Math.PI / 2, 0);
    if (pose) S.p.pose(pose, E.t, k == null ? 1 : k); if (face) S.p.face(face, E.t);
    // breathing chest and small hand movements so they read as alive
    S.p.spine.rotation.x += Math.sin(E.t * 2.4) * .03;
  }
  function arms(E, amt) { // hands moving: reaching up to the slab, then pressing it
    const a = S.p.aR, w = Math.sin(E.t * 1.7);
    a.sh.rotation.x += -1.4 * amt + w * .2 * amt; a.el.rotation.x += -.5 * amt;
    S.p.aL.sh.rotation.x += -.3 * amt; S.p.aL.el.rotation.x += -.9 * amt;
  }
  function rescuers(E, active) {
    S.res.forEach((o, i) => { const r = o.r, x = o.x + Math.sin(E.t * .3 + o.ph) * .3, z = o.z;
      r.root.visible = active; r.root.position.set(x, 4.25 + (i === 2 ? .3 : 0) - Math.abs(x) * .18, z); r.root.rotation.set(0, i === 1 ? -2.4 : .5 + i, 0);
      if (i === 0) { r.pose('slump', E.t + o.ph); r.spine.rotation.x = .9 + Math.sin(E.t * 3 + o.ph) * .15; r.aL.sh.rotation.x = r.aR.sh.rotation.x = -1 + Math.sin(E.t * 3) * .4; } // digging
      else if (i === 1) { r.pose('stand', E.t + o.ph); r.aR.sh.rotation.set(-1.4, 0, .2); r.spine.rotation.x = .25; } // pointing a torch down
      else { r.pose('walk', E.t * .6 + o.ph, .5); }
      r.face('tired', E.t);
    });
  }
  function motes(E, k) { // dust floating in the void
    S.motes.pts.visible = k > 0; S.motes.pts.material.opacity = .5 * k; const t = E.t;
    S.motes.set(s => [-2.4 + s[0] * 4.8 + Math.sin(t * .3 + s[2] * 9) * .15, .1 + s[1] * 1.3 + Math.sin(t * .25 + s[3] * 7) * .1, -.9 + s[2] * 2.3]);
  }
  function cloud(E, age, k) { // collapse dust cloud billowing out from the pile
    S.cloud.pts.visible = k > 0; S.cloud.pts.material.opacity = .25 * k;
    S.cloud.set(s => { const a = s[0] * 6.283, r = (1 + age * (1.5 + s[1] * 3)) * (.4 + s[2]), up = s[3] * (1 + age * 1.6); return [Math.cos(a) * r * 1.6, .3 + up * 2.2, -1.5 + Math.sin(a) * r]; });
  }
  function grit(E, age) { // small bits falling from the slab cracks (aftershock)
    S.grit.pts.visible = age >= 0 && age < 2.2;
    S.grit.set(s => { const tt = age - s[3] * .6; const y = 1.15 - (tt > 0 ? 4.9 * tt * tt : 0); return [-2 + s[0] * 3.6, Math.max(.05, y - s[1] * .1), -.4 + s[2] * 1.2]; });
  }
  function breath(E, show) { const head = new T.Vector3(); S.p.head.getWorldPosition(head); S.breath.pts.visible = !!show; const t = E.t;
    S.breath.set(s => { const per = 2.2, ph = ((t + s[0] * per) % per) / per; return [head.x + (s[1] - .5) * ph * .3, head.y + .12 + ph * .45, head.z + .12 + ph * .25 + (s[2] - .5) * ph * .2]; }); }
  function lift(E, k) { S.p.tint('pale', k); }
  function blend(E, from, to, bi, dur, face) { const w = E.ss(0, dur || 1.5, E.t - B(bi).t0); S.p.mix([[from, 1 - w], [to, w]], E.t, 1); if (face) S.p.face(face, E.t); }

  // camera templates around the void (target the person's chest)
  const front = (E, u, x0, x1, y) => { y = y || .98; E.move([x0 - .95, y, 3.85], [x1 - .95, y - .05, 3.6], [-.5, .3, .1], [-.55, .28, .1], E.ease(u), 50); };

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: the building comes down (outside), then inside the void
      (E, u, s) => { mood(E, 1, 0, .55); settle(E, E.cl(s / 1.1, 0, 1)); rescuers(E, false); cloud(E, Math.max(0, s - .7), E.ss(.6, 1, s)); motes(E, 0); grit(E, -1); breath(E, false);
        person(E, 'lie', 'shock', 1); arms(E, .6);
        if (s > .75) E.shake = .45 * Math.exp(-(s - .75) * 3.5);
        E.move([3.4, 3.4, 11.5], [2.8, 3.1, 10.5], [0, 2.4, 0], [0, 2.2, 0], E.ease(u), 50); },
      (E, u, s) => { mood(E, 1, 0, .55); settle(E, 1); rescuers(E, false); cloud(E, 2.5 + s, .5); motes(E, 1); grit(E, s); breath(E, false);
        person(E, 'lie', 'scared', 1); arms(E, .8 + Math.sin(E.t * 4) * .2);
        front(E, u, -.3, 0); }
    ],
    [ // 1 hour: the golden hour
      (E, u, s) => { mood(E, .95, 0, .45); settle(E, 1); rescuers(E, false); cloud(E, 0, 0); motes(E, 1); grit(E, -1); breath(E, false);
        person(E, 'lie', 'scared', 1); arms(E, .7); lift(E, .1);
        front(E, u, 1.4, 1.0); },
      (E, u, s) => { mood(E, .95, 0, .45); settle(E, 1); rescuers(E, false); motes(E, 1); grit(E, -1); breath(E, false);
        person(E, 'lie', 'scared', 1); arms(E, .5); lift(E, .12);
        E.move([-2.4, 1.0, 3.0], [-2.1, .95, 2.9], [-.45, .25, 0], [-.35, .25, 0], E.ease(u), 50); }
    ],
    [ // day 1: locals digging in the evening light
      (E, u, s) => { mood(E, .75, .05, .3); settle(E, 1); rescuers(E, true); motes(E, 0); grit(E, -1); breath(E, false);
        person(E, 'lie', 'tired', 1); arms(E, .2); lift(E, .2);
        E.move([4.6, 5.2, 8.4], [4.0, 5.4, 7.8], [0, 3.9, -1.8], [0, 4.0, -2], E.ease(u), 50); },
      (E, u, s) => { mood(E, .7, .05, .3); settle(E, 1); rescuers(E, true); motes(E, .8); grit(E, -1); breath(E, false);
        person(E, 'lie', 'tired', 1); arms(E, .4); lift(E, .22);
        front(E, u, .9, .5, .78); }
    ],
    [ // 36 hours: night, aftershock shakes grit loose
      (E, u, s) => { mood(E, .12, .2, .2); settle(E, 1); rescuers(E, true); motes(E, .5); grit(E, s - .4); breath(E, false);
        person(E, 'lie', s > .4 ? 'scared' : 'tired', 1); arms(E, s > .4 ? .9 : .2); lift(E, .3);
        if (s > .4) E.shake = .35 * Math.exp(-(s - .4) * 4);
        front(E, u, -.2, .2); },
      (E, u, s) => { mood(E, .1, .2, .15); settle(E, 1); rescuers(E, true); motes(E, 0); grit(E, -1); breath(E, false);
        person(E, 'lie', 'tired', 1); lift(E, .32);
        E.move([6.2, 2.6, 9.8], [5.4, 2.9, 9.2], [0, 2.4, -.5], [0, 2.5, -.5], E.ease(u), 50); }
    ],
    [ // day 3: chances shrinking, grey daylight
      (E, u, s) => { mood(E, .6, .25, .25); settle(E, 1); rescuers(E, false); motes(E, .9); grit(E, -1); breath(E, false);
        person(E, 'lie', 'tired', 1); arms(E, .1); lift(E, .42); S.p.tint('cold', .2);
        E.move([1.6, .95, 3.3], [1.3, .92, 3.1], [-.4, .25, 0], [-.3, .25, 0], E.ease(u), 50); },
      (E, u, s) => { mood(E, .55, .25, .25); settle(E, 1); rescuers(E, false); motes(E, .9); grit(E, -1); breath(E, false);
        person(E, 'lie', 'tired', 1); lift(E, .45); S.p.tint('cold', .22);
        front(E, u, -.7, -.4, .66); }
    ],
    [ // day 4: no water, cold night, breath visible
      (E, u, s) => { mood(E, .05, .7, .1); settle(E, 1); rescuers(E, false); motes(E, .4); grit(E, -1); breath(E, true);
        person(E, 'lie', 'cold', 1); lift(E, .6); S.p.tint('cold', .5);
        front(E, u, .7, .4); },
      (E, u, s) => { mood(E, .05, .75, .1); settle(E, 1); rescuers(E, false); motes(E, .4); grit(E, -1); breath(E, true);
        person(E, 'lie', 'sleepy', 1); lift(E, .62); S.p.tint('cold', .55);
        E.move([-2.3, 1.0, 3.1], [-2.0, .95, 3.0], [-.45, .25, 0], [-.35, .25, 0], E.ease(u), 50); }
    ],
    [ // day 7: survivors are rare, silence
      (E, u, s) => { mood(E, .35, .55, .15); settle(E, 1); rescuers(E, false); motes(E, .6); grit(E, -1); breath(E, false);
        person(E, 'lie', 'sleepy', 1); lift(E, .75); S.p.tint('cold', .55);
        E.move([1.2, 1.0, 3.6], [.9, .96, 3.4], [-.6, .25, 0], [-.5, .25, 0], E.ease(u), 50); },
      (E, u, s) => { mood(E, .3, .55, .15); settle(E, 1); rescuers(E, false); motes(E, .6); grit(E, -1); breath(E, false);
        person(E, 'lie', 'sleepy', 1); lift(E, .78); S.p.tint('cold', .58);
        front(E, u, .2, .3, .66); }
    ],
    [ // record: a rescuer's torch reaches into the void, then the dawn pull-back
      (E, u, s) => { mood(E, .2, .5, .1); settle(E, 1); rescuers(E, true); motes(E, 1); grit(E, -1); breath(E, false);
        person(E, 'lie', s > 1 ? 'tired' : 'sleepy', 1); arms(E, E.ss(1, 2, s) * .7); lift(E, .7); S.p.tint('cold', .5);
        S.beam.position.set(-.4, 1.8, .9); S.beam.rotation.set(-.35, 0, .45 - u * .25); S.beam.material.opacity = E.ss(.2, 1, s) * .07;
        S.fill.intensity += E.ss(.2, 1, s) * .25; S.fill.color.set(0xfff0d0);
        front(E, u, .9, .5); },
      (E, u, s) => { mood(E, .45 + u * .3, .3, .2); settle(E, 1); rescuers(E, true); motes(E, .7); grit(E, -1); breath(E, false);
        person(E, 'lie', 'tired', 1); arms(E, .6); lift(E, .65); S.p.tint('cold', .4);
        S.beam.position.set(-.4, 1.8, .9); S.beam.rotation.set(-.35, 0, .2); S.beam.material.opacity = .07;
        E.move([1, 2.2, 6.5], [1.5, 4.5, 13.5], [.2, 1.2, 0], [0, 2.4, -1], E.ease(u), 50); }
    ]
  ];
  return { setup, beats };
})();
