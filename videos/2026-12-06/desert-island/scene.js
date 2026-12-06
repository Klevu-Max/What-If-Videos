/* What if you were stranded on a desert island? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  // island height: beach ring, green interior hill, sloping seabed out to a reef ring
  function IH(E, x, z) {
    const r = Math.hypot(x, z);
    let h = 3.0 * E.ss(25, 8, r) + 8.5 * Math.exp(-((x + 5) * (x + 5) + (z + 9) * (z + 9)) / 140) + E.fbm3(x * .05, z * .05, 1.7, 4) * 1.6 * E.ss(19, 9, r);
    h -= .4 + (r - 25) * .07 * E.ss(24, 30, r);
    h = Math.max(h, -3.2) + E.ss(6, 0, Math.abs(r - 62)) * 2.6 + E.fbm3(x * .2, z * .2, 4.4, 3) * .35 * E.ss(10, 0, Math.abs(r - 62));
    return h;
  }
  function vcolor(geo, f) { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; } geo.setAttribute('color', new T.BufferAttribute(c, 3)); }
  function blobGeo(E, seed, det, sq) { const g = new T.IcosahedronGeometry(1, det || 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + E.fbm3(x * 1.4 + seed, y * 1.4, z * 1.4, 4) * .55; p.setXYZ(i, x * n, y * n * (sq || .7), z * n); }
    g.computeVertexNormals(); return g; }
  const CAMP = [2, 16.5];

  function setup(E) {
    T = E.THREE;
    const g = E.group('isle');
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x3f86d6) }, hor: { value: new T.Color(0xd8e8ee) }, cloud: { value: new T.Color(0xffffff) }, cov: { value: .2 }, time: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 top,hor,cloud;uniform float cov,time;varying vec3 p;
        float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
        float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        float fb(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(q);q*=2.03;a*=.5;}return s;}
        void main(){vec3 d=normalize(p);float k=smoothstep(-.02,.45,d.y);vec3 c=mix(hor,top,k);
          vec2 uv=d.xz/(d.y+.12)*1.4+vec2(time*.012,0.);float cl=smoothstep(.62-cov*.3,.9-cov*.2,fb(uv));
          c=mix(c,cloud,cl*smoothstep(-.02,.15,d.y)*.85);gl_FragColor=vec4(c,1.);}` });
    g.add(new T.Mesh(new T.SphereGeometry(1800, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xd8e8ee, 90, 900);
    S.hemi = new T.HemisphereLight(0xf2f8ff, 0x7a6a4a, .55); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xfff2d8, .9); S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(S.sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 160 }); S.sun.shadow.camera.updateProjectionMatrix(); g.add(S.sun); g.add(S.sun.target);
    S.rim = new T.DirectionalLight(0xc8dcff, .2); S.rim.position.set(-30, 20, -40); g.add(S.rim);
    S.sunDisk = new T.Mesh(new T.SphereGeometry(14, 20, 14), new T.MeshBasicMaterial({ color: 0xfff0c0, fog: false })); g.add(S.sunDisk);
    S.moon = new T.Mesh(new T.SphereGeometry(10, 20, 14), new T.MeshBasicMaterial({ color: 0xe8ecf4, fog: false })); S.moon.position.set(-300, 260, -700); g.add(S.moon);
    S.stars = E.particles(1500, { color: 0xffffff, size: 3, opacity: .9 }); g.add(S.stars.pts);
    S.stars.set(s => { const a = s[0] * 6.283, y = .08 + s[1] * .9, r = 1500; return [Math.cos(a) * r * Math.sqrt(1 - y * y), y * r, Math.sin(a) * r * Math.sqrt(1 - y * y)]; });

    // ---- island terrain ----
    const ig = new T.PlaneGeometry(150, 150, 260, 260); ig.rotateX(-Math.PI / 2);
    { const p = ig.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, IH(E, p.getX(i), p.getZ(i))); ig.computeVertexNormals(); }
    const nr = ig.attributes.normal;
    vcolor(ig, (x, y, z, i) => { const v = E.fbm3(x * .1, z * .1, 2, 3) * .07, w = E.fbm3(x * .8, z * .8, 7, 2) * .04;
      const grass = E.ss(1.9, 2.8, y + v * 6) * E.ss(.75, .9, nr.getY(i)), wet = E.ss(.35, .05, y), under = E.ss(0, -.6, y);
      let c = [.76 + v + w, .69 + v + w, .54 + v + w];
      c = c.map((q, j) => E.lp(q, [.72, .62, .46][j], wet));
      c = c.map((q, j) => E.lp(q, [.84, .8, .66][j], under));
      const g2 = [.24 + v * 1.5, .42 + v * 2, .16 + v], rock = E.ss(.8, .6, nr.getY(i));
      c = c.map((q, j) => E.lp(q, g2[j], grass)); return c.map((q, j) => E.lp(q, [.42, .4, .36][j], rock * E.ss(1, 2.5, y))); });
    const sandTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { c.fillStyle = E.rnd() < .5 ? `rgba(110,90,60,${E.rnd() * .18})` : `rgba(255,255,250,${E.rnd() * .5})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1 + E.rnd() * 1.5, 1 + E.rnd() * 1.5); }
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(240,230,220,${.3 + E.rnd() * .4})`; c.beginPath(); c.ellipse(E.rnd() * w, E.rnd() * h, 2 + E.rnd() * 3, 1 + E.rnd() * 2, E.rnd() * 3, 0, 6.283); c.fill(); } });
    sandTex.wrapS = sandTex.wrapT = T.RepeatWrapping; sandTex.repeat.set(50, 50);
    S.land = new T.Mesh(ig, new T.MeshStandardMaterial({ vertexColors: true, map: sandTex, roughness: .92 })); S.land.receiveShadow = true; g.add(S.land);

    // ---- sea: colour from depth (turquoise lagoon, deep blue beyond the reef) ----
    const wg = new T.PlaneGeometry(260, 260, 210, 210); wg.rotateX(-Math.PI / 2);
    S.wBase = wg.attributes.position.array.slice(); const cnt = wg.attributes.position.count;
    S.wDepth = new Float32Array(cnt); S.wN = new Float32Array(cnt);
    for (let i = 0; i < cnt; i++) { S.wDepth[i] = -IH(E, S.wBase[i * 3], S.wBase[i * 3 + 2]); S.wN[i] = E.fbm3(S.wBase[i * 3] * .08, S.wBase[i * 3 + 2] * .08, 9.1, 3); }
    wg.setAttribute('color', new T.BufferAttribute(new Float32Array(cnt * 3), 3));
    const envTex = E.canvasTex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a92d6'); gr.addColorStop(.46, '#dcecf2'); gr.addColorStop(.5, '#a8d0cc'); gr.addColorStop(1, '#1a3a44'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(E.rnd() * w, 10 + E.rnd() * 40, 20 + E.rnd() * 30, 4 + E.rnd() * 5, 0, 0, 6.283); c.fill(); } });
    envTex.mapping = T.EquirectangularReflectionMapping;
    S.water = new T.Mesh(wg, new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .05, envMap: envTex, envMapIntensity: .45, transparent: true, opacity: .9 })); S.water.receiveShadow = true; g.add(S.water);
    S.sea = new T.Mesh(new T.PlaneGeometry(5000, 5000), new T.MeshStandardMaterial({ color: 0x0f4a78, roughness: .25, metalness: .1, envMap: envTex, envMapIntensity: .5 })); S.sea.rotation.x = -Math.PI / 2; S.sea.position.y = -.5; g.add(S.sea);

    // ---- palms ----
    const ringTex = E.canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#8a7356'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { c.fillStyle = 'rgba(50,38,25,.55)'; c.fillRect(0, y, w, 3); c.fillStyle = 'rgba(200,180,150,.3)'; c.fillRect(0, y + 4, w, 4); }
      for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(40,30,20,${E.rnd() * .3})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1, 4); } });
    ringTex.wrapS = ringTex.wrapT = T.RepeatWrapping; ringTex.repeat.set(1, 3);
    const trunkM = new T.MeshStandardMaterial({ map: ringTex, roughness: .9 });
    const leafTex = E.canvasTex(512, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#3f6a22'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
      for (let x = 10; x < w - 8; x += 9) { const L = (h / 2 - 4) * Math.sin(Math.PI * (x / w) * .95 + .1); [-1, 1].forEach(s => { const gr = c.createLinearGradient(x, h / 2, x + 30, h / 2 + s * L); gr.addColorStop(0, '#4f8a2c'); gr.addColorStop(1, '#7fae3c'); c.strokeStyle = gr; c.lineWidth = 5; c.beginPath(); c.moveTo(x, h / 2); c.quadraticCurveTo(x + 10, h / 2 + s * L * .5, x + 24, h / 2 + s * L); c.stroke(); }); } });
    const leafM = new T.MeshStandardMaterial({ map: leafTex, alphaTest: .4, side: T.DoubleSide, roughness: .7 });
    const huskTex = E.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#6b4a24'; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.strokeStyle = `rgba(${150 + E.rnd() * 60},${110 + E.rnd() * 40},60,${.3 + E.rnd() * .4})`; c.lineWidth = 1; c.beginPath(); const x = E.rnd() * w; c.moveTo(x, 0); c.lineTo(x + E.R2(-10, 10), h); c.stroke(); } });
    S.cocoM = new T.MeshStandardMaterial({ map: huskTex, roughness: .8 }); S.cocoG = blobGeo(E, 3, 2, 1.1);
    S.greenCocoM = E.std(0x6f8f2a, { roughness: .5 });
    S.palms = [];
    function palm(x, z, H, ldir, lean) {
      const pg = new T.Group(); pg.position.set(x, IH(E, x, z) - .1, z); g.add(pg);
      const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push(new T.Vector3(Math.cos(ldir) * lean * u * u * H, u * H, Math.sin(ldir) * lean * u * u * H)); }
      for (let k = 0; k < 10; k++) { const a = pts[k], b = pts[k + 1], len = a.distanceTo(b), r0 = .26 - k * .012, r1 = .26 - (k + 1) * .012;
        const m = E.mesh(new T.CylinderGeometry(r1, r0, len * 1.04, 12, 1), trunkM, pg); m.position.copy(a).add(b).multiplyScalar(.5);
        m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }
      const top = pts[10]; const crown = new T.Group(); crown.position.copy(top); pg.add(crown);
      E.mesh(new T.SphereGeometry(.3, 12, 10), trunkM, crown, 0, -.05, 0);
      const fr = [];
      for (let k = 0; k < 10; k++) { const len = E.R2(3.2, 4.2), fg = new T.PlaneGeometry(len, 1.1, 14, 1); fg.translate(len / 2, 0, 0);
        const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / len; p.setY(i, -u * u * 1.8 + Math.abs(p.getY(i)) * .25 + u * .7); p.setZ(i, p.getY(i) * 0 + (i % 2 ? 1 : -1) * .5 * Math.sin(u * 3.1) * .9 * (p.getZ(i) >= 0 ? 1 : 1)); }
        // flatten into a fan: plane's width axis is y before rotation, rebuild as x-z leaf
        for (let i = 0; i < p.count; i++) { const u = p.getX(i) / len, side = (Math.floor(i / 15) === 0 ? 1 : -1); p.setXYZ(i, p.getX(i), .6 * u - u * u * 2.1, side * .55 * Math.sin(u * 3.05)); }
        fg.computeVertexNormals();
        const piv = new T.Group(); piv.rotation.y = k / 10 * 6.283 + E.R2(-.2, .2); crown.add(piv);
        const f = E.mesh(fg, leafM, piv); f.rotation.x = E.R2(-.2, .2); f.castShadow = true; fr.push(piv); }
      for (let k = 0; k < 4; k++) { const a = k * 1.6 + E.R2(0, .5); const c = E.mesh(S.cocoG, k % 2 ? S.cocoM : S.greenCocoM, crown, Math.cos(a) * .3, -.32, Math.sin(a) * .3); c.scale.setScalar(.17); }
      S.palms.push({ crown, fr, ph: E.R2(0, 6) }); return pg;
    }
    [[-6, 13, 7.5, 1.6, .35], [8, 12, 8.5, 1.2, .3], [12.5, 6, 7, .5, .4], [-12, 8, 8, 2.6, .3], [-3, 9, 9.5, 1.9, .2], [4.5, 7, 9, 1, .15], [-16, -2, 7.5, 3.3, .35],
     [15, -4, 8, -.3, .3], [-9, -15, 8, 4, .25], [6, -14, 7, -1.2, .3], [0, -19, 7.5, -1.6, .3], [-19, -10, 7, 3.6, .3], [18, 10, 6.5, .7, .45], [-14, 14, 6.5, 2.3, .5],
     [10, 0, 9, .3, .2], [-6, 2, 10, 2, .1], [1, -6, 8.5, 1, .1], [-20, 4, 6.5, 3, .45]].forEach(q => palm(q[0], q[1], q[2], q[3], q[4]));
    // fallen coconuts on the beach
    for (let i = 0; i < 18; i++) { const a = E.R2(-.6, 2.6), r = E.R2(13, 19), x = Math.cos(a) * r, z = Math.sin(a) * r; const c = E.mesh(S.cocoG, i % 3 ? S.cocoM : S.greenCocoM, g, x, IH(E, x, z) + .1, z); c.scale.setScalar(.17); c.rotation.set(E.R2(0, 3), E.R2(0, 3), 0); }

    // bushes and rocks on the island interior
    const bushTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#3e6a26'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${60 + E.rnd() * 70},${110 + E.rnd() * 70},${30 + E.rnd() * 30},.8)`; c.beginPath(); c.ellipse(E.rnd() * w, E.rnd() * h, 3 + E.rnd() * 4, 1.5 + E.rnd() * 2, E.rnd() * 3, 0, 6.283); c.fill(); } });
    const bushM = new T.MeshStandardMaterial({ map: bushTex, roughness: .85 }), bushG = [0, 1, 2].map(k => blobGeo(E, k * 5.1, 3, .75));
    for (let i = 0; i < 70; i++) { const a = E.R2(0, 6.283), r = E.R2(3, 15), x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.hypot(x - CAMP[0], z - CAMP[1]) < 6) continue;
      const s = E.R2(.8, 1.9), m = E.mesh(bushG[i % 3], bushM, g, x, IH(E, x, z) + s * .3, z); m.scale.set(s * E.R2(1, 1.6), s, s * E.R2(1, 1.5)); m.rotation.y = E.R2(0, 6); }
    const rockTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7d776d'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${E.rnd() < .5 ? 40 : 200},${E.rnd() < .5 ? 38 : 195},${E.rnd() < .5 ? 34 : 185},${E.rnd() * .2})`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 2); } for (let i = 0; i < 20; i++) { c.strokeStyle = 'rgba(40,36,30,.35)'; c.beginPath(); c.moveTo(E.rnd() * w, E.rnd() * h); c.lineTo(E.rnd() * w, E.rnd() * h); c.stroke(); } });
    S.rockM = new T.MeshStandardMaterial({ map: rockTex, roughness: .9 }); S.rockG = [0, 1, 2, 3].map(k => blobGeo(E, k * 3.7 + 1, 3, .6));
    [[-15, 17, 2.2], [-17, 15, 1.4], [19, 13, 1.8], [21, 9, 1.2], [-22, -4, 2.4], [14, 17.5, .9]].forEach((q, i) => { const m = E.mesh(S.rockG[i % 4], S.rockM, g, q[0], IH(E, q[0], q[1]) + q[2] * .2, q[1]); m.scale.set(q[2] * 1.3, q[2], q[2]); m.rotation.y = i; });

    // ---- wrecked lifeboat on the beach (hero prop) ----
    const plankTex = E.canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#e8e2d4'; c.fillRect(0, 0, w, h); c.fillStyle = '#d24a2a'; c.fillRect(0, h * .72, w, h * .28);
      for (let y = 0; y < h; y += 22) { c.fillStyle = 'rgba(60,40,20,.45)'; c.fillRect(0, y, w, 2); }
      for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(120,90,60,${E.rnd() * .25})`; c.fillRect(E.rnd() * w, E.rnd() * h, 3 + E.rnd() * 6, 1); }
      for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(90,60,30,.5)'; c.beginPath(); c.arc(E.rnd() * w, E.rnd() * h, 2 + E.rnd() * 5, 0, 6.283); c.fill(); } });
    const boat = new T.Group(); boat.position.set(-4.5, IH(E, -4.5, 19.5) + .25, 19.5); boat.rotation.set(0, .55, .38); g.add(boat); S.boat = boat;
    { const hg = new T.SphereGeometry(1, 30, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); hg.scale(1.05, .62, 2.6);
      const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setX(i, p.getX(i) * (1 - Math.pow(Math.abs(z) / 2.6, 3) * .35)); } hg.computeVertexNormals();
      E.mesh(hg, new T.MeshStandardMaterial({ map: plankTex, roughness: .75, side: T.DoubleSide }), boat); }
    { const gw = new T.TorusGeometry(1, .05, 8, 48); gw.rotateX(Math.PI / 2); gw.scale(1.02, 1, 2.55); E.mesh(gw, E.std(0x6b4a2c, { roughness: .8 }), boat, 0, .02, 0); }
    const thwM = E.std(0x9a7a52, { roughness: .85 });
    [-1.3, 0, 1.2].forEach(z => E.mesh(new T.RoundedBoxGeometry(1.8 * (1 - Math.pow(Math.abs(z) / 2.6, 2) * .5), .06, .28, 2, .02), thwM, boat, 0, -.12, z));
    E.mesh(new T.RoundedBoxGeometry(.08, .12, 5.1, 2, .03), thwM, boat, 0, -.62, 0);
    for (let k = 0; k < 6; k++) { const a = E.mesh(new T.TorusGeometry(.4, .025, 6, 20, Math.PI * 1.2), E.std(0xd8c9a8, { roughness: .9 }), boat, .3, -.12, -.6 + k * .05); a.rotation.set(Math.PI / 2, 0, k * .3); }
    const oar = new T.Group(); oar.position.set(-2.4, IH(E, -2.4, 18) + .08, 18); oar.rotation.set(0, -.4, Math.PI / 2 - .03); g.add(oar);
    E.mesh(new T.CylinderGeometry(.04, .045, 2.6, 8), thwM, oar, 0, 0, 0); E.mesh(new T.RoundedBoxGeometry(.25, .7, .04, 2, .015), thwM, oar, 0, -1.55, 0);
    // life ring from the boat, half buried
    const ringT = E.canvasTex(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f1ea' : '#e2401c'; c.fillRect(i * w / 8, 0, w / 8, h); } });
    { const lr = E.mesh(new T.TorusGeometry(.34, .1, 12, 32), new T.MeshStandardMaterial({ map: ringT, roughness: .5 }), g, -1.6, IH(E, -1.6, 20.5) + .03, 20.5); lr.rotation.set(-Math.PI / 2 + .15, 0, 0); }

    // ---- camp: shelter, fire, SOS (appear as days pass) ----
    S.camp = new T.Group(); S.camp.position.set(CAMP[0], IH(E, CAMP[0], CAMP[1]), CAMP[1]); g.add(S.camp);
    const barkTex = E.canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#7a6044'; c.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(40,28,18,${E.rnd() * .5})`; c.fillRect(E.rnd() * w, 0, 1 + E.rnd() * 2, h); } });
    const poleM = new T.MeshStandardMaterial({ map: barkTex, roughness: .9 });
    S.shelter = new T.Group(); S.shelter.position.set(-2.6, 0, -1.8); S.shelter.rotation.y = .35; S.camp.add(S.shelter);
    const pole = (a, b, r) => { const len = a.distanceTo(b), m = E.mesh(new T.CylinderGeometry(r * .8, r, len, 7), poleM, S.shelter); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return m; };
    [-1.4, 1.4].forEach(x => { pole(new T.Vector3(x - .3, 0, 0), new T.Vector3(x, 1.9, 0), .06); pole(new T.Vector3(x + .3, 0, 0), new T.Vector3(x, 1.9, 0), .06); });
    pole(new T.Vector3(-1.8, 1.9, 0), new T.Vector3(1.8, 1.9, 0), .07);
    for (let x = -1.5; x <= 1.51; x += .5) pole(new T.Vector3(x, 1.95, 0), new T.Vector3(x, 0, -2.1), .045);
    // thatch: overlapping fronds laid on the slope
    for (let row = 0; row < 4; row++) for (let k = 0; k < 6; k++) { const fg = new T.PlaneGeometry(1.2, 1.1, 4, 1); const f = E.mesh(fg, leafM, S.shelter, -1.5 + k * .6 + E.R2(-.1, .1), 1.75 - row * .48, -.35 - row * .55); f.rotation.set(-Math.PI / 2 + .75 + E.R2(-.1, .1), 0, Math.PI / 2 + E.R2(-.25, .25)); }
    E.mesh(new T.PlaneGeometry(2.6, 1.6), new T.MeshStandardMaterial({ map: leafTex, alphaTest: .4, side: T.DoubleSide, color: 0xb0a070 }), S.shelter, 0, .02, -.9).rotation.x = -Math.PI / 2; // frond bedding
    // fire pit
    S.fire = new T.Group(); S.fire.position.set(.9, 0, .9); S.camp.add(S.fire);
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, m = E.mesh(S.rockG[k % 4], S.rockM, S.fire, Math.cos(a) * .55, .07, Math.sin(a) * .55); m.scale.set(.16, .13, .14); m.rotation.y = k; }
    for (let k = 0; k < 4; k++) { const l = E.mesh(new T.CylinderGeometry(.05, .06, .9, 7), poleM, S.fire, 0, .14, 0); l.rotation.set(Math.PI / 2 - .25, k * .8, 0); }
    S.emberM = new T.MeshStandardMaterial({ color: 0x2a1a10, emissive: 0xff5a10, emissiveIntensity: 0, roughness: .9 });
    E.mesh(blobGeo(E, 8, 2, .3), S.emberM, S.fire, 0, .03, 0).scale.set(.35, .2, .35);
    S.flame = E.particles(200, { color: 0xff7a20, size: .1, opacity: .5, additive: true }); S.fire.add(S.flame.pts);
    S.fireLight = new T.PointLight(0xff8a3a, 0, 9, 2); S.fireLight.position.set(0, .6, 0); S.fire.add(S.fireLight);
    // SOS written in stones
    S.sos = new T.Group(); S.sos.position.set(3.5, 0, 2.6); S.sos.rotation.y = -.2; S.camp.add(S.sos);
    const letters = { S: [[1, 0], [.5, -.1], [0, .25], [.3, .7], [.8, 1.1], [.9, 1.55], [.4, 1.8], [-.05, 1.65]], O: Array.from({ length: 10 }, (_, k) => [.45 + Math.cos(k / 10 * 6.283) * .5, .9 + Math.sin(k / 10 * 6.283) * .85]) };
    ['S', 'O', 'S'].forEach((L, li) => letters[L].forEach((q, k) => { const m = E.mesh(S.rockG[(k + li) % 4], S.rockM, S.sos, li * 1.5 + q[0], .05, q[1] - .9); m.scale.set(.15, .1, .13); m.rotation.y = k; }));
    // pile of opened coconut shells
    S.husks = new T.Group(); S.husks.position.set(-.6, 0, 1.6); S.camp.add(S.husks);
    const shellG = new T.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2); const shellIn = E.std(0xf2eee2, { roughness: .6, side: T.DoubleSide });
    for (let k = 0; k < 16; k++) { const m = E.mesh(shellG, k % 2 ? S.cocoM : shellIn, S.husks, E.R2(-.5, .5), .04, E.R2(-.4, .4)); m.scale.setScalar(.13); m.rotation.set(E.R2(1.5, 3.1), E.R2(0, 6), 0); }
    // tally marks scratched on a log seat
    const tallyTex = E.canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#8a6f50'; c.fillRect(0, 0, w, h); for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(40,28,18,${E.rnd() * .4})`; c.fillRect(E.rnd() * w, 0, 1, h); } c.strokeStyle = '#efe6d2'; c.lineWidth = 3;
      for (let k = 0; k < 40; k++) { const x = 20 + k * 11 + Math.floor(k / 5) * 8; if (k % 5 === 4) { c.beginPath(); c.moveTo(x - 48, 44); c.lineTo(x + 4, 18); c.stroke(); } else { c.beginPath(); c.moveTo(x, 14); c.lineTo(x - 2, 50); c.stroke(); } } });
    S.log = E.mesh(new T.CylinderGeometry(.2, .22, 2.4, 14), [new T.MeshStandardMaterial({ map: tallyTex, roughness: .85 }), poleM, poleM], S.camp, -.4, .2, -.1); S.log.rotation.set(0, .3, Math.PI / 2);

    // a crab and frigatebirds
    S.crab = new T.Group(); g.add(S.crab);
    { const cm = E.std(0xd0562a, { roughness: .5 }); E.mesh(blobGeo(E, 2, 2, .45), cm, S.crab).scale.set(.16, .12, .12);
      [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { const l = E.mesh(new T.CylinderGeometry(.012, .01, .2, 5), cm, S.crab, s * .14, .02, -.06 + k * .06); l.rotation.z = s * 1.1; }
        const cl = E.mesh(blobGeo(E, 5 + s, 1, .6), cm, S.crab, s * .08, .03, .17); cl.scale.set(.06, .04, .05);
        E.mesh(new T.SphereGeometry(.015, 6, 4), E.std(0x111111), S.crab, s * .04, .09, .08); }); }
    const wingShape = new T.Shape(); wingShape.moveTo(0, 0); wingShape.bezierCurveTo(.4, .15, .9, .05, 1.4, -.12); wingShape.lineTo(1.1, -.15); wingShape.bezierCurveTo(.7, -.1, .3, -.14, 0, -.22); wingShape.closePath();
    const wingG = new T.ShapeGeometry(wingShape, 12); wingG.rotateX(-Math.PI / 2); const birdM = new T.MeshStandardMaterial({ color: 0x1e1e22, side: T.DoubleSide, roughness: .7 });
    S.birds = [];
    for (let i = 0; i < 5; i++) { const b = new T.Group(); g.add(b); E.mesh(new T.CylinderGeometry(.05, .03, .5, 8), birdM, b).rotation.x = Math.PI / 2;
      const wl = new T.Group(), wr = new T.Group(); b.add(wl); b.add(wr); E.mesh(wingG, birdM, wl); E.mesh(wingG, birdM, wr).scale.x = -1;
      S.birds.push({ b, wl, wr, ph: i * 1.3, r: E.R2(15, 30), h: E.R2(14, 22), sp: E.R2(.08, .14) }); }
    // a distant islet on the horizon
    [[-220, -380, 40], [300, -300, 26]].forEach((q, i) => { const m = E.mesh(blobGeo(E, 11 + i, 3, .25), E.std(0x3e5a38, { roughness: .9 }), g, q[0], -1, q[1]); m.scale.set(q[2], q[2] * .6, q[2] * .5); m.castShadow = false; });

    // the castaway: torn white shirt, rolled khakis
    S.p = E.person({ shirt: 0xeeeae0, pants: 0xb7a27a, hair: 0x3a2414, skin: 0xd9a27c, shoes: 0xd9a27c });
    g.add(S.p.root);
    S.beard = E.mesh(new T.SphereGeometry(.12, 16, 12, 0, Math.PI * 2, Math.PI * .45, Math.PI * .55), E.std(0x3a2414, { roughness: .95 }), S.p.head, 0, -.04, .025); S.beard.scale.set(.95, 1, 1);
    S.coco = E.mesh(S.cocoG, S.greenCocoM, S.p.aR.wr, 0, -.1, .06); S.coco.scale.setScalar(.12);
    S.sweat = E.particles(40, { color: 0xffffff, size: .03, opacity: .7 }); g.add(S.sweat.pts);
    S.heat = E.particles(400, { color: 0xfff6e0, size: .05, opacity: .18 }); g.add(S.heat.pts);
    S.rain = E.particles(2000, { color: 0xc8d4e0, size: .05, opacity: .5 }); g.add(S.rain.pts);
    S.waveFoam = E.particles(900, { color: 0xffffff, size: .1, opacity: .55 }); g.add(S.waveFoam.pts);
  }

  /* ---------- time of day presets ---------- */
  const TOD = {
    morning: { top: 0x3f86d6, hor: 0xd8e8ee, cloud: 0xffffff, cov: .2, sun: 0xfff2d8, sunI: .8, hemi: .48, fog: 0xd8e8ee, sp: [60, 45, 80], tint: [1, 1, 1], stars: 0 },
    noon: { top: 0x2a78d8, hor: 0xe6e6da, cloud: 0xffffff, cov: .1, sun: 0xfff2d8, sunI: .78, hemi: .42, fog: 0xe0e2da, sp: [10, 90, 30], tint: [1.02, .98, .9], stars: 0 },
    night: { top: 0x050914, hor: 0x18223a, cloud: 0x2a3348, cov: .2, sun: 0x8aa0d0, sunI: .28, hemi: .16, fog: 0x101828, sp: [-60, 70, -90], tint: [.9, .95, 1.1], stars: 1 },
    afternoon: { top: 0x3a80d0, hor: 0xe8e4d0, cloud: 0xfffaf0, cov: .3, sun: 0xffe8c0, sunI: .9, hemi: .52, fog: 0xe0dccc, sp: [-50, 40, 70], tint: [1.03, 1, .95], stars: 0 },
    sunset: { top: 0x2a3a6e, hor: 0xf09a5c, cloud: 0xf2a07a, cov: .4, sun: 0xff9a50, sunI: .75, hemi: .34, fog: 0xc88a6a, sp: [-80, 14, 60], tint: [1.06, .96, .9], stars: 0 },
    storm: { top: 0x343c48, hor: 0x76747a, cloud: 0x4a505a, cov: .9, sun: 0xb8c0d0, sunI: .55, hemi: .42, fog: 0x4a4e56, sp: [-40, 40, 60], tint: [.94, .96, 1.02], stars: 0 }
  };
  const B = i => TL.beats[i];
  function world(E, name, o) {
    o = o || {}; E.only('isle'); const t = E.t, P = TOD[name];
    S.sky.uniforms.top.value.set(P.top); S.sky.uniforms.hor.value.set(P.hor); S.sky.uniforms.cloud.value.set(P.cloud); S.sky.uniforms.cov.value = P.cov; S.sky.uniforms.time.value = t;
    E.scene.fog.color.set(P.fog); E.scene.fog.far = name === 'storm' ? 380 : 900;
    S.sun.color.set(P.sun); S.sun.intensity = P.sunI; S.hemi.intensity = P.hemi; S.sun.position.set(P.sp[0] * .4, P.sp[1] * .4, P.sp[2] * .4); S.sun.target.position.set(0, 0, 10);
    S.sunDisk.visible = P.stars === 0 && name !== 'storm'; S.sunDisk.position.set(P.sp[0] * 12, P.sp[1] * 12, P.sp[2] * 12); S.sunDisk.material.color.set(name === 'sunset' ? 0xffb070 : 0xfff2c8);
    S.moon.visible = P.stars > 0; S.stars.pts.visible = P.stars > 0; S.rim.intensity = P.stars ? .35 : .2;
    E.tint = P.tint.slice();
    // camp state
    S.shelter.visible = !!o.shelter; S.sos.visible = !!o.sos; S.husks.visible = !!o.husks; S.log.visible = !!o.shelter;
    const fire = o.fire || 0; S.fireLight.intensity = fire * (1.6 + Math.sin(t * 13) * .3 + Math.sin(t * 7.3) * .3); S.emberM.emissiveIntensity = fire * (1.6 + Math.sin(t * 9) * .3); S.flame.pts.visible = fire > 0;
    S.flame.set(s => { const per = .8, ph = ((t * (1 + s[3] * .5) + s[0] * per) % per) / per, a = s[1] * 6.283, r = .22 * (1 - ph) * s[2]; return [Math.cos(a) * r, .1 + ph * (.45 + s[3] * .25), Math.sin(a) * r]; });
    // water
    const a = S.water.geometry.attributes.position, col = S.water.geometry.attributes.color, b = S.wBase, amp = name === 'storm' ? 1.8 : 1;
    const dark = name === 'night' ? .3 : name === 'storm' ? .6 : name === 'sunset' ? .8 : 1;
    for (let i = 0; i < a.count; i++) { const x = b[i * 3], z = b[i * 3 + 2], d = S.wDepth[i], r = Math.hypot(x, z);
      const y = (Math.sin(r * .5 - t * 1.3) * .06 * E.ss(0, 3, d) + Math.sin(x * .3 + t * .9) * .05 + Math.sin(z * .37 - t * 1.1) * .05 + S.wN[i] * .08) * amp; a.array[i * 3 + 1] = y;
      const sh = E.ss(4, .2, d), deep = E.ss(4, 12, d);
      let c0 = E.lp(E.lp(.08, .04, deep), .22, sh), c1 = E.lp(E.lp(.45, .22, deep), .62, sh), c2 = E.lp(E.lp(.55, .45, deep), .6, sh);
      const foam = E.ss(.45, .05, d) * (.6 + .4 * Math.sin(r * 2 - t * 2.2 + S.wN[i] * 9)) + E.ss(1.2, 0, Math.abs(d - .4)) * E.ss(56, 60, r) * E.ss(68, 64, r) * (.5 + .5 * Math.sin(x * .4 + t * 1.6));
      const f = E.cl(foam, 0, 1); col.array[i * 3] = E.lp(c0, .95, f) * dark; col.array[i * 3 + 1] = E.lp(c1, .97, f) * dark; col.array[i * 3 + 2] = E.lp(c2, .97, f) * dark; }
    a.needsUpdate = true; col.needsUpdate = true; S.water.geometry.computeVertexNormals();
    S.sea.material.color.set(0x0f4a78).multiplyScalar(dark);
    // palms sway (more in the storm)
    const wind = name === 'storm' ? 3 : 1;
    S.palms.forEach(o => { o.crown.rotation.z = Math.sin(t * .8 + o.ph) * .03 * wind; o.fr.forEach((f, k) => { f.rotation.z = Math.sin(t * 1.6 * wind + o.ph + k) * .05 * wind; }); });
    S.birds.forEach(o => { const an = t * o.sp + o.ph; o.b.position.set(Math.cos(an) * o.r, o.h + Math.sin(t * .5 + o.ph), Math.sin(an) * o.r + 5); o.b.rotation.set(0, -an, .25); const f = Math.sin(t * 3 + o.ph) * .25; o.wl.rotation.z = f; o.wr.rotation.z = -f; o.b.visible = P.stars === 0; });
    const cx = CAMP[0] + 3 + Math.sin(t * .4) * 1.5, cz = CAMP[1] + 3.2; S.crab.position.set(cx, IH(E, cx, cz) + .05, cz); S.crab.rotation.y = Math.PI / 2; S.crab.visible = name !== 'storm';
    // rain in the storm, heat shimmer at noon
    const c = E.cam.position; S.rain.pts.visible = name === 'storm';
    S.rain.set(s => { const y = 14 - ((s[1] * 14 + t * (10 + s[3] * 3)) % 14); return [c.x + (s[0] - .5) * 24 + y * .4, y - 2, c.z - 2 - s[2] * 20]; });
    S.heat.pts.visible = name === 'noon';
    S.heat.set(s => { const y = ((s[1] + t * .25 * (.5 + s[3])) % 1) * 2.5; return [CAMP[0] + (s[0] - .5) * 16, IH(E, CAMP[0], CAMP[1]) + y, CAMP[1] + (s[2] - .5) * 16]; });
    S.waveFoam.set(s => { const a2 = s[0] * 6.283, r = 25.5 + Math.sin(t * 1.3 + s[1] * 9) * .8 + s[2] * 1.5; return [Math.cos(a2) * r, .08, Math.sin(a2) * r]; });
  }
  // person at the camp. pos offset relative to camp, rotY
  function person(E, pose, face, dx, dz, rotY, dy) {
    const x = CAMP[0] + dx, z = CAMP[1] + dz; S.p.root.position.set(x, IH(E, x, z) + (dy || 0), z); S.p.root.rotation.set(0, rotY, 0);
    if (pose) S.p.pose(pose, E.t); if (face) S.p.face(face, E.t); S.coco.visible = false; S.sweat.pts.visible = false; return S.p.root.position;
  }
  function sweat(E, k) { const h = new T.Vector3(); S.p.head.getWorldPosition(h); const t = E.t; S.sweat.pts.visible = k > 0;
    S.sweat.set(s => { const ph = (t * .5 + s[0]) % 1, a = s[1] * 6.283; return [h.x + Math.cos(a) * .14, h.y + .05 - ph * .35, h.z + Math.sin(a) * .1 + .03]; }); }
  function blend(E, from, to, bi, dur, face) { const w = E.ss(0, dur || 1.5, E.t - B(bi).t0); S.p.mix([[from, 1 - w], [to, w]], E.t); if (face) S.p.face(face, E.t); }
  const look = (E, c, o0, o1, t0, t1, u, k) => { const e = E.ease(u), p = E.lerp3([c.x + o0[0], c.y + o0[1], c.z + o0[2]], [c.x + o1[0], c.y + o1[1], c.z + o1[2]], e), q = E.lerp3([c.x + t0[0], c.y + t0[1], c.z + t0[2]], [c.x + t1[0], c.y + t1[1], c.z + t1[2]], e);
    const dx = q[0] - p[0], dz = q[2] - p[2], L = Math.hypot(dx, dz) || 1, kk = k == null ? (L < 9 ? .45 : 0) : k; E.look(p[0], p[1], p[2], q[0] + dz / L * kk, q[1], q[2] - dx / L * kk, 50); };
  const drink = (E) => { S.p.aR.sh.rotation.set(-2.1, -.3, .2); S.p.aR.el.rotation.set(-1.9, 0, 0); S.p.head.rotation.x = -.15; };

  const beats = [
    [ // hook: washed up next to the wrecked lifeboat
      (E, u, s) => { world(E, 'morning'); const c = person(E, 'stand', 'shock', -2.2, 3.3, .3); S.p.head.rotation.y = Math.sin(E.t * .9) * .6;
        look(E, c, [3.6, 1.6, 5.2], [3, 1.5, 4.6], [-.6, .9, -1], [-.6, .9, -1], u); },
      (E, u, s) => { world(E, 'morning'); const c = person(E, 'stand', 'scared', -2.2, 3.3, .3); S.p.head.rotation.y = -.7 + u * 1.2;
        look(E, c, [-14, 9, 16], [-11, 7, 13], [3, 0, -6], [2, .5, -5], u); }
    ],
    [ // 1 minute: seawater everywhere
      (E, u, s) => { world(E, 'morning'); const c = person(E, 'stand', 'pain', 0, 7.4, -.3, -.12); drink(E);
        look(E, c, [-1.6, 1.7, 4.4], [-1.3, 1.6, 4], [0, .9, 0], [0, .9, 0], u); },
      (E, u, s) => { world(E, 'morning'); const c = person(E, 'stand', 'pain', 0, 7.4, -.3, -.12); S.p.mix([['stand', .6], ['slump', .4]], E.t); S.p.face('pain', E.t);
        look(E, c, [3.6, 2.2, -3.4], [3.2, 2.1, -3], [0, .7, .5], [0, .7, .5], u); }
    ],
    [ // 3 hours: blazing sun, no shade
      (E, u, s) => { world(E, 'noon'); const c = person(E, null, 'tired', 3.2, -.8, -.4); blend(E, 'stand', 'slump', 2, 1.5, 'tired'); S.p.tint('hot', .3 + u * .2); sweat(E, 1);
        look(E, c, [2.9, 1.5, 4], [2.5, 1.4, 3.5], [0, .8, 0], [0, .8, 0], u); },
      (E, u, s) => { world(E, 'noon'); const c = person(E, 'slump', 'tired', 3.2, -.8, -.4); S.p.tint('hot', .5); sweat(E, 1);
        look(E, c, [-3.5, 3.2, 3.8], [-3, 3, 3.2], [0, .6, -.5], [0, .6, -.5], u); }
    ],
    [ // 36 hours: night by the fire, exhausted
      (E, u, s) => { world(E, 'night', { shelter: 1, fire: 1 }); const c = person(E, null, 'tired', -.4, .2, .9, -.05); blend(E, 'slump', 'sit', 3, 1.4, 'tired'); S.p.tint('hot', .3);
        look(E, c, [3.4, 1.6, -2.4], [3, 1.5, -2.1], [-.2, .5, .3], [-.2, .5, .3], u); },
      (E, u, s) => { world(E, 'night', { shelter: 1, fire: 1 }); const c = person(E, 'sit', 'sleepy', -.4, .2, .9, -.05); S.p.tint('hot', .3); S.p.head.rotation.x = .3;
        const a = .3 + u * .6; E.look(c.x + Math.cos(a) * 5.4, c.y + 2.6, c.z + Math.sin(a) * 5.4, c.x - .5, c.y + .4, c.z - .8, 50); }
    ],
    [ // day 3: water critical, a young coconut
      (E, u, s) => { world(E, 'afternoon', { shelter: 1, sos: 1, husks: 1 }); const c = person(E, 'sit', 'tired', -.4, .2, .9, -.05); S.p.tint('hot', .35); S.p.tint('pale', .2); S.coco.visible = true; drink(E);
        look(E, c, [3, 1.3, -2.1], [2.7, 1.25, -1.8], [-.2, .55, 0], [-.2, .55, 0], u); },
      (E, u, s) => { world(E, 'afternoon', { shelter: 1, sos: 1, husks: 1 }); const c = person(E, 'sit', 'tired', -.4, .2, .9, -.05); S.p.tint('pale', .3); S.coco.visible = true; S.p.aR.sh.rotation.set(-.9, 0, .3); S.p.aR.el.rotation.x = -1;
        look(E, c, [3.6, 4.4, 4.6], [3.2, 4.1, 4.1], [0, .4, 0], [0, .4, 0], u); }
    ],
    [ // 3 weeks: thin, weak, sunset
      (E, u, s) => { world(E, 'sunset', { shelter: 1, sos: 1, husks: 1, fire: .5 }); const c = person(E, null, 'tired', -.4, .2, .9, -.05); { const w = E.ss(0, 1.5, E.t - B(5).t0) * .5; S.p.mix([['sit', 1 - w], ['slump', w]], E.t); S.p.face('tired', E.t); } S.p.tint('pale', .45);
        look(E, c, [-3, 1.4, 3.3], [-2.6, 1.3, 3], [.3, .4, 0], [.3, .4, 0], u); },
      (E, u, s) => { world(E, 'sunset', { shelter: 1, sos: 1, husks: 1, fire: .5 }); const c = person(E, null, 'sleepy', -.4, .2, .9, -.05); S.p.mix([['sit', .5], ['slump', .5]], E.t); S.p.face('sleepy', E.t); S.p.tint('pale', .5);
        look(E, c, [3.4, 1.6, -2.4], [3.9, 1.8, -2.8], [-.3, .5, .2], [-.3, .5, .2], u); }
    ],
    [ // months: storm, scurvy, lying in the shelter
      (E, u, s) => { world(E, 'storm', { shelter: 1, sos: 1, husks: 1 }); const c = person(E, null, 'pain', -1.9, -.5, .35 + Math.PI / 2, 0); blend(E, 'slump', 'lie', 6, 1.6, 'pain'); S.p.tint('pale', .65);
        look(E, c, [3.2, 1.6, 2.6], [2.9, 1.5, 2.3], [-.4, .3, -.3], [-.4, .3, -.3], u); },
      (E, u, s) => { world(E, 'storm', { shelter: 1, sos: 1, husks: 1 }); const c = person(E, 'lie', 'pain', -1.9, -.5, .35 + Math.PI / 2, 0); S.p.tint('pale', .75);
        look(E, c, [-1.5, 1.8, 4.2], [-1.2, 1.7, 3.8], [.2, .3, -.6], [.2, .3, -.6], u); },
      (E, u, s) => { world(E, 'storm', { shelter: 1, sos: 1, husks: 1 }); const c = person(E, 'lie', 'sleepy', -1.9, -.5, .35 + Math.PI / 2, 0); S.p.tint('pale', .8);
        look(E, c, [4, 3, 6], [14, 16, 30], [0, .4, 0], [0, 0, -6], u); }
    ]
  ];
  return { setup, beats };
})();
