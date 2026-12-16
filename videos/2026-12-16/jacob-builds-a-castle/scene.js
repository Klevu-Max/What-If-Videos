/* Jacob builds a castle (build format). Set: the backyard (E.buildWorld, no river); castle centred at C = (-2, 0, 3), gate facing +z.
   Real reference (World History Encyclopedia "Illustrated glossary of castle architecture", great-castles.com "Anatomy of a castle"):
   CURTAIN WALL = the stone outer wall with a WALL-WALK on top; BATTLEMENTS = the crenellated top: solid MERLONS to hide behind, gaps
   (crenels) to look through, about chest to head high; FLANKING TOWERS = towers projecting from the corners so defenders can see along
   the face of every wall (round ones have no corners and a sloped base, the batter/talus); MOAT = a ditch around the walls, water-filled
   moats stop tunnelling under the walls; DRAWBRIDGE = a hinged bridge over the moat raised by chains; PORTCULLIS = a heavy wooden grid
   with iron-tipped bottom that drops in a slot in front of the gate. Walls of real castles are metres thick (a wall about nine feet
   thick is quoted on great-castles.com); our backyard castle keeps real proportions of the parts at a smaller overall size: wall 11 m
   square outside, 1.4 m thick, 4 m to the wall-walk, merlons 1.0 m tall x 0.95 m wide with 0.55 m crenels, towers 1.8 m radius x 5.6 m with
   a battered base, gate 2.1 m wide x 2.7 m, drawbridge 2.3 x 4.3 m oak planks with iron straps and chains, moat 2.5 m wide.
   STAGE CHAIN (one visible change each, all on the lawn at C):
     0 blanket fort over two lawn chairs + snack cooler                    -> neighbor lifts the blanket, walks off with the chips
     1 + stone curtain wall stacked course by course around the snacks, gate opening, stairs to the wall-walk
     2   neighbor lobs water balloons, Jacob on the wall-walk gets soaked
     3 + battlements (merlons + crenels) pop up along the outer edge
     4   neighbor sneaks along the foot of the wall, Jacob can't see straight down
     5 + 4 round flanking towers rise at the corners (battered base, corbels, crenellated tops)
     6   neighbor digs a tunnel at the foot of the east wall
     7 + ditch dug around (moat), filled by a hose from the neighbor's pool (pool drains)
     8   Jacob walks out of the gate and drops into the moat
     9 + drawbridge on hinges at the gate with chains up to the wall
    10   neighbor sprints across before it rises
    11 + portcullis drops in front of the gate
    12   hero: snacks safe on the wall-walk, the neighbor's pool empty */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const CX = -2, CZ = 3, HS = 5.5, TH = 1.4, WH = 4.0, GW = 2.1, GH = 2.7, TR = 1.8, TWH = 5.6, MI = 7.6, MO = 10.1, NC = 5;
  const FZ = CZ + HS;   // outer face of the gate wall
  let M;
  function Merger() { const list = []; return { add(g) { list.push(g.index ? g.toNonIndexed() : g); }, box(w, h, d, x, y, z, ry) { const g = new T.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); list.push(g.toNonIndexed()); },
    done(parent, mat) { if (!list.length) return null; list.forEach(q => { if (q.attributes.uv2) q.deleteAttribute('uv2'); }); const U = THREE.BufferGeometryUtils; const g = U && U.mergeBufferGeometries ? U.mergeBufferGeometries(list, false) : null;
      if (!g) { list.forEach(q => E.mesh(q, mat, parent, 0, 0, 0)); return null; } return E.mesh(g, mat, parent, 0, 0, 0); } }; }
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 10), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const setTube = (m, a, b) => { const v = V3(b.x - a.x, b.y - a.y, b.z - a.z), L = Math.max(.001, v.length()); m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); m.scale.set(1, L, 1); };
  function stoneTex(seed) { return E.canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#8f8678'; x.fillRect(0, 0, w, h); const rows = 8;
    for (let r = 0; r < rows; r++) { let cx = (r % 2) * -40 - 20; while (cx < w) { const bw = E.R2(70, 130), y0 = r * h / rows; const v = Math.floor(E.R2(-16, 14));
      x.fillStyle = `rgb(${172 + v},${163 + v},${146 + v})`; x.fillRect(cx + 3, y0 + 3, bw - 6, h / rows - 6);
      for (let n = 0; n < 10; n++) { x.fillStyle = `rgba(70,62,50,${E.R2(.03, .1)})`; x.fillRect(cx + E.R2(4, bw - 12), y0 + E.R2(4, h / rows - 12), E.R2(3, 10), E.R2(2, 7)); }
      x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(cx + 3, y0 + 3, bw - 6, 3); cx += bw; } }
    for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(60,70,40,${E.R2(.02, .06)})`; x.beginPath(); x.arc(E.R2(0, w), E.R2(h * .6, h), E.R2(10, 40), 0, 7); x.fill(); } }); }
  function mats() {
    const st = stoneTex(1); st.wrapS = st.wrapT = T.RepeatWrapping;
    const stone = (rx, ry) => { const t = st.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return new T.MeshStandardMaterial({ map: t, roughness: .92, bumpMap: t, bumpScale: .02 }); };
    M = { stone, wallM: stone(.28, .28), capM: stone(.5, .5), towerM: stone(3, 1.4), oak: K.real('wood', 0x6e4c2e, { repeat: [1, 3], dirt: .3 }), oakD: K.real('wood', 0x4d3420, { repeat: [1, 2] }), iron: K.real('metal', 0x3b3d40, { dirt: .3 }), rust: K.real('rust', 0x6b4a36),
      dirt: new T.MeshStandardMaterial({ roughness: 1, color: 0xffffff, transparent: true, map: E.canvasTex(512, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5c4a35'); g.addColorStop(.25, '#3f3122'); g.addColorStop(.75, '#3f3122'); g.addColorStop(1, '#5c4a35'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(20,14,8,${E.R2(.05, .2)})`; c.fillRect(E.R2(0, w), E.R2(0, h), 3, 2); } }) }),
      water: new T.MeshStandardMaterial({ color: 0x3f8fa8, roughness: .2, metalness: .1, emissive: 0x0b3f55, emissiveIntensity: .35, transparent: true, opacity: .92 }),
      blanket: new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .95, map: E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b0413a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8d9b0'; c.lineWidth = 6; for (let i = 0; i < w; i += 42) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } c.strokeStyle = '#2d3a5c'; c.lineWidth = 3; for (let i = 21; i < w; i += 42) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }) }),
      chairF: K.real('metal', 0xc9cdd2), chairW: K.real('fabric', 0x2f6f5a), cooler: K.real('plastic', 0x2f6fb0), lid: K.real('plastic', 0xeeeeea), chips: K.real('paint', 0xd8342c), rubber: K.real('rubber', 0x1c1d20), hose: K.real('rubber', 0x3f8a3a),
      balloon: [0xe84a5f, 0x4aa3e8, 0xf2c14e].map(c => new T.MeshPhysicalMaterial({ color: c, roughness: .2, clearcoat: 1, transparent: true, opacity: .9 })) };
  }
  /* ---------- curtain wall: 4 walls x NC courses (the gate wall has an arched gate) + wall-walk paving + stairs ---------- */
  function wallSlab(len, h, y0, mat) { const sh = new T.Shape(); sh.moveTo(-len / 2, 0); sh.lineTo(len / 2, 0); sh.lineTo(len / 2, h); sh.lineTo(-len / 2, h); sh.lineTo(-len / 2, 0);
    const g = new T.ExtrudeGeometry(sh, { depth: TH, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1 }); g.translate(0, y0, -TH / 2); return g; }
  function castle() {
    const c = S.castle = K.prop(new T.Group()); c.position.set(CX, 0, CZ);
    S.courses = []; const ch = WH / NC;
    for (let i = 0; i < NC; i++) { const grp = new T.Group(); c.add(grp); S.courses.push(grp); const y0 = i * ch, Y = new Merger();
      [[0, -HS + TH / 2, 0], [-HS + TH / 2, 0, Math.PI / 2], [HS - TH / 2, 0, Math.PI / 2]].forEach(q => { const g = wallSlab(2 * HS, ch, y0); g.rotateY(q[2]); g.translate(q[0], 0, q[1]); Y.add(g); });
      // gate wall: two side pieces, plus the arched head above the gate in the top courses
      const side = HS - GW / 2 - .35; [-1, 1].forEach(s => { const g = wallSlab(side, ch, y0); g.translate(s * (GW / 2 + .35 + side / 2), 0, HS - TH / 2); Y.add(g); });
      if (y0 + ch > GH) { const sh = new T.Shape(), w = GW / 2 + .35, b = Math.max(y0, 0), tp = y0 + ch; sh.moveTo(-w, b); sh.lineTo(w, b); sh.lineTo(w, tp); sh.lineTo(-w, tp); sh.lineTo(-w, b);
        if (b < GH + .55) { const hole = new T.Path(); const hb = b - .01; hole.moveTo(-GW / 2, hb); hole.lineTo(-GW / 2, Math.min(GH, tp)); hole.absarc(0, GH - .0, GW / 2, Math.PI, 0, true); hole.lineTo(GW / 2, hb); hole.lineTo(-GW / 2, hb); }
        const g = new T.ExtrudeGeometry(sh, { depth: TH, bevelEnabled: false }); g.translate(0, 0, HS - TH); Y.add(g); }
      Y.done(grp, M.wallM); }
    // gate arch: voussoir ring + jambs (dressed stone), dark passage
    const ga = S.gateArch = new T.Group(); S.courses[NC - 1].add(ga);
    for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 10; const v = box(ga, .32, .2, .2, .02, M.capM, Math.cos(a) * (GW / 2 + .14), GH + Math.sin(a) * (GW / 2 + .14), HS + .03); v.rotation.z = a - Math.PI / 2; }
    S.courses.forEach((grp, i) => { const y0 = i * ch; if (y0 < GH) [-1, 1].forEach(s => box(grp, .28, Math.min(ch, GH - y0), .2, .02, M.capM, s * (GW / 2 + .12), y0 + Math.min(ch, GH - y0) / 2, HS + .03)); });
    E.mesh(new T.BoxGeometry(GW, .05, TH), M.capM, c, 0, .02, HS - TH / 2);
    // wall-walk paving and inner edge, stairs up the inside of the back-left corner
    const wk = S.walk = new T.Group(); S.courses[NC - 1].add(wk);
    { const Y = new Merger(); [[0, -HS + TH / 2, 2 * HS, TH], [0, HS - TH / 2, 2 * HS, TH], [-HS + TH / 2, 0, TH, 2 * HS], [HS - TH / 2, 0, TH, 2 * HS]].forEach(q => Y.box(q[2] + .02, .08, q[3] + .02, q[0], WH + .04, q[1]));
      Y.done(wk, M.capM); }
    { const Y = new Merger(); for (let k = 0; k < 13; k++) Y.box(1.1, .31 * (k + 1), .32, -HS + TH + .55, .31 * (k + 1) / 2, -HS + TH + 4.6 - k * .32); Y.done(S.courses[2], M.capM); }
    // battlements (stage 3): merlons along the outer edge with copings
    S.merlons = []; const per = [];
    const lineM = (x0, z0, x1, z1, ry) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor((L + .55) / 1.5); for (let k = 0; k < n; k++) { const f = (k + .5) / n; per.push([E.lp(x0, x1, f), E.lp(z0, z1, f), ry]); } };
    const e = HS - .28; lineM(-HS + 1.2, e, -GW / 2 - .5, e, 0); lineM(GW / 2 + .5, e, HS - 1.2, e, 0); per.push([0, e, 0]); lineM(HS - 1.2, -e, -HS + 1.2, -e, 0); lineM(-e, -HS + 1.2, -e, HS - 1.2, Math.PI / 2); lineM(e, HS - 1.2, e, -HS + 1.2, Math.PI / 2);
    const order = per.map((p, i) => [Math.atan2(p[1], p[0]), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    order.forEach((idx, k) => { const p = per[idx]; const g = new T.Group(); g.position.set(p[0], WH, p[1]); g.rotation.y = p[2]; c.add(g);
      const w = p[0] === 0 && p[1] === e ? 2.9 : .95; box(g, w, 1.0, .55, .04, M.stone(.25 * w, .25), 0, .5, 0); box(g, w + .08, .1, .65, .03, M.capM, 0, 1.03, 0); g.userData.k = k / order.length; S.merlons.push(g); });
    S.merlonFront = S.merlons.filter(g => Math.abs(g.position.z - e) < .01 && Math.abs(g.position.x) > 1);
    // flanking towers (stage 5): battered round towers at the corners
    S.towers = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((q, i) => { const g = new T.Group(); g.position.set(q[0] * HS, 0, q[1] * HS); c.add(g);
      E.mesh(K.lathe([[0, 0], [TR + .35, 0], [TR + .02, 1.3], [TR, 1.5], [TR, TWH], [0, TWH]], 48), M.towerM, g, 0, 0, 0);
      E.mesh(new T.TorusGeometry(TR + .02, .07, 8, 48), M.capM, g, 0, 1.35, 0).rotation.x = Math.PI / 2;
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; box(g, .28, .4, .35, .03, M.capM, Math.cos(a) * (TR + .1), TWH - .2, Math.sin(a) * (TR + .1)).rotation.y = -a; }
      E.mesh(new T.CylinderGeometry(TR + .28, TR + .28, .25, 48), M.capM, g, 0, TWH + .1, 0);
      for (let k = 0; k < 10; k++) { const a = (k + .5) / 10 * Math.PI * 2; const m = box(g, .8, .95, .45, .04, M.stone(.2, .25), Math.cos(a) * (TR + .02), TWH + .7, Math.sin(a) * (TR + .02)); m.rotation.y = -a + Math.PI / 2; }
      [[.5, 2.6], [2.2, 3.9], [3.9, 2.4]].forEach(w => { const a = w[0] + i * 1.57; const sl = E.mesh(new T.PlaneGeometry(.16, .75), E.std(0x1b1d20, { roughness: 1 }), g, Math.cos(a) * (TR + .01), w[1], Math.sin(a) * (TR + .01)); sl.rotation.y = -a + Math.PI / 2; });
      if (i === 0) { const fl = new T.Group(); fl.position.set(0, TWH + .2, 0); g.add(fl); tube(fl, [0, 0, 0], [0, 2.4, 0], .03, M.oakD); S.flag = new T.Mesh(new T.PlaneGeometry(1.0, .6, 8, 1), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8, map: E.canvasTex(256, 160, (x, w, h) => { x.fillStyle = '#2f6fb0'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2c14e'; x.font = '900 110px Mont'; x.textAlign = 'center'; x.fillText('J', w / 2, h * .78); }) })); S.flag.position.set(.52, 2.1, 0); fl.add(S.flag); S.flagG = fl; }
      return g; });
    // drawbridge (stage 9): hinged at the gate sill, planks + iron straps + chains up to the wall
    const db = S.bridge = new T.Group(); db.position.set(0, .1, HS + .05); c.add(db); db.rotation.order = 'XYZ';
    { const Y = new Merger(); for (let k = 0; k < 9; k++) Y.box(.25, .16, 4.3, -1.0 + k * .25, 0, 2.15); Y.done(db, M.oak); const I = new Merger(); [.4, 1.6, 2.8, 4.0].forEach(z => I.box(2.32, .04, .12, 0, .1, z)); [-.9, .9].forEach(x => I.box(.1, .05, 4.3, x, .1, 2.15)); I.done(db, M.iron);
      K.bolts(db, [[-.9, .14, .4], [.9, .14, .4], [-.9, .14, 1.6], [.9, .14, 1.6], [-.9, .14, 2.8], [.9, .14, 2.8], [-.9, .14, 4.0], [.9, .14, 4.0]], .035);
      [-1, 1].forEach(s => { E.mesh(new T.CylinderGeometry(.07, .07, .3, 16), M.iron, db, s * .95, 0, .02).rotation.z = Math.PI / 2; E.mesh(new T.TorusGeometry(.08, .025, 8, 16), M.iron, db, s * .95, .12, 4.15); }); }
    S.chains = [0, 1].map(() => { const m = new T.Mesh(new T.CylinderGeometry(.035, .035, 1, 8), new T.MeshStandardMaterial({ roughness: .5, metalness: .6, envMap: K.env, map: E.canvasTex(32, 256, (x, w, h) => { x.fillStyle = '#2b2d30'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { x.fillStyle = '#6a6e73'; x.fillRect(4, y + 2, w - 8, 10); x.fillStyle = '#2b2d30'; x.fillRect(10, y + 5, w - 20, 4); } }) })); m.material.map.wrapT = T.RepeatWrapping; m.material.map.repeat.set(1, 8); E.scene.add(m); m.visible = false; return m; });
    [-1, 1].forEach(s => { E.mesh(new T.CylinderGeometry(.12, .12, .06, 16), M.iron, c, s * 1.45, WH - .5, HS + .02).rotation.x = Math.PI / 2; });
    // portcullis (stage 11): oak lattice with iron straps and spikes, in a slot inside the gate
    const pc = S.port = new T.Group(); pc.position.set(0, 0, HS - .45); c.add(pc);
    { const Y = new Merger(); for (let k = 0; k < 7; k++) Y.box(.13, 3.0, .13, -.96 + k * .32, 1.5, 0); for (let k = 0; k < 7; k++) Y.box(GW + .1, .11, .11, 0, .35 + k * .42, .08); Y.done(pc, M.oakD);
      const I = new Merger(); for (let k = 0; k < 7; k++) { I.add(new T.ConeGeometry(.06, .25, 10).translate(-.96 + k * .32, -.12, 0).rotateZ(0)); } for (let k = 0; k < 7; k++) I.box(GW + .12, .03, .14, 0, .35 + k * .42, .08); I.done(pc, M.iron);
      pc.children.forEach(m => { if (m.geometry && m.geometry.attributes.position.count && m.material === M.iron) {} }); }
    // dark passage behind the gate + wooden doors folded open
    E.mesh(new T.PlaneGeometry(GW, GH), E.std(0x1d1a16, { roughness: 1 }), c, 0, GH / 2, HS - TH + .02);
    [-1, 1].forEach(s => { const d = box(c, .08, GH - .1, GW / 2, .02, M.oak, s * (GW / 2 - .05), (GH - .1) / 2, HS - TH + .05 + GW / 4); });
  }
  function moat() {
    const m = S.moat = K.prop(new T.Group()); m.position.set(CX, 0, CZ);
    const ring = (r0, r1) => { const sh = new T.Shape(); sh.moveTo(-r1, -r1); sh.lineTo(r1, -r1); sh.lineTo(r1, r1); sh.lineTo(-r1, r1); sh.lineTo(-r1, -r1); const h = new T.Path(); h.moveTo(-r0, -r0); h.lineTo(-r0, r0); h.lineTo(r0, r0); h.lineTo(r0, -r0); h.lineTo(-r0, -r0); sh.holes.push(h); const g = new T.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); return g; };
    // ditch as 4 strips (so it can be dug progressively): dirt banks
    S.ditch = [0, 1, 2, 3].map(i => { const g = new T.Group(); g.rotation.y = -i * Math.PI / 2; m.add(g); const L = 2 * MO, w = MO - MI;
      const s = E.mesh(new T.PlaneGeometry(L, w), M.dirt, g, 0, .03, (MI + MO) / 2); s.rotation.x = -Math.PI / 2; s.material = M.dirt.clone(); s.material.map = M.dirt.map; g.userData.strip = s; return g; });
    S.water = E.mesh(ring(MI + .25, MO - .25), M.water, m, 0, .05, 0);
    S.piles = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = MO + .9; const p = E.mesh(new T.SphereGeometry(E.R2(.5, .8), 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), K.real('concrete', 0x5c4a35, { repeat: [1, 1] }), m, Math.cos(a) * r * 1.0, 0, Math.sin(a) * r); p.scale.y = .45; S.piles.push(p); }
    // hose from the neighbor's pool over the fence to the moat
    const pts = [V3(16.2, .35, -1.2), V3(14, 1.4, 0), V3(12, 2.0, 1.5), V3(10, 1.2, 3), V3(CX + MO - .6, .4, CZ + .5)];
    S.hose = K.prop(new T.Group()); E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .045, 8), M.hose, S.hose, 0, 0, 0); E.mesh(new T.CylinderGeometry(.06, .05, .2, 12), K.real('metal', 0xc0953c), S.hose, CX + MO - .55, .42, CZ + .5).rotation.z = Math.PI / 2;
  }
  function props() {
    // blanket fort: two folding lawn chairs + draped blanket + cooler with chips
    const f = S.fort = K.prop(new T.Group()); f.position.set(CX, 0, CZ + 1);
    S.chairs = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .95, 0, 0); g.rotation.y = s * Math.PI / 2; f.add(g);
      [-1, 1].forEach(k => { tube(g, [k * .28, 0, .3], [k * .28, .45, -.05], .015, M.chairF); tube(g, [k * .28, 0, -.3], [k * .28, .95, -.32], .015, M.chairF); tube(g, [k * .28, .45, .3], [k * .28, .45, -.3], .015, M.chairF); });
      box(g, .54, .03, .55, .01, M.chairW, 0, .44, 0); const bk = box(g, .54, .5, .03, .01, M.chairW, 0, .7, -.3); bk.rotation.x = -.1; return g; });
    const NU = 12, NV = 10; S.blkGeo = new T.PlaneGeometry(1, 1, NU, NV); S.blanket = E.mesh(S.blkGeo, M.blanket, E.scene, 0, 0, 0); S.blanket.visible = false; S.blkN = [NU, NV];
    const cl = S.cooler = K.prop(new T.Group()); box(cl, .6, .36, .4, .04, M.cooler, 0, .18, 0); box(cl, .62, .07, .42, .03, M.lid, 0, .39, 0); box(cl, .3, .03, .05, .01, M.lid, 0, .45, 0);
    [-1, 1].forEach(s => box(cl, .04, .1, .1, .01, M.lid, s * .31, .32, 0));
    const chip = () => { const g = new T.Group(); box(g, .26, .34, .09, .04, M.chips, 0, 0, 0); const l = K.decal('CHIPS', .2, .07, '#f2c14e', '#7a1f1a'); l.position.set(0, .03, .047); g.add(l); return g; };
    S.chipsA = chip(); S.chipsA.position.set(.05, .58, 0); cl.add(S.chipsA); S.chipsB = chip(); S.chipsB.position.set(-.18, .52, .05); S.chipsB.rotation.z = .4; cl.add(S.chipsB);
    S.held = chip(); E.scene.add(S.held); S.held.visible = false;
    // neighbor (orange shirt) + shovel
    S.nb = E.person({ real: true, shirt: 0xd96a3a, pants: 0x4a5560, shoes: 0x3a2a1e, hair: 0x9a9a94, skin: 0xd8a985 }); K.outline(S.nb.root, .008); E.scene.add(S.nb.root); S.nb.root.visible = false;
    const sv = S.shovel = new T.Group(); S.nb.aR.wr.add(sv); sv.position.set(0, -.08, .02); sv.visible = false; tube(sv, [0, .4, 0], [0, -.9, 0], .018, K.real('wood', 0xb08a5a)); const bl = box(sv, .24, .3, .03, .01, K.real('metal', 0x7d8389), 0, -1.05, .03); tube(sv, [-.1, .45, 0], [.1, .45, 0], .02, M.rubber);
    S.hole = K.prop(new T.Group()); E.mesh(new T.CircleGeometry(.6, 24), E.std(0x1a140d, { roughness: 1 }), S.hole, 0, .02, 0).rotation.x = -Math.PI / 2; E.mesh(new T.TorusGeometry(.65, .14, 8, 24), K.real('concrete', 0x5c4a35), S.hole, 0, .02, 0).rotation.x = Math.PI / 2;
    S.cracks = K.decal('', 1, 1, 'rgba(0,0,0,0)', '#000'); S.cracks.material = new T.MeshBasicMaterial({ transparent: true, map: E.canvasTex(256, 256, (x, w, h) => { x.strokeStyle = 'rgba(30,25,20,.9)'; x.lineWidth = 4; for (let k = 0; k < 4; k++) { x.beginPath(); let px = w / 2, py = h; x.moveTo(px, py); for (let i = 0; i < 7; i++) { px += E.R2(-30, 30); py -= E.R2(20, 40); x.lineTo(px, py); } x.stroke(); } }) });
    S.cracks.scale.set(1.6, 1.8, 1); E.scene.add(S.cracks); S.cracks.visible = false;
    S.balloons = [0, 1, 2].map(i => { const b = E.mesh(new T.SphereGeometry(.13, 18, 14), M.balloon[i], E.scene, 0, 0, 0); b.scale.set(1, 1.15, 1); b.visible = false; return b; });
    const Pp = (n, o) => { const q = E.particles(n, o); E.scene.add(q.pts); q.pts.visible = false; return q; };
    S.spl = Pp(160, { color: 0xd8f2ff, size: .09, opacity: .95 }); S.stream = Pp(200, { color: 0xbfeaff, size: .1, opacity: .85 }); S.dirtP = Pp(120, { color: 0x5c4a35, size: .12, opacity: 1 }); S.crumbs = Pp(60, { color: 0x6b4a33, size: .05, opacity: 1 });
  }
  function setup() { T = E.THREE; K = E.buildWorld(E, {}); mats(); castle(); moat(); props(); S.poolC = K.water.material.color.getHex(); S.poolE = K.water.material.emissiveIntensity; }

  /* ---------- castle state ---------- st stage; o.wall 0..NC courses, o.mer 0..1, o.tow 0..1, o.dig 0..1, o.fill 0..1, o.bridge (angle 0 down .. 1 up), o.port 0..1 (1 = down) */
  function setK(st, o) {
    o = o || {}; S.castle.visible = st >= 1;
    const wl = st >= 1 ? (o.wall == null ? NC : o.wall) : 0; S.courses.forEach((g, i) => { const u = E.cl(wl - i, 0, 1); g.visible = u > 0; g.position.y = (1 - E.easeOutBack(u, 1.05)) * 3.5; });
    const mr = st >= 3 ? (o.mer == null ? 1 : o.mer) : 0; S.merlons.forEach(g => { const u = E.cl((mr - g.userData.k * .85) / .15, 0, 1); g.visible = u > 0; g.scale.y = Math.max(.01, E.easeOutBack(u, 1.6)); });
    const tw = st >= 5 ? (o.tow == null ? 1 : o.tow) : 0; S.towers.forEach((g, i) => { const u = E.cl(tw * 1.6 - i * .2, 0, 1); g.visible = u > 0; g.scale.set(1, Math.max(.01, E.easeOutBack(u, 1.1)), 1); });
    if (S.flag) { S.flag.geometry.attributes.position.needsUpdate = true; const p = S.flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .5; p.setZ(i, Math.sin(E.t * 6 + x * 5) * .08 * x); } }
    const dg = st >= 7 ? (o.dig == null ? 1 : o.dig) : 0; S.moat.visible = dg > 0; S.ditch.forEach((g, i) => { const u = E.cl(dg * 4 - i, 0, 1); g.visible = u > 0; g.userData.strip.scale.x = Math.max(.01, u); g.userData.strip.position.x = -(1 - u) * MO; });
    S.piles.forEach((p, i) => p.visible = dg > i / 10);
    const fl = st >= 7 ? (o.fill == null ? 1 : o.fill) : 0; S.water.visible = fl > 0; S.water.scale.set(1, 1, 1); S.water.material.opacity = .92 * E.cl(fl * 3, 0, 1); S.water.position.y = .04 + fl * .02;
    const pe = st >= 7 ? fl : 0; K.water.material.color.setHex(S.poolC).lerp(new T.Color(0xcfe6ea), pe); K.water.material.emissiveIntensity = S.poolE * (1 - pe);
    S.bridge.visible = st >= 9; const ba = st >= 9 ? (o.bridge == null ? 0 : o.bridge) : 0; S.bridge.rotation.x = -ba * Math.PI / 2;
    const pd = st >= 11 ? (o.port == null ? 1 : o.port) : 0; S.port.visible = st >= 11; S.port.position.y = (1 - pd) * (GH + .2);
    S.castle.updateMatrixWorld(true);
    S.chains.forEach((m, i) => { m.visible = st >= 9; if (!m.visible) return; const s = i ? 1 : -1; const a = S.castle.localToWorld(V3(s * 1.45, WH - .5, HS + .05)), b = S.bridge.localToWorld(V3(s * .95, .12, 4.15)); setTube(m, a, b); m.material.map.repeat.set(1, a.distanceTo(b) * 3); });
    if (S.flagG) S.flagG.rotation.y = Math.sin(E.t * .7) * .2;
    return S;
  }
  const cw = (x, y, z) => S.castle.localToWorld(V3(x, y, z));
  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const J = (x, z, ry, pose, face, y) => K.jacob(x, z, ry, pose || 'stand', face || 'calm', E.t, y);
  const NB = (x, z, ry, pose, face, y) => { const p = S.nb; p.root.visible = true; p.root.position.set(x, y || 0, z); p.root.rotation.set(0, ry, 0); p.pose(pose || 'stand', E.t); p.face(face || 'calm', E.t); return p; };
  function faceCam(j, d, off, dy) { const h = head(j), ry = j.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(f.z, 0, -f.x); look([h.x + f.x * d + r.x * (off || 0), h.y + (dy || .06), h.z + f.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }
  // blanket over the two chairs: drop 0..1 (falls from above), lift 0..1 (one side pulled up)
  function blanket(drop, lift) { S.blanket.visible = true; const [NU, NV] = S.blkN, p = S.blkGeo.attributes.position, c0 = V3(CX, 0, CZ + 1);
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU - .5, v = j / NV - .5; const x = u * 2.6, z = v * 2.2;
      const top = .98 - Math.pow(Math.abs(u) / .5, 4) * .2; let y = Math.max(0, top - Math.max(0, Math.abs(x) - .95) * 1.6 - Math.max(0, Math.abs(z) - .45) * 1.4) + .02;
      y += (1 - E.easeOut(drop)) * 2.5 + Math.sin(E.t * 3 + u * 4) * .02 * (1 - drop);
      let zz = z; if (lift > 0 && v > 0) { const k = v * 2 * lift; y = E.lp(y, 1.5 + v * .8, k); zz = E.lp(z, .9 + v * .5, k); }
      p.setXYZ(j * (NU + 1) + i, c0.x + x, y, c0.z + zz); } p.needsUpdate = true; S.blkGeo.computeVertexNormals(); }
  // water balloon thrown from a to b, launched at t0, flight time f
  function balloon(i, a, b, t0, f) { const d = E.t - t0, m = S.balloons[i]; m.visible = d > 0 && d < f; if (!m.visible) return d >= f ? d - f : -1; const u = d / f;
    m.position.set(E.lp(a.x, b.x, u), E.lp(a.y, b.y, u) + Math.sin(u * Math.PI) * 2.2, E.lp(a.z, b.z, u)); m.rotation.z = E.t * 4; return -1; }
  function splashAt(p, age) { S.spl.pts.visible = age >= 0 && age < .9; if (!S.spl.pts.visible) return; S.spl.set(q => { const tt = age * (.6 + q[3] * .6); const a = q[0] * 6.28; return [p.x + Math.cos(a) * (1.5 + q[1] * 2) * tt, p.y + (2 + q[2] * 3) * tt - 4.9 * tt * tt, p.z + Math.sin(a) * (1.5 + q[1] * 2) * tt]; }); }
  const onWall = (x, z, ry, pose, face) => J(CX + x, CZ + z, ry, pose, face, WH + .08);

  const beats = [
    [ // 0 Your friend Jacob is tired of the neighbor stealing his snacks.
      (E, u, s) => { S.cooler.visible = true; S.cooler.position.set(CX, 0, CZ + 1); S.chipsA.visible = E.t < W(0, 'stealing') + .2; const n = NB(CX + 1.0, CZ + 1.6, -1.6, 'stand', 'happy');
        if (E.t < W(0, 'stealing') + .2) n.act('grip', E.t - W(0, 'stealing') + .1, { at: [null, cw(.05, .6, 1)], hands: 'grip' }); else { S.held.visible = true; n.reach('R', V3(CX + .7, 1.0, CZ + 1.9), { hand: 'grip' }); S.held.position.set(CX + .7, 1.0, CZ + 2.0); }
        const j = J(CX - 1.6, CZ + 2.6, 1.9, 'stand', E.t > W(0, 'stealing') ? 'shock' : 'calm'); if (E.t > W(0, 'snacks')) j.act('point', E.t - W(0, 'snacks') - .1, { dir: [1, 0, -.2] });
        mv([CX - .2, 1.5, CZ + 7.0], [CX - .1, 1.6, CZ + 6.6], [CX - .2, .9, CZ + 1.4], [CX - .2, .9, CZ + 1.4], E.smooth(u), 50); },
      // He builds a blanket fort around the snack box. Boom, he has a castle.
      (E, u, s) => { S.fort.visible = true; S.cooler.visible = true; S.cooler.position.set(CX, 0, CZ + 1); const cs = E.cl((E.t - W(0, 'builds') + .1) / .6, 0, 1);
        S.chairs.forEach((c, i) => { c.position.y = (1 - E.easeOutBack(E.cl(cs * 2 - i, 0, 1))) * 1.5; }); const dr = E.cl((E.t - W(0, 'blanket') + .1) / 1.0, 0, 1); blanket(dr, 0);
        const j = J(CX - 2.0, CZ + 2.8, 2.2, 'stand', E.t > W(0, 'Boom') ? 'proud' : 'focus'); j.act(E.t > W(0, 'Boom') ? 'present' : 'present', E.t > W(0, 'Boom') ? E.t - W(0, 'castle') : E.t - W(0, 'fort'), { side: 'L' });
        mv([CX + 1.4, 1.6, CZ + 6.8], [CX + 1.2, 1.7, CZ + 6.4], [CX - 1.1, .8, CZ + 1.6], [CX - 1.1, .9, CZ + 1.6], E.smooth(u), 56); },
      // The neighbor just lifts the blanket... and walks off with the chips.
      (E, u, s) => { S.fort.visible = true; S.cooler.visible = true; S.cooler.position.set(CX, 0, CZ + 1); const lf = E.smooth(E.cl((E.t - W(0, 'lifts') + .1) / .9, 0, 1)); blanket(1, E.t < W(0, 'walks') + .3 ? lf : 1);
        const tw = W(0, 'walks'); let n; if (E.t < tw) { n = NB(CX, CZ + 3.1, Math.PI, 'stand', 'happy'); n.act('pull', E.t - W(0, 'lifts') + .2, { at: V3(CX + .3, 1.2, CZ + 2.3) }); S.chipsA.visible = E.t < W(0, 'blanket', 0) + .6; }
        else { n = K.walk(S.nb, [CX, CZ + 3.1], [CX + 5, CZ + 6], E.t - tw, { speed: 1.3, face: 'happy' }); S.chipsA.visible = false; S.held.visible = true; n.reach('R', n.root.localToWorld(V3(-.25, 1.0, .25)), { hand: 'grip' }); n.root.updateMatrixWorld(true); S.held.position.copy(n.root.localToWorld(V3(-.25, 1.0, .33))); S.held.rotation.y = n.root.rotation.y; }
        if (E.t > W(0, 'blanket') - .2 && E.t < tw) { S.held.visible = true; n.root.updateMatrixWorld(true); S.held.position.copy(n.root.localToWorld(V3(-.25, 1.0, .33))); n.reach('R', n.root.localToWorld(V3(-.25, 1.0, .25)), { hand: 'grip' }); }
        J(CX - 2.4, CZ + 1.0, 1.2, 'stand', E.t > W(0, 'lifts') ? 'shock' : 'calm');
        mv([CX + 4.8, 1.8, CZ + 7.5], [CX + 4.6, 1.9, CZ + 7.2], [CX + .4, .9, CZ + 2.2], [CX + 1.0, .9, CZ + 2.8], E.smooth(u), 56); },
      // Jacob. Come on, bro.
      (E, u, s) => { S.fort.visible = true; blanket(1, 1); const j = J(CX - 2.4, CZ + 1.0, 1.2 + .5, 'stand', 'tired'); j.act('facepalm', E.t - W(0, 'Jacob', 1) - .3, { side: 'L' }); faceCam(j, 1.6, -.3); }
    ],
    [ // 1 So he stacks a thick stone wall all the way around,
      (E, u, s) => { const wl = E.cl((E.t - W(1, 'stacks') + .1) / .5, 0, NC); setK(1, { wall: wl }); S.cooler.visible = true; S.cooler.position.set(CX + 1, 0, CZ - 1);
        for (let i = 0; i < NC; i++) { const tl = W(1, 'stacks') - .1 + (i + 1) * .5; if (E.t > tl - .04 && E.t < tl + .1) E.shake = .05; } if (wl > 0 && wl < NC) K.dust(V3(CX, 0, CZ + HS), .6, E.t);
        const j = J(CX - 1.2, CZ + HS + 4.5, Math.PI - .3, 'stand', 'focus'); j.act('present', E.t - W(1, 'wall'), { side: 'R' });
        mv([CX + 9, 4.5, CZ + 12.5], [CX + 8.6, 5.2, CZ + 12.2], [CX, 1.5, CZ], [CX, 2.0, CZ], E.smooth(u), 54); },
      // with a walkway on top. This is a curtain wall.
      (E, u, s) => { setK(1); S.cooler.visible = true; S.cooler.position.set(CX + 1, 0, CZ - 1); const x = E.lp(-3.5, -1, E.smooth(E.cl(s / 2.4, 0, 1))); const j = K.walk(K.j, [CX - 4.2, CZ + HS - .7], [CX - 1.2, CZ + HS - .7], s, { speed: 1.2, y: WH + .08, faceTo: Math.PI / 2 }); j.root.position.y = WH + .08;
        const k = E.smooth(u); look([CX + 6.5 - k * 2, WH + 1.2, CZ + HS + 6.5], [CX - 1.2 - k, WH * .6, CZ + HS - .5], 54); }
    ],
    [ // 2 But the neighbor lobs water balloons, and Jacob has nowhere to hide.
      (E, u, s) => { setK(2); const j = onWall(1.2, HS - .7, 0, 'stand', 'calm'); const n = NB(CX + 6.0, CZ + HS + 3.2, Math.PI + .9, 'stand', 'happy'); const hp = head(j); const nh = V3(CX + 5.7, 1.9, CZ + HS + 2.9);
        let hitAge = -1; [W(2, 'lobs') - .1, W(2, 'balloons'), W(2, 'nowhere') - .4].forEach((t0, i) => { const h = balloon(i, nh, hp.clone().add(V3(.05 * i, -.1, 0)), t0, .8); if (h >= 0 && (hitAge < 0 || h < hitAge)) hitAge = h; });
        n.act('point', E.t - W(2, 'lobs') - .05, { dir: [-.4, .9, -.6] }); if (hitAge >= 0) { splashAt(hp, hitAge); j.act('flinch', hitAge - .05); j.face('shock', E.t); if (hitAge < .15) E.shake = .04; }
        mv([CX + 4.0, 2.4, CZ + HS + 6.6], [CX + 3.8, 2.6, CZ + HS + 6.3], [CX + 3.0, 3.2, CZ + HS + 1.5], [CX + 2.8, 3.3, CZ + HS + 1.3], E.smooth(u), 62); },
      // That's an L.
      (E, u, s) => { setK(2); const j = onWall(1.2, HS - .7, .4, 'stand', 'tired'); j.act('shrug', E.t - W(2, "That's") - .1); S.spl.pts.visible = true; const hp = head(j); S.spl.set(q => { const ph = (q[0] + E.t * .9) % 1; return [hp.x + (q[1] - .5) * .4, hp.y + .1 - ph * 1.5, hp.z + (q[2] - .5) * .3]; }); faceCam(j, 1.5, .3); }
    ],
    [ // 3 So he adds a row of stone blocks with gaps along the top.
      (E, u, s) => { const mr = E.cl((E.t - W(3, 'adds') + .1) / 2.4, 0, 1); setK(3, { mer: mr }); onWall(-3.2, HS - .7, Math.PI / 2, 'stand', 'focus').act('present', E.t - W(3, 'row'), { side: 'L' });
        mv([CX + 12, 9, CZ + 12.5], [CX + 11.5, 9.5, CZ + 12.2], [CX, 3, CZ], [CX, 3.3, CZ], E.smooth(u), 54); },
      // These are battlements.
      (E, u, s) => { setK(3); const g = S.merlonFront[1].getWorldPosition(V3()); const k = E.smooth(u); look([g.x + 2.6 - k * .6, WH + 1.9, g.z + 3.4], [g.x - .3, WH + .55, g.z], 50); },
      // He hides behind the blocks and looks through the gaps.
      (E, u, s) => { setK(3); const m = S.merlonFront[2].getWorldPosition(V3()); const peek = E.t > W(3, 'looks') - .2; const j = J(m.x + (peek ? .78 : 0), m.z - .7, 0, 'stand', peek ? 'focus' : 'scared', WH + .08);
        j.root.position.y = WH + .08 - (peek ? 0 : .35); const n = NB(CX + 3, CZ + HS + 7, Math.PI + .3, 'stand', 'happy'); n.act('point', E.t - W(3, 'hides') + .1, { dir: [-.3, .8, -.7] });
        const h = balloon(0, V3(CX + 2.8, 1.9, CZ + HS + 6.6), V3(m.x, WH + .8, m.z + .3), W(3, 'hides') - .4, .7); if (h >= 0) { splashAt(V3(m.x, WH + .8, m.z + .3), h); }
        mv([m.x + 2.4, WH + 1.1, m.z + 5.5], [m.x + 2.2, WH + 1.0, m.z + 5.1], [m.x + .4, WH + .8, m.z], [m.x + .4, WH + .8, m.z], E.smooth(u), 48); }
    ],
    [ // 4 But from up there, he can't see the neighbor sneaking along the bottom of the wall.
      (E, u, s) => { setK(4); const m = S.merlonFront[3].getWorldPosition(V3()); const j = J(m.x + .78, m.z - .65, .3, 'stand', 'focus', WH + .08); j.act('scratchHead', E.t - W(4, 'see'));
        const n = K.walk(S.nb, [CX + 3.6, CZ + HS + .7], [CX - 3.8, CZ + HS + .7], s, { speed: .75, face: 'happy' }); n.root.position.y = -.12;
        mv([CX + 6.0, 2.6, CZ + HS + 6.4], [CX + 5.7, 2.8, CZ + HS + 6.1], [CX - .5, 2.4, CZ + HS], [CX - 1, 2.4, CZ + HS], E.smooth(u), 62); }
    ],
    [ // 5 So he builds round towers that stick out at the corners, so he can see along every wall.
      (E, u, s) => { const tw = E.cl((E.t - W(5, 'builds') + .1) / 2.2, 0, 1); setK(5, { tow: tw }); [0, 1, 2, 3].forEach(i => { const tl = W(5, 'builds') - .1 + (i * .2 + 1) / 1.6 * 2.2; if (E.t > tl - .04 && E.t < tl + .1) E.shake = .05; });
        if (tw > 0 && tw < 1) K.dust(V3(CX + HS, 0, CZ + HS), .7, E.t); onWall(0, HS - .7, 0, 'stand', 'focus').act('present', E.t - W(5, 'towers'), { side: 'R' });
        mv([CX + 13.5, 7, CZ + 12.5], [CX + 13, 7.5, CZ + 12.2], [CX, 3, CZ], [CX, 3.2, CZ], E.smooth(u), 56); },
      // These are flanking towers.
      (E, u, s) => { setK(5); const tp = cw(HS, TWH + .3, HS); const j = J(tp.x - .3, tp.z - .3, -.3, 'stand', 'proud', TWH + .3); j.act('point', E.t - W(5, 'These') - .2, { dir: [-.85, -.55, .1] });
        const n = NB(CX + 1.5, CZ + HS + .75, -Math.PI / 2, 'stand', 'shock'); n.root.position.y = -.12; n.act('flinch', E.t - W(5, 'flanking') - .2);
        look([tp.x + 3.6, tp.y + 2.4, tp.z + 4.2], [tp.x - 3, tp.y - 2.5, tp.z], 56); }
    ],
    [ // 6 But the neighbor starts digging a tunnel under the wall.
      (E, u, s) => { setK(6); const hx = CX + HS + .9, hz = CZ + 1.2; S.hole.visible = true; S.hole.position.set(hx, 0, hz); const dg = E.cl((E.t - W(6, 'digging')) / 2, 0, 1); S.hole.scale.setScalar(.3 + dg * .7);
        const n = NB(hx + .9, hz + .4, -Math.PI / 2 - .3, 'stand', 'focus'); S.shovel.visible = true; n.act('hammer', E.t - W(6, 'digging') + .1, { at: V3(hx + .1, .05, hz) });
        S.dirtP.pts.visible = true; S.dirtP.set(q => { const tt = ((q[0] + E.t * 1.1) % 1) * .8; return [hx + .3 + (1 + q[1] * 1.5) * tt, Math.max(0, .1 + (2 + q[2] * 2) * tt - 4.9 * tt * tt), hz + (q[3] - .5) * 1.2 * tt]; });
        S.cracks.visible = dg > .5; S.cracks.position.set(CX + HS + .02, .9, hz); S.cracks.rotation.y = Math.PI / 2;
        mv([hx + 3.6, 1.8, hz + 4.2], [hx + 3.4, 1.9, hz + 3.9], [hx, .7, hz], [hx, .7, hz], E.smooth(u), 52); },
      // Lowkey impressive.
      (E, u, s) => { setK(6); const tp = cw(HS, TWH + .3, HS); const j = J(tp.x - .3, tp.z - .3, .9, 'stand', 'calm', TWH + .3); j.act('clap', E.t - W(6, 'impressive') + .2, { period: .5 }); faceCam(j, 1.6, .3); }
    ],
    [ // 7 So he digs a deep ditch all around and fills it with water from the neighbor's pool.
      (E, u, s) => { const dg = E.cl((E.t - W(7, 'digs') + .1) / 1.6, 0, 1), fl = E.cl((E.t - W(7, 'fills')) / 1.8, 0, 1); setK(7, { dig: dg, fill: fl }); S.hose.visible = E.t > W(7, 'fills') - .5;
        if (S.hose.visible) { S.stream.pts.visible = true; const o = V3(CX + MO - .45, .42, CZ + .5); S.stream.set(q => { const tt = ((q[0] + E.t * 1.6) % 1) * .45; return [o.x - 2.4 * tt, Math.max(.05, o.y + .6 * tt - 4.9 * tt * tt), o.z + (q[1] - .5) * .15]; }); }
        if (dg > 0 && dg < 1) { S.dirtP.pts.visible = true; const a = dg * Math.PI * 2, p = V3(CX + Math.cos(a) * 8.8, 0, CZ + Math.sin(a) * 8.8); S.dirtP.set(q => { const tt = ((q[0] + E.t * 1.3) % 1) * .7; return [p.x + (q[1] - .5) * 3 * tt, Math.max(0, (2 + q[2] * 2) * tt - 4.9 * tt * tt), p.z + (q[3] - .5) * 3 * tt]; }); }
        const j = J(CX + MO + 1.2, CZ + 3.0, -Math.PI / 2, 'stand', 'focus'); j.act('point', E.t - W(7, 'fills') + .1, { dir: [-.6, -.4, -.4] });
        mv([CX + 13.5, 13, CZ + 12.5], [CX + 13.2, 13.5, CZ + 12.2], [CX + 4, 0, CZ], [CX + 4, 0, CZ], E.smooth(u), 58); },
      // This is a moat.
      (E, u, s) => { setK(7); onWall(1.5, HS - .7, 0, 'stand', 'proud').act('present', E.t - W(7, 'moat'), { side: 'R' }); const k = E.smooth(u);
        look([CX + 6 + k * 2, 2.4 + k, CZ + MO + 2.3], [CX + 2, .4, CZ + MI + .5], 54); }
    ],
    [ // 8 But now Jacob can't get out either.
      (E, u, s) => { setK(8); const tf = W(8, 'either') - .15; let j;
        if (E.t < tf) { j = K.walk(K.j, [CX, CZ + HS - 1.5], [CX, CZ + MI + .2], s, { speed: 1.4 }); } else { const d = E.t - tf; j = J(CX, CZ + MI + .9, 0, d < .5 ? 'fall' : 'tread', d < .5 ? 'shock' : 'tired', -Math.min(1.25, d * d * 6)); K.splash([CX, .1, CZ + MI + 1.1], d, .9); if (d < .25) E.shake = .05; }
        mv([CX + 3.2, 2.2, CZ + MO + 2.2], [CX + 3.0, 2.2, CZ + MO + 2.0], [CX, .8, CZ + MI], [CX, .6, CZ + MI + .4], E.smooth(u), 54); }
    ],
    [ // 9 So he builds a bridge on a hinge that chains pull up.
      (E, u, s) => { const dn = E.cl((E.t - W(9, 'builds') + .1) / 1.4, 0, 1), up = E.smooth(E.cl((E.t - W(9, 'pull') + .1) / 1.2, 0, 1)) * .35; setK(9, { bridge: dn < 1 ? 1 - dn * dn : up }); const tl = W(9, 'builds') - .1 + 1.4; if (E.t > tl - .03 && E.t < tl + .12) { E.shake = .08; } if (E.t > tl && E.t < tl + 1) K.dust(V3(CX, 0, CZ + MO), .5, E.t);
        onWall(-1.4, HS - .7, 0, 'stand', 'focus').act('pull', E.t - W(9, 'chains') + .2, { at: cw(-1.45, WH - .3, HS + .1) });
        mv([CX + 6.5, 2.4, CZ + MO + 2.3], [CX + 6.2, 2.6, CZ + MO + 2.1], [CX, 1.6, CZ + HS + 1.5], [CX, 1.8, CZ + HS + 1.6], E.smooth(u), 56); },
      // This is a drawbridge.
      (E, u, s) => { setK(9, { bridge: 0 }); const j = K.walk(K.j, [CX, CZ + HS - .5], [CX, CZ + MO + 1.5], s, { speed: 1.3, face: 'happy' }); j.root.position.y = .26 * E.cl((j.root.position.z - (CZ + HS)) * 2, 0, 1) * (j.root.position.z < CZ + HS + 4.4 ? 1 : 0);
        const k = E.smooth(u); look([CX - 3.2, 1.0 + k * .4, CZ + HS + 2.2], [CX + .2, .3, CZ + HS + 1.2], 52); }
    ],
    [ // 10 But the neighbor sprints across before it goes up.
      (E, u, s) => { const up = E.smooth(E.cl((E.t - W(10, 'sprints') - .2) / 2.4, 0, 1)) * .95; setK(10, { bridge: up }); const n = K.walk(S.nb, [CX + .3, CZ + MO + 1.2], [CX + .3, CZ + HS - 2], E.t - W(10, 'sprints') + .2, { run: true, speed: 3.6, face: 'happy' });
        const zz = n.root.position.z; if (zz < CZ + HS + 4.3 && zz > CZ + HS) n.root.position.y = .26 + Math.tan(up * Math.PI / 2) * (zz - CZ - HS) * 0 + (zz - CZ - HS) * Math.sin(up * Math.PI / 2) * .9;
        onWall(-1.4, HS - .7, 0, 'stand', E.t > W(10, 'across') ? 'shock' : 'focus').act('pull', .3, { at: cw(-1.45, WH - .3, HS + .1) });
        mv([CX + 7.5, 2.4, CZ + HS + 3.2], [CX + 7.3, 2.5, CZ + HS + 3.0], [CX, 1.3, CZ + HS + 2.4], [CX, 1.3, CZ + HS + 2.2], E.smooth(u), 62); }
    ],
    [ // 11 So he hangs a heavy wooden grid with iron tips over the gate, and drops it.
      (E, u, s) => { const hang = E.cl((E.t - W(11, 'hangs') + .1) / 1.0, 0, 1), td = W(11, 'drops') + .1, d = Math.max(0, E.t - td); const pd = E.t < td ? E.easeOut(hang) * .3 : Math.min(1, .3 + 4.9 * d * d / (GH + .2));
        setK(11, { bridge: 0, port: pd }); if (d > 0 && E.t > td + Math.sqrt(.7 * (GH + .2) / 4.9) && E.t < td + .9) { E.shake = .1; K.dust(V3(CX, 0, CZ + HS - .45), .6, E.t); }
        const n = NB(CX + .2, CZ + HS + 1.4, Math.PI, 'stand', d > .2 ? 'shock' : 'happy'); if (d > .2) n.act('flinch', d - .3);
        onWall(-1.4, HS - .7, 0, 'stand', 'focus').act('pull', E.t - W(11, 'drops'), { at: cw(-1.45, WH - .3, HS + .1) });
        mv([CX + 3.2, 1.7, CZ + HS + 6.2], [CX + 3.0, 1.8, CZ + HS + 5.9], [CX, 1.6, CZ + HS], [CX, 1.5, CZ + HS], E.smooth(u), 52); },
      // This is a portcullis.
      (E, u, s) => { setK(11, { bridge: 0 }); const n = NB(CX + .25, CZ + HS + .7, Math.PI, 'stand', 'tired'); n.act('shrug', E.t - W(11, 'portcullis'));
        const k = E.smooth(u); look([CX - 1.3 + k * .4, 1.5, CZ + HS - 3.0], [CX + .1, 1.3, CZ + HS], 50); }
    ],
    [ // 12 The snacks are safe.
      (E, u, s) => { setK(12, { bridge: 0 }); S.cooler.visible = true; S.cooler.position.set(CX + 1.2, WH + .08, CZ + HS - .7); const j = onWall(-.2, HS - .75, .2, 'sit', 'happy'); j.root.position.y = WH + .55;
        S.held.visible = true; j.reach('R', j.root.localToWorld(V3(-.1, .55, .35)), { hand: 'grip' }); j.root.updateMatrixWorld(true); S.held.position.copy(j.root.localToWorld(V3(-.1, .55, .42)));
        const h = head(j); look([h.x + 1.4, h.y + .3, h.z + 2.4], [h.x + .3, h.y - .3, h.z], 48); },
      // The neighbor's pool is empty.
      (E, u, s) => { setK(12, { bridge: 0 }); const n = NB(K.POOL[0] - 2, K.POOL[2] + 4.0, Math.PI - .3, 'stand', 'tired'); n.act('scratchHead', E.t - W(12, 'empty'));
        mv([K.POOL[0] - 6, 3.2, K.POOL[2] + 9], [K.POOL[0] - 5.8, 3.3, K.POOL[2] + 8.7], [K.POOL[0], .2, K.POOL[2]], [K.POOL[0], .3, K.POOL[2]], E.smooth(u), 54); },
      // Great job, Jacob. You built a castle. What should he build next?
      (E, u, s) => { setK(12, { bridge: 0 }); S.cooler.visible = true; S.cooler.position.set(CX + 1.2, WH + .08, CZ + HS - .7); onWall(-.4, HS - .75, .1, 'wave', 'happy');
        mv([CX + 12, 6.0, CZ + 12.8], [CX + 11.4, 6.5, CZ + 12.5], [CX - 1, 3.0, CZ - 1], [CX - 1, 3.2, CZ - 1], E.smooth(u), 62); }
    ]
  ];
  const cuts = [['He', 'just', 'Jacob'], ['with'], ["That's"], ['These', 'He'], [], ['These'], ['Lowkey'], ['This'], [], ['This'], [], ['This'], ["neighbor's", 'Great']];
  const pre = () => { K.reset(); S.blanket.visible = false; S.cooler.visible = false; S.held.visible = false; S.chipsA.visible = true; S.nb.root.visible = false; S.shovel.visible = false; S.cracks.visible = false;
    S.balloons.forEach(b => b.visible = false); [S.spl, S.stream, S.dirtP, S.crumbs].forEach(p => p.pts.visible = false); S.chains.forEach(m => m.visible = false);
    K.water.material.color.setHex(S.poolC); K.water.material.emissiveIntensity = S.poolE; S.chairs.forEach(c => c.position.y = 0); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setK(12, { bridge: 0, port: 0 }); look([CX + 12, 6.0, CZ + 12.8], [CX - 1, 3.0, CZ - 1], 62); },
    (E_, u, s) => { pre(); setK(12, { bridge: 0, port: 0 }); look([CX + 3.5, 2.2, CZ + HS + 6.5], [CX, 2.2, CZ + HS], 52); },
    (E_, u, s) => { pre(); setK(12, { bridge: 0 }); const tp = cw(HS, TWH, HS); look([tp.x + 4, tp.y + 1.5, tp.z + 4.5], [tp.x, tp.y - 1, tp.z], 52); },
    (E_, u, s) => { pre(); S.fort.visible = true; S.cooler.visible = true; S.cooler.position.set(CX, 0, CZ + 1); blanket(1, 0); look([CX + 2.4, 1.6, CZ + 5.4], [CX, .6, CZ + 1], 50); },
    (E_, u, s) => { pre(); const j = J(CX, CZ + 6, .3, 'stand', 'happy'); faceCam(j, 1.3, .25); },
  ];
  return { setup, beats, cuts, heroShots };
})();
