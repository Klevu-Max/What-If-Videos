/* Jacob builds a helicopter (build format). The lawn-chair helicopter sits on the lawn pad; its nose (Jacob's front) points +z.
   Stages: 0 lawn chair + wooden pole + ceiling fan, 1 + platform/skids/engine/mast + tail boom, 2 long airfoil blades, 3 + swashplate. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const P0 = [0, 0, 2], ROT = [0, 2.65, -.6];

  function chair() {
    const g = new T.Group();
    const al = K.mat(0xc9d1d8, { metalness: .8, roughness: .3 }), wood = K.mat(0xb9864f, { roughness: .7 });
    const sA = K.mat(0x2b9ed8, { roughness: .6 }), sB = K.mat(0xf4f4f4, { roughness: .6 });
    const tube = (a, b, r) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
      const m = E.mesh(new T.CylinderGeometry(r || .022, r || .022, L, 10), al, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); return m; };
    [-1, 1].forEach(s => { const x = s * .32;
      tube([x, 0, .34], [x, .44, .28]); tube([x, 0, -.3], [x, .44, -.24]); tube([x, .44, .3], [x, .44, -.26]);      // legs + seat rail
      tube([x, .44, -.26], [x, 1.18, -.5]);                                                                         // back post
      tube([x, .44, .3], [x, .62, .3]); tube([x, .62, -.3], [x, .62, .34], .001);
      E.mesh(new T.BoxGeometry(.1, .04, .7), wood, g, x, .64, .02);                                                 // armrest
      E.mesh(new T.CylinderGeometry(.03, .03, .03, 10), K.mat(0x333333), g, x, .01, .34); E.mesh(new T.CylinderGeometry(.03, .03, .03, 10), K.mat(0x333333), g, x, .01, -.3); });
    tube([-.32, .44, -.26], [.32, .44, -.26]); tube([-.32, .44, .3], [.32, .44, .3]); tube([-.32, 1.18, -.5], [.32, 1.18, -.5]);
    for (let i = 0; i < 6; i++) E.mesh(new T.BoxGeometry(.66, .025, .085), i % 2 ? sB : sA, g, 0, .445, .26 - i * .1);   // woven seat straps
    for (let i = 0; i < 7; i++) { const k = (i + .5) / 7, m = E.mesh(new T.BoxGeometry(.66, .085, .025), i % 2 ? sB : sA, g, 0, E.lp(.5, 1.14, k), E.lp(-.28, -.49, k)); m.rotation.x = -.32; }
    K.bolts(g, [[-.33, .62, .3], [.33, .62, .3], [-.33, .44, -.26], [.33, .44, -.26]], .028);
    return g;
  }
  function ceilingFan() {
    const g = new T.Group(); const brass = K.mat(0xc8a24a, { metalness: .75, roughness: .3 }), wood = K.mat(0x8a5a32, { roughness: .6 });
    E.mesh(K.lathe([[0, .12], [.16, .1], [.2, .02], [.17, -.08], [.08, -.12], [0, -.12]], 32), brass, g, 0, 0, 0);      // motor housing
    E.mesh(new T.CylinderGeometry(.03, .03, .22, 10), brass, g, 0, .22, 0);                                          // downrod
    E.mesh(K.lathe([[0, -.13], [.12, -.13], [.1, -.22], [.04, -.27], [0, -.28]], 24), K.mat(0xfff3d6, { emissive: 0xffe2a0, emissiveIntensity: .25, roughness: .2 }), g, 0, 0, 0); // light bowl
    S.fanBl = new T.Group(); g.add(S.fanBl);
    for (let i = 0; i < 5; i++) { const a = new T.Group(); a.rotation.y = i * Math.PI * 2 / 5; S.fanBl.add(a);
      E.mesh(new T.BoxGeometry(.32, .03, .06), brass, a, .3, 0, 0);
      E.mesh(new T.RoundedBoxGeometry(1.0, .025, .24, 2, .01), wood, a, .92, .01, 0); }
    S.cord = E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0, .1, -.05], [0, -.1, -.12], [0, -1.2, -.1], [0, -2.4, -.12], [.3, -2.5, -.6], [1.4, -2.52, -2.5], [1, -2.52, -6]].map(p => new T.Vector3(...p))), 60, .018, 6), K.mat(0xff7a1a, { roughness: .5 }), g, 0, 0, 0);
    return g;
  }
  function airfoilBlade(len) {
    const g = new T.Group(); const sh = new T.Shape();
    sh.moveTo(-.17, 0); sh.bezierCurveTo(-.15, .055, .02, .06, .17, .004); sh.lineTo(.17, -.004); sh.bezierCurveTo(.05, -.01, -.12, -.02, -.17, 0);
    const mk = (L, mat, x0) => { const geo = new T.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false, curveSegments: 16 }); geo.rotateY(Math.PI / 2); const m = E.mesh(geo, mat, g, x0, 0, 0); return m; };
    mk(len - .55, K.mat(0xf4f4f0, { roughness: .35 }), .25); mk(.25, K.mat(0xffc21a, { roughness: .35 }), len - .3); mk(.05, K.mat(0x1b1d22), len - .35); mk(.05, K.mat(0x1b1d22), len - .05 - .3 + .3);
    E.mesh(new T.BoxGeometry(.3, .07, .16), K.mat(0x3a3f46, { metalness: .7, roughness: .35 }), g, .15, 0, 0);       // blade grip
    K.bolts(g, [[.08, .04, .05], [.22, .04, .05], [.08, .04, -.05], [.22, .04, -.05]], .018);
    return g;
  }
  function build() {
    S.h = K.prop(new T.Group()); S.hb = new T.Group(); S.h.add(S.hb);
    S.chair = chair(); S.hb.add(S.chair);
    S.pilot = K.makeJacob(); S.chair.add(S.pilot.root); S.pilot.root.position.set(0, .07, -.1);
    // stage 0: a 2x4 duct-taped to the chair back
    S.pole = new T.Group(); S.hb.add(S.pole);
    E.mesh(new T.BoxGeometry(.09, 2.1, .09), K.mat(0xc49a63, { roughness: .8 }), S.pole, 0, 1.45, -.6).geometry.translate(0, 0, 0);
    [.75, .95, 1.15].forEach(y => E.mesh(new T.BoxGeometry(.7, .05, .12), K.mat(0x9aa0a6, { roughness: .5 }), S.pole, 0, y, -.53));
    // stage 1+: platform, skids, engine, mast
    S.rig = new T.Group(); S.hb.add(S.rig);
    const red = K.mat(0xd8342c, { roughness: .4, metalness: .2 }), dark = K.mat(0x2d3137, { metalness: .6, roughness: .4 }), steel = K.mat(0xaeb6be, { metalness: .85, roughness: .25 });
    E.mesh(new T.RoundedBoxGeometry(1.1, .07, 1.95, 2, .03), K.mat(0x8f99a3, { metalness: .7, roughness: .35 }), S.rig, 0, .2, -.25);
    [-1, 1].forEach(s => { const sk = E.mesh(new T.CylinderGeometry(.045, .045, 2.6, 12), steel, S.rig, s * .7, .05, -.15); sk.rotation.x = Math.PI / 2;
      E.mesh(new T.TorusGeometry(.12, .045, 8, 16, Math.PI / 2), steel, S.rig, s * .7, .17, 1.15).rotation.y = Math.PI / 2;
      [.55, -.85].forEach(z => { const c = E.mesh(new T.CylinderGeometry(.035, .035, .26, 8), steel, S.rig, s * .62, .12, z); c.rotation.z = s * .5; }); });
    [.55, -.85].forEach(z => E.mesh(new T.CylinderGeometry(.03, .03, 1.2, 8), steel, S.rig, 0, .22, z).rotation.z = Math.PI / 2);
    S.engine = new T.Group(); S.engine.position.set(0, .5, -.85); S.rig.add(S.engine);
    E.mesh(new T.RoundedBoxGeometry(.62, .5, .5, 3, .08), red, S.engine, 0, 0, 0);
    for (let i = 0; i < 7; i++) E.mesh(new T.BoxGeometry(.66, .025, .3), dark, S.engine, 0, -.15 + i * .05, -.12);          // cooling fins
    E.mesh(new T.CylinderGeometry(.07, .07, .05, 16), K.mat(0xffc21a), S.engine, .18, .27, .12);                          // fuel cap
    E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-.31, 0, 0], [-.45, -.05, -.05], [-.5, -.15, -.3], [-.5, -.15, -.55]].map(p => new T.Vector3(...p))), 20, .045, 8), dark, S.engine, 0, 0, 0); // exhaust
    S.exhaustTip = new T.Vector3(-.5, -.15, -.6);
    E.mesh(new T.TorusGeometry(.06, .015, 8, 16), K.mat(0x1b1d22), S.engine, .33, .05, .1).rotation.y = Math.PI / 2;     // pull-start
    const dec = K.decal('JACOB-1', .5, .14, '#ffffff', '#d8342c'); dec.position.set(.312, .05, -.05); dec.rotation.y = Math.PI / 2; S.engine.add(dec);
    E.mesh(new T.RoundedBoxGeometry(.3, .26, .3, 2, .05), dark, S.rig, 0, .87, -.6);                                    // gearbox
    S.mast = E.mesh(new T.CylinderGeometry(.06, .06, 1.7, 14), steel, S.rig, 0, 1.8, -.6);
    S.servos = new T.Group(); S.rig.add(S.servos);
    [0, 2.09, 4.19].forEach(a => { E.mesh(new T.BoxGeometry(.08, .12, .1), K.mat(0x1b1d22), S.servos, Math.cos(a) * .16, 1.07, -.6 + Math.sin(a) * .16); });
    // tail boom (grows out along -z from its root)
    S.boom = new T.Group(); S.boom.position.set(0, .78, -1.1); S.rig.add(S.boom);
    const bl = E.mesh(new T.CylinderGeometry(.06, .08, 3, 14), red, S.boom, 0, .08, -1.5); bl.rotation.x = Math.PI / 2 - .05;
    for (let i = 0; i < 6; i++) { const z = -.2 - i * .5; const d = E.mesh(new T.CylinderGeometry(.018, .018, .56, 6), steel, S.boom, 0, -.12, z - .25); d.rotation.x = Math.PI / 2 + (i % 2 ? .45 : -.45); }
    E.mesh(new T.CylinderGeometry(.025, .025, 3, 8), steel, S.boom, 0, -.2, -1.5).rotation.x = Math.PI / 2;
    const fin = new T.Shape(); fin.moveTo(0, 0); fin.lineTo(-.5, 0); fin.lineTo(-.75, .7); fin.lineTo(-.45, .7); fin.lineTo(0, .08);
    const fg = new T.ExtrudeGeometry(fin, { depth: .04, bevelEnabled: false }); fg.rotateY(Math.PI / 2); E.mesh(fg, red, S.boom, -.02, .16, -2.7);
    const st = K.decal('J-1', .34, .16, '#ffc21a', '#1b1d22'); st.position.set(.03, .5, -3.25); st.rotation.y = Math.PI / 2; S.boom.add(st);
    E.mesh(new T.RoundedBoxGeometry(.16, .16, .16, 2, .04), dark, S.boom, .06, .18, -3.05);
    S.tr = new T.Group(); S.tr.position.set(.18, .18, -3.05); S.boom.add(S.tr);
    E.mesh(new T.CylinderGeometry(.05, .05, .08, 12), steel, S.tr, 0, 0, 0).rotation.z = Math.PI / 2;
    for (let i = 0; i < 2; i++) { const b = E.mesh(new T.BoxGeometry(.03, .5, .09), K.mat(0xf4f4f0), S.tr, .02, 0, 0); b.geometry.translate(0, .25, 0); b.rotation.x = i * Math.PI;
      E.mesh(new T.BoxGeometry(.035, .1, .095), K.mat(0xffc21a), b, 0, .44, 0); }
    // ceiling fan (stages 0-1) and airfoil rotor (2+)
    S.fan = ceilingFan(); S.fan.position.set(ROT[0], ROT[1] - .1, ROT[2]); S.hb.add(S.fan);
    S.rotor = new T.Group(); S.rotor.position.set(ROT[0], ROT[1], ROT[2]); S.hb.add(S.rotor);
    S.rspin = new T.Group(); S.rotor.add(S.rspin);
    E.mesh(new T.CylinderGeometry(.13, .13, .14, 16), dark, S.rspin, 0, 0, 0); E.mesh(new T.SphereGeometry(.09, 16, 10, 0, 6.3, 0, 1.6), K.mat(0xffc21a, { metalness: .4 }), S.rspin, 0, .07, 0);
    S.bl = []; [0, Math.PI].forEach(a => { const arm = new T.Group(); arm.rotation.y = a; S.rspin.add(arm); const p = new T.Group(); arm.add(p); const b = airfoilBlade(2.5); p.add(b); S.bl.push({ p, b }); });
    S.links = []; [0, Math.PI].forEach(a => { const l = E.mesh(new T.CylinderGeometry(.015, .015, .5, 6), steel, S.rspin, Math.cos(a) * .2, -.28, -Math.sin(a) * .2); S.links.push(l); });
    S.disc = new T.Mesh(new T.CircleGeometry(2.6, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1, depthWrite: false, side: T.DoubleSide })); S.disc.rotation.x = -Math.PI / 2; S.rotor.add(S.disc);
    // swashplate on the mast
    S.swash = new T.Group(); S.swash.position.set(0, 2.15, -.6); S.hb.add(S.swash);
    E.mesh(new T.CylinderGeometry(.3, .3, .06, 32), K.mat(0x7d868f, { metalness: .8, roughness: .3 }), S.swash, 0, 0, 0);
    S.swUp = E.mesh(new T.CylinderGeometry(.26, .26, .06, 32), K.mat(0xffa21a, { metalness: .6, roughness: .3 }), S.swash, 0, .08, 0);
    for (let i = 0; i < 10; i++) E.mesh(new T.SphereGeometry(.022, 8, 6), steel, S.swash, Math.cos(i * .628) * .28, .045, Math.sin(i * .628) * .28);
    E.mesh(new T.TorusGeometry(.09, .03, 8, 20), K.mat(0x1b1d22), S.swash, 0, .04, 0).rotation.x = Math.PI / 2;
    S.rods = []; [0, 2.09, 4.19].forEach(a => { const r = E.mesh(new T.CylinderGeometry(.018, .018, 1, 6), K.mat(0xd8342c), S.hb, 0, 0, 0); S.rods.push({ r, a }); });
    K.outline(S.h, .02);
    // dizzy stars
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.07, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
    // particles
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.air = Pp(500, { color: 0xffffff, size: .08, opacity: .75 }); S.spark = Pp(200, { color: 0xffb02a, size: .07, opacity: 1, additive: true });
    S.puff = Pp(200, { color: 0x3a3a3a, size: .6, opacity: .55 });
  }
  // stage + pose of the whole machine
  function heli(st, pos, yaw) {
    S.h.visible = true; pos = pos || P0; S.h.position.set(pos[0], pos[1], pos[2]); S.h.rotation.set(0, yaw || 0, 0); S.hb.rotation.set(0, 0, 0); S.hb.position.set(0, 0, 0);
    S.pole.visible = st === 0; S.rig.visible = st >= 1; S.fan.visible = st <= 1; S.rotor.visible = st >= 2; S.swash.visible = st >= 3; S.rods.forEach(r => r.r.visible = st >= 3); S.links.forEach(l => l.visible = st >= 3);
    S.chair.position.y = st >= 1 ? .23 : 0; S.chair.rotation.set(0, 0, 0); S.boom.scale.set(1, 1, 1); S.swash.position.y = 2.15; S.swash.rotation.set(0, 0, 0); S.rotor.rotation.set(0, 0, 0);
    S.bl.forEach(b => { b.b.scale.set(1, 1, 1); b.p.rotation.x = .12; }); S.disc.visible = false; S.fan.position.y = ROT[1] - .1; S.engine.position.x = 0;
    S.pilot.root.visible = true; S.pilot.pose('sit', E.t); S.pilot.face('happy', E.t); S.pilot.root.rotation.set(0, 0, 0);
  }
  function spin(a, fast) { S.fanBl.rotation.y = a; S.rspin.rotation.y = a; S.tr.rotation.x = a * 3.1; S.disc.visible = !!fast && S.rotor.visible; S.disc.material.opacity = (fast || 0) * .12; }
  function rods() { // keep the 3 swash rods between the servos and the (moving) lower ring
    const sw = S.swash; sw.updateMatrix();
    S.rods.forEach(o => { const a = new T.Vector3(Math.cos(o.a) * .16, 1.13, -.6 + Math.sin(o.a) * .16), b = new T.Vector3(Math.cos(o.a) * .26, -.03, Math.sin(o.a) * .26).applyMatrix4(sw.matrix);
      const v = b.clone().sub(a); o.r.position.copy(a).add(b).multiplyScalar(.5); o.r.scale.y = v.length(); o.r.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); });
  }
  function seatPanic() { const p = S.pilot, w = Math.sin(E.t * 11), v = Math.sin(E.t * 9 + 1); p.pose('sit', E.t); p.aL.sh.rotation.set(-2.2 + w * .5, 0, -.5 + v * .3); p.aR.sh.rotation.set(-2.2 - w * .5, 0, .5 - v * .3); p.aL.el.rotation.x = p.aR.el.rotation.x = -.6 + w * .3; }
  const wp = v => { S.h.updateMatrixWorld(true); return S.hb.localToWorld(new T.Vector3(...v)); };
  function airDown(k, top) { const c = wp(ROT); S.air.pts.visible = k > 0; if (k > 0) S.air.set(q => { const ph = (q[0] + E.t * .9 * k) % 1, a = q[1] * 6.283, r = 2.4 * Math.sqrt(q[2]);
    return [c.x + Math.cos(a) * r * (1 + ph * .2), c.y - .1 - ph * (top || 3.2) * k, c.z + Math.sin(a) * r * (1 + ph * .2)]; }); }
  function airUp(k) { const c = wp(ROT); S.air.pts.visible = true; S.air.set(q => { const ph = (q[0] + E.t * 1.1) % 1, a = q[1] * 6.283, r = 2.5 * Math.sqrt(q[2]);
    return [c.x + Math.cos(a) * r, c.y - 3 + ph * 5 * k, c.z + Math.sin(a) * r]; }); }
  function stars(head) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(head.x + Math.cos(a) * .35, head.y + .25 + Math.sin(a * 2) * .04, head.z + Math.sin(a) * .35); m.rotation.y = E.t * 4; }); }
  const camH = (o, o2, t, t2, u, fov) => { const p = S.h.position; E.move([p.x + o[0], p.y + o[1], p.z + o[2]], [p.x + o2[0], p.y + o2[1], p.z + o2[2]], [p.x + t[0], p.y + t[1], p.z + t[2]], [p.x + t2[0], p.y + t2[1], p.z + t2[2]], ease(u), fov); };

  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }

  const beats = [
    [ // 0 Your friend Jacob bolts a giant fan to the top of a lawn chair.
      (E, u, s) => { heli(0); S.pilot.root.visible = false; const k1 = E.easeOut(E.cl(u * 2.2, 0, 1)), k2 = E.easeOut(E.cl((u - .45) * 2.4, 0, 1));
        S.pole.scale.y = .05 + .95 * k1; S.pole.position.y = 0; S.fan.position.y = ROT[1] - .1 + (1 - k2) * 2.2; S.fan.visible = u > .4; spin(0);
        K.jacob(1.15, 2.55, -Math.PI / 2 + .9, 'stand', 'happy', E.t); camH([4, 2.2, 6], [3.4, 2, 5.4], [0, 1.3, -.3], [0, 1.4, -.3], u, 46); },
      // Boom, he has a helicopter.
      (E, u, s) => { heli(0); spin(0); camH([1.8, .5, 3.6], [1.5, .55, 3.1], [0, 1.4, -.2], [0, 1.5, -.2], u, 50); },
      // The fan spins up... and the chair spins the other way.
      (E, u, s) => { heli(0); const a = s * s * 3; spin(a); const tc = W(0, 'chair', 1) - .4, d = Math.max(0, E.t - tc); S.h.rotation.y = -d * d * 1.6;
        seatPanic(); S.pilot.face(d > 0 ? 'shock' : 'calm', E.t); if (d > 0) K.dust(new T.Vector3(0, 0, 2), Math.min(1, d) * .4, E.t);
        E.look(4.6, 2.4, 7.2, 0, 1.3, 1.5, 46); if (d > 0) E.shake = .04; },
      // Jacob. Come on, bro.
      (E, u, s) => { heli(0); spin(0); S.pilot.root.visible = false; S.hb.rotation.z = Math.PI / 2 - .12; S.hb.position.set(-1.1, .3, -.4); S.h.rotation.y = .5;
        const j = K.jacob(.9, 3.1, -.3, 'sit', 'tired', E.t, -.36); j.head.rotation.z = Math.sin(E.t * 3) * .15; stars(K.V(.9, 1.55, 3.1));
        E.move([2.2, 1.2, 5.4], [2, 1.15, 5], [.6, .9, 2.6], [.6, .95, 2.6], ease(u), 42); }
    ],
    [ // 1 So he puts a small propeller on a long tail, pushing against the spin.
      (E, u, s) => { heli(1); const k = E.easeOut(E.cl(u * 1.6, 0, 1)); S.boom.scale.z = .02 + .98 * k; spin(E.t * 2.5 * E.cl(u * 2 - 1, 0, 1));
        if (k < 1) S.tr.rotation.x = 0; camH([7.5, 2.6, 1.5], [7, 2.4, .8], [0, 1.1, -1.6], [0, 1.1, -1.7], u, 48); },
      // This is a tail rotor.
      (E, u, s) => { heli(1); spin(E.t * 3); S.air.pts.visible = true; const c = wp([.2, .96, -4.15]); S.air.pts.material.size = .035;
        S.air.set(q => { const ph = (q[0] + E.t * 1.4) % 1, a = q[1] * 6.283, r = .45 * Math.sqrt(q[2]); return [c.x + .1 + ph * 2.2, c.y + Math.cos(a) * r, c.z + Math.sin(a) * r]; });
        camH([1.9, 1.35, -2.9], [1.7, 1.3, -3.1], [.1, .95, -4.1], [.1, .95, -4.15], u, 44); },
      // Now the chair holds still.
      (E, u, s) => { heli(1); spin(E.t * 5); S.pilot.face('happy', E.t); S.pilot.aR.sh.rotation.set(-1.2, 0, .3); camH([2.6, 1.6, 4.6], [2.3, 1.5, 4.2], [0, 1.4, -.4], [0, 1.4, -.4], u, 46); }
    ],
    [ // 2 But the flat fan blades barely push any air down.
      (E, u, s) => { heli(1); spin(E.t * 4); airDown(.25, 1.2); S.air.pts.material.size = .05; camH([2.2, 3.3, -2.7], [2.0, 3.2, -2.5], [0, 2.5, -.6], [0, 2.5, -.6], u, 50); },
      // It won't leave the ground.
      (E, u, s) => { heli(1); spin(E.t * 6); S.hb.position.y = Math.abs(Math.sin(E.t * 11)) * .035; S.pilot.face('tired', E.t); airDown(.3, 1.5);
        K.dust(new T.Vector3(0, 0, 1.6), .6, E.t); camH([-5.2, 1.6, 5.6], [-4.8, 1.5, 5.2], [0, 1.2, -.8], [0, 1.2, -.8], u, 46); }
    ],
    [ // 3 So he gives the blades a curved shape, like a long skinny wing.
      (E, u, s) => { heli(2); const k = E.easeOut(E.cl(u * 1.5, 0, 1)); S.bl.forEach(b => b.b.scale.x = .08 + .92 * k); spin(.6);
        K.jacob(2.2, 3.2, -.9, 'stand', 'happy', E.t); S.pilot.root.visible = false; camH([5.5, 4.6, 7], [5, 4.4, 6.4], [0, 1.8, -.6], [0, 1.9, -.6], u, 50); },
      // This is an airfoil.
      (E, u, s) => { heli(2); spin(0); S.pilot.root.visible = false; const c = wp([1.9, ROT[1], ROT[2]]); S.air.pts.visible = true;
        S.air.set(q => { const ph = (q[0] + E.t * .5) % 1, x = c.x - .6 + q[1] * 1.2, z = c.z + .9 - ph * 1.8, zz = (c.z - z), top = q[2] < .5;
          const yy = Math.abs(zz) < .17 ? (top ? .06 + .03 * Math.cos(zz * 9) : -.04) : (zz > .17 ? (top ? .05 : -.04) - (zz - .17) * .5 : (top ? .1 : -.06)); return [x, c.y + yy + (q[3] - .5) * .04, z]; });
        S.air.pts.material.size = .025; camH([3.35, 2.7, -.45], [3.25, 2.7, -.5], [2.2, 2.65, -.6], [2.2, 2.65, -.6], u, 30); },
      // And slowly... he lifts off.
      (E, u, s) => { const ta = W(3, 'lifts') - .3, d = Math.max(0, E.t - ta), y = E.cl(d * d * .9, 0, 2.6); heli(2, [0, y, 2]); spin(E.t * 9, 1); airDown(1); K.dust(new T.Vector3(0, 0, 2), 1, E.t);
        K.leaves(q => { const ph = (q[0] + E.t * .6) % 1, a = q[1] * 6.283, r = 1 + ph * 6; return [Math.cos(a) * r, .1 + ph * q[2] * 1.5, 2 + Math.sin(a) * r]; });
        S.pilot.face('happy', E.t); E.move([0, .5, 9.5], [0, .6, 9.2], [0, 1.9, 1], [0, 2.6, 1], ease(u), 50); }
    ],
    [ // 4 [dryly] But he can only go straight up and down.
      (E, u, s) => { heli(2, [0, 4 + Math.sin(E.t * 2.4) * 1.3, 2]); spin(E.t * 9, 1); airDown(.8); S.pilot.face('calm', E.t); E.look(5, 4.2, 10, 0, 4.8, 1.5, 46); },
      // He can't steer.
      (E, u, s) => { heli(2, [0, 4.5 + Math.sin(E.t * 2.4) * .3, 2]); S.hb.rotation.z = Math.sin(E.t * 3) * .06; spin(E.t * 9, 1); seatPanic(); S.pilot.face('scared', E.t);
        camH([2.4, 1.7, 3.6], [2.1, 1.6, 3.3], [0, 1.3, 0], [0, 1.35, 0], u, 46); }
    ],
    [ // 5 So he adds a tilting ring that changes the angle of each blade as it spins around.
      (E, u, s) => { heli(3, [0, 4.5, 2]); const k = E.easeOut(E.cl(u * 1.6, 0, 1)); S.swash.position.y = 1.3 + .85 * k; rods(); const a = E.t * 2; spin(a);
        S.links.forEach(l => l.visible = k > .95); camH([1.3, 2.9, -2.3], [1.2, 2.85, -2.2], [0, 2.1, -.6], [0, 2.15, -.6], u, 46); },
      // This is a swashplate.
      (E, u, s) => { heli(3, [0, 4.5, 2]); const tl = Math.sin(E.t * 1.6) * .16; S.swash.rotation.x = tl; S.swash.rotation.z = Math.cos(E.t * 1.6) * .08; rods(); const a = E.t * 1.6; spin(a);
        S.bl.forEach((b, i) => b.p.rotation.x = .12 + Math.sin(a + i * Math.PI) * tl * 1.4); S.rotor.rotation.x = tl * .4;
        camH([1.2, 2.5, -1.95], [1.1, 2.45, -1.85], [0, 2.15, -.6], [0, 2.15, -.6], u, 40); },
      // Now he can fly forward.
      (E, u, s) => { const x = -13 + ease(u) * 22; heli(3, [x, 7, 2], Math.PI / 2); S.hb.rotation.x = .28; spin(E.t * 9, 1); rods(); S.pilot.face('happy', E.t);
        E.look(x - 3.5, 7.8, 12, x + 1, 6.9, 2, 46); }
    ],
    [ // 6 But then the engine quits,
      (E, u, s) => { heli(3, [0, 6, 2]); rods(); const tq = W(6, 'quits') - .2, d = Math.max(0, E.t - tq); spin(E.t * 9 - d * d * 2, d > 0 ? Math.max(0, 1 - d) : 1);
        S.engine.position.x = d > 0 ? Math.sin(E.t * 40) * .02 : 0; const ex = wp([-.5, .35, -1.45]);
        if (d > 0) { S.puff.pts.visible = true; S.puff.set(q => { const ph = (q[0] + E.t * .5) % 1; return [ex.x - ph * 1.5 + (q[1] - .5) * ph, ex.y + ph * 1.2 + (q[2] - .5) * ph, ex.z - ph * 1.2]; });
          S.spark.pts.visible = true; S.spark.set(q => { const ph = (q[0] + E.t * 1.3) % 1, a = q[1] * 6.283; return [ex.x + Math.cos(a) * ph * .7, ex.y + ph * .5 - ph * ph * .8, ex.z + Math.sin(a) * ph * .7]; }); E.shake = .05; }
        S.pilot.face(d > 0 ? 'shock' : 'calm', E.t); camH([1.8, 1.35, -1.7], [1.7, 1.3, -1.6], [0, .5, -.85], [0, .5, -.85], u, 46); },
      // and he starts dropping.
      (E, u, s) => { const y = 7 - s * s * 1.8; heli(3, [0, y, 2]); rods(); spin(E.t * 3 * Math.max(.2, 1 - u)); seatPanic(); S.pilot.face('scared', E.t);
        S.h.rotation.y = s * .4; S.air.pts.visible = false; E.look(4.5, 11.5, 9, 0, y + .5, 2, 48); E.shake = .05; }
    ],
    [ // 7 So he flattens the blades, and the air rushing up keeps them spinning, like a maple seed.
      (E, u, s) => { heli(3, [3, 5.5 - u * .6, 1.5]); rods(); const k = E.ease(E.cl(u * 2, 0, 1)); S.bl.forEach(b => b.p.rotation.x = .25 - .32 * k); spin(E.t * 5, .6); airUp(1);
        S.pilot.face('calm', E.t); camH([2.3, 4.0, -2.9], [2.1, 3.9, -2.7], [0, 2.6, -.6], [0, 2.6, -.6], u, 50); },
      // This is autorotation.
      (E, u, s) => { const x = E.lp(6, 11, u), y = E.lp(6, 4.6, u); heli(3, [x, y, .5]); rods(); S.bl.forEach(b => b.p.rotation.x = -.06); spin(E.t * 6, 1); airUp(1); S.h.rotation.y = -.4;
        E.look(x - 4.5, y + 1.8, 8.5, x, y + 1.2, .5, 48); },
      // He floats down softly...
      (E, u, s) => { const x = E.lp(11.5, 17.5, u), y = E.lp(4.4, 2.6, u); heli(3, [x, y, -.2]); rods(); S.bl.forEach(b => b.p.rotation.x = -.06); spin(E.t * 6, 1); airUp(.8); S.h.rotation.y = -.4;
        S.pilot.face('happy', E.t); camH([-3.2, 1.4, 6], [-3, 1.2, 5.6], [0, 1.2, 0], [0, 1.1, 0], u, 48); },
      // right into your neighbor's pool. [chuckles]
      (E, u, s) => { const tp = W(7, 'pool') - .2, d = E.t - tp, y = d < 0 ? Math.max(.2, 2.4 + d * 1.2) : Math.max(-.32, .2 - d * 1.6); heli(3, [19, y, -1.2]); rods(); S.h.rotation.y = -.4;
        spin(E.t * (d < 0 ? 6 : Math.max(0, 6 - d * 4)), d < 0 ? 1 : 0); if (d > 0) { K.splash([19, .3, -1.2], d, 1.4); if (d < .6) E.shake = .2 * (1 - d / .6); }
        S.pilot.face(d > 0 ? 'shock' : 'happy', E.t); E.look(23.6, 2.8, 5.6, 19, .9, -1.2, 50); }
    ],
    [ // 8 Great job, Jacob. You built a helicopter.
      (E, u, s) => { heli(3, [19, -.32 + Math.sin(E.t * 1.4) * .03, -1.2]); rods(); S.h.rotation.y = -.4; S.hb.rotation.z = .05; spin(.3);
        S.pilot.pose('sit', E.t); S.pilot.aR.sh.rotation.set(0, 0, 2.6); S.pilot.aR.el.rotation.set(0, 0, .3 + Math.sin(E.t * 8) * .4); S.pilot.face('happy', E.t);
        E.move([21.2, 1.7, 2.8], [25, 5, 9.5], [19, 1, -1.2], [19, .6, -1.5], ease(u), 46); }
    ]
  ];
  const cuts = [['Boom', 'The', 'Jacob'], ['This', 'Now'], ['It'], ['This', 'And'], ["can't"], ['This', 'Now'], ['and'], ['This', 'He', 'right'], []];
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { K.reset(); [S.air, S.spark, S.puff].forEach(p => p.pts.visible = false); S.air.pts.material.size = .08; K.fx.forEach(p => p.pts.visible = false); S.stars.visible = false;
    S.pole.scale.y = 1; S.fan.visible = true; return f(E_, u, s, d); }; }));
  return { setup, beats, cuts };
})();
