/* Jacob builds a jumbo jet (build format).
   STAGE CHAIN (one visible change per stage, each built on the one before):
     0  hundreds of aluminium lawn chairs in rows (3-3-3) on a long plywood deck on the runway + a backpack leaf blower strapped on the back -> nothing moves
     1  the deck of rows is lifted onto trailer-tyre trestles and wrapped in an aluminium tube: frames, then skin sections tail-to-nose, round nose, upper-deck hump (FUSELAGE)
     2  (fail) it just sits there: a tube can't fly
     3  + swept wings slide in from both sides and bolt to the body (SWEPT WING), winglets on the tips
     4  (fail) the leaf blower at the tail can't push it
     5  + four turbofans rise onto pylons under the wings (TURBOFAN): big fan, bypass duct, hot core
     6  (fail) take-off run: it reaches the end of the runway and ploughs into the grass
     7  + slats slide out of the leading edge, flaps out of the trailing edge (SLATS AND FLAPS)
     8  (fail) it flies, but the nose bobs up and down (porpoising) - no tail surfaces yet
     9  + horizontal stabilizer + tall vertical fin with rudder (STABILIZERS) -> steady flight
    10  (fail) landing on the little trailer tyres: they pop, the belly drops onto the rims, sparks
    11  + real landing gear: two-wheel nose gear + four four-wheel main bogies swing down and lift it, then fold into the belly in flight
    12  gag: parked with one wing over the neighbour's pool; wide hero, Jacob waving
   REAL REFERENCE (Boeing 747-400, SKYbrary B744): length 70.6 m, span 64.4 m, height 19.4 m, four under-wing turbofans, winglets,
   fuselage ~6.5 m wide with the upper-deck hump, wing quarter-chord sweep ~37.5 deg, dihedral ~7 deg; landing gear: nose gear 2 wheels,
   two wing gears + two body gears with 4 wheels each (16 main tyres); fan ~2.4 m across, nacelle ~2.7 m, tyres ~1.25 m.
   Model frame: x forward (nose +34, tail -36.6), y up from the fuselage axis, z spanwise; group origin on the fuselage axis.
   Build site: runway along x at z = 60 (plane at x = 0). Parked pose for the gag: (45, -, 26.5), yaw +10 deg (left tip over K.POOL).  */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const RZ = 60, H1 = 4.8, H2 = 5.5, HPOP = 4.5, PX = 45, PZ = 26.5, PYAW = .1745;
  let M;
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const cyl = (g, r1, r2, h, mat, x, y, z, seg) => E.mesh(new T.CylinderGeometry(r1, r2, h, seg || 24), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 10), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };

  function mats() {
    const D = { side: THREE.DoubleSide };
    M = {
      skin: K.real('paint', 0xeef0f2, Object.assign({ dirt: .1 }, D)), belly: K.real('paint', 0xaeb4bb, Object.assign({ dirt: .2 }, D)), accent: K.real('paint', 0x1d3f73, D),
      wing: K.real('paint', 0xc3c8ce, Object.assign({ dirt: .15 }, D)), le: K.real('metal', 0xc9ced4, D), flap: K.real('paint', 0xb3b9c0, D),
      cowl: K.real('paint', 0xe9ebee, Object.assign({ dirt: .1 }, D)), lip: K.real('chrome', 0xdfe4ea, D), fan: K.real('metal', 0x8f979f), dark: K.real('metal', 0x2a2d31, D),
      core: K.real('metal', 0x6d7278, D), soot: K.real('metal', 0x3b3a38, D), rub: K.real('rubber', 0x1a1b1e), hub: K.real('metal', 0xaab1b8), chrome: K.real('chrome', 0xe8ecf0),
      steel: K.real('paint', 0x5d6670, { dirt: .35 }), yellow: K.real('paint', 0xd9a521, { dirt: .3 }), glass: K.glass(0x1c2a36), ply: K.real('wood', 0xb89462, { repeat: [12, 1], dirt: .3 }),
      asph: K.real('asphalt', 0x3a3c3f, { repeat: [80, 9] }), white: E.std(0xf2f2ee, { roughness: .7 }), frameAl: K.real('metal', 0xc7cdd3), orange: K.real('plastic', 0xe06a1e, { dirt: .2 }),
      blk: K.real('plastic', 0x24262a), rib: K.real('metal', 0x9ea7b0, D), cone: K.real('fabric', 0xf06a1a),
    };
    M.web = new T.MeshStandardMaterial({ roughness: .8, side: T.DoubleSide, map: E.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#2e8a5a' : '#f4f2ea'; c.fillRect(i * 16 + 1, 0, 14, h); } for (let y = 0; y < h; y += 16) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, y, w, 2); } }) });
  }

  /* ---------- wing-like lofts: sections = [{le:[x,y,z], c, t}], span axis 'z' (wing) or 'y' (fin) ---------- */
  const NP = 26; const naca = x => 5 * (0.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x ** 3 - .1036 * x ** 4);
  const prof = (() => { const p = []; for (let i = 0; i <= NP / 2; i++) { const x = 1 - (1 - Math.cos(i / (NP / 2) * Math.PI)) / 2; p.push([x, naca(x) + .02 * Math.sin(x * Math.PI)]); }
    for (let i = 1; i < NP / 2; i++) { const x = (1 - Math.cos(i / (NP / 2) * Math.PI)) / 2; p.push([x, -naca(x) * .75 + .01 * Math.sin(x * Math.PI)]); } return p; })();   // TE -> upper -> LE -> lower -> TE
  function loft(secs, axis, tipCap) {
    const pos = [], uv = [], idx = [], n = prof.length;
    secs.forEach((s, i) => prof.forEach((q, j) => { const th = q[1] * s.t * s.c, cx = s.le[0] - q[0] * s.c;
      if (axis === 'y') pos.push(cx, s.le[1], s.le[2] + th); else pos.push(cx, s.le[1] + th, s.le[2]); uv.push(j / n * s.c / 3, i / (secs.length - 1) * 6); }));
    for (let i = 0; i < secs.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
    [0, secs.length - 1].forEach(si => { if (si === 0 && !tipCap) return; const base = pos.length / 3, s = secs[si]; const cx = s.le[0] - .4 * s.c;
      if (axis === 'y') pos.push(cx, s.le[1], s.le[2]); else pos.push(cx, s.le[1], s.le[2]); uv.push(0, 0); for (let j = 0; j < n; j++) idx.push(base, si * n + j, si * n + (j + 1) % n); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  /* wing planform (one side, +z), with interpolation for placing parts */
  const DIH = Math.tan(7 * Math.PI / 180), LEsw = Math.tan(40 * Math.PI / 180);
  const wLE = z => 8 - (z - 3) * LEsw, wTE = z => z <= 12 ? -7.5 : -7.5 - (z - 12) * (13.1 / 20.2), wY = z => -1.9 + (z - 3) * DIH, wT = z => E.lp(.13, .08, E.cl((z - 3) / 29, 0, 1));
  const wingSecs = zs => zs.map(z => ({ le: [wLE(z), wY(z), z], c: wLE(z) - wTE(z), t: wT(z) }));

  /* ---------- the plane ---------- */
  const fusR = x => { const P = [[-36.6, .35], [-35, .8], [-32, 1.55], [-28, 2.35], [-24, 2.9], [-20, 3.18], [-16, 3.25], [22, 3.25], [25.5, 3.1], [28.5, 2.75], [30.8, 2.2], [32.4, 1.55], [33.5, .85], [34.0, .25], [34.08, 0]];
    for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return E.lp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return 0; };
  const upsweep = x => x < -14 ? Math.pow((-14 - x) / 22.6, 1.6) * 1.9 : 0;
  function fusGeo(x0, x1) { const pts = [], n = Math.max(3, Math.ceil((x1 - x0) / .6)); for (let i = 0; i <= n; i++) { const x = E.lp(x0, x1, i / n); pts.push(new T.Vector2(Math.max(.001, fusR(x)), x)); }
    const g = new T.LatheGeometry(pts, 64); g.rotateZ(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, p.getY(i) * 1.08 + upsweep(x)); } g.computeVertexNormals(); return g; }
  function plane() {
    const P = S.P = K.prop(new T.Group()); const body = S.body = new T.Group(); P.add(body);
    // fuselage skin in sections (tail -> nose) so it can be built up; frames + stringers shown while it goes on
    S.secs = []; const cuts = [-36.6, -30, -23, -16, -9, -2, 5, 12, 19, 26, 31, 34.08];
    for (let i = 0; i < cuts.length - 1; i++) { const m = E.mesh(fusGeo(cuts[i], cuts[i + 1]), M.skin, body, 0, 0, 0); S.secs.push(m);
      if (i > 0) { const r = fusR(cuts[i]); const ring = E.mesh(new T.TorusGeometry(1, .012, 4, 64), E.std(0x7d8590, { roughness: .6 }), body, cuts[i], upsweep(cuts[i]), 0); ring.scale.set(r + .005, (r) * 1.08 + .005, 1); ring.rotation.y = Math.PI / 2; m.userData.ring = ring; } }
    // upper-deck hump
    { const pts = []; [[8.5, 0], [10, 1.0], [12.5, 1.75], [16, 2.15], [24, 2.25], [28, 2.1], [30.6, 1.6], [32.2, .9], [33.2, .2], [33.4, 0]].forEach(q => pts.push(new T.Vector2(Math.max(.001, q[1]), q[0])));
      const g = new T.LatheGeometry(pts, 48); g.rotateZ(-Math.PI / 2); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) * .8); p.setY(i, p.getY(i) * 1.05 + 2.05 - Math.pow(Math.max(0, x - 25.5), 2) * .055); } g.computeVertexNormals();
      S.hump = E.mesh(g, M.skin, body, 0, 0, 0); }
    // wing-to-body fairing (grey belly)
    { const g = new T.SphereGeometry(1, 48, 24); g.scale(15, 1.6, 3.45); S.fair = E.mesh(g, M.belly, body, -1.2, -2.35, 0); }
    // frames + stringers (only visible while the shell goes on)
    S.frames = new T.Group(); body.add(S.frames);
    for (let x = -34; x <= 33; x += 1.6) { const r = fusR(x); if (r < .5) continue; const f = E.mesh(new T.TorusGeometry(1, .05, 6, 48), M.rib, S.frames, x, upsweep(x), 0); f.scale.set(r - .05, r * 1.08 - .05, 1); f.rotation.y = Math.PI / 2; }
    for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2, pts = []; for (let x = -33; x <= 32.5; x += 1.5) { const r = fusR(x) - .08; pts.push(V3(x, Math.sin(an) * r * 1.08 + upsweep(x), Math.cos(an) * r)); }
      E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .03, 5), M.rib, S.frames, 0, 0, 0); }
    // nose radome, cockpit windows, doors, windows, accent stripe, name (placed on the skin with raycasts)
    P.updateMatrixWorld(true); const skinMeshes = S.secs.concat([S.hump]); const RC = new T.Raycaster();
    const surf = (from, dir) => { RC.set(from, dir.clone().normalize()); const h = RC.intersectObjects(skinMeshes, false)[0]; if (!h) return null; const n = h.face.normal.clone(); if (n.dot(dir) > 0) n.negate(); return { p: h.point, n }; };
    const onSkin = (m, h, off) => { m.position.copy(h.p).addScaledVector(h.n, off || .012); m.lookAt(h.p.clone().addScaledVector(h.n, 5)); body.add(m); return m; };
    const wg = new T.PlaneGeometry(.26, .38), wGeo = K.bevelBox(.26, .38, .03, .1);
    S.wins = new T.Group(); body.add(S.wins);
    [-1, 1].forEach(sd => {
      for (let x = -21; x <= 24.5; x += .52) { if ([20.2, 9.2, -3.8, -14.8].some(d => Math.abs(x - d) < .9)) continue; const h = surf(V3(x, .55, sd * 20), V3(0, 0, -sd)); if (h) onSkin(E.mesh(wGeo, M.glass, S.wins, 0, 0, 0), h, .0); }
      for (let x = 13; x <= 26.5; x += .52) { const h = surf(V3(x, 3.15, sd * 20), V3(0, 0, -sd)); if (h) onSkin(E.mesh(wGeo, M.glass, S.wins, 0, 0, 0), h, .0); }
      [20.2, 9.2, -3.8, -14.8, -24.5].forEach(dx => { const h = surf(V3(dx, .1, sd * 20), V3(0, 0, -sd)); if (!h) return; const d = new T.Group(); onSkin(d, h, .0);
        const ln = E.std(0x5a6068, { roughness: .6 }); [[-.55, 0, .03, 2.0], [.55, 0, .03, 2.0], [0, 1.0, 1.1, .03], [0, -1.0, 1.1, .03]].forEach(q => E.mesh(new T.BoxGeometry(q[2], q[3], .01), ln, d, q[0], q[1], .01));
        E.mesh(K.bevelBox(.24, .34, .03, .1), M.glass, d, 0, .45, .01); E.mesh(new T.BoxGeometry(.2, .04, .02), M.chrome, d, .35, -.1, .02); });
      // accent cheatline below the windows + thin pinstripe
      for (let x = -22; x < 25; x += 1.0) { const h = surf(V3(x + .5, -.25, sd * 20), V3(0, 0, -sd)); if (!h) continue; onSkin(E.mesh(new T.PlaneGeometry(1.04, .34), M.accent, body, 0, 0, 0), h, .01);
        const h2 = surf(V3(x + .5, -.62, sd * 20), V3(0, 0, -sd)); if (h2) onSkin(E.mesh(new T.PlaneGeometry(1.04, .07), M.accent, body, 0, 0, 0), h2, .01); }
      const hn = surf(V3(6, 3.0, sd * 20), V3(0, -.25, -sd)); if (hn) { const dc = K.decal('JACOB AIR', 7, .9, '#eef0f2', '#1d3f73'); dc.scale.x = sd; onSkin(dc, hn, .015); }
      // cockpit windscreen: two angled panes each side of the centreline on the hump nose
      [[.45, 0], [1.25, .2]].forEach((q, i) => { const h = surf(V3(36, 3.25 - q[1], sd * q[0]), V3(-1, -.15, 0)); if (h) onSkin(E.mesh(K.bevelBox(.75, .5, .04, .06), M.glass, body, 0, 0, 0), h, .0); });
    });
    { const h = surf(V3(40, .2, 0), V3(-1, 0, 0)); S.radome = E.mesh(new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), E.std(0x8d949c, { roughness: .45 }), body, 0, 0, 0); S.radome.rotation.z = -Math.PI / 2; S.radome.scale.set(1.0, .95, .95); S.radome.position.set(33.15, .05, 0); }
    // panel seams on the skin
    for (let x = -30; x < 30; x += 4.4) [-1, 1].forEach(sd => { const h = surf(V3(x, 1.4, sd * 20), V3(0, 0, -sd)), h2 = surf(V3(x, -1.4, sd * 20), V3(0, 0, -sd)); if (h && h2) K.panelLine(body, [h.p.x, h.p.y, h.p.z + sd * .01], [h2.p.x, h2.p.y, h2.p.z + sd * .01]); });
    // APU exhaust + tail cone tip, anti-collision beacons
    cyl(body, .3, .34, .5, M.soot, -36.5, upsweep(-36.5) * 1, 0).rotation.z = Math.PI / 2;
    [[2, 3.55], [2, -3.6]].forEach(q => E.mesh(new T.SphereGeometry(.12, 12, 8), E.std(0xd02020, { emissive: 0xff2020, emissiveIntensity: .8 }), body, q[0], q[1], 0));

    // ----- wings (stage 3): each side its own group so it can slide in -----
    S.wings = [];
    [1, -1].forEach(sd => { const wgp = new T.Group(); wgp.scale.z = sd; P.add(wgp); S.wings.push(wgp);
      const zs = [2.6, 5, 8, 12, 15, 19, 23, 27, 30.5, 32.2]; E.mesh(loft(wingSecs(zs), 'z', true), M.wing, wgp, 0, 0, 0);
      // leading-edge metal strip
      E.mesh(loft(zs.map(z => ({ le: [wLE(z) + .02, wY(z), z], c: (wLE(z) - wTE(z)) * .07, t: wT(z) * 6 })), 'z', true), M.le, wgp, 0, 0, 0);
      // winglet
      const wl = [0, .6, 1.2, 1.8].map(k => ({ le: [wLE(32.2) - .3 - k * 1.1, wY(32.2) + .05 + k * 1.2, 32.2 + k * .35], c: E.lp(3.6, 1.3, k / 1.8), t: .09 }));
      E.mesh(loft(wl, 'y', true), M.accent, wgp, 0, 0, 0);
      E.mesh(new T.SphereGeometry(.13, 10, 8), E.std(sd > 0 ? 0x18c040 : 0xd02020, { emissive: sd > 0 ? 0x18c040 : 0xd02020, emissiveIntensity: .9 }), wgp, wLE(32) - 1.2, wY(32) + .1, 32.3);
      // upper-surface panel lines: aileron, spoilers, rear spar line
      const up = (z, f) => { const c = wLE(z) - wTE(z); return [wLE(z) - f * c, wY(z) + naca(f) * wT(z) * c + .02 * Math.sin(f * Math.PI) * c + .015, z]; };
      [[4, 31, .72], [4, 31, .12]].forEach(q => { for (let z = q[0]; z < q[1]; z += 3) K.panelLine(wgp, up(z, q[2]), up(Math.min(q[1], z + 3), q[2])); });
      [12.5, 16, 19.5, 23, 26, 29].forEach(z => K.panelLine(wgp, up(z, .72), up(z, .98)));
      // flap-track fairings under the wing (canoes)
      [8.5, 15, 19.5, 24.5].forEach(z => { const c = wLE(z) - wTE(z); const f = E.mesh(new T.SphereGeometry(1, 16, 10), M.wing, wgp, wTE(z) + .5, wY(z) - .45, z); f.scale.set(c * .32, .32, .3); });
      // slats (stage 7) and flaps (stage 7): separate lofts that slide out
      const sl = new T.Group(); wgp.add(sl); sl.userData.sd = sd; S['slat' + sd] = sl;
      [[6, 13], [13.5, 22], [22.5, 30.5]].forEach(q => { const zz = [q[0], (q[0] + q[1]) / 2, q[1]]; E.mesh(loft(zz.map(z => ({ le: [wLE(z) - .05, wY(z) - .02, z], c: (wLE(z) - wTE(z)) * .16, t: .07 })), 'z', true), M.le, sl, 0, 0, 0); });
      const fl = new T.Group(); wgp.add(fl); S['flap' + sd] = fl;
      [[3.4, 11.6], [12.6, 22.5]].forEach(q => { const zz = [q[0], (q[0] + q[1]) / 2, q[1]]; E.mesh(loft(zz.map(z => ({ le: [wTE(z) + (wLE(z) - wTE(z)) * .26, wY(z) - .05, z], c: (wLE(z) - wTE(z)) * .27, t: .07 })), 'z', true), M.flap, fl, 0, 0, 0); });
      // wing-root bolts strip
      K.bolts(wgp, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [8 - i * 2, wY(3.1) + .5, 3.15]), .05);
    });
    // ----- engines (stage 5) -----
    S.engs = []; S.fans = [];
    [1, -1].forEach(sd => [11.9, 21.0].forEach(zs => { const e = new T.Group(); P.add(e); const z = zs * sd, inl = wLE(zs) + 3.3, wy = wY(zs) - .55;
      const cy = wy - 1.6; e.position.set(inl, cy, z); e.userData.home = [inl, cy, z]; S.engs.push(e);
      const shell = [[1.22, .1], [1.36, 0], [1.42, -.4], [1.44, -1.2], [1.36, -2.4], [1.2, -3.1], [1.12, -3.25]];   // fan cowl (r, x)
      const lg = new T.LatheGeometry(shell.map(q => new T.Vector2(q[0], q[1])), 48); lg.rotateZ(Math.PI / 2); E.mesh(lg, M.cowl, e, 0, 0, 0);
      const lipG = new T.TorusGeometry(1.29, .09, 12, 48); E.mesh(lipG, M.lip, e, .08, 0, 0).rotation.y = Math.PI / 2;
      const inner = new T.LatheGeometry([[1.2, .05], [1.18, -.7], [1.16, -2.9], [1.08, -3.2]].map(q => new T.Vector2(q[0], q[1])), 48); inner.rotateZ(Math.PI / 2); E.mesh(inner, M.dark, e, 0, 0, 0);
      const corec = new T.LatheGeometry([[.5, -1.0], [.78, -2.2], [.8, -3.1], [.72, -4.1], [.6, -4.7]].map(q => new T.Vector2(q[0], q[1])), 40); corec.rotateZ(Math.PI / 2); E.mesh(corec, M.core, e, 0, 0, 0);
      const plug = new T.LatheGeometry([[.5, -4.5], [.42, -4.9], [.2, -5.4], [.01, -5.6]].map(q => new T.Vector2(q[0], q[1])), 32); plug.rotateZ(Math.PI / 2); E.mesh(plug, M.soot, e, 0, 0, 0);
      const fan = new T.Group(); fan.position.x = -.55; e.add(fan); S.fans.push(fan);
      const sp = new T.LatheGeometry([[.01, .55], [.18, .42], [.36, .15], [.42, 0]].map(q => new T.Vector2(q[0], q[1])), 32); sp.rotateZ(Math.PI / 2); E.mesh(sp, M.chrome, fan, 0, 0, 0);
      const bg = new T.BoxGeometry(.05, .78, .34); bg.translate(0, .8, 0);
      for (let i = 0; i < 24; i++) { const b = E.mesh(bg, M.fan, fan, 0, 0, 0); b.rotation.x = i / 24 * Math.PI * 2; b.rotation.y = .55; }
      E.mesh(new T.CircleGeometry(1.15, 40), M.dark, e, -.85, 0, 0).rotation.y = -Math.PI / 2;
      // pylon (swept strut up to the wing) + panel lines + nacelle latches
      const pl = E.mesh(K.bevelBox(4.6, 1.2, .42, .15), M.cowl, e, -2.6, 1.55, 0); pl.rotation.z = .1;
      K.panelLine(e, [-1.6, 1.39, 1.42 * sd], [-1.6, -1.2, 1.38 * sd]); K.panelLine(e, [-2.5, 1.35, 1.36 * sd], [-2.5, -1.2, 1.33 * sd]);
      [-.8, -1.6, -2.4].forEach(x => E.mesh(new T.BoxGeometry(.18, .05, .06), M.dark, e, x, -1.42, 0));
      const lb = K.decal('NO STEP', .6, .14, '#e9ebee', '#b02020'); lb.position.set(-1.4, .6, 1.32 * sd); lb.rotation.y = sd > 0 ? 0 : Math.PI; e.add(lb);
    }));
    // ----- tail (stage 9): horizontal stabilizer + fin with rudder -----
    S.hs = new T.Group(); P.add(S.hs);
    [1, -1].forEach(sd => { const g = new T.Group(); g.scale.z = sd; S.hs.add(g); const zs = [.6, 3, 6, 9, 11.1];
      E.mesh(loft(zs.map(z => ({ le: [-27.0 - (z - .6) * .76, .9 + (z - .6) * .12, z], c: E.lp(8.2, 2.6, (z - .6) / 10.5), t: .1 })), 'z', true), M.wing, g, 0, 0, 0);
      for (let z = 1; z < 11; z += 2.5) K.panelLine(g, [-27.0 - (z - .6) * .76 - E.lp(8.2, 2.6, (z - .6) / 10.5) * .7, .9 + (z - .6) * .12 + .12, z], [-27.0 - (z + 2 - .6) * .76 - E.lp(8.2, 2.6, (z + 2 - .6) / 10.5) * .7, .9 + (z + 2 - .6) * .12 + .1, z + 2]); });
    S.fin = new T.Group(); P.add(S.fin);
    { const ys = [1.8, 4, 7, 10, 12.3, 13.9]; E.mesh(loft(ys.map(y => ({ le: [-24.2 - (y - 1.8) * 1.0, y + 1.4, 0], c: E.lp(12.5, 4.2, (y - 1.8) / 12.1), t: .11 })), 'y', true), M.accent, S.fin, 0, 0, 0);
      for (let y = 3; y < 14; y += 2.2) K.panelLine(S.fin, [-24.2 - (y - 1.8) - E.lp(12.5, 4.2, (y - 1.8) / 12.1) * .68, y + 1.4, .22], [-24.2 - (y + 2 - 1.8) - E.lp(12.5, 4.2, (y + 2 - 1.8) / 12.1) * .68, y + 3.4, .18]);
      E.mesh(new T.SphereGeometry(.12, 10, 8), E.std(0xffffff, { emissive: 0xffffff, emissiveIntensity: .8 }), S.fin, -37.7, 15.4, 0); }
    // ----- trailer-tyre trestles (Jacob's improvised undercarriage, stages 1-10) -----
    S.tres = []; [24, 8, -8, -21].forEach(x => { const g = new T.Group(); P.add(g); S.tres.push(g);
      const hb = surf(V3(x, -20, 0), V3(0, 1, 0)); const top = hb ? hb.p.y : -3.4; g.userData.top = top;
      // drawn in plane space: from the hull down to y = -H1 (ground)
      const gy = -H1; [-1, 1].forEach(s => { tube(g, [x - .8, gy + .5, s * 1.0], [x, top - .15, s * .5], .07, M.yellow); tube(g, [x + .8, gy + .5, s * 1.0], [x, top - .15, s * .5], .07, M.yellow); });
      box(g, 1.9, .14, 2.3, .02, M.steel, x, gy + .5, 0); box(g, 1.2, .22, 1.4, .03, M.steel, x, top - .12, 0); box(g, 1.25, .06, 1.45, .02, M.rub, x, top - .01, 0);
      const ax = cyl(g, .045, .045, 3.0, M.steel, x, gy + .25, 0, 10); ax.rotation.x = Math.PI / 2;
      g.userData.tyres = []; [-1.45, 1.45].forEach(z => { const ty = new T.Group(); ty.position.set(x, gy + .25, z); g.add(ty); const tr = E.mesh(new T.TorusGeometry(.17, .085, 14, 28), M.rub, ty, 0, 0, 0);
        E.mesh(new T.CylinderGeometry(.13, .13, .12, 20), M.hub, ty, 0, 0, 0).rotation.x = Math.PI / 2; g.userData.tyres.push(ty); });
      K.bolts(g, [[x - .5, top - .12, .71], [x + .5, top - .12, .71], [x - .5, top - .12, -.71], [x + .5, top - .12, -.71]], .04); });
    // ----- real landing gear (stage 11) -----
    S.gear = [];
    const bogie = (x, z, py, nose) => { const legL = H2 + py - .63 - .05; const piv = new T.Group(); piv.position.set(x, py, z); P.add(piv); S.gear.push(piv); piv.userData.nose = nose;
      cyl(piv, .2, .2, legL * .55, M.dark, 0, -legL * .275, 0, 18); cyl(piv, .14, .14, legL * .55, M.chrome, 0, -legL * .7, 0, 18);
      tube(piv, [.1, -.1, 0], [1.4, -legL * .55, 0], .07, M.dark); tube(piv, [-.12, -legL * .62, .18], [.05, -legL * .82, .2], .04, M.dark);   // drag brace + torque link
      const wb = nose ? [[0, -1]] : [[.8, 1], [-.8, 1]]; const wy = -legL - .05;
      if (!nose) box(piv, 2.0, .2, .26, .05, M.dark, 0, wy, 0);
      wb.forEach(w => { const axl = cyl(piv, .08, .08, 1.5, M.chrome, w[0], wy, 0, 10); axl.rotation.x = Math.PI / 2;
        [-.5, .5].forEach(zz => { const tg = new T.Group(); tg.position.set(w[0], wy, zz); piv.add(tg);
          const tyre = new T.LatheGeometry([[.36, -.2], [.52, -.24], [.61, -.17], [.63, 0], [.61, .17], [.52, .24], [.36, .2]].map(q => new T.Vector2(q[0], q[1])), 40); tyre.rotateX(Math.PI / 2);
          E.mesh(tyre, M.rub, tg, 0, 0, 0); E.mesh(new T.CylinderGeometry(.38, .38, .42, 28), M.hub, tg, 0, 0, 0).rotation.x = Math.PI / 2;
          for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; E.mesh(new T.CylinderGeometry(.025, .025, .44, 6), M.dark, tg, Math.cos(a) * .25, Math.sin(a) * .25, 0).rotation.x = Math.PI / 2; } }); });
      const dr = box(piv, .9, legL * .6, .04, .02, M.belly, nose ? .5 : -.5, -legL * .35, (z >= 0 ? 1 : -1) * .35); return piv; };
    bogie(26, 0, -2.9, true); bogie(.5, 5.6, -2.3, false); bogie(.5, -5.6, -2.3, false); bogie(-4, 1.8, -3.1, false); bogie(-4, -1.8, -3.1, false);
    // cabin floor deck with the chair rows (stage 0 -> inside the tube from stage 1)
    S.pilot = K.makeJacob(); body.add(S.pilot.root); S.pilot.root.position.set(29.0, .2, -.55); S.pilot.root.rotation.y = Math.PI / 2;
  }
  /* ---------- lawn chairs (instanced: 9 abreast, 45 rows), plywood deck, leaf blower ---------- */
  function chairs() {
    const g = S.chairs = K.prop(new T.Group()); const rows = 45, cols = [-2.25, -1.75, -1.25, -.25, .25, .75, 1.75, 2.25, 2.75].map(z => z - .25); S.cols = cols;
    box(g, 59, .08, 5.3, .01, M.ply, -1.2, .04, 0); for (let x = -30; x < 28; x += 2.44) K.panelLine(g, [x, .085, -2.65], [x, .085, 2.65]);
    const n = rows * cols.length, mk = (geo, mat) => { const im = new T.InstancedMesh(geo, mat, n); im.castShadow = true; g.add(im); return im; };
    const seat = mk(new T.BoxGeometry(.44, .02, .42), M.web), back = mk(new T.BoxGeometry(.44, .5, .02), M.web);
    const leg = mk(new T.CylinderGeometry(.014, .014, .62, 6), M.frameAl), arm = mk(new T.BoxGeometry(.05, .03, .5), M.frameAl), rail = mk(new T.CylinderGeometry(.014, .014, .46, 6), M.frameAl);
    const legs = mk(new T.CylinderGeometry(.014, .014, .62, 6), M.frameAl), rail2 = mk(new T.CylinderGeometry(.014, .014, .46, 6), M.frameAl);
    const mx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = V3(1, 1, 1); let i = 0; S.seats = [];
    for (let r = 0; r < rows; r++) cols.forEach(z => { const x = 27 - r * 1.28, y = .08;
      const set = (im, px, py, pz, ex, ey, ez) => { e.set(ex || 0, ey || 0, ez || 0); q.setFromEuler(e); mx.compose(V3(x + px, y + py, z + pz), q, one); im.setMatrixAt(i, mx); };
      // chair faces +x (toward the nose)
      set(seat, 0, .38, 0, 0, Math.PI / 2, -.08); set(back, -.24, .66, 0, 0, Math.PI / 2, .25 * 0 + 0); e.set(0, Math.PI / 2, 0);
      { e.set(0, Math.PI / 2, 0); e.set(-.0, Math.PI / 2, -.26); q.setFromEuler(new T.Euler(0, 0, -.26)); const qq = new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2, 0)); q.premultiply(new T.Quaternion()); mx.compose(V3(x - .25, y + .64, z), new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2, .26)), one); }
      back.setMatrixAt(i, mx);
      set(leg, .05, .3, -.24, 0, 0, .55); set(legs, .05, .3, .24, 0, 0, .55); set(arm, 0, .6, -.24, 0, Math.PI / 2, 0); set(rail, .2, .37, 0, Math.PI / 2, 0, 0); set(rail2, -.2, .37, 0, Math.PI / 2, 0, 0);
      i++; });
    [seat, back, leg, legs, arm, rail, rail2].forEach(m => m.instanceMatrix.needsUpdate = true);
    // second leg pair (X frame) as a cheap extra instanced mesh
    const leg2 = mk(new T.CylinderGeometry(.014, .014, .62, 6), M.frameAl), leg3 = mk(new T.CylinderGeometry(.014, .014, .62, 6), M.frameAl); i = 0;
    for (let r = 0; r < rows; r++) cols.forEach(z => { const x = 27 - r * 1.28; [[leg2, -.24], [leg3, .24]].forEach(p => { mx.compose(V3(x - .05, .38, z + p[1]), new T.Quaternion().setFromEuler(new T.Euler(0, 0, -.55)), one); p[0].setMatrixAt(i, mx); }); i++; });
    leg2.instanceMatrix.needsUpdate = leg3.instanceMatrix.needsUpdate = true;
    S.rowX = r => 27 - r * 1.28;
    // backpack leaf blower strapped to the last chair (x ~ -29.4)
    S.bl = K.prop(new T.Group()); const b = S.blower = new T.Group(); S.bl.add(b);
    box(b, .36, .4, .3, .06, M.orange, 0, .55, 0); box(b, .3, .16, .32, .05, M.blk, -.02, .3, 0); box(b, .06, .7, .38, .02, M.blk, .2, .6, 0);   // engine, tank, back frame
    cyl(b, .11, .11, .12, M.blk, -.02, .62, .2, 20).rotation.x = Math.PI / 2; for (let k = 0; k < 6; k++) cyl(b, .1, .1, .012, M.dark, -.02, .62, .1 + k * .025, 16).rotation.x = Math.PI / 2;
    const hose = []; for (let k = 0; k <= 10; k++) hose.push(V3(-.05 - k * .07, .45 - Math.sin(k / 10 * 1.6) * .25, -.15 - k * .02));
    E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hose), 30, .06, 10), K.real('rubber', 0x2c2f33, { repeat: [1, 20] }), b, 0, 0, 0);
    const nz = cyl(b, .07, .05, 1.1, M.orange, -1.2, .2, -.36, 16); nz.rotation.z = Math.PI / 2 - .12; S.nozzle = V3(-1.75, .26, -.36);
    tube(b, [.2, .9, -.15], [.2, .2, -.15], .02, K.real('fabric', 0x1a1a1a)); tube(b, [.2, .9, .15], [.2, .2, .15], .02, K.real('fabric', 0x1a1a1a));
    tube(b, [.21, .55, -.2], [.75, .4, -.25], .025, K.real('fabric', 0xd0a020)); tube(b, [.21, .55, .2], [.75, .4, .25], .025, K.real('fabric', 0xd0a020));   // ratchet straps to the chair
    const lab = K.decal('2-STROKE', .22, .06, '#e06a1e', '#1b1d22'); lab.position.set(0, .62, .152); b.add(lab);
  }
  /* ---------- runway, windsock ---------- */
  function runway() {
    const g = S.rw = new T.Group(); K.yardGroup.add(g);
    const a = E.mesh(new T.PlaneGeometry(420, 46), M.asph, g, 55, .02, RZ); a.rotation.x = -Math.PI / 2; a.receiveShadow = true;
    const n = 70, im = new T.InstancedMesh(new T.PlaneGeometry(3.2, .5), M.white, n), mx = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
    for (let i = 0; i < n; i++) { mx.compose(V3(-150 + i * 6, .03, RZ), q, V3(1, 1, 1)); im.setMatrixAt(i, mx); } g.add(im);
    [-1, 1].forEach(s => { const l = E.mesh(new T.PlaneGeometry(410, .5), M.white, g, 55, .03, RZ + s * 21.5); l.rotation.x = -Math.PI / 2; });
    for (let k = 0; k < 12; k++) [-1, 1].forEach(s => { const p = E.mesh(new T.PlaneGeometry(14, 1.2), M.white, g, 252, .03, RZ + s * (3 + k * 1.6)); p.rotation.x = -Math.PI / 2; });   // threshold piano keys at the far end
    const L = new T.InstancedMesh(new T.CylinderGeometry(.12, .15, .35, 10), E.std(0xfff3c0, { emissive: 0xffe08a, emissiveIntensity: .6 }), 140); let i = 0;
    for (let x = -150; x <= 262; x += 6) [-1, 1].forEach(s => { if (i < 140) { mx.compose(V3(x, .18, RZ + s * 23.5), new T.Quaternion(), V3(1, 1, 1)); L.setMatrixAt(i++, mx); } }); L.count = i; g.add(L);
    // end-of-runway red lights
    for (let k = -8; k <= 8; k++) E.mesh(new T.CylinderGeometry(.12, .15, .35, 10), E.std(0xff3030, { emissive: 0xff2020, emissiveIntensity: .8 }), g, 264, .18, RZ + k * 2.6);
    // windsock
    const ws = new T.Group(); ws.position.set(110, 0, RZ - 34); g.add(ws); cyl(ws, .06, .08, 6, M.steel, 0, 3, 0, 10);
    for (let k = 0; k < 5; k++) { const c = E.mesh(new T.CylinderGeometry(.5 - k * .06, .44 - k * .06, .7, 20, 1, true), k % 2 ? M.white : M.cone, ws, .4 + k * .7, 5.7 - k * .08, 0); c.rotation.z = Math.PI / 2; }
  }
  function build() { mats(); plane(); chairs(); runway();
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.air = Pp(500, { color: 0xeaf4ff, size: .16, opacity: .55 }); S.airC = Pp(120, { color: 0xffa040, size: .2, opacity: .8, additive: true });
    S.spk = Pp(400, { color: 0xffb040, size: .14, opacity: 1, additive: true }); S.chunks = Pp(200, { color: 0x1a1a1a, size: .09, opacity: 1 });
    S.dirt = Pp(500, { color: 0x7a5a3a, size: .6, opacity: .8 }); S.heat = Pp(300, { color: 0xbfc6cc, size: 1.4, opacity: .22 });
    S.trees = K.yardGroup.children.filter(c => c.isGroup && c.children.length > 20 && ((Math.abs(c.position.x - 27) < .1 && Math.abs(c.position.z - 11) < .1) || (Math.abs(c.position.x - 36) < .1 && Math.abs(c.position.z + 2) < .1)));
  }
  function setup() { T = E.THREE; K = E.buildWorld(E); K.sun.shadow.mapSize.set(4096, 4096); Object.assign(K.sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, far: 300 }); K.sun.shadow.camera.updateProjectionMatrix(); build(); }
  const blAt = (x, y, z, ry) => { S.bl.visible = true; S.bl.position.set(x == null ? -29.9 : x, y == null ? .08 : y, z == null ? RZ + .5 : z); S.bl.rotation.y = ry || 0; S.bl.updateMatrixWorld(true); };
  const sunAt = (x, z) => { K.sun.target.position.set(x, 0, z); K.sun.position.set(x + 45, 70, z + 38); K.sun.target.updateMatrixWorld(); };

  /* ---------- state ---------- */
  // st: 0 chairs only, 1 fuselage, 3 +wings, 5 +engines, 7 slats/flaps exist (o.flaps 0..1 deployed), 9 +tail, 11 +gear (o.gear 0 folded .. 1 down)
  function setP(st, o) {
    o = o || {}; const P = S.P; P.visible = st >= 1; S.chairs.visible = !!(st < 1 || o.chairs);
    const x = o.x == null ? 0 : o.x, z = o.z == null ? RZ : o.z; let h = o.h == null ? (st >= 11 && o.gear !== 0 && !o.air ? H2 : (o.pop ? HPOP : H1)) : o.h;
    P.position.set(x, h + (o.y || 0), z); P.rotation.set(0, o.yaw || 0, 0); P.rotateZ(o.pitch || 0); P.rotateX(o.roll || 0);
    S.frames.visible = !!o.frames; S.secs.forEach(m => { m.visible = true; m.scale.setScalar(1); if (m.userData.ring) m.userData.ring.visible = true; }); S.hump.visible = S.fair.visible = S.wins.visible = true;
    S.wings.forEach((w, i) => { w.visible = st >= 3; w.position.set(0, 0, 0); });
    S.engs.forEach(e => { e.visible = st >= 5; e.position.set(...e.userData.home); });
    const fl = st >= 7 ? (o.flaps == null ? 0 : o.flaps) : 0;
    [1, -1].forEach(sd => { const s = S['slat' + sd], f = S['flap' + sd]; s.visible = f.visible = st >= 3; s.position.set(1.0 * fl, -.35 * fl, 0); s.rotation.z = -.12 * fl; f.position.set(-1.9 * fl, -.75 * fl, 0); f.rotation.z = -.2 * fl; });
    S.hs.visible = S.fin.visible = st >= 9; S.hs.position.set(0, 0, 0); S.fin.position.set(0, 0, 0); S.hs.scale.setScalar(1); S.fin.scale.setScalar(1);
    const tres = !!(st < 11 || o.tres); S.tres.forEach(t => { t.visible = tres; t.position.set(0, 0, 0); t.scale.set(1, 1, 1); t.userData.tyres.forEach(ty => { ty.scale.set(1, o.pop ? .5 : 1, 1); ty.position.y = -H1 + .25 + (o.pop ? H1 - h - .16 : 0); }); });
    const gd = st >= 11 ? (o.gear == null ? 1 : o.gear) : -1; S.gear.forEach(g => { g.visible = gd >= 0; g.rotation.z = (1 - Math.max(0, gd)) * (g.userData.nose ? 1.5 : -1.5); });
    const sp = o.fan || 0; S.fans.forEach((f, i) => f.rotation.x = sp * (E.t * 18 + i));
    S.pilot.root.visible = !!o.pilot; if (o.pilot) { S.pilot.pose('sit', E.t); S.pilot.face(o.pface || 'focus', E.t); }
    P.updateMatrixWorld(true); return P;
  }
  const PW = (lx, ly, lz) => S.P.localToWorld(V3(lx, ly, lz));
  // particle helpers
  function airflow(k, mode) {   // streaks over the swept wing ('wing') or through the fan ('fan': most around the core, a few through it)
    S.air.pts.visible = k > 0; S.airC.pts.visible = mode === 'fan' && k > 0; if (!k) return;
    if (mode === 'wing') S.air.set(q => { const z = 4 + q[1] * 27, ph = (q[0] + E.t * .9) % 1, x0 = wLE(z) + 8, x1 = wTE(z) - 10, y = wY(z) + .3 + q[2] * 1.4; const p = PW(E.lp(x0, x1, ph), y + Math.sin(ph * 3) * .1, z); return [p.x, p.y, p.z]; });
    else { const e = S.engs[1]; S.air.set(q => { const ph = (q[0] + E.t * 1.4) % 1, a = q[1] * 6.283, r = .85 + q[2] * .3; const lx = 5 - ph * 14, rr = lx < 0 ? r * (1 - Math.min(.15, -lx * .01)) : r; const p = e.localToWorld(V3(lx, Math.cos(a) * rr, Math.sin(a) * rr)); return [p.x, p.y, p.z]; });
      S.airC.set(q => { const ph = (q[0] + E.t * 1.4) % 1, a = q[1] * 6.283, r = q[2] * .45; const p = e.localToWorld(V3(5 - ph * 14, Math.cos(a) * r, Math.sin(a) * r)); return [p.x, p.y, p.z]; }); }
  }
  function sparks(pts, k, spread) { S.spk.pts.visible = k > 0; if (!k) return; S.spk.set((q, i) => { const p = pts[i % pts.length], ph = (q[0] + E.t * 2.2) % 1, a = q[1] * 6.283; return [p.x - ph * (spread || 6) * (.5 + q[2]), p.y + ph * 1.2 * q[3] - ph * ph * 1.5, p.z + Math.sin(a) * ph * 2]; }); }
  function dirt(at, k, age) { S.dirt.pts.visible = k > 0; if (!k) return; S.dirt.set(q => { const tt = ((q[0] + age * .8) % 1) * 1.4, a = (q[1] - .5) * 2.4; return [at.x + Math.cos(a) * (2 + q[2] * 9) * tt - 3, at.y + Math.max(0, (3 + q[3] * 6) * tt - 4.9 * tt * tt), at.z + Math.sin(a) * (2 + q[2] * 9) * tt]; }); }
  function blowerBlast(k) { if (!k) { K.lv.pts.visible = false; return; } const b = S.bl.localToWorld(S.nozzle.clone()); K.leaves(q => { const ph = (q[0] + E.t * 1.6) % 1, a = q[1] * 6.283; return [b.x - ph * 7 * k, b.y + Math.sin(a) * ph * 1.2 + ph * .4, b.z + Math.cos(a) * ph * 1.6]; }); K.dust(V3(b.x - 3, 0, b.z), .8 * k, E.t); }
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const relMv = (base, p0, p1, t0, t1, u, fov) => E.move([base.x + p0[0], base.y + p0[1], base.z + p0[2]], [base.x + p1[0], base.y + p1[1], base.z + p1[2]], [base.x + t0[0], base.y + t0[1], base.z + t0[2]], [base.x + t1[0], base.y + t1[1], base.z + t1[2]], u, fov);
  const jface = p => p.head.getWorldPosition(V3());
  const sky = () => { K.yardGroup.visible = true; };
  // flying: plane over the suburb at altitude
  const FLY = [-60, 120, 140];

  const beats = [
    [ // 0 Your friend Jacob wants to fly his whole school to the beach.
      (E, u, s) => { setP(0); sunAt(0, RZ); K.walk(K.j, [20, RZ + 4.6], [6, RZ + 4.6], s, { speed: 1.25, start: .3, faceTo: -Math.PI / 2 });
        mv([27, 1.6, RZ + 9], [25.5, 1.6, RZ + 8.6], [12, .6, RZ + 2.5], [9, .6, RZ + 2.5], E.smooth(u), 50); },
      // He lines up hundreds of lawn chairs and straps a leaf blower to the back.
      (E, u, s) => { setP(0); sunAt(0, RZ); blAt(); const j = K.jacob(-30.32, RZ + .45, Math.PI / 2, 'stand', 'focus', E.t, .08);
        const st = S.bl.localToWorld(V3(.22, .78, 0)); j.act('pull', E.t - W(0, 'straps') + .2, { at: st });
        mv([-29.0, 1.8, RZ + 4.4], [-29.3, 1.7, RZ + 4.0], [-30.4, .95, RZ + .4], [-30.4, .9, RZ + .4], E.smooth(u), 46); },
      // Boom, he has a jumbo jet.
      (E, u, s) => { setP(0); sunAt(0, RZ); blAt(); const j = K.jacob(-31.4, RZ + 1.2, -Math.PI / 2 + .9, 'stand', 'proud', E.t, .08); j.act('present', E.t - W(0, 'jet'), { side: 'R' });
        mv([-42, 6, RZ + 9.5], [-41, 6.8, RZ + 9], [-26, -.5, RZ + .5], [-24, -.5, RZ + .5], E.smooth(u), 50); },
      // The blower whines... and nothing moves.
      (E, u, s) => { setP(0); sunAt(0, RZ); blAt(); const on = E.cl((E.t - W(0, 'whines') + .3) / .6, 0, 1); blowerBlast(on);
        S.chairs.position.x = Math.sin(E.t * 60) * .004 * on; const j = K.jacob(S.rowX(44) - .05, S.cols[5] + RZ, -Math.PI / 2 + Math.PI, 'sit', E.t > W(0, 'nothing') ? 'tired' : 'focus', E.t, .2);
        j.root.rotation.y = Math.PI / 2;
        mv([-24.5, 2.2, RZ + 5.5], [-25, 2.0, RZ + 5.0], [-30.5, .7, RZ + .2], [-30.5, .7, RZ + .2], E.smooth(u), 46); },
      // Jacob. Come on, bro.
      (E, u, s) => { setP(0); sunAt(0, RZ); blAt(); blowerBlast(.5); const j = K.jacob(S.rowX(44) - .05, S.cols[5] + RZ, Math.PI / 2, 'sit', 'tired', E.t, .2); j.act('facepalm', E.t - W(0, 'Come') - .2, { side: 'R' });
        j.root.updateMatrixWorld(true); const h = jface(j); E.look(h.x + 1.45, h.y + .05, h.z + .55, h.x, h.y - .06, h.z, 40); }
    ],
    [ // 1 So he wraps the rows in one long aluminum tube with a round nose.
      (E, u, s) => { sunAt(0, RZ); const lift = E.easeOutBack(E.cl(s / 1.1, 0, 1), .8);
        setP(1, { chairs: true, frames: true }); S.chairs.visible = true; S.chairs.position.y = (H1 - 1.8) * lift;
        S.tres.forEach(t => { t.scale.y = Math.max(.01, lift); t.position.y = -H1 * (1 - lift); });
        const fr = E.cl((s - .9) / .5, 0, 1); S.frames.visible = fr > 0; S.frames.scale.setScalar(Math.max(.01, fr));
        S.secs.forEach((m, i) => { const k = E.easeOutBack(E.cl((s - 1.4 - i * .2) / .45, 0, 1), 1.2); m.visible = k > .01; m.scale.set(1, Math.max(.01, k), Math.max(.01, k)); if (m.userData.ring) m.userData.ring.visible = k > .99; });
        const kh = E.easeOutBack(E.cl((s - 3.2) / .45, 0, 1)); S.hump.visible = kh > .01; S.hump.scale.setScalar(Math.max(.01, kh)); S.wins.visible = S.fair.visible = s > 3.5; S.radome.visible = s > 3.4;
        if (s > 3.9) S.frames.visible = false; S.chairs.visible = s < 3.9;
        const j = K.jacob(14, RZ + 8.5, Math.PI - .6, 'stand', 'focus', E.t); if (s < 1.5) j.act('point', s - .6, { side: 'R' }); else j.act('present', s - 3.6, { side: 'R' });
        mv([44, 7.5, RZ + 17], [42.5, 8, RZ + 16.5], [-4, 3.5, RZ], [-6, 3.5, RZ], E.smooth(u), 52); },
      // This is the fuselage. A tube is light, but really stiff.
      (E, u, s) => { sunAt(0, RZ); setP(1); const j = K.jacob(20.4, RZ + 3.85, Math.PI, 'stand', 'focus', E.t);
        const a = PW(20.0, -1.45, 3.12), b = PW(20.9, -1.45, 3.12); j.act('push', E.t - W(1, 'stiff') + .6, { at: [a, b], strain: 1 });
        mv([30, 2.6, RZ + 13.5], [28.5, 2.4, RZ + 12.5], [14, 4.2, RZ], [14, 4.1, RZ], E.smooth(u), 50); }
    ],
    [ // 2 But a tube can't fly.
      (E, u, s) => { sunAt(0, RZ); setP(1); const j = K.jacob(4, RZ + 9, Math.PI, 'stand', 'calm', E.t); j.act('jump', E.t - W(2, 'fly') + .3, { land: .55 });
        const air = E.t - W(2, 'fly') + .3; if (air > 0 && air < .55) j.root.position.y = Math.sin(air / .55 * Math.PI) * .35;
        mv([-20, 3.2, RZ + 38], [-18, 3.4, RZ + 36], [2, 3.5, RZ], [2, 3.5, RZ], E.smooth(u), 52); },
      // It's giving giant soda can.
      (E, u, s) => { sunAt(0, RZ); setP(1); const j = K.jacob(-40.5, RZ + 4.5, -Math.PI / 2 - .5, 'stand', 'tired', E.t); j.act('shrug', E.t - W(2, 'soda'));
        mv([-50, 3.2, RZ + 9], [-49, 3.0, RZ + 8], [-34, 4.4, RZ], [-34, 4.4, RZ], E.smooth(u), 50); }
    ],
    [ // 3 So he bolts on huge wings that angle backward.
      (E, u, s) => { sunAt(0, RZ); setP(3); S.wings.forEach((w, i) => { const k = E.easeOutBack(E.cl((s - .3 - i * .5) / 1.3, 0, 1), .9); w.position.z = (1 - k) * 30 * (i ? -1 : 1); w.visible = k > .001; });
        const hb = E.t > W(3, 'backward') ? 1 : 0; if (s > 1.9 && s < 2.4) E.shake = .05;
        const j = K.jacob(9, RZ + 6.0, Math.PI - .3, 'stand', 'focus', E.t); j.act('hammer', ((s % .7) - .35), { at: PW(8.0, -2.5, 3.5) });
        mv([10, 42, RZ + 62], [8, 46, RZ + 58], [-4, 0, RZ], [-4, 0, RZ], E.smooth(u), 52); },
      // This is a swept wing.
      (E, u, s) => { sunAt(0, RZ); setP(3); mv([-2, 58, RZ + 4], [-2, 60, RZ + 3], [-4, 0, RZ - 1], [-4, 0, RZ - 1], E.smooth(u), 52); },
      // It lets the plane fly close to the speed of sound with less drag.
      (E, u, s) => { sunAt(0, RZ); setP(3); airflow(1, 'wing'); mv([-30, 12, RZ + 36], [-31, 11, RZ + 34], [-8, 3, RZ + 16], [-8, 3, RZ + 16], E.smooth(u), 48); }
    ],
    [ // 4 But a leaf blower can't push all that.
      (E, u, s) => { sunAt(0, RZ); setP(3); blAt(-21.6, .05, RZ + 1.6, 0); blowerBlast(1); const j = K.jacob(-21.98, RZ - .1, Math.PI / 2, 'stand', E.t > W(4, 'push') ? 'pain' : 'focus', E.t);
        const a = PW(-21.37, 1.05 - H1, .73), b = PW(-21.37, 1.05 - H1, -.73); j.act('push', E.t - W(4, 'blower') + .2, { at: [a, b], strain: 1 });
        mv([-28.5, 2.3, RZ + 6.5], [-28.0, 2.2, RZ + 6.0], [-22, 1.3, RZ + .3], [-22, 1.3, RZ + .3], E.smooth(u), 48); }
    ],
    [ // 5 So he hangs four engines under the wings.
      (E, u, s) => { sunAt(0, RZ); setP(5, { fan: 0 }); S.engs.forEach((e, i) => { const k = E.easeOutBack(E.cl((s - .3 - i * .45) / 1.1, 0, 1), 1.0); e.position.y = e.userData.home[1] - (1 - k) * 4; e.visible = k > .001; if (k > .97 && k < 1.02) E.shake = .04; });
        const j = K.jacob(6, RZ + 17, Math.PI - .5, 'stand', 'focus', E.t); j.act('point', s - .4, { side: 'R' });
        mv([28, 9, RZ + 44], [26, 10, RZ + 42], [-2, 2, RZ + 8], [-2, 2.4, RZ + 8], E.smooth(u), 52); },
      // A big fan in front blows most of the air around the hot core.
      (E, u, s) => { sunAt(0, RZ); setP(5, { fan: E.cl(s / 1.5, 0, 1) }); airflow(1, 'fan'); const e = S.engs[1]; e.updateMatrixWorld(true);
        const c = e.localToWorld(V3(-1, 0, 0)); E.look(c.x + 7.5, c.y + 2.0, c.z + 9.5 * Math.sign(e.position.z) * -1 * -1, c.x, c.y, c.z, 46); },
      // This is a turbofan.
      (E, u, s) => { sunAt(0, RZ); setP(5, { fan: 1 }); const e = S.engs[0]; e.updateMatrixWorld(true); const c = e.localToWorld(V3(-1.8, 0, 0));
        mv([c.x + 7, c.y + .4, c.z + 6.5], [c.x + 6.4, c.y + .5, c.z + 6.2], [c.x, c.y, c.z], [c.x, c.y, c.z], E.smooth(u), 46); }
    ],
    [ // 6 But at the end of the runway,
      (E, u, s) => { const x = 40 + 0.5 * 9 * s * s; sunAt(x, RZ); setP(5, { x, fan: 1, pilot: true }); K.dust(V3(x - 40, 0, RZ), .5, E.t);
        mv([x + 30, 3, RZ + 42], [x + 34, 3, RZ + 42], [x, 4, RZ], [x + 6, 4, RZ], u, 54); },
      // it still won't lift off.
      (E, u, s) => { const v0 = 38, a = 9.0, tt = Math.max(0, s), xg = 250, x = Math.min(330, 200 + v0 * tt - .5 * a * tt * tt * (200 + v0 * tt > xg ? 1 : 0));
        const xx = (() => { const t1 = (xg - 200) / v0; if (tt < t1) return 200 + v0 * tt; const d = tt - t1, dec = 14; return xg + Math.max(0, v0 * Math.min(d, v0 / dec) - .5 * dec * Math.min(d, v0 / dec) ** 2); })();
        const gr = xx > 264, k = gr ? 1 : 0; sunAt(xx, RZ); setP(5, { x: xx, fan: 1, pilot: true, pitch: gr ? -.035 + E.wobble(tt, .01, 2, 2) : 0, y: gr ? -.35 : 0 });
        if (gr) dirt(V3(xx + 20, 0, RZ), 1, E.t); else S.dirt.pts.visible = false; if (gr && xx < 320) E.shake = .08;
        look([300, 4, RZ + 46], [xx + 6, 4, RZ], 54); },
      // Bro thought he cooked.
      (E, u, s) => { sunAt(302, RZ); setP(5, { x: 302, fan: .2, pitch: -.035, y: -.35 }); dirt(V3(322, 0, RZ), .3, E.t + 3);
        const j = K.jacob(339, RZ + 5.2, -.4, 'stand', 'tired', E.t); j.act('scratchHead', E.t - W(6, 'cooked') + .5, { side: 'R' }); j.root.updateMatrixWorld(true);
        const h = jface(j); E.look(h.x + .4, h.y + .1, h.z + 2.6, h.x - .3, h.y - .3, h.z - 1, 42); }
    ],
    [ // 7 So he adds panels that slide out of the wing's front and back edges,
      (E, u, s) => { sunAt(0, RZ); const fl = E.easeOutBack(E.cl((s - .5) / 1.8, 0, 1), .6); setP(7, { flaps: fl });
        const j = K.jacob(-15, RZ - 17.5, 2.4, 'stand', 'focus', E.t); j.act('point', s - .4, { side: 'R', dir: [.3, .75, .6] });
        mv([-27, 10, RZ - 27], [-26, 10.5, RZ - 26], [-9, 3, RZ - 13], [-9, 3, RZ - 13], E.smooth(u), 50); },
      // making it bigger and more curved for slow flight.
      (E, u, s) => { sunAt(0, RZ); setP(7, { flaps: 1 }); mv([-18.5, 6.4, RZ - 21.5], [-18.0, 6.3, RZ - 21.0], [-11.5, 4.1, RZ - 16], [-11.5, 4.1, RZ - 16], E.smooth(u), 46); },
      // These are slats and flaps.
      (E, u, s) => { sunAt(0, RZ); setP(7, { flaps: 1 }); mv([-25, 10, RZ - 25], [-24, 10.4, RZ - 24.5], [-10, 3.8, RZ - 14], [-10, 3.8, RZ - 14], E.smooth(u), 46); }
    ],
    [ // 8 But up in the air,
      (E, u, s) => { const x = FLY[0] + s * 60; sunAt(x, FLY[2]); setP(7, { flaps: .4, x, z: FLY[2], h: FLY[1], pilot: true, pitch: .05, fan: 1, tres: true });
        mv([x - 70, FLY[1] - 8, FLY[2] + 60], [x - 40, FLY[1] - 6, FLY[2] + 70], [x, FLY[1], FLY[2]], [x, FLY[1], FLY[2]], u, 50); },
      // the nose keeps bobbing up and down.
      (E, u, s) => { const x = FLY[0] + 160 + s * 60, amp = E.cl(.06 + s * .05, 0, .2), p = Math.sin(s * 3.2) * amp; sunAt(x, FLY[2]);
        setP(7, { flaps: .4, x, z: FLY[2], h: FLY[1] + Math.cos(s * 3.2) * amp * 18, pilot: true, pface: 'scared', pitch: p, fan: 1 });
        look([x + 10, FLY[1] - 4, FLY[2] + 120], [x + 4, FLY[1], FLY[2]], 50); }
    ],
    [ // 9 So he adds a small wing and a tall fin at the tail.
      (E, u, s) => { sunAt(0, RZ); setP(9, { flaps: 0 }); const kh = E.easeOutBack(E.cl((s - .3) / 1.1, 0, 1), 1.0), kf = E.spring(s - 1.4, 1.6, .5);
        S.hs.position.x = -(1 - kh) * 18; S.hs.visible = kh > .001; S.fin.position.y = (1 - Math.min(1.2, kf)) * 16; S.fin.visible = s > 1.4; if (s > 1.95 && s < 2.25) { E.shake = .06; K.dust(V3(-30, 0, RZ), .6, E.t); }
        const j = K.jacob(-30, RZ + 15, Math.PI - .7, 'stand', 'focus', E.t); j.act(s < 1.6 ? 'point' : 'present', s < 1.6 ? s - .4 : s - 2.6, { side: 'R' });
        mv([-6, 8, RZ + 50], [-7, 9, RZ + 48], [-30, 6, RZ], [-30, 6.5, RZ], E.smooth(u), 52); },
      // These are stabilizers.
      (E, u, s) => { sunAt(0, RZ); setP(9); mv([-12, 9, RZ + 22], [-13, 9.5, RZ + 21], [-31, 8, RZ], [-31, 8.3, RZ], E.smooth(u), 48); },
      // They keep the nose steady.
      (E, u, s) => { const x = FLY[0] + s * 60; sunAt(x, FLY[2]); setP(9, { x, z: FLY[2], h: FLY[1], pilot: true, pface: 'happy', fan: 1, tres: true });
        mv([x + 2, FLY[1] + 2, FLY[2] + 110], [x + 8, FLY[1] + 2, FLY[2] + 110], [x, FLY[1], FLY[2]], [x + 6, FLY[1], FLY[2]], u, 50); }
    ],
    [ // 10 But when he lands,
      (E, u, s) => { const x = -40 + s * 30, hh = Math.max(H1, H1 + 14 - s * 4.6); sunAt(x, RZ); setP(9, { x, h: hh, pilot: true, fan: .6, flaps: 1, pitch: .06 });
        mv([x + 70, 3, RZ + 40], [x + 60, 3, RZ + 38], [x, hh, RZ], [x, hh - 2, RZ], E.smooth(u), 52); },
      // the tiny tires pop under all that weight.
      (E, u, s) => { const tp = W(10, 'pop') - .15, d = E.t - tp, pop = d > 0; const x = 40 + s * 4; sunAt(x, RZ);
        const drop = pop ? Math.min(HPOP - H1, (HPOP - H1) * E.cl(d / .18, 0, 1)) + E.wobble(d, .05, 4, 5) : 0;
        setP(9, { x, h: H1 + drop, pilot: true, fan: .4, flaps: 1, pop: pop });
        if (pop && d < .9) { const tg = S.tres[1].userData.tyres[1]; tg.updateMatrixWorld(true); const c = tg.getWorldPosition(V3()); S.chunks.pts.visible = true; S.chunks.set(q => { const a = q[0] * 6.283, v = 2 + q[1] * 4; return [c.x + Math.cos(a) * v * d, c.y + Math.max(-c.y, (2 + q[2] * 4) * d - 4.9 * d * d), c.z + Math.sin(a) * v * d]; }); if (d < .25) E.shake = .14; }
        const tg = S.tres[1].userData.tyres[1]; tg.updateMatrixWorld(true); const c = tg.getWorldPosition(V3());
        look([c.x + 1.2, .32, c.z + 1.7], [c.x, -.2, c.z], 44); },
      // That's an L.
      (E, u, s) => { const v = Math.max(0, 22 - s * 7), x = 60 + 22 * s - 3.5 * s * s; sunAt(x, RZ); setP(9, { x, h: HPOP, pilot: false, flaps: 1, pop: true, fan: .2 });
        if (v > 0) sparks(S.tres.map(t => t.userData.tyres[0].getWorldPosition(V3())), v / 22, 6); const j = K.jacob(x + 40, RZ - 26, -Math.PI / 2 - .7, 'stand', 'tired', E.t);
        j.act('facepalm', E.t - W(10, 'L') + .1, { side: 'R' });
        look([x + 46, 3.2, RZ - 36], [x + 18, 3.2, RZ - 8], 52); }
    ],
    [ // 11 So he adds big sets of wheels on strong legs
      (E, u, s) => { sunAt(0, RZ); const g = E.cl((s - .4) / 2.4, 0, 1), ge = E.smooth(g), a = (1 - ge) * 1.5, hn = 3.1 + (H2 - 3.1 - .63) * Math.cos(a) + .63;
        const h = Math.max(HPOP, Math.min(H2, hn)); setP(11, { gear: ge, h, tres: true, pop: true, flaps: 0 }); S.tres.forEach(t => { t.position.y = -(h - HPOP); });
        if (s > 2.7 && s < 3.0) E.shake = .05;
        const j = K.jacob(11, RZ + 10, Math.PI - .4, 'stand', s > 3 ? 'happy' : 'focus', E.t); j.act(s < 2.6 ? 'point' : 'cheer', s < 2.6 ? s - .5 : s - 3.1, { side: 'R', dir: [-.6, -.2, .77] });
        mv([24, 2.2, RZ + 20], [23, 2.4, RZ + 19], [2, 2.5, RZ], [2, 3.0, RZ], E.smooth(u), 52); },
      // that fold into the belly.
      (E, u, s) => { const x = FLY[0] + 200 + s * 50; sunAt(x, FLY[2]); const g = 1 - E.smooth(E.cl((s - .3) / 1.6, 0, 1)); setP(11, { x, z: FLY[2], h: FLY[1], gear: g, air: true, fan: 1, pitch: .05 });
        mv([x - 10, FLY[1] - 22, FLY[2] + 26], [x + 2, FLY[1] - 22, FLY[2] + 26], [x, FLY[1] - 2, FLY[2]], [x + 6, FLY[1] - 2, FLY[2]], u, 50); },
      // This is the landing gear.
      (E, u, s) => { sunAt(0, RZ); setP(11); mv([5.4, 1.2, RZ + 11.5], [5.0, 1.3, RZ + 11.0], [.5, 1.2, RZ + 5.6], [.5, 1.2, RZ + 5.6], E.smooth(u), 46); }
    ],
    [ // 12 He's so locked in, he parks one wing right over your neighbor's pool.
      (E, u, s) => { S.trees.forEach(t => t.visible = false); const k = E.smooth(E.cl(s / 3.2, 0, 1)); const x = PX - (1 - k) * 8 * Math.cos(PYAW), z = PZ + (1 - k) * 8 * Math.sin(PYAW);
        sunAt(30, 15); setP(11, { x, z, yaw: PYAW, fan: .3 * (1 - k) });
        mv([13.5, 2.1, -9.5], [13.8, 2.2, -9.0], [24, 5.5, 8], [24, 5.5, 8], E.smooth(u), 54); },
      // Great job, Jacob. You built a jumbo jet. What should he build next?
      (E, u, s) => { S.trees.forEach(t => t.visible = false); sunAt(30, 15); setP(11, { x: PX, z: PZ, yaw: PYAW });
        const j = K.jacob(16.6, 3.6, Math.PI - .55, 'wave', 'happy', E.t);
        mv([13.0, 2.0, -7.5], [12.8, 2.3, -8.5], [21, 4.5, 6], [21, 5.0, 6], E.smooth(u), 56); }
    ]
  ];
  const cuts = [['He', 'Boom', 'whines', 'Jacob'], ['fuselage'], ["It's"], ['This', 'It'], [], ['A', 'This'], ['it', 'Bro'], ['making', 'These'], ['nose'], ['These', 'They'], ['tiny', "That's"], ['fold', 'This'], ['Great']];
  const pre = () => { K.reset(); S.trees && S.trees.forEach(t => t.visible = true); S.chairs.position.set(0, 0, RZ); S.chairs.visible = false;
    [S.air, S.airC, S.spk, S.chunks, S.dirt, S.heat].forEach(p => p.pts.visible = false); S.P.visible = false;
    S.secs.forEach(m => m.scale.setScalar(1)); S.hump.scale.setScalar(1); S.frames.scale.setScalar(1); S.radome.visible = true; };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); sunAt(0, RZ); setP(11, { flaps: 0 }); look([34, 9, RZ + 52], [-2, 5, RZ], 52); },
    (E_, u, s) => { pre(); sunAt(0, RZ); setP(11, { flaps: 0 }); look([30, 4, RZ + 16], [14, 4.5, RZ], 50); },
    (E_, u, s) => { pre(); sunAt(0, RZ); setP(11, { fan: 1 }); const e = S.engs[0]; e.updateMatrixWorld(true); const c = e.localToWorld(V3(-1.8, 0, 0)); look([c.x + 7, c.y + .4, c.z + 6.5], [c.x, c.y, c.z], 46); },
    (E_, u, s) => { pre(); sunAt(0, RZ); setP(0); const j = K.jacob(S.rowX(44) - .05, S.cols[5] + RZ, Math.PI / 2, 'sit', 'calm', E.t, .2); j.root.updateMatrixWorld(true); const h = jface(j); E.look(h.x + 1.45, h.y + .05, h.z + .55, h.x, h.y - .06, h.z, 40); },
    (E_, u, s) => { pre(); sunAt(0, RZ); setP(0); look([-24.5, 2.2, RZ + 5.5], [-30.5, .7, RZ + .2], 46); },
  ];
  return { setup, beats, cuts, heroShots };
})();
