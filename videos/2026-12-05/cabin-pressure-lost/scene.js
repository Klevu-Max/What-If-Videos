/* What if your plane lost cabin pressure at 35,000 feet? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  const PX = .62, PZ = 0;            // our passenger: aisle seat, right side, row 0 (the plane's nose is +z)
  const PITCH = .82, ROWS = 15, L = ROWS * PITCH + 3; // cabin length
  const SEATX = [-1.54, -1.08, -.62, .62, 1.08, 1.54];
  // cabin cross-section: an ellipse, floor at y = 0
  const CX = 0, CY = .6, RX = 2.05, RY = 1.55;
  const bangT = () => TL.beats[0].t1 * .5 + .45, dropT = () => TL.beats[2].t0 + .15;
  const B = i => TL.beats[i];

  function tex(w, h, f, rx, ry) { const t = E.canvasTex(w, h, f); if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } return t; }
  function noiseDots(c, w, h, n, col, a, s) { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${col},${E.rnd() * a})`; c.fillRect(E.rnd() * w, E.rnd() * h, s || 2, s || 2); } }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function rshape(w, h, r) { const s = new T.Shape(); const x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
  function vcolor(geo, f) { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; } geo.setAttribute('color', new T.BufferAttribute(c, 3)); }

  /* ================= CABIN ================= */
  function buildCabin(E) {
    const g = E.group('cabin');
    E.scene.fog = new T.Fog(0x9aa3ad, 3, 40);
    S.hemi = new T.HemisphereLight(0xfff1dc, 0x4a4038, .5); g.add(S.hemi);
    S.key = new T.DirectionalLight(0xfff4e6, .55); S.key.position.set(.6, 6, 3); S.key.castShadow = true;
    S.key.shadow.mapSize.set(2048, 2048); Object.assign(S.key.shadow.camera, { left: -4, right: 4, top: 6, bottom: -6, near: .5, far: 20 }); S.key.shadow.camera.updateProjectionMatrix();
    S.key.target.position.set(0, 0, 0); g.add(S.key); g.add(S.key.target);
    S.warm = [-4, 0, 4].map(z => { const l = new T.PointLight(0xffe2b8, .5, 9, 1.6); l.position.set(0, 2, z); g.add(l); return l; });
    S.reds = [-5.5, -1, 3.5].map(z => { const l = new T.PointLight(0xff2a1a, 0, 4, 2); l.position.set(0, .35, z); g.add(l); return l; });

    // wall shell (ellipse arc from the right floor edge over the ceiling to the left floor edge)
    const a0 = -Math.asin(CY / RY), a1 = Math.PI - a0;
    const wallTex = tex(512, 256, (c, w, h) => {
      c.fillStyle = '#e9e5dd'; c.fillRect(0, 0, w, h);
      // dado strip near the floor on both sides
      const dado = (x0, x1) => { const gr = c.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#59606b'); gr.addColorStop(1, '#6d7480'); c.fillStyle = gr; c.fillRect(x0, 0, x1 - x0, h); };
      dado(0, w * .07); dado(w * .93, w);
      // shading toward the ceiling, ceiling panel seam and a recessed centre strip
      c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(w * .36, 0, w * .28, h);
      c.fillStyle = '#f3f0ea'; c.fillRect(w * .44, 0, w * .12, h);
      c.fillStyle = 'rgba(80,70,60,.25)'; c.fillRect(w * .44, 0, 2, h); c.fillRect(w * .56, 0, 2, h);
      // panel seams every window pitch
      c.fillStyle = 'rgba(70,65,60,.35)'; c.fillRect(0, 0, w, 3); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(0, 3, w, 1);
      // sidewall air grille lines low on the wall
      c.fillStyle = 'rgba(40,40,45,.35)'; for (let k = 0; k < 6; k++) { c.fillRect(w * .085, 40 + k * 9, w * .05, 3); c.fillRect(w * .865, 40 + k * 9, w * .05, 3); }
      noiseDots(c, w, h, 3000, '120,110,100', .12, 2);
    }, 1, L / PITCH);
    const wg = new T.PlaneGeometry(1, 1, 64, 40), wp = wg.attributes.position;
    for (let i = 0; i < wp.count; i++) { const u = wp.getX(i) + .5, v = wp.getY(i) + .5, a = E.lp(a0, a1, u); wp.setXYZ(i, CX + Math.cos(a) * RX, CY + Math.sin(a) * RY, E.lp(-L / 2, L / 2, v)); }
    wg.computeVertexNormals();
    S.wall = new T.Mesh(wg, new T.MeshStandardMaterial({ map: wallTex, roughness: .75, side: T.DoubleSide })); S.wall.receiveShadow = true; g.add(S.wall);

    // floor: patterned carpet with an aisle runner and emergency path lighting
    const carpet = tex(256, 256, (c, w, h) => { c.fillStyle = '#3a4256'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { c.fillStyle = (x + y) % 32 ? 'rgba(90,110,150,.25)' : 'rgba(20,25,40,.3)'; c.fillRect(x + 4, y + 4, 8, 8); }
      noiseDots(c, w, h, 5000, '200,200,220', .12, 1); }, 6, L / 1.2);
    E.mesh(new T.PlaneGeometry(3.9, L).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: carpet, roughness: .95 }), g, 0, .002, 0).castShadow = false;
    const runner = tex(128, 256, (c, w, h) => { c.fillStyle = '#5b2733'; c.fillRect(0, 0, w, h); c.fillStyle = '#c99a4a'; c.fillRect(6, 0, 5, h); c.fillRect(w - 11, 0, 5, h);
      for (let y = 0; y < h; y += 32) { c.strokeStyle = 'rgba(220,170,90,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2, y); c.lineTo(w * .8, y + 16); c.lineTo(w / 2, y + 32); c.lineTo(w * .2, y + 16); c.closePath(); c.stroke(); }
      noiseDots(c, w, h, 3000, '255,220,200', .1, 1); }, 1, L / 1.5);
    E.mesh(new T.PlaneGeometry(.78, L).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: runner, roughness: .95 }), g, 0, .005, 0).castShadow = false;
    S.pathMat = new T.MeshStandardMaterial({ color: 0x331010, emissive: 0xff3322, emissiveIntensity: 0 });
    const pathG = new T.BoxGeometry(.03, .012, .22);
    S.path = new T.InstancedMesh(pathG, S.pathMat, 2 * Math.ceil(L / .45)); let pi = 0; const m4 = new T.Matrix4();
    for (let z = -L / 2 + .3; z < L / 2 - .2; z += .45) [-.42, .42].forEach(x => { m4.makeTranslation(x, .01, z); S.path.setMatrixAt(pi++, m4); });
    S.path.count = pi; g.add(S.path);

    // windows: frame, reveal, sky pane, half-drawn shades, frost overlay
    const skyPane = tex(128, 192, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2350'); gr.addColorStop(.45, '#6b4f82'); gr.addColorStop(.62, '#f08a4b'); gr.addColorStop(.7, '#ffc27a'); gr.addColorStop(.74, '#d9a3a0'); gr.addColorStop(1, '#8c90b5'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,${200 + E.rnd() * 40},${200 + E.rnd() * 40},${.15 + E.rnd() * .25})`; c.beginPath(); c.ellipse(E.rnd() * w, h * (.75 + E.rnd() * .25), 10 + E.rnd() * 25, 4 + E.rnd() * 6, 0, 0, 6.283); c.fill(); } });
    S.paneMat = new T.MeshBasicMaterial({ map: skyPane, color: 0xd8d8d8 });
    S.frostMat = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, map: tex(128, 192, (c, w, h) => { c.clearRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const x = E.rnd() * w, y = E.rnd() * h, edge = Math.min(x, w - x, y, h - y); if (edge > 40 && E.rnd() < .7) continue; c.strokeStyle = `rgba(235,245,255,${.3 + E.rnd() * .5})`; c.lineWidth = 1 + E.rnd(); c.beginPath(); c.moveTo(x, y); let a = E.rnd() * 6.28; for (let k = 0; k < 5; k++) { a += (E.rnd() - .5) * 1.4; c.lineTo(x + Math.cos(a) * k * 5, y + Math.sin(a) * k * 5); } c.stroke(); }
      const gr = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 90); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(230,240,255,.65)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }) });
    const frameS = rshape(.4, .56, .17); frameS.holes.push(rshape(.27, .4, .11));
    const frameG = new T.ExtrudeGeometry(frameS, { depth: .06, bevelEnabled: true, bevelThickness: .02, bevelSize: .015, bevelSegments: 3, curveSegments: 10 });
    const revealS = rshape(.29, .42, .12); revealS.holes.push(rshape(.25, .38, .1));
    const revealG = new T.ExtrudeGeometry(revealS, { depth: .12, bevelEnabled: false, curveSegments: 10 });
    const paneG = new T.ShapeGeometry(rshape(.26, .39, .105), 10);
    // UVs for the pane (0..1)
    { const p = paneG.attributes.position, uv = paneG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / .26 + .5, p.getY(i) / .39 + .5); }
    const shadeTex = tex(64, 128, (c, w, h) => { c.fillStyle = '#d9d6cf'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(0, y, w, 2); } c.fillStyle = '#9a968e'; c.fillRect(w * .3, h - 10, w * .4, 5); });
    const frameM = E.std(0xcfccc5, { roughness: .5 }), revealM = E.std(0xd8d4cc, { roughness: .6 }), shadeM = new T.MeshStandardMaterial({ map: shadeTex, roughness: .6 });
    const shadeG = new T.PlaneGeometry(.27, .4);
    for (let r = 0; r < ROWS + 2; r++) { const z = -L / 2 + 1.2 + r * PITCH + .3;
      [1, -1].forEach(s => {
        const a = s > 0 ? Math.asin((1.08 - CY) / RY) : Math.PI - Math.asin((1.08 - CY) / RY);
        const P = new T.Vector3(CX + Math.cos(a) * RX, 1.08, z), n = new T.Vector3(Math.cos(a) / RX, Math.sin(a) / RY, 0).normalize();
        const w = new T.Group(); w.position.copy(P).addScaledVector(n, -.035); w.lookAt(P.clone().addScaledVector(n, -2)); g.add(w);
        E.mesh(frameG, frameM, w, 0, 0, .0).castShadow = false;
        E.mesh(revealG, revealM, w, 0, 0, -.06).castShadow = false;
        E.mesh(paneG, S.paneMat, w, 0, 0, -.025);
        E.mesh(paneG, S.frostMat, w, 0, 0, -.02);
        const sh = E.mesh(shadeG, shadeM, w, 0, 0, -.012); const k = E.rnd() < .35 ? E.R2(.3, .75) : 0; sh.scale.y = Math.max(.01, k); sh.position.y = .2 - .2 * k; sh.visible = k > 0;
      });
    }

    // overhead bins with doors, latches, placards; cove light strips; passenger service units
    const binTex = tex(256, 128, (c, w, h) => { c.fillStyle = '#efece6'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,85,80,.55)'; c.lineWidth = 3; c.strokeRect(4, 4, w - 8, h - 8);
      c.fillStyle = '#3c3f45'; rrect(c, w / 2 - 22, h - 34, 44, 20, 6); c.fill(); c.fillStyle = '#8a8f98'; rrect(c, w / 2 - 16, h - 30, 32, 12, 4); c.fill();
      c.fillStyle = '#7d8590'; c.font = 'bold 12px sans-serif'; c.fillText('ROW', 14, 24); noiseDots(c, w, h, 900, '120,110,100', .1, 2); });
    const binM = new T.MeshStandardMaterial({ map: binTex, roughness: .45 }), lipM = E.std(0xb9b6b0, { roughness: .5 });
    const binG = new T.RoundedBoxGeometry(.64, .44, PITCH * 2 - .03, 3, .07), lipG = new T.RoundedBoxGeometry(.08, .05, PITCH * 2, 2, .02);
    for (let z = -L / 2 + 1.2; z < L / 2 - 1.3; z += PITCH * 2) [1, -1].forEach(s => {
      const b = E.mesh(binG, binM, g, s * 1.5, 1.88, z + PITCH); b.rotation.z = s * .16; b.castShadow = false;
      E.mesh(lipG, lipM, g, s * 1.2, 1.63, z + PITCH).castShadow = false; });
    S.coveMat = new T.MeshStandardMaterial({ color: 0x222222, emissive: 0xffe6c4, emissiveIntensity: .9 });
    [1, -1].forEach(s => { E.mesh(new T.BoxGeometry(.04, .03, L - 2.4), S.coveMat, g, s * 1.16, 2.12, 0).castShadow = false; });
    const psuTex = tex(256, 128, (c, w, h) => { c.fillStyle = '#e3e0da'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(80,80,80,.4)'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2);
      c.strokeStyle = 'rgba(70,70,70,.55)'; c.strokeRect(w * .52, 14, w * .42, h - 28); // mask door
      c.fillStyle = '#2a2d33'; rrect(c, 14, 20, 60, 28, 6); c.fill(); c.fillStyle = '#ffffff'; c.font = 'bold 18px sans-serif'; c.fillText('⛔', 18, 42); c.fillText('🔔', 46, 42);
      noiseDots(c, w, h, 600, '100,100,100', .1, 2); }, 1, (L - 2.4) / PITCH);
    S.psuMat = new T.MeshStandardMaterial({ map: psuTex, roughness: .5 });
    [1, -1].forEach(s => { E.mesh(new T.RoundedBoxGeometry(.56, .05, L - 2.4, 2, .02), S.psuMat, g, s * 1.08, 1.6, 0).castShadow = false; });
    // reading lights and air gaspers (instanced)
    S.lampMat = new T.MeshStandardMaterial({ color: 0x777777, emissive: 0xfff0c8, emissiveIntensity: .5 });
    const lamps = new T.InstancedMesh(new T.CylinderGeometry(.035, .035, .02, 16), S.lampMat, 400), gasp = new T.InstancedMesh(new T.SphereGeometry(.035, 14, 10), E.std(0x9aa0a8, { metalness: .7, roughness: .25 }), 400);
    let li = 0;
    for (let r = 0; r < ROWS; r++) { const z = -L / 2 + 1.5 + r * PITCH; [1, -1].forEach(s => [0, 1, 2].forEach(k => { const x = s * (.86 + k * .16);
      m4.makeTranslation(x, 1.57, z + .15); lamps.setMatrixAt(li, m4); m4.makeTranslation(x, 1.57, z - .02); gasp.setMatrixAt(li, m4); li++; })); }
    lamps.count = gasp.count = li; g.add(lamps); g.add(gasp);

    // bulkheads at both ends: panels, galley doorway with curtain, lit EXIT signs
    const bulkTex = tex(512, 320, (c, w, h) => { c.fillStyle = '#e4e0d8'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#1c1f26'; rrect(c, w * .38, h * .25, w * .24, h * .75, 14); c.fill();
      const gr = c.createLinearGradient(w * .4, 0, w * .6, 0); for (let k = 0; k <= 10; k++) gr.addColorStop(k / 10, k % 2 ? '#2d4f7a' : '#23405f'); c.fillStyle = gr; c.fillRect(w * .4, h * .28, w * .2, h * .72);
      c.strokeStyle = 'rgba(80,75,70,.5)'; c.lineWidth = 3; c.strokeRect(w * .05, h * .1, w * .28, h * .85); c.strokeRect(w * .67, h * .1, w * .28, h * .85);
      c.fillStyle = '#3a3f47'; c.fillRect(w * .1, h * .45, w * .18, 6); c.fillRect(w * .72, h * .45, w * .18, 6);
      noiseDots(c, w, h, 2000, '110,100,90', .1, 2); });
    S.exitMat = new T.MeshStandardMaterial({ color: 0x220000, emissive: 0xff3a2a, emissiveIntensity: 1.1, map: tex(128, 48, (c, w, h) => { c.fillStyle = '#300'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText('EXIT', w / 2, 37); }), emissiveMap: null });
    S.exitMat.emissiveMap = S.exitMat.map;
    [1, -1].forEach(s => { const bz = s * (L / 2 - .05); const b = E.mesh(new T.PlaneGeometry(3.9, 2.3), new T.MeshStandardMaterial({ map: bulkTex, roughness: .6, side: T.DoubleSide }), g, 0, 1.15, bz); b.rotation.y = s > 0 ? Math.PI : 0; b.castShadow = false;
      const ex = E.mesh(new T.RoundedBoxGeometry(.42, .16, .05, 2, .02), S.exitMat, g, 0, 2.0, bz - s * .05); ex.rotation.y = s > 0 ? Math.PI : 0; });

    buildSeats(E, g);
    buildMasks(E, g);
    buildPeople(E, g);
    // fog, breath, debris
    S.fog = E.particles(700, { color: 0xe8eef5, size: 2.6, opacity: .1 }); g.add(S.fog.pts);
    S.breath = E.particles(120, { color: 0xffffff, size: .1, opacity: .25 }); g.add(S.breath.pts);
    const paperTex = tex(64, 96, (c, w, h) => { c.fillStyle = '#f5f3ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#c0392b'; c.fillRect(6, 6, w - 12, 14); c.fillStyle = 'rgba(40,40,40,.6)'; for (let y = 26; y < h - 6; y += 6) c.fillRect(6, y, (w - 12) * (.6 + E.rnd() * .4), 2); });
    const paperM = new T.MeshStandardMaterial({ map: paperTex, side: T.DoubleSide, roughness: .8 }), cupM = E.std(0xf7f7f4, { roughness: .4 }), napM = E.std(0xe7dcc8, { roughness: .9, side: T.DoubleSide });
    const cupG = new T.LatheGeometry([[.0, 0], [.028, 0], [.03, .005], [.038, .09], [.041, .095]].map(p => new T.Vector2(p[0], p[1])), 18);
    cupM.side = T.DoubleSide;
    S.debris = [];
    for (let i = 0; i < 46; i++) { const kind = i < 28 ? 0 : i < 38 ? 1 : 2;
      const m = kind === 0 ? E.mesh(new T.PlaneGeometry(.16, .23, 4, 4), paperM, g) : kind === 1 ? E.mesh(cupG, cupM, g) : E.mesh(new T.PlaneGeometry(.14, .14), napM, g);
      if (kind === 0) { const p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 18) * .012); m.geometry.computeVertexNormals(); }
      S.debris.push({ m, x: E.R2(-1.7, 1.7), y: E.R2(.4, 1.3), z: E.R2(-2, 4.5), sp: E.R2(2.5, 5), ph: E.R2(0, 6.28), ax: E.R2(3, 9), ay: E.R2(2, 7) }); }
  }

  /* seats: instanced parts (cushion, back, headrest + cover, armrests, legs, pocket, tray, magazine) */
  function buildSeats(E, g) {
    const fabric = tex(128, 128, (c, w, h) => { c.fillStyle = '#20345a'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) { c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(0, y, w, 1); } for (let x = 0; x < w; x += 4) { c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x, 0, 1, h); }
      c.fillStyle = 'rgba(120,150,200,.18)'; for (let i = 0; i < 40; i++) c.fillRect(E.rnd() * w, E.rnd() * h, 3, 3); }, 2, 2);
    const fabM = new T.MeshStandardMaterial({ map: fabric, roughness: .95 });
    const coverM = new T.MeshStandardMaterial({ roughness: .9, map: tex(64, 32, (c, w, h) => { c.fillStyle = '#f2efe8'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b5fa8'; c.fillRect(0, h - 7, w, 3); c.fillStyle = 'rgba(0,0,0,.06)'; for (let x = 0; x < w; x += 3) c.fillRect(x, 0, 1, h); }) });
    const shellM = E.std(0x3a3e47, { roughness: .5 }), metalM = E.std(0xa5abb4, { metalness: .75, roughness: .3 }), trayM = E.std(0x4a4f59, { roughness: .45 });
    const magM = new T.MeshStandardMaterial({ roughness: .6, map: tex(64, 96, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1f7fbf'); gr.addColorStop(1, '#0e3d66'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd34d'; c.font = 'bold 13px sans-serif'; c.fillText('SKY', 6, 18); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(6, 60, 40, 4); c.fillRect(6, 68, 30, 4); }) });
    const parts = [
      [new T.RoundedBoxGeometry(.43, .13, .47, 3, .05), fabM, [0, .3, .02], [0, 0, 0]],
      [new T.RoundedBoxGeometry(.43, .74, .12, 3, .05), fabM, [0, .74, -.25], [-.13, 0, 0]],
      [new T.RoundedBoxGeometry(.4, .7, .03, 2, .012), shellM, [0, .74, -.32], [-.13, 0, 0]],   // plastic back shell
      [new T.RoundedBoxGeometry(.36, .2, .06, 3, .025), fabM, [0, 1.0, -.2], [-.13, 0, 0]],      // headrest wings
      [new T.BoxGeometry(.3, .16, .012), coverM, [0, 1.02, -.165], [-.13, 0, 0]],                // headrest cover
      [new T.RoundedBoxGeometry(.34, .26, .015, 2, .006), trayM, [0, .85, -.345], [-.13, 0, 0]], // tray table
      [new T.BoxGeometry(.05, .03, .02), metalM, [0, .99, -.36], [-.13, 0, 0]],                  // tray latch
      [new T.RoundedBoxGeometry(.32, .16, .025, 2, .01), shellM, [0, .53, -.33], [-.1, 0, 0]],   // seat-back pocket
      [new T.BoxGeometry(.13, .18, .008), magM, [.06, .6, -.335], [-.1, .05, 0]],                // magazine
      [new T.RoundedBoxGeometry(.055, .06, .42, 2, .02), shellM, [-.235, .56, -.02], [0, 0, 0]], // armrest
      [new T.CylinderGeometry(.018, .018, .2, 8), metalM, [-.235, .44, .1], [0, 0, 0]],          // armrest post
      [new T.BoxGeometry(.04, .24, .04), metalM, [.12, .12, .05], [0, 0, 0]],                    // legs
      [new T.BoxGeometry(.04, .03, .5), metalM, [.12, .02, .02], [0, 0, 0]],
    ];
    S.seats = []; for (let r = 0; r < ROWS; r++) SEATX.forEach(x => S.seats.push({ x, z: -L / 2 + 1.5 + r * PITCH + (r >= 7 ? .0 : 0), r }));
    // make our row sit exactly at PZ
    const rz = S.seats.find(s => s.r === 7).z; S.seats.forEach(s => s.z += PZ - rz);
    S.seatParts = parts.map(([geo, mat, pos, rot]) => { const im = new T.InstancedMesh(geo, mat, S.seats.length); im.castShadow = im.receiveShadow = true; g.add(im);
      return { im, local: new T.Matrix4().compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...rot)), new T.Vector3(1, 1, 1)) }; });
    // outer armrests on the aisle and window side of each triple
    S.armEnd = new T.InstancedMesh(parts[9][0], parts[9][1], S.seats.length); S.armEnd.castShadow = true; g.add(S.armEnd);
    S.belt = new T.InstancedMesh(new T.BoxGeometry(.34, .015, .05), E.std(0x7a7f88, { roughness: .6 }), S.seats.length); g.add(S.belt);
    layoutSeats(() => false);
  }
  function layoutSeats(hide) {
    const m = new T.Matrix4(), w = new T.Matrix4(), zero = new T.Matrix4().makeScale(0, 0, 0);
    S.hidden = S.seats.map(s => hide(s));
    S.seatParts.forEach(pt => { S.seats.forEach((s, i) => { if (S.hidden[i]) { pt.im.setMatrixAt(i, zero); return; } w.makeTranslation(s.x, 0, s.z); m.multiplyMatrices(w, pt.local); pt.im.setMatrixAt(i, m); }); pt.im.instanceMatrix.needsUpdate = true; });
    S.seats.forEach((s, i) => { const outer = Math.abs(s.x) > 1.5 || Math.abs(s.x) < .7; if (S.hidden[i] || !outer) { S.armEnd.setMatrixAt(i, zero); } else { const sx = s.x > 0 ? (Math.abs(s.x) > 1.5 ? .235 : -.235) : (Math.abs(s.x) > 1.5 ? -.235 : .235); m.makeTranslation(s.x + sx, .56, s.z - .02); S.armEnd.setMatrixAt(i, m); }
      if (S.hidden[i]) S.belt.setMatrixAt(i, zero); else { m.makeTranslation(s.x, .375, s.z + .14); S.belt.setMatrixAt(i, m); } });
    S.armEnd.instanceMatrix.needsUpdate = true; S.belt.instanceMatrix.needsUpdate = true;
  }

  /* oxygen masks: yellow cup + clear bag + elastic strap + tube, one per seat */
  function buildMasks(E, g) {
    const n = S.seats.length;
    const cupG = new T.LatheGeometry([[.0, 0], [.03, 0], [.045, .02], [.06, .05], [.064, .07], [.062, .075]].map(p => new T.Vector2(p[0], p[1])), 20); cupG.rotateX(Math.PI / 2); // opening faces +z
    S.mCup = new T.InstancedMesh(cupG, new T.MeshStandardMaterial({ color: 0xffc917, roughness: .35, side: T.DoubleSide }), n);
    S.mBag = new T.InstancedMesh(new T.SphereGeometry(.05, 12, 10).scale(.8, 1.3, .6), new T.MeshStandardMaterial({ color: 0xdfe8f0, roughness: .2, transparent: true, opacity: .45, depthWrite: false }), n);
    S.mStrap = new T.InstancedMesh(new T.TorusGeometry(.07, .004, 6, 24), E.std(0xf5f5f5, { roughness: .6 }), n);
    S.mTube = new T.InstancedMesh(new T.CylinderGeometry(.005, .005, 1, 6), new T.MeshStandardMaterial({ color: 0xe0f0ff, roughness: .2, transparent: true, opacity: .7 }), n);
    S.mTag = new T.InstancedMesh(new T.CylinderGeometry(.012, .012, .03, 10), E.std(0x2ecc71, { roughness: .4 }), n);
    [S.mCup, S.mBag, S.mStrap, S.mTube, S.mTag].forEach(m => { m.castShadow = true; g.add(m); });
    // open mask doors (hang down when deployed)
    S.mDoor = new T.InstancedMesh(new T.BoxGeometry(.22, .008, .16), E.std(0xe3e0da, { roughness: .5 }), 2 * ROWS); g.add(S.mDoor);
  }
  function masks(E, onFace) { // onFace: map seatIndex -> head world position (mask worn)
    const t = E.t, td = t - dropT(), dep = td > 0, m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), zero = new T.Matrix4().makeScale(0, 0, 0);
    const dive = E.beat === 6 ? E.ss(0, 2, t - B(6).t0) : 0;
    S.seats.forEach((s, i) => {
      const hid = S.hidden[i] || !dep;
      if (hid) { [S.mCup, S.mBag, S.mStrap, S.mTube, S.mTag].forEach(im => im.setMatrixAt(i, zero)); return; }
      const top = new T.Vector3(s.x * .86 + (s.x > 0 ? .1 : .3), 1.57, s.z + .3);
      let p;
      if (onFace && onFace[i]) p = onFace[i].clone();
      else { const d = Math.min(1, td / .35), bounce = Math.exp(-td * 2.2) * Math.cos(td * 11) * .1, ph = i * 1.7;
        const len = .42 * d - bounce * (td > .35 ? 1 : 0);
        const sw = Math.sin(t * 1.9 + ph) * (.03 + Math.exp(-td) * .06), sw2 = Math.cos(t * 1.4 + ph) * .025;
        p = new T.Vector3(s.x + .24 + sw, top.y - len, top.z + .08 + sw2 + dive * .22); }
      m.compose(p, new T.Quaternion().setFromEuler(new T.Euler(.2 + Math.sin(t * 2 + i) * .15, 0, Math.sin(t * 1.6 + i) * .2)), new T.Vector3(1, 1, 1));
      S.mCup.setMatrixAt(i, m); m.compose(p.clone().add(new T.Vector3(0, -.09, -.01)), new T.Quaternion(), new T.Vector3(1, 1, 1)); S.mBag.setMatrixAt(i, m);
      m.compose(p.clone().add(new T.Vector3(0, .005, -.035)), new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, 0)), new T.Vector3(1, 1, 1)); S.mStrap.setMatrixAt(i, m);
      const d = top.clone().sub(p), len = d.length(); q.setFromUnitVectors(up, d.clone().normalize());
      m.compose(p.clone().addScaledVector(d, .5), q, new T.Vector3(1, len, 1)); S.mTube.setMatrixAt(i, m);
      m.compose(p.clone().addScaledVector(d, .35), q, new T.Vector3(1, 1, 1)); S.mTag.setMatrixAt(i, m);
    });
    [S.mCup, S.mBag, S.mStrap, S.mTube, S.mTag].forEach(im => im.instanceMatrix.needsUpdate = true);
    let k = 0; for (let r = 0; r < ROWS; r++) { const z = S.seats[r * 6].z; [1, -1].forEach(sd => { if (dep) { m.compose(new T.Vector3(sd * 1.0, 1.5, z + .3), new T.Quaternion().setFromEuler(new T.Euler(0, 0, sd * -1.2 * Math.min(1, td / .2))), new T.Vector3(1, 1, 1)); S.mDoor.setMatrixAt(k++, m); } else S.mDoor.setMatrixAt(k++, zero); }); }
    S.mDoor.instanceMatrix.needsUpdate = true;
  }

  /* people */
  function buildPeople(E, g) {
    S.p = E.person({ shirt: 0x8a3b2e, pants: 0x2f3542, hair: 0x2b1a10, skin: 0xd9a07a, shoes: 0x3a2a20 });
    g.add(S.p.root); S.p.root.position.set(PX, 0, PZ);
    // knit sweater ribs and a collar so the outfit reads as clothing
    const rib = E.std(0x7a3226, { roughness: .9 });
    [.04, .12].forEach(y => { const b = E.mesh(new T.TorusGeometry(.19, .014, 8, 32), rib, S.p.spine, 0, y, 0); b.rotation.x = Math.PI / 2; b.scale.set(1, .74, 1); });
    E.mesh(new T.TorusGeometry(.1, .03, 10, 24), rib, S.p.spine, 0, .5, 0).rotation.x = Math.PI / 2;
    // a watch on the left wrist
    E.mesh(new T.TorusGeometry(.05, .012, 8, 20), E.std(0x222222), S.p.aL.wr, 0, .01, 0).rotation.x = Math.PI / 2;
    S.others = [
      { seat: [1.54, 0], o: { shirt: 0x3e7d5a, pants: 0x30343c, hair: 0x6b4423, hairStyle: 'long', skin: 0xf0c4a0 } },
      { seat: [-.62, 0], o: { shirt: 0xd9cfb8, pants: 0x3b3b44, hair: 0x111111, skin: 0x8d5a3b } },
      { seat: [-1.08, -PITCH], o: { shirt: 0x6a4c93, pants: 0x2c2c34, hair: 0xb08850, skin: 0xe8b996 } },
      { seat: [1.08, -PITCH], o: { shirt: 0x2f5f8a, pants: 0x444b55, hair: 0x3b2416, skin: 0xc68a64, hairStyle: 'bald' } },
      { seat: [-1.54, PITCH], o: { shirt: 0xb5523b, pants: 0x2d3340, hair: 0x2a1a10, hairStyle: 'long', skin: 0xd7a684 } },
      { seat: [.62, -PITCH * 2], o: { shirt: 0x555c66, pants: 0x262a31, hair: 0x5a5a5a, skin: 0xe0b090 } },
    ].map((q, i) => { const p = E.person(q.o); g.add(p.root); p.root.position.set(q.seat[0], 0, q.seat[1]);
      const si = S.seats.findIndex(s => Math.abs(s.x - q.seat[0]) < .01 && Math.abs(s.z - q.seat[1]) < .01); return { p, si, ph: i * 1.3, delay: .25 + i * .22 }; });
    S.mySeat = S.seats.findIndex(s => Math.abs(s.x - PX) < .01 && Math.abs(s.z - PZ) < .01);
  }
  // seated poses built on top of the kit's 'sit'
  function seatPose(p, mode, t) {
    p.pose('sit', t); const a = p.aL, b = p.aR;
    if (mode === 'calm') { a.sh.rotation.set(-.45, .2, -.1); b.sh.rotation.set(-.45, -.2, .1); a.el.rotation.x = b.el.rotation.x = -.9; }
    else if (mode === 'shock') { const w = Math.sin(t * 9) * .12; a.sh.rotation.set(-1.5 + w, .3, -.55); b.sh.rotation.set(-1.5 - w, -.3, .55); a.el.rotation.x = b.el.rotation.x = -1.5; p.head.rotation.x = -.2; p.spine.rotation.x = -.12; }
    else if (mode === 'look') { a.sh.rotation.set(-.6, .2, -.25); b.sh.rotation.set(-2.2, 0, .2); b.el.rotation.x = -.5; a.el.rotation.x = -1; p.head.rotation.x = -.42; }
    else if (mode === 'masked') { a.sh.rotation.set(-.5, .2, -.1); b.sh.rotation.set(-1.25, -.2, .3); b.el.rotation.x = -1.9; a.el.rotation.x = -.9; }
    else if (mode === 'donning') { a.sh.rotation.set(-1.9, .2, -.15); b.sh.rotation.set(-1.9, -.2, .15); a.el.rotation.x = b.el.rotation.x = -1.6; p.head.rotation.x = -.1; }
    else if (mode === 'shiver') { const sh = Math.sin(t * 61) * .012 + Math.sin(t * 43 + 1) * .008; a.sh.rotation.set(-.9, .45, -.25); b.sh.rotation.set(-.9, -.45, .25); a.el.rotation.x = b.el.rotation.x = -1.75; p.spine.rotation.x = .15 + sh; p.spine.rotation.z = sh; p.head.rotation.x = .15 + sh * 2; }
    else if (mode === 'drowsy') { a.sh.rotation.set(-.35, .1, -.12); b.sh.rotation.set(-.35, -.1, .12); a.el.rotation.x = b.el.rotation.x = -.6; p.spine.rotation.x = .15; p.head.rotation.x = .25 + Math.sin(t * .9) * .08; p.head.rotation.z = .1; }
    else if (mode === 'slump') { a.sh.rotation.set(.05, 0, -.1); b.sh.rotation.set(.05, 0, .1); a.el.rotation.x = b.el.rotation.x = -.25; p.spine.rotation.x = .42; p.spine.rotation.z = .12; p.head.rotation.x = .62; p.head.rotation.z = .3; p.head.rotation.y = 0; }
    return p;
  }
  function seatMix(p, list, t) {
    const J = [p.aL.sh, p.aL.el, p.aL.wr, p.aR.sh, p.aR.el, p.aR.wr, p.lL.hp, p.lL.kn, p.lL.an, p.lR.hp, p.lR.kn, p.lR.an, p.spine, p.neck, p.head, p.body, p.hips];
    const acc = J.map(() => [0, 0, 0, 0, 0, 0]); let tw = 0;
    list.forEach(([m, w]) => { if (w <= 0) return; seatPose(p, m, t); tw += w; J.forEach((j, i) => { acc[i][0] += j.rotation.x * w; acc[i][1] += j.rotation.y * w; acc[i][2] += j.rotation.z * w; acc[i][3] += j.position.x * w; acc[i][4] += j.position.y * w; acc[i][5] += j.position.z * w; }); });
    J.forEach((j, i) => { const a = acc[i]; j.rotation.set(a[0] / tw, a[1] / tw, a[2] / tw); if (j === p.body) j.position.set(a[3] / tw, a[4] / tw, a[5] / tw); });
  }
  function me(E, from, to, w, face) { // our passenger
    S.p.root.position.set(PX, .02, PZ - .04); S.p.root.rotation.set(0, 0, 0);
    if (w == null || from === to) seatPose(S.p, to, E.t); else seatMix(S.p, [[from, 1 - w], [to, w]], E.t);
    S.p.face(face, E.t); S.p.root.visible = !window.HIDE_PEOPLE;
  }
  function others(E) { // the other passengers put their masks on soon after the drop
    const t = E.t, td = t - dropT(), faces = {};
    S.others.forEach(o => { const vis = !S.hidden[o.si] && !window.HIDE_PEOPLE; o.p.root.visible = vis; o.p.root.position.y = .02; o.p.root.position.z = S.seats[o.si].z - .04;
      const k = E.cl((td - o.delay) / .9, 0, 1);
      if (td < 0) { seatPose(o.p, t < bangT() ? 'calm' : 'shock', t + o.ph); o.p.face(t < bangT() ? 'calm' : 'shock', t); }
      else if (k < 1) { seatMix(o.p, [['look', 1 - k], ['donning', k]], t + o.ph); o.p.face('scared', t); }
      else { seatMix(o.p, [['donning', Math.max(0, 1 - (td - o.delay - .9) / .8)], ['masked', Math.min(1, (td - o.delay - .9) / .8)]], t + o.ph); o.p.face('scared', t); }
      if (k > .5 && vis) { const h = new T.Vector3(); o.p.head.getWorldPosition(h); const f = new T.Vector3(0, 0, 1).applyQuaternion(o.p.head.getWorldQuaternion(new T.Quaternion())); faces[o.si] = h.addScaledVector(f, .13).add(new T.Vector3(0, -.06, 0)); }
    });
    return faces;
  }

  /* per-frame cabin state */
  function cabin(E, camPos, ty) {
    E.only('cabin');
    const t = E.t, tb = t - bangT(), on = tb > 0;
    // hide seats between the camera and our passenger so nothing blocks the view
    const head = new T.Vector3(PX, ty == null ? .9 : ty, PZ);
    layoutSeats(s => { if (camPos.z <= PZ + .3) return false; if (s.z <= PZ + .25 || s.z > camPos.z + .2) return false; const u = (s.z - PZ) / (camPos.z - PZ), lx = E.lp(head.x, camPos.x, u); return Math.abs(s.x - lx) < .62; });
    // light: warm cabin, then a flicker, then cold and dim with red emergency light
    const fl = on && tb < 1.4 ? (Math.sin(tb * 47) > .2 ? 1 : .25) : 1, cold = E.ss(0, 3, tb) * .6 + E.cl(E.beat - 2, 0, 4) * .1;
    S.coveMat.emissive.copy(new T.Color(0xffe6c4).lerp(new T.Color(0x9fc4ff), E.ss(0, 2, tb))); S.coveMat.emissiveIntensity = (on ? .55 : .9) * fl;
    S.lampMat.emissiveIntensity = (on ? .25 : .55) * fl;
    S.warm.forEach(l => { l.intensity = (on ? .22 : .5) * fl; l.color.set(on ? 0xbcd2ff : 0xffe2b8); });
    S.hemi.intensity = (on ? .36 - cold * .12 : .5) * (on ? .85 + fl * .15 : 1); S.hemi.color.set(on ? 0xd8e4f4 : 0xfff1dc);
    S.key.intensity = on ? .45 - cold * .1 : .55;
    const red = on ? E.ss(.3, 1.2, tb) * (.85 + .15 * Math.sin(t * 6)) : 0;
    S.reds.forEach(l => l.intensity = red * .3); S.pathMat.emissiveIntensity = red * 1.3; S.exitMat.emissiveIntensity = 1.1;
    S.paneMat.color.setScalar(.85 - cold * .35);
    S.frostMat.opacity = E.ss(B(3).t0 - .5, B(3).t0 + 4, t) * .85;
    // fog: bursts at the bang, then thins to a haze
    const fogK = on ? Math.min(1, tb * 3) * (.35 + .65 * Math.exp(-tb * .45)) : 0;
    E.scene.fog.color.set(on ? 0x7d8a99 : 0x9aa3ad); E.scene.fog.near = on ? E.lp(3, .8, fogK) : 3; E.scene.fog.far = on ? E.lp(40, 14, fogK) : 40;
    S.fog.pts.visible = on; S.fog.pts.material.opacity = .085 * fogK;
    S.fog.set(s => { const flow = tb < 3 ? tb * tb * .8 : 7.2 + (tb - 3) * .4; const z = camPos.z - 1.3 - ((s[0] * 13 + flow) % 13);
      return [(s[1] - .5) * 3.5 + Math.sin(t * .7 + s[3] * 9) * .2, .25 + s[2] * 1.75 + Math.sin(t * .5 + s[0] * 7) * .1, z]; });
    // debris: magazines, cups and napkins sucked toward the rear for a couple of seconds
    S.debris.forEach(d => { const k = tb; d.m.visible = on && k < 2.6; if (!d.m.visible) return;
      const z = d.z - d.sp * k * k * .9 - k * 1.5, sw = Math.sin(k * d.ay + d.ph) * .35;
      d.m.position.set(d.x * (1 - k * .15) + sw, d.y + Math.sin(k * 3 + d.ph) * .35 + k * .25, z); d.m.rotation.set(k * d.ax + d.ph, k * d.ay, k * 4 + d.ph); });
    const faces = others(E); masks(E, faces);
    return { tb };
  }
  function breath(E, rate, show) {
    const head = new T.Vector3(); S.p.head.getWorldPosition(head); S.breath.pts.visible = !!show; const t = E.t;
    S.breath.set(s => { const per = 1 / rate, ph = ((t + s[0] * per) % per) / per; return [head.x + .1 + ph * .45 + (s[2] - .5) * ph * .2, head.y - .02 + ph * .4 + (s[3] - .5) * ph * .2, head.z + .12 + ph * .12]; }); S.breath.pts.material.opacity = .16;
  }
  function pale(E, c, f) { S.p.tint('cold', c); S.p.tint('frost', f || 0); }

  /* ================= EXTERIOR ================= */
  function buildSky(E) {
    const g = E.group('sky');
    S.skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { sunD: { value: new T.Vector3(-1, .06, -.55).normalize() }, dark: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 sunD;uniform float dark;varying vec3 p;void main(){vec3 d=normalize(p);
        vec3 c=mix(vec3(.98,.55,.3),vec3(.55,.42,.62),smoothstep(-.02,.16,d.y));c=mix(c,vec3(.07,.1,.27),smoothstep(.12,.62,d.y));
        float s=max(dot(d,sunD),0.);c+=vec3(1.,.55,.25)*pow(s,10.)*.5+vec3(1.,.8,.55)*pow(s,400.)*.9;
        c=mix(c,c*vec3(.4,.38,.6),dark);gl_FragColor=vec4(c,1.);}` });
    g.add(new T.Mesh(new T.SphereGeometry(5000, 32, 16), S.skyMat));
    { const n = 1500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = E.rnd() * .7 + .3, a = E.rnd() * 6.283, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * 4000, u * 4000, Math.sin(a) * s * 4000], i * 3); }
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(p, 3));
      S.stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: .25, fog: false, depthWrite: false })); g.add(S.stars); }
    S.xhemi = new T.HemisphereLight(0xb9b4d6, 0x5a4a52, .55); g.add(S.xhemi);
    S.sun = new T.DirectionalLight(0xffc38a, .95); S.sun.position.set(-120, 30, -70); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(S.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 300 }); S.sun.shadow.camera.updateProjectionMatrix(); g.add(S.sun); g.add(S.sun.target);
    S.rim = new T.DirectionalLight(0x8fa6ff, .35); S.rim.position.set(80, 40, 90); g.add(S.rim);
    // sea of clouds far below, lit pink and orange by the low sun, plus towering cumulus
    const cg = new T.PlaneGeometry(7000, 7000, 420, 420); cg.rotateX(-Math.PI / 2);
    { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.max(0, E.fbm3(x * .0016, z * .0016, 2, 5) + .2) * 170 + Math.max(0, E.fbm3(x * .004, z * .004, 5, 3)) * 25); } cg.computeVertexNormals(); vcolor(cg, (x, y) => { const k = E.cl(y / 170, 0, 1); return [E.lp(.52, 1, k), E.lp(.48, .9, k), E.lp(.7, .92, k)]; }); }
    S.clouds = new T.Mesh(cg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); S.clouds.position.y = -900; S.clouds.receiveShadow = false; g.add(S.clouds);
    const puff = (seed) => { const gg = new T.IcosahedronGeometry(1, 6), p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + E.fbm3(x * 2 + seed, y * 2, z * 2, 5) * .5; p.setXYZ(i, x * n, Math.max(-.15, y) * n * .8, z * n); } gg.computeVertexNormals(); return gg; };
    const cm = new T.MeshStandardMaterial({ color: 0xf6e8ee, roughness: 1 });
    S.towers = []; [[-1600, -3800, 420], [1300, -4300, 500], [-3300, -1700, 380], [300, -5600, 600]].forEach((q, i) => { const m = E.mesh(puff(i * 4.1), cm, g, q[0], -900 + q[2] * .3, q[1]); m.scale.set(q[2] * 1.4, q[2], q[2] * 1.2); m.castShadow = false; S.towers.push(m); });
    buildJet(E, g);
    S.trail = E.particles(2400, { color: 0xffffff, size: 1.6, opacity: .35 }); g.add(S.trail.pts);
  }
  function buildJet(E, g) {
    const jet = S.jet = new T.Group(); g.add(jet);
    // fuselage: evenly spaced lathe so the livery texture maps linearly along its length
    const R = y => { if (y < 10) { const u = y / 10; return .1 + 1.9 * Math.sqrt(Math.sin(u * Math.PI / 2)); } if (y > 33) { const u = (y - 33) / 5; return 2 * Math.sqrt(Math.max(0, 1 - u * u * u * u * .98)) * (1 - u * .05); } return 2; };
    const pts = []; for (let y = 0; y <= 38.001; y += .25) pts.push(new T.Vector2(Math.max(.02, R(y)), y));
    const fg = new T.LatheGeometry(pts, 72); fg.rotateX(Math.PI / 2);
    { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z < 10) p.setY(i, p.getY(i) + Math.pow(1 - z / 10, 2) * 1.4); p.setZ(i, z - 19); } fg.computeVertexNormals(); }
    const W = 1024, H = 2048, uPx = u => u * W, vPx = v => (1 - v) * H;
    const livery = (emis) => E.canvasTex(W, H, (c) => {
      c.fillStyle = emis ? '#000' : '#eef1f5'; c.fillRect(0, 0, W, H);
      if (!emis) {
        // belly and cheatlines
        c.fillStyle = '#1d2f55'; c.fillRect(0, 0, uPx(.13), H); c.fillRect(uPx(.87), 0, uPx(.13), H);
        c.fillStyle = '#2bb3a3'; c.fillRect(uPx(.13), 0, 14, H); c.fillRect(uPx(.87) - 14, 0, 14, H);
        c.fillStyle = '#3aa0ff'; c.fillRect(uPx(.335), 0, 10, H); c.fillRect(uPx(.665) - 10, 0, 10, H);
        // panel lines
        c.strokeStyle = 'rgba(120,130,145,.35)'; c.lineWidth = 1.5; for (let v = .02; v < 1; v += .035) { c.beginPath(); c.moveTo(0, vPx(v)); c.lineTo(W, vPx(v)); c.stroke(); }
        // doors
        [[.86, .29], [.86, .71], [.13, .29], [.13, .71], [.57, .3], [.57, .7]].forEach(([v, u]) => { c.strokeStyle = 'rgba(60,70,85,.7)'; c.lineWidth = 3; rrect(c, uPx(u) - 26, vPx(v) - 24, 52, 48, 10); c.stroke(); c.fillStyle = 'rgba(40,40,50,.8)'; c.fillRect(uPx(u) - 6, vPx(v) + 4, 12, 4); });
        // airline name (fictional) along both sides
        c.save(); c.fillStyle = '#1d2f55'; c.font = 'bold 72px sans-serif'; c.textAlign = 'center';
        c.translate(uPx(.36) + 20, vPx(.62)); c.rotate(Math.PI / 2); c.fillText('AURORA', 0, 0); c.restore();
        c.save(); c.fillStyle = '#1d2f55'; c.font = 'bold 72px sans-serif'; c.textAlign = 'center';
        c.translate(uPx(.64) - 20, vPx(.62)); c.rotate(-Math.PI / 2); c.fillText('AURORA', 0, 0); c.restore();
        // cockpit windows
        c.fillStyle = '#121822'; [[.405, .968], [.455, .975], [.545, .975], [.595, .968]].forEach(([u, v]) => { rrect(c, uPx(u) - 24, vPx(v) - 12, 48, 24, 6); c.fill(); });
      }
      // passenger windows (glow in the emissive map)
      [.307, .693].forEach(u => { for (let v = .2; v < .84; v += .0132) { if (Math.abs(v - .57) < .015) continue; c.fillStyle = emis ? (E.rnd() < .85 ? '#ffd9a0' : '#4a3a28') : '#20262f'; rrect(c, uPx(u) - 14, vPx(v) - 7, 28, 14, 6); c.fill(); } });
    });
    const fm = new T.MeshStandardMaterial({ map: livery(false), emissiveMap: livery(true), emissive: 0xffffff, emissiveIntensity: .55, roughness: .38, metalness: .15 });
    E.mesh(fg, fm, jet);
    // wings with panel lines, flaps, leading edge and winglets
    const wingTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#c9ced6'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#9aa1ab'; c.fillRect(0, 0, w, 26); // leading edge (top of canvas = leading)
      c.strokeStyle = 'rgba(70,78,90,.6)'; c.lineWidth = 2; for (let x = 30; x < w; x += 60) { c.beginPath(); c.moveTo(x, h * .72); c.lineTo(x, h); c.stroke(); }
      c.beginPath(); c.moveTo(0, h * .72); c.lineTo(w, h * .72); c.stroke();
      c.strokeStyle = 'rgba(90,98,110,.3)'; for (let y = 60; y < h * .7; y += 45) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.fillStyle = 'rgba(30,30,30,.25)'; c.fillRect(w * .1, h * .3, w * .25, 8); noiseDots(c, w, h, 4000, '80,80,90', .1, 2); });
    wingTex.wrapS = wingTex.wrapT = T.RepeatWrapping; wingTex.repeat.set(1 / 16, 1 / 9.6); wingTex.offset.set(0, 1);
    const wingM = new T.MeshStandardMaterial({ map: wingTex, roughness: .45, metalness: .25, side: T.DoubleSide });
    const ws = new T.Shape(); ws.moveTo(0, 0); ws.lineTo(16, -7.4); ws.lineTo(16, -9.0); ws.lineTo(0, -6.8); ws.lineTo(0, 0);
    const wg = new T.ExtrudeGeometry(ws, { depth: .3, bevelEnabled: true, bevelThickness: .12, bevelSize: .1, bevelSegments: 3 }); wg.rotateX(Math.PI / 2);
    const winglet = new T.Shape(); winglet.moveTo(0, 0); winglet.lineTo(-1.2, 2.3); winglet.lineTo(-1.9, 2.3); winglet.lineTo(-1.6, 0);
    const wlg = new T.ExtrudeGeometry(winglet, { depth: .1, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 2 }); wlg.rotateY(-Math.PI / 2);
    const finTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#1d2f55'; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 4; k++) { c.strokeStyle = ['#2bb3a3', '#3aa0ff', '#7ee0b0', '#b48cff'][k]; c.lineWidth = 22 - k * 3; c.beginPath(); c.moveTo(0, h * (.95 - k * .07)); c.bezierCurveTo(w * .3, h * (.5 - k * .05), w * .6, h * (.75 - k * .05), w, h * (.2 - k * .03)); c.stroke(); }
      c.fillStyle = '#f2d16b'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 22 : 52; c.lineTo(w * .62 + Math.cos(a) * r, h * .42 + Math.sin(a) * r); } c.fill(); });
    finTex.repeat.set(1 / 7, 1 / 7.6); finTex.offset.set(1, 0);
    const finM = new T.MeshStandardMaterial({ map: finTex, roughness: .4, metalness: .15, side: T.DoubleSide });
    [1, -1].forEach(s => {
      const wgp = new T.Group(); wgp.position.set(s * 1.3, -1.15, 3); wgp.rotation.z = s * .09; wgp.scale.x = s; jet.add(wgp);
      E.mesh(wg, wingM, wgp, 0, 0, 0);
      const wl = E.mesh(wlg, finM, wgp, 16.05, .1, -7.4); wl.rotation.z = -.15;
      // nav light and strobe on the wingtip
      const nav = E.mesh(new T.SphereGeometry(.12, 10, 8), new T.MeshStandardMaterial({ color: 0x111111, emissive: s > 0 ? 0x22ff55 : 0xff2222, emissiveIntensity: 2 }), wgp, 16.1, 0, -7.6);
      S['nav' + s] = nav;
      // flap track fairings under the wing
      [4, 8, 12].forEach(x => { const f = E.mesh(new T.ConeGeometry(.22, 2.6, 12), E.std(0xb8bec7, { roughness: .4, metalness: .2 }), wgp, x, -.35, -x * .45 - 6.4); f.rotation.x = -Math.PI / 2; f.scale.set(1, 1, .6); });
      // engine: nacelle, intake lip, fan with blades + spinner, exhaust nozzle and plug, pylon
      const en = new T.Group(); en.position.set(5.6, -1.25, 0.6); wgp.add(en);
      const nac = new T.LatheGeometry([[.95, 0], [1.08, .4], [1.12, 1.6], [1.05, 3], [.82, 3.9], [.78, 4.0]].map(p => new T.Vector2(p[0], p[1])), 40); nac.rotateX(-Math.PI / 2);
      const nacTex = E.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#e9ecf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d2f55'; c.fillRect(0, h * .35, w, h * .3); c.fillStyle = '#2bb3a3'; c.fillRect(0, h * .3, w, 5); c.strokeStyle = 'rgba(80,90,100,.5)'; c.lineWidth = 2; for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } });
      E.mesh(nac, new T.MeshStandardMaterial({ map: nacTex, roughness: .35, metalness: .25, side: T.DoubleSide }), en, 0, 0, 0);
      const lip = E.mesh(new T.TorusGeometry(1.0, .1, 12, 40), E.std(0xb9c0c9, { metalness: .85, roughness: .2 }), en, 0, 0, 0);
      const fanTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#15181d'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); for (let i = 0; i < 22; i++) { c.rotate(Math.PI * 2 / 22); c.fillStyle = '#4b525c'; c.beginPath(); c.moveTo(10, -4); c.quadraticCurveTo(70, -30, 124, -18); c.lineTo(124, 4); c.quadraticCurveTo(70, -6, 10, 6); c.fill(); } });
      const fan = E.mesh(new T.CircleGeometry(.98, 40), new T.MeshStandardMaterial({ map: fanTex, roughness: .5, metalness: .6 }), en, 0, 0, -.35); S['fan' + s] = fan;
      const spin = E.mesh(new T.ConeGeometry(.3, .55, 24), E.std(0xcfd4da, { metalness: .9, roughness: .2 }), en, 0, 0, -.1); spin.rotation.x = Math.PI / 2;
      const noz = new T.LatheGeometry([[.8, 0], [.7, .9], [.55, 1.5]].map(p => new T.Vector2(p[0], p[1])), 32); noz.rotateX(-Math.PI / 2);
      E.mesh(noz, E.std(0x5b6068, { metalness: .8, roughness: .35, side: T.DoubleSide }), en, 0, 0, -4);
      const plug = E.mesh(new T.ConeGeometry(.35, 1.4, 24), E.std(0x3b3f45, { metalness: .7, roughness: .4 }), en, 0, 0, -5.9); plug.rotation.x = -Math.PI / 2;
      E.mesh(new T.RoundedBoxGeometry(.35, 1.1, 4.2, 2, .12), E.std(0xdfe3e8, { roughness: .4, metalness: .2 }), en, 0, .95, -2.6);
    });
    S.enginesL = [new T.Vector3(1.3 + 5.6, -1.15 - 1.25, 3 + .6 - 6.6), new T.Vector3(-(1.3 + 5.6), -1.15 - 1.25, 3 + .6 - 6.6)];
    // tail: fin with livery, horizontal stabilisers, APU exhaust
    const fs = new T.Shape(); fs.moveTo(0, 0); fs.lineTo(-4.8, 7.2); fs.lineTo(-6.6, 7.2); fs.lineTo(-7, 0);
    const fg2 = new T.ExtrudeGeometry(fs, { depth: .3, bevelEnabled: true, bevelThickness: .1, bevelSize: .08, bevelSegments: 3 }); fg2.translate(0, 0, -.15); fg2.rotateY(-Math.PI / 2);
    E.mesh(fg2, finM, jet, 0, 2.6, -11);
    const hs = new T.Shape(); hs.moveTo(0, 0); hs.lineTo(6.2, -3.4); hs.lineTo(6.2, -4.8); hs.lineTo(0, -4);
    const hg = new T.ExtrudeGeometry(hs, { depth: .16, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2 }); hg.rotateX(Math.PI / 2);
    [1, -1].forEach(s => { const h = new T.Group(); h.position.set(s * .6, 1.25, -13.2); h.rotation.z = s * .12; h.scale.x = s; jet.add(h); E.mesh(hg, wingM, h, 0, 0, 0); });
    E.mesh(new T.CylinderGeometry(.18, .22, .5, 16), E.std(0x3b3f45, { metalness: .7, roughness: .4 }), jet, 0, 1.45, -19.1).rotation.x = Math.PI / 2;
    // belly fairing, antennas and beacons
    const bf = E.mesh(new T.SphereGeometry(1, 32, 20), E.std(0xdfe3e8, { roughness: .4 }), jet, 0, -1.55, 0); bf.scale.set(1.8, .7, 6.5);
    [[0, 2.02, 6], [0, 2.02, -4], [0, -2.0, 9]].forEach(q => { const a = E.mesh(new T.BoxGeometry(.05, .4, .25), E.std(0x8a9099, { metalness: .6 }), jet, q[0], q[1] + (q[1] > 0 ? .15 : -.15), q[2]); a.rotation.x = -.4; });
    S.beacons = [[0, 2.05, 1], [0, -2.25, -2]].map(q => E.mesh(new T.SphereGeometry(.14, 10, 8), new T.MeshStandardMaterial({ color: 0x220000, emissive: 0xff2010, emissiveIntensity: 0 }), jet, ...q));
  }
  function sky(E, dark, pitch, bank, dz) {
    E.only('sky'); const t = E.t;
    E.scene.fog.color.set(0x9a7f98); E.scene.fog.near = 300; E.scene.fog.far = 6000;
    S.skyMat.uniforms.dark.value = dark; S.xhemi.intensity = .55 - dark * .2; S.sun.intensity = .95 - dark * .4; S.stars.material.opacity = .15 + dark * .5;
    S.jet.rotation.set(pitch || 0, 0, bank || 0); S.jet.position.set(0, Math.sin(t * .6) * .15, 0);
    S.sun.target.position.copy(S.jet.position); S.sun.position.set(-120, 30, -70);
    S.clouds.position.set(0, -900 + (dz || 0), -((t * 230) % 2000) + 0); S.towers.forEach((m, i) => m.position.y = -900 + m.scale.y * .3 + (dz || 0));
    [1, -1].forEach(s => S['fan' + s].rotation.z = t * 40);
    const bl = (t % 1.2) < .08 ? 3 : 0; S.beacons.forEach(b => b.material.emissiveIntensity = bl);
    S.jet.updateMatrixWorld(true);
    const eng = S.enginesL.map(v => v.clone());
    S.trail.set((s, i) => { const e = eng[i % 2], d = s[0] * 220, spread = .2 + d * .012; const v = new T.Vector3(e.x + (s[1] - .5) * spread + Math.sin(d * .05 + s[2] * 6) * spread * .3, e.y + (s[2] - .5) * spread, e.z - d - 1); return v.applyMatrix4(S.jet.matrixWorld).toArray(); });
    S.trail.pts.material.opacity = .32;
  }

  function setup(E) {
    T = E.THREE;
    buildCabin(E);
    buildSky(E);
  }

  /* ---------- shots ---------- */
  const F = (E, from, to, bi, dur) => E.ss(0, dur || 1.5, E.t - B(bi).t0);
  const cam = (E, a, b, ta, tb, u) => { E.move(a, b, ta, tb, E.ease(u), 50); };
  const TX = PX - .48; // look a little left of the passenger so they sit right of the clock panel
  const beats = [
    [ // hook: the airliner cruising at dusk, then calm in the cabin until the bang
      (E, u, s) => { sky(E, 0, 0, Math.sin(E.t * .4) * .02);
        cam(E, [30, 7, 52], [24, 6, 46], [-5, 2, 1], [-4, 2, 0], u); },
      (E, u, s) => { const cp = [E.lp(.05, .12, u), 1.38, 3.4]; const st = cabin(E, { x: cp[0], z: cp[2] }, .9);
        const tb = st.tb; if (tb < 0) me(E, 'calm', 'calm', null, 'calm'); else me(E, 'calm', 'shock', E.ss(0, .35, tb), 'shock');
        pale(E, 0, 0); breath(E, 1, false); if (tb > 0) E.shake = .45 * Math.exp(-tb * 5);
        E.look(cp[0], cp[1], cp[2], TX, .72, PZ, 50); }
    ],
    [ // instantly: air forced out of the lungs, fog, debris
      (E, u, s) => { const cp = [-.15, 1.4, 3.3]; cabin(E, { x: cp[0], z: cp[2] }, .9); me(E, 'shock', 'shock', null, 'shock'); pale(E, .05, 0); breath(E, 2.5, true);
        cam(E, cp, [-.05, 1.36, 3.0], [TX, .72, PZ], [TX + .05, .74, PZ], u); },
      (E, u, s) => { const cp = [-.28, .95, 2.7]; cabin(E, { x: cp[0], z: cp[2] }, 1.1); me(E, 'shock', 'shock', null, 'scared'); pale(E, .08, 0); breath(E, 2.5, true);
        cam(E, cp, [-.22, 1.0, 2.5], [TX - .05, 1.0, PZ], [TX, 1.0, PZ], u); }
    ],
    [ // 5 s: the masks drop
      (E, u, s) => { const cp = [.0, 1.05, 3.0]; cabin(E, { x: cp[0], z: cp[2] }, 1.1); me(E, 'shock', 'look', F(E, 0, 0, 2, .8), 'scared'); pale(E, .1, 0); breath(E, 2.2, true);
        cam(E, cp, [.05, 1.1, 2.8], [TX, 1.12, PZ], [TX, 1.08, PZ], u); },
      (E, u, s) => { const cp = [-.05, 1.62, 4.6]; cabin(E, { x: 0, z: -9 }, .9); me(E, 'look', 'look', null, 'scared'); pale(E, .12, 0); breath(E, 2.2, true);
        cam(E, cp, [-.05, 1.58, 4.2], [.1, .95, -3], [.1, .95, -3], u); },
      (E, u, s) => { const a = .1 + u * .25, cp = [-.45 - Math.sin(a) * .3, 1.3, 2.9]; cabin(E, { x: cp[0], z: cp[2] }, .9); me(E, 'look', 'look', null, 'scared'); pale(E, .14, 0); breath(E, 2, true);
        E.look(cp[0], cp[1], cp[2], TX + .1, .82, PZ, 50); }
    ],
    [ // 10 s: icy cold, frost on the windows, breath fog
      (E, u, s) => { const cp = [-.3, 1.35, 2.9]; cabin(E, { x: cp[0], z: cp[2] }, .9); me(E, 'look', 'shiver', F(E, 0, 0, 3, 1.2), 'cold'); pale(E, .3 + u * .1, .1); breath(E, 1.6, true);
        cam(E, cp, [-.2, 1.32, 2.6], [TX + .1, .8, PZ + .1], [TX + .12, .8, PZ + .1], u); },
      (E, u, s) => { const cp = [-.35, 1.72, 3.7]; cabin(E, { x: cp[0], z: cp[2] }, .9); me(E, 'shiver', 'shiver', null, 'cold'); pale(E, .42, .2); breath(E, 1.6, true);
        cam(E, cp, [-.3, 1.66, 3.4], [TX + .1, .62, PZ], [TX + .12, .64, PZ], u); }
    ],
    [ // 15 s: hypoxia creeps in, painless; the mask dangles untouched
      (E, u, s) => { const cp = [.0, 1.25, 3.1]; cabin(E, { x: cp[0], z: cp[2] }, .9); me(E, 'shiver', 'drowsy', F(E, 0, 0, 4, 1.6), 'tired'); pale(E, .5, .25); breath(E, 1.2, true);
        cam(E, cp, [.1, 1.22, 2.85], [TX, .8, PZ], [TX, .82, PZ], u); },
      (E, u, s) => { const a = -.3 + u * .25, cp = [PX + Math.sin(a) * 3.1 - .2, 1.35, PZ + Math.cos(a) * 3.1]; cabin(E, { x: cp[0], z: cp[2] }, .9); me(E, 'drowsy', 'drowsy', null, 'tired'); pale(E, .55, .3); breath(E, 1.1, true);
        E.look(cp[0], cp[1], cp[2], TX + .05, .76, PZ, 50); }
    ],
    [ // 30 s: useful consciousness running out; others masked, you are not
      (E, u, s) => { const cp = [-.2, .98, 2.7]; cabin(E, { x: cp[0], z: cp[2] }, 1.1); me(E, 'drowsy', 'drowsy', null, 'sleepy'); pale(E, .62, .35); breath(E, .9, true); E.tint = [.95, .93, 1];
        cam(E, cp, [-.15, 1.0, 2.5], [TX, .98, PZ], [TX, .96, PZ], u); },
      (E, u, s) => { const cp = [-.55, 1.6, 3.8]; cabin(E, { x: cp[0], z: cp[2] }, .9); me(E, 'drowsy', 'slump', E.ss(.3, 1.8, s) * .5, 'sleepy'); pale(E, .66, .4); breath(E, .8, true); E.tint = [.93, .9, 1];
        cam(E, cp, [-.5, 1.65, 3.4], [.05, .75, -.6], [.1, .73, -.4], u); }
    ],
    [ // 1 min +: the emergency dive, and you slumped in your seat
      (E, u, s) => { sky(E, .35 + u * .15, .22 * E.ss(0, .7, u), -.18 * E.ss(0, .7, u), u * 140);
        cam(E, [-56, 21, -50], [-49, 22, -42], [3, 2, -3], [3, 1, -1], u); },
      (E, u, s) => { const cp = [-.1, 1.35, 3.2]; cabin(E, { x: cp[0], z: cp[2] }, .85); me(E, 'drowsy', 'slump', F(E, 0, 0, 6, 1.6), 'sleepy'); S.p.face('sleepy', 0); pale(E, .75, .45); breath(E, .6, true); E.tint = [.9, .86, .98];
        E.look(cp[0], cp[1], cp[2], TX, .7, PZ, 50); E.cam.rotateZ(-.06 * E.ss(0, 1, u)); }
    ]
  ];
  return { setup, beats };
})();
