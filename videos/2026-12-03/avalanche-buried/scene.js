/* What if you were buried by an avalanche? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  const slopeY = (x, z) => Math.max(0, -z) * .42 + Math.max(0, z) * .08 + Math.sin(x * .07) * 1.2 * E_.cl(-z / 30, 0, 1);
  let E_;

  function setup(E) {
    T = E.THREE; E_ = E; HEAD = new T.Vector3(.15, -1.35, .32);
    /* ---------- the mountain (hook + surface shots) ---------- */
    const m = E.group('mountain');
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x3d72b8) }, hor: { value: new T.Color(0xc9dcec) }, dusk: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top,hor;uniform float dusk;varying vec3 p;void main(){float k=smoothstep(-.05,.5,normalize(p).y);vec3 c=mix(hor,top,k);c=mix(c,mix(vec3(.55,.35,.4),vec3(.08,.09,.2),k),dusk);gl_FragColor=vec4(c,1.);}' });
    m.add(new T.Mesh(new T.SphereGeometry(1200, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xa9bdd2, 80, 700);
    S.hemi = new T.HemisphereLight(0xe2ecf8, 0x5a6a80, .5); E.scene.add(S.hemi);
    S.sun = new T.DirectionalLight(0xfff4e6, .85); S.sun.position.set(30, 40, 25); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 160 }); S.sun.shadow.camera.updateProjectionMatrix();
    E.scene.add(S.sun); E.scene.add(S.sun.target);
    const snowM = E.std(0xb4c3d4, { roughness: .95 }), rockM = E.std(0x4d535c, { roughness: .9 });
    const sg = new T.PlaneGeometry(500, 500, 200, 200); sg.rotateX(-Math.PI / 2);
    const sp = sg.attributes.position;
    for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i); sp.setY(i, slopeY(x, z) + E.fbm3(x * .03, 0, z * .03, 4) * 2.2 * E.cl(Math.abs(z) / 20 + Math.abs(x) / 40, 0, 1)); }
    sg.computeVertexNormals(); S.slope = E.mesh(sg, snowM, m); S.slope.receiveShadow = true;
    // peaks
    const pk = new T.ConeGeometry(1, 1.3, 9, 8), pp = pk.attributes.position;
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), n = 1 + E.fbm3(x * 2, y * 2, z * 2, 3) * .35; pp.setXYZ(i, x * n, y, z * n); }
    pk.computeVertexNormals();
    [[-160, -320, 140], [40, -380, 190], [220, -300, 120], [-300, -260, 100]].forEach(q => {
      const p = E.mesh(pk, rockM, m, q[0], q[2] * .55 + 60, q[1]); p.scale.set(q[2] * .8, q[2], q[2] * .8);
      const c = E.mesh(pk, snowM, m, q[0], q[2] * .55 + 60 + q[2] * .25, q[1]); c.scale.set(q[2] * .5, q[2] * .55, q[2] * .5); });
    // pine trees down the slope
    const pine = E.std(0x24503a, { roughness: .8 }), trunk = E.std(0x5a3e2a);
    for (let i = 0; i < 70; i++) { const x = E.R2(-120, 120), z = E.R2(8, 140); if (Math.abs(x) < 10 && z < 25) continue;
      const t = new T.Group(); t.position.set(x, slopeY(x, z) - .2, z); m.add(t); const s = E.R2(1.5, 3);
      E.mesh(new T.CylinderGeometry(.15 * s, .2 * s, 1 * s, 6), trunk, t, 0, .5 * s, 0);
      for (let k = 0; k < 3; k++) E.mesh(new T.ConeGeometry((1.2 - k * .3) * s, 1.6 * s, 9), pine, t, 0, (1.3 + k * .9) * s, 0); }
    // the avalanche: a rolling cloud and a front of snow blocks
    S.cloud = E.particles(3000, { color: 0xdfe8f2, size: 2, opacity: .5 }); m.add(S.cloud.pts);
    S.blocks = []; const bg = new T.IcosahedronGeometry(1, 2);
    for (let i = 0; i < 70; i++) { const b = E.mesh(bg, snowM, m); b.userData = { x: E.R2(-30, 30), o: E.R2(0, 12), s: E.R2(.6, 2.2), r: E.R2(0, 6) }; S.blocks.push(b); }
    S.debris = []; // the settled debris surface after the slide
    for (let i = 0; i < 60; i++) { const b = E.mesh(bg, snowM, m); const x = E.R2(-14, 14), z = E.R2(-10, 10); const s = E.R2(.6, 1.6);
      b.position.set(x, slopeY(x, z) + s * .25, z); b.scale.set(s, s * .55, s); S.debris.push(b); }
    S.glove = E.mesh(new T.SphereGeometry(.12, 12, 10), E.std(0xd8402a), m, .6, slopeY(.6, .2) + .05, .2);

    /* ---------- the cutaway: a cross-section through the debris ---------- */
    const c = E.group('cut');
    S.csky = new T.Mesh(new T.SphereGeometry(500, 24, 12), new T.MeshBasicMaterial({ color: 0x9fb6cc, side: T.BackSide, fog: false })); c.add(S.csky);
    const strata = E.canvasTex(512, 512, (g, w, h) => {
      for (let y = 0; y < h; y++) { const v = 200 + Math.sin(y * .09) * 14 + Math.sin(y * .31) * 8 + E.rnd() * 6; g.fillStyle = `rgb(${v - 30},${v - 10},${v + 22})`; g.fillRect(0, y, w, 1); }
      for (let i = 0; i < 900; i++) { const a = .08 + E.rnd() * .18; g.fillStyle = `rgba(${E.rnd() < .5 ? '120,150,190' : '255,255,255'},${a})`; const r = 2 + E.rnd() * 14; g.beginPath(); g.ellipse(E.rnd() * w, E.rnd() * h, r * 1.6, r, 0, 0, 6.283); g.fill(); }
      [90, 210, 330, 420].forEach(y0 => { g.fillStyle = 'rgba(70,100,150,.25)'; for (let x = 0; x < w; x += 2) g.fillRect(x, y0 + Math.sin(x * .03) * 8, 2, 3); });
    });
    S.faceM = E.std(0xffffff, { map: strata, roughness: 1, color: 0xb9c9dc });
    const slab = new T.Mesh(new T.BoxGeometry(14, 6, 10), [E.std(0x9fb2c8, { roughness: 1 }), E.std(0x9fb2c8, { roughness: 1 }), E.std(0xdbe5ef, { roughness: 1 }), E.std(0x9fb2c8), S.faceM, E.std(0x9fb2c8)]);
    slab.position.set(0, -3, -4.6); slab.receiveShadow = true; c.add(slab);
    // lumpy surface on top of the slab
    for (let i = 0; i < 30; i++) { const b = E.mesh(bg, E.std(0xc3d1e0, { roughness: 1 }), c); const s = E.R2(.3, .8); b.position.set(E.R2(-7, 7), s * .05, E.R2(-9, -.3)); b.scale.set(s * 1.4, s * .35, s); }
    // snow chunks embedded in the cut face
    for (let i = 0; i < 40; i++) { const s = E.R2(.04, .12); const x = E.R2(-6, 6), y = E.R2(-5.5, -.2); if (Math.abs(x) < 1.8 && Math.abs(y + 2) < 1.4) continue; const b = E.mesh(bg, E.std(0xa8bad0, { roughness: 1 }), c); b.position.set(x, y, .4); b.scale.set(s, s * .8, s * .4); }
    // the air pocket around the face: a dark hollow
    S.pocket = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: 0x1a2c48, transparent: true, opacity: .85 })); c.add(S.pocket);
    S.pocketRim = new T.Mesh(new T.RingGeometry(1, 1.12, 40), new T.MeshBasicMaterial({ color: 0x5d7ea8, transparent: true, opacity: .6 })); c.add(S.pocketRim);
    S.cutHemi = new T.HemisphereLight(0xa9c4e6, 0x203048, .55); c.add(S.cutHemi);
    S.cutKey = new T.DirectionalLight(0xcfe2ff, .7); S.cutKey.position.set(3, 6, 8); c.add(S.cutKey); c.add(S.cutKey.target);
    S.breath = E.particles(90, { color: 0xffffff, size: .06, opacity: .3 }); c.add(S.breath.pts);
    S.frost = E.particles(160, { color: 0xeaf4ff, size: .035, opacity: .8 }); c.add(S.frost.pts);

    // the person (one character, moved between the two groups)
    S.p = E.person({ jacket: null, shirt: 0x2f8f6a, pants: 0x2a3140, hair: 0x6b3f22, skin: 0xe0a982, hairStyle: 'short' });
    // a beanie and a backpack
    E.mesh(new T.SphereGeometry(.165, 24, 14, 0, Math.PI * 2, 0, Math.PI * .5), E.std(0xe0b020), S.p.head, 0, .03, -.01);
    E.mesh(new T.RoundedBoxGeometry(.36, .45, .18, 3, .06), E.std(0x23415f), S.p.spine, 0, .28, -.2);
  }

  /* ---------- helpers ---------- */
  const B = i => TL.beats[i];
  function show(E, grp) { E.only(grp); const g = E.groups[grp]; if (S.p.root.parent !== g) g.add(S.p.root);
    S.sun.visible = S.hemi.visible = grp === 'mountain'; }
  function mood(E, k) { // 0 bright day .. 1 dusk
    S.sky.uniforms.dusk.value = k; E.scene.fog.color.copy(new T.Color(0xa9bdd2).lerp(new T.Color(0x3a3850), k));
    S.sun.intensity = .7 - k * .4; S.hemi.intensity = .42 - k * .18; }
  function cutMood(E, k) { // 0 just buried .. 1 long after: darker, bluer
    S.cutHemi.intensity = .6 - k * .3; S.cutKey.intensity = .75 - k * .4;
    S.csky.material.color.copy(new T.Color(0x9fb6cc).lerp(new T.Color(0x1c2440), k));
    S.faceM.color.copy(new T.Color(0xb9c9dc).lerp(new T.Color(0x6d84a8), k));
    E.tint = [1 - k * .15, 1 - k * .06, 1 + k * .06]; }
  function avalanche(E, k) { // k: 0 far up the slope .. 1 reaching the person
    S.cloud.pts.visible = k > 0;
    const front = E.lp(-110, 8, k);
    S.cloud.set(q => { const x = (q[0] - .5) * 90, back = q[1] * 40, z = front - back + Math.sin(q[3] * 20 + E.t) * 2; const y = slopeY(x, z) + q[2] * (10 + back * .3) + 1;
      return [x, y, z]; });
    S.blocks.forEach(b => { const d = b.userData, z = front - d.o * 1.5 + 4; b.visible = k > 0; b.position.set(d.x, slopeY(d.x, z) + d.s * .7, z); b.scale.setScalar(d.s); b.rotation.set(E.t * 2 + d.r, d.r, 0); });
  }
  function noAvalanche() { S.cloud.pts.visible = false; S.blocks.forEach(b => b.visible = false); }
  function debris(on) { S.debris.forEach(b => b.visible = on); S.glove.visible = on; }
  function standing(E, pose, face) { S.p.root.position.set(0, slopeY(0, 0), 0); S.p.root.rotation.set(0, -.3, 0); S.p.pose(pose, E.t); S.p.face(face, E.t); }
  // buried: the body curled and tilted inside the cut face, head in the air pocket
  let HEAD;
  function buried(E, pose, face, k) {
    S.p.root.position.set(.55, -2.75, .62); S.p.root.rotation.set(-.1, -.15, .55);
    S.p.pose(pose, E.t, k); S.p.face(face, E.t);
    const hp = new T.Vector3(); S.p.head.getWorldPosition(hp); HEAD.copy(hp);
    const bx = hp.x + .35, by = hp.y - .55; S.pocket.position.set(bx, by, .405); S.pocketRim.position.set(bx, by, .407);
  }
  function pocket(E, r) { r = r * 2.2; S.pocket.scale.set(r * .78, r, 1); S.pocketRim.scale.set(r * .78, r, 1); S.pocket.visible = S.pocketRim.visible = r > .05; }
  function breath(E, rate, amt) {
    S.breath.pts.visible = amt > 0; S.breath.pts.material.opacity = .3 * amt;
    S.breath.set(q => { const per = 1 / rate, ph = ((E.t + q[0] * per) % per) / per; return [HEAD.x + .12 + ph * .35 + (q[1] - .5) * ph * .2, HEAD.y - .02 + (q[2] - .5) * ph * .25 + ph * .1, HEAD.z + .16 + ph * .1]; });
  }
  function frost(E, k) { // ice crystals forming around the face
    S.frost.pts.visible = k > 0; S.frost.pts.material.opacity = .85 * k;
    S.frost.set(q => { const a = q[0] * 6.283, r = .22 + q[1] * .25; return [HEAD.x + Math.cos(a) * r, HEAD.y + Math.sin(a) * r, .43 + q[2] * .04]; });
  }
  function blend(E, from, to, bi, dur, face, k) { const w = E.ss(0, dur || 1.4, E.t - B(bi).t0); S.p.mix([[from, 1 - w], [to, w]], E.t, k == null ? 1 : k); if (face) S.p.face(face, E.t); }
  const cutCam = (E, u, a, b, ta, tb) => E.move(a, b, ta || [HEAD.x - .4, HEAD.y - .1, 0], tb || [HEAD.x - .4, HEAD.y - .1, 0], E.ease(u), 50);

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: hiking on the slope, the avalanche breaks above
      (E, u, s) => { show(E, 'mountain'); mood(E, 0); debris(false); avalanche(E, .15 + u * .25); standing(E, 'stand', 'shock'); S.p.root.rotation.y = Math.PI + .3;
        E.move([2.2, slopeY(0, 5) + 1.9, 5], [1.9, slopeY(0, 5) + 1.8, 4.4], [-.4, slopeY(0, 0) + 2.6, -10], [-.4, slopeY(0, 0) + 2.9, -10], E.ease(u), 52); },
      (E, u, s) => { show(E, 'mountain'); mood(E, 0); debris(false); avalanche(E, .5 + u * .5); standing(E, 'run', 'scared');
        E.move([-3.5, slopeY(0, 5) + 1.6, 5.5], [-3, slopeY(0, 5) + 1.5, 5], [0, slopeY(0, 0) + 1.3, 0], [0, slopeY(0, 0) + 1.6, -2], E.ease(u), 52);
        E.shake = u > .8 ? .4 : 0; }
    ],
    [ // instantly: locked in the debris (cutaway)
      (E, u, s) => { show(E, 'cut'); cutMood(E, 0); buried(E, 'fall', 'shock', 1); pocket(E, .5); breath(E, 2.6, 1); frost(E, 0);
        cutCam(E, u, [2.4, -1.2, 5.2], [2.1, -1.3, 4.7]); },
      (E, u, s) => { show(E, 'cut'); cutMood(E, .02); buried(E, 'fall', 'scared', 1); pocket(E, .5); breath(E, 2.8, 1); frost(E, 0);
        cutCam(E, u, [-1.8, -1.6, 4.4], [-1.5, -1.5, 4]); },
      (E, u, s) => { show(E, 'cut'); cutMood(E, .04); buried(E, 'fall', 'scared', 1); pocket(E, .5); breath(E, 2.8, 1); frost(E, 0);
        E.move([0, 2.2, 7.5], [0, 1.8, 6.8], [0, -1.8, 0], [0, -1.8, 0], E.ease(u), 52); }
    ],
    [ // 10 minutes: the surface above is silent; below, still breathing
      (E, u, s) => { show(E, 'mountain'); mood(E, .05); noAvalanche(); debris(true); S.p.root.position.set(0, -50, 0);
        E.move([7, slopeY(0, 8) + 3.5, 10], [6, slopeY(0, 8) + 3, 8.6], [0, slopeY(0, 0), 0], [0, slopeY(0, 0), 0], E.ease(u), 52); },
      (E, u, s) => { show(E, 'cut'); cutMood(E, .12); buried(E, 'fall', 'scared', .4); pocket(E, .5); breath(E, 1.6, 1); frost(E, .1);
        cutCam(E, u, [1.6, -.8, 4.6], [1.3, -.9, 4.2]); }
    ],
    [ // 18 minutes: still alive, cold creeping in
      (E, u, s) => { show(E, 'cut'); cutMood(E, .2); buried(E, 'shiver', 'cold', 1); blend(E, 'fall', 'shiver', 3, 1.4, 'cold', .8); S.p.tint('cold', .25); pocket(E, .5); breath(E, 1.3, 1); frost(E, .2);
        cutCam(E, u, [-2.2, -1.2, 5.6], [-1.9, -1.3, 5.2]); },
      (E, u, s) => { show(E, 'cut'); cutMood(E, .24); buried(E, 'shiver', 'cold', 1); S.p.tint('cold', .3); pocket(E, .5); breath(E, 1.3, 1); frost(E, .3);
        cutCam(E, u, [2.6, -1.9, 4.8], [2.3, -1.8, 4.4]); }
    ],
    [ // 35 minutes: the air fouls, survival plunges
      (E, u, s) => { show(E, 'cut'); cutMood(E, .38); buried(E, 'shiver', 'pain', .6); S.p.tint('cold', .45); S.p.tint('frost', .2); pocket(E, .5); breath(E, 2.2, 1); frost(E, .5);
        cutCam(E, u, [1.9, -1.1, 4.4], [1.7, -1.2, 4.1]); E.tint = [.92, .94, 1.04]; },
      (E, u, s) => { show(E, 'cut'); cutMood(E, .42); buried(E, 'weak', 'pain', .6); blend(E, 'shiver', 'weak', 4, 2, 'pain', .6); S.p.tint('cold', .5); S.p.tint('frost', .3); pocket(E, .5); breath(E, 2.4, 1); frost(E, .6);
        E.move([0, -1.4, 6.5], [0, -1.5, 5.8], [0, -1.6, 0], [0, -1.5, 0], E.ease(u), 50); }
    ],
    [ // 90 minutes: an air pocket keeps you going; dusk on the surface
      (E, u, s) => { show(E, 'cut'); cutMood(E, .55); buried(E, 'weak', 'tired', .5); S.p.tint('cold', .6); S.p.tint('frost', .45); pocket(E, .5 + E.ss(0, 1.2, s) * .2); breath(E, 1, 1); frost(E, .7);
        cutCam(E, u, [-1.6, -1.2, 4.3], [-1.4, -1.3, 4]); },
      (E, u, s) => { show(E, 'mountain'); mood(E, .55); noAvalanche(); debris(true); S.p.root.position.set(0, -50, 0);
        E.move([-6, slopeY(0, 6) + 2.5, 8], [-5, slopeY(0, 6) + 2.3, 7], [0, slopeY(0, 0), 0], [0, slopeY(0, 0), 0], E.ease(u), 52); }
    ],
    [ // without rescue: night, the cold takes over
      (E, u, s) => { show(E, 'cut'); cutMood(E, .78); buried(E, 'weak', 'sleepy', .3); S.p.face('sleepy', 0); S.p.tint('cold', .85); S.p.tint('frost', .8); pocket(E, .7); breath(E, .6, .7); frost(E, .9);
        cutCam(E, u, [1.6, -1.1, 4.3], [1.9, -.9, 4.8]); },
      (E, u, s) => { show(E, 'cut'); cutMood(E, .9); buried(E, 'weak', 'sleepy', .2); S.p.face('sleepy', 0); S.p.tint('cold', .95); S.p.tint('frost', 1); pocket(E, .7); breath(E, .5, .4); frost(E, 1);
        E.move([0, -1.4, 5], [0, 1.5, 10], [0, -1.8, 0], [0, -1.2, 0], E.ease(u), 50); }
    ]
  ];
  return { setup, beats };
})();
