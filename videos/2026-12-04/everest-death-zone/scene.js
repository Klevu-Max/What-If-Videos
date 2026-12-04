/* What if you entered Everest's death zone without oxygen? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};

  // ridge height: crest along x, rising toward the summit (+x), flanks falling away steeply, rocky noise off the crest
  function H(E, x, z) {
    const az = Math.abs(z);
    let h = x * .11 - Math.pow(az, 1.5) * .62;
    h += E.fbm3(x * .11, z * .11, 1.7, 5) * 2.4 * E.ss(1.2, 7, az) + E.fbm3(x * .45, z * .45, 4.2, 3) * .3 * E.ss(.8, 3, az) + E.fbm3(x * 1.3, z * 1.3, 7.7, 2) * .05;
    h += .32 * Math.exp(-Math.pow(z + 1.5, 2) / .35) * (.7 + .3 * Math.sin(x * .7)); // wind-built cornice lip on the north side
    return h;
  }

  function vcolor(geo, f) { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; } geo.setAttribute('color', new T.BufferAttribute(c, 3)); }
  function rockGeo(E, seed, det) { // noise-displaced, flattened boulder with snow on top
    const g = new T.IcosahedronGeometry(1, det || 4), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      let n = 1 + E.fbm3(x * 1.4 + seed, y * 1.4, z * 1.4, 5) * .55; n += Math.abs(E.fbm3(x * 3 + seed, y * 3, z * 3, 3)) * -.18; // sharp facets
      p.setXYZ(i, x * n, y * n * .72, z * n); }
    g.computeVertexNormals(); const nr = g.attributes.normal;
    vcolor(g, (x, y, z, i) => { const up = nr.getY(i), v = .85 + E.fbm3(x * 4 + seed, y * 4, z * 4, 2) * .3;
      const snow = E.ss(.45, .7, up + E.fbm3(x * 2, y * 2 + seed, z * 2, 2) * .3);
      return [E.lp(.44 * v, .74, snow), E.lp(.41 * v, .79, snow), E.lp(.39 * v, .88, snow)]; });
    return g;
  }

  function setup(E) {
    T = E.THREE;
    const g = E.group('ridge');
    // sky: high-altitude deep blue that turns stormy and dark
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { dusk: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float dusk;varying vec3 p;void main(){vec3 d=normalize(p);float k=smoothstep(-.05,.5,d.y);vec3 c=mix(vec3(.62,.74,.86),vec3(.09,.25,.55),k);vec3 n=mix(vec3(.28,.3,.4),vec3(.03,.05,.12),k);c=mix(c,n,dusk);gl_FragColor=vec4(c,1.);}' });
    g.add(new T.Mesh(new T.SphereGeometry(1500, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0x9fb5cc, 70, 900);
    S.hemi = new T.HemisphereLight(0xdbe7f5, 0x3a4352, .55); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xfff1de, .78); S.sun.position.set(30, 40, 25); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, far: 160 }); S.sun.shadow.camera.updateProjectionMatrix();
    g.add(S.sun); g.add(S.sun.target);
    // stars that come out at dusk
    { const n = 2500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = E.rnd() * .9 + .1, a = E.rnd() * 6.283, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * 1200, u * 1200, Math.sin(a) * s * 1200], i * 3); }
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(p, 3));
      S.stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); g.add(S.stars); }

    // the summit ridge
    const rg = new T.PlaneGeometry(200, 110, 340, 190); rg.rotateX(-Math.PI / 2);
    { const p = rg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(E, p.getX(i), p.getZ(i))); rg.computeVertexNormals(); }
    { const nr = rg.attributes.normal;
      vcolor(rg, (x, y, z, i) => { const up = nr.getY(i), v = E.fbm3(x * .6, z * .6, 3.3, 3), w = E.fbm3(x * 3, z * 3, 9, 2) * .04;
        const rock = E.ss(.78, .62, up + v * .12) * E.ss(1.5, 3, Math.abs(z));
        const sn = [.72 + w, .78 + w, .88 + w], rk = [.26 + v * .06, .25 + v * .05, .27 + v * .05];
        return [E.lp(sn[0], rk[0], rock), E.lp(sn[1], rk[1], rock), E.lp(sn[2], rk[2], rock)]; }); }
    // fine wind-ripple texture for the snow
    const snowTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 2200; i++) { const x = E.rnd() * w, y = E.rnd() * h, l = 10 + E.rnd() * 40; c.strokeStyle = `rgba(150,170,200,${.05 + E.rnd() * .1})`; c.lineWidth = 1 + E.rnd() * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + (E.rnd() - .5) * 6, x + l, y); c.stroke(); }
      for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${E.rnd() * .6})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1.5, 1.5); } });
    snowTex.wrapS = snowTex.wrapT = T.RepeatWrapping; snowTex.repeat.set(60, 33);
    S.ridge = new T.Mesh(rg, new T.MeshStandardMaterial({ vertexColors: true, map: snowTex, roughness: .82, metalness: 0 })); S.ridge.receiveShadow = true; S.ridge.castShadow = true; g.add(S.ridge);

    // boulders and rock outcrops on the flanks, with a scatter of small bits
    for (let i = 0; i < 70; i++) {
      const big = i < 26, x = E.R2(-60, 70), side = E.rnd() < .5 ? -1 : 1, z = side * (big ? E.R2(1.8, 14) : E.R2(1.1, 5)), s = big ? E.R2(.5, 2.6) : E.R2(.08, .3);
      if (big && x > -14 && x < 16 && Math.abs(z) < 7) continue;
      const m = E.mesh(rockGeo(E, i * 3.7, big ? 4 : 2), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), g, x, H(E, x, z) + s * .15, z);
      m.scale.set(s * E.R2(.8, 1.5), s * E.R2(.6, 1.1), s * E.R2(.8, 1.4)); m.rotation.set(E.R2(-.3, .3), E.R2(0, 6), E.R2(-.3, .3));
    }
    // footprints along the crest behind the climber
    const fpG = rockGeo(E, 99, 2), fpM = new T.MeshStandardMaterial({ color: 0x9fb0c8, roughness: .95 });
    for (let i = 0; i < 60; i++) { const x = -40 + i * .62, z = (i % 2 ? .13 : -.13) + Math.sin(x * .3) * .05; const m = E.mesh(fpG, fpM, g, x, H(E, x, z) - .015, z); m.scale.set(.15, .03, .07); m.castShadow = false; }

    // fixed rope on aluminium pickets
    S.pk = [];
    const alu = E.std(0xc9ced6, { metalness: .8, roughness: .3 }), red = E.std(0xc0392b, { roughness: .4 }), gate = E.std(0x7d8590, { metalness: .9, roughness: .25 });
    const rpts = [];
    for (let x = -40; x <= 60; x += 5) {
      const z = .75, y = H(E, x, z); const pk = new T.Group(); pk.position.set(x, y, z); pk.rotation.z = -.25; g.add(pk);
      E.mesh(new T.BoxGeometry(.05, .75, .09), alu, pk, 0, .12, 0);
      for (let k = 0; k < 4; k++) E.mesh(new T.CylinderGeometry(.012, .012, .1, 8), gate, pk, 0, .38 - k * .14, 0).rotation.x = Math.PI / 2; // holes/bolts
      E.mesh(new T.BoxGeometry(.06, .05, .1), red, pk, 0, .46, 0);
      const cb = E.mesh(new T.TorusGeometry(.045, .01, 8, 20), gate, pk, .03, .5, 0); cb.scale.set(1, 1.6, 1);
      rpts.push(new T.Vector3(x, y + .52, z));
      rpts.push(new T.Vector3(x + 2.5, H(E, x + 2.5, z) + .22, z + .05));
    }
    const curve = new T.CatmullRomCurve3(rpts);
    E.mesh(new T.TubeGeometry(curve, 600, .018, 6), E.std(0x2a6fd6, { roughness: .6 }), g);
    // older faded rope next to it
    E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rpts.map(v => new T.Vector3(v.x + .3, v.y - .12, v.z + .14))), 600, .014, 6), E.std(0xb9a27a, { roughness: .8 }), g);

    // prayer flags strung from a stone cairn with a pole to a boulder
    const cairn = new T.Group(); const cx = -2.8, cz = -2.4; cairn.position.set(cx, H(E, cx, cz), cz); g.add(cairn);
    [[0, .2, 0, .55], [.1, .55, .05, .42], [-.05, .85, 0, .33], [.04, 1.07, .02, .25], [.4, .12, .35, .3], [-.45, .1, -.2, .28]].forEach((q, i) => { const m = E.mesh(rockGeo(E, 40 + i, 3), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), cairn, q[0], q[1], q[2]); m.scale.set(q[3], q[3] * .7, q[3]); m.rotation.y = i; });
    const wood = E.std(0x6b4a2e, { roughness: .9 });
    E.mesh(new T.CylinderGeometry(.04, .055, 3.2, 10), wood, cairn, 0, 1.6, 0);
    E.mesh(new T.CylinderGeometry(.06, .06, .06, 10), E.std(0xd4a537, { metalness: .6, roughness: .35 }), cairn, 0, 3.2, 0);
    const top = new T.Vector3(cx, H(E, cx, cz) + 3.1, cz), end = new T.Vector3(7, H(E, 7, -2.6) + .35, -2.6);
    const flagRope = []; for (let i = 0; i <= 30; i++) { const u = i / 30, v = top.clone().lerp(end, u); v.y -= Math.sin(u * Math.PI) * .9; flagRope.push(v); }
    E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(flagRope), 120, .012, 6), E.std(0xd9d2c0, { roughness: .9 }), g);
    const fcols = ['#2c63c9', '#f2f0e8', '#d4322a', '#2f9a4a', '#f0c330'];
    const ftex = fcols.map((col, ci) => E.canvasTex(128, 160, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 400; i++) c.fillRect(Math.random() * w, Math.random() * h, 2, 2); // weave/grime
      c.strokeStyle = 'rgba(20,20,20,.55)'; c.lineWidth = 3; c.strokeRect(8, 8, w - 16, h - 16);
      c.beginPath(); c.arc(w / 2, 52, 22, 0, 6.283); c.stroke(); c.beginPath(); c.moveTo(w / 2 - 14, 52); c.lineTo(w / 2 + 14, 52); c.moveTo(w / 2, 38); c.lineTo(w / 2, 66); c.stroke();
      c.lineWidth = 2; for (let r = 0; r < 6; r++) { c.beginPath(); for (let x = 18; x < w - 18; x += 6) c.lineTo(x, 92 + r * 10 + Math.sin(x * .7 + r) * 1.5); c.stroke(); }
      const gr = c.createLinearGradient(0, h, 0, h - 30); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, h - 30, w, 30); }));
    S.flags = [];
    const fgeo = new T.PlaneGeometry(.34, .42, 8, 8); fgeo.translate(0, -.21, 0);
    for (let i = 1; i < 30; i++) { const ci = i % 5, f = new T.Mesh(fgeo, new T.MeshStandardMaterial({ map: ftex[ci], side: T.DoubleSide, roughness: .85 }));
      f.position.copy(flagRope[i]); f.castShadow = true; g.add(f); S.flags.push({ f, ph: i * .7 }); f.rotation.y = Math.atan2(end.z - top.z, end.x - top.x) * -1; }

    // distant Himalayan peaks
    const peak = (seed) => { const gg = new T.ConeGeometry(1, 1, 220, 130), p = gg.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), hh = y + .5;
        const n = 1 + E.fbm3(Math.cos(a) * 2 + seed, hh * 3, Math.sin(a) * 2, 5) * .55 + Math.abs(E.fbm3(Math.cos(a) * 4, hh * 4 + seed, Math.sin(a) * 4, 3)) * .15;
        p.setXYZ(i, x * n, y + E.fbm3(x * 3 + seed, 0, z * 3, 3) * .06, z * n); }
      gg.computeVertexNormals(); const nr = gg.attributes.normal;
      vcolor(gg, (x, y, z, i) => { const s = E.ss(.35, .65, nr.getY(i) + (y + .5) * .5 + E.fbm3(x * 5, y * 5 + seed, z * 5, 3) * .25); return [E.lp(.22, .78, s), E.lp(.24, .82, s), E.lp(.3, .9, s)]; });
      return gg; };
    [[-260, -520, 220, 260, 1], [120, -640, 300, 330, 2], [520, -420, 180, 200, 3], [-560, -260, 160, 160, 4], [340, -880, 260, 380, 5], [-150, 460, 160, 230, 6], [700, 200, 150, 190, 7], [-700, 300, 200, 220, 8], [60, 520, 140, 180, 9]].forEach(q => {
      const m = E.mesh(peak(q[4] * 5.1), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), g, q[0], -70 + q[3] * .5, q[1]); m.scale.set(q[2], q[3], q[2] * .8); m.rotation.y = q[4]; m.castShadow = false; });
    // the summit pyramid ahead
    { const m = E.mesh(peak(77), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), g, 330, -40, 30); m.scale.set(120, 110, 100); m.castShadow = false; }

    // sea of clouds far below
    const cg = new T.PlaneGeometry(2600, 2600, 220, 220); cg.rotateX(-Math.PI / 2);
    { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const n = E.fbm3(x * .006, z * .006, 2, 5); p.setY(i, Math.max(0, n + .15) * 60 + Math.max(0, E.fbm3(x * .02, z * .02, 5, 3)) * 14); } cg.computeVertexNormals(); }
    S.clouds = new T.Mesh(cg, new T.MeshStandardMaterial({ color: 0xe9eff7, roughness: 1 })); S.clouds.position.y = -95; g.add(S.clouds);

    // the climber in a red down suit
    S.p = E.person({ shirt: 0xc8261b, pants: 0xb02117, shoes: 0x2a2a2e, skin: 0xd9a27c, hair: 0x2b1d14 });
    g.add(S.p.root);
    const suit = new T.MeshStandardMaterial({ color: 0xc8261b, roughness: .55 }), dark = E.std(0x1c1f26, { roughness: .6 }), glove = E.std(0x1d2128, { roughness: .7 }), yel = E.std(0xf0b81e, { roughness: .5 });
    [L => S.p.aL, L => S.p.aR].forEach(f => { const a = f(); a.fo.traverse(o => { if (o.isMesh) o.material = suit; }); a.wr.traverse(o => { if (o.isMesh) o.material = glove; }); });
    [.12, .22, .32, .41].forEach((y, i) => { const b = E.mesh(new T.TorusGeometry(.205 - (i === 3 ? .02 : 0), .03, 10, 32), suit, S.p.spine, 0, y, 0); b.rotation.x = Math.PI / 2; b.scale.set(1, .76, 1); }); // down baffles
    E.mesh(new T.TorusGeometry(.105, .05, 10, 24), dark, S.p.spine, 0, .5, 0).rotation.x = Math.PI / 2; // collar
    E.mesh(new T.BoxGeometry(.01, .36, .012), dark, S.p.spine, 0, .3, .2);
    // backpack with straps, pocket and an ice axe
    const pack = new T.Group(); pack.position.set(0, .3, -.21); S.p.spine.add(pack);
    E.mesh(new T.RoundedBoxGeometry(.34, .44, .18, 3, .06), E.std(0x2c3e66, { roughness: .7 }), pack, 0, 0, 0);
    E.mesh(new T.RoundedBoxGeometry(.24, .16, .06, 2, .03), E.std(0x22304f, { roughness: .7 }), pack, 0, -.1, -.1);
    E.mesh(new T.CylinderGeometry(.06, .06, .36, 14), yel, pack, 0, .25, -.02).rotation.z = Math.PI / 2; // rolled mat
    [-.11, .11].forEach(x => E.mesh(new T.BoxGeometry(.04, .4, .2), dark, pack, x, .02, .09));
    const axe = new T.Group(); axe.position.set(.12, .05, -.12); axe.rotation.z = .3; pack.add(axe);
    E.mesh(new T.CylinderGeometry(.015, .015, .6, 8), E.std(0x8a929c, { metalness: .8, roughness: .3 }), axe, 0, 0, 0);
    E.mesh(new T.BoxGeometry(.2, .03, .02), E.std(0x4a4f57, { metalness: .8, roughness: .3 }), axe, 0, .3, 0);
    // hat and goggles pushed up on it
    const hat = E.mesh(new T.SphereGeometry(.165, 24, 16, 0, Math.PI * 2, 0, Math.PI * .5), E.std(0xf0b81e, { roughness: .9 }), S.p.head, 0, .03, -.01); hat.scale.set(1, 1.08, 1.05);
    E.mesh(new T.TorusGeometry(.162, .025, 8, 32), E.std(0xd9a316, { roughness: .9 }), S.p.head, 0, .04, -.01).rotation.x = Math.PI / 2;
    E.mesh(new T.SphereGeometry(.04, 12, 10), E.std(0xf0b81e, { roughness: 1 }), S.p.head, 0, .2, -.01);
    const gog = new T.Group(); gog.position.set(0, .1, .1); gog.rotation.x = -.5; S.p.head.add(gog);
    E.mesh(new T.TorusGeometry(.16, .015, 6, 32, Math.PI), dark, gog, 0, 0, -.08).rotation.z = 0;
    [-1, 1].forEach(s => { const l = E.mesh(new T.SphereGeometry(.05, 16, 10), E.std(0xff8a1c, { metalness: .9, roughness: .1, emissive: 0x401800 }), gog, s * .052, 0, .0); l.scale.set(1.1, .75, .5); });

    // breath and blowing spindrift
    S.breath = E.particles(120, { color: 0xffffff, size: .1, opacity: .25 }); g.add(S.breath.pts);
    S.drift = E.particles(2600, { color: 0xffffff, size: .07, opacity: .7 }); g.add(S.drift.pts);
    S.plume = E.particles(900, { color: 0xf2f6ff, size: .9, opacity: .12 }); g.add(S.plume.pts);
  }

  /* ---------- per-frame helpers ---------- */
  const B = i => TL.beats[i];
  function world(E, dusk, wind) {
    E.only('ridge');
    S.sky.uniforms.dusk.value = dusk;
    E.scene.fog.color.copy(new T.Color(0x9fb5cc).lerp(new T.Color(0x232838), dusk));
    E.scene.fog.near = 70 - dusk * 50; E.scene.fog.far = 900 - dusk * 560;
    S.hemi.intensity = .5 - dusk * .2; S.sun.intensity = .78 - dusk * .45;
    S.sun.color.copy(new T.Color(0xfff1de).lerp(new T.Color(0xffb37a), Math.min(1, dusk * 1.4)));
    S.stars.material.opacity = E.ss(.55, .95, dusk) * .8;
    E.tint = [1 - dusk * .12, 1 - dusk * .07, 1 + dusk * .08];
    const t = E.t;
    S.flags.forEach(o => { o.f.rotation.x = Math.sin(t * (5 + wind * 4) + o.ph) * (.25 + wind * .35) - .2 - wind * .5; o.f.rotation.z = Math.sin(t * 7 + o.ph * 1.3) * .08 * (1 + wind); });
    S.clouds.position.x = t * 1.5;
    const c = E.cam.position;
    S.drift.pts.material.opacity = .35 + wind * .45;
    S.drift.set(s => { const L = 36, x = ((s[0] * L + t * (6 + wind * 10) * (.7 + s[3] * .6)) % L) - L / 2; const z = (s[1] - .5) * 22; const px = c.x + x, pz = c.z * .3 + z;
      return [px, H(E, px, pz) + s[2] * s[2] * (1.2 + wind * 2.5) + .05 + Math.sin(t * 3 + s[3] * 9) * .1, pz]; });
    S.plume.pts.material.opacity = .05 + wind * .12;
    S.plume.set(s => { const x = ((s[0] * 300 + t * 9) % 300) + 20; return [x + 40, 10 + x * .12 + s[1] * 8 + Math.sin(s[2] * 9) * 3, -s[3] * 30 - x * .05]; });
  }
  function climber(E, x, pose, face, k, rotY) {
    const z = 0, y = H(E, x, z) - (E.beat >= 6 ? .12 : 0);
    S.p.root.position.set(x, y, z); S.p.root.rotation.set(0, rotY == null ? Math.PI / 2 : rotY, 0);
    if (pose) S.p.pose(pose, E.t, k == null ? 1 : k); if (face) S.p.face(face, E.t);
    S.sun.target.position.set(x, y, 0); S.sun.position.set(x + 30, y + 40, 25);
  }
  function blend(E, from, to, bi, dur, face, k) { const w = E.ss(0, dur || 1.5, E.t - B(bi).t0); S.p.mix([[from, 1 - w], [to, w]], E.t, k == null ? 1 : k); if (face) S.p.face(face, E.t); }
  function breath(E, rate, show) {
    const head = new T.Vector3(); S.p.head.getWorldPosition(head); S.breath.pts.visible = !!show; const t = E.t;
    S.breath.set(s => { const per = 1 / rate, ph = ((t + s[0] * per) % per) / per; return [head.x + .15 + ph * .7 + (s[2] - .5) * ph * .3, head.y - .05 + ph * .3 + (s[3] - .5) * ph * .2, head.z + (s[1] - .5) * ph * .4 - ph * .2]; });
  }
  function cold(E, c, f) { S.p.tint('cold', c); S.p.tint('frost', f); }
  // walking position: slow progress along the crest
  const X0 = 0, walkX = (E, sp) => X0 + E.t * (sp || .28) - 4;

  /* ---------- shots ---------- */
  function comp(E) { E.cam.rotateY(.075); E.cam.rotateX(.035); }
  const beats = [
    [ // hook: climbing the knife-edge ridge above the clouds
      (E, u) => { world(E, 0, .2); const x = walkX(E); climber(E, x, 'walk', 'calm'); cold(E, 0, 0); breath(E, 1.2, true);
        E.move([x - 4.5, H(E, x, 0) + 2.4, 5.2], [x - 3.2, H(E, x, 0) + 2, 5.6], [x + 1.5, H(E, x, 0) + 1, 0], [x + 1.5, H(E, x, 0) + 1, 0], E.ease(u), 50); comp(E); },
      (E, u) => { world(E, 0, .2); const x = walkX(E); climber(E, x, 'walk', 'tired'); cold(E, 0, .05); breath(E, 1.4, true);
        E.move([x + 5.5, H(E, x, 0) + 1.6, 3.2], [x + 5, H(E, x, 0) + 1.4, 2], [x, H(E, x, 0) + 1, 0], [x, H(E, x, 0) + 1, 0], E.ease(u), 50); comp(E); }
    ],
    [ // 8,000 m: every breath comes up short
      (E, u, s) => { world(E, .05, .25); const x = walkX(E, .2); climber(E, x, 'walk', 'tired', .7); cold(E, .05, .1); breath(E, 2.6, true);
        E.move([x + 2.5, H(E, x, 0) + 1.5, 4.8], [x + 1.6, H(E, x, 0) + 1.4, 4.4], [x, H(E, x, 0) + 1.1, 0], [x, H(E, x, 0) + 1.1, 0], E.ease(u), 50); comp(E); },
      (E, u, s) => { world(E, .07, .25); const x = walkX(E, .2); climber(E, x, null, 'tired'); S.p.mix([['walk', 1 - E.ss(0, 1, s)], ['slump', E.ss(0, 1, s) * .6], ['stand', E.ss(0, 1, s) * .4]], E.t); S.p.face('tired', E.t); cold(E, .08, .12); breath(E, 3, true);
        const a = 2.2 + u * .5; E.look(x + Math.cos(a) * 5.5, H(E, x, 0) + 2.2, Math.sin(a) * 5.5, x, H(E, x, 0) + .9, 0, 50); comp(E); }
    ],
    [ // 7 minutes: wind chill, skin can freeze
      (E, u, s) => { world(E, .14, .6); const x = walkX(E, .2); climber(E, x, null, 'cold'); blend(E, 'slump', 'shiver', 2, 1.3, 'cold', 1); cold(E, .25, .25); breath(E, 1.6, true);
        E.move([x - 2, H(E, x, 0) + 1.9, 4.6], [x - 1.4, H(E, x, 0) + 1.7, 4.2], [x, H(E, x, 0) + 1.2, 0], [x, H(E, x, 0) + 1.2, 0], E.ease(u), 50); comp(E); },
      (E, u, s) => { world(E, .16, .7); const x = walkX(E, .2); climber(E, x, 'shiver', 'cold', 1, Math.PI / 2 + .6); cold(E, .32, .35); breath(E, 1.6, true);
        E.move([x - 6, H(E, x, 0) + 1.2, -2.5], [x - 5, H(E, x, 0) + 1.3, -3.4], [x, H(E, x, 0) + 1, 0], [x + .5, H(E, x, 0) + 1.1, 0], E.ease(u), 50); comp(E); }
    ],
    [ // 10 minutes: clumsy and slow
      (E, u, s) => { world(E, .2, .55); const x = walkX(E, .12); climber(E, x, null, 'tired'); blend(E, 'shiver', 'walk', 3, 1.4, 'tired', .45); cold(E, .35, .4); breath(E, 2, true);
        E.move([x + 4.6, H(E, x, 0) + 2.6, 4], [x + 4, H(E, x, 0) + 2.2, 3.4], [x, H(E, x, 0) + .9, 0], [x, H(E, x, 0) + .9, 0], E.ease(u), 50); comp(E); },
      (E, u, s) => { world(E, .22, .55); const x = walkX(E, .12); climber(E, x, 'walk', 'tired', .35); cold(E, .38, .42); breath(E, 2, true);
        E.move([x - 3.6, H(E, x, 0) + 1.1, 3.4], [x - 3.2, H(E, x, 0) + 1.2, 2.6], [x + .4, H(E, x, 0) + 1.1, 0], [x + .4, H(E, x, 0) + 1.1, 0], E.ease(u), 50); comp(E); },
      (E, u, s) => { world(E, .24, .6); const x = walkX(E, .12); climber(E, x, 'walk', 'tired', .3); cold(E, .4, .45); breath(E, 2, true);
        E.move([x + 1, H(E, x, 0) + 6.5, 9], [x + 2.5, H(E, x, 0) + 7.5, 10.5], [x + 1, H(E, x, 0), 0], [x + 3, H(E, x, 0) + .5, 0], E.ease(u), 50); comp(E); }
    ],
    [ // 1 hour: near passing out
      (E, u, s) => { world(E, .34, .5); const x = walkX(E, .05); climber(E, x, null, 'sleepy'); blend(E, 'walk', 'slump', 4, 1.5, 'sleepy'); cold(E, .5, .55); breath(E, 2.8, true);
        E.move([x + 3.2, H(E, x, 0) + 1.5, 3.8], [x + 2.6, H(E, x, 0) + 1.4, 3.6], [x, H(E, x, 0) + .95, 0], [x, H(E, x, 0) + .95, 0], E.ease(u), 50); comp(E); },
      (E, u, s) => { world(E, .37, .5); const x = walkX(E, .05); climber(E, x, 'slump', 'sleepy', 1, Math.PI / 2 + Math.sin(E.t * .9) * .15); cold(E, .52, .58); breath(E, 2.8, true);
        const a = 1.2 - u * .6; E.look(x + Math.cos(a) * 5, H(E, x, 0) + 1.8, Math.sin(a) * 5, x, H(E, x, 0) + .9, 0, 50); comp(E); }
    ],
    [ // 2 hours: memory and judgement slip
      (E, u, s) => { world(E, .46, .75); const x = walkX(E, .04); climber(E, x, null, 'tired'); blend(E, 'slump', 'weak', 5, 1.5, 'tired', .8); cold(E, .6, .65); breath(E, 1.5, true);
        E.move([x - 4.5, H(E, x, 0) + 2.2, 3.5], [x - 3.8, H(E, x, 0) + 2, 4], [x, H(E, x, 0) + .9, 0], [x, H(E, x, 0) + .9, 0], E.ease(u), 50); comp(E); },
      (E, u, s) => { world(E, .5, .8); const x = walkX(E, .04); climber(E, x, 'weak', 'sleepy', .9, Math.PI / 2 - .9); cold(E, .62, .7); breath(E, 1.5, true);
        E.move([x + 5, H(E, x, 0) + 1.2, -1.8], [x + 4.4, H(E, x, 0) + 1.4, -3], [x, H(E, x, 0) + 1, 0], [x, H(E, x, 0) + 1, 0], E.ease(u), 50); comp(E); }
    ],
    [ // 14 hours: sitting in the snow, exhausted, dusk
      (E, u, s) => { world(E, .68, .85); const x = walkX(E, 0) + 7; climber(E, x, null, 'tired', 1, Math.PI / 2 + .4); blend(E, 'weak', 'sit', 6, 1.6, 'tired'); cold(E, .75, .8); breath(E, 1.1, true);
        E.move([x + 3.6, H(E, x, 0) + 1.3, 3.4], [x + 3, H(E, x, 0) + 1.2, 3.8], [x, H(E, x, 0) + .55, 0], [x, H(E, x, 0) + .6, 0], E.ease(u), 50); comp(E); },
      (E, u, s) => { world(E, .72, .9); const x = walkX(E, 0) + 7; climber(E, x, 'sit', 'sleepy', 1, Math.PI / 2 + .4); cold(E, .78, .85); breath(E, 1, true);
        const a = 2.4 + u * .4; E.look(x + Math.cos(a) * 4.2, H(E, x, 0) + 1.6, Math.sin(a) * 4.2, x, H(E, x, 0) + .6, 0, 50); comp(E); }
    ],
    [ // without oxygen: lying down, the camera pulls away into the night
      (E, u, s) => { world(E, .85, 1); const x = walkX(E, 0) + 7; climber(E, x, null, 'sleepy', 1, Math.PI / 2 + .4); blend(E, 'sit', 'lie', 7, 1.8, 'sleepy'); cold(E, .92, .95); breath(E, .6, true);
        E.move([x + 2.4, H(E, x, 0) + 2.6, 3.4], [x + 2.8, H(E, x, 0) + 3.6, 4.2], [x - .4, H(E, x, 0) + .2, 0], [x - .4, H(E, x, 0) + .1, 0], E.ease(u), 50); comp(E); },
      (E, u, s) => { world(E, .92, 1); const x = walkX(E, 0) + 7; climber(E, x, 'lie', 'sleepy', 1, Math.PI / 2 + .4); S.p.face('sleepy', 0); cold(E, 1, 1); breath(E, .4, s < 1.2);
        E.move([x + 4, H(E, x, 0) + 4, 6], [x + 14, H(E, x, 0) + 22, 30], [x, H(E, x, 0), 0], [x + 4, H(E, x, 0) - 4, -6], E.ease(u), 50); comp(E); }
    ]
  ];
  return { setup, beats };
})();
