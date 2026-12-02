/* What if you fell into freezing water? (running-clock, person-centric format) */
const SCENE = (() => {
  let T, S = {};
  const W = (x, z, t) => Math.sin(x * .18 + t * 1.1) * .22 + Math.sin(z * .23 - t * .9) * .18 + Math.sin((x + z) * .5 + t * 2.1) * .05;

  function setup(E) {
    T = E.THREE;
    const g = E.group('sea');
    // overcast polar sky that darkens as time passes
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x5d6f80) }, hor: { value: new T.Color(0xc7d3dc) }, dusk: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top,hor;uniform float dusk;varying vec3 p;void main(){float k=smoothstep(-.02,.45,normalize(p).y);vec3 c=mix(hor,top,k);c=mix(c,mix(vec3(.13,.18,.26),vec3(.03,.05,.1),k),dusk);gl_FragColor=vec4(c,1.);}' });
    g.add(new T.Mesh(new T.SphereGeometry(900, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xb4c2cc, 25, 320);
    S.hemi = new T.HemisphereLight(0xd6e2ec, 0x2c3c4c, .6); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xf2f6ff, .85); S.sun.position.set(-25, 30, 22); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 120 }); S.sun.shadow.camera.updateProjectionMatrix();
    g.add(S.sun); g.add(S.sun.target);

    // ocean: displaced every frame
    const og = new T.PlaneGeometry(400, 400, 180, 180); og.rotateX(-Math.PI / 2);
    S.ocean = new T.Mesh(og, new T.MeshStandardMaterial({ color: 0x2a5770, roughness: .2, metalness: .1 })); S.ocean.receiveShadow = true; g.add(S.ocean);
    S.oceanBase = og.attributes.position.array.slice();

    // ice floes and a distant iceberg
    const iceM = E.std(0xeef5fb, { roughness: .45 }), iceB = E.std(0xb9d6ea, { roughness: .3 });
    S.floes = [];
    for (let i = 0; i < 46; i++) {
      const a = E.R2(0, 6.283), d = E.R2(7, 120), w = E.R2(2, 9), dd = E.R2(2, 8);
      const f = new T.Group(); f.position.set(Math.cos(a) * d, 0, Math.sin(a) * d - 10); g.add(f);
      E.mesh(new T.RoundedBoxGeometry(w, .7, dd, 3, .3), iceB, f, 0, -.15, 0);
      E.mesh(new T.RoundedBoxGeometry(w * .94, .25, dd * .94, 3, .12), iceM, f, 0, .25, 0);
      f.rotation.y = E.R2(0, 3); S.floes.push({ f, p: f.position.clone(), ph: E.R2(0, 6) });
    }
    const berg = new T.IcosahedronGeometry(1, 4), bp = berg.attributes.position;
    for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), n = 1 + E.fbm3(x * 1.6, y * 1.6, z * 1.6, 4) * .35; bp.setXYZ(i, x * n, Math.max(-.2, y) * n * 1.1, z * n); }
    berg.computeVertexNormals();
    [[-110, -190, 34], [150, -260, 46], [40, -320, 28]].forEach(q => { const m = E.mesh(berg, E.std(0xe6f1f9, { roughness: .5 }), g, q[0], 0, q[1]); m.scale.set(q[2] * 1.4, q[2], q[2]); });

    // fishing boat
    S.boat = new T.Group(); g.add(S.boat);
    const hullG = (() => { const pts = []; [[0, .05], [.6, .9], [1.2, 1.25], [1.6, 1.3]].forEach(p => pts.push(new T.Vector2(p[1], p[0]))); const gg = new T.LatheGeometry(pts, 32); gg.scale(1, 1, 3.2); return gg; })();
    const hull = E.mesh(hullG, E.std(0xb3261e, { roughness: .5 }), S.boat, 0, -.9, 0); hull.rotation.set(0, 0, 0);
    E.mesh(new T.RoundedBoxGeometry(2.4, .12, 7.6, 2, .05), E.std(0x8b6a4a, { roughness: .8 }), S.boat, 0, .62, 0);
    E.mesh(new T.RoundedBoxGeometry(1.8, 1.5, 2, 3, .2), E.std(0xf2f2ee, { roughness: .5 }), S.boat, 0, 1.4, -1.2);
    E.mesh(new T.RoundedBoxGeometry(1.6, .5, .1, 2, .04), E.std(0x22313f, { roughness: .1, metalness: .5 }), S.boat, 0, 1.75, -.18);
    for (let z = -3.4; z <= 3.4; z += .85) [-1.25, 1.25].forEach(x => E.mesh(new T.CylinderGeometry(.03, .03, .7, 6), E.std(0xdddddd, { metalness: .6, roughness: .3 }), S.boat, x, 1, z));
    [-1.25, 1.25].forEach(x => E.mesh(new T.CylinderGeometry(.035, .035, 7, 8), E.std(0xdddddd, { metalness: .6, roughness: .3 }), S.boat, x, 1.35, 0).rotation.x = Math.PI / 2);
    E.mesh(new T.CylinderGeometry(.05, .05, 3, 8), E.std(0x666666), S.boat, 0, 2.9, -1.2);
    const ring = E.mesh(new T.TorusGeometry(.35, .09, 12, 24), E.std(0xff5a1a), S.boat, 1.3, 1.2, 1.5); ring.rotation.y = Math.PI / 2;

    // the person
    S.p = E.person({ jacket: 0xff6a00, shirt: 0x24456e, pants: 0x2b2f3a, hair: 0x4a2d18, skin: 0xe2ab84 });
    g.add(S.p.root);
    // ripples, splash, breath, snow
    S.ripples = [0, 1, 2].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, .03, 6, 48), new T.MeshBasicMaterial({ color: 0xe8f3fb, transparent: true, opacity: .5, depthWrite: false })); m.rotation.x = Math.PI / 2; g.add(m); return m; });
    S.splash = E.particles(500, { color: 0xeaf6ff, size: .09, opacity: .9 }); g.add(S.splash.pts);
    S.breath = E.particles(120, { color: 0xffffff, size: .11, opacity: .25 }); g.add(S.breath.pts);
    S.snow = E.particles(2600, { color: 0xffffff, size: .12, opacity: .8 }); g.add(S.snow.pts);
  }

  /* ---------- per-frame helpers ---------- */
  const PX = 0, PZ = 0;
  function ocean(E, t) {
    const a = S.ocean.geometry.attributes.position, b = S.oceanBase;
    for (let i = 0; i < a.count; i++) a.array[i * 3 + 1] = W(b[i * 3], b[i * 3 + 2], t);
    a.needsUpdate = true; S.ocean.geometry.computeVertexNormals();
    S.floes.forEach(o => { o.f.position.y = W(o.p.x, o.p.z, t) * .8; o.f.rotation.z = Math.sin(t * .9 + o.ph) * .04; o.f.rotation.x = Math.cos(t * .7 + o.ph) * .04; });
  }
  function boat(E, t, drift) { // drift 0..1: boat moving away
    S.boat.position.set(4.2 + drift * 40, W(4, -3, t) * .8 + .35, -3 - drift * 70); S.boat.rotation.set(Math.sin(t * .9) * .03, -.5 + drift * .3, Math.sin(t * 1.1) * .05);
  }
  function inWater(E, t, pose, face, k) {
    const y = W(PX, PZ, t);
    S.p.root.position.set(PX, y - 1.12, PZ); S.p.root.rotation.set(0, .35, 0);
    S.p.pose(pose, t, k); S.p.face(face, t);
    S.ripples.forEach((r, i) => { const ph = ((t * .45 + i / 3) % 1); r.position.set(PX, y + .03, PZ); r.scale.setScalar(.45 + ph * 2.2); r.material.opacity = .22 * (1 - ph); r.visible = true; });
  }
  function blend(E, from, to, bi, dur, faceName, k) { // eases from one pose into the next at the start of beat bi
    const w = E.ss(0, dur || 1.4, E.t - TL.beats[bi].t0); S.p.mix([[from, 1 - w], [to, w]], E.t, k == null ? 1 : k); if (faceName) S.p.face(faceName, E.t); }
  function noRipples() { S.ripples.forEach(r => r.visible = false); }
  function breath(E, t, rate, show) { // puffs from the mouth
    const head = new T.Vector3(); S.p.head.getWorldPosition(head);
    S.breath.pts.visible = !!show;
    S.breath.set((s, i) => { const per = 1 / rate, ph = ((t + s[0] * per) % per) / per, n = Math.floor((t + s[0] * per) / per);
      const ang = .35 + (s[1] - .5) * .6; return [head.x + Math.sin(ang) * (.18 + ph * .5) + (s[2] - .5) * ph * .3, head.y + .02 + ph * .55 + (s[3] - .5) * ph * .2, head.z + Math.cos(ang) * (.18 + ph * .5)]; });
    S.breath.pts.material.opacity = .22;
  }
  function snow(E, t, k) {
    const c = E.cam.position; S.snow.pts.visible = k > 0; S.snow.pts.material.opacity = .85 * Math.min(1, k);
    S.snow.set(s => { const y = 18 - ((s[1] * 18 + t * (1.2 + s[3])) % 18); return [c.x + (s[0] - .5) * 40 + Math.sin(t + s[2] * 6) * .6, y - 2, c.z - 4 - s[2] * 30]; });
  }
  function splash(E, s0, age) { // age: seconds since entering the water (negative = none)
    S.splash.pts.visible = age > 0 && age < 2.2;
    S.splash.set(q => { const a = q[0] * 6.283, v = 2 + q[1] * 5, up = 4 + q[2] * 7, tt = age * (.7 + q[3] * .6);
      return [PX + Math.cos(a) * v * tt * .5, Math.max(-.2, up * tt - 4.9 * tt * tt), PZ + Math.sin(a) * v * tt * .5]; });
  }
  function mood(E, dusk) { // light and colour: colder and darker as time passes
    S.sky.uniforms.dusk.value = dusk;
    const f = new T.Color(0xb4c2cc).lerp(new T.Color(0x0e1622), dusk); E.scene.fog.color.copy(f);
    S.hemi.intensity = .6 - dusk * .3; S.sun.intensity = .85 - dusk * .55;
    E.tint = [1 - dusk * .18, 1 - dusk * .08, 1 + dusk * .06];
  }
  const B = i => TL.beats[i];

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: on deck, then the fall
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, 0); mood(E, 0); noRipples(); snow(E, E.t, .4); splash(E, 0, -1); breath(E, E.t, .9, false);
        const deck = S.boat.position.clone(); S.p.root.position.set(deck.x + .6, deck.y + .68, deck.z + 2.6); S.p.root.rotation.set(0, -1.9, Math.sin(E.t * 1.1) * .05);
        S.p.pose('stand', E.t); S.p.face('calm', E.t);
        E.move([11, 3.6, 9.5], [9.5, 3.2, 8], [4, 1.6, 0], [4.2, 1.8, 0], E.ease(u), 50); },
      (E, u, s, d) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, 0); mood(E, 0); snow(E, E.t, .4); breath(E, E.t, .9, false);
        const fallT = .7, k = E.easeOut(E.cl(s / fallT, 0, 1)) * .0 + E.cl(s / fallT, 0, 1), deck = S.boat.position;
        if (k < 1) { noRipples(); S.p.root.position.set(E.lp(deck.x + .6, PX, k), E.lp(deck.y + .68, -1.3, k * k), E.lp(deck.z + 2.6, PZ, k)); S.p.root.rotation.set(-k * 1.2, -1.9 + k * 2.2, k * .6); S.p.pose('fall', E.t); S.p.face('shock', E.t); }
        else inWater(E, E.t, 'panic', 'shock', 1);
        splash(E, 0, s - fallT); if (s > fallT) { E.shake = .4 * Math.exp(-(s - fallT) * 4); }
        E.look(5, 2, 5.6, 1.4, .5, 0, 50); }
    ],
    [ // instantly: the gasp
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, .02); mood(E, .05); snow(E, E.t, .45); splash(E, 0, s + 1.2);
        inWater(E, E.t, 'panic', 'shock', 1); breath(E, E.t, 3.2, true);
        E.move([2.2, 1.2, 3.2], [1.8, 1.1, 2.8], [0, .55, 0], [0, .6, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, .03); mood(E, .05); snow(E, E.t, .45); splash(E, 0, -1);
        inWater(E, E.t, 'panic', 'scared', 1); breath(E, E.t, 3.4, true);
        E.move([-3.4, 1.4, 2.6], [-2.9, 1.3, 3.1], [0, .5, 0], [0, .5, 0], E.ease(u), 50); }
    ],
    [ // 1 minute: breathing back under control, the boat drifting away
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, .08 + u * .04); mood(E, .12); snow(E, E.t, .5); splash(E, 0, -1);
        inWater(E, E.t, 'tread', 'cold', 1); blend(E, 'panic', 'tread', 2, 1.6, 'cold'); breath(E, E.t, 1.1, true);
        E.move([-2.4, 1.8, 5], [-2, 1.6, 4.4], [1.5, .9, -6], [1.8, .9, -6], E.ease(u), 52); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, .12 + u * .04); mood(E, .14); snow(E, E.t, .5); splash(E, 0, -1);
        inWater(E, E.t, 'tread', 'cold', 1); breath(E, E.t, 1, true);
        const a = .6 + u * .7; E.look(Math.cos(a) * 3.6, 1.3, Math.sin(a) * 3.6, 0, .55, 0, 50); }
    ],
    [ // 10 minutes: arms and legs stop working
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, .2 + u * .05); mood(E, .25); snow(E, E.t, .65); splash(E, 0, -1);
        inWater(E, E.t, 'tread', 'cold', E.lp(.6, .12, u)); S.p.tint('cold', .35 + u * .15); breath(E, E.t, .8, true);
        E.move([2.8, 1.2, 2.6], [2.4, 1.1, 2.2], [0, .55, 0], [0, .55, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, .26 + u * .05); mood(E, .28); snow(E, E.t, .7); splash(E, 0, -1);
        inWater(E, E.t, 'weak', 'tired', .4); S.p.mix([['tread', 1 - E.ss(0, 1.5, s)], ['weak', E.ss(0, 1.5, s)]], E.t, .3); S.p.tint('cold', .5); breath(E, E.t, .7, true);
        E.move([0, 6, 7], [0, 8, 9], [0, 0, 0], [0, 0, -1], E.ease(u), 50); }
    ],
    [ // 30 minutes: hypothermia, hard shivering
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, .38); mood(E, .4); snow(E, E.t, .9); splash(E, 0, -1);
        inWater(E, E.t, 'shiver', 'cold', 1); blend(E, 'weak', 'shiver', 4, 1.3, 'cold'); S.p.tint('cold', .6 + u * .1); S.p.tint('frost', .4 + u * .2); breath(E, E.t, .9, true);
        E.move([-2.3, 1.15, 2.9], [-2, 1.1, 2.5], [0, .6, 0], [0, .6, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, .45); mood(E, .45); snow(E, E.t, 1); splash(E, 0, -1);
        inWater(E, E.t, 'shiver', 'cold', 1); S.p.tint('cold', .72); S.p.tint('frost', .65); breath(E, E.t, .9, true);
        E.move([5.5, .7, 6], [4.8, .7, 5.2], [0, .4, 0], [0, .5, 0], E.ease(u), 50); }
    ],
    [ // 1 hour: shivering stops, slipping toward unconsciousness
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, .7); mood(E, .62 + u * .05); snow(E, E.t, 1); splash(E, 0, -1);
        inWater(E, E.t, 'weak', 'sleepy', 1); blend(E, 'shiver', 'weak', 5, 1.8, 'sleepy'); S.p.tint('cold', .85); S.p.tint('frost', .85); breath(E, E.t, .45, true);
        E.move([2.4, 1.15, 2.8], [2.1, 1.05, 2.4], [0, .55, 0], [0, .5, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, .78); mood(E, .7); snow(E, E.t, 1); splash(E, 0, -1);
        inWater(E, E.t, 'weak', 'sleepy', 1); S.p.tint('cold', .9); S.p.tint('frost', .9); breath(E, E.t, .4, true);
        const a = 2.3 - u * .5; E.look(Math.cos(a) * 4.5, 1.8 + u, Math.sin(a) * 4.5, 0, .4, 0, 50); }
    ],
    [ // without rescue: the camera rises away from a tiny figure in the dark ice field
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, 1); mood(E, .8); snow(E, E.t, 1); splash(E, 0, -1);
        inWater(E, E.t, 'weak', 'sleepy', .6); S.p.face('sleepy', 0); S.p.tint('cold', 1); S.p.tint('frost', 1); breath(E, E.t, .3, true);
        E.move([1.8, 1.2, 2.8], [4, 5, 8], [0, .5, 0], [0, .1, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); boat(E, E.t, 1); mood(E, .88); snow(E, E.t, 1); splash(E, 0, -1);
        inWater(E, E.t, 'weak', 'sleepy', .4); S.p.face('sleepy', 0); S.p.tint('cold', 1); S.p.tint('frost', 1); breath(E, E.t, .25, false);
        E.move([6, 10, 14], [12, 34, 40], [0, 0, 0], [0, 0, -4], E.ease(u), 50); E.tint = [.78, .88, 1.08]; }
    ]
  ];
  return { setup, beats };
})();
