/* What if you drifted away on a spacewalk? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};

  /* ---------- Earth (from the earth-stopped-spinning building blocks) ---------- */
  function earthTextures(E) {
    const w = 1024, h = 512, hd = new Uint8Array(w * h * 4), cd = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      const lat = (y / (h - 1) - .5) * Math.PI;
      for (let x = 0; x < w; x++) {
        const lon = x / w * 2 * Math.PI, cx = Math.cos(lat) * Math.cos(lon), cy = Math.sin(lat), cz = Math.cos(lat) * Math.sin(lon);
        const e = E.fbm3(cx * 1.6 + 3, cy * 1.6, cz * 1.6, 6) * .5 + .5;
        const d = E.fbm3(cx * 7, cy * 7 + 9, cz * 7, 3) * .5 + .5;
        const c = E.fbm3(cx * 2.6 + 11, cy * 4.5, cz * 2.6, 5) * .5 + .5;
        const i = (y * w + x) * 4;
        hd[i] = Math.round(E.cl(e * 1.15 - .08, 0, 1) * 255); hd[i + 1] = Math.round(d * 255); hd[i + 2] = 0; hd[i + 3] = 255;
        const a = E.ss(.52, .7, c + (d - .5) * .25);
        cd[i] = cd[i + 1] = cd[i + 2] = 255; cd[i + 3] = Math.round(a * 230);
      }
    }
    const mk = d => { const t = new T.DataTexture(d, w, h, T.RGBAFormat); t.wrapS = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
    return { height: mk(hd), clouds: mk(cd) };
  }
  const VS = `varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vUv=uv;vWN=normalize(mat3(modelMatrix)*normal);vec4 wp=modelMatrix*vec4(position,1.);vWP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const earthFS = `uniform sampler2D hmap;uniform vec3 sunDir;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vec4 tx=texture2D(hmap,vUv);float h=tx.r,dt=tx.g;float alat=abs(vUv.y-.5)*2.;
      vec3 land=mix(vec3(.16,.38,.13),vec3(.42,.47,.2),dt);land=mix(land,vec3(.62,.5,.3),smoothstep(.6,.75,h));
      land=mix(land,vec3(.78,.66,.42),smoothstep(.35,.0,alat)*smoothstep(.45,.75,dt)*.8);
      bool water=h<.56;vec3 col=water?mix(vec3(.06,.42,.62),vec3(.01,.07,.24),clamp((.56-h)*5.,0.,1.)):land;
      col=mix(col,vec3(.93,.96,1.),smoothstep(.8,.9,alat+dt*.06));
      vec3 n=normalize(vWN);float ndl=dot(n,sunDir);float lit=smoothstep(-.08,.35,ndl);
      vec3 v=normalize(cameraPosition-vWP);float sp=water?pow(max(dot(reflect(-sunDir,n),v),0.),60.)*.8:0.;
      vec3 c=col*(lit*.85+.03)+vec3(1.,.95,.85)*sp*lit;
      float city=(!water&&h>.58)?smoothstep(.86,.98,fract(sin(dot(floor(vUv*vec2(5200.,2600.)),vec2(12.9898,78.233)))*43758.5453))*smoothstep(.1,-.2,ndl):0.;
      c+=vec3(1.,.72,.35)*city*.55;gl_FragColor=vec4(c,1.);}`;
  const cloudFS = `uniform sampler2D cmap;uniform vec3 sunDir;uniform float off;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){float a=texture2D(cmap,vUv+vec2(off,0.)).a;float l=smoothstep(-.1,.3,dot(normalize(vWN),sunDir));
      gl_FragColor=vec4(vec3(.82,.86,.92)*(l*.75+.02),a*.42*(.15+.85*l));}`;
  const atmoFS = `uniform vec3 sunDir;varying vec3 vWN;varying vec3 vWP;
    void main(){vec3 n=normalize(vWN),v=normalize(cameraPosition-vWP);float f=pow(1.-max(dot(n,v),0.),2.6);
      float l=smoothstep(-.35,.4,dot(n,sunDir));gl_FragColor=vec4(vec3(.35,.6,1.)*f*(.25+1.3*l),f*l);}`;

  function setup(E) {
    T = E.THREE;
    const g = E.group('space');
    E.scene.background = new T.Color(0x000000);
    // stars
    { const n = 5000, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const u = E.rnd() * 2 - 1, a = E.rnd() * 6.283, s = Math.sqrt(1 - u * u), r = 3000;
        p.set([Math.cos(a) * s * r, u * r, Math.sin(a) * s * r], i * 3); const b = .35 + E.rnd() * .65; c.set([b, b * .96, b * (E.rnd() > .8 ? .8 : 1)], i * 3); }
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(p, 3)); sg.setAttribute('color', new T.BufferAttribute(c, 3));
      g.add(new T.Points(sg, new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, fog: false }))); }
    // Earth far below
    S.tex = earthTextures(E);
    S.earthC = new T.Vector3(0, -230, -70); const R = 200;
    S.sunDir = new T.Vector3(.3, .55, .78).normalize();
    S.emat = new T.ShaderMaterial({ uniforms: { hmap: { value: S.tex.height }, sunDir: { value: S.sunDir.clone() } }, vertexShader: VS, fragmentShader: earthFS });
    S.eg = new T.Group(); S.eg.position.copy(S.earthC); S.eg.rotation.x = 1.25; g.add(S.eg);
    S.earth = new T.Mesh(new T.SphereGeometry(R, 160, 120), S.emat); S.eg.add(S.earth);
    S.cmat = new T.ShaderMaterial({ uniforms: { cmap: { value: S.tex.clouds }, sunDir: S.emat.uniforms.sunDir, off: { value: 0 } }, vertexShader: VS, fragmentShader: cloudFS, transparent: true, depthWrite: false });
    S.clouds = new T.Mesh(new T.SphereGeometry(R * 1.006, 128, 96), S.cmat); S.eg.add(S.clouds);
    S.amat = new T.ShaderMaterial({ uniforms: { sunDir: S.emat.uniforms.sunDir }, vertexShader: VS, fragmentShader: atmoFS, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    S.atmo = new T.Mesh(new T.SphereGeometry(R * 1.03, 128, 96), S.amat); g.add(S.atmo); S.atmo.position.copy(S.earthC);
    // lights
    S.hemi = new T.HemisphereLight(0xcfe0ff, 0x1a2440, .5); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xfff4e2, .95); S.sun.position.copy(S.sunDir).multiplyScalar(40); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, far: 120 }); S.sun.shadow.camera.updateProjectionMatrix();
    g.add(S.sun); g.add(S.sun.target);
    S.lamp = new T.PointLight(0xdfe8ff, 0, 6); g.add(S.lamp);

    // the space station
    S.iss = new T.Group(); g.add(S.iss);
    const metal = E.std(0x9a9ea6, { roughness: .45, metalness: .5 }), white = E.std(0x9da3ab, { roughness: .6 }), gold = E.std(0xc8963e, { roughness: .35, metalness: .7 });
    const cellTex = E.canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#0d1a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a5aa0'; c.lineWidth = 2;
      for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
    const panelM = E.std(0xffffff, { map: cellTex, roughness: .25, metalness: .6, emissive: 0x0a1430, emissiveIntensity: .3 });
    E.mesh(new T.RoundedBoxGeometry(44, .9, .9, 2, .12), metal, S.iss, 0, 1.6, 0);
    for (let x = -21; x <= 21; x += 1.5) E.mesh(new T.BoxGeometry(.06, .95, .95), gold, S.iss, x, 1.6, 0);
    [[0, 0, 0, 12], [0, 0, -9, 6], [0, 0, 8, 6]].forEach(q => { const m = E.mesh(new T.CylinderGeometry(1.25, 1.25, q[3], 32), white, S.iss, q[0], q[1], q[2]); m.rotation.x = Math.PI / 2; });
    [-1, 1].forEach(s => { const m = E.mesh(new T.CylinderGeometry(1.1, 1.1, 5, 32), white, S.iss, s * 3.4, 0, 1); m.rotation.z = Math.PI / 2; });
    for (let z = -5; z <= 5; z += .9) [-1.28, 1.28].forEach(x => E.mesh(new T.CylinderGeometry(.03, .03, .5, 6), E.std(0xd8a13a, { roughness: .4 }), S.iss, x, .3, z).rotation.z = Math.PI / 2);
    [-19, -13, 13, 19].forEach(x => [-1, 1].forEach(s => { const pp = E.mesh(new T.BoxGeometry(4.4, .06, 16), panelM, S.iss, x, 1.6, s * 9); pp.rotation.x = .15 * s; }));
    [-7, 7].forEach(x => E.mesh(new T.BoxGeometry(3, .06, 7), E.std(0xb7bcc4, { roughness: .6 }), S.iss, x, -1.6, 0));
    // tether: a line from the person to a handrail; it snaps in the hook
    S.tetherM = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 });
    S.tether = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: 24 }, () => new T.Vector3())), S.tetherM); S.tether.frustumCulled = false; g.add(S.tether);

    // the astronaut: clear bubble helmet so the face reads
    S.pivot = new T.Group(); g.add(S.pivot);
    S.p = E.person({ suit: true, skin: 0xd9a07a, hairStyle: 'bald' });
    S.p.root.position.y = -.95; S.pivot.add(S.p.root);
    S.p.head.traverse(o => { if (o.isMesh && o.material && o.material.metalness > .8) o.visible = false; });
    if (S.p.helmet) { S.p.helmet.material = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .16, roughness: .05, metalness: .2, depthWrite: false }); S.p.helmet.castShadow = false; }
    const rim = E.mesh(new T.TorusGeometry(.17, .035, 10, 28), E.std(0xb8bec8, { metalness: .6, roughness: .3 }), S.p.neck, 0, .02, 0); rim.rotation.x = Math.PI / 2;
    S.puffs = E.particles(260, { color: 0xffffff, size: .09, opacity: .55 }); g.add(S.puffs.pts);
  }

  /* ---------- per-frame helpers ---------- */
  const B = i => TL.beats[i];
  function world(E, t, night) { // night 0..1 turns the sun away from the camera side
    const a = night * 2.3;
    S.sunDir.set(.3 * Math.cos(a) - .9 * Math.sin(a) * 0, .55 * Math.cos(a) - .8 * Math.sin(a), .78 * Math.cos(a) - .4 * Math.sin(a)).normalize();
    S.emat.uniforms.sunDir.value.copy(S.sunDir);
    S.sun.position.copy(S.sunDir).multiplyScalar(40); S.sun.intensity = .95 * E.cl(1 - night * 1.2, .08, 1);
    S.hemi.intensity = .5 - night * .18;
    S.lamp.intensity = night * 1.6;
    S.earth.rotation.y = 2 + t * .004; S.clouds.rotation.y = 2 + t * .0052;
  }
  function station(E, d) { // d: distance the station has drifted from the astronaut
    S.iss.scale.setScalar(.55); S.iss.position.set(-3.5 - d * .35, -3.2 - d * .12, -13 - d); S.iss.rotation.set(.18, .5 + d * .0008, .04);
  }
  function astro(E, t, pose, face, k, tumble) {
    S.pivot.position.set(0, Math.sin(t * .6) * .04, 0);
    S.pivot.rotation.set(Math.sin(t * .3) * .12 + (tumble || 0) * t * .12, .5 + Math.sin(t * .2) * .2 + (tumble || 0) * t * .05, Math.sin(t * .25) * .1);
    S.p.pose(pose, t, k); S.p.face(face, t);
    const hp = new T.Vector3(); S.p.head.getWorldPosition(hp); S.lamp.position.copy(hp).add(new T.Vector3(0, .5, 1.2));
  }
  function blend(E, from, to, bi, dur, face, k) { const w = E.ss(0, dur || 1.4, E.t - B(bi).t0); S.p.mix([[from, 1 - w], [to, w]], E.t, k == null ? 1 : k); if (face) S.p.face(face, E.t); }
  function tether(E, snap, s) { // snap: seconds since it snapped (<0: still attached)
    const a = new T.Vector3(); S.p.hips.getWorldPosition(a);
    const b = new T.Vector3(-1.3, 1.6, 0.6).applyMatrix4(S.iss.matrixWorld.clone()); S.iss.updateMatrixWorld();
    const anchor = new T.Vector3(-1.3, 1.2, 4).applyMatrix4(S.iss.matrixWorld);
    const P = S.tether.geometry.attributes.position; S.tether.visible = true;
    for (let i = 0; i < 24; i++) {
      const u = i / 23; let x = E.lp(a.x, anchor.x, u), y = E.lp(a.y, anchor.y, u), z = E.lp(a.z, anchor.z, u);
      if (snap < 0) { y -= Math.sin(u * Math.PI) * .5; }
      else { // two loose ends curling back
        const cut = .45, side = u < cut ? u / cut : (u - cut) / (1 - cut), wob = Math.sin(side * 7 + snap * 5) * .25 * Math.min(1, snap);
        const pull = Math.min(1, snap * 1.5) * (u < cut ? u / cut : (1 - u) / (1 - cut)) * .7;
        x += wob; y += Math.sin(side * Math.PI) * -.4 - pull * .3; z += pull * (u < cut ? -1 : 1);
      }
      P.setXYZ(i, x, y, z);
    }
    P.needsUpdate = true;
  }
  function noTether() { S.tether.visible = false; }
  function puffs(E, t, on) {
    S.puffs.pts.visible = on > 0;
    if (!on) return;
    const bp = new T.Vector3(); S.p.spine.getWorldPosition(bp);
    S.puffs.set(q => { const per = .7, ph = ((t + q[0] * per) % per) / per, dir = Math.floor(q[1] * 4);
      const dx = [-1, 1, 0, 0][dir], dy = [0, 0, -1, 1][dir] * .4; return [bp.x + dx * (.2 + ph * 1.3) + (q[2] - .5) * ph * .4, bp.y + .3 + dy * ph + (q[3] - .5) * ph * .4, bp.z - .25 - ph * .9]; });
    S.puffs.pts.material.opacity = .5 * on;
  }
  const orbit = (E, ang, r, y, ty) => { E.look(Math.sin(ang) * r, y, Math.cos(ang) * r, 0, ty == null ? 0 : ty, 0, 50); };

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: working on the station's hull, tethered
      (E, u, s) => { E.only('space'); world(E, E.t, 0); station(E, 0); astro(E, E.t, 'stand', 'calm', 1); S.p.pose('wave', E.t, .4); tether(E, -1, 0); puffs(E, E.t, 0);
        E.move([4.6, 2, 6.2], [4, 1.8, 5.6], [-1, -.5, -3], [-.9, -.5, -3], E.ease(u), 52); },
      (E, u, s) => { E.only('space'); world(E, E.t, 0); station(E, s * .25); astro(E, E.t, 'panic', 'shock', 1); tether(E, s - .3 > 0 ? s - .3 : -1, s); puffs(E, E.t, 0);
        if (s > .3) E.shake = .35 * Math.exp(-(s - .3) * 5);
        orbit(E, .7 - u * .2, 5, 1.2, 0); }
    ],
    [ // instantly: tether free, still moving at orbital speed with the station
      (E, u, s) => { E.only('space'); world(E, E.t, .02); station(E, .6 + u * .6); astro(E, E.t, 'panic', 'scared', 1); tether(E, 1 + s, s); puffs(E, E.t, 0);
        E.move([3.4, 1.4, 4.4], [3, 1.2, 4], [0, .2, 0], [0, .2, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('space'); world(E, E.t, .03); station(E, 1.3 + u * .8); astro(E, E.t, 'panic', 'scared', 1); noTether(); puffs(E, E.t, 0);
        E.move([-6, 5, 7], [-5.4, 4.4, 6.4], [-.5, -1.5, -3], [-.5, -1.5, -3.5], E.ease(u), 52); },
      (E, u, s) => { E.only('space'); world(E, E.t, .04); station(E, 2.2 + u * .8); astro(E, E.t, 'panic', 'scared', .7); noTether(); puffs(E, E.t, 0);
        orbit(E, -.6 + u * .4, 4.8, .3, .1); }
    ],
    [ // 1 minute: the jetpack fires, but the station keeps getting smaller
      (E, u, s) => { E.only('space'); world(E, E.t, .06); station(E, 6 + u * 2); astro(E, E.t, 'tread', 'scared', 1); blend(E, 'panic', 'tread', 2, 1.3, 'scared'); noTether(); puffs(E, E.t, 1);
        E.move([2.6, 1.3, 4.6], [2.2, 1.2, 4.2], [0, .1, 0], [0, .1, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('space'); world(E, E.t, .08); station(E, 8.5 + u * 2); astro(E, E.t, 'tread', 'scared', .8); noTether(); puffs(E, E.t, 1 - u);
        E.move([1.5, 2, 6.5], [1.2, 2.2, 6], [-1.5, -.8, -6], [-1.6, -.8, -7], E.ease(u), 52); },
      (E, u, s) => { E.only('space'); world(E, E.t, .1); station(E, 11 + u * 2); astro(E, E.t, 'tread', 'cold', .5); noTether(); puffs(E, E.t, 0);
        orbit(E, 2.4 + u * .4, 5.2, 1.6, 0); }
    ],
    [ // 45 minutes: night falls; Earth's dark side and city lights below
      (E, u, s) => { E.only('space'); world(E, E.t, .35 + u * .4); station(E, 40); astro(E, E.t, 'float', 'scared', .35); blend(E, 'tread', 'float', 3, 1.5, 'scared', .35); noTether(); puffs(E, E.t, 0);
        E.move([4, 2.6, 4.5], [3.6, 2.2, 4], [0, -.2, 0], [0, -.3, 0], E.ease(u), 52); },
      (E, u, s) => { E.only('space'); world(E, E.t, .8); station(E, 44); astro(E, E.t, 'float', 'tired', .35); noTether(); puffs(E, E.t, 0);
        E.move([-3.2, 1.4, 4.4], [-2.8, 1.2, 4], [0, 0, 0], [0, 0, 0], E.ease(u), 50); }
    ],
    [ // 6 hours: sunrise again, alone and far from the station
      (E, u, s) => { E.only('space'); world(E, E.t, .15); station(E, 160); astro(E, E.t, 'shiver', 'tired', .4, .3); blend(E, 'float', 'shiver', 4, 1.6, 'tired', .4); noTether(); puffs(E, E.t, 0);
        E.move([3, 1.5, 4.6], [2.6, 1.3, 4.2], [0, .1, 0], [0, .1, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('space'); world(E, E.t, .18); station(E, 170); astro(E, E.t, 'shiver', 'tired', .4, .3); noTether(); puffs(E, E.t, 0);
        E.move([0, 6, 7], [0, 8, 9], [0, 0, 0], [0, -.5, -1], E.ease(u), 52); }
    ],
    [ // 8 hours: life support runs out, the backup starts
      (E, u, s) => { E.only('space'); world(E, E.t, .45); station(E, 320); astro(E, E.t, 'weak', 'tired', .6, .4); blend(E, 'shiver', 'weak', 5, 1.6, 'tired', .6); S.p.tint('pale', .4 + u * .2); noTether(); puffs(E, E.t, 0);
        E.move([-2.8, 1.4, 4.2], [-2.4, 1.2, 3.8], [0, .15, 0], [0, .15, 0], E.ease(u), 50); E.tint = [1, .95, .92]; },
      (E, u, s) => { E.only('space'); world(E, E.t, .55); station(E, 330); astro(E, E.t, 'weak', 'tired', .6, .4); S.p.tint('pale', .6); noTether(); puffs(E, E.t, 0);
        orbit(E, 1.2 + u * .5, 4.8, .9, 0); E.tint = [1, .93, .9]; }
    ],
    [ // without rescue: carbon dioxide builds, the camera pulls away into the dark
      (E, u, s) => { E.only('space'); world(E, E.t, .75); station(E, 600); astro(E, E.t, 'weak', 'sleepy', .3, .5); S.p.face('sleepy', 0); S.p.tint('pale', .8); noTether(); puffs(E, E.t, 0);
        E.move([2.4, 1.2, 4], [2.8, 1.8, 5], [0, .2, 0], [0, .1, 0], E.ease(u), 50); E.tint = [1.02, .86, .84]; },
      (E, u, s) => { E.only('space'); world(E, E.t, .85); station(E, 620); astro(E, E.t, 'weak', 'sleepy', .2, .5); S.p.face('sleepy', 0); S.p.tint('pale', .9); noTether(); puffs(E, E.t, 0);
        E.move([4, 3, 7], [14, 18, 34], [0, 0, 0], [0, -6, -10], E.ease(u), 50); E.tint = [.95, .82, .82]; }
    ]
  ];
  return { setup, beats };
})();
