/* Build-format kit ("Jacob builds a ___"): the shared sunny suburb, Jacob, and the effects.
   Loaded after engine.js and kit.js. In a scene's setup: const K = E.buildWorld(E, { river: true });
   Every shot starts with K.reset() (shows the yard, hides all props, clears effects), then turns on what it needs.

   Layout (metres, y up, camera usually looks toward -z):
     K.PAD    [0,0,2]     open lawn / build spot in your backyard
     K.POOL   [19,0,-1]   the neighbor's pool (the running gag: everything ends up in it)
     K.HOUSE  [-2,0,-20]  your house (back of the yard)
     K.RIVER  z = -60     optional river behind your house, flowing along x (opts.river), 36 m wide
   Fences around both yards, trees, other houses, clouds, bright sky.

   K.j               Jacob (E.person). K.jacob(x, z, rotY, pose, face, t) shows and places him.
   K.walk(p, [x0,z0], [x1,z1], s, {speed, start, faceTo, end, run})  walk (or run) a person across the set, steps locked to distance.
   Natural motion helpers live on E: E.easeOutBack, E.spring, E.wobble, E.anticip, E.fallY, E.smooth (see engine.js).
   K.flame(origin, dir, mode, k, t)   mode 'jet' | 'spray' | 'small'; k = strength 0..1
   K.smoke(origin, k, t, spread, rise)   K.splash([x,y,z], age)   K.leaves(fn)   K.dust(origin, k, t)
   K.yardGroup / K.riverGroup / K.water (the pool's water mesh)
   K.V(x,y,z)  K.lathe([[r,y],...], seg)  K.house(g,x,z,body,roof,rot)  K.tree(g,x,z,s)  K.fence(g,[x,z],[x,z])
   K.mat(color, opts) = E.std.  Keep props as THREE.Groups added with E.scene.add and toggle .visible per shot.
   QUALITY HELPERS (use them on everything the story is about):
   K.makeJacob({scale})  a cartoon Jacob (big head, big eyes, outlined) for pilots / extra copies inside props.
   K.outline(group, width)  thin dark cartoon outline on every mesh of a prop (width ~.02 small, .04-.06 big props).
   K.decal(text, w, h, bg, fg) a canvas-texture label plane (signs, logos, numbers on props).
   K.metal(c) steel/chrome/brass/gold, K.gloss(c) glossy paint, K.glass(c) windows: these reflect a sky environment so hero parts look
   defined and shiny (plain K.mat with metalness > .5 renders nearly black; never do that).
   K.real(kind, color, opts)  REALISTIC textured PBR materials (paint, metal, chrome, rubber, plastic, concrete, asphalt, wood, fabric, wicker, rust, leather, carbon)
   K.bevelBox(w,h,d,r), K.panelLine(parent,a,b)  bevelled boxes and seam grooves for real-looking panels.
   K.bolts(parent, positions, r)  little metal rivets; K.stripe(...) see code. Build props from many parts:
   rounded boxes, bevels, panel lines, rivets, decals, two or three materials; never a single plain box.  */
