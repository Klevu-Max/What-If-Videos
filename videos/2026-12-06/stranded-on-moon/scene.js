/* What if you were left behind on the Moon? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  const CR = []; // craters [x, z, radius, depth]
  function MH(E, x, z) {
    let h = E.fbm3(x * .02, z * .02, 3.1, 5) * 2.2 + E.fbm3(x * .3, z * .3, 7.7, 3) * .08;
    for (const c of CR) { const dx = x - c[0], dz = z - c[1], d = Math.sqrt(dx * dx + dz * dz) / c[2]; if (d > 2.2) continue;
      h += (d < 1 ? (d * d - 1) * c[3] : 0) + c[3] * .45 * Math.exp(-((d - 1) / .22) * ((d - 1) / .22)) + (d > 1 ? c[3] * .12 * Math.exp(-(d - 1) * 2.5) : 0); }
    return h;
  }
  function vcolor(geo, f) { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; } geo.setAttribute('color', new T.BufferAttribute(c, 3)); }
  function blobGeo(E, seed, det, sq) { const g = new T.IcosahedronGeometry(1, det || 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + E.fbm3(x * 1.6 + seed, y * 1.6, z * 1.6, 4) * .6; p.setXYZ(i, x * n, y * n * (sq || .7), z * n); }
    g.computeVertexNormals(); return g; }
  const P0 = [0, 3];

  function setup(E) {
    T = E.THREE;
    const g = E.group('moon');
    // craters: a few big ones in the distance, many small ones around the site
    CR.push([-40, -70, 26, 3.2], [55, -95, 34, 4], [-90, 10, 22, 2.6], [70, 40, 18, 2.2], [-8, -26, 7, 1.1], [16, -14, 4.5, .8], [-14, 10, 3.2, .5], [9, 14, 2.4, .4]);
    for (let i = 0; i < 70; i++) { const a = E.R2(0, 6.283), r = E.R2(6, 120), R = E.R2(.5, 3.5); const x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.hypot(x - P0[0], z - P0[1]) < 5) continue; CR.push([x, z, R, R * .22]); }
    E.scene.fog = new T.Fog(0x000000, 160, 700);
    S.hemi = new T.HemisphereLight(0x9aa6c0, 0x2a2826, .24); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xfff8ee, 1.15); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(S.sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, far: 200 }); S.sun.shadow.camera.updateProjectionMatrix(); g.add(S.sun); g.add(S.sun.target);
    S.earthLight = new T.DirectionalLight(0x8fb0ff, .12); S.earthLight.position.set(-30, 40, -60); g.add(S.earthLight);
    // stars (several sizes) and the Milky Way band
    S.stars = E.particles(2600, { color: 0xffffff, size: 2.2, opacity: .9 }); g.add(S.stars.pts); S.stars.pts.material.fog = false; S.stars.pts.material.sizeAttenuation = false; S.stars.pts.material.size = 4; S.stars.pts.material.opacity = 1;
    S.stars.set(s => { const a = s[0] * 6.283, y = -.1 + s[1] * 1.05, r = 1500, k = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.cos(a) * r * k, y * r, Math.sin(a) * r * k]; });
    S.band = E.particles(3000, { color: 0xc8d0ff, size: 1.6, opacity: .45 }); g.add(S.band.pts); S.band.pts.material.fog = false; S.band.pts.material.sizeAttenuation = false; S.band.pts.material.size = 2.6;
    S.band.set(s => { const a = s[0] * 6.283, w = (s[1] + s[2] - 1) * .12, r = 1500; const v = new T.Vector3(Math.cos(a), w, Math.sin(a)).normalize().applyAxisAngle(new T.Vector3(1, 0, .3).normalize(), 1.1); return [v.x * r, Math.abs(v.y) * r, v.z * r]; });
    // Earth: procedural continents, clouds, lit from the side
    const earthTex = E.canvasTex(512, 256, (c, w, h) => { c.fillStyle = "#1b4f9c"; c.fillRect(0, 0, w, h);
      const img = c.getImageData(0, 0, w, h), d = img.data;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const lon = x / w * 6.283, lat = (y / h - .5) * 3.1416, X = Math.cos(lat) * Math.cos(lon), Y = Math.sin(lat), Z = Math.cos(lat) * Math.sin(lon);
        const land = E.fbm3(X * 1.6 + 4, Y * 1.6, Z * 1.6, 5), cl = E.fbm3(X * 3 + 9, Y * 5, Z * 3, 4), i = (y * w + x) * 4, ice = Math.abs(Y) > .88;
        let r = 27, gg = 79, b = 156; if (land > .08) { const dry = E.fbm3(X * 4, Y * 4, Z * 4, 3); r = 70 + dry * 120 + 40; gg = 110 + dry * 60; b = 55 + dry * 30; }
        if (ice) { r = gg = b = 235; } if (cl > .15) { const k = Math.min(1, (cl - .15) * 4); r += (245 - r) * k; gg += (248 - gg) * k; b += (252 - b) * k; }
        d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; }
      c.putImageData(img, 0, 0); });
    S.earth = new T.Mesh(new T.SphereGeometry(42, 48, 32), new T.MeshStandardMaterial({ map: earthTex, roughness: .7, emissive: 0x0a1428, fog: false }));
    S.earth.position.set(-150, 150, -600); g.add(S.earth);
    S.earthSun = new T.DirectionalLight(0xffffff, 0); // lights only the Earth via a layer trick is overkill; the scene sun already lights it from the side
    // the sun disk (low, small, intense)
    S.sunDisk = new T.Mesh(new T.SphereGeometry(9, 20, 14), new T.MeshBasicMaterial({ color: 0xfff6e8, fog: false })); g.add(S.sunDisk);

    // ---- regolith terrain ----
    const tg = new T.PlaneGeometry(420, 420, 300, 300); tg.rotateX(-Math.PI / 2);
    { const p = tg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, MH(E, p.getX(i), p.getZ(i))); tg.computeVertexNormals(); }
    vcolor(tg, (x, y, z) => { let v = .42 + E.fbm3(x * .04, z * .04, 1.1, 4) * .12 + E.fbm3(x * .5, z * .5, 2.2, 2) * .04;
      for (const c of CR) { const d = Math.hypot(x - c[0], z - c[1]) / c[2]; if (d < 3 && c[2] > 1.5) v += .07 * Math.exp(-Math.abs(d - 1.2) * 2) * (c[2] < 8 ? 1 : .5); } // bright ejecta
      return [v, v * .98, v * .95]; });
    const regTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 14000; i++) { const k = E.rnd(); c.fillStyle = k < .55 ? `rgba(40,40,40,${E.rnd() * .25})` : `rgba(255,255,255,${E.rnd() * .5})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1 + E.rnd() * 1.5, 1 + E.rnd() * 1.5); }
      for (let i = 0; i < 90; i++) { const x = E.rnd() * w, y = E.rnd() * h, r = 2 + E.rnd() * 6; c.strokeStyle = 'rgba(60,60,60,.25)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.stroke(); c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.arc(x + r * .2, y + r * .2, r * .8, 0, 6.283); c.fill(); } });
    regTex.wrapS = regTex.wrapT = T.RepeatWrapping; regTex.repeat.set(110, 110);
    S.ground = new T.Mesh(tg, new T.MeshStandardMaterial({ vertexColors: true, map: regTex, roughness: .97, metalness: 0 })); S.ground.receiveShadow = true; g.add(S.ground);
    // rocks and boulders, several sizes, half-buried
    const rockTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#6e6c68'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${E.rnd() < .5 ? 30 : 210},${E.rnd() < .5 ? 30 : 205},${E.rnd() < .5 ? 30 : 200},${E.rnd() * .25})`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 2); }
      for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(20,20,20,.35)'; c.beginPath(); c.arc(E.rnd() * w, E.rnd() * h, 1 + E.rnd() * 3, 0, 6.283); c.fill(); } });
    const rockM = new T.MeshStandardMaterial({ map: rockTex, roughness: .95 }), rockG = [0, 1, 2, 3, 4].map(k => blobGeo(E, k * 2.9 + .4, 3, E.R2(.5, .8))), bigG = [0, 1].map(k => blobGeo(E, k * 5.3 + 2, 5, .65));
    for (let i = 0; i < 320; i++) { const a = E.R2(0, 6.283), r = Math.pow(E.rnd(), .7) * 70 + 2.5, x = Math.cos(a) * r + P0[0], z = Math.sin(a) * r + P0[1];
      const big = E.rnd() < .06, s = big ? E.R2(.8, 2.2) : E.R2(.05, .35); const m = E.mesh(big ? bigG[i % 2] : rockG[i % 5], rockM, g, x, MH(E, x, z) + s * .15, z); m.scale.set(s * E.R2(.8, 1.4), s, s * E.R2(.8, 1.3)); m.rotation.set(E.R2(0, 1), E.R2(0, 6), E.R2(0, 1)); }

    // ---- lunar module descent stage, left behind (hero prop) ----
    const foil = E.canvasTex(512, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#b8862a'); gr.addColorStop(.5, '#e6b84a'); gr.addColorStop(1, '#a8741e'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 500; i++) { const x = E.rnd() * w, y = E.rnd() * h, s = 6 + E.rnd() * 26; c.fillStyle = E.rnd() < .5 ? `rgba(255,235,160,${.15 + E.rnd() * .3})` : `rgba(90,55,10,${.15 + E.rnd() * .3})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y + E.R2(-s, s) * .4); c.lineTo(x + E.R2(-s, s) * .5, y + s); c.fill(); }
      c.strokeStyle = 'rgba(60,40,10,.4)'; c.lineWidth = 2; for (let x = 0; x < w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } });
    const foilM = new T.MeshStandardMaterial({ map: foil, roughness: .35, metalness: .75 }), strutM = E.std(0xc9c9c4, { metalness: .7, roughness: .35 }), darkM = E.std(0x2a2a2a, { roughness: .6 });
    const lm = new T.Group(); lm.position.set(7, MH(E, 7, -5) + 1.45, -5); lm.rotation.y = .5; g.add(lm); S.lm = lm;
    E.mesh(new T.CylinderGeometry(1.75, 1.75, 1.6, 8), foilM, lm, 0, 0, 0).rotation.y = Math.PI / 8;
    E.mesh(new T.CylinderGeometry(1.8, 1.8, .12, 8), strutM, lm, 0, .85, 0).rotation.y = Math.PI / 8;
    E.mesh(new T.CylinderGeometry(1.8, 1.8, .12, 8), strutM, lm, 0, -.85, 0).rotation.y = Math.PI / 8;
    { const n = E.mesh(new T.CylinderGeometry(.35, .6, .7, 16, 1, true), E.std(0x55524c, { metalness: .6, roughness: .4, side: T.DoubleSide }), lm, 0, -1.15, 0); }
    for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + Math.PI / 4, ox = Math.cos(a), oz = Math.sin(a);
      const pad = new T.Vector3(ox * 3.3, -1.45 + .05, oz * 3.3), top = new T.Vector3(ox * 1.7, .5, oz * 1.7), mid = new T.Vector3(ox * 1.75, -.7, oz * 1.75);
      const strut = (a2, b2, r) => { const len = a2.distanceTo(b2), m = E.mesh(new T.CylinderGeometry(r, r, len, 8), strutM, lm); m.position.copy(a2).add(b2).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b2.clone().sub(a2).normalize()); };
      strut(top, pad, .08); strut(mid, pad.clone().lerp(top, .35), .035); strut(new T.Vector3(ox * 1.2 - oz * 1.2, -.75, oz * 1.2 + ox * 1.2), pad.clone().lerp(top, .35), .03); strut(new T.Vector3(ox * 1.2 + oz * 1.2, -.75, oz * 1.2 - ox * 1.2), pad.clone().lerp(top, .35), .03);
      const fp = E.mesh(new T.CylinderGeometry(.42, .5, .14, 20), foilM, lm, pad.x, pad.y - .06, pad.z);
      E.mesh(new T.TorusGeometry(.45, .03, 6, 20), strutM, lm, pad.x, pad.y, pad.z).rotation.x = Math.PI / 2;
      if (k === 0) { E.mesh(new T.CylinderGeometry(.01, .01, 1.6, 4), strutM, lm, pad.x, pad.y - .6, pad.z); } }
    // ladder on the front leg + porch
    { const a = Math.PI / 4, ox = Math.cos(a), oz = Math.sin(a), lad = new T.Group(); lad.position.set(ox * 2.35, -.5, oz * 2.35); lad.rotation.set(0, -a + Math.PI / 2, .48); lm.add(lad);
      [-.22, .22].forEach(x => E.mesh(new T.BoxGeometry(.04, 2.2, .04), strutM, lad, x, 0, 0)); for (let y = -1; y <= 1; y += .25) E.mesh(new T.BoxGeometry(.44, .03, .05), strutM, lad, 0, y, 0); }
    E.mesh(new T.RoundedBoxGeometry(.9, .06, .7, 2, .02), strutM, lm, 1.6, .9, 1.6).rotation.y = -Math.PI / 4;
    // black panels + experiment boxes on the deck
    [[0, 0], [Math.PI / 2, 1], [Math.PI, 0], [3 * Math.PI / 2, 1]].forEach(q => { const p = E.mesh(new T.PlaneGeometry(1.1, 1.1), darkM, lm, Math.cos(q[0]) * 1.63, 0, Math.sin(q[0]) * 1.63); p.lookAt(lm.position.clone().add(new T.Vector3(Math.cos(q[0]) * 5, 0, Math.sin(q[0]) * 5))); });
    E.mesh(new T.RoundedBoxGeometry(.8, .4, .6, 2, .03), E.std(0xdedcd4, { roughness: .5 }), lm, -.5, 1.1, -.3);
    E.mesh(new T.CylinderGeometry(.04, .04, .9, 6), strutM, lm, .6, 1.3, .5); E.mesh(new T.SphereGeometry(.22, 16, 10, 0, 6.283, 0, 1.2), E.std(0xeeeeee, { metalness: .4, side: T.DoubleSide }), lm, .6, 1.8, .5).rotation.x = -.6;

    // ---- the departing ascent stage (hook only) ----
    S.asc = new T.Group(); g.add(S.asc);
    E.mesh(new T.CylinderGeometry(1.2, 1.4, 1.6, 7), E.std(0xbdbdb6, { metalness: .55, roughness: .4 }), S.asc, 0, .8, 0);
    E.mesh(new T.RoundedBoxGeometry(1.4, 1, 1.2, 2, .1), E.std(0xcfcfc8, { metalness: .5, roughness: .4 }), S.asc, 0, 1.6, .6);
    [-.35, .35].forEach(x => E.mesh(new T.CircleGeometry(.18, 3), E.std(0x111a26, { metalness: .9, roughness: .1 }), S.asc, x, 1.8, 1.21).rotation.z = x > 0 ? Math.PI : 0);
    E.mesh(new T.RoundedBoxGeometry(.9, .3, .9, 2, .05), foilM, S.asc, 0, 2.2, -.3);
    E.mesh(new T.CylinderGeometry(.03, .03, 1.2, 5), strutM, S.asc, .6, 2.6, -.4); E.mesh(new T.SphereGeometry(.28, 14, 8, 0, 6.283, 0, 1.1), E.std(0xeeeeee, { metalness: .4, side: T.DoubleSide }), S.asc, .6, 3.2, -.4);
    S.flameM = new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false });
    E.mesh(new T.ConeGeometry(.35, 1.6, 16, 1, true), S.flameM, S.asc, 0, -.7, 0).rotation.x = Math.PI;

    // ---- lunar rover (hero prop) ----
    const rv = new T.Group(); rv.position.set(-5.5, MH(E, -5.5, -1.5) + .55, -1.5); rv.rotation.y = -.9; g.add(rv); S.rover = rv;
    const meshTex = E.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#5c5c58'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8c8c0'; c.lineWidth = 2; for (let i = -h; i < w; i += 10) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i + h, 0); c.lineTo(i, h); c.stroke(); } });
    meshTex.wrapS = meshTex.wrapT = T.RepeatWrapping; meshTex.repeat.set(8, 1);
    const wheelM = new T.MeshStandardMaterial({ map: meshTex, roughness: .6, metalness: .5 }), chevM = E.std(0x8a8a84, { metalness: .6 });
    E.mesh(new T.RoundedBoxGeometry(1.7, .14, 2.9, 2, .04), strutM, rv, 0, .15, 0);
    [[-.9, -1.05], [.9, -1.05], [-.9, 1.05], [.9, 1.05]].forEach(q => { const w = new T.Group(); w.position.set(q[0], 0, q[1]); rv.add(w);
      const t = E.mesh(new T.CylinderGeometry(.42, .42, .22, 24, 1, true), wheelM, w); t.rotation.z = Math.PI / 2;
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, ch = E.mesh(new T.BoxGeometry(.24, .03, .07), chevM, w, 0, Math.cos(a) * .43, Math.sin(a) * .43); ch.rotation.x = a; }
      E.mesh(new T.CylinderGeometry(.12, .12, .24, 12), strutM, w).rotation.z = Math.PI / 2;
      const fe = E.mesh(new T.CylinderGeometry(.5, .5, .3, 20, 1, true, -Math.PI / 2, Math.PI * .9), E.std(0x8f98a6, { side: T.DoubleSide, roughness: .5 }), w, 0, 0, 0); fe.rotation.z = Math.PI / 2; });
    [-.38, .38].forEach(x => { E.mesh(new T.RoundedBoxGeometry(.6, .08, .55, 2, .03), E.std(0x3c4c66, { roughness: .8 }), rv, x, .45, .2); const bk = E.mesh(new T.RoundedBoxGeometry(.6, .5, .06, 2, .02), E.std(0x3c4c66), rv, x, .7, -.05); bk.rotation.x = -.2;
      [-.27, .27].forEach(dx => E.mesh(new T.CylinderGeometry(.02, .02, .5, 6), strutM, rv, x + dx, .3, .35)); });
    E.mesh(new T.RoundedBoxGeometry(1.2, .35, .5, 2, .04), E.std(0xd8d6cc), rv, 0, .4, 1.15); // console / battery box
    E.mesh(new T.RoundedBoxGeometry(.5, .25, .3, 2, .03), E.std(0x2b2b2b), rv, 0, .7, .9).rotation.x = -.5; // control panel
    E.mesh(new T.CylinderGeometry(.02, .02, 1.6, 6), strutM, rv, .55, 1.2, 1.25);
    { const dish = E.mesh(new T.SphereGeometry(.55, 24, 10, 0, 6.283, 0, .9), E.std(0xf2f2ee, { metalness: .3, side: T.DoubleSide, roughness: .4 }), rv, .55, 2.0, 1.25); dish.rotation.set(-1.2, .3, 0); }
    E.mesh(new T.RoundedBoxGeometry(.6, .3, .45, 2, .04), E.std(0xbfbcb0), rv, -.3, .35, -1.4);

    S.seat = E.mesh(new T.RoundedBoxGeometry(.7, .42, .55, 2, .04), E.std(0xbfbcb0, { roughness: .6 }), g, -4.3, MH(E, -4.3, .3) + .2, .3); S.seat.rotation.y = 1.2;
    E.mesh(new T.TorusGeometry(.12, .02, 6, 14, Math.PI), strutM, S.seat, 0, .21, 0);
    // flag-free experiment package: a small seismometer with a foil skirt and cable
    const sx = 3.5, sz = 6.5; const seis = new T.Group(); seis.position.set(sx, MH(E, sx, sz), sz); g.add(seis);
    E.mesh(new T.CylinderGeometry(.35, .5, .3, 20), foilM, seis, 0, .15, 0); E.mesh(new T.CylinderGeometry(.18, .2, .3, 16), E.std(0xdedede), seis, 0, .45, 0);
    { const pts = []; for (let k = 0; k <= 20; k++) { const u = k / 20, x = sx + E.lp(0, -3.5, u), z = sz + E.lp(0, -6, u) + Math.sin(u * 9) * .3; pts.push(new T.Vector3(x - sx, MH(E, x, z) - MH(E, sx, sz) + .03, z - sz)); }
      E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .02, 5), E.std(0x222222), seis); }

    // boot prints: a trail from the LM to where you stand
    const bootG = new T.RoundedBoxGeometry(.14, .012, .32, 2, .005), bootM = E.std(0x4e4c48, { roughness: 1 });
    for (let i = 0; i < 40; i++) { const u = i / 40, x = E.lp(5, P0[0] + .5, u) + (i % 2 ? .13 : -.13), z = E.lp(-2.5, P0[1] - .5, u) + Math.sin(u * 5) * .6; const m = E.mesh(bootG, bootM, g, x, MH(E, x, z) - .005, z); m.rotation.y = Math.atan2(P0[0] - 5, P0[1] + 2.5); m.castShadow = false; }
    for (let i = 0; i < 30; i++) { const x = E.R2(-8, 8), z = E.R2(-6, 8); const m = E.mesh(bootG, bootM, g, x, MH(E, x, z) - .005, z); m.rotation.y = E.R2(0, 6); m.castShadow = false; }

    // the astronaut
    S.p = E.person({ suit: true }); g.add(S.p.root);
    // suit details: hoses, chest controls, oxygen purge pack on top of the backpack, a red status light
    E.mesh(new T.TorusGeometry(.12, .02, 6, 16, Math.PI), E.std(0x3c6ab0), S.p.spine, -.12, .28, .14).rotation.y = Math.PI / 2;
    E.mesh(new T.TorusGeometry(.12, .02, 6, 16, Math.PI), E.std(0xb03c3c), S.p.spine, .12, .28, .14).rotation.y = Math.PI / 2;
    E.mesh(new T.RoundedBoxGeometry(.28, .12, .14, 2, .03), E.std(0xc8cad2), S.p.spine, 0, .56, -.2);
    S.lamp = new T.MeshStandardMaterial({ color: 0x330000, emissive: 0xff2020, emissiveIntensity: 0 }); E.mesh(new T.SphereGeometry(.02, 8, 6), S.lamp, S.p.spine, .06, .38, .17);
    S.dust = E.particles(300, { color: 0xb8b4ac, size: .05, opacity: .8 }); g.add(S.dust.pts);
    S.exhaust = E.particles(500, { color: 0xc8c4bc, size: .18, opacity: .5 }); g.add(S.exhaust.pts);
  }

  /* ---------- per-frame ---------- */
  const B = i => TL.beats[i];
  // light: sunH (sun elevation 0..1), night 0..1
  function world(E, night) {
    E.only('moon'); const t = E.t;
    const el = E.lp(.42, -.08, night), az = 2.2;
    const sp = new T.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
    S.sun.position.copy(sp.clone().multiplyScalar(80)).add(new T.Vector3(P0[0], 0, P0[1])); S.sun.target.position.set(P0[0], 0, P0[1]);
    S.sun.intensity = 1.15 * (1 - E.ss(.55, .95, night)); S.hemi.intensity = .24 - night * .1; S.earthLight.intensity = .12 + night * 1.0; S.earthLight.position.set(P0[0] - 150, 150, P0[1] - 600);
    S.sunDisk.position.copy(sp.clone().multiplyScalar(900)); S.sunDisk.visible = night < .9;
    S.earth.rotation.y = t * .02;
    E.tint = [1 - night * .2, 1 - night * .1, 1 + night * .08];
    S.asc.visible = false; S.exhaust.pts.visible = false; if (S.seat) S.seat.visible = true;
  }
  function astro(E, pose, x, z, rotY, k) {
    S.p.root.position.set(x, MH(E, x, z), z); S.p.root.rotation.set(0, rotY, 0); if (pose) S.p.pose(pose, E.t, k == null ? 1 : k);
    S.p.face('calm', E.t); return S.p.root.position;
  }
  function hop(E, x0, z0, dir, sp) { // bounding lunar hop: slow, high arcs
    const t = E.t, per = 1.1, ph = (t % per) / per, d = t * sp; const x = x0 + Math.sin(dir) * d, z = z0 + Math.cos(dir) * d;
    const c = astro(E, 'run', x, z, dir, .6); S.p.root.position.y += Math.sin(ph * Math.PI) * .32; S.p.pose('run', t * .55, .6);
    dust(E, ph < .2 ? 1 - ph * 5 : 0, c); return c;
  }
  function dust(E, k, c) { S.dust.pts.visible = k > 0; const t = E.t;
    S.dust.set(s => { const ph = (t * .9 + s[0]) % 1, a = s[1] * 6.283, v = .3 + s[2] * .5; return [c.x + Math.cos(a) * v * ph, MH(E, c.x, c.z) + Math.max(0, (1 + s[3]) * ph - 1.62 * ph * ph * 1.5) * .6, c.z + Math.sin(a) * v * ph]; }); }
  function blend(E, from, to, bi, dur) { const w = E.ss(0, dur || 1.5, E.t - B(bi).t0); S.p.mix([[from, 1 - w], [to, w]], E.t); }
  const look = (E, c, o0, o1, t0, t1, u, fov) => E.move([c.x + o0[0], c.y + o0[1], c.z + o0[2]], [c.x + o1[0], c.y + o1[1], c.z + o1[2]], [c.x + t0[0], c.y + t0[1], c.z + t0[2]], [c.x + t1[0], c.y + t1[1], c.z + t1[2]], E.ease(u), fov || 50);

  const beats = [
    [ // hook: the ascent stage lifts off without you
      (E, u, s) => { world(E, 0); const c = astro(E, null, P0[0], P0[1], Math.PI + .5); S.p.mix([['wave', .6], ['stand', .4]], E.t); dust(E, 0, c);
        S.asc.visible = true; const up = E.ss(0, 3.2, E.t) * 9 + E.t * E.t * .6; S.asc.position.set(7, MH(E, 7, -5) + 2.3 + up, -5); S.asc.rotation.set(0, .5, 0); S.flameM.opacity = .7 + Math.sin(E.t * 40) * .2;
        S.exhaust.pts.visible = true; S.exhaust.set(q => { const ph = (E.t * .8 + q[0]) % 1, a = q[1] * 6.283; return [7 + Math.cos(a) * ph * 6 * q[2], MH(E, 7, -5) + .3 + ph * .5, -5 + Math.sin(a) * ph * 6 * q[2]]; });
        look(E, c, [-2.6, 1.6, 5.2], [-2.3, 1.7, 4.6], [2, 2.2, -4], [2.4, 3.6, -5], u); },
      (E, u, s) => { world(E, 0); const c = astro(E, 'stand', P0[0], P0[1], Math.PI + .5); S.p.head.rotation.x = -.45; dust(E, 0, c);
        S.asc.visible = true; const tt = E.t, up = E.ss(0, 3.2, tt) * 9 + tt * tt * .6; S.asc.position.set(7, MH(E, 7, -5) + 2.3 + up, -5); S.flameM.opacity = .7 + Math.sin(tt * 40) * .2;
        look(E, c, [-2.4, 1.5, 5.2], [-2.2, 1.4, 4.9], [2.2, 3.4, -3.4], [3, 5, -4.5], u); }
    ],
    [ // instantly: bouncing in low gravity
      (E, u, s) => { world(E, .02); const c = hop(E, -1.5, 5.5, 2.4, .7); look(E, c, [3.4, 1.4, 3.2], [3.1, 1.3, 2.8], [0, .9, 0], [0, .9, 0], u); },
      (E, u, s) => { world(E, .02); const c = hop(E, -1.5, 5.5, 2.4, .7); look(E, c, [-4.6, 1.2, -.4], [-4.3, 1.1, .6], [0, 1, 0], [0, 1, 0], u); }
    ],
    [ // 1 minute: blazing sunlight, 120 °C ground
      (E, u, s) => { world(E, .03); const c = astro(E, 'stand', 1, 2, 2.6); dust(E, 0, c); look(E, c, [-2.4, .7, 3.9], [-2.1, .65, 3.5], [0, 1.1, 0], [0, 1.1, 0], u); },
      (E, u, s) => { world(E, .04); const c = astro(E, 'walk', 1, 2, 2.6, .5); S.p.pose('walk', E.t * .5, .5); dust(E, 0, c);
        const a = -.4 + u * .7; E.look(c.x + Math.cos(a) * 6.5, c.y + 3.4, c.z + Math.sin(a) * 6.5, c.x, c.y + .6, c.z, 50); }
    ],
    [ // 4 hours: Apollo 11-14 limit; waiting by the rover
      (E, u, s) => { world(E, .12); const c = astro(E, null, -4.3, .3, 1.2); blend(E, 'walk', 'sit', 3, 1.5); S.p.root.position.y += .02; dust(E, 0, c);
        look(E, c, [3.4, 1.5, 3.2], [3, 1.4, 2.9], [-.6, .7, -.4], [-.6, .7, -.4], u); },
      (E, u, s) => { world(E, .14); const c = astro(E, 'sit', -4.3, .3, 1.2); S.p.head.rotation.x = -.3; dust(E, 0, c);
        look(E, c, [-1.5, 1.2, 4.6], [-1, 1.1, 4.2], [.3, .8, -.5], [.3, .8, -.5], u); }
    ],
    [ // 8 hours: oxygen running out
      (E, u, s) => { world(E, .28); const c = astro(E, null, -4.3, .3, 1.2); { const w = E.ss(0, 1.6, E.t - B(4).t0) * .55; S.p.mix([['sit', 1 - w], ['slump', w]], E.t); } S.lamp.emissiveIntensity = (Math.sin(E.t * 6) > 0 ? 2 : .2); dust(E, 0, c);
        look(E, c, [2.6, 1.1, 3], [2.3, 1.05, 2.7], [-.4, .5, 0], [-.4, .5, 0], u); },
      (E, u, s) => { world(E, .32); const c = astro(E, null, -4.3, .3, 1.2); S.p.mix([['sit', .45], ['slump', .55]], E.t); S.lamp.emissiveIntensity = (Math.sin(E.t * 6) > 0 ? 2 : .2); dust(E, 0, c);
        look(E, c, [-2.4, 1.3, 3.8], [-2.2, 1.25, 3.5], [.5, 1.15, -.5], [.5, 1.15, -.5], u); }
    ],
    [ // 8.5 hours: emergency oxygen, no one coming
      (E, u, s) => { world(E, .45); const c = astro(E, null, -4.3, .3, 1.2); S.p.mix([['sit', .45], ['slump', .55]], E.t); S.p.head.rotation.x = -.6; S.lamp.emissiveIntensity = (Math.sin(E.t * 10) > 0 ? 2.4 : .2); dust(E, 0, c);
        look(E, c, [3.2, .8, 2], [2.9, .75, 1.7], [-.5, 1.3, -1], [-.5, 1.5, -1.2], u); },
      (E, u, s) => { world(E, .5); const c = astro(E, null, -4.3, .3, 1.2); S.p.mix([['sit', .45], ['slump', .55]], E.t); S.lamp.emissiveIntensity = (Math.sin(E.t * 10) > 0 ? 2.4 : .2); dust(E, 0, c);
        look(E, c, [1, 2.2, 5.5], [2, 3.2, 7.5], [-.5, .5, -1], [-.5, .5, -1.5], u); }
    ],
    [ // without rescue: the long lunar night
      (E, u, s) => { world(E, .75); const c = astro(E, null, -4.3, .3, 1.2); { const w = E.ss(0, 1.8, E.t - B(6).t0); S.p.mix([['sit', .45 * (1 - w)], ['slump', .55 * (1 - w)], ['lie', w]], E.t); S.seat.visible = w < .5; } S.lamp.emissiveIntensity = .2 * (1 - u); dust(E, 0, c);
        look(E, c, [1.8, 1.6, 2.4], [1.5, 1.5, 2.1], [-1.2, .3, -.6], [-1.4, .3, -.6], u); },
      (E, u, s) => { world(E, .88); const c = astro(E, 'lie', -4.3, .3, 1.2); S.seat.visible = false; S.lamp.emissiveIntensity = 0; dust(E, 0, c);
        look(E, c, [-3.4, 1.7, 2.6], [-3.1, 1.6, 2.3], [-1.6, .25, -.65], [-1.6, .25, -.65], u); },
      (E, u, s) => { world(E, .97); const c = astro(E, 'lie', -4.3, .3, 1.2); S.seat.visible = false; S.lamp.emissiveIntensity = 0; dust(E, 0, c);
        look(E, c, [.8, 2.4, 3.6], [10, 14, 22], [-1.6, .25, -.65], [-20, 20, -60], u); }
    ]
  ];
  return { setup, beats };
})();
