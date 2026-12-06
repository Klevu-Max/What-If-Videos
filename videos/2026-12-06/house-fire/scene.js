/* What if your house caught fire? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  const RW = 4.2, RD = 3.2, RH = 2.7; // room half-width (x), half-depth (z), height
  const FO = [-2.9, 1.0, -3.05];       // where the fire starts: the curtain by the side table
  function blobGeo(E, seed, det, sq) { const g = new T.IcosahedronGeometry(1, det || 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + E.fbm3(x * 1.4 + seed, y * 1.4, z * 1.4, 4) * .5; p.setXYZ(i, x * n, y * n * (sq || .7), z * n); }
    g.computeVertexNormals(); return g; }

  function setup(E) {
    T = E.THREE;
    /* ================= interior: living room at night ================= */
    const g = E.group('room');
    S.hemi = new T.HemisphereLight(0x6a7894, 0x2a2018, .28); g.add(S.hemi);
    S.moon = new T.DirectionalLight(0x8fa6d8, .35); S.moon.position.set(-3, 6, -10); g.add(S.moon); g.add(S.moon.target);
    S.lampL = new T.PointLight(0xffd6a0, .9, 9, 2); S.lampL.position.set(2.6, 1.7, -2.4); S.lampL.castShadow = true; S.lampL.shadow.mapSize.set(1024, 1024); g.add(S.lampL);
    S.fireL = new T.PointLight(0xff7a2a, 0, 14, 1.6); S.fireL.castShadow = true; S.fireL.shadow.mapSize.set(1024, 1024); g.add(S.fireL);
    S.fireL2 = new T.PointLight(0xff5a1a, 0, 12, 1.6); g.add(S.fireL2);

    const floorTex = E.canvasTex(512, 512, (c, w, h) => { for (let r = 0; r < 8; r++) { let x = -E.R2(0, 200); while (x < w) { const L = E.R2(140, 260), v = E.R2(-18, 18); c.fillStyle = `rgb(${150 + v},${104 + v * .8},${66 + v * .6})`; c.fillRect(x, r * 64, L, 64);
        for (let k = 0; k < 14; k++) { c.strokeStyle = `rgba(90,55,30,${E.rnd() * .25})`; c.lineWidth = 1; c.beginPath(); const yy = r * 64 + E.rnd() * 64; c.moveTo(x, yy); c.bezierCurveTo(x + L * .3, yy + E.R2(-4, 4), x + L * .7, yy + E.R2(-4, 4), x + L, yy); c.stroke(); }
        c.fillStyle = 'rgba(40,25,12,.6)'; c.fillRect(x, r * 64, 2, 64); x += L; } c.fillStyle = 'rgba(40,25,12,.6)'; c.fillRect(0, r * 64, w, 2); } });
    floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(3, 2.4);
    E.mesh(new T.PlaneGeometry(RW * 2, RD * 2), new T.MeshStandardMaterial({ map: floorTex, roughness: .55 }), g).rotation.x = -Math.PI / 2;
    const wallTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#c9b99a'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, 0, 22, h); c.fillStyle = 'rgba(120,96,70,.12)'; c.fillRect(x + 30, 0, 3, h); }
      for (let i = 0; i < 160; i++) { const x = E.rnd() * w, y = E.rnd() * h; c.fillStyle = 'rgba(150,120,90,.18)'; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 4, y); c.lineTo(x, y + 6); c.lineTo(x - 4, y); c.fill(); } });
    wallTex.wrapS = wallTex.wrapT = T.RepeatWrapping; wallTex.repeat.set(4, 1.4);
    S.wallM = new T.MeshStandardMaterial({ map: wallTex, roughness: .85 });
    const wall = (w, h, x, y, z, ry) => { const m = E.mesh(new T.PlaneGeometry(w, h), S.wallM, g, x, y, z); m.rotation.y = ry; return m; };
    // back wall with a window opening (built from 4 pieces), side walls, front wall, ceiling
    wall(6.2, RH, 1.1, RH / 2, -RD, 0); // right of the window
    wall(.6, RH, -RW + .3, RH / 2, -RD, 0); // left of the window
    wall(1.6, .8, -2.8, .4, -RD, 0); wall(1.6, .5, -2.8, RH - .25, -RD, 0); // below / above the window
    wall(RD * 2, RH, -RW, RH / 2, 0, Math.PI / 2); wall(RD * 2, RH, RW, RH / 2, 0, -Math.PI / 2); wall(RW * 2, RH, 0, RH / 2, RD, Math.PI);
    const ceil = E.mesh(new T.PlaneGeometry(RW * 2, RD * 2), E.std(0xe8e2d6, { roughness: .9 }), g, 0, RH, 0); ceil.rotation.x = Math.PI / 2;
    // baseboards and crown moulding
    const trimM = E.std(0xf2efe8, { roughness: .5 });
    [[0, -RD + .02, RW * 2, 0], [0, RD - .02, RW * 2, 0], [-RW + .02, 0, RD * 2, Math.PI / 2], [RW - .02, 0, RD * 2, Math.PI / 2]].forEach(q => {
      const b = E.mesh(new T.BoxGeometry(q[2], .14, .03), trimM, g, q[0], .07, q[1]); b.rotation.y = q[3]; const cr = E.mesh(new T.BoxGeometry(q[2], .1, .06), trimM, g, q[0], RH - .05, q[1]); cr.rotation.y = q[3]; });
    // window: frame, mullions, night view (glass with a backdrop of houses and moonlit sky)
    const winG = new T.Group(); winG.position.set(-2.8, 1.45, -RD); g.add(winG);
    [[0, .7, 1.66, .08], [0, -.7, 1.66, .1], [-.79, 0, .08, 1.46], [.79, 0, .08, 1.46], [0, 0, .04, 1.4], [0, 0, 1.6, .04]].forEach(q => E.mesh(new T.BoxGeometry(q[2], q[3], .1), trimM, winG, q[0], q[1], 0));
    E.mesh(new T.BoxGeometry(1.8, .06, .25), trimM, winG, 0, -.76, .1); // sill
    const nightTex = E.canvasTex(512, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1430'); gr.addColorStop(1, '#2a3a5e'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,255,255,${E.rnd() * .8})`; c.fillRect(E.rnd() * w, E.rnd() * h * .5, 1.5, 1.5); }
      c.fillStyle = '#e8ecf4'; c.beginPath(); c.arc(w * .75, h * .2, 22, 0, 6.283); c.fill();
      for (let i = 0; i < 6; i++) { const x = i * 90 - 20, hh = 140 + E.rnd() * 80; c.fillStyle = '#0a0d16'; c.fillRect(x, h - hh, 80, hh); c.beginPath(); c.moveTo(x - 8, h - hh); c.lineTo(x + 40, h - hh - 50); c.lineTo(x + 88, h - hh); c.fill();
        for (let k = 0; k < 3; k++) { c.fillStyle = E.rnd() < .4 ? '#f0c060' : '#1a2030'; c.fillRect(x + 12 + k * 22, h - hh + 30, 14, 18); } }
      c.fillStyle = '#0d1a10'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(E.rnd() * w, h - 130 + E.rnd() * 40, 30 + E.rnd() * 30, 0, 6.283); c.fill(); } });
    E.mesh(new T.PlaneGeometry(1.6, 1.4), new T.MeshBasicMaterial({ map: nightTex }), winG, 0, 0, -.06);
    // curtains: pleated, with a rod and rings (the left one is where the fire starts)
    const curtTex = E.canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#8c2f3a'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 24) { c.fillStyle = 'rgba(230,190,120,.25)'; c.fillRect(0, y, w, 3); } for (let i = 0; i < 2000; i++) { c.fillStyle = `rgba(0,0,0,${E.rnd() * .12})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1, 3); } });
    S.curtM = new T.MeshStandardMaterial({ map: curtTex, roughness: .9, side: T.DoubleSide });
    const curtain = (x) => { const cg = new T.PlaneGeometry(.75, 2.2, 24, 8), p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26) * .06 + Math.sin(p.getX(i) * 9 + 1) * .03); cg.computeVertexNormals(); return E.mesh(cg, S.curtM, g, x, 1.4, -RD + .14); };
    S.curtL = curtain(-3.55); S.curtR = curtain(-2.05);
    E.mesh(new T.CylinderGeometry(.02, .02, 2.2, 8), E.std(0x3a3028, { metalness: .6 }), g, -2.8, 2.52, -RD + .14).rotation.z = Math.PI / 2;
    // side table + candle (the cause)
    const tbl = new T.Group(); tbl.position.set(-2.95, 0, -2.6); g.add(tbl);
    const woodM = new T.MeshStandardMaterial({ map: floorTex.clone(), color: 0x8a6a4a, roughness: .5 });
    E.mesh(new T.RoundedBoxGeometry(.6, .05, .5, 2, .015), woodM, tbl, 0, .62, 0); [[-.25, -.2], [.25, -.2], [-.25, .2], [.25, .2]].forEach(q => E.mesh(new T.CylinderGeometry(.022, .018, .6, 8), woodM, tbl, q[0], .3, q[1]));
    E.mesh(new T.RoundedBoxGeometry(.5, .04, .4, 2, .01), woodM, tbl, 0, .2, 0);
    E.mesh(new T.CylinderGeometry(.05, .05, .18, 16), E.std(0xf4ecd8, { roughness: .6 }), tbl, -.12, .74, -.08);
    E.mesh(new T.CylinderGeometry(.09, .09, .015, 20), E.std(0xb08a3a, { metalness: .8, roughness: .3 }), tbl, -.12, .655, -.08);
    E.mesh(new T.RoundedBoxGeometry(.22, .04, .16, 2, .01), E.std(0x2a4a7a), tbl, .14, .67, .06); E.mesh(new T.RoundedBoxGeometry(.2, .03, .15, 2, .01), E.std(0xc8a04a), tbl, .14, .705, .06);
    // sofa (hero): frame, seat + back cushions, rolled arms, throw pillows, wooden legs
    const fabTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4d6478'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { c.fillStyle = `rgba(${E.rnd() < .5 ? 0 : 255},${E.rnd() < .5 ? 0 : 255},${E.rnd() < .5 ? 0 : 255},.05)`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 1); } for (let y = 0; y < h; y += 4) { c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(0, y, w, 1); } });
    fabTex.wrapS = fabTex.wrapT = T.RepeatWrapping; fabTex.repeat.set(3, 3);
    const fabM = new T.MeshStandardMaterial({ map: fabTex, roughness: .95 });
    const sofa = new T.Group(); sofa.position.set(-.4, 0, -2.55); g.add(sofa); S.sofa = sofa;
    E.mesh(new T.RoundedBoxGeometry(2.4, .32, .95, 3, .06), fabM, sofa, 0, .3, 0);
    E.mesh(new T.RoundedBoxGeometry(2.4, .65, .25, 3, .08), fabM, sofa, 0, .75, -.38);
    [-1.12, 1.12].forEach(x => { E.mesh(new T.RoundedBoxGeometry(.24, .38, .95, 3, .1), fabM, sofa, x, .6, 0); E.mesh(new T.CylinderGeometry(.14, .14, .95, 20), fabM, sofa, x, .8, 0).rotation.x = Math.PI / 2; });
    [-.5, .5].forEach(x => { E.mesh(new T.RoundedBoxGeometry(.98, .16, .78, 3, .07), fabM, sofa, x, .53, .06); E.mesh(new T.RoundedBoxGeometry(.95, .5, .2, 3, .09), fabM, sofa, x, .85, -.22).rotation.x = -.12; });
    [[-.85, 0xd9a441], [.85, 0xe8e1d0]].forEach(q => { const pl = E.mesh(blobGeo(E, q[0] * 3, 2, .9), E.std(q[1], { roughness: .9 }), sofa, q[0], .75, -.08); pl.scale.set(.22, .2, .08); pl.rotation.set(-.3, 0, q[0] > 0 ? .3 : -.3); });
    [[-1.1, .4], [1.1, .4], [-1.1, -.4], [1.1, -.4]].forEach(q => E.mesh(new T.CylinderGeometry(.03, .02, .14, 8), woodM, sofa, q[0], .07, q[1]));
    { const bl = new T.PlaneGeometry(.9, .7, 10, 8), p = bl.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 8) * .03 + Math.sin(p.getY(i) * 6) * .02); bl.computeVertexNormals();
      const bt = E.canvasTex(128, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#c8bfa8' : '#7a4a3a'; c.fillRect(0, i * 16, w, 16); } }); const b = E.mesh(bl, new T.MeshStandardMaterial({ map: bt, roughness: 1, side: T.DoubleSide }), sofa, .95, .6, .2); b.rotation.set(-1.2, 0, .2); }
    // coffee table with a mug, books, remote; rug
    const ct = new T.Group(); ct.position.set(-.4, 0, -.9); g.add(ct);
    E.mesh(new T.RoundedBoxGeometry(1.3, .06, .65, 2, .02), woodM, ct, 0, .42, 0); E.mesh(new T.RoundedBoxGeometry(1.2, .04, .55, 2, .01), woodM, ct, 0, .14, 0);
    [[-.58, -.27], [.58, -.27], [-.58, .27], [.58, .27]].forEach(q => E.mesh(new T.BoxGeometry(.05, .42, .05), woodM, ct, q[0], .21, q[1]));
    { const pts = [[0, 0], [.045, 0], [.05, .01], [.05, .11], [.045, .11], [.04, .02], [0, .02]].map(q => new T.Vector2(q[0], q[1])); E.mesh(new T.LatheGeometry(pts, 18), E.std(0xc8452c, { roughness: .4 }), ct, .3, .45, .1); E.mesh(new T.TorusGeometry(.03, .008, 6, 12, Math.PI), E.std(0xc8452c), ct, .35, .51, .1).rotation.z = -Math.PI / 2; }
    [[0x2a4a7a, 0], [0xc8a04a, .04], [0x3a6a3a, .08]].forEach(q => E.mesh(new T.RoundedBoxGeometry(.3, .04, .22, 2, .01), E.std(q[0]), ct, -.3, .47 + q[1], -.05).rotation.y = q[1] * 3);
    E.mesh(new T.RoundedBoxGeometry(.05, .02, .18, 2, .008), E.std(0x1a1a1a), ct, .05, .46, -.12).rotation.y = .4;
    const rugTex = E.canvasTex(512, 384, (c, w, h) => { c.fillStyle = '#7a3a2a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8b878'; c.lineWidth = 10; c.strokeRect(20, 20, w - 40, h - 40); c.lineWidth = 4; c.strokeRect(44, 44, w - 88, h - 88);
      for (let i = 0; i < 30; i++) { c.fillStyle = i % 2 ? '#2a3a5a' : '#d8b878'; c.beginPath(); const x = 80 + (i % 6) * 70, y = 90 + Math.floor(i / 6) * 50; c.moveTo(x, y - 18); c.lineTo(x + 18, y); c.lineTo(x, y + 18); c.lineTo(x - 18, y); c.fill(); }
      for (let i = 0; i < 6000; i++) { c.fillStyle = `rgba(0,0,0,${E.rnd() * .12})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1, 2); } });
    E.mesh(new T.PlaneGeometry(3.2, 2.2), new T.MeshStandardMaterial({ map: rugTex, roughness: 1 }), g, -.4, .006, -1.1).rotation.x = -Math.PI / 2;
    // bookshelf with books, floor lamp, TV stand, framed pictures, potted plant
    const shelf = new T.Group(); shelf.position.set(RW - .25, 0, -1.6); shelf.rotation.y = -Math.PI / 2; g.add(shelf);
    E.mesh(new T.BoxGeometry(1.2, 2, .04), woodM, shelf, 0, 1, -.16); [-.6, .6].forEach(x => E.mesh(new T.BoxGeometry(.04, 2, .36), woodM, shelf, x, 1, 0));
    for (let r = 0; r < 5; r++) { E.mesh(new T.BoxGeometry(1.2, .03, .36), woodM, shelf, 0, .05 + r * .45, 0); if (r < 4) { let x = -.56; while (x < .5) { const bw = E.R2(.03, .07), bh = E.R2(.25, .38); const b = E.mesh(new T.BoxGeometry(bw, bh, .24), E.std(E.pick([0x8a2a2a, 0x2a4a7a, 0x3a5a3a, 0xc8a04a, 0x5a3a6a, 0xd8d0c0, 0x2a2a2a]), { roughness: .8 }), shelf, x + bw / 2, .07 + r * .45 + bh / 2, 0); if (E.rnd() < .1) b.rotation.z = .2; x += bw + .005; } } }
    const lamp = new T.Group(); lamp.position.set(2.6, 0, -2.5); g.add(lamp);
    E.mesh(new T.CylinderGeometry(.18, .2, .04, 20), E.std(0x2a2a2a, { metalness: .6 }), lamp, 0, .02, 0); E.mesh(new T.CylinderGeometry(.015, .015, 1.5, 8), E.std(0x2a2a2a, { metalness: .6 }), lamp, 0, .77, 0);
    S.shadeM = new T.MeshStandardMaterial({ color: 0xf2e6cc, emissive: 0xffc880, emissiveIntensity: .45, side: T.DoubleSide, roughness: .8 });
    E.mesh(new T.CylinderGeometry(.18, .28, .32, 24, 1, true), S.shadeM, lamp, 0, 1.6, 0);
    const tv = new T.Group(); tv.position.set(-.4, 0, RD - .3); tv.rotation.y = Math.PI; g.add(tv);
    E.mesh(new T.RoundedBoxGeometry(1.8, .5, .45, 2, .03), woodM, tv, 0, .25, 0); E.mesh(new T.RoundedBoxGeometry(1.4, .8, .05, 2, .02), E.std(0x0c0c0e, { roughness: .2, metalness: .5 }), tv, 0, 1.0, -.05);
    const art = (x, y, z, ry, col) => { const fr = new T.Group(); fr.position.set(x, y, z); fr.rotation.y = ry; g.add(fr); E.mesh(new T.BoxGeometry(.62, .48, .03), E.std(0x2a1e14), fr);
      const tx = E.canvasTex(128, 96, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = col[2]; c.beginPath(); c.moveTo(0, h); c.lineTo(w * .4, h * .4); c.lineTo(w * .7, h * .7); c.lineTo(w, h * .3); c.lineTo(w, h); c.fill(); });
      E.mesh(new T.PlaneGeometry(.52, .38), new T.MeshStandardMaterial({ map: tx, roughness: .5 }), fr, 0, 0, .02); };
    art(-.9, 1.75, -RD + .03, 0, ['#e8b070', '#f4dcb0', '#5a6a4a']); art(.2, 1.75, -RD + .03, 0, ['#7a9ac8', '#d8e4f0', '#3a4a6a']); art(-RW + .03, 1.6, .5, Math.PI / 2, ['#c87050', '#f0c890', '#6a3a2a']);
    const plant = new T.Group(); plant.position.set(1.7, 0, -2.75); g.add(plant);
    { const pts = [[0, 0], [.16, 0], [.2, .38], [.22, .4], [0, .4]].map(q => new T.Vector2(q[0], q[1])); E.mesh(new T.LatheGeometry(pts, 20), E.std(0xb8653a, { roughness: .7 }), plant); }
    const leafM = E.std(0x3a7a3a, { roughness: .6, side: T.DoubleSide });
    for (let k = 0; k < 14; k++) { const lg = new T.PlaneGeometry(.12, .5, 1, 6), p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getY(i) + .25) / .5; p.setX(i, p.getX(i) * Math.sin(u * 3.14) * 1.5); p.setZ(i, -u * u * .25); } lg.translate(0, .25, 0); lg.computeVertexNormals();
      const l = E.mesh(lg, leafM, plant, 0, .38, 0); l.rotation.set(E.R2(-.8, -.2), k / 14 * 6.283, 0); }
    // door to the hallway (right wall), with panels, knob and frame
    const doorTex = E.canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#efe9dc'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,100,80,.5)'; c.lineWidth = 6; [[30, 30, 196, 190], [30, 260, 85, 220], [141, 260, 85, 220]].forEach(r => c.strokeRect(...r)); });
    S.door = new T.Group(); S.door.position.set(RW - .02, 0, 1.6); S.door.rotation.y = -Math.PI / 2; g.add(S.door);
    S.doorLeaf = new T.Group(); S.doorLeaf.position.set(-.45, 0, 0); S.door.add(S.doorLeaf);
    E.mesh(new T.BoxGeometry(.9, 2.05, .05), new T.MeshStandardMaterial({ map: doorTex, roughness: .6 }), S.doorLeaf, .45, 1.025, .03);
    E.mesh(new T.SphereGeometry(.035, 12, 8), E.std(0xc8a04a, { metalness: .9, roughness: .2 }), S.doorLeaf, .8, 1, .09);
    [[-.5, 1.05, .08, 2.1], [.5, 1.05, .08, 2.1], [0, 2.12, 1.08, .08]].forEach(q => E.mesh(new T.BoxGeometry(q[2], q[3], .08), trimM, S.door, q[0], q[1], .03));
    E.mesh(new T.PlaneGeometry(.9, 2.05), new T.MeshBasicMaterial({ color: 0x0a0c12 }), S.door, 0, 1.025, -.05).rotation.y = Math.PI; // dark hallway beyond
    // smoke alarm on the ceiling
    const sa = new T.Group(); sa.position.set(.6, RH - .01, -.4); g.add(sa);
    E.mesh(new T.CylinderGeometry(.11, .12, .04, 24), E.std(0xf4f4f0, { roughness: .4 }), sa, 0, -.02, 0);
    for (let k = 0; k < 6; k++) E.mesh(new T.BoxGeometry(.12, .005, .01), E.std(0xb0b0b0), sa, 0, -.041, -.05 + k * .02);
    S.ledM = new T.MeshStandardMaterial({ color: 0x300000, emissive: 0xff1a1a, emissiveIntensity: 0 }); E.mesh(new T.SphereGeometry(.012, 8, 6), S.ledM, sa, .06, -.042, .05);

    // ---- fire and smoke ----
    S.flames = E.particles(900, { color: 0xff8a2a, size: .28, opacity: .55, additive: true }); g.add(S.flames.pts);
    S.core = E.particles(400, { color: 0xffe0a0, size: .16, opacity: .7, additive: true }); g.add(S.core.pts);
    S.embers = E.particles(160, { color: 0xffb050, size: .03, opacity: .9, additive: true }); g.add(S.embers.pts);
    S.charM = E.std(0x1a1410, { roughness: 1 }); // burnt curtain look
    // smoke layer: an undulating dark ceiling of smoke whose underside descends
    S.smokeMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide,
      uniforms: { time: { value: 0 }, dens: { value: 0 }, glow: { value: 0 } },
      vertexShader: 'varying vec2 vUv;varying vec3 wp;uniform float time;void main(){vUv=uv;vec3 p=position;p.z+=sin(p.x*1.3+time*.7)*.08+sin(p.y*1.7-time*.5)*.08;wp=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: `uniform float time,dens,glow;varying vec2 vUv;varying vec3 wp;
        float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
        float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        float fb(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(q);q*=2.03;a*=.5;}return s;}
        void main(){float f=fb(wp.xz*.9+vec2(time*.12,time*.05))+fb(wp.xz*2.1-vec2(time*.2,0.))*.5;
          vec3 c=mix(vec3(.05,.045,.04),vec3(.22,.2,.19),f*.7);c+=vec3(1.,.35,.08)*glow*smoothstep(.4,1.2,f)*.6;
          gl_FragColor=vec4(c,dens*(.55+.45*smoothstep(.2,.9,f)));}` });
    S.smoke = []; for (let k = 0; k < 4; k++) { const m = new T.Mesh(new T.PlaneGeometry(RW * 2, RD * 2, 40, 30), S.smokeMat); m.rotation.x = Math.PI / 2; g.add(m); S.smoke.push(m); }
    S.puffs = E.particles(700, { color: 0x2a2624, size: .9, opacity: .35 }); g.add(S.puffs.pts);

    // the person: pyjamas, socks
    S.p = E.person({ shirt: 0x6f8fb8, pants: 0x3a4a6a, hair: 0x4a2a18, skin: 0xd9a27c, shoes: 0xe0e0e0 });
    g.add(S.p.root);
    S.cough = E.particles(30, { color: 0x6a6660, size: .08, opacity: .4 }); g.add(S.cough.pts);

    /* ================= exterior: the house engulfed ================= */
    const x = E.group('outside');
    x.add(S.hemiO = new T.HemisphereLight(0x3a4a70, 0x1a140e, .35));
    S.moonO = new T.DirectionalLight(0x8fa6d8, .35); S.moonO.position.set(-20, 30, 20); x.add(S.moonO);
    S.houseFire = new T.PointLight(0xff6a20, 4, 40, 1.4); S.houseFire.position.set(0, 4, 2); x.add(S.houseFire);
    S.houseFire2 = new T.PointLight(0xff8a3a, 2.5, 30, 1.4); S.houseFire2.position.set(-3, 2, 3.5); x.add(S.houseFire2);
    S.skyO = new T.Mesh(new T.SphereGeometry(400, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p;void main(){vec3 d=normalize(p);float k=smoothstep(-.05,.5,d.y);vec3 c=mix(vec3(.28,.14,.08),vec3(.02,.03,.08),k);gl_FragColor=vec4(c,1.);}' })); x.add(S.skyO);
    S.starsO = E.particles(400, { color: 0xffffff, size: 2, opacity: .8 }); S.starsO.pts.material.sizeAttenuation = false; x.add(S.starsO.pts);
    S.starsO.set(s => { const a = s[0] * 6.283, y = .25 + s[1] * .7, r = 350, k = Math.sqrt(1 - y * y); return [Math.cos(a) * r * k, y * r, Math.sin(a) * r * k]; });
    const grassTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2e4a24'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${40 + E.rnd() * 60},${70 + E.rnd() * 60},${20 + E.rnd() * 30},.7)`; c.fillRect(E.rnd() * w, E.rnd() * h, 1, 3); } });
    grassTex.wrapS = grassTex.wrapT = T.RepeatWrapping; grassTex.repeat.set(30, 30);
    E.mesh(new T.PlaneGeometry(200, 200), new T.MeshStandardMaterial({ map: grassTex, roughness: 1 }), x).rotation.x = -Math.PI / 2;
    const roadTex = E.canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#2a2a2c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2000; i++) { c.fillStyle = `rgba(255,255,255,${E.rnd() * .08})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1, 1); } c.fillStyle = '#c8b040'; for (let xx = 0; xx < w; xx += 48) c.fillRect(xx, h / 2 - 1, 24, 2); });
    roadTex.wrapS = T.RepeatWrapping; roadTex.repeat.set(20, 1);
    E.mesh(new T.PlaneGeometry(200, 7), new T.MeshStandardMaterial({ map: roadTex, roughness: .8 }), x, 0, .01, 17).rotation.x = -Math.PI / 2;
    E.mesh(new T.BoxGeometry(200, .15, .3), E.std(0x8a8a86), x, .07, 13.4);
    E.mesh(new T.PlaneGeometry(1.4, 13), E.std(0x8a8680, { roughness: .9 }), x, 0, .015, 7).rotation.x = -Math.PI / 2; // path
    // the house: siding walls, gable roof with shingles, glowing windows, porch, chimney
    const sidingTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d8d0c0'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, y, w, 2); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, y + 2, w, 3); } });
    sidingTex.wrapS = sidingTex.wrapT = T.RepeatWrapping; sidingTex.repeat.set(4, 2);
    const shingleTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#3a3230'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let xx = (y / 16 % 2) * 12; xx < w; xx += 24) { const v = E.R2(-15, 15); c.fillStyle = `rgb(${60 + v},${52 + v},${50 + v})`; c.fillRect(xx, y, 22, 14); } });
    shingleTex.wrapS = shingleTex.wrapT = T.RepeatWrapping; shingleTex.repeat.set(5, 3);
    const house = new T.Group(); x.add(house); S.house = house;
    const sidM = new T.MeshStandardMaterial({ map: sidingTex, roughness: .8 }), charred = E.std(0x1c1612, { roughness: 1 });
    E.mesh(new T.BoxGeometry(10, 4.4, 7), sidM, house, 0, 2.2, -1);
    { const s = new T.Shape(); s.moveTo(-5.4, 0); s.lineTo(0, 2.8); s.lineTo(5.4, 0); s.closePath(); const gg = new T.ExtrudeGeometry(s, { depth: 7.8, bevelEnabled: false }); gg.translate(0, 4.4, -4.9);
      const roofM = new T.MeshStandardMaterial({ map: shingleTex, roughness: .9 }); E.mesh(gg, [charred, roofM], house); }
    E.mesh(new T.BoxGeometry(.9, 2.4, .9), new T.MeshStandardMaterial({ map: (() => { const t = E.canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#7a3a2a'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let xx = (y / 8 % 2) * 8; xx < w; xx += 16) { c.fillStyle = 'rgba(200,190,170,.5)'; c.fillRect(xx, y, 16, 1); c.fillRect(xx, y, 1, 8); } }); return t; })(), roughness: .9 }), house, 3, 6.4, -2);
    S.winMats = [];
    [[-3.2, 1.5], [3.2, 1.5], [-3.2, 3.4], [0, 3.4], [3.2, 3.4]].forEach((q, i) => { const m = new T.MeshStandardMaterial({ color: 0x331000, emissive: 0xff7a20, emissiveIntensity: 2 }); S.winMats.push(m);
      E.mesh(new T.PlaneGeometry(1.3, 1.1), m, house, q[0], q[1], 2.52); [[0, .6, 1.5, .1], [0, -.6, 1.5, .12], [-.7, 0, .1, 1.3], [.7, 0, .1, 1.3], [0, 0, .05, 1.1]].forEach(r => E.mesh(new T.BoxGeometry(r[2], r[3], .08), E.std(0xf0ece4), house, q[0] + r[0], q[1] + r[1], 2.55)); });
    E.mesh(new T.BoxGeometry(1.1, 2.1, .1), E.std(0x6a2a20), house, 0, 1.05, 2.52);
    E.mesh(new T.BoxGeometry(4, .15, 2), E.std(0x8a7a66), house, 0, .4, 3.5); [-1.8, 1.8].forEach(xx => E.mesh(new T.CylinderGeometry(.08, .08, 2.4, 10), E.std(0xf0ece4), house, xx, 1.6, 4.3));
    E.mesh(new T.BoxGeometry(4.2, .15, 2.2), E.std(0x3a3230), house, 0, 2.85, 3.5);
    // neighbouring houses, trees, mailbox
    [[-16, -4, 0x9aa6b0], [16, -3, 0xc8b89a], [-30, -6, 0xa89a88], [30, -5, 0x8a9aa8]].forEach(q => { const hg = new T.Group(); hg.position.set(q[0], 0, q[1]); x.add(hg);
      E.mesh(new T.BoxGeometry(8, 3.6, 6), new T.MeshStandardMaterial({ map: sidingTex, color: q[2], roughness: .8 }), hg, 0, 1.8, 0);
      const s = new T.Shape(); s.moveTo(-4.3, 0); s.lineTo(0, 2.2); s.lineTo(4.3, 0); s.closePath(); const gg = new T.ExtrudeGeometry(s, { depth: 6.6, bevelEnabled: false }); gg.translate(0, 3.6, -3.3); E.mesh(gg, new T.MeshStandardMaterial({ map: shingleTex, roughness: .9 }), hg);
      [-2.2, 2.2].forEach(xx => E.mesh(new T.PlaneGeometry(1, .9), E.std(0x1a1a20, { emissive: E.rnd() < .5 ? 0xf0c060 : 0x000000, emissiveIntensity: .6 }), hg, xx, 1.8, 3.01)); });
    const trunkM = E.std(0x3a2a1e, { roughness: 1 }), folM = new T.MeshStandardMaterial({ map: grassTex, color: 0x5a7a4a, roughness: 1 });
    [[-8, 6], [9, 7], [-11, -9], [12, -10], [-22, 8], [24, 9]].forEach((q, i) => { E.mesh(new T.CylinderGeometry(.18, .28, 3, 8), trunkM, x, q[0], 1.5, q[1]);
      for (let k = 0; k < 5; k++) { const b = E.mesh(blobGeo(E, i * 4 + k, 3, .9), folM, x, q[0] + E.R2(-1, 1), 3.6 + E.R2(0, 1.4), q[1] + E.R2(-1, 1)); b.scale.setScalar(E.R2(1.1, 1.7)); } });
    const mb = new T.Group(); mb.position.set(2.2, 0, 12.8); x.add(mb); E.mesh(new T.BoxGeometry(.1, 1.1, .1), trunkM, mb, 0, .55, 0);
    E.mesh(new T.CylinderGeometry(.2, .2, .55, 16, 1, false, 0, Math.PI), E.std(0x2a2a2a, { metalness: .5 }), mb, 0, 1.2, 0).rotation.z = Math.PI / 2; E.mesh(new T.BoxGeometry(.55, .2, .4), E.std(0x2a2a2a, { metalness: .5 }), mb, 0, 1.1, 0);
    S.outFlames = E.particles(1600, { color: 0xff7a24, size: .9, opacity: .5, additive: true }); x.add(S.outFlames.pts);
    S.outSmoke = E.particles(900, { color: 0x1e1a18, size: 3, opacity: .45 }); x.add(S.outSmoke.pts);
    S.po = E.person({ shirt: 0x6f8fb8, pants: 0x3a4a6a, hair: 0x4a2a18, skin: 0xd9a27c, shoes: 0xe0e0e0 }); x.add(S.po.root);
    // blanket around the shoulders
    { const bl = new T.CylinderGeometry(.2, .27, .55, 20, 4, true), p = bl.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setX(i, p.getX(i) * (1 + Math.sin(a * 9) * .05)); p.setZ(i, p.getZ(i) * (1 + Math.sin(a * 9) * .05)); } bl.computeVertexNormals();
      const bt = E.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#8a6a4a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(40,30,20,.4)'; c.fillRect(0, i * 16, w, 4); c.fillRect(i * 16, 0, 4, h); } });
      E.mesh(bl, new T.MeshStandardMaterial({ map: bt, side: T.DoubleSide, roughness: 1 }), S.po.spine, 0, .3, -.02); }
  }

  /* ---------- per-frame ---------- */
  const B = i => TL.beats[i];
  const FIRE = [.06, .3, .42, .55, .66, .78, 1], SMK = [0, .1, .2, .38, .45, .75, .85];
  const lv = (E, arr) => { const i = E.beat, t0 = B(i).t0, t1 = B(i).t1, u = E.ss(t0, t1, E.t), a = arr[Math.max(0, i - 1)] , b = arr[Math.min(arr.length - 1, i)]; return i === 0 ? arr[0] : E.lp(a, b, Math.min(1, u * 1.6)); };
  function room(E) {
    E.only('room'); const t = E.t, f = lv(E, FIRE), sm = lv(E, SMK);
    E.scene.fog = new T.Fog(0x14110f, 2 + (1 - sm) * 10, 6 + (1 - sm) * 26);
    S.hemi.intensity = .28 - sm * .12; S.moon.intensity = .35 * (1 - sm); S.lampL.intensity = .9 * (1 - E.ss(.3, .6, sm)); S.shadeM.emissiveIntensity = .45 * (1 - E.ss(.3, .6, sm));
    const fl = 1 + Math.sin(t * 13) * .12 + Math.sin(t * 7.7) * .1 + Math.sin(t * 23) * .06;
    const fx = FO[0] + f * .4, fz = FO[2] + .4;
    S.fireL.position.set(fx + .3, .8 + f * 1.4, fz + .5); S.fireL.intensity = (.6 + f * 4.5) * fl; S.fireL.distance = 6 + f * 10;
    S.fireL2.position.set(fx + 1.5 * f, RH - .3, fz + 1.5 * f); S.fireL2.intensity = E.ss(.5, 1, f) * 3.5 * fl;
    // flames: lick up the curtain, then roll across the ceiling as the fire grows
    const spread = .25 + f * 2.6, roll = E.ss(.55, 1, f);
    S.flames.set(s => { const per = .9 + s[3] * .6, ph = ((t + s[0] * per) % per) / per;
      if (s[2] < roll * .55) { const r = s[1] * (1.5 + roll * 4.5), a = s[3] * 3.14 * .9; return [fx + Math.cos(a) * r * 1.1, RH - .12 - ph * .25 - s[0] * .1, fz + Math.sin(a) * r * .9]; }
      if (s[2] > .92 && f > .9) { return [E.lp(-RW + .3, RW - .3, s[1]), .2 + ph * (RH - .3), E.lp(-RD + .3, RD - .3, s[3] * s[3])]; } // flashover: everything alight
      const bx = fx + (s[1] - .5) * spread, bz = fz + (s[3] - .5) * spread * .5, hgt = Math.min(RH - .1, .4 + f * 2.4) - .2; const sway = Math.sin(t * 5 + s[1] * 20) * .08 * ph;
      return [bx + sway, .5 + ph * hgt * (.7 + s[2] * .3) - (1 - f) * .3, bz]; });
    S.flames.pts.material.size = .18 + f * .3; S.flames.pts.material.opacity = .35 + f * .3;
    S.core.set(s => { const ph = ((t * 1.4 + s[0]) % 1), bx = fx + (s[1] - .5) * spread * .6, bz = fz + (s[3] - .5) * spread * .3; return [bx, .55 + ph * (.3 + f * 1.4) - (1 - f) * .3, bz]; });
    S.core.pts.material.size = .1 + f * .16;
    S.embers.set(s => { const ph = ((t * .5 + s[0]) % 1); return [fx + (s[1] - .5) * spread + Math.sin(t * 2 + s[2] * 9) * .3, .6 + ph * 2, fz + (s[3] - .5) * spread]; });
    S.curtL.material = f > .25 ? S.charM : S.curtM; S.curtL.visible = f < .7; S.curtR.material = f > .5 ? S.charM : S.curtM;
    // smoke
    const base = RH - .05 - sm * (RH - .75);
    S.smoke.forEach((m, k) => { m.position.set(0, base + k * .18, 0); m.visible = sm > .02; });
    S.smokeMat.uniforms.time.value = t; S.smokeMat.uniforms.dens.value = E.cl(sm * 2.2, 0, .92); S.smokeMat.uniforms.glow.value = f * .7;
    S.puffs.pts.visible = sm > .02; S.puffs.pts.material.opacity = .18 + sm * .3;
    S.puffs.set(s => { const ph = ((t * .08 + s[0]) % 1); return [E.lp(-RW, RW, (s[1] + ph * .2) % 1), base - .15 + s[2] * (RH - base) + Math.sin(t + s[3] * 9) * .1, E.lp(-RD, RD, s[3])]; });
    S.ledM.emissiveIntensity = E.beat >= 2 ? (Math.sin(t * 12) > 0 ? 3 : .1) : (Math.sin(t * 1.2) > .95 ? 1 : 0);
    E.tint = [1.02 + f * .08, 1 - sm * .08, 1 - f * .12];
    S.doorLeaf.rotation.y = 0; S.cough.pts.visible = false;
  }
  function person(E, pose, face, x, z, ry) { S.p.root.position.set(x, 0, z); S.p.root.rotation.set(0, ry, 0); if (pose) S.p.pose(pose, E.t); if (face) S.p.face(face, E.t); return S.p.root.position; }
  function crawl(E, x, z, ry, face) { // on hands and knees, low under the smoke
    const t = E.t, w = Math.sin(t * 4.5), P = S.p; person(E, 'stand', face, x, z, ry);
    P.root.position.y = .5; P.root.rotation.x = 1.35; P.root.rotation.order = 'YXZ';
    P.hips.position.y = .92; P.spine.rotation.x = -.15;
    P.aL.sh.rotation.set(-1.25 + w * .3, 0, -.08); P.aR.sh.rotation.set(-1.25 - w * .3, 0, .08); P.aL.el.rotation.x = -.1; P.aR.el.rotation.x = -.1;
    P.lL.hp.rotation.x = -1.45 - w * .25; P.lR.hp.rotation.x = -1.45 + w * .25; P.lL.kn.rotation.x = 1.55; P.lR.kn.rotation.x = 1.55; P.lL.an.rotation.x = .3; P.lR.an.rotation.x = .3;
    P.head.rotation.x = -.9; P.neck.rotation.x = -.3;
    return P.root.position.clone().add(new T.Vector3(Math.sin(ry) * .65, 0, Math.cos(ry) * .65));
  }
  function cough(E) { const h = new T.Vector3(); S.p.head.getWorldPosition(h); const t = E.t; S.cough.pts.visible = true;
    S.cough.set(s => { const ph = (t * .9 + s[0]) % 1; return [h.x + (s[1] - .5) * .4 * ph + .1, h.y - .05 + ph * .3, h.z + .15 + ph * .5]; }); }
  const L = (E, p, q, p2, q2, u, fov) => E.move(p, p2 || p, q, q2 || q, E.ease(u), fov || 50);

  const beats = [
    [ // hook: asleep on the sofa, a candle by the curtain
      (E, u, s) => { room(E); const c = person(E, 'lie', 'sleepy', -.25, -2.2, Math.PI / 2); S.p.root.position.y = .5; S.p.root.position.x = .9; S.p.face('sleepy', 0);
        L(E, [1.8, 1.6, .6], [-1.2, .8, -2.4], [1.5, 1.5, .3], [-1.4, .8, -2.5], u); },
      (E, u, s) => { room(E); person(E, 'lie', 'sleepy', -.25, -2.2, Math.PI / 2); S.p.root.position.y = .5; S.p.root.position.x = .9; S.p.face('sleepy', 0);
        L(E, [-1.6, 1.3, -.6], [-3, .9, -2.7], [-1.8, 1.25, -.9], [-3, 1, -2.8], u); }
    ],
    [ // 30 seconds: flame becomes a major fire, still asleep
      (E, u, s) => { room(E); person(E, 'lie', 'sleepy', -.25, -2.2, Math.PI / 2); S.p.root.position.y = .5; S.p.root.position.x = .9; S.p.face('sleepy', 0);
        L(E, [-.6, 1.5, 1.2], [-2.6, 1.3, -2.6], [-.9, 1.4, .9], [-2.7, 1.4, -2.7], u); },
      (E, u, s) => { room(E); person(E, 'lie', 'sleepy', -.25, -2.2, Math.PI / 2); S.p.root.position.y = .5; S.p.root.position.x = .9; S.p.face('sleepy', 0);
        L(E, [1.4, 1.2, .2], [-1, .7, -2.3], [1.2, 1.15, 0], [-1.1, .75, -2.3], u); }
    ],
    [ // 45 seconds: the alarm, waking in shock
      (E, u, s) => { room(E); const k = E.ss(0, 1.4, E.t - B(2).t0); person(E, null, 'shock', E.lp(.9, -.1, k), -2.2 + k * 1.1, Math.PI / 2 * (1 - k) + .2 * k);
        S.p.mix([['lie', 1 - k], ['stand', k]], E.t); S.p.root.position.y = .5 * (1 - k); S.p.face('shock', E.t);
        L(E, [1.4, 1.5, 1.3], [-.4, 1, -1.3], [1.2, 1.45, 1.1], [-.4, 1, -1.3], u); },
      (E, u, s) => { room(E); const c = person(E, 'panic', 'scared', -.1, -1.1, .2); S.p.head.rotation.x = -.5;
        L(E, [1.2, .7, 1.4], [-.1, 1.7, -1.1], [1, .7, 1.2], [-.1, 1.8, -1.1], u); }
    ],
    [ // 1 minute: total darkness from the smoke
      (E, u, s) => { room(E); person(E, 'stand', 'scared', -.1, -1.1, .9 + Math.sin(E.t) * .3); S.p.aL.sh.rotation.set(-1.4, 0, -.3); S.p.aR.sh.rotation.set(-1.2, 0, .3);
        L(E, [3, 1.4, 2.2], [-.6, 1.0, -.65], [2.8, 1.35, 2], [-.6, 1.0, -.65], u); },
      (E, u, s) => { room(E); person(E, 'walk', 'scared', -.1 + u * .5, -1.1 + u * .5, .9); S.p.pose('walk', E.t * .5, .5); S.p.aL.sh.rotation.set(-1.4, 0, -.3);
        L(E, [-2.2, 1.5, 1.6], [.2, 1.1, -.8], [-2, 1.4, 1.3], [.4, 1.1, -.6], u); }
    ],
    [ // 90 seconds: drowsy, confused, coughing
      (E, u, s) => { room(E); const k = E.ss(0, 1.4, E.t - B(4).t0); person(E, null, 'tired', .4, -.6, .9); S.p.mix([['stand', 1 - k], ['slump', k]], E.t); S.p.face('tired', E.t); cough(E);
        L(E, [3.2, 1.3, 2.4], [-.1, .9, -.13], [3, 1.25, 2.2], [-.1, .9, -.13], u); },
      (E, u, s) => { room(E); person(E, 'slump', 'pain', .4, -.6, .9); S.p.aR.sh.rotation.set(-2.2, -.4, .3); S.p.aR.el.rotation.x = -1.8; cough(E);
        L(E, [-2.4, 1.2, 2.5], [.03, .9, -.93], [-2.2, 1.15, 2.3], [.03, .9, -.93], u); }
    ],
    [ // 2 minutes: crawl low toward the door
      (E, u, s) => { room(E); const k = E.ss(B(5).t0, B(6).t0, E.t); const c = crawl(E, E.lp(.6, 2.4, k), E.lp(-.4, .9, k), 1.05, 'pain');
        L(E, [c.x - .6, 1.1, c.z + 2.9], [c.x, .3, c.z], [c.x - .5, 1.05, c.z + 2.7], [c.x, .3, c.z], u); },
      (E, u, s) => { room(E); const k = E.ss(B(5).t0, B(6).t0, E.t); const c = crawl(E, E.lp(.6, 2.4, k), E.lp(-.4, .9, k), 1.05, 'pain');
        L(E, [c.x - 2.6, 1.2, c.z + 1.2], [c.x, .3, c.z], [c.x - 2.4, 1.15, c.z + 1.1], [c.x, .3, c.z], u); }
    ],
    [ // 3 minutes: flashover behind you as you reach the door
      (E, u, s) => { room(E); const k = E.ss(B(6).t0, B(6).t1, E.t); const c = crawl(E, E.lp(2.4, 3.4, k), E.lp(.9, 1.5, k), 1.25, 'pain'); S.doorLeaf.rotation.y = -1.2 * E.ss(.3, .8, k);
        L(E, [c.x - 1.6, .8, c.z + 2.2], [c.x, .3, c.z], [c.x - 1.5, .78, c.z + 2], [c.x, .3, c.z], u); },
      (E, u, s) => { room(E); const k = E.ss(B(6).t0, B(6).t1, E.t); const c = crawl(E, E.lp(2.4, 3.4, k), E.lp(.9, 1.5, k), 1.25, 'pain'); S.doorLeaf.rotation.y = -1.2 * E.ss(.3, .8, k);
        L(E, [3.9, 1.1, 2.9], [-1, .9, -1.6], [3.8, 1.05, 2.7], [-1.2, .9, -1.8], u); }
    ],
    [ // 5 minutes: outside, the whole house engulfed
      (E, u, s) => { outside(E); const c = outP(E, 'shiver', 'scared');
        L(E, [c.x + 3.8, 1.4, c.z - .6], [c.x - 1.2, 1.7, c.z - 2.4], [c.x + 3.5, 1.4, c.z - .9], [c.x - 1.2, 1.8, c.z - 2.4], u); },
      (E, u, s) => { outside(E); const c = outP(E, 'shiver', 'cold');
        L(E, [c.x - 1.2, 1.3, c.z - 3], [c.x, 1.2, c.z], [c.x - 1, 1.25, c.z - 2.7], [c.x, 1.2, c.z], u); },
      (E, u, s) => { outside(E); const c = outP(E, 'shiver', 'tired');
        L(E, [c.x + 3, 2, c.z + 5], [0, 3, -1], [c.x + 6, 5, c.z + 13], [0, 3.5, -1], u); }
    ]
  ];
  function outside(E) {
    E.only('outside'); E.scene.fog = new T.Fog(0x1a1210, 30, 160); const t = E.t, fl = 1 + Math.sin(t * 11) * .15 + Math.sin(t * 6.3) * .12;
    S.houseFire.intensity = 4 * fl; S.houseFire2.intensity = 2.5 * fl; S.winMats.forEach((m, i) => m.emissiveIntensity = 1.6 + Math.sin(t * 9 + i) * .5);
    S.outFlames.set(s => { const per = 1 + s[3] * .6, ph = ((t + s[0] * per) % per) / per; const src = s[2];
      if (src < .55) { const xx = E.lp(-4.8, 4.8, s[1]), roofY = 4.4 + 2.8 * (1 - Math.abs(xx) / 5.4); return [xx + Math.sin(t * 3 + s[3] * 9) * .3 * ph, roofY - .3 + ph * (3 + s[3] * 2), E.lp(-4, 2, s[3]) * .8]; }
      const w = [[-3.2, 1.5], [3.2, 1.5], [-3.2, 3.4], [0, 3.4], [3.2, 3.4]][Math.floor(s[1] * 5)]; return [w[0] + (s[3] - .5) * 1.2, w[1] + ph * 2.2, 2.6 + ph * .5]; });
    S.outSmoke.set(s => { const ph = ((t * .07 + s[0]) % 1); return [(s[1] - .5) * 6 + ph * 14, 7 + ph * 30, -1 + (s[2] - .5) * 5 - ph * 4]; });
    E.tint = [1.08, .98, .9];
  }
  function outP(E, pose, face) { const P = S.po; P.root.position.set(1.2, 0, 10.5); P.root.rotation.set(0, Math.PI + .25, 0); P.pose(pose, E.t, .5); P.face(face, E.t);
    P.aL.sh.rotation.set(-1.2, .5, -.2); P.aR.sh.rotation.set(-1.2, -.5, .2); P.aL.el.rotation.x = -1.6; P.aR.el.rotation.x = -1.6; P.tint('pale', .3); return P.root.position; }
  return { setup, beats };
})();
