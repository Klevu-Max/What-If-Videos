/* Jacob builds a sailboat (build format). Set: the river behind your house (E.buildWorld river: true). The wind blows from the far
   bank toward Jacob's bank (world +z), so a boat that points straight across (-z) points into the wind.
   Real reference (Discover Boating "What does the keel do", Live Science "How do sailboats sail into the wind", Wikipedia "Sailing
   into the wind", daysailer spec sheets, e.g. the 16 ft Day Sailer class): a small keel daysailer ~5 m long, ~1.9 m beam, mast
   ~7 m above the deck. HULL: gelcoat topsides, boot stripe, antifouling bottom, wooden rubrail, foredeck hatch, self-draining cockpit
   with benches and two winches, bow and stern cleats, chainplates. MAST: aluminium extrusion stepped on deck, held by steel wire
   rigging (two shrouds over spreaders, forestay, backstay), masthead wind vane. Mainsail (dacron with battens) with its foot on the
   BOOM (gooseneck at the mast, mainsheet to a traveler). KEEL: deep fin with a heavy bulb; resists sideways slip (leeway) and its
   ballast keeps the boat upright. RUDDER: blade hung on the transom on pintles/gudgeons, turned by the tiller. No-go zone: a boat
   cannot sail straight into the wind (about 45 degrees is as close as it gets); head to wind it stops ("in irons"). TACKING: zigzag
   upwind, turning the bow through the wind.
   STAGE CHAIN (one visible change each):
     0 inflatable pool float + bedsheet on a broom                       -> spins, blown back to the bank
     1 + fibreglass hull (deck, cockpit, rubrail, hatch, cleats) slides into the river; Jacob still holds the broom + sheet
     2   his arms give out, broom and sheet flop onto him
     3 + aluminium mast stood up from the deck, shrouds/forestay/backstay drop taut; the sheet now tied to the mast
     4   sheet's loose bottom flaps all over
     5 + real mainsail hoisted up the mast, its foot on the BOOM that swings out to the side (mainsheet)
     6   wind shoves the boat sideways and heels it way over
     7 + fin keel with a bulb bolted under the hull (boat on a cradle on the bank), then upright and tracking straight
     8   no steering: Jacob paddles with his hand, boat turns circles
     9 + rudder hung on the transom + wooden tiller, Jacob grips it
    10   head to wind: sail luffs, boat stops ("in irons")
    11   tacking: angled to the wind, sail curved like a wing, zigzag wake up the river
    12   hero: the neighbor spins in the pool float, Jacob waves from the sailboat */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const RY = -2.2, BANKZ = -40.5, MASTX = .55, DECKY = .56, BOOMY = 1.45, HEADY = 7.4, BOOML = 2.55;
  let M;
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 10), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const setTube = (m, a, b) => { const v = V3(b.x - a.x, b.y - a.y, b.z - a.z), L = Math.max(.001, v.length()); m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); m.scale.set(1, L, 1); };
  function mats() {
    M = { gel: K.real('paint', 0xffffff, { dirt: .15 }), deck: K.real('plastic', 0xd9d4c8, { repeat: [3, 3] }), nonskid: K.real('concrete', 0xcfc9bb, { repeat: [6, 3] }), teak: K.real('wood', 0x8a5a34, { repeat: [4, 1] }),
      alu: K.real('metal', 0xc3c8cd, { repeat: [1, 6] }), chrome: K.real('chrome', 0xdfe3e7), wire: K.real('metal', 0x8a9096), dark: K.real('paint', 0x26292e), navy: K.real('paint', 0x1f3a5c),
      bottom: K.real('paint', 0x7a3027, { dirt: .3 }), keel: K.real('paint', 0x3a3d42, { dirt: .3 }), rope: K.real('fabric', 0xe4dcc6), ropeR: K.real('fabric', 0xc0392b), wood: K.real('wood', 0xb07a45, { repeat: [1, 3] }),
      vinylR: new T.MeshPhysicalMaterial({ roughness: .25, clearcoat: .8, map: E.canvasTex(512, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f3f0ea' : '#d8382f'; c.fillRect(i * w / 8, 0, w / 8, h); } }) }),
      broom: K.real('wood', 0xc49a62, { repeat: [1, 4] }), bristle: K.real('fabric', 0xc9a24a), sheet: new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .9, map: E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#9cc6e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) c.fillRect(i * 32 + 10, 0, 10, h); c.fillStyle = '#e8f1f8'; c.fillRect(0, 0, w, 10); }) }),
      sail: new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .75, map: E.canvasTex(512, 1024, (c, w, h) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,130,110,.45)'; c.lineWidth = 3;
        for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(0, h - i * h / 9); c.lineTo(w, h - i * h / 9 + 40); c.stroke(); }
        c.fillStyle = '#3a3f46'; [.22, .42, .62, .8].forEach(v => c.fillRect(w * .02, h * (1 - v) - 4, w * (1 - v) * .9, 9));
        c.fillStyle = '#c0392b'; c.beginPath(); c.arc(w * .2, h * .45, 40, 0, 7); c.fill(); }) }) };
    M.vinylR.map.wrapS = T.RepeatWrapping;
  }
  /* ---------- hull: lofted stations (x from stern -2.45 to bow 2.6), vertex-coloured antifouling / boot stripe / white topsides ---------- */
  const halfB = x => x > -.3 ? .95 * Math.sqrt(Math.max(0, 1 - Math.pow((x + .3) / 2.9, 2))) : E.lp(.95, .8, (-.3 - x) / 2.15);
  const depth = x => x > 0 ? .38 * (1 - Math.pow(x / 2.6, 1.8)) + .02 : E.lp(.4, .12, Math.pow(-x / 2.45, 1.5));
  const sheer = x => .58 + .1 * Math.pow(Math.max(0, x) / 2.6, 2) - .04 * Math.pow(Math.max(0, -x) / 2.45, 2);
  function hullGeo() {
    const NX = 44, NS = 26, pos = [], col = [], idx = []; const cW = new T.Color(0xe9e6de), cN = new T.Color(0x1f3a5c), cB = new T.Color(0x7a3027);
    for (let i = 0; i <= NX; i++) { const x = E.lp(-2.45, 2.6, i / NX), b = Math.max(.004, halfB(x)), d = depth(x), sh = sheer(x);
      for (let j = 0; j <= NS; j++) { const v = j / NS * 2 - 1; let y, z;
        const lowN = NS - 6; const jj = j < 3 ? j : j > NS - 3 ? NS - j : 3;   // 3 rows of topsides on each side
        if (j <= 3 || j >= NS - 3) { const s = j <= 3 ? -1 : 1, k = jj / 3; z = s * b * (1.04 - .04 * k); y = E.lp(sh, .02, k); }
        else { const ph = ((j - 3) / (NS - 6) - .5) * Math.PI; z = b * Math.sin(ph); y = .02 - d * Math.pow(Math.cos(ph), .55); }
        pos.push(x, y, z); const c = y < -.03 ? cB : y < .1 ? cN : cW; col.push(c.r, c.g, c.b); } }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b2 = a + NS + 1; idx.push(a, b2, a + 1, a + 1, b2, b2 + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    // uv for the paint texture
    const uv = []; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NS; j++) uv.push(i / NX * 4, j / NS * 2); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
  }
  function boatModel() {
    const B = S.boat = K.prop(new T.Group()); B.rotation.order = 'YXZ';
    const hull = S.hull = new T.Group(); B.add(hull);
    const hm = M.gel.clone(); hm.vertexColors = true; hm.side = T.DoubleSide; E.mesh(hullGeo(), hm, hull, 0, 0, 0);
    // transom
    { const sh = new T.Shape(), x = -2.45, b = halfB(x), d = depth(x); sh.moveTo(-b * 1.04, sheer(x)); for (let k = 0; k <= 12; k++) { const ph = (k / 12 - .5) * Math.PI; sh.lineTo(b * Math.sin(ph), .02 - d * Math.pow(Math.cos(ph), .55)); } sh.lineTo(b * 1.04, sheer(x)); sh.lineTo(-b * 1.04, sheer(x));
      const tm = E.mesh(new T.ShapeGeometry(sh), M.gel, hull, x, 0, 0); tm.rotation.y = -Math.PI / 2; const nm = K.decal('JACOB  ·  RIVER', .9, .14, '#e9e6de', '#1f3a5c'); nm.position.set(x - .01, .34, 0); nm.rotation.y = -Math.PI / 2; hull.add(nm); }
    // deck with cockpit opening
    { const sh = new T.Shape(), pts = []; for (let i = 0; i <= 30; i++) { const x = E.lp(-2.45, 2.6, i / 30); pts.push([x, halfB(x)]); }
      sh.moveTo(pts[0][0], -pts[0][1]); pts.forEach(p => sh.lineTo(p[0], -p[1])); for (let i = pts.length - 1; i >= 0; i--) sh.lineTo(pts[i][0], pts[i][1]);
      const hole = new T.Path(); hole.moveTo(-2.3, -.55); hole.lineTo(-.45, -.55); hole.lineTo(-.45, .55); hole.lineTo(-2.3, .55); hole.lineTo(-2.3, -.55); sh.holes.push(hole);
      const dg = new T.ShapeGeometry(sh); dg.rotateX(Math.PI / 2); const dk = E.mesh(dg, M.nonskid, hull, 0, DECKY, 0); dk.material.side = T.DoubleSide; }
    // cockpit well: floor, benches, coaming, winches
    box(hull, 1.85, .05, 1.1, .02, M.deck, -1.37, .12, 0); [-1, 1].forEach(s => { box(hull, 1.75, .36, .32, .03, M.deck, -1.4, .3, s * .4); box(hull, 1.7, .04, .3, .01, M.teak, -1.4, .49, s * .4);
      box(hull, 1.9, .14, .05, .02, M.deck, -1.37, DECKY + .06, s * .575); const w = new T.Group(); w.position.set(-.75, DECKY + .08, s * .72); hull.add(w); E.mesh(new T.CylinderGeometry(.06, .075, .12, 24), M.chrome, w, 0, .06, 0); E.mesh(new T.CylinderGeometry(.03, .03, .03, 12), M.dark, w, 0, .135, 0); });
    box(hull, .12, .3, 1.1, .02, M.deck, -.45, .4, 0); box(hull, .5, .08, 1.0, .02, M.deck, -.6, .4, 0);
    // rubrail along the sheer, foredeck hatch, cleats, chainplates, bow fitting, pulpit, traveler
    [-1, 1].forEach(s => { const pts = []; for (let i = 0; i <= 30; i++) { const x = E.lp(-2.44, 2.58, i / 30); pts.push(V3(x, sheer(x) - .02, s * halfB(x) * 1.045)); } E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .035, 8), M.teak, hull, 0, 0, 0);
      box(hull, .06, .03, .03, .01, M.chrome, MASTX - .05, DECKY + .02, s * .9); E.mesh(new T.CylinderGeometry(.012, .012, .1, 8), M.chrome, hull, -2.2, DECKY + .05, s * .62); box(hull, .22, .035, .04, .01, M.chrome, -2.2, DECKY + .1, s * .62); box(hull, .22, .035, .04, .01, M.chrome, 2.0, DECKY + .1, s * .15); });
    box(hull, .7, .1, .65, .05, M.deck, 1.3, DECKY + .05, 0); box(hull, .6, .02, .55, .03, new T.MeshStandardMaterial({ color: 0x3a4a55, roughness: .1, metalness: .3, transparent: true, opacity: .8 }), 1.3, DECKY + .11, 0);
    box(hull, .12, .06, .1, .02, M.chrome, 2.5, DECKY + .12, 0); { const pp = []; for (let k = 0; k <= 12; k++) { const a = (k / 12 - .5) * Math.PI; pp.push(V3(2.2 + Math.cos(a) * .35, DECKY + .55, Math.sin(a) * .45)); } E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pp), 24, .016, 8), M.chrome, hull, 0, 0, 0);
      [[1.95, -.42], [1.95, .42], [2.55, 0]].forEach(q => tube(hull, [q[0], DECKY, q[1]], [q[0] - .02, DECKY + .55, q[1]], .016, M.chrome)); }
    tube(hull, [-2.15, DECKY + .02, -.55], [-2.15, DECKY + .02, .55], .018, M.chrome); S.travCar = box(hull, .08, .05, .12, .02, M.dark, -2.15, DECKY + .06, 0);
    S.sailNo = null;
    // mast (pivots up from the deck at its foot) + spreaders + rigging
    const mg = S.mast = new T.Group(); mg.position.set(MASTX, DECKY, 0); B.add(mg);
    E.mesh(new T.CylinderGeometry(.045, .055, HEADY - DECKY + .2, 20), M.alu, mg, 0, (HEADY - DECKY + .2) / 2, 0).scale.z = 1.4;
    box(mg, .16, .12, .16, .02, M.alu, 0, .06, 0); tube(mg, [0, 4.3 - DECKY, -.55], [0, 4.3 - DECKY, .55], .018, M.alu); box(mg, .14, .08, .1, .02, M.alu, 0, 4.3 - DECKY, 0);
    box(mg, .12, .1, .1, .02, M.alu, 0, HEADY - DECKY + .2, 0); { const wv = new T.Group(); wv.position.set(0, HEADY - DECKY + .28, 0); mg.add(wv); tube(wv, [0, 0, 0], [0, .25, 0], .006, M.dark); const vn = box(wv, .22, .01, .05, .003, K.real('plastic', 0xd8382f), -.05, .25, 0); S.vane = wv; }
    E.mesh(new T.SphereGeometry(.03, 10, 8), E.std(0xffffff, { emissive: 0xffffff, emissiveIntensity: .6 }), mg, 0, HEADY - DECKY + .16, .05);
    box(mg, .06, .3, .02, .005, M.dark, 0, 1.2, .07); // halyard cleat plate
    S.rig = [0, 1, 2, 3, 4, 5].map(() => { const m = new T.Mesh(new T.CylinderGeometry(.006, .006, 1, 5), M.wire); B.add(m); return m; });
    // boom (rotates about the mast axis), gooseneck, vang, mainsheet
    const bm = S.boom = new T.Group(); bm.position.set(MASTX, BOOMY, 0); B.add(bm);
    E.mesh(new T.CylinderGeometry(.04, .04, BOOML, 16), M.alu, bm, -BOOML / 2 - .05, 0, 0).rotation.z = Math.PI / 2; box(bm, .12, .1, .1, .02, M.dark, -.05, 0, 0); box(bm, .08, .09, .08, .02, M.dark, -BOOML - .03, 0, 0);
    S.vang = tube(bm, [-.6, -.02, 0], [-.05, -.75, 0], .015, M.dark); S.msheet = [new T.Mesh(new T.CylinderGeometry(.008, .008, 1, 6), M.rope), new T.Mesh(new T.CylinderGeometry(.008, .008, 1, 6), M.rope)]; S.msheet.forEach(m => B.add(m));
    E.mesh(new T.SphereGeometry(.04, 10, 8), M.dark, bm, -BOOML + .05, -.06, 0);
    // mainsail (dynamic cloth on the boom frame): u along the foot (0 at the mast), v up the luff
    const NU = 12, NV = 16; const sg = new T.PlaneGeometry(1, 1, NU, NV); S.sailGeo = sg; S.sail = E.mesh(sg, M.sail, bm, 0, 0, 0); S.sail.castShadow = true; S.sailN = [NU, NV];
    // keel: fin + bulb + bolts (hidden until stage 7)
    const kg = S.keel = new T.Group(); hull.add(kg);
    { const sh = new T.Shape(); for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2; const x = Math.cos(a), t = .5 + .5 * x; sh.lineTo(.42 * x - (.08 * Math.pow(1 - t, 2)), .055 * Math.sin(a) * (x > 0 ? 1.0 : .7)); }
      const fg = new T.ExtrudeGeometry(sh, { depth: 1.05, bevelEnabled: false, steps: 6 }); fg.rotateX(Math.PI / 2); const pa = fg.attributes.position;
      for (let i = 0; i < pa.count; i++) { const y = pa.getY(i), k = -y / 1.05; pa.setX(i, pa.getX(i) * (1 - .3 * k) - .18 * k); } fg.computeVertexNormals(); E.mesh(fg, M.bottom, kg, .05, -.3, 0); }
    E.mesh(K.lathe([[0, -.55], [.1, -.45], [.15, -.2], [.15, .25], [.1, .45], [0, .55]], 32), M.keel, kg, -.2, -1.38, 0).rotation.z = Math.PI / 2;
    box(kg, .9, .05, .22, .02, M.keel, .02, -.3, 0); K.bolts(kg, [[-.25, -.27, .08], [.05, -.27, .08], [.3, -.27, .08], [-.25, -.27, -.08], [.05, -.27, -.08], [.3, -.27, -.08]], .02);
    // rudder on the transom + tiller
    const rd = S.rudder = new T.Group(); rd.position.set(-2.5, 0, 0); hull.add(rd);
    { const sh = new T.Shape(); sh.moveTo(0, .5); sh.lineTo(.06, .5); sh.lineTo(.06, -.1); sh.quadraticCurveTo(.08, -1.05, -.12, -1.1); sh.lineTo(-.3, -.95); sh.quadraticCurveTo(-.32, -.2, -.25, 0); sh.lineTo(-.06, .1); sh.lineTo(0, .5);
      const rg = new T.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2 }); rg.translate(0, 0, -.025); E.mesh(rg, M.gel, rd, 0, 0, 0); }
    box(rd, .14, .32, .1, .02, M.dark, .02, .55, 0); [.35, .05].forEach(y => { box(rd, .1, .04, .14, .01, M.chrome, .07, y, 0); E.mesh(new T.CylinderGeometry(.012, .012, .12, 8), M.chrome, rd, .1, y, 0); });
    const tl = S.tiller = new T.Group(); tl.position.set(.04, .62, 0); rd.add(tl); E.mesh(new T.CylinderGeometry(.022, .03, 1.15, 12), M.wood, tl, .57, .02, 0).rotation.z = Math.PI / 2 - .06; E.mesh(new T.SphereGeometry(.03, 10, 8), M.dark, tl, 1.14, .06, 0);
  }
  /* ---------- pool float, broom + sheet (stage 0-4), neighbor in a float ---------- */
  function floatModel(m) { const g = K.prop(new T.Group()); const t = E.mesh(new T.TorusGeometry(.52, .2, 18, 40), m || M.vinylR, g, 0, 0, 0); t.rotation.x = Math.PI / 2;
    E.mesh(new T.CylinderGeometry(.02, .02, .05, 8), E.std(0xf3f0ea), g, .5, .18, .2); return g; }
  function broomModel() { const g = S.broom = K.prop(new T.Group()); E.mesh(new T.CylinderGeometry(.014, .014, 1.45, 10), M.broom, g, 0, .72, 0);
    const hd = box(g, .3, .06, .07, .01, K.real('plastic', 0x2f6fb0), 0, -.02, 0); const br = E.mesh(new T.BoxGeometry(.28, .16, .06), M.bristle, g, 0, -.13, 0);
    const NU = 10, NV = 8; S.sheetGeo = new T.PlaneGeometry(1, 1, NU, NV); S.sheet = E.mesh(S.sheetGeo, M.sheet, E.scene, 0, 0, 0); S.sheet.castShadow = true; S.sheet.visible = false; }
  // cloth helper: fill a plane geometry from a function f(u, v) -> Vector3 (local to the mesh's parent)
  function cloth(geo, NU, NV, f) { const p = geo.attributes.position; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const q = f(i / NU, 1 - j / NV); p.setXYZ(j * (NU + 1) + i, q.x, q.y, q.z); } p.needsUpdate = true; geo.computeVertexNormals(); }
  // mainsail on the boom frame: hoist 0..1, camber (wing curve), luff (flapping)
  function setSail(hoist, camber, luff) {
    const [NU, NV] = S.sailN, top = (HEADY - BOOMY) * hoist; S.sail.visible = hoist > .02;
    cloth(S.sailGeo, NU, NV, (u, v) => { const x = -u * BOOML * (1 - v * .97), y = v * top + (1 - hoist) * 0; const lim = 4 * u * (1 - u);
      const z = camber * lim * (.32 - v * .12) * (1 - v * .4) + luff * Math.sin(E.t * 9 + u * 7 - v * 3) * .18 * lim * (1 - v * .3); return V3(x, y, z); });
  }
  // sheet as a flag from a pole: origin, up vector, out vector (world), size, flap
  function setSheet(o, up, out, wdt, hgt, flap, droop) { S.sheet.visible = true; S.sheet.position.set(0, 0, 0); S.sheet.rotation.set(0, 0, 0);
    const side = V3().crossVectors(out, up).normalize();
    cloth(S.sheetGeo, 10, 8, (u, v) => { const w = Math.sin(E.t * 10 + u * 6) * flap * u * .35 + Math.sin(E.t * 6.3 + v * 4) * flap * u * .15;
      const sag = droop * u * u * .8; return o.clone().addScaledVector(up, (v - .5) * hgt - sag).addScaledVector(out, u * wdt * (1 - droop * .4)).addScaledVector(side, w); }); }
  function world() {
    S.float = floatModel(); broomModel();
    S.nbFloat = floatModel(new T.MeshPhysicalMaterial({ roughness: .25, clearcoat: .8, map: E.canvasTex(512, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f6d23a' : '#2fa0c8'; c.fillRect(i * w / 8, 0, w / 8, h); } }) }));
    S.nb = E.person({ real: true, shirt: 0xd96a3a, pants: 0x4a5560, shoes: 0x3a2a1e, hair: 0x9a9a94, skin: 0xd8a985 }); K.outline(S.nb.root, .008); E.scene.add(S.nb.root); S.nb.root.visible = false;
    // keel cradle on the bank (stage 7)
    const cr = S.cradle = K.prop(new T.Group()); cr.position.set(-6, 0, -31); { const st = K.real('paint', 0x2f5d8a, { dirt: .4 }); [-1.3, 1.3].forEach(x => { box(cr, .12, .12, 2.2, .02, st, x, .06, 0); [-.85, .85].forEach(z => { tube(cr, [x, .1, z], [x * .9, 1.5, z * .75], .04, st); box(cr, .3, .06, .2, .02, K.real('rubber', 0x1c1d20), x * .9, 1.52, z * .75); }); }); box(cr, 2.7, .1, .12, .02, st, 0, .06, 0); }
    const Pp = (n, o) => { const q = E.particles(n, o); E.scene.add(q.pts); q.pts.visible = false; return q; };
    S.wind = Pp(220, { color: 0xffffff, size: .18, opacity: .55 }); S.wake = Pp(260, { color: 0xffffff, size: .25, opacity: .8 }); S.drops = Pp(80, { color: 0xd8f2ff, size: .07, opacity: .9 });
    S.trail = new T.Mesh(new T.PlaneGeometry(1, 1, 60, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false })); E.scene.add(S.trail); S.trail.visible = false;
    S.wrench = new T.Group(); K.j.aR.wr.add(S.wrench); S.wrench.position.set(0, -.09, .03); S.wrench.visible = false; box(S.wrench, .03, .3, .015, .005, M.chrome, 0, -.1, 0);
  }
  function setup() { T = E.THREE; K = E.buildWorld(E, { river: true }); mats(); boatModel(); world(); K.riverWater.material.opacity = .92; K.riverWater.material.roughness = .45; K.riverWater.material.metalness = .05; }

  /* ---------- boat state ---------- st stage; o.hull 0..1 slide in, o.mast 0..1 (raise), o.rig 0..1, o.hoist 0..1, o.boomA, o.camber, o.luff, o.keel 0..1, o.rud 0..1, o.tiller */
  function setB(st, o) {
    o = o || {}; const B = S.boat; B.visible = st >= 1;
    S.mast.visible = st >= 3; const mk = st >= 3 ? (o.mast == null ? 1 : o.mast) : 0; S.mast.rotation.z = (1 - E.easeOutBack(mk, 1.2)) * 1.45;
    const rk = st >= 3 ? (o.rig == null ? 1 : o.rig) : 0;
    B.updateMatrixWorld(true); const mt = S.mast.localToWorld(V3(0, HEADY - DECKY + .15, 0)), sp = [-1, 1].map(s => S.mast.localToWorld(V3(0, 4.3 - DECKY, s * .55)));
    const L = q => B.worldToLocal(q.clone()); const pts = [[L(mt), V3(2.5, DECKY + .1, 0)], [L(mt), V3(-2.42, DECKY + .02, 0)], [L(mt), L(sp[0])], [L(sp[0]), V3(MASTX - .05, DECKY + .03, -.9)], [L(mt), L(sp[1])], [L(sp[1]), V3(MASTX - .05, DECKY + .03, .9)]];
    S.rig.forEach((m, i) => { m.visible = rk > 0; if (!m.visible) return; const a = pts[i][0], b = pts[i][1].clone(); if (rk < 1) b.lerp(a, 1 - E.easeOut(rk)); setTube(m, a, b); });
    const hs = st >= 5 ? (o.hoist == null ? 1 : o.hoist) : 0; S.boom.visible = st >= 5; S.boom.rotation.y = o.boomA == null ? .55 : o.boomA;
    if (st >= 5) setSail(hs, o.camber == null ? 1 : o.camber, o.luff || 0); else S.sail.visible = false;
    S.boom.updateMatrixWorld(true); const be = L(S.boom.localToWorld(V3(-BOOML + .1, -.05, 0))); S.msheet.forEach((m, i) => { m.visible = st >= 5; if (m.visible) setTube(m, be, V3(-2.15, DECKY + .08, i ? .03 : -.03)); });
    S.travCar.position.z = E.cl(be.z, -.5, .5);
    const kk = st >= 7 ? (o.keel == null ? 1 : o.keel) : 0; S.keel.visible = kk > 0; S.keel.position.y = -(1 - E.easeOutBack(kk, 1.1)) * 1.6;
    const rd = st >= 9 ? (o.rud == null ? 1 : o.rud) : 0; S.rudder.visible = rd > 0; S.rudder.position.y = (1 - E.easeOutBack(rd, 1.1)) * 1.4; S.tiller.visible = rd >= 1 || o.tillerK > 0;
    S.tiller.rotation.y = o.tiller || 0; S.tiller.scale.setScalar(o.tillerK == null ? 1 : Math.max(.01, E.easeOutBack(o.tillerK)));
    S.vane.rotation.y = -B.rotation.y + Math.PI / 2 + Math.sin(E.t * 3) * .1; return B;
  }
  // place the boat: x, z, heading h (bow direction (cos h, 0, -sin h)), heel (+ = leans to starboard/leeward), pitch
  function boatAt(x, z, h, heel, pitch, y) { const B = S.boat; B.visible = true; const bob = Math.sin(E.t * 1.7 + x * .3) * .04; B.position.set(x, (y == null ? RY : y) + bob, z);
    B.rotation.set(-(heel || 0) + Math.sin(E.t * 1.3) * .015, h, (pitch || 0) + Math.sin(E.t * 1.9) * .012); B.updateMatrixWorld(true); return B; }
  const bw = (x, y, z) => S.boat.localToWorld(V3(x, y, z));
  // Jacob sitting in the cockpit (local point), facing local direction ang (0 = forward)
  const qL = new THREE.Quaternion(), eY = new THREE.Euler();
  function jacobIn(lx, lz, ang, pose, face, ly) { const p = bw(lx, ly == null ? .52 : ly, lz); const j = K.jacob(p.x, p.z, 0, pose || 'sit', face || 'calm', E.t, p.y);
    eY.set(0, ang + Math.PI / 2, 0); qL.setFromEuler(eY); j.root.quaternion.copy(S.boat.quaternion).multiply(qL); return j; }
  function windLines(k, x0, z0) { S.wind.pts.visible = k > 0; if (!k) return; S.wind.set(q => { const ph = (q[0] + E.t * .9) % 1; return [x0 + (q[1] - .5) * 30, RY + .5 + q[2] * 6, z0 - 18 + ph * 30]; }); S.wind.pts.material.opacity = .55 * k; }
  function wakeAt(k) { S.wake.pts.visible = k > 0; if (!k) return; S.wake.set(q => { const ph = (q[0] + E.t * .7) % 1; const p = bw(-2.4 - ph * 6, 0, (q[1] - .5) * (.6 + ph * 2.4)); return [p.x, RY + .03, p.z]; }); }
  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  function faceCam(j, d, off, dy) { const h = head(j), q = V3(0, 0, 1).applyQuaternion(j.root.quaternion); q.y = 0; q.normalize(); const r = V3(q.z, 0, -q.x); look([h.x + q.x * d + r.x * (off || 0), h.y + (dy || .06), h.z + q.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }

  /* stage 0: Jacob in the float with the broom + sheet */
  function floatRig(x, z, spin, face, arms) {
    S.float.visible = true; S.float.position.set(x, RY + .08 + Math.sin(E.t * 2) * .03, z); S.float.rotation.set(Math.sin(E.t * 1.4) * .05, spin, Math.sin(E.t * 1.7) * .04);
    const j = K.jacob(x, z, spin + Math.PI / 2, 'sit', face, E.t, RY - .12); S.float.updateMatrixWorld(true);
    const fwd = V3(Math.cos(spin), 0, -Math.sin(spin)), side = V3(-fwd.z, 0, fwd.x);
    const sag = arms == null ? 0 : arms; const base = V3(x, RY + .25, z).addScaledVector(fwd, .28).addScaledVector(side, .05);
    const up = V3(0, 1, 0).lerp(fwd.clone().multiplyScalar(-1), sag * .9).normalize();
    S.broom.visible = true; S.broom.position.copy(base); S.broom.quaternion.setFromUnitVectors(V3(0, 1, 0), up);
    j.reach('R', base.clone().addScaledVector(up, .55), { hand: 'grip' }); j.reach('L', base.clone().addScaledVector(up, .25), { hand: 'grip' });
    const out = V3().crossVectors(up, side).normalize().multiplyScalar(-1); const wdir = V3(0, 0, 1);
    setSheet(base.clone().addScaledVector(up, .95), up, wdir.clone().add(out.multiplyScalar(.2)).normalize(), 1.3, .9, 1, sag);
    return j;
  }
  const beats = [
    [ // 0 Your friend Jacob wants to sail across the river.
      (E, u, s) => { const j = K.walk(K.j, [1.5, -31.5], [-.5, BANKZ + 4.8], s, { speed: 1.2, faceTo: Math.PI }); S.float.visible = true; S.float.position.set(-1.2, .35, BANKZ + 5.2); S.float.rotation.set(.3, 0, 0);
        j.act('point', E.t - W(0, 'across') + .2, { dir: [0, .2, -1] }); windLines(.6, -2, -55);
        mv([4.5, 2.0, -27.5], [4.2, 2.1, -28], [-1.0, .4, -38], [-1.2, .5, -39], E.smooth(u), 54); },
      // He sits in a pool float and holds up a bedsheet on a broom. Boom, he has a sailboat.
      (E, u, s) => { const k = E.cl((E.t - W(0, 'holds')) / 1.0, 0, 1); const j = floatRig(-2, BANKZ - 2.5, Math.PI / 2 + .3, E.t > W(0, 'Boom') ? 'proud' : 'focus', 1 - E.easeOutBack(k)); windLines(.5, -2, -50);
        mv([1.0, RY + 1.3, BANKZ - 5.0], [.8, RY + 1.35, BANKZ - 4.8], [-2, RY + .8, BANKZ - 2.5], [-2, RY + .9, BANKZ - 2.5], E.smooth(u), 52); },
      // The wind spins him around... and pushes him right back to the bank.
      (E, u, s) => { const t0 = W(0, 'spins') - .2, d = Math.max(0, E.t - t0), spin = Math.PI / 2 + .3 + 1.2 * d * d * .6 * (d < 2.2 ? 1 : 0) + (d >= 2.2 ? 1.2 * 2.2 * 2.2 * .6 + (d - 2.2) * 2.6 : 0);
        const tb = W(0, 'bank'), back = E.smooth(E.cl((E.t - W(0, 'pushes') + .3) / (tb - W(0, 'pushes') + .3), 0, 1)); const z = BANKZ - 2.5 + back * 2.3;
        floatRig(-2 + back * .6, z, spin, E.t > t0 ? 'scared' : 'focus', 0); windLines(1, -2, -48); if (E.t > tb && E.t < tb + .3) E.shake = .06; if (E.t > tb) K.splash([-1.4, RY, BANKZ - .2], E.t - tb, .5);
        mv([3.2, RY + 2.4, BANKZ - 6], [3.0, RY + 2.2, BANKZ - 5.6], [-1.6, RY + .4, BANKZ - 1.5], [-1.5, RY + .4, BANKZ - 1.2], E.smooth(u), 54); },
      // Jacob. Come on, bro.
      (E, u, s) => { const j = floatRig(-1.4, BANKZ - .2, Math.PI + 1.0, 'tired', .9); j.act('facepalm', E.t - W(0, 'Jacob', 1) - .3, { side: 'L' }); S.broom.visible = false; S.sheet.visible = false; faceCam(j, 1.5, .25, .1); }
    ],
    [ // 1 So he builds a real boat shape, long and pointed at the front,
      (E, u, s) => { const k = E.cl((E.t - W(1, 'builds') + .1) / 2.0, 0, 1); setB(1); boatAt(E.lp(-14, -3, E.easeOutBack(k, .8)), -46, 0, 0, (1 - k) * .05); S.boat.scale.setScalar(1);
        const j = J(-1, -37.5, Math.PI + .5, 'stand', 'focus'); j.act('present', E.t - W(1, 'boat'), { side: 'R' }); wakeAt(k < 1 ? 1 : 0);
        mv([1.5, 1.0, -37.5], [1.2, 1.0, -37.8], [-5, RY + .3, -46], [-3.5, RY + .5, -46], E.smooth(u), 50); },
      // so it cuts through the water. This is the hull.
      (E, u, s) => { setB(1); const x = -3 + s * 1.4; boatAt(x, -46, 0, 0, 0); wakeAt(1); S.drops.pts.visible = true; S.drops.set(q => { const tt = ((q[0] + E.t * 1.5) % 1) * .6, p = bw(2.4, 0, (q[1] > .5 ? 1 : -1) * .2); return [p.x - tt * .5, RY + .1 + tt * 1.2 - 4.9 * tt * tt, p.z + (q[1] > .5 ? 1 : -1) * tt * 2]; });
        const j = jacobIn(-1.4, .25, 0, 'sit', 'happy'); const k = E.smooth(u); const p = bw(0, 0, 0); look([p.x + E.lp(4.2, 1.5, k), RY + .6, p.z + 3.0], [p.x + E.lp(1.8, -.6, k), RY + .2, p.z], 50); }
    ],
    [ // 2 But he still has to hold the broom up, and his arms give out.
      (E, u, s) => { setB(2); boatAt(-1, -47, 0, .04, 0); const sag = E.cl((E.t - W(2, 'give') + .2) / .8, 0, 1); const j = jacobIn(-1.3, 0, 0, 'sit', sag > .1 ? 'tired' : 'pain');
        const sh = Math.sin(E.t * 24) * .012 * (1 - sag); const base = bw(-.95, .55, 0), up = V3(0, 1, 0).lerp(V3(-.4, .2, .9).normalize(), E.easeOut(sag) * .95).normalize();
        S.broom.visible = true; S.broom.position.copy(base); S.broom.quaternion.setFromUnitVectors(V3(0, 1, 0), up);
        j.reach('R', base.clone().addScaledVector(up, .6 + sh), { hand: 'grip' }); j.reach('L', base.clone().addScaledVector(up, .3 - sh), { hand: 'grip' });
        setSheet(base.clone().addScaledVector(up, 1.0), up, V3(0, 0, 1), 1.3, .9, 1 - sag * .6, sag); windLines(.5, 0, -52);
        const p = bw(-1, 0, 0); mv([p.x + 4.5, RY + 1.6, p.z - 3.8], [p.x + 4.2, RY + 1.5, p.z - 3.5], [p.x - .6, RY + 1.2, p.z], [p.x - .6, RY + 1.0, p.z], E.smooth(u), 50); },
      // It's giving laundry day.
      (E, u, s) => { setB(2); boatAt(-1, -47, 0, .04, 0); const j = jacobIn(-1.3, 0, 0, 'sit', 'tired'); const base = bw(-.95, .55, 0), up = V3(-.4, .2, .9).normalize();
        S.broom.visible = true; S.broom.position.copy(base); S.broom.quaternion.setFromUnitVectors(V3(0, 1, 0), up); setSheet(base.clone().addScaledVector(up, 1.0), up, V3(0, 0, 1), 1.3, .9, .2, 1);
        j.act('shrug', E.t - W(2, 'laundry') - .1); faceCam(j, 1.6, -.4, .12); }
    ],
    [ // 3 So he stands a tall pole in the boat, held up by steel wires.
      (E, u, s) => { const mk = E.cl((E.t - W(3, 'stands') + .1) / 1.6, 0, 1), rk = E.cl((E.t - W(3, 'wires') + .7) / .9, 0, 1); setB(3, { mast: mk, rig: rk }); boatAt(-1, -47, 0, 0, 0);
        const j = jacobIn(-1.0, -.35, .2, 'stand', 'focus', .14); j.act('lift', E.t - W(3, 'stands') - .3, { at: [bw(.2, 1.2, -.1), bw(.2, 1.5, .1)], up: mk }); if (mk > .95 && mk < 1) E.shake = .04;
        const p = bw(0, 0, 0); mv([p.x + 7, RY + 2.4, p.z + 7], [p.x + 6.6, RY + 2.8, p.z + 6.6], [p.x, RY + 3.2, p.z], [p.x, RY + 3.8, p.z], E.smooth(u), 56); },
      // This is the mast.
      (E, u, s) => { setB(3); boatAt(-1, -47, 0, 0, 0); jacobIn(-1.3, -.3, 0, 'sit', 'proud'); const p = bw(MASTX, DECKY, 0); const k = E.smooth(u);
        look([p.x + 1.6, p.y + .5, p.z + 1.4], [p.x, p.y + E.lp(2.5, 5.5, k), p.z], 56); }
    ],
    [ // 4 But the bottom of the sheet flaps all over the place.
      (E, u, s) => { setB(4); boatAt(-1, -47, 0, 0, 0); const m = bw(MASTX, 3.2, 0), up = V3(0, 1, 0); setSheet(m, up, V3(-.3, 0, 1).normalize(), 1.6, 2.2, 2.4, 0);
        const j = jacobIn(-1.3, 0, 0, 'sit', 'scared'); j.act('flinch', E.t - W(4, 'flaps') - .1); windLines(.8, 0, -52);
        const p = bw(0, 0, 0); mv([p.x - 3.5, RY + 2.4, p.z + 6.5], [p.x - 3.2, RY + 2.6, p.z + 6.2], [p.x, RY + 2.4, p.z], [p.x, RY + 2.6, p.z], E.smooth(u), 54); }
    ],
    [ // 5 So he hangs a real sail, with its bottom edge on a pole that swings out to the side.
      (E, u, s) => { const hs = E.cl((E.t - W(5, 'hangs') + .1) / 1.6, 0, 1), sw = E.smooth(E.cl((E.t - W(5, 'swings') + .1) / 1.2, 0, 1)); setB(5, { hoist: hs, boomA: sw * .55, camber: .3 + sw * .7 });
        boatAt(-1, -47, 0, 0, 0); const j = jacobIn(-1.6, .1, .3, 'sit', 'focus'); const hy = bw(MASTX - .05, 1.2, .1); j.act('pull', E.t - W(5, 'hangs') + .2, { at: hy });
        const p = bw(0, 0, 0); mv([p.x + 2, RY + 2.6, p.z + 9.5], [p.x + 2.2, RY + 3.0, p.z + 9.2], [p.x - .5, RY + 3.2, p.z], [p.x - .5, RY + 3.4, p.z], E.smooth(u), 56); },
      // This is the boom.
      (E, u, s) => { setB(5, { boomA: .55 }); boatAt(-1, -47, 0, 0, 0); jacobIn(-1.6, -.2, 0, 'sit', 'proud'); const g = bw(MASTX, BOOMY, 0), e = S.boom.localToWorld(V3(-BOOML, 0, 0)); const k = E.smooth(u);
        look([g.x - .6, g.y + .35, g.z - 2.4], [E.lp(g.x, e.x, .35 + k * .3), g.y - .05, E.lp(g.z, e.z, .35 + k * .3)], 50); }
    ],
    [ // 6 But the wind shoves the boat sideways, and it leans way over.
      (E, u, s) => { const t0 = W(6, 'shoves') - .1, d = Math.max(0, E.t - t0); const heel = E.cl(d * .6, 0, .62) + (E.t > W(6, 'leans') ? E.wobble(E.t - W(6, 'leans') - .8, .05, .8, 1.5) : 0);
        setB(6, { boomA: .5, camber: 1 }); const z = -50 + d * 1.0; boatAt(-1 + s * .8, z, 0, heel, 0); windLines(1, 0, -50);
        const j = jacobIn(-1.5, -.4, 0, 'sit', d > .5 ? 'scared' : 'calm'); j.reach('L', bw(-1.3, DECKY + .1, -.6), { hand: 'grip' }); j.reach('R', bw(-1.7, DECKY + .1, -.6), { hand: 'grip' });
        S.drops.pts.visible = d > .5; if (d > .5) S.drops.set(q => { const tt = ((q[0] + E.t) % 1) * .7, p = bw(-1 + (q[1] - .5) * 3, 0, .95); return [p.x, RY + .1 + tt * 1.5 - 4.9 * tt * tt, p.z + tt * 1.2]; });
        mv([5, RY + 2.0, -36.5], [4.8, RY + 2.1, -36.8], [-.5, RY + 2.0, -47.5], [.5, RY + 1.8, -46.5], E.smooth(u), 56); }
    ],
    [ // 7 So he bolts a deep, heavy fin under the boat.
      (E, u, s) => { const kk = E.cl((E.t - W(7, 'bolts') + .1) / 1.4, 0, 1); setB(7, { keel: kk, boomA: 0, hoist: .02 }); S.cradle.visible = true; boatAt(-6, -31, -.2, 0, 0, 1.55); S.boom.visible = true;
        if (kk > .9 && kk < 1) E.shake = .05; const kb = bw(.05, -.2, -.35); const j = J(kb.x - .2, kb.z - 1.1, 0, 'stand', 'focus'); S.wrench.visible = true;
        j.reach('R', kb.clone().add(V3(Math.sin(E.t * 7) * .05, 0, -.1)), { hand: 'grip' }); if (E.t > W(7, 'heavy')) { S.drops.pts.visible = false; }
        mv([-1.5, .9, -35.5], [-1.8, 1.0, -35.2], [-6, .6, -31], [-6, .5, -31], E.smooth(u), 52); },
      // This is the keel.
      (E, u, s) => { setB(7, { boomA: .45 }); const x = -6 + s * 1.2; boatAt(x, -55, 0, .08, 0); K.riverWater.material.opacity = .35; wakeAt(1);
        const p = bw(0, 0, 0); const k = E.smooth(u); look([p.x + 1.2, RY - .9, p.z + 4.6], [p.x - .1, RY - .9 + k * .2, p.z], 52); },
      // It stops the sideways slide and keeps the boat upright.
      (E, u, s) => { setB(7, { boomA: .45 }); boatAt(-2 + s * 1.6, -55, 0, .1, 0); wakeAt(1); windLines(.8, 0, -55); jacobIn(-1.5, -.3, 0, 'sit', 'happy').act('thumbsUp', E.t - W(7, 'upright'));
        const p = bw(0, 0, 0); mv([p.x + 3, RY + 2.5, p.z + 11], [p.x + 3.5, RY + 2.7, p.z + 10.5], [p.x, RY + 2.3, p.z], [p.x, RY + 2.3, p.z], E.smooth(u), 56); }
    ],
    [ // 8 But he can't steer. He paddles with his hand.
      (E, u, s) => { setB(8, { boomA: .45 }); const h = E.t * .45; boatAt(-2 + Math.cos(h) * 2, -55 + Math.sin(h) * 2, -h - Math.PI / 2 + .6, .06, 0);
        const j = jacobIn(-1.3, .55, -1.3, 'sit', 'focus'); const ph = (E.t * 1.6) % 1; const hp = bw(-1.3 + E.lp(.4, -.5, ph), E.lp(-.05, .25, Math.abs(ph - .5) * 2), 1.05 + .05); j.reach('R', hp, { hand: 'flat' });
        S.drops.pts.visible = true; S.drops.set(q => { const tt = ((q[0] + E.t * 2) % 1) * .4, p = bw(-1.5, 0, 1.1); return [p.x + (q[1] - .5) * .5, RY + .05 + tt * 1.6 - 4.9 * tt * tt, p.z + q[2] * .4]; });
        const p = bw(0, 0, 0); look([-2 + 5.5, RY + 2.6, -55 + 5.5], [p.x, RY + .6, p.z], 54); },
      // Bro thought he cooked.
      (E, u, s) => { setB(8, { boomA: .45 }); const h = E.t * .45; boatAt(-2 + Math.cos(h) * 2, -55 + Math.sin(h) * 2, -h - Math.PI / 2 + .6, .06, 0); const j = jacobIn(-1.3, .1, 0, 'sit', 'tired'); j.act('facepalm', E.t - W(8, 'thought'));
        faceCam(j, 1.5, .3, .1); }
    ],
    [ // 9 So he hangs a flat blade off the back,
      (E, u, s) => { const rd = E.cl((E.t - W(9, 'hangs') + .1) / 1.2, 0, 1); setB(9, { rud: rd, boomA: .45, tillerK: 0 }); boatAt(-3, -52, 0, .05, 0); if (rd > .9 && rd < 1) E.shake = .04;
        const j = jacobIn(-1.6, -.2, Math.PI, 'sit', 'focus'); j.act('present', E.t - W(9, 'blade'), { side: 'R' });
        const p = bw(-2.5, 0, 0); mv([p.x - 3.6, RY + 1.4, p.z + 2.8], [p.x - 3.4, RY + 1.5, p.z + 2.6], [p.x, RY + .1, p.z], [p.x, RY + .2, p.z], E.smooth(u), 52); },
      // with a handle to turn it. This is the rudder.
      (E, u, s) => { const tk = E.cl((E.t - W(9, 'handle') + .1) / .7, 0, 1), tg = E.t > W(9, 'turn') ? Math.sin((E.t - W(9, 'turn')) * 2.2) * .35 : 0;
        setB(9, { boomA: .45, tillerK: tk, tiller: tg }); boatAt(-3, -52, tg * .3, .05, 0); const j = jacobIn(-1.6, -.25, 0, 'sit', 'happy'); S.tiller.updateMatrixWorld(true);
        if (tk >= 1) j.reach('R', S.tiller.localToWorld(V3(1.0, .07, 0)), { hand: 'grip' });
        const p = bw(-2.4, 0, 0); mv([p.x - 1.8, RY + 1.6, p.z + 2.4], [p.x - 1.6, RY + 1.4, p.z + 2.2], [p.x + .4, RY + .2, p.z], [p.x + .3, RY + .0, p.z], E.smooth(u), 50); }
    ],
    [ // 10 But now he points straight into the wind.
      (E, u, s) => { const k = E.smooth(E.cl((E.t - W(10, 'points') + .2) / 1.8, 0, 1)); const h = E.lp(.5, Math.PI / 2, k); setB(10, { boomA: E.lp(.5, .05, k), camber: 1 - k * .7, luff: k });
        boatAt(-2 - (1 - k) * 2, -52 - k * .8, h, .1 * (1 - k), 0); const j = jacobIn(-1.6, -.25, 0, 'sit', 'focus'); S.tiller.updateMatrixWorld(true); j.reach('R', S.tiller.localToWorld(V3(1.0, .07, 0)), { hand: 'grip' }); windLines(1, -2, -56);
        mv([3.5, RY + 2.4, -46], [3.3, RY + 2.6, -46.4], [-2.5, RY + 2.0, -53], [-2.5, RY + 2.0, -53.5], E.smooth(u), 54); },
      // The sail flaps, and the boat stops dead.
      (E, u, s) => { setB(10, { boomA: .02, camber: .2, luff: 1.4 }); boatAt(-2, -52.8, Math.PI / 2, 0, 0); jacobIn(-1.6, -.25, 0, 'sit', 'shock');
        const m = bw(MASTX - .9, 3.2, 0); look([m.x + 3.8, m.y + .6, m.z + 1.6], [m.x, m.y + .1, m.z], 52); },
      // Sailors call that being in irons.
      (E, u, s) => { setB(10, { boomA: .02, camber: .2, luff: 1.2 }); boatAt(-2, -52.8, Math.PI / 2, 0, 0); const j = jacobIn(-1.6, -.25, 0, 'sit', 'tired'); j.act('shrug', E.t - W(10, 'irons') - .1);
        const h = head(j); look([h.x - .9, h.y + .25, h.z - 1.7], [h.x, h.y - .05, h.z], 44); }
    ],
    [ // 11 So he goes at an angle to the wind, with the sail curved like a wing,
      (E, u, s) => { const k = E.smooth(E.cl((E.t - W(11, 'goes') + .2) / 1.6, 0, 1)); const h = E.lp(Math.PI / 2, Math.PI / 4, k); setB(11, { boomA: E.lp(.02, .3, k), camber: E.lp(.2, 1.15, k), luff: 1 - k });
        const d = s * 1.6 * k; boatAt(-6 + d * Math.cos(h), -50 - d * Math.sin(h), h, .14 * k, 0); wakeAt(k); windLines(.8, -4, -54);
        const j = jacobIn(-1.6, -.4, 0, 'sit', 'focus'); S.tiller.updateMatrixWorld(true); j.reach('R', S.tiller.localToWorld(V3(1.0, .07, 0)), { hand: 'grip' });
        const m = bw(-3.5, 4.5, -4.5), t = bw(.2, 3.0, 0); look([m.x, m.y, m.z], [t.x, t.y, t.z], 54); },
      // and zigzags back and forth. This is tacking.
      (E, u, s) => { const T0 = W(11, 'zigzags') - .3, tt = Math.max(0, E.t - T0); const leg = 1.7, n = Math.floor(tt / leg), f = (tt % leg) / leg; const sp = 4.2;
        const P = [[-6, -50]]; for (let i = 0; i <= n + 1; i++) { const h = i % 2 ? Math.PI * .75 : Math.PI / 4; const p = P[P.length - 1]; P.push([p[0] + Math.cos(h) * sp * leg, p[1] - Math.sin(h) * sp * leg]); }
        const a = P[n], b = P[n + 1], hd = n % 2 ? Math.PI * .75 : Math.PI / 4, turn = f > .85 ? (f - .85) / .15 : 0; const hNext = (n + 1) % 2 ? Math.PI * .75 : Math.PI / 4;
        const h = E.lp(hd, hNext, E.smooth(turn)), side = (n % 2 ? -1 : 1), bA = E.lp(side * .3, -side * .3, E.smooth(turn));
        setB(11, { boomA: bA, camber: side * E.lp(1.15, -1.15, E.smooth(turn)) * (turn > .3 && turn < .7 ? .3 : 1), luff: turn > .2 && turn < .8 ? .8 : 0, tiller: turn > 0 ? side * .5 : 0 }); boatAt(E.lp(a[0], b[0], f), E.lp(a[1], b[1], f), h, side * .12 * (1 - turn * 2 > 0 ? 1 - turn * 2 : 0), 0);
        wakeAt(1); jacobIn(-1.6, -.4 * side, 0, 'sit', 'happy');
        S.trail.visible = true; { const g = S.trail.geometry.attributes.position, pts = []; for (let i = 0; i <= n; i++) pts.push(P[i]); pts.push([E.lp(a[0], b[0], f), E.lp(a[1], b[1], f)]);
          let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
          for (let c = 0; c <= 60; c++) { let dd = c / 60 * L, i = 0; while (i < seg.length - 1 && dd > seg[i]) { dd -= seg[i]; i++; } const q = seg[i] ? dd / seg[i] : 0; const x = E.lp(pts[i][0], pts[i + 1][0], q), z = E.lp(pts[i][1], pts[i + 1][1], q);
            const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], dl = Math.hypot(dx, dz) || 1; const w = .35; g.setXYZ(c, x - dz / dl * w, RY + .04, z + dx / dl * w); g.setXYZ(c + 61, x + dz / dl * w, RY + .04, z - dx / dl * w); } g.needsUpdate = true; }
        windLines(.7, -2, -58); look([-1, 12, -44], [-1, RY, -55], 58); }
    ],
    [ // 12 Now the neighbor is the one spinning in a pool float.
      (E, u, s) => { S.nbFloat.visible = true; const x = 4, z = -47; S.nbFloat.position.set(x, RY + .08, z); S.nbFloat.rotation.y = E.t * 2.2; const nb = S.nb; nb.root.visible = true; nb.root.position.set(x, RY - .12, z); nb.root.rotation.set(0, E.t * 2.2, 0); nb.pose('sit', E.t); nb.face('shock', E.t);
        setB(12, { boomA: .4 }); boatAt(-4 + s * 1.5, -52, 0, .1, 0); wakeAt(1); jacobIn(-1.6, -.4, 0, 'sit', 'happy').act('point', E.t - W(12, 'neighbor'), { dir: [1, .1, .4] });
        mv([x + 3.5, RY + 1.6, z + 4.5], [x + 3.2, RY + 1.7, z + 4.2], [x, RY + .4, z], [x - .5, RY + .5, z - 1], E.smooth(u), 50); },
      // Great job, Jacob. You built a sailboat. What should he build next?
      (E, u, s) => { S.nbFloat.visible = true; S.nbFloat.position.set(8, RY + .08, -48); S.nbFloat.rotation.y = E.t * 2.2; S.nb.root.visible = true; S.nb.root.position.set(8, RY - .12, -48); S.nb.root.rotation.set(0, E.t * 2.2, 0); S.nb.pose('sit', E.t); S.nb.face('happy', E.t);
        setB(12, { boomA: .4 }); boatAt(-1 + s * 1.1, -52, 0, .12, 0); wakeAt(1); windLines(.4, 0, -54); const j = jacobIn(-1.5, -.45, 1.4, 'wave', 'happy'); j.root.position.y = bw(0, .52, 0).y;
        const p = bw(0, 0, 0); mv([p.x + 2.5, RY + 2.4, p.z - 10.5], [p.x + 2.2, RY + 2.7, p.z - 10], [p.x + .6, RY + 2.6, p.z], [p.x + .6, RY + 2.7, p.z], E.smooth(u), 60); }
    ]
  ];
  const J = (x, z, ry, pose, face, y) => K.jacob(x, z, ry, pose || 'stand', face || 'calm', E.t, y);
  const cuts = [['He', 'The', 'Jacob'], ['cuts'], ["It's"], ['This'], [], ['This'], [], ['This', 'keeps'], ['Bro'], ['handle'], ['flaps', 'Sailors'], ['zigzags'], ['Great']];
  const pre = () => { K.reset(); S.float.visible = S.broom.visible = S.sheet.visible = false; S.nbFloat.visible = false; S.nb.root.visible = false; S.cradle.visible = false; S.wrench.visible = false;
    [S.wind, S.wake, S.drops].forEach(p => p.pts.visible = false); S.trail.visible = false; K.riverWater.material.opacity = .92; S.boat.scale.setScalar(1); K.j.root.quaternion.identity(); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setB(12, { boomA: .45 }); boatAt(-2, -52, .3, .1, 0); const p = bw(0, 0, 0); look([p.x + 5.5, RY + 2.6, p.z + 8.5], [p.x - .3, RY + 2.6, p.z], 52); },
    (E_, u, s) => { pre(); setB(12, { boomA: .45 }); boatAt(-2, -52, .3, .0, 0); const p = bw(-1.2, .4, 0); look([p.x + 2.4, p.y + 1.6, p.z + 2.6], [p.x, p.y, p.z], 50); },
    (E_, u, s) => { pre(); setB(12, { boomA: .45 }); S.cradle.visible = true; boatAt(-6, -31, -.2, 0, 0, 1.55); look([-2.5, 1.0, -27], [-6, 1.3, -31], 52); },
    (E_, u, s) => { pre(); floatRig(-2, BANKZ - 2.5, Math.PI / 2 + .3, 'happy', 0); look([1, RY + 1.6, BANKZ - 6], [-2, RY + .8, BANKZ - 2.5], 50); },
    (E_, u, s) => { pre(); setB(12, { boomA: .45 }); boatAt(-2, -52, .3, 0, 0); const j = jacobIn(-1.5, -.3, 1.3, 'sit', 'happy'); faceCam(j, 1.3, .25); },
  ];
  return { setup, beats, cuts, heroShots };
})();
