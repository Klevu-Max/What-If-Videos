/* What if you were stranded at sea with no water? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  const W = (x, z, t) => Math.sin(x * .16 + t * 1.0) * .28 + Math.sin(z * .21 - t * .8) * .22 + Math.sin((x + z) * .45 + t * 1.9) * .06;

  function setup(E) {
    T = E.THREE;
    const g = E.group('sea');
    // tropical sky with a moving sun: k = 0 day, warm values for dusk/heat, night darkens it
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x2f78c4) }, hor: { value: new T.Color(0xbfe0f2) }, sunD: { value: new T.Vector3(0, .5, -1) }, glow: { value: new T.Color(0xfff0c8) }, night: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top,hor,glow,sunD;uniform float night;varying vec3 p;void main(){vec3 d=normalize(p);float k=smoothstep(-.02,.5,d.y);vec3 c=mix(hor,top,k);float s=max(dot(d,normalize(sunD)),0.);c+=glow*(pow(s,60.)*.3+pow(s,8.)*.08);c=mix(c,mix(vec3(.05,.07,.16),vec3(.01,.015,.05),k),night);gl_FragColor=vec4(c,1.);}' });
    g.add(new T.Mesh(new T.SphereGeometry(900, 32, 16), S.sky));
    S.sunDisc = new T.Mesh(new T.SphereGeometry(14, 32, 16), new T.MeshBasicMaterial({ color: 0xfff1c4, fog: false })); g.add(S.sunDisc);
    E.scene.fog = new T.Fog(0xbfe0f2, 40, 420);
    S.hemi = new T.HemisphereLight(0xe8f4ff, 0x1d4a5c, .55); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xfff2dc, .9); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 120 }); S.sun.shadow.camera.updateProjectionMatrix();
    g.add(S.sun); g.add(S.sun.target);
    // ocean
    const og = new T.PlaneGeometry(420, 420, 190, 190); og.rotateX(-Math.PI / 2);
    S.water = new T.MeshStandardMaterial({ color: 0x1b6f8c, roughness: .6, metalness: 0 });
    S.ocean = new T.Mesh(og, S.water); S.ocean.receiveShadow = true; g.add(S.ocean); S.oceanBase = og.attributes.position.array.slice();
    // life raft: inflatable ring, floor, canopy arch, grab line
    S.raft = new T.Group(); g.add(S.raft);
    const orange = E.std(0xf2661c, { roughness: .5 }), dark = E.std(0x2a2f38, { roughness: .8 });
    E.mesh(new T.TorusGeometry(1.15, .2, 20, 48), orange, S.raft, 0, .1, 0).rotation.x = Math.PI / 2;
    E.mesh(new T.CylinderGeometry(1.2, 1.2, .08, 40), dark, S.raft, 0, -.05, 0);
    
    const line = new T.Mesh(new T.TorusGeometry(1.36, .022, 6, 64), E.std(0x222222)); line.rotation.x = Math.PI / 2; line.position.y = .12; S.raft.add(line);
    E.mesh(new T.CylinderGeometry(.09, .09, .26, 16), E.std(0x9cc9e8, { roughness: .1, transparent: true, opacity: .6 }), S.raft, .7, .12, .55).rotation.z = 1.4; // empty bottle
    // the person
    S.p = E.person({ shirt: 0xf1e7d0, pants: 0x3b5d7a, hair: 0x2c1b10, skin: 0xd8a27c, hairStyle: 'short' });
    S.raft.add(S.p.root);
    S.drops = E.particles(60, { color: 0xdff4ff, size: .05, opacity: .7 }); g.add(S.drops.pts);
    S.stars = E.particles(900, { color: 0xffffff, size: 2.4, opacity: .8 }); g.add(S.stars.pts);
    S.stars.set(q => { const a = q[0] * 6.283, e = .08 + q[1] * 1.3; return [Math.cos(a) * Math.cos(e) * 600, Math.sin(e) * 600, Math.sin(a) * Math.cos(e) * 600]; });
    S.birds = []; for (let i = 0; i < 3; i++) { const b = new T.Group(); [-1, 1].forEach(sd => { const w = E.mesh(new T.BoxGeometry(.9, .03, .22), E.std(0x333333), b, sd * .45, 0, 0); w.userData.sd = sd; }); g.add(b); S.birds.push(b); }
  }

  /* ---------- helpers ---------- */
  const B = i => TL.beats[i];
  function ocean(E, t) {
    const a = S.ocean.geometry.attributes.position, b = S.oceanBase;
    for (let i = 0; i < a.count; i++) a.array[i * 3 + 1] = W(b[i * 3], b[i * 3 + 2], t);
    a.needsUpdate = true; S.ocean.geometry.computeVertexNormals();
    const y = W(0, 0, t); S.raft.position.set(0, y + .05, 0);
    S.raft.rotation.set((W(0, 1, t) - W(0, -1, t)) * .25, t * .03, (W(1, 0, t) - W(-1, 0, t)) * .25);
  }
  // mood: [skyTop, skyHor, sunElev, sunAz, sunColor, night, waterColor, tint]
  const MOODS = {
    day:    { top: 0x2f78c4, hor: 0xbfe0f2, el: .55, az: -.5, sc: 0xfff2dc, night: 0, water: 0x1b6f8c, fog: 0xbfe0f2, tint: [1, 1, 1] },
    dusk:   { top: 0x2b3f78, hor: 0xf0a060, el: .06, az: -1.2, sc: 0xffa860, night: .25, water: 0x1d4660, fog: 0xc08a6a, tint: [1.04, .96, .92] },
    morning:{ top: 0x3c80c6, hor: 0xf3e0c0, el: .3, az: .9, sc: 0xffe6c0, night: 0, water: 0x1d708a, fog: 0xe8dcc4, tint: [1.03, 1, .96] },
    hot:    { top: 0x5a8cc0, hor: 0xf4e6c6, el: 1.2, az: 0, sc: 0xfff0d0, night: 0, water: 0x2a7a8a, fog: 0xeadfc4, tint: [1.07, 1, .9] },
    scorch: { top: 0x8a9ab0, hor: 0xf7dcae, el: 1.3, az: .3, sc: 0xffe0b0, night: 0, water: 0x3a7a80, fog: 0xecd3a8, tint: [1.12, .98, .84] },
    red:    { top: 0x3a2a50, hor: 0xe8704a, el: .08, az: 1.4, sc: 0xff7a40, night: .2, water: 0x2a3a50, fog: 0xa86050, tint: [1.12, .9, .85] },
    night:  { top: 0x101830, hor: 0x5a3a50, el: -.02, az: 1.6, sc: 0xff7040, night: .6, water: 0x0e2030, fog: 0x2a2030, tint: [.95, .88, .95] }
  };
  function mood(E, a, b, w) {
    const A = MOODS[a], Bm = MOODS[b || a]; w = w || 0;
    const C = (x, y) => new T.Color(x).lerp(new T.Color(y), w), L = (x, y) => E.lp(x, y, w);
    S.sky.uniforms.top.value.copy(C(A.top, Bm.top)); S.sky.uniforms.hor.value.copy(C(A.hor, Bm.hor)); S.sky.uniforms.night.value = L(A.night, Bm.night);
    const el = L(A.el, Bm.el), az = L(A.az, Bm.az), d = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    S.sky.uniforms.sunD.value.copy(d); S.sky.uniforms.glow.value.copy(C(A.sc, Bm.sc));
    S.sunDisc.position.copy(d).multiplyScalar(700); S.sunDisc.material.color.copy(C(A.sc, Bm.sc)); S.sunDisc.visible = el > -.03;
    S.sun.position.copy(d).multiplyScalar(40); S.sun.color.copy(C(A.sc, Bm.sc)); S.sun.intensity = .8 * E.cl(el * 3 + .25, .2, 1) * (1 - L(A.night, Bm.night) * .5);
    S.hemi.intensity = .6 - L(A.night, Bm.night) * .05;
    S.water.color.copy(C(A.water, Bm.water)); E.scene.fog.color.copy(C(A.fog, Bm.fog));
    const ta = A.tint, tb = Bm.tint; E.tint = [L(ta[0], tb[0]), L(ta[1], tb[1]), L(ta[2], tb[2])];
    const n = L(A.night, Bm.night); S.stars.pts.visible = n > .3; S.stars.pts.material.opacity = E.cl((n - .3) * 3, 0, .8);
  }
  function person(E, pose, face, k, hot) {
    S.p.root.position.set(0, .05, 0); S.p.root.rotation.set(0, -S.raft.rotation.y + .2, 0);
    S.p.pose(pose, E.t, k); S.p.face(face, E.t); S.p.tint('hot', hot || 0);
  }
  function blend(E, from, to, bi, dur, face, k) { const w = E.ss(0, dur || 1.5, E.t - B(bi).t0); S.p.mix([[from, 1 - w], [to, w]], E.t, k == null ? 1 : k); if (face) S.p.face(face, E.t); }
  function lieDown(E, w) { // lying across the raft floor
    const r = S.p.root.rotation.y; S.p.root.position.set(Math.sin(r) * w * 1.75, -.05 * w, Math.cos(r) * w * 1.75); }
  function drops(E, on) { // splash flicked from the water's surface by the raft
    S.drops.pts.visible = !!on; if (!on) return;
    S.drops.set(q => { const per = 1.6, ph = ((E.t + q[0] * per) % per) / per, a = q[1] * 6.283; const r = 1.45 + ph * .6;
      return [Math.cos(a) * r + S.raft.position.x, S.raft.position.y + .1 + Math.sin(ph * Math.PI) * .5 * q[2], Math.sin(a) * r]; });
  }
  function birds(E, on) {
    S.birds.forEach((b, i) => { b.visible = !!on; const a = E.t * .25 + i * 2.1; b.position.set(Math.cos(a) * (14 + i * 3), 9 + i * 1.5 + Math.sin(E.t + i) * .3, Math.sin(a) * (14 + i * 3) - 10); b.rotation.y = -a;
      b.children.forEach(w => { w.rotation.z = w.userData.sd * Math.sin(E.t * 6 + i) * .4; }); });
  }
  const orbit = (E, ang, r, y, ty) => E.look(Math.sin(ang) * r, y, Math.cos(ang) * r, 0, ty, 0, 50);

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: standing in the raft, waving at an empty horizon
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'day'); person(E, 'wave', 'scared', 1); drops(E, 1); birds(E, 1);
        E.move([5, 2.6, 7], [4.4, 2.2, 6.2], [0, 1, 0], [0, 1, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'day'); person(E, 'wave', 'scared', 1); drops(E, 1); birds(E, 1);
        orbit(E, .5 + u * .4, 5.6, 1.6, 1.1); }
    ],
    [ // 14 hours: dusk, sitting, tired
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'dusk'); person(E, 'sit', 'tired', 1); blend(E, 'stand', 'sit', 1, 1.4, 'tired'); drops(E, 1); birds(E, 0);
        E.move([2.4, 1.9, 4.6], [2, 1.7, 4.2], [0, .6, 0], [0, .6, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'dusk', 'night', u * .5); person(E, 'sit', 'tired', 1); drops(E, 1); birds(E, 0);
        E.move([-6, 2.4, 3], [-5.4, 2.2, 3.2], [0, .5, 0], [0, .6, 0], E.ease(u), 52); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'night', 'night'); person(E, 'sit', 'sleepy', 1); drops(E, 1); birds(E, 0);
        orbit(E, .2 + u * .4, 4.8, 1.6, .6); }
    ],
    [ // day 1: morning, staring at the water
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'morning'); person(E, 'sit', 'tired', 1); S.p.head.rotation.x += .45; drops(E, 1); birds(E, 1);
        E.move([2.6, 2.2, 4.2], [2.2, 2, 3.8], [0, .5, 0], [0, .5, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'morning'); person(E, 'sit', 'tired', 1); S.p.head.rotation.x += .4; drops(E, 1); birds(E, 1);
        E.move([-4, 1.4, 3.4], [-3.6, 1.3, 3.2], [0, .5, 0], [0, .5, 0], E.ease(u), 50); }
    ],
    [ // day 3: harsh noon sun, headache, skin reddening
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'hot'); person(E, 'sit', 'pain', 1, .3 + u * .1); drops(E, 1); birds(E, 0);
        E.move([3, 1.7, 4], [2.7, 1.6, 3.7], [0, .6, 0], [0, .6, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'hot'); person(E, 'sit', 'pain', 1, .4); drops(E, 1); birds(E, 0);
        E.move([0, 6, 5], [0, 7.5, 6.5], [0, .2, 0], [0, 0, -.5], E.ease(u), 50); }
    ],
    [ // day 5: slumped, overheating
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'scorch'); person(E, 'slump', 'tired', 1, .55); blend(E, 'sit', 'slump', 4, 1.5, 'tired'); S.p.body.position.y = -.45; drops(E, 1); birds(E, 0);
        E.move([-3, 1.7, 3.8], [-2.7, 1.6, 3.5], [0, .5, 0], [0, .5, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'scorch'); person(E, 'slump', 'pain', 1, .6); S.p.body.position.y = -.45; drops(E, 1); birds(E, 0);
        orbit(E, .9 + u * .5, 4.6, 1.5, .5); }
    ],
    [ // day 6: dizzy, lying down at a red sunset
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'red'); person(E, 'lie', 'pain', 1, .55); blend(E, 'slump', 'lie', 5, 1.6, 'pain'); lieDown(E, E.ss(0, 1.6, s)); drops(E, 1); birds(E, 0);
        E.move([3, 2.8, 3.6], [2.7, 2.6, 3.3], [0, .75, 0], [0, .75, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'red'); person(E, 'lie', 'sleepy', 1, .5); lieDown(E, 1); S.p.tint('pale', .3); drops(E, 1); birds(E, 0);
        orbit(E, -.6 + u * .5, 4.6, 2.4, .75); }
    ],
    [ // without rescue: night falls over a tiny raft
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'red', 'night', .4 + u * .4); person(E, 'lie', 'sleepy', .5, .3); lieDown(E, 1); S.p.face('sleepy', 0); S.p.tint('pale', .6); drops(E, 1); birds(E, 0);
        E.move([2.6, 2.6, 2.8], [3, 3.4, 3.6], [0, .7, 0], [0, .7, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('sea'); ocean(E, E.t); mood(E, 'night'); person(E, 'lie', 'sleepy', .3, .2); lieDown(E, 1); S.p.face('sleepy', 0); S.p.tint('pale', .7); drops(E, 0); birds(E, 0);
        E.move([4, 4, 6], [16, 26, 34], [0, 0, 0], [0, 0, -3], E.ease(u), 50); }
    ]
  ];
  return { setup, beats };
})();
