/* Jacob builds a bridge (build format). The river runs along x at z = K.RIVER (-60), 36 m wide; the bridge crosses it along z. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const ZR = -60, Z0 = -38, Z1 = -82, DY = 7, N = 22, SEG = (Z0 - Z1) / N;

  function build() {
    // plank
    S.plank = K.prop(new T.Group()); S.plankA = new T.Group(); S.plankB = new T.Group(); S.plank.add(S.plankA, S.plankB);
    const wood = K.mat(0xa8743f, { roughness: .8 });
    S.plankA.position.set(0, .1, Z0 - 2); S.plankB.position.set(0, .1, Z1 + 2);
    E.mesh(new T.BoxGeometry(.6, .1, 20), wood, S.plankA, 0, 0, -10); E.mesh(new T.BoxGeometry(.6, .1, 20), wood, S.plankB, 0, 0, 10);
    // stone pier with two planks on it
    S.pier = K.prop(new T.Group()); S.pier.position.set(0, -7, ZR);
    S.pierCol = new T.Group(); S.pier.add(S.pierCol);
    E.mesh(new T.CylinderGeometry(1.4, 1.7, 7.2, 20), K.mat(0x9a948a, { roughness: 1 }), S.pierCol, 0, 3.6, 0);
    for (let i = 0; i < 6; i++) E.mesh(new T.TorusGeometry(1.5 + (i % 2) * .05, .05, 6, 24), K.mat(0x7f7a72), S.pierCol, 0, .8 + i * 1.1, 0).rotation.x = Math.PI / 2;
    E.mesh(new T.BoxGeometry(1, .14, Z0 - Z1 + 4), wood, S.pierCol, 0, 7.3, 0);
    S.piles = new T.Group(); S.pier.add(S.piles);
    S.pileMat = K.mat(0x6f7d8a, { metalness: .6, roughness: .4, emissive: 0x1a2a3a }); [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].forEach(q => { const m = E.mesh(new T.CylinderGeometry(.22, .22, 9, 12), S.pileMat, S.piles, q[0] * .8, -3.5, q[1] * .8); m.renderOrder = 5; });
    S.mud = E.particles(400, { color: 0x7a5a32, size: .5, opacity: .7 }); E.scene.add(S.mud.pts); S.mud.pts.visible = false;
    // suspension bridge
    S.br = K.prop(new T.Group());
    const red = K.mat(0xd2452a, { roughness: .5 }), road = K.mat(0x3a3d42, { roughness: .9 }), line = K.mat(0xf2d230);
    S.segs = []; for (let i = 0; i < N; i++) { const sg = new T.Group(); sg.position.set(0, DY, Z0 - SEG * (i + .5)); S.br.add(sg); S.segs.push(sg);
      E.mesh(new T.BoxGeometry(6, .45, SEG - .04), road, sg, 0, 0, 0); E.mesh(new T.BoxGeometry(.15, .02, SEG * .5), line, sg, 0, .24, 0);
      [-3, 3].forEach(x => E.mesh(new T.BoxGeometry(.12, .8, SEG - .04), red, sg, x, .5, 0)); }
    [[Z0, 1], [Z1, -1]].forEach(([z, d]) => { const r = E.mesh(new T.BoxGeometry(6, .45, 13), road, S.br, 0, DY / 2, z + d * 6.3); r.rotation.x = d * Math.atan2(DY, 12.6); }); // ramps
    S.towers = []; [-48, -72].forEach(z => { const tw = new T.Group(); tw.position.set(0, -7, z); S.br.add(tw); S.towers.push(tw);
      [-3.6, 3.6].forEach(x => E.mesh(new T.BoxGeometry(1, 33, 1.2), red, tw, x, 16.5, 0)); [12, 20, 31].forEach(y => E.mesh(new T.BoxGeometry(8.2, .9, 1), red, tw, 0, y, 0)); });
    S.cables = new T.Group(); S.br.add(S.cables);
    const cy = z => { const zt = [-48, -72]; if (z > -48) return E.lp(1.2, 26, (Z0 + 10 - z) / (Z0 + 10 + 48)); if (z < -72) return E.lp(26, 1.2, (-72 - z) / (-72 - (Z1 - 10))); const k = (z + 60) / 12; return 10 + 16 * k * k; };
    [-3.6, 3.6].forEach(x => { const pts = []; for (let z = Z0 + 10; z >= Z1 - 10; z -= 1) pts.push(new T.Vector3(x, cy(z), z));
      E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, .14, 6), red, S.cables, 0, 0, 0);
      for (let z = -49; z >= -71; z -= 2) E.mesh(new T.CylinderGeometry(.04, .04, cy(z) - DY, 4), K.mat(0xbbbbbb), S.cables, x, (cy(z) + DY) / 2, z); });
    S.truss = new T.Group(); S.br.add(S.truss); const tm = K.mat(0x8a929b, { metalness: .6, roughness: .4 });
    [-2.8, 2.8].forEach(x => { E.mesh(new T.BoxGeometry(.18, .18, Z0 - Z1), tm, S.truss, x, DY - 2.2, (Z0 + Z1) / 2);
      for (let i = 0; i < N; i++) { const z = Z0 - SEG * i, b = E.mesh(new T.BoxGeometry(.14, Math.hypot(2, SEG), .14), tm, S.truss, x, DY - 1.2, z - SEG / 2); b.rotation.x = (i % 2 ? 1 : -1) * Math.atan2(SEG, 2); } });
    for (let i = 0; i <= N; i += 2) E.mesh(new T.BoxGeometry(5.6, .14, .14), tm, S.truss, 0, DY - 2.2, Z0 - SEG * i);
    // expansion joint close-up prop (comb plates) placed on the deck at the near seam
    S.joint = K.prop(new T.Group()); S.joint.position.set(0, DY + .26, Z0 - SEG * 4);
    S.combA = new T.Group(); S.combB = new T.Group(); S.joint.add(S.combA, S.combB); const jm = K.mat(0xb7bec6, { metalness: .85, roughness: .3 });
    E.mesh(new T.BoxGeometry(5.6, .06, .5), jm, S.combA, 0, 0, .45); E.mesh(new T.BoxGeometry(5.6, .06, .5), jm, S.combB, 0, 0, -.45);
    for (let i = 0; i < 18; i++) { const x = -2.6 + i * .31; E.mesh(new T.BoxGeometry(.14, .06, .55), jm, S.combA, x, 0, -.05); E.mesh(new T.BoxGeometry(.14, .06, .55), jm, S.combB, x + .155, 0, .05); }
    // boat and car
    S.boat = K.prop(new T.Group()); const hull = E.mesh(new T.BoxGeometry(5, 1, 2), K.mat(0xffffff), S.boat, 0, .3, 0);
    E.mesh(new T.BoxGeometry(5.2, .2, 2.1), K.mat(0x1f5fd1), S.boat, 0, .85, 0); E.mesh(new T.CylinderGeometry(.08, .08, 9, 8), K.mat(0x6b4a2f), S.boat, 0, 5.2, 0);
    const sail = new T.Shape(); sail.moveTo(0, 0); sail.lineTo(0, 7.5); sail.lineTo(-3.2, .2); E.mesh(new T.ShapeGeometry(sail), K.mat(0xfff8ee, { side: T.DoubleSide }), S.boat, -.1, 1.4, 0);
    S.car = K.prop(new T.Group()); E.mesh(new T.RoundedBoxGeometry(2.2, .7, 4.2, 3, .2), K.mat(0x2e7fe8, { roughness: .35, metalness: .3 }), S.car, 0, .65, 0);
    E.mesh(new T.BoxGeometry(2, .5, .1), K.mat(0x9fd0ff, { transparent: true, opacity: .5 }), S.car, 0, 1.2, .5).rotation.x = -.5;
    [[-1, 1.4], [1, 1.4], [-1, -1.4], [1, -1.4]].forEach(q => E.mesh(new T.CylinderGeometry(.38, .38, .3, 18), K.mat(0x222222), S.car, q[0] * 1.05, .38, q[1]).rotation.z = Math.PI / 2);
    E.mesh(new T.TorusGeometry(.55, .22, 12, 24), K.mat(0xff6fb0, { roughness: .4 }), S.car, 0, 1.2, -1.4).rotation.x = Math.PI / 2;
    S.nb = E.person({ shirt: 0xe8902a, pants: 0x3b4b6b, hair: 0x9a9a9a, skin: 0xe2b18c, scale: .85 }); S.car.add(S.nb.root); S.nb.root.position.set(-.45, .25, .1); S.nb.pose('sit', 0);
    [S.plank, S.pier, S.boat, S.car].forEach(g => K.outline(g, .03)); K.outline(S.br, .05);
    S.wind = E.particles(300, { color: 0xffffff, size: .25, opacity: .6 }); E.scene.add(S.wind.pts); S.wind.pts.visible = false;
  }
  function bridge(opts) { // show the suspension bridge with options
    S.br.visible = true; S.truss.visible = !!opts.truss; S.cables.visible = opts.cables !== false; S.towers.forEach(t => { t.visible = opts.towers !== false; t.scale.y = 1; });
    S.segs.forEach((sg, i) => { sg.rotation.set(0, 0, 0); sg.position.y = DY; sg.visible = true; }); S.truss.position.y = 0; S.truss.scale.x = 1;
  }
  function twist(a, t) { S.segs.forEach((sg, i) => { const k = Math.sin(Math.PI * (i + .5) / N); sg.rotation.z = a * Math.sin(t * 2.6 - i * .35) * k; sg.position.y = DY + a * 1.2 * Math.sin(t * 2.6 - i * .35 + 1) * k; }); }
  function buckle(a) { S.segs.forEach((sg, i) => { const d = (i - N * .5) / 2.2; sg.position.y = DY + a * 1.4 * Math.exp(-d * d); sg.rotation.x = -a * .25 * Math.exp(-d * d) * Math.sign(d) * Math.min(1, Math.abs(d)); }); }
  function windFx(t) { S.wind.pts.visible = true; S.wind.set(q => { const ph = (q[0] + t * 1.3) % 1; return [-40 + ph * 80, DY - 3 + q[1] * 12, ZR + (q[2] - .5) * 40]; }); }

  function setup() {
    T = E.THREE; K = E.buildWorld(E, { river: true }); build();
  }
  const pre = (E_) => { K.reset(); S.pileMat.depthTest = true; S.mud.pts.visible = S.wind.pts.visible = false; K.riverWater.material.opacity = .9; E.tint = [1, 1, 1]; };

  const beats = [
    [ // 0 Your friend Jacob lays a wooden plank across the river behind your house.
      (E, u, s) => { pre(E); S.plank.visible = true; S.plankA.rotation.set(0, 0, 0); S.plankB.rotation.set(0, 0, 0);
        K.jacob(1.5, Z0 + 1.5, Math.PI, 'stand', 'happy', E.t); E.move([16, 9, -24], [14, 8, -26], [0, -1, ZR], [0, -1, ZR], ease(u), 50); },
      // Boom, he has a bridge.
      (E, u, s) => { pre(E); S.plank.visible = true; S.plankA.rotation.set(0, 0, 0); S.plankB.rotation.set(0, 0, 0);
        K.jacob(.9, Z0 + 1, Math.PI + .3, 'wave', 'happy', E.t); E.move([4.5, 1.6, Z0 + 5], [4, 1.4, Z0 + 4.5], [0, .3, Z0 - 6], [0, .3, Z0 - 8], ease(u), 48); },
      // He takes one step... and the plank snaps right into the water.
      (E, u, s) => { pre(E); S.plank.visible = true; const ts = W(0, 'snaps'), a = Math.max(0, E.t - ts), k = E.cl(a / 1.1, 0, 1);
        S.plankA.rotation.x = -k * k * .45; S.plankB.rotation.x = k * k * .45; if (a > .9) K.splash([0, K.riverY, ZR], a - .9, 1.2);
        K.jacob(0, Z0 - 1 + E.cl((E.t - W(0, 'step')) * 2, 0, 1) * -.6, Math.PI, a > .1 ? 'panic' : 'walk', a > .1 ? 'shock' : 'calm', E.t);
        E.look(7, 3.5, Z0 + 4, 0, -.5, ZR + 6, 50); },
      // Jacob. Come on, bro.
      (E, u, s) => { pre(E); K.jacob(0, Z0 + 1, Math.PI * 1.15, 'stand', 'tired', E.t); E.move([1.6, 1.7, Z0 - 2.4], [1.4, 1.65, Z0 - 2.1], [0, 1.45, Z0 + 1], [0, 1.5, Z0 + 1], ease(u), 40); }
    ],
    [ // 1 So he stacks a stone pillar in the middle of the river to hold it up.
      (E, u, s) => { pre(E); S.pier.visible = true; S.piles.visible = false; S.pierCol.rotation.set(0, 0, 0); const k = E.easeOut(E.cl(u * 1.4, 0, 1)); S.pierCol.position.y = -7.5 * (1 - k);
        E.move([18, 6, -40], [16, 5.5, -42], [0, -1, ZR], [0, -.5, ZR], ease(u), 50); },
      // This is a pier.
      (E, u, s) => { pre(E); S.pier.visible = true; S.piles.visible = false; S.pierCol.rotation.set(0, 0, 0); S.pierCol.position.y = 0;
        K.jacob(0, Z0 - 6, Math.PI, 'walk', 'happy', E.t, .35); E.move([7, 1.5, ZR + 9], [6, 1.8, ZR + 8], [0, -1, ZR], [0, -.5, ZR], ease(u), 48); },
      // But the water keeps digging out the mud around it, and the pillar starts to lean.
      (E, u, s) => { pre(E); S.pier.visible = true; S.piles.visible = false; S.pierCol.position.y = 0; const tl = W(1, 'lean'), k = E.cl((E.t - tl + .4) / 1.6, 0, 1); S.pierCol.rotation.x = .22 * E.easeOut(k);
        S.mud.pts.visible = true; S.mud.set(q => { const a = q[0] * 6.283 + E.t * (1 + q[1]), r = 1.8 + q[2] * 2.5; return [Math.cos(a) * r, K.riverY + .05 + q[3] * .1, ZR + Math.sin(a) * r]; });
        E.move([6, .5, ZR + 8], [5.6, .4, ZR + 7.2], [0, -.8, ZR], [0, -.8, ZR], ease(u), 48); }
    ],
    [ // 2 So he hammers long steel poles deep into the riverbed.
      (E, u, s) => { pre(E); S.pier.visible = true; S.pierCol.rotation.set(0, 0, 0); S.pierCol.position.y = 0; S.piles.visible = true; K.riverWater.material.opacity = .35; S.pileMat.depthTest = false;
        const k = E.cl(u * 1.3, 0, 1); S.piles.position.y = 6 * (1 - k) + Math.abs(Math.sin(E.t * 9)) * .15 * (1 - k);
        E.move([9, -3, ZR + 10], [8, -3.5, ZR + 9], [0, -7, ZR], [0, -8, ZR], ease(u), 50); },
      // This is a pile foundation.
      (E, u, s) => { pre(E); S.pier.visible = true; S.pierCol.rotation.set(0, 0, 0); S.pierCol.position.y = 0; S.piles.visible = true; S.piles.position.y = 0; K.riverWater.material.opacity = .35; S.pileMat.depthTest = false;
        E.move([-7, -4.5, ZR + 7], [-6.5, -4, ZR + 7.5], [0, -8, ZR], [0, -7.5, ZR], ease(u), 48); },
      // But now the boats can't fit underneath.
      (E, u, s) => { pre(E); S.pier.visible = true; S.pierCol.rotation.set(0, 0, 0); S.pierCol.position.y = 0; S.piles.visible = true; S.piles.position.y = 0;
        S.boat.visible = true; const x = Math.min(-2.8, -13 + s * 5); S.boat.position.set(x, K.riverY, ZR - 4); S.boat.rotation.set(0, 0, x > -2.9 ? Math.sin(E.t * 8) * .03 : 0);
        E.look(-6, 3, ZR + 17, E.lp(-9, -3, u), 2, ZR - 4, 54); }
    ],
    [ // 3 So he builds two tall towers and hangs the road from giant steel cables.
      (E, u, s) => { pre(E); bridge({ cables: false }); const k = E.easeOut(E.cl(u * 1.3, 0, 1)); S.towers.forEach(t => t.scale.y = .05 + .95 * k); S.cables.visible = u > .55; S.cables.scale.y = 1;
        S.segs.forEach((sg, i) => sg.visible = u > .4 + i * .012); E.move([40, 18, -30], [36, 16, -34], [0, 6, ZR], [0, 7, ZR], ease(u), 52); },
      // This is a suspension bridge.
      (E, u, s) => { pre(E); bridge({}); S.segs.forEach(sg => sg.visible = true); S.boat.visible = true; S.boat.position.set(-20 + s * 6, K.riverY, ZR + 3);
        E.move([-34, 6, -28], [-32, 9, -30], [0, 9, ZR], [0, 9, ZR], ease(u), 54); }
    ],
    [ // 4 But when the wind picks up,
      (E, u, s) => { pre(E); bridge({}); windFx(E.t); twist(.08 * u, E.t); E.move([24, 10, -36], [22, 10, -38], [0, 8, ZR], [0, 8, ZR], ease(u), 52); },
      // the whole road starts twisting like a ribbon.
      (E, u, s) => { pre(E); bridge({}); windFx(E.t); twist(.12 + .25 * u, E.t); E.shake = .15; E.move([9, 12, -30], [8, 13, -31], [0, 7, ZR], [0, 7, ZR], ease(u), 54); }
    ],
    [ // 5 So he adds a deep steel frame under the road, so it can't twist.
      (E, u, s) => { pre(E); bridge({ truss: true }); const k = E.easeOut(E.cl(u * 1.4, 0, 1)); S.truss.position.y = -6 * (1 - k); S.truss.scale.x = .3 + .7 * k;
        E.move([10, 1, ZR + 9], [9, .8, ZR + 8], [0, 5.5, ZR], [0, 5.5, ZR], ease(u), 50); },
      // This is a stiffening truss.
      (E, u, s) => { pre(E); bridge({ truss: true }); S.truss.position.y = 0; S.truss.scale.x = 1; E.move([5, 3.4, -52], [5.5, 3.6, -54], [0, 5.5, -58], [0, 5.5, -60], ease(u), 48); },
      // Now it holds still.
      (E, u, s) => { pre(E); bridge({ truss: true }); windFx(E.t); E.move([30, 12, -34], [28, 12, -36], [0, 8, ZR], [0, 8, ZR], ease(u), 52); }
    ],
    [ // 6 But on hot days, the steel gets longer,
      (E, u, s) => { pre(E); bridge({ truss: true }); E.tint = [1.12, 1, .86]; E.move([-24, 4, -40], [-22, 5, -42], [0, 8, ZR], [0, 8, ZR], ease(u), 52); },
      // and the road starts to buckle.
      (E, u, s) => { pre(E); bridge({ truss: true }); E.tint = [1.12, 1, .86]; buckle(E.easeOut(E.cl(u * 1.5, 0, 1))); E.shake = .1; E.move([3.5, DY + 2.2, -42], [3.2, DY + 2, -43], [0, DY + .5, ZR], [0, DY + .6, ZR], ease(u), 48); }
    ],
    [ // 7 So he leaves little gaps with metal teeth that slide in and out.
      (E, u, s) => { pre(E); bridge({ truss: true }); S.joint.visible = true; const o = Math.sin(E.t * 2) * .12; S.combA.position.z = o; S.combB.position.z = -o;
        K.jacob(2.6, S.joint.position.z + 1.6, -2.4, 'stand', 'happy', E.t, DY + .23); E.move([2.4, DY + 1.6, S.joint.position.z + 3.2], [1.9, DY + 1.3, S.joint.position.z + 2.8], [0, DY + .2, S.joint.position.z], [0, DY + .2, S.joint.position.z], ease(u), 46); },
      // These are expansion joints.
      (E, u, s) => { pre(E); bridge({ truss: true }); S.joint.visible = true; const o = Math.sin(E.t * 2) * .12; S.combA.position.z = o; S.combB.position.z = -o;
        E.move([-1.3, DY + 1.1, S.joint.position.z + 1.6], [-1.1, DY + 1, S.joint.position.z + 1.3], [0, DY + .25, S.joint.position.z], [0, DY + .25, S.joint.position.z], ease(u), 42); }
    ],
    [ // 8 And the first car drives across...
      (E, u, s) => { pre(E); bridge({ truss: true }); S.car.visible = true; S.car.rotation.y = Math.PI; const z = E.lp(-30, -52, ease(u)); S.car.position.set(1.5, DY * E.cl((-25.4 - z) / 12.6, 0, 1) + .22, z);
        S.nb.face('happy', E.t); E.look(-13, DY + 2, -30, 1, DY - 1, -40, 52); },
      // it's your neighbor, on his way to fix his pool.
      (E, u, s) => { pre(E); bridge({ truss: true }); S.car.visible = true; S.car.rotation.y = Math.PI; const z = -56 - s * 3; S.car.position.set(1.5, DY + .22, z); S.nb.face('happy', E.t);
        E.move([-.8, DY + 2.2, z - 5], [-1, DY + 2, z - 4.6], [1.2, DY + 1.3, z], [1.2, DY + 1.3, z], ease(u), 44); }
    ],
    [ // 9 Great job, Jacob. You built a bridge.
      (E, u, s) => { pre(E); bridge({ truss: true }); S.car.visible = true; S.car.rotation.y = Math.PI; S.car.position.set(1.5, DY + .22, -70 - s * 4);
        K.jacob(-2, Z0 + 3, Math.PI * .85, 'wave', 'happy', E.t); E.move([-6, 2, Z0 + 9], [-26, 16, -14], [-2, 1.4, Z0 + 3], [0, 7, ZR], ease(u), 48); }
    ]
  ];
  const cuts = [['Boom', 'takes', 'Jacob'], ['This', 'But'], ['This', 'But'], ['This'], ['whole'], ['This', 'Now'], ['and'], ['These'], ["it's"], []];
  return { setup, beats, cuts };
})();
