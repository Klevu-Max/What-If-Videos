/* What if the space station fell out of the sky? (v2 escalation short) */
const SCENE = (() => {
  const S = {};
  let T;
  const frac = x => x - Math.floor(x);
  const RE = 6371; // Earth radius in metres-scale units (1 unit = 1 m for the station, 1 km for the planet)

  /* ================= Earth (from the reference video) ================= */
  function earthTextures(E) {
    const w = 1024, h = 512, hd = new Uint8Array(w * h * 4), cd = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      const lat = (y / (h - 1) - .5) * Math.PI;
      for (let x = 0; x < w; x++) {
        const lon = x / w * 2 * Math.PI, cx = Math.cos(lat) * Math.cos(lon), cy = Math.sin(lat), cz = Math.cos(lat) * Math.sin(lon);
        const e = E.fbm3(cx * 1.6 + 3, cy * 1.6, cz * 1.6, 6) * .5 + .5, d = E.fbm3(cx * 7, cy * 7 + 9, cz * 7, 3) * .5 + .5, c = E.fbm3(cx * 2.6 + 11, cy * 4.5, cz * 2.6, 5) * .5 + .5;
        const i = (y * w + x) * 4;
        hd[i] = Math.round(E.cl(e * 1.15 - .08, 0, 1) * 255); hd[i + 1] = Math.round(d * 255); hd[i + 3] = 255;
        cd[i] = cd[i + 1] = cd[i + 2] = 255; cd[i + 3] = Math.round(E.ss(.52, .7, c + (d - .5) * .25) * 230);
      }
    }
    const mk = d => { const t = new T.DataTexture(d, w, h, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
    return { height: mk(hd), clouds: mk(cd) };
  }
  const VS = `varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vUv=uv;vWN=normalize(mat3(modelMatrix)*normal);vec4 wp=modelMatrix*vec4(position,1.);vWP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const earthFS = `uniform sampler2D hmap;uniform vec3 sunDir;uniform float rep,mark;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vec2 uv=vUv*rep;vec4 tx=texture2D(hmap,uv);float h=tx.r,dt=tx.g;float alat=abs(vUv.y-.5)*2.;bool water=h<(rep>1.5?.64:.56);
      vec3 col=water?mix(vec3(.06,.42,.62),vec3(.01,.07,.24),clamp((.56-h)*5.,0.,1.)):mix(mix(vec3(.16,.38,.13),vec3(.42,.47,.2),dt),vec3(.62,.5,.3),smoothstep(.6,.75,h));
      if(rep<1.5)col=mix(col,vec3(.93,.96,1.),smoothstep(.8,.9,alat+dt*.06));
      vec3 n=normalize(vWN);float ndl=dot(n,sunDir);float lit=smoothstep(-.12,.3,ndl);
      vec3 v=normalize(cameraPosition-vWP);float sp=water?pow(max(dot(reflect(-sunDir,n),v),0.),40.)*.6:0.;
      vec3 c=col*(lit*1.15+.04)+vec3(1.,.95,.85)*sp*lit;
      float city=step(.56,h)*smoothstep(.62,.7,dt)*(1.-lit);c+=vec3(1.,.75,.4)*city*.35;
      float band=smoothstep(.06,.0,abs(vUv.x-.42-(vUv.y-.5)*.55))*smoothstep(.15,.35,vUv.y)*smoothstep(.75,.55,vUv.y);
      c=mix(c,vec3(1.,.2,.1),band*mark*.75);
      gl_FragColor=vec4(c,1.);}`;
  const cloudFS = `uniform sampler2D cmap;uniform vec3 sunDir;uniform float rep;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){float a=texture2D(cmap,vUv*rep).a;float l=smoothstep(-.1,.3,dot(normalize(vWN),sunDir));gl_FragColor=vec4(vec3(.92)*(l+.03),a*(.2+.8*l));}`;
  const atmoFS = `uniform vec3 sunDir;uniform float pw;varying vec3 vWN;varying vec3 vWP;
    void main(){vec3 n=normalize(vWN),v=normalize(cameraPosition-vWP);float f=pow(1.-max(dot(n,v),0.),pw);
      float l=smoothstep(-.35,.4,dot(n,sunDir));gl_FragColor=vec4(vec3(.35,.6,1.)*f*(.3+1.1*l),f*l*.8);}`;
  function makeEarth(E, parent, r, rep, segs) {
    const u = { hmap: { value: S.tex.height }, cmap: { value: S.tex.clouds }, sunDir: { value: new T.Vector3(.3, .7, .6).normalize() }, rep: { value: rep }, mark: { value: 0 }, pw: { value: rep > 1.5 ? 14 : 2.6 } };
    const m = new T.Mesh(new T.SphereGeometry(r, segs, segs / 2), new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: earthFS })); parent.add(m);
    const c = new T.Mesh(new T.SphereGeometry(r * 1.0016, segs, segs / 2), new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: cloudFS, transparent: true, depthWrite: false })); parent.add(c);
    const a = new T.Mesh(new T.SphereGeometry(r * 1.015, segs, segs / 2), new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: atmoFS, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); parent.add(a);
    return { m, c, a, u };
  }
  function stars(E, parent, n, rad) {
    const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = E.rnd() * 2 - 1, a = E.rnd() * 6.283, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * rad, u * rad, Math.sin(a) * s * rad], i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const pts = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false })); parent.add(pts); return pts;
  }

  /* ================= the station ================= */
  function panelTex(E, base, line) { return E.canvasTex(256, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 2; for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }); }
  function makeISS(E, parent) {
    const g = new T.Group(); parent.add(g); const parts = [];
    const white = E.std(0xd9dde2, { roughness: .45, metalness: .3 }), gray = E.std(0x9aa1a8, { roughness: .5, metalness: .5 });
    const add = (m, kind) => { const p = new T.Group(); g.add(p); p.add(m); parts.push({ p, kind, v: new T.Vector3(), r: new T.Vector3() }); return p; };
    // truss
    add(new T.Mesh(new T.BoxGeometry(96, 2.4, 2.4), gray), 'truss');
    // pressurised modules along z
    const mods = [[0, 0, 3, 12], [0, 0, 15, 12], [0, 0, -9, 10], [0, 0, -21, 14], [0, 0, 27, 10], [6, 0, 15, 8], [-6, 0, 15, 8]];
    mods.forEach((q, i) => { const m = new T.Mesh(new T.CylinderGeometry(2.1, 2.1, q[3], 24), white); m.rotation.set(q[0] ? 0 : Math.PI / 2, 0, q[0] ? Math.PI / 2 : 0); m.position.set(q[0], q[1] - 2.6, q[2]); m.castShadow = m.receiveShadow = true; add(m, 'mod'); });
    // radiators
    [-14, 14].forEach(x => { const m = new T.Mesh(new T.BoxGeometry(3, .2, 14), E.std(0xf2f2f2, { roughness: .6 })); m.position.set(x, -1.5, -10); add(m, 'rad'); });
    // 8 solar array wings
    const pm = E.std(0xffffff, { map: panelTex(E, '#c08a2a', '#6b4a14'), roughness: .35, metalness: .5, emissive: 0x2a1a05, emissiveIntensity: .4, side: T.DoubleSide });
    [-40, -30, 30, 40].forEach(x => [-1, 1].forEach(sd => { const m = new T.Mesh(new T.BoxGeometry(11, .15, 33), pm); m.position.set(x, 0, sd * 18.5); m.castShadow = true; add(m, 'panel'); }));
    parts.forEach(q => { q.p0 = q.p.position.clone(); });
    return { g, parts };
  }
  function breakup(E, iss, k, s) { // k: 0..1 how far apart
    iss.parts.forEach((q, i) => {
      const w = q.kind === 'panel' ? E.ss(0, .35, k) : q.kind === 'rad' ? E.ss(.2, .55, k) : E.ss(.45, 1, k);
      const dir = q.kind === 'panel' ? new T.Vector3(-1.4, .25 * Math.sign(q.p.children[0].position.z), .3 * Math.sign(q.p.children[0].position.x)) : new T.Vector3(-1, Math.sin(i * 7) * .5, Math.cos(i * 3) * .5);
      q.p.position.copy(dir.multiplyScalar(w * 90));
      q.p.rotation.set(w * Math.sin(i) * 3, w * Math.cos(i * 2) * 2, w * Math.sin(i * 3) * 3);
    });
  }
  function resetISS(iss) { iss.parts.forEach(q => { q.p.position.set(0, 0, 0); q.p.rotation.set(0, 0, 0); }); }

  /* ================= plasma glow ================= */
  function makeGlow(E, parent, n, col) {
    const g = new T.Group(); parent.add(g); const sp = [];
    for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: S.dot, color: col, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); g.add(s); sp.push({ s, o: new T.Vector3(E.R2(-30, 30), E.R2(-6, 6), E.R2(-30, 30)), k: E.rnd() }); }
    return { g, sp };
  }
  function glowAnim(E, gl, amt, len, t) { // trail streaming toward -x
    gl.sp.forEach((q, i) => { const k = frac(q.k + t * 1.6); q.s.position.set(q.o.x * .4 + 40 - k * len, q.o.y, q.o.z); q.s.scale.setScalar((10 + 16 * (1 - k)) * (.4 + amt * .6)); q.s.material.opacity = amt * (1 - k) * .28; });
  }

  /* ================= groups ================= */
  function buildOrbit(E) {
    const g = E.group('orbit');
    stars(E, g, 4000, 30000);
    S.big = new T.Group(); g.add(S.big); S.big.position.set(0, -(RE + 415), 0);
    S.E1 = makeEarth(E, S.big, RE, 14, 256);
    [S.E1.m, S.E1.c, S.E1.a].forEach(m => { m.rotation.x = Math.PI / 2; m.rotation.y = .7; });
    S.iss = makeISS(E, g);
    S.glow = makeGlow(E, g, 60, 0xff5a1a); S.glow2 = makeGlow(E, g, 30, 0xff9a40);
    // speed streaks of glowing air
    S.streak = new T.InstancedMesh(new T.BoxGeometry(30, .2, .2), new T.MeshBasicMaterial({ color: 0xffb070, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }), 220); g.add(S.streak);
    S.streakB = []; for (let i = 0; i < 220; i++) S.streakB.push([E.R2(-200, 200), E.R2(-60, 60), E.R2(-120, 120), E.R2(.6, 1.4)]);
  }
  function buildGlobe(E) {
    const g = E.group('globe'); stars(E, g, 4000, 5000);
    S.E2 = makeEarth(E, g, 10, 1, 128); S.E2.u.sunDir.value.set(-.5, .25, .83).normalize();
    // spiral path of the decaying orbit + the station marker
    const pts = []; for (let i = 0; i <= 900; i++) { const a = i / 900 * 6.283 * 6, r = 14 - 3.2 * i / 900; pts.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r * .25, Math.sin(a) * r)); }
    S.spiralPts = pts; S.spiral = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xffd060, transparent: true, opacity: .8 })); g.add(S.spiral);
    S.ring = new T.Mesh(new T.TorusGeometry(10.12, .2, 8, 240), new T.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0 })); g.add(S.ring);
    S.dotISS = new T.Sprite(new T.SpriteMaterial({ map: S.dot, color: 0xffffff, transparent: true, depthWrite: false })); S.dotISS.scale.setScalar(1.6); g.add(S.dotISS);
  }
  function spiralTo(k) { const n = Math.max(2, Math.floor(k * 900)); S.spiral.geometry.setDrawRange(0, n); S.dotISS.position.copy(S.spiralPts[n - 1]); }
  const skyFS = `uniform float dusk;uniform vec3 top,hor;varying vec3 vWP;void main(){vec3 d=normalize(vWP);float k=smoothstep(-.05,.5,d.y);vec3 c=mix(hor,top,k);gl_FragColor=vec4(c,1.);}`;
  function buildSky(E) {
    const g = E.group('sky');
    S.skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { dusk: { value: 0 }, top: { value: new T.Color(0x0c1a3a) }, hor: { value: new T.Color(0xe08a5a) } },
      vertexShader: 'varying vec3 vWP;void main(){vWP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: skyFS });
    g.add(new T.Mesh(new T.SphereGeometry(4000, 32, 16), S.skyMat)); stars(E, g, 1500, 3800);
    // red outback ground with low hills and scrub
    const geo = new T.PlaneGeometry(4000, 4000, 200, 200); geo.rotateX(-Math.PI / 2); const pa = geo.attributes.position.array;
    for (let i = 0; i < pa.length; i += 3) pa[i + 1] = E.fbm3(pa[i] * .004, 0, pa[i + 2] * .004, 4) * 30 * E.ss(150, 600, Math.hypot(pa[i], pa[i + 2])) + E.fbm3(pa[i] * .05, 3, pa[i + 2] * .05, 2) * .8;
    geo.computeVertexNormals();
    const dirt = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#a5532c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.fillStyle = E.pick(['#b6643a', '#8f4524', '#c27447', '#9a5a34']); c.fillRect(E.rnd() * w, E.rnd() * h, E.R2(2, 7), E.R2(2, 7)); } });
    dirt.wrapS = dirt.wrapT = T.RepeatWrapping; dirt.repeat.set(160, 160);
    g.add(new T.Mesh(geo, E.std(0xffffff, { map: dirt, roughness: 1 }))); g.children[g.children.length - 1].receiveShadow = true;
    const scrub = [E.std(0x6b7a3a, { roughness: 1 }), E.std(0x56662e, { roughness: 1 })], ico = new T.IcosahedronGeometry(1, 1);
    for (let i = 0; i < 260; i++) { const m = E.mesh(ico, E.pick(scrub), g, E.R2(-200, 200), .4, E.R2(-300, 60)); m.scale.set(E.R2(.8, 2), E.R2(.6, 1.2), E.R2(.8, 2)); }
    // windmill + water tank of a sheep station
    const wm = new T.Group(); wm.position.set(-14, 0, -30); g.add(wm);
    for (let k = 0; k < 4; k++) { const l = E.mesh(new T.CylinderGeometry(.12, .2, 12, 6), E.std(0x777777, { metalness: .6 }), wm, (k % 2 ? 1 : -1) * 1, 6, (k > 1 ? 1 : -1) * 1); l.rotation.set((k > 1 ? -1 : 1) * .08, 0, (k % 2 ? -1 : 1) * .08); }
    S.wheel = new T.Group(); S.wheel.position.set(0, 12, 1.2); wm.add(S.wheel);
    for (let b = 0; b < 12; b++) { const bl = E.mesh(new T.BoxGeometry(.5, 2.4, .05), E.std(0xb0b0b0, { metalness: .6 }), S.wheel); bl.rotation.z = b / 12 * 6.283; bl.position.set(Math.sin(b / 12 * 6.283) * 1.3, Math.cos(b / 12 * 6.283) * 1.3, 0); bl.rotation.z = -b / 12 * 6.283; }
    E.mesh(new T.CylinderGeometry(3, 3, 3.2, 24), E.std(0x9aa4ac, { metalness: .6, roughness: .4 }), g, -6, 1.6, -26);
    // fireballs: glowing heads with trails
    S.fire = [];
    for (let i = 0; i < 36; i++) { const tr = []; for (let k = 0; k < 10; k++) { const s = new T.Sprite(new T.SpriteMaterial({ map: S.dot, color: k ? 0xff7a2a : 0xfff0c0, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); g.add(s); tr.push(s); }
      S.fire.push({ tr, x: E.R2(-500, 500), z: E.R2(-900, -300), d: E.R2(0, .6), sz: E.R2(.6, 1.4) }); }
    // chunks that land + dust
    S.chunks = []; const metal = E.std(0x4a4a4a, { metalness: .6, roughness: .5, emissive: 0xff4a10, emissiveIntensity: .5 });
    for (let i = 0; i < 6; i++) { const m = E.mesh(new T.DodecahedronGeometry(E.R2(1.2, 2.5), 0), metal, g); m.scale.set(1.6, .8, 1); const dust = new T.Sprite(new T.SpriteMaterial({ map: S.dot, color: 0xc98a5a, transparent: true, opacity: 0, depthWrite: false })); g.add(dust);
      S.chunks.push({ m, dust, x: -40 + i * 16 + E.R2(-5, 5), z: -60 - E.R2(0, 80), t0: i * .28 + E.R2(0, .15) }); }
  }
  function fireballs(E, t, k) {
    S.fire.forEach((f, i) => { const u = frac(f.d + t * .18), x = f.x + u * 700 - 350, y = 420 - u * 380, z = f.z;
      f.tr.forEach((s, j) => { s.position.set(x - j * 14, y + j * 7.6, z); const sz = (j ? 20 - j * 1.6 : 14) * f.sz; s.scale.setScalar(sz); s.material.opacity = k * (j ? .55 * (1 - j / 10) : 1); }); });
  }
  function landings(E, s) {
    S.chunks.forEach(c => { const tt = s - c.t0; const fall = E.cl(tt / .5, 0, 1);
      c.m.position.set(c.x - 60 * (1 - fall), E.lp(160, 1, fall), c.z); c.m.rotation.set(tt * 4, tt * 3, 0); c.m.visible = tt > -.5;
      const d = Math.max(0, tt - .5); c.dust.position.set(c.x, 3 + d * 6, c.z); c.dust.scale.setScalar(4 + d * 40); c.dust.material.opacity = d > 0 ? .75 * Math.exp(-d * 1.2) : 0; });
  }

  /* ================= shots ================= */
  function orbitV(E, sun) { E.only('orbit'); S.sun.intensity = .95; E.scene.background = new T.Color(0x000000); S.E1.u.sunDir.value.copy(sun || new T.Vector3(.3, .7, .6).normalize()); }
  function lowerEarth(alt) { S.big.position.y = -(RE + alt); }
  function streaks(E, k) { const m = new T.Matrix4(); S.streakB.forEach((b, i) => { const x = ((b[0] - E.t * 600 * b[3] + 200) % 400 + 400) % 400 - 200; m.makeScale(1 + b[3], 1, 1); m.setPosition(x, b[1], b[2]); S.streak.setMatrixAt(i, m); }); S.streak.instanceMatrix.needsUpdate = true; S.streak.material.opacity = .5 * k; }
  function calm(E) { glowAnim(E, S.glow, 0, 0, E.t); glowAnim(E, S.glow2, 0, 0, E.t); streaks(E, 0); }
  const dusk = () => new T.Vector3(-.85, .25, .2).normalize();

  const beats = [
    [ // hook: the station gliding over Earth, then it starts to sink
      (E, u, s) => { orbitV(E); lowerEarth(415); resetISS(S.iss); calm(E); S.iss.g.rotation.set(0, .2, 0);
        E.move([150, 70, 190], [130, 64, 175], [0, -20, 0], [0, -22, 0], E.ease(u), 50); },
      (E, u, s) => { orbitV(E); lowerEarth(415 - u * 40); resetISS(S.iss); calm(E); S.iss.g.rotation.set(u * .06, .2, u * .05);
        E.move([-170, 40, 160], [-160, 30, 150], [0, -10, 0], [0, -16, 0], E.ease(u), 50); E.tint = [1.05, .95, .95]; }
    ],
    [ // 420 tonnes, a football field long
      (E, u, s) => { orbitV(E); lowerEarth(380); resetISS(S.iss); calm(E); S.iss.g.rotation.set(0, .2, 0);
        E.move([0, 190, 40], [10, 180, 60], [0, 0, 0], [0, 0, 0], E.ease(u), 50); },
      (E, u, s) => { orbitV(E); lowerEarth(380); resetISS(S.iss); calm(E); S.iss.g.rotation.set(0, .2 + u * .2, 0);
        E.move([120, 30, -150], [140, 24, -130], [0, -8, 0], [0, -8, 0], E.ease(u), 50); }
    ],
    [ // decays over 1-2 years
      (E, u, s) => { E.only('globe'); E.scene.background = new T.Color(0x000000); spiralTo(E.lp(.05, .55, u));
        E.move([-10, 30, 62], [-6, 28, 58], [0, -1, 0], [0, -1, 0], E.ease(u), 40); },
      (E, u, s) => { E.only('globe'); E.scene.background = new T.Color(0x000000); spiralTo(E.lp(.55, 1, u));
        E.move([-34, 10, 52], [-30, 6, 54], [0, -1, 0], [0, -1, 0], E.ease(u), 40); }
    ],
    [ // plunging at 28,000 km/h
      (E, u, s) => { orbitV(E, dusk()); lowerEarth(250 - u * 60); resetISS(S.iss); S.iss.g.rotation.set(0, 0, -.05 - u * .1); streaks(E, .2 + u * .3); glowAnim(E, S.glow, u * .3, 60, E.t); glowAnim(E, S.glow2, 0, 0, E.t);
        E.move([160, 50, 150], [150, 40, 140], [0, -10, 0], [0, -14, 0], E.ease(u), 50); E.shake = .2; },
      (E, u, s) => { orbitV(E, dusk()); lowerEarth(190 - u * 60); resetISS(S.iss); S.iss.g.rotation.set(0, 0, -.15 - u * .1); streaks(E, .6); glowAnim(E, S.glow, .35 + u * .2, 100, E.t); glowAnim(E, S.glow2, .2, 50, E.t);
        E.move([-80, 26, 190], [-60, 22, 180], [0, 0, 0], [-10, 0, 0], E.ease(u), 50); E.shake = .35; E.tint = [1.05, .97, .92]; },
      (E, u, s) => { orbitV(E, dusk()); lowerEarth(130 - u * 30); resetISS(S.iss); S.iss.g.rotation.set(.1, 0, -.25 - u * .1); streaks(E, .9); glowAnim(E, S.glow, .6, 150, E.t); glowAnim(E, S.glow2, .4, 80, E.t);
        E.move([200, -10, 90], [190, -6, 80], [0, 0, 0], [0, 0, 0], E.ease(u), 50); E.shake = .5; E.tint = [1.08, .96, .9]; }
    ],
    [ // breakup below 100 km
      (E, u, s) => { orbitV(E, dusk()); lowerEarth(100); breakup(E, S.iss, u * .45, s); streaks(E, 1); glowAnim(E, S.glow, .8, 200, E.t); glowAnim(E, S.glow2, .6, 110, E.t);
        E.move([150, 50, 170], [140, 46, 160], [-20, 0, 0], [-30, 0, 0], E.ease(u), 52); E.shake = .7; E.tint = [1.1, .95, .88]; },
      (E, u, s) => { orbitV(E, dusk()); lowerEarth(90); breakup(E, S.iss, .45 + u * .55, s); streaks(E, 1); glowAnim(E, S.glow, 1, 260, E.t); glowAnim(E, S.glow2, .8, 140, E.t);
        E.move([-60, 90, 260], [-80, 100, 270], [-40, 0, 0], [-60, 0, 0], E.ease(u), 52); E.shake = .9; E.tint = [1.12, .94, .85]; E.flash = .3 * Math.exp(-s * 6); }
    ],
    [ // ~80 tonnes survive: fireballs across the sky
      (E, u, s) => { E.only('sky'); E.scene.background = null; S.sun.intensity = .4; fireballs(E, E.t, 1); landings(E, -9); S.wheel.rotation.z = E.t;
        E.move([20, 3, 40], [18, 3.5, 36], [0, 90, -400], [0, 100, -400], E.ease(u), 54); E.tint = [1.04, .97, .95]; },
      (E, u, s) => { E.only('sky'); E.scene.background = null; S.sun.intensity = .4; fireballs(E, E.t, 1); landings(E, -9); S.wheel.rotation.z = E.t;
        E.move([-30, 14, 30], [-26, 16, 26], [-14, 40, -200], [-10, 44, -200], E.ease(u), 54); E.tint = [1.05, .96, .94]; E.shake = .15; }
    ],
    [ // could land anywhere, like Skylab
      (E, u, s) => { E.only('sky'); E.scene.background = null; S.sun.intensity = .4; fireballs(E, E.t, .8); landings(E, s * 1.2); S.wheel.rotation.z = E.t;
        E.move([30, 10, 50], [26, 11, 44], [-2, 6, -80], [-2, 7, -80], E.ease(u), 54); E.shake = .25 + .6 * Math.exp(-((s * 1.2) % .3) * 8); E.tint = [1.06, .96, .92]; },
      (E, u, s) => { E.only('globe'); E.scene.background = new T.Color(0x000000); spiralTo(0); S.dotISS.visible = false; S.spiral.visible = false; const vd = new T.Vector3(-26, 22, 56).normalize(), nn = new T.Vector3().crossVectors(vd, new T.Vector3(.5, 1, .2).normalize()).normalize(); S.ring.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), nn); S.ring.material.opacity = E.ss(0, .4, u) * .9;
        E.move([-26, 22, 56], [-30, 16, 50], [0, -1, 0], [0, -1, 0], E.ease(u), 40); E.tint = [1.04, .98, .96]; }
    ]
  ];

  function setup(E) {
    T = E.THREE;
    E.scene.add(new T.HemisphereLight(0xd6e8ff, 0x4a3b2a, .5));
    S.sun = new T.DirectionalLight(0xfff0d8, .95); S.sun.position.set(80, 150, 100); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -120, right: 120, top: 120, bottom: -120, far: 500 }); S.sun.shadow.camera.updateProjectionMatrix(); S.sun.shadow.bias = -.0006;
    E.scene.add(S.sun); E.scene.add(S.sun.target);
    S.dot = E.canvasTex(64, 64, (g, w, h) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
    S.tex = earthTextures(E);
    buildOrbit(E); buildGlobe(E); buildSky(E);
  }
  return { setup, beats };
})();
