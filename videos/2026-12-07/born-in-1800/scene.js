/* What if you were born in the year 1800? (age clock, Max's whole life) */
const SCENE = (() => {
  let T, S = {};

  /* ---------- texture helpers ---------- */
  function stoneTex(E) {
    return E.canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#9a9086'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 42) {
        const off = (y / 42) % 2 ? 26 : 0;
        for (let x = -40; x < w; x += 70) {
          const sh = 8 + Math.random() * 18;
          c.fillStyle = `rgb(${150 + sh},${140 + sh},${128 + sh})`;
          c.fillRect(x + off + 3, y + 3, 64, 36);
          c.fillStyle = 'rgba(70,62,54,.35)'; c.fillRect(x + off + 3, y + 35, 64, 4);
        }
      }
      for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(60,52,44,${Math.random() * .18})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    });
  }
  function thatchTex(E) {
    return E.canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#8a6c3c'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5000; i++) {
        const x = Math.random() * w, y = Math.random() * h, l = 14 + Math.random() * 26;
        c.strokeStyle = `rgba(${120 + Math.random() * 90},${92 + Math.random() * 70},${42 + Math.random() * 40},.55)`;
        c.lineWidth = 1 + Math.random() * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (Math.random() - .5) * 6, y + l); c.stroke();
      }
      for (let y = 0; y < h; y += 96) { c.fillStyle = 'rgba(50,38,20,.25)'; c.fillRect(0, y, w, 7); }
    });
  }
  function brickTex(E) {
    return E.canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#6d3f33'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 22) {
        const off = (y / 22) % 2 ? 24 : 0;
        for (let x = -48; x < w; x += 48) {
          const sh = Math.random() * 26;
          c.fillStyle = `rgb(${118 + sh},${64 + sh * .6},${50 + sh * .5})`; c.fillRect(x + off + 2, y + 2, 44, 18);
        }
      }
      for (let i = 0; i < 1800; i++) { c.fillStyle = `rgba(30,18,12,${Math.random() * .22})`; c.fillRect(Math.random() * w, Math.random() * h, 4, 3); }
    });
  }
  function woodTex(E, base) {
    return E.canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = base || '#6b4e30'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) {
        c.strokeStyle = `rgba(${40 + Math.random() * 70},${26 + Math.random() * 50},${12 + Math.random() * 34},.5)`;
        c.lineWidth = 1 + Math.random() * 3; c.beginPath();
        const y = Math.random() * h; c.moveTo(0, y);
        for (let x = 0; x < w; x += 16) c.lineTo(x, y + Math.sin(x * .07 + i) * 3);
        c.stroke();
      }
    });
  }
  function dirtTex(E) {
    return E.canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#5c5a42'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        const g = Math.random();
        c.fillStyle = `rgba(${70 + g * 70},${66 + g * 72},${40 + g * 46},${.25 + Math.random() * .35})`;
        c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 5, 2 + Math.random() * 5);
      }
      for (let i = 0; i < 30; i++) { // worn cart tracks
        c.strokeStyle = 'rgba(48,42,30,.25)'; c.lineWidth = 6 + Math.random() * 10;
        c.beginPath(); c.moveTo(Math.random() * w, 0); c.lineTo(Math.random() * w, h); c.stroke();
      }
    });
  }

  /* ---------- model helpers ---------- */
  function rock(E, parent, x, y, z, s, mat) {
    const g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = 1 + E.fbm3(a * 2.1 + x, b * 2.1, c * 2.1 + z, 4) * .42;
      p.setXYZ(i, a * n, b * n * .72, c * n);
    }
    g.computeVertexNormals();
    const m = E.mesh(g, mat, parent, x, y, z);
    m.scale.set(s * E.R2(.8, 1.25), s * E.R2(.5, .85), s * E.R2(.8, 1.25));
    m.rotation.set(E.R2(0, 3), E.R2(0, 6), E.R2(0, 3));
    return m;
  }
  function tree(E, parent, x, z, s) {
    const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
    const bark = E.std(0x4e3a26, { roughness: .95, map: woodTex(E, '#4a3524') });
    const trunkG = (() => { const pts = []; [[0, .42], [1.4, .3], [3.1, .2], [4.2, .12]].forEach(q => pts.push(new T.Vector2(q[1], q[0]))); return new T.LatheGeometry(pts, 14); })();
    E.mesh(trunkG, bark, g, 0, 0, 0);
    for (let i = 0; i < 4; i++) { // branches
      const a = E.R2(0, 6.283), b = E.mesh(new T.CylinderGeometry(.07, .12, 1.8, 7), bark, g, Math.cos(a) * .5, 3.1 + i * .3, Math.sin(a) * .5);
      b.rotation.set(Math.cos(a) * .7, 0, Math.sin(a) * -.7);
    }
    const leafM = E.std(0x4b6b31, { roughness: .9 });
    const blob = new T.SphereGeometry(1, 48, 32), bp = blob.attributes.position;
    for (let i = 0; i < bp.count; i++) { const a = bp.getX(i), b2 = bp.getY(i), c = bp.getZ(i), n = 1 + E.fbm3(a * 2.6, b2 * 2.6, c * 2.6, 4) * .35 + E.fbm3(a * 9, b2 * 9, c * 9, 2) * .12; bp.setXYZ(i, a * n, b2 * n, c * n); }
    blob.computeVertexNormals();
    S.canopies = S.canopies || [];
    for (let i = 0; i < 7; i++) {
      const a = E.R2(0, 6.283), r = E.R2(0, 1.5);
      const m = E.mesh(blob, leafM, g, Math.cos(a) * r, 4.1 + E.R2(-.5, 1.4), Math.sin(a) * r);
      m.scale.setScalar(E.R2(.9, 1.8)); m.rotation.set(E.R2(0, 3), E.R2(0, 3), E.R2(0, 3));
      S.canopies.push({ m, ph: E.R2(0, 6), b: m.scale.x });
    }
    return g;
  }
  function cottage(E, parent, x, z, ry) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    const stoneM = E.std(0xb3a89c, { roughness: .95, map: stoneTex(E) });
    stoneM.map.repeat.set(2, 1.2); stoneM.map.wrapS = stoneM.map.wrapT = T.RepeatWrapping;
    E.mesh(new T.RoundedBoxGeometry(7.4, 3.5, 5.4, 3, .12), stoneM, g, 0, 1.75, 0);
    // thatched roof: two displaced slabs
    const thM = E.std(0xa7814a, { roughness: 1, map: thatchTex(E) });
    thM.map.repeat.set(3, 2); thM.map.wrapS = thM.map.wrapT = T.RepeatWrapping;
    [-1, 1].forEach(s => {
      const slab = new T.BoxGeometry(7.9, .42, 3.5, 24, 1, 12), p = slab.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + E.fbm3(p.getX(i) * .9, 0, p.getZ(i) * .9, 3) * .14);
      slab.computeVertexNormals();
      const m = E.mesh(slab, thM, g, 0, 4.4, s * 1.42); m.rotation.x = s * .56;
    });
    E.mesh(new T.CylinderGeometry(.18, .18, 8.1, 8), E.std(0x7a5e34, { roughness: 1 }), g, 0, 5.3, 0).rotation.z = Math.PI / 2;
    // chimney with a cap
    const ch = E.mesh(new T.RoundedBoxGeometry(1.1, 3.4, 1.1, 3, .08), E.std(0x8e6a58, { roughness: .95, map: brickTex(E) }), g, 2.5, 4.5, 0);
    E.mesh(new T.RoundedBoxGeometry(1.4, .22, 1.4, 3, .06), E.std(0x7a5c4c, { roughness: .9 }), g, 2.5, 6.25, 0);
    // door + frame
    E.mesh(new T.RoundedBoxGeometry(1.5, 2.4, .2, 3, .06), E.std(0x4a3524, { roughness: .9, map: woodTex(E) }), g, -1.6, 1.2, 2.72);
    E.mesh(new T.TorusGeometry(.07, .022, 8, 16), E.std(0x3a3a3a, { metalness: .6, roughness: .4 }), g, -1.05, 1.25, 2.86);
    // window: frame, mullions and a warm glow
    const wf = new T.Group(); wf.position.set(1.5, 1.9, 2.72); g.add(wf);
    E.mesh(new T.RoundedBoxGeometry(1.7, 1.4, .16, 3, .05), E.std(0x5b452e, { roughness: .9 }), wf, 0, 0, 0);
    S.glow = E.mesh(new T.PlaneGeometry(1.35, 1.05), new T.MeshBasicMaterial({ color: 0xffc15e }), wf, 0, 0, .1);
    [-.33, .33].forEach(q => E.mesh(new T.BoxGeometry(.05, 1.1, .04), E.std(0x3f2f1e), wf, q, 0, .14));
    E.mesh(new T.BoxGeometry(1.4, .05, .04), E.std(0x3f2f1e), wf, 0, 0, .14);
    // step, water butt, a stack of firewood
    E.mesh(new T.RoundedBoxGeometry(2.1, .22, .9, 3, .05), E.std(0x8e867a, { roughness: .95 }), g, -1.6, .11, 3.2);
    const bl = E.std(0x6b4e30, { roughness: .9, map: woodTex(E) });
    const butt = new T.Group(); butt.position.set(3.4, 0, 2.6); g.add(butt);
    E.mesh(new T.CylinderGeometry(.52, .44, 1.1, 18), bl, butt, 0, .55, 0);
    [.2, .85].forEach(y => E.mesh(new T.TorusGeometry(.5, .035, 8, 22), E.std(0x3a3a3a, { metalness: .5, roughness: .5 }), butt, 0, y, 0).rotation.x = Math.PI / 2);
    E.mesh(new T.CylinderGeometry(.47, .47, .04, 18), new T.MeshStandardMaterial({ color: 0x2c3a3e, roughness: .1, metalness: .3 }), butt, 0, 1.06, 0);
    for (let i = 0; i < 14; i++) E.mesh(new T.CylinderGeometry(.09, .09, 1.1, 7), bl, g, -4.2 + (i % 5) * .2, .1 + Math.floor(i / 5) * .19, -1.4 + (i % 3) * .1).rotation.z = Math.PI / 2;
    return g;
  }
  function mill(E, parent, x, z) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = -.5; parent.add(g);
    const bM = E.std(0x8c5a4a, { roughness: .95, map: brickTex(E) }); bM.map.repeat.set(4, 6); bM.map.wrapS = bM.map.wrapT = T.RepeatWrapping;
    E.mesh(new T.RoundedBoxGeometry(14, 17, 9, 3, .2), bM, g, 0, 8.5, 0);
    E.mesh(new T.RoundedBoxGeometry(14.8, .7, 9.8, 3, .14), E.std(0x4a3a36, { roughness: .9 }), g, 0, 17.3, 0);
    S.millWin = [];
    for (let fl = 0; fl < 4; fl++) for (let i = -2; i <= 2; i++) {
      const m = E.mesh(new T.PlaneGeometry(1.5, 2.1), new T.MeshStandardMaterial({ color: 0x20242c, emissive: 0xffb13d, emissiveIntensity: .5, roughness: .3 }), g, i * 2.6, 3 + fl * 4, 4.55);
      S.millWin.push(m);
    }
    const stack = E.mesh(new T.CylinderGeometry(1.1, 1.5, 24, 20), bM, g, 8.4, 12, -1);
    E.mesh(new T.CylinderGeometry(1.35, 1.2, 1, 20), E.std(0x6a463c, { roughness: .9 }), g, 8.4, 24.3, -1);
    S.millTop = new T.Vector3(8.4 + x, 24.8, -1 + z);
    return g;
  }
  function cart(E, parent, x, z, ry) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    const wM = E.std(0x6b4e30, { roughness: .9, map: woodTex(E) });
    E.mesh(new T.RoundedBoxGeometry(2.6, .22, 1.5, 3, .05), wM, g, 0, .85, 0);
    [-.72, .72].forEach(s => E.mesh(new T.RoundedBoxGeometry(2.6, .5, .12, 3, .04), wM, g, 0, 1.12, s));
    E.mesh(new T.RoundedBoxGeometry(.14, .5, 1.5, 3, .04), wM, g, -1.3, 1.12, 0);
    [-1, 1].forEach(s => { // spoked wheels
      const wh = new T.Group(); wh.position.set(.5, .72, s * .88); wh.rotation.y = Math.PI / 2; g.add(wh);
      E.mesh(new T.TorusGeometry(.7, .09, 10, 26), wM, wh, 0, 0, 0);
      E.mesh(new T.CylinderGeometry(.13, .13, .22, 12), wM, wh, 0, 0, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 8; i++) E.mesh(new T.CylinderGeometry(.045, .045, 1.32, 6), wM, wh, 0, 0, 0).rotation.z = i * Math.PI / 8;
    });
    [-1.3, -1.5].forEach((q, i) => E.mesh(new T.CylinderGeometry(.07, .06, 2.2, 8), wM, g, q - 1, .95, i ? .5 : -.5).rotation.z = Math.PI / 2 - .06);
    for (let i = 0; i < 9; i++) E.mesh(new T.SphereGeometry(.26, 10, 8), E.std(0xb79a52, { roughness: 1 }), g, E.R2(-.9, .9), 1.1 + E.R2(0, .3), E.R2(-.5, .5)).scale.set(1, .7, 1);
    return g;
  }

  function setup(E) {
    T = E.THREE; E.cam.setViewOffset(1080, 1920, -170, 0, 1080, 1920); /* subject right of the clock panel */ E0 = E;
    const g = E.group('main');
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(0x5b84b1) }, hor: { value: new T.Color(0xe8d7b6) }, dusk: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 top,hor;uniform float dusk;varying vec3 p;void main(){float k=smoothstep(-.05,.55,normalize(p).y);vec3 c=mix(hor,top,k);c=mix(c,mix(vec3(.42,.2,.14),vec3(.08,.08,.16),k),dusk);gl_FragColor=vec4(c,1.);}' });
    g.add(new T.Mesh(new T.SphereGeometry(900, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xcfd3c4, 30, 300);
    S.hemi = new T.HemisphereLight(0xe4edf6, 0x5a5040, .78); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xffeccb, 1.05); S.sun.position.set(-26, 26, 20); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(S.sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 140 }); S.sun.shadow.camera.updateProjectionMatrix();
    g.add(S.sun); g.add(S.sun.target);
    // soft fill from the camera side, so Max's face always reads
    S.fill = new T.DirectionalLight(0xffeedd, .55); S.fill.position.set(0, 3, 6); g.add(S.fill); g.add(S.fill.target);

    // ground: gently rolling, with a worn yard
    const gg = new T.PlaneGeometry(400, 400, 150, 150); gg.rotateX(-Math.PI / 2);
    const gp = gg.attributes.position;
    for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i), d = Math.hypot(x, z);
      gp.setY(i, E.fbm3(x * .02, 0, z * .02, 4) * 3.4 * Math.min(1, d / 16) + E.fbm3(x * .3, 1, z * .3, 3) * .07); }
    gg.computeVertexNormals();
    const dt = dirtTex(E); dt.wrapS = dt.wrapT = T.RepeatWrapping; dt.repeat.set(40, 40);
    S.ground = E.mesh(gg, E.std(0xc4c096, { roughness: .95, map: dt }), g, 0, 0, 0);

    const stoneM = E.std(0x9c9488, { roughness: .9, map: stoneTex(E) });
    // cobbled path toward the cottage
    for (let i = 0; i < 110; i++) {
      const z = 5 - i * .3, wob = Math.sin(i * .22) * .6;
      for (let k = -3; k <= 3; k++) {
        const m = E.mesh(new T.RoundedBoxGeometry(.27, .09, .27, 2, .04), stoneM, g, k * .3 + wob + E.R2(-.04, .04), .015, z);
        m.rotation.y = E.R2(0, 3); m.scale.setScalar(E.R2(.85, 1.1));
      }
    }
    cottage(E, g, -7.5, -11, .35);
    mill(E, g, 30, -52);
    tree(E, g, 9.5, -13, 1.15); tree(E, g, -15, -19, .9); tree(E, g, 17, -26, 1.3);
    S.cart = cart(E, g, 5.4, -3.4, .7);
    // dry stone wall along the back of the yard
    for (let i = 0; i < 46; i++) for (let r = 0; r < 3; r++) {
      const m = E.mesh(new T.RoundedBoxGeometry(.8, .34, .5, 2, .07), stoneM, g, -18 + i * .78, .17 + r * .32, -7.5 + Math.sin(i * .4) * .3);
      m.rotation.y = E.R2(-.2, .2); m.scale.setScalar(E.R2(.85, 1.08));
    }
    // fence posts and rails on the right
    const wM = E.std(0x5e452c, { roughness: .95, map: woodTex(E) });
    for (let i = 0; i < 12; i++) { E.mesh(new T.CylinderGeometry(.1, .12, 1.5, 8), wM, g, 11 + i * 1.6, .7, 3.2 + i * .2);
      [.55, 1.05].forEach(y => E.mesh(new T.CylinderGeometry(.05, .05, 1.65, 6), wM, g, 11.8 + i * 1.6, y, 3.3 + i * .2).rotation.set(0, .12, Math.PI / 2)); }
    // haystack + scattered stones for midground depth
    const hay = new T.SphereGeometry(1, 48, 32), hp = hay.attributes.position;
    for (let i = 0; i < hp.count; i++) { const a = hp.getX(i), b = hp.getY(i), c = hp.getZ(i), n = 1 + E.fbm3(a * 2.4, b * 2.4, c * 2.4, 4) * .3; hp.setXYZ(i, a * n, b * n, c * n); }
    hay.computeVertexNormals();
    const hm = E.mesh(hay, E.std(0xb09a5a, { roughness: 1, map: thatchTex(E) }), g, -13.5, 1.5, -2.5); hm.scale.set(2.4, 1.8, 2.4);
    for (let i = 0; i < 26; i++) rock(E, g, E.R2(-24, 24), .1, E.R2(-24, 6), E.R2(.18, .55), stoneM);
    // distant village rooflines
    for (let i = 0; i < 16; i++) {
      const x = E.R2(-110, 110), z = -E.R2(80, 170), s = E.R2(2.6, 5);
      E.mesh(new T.RoundedBoxGeometry(s * 2.4, s * 1.6, s * 2, 3, .2), E.std(0x7a756a, { roughness: 1 }), g, x, s * .8, z);
      const r = E.mesh(new T.ConeGeometry(s * 1.9, s * 1.3, 4), E.std(0x5d4a3c, { roughness: 1 }), g, x, s * 2.2, z); r.rotation.y = Math.PI / 4;
    }
    // church spire on the horizon
    E.mesh(new T.CylinderGeometry(2.4, 3, 16, 8), E.std(0x8e8a7e, { roughness: 1 }), g, -70, 8, -150);
    E.mesh(new T.ConeGeometry(3.2, 14, 8), E.std(0x5f5a50, { roughness: 1 }), g, -70, 23, -150);

    // Max at four ages (same red hoodie, so he stays recognisable)
    S.kid = E.max({ scale: .58 }); S.boy = E.max({ scale: .78 }); S.man = E.max({ scale: 1 });
    S.old = E.max({ scale: .95, hair: 0xdedad2 });
    [S.kid, S.boy, S.man, S.old].forEach(p => { g.add(p.root); p.root.visible = false; });
    // childhood: bigger heads; the baby sits in a carved wooden cradle
    S.kid.head.scale.setScalar(1.35); S.boy.head.scale.setScalar(1.15);
    S.baby = E.max({ scale: .46 }); S.baby.head.scale.setScalar(1.6); g.add(S.baby.root); S.baby.root.visible = false;
    S.cradle = new T.Group(); g.add(S.cradle); S.cradle.visible = false;
    { const cw = E.std(0x9a6b3e, { roughness: .8, map: woodTex(E, '#8a6038') }), cloth = E.std(0x968a74, { roughness: 1 });
      [-1, 1].forEach(q => { const sd = E.mesh(new T.RoundedBoxGeometry(.05, .3, .92, 3, .02), cw, S.cradle, q * .29, .27, .1); sd.rotation.z = -q * .16;
        for (let i = 0; i < 5; i++) E.mesh(new T.SphereGeometry(.022, 10, 8), cw, S.cradle, q * .33, .44, -.28 + i * .19);
        const rk = E.mesh(new T.TorusGeometry(.5, .03, 8, 24, 1.5), cw, S.cradle, 0, .52, .1 + q * .34); rk.rotation.z = -Math.PI / 2 - .75; });
      E.mesh(new T.RoundedBoxGeometry(.6, .5, .05, 3, .02), cw, S.cradle, 0, .34, -.36); E.mesh(new T.RoundedBoxGeometry(.6, .34, .05, 3, .02), cw, S.cradle, 0, .28, .56);
      E.mesh(new T.RoundedBoxGeometry(.54, .05, .9, 3, .02), cw, S.cradle, 0, .13, .1);
      const bl = new T.SphereGeometry(1, 32, 20), q = bl.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) * (1 + E.fbm3(q.getX(i) * 3, 2, q.getZ(i) * 3, 3) * .35)); bl.computeVertexNormals();
      E.mesh(bl, cloth, S.cradle, 0, .3, .2).scale.set(.27, .15, .36); }
    S.smoke = E.particles(360, { color: 0xd8d4cc, size: .5, opacity: .3 }); g.add(S.smoke.pts);
    S.dust = E.particles(700, { color: 0xffe6b0, size: .055, opacity: .5, additive: true }); g.add(S.dust.pts);
    S.leaves = E.particles(240, { color: 0xc49a3e, size: .13, opacity: .8 }); g.add(S.leaves.pts);

    // x-ray stage: Max see-through on a dark scan backdrop
    const xg = E.group('xray');
    const bd = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { c: { value: new T.Color(0x0d1b2a) } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 c;varying vec3 p;void main(){float k=smoothstep(-.6,.7,normalize(p).y);gl_FragColor=vec4(mix(c*1.9,c*.35,k),1.);}' });
    xg.add(new T.Mesh(new T.SphereGeometry(500, 24, 14), bd));
    xg.add(new T.HemisphereLight(0x5e86b8, 0x101820, .8));
    const xl = new T.DirectionalLight(0xbcd8ff, .5); xl.position.set(-8, 10, 9); xg.add(xl);
    S.X = E.xray(); xg.add(S.X.root);
    for (let i = 0; i < 4; i++) { // scan rings on the floor
      const r = E.mesh(new T.TorusGeometry(1.1 + i * .55, .012, 6, 72), new T.MeshBasicMaterial({ color: 0x4ea8ff, transparent: true, opacity: .3 - i * .055 }), xg, 0, .02, 0);
      r.rotation.x = Math.PI / 2;
    }
    S.xgrid = E.mesh(new T.PlaneGeometry(60, 60), new T.MeshBasicMaterial({ color: 0x0a1b2c, transparent: true, opacity: .9 }), xg, 0, 0, 0);
    S.xgrid.rotation.x = -Math.PI / 2;
    S.spark = E.particles(300, { color: 0x7cc8ff, size: .05, opacity: .45, additive: true }); xg.add(S.spark.pts);
  }

  /* ---------- per-frame helpers ---------- */
  function mood(E, k, dusk) { // k 0..1 across the life: light warms then fades
    S.sky.uniforms.dusk.value = dusk;
    const f = new T.Color(0xcfd3c4).lerp(new T.Color(0x241d22), dusk); E.scene.fog.color.copy(f);
    S.hemi.intensity = .78 - dusk * .34; S.sun.intensity = 1.05 - dusk * .55;
    S.sun.position.set(-26 + k * 50, 26 - dusk * 17, 20 - k * 6);
    S.glow.material.color.setHex(0xffc15e); S.glow.material.color.multiplyScalar(.5 + dusk * .9);
    if (S.millWin) S.millWin.forEach(m => m.material.emissiveIntensity = .3 + dusk * .9);
    E.tint = [1 + dusk * .06, 1 - dusk * .04, 1 - dusk * .08];
  }
  function smoke(E, t, k) {
    const o = S.millTop || new T.Vector3(0, 10, 0);
    S.smoke.set(s => { const per = 7, ph = ((t * .5 + s[0] * per) % per) / per;
      return [-5 + (s[1] - .5) * 1.2 + ph * 7 * (.4 + k), 7.4 + ph * 11, -11 + (s[2] - .5) * 1.2]; });
    S.smoke.pts.material.opacity = .26;
  }
  function dust(E, t) {
    const c = E.cam.position;
    S.dust.set(s => [c.x + (s[0] - .5) * 16, .4 + ((s[1] * 9 + t * .22 * (.4 + s[3])) % 9), c.z - 2 - s[2] * 14]);
  }
  function leaves(E, t, k) {
    S.leaves.pts.visible = k > 0; S.leaves.pts.material.opacity = .8 * k;
    const c = E.cam.position;
    S.leaves.set(s => { const y = 7 - ((s[1] * 7 + t * (.5 + s[3] * .7)) % 7);
      return [c.x + (s[0] - .5) * 18 + Math.sin(t * .8 + s[2] * 6) * 1.2, y, c.z - 3 - s[2] * 12]; });
  }
  function hide() { [S.baby, S.kid, S.boy, S.man, S.old].forEach(p => p.root.visible = false); S.cradle.visible = false; }
  function baby(E, a, face) { const p = show(S.baby, .4, 1.2), o = p.root.position, y = o.y; p.pose('sit', E.t); p.face(face, E.t); p.root.position.y = y + .02;
    const ry = Math.atan2(Math.cos(a), Math.sin(a)) + .25; p.root.rotation.y = ry; S.cradle.visible = true; S.cradle.position.set(o.x, y, o.z); S.cradle.rotation.set(0, ry, Math.sin(E.t * 1.8) * .03); return p; }
  // orbit the camera around whoever is on screen, so Max always fills the frame properly
  function around(E, p, a0, d0, h0, a1, d1, h1, u, fov, turn) {
    const o = p.root.position, sc = .52 + .48 * p.root.scale.x, ty = o.y + 1.0 * p.root.scale.x;
    const a = E.lp(a0, a1, u), d = E.lp(d0, d1, u) * sc, h = E.lp(h0, h1, u) * sc;
    if (turn !== null) p.root.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)) + (turn == null ? .34 : turn);
    E.look(o.x + Math.cos(a) * d, o.y + h, o.z + Math.sin(a) * d, o.x, ty, o.z, fov || 50);
    S.fill.position.set(o.x + Math.cos(a) * d * 1.3, o.y + h + 1.6, o.z + Math.sin(a) * d * 1.3);
    S.fill.target.position.set(o.x, ty, o.z);
  }
  function show(p, x, z, ry) { hide(); p.root.visible = true; p.root.position.set(x, groundY(x, z), z); p.root.rotation.set(0, ry == null ? .4 : ry, 0); return p; }
  function groundY(x, z) { const d = Math.hypot(x, z); return E0.fbm3(x * .02, 0, z * .02, 4) * 3.4 * Math.min(1, d / 16); }
  let E0;
  function sway(E, t) { if (S.canopies) S.canopies.forEach(c => { c.m.scale.setScalar(c.b * (1 + Math.sin(t * 1.1 + c.ph) * .02)); c.m.rotation.z += Math.sin(t * .7 + c.ph) * .0006; }); }
  function xstage(E, t, st, pose, scale) {
    S.X.root.position.set(0, 0, 0); S.X.root.rotation.y = .3 + Math.sin(t * .14) * .18;
    S.X.root.scale.setScalar(scale || 1);
    S.X.pose(pose || 'stand', t); S.X.update(t, st);
    S.spark.set(s => [(s[0] - .5) * 3.4, ((s[1] * 3 + t * .3) % 3) + .1, (s[2] - .5) * 2.2]);
    E.tint = [.94, .99, 1.08];
  }
  const bt = i => TL.beats[i].t0;

  /* ---------- shots ---------- */
  const beats = [
    [ // hook: a baby in a cradle outside the cottage
      (E, u) => { E.only('main'); mood(E, 0, 0); smoke(E, E.t, .3); dust(E, E.t); leaves(E, E.t, 0); sway(E, E.t);
        around(E, baby(E, .85, 'calm'), .9, 3.2, 1.5, .8, 2.8, 1.3, E.ease(u), 50, null); },
      (E, u) => { E.only('main'); mood(E, .02, 0); smoke(E, E.t, .3); dust(E, E.t); leaves(E, E.t, 0); sway(E, E.t);
        around(E, baby(E, 1.7, 'happy'), 1.8, 4.2, 2.2, 1.65, 3.6, 1.9, E.ease(u), 50, null); }
    ],
    [ // age 1
      (E, u) => { E.only('main'); mood(E, .05, 0); smoke(E, E.t, .3); dust(E, E.t); leaves(E, E.t, 0); sway(E, E.t);
        around(E, baby(E, 1.1, 'happy'), 1.15, 2.9, 1.3, 1, 2.6, 1.2, E.ease(u), 50, null); },
      (E, u) => { E.only('main'); mood(E, .06, 0); smoke(E, E.t, .35); dust(E, E.t); leaves(E, E.t, 0); sway(E, E.t);
        around(E, baby(E, .5, 'calm'), .45, 3.6, 1.8, .6, 4.4, 2.2, E.ease(u), 50, null); }
    ],
    [ // age 5: running in the yard
      (E, u, s) => { E.only('main'); mood(E, .12, 0); smoke(E, E.t, .35); dust(E, E.t); sway(E, E.t);
        const x = -1 + Math.sin(E.t * .8) * 1.3, p = show(S.kid, x, 1.6, Math.cos(E.t * .8) > 0 ? 1.1 : -2.1);
        p.pose('run', E.t); p.face('happy', E.t);
        around(E, p, .5, 4.8, 1.5, .35, 4.4, 1.4, E.ease(u), 52); },
      (E, u, s) => { E.only('main'); mood(E, .13, 0); smoke(E, E.t, .35); dust(E, E.t); sway(E, E.t);
        const p = show(S.kid, 0, 1.3, -1.4); p.pose('wave', E.t); p.face('happy', E.t);
        around(E, p, -1.5, 4, 1.2, -1.3, 3.7, 1.15, E.ease(u), 50); },
      (E, u, s) => { E.only('main'); mood(E, .14, 0); smoke(E, E.t, .4); dust(E, E.t); sway(E, E.t);
        const p = show(S.kid, 1.6, -1.2, 1.1); p.pose('walk', E.t); p.face('calm', E.t);
        around(E, p, 1.9, 4.6, 2.1, 2.15, 4.3, 1.9, E.ease(u), 53); }
    ],
    [ // age 9: off to the mill in the half dark
      (E, u, s) => { E.only('main'); mood(E, .3, .16); smoke(E, E.t, .8); dust(E, E.t); sway(E, E.t);
        const p = show(S.boy, 1.1, 1.4 - u * .7, 1.3); p.pose('walk', E.t); p.face('tired', E.t);
        around(E, p, .7, 4.7, 1.5, .55, 4.2, 1.4, E.ease(u), 51); },
      (E, u, s) => { E.only('main'); mood(E, .3, .2); smoke(E, E.t, .9); dust(E, E.t); sway(E, E.t);
        const p = show(S.boy, 2.2, -2.6, .9); p.pose('walk', E.t); p.face('tired', E.t);
        around(E, p, 2.5, 4.4, 1.3, 2.8, 4.1, 1.25, E.ease(u), 51); },
      (E, u, s) => { E.only('main'); mood(E, .32, .22); smoke(E, E.t, 1); dust(E, E.t); sway(E, E.t);
        const p = show(S.boy, 1.4, -1, .7); p.mix([['walk', 1 - E.ss(0, 1.3, s)], ['slump', E.ss(0, 1.3, s)]], E.t, 1); p.face('tired', E.t);
        around(E, p, 1.75, 5, 1.8, 1.9, 4.5, 1.6, E.ease(u), 53); }
    ],
    [ // age 20: smallpox fever, and the body fighting it
      (E, u, s) => { E.only('main'); mood(E, .45, .3); smoke(E, E.t, .9); dust(E, E.t); sway(E, E.t);
        const p = show(S.man, .2, .9, .9); p.pose('shiver', E.t, 1); p.face('pain', E.t); p.tint('hot', .4 + u * .2);
        around(E, p, .6, 4.5, 1.4, .45, 4.1, 1.3, E.ease(u), 50); },
      (E, u, s) => { E.only('xray');
        xstage(E, E.t, { bpm: 128, breath: 26, lungs: .3, brain: .7, stomach: .3, temp: ['hot', .8] }, 'shiver', 1);
        E.move([2.9, 1.4, 2.3], [2.6, 1.35, 2.1], [0, 1, 0], [0, 1, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('main'); mood(E, .46, .34); smoke(E, E.t, .9); dust(E, E.t); sway(E, E.t);
        const p = show(S.man, .2, .9, -1.6); p.pose('slump', E.t); p.face('pain', E.t); p.tint('hot', .55);
        around(E, p, 3.3, 4.2, 1.2, 3.5, 3.9, 1.15, E.ease(u), 51); }
    ],
    [ // age 46: the year anaesthesia arrives
      (E, u, s) => { E.only('main'); mood(E, .6, .42); smoke(E, E.t, .8); dust(E, E.t); leaves(E, E.t, .5); sway(E, E.t);
        const p = show(S.man, .1, 1.1, 1); p.mix([['slump', 1 - E.ss(0, 1.4, s)], ['stand', E.ss(0, 1.4, s)]], E.t, 1); p.face('tired', E.t); p.tint('pale', .3);
        around(E, p, .8, 4.6, 1.5, .65, 4.2, 1.4, E.ease(u), 51); },
      (E, u, s) => { E.only('main'); mood(E, .62, .45); smoke(E, E.t, .8); dust(E, E.t); leaves(E, E.t, .55); sway(E, E.t);
        const p = show(S.man, .1, 1.1, 3.6); p.pose('stand', E.t); p.face('calm', E.t); p.tint('pale', .3);
        around(E, p, 4.2, 4.5, 1.6, 4, 4.1, 1.45, E.ease(u), 52); }
    ],
    [ // age 60: slower, and inside the body
      (E, u, s) => { E.only('main'); mood(E, .75, .56); smoke(E, E.t, .7); dust(E, E.t); leaves(E, E.t, .8); sway(E, E.t);
        const p = show(S.old, .3, 1.3, .9); p.pose('slump', E.t); p.face('tired', E.t); p.tint('pale', .5); p.tint('frost', .6);
        around(E, p, .5, 4.4, 1.4, .68, 4, 1.3, E.ease(u), 50); },
      (E, u, s) => { E.only('xray');
        xstage(E, E.t, { bpm: 74, breath: 17, lungs: .45, brain: .3, stomach: .4, temp: ['cold', .25] }, 'slump', .96);
        E.move([-2.3, 1.4, 2.4], [-2.05, 1.35, 2.15], [0, 1, 0], [0, 1, 0], E.ease(u), 50); },
      (E, u, s) => { E.only('main'); mood(E, .8, .6); smoke(E, E.t, .7); dust(E, E.t); leaves(E, E.t, .85); sway(E, E.t);
        const p = show(S.old, .3, 1.3, -1.9); p.pose('walk', E.t, .5); p.face('tired', E.t); p.tint('pale', .5); p.tint('frost', .65);
        around(E, p, 2.4, 4.3, 1.2, 2.2, 4, 1.15, E.ease(u), 51); }
    ],
    [ // age 83: dusk, the lamp lit, a long life behind him
      (E, u, s) => { E.only('main'); mood(E, .95, .74); smoke(E, E.t, .5); dust(E, E.t); leaves(E, E.t, 1); sway(E, E.t);
        const p = show(S.old, -.2, 1.5, 1.1); p.pose('slump', E.t); p.face('sleepy', E.t); p.tint('pale', .7); p.tint('frost', 1);
        around(E, p, .75, 4.3, 1.4, .6, 3.9, 1.3, E.ease(u), 50); },
      (E, u, s) => { E.only('main'); mood(E, 1, .84); smoke(E, E.t, .4); dust(E, E.t); leaves(E, E.t, 1); sway(E, E.t);
        const p = show(S.old, -.2, 1.5, 2.6); p.pose('stand', E.t, .4); p.face('sleepy', E.t); p.tint('pale', .7); p.tint('frost', 1);
        around(E, p, 3.1, 4.4, 1.5, 3.35, 6.6, 3.4, E.ease(u), 53); E.tint = [1.06, .95, .9]; }
    ]
  ];
  return { setup, beats };
})();
