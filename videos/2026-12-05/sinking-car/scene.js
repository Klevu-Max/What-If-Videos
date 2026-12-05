/* What if your car plunged into a lake? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  const W = (x, z, t) => Math.sin(x * .35 + t * 1.3) * .05 + Math.sin(z * .42 - t * 1.1) * .04 + Math.sin((x + z) * .9 + t * 2.3) * .015;
  const ROAD_Y = 2.27, ROAD_Z = -17.5, RAIL_Z = -14.6;

  // terrain: lake bed in a cove, a bank up to the road, wooded land behind
  function H(E, x, z) {
    const zz = z - .012 * x * x;
    const s = E.ss(-3, -13, zz);
    const bed = -5.4 + E.fbm3(x * .08, z * .08, 1.3, 4) * 1.2;
    let land = ROAD_Y + E.fbm3(x * .05, z * .05, 7.1, 4) * .6 * E.ss(-20, -26, zz) + E.ss(-24, -70, zz) * (6 + E.fbm3(x * .02, z * .02, 2.2, 3) * 8);
    land += E.fbm3(x * .4, z * .4, 3.3, 3) * .12;
    let h = E.lp(bed, land, s);
    const road = 1 - E.ss(3.4, 4.4, Math.abs(z - ROAD_Z)); // flat road bed
    return E.lp(h, ROAD_Y, road * E.ss(-12, -15, zz));
  }
  function vcolor(geo, f) { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; } geo.setAttribute('color', new T.BufferAttribute(c, 3)); }
  function rockGeo(E, seed, det, mossy) {
    const g = new T.IcosahedronGeometry(1, det || 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      let n = 1 + E.fbm3(x * 1.3 + seed, y * 1.3, z * 1.3, 5) * .5 - Math.abs(E.fbm3(x * 3 + seed, y * 3, z * 3, 3)) * .16;
      p.setXYZ(i, x * n, y * n * .62, z * n); }
    g.computeVertexNormals(); const nr = g.attributes.normal;
    vcolor(g, (x, y, z, i) => { const v = .8 + E.fbm3(x * 4 + seed, y * 4, z * 4, 2) * .35, up = nr.getY(i);
      const m = mossy ? E.ss(.3, .8, up + E.fbm3(x * 2, y * 2 + seed, z * 2, 2) * .4) : 0;
      return [E.lp(.42 * v, .26, m), E.lp(.4 * v, .34, m), E.lp(.37 * v, .17, m)]; });
    return g;
  }
  const RB = (w, h, d, r, seg) => new T.RoundedBoxGeometry(w, h, d, seg || 3, r);

  /* ---------- the sedan (local: +x forward, y up, z across; wheels touch y = 0) ---------- */
  function buildCar(E) {
    const car = new T.Group(), inner = new T.Group(), body = new T.Group();
    car.add(inner); inner.position.y = .6; inner.add(body); body.position.y = -.6;
    const paint = new T.MeshStandardMaterial({ color: 0x9b1b24, metalness: .5, roughness: .28 });
    const black = E.std(0x141518, { roughness: .45 }), trim = E.std(0x1c1d21, { roughness: .35, metalness: .3 }), plastic = E.std(0x26272b, { roughness: .8 });
    const chrome = E.std(0xd7dbe0, { metalness: .95, roughness: .18 });
    const glass = new T.MeshStandardMaterial({ color: 0x3a4f5a, roughness: .05, metalness: .4, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false });
    // lower body: extruded side silhouette with wheel arches, bevelled edges
    const sh = new T.Shape();
    sh.moveTo(-2.28, .36); sh.lineTo(-2.33, .62); sh.quadraticCurveTo(-2.36, .86, -2.2, .95); sh.lineTo(-1.62, .98); sh.lineTo(1.0, .95);
    sh.quadraticCurveTo(1.6, .92, 2.08, .84); sh.quadraticCurveTo(2.34, .78, 2.36, .6); sh.lineTo(2.34, .36); sh.quadraticCurveTo(2.3, .24, 2.1, .22); sh.lineTo(1.9, .22);
    sh.absarc(1.45, .3, .43, -.18, Math.PI + .18, false); sh.lineTo(-.97, .22);
    sh.absarc(-1.4, .3, .43, -.18, Math.PI + .18, false); sh.lineTo(-2.1, .22); sh.quadraticCurveTo(-2.26, .24, -2.28, .36);
    const bg = new T.ExtrudeGeometry(sh, { depth: 1.66, bevelEnabled: true, bevelThickness: .1, bevelSize: .07, bevelSegments: 4, curveSegments: 20 }); bg.translate(0, 0, -.83);
    E.mesh(bg, paint, body);
    // arch liners so you can't see through the wheel wells
    [1.45, -1.4].forEach(x => { const g = new T.CylinderGeometry(.46, .46, 1.7, 24, 1, true, Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); E.mesh(g, new T.MeshStandardMaterial({ color: 0x0c0c0d, roughness: .9, side: T.DoubleSide }), body, x, .3, 0); });
    // cabin: roof, pillars, glass
    const rs = new T.Shape(); rs.moveTo(.12, 1.44); rs.lineTo(.04, 1.49); rs.lineTo(-.93, 1.5); rs.lineTo(-1.02, 1.45); rs.lineTo(.12, 1.44);
    E.mesh(RB(1.14, .07, 1.52, .03), paint, body, -.44, 1.505, 0); E.mesh(RB(.18, .05, 1.48, .02), paint, body, .1, 1.475, 0).rotation.z = .45; E.mesh(RB(.16, .05, 1.48, .02), paint, body, -1.0, 1.475, 0).rotation.z = -.5;
    [-.62, .62].forEach(z => E.mesh(new T.BoxGeometry(1.0, .015, .03), black, body, -.44, 1.545, z));
    const bar = (x1, y1, x2, y2, z, mat, th) => { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); const m = E.mesh(RB(L + .05, th || .075, .09, .03, 2), mat, body, (x1 + x2) / 2, (y1 + y2) / 2, z); m.rotation.z = Math.atan2(dy, dx); return m; };
    [-1, 1].forEach(s => { const z = s * .72;
      bar(1.0, .96, .08, 1.47, z, paint); bar(-.36, .96, -.36, 1.48, z, black, .07); bar(-.95, 1.48, -1.62, .99, z, paint, .1); bar(.08, 1.47, -.95, 1.49, z, black, .05);
      E.mesh(new T.BoxGeometry(2.62, .025, .03), chrome, body, -.31, .965, s * .8); // beltline chrome
    });
    const quad = (a, b, c, d, mat) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); return E.mesh(g, mat, body); };
    quad([1.0, .96, -.72], [1.0, .96, .72], [.08, 1.47, .72], [.08, 1.47, -.72], glass);
    quad([-.93, 1.48, -.72], [-.93, 1.48, .72], [-1.62, .99, .72], [-1.62, .99, -.72], glass);
    const winF = new T.Shape([[.95, .97], [.1, 1.45], [-.32, 1.46], [-.32, .97]].map(q => new T.Vector2(q[0], q[1])));
    const winR = new T.Shape([[-.4, .97], [-.4, 1.46], [-.9, 1.46], [-1.55, .99]].map(q => new T.Vector2(q[0], q[1])));
    const wins = {};
    [-1, 1].forEach(s => { wins['f' + s] = E.mesh(new T.ShapeGeometry(winF), glass, body, 0, 0, s * .735); wins['r' + s] = E.mesh(new T.ShapeGeometry(winR), glass, body, 0, 0, s * .735); });
    // wipers
    [-.35, .25].forEach(z => { const m = E.mesh(new T.BoxGeometry(.03, .02, .62), black, body, 1.02, 1.0, z); m.rotation.y = .25; });
    // panel gaps, handles, side skirt, crease
    [-1, 1].forEach(s => { const z = s * .935;
      [[.98, .3, .93], [-.36, .24, .95], [-1.52, .35, .96]].forEach(q => E.mesh(new T.BoxGeometry(.012, q[2] - q[1], .006), black, body, q[0], (q[1] + q[2]) / 2, z));
      E.mesh(new T.BoxGeometry(2.5, .012, .006), black, body, -.3, .2 + .04, z * .995);
      [.3, -.98].forEach(x => E.mesh(RB(.17, .04, .03, .012), chrome, body, x, .82, s * .945));
      E.mesh(new T.BoxGeometry(3.2, .02, .008), new T.MeshStandardMaterial({ color: 0xc23a42, metalness: .5, roughness: .25 }), body, -.1, .7, s * .934);
      // mirror
      const mg = new T.Group(); mg.position.set(.86, 1.02, s * .98); body.add(mg);
      E.mesh(RB(.15, .11, .2, .04), paint, mg, 0, 0, s * .04); E.mesh(new T.BoxGeometry(.01, .08, .16), E.std(0x8fa3ad, { metalness: .9, roughness: .05 }), mg, -.076, 0, s * .04);
      E.mesh(new T.BoxGeometry(.06, .04, .1), black, mg, .02, -.03, -s * .05);
    });
    // bumpers, grille, lights, plates
    E.mesh(RB(.2, .26, 1.86, .08), plastic, body, 2.3, .34, 0); E.mesh(RB(.2, .26, 1.86, .08), plastic, body, -2.28, .38, 0);
    const grilleTex = E.canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#0d0e10'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a3d44'; c.lineWidth = 2;
      for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 * 8; x < w; x += 16) { c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x + 4, y); c.lineTo(x + 8, y + 4); c.lineTo(x + 4, y + 8); c.closePath(); c.stroke(); } });
    E.mesh(RB(.06, .2, .96, .03), new T.MeshStandardMaterial({ map: grilleTex, roughness: .5, metalness: .4 }), body, 2.36, .58, 0);
    E.mesh(new T.BoxGeometry(.04, .07, 1.05), black, body, 2.4, .3, 0);
    const logo = E.mesh(new T.CylinderGeometry(.045, .045, .02, 20), chrome, body, 2.4, .6, 0); logo.rotation.z = Math.PI / 2;
    S.headM = new T.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xfff0cc, emissiveIntensity: .9, roughness: .1 });
    S.tailM = new T.MeshStandardMaterial({ color: 0xff2a1a, emissive: 0xd01208, emissiveIntensity: .9, roughness: .2 });
    [-1, 1].forEach(s => {
      E.mesh(RB(.14, .13, .4, .04), trim, body, 2.27, .73, s * .6); E.mesh(RB(.04, .08, .3, .02), S.headM, body, 2.34, .74, s * .6);
      E.mesh(RB(.03, .03, .12, .01), E.std(0xffa020, { emissive: 0xff7a00, emissiveIntensity: .5 }), body, 2.34, .7, s * .8);
      E.mesh(RB(.07, .12, .42, .03), S.tailM, body, -2.3, .82, s * .62); E.mesh(RB(.072, .03, .3, .01), E.std(0xffb030, { emissive: 0x803000, emissiveIntensity: .4 }), body, -2.305, .78, s * .6);
    });
    const plate = E.canvasTex(256, 72, (c, w, h) => { c.fillStyle = '#f2f2ec'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1d3d7a'; c.lineWidth = 5; c.strokeRect(4, 4, w - 8, h - 8);
      c.fillStyle = '#1d3d7a'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.fillText('LAKEVIEW', w / 2, 20); c.font = 'bold 40px sans-serif'; c.fillText('WHT 1F4', w / 2, 60); });
    const pm = new T.MeshStandardMaterial({ map: plate, roughness: .4 });
    E.mesh(new T.PlaneGeometry(.5, .14), pm, body, 2.415, .36, 0).rotation.y = Math.PI / 2;
    E.mesh(new T.PlaneGeometry(.5, .14), pm, body, -2.395, .6, 0).rotation.y = -Math.PI / 2;
    const ex = E.mesh(new T.CylinderGeometry(.035, .035, .16, 12), chrome, body, -2.35, .22, .5); ex.rotation.z = Math.PI / 2;
    E.mesh(new T.BoxGeometry(4.1, .06, 1.6), E.std(0x111111), body, 0, .2, 0);
    // wheels: lathe tyre with tread, 5-spoke rim, disc, nuts
    const tread = E.canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#1b1b1d'; c.fillRect(0, 0, w, h); c.fillStyle = '#0a0a0b'; for (let x = 0; x < w; x += 8) { c.fillRect(x, 10, 3, h - 20); } c.fillStyle = '#2a2a2d'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); });
    tread.wrapS = T.RepeatWrapping; tread.repeat.set(3, 1);
    const tyreG = new T.LatheGeometry([[.22, -.11], [.29, -.115], [.325, -.095], [.335, -.05], [.337, 0], [.335, .05], [.325, .095], [.29, .115], [.22, .11]].map(q => new T.Vector2(q[0], q[1])), 40); tyreG.rotateX(Math.PI / 2);
    const tyreM = new T.MeshStandardMaterial({ map: tread, roughness: .85 }), rimM = E.std(0xb9bec5, { metalness: .85, roughness: .25 }), discM = E.std(0x4b4d52, { metalness: .7, roughness: .5 });
    S.wheels = [];
    [[1.45, 1], [1.45, -1], [-1.4, 1], [-1.4, -1]].forEach(q => {
      const w = new T.Group(); w.position.set(q[0], .335, q[1] * .78); w.scale.z = q[1]; body.add(w); S.wheels.push(w);
      E.mesh(tyreG, tyreM, w);
      const rim = new T.CylinderGeometry(.22, .22, .04, 32); rim.rotateX(Math.PI / 2); E.mesh(rim, discM, w, 0, 0, .06);
      const lip = new T.TorusGeometry(.215, .018, 8, 40); E.mesh(lip, rimM, w, 0, 0, .09);
      for (let k = 0; k < 5; k++) { const sp = E.mesh(RB(.2, .045, .03, .012), rimM, w, 0, 0, .095); sp.geometry.translate(.1, 0, 0); sp.rotation.z = k * 1.2566; }
      const hub = new T.CylinderGeometry(.05, .055, .04, 18); hub.rotateX(Math.PI / 2); E.mesh(hub, rimM, w, 0, 0, .11);
      for (let k = 0; k < 5; k++) { const a = k * 1.2566 + .63, n = new T.CylinderGeometry(.011, .011, .02, 8); n.rotateX(Math.PI / 2); E.mesh(n, chrome, w, Math.cos(a) * .075, Math.sin(a) * .075, .115); }
    });
    // interior: dark trim floor, dashboard, steering wheel, seats
    const seatTex = E.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#2b2d33'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1c1d21'; c.lineWidth = 3; for (let x = 16; x < w; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    const seatM = new T.MeshStandardMaterial({ map: seatTex, roughness: .9 });
    E.mesh(new T.BoxGeometry(2.6, .02, 1.44), E.std(0x1a1b1f, { roughness: .9 }), body, -.3, .958, 0);
    E.mesh(RB(.45, .2, 1.42, .06), E.std(0x202125, { roughness: .7 }), body, .78, 1.02, 0);
    E.mesh(RB(.05, .06, .3, .02), E.std(0x7fd0ff, { emissive: 0x2a7fc0, emissiveIntensity: .6 }), body, .58, 1.1, 0); // screen
    const sw = new T.Group(); sw.position.set(.44, 1.1, -.4); sw.rotation.z = .45; body.add(sw);
    const ring = new T.TorusGeometry(.16, .022, 10, 32); ring.rotateY(Math.PI / 2); E.mesh(ring, E.std(0x151517, { roughness: .6 }), sw);
    [0, 2.1, 4.2].forEach(a => { const sp = E.mesh(new T.BoxGeometry(.02, .15, .03), trim, sw, 0, Math.cos(a) * .075, Math.sin(a) * .075); sp.rotation.x = -a; });
    E.mesh(new T.CylinderGeometry(.04, .04, .02, 16), trim, sw).rotation.z = Math.PI / 2;
    [[-.42, -.4], [-.42, .4], [-1.28, -.4], [-1.28, .4]].forEach((q, i) => {
      const b = E.mesh(RB(.13, .52, .5, .05), seatM, body, q[0], 1.08, q[1]); b.rotation.z = .2;
      E.mesh(RB(.1, .14, .28, .04), seatM, body, q[0] - .1, 1.39, q[1]);
    });
    E.mesh(RB(.05, .03, .16, .01), black, body, .05, 1.43, 0); // rear-view mirror
    return { car, inner, body, wins };
  }

  function setup(E) {
    T = E.THREE;
    const g = E.group('lake');
    // overcast sky with clouds, darkening
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { dusk: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float dusk;varying vec3 p;
        float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
        float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        float fb(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(q);q*=2.03;a*=.5;}return s;}
        void main(){vec3 d=normalize(p);float k=smoothstep(-.02,.45,d.y);vec3 c=mix(vec3(.66,.7,.72),vec3(.38,.44,.5),k);
          vec2 uv=d.xz/(max(d.y,.03)+.12)*1.6;float cl=fb(uv+vec2(3.,1.));float cov=smoothstep(.36,.7,cl+dusk*.18);
          vec3 cc=mix(vec3(.8,.81,.82),vec3(.42,.45,.5),smoothstep(.45,.85,cl));c=mix(c,cc,cov*smoothstep(0.,.12,d.y));
          vec3 night=mix(vec3(.2,.23,.26),vec3(.07,.08,.1),k);c=mix(c,night*(.85+.3*cov),dusk);gl_FragColor=vec4(c,1.);}` });
    S.skyM = new T.Mesh(new T.SphereGeometry(1200, 32, 16), S.sky); g.add(S.skyM);
    E.scene.fog = new T.Fog(0xa4adb2, 30, 300);
    S.hemi = new T.HemisphereLight(0xcfd8de, 0x3a4436, .6); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xf1f3f5, .8); S.sun.position.set(-20, 30, 18); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 120 }); S.sun.shadow.camera.updateProjectionMatrix();
    g.add(S.sun); g.add(S.sun.target);
    S.rim = new T.DirectionalLight(0xa9c2d8, .35); S.rim.position.set(12, 8, -30); g.add(S.rim);

    // terrain
    const tg = new T.PlaneGeometry(320, 320, 280, 280); tg.rotateX(-Math.PI / 2);
    { const p = tg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(E, p.getX(i), p.getZ(i))); tg.computeVertexNormals(); const nr = tg.attributes.normal;
      vcolor(tg, (x, y, z, i) => { const v = E.fbm3(x * .3, z * .3, 5.5, 3), up = nr.getY(i);
        const mud = [.24 + v * .05, .22 + v * .04, .16 + v * .03], wet = [.2, .19, .17], grass = [.3 + v * .08, .36 + v * .07, .17 + v * .04], dry = [.46 + v * .06, .41 + v * .05, .26], rock = [.38, .36, .34];
        let c = mud; const a = E.ss(-.6, .25, y), b = E.ss(.3, 1.2, y);
        c = c.map((q, j) => E.lp(q, wet[j], a)); c = c.map((q, j) => E.lp(q, E.lp(grass[j], dry[j], E.ss(.35, .7, v + .1)), b));
        const st = E.ss(.85, .7, up) * E.ss(-1, .5, y); c = c.map((q, j) => E.lp(q, rock[j], st * .8)); return c; }); }
    const grassTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const x = E.rnd() * w, y = E.rnd() * h, l = 3 + E.rnd() * 9; c.strokeStyle = `rgba(${40 + E.rnd() * 60},${50 + E.rnd() * 60},${20 + E.rnd() * 30},${.15 + E.rnd() * .25})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (E.rnd() - .5) * 3, y - l); c.stroke(); }
      for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${90 + E.rnd() * 80},${80 + E.rnd() * 60},${60 + E.rnd() * 40},.3)`; c.beginPath(); c.arc(E.rnd() * w, E.rnd() * h, 1 + E.rnd() * 2.5, 0, 6.3); c.fill(); } });
    grassTex.wrapS = grassTex.wrapT = T.RepeatWrapping; grassTex.repeat.set(70, 70);
    S.ground = new T.Mesh(tg, new T.MeshStandardMaterial({ vertexColors: true, map: grassTex, roughness: .92 })); S.ground.receiveShadow = true; g.add(S.ground);

    // road with lane markings, cracks and skid marks
    const roadTex = E.canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#3a3b3d'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 14000; i++) { const v = 40 + E.rnd() * 40; c.fillStyle = `rgba(${v},${v},${v + 3},.5)`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 2); }
      c.fillStyle = '#e8c33a'; for (let x = 0; x < w; x += 128) { c.fillRect(x, 120, 70, 6); c.fillRect(x, 132, 70, 6); }
      c.fillStyle = '#dcdcd6'; c.fillRect(0, 16, w, 7); c.fillRect(0, h - 23, w, 7);
      c.strokeStyle = 'rgba(15,15,15,.6)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { let x = E.rnd() * w, y = E.rnd() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (E.rnd() - .3) * 30; y += (E.rnd() - .5) * 20; c.lineTo(x, y); } c.stroke(); } });
    roadTex.wrapS = T.RepeatWrapping; roadTex.repeat.set(26, 1);
    const road = E.mesh(new T.PlaneGeometry(260, 6.6, 1, 1), new T.MeshStandardMaterial({ map: roadTex, roughness: .85 }), g, 0, ROAD_Y + .02, ROAD_Z); road.rotation.x = -Math.PI / 2;
    E.mesh(new T.BoxGeometry(260, .12, .25), E.std(0x8d8a82, { roughness: .9 }), g, 0, ROAD_Y + .02, ROAD_Z - 3.4); // curb far side
    const ribbon = (pts, wd, mat) => { const pos = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = new T.Vector3().subVectors(b, a).normalize(), s = new T.Vector3(-d.z, 0, d.x).multiplyScalar(wd / 2);
        const a1 = a.clone().add(s), a2 = a.clone().sub(s), b1 = b.clone().add(s), b2 = b.clone().sub(s); pos.push(...a1.toArray(), ...b1.toArray(), ...b2.toArray(), ...a1.toArray(), ...b2.toArray(), ...a2.toArray()); }
      const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gg.computeVertexNormals(); const m = new T.Mesh(gg, mat); g.add(m); return m; };
    const skidM = new T.MeshBasicMaterial({ color: 0x101010, transparent: true, opacity: .55, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    [-.78, .78].forEach(o => { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30, q = bez(u); pts.push(new T.Vector3(q[0] + o * Math.cos(q[2] + Math.PI / 2) * 0 + o * -Math.sin(-q[2]) * 0 + o * Math.sin(q[2]) * -1 * 0 + o * (q[4]), ROAD_Y + .04, q[1] + o * q[5])); } ribbon(pts, .2, skidM); });

    // guardrail with a broken gap
    const galv = new T.MeshStandardMaterial({ color: 0xaab0b5, metalness: .8, roughness: .38 }), post = E.std(0x6f6a62, { roughness: .8 });
    const railTex = E.canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#b7bcc0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${100 + E.rnd() * 60},${90 + E.rnd() * 40},70,${E.rnd() * .25})`; c.fillRect(E.rnd() * w, E.rnd() * h, 3, 2); } c.fillStyle = 'rgba(60,60,60,.5)'; c.fillRect(0, 14, w, 3); });
    railTex.wrapS = T.RepeatWrapping;
    const railM = new T.MeshStandardMaterial({ map: railTex, metalness: .7, roughness: .4 });
    const railSeg = (x0, x1) => { const L = x1 - x0, rg2 = new T.Group(); rg2.position.set((x0 + x1) / 2, ROAD_Y, RAIL_Z); g.add(rg2);
      [.6, .76].forEach(y => { const c = new T.CylinderGeometry(.07, .07, L, 16, 1); c.rotateZ(Math.PI / 2); const m = E.mesh(c, railM, rg2, 0, y, .04); m.scale.z = .55; });
      E.mesh(new T.BoxGeometry(L, .3, .03), galv, rg2, 0, .68, .0); return rg2; };
    railSeg(-70, -2.3); railSeg(2.3, 70);
    for (let x = -70; x <= 70; x += 2) { if (Math.abs(x) < 2.3) continue; const pg = new T.Group(); pg.position.set(x, ROAD_Y, RAIL_Z - .15); g.add(pg);
      E.mesh(new T.BoxGeometry(.1, .95, .14), post, pg, 0, .45, 0); E.mesh(new T.BoxGeometry(.16, .18, .1), post, pg, 0, .68, .1);
      [.62, .74].forEach(y => E.mesh(new T.CylinderGeometry(.018, .018, .06, 8), galv, pg, 0, y, .2).rotation.x = Math.PI / 2); }
    // torn rail ends bent toward the lake
    [[-2.3, 1], [2.3, -1]].forEach(q => { const eg = new T.Group(); eg.position.set(q[0], ROAD_Y, RAIL_Z); eg.rotation.y = q[1] * .7; eg.rotation.z = q[1] * -.12; g.add(eg);
      const seg = new T.CylinderGeometry(.07, .05, 1.3, 14); seg.rotateZ(Math.PI / 2); seg.translate(q[1] * .65, 0, 0);
      [.6, .76].forEach(y => { const m = E.mesh(seg, railM, eg, 0, y, .04); m.scale.z = .55; m.rotation.x = q[1] * .2; });
      E.mesh(new T.BoxGeometry(1.2, .26, .02), galv, eg, q[1] * .6, .68, 0).rotation.z = q[1] * .15; });
    // curve warning sign
    { const sg = new T.Group(); sg.position.set(-7, ROAD_Y, RAIL_Z - .4); g.add(sg);
      E.mesh(new T.CylinderGeometry(.04, .04, 2.4, 10), galv, sg, 0, 1.2, 0);
      const st = E.canvasTex(256, 256, (c, w, h) => { c.translate(w / 2, h / 2); c.rotate(Math.PI / 4); c.fillStyle = '#111'; c.fillRect(-88, -88, 176, 176); c.fillStyle = '#f2c21b'; c.fillRect(-80, -80, 160, 160); c.rotate(-Math.PI / 4);
        c.strokeStyle = '#111'; c.lineWidth = 16; c.beginPath(); c.moveTo(-10, 60); c.lineTo(-10, 0); c.quadraticCurveTo(-10, -30, 20, -40); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.moveTo(15, -70); c.lineTo(50, -42); c.lineTo(15, -14); c.fill(); });
      const sm = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: st, transparent: true, alphaTest: .5, roughness: .5, side: T.DoubleSide })); sm.position.set(0, 2.2, .05); sm.castShadow = true; sg.add(sm);
      E.mesh(new T.BoxGeometry(.1, .3, .04), galv, sg, 0, 2.2, -.02); }

    // trees: layered noise-displaced pines and autumn broadleaves
    const pineG = [0, 1, 2].map(v => { const tiers = []; for (let k = 0; k < 5; k++) { const c = new T.ConeGeometry(1.5 - k * .25, 1.8, 28, 6, true), p = c.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + E.fbm3(x * 2 + v * 9, y * 2 + k, z * 2, 3) * .35; p.setXYZ(i, x * n, y + Math.max(0, -y) * .2 * Math.sin(Math.atan2(z, x) * 7), z * n); }
        c.translate(0, 1.6 + k * 1.05, 0); c.computeVertexNormals(); tiers.push(c); } return tiers; });
    const pineM = [0x1f3a2a, 0x24412c, 0x2b4a2f].map(c => new T.MeshStandardMaterial({ color: c, roughness: .9, side: T.DoubleSide }));
    const barkTex = E.canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#4a3a2c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(${20 + E.rnd() * 40},${15 + E.rnd() * 30},10,.6)`; c.fillRect(E.rnd() * w, E.rnd() * h, 2 + E.rnd() * 3, 10 + E.rnd() * 30); } });
    const barkM = new T.MeshStandardMaterial({ map: barkTex, roughness: .95 });
    const leafG = [0, 1, 2, 3].map(v => { const c = new T.IcosahedronGeometry(1, 4), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + E.fbm3(x * 1.8 + v * 5, y * 1.8, z * 1.8, 4) * .45 + E.fbm3(x * 7, y * 7 + v, z * 7, 2) * .12; p.setXYZ(i, x * n, y * n * .85, z * n); } c.computeVertexNormals(); return c; });
    const leafM = [0x4f6a2a, 0x8a7a2a, 0xa5602a, 0x6a7a30, 0x9a3f22].map(c => new T.MeshStandardMaterial({ color: c, roughness: .9 }));
    const tree = (x, z, sc, kind, shadow) => { const y = H(E, x, z) - .1; const tg2 = new T.Group(); tg2.position.set(x, y, z); tg2.scale.setScalar(sc); tg2.rotation.y = E.R2(0, 6); g.add(tg2);
      const tr = E.mesh(new T.CylinderGeometry(.12, .2, kind ? 3 : 2.2, 8), barkM, tg2, 0, kind ? 1.5 : 1.1, 0); tr.castShadow = shadow;
      if (!kind) { const v = Math.floor(E.rnd() * 3); pineG[v].forEach(c => { const m = E.mesh(c, E.pick(pineM), tg2); m.castShadow = shadow; }); }
      else { for (let k = 0; k < 4; k++) { const m = E.mesh(E.pick(leafG), E.pick(leafM), tg2, E.R2(-.9, .9), 3.2 + E.R2(0, 1.6), E.R2(-.9, .9)); m.scale.setScalar(E.R2(.9, 1.5)); m.castShadow = shadow; }
        [[.6, 2.6, .3], [-.5, 2.8, -.2]].forEach(b => { const br = E.mesh(new T.CylinderGeometry(.04, .07, 1.2, 6), barkM, tg2, b[0] * .6, b[1], b[2]); br.rotation.z = -b[0] * 1.1; }); } };
    for (let i = 0; i < 120; i++) { const x = E.R2(-90, 90), z = E.R2(-80, -21); if (Math.abs(z - ROAD_Z) < 4.6) continue; tree(x, z, E.R2(1.1, 2.2), E.rnd() < .45 ? 1 : 0, z > -40 && Math.abs(x) < 25); }
    for (let i = 0; i < 70; i++) { const side = E.rnd() < .5 ? -1 : 1, x = side * E.R2(26, 80), z = E.R2(-20, 40); const zz = z - .012 * x * x; if (zz > -14) continue; tree(x, z, E.R2(1.1, 2), E.rnd() < .5 ? 1 : 0, false); }
    // far wooded hills around the lake
    for (let i = 0; i < 16; i++) { const a = -2.6 + i * .33 + E.R2(-.1, .1), r = E.R2(170, 240); if (Math.sin(a) < -.95) continue;
      const hg = new T.IcosahedronGeometry(1, 5), p = hg.attributes.position;
      for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), n = 1 + E.fbm3(x * 2 + i, y * 2, z * 2, 5) * .3; p.setXYZ(k, x * n, Math.max(-.1, y) * n, z * n); }
      hg.computeVertexNormals(); vcolor(hg, (x, y, z) => { const v = E.fbm3(x * 8 + i, y * 8, z * 8, 3); return [.16 + v * .05, .22 + v * .06, .17 + v * .04]; });
      const m = E.mesh(hg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), g, Math.cos(a) * r, -4, Math.sin(a) * r + 20); m.scale.set(E.R2(50, 80), E.R2(22, 42), E.R2(40, 60)); m.castShadow = false; }

    // shoreline rocks, reeds, cattails, lily pads
    for (let i = 0; i < 60; i++) { let x = E.R2(-40, 40), z; z = -9.5 + .012 * x * x + E.R2(-2.5, 2); const y = H(E, x, z); if (y > 1.8) continue;
      const s = E.R2(.25, 1.1); const m = E.mesh(rockGeo(E, i * 2.3, 3, true), new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), g, x, y + s * .1, z); m.scale.set(s * E.R2(.8, 1.5), s, s * E.R2(.8, 1.4)); m.rotation.y = E.R2(0, 6); }
    { const bl = new T.PlaneGeometry(.09, 1.5, 1, 6); bl.translate(0, .75, 0); const p = bl.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y / 1.4; p.setX(i, p.getX(i) * (1 - k * .9) + k * k * .3); }
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1 - Math.pow(p.getY(i) / 1.5, 2) * .08));
      bl.computeVertexNormals();
      const N = 4200, im = new T.InstancedMesh(bl, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .8, side: T.DoubleSide }), N), d = new T.Object3D(), col = new T.Color(); let n = 0;
      for (let tries = 0; tries < 30000 && n < N; tries++) { const x = E.R2(-45, 45), z = E.R2(-16, 20), y = H(E, x, z); if (y < -.7 || y > .5 || (Math.abs(x) < 3.2 && z > -12)) continue;
        const cx = Math.floor(x / 1.7), cz = Math.floor(z / 1.7); if (E.fbm3(cx * .9, cz * .9, 4.4, 2) < -.2) continue;
        d.position.set(x, y - .05, z); d.rotation.set(E.R2(-.2, .2), E.R2(0, 6.28), E.R2(-.15, .15)); d.scale.setScalar(E.R2(.6, 1.4)); d.updateMatrix(); im.setMatrixAt(n, d.matrix);
        col.setRGB(E.R2(.32, .55), E.R2(.42, .55), E.R2(.15, .22)); im.setColorAt(n, col); n++; }
      im.count = n; im.castShadow = true; g.add(im); S.reeds = im;
      const ct = new T.Group(); g.add(ct); const ctM = E.std(0x5a3a22, { roughness: .9 }), stM = E.std(0x5f6e35);
      for (let i = 0; i < 90; i++) { const x = E.R2(-40, 40), z = -10 + .012 * x * x + E.R2(-1.5, 2.5), y = H(E, x, z); if (y < -.6 || y > .5 || Math.abs(x) < 3.2) continue; const hgt = E.R2(1.2, 1.8);
        E.mesh(new T.CylinderGeometry(.012, .016, hgt, 5), stM, ct, x, y + hgt / 2, z); const hd = E.mesh(new T.CylinderGeometry(.04, .04, .22, 10), ctM, ct, x, y + hgt - .15, z); E.mesh(new T.SphereGeometry(.04, 10, 6), ctM, ct, x, y + hgt - .04, z).scale.y = .6; E.mesh(new T.SphereGeometry(.04, 10, 6), ctM, ct, x, y + hgt - .26, z).scale.y = .6; } }
    const padG = new T.CircleGeometry(.32, 24, .2, Math.PI * 2 - .4); padG.rotateX(-Math.PI / 2);
    const padTex = E.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#3f6a2c'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,200,110,.5)'; c.lineWidth = 2; for (let a = 0; a < 6.28; a += .35) { c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(a) * 64, 64 + Math.sin(a) * 64); c.stroke(); } c.fillStyle = 'rgba(120,70,40,.3)'; for (let i = 0; i < 40; i++) c.fillRect(Math.random() * w, Math.random() * h, 4, 3); });
    S.pads = []; const padM = new T.MeshStandardMaterial({ map: padTex, roughness: .5 });
    for (let i = 0; i < 40; i++) { const x = E.R2(-22, 22), z = -8.5 + .012 * x * x + E.R2(0, 4); if (Math.abs(x) < 3.5) continue; const m = E.mesh(padG, padM, g, x, .02, z); m.rotation.y = E.R2(0, 6); m.scale.setScalar(E.R2(.6, 1.3)); S.pads.push(m);
      if (E.rnd() < .15) { const fl = new T.Group(); fl.position.set(x + .1, .04, z); g.add(fl); for (let k = 0; k < 7; k++) { const pt = E.mesh(new T.SphereGeometry(.05, 8, 6), E.std(0xf4eef0, { roughness: .5 }), fl); pt.scale.set(.6, .35, 1.6); pt.position.set(Math.cos(k * .9) * .06, .03, Math.sin(k * .9) * .06); pt.rotation.y = -k * .9; } E.mesh(new T.SphereGeometry(.03, 8, 6), E.std(0xf2c92e), fl, 0, .05, 0); } }

    // bank vegetation: grass tufts, bushes, more rocks
    { const tb = new T.PlaneGeometry(.06, .55, 1, 3); tb.translate(0, .27, 0); const p = tb.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i) / .55; p.setX(i, p.getX(i) * (1 - k) + k * k * .12); } tb.computeVertexNormals();
      const N = 9000, im = new T.InstancedMesh(tb, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .85, side: T.DoubleSide }), N), d = new T.Object3D(), col = new T.Color(); let n = 0;
      for (let tries = 0; tries < 60000 && n < N; tries++) { const x = E.R2(-40, 40), z = E.R2(-14.0, 10), y = H(E, x, z); if (y < .35 || y > 2.3) continue;
        d.position.set(x, y - .03, z); d.rotation.set(E.R2(-.3, .3), E.R2(0, 6.28), E.R2(-.3, .3)); d.scale.setScalar(E.R2(.6, 1.5)); d.updateMatrix(); im.setMatrixAt(n, d.matrix);
        const dry = E.rnd() < .3; col.setRGB(dry ? E.R2(.5, .62) : E.R2(.25, .38), dry ? E.R2(.45, .52) : E.R2(.38, .5), dry ? .22 : E.R2(.12, .2)); im.setColorAt(n, col); n++; }
      im.count = n; g.add(im); }
    { const bushG = [0, 1, 2].map(v => { const c = new T.IcosahedronGeometry(1, 3), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + E.fbm3(x * 2.2 + v * 3, y * 2.2, z * 2.2, 4) * .4 + E.fbm3(x * 8, y * 8, z * 8 + v, 2) * .1; p.setXYZ(i, x * n, Math.max(-.2, y) * n * .7, z * n); } c.computeVertexNormals();
        vcolor(c, (x, y, z) => { const k = .75 + E.fbm3(x * 6 + v, y * 6, z * 6, 2) * .4 + y * .15; return [.2 * k, .33 * k, .14 * k]; }); return c; });
      const bm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
      for (let i = 0; i < 46; i++) { const x = E.R2(-34, 34), z = E.R2(-14, 4), y = H(E, x, z); if (y < .4 || y > 2.1 || Math.abs(x) < 3) continue; const m = E.mesh(E.pick(bushG), bm, g, x, y, z); m.scale.set(E.R2(.5, 1.1), E.R2(.5, .9), E.R2(.5, 1.1)); m.rotation.y = E.R2(0, 6); }
      for (let i = 0; i < 40; i++) { const x = E.R2(-34, 34), z = E.R2(-14, 4), y = H(E, x, z); if (y < -.3 || y > 2.1 || Math.abs(x) < 2.6) continue; const s2 = E.R2(.15, .6); const m = E.mesh(rockGeo(E, 200 + i, 3, true), new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), g, x, y + s2 * .05, z); m.scale.set(s2 * E.R2(.8, 1.5), s2, s2 * E.R2(.8, 1.4)); m.rotation.y = E.R2(0, 6); } }
    // lake water (top and underside) with ripple bump
    const wg = new T.PlaneGeometry(240, 240, 150, 150); wg.rotateX(-Math.PI / 2);
    const rip = E.canvasTex(256, 256, (c, w, h) => { const id = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 128 + 60 * E.noise.noise(x / 18, y / 9) + 30 * E.noise.noise(x / 6, y / 3); const k = (y * w + x) * 4; id.data[k] = id.data[k + 1] = id.data[k + 2] = v; id.data[k + 3] = 255; } c.putImageData(id, 0, 0); });
    rip.wrapS = rip.wrapT = T.RepeatWrapping; rip.repeat.set(60, 60);
    S.water = new T.Mesh(wg, new T.MeshStandardMaterial({ color: 0x31514b, roughness: .14, metalness: .2, transparent: true, opacity: .9, bumpMap: rip, bumpScale: .4 })); S.water.receiveShadow = true; g.add(S.water);
    const ripU = rip.clone(); ripU.needsUpdate = true; ripU.repeat.set(26, 26); S.waterUnder = new T.Mesh(wg, new T.MeshBasicMaterial({ color: 0xa8e0cf, map: ripU, side: T.BackSide, transparent: true, opacity: .8, fog: false })); g.add(S.waterUnder);
    S.waterBase = wg.attributes.position.array.slice();

    // lake bed: weeds, a sunken log, stones
    { const bl = new T.PlaneGeometry(.08, 1.6, 1, 6); bl.translate(0, .8, 0); const p = bl.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y / 1.6; p.setX(i, p.getX(i) * (1 - k * .7) + Math.sin(k * 3) * .12); } bl.computeVertexNormals();
      const N = 1100, im = new T.InstancedMesh(bl, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .8, side: T.DoubleSide }), N), d = new T.Object3D(), col = new T.Color();
      for (let i = 0; i < N; i++) { const a = E.R2(0, 6.28), r = Math.sqrt(E.rnd()) * 14, x = Math.cos(a) * r, z = Math.sin(a) * r; d.position.set(x, H(E, x, z), z); d.rotation.set(E.R2(-.2, .2), E.R2(0, 6.28), E.R2(-.2, .2)); d.scale.setScalar(E.R2(.5, 1.5)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); col.setRGB(E.R2(.2, .32), E.R2(.32, .45), E.R2(.12, .2)); im.setColorAt(i, col); }
      g.add(im); S.weeds = im; }
    { const lg = new T.CylinderGeometry(.25, .3, 5, 14, 10), p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + E.fbm3(x * 3, y * .8, z * 3, 3) * .25; p.setXYZ(i, x * n, y, z * n); } lg.computeVertexNormals();
      const lm = E.mesh(lg, barkM, g, -3.5, H(E, -3.5, 3) + .25, 3); lm.rotation.set(Math.PI / 2, 0, .6); }
    for (let i = 0; i < 26; i++) { const a = E.R2(0, 6.28), r = E.R2(3, 14), x = Math.cos(a) * r, z = Math.sin(a) * r, s = E.R2(.2, .8); const m = E.mesh(rockGeo(E, 50 + i, 3, true), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), g, x, H(E, x, z) + s * .1, z); m.scale.setScalar(s); }
    // light shafts seen underwater
    S.shafts = []; const shM = new T.MeshBasicMaterial({ color: 0x9fd0c0, transparent: true, opacity: .07, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
    for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.PlaneGeometry(E.R2(.6, 1.6), 12), shM); m.position.set(E.R2(-8, 8), -6, E.R2(-6, 8)); m.rotation.set(0, E.R2(0, 3), E.R2(-.25, .25)); g.add(m); S.shafts.push(m); }

    // the car
    S.car = buildCar(E); g.add(S.car.car);
    S.spot = new T.SpotLight(0xfff0cc, 0, 18, .45, .6, 1); S.spot.position.set(2.4, .74, 0); S.car.body.add(S.spot); S.spot.target.position.set(8, -.5, 0); S.car.body.add(S.spot.target);
    const beamG = new T.ConeGeometry(.9, 6, 24, 1, true); beamG.rotateZ(Math.PI / 2); beamG.translate(3.2, 0, 0);
    const beamM = new T.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: .1, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
    S.beams = [-1, 1].map(s => { const m = new T.Mesh(beamG, beamM); m.position.set(2.36, .74, s * .6); m.rotation.z = -.08; S.car.body.add(m); return m; });

    // the driver
    S.p = E.person({ shirt: 0x2e5d8c, pants: 0x3a3f4a, hair: 0x3b2416, skin: 0xd8a07a, shoes: 0x2b2b2b, scale: .9 });
    S.belt = E.mesh(new T.BoxGeometry(.06, .62, .015), E.std(0x22252b, { roughness: .7 }), S.p.spine, 0, .27, .205); S.belt.rotation.z = .75;
    E.mesh(new T.BoxGeometry(.05, .05, .02), E.std(0xc0c4ca, { metalness: .8, roughness: .3 }), S.belt, 0, -.24, .01);
    g.add(S.p.root);

    // particles, ripples
    S.ripples = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, .025, 6, 64), new T.MeshBasicMaterial({ color: 0xdde9e6, transparent: true, opacity: .4, depthWrite: false })); m.rotation.x = Math.PI / 2; g.add(m); return m; });
    S.pRip = [0, 1].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, .02, 6, 48), new T.MeshBasicMaterial({ color: 0xdde9e6, transparent: true, opacity: .4, depthWrite: false })); m.rotation.x = Math.PI / 2; g.add(m); return m; });
    S.splash = E.particles(900, { color: 0xeaf4f2, size: .12, opacity: .9 }); g.add(S.splash.pts);
    S.bub = E.particles(500, { color: 0xdff4ff, size: .08, opacity: .75 }); g.add(S.bub.pts);
    S.foam = E.particles(400, { color: 0xffffff, size: .1, opacity: .6 }); g.add(S.foam.pts);
    S.rain = E.particles(2600, { color: 0xd7e2e8, size: .05, opacity: .6 }); g.add(S.rain.pts);
    S.silt = E.particles(700, { color: 0xb5cfc0, size: .05, opacity: .4 }); g.add(S.silt.pts);
  }

  /* ---------- helpers ---------- */
  // road curve into the guardrail gap: returns [x, z, heading, _, side-offset x, side-offset z]
  function bez(u) { const P = [[-13, -18.4], [-4, -18.4], [0, -16.2], [0, -13.6]]; const m = 1 - u;
    const x = m * m * m * P[0][0] + 3 * m * m * u * P[1][0] + 3 * m * u * u * P[2][0] + u * u * u * P[3][0], z = m * m * m * P[0][1] + 3 * m * m * u * P[1][1] + 3 * m * u * u * P[2][1] + u * u * u * P[3][1];
    const dx = 3 * m * m * (P[1][0] - P[0][0]) + 6 * m * u * (P[2][0] - P[1][0]) + 3 * u * u * (P[3][0] - P[2][0]), dz = 3 * m * m * (P[1][1] - P[0][1]) + 6 * m * u * (P[2][1] - P[1][1]) + 3 * u * u * (P[3][1] - P[2][1]);
    const L = Math.hypot(dx, dz) || 1; return [x, z, Math.atan2(-dz, dx), 0, -dz / L, dx / L]; }
  const B = i => TL.beats[i];
  const WL = [.45, .45, .5, .58, .7, .93, 1.45, 5.0], PITCH = [.02, .03, .05, .07, .1, .2, .32, .55];
  function carState(E) { const b = E.beat, age = E.t - B(b).t0;
    if (b === 7) { const k = E.ss(0, (B(7).t1 - B(7).t0) * .9, age); return [E.lp(WL[6], WL[7], k * k), E.lp(PITCH[6], PITCH[7], E.ss(0, .5, k))]; }
    const w = E.ss(0, 2, age); return [E.lp(WL[b - 1] || WL[0], WL[b], w), E.lp(PITCH[b - 1] || PITCH[0], PITCH[b], w)]; }
  function placeCar(E, x, y, z, hd, pitch, roll) { S.car.car.position.set(x, y, z); S.car.car.rotation.set(0, hd, 0); S.car.inner.rotation.set(roll || 0, 0, -pitch); S.car.car.updateMatrixWorld(true); }
  function floatCar(E, wl, pitch) { const t = E.t; placeCar(E, 0, -wl + W(0, 0, t) * .7, 0, -Math.PI / 2 + Math.sin(t * .3) * .03, pitch + Math.sin(t * 1.1) * .012 * (wl < 2 ? 1 : 0), Math.sin(t * .9) * .025); }
  function water(E) { const t = E.t, a = S.water.geometry.attributes.position, b = S.waterBase;
    for (let i = 0; i < a.count; i++) a.array[i * 3 + 1] = W(b[i * 3], b[i * 3 + 2], t);
    a.needsUpdate = true; S.water.geometry.computeVertexNormals(); S.water.material.bumpMap.offset.set(t * .01, t * .006);
    S.pads.forEach((m, i) => { m.position.y = W(m.position.x, m.position.z, t) + .02; }); }
  function mood(E, dusk, rain, under) {
    S.sky.uniforms.dusk.value = dusk; S.skyM.visible = !under; S.shafts.forEach(m => m.visible = !!under); S.waterUnder.visible = !!under; S.water.visible = !under;
    S.beams.forEach(m => m.visible = !!under); S.spot.intensity = under ? 2.5 : 0; S.silt.pts.visible = !!under;
    if (under) { E.scene.fog.color.set(0x1f4a41); E.scene.fog.near = .5; E.scene.fog.far = 19 - dusk * 4; E.scene.background = new T.Color(0x1f4a41).multiplyScalar(1 - dusk * .4);
      S.hemi.intensity = .45; S.sun.intensity = .35; E.tint = [.85, 1.02, 1.0];
      const t = E.t; S.shafts.forEach((m, i) => { m.material.opacity = .09 * (1 - dusk * .5); m.rotation.z = Math.sin(t * .3 + i) * .2; });
      const c = E.cam.position; S.silt.set(s => [c.x + (s[0] - .5) * 12, Math.min(-.2, -.5 - s[1] * 8 + Math.sin(t * .4 + s[3] * 6) * .2), c.z + (s[2] - .5) * 12 - 2]);
    } else { E.scene.background = null; E.scene.fog.color.copy(new T.Color(0xa4adb2).lerp(new T.Color(0x262c31), dusk)); E.scene.fog.near = 30 - dusk * 18; E.scene.fog.far = 300 - dusk * 170;
      S.hemi.intensity = .6 - dusk * .28; S.sun.intensity = .8 - dusk * .5; E.tint = [1 - dusk * .14, 1 - dusk * .06, 1 + dusk * .07]; }
    S.headM.emissiveIntensity = .9 + dusk * .6; S.tailM.emissiveIntensity = .9 + dusk * .6;
    S.rain.pts.visible = rain > 0 && !under; S.rain.pts.material.opacity = .55 * rain;
    const t = E.t, c = E.cam.position; S.rain.set(s => { const y = 12 - ((s[1] * 14 + t * (9 + s[3] * 4)) % 14); return [c.x + (s[0] - .5) * 22, y - 1, c.z - 1 - s[2] * 18]; });
  }
  function ripples(E, x, z, on, big) { const t = E.t; S.ripples.forEach((r, i) => { const ph = ((t * .35 + i / 4) % 1); r.visible = on; r.position.set(x, W(x, z, t) + .02, z); r.scale.set((big || 2.6) * (.8 + ph * 1.6), (big || 2.6) * (.8 + ph * 1.6) * 1.0, 1); r.material.opacity = .25 * (1 - ph); }); }
  function pRipples(E, x, z, on) { const t = E.t; S.pRip.forEach((r, i) => { const ph = ((t * .5 + i / 2) % 1); r.visible = on; r.position.set(x, W(x, z, t) + .02, z); r.scale.setScalar(.35 + ph * 1.3); r.material.opacity = .3 * (1 - ph); }); }
  function splash(E, age, x, z) { S.splash.pts.visible = age > 0 && age < 2.4;
    S.splash.set(q => { const a = q[0] * 6.283, v = 1.5 + q[1] * 5, up = 3 + q[2] * 7, tt = age * (.7 + q[3] * .6); return [x + Math.cos(a) * v * tt * .6 * (1.2), Math.max(-.2, up * tt - 4.9 * tt * tt), z + Math.sin(a) * v * tt * .6 + 1.2]; }); }
  function bubbles(E, rate) { // air escaping from the cabin and rising to the surface
    S.bub.pts.visible = rate > 0; S.foam.pts.visible = rate > 0; if (!rate) return;
    const t = E.t, o = new T.Vector3(); S.car.body.localToWorld(o.set(-.4, 1.3, 0));
    S.bub.set(s => { const per = 2.2, ph = ((t * (.6 + s[3] * .5) + s[0] * per) % per) / per, y = o.y + ph * (Math.max(.5, -o.y)); return [o.x + (s[1] - .5) * 1.6 + Math.sin(t * 3 + s[2] * 9) * .08 * ph, Math.min(-.03, y), o.z + (s[2] - .5) * 2.2]; });
    S.foam.pts.material.opacity = .55 * rate; S.foam.set(s => { const a = s[0] * 6.28, r = Math.sqrt(s[1]) * 1.6 * rate; return [o.x + Math.cos(a) * r, W(o.x, o.z, t) + .03 + s[2] * .05 * Math.abs(Math.sin(t * 6 + s[3] * 20)), o.z + Math.sin(a) * r * 1.3]; });
  }
  // driver in the seat (car-local coordinates)
  function seated(E, face, arms, k) { const p = S.p; if (p.root.parent !== S.car.body) S.car.body.add(p.root);
    p.root.position.set(-.18, .14, -.4); p.root.rotation.set(0, Math.PI / 2, 0); p.pose('sit', E.t); p.face(face, E.t);
    const t = E.t, a = p.aL, b = p.aR;
    if (arms === 'wheel') { a.sh.rotation.set(-1.2, 0, -.1); b.sh.rotation.set(-1.2, 0, .1); a.el.rotation.x = b.el.rotation.x = -.5; }
    else if (arms === 'panic') { const w = Math.sin(t * 9); a.sh.rotation.set(-1.9 + w * .4, 0, -.35); b.sh.rotation.set(-1.9 - w * .4, 0, .35); a.el.rotation.x = b.el.rotation.x = -.9 + w * .2; p.head.rotation.y = Math.sin(t * 3) * .5; }
    else if (arms === 'belt') { const w = E.ss(0, .5, k) - E.ss(.6, 1, k); b.sh.rotation.set(-.4 - w * .3, 0, .1 - w * .2); b.el.rotation.x = -1.2 - w * .3; a.sh.rotation.set(-.6, 0, -.2); a.el.rotation.x = -1.0; p.head.rotation.x = .35 * w; p.head.rotation.y = -.4 * w; }
    else if (arms === 'door') { const w = Math.sin(t * 5); b.sh.rotation.set(-.6, 0, 1.2 + w * .1); b.el.rotation.x = -.3; a.sh.rotation.set(-1.4, 0, .4); a.el.rotation.x = -1.2; p.head.rotation.y = -1.0; }
    else if (arms === 'window') { b.sh.rotation.set(-.3, 0, .9); b.el.rotation.x = -1.4; a.sh.rotation.set(-1.0, 0, -.2); a.el.rotation.x = -.6; p.head.rotation.y = -1.1; }
  }
  function toWorld(E) { if (S.p.root.parent !== E.groups.lake) E.groups.lake.add(S.p.root); }
  function swimmer(E, k, pose, face, amt) { toWorld(E); const t = E.t, x = E.lp(1.9, 3.3, k), z = E.lp(.5, 1.3, k), y = W(x, z, t);
    S.p.root.position.set(x, y - 1.0, z); S.p.root.rotation.set(0, .5 + Math.sin(t * .4) * .15, 0); if (pose) S.p.pose(pose, t, amt == null ? 1 : amt); if (face) S.p.face(face, t);
    pRipples(E, x, z, true); return [x, y, z]; }
  function frontWin(down) { S.car.wins['f-1'].position.y = -.5 * down; S.car.wins['f-1'].visible = down < .98; }
  function base(E, dusk, rain, under) { E.only('lake'); water(E); mood(E, dusk, rain, under); S.splash.pts.visible = false; bubbles(E, 0); pRipples(E, 0, 0, false); S.belt.visible = true; frontWin(0); S.p.tint('pale', 0); }

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: the car swerves through the guardrail and flies off the bank
      (E, u, s, d) => { base(E, 0, 0); ripples(E, 0, 0, false);
        const k = E.cl(s / (d + .05), 0, 1); let x, y, z, hd, pt = 0;
        if (k < .55) { const q = bez(k / .55); x = q[0]; z = q[1]; y = ROAD_Y; hd = q[2]; }
        else { const v = (k - .55) / .45; x = 0; z = -13.6 + v * 11.5; y = ROAD_Y + .7 * v - 1.9 * v * v; hd = -Math.PI / 2; pt = v * .22; }
        placeCar(E, x, y, z, hd, pt, 0); S.wheels.forEach(w => w.rotation.z = -E.t * 14);
        seated(E, k < .4 ? 'calm' : 'shock', k < .5 ? 'wheel' : 'panic');
        E.look(5, 3.5, 0, x * .6, 1.9, z * .8 - 1.5, 50); },
      (E, u, s) => { base(E, 0, 0); const hitT = .18;
        if (s < hitT) { const v = s / hitT; placeCar(E, 0, E.lp(.5, -.4, v), E.lp(-2, 0, v), -Math.PI / 2, .22, 0); ripples(E, 0, 0, false); }
        else { const a = s - hitT, wl = .45 + .55 * Math.exp(-a * 2.5) * Math.cos(a * 5); floatCar(E, wl, .03 + .2 * Math.exp(-a * 3)); ripples(E, 0, 0, true, 2.8); if (a < .4) E.shake = .45 * Math.exp(-a * 6); }
        splash(E, s - hitT, 0, 0); seated(E, 'shock', 'panic');
        E.look(6.2, 1.6, 6.4, 0, .6, .2, 50); }
    ],
    [ // 2 s: floating, about a minute to get out
      (E, u, s) => { base(E, .05, 0); const [wl, pt] = carState(E); floatCar(E, wl, pt); ripples(E, 0, 0, true); splash(E, s + 1.2 + 0, 0, 0); seated(E, 'scared', 'panic');
        E.move([5.4, 1.2, 5.6], [4.6, 1.1, 5.0], [0, .7, .3], [0, .75, .2], E.ease(u), 50); },
      (E, u, s) => { base(E, .06, 0); const [wl, pt] = carState(E); floatCar(E, wl, pt); ripples(E, 0, 0, true); seated(E, 'scared', 'panic');
        E.move([4.4, 2.0, 1.6], [4.0, 1.9, 1.0], [0, .55, -.1], [0, .55, -.15], E.ease(u), 50); }
    ],
    [ // 5 s: seatbelt off; the door won't open
      (E, u, s) => { base(E, .1, .1); const [wl, pt] = carState(E); floatCar(E, wl, pt); ripples(E, 0, 0, true); seated(E, 'scared', 'belt', u); S.belt.visible = u < .55;
        E.move([4.0, 1.9, .5], [3.8, 1.85, .2], [0, .55, -.2], [0, .55, -.2], E.ease(u), 50); },
      (E, u, s) => { base(E, .12, .12); const [wl, pt] = carState(E); floatCar(E, wl, pt); ripples(E, 0, 0, true); seated(E, 'pain', 'door'); S.belt.visible = false;
        E.move([4.0, .75, -1.6], [3.6, .8, -1.0], [0, .85, 0], [0, .9, 0], E.ease(u), 50); }
    ],
    [ // 15 s: the window goes down
      (E, u, s) => { base(E, .17, .2); const [wl, pt] = carState(E); floatCar(E, wl, pt); ripples(E, 0, 0, true); seated(E, 'scared', 'window'); S.belt.visible = false; frontWin(E.ss(.1, .9, u));
        E.move([4.3, 1.9, 1.7], [4.0, 1.85, 1.2], [0, .55, 0], [0, .55, 0], E.ease(u), 50); },
      (E, u, s) => { base(E, .2, .25); const [wl, pt] = carState(E); floatCar(E, wl, pt); ripples(E, 0, 0, true); seated(E, 'scared', 'window'); S.belt.visible = false; frontWin(1);
        E.move([4.6, 3.4, -4.8], [5.0, 3.1, -3.8], [0, .8, .3], [0, .8, .4], E.ease(u), 50); }
    ],
    [ // 30 s: out through the window
      (E, u, s) => { base(E, .28, .35); const [wl, pt] = carState(E); floatCar(E, wl, pt); ripples(E, 0, 0, true); S.belt.visible = false; frontWin(1);
        const p = S.p; if (p.root.parent !== S.car.body) S.car.body.add(p.root);
        const k = E.ss(0, .95, u), a = E.ss(0, .35, k), b = E.ss(.3, .75, k), c = E.ss(.7, 1, k);
        p.root.position.set(E.lp(-.18, .1, a) + .15 * b, E.lp(.14, .62, a) + .2 * b - (wl + .9) * c, E.lp(-.4, -.6, a) - .75 * b - .6 * c);
        p.root.rotation.set(0, E.lp(Math.PI / 2, Math.PI, a), 0); p.body.rotation.x = 0;
        p.mix([['sit', 1 - a], ['panic', a * (1 - c)], ['tread', c]], E.t); p.body.rotation.x += .9 * b * (1 - c); p.face('scared', E.t);
        E.move([4.8, 1.8, 3.4], [4.4, 1.6, 3.0], [.9, 1.0, 0], [1.1, .8, 0], E.ease(u), 50); },
      (E, u, s) => { base(E, .3, .4); const [wl, pt] = carState(E); floatCar(E, wl, pt); ripples(E, 0, 0, true); frontWin(1);
        const k = E.lp(0, .15, u); const q = swimmer(E, k, null, 'scared'); S.p.mix([['panic', 1 - E.ss(0, 1.2, s)], ['tread', E.ss(0, 1.2, s)]], E.t);
        E.move([5.6, 1.15, 3.0], [5.2, 1.1, 2.6], [1.6, .5, .2], [1.8, .5, .3], E.ease(u), 50); }
    ],
    [ // 45 s: water at the windows, nose down
      (E, u, s) => { base(E, .4, .5); const [wl, pt] = carState(E); floatCar(E, wl, pt); ripples(E, 0, 0, true, 3); frontWin(1); bubbles(E, .3);
        swimmer(E, E.lp(.15, .35, u), 'tread', 'scared');
        E.move([6.8, 1.6, 6.2], [6.2, 1.4, 5.6], [1.2, .3, 0], [1.3, .3, 0], E.ease(u), 50); },
      (E, u, s) => { base(E, .42, .5, true); const [wl, pt] = carState(E); floatCar(E, wl, pt); frontWin(1); bubbles(E, .5); ripples(E, 0, 0, false);
        swimmer(E, E.lp(.35, .45, u), 'tread', 'scared'); pRipples(E, 0, 0, false);
        E.move([4.6, -2.4, 4.8], [4.0, -2.2, 4.4], [.6, -.9, 0], [.6, -.8, 0], E.ease(u), 50); }
    ],
    [ // 1 minute: windows under, pinned shut
      (E, u, s) => { base(E, .52, .65); const [wl, pt] = carState(E); floatCar(E, wl, pt); ripples(E, 0, 0, true, 3.2); frontWin(1); bubbles(E, .8);
        const q = swimmer(E, E.lp(.5, .7, u), 'tread', 'cold'); S.p.tint('pale', .35);
        E.move([q[0] + 2.8, 1.0, q[2] + 2.4], [q[0] + 2.4, .95, q[2] + 2.1], [q[0] - 1.0, .3, q[2] - .6], [q[0] - 1.1, .3, q[2] - .6], E.ease(u), 50); },
      (E, u, s) => { base(E, .55, .7, true); const [wl, pt] = carState(E); floatCar(E, wl, pt); frontWin(1); bubbles(E, 1); ripples(E, 0, 0, false);
        swimmer(E, E.lp(.7, .8, u), 'tread', 'cold'); pRipples(E, 0, 0, false); S.p.tint('pale', .4);
        E.move([-3.8, -2.6, 4.4], [-3.4, -2.9, 4.0], [0, -1.5, .2], [0, -1.6, .3], E.ease(u), 50); }
    ],
    [ // under: the car sinks out of sight
      (E, u, s) => { base(E, .65, .8, true); const [wl, pt] = carState(E); floatCar(E, wl, pt); frontWin(1); bubbles(E, 1); ripples(E, 0, 0, false);
        swimmer(E, .85, 'tread', 'cold'); pRipples(E, 0, 0, false); S.p.tint('pale', .45);
        const cy = -wl; E.move([4.8, cy + 1.6, 6.4], [4.2, cy + .9, 5.6], [0, cy + .3, .5], [0, cy, .6], E.ease(u), 50); },
      (E, u, s) => { base(E, .75, 1); const [wl, pt] = carState(E); floatCar(E, wl, pt); frontWin(1); bubbles(E, .6 * (1 - u)); ripples(E, 0, .6, true, 3.4);
        const q = swimmer(E, .9, 'tread', 'cold'); S.p.tint('pale', .5);
        E.move([q[0] + 2.4, 1.3, q[2] + 3.6], [q[0] + 9, 8, q[2] + 17], [q[0] - .6, .35, q[2]], [q[0] - 1.5, 0, q[2] - 2], E.ease(u), 50); }
    ]
  ];
  return { setup, beats };
})();
