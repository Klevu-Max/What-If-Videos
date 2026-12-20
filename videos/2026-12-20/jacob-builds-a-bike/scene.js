/* Jacob builds a bike (build format). Set: the backyard (E.buildWorld, no river); riding lane along +x at z = 6 (camera on the +z side =
   the bike's drive side), build spot at (0, 0, 6), fence crash at x = 12, finale in the neighbor's yard riding -z toward the pool.
   Real reference (Wikipedia "Bicycle frame", Exploratorium "Frames", Wikipedia "Derailleur gears", "Freewheel", "Bicycle chain",
   "Bicycle brake"): the diamond frame is two triangles (main: head tube, top tube, down tube, seat tube; rear: seat stays and chain
   stays) and is very stiff because it is made of triangles; the head tube holds the fork's steerer on bearings (steering); a roller
   chain carries power from the pedals' chainring to a sprocket on the rear wheel; a freewheel ratchet lets the wheel turn while the
   pedals stay still (coasting) - without it (fixed gear) the wheel drives the pedals; a derailleur moves the chain from one sprocket to
   another (smaller rear sprocket = more wheel turns per pedal turn); rim brakes: levers pull pads that squeeze the rim, friction slows it.
   Our bike (real proportions, flat-bar hybrid, rider 1.78 m): 700c wheels (tyre outer diameter ~0.68 m, rim 0.60 m), wheelbase 1.02 m,
   bottom bracket height 0.27 m, chainstays 0.42 m, cranks 0.17 m, 44T chainring (r 0.10), single 16T cog (r 0.04), 8-speed cassette
   (r 0.028-0.06), flat bar 0.60 m wide at 1.04 m, saddle at 0.92 m, steel tubes 28-38 mm in deep teal paint.
   STAGE CHAIN (one visible change each):
     0 wooden plank on two wheels in fixed brackets                 -> he sits, pushes off, rolls straight into the fence
     1 + fork: front wheel in a turning fork with a handlebar          -> he can steer (weaves)
     2   plank sags in the middle under him and scrapes the ground
     3 + diamond frame (two triangles of steel tubes) + saddle replaces the plank; wheels slide in to the real wheelbase
     4   no drive: he still pushes with his feet (walking)
     5 + chain drive: cranks, pedals, chainring, rear cog, chain   -> he pedals
     6   fixed gear: when he stops pedaling, the pedals keep spinning and smack his legs
     7 + freewheel: ratchet in the rear hub                        -> coasts with feet still
     8   legs spin like a blender at speed
     9 + derailleur: 8-cog cassette and a derailleur arm; chain shifts to a smaller cog -> fast at a calm cadence
    10   too fast, can't stop
    11 + rim brakes: levers, cables, brake arms with pads on both rims -> stops
    12   finale: stops perfectly at the neighbor's pool edge... and tips in */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const RW = .34, LZ = 6;                   // wheel radius (tyre), riding lane z
  const BB = [0, .27], RA = [-.42, .34], FAX = [.6, .34], SC = [-.17, .8], HT = [.47, .87], HB = [.51, .72], BAR = [.42, 1.04];
  let M;
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg, r2) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r2 == null ? r : r2, r, L, seg || 20), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  function mats() {
    M = { paint: K.real('paint', 0x1f5a6b), paintD: K.real('paint', 0x17424f), alu: K.real('metal', 0xb9bfc6), dark: K.real('metal', 0x3a3e44), black: K.real('plastic', 0x1b1d20),
      tyre: K.real('rubber', 0x1e1f22), rim: K.real('metal', 0xc4c9cf), spoke: K.real('chrome', 0xd8dce0), chainM: null, wood: K.real('wood', 0xb08a60, { dirt: .2 }), woodD: K.real('wood', 0x8a6a48, { dirt: .3 }),
      steel: K.real('metal', 0x8d939a, { dirt: .2 }), leather: K.real('leather', 0x26221f), rubber: K.real('rubber', 0x2a2b2e), pad: K.real('rubber', 0x2d2a26), cable: E.std(0x111214, { roughness: .5 }),
      gold: K.metal(0xd9b44a), white: K.real('plastic', 0xeeeeea), red: K.real('plastic', 0xc0392b) };
    const ct = E.canvasTex(64, 16, (c, w, h) => { c.fillStyle = '#3a3e44'; c.fillRect(0, 0, w, h); c.fillStyle = '#c4c9cf'; c.fillRect(2, 3, 28, 10); c.fillRect(34, 3, 28, 10); c.fillStyle = '#5a5e64'; c.beginPath(); c.arc(16, 8, 3, 0, 7); c.arc(48, 8, 3, 0, 7); c.fill(); });
    ct.wrapS = ct.wrapT = T.RepeatWrapping; M.chainTex = ct; M.chainM = new T.MeshStandardMaterial({ map: ct, metalness: .6, roughness: .35, envMap: K.env });
  }
  /* ---------- wheel: tyre with tread, rim with braking track, hub, 32 laced spokes, valve; spins about local z ---------- */
  function wheel() {
    const g = new T.Group(), sp = new T.Group(); g.add(sp);
    E.mesh(new T.TorusGeometry(RW - .018, .018, 16, 96), M.tyre, sp, 0, 0, 0);
    for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, n = E.mesh(new T.BoxGeometry(.008, .006, .022), M.tyre, sp, Math.cos(a) * (RW - .001), Math.sin(a) * (RW - .001), 0); n.rotation.z = a; }
    const rim = E.mesh(K.lathe([[.296, -.011], [.306, -.012], [.322, -.01], [.322, .01], [.306, .012], [.296, .011]], 96), M.rim, sp, 0, 0, 0); rim.rotation.x = Math.PI / 2;
    E.mesh(new T.CylinderGeometry(.018, .018, .1, 24), M.alu, sp, 0, 0, 0).rotation.x = Math.PI / 2;
    [-1, 1].forEach(s => { const f = E.mesh(new T.CylinderGeometry(.03, .03, .004, 24), M.alu, sp, 0, 0, s * .034); f.rotation.x = Math.PI / 2; });
    for (let i = 0; i < 32; i++) { const side = i % 2 ? 1 : -1, a = i / 32 * Math.PI * 2, ah = a + side * .35; tube(sp, [Math.cos(ah) * .028, Math.sin(ah) * .028, side * .034], [Math.cos(a) * .296, Math.sin(a) * .296, side * .004], .0012, M.spoke, 4); }
    tube(sp, [0, .296, 0], [0, .265, 0], .003, M.alu, 6);
    const ax = E.mesh(new T.CylinderGeometry(.006, .006, .14, 8), M.steel, g, 0, 0, 0); ax.rotation.x = Math.PI / 2; [-1, 1].forEach(s => E.mesh(new T.CylinderGeometry(.009, .009, .006, 6), M.steel, g, 0, 0, s * .066).rotation.x = Math.PI / 2);
    return { g, sp };
  }
  /* gear (chainring / cog) as an extruded toothed disc; r = pitch radius, n teeth */
  function gear(r, n, th, holes) { const sh = new T.Shape(); for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, k = i % 4, rr = k === 1 || k === 2 ? r + .005 : r - .002; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
    if (holes) for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, h = new T.Path(); h.absarc(Math.cos(a) * r * .55, Math.sin(a) * r * .55, r * .22, 0, Math.PI * 2, true); sh.holes.push(h); }
    const ge = new T.ExtrudeGeometry(sh, { depth: th || .003, bevelEnabled: false, curveSegments: 4 }); ge.translate(0, 0, -(th || .003) / 2); return ge; }

  function bike() {
    const B = S.bk = K.prop(new T.Group()); S.lean = new T.Group(); B.add(S.lean);   // B = position + heading, lean = tip/roll
    // wheels
    S.rw = wheel(); S.rwG = new T.Group(); S.rwG.add(S.rw.g); S.rw.g.position.set(RA[0], RA[1], 0); S.lean.add(S.rwG);
    S.fa = new T.Group(); S.lean.add(S.fa);   // front assembly: fork + front wheel + stem + bar (steers about the head axis)
    S.fw = wheel(); S.fw.g.position.set(FAX[0], FAX[1], 0); S.fa.add(S.fw.g);
    // fork (crown, two blades with a little rake, steerer), stem, bar, grips
    S.fork = new T.Group(); S.fa.add(S.fork);
    { box(S.fork, .06, .03, .13, .008, M.paintD, HB[0], HB[1] - .01, 0); [-1, 1].forEach(s => { const c = new T.CatmullRomCurve3([V3(HB[0], HB[1] - .02, s * .05), V3(HB[0] + .05, .52, s * .052), V3(FAX[0] + .01, FAX[1] + .03, s * .05)]);
        E.mesh(new T.TubeGeometry(c, 16, .012, 12), M.paintD, S.fork, 0, 0, 0); box(S.fork, .02, .03, .006, .002, M.dark, FAX[0], FAX[1] + .01, s * .053); });
      tube(S.fork, [HB[0], HB[1], 0], [HT[0], HT[1] + .02, 0], .014, M.dark); tube(S.fork, [HT[0], HT[1] + .02, 0], [BAR[0] + .02, BAR[1] - .01, 0], .016, M.black, 20);
      box(S.fork, .05, .04, .05, .01, M.black, BAR[0], BAR[1], 0); const bar = new T.CatmullRomCurve3([V3(BAR[0] - .04, BAR[1] + .01, -.3), V3(BAR[0], BAR[1], -.12), V3(BAR[0], BAR[1], .12), V3(BAR[0] - .04, BAR[1] + .01, .3)]);
      E.mesh(new T.TubeGeometry(bar, 30, .011, 12), M.black, S.fork, 0, 0, 0); [-1, 1].forEach(s => { tube(S.fork, [BAR[0] - .033, BAR[1] + .008, s * .2], [BAR[0] - .04, BAR[1] + .01, s * .305], .016, M.rubber, 16); E.mesh(new T.CylinderGeometry(.017, .017, .008, 16), M.black, S.fork, BAR[0] - .04, BAR[1] + .01, s * .31).rotation.x = Math.PI / 2; });
      const bell = E.mesh(new T.SphereGeometry(.018, 16, 8, 0, 6.3, 0, 1.6), M.alu, S.fork, BAR[0], BAR[1] + .02, -.1); }
    // plank bike (stages 0-2): plank (segmented so it can sag), rear + front fixed brackets
    S.pl = new T.Group(); S.lean.add(S.pl); S.plSeg = [];
    for (let i = 0; i < 12; i++) { const m = box(S.pl, .135, .04, .22, .006, M.wood, 0, 0, 0); S.plSeg.push(m); }
    S.brR = new T.Group(); S.pl.add(S.brR); [-1, 1].forEach(s => tube(S.brR, [RA[0] - .28, .74, s * .06], [RA[0] - .28, RA[1], s * .06], .012, M.steel)); box(S.brR, .1, .02, .16, .004, M.steel, RA[0] - .28, .73, 0);
    S.brF = new T.Group(); S.pl.add(S.brF); [-1, 1].forEach(s => tube(S.brF, [FAX[0] + .1, .74, s * .06], [FAX[0] + .1, FAX[1], s * .06], .012, M.steel)); box(S.brF, .1, .02, .16, .004, M.steel, FAX[0] + .1, .73, 0);
    S.plHead = new T.Group(); S.pl.add(S.plHead); box(S.plHead, .12, .06, .1, .01, M.steel, HB[0] + .1, .735, 0); K.bolts(S.plHead, [[HB[0] + .07, .768, .03], [HB[0] + .13, .768, -.03]], .008);
    // diamond frame (stage 3+): two triangles
    S.fr = new T.Group(); S.lean.add(S.fr); S.tubes = [];
    { const P = (a, b, r, m, z1, z2, r2) => { const t = tube(S.fr, [a[0], a[1], z1 || 0], [b[0], b[1], z2 || 0], r, m || M.paint, 24, r2); S.tubes.push(t); return t; };
      P(BB, SC, .015); P(SC, HT, .014); P(BB, HB, .019, null, 0, 0, .017); P(HB, [HT[0], HT[1] + .01], .02);
      [-1, 1].forEach(s => { P([BB[0] - .01, BB[1], s * .03], [RA[0], RA[1], s * .062], .009); P([SC[0], SC[1] - .02, s * .012], [RA[0] + .01, RA[1] + .02, s * .062], .008); box(S.fr, .04, .035, .005, .003, M.dark, RA[0] + .01, RA[1], s * .066); });
      const sh = E.mesh(new T.CylinderGeometry(.021, .021, .075, 24), M.paintD, S.fr, BB[0], BB[1], 0); sh.rotation.x = Math.PI / 2;
      E.mesh(new T.CylinderGeometry(.022, .022, .02, 24), M.dark, S.fr, HT[0], HT[1] + .02, 0).rotation.z = Math.atan2(HT[0] - HB[0], HT[1] - HB[1]) * -1;
      E.mesh(new T.CylinderGeometry(.022, .022, .02, 24), M.dark, S.fr, HB[0], HB[1] - .005, 0);
      const dc = K.decal('JACOB', .18, .035, '#1f5a6b', '#f2efe6'); const mid = [(BB[0] + HB[0]) / 2, (BB[1] + HB[1]) / 2]; dc.position.set(mid[0], mid[1], .0195); dc.rotation.z = Math.atan2(HB[1] - BB[1], HB[0] - BB[0]); S.fr.add(dc);
      // seatpost, clamp, saddle
      tube(S.fr, [SC[0], SC[1], 0], [SC[0] - .035, .9, 0], .0135, M.alu); box(S.fr, .03, .02, .035, .004, M.dark, SC[0], SC[1] + .005, 0);
      const ss = new T.Shape(); ss.moveTo(.13, 0); ss.bezierCurveTo(.13, .025, .05, .03, 0, .045); ss.bezierCurveTo(-.06, .085, -.13, .08, -.13, 0); ss.bezierCurveTo(-.13, -.08, -.06, -.085, 0, -.045); ss.bezierCurveTo(.05, -.03, .13, -.025, .13, 0);
      const sg = new T.ExtrudeGeometry(ss, { depth: .035, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 4, curveSegments: 16 }); sg.rotateX(Math.PI / 2); S.saddle = E.mesh(sg, M.leather, S.fr, SC[0] - .04, .935, 0);
      [-1, 1].forEach(s => tube(S.fr, [SC[0] - .1, .9, s * .02], [SC[0] + .03, .9, s * .02], .003, M.alu, 6)); }
    // triangle overlay (explainer) for the diamond frame close-up
    S.tri = new T.Group(); S.lean.add(S.tri); { const lm = new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .9, depthTest: false });
      [[BB, SC, HT, HB], [BB, RA, SC]].forEach(pts => { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const t = tube(S.tri, [a[0], a[1], .05], [b[0], b[1], .05], .008, lm, 6); t.renderOrder = 10; t.userData.noOutline = true; } }); }
    // drivetrain (stage 5+): crankset, pedals, rear cog / cassette, chain, freewheel ratchet, derailleur
    S.dt = new T.Group(); S.lean.add(S.dt);
    S.crank = new T.Group(); S.crank.position.set(BB[0], BB[1], 0); S.dt.add(S.crank);
    { const cr = E.mesh(gear(.1, 44, .004, true), M.alu, S.crank, 0, 0, .07); E.mesh(new T.CylinderGeometry(.03, .03, .012, 5), M.dark, S.crank, 0, 0, .075).rotation.x = Math.PI / 2;
      S.pedal = []; [[1, .09, 0], [-1, -.09, Math.PI]].forEach(([s, z, a]) => { const arm = new T.Group(); arm.rotation.z = a; S.crank.add(arm); box(arm, .19, .03, .012, .008, M.alu, .08, 0, z);
        const pg = new T.Group(); pg.position.set(.17, 0, z + s * .055); arm.add(pg); box(pg, .1, .022, .09, .004, M.black, 0, 0, 0); for (let i = 0; i < 4; i++) E.mesh(new T.CylinderGeometry(.002, .002, .008, 6), M.steel, pg, (i % 2 ? .04 : -.04), .013, (i < 2 ? .03 : -.03));
        E.mesh(new T.CylinderGeometry(.006, .006, .06, 8), M.steel, pg, 0, 0, -s * .03).rotation.x = Math.PI / 2; S.pedal.push(pg); }); }
    S.cog = new T.Group(); S.cog.position.set(RA[0], RA[1], 0); S.dt.add(S.cog); E.mesh(gear(.04, 16, .003), M.steel, S.cog, 0, 0, .05);
    S.cas = new T.Group(); S.cas.position.set(RA[0], RA[1], 0); S.dt.add(S.cas); S.casR = [.06, .053, .047, .042, .037, .033, .03, .027];
    S.casR.forEach((r, i) => E.mesh(gear(r, Math.round(r / .0025), .0025), i % 2 ? M.alu : M.steel, S.cas, 0, 0, .036 + i * .0045));
    S.fwh = new T.Group(); S.fwh.position.set(RA[0], RA[1], .078); S.dt.add(S.fwh);   // freewheel ratchet (shown as a cut-away on the hub face)
    { const sh = new T.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * .034, Math.sin(a) * .034); }
      const hp = new T.Path(); for (let i = 0; i <= 18; i++) { const a = -i / 18 * Math.PI * 2, rr = .026; hp[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); const a2 = -(i + .99) / 18 * Math.PI * 2; if (i < 18) hp.lineTo(Math.cos(a2) * .021, Math.sin(a2) * .021); } sh.holes.push(hp);
      const ge = new T.ExtrudeGeometry(sh, { depth: .006, bevelEnabled: false }); E.mesh(ge, M.gold, S.fwh, 0, 0, 0); S.pawls = new T.Group(); S.fwh.add(S.pawls);
      E.mesh(new T.CylinderGeometry(.016, .016, .007, 24), M.dark, S.pawls, 0, 0, .003).rotation.x = Math.PI / 2; [0, Math.PI].forEach(a => { const p = box(S.pawls, .012, .004, .006, .001, M.steel, Math.cos(a) * .019, Math.sin(a) * .019, .003); p.rotation.z = a + .5; }); }
    // rear derailleur (stage 9+): hanger, parallelogram body, cage with two jockey wheels, cable
    S.der = new T.Group(); S.dt.add(S.der); S.derP = new T.Group(); S.der.add(S.derP);
    { box(S.der, .02, .04, .006, .003, M.dark, RA[0] + .005, RA[1] - .03, .07); box(S.der, .05, .03, .025, .008, M.black, RA[0] - .005, RA[1] - .07, .085); const lb = K.decal('8 SPEED', .03, .01, '#1b1d20', '#d8dce0'); lb.position.set(RA[0] - .005, RA[1] - .07, .0985); S.der.add(lb);
      box(S.derP, .012, .1, .006, .003, M.alu, 0, -.045, 0); [0, -.09].forEach(y => { const jw = E.mesh(gear(.016, 11, .004), M.black, S.derP, 0, y, -.006); }); S.jw = S.derP.children.slice(1); S.derP.position.set(RA[0] + .01, RA[1] - .085, .075);
      tube(S.der, [RA[0] + .02, RA[1] - .06, .09], [RA[0] + .18, RA[1] + .02, .03], .0025, M.cable, 6); }
    // chains: single cog (stage 5-8) and cassette on the big / small cog via the derailleur (stage 9+)
    const chainCurve = (rc, zc, der) => { const pts = [], cx = RA[0], cy = RA[1], add = (x, y, z) => pts.push(V3(x, y, z));
      for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 + i / 8 * Math.PI * (der ? .75 : 1); add(cx + Math.cos(a) * rc, cy + Math.sin(a) * rc, zc); }
      if (der) { const jx = RA[0] + .01, jy = RA[1] - .085; for (let i = 0; i <= 3; i++) { const a = Math.PI / 4 - i / 3 * Math.PI / 2; add(jx + Math.cos(a) * .018, jy + Math.sin(a) * .018, zc + .005); }
        for (let i = 0; i <= 5; i++) { const a = Math.PI + i / 5 * Math.PI * .8; add(jx + Math.cos(a) * .018, jy - .09 + Math.sin(a) * .018, zc + .005); } }
      for (let i = 0; i <= 12; i++) { const aa = -Math.PI / 2 + i / 12 * Math.PI; add(BB[0] + Math.cos(aa) * .1, BB[1] + Math.sin(aa) * .1, .07); }
      // reorder: the last loop above walked the front of the chainring from bottom to top; CatmullRom closes the loop
      const c = new T.CatmullRomCurve3(pts, true, 'centripetal'); return c; };
    const chainMesh = (c) => { const L = c.getLength(), m = new T.Mesh(new T.TubeGeometry(c, 260, .0048, 8, true), M.chainM.clone()); m.material.map = M.chainTex.clone(); m.material.map.needsUpdate = true; m.material.map.repeat.set(Math.round(L / .0127), 1); m.userData.L = L; m.castShadow = true; S.dt.add(m); return m; };
    S.ch1 = chainMesh(chainCurve(.04, .05, false)); S.chBig = chainMesh(chainCurve(.06, .036, true)); S.chSmall = chainMesh(chainCurve(.027, .0675, true));
    // rim brakes (stage 11+): levers on the bar, V-brake arms with pads at both rims, cables
    S.brk = new T.Group(); S.lean.add(S.brk); S.pads = [];
    { [-1, 1].forEach(s => { const lv = new T.Group(); lv.position.set(BAR[0] - .02, BAR[1] + .012, s * .19); S.fa.add(lv); S.brkLv = S.brkLv || []; S.brkLv.push(lv); box(lv, .03, .025, .03, .006, M.black, 0, 0, 0); box(lv, .1, .012, .018, .005, M.alu, .03, -.01, s * .045);
        tube(lv, [.0, .0, 0], [.08, -.15, 0], .003, M.cable, 6); });
      const arms = (g, x, y, z0) => { [-1, 1].forEach(s => { box(g, .012, .11, .01, .003, M.alu, x, y + .05, s * .056); box(g, .012, .008, .04, .002, M.dark, x, y, s * .038); const p = box(g, .032, .012, .012, .003, M.pad, x, y, s * .0185); S.pads.push({ m: p, s, z: s * .0185 }); });
        tube(g, [x, y + .1, -.056], [x, y + .1, .056], .002, M.cable, 4); };
      S.brkF = new T.Group(); S.fa.add(S.brkF); arms(S.brkF, FAX[0] + .02, FAX[1] + .304, .045);
      S.brkR = new T.Group(); S.brk.add(S.brkR); arms(S.brkR, RA[0] + .06, RA[1] + .299, .05); tube(S.brk, [HT[0] - .05, HT[1], .02], [SC[0], SC[1] - .01, .02], .0025, M.cable, 6); }
  }
  function props() {
    const Pp = (n, o) => { const q = E.particles(n, o); E.scene.add(q.pts); q.pts.visible = false; return q; };
    S.spark = Pp(90, { color: 0xffd27a, size: .04, opacity: 1, additive: true }); S.chips = Pp(60, { color: 0xc9a476, size: .03, opacity: 1 }); S.speed = Pp(80, { color: 0xffffff, size: .04, opacity: .7 });
    S.nb = E.person({ real: true, shirt: 0xd96a3a, pants: 0x4a5560, shoes: 0x3a2a1e, hair: 0x9a9a94, skin: 0xd8a985 }); K.outline(S.nb.root, .008); E.scene.add(S.nb.root); S.nb.root.visible = false;
  }
  function setup() { T = E.THREE; K = E.buildWorld(E, {}); mats(); bike(); props(); }

  /* ---------- bike state ----------
     st stage; o.at [x, z], o.head heading (rad, 0 = +x), o.d distance travelled (wheel spin), o.crank crank angle (rad), o.steer, o.roll, o.pitch,
     o.sag 0..1 plank sag, o.frame 0..1 build-in, o.dt 0..1 drivetrain build-in (pedals, gear, chain in order), o.fw / o.cas / o.der / o.brk 0..1, o.gear 'big'|'small', o.squeeze 0..1 */
  function setB(st, o) {
    o = o || {}; const Bk = S.bk; Bk.visible = true; const at = o.at || [0, LZ]; Bk.position.set(at[0], o.y || 0, at[1]); Bk.rotation.set(0, o.head || 0, 0); S.lean.rotation.set(o.roll || 0, 0, o.pitch || 0);
    const k = v => v == null ? 1 : v, wa = -(o.d || 0) / RW;
    S.rw.sp.rotation.z = wa; S.fw.sp.rotation.z = wa;
    const fk = st >= 3 ? k(o.frame) : 0;
    // front assembly: plank position (+.1) before the frame, real head tube position after
    S.fa.position.set(.1 * (1 - E.smooth(E.cl(fk * 1.5 - .5, 0, 1))), 0, 0); S.rwG.position.x = -.28 * (1 - E.smooth(E.cl(fk * 1.5 - .5, 0, 1)));
    const steer = o.steer || 0, hx = HB[0] + S.fa.position.x; S.fa.rotation.set(0, 0, 0); if (steer) { S.fa.position.x -= 0; const ax = V3(HT[0] - HB[0], HT[1] - HB[1], 0).normalize(); S.fa.position.sub(V3(hx, HB[1], 0)); S.fa.position.applyAxisAngle(ax, steer); S.fa.position.add(V3(hx, HB[1], 0)); S.fa.quaternion.setFromAxisAngle(ax, steer); }
    S.rwG.visible = S.fa.visible = S.brR.visible = true; S.fork.visible = st >= 1; S.brF.visible = st === 0; S.plHead.visible = st >= 1 && st < 3;
    // plank (stages 0-2, lifted away during the stage-3 build)
    const plOut = st >= 3 ? E.smooth(E.cl(fk * 2, 0, 1)) : 0; S.pl.visible = st < 3 || plOut < 1; S.pl.position.set(0, plOut * 1.6, -plOut * .3); S.pl.rotation.x = plOut * .4;
    const sag = st === 2 ? (o.sag || 0) : 0; S.plY = x => .74 - sag * .64 * Math.max(0, 1 - Math.pow((x + .05) / .82, 2));
    S.plSeg.forEach((m, i) => { const x0 = -.85 + i * .13, x1 = x0 + .13, y0 = S.plY(x0), y1 = S.plY(x1); m.position.set((x0 + x1) / 2, (y0 + y1) / 2 + .02, 0); m.rotation.z = Math.atan2(y1 - y0, .13); });
    S.fr.visible = fk > 0; S.tubes.forEach((t, i) => { const ki = E.cl(fk * 1.6 - i * .07, 0, 1); t.visible = ki > 0; t.scale.set(1, Math.max(.01, E.easeOutBack(ki, 1.2)), 1); });
    S.saddle.visible = fk > .7; S.tri.visible = !!o.tri; S.tri.children.forEach(c => c.material.opacity = .9 * (o.tri || 0));
    // drivetrain
    const dk = st >= 5 ? k(o.dt) : 0; S.dt.visible = dk > 0; S.crank.visible = dk > 0; S.crank.scale.setScalar(Math.max(.01, E.easeOutBack(E.cl(dk * 3, 0, 1), 1.3)));
    S.crank.rotation.z = -(o.crank || 0); S.pedal.forEach(p => p.rotation.z = o.crank || 0);
    const casK = st >= 9 ? k(o.cas) : 0, dk2 = E.cl(dk * 3 - 1, 0, 1), dk3 = E.cl(dk * 3 - 2, 0, 1);
    S.cog.visible = dk2 > 0 && casK < .5; S.cog.scale.setScalar(Math.max(.01, E.easeOutBack(dk2, 1.4))); S.cog.rotation.z = wa;
    S.cas.visible = casK > 0; S.cas.scale.set(Math.max(.01, E.easeOutBack(casK, 1.2)), Math.max(.01, E.easeOutBack(casK, 1.2)), 1); S.cas.rotation.z = wa;
    const dr = st >= 9 ? k(o.der) : 0; S.der.visible = dr > 0; S.derP.rotation.z = (1 - E.easeOutBack(dr, 1.3)) * 1.2 + (o.gear === 'small' ? .25 : 0);
    S.jw.forEach(j => j.rotation.z = wa * 3);
    const chainOn = st < 9 ? dk3 : 1, pitchMove = (o.crank || 0) * .1;
    S.ch1.visible = chainOn > 0 && st < 9; S.chBig.visible = st >= 9 && o.gear !== 'small'; S.chSmall.visible = st >= 9 && o.gear === 'small';
    [S.ch1, S.chBig, S.chSmall].forEach(c => { c.material.map.offset.x = pitchMove / c.userData.L * c.material.map.repeat.x; c.scale.setScalar(1); c.material.opacity = 1; });
    if (st < 9 && chainOn < 1) { S.ch1.scale.set(1, 1, 1); S.ch1.material.transparent = true; S.ch1.material.opacity = chainOn; }
    const fwk = st >= 7 ? k(o.fw) : 0; S.fwh.visible = fwk > 0 && !!o.showFw; S.fwh.scale.setScalar(Math.max(.01, E.easeOutBack(fwk, 1.4))); S.fwh.rotation.z = wa; S.pawls.rotation.z = -(o.crank || 0) * 0 + (o.pawlRot || 0);
    // brakes
    const bk = st >= 11 ? k(o.brk) : 0; S.brk.visible = bk > 0; S.brkF.visible = bk > 0; (S.brkLv || []).forEach(l => { l.visible = bk > 0; l.scale.setScalar(Math.max(.01, E.easeOutBack(bk, 1.3))); l.rotation.z = (o.squeeze || 0) * .25; });
    S.brkF.scale.setScalar(Math.max(.01, E.easeOutBack(bk, 1.3))); S.brkR.scale.setScalar(Math.max(.01, E.easeOutBack(bk, 1.3)));
    S.pads.forEach(p => { p.m.position.z = p.z + p.s * (1 - (o.squeeze || 0)) * .008; });
    Bk.updateMatrixWorld(true); return S;
  }
  const bw = (x, y, z) => S.lean.localToWorld(V3(x, y, z));
  const faW = (x, y, z) => S.fa.localToWorld(V3(x, y, z));
  /* Jacob on the bike: seated on the saddle (or plank), leaning to the bar, hands on the grips, feet on the pedals (or o.feet = world points) */
  function rider(face, o) {
    o = o || {}; const seat = o.seat || [-.2, .96]; const hip = bw(seat[0], seat[1], 0), hd = S.bk.rotation.y;
    const j = K.jacob(hip.x, hip.z, hd + Math.PI / 2 + (o.turn || 0), 'sit', face || 'focus', E.t, hip.y - .45);
    j.root.rotation.z = 0; j.spine.rotation.x += o.lean == null ? .5 : o.lean;
    if (o.hands !== false) { const at = [faW(BAR[0] - .036, BAR[1] + .02, .27), faW(BAR[0] - .036, BAR[1] + .02, -.27)]; /* bike +z is Jacob left */ j.act('grip', 2, { at, palm: [0, -1, 0], lean: false, look: false }); }
    const feet = o.feet || [S.pedal[1], S.pedal[0]].map(p => p.localToWorld(V3(0, .05, 0)));
    j.legReach('R', feet[0]); j.legReach('L', feet[1]); /* feet [bike -z, bike +z] = [right, left] */ return j;
  }
  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const J = (x, z, ry, pose, face) => K.jacob(x, z, ry, pose || 'stand', face || 'calm', E.t);
  function faceCam(j, d, off, dy) { const h = head(j), ry = j.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(f.z, 0, -f.x); look([h.x + f.x * d + r.x * (off || 0), h.y + (dy || .06), h.z + f.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }
  /* riding distance with a start, an ease-in to speed v, optional stop: x(t) */
  const runD = (t, t0, v, acc) => { const tt = Math.max(0, t - t0), ta = v / (acc || 1.5); return tt < ta ? .5 * (acc || 1.5) * tt * tt : .5 * v * ta + v * (tt - ta); };
  const track = (x, u, dz, fov) => look([x + .4 - u * .4, 1.15, LZ + (dz || 3.4)], [x + .1, .75, LZ], fov || 50);
  const BX = 0;   // build spot x (bike parked at (0, LZ))
  const BUILD = u => E.move([-.2, 1.3, LZ + 3.5], [-.05, 1.25, LZ + 3.2], [0, .82, LZ - .2], [0, .8, LZ - .2], E.smooth(u), 50);
  const builder = (face, act, tau, o) => { const j = J(.35, LZ - 1.0, 0, 'stand', face || 'focus'); if (act) j.act(act, tau, o || { side: 'R' }); return j; };
  const pedalFeet = () => [S.pedal[1], S.pedal[0]].map(p => p.localToWorld(V3(0, .05, 0)));

  const beats = [
    [ // 0 Your friend Jacob wants to ride to the store. He bolts two wheels under a wooden plank and sits on it.
      (E, u, s) => { const tw = W(0, 'wheels'), tp = W(0, 'plank'), pk0 = E.cl((E.t - tp + .2) / .8, 0, 1); setB(0, { at: [BX, LZ] }); const k1 = E.cl((E.t - tw + .3) / .7, 0, 1), k2 = E.cl((E.t - tw) / .7, 0, 1); S.rwG.position.y = (1 - E.easeOutBack(k1, 1.3)) * 1.2; S.fa.position.y = (1 - E.easeOutBack(k2, 1.3)) * 1.2; S.rwG.visible = k1 > 0; S.fa.visible = k2 > 0; S.brR.visible = S.brF.visible = pk0 > 0;
        const pk = E.cl((E.t - tp + .2) / .8, 0, 1); S.pl.position.y = (1 - E.easeOutBack(pk, 1.2)) * 1.4; S.pl.visible = pk > 0; if (pk > .7 && pk < .85) E.shake = .03;
        builder('focus', 'present', E.t - W(0, 'sits'), { side: 'R' }); BUILD(u); },
      // Boom, he has a bike. He pushes off... and rolls straight into the fence.
      (E, u, s) => { const t0 = W(0, 'pushes') - .1, hit = 11.6 - .6 - 5.0, d0 = runD(E.t, t0, 3.0, 2.0), d = Math.min(d0, hit), th = E.t > t0 ? E.cl(d / hit, 0, 1) : 0;
        let tHit = t0; for (let q = 0; q < 6; q += .02) if (runD(t0 + q, t0, 3.0, 2.0) >= hit) { tHit = t0 + q; break; }
        const after = E.t - tHit, hitNow = d0 >= hit; setB(0, { at: [5.0 + d - (hitNow ? Math.min(.15, after * .6) : 0), LZ + 4], d, pitch: hitNow ? E.wobble(after, -.12, 2, 4) : 0 });
        if (hitNow && after < .2) E.shake = .08; const fh = 2.3 * E.cl(d0 / hit, 0, 1);
        const step = (E.t - t0) * 3.5, fx = d < .8 && E.t > t0 - .3 ? Math.sin(step) * .25 : .25, plankFeet = [bw(-.15 + fx, .07, -.16), bw(-.15 - fx * .5, .07, .16)];
        const j = rider(hitNow ? 'shock' : E.t > t0 ? 'happy' : 'proud', { seat: [-.1, .82], lean: .1, hands: false, feet: [bw(.15 + (d < 1 ? Math.max(0, Math.sin(step)) * .2 : .2), .07, -.18), bw(.15 + (d < 1 ? Math.max(0, -Math.sin(step)) * .2 : .2), .07, .18)] });
        if (hitNow) j.act('flinch', after); else j.act('cheer', E.t - W(0, 'bike'));
        const fz = LZ + 4, bx = Math.min(5.0 + d, 10.6); look([bx - 1.0, 1.3, fz + 4.4], [bx + .5, .85, fz], 52); },
      // Jacob. Come on, bro.
      (E, u, s) => { setB(0, { at: [11.6 - .6 - .15, LZ + 4], pitch: 0 }); const j = rider('tired', { seat: [-.1, .82], lean: .1, hands: false, feet: [bw(.35, .07, -.18), bw(.35, .07, .18)], turn: -.4 }); j.act('facepalm', E.t - W(0, 'Come') + .1, { side: 'L' });
        const h = head(j); look([h.x - .2, h.y + .05, h.z + 1.7], [h.x, h.y - .05, h.z], 42); }
    ],
    [ // 1 So he puts the front wheel in a metal arm that turns, with a handlebar on top.
      (E, u, s) => { const tf = W(1, 'metal'); setB(1, { at: [BX, LZ] }); const k = E.cl((E.t - tf + .3) / .9, 0, 1); S.fork.position.y = (1 - E.easeOutBack(k, 1.2)) * .9; S.fork.visible = k > 0; S.plHead.visible = k > 0;
        S.fork.children.forEach(c => c.visible = true); if (k > .75 && k < .9) E.shake = .03; builder('focus', 'present', E.t - W(1, 'handlebar'), { side: 'R' }); BUILD(u); },
      // This is the fork.
      (E, u, s) => { setB(1, { at: [BX, LZ], steer: Math.sin(E.t * 2.2) * .35 * E.cl((E.t - W(1, 'fork')) / .6, 0, 1) }); const c = faW(HB[0] + .04, .55, 0), k = E.smooth(u); look([c.x + .25 - k * .05, c.y + .2, c.z + .95 - k * .1], [c.x, c.y, c.z], 44); },
      // Now he can steer.
      (E, u, s) => { const t0 = W(1, 'Now') - .3, d = runD(E.t, t0 - 1, 2.0, 2), x = -4 + d, sw = Math.sin((E.t - t0) * 2.2); setB(1, { at: [x, LZ + sw * .25], head: -Math.cos((E.t - t0) * 2.2) * .18, d, steer: sw * .3, roll: sw * .08 });
        const step = (E.t - t0) * 4; rider('happy', { seat: [-.1, .82], lean: .3, feet: [bw(.1 + Math.max(0, Math.sin(step)) * .25, .07, -.2), bw(.1 + Math.max(0, -Math.sin(step)) * .25, .07, .2)] }); track(x, E.smooth(u)); }
    ],
    [ // 2 But the plank sags in the middle and
      (E, u, s) => { const t0 = W(2, 'But') - 1.5, d = runD(E.t, t0 - 1, 2.0, 2), x = -1 + d, sg = E.smooth(E.cl((E.t - W(2, 'sags') + .2) / 1.4, 0, 1)); setB(2, { at: [x, LZ], d, sag: sg });
        const yS = S.plY(-.1); if (sg > .8) K.dust(V3(x - .3, 0, LZ), .15, E.t); const step = (E.t - t0) * 4; rider(sg > .4 ? 'shock' : 'happy', { seat: [-.1, yS + .08], lean: .3, feet: [bw(.1 + Math.max(0, Math.sin(step)) * .25, .07, -.2), bw(.1 + Math.max(0, -Math.sin(step)) * .25, .07, .2)] }); track(x, E.smooth(u)); },
      // scrapes the ground.
      (E, u, s) => { const t0 = W(2, 'But') - 1.5, d = runD(E.t, t0 - 1, 2.0, 2) - Math.max(0, E.t - W(2, 'scrapes')) * 1.0 * Math.max(0, E.t - W(2, 'scrapes')) * .4, x = -1 + d; setB(2, { at: [x, LZ], d, sag: 1 });
        const yS = S.plY(-.1), j = rider('pain', { seat: [-.1, yS + .08], lean: .25, feet: [bw(.3, .07, -.22), bw(.3, .07, .22)] }); j.act('flinch', E.t - W(2, 'scrapes'));
        const c = bw(-.05, .1, 0); S.spark.pts.visible = S.chips.pts.visible = true; S.spark.set(q => { const ph = (q[0] + E.t * 2.5) % 1; return [c.x - ph * .9 * (.5 + q[1]), .03 + ph * .35 * q[2] - ph * ph * .3, c.z + (q[3] - .5) * .25]; });
        S.chips.set(q => { const ph = (q[0] + E.t * 1.8) % 1; return [c.x - ph * .6, Math.max(.01, .05 + ph * .25 * q[2] - ph * ph * .5), c.z + (q[3] - .5) * .3]; }); K.dust(V3(c.x - .6, 0, c.z), .2, E.t);
        look([c.x + .9, .35, c.z + 1.6], [c.x - .1, .25, c.z], 46); }
    ],
    [ // 3 So he swaps the plank for steel tubes in two triangles.
      (E, u, s) => { const tf = W(3, 'swaps') - .1; setB(3, { at: [BX, LZ], frame: E.cl((E.t - tf) / 2.4, 0, 1) }); if (E.t > tf + 1.5 && E.t < tf + 1.65) E.shake = .03;
        builder('focus', 'present', E.t - W(3, 'triangles'), { side: 'R' }); BUILD(u); },
      // This is a diamond frame.
      (E, u, s) => { setB(3, { at: [BX, LZ], tri: E.cl((E.t - W(3, 'diamond') + .3) / .6, 0, 1) }); const c = bw(.05, .58, 0), k = E.smooth(u); look([c.x + .05, c.y + .12, c.z + 2.0 - k * .15], [c.x, c.y, c.z], 46); },
      // Triangles don't bend easily.
      (E, u, s) => { const tb = W(3, 'bend'); setB(3, { at: [BX, LZ], roll: 0 }); const bounce = Math.abs(Math.sin((E.t - tb) * 7)) * .05 * E.cl((E.t - tb + .4) / .4, 0, 1) * (E.t < tb + 1.6 ? 1 : 0);
        const j = rider('proud', { seat: [-.2, .96 - bounce * .2], lean: .1, hands: true, feet: [bw(-.05, .07, -.25), bw(-.05, .07, .25)] }); j.root.position.y += bounce; look([.3, 1.2, LZ + 3.2], [.0, .8, LZ], 50); }
    ],
    [ // 4 But he still has to push with his feet.
      (E, u, s) => { const t0 = W(4, 'But') - .5, d = runD(E.t, t0 - .8, 1.6, 2), x = -3 + d, step = (E.t - t0) * 3.6; setB(4, { at: [x, LZ], d });
        rider('focus', { lean: .3, feet: [bw(-.05 + Math.sin(step) * .3, .09 + Math.max(0, Math.cos(step)) * .1, -.22), bw(-.05 - Math.sin(step) * .3, .09 + Math.max(0, -Math.cos(step)) * .1, .22)] }); track(x, E.smooth(u)); },
      // Lowkey just walking.
      (E, u, s) => { const t0 = W(4, 'But') - .5, d = runD(E.t, t0 - .8, 1.6, 2), x = -3 + d, step = (E.t - t0) * 3.6; setB(4, { at: [x, LZ], d });
        const j = rider('tired', { lean: .3, feet: [bw(-.05 + Math.sin(step) * .3, .09 + Math.max(0, Math.cos(step)) * .1, -.22), bw(-.05 - Math.sin(step) * .3, .09 + Math.max(0, -Math.cos(step)) * .1, .22)] });
        const h = head(j); look([h.x + 1.5, h.y - .1, h.z + 1.4], [h.x + .2, h.y - .25, h.z], 46); }
    ],
    [ // 5 So he adds pedals, a gear, and a chain to the back wheel.
      (E, u, s) => { const tp = W(5, 'pedals'), tc = W(5, 'chain'); const dk = E.t < tc ? E.cl((E.t - tp + .2) / 1.6, 0, .66) : .66 + E.cl((E.t - tc + .2) / .6, 0, 1) * .34; setB(5, { at: [BX, LZ], dt: dk, crank: .6 });
        builder('focus', 'point', E.t - W(5, 'gear'), { dir: [-.3, -.5, .8] }); const c = bw(-.2, .35, 0); mv([c.x + .2, .8, c.z + 2.1], [c.x + .1, .75, c.z + 1.9], [c.x, .42, c.z], [c.x, .4, c.z], E.smooth(u), 48); },
      // This is the chain drive.
      (E, u, s) => { const ca = (E.t - W(5, 'This')) * 2.0; setB(5, { at: [BX, LZ], crank: .6 + Math.max(0, ca), d: Math.max(0, ca) * 2.75 * RW }); const c = bw(-.2, .32, 0), k = E.smooth(u); look([c.x - .05 + k * .05, c.y + .12, c.z + .8 - k * .06], [c.x, c.y, c.z], 46); },
      // It carries his leg power to the wheel.
      (E, u, s) => { const t0 = W(5, 'carries') - .6, d = runD(E.t, t0 - 1, 3.2, 2), x = -4 + d; setB(5, { at: [x, LZ], d, crank: d / RW / 2.75 }); rider('happy'); track(x, E.smooth(u)); }
    ],
    [ // 6 But when he stops pedaling, the pedals keep
      (E, u, s) => { const t0 = W(6, 'But') - 1.5, d = runD(E.t, t0 - 1, 3.2, 2), x = -14 + d, ts = W(6, 'stops'), up = E.smooth(E.cl((E.t - ts) / .5, 0, 1)); setB(6, { at: [x, LZ], d, crank: d / RW / 2.75 });
        const pf = pedalFeet(), out = [bw(.3, .4, -.34), bw(.3, .4, .34)]; const j = rider(up > .5 ? 'shock' : 'happy', { feet: [pf[0].clone().lerp(out[0], up), pf[1].clone().lerp(out[1], up)], lean: .38 - up * .15 }); track(x, E.smooth(u)); },
      // spinning and smack his legs.
      (E, u, s) => { const t0 = W(6, 'But') - 1.5, d = runD(E.t, t0 - 1, 3.2, 2) - Math.max(0, E.t - W(6, 'smack')) ** 2 * .8, x = -14 + d, tk = W(6, 'smack'); setB(6, { at: [x, LZ], d, crank: d / RW / 2.75 });
        const hitK = Math.max(0, 1 - Math.abs(E.t - tk) / .5), out = [bw(.3, .4 - hitK * .18, -.3 + hitK * .1), bw(.3, .4 - hitK * .18, .3 - hitK * .1)]; const j = rider(E.t > tk ? 'pain' : 'scared', { feet: out, lean: .23 });
        if (E.t > tk && E.t < tk + .15) E.shake = .04; const c = bw(.05, .3, 0); look([c.x + .25, .55, c.z + 1.5], [c.x, .38, c.z], 46); }
    ],
    [ // 7 So he puts a ratchet in the back hub.
      (E, u, s) => { setB(7, { at: [BX, LZ], fw: E.cl((E.t - W(7, 'ratchet') + .2) / .7, 0, 1), showFw: true, crank: .6 }); builder('focus', 'point', E.t - W(7, 'hub'), { dir: [-.55, -.45, .7] });
        const c = bw(RA[0], RA[1], 0); mv([c.x + .3, .9, c.z + 2.0], [c.x + .2, .85, c.z + 1.8], [c.x + .15, .5, c.z], [c.x + .1, .48, c.z], E.smooth(u), 48); },
      // This is a freewheel.
      (E, u, s) => { const wa = (E.t - W(7, 'This')) * 1.5; setB(7, { at: [BX, LZ], showFw: true, d: wa * RW, crank: .6, pawlRot: 0 }); S.pawls.rotation.z = 0; const tick = (wa * 18 / (Math.PI * 2)) % 1; S.pawls.children.slice(1).forEach(p => p.rotation.z += -tick * .25);
        const c = bw(RA[0], RA[1], .08), k = E.smooth(u); look([c.x + .02, c.y + .05, c.z + .32 - k * .04], [c.x, c.y, c.z], 40); },
      // Now he can coast while his feet rest.
      (E, u, s) => { const t0 = W(7, 'Now') - .5, d = runD(E.t, t0 - 3, 3.5, 3), x = -12 + d; setB(7, { at: [x, LZ], d, crank: 0 }); rider('happy', { lean: .3 }); track(x, E.smooth(u)); }
    ],
    [ // 8 But when he goes fast, his legs spin like a blender.
      (E, u, s) => { const t0 = W(8, 'But') - 1, d = runD(E.t, t0 - 1.5, 3.5, 2), x = -14 + d, cad = E.cl((E.t - W(8, 'fast')) / 1.0, 0, 1); setB(8, { at: [x, LZ], d, crank: d / RW / 2.75 * (1 + cad * 1.5) });
        rider(cad > .5 ? 'scared' : 'focus', { lean: .42 }); S.speed.pts.visible = cad > .3; S.speed.set(q => { const ph = (q[0] + E.t * 2) % 1; return [x + 2 - ph * 5, .4 + q[1] * 1.4, LZ - .8 + q[2] * 1.6]; }); track(x, E.smooth(u)); },
      // It's giving hamster wheel.
      (E, u, s) => { const t0 = W(8, 'But') - 1, d = runD(E.t, t0 - 1.5, 3.5, 2), x = -14 + d; setB(8, { at: [x, LZ], d, crank: d / RW / 2.75 * 2.5 }); const j = rider('tired', { lean: .42 }); const h = head(j); look([h.x + 1.6, h.y - .05, h.z + 1.2], [h.x + .2, h.y - .2, h.z], 46); }
    ],
    [ // 9 So he adds a stack of gears on the back wheel and an arm that moves the chain.
      (E, u, s) => { setB(9, { at: [BX, LZ], cas: E.cl((E.t - W(9, 'stack') + .2) / .9, 0, 1), der: E.cl((E.t - W(9, 'arm') + .2) / .8, 0, 1), crank: .6 }); builder('focus', 'point', E.t - W(9, 'gears'), { dir: [-.55, -.45, .7] });
        const c = bw(RA[0], RA[1], 0); mv([c.x + .35, .85, c.z + 1.8], [c.x + .25, .8, c.z + 1.6], [c.x + .1, .42, c.z], [c.x + .1, .4, c.z], E.smooth(u), 46); },
      // This is a derailleur.
      (E, u, s) => { const ca = (E.t - W(9, 'This')) * 1.5; setB(9, { at: [BX, LZ], crank: .6 + ca, d: ca * 1.4 * RW }); const c = bw(RA[0], RA[1] - .07, .07), k = E.smooth(u); look([c.x + .1, c.y + .04, c.z + .42 - k * .05], [c.x, c.y + .02, c.z], 40); },
      // A smaller back gear means more speed per pedal turn.
      (E, u, s) => { const ts = W(9, 'smaller') + .2, t0 = ts - 3, d = runD(E.t, t0, 5.0, 2.2), x = -14 + d; setB(9, { at: [x, LZ], d, crank: d / RW / 3.7, gear: E.t > ts ? 'small' : 'big' });
        rider('proud', { lean: .4 }); S.speed.pts.visible = true; S.speed.set(q => { const ph = (q[0] + E.t * 2.4) % 1; return [x + 2 - ph * 6, .4 + q[1] * 1.4, LZ - .8 + q[2] * 1.6]; }); track(x, E.smooth(u)); }
    ],
    [ // 10 But now he's so fast, he can't stop.
      (E, u, s) => { const t0 = W(10, 'But') - 2, d = runD(E.t, t0, 6.0, 3), x = -14 + d; setB(10, { at: [x, LZ], d, crank: d / RW / 3.7 * .4 }); rider('scared', { lean: .45 });
        S.speed.pts.visible = true; S.speed.set(q => { const ph = (q[0] + E.t * 3) % 1; return [x + 2 - ph * 7, .3 + q[1] * 1.6, LZ - .9 + q[2] * 1.8]; }); look([x + 3.2, 1.0, LZ + 2.6], [x + .3, .8, LZ], 54); },
      // Bro thought he cooked.
      (E, u, s) => { const t0 = W(10, 'Bro') - .6, d = (E.t - t0) * 6, x = -9 + d; setB(10, { at: [x, LZ], d, crank: 0 }); const j = rider('scared', { lean: .3 }); const h = head(j);
        look([h.x + 2.4, h.y - .3, h.z + .4], [h.x, h.y - .45, h.z], 50); }
    ],
    [ // 11 So he adds hand levers and rubber pads that squeeze the wheel rims.
      (E, u, s) => { setB(11, { at: [BX, LZ], brk: E.cl((E.t - W(11, 'levers') + .2) / .9, 0, 1), crank: .6, squeeze: E.cl((E.t - W(11, 'squeeze')) / .3, 0, 1) }); builder('focus', 'present', E.t - W(11, 'pads'), { side: 'R' }); BUILD(u); },
      // These are rim brakes.
      (E, u, s) => { const sq = E.cl((E.t - W(11, 'brakes')) / .3, 0, 1); setB(11, { at: [BX, LZ], crank: .6, squeeze: sq, d: (E.t - W(11, 'These')) * .3 * (1 - sq) }); const c = faW(FAX[0] + .02, FAX[1] + .304, 0), k = E.smooth(u);
        look([c.x + .22 - k * .03, c.y + .1, c.z + .24], [c.x, c.y, c.z], 40); },
      // Friction slows the wheels down.
      (E, u, s) => { const tb = W(11, 'slows') - .2, v = 4.5, dec = 3.2, dB = runD(tb, tb - 3, v, 2), tt = Math.max(0, E.t - tb), tStop = v / dec, d = E.t < tb ? runD(E.t, tb - 3, v, 2) : dB + v * Math.min(tt, tStop) - .5 * dec * Math.min(tt, tStop) ** 2, x = -6 + d;
        const sq = E.cl((E.t - tb + .2) / .25, 0, 1); setB(11, { at: [x, LZ], d, crank: 0, squeeze: sq, pitch: tt > 0 && tt < tStop + .4 ? -.025 * Math.sin(Math.min(1, tt / tStop) * Math.PI) - E.wobble(tt - tStop, .01, 2, 5) : 0 });
        const j = rider(tt > tStop ? 'proud' : 'focus', { lean: .3 }); track(x, E.smooth(u)); }
    ],
    [ // 12 He stops perfectly, right at the edge of the neighbor's pool... and tips in.
      (E, u, s) => { const P = K.POOL, ze = P[2] + 3.55, t0 = W(12, 'He') - 1.8, v = 3, dec = 2.5, tb = W(12, 'stops') - .4, dB = Math.min(runD(tb, t0, v, 2), 9), z0 = ze + v * v / (2 * dec) + dB;
        const tt = Math.max(0, E.t - tb), tS = v / dec, d = E.t < tb ? runD(E.t, t0, v, 2) : dB + v * Math.min(tt, tS) - .5 * dec * Math.min(tt, tS) ** 2, z = z0 - d;
        const ttip = W(12, 'tips') - .2, tip = E.t < ttip ? 0 : Math.min(1.2, ((E.t - ttip) / .9) ** 2 * 1.2), drop = Math.max(0, tip - .5) * .6;
        setB(12, { at: [P[0] - 3.5, z], head: Math.PI / 2, d, crank: 0, squeeze: E.t > tb ? 1 : 0, pitch: -tip, y: -drop });
        const j = rider(tip > .1 ? 'shock' : tt > tS ? 'proud' : 'focus', { lean: .3 }); if (tip > .2) j.act('flinch', E.t - ttip - .3);
        const tsp = ttip + .95; if (E.t > tsp) { K.splash([P[0] - 3.5, .3, ze - .8], E.t - tsp, 1.3); if (E.t - tsp < .2) E.shake = .05; }
        S.nb.root.visible = true; S.nb.root.position.set(P[0] - 1.2, 0, P[2] + 4.6); S.nb.root.rotation.y = -2.0; S.nb.pose('stand', E.t); S.nb.face(E.t > tsp ? 'shock' : 'calm', E.t); if (E.t > tsp) S.nb.act('flinch', E.t - tsp - .1);
        look([P[0] - 6.3, 1.5, ze + 4.4], [P[0] - 3.4, .8, ze + .6], 54); },
      // Great job, Jacob. You built a bike. What should he build next?   (Jacob waist-deep in the pool, the bike nose-down at the edge)
      (E, u, s) => { const P = K.POOL, ze = P[2] + 3.55; setB(12, { at: [P[0] - 3.5, ze + .1], head: Math.PI / 2, pitch: -.55, y: -.0, crank: 0, squeeze: 1 });
        const j = J(P[0] - 3.0, ze - 1.4, -.5, 'wave', 'happy'); j.root.position.y = -.75;
        S.nb.root.visible = true; S.nb.root.position.set(P[0] - 1.6, 0, P[2] + 4.9); S.nb.root.rotation.y = -2.2; S.nb.pose('stand', E.t); S.nb.face('tired', E.t); S.nb.act('facepalm', E.t - W(12, 'Great') - .4);
        mv([P[0] - 5.4, 1.5, ze + 2.6], [P[0] - 5.2, 1.55, ze + 2.4], [P[0] - 3.2, .75, ze - .5], [P[0] - 3.2, .8, ze - .5], E.smooth(u), 50); }
    ]
  ];
  const cuts = [['Boom', 'Jacob'], ['This', 'Now'], ['scrapes'], ['This', 'Triangles'], ['Lowkey'], ['This', 'carries'], ['spinning'], ['This', 'Now'], ["It's"], ['This', 'smaller'], ['Bro'], ['These', 'Friction'], ['Great']];
  const pre = () => { K.reset(); [S.spark, S.chips, S.speed].forEach(p => p.pts.visible = false); S.nb.root.visible = false;
    if (S.bk) { S.rwG.position.y = 0; S.fa.position.y = 0; S.pl.position.set(0, 0, 0); S.fork.position.y = 0; } };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setB(12, { at: [0, LZ], crank: .6 }); look([.1, .9, LZ + 2.4], [-.02, .58, LZ], 48); },
    (E_, u, s) => { pre(); setB(12, { at: [0, LZ], crank: .6, gear: 'small' }); const c = bw(-.25, .3, 0); look([c.x + .1, c.y + .15, c.z + .9], [c.x, c.y, c.z], 44); },
    (E_, u, s) => { pre(); setB(12, { at: [0, LZ], crank: .6 }); rider('happy', { lean: .3 }); look([1.6, 1.3, LZ + 3.0], [0, .85, LZ], 50); },
  ];
  return { setup, beats, cuts, heroShots };
})();
