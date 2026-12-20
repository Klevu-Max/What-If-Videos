/* Jacob builds an ice rink (build format). Set: the backyard (E.buildWorld, no river). Rink 7 m x 4 m centred at (-2, 0, 4):
   x -5.5..1.5, z 2..6. Camera mostly from the +z side (house behind). Finale: the puck flies east over the fence into the neighbor's pool.
   Real reference (Backyard Boss "How to make a backyard ice rink", Iron Sleek "Cooling information", HowStuffWorks "How ice rinks work",
   Athletic Business "Understanding recreational ice refrigeration", Zamboni "How it works", Wikipedia "Ice resurfacer"): a backyard rink
   is a rectangle of boards held by wooden stakes, lined with a plastic liner that holds the water (and protects the lawn), braced from
   behind with rink brackets ("there's never enough bracing"), filled with a garden hose a few inches deep; refrigerated rinks pump a
   cold coolant (brine or glycol, which has a much lower freezing point than water) from a chiller through tubes under / in the water, so
   the water freezes even when the air is warm; a resurfacer shaves the top layer of ice off with a blade and lays down a thin layer of
   (warm) water spread by a towel, which freezes into a smooth new surface.
   Our build (real proportions): 7 x 4 m rink, 2x12 boards (0.29 m tall, 40 mm thick) in 2.33 m / 2 m lengths, 0.6 m stakes, white
   poly liner, water 0.12 m deep, triangular wood brackets every ~1.2 m, chiller 1.0 x 0.7 x 0.9 m with a top fan, two black supply /
   return hoses to a header pipe, 8 loops of 25 mm white tubing, push resurfacer cart 0.9 m wide (blade, tank, spray pipe, towel).
   STAGE CHAIN (one visible change each):
     0 garden hose sprays the lawn                      -> mud; he runs, jumps on and slides face first into the mud
     1 + wooden boards in a rectangle, staked down
     2   filled with the hose: water runs out under the boards and soaks the grass
     3 + white plastic liner over the frame; water fills it like a shallow pool
     4   heavy water: the boards lean out, water spills over (waterfall)
     5 + rink brackets brace every board from behind (boards stand back up)
     6   sunny: the water never freezes (he steps in, splash)
     7 + chiller and tubing loops in the water: glycol pumps, the water freezes solid
     8   after one skate: scratches and bumps, he trips
     9 + push resurfacer: shaves the top, towel spreads a thin layer of water -> smooth glossy ice
    10 finale: one perfect shot, the puck flies over the fence into the neighbor's pool */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const CX = -2, CZ = 4, RX = 3.5, RZ = 2, BH = .29, WY = .12;   // rink centre, half sizes, board height, water level
  let M;
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 16), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  function mats() {
    M = { board: K.real('wood', 0xc9a06a, { repeat: [3, .4], dirt: .2 }), stake: K.real('wood', 0x9a7652, { dirt: .4 }), brk: K.real('wood', 0xb08a5a, { dirt: .3 }), liner: K.real('plastic', 0xa3adb3, { repeat: [6, 3] }),
      steel: K.real('metal', 0xb9bfc6, { dirt: .1 }), grey: K.real('paint', 0x8a9098), dark: K.real('plastic', 0x2a2d32), hose: K.real('rubber', 0x2f7a3a), black: K.real('rubber', 0x1c1d20), tubeW: K.real('plastic', 0xe8ecef),
      blue: K.real('paint', 0x2f6fb0), red: K.real('paint', 0xc0392b), puck: K.real('rubber', 0x121314), stick: K.real('wood', 0xd8b07a), tape: K.real('fabric', 0x1c1d20, { repeat: [1, 6] }), towel: K.real('fabric', 0x3a6ea8, { repeat: [3, 1] }),
      water: new T.MeshStandardMaterial({ color: 0x2f8fd0, roughness: .08, metalness: .1, transparent: true, opacity: .8, envMap: K.env, envMapIntensity: .8 }),
      ice: new T.MeshStandardMaterial({ color: 0x9fb6c4, roughness: .45, metalness: .05, envMap: K.env, envMapIntensity: .25, map: E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#8eb0c6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.strokeStyle = `rgba(255,255,255,${E.R2(.1, .4)})`; c.lineWidth = E.R2(.5, 2); c.beginPath(); const x = E.R2(0, w), y = E.R2(0, h); c.moveTo(x, y); c.lineTo(x + E.R2(-40, 40), y + E.R2(-10, 10)); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(160,200,225,${E.R2(.05, .15)})`; c.beginPath(); c.arc(E.R2(0, w), E.R2(0, h), E.R2(10, 50), 0, 7); c.fill(); } }) }),
      gloss: new T.MeshStandardMaterial({ color: 0x8fb4c8, roughness: .05, metalness: .3, envMap: K.env, envMapIntensity: .7, transparent: true, opacity: .7 }),
      mud: new T.MeshStandardMaterial({ roughness: .35, transparent: true, map: E.canvasTex(256, 256, (c, w, h) => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(92,64,38,1)'); g.addColorStop(.7, 'rgba(110,80,48,.9)'); g.addColorStop(1, 'rgba(110,80,48,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(60,40,20,${E.R2(.1, .4)})`; c.beginPath(); c.arc(E.R2(30, 226), E.R2(30, 226), E.R2(2, 9), 0, 7); c.fill(); } }) }),
      wet: new T.MeshStandardMaterial({ color: 0x2f5a22, roughness: .9, transparent: true, opacity: .55 }) };
    M.scratch = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: E.canvasTex(1024, 512, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(255,255,255,${E.R2(.35, .8)})`; c.lineWidth = E.R2(1, 3); c.beginPath(); const x = E.R2(0, w), y = E.R2(0, h), a = E.R2(-.4, .4), L = E.R2(40, 200); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2 + E.R2(-15, 15), x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke(); }
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(200,220,235,${E.R2(.3, .6)})`; c.beginPath(); c.ellipse(E.R2(0, w), E.R2(0, h), E.R2(6, 20), E.R2(4, 10), E.R2(0, 3), 0, 7); c.fill(); } }) });
  }
  /* ---------- the rink: four sides of boards (each side a group that can lean out about its bottom outer edge), stakes, liner, water, ice ---------- */
  function rink() {
    const R = S.rk = K.prop(new T.Group()); R.position.set(CX, 0, CZ);
    S.sides = []; S.boards = []; S.stakes = []; S.brackets = [];
    const sideDef = [{ n: 'front', axis: 'x', pos: RZ, len: 2 * RX, segs: 3, out: 1 }, { n: 'back', axis: 'x', pos: -RZ, len: 2 * RX, segs: 3, out: -1 }, { n: 'right', axis: 'z', pos: RX, len: 2 * RZ, segs: 2, out: 1 }, { n: 'left', axis: 'z', pos: -RX, len: 2 * RZ, segs: 2, out: -1 }];
    sideDef.forEach((sd, si) => {
      const pivot = new T.Group(); R.add(pivot); const inner = new T.Group(); pivot.add(inner);
      // pivot at the bottom outer edge of the side
      if (sd.axis === 'x') pivot.position.set(0, 0, sd.pos + sd.out * .02); else pivot.position.set(sd.pos + sd.out * .02, 0, 0);
      const seg = sd.len / sd.segs;
      for (let i = 0; i < sd.segs; i++) { const c = -sd.len / 2 + seg * (i + .5); const b = sd.axis === 'x' ? box(inner, seg - .01, BH, .04, .006, M.board, c, BH / 2, -sd.out * .02) : box(inner, .04, BH, seg - .01, .006, M.board, -sd.out * .02, BH / 2, c);
        S.boards.push({ m: b, si, i }); }
      for (let i = 0; i <= sd.segs; i++) { const c = -sd.len / 2 + seg * i; const st = sd.axis === 'x' ? box(inner, .05, .45, .05, .004, M.stake, c * .999, .2, sd.out * .03) : box(inner, .05, .45, .05, .004, M.stake, sd.out * .03, .2, c * .999); S.stakes.push(st);
        K.bolts(inner, sd.axis === 'x' ? [[c, .22, sd.out * .057], [c, .1, sd.out * .057]] : [[sd.out * .057, .22, c], [sd.out * .057, .1, c]], .006); }
      // brackets: triangle (upright against the board, base on the ground, diagonal brace), every ~1.2 m
      const nb = Math.round(sd.len / 1.2); for (let i = 0; i <= nb; i++) { const c = -sd.len / 2 + .1 + (sd.len - .2) * i / nb, g = new T.Group(); inner.add(g); S.brackets.push({ g, si, i });
        if (sd.axis === 'x') { g.position.set(c, 0, sd.out * .045); g.rotation.y = sd.out > 0 ? 0 : Math.PI; } else { g.position.set(sd.out * .045, 0, c); g.rotation.y = sd.out > 0 ? Math.PI / 2 : -Math.PI / 2; }
        box(g, .045, BH, .045, .004, M.brk, 0, BH / 2, .0225); box(g, .045, .045, .42, .004, M.brk, 0, .0225, .21); tube(g, [0, BH - .03, .04], [0, .04, .4], .02, M.brk, 8); E.mesh(new T.ConeGeometry(.02, .12, 6), M.stake, g, 0, -.04, .38).rotation.x = Math.PI;
        K.bolts(g, [[.025, BH - .05, .03], [.025, .03, .38]], .006); }
      S.sides.push({ pivot, inner, sd });
    });
    // liner: floor + walls up the inside of the boards, over the top, a little down the outside
    S.liner = new T.Group(); R.add(S.liner);
    { const fl = E.mesh(new T.PlaneGeometry(2 * RX, 2 * RZ, 20, 12), M.liner, S.liner, 0, .012, 0); fl.rotation.x = -Math.PI / 2; const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3.1) * Math.sin(p.getY(i) * 2.3) * .004); fl.geometry.computeVertexNormals();
      S.linerWalls = []; [[0, RZ - .045, 2 * RX, 0], [0, -RZ + .045, 2 * RX, Math.PI], [RX - .045, 0, 2 * RZ, Math.PI / 2], [-RX + .045, 0, 2 * RZ, -Math.PI / 2]].forEach(q => { const g = new T.Group(); g.position.set(q[0], 0, q[1]); g.rotation.y = q[3]; S.liner.add(g); S.linerWalls.push(g);
        const wl = E.mesh(new T.PlaneGeometry(q[2], BH + .01), M.liner, g, 0, BH / 2, 0); wl.material = M.liner.clone(); wl.material.side = T.DoubleSide; const top = E.mesh(new T.BoxGeometry(q[2], .006, .07), M.liner, g, 0, BH + .012, .02); const dn = E.mesh(new T.PlaneGeometry(q[2], .1), wl.material, g, 0, BH - .04, .06); }); }
    // water and ice surfaces (inside the liner), scratches, glossy resurfaced strip
    S.water = E.mesh(new T.BoxGeometry(2 * RX - .1, .01, 2 * RZ - .1), M.water, R, 0, WY, 0); S.water.castShadow = false;
    S.ice = E.mesh(new T.BoxGeometry(2 * RX - .1, .02, 2 * RZ - .1), M.ice, R, 0, WY, 0); S.ice.castShadow = false;
    S.scr = E.mesh(new T.PlaneGeometry(2 * RX - .1, 2 * RZ - .1), M.scratch, R, 0, WY + .012, 0); S.scr.rotation.x = -Math.PI / 2; S.scr.castShadow = false;
    S.gl = E.mesh(new T.PlaneGeometry(1, 2 * RZ - .1), M.gloss, R, 0, WY + .014, 0); S.gl.rotation.x = -Math.PI / 2; S.gl.castShadow = false;
    // bumps (small frozen ridges)
    S.bumps = new T.Group(); R.add(S.bumps); for (let i = 0; i < 26; i++) { const m = E.mesh(new T.SphereGeometry(E.R2(.05, .12), 12, 6, 0, 6.3, 0, 1.2), M.ice, S.bumps, E.R2(-RX + .3, RX - .3), WY - .02, E.R2(-RZ + .3, RZ - .3)); m.scale.y = .35; }
    // tubing loops in the water + header along the right (east) side
    S.loops = new T.Group(); R.add(S.loops); for (let i = 0; i < 8; i++) { const z = -RZ + .35 + i * (2 * RZ - .7) / 7; tube(S.loops, [-RX + .25, WY - .05, z], [RX - .3, WY - .05, z], .0125, M.tubeW, 10); }
    for (let i = 0; i < 4; i++) { const z0 = -RZ + .35 + i * 2 * (2 * RZ - .7) / 7, z1 = z0 + (2 * RZ - .7) / 7; const c = new T.CatmullRomCurve3([V3(-RX + .25, WY - .05, z0), V3(-RX + .12, WY - .05, (z0 + z1) / 2), V3(-RX + .25, WY - .05, z1)]); E.mesh(new T.TubeGeometry(c, 12, .0125, 8), M.tubeW, S.loops, 0, 0, 0); }
    tube(S.loops, [RX - .25, WY - .03, -RZ + .2], [RX - .25, WY - .03, RZ - .2], .035, M.dark, 16); tube(S.loops, [RX - .18, WY - .03, -RZ + .2], [RX - .18, WY - .03, RZ - .2], .035, M.dark, 16);
  }
  function props() {
    // chiller unit (east of the rink): cabinet, louvred side grille, top fan, control panel, glycol reservoir, hoses to the header
    S.ch = K.prop(new T.Group()); S.ch.position.set(CX + RX + 1.3, 0, CZ - RZ - .4); S.ch.rotation.y = -.6;
    { const c = S.ch; box(c, 1.0, .85, .7, .02, M.grey, 0, .5, 0); box(c, 1.04, .08, .74, .01, M.dark, 0, .04, 0); [-1, 1].forEach(s => box(c, .05, .06, .74, .01, M.dark, s * .44, .02, 0));
      for (let i = 0; i < 9; i++) box(c, .86, .018, .01, .004, M.dark, 0, .2 + i * .065, .356);
      const ring = E.mesh(new T.CylinderGeometry(.3, .3, .06, 40, 1, true), M.dark, c, 0, .955, 0); ring.material = M.dark; S.fan = new T.Group(); S.fan.position.set(0, .95, 0); c.add(S.fan);
      for (let i = 0; i < 4; i++) { const b = box(S.fan, .26, .008, .08, .004, M.steel, .13, 0, 0); const g = new T.Group(); g.rotation.y = i * Math.PI / 2; S.fan.add(g); g.add(b); b.rotation.x = .3; }
      E.mesh(new T.CylinderGeometry(.05, .05, .04, 16), M.dark, S.fan, 0, 0, 0); for (let i = 0; i < 6; i++) { const gr = E.mesh(new T.TorusGeometry(.05 + i * .05, .004, 4, 40), M.steel, c, 0, .99, 0); gr.rotation.x = Math.PI / 2; }
      [-1, 1].forEach(sd => { for (let i = 0; i < 9; i++) box(c, .01, .018, .5, .004, M.dark, sd * .506, .2 + i * .065, 0); }); [[-.48, -.33], [.48, -.33], [-.48, .33], [.48, .33]].forEach(q => box(c, .04, .86, .04, .006, M.dark, q[0], .5, q[1])); K.bolts(c, [[-.3, .93, .356], [.3, .93, .356], [-.3, .1, .356], [.3, .1, .356]], .008); box(c, .3, .2, .03, .01, M.dark, -.25, .72, .36); const dsp = K.decal('COLD', .16, .06, '#0e2a3a', '#7fe0ff'); dsp.position.set(-.25, .75, .377); c.add(dsp); const lb = K.decal('CHILLER', .34, .08, '#8a9098', '#ffffff'); lb.position.set(.22, .76, .357); c.add(lb);
      const tk = E.mesh(new T.CylinderGeometry(.14, .14, .45, 32), M.blue, c, .65, .3, .1); const tl = K.decal('GLYCOL', .2, .06, '#2f6fb0', '#ffffff'); tl.position.set(.65, .32, .242); c.add(tl); E.mesh(new T.CylinderGeometry(.05, .05, .05, 16), M.dark, c, .65, .55, .1);
      [[-.2, .25], [.2, .25]].forEach((q, i) => { E.mesh(new T.CylinderGeometry(.04, .04, .1, 16), M.steel, c, q[0], q[1], .37).rotation.x = Math.PI / 2; const t = K.decal(i ? 'RETURN' : 'SUPPLY', .12, .03, '#8a9098', '#1b1d20'); t.position.set(q[0], q[1] + .09, .357); c.add(t); }); }
    S.hoses = K.prop(new T.Group()); { const ch = (x) => [CX + RX + 1.3 - .3 + x * .3, .25, CZ - RZ - .4 + .3 + x * .4]; [[-.2, -.25], [.2, -.18]].forEach(q => { const a = ch(q[0]), cc = new T.CatmullRomCurve3([V3(...a), V3(a[0] - .25, .05, a[2]), V3(CX + RX + .3, .05, a[2] + .2), V3(CX + RX + .05, BH + .08, CZ + q[1] * 2), V3(CX + RX + q[1] + .0, WY - .03, CZ + q[1] * 2)]);
      E.mesh(new T.TubeGeometry(cc, 40, .03, 10), M.black, S.hoses, 0, 0, 0); }); }
    // resurfacer push cart: frame, water tank, handle, front blade + snow box, spray pipe, towel dragged behind
    S.cart = K.prop(new T.Group()); { const c = S.cart; box(c, .7, .28, .9, .02, M.red, 0, .3, 0); box(c, .72, .04, .92, .01, M.dark, 0, .16, 0); const tk = E.mesh(new T.CylinderGeometry(.2, .2, .7, 32), M.steel, c, -.05, .62, 0); tk.rotation.x = Math.PI / 2;
      E.mesh(new T.CylinderGeometry(.04, .04, .05, 16), M.dark, c, -.05, .84, 0); const lb = K.decal('RESURFACER', .4, .07, '#c0392b', '#ffffff'); lb.position.set(0, .32, .452); c.add(lb);
      [-1, 1].forEach(s => { tube(c, [-.32, .4, s * .38], [-.75, 1.0, s * .3], .016, M.steel); [-.2, .2].forEach(x => { const w = E.mesh(new T.CylinderGeometry(.07, .07, .05, 24), M.black, c, x, .07, s * .47); w.rotation.x = Math.PI / 2; }); });
      tube(c, [-.75, 1.0, -.32], [-.75, 1.0, .32], .018, M.black); box(c, .06, .03, .94, .005, M.steel, .37, .05, 0); box(c, .2, .16, .9, .01, M.dark, .27, .17, 0); const sn = K.decal('BLADE', .14, .035, '#2a2d32', '#e8ecef'); sn.position.set(.375, .16, 0); sn.rotation.y = Math.PI / 2; c.add(sn);
      tube(c, [-.4, .14, -.45], [-.4, .14, .45], .015, M.steel); for (let i = 0; i < 8; i++) E.mesh(new T.SphereGeometry(.008, 6, 4), M.dark, c, -.4, .125, -.4 + i * .114); tube(c, [-.05, .45, .3], [-.4, .15, .3], .01, M.black, 8);
      S.towel = E.mesh(new T.BoxGeometry(.45, .01, .92), M.towel, c, -.66, .025, 0); S.snow = new T.Group(); c.add(S.snow); for (let i = 0; i < 12; i++) E.mesh(new T.IcosahedronGeometry(E.R2(.04, .08), 0), M.ice, S.snow, .27 + E.R2(-.06, .06), .26, E.R2(-.38, .38)); }
    // garden hose: reel by the house, hose rebuilt per frame to the nozzle, nozzle in Jacob's hand
    S.reel = K.prop(new T.Group()); S.reel.position.set(-7.5, 0, 1.0); { box(S.reel, .5, .06, .4, .01, M.dark, 0, .03, 0); [-1, 1].forEach(s => box(S.reel, .04, .55, .04, .005, M.dark, 0, .3, s * .2)); const d = E.mesh(new T.CylinderGeometry(.22, .22, .32, 32), M.hose, S.reel, 0, .45, 0); d.rotation.x = Math.PI / 2; }
    S.hose = new T.Mesh(new T.BufferGeometry(), M.hose); S.hose.castShadow = true; E.scene.add(S.hose); S.hose.visible = false;
    S.noz = K.prop(new T.Group()); { tube(S.noz, [0, 0, 0], [0, -.12, 0], .014, M.dark, 12); box(S.noz, .03, .1, .03, .006, M.black, 0, -.05, .03); E.mesh(new T.CylinderGeometry(.018, .022, .03, 12), M.steel, S.noz, 0, .015, 0); }
    // mud patch, wet-grass ring, puck, hockey stick
    S.mud = E.mesh(new T.PlaneGeometry(4.5, 3.2), M.mud, E.scene, CX, .008, CZ); S.mud.rotation.x = -Math.PI / 2; S.mud.visible = false; S.mud.castShadow = false;
    S.wet = E.mesh(new T.RingGeometry(1, 2.2, 48), M.wet, E.scene, CX, .006, CZ); S.wet.rotation.x = -Math.PI / 2; S.wet.scale.set(RX * .9, RZ * .9 / 1, 1); S.wet.visible = false; S.wet.castShadow = false;
    S.puck = K.prop(new T.Group()); E.mesh(new T.CylinderGeometry(.038, .038, .025, 24), M.puck, S.puck, 0, .0125, 0);
    S.stk = K.prop(new T.Group()); { tube(S.stk, [0, 0, 0], [0, -1.32, 0], .016, M.stick, 10); box(S.stk, .03, .03, .03, .004, M.black, 0, -.02, 0); for (let i = 0; i < 4; i++) E.mesh(new T.CylinderGeometry(.018, .018, .03, 10), M.tape, S.stk, 0, -.06 - i * .03, 0);
      const bl = box(S.stk, .3, .07, .02, .008, M.stick, .12, -1.36, 0); E.mesh(new T.BoxGeometry(.26, .055, .022), M.tape, S.stk, .13, -1.36, 0); }
    const Pp = (n, o) => { const q = E.particles(n, o); E.scene.add(q.pts); q.pts.visible = false; return q; };
    S.spray = Pp(220, { color: 0xcfeeff, size: .04, opacity: .85 }); S.mudP = Pp(120, { color: 0x5c4026, size: .07, opacity: 1 }); S.snowP = Pp(120, { color: 0xffffff, size: .05, opacity: .9 }); S.frost = Pp(160, { color: 0xffffff, size: .05, opacity: .8 }); S.spill = Pp(220, { color: 0x6fb4e0, size: .03, opacity: .8 });
    S.nb = E.person({ real: true, shirt: 0xd96a3a, pants: 0x4a5560, shoes: 0x3a2a1e, hair: 0x9a9a94, skin: 0xd8a985 }); K.outline(S.nb.root, .008); E.scene.add(S.nb.root); S.nb.root.visible = false;
  }
  function setup() { T = E.THREE; K = E.buildWorld(E, {}); mats(); rink(); props(); }

  /* ---------- rink state ----------
     st stage; o.boards 0..1 build-in (boards drop in side by side), o.liner 0..1 (unrolls along x), o.fill 0..1 water level, o.leak 0..1 (st 2),
     o.lean 0..1 boards lean out, o.brk 0..1 brackets slide in, o.loops 0..1, o.freeze 0..1 (spreads from the east), o.scr 0..1 scratches, o.bump 0..1, o.gloss 0..1 (strip from the west) */
  function setR(st, o) {
    o = o || {}; const k = v => v == null ? 1 : v; S.rk.visible = st >= 1;
    if (!S.rk.visible) return;
    const bk = k(o.boards); S.boards.forEach((b, n) => { const ki = E.cl(bk * 1.8 - n * .08, 0, 1); b.m.visible = ki > 0; b.m.position.y = BH / 2 + (1 - E.easeOutBack(ki, 1.2)) * .8; });
    S.stakes.forEach((s, n) => { const ki = E.cl(bk * 2 - 1 - n * .03, 0, 1); s.visible = ki > 0; s.scale.y = Math.max(.01, ki); });
    const ln = st >= 3 ? k(o.liner) : 0; S.liner.visible = ln > 0; S.liner.scale.set(Math.max(.01, E.smooth(ln)), 1, 1); S.liner.position.x = -RX * (1 - E.smooth(ln));
    const lean = st === 4 ? (o.lean || 0) : 0; S.sides.forEach(s => { const a = .32 * lean * (s.sd.n === 'front' ? 1 : .6); if (s.sd.axis === 'x') s.pivot.rotation.set(a * s.sd.out, 0, 0); else s.pivot.rotation.set(0, 0, -a * s.sd.out); });
    const bb = st >= 5 ? k(o.brk) : 0; S.brackets.forEach((b, n) => { const ki = E.cl(bb * 2 - n / S.brackets.length, 0, 1); b.g.visible = ki > 0; b.g.position.y = 0; b.g.scale.setScalar(Math.max(.01, E.easeOutBack(ki, 1.3))); });
    const fill = st === 2 ? (o.fill || 0) * .25 : st >= 3 ? k(o.fill) : 0; S.water.visible = fill > 0 && (st < 7 || k(o.freeze) < 1); S.water.scale.y = 1; S.water.position.y = .012 + (WY - .012) * fill;
    S.water.material.opacity = st === 2 ? .6 : .8;
    const fz = st >= 7 ? k(o.freeze) : 0; S.ice.visible = fz > 0; S.ice.scale.set(Math.max(.01, fz), 1, 1); S.ice.position.set(RX - .05 - (RX - .05) * fz, WY, 0);
    S.lpVis = st >= 7 ? k(o.loops) : 0; S.loops.visible = S.lpVis > 0; S.loops.children.forEach((c, n) => c.scale.setScalar(Math.max(.01, E.easeOutBack(E.cl(S.lpVis * 1.6 - n * .04, 0, 1), 1.2))));
    S.scr.visible = (o.scr || 0) > 0; S.scr.material.opacity = o.scr || 0; S.bumps.visible = (o.bump || 0) > 0; S.bumps.children.forEach(b => b.scale.set(1, .35 * (o.bump || 0) + .01, 1));
    const gl = o.gloss || 0; S.gl.visible = gl > 0; S.gl.scale.set(Math.max(.01, (2 * RX - .1) * gl), 1, 1); S.gl.position.x = -RX + .05 + (2 * RX - .1) * gl / 2;
    S.rk.updateMatrixWorld(true); return S;
  }
  const rW = (x, y, z) => S.rk.localToWorld(V3(x, y, z));
  /* garden hose from the reel to the nozzle; spray from the nozzle along dir */
  function hoseTo(p, dir, k) { const r = V3(-7.5, .45, 1.0), c = new T.CatmullRomCurve3([r, V3(-7.0, .03, 1.6), V3((r.x + p.x) / 2, .03, (r.z + p.z) / 2 + .4), V3(p.x - .3, .3, p.z + .1), p.clone().add(V3(0, -.12, 0))]);
    S.hose.geometry.dispose(); S.hose.geometry = new T.TubeGeometry(c, 60, .012, 8); S.hose.visible = true; S.reel.visible = true;
    S.noz.visible = true; S.noz.position.copy(p); S.noz.quaternion.setFromUnitVectors(V3(0, -1, 0), V3(-dir.x, -dir.y, -dir.z).normalize()); S.noz.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(V3(0, 0, 1), 0));
    if (k > 0) { S.spray.pts.visible = true; S.spray.set(q => { const ph = (q[0] + E.t * 1.6) % 1, v = 4.5 * (.8 + q[1] * .4), d = dir.clone().normalize(); const sx = (q[2] - .5) * .35, sz = (q[3] - .5) * .35;
      return [p.x + (d.x + sx) * v * ph, Math.max(.02, p.y + (d.y + .25) * v * ph - 4.9 * ph * ph), p.z + (d.z + sz) * v * ph]; }); } }
  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const J = (x, z, ry, pose, face) => K.jacob(x, z, ry, pose || 'stand', face || 'calm', E.t);
  function faceCam(j, d, off, dy) { const h = head(j), ry = j.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(f.z, 0, -f.x); look([h.x + f.x * d + r.x * (off || 0), h.y + (dy || .06), h.z + f.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }
  // standard cameras: WIDE = high 3/4 view of the whole rink from the front-east corner; BUILD = front, Jacob at the front edge
  const WIDE = u => E.move([CX + RX + 5.2, 3.1, CZ + 3.4], [CX + RX + 4.8, 3.0, CZ + 3.1], [CX - .4, 0, CZ - .1], [CX - .4, .05, CZ - .1], E.smooth(u), 52);
  const BUILD = u => E.move([CX + RX + 3.2, 2.2, CZ + 5.6], [CX + RX + 2.9, 2.1, CZ + 5.3], [CX + .8, .5, CZ], [CX + .8, .55, CZ], E.smooth(u), 52);
  const JB = [CX + RX + .9, CZ + RZ + .35], JBRY = .9;   // Jacob's building spot (front edge, east of centre), facing the rink / camera
  const builder = (face, act, tau, o) => { const j = J(JB[0], JB[1], JBRY, 'stand', face || 'focus'); if (act) j.act(act, tau, o || { side: 'R' }); return j; };
  /* Jacob with the hose: nozzle in his right hand, pointed at a world point */
  function hoser(x, z, ry, target, face, on) { const j = J(x, z, ry, 'stand', face || 'focus'); const f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(-f.z, 0, f.x).multiplyScalar(-1);
    const hp = V3(x + f.x * .38 + r.x * .18, 1.0, z + f.z * .38 + r.z * .18); j.reach('R', hp, { hand: 'grip', palm: [-1, 0, 0] }); j.lookAt(target, .6); hoseTo(hp, target.clone().sub(hp).normalize(), on ? 1 : 0); return j; }

  const beats = [
    [ // 0 Your friend Jacob wants to go skating in his backyard. He sprays the lawn with a garden hose. Boom, he has an ice rink. He
      (E, u, s) => { const ts = W(0, 'sprays'), on = E.t > ts - .1; S.mud.visible = true; M.mud.opacity = E.cl((E.t - ts) / 2.5, 0, 1); const tgt = V3(CX - .2, 0, CZ + Math.sin(E.t * 1.3) * 1.0);
        const j = hoser(CX + 2.8, CZ - .6, -1.36, tgt, E.t > W(0, 'Boom') ? 'proud' : 'focus', on && E.t < W(0, 'Boom') + .3);
        mv([CX + 1.0, 1.6, CZ + 4.0], [CX + 1.3, 1.55, CZ + 3.7], [CX + 1.6, .6, CZ - .3], [CX + 1.6, .6, CZ - .3], E.smooth(u), 52); },
      // runs and jumps on... and slides face first into the mud.
      (E, u, s) => { S.mud.visible = true; M.mud.opacity = 1; const tr = W(0, 'runs') - .2, tj = W(0, 'jumps') + .15, tl = tj + .5, x0 = CX + 3.6, xj = CX + 1.6, xl = CX + .4;
        let x, y = 0, j; if (E.t < tj) { j = K.walk(K.j, [x0, CZ], [xj, CZ], E.t, { start: tr, speed: 3.0, run: true, face: 'happy', faceTo: -Math.PI / 2 }); if (E.t > tj - .4) j.act("jump", E.t - tj, { land: tl - tj }); }
        else if (E.t < tl) { const v = (E.t - tj) / (tl - tj); x = E.lp(xj, xl, v); y = .5 * 4 * v * (1 - v); j = J(x, CZ, -Math.PI / 2, 'stand', 'happy'); j.root.position.y = y; j.act('jump', E.t - tj, { land: tl - tj }); }
        else { const ts = E.t - tl, sl = Math.min(1.4, 2.6 * ts - .9 * ts * ts); x = xl - Math.max(0, sl); j = J(x, CZ, -Math.PI / 2, 'fall', 'shock'); j.root.rotation.x = -Math.min(1.35, ts * 5); j.root.position.y = .12 + Math.max(0, .3 - ts) * .5;
          if (ts < 1.2) { S.mudP.pts.visible = true; S.mudP.set(q => { const a = q[0] * 6.28, tt = ts * (.6 + q[1] * .5); return [x - .5 + Math.cos(a) * .9 * tt, Math.max(.01, .05 + (1.2 + q[2] * 1.5) * tt - 4.9 * tt * tt), CZ + Math.sin(a) * .9 * tt]; }); } if (ts < .2) E.shake = .05; }
        mv([CX + 1.2, 1.4, CZ + 4.6], [CX + .6, 1.2, CZ + 4.4], [CX + 1.6, .6, CZ], [CX + .3, .4, CZ], E.smooth(u), 52); },
      // Jacob. Come on, bro.
      (E, u, s) => { S.mud.visible = true; M.mud.opacity = 1; const j = J(CX - .5, CZ + .3, .2, 'stand', 'tired'); j.act('facepalm', E.t - W(0, 'Come') + .1, { side: 'L' }); faceCam(j, 1.6, .2); }
    ],
    [ // 1 So he lays wooden boards in a big rectangle and stakes them down.
      (E, u, s) => { const tb = W(1, 'boards') - .4; setR(1, { boards: E.cl((E.t - tb) / 2.4, 0, 1) }); const st = W(1, 'stakes') + .2, sk = rW(RX + .03, .45, 0);
        const j = J(CX + RX + .48, CZ - .18, -Math.PI / 2, 'stand', 'focus'); j.act('hammer', E.t - st, { at: sk });
        mv([CX + RX + 4.6, 1.7, CZ + 3.4], [CX + RX + 4.3, 1.6, CZ + 3.1], [CX + 1.6, .3, CZ - .3], [CX + 1.6, .3, CZ - .3], E.smooth(u), 52); },
      // These are the rink boards.
      (E, u, s) => { setR(1, {}); const c = rW(-RX, .2, RZ), k = E.smooth(u); look([c.x - .7 + k * .1, .75, c.z + 1.4], [c.x + .1, .18, c.z - .1], 44); },
      // They hold everything in.
      (E, u, s) => { setR(1, {}); const j = builder('proud', 'present', E.t - W(1, 'everything'), { side: 'R' }); WIDE(u); }
    ],
    [ // 2 But the water just runs out under the boards and
      (E, u, s) => { const tw = W(2, 'water') - .4; setR(2, { fill: E.cl((E.t - tw) / 1.5, 0, 1) }); S.wet.visible = true; M.wet.opacity = .55 * E.cl((E.t - W(2, 'runs')) / 1.5, 0, 1);
        hoser(JB[0], JB[1], JBRY - .5, rW(0, 0, 0), 'focus', true); S.spill.pts.visible = E.t > W(2, 'runs') - .2; S.spill.set(q => { const ph = (q[0] + E.t * .6) % 1, side = q[1] < .5 ? 1 : -1; return [CX + (q[2] - .5) * 2 * RX, .01, CZ + side * (RZ + ph * .9)]; }); WIDE(u); },
      // soaks the grass.   (close: water seeping out under the front board)
      (E, u, s) => { setR(2, { fill: 1 }); S.wet.visible = true; M.wet.opacity = .55; const c = rW(-.6, .05, RZ); S.spill.pts.visible = true; S.spill.set(q => { const ph = (q[0] + E.t * .5) % 1; return [c.x + (q[1] - .5) * 1.6, .015, c.z + .05 + ph * .8]; });
        const k = E.smooth(u); look([c.x + .6, .55 - k * .1, c.z + 1.3], [c.x, .05, c.z + .2], 44); }
    ],
    [ // 3 So he spreads a giant white plastic sheet over the frame.
      (E, u, s) => { setR(3, { liner: E.cl((E.t - W(3, 'spreads') + .1) / 2.0, 0, 1), fill: 0 }); builder('focus', 'present', E.t - W(3, 'sheet'), { side: 'R' }); BUILD(u); },
      // This is the liner.
      (E, u, s) => { setR(3, { fill: 0 }); const c = rW(-RX + .6, .2, RZ), k = E.smooth(u); look([c.x + .5 - k * .1, .7, c.z + 1.1], [c.x, .17, c.z - .1], 44); },
      // It holds the water like a huge shallow pool.
      (E, u, s) => { const tf = W(3, 'holds') - .3; setR(3, { fill: E.cl((E.t - tf) / 2.2, 0, 1) }); hoser(JB[0], JB[1], JBRY - .5, rW(0, WY, 0), 'happy', true); WIDE(u); }
    ],
    [ // 4 But all that water is heavy, and the boards lean out.
      (E, u, s) => { const tl = W(4, 'lean') - .5, l = E.smooth(E.cl((E.t - tl) / 1.4, 0, 1)); setR(4, { lean: l }); const j = builder(l > .3 ? 'shock' : 'calm'); if (l > .3) j.act('flinch', E.t - tl - .6);
        if (l > .2) { S.spill.pts.visible = true; S.spill.set(q => { const ph = (q[0] + E.t * 1.2) % 1, x = CX + (q[1] - .5) * 2 * RX * .9; return [x, Math.max(.01, BH - .05 - ph * ph * 2.4), CZ + RZ + .12 + ph * .5]; }); }
        WIDE(u); },
      // Lowkey a waterfall.
      (E, u, s) => { setR(4, { lean: 1 }); const c = rW(0, .2, RZ + .1); S.spill.pts.visible = true; S.spill.set(q => { const ph = (q[0] + E.t * 1.2) % 1, x = c.x + (q[1] - .5) * 3; return [x, Math.max(.01, BH - .05 - ph * ph * 2.4), c.z + .05 + ph * .5]; });
        const k = E.smooth(u); look([c.x + 1.1 - k * .2, .45, c.z + 1.4], [c.x, .15, c.z], 46); }
    ],
    [ // 5 So he braces every board from behind with angled supports.
      (E, u, s) => { setR(5, { brk: E.cl((E.t - W(5, 'braces') + .1) / 2.4, 0, 1) }); builder('focus', 'point', E.t - W(5, 'behind'), { dir: [-.3, -.45, .84] }); BUILD(u); },
      // These are rink brackets.
      (E, u, s) => { setR(5, {}); const c = rW(RX * .3, .15, RZ + .2), k = E.smooth(u); look([c.x + .8 - k * .1, .6, c.z + .9], [c.x, .14, c.z], 44); }
    ],
    [ // 6 But it's sunny out. The water never freezes.
      (E, u, s) => { setR(6, {}); const ts = W(6, 'never') - .3, j = J(CX + RX - 1.0, CZ - RZ - .5, 0, 'stand', E.t > ts + .4 ? 'shock' : 'calm'); const sp = E.t - ts;
        if (sp > 0) { j.legReach('R', rW(RX - 1.12, WY - .03 + Math.max(0, .25 - sp) * .8, -RZ + .3)); if (sp < 1.5) { S.spray.pts.visible = true; const p = rW(RX - 1.12, WY, -RZ + .3); S.spray.set(q => { const tt = sp * (.6 + q[1] * .5), a = q[0] * 6.28; return [p.x + Math.cos(a) * .7 * tt, Math.max(WY, p.y + (1 + q[2] * 1.4) * tt - 4.9 * tt * tt), p.z + Math.sin(a) * .7 * tt]; }); } }
        const k = E.smooth(u); look([CX + RX - .6, 1.5 + k * .2, CZ + 1.4], [CX + RX - 1.0, .55, CZ - RZ - .2], 50); },
      // That's an L.
      (E, u, s) => { setR(6, {}); const j = J(CX + RX - 1.0, CZ - RZ - .5, .3, 'stand', 'tired'); j.act('facepalm', E.t - W(6, 'L') + .1, { side: 'R' }); faceCam(j, 1.6, -.2); }
    ],
    [ // 7 So he lays loops of tubing in the water and hooks them to a cold machine.
      (E, u, s) => { const tm = W(7, 'machine') - .8; setR(7, { loops: E.cl((E.t - W(7, 'loops') + .2) / 1.6, 0, 1), freeze: 0 }); const ck = E.cl((E.t - tm) / .8, 0, 1); S.ch.visible = ck > 0; S.ch.position.y = (1 - E.easeOutBack(ck, 1.2)) * 1.2; S.ch.updateMatrixWorld(true); S.hoses.visible = ck > .8;
        builder('focus', 'point', E.t - W(7, 'hooks'), { dir: [-.4, -.35, .85] }); mv([CX + RX + 3.0, 2.0, CZ + 4.2], [CX + RX + 2.7, 1.9, CZ + 3.9], [CX + RX - .2, .35, CZ - .9], [CX + RX - .2, .4, CZ - .9], E.smooth(u), 52); },
      // This is a chiller.
      (E, u, s) => { setR(7, { freeze: 0 }); S.ch.visible = S.hoses.visible = true; S.fan.rotation.y = E.t * 14; const c = S.ch.localToWorld(V3(0, .6, .2)), k = E.smooth(u); look([c.x + 1.3 - k * .15, c.y + .5, c.z + 1.5], [c.x, c.y - .05, c.z], 46); },
      // It pumps super cold glycol through the tubes, and the water freezes solid.
      (E, u, s) => { const tf = W(7, 'water', 1) - .3; setR(7, { freeze: E.smooth(E.cl((E.t - tf) / 1.4, 0, 1)) }); S.ch.visible = S.hoses.visible = true; S.fan.rotation.y = E.t * 14;
        const fz = E.cl((E.t - tf) / 1.4, 0, 1); if (fz > 0 && fz < 1) { S.frost.pts.visible = true; const fx = RX - (2 * RX) * fz; S.frost.set(q => { const ph = (q[0] + E.t) % 1; return [CX + fx + (q[1] - .5) * .4, WY + .02 + ph * .3, CZ + (q[2] - .5) * 2 * RZ]; }); }
        const j = builder(fz >= 1 ? 'happy' : 'focus'); if (fz >= 1) j.act('cheer', E.t - tf - 1.6); WIDE(u); }
    ],
    [ // 8 But after one skate, the ice is full of scratches and bumps.
      (E, u, s) => { const t0 = W(8, 'But') - .6, sk = E.cl((E.t - t0) / 3.6, 0, 1); setR(8, { scr: E.cl((E.t - W(8, 'scratches') + .5) / 1.0, 0, 1), bump: E.cl((E.t - W(8, 'bumps') + .3) / .6, 0, 1) }); S.ch.visible = S.hoses.visible = true;
        const x = CX + RX - .8 - sk * (2 * RX - 1.6), z = CZ + Math.sin(sk * 6) * .8, j = J(x, z, -Math.PI / 2 + Math.cos(sk * 6) * .5, 'walk', 'happy'); j.pose('walk', E.t * 3.2); j.root.position.y = WY + .01;
        look([x + 1.2, 1.7, CZ + 3.9], [x - .4, .5, CZ], 50); },
      // He trips. Bro thought he cooked.
      (E, u, s) => { setR(8, { scr: 1, bump: 1 }); S.ch.visible = S.hoses.visible = true; const tt = E.t - W(8, 'trips') + .2, x = CX - RX + .8 - Math.min(.5, Math.max(0, tt) * 1.2);
        const j = J(x, CZ + .2, -Math.PI / 2, tt > 0 ? 'fall' : 'walk', tt > .2 ? (E.t > W(8, 'Bro') ? 'tired' : 'pain') : 'happy'); if (tt <= 0) j.pose('walk', E.t * 3.2); else { j.root.rotation.x = -Math.min(1.35, tt * 4); }
        j.root.position.y = WY + .01 + (tt > 0 ? Math.max(0, .2 - tt) * .6 : 0); if (tt > 0 && tt < .2) E.shake = .05;
        look([x + 1.2, .9, CZ + 2.6], [x - .3, .3, CZ + .1], 48); }
    ],
    [ // 9 So he builds a cart that shaves off the top and spreads a thin layer of water with a towel.
      (E, u, s) => { const tc = W(9, 'cart') - .4, mvT = W(9, 'shaves') - .2, gx = E.cl((E.t - mvT) / 4.5, 0, 1); setR(9, { scr: 1 - gx * .5, bump: 1 - gx * .7, gloss: gx * .5 }); S.ch.visible = S.hoses.visible = true;
        const ck = E.cl((E.t - tc) / .8, 0, 1), cx = -RX + .55 + gx * (RX - .55); S.cart.visible = ck > 0; S.cart.position.copy(rW(cx, WY + .01 + (1 - E.easeOutBack(ck, 1.2)) * 1.0, 0)); S.cart.rotation.set(0, 0, 0); S.cart.updateMatrixWorld(true);
        const h = [S.cart.localToWorld(V3(-.75, 1.0, .26)), S.cart.localToWorld(V3(-.75, 1.0, -.26))], jp = S.cart.localToWorld(V3(-1.2, 0, 0)); const j = J(jp.x, jp.z, Math.PI / 2, gx > 0 ? 'walk' : 'stand', 'focus'); if (gx > 0) j.pose('walk', E.t * 3.0); j.root.position.y = WY + .01;
        j.act('grip', E.t - tc - .9, { at: h, palm: [0, -1, 0], lean: true });
        if (gx > 0 && gx < 1) { S.snowP.pts.visible = true; const p = S.cart.localToWorld(V3(.37, .05, 0)); S.snowP.set(q => { const ph = (q[0] + E.t * 2) % 1; return [p.x + .05 + ph * .1, p.y + ph * .25, p.z + (q[1] - .5) * .9]; }); }
        mv([CX + 1.0, 2.1, CZ + 5.4], [CX + 1.6, 2.0, CZ + 5.0], [CX - 1.6, .35, CZ], [CX - .6, .35, CZ], E.smooth(u), 50); },
      // This is an ice resurfacer.
      (E, u, s) => { const g = .5 + E.cl((E.t - W(9, 'This')) / 6, 0, 1) * .1; setR(9, { scr: .5, bump: .3, gloss: g }); S.ch.visible = S.hoses.visible = true; S.cart.visible = true; S.cart.position.copy(rW(-RX + .55 + g * (2 * RX - 1.1) * 1, WY + .01, 0)); S.cart.updateMatrixWorld(true);
        const c = S.cart.localToWorld(V3(-.2, .2, .45)), k = E.smooth(u); look([c.x + .4 - k * .1, c.y + .35, c.z + 1.2], [c.x, c.y - .05, c.z - .3], 44); },
      // The water freezes into a smooth new surface.
      (E, u, s) => { const g = .6 + E.cl((E.t - W(9, 'freezes') + .6) / 3.0, 0, 1) * .4; setR(9, { scr: .5 * (1 - g), bump: .3 * (1 - g), gloss: g }); S.ch.visible = S.hoses.visible = true;
        S.cart.visible = true; S.cart.position.copy(rW(Math.min(RX - .6, -RX + .55 + g * (2 * RX - 1.1)), WY + .01, 0)); const k = E.smooth(u); look([CX - 4.6 + k * .4, 1.6, CZ + 3.8], [CX - .5, .1, CZ], 50); }
    ],
    [ // 10 He takes one perfect shot... and the puck flies right into the neighbor's pool.
      (E, u, s) => { setR(10, { gloss: 1 }); S.ch.visible = S.hoses.visible = true; const P = K.POOL, ts = W(10, 'shot') - .1, jx = CX - 1.0, jz = CZ + .3, ry = Math.PI / 2;
        const j = J(jx, jz, ry, 'stand', E.t > ts ? 'proud' : 'focus'); j.root.position.y = WY + .01;
        // stick swing in his sagittal plane on his right side: top end near his right hip, angle phi from vertical (forward +)
        const tt = E.t - ts, phi = tt < -.7 ? .6 : tt < 0 ? E.lp(.6, -.1, E.smooth((tt + .7) / .7)) : E.lp(-.1, 1.1, E.smooth(Math.min(1, tt / .35)));
        const f = V3(1, 0, 0), rt = V3(0, 0, 1), top = V3(jx, WY + 1.0, jz).addScaledVector(f, .35).addScaledVector(rt, .06);
        const dir = V3(0, -1, 0).applyAxisAngle(rt, phi).normalize(); S.stk.visible = true; S.stk.position.copy(top); S.stk.quaternion.setFromUnitVectors(V3(0, -1, 0), dir);
        j.act('grip', 2, { at: [top.clone().addScaledVector(dir, .48), top.clone().addScaledVector(dir, .06)], palm: [0, 0, 1], lean: false, look: false }); j.lookAt(V3(jx + 1.5, WY, jz), .5);
        const p0 = V3(jx + 1.28, WY + .02, jz + .06), tgt = V3(P[0] - 1.5, .3, P[2] + 1), dur = 2.2, fu = E.cl((tt - .27) / dur, 0, 1); S.puck.visible = true;
        if (tt < .27) S.puck.position.copy(p0); else { S.puck.position.set(E.lp(p0.x, tgt.x, fu), E.lp(p0.y, tgt.y, fu) + 9 * 4 * fu * (1 - fu), E.lp(p0.z, tgt.z, fu)); S.puck.rotation.set(tt * 9, 0, tt * 4); }
        const land = ts + .27 + dur; if (E.t > land) { S.puck.visible = false; K.splash([tgt.x, .3, tgt.z], E.t - land, .8); }
        S.nb.root.visible = true; S.nb.root.position.set(P[0] + 1.5, 0, P[2] + 4.4); S.nb.root.rotation.y = -2.6; S.nb.pose('stand', E.t); S.nb.face(E.t > land ? 'shock' : 'calm', E.t); if (E.t > land) S.nb.act('flinch', E.t - land - .1);
        const k = E.smooth(E.cl((tt - .2) / 2.0, 0, 1)); look([E.lp(jx - .6, 12.0, k), E.lp(1.5, 6.5, k), E.lp(jz + 3.4, jz + 8, k)], [E.lp(jx + .5, P[0] - 1.5, k), E.lp(.7, .4, k), E.lp(jz, P[2] + 1, k)], E.lp(50, 54, k)); },
      // Great job, Jacob. You built an ice rink. What should he build next?
      (E, u, s) => { setR(10, { gloss: 1 }); S.ch.visible = S.hoses.visible = true; const j = J(CX + .3, CZ + .4, .3, 'wave', 'happy'); j.root.position.y = WY + .01;
        S.nb.root.visible = true; S.nb.root.position.set(K.POOL[0] - 3, 0, K.POOL[2] + 4.2); S.nb.root.rotation.y = -1.3; S.nb.pose('stand', E.t); S.nb.face('tired', E.t); S.nb.act('facepalm', E.t - W(10, 'Great') - .4);
        mv([CX + 2.4, 2.1, CZ + 5.0], [CX + 2.1, 2.0, CZ + 4.7], [CX - .1, .75, CZ], [CX - .1, .8, CZ], E.smooth(u), 52); }
    ]
  ];
  const cuts = [['runs', 'Jacob'], ['These', 'They'], ['soaks'], ['This', 'holds'], ['Lowkey'], ['These'], ["That's"], ['This', 'pumps'], ['trips'], ['This', 'freezes'], ['Great']];
  const pre = () => { K.reset(); [S.spray, S.mudP, S.snowP, S.frost, S.spill].forEach(p => p.pts.visible = false); S.hose.visible = false; S.nb.root.visible = false; S.mud.visible = false; S.wet.visible = false;
    if (S.ch) { S.ch.position.y = 0; S.ch.updateMatrixWorld(true); S.stk.visible = false; } };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setR(10, { gloss: 1 }); S.ch.visible = S.hoses.visible = true; WIDE(.5); },
    (E_, u, s) => { pre(); setR(9, { gloss: .5, scr: .5 }); S.ch.visible = S.hoses.visible = true; S.cart.visible = true; S.cart.position.copy(rW(0, WY + .01, 0)); S.cart.updateMatrixWorld(true); const c = S.cart.localToWorld(V3(0, .3, 0)); look([c.x + 1.3, c.y + .8, c.z + 1.6], [c.x, c.y, c.z], 46); },
    (E_, u, s) => { pre(); setR(7, { freeze: 1 }); S.ch.visible = S.hoses.visible = true; const c = S.ch.localToWorld(V3(0, .5, 0)); look([c.x + 1.6, c.y + .9, c.z + 2.0], [c.x, c.y, c.z], 46); },
  ];
  return { setup, beats, cuts, heroShots };
})();
