/* What if Earth suddenly stopped spinning? (v2 escalation short) */
const SCENE = (() => {
  const S = {};
  let T;

  /* ================= SPACE: Earth, clouds, atmosphere, Sun, stars ================= */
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
  const earthVS = `varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vUv=uv;vWN=normalize(mat3(modelMatrix)*normal);vec4 wp=modelMatrix*vec4(position,1.);vWP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const earthFS = `uniform sampler2D hmap;uniform vec3 sunDir;uniform float drain,heat;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vec4 tx=texture2D(hmap,vUv);float h=tx.r,dt=tx.g;float alat=abs(vUv.y-.5)*2.;
      float sea=.56;float seaL=sea+drain*(alat-.42)*.75;
      vec3 land=mix(vec3(.16,.38,.13),vec3(.42,.47,.2),dt);land=mix(land,vec3(.62,.5,.3),smoothstep(.6,.75,h));
      land=mix(land,vec3(.78,.66,.42),smoothstep(.35,.0,alat)*smoothstep(.45,.75,dt)*.8);
      vec3 col;bool water=h<seaL;
      if(water){float d=clamp((seaL-h)*5.,0.,1.);col=mix(vec3(.06,.42,.62),vec3(.01,.07,.24),d);}
      else if(h<sea && drain>0.){col=mix(vec3(.55,.47,.36),vec3(.38,.33,.28),dt)*(.8+.4*h);}else col=land;
      col=mix(col,vec3(.93,.96,1.),smoothstep(.8,.9,alat+dt*.06));
      vec3 n=normalize(vWN);float ndl=dot(n,sunDir);float lit=smoothstep(-.08,.35,ndl);
      vec3 hot=mix(col,vec3(.9,.42,.12),heat*.75*smoothstep(0.,.5,ndl));
      vec3 cold=mix(col,vec3(.72,.84,1.),heat*.9);col=ndl>0.?hot:cold;
      vec3 v=normalize(cameraPosition-vWP);float sp=water?pow(max(dot(reflect(-sunDir,n),v),0.),60.)*.9:0.;
      vec3 c=col*(lit*1.2+.035)+vec3(1.,.95,.85)*sp*lit;c+=vec3(.35,.55,.95)*heat*.28*(1.-lit);
      c+=vec3(1.,.5,.15)*heat*.25*smoothstep(.2,.9,ndl);
      gl_FragColor=vec4(c,1.);}`;
  const cloudFS = `uniform sampler2D cmap;uniform vec3 sunDir;uniform float off,fadeA;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){float a=texture2D(cmap,vUv+vec2(off,0.)).a*fadeA;float l=smoothstep(-.1,.3,dot(normalize(vWN),sunDir));
      gl_FragColor=vec4(vec3(1.)*(l*1.1+.03),a*(.25+.75*l));}`;
  const atmoFS = `uniform vec3 sunDir;uniform vec3 tint;varying vec3 vWN;varying vec3 vWP;
    void main(){vec3 n=normalize(vWN),v=normalize(cameraPosition-vWP);float f=pow(1.-max(dot(n,v),0.),2.6);
      float l=smoothstep(-.35,.4,dot(n,sunDir));gl_FragColor=vec4(tint*f*(.25+1.4*l),f*l);}`;

  function makeEarth(E, parent, r) {
    const geo = new T.SphereGeometry(r, 128, 96);
    const mat = new T.ShaderMaterial({ uniforms: { hmap: { value: S.tex.height }, sunDir: { value: new T.Vector3(1, 0, 0) }, drain: { value: 0 }, heat: { value: 0 } }, vertexShader: earthVS, fragmentShader: earthFS });
    const spin = new T.Group(); parent.add(spin);
    const earth = new T.Mesh(geo, mat); spin.add(earth);
    const cmat = new T.ShaderMaterial({ uniforms: { cmap: { value: S.tex.clouds }, sunDir: mat.uniforms.sunDir, off: { value: 0 }, fadeA: { value: 1 } }, vertexShader: earthVS, fragmentShader: cloudFS, transparent: true, depthWrite: false });
    const clouds = new T.Mesh(new T.SphereGeometry(r * 1.012, 96, 64), cmat); parent.add(clouds);
    const amat = new T.ShaderMaterial({ uniforms: { sunDir: mat.uniforms.sunDir, tint: { value: new T.Vector3(.35, .6, 1) } }, vertexShader: earthVS, fragmentShader: atmoFS, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    const atmo = new T.Mesh(new T.SphereGeometry(r * 1.045, 96, 64), amat); parent.add(atmo);
    return { spin, earth, mat, clouds, cmat, atmo, amat };
  }
  function stars(E, parent, n, rad) {
    const p = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = E.rnd() * 2 - 1, a = E.rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      p.set([Math.cos(a) * s * rad, u * rad, Math.sin(a) * s * rad], i * 3);
      const b = .4 + E.rnd() * .6, w = E.rnd(); c.set([b * (w < .2 ? .8 : 1), b * .95, b * (w > .8 ? .8 : 1)], i * 3);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
    parent.add(new T.Points(g, new T.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true })));
  }
  function buildSpace(E) {
    const sp = E.group('space');
    S.tex = earthTextures(E);
    S.E1 = makeEarth(E, sp, 10);
    S.E1.spin.rotation.z = .41;
    stars(E, sp, 5000, 4000);
    S.sunPos = new T.Vector3(-500, 150, 800);
    const sun = new T.Mesh(new T.SphereGeometry(28, 48, 32), new T.MeshBasicMaterial({ color: 0xfff3d6 })); sun.position.copy(S.sunPos); sp.add(sun);
    const glow = new T.Mesh(new T.SphereGeometry(60, 32, 24), new T.MeshBasicMaterial({ color: 0xffb860, transparent: true, opacity: .18, depthWrite: false })); glow.position.copy(S.sunPos); sp.add(glow);
    S.E1.mat.uniforms.sunDir.value.copy(S.sunPos).normalize();
    // orbit view: Sun in the middle, small Earth going around it
    const ob = E.group('orbit');
    stars(E, ob, 4000, 4000);
    const sun2 = new T.Mesh(new T.SphereGeometry(9, 48, 32), new T.MeshBasicMaterial({ color: 0xfff1cf })); ob.add(sun2);
    const g2 = new T.Mesh(new T.SphereGeometry(16, 32, 24), new T.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .2, depthWrite: false })); ob.add(g2);
    const ring = new T.Mesh(new T.TorusGeometry(60, .22, 8, 256), new T.MeshBasicMaterial({ color: 0x9fc0ff, transparent: true, opacity: .8 })); ring.rotation.x = Math.PI / 2; ob.add(ring);
    S.orbitEarth = new T.Group(); ob.add(S.orbitEarth);
    S.E2 = makeEarth(E, S.orbitEarth, 5);
    // a bright marker so viewers can see the same face always points the same way
    S.marker = new T.Mesh(new T.SphereGeometry(.35, 16, 12), new T.MeshBasicMaterial({ color: 0xff3b30 })); S.marker.position.set(5.05, 0, 0); S.E2.spin.add(S.marker);
  }

  /* ================= CITY ================= */
  const skyFS = `uniform vec3 top,hor;uniform float storm,split;varying vec3 vWP;
    void main(){vec3 d=normalize(vWP);float k=smoothstep(-.05,.5,d.y);vec3 c=mix(hor,top,k);
      c=mix(c,mix(vec3(.42,.36,.3),vec3(.18,.16,.15),k),storm);
      vec3 hot=mix(vec3(1.,.55,.2),vec3(.85,.3,.08),k),cold=mix(vec3(.08,.12,.25),vec3(.01,.02,.06),k);
      c=mix(c,mix(cold,hot,smoothstep(.06,-.06,d.x)),split);gl_FragColor=vec4(c,1.);}`;
  function facadeTex(E, base) {
    return E.canvasTex(128, 256, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 14; r++) for (let k = 0; k < 4; k++) {
        const on = E.rnd() < .35; g.fillStyle = on ? '#ffd58a' : '#22364d'; g.fillRect(10 + k * 29, 10 + r * 17.6, 20, 11);
      }
    });
  }
  function buildCity(E) {
    const c = E.group('city');
    const sky = new T.Mesh(new T.SphereGeometry(1500, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false,
      uniforms: { top: { value: new T.Color(0x2a64b0) }, hor: { value: new T.Color(0x9cc2e4) }, storm: { value: 0 }, split: { value: 0 } },
      vertexShader: 'varying vec3 vWP;void main(){vWP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: skyFS }));
    c.add(sky); S.sky = sky.material;
    const grass = E.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#5c8f3c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = E.pick(['#6ea248', '#4f7f33', '#7aa852', '#56883a']); g.fillRect(E.rnd() * w, E.rnd() * h, 3 + E.rnd() * 6, 3 + E.rnd() * 6); } });
    grass.wrapS = grass.wrapT = T.RepeatWrapping; grass.repeat.set(60, 60);
    S.groundMat = E.std(0xffffff, { map: grass, roughness: .95 });
    const ground = E.mesh(new T.PlaneGeometry(3000, 3000), S.groundMat, c); ground.rotation.x = -Math.PI / 2;
    const asphalt = E.canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#3a3d42'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9e2c8'; for (let x = 0; x < w; x += 64) g.fillRect(x, 30, 34, 4); g.fillStyle = '#f2f2f2'; g.fillRect(0, 2, w, 3); g.fillRect(0, h - 5, w, 3); });
    asphalt.wrapS = T.RepeatWrapping; asphalt.repeat.set(40, 1);
    const road = E.mesh(new T.PlaneGeometry(1200, 12), E.std(0xffffff, { map: asphalt, roughness: .85 }), c, 0, .03, 0); road.rotation.x = -Math.PI / 2;
    [-7.5, 7.5].forEach(z => { const sw = E.mesh(new T.BoxGeometry(1200, .3, 3), E.std(0xbdb8ae, { roughness: .9 }), c, 0, .15, z); });
    // buildings: rounded towers in two rows behind the far sidewalk, one low row in front
    S.buildings = [];
    const cols = ['#b49a7a', '#8fa3b5', '#9a8270', '#c2ad94', '#7d93a8', '#a88f78', '#c7bcae'];
    for (let row = 0; row < 3; row++) for (let x = -260; x < 260; x += E.R2(13, 19)) {
      const w = E.R2(9, 13), d = E.R2(9, 12), h = row === 0 ? E.R2(14, 34) : E.R2(26, 70), z = -16 - row * 16 - E.R2(0, 3);
      const tex = facadeTex(E, E.pick(cols)); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, Math.max(1, Math.round(h / 28)));
      const m = E.mesh(new T.RoundedBoxGeometry(w, h, d, 3, .7), E.std(0xffffff, { map: tex, emissive: 0xffc070, emissiveMap: tex, emissiveIntensity: .05, roughness: .6 }), c, x, h / 2, z);
      S.buildings.push(m);
    }
    // trees along both sidewalks
    S.trees = [];
    const leaf = [E.std(0x3f8a3a, { roughness: .8 }), E.std(0x4f9a3f, { roughness: .8 }), E.std(0x2f7a35, { roughness: .8 })], bark = E.std(0x6b4a2f, { roughness: .9 });
    const ico = new T.IcosahedronGeometry(1, 2);
    for (let x = -200; x < 200; x += 11) [-10.5, 10.5].forEach(z => {
      const t = new T.Group(); t.position.set(x + E.R2(-2, 2), 0, z); c.add(t);
      E.mesh(new T.CylinderGeometry(.22, .32, 3.2, 8), bark, t, 0, 1.6, 0);
      for (let k = 0; k < 3; k++) { const s = E.R2(1.3, 1.9); const b = E.mesh(ico, E.pick(leaf), t, E.R2(-.6, .6), 3.6 + k * .7, E.R2(-.6, .6)); b.scale.setScalar(s); }
      S.trees.push({ g: t, p: t.position.clone(), d: E.R2(0, 1.2), sx: E.R2(.6, 1.4), r: E.R2(-2, 2) });
    });
    // things that are not bolted down: cars, people, benches, bins, signs
    S.dyn = [];
    const carCols = [0xd7263d, 0x1b998b, 0xf46036, 0x2e86de, 0xf9c80e, 0xeeeeee, 0x222222, 0x8e44ad];
    const glass = E.std(0x1a2533, { roughness: .1, metalness: .6 }), tyre = E.std(0x111111, { roughness: .9 }), wheelG = new T.CylinderGeometry(.42, .42, .3, 16);
    for (let i = 0; i < 26; i++) {
      const car = new T.Group(), x = -150 + i * 12 + E.R2(-3, 3), z = E.pick([-2.8, 2.8]); car.position.set(x, .45, z); c.add(car);
      E.mesh(new T.RoundedBoxGeometry(4.2, 1.1, 2, 3, .35), E.std(E.pick(carCols), { roughness: .3, metalness: .4 }), car, 0, .45, 0);
      E.mesh(new T.RoundedBoxGeometry(2.3, .9, 1.8, 3, .3), glass, car, -.2, 1.25, 0);
      [[-1.3, .95], [1.3, .95], [-1.3, -.95], [1.3, -.95]].forEach(q => { const wh = E.mesh(wheelG, tyre, car, q[0], 0, q[1]); wh.rotation.x = Math.PI / 2; });
      [[2.12, .55, .6], [2.12, .55, -.6]].forEach(q => E.mesh(new T.SphereGeometry(.16, 8, 6), new T.MeshBasicMaterial({ color: 0xfff6d0 }), car, ...q));
      S.dyn.push({ o: car, p: car.position.clone(), v: E.R2(34, 44), vy: E.R2(3, 9), spin: new T.Vector3(E.R2(-4, 4), E.R2(-1, 1), E.R2(-6, -2)), d: E.R2(0, .25) });
    }
    const shirts = [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0x9b59b6, 0xe67e22, 0xecf0f1], skin = [0xf1c27d, 0xc68642, 0x8d5524, 0xe0ac69, 0xffdbac];
    const capG = new T.CylinderGeometry(.33, .33, .9, 12), capS = new T.SphereGeometry(.33, 12, 8), headG = new T.SphereGeometry(.3, 16, 12), legG = new T.CylinderGeometry(.13, .13, .8, 8);
    for (let i = 0; i < 70; i++) {
      const p = new T.Group(), x = E.R2(-120, 120), z = E.pick([-7.5, 7.5]) + E.R2(-1, 1); p.position.set(x, .3, z); c.add(p);
      const sm = E.std(E.pick(shirts), { roughness: .7 }), pm = E.std(E.pick([0x2c3e50, 0x34495e, 0x5d4037, 0x1a237e]), { roughness: .8 });
      E.mesh(legG, pm, p, -.13, .4, 0); E.mesh(legG, pm, p, .13, .4, 0);
      E.mesh(capG, sm, p, 0, 1.25, 0); E.mesh(capS, sm, p, 0, 1.7, 0); E.mesh(capS, sm, p, 0, .8, 0);
      E.mesh(headG, E.std(E.pick(skin), { roughness: .6 }), p, 0, 2.2, 0);
      p.rotation.y = E.R2(0, 6.28);
      S.dyn.push({ o: p, p: p.position.clone(), v: E.R2(30, 46), vy: E.R2(4, 12), spin: new T.Vector3(E.R2(-8, 8), E.R2(-5, 5), E.R2(-10, -3)), d: E.R2(0, .15) });
    }
    for (let i = 0; i < 30; i++) {
      const x = E.R2(-120, 120), z = E.pick([-8.5, 8.5]), k = i % 3;
      const geo = k === 0 ? new T.RoundedBoxGeometry(2.2, .5, .7, 2, .15) : k === 1 ? new T.CylinderGeometry(.4, .35, 1, 12) : new T.RoundedBoxGeometry(1.4, 1.4, .12, 2, .05);
      const m = E.mesh(geo, E.std(k === 0 ? 0x8d6e63 : k === 1 ? 0x2e7d32 : 0xd32f2f, { roughness: .6 }), c, x, k === 2 ? 2.2 : .5, z);
      S.dyn.push({ o: m, p: m.position.clone(), v: E.R2(36, 48), vy: E.R2(5, 14), spin: new T.Vector3(E.R2(-9, 9), E.R2(-9, 9), E.R2(-9, 9)), d: E.R2(0, .2) });
    }
    S.dyn.forEach(o => { o.r = o.o.rotation.clone(); });
    // facade panels ripped off by the wind (on the nearest row of buildings)
    S.panels = [];
    const pm = [E.std(0x9fb7cc, { metalness: .5, roughness: .25 }), E.std(0xd8cfc2, { roughness: .6 })];
    S.buildings.filter(b => b.position.z > -21 && Math.abs(b.position.x) < 90).forEach(b => {
      const h = b.geometry.parameters.height, w = b.geometry.parameters.width, d = b.geometry.parameters.depth;
      for (let k = 0; k < 10; k++) {
        const m = E.mesh(new T.RoundedBoxGeometry(E.R2(1.6, 3), E.R2(1.2, 2.4), .25, 2, .08), E.pick(pm), c, b.position.x + E.R2(-w / 2 + 1, w / 2 - 1), E.R2(2, h - 2), b.position.z + d / 2 + .15);
        S.panels.push({ o: m, p: m.position.clone(), d: E.R2(0, 1.6), v: E.R2(38, 60), vy: E.R2(2, 10), spin: new T.Vector3(E.R2(-8, 8), E.R2(-8, 8), E.R2(-8, 8)) });
      }
    });
    // wind: dust and speed streaks
    const n = 2200, dp = new Float32Array(n * 3); S.dust = { n, base: [] };
    for (let i = 0; i < n; i++) { const b = [E.R2(-150, 150), E.R2(.2, 30), E.R2(-30, 30), E.R2(.6, 1.4)]; S.dust.base.push(b); dp.set(b.slice(0, 3), i * 3); }
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
    S.dust.pts = new T.Points(dg, new T.PointsMaterial({ color: 0xcdb48a, size: .5, transparent: true, opacity: .0, depthWrite: false })); c.add(S.dust.pts);
    S.streak = new T.InstancedMesh(new T.BoxGeometry(6, .06, .06), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), 500); c.add(S.streak);
    S.streakBase = []; for (let i = 0; i < 500; i++) S.streakBase.push([E.R2(-150, 150), E.R2(.5, 28), E.R2(-28, 28), E.R2(.7, 1.3)]);
    // split ending: scorched left half, frozen right half
    const sp = E.group('split');
    const scorch = E.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b5652d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a1f0c'; g.lineWidth = 3; for (let i = 0; i < 160; i++) { g.beginPath(); let x = E.rnd() * w, y = E.rnd() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += E.R2(-40, 40); y += E.R2(-40, 40); g.lineTo(x, y); } g.stroke(); } });
    scorch.wrapS = scorch.wrapT = T.RepeatWrapping; scorch.repeat.set(30, 30);
    const ice = E.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#dfeefa'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = E.pick(['#ffffff', '#c9e2f5', '#eaf4fc']); g.fillRect(E.rnd() * w, E.rnd() * h, 4, 4); } });
    ice.wrapS = ice.wrapT = T.RepeatWrapping; ice.repeat.set(30, 30);
    const L = E.mesh(new T.PlaneGeometry(1500, 3000), E.std(0xffffff, { map: scorch, roughness: 1, emissive: 0x401000, emissiveIntensity: .6 }), sp, -750, .06, 0); L.rotation.x = -Math.PI / 2;
    const Rr = E.mesh(new T.PlaneGeometry(1500, 3000), E.std(0xffffff, { map: ice, roughness: .4, metalness: .1 }), sp, 750, .06, 0); Rr.rotation.x = -Math.PI / 2;
    S.buildings.filter(b => b.position.x > 0).forEach(b => { const p = b.geometry.parameters; E.mesh(new T.RoundedBoxGeometry(p.width + .4, 1.2, p.depth + .4, 2, .5), E.std(0xf4f9ff, { roughness: .5 }), sp, b.position.x, p.height + .3, b.position.z); });
    const ep = new Float32Array(1500 * 3); S.embers = []; for (let i = 0; i < 1500; i++) { const left = i < 750; S.embers.push([left ? E.R2(-120, -2) : E.R2(2, 120), E.R2(0, 40), E.R2(-40, 20), E.R2(.5, 1.5), left]); }
    const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.BufferAttribute(ep, 3));
    const ec = new Float32Array(1500 * 3); S.embers.forEach((e, i) => ec.set(e[4] ? [1, .55, .15] : [1, 1, 1], i * 3)); eg.setAttribute('color', new T.BufferAttribute(ec, 3));
    S.emberPts = new T.Points(eg, new T.PointsMaterial({ size: .45, vertexColors: true, transparent: true, opacity: .9, depthWrite: false })); sp.add(S.emberPts);
  }

  /* ================= TSUNAMI water ================= */
  function buildOcean(E) {
    const o = E.group('ocean');
    const geo = new T.PlaneGeometry(1400, 500, 280, 70); geo.rotateX(-Math.PI / 2);
    const n = geo.attributes.position.count; geo.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
    S.water = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .05 })); S.water.position.x = -300; o.add(S.water);
    S.waterBase = geo.attributes.position.array.slice();
    const sp = new Float32Array(3000 * 3), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(sp, 3));
    S.spray = new T.Points(g, new T.PointsMaterial({ color: 0xeaf6ff, size: .35, transparent: true, opacity: .45, depthWrite: false })); o.add(S.spray);
    S.sprayBase = []; for (let i = 0; i < 3000; i++) S.sprayBase.push([E.rnd(), E.R2(-150, 150), E.rnd(), E.rnd()]);
  }
  function waveH(x, xf) { // water height at world x when the front is at xf
    const behind = x < xf ? 26 * (1 - Math.exp(-(xf - x) / 40)) : 0;
    const crest = 34 * Math.exp(-Math.pow((x - xf + 6) / 14, 2));
    return Math.max(x < -70 ? 0 : -6, behind + crest);
  }
  function setWave(E, xf, t) {
    const pos = S.water.geometry.attributes.position, col = S.water.geometry.attributes.color, b = S.waterBase, wx = S.water.position.x;
    for (let i = 0; i < pos.count; i++) {
      const x = b[i * 3] + wx, z = b[i * 3 + 2];
      const ripple = Math.sin(x * .35 + t * 3 + z * .2) * .5 + Math.sin(z * .5 - t * 2) * .35;
      const y = waveH(x, xf + Math.sin(z * .04) * 8) + ripple;
      pos.array[i * 3 + 1] = y;
      const crest = Math.exp(-Math.pow((x - xf - Math.sin(z * .04) * 8 + 4) / 7, 2)) * E.cl((y - 8) / 18, 0, 1);
      const foam = E.cl(crest * E.cl((y - 22) / 10, 0, 1) * 1.3, 0, 1);
      col.array[i * 3] = E.lp(.02, .92, foam); col.array[i * 3 + 1] = E.lp(.2, .96, foam); col.array[i * 3 + 2] = E.lp(.34, 1, foam);
    }
    pos.needsUpdate = col.needsUpdate = true; S.water.geometry.computeVertexNormals();
    const sp = S.spray.geometry.attributes.position;
    S.sprayBase.forEach((s, i) => { const k = (s[0] + t * .8) % 1, z = s[1]; const x = xf + Math.sin(z * .04) * 8 - 6 + s[2] * 14 + k * 12; sp.array.set([x, 22 + s[3] * 10 + k * 18 * (s[3] + .4) - k * k * 16, z + (s[2] - .5) * 3], i * 3); });
    sp.needsUpdate = true;
  }

  /* ================= shared animation ================= */
  function fling(E, tt) { // tt = seconds since the planet stopped
    S.dyn.forEach(o => {
      const s = Math.max(0, tt - o.d), y = Math.max(0, o.vy * s - 4.9 * s * s);
      o.o.position.set(o.p.x + o.v * s, o.p.y + y + (s > 0 ? .3 : 0), o.p.z + Math.sin(o.p.x) * s * 2);
      o.o.rotation.set(o.r.x + o.spin.x * s, o.r.y + o.spin.y * s, o.r.z + o.spin.z * s);
      o.o.visible = s < 7;
    });
  }
  function wind(E, k, tt) { // k = wind strength 0..1, tt = seconds of wind
    const dp = S.dust.pts.geometry.attributes.position;
    S.dust.base.forEach((b, i) => { let x = ((b[0] + tt * 70 * b[3] + 150) % 300 + 300) % 300 - 150; dp.array.set([x, b[1] + Math.sin(tt * 3 + i) * .5, b[2]], i * 3); });
    dp.needsUpdate = true; S.dust.pts.material.opacity = .75 * k;
    const m = new T.Matrix4();
    S.streakBase.forEach((b, i) => { const x = ((b[0] + tt * 120 * b[3] + 150) % 300 + 300) % 300 - 150; m.makeScale(1 + b[3], 1, 1); m.setPosition(x, b[1], b[2]); S.streak.setMatrixAt(i, m); });
    S.streak.instanceMatrix.needsUpdate = true; S.streak.material.opacity = .35 * k;
    S.trees.forEach(t => {
      const s = Math.max(0, tt - t.d * 1.5);
      t.g.rotation.z = -k * (.35 + .1 * Math.sin(tt * 9 + t.r)) * E.cl(s * 2, 0, 1);
      const rip = Math.max(0, s - 1.2) * k;
      t.g.position.set(t.p.x + rip * rip * 30 * t.sx, Math.max(0, rip * 6 - rip * rip * 3), t.p.z);
      if (rip > 0) t.g.rotation.set(rip * t.r, 0, -k * .4 - rip * 4);
    });
    S.panels.forEach(p => { const s = Math.max(0, tt - p.d) * k; p.o.position.set(p.p.x + p.v * s * s * .5 + s * 4, p.p.y + p.vy * s, p.p.z + s * 3); p.o.rotation.set(p.spin.x * s, p.spin.y * s, p.spin.z * s); p.o.visible = s < 5; });
  }
  function resetCity(E) { S.dyn.forEach(o => { o.o.position.copy(o.p); o.o.rotation.copy(o.r); o.o.visible = true; }); wind(E, 0, 0); S.trees.forEach(t => { t.g.position.copy(t.p); t.g.rotation.set(0, 0, 0); }); S.panels.forEach(p => { p.o.position.copy(p.p); p.o.rotation.set(0, 0, 0); p.o.visible = true; }); }
  function citySky(E, storm, split) { S.sky.uniforms.storm.value = storm; S.sky.uniforms.split.value = split || 0; }
  function earthSpin(tt) { return tt; }

  let stopAt = 0;
  function spaceLight(E) { E.scene.background = new T.Color(0x000000); }

  /* ================= SHOTS ================= */
  // spin angle before/after the stop: fast spin, then an abrupt halt
  function spinAngle(E, t) { const stop = TL.beats[0].t1 - .55; const v = 1.4; return t < stop ? t * v : stop * v + v * .06 * (1 - Math.exp(-(t - stop) * 30)); }
  function stopTime() { return TL.beats[0].t1 - .55; }

  const beats = [
    [ // hook: the spinning Earth slams to a halt
      (E, u, s) => { E.only('space'); spaceLight(E);
        S.E1.spin.rotation.y = spinAngle(E, E.t); S.E1.cmat.uniforms.off.value = -E.t * .01;
        E.move([-28, 10, 62], [-22, 8, 52], [0, 0, 0], [0, 0, 0], E.ease(u), 40); },
      (E, u, s) => { E.only('space'); spaceLight(E);
        S.E1.spin.rotation.y = spinAngle(E, E.t);
        const after = E.t - stopTime(); S.E1.cmat.uniforms.off.value = -E.t * .01 - Math.max(0, after) * .02;
        E.move([-6, 6, 34], [-5, 5, 31], [0, 1, 0], [0, 1.5, 0], E.ease(u), 38);
        if (after > 0) { E.shake = 1.2 * Math.exp(-after * 3); E.flash = .7 * Math.exp(-after * 14); } }
    ],
    [ // 0 seconds: everything flies east
      (E, u, s, d) => { E.only('city'); resetCity(E); citySky(E, 0); const tt = E.t - TL.beats[1].t0 - .12; fling(E, tt); wind(E, E.cl(tt, 0, 1) * .5, Math.max(0, tt));
        E.move([-34, 9, 30], [-26, 8, 26], [-10, 2, 0], [0, 2, 0], E.ease(u), 50); E.shake = .35; },
      (E, u, s, d) => { E.only('city'); citySky(E, 0); const tt = E.t - TL.beats[1].t0 - .12; fling(E, tt); wind(E, .6, Math.max(0, tt));
        const cx = 30 + u * 40; E.look(cx - 6, 1.4, 4.6, cx + 20, 2.2, -3, 62); E.shake = .25; }
    ],
    [ // seconds later: the wind
      (E, u, s) => { E.only('city'); citySky(E, .55 + u * .2); const tt = E.t - TL.beats[1].t0; fling(E, tt + 10); wind(E, 1, E.t - TL.beats[2].t0);
        E.move([-40, 26, 44], [-30, 22, 38], [0, 10, -20], [10, 10, -20], E.ease(u), 55); E.shake = .5; E.tint = [1.05, .98, .9]; },
      (E, u, s) => { E.only('city'); citySky(E, .8); fling(E, 99); wind(E, 1, E.t - TL.beats[2].t0);
        E.move([-12, 6, 6], [-6, 8, 4], [10, 16, -17], [16, 18, -17], E.ease(u), 64); E.shake = .7; E.tint = [1.05, .97, .88]; },
      (E, u, s) => { E.only('city'); citySky(E, .9); fling(E, 99); wind(E, 1, E.t - TL.beats[2].t0);
        E.look(-20 + u * 6, 2, 16, 20, 5, -4, 70); E.shake = .8; E.tint = [1.05, .96, .86]; }
    ],
    [ // minutes later: tsunami
      (E, u, s) => { E.only('city', 'ocean'); citySky(E, .7); fling(E, 99); wind(E, .6, E.t);
        const xf = E.lp(-260, -40, E.ease(u)); setWave(E, xf, E.t);
        E.look(60, 4, 2, -40, 18, 0, 62); E.shake = .6 + u * .5; E.tint = [.92, .98, 1.05]; },
      (E, u, s) => { E.only('city', 'ocean'); citySky(E, .75); fling(E, 99); wind(E, .6, E.t);
        const xf = E.lp(-60, 110, E.ease(u)); setWave(E, xf, E.t);
        E.move([40, 80, 110], [60, 70, 95], [-20, 0, -20], [20, 0, -20], E.ease(u), 50); E.shake = .4; E.tint = [.9, .97, 1.05]; },
      (E, u, s) => { E.only('city', 'ocean'); citySky(E, .8); fling(E, 99); wind(E, .6, E.t);
        const xf = E.lp(30, 115, E.ease(u)); setWave(E, xf, E.t);
        E.look(150, 42, 46, 60, 18, -10, 60); E.shake = 1.1; E.tint = [.88, .96, 1.06]; }
    ],
    [ // years later: oceans drain to the poles
      (E, u, s) => { E.only('space'); spaceLight(E); S.E1.spin.rotation.y = spinAngle(E, 1e3) + 1.6; S.E1.mat.uniforms.drain.value = E.ease(u) * .6;
        S.E1.cmat.uniforms.fadeA.value = .55; E.move([-34, 10, 66], [-29, 6, 56], [0, 0, 0], [0, 0, 0], E.ease(u), 40); },
      (E, u, s) => { E.only('space'); spaceLight(E); S.E1.spin.rotation.y = spinAngle(E, 1e3) + 1.6; S.E1.mat.uniforms.drain.value = .6 + E.ease(u) * .4;
        S.E1.cmat.uniforms.fadeA.value = .4; E.move([-16, 2, 30], [-12, -1, 31], [0, 0, 0], [-1, 0, 0], E.ease(u), 38); }
    ],
    [ // forever: one day = one year
      (E, u, s, d) => { E.only('orbit'); spaceLight(E);
        const a = E.ease(u) * Math.PI * 2 * .98; S.orbitEarth.position.set(Math.cos(a) * 60, 0, Math.sin(a) * 60);
        S.E2.spin.rotation.set(0, 0, .41); S.E2.mat.uniforms.sunDir.value.copy(S.orbitEarth.position).negate().normalize(); S.E2.mat.uniforms.drain.value = 1;
        const ep = S.orbitEarth.position, out = ep.clone().normalize(); E.look(ep.x + out.x * 6 - out.z * 24, 7, ep.z + out.z * 6 + out.x * 24, ep.x - out.x * 14, 1, ep.z - out.z * 14, 55); },
    ],
    [ // 6 months: half bakes, half freezes
      (E, u, s) => { E.only('space'); spaceLight(E); S.E1.spin.rotation.y = spinAngle(E, 1e3) + 1.6; S.E1.mat.uniforms.drain.value = 1; S.E1.mat.uniforms.heat.value = E.ease(E.cl(u * 1.5, 0, 1));
        S.E1.cmat.uniforms.fadeA.value = .2; S.E1.amat.uniforms.tint.value.set(.9, .55, .4);
        const a = .35 + u * .35; E.look(Math.cos(a) * 60, 8, Math.sin(a) * 60, 0, 0, 0, 40); },
      (E, u, s) => { E.only('city', 'split'); fling(E, 99); wind(E, 0, 0); S.trees.forEach(t => { t.g.visible = false; }); S.panels.forEach(p => p.o.visible = false);
        citySky(E, 0, 1);
        const ep = S.emberPts.geometry.attributes.position; S.embers.forEach((e, i) => { const k = (e[1] / 40 + s * .12 * e[3]) % 1; ep.array.set([e[0] + (e[4] ? Math.sin(s + i) * 1.5 : Math.sin(s * .7 + i) * 3), e[4] ? k * 40 : 40 - k * 40, e[2]], i * 3); }); ep.needsUpdate = true;
        E.move([0, 34, 96], [0, 24, 74], [0, 4, -10], [0, 6, -10], E.ease(u), 56); E.tint = [1.02, 1, 1.02]; }
    ]
  ];

  function setup(E) {
    T = E.THREE;
    const hemi = new T.HemisphereLight(0xd6e8ff, 0x4a3b2a, .5); E.scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff0d8, .95); sun.position.set(-60, 110, 70); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -140, right: 140, top: 120, bottom: -120, far: 500 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006;
    E.scene.add(sun); E.scene.add(sun.target);
    buildSpace(E); buildCity(E); buildOcean(E);
  }
  return { setup, beats };
})();
