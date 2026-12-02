/* What if Earth suddenly stopped orbiting the Sun? (v2 escalation short) */
const SCENE = (() => {
  const S = {};
  let T;
  const frac = x => x - Math.floor(x);

  /* ---------- free fall into the Sun: fraction of the way (x = r/r0) on a given day ---------- */
  const FALL = 64.6;
  function xAtDay(d) {
    const f = Math.min(Math.max(d / FALL, 0), 1); let a = 0, b = 1;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2, g = (2 / Math.PI) * (Math.sqrt(m * (1 - m)) + Math.acos(Math.sqrt(m))); if (g > f) a = m; else b = m; }
    return (a + b) / 2;
  }
  const DAYS = [[0, 0], [0, 3], [18, 21], [38, 41.6], [45, 47], [55, 57.3], [63, 64.4]];
  function dayNow(E) { const b = TL.beats[E.beat], u = E.cl((E.t - b.t0) / (b.t1 - b.t0), 0, 1), d = DAYS[E.beat]; return E.lp(d[0], d[1], u); }

  /* ================= textures ================= */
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
        cd[i] = cd[i + 1] = cd[i + 2] = 255; cd[i + 3] = Math.round(E.ss(.52, .7, c + (d - .5) * .25) * 230);
      }
    }
    const mk = d => { const t = new T.DataTexture(d, w, h, T.RGBAFormat); t.wrapS = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
    return { height: mk(hd), clouds: mk(cd) };
  }
  function sunTex(E) {
    return E.canvasTex(1024, 512, (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#ff9a2a'); grd.addColorStop(.5, '#ffb347'); grd.addColorStop(1, '#ff9a2a');
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { g.fillStyle = E.pick(['rgba(255,214,120,.35)', 'rgba(232,110,20,.35)', 'rgba(255,190,90,.3)', 'rgba(200,80,10,.25)']); const r = E.R2(2, 9); g.beginPath(); g.arc(E.rnd() * w, E.rnd() * h, r, 0, 6.283); g.fill(); }
      for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(90,30,5,.55)'; g.beginPath(); g.arc(E.rnd() * w, h * E.R2(.3, .7), E.R2(5, 12), 0, 6.283); g.fill(); }
    });
  }
  function softDot(E) { return E.canvasTex(64, 64, (g, w, h) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }); }
  function label(E, text, col) {
    const tex = E.canvasTex(512, 128, (g, w, h) => { g.font = '900 78px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(text, w / 2, h / 2); g.fillStyle = col; g.fillText(text, w / 2, h / 2); });
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); sp.scale.set(12, 3, 1); return sp;
  }

  /* ================= Earth shader: dries, boils, melts ================= */
  const VS = `varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vUv=uv;vWN=normalize(mat3(modelMatrix)*normal);vec4 wp=modelMatrix*vec4(position,1.);vWP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const earthFS = `uniform sampler2D hmap;uniform vec3 sunDir;uniform float dry,boil,melt,amb;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vec4 tx=texture2D(hmap,vUv);float h=tx.r,dt=tx.g;float alat=abs(vUv.y-.5)*2.;
      float sea=.56-boil*.2;
      vec3 land=mix(vec3(.16,.38,.13),vec3(.42,.47,.2),dt);land=mix(land,vec3(.62,.5,.3),smoothstep(.6,.75,h));
      land=mix(land,vec3(.66,.5,.3),dry*.8);
      vec3 col;bool water=h<sea;
      if(water){float d=clamp((sea-h)*5.,0.,1.);col=mix(vec3(.06,.42,.62),vec3(.01,.07,.24),d);col=mix(col,vec3(.4,.45,.48),boil*.5);}
      else if(h<.56){col=mix(vec3(.72,.66,.55),vec3(.5,.44,.36),dt);}else col=land;
      col=mix(col,vec3(.93,.96,1.),smoothstep(.8,.9,alat+dt*.06)*(1.-dry));
      col=mix(col,vec3(.13,.09,.07),melt);
      vec3 n=normalize(vWN);float ndl=dot(n,sunDir);float lit=smoothstep(-.08,.35,ndl);
      vec3 v=normalize(cameraPosition-vWP);float sp=water?pow(max(dot(reflect(-sunDir,n),v),0.),60.)*.8*(1.-boil):0.;
      vec3 c=col*(lit*1.2+amb)+vec3(1.,.95,.85)*sp*lit;
      float vein=smoothstep(.07,.0,abs(dt-.5))+smoothstep(.04,.0,abs(h-.5));
      c+=vec3(1.,.36,.05)*melt*(vein*1.1+.18);
      gl_FragColor=vec4(c,1.);}`;
  const cloudFS = `uniform sampler2D cmap;uniform vec3 sunDir;uniform float off,fadeA,steam;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){float a=texture2D(cmap,vUv+vec2(off,0.)).a;a=mix(a,max(a,.4),steam*.8)*fadeA;float l=smoothstep(-.1,.3,dot(normalize(vWN),sunDir));
      gl_FragColor=vec4(vec3(.86,.84,.82)*(l*.95+.03),a*(.25+.75*l));}`;
  const atmoFS = `uniform vec3 sunDir;uniform vec3 tint;varying vec3 vWN;varying vec3 vWP;
    void main(){vec3 n=normalize(vWN),v=normalize(cameraPosition-vWP);float f=pow(1.-max(dot(n,v),0.),2.6);
      float l=smoothstep(-.35,.4,dot(n,sunDir));gl_FragColor=vec4(tint*f*(.25+1.4*l),f*l);}`;
  function makeEarth(E, parent, r) {
    const mat = new T.ShaderMaterial({ uniforms: { hmap: { value: S.tex.height }, sunDir: { value: new T.Vector3(1, 0, 0) }, dry: { value: 0 }, boil: { value: 0 }, melt: { value: 0 }, amb: { value: .035 } }, vertexShader: VS, fragmentShader: earthFS });
    const spin = new T.Group(); parent.add(spin); spin.rotation.z = .41;
    spin.add(new T.Mesh(new T.SphereGeometry(r, 128, 96), mat));
    const cmat = new T.ShaderMaterial({ uniforms: { cmap: { value: S.tex.clouds }, sunDir: mat.uniforms.sunDir, off: { value: 0 }, fadeA: { value: 1 }, steam: { value: 0 } }, vertexShader: VS, fragmentShader: cloudFS, transparent: true, depthWrite: false });
    const clouds = new T.Mesh(new T.SphereGeometry(r * 1.012, 96, 64), cmat); parent.add(clouds);
    const amat = new T.ShaderMaterial({ uniforms: { sunDir: mat.uniforms.sunDir, tint: { value: new T.Vector3(.35, .6, 1) } }, vertexShader: VS, fragmentShader: atmoFS, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    parent.add(new T.Mesh(new T.SphereGeometry(r * 1.045, 96, 64), amat));
    return { spin, mat, cmat, amat };
  }
  function setEarth(o, dry, boil, melt, steam) {
    o.mat.uniforms.dry.value = dry; o.mat.uniforms.boil.value = boil; o.mat.uniforms.melt.value = melt;
    o.cmat.uniforms.steam.value = steam; o.cmat.uniforms.fadeA.value = 1 - melt;
    o.amat.uniforms.tint.value.set(E_.lp(.35, 1, dry), E_.lp(.6, .5, dry), E_.lp(1, .25, dry));
  }
  let E_;
  function stars(E, parent, n, rad) {
    const p = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = E.rnd() * 2 - 1, a = E.rnd() * 6.283, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * rad, u * rad, Math.sin(a) * s * rad], i * 3); const b = .4 + E.rnd() * .6; c.set([b, b * .95, b], i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
    parent.add(new T.Points(g, new T.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true })));
  }
  function makeSun(E, parent, r) {
    const g = new T.Group(); parent.add(g);
    const core = new T.Mesh(new T.SphereGeometry(r, 64, 48), new T.MeshBasicMaterial({ map: S.sunMap, color: 0xf2f2f2 })); g.add(core);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: S.dot, color: 0xff8a2a, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending })); glow.scale.setScalar(r * 4.2); g.add(glow);
    return { g, core };
  }

  /* ================= SPACE: Earth close up, Sun far away ================= */
  function buildSpace(E) {
    const sp = E.group('space');
    stars(E, sp, 5000, 6000);
    S.tidal = new T.Group(); sp.add(S.tidal);
    S.sdir = new T.Vector3(-.5, .15, .85).normalize();
    S.tidal.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), S.sdir);
    // undo the tidal frame so the globe keeps its normal tilt; tidal.scale.x stretches along the Sun line
    S.undo = new T.Group(); S.tidal.add(S.undo); S.undo.quaternion.copy(S.tidal.quaternion).invert();
    S.E1 = makeEarth(E, S.undo, 10);
    S.sun1 = makeSun(E, sp, 28);
    S.E1.mat.uniforms.sunDir.value.copy(S.sdir);
    // chunks torn off at the end
    S.chunks = []; const rock = E.std(0x2a1d16, { roughness: .9, emissive: 0xff5a10, emissiveIntensity: .55 });
    for (let i = 0; i < 260; i++) {
      const m = E.mesh(new T.DodecahedronGeometry(E.R2(.25, .9), 0), rock, sp); m.visible = false;
      const side = i % 2 ? 1 : -1, d = new T.Vector3(E.R2(-.5, .5), E.R2(-.5, .5), E.R2(-.5, .5));
      S.chunks.push({ m, side, d, k: E.R2(.6, 1.4), r: new T.Vector3(E.R2(-3, 3), E.R2(-3, 3), E.R2(-3, 3)), o: E.R2(-1.5, 1.5), o2: E.R2(-1.5, 1.5) });
    }
  }
  function placeSun(dist) { S.sun1.g.position.copy(S.sdir).multiplyScalar(dist); }
  function tear(E, k, s) { // k 0..1 tidal break
    S.tidal.scale.set(1 + k * .45, 1 - k * .12, 1 - k * .12);
    const side = new T.Vector3().crossVectors(S.sdir, new T.Vector3(0, 1, 0)).normalize(), up = new T.Vector3(0, 1, 0);
    S.chunks.forEach((c, i) => {
      c.m.visible = k > .05;
      const out = 10.5 + k * 30 * c.k * (c.side > 0 ? 1.4 : 1);
      const p = S.sdir.clone().multiplyScalar(out * c.side).add(side.clone().multiplyScalar(c.o * (4 + k * 6))).add(up.clone().multiplyScalar(c.o2 * (4 + k * 6)));
      c.m.position.copy(p); c.m.rotation.set(c.r.x * s, c.r.y * s, c.r.z * s);
    });
  }

  /* ================= ORBIT VIEW: Sun, Mercury, Venus, Earth ================= */
  const RO = 60;
  function buildOrbit(E) {
    const ob = E.group('orbit');
    stars(E, ob, 4000, 6000);
    S.sun2 = makeSun(E, ob, 6);
    const ring = (r, col, op) => { const m = new T.Mesh(new T.TorusGeometry(r, .16, 8, 300), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op })); m.rotation.x = Math.PI / 2; ob.add(m); };
    ring(RO * .387, 0xb9b2a8, .7); ring(RO * .723, 0xffd58a, .75); ring(RO, 0x7fb2ff, .85);
    const venusA = .42, mercA = -.55;
    S.venus = E.mesh(new T.SphereGeometry(1.7, 48, 32), E.std(0xe8c98a, { roughness: .8, emissive: 0x3a2a10, emissiveIntensity: .5 }), ob, Math.cos(venusA) * RO * .723, 0, -Math.sin(venusA) * RO * .723);
    S.merc = E.mesh(new T.SphereGeometry(.9, 32, 24), E.std(0x9a948c, { roughness: .9, emissive: 0x202020, emissiveIntensity: .5 }), ob, Math.cos(mercA) * RO * .387, 0, -Math.sin(mercA) * RO * .387);
    const lv = label(E, 'VENUS', '#ffd58a'); lv.position.copy(S.venus.position).add(new T.Vector3(0, 4, 0)); ob.add(lv);
    const lm = label(E, 'MERCURY', '#e0dcd5'); lm.position.copy(S.merc.position).add(new T.Vector3(0, 3.2, 0)); ob.add(lm);
    S.orbitEarth = new T.Group(); ob.add(S.orbitEarth);
    S.E2 = makeEarth(E, S.orbitEarth, 3); S.E2.mat.uniforms.amb.value = .45;
    S.lE = label(E, 'EARTH', '#9cc8ff'); S.lE.scale.set(10, 2.5, 1); ob.add(S.lE);
    S.trail = new T.Mesh(new T.BoxGeometry(1, .35, .35), new T.MeshBasicMaterial({ color: 0xff4030, transparent: true, opacity: .85 })); ob.add(S.trail);
  }
  function orbitCam(E, u, near, back, side) { // camera beside Earth, looking past it toward the Sun
    const ep = S.orbitEarth.position, o = ep.clone().normalize(), pr = new T.Vector3(-o.z, 0, o.x);
    const c = ep.clone().add(o.clone().multiplyScalar(back)).add(pr.clone().multiplyScalar(side + u * 3)).add(new T.Vector3(0, near, 0));
    const tg = ep.clone().sub(o.clone().multiplyScalar(5)).add(new T.Vector3(0, -2.5, 0));
    E.look(c.x, c.y, c.z, tg.x, tg.y, tg.z, 48);
  }
  function orbitState(E, th, x) { // th: angle on the ring before the stop, x: fraction of the distance left
    const r = RO * x; S.orbitEarth.position.set(Math.cos(th) * r, 0, -Math.sin(th) * r);
    S.E2.mat.uniforms.sunDir.value.copy(S.orbitEarth.position).negate().normalize();
    S.lE.position.copy(S.orbitEarth.position).add(new T.Vector3(0, 4.6, 0));
    const len = RO - r; S.trail.visible = len > .3; S.trail.scale.x = Math.max(len, .01); S.trail.position.set((RO + r) / 2, 0, 0);
  }

  /* ================= GROUND: farm under a growing Sun / boiling sea ================= */
  const skyFS = `uniform vec3 sd;uniform float sz,heat;varying vec3 vWP;
    void main(){vec3 d=normalize(vWP);float k=smoothstep(-.05,.5,d.y);
      vec3 top=mix(vec3(.16,.42,.82),vec3(.42,.22,.12),heat),hor=mix(vec3(.66,.8,.94),vec3(.95,.55,.26),heat);
      vec3 c=mix(hor,top,k);float a=acos(clamp(dot(d,sd),-1.,1.));
      c+=vec3(1.,.62,.28)*exp(-a/(sz*2.2))*(.25+.45*heat);
      float disc=smoothstep(sz*1.03,sz*.97,a);
      c=mix(c,mix(vec3(1.,.9,.68),vec3(1.,.66,.3),heat),disc);gl_FragColor=vec4(c,1.);}`;
  function buildGround(E) {
    S.skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { sd: { value: new T.Vector3(.15, .2, -1).normalize() }, sz: { value: .035 }, heat: { value: 0 } },
      vertexShader: 'varying vec3 vWP;void main(){vWP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: skyFS });
    const g = E.group('farm');
    g.add(new T.Mesh(new T.SphereGeometry(3000, 32, 16), S.skyMat));
    const fieldTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#cfcfcf'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = E.pick(['#bdbdbd', '#dedede', '#c6c6c6', '#e6e6e6']); c.fillRect(E.rnd() * w, E.rnd() * h, E.R2(40, 140), E.R2(40, 140)); } for (let i = 0; i < 3000; i++) { c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(E.rnd() * w, E.rnd() * h, 3, 3); } });
    fieldTex.wrapS = fieldTex.wrapT = T.RepeatWrapping; fieldTex.repeat.set(30, 30);
    S.fieldMat = E.std(0x6fae4a, { map: fieldTex, roughness: .95 });
    E.mesh(new T.PlaneGeometry(6000, 6000), S.fieldMat, g).rotation.x = -Math.PI / 2;
    // crop rows
    S.cropMat = E.std(0x5fa83a, { roughness: .8 });
    const n = 1800; S.crops = new T.InstancedMesh(new T.ConeGeometry(.28, 1.3, 7), S.cropMat, n); S.crops.castShadow = true; g.add(S.crops); S.cropBase = [];
    for (let i = 0; i < n; i++) S.cropBase.push([(i % 60) * 1.1 - 33 + E.R2(-.15, .15), -Math.floor(i / 60) * 1.6 - 4, E.R2(.8, 1.2), E.R2(0, 6.28)]);
    // farmhouse, barn, silo, trees, hills
    const house = new T.Group(); house.position.set(-14, 0, -46); g.add(house);
    E.mesh(new T.RoundedBoxGeometry(9, 5, 7, 3, .3), E.std(0xefe3cc, { roughness: .7 }), house, 0, 2.5, 0);
    const roof = E.mesh(new T.CylinderGeometry(4.6, 4.6, 9.6, 3), E.std(0x9b3b2a, { roughness: .6 }), house, 0, 6.2, 0); roof.rotation.z = Math.PI / 2; roof.scale.set(1, 1, .9);
    [-2.5, 2.5].forEach(x => E.mesh(new T.BoxGeometry(1.4, 1.4, .1), E.std(0x2a3b4d, { roughness: .2 }), house, x, 3, 3.52));
    const barn = new T.Group(); barn.position.set(16, 0, -62); g.add(barn);
    E.mesh(new T.RoundedBoxGeometry(12, 7, 10, 3, .3), E.std(0xa8322a, { roughness: .7 }), barn, 0, 3.5, 0);
    const br = E.mesh(new T.CylinderGeometry(6.4, 6.4, 12.6, 3), E.std(0x3d3d3d, { roughness: .6 }), barn, 0, 9, 0); br.rotation.z = Math.PI / 2; br.scale.set(1, 1, .8);
    E.mesh(new T.CylinderGeometry(2.4, 2.4, 14, 24), E.std(0xb8bcc0, { roughness: .4, metalness: .5 }), barn, 9, 7, -1);
    E.mesh(new T.SphereGeometry(2.4, 24, 12, 0, 6.283, 0, 1.57), E.std(0xb8bcc0, { roughness: .4, metalness: .5 }), barn, 9, 14, -1);
    S.leaves = [E.std(0x3f8a3a, { roughness: .8 }), E.std(0x4f9a3f, { roughness: .8 })];
    const bark = E.std(0x6b4a2f), ico = new T.IcosahedronGeometry(1, 2);
    for (let i = 0; i < 40; i++) { const t = new T.Group(); t.position.set(E.R2(-90, 90), 0, E.R2(-140, -36)); if (Math.abs(t.position.x + 14) < 9 && t.position.z > -56) continue; g.add(t); E.mesh(new T.CylinderGeometry(.3, .4, 3.4, 8), bark, t, 0, 1.7, 0); for (let k = 0; k < 3; k++) E.mesh(ico, E.pick(S.leaves), t, E.R2(-.7, .7), 4 + k * .8, E.R2(-.7, .7)).scale.setScalar(E.R2(1.4, 2.1)); }
    S.hillMat = E.std(0x5e8f48, { roughness: 1 });
    for (let i = 0; i < 12; i++) { const m = E.mesh(new T.SphereGeometry(1, 32, 16), S.hillMat, g, -600 + i * 110 + E.R2(-30, 30), -5, -420 + E.R2(-60, 40)); m.scale.set(E.R2(90, 160), E.R2(30, 70), 60); }
    // heat shimmer / dust
    const dn = 900, dp = new Float32Array(dn * 3); S.dust = []; for (let i = 0; i < dn; i++) S.dust.push([E.R2(-60, 60), E.R2(.2, 14), E.R2(-80, 0), E.rnd()]);
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
    S.dustPts = new T.Points(dg, new T.PointsMaterial({ color: 0xe8c48a, size: .35, transparent: true, opacity: 0, depthWrite: false })); g.add(S.dustPts);

    // the sea
    const sea = E.group('sea');
    sea.add(new T.Mesh(new T.SphereGeometry(3000, 32, 16), S.skyMat));
    const geo = new T.PlaneGeometry(900, 900, 180, 180); geo.rotateX(-Math.PI / 2);
    S.water = new T.Mesh(geo, E.std(0x0f4f73, { roughness: .25, metalness: .1 })); S.water.receiveShadow = true; sea.add(S.water);
    S.waterBase = geo.attributes.position.array.slice();
    // rocky shore
    const rk = E.std(0x6d5d50, { roughness: .95 });
    for (let i = 0; i < 26; i++) { const m = E.mesh(new T.DodecahedronGeometry(E.R2(2, 6), 1), rk, sea, E.R2(-50, -20), E.R2(-1, 1), E.R2(-40, 20)); m.rotation.set(E.rnd(), E.rnd(), E.rnd()); }
    const sn = 2600, sp = new Float32Array(sn * 3); S.steam = []; for (let i = 0; i < sn; i++) S.steam.push([E.R2(-120, 120), E.R2(-200, 30), E.rnd(), E.R2(.6, 1.4)]);
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
    S.steamPts = new T.Points(sg, new T.PointsMaterial({ map: S.dot, color: 0xb8aea4, size: 6, transparent: true, opacity: 0, depthWrite: false })); sea.add(S.steamPts);
    const bn = 1500, bp = new Float32Array(bn * 3); S.bub = []; for (let i = 0; i < bn; i++) S.bub.push([E.R2(-60, 60), E.R2(-120, 30), E.rnd()]);
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3));
    S.bubPts = new T.Points(bg, new T.PointsMaterial({ map: S.dot, color: 0xffffff, size: .9, transparent: true, opacity: 0, depthWrite: false })); sea.add(S.bubPts);
  }
  const C = (a, b, u) => new T.Color(a).lerp(new T.Color(b), u);
  function farm(E, heat, scorch) { // heat 0..1 drought, scorch 0..1 burnt
    S.skyMat.uniforms.heat.value = Math.min(1, heat * .7 + scorch * .3);
    const g = C(0x6fae4a, 0xc9a24f, heat).lerp(new T.Color(0x4a3020), scorch);
    S.fieldMat.color.copy(g); S.hillMat.color.copy(C(0x5e8f48, 0xb08a4a, heat).lerp(new T.Color(0x45301f), scorch));
    S.cropMat.color.copy(C(0x5fa83a, 0xb58a3a, heat).lerp(new T.Color(0x2a1d14), scorch));
    S.leaves.forEach((m, i) => m.color.copy(C(i ? 0x4f9a3f : 0x3f8a3a, 0x9a7a35, heat).lerp(new T.Color(0x2b2018), scorch)));
    const m = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), p = new T.Vector3();
    S.cropBase.forEach((b, i) => { const droop = heat * .5 + scorch * .3; q.setFromEuler(new T.Euler(droop * Math.sin(b[3]) * .9, 0, droop * Math.cos(b[3]) * .9)); sc.set(1, b[2] * (1 - droop * .55), 1); p.set(b[0], .6 * b[2] * (1 - droop * .55), b[1]); m.compose(p, q, sc); S.crops.setMatrixAt(i, m); });
    S.crops.instanceMatrix.needsUpdate = true;
    const dp = S.dustPts.geometry.attributes.position; S.dust.forEach((d, i) => dp.array.set([d[0] + Math.sin(E.t * .8 + i) * 2, d[1] + Math.sin(E.t * 1.3 + d[3] * 9) * .6, d[2]], i * 3)); dp.needsUpdate = true;
    S.dustPts.material.opacity = .6 * Math.max(heat - .3, scorch);
  }
  function seaAnim(E, boil) {
    const pos = S.water.geometry.attributes.position, b = S.waterBase, t = E.t;
    for (let i = 0; i < pos.count; i++) { const x = b[i * 3], z = b[i * 3 + 2]; pos.array[i * 3 + 1] = Math.sin(x * .12 + t * 1.6) * .5 + Math.sin(z * .17 - t * 1.2) * .4 + boil * (Math.sin(x * .9 + t * 9) * Math.sin(z * .8 - t * 7)) * .35; }
    pos.needsUpdate = true; S.water.geometry.computeVertexNormals();
    S.water.material.color.copy(C(0x0f4f73, 0x5a6a6a, boil));
    const sp = S.steamPts.geometry.attributes.position; S.steam.forEach((s, i) => { const k = frac(s[2] + t * .12 * s[3]); sp.array.set([s[0] + Math.sin(t * .5 + i) * 3, k * 45, s[1]], i * 3); }); sp.needsUpdate = true;
    S.steamPts.material.opacity = .22 * boil;
    const bp = S.bubPts.geometry.attributes.position; S.bub.forEach((s, i) => { const k = frac(s[2] + t * 1.5); bp.array.set([s[0], .6 + k * .8, s[1]], i * 3); }); bp.needsUpdate = true;
    S.bubPts.material.opacity = .8 * boil;
  }

  /* ================= SHOTS ================= */
  function stopT() { return TL.beats[0].t1 - .9; }
  function space(E) { E.only('space'); E.scene.background = new T.Color(0x000000); }
  function orbitV(E) { E.only('orbit'); E.scene.background = new T.Color(0x000000); }
  function farmV(E) { E.only('farm'); E.scene.background = null; }
  function seaV(E) { E.only('sea'); E.scene.background = null; }
  function sunSize(x) { return .035 / Math.max(x, .2); }
  function spin1(E) { S.E1.spin.rotation.y = .3 + E.t * .02; S.E1.cmat.uniforms.off.value = -E.t * .004; }

  const beats = [
    [ // hook: Earth racing around the Sun, then it halts
      (E, u, s) => { orbitV(E); const st = stopT(), th = Math.min(0, (E.t - st) * .3); orbitState(E, th, 1);
        S.E2.spin.rotation.y = E.t * .6; const ep = S.orbitEarth.position; E.look(ep.x + 52 - u * 4, 40, ep.z + 34, ep.x * .5, -6, ep.z * .5, 48);
        const after = E.t - st; if (after > 0) { E.shake = 1.1 * Math.exp(-after * 3); E.flash = .6 * Math.exp(-after * 14); } },
      (E, u, s) => { space(E); placeSun(800); setEarth(S.E1, 0, 0, 0, 0); tear(E, 0, 0); spin1(E);
        E.move([-30, 12, 64], [-26, 10, 58], [0, 0, 0], [0, 0, 0], E.ease(u), 40);
        const after = E.t - stopT(); if (after > 0) { E.shake = 1.2 * Math.exp(-after * 3); E.flash = .7 * Math.exp(-after * 14); } }
    ],
    [ // day 1: falling straight in
      (E, u, s) => { orbitV(E); const x = xAtDay(dayNow(E)); orbitState(E, 0, x); S.E2.spin.rotation.y = E.t * .3;
        E.move([104, 52, 40], [98, 48, 36], [42, -6, -2], [40, -6, -2], E.ease(u), 48); },
      (E, u, s) => { farmV(E); farm(E, 0, 0); S.skyMat.uniforms.sz.value = sunSize(1);
        E.move([-6, 6, 26], [4, 6.5, 24], [0, 7, -40], [2, 8, -40], E.ease(u), 50); }
    ],
    [ // day 21: heat, crops fail
      (E, u, s) => { farmV(E); farm(E, E.lp(.35, .75, u), 0); S.skyMat.uniforms.sz.value = sunSize(xAtDay(dayNow(E)));
        E.move([18, 7, 30], [10, 6.5, 26], [-4, 6, -40], [-4, 6, -40], E.ease(u), 52); E.tint = [1.06, 1, .92]; },
      (E, u, s) => { farmV(E); farm(E, .8, 0); S.skyMat.uniforms.sz.value = sunSize(xAtDay(dayNow(E)));
        E.move([-10, 3.4, 10], [-8, 3.6, 8], [12, 5, -30], [12, 6, -30], E.ease(u), 56); E.tint = [1.08, .99, .9]; },
      (E, u, s) => { space(E); placeSun(800 * xAtDay(dayNow(E))); setEarth(S.E1, .45, 0, 0, .1); tear(E, 0, 0); spin1(E);
        E.move([-36, 14, 60], [-30, 10, 56], [0, 0, 0], [0, 0, 0], E.ease(u), 40); E.tint = [1.05, 1, .94]; }
    ],
    [ // day 41: past Venus
      (E, u, s) => { orbitV(E); const x = xAtDay(dayNow(E)); orbitState(E, 0, x); S.E2.spin.rotation.y = E.t * .3; setEarth(S.E2, .6, .2, 0, .2);
        E.move([95, 60, 34], [90, 56, 30], [30, 0, -4], [28, 0, -4], E.ease(u), 50); },
      (E, u, s) => { orbitV(E); const x = xAtDay(dayNow(E)); orbitState(E, 0, x); S.E2.spin.rotation.y = E.t * .3;
        E.move([72, 40, 48], [66, 38, 42], [34, 0, -4], [34, 0, -4], E.ease(u), 48); E.tint = [1.06, 1, .93]; }
    ],
    [ // day 47: oceans boil
      (E, u, s) => { seaV(E); S.skyMat.uniforms.heat.value = .9; S.skyMat.uniforms.sz.value = sunSize(xAtDay(dayNow(E))); seaAnim(E, E.lp(.6, 1, u));
        E.move([10, 6, 40], [8, 6, 34], [25, 24, -60], [23, 24, -60], E.ease(u), 52); E.tint = [1.08, .97, .9]; E.shake = .15; },
      (E, u, s) => { seaV(E); S.skyMat.uniforms.heat.value = .95; seaAnim(E, 1);
        E.move([-6, 3.5, 20], [-3, 4, 16], [14, 16, -80], [16, 17, -80], E.ease(u), 56); E.tint = [1.1, .96, .88]; E.shake = .2; },
      (E, u, s) => { space(E); placeSun(800 * xAtDay(dayNow(E))); setEarth(S.E1, .8, E.lp(.5, 1, u), 0, .8); tear(E, 0, 0); spin1(E);
        E.move([-34, 12, 62], [-29, 9, 56], [0, 0, 0], [0, 0, 0], E.ease(u), 40); E.tint = [1.08, .98, .9]; }
    ],
    [ // day 57: past Mercury
      (E, u, s) => { orbitV(E); const x = xAtDay(dayNow(E)); orbitState(E, 0, x); S.E2.spin.rotation.y = E.t * .3; setEarth(S.E2, 1, 1, .3, .6);
        E.move([62, 44, 42], [56, 40, 38], [14, 0, 0], [12, 0, 0], E.ease(u), 48); E.tint = [1.1, .97, .9]; E.shake = .2; },
      (E, u, s) => { farmV(E); farm(E, 1, E.lp(.6, 1, u)); S.skyMat.uniforms.sz.value = sunSize(xAtDay(dayNow(E)));
        E.move([4, 8, 34], [0, 7, 28], [0, 9, -40], [0, 10, -40], E.ease(u), 54); E.tint = [1.14, .94, .84]; E.shake = .3; }
    ],
    [ // day 64: melted, torn apart
      (E, u, s) => { space(E); placeSun(140); setEarth(S.E1, 1, 1, E.lp(.5, 1, u), 0); tear(E, 0, 0); spin1(E);
        E.move([-40, 10, 52], [-34, 8, 48], [0, 0, 0], [0, 0, 0], E.ease(u), 40); E.tint = [1.12, .95, .86]; E.shake = .4; },
      (E, u, s) => { space(E); placeSun(110); setEarth(S.E1, 1, 1, 1, 0); tear(E, E.easeOut(u), s); spin1(E);
        E.move([-66, 18, 26], [-72, 20, 18], [0, 0, 0], [0, 0, 0], E.ease(u), 48); E.tint = [1.14, .94, .84]; E.shake = .7; },
      (E, u, s) => { space(E); placeSun(110); setEarth(S.E1, 1, 1, 1, 0); tear(E, .9 + u * .3, s + 1); spin1(E);
        E.move([-74, 26, 64], [-80, 30, 72], [-8, 0, 12], [-8, 0, 12], E.ease(u), 46); E.tint = [1.16, .93, .82]; E.shake = .9; }
    ]
  ];

  function setup(E) {
    T = E.THREE; E_ = E;
    const hemi = new T.HemisphereLight(0xd6e8ff, 0x4a3b2a, .5); E.scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff0d8, .95); sun.position.set(-60, 110, 70); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -100, right: 100, top: 100, bottom: -100, far: 500 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006;
    E.scene.add(sun); E.scene.add(sun.target);
    S.tex = earthTextures(E); S.sunMap = sunTex(E); S.dot = softDot(E);
    buildSpace(E); buildOrbit(E); buildGround(E);
  }
  return { setup, beats };
})();