(function () {
  const T = THREE;
  E.buildWorld = function (E, opts) {
    opts = opts || {};
    const K = { PAD: [0, 0, 2], POOL: [19, 0, -1], HOUSE: [-2, 0, -20], RIVER: -60, props: [] };
    const V = K.V = (x, y, z) => new T.Vector3(x, y, z);
    K.mat = (c, o) => E.std(c, o);
    const OL = {};
    K.outline = function (obj, w, color) {
      w = w || .02; const key = w + ':' + (color || 0);
      const mat = OL[key] || (OL[key] = new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: w }, c: { value: new T.Color(color || 0x1b1d22) } },
        vertexShader: 'uniform float w;void main(){vec3 p=position+normal*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
        fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}' }));
      const list = []; obj.traverse(m => { if (m.isMesh && !m.userData.ol && !m.userData.hasOl && !m.userData.noOutline && m.geometry && m.geometry.attributes.normal && !(m.material && (m.material.transparent || m.material.isShaderMaterial || m.material.side === T.BackSide))) list.push(m); });
      list.forEach(m => { const o = new T.Mesh(m.geometry, mat); o.userData.ol = true; m.userData.hasOl = true; o.castShadow = o.receiveShadow = false; m.add(o); });
      return obj;
    };
    K.decal = function (text, w, h, bg, fg) {
      const tex = E.canvasTex(512, Math.round(512 * h / w), (c, cw, ch) => { c.fillStyle = bg || '#ffffff'; c.fillRect(0, 0, cw, ch);
        c.fillStyle = fg || '#1b1d22'; c.font = `900 ${Math.round(ch * .55)}px Mont`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, cw / 2, ch / 2 + ch * .04); });
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: .6 })); m.userData.noOutline = true; return m;
    };
    K.bolts = function (parent, pos, r) { const g = new T.SphereGeometry(r || .03, 8, 6), m = E.std(0xb9c0c8, { metalness: .9, roughness: .3 });
      pos.forEach(p => { const b = new T.Mesh(g, m); b.position.set(p[0], p[1], p[2]); b.userData.noOutline = true; parent.add(b); }); };
    K.lathe = (prof, seg) => new T.LatheGeometry(prof.map(p => new T.Vector2(p[0], p[1])), seg || 40);
    /* ----- realistic-proportion suburb models (stylised flat colours, real construction details) ----- */
    const ctex = {}; const canv = (key, w, h, f, rx, ry) => { const t = (ctex[key] || (ctex[key] = E.canvasTex(w, h, f))).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); return t; };
    const hex = c => '#' + new T.Color(c).getHexString();
    const shade = (c, k) => { const q = new T.Color(c); q.multiplyScalar(k); return '#' + q.getHexString(); };
    const sidingM = (c, rx, ry) => new T.MeshStandardMaterial({ roughness: .85, map: canv('sid' + c, 256, 256, (x, w, h) => { x.fillStyle = hex(c); x.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) { x.fillStyle = shade(c, .78); x.fillRect(0, y, w, 2); x.fillStyle = shade(c, 1.06); x.fillRect(0, y + 2, w, 2); } }, rx, ry) });
    const shingleM = (c, rx, ry) => new T.MeshStandardMaterial({ roughness: .9, map: canv('shg' + c, 256, 256, (x, w, h) => { x.fillStyle = hex(c); x.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) { const o = (y / 16) % 2 ? 16 : 0; for (let xx = -32; xx < w; xx += 32) { x.fillStyle = shade(c, .85 + ((xx * 7 + y * 3) % 5) * .05); x.fillRect(xx + o + 1, y + 1, 30, 14); } x.fillStyle = shade(c, .55); x.fillRect(0, y + 14, w, 2); } }, rx, ry) });
    const brickM = (c, rx, ry) => new T.MeshStandardMaterial({ roughness: .9, map: canv('brk' + c, 256, 256, (x, w, h) => { x.fillStyle = '#d8d0c4'; x.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) { const o = (y / 16) % 2 ? 16 : 0; for (let xx = -32; xx < w; xx += 32) { x.fillStyle = shade(c, .85 + ((xx + y) % 3) * .08); x.fillRect(xx + o + 1, y + 1, 30, 13); } } }, rx, ry) });
    const trimM = E.std(0xf7f5ef, { roughness: .55 }), glassM = E.std(0x3d6a91, { roughness: .08, metalness: .4 }), darkM = E.std(0x2a2e34, { roughness: .6 });
    function windowAt(h, x, y, z, ry, w, ht, shut) { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; h.add(g);
      E.mesh(new T.BoxGeometry(w, ht, .06), glassM, g, 0, 0, .0);
      [[0, ht / 2 + .06, w + .3, .12], [0, -ht / 2 - .06, w + .3, .12]].forEach(q => E.mesh(new T.BoxGeometry(q[2], q[3], .12), trimM, g, q[0], q[1], .05));
      [-1, 1].forEach(s2 => E.mesh(new T.BoxGeometry(.12, ht + .24, .12), trimM, g, s2 * (w / 2 + .06), 0, .05));
      E.mesh(new T.BoxGeometry(.05, ht, .07), trimM, g, 0, 0, .04); E.mesh(new T.BoxGeometry(w, .05, .07), trimM, g, 0, 0, .04);         // mullions
      E.mesh(new T.BoxGeometry(w + .45, .07, .26), trimM, g, 0, -ht / 2 - .14, .12);                                                 // sill
      if (shut) [-1, 1].forEach(s2 => { const sh = E.mesh(new T.BoxGeometry(w * .48, ht + .2, .05), new T.MeshStandardMaterial({ roughness: .7, map: canv('lv' + shut, 64, 128, (x2, ww, hh) => { x2.fillStyle = hex(shut); x2.fillRect(0, 0, ww, hh); for (let yy = 4; yy < hh; yy += 8) { x2.fillStyle = shade(shut, .7); x2.fillRect(4, yy, ww - 8, 2); } x2.fillStyle = shade(shut, .8); x2.strokeStyle = shade(shut, .75); x2.lineWidth = 4; x2.strokeRect(2, 2, ww - 4, hh - 4); }) }), g, s2 * (w / 2 + .14 + w * .24), 0, .05); });
      return g; }
    K.house = function (g, x, z, body, roof, rot) {
      const h = new T.Group(); h.position.set(x, 0, z); h.rotation.y = rot || 0; g.add(h);
      const shut = 0x2f5d4a;
      E.mesh(new T.BoxGeometry(12, 5.6, 8), sidingM(body, 3, 1.4), h, 0, 3.2, 0);                                                      // walls (lap siding)
      E.mesh(new T.BoxGeometry(12.2, .5, 8.2), E.std(0x9c968c, { roughness: .95 }), h, 0, .25, 0);                                     // foundation
      [[-6, -4], [6, -4], [-6, 4], [6, 4]].forEach(q => E.mesh(new T.BoxGeometry(.22, 5.6, .22), trimM, h, q[0], 3.2, q[1]));          // corner boards
      E.mesh(new T.BoxGeometry(12.3, .22, 8.3), trimM, h, 0, 6.05, 0);                                                                // frieze board
      const rg = new T.CylinderGeometry(5.4, 5.4, 12.8, 3, 1); rg.rotateZ(Math.PI / 2); rg.rotateX(-Math.PI / 2); rg.scale(1, .62, 1);
      E.mesh(rg, shingleM(roof, 6, 3), h, 0, 6 + 2.7 * .62, 0);                                                                       // roof (shingles)
      [-1, 1].forEach(s2 => { const fa = E.mesh(new T.BoxGeometry(12.9, .22, .08), trimM, h, 0, 6.05, s2 * 4.7); // fascia + gutter along each eave
        const gu = E.mesh(new T.CylinderGeometry(.09, .09, 12.9, 10, 1, true, 0, Math.PI), E.std(0xe8e6e0, { roughness: .4, side: T.DoubleSide }), h, 0, 5.98, s2 * 4.78); gu.rotation.z = Math.PI / 2; gu.rotation.x = Math.PI;
        [-1, 1].forEach(e => E.mesh(new T.CylinderGeometry(.05, .05, 5.9, 8), E.std(0xe8e6e0, { roughness: .4 }), h, e * 6.3, 3, s2 * 4.6)); });
      // front: windows, door with frame, transom, porch
      [[-3.6, 4.4], [3.6, 4.4], [-3.6, 2.0], [3.6, 2.0]].forEach(p => windowAt(h, p[0], p[1], 4.0, 0, 1.6, 1.3, shut));
      windowAt(h, 0, 4.6, 4.0, 0, 1.2, 1.0);
      const door = E.mesh(new T.BoxGeometry(1.1, 2.3, .08), new T.MeshStandardMaterial({ roughness: .5, map: canv('door', 128, 256, (x2, w, hh) => { x2.fillStyle = '#8a3b2a'; x2.fillRect(0, 0, w, hh);
        x2.strokeStyle = '#6a2a1c'; x2.lineWidth = 5; [[14, 14, 44, 90], [70, 14, 44, 90], [14, 130, 44, 110], [70, 130, 44, 110]].forEach(r => x2.strokeRect(...r)); }) }), h, 0, 1.65, 4.02);
      [[0, 2.88, 1.5, .14], [-.68, 1.6, .14, 2.6], [.68, 1.6, .14, 2.6]].forEach(q => E.mesh(new T.BoxGeometry(q[2], q[3], .14), trimM, h, q[0], q[1], 4.05));
      E.mesh(new T.SphereGeometry(.05, 12, 8), E.std(0xd9b44a, { metalness: .8, roughness: .3, envMap: K.env }), h, .4, 1.55, 4.1);
      E.mesh(new T.BoxGeometry(1.0, .03, .5), E.std(0x6b4a2f, { roughness: 1 }), h, 0, .52, 4.4);                                          // doormat
      E.mesh(new T.BoxGeometry(3.4, .25, 1.6), E.std(0xc9c2b4, { roughness: .9 }), h, 0, .37, 4.8); E.mesh(new T.BoxGeometry(2.6, .2, .7), E.std(0xc9c2b4, { roughness: .9 }), h, 0, .1, 5.9); // steps
      E.mesh(new T.BoxGeometry(3.8, .14, 2.1), shingleM(roof, 2, 1), h, 0, 3.15, 4.95); E.mesh(new T.BoxGeometry(3.85, .2, .06), trimM, h, 0, 3.05, 6.02);
      [-1.6, 1.6].forEach(x2 => { E.mesh(new T.CylinderGeometry(.1, .1, 2.6, 14), trimM, h, x2, 1.8, 5.8); E.mesh(new T.BoxGeometry(.3, .12, .3), trimM, h, x2, 3.04, 5.8); E.mesh(new T.BoxGeometry(.3, .12, .3), trimM, h, x2, .55, 5.8); });
      E.mesh(new T.CylinderGeometry(.06, .09, .25, 10), darkM, h, -.95, 2.4, 4.1); E.mesh(new T.SphereGeometry(.07, 10, 8), E.std(0xfff1c4, { emissive: 0xffd98a, emissiveIntensity: .4 }), h, -.95, 2.32, 4.16); // porch light
      // sides and back: windows so the house reads from every angle
      [-1, 1].forEach(s2 => { windowAt(h, s2 * 6.0, 4.4, 0, s2 * Math.PI / 2, 1.4, 1.2, shut); windowAt(h, s2 * 6.0, 2.0, -1.5, s2 * Math.PI / 2, 1.4, 1.2); windowAt(h, s2 * 3.6, 4.4, -4.0, Math.PI, 1.6, 1.3); windowAt(h, s2 * 3.6, 2.0, -4.0, Math.PI, 1.6, 1.3); });
      const ch = E.mesh(new T.BoxGeometry(1.2, 2.8, 1.2), brickM(0x9a4a36, 1, 2), h, 3.5, 8.4, -1.2); E.mesh(new T.BoxGeometry(1.4, .18, 1.4), E.std(0x8f8a80), h, 3.5, 9.85, -1.2); // chimney
      const ac = new T.Group(); ac.position.set(6.6, 0, -2.2); h.add(ac); E.mesh(new T.BoxGeometry(.9, .8, .9), E.std(0xd8dadc, { roughness: .5 }), ac, 0, .45, 0); E.mesh(new T.CylinderGeometry(.34, .34, .02, 24), darkM, ac, 0, .86, 0); // AC unit
      const mb = E.mesh(new T.CylinderGeometry(.05, .05, 1.1, 8), E.std(0x6b4a2f), h, -5.4, .55, 6.0); E.mesh(new T.CylinderGeometry(.17, .17, .5, 14), E.std(0x2f3a45, { roughness: .4 }), h, -5.4, 1.2, 6.0).rotation.x = Math.PI / 2;
      E.mesh(new T.BoxGeometry(.03, .14, .1), E.std(0xd8342c), h, -5.22, 1.3, 6.05);                                                         // mailbox flag
      const bm = [E.std(0x3c8f3a, { roughness: .9, flatShading: true }), E.std(0x4aa443, { roughness: .9, flatShading: true }), E.std(0x337d33, { roughness: .9, flatShading: true })];
      [-4, 4].forEach(x2 => { for (let i = 0; i < 9; i++) { const a = i * 2.4; E.mesh(new T.IcosahedronGeometry(E.R2(.32, .5), 1), bm[i % 3], h, x2 + Math.cos(a) * E.R2(.3, .9), E.R2(.3, .7), 4.55 + Math.sin(a) * .25); } });
      return h;
    };
    K.tree = function (g, x, z, s) {
      const t = new T.Group(); t.position.set(x, 0, z); t.scale.setScalar(s || 1); g.add(t);
      const bark = new T.MeshStandardMaterial({ roughness: .95, map: canv('bark', 64, 256, (c, w, h) => { c.fillStyle = '#6b4a2f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(40,25,12,${E.R2(.2, .5)})`; c.fillRect(E.R2(0, w), 0, E.R2(1, 3), h); } }, 2, 1) });
      E.mesh(K.lathe([[.42, 0], [.3, .4], [.24, 1.5], [.2, 3.2], [.12, 4.4], [0, 4.6]], 12), bark, t, 0, 0, 0);
      const br = []; [[0, 2.6, 1.1, .9], [2.1, 3.0, 1.0, .8], [4.2, 2.8, .9, .7], [1.2, 3.6, .8, .6], [3.3, 3.8, .8, .6], [5.2, 3.4, .8, .6]].forEach(q => { const a = q[0], y = q[1], L = q[2] * 1.5;
        const m = E.mesh(new T.CylinderGeometry(.05, .1, L, 6), bark, t, Math.cos(a) * L * .4, y + L * .35, Math.sin(a) * L * .4); m.rotation.set(Math.sin(a) * .8, 0, -Math.cos(a) * .8); br.push([Math.cos(a) * L * .8, y + L * .7, Math.sin(a) * L * .8]); });
      const lm = [0x3f9a3a, 0x4fae45, 0x358a35, 0x5cb84e].map(c => E.std(c, { roughness: .85, flatShading: true }));
      br.concat([[0, 4.8, 0], [0, 5.6, .2]]).forEach((b, i) => { for (let k = 0; k < 4; k++) E.mesh(new T.IcosahedronGeometry(E.R2(.55, .95), 1), lm[(i + k) % 4], t, b[0] + E.R2(-.6, .6), b[1] + E.R2(-.3, .5), b[2] + E.R2(-.6, .6)); });
      for (let k = 0; k < 10; k++) { const a = k * 2.39, r = E.R2(.8, 1.8); E.mesh(new T.IcosahedronGeometry(E.R2(.6, 1.0), 1), lm[k % 4], t, Math.cos(a) * r, E.R2(3.6, 5.6), Math.sin(a) * r); }
      return t;
    };
    const picketG = (() => { const sh = new T.Shape(); sh.moveTo(-.045, 0); sh.lineTo(.045, 0); sh.lineTo(.045, 1.55); sh.lineTo(0, 1.68); sh.lineTo(-.045, 1.55); sh.lineTo(-.045, 0);
      const ge = new T.ExtrudeGeometry(sh, { depth: .025, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 1 }); ge.translate(0, 0, -.0125); return ge; })();
    K.fence = function (g, a, b) {
      const m = E.std(0xeee3cd, { roughness: .75 }), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ang = -Math.atan2(dz, dx), n = Math.floor(L / .14);
      const im = new T.InstancedMesh(picketG, m, n + 1), mx = new T.Matrix4(), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ang);
      for (let i = 0; i <= n; i++) { const k = i / n; mx.compose(new T.Vector3(a[0] + dx * k, .06, a[1] + dz * k), q, new T.Vector3(1, 1, 1)); im.setMatrixAt(i, mx); }
      im.castShadow = im.receiveShadow = true; g.add(im);
      const nx = Math.sin(-ang) * 0, off = .04;
      [.35, 1.25].forEach(y => { const r = E.mesh(new T.BoxGeometry(L, .09, .04), m, g, (a[0] + b[0]) / 2 - Math.sin(ang) * off, y, (a[1] + b[1]) / 2 - Math.cos(ang) * off); r.rotation.y = ang; });
      const np = Math.max(1, Math.round(L / 2.4)); for (let i = 0; i <= np; i++) { const k = i / np, px = a[0] + dx * k, pz = a[1] + dz * k;
        const p = E.mesh(new T.BoxGeometry(.11, 1.75, .11), m, g, px, .875, pz); p.rotation.y = ang; const c = E.mesh(new T.ConeGeometry(.1, .14, 4), m, g, px, 1.82, pz); c.rotation.y = ang + Math.PI / 4; }
    };

    /* ----- look: bright cartoon grade ----- */
    E.grade.uniforms.uVig.value = .16; E.grade.uniforms.uSat.value = 1.2; E.grade.uniforms.uCon.value = 1.04; E.grade.uniforms.uGrain.value = .015;
    E.bloom.strength = .3; E.bloom.threshold = .82;

    /* ----- the yard ----- */
    const g = K.yardGroup = E.group('yard');
    g.add(new T.Mesh(new T.SphereGeometry(1500, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p;void main(){float k=smoothstep(-.05,.6,normalize(p).y);gl_FragColor=vec4(mix(vec3(.78,.9,1.),vec3(.24,.56,.95),k),1.);}' })));
    K.fog = E.scene.fog = new T.Fog(0xc8e2fa, 80, 700);
    g.add(new T.HemisphereLight(0xffffff, 0x6f8a52, .75));
    K.sun = new T.DirectionalLight(0xfff3dc, .98); K.sun.position.set(30, 45, 25); K.sun.castShadow = true;
    K.sun.shadow.mapSize.set(2048, 2048); Object.assign(K.sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 180 }); K.sun.shadow.camera.updateProjectionMatrix(); K.sun.shadow.bias = -.0005;
    g.add(K.sun); g.add(K.sun.target);
    const grassT = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5fb546'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = `hsl(${95 + E.R2(-8, 10)},${50 + E.R2(-10, 10)}%,${38 + E.R2(-8, 10)}%)`; c.fillRect(E.R2(0, w), E.R2(0, h), 2, E.R2(3, 7)); } });
    grassT.wrapS = grassT.wrapT = T.RepeatWrapping; grassT.repeat.set(60, 60);
    K.grass = new T.MeshStandardMaterial({ map: grassT, roughness: .95 });
    if (!opts.river) { const ground = E.mesh(new T.PlaneGeometry(1400, 1400), K.grass, g, 0, 0, 0); ground.rotation.x = -Math.PI / 2; }
    const cm = E.std(0xffffff, { roughness: 1, emissive: 0xffffff, emissiveIntensity: .25 });
    for (let i = 0; i < 14; i++) { const cg = new T.Group(); cg.position.set(E.R2(-300, 300), E.R2(60, 130), E.R2(-500, -150)); g.add(cg); for (let k = 0; k < 6; k++) { const m = E.mesh(new T.IcosahedronGeometry(E.R2(8, 15), 1), cm, cg, k * 10 - 25 + E.R2(-4, 4), E.R2(-3, 4), E.R2(-5, 5)); m.castShadow = false; } }
    K.house(g, K.HOUSE[0], K.HOUSE[2], 0xf3e2c3, 0x8b4b3a, 0);
    K.house(g, 24, -15, 0xc9dff2, 0x46566b, -.15);
    K.house(g, -30, -12, 0xf2d0c2, 0x5a4636, .2);
    K.fence(g, [-16, -14], [-16, 16]); K.fence(g, [-16, 16], [12, 16]); K.fence(g, [12, 16], [12, -14]);
    K.fence(g, [12, 16], [30, 16]); K.fence(g, [30, 16], [30, -10]);
    [[-12, -10, 1.1], [9, -9, .9], [-13, 12, 1.2], [27, 11, 1], [36, -2, 1.3], [-24, 4, 1.2]].forEach(q => K.tree(g, q[0], q[1], q[2]));
    E.mesh(new T.BoxGeometry(11, .25, 8), E.std(0xf4f1ea, { roughness: .7 }), g, K.POOL[0], .12, K.POOL[2]);
    { const cop = E.std(0xe9e4da, { roughness: .8 }), tile = E.std(0x1f5f9a, { roughness: .4 });              // pool coping, tile band, ladder, loungers
      [[0, -3.15, 9.6, .3], [0, 3.15, 9.6, .3]].forEach(q => E.mesh(new T.BoxGeometry(q[2], .1, q[3]), cop, g, K.POOL[0] + q[0], .3, K.POOL[2] + q[1]));
      [-4.65, 4.65].forEach(x => E.mesh(new T.BoxGeometry(.3, .1, 6.6), cop, g, K.POOL[0] + x, .3, K.POOL[2]));
      [[0, -3.0, 9, .02], [0, 3.0, 9, .02]].forEach(q => E.mesh(new T.BoxGeometry(q[2], .08, q[3]), tile, g, K.POOL[0], .24, K.POOL[2] + q[1]));
      const lad = E.std(0xd9dde2, { metalness: .85, roughness: .2, envMap: K.env }); [-.25, .25].forEach(d => { const r = E.mesh(new T.TorusGeometry(.35, .025, 8, 20, Math.PI), lad, g, K.POOL[0] + 3.2 + d, .35, K.POOL[2] - 2.95); r.rotation.y = Math.PI / 2; });
      [0, 1].forEach(i => { const lg = new T.Group(); lg.position.set(K.POOL[0] - 2 + i * 1.6, .25, K.POOL[2] + 4.6); g.add(lg); const fr = E.std(0xffffff, { roughness: .5 }), pad = E.std(0x2f9be0, { roughness: .8 });
        E.mesh(new T.BoxGeometry(.7, .08, 1.5), pad, lg, 0, .3, .1); const bk = E.mesh(new T.BoxGeometry(.7, .08, .6), pad, lg, 0, .5, -.8); bk.rotation.x = .7;
        [[-.32, .55], [.32, .55], [-.32, -.55], [.32, -.55]].forEach(q => E.mesh(new T.CylinderGeometry(.025, .025, .3, 6), fr, lg, q[0], .12, q[1])); }); }
    K.water = E.mesh(new T.BoxGeometry(9, .1, 6), new T.MeshStandardMaterial({ color: 0x35c6ee, roughness: .3, metalness: .05, emissive: 0x0a6f9a, emissiveIntensity: .35 }), g, K.POOL[0], .27, K.POOL[2]);

    /* ----- reflections: a small sky + softbox environment so metal, chrome, glass and glossy paint read as defined, shiny
       surfaces (without it metalness > .5 renders nearly black). Use K.metal / K.gloss / K.glass for hero props. ----- */
    {
      const pm = new T.PMREMGenerator(E.R), es = new T.Scene();
      { const sg = new T.SphereGeometry(50, 32, 16), pos = sg.attributes.position, col = [], c = new T.Color(), top = new T.Color(.35, .62, .98), hor = new T.Color(.85, .93, 1), gnd = new T.Color(.32, .5, .24);
        for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / 50; if (y > 0) c.copy(hor).lerp(top, Math.min(1, y / .7)); else c.copy(hor).lerp(gnd, Math.min(1, -y / .3)); c.multiplyScalar(.55); col.push(c.r, c.g, c.b); }
        sg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); es.add(new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }))); }
      const sb = new T.MeshBasicMaterial({ color: 0xffffff }); sb.color.multiplyScalar(1.6);
      [[20, 30, 10, 14, 6], [-25, 18, -15, 10, 5], [5, 12, 35, 18, 3]].forEach(q => { const m = new T.Mesh(new T.PlaneGeometry(q[3], q[4]), sb); m.position.set(q[0], q[1], q[2]); m.lookAt(0, 0, 0); es.add(m); });
      K.env = pm.fromScene(es, .03).texture; pm.dispose(); E.R.setRenderTarget(null);
    }
    K.metal = (c, o) => E.std(c, Object.assign({ metalness: .8, roughness: .25, envMap: K.env, envMapIntensity: 1.05 }, o || {}));   // steel, chrome, brass, gold
    K.gloss = (c, o) => E.std(c, Object.assign({ metalness: .1, roughness: .3, envMap: K.env, envMapIntensity: .22 }, o || {})); // glossy painted parts
    K.glass = (c, o) => E.std(c || 0x9fd4f5, Object.assign({ metalness: .35, roughness: .06, envMap: K.env, envMapIntensity: .5 }, o || {}));

    /* ----- REALISTIC materials: K.real(kind, color, opts) -> a textured PBR material (colour map + roughness map + bump map, all procedural,
       cached per kind+colour). Use these for hero models so surfaces read as real stuff, not plastic toys.
       kinds: 'paint' (car/aircraft paint, clearcoat), 'metal' (brushed steel/aluminium), 'chrome', 'rubber' (tyres, hoses), 'plastic' (moulded, slightly
       textured), 'concrete', 'asphalt', 'wood', 'fabric' (nylon/canvas, fine weave), 'wicker', 'rust' (weathered steel), 'leather', 'carbon' (carbon fibre).
       opts.repeat = [u, v] texture repeat (default by kind), opts.dirt = 0..1 grime, any MeshStandard/Physical option to override.
       Textures are UV-mapped: on Box/RoundedBox/Cylinder/Lathe/Extrude geometry set opts.repeat to roughly the part's size in metres / tile size. */
    const RT = {};
    const tex = (key, f, rep) => { const t = RT[key] || (RT[key] = E.canvasTex(512, 512, f)); const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = T.RepeatWrapping; c.repeat.set(rep[0], rep[1]); return c; };
    const noise = (c, w, h, n, a, sz) => { for (let i = 0; i < n; i++) { const v = Math.floor(E.R2(0, 255)); c.fillStyle = `rgba(${v},${v},${v},${a})`; const s = E.R2(sz[0], sz[1]); c.fillRect(E.R2(0, w), E.R2(0, h), s, s); } };
    const GEN = {
      paint:    { rep: [1, 1], rough: [.18, .3], bump: (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); noise(c, w, h, 6000, .05, [1, 2]); }, bs: .002, metal: .25, clear: 1 },
      metal:    { rep: [1, 1], rough: [.25, .45], bump: (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y++) { const v = 110 + Math.floor(E.R2(0, 40)); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, y, w, 1); } }, bs: .004, metal: .9 },
      chrome:   { rep: [1, 1], rough: [.05, .12], bump: null, metal: 1 },
      rubber:   { rep: [2, 2], rough: [.75, .95], bump: (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); noise(c, w, h, 9000, .25, [1, 3]); }, bs: .01, metal: 0 },
      plastic:  { rep: [2, 2], rough: [.4, .6], bump: (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); noise(c, w, h, 12000, .12, [1, 2]); }, bs: .004, metal: 0 },
      concrete: { rep: [.5, .5], rough: [.8, 1], col: (c, w, h, b) => { c.fillStyle = b; c.fillRect(0, 0, w, h); noise(c, w, h, 14000, .08, [1, 4]); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(40,35,30,${E.R2(.03, .1)})`; c.beginPath(); c.arc(E.R2(0, w), E.R2(0, h), E.R2(10, 60), 0, 7); c.fill(); } },
                  bump: (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); noise(c, w, h, 16000, .3, [1, 4]); }, bs: .02, metal: 0 },
      asphalt:  { rep: [.5, .5], rough: [.85, 1], col: (c, w, h, b) => { c.fillStyle = b; c.fillRect(0, 0, w, h); noise(c, w, h, 30000, .25, [1, 3]); }, bump: (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); noise(c, w, h, 30000, .5, [1, 3]); }, bs: .02, metal: 0 },
      wood:     { rep: [1, 1], rough: [.55, .8], col: (c, w, h, b) => { c.fillStyle = b; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { c.fillStyle = `rgba(60,35,15,${(.5 + .5 * Math.sin(y * .09 + Math.sin(y * .013) * 4)) * .25})`; c.fillRect(0, y, w, 2); } },
                  bump: (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { const v = 100 + Math.floor(E.R2(0, 60)); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, y, w, 1); } }, bs: .01, metal: 0 },
      fabric:   { rep: [6, 6], rough: [.7, .85], bump: (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 4) { c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(i, 0, 2, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, i, w, 2); } }, bs: .006, metal: 0, sheen: 1 },
      wicker:   { rep: [3, 1.5], rough: [.7, .9], col: (c, w, h, b) => { c.fillStyle = '#4a2e14'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 32) { const o = (y / 16) % 2 ? 16 : 0, g = c.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, b); g.addColorStop(.5, '#e6c58c'); g.addColorStop(1, '#7a4c22'); c.fillStyle = g; c.fillRect(x + o + 1, y + 1, 28, 14); } },
                  bump: (c, w, h) => { c.fillStyle = '#202020'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 32) { const o = (y / 16) % 2 ? 16 : 0, g = c.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, '#606060'); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, '#606060'); c.fillStyle = g; c.fillRect(x + o + 1, y + 1, 28, 14); } }, bs: .03, metal: 0 },
      rust:     { rep: [1, 1], rough: [.6, .95], col: (c, w, h, b) => { c.fillStyle = b; c.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${E.R2(120, 170)},${E.R2(55, 80)},20,${E.R2(.05, .25)})`; c.beginPath(); c.arc(E.R2(0, w), E.R2(0, h), E.R2(4, 30), 0, 7); c.fill(); } },
                  bump: (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); noise(c, w, h, 12000, .3, [1, 5]); }, bs: .01, metal: .5 },
      leather:  { rep: [2, 2], rough: [.45, .65], bump: (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); noise(c, w, h, 8000, .2, [2, 5]); }, bs: .008, metal: 0 },
      carbon:   { rep: [8, 8], rough: [.2, .35], col: (c, w, h, b) => { c.fillStyle = '#111317'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { c.fillStyle = ((x + y) / 16) % 2 ? '#2a2e35' : '#16181c'; c.fillRect(x, y, 16, 16); } }, bump: null, metal: .2, clear: 1 },
    };
    K.real = function (kind, color, o) {
      o = Object.assign({}, o || {}); const g = GEN[kind] || GEN.plastic, rep = o.repeat || g.rep, dirt = o.dirt || 0; delete o.repeat; delete o.dirt;
      const base = '#' + new T.Color(color == null ? 0x9aa0a6 : color).getHexString();
      const m = { color: g.col ? 0xffffff : (color == null ? 0x9aa0a6 : color), metalness: g.metal, envMap: K.env, envMapIntensity: g.metal > .5 ? 1.1 : .35 };
      if (g.col) m.map = tex(kind + base, (c, w, h) => g.col(c, w, h, base), rep);
      else if (dirt > 0) m.map = tex('dirt' + base + dirt, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(50,40,30,${E.R2(0, .08) * dirt})`; c.beginPath(); c.arc(E.R2(0, w), E.R2(0, h), E.R2(5, 40), 0, 7); c.fill(); } }, rep);
      if (m.map) m.color = 0xffffff;
      m.roughnessMap = tex('r' + kind, (c, w, h) => { const a = g.rough; c.fillStyle = `rgb(${a[0] * 255},${a[0] * 255},${a[0] * 255})`; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = Math.floor(E.R2(a[0], a[1]) * 255); c.fillStyle = `rgba(${v},${v},${v},.5)`; c.fillRect(E.R2(0, w), E.R2(0, h), 3, 3); } }, rep);
      m.roughness = 1;
      if (g.bump) { m.bumpMap = tex('b' + kind, g.bump, rep); m.bumpScale = g.bs; }
      if (g.clear) { m.clearcoat = 1; m.clearcoatRoughness = .08; }
      return g.clear ? new T.MeshPhysicalMaterial(Object.assign(m, o)) : new T.MeshStandardMaterial(Object.assign(m, o));
    };
    /* K.bevelBox(w, h, d, r) rounded/bevelled box with clean UVs; K.panelLine(parent, a, b) a thin dark seam groove between two points */
    K.bevelBox = (w, h, d, r) => new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r || .02, Math.min(w, h, d) / 2 - .001));
    K.panelLine = (parent, a, b, mat) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
      const m = E.mesh(new T.CylinderGeometry(.004, .004, L, 4), mat || E.std(0x15171a, { roughness: .9 }), parent, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); m.userData.noOutline = true; m.castShadow = false; return m; };

    /* ----- detail: grass tufts, flower beds, distant hills and tree line, rim light ----- */
    {
      const n = 5000, tuft = new T.ConeGeometry(.035, .16, 3); tuft.translate(0, .08, 0);
      const im = new T.InstancedMesh(tuft, new T.MeshStandardMaterial({ roughness: .9, flatShading: true }), n); const mx = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color();
      let k = 0; for (let i = 0; i < n * 3 && k < n; i++) { const x = E.R2(-45, 55), z = E.R2(-14, 40); const inPool = Math.abs(x - K.POOL[0]) < 6 && Math.abs(z - K.POOL[2]) < 4.5, inRiver = opts.river && z < -30;
        if (inPool || inRiver || (Math.abs(x) < 3 && Math.abs(z - 2) < 3)) continue; const sc = E.R2(.6, 1.4);
        mx.compose(new T.Vector3(x, 0, z), q.setFromAxisAngle(new T.Vector3(0, 1, 0), E.R2(0, 6)), new T.Vector3(sc, sc * E.R2(.8, 1.3), sc)); im.setMatrixAt(k, mx); im.castShadow = false;
        im.setColorAt(k, c.setHSL(E.R2(.26, .31), E.R2(.5, .62), E.R2(.24, .32))); k++; }
      im.count = k; im.receiveShadow = true; g.add(im);
      const fl = new T.InstancedMesh(new T.IcosahedronGeometry(.06, 0), new T.MeshStandardMaterial({ roughness: .6 }), 700); let f = 0;
      const beds = [[-15.3, -14, -15.3, 16], [-16, 15.3, 12, 15.3], [11.3, 16, 11.3, -14], [29.3, 16, 29.3, -10]];
      beds.forEach(b => { for (let i = 0; i < 170 && f < 700; i++) { const u = Math.random(), x = E.lp(b[0], b[2], E.rnd()) + E.R2(-.4, .4), z = E.lp(b[1], b[3], E.rnd()) + E.R2(-.4, .4);
        mx.compose(new T.Vector3(x, E.R2(.2, .5), z), q, new T.Vector3(1, 1, 1)); fl.setMatrixAt(f, mx); fl.setColorAt(f, c.set(E.pick([0xff5d8f, 0xffd23f, 0xffffff, 0xff7a3d, 0xb36bff]))); f++; } });
      fl.count = f; g.add(fl);
      const hm = [E.std(0x6fae5a, { roughness: 1, flatShading: true }), E.std(0x5e9e52, { roughness: 1, flatShading: true }), E.std(0x7dbb66, { roughness: 1, flatShading: true })];
      for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + E.R2(-.1, .1), r = E.R2(330, 420); const m = E.mesh(new T.IcosahedronGeometry(1, 2), hm[i % 3], g, Math.cos(a) * r, -8, Math.sin(a) * r);
        m.scale.set(E.R2(80, 140), E.R2(25, 55), E.R2(60, 100)); m.castShadow = false; }
      const tl = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ roughness: .9, flatShading: true }), 260); let ti = 0;
      for (let i = 0; i < 260; i++) { const a = E.R2(0, Math.PI * 2), r = E.R2(140, 220), s2 = E.R2(5, 9); mx.compose(new T.Vector3(Math.cos(a) * r, s2 * .7, Math.sin(a) * r), q, new T.Vector3(s2, s2 * 1.2, s2)); tl.setMatrixAt(ti, mx); tl.setColorAt(ti, c.setHSL(E.R2(.27, .33), .45, E.R2(.24, .34))); ti++; }
      g.add(tl);
      const rim = new T.DirectionalLight(0xbfd8ff, .18); rim.position.set(-30, 25, -40); g.add(rim);
      const sunDisc = new T.Mesh(new T.CircleGeometry(40, 32), new T.MeshBasicMaterial({ color: 0xfff6d8, fog: false, transparent: true, opacity: .9 })); sunDisc.position.set(600, 700, 500); sunDisc.lookAt(0, 0, 0); g.add(sunDisc);
    }

    /* ----- optional river behind your house: ground with a carved channel, moving water ----- */
    if (opts.river) {
      const W = 36, D = 7, z0 = K.RIVER;
      const gg = new T.PlaneGeometry(1400, 1400, 280, 280); gg.rotateX(-Math.PI / 2); const pp = gg.attributes.position;
      for (let i = 0; i < pp.count; i++) { const z = pp.getZ(i), d = Math.abs(z - z0); const bank = E.ss(W / 2 + 6, W / 2 - 2, d); pp.setY(i, -D * bank); }
      gg.computeVertexNormals();
      const ground = new T.Mesh(gg, K.grass); ground.receiveShadow = true; g.add(ground);
      const bed = E.mesh(new T.PlaneGeometry(1400, W + 4), E.std(0x8a7350, { roughness: 1 }), g, 0, -D + .05, z0); bed.rotation.x = -Math.PI / 2;
      K.riverWater = new T.Mesh(new T.PlaneGeometry(1400, W + 8, 200, 8), new T.MeshStandardMaterial({ color: 0x2a7fb8, roughness: .12, metalness: .15, emissive: 0x0a3f62, emissiveIntensity: .25, transparent: true, opacity: .9 }));
      K.riverWater.rotation.x = -Math.PI / 2; K.riverWater.position.set(0, -2.2, z0); g.add(K.riverWater);
      K.riverY = -2.2; K.RIVER_W = W;
      K.ripples = E.particles(500, { color: 0xffffff, size: .35, opacity: .5 }); g.add(K.ripples.pts);
      K.flowRiver = t => K.ripples.set(s => [((s[0] * 300 + t * 3) % 300) - 150, K.riverY + .05, z0 + (s[1] - .5) * W * .9]);
    }

    /* ----- Jacob ----- */
    K.makeJacob = (o) => { const p = E.person(Object.assign({ shirt: 0x2fae57, pants: 0x3a3f4a, shoes: 0xf2f2f2, hair: 0x2a1a10, skin: 0xc98d62, head: .9, real: true }, o || {})); K.outline(p.root, .008); return p; };   // realistic proportions (head 1.0), stylised colours
    K.j = K.makeJacob(); g.add(K.j.root);
    K.jacob = (x, z, ry, pose, face, t, y) => { K.j.root.visible = true; K.j.root.position.set(x, y || 0, z); K.j.root.rotation.set(0, ry, 0); K.j.pose(pose, t); K.j.face(face, t); return K.j; };
    /* K.walk(p, a, b, s, opts): walk person p (K.j or a K.makeJacob) from a [x,z] to b [x,z], starting s0 = opts.start seconds into the
       shot, at opts.speed m/s (default 1.2). The step cycle is locked to the distance covered (no foot sliding), the body eases in and
       out of the walk, turns to face where it goes, then stands (or opts.end pose) and faces opts.faceTo (rad) when it arrives. */
    K.walk = (p, a, b, s, o) => { o = o || {}; const sp = o.speed || 1.2, L = Math.hypot(b[0] - a[0], b[1] - a[1]), dur = L / sp + .5, tt = Math.max(0, s - (o.start || 0));
      const k = E.smooth(Math.min(1, tt / dur)), d = k * L, h = Math.atan2(b[0] - a[0], b[1] - a[1]), moving = tt > 0 && tt < dur;
      p.root.visible = true; p.root.position.set(E.lp(a[0], b[0], k), o.y || 0, E.lp(a[1], b[1], k));
      const arr = E.cl((tt - dur + .4) / .5, 0, 1), fh = o.faceTo == null ? h : o.faceTo; let dh = ((fh - h + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      p.root.rotation.set(0, h + dh * E.smooth(arr), 0);
      if (moving) p.pose(o.run ? 'run' : 'walk', d / (o.run ? 2.2 : 1.45) * 2 * Math.PI / (o.run ? 9.5 : 5.6)); else p.pose(tt <= 0 ? (o.startPose || 'stand') : (o.end || 'stand'), E.t);
      p.face(o.face || 'calm', E.t); return p; };

    /* ----- effects ----- */
    const P = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    K.fire = P(1400, { color: 0xffa12a, size: .3, opacity: .9, additive: true });
    K.core = P(500, { color: 0xfff1b0, size: .18, opacity: 1, additive: true });
    K.smk = P(500, { color: 0xe9e9e9, size: 1.3, opacity: .4 });
    K.spl = P(700, { color: 0xe9f8ff, size: .22, opacity: .95 });
    K.lv = P(400, { color: 0xc7d84a, size: .16, opacity: 1 });
    K.dst = P(400, { color: 0xc9b48a, size: .8, opacity: .5 });
    K.fx = [K.fire, K.core, K.smk, K.spl, K.lv, K.dst];
    K.flame = function (origin, dir, mode, k, t) {
      const on = k > 0; K.fire.pts.visible = K.core.pts.visible = on; if (!on) return;
      const d = dir.clone().normalize(), up = Math.abs(d.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), a1 = V().crossVectors(d, up).normalize(), a2 = V().crossVectors(d, a1);
      const L = mode === 'jet' ? 3.2 : mode === 'small' ? .5 : 1.8, sz = mode === 'small' ? .25 : 1;
      const place = (s, spread, len, speed) => { const ph = (s[0] + t * speed * (.8 + s[1] * .4)) % 1, ang = s[2] * 6.283;
        const rr = spread * (.25 + ph * .6) * Math.sqrt(s[3]);
        if (mode === 'spray') { const out = V(Math.cos(ang), (s[1] - .3) * .8, Math.sin(ang)).normalize(); const p = origin.clone().addScaledVector(out, ph * len * 1.4 * k).addScaledVector(d, ph * .4); return [p.x, p.y, p.z]; }
        const p = origin.clone().addScaledVector(d, ph * len * k).addScaledVector(a1, Math.cos(ang) * rr).addScaledVector(a2, Math.sin(ang) * rr); return [p.x, p.y, p.z]; };
      K.fire.set(s => place(s, (mode === 'jet' ? .32 : .5) * sz, L, 2.2));
      K.core.set(s => place(s, (mode === 'jet' ? .12 : .25) * sz, L * .55, 3));
      K.fire.pts.material.size = (mode === 'small' ? .12 : mode === 'jet' ? .3 : .26) * (.9 + .1 * Math.sin(t * 40));
      K.core.pts.material.size = mode === 'small' ? .08 : .16;
    };
    K.smoke = function (o, k, t, spread, rise) {
      K.smk.pts.visible = k > 0; if (!k) return; K.smk.pts.material.opacity = .4 * Math.min(1, k);
      K.smk.set(s => { const ph = (s[0] + t * .25) % 1, a = s[1] * 6.283, r = (spread || 4) * ph * (.4 + s[2]); return [o.x + Math.cos(a) * r, o.y + ph * (rise || 1.2) + s[3] * .8, o.z + Math.sin(a) * r]; });
    };
    K.dust = function (o, k, t) {
      K.dst.pts.visible = k > 0; if (!k) return; K.dst.pts.material.opacity = .5 * Math.min(1, k);
      K.dst.set(s => { const ph = (s[0] + t * .6) % 1, a = s[1] * 6.283, r = 2.5 * ph * (.4 + s[2]); return [o.x + Math.cos(a) * r, o.y + ph * .8 * s[3] + .1, o.z + Math.sin(a) * r]; });
    };
    K.splash = function (at, age, scale) {
      K.spl.pts.visible = age > 0 && age < 2.4; if (!K.spl.pts.visible) return; const sc = scale || 1;
      K.spl.set(q => { const a = q[0] * 6.283, v = (1.5 + q[1] * 3) * sc, up = (4 + q[2] * 6) * Math.sqrt(sc), tt = age * (.7 + q[3] * .5);
        return [at[0] + Math.cos(a) * v * tt, Math.max(-.1, up * tt - 6 * tt * tt) + (at[1] || 0) + .1, at[2] + Math.sin(a) * v * tt]; });
    };
    K.leaves = fn => { K.lv.pts.visible = true; K.lv.set(fn); };

    K.reset = function () {
      E.only('yard'); E.scene.background = null; E.scene.fog = K.fog;
      K.j.root.visible = false; K.j.root.rotation.set(0, 0, 0); K.j.root.scale.setScalar(1);
      K.fx.forEach(p => p.pts.visible = false);
      K.props.forEach(p => p.visible = false);
      if (opts.river) K.flowRiver(E.t);
    };
    /* register a prop group (added to the scene, hidden by every K.reset()) */
    K.prop = function (grp) { E.scene.add(grp); grp.visible = false; K.props.push(grp); return grp; };
    return K;
  };
})();
