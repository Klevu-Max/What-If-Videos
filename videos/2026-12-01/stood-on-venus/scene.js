/* What if you stood on the surface of Venus? (v2 escalation short) */
const SCENE = (() => {
  const S = {};
  let T;
  const frac = x => x - Math.floor(x);
  const VS = 'varying vec3 vWP;void main(){vWP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const skyFS = `uniform vec3 top,hor,sunC;uniform float heat;varying vec3 vWP;
    void main(){vec3 d=normalize(vWP);float k=smoothstep(-.1,.6,d.y);vec3 c=mix(hor,top,k);
      float s=pow(max(dot(d,normalize(vec3(-.4,.35,-1.))),0.),12.);c+=sunC*s*.35;
      c=mix(c,c*vec3(1.15,.8,.6),heat);gl_FragColor=vec4(c,1.);}`;

  /* ================= textures ================= */
  function rockTex(E, base, dark) {
    return E.canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2500; i++) { g.fillStyle = E.pick([dark, '#7a5236', '#a8774c', '#5e3b26']); g.globalAlpha = .35; g.fillRect(E.rnd() * w, E.rnd() * h, 2 + E.rnd() * 7, 2 + E.rnd() * 7); }
      g.globalAlpha = .7; g.strokeStyle = '#3a2416'; g.lineWidth = 2;
      for (let i = 0; i < 70; i++) { g.beginPath(); let x = E.rnd() * w, y = E.rnd() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += E.R2(-40, 40); y += E.R2(-40, 40); g.lineTo(x, y); } g.stroke(); }
    });
  }

  /* ================= SURFACE ================= */
  function buildSurface(E) {
    const g = E.group('surface');
    S.skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x9a5a22) }, hor: { value: new T.Color(0xe8a85a) }, sunC: { value: new T.Color(0xffe0a0) }, heat: { value: 0 } }, vertexShader: VS, fragmentShader: skyFS });
    g.add(new T.Mesh(new T.SphereGeometry(3000, 32, 16), S.skyMat));
    const tex = rockTex(E, '#8a5a36', '#4a2c1a'); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(40, 40);
    const geo = new T.PlaneGeometry(2400, 2400, 220, 220); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z);
      let h = E.fbm3(x * .01, 0, z * .01, 4) * 2.2 + E.fbm3(x * .08, 2, z * .08, 2) * .35;
      h *= E.ss(4, 30, r);
      const vx = x + 350, vz = z + 900; h += Math.max(0, 140 - Math.hypot(vx, vz) * .35) ; // distant volcano
      h += E.ss(500, 1100, r) * (E.fbm3(x * .004, 5, z * .004, 3) * .5 + .5) * 90;
      p.setY(i, h);
    }
    geo.computeVertexNormals();
    E.mesh(geo, E.std(0xffffff, { map: tex, roughness: .95 }), g);
    // flat basalt slabs (Venera saw plate-like rocks)
    const slabM = [E.std(0x6e4428, { roughness: .9 }), E.std(0x5a3620, { roughness: .9 }), E.std(0x84553a, { roughness: .9 })];
    for (let i = 0; i < 140; i++) {
      const a = E.rnd() * 6.283, r = E.R2(14, 120), s = E.R2(.6, 3.2);
      const m = E.mesh(new T.RoundedBoxGeometry(s * E.R2(1, 2.2), s * E.R2(.15, .35), s * E.R2(1, 2), 2, s * .08), E.pick(slabM), g, Math.cos(a) * r, .05, Math.sin(a) * r);
      m.rotation.set(E.R2(-.15, .15), E.rnd() * 6.283, E.R2(-.15, .15));
    }
    // acid cloud deck overhead, streaming with the wind
    const ctex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#c07a34'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = E.rnd() * w, y = E.rnd() * h, r = E.R2(10, 50); const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, E.pick(['rgba(255,214,140,.5)', 'rgba(232,170,90,.5)', 'rgba(150,84,36,.45)'])); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); } });
    ctex.wrapS = ctex.wrapT = T.RepeatWrapping; ctex.repeat.set(6, 6); S.deckTex = ctex;
    const deck = new T.Mesh(new T.PlaneGeometry(3000, 3000), new T.MeshBasicMaterial({ map: ctex, side: T.DoubleSide, transparent: true, opacity: .9, fog: false }));
    deck.rotation.x = Math.PI / 2; deck.position.y = 90; g.add(deck);
    // the visitor in a suit
    S.you = new T.Group(); g.add(S.you);
    const suit = E.std(0xeeeae4, { roughness: .5 }), dark = E.std(0x3a3d44, { roughness: .6 });
    E.mesh(new T.RoundedBoxGeometry(.9, 1.1, .55, 3, .22), suit, S.you, 0, 1.45, 0);
    E.mesh(new T.RoundedBoxGeometry(.7, .5, .3, 3, .12), dark, S.you, 0, 1.55, -.38);
    S.helmet = E.mesh(new T.SphereGeometry(.36, 24, 18), suit, S.you, 0, 2.25, 0);
    S.visor = E.mesh(new T.SphereGeometry(.3, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2.2), E.std(0xffb030, { metalness: .9, roughness: .15 }), S.you, 0, 2.27, .1); S.visor.rotation.x = Math.PI / 2;
    [-.22, .22].forEach(x => { E.mesh(new T.CylinderGeometry(.15, .14, .9, 12), suit, S.you, x, .5, 0); E.mesh(new T.RoundedBoxGeometry(.32, .2, .45, 2, .08), dark, S.you, x, .1, .06); });
    S.arms = [-.58, .58].map(x => { const a = new T.Group(); a.position.set(x, 1.85, 0); S.you.add(a); E.mesh(new T.CylinderGeometry(.13, .12, .85, 12), suit, a, 0, -.42, 0); return a; });
    // inward pressure arrows
    S.arrows = new T.Group(); g.add(S.arrows);
    const am = new T.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: .9 });
    for (let i = 0; i < 14; i++) {
      const a = new T.Group(), ang = i / 14 * 6.283, y = .4 + (i % 4) * .6;
      const cone = new T.Mesh(new T.ConeGeometry(.16, .4, 12), am); cone.rotation.z = Math.PI / 2; cone.position.x = -.2; a.add(cone);
      const shaft = new T.Mesh(new T.CylinderGeometry(.05, .05, .7, 8), am); shaft.rotation.z = Math.PI / 2; shaft.position.x = .35; a.add(shaft);
      a.userData = { ang, y }; S.arrows.add(a);
    }
    // lead ingot that melts
    S.leadMat = E.std(0x8a8f98, { metalness: .85, roughness: .3, emissive: 0xff5a10, emissiveIntensity: 0 });
    S.lead = E.mesh(new T.RoundedBoxGeometry(1.4, .6, .7, 3, .1), S.leadMat, g, 8, .3, 8);
    S.puddle = E.mesh(new T.CylinderGeometry(1, 1, .04, 40), S.leadMat, g, 8, .03, 8);
    S.lead.castShadow = false;
    // Venera-style lander
    S.lander = new T.Group(); S.lander.position.set(-4, 0, -3); g.add(S.lander);
    const metal = E.std(0xb8bcc2, { metalness: .7, roughness: .35 }), gold = E.std(0xd9a441, { metalness: .8, roughness: .3 });
    S.landerMats = [metal, gold];
    E.mesh(new T.TorusGeometry(1.5, .25, 12, 40), metal, S.lander, 0, .35, 0).rotation.x = Math.PI / 2;
    E.mesh(new T.CylinderGeometry(1.1, 1.3, 1.6, 32), gold, S.lander, 0, 1.2, 0);
    E.mesh(new T.SphereGeometry(1.1, 32, 20, 0, 6.283, 0, Math.PI / 2), metal, S.lander, 0, 2, 0);
    E.mesh(new T.CylinderGeometry(.08, .08, 1.8, 8), metal, S.lander, .5, 3.4, 0);
    S.dish = E.mesh(new T.SphereGeometry(.5, 20, 10, 0, 6.283, 0, 1.1), metal, S.lander, .5, 4.3, 0); S.dish.rotation.x = Math.PI;
    for (let i = 0; i < 8; i++) { const pt = E.mesh(new T.RoundedBoxGeometry(.9, .08, .5, 2, .03), metal, S.lander, Math.cos(i * .785) * 1.9, .25, Math.sin(i * .785) * 1.9); pt.rotation.y = -i * .785; }
    S.beacon = E.mesh(new T.SphereGeometry(.14, 12, 8), new T.MeshBasicMaterial({ color: 0x40ff70 }), S.lander, -.4, 3, .7);
    // heat shimmer / drifting dust
    const n = 2500, dp = new Float32Array(n * 3); S.dust = [];
    for (let i = 0; i < n; i++) S.dust.push([E.R2(-60, 60), E.rnd(), E.R2(-60, 40), E.R2(.5, 1.5)]);
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
    S.dustPts = new T.Points(dg, new T.PointsMaterial({ color: 0xffc070, size: .12, transparent: true, opacity: .6, depthWrite: false })); g.add(S.dustPts);
  }
  function surf(E, heat, wind) {
    E.only('surface'); E.scene.fog = new T.FogExp2(new T.Color(0xc98a48).lerp(new T.Color(0xd8642a), heat), .012 + heat * .004);
    S.skyMat.uniforms.heat.value = heat;
    const dp = S.dustPts.geometry.attributes.position;
    S.deckTex.offset.x = E.t * wind * .004;
    S.dust.forEach((d, i) => { const x = ((d[0] + E.t * wind * d[3] + 60) % 120 + 120) % 120 - 60; dp.array.set([x, d[1] * 12 + Math.sin(E.t * 2 + i) * .3, d[2]], i * 3); }); dp.needsUpdate = true;
    S.arrows.visible = false; S.you.visible = true; S.lead.visible = S.puddle.visible = false; S.lander.visible = false;
    S.arms.forEach((a, i) => a.rotation.z = (i ? -1 : 1) * (.12 + Math.sin(E.t * 1.5 + i) * .04));
  }

  /* ================= CLOUD DESCENT ================= */
  function buildClouds(E) {
    const g = E.group('clouds');
    S.cloudSky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0xb87a34) }, hor: { value: new T.Color(0x7a4418) }, sunC: { value: new T.Color(0xffffff) }, heat: { value: 0 } }, vertexShader: VS, fragmentShader: skyFS });
    g.add(new T.Mesh(new T.SphereGeometry(3000, 32, 16), S.cloudSky));
    const puffTex = E.canvasTex(128, 128, (c, w, h) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    S.cloudSprites = [];
    for (let i = 0; i < 260; i++) {
      const m = new T.SpriteMaterial({ map: puffTex, color: new T.Color().setHSL(E.R2(.07, .12), E.R2(.45, .75), E.R2(.35, .75)), transparent: true, opacity: E.R2(.25, .6), depthWrite: false, fog: false });
      const s = new T.Sprite(m); const y = E.R2(120, 560); const a = E.rnd() * 6.283, r = E.R2(14, 140); s.position.set(Math.cos(a) * r, y, Math.sin(a) * r - 20); s.scale.setScalar(E.R2(25, 80)); g.add(s);
    }
    // acid droplets streaking past
    S.dropBase = []; const n = 900, dp = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) S.dropBase.push([E.R2(-30, 30), E.rnd(), E.R2(-30, 10)]);
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
    S.drops = new T.LineSegments(dg, new T.LineBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: .55 })); g.add(S.drops);
    // the falling visitor (copy of the suit, simplified)
    S.faller = new T.Group(); g.add(S.faller);
    const suit = E.std(0xeeeae4, { roughness: .5 });
    E.mesh(new T.RoundedBoxGeometry(.9, 1.1, .55, 3, .22), suit, S.faller, 0, 0, 0);
    E.mesh(new T.SphereGeometry(.36, 24, 18), suit, S.faller, 0, .8, 0);
    const v = E.mesh(new T.SphereGeometry(.3, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2.2), E.std(0xffb030, { metalness: .9, roughness: .15 }), S.faller, 0, .82, .1); v.rotation.x = Math.PI / 2;
    [[-.6, .3, 1.1], [.6, .3, -1.1], [-.25, -1, .25], [.25, -1, -.25]].forEach(q => { const l = E.mesh(new T.CylinderGeometry(.14, .13, .9, 10), suit, S.faller, q[0], q[1], 0); l.rotation.z = q[2]; });
  }
  function drops(E, cx, cy, cz) {
    const p = S.drops.geometry.attributes.position;
    S.dropBase.forEach((d, i) => { const y = cy + (frac(d[1] + E.t * 1.4) - .5) * 60; p.array.set([cx + d[0], y, cz + d[2], cx + d[0], y + 2.2, cz + d[2]], i * 6); }); p.needsUpdate = true;
  }

  /* ================= DEEP OCEAN comparison ================= */
  function buildOcean(E) {
    const g = E.group('ocean');
    S.oceanSky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x1a6a9a) }, hor: { value: new T.Color(0x031426) }, sunC: { value: new T.Color(0x000000) }, heat: { value: 0 } }, vertexShader: VS, fragmentShader: skyFS });
    g.add(new T.Mesh(new T.SphereGeometry(3000, 32, 16), S.oceanSky));
    const n = 3000, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) p.set([E.R2(-40, 40), E.R2(-1100, 20), E.R2(-40, 20)], i * 3);
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(p, 3));
    g.add(new T.Points(pg, new T.PointsMaterial({ color: 0xbfe6ff, size: .12, transparent: true, opacity: .7, depthWrite: false })));
    // depth rings every 100 m
    S.depthRings = [];
    for (let d = 100; d <= 1000; d += 100) { const r = new T.Mesh(new T.TorusGeometry(6, .05, 6, 80), new T.MeshBasicMaterial({ color: d === 1000 ? 0xffd21f : 0x7fd0ff, transparent: true, opacity: .55 })); r.rotation.x = Math.PI / 2; r.position.y = -d; g.add(r); }
    // light rays from the surface
    const rayM = new T.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: .08, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
    for (let i = 0; i < 10; i++) { const r = new T.Mesh(new T.PlaneGeometry(3, 200), rayM); r.position.set(E.R2(-20, 20), -80, E.R2(-25, -5)); r.rotation.z = E.R2(-.2, .2); g.add(r); }
    S.diver = new T.Group(); g.add(S.diver);
    const suit = E.std(0xeeeae4, { roughness: .5 });
    E.mesh(new T.RoundedBoxGeometry(.9, 1.1, .55, 3, .22), suit, S.diver, 0, 0, 0);
    E.mesh(new T.SphereGeometry(.36, 24, 18), suit, S.diver, 0, .8, 0);
    const v = E.mesh(new T.SphereGeometry(.3, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2.2), E.std(0xffb030, { metalness: .9, roughness: .15 }), S.diver, 0, .82, .1); v.rotation.x = Math.PI / 2;
    [[-.6, -.1, .3], [.6, -.1, -.3], [-.25, -1, .1], [.25, -1, -.1]].forEach(q => { const l = E.mesh(new T.CylinderGeometry(.14, .13, .9, 10), suit, S.diver, q[0], q[1], 0); l.rotation.z = q[2]; });
    S.diverLight = new T.PointLight(0xffffff, .8, 12); S.diver.add(S.diverLight);
    // a whale for scale near the top
    const wm = E.std(0x2c3e50, { roughness: .6 });
    S.whale = new T.Group(); g.add(S.whale);
    const body = E.mesh(new T.SphereGeometry(1, 32, 20), wm, S.whale); body.scale.set(7, 1.6, 1.8);
    const tail = E.mesh(new T.RoundedBoxGeometry(1.2, .2, 4, 2, .08), wm, S.whale, -7.2, .2, 0);
  }

  /* ================= SPACE: Venus globe + orbit ================= */
  const gVS = `varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;void main(){vUv=uv;vWN=normalize(mat3(modelMatrix)*normal);vec4 wp=modelMatrix*vec4(position,1.);vWP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const gFS = `uniform sampler2D map;uniform vec3 sunDir;uniform float off;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vec3 c=texture2D(map,vUv+vec2(off,0.)).rgb;vec3 n=normalize(vWN);float l=smoothstep(-.1,.45,dot(n,sunDir));
      vec3 v=normalize(cameraPosition-vWP);float rim=pow(1.-max(dot(n,v),0.),3.);
      gl_FragColor=vec4(c*(l*.95+.03)+vec3(1.,.75,.4)*rim*l*.35,1.);}`;
  function venusTex(E) {
    const w = 512, h = 256, d = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) { const lat = (y / (h - 1) - .5) * Math.PI; for (let x = 0; x < w; x++) {
      const lon = x / w * 6.283, cx = Math.cos(lat) * Math.cos(lon), cy = Math.sin(lat), cz = Math.cos(lat) * Math.sin(lon);
      const n = E.fbm3(cx * 2, cy * 9, cz * 2, 5) * .5 + .5, m = E.fbm3(cx * 5 + 3, cy * 3, cz * 5, 3) * .5 + .5;
      const k = n * .7 + m * .3, i = (y * w + x) * 4;
      d[i] = 150 + k * 70; d[i + 1] = 100 + k * 70; d[i + 2] = 40 + k * 50; d[i + 3] = 255; } }
    const t = new T.DataTexture(d, w, h, T.RGBAFormat); t.wrapS = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
  }
  function buildSpace(E) {
    const sp = E.group('space');
    S.vmat = new T.ShaderMaterial({ uniforms: { map: { value: venusTex(E) }, sunDir: { value: new T.Vector3(0, 0, 1) }, off: { value: 0 } }, vertexShader: gVS, fragmentShader: gFS });
    S.venus = new T.Mesh(new T.SphereGeometry(10, 96, 64), S.vmat); sp.add(S.venus);
    S.marker = new T.Mesh(new T.SphereGeometry(.4, 16, 12), new T.MeshBasicMaterial({ color: 0xff3b30 })); S.marker.position.set(0, 0, 10.1); S.venus.add(S.marker);
    const n = 4000, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = E.rnd() * 2 - 1, a = E.rnd() * 6.283, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * 4000, u * 4000, Math.sin(a) * s * 4000], i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
    sp.add(new T.Points(g, new T.PointsMaterial({ color: 0xdfe6ff, size: 2, sizeAttenuation: false })));
    S.sun = new T.Mesh(new T.SphereGeometry(9, 48, 32), new T.MeshBasicMaterial({ color: 0xfff1cf })); sp.add(S.sun);
    S.sunGlow = new T.Mesh(new T.SphereGeometry(16, 32, 24), new T.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .2, depthWrite: false })); sp.add(S.sunGlow);
    S.orbitRing = new T.Mesh(new T.TorusGeometry(60, .22, 8, 256), new T.MeshBasicMaterial({ color: 0x9fc0ff, transparent: true, opacity: .8 })); S.orbitRing.rotation.x = Math.PI / 2; sp.add(S.orbitRing);
  }

  /* ================= SHOTS ================= */
  const B = i => TL.beats[i];
  const youAt = (E) => { S.you.position.set(0, 0, 0); S.you.rotation.y = .5; S.you.scale.set(1, 1, 1); };
  function noFog(E) { E.scene.fog = null; }
  const beats = [
    [ // hook: falling through the clouds
      (E, u) => { E.only('clouds'); E.scene.fog = new T.Fog(0x9a6028, 60, 500); const y = 500 - u * 120; S.faller.position.set(0, y, 0); S.faller.rotation.set(.3, E.t * .5, .4);
        drops(E, 0, y, 0); E.look(3, y + 2.5, 6.5, 0, y + 1.4, 0, 55); },
      (E, u) => { E.only('clouds'); E.scene.fog = new T.Fog(0x9a6028, 60, 500); const y = 330 - u * 160; S.faller.position.set(0, y, 0); S.faller.rotation.set(-.2, E.t * .6, -.3);
        drops(E, 0, y, 0); E.look(-2, y - 5, 5, 0, y + 2, 0, 60); }
    ],
    [ // 0 seconds: you land, acid clouds and winds above
      (E, u) => { surf(E, 0, 8); noFog(E); E.scene.fog = new T.FogExp2(0xc98a48, .012); youAt(E); const dy = Math.max(0, 6 * (1 - u * 2.5)); S.you.position.y = dy;
        E.move([5, 2.2, 7], [4, 2, 6], [0, 1.8, 0], [0, 1.5, 0], E.ease(u), 55); E.shake = dy < .1 && u < .5 ? .3 : 0; },
      (E, u) => { surf(E, 0, 10); youAt(E); S.you.visible = false; E.move([-3, 1.4, 5], [-2.5, 1.6, 4.5], [0, 3, -4], [0, 9, -8], E.ease(u), 65); },
      (E, u) => { surf(E, 0, 12); youAt(E); E.move([16, 9, 24], [13, 7, 20], [0, 3, 0], [0, 3, 0], E.ease(u), 50); }
    ],
    [ // seconds later: 92 bar pressing in
      (E, u, s) => { surf(E, .05, 6); youAt(E); S.arrows.visible = true; S.arrows.position.copy(S.you.position);
        S.arrows.children.forEach(a => { const r = 1.6 - .5 * E.ease(frac(s * 1.2 + a.userData.ang)); a.position.set(Math.cos(a.userData.ang) * r, a.userData.y, Math.sin(a.userData.ang) * r); a.rotation.y = -a.userData.ang; });
        E.move([4.5, 3, 5.5], [3.8, 2.6, 4.8], [0, 1.3, 0], [0, 1.3, 0], E.ease(u), 55); E.shake = .15; },
      (E, u, s) => { surf(E, .08, 6); youAt(E); S.arrows.visible = true; S.you.scale.set(1 - u * .04, 1 - u * .03, 1 - u * .04);
        S.arrows.children.forEach(a => { const r = 1.5 - .5 * E.ease(frac(s * 1.5 + a.userData.ang)); a.position.set(Math.cos(a.userData.ang) * r, a.userData.y, Math.sin(a.userData.ang) * r); a.rotation.y = -a.userData.ang; });
        E.move([-4.5, 2, 6], [-4, 2.1, 5.4], [0, 1.4, 0], [0, 1.4, 0], E.ease(u), 50); E.shake = .25; E.tint = [1.05, .98, .92]; }
    ],
    [ // seconds later: like 1 km underwater
      (E, u) => { E.only('ocean'); E.scene.fog = new T.FogExp2(0x062a44, .03); S.you.scale.set(1, 1, 1);
        const y = -40 - E.ease(u) * 420; S.diver.position.set(0, y, 0); S.diver.rotation.set(0, E.t * .3, .1); S.whale.position.set(-10, -30, -16);
        E.look(3, y + 1, 8, 0, y + .3, 0, 55); },
      (E, u) => { E.only('ocean'); E.scene.fog = new T.FogExp2(0x02101e, .04);
        const y = -520 - E.ease(u) * 480; S.diver.position.set(0, y, 0); S.diver.rotation.set(0, E.t * .3, .1);
        E.look(-3, y - 2, 7, 0, y + .3, 0, 55); E.tint = [.9, .95, 1.05]; }
    ],
    [ // minutes later: 460 °C melts lead
      (E, u) => { surf(E, .35 + u * .2, 4); S.you.scale.set(1, 1, 1); youAt(E); const m = E.ss(.1, 1, u) * .4; S.lead.scale.set(1 + m * .3, 1 - m * 1.5, 1 + m * .3); S.lead.position.y = .3 * (1 - m * 1.5);
        S.puddle.scale.set(.6 + m * 1.2, 1, .6 + m * 1.2); S.leadMat.emissiveIntensity = .15 + u * .3;
        S.lead.visible = S.puddle.visible = true; E.move([11, 2, 11.5], [10.4, 1.6, 10.8], [8, .3, 8], [8, .2, 8], E.ease(u), 50); E.tint = [1.08, .96, .86]; },
      (E, u) => { surf(E, .55 + u * .15, 4); youAt(E); const m = .4 + E.ss(0, 1, u) * .5; S.lead.scale.set(1 + m * .3, Math.max(.05, 1 - m * 1.5), 1 + m * .3); S.lead.position.y = .3 * Math.max(.05, 1 - m * 1.5);
        S.puddle.scale.set(.6 + m * 1.6, 1, .6 + m * 1.6); S.leadMat.emissiveIntensity = .45 + u * .3;
        S.lead.visible = S.puddle.visible = true; E.move([6, 1, 11], [6.5, .9, 10.5], [8, .1, 8], [8, .05, 8], E.ease(u), 45); E.tint = [1.1, .94, .82]; E.shake = .05; },
      (E, u) => { surf(E, .7, 5); youAt(E); S.lead.scale.set(1.3, .05, 1.3); S.lead.position.y = .02; S.puddle.scale.set(2.2, 1, 2.2); S.leadMat.emissiveIntensity = .8; S.lead.visible = S.puddle.visible = true;
        E.move([12, 6, 16], [11, 5, 14], [4, 1, 4], [4, 1.2, 4], E.ease(u), 55); E.tint = [1.12, .92, .8]; }
    ],
    [ // 2 hours: the lander dies
      (E, u) => { surf(E, .7, 4); S.you.visible = false; S.lander.visible = true;
        S.beacon.material.color.set(frac(E.t * 1.5) < .5 ? 0x40ff70 : 0x0a3015); S.landerMats[0].color.set(0xb8bcc2); S.dish.rotation.z = 0;
        E.move([3, 2.5, 6], [2, 2.2, 5], [-4, 2, -3], [-4, 2.2, -3], E.ease(u), 55); E.tint = [1.1, .93, .82]; },
      (E, u) => { surf(E, .8, 4); S.you.visible = false; S.lander.visible = true;
        const dead = u > .55; S.beacon.material.color.set(dead ? 0x220000 : (frac(E.t * 4) < .5 ? 0xff3020 : 0x300000));
        S.landerMats[0].color.set(new T.Color(0xb8bcc2).lerp(new T.Color(0x6a4a3a), u)); S.dish.rotation.z = E.ease(u) * .6;
        E.move([-11, 3.5, 4], [-10, 3, 3], [-4, 2.2, -3], [-4, 2, -3], E.ease(u), 50); E.tint = [1.12, .9, .78]; E.shake = dead ? .1 : 0; }
    ],
    [ // forever: one day longer than a year
      (E, u) => { E.only('space'); noFog(E); E.scene.background = new T.Color(0); S.orbitRing.visible = false; S.sun.visible = S.sunGlow.visible = false; S.venus.position.set(0, 0, 0); S.venus.scale.setScalar(1);
        S.vmat.uniforms.sunDir.value.set(.15, .35, 1).normalize(); S.venus.rotation.y = .4 - u * .15; S.vmat.uniforms.off.value = -E.t * .03;
        E.move([-6, 10, 66], [-4, 6, 60], [0, 0, 0], [0, 0, 0], E.ease(u), 40); },
      (E, u) => { E.only('space'); noFog(E); S.orbitRing.visible = true; S.sun.visible = S.sunGlow.visible = true;
        const a = E.ease(u) * Math.PI * 1.9; S.venus.position.set(Math.cos(a) * 60, 0, Math.sin(a) * 60); S.venus.scale.setScalar(.5);
        S.venus.rotation.y = -a * 225 / 243 * .2; S.vmat.uniforms.sunDir.value.copy(S.venus.position).negate().normalize();
        E.look(0, 120, 150, 0, -10, 0, 50); }
    ]
  ];

  function setup(E) {
    T = E.THREE;
    const hemi = new T.HemisphereLight(0xffd9a0, 0x5a3218, .5); E.scene.add(hemi);
    const sun = new T.DirectionalLight(0xffd8a8, .95); sun.position.set(-40, 80, 50); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 300 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006;
    E.scene.add(sun); E.scene.add(sun.target);
    buildSurface(E); buildClouds(E); buildOcean(E); buildSpace(E);
  }
  return { setup, beats };
})();
