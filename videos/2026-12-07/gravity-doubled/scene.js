/* What if gravity suddenly doubled? (running clock) */
const SCENE = (() => {
  let T, S = {};

  function slabTex(E) {
    return E.canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#9b9a95'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) {
        const g = Math.random() * 16;
        c.fillStyle = `rgb(${150 + g},${148 + g},${142 + g})`; c.fillRect(x + 4, y + 4, 120, 120);
      }
      for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(90,88,84,${Math.random() * .2})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
      for (let i = 0; i < 16; i++) { // hairline cracks
        c.strokeStyle = 'rgba(60,58,54,.35)'; c.lineWidth = 1 + Math.random() * 2;
        let x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 9; k++) { x += (Math.random() - .5) * 60; y += (Math.random() - .5) * 60; c.lineTo(x, y); } c.stroke();
      }
    });
  }
  function facadeTex(E, win) {
    return E.canvasTex(256, 512, (c, w, h) => {
      c.fillStyle = '#6e7480'; c.fillRect(0, 0, w, h);
      for (let y = 18; y < h - 20; y += 44) for (let x = 16; x < w - 16; x += 44) {
        c.fillStyle = Math.random() > .55 ? win : '#2b3340'; c.fillRect(x, y, 30, 28);
        c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, y, 30, 5);
      }
      for (let y = 0; y < h; y += 44) { c.fillStyle = 'rgba(40,46,56,.5)'; c.fillRect(0, y + 36, w, 5); }
      for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .07})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    });
  }
  function car(E, parent, x, z, ry, col) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    const body = E.std(col, { roughness: .35, metalness: .35 }), glass = E.std(0x1d2733, { roughness: .1, metalness: .6 });
    E.mesh(new T.RoundedBoxGeometry(4.3, .72, 1.86, 5, .3), body, g, 0, .74, 0);
    E.mesh(new T.RoundedBoxGeometry(2.5, .62, 1.7, 5, .28), body, g, -.15, 1.3, 0);
    E.mesh(new T.RoundedBoxGeometry(2.3, .44, 1.74, 4, .16), glass, g, -.15, 1.33, 0);
    E.mesh(new T.RoundedBoxGeometry(4.34, .14, 1.9, 4, .06), E.std(0x2a2d33, { roughness: .7 }), g, 0, .46, 0);
    [[2.08, .9, 0xffe9c0], [-2.08, .85, 0xd63b2a]].forEach(q => [-.6, .6].forEach(zz =>
      E.mesh(new T.RoundedBoxGeometry(.1, .18, .42, 3, .04), new T.MeshStandardMaterial({ color: q[2], emissive: q[2], emissiveIntensity: .5, roughness: .3 }), g, q[0], q[1], zz)));
    E.mesh(new T.RoundedBoxGeometry(.3, .1, 1.5, 3, .04), E.std(0x3a3f46, { metalness: .6, roughness: .4 }), g, 2.12, .62, 0);
    S.wheels = S.wheels || [];
    [[1.42, .72], [-1.42, .72], [1.42, -.72], [-1.42, -.72]].forEach(q => {
      const wg = new T.Group(); wg.position.set(q[0], .42, q[1]); g.add(wg);
      const tyre = E.mesh(new T.TorusGeometry(.33, .15, 12, 24), E.std(0x1c1e22, { roughness: .9 }), wg, 0, 0, 0); tyre.rotation.y = Math.PI / 2;
      E.mesh(new T.CylinderGeometry(.21, .21, .2, 16), E.std(0xb9bec6, { metalness: .8, roughness: .25 }), wg, 0, 0, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 5; i++) E.mesh(new T.BoxGeometry(.05, .3, .04), E.std(0x8f959d, { metalness: .7 }), wg, 0, 0, .1).rotation.z = i * 1.256;
    });
    S.car = g; return g;
  }
  function lamp(E, parent, x, z) {
    const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
    const m = E.std(0x3c424a, { roughness: .5, metalness: .5 });
    E.mesh(new T.CylinderGeometry(.22, .3, .4, 14), m, g, 0, .2, 0);
    const pole = new T.Group(); g.add(pole);
    E.mesh(new T.CylinderGeometry(.1, .13, 5.4, 14), m, pole, 0, 2.7, 0);
    const arm = new T.Group(); arm.position.y = 5.3; pole.add(arm);
    E.mesh(new T.CylinderGeometry(.08, .08, 1.5, 12), m, arm, .7, .25, 0).rotation.z = -1.1;
    const hd = E.mesh(new T.RoundedBoxGeometry(.8, .22, .42, 3, .06), m, arm, 1.3, .5, 0);
    const bulb = E.mesh(new T.BoxGeometry(.6, .06, .3), new T.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffe2a0, emissiveIntensity: 1.2 }), arm, 1.3, .36, 0);
    S.lampPole = pole; S.lampBulb = bulb;
    return g;
  }
  function bench(E, parent, x, z, ry) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    const wd = E.std(0x7a5533, { roughness: .85 }), ir = E.std(0x2f343b, { roughness: .5, metalness: .5 });
    [-1, 1].forEach(s => { E.mesh(new T.RoundedBoxGeometry(.12, .45, .5, 3, .04), ir, g, s * .78, .22, 0);
      E.mesh(new T.RoundedBoxGeometry(.1, .5, .1, 3, .03), ir, g, s * .78, .66, -.22).rotation.x = -.18; });
    for (let i = 0; i < 4; i++) E.mesh(new T.RoundedBoxGeometry(2, .07, .17, 3, .025), wd, g, 0, .47, -.24 + i * .16);
    for (let i = 0; i < 3; i++) E.mesh(new T.RoundedBoxGeometry(2, .07, .15, 3, .025), wd, g, 0, .68 + i * .17, -.3 - i * .04).rotation.x = -.18;
    return g;
  }
  function tree(E, parent, x, z) {
    const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
    E.mesh(new T.RoundedBoxGeometry(1.7, .42, 1.7, 4, .08), E.std(0x8d8880, { roughness: .9, map: slabTex(E) }), g, 0, .21, 0);
    E.mesh(new T.CylinderGeometry(.16, .26, 2.6, 12), E.std(0x4b3827, { roughness: .95 }), g, 0, 1.5, 0);
    const blob = new T.SphereGeometry(1, 48, 32), bp = blob.attributes.position;
    for (let i = 0; i < bp.count; i++) { const a = bp.getX(i), b = bp.getY(i), c = bp.getZ(i), n = 1 + E.fbm3(a * 2.6, b * 2.6, c * 2.6, 4) * .36 + E.fbm3(a * 9, b * 9, c * 9, 2) * .12; bp.setXYZ(i, a * n, b * n, c * n); }
    blob.computeVertexNormals();
    S.canopy = [];
    for (let i = 0; i < 6; i++) { const a = E.R2(0, 6.283), r = E.R2(0, .7);
      const m = E.mesh(blob, E.std(0x4f6f39, { roughness: .9 }), g, Math.cos(a) * r, 2.9 + E.R2(-.2, .7), Math.sin(a) * r);
      m.scale.setScalar(E.R2(.7, 1.2)); S.canopy.push({ m, b: m.scale.x, y: m.position.y }); }
    return g;
  }

  function setup(E) {
    T = E.THREE; E.cam.setViewOffset(1080, 1920, -170, 0, 1080, 1920); /* subject right of the clock panel */
    const g = E.group('city');
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x3d6a9c) }, hor: { value: new T.Color(0xf0c58a) }, k: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top,hor;uniform float k;varying vec3 p;void main(){float y=smoothstep(-.05,.5,normalize(p).y);vec3 c=mix(hor,top,y);c=mix(c,mix(vec3(.5,.26,.2),vec3(.06,.07,.13),y),k);gl_FragColor=vec4(c,1.);}' });
    g.add(new T.Mesh(new T.SphereGeometry(900, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xb9c6d4, 40, 320);
    S.hemi = new T.HemisphereLight(0xdbe8f4, 0x6e675e, .85); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xffe8c8, 1); S.sun.position.set(-22, 20, 24); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, far: 140 }); S.sun.shadow.camera.updateProjectionMatrix();
    g.add(S.sun); g.add(S.sun.target);
    S.fill = new T.DirectionalLight(0xffeedd, .55); g.add(S.fill); g.add(S.fill.target);

    // plaza: paving slabs with joints, a kerb and a road
    const slab = E.std(0xd6d2c8, { roughness: .9, map: slabTex(E) });
    slab.map.wrapS = slab.map.wrapT = T.RepeatWrapping; slab.map.repeat.set(26, 26);
    E.mesh(new T.BoxGeometry(120, .4, 120), slab, g, 0, -.2, 0);
    S.cracks = [];
    for (let i = 0; i < 26; i++) { // cracks that open up as the weight lands
      const a = E.R2(0, 6.283), d = E.R2(1.6, 9);
      const m = E.mesh(new T.BoxGeometry(E.R2(.7, 2.2), .02, E.R2(.025, .055)), E.std(0x55514a, { roughness: 1 }), g, Math.cos(a) * d, .008, Math.sin(a) * d);
      m.rotation.y = E.R2(0, 3.14); m.scale.x = 0; S.cracks.push(m);
    }
    E.mesh(new T.BoxGeometry(60, .34, 9), E.std(0x3b3c3e, { roughness: .95 }), g, 0, -.02, -13);
    for (let i = -6; i < 7; i++) E.mesh(new T.BoxGeometry(1.8, .36, .3), E.std(0xdedad0, { roughness: .9 }), g, i * 4, .005, -13);
    E.mesh(new T.BoxGeometry(60, .5, .4), E.std(0x9c9a94, { roughness: .9 }), g, 0, .05, -8.6);
    car(E, g, 5.5, -11.6, 0, 0x2f5f9e);
    lamp(E, g, -4.6, -6.2); bench(E, g, 4.4, 3.4, -.4); tree(E, g, -7.5, 2.6);
    // buildings on three sides
    const cols = [0x6e7480, 0x7a6f66, 0x5f6b78];
    for (let i = 0; i < 18; i++) {
      const a = E.R2(0, 6.283), d = E.R2(30, 90), hh = E.R2(14, 46), bw = E.R2(9, 20);
      const fm = E.std(0x9aa0aa, { roughness: .85, map: facadeTex(E, E.pick(['#ffdf9e', '#cfe4f5', '#2b3340'])) });
      fm.map.wrapS = fm.map.wrapT = T.RepeatWrapping; fm.map.repeat.set(Math.round(bw / 5), Math.round(hh / 6));
      const m = E.mesh(new T.RoundedBoxGeometry(bw, hh, bw * .8, 3, .25), fm, g, Math.cos(a) * d, hh / 2, Math.sin(a) * d - 10);
      m.rotation.y = E.R2(-.3, .3);
      E.mesh(new T.RoundedBoxGeometry(bw * 1.04, .7, bw * .84, 3, .1), E.std(E.pick(cols), { roughness: .9 }), g, m.position.x, hh + .2, m.position.z).rotation.y = m.rotation.y;
    }
    S.max = E.max(); g.add(S.max.root);
    S.dust = E.particles(900, { color: 0xd8cdbc, size: .07, opacity: .5 }); g.add(S.dust.pts);
    S.sweat = E.particles(120, { color: 0xcfe6ff, size: .045, opacity: .6 }); g.add(S.sweat.pts);

    const xg = E.group('xray');
    const bd = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { c: { value: new T.Color(0x12142c) } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 c;varying vec3 p;void main(){float k=smoothstep(-.6,.7,normalize(p).y);gl_FragColor=vec4(mix(c*2.2,c*.35,k),1.);}' });
    xg.add(new T.Mesh(new T.SphereGeometry(500, 24, 14), bd));
    xg.add(new T.HemisphereLight(0x6f7fc0, 0x14161f, .9));
    const xl = new T.DirectionalLight(0xc8d4ff, .55); xl.position.set(-7, 10, 9); xg.add(xl);
    S.X = E.xray(); xg.add(S.X.root);
    for (let i = 0; i < 4; i++) E.mesh(new T.TorusGeometry(1.1 + i * .55, .012, 6, 72), new T.MeshBasicMaterial({ color: 0x6f8cff, transparent: true, opacity: .3 - i * .055 }), xg, 0, .02, 0).rotation.x = Math.PI / 2;
    E.mesh(new T.PlaneGeometry(60, 60), new T.MeshBasicMaterial({ color: 0x0b0d1c }), xg, 0, 0, 0).rotation.x = -Math.PI / 2;
    // arrows of blood draining downward, drawn as drifting points
    S.flow = E.particles(420, { color: 0xff6a7a, size: .06, opacity: .5, additive: true }); xg.add(S.flow.pts);
  }

  /* ---------- helpers ---------- */
  function around(E, p, a0, d0, h0, a1, d1, h1, u, fov, turn) {
    const o = p.root.position, ty = o.y + 1.0;
    const a = E.lp(a0, a1, u), d = E.lp(d0, d1, u), h = E.lp(h0, h1, u);
    if (turn !== null) p.root.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)) + (turn == null ? .3 : turn);
    E.look(o.x + Math.cos(a) * d, o.y + h, o.z + Math.sin(a) * d, o.x, ty, o.z, fov || 50);
    S.fill.position.set(o.x + Math.cos(a) * d * 1.4, o.y + h + 1.8, o.z + Math.sin(a) * d * 1.4);
    S.fill.target.position.set(o.x, ty, o.z);
  }
  function world(E, t, k) { // k: how far the doubled weight has sunk into everything
    S.sky.uniforms.k.value = Math.max(0, k - .55) * 1.4;
    S.hemi.intensity = .85 - k * .18; S.sun.intensity = 1 - k * .35;
    S.lampPole.rotation.z = -k * .17; S.lampPole.children.forEach(c => { });
    S.lampBulb.material.emissiveIntensity = .5 + k * 1.3;
    if (S.car) S.car.position.y = -k * .28;
    S.canopy.forEach((c, i) => { c.m.position.y = c.y - k * .5 - Math.sin(t * .5 + i) * .02; c.m.scale.set(c.b * (1 + k * .18), c.b * (1 - k * .3), c.b * (1 + k * .18)); });
    S.cracks.forEach((m, i) => { m.scale.x = E.ss(0, 1, k * 2.4 - (i % 5) * .12); });
    E.scene.fog.color.setRGB(.72 - k * .2, .78 - k * .22, .83 - k * .18);
    E.tint = [1 + k * .05, 1 - k * .03, 1 - k * .05];
    const c = E.cam.position;
    S.dust.set(s => [c.x + (s[0] - .5) * 16, .05 + ((s[1] * 2.2 + t * (.16 + s[3] * .25)) % 2.2) * (1 - k * .5), c.z + (s[2] - .5) * 14 - 2]);
    S.dust.pts.material.opacity = .22 + k * .25;
  }
  function sweat(E, t, k) {
    S.sweat.pts.visible = k > 0; S.sweat.pts.material.opacity = .5 * k;
    const head = new T.Vector3(); S.max.head.getWorldPosition(head);
    S.sweat.set(s => { const per = .9, ph = ((t + s[0] * per) % per) / per;
      return [head.x + (s[1] - .5) * .3, head.y + .1 - ph * 1.6, head.z + (s[2] - .5) * .3]; });
  }
  function xstage(E, t, st, pose, flow) {
    S.X.root.position.set(0, 0, 0); S.X.root.rotation.y = .3 + Math.sin(t * .12) * .15;
    S.X.pose(pose || 'stand', t); S.X.person.spine.scale.y = 1; S.X.update(t, st);
    S.flow.pts.visible = !!flow;
    S.flow.set(s => { const per = 1.6, ph = ((t * (.6 + s[3] * .5) + s[0] * per) % per) / per;
      return [(s[1] - .5) * .5, 1.55 - ph * 1.45, (s[2] - .5) * .32]; });
    E.tint = [1.06, .95, 1.04];
  }
  const P = (x, y, z) => { S.max.root.position.set(x, y, z); return S.max; };
  function crush(p, k) { // doubled weight pressing the body down
    p.spine.rotation.x += .42 * k; p.head.rotation.x += .26 * k; p.body.position.y -= .3 * k;
    p.lL.kn.rotation.x += .75 * k; p.lR.kn.rotation.x += .75 * k;
    p.lL.hp.rotation.x -= .4 * k; p.lR.hp.rotation.x -= .4 * k;
    p.aL.sh.rotation.z -= .12 * k; p.aR.sh.rotation.z += .12 * k;
    p.aL.sh.rotation.x += .25 * k; p.aR.sh.rotation.x += .25 * k;
    return p;
  }

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: an ordinary morning in the plaza
      (E, u, s) => { E.only('city'); world(E, E.t, 0); sweat(E, E.t, 0);
        const p = P(0, 0, 0); p.pose('stand', E.t); p.face('calm', E.t);
        around(E, p, .95, 5, 1.7, .82, 4.5, 1.6, E.ease(u), 52); },
      (E, u, s) => { E.only('city'); world(E, E.t, 0); sweat(E, E.t, 0);
        const p = P(0, 0, 0); p.pose('stand', E.t); p.face('calm', E.t);
        around(E, p, 3.2, 5.4, 2.3, 3.33, 4.9, 2.1, E.ease(u), 53); }
    ],
    [ // 1 second: everything weighs double
      (E, u, s) => { E.only('city'); const k = E.ss(0, 1.1, s); world(E, E.t, k * .55); sweat(E, E.t, k * .3);
        const p = P(0, 0, 0); p.mix([['stand', 1 - k], ['slump', k]], E.t, 1); crush(p, k); p.face(k > .4 ? 'pain' : 'shock', E.t);
        around(E, p, .55, 4.3, 1.5, .45, 3.9, 1.4, E.ease(u), 51);
        if (s < .9) E.shake = .45 * Math.exp(-s * 5); },
      (E, u, s) => { E.only('city'); world(E, E.t, .6); sweat(E, E.t, .4);
        const p = P(0, 0, 0); p.mix([['slump', .55], ['sit', .45]], E.t, 1); crush(p, 1); p.face('pain', E.t); p.tint('hot', .2);
        around(E, p, -1.5, 4, 1.2, -1.38, 3.7, 1.15, E.ease(u), 51); }
    ],
    [ // 6 seconds: blood sinks away from the brain
      (E, u, s) => { E.only('xray');
        xstage(E, E.t, { bpm: 92, breath: 22, lungs: .15, brain: .1, stomach: .5 }, 'slump', true);
        E.move([2.2, 1.35, 2], [1.95, 1.3, 1.85], [0, 1, 0], [0, .95, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('city'); world(E, E.t, .62); sweat(E, E.t, .5);
        const p = P(0, 0, 0); p.mix([['slump', .5], ['sit', .5]], E.t, 1); crush(p, 1); p.face('pain', E.t); p.tint('pale', .35);
        around(E, p, 2.05, 3.9, 1.3, 2.18, 3.6, 1.25, E.ease(u), 51); }
    ],
    [ // 1 minute: the heart speeds up to hold the line
      (E, u, s) => { E.only('city'); world(E, E.t, .64); sweat(E, E.t, .6);
        const p = P(0, 0, 0); p.pose('sit', E.t); crush(p, .8); p.face('tired', E.t); p.tint('pale', .35);
        around(E, p, -.3, 3.8, 1.25, -.18, 3.5, 1.2, E.ease(u), 50); },
      (E, u, s) => { E.only('xray');
        xstage(E, E.t, { bpm: 90, breath: 24, lungs: .2, brain: .25, stomach: .5 }, 'sit', true);
        E.move([-2.1, 1.3, 1.9], [-1.9, 1.25, 1.75], [0, .9, 0], [0, .88, 0], E.ease(u), 50); }
    ],
    [ // 10 minutes: each beat moves less blood
      (E, u, s) => { E.only('city'); world(E, E.t, .66); sweat(E, E.t, .7);
        const p = P(0, 0, 0); p.pose('sit', E.t); crush(p, .9); p.face('tired', E.t); p.tint('pale', .45);
        around(E, p, 1.75, 3.9, 1.35, 1.88, 3.6, 1.3, E.ease(u), 51); },
      (E, u, s) => { E.only('city'); world(E, E.t, .68); sweat(E, E.t, .7);
        const p = P(0, 0, 0); p.pose('sit', E.t); crush(p, .9); p.face('tired', E.t); p.tint('pale', .45);
        E.look(-2.6, 3.4, 3.4, 0, .8, 0, 54); S.fill.position.set(-3, 4.4, 4); S.fill.target.position.set(0, 1, 0); }
    ],
    [ // 1 day: the bottom of each lung squeezed shut
      (E, u, s) => { E.only('xray');
        xstage(E, E.t, { bpm: 84, breath: 18, lungs: 0, brain: .3, stomach: .4 }, 'stand', false); S.X.root.rotation.y = 2.3; S.X.person.spine.scale.y = 1 - .07 * E.ss(0, 1, u);
        E.move([2.3, 1.25, 1.95], [2.05, 1.2, 1.8], [0, .9, 0], [0, .88, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('city'); world(E, E.t, .72); sweat(E, E.t, .6);
        const p = P(0, 0, 0); p.mix([['sit', .6], ['slump', .4]], E.t, 1); crush(p, 1); p.face('pain', E.t); p.tint('pale', .5);
        around(E, p, .35, 3.9, 1.3, .48, 3.6, 1.25, E.ease(u), 50); }
    ],
    [ // 1 month: the spine never unloads, and a fall hits twice as hard
      (E, u, s) => { E.only('city'); world(E, E.t, .8); sweat(E, E.t, .5);
        const p = P(0, 0, 0); p.mix([['slump', .75], ['walk', .25]], E.t, .5); crush(p, .7); p.face('tired', E.t); p.tint('pale', .4);
        around(E, p, -1.1, 4.1, 1.5, -.98, 3.8, 1.4, E.ease(u), 51); },
      (E, u, s) => { E.only('city'); world(E, E.t, .84); sweat(E, E.t, .5);
        const p = P(0, 0, 0); p.pose('slump', E.t); crush(p, .7); p.face('tired', E.t); p.tint('pale', .4);
        around(E, p, 2.6, 4.4, 2.2, 2.72, 4, 2, E.ease(u), 53); }
    ],
    [ // months: every step is a risk
      (E, u, s) => { E.only('city'); world(E, E.t, .88); sweat(E, E.t, .5);
        const p = P(0, 0, 0); p.mix([['slump', .5], ['walk', .5]], E.t * .6, 1); crush(p, .4); p.face('tired', E.t); p.tint('pale', .4);
        around(E, p, .8, 4.3, 1.55, .66, 3.9, 1.5, E.ease(u), 51); },
      (E, u, s) => { E.only('city'); world(E, E.t, .95); sweat(E, E.t, .4);
        const k = E.ss(.3, 1.1, s), p = P(0, 0, 0); p.mix([['slump', 1 - k], ['sit', k]], E.t, 1); crush(p, .5 + k * .5); p.face('pain', E.t); p.tint('pale', .4);
        around(E, p, 1.9, 4.4, 1.7, 2.05, 6, 3, E.ease(u), 52); if (s > 1) E.shake = .3 * Math.exp(-(s - 1) * 6); }
    ]
  ];
  return { setup, beats };
})();
