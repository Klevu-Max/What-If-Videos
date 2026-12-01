/* What if you floated up into the sky and never stopped? (v2 escalation short) */
const SCENE = (() => {
  const S = {};
  let T;
  const frac = x => x - Math.floor(x);

  /* ================= sky that darkens with altitude ================= */
  const skyFS = `uniform float alt;uniform vec3 sunD;varying vec3 vWP;
    void main(){vec3 d=normalize(vWP);float k=smoothstep(-.15,.55,d.y);
      vec3 top=mix(vec3(.17,.45,.86),vec3(.0,.005,.03),alt),hor=mix(vec3(.66,.8,.95),vec3(.12,.32,.68),alt*.9);
      vec3 c=mix(hor,top,k);float band=exp(-pow((d.y+.05)/.08,2.))*alt;c+=vec3(.25,.45,.9)*band*.6;
      float s=pow(max(dot(d,sunD),0.),300.);c+=vec3(1.,.95,.85)*s*1.5;gl_FragColor=vec4(c,1.);}`;
  function makeSky(E, parent) {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { alt: { value: 0 }, sunD: { value: new T.Vector3(-.5, .45, -.75).normalize() } },
      vertexShader: 'varying vec3 vWP;void main(){vWP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: skyFS });
    parent.add(new T.Mesh(new T.SphereGeometry(5000, 32, 16), m)); return m;
  }

  /* ================= the floater with balloons ================= */
  function makeFloater(E, parent) {
    const f = new T.Group(); parent.add(f);
    S.jacket = E.std(0xe0452b, { roughness: .6 }); S.pants = E.std(0x2d3e66, { roughness: .8 }); S.skin = E.std(0xe0ac69, { roughness: .6 });
    const body = new T.Group(); f.add(body); S.body = body;
    E.mesh(new T.RoundedBoxGeometry(.8, 1, .5, 3, .2), S.jacket, body, 0, 1.4, 0);
    S.head = E.mesh(new T.SphereGeometry(.32, 24, 18), S.skin, body, 0, 2.15, 0);
    E.mesh(new T.SphereGeometry(.33, 24, 12, 0, 6.283, 0, 1.2), E.std(0x3b2a1e, { roughness: .9 }), body, 0, 2.2, -.02);
    S.eyes = [-.11, .11].map(x => E.mesh(new T.SphereGeometry(.045, 10, 8), E.std(0x111111), body, x, 2.2, .29));
    S.mouth = E.mesh(new T.TorusGeometry(.06, .015, 6, 16, Math.PI), E.std(0x7a2a1a), body, 0, 2.03, .3); S.mouth.rotation.z = Math.PI;
    E.mesh(new T.TorusGeometry(.26, .08, 8, 20), E.std(0xf9c80e), body, 0, 1.88, 0).rotation.x = Math.PI / 2;
    [-.2, .2].forEach((x, i) => { const l = E.mesh(new T.CylinderGeometry(.13, .12, .9, 12), S.pants, body, x, .5, 0); l.rotation.z = i ? -.12 : .12; E.mesh(new T.RoundedBoxGeometry(.25, .18, .4, 2, .07), E.std(0x222222), body, x * 1.3, .05, .06); });
    const armL = new T.Group(); armL.position.set(-.5, 1.8, 0); body.add(armL); E.mesh(new T.CylinderGeometry(.12, .11, .8, 12), S.jacket, armL, 0, -.4, 0); armL.rotation.z = -.35; S.armL = armL;
    const armR = new T.Group(); armR.position.set(.5, 1.8, 0); body.add(armR); E.mesh(new T.CylinderGeometry(.12, .11, .8, 12), S.jacket, armR, 0, .4, 0); armR.rotation.z = -.15; S.handY = 2.6;
    E.mesh(new T.SphereGeometry(.12, 10, 8), S.skin, armR, 0, .82, 0);
    // balloons
    S.balloons = []; const cols = [0xff3b30, 0xffcc00, 0x34c759, 0x007aff, 0xaf52de, 0xff9500, 0xff2d55, 0x5ac8fa];
    const bg = new T.SphereGeometry(.55, 24, 18); const sm = new T.LineBasicMaterial({ color: 0xeeeeee });
    for (let i = 0; i < 26; i++) {
      const a = E.rnd() * 6.283, r = Math.sqrt(E.rnd()) * 1.6, y = 5.2 + E.R2(-.8, 1.4);
      const b = E.mesh(bg, E.std(E.pick(cols), { roughness: .25, metalness: .05 }), f, Math.cos(a) * r + .55, y, Math.sin(a) * r); b.scale.set(1, 1.18, 1);
      const sg = new T.BufferGeometry().setFromPoints([new T.Vector3(.62, 2.65, 0), new T.Vector3(b.position.x, y - .62, b.position.z)]);
      const st = new T.Line(sg, sm); f.add(st);
      S.balloons.push({ b, base: b.position.clone(), ph: E.rnd() * 6.283, st });
    }
    // dizzy stars
    S.dizzy = new T.Group(); body.add(S.dizzy); S.dizzy.position.y = 2.65;
    for (let i = 0; i < 5; i++) { const s = E.mesh(new T.OctahedronGeometry(.09, 0), new T.MeshBasicMaterial({ color: 0xffe14d }), S.dizzy, Math.cos(i * 1.256) * .45, 0, Math.sin(i * 1.256) * .45); s.scale.y = .5; }
    // fizz bubbles at eyes and mouth
    S.fizz = []; const fm = new T.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: .85 });
    for (let i = 0; i < 40; i++) { const m = E.mesh(new T.SphereGeometry(.018, 8, 6), fm, body); S.fizz.push({ m, src: i % 3, ph: E.rnd(), dx: E.R2(-.05, .05) }); }
    // breath puffs
    S.breath = []; const bm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, depthWrite: false });
    for (let i = 0; i < 8; i++) { const m = E.mesh(new T.SphereGeometry(.08, 10, 8), bm.clone(), body); S.breath.push({ m, ph: i / 8 }); }
    return f;
  }
  function animFloater(E, o) { // o: {dizzy, fizz, frost, breath}
    const t = E.t;
    S.balloons.forEach(q => { q.b.position.set(q.base.x + Math.sin(t * 1.3 + q.ph) * .08, q.base.y + Math.sin(t * 1.7 + q.ph) * .1, q.base.z + Math.cos(t * 1.1 + q.ph) * .08); });
    S.body.rotation.set(Math.sin(t * .9) * .04, Math.sin(t * .4) * .3, Math.sin(t * 1.1) * .05 + (o.dizzy ? Math.sin(t * 3) * .12 : 0));
    S.armL.rotation.z = -.35 + Math.sin(t * 2) * .1;
    S.dizzy.visible = !!o.dizzy; S.dizzy.rotation.y = t * 4;
    S.fizz.forEach(f => { const on = o.fizz || 0; f.m.visible = on > 0; if (!on) return; const k = frac(f.ph + t * 1.6);
      const src = f.src === 2 ? [0, 2.03, .31] : [f.src ? .11 : -.11, 2.2, .31]; f.m.position.set(src[0] + f.dx * k * 3, src[1] + k * .25 * on, src[2] + k * .12); f.m.scale.setScalar(((1 - k) * on * 1.5 + .2) * .6); });
    S.breath.forEach(b => { const k = frac(b.ph + t * .5); b.m.visible = !!o.breath; b.m.position.set(0, 2.05 + k * .2, .35 + k * .7); b.m.scale.setScalar(.5 + k * 2); b.m.material.opacity = .3 * (1 - k); });
    const fr = o.frost || 0;
    S.jacket.color.set(0xe0452b).lerp(new T.Color(0xdfe9f2), fr * .5); S.pants.color.set(0x2d3e66).lerp(new T.Color(0xcfdbe6), fr * .4);
    S.skin.color.set(0xe0ac69).lerp(new T.Color(0xb7c4d8), fr * .45);
  }

  /* ================= LOW: park and town ================= */
  function buildLow(E) {
    const g = E.group('low');
    S.lowSky = makeSky(E, g);
    const grass = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5c8f3c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = E.pick(['#6ea248', '#4f7f33', '#7aa852', '#56883a']); c.fillRect(E.rnd() * w, E.rnd() * h, 3 + E.rnd() * 6, 3 + E.rnd() * 6); } });
    grass.wrapS = grass.wrapT = T.RepeatWrapping; grass.repeat.set(200, 200);
    E.mesh(new T.PlaneGeometry(6000, 6000), E.std(0xffffff, { map: grass, roughness: .95 }), g).rotation.x = -Math.PI / 2;
    // paths, houses, trees, people looking up
    const path = E.mesh(new T.PlaneGeometry(4, 400), E.std(0xcdbb98, { roughness: .9 }), g, 0, .03, 0); path.rotation.x = -Math.PI / 2;
    const roofs = [0xb5452f, 0x6b4a3a, 0x3d5a80, 0x8e3b2f], walls = [0xf1e3c8, 0xd9c7a7, 0xe8e2d6, 0xc9b79c];
    for (let i = 0; i < 260; i++) {
      const a = E.rnd() * 6.283, r = E.R2(40, 700), x = Math.cos(a) * r, z = Math.sin(a) * r, s = E.R2(.9, 1.4);
      const hs = new T.Group(); hs.position.set(x, 0, z); hs.rotation.y = E.rnd() * 6.283; hs.scale.setScalar(s); g.add(hs);
      E.mesh(new T.RoundedBoxGeometry(8, 5, 7, 2, .3), E.std(E.pick(walls), { roughness: .8 }), hs, 0, 2.5, 0);
      const roof = E.mesh(new T.ConeGeometry(6.4, 3.4, 4), E.std(E.pick(roofs), { roughness: .7 }), hs, 0, 6.7, 0); roof.rotation.y = .785;
    }
    const leaf = [E.std(0x3f8a3a, { roughness: .8 }), E.std(0x4f9a3f, { roughness: .8 })], ico = new T.IcosahedronGeometry(1, 2), bark = E.std(0x6b4a2f);
    for (let i = 0; i < 400; i++) {
      const a = E.rnd() * 6.283, r = E.R2(8, 600); const t = new T.Group(); t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.add(t);
      E.mesh(new T.CylinderGeometry(.25, .35, 3, 8), bark, t, 0, 1.5, 0); for (let k = 0; k < 3; k++) E.mesh(ico, E.pick(leaf), t, E.R2(-.6, .6), 3.6 + k * .7, E.R2(-.6, .6)).scale.setScalar(E.R2(1.4, 2));
    }
    const shirts = [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0x9b59b6], skin = [0xf1c27d, 0xc68642, 0x8d5524, 0xffdbac];
    for (let i = 0; i < 14; i++) {
      const p = new T.Group(), a = E.rnd() * 6.283, r = E.R2(4, 12); p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.add(p);
      const sm = E.std(E.pick(shirts)); E.mesh(new T.CylinderGeometry(.3, .3, .9, 12), sm, p, 0, 1.2, 0); E.mesh(new T.SphereGeometry(.3, 12, 8), sm, p, 0, 1.65, 0);
      E.mesh(new T.CylinderGeometry(.12, .12, .8, 8), E.std(0x2c3e50), p, -.12, .4, 0); E.mesh(new T.CylinderGeometry(.12, .12, .8, 8), E.std(0x2c3e50), p, .12, .4, 0);
      E.mesh(new T.SphereGeometry(.28, 14, 10), E.std(E.pick(skin)), p, 0, 2.1, 0); p.lookAt(0, 30, 0); p.rotation.x = 0; p.rotation.z = 0;
    }
    S.lowF = new T.Group(); g.add(S.lowF);
  }

  /* ================= HIGH: curved Earth below ================= */
  function earthTextures(E) {
    const w = 1024, h = 512, hd = new Uint8Array(w * h * 4), cd = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) { const lat = (y / (h - 1) - .5) * Math.PI; for (let x = 0; x < w; x++) {
      const lon = x / w * 2 * Math.PI, cx = Math.cos(lat) * Math.cos(lon), cy = Math.sin(lat), cz = Math.cos(lat) * Math.sin(lon);
      const e = E.fbm3(cx * 1.6 + 3, cy * 1.6, cz * 1.6, 6) * .5 + .5, d = E.fbm3(cx * 7, cy * 7 + 9, cz * 7, 3) * .5 + .5, c = E.fbm3(cx * 5 + 11, cy * 7, cz * 5, 5) * .5 + .5;
      const i = (y * w + x) * 4; hd[i] = Math.round(E.cl(e * 1.15 - .08, 0, 1) * 255); hd[i + 1] = Math.round(d * 255); hd[i + 3] = 255;
      cd[i] = cd[i + 1] = cd[i + 2] = 255; cd[i + 3] = Math.round(E.ss(.5, .68, c + (d - .5) * .3) * 235); } }
    const mk = d => { const t = new T.DataTexture(d, w, h, T.RGBAFormat); t.wrapS = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
    return { height: mk(hd), clouds: mk(cd) };
  }
  const eVS = `varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;void main(){vUv=uv;vWN=normalize(mat3(modelMatrix)*normal);vec4 wp=modelMatrix*vec4(position,1.);vWP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const eFS = `uniform sampler2D hmap;uniform vec3 sunDir;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vec4 tx=texture2D(hmap,vUv);float h=tx.r,dt=tx.g;vec3 land=mix(vec3(.18,.4,.15),vec3(.45,.48,.22),dt);land=mix(land,vec3(.62,.52,.34),smoothstep(.6,.75,h));
      vec3 col=h<.56?mix(vec3(.07,.4,.6),vec3(.02,.1,.3),clamp((.56-h)*5.,0.,1.)):land;
      vec3 n=normalize(vWN);float l=smoothstep(-.1,.4,dot(n,sunDir));vec3 v=normalize(cameraPosition-vWP);
      float haze=pow(1.-max(dot(n,v),0.),4.);col=mix(col,vec3(.5,.65,.88),haze*.55);gl_FragColor=vec4(col*(l*1.1+.04),1.);}`;
  const cFS = `uniform sampler2D cmap;uniform vec3 sunDir;varying vec2 vUv;varying vec3 vWN;void main(){float a=texture2D(cmap,vUv).a;float l=smoothstep(-.1,.3,dot(normalize(vWN),sunDir));gl_FragColor=vec4(vec3(l*.92+.05),a*.7);}`;
  const aFS = `uniform vec3 sunDir;varying vec3 vWN;varying vec3 vWP;void main(){vec3 n=normalize(vWN),v=normalize(cameraPosition-vWP);float f=pow(1.-max(dot(n,v),0.),3.);
      float l=smoothstep(-.3,.4,dot(n,sunDir));gl_FragColor=vec4(vec3(.35,.6,1.)*f*(.3+1.3*l),f*l);}`;
  const PR = 600;
  function buildHigh(E) {
    const g = E.group('high');
    S.highSky = makeSky(E, g);
    const tex = earthTextures(E), sd = new T.Vector3(-.5, .6, -.6).normalize();
    S.planet = new T.Group(); g.add(S.planet);
    const em = new T.ShaderMaterial({ uniforms: { hmap: { value: tex.height }, sunDir: { value: sd } }, vertexShader: eVS, fragmentShader: eFS });
    S.planet.add(new T.Mesh(new T.SphereGeometry(PR, 192, 128), em));
    S.planet.add(new T.Mesh(new T.SphereGeometry(PR * 1.004, 160, 100), new T.ShaderMaterial({ uniforms: { cmap: { value: tex.clouds }, sunDir: { value: sd } }, vertexShader: eVS, fragmentShader: cFS, transparent: true, depthWrite: false })));
    // the summit of a giant mountain for the death-zone beat
    const mg = new T.ConeGeometry(30, 70, 9, 8); const mp = mg.attributes.position;
    for (let i = 0; i < mp.count; i++) { const y = mp.getY(i); const n = E.fbm3(mp.getX(i) * .08, y * .08, mp.getZ(i) * .08, 3) * 4; mp.setX(i, mp.getX(i) + n); mp.setZ(i, mp.getZ(i) + n); }
    mg.computeVertexNormals();
    const cols = new Float32Array(mp.count * 3); for (let i = 0; i < mp.count; i++) { const y = mp.getY(i); const sn = y > 10 ? 1 : 0; cols.set(sn ? [.95, .97, 1] : [.42, .38, .36], i * 3); }
    mg.setAttribute('color', new T.BufferAttribute(cols, 3));
    S.peak = new T.Mesh(mg, new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, flatShading: true })); g.add(S.peak);
    // stars
    const n = 3000, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = E.rnd() * .9 + .1, a = E.rnd() * 6.283, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * 4000, u * 4000, Math.sin(a) * s * 4000], i * 3); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(p, 3));
    S.stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0 })); g.add(S.stars);
    // jetliner
    S.jet = new T.Group(); g.add(S.jet);
    const white = E.std(0xf4f6f8, { roughness: .35, metalness: .2 });
    const fus = E.mesh(new T.CylinderGeometry(2.2, 2.2, 26, 16), white, S.jet); fus.rotation.z = Math.PI / 2;
    E.mesh(new T.SphereGeometry(2.2, 16, 12), white, S.jet, 13, 0, 0).scale.x = 1.5; E.mesh(new T.SphereGeometry(2.2, 16, 12), white, S.jet, -13, 0, 0).scale.x = 1.8;
    E.mesh(new T.BoxGeometry(6, .5, 36), white, S.jet, 1, -.8, 0).rotation.y = .3;
    E.mesh(new T.BoxGeometry(5, 8, .5), E.std(0x007aff), S.jet, -14, 4, 0); E.mesh(new T.BoxGeometry(3.5, .4, 13), white, S.jet, -14, .6, 0);
    for (let i = 0; i < 9; i++) E.mesh(new T.SphereGeometry(.35, 8, 6), E.std(0x1a2533, { metalness: .6, roughness: .1 }), S.jet, 9 - i * 2.2, .7, 2.05);
    // cup of water that boils
    S.cup = new T.Group(); g.add(S.cup);
    E.mesh(new T.CylinderGeometry(.35, .28, .8, 32, 1, true), new T.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: .35, roughness: .05, side: T.DoubleSide }), S.cup, 0, .4, 0);
    E.mesh(new T.CylinderGeometry(.28, .28, .04, 32), E.std(0xcfe8ff, { transparent: true, opacity: .5 }), S.cup, 0, .02, 0);
    S.water = E.mesh(new T.CylinderGeometry(.33, .28, .6, 32), new T.MeshStandardMaterial({ color: 0x5ab0f0, transparent: true, opacity: .7, roughness: .1 }), S.cup, 0, .32, 0);
    S.bub = []; const bmat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 });
    for (let i = 0; i < 70; i++) { const m = E.mesh(new T.SphereGeometry(.03, 8, 6), bmat, S.cup); S.bub.push({ m, x: E.R2(-.22, .22), z: E.R2(-.22, .22), ph: E.rnd(), s: E.R2(.6, 1.6) }); }
    S.highF = new T.Group(); g.add(S.highF);
  }
  // altitude in km -> world: floater at origin, planet surface at y = -hv
  function setAlt(E, km) {
    const hv = km * 1.6; S.planet.position.set(0, -PR - hv, 0);
    const a = E.ss(3, 22, km); S.highSky.uniforms.alt.value = a; S.stars.material.opacity = E.ss(14, 22, km);
    S.peak.position.set(-40, -hv + 35 - 0.5, -55);
    S.peak.visible = km < 11 && km > 6;
  }
  function boil(E, k) {
    S.bub.forEach(b => { const y = frac(b.ph + E.t * b.s * 1.2); b.m.visible = k > 0; b.m.position.set(b.x + Math.sin(E.t * 9 + b.ph * 9) * .02, .05 + y * .62 + (y > .95 ? .1 : 0), b.z); b.m.scale.setScalar((.5 + y) * k); });
    S.water.scale.y = 1 + Math.sin(E.t * 20) * .02 * k;
  }

  /* ================= SHOTS ================= */
  let floater;
  function grade(E, sat, vig) { E.grade.uniforms.uSat.value = sat == null ? 1.12 : sat; E.grade.uniforms.uVig.value = vig == null ? .42 : vig; }
  function low(E, y) { E.only('low'); grade(E); floater.parent !== S.lowF && S.lowF.add(floater); floater.position.set(0, y, 0); animFloater(E, {}); }
  function high(E, km, o) { E.only('high'); grade(E); floater.parent !== S.highF && S.highF.add(floater); floater.position.set(0, 0, 0); setAlt(E, km); animFloater(E, o || {}); S.jet.visible = false; S.cup.visible = false; }
  const B = i => TL.beats[i];
  const beats = [
    [ // hook: lift off from the park
      (E, u) => { low(E, .2 + E.ease(u) * 6); E.move([3, 1.6, 9], [2.5, 1.5, 8], [0, 3, 0], [0, 6, 0], E.ease(u), 55); },
      (E, u) => { low(E, 8 + u * 60); const y = 8 + u * 60; E.look(6, y + 9, 9, 0, y + 1.5, 0, 55); }
    ],
    [ // 13 min, 4 km: goofy
      (E, u) => { high(E, 3.6 + u * .4, { dizzy: true }); E.move([4, 3.5, 7.5], [3.2, 3, 6.5], [0, 2.5, 0], [0, 2.5, 0], E.ease(u), 55); },
      (E, u) => { high(E, 4, { dizzy: true }); E.move([-1.5, 2.6, 2.4], [-1.2, 2.4, 2.0], [0, 2.2, 0], [0, 2.2, 0], E.ease(u), 50); },
      (E, u) => { high(E, 4.2, { dizzy: true }); E.move([7, 12, 9], [6, 10, 8], [0, 0, 0], [0, -1, 0], E.ease(u), 60); }
    ],
    [ // 18 min, 5.5 km: vision greys out
      (E, u) => { high(E, 5.5, { dizzy: true }); grade(E, 1 - u * .6, .42 + u * .5); E.move([3, 2.6, 5.5], [2.5, 2.4, 4.8], [0, 2.2, 0], [0, 2.2, 0], E.ease(u), 50); },
      (E, u) => { high(E, 5.6, { breath: true }); grade(E, .4, .95); E.move([.3, 2.5, 2.2], [.2, 2.45, 1.9], [0, 2.0, 0], [0, 2.0, 0], E.ease(u), 50); }
    ],
    [ // 27 min, 8,000 m: death zone beside Everest-like summit
      (E, u) => { high(E, 8, { breath: true, frost: .3 }); E.move([20, 8, 30], [16, 6, 26], [-20, 0, -30], [-18, 1, -28], E.ease(u), 55); },
      (E, u) => { high(E, 8.1, { breath: true, frost: .4 }); E.move([5, 3.5, 6], [4.4, 3.4, 5.4], [0, 2, 0], [0, 2.2, 0], E.ease(u), 50); }
    ],
    [ // 41 min, 12 km: jet passes, 15-20 s
      (E, u) => { high(E, 12, { breath: true, frost: .55 }); S.jet.visible = true; S.jet.position.set(-60 + u * 90, -2, -30); S.jet.rotation.y = 0;
        E.move([10, 4, 16], [9, 4, 15], [0, 1, -10], [4, 1, -12], E.ease(u), 55); },
      (E, u) => { high(E, 12.1, { breath: true, frost: .6 }); grade(E, .8, .7); E.move([2.6, 2.4, 3.6], [2.2, 2.3, 3.1], [0, 2.2, 0], [0, 2.2, 0], E.ease(u), 50); E.shake = .05; }
    ],
    [ // 1 hour, 19 km: water boils at body temperature
      (E, u) => { high(E, 19, { frost: .75 }); E.move([6, 6, 12], [4, 5, 10], [0, 1, 0], [0, 0, 0], E.ease(u), 55); },
      (E, u) => { high(E, 19.2, { frost: .75 }); S.cup.visible = true; S.cup.position.set(.9, 1.8, 1.4); boil(E, E.ss(0, .3, u) + .2);
        E.move([2.4, 2.9, 3.9], [2.2, 2.8, 3.6], [.9, 2.1, 1.4], [.9, 2.15, 1.4], E.ease(u), 40); }
    ],
    [ // seconds later: saliva and tears fizz
      (E, u) => { high(E, 19.5, { frost: .8, fizz: E.ss(0, .4, u) }); grade(E, .9, .6); E.move([.5, 2.35, 2.0], [.35, 2.3, 1.7], [0, 2.12, 0], [0, 2.12, 0], E.ease(u), 45); E.shake = .04; },
      (E, u) => { high(E, 20, { frost: .85, fizz: 1 }); grade(E, .8, .7); E.move([3, 5, 9], [5, 9, 14], [0, 1.5, 0], [0, -2, 0], E.ease(u), 55); }
    ]
  ];

  function setup(E) {
    T = E.THREE;
    const hemi = new T.HemisphereLight(0xd6e8ff, 0x4a3b2a, .5); E.scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff0d8, .95); sun.position.set(-50, 90, 60); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, far: 400 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006;
    E.scene.add(sun); E.scene.add(sun.target);
    buildLow(E); buildHigh(E);
    floater = makeFloater(E, S.lowF);
  }
  return { setup, beats };
})();
