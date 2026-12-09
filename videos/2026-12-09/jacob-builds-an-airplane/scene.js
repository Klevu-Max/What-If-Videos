/* Jacob builds an airplane (build format). Plane nose points along +x. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);

  function plane() {
    const p = K.prop(new T.Group());
    const tube = K.mat(0xc9ced6, { metalness: .8, roughness: .3 }), web = K.mat(0x2f8fd8, { roughness: .7 });
    // lawn chair
    S.chair = new T.Group(); p.add(S.chair);
    [[-.3, -.25], [-.3, .25], [.3, -.25], [.3, .25]].forEach(q => E.mesh(new T.CylinderGeometry(.025, .025, .45, 8), tube, S.chair, q[0], .22, q[1]));
    E.mesh(new T.BoxGeometry(.6, .04, .5), web, S.chair, 0, .45, 0);
    E.mesh(new T.BoxGeometry(.04, .6, .5), web, S.chair, -.32, .75, 0).rotation.z = .25;
    // pilot (a second Jacob that lives in the plane)
    S.pilot = E.person({ shirt: 0x2fae57, pants: 0x3a3f4a, shoes: 0xf2f2f2, hair: 0x2a1a10, skin: 0xc98d62 }); p.add(S.pilot.root);
    S.pilot.root.position.set(-.05, .05, 0); S.pilot.root.rotation.y = Math.PI / 2;
    // cardboard wings (flat)
    S.card = E.mesh(new T.BoxGeometry(1.1, .04, 6.4), K.mat(0xc39a63, { roughness: .9 }), p, -.1, .55, 0);
    S.tape = [-1.2, 1.2].map(z => E.mesh(new T.BoxGeometry(1.14, .05, .12), K.mat(0x9aa0a6, { metalness: .4, roughness: .35 }), p, -.1, .56, z));
    // airfoil wing: extruded curved-top profile, red and white
    const sh = new T.Shape(); sh.moveTo(.7, 0); sh.bezierCurveTo(.3, .04, -.4, .3, -.65, .09); sh.quadraticCurveTo(-.72, 0, -.65, -.03); sh.bezierCurveTo(-.3, -.05, .3, -.02, .7, 0);
    const wg = new T.ExtrudeGeometry(sh, { depth: 6.6, bevelEnabled: false, curveSegments: 24 }); wg.translate(0, 0, -3.3);
    S.wingMat = K.mat(0xf3f3f3, { roughness: .4 });
    S.wing = E.mesh(wg, [K.mat(0xd8262a, { roughness: .5 }), S.wingMat], p, -.1, .62, 0);
    S.tips = [-3.05, 3.05].map(z => E.mesh(new T.BoxGeometry(1.36, .14, .22), K.mat(0xd8262a), p, -.12, .66, z));
    // ailerons (outer trailing edge) and flaps (inner trailing edge), hinged at the wing's back edge (x = -.75)
    S.ail = [-1, 1].map(s => { const h = new T.Group(); h.position.set(-.72, .62, s * 2.3); p.add(h); E.mesh(new T.BoxGeometry(.32, .04, 1.4), K.mat(0xffc21a), h, -.16, 0, 0); return h; });
    S.flp = [-1, 1].map(s => { const h = new T.Group(); h.position.set(-.72, .6, s * .95); p.add(h); E.mesh(new T.BoxGeometry(.38, .04, 1.2), K.mat(0x2ecc71), h, -.19, 0, 0); return h; });
    // engine + propeller at the front
    S.engine = new T.Group(); p.add(S.engine);
    E.mesh(new T.BoxGeometry(.4, .34, .36), K.mat(0xd8262a, { roughness: .4 }), S.engine, .52, .55, 0);
    E.mesh(new T.CylinderGeometry(.06, .06, .2, 12), K.mat(0x333333), S.engine, .8, .58, 0).rotation.z = Math.PI / 2;
    S.prop = new T.Group(); S.prop.position.set(.92, .58, 0); S.engine.add(S.prop);
    [0, Math.PI].forEach(a => { const b = E.mesh(new T.BoxGeometry(.04, .75, .1), K.mat(0x5b3a1e, { roughness: .6 }), S.prop, 0, 0, 0); b.geometry.translate(0, .37, 0); b.rotation.x = a; });
    S.blur = new T.Mesh(new T.CircleGeometry(.78, 32), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .18, depthWrite: false, side: T.DoubleSide })); S.blur.rotation.y = Math.PI / 2; S.prop.add(S.blur);
    // wheels
    [[.4, .32], [.4, -.32], [-.4, 0]].forEach(q => { const w = E.mesh(new T.CylinderGeometry(.12, .12, .07, 16), K.mat(0x222222), p, q[0], .12, q[1]); w.rotation.x = Math.PI / 2; });
    // tail on a boom
    S.tail = new T.Group(); p.add(S.tail);
    E.mesh(new T.CylinderGeometry(.04, .04, 2.2, 8), tube, S.tail, -1.45, .65, 0).rotation.z = Math.PI / 2;
    E.mesh(new T.BoxGeometry(.6, .04, 2.0), K.mat(0xf3f3f3), S.tail, -2.4, .66, 0);
    const fin = E.mesh(new T.BoxGeometry(.6, .8, .04), K.mat(0xd8262a), S.tail, -2.45, 1.05, 0);
    return p;
  }
  function setupPlane(stage) { // stage: 0 cardboard, 1 +engine, 2 airfoil, 3 +tail, 4 +ailerons, 5 +flaps
    S.p.visible = true; S.card.visible = stage < 2; S.tape.forEach(m => m.visible = stage < 2); S.wing.visible = stage >= 2;
    S.engine.visible = stage >= 1; S.tail.visible = stage >= 3; S.ail.forEach(a => { a.visible = stage >= 4; a.rotation.z = 0; }); S.flp.forEach(f => { f.visible = stage >= 5; f.rotation.z = 0; });
    S.p.rotation.order = 'XYZ'; S.tips.forEach(m => m.visible = stage >= 2); S.p.rotation.set(0, 0, 0); S.p.scale.setScalar(1); S.tail.position.set(0, 0, 0); S.flow.pts.visible = false; S.speed.pts.visible = false;
  }
  function spin(t, k) { S.prop.rotation.x = t * 40 * k; S.blur.visible = k > .3; }
  function pilot(pose, face, t) { S.pilot.pose(pose, t); S.pilot.face(face, t); }

  function setup(E_) {
    T = E.THREE; K = E.buildWorld(E);
    S.p = plane();
    S.flow = E.particles(420, { color: 0x1f6fff, size: .05, opacity: .95 }); E.scene.add(S.flow.pts);
    S.speed = E.particles(260, { color: 0xffffff, size: .12, opacity: .7 }); E.scene.add(S.speed.pts);
    S.tag = K.prop(new T.Group()); // "next town" houses far away
    for (let i = 0; i < 10; i++) K.house(S.tag, 260 + (i % 5) * 16, -40 + Math.floor(i / 5) * 22 + E.R2(-3, 3), E.pick([0xf3e2c3, 0xc9dff2, 0xf2d0c2, 0xe0f0d0]), E.pick([0x8b4b3a, 0x46566b, 0x5a4636]), E.R2(-.3, .3));
  }
  const ease = u => E.ease(u);
  function speedLines(c, k, t) { S.speed.pts.visible = k > 0; S.speed.set(q => { const ph = (q[0] + t * 2.2) % 1; return [c.x + 8 - ph * 16, c.y + (q[1] - .5) * 5, c.z + (q[2] - .5) * 5]; }); }

  const beats = [
    [ // 0 Your friend Jacob tapes cardboard wings onto a lawn chair.
      (E, u) => { K.reset(); setupPlane(0); S.p.position.set(1, 0, 6); S.p.rotation.y = .5; S.pilot.root.visible = false;
        K.jacob(1.4, 7.6, 2.6, 'stand', 'happy', E.t); E.move([6, 2.4, 12], [5, 2, 11], [1, .6, 6], [1, .7, 6], ease(u), 46); },
      // He jumps off the roof...
      (E, u, s) => { K.reset(); setupPlane(0); S.pilot.root.visible = true; const tj = W(0, 'jumps'), k = E.cl((E.t - tj) / 1.2, 0, 1);
        S.p.position.set(-2 + k * 3, 9.6 + k * .6 - k * k * 2, -16.5 + k * 2); S.p.rotation.set(0, -Math.PI / 2, -k * .15); pilot(k > 0 ? 'panic' : 'sit', k > 0 ? 'shock' : 'happy', E.t);
        E.move([7, 5, -3], [6.5, 5.5, -4], [-1.5, 9.5, -16], [-.5, 9.3, -15], ease(u), 50); },
      // and drops straight into your neighbor's pool.
      (E, u, s) => { K.reset(); setupPlane(0); S.pilot.root.visible = true; const t0 = TL.beats[0].t0 + s - s, ta = W(0, 'and'), tp = W(0, 'pool'), k = E.cl((E.t - ta + .2) / (tp - ta + .2), 0, 1);
        const P = K.POOL; S.p.position.set(E.lp(1, P[0], k), E.lp(8, .2, k * k), E.lp(-14, P[2], k)); S.p.rotation.set(-.2, -Math.atan2(P[2] + 14, P[0] - 1), -.5 * k); pilot('panic', 'scared', E.t);
        K.splash(P, E.t - tp); if (E.t > tp) E.shake = .3 * Math.exp(-(E.t - tp) * 5);
        E.look(2, 5, 10, E.lp(4, P[0] - 2, k), E.lp(6, 1, k), E.lp(-10, P[2], k), 54); },
      // Jacob. Come on, bro.
      (E, u, s) => { K.reset(); setupPlane(0); S.pilot.root.visible = false; const P = K.POOL; S.p.position.set(P[0] + 1.5, .2, P[2] + .5); S.p.rotation.set(.3, .6, .2);
        K.jacob(P[0] - 1, P[2] + 1, .4, 'tread', 'tired', E.t, -.95);
        E.move([P[0] - 2, 1.5, P[2] + 5.5], [P[0] - 1.6, 1.4, P[2] + 5], [P[0] - 1, .6, P[2] + 1], [P[0] - .8, .6, P[2] + 1], ease(u), 40); }
    ],
    [ // 1 So he bolts a lawnmower engine to a propeller that pulls him forward.
      (E, u, s) => { K.reset(); setupPlane(1); S.pilot.root.visible = false; S.p.position.set(1, 0, 6); S.p.rotation.y = .4; spin(E.t, E.cl(u * 2 - .5, 0, 1));
        K.jacob(-1.2, 3.6, .8, 'stand', 'happy', E.t); E.move([6, 2, 14], [5.2, 1.8, 13], [1, .7, 6], [1.2, .7, 6], ease(u), 44); },
      // This is thrust.
      (E, u, s) => { K.reset(); setupPlane(1); S.pilot.root.visible = true; pilot('sit', 'happy', E.t); S.p.position.set(-4 + s * s * .8, 0, 6); spin(E.t, 1);
        K.dust(K.V(S.p.position.x - .6, 0, 6), .6, E.t); E.look(S.p.position.x + 5, 2, 15, S.p.position.x, .7, 6, 46); },
      // But his flat cardboard wings barely make any lift, and he just skids across the grass.
      (E, u, s) => { K.reset(); setupPlane(1); S.pilot.root.visible = true; pilot('sit', 'tired', E.t); S.p.position.set(-6 + s * 4, 0, 4); S.p.rotation.set(Math.sin(E.t * 9) * .03, 0, Math.sin(E.t * 7) * .02); spin(E.t, 1);
        K.dust(K.V(S.p.position.x - .8, 0, 4), 1, E.t); E.look(S.p.position.x + 5, 1.5, 13.5, S.p.position.x, .6, 4, 46); }
    ],
    [ // 2 So he gives the wings a curved top, so the air rushes faster over them.
      (E, u, s) => { K.reset(); setupPlane(2); S.pilot.root.visible = false; S.p.position.set(0, 0, 4); spin(E.t, 0);
        S.flow.pts.visible = true; S.flow.set(q => { const top = q[3] > .5, ph = (q[0] + E.t * (top ? .9 : .55)) % 1, x = 1.6 - ph * 3.4, z = 4 - 3.6 + (q[1] - .5) * .1;
          const prof = x > .7 || x < -.75 ? 0 : (top ? .3 * Math.sin((.7 - x) / 1.45 * Math.PI) : -.04 * Math.sin((.7 - x) / 1.45 * Math.PI));
          return [x - .1, .62 + prof + (top ? .03 + q[2] * .16 : -.03 - q[2] * .14), z]; });
        S.tips.forEach(m => m.visible = false); S.flow.pts.material.size = .07; E.move([-.1, .42, -2.0], [-.1, .45, -1.8], [-.1, .78, 4], [-.1, .78, 4], ease(u), 34); },
      // This is an airfoil.
      (E, u, s) => { K.reset(); setupPlane(2); S.pilot.root.visible = true; pilot('sit', 'happy', E.t); S.p.position.set(0, 0, 4); spin(E.t, 1);
        E.move([3.4, 2.2, 12.5], [2.6, 2.8, 11.8], [0, .7, 4], [0, .7, 4], ease(u), 46); },
      // And finally... the wheels leave the ground.
      (E, u, s) => { K.reset(); setupPlane(2); S.pilot.root.visible = true; const tl = W(2, 'wheels'), a = Math.max(0, E.t - tl);
        pilot('sit', a > 0 ? 'happy' : 'calm', E.t); S.p.position.set(-8 + s * 5, a * a * 1.2 + a * .6, 4); S.p.rotation.z = Math.min(.18, a * .2); spin(E.t, 1);
        if (a <= 0) K.dust(K.V(S.p.position.x - .8, 0, 4), .8, E.t);
        E.look(S.p.position.x + 3, 1.4, 14, S.p.position.x + 1, 1 + S.p.position.y * .7, 4, 50); }
    ],
    [ // 3 But the plane keeps flipping nose over tail like a pancake.
      (E, u, s) => { K.reset(); setupPlane(2); S.pilot.root.visible = true; pilot('panic', 'scared', E.t); const x = 6 + s * 6; S.p.position.set(x, 9 + Math.sin(s * 3) * 1.2, 4); S.p.rotation.set(0, 0, -s * 4.5); spin(E.t, 1);
        E.look(x - 2, 8, 13, x, 9, 4, 52); E.shake = .15; },
      (E, u, s) => { K.reset(); setupPlane(2); S.pilot.root.visible = true; pilot('panic', 'scared', E.t); const x = 18 + s * 6; S.p.position.set(x, 8.5, 4); S.p.rotation.set(.3, 0, -s * 5 - 1); spin(E.t, 1);
        E.look(x + 3, 8.8, 7.5, x, 8.8, 4, 46); E.shake = .15; }
    ],
    [ // 4 So he adds a little wing and a fin at the back.
      (E, u, s) => { K.reset(); setupPlane(3); S.pilot.root.visible = false; S.p.position.set(0, 0, 4); const k = E.easeOut(E.cl(u * 1.5, 0, 1)); S.tail.position.set(-2 * (1 - k), 0, 0);
        K.jacob(-2, 5.6, 2.4, 'stand', 'happy', E.t); E.move([-5.4, 1.6, 8], [-4.8, 1.5, 7.4], [-2, .7, 4], [-1.9, .7, 4], ease(u), 46); },
      // This is the tail.
      (E, u, s) => { K.reset(); setupPlane(3); S.pilot.root.visible = false; S.tail.position.set(0, 0, 0); S.p.position.set(0, 0, 4);
        E.move([-4.4, 1.5, 6.4], [-4.0, 1.6, 6.8], [-2.4, .9, 4], [-2.4, .9, 4], ease(u), 44); },
      // Now it flies perfectly straight.
      (E, u, s) => { K.reset(); setupPlane(3); S.pilot.root.visible = true; pilot('sit', 'happy', E.t); const x = s * 9 - 10; S.p.position.set(x, 12 + Math.sin(s) * .2, 4); spin(E.t, 1);
        E.look(x + 1, 11.4, 10, x, 12.2, 4, 48); }
    ],
    [ // 5 But he can't turn.
      (E, u, s) => { K.reset(); setupPlane(3); S.pilot.root.visible = true; pilot('sit', 'shock', E.t); S.pilot.root.rotation.z = Math.sin(E.t * 6) * .08; const x = 40 + s * 9; S.p.position.set(x, 14, 4); spin(E.t, 1);
        E.look(x + 3.2, 14.9, 6.2, x - .1, 14.6, 4, 44); },
      // He's just flying in a straight line toward the next town.
      (E, u, s) => { K.reset(); setupPlane(3); S.tag.visible = true; S.pilot.root.visible = true; pilot('sit', 'tired', E.t); const x = 120 + s * 22; S.p.position.set(x, 20, 4); spin(E.t, 1);
        E.look(x - 12, 24, 12, x + 30, 14, -6, 54); }
    ],
    [ // 6 So he adds flaps on the wing tips that tilt the whole plane into a turn.
      (E, u, s) => { K.reset(); setupPlane(4); S.pilot.root.visible = false; S.p.position.set(0, 0, 4); const a = Math.sin(E.t * 3) * .5 * E.cl(u * 2, 0, 1); S.ail[0].rotation.z = a; S.ail[1].rotation.z = -a;
        E.move([-2.2, 1.6, 9.2], [-1.6, 1.8, 8.8], [-.6, .6, 6.2], [-.6, .6, 6.2], ease(u), 44); },
      // These are ailerons.
      (E, u, s) => { K.reset(); setupPlane(4); S.pilot.root.visible = true; pilot('sit', 'happy', E.t); const ang = s * .55, R = 30, cx = 0, cz = -10;
        S.p.position.set(cx + Math.sin(ang) * R, 16, cz + Math.cos(ang) * R); S.p.rotation.set(-.5, ang + Math.PI, 0); S.p.rotation.order = 'YXZ'; S.ail[0].rotation.z = .35; S.ail[1].rotation.z = -.35; spin(E.t, 1);
        const p = S.p.position; E.look(p.x + Math.sin(ang + .6) * 9, p.y + 2.5, p.z + Math.cos(ang + .6) * 9, p.x, p.y, p.z, 50); }
    ],
    [ // 7 But coming in to land, he's going way too fast.
      (E, u, s) => { K.reset(); setupPlane(4); S.pilot.root.visible = true; pilot('panic', 'scared', E.t); const x = -20 + s * 16; S.p.position.set(x, Math.max(1.5, 9 - s * 2.4), -4); S.p.rotation.set(0, 0, -.12); spin(E.t, 1);
        speedLines(S.p.position, 1, E.t); E.shake = .2; E.look(x + 5, 2.6, 5, x, S.p.position.y + .5, -4, 50); }
    ],
    [ // 8 So he adds panels that slide down from the back of the wings, so it can fly slower without falling.
      (E, u, s) => { K.reset(); setupPlane(5); S.pilot.root.visible = false; S.p.position.set(0, 0, 4); const k = E.ease(E.cl(u * 1.6 - .2, 0, 1)); S.flp.forEach(f => f.rotation.z = -.6 * k);
        E.move([-3.2, 1.2, 6.6], [-2.8, 1.0, 6.2], [-.8, .55, 4.9], [-.8, .55, 4.9], ease(u), 44); },
      // These are flaps.
      (E, u, s) => { K.reset(); setupPlane(5); S.pilot.root.visible = true; pilot('sit', 'happy', E.t); S.flp.forEach(f => f.rotation.z = -.6); const x = -6 + s * 4; S.p.position.set(x, 10, 4); S.p.rotation.z = .12; spin(E.t, 1);
        E.look(x - 4, 10.6, 8.2, x - .4, 10, 4, 46); },
      // And he touches down gently...
      (E, u, s) => { K.reset(); setupPlane(5); S.pilot.root.visible = true; pilot('sit', 'happy', E.t); S.flp.forEach(f => f.rotation.z = -.6); const P = K.POOL, k = E.ease(u);
        S.p.position.set(E.lp(-6, P[0] - 9, k), E.lp(8, 3.2, k), P[2]); S.p.rotation.z = .1; spin(E.t, 1);
        E.look(S.p.position.x - 2, 4.5, P[2] + 12, S.p.position.x + 3, S.p.position.y, P[2], 50); },
      // right in your neighbor's pool.
      (E, u, s) => { K.reset(); setupPlane(5); S.pilot.root.visible = true; S.flp.forEach(f => f.rotation.z = -.6); const P = K.POOL, tp = W(8, 'pool'), k = E.cl((E.t - (tp - 1.1)) / 1.1, 0, 1);
        S.p.position.set(E.lp(P[0] - 7, P[0], k), E.lp(2.6, .15, k), P[2]); S.p.rotation.z = .1 * (1 - k); spin(E.t, E.t < tp ? 1 : 0); pilot('sit', E.t < tp ? 'happy' : 'shock', E.t);
        K.splash(P, E.t - tp); if (E.t > tp) E.shake = .3 * Math.exp(-(E.t - tp) * 5);
        E.look(P[0] - 4, 2.6, P[2] + 10, P[0] - 1, 1, P[2], 52); },
      // Again.
      (E, u, s) => { K.reset(); setupPlane(5); S.pilot.root.visible = true; pilot('sit', 'tired', E.t); const P = K.POOL; S.p.position.set(P[0], -.15, P[2]); S.p.rotation.set(.04, 0, .05);
        E.move([P[0] + 3.2, 1.4, P[2] + 4], [P[0] + 2.8, 1.3, P[2] + 3.6], [P[0], .7, P[2]], [P[0], .7, P[2]], ease(u), 42); }
    ],
    [ // 9 Great job, Jacob. You built an airplane.
      (E, u, s) => { K.reset(); setupPlane(5); S.pilot.root.visible = false; const P = K.POOL; S.p.position.set(P[0] + .5, -.15, P[2]); S.p.rotation.set(.04, 0, .05);
        K.jacob(P[0] - 4.8, P[2] + 4, 1, 'wave', 'happy', E.t); E.move([P[0] - 5, 1.7, P[2] + 9], [P[0] - 3, 6, P[2] + 17], [P[0] - 3, 1.2, P[2] + 2], [P[0] - 1, 1, P[2]], ease(u), 46); }
    ]
  ];
  const cuts = [['He', 'and', 'Jacob'], ['This', 'But'], ['This', 'And'], ['like'], ['This', 'Now'], ["He's"], ['These'], [], ['These', 'And', 'right', 'Again'], []];
  return { setup, beats, cuts };
})();
