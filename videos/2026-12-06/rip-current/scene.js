/* What if you got caught in a rip current? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  const SHORE = 18; // waterline z; beach is +z, open sea is -z
  const ripX = z => Math.sin(z * .045) * 2.2;            // the rip channel meanders slightly
  const ripK = (E, x, z) => E.ss(6.5, 2.5, Math.abs(x - ripX(z))) * E.ss(21, 14, z);
  function W(E, x, z, t) { // sea surface height
    const rip = ripK(E, x, z), near = E.ss(SHORE + 1.5, SHORE - 3, z);
    let h = Math.sin(.36 * z - 1.7 * t + .06 * x) * .3 * (1 - .6 * rip) + Math.sin(.2 * z + .11 * x - 1.1 * t + 1) * .17
      + Math.sin(.9 * x + .55 * z + 2.3 * t) * .04 + Math.sin(1.7 * x - 1.1 * z + 3.1 * t) * .025 * (1 + rip * 1.5);
    return h * near;
  }
  function SH(E, x, z) { // sand height
    let h = (z - SHORE) * .075 + E.ss(52, 72, z) * 2.6 + E.fbm3(x * .03, z * .03, 2.2, 4) * .9 * E.ss(40, 60, z);
    h += Math.sin(x * .9 + E.fbm3(x * .1, z * .1, 5, 2) * 3) * .03 * E.ss(SHORE + 1, SHORE + 3, z) * E.ss(SHORE + 9, SHORE + 5, z);
    return h;
  }
  function vcolor(geo, f) { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; } geo.setAttribute('color', new T.BufferAttribute(c, 3)); }
  function bladesGeo(E, n, spread, hgt) { // a tuft of grass blades as one geometry
    const pos = [];
    for (let i = 0; i < n; i++) { const a = E.R2(0, 6.283), r = E.R2(0, spread), x = Math.cos(a) * r, z = Math.sin(a) * r, h = hgt * E.R2(.6, 1.2), w = .025, lean = E.R2(-.4, .4), la = E.R2(0, 6.283);
      const tx = x + Math.cos(la) * lean * h * .5, tz = z + Math.sin(la) * lean * h * .5;
      pos.push(x - w, 0, z, x + w, 0, z, tx, h, tz, x, 0, z - w, x, 0, z + w, tx, h, tz); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
  }

  function setup(E) {
    T = E.THREE;
    const g = E.group('beach');
    // sky with drifting fbm clouds; "storm" rolls in as time passes
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { dusk: { value: 0 }, storm: { value: 0 }, time: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float dusk,storm,time;varying vec3 p;
        float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
        float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        float fb(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(q);q*=2.03;a*=.5;}return s;}
        void main(){vec3 d=normalize(p);float k=smoothstep(-.02,.5,d.y);
          vec3 day=mix(vec3(.86,.9,.92),vec3(.25,.52,.84),k);
          vec3 dk=mix(vec3(.66,.55,.5),vec3(.2,.26,.38),k);
          vec3 c=mix(day,dk,dusk);
          vec2 uv=d.xz/(d.y+.12)*1.5+vec2(time*.015,0.);
          float cl=smoothstep(.5-storm*.22,.85-storm*.2,fb(uv));
          vec3 cc=mix(mix(vec3(1.,1.,1.),vec3(.95,.78,.66),dusk),vec3(.36,.38,.44),storm);
          c=mix(c,cc,cl*smoothstep(-.02,.12,d.y)*(.8+storm*.15));
          c=mix(c,vec3(.33,.36,.42)*(1.-dusk*.3),storm*.35*k);
          gl_FragColor=vec4(c,1.);}` });
    g.add(new T.Mesh(new T.SphereGeometry(1800, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xc9d6de, 80, 620);
    S.hemi = new T.HemisphereLight(0xeef6ff, 0x6a5a44, .58); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xfff3dc, .9); S.sun.position.set(-18, 26, -14); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 140 }); S.sun.shadow.camera.updateProjectionMatrix();
    g.add(S.sun); g.add(S.sun.target);
    S.rim = new T.DirectionalLight(0xbfd6ff, .22); S.rim.position.set(20, 18, 30); g.add(S.rim);

    // ---- beach sand ----
    const sg = new T.PlaneGeometry(320, 100, 260, 110); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, 62);
    { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, SH(E, p.getX(i), p.getZ(i))); sg.computeVertexNormals(); }
    vcolor(sg, (x, y, z) => { const v = E.fbm3(x * .08, z * .08, 5.5, 3) * .06, w = E.fbm3(x * .7, z * .7, 8, 2) * .03;
      const wet = E.ss(SHORE + 5, SHORE + 1, z + v * 6), dune = E.ss(50, 62, z);
      let c = [.74 + v + w, .66 + v + w, .5 + v + w];
      c = c.map((q, j) => E.lp(q, [.6, .52, .4][j], wet));
      const wrack = E.ss(.04, .0, Math.abs(z - (SHORE + 4.2) - E.fbm3(x * .05, 3, 1, 2) * 2)) * .6; // line of washed-up seaweed
      c = c.map((q, j) => E.lp(q, [.35, .32, .2][j], wrack));
      return c.map((q, j) => E.lp(q, [.8, .74, .58][j], dune * .5)); });
    const sandTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { c.fillStyle = E.rnd() < .5 ? `rgba(110,90,60,${E.rnd() * .2})` : `rgba(255,252,240,${E.rnd() * .4})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1 + E.rnd() * 1.6, 1 + E.rnd() * 1.6); }
      for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(90,70,50,${.06 + E.rnd() * .08})`; c.beginPath(); c.ellipse(E.rnd() * w, E.rnd() * h, 4 + E.rnd() * 5, 2 + E.rnd() * 2, E.rnd() * 3, 0, 6.283); c.fill(); } });
    sandTex.wrapS = sandTex.wrapT = T.RepeatWrapping; sandTex.repeat.set(90, 30);
    S.sand = new T.Mesh(sg, new T.MeshStandardMaterial({ vertexColors: true, map: sandTex, roughness: .9 })); S.sand.receiveShadow = true; g.add(S.sand);

    // footprints in the wet sand leading into the surf
    const fpG = new T.SphereGeometry(1, 10, 6), fpM = E.std(0x6d5a42, { roughness: .5 });
    for (let i = 0; i < 24; i++) { const z = SHORE + 1.2 + i * .65, x = 1.5 + Math.sin(i * .4) * .5 + (i % 2 ? .14 : -.14); const m = E.mesh(fpG, fpM, g, x, SH(E, x, z) - .015, z); m.scale.set(.075, .02, .14); m.castShadow = false; }

    // dune grass tufts and a weathered fence on the dunes
    const grassM = new T.MeshStandardMaterial({ color: 0x8a9a54, roughness: .8, side: T.DoubleSide }), grassD = new T.MeshStandardMaterial({ color: 0x6b7a3c, roughness: .85, side: T.DoubleSide });
    const tufts = [bladesGeo(E, 26, .35, .9), bladesGeo(E, 18, .25, .7), bladesGeo(E, 34, .45, 1.1)];
    for (let i = 0; i < 420; i++) { const x = E.R2(-150, 150), z = E.R2(52, 100), m = E.mesh(tufts[i % 3], i % 2 ? grassM : grassD, g, x, SH(E, x, z) - .05, z); m.rotation.y = E.R2(0, 6); m.castShadow = false; }
    const fenceTex = E.canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#9b8b72'; c.fillRect(0, 0, w, h); for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(50,40,30,${E.rnd() * .4})`; c.fillRect(E.rnd() * w, 0, 1 + E.rnd() * 2, h); } });
    const fenceM = new T.MeshStandardMaterial({ map: fenceTex, roughness: .9 });
    for (let x = -120; x < 120; x += .55) { const z = 50 + Math.sin(x * .05) * 2, hh = 1.1 + Math.sin(x * 7.1) * .12; const m = E.mesh(new T.BoxGeometry(.09, hh, .03), fenceM, g, x, SH(E, x, z) + hh / 2 - .2, z); m.rotation.z = Math.sin(x * 3.3) * .08; m.castShadow = false; }
    [.35, .8].forEach(y => { const m = E.mesh(new T.CylinderGeometry(.012, .012, 240, 4), E.std(0x5c5348), g, 0, SH(E, 0, 50) + y - .2, 50); m.rotation.z = Math.PI / 2; m.castShadow = false; });

    // distant hotels and condos behind the dunes
    const winTex = (base, lit) => E.canvasTex(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (let y = 14; y < h - 10; y += 26) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, y + 18, w, 3); // balconies
        for (let x = 10; x < w - 10; x += 22) { c.fillStyle = E.rnd() < lit ? '#f6e3b0' : (E.rnd() < .5 ? '#3d5468' : '#56708a'); c.fillRect(x, y, 14, 16); } } });
    const towerMats = [winTex('#e8e0d2', .05), winTex('#d4dce2', .05), winTex('#efe6d8', .05), winTex('#c9b9a4', .05)].map(t => new T.MeshStandardMaterial({ map: t, roughness: .7 }));
    for (let i = 0; i < 16; i++) { const x = -260 + i * 34 + E.R2(-8, 8), z = E.R2(150, 210), hh = E.R2(18, 60), w = E.R2(14, 24), d = E.R2(10, 16);
      const b = new T.Group(); b.position.set(x, 0, z); g.add(b);
      E.mesh(new T.BoxGeometry(w, hh, d), towerMats[i % 4], b, 0, hh / 2, 0).castShadow = false;
      E.mesh(new T.BoxGeometry(w * .5, 2.4, d * .5), E.std(0xb8b2a6), b, w * .1, hh + 1.2, 0).castShadow = false; // rooftop plant room
      E.mesh(new T.CylinderGeometry(.12, .12, 5, 6), E.std(0x777777), b, -w * .3, hh + 2.5, 0); }

    // ---- lifeguard tower (hero prop) ----
    const lg = new T.Group(); lg.position.set(-8.5, SH(E, -8.5, 31), 31); lg.rotation.y = .15; g.add(lg); S.tower = lg;
    const woodTex = E.canvasTex(128, 512, (c, w, h) => { c.fillStyle = '#c8b28c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(90,70,45,${.15 + E.rnd() * .3})`; c.lineWidth = 1 + E.rnd() * 2; const x = E.rnd() * w; c.beginPath(); c.moveTo(x, 0); for (let y = 0; y < h; y += 20) c.lineTo(x + Math.sin(y * .02 + x) * 3, y); c.stroke(); } });
    const woodM = new T.MeshStandardMaterial({ map: woodTex, roughness: .85 });
    [[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]].forEach(q => E.mesh(new T.RoundedBoxGeometry(.22, 3.2, .22, 2, .03), woodM, lg, q[0], 1.6, q[1]));
    [[-1.4, 0, 1], [1.4, 0, 1]].forEach(q => { [-1, 1].forEach(s => { const b = E.mesh(new T.BoxGeometry(.08, 3.4, .12), woodM, lg, q[0], 1.5, 0); b.rotation.x = s * .72; }); });
    [[0, -1.2], [0, 1.2]].forEach(q => { [-1, 1].forEach(s => { const b = E.mesh(new T.BoxGeometry(.08, 3.6, .12), woodM, lg, 0, 1.5, q[1]); b.rotation.z = s * .68; }); });
    E.mesh(new T.RoundedBoxGeometry(3.6, .16, 3.2, 2, .03), woodM, lg, 0, 3.25, 0);
    const cabTex = E.canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#f2f0ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#d0342c'; c.fillRect(0, h - 70, w, 70);
      c.fillStyle = '#fff'; c.font = '900 54px sans-serif'; c.textAlign = 'center'; c.fillText('LIFEGUARD', w / 2, h - 18);
      for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(i * 64, 0, 3, h - 70); }
      for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(120,100,80,${E.rnd() * .12})`; c.fillRect(E.rnd() * w, E.rnd() * h, 3, 2); } });
    const cab = E.mesh(new T.RoundedBoxGeometry(2.8, 1.9, 2.4, 3, .08), new T.MeshStandardMaterial({ map: cabTex, roughness: .6 }), lg, 0, 4.3, 0);
    E.mesh(new T.RoundedBoxGeometry(2.2, .8, .06, 2, .02), E.std(0x22394c, { roughness: .1, metalness: .5 }), lg, 0, 4.65, -1.22);
    [-1, 1].forEach(s => E.mesh(new T.RoundedBoxGeometry(.06, .8, 1.6, 2, .02), E.std(0x22394c, { roughness: .1, metalness: .5 }), lg, s * 1.42, 4.65, -.1));
    { const rf = E.mesh(new T.RoundedBoxGeometry(3.4, .14, 3, 2, .04), E.std(0xd0342c, { roughness: .6 }), lg, 0, 5.4, 0); rf.rotation.x = -.12; }
    for (let x = -1.7; x <= 1.71; x += .425) E.mesh(new T.CylinderGeometry(.035, .035, .8, 6), woodM, lg, x, 3.7, -1.55);
    E.mesh(new T.RoundedBoxGeometry(3.5, .07, .07, 1, .02), woodM, lg, 0, 4.1, -1.55);
    // ramp with rails
    const ramp = new T.Group(); ramp.position.set(0, 1.6, 3.1); ramp.rotation.x = .72; lg.add(ramp);
    E.mesh(new T.BoxGeometry(1.1, .08, 4.4), woodM, ramp, 0, 0, 0);
    for (let z = -2; z <= 2; z += .4) E.mesh(new T.BoxGeometry(1.1, .05, .06), woodM, ramp, 0, .06, z);
    [-.55, .55].forEach(x => { E.mesh(new T.BoxGeometry(.06, .06, 4.4), woodM, ramp, x, .8, 0); for (let z = -2; z <= 2.01; z += 1) E.mesh(new T.BoxGeometry(.06, .8, .06), woodM, ramp, x, .4, z); });
    // rescue can hanging on the rail, rescue board leaning on a leg
    const can = new T.Group(); can.position.set(1.2, 3.55, -1.6); lg.add(can);
    { const pts = [[0, 0], [.09, .02], [.12, .1], [.12, .55], [.09, .63], [0, .66]].map(q => new T.Vector2(q[1], q[0])); E.mesh(new T.LatheGeometry(pts, 20), E.std(0xff3b1f, { roughness: .35 }), can, 0, -.65, 0); }
    E.mesh(new T.TorusGeometry(.13, .015, 6, 20), E.std(0x222222), can, 0, -.3, 0).rotation.x = Math.PI / 2;
    const boardTex = E.canvasTex(64, 512, (c, w, h) => { c.fillStyle = '#f3c21a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d0342c'; c.fillRect(w / 2 - 4, 0, 8, h); c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillStyle = '#d0342c'; c.font = '900 34px sans-serif'; c.textAlign = 'center'; c.fillText('RESCUE', 0, -12); c.restore(); });
    { const bg = new T.SphereGeometry(1, 20, 12); bg.scale(.3, 1.6, .05); const b = E.mesh(bg, new T.MeshStandardMaterial({ map: boardTex, roughness: .4 }), lg, -1.9, 1.5, -1.1); b.rotation.set(.1, .3, -.12); }
    // flag pole with a red hazard flag
    S.flags = [];
    function flagPole(x, z, col, hh) { const fp = new T.Group(); fp.position.set(x, SH(E, x, z), z); g.add(fp);
      E.mesh(new T.CylinderGeometry(.04, .05, hh, 8), E.std(0xdddddd, { metalness: .6, roughness: .3 }), fp, 0, hh / 2, 0);
      E.mesh(new T.SphereGeometry(.07, 10, 8), E.std(0xc9a227, { metalness: .7, roughness: .3 }), fp, 0, hh + .05, 0);
      const fg = new T.PlaneGeometry(1.3, .8, 16, 4); fg.translate(.65, 0, 0); const f = E.mesh(fg, new T.MeshStandardMaterial({ color: col, roughness: .7, side: T.DoubleSide }), fp, 0, hh - .45, 0);
      S.flags.push({ f, base: fg.attributes.position.array.slice() }); return fp; }
    flagPole(-5.5, 29, 0xd8261c, 6); flagPole(-11.5, 29.5, 0xd8261c, 6.4);
    // rip current warning sign
    const signTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#f7f4ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#d0342c'; c.fillRect(0, 0, w, 120); c.fillStyle = '#fff'; c.font = '900 86px sans-serif'; c.textAlign = 'center'; c.fillText('DANGER', w / 2, 92);
      c.fillStyle = '#1b1b1b'; c.font = '900 60px sans-serif'; c.fillText('RIP', w / 2, 190); c.fillText('CURRENTS', w / 2, 252);
      c.strokeStyle = '#1e6fb5'; c.lineWidth = 10; c.beginPath(); for (let x = 60; x < w - 60; x += 4) c.lineTo(x, 320 + Math.sin(x * .05) * 12); c.stroke();
      c.fillStyle = '#1e6fb5'; c.beginPath(); c.moveTo(w / 2 - 26, 360); c.lineTo(w / 2 + 26, 360); c.lineTo(w / 2, 300); c.fill(); c.fillRect(w / 2 - 8, 360, 16, 40);
      c.fillStyle = '#1b1b1b'; c.font = '700 34px sans-serif'; c.fillText('Swim parallel to shore', w / 2, 450);
      for (let i = 0; i < 1200; i++) { c.fillStyle = `rgba(120,100,70,${E.rnd() * .15})`; c.fillRect(E.rnd() * w, E.rnd() * h, 2 + E.rnd() * 3, 1 + E.rnd() * 2); } c.strokeStyle = '#1b1b1b'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); });
    const sign = new T.Group(); sign.position.set(5.2, SH(E, 5.2, 27), 27); sign.rotation.y = -.35; g.add(sign); S.sign = sign;
    E.mesh(new T.CylinderGeometry(.06, .07, 2.8, 8), E.std(0x9aa0a6, { metalness: .7, roughness: .35 }), sign, 0, 1.3, -.05);
    E.mesh(new T.RoundedBoxGeometry(1.4, 1.4, .05, 2, .015), new T.MeshStandardMaterial({ map: signTex, roughness: .55 }), sign, 0, 2.2, 0);
    [[-.55, 2.75], [.55, 2.75], [-.55, 1.65], [.55, 1.65]].forEach(q => E.mesh(new T.CylinderGeometry(.02, .02, .03, 8), E.std(0x9aa0a6, { metalness: .8 }), sign, q[0], q[1], .035).rotation.x = Math.PI / 2);

    // umbrellas, towels and coolers
    const stripe = (a, b) => E.canvasTex(512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * w / 16, 0, w / 16, h); } for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(0,0,0,${E.rnd() * .06})`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 2); } });
    const umbCols = [['#e84a3c', '#f6f1e4'], ['#2a7bd1', '#f6f1e4'], ['#f2b31e', '#2a9d8f'], ['#7b4bb3', '#f6f1e4'], ['#2a9d8f', '#f6f1e4']];
    const umbG = new T.LatheGeometry([[0, 1], [.25, .97], [.7, .85], [1.1, .68], [1.15, .62]].map(q => new T.Vector2(q[0], q[1] * .55)), 16);
    [[-2, 36], [3.6, 38.5], [9, 35], [14, 39], [-14, 37], [-19, 35.5], [20, 36.5], [-26, 38], [27, 34.5]].forEach((q, i) => {
      const u = new T.Group(); u.position.set(q[0], SH(E, q[0], q[1]), q[1]); u.rotation.set(E.R2(-.1, .1), E.R2(0, 6), E.R2(-.12, .12)); g.add(u);
      const cc = umbCols[i % umbCols.length], m = new T.MeshStandardMaterial({ map: stripe(cc[0], cc[1]), roughness: .7, side: T.DoubleSide });
      const top = E.mesh(umbG, m, u, 0, 2.05, 0); top.scale.set(1.25, 1, 1.25);
      E.mesh(new T.CylinderGeometry(.03, .03, 2.6, 8), E.std(0xe8e8e8, { metalness: .5, roughness: .3 }), u, 0, 1.3, 0);
      E.mesh(new T.SphereGeometry(.05, 8, 6), E.std(0xf0f0f0), u, 0, 2.62, 0);
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, r = E.mesh(new T.CylinderGeometry(.008, .008, 1.4, 4), E.std(0xcccccc), u, Math.cos(a) * .7, 2.17, Math.sin(a) * .7); r.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); }
      // towel + cooler beside it
      const tw = E.mesh(new T.PlaneGeometry(.9, 1.8, 6, 10), new T.MeshStandardMaterial({ map: stripe(cc[1], cc[0]), roughness: .9 }), g, q[0] + 1, SH(E, q[0] + 1, q[1] + .6) + .02, q[1] + .6); tw.rotation.set(-Math.PI / 2, 0, E.R2(-.3, .3)); tw.castShadow = false;
      if (i % 2 === 0) { const co = new T.Group(); co.position.set(q[0] - .9, SH(E, q[0] - .9, q[1] - .4), q[1] - .4); co.rotation.y = E.R2(0, 3); g.add(co);
        E.mesh(new T.RoundedBoxGeometry(.7, .42, .45, 2, .05), E.std(i % 4 ? 0x2a7bd1 : 0xe84a3c, { roughness: .4 }), co, 0, .22, 0);
        E.mesh(new T.RoundedBoxGeometry(.74, .1, .49, 2, .04), E.std(0xf4f4f4, { roughness: .4 }), co, 0, .47, 0);
        E.mesh(new T.TorusGeometry(.14, .02, 6, 16, Math.PI), E.std(0x333333), co, 0, .52, 0); }
    });
    // a few beachgoers watching
    S.crowd = [];
    [[1.5, 26, 0xf2c14e, 0x3b5b8c, 0x2b1a10], [-3.2, 27.5, 0x2a9d8f, 0x22303e, 0x7a4b28], [10.5, 31, 0xe76f51, 0x2b2f3a, 0x1c1c1c]].forEach((q, i) => {
      const p = E.person({ shirt: q[2], pants: q[3], hair: q[4], skin: [0xe0a77d, 0x8d5a3b, 0xc68863][i], hairStyle: i === 1 ? 'long' : 'short' });
      p.root.position.set(q[0], SH(E, q[0], q[1]), q[1]); p.root.rotation.y = Math.PI + E.R2(-.3, .3); g.add(p.root); S.crowd.push(p); });

    // ---- the sea ----
    const wg = new T.PlaneGeometry(150, 170, 190, 210); wg.rotateX(-Math.PI / 2); wg.translate(0, 0, -62);
    S.waterBase = wg.attributes.position.array.slice();
    wg.setAttribute('color', new T.BufferAttribute(new Float32Array(wg.attributes.position.count * 3), 3));
    S.wNoise = new Float32Array(wg.attributes.position.count); for (let i = 0; i < S.wNoise.length; i++) S.wNoise[i] = E.fbm3(S.waterBase[i * 3] * .12, S.waterBase[i * 3 + 2] * .12, 3.3, 3);
    const envTex = E.canvasTex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4f86c6'); gr.addColorStop(.46, '#cfe0ea'); gr.addColorStop(.5, '#b9c6c4'); gr.addColorStop(1, '#203038'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 50; i++) { c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(E.rnd() * w, 8 + E.rnd() * 44, 20 + E.rnd() * 30, 4 + E.rnd() * 5, 0, 0, 6.283); c.fill(); } });
    envTex.mapping = T.EquirectangularReflectionMapping;
    S.water = new T.Mesh(wg, new T.MeshStandardMaterial({ vertexColors: true, roughness: .48, metalness: .08, envMap: envTex, envMapIntensity: .6 })); S.water.receiveShadow = true; g.add(S.water);
    S.sea = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.MeshStandardMaterial({ color: 0x1d5566, roughness: .2, metalness: .15, envMap: envTex, envMapIntensity: .7 })); S.sea.rotation.x = -Math.PI / 2; S.sea.position.y = -.7; g.add(S.sea);

    // swim-zone marker buoy with a rope line (bobs on the waves)
    S.buoys = [];
    const buoyTex = E.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ff6a13'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(0, h * .42, w, h * .16); for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(80,30,0,${E.rnd() * .15})`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 3); } });
    const bM = new T.MeshStandardMaterial({ map: buoyTex, roughness: .4 });
    const bG = new T.LatheGeometry([[0, -.35], [.3, -.3], [.42, -.1], [.42, .25], [.3, .5], [.08, .62], [0, .63]].map(q => new T.Vector2(q[0], q[1])), 24);
    [[12, -14], [14, -34], [16, -54], [-14, -20], [-16, -42]].forEach(q => { const b = new T.Group(); g.add(b);
      E.mesh(bG, bM, b, 0, 0, 0); E.mesh(new T.TorusGeometry(.12, .03, 8, 16), E.std(0x333333, { metalness: .6 }), b, 0, .68, 0);
      E.mesh(new T.TorusGeometry(.43, .04, 8, 30), E.std(0x222222), b, 0, -.05, 0).rotation.x = Math.PI / 2;
      S.buoys.push({ b, x: q[0], z: q[1] }); });
    // distant sailboat on the horizon
    const sb = new T.Group(); sb.position.set(-60, 0, -260); g.add(sb); S.sail = sb;
    { const hg = new T.LatheGeometry([[0, 0], [.6, .3], [1, .9], [1.05, 1]].map(q => new T.Vector2(q[0], q[1])), 16); hg.scale(1, 1.2, 4); E.mesh(hg, E.std(0xf2f2f2), sb, 0, -.6, 0); }
    E.mesh(new T.CylinderGeometry(.08, .08, 9, 6), E.std(0x888888), sb, 0, 5, 0);
    { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0, 8); s.lineTo(3.2, .4); s.closePath(); E.mesh(new T.ShapeGeometry(s), new T.MeshStandardMaterial({ color: 0xfafafa, side: T.DoubleSide }), sb, .1, 1, 0).rotation.y = Math.PI / 2;
      const j = new T.Shape(); j.moveTo(0, 0); j.lineTo(0, 7); j.lineTo(-2.6, .2); j.closePath(); E.mesh(new T.ShapeGeometry(j), new T.MeshStandardMaterial({ color: 0xe84a3c, side: T.DoubleSide }), sb, .1, 1, .3).rotation.y = Math.PI / 2; }

    // gulls
    const wingShape = new T.Shape(); wingShape.moveTo(0, 0); wingShape.bezierCurveTo(.3, .12, .8, .1, 1.1, -.05); wingShape.lineTo(.9, -.12); wingShape.bezierCurveTo(.6, -.1, .3, -.14, 0, -.2); wingShape.closePath();
    const wingG = new T.ShapeGeometry(wingShape, 12); wingG.rotateX(-Math.PI / 2);
    const wingM = new T.MeshStandardMaterial({ color: 0xc9ced4, side: T.DoubleSide, roughness: .7 }), whiteM = E.std(0xf4f4f2), beakM = E.std(0xf0b020);
    const bodyG = new T.LatheGeometry([[0, 0], [.05, .06], [.18, .085], [.32, .07], [.45, .03], [.5, 0]].map(q => new T.Vector2(q[1], q[0])), 14); bodyG.rotateX(Math.PI / 2); bodyG.translate(0, 0, -.25);
    S.gulls = [];
    for (let i = 0; i < 6; i++) { const b = new T.Group(); g.add(b); b.scale.setScalar(1.3);
      E.mesh(bodyG, whiteM, b); E.mesh(new T.SphereGeometry(.07, 12, 10), whiteM, b, 0, .03, .27); E.mesh(new T.ConeGeometry(.018, .09, 6), beakM, b, 0, .02, .37).rotation.x = Math.PI / 2;
      const wl = new T.Group(), wr = new T.Group(); b.add(wl); b.add(wr); E.mesh(wingG, wingM, wl, 0, 0, .05); E.mesh(wingG, wingM, wr, 0, 0, .05).scale.x = -1;
      S.gulls.push({ b, wl, wr, ph: i * 1.7, r: E.R2(10, 22), h: E.R2(6, 11), c: [E.R2(-12, 12), E.R2(-10, 14)], sp: E.R2(.15, .25) * (i % 2 ? 1 : -1) }); }

    // the swimmer: rash guard + board shorts, wet hair
    S.p = E.person({ shirt: 0x1fa3a8, pants: 0xf08a24, hair: 0x2b1a10, skin: 0xd9a27c, shoes: 0xd9a27c });
    g.add(S.p.root);
    S.foam = E.particles(500, { color: 0xf4fbff, size: .07, opacity: .6 }); g.add(S.foam.pts);      // foam streaks pulled seaward in the rip
    S.splash = E.particles(240, { color: 0xeef8ff, size: .07, opacity: .85 }); g.add(S.splash.pts);
    S.spray = E.particles(300, { color: 0xffffff, size: .06, opacity: .45 }); g.add(S.spray.pts);        // spray from breaking crests
  }

  /* ---------- per-frame ---------- */
  const B = i => TL.beats[i];
  // where the swimmer is (z) at time t: keyframes at each beat start
  const ZK = [12.5, 11.5, 6, -6, -22, -25, -42, -52];
  function pz(E, t) { const bs = TL.beats; for (let i = 0; i < bs.length; i++) if (t < bs[i].t1) { const u = E.cl((t - bs[i].t0) / (bs[i].t1 - bs[i].t0), 0, 1); return E.lp(ZK[i], ZK[i + 1], i === 0 ? E.ss(.55, 1, u) : u); } return ZK[ZK.length - 1]; }
  const px = (E, z) => ripX(z);
  function world(E, mood) { // mood 0 bright midday .. 1 grey, windy late
    E.only('beach'); const t = E.t;
    S.sky.uniforms.time.value = t; S.sky.uniforms.storm.value = mood * .75; S.sky.uniforms.dusk.value = mood * .35;
    E.scene.fog.color.copy(new T.Color(0xc9d6de).lerp(new T.Color(0x7d8894), mood)); E.scene.fog.far = 620 - mood * 260;
    S.hemi.intensity = .58 - mood * .12; S.sun.intensity = .92 - mood * .4; S.sun.color.copy(new T.Color(0xfff3dc).lerp(new T.Color(0xc8d0e0), mood));
    E.tint = [1 - mood * .07, 1 - mood * .03, 1 + mood * .05];
    // water surface + colour
    const a = S.water.geometry.attributes.position, col = S.water.geometry.attributes.color, b = S.waterBase;
    const deep = [.03, .19, .27], mid = [.06, .33, .4], shal = [.18, .52, .52], murk = [.36, .37, .27];
    for (let i = 0; i < a.count; i++) { const x = b[i * 3], z = b[i * 3 + 2], y = W(E, x, z, t) + S.wNoise[i] * .06; a.array[i * 3 + 1] = y;
      const rip = ripK(E, x, z), sh = E.ss(-30, SHORE, z), n = S.wNoise[i];
      let r = E.lp(E.lp(deep[0], mid[0], E.ss(-90, -20, z)), shal[0], sh * sh), gg = E.lp(E.lp(deep[1], mid[1], E.ss(-90, -20, z)), shal[1], sh * sh), bb = E.lp(E.lp(deep[2], mid[2], E.ss(-90, -20, z)), shal[2], sh * sh);
      const mk = rip * (.55 + n * .6) * E.ss(-70, 0, z); r = E.lp(r, murk[0], mk); gg = E.lp(gg, murk[1], mk); bb = E.lp(bb, murk[2], mk);
      const ph = Math.sin(.36 * z - 1.7 * t + .06 * x), brk = E.ss(-6, 2, z) * E.ss(SHORE, 13, z) * (1 - rip);
      let foam = E.ss(.72, .98, ph) * brk * (.65 + n * 1.2) + E.ss(SHORE - 2.2, SHORE - .3, z) * (.6 + .4 * Math.sin(x * .7 + t * 1.3 + n * 8));
      foam += E.ss(.25, .45, n + Math.sin(x * 2.1 + z * .4 + t) * .15) * E.ss(SHORE - 6, SHORE - 2, z) * .5; // lacy foam on the inner surf
      foam = E.cl(foam, 0, 1) * (1 - mood * .2);
      col.array[i * 3] = E.lp(r, .93, foam); col.array[i * 3 + 1] = E.lp(gg, .96, foam); col.array[i * 3 + 2] = E.lp(bb, .96, foam); }
    a.needsUpdate = true; col.needsUpdate = true; S.water.geometry.computeVertexNormals();
    S.sea.material.color.copy(new T.Color(0x1d5566).lerp(new T.Color(0x2b4550), mood));
    // foam streaks carried seaward through the rip, spray off the crests
    S.foam.set(s => { const life = 9, ph = (t / life + s[0]) % 1, z = SHORE - 1 - ph * 75, x = ripX(z) + (s[1] - .5) * 7 * (1 - ph * .3) + Math.sin(t * .8 + s[2] * 9) * .4;
      return [x, W(E, x, z, t) + .05, z + (s[3] - .5) * 1.5]; });
    S.foam.pts.material.opacity = .5;
    S.spray.set(s => { const z0 = -4 + s[0] * 18, x0 = (s[1] - .5) * 120; const ph = (t * .9 + s[2]) % 1;
      const ok = Math.abs(x0 - ripX(z0)) > 6 ? 1 : 0; return [x0, ok ? (W(E, x0, z0, t) + .1 + Math.sin(ph * 3.14) * (.4 + s[3] * .5)) : -50, z0 + ph * 1.5]; });
    S.flags.forEach((o, k) => { const p = o.f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = o.base[i * 3]; p.array[i * 3 + 2] = Math.sin(x * 4 - t * 9 + k) * .12 * x; } p.needsUpdate = true; o.f.geometry.computeVertexNormals(); });
    S.buoys.forEach((o, k) => { o.b.position.set(o.x, W(E, o.x, o.z, t) - .05, o.z); o.b.rotation.set(Math.sin(t * 1.3 + k) * .12, 0, Math.cos(t * 1.1 + k) * .12); });
    S.sail.position.y = Math.sin(t * .6) * .2;
    S.gulls.forEach(o => { const an = t * o.sp + o.ph; o.b.position.set(o.c[0] + Math.cos(an) * o.r, o.h + Math.sin(t * .7 + o.ph) * .6, o.c[1] + Math.sin(an) * o.r); o.b.rotation.set(0, -an + (o.sp > 0 ? 0 : Math.PI), (o.sp > 0 ? 1 : -1) * .3);
      const f = Math.sin(t * 7 + o.ph) * .55; o.wl.rotation.z = f; o.wr.rotation.z = -f; });
    S.crowd.forEach((p, i) => { if (i === 0 && E.beat >= 2) { p.pose('wave', t + i); p.face('scared', t); } else { p.pose('stand', t + i * 2); p.face(E.beat >= 2 ? 'scared' : 'calm', t); } });
  }
  // swimmer in the water. sink: extra depth (tired). facing: rotation y (0 faces +z = the beach)
  function swimmer(E, pose, face, facing, sink, k) {
    const t = E.t, z = pz(E, t), x = px(E, z), y = W(E, x, z, t);
    S.p.root.position.set(x, y - 1.12 - (sink || 0), z); S.p.root.rotation.set(0, facing, 0);
    if (pose) S.p.pose(pose, t, k == null ? 1 : k); if (face) S.p.face(face, t);
    return new T.Vector3(x, y, z);
  }
  function splash(E, k) { const c = S.p.root.position, t = E.t; S.splash.pts.visible = k > 0;
    S.splash.set(s => { const per = .7, ph = ((t + s[0] * per) % per) / per, a = s[1] * 6.283, v = .3 + s[2] * .6;
      return [c.x + Math.cos(a) * (.3 + v * ph), c.y + 1.12 + Math.max(0, (1.3 + s[3]) * ph - 2.6 * ph * ph) * k, c.z + Math.sin(a) * (.3 + v * ph)]; }); }
  function blend(E, from, to, bi, dur, face, k) { const w = E.ss(0, dur || 1.4, E.t - B(bi).t0); S.p.mix([[from, 1 - w], [to, w]], E.t, k == null ? 1 : k); if (face) S.p.face(face, E.t); }
  const cam = (E, off0, off1, tgt0, tgt1, u, c) => { E.move([c.x + off0[0], off0[1], c.z + off0[2]], [c.x + off1[0], off1[1], c.z + off1[2]], [c.x + tgt0[0], tgt0[1], c.z + tgt0[2]], [c.x + tgt1[0], tgt1[1], c.z + tgt1[2]], E.ease(u), 50); };

  const beats = [
    [ // hook: wading out in the surf on a sunny day
      (E, u, s) => { world(E, 0); const t = E.t, z = pz(E, t), x = 1.5, fl = SH(E, x, z); S.p.root.position.set(x + .2, Math.max(fl, W(E, x, z, t) - 1.0), z); S.p.root.rotation.set(0, Math.PI, 0); S.p.pose('walk', t * .5, .5); S.p.face('happy', t); splash(E, .3);
        cam(E, [3.6, 1.7, -4.4], [3.1, 1.6, -3.9], [-.3, 0.40, 0], [-.3, 0.45, 0], u, S.p.root.position); },
      (E, u, s) => { world(E, .02); const k = E.ss(0, 1.2, s); const c = swimmer(E, null, s > .6 ? 'shock' : 'calm', Math.PI - k * 2.6, 0); S.p.mix([['stand', 1 - k], ['panic', k]], E.t); splash(E, .4 + k * .6);
        cam(E, [-2.6, 1.6, 3.2], [-2.3, 1.5, 2.9], [0, 0.05, -.5], [0, 0.05, -.5], u, c); }
    ],
    [ // instantly: grabbed by the rip
      (E, u, s) => { world(E, .04); const c = swimmer(E, 'panic', 'shock', .3, 0); splash(E, 1);
        cam(E, [2.6, 1.3, 2.4], [2.3, 1.2, 2.1], [0, 0.12, 0], [0, 0.12, 0], u, c); },
      (E, u, s) => { world(E, .05); const c = swimmer(E, 'panic', 'scared', .3, 0); splash(E, 1);
        cam(E, [3.6, 4.2, 4.6], [3.2, 4, 4], [0, .2, -1.5], [0, .2, -2], u, c); }
    ],
    [ // 10 seconds: 80 feet out
      (E, u, s) => { world(E, .1); const c = swimmer(E, 'panic', 'scared', .1, 0); splash(E, .9);
        cam(E, [-2.6, 1.2, -2.6], [-2.2, 1.1, -2.3], [0, 0.12, 0], [0, 0.12, 0], u, c); },
      (E, u, s) => { world(E, .12); const c = swimmer(E, 'panic', 'scared', .2, 0); splash(E, .9);
        const a = 1 + u * .7; E.look(c.x + Math.cos(a) * 3.4, 1.4, c.z + Math.sin(a) * 3.4, c.x, .12, c.z - .5, 50); }
    ],
    [ // 30 seconds: faster than an Olympic swimmer, 240 feet out
      (E, u, s) => { world(E, .18); const c = swimmer(E, 'panic', 'scared', .2, 0); splash(E, .8);
        cam(E, [3, 6, -7], [3.5, 8, -9.5], [0, -.5, 2.5], [0, -.5, 3.5], u, c); },
      (E, u, s) => { world(E, .2); const c = swimmer(E, 'tread', 'scared', 3.1, 0); splash(E, .5);
        cam(E, [.6, 1.3, -3.2], [.4, 1.25, -2.8], [0, 0.12, 0], [0, 0.12, 0], u, c); },
      (E, u, s) => { world(E, .22); const c = swimmer(E, 'tread', 'scared', 3.1, 0); splash(E, .5);
        cam(E, [-3.2, 1.8, 1.4], [-2.8, 1.7, 1.8], [0, 0.12, -1], [0, 0.12, -1], u, c); }
    ],
    [ // 45 seconds: not pulled under, but swimming for shore goes nowhere
      (E, u, s) => { world(E, .28); const c = swimmer(E, null, 'pain', 0, 0); S.p.pose('panic', E.t * .8); S.p.spine.rotation.x = .55; S.p.root.rotation.x = .25; S.p.face('pain', E.t); splash(E, 1);
        cam(E, [1.2, 1.4, 3.6], [1, 1.3, 3.3], [0, 0.12, 0], [0, 0.12, 0], u, c); },
      (E, u, s) => { world(E, .3); const c = swimmer(E, null, 'pain', 0, 0); S.p.pose('panic', E.t * .8); S.p.spine.rotation.x = .55; S.p.root.rotation.x = .25; S.p.face('pain', E.t); splash(E, 1);
        cam(E, [-3.6, 1.6, -1], [-3.4, 1.5, -.4], [0, 0.12, 1], [0, 0.12, 1.5], u, c); }
    ],
    [ // 2 minutes: hundreds of yards out, arms and legs heavy
      (E, u, s) => { world(E, .45); const c = swimmer(E, null, 'tired', .4, .05); blend(E, 'panic', 'tread', 5, 1.6, 'tired', .45); splash(E, .3);
        cam(E, [2.4, 1.15, 2.6], [2.1, 1.1, 2.3], [-.2, 0.1, .6], [-.2, 0.1, .6], u, c); },
      (E, u, s) => { world(E, .5); const c = swimmer(E, 'tread', 'tired', 3.3, .08, .35); S.p.tint('pale', .25); splash(E, .2);
        cam(E, [-1, 1.6, -3.6], [-.6, 1.5, -3.3], [0, 0.12, 2], [0, 0.12, 2], u, c); }
    ],
    [ // 3 minutes: exhaustion, the danger
      (E, u, s) => { world(E, .65); const c = swimmer(E, null, 'tired', .6, .12); blend(E, 'tread', 'weak', 6, 1.6, 'tired', .4); S.p.tint('pale', .4); splash(E, .15);
        cam(E, [-2.3, 1.1, 2.5], [-2, 1.05, 2.2], [0, 0.12, 0], [0, 0.12, 0], u, c); },
      (E, u, s) => { world(E, .72); const c = swimmer(E, 'weak', 'sleepy', .6, .16, .5); S.p.tint('pale', .5); splash(E, .1);
        const a = 2.2 - u * .6; E.look(c.x + Math.cos(a) * 3.3, 1.3, c.z + Math.sin(a) * 3.3, c.x, .12, c.z, 50); },
      (E, u, s) => { world(E, .8); const c = swimmer(E, 'weak', 'sleepy', .6, .18, .4); S.p.tint('pale', .55); splash(E, .05);
        cam(E, [-2.5, 2.2, -3], [-6, 13, -14], [0, 0.12, 0], [0, 0, 8], u, c); }
    ]
  ];
  return { setup, beats };
})();
