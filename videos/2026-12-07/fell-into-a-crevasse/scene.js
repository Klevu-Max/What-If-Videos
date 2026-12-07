/* What if you fell into a glacier crevasse? (running clock) */
const SCENE = (() => {
  let T, S = {};

  function iceTex(E) {
    return E.canvasTex(512, 512, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#dff1fb'); gr.addColorStop(.45, '#8fc6e8'); gr.addColorStop(1, '#2f6f98');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { // annual layers
        const y = Math.random() * h;
        c.strokeStyle = `rgba(255,255,255,${.06 + Math.random() * .22})`; c.lineWidth = 2 + Math.random() * 9;
        c.beginPath(); c.moveTo(0, y); for (let x = 0; x < w; x += 24) c.lineTo(x, y + Math.sin(x * .03 + i) * 7); c.stroke();
      }
      for (let i = 0; i < 1400; i++) { // bubbles and fracture flecks
        c.fillStyle = `rgba(255,255,255,${Math.random() * .5})`;
        const r = 1 + Math.random() * 3; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, r, 0, 7); c.fill();
      }
      for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(20,60,90,${.05 + Math.random() * .15})`; c.lineWidth = 1 + Math.random() * 2;
        const x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (Math.random() - .5) * 90, y + Math.random() * 120); c.stroke(); }
    });
  }
  function snowTex(E) {
    return E.canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#eef5fb'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const g = Math.random();
        c.fillStyle = `rgba(${200 + g * 55},${216 + g * 39},${232 + g * 23},${.3 + Math.random() * .4})`;
        c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 2 + Math.random() * 4); }
      for (let i = 0; i < 24; i++) { c.fillStyle = 'rgba(150,180,205,.22)';
        c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 30 + Math.random() * 70, 8 + Math.random() * 18, Math.random() * 3, 0, 7); c.fill(); }
    });
  }
  function chunk(E, parent, x, y, z, s, mat) { // irregular ice/snow block
    const g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i),
      n = 1 + E.fbm3(a * 2.3 + x * .3, b * 2.3, c * 2.3 + z * .3, 4) * .5; p.setXYZ(i, a * n, b * n, c * n); }
    g.computeVertexNormals();
    const m = E.mesh(g, mat, parent, x, y, z);
    m.scale.set(s * E.R2(.8, 1.3), s * E.R2(.5, .9), s * E.R2(.8, 1.3));
    m.rotation.set(E.R2(0, 3), E.R2(0, 6), E.R2(0, 3));
    return m;
  }
  function icicle(E, parent, x, y, z, len, mat) {
    const pts = []; [[0, .09], [len * .4, .055], [len * .8, .022], [len, 0]].forEach(q => pts.push(new T.Vector2(Math.max(.004, q[1]), -q[0])));
    const m = E.mesh(new T.LatheGeometry(pts, 10), mat, parent, x, y, z); m.rotation.z = E.R2(-.08, .08); return m;
  }
  // one wall of the slot: a displaced slab facing the gap
  function wall(E, parent, side, texM) {
    const g = new T.PlaneGeometry(22, 46, 60, 90), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      const taper = 1.05 + Math.max(0, y + 6) * .085;           // the slot pinches shut lower down
      const n = E.fbm3(x * .22 + side * 9, y * .16, side * 3, 5) * .85 + E.fbm3(x * .7, y * .55, 7, 3) * .22;
      p.setZ(i, n - taper);
    }
    g.computeVertexNormals();
    const m = new T.Mesh(g, texM); m.rotation.y = side * Math.PI / 2; m.position.set(side * 0, 10, 0);
    m.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    m.position.x = side * 1.0; m.receiveShadow = true; parent.add(m);
    return m;
  }

  function setup(E) {
    T = E.THREE; E.cam.setViewOffset(1080, 1920, -170, 0, 1080, 1920); /* subject right of the clock panel */ S.E = E;
    const iceM = E.std(0x9fd0ea, { roughness: .28, metalness: .02, map: iceTex(E) });
    iceM.map.wrapS = iceM.map.wrapT = T.RepeatWrapping; iceM.map.repeat.set(2, 4);
    const iceD = E.std(0x74b2d6, { roughness: .35, map: iceTex(E) });
    const snowM = E.std(0x8ea6bc, { roughness: .95, map: snowTex(E) });
    snowM.map.wrapS = snowM.map.wrapT = T.RepeatWrapping; snowM.map.repeat.set(16, 16);

    const deepM = E.std(0x54718a, { roughness: .95, map: snowM.map });
    /* ---------- surface: the glacier, before the fall ---------- */
    const sg = E.group('surface');
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x2f6ea8) }, hor: { value: new T.Color(0xdfe9f2) }, dusk: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top,hor;uniform float dusk;varying vec3 p;void main(){float k=smoothstep(-.05,.5,normalize(p).y);vec3 c=mix(hor,top,k);c=mix(c,mix(vec3(.1,.14,.22),vec3(.02,.04,.09),k),dusk);gl_FragColor=vec4(c,1.);}' });
    sg.add(new T.Mesh(new T.SphereGeometry(900, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xa9c2d6, 60, 420);
    S.hemi = new T.HemisphereLight(0xc6dcee, 0x46637c, .55); sg.add(S.hemi);
    S.sun = new T.DirectionalLight(0xffeedd, .8); S.sun.position.set(-20, 34, 16); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, far: 120 }); S.sun.shadow.camera.updateProjectionMatrix();
    sg.add(S.sun); sg.add(S.sun.target);
    S.fillS = new T.DirectionalLight(0xe8f2ff, .4); sg.add(S.fillS); sg.add(S.fillS.target);
    // glacier surface with a dark crack running across it
    const fg = new T.PlaneGeometry(500, 500, 170, 170); fg.rotateX(-Math.PI / 2);
    const fp = fg.attributes.position;
    for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), z = fp.getZ(i);
      let y = E.fbm3(x * .018, 0, z * .018, 4) * 2.6 + E.fbm3(x * .14, 3, z * .14, 3) * .12;
      const crack = Math.abs(z - 2.5 - Math.sin(x * .09) * 1.6);
      if (crack < 1.5) y -= (1.5 - crack) * (1.5 - crack) * 5.5;      // the slot itself
      fp.setY(i, y); }
    fg.computeVertexNormals();
    E.mesh(fg, snowM, sg, 0, 0, 0);
    for (let i = 0; i < 70; i++) chunk(E, sg, E.R2(-26, 26), .1, E.R2(-24, 24), E.R2(.2, .8), snowM);
    // mountains around the horizon
    for (let i = 0; i < 20; i++) {
      const a = E.R2(0, 6.283), d = E.R2(170, 330), hgt = E.R2(45, 130);
      const cg = new T.ConeGeometry(hgt * .85, hgt, 9, 4), cp = cg.attributes.position;
      for (let k = 0; k < cp.count; k++) { const x = cp.getX(k), y = cp.getY(k), z = cp.getZ(k);
        cp.setXYZ(k, x * (1 + E.fbm3(x * .04, y * .04, z * .04, 3) * .3), y, z * (1 + E.fbm3(x * .05, y * .05, z * .05, 3) * .3)); }
      cg.computeVertexNormals();
      E.mesh(cg, E.std(E.rnd() > .5 ? 0xdbe8f2 : 0x8a9aa8, { roughness: .9 }), sg, Math.cos(a) * d, hgt * .42, Math.sin(a) * d);
    }
    S.maxS = E.max(); sg.add(S.maxS.root);
    // the broken snow bridge: a ragged dark hole ringed with slabs
    S.hole0 = new T.Group(); sg.add(S.hole0); S.hole0.visible = false;
    { const hg = new T.CircleGeometry(1, 48), q = hg.attributes.position; for (let i = 1; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), n = 1.1 + E.fbm3(x * 2, y * 2, 4, 3) * .5; q.setXY(i, x * n, y * n * .75); }
      const m = new T.Mesh(hg, new T.MeshBasicMaterial({ color: 0x0b2c44 })); m.rotation.x = -Math.PI / 2; m.position.y = .1; S.hole0.add(m);
      for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; chunk(E, S.hole0, Math.cos(a) * E.R2(1.05, 1.35), .1, Math.sin(a) * E.R2(.8, 1.05), E.R2(.1, .24), snowM); } }
    S.burst = E.particles(400, { color: 0xeaf4ff, size: .1, opacity: .8 }); sg.add(S.burst.pts); S.burst.pts.visible = false;
    S.drift = E.particles(2200, { color: 0xffffff, size: .1, opacity: .75 }); sg.add(S.drift.pts);

    /* ---------- inside the crevasse ---------- */
    const ig = E.group('ice');
    ig.add(new T.Mesh(new T.SphereGeometry(400, 24, 14), new T.MeshBasicMaterial({ color: 0x0a2236, side: T.BackSide })));
    S.ihemi = new T.HemisphereLight(0xbfe2f6, 0x08121c, .8); ig.add(S.ihemi);
    S.slot = new T.DirectionalLight(0xdcf0ff, .7); S.slot.position.set(1, 30, 2); ig.add(S.slot); ig.add(S.slot.target);
    S.ifill = new T.DirectionalLight(0xbdddf5, .55); ig.add(S.ifill); ig.add(S.ifill.target);
    S.wallL = wall(E, ig, -1, iceM); S.wallR = wall(E, ig, 1, iceM);
    // back and front ice faces so the slot is enclosed
    [-1, 1].forEach(s => {
      const bg = new T.PlaneGeometry(14, 44, 40, 80), bp = bg.attributes.position;
      for (let i = 0; i < bp.count; i++) bp.setZ(i, E.fbm3(bp.getX(i) * .3, bp.getY(i) * .2, s * 5, 4) * .7);
      bg.computeVertexNormals();
      const m = new T.Mesh(bg, iceD); m.position.set(0, 9, s * 3.4); m.rotation.y = s > 0 ? Math.PI : 0; ig.add(m);
    });
    // floor of the slot: packed snow and fallen blocks
    const flg = new T.PlaneGeometry(10, 8, 40, 32); flg.rotateX(-Math.PI / 2);
    const flp = flg.attributes.position;
    for (let i = 0; i < flp.count; i++) flp.setY(i, E.fbm3(flp.getX(i) * .8, 1, flp.getZ(i) * .8, 4) * .35);
    flg.computeVertexNormals();
    E.mesh(flg, deepM, ig, 0, -.1, 0);
    for (let i = 0; i < 26; i++) chunk(E, ig, E.R2(-1.6, 1.6), E.R2(-.15, .12), E.R2(-2.6, 2.6), E.R2(.14, .4), deepM);
    for (let i = 0; i < 34; i++) icicle(E, ig, E.R2(-1.3, 1.3), E.R2(5, 20), E.R2(-3, 3), E.R2(.4, 1.6), iceM);
    // the hole of daylight far above, plus a shaft of light
    S.hole = E.mesh(new T.PlaneGeometry(4.6, 6.4), new T.MeshBasicMaterial({ color: 0xf2fbff }), ig, 0, 25.5, 0);
    S.hole.rotation.x = -Math.PI / 2;
    S.shaft = E.mesh(new T.CylinderGeometry(1.4, 2.6, 26, 18, 1, true),
      new T.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: .1, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), ig, 0, 12.5, 0);
    // a rope dangling from the lip
    const rope = new T.Group(); ig.add(rope);
    for (let i = 0; i < 40; i++) E.mesh(new T.CylinderGeometry(.035, .035, .62, 6), E.std(0xe8663a, { roughness: .9 }), rope, 1.05 + Math.sin(i * .2) * .07, 25 - i * .6, .5);
    S.rope = rope;
    S.maxI = E.max(); ig.add(S.maxI.root);
    S.breath = E.particles(140, { color: 0xffffff, size: .1, opacity: .3 }); ig.add(S.breath.pts);
    S.spin = E.particles(900, { color: 0xffffff, size: .07, opacity: .6 }); ig.add(S.spin.pts);

    /* ---------- x-ray stage ---------- */
    const xg = E.group('xray');
    const bd = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { c: { value: new T.Color(0x0c2033) } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 c;varying vec3 p;void main(){float k=smoothstep(-.6,.7,normalize(p).y);gl_FragColor=vec4(mix(c*1.9,c*.3,k),1.);}' });
    xg.add(new T.Mesh(new T.SphereGeometry(500, 24, 14), bd));
    xg.add(new T.HemisphereLight(0x5e86b8, 0x101820, .85));
    const xl = new T.DirectionalLight(0xbcd8ff, .55); xl.position.set(-7, 10, 9); xg.add(xl);
    S.X = E.xray(); xg.add(S.X.root);
    for (let i = 0; i < 4; i++) {
      const r = E.mesh(new T.TorusGeometry(1.1 + i * .55, .012, 6, 72), new T.MeshBasicMaterial({ color: 0x4ea8ff, transparent: true, opacity: .3 - i * .055 }), xg, 0, .02, 0);
      r.rotation.x = Math.PI / 2;
    }
    E.mesh(new T.PlaneGeometry(60, 60), new T.MeshBasicMaterial({ color: 0x08182a }), xg, 0, 0, 0).rotation.x = -Math.PI / 2;
    S.spark = E.particles(300, { color: 0x7cc8ff, size: .05, opacity: .45, additive: true }); xg.add(S.spark.pts);
  }

  /* ---------- helpers ---------- */
  function around(E, p, a0, d0, h0, a1, d1, h1, u, fov, turn, fill) {
    const o = p.root.position, ty = o.y + 1.0;
    const a = E.lp(a0, a1, u), d = E.lp(d0, d1, u), h = E.lp(h0, h1, u);
    if (turn !== null) p.root.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)) + (turn == null ? .3 : turn);
    E.look(o.x + Math.cos(a) * d, o.y + h, o.z + Math.sin(a) * d, o.x, ty, o.z, fov || 50);
    const f = fill || S.ifill;
    f.position.set(o.x + Math.cos(a) * d * 1.4, o.y + h + 1.8, o.z + Math.sin(a) * d * 1.4);
    f.target.position.set(o.x, ty, o.z);
  }
  function drift(E, t, k) {
    const c = E.cam.position; S.drift.pts.material.opacity = .7 * k;
    S.drift.set(s => [c.x + (s[0] - .5) * 36 + Math.sin(t + s[2] * 6) * .8, .2 + ((s[1] * 6 + t * (1.4 + s[3])) % 6), c.z - 3 - s[2] * 26]);
  }
  function spin(E, t, k) { // spindrift sifting down the slot
    S.spin.pts.material.opacity = .5 * k;
    S.spin.set(s => [(s[0] - .5) * 2.6, 22 - ((s[1] * 22 + t * (1.1 + s[3] * 1.4)) % 22), (s[2] - .5) * 5]);
  }
  function breath(E, t, rate, show, p) {
    const head = new T.Vector3(); p.head.getWorldPosition(head);
    S.breath.pts.visible = !!show;
    S.breath.set((s) => { const per = 1 / rate, ph = ((t + s[0] * per) % per) / per, ang = .4 + (s[1] - .5) * .7;
      return [head.x + Math.sin(ang) * (.15 + ph * .45), head.y + .02 + ph * .5 + (s[3] - .5) * ph * .2, head.z + Math.cos(ang) * (.15 + ph * .45)]; });
    S.breath.pts.material.opacity = .26;
  }
  function hang(p, dy) { p.root.position.set(0, 1.5 + dy, 0); S.rope.position.set(-1.05, 1.9 + dy, -.62); }
  function deep(E, k) { S.rope.position.set(0, 0, 0); // deeper in time: dimmer, bluer, the daylight slot fading
    S.ihemi.intensity = .8 - k * .45; S.slot.intensity = .7 - k * .4;
    S.hole.material.color.setRGB(1 - k * .55, 1 - k * .4, 1 - k * .2);
    S.shaft.material.opacity = .1 * (1 - k * .8);
    S.ifill.intensity = .55 - k * .22;
    E.tint = [1 - k * .16, 1 - k * .05, 1 + k * .07];
  }
  function xstage(E, t, st, pose, mixl) {
    S.X.root.position.set(0, 0, 0); S.X.root.rotation.y = .35 + Math.sin(t * .13) * .16;
    if (mixl) S.X.mix(mixl, t, 1); else S.X.pose(pose || 'stand', t);
    S.X.update(t, st);
    S.spark.set(s => [(s[0] - .5) * 3.2, ((s[1] * 3 + t * .3) % 3) + .1, (s[2] - .5) * 2.2]);
    E.tint = [.92, .98, 1.1];
  }
  const B = i => TL.beats[i];

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: roped up on the glacier, the slot ahead
      (E, u, s) => { E.only('surface'); S.hole0.visible = S.burst.pts.visible = false; S.sky.uniforms.dusk.value = 0; drift(E, E.t, .45);
        const p = S.maxS; p.root.position.set(0, E.fbm3(0, 0, 9.5 * .018, 4) * 2.6, 9.5); p.pose('walk', E.t); p.face('calm', E.t);
        around(E, p, 1.5, 5, 1.9, 1.33, 4.5, 1.75, E.ease(u), 52, .25, S.fillS); },
      (E, u, s) => { E.only('surface'); S.hole0.visible = S.burst.pts.visible = false; drift(E, E.t, .45);
        const p = S.maxS; p.root.position.set(0, E.fbm3(0, 0, .15, 4) * 2.6, 8.4 - u * 1); p.pose('walk', E.t); p.face('calm', E.t);
        around(E, p, -.45, 6, 2.8, -.3, 5.4, 2.5, E.ease(u), 54, .3, S.fillS); }
    ],
    [ // 2 seconds: the snow bridge gives way
      (E, u, s, d) => { E.only('surface'); drift(E, E.t, .45);
        const p = S.maxS, gy = E.fbm3(0, 0, 9.5 * .018, 4) * 2.6, f = Math.max(0, s - .7);
        p.root.position.set(0, gy - 4.9 * f * f, 9.5); p.mix([['walk', 1 - E.ss(.5, .8, s)], ['fall', E.ss(.5, .8, s)]], E.t); p.face(s > .5 ? 'shock' : 'calm', E.t);
        const a = 1.33; p.root.rotation.set(0, .5, 0); S.hole0.visible = s > .55; S.hole0.position.set(0, gy, 9.5);
        S.burst.pts.visible = s > .55 && s < 2.6; S.burst.set(q => { const r = q[0] * 6.283, v = .5 + q[1] * 1.8, tt = Math.max(0, s - .55); return [Math.cos(r) * v * tt, gy + Math.max(.05, (1 + q[2] * 3) * tt - 4.9 * tt * tt), 9.5 + Math.sin(r) * v * tt]; });
        E.look(Math.cos(a) * 4.6, gy + 2.6, 9.5 + Math.sin(a) * 4.6, 0, gy + .8, 9.5, 50);
        S.fillS.position.set(1.5, gy + 4, 15); S.fillS.target.position.set(0, gy + 1, 9.5);
        if (s > .55) E.shake = .35 * Math.exp(-(s - .55) * 5); },
      (E, u, s) => { E.only('ice'); deep(E, 0); spin(E, E.t, 1);
        const p = S.maxI, k = E.cl(s / 1.6, 0, 1);
        p.root.position.set(0, E.lp(13, 0, k * k), 0); p.root.rotation.set(0, .6, 0);
        p.pose('fall', E.t); p.face('shock', E.t);
        E.look(2.4, E.lp(14.2, 1.6, k * k) + 1.4, 2.4, 0, E.lp(13, .9, k * k), 0, 54);
        S.ifill.position.set(2.8, E.lp(16, 3.4, k * k), 2.8); S.ifill.target.position.set(0, E.lp(13, .9, k * k), 0);
        if (s > 1.5) E.shake = .4 * Math.exp(-(s - 1.5) * 6); }
    ],
    [ // 1 minute: wedged between the walls, looking up at the light
      (E, u, s) => { E.only('ice'); deep(E, .04); spin(E, E.t, .9);
        const p = S.maxI; p.root.position.set(0, .12, 0); p.mix([['panic', .35], ['tread', .65]], E.t, .6); p.face('shock', E.t); breath(E, E.t, 2.4, true, p);
        around(E, p, .9, 3.2, 1.5, .75, 2.9, 1.4, E.ease(u), 51); },
      (E, u, s) => { E.only('ice'); deep(E, .05); spin(E, E.t, .9);
        const p = S.maxI; p.root.position.set(0, .12, 0); p.mix([['panic', .25], ['tread', .75]], E.t, .5); p.face('scared', E.t); breath(E, E.t, 2.2, true, p);
        E.look(.1, .9, 2.1, .05, 12 + u * 8, .1, 54); S.ifill.position.set(1, 4, 3); S.ifill.target.position.set(0, 1, 0); },
      (E, u, s) => { E.only('ice'); deep(E, .06); spin(E, E.t, .9);
        const p = S.maxI; p.root.position.set(0, .12, 0); p.mix([['panic', 1 - E.ss(0, 1.2, s)], ['tread', E.ss(0, 1.2, s)]], E.t, .5); p.face('scared', E.t); breath(E, E.t, 2, true, p);
        around(E, p, 2.5, 3.4, 1.6, 2.35, 3.1, 1.5, E.ease(u), 52); }
    ],
    [ // 3 minutes: hanging still, blood pooling in the legs
      (E, u, s) => { E.only('ice'); deep(E, .12); spin(E, E.t, .8);
        const p = S.maxI; hang(p, Math.sin(E.t * .5) * .04);
        p.mix([['tread', .4], ['weak', .6]], E.t, .45); p.face('scared', E.t); breath(E, E.t, 1.7, true, p);
        around(E, p, -.4, 3.3, 1.4, -.28, 3, 1.35, E.ease(u), 51); },
      (E, u, s) => { E.only('xray');
        xstage(E, E.t, { bpm: 112, breath: 22, lungs: .15, brain: .75, stomach: .4 }, 'shiver');
        E.move([2.1, 1.35, 1.9], [1.9, 1.3, 1.7], [0, 1, 0], [0, .95, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('ice'); deep(E, .14); spin(E, E.t, .8);
        const p = S.maxI; hang(p, 0); p.pose('weak', E.t, .6); p.face('tired', E.t); breath(E, E.t, 1.6, true, p);
        around(E, p, 3.5, 3.1, 1.3, 3.65, 2.9, 1.25, E.ease(u), 51); }
    ],
    [ // 30 minutes: both walls touching, near zero
      (E, u, s) => { E.only('ice'); deep(E, .25); spin(E, E.t, .7);
        const p = S.maxI; p.root.position.set(0, .12, 0); p.pose('shiver', E.t, 1); p.face('cold', E.t); p.tint('cold', .3 + u * .1); breath(E, E.t, 1.4, true, p);
        around(E, p, 1.5, 2.9, 1.3, 1.38, 2.7, 1.25, E.ease(u), 50); },
      (E, u, s) => { E.only('ice'); deep(E, .3); spin(E, E.t, .7);
        const p = S.maxI; p.root.position.set(0, .12, 0); p.pose('shiver', E.t, 1); p.face('cold', E.t); p.tint('cold', .42); breath(E, E.t, 1.4, true, p);
        E.look(-1.9, 2.9, 2.6, 0, .9, 0, 54); S.ifill.position.set(-2.4, 4.4, 3.2); S.ifill.target.position.set(0, 1, 0); }
    ],
    [ // 2 hours: shivering hard and losing
      (E, u, s) => { E.only('ice'); deep(E, .42); spin(E, E.t, .6);
        const p = S.maxI; p.root.position.set(0, .12, 0); p.pose('shiver', E.t, 1); p.face('cold', E.t); p.tint('cold', .55); p.tint('frost', .3 + u * .2); breath(E, E.t, 1.5, true, p);
        around(E, p, .35, 3, 1.35, .22, 2.75, 1.3, E.ease(u), 50); },
      (E, u, s) => { E.only('xray');
        xstage(E, E.t, { bpm: 96, breath: 19, lungs: .25, brain: .45, stomach: .25, temp: ['cold', .55] }, 'shiver');
        E.move([-1.95, 1.4, 1.8], [-1.75, 1.35, 1.65], [0, 1, 0], [0, 1, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('ice'); deep(E, .46); spin(E, E.t, .6);
        const p = S.maxI; p.root.position.set(0, .12, 0); p.pose('shiver', E.t, 1); p.face('cold', E.t); p.tint('cold', .62); p.tint('frost', .5); breath(E, E.t, 1.4, true, p);
        around(E, p, 2.9, 3.2, 1.5, 2.78, 2.95, 1.4, E.ease(u), 51); }
    ],
    [ // 6 hours: shivering fades, thinking blurs
      (E, u, s) => { E.only('ice'); deep(E, .62); spin(E, E.t, .45);
        const p = S.maxI; p.root.position.set(0, .12, 0);
        p.mix([['shiver', 1 - E.ss(0, 1.8, s)], ['weak', E.ss(0, 1.8, s)]], E.t, .8); p.face('sleepy', E.t); p.tint('cold', .78); p.tint('frost', .7); breath(E, E.t, .9, true, p);
        around(E, p, 1.05, 3, 1.3, .92, 2.8, 1.25, E.ease(u), 50); },
      (E, u, s) => { E.only('ice'); deep(E, .68); spin(E, E.t, .4);
        const p = S.maxI; p.root.position.set(0, .12, 0); p.pose('weak', E.t, .8); p.face('sleepy', E.t); p.tint('cold', .85); p.tint('frost', .8); breath(E, E.t, .8, true, p);
        E.look(1.7, 4.4, 2.9, 0, .8, 0, 54); S.ifill.position.set(2, 5.4, 3.4); S.ifill.target.position.set(0, 1, 0); }
    ],
    [ // 16 hours: the Denali case — still alive when the rope comes down
      (E, u, s) => { E.only('ice'); deep(E, .84); spin(E, E.t, .3);
        const p = S.maxI; p.root.position.set(0, .12, 0); p.pose('weak', E.t, .5); p.face('sleepy', E.t); p.tint('cold', .95); p.tint('frost', 1); breath(E, E.t, .5, true, p);
        around(E, p, -.75, 3.1, 1.3, -.62, 2.9, 1.25, E.ease(u), 50); },
      (E, u, s) => { E.only('ice'); deep(E, .8 - u * .35); spin(E, E.t, .3);
        const p = S.maxI; p.root.position.set(0, .12, 0); p.pose('weak', E.t, .5); p.face('sleepy', E.t); p.tint('cold', .95); p.tint('frost', 1); breath(E, E.t, .5, true, p);
        S.rope.position.y = E.lp(-9, 0, E.easeOut(E.cl(s / 2.2, 0, 1)));
        E.move([2.2, 1.5, 2.6], [3.1, 6.5, 4.2], [0, .9, 0], [0, 2.4, 0], E.ease(u), 53);
        S.ifill.position.set(2.6, 4, 3.4); S.ifill.target.position.set(0, 1, 0); }
    ]
  ];
  return { setup, beats };
})();
