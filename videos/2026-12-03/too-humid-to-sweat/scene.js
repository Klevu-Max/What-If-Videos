/* What if it got too humid to sweat? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};

  function facadeTex(E, base) {
    return E.canvasTex(128, 256, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 14; r++) for (let k = 0; k < 4; k++) { g.fillStyle = E.rnd() < .3 ? '#6d5a48' : '#2d3a48'; g.fillRect(10 + k * 29, 10 + r * 17.6, 20, 11);
        if (E.rnd() < .25) { g.fillStyle = '#d9d4cc'; g.fillRect(12 + k * 29, 18 + r * 17.6, 16, 5); } } // window AC units
    });
  }
  function setup(E) {
    T = E.THREE;
    const g = E.group('city');
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x7aa0c0) }, hor: { value: new T.Color(0xe8dcc0) }, sunD: { value: new T.Vector3(.3, .8, -.5).normalize() }, glow: { value: new T.Color(0xfff0c8) } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top,hor,glow,sunD;varying vec3 p;void main(){vec3 d=normalize(p);float k=smoothstep(-.05,.55,d.y);vec3 c=mix(hor,top,k);float s=max(dot(d,sunD),0.);c+=glow*(pow(s,50.)*.35+pow(s,5.)*.12);gl_FragColor=vec4(c,1.);}' });
    g.add(new T.Mesh(new T.SphereGeometry(1400, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xe0d2b4, 30, 330);
    S.hemi = new T.HemisphereLight(0xfff2dc, 0x6a5a48, .5); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xfff0d6, .85); S.sun.position.set(16, 38, 30); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, far: 140 }); S.sun.shadow.camera.updateProjectionMatrix();
    g.add(S.sun); g.add(S.sun.target);
    // street
    const asphalt = E.canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#4a4744'; c.fillRect(0, 0, w, h); for (let i = 0; i < 800; i++) { c.fillStyle = E.rnd() < .5 ? '#555150' : '#403d3b'; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 2); } c.fillStyle = '#e8d690'; for (let x = 0; x < w; x += 64) c.fillRect(x, 30, 34, 4); });
    asphalt.wrapS = T.RepeatWrapping; asphalt.repeat.set(30, 1);
    E.mesh(new T.PlaneGeometry(800, 12), E.std(0xffffff, { map: asphalt, roughness: .9 }), g, 0, .02, 6).rotation.x = -Math.PI / 2;
    E.mesh(new T.PlaneGeometry(1600, 1600), E.std(0x8a7c68, { roughness: 1 }), g, 0, 0, 0).rotation.x = -Math.PI / 2;
    const paveTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b6aa98'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9a8f7e'; c.lineWidth = 3; for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); c.beginPath(); c.moveTo(0, x); c.lineTo(w, x); c.stroke(); } });
    paveTex.wrapS = paveTex.wrapT = T.RepeatWrapping; paveTex.repeat.set(200, 2);
    E.mesh(new T.BoxGeometry(800, .25, 6), E.std(0xffffff, { map: paveTex, roughness: .9 }), g, 0, .12, -3);
    // buildings
    const cols = ['#c9a27e', '#b98e72', '#d4b48c', '#a88a74', '#c2a690', '#d8c0a0'];
    for (let row = 0; row < 2; row++) for (let x = -180; x < 180; x += E.R2(11, 16)) {
      const w = E.R2(9, 13), d = E.R2(8, 11), h = row === 0 ? E.R2(10, 24) : E.R2(24, 60), z = -12 - row * 14 - E.R2(0, 2);
      const tex = facadeTex(E, E.pick(cols)); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, Math.max(1, Math.round(h / 26)));
      E.mesh(new T.RoundedBoxGeometry(w, h, d, 3, .6), E.std(0xffffff, { map: tex, roughness: .7 }), g, x, h / 2, z);
    }
    for (let x = -180; x < 180; x += E.R2(12, 18)) { const h = E.R2(14, 40), tex = facadeTex(E, E.pick(cols)); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, 2);
      E.mesh(new T.RoundedBoxGeometry(10, h, 9, 3, .6), E.std(0xffffff, { map: tex, roughness: .7 }), g, x, h / 2, 22); }
    // palms
    const trunkM = E.std(0x8a6a4a, { roughness: .9 }), leafM = E.std(0x5c7a32, { roughness: .8 });
    for (let x = -90; x < 90; x += 13) { if (Math.abs(x - 2) < 5) continue; const t = new T.Group(); t.position.set(x, .2, -4.6); g.add(t);
      const tr = E.mesh(new T.CylinderGeometry(.18, .28, 7, 8), trunkM, t, 0, 3.5, 0); tr.rotation.z = .06;
      for (let k = 0; k < 7; k++) { const f = E.mesh(new T.SphereGeometry(1, 12, 6), leafM, t, Math.cos(k) * 1.4, 7, Math.sin(k) * 1.4); f.scale.set(1.9, .12, .5); f.rotation.y = -k; f.rotation.z = -.35; } }
    // bus shelter (open towards the street) with a bench
    S.shelter = new T.Group(); S.shelter.position.set(0, .25, -3.6); g.add(S.shelter);
    const frame = E.std(0x5b6670, { roughness: .4, metalness: .5 });
    [[-1.8, -0.9], [1.8, -0.9], [-1.8, .9], [1.8, .9]].forEach(q => E.mesh(new T.CylinderGeometry(.05, .05, 2.6, 8), frame, S.shelter, q[0], 1.3, q[1] - .4));
    E.mesh(new T.RoundedBoxGeometry(4.2, .1, 2.2, 2, .04), E.std(0x8a3a2a, { roughness: .6 }), S.shelter, 0, 2.62, -.4);
    E.mesh(new T.BoxGeometry(3.6, 1.8, .04), E.std(0x9ab8c8, { roughness: .1, transparent: true, opacity: .35 }), S.shelter, 0, 1.45, -1.3);
    E.mesh(new T.RoundedBoxGeometry(2.6, .08, .5, 2, .03), E.std(0x7a5a3a), S.shelter, 0, .5, 1.1);
    [-1, 1].forEach(s => E.mesh(new T.BoxGeometry(.06, .5, .4), frame, S.shelter, s * 1.1, .25, 1.1));
    // a street thermometer sign
    S.sign = new T.Group(); S.sign.position.set(3.6, .25, -4.4); g.add(S.sign);
    E.mesh(new T.CylinderGeometry(.06, .06, 3.2, 8), frame, S.sign, 0, 1.6, 0);
    S.signTex = E.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff5a1f'; c.font = 'bold 72px sans-serif'; c.textAlign = 'center'; c.fillText('46°C', w / 2, 90); });
    E.mesh(new T.BoxGeometry(1.3, .65, .08), E.std(0xffffff, { map: S.signTex, emissive: 0xffffff, emissiveMap: S.signTex, emissiveIntensity: .5 }), S.sign, 0, 3.3, 0);
    // parked cars
    [[-7, 3.2, 0xb03a2e], [8, 3.2, 0x2e5a8a], [-15, 8.6, 0xd8d0c0]].forEach(q => { const car = new T.Group(); car.position.set(q[0], .02, q[1]); g.add(car);
      E.mesh(new T.RoundedBoxGeometry(4, .9, 1.8, 3, .3), E.std(q[2], { roughness: .3, metalness: .4 }), car, 0, .7, 0);
      E.mesh(new T.RoundedBoxGeometry(2.2, .75, 1.6, 3, .3), E.std(0x2a3440, { roughness: .1, metalness: .6 }), car, -.2, 1.4, 0);
      [[-1.3, -.9], [1.3, -.9], [-1.3, .9], [1.3, .9]].forEach(w => E.mesh(new T.CylinderGeometry(.35, .35, .25, 16), E.std(0x1a1a1a), car, w[0], .35, w[1]).rotation.x = Math.PI / 2); });
    // the person
    S.p = E.person({ shirt: 0x3d8fd0, pants: 0x3a3f4a, hair: 0x1f1a16, skin: 0xb98260, hairStyle: 'short' });
    S.shelter.add(S.p.root);
    S.sweat = E.particles(90, { color: 0xe6f4ff, size: .04, opacity: .95 }); g.add(S.sweat.pts);
    S.haze = E.particles(1400, { color: 0xffe8c0, size: .5, opacity: .12 }); g.add(S.haze.pts);
  }

  /* ---------- helpers ---------- */
  const B = i => TL.beats[i];
  function mood(E, k) { // 0 hazy noon .. 1 burning orange
    S.sky.uniforms.top.value.copy(new T.Color(0x7aa0c0).lerp(new T.Color(0xb0603a), k));
    S.sky.uniforms.hor.value.copy(new T.Color(0xe8dcc0).lerp(new T.Color(0xf0a060), k));
    S.sky.uniforms.glow.value.copy(new T.Color(0xfff0c8).lerp(new T.Color(0xff9a50), k));
    E.scene.fog.color.copy(new T.Color(0xe0d2b4).lerp(new T.Color(0xd88a58), k)); E.scene.fog.near = 30 - k * 15; E.scene.fog.far = 330 - k * 180;
    S.sun.color.copy(new T.Color(0xfff0d6).lerp(new T.Color(0xffb070), k)); S.sun.intensity = .85; S.hemi.intensity = .5 - k * .08;
    E.tint = [1 + k * .1, 1 - k * .03, 1 - k * .14];
  }
  function haze(E) {
    const c = E.cam.position;
    S.haze.set(q => [c.x + (q[0] - .5) * 40, .2 + q[1] * 6 + Math.sin(E.t * 1.3 + q[3] * 9) * .2, c.z - 3 - q[2] * 30]);
  }
  function person(E, pose, face, k, hot) {
    S.p.root.position.set(0, 0, 1.55); S.p.root.rotation.set(0, .15, 0);
    S.p.pose(pose, E.t, k); S.p.face(face, E.t); S.p.tint('hot', hot || 0);
  }
  function sitOnBench(E) { S.p.root.position.set(0, .04, 1.25); }
  function lieOnGround(E, w) { const r = .15 + Math.PI / 2 * w; S.p.root.rotation.y = r; S.p.root.position.set(Math.sin(r) * 1.8 * w, -.08 * w, 2.1 + Math.cos(r) * 1.8 * w); }
  function blend(E, from, to, bi, dur, face, k) { const w = E.ss(0, dur || 1.5, E.t - B(bi).t0); S.p.mix([[from, 1 - w], [to, w]], E.t, k == null ? 1 : k); if (face) S.p.face(face, E.t); }
  function sweat(E, amt) { // beads that stay on the skin and drip, because nothing evaporates
    S.sweat.pts.visible = amt > 0; if (!amt) return;
    const hp = new T.Vector3(); S.p.head.getWorldPosition(hp);
    S.sweat.set((q, i) => { if (i > 90 * amt) return [0, -50, 0]; const per = 1.4 + q[3], ph = ((E.t + q[0] * per) % per) / per, a = (q[1] < .5 ? 1 : -1) * (1.5 + q[1] * 1.4) + S.p.root.rotation.y;
      const r = .17; const drop = Math.max(0, ph - .6) * 2.5; return [hp.x + Math.sin(a) * r, hp.y + .02 - q[2] * .15 - drop * drop * .9, hp.z + Math.cos(a) * r]; });
  }
  const orbit = (E, ang, r, y, ty) => { const c = new T.Vector3(); S.shelter.getWorldPosition(c); c.z += 1.6; r *= 1.25; E.look(c.x + Math.sin(ang) * r, y + .2, c.z + Math.cos(ang) * r, c.x, ty + .25, c.z, 50); };

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: a hazy, sticky street
      (E, u, s) => { E.only('city'); mood(E, 0); haze(E); person(E, 'stand', 'calm', 1, 0); sweat(E, .3);
        E.move([10, 3.4, 12], [8.5, 3, 10], [0, 1.4, -3.6], [0, 1.3, -3.6], E.ease(u), 52); },
      (E, u, s) => { E.only('city'); mood(E, .02); haze(E); person(E, 'stand', 'tired', 1, .05); sweat(E, .4);
        orbit(E, .4 + u * .3, 5, 1.6, 1.15); }
    ],
    [ // instantly: sweat pours but can't evaporate
      (E, u, s) => { E.only('city'); mood(E, .08); haze(E); person(E, 'stand', 'tired', 1, .1); sweat(E, .7);
        orbit(E, -.5 + u * .3, 4.2, 1.7, 1.25); },
      (E, u, s) => { E.only('city'); mood(E, .1); haze(E); person(E, 'stand', 'tired', 1, .12); sweat(E, .8);
        E.move([4.4, 1.6, 6], [3.8, 1.6, 5.2], [1.6, 2.2, -3.2], [1.6, 2.4, -3.2], E.ease(u), 50); },
      (E, u, s) => { E.only('city'); mood(E, .12); haze(E); person(E, 'stand', 'tired', 1, .15); sweat(E, .85);
        orbit(E, .2 + u * .3, 4.6, 1.5, 1.2); }
    ],
    [ // 40 minutes: core 38, headache, dizziness
      (E, u, s) => { E.only('city'); mood(E, .22); haze(E); person(E, 'slump', 'pain', 1, .25); blend(E, 'stand', 'slump', 2, 1.5, 'pain'); sweat(E, 1);
        orbit(E, .6 + u * .3, 4.4, 1.6, 1.1); },
      (E, u, s) => { E.only('city'); mood(E, .25); haze(E); person(E, 'slump', 'pain', 1, .3); sweat(E, 1);
        E.move([-6, 2.6, 7], [-5.2, 2.4, 6.2], [0, 1.4, -2], [0, 1.3, -2], E.ease(u), 50); }
    ],
    [ // 80 minutes: core 39, weak, sitting down
      (E, u, s) => { E.only('city'); mood(E, .4); haze(E); person(E, 'sit', 'tired', 1, .45); blend(E, 'slump', 'sit', 3, 1.5, 'tired'); sitOnBench(E); sweat(E, 1);
        orbit(E, .3 + u * .3, 4.4, 1.3, .8); },
      (E, u, s) => { E.only('city'); mood(E, .43); haze(E); person(E, 'sit', 'pain', 1, .5); sitOnBench(E); S.p.spine.rotation.x += .35; S.p.head.rotation.x += .3; sweat(E, 1);
        orbit(E, -.7 + u * .3, 4, 1.4, .8); }
    ],
    [ // 2 hours: heat stroke, confused
      (E, u, s) => { E.only('city'); mood(E, .6); haze(E); person(E, 'sit', 'sleepy', 1, .65); sitOnBench(E); S.p.spine.rotation.x += .45; S.p.spine.rotation.z = Math.sin(E.t * 1.4) * .12; S.p.head.rotation.z = Math.sin(E.t * 1.1) * .25; sweat(E, .9);
        orbit(E, .5 + u * .3, 4.2, 1.4, .8); },
      (E, u, s) => { E.only('city'); mood(E, .63); haze(E); person(E, 'sit', 'sleepy', 1, .7); sitOnBench(E); S.p.spine.rotation.x += .45; S.p.spine.rotation.z = Math.sin(E.t * 1.4) * .12; S.p.head.rotation.z = Math.sin(E.t * 1.1) * .25; sweat(E, .8);
        E.move([0, 5, 8], [0, 6, 9], [0, .8, -2], [0, .6, -2], E.ease(u), 52); }
    ],
    [ // 41 °C: collapsing on the pavement
      (E, u, s) => { E.only('city'); mood(E, .78); haze(E); const w = E.ss(0, 1.6, E.t - B(5).t0); person(E, 'lie', 'pain', 1, .8); S.p.mix([['sit', 1 - w], ['lie', w]], E.t, 1); S.p.face('pain', E.t); lieOnGround(E, w); sweat(E, .5);
        orbit(E, .9 + u * .3, 4.4, 2.2, .5); },
      (E, u, s) => { E.only('city'); mood(E, .8); haze(E); person(E, 'lie', 'sleepy', 1, .85); lieOnGround(E, 1); S.p.tint('pale', .2); sweat(E, .4);
        orbit(E, -.4 + u * .3, 4.2, 2.4, .4); }
    ],
    [ // without cooling: the camera rises over the baking street
      (E, u, s) => { E.only('city'); mood(E, .92); haze(E); person(E, 'lie', 'sleepy', .3, .9); lieOnGround(E, 1); S.p.face('sleepy', 0); sweat(E, .3);
        orbit(E, .2 + u * .2, 3.8, 2.4, .4); },
      (E, u, s) => { E.only('city'); mood(E, 1); haze(E); person(E, 'lie', 'sleepy', .2, .95); lieOnGround(E, 1); S.p.face('sleepy', 0); sweat(E, 0);
        E.move([2, 4, 7], [8, 24, 30], [0, .4, -2], [0, 0, -5], E.ease(u), 50); }
    ]
  ];
  return { setup, beats };
})();
