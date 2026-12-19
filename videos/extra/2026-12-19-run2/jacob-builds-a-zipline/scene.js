/* Jacob builds a zipline (build format). Set: the backyard (E.buildWorld, no river). The line runs from Jacob's house (front porch roof,
   z = -15) toward the neighbor's pool K.POOL (19, 0, -1) and on to the neighbor's side of the fence.
   Real reference (Zip Line Gear "Understanding zip line slope and sag" and install guides, backyard kit manuals): galvanized 3/8 in
   (9.5 mm) 7x19 WIRE ROPE (many thin wires twisted into strands, strands twisted around a core); ends looped around a THIMBLE and held
   by 3 U-bolt wire rope clips; ANCHORS = poles or trees able to take the cable's pull, poles set deep in concrete; tension with a
   winch or turnbuckle; designed SAG about 2 % of the span (a nearly straight cable needs an enormous pull to hold a rider, a small dip
   cuts that pull hugely); slope a few percent; TROLLEY = two side plates carrying two grooved sheaves (pulley wheels) that roll on the
   cable, with a handlebar and an attachment point; SEAT HARNESS (waist belt + leg loops) clipped to the trolley by two LANYARDS with
   locking carabiners; SPRING BRAKE = a big steel coil spring on the cable before the end, with a bumper the trolley hits; MAGNETIC
   (eddy-current) BRAKE = a metal fin on the trolley passes between rows of magnets without touching; the induced currents slow it,
   more strongly the faster it moves; LANDING PLATFORM = a low deck with steps under the end of the line.
   Our backyard line (stylised scale): span 37 m, start pole 6.2 m (cable 5.8 m) by the porch, end pole 4.0 m (cable 3.5 m) past the
   pool, sag 0.74 m (2 %), cable drawn 2.4 cm thick so it reads on a phone, trolley 26 cm long with 8 cm sheaves, spring 1.2 m x 18 cm,
   magnet channel 2.2 m, platform deck 1.6 x 1.8 m at 1.3 m with four steps.
   STAGE CHAIN (one visible change each):
     0 clothesline from his window to the neighbor's fence post + a coat hanger -> stretches, sags, drops him in the grass
     1 + steel wire rope (twisted strands, thimble and clips) replaces the clothesline, same window hook and fence post
     2   he pulls it tight -> the fence post rips out of the ground and lands in the neighbor's pool
     3 + two timber anchor poles rise in concrete footings (start pole with a hand winch and top sheave, end pole with a turnbuckle);
         the cable is strung between them
     4   cranked dead straight -> both poles bend toward each other
     5 + let out to a 2 % dip in the middle (sag); the poles straighten
     6   the coat hanger grinds on the steel (sparks, stick-slip)
     7 + trolley: two side plates, two grooved sheaves, handlebar
     8   halfway his arms give out -> he drops into the neighbor's pool
     9 + seat harness and two lanyards clipped to the trolley
    10   no brake -> he slams into the end pole
    11 + spring brake (coil + bumper) near the end; too fast -> it bottoms out and fires him back
    12 + magnetic brake: magnet channel hung before the end + copper fin on the trolley
    13 + landing platform with steps; he glides in and steps onto it (hero) */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const ROOF = 3.22;                                   // top of the porch roof
  const WIN = [-2, 5.45, -15.93], B0 = [30, 1.85, 6.83];
  const P1 = [-4.1, -15.6], PC = [19, -1];
  let D, N, L, P2, D0, N0, L0, RY, RY0;
  let M, CFG = null;
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const cyl = (g, r0, r1, h, mat, x, y, z, seg) => E.mesh(new T.CylinderGeometry(r0, r1, h, seg || 24), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Ln = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, Ln, seg || 10), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const setTube = (m, a, b) => { const v = V3(b.x - a.x, b.y - a.y, b.z - a.z), Ln = Math.max(.001, v.length()); m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); m.scale.set(1, Ln, 1); };
  function Rope(n, r, mat, parent) { const g = new T.CylinderGeometry(r, r, 1, 10, 1, true), segs = [];
    for (let i = 0; i < n; i++) { const m = new T.Mesh(g, mat); m.castShadow = true; m.userData.noOutline = true; parent.add(m); segs.push(m); }
    return { set(pts) { segs.forEach((m, i) => { m.visible = i < pts.length - 1; if (m.visible) setTube(m, pts[i], pts[i + 1]); }); } }; }
  const orient = (g, tg) => { const x = tg.clone().normalize(), z = V3().crossVectors(x, V3(0, 1, 0)).normalize(), y = V3().crossVectors(z, x); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); };

  function mats() {
    const strand = E.canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#8d9297'; c.fillRect(0, 0, w, h); for (let y = -w; y < h + w; y += 16) { const g = c.createLinearGradient(0, y, w, y + w * .7); g.addColorStop(0, '#5f646a'); g.addColorStop(.5, '#d7dadd'); g.addColorStop(1, '#5f646a'); c.fillStyle = g; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + w * .7); c.lineTo(w, y + w * .7 + 12); c.lineTo(0, y + 12); c.fill(); } });
    strand.wrapS = strand.wrapT = T.RepeatWrapping; strand.repeat.set(1, 30);
    M = { wire: new T.MeshStandardMaterial({ map: strand, bumpMap: strand, bumpScale: .01, metalness: .75, roughness: .38, envMap: K.env, envMapIntensity: 1 }),
      line: K.real('fabric', 0xf1eee4, { repeat: [1, 20] }), hanger: K.real('chrome', 0xc9ced3),
      pole: K.real('wood', 0x7d6a52, { repeat: [1, 4], dirt: .3 }), poleEnd: K.real('wood', 0x9b8462), fpost: K.real('wood', 0xe9dfca, { repeat: [1, 2], dirt: .2 }),
      conc: K.real('concrete', 0xb3aea4, { repeat: [1, .5] }), galv: K.real('metal', 0xb5bbc0, { dirt: .15 }), steel: K.real('metal', 0x8d949b), dark: K.real('metal', 0x3a3e43),
      paint: K.real('paint', 0x2d5d8a), red: K.real('paint', 0xb8432f), rub: K.real('rubber', 0x1d1e21), alu: K.real('paint', 0x2f5f9e, { clearcoatRoughness: .35 }), aluB: K.real('metal', 0xc7ccd1, { repeat: [.3, .3] }), chan: K.real('paint', 0xb9bec4, { clearcoatRoughness: .5 }),
      copper: K.real('metal', 0xb8733c), magnet: K.real('paint', 0x2a2c30), orange: K.real('plastic', 0xe2702a), web: K.real('fabric', 0x2b3442, { repeat: [1, 4] }), webR: K.real('fabric', 0xc2372d, { repeat: [1, 4] }),
      deck: K.real('wood', 0xa88a62, { repeat: [1, 2], dirt: .25 }), deckD: K.real('wood', 0x8a6e4c, { repeat: [1, 2], dirt: .3 }), mat: K.real('rubber', 0x2c2e30, { repeat: [3, 3] }),
      dirt: E.std(0x4a3726, { roughness: 1 }), hole: E.std(0x1c140c, { roughness: 1 }) };
  }

  /* ---------- the cable: y(u) = straight chord - sag parabola - rider dip (point load) ---------- */
  function cy(c, u) { const ru = c.ru == null ? -1 : c.ru; let y = c.A.y + (c.B.y - c.A.y) * u - 4 * c.sag * u * (1 - u);
    if (ru > 0 && ru < 1 && c.dip) y -= c.dip * (u < ru ? u / ru : (1 - u) / (1 - ru)); return Math.max(c.floor == null ? .03 : c.floor, y); }
  function at(c, u) { return V3(E.lp(c.A.x, c.B.x, u), cy(c, u), E.lp(c.A.z, c.B.z, u)); }
  function pts(c, n, u1) { u1 = u1 == null ? 1 : u1; const us = []; for (let i = 0; i <= n; i++) us.push(i / n * u1); if (c.ru > 0 && c.ru < u1) us.push(c.ru); us.sort((a, b) => a - b); return us.map(u => at(c, u)); }
  const tan = (c, u) => at(c, Math.min(1, u + .004)).sub(at(c, Math.max(0, u - .004)));

  /* ---------- builders ---------- */
  function hookAt(g, x, y, z) { const h = new T.Group(); h.position.set(x, y, z); g.add(h); box(h, .1, .14, .02, .005, M.galv, 0, 0, -.005); K.bolts(h, [[-.03, .045, .01], [.03, -.045, .01]], .009);
    const e = E.mesh(new T.TorusGeometry(.035, .008, 8, 20), M.galv, h, 0, 0, .05); e.rotation.y = Math.PI / 2; cyl(h, .007, .007, .05, M.galv, 0, 0, .025).rotation.x = Math.PI / 2; return h; }
  // cable end: thimble + 3 U-bolt clips + tail; local x points along the cable away from the eye
  function termination(g) { const t = new T.Group(); g.add(t);
    const th = E.mesh(new T.TorusGeometry(.05, .012, 10, 24, Math.PI * 1.5), M.galv, t, .05, 0, 0); th.rotation.z = Math.PI * .75; th.scale.set(1.3, 1, 1);
    tube(t, [.1, .012, 0], [.55, .012, 0], .012, M.wire, 12); tube(t, [.1, -.012, 0], [.42, -.012, 0], .012, M.wire, 12);
    [.18, .26, .34].forEach(x => { const u = E.mesh(new T.TorusGeometry(.024, .006, 8, 16, Math.PI), M.galv, t, x, .0, .0); u.rotation.y = Math.PI / 2; u.rotation.x = Math.PI;
      box(t, .03, .016, .06, .004, M.galv, x, -.026, 0); [-1, 1].forEach(s => cyl(t, .009, .009, .014, M.steel, x, -.038, s * .024, 6)); });
    // frayed tail: the strands unlay at the cut end
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const p = []; for (let i = 0; i <= 10; i++) { const s = i / 10, r = .007 + s * s * .02; p.push(V3(.42 + s * .07, -.012 + Math.cos(a + s * 2.5) * r, Math.sin(a + s * 2.5) * r)); }
      E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 12, .0035, 6), M.aluB, t, 0, 0, 0); }
    return t; }
  function build() {
    const g = S.world = K.prop(new T.Group());
    // clothesline + its window hook
    S.hook = hookAt(g, WIN[0], WIN[1], WIN[2] + .02);
    S.cl = Rope(44, .009, M.line, g); S.wr = Rope(44, .017, M.wire, g); S.vr = Rope(2, .015, M.wire, g); S.chord = Rope(2, .014, new T.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: .85 }), g);
    S.termW = termination(g);
    // fence post on the neighbor's far fence (4x4, eye bolt)
    S.fpost = new T.Group(); g.add(S.fpost); box(S.fpost, .1, 2.0, .1, .01, M.fpost, 0, 1.0 - .15, 0); E.mesh(new T.ConeGeometry(.075, .12, 4), M.fpost, S.fpost, 0, 1.91, 0).rotation.y = Math.PI / 4;
    const eb = E.mesh(new T.TorusGeometry(.03, .007, 8, 16), M.galv, S.fpost, 0, 1.73, .09); S.clod = E.mesh(new T.SphereGeometry(.22, 14, 10), M.dirt, S.fpost, 0, -.15, 0); S.clod.scale.set(1, .8, 1);
    S.fhole = E.mesh(new T.CircleGeometry(.2, 16), M.hole, g, B0[0], .015, B0[2]); S.fhole.rotation.x = -Math.PI / 2;
    // anchor poles
    const pole = (h, x, z) => { const p = new T.Group(); p.position.set(x, 0, z); p.rotation.y = Math.atan2(-D.z, D.x); g.add(p); const s = new T.Group(); p.add(s);
      E.mesh(K.lathe([[.17, -.02], [.165, 1], [.15, h * .6], [.14, h], [0, h + .005]], 32), M.pole, s, 0, 0, 0);
      E.mesh(new T.CylinderGeometry(.15, .15, .04, 32), M.poleEnd, s, 0, h + .01, 0);
      const cap = E.mesh(K.lathe([[.158, -.06], [.155, 0], [.12, .05], [0, .06]], 32), M.galv, s, 0, h, 0);
      for (let k = 0; k < 7; k++) { const a = k * 1.9; E.mesh(new T.BoxGeometry(.004, E.R2(.4, 1.2), .01), E.std(0x4b3d2c, { roughness: 1 }), s, Math.cos(a) * .158, E.R2(.8, h - .8), Math.sin(a) * .158).rotation.y = -a; } // checks in the timber
      const tag = K.decal('ANCHOR', .16, .07, '#e9c84a', '#1b1d22'); tag.position.set(0, 1.7, .158); s.add(tag);
      const col = E.mesh(K.lathe([[0, -.02], [.46, -.02], [.42, .05], [.3, .13], [0, .14]], 40), M.conc, p, 0, 0, 0);
      p.userData.s = s; p.userData.h = h; return p; };
    S.p1 = pole(6.0, P1[0], P1[1]); S.p2 = pole(4.0, P2.x, P2.z);
    // start pole: top sheave block (cable comes up from the winch, over the sheave, out along the line); winch on the camera side
    { const s = S.p1.userData.s, tg = new T.Group(); tg.position.set(0, 5.62, 0); s.add(tg); S.p1top = tg;
      const sv = new T.Group(); sv.position.set(.17, 0, 0); tg.add(sv);
      [-1, 1].forEach(k => box(sv, .2, .26, .012, .01, M.paint, .02, -.02, k * .03));
      E.mesh(K.lathe([[.03, -.018], [.075, -.022], [.068, 0], [.075, .022], [.03, .018]], 32), M.galv, sv, .02, 0, 0).rotation.x = Math.PI / 2;
      cyl(sv, .012, .012, .09, M.steel, .02, 0, 0, 12).rotation.x = Math.PI / 2; K.bolts(sv, [[.02, 0, .047], [.02, 0, -.047], [-.06, -.11, .04], [-.06, -.11, -.04]], .011);
      tube(tg, [-.16, .05, 0], [.17, .05, 0], .018, M.galv); [-1, 1].forEach(k => cyl(tg, .03, .03, .02, M.galv, k * .165, .05, 0, 6).rotation.z = Math.PI / 2);
      const w = S.winch = new T.Group(); w.position.set(0, 1.1, .17); s.add(w);
      box(w, .2, .3, .02, .006, M.paint, 0, 0, 0); K.bolts(w, [[-.07, .12, .014], [.07, .12, .014], [-.07, -.12, .014], [.07, -.12, .014]], .012);
      [-1, 1].forEach(k => { const pl = box(w, .02, .2, .16, .006, M.paint, k * .08, 0, .09); });
      cyl(w, .05, .05, .15, M.dark, 0, 0, .1).rotation.z = Math.PI / 2; const wound = cyl(w, .066, .066, .13, M.wire, 0, 0, .1); wound.rotation.z = Math.PI / 2;
      const gear = cyl(w, .085, .085, .012, M.steel, -.1, 0, .1, 36); gear.rotation.z = Math.PI / 2;
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; box(w, .012, .02, .016, .002, M.steel, -.1, Math.cos(a) * .09, .1 + Math.sin(a) * .09).rotation.x = a; }
      box(w, .02, .07, .02, .004, M.red, -.12, .09, .03).rotation.x = .5;   // ratchet pawl
      const cr = S.crank = new T.Group(); cr.position.set(-.13, 0, .1); w.add(cr); box(cr, .02, .03, .2, .006, M.dark, 0, 0, .09); const kn = cyl(cr, .018, .018, .1, M.rub, -.05, 0, .18, 16); kn.rotation.z = Math.PI / 2;
      const lb = K.decal('HAND WINCH', .14, .04, '#f2f2ec', '#1b1d22'); lb.position.set(0, .12, .011); w.add(lb); }
    // end pole: through-bolt eye nut + turnbuckle
    { const s = S.p2.userData.s, tg = new T.Group(); tg.position.set(0, 3.5, 0); s.add(tg); S.p2top = tg;
      tube(tg, [-.2, 0, 0], [.2, 0, 0], .016, M.galv); [-1, 1].forEach(k => cyl(tg, .03, .03, .025, M.galv, k * .17, 0, 0, 6).rotation.z = Math.PI / 2);
      const tb = S.turn = new T.Group(); tg.add(tb);
      const e = E.mesh(new T.TorusGeometry(.035, .009, 8, 18), M.galv, tb, -.2, 0, 0); e.rotation.x = Math.PI / 2;
      tube(tb, [-.24, 0, 0], [-.52, 0, 0], .009, M.galv); [-1, 1].forEach(k => tube(tb, [-.3, 0, k * .022], [-.46, 0, k * .022], .007, M.galv));
      cyl(tb, .022, .022, .03, M.galv, -.3, 0, 0, 12).rotation.z = Math.PI / 2; cyl(tb, .022, .022, .03, M.galv, -.46, 0, 0, 12).rotation.z = Math.PI / 2;
      const e2 = E.mesh(new T.TorusGeometry(.035, .009, 8, 18), M.galv, tb, -.56, 0, 0); e2.rotation.x = Math.PI / 2; }
    S.term1 = termination(g); S.term2 = termination(g);
    // floating fence post (after it lands in the pool)
    S.float = new T.Group(); g.add(S.float); box(S.float, .1, 2.0, .1, .01, M.fpost, 0, 0, 0); E.mesh(new T.SphereGeometry(.2, 12, 8), M.dirt, S.float, 0, -1.05, 0).scale.set(1, .8, 1);
  }
  function hanger() { const h = S.hanger = new T.Group(); E.scene.add(h); h.visible = false; const r = .005;
    const hk = E.mesh(new T.TorusGeometry(.035, r, 8, 24, Math.PI * 1.35), M.hanger, h, 0, .0, 0); hk.rotation.z = -Math.PI * .2; hk.position.set(.0, -.01, 0);
    tube(h, [.03, -.03, 0], [0, -.075, 0], r, M.hanger, 8); const tw = E.mesh(new T.CylinderGeometry(r * 1.6, r * 1.6, .03, 8), M.hanger, h, 0, -.085, 0);
    tube(h, [0, -.095, 0], [-.21, -.26, 0], r, M.hanger, 8); tube(h, [0, -.095, 0], [.21, -.26, 0], r, M.hanger, 8); tube(h, [-.21, -.26, 0], [.21, -.26, 0], r, M.hanger, 8);
    [-1, 1].forEach(k => E.mesh(new T.SphereGeometry(r * 1.4, 8, 6), M.hanger, h, k * .21, -.26, 0)); }
  function trolley() { const g = S.trol = new T.Group(); E.scene.add(g); g.visible = false; S.tparts = [];
    const part = () => { const p = new T.Group(); g.add(p); S.tparts.push(p); return p; };
    const sh = new T.Shape(); sh.moveTo(-.13, -.06); sh.lineTo(-.13, .06); sh.absarc(-.07, .06, .06, Math.PI, Math.PI / 2, true); sh.lineTo(.07, .12); sh.absarc(.07, .06, .06, Math.PI / 2, 0, true); sh.lineTo(.13, -.06); sh.lineTo(.04, -.17); sh.lineTo(-.04, -.17); sh.lineTo(-.13, -.06);
    [[.07, .045], [-.07, .045]].forEach(q => { const hl = new T.Path(); hl.absarc(q[0], q[1], .012, 0, Math.PI * 2, true); sh.holes.push(hl); });
    { const hl = new T.Path(); hl.absarc(0, -.13, .02, 0, Math.PI * 2, true); sh.holes.push(hl); } { const hl = new T.Path(); hl.absarc(0, -.03, .025, 0, Math.PI * 2, true); sh.holes.push(hl); }
    const pg = new T.ExtrudeGeometry(sh, { depth: .007, bevelEnabled: true, bevelThickness: .002, bevelSize: .002, bevelSegments: 2 });
    S.plates = [-1, 1].map(k => { const p = part(); E.mesh(pg, M.alu, p, 0, 0, k > 0 ? .022 : -.029); const lb = K.decal('ZIP', .05, .02, '#1e3d66', '#e8eef5'); lb.position.set(0, .085, k * .031); if (k < 0) lb.rotation.y = Math.PI; p.add(lb); p.userData.k = k; return p; });
    S.sheaves = [.07, -.07].map(x => { const p = part(); p.position.set(x, .045, 0); const w = E.mesh(K.lathe([[.012, -.016], [.04, -.016], [.044, -.012], [.034, 0], [.044, .012], [.04, .016], [.012, .016]], 40), M.aluB, p, 0, 0, 0); w.rotation.x = Math.PI / 2;
      cyl(p, .013, .013, .06, M.steel, 0, 0, 0, 12).rotation.x = Math.PI / 2; [-1, 1].forEach(k => cyl(p, .011, .011, .008, M.steel, 0, 0, k * .035, 6).rotation.x = Math.PI / 2);
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; E.mesh(new T.SphereGeometry(.004, 6, 4), M.steel, p, Math.cos(a) * .025, Math.sin(a) * .025, .017); } p.userData.w = w; return p; });
    { const p = part(); [-.03, .03].forEach(x => { cyl(p, .007, .007, .065, M.steel, x, -.1, 0, 8).rotation.x = Math.PI / 2; }); cyl(p, .018, .018, .05, M.rub, 0, -.03, 0, 16).rotation.x = Math.PI / 2;   // spacer + rubber spacer roller
      tube(p, [0, -.17, 0], [0, -.3, 0], .014, M.dark); tube(p, [-.2, -.3, 0], [.2, -.3, 0], .015, M.dark, 14);
      [-1, 1].forEach(k => { const gr = cyl(p, .022, .022, .12, M.rub, k * .13, -.3, 0, 16); gr.rotation.z = Math.PI / 2; for (let i = 0; i < 5; i++) { const r = E.mesh(new T.TorusGeometry(.022, .003, 6, 16), M.rub, p, k * (.08 + i * .025), -.3, 0); r.rotation.y = Math.PI / 2; } });
      S.tHandle = p; }
    // carabiners (two, on the bottom hole) and the brake fin
    S.carab = [-1, 1].map(k => { const c = new T.Group(); c.position.set(0, -.13, k * .045); g.add(c); const r = E.mesh(new T.TorusGeometry(.03, .005, 8, 24), M.aluB, c, 0, -.035, 0); r.scale.set(.75, 1.25, 1);
      box(c, .008, .03, .012, .002, M.orange, .022, -.035, 0); return c; });
    S.fin = new T.Group(); g.add(S.fin); box(S.fin, .24, .14, .008, .003, M.copper, 0, .19, 0); K.bolts(S.fin, [[-.08, .13, .006], [.08, .13, .006], [-.08, .13, -.006], [.08, .13, -.006]], .006);
  }
  function harness() { const j = K.j; S.harness = [];
    const belt = new T.Group(); j.hips.add(belt); S.harness.push(belt); const b = E.mesh(new T.TorusGeometry(.175, .022, 8, 40), M.web, belt, 0, .07, 0); b.rotation.x = Math.PI / 2; b.scale.set(1, .78, 1.2);
    box(belt, .07, .05, .02, .005, M.aluB, 0, .07, .14); const bl = E.mesh(new T.TorusGeometry(.035, .01, 8, 20), M.webR, belt, 0, .0, .15); S.belay = bl;
    S.legLoops = [j.lL.hp, j.lR.hp].map(hp => { const lg = new T.Group(); hp.add(lg); S.harness.push(lg); const l = E.mesh(new T.TorusGeometry(.085, .018, 8, 30), M.web, lg, 0, -.12, 0); l.rotation.x = Math.PI / 2 - .15; return lg; });
    S.lany = [0, 1].map(() => { const m = new T.Mesh(new T.CylinderGeometry(.012, .012, 1, 8), M.webR); m.scale.z = .35; E.scene.add(m); m.visible = false; return m; }); }
  function spring() { const g = S.spr = new T.Group(); E.scene.add(g); g.visible = false; const coil = S.coil = new T.Group(); g.add(coil);
    const p = []; const turns = 14; for (let i = 0; i <= turns * 24; i++) { const a = i / 24 * Math.PI * 2; p.push(V3(i / (turns * 24), Math.cos(a) * .085, Math.sin(a) * .085)); }
    E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), turns * 24, .013, 8), K.real('paint', 0x2f6b3e), coil, 0, 0, 0);
    S.bump = new T.Group(); g.add(S.bump); const bp = cyl(S.bump, .11, .11, .1, M.rub, -.05, 0, 0, 32); bp.rotation.z = Math.PI / 2; const fl = cyl(S.bump, .1, .1, .02, M.galv, .005, 0, 0, 32); fl.rotation.z = Math.PI / 2;
    const st = cyl(g, .07, .07, .08, M.galv, 0, 0, 0, 24); st.rotation.z = Math.PI / 2; S.stopC = st; K.bolts(g, [[0, .07, .02], [0, .07, -.02]], .01);
    const lb = K.decal('BRAKE', .1, .035, '#f2c14e', '#1b1d22'); lb.position.set(-.05, 0, .112); S.bump.add(lb); }
  function magbrake() { const g = S.mag = new T.Group(); E.scene.add(g); g.visible = false; const Lc = 2.2;
    const u = S.magU = new T.Group(); g.add(u);
    [-1, 1].forEach(k => { box(u, Lc, .2, .012, .004, M.chan, 0, .24, k * .04); for (let i = 0; i < 18; i++) box(u, .1, .09, .014, .004, i % 2 ? M.magnet : M.red, -Lc / 2 + .07 + i * .12, .22, k * .026); });
    box(u, Lc, .012, .1, .004, M.chan, 0, .345, 0); [-1, 1].forEach(k => [-1, 1].forEach(q => { const fl = box(u, .25, .18, .012, .004, M.chan, k * (Lc / 2 + .1), .24, q * .06); fl.rotation.y = -k * q * .4; }));
    const lb = K.decal('MAGNETIC BRAKE', .5, .06, '#1b1d22', '#f2c14e'); lb.position.set(0, .27, .047); u.add(lb); const lb2 = lb.clone(); lb2.position.z = -.047; lb2.rotation.y = Math.PI; u.add(lb2);
    S.magRods = [-.8, .8].map(x => tube(u, [x, .35, 0], [x, .9, 0], .012, M.galv)); tube(u, [-1.0, .9, 0], [1.0, .9, 0], .03, M.steel);
    S.beam = Rope(1, .04, M.steel, g); S.bpost = Rope(1, .05, M.galv, g); S.arm = Rope(1, .035, M.steel, g); S.magBase = cyl(g, .25, .3, .12, M.conc, 0, 0, 0); }
  function platform() { const g = S.plat = new T.Group(); E.scene.add(g); g.visible = false; const H = 1.3, Wd = 1.6, Dd = 1.8; S.platParts = [];
    const legs = new T.Group(); g.add(legs); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { box(legs, .1, H, .1, .01, M.deckD, q[0] * (Wd / 2 - .06), H / 2, q[1] * (Dd / 2 - .06)); cyl(legs, .1, .12, .1, M.conc, q[0] * (Wd / 2 - .06), .05, q[1] * (Dd / 2 - .06), 16); });
    [-1, 1].forEach(k => { const br = box(legs, .04, 1.4, .09, .005, M.deckD, k * (Wd / 2 - .06), H * .5, 0); br.rotation.x = .85 * k; });
    const deck = new T.Group(); g.add(deck); [-1, 1].forEach(k => { box(deck, Wd, .18, .04, .005, M.deckD, 0, H - .13, k * (Dd / 2 - .02)); box(deck, .04, .18, Dd, .005, M.deckD, k * (Wd / 2 - .02), H - .13, 0); });
    for (let i = 0; i < 9; i++) box(deck, .135 * 1.0 + .03, .03, Dd, .004, M.deck, -Wd / 2 + .1 + i * (Wd - .2) / 8, H - .02, 0);
    box(deck, Wd * .8, .012, Dd * .6, .006, M.mat, 0, H + .003, 0);
    const rail = new T.Group(); g.add(rail); [-1, 0, 1].forEach(q => box(rail, .07, .95, .07, .008, M.deckD, q * (Wd / 2 - .05), H + .47, -(Dd / 2 - .04))); box(rail, Wd, .06, .07, .008, M.deck, 0, H + .95, -(Dd / 2 - .04)); box(rail, Wd, .06, .04, .006, M.deck, 0, H + .5, -(Dd / 2 - .04));
    [-1, 1].forEach(k => { box(rail, .07, .95, .07, .008, M.deckD, k * (Wd / 2 - .05), H + .47, Dd / 2 - .04); box(rail, .4, .06, .07, .008, M.deck, k * (Wd / 2 - .22), H + .95, Dd / 2 - .04); });
    const sign = K.decal('LANDING', .36, .1, '#f2c14e', '#1b1d22'); sign.position.set(0, H + .72, -(Dd / 2 - .085)); sign.rotation.y = 0; rail.add(sign);
    const st = new T.Group(); g.add(st); [-1, 1].forEach(k => { const sg = box(st, .05, .24, 1.9, .006, M.deckD, k * .45, .62, Dd / 2 + .7); sg.rotation.x = .75; });
    for (let i = 0; i < 4; i++) box(st, .95, .04, .26, .006, M.deck, 0, .26 + i * .26, Dd / 2 + 1.3 - i * .3);
    S.platParts = [legs, deck, rail, st]; }
  function setup() { T = E.THREE; K = E.buildWorld(E, {}); mats();
    const dv = V3(PC[0] - P1[0], 0, PC[1] - P1[1]).normalize(); D = dv; N = V3(-D.z, 0, D.x); L = 37; P2 = V3(P1[0] + D.x * L, 0, P1[1] + D.z * L); RY = Math.atan2(N.x, N.z);
    D0 = V3(B0[0] - WIN[0], 0, B0[2] - WIN[2]); L0 = D0.length(); D0.normalize(); N0 = V3(-D0.z, 0, D0.x); RY0 = Math.atan2(N0.x, N0.z);
    K.yardGroup.children.forEach(c => { if (c.isGroup && Math.abs(c.position.x - 9) < .01 && Math.abs(c.position.z + 9) < .01) c.visible = false; });   // the tree on the line's path
    build(); hanger(); trolley(); harness(); spring(); magbrake(); platform();
    const Pp = (n, o) => { const q = E.particles(n, o); E.scene.add(q.pts); q.pts.visible = false; return q; };
    S.sparks = Pp(160, { color: 0xffb347, size: .05, opacity: 1, additive: true }); S.dirtP = Pp(120, { color: 0x5c4a35, size: .1, opacity: 1 }); S.drip = Pp(120, { color: 0xd8f2ff, size: .06, opacity: .9 }); }

  /* ---------- state ---------- st: stage; o: grow (wire 0..1), sag, dip, ru, rip (age), bend, up (poles 0..1), spr (0..1 build), comp (0..1), mag (0..1), fin (0..1), plat (0..1), troll (0..1) */
  function setK(st, o) {
    o = o || {}; S.world.visible = true; CFG = null;
    S.hook.visible = st <= 2; S.cl = S.cl; const fp = st <= 2;
    S.fpost.visible = fp && !(o.rip > 1.15); S.fhole.visible = st === 2 && o.rip > 0;
    S.float.visible = (st === 2 && o.rip > 1.15) || st >= 3;
    S.float.position.set(PC[0] + 1.2, .3 + Math.sin(E.t * 1.6) * .02, PC[1] + .6); S.float.rotation.set(Math.PI / 2, 0, .6 + Math.sin(E.t * .7) * .05);
    S.p1.visible = S.p2.visible = st >= 3; S.termW.visible = st === 1 || st === 2;
    S.term1.visible = S.term2.visible = st >= 3;
    // fence post rip: tilts toward the house, then flies along the cable and lands in the pool
    S.fpost.position.set(B0[0], 0, B0[2]); S.fpost.rotation.set(0, 0, 0); S.clod.visible = false;
    if (fp && o.tilt) { S.fpost.rotateOnWorldAxis(N0, 0); S.fpost.rotateOnWorldAxis(V3(D0.z, 0, -D0.x), -o.tilt); }
    if (fp && o.rip > 0) { const a = Math.min(1.15, o.rip) / 1.15, P0 = V3(B0[0], 0, B0[2]), P1v = V3(PC[0] + 1.2, -.6, PC[1] + .6); S.clod.visible = true;
      S.fpost.position.lerpVectors(P0, P1v, a); S.fpost.position.y = E.lp(0, -.6, a) + Math.sin(a * Math.PI) * 5.5; S.fpost.rotation.set(0, 0, 0); S.fpost.rotateOnWorldAxis(V3(D0.z, 0, -D0.x), -(.35 + a * 4.2)); }
    let A, B;
    if (st <= 2) { A = V3(WIN[0], WIN[1] - .04, WIN[2] + .07); S.fpost.updateMatrixWorld(true); S.float.updateMatrixWorld(true);
      B = S.fpost.visible ? S.fpost.localToWorld(V3(0, 1.73, .09)) : S.float.localToWorld(V3(0, .88, .09)); }
    else { const bend = st >= 3 ? (o.bend || 0) : 0, h = E.cl(o.up == null ? 1 : o.up, 0, 1);
      [[S.p1, 1], [S.p2, -1]].forEach(([p, k], i) => { const s = p.userData.s, uu = E.cl(h * 1.7 - i * .7, 0, 1); s.scale.set(1, Math.max(.02, E.easeOutBack(uu, 1.2)), 1); p.visible = uu > 0;
        p.children[1].scale.setScalar(Math.max(.01, E.easeOut(E.cl(uu * 2, 0, 1)))); s.rotation.set(0, 0, 0); if (bend) s.rotateOnWorldAxis(V3(D.z, 0, -D.x), -k * bend * .16); });
      S.p1.updateMatrixWorld(true); S.p2.updateMatrixWorld(true); A = S.p1top.localToWorld(V3(.19, .07, 0)); B = S.p2top.localToWorld(V3(-.6, 0, 0)); }
    const c = CFG = { A, B, sag: o.sag == null ? (st <= 2 ? .2 : st === 4 ? .02 : .74) : o.sag, ru: o.ru, dip: o.dip || 0, floor: st <= 2 ? .03 : .03 };
    // rope meshes
    const n = 40; S.cl.set(st === 0 ? pts(c, n) : []);
    const g1 = st === 1 && o.grow != null ? E.cl(o.grow, 0, 1) : 1; S.wr.set(st >= 1 ? pts(c, n, g1) : []);
    if (st >= 1 && st <= 2) { orient(S.termW, at(c, .004).sub(A)); S.termW.position.copy(A); }
    if (st >= 3) { const w = S.winch, s1 = S.p1top.localToWorld(V3(.19, .02, 0)), wd = w.localToWorld(V3(0, .066, .1)); S.vr.set([wd, s1]);
      orient(S.term1, tan(c, .01)); S.term1.position.copy(A); S.term1.visible = false;
      S.term2.position.copy(B); orient(S.term2, tan(c, .99).negate()); S.turn.rotation.x = o.turnA || 0; S.crank.rotation.x = o.crankA || 0; }
    else S.vr.set([]);
    S.chord.set(o.chord ? [A.clone().lerp(B, .12), B.clone().lerp(A, .12)] : []); if (o.chord) S.chord.set([A.clone().lerp(B, .12), B.clone().lerp(A, .12)]); S.chordOp = o.chord || 0;
    if (S.chordOp) { /* fade */ }
    // spring brake near the end pole
    S.spr.visible = st >= 11 && (o.spr == null || o.spr > 0); if (S.spr.visible) { const uS = 1 - .4 / L, uE = 1 - 1.6 / L, pS = at(c, uS), tg = tan(c, uS).negate(); S.spr.position.copy(pS); orient(S.spr, tg);
      const grow = o.spr == null ? 1 : E.spring(o.spr, 1.6, .5), comp = o.comp || 0, len = Math.max(.08, 1.2 * grow * (1 - .86 * comp)); S.coil.scale.set(len, 1, 1); S.bump.position.x = len + .05; S.springLen = len; }
    S.mag.visible = st >= 12 && (o.mag == null || o.mag > 0); if (S.mag.visible) { const uc = 1 - 3.5 / L, pc = at(c, uc), tg = tan(c, uc); const dr = o.mag == null ? 0 : 1 - E.easeOutBack(E.cl(o.mag, 0, 1), 1.3);
      S.magU.position.set(0, dr * 2.2, 0); S.mag.position.copy(pc); orient(S.mag, tg); S.mag.updateMatrixWorld(true);
      const r1 = S.magU.localToWorld(V3(-.8, .9, 0)), r2 = S.magU.localToWorld(V3(.8, .9, 0)); const top = V3(P2.x, 3.5 + .95, P2.z).add(V3(0, 0, 0)); const far = S.magU.localToWorld(V3(-1.6, .9, 0));
      const pt = far.clone().sub(N.clone().multiplyScalar(1.0)); S.beam.set([far, V3(P2.x - D.x * .14, top.y, P2.z - D.z * .14)]); S.arm.set([pt, far]); S.bpost.set([V3(pt.x, .05, pt.z), pt]); S.magBase.position.set(pt.x, .06, pt.z); }
    S.plat.visible = st >= 13 && (o.plat == null || o.plat > 0); if (S.plat.visible) { const pc = at(c, 1 - 2.6 / L); S.plat.position.set(pc.x, 0, pc.z); S.plat.rotation.y = RY;
      const pl = o.plat == null ? 1 : o.plat; S.platParts.forEach((q, i) => { const uu = E.cl(pl * 2.2 - i * .4, 0, 1); q.visible = uu > 0; q.position.y = (1 - E.easeOutBack(uu, 1.3)) * 2.2; }); }
    return c;
  }

  /* ---------- riders ---------- */
  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p.x, p.y, p.z, t.x, t.y, t.z, fov || 50);
  const lookA = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const off = (P, n, d, y) => V3(P.x + N.x * n + D.x * d, P.y + y, P.z + N.z * n + D.z * d);   // n: toward the camera side, d: along the line
  const off0 = (P, n, d, y) => V3(P.x + N0.x * n + D0.x * d, P.y + y, P.z + N0.z * n + D0.z * d);
  function placeHanger(u, swing) { const c = CFG, p = at(c, u), h = S.hanger; h.visible = true; h.position.copy(p); orient(h, tan(c, u)); if (swing) h.rotateZ(swing); h.updateMatrixWorld(true); return h; }
  function placeTrolley(u, spin, swing) { const c = CFG, p = at(c, u), g = S.trol; g.visible = true; g.position.copy(p); orient(g, tan(c, u)); if (swing) g.rotateZ(swing); g.updateMatrixWorld(true);
    S.sheaves.forEach(s => s.userData.w.rotation.y = -(spin || 0)); return g; }
  // Jacob hanging from a bar: root placed so his shoulders sit `reach` below the hands' bar; faces the camera side (N)
  function hangJ(bar, xl, yb, face, ry, reach, nOff) { const j = K.jacob(0, 0, ry, 'stand', face, E.t); const hl = bar.localToWorld(V3(-xl, yb, 0)), hr = bar.localToWorld(V3(xl, yb, 0));
    const mid = hl.clone().add(hr).multiplyScalar(.5), nn = V3(-Math.sin(ry) * 0 + Math.sin(ry), 0, Math.cos(ry)); j.root.position.set(mid.x - nn.x * (nOff == null ? .1 : nOff), 0, mid.z - nn.z * (nOff == null ? .1 : nOff));
    j.root.updateMatrixWorld(true); const sy = (j.aL.sh.getWorldPosition(V3()).y + j.aR.sh.getWorldPosition(V3()).y) / 2; j.root.position.y = mid.y - (reach == null ? .5 : reach) - sy;
    j.lL.kn.rotation.x += .12; j.lR.kn.rotation.x += .2; j.lL.hp.rotation.x -= .05; j.lR.hp.rotation.x -= .12; return { j, hl, hr }; }
  const gripO = (hl, hr) => ({ at: [hl, hr], lean: false, look: false, palm: [0, .3, 1], pole: [1, -.15, -.3] });
  function lanyards(on) { K.j.root.updateMatrixWorld(true); S.trol.updateMatrixWorld(true); S.lany.forEach((m, i) => { m.visible = on; if (!on) return; const a = S.carab[i].localToWorld(V3(0, -.07, 0)), b = S.belay.localToWorld(V3(i ? .015 : -.015, -.03, .01)); setTube(m, b, a); }); }
  const harnessOn = (k) => { S.harness.forEach(h => { h.visible = k > 0; h.position.y = -(1 - E.easeOutBack(E.cl(k, 0, 1), 1.2)) * .6; }); };
  function sparks(p, k) { S.sparks.pts.visible = k > 0; if (!k) return; S.sparks.set(q => { const tt = ((q[0] + E.t * 2.3) % 1) * .45; const a = q[1] * 6.28; return [p.x + (D.x * -1.6 + Math.cos(a) * .6) * tt, p.y + (1.2 * q[2]) * tt - 4.9 * tt * tt, p.z + (D.z * -1.6 + Math.sin(a) * .6) * tt]; }); }
  // ride: s(t) along the line with a launch; returns s
  const uOf = s => s / L;

  /* ---------- beats ---------- */
  const SL = 2.2;   // launch spot on the porch roof (distance along the line from the start pole)
  const beats = [
    [ // 0 Your friend Jacob wants to fly over the neighbor's pool.
      (E, u, s) => { setK(0); const c = CFG; const j = K.jacob(WIN[0] + D0.x * 1.0 - N0.x * .1, WIN[2] + D0.z * 1.0 - N0.z * .1, RY0, 'stand', 'happy', E.t, ROOF);
        j.act('point', E.t - W(0, 'pool'), { dir: [1, .25, .3] }); const h = head(j);
        look(V3(h.x + N0.x * 6.2 - D0.x * 1.2, h.y + .6, h.z + N0.z * 6.2 - D0.z * 1.2).lerp(V3(h.x + N0.x * 5.6 - D0.x * .9, h.y + .8, h.z + N0.z * 5.6 - D0.z * .9), E.smooth(u)), V3(h.x + D0.x * .6, h.y - .7, h.z + D0.z * .6), 54); },
      // He ties a clothesline from his window to the neighbor's fence and hangs on a coat hanger.
      (E, u, s) => { const gr = E.smooth(E.cl((E.t - W(0, 'ties') + .1) / 2.6, 0, 1)); setK(0, { sag: .2 }); S.cl.set(pts(CFG, 40, Math.max(.002, gr)));
        const ju = 1.0 / L0; const hd = E.cl((E.t - W(0, 'hangs') + .2) / .6, 0, 1); const hg = placeHanger(ju); hg.position.y += (1 - E.easeOutBack(hd, 1.4)) * .5; hg.visible = hd > 0; hg.updateMatrixWorld(true);
        const j = K.jacob(WIN[0] + D0.x * 1.0 - N0.x * .1, WIN[2] + D0.z * 1.0 - N0.z * .1, RY0, 'stand', 'focus', E.t, ROOF);
        if (E.t < W(0, 'hangs') - .3) j.act('present', E.t - W(0, 'clothesline') - .2, { side: 'R', dir: [.8, .3, .5] });
        else { const hl = hg.localToWorld(V3(-.15, -.26, 0)), hr = hg.localToWorld(V3(.15, -.26, 0)); j.act('grip', E.t - W(0, 'hanger') - .15, gripO(hl, hr)); }
        const h = head(j); look(V3(h.x + N0.x * 3.6 - D0.x * .6, h.y + .2, h.z + N0.z * 3.6 - D0.z * .6), V3(h.x + D0.x * .45, h.y + .05, h.z + D0.z * .45), 50); },
      // Boom, he has a zipline. The line stretches... sags... and drops him in the grass.
      (E, u, s) => { const t0 = W(0, 'zipline'), tS = W(0, 'stretches'), tG = W(0, 'sags'), tD = W(0, 'drops'), tGr = W(0, 'grass');
        const go = E.cl((E.t - t0) / (tD - t0), 0, 1), sd = 1.0 + 4.2 * E.smooth(go); let dip = E.t < t0 ? 0 : E.t < tS ? .35 * E.smooth((E.t - t0) / (tS - t0)) : E.t < tG ? .35 + 1.1 * E.smooth((E.t - tS) / (tG - tS)) : .35 + 1.1 + 1.6 * E.smooth(E.cl((E.t - tG) / (tD - tG), 0, 1));
        const rel = E.t > tD + .1, ru = sd / L0; let j;
        if (!rel) { setK(0, { sag: .2, ru, dip }); const hg = placeHanger(ru, Math.sin(E.t * 3) * .04); const { j: jj, hl, hr } = hangJ(hg, .15, -.26, E.t > tS ? 'scared' : 'happy', RY0, .5); j = jj; j.act('grip', 5, gripO(hl, hr));
          if (j.root.position.y < ROOF && sd < 1.4) j.root.position.y = ROOF; if (j.root.position.y < 0) j.root.position.y = 0; }
        else { const dt = E.t - tD - .1, rec = E.cl(dt / .8, 0, 1); setK(0, { sag: .2 + 1.0 * E.easeOutBack(rec, 1.2), ru: 5.2 / L0, dip: 0 });
          S.hanger.visible = true; const hp = at(CFG, 5.2 / L0); S.hanger.position.set(hp.x + N0.x * .3, Math.max(.02, 1.9 - 4.9 * dt * dt * 2), hp.z + N0.z * .3); S.hanger.rotation.set(Math.PI / 2 * E.cl(dt * 2, 0, 1), RY0, 0);
          const fall = E.cl(dt / .5, 0, 1), hp2 = at(CFG, 5.2 / L0); j = K.jacob(hp2.x - N0.x * .1, hp2.z - N0.z * .1, RY0, fall < 1 ? 'fall' : 'sit', fall < 1 ? 'shock' : 'tired', E.t, fall < 1 ? 0 : -.42 * E.smooth(E.cl((dt - .5) / .35, 0, 1))); if (dt < .15) E.shake = .06; if (dt > 0 && dt < .7) K.dust(V3(hp2.x, 0, hp2.z), .5, E.t); }
        const P = at(CFG || setK(0), 3.2 / L0); const k = E.smooth(u);
        look(V3(P.x + N0.x * 7.8 - D0.x * 1.0, 3.6 + k * .4, P.z + N0.z * 7.8 - D0.z * 1.0), V3(P.x + D0.x * .6, 2.4 - k * .9, P.z + D0.z * .6), 56); },
      // Jacob. Come on, bro.
      (E, u, s) => { setK(0, { sag: 1.2 }); const hp = at(CFG, 5.2 / L0); S.hanger.visible = true; S.hanger.position.set(hp.x + N0.x * .3 + D0.x * .5, .02, hp.z + N0.z * .3 + D0.z * .5); S.hanger.rotation.set(Math.PI / 2, RY0, 0);
        const j = K.jacob(hp.x - N0.x * .2, hp.z - N0.z * .2, RY0 + .3, 'stand', 'tired', E.t); j.act('facepalm', E.t - W(0, 'bro'), { side: 'L' }); const h = head(j), f = V3(Math.sin(RY0 + .3), 0, Math.cos(RY0 + .3));
        look(V3(h.x + f.x * 1.7 + .2, h.y + .1, h.z + f.z * 1.7), V3(h.x, h.y - .1, h.z), 44); }
    ],
    [ // 1 So he swaps the line for a steel cable,
      (E, u, s) => { const gr = E.easeOut(E.cl((E.t - TLb(1) - .05) / 2.5, 0, 1)); setK(1, { grow: Math.max(.003, gr), sag: .35 });
        const j = K.jacob(WIN[0] + D0.x * 1.0 - N0.x * .25, WIN[2] + D0.z * 1.0 - N0.z * .25, RY0, 'stand', 'focus', E.t, ROOF); j.act('present', E.t - W(1, 'steel'), { side: 'R', dir: [.85, .3, .45] });
        const h = head(j), tip = at(CFG, gr); const k = E.smooth(u); look(V3(h.x + N0.x * 5.0 - D0.x * 1.2, h.y + .9, h.z + N0.z * 5.0 - D0.z * 1.2), V3(h.x + D0.x * (.5 + k * .5), h.y - .6 - k * .2, h.z + D0.z * (.5 + k * .5)), 54); },
      // twisted from lots of thin strands. This is wire rope.
      (E, u, s) => { setK(1, { sag: .35 }); const A = V3(WIN[0], WIN[1] - .04, WIN[2] + .07); const k = E.smooth(u);
        look(V3(A.x + N0.x * .32 + D0.x * (.8 - k * .1), A.y - .22, A.z + N0.z * .32 + D0.z * (.8 - k * .1)), V3(A.x + D0.x * .25, A.y + .0, A.z + D0.z * .25), 40); }
    ],
    [ // 2 But when he pulls it tight, the fence post rips right out.
      (E, u, s) => { const tP = W(2, 'pulls'), tR = W(2, 'rips'); const tight = E.smooth(E.cl((E.t - tP) / 1.6, 0, 1)); const tilt = E.cl((E.t - tR + .7) / .7, 0, 1) * .3, rip = E.t > tR ? E.t - tR : 0;
        const sag = rip > 0 ? .05 + 1.6 * E.cl(rip / .5, 0, 1) : .35 - .3 * tight + Math.sin(E.t * 40) * .01 * tight; setK(2, { sag, tilt: rip > 0 ? 0 : tilt * tilt / .3, rip: rip > 0 ? rip : undefined });
        if (rip > 0 && rip < .8) { S.dirtP.pts.visible = true; S.dirtP.set(q => { const tt = q[0] * rip; return [B0[0] + (q[1] - .5) * 2 * tt, Math.max(0, (2 + q[2] * 3) * tt - 4.9 * tt * tt), B0[2] + (q[3] - .5) * 2 * tt]; }); }
        if (rip > 1.15) { K.splash([PC[0] + 1.2, .3, PC[1] + .6], rip - 1.15, 1.1); if (rip < 1.3) E.shake = .06; }
        if (E.t > tR - .7 && rip === 0) E.shake = .02;
        K.jacob(WIN[0] + D0.x * 1.0 - N0.x * .25, WIN[2] + D0.z * 1.0 - N0.z * .25, RY0, 'stand', 'focus', E.t, ROOF);
        const k = E.smooth(u); lookA([B0[0] + D0.x * 3.5 + N0.x * 3.2, 3.4 + k * .4, B0[2] + D0.z * 3.5 + N0.z * 3.2], [B0[0] - D0.x * 9, 1.2, B0[2] - D0.z * 9], 56); },
      // That's an L.
      (E, u, s) => { setK(2, { sag: 1.6, rip: 5 }); const j = K.jacob(WIN[0] + D0.x * 1.0 - N0.x * .25, WIN[2] + D0.z * 1.0 - N0.z * .25, RY0 - .2, 'stand', 'tired', E.t, ROOF); j.act('shrug', E.t - W(2, 'L'));
        const h = head(j), f = V3(Math.sin(RY0 - .2), 0, Math.cos(RY0 - .2)); look(V3(h.x + f.x * 2.1 - .3, h.y + .2, h.z + f.z * 2.1), V3(h.x, h.y - .25, h.z), 46); }
    ],
    [ // 3 So he sets two tall posts deep in concrete.
      (E, u, s) => { const up = E.cl((E.t - TLb(3) - .2) / 2.9, 0, 1); setK(3, { up, sag: .9 }); [1.55, 2.6].forEach(tl => { const ta = TLb(3) + .2 + tl; if (E.t > ta - .03 && E.t < ta + .12) E.shake = .05; });
        if (up > 0 && up < 1) K.dust(V3(P1[0], 0, P1[1]), .5, E.t);
        const f = D.clone().multiplyScalar(.8).add(N.clone().multiplyScalar(.6)); const j = K.jacob(P2.x - D.x * 2.2 + N.x * 1.6, P2.z - D.z * 2.2 + N.z * 1.6, Math.atan2(f.x, f.z), 'stand', 'focus'); j.act('present', E.t - W(3, 'posts'), { side: 'L', dir: [-.75, .35, .55] });
        if (up > .3 && up < 1) K.dust(V3(P2.x, 0, P2.z), .5, E.t);
        const k = E.smooth(u); lookA([P2.x + D.x * 6 + N.x * 1.6, 5.8 + k * .3, P2.z + D.z * 6 + N.z * 1.6], [P1[0] + D.x * 16, 1.4, P1[1] + D.z * 16], 56); },
      // These are anchors. But he cranks the cable dead straight,
      (E, u, s) => { const tC = W(3, 'cranks'), cr = Math.max(0, E.t - tC); const sag = .9 - .88 * E.smooth(E.cl(cr / 2.2, 0, 1)); setK(3, { sag, crankA: -cr * 4.5 });
        S.p1.updateMatrixWorld(true); const knob = S.crank.localToWorld(V3(-.05, 0, .18)), post = S.p1.userData.s.localToWorld(V3(.13, 1.45, .1));
        const jp = S.winch.localToWorld(V3(0, -1.1, .55)); const j = K.jacob(jp.x, jp.z, RY + Math.PI, 'stand', 'focus'); j.act('grip', E.t - tC, { at: [post, knob], lean: true, palm: [0, -.3, 1], look: true });
        const b = S.p1.localToWorld(V3(0, 0, 0)); const k = E.smooth(u); lookA([b.x + N.x * 2.9 + D.x * 2.6, .75 + k * .3, b.z + N.z * 2.6 + D.z * 2.2], [b.x + N.x * .4, .7 + k * .3, b.z + N.z * .4], 54); },
      // and the posts start to bend.
      (E, u, s) => { const bend = E.smooth(E.cl((E.t - W(3, 'posts', 1) + .3) / 1.3, 0, 1)); setK(4, { bend: bend + E.wobble(E.t - W(3, 'bend'), .05, 6, 4) });
        if (bend > .05 && bend < .95) { K.dust(V3(P1[0], 0, P1[1]), .4, E.t); E.shake = .02; }
        const jp = S.winch.localToWorld(V3(0, -1.1, .75)); const j = K.jacob(jp.x, jp.z, RY + Math.PI * .9, 'stand', E.t > W(3, 'bend') - .3 ? 'shock' : 'focus'); j.act('flinch', E.t - W(3, 'bend'));
        const k = E.smooth(u); lookA([P1[0] + N.x * 6 + D.x * 3, 7.6 + k * .3, P1[1] + N.z * 6 + D.z * 3], [P1[0] + D.x * 1.2, 3.0, P1[1] + D.z * 1.2], 56); }
    ],
    [ // 4 So he lets it hang a little lower in the middle.
      (E, u, s) => { const tl = W(4, 'lets'), r = E.cl((E.t - tl + .3) / 2.5, 0, 1), sg = E.spring(E.t - tl + .3, .9, .55); setK(5, { sag: .02 + .72 * sg, bend: Math.max(0, 1 - r * 1.3) + E.wobble(E.t - tl - .9, .04, 5, 4), crankA: (E.t - tl) * -3 });
        S.p1.updateMatrixWorld(true); const knob = S.crank.localToWorld(V3(-.05, 0, .18)), post = S.p1.userData.s.localToWorld(V3(.13, 1.45, .1)); const jp = S.winch.localToWorld(V3(0, -1.1, .55));
        const j = K.jacob(jp.x, jp.z, RY + Math.PI, 'stand', 'focus'); j.act('grip', E.t - tl, { at: [post, knob], lean: true, palm: [0, -.3, 1] });
        const k = E.smooth(u); lookA([P1[0] + N.x * 6 + D.x * 3.4, 7.4 + k * .3, P1[1] + N.z * 6 + D.z * 3.4], [P1[0] + D.x * 2.0, 3.0, P1[1] + D.z * 2.0], 56); },
      // This is called sag. A small dip takes a huge pull off the posts.
      (E, u, s) => { const ch = E.cl((E.t - W(4, 'This') - .2) / .6, 0, 1); setK(5, { chord: ch }); const k = E.smooth(u), m = at(CFG, .5);
        lookA([m.x + N.x * 9 - D.x * (2 - k * 4), m.y + .4, m.z + N.z * 9 - D.z * (2 - k * 4)], [m.x + D.x * (k * 4), m.y - .3, m.z + D.z * (k * 4)], 56); }
    ],
    [ // 5 But the coat hanger grinds on the steel.
      (E, u, s) => { setK(6); const tt = E.t - TLb(5); const sd = SL + .9 * E.smooth(E.cl(tt / 1.2, 0, 1)) + .25 * Math.max(0, Math.sin(tt * 5)) * E.cl(tt - 1.2, 0, 1); const ru = uOf(sd);
        const hg = placeHanger(ru, Math.sin(E.t * 9) * .03 * E.cl(tt, 0, 1)); const { j, hl, hr } = hangJ(hg, .15, -.26, E.t > W(5, 'grinds') - .2 ? 'pain' : 'focus', RY, .5); j.act('grip', 5, gripO(hl, hr));
        if (j.root.position.y < ROOF && sd < 3.2) j.root.position.y = ROOF; sparks(hg.localToWorld(V3(0, .01, 0)), E.t > W(5, 'grinds') - .3 ? 1 : 0); if (E.t > W(5, 'grinds') - .3) E.shake = .015;
        const p = at(CFG, ru); look(V3(p.x + N.x * 2.6 - D.x * .8, p.y - .5, p.z + N.z * 2.6 - D.z * .8), V3(p.x + D.x * .2, p.y - .75, p.z + D.z * .2), 48); },
      // So he builds a frame with two grooved wheels that roll along.
      (E, u, s) => { setK(7); const ru = uOf(SL), tb = W(5, 'builds') - .2; const g = placeTrolley(ru, 0);
        S.tparts.forEach((p, i) => { const k = E.cl((E.t - tb - i * .45) / .8, 0, 1); p.visible = k > 0; const e = 1 - E.easeOutBack(k, 1.5);
          if (p.userData.k) p.position.set(0, 0, p.userData.k * e * .5); else if (p.userData.w) p.position.y = .045 + e * .6; else p.position.y = -e * .5; });
        S.carab.forEach(c => c.visible = false); S.fin.visible = false;
        const j = K.jacob(at(CFG, ru).x - N.x * .35, at(CFG, ru).z - N.z * .35, RY, 'stand', 'focus', E.t, ROOF); j.act('point', E.t - W(5, 'frame'), { dir: [.25, .9, .35] });
        const p = at(CFG, ru); look(V3(p.x + N.x * 2.0 + D.x * .4, p.y - .55, p.z + N.z * 2.0 + D.z * .4), V3(p.x, p.y - .45, p.z), 46); },
      // This is a trolley.
      (E, u, s) => { setK(7); const tg = W(5, 'roll') + .75, go = Math.max(0, E.t - tg - .3), sd = SL + .9 * go * go; const ru = uOf(sd); const g = placeTrolley(ru, (sd - SL) / .034, -Math.min(.15, go * .3));
        S.carab.forEach(c => c.visible = false); S.fin.visible = false; const { j, hl, hr } = hangJ(S.tHandle, .13, -.3, 'happy', RY, .48); j.act('grip', E.t - tg, gripO(hl, hr)); if (j.root.position.y < ROOF) j.root.position.y = ROOF;
        const p = at(CFG, ru); look(V3(p.x + N.x * 1.25 - D.x * .2, p.y - .15, p.z + N.z * 1.25 - D.z * .2), V3(p.x, p.y - .3, p.z), 42); }
    ],
    [ // 6 But halfway, his arms give out, and he drops into the neighbor's pool.
      (E, u, s) => { setK(8); const tD = W(6, 'drops'), sP = 27.33, v = 6.2; const tr = E.t - tD;
        const sd = sP + v * tr + (tr > 0 ? 0 : 0), ru = uOf(Math.min(L - .6, sd)); placeTrolley(ru, sd / .034, 0); S.carab.forEach(c => c.visible = false); S.fin.visible = false;
        let j; if (tr < 0) { const r = hangJ(S.tHandle, .13, -.3, E.t > W(6, 'arms') - .2 ? 'pain' : 'scared', RY, .48); j = r.j; const tA = W(6, 'arms');
          if (E.t < tA + .15) j.act('grip', 5, gripO(r.hl, r.hr)); else j.act('grip', 5, gripO(null, r.hr)); }
        else { const p0 = at(CFG, uOf(sP)); placeTrolley(uOf(sP), 0); const y0 = hangJ(S.tHandle, .13, -.3, 'shock', RY, .48).j.root.position.y; placeTrolley(ru, sd / .034, 0);
          const y = y0 - 4.9 * tr * tr; const tw0 = Math.sqrt(Math.max(0, (y0 - .3) / 4.9)); const dx = v * Math.min(tr, tw0) + .6 * E.easeOut(E.cl((tr - tw0) / .8, 0, 1));
          j = K.jacob(p0.x + D.x * dx - N.x * .1, p0.z + D.z * dx - N.z * .1, RY, y > -.3 ? 'fall' : 'tread', y > .2 ? 'shock' : 'tired', E.t, Math.max(-1.0, y));
          const tw = Math.sqrt(Math.max(0, (y0 - .3) / 4.9)); if (tr > tw) { K.splash([p0.x + D.x * dx, .3, p0.z + D.z * dx], tr - tw, 1.3); if (tr - tw < .2) E.shake = .08; } }
        const fs = Math.min(sd, sP + 2.6) - .8 * E.smooth(E.cl((tr + .5) / 1.5, 0, 1)), pc = at(CFG, uOf(fs)); look(V3(pc.x + N.x * 6.2 - D.x * .8, 2.9, pc.z + N.z * 6.2 - D.z * .8), V3(pc.x, 1.5 - .6 * E.cl((tr + .3) / 1, 0, 1), pc.z), 56); },
      // Bro thought he cooked.
      (E, u, s) => { setK(8); const p0 = at(CFG, uOf(27.33)); const x = p0.x + D.x * 3.0, z = p0.z + D.z * 3.0; const j = K.jacob(x, z, RY + .2, 'tread', 'tired', E.t, -.95 + Math.sin(E.t * 2) * .03);
        j.act('facepalm', E.t - W(6, 'cooked') - .2, { side: 'L' }); S.drip.pts.visible = true; const h = head(j); S.drip.set(q => { const ph = (q[0] + E.t * .8) % 1; return [h.x + (q[1] - .5) * .3, h.y + .12 - ph * .5, h.z + (q[2] - .5) * .25]; });
        const f = V3(Math.sin(RY + .2), 0, Math.cos(RY + .2)); look(V3(h.x + f.x * 2.0, h.y + .45, h.z + f.z * 2.0), V3(h.x, h.y - .15, h.z), 46); }
    ],
    [ // 7 So he wears a seat harness, clipped to the trolley with two straps.
      (E, u, s) => { setK(9); const ru = uOf(SL); placeTrolley(ru, 0); S.fin.visible = false; const hk = E.cl((E.t - W(7, 'wears') + .1) / 1.0, 0, 1); harnessOn(hk);
        const ck = E.cl((E.t - W(7, 'clipped') + .1) / 1.0, 0, 1); S.carab.forEach((c, i) => { c.visible = ck > 0; c.position.y = -.13 - (1 - E.easeOutBack(ck, 1.6)) * .6; });
        const p = at(CFG, ru); const j = K.jacob(p.x - N.x * .3, p.z - N.z * .3, RY, 'stand', 'happy', E.t, ROOF); j.act('thumbsUp', E.t - W(7, 'straps')); lanyards(ck > .02);
        const h = head(j); look(V3(h.x + N.x * 3.0 + D.x * .9, h.y - .1, h.z + N.z * 3.0 + D.z * .9), V3(h.x, h.y - .3, h.z), 50); },
      // These are lanyards.
      (E, u, s) => { setK(9); harnessOn(1); S.fin.visible = false; const tg = W(7, 'These') + .3, go = Math.max(0, E.t - tg - .5), sd = SL + .8 * go * go, ru = uOf(sd); placeTrolley(ru, (sd - SL) / .034);
        const { j, hl, hr } = hangJ(S.tHandle, .13, -.3, 'happy', RY, .42); j.act('grip', E.t - tg, gripO(hl, hr)); if (j.root.position.y < ROOF) j.root.position.y = ROOF; lanyards(true);
        const p = at(CFG, ru); look(V3(p.x + N.x * 1.4 + D.x * .5, p.y - .45, p.z + N.z * 1.4 + D.z * .5), V3(p.x, p.y - .5, p.z), 44); },
      // But at the end, he slams into the post.
      (E, u, s) => { setK(10); harnessOn(1); S.fin.visible = false; const tI = W(7, 'slams') + .2, sI = L - .55; const tr = E.t - tI; const sd = tr < 0 ? sI + 8 * tr : sI - .35 * Math.sin(Math.min(tr, 1.2) * 2.6) * Math.exp(-tr * 1.5);
        const ru = uOf(sd); placeTrolley(ru, sd / .034, tr > 0 ? E.wobble(tr, .25, 1.4, 2) : 0); const { j, hl, hr } = hangJ(S.tHandle, .13, -.3, tr > -.15 ? 'pain' : 'shock', RY, .42); j.act('grip', 5, gripO(hl, hr)); lanyards(true);
        if (tr > 0 && tr < .25) E.shake = .12; S.p2.userData.s.rotation.set(0, 0, 0); if (tr > 0) S.p2.userData.s.rotateOnWorldAxis(V3(D.z, 0, -D.x), E.wobble(tr, .03, 4, 4));
        const pe = at(CFG, uOf(L - 2)); const k = E.smooth(u); look(V3(pe.x + N.x * 5.2 - D.x * (2.4 - k * .8), 2.8, pe.z + N.z * 5.2 - D.z * (2.4 - k * .8)), V3(pe.x + D.x * 1.2, 2.2, pe.z + D.z * 1.2), 54); }
    ],
    [ // 8 So he puts a big coil on the cable near the end.
      (E, u, s) => { setK(11, { spr: E.t - W(8, 'big') + .1 }); harnessOn(0); S.trol.visible = false;
        const jp = at(CFG, uOf(L - 1.6)); const j = K.jacob(jp.x + N.x * 1.6 - D.x * .8, jp.z + N.z * 1.6 - D.z * .8, RY + Math.PI + .5, 'stand', 'focus'); j.act('present', E.t - W(8, 'coil'), { side: 'R', dir: [.35, .75, .55] });
        const pe = at(CFG, uOf(L - 1.2)); const k = E.smooth(u); look(V3(pe.x + N.x * 5.0 - D.x * 2.4, 2.3 + k * .3, pe.z + N.z * 5.0 - D.z * 2.4), V3(pe.x - D.x * .3, 2.4, pe.z - D.z * .3), 54); },
      // This is a spring brake. It squeezes and soaks up his speed.
      (E, u, s) => { const tS = W(8, 'squeezes'), v = 4, s0 = L - .4 - 1.2 - .1; const tr = E.t - tS; let sd, comp = 0;
        if (tr < 0) sd = s0 + v * tr; else { const x = 1.2 * .62 * (1 - Math.exp(-tr * 3.3)) * (1 - .25 * Math.max(0, tr - .9) / 1.5 * 0); comp = x / 1.2 - E.cl((tr - 1.2) / 1.5, 0, 1) * .12; sd = s0 + comp * 1.2; }
        setK(11, { comp: Math.max(0, comp) }); harnessOn(1); S.fin.visible = false; const ru = uOf(sd); placeTrolley(ru, sd / .034, tr > 0 ? E.wobble(tr, .12, 1.5, 2) : 0);
        const { j, hl, hr } = hangJ(S.tHandle, .13, -.3, tr > 0 ? 'happy' : 'focus', RY, .42); j.act('grip', 5, gripO(hl, hr)); lanyards(true);
        const pe = at(CFG, uOf(L - 1.2)); const k = E.smooth(u); look(V3(pe.x + N.x * 2.3 - D.x * (.8 + k * .3), pe.y - .2, pe.z + N.z * 2.3 - D.z * (.8 + k * .3)), V3(pe.x - D.x * .3, pe.y - .45, pe.z - D.z * .3), 46); },
      // But he's way too fast for it.
      (E, u, s) => { const tF = W(8, 'fast'), v = 10, s0 = L - .4 - 1.2 - .1, tr = E.t - tF; let sd, comp = 0, sw = 0;
        if (tr < 0) sd = s0 + v * tr; else { comp = Math.min(1, tr / .13); if (tr > .13) comp = 1 - .9 * E.smooth(E.cl((tr - .25) / .35, 0, 1)); sd = s0 + comp * 1.2 * .86 - (tr > .25 ? 2.2 * E.easeOut(E.cl((tr - .25) / 1.1, 0, 1)) : 0); sw = E.wobble(tr, .7, .8, 1.5); }
        setK(11, { comp }); harnessOn(1); S.fin.visible = false; const ru = uOf(sd); const g = placeTrolley(ru, sd / .034, sw * .4);
        const { j, hl, hr } = hangJ(S.tHandle, .13, -.3, tr > -.3 ? 'shock' : 'focus', RY, .42); j.act('grip', 5, gripO(hl, hr));
        if (sw) { const piv = g.localToWorld(V3(0, -.3, 0)), q = new T.Quaternion().setFromAxisAngle(N, -sw); j.root.position.sub(piv).applyQuaternion(q).add(piv); j.root.quaternion.premultiply(q); j.root.updateMatrixWorld(true);
          const r2 = [S.tHandle.localToWorld(V3(-.13, -.3, 0)), S.tHandle.localToWorld(V3(.13, -.3, 0))]; j.act('grip', 5, gripO(r2[0], r2[1])); }
        lanyards(true); if (tr > 0 && tr < .2) E.shake = .1;
        const pe = at(CFG, uOf(L - 2.5)); look(V3(pe.x + N.x * 7.0 - D.x * 2, 3.2, pe.z + N.z * 7.0 - D.z * 2), V3(pe.x + D.x * .6, 2.3, pe.z + D.z * .6), 56); }
    ],
    [ // 9 So he adds a magnetic brake.
      (E, u, s) => { setK(12, { mag: (E.t - W(9, 'adds') + .1) / 2.4 }); harnessOn(0); S.trol.visible = false;
        const jp = at(CFG, uOf(L - 3.5)); const j = K.jacob(jp.x + N.x * 1.9, jp.z + N.z * 1.9, RY + Math.PI + .3, 'stand', 'happy'); j.act('point', E.t - W(9, 'magnetic'), { dir: [.3, .7, .65] });
        const pe = at(CFG, uOf(L - 3.2)); const k = E.smooth(u); look(V3(pe.x + N.x * 6 - D.x * 1.5, 2.6 + k * .4, pe.z + N.z * 6 - D.z * 1.5), V3(pe.x, pe.y - .4, pe.z), 54); },
      // Magnets slow a metal fin without touching it, and the faster he goes, the harder it brakes.
      (E, u, s) => { setK(12); harnessOn(1); S.fin.visible = true; const tE = W(9, 'slow') + .55, sE = L - 4.6, v0 = 5, kb = v0 / 2.2; const tr = E.t - tE;
        const sd = tr < 0 ? sE + v0 * tr : sE + 2.2 * (1 - Math.exp(-kb * tr)); const ru = uOf(sd); placeTrolley(ru, sd / .034, tr > 0 ? -E.wobble(tr, .1, .9, 1.5) : -.05);
        const { j, hl, hr } = hangJ(S.tHandle, .13, -.3, tr > .5 ? 'happy' : 'focus', RY, .42); j.act('grip', 5, gripO(hl, hr)); lanyards(true);
        const ce = at(CFG, uOf(L - 4.3)); const k = E.smooth(u); look(V3(ce.x + N.x * (.9 + k * 4.5) - D.x * (1.1 + k * .5), ce.y + .35 - k * .9, ce.z + N.z * (.9 + k * 4.5) - D.z * (1.1 + k * .5)), V3(ce.x + D.x * (.4 + k * .8), ce.y + .1 - k * .9, ce.z + D.z * (.4 + k * .8)), 46); }
    ],
    [ // 10 He glides in, slow and smooth, right onto a landing platform.
      (E, u, s) => { const pl = E.cl((E.t - TLb(10) - .1) / 2.6, 0, 1); setK(13, { plat: pl }); harnessOn(1); S.fin.visible = true;
        const tE = W(10, 'smooth'), sE = L - 4.6, v0 = 4.2, kb = v0 / 2.0; const tr = E.t - tE; const sd = tr < 0 ? sE + v0 * tr : sE + 2.0 * (1 - Math.exp(-kb * tr)); const ru = uOf(sd); placeTrolley(ru, sd / .034, tr > 0 ? -E.wobble(tr, .08, .9, 1.5) : -.04);
        const tL = W(10, 'platform'); const { j, hl, hr } = hangJ(S.tHandle, .13, -.3, 'happy', RY, .42); const deckY = 1.32; const land = E.smooth(E.cl((E.t - tL + .4) / .6, 0, 1));
        if (land > 0) j.root.position.y = E.lp(j.root.position.y, deckY, land); j.act('grip', 5, gripO(hl, hr)); lanyards(true);
        const pe = at(CFG, uOf(L - 2.6)); const k = E.smooth(u); look(V3(pe.x + N.x * 6.2 - D.x * (3.2 - k * 1.2), 2.6, pe.z + N.z * 6.2 - D.z * (3.2 - k * 1.2)), V3(pe.x - D.x * (1.5 - k * 1.2), 1.9, pe.z - D.z * (1.5 - k * 1.2)), 56); },
      // Great job, Jacob. You built a zipline. What should he build next?
      (E, u, s) => { setK(13); harnessOn(1); S.fin.visible = true; const ru = uOf(L - 2.6); placeTrolley(ru, 0); const pe = at(CFG, ru);
        const j = K.jacob(pe.x - N.x * .55 - D.x * .1, pe.z - N.z * .55 - D.z * .1, RY + .25, 'wave', 'happy', E.t, 1.32); lanyards(true);
        const k = E.smooth(u); lookA([pe.x + N.x * (5.6 + k * .6) + D.x * 2.4, 3.1 + k * .3, pe.z + N.z * (5.6 + k * .6) + D.z * 2.4], [pe.x - D.x * 1.6 - N.x * .3, 1.9, pe.z - D.z * 1.6 - N.z * .3], 60); }
    ]
  ];
  const TLb = bi => TL.beats[bi].t0;
  const cuts = [['He', 'Boom', 'Jacob'], ['twisted'], ["That's"], ['These', 'straight'], ['This'], ['So', 'roll'], ['Bro'], ['These', 'slams'], ['This', 'But'], ['slow'], ['Great']];
  const pre = () => { K.reset(); S.world.visible = false; S.hanger.visible = false; S.trol.visible = false; S.spr.visible = false; S.mag.visible = false; S.plat.visible = false;
    S.lany.forEach(m => m.visible = false); harnessOn(0); [S.sparks, S.dirtP, S.drip].forEach(p => p.pts.visible = false); S.tparts.forEach(p => { p.visible = true; p.position.set(p.userData.w ? p.position.x : 0, p.userData.w ? .045 : 0, 0); });
    S.carab.forEach(c => { c.visible = true; c.position.y = -.13; }); S.fin.visible = true; S.p2.userData.s.rotation.set(0, 0, 0); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setK(13); harnessOn(0); placeTrolley(uOf(L - 6), 0); const p = at(CFG, uOf(L - 6)); look(V3(p.x + N.x * 1.1 + D.x * .35, p.y + .05, p.z + N.z * 1.1 + D.z * .35), V3(p.x - D.x * .02, p.y - .08, p.z - D.z * .02), 40); },
    (E_, u, s) => { pre(); setK(13); const p = at(CFG, uOf(L - 1.2)); look(V3(p.x + N.x * 2.4 - D.x * .6, p.y + .3, p.z + N.z * 2.4 - D.z * .6), V3(p.x - D.x * .6, p.y - .1, p.z - D.z * .6), 44); },
    (E_, u, s) => { pre(); setK(5); const b = S.p1.localToWorld(V3(0, 0, 0)); look(V3(b.x + N.x * 3 + D.x * 1.5, 1.2, b.z + N.z * 3 + D.z * 1.5), V3(b.x, 1.3, b.z), 50); },
    (E_, u, s) => { pre(); setK(13); const pe = at(CFG, uOf(L - 2.6)); look(V3(pe.x + N.x * 6 + D.x * 2.5, 3.2, pe.z + N.z * 6 + D.z * 2.5), V3(pe.x - D.x * .5, 1.8, pe.z - D.z * .5), 54); },
    (E_, u, s) => { pre(); setK(13); harnessOn(1); const ru = uOf(L - 2.6); placeTrolley(ru, 0); const pe = at(CFG, ru); const j = K.jacob(pe.x - N.x * .55, pe.z - N.z * .55, RY, 'stand', 'happy', E.t, 1.32); lanyards(true);
      const h = head(j); look(V3(h.x + N.x * 1.2, h.y + .05, h.z + N.z * 1.2), V3(h.x, h.y - .05, h.z), 42); },
    (E_, u, s) => { pre(); setK(13); const m = at(CFG, .55); lookA([m.x + N.x * 22 + D.x * 10, 9, m.z + N.z * 22 + D.z * 10], [m.x, 2, m.z], 60); },
  ];
  return { setup, beats, cuts, heroShots };
})();
