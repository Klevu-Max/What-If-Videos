/* What if you were lost in the desert with no water? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  let E0;
  // terrain height: transverse dunes, flattened into a walkable corridor along z = 0
  function H(x, z) {
    const big = E0.fbm3(x * .012, 3.1, z * .012, 4) * 9;
    const ridge = Math.pow(1 - Math.abs(Math.sin(x * .045 + z * .018 + E0.fbm3(x * .01, 1.7, z * .01, 3) * 2.6)), 2.4) * 8;
    const small = E0.fbm3(x * .08, 5.3, z * .08, 2) * .5;
    const h = big + ridge + small, k = E0.ss(5, 30, Math.abs(z));
    return E0.lp(h * .12, h, k);
  }

  function sandTex(E) {
    return E.canvasTex(1024, 1024, (c, w, h) => {
      c.fillStyle = '#c99c64'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const v = E.rnd(); c.fillStyle = v < .5 ? 'rgba(120,80,40,.10)' : 'rgba(255,236,200,.12)'; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 2); }
      c.lineWidth = 3;
      for (let y = -20; y < h + 20; y += 14) { // wind ripples
        c.strokeStyle = 'rgba(110,72,36,.16)'; c.beginPath();
        for (let x = 0; x <= w; x += 8) { const yy = y + Math.sin(x * .02 + y * .3) * 4 + Math.sin(x * .053 + y) * 2; x ? c.lineTo(x, yy) : c.moveTo(x, yy); }
        c.stroke();
        c.strokeStyle = 'rgba(255,236,200,.13)'; c.beginPath();
        for (let x = 0; x <= w; x += 8) { const yy = y + 4 + Math.sin(x * .02 + y * .3) * 4 + Math.sin(x * .053 + y) * 2; x ? c.lineTo(x, yy) : c.moveTo(x, yy); }
        c.stroke();
      }
    });
  }
  function rockTex(E, base) {
    return E.canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) { c.fillStyle = `rgba(${60 + E.rnd() * 60},${30 + E.rnd() * 30},20,${.08 + E.rnd() * .14})`; c.fillRect(0, y, w, 2 + E.rnd() * 5); }
      for (let i = 0; i < 2500; i++) { c.fillStyle = E.rnd() < .5 ? 'rgba(40,20,10,.25)' : 'rgba(255,220,180,.18)'; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 2); }
      c.strokeStyle = 'rgba(40,20,10,.35)'; c.lineWidth = 1.5;
      for (let i = 0; i < 14; i++) { c.beginPath(); let x = E.rnd() * w, y = E.rnd() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (E.rnd() - .5) * 40; y += E.rnd() * 30; c.lineTo(x, y); } c.stroke(); }
    });
  }
  function rockGeo(E, seed, detail) {
    const g = new T.IcosahedronGeometry(1, detail || 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const n = 1 + E.fbm3(x * 1.3 + seed, y * 1.3, z * 1.3, 5) * .55; const yy = y > 0 ? y * .7 : y * .4; p.setXYZ(i, x * n, yy * n, z * n); }
    g.computeVertexNormals(); return g;
  }

  function buildJeep(E, g) {
    const J = new T.Group(); g.add(J);
    const bodyTex = E.canvasTex(512, 256, (c, w, h) => {
      c.fillStyle = '#c4ad84'; c.fillRect(0, 0, w, h);
      const gr = c.createLinearGradient(0, h * .5, 0, h); gr.addColorStop(0, 'rgba(120,80,40,0)'); gr.addColorStop(1, 'rgba(110,70,35,.55)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(50,40,30,.6)'; c.lineWidth = 3; c.strokeRect(150, 30, 120, 170); c.strokeRect(280, 30, 110, 170); // doors
      c.fillStyle = '#2b2b2b'; c.fillRect(240, 110, 22, 6); c.fillRect(350, 110, 22, 6); // handles
      c.fillStyle = '#7a2b1c'; c.fillRect(0, 70, w, 10); // stripe
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${90 + E.rnd() * 40},50,25,${.2 + E.rnd() * .3})`; c.beginPath(); c.arc(E.rnd() * w, h * .6 + E.rnd() * h * .4, 2 + E.rnd() * 8, 0, 7); c.fill(); }
      for (let i = 0; i < 1500; i++) { c.fillStyle = 'rgba(80,60,40,.15)'; c.fillRect(E.rnd() * w, E.rnd() * h, 1, 1); }
    });
    const paint = E.std(0xffffff, { map: bodyTex, roughness: .6, metalness: .25 });
    const paintPlain = E.std(0xbea77e, { roughness: .6, metalness: .25 });
    const dark = E.std(0x2a2826, { roughness: .7 }), chrome = E.std(0xcfcfcf, { roughness: .25, metalness: .9 });
    const glass = E.std(0x1c2630, { roughness: .08, metalness: .6 });
    E.mesh(new T.RoundedBoxGeometry(4.3, .85, 1.9, 4, .14), paint, J, 0, .95, 0);
    E.mesh(new T.RoundedBoxGeometry(4.4, .18, 2.0, 3, .06), dark, J, 0, .55, 0); // sills
    // cabin with window pillars and glass
    const cab = new T.Group(); cab.position.set(-.55, 1.38, 0); J.add(cab);
    E.mesh(new T.RoundedBoxGeometry(2.4, .12, 1.86, 3, .05), paintPlain, cab, 0, .82, 0); // roof
    [[1.1, .85], [-1.15, .85], [.0, .85]].forEach(q => [-.88, .88].forEach(z => E.mesh(new T.BoxGeometry(.08, .8, .08), paintPlain, cab, q[0], .42, z)));
    [-.9, .9].forEach(z => E.mesh(new T.BoxGeometry(2.2, .7, .02), glass, cab, 0, .43, z));
    const ws = E.mesh(new T.BoxGeometry(.03, .78, 1.72), glass, cab, 1.12, .43, 0); ws.rotation.z = -.22;
    E.mesh(new T.BoxGeometry(.03, .7, 1.72), glass, cab, -1.17, .43, 0);
    // roof rack, tarp roll and jerrycans
    [-.75, .75].forEach(z => { const r = E.mesh(new T.CylinderGeometry(.03, .03, 2.3, 8), dark, cab, 0, 1.0, z); r.rotation.z = Math.PI / 2; });
    for (let x = -1; x <= 1; x += .5) { const r = E.mesh(new T.CylinderGeometry(.025, .025, 1.5, 8), dark, cab, x, 1.0, 0); r.rotation.x = Math.PI / 2; [-.75, .75].forEach(z => E.mesh(new T.CylinderGeometry(.025, .025, .14, 6), dark, cab, x, .93, z)); }
    const tarp = E.mesh(new T.CylinderGeometry(.18, .18, 1.4, 16), E.std(0x5b6a3a, { roughness: .9 }), cab, -.4, 1.2, 0); tarp.rotation.x = Math.PI / 2;
    [-.4, .4].forEach(z => { const s = E.mesh(new T.TorusGeometry(.19, .02, 6, 20), E.std(0x222222), cab, -.4 + z, 1.2, 0); s.rotation.y = Math.PI / 2; });
    const canM = [E.std(0x8f2a1c, { roughness: .5, metalness: .3 }), E.std(0x3d5a2a, { roughness: .5, metalness: .3 })];
    function can(parent, x, y, z, ry, rz, m) {
      const c = new T.Group(); c.position.set(x, y, z); c.rotation.set(0, ry, rz); parent.add(c);
      E.mesh(new T.RoundedBoxGeometry(.36, .46, .17, 3, .03), m, c, 0, 0, 0);
      E.mesh(new T.BoxGeometry(.3, .02, .18), E.std(0x222222), c, 0, .1, 0); // stamped rib
      E.mesh(new T.BoxGeometry(.3, .02, .18), E.std(0x222222), c, 0, -.1, 0);
      E.mesh(new T.CylinderGeometry(.035, .035, .07, 10), E.std(0x777777, { metalness: .7 }), c, .12, .26, 0);
      const hnd = E.mesh(new T.TorusGeometry(.06, .015, 6, 12, Math.PI), m, c, -.06, .23, 0); return c;
    }
    can(cab, .6, 1.27, .5, .3, 0, canM[0]); can(cab, .6, 1.27, -.5, -.2, 0, canM[1]);
    can(g, 0, 0, 0, 0, 0, canM[0]).visible = false;
    // open hood (bonnet) and engine
    const hinge = new T.Group(); hinge.position.set(.75, 1.38, 0); J.add(hinge);
    E.mesh(new T.RoundedBoxGeometry(1.45, .08, 1.82, 3, .03), paintPlain, hinge, .72, 0, 0); hinge.rotation.z = .95;
    E.mesh(new T.RoundedBoxGeometry(1.0, .4, 1.1, 3, .06), E.std(0x3c3c3c, { roughness: .45, metalness: .6 }), J, 1.4, 1.3, 0);
    for (let i = 0; i < 4; i++) E.mesh(new T.CylinderGeometry(.06, .06, .12, 10), E.std(0x8a8a8a, { metalness: .8, roughness: .3 }), J, 1.15 + i * .18, 1.54, .2);
    const hose = E.mesh(new T.TorusGeometry(.25, .035, 8, 20, Math.PI), E.std(0x111111), J, 1.4, 1.45, -.35); hose.rotation.y = .4;
    // grille, headlights, bumper, bull bar
    const grille = E.canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a6a6a'; for (let x = 6; x < w; x += 12) c.fillRect(x, 6, 5, h - 12); });
    E.mesh(new T.BoxGeometry(.04, .5, 1.1), E.std(0xffffff, { map: grille, roughness: .5, metalness: .5 }), J, 2.16, 1.0, 0);
    [-.72, .72].forEach(z => { const l = E.mesh(new T.CylinderGeometry(.13, .13, .08, 20), chrome, J, 2.17, 1.05, z); l.rotation.z = Math.PI / 2;
      const gl = E.mesh(new T.CircleGeometry(.1, 20), E.std(0xfff6d8, { emissive: 0x332a10, roughness: .1 }), J, 2.215, 1.05, z); gl.rotation.y = Math.PI / 2; });
    E.mesh(new T.RoundedBoxGeometry(.25, .22, 2.05, 3, .05), dark, J, 2.25, .6, 0);
    E.mesh(new T.RoundedBoxGeometry(.25, .22, 2.05, 3, .05), dark, J, -2.25, .6, 0);
    [-.5, .5].forEach(z => { const b = E.mesh(new T.CylinderGeometry(.045, .045, .75, 10), chrome, J, 2.4, .95, z); });
    const bb = E.mesh(new T.CylinderGeometry(.045, .045, 1.05, 10), chrome, J, 2.4, 1.32, 0); bb.rotation.x = Math.PI / 2;
    // mirrors, antenna
    [-1, 1].forEach(s => { E.mesh(new T.RoundedBoxGeometry(.1, .18, .24, 2, .03), dark, J, .55, 1.62, s * 1.08); });
    const ant = E.mesh(new T.CylinderGeometry(.008, .012, 1.4, 6), dark, J, 1.7, 1.9, -.9); ant.rotation.z = -.15;
    // wheels: tyre with tread, rim, hub and bolts
    const tread = E.canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#1e1e1e'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3a3a'; for (let x = 0; x < w; x += 10) { c.fillRect(x, 2, 5, 12); c.fillRect(x + 5, 16, 5, 12); } });
    tread.wrapS = T.RepeatWrapping; tread.repeat.set(4, 1);
    const tyreM = E.std(0xffffff, { map: tread, roughness: .9 }), rimM = E.std(0xb8b4aa, { metalness: .7, roughness: .35 });
    function wheel(parent, x, y, z, flat) {
      const w = new T.Group(); w.position.set(x, y, z); parent.add(w);
      const ty = E.mesh(new T.TorusGeometry(.33, .17, 14, 32), tyreM, w, 0, 0, 0); if (flat) ty.scale.set(1, .82, 1);
      E.mesh(new T.CylinderGeometry(.24, .24, .2, 24), rimM, w, 0, 0, 0).rotation.x = Math.PI / 2;
      E.mesh(new T.CylinderGeometry(.08, .1, .26, 12), dark, w, 0, 0, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; E.mesh(new T.CylinderGeometry(.018, .018, .28, 6), chrome, w, Math.cos(a) * .15, Math.sin(a) * .15, 0).rotation.x = Math.PI / 2; }
      return w;
    }
    wheel(J, 1.45, .5, 1.02); wheel(J, 1.45, .42, -1.02, true); wheel(J, -1.45, .5, 1.02); wheel(J, -1.45, .5, -1.02);
    const spare = wheel(J, -2.42, 1.15, 0); spare.rotation.y = Math.PI / 2;
    // sand drifts piled against the wheels
    const driftM = S.sandM;
    [[1.45, 1.1], [1.45, -1.1], [-1.45, 1.1], [-1.45, -1.1]].forEach(q => { const d = E.mesh(rockGeo(E, q[0] * 3 + q[1], 3), driftM, J, q[0], .1, q[1]); d.scale.set(.75, .35, .45); });
    J.rotation.set(-.03, 0, .04);
    return J;
  }

  function buildBottle(E, g) {
    const B = new T.Group(); g.add(B);
    const pts = []; [[0, 0], [.035, 0], [.036, .02], [.034, .05], [.036, .08], [.034, .11], [.036, .14], [.036, .17], [.03, .2], [.016, .225], [.013, .24]].forEach(p => pts.push(new T.Vector2(p[0], p[1])));
    E.mesh(new T.LatheGeometry(pts, 28), new T.MeshStandardMaterial({ color: 0xd8eef6, roughness: .08, metalness: .1, transparent: true, opacity: .5, side: T.DoubleSide }), B, 0, 0, 0);
    const lab = E.canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#1f6fb8'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 30px sans-serif'; c.fillText('SPRING', 20, 40); c.fillText('SPRING', 148, 40); c.fillStyle = '#8fd0ff'; c.fillRect(0, 50, w, 5); });
    E.mesh(new T.CylinderGeometry(.0375, .0375, .06, 28, 1, true), E.std(0xffffff, { map: lab, roughness: .4, side: T.DoubleSide }), B, 0, .1, 0);
    E.mesh(new T.CylinderGeometry(.016, .016, .025, 16), E.std(0x1f5fa8, { roughness: .4 }), B, 0, .25, 0);
    B.scale.setScalar(1.25);
    return B;
  }
  function buildPack(E, p) { // backpack and sun hat on the person
    const m = E.std(0x5d6638, { roughness: .85 }), m2 = E.std(0x3f4526, { roughness: .9 }), buckle = E.std(0x222222);
    const pk = new T.Group(); pk.position.set(0, .27, -.2); p.spine.add(pk);
    E.mesh(new T.RoundedBoxGeometry(.32, .42, .17, 3, .05), m, pk, 0, 0, 0);
    E.mesh(new T.RoundedBoxGeometry(.26, .16, .07, 3, .03), m2, pk, 0, -.1, -.1);
    E.mesh(new T.BoxGeometry(.03, .1, .02), buckle, pk, 0, -.04, -.14);
    const roll = E.mesh(new T.CylinderGeometry(.06, .06, .36, 14), E.std(0x8a5a2c, { roughness: .8 }), pk, 0, .25, -.02); roll.rotation.z = Math.PI / 2;
    [-.09, .09].forEach(x => { E.mesh(new T.BoxGeometry(.04, .5, .02), m2, p.spine, x, .3, .17).rotation.x = .1; });
    const hat = new T.Group(); hat.position.set(0, .095, -.005); p.head.add(hat);
    const hm = E.std(0xc9b48a, { roughness: .9, side: T.DoubleSide });
    const hp = []; [[0, .1], [.12, .1], [.15, .06], [.165, 0], [.21, -.03], [.225, -.04]].forEach(q => hp.push(new T.Vector2(q[0], q[1])));
    E.mesh(new T.LatheGeometry(hp, 32), hm, hat, 0, 0, 0);
    E.mesh(new T.CylinderGeometry(.162, .165, .03, 32, 1, true), E.std(0x5a3a22, { roughness: .8 }), hat, 0, .012, 0);
  }
  function buildVulture(E, g) {
    const v = new T.Group(); g.add(v);
    const dk = E.std(0x2a221c, { roughness: .9, side: T.DoubleSide }), lt = E.std(0xb8a898, { roughness: .8 });
    E.mesh(new T.SphereGeometry(.3, 14, 10), dk, v, 0, 0, 0).scale.set(.8, .6, 1.9);
    E.mesh(new T.SphereGeometry(.09, 10, 8), lt, v, 0, .05, .62);
    E.mesh(new T.ConeGeometry(.04, .14, 8), E.std(0x9a8a70), v, 0, .03, .76).rotation.x = Math.PI / 2;
    const ws = new T.Shape(); ws.moveTo(0, .25); ws.lineTo(1.6, .2); for (let i = 0; i < 6; i++) { ws.lineTo(1.75 - i * .06, -.05 - i * .05); ws.lineTo(1.55 - i * .2, -.1 - i * .03); }
    ws.lineTo(0, -.3); ws.lineTo(0, .25);
    const wg = new T.ShapeGeometry(ws); wg.rotateX(-Math.PI / 2);
    const wL = new T.Group(), wR = new T.Group(); v.add(wL); v.add(wR);
    E.mesh(wg, dk, wR, 0, 0, 0); const l = E.mesh(wg, dk, wL, 0, 0, 0); l.scale.x = -1;
    const tl = new T.Shape(); tl.moveTo(-.18, 0); tl.lineTo(.18, 0); tl.lineTo(.25, -.45); tl.lineTo(-.25, -.45); const tg = new T.ShapeGeometry(tl); tg.rotateX(-Math.PI / 2);
    E.mesh(tg, dk, v, 0, 0, -.5);
    return { v, wL, wR };
  }

  function setup(E) {
    T = E.THREE; E0 = E;
    const g = E.group('desert');
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x3f78c0) }, hor: { value: new T.Color(0xf2e2c0) }, sunD: { value: new T.Vector3(0, 1, 0) }, sunC: { value: new T.Color(0xfff0c8) }, sunK: { value: 1 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top,hor,sunC,sunD;uniform float sunK;varying vec3 p;void main(){vec3 d=normalize(p);float k=smoothstep(-.03,.5,d.y);vec3 c=mix(hor,top,k);float s=max(dot(d,sunD),0.);c+=sunC*(smoothstep(.9985,.9992,s)*.9+pow(s,40.)*.25+pow(s,6.)*.1)*sunK;gl_FragColor=vec4(c,1.);}' });
    g.add(new T.Mesh(new T.SphereGeometry(1500, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xeadbb8, 60, 520);
    S.hemi = new T.HemisphereLight(0xfff4e0, 0x8a6a44, .55); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xfff4dc, .9); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 200 }); S.sun.shadow.camera.updateProjectionMatrix();
    g.add(S.sun); g.add(S.sun.target);

    // stars and moon for the night
    { const n = 2500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = E.rnd() * .95 + .05, a = E.rnd() * 6.283, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * 1200, u * 1200, Math.sin(a) * s * 1200], i * 3); }
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(p, 3));
      S.stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); g.add(S.stars); }
    const moonTex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e8e6dc'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(120,120,115,${.15 + E.rnd() * .3})`; c.beginPath(); c.arc(E.rnd() * w, E.rnd() * h, 3 + E.rnd() * 22, 0, 7); c.fill(); } });
    S.moon = new T.Mesh(new T.SphereGeometry(22, 32, 24), new T.MeshBasicMaterial({ map: moonTex, fog: false, transparent: true, opacity: 0 })); S.moon.position.set(-420, 330, -900); g.add(S.moon);

    // sand
    const st = sandTex(E); st.wrapS = st.wrapT = T.RepeatWrapping; st.repeat.set(140, 78);
    S.sandM = new T.MeshStandardMaterial({ color: 0xffffff, map: st, bumpMap: st, bumpScale: .22, roughness: .95, metalness: 0 });
    const tg = new T.PlaneGeometry(1000, 560, 320, 180); tg.rotateX(-Math.PI / 2); tg.translate(130, 0, 0);
    const tp = tg.attributes.position, col = new Float32Array(tp.count * 3);
    for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i), y = H(x, z); tp.setY(i, y);
      const v = .86 + E.fbm3(x * .03, 9, z * .03, 3) * .22 + Math.min(.12, y * .006); col.set([v * 1.02, v * .97, v * .92], i * 3); }
    tg.setAttribute('color', new T.BufferAttribute(col, 3)); S.sandM.vertexColors = true; tg.computeVertexNormals();
    const ter = new T.Mesh(tg, S.sandM); ter.receiveShadow = true; g.add(ter);

    // rocks: noise-displaced boulders with scattered small stones
    const rockM = E.std(0xffffff, { map: rockTex(E, '#9a6440'), roughness: .9 }), rockM2 = E.std(0xffffff, { map: rockTex(E, '#7d5238'), roughness: .9 });
    const geos = [0, 1, 2, 3, 4].map(i => rockGeo(E, i * 7.3, 4));
    for (let i = 0; i < 70; i++) { const x = E.R2(-60, 320), z = (E.rnd() < .5 ? -1 : 1) * E.R2(9, 35), s = E.R2(.4, 2.4);
      const r = E.mesh(E.pick(geos), E.rnd() < .5 ? rockM : rockM2, g, x, H(x, z) - s * .4, z); r.scale.set(s * E.R2(.8, 1.6), s * E.R2(.6, 1), s * E.R2(.8, 1.4)); r.rotation.y = E.R2(0, 6.28); }
    const pebG = rockGeo(E, 99, 1);
    for (let i = 0; i < 260; i++) { const x = E.R2(-30, 300), z = (E.rnd() < .5 ? -1 : 1) * E.R2(1.6, 30), s = E.R2(.05, .22);
      const r = E.mesh(pebG, E.rnd() < .5 ? rockM : rockM2, g, x, H(x, z) - s * .2, z); r.scale.set(s, s * .7, s * 1.2); r.rotation.y = E.R2(0, 6.28); }
    // distant mesas: displaced, layered rock formations
    const mesaTex = E.canvasTex(256, 512, (c, w, h) => { for (let y = 0; y < h; y += 3) { const v = 120 + Math.sin(y * .09) * 25 + E.rnd() * 18; c.fillStyle = `rgb(${v + 50},${v - 10},${v - 50})`; c.fillRect(0, y, w, 3); }
      for (let i = 0; i < 160; i++) { c.fillStyle = 'rgba(50,25,10,.25)'; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 10 + E.rnd() * 40); } });
    const mesaM = E.std(0xffffff, { map: mesaTex, roughness: .95 });
    // dry desert scrub: branching twigs
    const twigM = E.std(0x6e5a44, { roughness: .9 }), twigG = new T.CylinderGeometry(.012, .025, 1, 5);
    for (let i = 0; i < 55; i++) { const x = E.R2(-40, 300), z = (E.rnd() < .5 ? -1 : 1) * E.R2(4, 40); const b = new T.Group(); b.position.set(x, H(x, z), z); g.add(b);
      const sc = E.R2(.4, .9);
      for (let k = 0; k < 14; k++) { const a = E.R2(0, 6.28), tilt = E.R2(.3, 1.2), len = E.R2(.4, 1) * sc; const t = new T.Mesh(twigG, twigM); t.scale.set(1, len, 1); t.position.set(Math.cos(a) * Math.sin(tilt) * len * .5, Math.cos(tilt) * len * .5, Math.sin(a) * Math.sin(tilt) * len * .5); t.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt); t.castShadow = true; b.add(t);
        if (k % 2) { const t2 = new T.Mesh(twigG, twigM); t2.scale.set(.7, len * .5, .7); t2.position.set(Math.cos(a) * Math.sin(tilt) * len * .85, Math.cos(tilt) * len * .85 + len * .1, Math.sin(a) * Math.sin(tilt) * len * .85); t2.rotation.set(Math.sin(a + .8) * (tilt + .5), 0, -Math.cos(a + .8) * (tilt + .5)); b.add(t2); } } }

    // hero props
    S.jeep = buildJeep(E, g); S.jeep.position.set(-6, H(-6, 2.6) + .02, 2.6); S.jeep.rotation.y = .35;
    S.bottle = buildBottle(E, g);
    S.vult = [0, 1, 2].map(() => buildVulture(E, g));

    // the person
    S.p = E.person({ shirt: 0xd9cfb6, pants: 0x6b5a44, shoes: 0x4a3a2a, hair: 0x2b1d12, skin: 0xd59a72 });
    buildPack(E, S.p); g.add(S.p.root);
    // footprints
    const fpM = new T.MeshStandardMaterial({ color: 0x8a6440, roughness: 1, transparent: true, opacity: .55, depthWrite: false });
    S.prints = []; const fpG = new T.CircleGeometry(.07, 12); fpG.rotateX(-Math.PI / 2);
    for (let i = 0; i < 40; i++) { const m = new T.Mesh(fpG, fpM); m.scale.set(1, 1, 2); g.add(m); S.prints.push(m); }
    S.sweat = E.particles(70, { color: 0xdff2ff, size: .035, opacity: .85 }); g.add(S.sweat.pts);
    S.dust = E.particles(900, { color: 0xe2c79a, size: .09, opacity: .5 }); g.add(S.dust.pts);
    S.haze = E.particles(260, { color: 0xf0d8b0, size: 2.2, opacity: .08 }); g.add(S.haze.pts);
  }

  /* ---------- mood: time of day ---------- */
  const K = [
    { top: 0x3f78c0, hor: 0xe8d6b2, sunC: 0xfff4dc, sunI: .95, dir: [.25, 1, .2], hs: 0xfff2dc, hg: 0x8a6a44, hi: .5, fog: 0xe2d2b0, tint: [1.02, 1, .96], star: 0 },
    { top: 0x4a72b0, hor: 0xe8c898, sunC: 0xffe2b4, sunI: .9, dir: [.8, .6, .3], hs: 0xffe8c8, hg: 0x8a6440, hi: .5, fog: 0xe0c49a, tint: [1.04, .99, .93], star: 0 },
    { top: 0x34487a, hor: 0xe88a4c, sunC: 0xff9a52, sunI: .85, dir: [1, .16, -.25], hs: 0xffb07a, hg: 0x5a3a2a, hi: .42, fog: 0xc8805a, tint: [1.06, .95, .88], star: 0 },
    { top: 0x060b1c, hor: 0x1e2c4c, sunC: 0x9fb4e8, sunI: .6, dir: [-.4, .6, -.6], hs: 0x5a6a98, hg: 0x2a2630, hi: .55, fog: 0x18203a, tint: [.9, .95, 1.1], star: 1 },
    { top: 0x8296ac, hor: 0xe6d0a6, sunC: 0xfff0d0, sunI: 1.0, dir: [.15, 1, .1], hs: 0xfff0d8, hg: 0x8a6a44, hi: .5, fog: 0xe8d4ac, tint: [1.07, 1, .9], star: 0 },
    { top: 0x8c6c52, hor: 0xd89a66, sunC: 0xffc890, sunI: .95, dir: [.3, .9, .3], hs: 0xffd8b0, hg: 0x7a4a30, hi: .48, fog: 0xc89068, tint: [1.12, .96, .84], star: 0 }];
  const _c1 = () => new T.Color();
  function mood(E, m) {
    const i = Math.min(K.length - 2, Math.floor(m)), f = m - i, a = K[i], b = K[i + 1];
    const C = (x, y) => new T.Color(x).lerp(new T.Color(y), f), L = (x, y) => x + (y - x) * f;
    S.sky.uniforms.top.value.copy(C(a.top, b.top)); S.sky.uniforms.hor.value.copy(C(a.hor, b.hor)); S.sky.uniforms.sunC.value.copy(C(a.sunC, b.sunC));
    const d = new T.Vector3(L(a.dir[0], b.dir[0]), L(a.dir[1], b.dir[1]), L(a.dir[2], b.dir[2])).normalize();
    S.sky.uniforms.sunD.value.copy(d); S.sky.uniforms.sunK.value = 1 - L(a.star, b.star);
    const pp = S.p.root.position; S.sun.position.set(pp.x + d.x * 60, pp.y + d.y * 60, pp.z + d.z * 60); S.sun.target.position.copy(pp);
    S.sun.color.copy(C(a.sunC, b.sunC)); S.sun.intensity = L(a.sunI, b.sunI);
    S.hemi.color.copy(C(a.hs, b.hs)); S.hemi.groundColor.copy(C(a.hg, b.hg)); S.hemi.intensity = L(a.hi, b.hi);
    E.scene.fog.color.copy(C(a.fog, b.fog));
    const st = L(a.star, b.star); S.stars.material.opacity = st; S.moon.material.opacity = st; S.moon.visible = st > .01;
    E.tint = [L(a.tint[0], b.tint[0]), L(a.tint[1], b.tint[1]), L(a.tint[2], b.tint[2])];
  }

  /* ---------- per-frame helpers ---------- */
  const B = i => TL.beats[i];
  let PP = new T_Vec();
  function T_Vec() { return { x: 0, y: 0, z: 0 }; }
  function place(E, x, z, rotY) { // put the person on the sand
    const y = H(x, z); S.p.root.position.set(x, y, z); S.p.root.rotation.set(0, rotY == null ? Math.PI / 2 : rotY, 0); PP = { x, y, z }; prints(x, z);
  }
  function prints(x, z) { // a trail of footprints behind the walker (walking toward +x)
    S.prints.forEach((m, i) => { const px = x - .45 - i * .38, pz = z + (i % 2 ? .11 : -.11); m.position.set(px, H(px, pz) + .03, pz); m.rotation.y = Math.PI / 2; m.visible = true; });
  }
  function noPrints() { S.prints.forEach(m => m.visible = false); }
  function sweat(E, t, k) {
    const h = new T.Vector3(); S.p.head.getWorldPosition(h);
    S.sweat.pts.visible = k > 0; S.sweat.pts.material.opacity = .8 * Math.min(1, k);
    S.sweat.set(s => { const ph = (t * (.7 + s[0] * .6) + s[1]) % 1, a = s[2] * 6.283;
      return [h.x + Math.cos(a) * .15, h.y - .05 - ph * ph * .9 - s[3] * .2, h.z + Math.sin(a) * .15]; });
  }
  function dust(E, t, k) {
    const c = E.cam.position; S.dust.pts.visible = k > 0; S.dust.pts.material.opacity = .45 * Math.min(1, k);
    S.dust.set(s => { const x = ((s[0] * 60 + t * (3 + s[3] * 3)) % 60) - 30; return [c.x + x, PP.y + s[1] * 2.2 + Math.sin(t * 2 + s[2] * 9) * .2, c.z - 2 - s[2] * 26]; });
    S.haze.pts.visible = k > 0; S.haze.pts.material.opacity = .07 * Math.min(1, k);
    S.haze.set(s => { const x = ((s[0] * 120 + t * 2) % 120) - 60; return [c.x + x, PP.y + .5 + s[1] * 4, c.z - 8 - s[2] * 60]; });
  }
  function vultures(E, t, show) {
    S.vult.forEach((o, i) => { o.v.visible = show; if (!show) return;
      const a = t * .25 + i * 2.1, r = 9 + i * 3; o.v.position.set(PP.x + Math.cos(a) * r, PP.y + 16 + i * 2.5 + Math.sin(t * .7 + i) * .6, PP.z + Math.sin(a) * r);
      o.v.rotation.set(0, -a, .35); const f = Math.sin(t * 1.3 + i) * .12; o.wL.rotation.z = -f; o.wR.rotation.z = f; });
  }
  function bottle(show, x, z) { S.bottle.visible = show; if (show) { S.bottle.position.set(x, H(x, z) + .045, z); S.bottle.rotation.set(Math.PI / 2, 0, .6); } }
  function sitHug(E, t, k, shiver) { // seated, arms wrapped around the knees
    S.p.pose('sit', t); const a = S.p.aL, b = S.p.aR;
    const sh = shiver ? (Math.sin(t * 61) * .012 + Math.sin(t * 43 + 1) * .008) * shiver : 0;
    a.sh.rotation.set(-1.1, .35, -.2); b.sh.rotation.set(-1.1, -.35, .2); a.el.rotation.x = b.el.rotation.x = -1.2;
    S.p.spine.rotation.x = .35 + sh; S.p.head.rotation.x = .15 + sh * 2; S.p.spine.rotation.z = sh;
  }
  function cam(E, P, a, b, ta, tb, u) { E.move([P.x + a[0], P.y + a[1], P.z + a[2]], [P.x + b[0], P.y + b[1], P.z + b[2]], [P.x + ta[0], P.y + ta[1], P.z + ta[2]], [P.x + tb[0], P.y + tb[1], P.z + tb[2]], E.ease(u), 50); }
  function base(E, m, sw, du, vul) { E.only('desert'); mood(E, m); dust(E, E.t, du); vultures(E, E.t, !!vul); bottle(false); S.jeep.visible = true; }

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: the 4x4 has broken down, hood up
      (E, u, s) => { base(E, 0, 0, .3); place(E, -2.6, 1.2, -.9); noPrints(); S.p.pose('stand', E.t); S.p.face('calm', E.t); S.p.tint('hot', 0); sweat(E, E.t, 0);
        cam(E, PP, [3.5, 1.9, 5.5], [2.6, 1.7, 5.9], [-1.6, .9, 0], [-1.8, .9, 0], u); },
      (E, u, s) => { base(E, 0, 0, .3); place(E, -1.5 + s * .9, 1.2); S.p.pose('walk', E.t); S.p.face('calm', E.t); S.p.tint('hot', .05); sweat(E, E.t, 0);
        cam(E, PP, [5.5, 1.5, 2.6], [5, 1.5, 3.2], [-1, 1, -.3], [-1, 1, -.3], u); }
    ],
    [ // 15 minutes: walking under the midday sun
      (E, u, s) => { base(E, .05, 1, .4); place(E, 8 + s * .9, .4); S.p.pose('walk', E.t); S.p.face('tired', E.t); S.p.tint('hot', .2); sweat(E, E.t, .6);
        cam(E, PP, [3.4, 1.4, 4.2], [3.8, 1.3, 3.6], [0, 1.05, 0], [0, 1.05, 0], u); },
      (E, u, s) => { base(E, .05, 1, .4); place(E, 11 + s * .9, .4); S.p.pose('walk', E.t); S.p.face('tired', E.t); S.p.tint('hot', .25); sweat(E, E.t, .7);
        cam(E, PP, [-3.6, 2.6, -4.2], [-3, 2.2, -4.8], [0, .9, 0], [.5, .9, 0], u); }
    ],
    [ // 1 hour: the last bottle is empty
      (E, u, s) => { base(E, .2, 1, .4); place(E, 40, .2, 1.2); S.p.mix([['walk', 1 - E.ss(0, 1.2, s)], ['stand', E.ss(0, 1.2, s)]], E.t); S.p.face('tired', E.t); S.p.tint('hot', .3); sweat(E, E.t, .7);
        bottle(true, 41.3, 1.1); cam(E, PP, [2.9, .55, 3.2], [2.6, .6, 3.0], [.4, .85, 0], [.4, .9, 0], u); },
      (E, u, s) => { base(E, .25, 1, .45); place(E, 40, .2, 1.2); S.p.pose('stand', E.t); S.p.face('tired', E.t); S.p.tint('hot', .35); sweat(E, E.t, .75);
        bottle(true, 41.3, 1.1); const a = 2.3 + u * .5; cam(E, PP, [Math.cos(a) * 5, 1.6, Math.sin(a) * 5], [Math.cos(a) * 4.6, 1.6, Math.sin(a) * 4.6], [0, .9, 0], [0, .9, 0], u); }
    ],
    [ // 4 hours: staggering, head pounding
      (E, u, s) => { base(E, .9, 1, .5); place(E, 90 + s * .5, .3); const w = E.ss(0, 1.4, s); S.p.mix([['walk', .6], ['slump', .4 * w + .1]], E.t * .7); S.p.face('pain', E.t); S.p.tint('hot', .45); sweat(E, E.t, .9);
        cam(E, PP, [3.2, 1.1, 3.6], [2.7, 1.1, 4.0], [0, 1, 0], [0, 1, 0], u); },
      (E, u, s) => { base(E, 1, 1, .55); place(E, 92 + s * .5, .3); S.p.mix([['walk', .55], ['slump', .5]], E.t * .7); S.p.face('pain', E.t); S.p.tint('hot', .5); sweat(E, E.t, 1);
        cam(E, PP, [-4.6, 1.3, 3.2], [-4.2, 1.2, 3.8], [.5, .9, 0], [.5, .9, 0], u); },
      (E, u, s) => { base(E, 1.05, 1, .55); place(E, 94 + s * .5, .3); S.p.mix([['walk', .5], ['slump', .55]], E.t * .7); S.p.face('pain', E.t); S.p.tint('hot', .52); sweat(E, E.t, 1);
        cam(E, PP, [4.2, 2.4, -3.4], [4.6, 2.6, -2.8], [0, .8, 0], [0, .8, 0], u); }
    ],
    [ // 8 hours: sunset, sitting in the sand
      (E, u, s) => { base(E, 2, .5, .35); place(E, 140, .3, .9); const w = E.ss(0, 1.4, s); S.p.mix([['slump', 1 - w], ['sit', w]], E.t); S.p.face('tired', E.t); S.p.tint('hot', .55); sweat(E, E.t, .4);
        cam(E, PP, [3.6, .9, 2.8], [3.2, .85, 3.2], [0, .55, 0], [0, .55, 0], u); },
      (E, u, s) => { base(E, 2, .5, .35); place(E, 140, .3, .9); sitHug(E, E.t, 1); S.p.face('tired', E.t); S.p.tint('hot', .55); sweat(E, E.t, .3);
        cam(E, PP, [-4.2, 1.4, -2.2], [-4.6, 1.5, -1.4], [0, .55, 0], [.4, .7, 0], u); }
    ],
    [ // night 1: cold desert night
      (E, u, s) => { base(E, 3, 0, .15); place(E, 140, .3, .9); sitHug(E, E.t, 1, 1); S.p.face('cold', E.t); S.p.tint('hot', .4); S.p.tint('pale', .3); sweat(E, E.t, 0);
        cam(E, PP, [3.4, 1.0, 3.0], [3.0, .95, 3.3], [0, .6, 0], [0, .6, 0], u); },
      (E, u, s) => { base(E, 3, 0, .15); place(E, 140, .3, .9); sitHug(E, E.t, 1, 1); S.p.face('cold', E.t); S.p.tint('pale', .35); sweat(E, E.t, 0);
        cam(E, PP, [-3.8, 2, 4.2], [-4.4, 2.6, 4.8], [0, .7, 0], [0, 1.3, 0], u); }
    ],
    [ // day 2: brutal sun again, weak and dizzy
      (E, u, s) => { base(E, 4, 1, .6); place(E, 190 + s * .35, .2); const w = E.ss(0, 1.4, s); S.p.mix([['walk', .45], ['slump', .7], ['weak', .3 * w]], E.t * .55); S.p.face('pain', E.t); S.p.tint('hot', .7); sweat(E, E.t, .35);
        S.p.root.rotation.z = Math.sin(E.t * 1.3) * .06; cam(E, PP, [3.3, 1.2, 3.6], [2.9, 1.1, 3.9], [0, .95, 0], [0, .95, 0], u); },
      (E, u, s) => { base(E, 4, 1, .65, true); place(E, 192, .2); S.p.pose('slump', E.t); S.p.face('pain', E.t); S.p.tint('hot', .72); sweat(E, E.t, .3);
        S.p.root.rotation.z = Math.sin(E.t * 1.1) * .07; cam(E, PP, [-3.4, .5, 3.4], [-3.1, .45, 3.8], [0, 1.4, 0], [0, 1.5, 0], u); },
      (E, u, s) => { base(E, 4.1, 1, .65, true); place(E, 192, .2); S.p.mix([['slump', 1 - E.ss(0, 1.2, s)], ['sit', E.ss(0, 1.2, s)]], E.t); S.p.face('tired', E.t); S.p.tint('hot', .75); sweat(E, E.t, .2);
        cam(E, PP, [4.6, 2.2, -3.4], [4.2, 2.0, -3.8], [0, .6, 0], [0, .6, 0], u); }
    ],
    [ // day 3+: collapsed on the sand, vultures overhead
      (E, u, s) => { base(E, 4.8, 1, .9, true); place(E, 192, .2, 1.0); S.p.mix([['sit', 1 - E.ss(0, 1.5, s)], ['lie', E.ss(0, 1.5, s)]], E.t); S.p.face('sleepy', E.t); S.p.tint('hot', .85); sweat(E, E.t, 0);
        cam(E, PP, [3.4, 2.4, 1.4], [3.0, 2.2, 1.8], [-1, .3, -.5], [-1, .3, -.5], u); },
      (E, u, s) => { base(E, 5, 1, 1, true); place(E, 192, .2, 1.0); S.p.pose('lie', E.t); S.p.face('sleepy', 0); S.p.tint('hot', .9); sweat(E, E.t, 0);
        cam(E, PP, [-2.5, 2.4, -5.2], [-2.1, 2.8, -5.6], [-1.5, .3, -1], [-1.5, .4, -1], u); },
      (E, u, s) => { base(E, 5, 1, 1, true); place(E, 192, .2, 1.0); S.p.pose('lie', E.t); S.p.face('sleepy', 0); S.p.tint('hot', .9); sweat(E, E.t, 0);
        cam(E, PP, [4, 5, 6], [10, 26, 22], [-1, .3, -1], [-1, 0, -2], u); }
    ]
  ];
  return { setup, beats };
})();
