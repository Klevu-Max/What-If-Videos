/* Jacob builds a hot air balloon (build format). The balloon's root S.bal sits at the basket floor; the envelope mouth is 3.2 m above it.
   Stages: 0 trash bag + hair dryer + laundry basket, 1 nylon envelope (+ plastic tub), 2 + burner and gas tanks, 3 + parachute vent at the crown,
   4 wicker gondola instead of the plastic tub. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const MOUTH = 3.2, PAD = [0, 0, 2], LAND = [17.5, 0, 6.2];
  const PROF = [[1.0, 0], [1.3, .6], [2.0, 1.8], [2.8, 3.2], [3.25, 4.6], [3.35, 5.6], [3.15, 6.6], [2.6, 7.5], [1.7, 8.1], [.85, 8.36]];
  const COLS = [0xe5322d, 0xffc21a, 0x1f6fe0, 0xffc21a];

  function envelope() {
    const g = new T.Group(), n = 16; S.gores = [];
    for (let i = 0; i < n; i++) { const geo = new T.LatheGeometry(PROF.map(p => new T.Vector2(p[0], p[1])), 4, i / n * Math.PI * 2, Math.PI * 2 / n);
      const m = E.mesh(geo, K.gloss(COLS[i % 4], { side: T.DoubleSide, roughness: .45 }), g, 0, 0, 0); m.material.envMapIntensity = .15; S.gores.push(m); }
    // load tapes: seams along each gore edge and a few horizontal bands
    const tape = K.mat(0x2a2d33, { roughness: .6 });
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, pts = PROF.map(p => V3(Math.sin(a) * (p[0] + .012), p[1], Math.cos(a) * (p[0] + .012)));
      E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 30, .025, 5), tape, g, 0, 0, 0); }
    [1, 3, 5, 7].forEach(k => { const p = PROF[k]; E.mesh(new T.TorusGeometry(p[0] + .015, .03, 6, 64), tape, g, 0, p[1], 0).rotation.x = Math.PI / 2; });
    E.mesh(new T.TorusGeometry(1.0, .05, 8, 40), K.metal(0xb9c0c8), g, 0, 0, 0).rotation.x = Math.PI / 2;            // mouth ring
    // a big "J" badge on two gores
    const jt = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e5322d'; c.font = '900 170px Mont'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('J', w / 2, h / 2 + 8); });
    [0, Math.PI].forEach(a => { const d = new T.Mesh(new T.CircleGeometry(.8, 40), new T.MeshStandardMaterial({ map: jt, roughness: .5 })); d.userData.noOutline = true; d.position.set(Math.sin(a) * 3.38, 5.3, Math.cos(a) * 3.38); d.rotation.y = a; g.add(d);
      const ring = E.mesh(new T.TorusGeometry(.82, .06, 8, 40), tape, g, Math.sin(a) * 3.39, 5.3, Math.cos(a) * 3.39); ring.rotation.y = a; });
    // crown: fixed cap (stages 1-2) and the parachute vent panel (3+)
    S.cap = E.mesh(new T.CircleGeometry(.9, 32), K.gloss(0xe5322d, { side: T.DoubleSide }), g, 0, 8.37, 0); S.cap.rotation.x = -Math.PI / 2;
    S.vent = new T.Group(); S.vent.position.y = 8.38; g.add(S.vent);
    const vp = E.mesh(K.lathe([[0, .12], [.5, .08], [.95, 0]], 32), K.gloss(0xff7a1a, { side: T.DoubleSide }), S.vent, 0, 0, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V3(0, .13, 0), V3(Math.sin(a) * .5, .09, Math.cos(a) * .5), V3(Math.sin(a) * .95, .01, Math.cos(a) * .95)]), 8, .015, 4), tape, S.vent, 0, 0, 0); }
    E.mesh(new T.CylinderGeometry(.08, .08, .05, 16), K.metal(0xb9c0c8), S.vent, 0, .14, 0);
    const vd = K.decal('VENT', .7, .2, '#ff7a1a', '#1b1d22'); vd.rotation.x = -Math.PI / 2; vd.position.set(0, .15, .3); S.vent.add(vd);
    S.cord = E.mesh(new T.CylinderGeometry(.018, .018, 1, 6), K.mat(0xe5322d), g, 0, 0, 0);          // red cord from vent to basket
    return g;
  }
  function trashBag() {
    const g = new T.Group(); const geo = K.lathe([[.12, 0], [.35, .15], [.7, .55], [.85, 1.0], [.8, 1.45], [.55, 1.8], [.2, 1.98], [0, 2.0]], 40);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .08 * Math.sin(x * 9 + y * 5) * Math.cos(z * 8 - y * 3); p.setXYZ(i, x * n, y, z * n); } geo.computeVertexNormals();
    E.mesh(geo, K.gloss(0x2a2d33, { roughness: .25 }), g, 0, 0, 0); g.children[0].material.envMapIntensity = .6;
    E.mesh(new T.TorusGeometry(.13, .03, 6, 16), K.mat(0xffc21a), g, 0, .02, 0).rotation.x = Math.PI / 2;     // yellow tie
    return g;
  }
  function plasticTub() { // two halves (x<0, x>0) so it can crack in half
    const g = new T.Group(), blu = K.gloss(0x2f9be0, { roughness: .35 }), dk = K.mat(0x1d5f8f), W2 = 1.25, H = .85;
    S.halves = [-1, 1].map(s => { const h = new T.Group(); h.userData.s = s; g.add(h);
      E.mesh(new T.RoundedBoxGeometry(W2 / 2, .06, W2, 2, .02), blu, h, s * W2 / 4, .03, 0);
      E.mesh(new T.RoundedBoxGeometry(.06, H, W2, 2, .02), blu, h, s * (W2 / 2 - .03), H / 2, 0);
      [-1, 1].forEach(z => { E.mesh(new T.RoundedBoxGeometry(W2 / 2, H, .06, 2, .02), blu, h, s * W2 / 4, H / 2, z * (W2 / 2 - .03)); });
      E.mesh(new T.RoundedBoxGeometry(.1, .07, W2 + .06, 2, .03), blu, h, s * (W2 / 2 - .02), H, 0);                                   // thick rim
      [-1, 1].forEach(z => E.mesh(new T.RoundedBoxGeometry(W2 / 2, .07, .1, 2, .03), blu, h, s * W2 / 4, H, z * (W2 / 2 - .02)));
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { E.mesh(new T.RoundedBoxGeometry(.03, .1, .18, 2, .01), dk, h, s * (W2 / 2 + .001), .2 + r * .2, -.42 + c * .28);
        E.mesh(new T.RoundedBoxGeometry(.09, .1, .03, 2, .01), dk, h, s * (W2 / 4 + (c % 2 ? .12 : -.12)) , .2 + r * .2, W2 / 2 + .001); }
      E.mesh(new T.RoundedBoxGeometry(.05, .09, .32, 2, .03), dk, h, s * (W2 / 2 + .01), H - .14, 0);                                     // handle slot
      return h; });
    return g;
  }
  function wicker() {
    const g = new T.Group(), W2 = 1.3, H = 1.0;
    const tex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#9a6a35'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 32) { const o = (y / 16) % 2 ? 16 : 0;
      const gr = c.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, '#c99a5b'); gr.addColorStop(.5, '#e0b878'); gr.addColorStop(1, '#8a5a2a'); c.fillStyle = gr; c.fillRect(x + o, y + 1, 28, 14); }
      c.strokeStyle = 'rgba(70,40,15,.8)'; c.lineWidth = 3; for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } });
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(3, 1.5);
    const wm = new T.MeshStandardMaterial({ map: tex, roughness: .8 });
    S.rows = [];
    for (let r = 0; r < 6; r++) { const row = new T.Group(); row.position.y = .08 + r * H / 6; g.add(row); S.rows.push(row);
      [-1, 1].forEach(s => { E.mesh(new T.BoxGeometry(.07, H / 6 + .005, W2), wm, row, s * (W2 / 2 - .035), H / 12, 0); E.mesh(new T.BoxGeometry(W2, H / 6 + .005, .07), wm, row, 0, H / 12, s * (W2 / 2 - .035)); }); }
    E.mesh(new T.BoxGeometry(W2, .08, W2), K.mat(0x7a4a22, { roughness: .8 }), g, 0, .04, 0);
    const leath = K.gloss(0x5a3218, { roughness: .5 }); S.rim = new T.Group(); g.add(S.rim);
    [-1, 1].forEach(s => { E.mesh(new T.RoundedBoxGeometry(.14, .12, W2 + .1, 3, .05), leath, S.rim, s * W2 / 2, H + .1, 0); E.mesh(new T.RoundedBoxGeometry(W2 + .1, .12, .14, 3, .05), leath, S.rim, 0, H + .1, s * W2 / 2); });
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(q => E.mesh(new T.CylinderGeometry(.04, .04, H + .1, 10), K.mat(0x6b4223), g, q[0] * W2 / 2, (H + .1) / 2, q[1] * W2 / 2));
    [-1, 1].forEach(s => { const hd = E.mesh(new T.TorusGeometry(.12, .025, 8, 16, Math.PI), K.mat(0xe8d6a8), g, s * (W2 / 2 + .02), .6, 0); hd.rotation.set(0, Math.PI / 2, Math.PI); });
    [-.4, .4].forEach(x => E.mesh(new T.RoundedBoxGeometry(.12, .1, W2 + .2, 2, .03), K.mat(0x6b4223), g, x, -.02, 0));                     // skids
    K.bolts(S.rim, [[-.65, 1.17, -.65], [.65, 1.17, -.65], [-.65, 1.17, .65], [.65, 1.17, .65]], .03);
    return g;
  }
  function burner() {
    const g = new T.Group(), st = K.metal(0xd6dbe0), dk = K.mat(0x2a2d33, { roughness: .5 });
    const coil = new T.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => V3(Math.cos(i * .5) * .17, -.25 + i * .0055, Math.sin(i * .5) * .17)));
    [-.2, .2].forEach(x => { E.mesh(new T.TubeGeometry(coil, 200, .028, 8), st, g, x, 0, 0); E.mesh(K.lathe([[.08, -.3], [.12, -.3], [.1, .28], [.06, .32]], 20), dk, g, x, 0, 0);
      E.mesh(K.lathe([[.05, .3], [.1, .36], [.13, .42]], 20), K.metal(0xc8a24a), g, x, 0, 0); });                                           // jets
    E.mesh(new T.RoundedBoxGeometry(.8, .06, .45, 2, .02), st, g, 0, -.32, 0);
    const bv = E.mesh(new T.RoundedBoxGeometry(.12, .1, .1, 2, .02), K.gloss(0xe5322d), g, 0, -.4, .18);                                     // blast valve
    E.mesh(new T.CylinderGeometry(.015, .015, .25, 8), K.metal(0xc8a24a), g, .12, -.45, .2).rotation.z = 1.2;
    // square load frame with poles down to the basket corners
    S.poles = []; [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(q => { const m = E.mesh(new T.CylinderGeometry(.03, .03, 1.5, 10), dk, g, q[0] * .55, -.95, q[1] * .55); m.rotation.set(q[1] * .05, 0, -q[0] * .05); S.poles.push(m); });
    E.mesh(new T.TorusGeometry(.6, .03, 6, 4), dk, g, 0, -.3, 0).rotation.set(Math.PI / 2, 0, Math.PI / 4);
    return g;
  }
  function tanks() { const g = new T.Group();
    [[-.38, -.38], [.38, -.38]].forEach(q => { E.mesh(K.lathe([[0, 0], [.16, .02], [.18, .1], [.18, .62], [.14, .72], [.05, .76], [0, .76]], 24), K.gloss(0xf2f2ee), g, q[0], .06, q[1]);
      E.mesh(new T.CylinderGeometry(.045, .045, .08, 12), K.metal(0xc8a24a), g, q[0], .86, q[1]); E.mesh(new T.CylinderGeometry(.05, .05, .015, 16), K.mat(0x1b1d22), g, q[0] + .1, .66, q[1] + .14).rotation.x = Math.PI / 2;
      const b = K.decal('GAS', .2, .08, '#e5322d', '#ffffff'); b.position.set(q[0], .45, q[1] + .185); g.add(b); }); return g; }
  function hairDryer() { const g = new T.Group(), pk = K.gloss(0xb36bff);
    E.mesh(new T.CylinderGeometry(.07, .08, .3, 20), pk, g, 0, .15, 0); E.mesh(new T.CylinderGeometry(.085, .085, .03, 20), K.mat(0x1b1d22), g, 0, .3, 0);
    E.mesh(new T.RoundedBoxGeometry(.06, .22, .07, 2, .02), pk, g, 0, .05, .1).rotation.x = .3; return g; }

  function build() {
    S.bal = K.prop(new T.Group());
    S.tub = plasticTub(); S.bal.add(S.tub); S.wick = wicker(); S.bal.add(S.wick);
    S.bag = trashBag(); S.bal.add(S.bag);
    S.burn = burner(); S.burn.position.set(0, 2.55, 0); S.bal.add(S.burn); S.tanks = tanks(); S.bal.add(S.tanks);
    S.env = envelope(); S.env.position.y = MOUTH; S.bal.add(S.env);
    S.cables = []; [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(q => { const m = E.mesh(new T.CylinderGeometry(.012, .012, 1, 6), K.mat(0x3a3f46), S.bal, 0, 0, 0); m.userData.q = q; S.cables.push(m); });
    S.strings = []; [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(q => { const m = E.mesh(new T.CylinderGeometry(.008, .008, 1, 4), K.mat(0xf2f2ee), S.bal, 0, 0, 0); m.userData.q = q; S.strings.push(m); });
    S.pil = K.makeJacob(); S.bal.add(S.pil.root);
    S.dryer = hairDryer(); E.scene.add(S.dryer); S.dryer.visible = false;
    [S.tub, S.wick, S.burn, S.tanks].forEach(o => K.outline(o, .018)); K.outline(S.bag, .02); K.outline(S.env, .045); K.outline(S.dryer, .012);
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.07, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.air = Pp(400, { color: 0xffd8a0, size: .06, opacity: .7 }); S.heat = Pp(300, { color: 0xfff0d0, size: .12, opacity: .35 });
    S.flm = Pp(700, { color: 0xff7a1a, size: .16, opacity: .95 }); S.flc = Pp(300, { color: 0xffe066, size: .1, opacity: 1 });
  }
  const line = (m, a, b) => { const v = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1, v.length(), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); };
  /* place the balloon. st = stage; env: 'up' | 'side' (lying on the lawn, f = how inflated) */
  function bal(st, pos, o) {
    o = o || {}; S.bal.visible = true; pos = pos || PAD; S.bal.position.set(pos[0], pos[1], pos[2]); S.bal.rotation.set(0, o.yaw || 0, 0);
    S.tub.visible = st <= 3; S.wick.visible = st >= 4; S.bag.visible = st === 0; S.burn.visible = st >= 2; S.tanks.visible = st >= 2; S.env.visible = st >= 1;
    S.halves.forEach(h => { h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); }); S.rows.forEach(r => r.visible = true); S.rim.visible = true; S.wick.scale.set(1, 1, 1);
    S.burn.position.y = 2.55; S.gores.forEach(m => m.visible = true);
    S.cap.visible = st < 3; S.vent.visible = st >= 3; S.vent.position.y = 8.38; S.vent.rotation.set(0, 0, 0); S.cord.visible = st >= 3;
    const f = o.f == null ? 1 : o.f;
    if (o.env === 'side') { S.env.rotation.set(0, 0, -Math.PI / 2); S.env.scale.set(f, 1, f); S.env.position.set(.9, 3.35 * f + .02, 0); }
    else { S.env.rotation.set(0, 0, 0); S.env.scale.set(1, 1, 1); S.env.position.set(0, MOUTH, 0); }
    S.bag.position.set(0, 2.2, 0); S.bag.scale.set(1, 1, 1);
    // cables from basket corners to the mouth ring (upright only)
    S.env.updateMatrix(); const up = o.env !== 'side' && st >= 1;
    S.cables.forEach(m => { m.visible = up; if (up) line(m, V3(m.userData.q[0] * .6, .95, m.userData.q[1] * .6), V3(m.userData.q[0] * .7, MOUTH, m.userData.q[1] * .7)); });
    S.strings.forEach(m => { m.visible = st === 0; if (st === 0) line(m, V3(m.userData.q[0] * .6, .85, m.userData.q[1] * .6), V3(m.userData.q[0] * .08, 2.22, m.userData.q[1] * .08)); });
    if (S.cord.visible) { line(S.cord, V3(.05, 8.35, 0), V3(.35, -1.4, .2)); }
    S.pil.root.visible = o.pilot !== false; S.pil.root.position.set(.05, .08, .1); S.pil.root.rotation.set(0, o.py || 0, 0); S.pil.pose('stand', E.t); S.pil.face(o.face || 'happy', E.t);
  }
  const wp = v => { S.bal.updateMatrixWorld(true); return S.bal.localToWorld(V3(v[0], v[1], v[2])); };
  const camB = (o, o2, t, t2, u, fov) => { const p = S.bal.position; E.move([p.x + o[0], p.y + o[1], p.z + o[2]], [p.x + o2[0], p.y + o2[1], p.z + o2[2]], [p.x + t[0], p.y + t[1], p.z + t[2]], [p.x + t2[0], p.y + t2[1], p.z + t2[2]], ease(u), fov); };
  function burnerFlame(k) { S.flm.pts.visible = S.flc.pts.visible = k > 0; if (!k) return; S.bal.updateMatrixWorld(true);
    const f = (q, sp, len) => { const ph = (q[0] + E.t * 2.6 * (.8 + q[1] * .4)) % 1, a = q[2] * 6.283, x = q[1] < .5 ? -.2 : .2, r = sp * (.3 + ph * .7) * Math.sqrt(q[3]);
      const v = S.bal.localToWorld(V3(x * (1 - ph) + Math.cos(a) * r, 3.0 + ph * len * k, Math.sin(a) * r)); return [v.x, v.y, v.z]; };
    S.flm.set(q => f(q, .28, 1.6)); S.flc.set(q => f(q, .1, .9)); S.flm.pts.material.size = .16 + .02 * Math.sin(E.t * 40); }
  function heat(k, from, up) { S.heat.pts.visible = k > 0; if (!k) return; const c = wp(from); S.heat.set(q => { const ph = (q[0] + E.t * .5) % 1, a = q[1] * 6.283, r = .2 + q[2] * .9 + ph * .5; return [c.x + Math.cos(a) * r, c.y + ph * (up || 3), c.z + Math.sin(a) * r]; }); }
  function stars(head) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(head.x + Math.cos(a) * .35, head.y + .25 + Math.sin(a * 2) * .04, head.z + Math.sin(a) * .35); m.rotation.y = E.t * 4; }); }
  function dryerAt(pos, aim) { S.dryer.visible = true; S.dryer.position.copy(pos); S.dryer.quaternion.setFromUnitVectors(V3(0, 1, 0), aim.clone().normalize()); }
  function armsUp(p) { p.aR.sh.rotation.set(-2.7, 0, .15); p.aL.sh.rotation.set(-2.7, 0, -.15); p.aR.el.rotation.x = p.aL.el.rotation.x = -.2; }
  function waveArm(p) { p.aR.sh.rotation.set(0, 0, 2.6); p.aR.el.rotation.set(0, 0, .3 + Math.sin(E.t * 8) * .4); }
  const riseY = (t0, k) => Math.max(0, (E.t - t0)) * k;

  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }

  const beats = [
    [ // 0 Your friend Jacob holds a hair dryer under a giant trash bag, tied to a laundry basket.
      (E, u, s) => { bal(0, PAD, { yaw: .5 }); const k = E.easeOut(E.cl(u * 1.4, 0, 1)); S.bag.scale.set(.3 + .7 * k, .35 + .65 * k, .3 + .7 * k); armsUp(S.pil);
        dryerAt(wp([0, 1.95, .12]), V3(0, 1, 0)); S.air.pts.visible = true; const o = wp([0, 2.2, .12]); S.air.pts.material.size = .05; S.air.set(q => { const ph = (q[0] + E.t * 1.5) % 1; return [o.x + (q[1] - .5) * .2, o.y + ph * .8, o.z + (q[2] - .5) * .2]; });
        E.move([3.2, 1.9, 7.2], [2.9, 2.0, 6.7], [0, 1.6, 2], [0, 1.7, 2], ease(u), 46); },
      // Boom, he has a hot air balloon.
      (E, u, s) => { bal(0, PAD, { yaw: .5 }); armsUp(S.pil); S.pil.aL.sh.rotation.set(0, 0, -.2); dryerAt(wp([.1, 1.95, .12]), V3(0, 1, 0)); S.bag.rotation.z = Math.sin(E.t * 2) * .04;
        E.move([1.6, .9, 5.6], [1.5, 1.0, 5.3], [0, 2.0, 2], [0, 2.1, 2], ease(u), 48); },
      // The bag floats up... without him.
      (E, u, s) => { bal(0, PAD, { yaw: .5, face: 'calm' }); const tf = W(0, 'floats') - .2, d = Math.max(0, E.t - tf); S.bag.position.y = 2.2 + d * d * 1.2 + d * .6; S.bag.rotation.z = d * .3;
        S.strings.forEach(m => m.visible = d <= 0); dryerAt(wp([0, 1.95, .12]), V3(0, 1, 0)); if (d > 0) { S.pil.face(d > .9 ? 'shock' : 'calm', E.t); S.pil.head.rotation.x = -.5; } else armsUp(S.pil);
        if (d <= 0) armsUp(S.pil); E.look(2.9, .6, 6.4, 0, 2.6 + d * .8, 2, 52); },
      // Jacob. Come on, bro.
      (E, u, s) => { bal(0, PAD, { yaw: .5, face: 'tired' }); S.bag.position.y = 14 + E.t; S.strings.forEach(m => m.visible = false); S.pil.head.rotation.z = Math.sin(E.t * 2) * .1;
        dryerAt(wp([.3, .9, .3]), V3(1, .2, 0)); S.pil.aR.sh.rotation.set(-.6, 0, .3);
        E.move([1.4, 1.6, 4.6], [1.3, 1.55, 4.3], [0, 1.55, 2], [0, 1.55, 2], ease(u), 44); }
    ],
    [ // 1 So he sews a huge bag out of tough nylon, open at the bottom.
      (E, u, s) => { bal(1, PAD, { env: 'side', f: .55, pilot: false }); const n = S.gores.length, k = E.cl(u * 1.35, 0, 1) * n; S.gores.forEach((m, i) => m.visible = i < k);
        const j = K.jacob(-1.2, 4.8, .5, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.3, 0, .3);
        E.move([-2.5, 5.2, 13.5], [-2.2, 5.0, 13.0], [3.5, 1.2, 1.5], [3.5, 1.2, 1.5], ease(u), 46); },
      // This is the envelope.
      (E, u, s) => { bal(1, PAD, { env: 'side', f: .55, pilot: false }); const j = K.jacob(-1.2, .2, .9, 'stand', 'happy', E.t);
        E.move([-2.6, 1.6, 7.6], [-2.4, 1.6, 7.2], [1.2, 1.7, 2], [1.4, 1.7, 2], ease(u), 44); },
      // It holds way more air.
      (E, u, s) => { bal(1, PAD, { env: 'side', f: .55 + .08 * ease(u), pilot: false }); const j = K.jacob(-.6, 3.6, .3, 'stand', 'calm', E.t);
        E.move([10.5, 3.2, 13], [10, 3.0, 12.4], [4, 1.6, 2], [4, 1.6, 2], ease(u), 46); }
    ],
    [ // 2 But a hair dryer can't heat that much air.
      (E, u, s) => { bal(1, PAD, { env: 'side', f: .6, pilot: false }); const j = K.jacob(.2, 3.2, Math.PI / 2 + .1, 'stand', 'calm', E.t); j.aR.sh.rotation.set(-1.5, 0, .1);
        dryerAt(V3(.65, 1.15, 3.25), V3(1, 0, -.2)); S.air.pts.visible = true; S.air.pts.material.size = .04; S.air.set(q => { const ph = (q[0] + E.t * 1.2) % 1; return [.8 + ph * .7, 1.15 + (q[1] - .5) * .15 * ph, 3.2 + (q[2] - .5) * .15 - ph * .15]; });
        E.move([-.6, 1.6, 5.6], [-.5, 1.55, 5.3], [.7, 1.2, 3], [.7, 1.2, 3], ease(u), 42); },
      // It's giving sad pancake.
      (E, u, s) => { const f = E.lp(.6, .12, E.easeOut(E.cl(u * 1.5, 0, 1))); bal(1, PAD, { env: 'side', f, pilot: false }); S.env.scale.z = 1 + (.6 - f) * .25;
        const j = K.jacob(.2, 3.4, Math.PI / 2 + .3, 'stand', 'tired', E.t); dryerAt(V3(.6, .95, 3.4), V3(.3, -1, 0));
        E.move([-3.5, 7.5, 9.5], [-3.3, 7.8, 9.2], [3.5, 0, 1.6], [3.5, 0, 1.6], ease(u), 46); }
    ],
    [ // 3 So he mounts a big gas flame under the opening.
      (E, u, s) => { bal(2, PAD, { env: 'side', f: .6, face: 'happy' }); const k = E.easeOut(E.cl(u * 1.6, 0, 1)); S.burn.position.y = 2.55 + (1 - k) * 2; S.tanks.position.y = (1 - E.easeOut(E.cl(u * 2.5, 0, 1))) * 1.5;
        camB([2.4, 2.4, 3.4], [2.2, 2.3, 3.1], [0, 1.9, 0], [0, 2.0, 0], u, 46); },
      // This is a burner.
      (E, u, s) => { bal(2, PAD, { env: 'side', f: .7, face: 'happy' }); burnerFlame(1); S.pil.aR.sh.rotation.set(-2.4, 0, .3); E.shake = .01;
        camB([1.15, 2.55, 1.45], [1.1, 2.5, 1.4], [0, 2.75, 0], [0, 2.8, 0], u, 46); },
      // Hot air is lighter than cool air, so up he goes.
      (E, u, s) => { const tu = W(3, 'up') - .3, y = Math.max(0, E.t - tu) ** 2 * .6; bal(2, [PAD[0], y, PAD[2]], {}); burnerFlame(.8); heat(1, [0, MOUTH + 1, 0], 6);
        if (y > 0) K.dust(V3(PAD[0], 0, PAD[2]), Math.max(0, 1 - y), E.t); E.look(-5, 2.8 + y * .5, 15, 0, 6 + y * .8, 2, 50); }
    ],
    [ // 4 [dryly] But now he just keeps rising,
      (E, u, s) => { const y = 30 + E.t * 1.4; bal(2, [0, y, 2], { face: 'calm' }); heat(.6, [0, MOUTH + 1, 0], 6);
        E.look(-9, y + 3, 18, 0, y + 5.5, 2, 46); },
      // and he can't get back down.
      (E, u, s) => { const y = 55 + E.t * 1.4; bal(2, [0, y, 2], { face: 'scared' }); S.pil.pose('panic', E.t); S.pil.root.position.y = .08; S.pil.head.rotation.x = .5;
        camB([.5, 2.6, 1.6], [.45, 2.5, 1.5], [0, -40, -2], [0, -40, -2], u, 60); }
    ],
    [ // 5 So he adds a round flap at the very top that opens when he pulls a cord, letting hot air out.
      (E, u, s) => { const y = 60; bal(3, [0, y, 2], { face: 'happy' }); const k = E.easeOut(E.cl(u * 2, 0, 1)); S.vent.position.y = 8.38 + (1 - k) * 2.5; S.vent.rotation.z = (1 - k) * .4;
        camB([2.6, MOUTH + 13.8, 3.0], [2.4, MOUTH + 13.5, 2.8], [0, MOUTH + 8.6, 0], [0, MOUTH + 8.6, 0], u, 46); },
      // This is a parachute vent.
      (E, u, s) => { const y = 60; bal(3, [0, y, 2], {}); const k = E.ease(E.cl(u * 1.6, 0, 1)); S.vent.position.y = 8.38 - k * .7; S.vent.rotation.x = k * .15;
        heat(k, [0, MOUTH + 7.9, 0], 2.5); camB([2.3, MOUTH + 10.6, 2.6], [2.2, MOUTH + 10.5, 2.5], [0, MOUTH + 8.1, 0], [0, MOUTH + 8.1, 0], u, 44); },
      // Now he can come down.
      (E, u, s) => { const y = 34 - E.t * .4; bal(3, [0, y, 2], { face: 'happy' }); S.vent.position.y = 8.0; S.pil.aR.sh.rotation.set(-2.5, 0, .2);
        E.look(-8, y + 4, 17, 0, y + 6, 2, 46); }
    ],
    [ // 6 But he comes down a bit fast,
      (E, u, s) => { const tl = W(6, 'cracks') - .25, y = Math.max(0, (tl - E.t) * 4.5); bal(3, [LAND[0], y, LAND[2]], { face: 'scared' }); S.pil.pose('panic', E.t); S.pil.root.position.y = .08; S.vent.position.y = 7.9;
        E.look(LAND[0] - 3, .4, LAND[2] + 7.5, LAND[0], 3 + y * .6, LAND[2], 56); },
      // and the plastic basket cracks in half.
      (E, u, s) => { const tl = W(6, 'cracks') - .25, d = Math.max(0, E.t - tl), y = Math.max(0, -(E.t - tl) * 4.5); bal(3, [LAND[0], y, LAND[2]], { face: d > 0 ? 'shock' : 'scared' }); S.vent.position.y = 7.9;
        const k = E.easeOut(E.cl(d * 3, 0, 1)); S.halves.forEach(h => { h.rotation.z = h.userData.s * -k * .9; h.position.x = h.userData.s * k * .15; });
        S.pil.root.position.y = .08 - k * .5; if (d > 0) { K.dust(V3(LAND[0], 0, LAND[2]), 1, E.t); if (d < .5) E.shake = .25 * (1 - d / .5); }
        camB([2.2, 1.3, 3.4], [2.1, 1.2, 3.2], [0, .7, 0], [0, .6, 0], u, 46); },
      // Lowkey rough landing.
      (E, u, s) => { bal(3, [LAND[0], 0, LAND[2]], { pilot: false }); S.halves.forEach(h => { h.rotation.z = h.userData.s * -.9; h.position.x = h.userData.s * .15; });
        S.env.rotation.z = -ease(E.cl(u * 1.3, 0, 1)) * .5; S.env.position.x = ease(E.cl(u * 1.3, 0, 1)) * 1.2; S.cables.forEach(m => m.visible = false); S.burn.visible = S.tanks.visible = true;
        const j = K.jacob(LAND[0], LAND[2] + .1, .4, 'sit', 'tired', E.t, -.36); j.head.rotation.z = Math.sin(E.t * 3) * .15; stars(V3(LAND[0], 1.55, LAND[2] + .1));
        E.move([LAND[0] - 1.6, 1.6, LAND[2] + 4.8], [LAND[0] - 1.4, 1.7, LAND[2] + 4.5], [LAND[0] + .5, 1.2, LAND[2]], [LAND[0] + .5, 1.3, LAND[2]], ease(u), 48); }
    ],
    [ // 7 So he weaves a new basket out of wicker, which bends instead of breaking.
      (E, u, s) => { bal(4, PAD, { pilot: false }); S.env.visible = S.burn.visible = S.tanks.visible = false; S.cables.forEach(m => m.visible = false);
        const k = E.cl(u * 1.4, 0, 1) * 7; S.rows.forEach((r, i) => r.visible = i < k); S.rim.visible = k > 6.2;
        const j = K.jacob(-1.25, 2.3, 1.6, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.3, 0, .1); j.aL.sh.rotation.set(-1.3, 0, -.1);
        E.move([1.6, 2.0, 5.9], [1.4, 1.9, 5.6], [-.3, .6, 2], [-.3, .6, 2], ease(u), 44); },
      // This is a wicker gondola.
      (E, u, s) => { bal(4, PAD, { face: 'happy' }); S.env.visible = false; S.cables.forEach(m => m.visible = false);
        camB([1.6, 1.3, 2.1], [1.5, 1.25, 1.9], [0, .7, 0], [0, .72, 0], u, 46); },
      // Now he lands soft, no cap...
      (E, u, s) => { const tl = W(7, 'soft') - .4, d = E.t - tl, y = d < 0 ? -d * 2.2 : 0; bal(4, [LAND[0], y, LAND[2]], { face: 'happy' }); S.vent.position.y = 7.9;
        if (d > 0) { const sq = Math.exp(-d * 4) * Math.sin(d * 14) * .12; S.wick.scale.set(1 + sq * .5, 1 - sq, 1 + sq * .5); if (d < 1.2) K.dust(V3(LAND[0], 0, LAND[2]), (1.2 - d) * .6, E.t); }
        camB([2.4, 1.1, 3.4], [2.3, 1.1, 3.2], [0, .9, 0], [0, .9, 0], u, 46); },
      // right next to your neighbor's pool. [chuckles]
      (E, u, s) => { bal(4, LAND, { face: 'happy' }); S.vent.position.y = 8.38; waveArm(S.pil);
        E.move([LAND[0] + 6, 2.2, LAND[2] + 8.5], [LAND[0] + 6.6, 2.6, LAND[2] + 8.9], [LAND[0] - .5, 3.4, LAND[2] - 2.5], [LAND[0] - .5, 3.6, LAND[2] - 2.5], ease(u), 52); }
    ],
    [ // 8 Great job, Jacob. You built a hot air balloon. What should he build next?
      (E, u, s) => { bal(4, LAND, { face: 'happy', py: .72 }); waveArm(S.pil); burnerFlame(.35);
        E.move([LAND[0] + 5.5, 1.8, LAND[2] + 6.5], [LAND[0] + 7.5, 3.0, LAND[2] + 8.8], [LAND[0], 4.2, LAND[2]], [LAND[0], 5, LAND[2]], ease(u), 50); }
    ]
  ];
  const cuts = [['Boom', 'The', 'Jacob'], ['This', 'It'], ["It's"], ['This', 'Hot'], ['and'], ['This', 'Now'], ['and', 'Lowkey'], ['This', 'Now', 'right'], []];
  const hero = (E_, u, s) => { K.reset(); [S.air, S.heat, S.flm, S.flc].forEach(p => p.pts.visible = false); S.stars.visible = false; S.dryer.visible = false;
    bal(4, PAD, { face: 'happy', py: -.6 }); waveArm(S.pil); burnerFlame(.5); E.look(-6, 2.2, 13.5, 0, 5.2, 2, 50); };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { K.reset(); [S.air, S.heat, S.flm, S.flc].forEach(p => p.pts.visible = false); S.stars.visible = false; S.dryer.visible = false;
    S.tanks.position.y = 0; S.bag.rotation.set(0, 0, 0); return f(E_, u, s, d); }; }));
  return { setup, beats, cuts, hero };
})();
