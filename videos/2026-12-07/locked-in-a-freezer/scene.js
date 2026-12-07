/* What if you were locked in a walk-in freezer? (running clock) */
const SCENE = (() => {
  let T, S = {};

  function panelTex(E) {
    return E.canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#cdd5dc'; c.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 128) { // panel seams
        c.fillStyle = 'rgba(120,134,146,.75)'; c.fillRect(x, 0, 5, h);
        c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + 5, 0, 3, h);
      }
      for (let i = 0; i < 2200; i++) { c.fillStyle = `rgba(${200 + Math.random() * 55},${210 + Math.random() * 45},${220 + Math.random() * 35},${Math.random() * .5})`;
        c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2); }
      for (let x = 24; x < w; x += 128) for (let y = 20; y < h; y += 90) { // rivets
        c.fillStyle = 'rgba(140,152,162,.9)'; c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x - .8, y - .8, 1.5, 0, 7); c.fill(); }
      for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${.1 + Math.random() * .3})`; // rime patches
        c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 8 + Math.random() * 40, 5 + Math.random() * 22, Math.random() * 3, 0, 7); c.fill(); }
    });
  }
  function floorTex(E) {
    return E.canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#8e969d'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { // diamond plate
        c.save(); c.translate(x + 16, y + 16); c.rotate((x / 32 + y / 32) % 2 ? .6 : -.6);
        c.fillStyle = 'rgba(176,186,194,.9)'; c.fillRect(-11, -3.5, 22, 7);
        c.fillStyle = 'rgba(96,104,112,.5)'; c.fillRect(-11, 3.5, 22, 2); c.restore(); }
      for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(242,250,255,${.15 + Math.random() * .4})`;
        c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 46, 8 + Math.random() * 30, 0, 0, 7); c.fill(); }
    });
  }
  function boxTex(E, col) {
    return E.canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = col; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(28, 60, 200, 86);
      c.fillStyle = 'rgba(40,50,60,.75)'; c.fillRect(40, 76, 150, 13); c.fillRect(40, 100, 110, 9); c.fillRect(40, 118, 170, 9);
      for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(30,40,50,.8)'; c.fillRect(44 + i * 16, 136, 6, 0 + 0); c.fillRect(44 + i * 14, 132, 5, 14); }
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 12, w, 12);
      for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .25})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    });
  }
  function rack(E, parent, x, z, ry, len) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    const steel = E.std(0xb6bfc8, { roughness: .35, metalness: .6 });
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => E.mesh(new T.CylinderGeometry(.05, .05, 2.3, 10), steel, g, sx * len / 2, 1.15, sz * .32)));
    for (let lvl = 0; lvl < 4; lvl++) {
      const y = .38 + lvl * .58;
      E.mesh(new T.BoxGeometry(len, .035, .72), steel, g, 0, y, 0);
      for (let i = 0; i <= 14; i++) E.mesh(new T.CylinderGeometry(.013, .013, .72, 5), steel, g, -len / 2 + i * len / 14, y + .03, 0).rotation.x = Math.PI / 2;
      const cols = ['#b4442f', '#2f5fa8', '#8a6a3a', '#3f7a52', '#9a9a44'];
      for (let i = 0; i < 4; i++) {
        if (E.rnd() < .22) continue;
        const bw = E.R2(.42, .62), bh = E.R2(.26, .4);
        const m = E.mesh(new T.RoundedBoxGeometry(bw, bh, .52, 2, .02),
          E.std(0xffffff, { roughness: .85, map: boxTex(E, E.pick(cols)) }), g, -len / 2 + .45 + i * (len - .9) / 3, y + bh / 2 + .04, E.R2(-.06, .06));
        m.rotation.y = E.R2(-.14, .14);
      }
    }
    return g;
  }
  function fanUnit(E, parent, x, y, z) {
    const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
    const sh = E.std(0xd4dbe2, { roughness: .4, metalness: .35 });
    E.mesh(new T.RoundedBoxGeometry(2.3, .85, .85, 3, .07), sh, g, 0, 0, 0);
    E.mesh(new T.RoundedBoxGeometry(2.36, .12, .9, 3, .04), E.std(0x9aa5ae, { metalness: .5, roughness: .4 }), g, 0, .45, 0);
    S.blades = [];
    [-.58, .58].forEach(dx => {
      E.mesh(new T.TorusGeometry(.3, .035, 8, 26), E.std(0x8e99a3, { metalness: .6, roughness: .35 }), g, dx, 0, .44).rotation.y = 0;
      for (let r = 0; r < 4; r++) E.mesh(new T.TorusGeometry(.07 + r * .07, .009, 5, 24), E.std(0xaab4bd, { metalness: .5 }), g, dx, 0, .45);
      const b = new T.Group(); b.position.set(dx, 0, .38); g.add(b);
      for (let i = 0; i < 5; i++) { const bl = E.mesh(new T.BoxGeometry(.24, .02, .09), E.std(0x7d8891, { metalness: .5, roughness: .4 }), b, .12, 0, 0);
        bl.rotation.z = .4; const h = new T.Group(); h.add(bl); h.rotation.z = i * 1.256; b.add(h); }
      S.blades.push(b);
    });
    for (let i = 0; i < 16; i++) E.mesh(new T.ConeGeometry(.035, .18 + E.rnd() * .3, 6), E.std(0xeef7ff, { roughness: .2 }), g, E.R2(-1.1, 1.1), -.45, E.R2(-.4, .4)).rotation.x = Math.PI;
    return g;
  }
  function door(E, parent) {
    const g = new T.Group(); g.position.set(0, 0, 3.98); parent.add(g);
    E.mesh(new T.RoundedBoxGeometry(1.5, 2.3, .22, 3, .04), E.std(0x93a5b5, { roughness: .45, metalness: .25, map: panelTex(E) }), g, 0, 1.15, 0);
    E.mesh(new T.RoundedBoxGeometry(1.76, 2.56, .14, 3, .04), E.std(0xaab3bb, { roughness: .5, metalness: .3 }), g, 0, 1.28, -.08);
    // chunky inside release handle, a push plunger and a dead indicator light
    E.mesh(new T.RoundedBoxGeometry(.1, .46, .1, 3, .03), E.std(0xcfd6dc, { metalness: .7, roughness: .25 }), g, -.52, 1.2, -.18);
    E.mesh(new T.CylinderGeometry(.045, .045, .3, 10), E.std(0xb9c2ca, { metalness: .7, roughness: .25 }), g, -.52, 1.42, -.26).rotation.x = Math.PI / 2;
    S.plunger = E.mesh(new T.CylinderGeometry(.09, .09, .12, 14), E.std(0xcf3b2a, { roughness: .5 }), g, -.52, .95, -.2); S.plunger.rotation.x = Math.PI / 2;
    S.lamp = E.mesh(new T.SphereGeometry(.05, 12, 10), new T.MeshStandardMaterial({ color: 0x3a1512, emissive: 0x5a1a12, emissiveIntensity: .5, roughness: .4 }), g, .5, 1.95, -.2);
    [.35, 1.9].forEach(y => E.mesh(new T.RoundedBoxGeometry(.14, .3, .1, 3, .02), E.std(0x9aa3ab, { metalness: .6 }), g, .73, y, -.12));
    E.mesh(new T.RoundedBoxGeometry(1.1, .1, .06, 2, .02), E.std(0xf2f6fa, { roughness: .3 }), g, 0, .08, -.18); // frozen door sweep
    return g;
  }

  function setup(E) {
    T = E.THREE; E.cam.setViewOffset(1080, 1920, -170, -110, 1080, 1920); /* subject right of the clock panel */ S.E = E;
    const g = E.group('room');
    const wallM = E.std(0x7f93a6, { roughness: .55, metalness: .18, map: panelTex(E) });
    wallM.map.wrapS = wallM.map.wrapT = T.RepeatWrapping; wallM.map.repeat.set(2, 1);
    const flM = E.std(0x76838f, { roughness: .8, metalness: .1, map: floorTex(E) });
    flM.map.wrapS = flM.map.wrapT = T.RepeatWrapping; flM.map.repeat.set(4, 5);
    E.scene.fog = new T.FogExp2(0x9fb3c4, .035);
    // room shell: floor, ceiling and four walls seen from inside
    E.mesh(new T.BoxGeometry(6.4, .1, 8.4), flM, g, 0, -.05, 0);
    E.mesh(new T.BoxGeometry(6.4, .1, 8.4), E.std(0xc3ccd4, { roughness: .6, map: panelTex(E) }), g, 0, 2.75, 0);
    [[-3.2, 0, Math.PI / 2, 8.4], [3.2, 0, -Math.PI / 2, 8.4], [0, -4.2, 0, 6.4], [0, 4.2, Math.PI, 6.4]].forEach(q => {
      const m = E.mesh(new T.PlaneGeometry(q[3], 2.8), wallM, g, q[0], 1.4, q[1]); m.rotation.y = q[2];
    });
    // ceiling lights
    S.lights = [];
    [-1.6, 1.6].forEach(z => {
      E.mesh(new T.RoundedBoxGeometry(1.5, .12, .34, 3, .03), E.std(0xb9c2ca, { metalness: .5, roughness: .4 }), g, 0, 2.66, z);
      const l = E.mesh(new T.BoxGeometry(1.3, .05, .24), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdfeeff, emissiveIntensity: 1.1 }), g, 0, 2.58, z);
      const pl = new T.PointLight(0xdcecff, .5, 14, 1.4); pl.position.set(0, 2.45, z); g.add(pl);
      S.lights.push({ l, pl });
    });
    S.hemi = new T.HemisphereLight(0xcfe2f2, 0x44525e, .55); g.add(S.hemi);
    S.key = new T.DirectionalLight(0xe6f1ff, .55); S.key.position.set(2.4, 4, 3); S.key.castShadow = true;
    S.key.shadow.mapSize.set(1024, 1024); Object.assign(S.key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, far: 24 }); S.key.shadow.camera.updateProjectionMatrix();
    g.add(S.key); g.add(S.key.target);
    S.fill = new T.DirectionalLight(0xdbe8f6, .5); g.add(S.fill); g.add(S.fill.target);

    rack(E, g, -2.78, -.6, Math.PI / 2, 5.8); rack(E, g, 2.78, -.6, -Math.PI / 2, 5.8); rack(E, g, 0, -3.82, 0, 5.4);
    fanUnit(E, g, 0, 2.3, -3.5);
    door(E, g);
    // crates and a stack of sacks on the floor for foreground depth
    for (let i = 0; i < 5; i++) {
      const m = E.mesh(new T.RoundedBoxGeometry(.66, .44, .5, 3, .03), E.std(0xffffff, { roughness: .85, map: boxTex(E, '#3b6ea8') }), g, -2.45 + i * .08, .22 + i * .46, 3.3 + E.R2(-.1, .1));
      m.rotation.y = E.R2(-.2, .2);
    }
    for (let i = 0; i < 4; i++) {
      const m = E.mesh(new T.SphereGeometry(.34, 16, 12), E.std(0xdfe3e8, { roughness: .95 }), g, 2.5, .24 + i * .34, 3.1 + i * .12);
      m.scale.set(1.25, .55, .95); m.rotation.y = E.R2(0, 3);
    }
    // rime crystals along the wall joints
    const rimeM = E.std(0xf2f9ff, { roughness: .25 });
    for (let i = 0; i < 90; i++) {
      const sx = E.rnd() > .5 ? 1 : -1;
      const m = E.mesh(new T.ConeGeometry(.03 + E.rnd() * .05, .1 + E.rnd() * .22, 6), rimeM, g, sx * 3.1, E.R2(.2, 2.6), E.R2(-4, 4));
      m.rotation.z = sx * Math.PI / 2 * E.R2(.7, 1.2);
    }
    S.seat = new T.Group(); g.add(S.seat); S.seat.visible = false; // crate to sit on
    E.mesh(new T.RoundedBoxGeometry(.56, .36, .5, 3, .03), E.std(0xffffff, { roughness: .85, map: boxTex(E, '#8a6a3a') }), S.seat, 0, .18, -.08);
    E.mesh(new T.BoxGeometry(.1, .006, .51), E.std(0xcdb98a), S.seat, 0, .363, -.08);
    S.max = E.max(); g.add(S.max.root);
    S.breath = E.particles(150, { color: 0xffffff, size: .09, opacity: .32 }); g.add(S.breath.pts);
    S.frost = E.particles(1400, { color: 0xffffff, size: .035, opacity: .5 }); g.add(S.frost.pts);

    const xg = E.group('xray');
    const bd = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { c: { value: new T.Color(0x0b1c2c) } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 c;varying vec3 p;void main(){float k=smoothstep(-.6,.7,normalize(p).y);gl_FragColor=vec4(mix(c*2.,c*.3,k),1.);}' });
    xg.add(new T.Mesh(new T.SphereGeometry(500, 24, 14), bd));
    xg.add(new T.HemisphereLight(0x5e86b8, 0x101820, .9));
    const xl = new T.DirectionalLight(0xbcd8ff, .55); xl.position.set(-7, 10, 9); xg.add(xl);
    S.X = E.xray(); xg.add(S.X.root);
    for (let i = 0; i < 4; i++) E.mesh(new T.TorusGeometry(1.1 + i * .55, .012, 6, 72), new T.MeshBasicMaterial({ color: 0x4ea8ff, transparent: true, opacity: .3 - i * .055 }), xg, 0, .02, 0).rotation.x = Math.PI / 2;
    E.mesh(new T.PlaneGeometry(60, 60), new T.MeshBasicMaterial({ color: 0x08182a }), xg, 0, 0, 0).rotation.x = -Math.PI / 2;
    S.spark = E.particles(300, { color: 0x7cc8ff, size: .05, opacity: .45, additive: true }); xg.add(S.spark.pts);
  }

  /* ---------- helpers ---------- */
  // keep the camera inside the freezer and out of the racks and crates
  function look2(E, px, py, pz, tx, ty, tz, fov) {
    px = E.cl(px, -2.15, 2.15); pz = E.cl(pz, -3.05, 3.5); py = E.cl(py, .8, 2.4);
    const dx = px - tx, dz = pz - tz, dd = Math.hypot(dx, dz);
    if (dd < 2.1 && dd > .001) { px = tx + dx / dd * 2.1; pz = tz + dz / dd * 2.1; }
    E.look(px, py, pz, tx, ty, tz, fov);
    return [px, py, pz];
  }
  function around(E, p, a0, d0, h0, a1, d1, h1, u, fov, turn) {
    const o = p.root.position, ty = o.y + 1.0;
    const a = E.lp(a0, a1, u), d = E.lp(d0, d1, u), h = E.lp(h0, h1, u);
    if (turn !== null) p.root.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)) + (turn == null ? .3 : turn);
    look2(E, o.x + Math.cos(a) * d, o.y + h, o.z + Math.sin(a) * d, o.x, ty, o.z, fov || 50);
    S.fill.position.set(o.x + Math.cos(a) * d * 1.4, o.y + h + 1.6, o.z + Math.sin(a) * d * 1.4);
    S.fill.target.position.set(o.x, ty, o.z); if (S.seat.visible) S.seat.rotation.y = p.root.rotation.y;
  }
  function sit(E, p, w) { p.pose('sit', E.t); const sh = Math.sin(E.t * 55) * .012 * w; p.spine.rotation.x = .3 + sh; p.head.rotation.x = .12 + (1 - w) * .35 + sh;
    p.aL.sh.rotation.set(-.8, .4, -.2); p.aR.sh.rotation.set(-.8, -.4, .2); p.aL.el.rotation.x = p.aR.el.rotation.x = -1.65; S.seat.visible = true; S.seat.position.copy(p.root.position); }
  function room(E, t, k) { S.seat.visible = false; S.seat.rotation.y = 0; // k 0..1 through the night: colder, dimmer, frostier
    S.blades.forEach((b, i) => b.rotation.z = t * (6 - k * 1.4) * (i ? 1 : -1));
    S.lights.forEach(o => { o.l.material.emissiveIntensity = 1.1 - k * .55; o.pl.intensity = .5 - k * .25; });
    S.hemi.intensity = .55 - k * .2; S.key.intensity = .55 - k * .2;
    S.lamp.material.emissiveIntensity = .5 + .35 * Math.sin(t * 2);
    E.scene.fog.density = .035 + k * .05;
    E.tint = [1 - k * .14, 1 - k * .03, 1 + k * .1];
    const c = E.cam.position;
    S.frost.set(s => [c.x + (s[0] - .5) * 7, .05 + ((s[1] * 2.7 + t * (.22 + s[3] * .3)) % 2.7), c.z + (s[2] - .5) * 7 - 1]);
    S.frost.pts.material.opacity = .32 + k * .3;
  }
  function breath(E, t, rate, show) {
    const head = new T.Vector3(); S.max.head.getWorldPosition(head);
    S.breath.pts.visible = !!show;
    S.breath.set(s => { const per = 1 / rate, ph = ((t + s[0] * per) % per) / per, ang = .4 + (s[1] - .5) * .7;
      return [head.x + Math.sin(ang) * (.14 + ph * .4), head.y + .02 + ph * .45 + (s[3] - .5) * ph * .18, head.z + Math.cos(ang) * (.14 + ph * .4)]; });
    S.breath.pts.material.opacity = .3;
  }
  function xstage(E, t, st, pose) {
    S.X.root.position.set(0, 0, 0); S.X.root.rotation.y = .32 + Math.sin(t * .13) * .16;
    S.X.pose(pose || 'stand', t); S.X.update(t, st);
    S.spark.set(s => [(s[0] - .5) * 3.2, ((s[1] * 3 + t * .3) % 3) + .1, (s[2] - .5) * 2.2]);
    E.tint = [.92, .98, 1.1];
  }
  const P = (x, y, z) => { S.max.root.position.set(x, y, z); return S.max; };

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: inside, the door swinging shut behind him
      (E, u, s) => { E.only('room'); room(E, E.t, 0); breath(E, E.t, 1.1, true);
        const p = P(0, 0, -.1); p.pose('stand', E.t); p.face('calm', E.t);
        around(E, p, 1.4, 3.7, 1.7, 1.5, 3.4, 1.6, E.ease(u), 51); },
      (E, u, s) => { E.only('room'); room(E, E.t, .02); breath(E, E.t, 1.1, true);
        const p = P(0, 0, 1.6); p.mix([['walk', .4], ['stand', .6]], E.t, .6); p.face('shock', E.t);
        look2(E, -1.0, 1.65, -.2, .05, 1.3, 3.6, 54);
        S.fill.position.set(-1.8, 2.4, -.6); S.fill.target.position.set(.4, 1.2, 3); }
    ],
    [ // 10 seconds: the door is sealed
      (E, u, s) => { E.only('room'); room(E, E.t, .04); breath(E, E.t, 1.4, true);
        const p = P(0, 0, 2.1); p.mix([['panic', .4], ['stand', .6]], E.t, .5); p.face('shock', E.t);
        around(E, p, -1.15, 2.7, 1.5, -1.05, 2.55, 1.45, E.ease(u), 51); },
      (E, u, s) => { E.only('room'); room(E, E.t, .05); breath(E, E.t, 1.5, true);
        const p = P(0, 0, 2.1); p.mix([['panic', .35], ['stand', .65]], E.t, .5); p.face('scared', E.t);
        look2(E, -1.15, 1.7, -.5, .1, 1.25, 3.7, 53);
        S.fill.position.set(-2.1, 2.6, .8); S.fill.target.position.set(.3, 1.2, 3.2); },
      (E, u, s) => { E.only('room'); room(E, E.t, .06); breath(E, E.t, 1.5, true);
        const p = P(0, 0, 2.1); p.mix([['panic', .3], ['stand', .7]], E.t, .5); p.face('scared', E.t);
        around(E, p, 2.2, 3.3, 1.7, 2.35, 2.7, 1.6, E.ease(u), 52); }
    ],
    [ // 2 minutes: the body pulls heat inward
      (E, u, s) => { E.only('room'); room(E, E.t, .1); breath(E, E.t, 1.6, true);
        const p = P(0, 0, .6); p.mix([['panic', 1 - E.ss(0, 1.4, s)], ['shiver', E.ss(0, 1.4, s)]], E.t, 1); p.face('cold', E.t); p.tint('cold', .18);
        around(E, p, .55, 2.55, 1.5, .42, 2.6, 1.45, E.ease(u), 50); },
      (E, u, s) => { E.only('xray');
        xstage(E, E.t, { bpm: 104, breath: 21, lungs: .1, brain: .5, stomach: .4, temp: ['cold', .3] }, 'shiver');
        E.move([2.1, 1.35, 1.9], [1.9, 1.3, 1.75], [0, 1, 0], [0, .98, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('room'); room(E, E.t, .12); breath(E, E.t, 1.7, true);
        const p = P(0, 0, .6); p.pose('shiver', E.t, 1); p.face('cold', E.t); p.tint('cold', .25);
        around(E, p, 3.4, 2.7, 1.4, 3.55, 2.55, 1.35, E.ease(u), 51); }
    ],
    [ // 30 minutes: the fans keep the cold moving
      (E, u, s) => { E.only('room'); room(E, E.t, .22); breath(E, E.t, 1.5, true);
        const p = P(0, 0, .5); p.pose('shiver', E.t, 1); p.face('cold', E.t); p.tint('cold', .35); p.tint('frost', .15);
        around(E, p, -2, 2.55, 1.6, -1.88, 2.6, 1.5, E.ease(u), 51); },
      (E, u, s) => { E.only('room'); room(E, E.t, .24); breath(E, E.t, 1.5, true);
        const p = P(0, 0, .5); p.pose('shiver', E.t, 1); p.face('cold', E.t); p.tint('cold', .4); p.tint('frost', .2);
        around(E, p, 2.05, 2.9, 2.0, 2.18, 2.65, 1.8, E.ease(u), 53); }
    ],
    [ // 2.5 hours: down against the rack
      (E, u, s) => { E.only('room'); room(E, E.t, .36); breath(E, E.t, 1.3, true);
        const p = P(-.5, 0, .1); sit(E, p, 1); p.face('cold', E.t); p.tint('cold', .5); p.tint('frost', .3);
        around(E, p, .1, 2.7, 1.2, .25, 2.55, 1.15, E.ease(u), 50); },
      (E, u, s) => { E.only('room'); room(E, E.t, .38); breath(E, E.t, 1.2, true);
        const p = P(-.5, 0, .1); sit(E, p, 1); p.face('tired', E.t); p.tint('cold', .55); p.tint('frost', .35);
        around(E, p, 1.6, 2.9, 2.1, 1.72, 2.55, 1.9, E.ease(u), 52); }
    ],
    [ // 6 hours: speech slurs, memory drops
      (E, u, s) => { E.only('room'); room(E, E.t, .55); breath(E, E.t, 1, true);
        const p = P(-.5, 0, .1); sit(E, p, .3); p.face('sleepy', E.t); p.tint('cold', .7); p.tint('frost', .5);
        around(E, p, -.55, 2.6, 1.2, -.42, 2.7, 1.15, E.ease(u), 50); },
      (E, u, s) => { E.only('room'); room(E, E.t, .58); breath(E, E.t, .9, true);
        const p = P(-.5, 0, .1); sit(E, p, .3); p.face('sleepy', E.t); p.tint('cold', .75); p.tint('frost', .55);
        around(E, p, 2.7, 2.55, 1.5, 2.85, 2.6, 1.4, E.ease(u), 51); }
    ],
    [ // 10 hours: shivering stops for good
      (E, u, s) => { E.only('xray');
        xstage(E, E.t, { bpm: 48, breath: 8, lungs: .5, brain: .08, stomach: .2, temp: ['cold', .95] }, 'slump');
        E.move([-2, 1.4, 1.8], [-1.8, 1.35, 1.65], [0, 1, 0], [0, .95, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('room'); room(E, E.t, .75); breath(E, E.t, .45, false);
        const p = P(-.3, 0, 1.3); p.root.rotation.y = .5; p.pose('lie', 0); p.face('sleepy', 0); p.tint('cold', .9); p.tint('frost', .8);
        E.move([1.7, 1.9, 3.3], [1.5, 1.7, 3], [-.6, .3, .6], [-.6, .3, .6], E.ease(u), 50); S.fill.position.set(2, 4, 4); S.fill.target.position.set(-.5, 0, .5); },
      (E, u, s) => { E.only('room'); room(E, E.t, .9); breath(E, E.t, .3, false);
        const p = P(-.3, 0, 1.3); p.root.rotation.y = .5; p.pose('lie', 0); p.face('sleepy', 0); p.tint('cold', 1); p.tint('frost', 1);
        E.move([-1.4, 1.9, 2.7], [-1.1, 2.2, 3], [-.5, .3, .3], [-.5, .4, .1], E.ease(u), 54); S.fill.position.set(-2, 4, 4); S.fill.target.position.set(-.5, 0, .5); }
    ]
  ];
  return { setup, beats };
})();
