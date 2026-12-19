/* Jacob builds a monster truck (build format). Set: the backyard (E.buildWorld, no river), a dirt jump mound west of the pad, the
   neighbor's pool east of the x = 12 fence. The truck faces +x in its own frame; the camera mostly looks from +z (its right side).
   Real reference (Monster Jam "Truck Body Facts" + "Monster Shocks" fact sheets, Edmunds "Testing the Grave Digger", HowStuffWorks
   "How Monster Jam works", BKT tire blog): a Monster Jam truck is about 12 ft (3.7 m) tall, 12.5 ft (3.8 m) wide and 17 ft (5.2 m)
   long, on four 66-inch (1.68 m) tall, 43-inch (1.09 m) wide tires on 25-inch wheels; a custom TUBULAR CHASSIS of welded steel tube;
   a mid-mounted supercharged engine behind the driver, who sits in the centre in a ROLL CAGE; DRIVESHAFTS from the transfer case to
   both axles; PLANETARY HUBS (gear reduction inside each wheel hub); two NITROGEN-charged SHOCKS per corner (eight); a FOUR-LINK
   SUSPENSION locating each solid axle; a light FIBERGLASS BODY that breaks away; and a REMOTE IGNITION INTERRUPTER (RII) that an
   official can use to kill the engine by radio.
   Model (metres): wheelbase 3.6 (axles at x = +-1.8), track 2.7 (wheels at z = +-1.35), tire radius 0.84 (carcass .815 + chevron lugs),
   wheel radius 0.33 with a bead-lock ring; lower frame rails y 1.25, upper rails y 2.0, shock towers to y 2.7; seat cushion y 2.1;
   cage roof y 3.4; body from y 2.25 to 3.75 (cab roof), 4.9 m long, 2.4 m wide; total height ~3.8 m.
   STAGE CHAIN (one visible change each, the same chassis/axles/tires carried through):
     0 four tractor tires duct-taped to 2x4 boards under a red utility wagon   -> boards snap at the bottom of the ramp, a tire bounces into the pool
     1 + welded tube frame (rails, uprights, diagonals, shock towers) with two solid axles bolted to it on rigid brackets
     2   no engine: Jacob shrugs at an empty frame
     3 + engine (block, blower, scoop, headers), racing seat, steering wheel and two driveshafts out to the axles
     4   tires too heavy: the engine shakes, smokes and stalls
     5 + planetary gearsets (sun, three planets, ring) slide into a wheel hub, hub caps bolt on; the truck crawls up the mound face
     6   off the ramp it lands like a brick, Jacob is bounced out of the seat
     7 + eight gold nitrogen shocks drop into the shock towers (the rigid brackets come off)
     8   the axles slide sideways under the frame
     9 + four links per axle (two upper, two lower bars with rod ends)
    10   next jump: the truck back-flips onto its roof
    11 + roll cage welded around the seat (hoops, roof bars, door bars, padding)
    12   mud flies into his face
    13 + fiberglass pickup body drops on (blue, white graphics, open windows)
    14   throttle sticks, the truck runs at the fence
    15 + remote ignition interrupter: the neighbor's remote, the receiver antenna light goes red, the engine dies
    16   it coasts to a stop an inch from the fence; hero                                                                  */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const R = .84, AX = 1.8, TZ = 1.35;              // tire radius, axle x, wheel z
  const BS = [1.5, 0, 7.6];                          // build spot (truck centre), clear of the mound
  const FENCE = 12, XSTOP = FENCE - .05 - .025 - AX - R;   // front tire 1 inch from the fence pickets
  let M;
  function Merger() { const list = []; return { add(g) { list.push(g.index ? g.toNonIndexed() : g); }, box(w, h, d, x, y, z, ry) { const g = new T.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); list.push(g.toNonIndexed()); },
    done(parent, mat) { if (!list.length) return null; list.forEach(q => { if (q.attributes.uv2) q.deleteAttribute('uv2'); }); const U = THREE.BufferGeometryUtils; const g = U && U.mergeBufferGeometries ? U.mergeBufferGeometries(list, false) : null;
      if (!g) { const grp = new T.Group(); parent.add(grp); list.forEach(q => E.mesh(q, mat, grp, 0, 0, 0)); return grp; } return E.mesh(g, mat, parent, 0, 0, 0); } }; }
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 12), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const setTube = (m, a, b) => { const v = V3(b.x - a.x, b.y - a.y, b.z - a.z), L = Math.max(.001, v.length()); m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); m.scale.set(1, L, 1); };
  const unitTube = (parent, r, mat, seg) => { const g = new T.CylinderGeometry(r, r, 1, seg || 12); const m = E.mesh(g, mat, parent, 0, 0, 0); return m; };
  function gearShape(r0, r1, n, hole) { const sh = new T.Shape(); for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, q = i % 4, r = q === 1 || q === 2 ? r1 : r0; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y); }
    if (hole) { const h = new T.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); sh.holes.push(h); } return sh; }
  function ringGearShape(ro, ri0, ri1, n) { const sh = new T.Shape(); sh.absarc(0, 0, ro, 0, Math.PI * 2, false); const h = new T.Path();
    for (let i = 0; i <= n * 4; i++) { const a = -i / (n * 4) * Math.PI * 2, q = i % 4, r = q === 1 || q === 2 ? ri0 : ri1; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i === 0) h.moveTo(x, y); else h.lineTo(x, y); } sh.holes.push(h); return sh; }
  function mats() {
    const bodyTex = E.canvasTex(1024, 512, (c, w, h) => {   // body side graphics in body coordinates: u = (x + 2.5) / 5, v = (y - 2.2) / 1.6
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a5fa3'); g.addColorStop(1, '#173f73'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(255,255,255,${E.R2(0, .05)})`; c.fillRect(E.R2(0, w), E.R2(0, h), 1, 1); }
      c.fillStyle = '#eef1f4'; c.beginPath(); c.moveTo(0, h * .78); c.bezierCurveTo(w * .3, h * .62, w * .55, h * .92, w, h * .55); c.lineTo(w, h * .66); c.bezierCurveTo(w * .55, h * 1.0, w * .3, h * .72, 0, h * .88); c.fill();
      c.fillStyle = '#c9d2dc'; c.beginPath(); c.moveTo(0, h * .9); c.bezierCurveTo(w * .3, h * .76, w * .55, h * 1.02, w, h * .7); c.lineTo(w, h * .73); c.bezierCurveTo(w * .55, h * 1.05, w * .3, h * .8, 0, h * .93); c.fill();
      c.font = 'italic 900 120px Anton, Mont'; c.textAlign = 'center'; c.lineWidth = 10; c.strokeStyle = '#0d2342'; c.fillStyle = '#f2b632';
      c.save(); c.translate(w * .27, h * .8); c.transform(1, 0, -.18, 1, 0, 0); c.strokeText('JACOB', 0, 0); c.fillText('JACOB', 0, 0); c.restore();
      c.strokeStyle = 'rgba(8,20,40,.55)'; c.lineWidth = 3; [[w * .41, h * .1, w * .41, h * .95], [w * .6, h * .05, w * .6, h * .95]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); });   // door seams
      c.fillStyle = '#0d1a2b'; c.fillRect(w * .56, h * .5, w * .025, h * .03);   // door handle
    });
    bodyTex.wrapS = bodyTex.wrapT = T.ClampToEdgeWrapping; bodyTex.repeat.set(1 / 5, 1 / 1.6); bodyTex.offset.set(2.5 / 5, -2.2 / 1.6);
    M = {
      frame: K.real('paint', 0x31353c, { repeat: [1, 4] }), axle: K.real('metal', 0x8d939a, { dirt: .3 }), diff: K.real('metal', 0x6e747b, { dirt: .4 }),
      tire: K.real('rubber', 0x1c1c1e, { repeat: [3, 3], dirt: .35 }), lug: K.real('rubber', 0x232325, { repeat: [1, 1], dirt: .5 }), rim: K.real('metal', 0xc7cbd0), ring: K.real('paint', 0x16181b),
      gear: K.real('metal', 0xb7bcc3), gearD: K.real('metal', 0x7c8289), hub: K.real('metal', 0x9aa0a7, { dirt: .2 }),
      block: K.real('paint', 0x1d1f23), cover: K.real('chrome', 0xd8dde2), blower: K.real('metal', 0xbfc4c9), scoop: K.real('chrome', 0xdfe3e7), header: K.real('metal', 0xa58f73, { dirt: .5 }),
      belt: K.real('rubber', 0x111112), seat: K.real('leather', 0x1a1b1e), harness: K.real('fabric', 0xc5302b), shaft: K.real('chrome', 0xd5dade), yoke: K.real('metal', 0x6d737a),
      shock: K.real('metal', 0xd3a43a), shockR: K.real('metal', 0xc79936), chrome: K.real('chrome', 0xe8ecef), link: K.real('metal', 0xc9ced4), heim: K.real('chrome', 0xd0d4d8),
      pad: K.real('fabric', 0x141414, { repeat: [2, 2] }),
      body: new T.MeshPhysicalMaterial({ map: bodyTex, roughness: .32, metalness: .35, clearcoat: 1, clearcoatRoughness: .06, envMap: K.env, envMapIntensity: .6 }),
      bodyIn: K.real('plastic', 0x2c3138), glass: K.glass(0x1d2a38), black: K.real('plastic', 0x15171a),
      dirt: K.real('concrete', 0x7b5a3c, { repeat: [.3, .3] }), dirtD: K.real('concrete', 0x5e4430, { repeat: [.5, .5] }), mud: new T.MeshPhysicalMaterial({ color: 0x3e2c1d, roughness: .25, clearcoat: .8, envMap: K.env, envMapIntensity: .4 }),
      wagon: K.real('paint', 0xa8261f, { dirt: .3 }), wood: K.real('wood', 0xc49a62, { repeat: [3, .3] }), tape: K.real('fabric', 0x9ea2a7, { repeat: [4, 1] }), remote: K.real('plastic', 0xf2b632),
      red: E.std(0xe0261b, { emissive: 0x900000, emissiveIntensity: .4, roughness: .3 }), ledG: E.std(0x46ff6a, { emissive: 0x1aff40, emissiveIntensity: 1.2 }), ledR: E.std(0xff3b30, { emissive: 0xff1a10, emissiveIntensity: 1.4 }),
    };
  }
  /* ---------- a wheel: tire carcass + chevron lugs + bead-lock wheel; axis = local z, outer face toward +z ---------- */
  const TIREG = {};
  function tireGeos() {
    if (TIREG.carcass) return TIREG;
    const prof = [[.33, -.46], [.40, -.52], [.60, -.55], [.74, -.53], [.80, -.47], [.812, -.3], [.816, 0], [.812, .3], [.80, .47], [.74, .53], [.60, .55], [.40, .52], [.33, .46]];
    const c = K.lathe(prof.map(p => [p[0], p[1]]), 64); c.rotateX(Math.PI / 2); TIREG.carcass = c;
    const lugs = [], N = 26, mx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
    for (let i = 0; i < N; i++) for (const sd of [-1, 1]) { const a = (i + (sd > 0 ? .5 : 0)) / N * Math.PI * 2, g = new T.BoxGeometry(.075, .19, .5);   // x = radial, y = tangential, z = axial
      e.set(0, 0, a); q.setFromEuler(e); const tw = new T.Quaternion().setFromAxisAngle(V3(1, 0, 0), sd * .45); q.multiply(tw);
      mx.compose(V3(Math.cos(a) * .835, Math.sin(a) * .835, sd * .25), q, V3(1, 1, 1)); g.applyMatrix4(mx); lugs.push(g.toNonIndexed()); }
    const U = THREE.BufferGeometryUtils; TIREG.lugs = U && U.mergeBufferGeometries ? U.mergeBufferGeometries(lugs.map(g => { if (g.attributes.uv2) g.deleteAttribute('uv2'); return g; }), false) : null; TIREG.lugList = lugs;
    const rim = K.lathe([[.0, .1], [.2, .12], [.3, .2], [.335, .3], [.35, .34], [.35, -.42], [.335, -.45]], 48); rim.rotateX(Math.PI / 2); TIREG.rim = rim;
    return TIREG;
  }
  function wheel(outSign) {   // outSign +1: outer face toward +z
    const G = tireGeos(), w = new T.Group(), sp = new T.Group(); w.add(sp); w.userData.spin = sp;
    const c = E.mesh(G.carcass, M.tire, sp, 0, 0, 0); if (G.lugs) E.mesh(G.lugs, M.lug, sp, 0, 0, 0); else G.lugList.forEach(g => E.mesh(g, M.lug, sp, 0, 0, 0));
    const rimG = new T.Group(); rimG.scale.z = outSign; sp.add(rimG); E.mesh(G.rim, M.rim, rimG, 0, 0, 0);
    const br = E.mesh(new T.TorusGeometry(.355, .028, 10, 48), M.ring, rimG, 0, 0, .34);   // bead-lock ring
    const bp = []; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; bp.push([Math.cos(a) * .355, Math.sin(a) * .355, .37]); } K.bolts(rimG, bp, .014);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const v = E.mesh(new T.CylinderGeometry(.04, .04, .02, 14), M.ring, rimG, Math.cos(a) * .2, Math.sin(a) * .2, .2); v.rotation.x = Math.PI / 2; }   // dish holes
    const cap = E.mesh(new T.CylinderGeometry(.12, .14, .06, 24), M.hub, rimG, 0, 0, .21); cap.rotation.x = Math.PI / 2; w.userData.plainCap = cap;
    // planetary hub housing (stage 5+): round housing with a bolt circle and a fill plug
    const ph = new T.Group(); rimG.add(ph); w.userData.planet = ph;
    const hs = E.mesh(new T.CylinderGeometry(.25, .27, .2, 40, 1, true), K.real('metal', 0x9aa0a7, { side: T.DoubleSide }), ph, 0, 0, .26); hs.rotation.x = Math.PI / 2; E.mesh(new T.CircleGeometry(.25, 40), M.gearD, ph, 0, 0, .17);
    const hc = E.mesh(new T.CylinderGeometry(.2, .24, .06, 40), M.hub, ph, 0, 0, .39); hc.rotation.x = Math.PI / 2; w.userData.hubCap = hc;
    const hb = []; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; hb.push([Math.cos(a) * .215, Math.sin(a) * .215, .425]); } const bolts = new T.Group(); ph.add(bolts); K.bolts(bolts, hb, .016); w.userData.hubBolts = bolts;
    E.mesh(new T.CylinderGeometry(.035, .035, .03, 6), M.gearD, hc, .12, .03, 0);
    // the gearset (visible only while it slides in): ring gear, sun, three planets on a carrier
    const gs = new T.Group(); gs.position.z = .3; ph.add(gs); w.userData.gears = gs;
    const ex = (sh, d) => { const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 1, curveSegments: 8 }); g.translate(0, 0, -d / 2); return g; };
    E.mesh(ex(ringGearShape(.235, .19, .205, 36), .09), M.gearD, gs, 0, 0, 0);
    const sun = E.mesh(ex(gearShape(.05, .065, 10, .018), .1), M.gear, gs, 0, 0, .01); w.userData.sun = sun;
    const car = new T.Group(); gs.add(car); w.userData.carrier = car; E.mesh(new T.CylinderGeometry(.17, .17, .015, 36), M.gearD, car, 0, 0, -.06).rotation.x = Math.PI / 2;
    w.userData.planets = [0, 1, 2].map(k => { const a = k / 3 * Math.PI * 2, p = E.mesh(ex(gearShape(.055, .07, 12, .015), .085), M.gear, car, Math.cos(a) * .127, Math.sin(a) * .127, 0);
      E.mesh(new T.CylinderGeometry(.016, .016, .1, 12), M.chrome, car, Math.cos(a) * .127, Math.sin(a) * .127, 0).rotation.x = Math.PI / 2; return p; });
    return w;
  }
  /* ---------- the truck ---------- */
  function truck() {
    const t = S.truck = K.prop(new T.Group()); t.rotation.order = 'YZX';
    // axles (unsprung): housing, diff, hubs, wheels
    S.axles = [AX, -AX].map((x, i) => { const a = new T.Group(); a.position.set(x, R, 0); t.add(a);
      const h = E.mesh(new T.CylinderGeometry(.1, .1, 2.3, 24), M.axle, a, 0, 0, 0); h.rotation.x = Math.PI / 2;
      E.mesh(K.lathe([[0, -.28], [.2, -.26], [.27, -.1], [.27, .08], [.18, .22], [0, .26]], 32), M.diff, a, -Math.sign(x) * .02, 0, 0).rotation.z = Math.PI / 2;   // diff pumpkin
      E.mesh(new T.CylinderGeometry(.22, .22, .04, 32), M.diff, a, Math.sign(x) * .26, 0, 0).rotation.z = Math.PI / 2;   // diff cover
      const cb = []; for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2; cb.push([Math.sign(x) * .285, Math.cos(an) * .19, Math.sin(an) * .19]); } K.bolts(a, cb, .012);
      E.mesh(new T.CylinderGeometry(.06, .07, .14, 18), M.diff, a, -Math.sign(x) * .33, .04, 0).rotation.z = Math.PI / 2;   // pinion snout
      [-1, 1].forEach(s => { const k = E.mesh(new T.CylinderGeometry(.16, .16, .18, 24), M.hub, a, 0, 0, s * 1.08); k.rotation.x = Math.PI / 2; });   // knuckles
      [-1, 1].forEach(s => [-.13, .13].forEach(dx => E.mesh(K.bevelBox(.06, .16, .12, .01), M.diff, a, dx, .14, s * .62)));   // shock / link brackets on the housing
      a.userData.wheels = [-1, 1].map(s => { const w = wheel(s); w.position.z = s * TZ; a.add(w); return w; });
      return a; });
    // sprung part
    const c = S.chassis = new T.Group(); t.add(c);
    const fr = S.frame = new T.Group(); c.add(fr);
    const tb = (a, b, r) => tube(fr, a, b, r || .034, M.frame, 12);
    [-1, 1].forEach(s => { const z0 = s * .45, z1 = s * .5;
      tb([-2.35, 1.25, z0], [2.35, 1.25, z0], .04); tb([-2.1, 2.0, z1], [1.75, 2.0, z1], .036);                       // lower / upper rails
      [-2.1, -1.2, -.25, .75, 1.75].forEach(x => tb([x, 1.25, z0], [x, 2.0, z1]));                                     // uprights
      [[-2.1, -1.2], [-1.2, -.25], [.75, 1.75]].forEach(q => tb([q[0], 1.25, z0], [q[1], 2.0, z1], .028));           // diagonals
      tb([2.35, 1.25, z0], [1.75, 2.0, z1], .03); tb([-2.35, 1.25, z0], [-2.1, 2.0, z1], .03);                        // nose / tail kick-ups
      [1.55, -1.55].forEach(x => { tb([x - .25, 2.0, s * .5], [x, 2.72, s * .62], .032); tb([x + .25, 2.0, s * .5], [x, 2.72, s * .62], .032); });   // shock towers
    });
    [-2.35, -1.2, 0, 1.2, 2.35].forEach(x => tb([x, 1.25, -.45], [x, 1.25, .45], .03)); [-2.1, -.25, .75, 1.75].forEach(x => tb([x, 2.0, -.5], [x, 2.0, .5], .03));
    [1.55, -1.55].forEach(x => { tb([x, 2.72, -.75], [x, 2.72, .75], .036); [-1, 1].forEach(s => E.mesh(K.bevelBox(.1, .1, .1, .01), M.frame, fr, x, 2.72, s * .66)); });
    tb([2.35, 1.25, -.45], [2.55, 1.35, -.3], .03); tb([2.35, 1.25, .45], [2.55, 1.35, .3], .03); tb([2.55, 1.35, -.3], [2.55, 1.35, .3], .035);   // front bumper hoop
    const wb = []; [-2.1, -1.2, -.25, .75, 1.75].forEach(x => [-1, 1].forEach(s => wb.push([x, 1.25, s * .45], [x, 2.0, s * .5]))); wb.forEach(p => E.mesh(new T.SphereGeometry(.045, 10, 8), M.frame, fr, p[0], p[1], p[2]));   // weld nodes
    E.mesh(K.bevelBox(1.0, .03, .8, .01), K.real('metal', 0x7d838a, { dirt: .3 }), fr, .75, 1.62, 0);   // floor pan
    tb([.25, 1.25, -.4], [.25, 1.62, -.4], .025); tb([.25, 1.25, .4], [.25, 1.62, .4], .025); tb([1.25, 1.25, -.4], [1.25, 1.62, -.4], .025); tb([1.25, 1.25, .4], [1.25, 1.62, .4], .025);
    // rigid axle brackets (stages 1-4): steel plates bolting the axles straight to the frame
    S.brackets = new T.Group(); c.add(S.brackets);
    [AX, -AX].forEach(x => [-1, 1].forEach(s => { box(S.brackets, .34, .36, .05, .01, M.diff, x, 1.08, s * .5); box(S.brackets, .34, .05, .2, .01, M.diff, x, 1.25, s * .5); K.bolts(S.brackets, [[x - .1, .98, s * .53], [x + .1, .98, s * .53], [x - .1, 1.16, s * .53], [x + .1, 1.16, s * .53]], .015); }));
    // engine, seat, steering, transfer case (stage 3+)
    const en = S.engine = new T.Group(); en.position.set(-.95, 0, 0); c.add(en);
    box(en, .78, .46, .5, .03, M.block, 0, 1.72, 0); box(en, .7, .12, .44, .02, M.block, 0, 1.43, 0);                       // block + oil pan
    [-1, 1].forEach(s => { const vc = box(en, .72, .1, .16, .03, M.cover, 0, 1.98, s * .21); vc.rotation.x = -s * .5; for (let k = 0; k < 8; k++) { const hx = -.3 + (k % 4) * .2; }
      for (let k = 0; k < 4; k++) { const p0 = [-.27 + k * .18, 1.78, s * .27]; const curve = new T.CatmullRomCurve3([V3(p0[0], p0[1], p0[2]), V3(p0[0], 1.7, s * .42), V3(p0[0] * .6 - .05, 1.45, s * .45), V3(-.45, 1.3, s * .35)]);
        E.mesh(new T.TubeGeometry(curve, 16, .028, 10), M.header, en, 0, 0, 0); }
      const col = E.mesh(new T.CylinderGeometry(.07, .06, .5, 16), M.header, en, -.6, 1.25, s * .33); col.rotation.z = Math.PI / 2 - .3; });   // headers + collectors
    box(en, .6, .22, .34, .02, M.blower, 0, 2.15, 0); for (let k = 0; k < 9; k++) box(en, .03, .2, .36, .005, M.blower, -.24 + k * .06, 2.15, 0);   // blower + ribs
    box(en, .34, .3, .3, .03, M.scoop, 0, 2.42, 0); box(en, .36, .04, .32, .01, M.black, 0, 2.58, 0); [-.08, .08].forEach(x => box(en, .1, .02, .22, .005, M.black, x, 2.59, 0));   // injector hat
    E.mesh(new T.CylinderGeometry(.09, .09, .06, 24), M.chrome, en, .42, 2.1, 0).rotation.z = Math.PI / 2; E.mesh(new T.CylinderGeometry(.11, .11, .06, 24), M.chrome, en, .42, 1.62, 0).rotation.z = Math.PI / 2;   // pulleys
    [-.06, .06].forEach(dz => tube(en, [.43, 2.18, dz * 0 + (dz > 0 ? .07 : -.07)], [.43, 1.52, dz > 0 ? .09 : -.09], .012, M.belt)); E.mesh(K.bevelBox(.18, .3, .3, .02), M.block, en, .45, 1.6, 0);
    S.tcase = new T.Group(); c.add(S.tcase); box(S.tcase, .5, .26, .3, .03, M.diff, -.25, 1.38, 0); box(S.tcase, .25, .2, .24, .02, M.diff, .1, 1.33, 0); K.bolts(S.tcase, [[-.25, 1.52, .15], [-.05, 1.52, .15], [-.45, 1.52, .15]], .012);
    // seat + steering
    const st = S.seat = new T.Group(); c.add(st);
    box(st, .46, .09, .46, .03, M.seat, .48, 2.07, 0); const bk = box(st, .08, .78, .48, .03, M.seat, .22, 2.45, 0); bk.rotation.z = -.12;
    [-1, 1].forEach(s => { const b2 = box(st, .44, .5, .06, .02, M.seat, .34, 2.26, s * .25); b2.rotation.z = -.1; box(st, .06, .5, .05, .01, M.harness, .28, 2.5, s * .11).rotation.z = -.12; });
    tube(st, [.25, 1.62, -.2], [.25, 2.03, -.2], .02, M.frame); tube(st, [.25, 1.62, .2], [.25, 2.03, .2], .02, M.frame);
    const sg = S.steer = new T.Group(); sg.position.set(.98, 2.52, 0); sg.rotation.z = .55; st.add(sg);
    E.mesh(new T.TorusGeometry(.165, .02, 12, 40), M.black, sg, 0, 0, 0).rotation.y = Math.PI / 2;
    [0, 2.1, 4.2].forEach(a => tube(sg, [0, 0, 0], [0, Math.cos(a) * .15, Math.sin(a) * .15], .012, M.chrome)); E.mesh(new T.CylinderGeometry(.04, .04, .04, 16), M.chrome, sg, 0, 0, 0).rotation.z = Math.PI / 2;
    tube(st, [.98, 2.52, 0], [1.4, 2.15, 0], .02, M.chrome); tube(st, [1.4, 2.15, 0], [1.75, 2.0, 0], .02, M.frame);
    box(st, .1, .3, .2, .02, M.black, 1.45, 2.25, 0);   // dash pod
    // driveshafts (update every frame): tube + yokes
    S.shafts = [0, 1].map(() => { const g = new T.Group(); t.add(g); const m = unitTube(g, .055, M.shaft, 16); const y0 = E.mesh(K.bevelBox(.1, .1, .1, .02), M.yoke, t, 0, 0, 0), y1 = E.mesh(K.bevelBox(.1, .1, .1, .02), M.yoke, t, 0, 0, 0); return { g, m, y0, y1 }; });
    // shocks: 2 per corner (update every frame). body (gold, upper) + reservoir + chrome shaft (lower)
    S.shocks = []; [0, 1].forEach(ai => [-1, 1].forEach(s => [-1, 1].forEach(k => { const g = new T.Group(); t.add(g);
      const bodyM = unitTube(g, .065, M.shock, 20), shaftM = unitTube(g, .024, M.chrome, 12), res = unitTube(g, .045, M.shockR, 16), boot = unitTube(g, .07, M.black, 20);
      const e0 = E.mesh(new T.TorusGeometry(.035, .014, 8, 16), M.heim, g, 0, 0, 0), e1 = E.mesh(new T.TorusGeometry(.035, .014, 8, 16), M.heim, g, 0, 0, 0);
      const lab = K.decal('N2', .07, .05, '#1b1d22', '#f2c14e'); g.add(lab);
      S.shocks.push({ g, ai, s, k, bodyM, shaftM, res, boot, e0, e1, lab }); })));
    // four links: 4 bars per axle (update every frame)
    S.links = []; [0, 1].forEach(ai => [['lo', -1], ['lo', 1], ['up', -1], ['up', 1]].forEach(([kind, s]) => { const g = new T.Group(); t.add(g); const m = unitTube(g, .04, M.link, 14);
      const h0 = E.mesh(new T.SphereGeometry(.05, 12, 10), M.heim, g, 0, 0, 0), h1 = E.mesh(new T.SphereGeometry(.05, 12, 10), M.heim, g, 0, 0, 0); S.links.push({ g, ai, kind, s, m, h0, h1 }); }));
    // roll cage (stage 11+)
    const cg = S.cage = new T.Group(); c.add(cg); const ct = (a, b, r) => tube(cg, a, b, r || .034, M.frame, 12);
    S.cageParts = [];
    const part = f => { const g = new T.Group(); cg.add(g); f(g); S.cageParts.push(g); return g; };
    part(g => [-1, 1].forEach(s => tube(g, [.12, 2.0, s * .52], [.12, 3.38, s * .5], .036, M.frame)));
    part(g => { tube(g, [.12, 3.38, -.5], [.12, 3.38, .5], .036, M.frame); tube(g, [.12, 2.05, -.5], [.12, 3.3, .45], .03, M.frame); });
    part(g => [-1, 1].forEach(s => tube(g, [1.45, 2.0, s * .5], [1.12, 3.3, s * .48], .036, M.frame)));
    part(g => [-1, 1].forEach(s => tube(g, [.12, 3.38, s * .5], [1.12, 3.3, s * .48], .036, M.frame)));
    part(g => { tube(g, [1.12, 3.3, -.48], [1.12, 3.3, .48], .034, M.frame); tube(g, [.12, 3.38, -.5], [1.12, 3.3, .48], .03, M.frame); });
    part(g => [-1, 1].forEach(s => { tube(g, [.12, 2.45, s * .53], [1.3, 2.45, s * .52], .032, M.frame); tube(g, [.12, 2.78, s * .53], [1.22, 2.78, s * .51], .032, M.frame); tube(g, [.12, 2.45, s * .53], [1.25, 2.78, s * .51], .026, M.frame); }));
    part(g => { [-1, 1].forEach(s => { const p = E.mesh(new T.CylinderGeometry(.06, .06, .5, 16), M.pad, g, .12, 3.0, s * .5); }); const p2 = E.mesh(new T.CylinderGeometry(.06, .06, .7, 16), M.pad, g, .12, 3.38, 0); p2.rotation.x = Math.PI / 2;
      tube(g, [.12, 2.9, -.5], [-1.55, 2.72, -.6], .03, M.frame); tube(g, [.12, 2.9, .5], [-1.55, 2.72, .6], .03, M.frame); });   // rear braces to the shock towers
    S.cageNodes = []; [[.12, 3.38, -.5], [.12, 3.38, .5], [1.12, 3.3, -.48], [1.12, 3.3, .48], [.12, 2.45, .53], [1.3, 2.45, .52], [.12, 2.78, .53]].forEach(p => S.cageNodes.push(V3(...p)));
    // RII receiver: antenna + LED on the cab roof, kill box on the cage
    const rii = S.rii = new T.Group(); c.add(rii); tube(rii, [-.25, 3.72, .55], [-.25, 4.2, .55], .008, M.black, 6); E.mesh(new T.CylinderGeometry(.03, .035, .04, 12), M.black, rii, -.25, 3.73, .55);
    S.ledG = E.mesh(new T.SphereGeometry(.03, 12, 10), M.ledG, rii, -.25, 4.22, .55); S.ledR = E.mesh(new T.SphereGeometry(.03, 12, 10), M.ledR, rii, -.25, 4.22, .55);
    box(rii, .12, .08, .16, .01, M.red, .14, 2.25, .42); const lb = K.decal('RII', .1, .04, '#e0261b', '#ffffff'); lb.position.set(.14, 2.25, .505); rii.add(lb);
    // fiberglass body (stage 13+)
    const bd = S.body = new T.Group(); c.add(bd);
    { const sh = new T.Shape(); const P = [[-2.45, 2.25], [-2.45, 2.95], [-.45, 2.95], [-.45, 3.62], [-.38, 3.72], [.5, 3.76], [.62, 3.68], [1.15, 3.05], [2.2, 2.93], [2.4, 2.82], [2.44, 2.6], [2.44, 2.25]];
      sh.moveTo(P[0][0], P[0][1]); P.slice(1).forEach(p => sh.lineTo(p[0], p[1])); sh.lineTo(P[0][0], P[0][1]);
      const win = new T.Path(); win.moveTo(-.3, 2.95); win.lineTo(-.3, 3.56); win.lineTo(.48, 3.62); win.lineTo(.98, 3.02); win.lineTo(-.3, 2.95); sh.holes.push(win);
      const g = new T.ExtrudeGeometry(sh, { depth: 2.3, bevelEnabled: true, bevelThickness: .08, bevelSize: .07, bevelSegments: 4, curveSegments: 8 }); g.translate(0, 0, -1.15);
      S.bodyShell = E.mesh(g, M.body, bd, 0, 0, 0); }
    // windshield glass, grille, headlights, tail lights, bumper, mirrors
    { const ws = E.mesh(new T.PlaneGeometry(2.05, .86), M.glass, bd, .93, 3.44, 0); ws.lookAt(.93 + .79, 3.44 + .6, 0);
      const gr = new T.Group(); gr.position.set(2.52, 2.5, 0); bd.add(gr); box(gr, .04, .34, 1.3, .02, M.black, 0, 0, 0); for (let k = 0; k < 5; k++) box(gr, .03, .03, 1.24, .01, M.chrome, .02, -.12 + k * .06, 0);
      [-1, 1].forEach(s => { E.mesh(new T.CylinderGeometry(.1, .1, .04, 24), M.chrome, gr, .01, .02, s * .88).rotation.z = Math.PI / 2; E.mesh(new T.CircleGeometry(.08, 24), E.std(0xfff6d8, { emissive: 0xfff2c0, emissiveIntensity: .6 }), gr, .035, .02, s * .88).rotation.y = Math.PI / 2;
        box(bd, .06, .22, .3, .02, E.std(0xc21d14, { emissive: 0x700000, emissiveIntensity: .5, roughness: .3 }), -2.54, 2.72, s * 1.0);
        const mr = box(bd, .14, .16, .06, .02, M.black, .9, 3.1, s * 1.27); tube(bd, [1.0, 3.05, s * 1.2], [.9, 3.08, s * 1.26], .012, M.black); });
      box(bd, .14, .16, 2.4, .04, M.chrome, 2.55, 2.3, 0); box(bd, .14, .16, 2.4, .04, M.chrome, -2.56, 2.3, 0);
      const pl = K.decal('J1', .4, .24, '#f2b632', '#0d2342'); pl.position.set(.05, 3.79, 0); pl.rotation.x = -Math.PI / 2; bd.add(pl);
      [-1, 1].forEach(s => { const nb = K.decal('1', .3, .3, '#ffffff', '#0d2342'); nb.position.set(-1.6, 2.6, s * 1.235); nb.rotation.y = s > 0 ? 0 : Math.PI; bd.add(nb); }); }
    // exhaust / engine smoke helpers
    return t;
  }
  /* ---------- wagon (stage 0): utility wagon, 2x4 boards, tractor tires taped on ---------- */
  function wagon() {
    const g = S.wagon = K.prop(new T.Group());
    const tub = S.tub = new T.Group(); g.add(tub);
    box(tub, 1.2, .3, .64, .04, M.wagon, 0, 1.12, 0); box(tub, 1.24, .04, .68, .02, M.wagon, 0, 1.28, 0);
    E.mesh(K.bevelBox(1.12, .02, .56, .005), K.real('paint', 0x7d1a14), tub, 0, 1.275, 0);
    const lb = K.decal('RADIO', .5, .12, '#a8261f', '#ffffff'); lb.position.set(0, 1.13, .325); tub.add(lb);
    const hd = S.handle = new T.Group(); hd.position.set(.62, 1.05, 0); tub.add(hd); tube(hd, [0, 0, 0], [.0, .42, 0], .018, M.axle); tube(hd, [0, .42, -.13], [0, .42, .13], .022, M.black);
    S.boards = [AX * .55, -AX * .55].map(x => { const b = new T.Group(); b.position.set(x, .95, 0); g.add(b); box(b, .09, .14, 2.9, .01, M.wood, 0, 0, 0); return b; });
    [-1, 1].forEach(s => box(g, 2.2, .14, .09, .01, M.wood, 0, 1.0, s * .25));   // long boards under the tub
    S.wwheels = []; [AX * .55, -AX * .55].forEach(x => [-1, 1].forEach(s => { const w = wheel(s); w.position.set(x, R, s * 1.35); w.userData.planet.visible = false; g.add(w);
      const tp = E.mesh(new T.TorusGeometry(.86, .016, 6, 40, Math.PI * .9), M.tape, w, 0, 0, 0); tp.rotation.z = Math.PI * .05; tp.scale.z = 4;
      const wr = E.mesh(new T.CylinderGeometry(.11, .11, .22, 16), M.tape, w, 0, 0, -s * .62); wr.rotation.x = Math.PI / 2; w.userData.tape = [tp, wr]; S.wwheels.push(w); }));
    return g;
  }
  /* ---------- set: dirt mound, mud pit, neighbor + remote ---------- */
  const hR = x => x < -12 || x > -1.5 ? 0 : x < -7 ? 2 * (x + 12) / 5 : x < -5.5 ? 2 : 2 * (-1.5 - x) / 4;
  function set() {
    const r = S.ramp = K.prop(new T.Group());
    const sh = new T.Shape(); sh.moveTo(-12.6, -.05); sh.lineTo(-12, 0); sh.lineTo(-7, 2.0); sh.lineTo(-5.5, 2.0); sh.lineTo(-1.5, 0); sh.lineTo(-.9, -.05); sh.lineTo(-12.6, -.05);
    const g = new T.ExtrudeGeometry(sh, { depth: 5, bevelEnabled: true, bevelThickness: .5, bevelSize: .12, bevelSegments: 4 }); g.translate(0, 0, -.5); E.mesh(g, M.dirt, r, 0, 0, 0);
    for (let i = 0; i < 40; i++) { const x = E.R2(-12.5, -1), z = E.R2(-1.5, 5.6); if (z > -.4 && z < 4.6) continue; E.mesh(new T.IcosahedronGeometry(E.R2(.08, .25), 0), M.dirtD, r, x, .05, z); }
    for (let i = 0; i < 18; i++) E.mesh(new T.IcosahedronGeometry(E.R2(.06, .18), 0), M.dirtD, r, E.R2(-12, -1.5), .04, E.R2(5, 6));
    S.mud = K.prop(new T.Group()); const mp = E.mesh(new T.CircleGeometry(2.6, 40), M.mud, S.mud, 0, .02, 0); mp.rotation.x = -Math.PI / 2; mp.scale.set(1.8, 1, 1);
    const mr = E.mesh(new T.TorusGeometry(2.6, .14, 8, 40), M.dirtD, S.mud, 0, .02, 0); mr.rotation.x = Math.PI / 2; mr.scale.set(1.8, 1, .4);
    S.nb = E.person({ real: true, shirt: 0xd96a3a, pants: 0x4a5560, shoes: 0x3a2a1e, hair: 0x9a9a94, skin: 0xd8a985 }); K.outline(S.nb.root, .008); E.scene.add(S.nb.root); S.nb.root.visible = false;
    const rm = S.remote = new T.Group(); S.nb.aR.wr.add(rm); rm.position.set(0, -.1, .03); rm.visible = false;
    box(rm, .07, .17, .04, .01, M.remote, 0, 0, 0); tube(rm, [.02, .08, 0], [.02, .22, 0], .005, M.black, 6); const bt = E.mesh(new T.CylinderGeometry(.018, .018, .015, 16), M.red, rm, 0, .03, .025); bt.rotation.x = Math.PI / 2; S.button = bt;
    E.mesh(K.bevelBox(.05, .02, .01, .003), M.black, rm, 0, -.04, .021);
    // mud splats on Jacob's face (beat 8)
    S.splat = new T.Group(); K.j.head.add(S.splat); S.splat.visible = false;
    [[.04, .03, .12], [-.05, -.02, .125], [.01, -.07, .11], [.07, -.05, .09]].forEach(p => { const m = E.mesh(new T.SphereGeometry(.022, 10, 8), M.mud, S.splat, p[0], p[1], p[2]); m.scale.set(1.2, 1, .45); });
    const Pp = (n, o) => { const q = E.particles(n, o); E.scene.add(q.pts); q.pts.visible = false; return q; };
    S.mudP = Pp(260, { color: 0x3e2c1d, size: .11, opacity: 1 }); S.sparks = Pp(140, { color: 0xffd27a, size: .05, opacity: 1, additive: true }); S.exh = Pp(160, { color: 0x6b6f75, size: .45, opacity: .45 });
    S.chips = Pp(60, { color: 0x8b6a45, size: .06, opacity: 1 });
  }
  function setup() { T = E.THREE; K = E.buildWorld(E, {}); mats(); truck(); wagon(); set(); }

  /* ---------- truck state ---------- st = stage; o: frame/axle/eng/shaft/hub/shock/link/cage/body build 0..1, susp offset, slide, spin */
  function setK(st, o) {
    o = o || {}; const t = S.truck; t.visible = st >= 1 && o.hide !== true;
    const u = (k, def) => o[k] == null ? def : o[k];
    // frame build: tubes rise in place in order
    const fb = u('frame', 1); S.frame.children.forEach((m, i) => { const k = E.cl(fb * 1.25 - i / S.frame.children.length * .25 * 4 / 4, 0, 1); const q = E.cl(fb * 1.4 - (i / S.frame.children.length), 0, 1); m.visible = q > 0; m.scale.setScalar(Math.max(.01, E.easeOutBack(q, 1.2))); });
    const ab = u('axle', 1); S.axles.forEach((a, i) => { const q = E.cl(ab * 2 - i * .6, 0, 1); a.visible = q > 0; a.userData.drop = (1 - E.easeOutBack(q, 1.3)) * 1.6; });
    S.brackets.visible = st >= 1 && st < 7 && ab >= .9;
    const en = st >= 3 ? u('eng', 1) : 0; S.engine.visible = S.tcase.visible = en > 0; S.engine.position.y = (1 - E.easeOutBack(en, 1.2)) * 2.5; S.tcase.position.y = S.engine.position.y;
    const se = st >= 3 ? u('seat', 1) : 0; S.seat.visible = se > 0; S.seat.position.y = (1 - E.easeOutBack(se, 1.3)) * 2.2;
    const sf = st >= 3 ? u('shaft', 1) : 0; S.shafts.forEach(q => { q.g.visible = q.y0.visible = q.y1.visible = sf > 0; q.k = sf; });
    const hb = st >= 5 ? u('hub', 1) : 0;
    S.axles.forEach(a => a.userData.wheels.forEach(w => { w.userData.planet.visible = hb > 0; w.userData.plainCap.visible = hb <= 0; w.userData.gears.visible = false; w.userData.hubCap.visible = w.userData.hubBolts.visible = hb > 0; }));
    if (o.gearsIn != null) { const w = S.axles[0].userData.wheels[1], k = o.gearsIn; w.userData.planet.visible = true; w.userData.plainCap.visible = false; w.userData.gears.visible = k < 1.5;
      w.userData.gears.position.z = .3 + (1 - E.easeOutBack(E.cl(k, 0, 1), 1.1)) * 1.1; const cp = E.cl(k - 1, 0, 1); w.userData.hubCap.visible = w.userData.hubBolts.visible = cp > 0;
      w.userData.hubCap.position.z = .39 + (1 - E.easeOutBack(cp, 1.3)) * .6; w.userData.hubBolts.position.z = (1 - E.easeOutBack(E.cl(cp * 1.3 - .3, 0, 1), 1.2)) * .5; w.userData.hubBolts.visible = cp > .3; }
    const shk = st >= 7 ? u('shock', 1) : 0, lk = st >= 9 ? u('link', 1) : 0, cgk = st >= 11 ? u('cage', 1) : 0, bdk = st >= 13 ? u('body', 1) : 0;
    S.cage.visible = cgk > 0; S.cageParts.forEach((g, i) => { const q = E.cl(cgk * S.cageParts.length - i, 0, 1); g.visible = q > 0; g.scale.set(1, Math.max(.01, E.easeOutBack(q, 1.3)), 1); g.position.y = (1 - Math.max(.01, E.easeOutBack(q, 1.3))) * 2.0; });
    S.body.visible = bdk > 0; S.body.position.y = (1 - Math.min(1, E.spring(bdk * 1.6, 1.6, .5))) * 4 * (bdk < 1 ? 1 : 0) + (bdk < 1 ? 0 : 0); if (bdk > 0 && bdk < 1) S.body.position.y = Math.max(0, 4.5 * (1 - E.easeOutBack(bdk, 1.15)));
    S.rii.visible = st >= 15 || (o.rii === true); S.ledG.visible = !o.kill; S.ledR.visible = !!o.kill;
    // suspension: chassis offset (sprung) and axle offsets (slide, compress)
    S.chassis.position.set(0, u('cy', 0), 0); S.chassis.rotation.set(u('croll', 0), 0, u('cpitch', 0));
    S.axles.forEach((a, i) => { a.position.set(i ? -AX : AX, R + (a.userData.drop || 0) + (o.ay ? o.ay[i] : 0), o.az ? o.az[i] : 0); a.rotation.set(o.aroll ? o.aroll[i] : 0, o.ayaw ? o.ayaw[i] : 0, 0);
      a.userData.wheels.forEach(w => { w.userData.spin.rotation.z = -(u('roll', 0)) / R; }); });
    S.truck.updateMatrixWorld(true);
    const tl = (obj, p) => S.truck.worldToLocal(obj.localToWorld(p.clone()));
    // driveshafts: transfer case -> pinions
    S.shafts.forEach((q, i) => { if (!q.g.visible) return; const a = S.axles[i], p0 = tl(S.chassis, V3(i ? -.5 : .22, 1.33, 0)), p1 = tl(a, V3(i ? .42 : -.42, .04, 0)); const k = E.easeOut(E.cl(q.k, 0, 1)); const pe = p0.clone().lerp(p1, k);
      setTube(q.m, p0, pe); q.y0.position.copy(p0); q.y1.position.copy(pe); q.y1.visible = k > .9; });
    // shocks: lower eye on the axle bracket, upper eye on the shock tower crossbar; the body slides down from above while building
    S.shocks.forEach((q, n) => { const kk = E.cl(shk * 8 - n * .7, 0, 1); q.g.visible = kk > 0; if (!q.g.visible) return; const a = S.axles[q.ai], sx = q.ai ? -1 : 1;
      const lo = tl(a, V3(q.k * .13, .2, q.s * .62)), up = tl(S.chassis, V3(sx * 1.55 + q.k * .1, 2.72, q.s * .64)); const drop = (1 - E.easeOutBack(kk, 1.3)) * 2.2; up.y += drop; lo.y += drop;
      const d = up.clone().sub(lo), L = d.length(), dn = d.clone().normalize();
      const bTop = up.clone().addScaledVector(dn, -.06), bBot = up.clone().addScaledVector(dn, -Math.min(L - .12, 1.0)); setTube(q.bodyM, bTop, bBot);
      setTube(q.shaftM, lo.clone().addScaledVector(dn, .05), bBot.clone().addScaledVector(dn, .02)); setTube(q.boot, bBot.clone().addScaledVector(dn, .03), bBot.clone().addScaledVector(dn, -.03));
      const side = V3(q.s * 0, 0, 0); const rs = V3().crossVectors(dn, V3(1, 0, 0)).normalize().multiplyScalar(.1); setTube(q.res, bTop.clone().add(rs).addScaledVector(dn, -.08), bTop.clone().add(rs).addScaledVector(dn, -.5));
      q.e0.position.copy(lo); q.e1.position.copy(up); q.e0.lookAt(lo.clone().add(V3(1, 0, 0))); q.e1.lookAt(up.clone().add(V3(1, 0, 0)));
      q.lab.position.copy(bTop.clone().addScaledVector(dn, -.4).add(V3(0, 0, q.s * .068))); q.lab.rotation.set(0, q.s > 0 ? 0 : Math.PI, 0); q.lab.visible = q.k > 0; });
    // four links: from the axle brackets toward the centre of the frame
    S.links.forEach((q, n) => { const kk = E.cl(lk * 8 - n * .6, 0, 1); q.g.visible = kk > 0; if (!q.g.visible) return; const a = S.axles[q.ai], sx = q.ai ? -1 : 1;
      const lo = q.kind === 'lo' ? tl(a, V3(0, -.12, q.s * .5)) : tl(a, V3(-sx * .12, .18, q.s * .25)), fr = q.kind === 'lo' ? tl(S.chassis, V3(sx * .55, 1.25, q.s * .45)) : tl(S.chassis, V3(sx * .75, 1.55, q.s * .3));
      const grow = E.easeOutBack(kk, 1.2), pe = fr.clone().lerp(lo, Math.max(.01, Math.min(1.04, grow))); setTube(q.m, fr, pe); q.h0.position.copy(fr); q.h1.position.copy(pe); q.h1.visible = kk > .8; });
    return S;
  }
  // place the truck: centre x, z, yaw, extra y, pitch (nose up +), roll
  function place(x, z, yaw, y, pitch, roll) { const t = S.truck; t.position.set(x, y || 0, z); t.rotation.set(roll || 0, yaw || 0, pitch || 0); t.updateMatrixWorld(true); }
  const tw = (x, y, z) => S.truck.localToWorld(V3(x, y, z));
  const cw = (x, y, z) => S.chassis.localToWorld(V3(x, y, z));
  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const J = (x, z, ry, pose, face, y) => { if (K.j.root.parent !== K.yardGroup) K.yardGroup.add(K.j.root); return K.jacob(x, z, ry, pose || 'stand', face || 'calm', E.t, y); };
  // Jacob in the driver's seat (child of the chassis), hands on the steering wheel
  function driver(face, gripTau, o) { o = o || {}; if (K.j.root.parent !== S.chassis) S.chassis.add(K.j.root); const j = K.jacob(.4, 0, Math.PI / 2, 'sit', face || 'focus', E.t, 1.6); j.root.position.y = 1.6 + (o.dy || 0);
    S.truck.updateMatrixWorld(true); if (o.free) return j; const sg = S.steer, L = sg.localToWorld(V3(0, -.03, .16)), Rr = sg.localToWorld(V3(0, -.03, -.16)); j.act('grip', gripTau == null ? 1 : gripTau, { at: [L, Rr], palm: [0, -.3, 1], lean: false, look: false }); return j; }
  const NB = (x, z, ry, pose, face, y) => { const p = S.nb; p.root.visible = true; p.root.position.set(x, y || 0, z); p.root.rotation.set(0, ry, 0); p.pose(pose || 'stand', E.t); p.face(face || 'calm', E.t); return p; };
  function faceCam(j, d, off, dy) { const h = head(j), ry = j.root.getWorldQuaternion(new T.Quaternion()), f = V3(0, 0, 1).applyQuaternion(ry); f.y = 0; f.normalize(); const r = V3(f.z, 0, -f.x); look([h.x + f.x * d + r.x * (off || 0), h.y + (dy || .06), h.z + f.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }
  // exhaust smoke from the headers, k strength, sputter
  function exhaust(k, dark) { S.exh.pts.visible = k > 0; if (!k) return; S.exh.pts.material.opacity = .45 * Math.min(1, k); S.exh.pts.material.color.setHex(dark ? 0x3d3f43 : 0x8a8e94);
    const o = tw(-1.65, 1.3, .4); S.exh.set(q => { const ph = (q[0] + E.t * .7) % 1; return [o.x - ph * 1.5 + (q[1] - .5) * ph * 1.4, o.y + ph * 1.6 * (.5 + q[2]), o.z + (q[3] - .5) * ph * 1.4 + ph * .3]; }); }
  function sparksAt(p, k) { S.sparks.pts.visible = k > 0; if (!k) return; S.sparks.set(q => { const ph = (q[0] + E.t * 2.3) % 1, a = q[1] * 6.28, v = 1.2 + q[2] * 1.5; return [p.x + Math.cos(a) * v * ph * .5, p.y + (1.4 * q[3]) * ph - 4.9 * ph * ph * .25, p.z + Math.sin(a) * v * ph * .5]; }); }
  function dustAt(p, k) { if (k > 0) K.dust(p, k, E.t); }

  /* ---------- motion recipes ---------- */
  // jump over the mound (centre path along z = 2): approach from x0 at speed v, up the 21.8 deg face, launch at the lip (x = -7), ballistic, land.
  // returns {x, y, pitch, air, land (time since touchdown or -1), roll (distance for wheel spin), launchT}
  function jump(t0, o) { o = o || {}; const v = o.v || 9, x0 = o.x0 || -15.5, tt = E.t - t0, slope = Math.atan(2 / 5);
    const dFoot = -12 - x0, tFoot = dFoot / v, dFace = 5 / Math.cos(slope), tLip = tFoot + dFace / v;
    if (tt < tFoot) return { x: x0 + v * Math.max(0, tt), y: 0, pitch: 0, air: false, land: -1, roll: v * Math.max(0, tt) };
    if (tt < tLip) { const d = (tt - tFoot) * v, xx = -12 + d * Math.cos(slope); const pin = E.cl((tt - tFoot) / .25, 0, 1); return { x: xx, y: 2 * (xx + 12) / 5 * 1, pitch: slope * pin, air: false, land: -1, roll: dFoot + d }; }
    const vx = v * Math.cos(slope), vy = v * Math.sin(slope), ta = tt - tLip; const tFl = (vy + Math.sqrt(vy * vy + 2 * 9.81 * 2.0)) / 9.81;
    if (ta < tFl) { const p = slope - (o.flip ? 0 : (slope + .05) * E.ss(0, tFl, ta)) + (o.flip ? o.flip(ta, tFl) : 0); return { x: -7 + vx * ta, y: 2.0 + vy * ta - 4.9 * ta * ta, pitch: p, air: true, land: -1, roll: dFoot + dFace + vx * ta, ta, tFl }; }
    const tl = ta - tFl, xl = -7 + vx * tFl, dec = o.dec || 6, vv = Math.max(0, vx - dec * tl), dx = (vx * vx - vv * vv) / (2 * dec);
    return { x: xl + dx, y: 0, pitch: o.flip ? o.flip(ta, tFl) : 0, air: false, land: tl, roll: dFoot + dFace + vx * tFl + dx, ta, tFl, tl }; }
  // runaway: accelerate from rest at tS, constant v, engine killed at tK, coast to a stop at XSTOP at tStop
  const RW = () => { const tS = W(9, 'throttle') - .35, tK = W(10, 'ignition'), tStop = W(11, 'stops') + .25, v = 2 * 0 + 3.2; const dC = v * (tStop - tK) / 2, xK = XSTOP - dC, tA = tS + 1.2, xA = xK - v * (tK - tA), x0 = xA - v * 1.2 / 2; return { tS, tK, tStop, v, xK, tA, xA, x0 }; };
  function runaway() { const r = RW(), t = E.t; let x, sp;
    if (t < r.tS) { x = r.x0; sp = 0; } else if (t < r.tA) { const u = (t - r.tS); x = r.x0 + .5 * (r.v / 1.2) * u * u; sp = r.v * u / 1.2; }
    else if (t < r.tK) { x = r.xA + r.v * (t - r.tA); sp = r.v; } else if (t < r.tStop) { const rem = r.tStop - t; x = XSTOP - r.v * rem * rem / (2 * (r.tStop - r.tK)); sp = r.v * rem / (r.tStop - r.tK); } else { x = XSTOP; sp = 0; }
    return { x, sp, kill: t >= r.tK, stopped: t >= r.tStop, acc: t < r.tA && t >= r.tS }; }
  const RZ = 4.6;   // runaway lane z

  const beats = [
    [ // 0 Your friend Jacob wants to jump a dirt ramp. He tapes four tractor tires onto a wagon.
      (E_, u, s) => { S.ramp.visible = true; S.wagon.visible = true; S.wagon.position.set(BS[0], 0, BS[2]); S.wagon.rotation.set(0, 0, 0);
        S.wwheels.forEach((w, i) => { const t0 = W(0, 'tapes') - .1 + i * .45, k = E.cl((E.t - t0) / .55, 0, 1); w.visible = k > 0 || E.t < W(0, 'He') - .5; const kk = E.t < W(0, 'He') - .5 ? 0 : k; w.position.y = R + (1 - E.easeOutBack(kk, 1.3)) * 1.4 * (E.t < W(0, 'He') - .5 ? 0 : 1);
          w.visible = E.t < W(0, 'He') - .5 ? false : k > 0; w.userData.tape.forEach(m => { m.visible = E.t > t0 + .5; m.scale.x = m.scale.y = E.cl((E.t - t0 - .5) / .4, .01, 1); }); });
        const j = J(BS[0] + .95, BS[2] + 2.45, Math.PI, 'stand', E.t > W(0, 'He') ? 'focus' : 'happy');
        if (E.t > W(0, 'tapes')) j.act('hammer', E.t - W(0, 'wagon') + .05, { at: V3(BS[0] + .66, 1.15, BS[2] + 1.92) });
        mv([BS[0] + 5.5, 2.2, BS[2] + 7.2], [BS[0] + 4.8, 2.0, BS[2] + 6.6], [BS[0] - 1.5, 1.1, BS[2] - 1.5], [BS[0], 1.0, BS[2]], E.smooth(u), 52); },
      // Boom, he has a monster truck.
      (E_, u, s) => { S.ramp.visible = true; S.wagon.visible = true; S.wagon.position.set(-6.25, 2.0, 2); S.wagon.rotation.set(0, 0, 0); S.wwheels.forEach(w => { w.visible = true; w.userData.tape.forEach(m => { m.visible = true; m.scale.set(1, 1, m.scale.z); }); });
        const j = wagonRider('proud'); j.act('thumbsUp', E.t - W(0, 'monster'));
        mv([-3.0, 5.4, 7.4], [-3.3, 5.2, 7.0], [-6.2, 2.9, 2], [-6.2, 2.9, 2], E.smooth(u), 50); },
      // Down the ramp... the axles snap,
      (E_, u, s) => { S.ramp.visible = true; const x = wagonRun(); const j = wagonRider(E.t > W(0, 'snap') - .1 ? 'shock' : 'happy', true);
        if (E.t > W(0, 'snap') - .1) j.act('flinch', E.t - W(0, 'snap') + .05);
        const p = S.wagon.position; look([p.x + 3.0, p.y + 3.6, 11.0], [p.x + .3, p.y + 1.0, 2], 54); },
      // and a tire bounces into the neighbor's pool.
      (E_, u, s) => { S.ramp.visible = true; wagonRun(); wagonRider('shock', true); const tp = runTire(); const n = NB(K.POOL[0] - 2.2, K.POOL[2] + 3.6, Math.PI - .4, 'stand', E.t > W(0, 'pool') ? 'shock' : 'calm');
        if (E.t > W(0, 'pool')) n.act('flinch', E.t - W(0, 'pool') - .05);
        const k = E.smooth(u); look([tp.x - 1.5, 3.6, tp.z + 10.5], [tp.x + 1.0, 1.0, tp.z], 56); },
      // Jacob. Come on, bro.
      (E_, u, s) => { S.ramp.visible = true; S.wagon.visible = true; wreck(); const j = J(1.9, 4.3, .5, 'stand', 'tired'); j.act('facepalm', E.t - W(0, 'on'), { side: 'R' }); faceCam(j, 1.5, .25); }
    ],
    [ // 1 So he welds a frame of steel tubes and bolts on two thick axles.
      (E_, u, s) => { const fb = E.cl((E.t - W(1, 'welds') + .1) / 1.6, 0, 1), ab = E.cl((E.t - W(1, 'bolts') + .1) / 1.2, 0, 1); setK(1, { frame: fb, axle: ab }); place(BS[0], BS[2], 0);
        const sp = fb > 0 && fb < 1 ? cw(E.lp(-2, 1.8, fb), 2.0, .5) : null; if (sp) sparksAt(sp, 1);
        [0, 1].forEach(i => { const tl = W(1, 'bolts') - .1 + (i * .6 + 1) / 2 * 1.2; if (E.t > tl - .03 && E.t < tl + .12) E.shake = .06; if (E.t > tl && E.t < tl + .9) dustAt(tw(i ? -AX : AX, 0, 1.3), .6); });
        const j = J(BS[0] - .3, BS[2] + 2.5, Math.PI, 'stand', 'focus'); j.act('hammer', E.t - W(1, 'tubes'), { at: cw(-.25, 1.62, .48) });
        mv([BS[0] + 4.6, 2.6, BS[2] + 8.4], [BS[0] + 4.2, 2.8, BS[2] + 8.0], [BS[0], 1.3, BS[2]], [BS[0], 1.3, BS[2]], E.smooth(u), 54); },
      // This is a tubular chassis. But there's no engine.
      (E_, u, s) => { setK(1); place(BS[0], BS[2], 0); const k = E.smooth(u); const c = tw(-.5, 1.6, 0); look([c.x + 1.8 - k * .8, 2.9, c.z + 3.6 - k * .4], [c.x - .3, 1.65, c.z], 50); },
      // It's giving heavy sculpture.
      (E_, u, s) => { setK(1); place(BS[0], BS[2], 0); const j = J(BS[0] - .9, BS[2] + 2.3, Math.PI - .5, 'stand', 'tired'); j.act('shrug', E.t - W(1, 'heavy'));
        const k = E.smooth(u); look([BS[0] + 1.6 + k * .4, 2.0, BS[2] + 6.4], [BS[0] - .6, 1.3, BS[2] + .8], 54); }
    ],
    [ // 2 So he drops in an engine and a seat,
      (E_, u, s) => { const en = E.cl((E.t - W(2, 'drops') + .1) / 1.1, 0, 1), se = E.cl((E.t - W(2, 'seat') + .15) / .9, 0, 1); setK(3, { eng: en, seat: se, shaft: 0 }); place(BS[0], BS[2], 0);
        [[W(2, 'drops') + 1.0, -.95], [W(2, 'seat') + .75, .5]].forEach(q => { if (E.t > q[0] - .03 && E.t < q[0] + .12) E.shake = .07; if (E.t > q[0] && E.t < q[0] + .8) dustAt(tw(q[1], 1.3, 0), .4); });
        const j = J(BS[0] - .2, BS[2] + 2.6, Math.PI + .25, 'stand', 'focus'); j.act('present', E.t - W(2, 'engine'), { side: 'L' });
        mv([BS[0] + 3.4, 3.4, BS[2] + 6.5], [BS[0] + 3.0, 3.6, BS[2] + 6.2], [BS[0] - .3, 1.6, BS[2]], [BS[0] - .3, 1.7, BS[2]], E.smooth(u), 52); },
      // with shafts out to both axles. These are driveshafts.
      (E_, u, s) => { const sf = E.cl((E.t - W(2, 'shafts') + .05) / 1.0, 0, 1); setK(3, { shaft: sf }); place(BS[0], BS[2], 0); const k = E.smooth(u);
        const a = tw(.45 - k * .1, 1.0, 3.7 - k * .3), b = tw(.6, 1.05, 0); look([a.x, a.y, a.z], [b.x, b.y, b.z], 50); },
      // But the tires are so heavy, the engine stalls.
      (E_, u, s) => { setK(3); const ts = W(2, 'stalls'), strain = E.cl((E.t - W(2, 'tires') + .2) / 1.4, 0, 1) * (E.t < ts ? 1 : Math.max(0, 1 - (E.t - ts) / .25));
        place(BS[0] + Math.sin(E.t * 50) * .006 * strain, BS[2], 0, 0, 0, 0); S.engine.position.x = -.95; S.engine.rotation.x = Math.sin(E.t * 60) * .03 * strain;
        S.chassis.position.y = Math.sin(E.t * 41) * .008 * strain; exhaust(E.t < ts + .6 ? .5 + strain * .5 : Math.max(0, 1 - (E.t - ts - .6) / 1.0), true);
        const j = driver(E.t > ts ? 'shock' : 'focus', E.t - W(2, 'tires') + .3); j.root.position.y += Math.sin(E.t * 47) * .004 * strain;
        const k = E.smooth(u); look([BS[0] + 3.0 + k * .6, 3.2, BS[2] + 5.0], [BS[0] - .2, 2.2, BS[2]], 52); }
    ],
    [ // 3 So he puts small gears inside each wheel.
      (E_, u, s) => { const gi = E.cl((E.t - W(3, 'puts') + .1) / 1.4, 0, 1), cp = E.cl((E.t - W(3, 'hubs') + .15) / .7, 0, 1); setK(3, { gearsIn: gi + cp }); place(BS[0], BS[2], 0);
        const w = S.axles[0].userData.wheels[1]; w.userData.spin.rotation.z = 0; const sp = E.cl((E.t - W(3, 'These')) / 1.5, 0, 1) * 2.2 * Math.max(0, E.t - W(3, 'These')); gearSpin(w, sp);
        const hubC = w.localToWorld(V3(0, 0, .6)); const gz = w.userData.gears.getWorldPosition(V3());
        const j = J(BS[0] + AX - .45, BS[2] + TZ + 1.15, Math.PI - .45, 'stand', 'focus');
        if (E.t < W(3, 'These') - .3) j.act('push', E.t - W(3, 'gears') + .15, { at: [V3(gz.x + .2, gz.y + .02, gz.z + .14), V3(gz.x - .2, gz.y + .02, gz.z + .14)] }); else j.act('present', E.t - W(3, 'planetary'), { side: 'L' });
        const k = E.smooth(u); look([hubC.x + 1.6 - k * .9, 1.3 - k * .25, hubC.z + 1.5 - k * .3], [hubC.x - .1, .86, hubC.z - .55], 48); },
      // The wheels turn slower, but with way more force.
      (E_, u, s) => { setK(5); const t0 = W(3, 'The') - .2, d = Math.max(0, E.t - t0) * .9, sl = Math.atan(.5); // crawl up the steep back face of the mound, facing -x
        const xx = .2 - d; const on = xx < -1.5; const y = on ? E.cl((-1.5 - xx) * .5, 0, 2) : 0; place(xx, 2, Math.PI, y * .9, on ? sl * .9 : E.cl((-1.5 - xx + 2.6) / 2.6, 0, 1) * sl * .6, Math.sin(E.t * 2.3) * .015);
        setK(5, { roll: d }); S.ramp.visible = true; exhaust(.6, false); const j = driver('focus', E.t - t0 + .7);
        const p = S.truck.position; mv([p.x - 3.5, 2.2, p.z + 6.8], [p.x - 4.4, 2.8, p.z + 6.4], [p.x - .5, 1.3, p.z], [p.x - .5, 1.5, p.z], E.smooth(u), 54);
        S.chips.pts.visible = true; const cpt = tw(AX, 0, 1.35); S.chips.set(q => { const ph = (q[0] + E.t * 1.7) % 1; return [cpt.x + (q[1] + .3) * ph * 1.5, Math.max(0, (1.5 + q[2] * 2) * ph - 4.9 * ph * ph * .6), cpt.z + (q[3] - .5) * ph]; }); }
    ],
    [ // 4 But off the ramp, it lands like a brick and bounces Jacob out of his seat.
      (E_, u, s) => { S.ramp.visible = true; setK(5); const t0 = W(4, 'lands') - 1.95; const J4 = jump(t0, { v: 8.6, x0: -18, dec: 9 }); let y = J4.y, pit = J4.pitch;
        if (J4.land >= 0) { y = Math.max(0, .22 * Math.sin(Math.min(Math.PI, J4.land * 7)) * Math.exp(-J4.land * 4)) ; pit = E.wobble(J4.land, .06, 3, 5); if (J4.land < .12) E.shake = .25; dustAt(tw(0, 0, 0), Math.max(0, 1 - J4.land / 1.6)); }
        place(J4.x, 2, 0, y, pit, 0); setK(5, { roll: J4.roll }); exhaust(.5, false);
        const tOut = J4.land >= 0 ? J4.land : -1; let j;
        if (tOut < 0) j = driver('happy', E.t - t0 + .8);
        else { const sp = S.chassis.localToWorld(V3(.4, 1.6, 0)); const ft = tOut, vx = 5.5, vy = 4.2; const g0 = S.truck.position.x - J4.x; const yy = Math.max(0, 2.05 + vy * ft - 4.9 * ft * ft), landT = (vy + Math.sqrt(vy * vy + 2 * 9.81 * 2.05)) / 9.81;
          const fu = Math.min(1, ft / landT), jx = E.lp(J4.x + .4, 4.4, fu) + (ft > landT ? Math.min(.5, (ft - landT) * 1.2) : 0); j = J(jx, E.lp(2, 5.4, fu), Math.PI / 2 + (ft > landT ? 0 : ft * 1.5), ft < landT ? 'fall' : 'sit', ft < landT ? 'shock' : 'pain', ft < landT ? yy : 0);
          if (ft > landT && ft < landT + .12) E.shake = .12; if (ft > landT) dustAt(V3(jx, 0, 5.4), Math.max(0, .8 - (ft - landT))); }
        const p = S.truck.position, cx = E.cl(p.x, -9, 5); look([cx - 1.5, 3.6, 14.5], [cx + 1.0, 1.5, 2.5], 56); },
      // That's an L.
      (E_, u, s) => { S.ramp.visible = true; setK(5); const r = jump(W(4, 'lands') - 1.95, { v: 8.6, x0: -18, dec: 9 }); place(r.x, 2, 0); setK(5, { roll: r.roll }); const j = J(4.9, 5.4, Math.PI / 2 + .6, 'sit', 'pain');
        const h = head(j); look([h.x + 1.6, h.y + .6, h.z + 2.4], [h.x - .3, h.y - .2, h.z - .4], 46); }
    ],
    [ // 5 So he adds eight huge shocks, filled with gas over oil.
      (E_, u, s) => { const sk = E.cl((E.t - W(5, 'adds') + .1) / 2.4, 0, 1); setK(7, { shock: sk }); place(BS[0], BS[2], 0);
        for (let n = 0; n < 8; n++) { const tl = W(5, 'adds') - .1 + (n * .7 + 1) / 8 * 2.4 * .87; if (E.t > tl - .02 && E.t < tl + .08) E.shake = .03; }
        const j = J(BS[0] - .4, BS[2] + 2.7, Math.PI + .2, 'stand', 'focus'); j.act('present', E.t - W(5, 'shocks'), { side: 'R' });
        mv([BS[0] + 4.6, 3.3, BS[2] + 7.6], [BS[0] + 4.2, 3.5, BS[2] + 7.2], [BS[0], 1.7, BS[2]], [BS[0], 1.8, BS[2]], E.smooth(u), 54); },
      // These are nitrogen shocks. (bounce test: the chassis dips and springs back)
      (E_, u, s) => { const tb = W(5, 'These') + .5, cy = -.28 * Math.sin(Math.PI * E.cl((E.t - tb) / .5, 0, 1)) * (E.t < tb + .5 ? 1 : 0) - E.wobble(E.t - tb - .5, .06, 1.6, 2.2); setK(7, { cy }); place(BS[0], BS[2], 0);
        const q = tw(AX - .1, 1.8, 1.0); const k = E.smooth(u); look([q.x + 1.1 - k * .3, q.y + .5, q.z + 2.3 - k * .3], [q.x - .05, q.y, q.z - .2], 48); },
      // But now the axles slide all over.
      (E_, u, s) => { const t0 = W(5, 'axles') - .1, d = Math.max(0, E.t - t0), amp = E.cl(d / .5, 0, 1);
        setK(7, { az: [Math.sin(d * 5.5) * .3 * amp, Math.sin(d * 5.5 + 2) * .3 * amp], ayaw: [Math.sin(d * 4.2) * .14 * amp, -Math.sin(d * 4.2 + 1) * .12 * amp], roll: d * 1.6 }); place(BS[0] + d * 1.6, BS[2], 0, 0, 0, Math.sin(d * 5.5) * .04 * amp);
        S.truck.updateMatrixWorld(true); exhaust(.5, false); const j = driver(d > .3 ? 'scared' : 'focus', E.t - t0 + .7);
        const p = S.truck.position; look([p.x + 3.2, 4.6, p.z + 6.0], [p.x, .9, p.z], 54); }
    ],
    [ // 6 So he adds four bars from each axle to the frame.
      (E_, u, s) => { const lk = E.cl((E.t - W(6, 'adds') + .1) / 2.2, 0, 1); setK(9, { link: lk }); place(BS[0], BS[2], 0);
        const j = J(BS[0] + .3, BS[2] + 2.6, Math.PI - .2, 'stand', 'focus'); j.act('point', E.t - W(6, 'bars'), { dir: [-.25, -.45, .85] });
        const k = E.smooth(u); look([BS[0] + 1.8 + k * .5, 1.5, BS[2] + 5.6], [BS[0] - .2, 1.0, BS[2]], 52); },
      // This is a four link suspension.
      (E_, u, s) => { setK(9); place(BS[0], BS[2], 0); const k = E.smooth(u), a = tw(2.9 - k * .2, 2.7 - k * .1, 1.7), b = tw(1.2, .95, .1); look([a.x, a.y, a.z], [b.x, b.y, b.z], 50); }
    ],
    [ // 7 But on the next jump, the truck flips onto its roof.
      (E_, u, s) => { S.ramp.visible = true; const t0 = W(7, 'flips') - 1.55; const flip = (ta, tF) => E.ss(0, tF * 1.05, ta) * Math.PI * .98 + (ta > tF ? Math.PI * .02 * E.cl((ta - tF) / .2, 0, 1) : 0);
        const r = jump(t0, { v: 8.6, x0: -18, dec: 7, flip }); let y = r.y; if (r.air) y += Math.sin(r.pitch) * 1.2; if (r.land >= 0) { y = 3.35; if (r.land < .12) E.shake = .25; dustAt(tw(0, 3.0, 0), Math.max(0, 1 - r.land / 1.6)); }
        setK(9, { roll: r.air || r.land >= 0 ? r.roll + E.t * 0 : r.roll }); place(r.x, 2, 0, y, r.pitch, 0); exhaust(r.land >= 0 ? 0 : .5, false);
        const tOut = r.ta != null ? r.ta - r.tFl * .35 : -1; if (tOut < 0) driver('happy', E.t - t0 + .8); else { const ft = tOut, jx = -7 + 8.6 * Math.cos(Math.atan(.4)) * r.tFl * .35 + 2.4 * ft, landT = .75, yy = Math.max(0, 3.6 + 1.5 * ft - 4.9 * ft * ft);
          J(Math.min(jx, -2.0 + 3.5), 4.3, Math.PI / 2, ft < landT ? 'fall' : 'sit', ft < landT ? 'scared' : 'pain', ft < landT ? yy : 0); }
        const k = E.smooth(u); look([E.lp(-8, -1, k), 4.2, 15.5], [E.lp(-7, 0, k), 2.0, 2], 58); },
      // Bro thought he cooked.
      (E_, u, s) => { S.ramp.visible = true; const r = jump(W(7, 'flips') - 1.55, { v: 8.6, x0: -18, dec: 7, flip: (ta, tF) => Math.PI }); setK(9, { roll: 0 }); place(r.x, 2, 0, 3.35, Math.PI, 0);
        S.axles.forEach(a => a.userData.wheels.forEach(w => w.userData.spin.rotation.z = -E.t * 1.2 * Math.exp(-(E.t - W(7, 'Bro')) * .5)));
        const j = J(r.x + .4, 4.7, Math.PI * .85, 'stand', 'tired'); j.act('shrug', E.t - W(7, 'cooked'));
        const h = head(j); look([h.x + 1.2, h.y + .55, h.z + 3.4], [h.x - .9, h.y - .5, h.z - 1.4], 50); }
    ],
    [ // 8 So he welds tubes around the seat. This is a roll cage.
      (E_, u, s) => { const cg = E.cl((E.t - W(8, 'welds') + .1) / 2.4, 0, 1); setK(11, { cage: cg }); place(BS[0], BS[2], 0);
        const n = Math.min(S.cageNodes.length - 1, Math.floor(cg * S.cageNodes.length)); if (cg > 0 && cg < 1) sparksAt(cw(...S.cageNodes[n].toArray()), 1);
        const fp = cw(.72, 1.64, .05); const j = J(fp.x, fp.z, 0, 'stand', 'focus', fp.y); j.act('hammer', E.t - W(8, 'tubes') - .2, { at: cw(1.0, 2.45, .5) });
        const k = E.smooth(u), c = tw(.7, 2.7, 0); look([c.x + 2.4 - k * .9, c.y + 1.0, c.z + 4.6 - k * 1.2], [c.x - .1, c.y - .1, c.z], 50); },
      // But mud flies into his face.
      (E_, u, s) => { S.mud.visible = true; S.mud.position.set(1, 0, 11.5); setK(11); const t0 = W(8, 'But') - .1, d = Math.max(0, E.t - t0), xx = -3.5 + d * 2.6; place(xx, 11.5, 0, Math.sin(d * 7) * .02, Math.sin(d * 5) * .02, Math.sin(d * 4) * .03);
        setK(11, { roll: d * 2.6, cy: Math.sin(d * 6) * .05 }); exhaust(.6, false); const hit = W(8, 'face') - .05;
        S.mudP.pts.visible = true; const fw = tw(AX, .3, 0), hp = head(K.j); S.mudP.set(q => { const ph = (q[0] + E.t * 1.3) % 1, toFace = q[3] < .25 && E.t > hit - .4; if (toFace) { const a = tw(AX + .2, .6, (q[1] - .5) * .5); return [E.lp(a.x, hp.x + .15, ph), E.lp(a.y, hp.y, ph) + Math.sin(ph * Math.PI) * .5, E.lp(a.z, hp.z, ph)]; }
          const sd = q[1] > .5 ? 1 : -1, a = tw(AX + .1 - ph * 1.5, .2, sd * 1.35); return [a.x, a.y + (3 * q[2] + 1) * ph - 4.9 * ph * ph * 1.3, a.z + sd * ph * 1.4]; });
        const j = driver(E.t > hit ? 'shock' : 'happy', E.t - t0 + .7); S.splat.visible = E.t > hit + .15; if (E.t > hit) j.face('shock', E.t);
        const h = head(j); look([h.x + 2.6, h.y + .5, h.z + 3.0], [h.x + .2, h.y - .4, h.z], 50); }
    ],
    [ // 9 So he drops on a light fiberglass body.
      (E_, u, s) => { const bd = E.cl((E.t - W(9, 'drops') + .1) / 1.3, 0, 1); setK(13, { body: bd }); place(BS[0], BS[2], 0); const tl = W(9, 'drops') - .1 + 1.3 * .6;
        if (bd > .55 && bd < .7) E.shake = .05; if (bd > .6 && bd < 1) dustAt(tw(0, 2.2, 0), .3);
        const j = J(BS[0] - 1.2, BS[2] + 2.9, Math.PI + .4, 'stand', bd >= 1 ? 'proud' : 'focus'); j.act('present', E.t - W(9, 'fiberglass') - .1, { side: 'L' });
        mv([BS[0] + 4.8, 3.0, BS[2] + 8.8], [BS[0] + 4.4, 3.1, BS[2] + 8.3], [BS[0], 2.4, BS[2]], [BS[0], 2.3, BS[2]], E.smooth(u), 54); },
      // But the throttle sticks, and it's heading for the fence.
      (E_, u, s) => { setK(13); const r = runaway(); place(r.x, RZ, 0, 0, -r.sp * .006 + (r.acc ? .03 : 0), Math.sin(E.t * 3) * .01); setK(13, { roll: r.x - RW().x0 }); exhaust(1, true);
        K.flame(tw(-1.75, 1.3, .45), V3(-1, .3, .3), 'small', .8, E.t);
        const j = driver(E.t > W(9, 'heading') - .2 ? 'scared' : 'shock', E.t - W(9, 'throttle') + .6);
        const p = S.truck.position; mv([p.x + 7.5, 3.0, p.z + 6.5], [p.x + 6.5, 2.8, p.z + 5.5], [p.x, 1.8, p.z], [p.x + 1.5, 1.8, p.z], E.smooth(u), 54); }
    ],
    [ // 10 So the neighbor gets a remote.
      (E_, u, s) => { setK(13); const r = runaway(); place(r.x, RZ, 0); setK(13, { roll: r.x - RW().x0 }); exhaust(1, true); driver('scared', 1);
        const n = NB(13.7, RZ + 1.6, -Math.PI / 2 - .35, 'stand', 'focus'); S.remote.visible = true; const up = E.cl((E.t - W(10, 'gets') + .3) / 1.4, 0, 1);
        n.root.updateMatrixWorld(true); n.reach('R', n.root.localToWorld(V3(.12, E.lp(1.0, 1.3, E.smooth(up)), E.lp(.3, .4, E.smooth(up)))), { hand: 'grip', palm: [-1, 0, 0] });
        const h = head(n); look([h.x - 2.0, h.y + .15, h.z + 1.3], [h.x + .1, h.y - .35, h.z - .1], 46); },
      // This is a remote ignition interrupter.
      (E_, u, s) => { const r = runaway(); setK(15, { kill: r.kill }); place(r.x, RZ, 0, 0, r.kill && !r.stopped ? .015 : 0); setK(15, { roll: r.x - RW().x0, kill: r.kill }); exhaust(r.kill ? Math.max(0, 1 - (E.t - RW().tK) / .6) : 1, true); driver(r.kill ? 'shock' : 'scared', 1);
        const a = tw(-.25, 4.05, .55); const k = E.smooth(u); look([a.x + 1.0 + k * .3, a.y + .25, a.z + 1.7 - k * .2], [a.x, a.y - .45, a.z - .1], 46); }
    ],
    [ // 11 It stops one inch from the fence.
      (E_, u, s) => { const r = runaway(); setK(15, { kill: true }); place(r.x, RZ, 0, 0, r.stopped ? E.wobble(E.t - RW().tStop, .025, 1.5, 3) : -.01); setK(15, { roll: r.x - RW().x0, kill: true }); driver('scared', 1);
        const n = NB(13.7, RZ + 1.6, -Math.PI / 2 - .35, 'stand', 'calm'); S.remote.visible = true; n.root.updateMatrixWorld(true); n.reach('R', n.root.localToWorld(V3(.12, 1.3, .4)), { hand: 'grip', palm: [-1, 0, 0] });
        const q = tw(AX + R, .55, TZ + .3); look([q.x - .9, .75, q.z + 2.2], [q.x + .35, .55, q.z - .2], 46); },
      // Great job, Jacob. You built a monster truck. What should he build next?
      (E_, u, s) => { setK(15, { kill: true }); place(XSTOP, RZ, 0); const n = NB(13.9, RZ + 2.0, -Math.PI / 2 - .5, 'stand', 'happy'); S.remote.visible = true; n.act('thumbsUp', E.t - W(11, 'built'));
        const j = J(XSTOP - .6, RZ + 2.9, .25, 'wave', 'happy');
        mv([XSTOP - 5.2, 2.6, RZ + 8.6], [XSTOP - 4.6, 2.9, RZ + 8.0], [XSTOP - .3, 1.9, RZ + .8], [XSTOP - .3, 2.0, RZ + .8], E.smooth(u), 54); }
    ]
  ];
  /* ---------- beat 0 helpers: wagon rider, wagon run down the mound, snapping boards, the runaway tire ---------- */
  function wagonRider(face, onRun) { S.wagon.updateMatrixWorld(true); if (K.j.root.parent !== S.tub) S.tub.add(K.j.root); const j = K.jacob(-.12, 0, Math.PI / 2, 'sit', face, E.t, .74); j.root.position.y = .74;
    S.tub.updateMatrixWorld(true); const hp = S.handle.localToWorld(V3(0, .42, 0)); if (!S.handleSnap) j.act('grip', 1, { at: [S.handle.localToWorld(V3(0, .42, .1)), S.handle.localToWorld(V3(0, .42, -.1))], palm: [0, -1, 0], lean: false, look: false }); return j; }
  function wagonRun() { const t0 = W(0, 'Down') - .15, ts = W(0, 'snap') - .05, d = Math.max(0, E.t - t0); S.wagon.visible = true;
    // accelerates down the 26.6 deg back face (x -5.5 -> -1.5), then rolls on the grass; boards snap at ts
    const sl = Math.atan(.5), a = 9.81 * Math.sin(sl) * .6; let s2 = .5 * a * d * d, x = -6.0 + s2 * Math.cos(sl), y = 0, pit = 0;
    if (x < -5.5) { y = 2; pit = -sl * E.cl((x + 6.3) / .8, 0, 1); } else if (x < -1.5) { y = 2 * (-1.5 - x) / 4; pit = -sl; } else { const v0 = Math.sqrt(2 * a * (4.5 / Math.cos(sl))); x = -1.5 + (x + 1.5) * .9; pit = -sl * Math.max(0, 1 - (x + 1.5) / 1.2); }
    if (E.t > ts) { const fx = Math.min(x, xAt(ts)); x = fx + Math.min(1.2, (E.t - ts) * 2.5 * Math.exp(-(E.t - ts) * .8)); }
    S.wagon.position.set(x, y, 2); S.wagon.rotation.set(0, 0, pit);
    const k = E.t > ts ? E.cl((E.t - ts) / .35, 0, 1) : 0; S.handleSnap = false; snapState(k, E.t - ts); S.wwheels.forEach(w => { w.userData.spin.rotation.z = -(s2) / R * (E.t > ts ? 0 : 1); });
    if (E.t > ts && E.t < ts + .15) E.shake = .18; if (E.t > ts) dustAt(V3(x, 0, 2), Math.max(0, 1 - (E.t - ts) / 1.5)); return x; }
  function xAt(t) { const t0 = W(0, 'Down') - .15, d = Math.max(0, t - t0), sl = Math.atan(.5), a = 9.81 * Math.sin(sl) * .6; let x = -6.0 + .5 * a * d * d * Math.cos(sl); if (x >= -1.5) x = -1.5 + (x + 1.5) * .9; return x; }
  // k 0..1 the collapse: boards crack and bend, tub drops, tires splay; the front-right tire leaves (handled by runTire)
  function snapState(k, age) { S.boards.forEach((b, i) => { b.rotation.x = (i ? -1 : 1) * .25 * k; b.position.y = .95 - .35 * k; });
    S.tub.position.y = -.55 * E.easeOutBack(k, 1.1); S.tub.rotation.z = .08 * k; S.tub.rotation.x = -.06 * k;
    S.wwheels.forEach((w, i) => { const s = i % 2 ? 1 : -1; w.rotation.x = -s * .45 * k; w.position.z = s * (1.35 + .25 * k); w.position.y = R - .06 * k; w.visible = !(i === 1 && age > 0); }); }
  function wreck() { S.wagon.position.set(xAt(W(0, 'snap') + 4), 0, 2); S.wagon.rotation.set(0, 0, 0); snapState(1, 5); }
  // the free tire: rolls off the wreck, bounces over the fence (x = 12) and lands in the pool
  function runTire() { const ts = W(0, 'snap') - .05, tp = W(0, 'pool'), a = Math.max(0, E.t - ts); const w = S.freeTire || (S.freeTire = (() => { const g = wheel(1); g.userData.planet.visible = false; E.scene.add(g); K.props.push(g); return g; })());
    w.visible = true; const x0 = xAt(ts) + AX * .55, z0 = 3.6, x1 = K.POOL[0] - .5, z1 = K.POOL[2] + .4, ft = Math.max(.6, tp - ts), u = E.cl(a / ft, 0, 1);
    const hops = [[0, .28, .8], [.28, .62, 1.9], [.62, 1, 2.6]]; let y = R; hops.forEach(h => { if (u >= h[0] && u <= h[1]) { const q = (u - h[0]) / (h[1] - h[0]); y = R + h[2] * 4 * q * (1 - q); } });
    let x = E.lp(x0, x1, u), z = E.lp(z0, z1, u); if (a > ft) { const sk = E.t - tp; x = x1; z = z1; y = Math.max(-.05, .15 - sk * .5) + Math.sin(sk * 5) * .04 * Math.exp(-sk); K.splash([x1, .3, z1], sk, 1.4); }
    w.position.set(x, y, z); w.rotation.set(0, -.15 + a * .3, Math.sin(a * 3) * .1); w.userData.spin.rotation.z = -a * 6; return w.position; }
  function gearSpin(w, ang) { const Zs = 10, Zr = 36; w.userData.sun.rotation.z = ang * 3; const car = ang * 3 * Zs / (Zs + Zr); w.userData.carrier.rotation.z = car; w.userData.planets.forEach(p => p.rotation.z = -(ang * 3 - car) * Zs / 12 + car * 0); }

  const cuts = [['Boom', 'Down', 'bounces', 'Jacob'], ['This', "It's"], ['with', 'But'], ['The'], ["That's"], ['These', 'axles'], ['This'], ['Bro'], ['But'], ['But'], ['This'], ['Great']];
  const pre = () => { K.reset(); if (K.j.root.parent !== K.yardGroup) K.yardGroup.add(K.j.root); S.nb.root.visible = false; S.remote.visible = false; S.splat.visible = false; S.handleSnap = false;
    [S.mudP, S.sparks, S.exh, S.chips].forEach(p => p.pts.visible = false); S.engine.rotation.set(0, 0, 0); S.engine.position.x = -.95;
    S.wagon.rotation.set(0, 0, 0); S.tub.position.set(0, 0, 0); S.tub.rotation.set(0, 0, 0); snapState(0, -1); S.wwheels.forEach(w => { w.visible = true; w.userData.spin.rotation.z = 0; }); if (S.freeTire) S.freeTire.visible = false; };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setK(15); place(XSTOP - 3, RZ, -.5); const c = tw(0, 1.8, 0); look([c.x + 5.6, 2.2, c.z + 5.2], [c.x, 1.8, c.z], 50); },
    (E_, u, s) => { pre(); setK(15); place(0, 6, 0); look([1.5, 1.7, 13.8], [0, 1.85, 6], 50); },
    (E_, u, s) => { pre(); setK(9); place(0, 6, 0); look([3.5, 2.2, 11.5], [0, 1.6, 6], 50); },
    (E_, u, s) => { pre(); setK(3, { gearsIn: .95 }); place(0, 6, 0); const w = S.axles[0].userData.wheels[1], hc = w.localToWorld(V3(0, 0, .6)); look([hc.x + .9, 1.15, hc.z + 1.2], [hc.x - .05, .86, hc.z - .5], 48); },
    (E_, u, s) => { pre(); S.wagon.visible = true; S.wagon.position.set(0, 0, 6); const j = wagonRider('happy'); look([3.5, 2.4, 11.5], [0, 1.1, 6], 50); },
    (E_, u, s) => { pre(); const j = J(0, 6, .3, 'stand', 'happy'); faceCam(j, 1.3, .25); },
    (E_, u, s) => { pre(); setK(3); place(0, 6, 0); look([.3, 1.1, 9.4], [.1, .62, 6], 50); },
  ];
  return { setup, beats, cuts, heroShots };
})();
