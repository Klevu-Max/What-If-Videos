/* Jacob builds a monster truck (build format). Set: the backyard (E.buildWorld, no river).
   Real reference (Wikipedia "Monster truck", HowStuffWorks "How Monster Jam works"): competition trucks are about 12 ft (3.7 m) tall
   and weigh around 10,000-12,000 lb; tires are 66 in (1.68 m) tall, 43 in (1.09 m) wide on 25 in rims; a custom welded TUBE CHASSIS;
   FOUR-LINK suspension with long NITROGEN-charged shock absorbers (two per wheel); axles from heavy military trucks / school buses with
   PLANETARY gear reduction in the hubs (sun gear, planet gears in a carrier, fixed ring gear: slower, stronger); a supercharged V8
   mounted behind the driver (the blower = SUPERCHARGER, a belt-driven pump that forces extra air into the engine); hydraulic steering
   on front AND rear axles (FOUR-WHEEL STEERING, rear by a switch); a ROLL CAGE around the centre driver seat; a light removable
   FIBERGLASS body shell.
   Our model: wheelbase 3.5 m, track 2.6 m (tyre centres), tyres 1.68 x 1.09 m with chevron lugs on beadlock rims, chassis rails at
   ~1.35 m, centre seat, overall ~5.4 m long, 3.7 m wide, ~3.5 m tall with the body. Paint: orange-red chassis, deep metallic blue body.
   STAGE CHAIN (one visible change each):
     0 riding lawn mower with four giant tyres bolted on (axle spacers)   -> hits the ramp, mower folds in half
     1 + welded tube chassis around the mower engine + seat, tyres moved out to its corners, beam axles bolted straight on
     2   jump: lands, slams down, Jacob bounces out of the seat
     3 + four-link bars + 8 long nitrogen shocks (with reservoirs): landing soaked up
     4   little mower engine can't turn the giant tyres (puffs smoke, tyres still)
     5 + planetary hubs on all four wheels (cutaway: sun, planets, ring)
     6   moves... slowly
     7 + V8 with supercharger, belt and scoop drops in (mower engine lifted out), zoomie headers
     8   long truck can't turn tight, plows through the garden fence
     9 + rear steering cylinders: rear wheels steer opposite, tight circle
    10   jump, lands on its side, rolls over (no cage)
    11 + roll cage welded around the seat
    12 + fiberglass pickup body drops on; jump over the neighbor's pool, rear tyres splash the far end; hero */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const WB = 1.75, TRK = 1.3, RT = .84, TW = 1.09;
  let M;
  const BGU = () => THREE.BufferGeometryUtils;
  function Merger() { const list = []; return {
    tube(a, b, r, seg) { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(); const g = new T.CylinderGeometry(r, r, L, seg || 12);
      g.applyMatrix4(new T.Matrix4().compose(V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), v.normalize()), V3(1, 1, 1))); list.push(g); },
    add(g) { list.push(g); },
    geo() { const P = [], N = [], U = []; list.forEach(q => { q = q.index ? q.toNonIndexed() : q; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); U.push(...q.attributes.uv.array); });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return g; },
    done(parent, mat) { if (!list.length) return null; const U = BGU(); let g = null;
      if (U && U.mergeBufferGeometries) g = U.mergeBufferGeometries(list.map(q => { q = q.index ? q.toNonIndexed() : q; if (q.attributes.uv2) q.deleteAttribute('uv2'); return q; }), false);
      if (!g) { list.forEach(q => E.mesh(q, mat, parent, 0, 0, 0)); return null; } return E.mesh(g, mat, parent, 0, 0, 0); } }; }
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 12), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const setTube = (m, a, b) => { const v = V3(b.x - a.x, b.y - a.y, b.z - a.z), L = Math.max(.001, v.length()); m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); m.scale.set(1, L, 1); };
  const unitTube = (g, r, mat, seg) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, seg || 14), mat); m.castShadow = true; g.add(m); return m; };

  function mats() {
    M = {
      rub: K.real('rubber', 0x1d1e21, { repeat: [3, 3], dirt: .3 }), rim: K.real('paint', 0x8f969d, { dirt: .2 }), rimD: K.real('paint', 0x2c2f34, { dirt: .2 }),
      ch: K.real('paint', 0xc8502a, { dirt: .25, repeat: [2, 2] }), steel: K.real('metal', 0x9aa1a8, { dirt: .2 }), chrome: K.real('chrome', 0xd8dde2), alu: K.real('metal', 0xc9ced3),
      dark: K.real('paint', 0x2a2d32, { dirt: .2 }), blk: K.real('plastic', 0x1c1d20), blue: K.real('paint', 0x1d4f93, { dirt: .12 }), white: K.real('paint', 0xeef0f2, { dirt: .1 }),
      gold: K.real('metal', 0xc9a23a), seat: K.real('fabric', 0x26282d), belt: K.real('fabric', 0xd0402a), mowr: K.real('paint', 0xb3392c, { dirt: .3 }), deck: K.real('paint', 0x3a3d42, { dirt: .4 }),
      wood: K.real('wood', 0xa98559, { repeat: [1, 1], dirt: .3 }), glass: K.glass(0x2f4a62), lens: E.std(0xfff6dc, { emissive: 0xfff0c0, emissiveIntensity: .5, roughness: .1 }),
      red: E.std(0xd8241c, { emissive: 0x8a0a06, emissiveIntensity: .4 }), engine: K.real('metal', 0x55595f, { dirt: .3 }), hose: K.real('rubber', 0x111214),
    };
  }
  /* ---------- 66 in tyre on a beadlock rim; returns {g (steer pivot), spin} ---------- */
  let TYRE = null, LUGS = null;
  function wheel(parent, x, z, side) {
    if (!TYRE) { TYRE = K.lathe([[.33, -.5], [.55, -.535], [.72, -.52], [.8, -.47], [.835, -.32], [.845, -.1], [.845, .1], [.835, .32], [.8, .47], [.72, .52], [.55, .535], [.33, .5]], 64); TYRE.rotateX(Math.PI / 2);
      const L = new Merger(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; [-1, 1].forEach(s => { const g = new T.BoxGeometry(.11, .07, .36); g.rotateY(s * .55); g.translate(0, .865, s * .24); g.rotateZ(a + (s > 0 ? Math.PI / 28 : 0)); L.add(g); });
        const sh = new T.BoxGeometry(.08, .05, .14); sh.translate(0, .84, .47); sh.rotateZ(a); L.add(sh); const sh2 = new T.BoxGeometry(.08, .05, .14); sh2.translate(0, .84, -.47); sh2.rotateZ(a); L.add(sh2); }
      LUGS = L.geo(); }
    const g = new T.Group(); g.position.set(x, RT, z); parent.add(g); const spin = new T.Group(); g.add(spin);
    E.mesh(TYRE, M.rub, spin, 0, 0, 0); E.mesh(LUGS, M.rub, spin, 0, 0, 0);
    const o = side; // +1 outside is +z
    const rim = E.mesh(K.lathe([[.0, .02], [.2, .02], [.26, -.08], [.33, -.12], [.34, -.48], [.36, -.5]], 40), M.rim, spin, 0, 0, 0); rim.rotation.x = o > 0 ? -Math.PI / 2 : Math.PI / 2; rim.position.z = o * .48;
    const bl = E.mesh(new T.TorusGeometry(.35, .035, 10, 48), M.rimD, spin, 0, 0, o * .5); const bp = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; bp.push([Math.cos(a) * .35, Math.sin(a) * .35, o * .54]); } K.bolts(spin, bp, .016);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; E.mesh(new T.CylinderGeometry(.03, .03, .05, 10), M.rimD, spin, Math.cos(a) * .2, Math.sin(a) * .2, o * .5).rotation.x = Math.PI / 2; }
    const tx = K.decal('66 x 43-25', .5, .08, '#1d1e21', '#9a9ea3'); tx.position.set(0, -.6, o * .54); if (o < 0) tx.rotation.y = Math.PI; spin.add(tx);
    // planetary hub (stage 5+): cover with bolts + an inner cutaway gear set for the close-up
    const hub = new T.Group(); hub.position.z = o * .5; spin.add(hub);
    E.mesh(new T.CylinderGeometry(.2, .22, .2, 40), M.dark, hub, 0, 0, o * .1).rotation.x = Math.PI / 2; const cv = E.mesh(new T.CylinderGeometry(.16, .2, .05, 40), M.alu, hub, 0, 0, o * .22); cv.rotation.x = Math.PI / 2;
    const hb = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; hb.push([Math.cos(a) * .18, Math.sin(a) * .18, o * .21]); } K.bolts(hub, hb, .013);
    const gs = new T.Group(); gs.position.z = o * .24; hub.add(gs); gs.visible = false;
    const gear = (r, n, w, mat) => { const gg = new T.Group(); E.mesh(new T.CylinderGeometry(r, r, w, 32), mat, gg, 0, 0, 0).rotation.x = Math.PI / 2; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const t = E.mesh(new T.BoxGeometry(.025, .03, w), mat, gg, Math.cos(a) * (r + .012), Math.sin(a) * (r + .012), 0); t.rotation.z = a; } return gg; };
    const ring = new T.Group(); gs.add(ring); E.mesh(new T.TorusGeometry(.185, .02, 8, 48), M.steel, ring, 0, 0, 0); for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; const t = E.mesh(new T.BoxGeometry(.02, .025, .05), M.steel, ring, Math.cos(a) * .164, Math.sin(a) * .164, 0); t.rotation.z = a; }
    const sun = gear(.05, 10, .06, M.gold); gs.add(sun); const pl = [0, 1, 2].map(i => { const p = gear(.045, 9, .05, M.chrome); gs.add(p); return p; });
    const car = E.mesh(new T.CylinderGeometry(.11, .11, .01, 3), M.dark, gs, 0, 0, -o * .03); car.rotation.x = Math.PI / 2;
    return { g, spin, hub, gs, sun, pl, cv, side: o };
  }
  /* ---------- the truck ---------- */
  function truck() {
    const tk = S.tk = K.prop(new T.Group()); tk.rotation.order = 'YZX';
    const spr = S.spr = new T.Group(); tk.add(spr);
    S.wh = [[WB, TRK], [WB, -TRK], [-WB, TRK], [-WB, -TRK]].map(q => wheel(tk, q[0], q[1], Math.sign(q[1])));
    // beam axles with differential housings (unsprung)
    S.axl = [WB, -WB].map(x => { const a = new T.Group(); a.position.set(x, RT, 0); tk.add(a); const t = E.mesh(new T.CylinderGeometry(.09, .09, 2.2, 24), M.dark, a, 0, 0, 0); t.rotation.x = Math.PI / 2;
      E.mesh(new T.SphereGeometry(.26, 32, 20), M.dark, a, 0, 0, 0).scale.set(1, 1, .8); E.mesh(new T.CylinderGeometry(.2, .2, .06, 32), M.steel, a, x > 0 ? -.2 : .2, 0, 0).rotation.z = Math.PI / 2;
      [-1, 1].forEach(s => { E.mesh(new T.CylinderGeometry(.14, .14, .2, 24), M.dark, a, 0, 0, s * 1.05).rotation.x = Math.PI / 2; box(a, .14, .1, .18, .01, M.steel, 0, .14, s * .78); box(a, .14, .1, .18, .01, M.steel, 0, .14, s * .5); });
      const lb = K.decal('PLANETARY', .3, .07, '#2a2d32', '#c9a23a'); lb.position.set(0, .15, .91); a.add(lb); return a; });
    // tube chassis (sprung): rails, cross tubes, triangulation, shock towers, front hoop
    const chs = S.chs = new T.Group(); spr.add(chs);
    { const C = new Merger(), r = .045; const y0 = 1.25, y1 = 1.75;
      [-1, 1].forEach(s => { C.tube([-2.4, y0, s * .55], [2.4, y0, s * .55], r); C.tube([-2.1, y1, s * .55], [1.6, y1, s * .55], r * .9); C.tube([2.4, y0, s * .55], [2.55, y0 + .35, s * .45], r * .8);
        for (let i = 0; i <= 6; i++) { const x = -2.1 + i * 3.7 / 6; C.tube([x, y0, s * .55], [x, y1, s * .55], r * .8); if (i < 6) C.tube([x, y0, s * .55], [x + 3.7 / 6, y1, s * .55], r * .7); }
        [WB, -WB].forEach(x => { C.tube([x - .35, y1, s * .55], [x, 2.15, s * 1.0], r * .8); C.tube([x + .35, y1, s * .55], [x, 2.15, s * 1.0], r * .8); C.tube([x, y0, s * .55], [x, 2.15, s * 1.0], r * .8); }); });
      [-2.4, -2.1, -1.0, 0, 1.0, 1.6, 2.4].forEach(x => C.tube([x, x === 2.4 || x === -2.4 ? 1.25 : 1.25, -.55], [x, 1.25, .55], r * .85)); [-2.1, 1.6].forEach(x => C.tube([x, 1.75, -.55], [x, 1.75, .55], r * .8));
      C.tube([2.55, 1.6, -.45], [2.55, 1.6, .45], r * .8); [WB, -WB].forEach(x => C.tube([x, 2.15, -1.0], [x, 2.15, 1.0], r * .7));
      C.done(chs, M.ch);
      const fp = E.mesh(new T.BoxGeometry(1.6, .02, 1.05), K.real('metal', 0x7d848b, { repeat: [3, 2] }), chs, -.1, 1.27, 0);   // floor pan
      const gb = []; [-2.1, -1.0, 0, 1.0, 1.6].forEach(x => [-1, 1].forEach(s => gb.push([x, 1.25, s * .6]))); K.bolts(chs, gb, .02);
      const pl = K.decal('JACOB 1', .5, .14, '#c8502a', '#ffffff'); pl.position.set(2.56, 1.42, 0); pl.rotation.y = Math.PI / 2; chs.add(pl); }
    // seat, harness, steering wheel + column, dash
    const cock = S.cock = new T.Group(); spr.add(cock);
    { box(cock, .5, .1, .5, .03, M.seat, .25, 1.35, 0); const bk = box(cock, .1, .75, .5, .03, M.seat, -.02, 1.72, 0); bk.rotation.z = -.12; [-1, 1].forEach(s => box(cock, .42, .14, .06, .02, M.seat, .2, 1.45, s * .25));
      [-1, 1].forEach(s => tube(cock, [.02, 2.05, s * .1], [.3, 1.55, s * .12], .02, M.belt)); tube(cock, [.95, 1.3, 0], [.95, 1.82, 0], .025, M.steel);
      S.swh = new T.Group(); S.swh.position.set(.92, 1.86, 0); S.swh.rotation.z = .55; cock.add(S.swh); const rimw = E.mesh(new T.TorusGeometry(.17, .02, 10, 32), M.blk, S.swh, 0, 0, 0); rimw.rotation.y = Math.PI / 2;
      [0, 2.1, 4.2].forEach(a => { const sp = tube(S.swh, [0, 0, 0], [0, Math.cos(a) * .16, Math.sin(a) * .16], .012, M.steel); }); E.mesh(new T.CylinderGeometry(.04, .04, .05, 16), M.dark, S.swh, 0, 0, 0).rotation.z = Math.PI / 2;
      box(cock, .08, .25, .6, .02, M.dark, 1.08, 1.75, 0); [-.15, 0, .15].forEach(z => E.mesh(new T.CylinderGeometry(.04, .04, .02, 20), M.chrome, cock, 1.035, 1.8, z).rotation.z = Math.PI / 2);
      S.tog = box(cock, .03, .03, .06, .005, M.red, 1.03, 1.68, .22); }
    // small mower engine (stages 0-6) and the V8 (7+)
    S.smallEng = new T.Group(); spr.add(S.smallEng); S.smallEng.position.set(-.9, 1.27, 0);
    { box(S.smallEng, .42, .36, .4, .04, M.engine, 0, .18, 0); E.mesh(new T.CylinderGeometry(.13, .13, .14, 24), M.dark, S.smallEng, 0, .43, 0); for (let i = 0; i < 6; i++) box(S.smallEng, .44, .015, .42, .005, M.engine, 0, .08 + i * .05, 0);
      tube(S.smallEng, [.21, .2, .12], [.4, .2, .3], .03, M.steel); E.mesh(new T.CylinderGeometry(.06, .06, .14, 16), M.dark, S.smallEng, -.25, .25, 0).rotation.z = Math.PI / 2; const lb = K.decal('5.5 HP', .16, .06, '#b3392c', '#fff'); lb.position.set(0, .2, .205); S.smallEng.add(lb); }
    S.v8 = new T.Group(); spr.add(S.v8); S.v8.position.set(-1.25, 1.27, 0);
    { box(S.v8, .75, .45, .6, .04, M.engine, 0, .27, 0); [-1, 1].forEach(s => { const hd = box(S.v8, .7, .16, .28, .03, M.engine, 0, .55, s * .27); hd.rotation.x = -s * .5; const vc = box(S.v8, .72, .07, .22, .03, M.chrome, 0, .66, s * .34); vc.rotation.x = -s * .5;
        for (let i = 0; i < 4; i++) { const x = -.27 + i * .18; const hp = tube(S.v8, [x, .48, s * .42], [x + .05, .3, s * .6], .03, M.chrome); tube(S.v8, [x + .05, .3, s * .6], [x + .05, .95, s * .66], .03, M.chrome); } });
      box(S.v8, .62, .1, .32, .02, M.alu, 0, .74, 0); const bl = box(S.v8, .55, .32, .36, .05, M.alu, 0, .95, 0); for (let i = 0; i < 9; i++) box(S.v8, .57, .015, .38, .004, M.alu, 0, .83 + i * .028, 0);
      const sc = box(S.v8, .5, .14, .4, .04, M.blk, 0, 1.18, 0); [-.12, 0, .12].forEach(z => box(S.v8, .48, .1, .01, .002, M.dark, .0, 1.27, z)); const lb = K.decal('BLOWER', .2, .06, '#c9ced3', '#2a2d32'); lb.position.set(.28, .95, 0); lb.rotation.y = Math.PI / 2; S.v8.add(lb);
      S.pul = [V3(.36, .95, 0), V3(.4, .3, 0)]; S.pulM = S.pul.map(p => { const m = E.mesh(new T.CylinderGeometry(.1, .1, .1, 24), M.alu, S.v8, p.x, p.y, p.z); m.rotation.x = Math.PI / 2; return m; });
      [-1, 1].forEach(s => tube(S.v8, [.42, .95 + s * .0, s * .0 + .0], [.42, .3, 0], .001, M.blk)); S.beltM = [-1, 1].map(s => { const m = unitTube(S.v8, .012, M.hose); setTube(m, V3(.44, .95, s * .1 - 0 + s * -.0 + s * .0 + (s > 0 ? .0 : 0)).add(V3(0, 0, 0)), V3(.48, .3, 0)); m.position.z = s * .0; m.position.x += s * .05; return m; });
      E.mesh(new T.CylinderGeometry(.16, .16, .1, 24), M.dark, S.v8, -.42, .25, 0).rotation.z = Math.PI / 2; tube(S.v8, [.3, .1, .2], [.9, .3, .45], .03, M.hose); }
    // shocks (2 per wheel) + four-link bars: unit tubes in tk space, updated every frame
    S.shk = []; S.links = [];
    S.wh.forEach((w, i) => { const x = w.g.position.x, s = Math.sign(w.g.position.z); [-.18, .18].forEach(dx => { const body = unitTube(tk, .065, M.gold, 24), shaft = unitTube(tk, .03, M.chrome, 16), res = unitTube(tk, .045, M.gold, 16), cap = unitTube(tk, .07, M.dark, 24);
        S.shk.push({ body, shaft, res, cap, lo: V3(x + dx, RT + .1, s * .72), hi: V3(x + dx * .6, 2.15, s * .98) }); }); });
    [WB, -WB].forEach(x => [-1, 1].forEach(s => [[.95, .2], [.75, -.12]].forEach(q => { const m = unitTube(tk, .035, M.steel); S.links.push({ m, a: V3(x, RT + q[1], s * .45), b: V3(x - Math.sign(x) * 1.3, 1.25, s * q[0] * .58) }); })));
    // rear steering cylinders (stage 9+)
    S.rsc = [-1, 1].map(s => { const g = new T.Group(); tk.add(g); const c = unitTube(g, .05, M.gold), r = unitTube(g, .025, M.chrome); return { g, c, r, s }; });
    // roll cage (stage 11+)
    S.cage = new T.Group(); spr.add(S.cage);
    { const C = new Merger(), r = .042; const pts = [[-.15, 1.3, -.5], [-.15, 1.3, .5], [.9, 1.3, -.5], [.9, 1.3, .5]];
      [-1, 1].forEach(s => { C.tube([-.15, 1.3, s * .5], [-.1, 2.45, s * .45], r); C.tube([.95, 1.3, s * .5], [.55, 2.45, s * .45], r); C.tube([-.1, 2.45, s * .45], [.55, 2.45, s * .45], r); C.tube([-.15, 1.85, s * .52], [.9, 1.85, s * .52], r * .9); C.tube([-.15, 1.3, s * .5], [.6, 2.45, s * .45], r * .8); C.tube([-.1, 2.45, s * .45], [-.9, 1.75, s * .55], r * .85); });
      C.tube([-.1, 2.45, -.45], [-.1, 2.45, .45], r); C.tube([.55, 2.45, -.45], [.55, 2.45, .45], r); C.tube([-.1, 2.45, -.45], [.55, 2.45, .45], r * .8); C.tube([-.12, 1.9, -.47], [-.12, 1.9, .47], r * .9); C.done(S.cage, M.ch);
      const pad = E.mesh(new T.CylinderGeometry(.07, .07, .5, 16), M.blk, S.cage, -.1, 2.42, 0); pad.rotation.x = Math.PI / 2; const net = E.mesh(new T.PlaneGeometry(.5, .45), new T.MeshStandardMaterial({ color: 0x1b1d22, transparent: true, opacity: .55, side: T.DoubleSide }), S.cage, .35, 2.05, .5); }
    // fiberglass pickup body (stage 12)
    S.body = new T.Group(); spr.add(S.body);
    { const sh = new T.Shape(); [[2.75, 2.1], [2.82, 2.55], [2.62, 2.78], [1.05, 2.9], [.92, 2.92], [.35, 3.5], [-.62, 3.5], [-.72, 2.95], [-2.65, 2.95], [-2.7, 2.1]].forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); sh.lineTo(2.75, 2.1);
      const g = new T.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 3, curveSegments: 4 }); g.translate(0, 0, -1.1);
      const bm = K.real('paint', 0x1d4f93, { dirt: .12 }); E.mesh(g, bm, S.body, 0, 0, 0);
      box(S.body, 1.85, .05, 2.0, .01, M.dark, -1.72, 2.97, 0); box(S.body, 1.8, .3, 1.95, .02, M.blk, -1.72, 2.8, 0);   // bed liner
      [-1, 1].forEach(s => { const z = s * 1.17; const wn = E.mesh(new T.PlaneGeometry(.55, .45), M.glass, S.body, .25, 3.2, z); wn.rotation.y = s > 0 ? 0 : Math.PI; const wn2 = E.mesh(new T.PlaneGeometry(.35, .42), M.glass, S.body, -.32, 3.2, z); wn2.rotation.y = s > 0 ? 0 : Math.PI;
        const st = E.mesh(new T.PlaneGeometry(4.9, .12), M.white, S.body, -.05, 2.62, z + s * .002); st.rotation.y = s > 0 ? 0 : Math.PI; const st2 = E.mesh(new T.PlaneGeometry(4.9, .04), K.real('paint', 0xe0682a), S.body, -.05, 2.53, z + s * .003); st2.rotation.y = s > 0 ? 0 : Math.PI;
        const dc = K.decal('JACOB', .9, .26, '#1d4f93', '#ffffff'); dc.position.set(.3, 2.38, z + s * .004); dc.rotation.y = s > 0 ? 0 : Math.PI; S.body.add(dc);
        K.panelLine(S.body, [.95, 2.15, z + s * .004], [.95, 2.9, z + s * .004]); K.panelLine(S.body, [-.65, 2.15, z + s * .004], [-.65, 2.92, z + s * .004]); box(S.body, .1, .03, .03, .01, M.chrome, .7, 2.7, z + s * .02);
        box(S.body, .06, .14, .1, .02, M.blk, 1.0, 3.0, s * 1.25); });
      const ws = E.mesh(new T.PlaneGeometry(1.95, .68), M.glass, S.body, .63, 3.21, 0); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-.86); const rw = E.mesh(new T.PlaneGeometry(1.9, .45), M.glass, S.body, -.69, 3.22, 0); rw.rotation.y = -Math.PI / 2;
      const gr = E.mesh(new T.PlaneGeometry(1.4, .3), new T.MeshStandardMaterial({ roughness: .4, metalness: .6, envMap: K.env, map: E.canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#1b1d22'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a9096'; for (let x = 6; x < w; x += 14) c.fillRect(x, 6, 6, h - 12); }) }), S.body, 2.86, 2.4, 0); gr.rotation.y = Math.PI / 2;
      [-1, 1].forEach(s => { const hl = E.mesh(new T.CircleGeometry(.11, 24), M.lens, S.body, 2.86, 2.45, s * .85); hl.rotation.y = Math.PI / 2; const tl = E.mesh(new T.PlaneGeometry(.14, .25), M.red, S.body, -2.77, 2.6, s * .95); tl.rotation.y = -Math.PI / 2; });
      box(S.body, .14, .18, 2.3, .03, M.chrome, 2.86, 2.15, 0); for (let i = 0; i < 4; i++) E.mesh(new T.SphereGeometry(.04, 12, 8), M.lens, S.body, .1 + i * .02, 3.52, -.45 + i * .3); }
    // tiny lawn-mower body (stage 0): its own wheels
    const mw = S.mw = K.prop(new T.Group()); mw.rotation.order = 'YZX';
    S.mwF = new T.Group(); S.mwF.position.set(.0, .55, 0); mw.add(S.mwF); S.mwR = new T.Group(); S.mwR.position.set(.0, .55, 0); mw.add(S.mwR);
    { box(S.mwF, .95, .32, .78, .08, M.mowr, .48, .2, 0); box(S.mwF, .5, .06, .7, .03, M.mowr, .8, .4, 0); const gr = K.decal('MOW 42', .3, .08, '#b3392c', '#fff'); gr.position.set(.96, .22, 0); gr.rotation.y = Math.PI / 2; S.mwF.add(gr);
      tube(S.mwF, [.45, .35, 0], [.3, .8, 0], .02, M.dark); const sw = E.mesh(new T.TorusGeometry(.13, .018, 8, 24), M.blk, S.mwF, .3, .82, 0); sw.rotation.set(0, Math.PI / 2, .5);
      box(S.mwF, .95, .12, .78, .03, M.deck, .45, -.2, 0); box(S.mwR, .95, .2, .78, .04, M.mowr, -.48, .08, 0); box(S.mwR, .42, .08, .46, .04, M.seat, -.45, .32, 0); box(S.mwR, .08, .36, .46, .04, M.seat, -.68, .5, 0); box(S.mwR, .95, .12, .78, .03, M.deck, -.45, -.2, 0);
      [[.9, 1], [.9, -1], [-.9, 1], [-.9, -1]].forEach((q, i) => { const grp = q[0] > 0 ? S.mwF : S.mwR; tube(grp, [q[0] * .95 - (q[0] > 0 ? .0 : 0) - q[0] * .0, RT - .55, q[1] * .35], [q[0] * .95, RT - .55, q[1] * .6], .05, M.steel); }); }
    S.mwh = [[.95, 1.07], [.95, -1.07], [-.95, 1.07], [-.95, -1.07]].map(q => { const w = wheel(mw, q[0], q[1], Math.sign(q[1])); w.hub.visible = false; return w; });
  }
  function props() {
    // plywood ramp (wedge on a 2x4 frame)
    S.ramp = K.prop(new T.Group()); { const L = 3.6, h = 1.2, a = Math.atan2(h, L); const top = box(S.ramp, Math.hypot(L, h), .05, 3.0, .01, M.wood, L / 2, h / 2, 0); top.rotation.z = a;
      [-1.4, 0, 1.4].forEach(z => { const t = new T.Shape(); t.moveTo(0, 0); t.lineTo(L, 0); t.lineTo(L, h); t.lineTo(0, 0); const g = new T.ExtrudeGeometry(t, { depth: .05, bevelEnabled: false }); E.mesh(g, M.wood, S.ramp, 0, 0, z - .025); });
      box(S.ramp, .08, h, 3.0, .01, M.wood, L - .04, h / 2, 0); for (let i = 1; i < 6; i++) { const x = i * L / 6; const sc = box(S.ramp, .02, .01, 3.0, .002, M.dark, x, x * h / L + .03, 0); } S.RL = L; S.RH = h; }
    // small ramp for the mower
    S.ramp2 = K.prop(new T.Group()); { const L = 2.2, h = .55, a = Math.atan2(h, L); const top = box(S.ramp2, Math.hypot(L, h), .04, 2.6, .01, M.wood, L / 2, h / 2, 0); top.rotation.z = a; [-1.1, 1.1].forEach(z => { const t = new T.Shape(); t.moveTo(0, 0); t.lineTo(L, 0); t.lineTo(L, h); t.lineTo(0, 0); E.mesh(new T.ExtrudeGeometry(t, { depth: .04, bevelEnabled: false }), M.wood, S.ramp2, 0, 0, z); }); }
    // garden fence section that gets plowed (its own pickets so they can fly)
    S.gf = K.prop(new T.Group()); S.gfP = [];
    { const fm = E.std(0xeee3cd, { roughness: .75 }); for (let i = 0; i < 40; i++) { const p = new T.Group(); S.gf.add(p); box(p, .09, 1.2, .025, .005, fm, 0, .6, 0); const tip = E.mesh(new T.ConeGeometry(.064, .1, 4), fm, p, 0, 1.24, 0); tip.rotation.y = Math.PI / 4; p.userData.x = -2.9 + i * .148; p.position.x = p.userData.x; S.gfP.push(p); }
      S.gfR = [.3, .95].map(y => box(S.gf, 6.0, .08, .04, .01, fm, 0, y, -.04)); [-3, 0, 3].forEach(x => box(S.gf, .1, 1.3, .1, .01, fm, x, .65, -.07)); }
    S.sp = (() => { const q = E.particles(120, { color: 0xffd36a, size: .05, opacity: 1, additive: true }); E.scene.add(q.pts); q.pts.visible = false; return q; })();
    S.puff = (() => { const q = E.particles(60, { color: 0x6a6d72, size: .5, opacity: .5 }); E.scene.add(q.pts); q.pts.visible = false; return q; })();
    S.nb = E.person({ real: true, shirt: 0xd96a3a, pants: 0x4a5560, shoes: 0x3a2a1e, hair: 0x9a9a94, skin: 0xd8a985 }); K.outline(S.nb.root, .008); E.scene.add(S.nb.root); S.nb.root.visible = false;
  }
  function setup() { T = E.THREE; K = E.buildWorld(E, {}); mats(); truck(); props(); }

  /* ---------- truck state ----------
     st stage; o.x, o.z, o.yaw, o.y (lift of the whole truck), o.pitch, o.roll, o.comp (suspension: + = body down), o.sf / o.sr (front / rear steer, rad),
     o.dist (distance rolled, for wheel spin), o.chs 0..1 chassis grow, o.shk 0..1, o.hub 0..1, o.v8 0..1 (drop in), o.rs 0..1, o.cage 0..1, o.body 0..1 */
  const k1 = v => v == null ? 1 : v;
  function setK(st, o) {
    o = o || {}; const tk = S.tk; tk.visible = st >= 1; if (!tk.visible) return;
    tk.position.set(o.x || 0, o.y || 0, o.z || 0); tk.rotation.set(o.pitch || 0, o.yaw || 0, o.roll || 0); tk.rotation.order = 'YXZ';
    tk.rotation.set(o.roll || 0, o.yaw || 0, o.pitch || 0);
    const stiff = st >= 3; const comp = o.comp || 0; S.spr.position.y = -comp;
    const ck = k1(o.chs); S.chs.scale.set(Math.max(.01, E.easeOutBack(ck, 1.1)), 1, 1);
    const sp = (o.dist || 0) / RT;
    S.wh.forEach((w, i) => { const front = i < 2; w.g.rotation.y = front ? (o.sf || 0) : (o.sr || 0); w.spin.rotation.z = -sp; w.hub.visible = st >= 5 ? k1(o.hub) > 0 : false; if (w.hub.visible) w.hub.scale.setScalar(Math.max(.01, E.easeOutBack(k1(o.hub), 1.4)));
      w.g.position.x = (front ? 1 : -1) * E.lp(1.0, WB, E.smooth(ck)); });
    S.axl.forEach((a, i) => { a.position.x = (i ? -1 : 1) * E.lp(1.0, WB, E.smooth(ck)); });
    S.smallEng.visible = st <= 7; S.smallEng.position.y = 1.27 + (st === 7 ? E.smooth(E.cl((o.v8 == null ? 1 : o.v8) * 3 - .2, 0, 1)) * 3 : 0); if (st === 7 && (o.v8 == null || o.v8 > .4)) S.smallEng.visible = false;
    const vk = st >= 7 ? k1(o.v8) : 0; S.v8.visible = vk > 0; S.v8.position.y = 1.27 + (1 - E.easeOutBack(E.cl((vk - .3) / .7, 0, 1), 1.1)) * 3.5; if (vk < .3) S.v8.visible = false;
    const shk = st >= 3 ? k1(o.shk) : 0; tk.updateMatrixWorld(true);
    S.shk.forEach((s, i) => { const u = E.cl(shk * 8 - i * .35, 0, 1), on = u > 0; [s.body, s.shaft, s.res, s.cap].forEach(m => m.visible = on); if (!on) return;
      const lo = s.lo.clone(), hi = s.hi.clone(); hi.y -= comp; const g = E.easeOutBack(u, 1.2), hiG = lo.clone().lerp(hi, g); const mid = lo.clone().lerp(hiG, .45);
      setTube(s.body, mid.clone().lerp(hiG, .0), hiG); setTube(s.shaft, lo, mid.clone().lerp(hiG, .1)); setTube(s.cap, hiG.clone().lerp(lo, .03), hiG.clone().lerp(lo, -.03));
      const rp = hiG.clone().add(V3(0, -.05, Math.sign(hiG.z) * .12)); setTube(s.res, rp, rp.clone().add(V3(0, -.35, 0))); });
    S.links.forEach((l, i) => { const on = shk > .2; l.m.visible = on; if (!on) return; const b = l.b.clone(); b.y -= comp; setTube(l.m, l.a, b); });
    const rk = st >= 9 ? k1(o.rs) : 0; S.rsc.forEach(r => { r.g.visible = rk > 0; if (!rk) return; const a = V3(-WB + .15, RT + .12, r.s * .2), b = V3(-WB + .15, RT + .12, r.s * (1.02 + (o.sr || 0) * .4)), m = a.clone().lerp(b, .55);
      r.g.scale.setScalar(Math.max(.01, E.easeOutBack(rk, 1.3))); setTube(r.c, a, m); setTube(r.r, m, b); });
    const cg = st >= 11 ? k1(o.cage) : 0; S.cage.visible = cg > 0; S.cage.scale.set(1, Math.max(.01, E.easeOutBack(cg, 1.2)), 1);
    const bk = st >= 12 ? k1(o.body) : 0; S.body.visible = bk > 0; S.body.position.y = (1 - E.easeOutBack(bk, 1.15)) * 4;
    S.swh.rotation.x = (o.sf || 0) * 3;
    // supercharger belt "motion": pulley spin
    S.pulM.forEach(m => m.rotation.y = E.t * 30);
    tk.updateMatrixWorld(true); return S;
  }
  // mower (stage 0): o.x, o.y, o.pitch, o.fold (0..1), o.dist
  function setMow(o) { const mw = S.mw; mw.visible = true; mw.position.set(o.x || 0, o.y || 0, o.z || 0); mw.rotation.set(0, o.yaw || 0, o.pitch || 0);
    const f = o.fold || 0; S.mwF.rotation.z = -f * .55; S.mwR.rotation.z = f * .55; S.mwF.position.y = .55 - f * .25; S.mwR.position.y = .55 - f * .25;
    S.mwh.forEach((w, i) => { w.spin.rotation.z = -(o.dist || 0) / RT; const fr = i < 2; w.g.position.y = RT - f * (.15); w.g.rotation.z = (fr ? -1 : 1) * f * .5; w.g.rotation.x = (w.side) * f * .25; w.g.position.x = (fr ? .95 : -.95) - (fr ? 1 : -1) * f * .15; });
    mw.updateMatrixWorld(true); }
  /* jump along +x: start x0 at time t0, speed v, ramp at rx (S.RL x S.RH). returns {x, y, pitch, land (time), comp} */
  function jump(t, t0, x0, v, rx, L, h, nose, brake) {
    const a = Math.atan2(h, L), tR = t0 + (rx - x0) / v, tTop = tR + L / v, vy = v * Math.tan(a) * .95, Tf = (vy + Math.sqrt(vy * vy + 2 * 9.81 * h)) / 9.81, tLand = tTop + Tf;
    if (t < tR) return { x: x0 + v * (t - t0), y: 0, pitch: 0, land: tLand, air: false };
    if (t < tTop) { const x = x0 + v * (t - t0); return { x, y: (x - rx) * h / L, pitch: a * E.smooth((x - rx) / .8), land: tLand, air: false }; }
    if (t < tLand) { const tf = t - tTop; return { x: rx + L + v * tf, y: h + vy * tf - 4.9 * tf * tf, pitch: E.lp(a, -(nose || .12), tf / Tf), land: tLand, air: true }; }
    const b = brake || 2 * v * .15, tl = Math.min(t - tLand, v / b); return { x: rx + L + v * Tf + v * tl - .5 * b * tl * tl, y: 0, pitch: E.wobble(t - tLand, -(nose || .12), 1.6, 3), land: tLand, air: false };
  }
  const seatW = () => S.spr.localToWorld(V3(.18, 1.4 - .45, 0));
  const qY = new THREE.Quaternion();
  function driver(face, o) { o = o || {}; const p = o.at || seatW(); const j = K.jacob(p.x, p.z, 0, 'sit', face || 'focus', E.t, p.y);
    qY.setFromAxisAngle(V3(0, 1, 0), Math.PI / 2); j.root.quaternion.copy((o.ref || S.tk).quaternion).multiply(qY); j.root.position.copy(p);
    if (o.grip !== false) { const sw = S.swh; sw.updateMatrixWorld(true); const a = sw.localToWorld(V3(0, .02, .16)), b = sw.localToWorld(V3(0, .02, -.16)); j.act('grip', o.tau == null ? 1 : o.tau, { at: [a, b], palm: [0, -.3, 1] }); }
    return j; }
  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const J = (x, z, ry, pose, face, y) => K.jacob(x, z, ry, pose || 'stand', face || 'calm', E.t, y);
  function faceCam(j, d, off, dy) { const h = head(j), ry = j.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(f.z, 0, -f.x); look([h.x + f.x * d + r.x * (off || 0), h.y + (dy || .06), h.z + f.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }
  function sparks(p, k) { if (k <= 0) return; S.sp.pts.visible = true; S.sp.set(q => { const tt = (q[0] + E.t * 2.2) % 1 * .45; return [p.x + (q[1] - .5) * 2.2 * tt, p.y + (2.2 * q[2]) * tt - 4.9 * tt * tt, p.z + (q[3] - .5) * 2.2 * tt]; }); }
  // the circular path of a turning truck: centre (cx, cz), radius R, start angle; returns pose at arc length s (turning left = yaw increasing)
  const arc = (x0, z0, yaw0, R, s) => { const y = yaw0 + s / R; return { x: x0 + R * (Math.sin(y) - Math.sin(yaw0)), z: z0 + R * (Math.cos(y) - Math.cos(yaw0)), yaw: y }; };
  const RAMP = [-3.6, 0, 2.0];   // big ramp position (x of the foot), z

  const beats = [
    [ // 0 Your friend Jacob wants to drive over stuff. He bolts four giant tires onto his lawn mower.
      (E, u, s) => { setMow({ x: -2, z: 4, yaw: 0 }); const w = S.mwh[0]; S.mw.updateMatrixWorld(true); const nut = w.spin.localToWorld(V3(0, 0, .55));
        const ts = W(0, 'giant'); S.mwh.forEach((ww, i) => { if (i === 0) { ww.g.visible = true; ww.g.position.z = 1.07 + (1 - E.easeOutBack(E.cl((E.t - ts + .3) / .7, 0, 1), 1.2)) * 1.4; } });
        S.mw.updateMatrixWorld(true); const c = S.mwh[0].g.getWorldPosition(V3()); const pa = c.clone().add(V3(.32, .25, .58)), pb = c.clone().add(V3(-.32, .25, .58)); const j = J(c.x, c.z + 1.25, Math.PI, 'stand', 'pain'); j.act('push', E.t - W(0, 'giant') + .4, { at: [pa, pb], strain: .5 });
        mv([-2 + 4.6, 2.7, 4 + 5.8], [-2 + 4.2, 2.6, 4 + 5.4], [-2 + .2, .8, 4.4], [-2 + .3, .8, 4.4], E.smooth(u), 52); },
      // Boom, he has a monster truck. He hits the ramp...
      (E, u, s) => { S.ramp2.visible = true; S.ramp2.position.set(4.0, 0, 4); const t0 = W(0, 'hits') - .3, jp = jump(E.t, t0, -.5, 3.6, 4.0, 2.2, .55, .3, 6), dist = Math.max(0, jp.x + .5);
        setMow({ x: E.t < t0 ? -.5 : jp.x, y: jp.y, z: 4, pitch: jp.pitch, dist }); S.mw.updateMatrixWorld(true);
        const p = S.mwR.localToWorld(V3(-.45, .36, 0)); const j = K.jacob(p.x, p.z, Math.PI / 2, 'sit', E.t > W(0, 'Boom') ? 'proud' : 'happy', E.t, p.y - .45 + .05); j.root.quaternion.copy(S.mw.quaternion).multiply(qY.setFromAxisAngle(V3(0, 1, 0), Math.PI / 2)); j.root.position.copy(p).add(V3(0, -.42, 0));
        S.mwF.updateMatrixWorld(true); const a = S.mwF.localToWorld(V3(.3, .82, .12)), b = S.mwF.localToWorld(V3(.3, .82, -.12)); j.act('grip', E.t - W(0, 'Boom') + .1, { at: [a, b], palm: [0, -.3, 1] });
        const k = E.smooth(u); look([E.lp(-.5, 1.5, k), 1.5, 4 + 7.5], [E.lp(1.0, 4.5, k), .9, 4], 54); },
      // and the mower folds in half. [sighs] Jacob. Come on, bro.
      (E, u, s) => { S.ramp2.visible = true; S.ramp2.position.set(4.0, 0, 4); const t0 = W(0, 'hits') - .3, jp = jump(E.t, t0, -.5, 3.6, 4.0, 2.2, .55, .3, 6), tl = jp.land, f = E.t < tl ? 0 : E.easeOutBack(E.cl((E.t - tl) / .35, 0, 1), 1.3);
        const xs = jp.x; setMow({ x: xs, y: jp.air ? jp.y : 0, z: 4, pitch: jp.air ? jp.pitch : 0, fold: f, dist: xs + .5 });
        if (E.t > tl && E.t < tl + .3) E.shake = .1; if (E.t > tl && E.t < tl + 1.4) K.dust(V3(xs, 0, 4), .7, E.t);
        S.mw.updateMatrixWorld(true); const sw = W(0, 'Jacob', 1) - .3; const p = S.mwR.localToWorld(V3(-.45, .36, 0));
        const j = K.jacob(p.x, p.z, Math.PI / 2, 'sit', E.t > sw ? 'tired' : E.t > tl ? 'shock' : 'happy', E.t, p.y - .42); j.root.quaternion.copy(S.mwR.getWorldQuaternion(new THREE.Quaternion())).multiply(qY.setFromAxisAngle(V3(0, 1, 0), Math.PI / 2)); j.root.position.copy(p).add(V3(0, -.42, 0));
        S.mwF.updateMatrixWorld(true); const a = S.mwF.localToWorld(V3(.3, .82, .12)), b = S.mwF.localToWorld(V3(.3, .82, -.12));
        if (E.t < tl) j.act('grip', 1, { at: [a, b], palm: [0, -.3, 1] }); else if (E.t < sw) j.act('flinch', E.t - tl - .05); else j.act('facepalm', E.t - sw - .6, { side: 'L' });
        const k = E.smooth(E.cl((E.t - sw + .6) / 1.2, 0, 1)), h = head(j);
        look([E.lp(xs - 1.5, h.x + 1.6, k), E.lp(2.6, h.y + .08, k), E.lp(4 + 6.5, h.z + .5, k)], [E.lp(xs, h.x, k), E.lp(.5, h.y - .04, k), E.lp(4, h.z, k)], E.lp(50, 42, k)); }
    ],
    [ // 1 So he welds a frame out of steel tubes around the engine and the seat.
      (E, u, s) => { const tw = W(1, 'welds'); const ck = E.cl((E.t - tw) / 2.2, 0, 1); setK(1, { x: 0, z: 2, chs: ck }); S.axl.forEach(a => a.visible = ck > .3);
        sparks(S.chs.localToWorld(V3(E.lp(-2.1, 2.1, (E.t * .7) % 1), 1.5, .55)), ck < 1 ? 1 : 0);
        const j = J(-.5, 4.3, Math.PI, 'stand', 'focus'); j.act('point', E.t - W(1, 'tubes'), { dir: [.3, -.25, .9] });
        mv([3.6, 2.4, 9.5], [3.2, 2.6, 9.0], [0, 1.3, 2], [0, 1.4, 2], E.smooth(u), 52); },
      // This is a tube chassis. It's strong and light.
      (E, u, s) => { setK(1, { x: 0, z: 2 }); const k = E.smooth(u); const j = J(-.5, 4.3, Math.PI - .3, 'stand', 'proud'); j.act('thumbsUp', E.t - W(1, 'light'));
        look([E.lp(1.8, 2.6, k), E.lp(2.6, 2.4, k), E.lp(3.6, 4.8, k)], [E.lp(.2, 0, k), 1.4, 2], 48); }
    ],
    [ // 2 But when he lands a jump, the truck slams down and bounces him out of the seat.
      (E, u, s) => { S.ramp.visible = true; S.ramp.position.set(RAMP[0], 0, RAMP[2]); const t0 = W(2, 'But') - .3, jp = jump(E.t, t0, -9, 6.5, RAMP[0], S.RL, S.RH, .05), tl = jp.land, aft = E.t - tl;
        const comp = aft > 0 ? Math.max(-.05, .32 * Math.exp(-aft * 9)) : 0, by = aft > 0 ? Math.max(0, E.wobble(aft, .25, 1.6, 4)) : 0;
        setK(2, { x: jp.x, z: RAMP[2], y: jp.y + by, pitch: jp.pitch, dist: jp.x + 9, comp: Math.min(.12, comp) }); if (aft > 0 && aft < .25) E.shake = .12; if (aft > 0 && aft < 1.2) K.dust(V3(jp.x, 0, RAMP[2]), .8, E.t);
        if (aft < .05) driver('focus', { tau: 1 }); else { const ta = aft - .05, hop = Math.max(0, 3.2 * ta - 4.9 * ta * ta) + Math.max(0, 1.2 * (ta - .65) - 4.9 * Math.pow(ta - .65, 2)) * (ta > .65 ? 1 : 0); const j = driver('shock', { at: seatW().add(V3(0, hop, 0)), grip: false }); j.act('flinch', aft - .02); }
        const cx = jp.x; look([cx - 1.5, 2.4, RAMP[2] + 11], [cx + .4, 1.6, RAMP[2]], 58); },
      // That's an L.
      (E, u, s) => { setK(2, { x: 9, z: RAMP[2] }); const j = J(8.2, RAMP[2] + 3.2, .3, 'stand', 'tired'); j.act('facepalm', E.t - W(2, 'L') - .25, { side: 'R' }); faceCam(j, 1.6, -.25); }
    ],
    [ // 3 So he adds long shock absorbers filled with nitrogen gas.
      (E, u, s) => { const ts = W(3, 'shock'); setK(3, { x: 0, z: 2, shk: E.cl((E.t - ts + .4) / 1.8, 0, 1) }); if (E.t > ts && E.t < ts + 1.4) E.shake = .015;
        const j = J(1.9, 4.6, -2.6, 'stand', 'focus'); j.act('present', E.t - W(3, 'filled'), { side: 'R' });
        mv([5.2, 1.6, 6.6], [4.9, 1.8, 6.2], [1.2, 1.4, 2.6], [1.2, 1.5, 2.6], E.smooth(u), 52); },
      // These are nitrogen shocks. They soak up the landing.
      (E, u, s) => { const td = W(3, 'soak') - .5, ft = E.t - td; const y = ft < 0 ? .6 : Math.max(0, .6 - 4.9 * ft * ft), land = Math.sqrt(.6 / 4.9), aft = ft - land;
        const comp = aft > 0 ? .3 * Math.exp(-aft * 3.2) * Math.cos(aft * 7) : 0; setK(3, { x: 0, z: 2, y, comp: Math.max(-.08, comp) }); if (aft > 0 && aft < .2) E.shake = .05;
        const sp = S.shk[1]; const p = S.tk.localToWorld(sp.lo.clone().lerp(sp.hi, .5)); look([p.x + 2.3, p.y + 1.7, p.z + .9], [p.x - .1, p.y - .1, p.z - .1], 46); }
    ],
    [ // 4 But the little mower engine can't turn the giant tires.
      (E, u, s) => { setK(4, { x: -4, z: 3 }); const tp = W(4, "can't"); const e = S.smallEng.localToWorld(V3(.4, .25, .3)); S.puff.pts.visible = E.t > tp - .3;
        S.puff.set(q => { const tt = ((q[0] + E.t * .8) % 1); return [e.x + tt * .4 + (q[1] - .5) * tt, e.y + tt * 1.4, e.z + (q[2] - .5) * tt]; }); S.smallEng.position.x += Math.sin(E.t * 60) * .006;
        driver('pain', { tau: E.t - W(4, 'But') - .4 }); const j = K.j;
        mv([-4 + 2.2, 2.3, 3 + 3.8], [-4 + 2.0, 2.4, 3 + 3.5], [-4 - .5, 1.7, 3], [-4 - .5, 1.7, 3], E.smooth(u), 50); },
      // They don't even move.
      (E, u, s) => { setK(4, { x: -4, z: 3 }); driver('tired', { tau: 1 }); const w = S.wh[0].g.getWorldPosition(V3()); look([w.x + 1.6, 1.1, w.z + 2.4], [w.x, .8, w.z], 46); }
    ],
    [ // 5 So he puts small gears inside each wheel hub.
      (E, u, s) => { const tg = W(5, 'gears'); setK(5, { x: -4, z: 3, hub: E.cl((E.t - tg + .2) / 1.4, 0, 1) }); const w = S.wh[0]; S.tk.updateMatrixWorld(true); const hp = w.spin.localToWorld(V3(0, 0, .75));
        const j = J(hp.x + .55, hp.z + .55, -2.4, 'stand', 'focus'); j.act('present', E.t - W(5, 'inside'), { side: 'L' });
        mv([hp.x + 2.8, 1.5, hp.z + 3.4], [hp.x + 2.4, 1.4, hp.z + 3.0], [hp.x - .2, .9, hp.z - .3], [hp.x - .2, .9, hp.z - .3], E.smooth(u), 50); },
      // These are planetary hubs. They trade speed for turning force.
      (E, u, s) => { setK(5, { x: -4, z: 3 }); const w = S.wh[0]; w.cv.visible = false; w.gs.visible = true; const t = E.t;
        w.sun.rotation.z = t * 4; w.pl.forEach((p, i) => { const a = i / 3 * Math.PI * 2 + t * 4 * .05 / (.05 + .185) * .5; p.position.set(Math.cos(a) * .115, Math.sin(a) * .115, 0); p.rotation.z = -t * 4 * .05 / .045 * .6; });
        const hp = w.spin.localToWorld(V3(0, 0, .74)); const k = E.smooth(u); look([hp.x + .15 + k * .2, hp.y + .1, hp.z + .85 - k * .1], [hp.x, hp.y, hp.z], 40); }
    ],
    [ // 6 Now it moves. Slowly. It's giving shopping cart.
      (E, u, s) => { const t0 = W(6, 'Now') - .2, d = Math.max(0, (E.t - t0) * .6); setK(6, { x: -5 + d, z: 3, dist: d }); driver('tired', { tau: 1 });
        const j = K.j; const p = S.tk.position; look([p.x + 5.2, 2.8, p.z + 7.8], [p.x, 1.5, p.z], 52); }
    ],
    [ // 7 So he drops in a big V8 engine with a supercharger on top.
      (E, u, s) => { const td = W(7, 'drops'); const vk = E.cl((E.t - td + .2) / 1.6, 0, 1); setK(7, { x: -2, z: 3, v8: vk }); if (vk > .85 && vk < .95) E.shake = .06;
        const j = J(-2 - 1.2, 3 + 2.4, Math.PI - .3, 'stand', 'focus'); j.act('point', E.t - W(7, 'supercharger'), { dir: [.35, .15, .9] });
        mv([-2 + 1.4, 3.0, 3 + 6.2], [-2 + 1.0, 3.2, 3 + 5.8], [-2 - .9, 1.9, 3], [-2 - 1.1, 2.0, 3], E.smooth(u), 50); },
      // A supercharger is a pump that crams extra air into the engine.
      (E, u, s) => { setK(7, { x: -2, z: 3 }); const p = S.v8.localToWorld(V3(0, .95, 0)); const k = E.smooth(u); E.shake = .006;
        S.puff.pts.visible = true; S.puff.pts.material.opacity = .25; const sc = S.v8.localToWorld(V3(.1, 1.3, 0)); S.puff.set(q => { const tt = (q[0] + E.t * 1.4) % 1; return [sc.x + (q[1] - .5) * .5 * (1 - tt) + .2, sc.y + .8 - tt * .8, sc.z + (q[2] - .5) * .4 * (1 - tt)]; });
        look([p.x + 1.3 - k * .4, p.y + .55, p.z + 1.4 + k * .3], [p.x, p.y - .05, p.z], 46); }
    ],
    [ // 8 But the truck is so long, it can't turn in the yard,
      (E, u, s) => { const t0 = W(8, 'But') - .3, sd = Math.max(0, (E.t - t0) * 4.2), pa = arc(-9, 7, 0, 8.5, sd); setK(8, { x: pa.x, z: pa.z, yaw: pa.yaw, sf: .45, dist: sd });
        driver('focus', { tau: 1 }); S.gf.visible = true; S.gf.position.set(GF.x, 0, GF.z); S.gf.rotation.y = GF.ry;
        look([-4, 3.0, 12.5], [-2, 1.2, 3], 58); },
      // and it plows through the fence.
      (E, u, s) => { const t0 = W(8, 'But') - .3, sd = Math.max(0, (E.t - t0) * 4.2), pa = arc(-9, 7, 0, 8.5, Math.min(sd, HITS + 1.5 + (sd - HITS - 1.5) * .3)); setK(8, { x: pa.x, z: pa.z, yaw: pa.yaw, sf: .45, dist: sd });
        driver(E.t > W(8, 'plows') ? 'shock' : 'focus', { tau: 1 }); S.gf.visible = true; S.gf.position.set(GF.x, 0, GF.z); S.gf.rotation.y = GF.ry;
        const th = t0 + HITS / 4.2; const age = E.t - th; S.gfR.forEach(r => r.visible = age < 0);
        S.gfP.forEach((p, i) => { const near = Math.abs(p.userData.x) < 2.2; if (age < 0 || !near) { p.position.set(p.userData.x, 0, 0); p.rotation.set(0, 0, 0); return; }
          const ph = (i * 37 % 11) / 11, tt = Math.max(0, age - Math.abs(p.userData.x) * .05); p.position.set(p.userData.x + (ph - .5) * 3 * tt, Math.max(0, 3.5 * tt * (1 + ph) - 4.9 * tt * tt), -tt * (4 + ph * 3)); p.rotation.set(-tt * (5 + ph * 6), 0, (ph - .5) * tt * 6); if (p.position.y === 0 && tt > .3) p.rotation.x = -Math.PI / 2; });
        if (age > 0 && age < .3) E.shake = .1; if (age > 0 && age < 1.2) K.dust(V3(GF.x, 0, GF.z), .7, E.t);
        const c = V3(GF.x, 1.2, GF.z); look([c.x + 6.5, 2.6, c.z + 6.5], [c.x - .5, 1.2, c.z], 56); }
    ],
    [ // 9 So he makes the back wheels steer too.
      (E, u, s) => { const tr = W(9, 'back'); const rk = E.cl((E.t - tr + .3) / .9, 0, 1), sr = -.42 * E.smooth(E.cl((E.t - W(9, 'steer') + .1) / .8, 0, 1)); setK(9, { x: -3, z: 2, yaw: .3, rs: rk, sr, sf: .42 * E.smooth(E.cl((E.t - W(9, 'steer') + .1) / .8, 0, 1)) });
        driver('focus', { tau: 1 }); const r = S.wh[2].g.getWorldPosition(V3()); mv([r.x - 1.0, 2.2, r.z - 3.6 + 7], [r.x - 1.4, 2.0, r.z - 3.4 + 7], [r.x + .3, .8, r.z], [r.x + .6, .9, r.z], E.smooth(u), 52); },
      // This is four-wheel steering. Now it turns in a tight circle.
      (E, u, s) => { const t0 = W(9, 'This') - .2, sd = Math.max(0, (E.t - t0) * 3.2), R = 3.4, pa = arc(-3, 2, .3, R, sd); setK(9, { x: pa.x, z: pa.z, yaw: pa.yaw, sf: .42, sr: -.42, dist: sd });
        driver('happy', { tau: 1 }); look([-3 + 1.5, 10.5, 2 + 12.5], [-3 - 1.0, .8, 2 - 2.5], 46); }
    ],
    [ // 10 But on the next jump it lands on its side and rolls over.
      (E, u, s) => { S.ramp.visible = true; S.ramp.position.set(RAMP[0], 0, RAMP[2]); const t0 = W(10, 'But') - .5, jp = jump(E.t, t0, -10, 7.2, RAMP[0], S.RL, S.RH, .05), tl = jp.land, aft = E.t - tl;
        const rl = jp.air ? -E.smooth(E.cl((E.t - (tl - .7)) / .7, 0, 1)) * 1.35 : aft > 0 ? -(1.35 + E.easeOutBack(E.cl(aft / .9, 0, 1), .3) * (Math.PI - 1.35)) : 0;
        const xL = jp.x, ry = aft > 0 ? E.lp(1.85, 2.1, E.cl((-rl - 1.35) / 1.8, 0, 1)) * Math.abs(Math.sin(-rl)) + (Math.abs(Math.cos(-rl)) * 2.1 * (-rl > Math.PI / 2 ? 1 : 0)) : 0;
        const yy = jp.air ? jp.y + Math.sin(-rl) * .9 : Math.max(Math.abs(Math.sin(-rl)) * 1.85, -rl > Math.PI / 2 ? -Math.cos(-rl) * 2.05 : 0);
        setK(10, { x: aft > 0 ? jp.x - aft * 0 : jp.x, z: RAMP[2] - (aft > 0 ? E.smooth(E.cl(aft / .9, 0, 1)) * 1.6 : 0), y: yy, pitch: jp.air || aft < 0 ? jp.pitch : 0, roll: rl, dist: jp.x + 10 });
        if (aft > 0 && aft < .3) E.shake = .12; if (aft > 0 && aft < 1.6) K.dust(V3(jp.x, 0, RAMP[2] - 1), .9, E.t);
        if (aft < -.5) driver('happy', { tau: 1 }); else if (aft < 0) driver('scared', { tau: 1 });
        look([jp.x - 2, 2.6, RAMP[2] + 11.5], [jp.x - .3, 1.6, RAMP[2] - 1], 58); },
      // Bro thought he cooked.
      (E, u, s) => { const t0 = W(10, 'But') - .5, jp = jump(E.t, t0, -10, 7.2, RAMP[0], S.RL, S.RH, .05); setK(10, { x: jp.x, z: RAMP[2] - 1.6, y: 2.05, roll: -Math.PI, pitch: 0, dist: jp.x + 10 });
        const j = J(jp.x - 1.2, RAMP[2] + 1.9, .5, 'stand', 'tired'); j.act('shrug', E.t - W(10, 'thought') - .1); faceCam(j, 1.7, .3); }
    ],
    [ // 11 So he welds a steel cage around the seat.
      (E, u, s) => { const tc = W(11, 'cage'); const cg = E.cl((E.t - tc + .5) / 1.3, 0, 1); setK(11, { x: 0, z: 2, cage: cg }); sparks(S.cage.localToWorld(V3(.2, 2.45 * cg, .45)), cg > 0 && cg < 1 ? 1 : 0);
        const j = J(1.3, 4.3, -2.7, 'stand', 'focus'); j.act('present', E.t - W(11, 'seat'), { side: 'R' });
        mv([3.0, 3.4, 6.8], [2.6, 3.6, 6.4], [0, 1.9, 2], [0, 2.0, 2], E.smooth(u), 50); },
      // This is a roll cage. It protects the driver if the truck flips.
      (E, u, s) => { setK(11, { x: 0, z: 2 }); driver('proud', { tau: 1, grip: false }).act('thumbsUp', E.t - W(11, 'protects'));
        const p = S.cage.localToWorld(V3(.2, 1.9, 0)); const k = E.smooth(u); look([p.x + 1.6 + k * .3, p.y + .9, p.z + 2.4 + k * .6], [p.x, p.y - .1, p.z], 48); }
    ],
    [ // 12 He snaps a fiberglass body on top and jumps the neighbor's pool.
      (E, u, s) => { S.ramp.visible = true; S.ramp.position.set(PR[0], 0, PR[2]); S.ramp.scale.set(1, PRH / S.RH, 1); const tb = W(12, 'snaps') + .1, bk = E.cl((E.t - tb) / .9, 0, 1);
        const t0 = W(12, 'jumps') - 1.25, jp = jump(E.t, t0, PR[0] - 8.2, 10, PR[0], S.RL, PRH, .05, 12);
        setK(12, { x: E.t < t0 ? PR[0] - 8.2 : jp.x, z: PR[2], y: jp.y, pitch: jp.pitch, body: bk, dist: jp.x }); if (bk > .9 && bk < 1) E.shake = .05;
        driver(E.t > t0 ? 'happy' : 'focus', { tau: 1 });
        const k = E.smooth(E.cl((E.t - t0) / 1.6, 0, 1)); look([E.lp(PR[0] - 3, PR[0] + 6, k), E.lp(3.2, 4.5, k), PR[2] + E.lp(10, 15, k)], [E.lp(PR[0] - 8, PR[0] + 8, k), E.lp(2.3, 2.6, k), PR[2]], 58); },
      // Mostly. [chuckles]
      (E, u, s) => { S.ramp.visible = true; S.ramp.position.set(PR[0], 0, PR[2]); S.ramp.scale.set(1, PRH / S.RH, 1); const t0 = W(12, 'jumps') - 1.25, jp = jump(E.t, t0, PR[0] - 8.2, 10, PR[0], S.RL, PRH, .05, 12);
        const dip = jp.air ? 0 : 1, aft = E.t - jp.land; setK(12, { x: jp.x, z: PR[2], y: jp.y + (aft > 0 ? Math.max(0, E.wobble(aft, .2, 1.4, 4)) : 0), pitch: jp.pitch + (aft > 0 && aft < .4 ? .08 : 0), dist: jp.x });
        if (aft > -.1) K.splash([23.2, .3, PR[2]], aft + .1, 1.6); if (aft > 0 && aft < .25) E.shake = .1; driver(aft > 0 ? 'shock' : 'happy', { tau: 1 });
        S.nb.root.visible = true; S.nb.root.position.set(20, 0, 4.3); S.nb.root.rotation.y = -2.7; S.nb.pose('stand', E.t); S.nb.face(aft > 0 ? 'shock' : 'calm', E.t); if (aft > 0) S.nb.act('flinch', aft - .1);
        look([19, 2.6, 13.5], [24, 1.6, PR[2]], 54); },
      // Great job, Jacob. You built a monster truck. What should he build next?
      (E, u, s) => { setK(12, { x: 26.5, z: PR[2] + .6, yaw: .35 }); const j = J(24.8, PR[2] + 4.6, .5, 'wave', 'happy');
        S.nb.root.visible = true; S.nb.root.position.set(21.5, 0, 4.8); S.nb.root.rotation.y = .9; S.nb.pose('stand', E.t); S.nb.face('tired', E.t);
        mv([22.4, 2.1, PR[2] + 10.4], [22.7, 2.3, PR[2] + 10.0], [25.4, 1.8, PR[2] + 1.5], [25.4, 1.9, PR[2] + 1.5], E.smooth(u), 58); }
    ]
  ];
  const GF = { x: -.22, z: .22, ry: -.511 }, HITS = 9;
  const PR = [8.0, 0, -1], PRH = 1.92;
  const cuts = [['Boom', 'folds'], ['This'], ["That's"], ['These'], ['They'], ['These'], [], ['A'], ['and'], ['This'], ['Bro'], ['This'], ['Mostly', 'Great']];
  const pre = () => { K.reset(); S.ramp.scale.set(1, 1, 1); S.ramp.visible = S.ramp2.visible = S.gf.visible = false; S.sp.pts.visible = S.puff.pts.visible = false; S.puff.pts.material.opacity = .5; S.nb.root.visible = false;
    S.axl.forEach(a => a.visible = true); S.wh.forEach(w => { w.cv.visible = true; w.gs.visible = false; }); S.mwh.forEach(w => w.g.visible = true); S.gfR.forEach(r => r.visible = true);
    S.smallEng.position.set(-.9, 1.27, 0); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setK(12, { x: 0, z: 2, yaw: .5 }); look([6.0, 2.2, 7.5], [0, 1.8, 2], 50); },
    (E_, u, s) => { pre(); setK(11, { x: 0, z: 2, yaw: .5, shk: 1, hub: 1, v8: 1 }); look([5.5, 3.2, 6.5], [0, 1.6, 2], 50); },
    (E_, u, s) => { pre(); setK(12, { x: 0, z: 2, yaw: -2.4 }); look([4.5, 1.4, 6.5], [0, 1.6, 2], 50); },
    (E_, u, s) => { pre(); const j = J(2, 6, .3, 'stand', 'happy'); faceCam(j, 1.3, .25); },
  ];
  return { setup, beats, cuts, heroShots };
})();
