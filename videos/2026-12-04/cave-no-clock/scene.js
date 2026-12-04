/* What if you lived alone in a dark cave with no clock? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  const CC = new Float32Array(3);

  /* ---------- textures ---------- */
  function texes(E) {
    S.tentTex = E.canvasTex(512, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e8763a'); g.addColorStop(1, '#a8431c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 1; for (let i = 0; i < w; i += 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
      c.strokeStyle = 'rgba(60,20,5,.55)'; c.lineWidth = 4; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * w / 4, 0); c.lineTo(i * w / 4, h); c.stroke(); }
      c.beginPath(); c.moveTo(0, h * .55); c.lineTo(w, h * .55); c.stroke();
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(40,20,10,${Math.random() * .12})`; c.beginPath(); c.ellipse(Math.random() * w, h * .6 + Math.random() * h * .4, 6 + Math.random() * 30, 3 + Math.random() * 10, 0, 0, 7); c.fill(); }
    });
    S.tarpTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#3d4a36'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 4) { c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(i, 0, 1, h); c.fillRect(0, i, w, 1); }
      for (let i = 0; i < 14; i++) { c.strokeStyle = Math.random() < .5 ? 'rgba(0,0,0,.25)' : 'rgba(200,210,180,.12)'; c.lineWidth = 2 + Math.random() * 5; c.beginPath(); const x = Math.random() * w, y = Math.random() * h; c.moveTo(x, y); c.quadraticCurveTo(x + Math.random() * 200 - 100, y + Math.random() * 200 - 100, x + Math.random() * 300 - 150, y + Math.random() * 300 - 150); c.stroke(); }
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(70,50,30,${Math.random() * .3})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 5 + Math.random() * 40, 4 + Math.random() * 20, Math.random() * 3, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(20,25,15,.8)'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = j ? w - 18 : 18, y = 18 + i * (h - 36) / 3; c.fillStyle = '#c8c8c0'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } });
    S.woodTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7a5434'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(${40 + Math.random() * 40},${25 + Math.random() * 20},10,.5)`; c.lineWidth = 1 + Math.random() * 2; c.beginPath(); const y = Math.random() * h; c.moveTo(0, y); c.bezierCurveTo(w * .3, y + Math.random() * 8 - 4, w * .6, y + Math.random() * 8 - 4, w, y + Math.random() * 6 - 3); c.stroke(); }
      for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, i * h / 5, w, 2); } });
    S.bagTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1f4d7a'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) { const g = c.createLinearGradient(0, i * h / 8, 0, (i + 1) * h / 8); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g; c.fillRect(0, i * h / 8, w, h / 8); }
      c.fillStyle = '#c9c9c9'; c.fillRect(w - 10, 0, 4, h); });
    S.canvasTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5c5a3a'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 3) { c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(i, 0, 1, h); c.fillRect(0, i, w, 1); }
      c.strokeStyle = 'rgba(30,25,10,.6)'; c.lineWidth = 3; c.strokeRect(6, 6, w - 12, h - 12); });
    S.oliveTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a4f2e'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,230'},${Math.random() * .08})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      c.strokeStyle = 'rgba(20,20,10,.7)'; c.lineWidth = 3; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#d8d2b0'; c.font = 'bold 26px sans-serif'; c.fillText('TA-43', 30, 60);
      [[60, 150], [190, 150]].forEach(p => { c.fillStyle = '#222'; c.beginPath(); c.arc(p[0], p[1], 18, 0, 7); c.fill(); c.fillStyle = '#b89a52'; c.beginPath(); c.arc(p[0], p[1], 8, 0, 7); c.fill(); }); });
    S.canTex = E.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#b8bcc0'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3261e'; c.fillRect(0, 22, w, h - 44); c.fillStyle = '#f4e3b0'; c.fillRect(0, 48, w, 30);
      c.fillStyle = '#3a2a1a'; c.font = 'bold 22px sans-serif'; c.fillText('BEANS   BEANS', 20, 71); });
    S.bookTex = ['#6b2a22', '#23455e', '#4b5a2a', '#7a6a3a'].map(col => E.canvasTex(128, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,220,150,.6)'; c.fillRect(0, 10, w, 3); c.fillRect(0, h - 13, w, 3); c.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 30; i++) c.fillRect(Math.random() * w, Math.random() * h, 3, 1); }));
    S.pageTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,80,140,.45)'; for (let y = 20; y < h; y += 14) { c.beginPath(); c.moveTo(10, y); c.lineTo(w - 10, y); c.stroke(); }
      c.strokeStyle = 'rgba(30,30,40,.8)'; c.lineWidth = 2; for (let y = 34; y < h - 20; y += 14) { c.beginPath(); c.moveTo(20, y - 2); let x = 20; while (x < 60 + Math.random() * 170) { x += 6; c.lineTo(x, y - 2 - Math.random() * 6); } c.stroke(); } });
    // tally board: redrawn when the count changes
    S.tallyC = document.createElement('canvas'); S.tallyC.width = 512; S.tallyC.height = 384;
    S.tallyTex = new T.CanvasTexture(S.tallyC); S.tallyN = -1; drawTally(0);
  }
  function drawTally(n) {
    if (n === S.tallyN) return; S.tallyN = n;
    const c = S.tallyC.getContext('2d'), w = 512, h = 384;
    c.fillStyle = '#7a5434'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(40,25,10,${.2 + (i % 5) * .05})`; c.lineWidth = 2; c.beginPath(); const y = (i * 53) % h; c.moveTo(0, y); c.bezierCurveTo(w * .3, y + 4, w * .6, y - 4, w, y + 2); c.stroke(); }
    c.fillStyle = '#e8e0c8'; c.font = 'bold 40px sans-serif'; c.fillText('DAYS', 24, 52);
    c.strokeStyle = '#f2ead6'; c.lineWidth = 6; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const grp = Math.floor(i / 5), k = i % 5, gx = 24 + (grp % 6) * 80, gy = 80 + Math.floor(grp / 6) * 90;
      c.beginPath(); if (k < 4) { c.moveTo(gx + k * 14, gy); c.lineTo(gx + k * 14 + 2, gy + 64); } else { c.moveTo(gx - 6, gy + 56); c.lineTo(gx + 54, gy + 8); } c.stroke(); }
    S.tallyTex.needsUpdate = true;
  }

  /* ---------- natural shapes ---------- */
  function rockGeo(E, detail, amp, f) {
    const g = new T.SphereGeometry(1, 12 * detail, 8 * detail), p = g.attributes.position, col = new Float32Array(p.count * 3);
    const o = E.R2(0, 50);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const n = E.fbm3(x * f + o, y * f, z * f, 4), n2 = E.fbm3(x * f * 4, y * f * 4 + o, z * f * 4, 2), r = 1 + n * amp + n2 * amp * .25;
      p.setXYZ(i, x * r, y * r, z * r);
      const b = .5 + n * .9 + Math.sin(y * 9 + n * 4) * .08; CC[0] = .44 + b * .2; CC[1] = .38 + b * .17; CC[2] = .3 + b * .13; col.set(CC, i * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }
  function dripGeo(E, len, rad, up) { // stalactite (up=false, hangs down) or stalagmite (up=true): banded, lumpy lathe
    const pts = [], N = 26, ph = E.R2(0, 6);
    for (let i = 0; i <= N; i++) { const v = i / N; let r = rad * Math.pow(1 - v, up ? .7 : .9) * (1 + .13 * Math.sin(v * 26 + ph) + .08 * Math.sin(v * 57 + ph * 2));
      if (i === N) r = .004; pts.push(new T.Vector2(Math.max(.004, r), -v * len)); }
    const g = new T.LatheGeometry(up ? pts.map(p => new T.Vector2(p.x, -p.y)).reverse() : pts, 16), p = g.attributes.position, col = new Float32Array(p.count * 3), o = E.R2(0, 60);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = E.fbm3(x * 1.4 + o, y * 1.1, z * 1.4, 3), k = 1 + n * .3;
      p.setXYZ(i, x * k + n * rad * .25, y, z * k);
      const v = Math.abs(y) / len, band = .5 + .5 * Math.sin(y * 14 + n * 5);
      CC[0] = .55 + band * .12 + (up ? 0 : v) * .12; CC[1] = .47 + band * .1 + (up ? 0 : v) * .1; CC[2] = .36 + band * .07 + (up ? 0 : v) * .08; col.set(CC, i * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }
  const FLOOR = (E, x, z) => { const r = Math.hypot(x - .3, z + .6), flat = E.ss(2.6, 4.2, r);
    return (E.fbm3(x * .16, 3, z * .16, 4) * .9 + E.fbm3(x * .7, 9, z * .7, 3) * .18) * flat + .04 * (1 - flat) - .05 * flat + E.fbm3(x * 2.6, 5, z * 2.6, 3) * .06 * E.ss(2.4, 3.2, r); };

  function setup(E) {
    T = E.THREE; texes(E);
    const g = E.group('cave');
    E.scene.fog = new T.Fog(0x1d1813, 9, 46);
    // lights: lantern is the key, a cool far glow and soft hemisphere keep everything readable
    S.hemi = new T.HemisphereLight(0x8a96a8, 0x3a2c1e, .5); g.add(S.hemi);
    S.lamp = new T.PointLight(0xffc27a, 2.8, 24, 1.6); S.lamp.castShadow = true; S.lamp.shadow.mapSize.set(1024, 1024); S.lamp.shadow.bias = -.004; g.add(S.lamp);
    S.fill = new T.PointLight(0xffc89a, .6, 9, 2); g.add(S.fill);
    S.far = new T.PointLight(0x7fa6d8, 1.6, 34, 1.2); S.far.position.set(-6, 5, -15); g.add(S.far);
    S.rim = new T.DirectionalLight(0x9ab2d4, .35); S.rim.position.set(-4, 8, -12); g.add(S.rim);

    // the chamber: a displaced, banded limestone shell
    const cg = new T.SphereGeometry(1, 200, 120), cp = cg.attributes.position, ccol = new Float32Array(cp.count * 3);
    const CR = [15, 8.5, 19], CO = [0, 2.2, -4];
    for (let i = 0; i < cp.count; i++) { let x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i);
      const n = E.fbm3(x * 2.1, y * 2.1, z * 2.1, 5), fl = E.fbm3(x * 2, y * 14, z * 2, 3), r = 1 + n * .22 + fl * .035;
      let X = CO[0] + x * CR[0] * r, Y = CO[1] + y * CR[1] * r, Z = CO[2] + z * CR[2] * r; if (Y < -1) Y = -1 + (Y + 1) * .1;
      cp.setXYZ(i, X, Y, Z);
      const band = .5 + .5 * Math.sin(Y * 3.2 + n * 6), dark = E.cl(.55 + n * 1.4, 0, 1), wet = E.ss(.1, .4, E.fbm3(x * 5, y * 3, z * 5, 2));
      CC[0] = (.36 + band * .14) * dark * (1 - wet * .3); CC[1] = (.31 + band * .12) * dark * (1 - wet * .3); CC[2] = (.25 + band * .09) * dark * (1 - wet * .25); ccol.set(CC, i * 3); }
    cg.setAttribute('color', new T.BufferAttribute(ccol, 3)); cg.computeVertexNormals();
    S.shell = E.mesh(cg, E.std(0xffffff, { vertexColors: true, roughness: .72, side: T.BackSide }), g); S.shell.castShadow = false;

    // floor: lumpy mud and flowstone, puddles where it dips under the water plane
    const fg = new T.PlaneGeometry(60, 70, 220, 240); fg.rotateX(-Math.PI / 2); const fp = fg.attributes.position, fcol = new Float32Array(fp.count * 3);
    for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), z = fp.getZ(i) - 4, y = FLOOR(E, x, z); fp.setXYZ(i, x, y, z);
      const n = E.fbm3(x * .9, 1, z * .9, 3), sp = E.fbm3(x * 6, 2, z * 6, 2), wet = E.ss(.0, -.14, y), b = .62 + n * .25 + sp * .35;
      CC[0] = .2 * b * (1 - wet * .4); CC[1] = .17 * b * (1 - wet * .4); CC[2] = .14 * b * (1 - wet * .3); fcol.set(CC, i * 3); }
    fg.setAttribute('color', new T.BufferAttribute(fcol, 3)); fg.computeVertexNormals();
    S.floor = E.mesh(fg, E.std(0xffffff, { vertexColors: true, roughness: .88 }), g); S.floor.castShadow = false;
    const water = E.mesh(new T.PlaneGeometry(60, 70), E.std(0x10161a, { roughness: .12, metalness: .2, transparent: true, opacity: .82 }), g, 0, -.16, -4); water.rotation.x = -Math.PI / 2; water.castShadow = false;

    // stalactites from the ceiling (raycast to the shell), stalagmites and columns from the floor
    const rc = new T.Raycaster(), dripM = E.std(0xffffff, { vertexColors: true, roughness: .5 });
    S.tips = [];
    for (let i = 0; i < 70; i++) { const x = E.R2(-11, 11), z = E.R2(-18, 6); if (Math.hypot(x - .3, z + .6) < 2.4) continue;
      rc.set(new T.Vector3(x, 2, z), new T.Vector3(0, 1, 0)); const hit = rc.intersectObject(S.shell)[0]; if (!hit) continue;
      const big = E.rnd() < .25, len = big ? E.R2(2.2, 4.5) : E.R2(.5, 2), rad = len * E.R2(.1, .18);
      const m = E.mesh(dripGeo(E, len, rad, false), dripM, g, x, hit.point.y + .4, z); m.rotation.y = E.R2(0, 6); m.scale.x = E.R2(.8, 1.3);
      if (len > 1) S.tips.push(new T.Vector3(x, hit.point.y + .4 - len, z));
      for (let k = 0; k < 3; k++) { const l2 = len * E.R2(.15, .4); E.mesh(dripGeo(E, l2, l2 * .13, false), dripM, g, x + E.R2(-.6, .6), hit.point.y + .3, z + E.R2(-.6, .6)); }
    }
    for (let i = 0; i < 46; i++) { const x = E.R2(-12, 12), z = E.R2(-19, 7); if (Math.hypot(x - .3, z + .6) < 3.2) continue;
      const len = E.R2(.4, 3.4), y0 = FLOOR(E, x, z) - .05;
      const m = E.mesh(dripGeo(E, len, len * E.R2(.16, .26), true), dripM, g, x, y0, z); m.rotation.y = E.R2(0, 6);
      for (let k = 0; k < 2; k++) { const l2 = len * E.R2(.2, .5); E.mesh(dripGeo(E, l2, l2 * .22, true), dripM, g, x + E.R2(-.5, .5), y0, z + E.R2(-.5, .5)); } }
    [[-6.5, -6], [7, -9], [-3, -13], [5, -3.5]].forEach(q => { // columns: a stalactite meets a stalagmite, wrapped in flowstone
      rc.set(new T.Vector3(q[0], 2, q[1]), new T.Vector3(0, 1, 0)); const hit = rc.intersectObject(S.shell)[0]; const top = hit ? hit.point.y + .3 : 9, y0 = FLOOR(E, q[0], q[1]) - .1, H = top - y0;
      E.mesh(dripGeo(E, H * .62, .9, false), dripM, g, q[0], top, q[1]); E.mesh(dripGeo(E, H * .5, 1.1, true), dripM, g, q[0], y0, q[1]);
      const neck = E.mesh(dripGeo(E, H * .35, .35, true), dripM, g, q[0], y0 + H * .35, q[1]); });
    // boulders and breakdown rubble with scattered small bits
    for (let i = 0; i < 40; i++) { const x = E.R2(-12, 12), z = E.R2(-19, 7), d = Math.hypot(x - .3, z + .6); if (d < 3.4) continue;
      const s = E.R2(.25, 1.6), m = E.mesh(rockGeo(E, 4, .32, 1.3), E.std(0xffffff, { vertexColors: true, roughness: .8 }), g, x, FLOOR(E, x, z) + s * .25, z);
      m.scale.set(s * E.R2(.9, 1.6), s * E.R2(.5, .8), s * E.R2(.9, 1.4)); m.rotation.set(E.R2(-.3, .3), E.R2(0, 6), E.R2(-.3, .3)); }
    const pebG = rockGeo(E, 1, .3, 2), pebM = E.std(0xffffff, { vertexColors: true, roughness: .75 });
    for (let i = 0; i < 160; i++) { const x = E.R2(-9, 9), z = E.R2(-14, 6); if (Math.hypot(x - .3, z + .6) < 1.6) continue; const s = E.R2(.04, .16);
      const m = E.mesh(pebG, pebM, g, x, FLOOR(E, x, z) + s * .3, z); m.scale.set(s * E.R2(.8, 1.5), s * .6, s); m.rotation.y = E.R2(0, 6); }

    buildCamp(E, g);

    S.p = E.person({ shirt: 0x8c4a2e, pants: 0x3e4030, shoes: 0x3a2a1c, hair: 0x3a2618, skin: 0xd9a07a });
    g.add(S.p.root);
    // particles: drips, low mist, lamp dust, breath
    S.drips = E.particles(120, { color: 0xdfeaf2, size: .05, opacity: .9 }); g.add(S.drips.pts);
    S.mist = E.particles(260, { color: 0x9a948a, size: 2.6, opacity: .05 }); g.add(S.mist.pts);
    S.dust = E.particles(160, { color: 0xffd9a0, size: .035, opacity: .7, additive: true }); g.add(S.dust.pts);
    S.breath = E.particles(90, { color: 0xffffff, size: .1, opacity: .12 }); g.add(S.breath.pts);
  }

  function tube(E, pts, r, mat, parent, segs) { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))); return E.mesh(new T.TubeGeometry(c, segs || 40, r, 8, false), mat, parent); }
  function rod(E, a, b, r, mat, parent) { const A = new T.Vector3(...a), B = new T.Vector3(...b), m = E.mesh(new T.CylinderGeometry(r, r, A.distanceTo(B), 8), mat, parent);
    m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m; }

  function buildCamp(E, g) {
    const camp = new T.Group(); g.add(camp); S.camp = camp;
    const alu = E.std(0xb8bec6, { metalness: .8, roughness: .3 }), dark = E.std(0x1e1e1e, { roughness: .6 }), rope = E.std(0xd8c8a0, { roughness: .9 });
    // ground sheet
    E.mesh(new T.RoundedBoxGeometry(5.2, .03, 4, 2, .01), E.std(0xffffff, { map: S.tarpTex, roughness: .75 }), camp, -.2, .055, -1.2).castShadow = false;
    // --- dome tent ---
    const tent = new T.Group(); tent.position.set(-1.7, .07, -2.7); tent.rotation.y = .35; camp.add(tent);
    const tg = new T.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), tp = tg.attributes.position;
    for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), a = Math.atan2(z, x);
      const sag = 1 - .07 * Math.pow(Math.abs(Math.sin(2 * a)), 2) * Math.sin(y * Math.PI) - .02 * E.fbm3(x * 4, y * 4, z * 4, 2);
      tp.setXYZ(i, x * 1.35 * sag, y * 1.25 * (1 - .05 * Math.abs(Math.sin(2 * a))), z * 1.15 * sag); }
    tg.computeVertexNormals();
    E.mesh(tg, E.std(0xffffff, { map: S.tentTex, roughness: .7, side: T.DoubleSide }), tent);
    for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI, d = Math.cos(a); pts.push([d * 1.37 * .7071, Math.sin(a) * 1.27, d * 1.17 * .7071 * s]); } tube(E, pts, .018, E.std(0x333a44, { roughness: .4, metalness: .5 }), tent); }
    const door = new T.Shape(); door.moveTo(-.45, 0); door.lineTo(.45, 0); door.bezierCurveTo(.5, .6, .3, .95, 0, .98); door.bezierCurveTo(-.3, .95, -.5, .6, -.45, 0);
    const dm = E.mesh(new T.ShapeGeometry(door, 16), E.std(0x2a1a12, { roughness: .9 }), tent, 0, .02, 1.16); dm.rotation.x = -.12;
    tube(E, [[-.47, .02, 1.17], [-.46, .55, 1.12], [-.25, .9, 1.06], [0, 1.0, 1.04], [.25, .9, 1.06], [.46, .55, 1.12], [.47, .02, 1.17]], .012, E.std(0x111111), tent);
    const roll = E.mesh(new T.CylinderGeometry(.07, .07, .8, 12), E.std(0xc85a28, { roughness: .7 }), tent, 0, 1.02, 1.06); roll.rotation.z = Math.PI / 2;
    [[-.2, 1.07], [.2, 1.07]].forEach(q => E.mesh(new T.TorusGeometry(.075, .012, 6, 16), dark, tent, q[0], q[1] - .05, 1.07));
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(q => { const a = [q[0] * .7, .85, q[1] * .6], b = [q[0] * 2.1, -.05, q[1] * 1.8]; rod(E, a, b, .006, rope, tent);
      E.mesh(new T.CylinderGeometry(.02, .006, .18, 6), alu, tent, b[0], b[1] + .04, b[2]); });
    [[1.2, 0, 1], [-1.2, 0, 1], [1.2, 0, -1], [-1.2, 0, -1]].forEach(q => E.mesh(new T.TorusGeometry(.04, .01, 6, 12), alu, tent, q[0] * .95, .02, q[2] * .82).rotation.x = Math.PI / 2);
    // --- camp bed ---
    const bed = new T.Group(); bed.position.set(1.2, 0, -.75); camp.add(bed); S.bed = bed;
    [-.33, .33].forEach(z => rod(E, [-1, .42, z], [1, .42, z], .02, alu, bed));
    [-.95, .95].forEach(x => rod(E, [x, .42, -.33], [x, .42, .33], .018, alu, bed));
    [-.7, 0, .7].forEach(x => { rod(E, [x - .05, .42, -.33], [x + .1, .04, .33], .015, alu, bed); rod(E, [x - .05, .42, .33], [x + .1, .04, -.33], .015, alu, bed);
      [-.33, .33].forEach(z => E.mesh(new T.RoundedBoxGeometry(.06, .03, .06, 1, .01), dark, bed, x + .1, .03, z)); });
    const sheet = new T.PlaneGeometry(1.95, .66, 20, 6), sp = sheet.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i); sp.setZ(i, -.03 * Math.cos(x / 1.95 * Math.PI) * Math.cos(y / .66 * Math.PI)); }
    sheet.computeVertexNormals(); const shm = E.mesh(sheet, E.std(0xffffff, { map: S.canvasTex, roughness: .9, side: T.DoubleSide }), bed, 0, .43, 0); shm.rotation.x = -Math.PI / 2;
    S.bag = E.mesh(new T.RoundedBoxGeometry(1.7, .13, .6, 4, .06), E.std(0xffffff, { map: S.bagTex, roughness: .8 }), bed, .1, .5, 0);
    S.bagFold = E.mesh(new T.RoundedBoxGeometry(.5, .1, .62, 4, .05), E.std(0x2a5d8f, { roughness: .8 }), bed, .62, .6, 0);
    S.pillow = E.mesh(new T.RoundedBoxGeometry(.32, .09, .48, 4, .045), E.std(0xd8d0bc, { roughness: .9 }), bed, -.82, .58, 0);
    // --- folding table with lantern, field telephone, books, cans, notebook ---
    const tbl = new T.Group(); tbl.position.set(-.35, 0, -.35); camp.add(tbl); S.tbl = tbl;
    E.mesh(new T.RoundedBoxGeometry(.9, .04, .6, 2, .015), E.std(0xffffff, { map: S.woodTex, roughness: .7 }), tbl, 0, .72, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => rod(E, [q[0] * .4, .71, q[1] * .26], [q[0] * .42, 0, q[1] * .28], .014, alu, tbl));
    rod(E, [-.42, .2, -.28], [.42, .2, -.28], .01, alu, tbl); rod(E, [-.42, .2, .28], [.42, .2, .28], .01, alu, tbl);
    // lantern
    const lan = new T.Group(); lan.position.set(-.15, .74, .05); tbl.add(lan); S.lan = lan;
    const lprof = [[0, 0], [.09, 0], [.1, .02], [.08, .05], [.075, .07]].map(p => new T.Vector2(p[0], p[1]));
    E.mesh(new T.LatheGeometry(lprof, 24), E.std(0x8a1e18, { metalness: .5, roughness: .35 }), lan);
    S.globeM = new T.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffa040, emissiveIntensity: 1.2, transparent: true, opacity: .75, roughness: .1 });
    E.mesh(new T.LatheGeometry([[.0, .07], [.055, .075], [.07, .13], [.068, .19], [.05, .23], [0, .235]].map(p => new T.Vector2(p[0], p[1])), 24), S.globeM, lan).castShadow = false;
    S.flameM = new T.MeshBasicMaterial({ color: 0xfff0c0 }); const fl = E.mesh(new T.SphereGeometry(.022, 10, 8), S.flameM, lan, 0, .14, 0); fl.scale.set(1, 1.8, 1); fl.castShadow = false;
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + .4; rod(E, [Math.cos(a) * .078, .07, Math.sin(a) * .078], [Math.cos(a) * .058, .235, Math.sin(a) * .058], .004, dark, lan).castShadow = false; }
    E.mesh(new T.LatheGeometry([[0, .23], [.075, .24], [.06, .27], [.02, .29], [0, .29]].map(p => new T.Vector2(p[0], p[1])), 24), E.std(0x8a1e18, { metalness: .5, roughness: .35 }), lan);
    const bail = E.mesh(new T.TorusGeometry(.08, .005, 6, 24, Math.PI), dark, lan, 0, .29, 0); bail.rotation.y = .5;
    // field telephone (olive case, crank, handset, cable to the wall)
    const ph = new T.Group(); ph.position.set(.22, .74, -.08); ph.rotation.y = -.3; tbl.add(ph);
    E.mesh(new T.RoundedBoxGeometry(.26, .14, .18, 3, .02), E.std(0xffffff, { map: S.oliveTex, roughness: .7 }), ph, 0, .07, 0);
    E.mesh(new T.RoundedBoxGeometry(.27, .02, .19, 2, .008), E.std(0x2c3020, { roughness: .6 }), ph, 0, .145, 0);
    const hs = new T.Group(); hs.position.set(0, .18, 0); ph.add(hs); E.mesh(new T.RoundedBoxGeometry(.22, .025, .035, 2, .012), dark, hs);
    [-.1, .1].forEach(x => E.mesh(new T.CylinderGeometry(.03, .024, .04, 14), dark, hs, x, -.01, 0));
    const crank = new T.Group(); crank.position.set(.135, .08, 0); ph.add(crank); E.mesh(new T.CylinderGeometry(.018, .018, .02, 12), alu, crank).rotation.z = Math.PI / 2;
    rod(E, [.01, 0, 0], [.01, -.06, .02], .006, alu, crank); E.mesh(new T.CylinderGeometry(.008, .008, .04, 8), E.std(0x222222), crank, .03, -.06, .02).rotation.z = Math.PI / 2;
    tube(E, [[-.35, .79, -.45], [-.6, .3, -.55], [-.9, .03, -.4], [-2.2, .03, .4], [-4.5, .05, 1.2], [-7.5, .2, .5], [-9.5, 2.5, -1]], .008, E.std(0x111111, { roughness: .5 }), camp, 120);
    // books, notebook, mug, cans
    [[.25, .745, .2, 0], [.25, .785, .2, .12], [.27, .82, .19, -.08]].forEach((q, i) => E.mesh(new T.RoundedBoxGeometry(.22, .035, .16, 2, .006), E.std(0xffffff, { map: S.bookTex[i], roughness: .8 }), tbl, q[0], q[1], q[2]).rotation.y = q[3]);
    const nb = E.mesh(new T.RoundedBoxGeometry(.2, .012, .26, 1, .004), E.std(0xffffff, { map: S.pageTex, roughness: .9 }), tbl, -.32, .745, -.1); nb.rotation.y = .3;
    E.mesh(new T.CylinderGeometry(.006, .006, .14, 6), E.std(0xc8a020), tbl, -.25, .755, -.02).rotation.set(Math.PI / 2, 0, .8);
    const mug = new T.Group(); mug.position.set(.05, .74, .2); tbl.add(mug); E.mesh(new T.CylinderGeometry(.04, .036, .09, 16, 1, true), E.std(0xd8dde0, { roughness: .3, side: T.DoubleSide }), mug, 0, .045, 0);
    E.mesh(new T.CylinderGeometry(.036, .036, .005, 16), E.std(0x3a2414), mug, 0, .07, 0); E.mesh(new T.TorusGeometry(.025, .006, 6, 12, Math.PI), E.std(0xd8dde0), mug, .045, .045, 0).rotation.z = -Math.PI / 2;
    // the mess grows: cans, crumpled pages, a jerrycan, clothes; each item appears from a beat
    S.mess = [];
    const canM = E.std(0xffffff, { map: S.canTex, roughness: .35, metalness: .4 }), rimM = E.std(0xc0c4c8, { metalness: .8, roughness: .3 });
    const mkCan = (x, z, tip, from) => { const c = new T.Group(); c.position.set(x, tip ? .08 : .06, z); if (tip) c.rotation.set(Math.PI / 2, E.R2(0, 6), 0); camp.add(c);
      E.mesh(new T.CylinderGeometry(.045, .045, .11, 18), canM, c); [.055, -.055].forEach(y => E.mesh(new T.TorusGeometry(.045, .005, 6, 18), rimM, c, 0, y, 0).rotation.x = Math.PI / 2); S.mess.push([c, from]); };
    mkCan(-.5, .05, false, 0); mkCan(.4, .35, true, 3); mkCan(-.9, .4, true, 4); mkCan(.1, .7, false, 4); mkCan(1.9, .2, true, 5); mkCan(-1.1, -.9, true, 5); mkCan(.7, .55, true, 6); mkCan(-.3, .9, true, 6); mkCan(2.2, -.2, false, 7);
    const papG = rockGeo(E, 2, .35, 3), papM = E.std(0xf0e8d4, { roughness: .9, flatShading: true });
    [[.3, .5, 3], [-.7, .7, 4], [.9, .9, 5], [-1.3, .2, 5], [1.6, .6, 6], [-.1, 1.1, 6], [.5, 1.3, 7], [-.9, 1.2, 7]].forEach(q => { const m = E.mesh(papG, papM, camp, q[0], .07, q[1]); m.scale.set(.06, .045, .055); m.rotation.y = E.R2(0, 6); S.mess.push([m, q[2]]); });
    const loose = [[.0, .45, 4], [-.5, .95, 5], [1.2, .4, 6], [.8, 1.1, 7]]; loose.forEach(q => { const m = E.mesh(new T.PlaneGeometry(.21, .28), E.std(0xffffff, { map: S.pageTex, roughness: .9, side: T.DoubleSide }), camp, q[0], .065, q[1]); m.rotation.set(-Math.PI / 2, 0, E.R2(0, 6)); S.mess.push([m, q[2]]); });
    const jer = new T.Group(); jer.position.set(-1.05, 0, .15); jer.rotation.y = .6; camp.add(jer);
    E.mesh(new T.RoundedBoxGeometry(.17, .46, .34, 3, .03), E.std(0x3c5a2c, { roughness: .55 }), jer, 0, .25, 0); E.mesh(new T.CylinderGeometry(.03, .03, .06, 12), E.std(0x222222), jer, 0, .5, .11);
    E.mesh(new T.RoundedBoxGeometry(.06, .05, .18, 2, .015), E.std(0x3c5a2c), jer, 0, .5, -.06); [-1, 1].forEach(s => E.mesh(new T.RoundedBoxGeometry(.012, .3, .26, 1, .005), E.std(0x324c24), jer, s * .088, .25, 0));
    const clothG = rockGeo(E, 4, .5, 2); const cloth = E.mesh(clothG, E.std(0x6a2e22, { roughness: .95 }), camp, 2.1, .08, -.2); cloth.scale.set(.32, .08, .25); S.mess.push([cloth, 5]);
    // tally board leaning on a boulder by the tent
    const rb = E.mesh(rockGeo(E, 4, .3, 1.4), E.std(0xffffff, { vertexColors: true, roughness: .8 }), camp, 2.7, .3, -2.2); rb.scale.set(.8, .55, .6);
    const board = new T.Group(); board.position.set(2.45, .02, -1.6); board.rotation.set(-.22, -.45, 0); camp.add(board);
    E.mesh(new T.RoundedBoxGeometry(.8, .6, .03, 2, .01), E.std(0xffffff, { map: S.tallyTex, roughness: .8 }), board, 0, .3, 0);
    [[-.37, .3], [.37, .3]].forEach(q => E.mesh(new T.RoundedBoxGeometry(.04, .62, .04, 1, .01), E.std(0x5a3a20), board, q[0], q[1], -.01));
    // a coiled rope and a rucksack by the tent
    const coil = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.283 * 5, r = .16 + Math.sin(i * .9) * .01 + (i % 24) * .002; coil.push([Math.cos(a) * r, .03 + (i / 120) * .06, Math.sin(a) * r]); }
    const cg = tube(E, coil, .014, E.std(0xc23a2a, { roughness: .8 }), camp, 300); cg.position.set(-.1, .05, -1.9);
    const sack = new T.Group(); sack.position.set(.15, .06, -1.75); sack.rotation.y = -.4; camp.add(sack);
    E.mesh(new T.RoundedBoxGeometry(.38, .55, .24, 4, .09), E.std(0x2a4c6e, { roughness: .8 }), sack, 0, .28, 0); E.mesh(new T.RoundedBoxGeometry(.34, .14, .2, 3, .06), E.std(0x223e5a, { roughness: .8 }), sack, 0, .58, .02);
    E.mesh(new T.RoundedBoxGeometry(.28, .2, .06, 3, .025), E.std(0x223e5a), sack, 0, .2, .14); [-1, 1].forEach(s => rod(E, [s * .12, .55, -.13], [s * .13, .1, -.13], .015, E.std(0x111111), sack));
  }

  /* ---------- per-frame ---------- */
  const BED = () => S.bed.position;
  const B = i => TL.beats[i];
  function mood(E, k) { // k 0..1: lamp burns lower and colder, the cave closes in
    const fl = 1 + Math.sin(E.t * 13) * .03 + Math.sin(E.t * 7.3) * .03;
    const lp = new T.Vector3(); S.lan.getWorldPosition(lp); S.lamp.position.set(lp.x, lp.y + .16, lp.z); S.fill.position.set(lp.x + .8, lp.y + 2.6, lp.z + 1.6);
    S.lamp.intensity = (2.8 - k * 1.1) * fl; S.lamp.color.setHex(0xffc27a).lerp(new T.Color(0xff8a3a), k);
    S.fill.intensity = .6 - k * .25; S.hemi.intensity = .5 - k * .18; S.far.intensity = 1.6 - k * .7; S.rim.intensity = .35 - k * .12;
    S.globeM.emissiveIntensity = 1.2 - k * .4;
    E.scene.fog.color.setHex(0x1d1813).lerp(new T.Color(0x0f1116), k); E.scene.fog.far = 46 - k * 14;
    E.tint = [1 - k * .1, 1 - k * .07, 1 + k * .04];
    S.mess.forEach(([m, from]) => m.visible = E.beat >= from);
    drawTally([0, 0, 1, 3, 9, 24, 33, 35][E.beat] || 0);
  }
  function fx(E, breathOn, rate) {
    const t = E.t;
    S.drips.set((s, i) => { const tip = S.tips[i % S.tips.length], per = 1.2 + s[0] * 2.5, ph = ((t + s[1] * per) % per) / per, fall = ph * per;
      return [tip.x + (s[2] - .5) * .04, Math.max(-.06, tip.y - 4.9 * fall * fall), tip.z + (s[3] - .5) * .04]; });
    S.mist.set(s => [(s[0] - .5) * 22 + Math.sin(t * .1 + s[3] * 6) * 1.2, .3 + s[1] * 1.8, -14 + s[2] * 18 + Math.cos(t * .08 + s[0] * 5) * .8]);
    const lp = S.lamp.position;
    S.dust.set(s => [lp.x + (s[0] - .5) * 3 + Math.sin(t * .3 + s[3] * 9) * .2, lp.y - .6 + s[1] * 2.2 + Math.sin(t * .2 + s[0] * 7) * .15, lp.z + (s[2] - .5) * 3]);
    const head = new T.Vector3(); S.p.head.getWorldPosition(head); const fw = new T.Vector3(0, 0, 1).applyQuaternion(S.p.head.getWorldQuaternion(new T.Quaternion()));
    S.breath.pts.visible = !!breathOn;
    S.breath.set(s => { const per = 1 / (rate || .5), ph = ((t + s[0] * per) % per) / per;
      return [head.x + fw.x * (.2 + ph * .5) + (s[2] - .5) * ph * .3, head.y - .08 + ph * .12 + (s[3] - .5) * ph * .12, head.z + fw.z * (.2 + ph * .5) + (s[1] - .5) * ph * .3]; });
  }
  // person placements
  function standAt(x, z, ry) { S.p.root.position.set(x, .07, z); S.p.root.rotation.set(0, ry || 0, 0); }
  function sitOnBed(dx) { const b = BED(); S.p.root.position.set(b.x + (dx || 0), .02, b.z + .18); S.p.root.rotation.set(0, -.15, 0); }
  function lieOnBed() { const b = BED(); S.p.root.position.set(b.x - 1.75 + .1, .5, b.z); S.p.root.rotation.set(0, -Math.PI / 2, 0); }
  function hug(k) { const P = S.p; // arms wrapped around the body, shoulders hunched
    P.aL.sh.rotation.set(-.9 * k + P.aL.sh.rotation.x * (1 - k), .4 * k, -.25); P.aR.sh.rotation.set(-.9 * k + P.aR.sh.rotation.x * (1 - k), -.4 * k, .25);
    P.aL.el.rotation.x = -1.7 * k + P.aL.el.rotation.x * (1 - k); P.aR.el.rotation.x = -1.7 * k + P.aR.el.rotation.x * (1 - k); }
  function slumpOver(k) { const P = S.p; P.spine.rotation.x += .42 * k; P.head.rotation.x += .45 * k; P.neck.rotation.x += .1 * k;
    P.aL.sh.rotation.x = E_lp(P.aL.sh.rotation.x, -.6, k); P.aR.sh.rotation.x = E_lp(P.aR.sh.rotation.x, -.6, k); P.aL.el.rotation.x = E_lp(P.aL.el.rotation.x, -.9, k); P.aR.el.rotation.x = E_lp(P.aR.el.rotation.x, -.9, k); }
  const E_lp = (a, b, u) => a + (b - a) * u;
  function bedLie(on) { S.bagFold.visible = !on; }

  const beats = [
    [ // hook: arriving at the camp deep underground, lamp lit
      (E, u, s) => { E.only('cave'); mood(E, 0); bedLie(false); standAt(.55, .55, -.35); S.p.pose('stand', E.t); S.p.face('calm', E.t); fx(E, false);
        E.move([3.7, 2.2, 5.8], [3.2, 2.0, 5.2], [.3, 1.1, -1.2], [.3, 1.05, -1.0], E.ease(u), 52); },
      (E, u, s) => { E.only('cave'); mood(E, 0); bedLie(false); standAt(.55, .55, -.35 + u * .6); S.p.pose('stand', E.t); S.p.face('happy', E.t); fx(E, false);
        E.move([-1.6, 1.5, 4.4], [-1.1, 1.45, 4.0], [.6, 1.05, .1], [.6, 1.05, .2], E.ease(u), 52); }
    ],
    [ // 10 minutes: eyes adjusting, peering into the dark
      (E, u, s) => { E.only('cave'); mood(E, .05); bedLie(false); standAt(.7, .9, 2.6); S.p.pose('stand', E.t); S.p.head.rotation.y += .3; S.p.face(s < 1 ? 'shock' : 'calm', E.t); fx(E, false);
        E.move([4.4, 2.0, 5.6], [4.0, 1.9, 5.2], [-.6, 1.0, -2], [-.9, 1.0, -2.6], E.ease(u), 52); },
      (E, u, s) => { E.only('cave'); mood(E, .05); bedLie(false); standAt(.7, .9, 2.6); S.p.pose('stand', E.t); S.p.face('calm', E.t); fx(E, false);
        E.move([-3.6, 1.6, 3.6], [-3.2, 1.7, 3.1], [.7, 1.1, .5], [.7, 1.1, .5], E.ease(u), 52); }
    ],
    [ // day 1: cold and damp, hugging himself on the camp bed
      (E, u, s) => { E.only('cave'); mood(E, .12); bedLie(false); sitOnBed(0); S.p.mix([['stand', 1 - E.ss(0, 1.2, s)], ['sit', E.ss(0, 1.2, s)]], E.t); hug(E.ss(.6, 1.6, s)); S.p.face('cold', E.t); S.p.tint('cold', .15); fx(E, true, .45);
        E.move([3.2, 1.5, 3.6], [2.8, 1.4, 3.3], [.9, .8, -.6], [.9, .8, -.6], E.ease(u), 52); },
      (E, u, s) => { E.only('cave'); mood(E, .14); bedLie(false); sitOnBed(0); S.p.pose('sit', E.t); hug(1); S.p.spine.rotation.z += Math.sin(E.t * 40) * .006; S.p.face('cold', E.t); S.p.tint('cold', .2); fx(E, true, .45);
        E.move([-1.5, 1.45, 3.7], [-1.2, 1.4, 3.3], [1.2, .85, -.6], [1.2, .85, -.6], E.ease(u), 52); },
      (E, u, s) => { E.only('cave'); mood(E, .15); bedLie(false); sitOnBed(0); S.p.pose('sit', E.t); hug(1); S.p.face('cold', E.t); S.p.tint('cold', .2); fx(E, true, .45);
        const a = -.9 + u * .4; E.look(1.2 + Math.cos(a) * 4.8, 3.2, -.6 + Math.sin(a) * -4.8 + 2, 1, .7, -1, 52); }
    ],
    [ // day 3: counting to 120 at the table, much too slowly
      (E, u, s) => { E.only('cave'); mood(E, .22); bedLie(false); sitOnBed(-.75); S.p.pose('sit', E.t); S.p.aR.sh.rotation.set(-1.1, 0, .3); S.p.aR.el.rotation.x = -.6; S.p.face('calm', E.t); S.p.head.rotation.y = -.2; fx(E, true, .4);
        E.move([1.3, 1.3, 3.6], [1.0, 1.25, 3.2], [.2, .9, -.4], [.2, .9, -.5], E.ease(u), 52); },
      (E, u, s) => { E.only('cave'); mood(E, .24); bedLie(false); sitOnBed(-.75); S.p.pose('sit', E.t); S.p.aR.sh.rotation.set(-1.1, 0, .3); S.p.aR.el.rotation.x = -.6; S.p.face(u < .6 ? 'calm' : 'tired', E.t); fx(E, true, .4);
        E.move([-2.6, 1.3, 2.6], [-2.2, 1.2, 2.3], [.4, .85, -.6], [.4, .85, -.6], E.ease(u), 52); }
    ],
    [ // day 10: sleeping on a drifting body clock
      (E, u, s) => { E.only('cave'); mood(E, .32); bedLie(true); lieOnBed(); S.p.pose('lie', E.t); S.p.face('sleepy', 0); S.p.tint('pale', .15); fx(E, false);
        E.move([2.9, 2.2, 3.0], [2.6, 2.0, 2.6], [.9, .5, -.7], [.9, .5, -.75], E.ease(u), 52); },
      (E, u, s) => { E.only('cave'); mood(E, .34); bedLie(true); lieOnBed(); S.p.pose('lie', E.t); S.p.face('sleepy', 0); S.p.tint('pale', .18); fx(E, false);
        E.move([-3.0, 1.3, 3.6], [-2.6, 1.6, 3.3], [.8, .6, -.7], [.8, .55, -.7], E.ease(u), 52); }
    ],
    [ // day 30: the tally board falls behind; mess building up
      (E, u, s) => { E.only('cave'); mood(E, .48); bedLie(false); standAt(1.3, .2, 2.57); S.p.mix([['lie', 0], ['stand', 1]], E.t); S.p.head.rotation.x += .15; S.p.face('tired', E.t); S.p.tint('pale', .3); fx(E, true, .35);
        E.move([-.8, 1.9, 4.4], [-.5, 1.85, 4.0], [1.5, .95, -.4], [1.6, .95, -.5], E.ease(u), 52); },
      (E, u, s) => { E.only('cave'); mood(E, .5); bedLie(false); standAt(1.3, .2, 2.57); S.p.pose('stand', E.t); S.p.head.rotation.x += .15; S.p.face('tired', E.t); S.p.tint('pale', .32); fx(E, true, .35);
        E.move([3.6, 2.6, -2.8], [3.4, 2.5, -2.5], [1.55, 1.25, .8], [1.55, 1.2, .8], E.ease(u), 52); }
    ],
    [ // day 45: confusion, slumped on the bed
      (E, u, s) => { E.only('cave'); mood(E, .62); bedLie(false); sitOnBed(0); S.p.pose('sit', E.t); slumpOver(E.ss(0, 1.6, s)); S.p.face('tired', E.t); S.p.tint('pale', .45); fx(E, true, .3);
        E.move([2.9, 1.3, 3.4], [2.5, 1.2, 3.1], [1.0, .8, -.6], [1.0, .75, -.6], E.ease(u), 52); },
      (E, u, s) => { E.only('cave'); mood(E, .65); bedLie(false); sitOnBed(0); S.p.pose('sit', E.t); slumpOver(1); S.p.head.rotation.z += Math.sin(E.t * .7) * .1; S.p.face('pain', E.t); S.p.tint('pale', .5); fx(E, true, .3);
        E.move([-1.6, 1.1, 2.8], [-1.3, 1.0, 2.5], [1.2, .8, -.7], [1.2, .8, -.7], E.ease(u), 52); },
      (E, u, s) => { E.only('cave'); mood(E, .68); bedLie(false); sitOnBed(0); S.p.pose('sit', E.t); slumpOver(1); S.p.face('tired', E.t); S.p.tint('pale', .52); fx(E, true, .3);
        E.move([1.2, 3.4, 4.2], [1.2, 3.2, 3.7], [1.1, .6, -.6], [1.1, .6, -.6], E.ease(u), 52); }
    ],
    [ // day 63: only a month, you'd swear. The camera pulls away into the vast dark
      (E, u, s) => { E.only('cave'); mood(E, .78); bedLie(false); sitOnBed(0); S.p.pose('sit', E.t); slumpOver(1); S.p.face('sleepy', E.t); S.p.tint('pale', .6); fx(E, true, .25);
        E.move([2.4, 1.3, 3.0], [2.2, 1.35, 3.4], [1.0, .85, -.6], [1.0, .8, -.6], E.ease(u), 52); },
      (E, u, s) => { E.only('cave'); mood(E, .85); bedLie(false); sitOnBed(0); S.p.pose('sit', E.t); slumpOver(1); S.p.face('sleepy', E.t); S.p.tint('pale', .65); fx(E, true, .25);
        E.move([3, 2.4, 5.5], [5, 6, 13], [.6, .8, -1], [0, 1.5, -4], E.ease(u), 52); }
    ]
  ];
  return { setup, beats };
})();
