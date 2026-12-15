/* Jacob builds a water slide (build format). Backyard: Jacob's yard (x < 12), the neighbor's pool (K.POOL = [19, 0, -1], water 9 x 6 m).
   Real reference (body slide, fibreglass flume): water-park slides are many gel-coated fibreglass sections, each joined to the next by
   bolted end flanges with a flush inside seam; a U-shaped open channel about 0.9 m across with ~0.6 m walls; turns are tilted up on
   the outside (banked) so the rider rides up the wall instead of flying out; a centrifugal pump (spinning impeller inside a spiral
   volute casing) takes water from the landing pool and pushes it up a pipe to the start tub at the top; the steel tower is square
   columns with a grating deck, guard rails, a steep stair and X cross bracing; speed drops end in a long, almost flat, water-filled
   exit flume (runout) that slows the rider down.
   Measurements used: flume inner radius 0.45 m + 0.15 m straight walls, sections ~2.2 m long; tower deck 2.4 x 2.4 m at 6.0 m, columns
   0.2 m square tube; stair 1.0 m wide at ~48 deg; pump ~1.0 m long with a 0.35 m volute, 0.1 m pipe; toddler slide: 1.7 m deck, 2.5 m bed.
   STAGE CHAIN (one visible change per stage):
     0 little plastic toddler slide leaned on the fence (he gets stuck halfway: friction)
     1 + garden hose clipped to the top, thin water film runs down the bed (lubrication) -> too short, he plops on the grass
     2 + steel tower with stair in Jacob's yard + fibreglass flume sections bolted at flanges, top to the pool edge (hose moved up the tower)
     3 + centrifugal pump at the pool + pipe up the tower: water runs the full flume
     4 + the turn tilts up on its outside (banked turn)
     5 + X cross bracing on the tower faces
     6 + long almost-flat exit flume trough at the bottom, running into the pool                                                    */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const R = .45, WALL = .15;
  const TWX = 5, TWZ = -9.2, DECK = 6.0;          // tower centre / deck height
  const TC = [8, -5.5], TR = 3;                     // turn centre and radius
  let M;
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 12), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const sqt = (g, a, b, w, mat) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(K.bevelBox(w, L, w, .008), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };

  function mats() {
    M = {
      gel: K.real('paint', 0x2f84bd, { dirt: .15, side: THREE.DoubleSide }), gelOut: K.real('paint', 0x2a73a6, { dirt: .3, side: THREE.DoubleSide }),
      flange: K.real('paint', 0x2a6f9e, { dirt: .3 }), steel: K.real('paint', 0x8c939a, { dirt: .3 }), galv: K.real('metal', 0xa7adb3, { dirt: .3 }),
      grate: null, conc: K.real('concrete', 0xb8b2a8, { dirt: .3 }), toy: K.real('plastic', 0x3f8d4c, { dirt: .15, side: THREE.DoubleSide }), toyB: K.real('plastic', 0xd8c8a2, { dirt: .2 }),
      hose: K.real('rubber', 0x2f7d3a, { repeat: [1, 20] }), brass: K.metal(0xc9a24a), pvc: K.real('plastic', 0xe9e6dc, { dirt: .25, repeat: [1, 8] }),
      pump: K.real('paint', 0x2d5c86, { dirt: .25 }), motor: K.real('paint', 0x3a3f45, { dirt: .25 }), red: K.real('paint', 0xb3332b, { dirt: .2 }), yellow: K.real('paint', 0xe0a923, { dirt: .3 }),
      dark: K.real('metal', 0x34383d, { dirt: .3 }), rub: K.real('rubber', 0x1d1e21),
      water: new THREE.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: .55, roughness: .05, metalness: .1, envMap: K.env, envMapIntensity: .8, depthWrite: false, side: THREE.DoubleSide }),
      glass: new THREE.MeshStandardMaterial({ color: 0xcfe8f5, transparent: true, opacity: .22, roughness: .05, metalness: .2, envMap: K.env, depthWrite: false }),
    };
    M.grate = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6, metalness: .5, envMap: K.env, envMapIntensity: .6,
      map: (() => { const t = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5c6167'; c.fillRect(0, 0, w, h); c.fillStyle = '#a7adb3'; for (let i = 0; i < w; i += 16) c.fillRect(i, 0, 4, h); for (let j = 0; j < h; j += 64) c.fillRect(0, j, w, 3); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })() });
    M.waterTex = E.canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(120,190,230,${E.R2(.1, .4)})`; c.fillRect(E.R2(0, w), E.R2(0, h), E.R2(2, 10), E.R2(10, 40)); } });
    M.waterTex.wrapS = M.waterTex.wrapT = THREE.RepeatWrapping; M.waterTex.repeat.set(1, 6); M.water.map = M.waterTex;
  }

  /* ---------- the flume path (lip centre line) ---------- */
  let PTS, CUM, NB, LEN, TURN0, TURN1, EXIT0;
  function path() {
    const p = [V3(5, 6.45, -8.0), V3(5, 6.25, -7.0)];
    for (let i = 0; i <= 12; i++) { const th = Math.PI - i / 12 * Math.PI / 2; p.push(V3(TC[0] + TR * Math.cos(th), E.lp(6.05, 5.0, i / 12), TC[1] + TR * Math.sin(th))); }
    [[10, 4.15], [11.6, 3.35], [12.6, 2.6], [13.5, 1.6], [14.3, 1.02]].forEach(q => p.push(V3(q[0], q[1], -2.5)));
    S.mainEnd = p.length;
    [[15.2, .86], [17, .74], [19, .66], [20.8, .6]].forEach(q => p.push(V3(q[0], q[1], -2.5)));
    const cv = new T.CatmullRomCurve3(p, false, 'centripetal'); PTS = cv.getSpacedPoints(420); LEN = cv.getLength();
    CUM = [0]; for (let i = 1; i < PTS.length; i++) CUM.push(CUM[i - 1] + PTS[i].distanceTo(PTS[i - 1]));
    // turn range and exit flume start (by arc length)
    const near = v => { let bi = 0, bd = 1e9; PTS.forEach((q, i) => { const d = q.distanceTo(v); if (d < bd) { bd = d; bi = i; } }); return CUM[bi]; };
    TURN0 = near(V3(TC[0] - TR, 6.05, TC[1])); TURN1 = near(V3(TC[0], 5.0, TC[1] + TR)); EXIT0 = near(V3(14.3, 1.02, -2.5));
    S.mainLen = EXIT0;
  }
  const idxAt = L => { let i = 0; while (i < CUM.length - 2 && CUM[i + 1] < L) i++; return i; };
  // frame at arc length L: point, tangent, up (banked), side (outer of the turn = right-hand side)
  function frameAt(L, bank) {
    const i = idxAt(E.cl(L, 0, CUM[CUM.length - 1])), u = E.cl((L - CUM[i]) / Math.max(1e-6, CUM[i + 1] - CUM[i]), 0, 1);
    const p = PTS[i].clone().lerp(PTS[i + 1], u), t = PTS[i + 1].clone().sub(PTS[i]).normalize();
    const side0 = V3().crossVectors(t, V3(0, 1, 0)).normalize(), up0 = V3().crossVectors(side0, t).normalize();
    const b = (bank || 0) * bankW(L), up = up0.clone().multiplyScalar(Math.cos(b)).addScaledVector(side0, -Math.sin(b)), side = V3().crossVectors(t, up).normalize();
    return { p, t, up, side };
  }
  const bankW = L => TURN0 == null ? 0 : E.ss(TURN0 - 1.2, TURN0 + .6, L) * (1 - E.ss(TURN1 - .6, TURN1 + 1.2, L));
  // U profile in (side, up): flange lip, straight wall, half circle bottom, wall, lip
  const prof = (r, wall, lip) => { const o = [[r + lip, wall], [r, wall], [r, 0]]; for (let k = 1; k < 16; k++) { const a = k / 16 * Math.PI; o.push([r * Math.cos(a), -r * Math.sin(a)]); } o.push([-r, 0], [-r, wall], [-r - lip, wall]); return o; };
  function sweep(L0, L1, P, bank, step, ff) {
    step = step || .12; const n = Math.max(2, Math.ceil((L1 - L0) / step) + 1), pos = [], uv = [], ind = [];
    for (let i = 0; i < n; i++) { const L = E.lp(L0, L1, i / (n - 1)), f = ff ? ff(L) : frameAt(L, bank);
      P.forEach((q, j) => { const v = f.p.clone().addScaledVector(f.side, q[0]).addScaledVector(f.up, q[1]); pos.push(v.x, v.y, v.z); uv.push(j / (P.length - 1), L / 2); }); }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < P.length - 1; j++) { const a = i * P.length + j, b = a + 1, c = a + P.length, d = c + 1; ind.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals(); return g;
  }

  /* ---------- flume sections (each: inner gel coat, outer shell, end flange ring, bolts) ---------- */
  const PIN = prof(R, WALL, .07), POUT = prof(R + .025, WALL, .07), PFL = prof(R + .07, WALL + .01, .1);
  function makeSection(L0, L1, bank, last) {
    const g = new T.Group(); g.userData = { L0, L1 };
    g.userData.inner = E.mesh(sweep(L0, L1, PIN, bank), M.gel, g); g.userData.outer = E.mesh(sweep(L0, L1, POUT, bank), M.gelOut, g);
    g.userData.fl = E.mesh(sweep(L1 - .05, L1, PFL, bank, .05), M.flange, g); g.userData.bolts = new T.Group(); g.add(g.userData.bolts); boltsAt(g.userData.bolts, L1 - .025, bank);
    return g;
  }
  function boltsAt(g, L, bank) { const f = frameAt(L, bank); const pos = [];
    [-.15, -.05, .2, .45, .7, .95, 1.15].forEach(k => { const a = k * Math.PI, rr = R + .1; const q = a < 0 || a > Math.PI ? [Math.sign(Math.cos(a)) * rr, WALL * .6] : [rr * Math.cos(a), -rr * Math.sin(a)];
      const v = f.p.clone().addScaledVector(f.side, q[0]).addScaledVector(f.up, q[1]); pos.push([v.x, v.y, v.z]); });
    K.bolts(g, pos, .018); }
  function flume() {
    const g = S.flume = K.prop(new T.Group()); S.secs = [];
    const cut = []; for (let L = 0; L < S.mainLen - .3; L += 2.2) cut.push(L); cut.push(S.mainLen);
    for (let i = 0; i < cut.length - 1; i++) { const s = makeSection(cut[i], cut[i + 1], 0); s.userData.turn = cut[i + 1] > TURN0 - 1.3 && cut[i] < TURN1 + 1.3; g.add(s); S.secs.push(s); }
    S.bank = 0;
    // water film (drawn up to the flow front)
    const PW = []; for (let k = 3; k <= 13; k++) { const a = k / 16 * Math.PI; PW.push([(R - .015) * Math.cos(a), -(R - .015) * Math.sin(a)]); }
    S.PW = PW; S.wat = E.mesh(sweep(0, S.mainLen, PW, 0, .1), M.water, g); S.wat.castShadow = false; S.watN = S.wat.geometry.index.count;
    // supports: round steel posts with saddle brackets
    S.sup = new T.Group(); g.add(S.sup);
    [3.2, 5.6, 8.2, 10.4, 12.6, 14.4].forEach(L => { const f = frameAt(L, 0), b = f.p.clone().addScaledVector(f.up, -R - .03); if (b.y < .4) return;
      tube(S.sup, [b.x, 0, b.z], [b.x, b.y - .05, b.z], .07, M.steel, 16); box(S.sup, .3, .05, .3, .01, M.dark, b.x, .025, b.z); box(S.sup, .9, .06, .14, .01, M.steel, b.x, b.y - .06, b.z).quaternion.setFromUnitVectors(V3(1, 0, 0), f.side.clone().setY(0).normalize());
      box(S.sup, .5, .2, .5, .02, M.conc, b.x, -.05, b.z); });
    // start tub with grab bar at the top
    const st = frameAt(.1, 0); tube(g, [st.p.x - .55, st.p.y + 1.0, st.p.z], [st.p.x + .55, st.p.y + 1.0, st.p.z], .025, M.galv); [-1, 1].forEach(s => tube(g, [st.p.x + s * .55, st.p.y + 1.0, st.p.z], [st.p.x + s * .55, st.p.y + .1, st.p.z], .025, M.galv));
    const sg = K.decal('FEET FIRST - LIE ON BACK', .9, .14, '#f3efe4', '#1b1d22'); sg.position.set(st.p.x, st.p.y + 1.25, st.p.z); g.add(sg);
  }
  function rebank(b) { if (Math.abs(b - S.bank) < .004) return; S.bank = b;
    S.secs.forEach(s => { if (!s.userData.turn) return; const d = s.userData; [d.inner, d.outer, d.fl].forEach(m => m.geometry.dispose());
      d.inner.geometry = sweep(d.L0, d.L1, PIN, b); d.outer.geometry = sweep(d.L0, d.L1, POUT, b); d.fl.geometry = sweep(d.L1 - .05, d.L1, PFL, b, .05);
      d.bolts.clear(); boltsAt(d.bolts, d.L1 - .025, b); });
    S.wat.geometry.dispose(); S.wat.geometry = sweep(0, S.mainLen, S.PW, b, .1); }
  function exitFlume() {
    const g = S.exit = K.prop(new T.Group());
    const a = S.mainLen, b = CUM[CUM.length - 1];
    for (let L = a; L < b - .2; L += 2.2) { const s = makeSection(L, Math.min(b, L + 2.2), 0); g.add(s); }
    const PW = []; for (let k = 1; k <= 15; k++) { const a2 = k / 16 * Math.PI; PW.push([(R - .01) * Math.cos(a2), -(R - .01) * Math.sin(a2) * .55 - R * .3]); }
    S.exW = E.mesh(sweep(a, b, PW, 0, .2), M.water, g); S.exW.castShadow = false;
    const lb = K.decal('EXIT FLUME', .5, .08, '#2a6f9e', '#ffffff'); const f = frameAt(a + 2, 0); lb.position.copy(f.p.clone().addScaledVector(f.side, R + .04).addScaledVector(f.up, -.1)); lb.rotation.y = -Math.PI / 2 + Math.PI; g.add(lb);
  }

  /* ---------- steel tower, stair, guard rails, cross bracing ---------- */
  function tower() {
    const g = S.tower = K.prop(new T.Group()); g.position.set(TWX, 0, TWZ); const h = 1.2;
    const C = [[-h, -h], [h, -h], [-h, h], [h, h]];
    C.forEach(c => { sqt(g, [c[0], 0, c[1]], [c[0], DECK + 1.1, c[1]], .2, M.steel); box(g, .45, .03, .45, .005, M.dark, c[0], .02, c[1]); box(g, .7, .25, .7, .02, M.conc, c[0], -.08, c[1]);
      K.bolts(g, [[c[0] - .16, .05, c[1] - .16], [c[0] + .16, .05, c[1] - .16], [c[0] - .16, .05, c[1] + .16], [c[0] + .16, .05, c[1] + .16]], .02); });
    [[-h, -h, h, -h], [-h, h, h, h], [-h, -h, -h, h], [h, -h, h, h]].forEach(q => { [3.0, DECK - .1].forEach(y => sqt(g, [q[0], y, q[1]], [q[2], y, q[3]], .14, M.steel)); });
    E.mesh(new T.BoxGeometry(2.5, .04, 2.5), M.grate, g, 0, DECK, 0);
    // guard rails (top + mid rail + toe board), openings at the flume (+z) and the stair (-x)
    const rail = (a, b) => { [1.1, .55].forEach(y => tube(g, [a[0], DECK + y, a[1]], [b[0], DECK + y, b[1]], .025, M.yellow)); };
    rail([-h, -h], [h, -h]); rail([h, -h], [h, h]); rail([-h, h], [-.55, h]); rail([.55, h], [h, h]); rail([-h, -h], [-h, -.55]); rail([-h, .55], [-h, h]);
    [[-h, -h, h, -h], [h, -h, h, h]].forEach(q => { const m = box(g, Math.abs(q[2] - q[0]) + .1 || .03, .12, Math.abs(q[3] - q[1]) + .1 || .03, .005, M.yellow, (q[0] + q[2]) / 2, DECK + .08, (q[1] + q[3]) / 2); });
    // stair down the -x side: stringers, treads, handrails
    const sx0 = -h, sy0 = DECK, run = 5.4; S.stair = { x0: TWX + sx0, x1: TWX + sx0 - run, z: TWZ };
    [-.5, .5].forEach(z => { sqt(g, [sx0, sy0, z], [sx0 - run, 0, z], .08, M.steel); tube(g, [sx0, sy0 + 1.0, z * 1.05], [sx0 - run, 1.0, z * 1.05], .022, M.yellow); for (let k = 0; k <= 4; k++) { const u = k / 4; tube(g, [sx0 - run * u, sy0 * (1 - u), z * 1.05], [sx0 - run * u, sy0 * (1 - u) + 1.0, z * 1.05], .02, M.yellow); } });
    for (let k = 1; k < 24; k++) { const u = k / 24; E.mesh(new T.BoxGeometry(.26, .03, 1.0), M.grate, g, sx0 - run * u, sy0 * (1 - u), 0); }
    const sg = K.decal('MAX 1 RIDER', .6, .12, '#e0a923', '#1b1d22'); sg.position.set(0, DECK + .8, -h - .02); sg.rotation.y = Math.PI; g.add(sg);
    // X cross bracing (stage 5): two tiers on all four faces, with gusset plates and bolts
    const br = S.brace = new T.Group(); g.add(br); S.braces = [];
    [[-h, -h, h, -h, 0], [-h, h, h, h, 0], [-h, -h, -h, h, 1], [h, -h, h, h, 1]].forEach(q => [[.3, 2.9], [3.1, DECK - .2]].forEach(yy => {
      const o = q[4] ? [q[0] + Math.sign(q[0]) * .02, 0] : [0, q[1] + Math.sign(q[1]) * .02];
      [[[q[0], yy[0], q[1]], [q[2], yy[1], q[3]]], [[q[2], yy[0], q[3]], [q[0], yy[1], q[1]]]].forEach(ab => { const a = [ab[0][0] + o[0], ab[0][1], ab[0][2] + o[1]], b = [ab[1][0] + o[0], ab[1][1], ab[1][2] + o[1]];
        const m = new T.Group(); m.position.set(...a); br.add(m); const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize());
        E.mesh(new T.BoxGeometry(.07, L, .07), M.galv, m, 0, L / 2, 0); [0, L].forEach(y => { E.mesh(new T.BoxGeometry(.2, .18, .02), M.galv, m, 0, y, 0); K.bolts(m, [[-.05, y, .02], [.05, y, .02]], .016); }); S.braces.push(m); }); }));
  }
  function setTower(st, o) { o = o || {}; S.tower.visible = st >= 2; S.brace.visible = st >= 5; S.tower.rotation.set(o.swayX || 0, 0, o.swayZ || 0); S.flume.rotation.set(0, 0, 0); }

  /* ---------- toddler slide on the fence, garden hose ---------- */
  function toddler() {
    const g = S.tod = K.prop(new T.Group()); g.position.set(12, 0, 5.5);
    // ladder side (Jacob's yard): two moulded rails, four steps; deck spanning the fence top
    [-.3, .3].forEach(z => { const m = box(g, .09, 2.0, .07, .02, M.toyB, -.55, .86, z); m.rotation.z = -.45; });
    for (let k = 0; k < 4; k++) { const y = .3 + k * .38, x = -.95 + k * .18; box(g, .2, .05, .6, .015, M.toyB, x, y, 0); }
    box(g, .62, .08, .72, .03, M.toyB, .02, 1.74, 0); [-.34, .34].forEach(z => box(g, .62, .35, .05, .02, M.toyB, .02, 1.92, z));
    // slide bed: a moulded channel from the deck down into the neighbor's yard
    const p0 = V3(.32, 1.8, 0), p1 = V3(2.4, .18, 0), d = p1.clone().sub(p0), L = d.length(); S.todBed = { p0: p0.clone().add(g.position), p1: p1.clone().add(g.position) };
    const bed = new T.Group(); bed.position.copy(p0); bed.rotation.z = Math.atan2(d.y, d.x); g.add(bed);
    const tp = prof(.24, .1, .05), sideV = V3(0, 0, -1), upV = V3(-d.y, d.x, 0).normalize(), tv = d.clone().normalize(), ff = Lx => ({ p: tv.clone().multiplyScalar(Lx), t: tv, up: upV, side: sideV });
    const bg = sweep(0, L, tp, 0, .1, ff); const bm = E.mesh(bg, M.toy, g, 0, 0, 0); bm.position.copy(p0); bed.visible = false;
    const tp2 = prof(.26, .1, .05); E.mesh(sweep(0, L, tp2, 0, .1, Lx => ({ p: tv.clone().multiplyScalar(Lx).addScaledVector(upV, -.025), t: tv, up: upV, side: sideV })), M.toy, g, 0, 0, 0).position.copy(p0);
    const lip = box(g, .35, .06, .56, .02, M.toy, 2.5, .12, 0);
    [[.9, -.32], [.9, .32]].forEach(q => box(g, .06, 1.3, .06, .01, M.toyB, q[0], .65, q[1]));
    S.hose = E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V3(-14, .03, -16.1), V3(-8, .03, -8), V3(2, .03, 3), V3(10.6, .03, 5.2), V3(11.5, .9, 5.2), V3(12.0, 1.95, 5.3), V3(12.3, 1.9, 5.5)]), 120, .016, 8), M.hose, K.yardGroup, 0, 0, 0);
    S.nozzle = E.mesh(new T.CylinderGeometry(.03, .025, .16, 14), M.brass, K.yardGroup, 12.38, 1.9, 5.5); S.nozzle.rotation.z = Math.PI / 2;
    S.hose2 = E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V3(-14, .03, -16.1), V3(-6, .03, -12), V3(TWX - 1.3, .03, TWZ + .7), V3(TWX - 1.25, DECK + .05, TWZ + .7), V3(TWX - .3, DECK + .4, -8.3), V3(TWX, DECK + .55, -8.05)]), 120, .016, 8), M.hose, K.yardGroup, 0, 0, 0);
  }

  /* ---------- centrifugal pump at the pool + pipe up the tower ---------- */
  function pump() {
    const g = S.pump = K.prop(new T.Group()); g.position.set(13.3, 0, -5.6);
    box(g, 1.4, .15, .8, .02, M.conc, 0, .075, 0); box(g, 1.2, .06, .5, .01, M.dark, 0, .18, 0);
    const mo = new T.Group(); mo.position.set(-.25, .45, 0); g.add(mo);                                     // TEFC motor with cooling fins
    E.mesh(new T.CylinderGeometry(.2, .2, .55, 32), M.motor, mo, 0, 0, 0).rotation.z = Math.PI / 2;
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const f = E.mesh(new T.BoxGeometry(.5, .03, .012), M.motor, mo, 0, Math.cos(a) * .2, Math.sin(a) * .2); f.rotation.x = a; }
    E.mesh(new T.CylinderGeometry(.21, .21, .08, 32), M.dark, mo, -.3, 0, 0).rotation.z = Math.PI / 2; box(mo, .18, .12, .14, .02, M.dark, 0, .25, 0);
    const lb = K.decal('5 HP', .14, .06, '#3a3f45', '#ffffff'); lb.position.set(.02, .25, .072); mo.add(lb);
    [-.2, .15].forEach(x => box(g, .08, .22, .36, .01, M.dark, x - .25, .3, 0));
    // volute casing (spiral), impeller visible through a clear inspection cover, suction and discharge
    const vo = S.volute = new T.Group(); vo.position.set(.3, .45, 0); g.add(vo);
    const sp = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = .17 + .07 * i / 40; sp.push([Math.cos(a) * r, Math.sin(a) * r]); }
    const vs = new T.Shape(); vs.moveTo(sp[0][0], sp[0][1]); sp.forEach(q => vs.lineTo(q[0], q[1])); vs.lineTo(.25, .02);
    const vg = new T.ExtrudeGeometry(vs, { depth: .16, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 3 }); vg.translate(0, 0, -.08); vg.rotateY(Math.PI / 2);
    E.mesh(vg, M.pump, vo, 0, 0, 0);
    const cover = E.mesh(new T.CylinderGeometry(.19, .19, .02, 40), M.glass, vo, .11, 0, 0); cover.rotation.z = Math.PI / 2; cover.castShadow = false;
    const imp = S.imp = new T.Group(); imp.position.set(.09, 0, 0); vo.add(imp);
    E.mesh(new T.CylinderGeometry(.16, .16, .015, 40), K.real('metal', 0xb08a4a), imp, -.03, 0, 0).rotation.z = Math.PI / 2;
    for (let i = 0; i < 6; i++) { const v = new T.Group(); v.rotation.x = i / 6 * Math.PI * 2; imp.add(v); const b = E.mesh(new T.BoxGeometry(.04, .012, .13), K.real('metal', 0xc79a52), v, 0, 0, .085); b.rotation.x = .5; }
    E.mesh(new T.CylinderGeometry(.04, .04, .05, 20), M.dark, imp, 0, 0, 0).rotation.z = Math.PI / 2;
    tube(g, [.48, .45, 0], [.75, .45, 0], .06, M.pvc); tube(g, [.75, .45, 0], [1.6, .2, 1.6], .06, M.pvc); E.mesh(new T.CylinderGeometry(.09, .09, .06, 20), M.dark, g, .5, .45, 0).rotation.z = Math.PI / 2; // suction pipe into the pool
    tube(g, [.3, .67, 0], [.3, .9, 0], .05, M.pvc); E.mesh(new T.CylinderGeometry(.08, .08, .05, 20), M.dark, g, .3, .7, 0);
    E.mesh(new T.CylinderGeometry(.05, .05, .08, 16), M.red, g, .3, .92, .0).rotation.x = Math.PI / 2;  // valve wheel hub
    E.mesh(new T.TorusGeometry(.09, .012, 8, 24), M.red, g, .3, .92, .05);
    const sw = box(g, .2, .3, .12, .02, K.real('paint', 0x8a9097, { dirt: .3 }), -.62, .7, -.25); S.swPt = V3(13.3 - .62, .72, -5.6 - .18);
    E.mesh(new T.CylinderGeometry(.025, .025, .03, 16), E.std(0x22cc44, { emissive: 0x22cc44, emissiveIntensity: .5 }), g, -.62, .75, -.18).rotation.x = Math.PI / 2; tube(g, [-.62, .55, -.25], [-.62, .15, -.25], .02, M.dark);
    // discharge pipe: across the lawn, over the fence, along the ground to the tower, up a column, into the start tub
    const pp = [V3(13.6, .9, -5.6), V3(13.6, .25, -5.6), V3(12.3, .25, -5.6), V3(12.3, 1.95, -5.6), V3(11.7, 1.95, -5.6), V3(11.7, .1, -5.6), V3(TWX + 1.4, .1, -5.6), V3(TWX + 1.4, .1, TWZ + 1.4), V3(TWX + 1.4, DECK + .6, TWZ + 1.4), V3(TWX + .35, DECK + .6, -8.05)];
    S.pipeSegs = []; let acc = 0; for (let i = 0; i < pp.length - 1; i++) { const L = pp[i].distanceTo(pp[i + 1]); S.pipeSegs.push({ a: pp[i], b: pp[i + 1], L0: acc, L }); acc += L; }
    S.pipeLen = acc; S.pipeM = S.pipeSegs.map(sgm => { const m = E.mesh(new T.CylinderGeometry(.055, .055, 1, 14), M.pvc, K.yardGroup, 0, 0, 0); return m; });
    S.pipeClamps = []; for (let i = 1; i < 6; i++) { const y = i * 1.1; S.pipeClamps.push(E.mesh(new T.TorusGeometry(.07, .015, 6, 16), M.dark, K.yardGroup, TWX + 1.4, y, TWZ + 1.4)); S.pipeClamps[i - 1].rotation.x = Math.PI / 2; }
  }
  function setPipe(k) { const L = S.pipeLen * k; S.pipeSegs.forEach((s, i) => { const m = S.pipeM[i], l = E.cl(L - s.L0, 0, s.L); m.visible = l > .02; if (!m.visible) return;
      const b = s.a.clone().lerp(s.b, l / s.L), v = b.clone().sub(s.a); m.position.copy(s.a).add(b).multiplyScalar(.5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); });
    S.pipeClamps.forEach(c => c.visible = k > .7); }

  /* ---------- riders and effects ---------- */
  function build() {
    mats(); path(); flume(); exitFlume(); tower(); toddler(); pump();
    // move the small tree near the tower out of the way
    K.yardGroup.children.forEach(c => { if (c.isGroup && Math.abs(c.position.x - 9) < .1 && Math.abs(c.position.z + 9) < .1) c.position.set(9.5, 0, 10.5); });
    S.r = K.makeJacob(); K.yardGroup.add(S.r.root); S.r.root.visible = false;
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.spray = Pp(400, { color: 0xe9f8ff, size: .07, opacity: .9 }); S.drip = Pp(120, { color: 0xd8f2ff, size: .05, opacity: .9 });
    S.rip = Pp(300, { color: 0xffffff, size: .12, opacity: .7 });
  }
  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }

  // st: 0 toddler, 1 + hose, 2 + tower/flume, 3 + pump, 4 banked, 5 braced, 6 exit flume
  function setL(st, o) {
    o = o || {}; S.tod.visible = st <= 1 || o.tod; S.hose.visible = S.nozzle.visible = st === 1; S.hose2.visible = st === 2 || (st >= 3 && o.hose2);
    S.flume.visible = st >= 2; setTower(st, o); S.pump.visible = st >= 3; setPipe(st >= 3 ? (o.pipe == null ? 1 : o.pipe) : 0); S.exit.visible = st >= 6;
    rebank(st >= 4 ? (o.bank == null ? .62 : o.bank) : (o.bank || 0));
    const flow = o.flow == null ? (st >= 3 ? S.mainLen : st === 2 ? 2.0 : 0) : o.flow; const ni = Math.floor(E.cl(flow / S.mainLen, 0, 1) * S.watN / 6) * 6;
    S.wat.visible = st >= 2 && ni > 0; S.wat.geometry.setDrawRange(0, ni); M.waterTex.offset.y = -E.t * (st >= 3 ? 3 : .4);
    S.imp.rotation.x = st >= 3 ? -E.t * (o.spin == null ? 30 : o.spin) : 0;
  }
  // Jacob riding the flume at arc length L (sit pose, legs forward along the channel)
  const qT = new THREE.Quaternion(), mT = new THREE.Matrix4();
  function rideAt(L, face, bank, lean) {
    const f = frameAt(L, bank), r = S.r; r.root.visible = true; const up = f.up.clone().lerp(V3(0, 1, 0), lean || 0).normalize(), x = V3().crossVectors(up, f.t).normalize(), z = V3().crossVectors(x, up);
    mT.makeBasis(x, up, z); r.root.quaternion.setFromRotationMatrix(mT); r.root.position.copy(f.p).addScaledVector(f.up, -R + .02).addScaledVector(up, -.46).addScaledVector(f.t, -.35);
    r.pose('sit', E.t); r.lL.kn.rotation.x = .12; r.lR.kn.rotation.x = .18; r.lL.hp.rotation.x = r.lR.hp.rotation.x = -1.45; r.face(face || 'happy', E.t); return f;
  }
  // toddler slide rider: k 0..1 down the bed
  function todAt(k, face) { const b = S.todBed, p = b.p0.clone().lerp(b.p1, k), d = b.p1.clone().sub(b.p0).normalize(), r = S.r; r.root.visible = true;
    const up = V3(-d.y, d.x, 0).normalize(), x = V3().crossVectors(up, d).normalize(), z = V3().crossVectors(x, up); mT.makeBasis(x, up, z); r.root.quaternion.setFromRotationMatrix(mT);
    r.root.position.copy(p).addScaledVector(up, -.4).addScaledVector(d, -.35); r.pose('sit', E.t); r.lL.kn.rotation.x = .12; r.lR.kn.rotation.x = .18; r.lL.hp.rotation.x = r.lR.hp.rotation.x = -1.45; r.face(face || 'happy', E.t); return r; }
  function sprayAt(p, dir, k, spread) { S.spray.pts.visible = k > 0; if (!k) return; S.spray.set(q => { const ph = (q[0] + E.t * 1.6) % 1, a = q[1] * 6.283; return [p.x + dir.x * ph * 1.2 * k + Math.cos(a) * ph * (spread || .15), p.y + dir.y * ph * k - 2.5 * ph * ph * .4, p.z + dir.z * ph * 1.2 * k + Math.sin(a) * ph * (spread || .15)]; }); }
  function ripples(c, age, n) { S.rip.pts.visible = age > 0 && age < 3; if (!S.rip.pts.visible) return; S.rip.set((q, i) => { const k = i % (n || 1), a = q[0] * 6.283, rr = (age - k * .25) * 1.4 * (.6 + q[1] * .4); return [c[k][0] + Math.cos(a) * Math.max(0, rr), .34, c[k][1] + Math.sin(a) * Math.max(0, rr)]; }); }
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const camRide = (f, back, upv, side, fov) => { const c = f.p.clone().addScaledVector(f.t, -back).addScaledVector(V3(0, 1, 0), upv).addScaledVector(f.side, side || 0); E.look(c.x, c.y, c.z, f.p.x, f.p.y - .2, f.p.z, fov || 55); };
  const at = (bi, w, n) => E.t - W(bi, w, n);
  // ride profile: arc length vs seconds with acceleration (approximate real slide: ~0.25 g along the drop)
  const rideL = (d, v0, a, Lmax) => Math.min(Lmax, v0 * d + .5 * a * d * d);

  const beats = [
    [ // 0 Your friend Jacob wants to slide into your neighbor's pool.
      (E, u, s) => { setL(0, { tod: false }); S.tod.visible = false; const j = K.jacob(10.4, 3.6, Math.PI / 2, 'stand', 'happy', E.t); j.act('point', at(0, 'pool'), { dir: [.15, .1, 1] });
        mv([7.4, 3.0, 9.0], [7.8, 3.1, 8.6], [12.0, 1.0, 3.0], [12.6, 1.0, 2.6], E.smooth(u), 50); },
      // He leans a little plastic slide on the fence. Boom, he has a water slide.
      (E, u, s) => { setL(0); const k = E.easeOutBack(E.cl((E.t - W(0, 'leans')) / 1.4, 0, 1), 1.2); S.tod.position.set(12 - (1 - k) * .9, (1 - k) * -.15, 5.5); S.tod.rotation.z = (1 - k) * .25;
        const j = K.jacob(10.35, 5.5, Math.PI / 2, 'stand', E.t < W(0, 'Boom') ? 'focus' : 'proud', E.t);
        if (E.t < W(0, 'Boom') - .3) { S.tod.updateMatrixWorld(true); j.act('push', E.t - W(0, 'leans') - .2, { at: [S.tod.localToWorld(V3(-.72, 1.0, -.3)), S.tod.localToWorld(V3(-.72, 1.0, .3))], strain: .5 }); }
        else j.act('present', at(0, 'Boom'), { dir: [.4, .25, .9] });
        if (k > .95 && k < 1.05) E.shake = .03; mv([16.8, 2.7, 9.8], [16.4, 2.6, 9.5], [12.2, 1.1, 5.2], [12.3, 1.1, 5.2], E.smooth(u), 50); },
      // He sits down... and gets stuck halfway.
      (E, u, s) => { setL(0); const t0 = W(0, 'sits') + .2, d = Math.max(0, E.t - t0), k = Math.min(.48, .5 * .9 * d * d * (1 - Math.min(1, d / 2.2) * .4));
        const st = d > .9; const r = todAt(k, st ? 'shock' : 'happy'); if (st) { r.spine.rotation.x += Math.sin(E.t * 9) * .08; r.root.position.x += Math.sin(E.t * 9) * .01; }
        mv([15.8, 2.4, 8.8], [15.6, 2.3, 8.5], [12.9, 1.1, 5.4], [12.9, 1.05, 5.4], E.smooth(u), 48); },
      // Jacob. Come on, bro.
      (E, u, s) => { setL(0); const r = todAt(.48, 'tired'); r.act('facepalm', at(0, 'Come'), { side: 'R' }); const h = r.head.getWorldPosition(V3());
        E.look(h.x + .4, h.y + .15, h.z + 1.6, h.x + .05, h.y - .05, h.z, 40); }
    ],
    [ // 1 So he clips a garden hose to the top.
      (E, u, s) => { setL(1); const j = K.jacob(11.35, 5.15, Math.PI / 2 + .3, 'stand', 'focus', E.t, .4); S.tod.updateMatrixWorld(true);
        const tc = W(1, 'clips') + .4, k = E.cl((E.t - tc + .6) / .6, 0, 1); S.nozzle.position.set(12.38, 1.9 + (1 - E.easeOutBack(k)) * .25, 5.5);
        if (E.t > tc - 1 && E.t < tc + 1.6) j.reach('R', V3(12.3, 1.92, 5.5), { w: E.cl(1 - Math.abs(E.t - tc) / 1, 0, 1), hand: 'grip', palm: [0, -1, 0] });
        if (E.t > tc + .5) sprayAt(V3(12.45, 1.88, 5.5), V3(.9, -.6, 0), .6, .06);
        mv([9.6, 2.6, 8.4], [9.8, 2.5, 8.0], [12.1, 1.6, 5.4], [12.2, 1.6, 5.4], E.smooth(u), 46); },
      // The water makes a thin slippery film.
      (E, u, s) => { setL(1); const b = S.todBed; sprayAt(V3(12.45, 1.88, 5.5), V3(.9, -.6, 0), 1, .08); S.drip.pts.visible = true;
        S.drip.set(q => { const ph = (q[0] + E.t * .9) % 1, p = b.p0.clone().lerp(b.p1, ph); return [p.x + .3, p.y - .02, p.z + (q[1] - .5) * .32]; });
        K.jacob(11.0, 3.2, .8, 'stand', 'happy', E.t).act('point', at(1, 'water'), { dir: [.4, .1, .9] });
        mv([15.4, 2.6, 9.4], [15.1, 2.5, 9.1], [12.9, .9, 5.3], [13.0, .9, 5.3], E.smooth(u), 48); },
      // This is lubrication.
      (E, u, s) => { setL(1); const b = S.todBed; S.drip.pts.visible = true; sprayAt(V3(12.45, 1.88, 5.5), V3(.9, -.6, 0), 1, .08);
        S.drip.set(q => { const ph = (q[0] + E.t * .9) % 1, p = b.p0.clone().lerp(b.p1, ph); return [p.x + .3, p.y - .02, p.z + (q[1] - .5) * .3]; });
        const m = b.p0.clone().lerp(b.p1, .5); mv([m.x + 1.6, m.y + 1.3, m.z + 2.0], [m.x + 1.45, m.y + 1.2, m.z + 1.85], [m.x, m.y - .05, m.z], [m.x + .1, m.y - .05, m.z], E.smooth(u), 44); }
    ],
    [ // 2 But the slide is so short, he just plops onto the grass.
      (E, u, s) => { setL(1); sprayAt(V3(12.45, 1.88, 5.5), V3(.9, -.6, 0), 1, .08); const t0 = W(2, 'short') - .2, d = Math.max(0, E.t - t0), tEnd = .85;
        if (d < tEnd) { todAt(E.cl(.5 * 2.8 * d * d / (tEnd * tEnd * 1.4) , 0, 1), 'happy'); }
        else { const e = d - tEnd, x = 14.6 + Math.min(1.0, e * 2.6), y = Math.max(0, .45 - 4.9 * e * e + .8 * e); const j = K.jacob(x, 5.5, Math.PI / 2, e < .35 ? 'fall' : 'sit', e < .35 ? 'shock' : 'tired', E.t, y * (e < .35 ? 1 : 0));
          if (e >= .35) { j.lL.kn.rotation.x = .2; j.lR.kn.rotation.x = .3; j.root.position.y = .0; } if (e > .3 && e < .5) E.shake = .06; if (e > .3) K.dust(V3(15.2, 0, 5.5), 1 - (e - .3) * .5, E.t); }
        mv([12.6, 1.9, 10.6], [12.9, 1.8, 10.2], [14.0, .8, 5.5], [14.5, .6, 5.5], E.smooth(u), 50); },
      // That's an L.
      (E, u, s) => { setL(1); const j = K.jacob(15.6, 5.5, -.4, 'sit', 'tired', E.t); j.lL.kn.rotation.x = .2; j.lR.kn.rotation.x = .3; j.act('shrug', at(2, 'L') + .1);
        const h = j.head.getWorldPosition(V3()); E.look(h.x - .5, h.y + .2, h.z + 2.0, h.x, h.y - .15, h.z, 42); }
    ],
    [ // 3 So he builds a steel tower and bolts long fiberglass channels together,
      (E, u, s) => { setL(2, { flow: 0 }); S.secs.forEach(sc => sc.visible = false); S.wat.visible = false; S.sup.visible = false; S.hose2.visible = false;
        const k = E.easeOutBack(E.cl((E.t - W(3, 'tower') + .3) / 1.6, 0, 1), 1.1); S.tower.scale.set(1, Math.max(.02, k), 1); if (k > .97 && k < 1.04) { E.shake = .05; K.dust(V3(TWX, 0, TWZ), .8, E.t); }
        const j = K.jacob(TWX + 2.6, TWZ + 3.4, -2.4, 'stand', 'focus', E.t); j.act('hammer', ((E.t - W(3, 'builds')) % .55) - .3, { at: V3(TWX + 1.5, .6, TWZ + 1.45) });
        mv([TWX + 9, 4.0, TWZ + 13], [TWX + 8.4, 4.4, TWZ + 12.4], [TWX, 3.0, TWZ], [TWX, 3.4, TWZ], E.smooth(u), 54); },
      // all the way to the pool.
      (E, u, s) => { setL(2, { flow: 0 }); S.wat.visible = false; S.hose2.visible = false; const t0 = W(3, 'fiberglass') - .1;
        S.secs.forEach((sc, i) => { const k = E.easeOutBack(E.cl((E.t - t0 - i * .32) / .55, 0, 1), 1.0); sc.visible = k > 0; sc.position.y = (1 - k) * 2.2; });
        S.sup.visible = E.t > t0 + 1.2; const j = K.jacob(9.0, 1.6, -2.6, 'stand', 'happy', E.t); j.act('point', ((E.t - t0) % 1.3) - .4, { dir: [.2, .55, .8] });
        mv([4.0, 7.5, 9.5], [4.6, 7.2, 9.0], [9.2, 3.6, -4.0], [9.6, 3.4, -4.0], E.smooth(u), 58); },
      // This is a flume.
      (E, u, s) => { setL(2, { flow: 0 }); S.wat.visible = false; const f = frameAt(11.4, 0), p = f.p;
        const fl = frameAt(S.secs[5].userData.L1, 0).p; const j = K.jacob(fl.x - .15, fl.z + .95, Math.PI, 'stand', 'focus', E.t); j.act('hammer', ((E.t - W(3, 'This')) % .6) - .3, { at: fl.clone().add(V3(0, -.35, .5)) });
        mv([fl.x + 2.2, fl.y + .9, fl.z + 3.4], [fl.x + 2.0, fl.y + .85, fl.z + 3.2], [fl.x - .2, fl.y - .2, fl.z + .3], [fl.x - .1, fl.y - .2, fl.z + .3], E.smooth(u), 46); }
    ],
    [ // 4 But up there, the hose only dribbles,
      (E, u, s) => { setL(2, { flow: 1.2 + s * .4 }); const st = frameAt(.2, 0).p; S.drip.pts.visible = true; S.drip.set(q => { const ph = (q[0] + E.t * .7) % 1; return [TWX + (q[1] - .5) * .02, DECK + .5 - ph * .35, -8.05 + q[2] * .05]; });
        const j = K.jacob(TWX - .1, TWZ + .5, 0, 'stand', 'calm', E.t, DECK + .02); j.act('point', at(4, 'dribbles'), { dir: [.2, -.3, .95] });
        mv([TWX + 2.8, DECK + 1.9, -5.2], [TWX + 2.5, DECK + 1.8, -5.5], [TWX, DECK + .5, -8.2], [TWX, DECK + .4, -8.0], E.smooth(u), 48); },
      // and he squeaks to a stop. Bro thought he cooked.
      (E, u, s) => { setL(2, { flow: 2.0 }); const d = Math.max(0, E.t - W(4, 'and') + .4), L = Math.min(4.2, 1.0 + 2.2 * d - .26 * d * d), stop = d > 4;
        const f = rideAt(Math.min(L, 1.0 + 2.2 * 4.2 - .26 * 17.6), E.t > W(4, 'Bro') - .2 ? 'tired' : 'calm'); S.r.spine.rotation.x += E.t > W(4, 'stop') ? Math.sin(E.t * 10) * .05 : 0;
        const h = S.r.head.getWorldPosition(V3()); E.look(h.x + 1.5, h.y + .5, h.z + 1.4, h.x, h.y - .3, h.z, 46); }
    ],
    [ // 5 So he puts a pump by the pool.
      (E, u, s) => { setL(3, { pipe: E.cl((E.t - W(5, 'pool') + .2) / 2.4, 0, 1), flow: 0, hose2: true, spin: 0 }); const k = E.easeOutBack(E.cl((E.t - W(5, 'pump') + .2) / .8, 0, 1)); S.pump.position.y = (1 - k) * 1.6;
        if (k > .96 && k < 1.04) { E.shake = .05; K.dust(V3(13.3, 0, -5.6), .6, E.t); } const j = K.jacob(14.3, -6.9, -.9, 'stand', 'focus', E.t); j.act('present', at(5, 'pool'), { dir: [-.5, -.1, .85] });
        mv([16.4, 2.4, -1.2], [16.0, 2.2, -1.6], [13.2, .5, -5.6], [13.0, .5, -5.6], E.smooth(u), 50); },
      // A spinning wheel inside flings water up a pipe to the top.
      (E, u, s) => { const on = E.t > W(5, 'spinning') + .1; setL(3, { pipe: 1, flow: on ? Math.min(S.mainLen, (E.t - W(5, 'spinning')) * 3) : 0, spin: on ? Math.min(30, (E.t - W(5, 'spinning')) * 25) : 0 });
        const j = K.jacob(12.5, -6.9, Math.PI / 2 + .5, 'stand', 'focus', E.t); j.reach('R', S.swPt, { w: E.cl(1 - Math.abs(E.t - W(5, 'spinning') - .1) * 1.5, 0, 1), hand: 'point', thumb: [0, 1, 0] });
        const vo = S.volute.getWorldPosition(V3()); mv([vo.x + 1.25, vo.y + .7, vo.z + 1.5], [vo.x + 1.1, vo.y + .6, vo.z + 1.35], [vo.x - .1, vo.y, vo.z], [vo.x - .1, vo.y, vo.z], E.smooth(u), 44);
        if (on) sprayAt(V3(vo.x - .15, vo.y + .5, vo.z), V3(0, .2, 0), .0001, .01); },
      // This is a centrifugal pump.
      (E, u, s) => { setL(3, { pipe: 1 }); const st = frameAt(.6, 0).p; sprayAt(V3(TWX + .35, DECK + .55, -8.0), V3(-.1, -.4, .3), .8, .06);
        const j = K.jacob(14.0, -7.4, -.6, 'stand', 'proud', E.t); j.act('thumbsUp', at(5, 'This') + .3);
        mv([20, 7.5, 9.5], [19.2, 7.6, 9.0], [9.5, 3.0, -4.5], [9.2, 3.0, -4.5], E.smooth(u), 56); }
    ],
    [ // 6 But on the first turn, he flies right over the edge.
      (E, u, s) => { setL(3); const t0 = W(6, 'But') - .1, d = Math.max(0, E.t - t0), L = rideL(d, 1.5, 2.6, 99), Lfly = TURN0 + (TURN1 - TURN0) * .45;
        if (L < Lfly) rideAt(L, 'happy'); else { const dl = (Lfly - 1.5 * 0) , tf = (-1.5 + Math.sqrt(2.25 + 2 * 2.6 * Lfly)) / 2.6, e = d - tf, f = frameAt(Lfly, 0), v = 1.5 + 2.6 * tf;
          const p = f.p.clone().addScaledVector(f.t, v * e).addScaledVector(f.side, 1.6 * e); p.y = Math.max(0, f.p.y - .3 + 1.2 * e - 4.9 * e * e);
          const ground = p.y <= 0; const j = K.jacob(p.x, p.z, Math.atan2(f.t.x, f.t.z), ground ? 'lie' : 'fall', ground ? 'pain' : 'scared', E.t, p.y); if (!ground) j.root.rotation.z = e * 3;
          const tg = (1.2 + Math.sqrt(1.44 + 19.6 * (f.p.y - .3))) / 9.8; if (e > tg && e < tg + .3) E.shake = .1; if (e > tg) K.dust(V3(p.x, 0, p.z), 1 - (e - tg) * .5, E.t);
          sprayAt(f.p.clone().addScaledVector(f.side, R), f.side.clone().setY(.3), .7, .2); }
        mv([1.2, 4.4, 7.0], [1.4, 4.3, 7.4], [6.6, 3.2, -1.2], [6.8, 3.0, -1.0], E.smooth(u), 60); }
    ],
    [ // 7 So he tilts every turn up on the outside, like a racetrack.
      (E, u, s) => { const k = E.spring(E.t - W(7, 'tilts') - .1, 1.1, .55), b = E.cl(k, 0, 1.15) * .62; setL(4, { bank: b });
        const fo = frameAt((TURN0 + TURN1) / 2, b), wp = fo.p.clone().addScaledVector(fo.side, R + .05).addScaledVector(fo.up, WALL);
        const j = K.jacob(wp.x - .55, wp.z - .55, Math.atan2(.55, .55), 'stand', 'focus', E.t, wp.y - 1.25);
        S.platS.visible = true; S.platS.position.set(wp.x - .55, wp.y - 1.25, wp.z - .55);
        j.act('push', E.t - W(7, 'tilts'), { at: [wp.clone().add(V3(0, 0, -.25)), wp.clone().add(V3(-.18, 0, .15))], strain: .6 });
        mv([1.0, 7.4, -.2], [1.4, 7.2, -.6], [7.0, 4.8, -4.6], [7.0, 4.9, -4.6], E.smooth(u), 54); },
      // This is a banked turn.
      (E, u, s) => { setL(4); const L = TURN0 - 1.0 + s * 2.6; const f = rideAt(Math.min(L, TURN1 + 2), 'happy', .62, -.1); sprayAt(f.p.clone().addScaledVector(f.up, -R), f.t.clone().multiplyScalar(-.5), .4, .2);
        const c = frameAt((TURN0 + TURN1) / 2, .62).p; mv([c.x - 4.2, c.y + 1.4, c.z + 3.6], [c.x - 4.0, c.y + 1.2, c.z + 3.4], [c.x, c.y - .3, c.z], [c.x, c.y - .3, c.z], E.smooth(u), 46); }
    ],
    [ // 8 But the tower wobbles every time he climbs it.
      (E, u, s) => { const k = E.cl((E.t - W(8, 'tower') + .2) / 2.2, 0, 1), y = k * DECK, sw = Math.sin(E.t * 5.5) * .025 * E.ss(0, .25, k); setL(4, { swayZ: sw, swayX: sw * .5 });
        const sx = S.stair.x0 - (1 - k) * (S.stair.x0 - S.stair.x1); S.tower.updateMatrixWorld(true); const p = S.tower.localToWorld(V3(sx - TWX, y + .02, 0));
        const j = K.jacob(p.x, p.z, -Math.PI / 2 + Math.PI, 'walk', k > .3 ? 'scared' : 'calm', k * 30, p.y); j.root.rotation.z = sw; j.root.rotation.y = Math.PI / 2;
        mv([TWX - 9, 4.0, TWZ + 9], [TWX - 8.6, 4.4, TWZ + 8.6], [TWX - 1.5, 3.5, TWZ], [TWX - 1.5, 3.8, TWZ], E.smooth(u), 54); },
      // Lowkey scary.
      (E, u, s) => { const sw = Math.sin(E.t * 5.5) * .025; setL(4, { swayZ: sw, swayX: sw * .5 }); S.tower.updateMatrixWorld(true); const p = S.tower.localToWorld(V3(-1.6 - .4, DECK - .3, 0));
        const j = K.jacob(p.x, p.z, Math.PI / 2, 'stand', 'scared', E.t, p.y); j.root.rotation.z = sw; const rl = S.tower.localToWorld(V3(-1.85, DECK + .7, -.52)), rr = S.tower.localToWorld(V3(-1.85, DECK + .7, .52));
        j.act('grip', 1, { at: [rl, rr] }); const h = j.head.getWorldPosition(V3()); E.look(h.x + 1.5, h.y + .3, h.z + 1.2, h.x, h.y, h.z, 44); }
    ],
    [ // 9 So he adds diagonal steel braces in an X.
      (E, u, s) => { setL(5); const t0 = W(9, 'diagonal') - .2; S.braces.forEach((m, i) => { const k = E.easeOutBack(E.cl((E.t - t0 - (i % 8) * .18) / .5, 0, 1)); m.scale.set(1, Math.max(.01, k), 1); });
        const j = K.jacob(TWX + 1.9, TWZ - 2.0, -.8, 'stand', 'focus', E.t); j.act('hammer', ((E.t - t0) % .55) - .3, { at: V3(TWX + 1.22, .45, TWZ - 1.22) });
        mv([TWX + 4.5, 3.2, TWZ - 7.2], [TWX + 4.2, 3.5, TWZ - 6.8], [TWX, 2.8, TWZ], [TWX, 3.0, TWZ], E.smooth(u), 54); },
      // This is cross bracing.
      (E, u, s) => { setL(5); const j = K.jacob(TWX + 1.9, TWZ + 2.2, -2.3, 'stand', 'proud', E.t); j.act('thumbsUp', at(9, 'This') + .4);
        mv([TWX + 5.2, 2.6, TWZ + 6.2], [TWX + 4.9, 2.8, TWZ + 5.8], [TWX + .3, 2.6, TWZ + .8], [TWX + .3, 2.8, TWZ + .8], E.smooth(u), 48); }
    ],
    [ // 10 But the last drop is so steep, he skips across the water like a stone.
      (E, u, s) => { setL(5); S.camX = 13; const L0 = 10.0, t0 = W(10, 'last') - .3, d = Math.max(0, E.t - t0), L = L0 + rideL(d, 5.5, 3.5, 99);
        if (L < S.mainLen) rideAt(L, 'happy'); else { const tl = (-5.5 + Math.sqrt(30.25 + 7 * (S.mainLen - L0))) / 3.5, e = d - tl, v = 5.5 + 3.5 * tl;
          // skips: three hops with shrinking bounces, then slams into the far coping
          const hops = [[0, .55], [.55, .45], [1.0, .32], [1.32, .2]]; let x = 14.3 + Math.min(e, 1.55) * v * .8 * (1 - Math.min(e, 1.55) * .2), y = .35, hit = -1;
          hops.forEach((h, i) => { if (e >= h[0] && e < h[0] + h[1]) { const q = (e - h[0]) / h[1]; y = .35 + Math.sin(q * Math.PI) * h[1] * 1.6; } if (e >= h[0]) hit = i; });
          x = Math.min(23.0, x); S.camX = E.cl(x, 13.5, 21.5); const j = K.jacob(x, -2.5, Math.PI / 2, e > 1.55 ? 'lie' : 'sit', e > 1.55 ? 'pain' : 'shock', E.t, y - (e > 1.55 ? -.0 : .45)); j.lL.kn.rotation.x = j.lR.kn.rotation.x = .15;
          if (e > 1.55) { j.root.position.set(23.6, .3, -2.5); j.root.rotation.y = -Math.PI / 2; if (e < 1.8) E.shake = .1; }
          const hx = [14.3 + 1, 14.3 + 4.4, 14.3 + 6.6, 14.3 + 8.0]; ripples(hx.slice(0, Math.max(1, hit + 1)).map(x2 => [x2, -2.5]), e + .01, Math.max(1, hit + 1)); K.splash([x, .3, -2.5], ((e % .5) + .5) % .5 + .02, .28); }
        { const jx = S.camX == null ? 13 : S.camX; E.look(jx - 1.0, 2.6, 4.6, jx + 1.2, .6, -2.5, 50); } }
    ],
    [ // 11 So he adds a long, almost flat channel of water at the bottom
      (E, u, s) => { setL(6); const t0 = W(11, 'long') - .2; S.exit.children.forEach((c, i) => { if (!c.isGroup) return; const k = E.easeOutBack(E.cl((E.t - t0 - i * .3) / .6, 0, 1)); c.position.y = (1 - k) * 2.0; c.visible = k > 0; });
        S.exW.visible = E.t > t0 + 1.6; if (E.t > t0 + .5 && E.t < t0 + 2.2) K.splash([16.5 + (E.t - t0) * 2, .3, -2.5], ((E.t - t0) % .6) + .05, .6);
        const j = K.jacob(14.6, -5.3, .4, 'stand', 'focus', E.t); j.act('present', at(11, 'flat'), { dir: [.6, -.1, .8] });
        mv([12.2, 2.8, 3.8], [12.6, 2.6, 3.4], [17.5, .5, -2.5], [17.8, .5, -2.5], E.smooth(u), 52); },
      // to slow him down.
      (E, u, s) => { setL(6); const d = s, L = S.mainLen - 1.0 + Math.min(6.8, 5 * d - 1.1 * d * d); const f = rideAt(Math.min(CUM[CUM.length - 1] - .3, L), 'happy');
        sprayAt(f.p.clone().addScaledVector(f.up, -R + .1), f.t.clone().multiplyScalar(-.6).setY(.5), .5, .2); mv([15.2, 1.8, 1.2], [16.4, 1.7, .9], [f.p.x, f.p.y - .3, f.p.z], [f.p.x, f.p.y - .3, f.p.z], E.smooth(u), 50); },
      // This is an exit flume.
      (E, u, s) => { setL(6); const f = frameAt(S.mainLen + 2.5, 0).p; K.jacob(20.6, -2.5, -Math.PI / 2, 'tread', 'happy', E.t, -.95);
        mv([f.x - 1.0, f.y + 1.3, f.z + 2.4], [f.x - .8, f.y + 1.2, f.z + 2.2], [f.x + .8, f.y - .2, f.z], [f.x + 1.0, f.y - .2, f.z], E.smooth(u), 46); }
    ],
    [ // 12 He's so locked in, he rides it all afternoon.
      (E, u, s) => { setL(6); E.tint = [1.06, 1.0, .92]; const L = TURN0 - 2 + s * 3.2, f = rideAt(Math.min(L, S.mainLen - .5), 'happy', .62, -.1); S.r.act('victory', at(12, 'rides') + .3);
        camRide(f, 3.0, 1.3, -.6, 58); },
      // Great job, Jacob. You built a water slide. What should he build next?
      (E, u, s) => { setL(6); const j = K.jacob(15.4, -5.0, .5, 'wave', 'happy', E.t, .25);
        mv([20.8, 5.0, 5.8], [20.4, 4.8, 5.4], [11.5, 2.8, -4.6], [11.5, 2.7, -4.6], E.smooth(u), 56); }
    ]
  ];
  const cuts = [['leans', 'sits', 'Jacob'], ['The', 'This'], ["That's"], ['fiberglass', 'This'], ['and'], ['spinning', 'This'], [], ['This'], ['Lowkey'], ['This'], [], ['to', 'This'], ['Great']];
  const pre = () => { K.reset(); S.r.root.visible = false; S.spray.pts.visible = S.drip.pts.visible = S.rip.pts.visible = false; S.platS.visible = false;
    S.tod.position.set(12, 0, 5.5); S.tod.rotation.set(0, 0, 0); S.tower.scale.set(1, 1, 1); S.pump.position.y = 0; S.sup.visible = true;
    S.secs.forEach(sc => { sc.visible = true; sc.position.y = 0; }); S.braces.forEach(m => m.scale.set(1, 1, 1)); S.exit.children.forEach(c => { c.position.y = 0; c.visible = true; }); S.exW.visible = true;
    S.r.root.quaternion.identity(); S.r.root.scale.setScalar(1); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setL(6); look([22, 6.5, 10], [10, 3.2, -4.5], 55); },
    (E_, u, s) => { pre(); setL(6); const c = frameAt((TURN0 + TURN1) / 2, .62).p; look([c.x - 3.6, c.y + 1.6, c.z + 3.2], [c.x, c.y - .3, c.z], 46); },
    (E_, u, s) => { pre(); setL(6); const vo = S.volute.getWorldPosition(V3()); look([vo.x + 1.25, vo.y + .7, vo.z + 1.5], [vo.x - .1, vo.y, vo.z], 44); },
    (E_, u, s) => { pre(); setL(6); look([TWX + 5.2, 2.6, TWZ + 6.2], [TWX + .3, 2.6, TWZ + .8], 48); },
    (E_, u, s) => { pre(); setL(0); look([15.8, 2.4, 8.8], [12.9, 1.1, 5.4], 48); },
    (E_, u, s) => { pre(); setL(0); const j = K.jacob(10.4, 3.6, Math.PI / 2 - .9, 'stand', 'happy', E.t); const h = j.head.getWorldPosition(V3()); E.look(h.x + .9, h.y + .05, h.z + 1.1, h.x, h.y, h.z, 30); },
  ];
  // a small step platform Jacob stands on to push the turn's outer wall up
  const _setup = setup;
  function setup2() { _setup(); S.platS = K.prop(new THREE.Group()); box(S.platS, 1.0, .05, 1.0, .01, M.grate, 0, -.03, 0); [[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]].forEach(q => E.mesh(new THREE.CylinderGeometry(.03, .03, 6, 8), M.steel, S.platS, q[0], -3.03, q[1])); }
  return { setup: setup2, beats, cuts, heroShots };
})();
