/* Jacob builds a water tower (build format). Set: the backyard (E.buildWorld, no river). Tower at (TX, TZ) = (8, -3.5) near the fence to the
   neighbor's yard (pool at x 14.5-23.5); the sprinkler sits on the lawn at SP = (1.5, 3.5).
   Real reference (Practical Engineering "How water towers work", Wikipedia "Water tower", Caldwell multi-column elevated tank pages,
   EPA "Storage tank vents"): an elevated tank makes pressure from height alone (HYDRAULIC HEAD: the higher the water surface, the harder it
   pushes on the pipes below); a STORAGE TANK holds water so demand can be met when pumps are off; multi-leg towers stand on steel columns
   tied together with diagonal tension rods (CROSS BRACING, X pattern with turnbuckles) and horizontal struts; a single large pipe, the
   RISER, carries water up from the pump and back down to the mains; an OVERFLOW pipe from the top of the tank carries excess water down
   to the ground; a roof VENT (screened) lets air in and out as the water level changes - without it a draining tank is pulled inward by
   the vacuum and can collapse; a ladder and a balcony give access. Pumps refill the tank (often at night).
   Our backyard scale (real proportions of a multi-leg tower): 4 tubular legs 6.0 m tall on concrete footings, 3.2 m apart at the base, 2.3 m at
   the top; tank 3.0 m diameter x 2.2 m with a cone roof and a shallow cone bottom; riser 0.36 m diameter; balcony ring at the tank base.
   Colours: classic pale blue-grey tank paint, galvanised fittings, concrete footings.
   STAGE CHAIN (one visible change each):
     0 aluminium stepladder + 5-gallon bucket on top, garden hose down to the sprinkler   -> sprinkler only dribbles
     1 + four tall steel legs on concrete footings with a top frame + fixed ladder; the bucket goes on top   -> sprinkler sprays
     2   bucket empties in a second, spray dies
     3 + big steel storage tank (cone roof, balcony ring) lowered onto the top frame
     4   wind: the tall legs lean and sway
     5 + cross bracing: X tension rods + horizontal struts on all four faces          -> steady
     6   filling by hand: Jacob climbs the ladder with a bucket
     7 + pump at the base + the riser pipe up the middle
     8   pump keeps going: tank spills over the top onto Jacob
     9 + overflow pipe from the top down and over the fence into the neighbor's pool
    10   valve opened: the tank sucks inward and crumples (vacuum)
    11 + roof vent (screened mushroom vent): air flows in, tank pops back out
    12   hero: sprinkler sprays across the whole yard */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const TX = 8, TZ = -3.5, LH = 6.0, B0 = 1.6, B1 = 1.15, TR = 1.5, TH = 2.2, SP = [1.5, 0, 3.5];
  let M;
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 14), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const setTube = (m, a, b) => { const v = V3(b.x - a.x, b.y - a.y, b.z - a.z), L = Math.max(.001, v.length()); m.visible = true; m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); m.scale.set(1, L, 1); };
  function mats() {
    M = {
      tank: K.real('paint', 0x9fbfd3, { dirt: .25, repeat: [2, 1] }), tankD: K.real('paint', 0x7e9fb4, { dirt: .3 }), conc: K.real('concrete', 0x8a867f, { dirt: .4 }), galv: K.real('metal', 0xaab1b7, { dirt: .25 }),
      dark: K.real('paint', 0x2b2e33, { dirt: .2 }), alu: K.real('metal', 0xc5cbd0, { dirt: .1 }), bucket: K.real('plastic', 0xe2702a), bucketW: K.real('plastic', 0xf2f0ea), hose: K.real('rubber', 0x2f7a3a),
      motor: K.real('paint', 0x2f5f8a, { dirt: .2 }), brass: K.real('metal', 0xc9a23a), red: K.real('paint', 0xc8302a), rub: K.real('rubber', 0x1d1e21), plank: K.real('wood', 0xa98559, { dirt: .3 }),
      water: E.std(0x7fd4ff, { roughness: .1, transparent: true, opacity: .8, emissive: 0x1a6f9a, emissiveIntensity: .3 }),
    };
  }
  function tower() {
    const tw = S.tw = K.prop(new T.Group()); tw.position.set(TX, 0, TZ);
    const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    // footings + legs (stage 1)
    S.legs = new T.Group(); tw.add(S.legs);
    P.forEach(q => { box(S.legs, .8, .5, .8, .04, M.conc, q[0] * B0, .22, q[1] * B0); box(S.legs, .42, .05, .42, .01, M.galv, q[0] * B0, .5, q[1] * B0); K.bolts(S.legs, [[-.15, .54, -.15], [.15, .54, -.15], [-.15, .54, .15], [.15, .54, .15]].map(b => [q[0] * B0 + b[0], b[1], q[1] * B0 + b[2]]), .025);
      tube(S.legs, [q[0] * B0, .5, q[1] * B0], [q[0] * B1, LH, q[1] * B1], .11, M.tank, 24); [1.8, 3.6].forEach(y => { const k = (y - .5) / (LH - .5); E.mesh(new T.CylinderGeometry(.14, .14, .08, 24), M.tankD, S.legs, q[0] * E.lp(B0, B1, k), y, q[1] * E.lp(B0, B1, k)); }); });
    P.forEach((q, i) => { const r = P[(i + 1) % 4]; tube(S.legs, [q[0] * B1, LH, q[1] * B1], [r[0] * B1, LH, r[1] * B1], .09, M.tank); });
    { const pl = box(S.legs, 2.4, .06, 2.4, .01, M.plank, 0, LH + .04, 0); }   // plank deck on the top frame (carries the bucket at stage 1-2)
    // fixed ladder up leg 1 (+x, +z) on the outside face toward +z
    S.lad = new T.Group(); tw.add(S.lad); { const x0 = .7; [-.22, .22].forEach(dx => tube(S.lad, [x0 + dx, .0, B0 + .25], [x0 + dx, LH + 1.2, B1 + .3], .025, M.galv));
      for (let i = 1; i < 24; i++) { const k = i / 24, y = k * (LH + 1.2), z = E.lp(B0 + .25, B1 + .3, k); tube(S.lad, [x0 - .22, y, z], [x0 + .22, y, z], .016, M.galv); }
      for (let i = 0; i < 3; i++) { const y = .8 + i * 2.0, z = E.lp(B0 + .25, B1 + .3, y / (LH + 1.2)); tube(S.lad, [x0, y, z - .02], [x0 * .9, y, z - .4], .02, M.galv); } }
    // cross bracing (stage 5): X rods with turnbuckles + horizontal struts at mid height
    S.brace = new T.Group(); tw.add(S.brace);
    { const lp = (q, y) => { const k = (y - .5) / (LH - .5); return [q[0] * E.lp(B0, B1, k), y, q[1] * E.lp(B0, B1, k)]; };
      P.forEach((q, i) => { const r = P[(i + 1) % 4]; [[.7, 3.2], [3.2, LH - .15]].forEach(([y0, y1]) => { tube(S.brace, lp(q, y0), lp(r, y1), .022, M.galv, 8); tube(S.brace, lp(r, y0), lp(q, y1), .022, M.galv, 8);
          const a = lp(q, y0), b = lp(r, y1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; const tb = tube(S.brace, [m[0], m[1] - .12, m[2]], [m[0], m[1] + .12, m[2]], .04, M.galv, 10); tb.visible = false;
          const c = lp(q, y0), d = lp(r, y1), e = lp(r, y0), f = lp(q, y1); [[c, d], [e, f]].forEach(([u0, u1]) => { const mm = [(u0[0] + u1[0]) / 2, (u0[1] + u1[1]) / 2, (u0[2] + u1[2]) / 2]; const v = V3(u1[0] - u0[0], u1[1] - u0[1], u1[2] - u0[2]).normalize(); tube(S.brace, [mm[0] - v.x * .14, mm[1] - v.y * .14, mm[2] - v.z * .14], [mm[0] + v.x * .14, mm[1] + v.y * .14, mm[2] + v.z * .14], .04, M.galv, 10); }); });
        tube(S.brace, lp(q, 3.2), lp(r, 3.2), .07, M.tank, 16); [lp(q, 3.2)].forEach(p => E.mesh(new T.BoxGeometry(.26, .26, .05), M.galv, S.brace, p[0], p[1], p[2])); }); }
    // the tank (stage 3): shell with dent-able vertices, cone roof, cone bottom, balcony ring + railing, decal
    S.tank = new T.Group(); tw.add(S.tank); S.tank.position.y = LH + .35;
    { const g = new T.CylinderGeometry(TR, TR, TH, 72, 10, true); g.translate(0, TH / 2, 0); S.tankBase = g.attributes.position.array.slice(); S.shell = E.mesh(g, M.tank, S.tank, 0, 0, 0); S.shell.material = M.tank.clone(); S.shell.material.side = T.DoubleSide;
      { const rf = E.mesh(new T.ConeGeometry(TR + .06, .7, 72, 1, true), M.tank.clone(), S.tank, 0, TH + .35, 0); rf.material.side = T.DoubleSide; } E.mesh(new T.ConeGeometry(TR, .45, 72, 1, true), M.tank, S.tank, 0, -.22, 0).rotation.x = Math.PI;
      E.mesh(new T.TorusGeometry(TR + .02, .03, 8, 72), M.tankD, S.tank, 0, TH, 0).rotation.x = Math.PI / 2; E.mesh(new T.TorusGeometry(TR + .02, .03, 8, 72), M.tankD, S.tank, 0, .02, 0).rotation.x = Math.PI / 2;
      for (let i = 1; i < 4; i++) E.mesh(new T.TorusGeometry(TR + .004, .008, 6, 72), M.tankD, S.tank, 0, i * TH / 4, 0).rotation.x = Math.PI / 2;   // weld seams
      // roof hatch + finial
      box(S.tank, .5, .1, .5, .02, M.tankD, .7, TH + .22, 0).rotation.z = -.42; E.mesh(new T.CylinderGeometry(.06, .08, .14, 16), M.tankD, S.tank, 0, TH + .76, 0);
      // balcony: grating ring on brackets + 2-rail railing
      const ring = E.mesh(new T.RingGeometry(TR + .02, TR + .65, 72, 1), new T.MeshStandardMaterial({ roughness: .6, metalness: .5, envMap: K.env, side: T.DoubleSide, map: (() => { const t = E.canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#6f777e'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3f44'; for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 2, h); }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(20, 1); return t; })() }), S.tank, 0, -.02, 0); ring.rotation.x = -Math.PI / 2;
      [.55, 1.05].forEach(y => E.mesh(new T.TorusGeometry(TR + .62, .025, 8, 96), M.tank, S.tank, 0, y, 0).rotation.x = Math.PI / 2);
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; tube(S.tank, [Math.cos(a) * (TR + .62), 0, Math.sin(a) * (TR + .62)], [Math.cos(a) * (TR + .62), 1.05, Math.sin(a) * (TR + .62)], .022, M.tank, 8); tube(S.tank, [Math.cos(a) * TR, -.2, Math.sin(a) * TR], [Math.cos(a) * (TR + .6), -.03, Math.sin(a) * (TR + .6)], .025, M.tankD, 6); }
      const dtx = E.canvasTex(512, 160, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#1d3a5a'; c.font = '900 120px Mont'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JACOB', w / 2, h / 2 + 6); });
      const dc = E.mesh(new T.CylinderGeometry(TR + .012, TR + .012, .55, 24, 1, true, -.5, 1.0), new T.MeshStandardMaterial({ map: dtx, transparent: true, roughness: .5 }), S.tank, 0, 1.25, 0); dc.castShadow = false; S.decal = dc; }
    // riser (stage 7): big central pipe + flange rings + valve with handwheel + pump skid
    S.riser = new T.Group(); tw.add(S.riser);
    { E.mesh(new T.CylinderGeometry(.18, .18, LH + .4, 32), M.tank, S.riser, 0, (LH + .4) / 2, 0); [.6, 2.2, 3.8, 5.4].forEach(y => E.mesh(new T.CylinderGeometry(.24, .24, .06, 32), M.tankD, S.riser, 0, y, 0));
      box(S.riser, .9, .3, .9, .03, M.conc, 0, .15, 0); }
    S.pump = new T.Group(); tw.add(S.pump); S.pump.position.set(-1.0, 0, 1.6);
    { box(S.pump, 1.3, .2, .7, .02, M.conc, 0, .1, 0); const mo = E.mesh(new T.CylinderGeometry(.22, .22, .6, 32), M.motor, S.pump, -.25, .45, 0); mo.rotation.z = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(S.pump, .5, .02, .05, .005, M.motor, -.25, .45 + Math.sin(a) * .23, Math.cos(a) * .23).rotation.x = a; }
      const vo = E.mesh(new T.CylinderGeometry(.24, .24, .2, 32), M.motor, S.pump, .25, .45, 0); vo.rotation.z = Math.PI / 2; tube(S.pump, [.35, .45, 0], [.55, .45, 0], .08, M.galv); tube(S.pump, [.25, .6, 0], [.25, .9, 0], .08, M.galv);
      tube(S.pump, [.25, .9, 0], [1.0, .9, -1.6], .08, M.galv); const lb = K.decal('PUMP', .2, .07, '#2f5f8a', '#fff'); lb.position.set(-.25, .45, .23); S.pump.add(lb); box(S.pump, .2, .3, .14, .02, K.real('plastic', 0xd8d8d2), -.25, .82, .1); }
    S.valve = new T.Group(); tw.add(S.valve); S.valve.position.set(.0, .55, .35);
    { tube(S.valve, [0, 0, -.2], [0, 0, .25], .08, M.galv); box(S.valve, .22, .22, .16, .02, M.dark, 0, 0, .1); tube(S.valve, [0, 0, .1], [0, .3, .1], .025, M.galv); S.hw = E.mesh(new T.TorusGeometry(.13, .018, 8, 24), M.red, S.valve, 0, .32, .1); S.hw.rotation.x = Math.PI / 2; }
    // overflow pipe (stage 9): from the roof edge down the side, along to the fence and over into the pool
    S.ovf = new T.Group(); tw.add(S.ovf);
    { const y0 = LH + .35 + TH - .15, pts = [[TR + .1, y0, 0], [TR + .1, 2.2, 0], [7.4, 2.2, 0], [7.4, 1.0, 0]]; S.ovfPts = pts;
      for (let i = 0; i < pts.length - 1; i++) tube(S.ovf, pts[i], pts[i + 1], .075, M.galv, 16); pts.forEach(p => E.mesh(new T.SphereGeometry(.095, 16, 12), M.galv, S.ovf, p[0], p[1], p[2]));
      tube(S.ovf, [TR - .1, y0, 0], [TR + .1, y0, 0], .075, M.galv); [3.4, 6.0].forEach(x => { tube(S.ovf, [x, 2.2, 0], [x, 0, 0], .03, M.galv); box(S.ovf, .3, .2, .3, .02, M.conc, x, .1, 0); });
      E.mesh(new T.CylinderGeometry(.11, .11, .05, 16), M.galv, S.ovf, 7.4, .98, 0); }
    // roof vent (stage 11): mushroom vent with screen
    S.vent = new T.Group(); S.tank.add(S.vent); S.vent.position.y = TH + .7;
    { E.mesh(new T.CylinderGeometry(.13, .13, .35, 24), M.tankD, S.vent, 0, .17, 0); E.mesh(new T.CylinderGeometry(.16, .16, .14, 24, 1, true), new T.MeshStandardMaterial({ color: 0x3a3f44, roughness: .6, metalness: .4, transparent: true, opacity: .75, side: T.DoubleSide }), S.vent, 0, .4, 0);
      const cap = E.mesh(new T.SphereGeometry(.3, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.tank, S.vent, 0, .45, 0); cap.scale.y = .5; }
  }
  function props() {
    // stepladder + bucket (stage 0)
    S.step = K.prop(new T.Group()); S.step.position.set(TX, 0, TZ);
    { [-1, 1].forEach(s => [-.25, .25].forEach(dx => tube(S.step, [dx, 0, s * .45], [dx * .85, 1.8, s * .08], .03, M.alu))); for (let i = 1; i < 6; i++) { const y = i * .3, z = .45 - i * .3 / 1.8 * .37; tube(S.step, [-.24 * (1 - y / 12), y, z], [.24 * (1 - y / 12), y, z], .035, M.alu); }
      box(S.step, .5, .06, .3, .01, M.alu, 0, 1.82, 0); }
    S.bucket = K.prop(new T.Group()); { E.mesh(K.lathe([[0, 0], [.14, 0], [.165, .37], [.17, .37], [.17, .38], [0, .38]], 32), M.bucket, S.bucket, 0, 0, 0); [.1, .2, .3].forEach(y => E.mesh(new T.TorusGeometry(.15 + y * .055, .006, 6, 32), M.bucket, S.bucket, 0, y, 0).rotation.x = Math.PI / 2);
      const hd = E.mesh(new T.TorusGeometry(.17, .008, 6, 24, Math.PI), M.galv, S.bucket, 0, .38, 0); S.bwater = E.mesh(new T.CylinderGeometry(.155, .155, .02, 24), M.water, S.bucket, 0, .33, 0); }
    S.bucket2 = K.prop(S.bucket.clone());
    // sprinkler (impulse head on a spike)
    S.spk = K.prop(new T.Group()); S.spk.position.set(SP[0], 0, SP[2]);
    { tube(S.spk, [0, 0, 0], [0, .35, 0], .015, M.galv); E.mesh(new T.CylinderGeometry(.05, .05, .06, 16), M.brass, S.spk, 0, .36, 0); S.head = new T.Group(); S.head.position.y = .4; S.spk.add(S.head);
      E.mesh(new T.CylinderGeometry(.03, .04, .1, 16), M.brass, S.head, 0, .03, 0); tube(S.head, [0, .06, 0], [.14, .12, 0], .012, M.brass); tube(S.head, [-.02, .09, 0], [-.12, .1, .03], .006, M.galv); box(S.head, .04, .03, .05, .005, M.dark, -.13, .1, .03); }
    // garden hose: from the tower base (bucket at stage 0-2 / valve later) across the lawn to the sprinkler
    S.hose = K.prop(new T.Group()); S.hoseUp = K.prop(new T.Group());
    { const c = new T.CatmullRomCurve3([V3(TX + .2, .03, TZ + .7), V3(TX - 1, .03, TZ + 2.6), V3(5, .03, 2.6), V3(3, .03, 4.4), V3(SP[0] + .3, .03, SP[2])]); E.mesh(new T.TubeGeometry(c, 80, .022, 8, false), M.hose, S.hose, 0, 0, 0); }
    S.hoseTop = new T.Mesh(new T.CylinderGeometry(.022, .022, 1, 8), M.hose); E.scene.add(S.hoseTop); S.hoseTop.visible = false;
    const Pp = (n, o) => { const q = E.particles(n, o); E.scene.add(q.pts); q.pts.visible = false; return q; };
    S.spray = Pp(700, { color: 0xd9f3ff, size: .07, opacity: .9 }); S.spill = Pp(900, { color: 0xbfe9ff, size: .09, opacity: .85 }); S.gush = Pp(400, { color: 0xbfe9ff, size: .09, opacity: .9 }); S.air = Pp(150, { color: 0xffffff, size: .05, opacity: .7 });
    S.nb = E.person({ real: true, shirt: 0xd96a3a, pants: 0x4a5560, shoes: 0x3a2a1e, hair: 0x9a9a94, skin: 0xd8a985 }); K.outline(S.nb.root, .008); E.scene.add(S.nb.root); S.nb.root.visible = false;
  }
  function setup() { T = E.THREE; K = E.buildWorld(E, {}); mats(); tower(); props(); }

  /* ---------- state: st, o.legs 0..1 (grow), o.tank 0..1 (lower), o.brace 0..1, o.riser 0..1, o.pump 0..1, o.ovf 0..1, o.vent 0..1, o.dent 0..1, o.lean (rad) ---------- */
  const k1 = v => v == null ? 1 : v;
  function setW(st, o) {
    o = o || {}; const tw = S.tw; tw.visible = st >= 1; if (!tw.visible) return;
    tw.rotation.set(0, 0, o.lean || 0);
    const lk = k1(o.legs); S.legs.scale.set(1, Math.max(.01, E.easeOutBack(lk, 1.1)), 1); S.lad.visible = lk >= 1; S.lad.scale.y = S.legs.scale.y;
    const tk = st >= 3 ? k1(o.tank) : 0; S.tank.visible = tk > 0; S.tank.position.y = LH + .35 + (1 - E.easeOutBack(tk, 1.05)) * 6;
    const bk = st >= 5 ? k1(o.brace) : 0; S.brace.visible = bk > 0; S.brace.children.forEach((m, i) => { const u = E.cl(bk * 1.6 - (i % 24) / 24 * .6, 0, 1); m.scale.setScalar(Math.max(.001, E.easeOutBack(u, 1.4))); });
    const rk = st >= 7 ? k1(o.riser) : 0; S.riser.visible = rk > 0; S.riser.scale.set(1, Math.max(.01, rk), 1);
    const pk = st >= 7 ? k1(o.pump) : 0; S.pump.visible = pk > 0; S.pump.position.y = (1 - E.easeOutBack(pk, 1.2)) * 2.5; S.valve.visible = st >= 7;
    const ok = st >= 9 ? k1(o.ovf) : 0; S.ovf.visible = ok > 0; S.ovf.children.forEach((m, i) => { m.visible = i / S.ovf.children.length <= ok + .02; });
    const vk = st >= 11 ? k1(o.vent) : 0; S.vent.visible = vk > 0; S.vent.scale.setScalar(Math.max(.01, E.easeOutBack(vk, 1.5)));
    dent(o.dent || 0);
    S.hose.visible = true; tw.updateMatrixWorld(true); return S;
  }
  let lastDent = -1;
  function dent(k) { if (Math.abs(k - lastDent) < 1e-4) return; lastDent = k; const p = S.shell.geometry.attributes.position, b = S.tankBase;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2], a = Math.atan2(z, x), v = y / TH;
      const lob = c => { let x = Math.abs(a - c); if (x > Math.PI) x = 2 * Math.PI - x; return Math.exp(-x * x / .09); }, d = k * (.75 * lob(2.35) + .6 * lob(.75) + .7 * lob(-2.4) + .6 * lob(-.8) + .15 * Math.pow(Math.max(0, Math.sin(a * 7 + 1.3)), 3)) * Math.sin(Math.PI * E.cl(v, 0, 1)) * (v > .02 && v < .98 ? 1 : 0), s = 1 - d / TR;
      p.setXYZ(i, x * s, y, z * s); }
    p.needsUpdate = true; S.shell.geometry.computeVertexNormals(); }
  /* sprinkler spray: k = pressure 0..1 (0.05 = dribble) */
  function spray(k, t) { S.spk.visible = true; if (k <= 0) { S.spray.pts.visible = false; return; } S.spray.pts.visible = true; const h = V3(SP[0], .55, SP[2]); const sweep = Math.sin(t * .9) * 1.3 + 2.3; S.head.rotation.y = sweep;
    if (k < .1) { S.spray.set(q => { const ph = (q[0] + t * 1.2) % 1; return q[1] < .15 ? [h.x + (q[2] - .5) * .08, h.y - ph * .5, h.z + (q[3] - .5) * .08] : [h.x, -5, h.z]; }); return; }
    const R0 = 11 * k; S.spray.set(q => { const ph = (q[0] + t * .9) % 1, a = sweep + (q[1] - .5) * .5 - Math.PI / 2, r = R0 * (.25 + .75 * q[2]) * ph, hh = R0 * .32 * (.6 + .4 * q[2]);
      return [h.x + Math.cos(a) * r, h.y + 4 * hh * ph * (1 - ph) * (.5 + .5 * q[2]) - (ph > .98 ? 5 : 0), h.z - Math.sin(a) * r]; }); }

  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const J = (x, z, ry, pose, face, y) => K.jacob(x, z, ry, pose || 'stand', face || 'calm', E.t, y);
  function faceCam(j, d, off, dy) { const h = head(j), ry = j.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(f.z, 0, -f.x); look([h.x + f.x * d + r.x * (off || 0), h.y + (dy || .06), h.z + f.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }
  // bucket placed on the ladder top (stage 0) or the deck (stage 1-2); hose from it down a leg
  function bucketAt(st, fill) { S.bucket.visible = true; const y = st === 0 ? 1.85 : LH + .07; S.bucket.position.set(TX, y, TZ); S.bucket.rotation.set(0, 0, 0); S.bwater.visible = fill > 0; S.bwater.position.y = .03 + .3 * fill;
    setTube(S.hoseTop, V3(TX + .12, y + .3, TZ + .05), V3(TX + .2, .03, TZ + .7)); }
  const lean = t => 0;
  const JT = [SP[0] - .8, SP[2] - 1.6], JRY = .35;   // Jacob's spot by the sprinkler

  const beats = [
    [ // 0 Your friend Jacob wants a sprinkler that actually sprays.
      (E, u, s) => { spray(0, E.t); const j = J(JT[0], JT[1], JRY, 'stand', 'happy'); j.act('point', E.t - W(0, 'sprinkler'), { dir: [.35, -.4, .85] });
        mv([SP[0] + 1.0, 1.3, SP[2] + 4.2], [SP[0] + .8, 1.35, SP[2] + 3.9], [SP[0] - .3, .8, SP[2] - .6], [SP[0] - .3, .85, SP[2] - .6], E.smooth(u), 50); },
      // He puts a bucket of water on a ladder and runs a hose down. Boom, he has a water tower.
      (E, u, s) => { S.step.visible = true; const tb = W(0, 'bucket') + .3, ry = 2.36, L = V3(Math.cos(ry), 0, -Math.sin(ry)).multiplyScalar(-1), by = E.t < tb ? 1.2 : 1.2 + E.smooth(E.cl((E.t - tb) / .9, 0, 1)) * .65; bucketAt(0, 1); S.bucket.position.y = by;
        if (E.t < W(0, 'hose')) S.hoseTop.visible = false; const jp = [TX - .42, TZ + .42]; const j = J(jp[0], jp[1], ry, 'stand', E.t > W(0, 'Boom') ? 'proud' : 'focus');
        const bc = S.bucket.position.clone().add(V3(0, .25, 0)); if (E.t < W(0, 'Boom') - .2) j.act('lift', E.t - tb, { at: [bc.clone().addScaledVector(L, .18), bc.clone().addScaledVector(L, -.18)], up: 1 }); else j.act('present', E.t - W(0, 'Boom') - .4, { side: 'R' });
        mv([TX - 2.2, 1.6, TZ + 4.4], [TX - 2.4, 1.7, TZ + 4.2], [TX - .2, 1.2, TZ], [TX - .3, 1.3, TZ], E.smooth(u), 52); },
      // The sprinkler just dribbles. [sighs] Jacob. Come on, bro.
      (E, u, s) => { S.step.visible = true; bucketAt(0, 1); spray(.05, E.t); const sw = W(0, 'Jacob', 1) - .4;
        const j = J(JT[0], JT[1], JRY, 'stand', E.t > sw ? 'tired' : 'calm'); if (E.t > sw) j.act('facepalm', E.t - sw - .6, { side: 'L' });
        const k = E.smooth(E.cl((E.t - sw + .6) / 1.2, 0, 1)), h = head(j), ry = JRY, f = V3(Math.sin(ry), 0, Math.cos(ry));
        look([E.lp(SP[0] + .9, h.x + f.x * 1.7, k), E.lp(.75, h.y + .06, k), E.lp(SP[2] + 1.3, h.z + f.z * 1.7, k)], [E.lp(SP[0], h.x, k), E.lp(.45, h.y - .04, k), E.lp(SP[2], h.z, k)], E.lp(44, 42, k)); }
    ],
    [ // 1 So he puts the bucket on four tall steel legs.
      (E, u, s) => { const tl = W(1, 'legs') - 1.6; setW(1, { legs: E.cl((E.t - tl) / 1.8, 0, 1) }); bucketAt(1, 1); S.bucket.position.y = .3 + (LH + .07 - .3) * E.easeOutBack(E.cl((E.t - tl) / 1.8, 0, 1), 1.1);
        setTube(S.hoseTop, S.bucket.position.clone().add(V3(.12, .3, .05)), V3(TX + .2, .03, TZ + .7));
        if (E.t > tl + 1.7 && E.t < tl + 1.9) E.shake = .05; const j = J(TX - 3.2, TZ + 3.4, 2.4, 'stand', 'focus'); j.act('point', E.t - W(1, 'tall'), { dir: [.35, .7, .6] });
        mv([TX - 7.5, 2.0, TZ + 12], [TX - 7.2, 3.0, TZ + 11.5], [TX, 3.2, TZ], [TX, 3.8, TZ], E.smooth(u), 58); },
      // The higher the water sits, the harder it pushes.
      (E, u, s) => { setW(1); bucketAt(1, .8); spray(.45 * E.smooth(E.cl((E.t - W(1, 'The', 1) + .2) / .8, 0, 1)), E.t); const j = J(JT[0], JT[1], JRY, 'stand', 'happy'); j.act('thumbsUp', E.t - W(1, 'harder'));
        mv([SP[0] + 4.5, 1.6, SP[2] + 6.5], [SP[0] + 4.2, 1.8, SP[2] + 6.0], [SP[0] - .5, 1.1, SP[2] - 1], [SP[0] - .6, 1.2, SP[2] - 1], E.smooth(u), 56); },
      // This is called hydraulic head.
      (E, u, s) => { setW(1); bucketAt(1, .6); spray(.45, E.t); const k = E.smooth(u); look([TX - 9 + k, 1.0, TZ + 9.5 - k], [TX - 1.0, E.lp(4.5, 3.0, k), TZ], 60); }
    ],
    [ // 2 The sprinkler sprays. For like, a second. Then the bucket is empty.
      (E, u, s) => { setW(2); const te = W(2, 'empty') - .3, f = E.cl(1 - (E.t - W(2, 'The')) / (te - W(2, 'The')), 0, 1); bucketAt(2, f * .6); spray(E.t < te ? .45 : E.t < te + .5 ? .45 * (1 - (E.t - te) / .5) + .05 : .05 * Math.max(0, 1 - (E.t - te - .5)), E.t);
        const j = J(JT[0], JT[1], JRY, 'stand', E.t > te ? 'tired' : 'happy'); if (E.t < te - .1) j.act('clap', E.t - W(2, 'sprays') + .1, { period: .5 }); else j.act('shrug', E.t - te - .3);
        mv([SP[0] + 3.4, 1.4, SP[2] + 4.6], [SP[0] + 3.1, 1.5, SP[2] + 4.3], [SP[0] - .2, .9, SP[2] - .5], [SP[0] - .2, 1.0, SP[2] - .5], E.smooth(u), 54); }
    ],
    [ // 3 So he lifts a big steel tank on top.
      (E, u, s) => { const tl = W(3, 'lifts') - .1; setW(3, { tank: E.cl((E.t - tl) / 1.8, 0, 1) }); if (E.t > tl + 1.6 && E.t < tl + 1.8) E.shake = .08; if (E.t > tl + 1.6 && E.t < tl + 2.6) K.dust(V3(TX, LH, TZ), .3, E.t);
        const j = J(TX - 3.4, TZ + 3.6, 2.5, 'stand', 'focus'); j.act('point', E.t - W(3, 'tank'), { dir: [.3, .8, .5] });
        mv([TX - 9, 2.4, TZ + 13.5], [TX - 8.6, 3.2, TZ + 13], [TX, 4.6, TZ], [TX, 5.2, TZ], E.smooth(u), 60); },
      // This is the storage tank. It holds water until someone needs it.
      (E, u, s) => { setW(3); const k = E.smooth(u); const c = V3(TX, LH + 1.5, TZ); look([c.x - 4.2 + k * .6, c.y - 1.5 + k * .4, c.z + 5.0 - k * .5], [c.x, c.y + .1, c.z], 50); }
    ],
    [ // 4 But all that water is heavy, and in the wind the tall legs start to lean.
      (E, u, s) => { const tw = W(4, 'wind') - .2, ln = E.t < tw ? 0 : (.07 * E.smooth(E.cl((E.t - tw) / 2.2, 0, 1)) + Math.sin((E.t - tw) * 3.1) * .02 * E.cl(E.t - tw, 0, 1)); setW(4, { lean: -ln });
        if (E.t > tw) K.leaves(q => { const ph = (q[0] + E.t * .6) % 1; return [TX - 12 + ph * 24, 1 + q[1] * 8 + Math.sin(ph * 9 + q[2] * 6) * .5, TZ - 3 + q[2] * 8]; });
        const j = J(TX - 3.8, TZ + 4.2, 2.6, 'stand', E.t > W(4, 'lean') - .3 ? 'scared' : 'calm');
        mv([TX - 8, 2.0, TZ + 14], [TX - 8.3, 2.2, TZ + 13.7], [TX, 4.4, TZ], [TX, 4.6, TZ], E.smooth(u), 60); },
      // Lowkey terrifying.
      (E, u, s) => { setW(4, { lean: -.08 }); const j = J(TX - 3.8, TZ + 4.2, 2.6 + .4, 'stand', 'scared'); j.act('flinch', E.t - W(4, 'Lowkey') - .1); faceCam(j, 1.7, .3, .1); }
    ],
    [ // 5 So he connects the legs with diagonal steel rods in an X.
      (E, u, s) => { const tb = W(5, 'diagonal') - .3; setW(5, { brace: E.cl((E.t - tb) / 1.8, 0, 1), lean: -.08 * (1 - E.smooth(E.cl((E.t - tb - 1.2) / .8, 0, 1))) });
        const j = J(TX - 3.4, TZ + 3.4, 2.4, 'stand', 'focus'); j.act('present', E.t - W(5, 'rods'), { side: 'R' });
        mv([TX - 7.5, 1.8, TZ + 10.5], [TX - 7.2, 2.2, TZ + 10.2], [TX - .3, 3.0, TZ], [TX - .3, 3.2, TZ], E.smooth(u), 58); },
      // This is cross bracing. The triangles stop the legs from swaying.
      (E, u, s) => { setW(5, { lean: Math.sin(E.t * 3.1) * .002 }); K.leaves(q => { const ph = (q[0] + E.t * .6) % 1; return [TX - 12 + ph * 24, 1 + q[1] * 8, TZ - 3 + q[2] * 8]; });
        const k = E.smooth(u); look([TX - 2.0 - k * 1.2, 2.0 + k * .6, TZ + 4.2 + k * 1.5], [TX + .2, 2.8 + k * .5, TZ], 52); }
    ],
    [ // 6 But to fill it, he carries buckets up the ladder.
      (E, u, s) => { setW(6); const t0 = W(6, 'carries') - .8, y = E.cl((E.t - t0) * .45, 0, 2.2); const lz = E.lp(B0 + .25, B1 + .3, (y + 1.0) / (LH + 1.2));
        const j = J(TX + .7, TZ + lz + .42, Math.PI, 'stand', 'pain', y); const hp = V3(TX + .7, y + 1.75, TZ + E.lp(B0 + .25, B1 + .3, (y + 1.75) / (LH + 1.2)) + .02); j.act('pull', E.t - t0 + .2, { at: hp });
        S.bucket.visible = true; S.bucket.position.set(TX + .7 + .28, y + .35, TZ + lz + .45); S.bwater.visible = true; S.bucket.rotation.z = Math.sin(E.t * 4) * .1;
        mv([TX + 3.6, 1.6, TZ + 6.2], [TX + 3.4, 2.6, TZ + 6.0], [TX + .7, 1.3, TZ + 1.5], [TX + .7, 2.3, TZ + 1.5], E.smooth(u), 52); },
      // One at a time. Bro thought he cooked.
      (E, u, s) => { setW(6); const j = J(TX + 1.0, TZ + 3.2, .4, 'stand', 'tired'); j.act('shrug', E.t - W(6, 'thought') - .1);
        S.bucket.visible = true; S.bucket.position.set(TX + 1.6, 0, TZ + 3.4); S.bucket2.visible = true; S.bucket2.position.set(TX + 1.8, 0, TZ + 3.0); faceCam(j, 1.8, -.3); }
    ],
    [ // 7 So he adds a pump and one big pipe up the middle.
      (E, u, s) => { const tp = W(7, 'pump') - .2, tr = W(7, 'pipe') - .3; setW(7, { pump: E.cl((E.t - tp) / .7, 0, 1), riser: E.smooth(E.cl((E.t - tr) / 1.4, 0, 1)) }); if (E.t > tp + .6 && E.t < tp + .75) E.shake = .05;
        const j = J(TX - 2.8, TZ + 3.0, 2.5, 'stand', 'focus'); j.act('present', E.t - W(7, 'middle') + .1, { side: 'R' });
        mv([TX - 6, 1.6, TZ + 8.5], [TX - 5.6, 2.6, TZ + 8.2], [TX - .3, 1.6, TZ], [TX - .3, 3.0, TZ], E.smooth(u), 56); },
      // This is the riser. It carries water up to the tank and back down.
      (E, u, s) => { setW(7); const k = E.smooth(u); look([TX + 1.4, E.lp(1.2, 3.0, k), TZ + 3.4], [TX, E.lp(1.0, 5.8, k), TZ], 56); }
    ],
    [ // 8 But the pump keeps going, and the tank spills over the top,
      (E, u, s) => { setW(8); const ts = W(8, 'spills') - .2; S.pump.position.x = -1.0 + Math.sin(E.t * 70) * .004;
        if (E.t > ts) { S.spill.pts.visible = true; const a0 = E.t - ts; S.spill.set(q => { const a = q[0] * Math.PI * 2, ph = (q[1] + E.t * 1.1) % 1, tt = ph * 1.2; if (tt > a0) return [0, -9, 0]; const r = TR + .05 + tt * .6, y = LH + .35 + TH + .05 - 4.9 * tt * tt * 1.6; return [TX + Math.cos(a) * r, Math.max(.02, y), TZ + Math.sin(a) * r]; }); }
        const j = J(TX + 1.3, TZ + 2.6, -2.6, 'stand', E.t > ts ? 'shock' : 'calm'); if (E.t > ts + .3) j.act('point', E.t - ts - .9, { dir: [.2, .8, .5] });
        mv([TX - 6.5, 2.0, TZ + 11.5], [TX - 6.2, 2.4, TZ + 11.0], [TX, 4.5, TZ], [TX, 4.8, TZ], E.smooth(u), 60); },
      // right onto Jacob.
      (E, u, s) => { setW(8); S.spill.pts.visible = true; const j = J(TX + 1.3, TZ + 2.6, -2.6, 'stand', 'cold'); j.act('flinch', E.t - W(8, 'right') - .1); const h = head(j);
        S.spill.set(q => { const ph = (q[1] + E.t * 1.3) % 1; return [h.x + (q[0] - .5) * .9, h.y + 2.5 - ph * 2.8, h.z + (q[2] - .5) * .9]; }); faceCam(j, 1.8, .2, .15); }
    ],
    [ // 9 So he adds a pipe from the top of the tank down to the ground.
      (E, u, s) => { const to = W(9, 'pipe') - .2; setW(9, { ovf: E.cl((E.t - to) / 2.2, 0, 1) }); const j = J(TX - 2.6, TZ + 3.6, 2.2, 'stand', 'focus'); j.act('point', E.t - W(9, 'top'), { dir: [.4, .7, .6] });
        mv([TX - 5, 3.4, TZ + 13], [TX - 4.6, 3.8, TZ + 12.5], [TX + 2.5, 4.4, TZ], [TX + 2.5, 3.8, TZ], E.smooth(u), 60); },
      // This is the overflow pipe. Extra water goes there.
      (E, u, s) => { setW(9); gushAt(E.t); const k = E.smooth(u); const p = V3(TX + 7.4, 1.0, TZ); look([p.x - 3.0 + k * .5, 2.4, p.z + 4.2], [p.x - .6, 1.4, p.z], 50); },
      // Into the neighbor's pool. [chuckles]
      (E, u, s) => { setW(9); gushAt(E.t); K.splash([TX + 7.4, .3, TZ], (E.t * 1.0) % 1.2 + .1, .4); S.nb.root.visible = true; S.nb.root.position.set(18, 0, 3.2); S.nb.root.rotation.y = -2.4; S.nb.pose('stand', E.t); S.nb.face('tired', E.t); S.nb.act('facepalm', E.t - W(9, 'pool') - .4);
        mv([17.5, 2.4, 9.5], [17.0, 2.6, 9.2], [15.4, 1.2, TZ], [15.4, 1.3, TZ], E.smooth(u), 56); }
    ],
    [ // 10 But when he opens the sprinkler, the tank sucks inward and crumples.
      (E, u, s) => { const ts = W(10, 'sucks') - .1, d = E.t < ts ? 0 : E.easeOutBack(E.cl((E.t - ts) / 1.2, 0, 1), .4); setW(10, { dent: d }); if (E.t > ts && E.t < ts + 1.0) E.shake = .04;
        S.hw.rotation.z = E.cl((E.t - W(10, 'opens') + .3) * 4, 0, 4); const hw = S.valve.localToWorld(V3(0, .32, .1));
        const j = J(TX - .45, TZ + 1.15, 2.6, 'stand', E.t > ts ? 'scared' : 'focus'); if (E.t < ts + .2) j.act('grip', E.t - W(10, 'But') - .4, { at: [hw.clone().add(V3(-.1, .02, 0)), hw.clone().add(V3(.1, .02, 0))] }); else j.act('flinch', E.t - ts - .3);
        spray(.6, E.t); const k = E.smooth(E.cl((E.t - ts + .9) / 1.4, 0, 1)); look([E.lp(TX - 2.4, TX - 4.2, k), E.lp(1.3, 5.2, k), E.lp(TZ + 3.2, TZ + 6.6, k)], [E.lp(TX - .2, TX, k), E.lp(.8, 7.4, k), TZ], E.lp(50, 50, k)); }
    ],
    [ // 11 So he puts a vent on the roof. Air flows in
      (E, u, s) => { const tv = W(11, 'vent') - .2; setW(11, { vent: E.cl((E.t - tv) / .7, 0, 1), dent: E.t < tv + .8 ? .6 * (1 - E.smooth(E.cl((E.t - tv - .3) / .5, 0, 1))) + .4 * (E.t < tv + .3 ? 1 : 0) : 0 });
        if (E.t > tv + .5 && E.t < tv + .7) E.shake = .04; const c = V3(TX, LH + .35 + TH + .9, TZ); mv([c.x - 3.6, c.y + 1.6, c.z + 4.8], [c.x - 3.2, c.y + 1.4, c.z + 4.3], [c.x, c.y - .6, c.z], [c.x, c.y - .4, c.z], E.smooth(u), 52); },
      // as the water flows out. This is the tank vent.
      (E, u, s) => { setW(11); S.air.pts.visible = true; const c = V3(TX, LH + .35 + TH + 1.1, TZ); S.air.set(q => { const ph = (q[0] + E.t * .9) % 1, a = q[1] * 6.283, r = .9 * (1 - ph) + .05; return [c.x + Math.cos(a) * r, c.y + .35 * (1 - ph) - .2 * ph, c.z + Math.sin(a) * r]; });
        spray(.7, E.t); const k = E.smooth(u); look([c.x - 2.6 - k * .4, c.y + 1.0, c.z + 3.0 + k * .3], [c.x, c.y - .4, c.z], 48); }
    ],
    [ // 12 Now the sprinkler sprays across the whole yard.
      (E, u, s) => { setW(12); spray(1, E.t); const j = J(SP[0] + .3, SP[2] + 2.0, .5, 'stand', 'happy'); j.act('victory', E.t - W(12, 'yard') + .1);
        mv([SP[0] + 4.5, 2.2, SP[2] + 8.0], [SP[0] + 4.2, 2.6, SP[2] + 7.6], [SP[0] - 1, 1.4, SP[2] - 2], [SP[0] - 1, 1.8, SP[2] - 2], E.smooth(u), 60); },
      // Great job, Jacob. You built a water tower. What should he build next?
      (E, u, s) => { setW(12); spray(1, E.t); J(SP[0] + .5, SP[2] + 2.2, .3, 'wave', 'happy');
        mv([SP[0] - 1.5, 1.9, SP[2] + 7.5], [SP[0] - 1.2, 2.2, SP[2] + 7.1], [TX - 3, 3.4, TZ], [TX - 3, 3.6, TZ], E.smooth(u), 60); }
    ]
  ];
  function gushAt(t) { S.gush.pts.visible = true; const p = V3(TX + 7.4, .95, TZ); S.gush.set(q => { const ph = (q[0] + t * 1.6) % 1, tt = ph * .45; return [p.x + (q[1] - .5) * .1 + tt * .4, p.y - 4.9 * tt * tt * 2 - tt * 1.2, p.z + (q[2] - .5) * .12]; }); }
  const cuts = [['He', 'The'], ['higher', 'This'], [], ['This'], ['Lowkey'], ['This'], ['One'], ['This'], ['right'], ['This', 'Into'], [], ['as'], ['Great']];
  const pre = () => { K.reset(); S.step.visible = S.bucket.visible = S.bucket2.visible = false; S.hoseTop.visible = false; S.spk.visible = true; S.hose.visible = true; S.bucket.rotation.set(0, 0, 0);
    [S.spray, S.spill, S.gush, S.air].forEach(p => p.pts.visible = false); S.nb.root.visible = false; if (S.tw) { S.tw.rotation.set(0, 0, 0); S.pump.position.x = -1.0; } };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setW(12); look([TX - 8, 3.0, TZ + 10], [TX, 4.4, TZ], 56); },
    (E_, u, s) => { pre(); setW(12); look([TX - 3.5, 7.6, TZ + 4.8], [TX, 7.6, TZ], 50); },
    (E_, u, s) => { pre(); setW(12); look([TX - 2.6, 1.6, TZ + 3.8], [TX, 1.4, TZ], 50); },
    (E_, u, s) => { pre(); const j = J(2, 6, .3, 'stand', 'happy'); faceCam(j, 1.3, .25); },
  ];
  return { setup, beats, cuts, heroShots };
})();
