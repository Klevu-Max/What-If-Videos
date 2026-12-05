/* What if you got stuck in quicksand as the tide came in? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};

  // sand height: flat near the person, sloping down toward the sea (-z), rippled, with winding tidal channels
  function SH(E, x, z) {
    const r = Math.hypot(x, z);
    let h = z * .011 - E.ss(-55, -150, z) * 3.2;
    h += E.fbm3(x * .018, z * .018, 1.3, 4) * 1.1 * E.ss(6, 40, r);
    const c = Math.abs(E.fbm3(x * .012 + 4, z * .016, 7.1, 4)); // channel network
    h -= E.ss(.09, .0, c) * 1.0 * E.ss(7, 22, r);
    const wx = x + E.fbm3(x * .08, z * .08, 2.2, 2) * 3;
    h += Math.sin(wx * 1.4 + z * .35) * .045 * (.6 + .4 * E.fbm3(x * .05, z * .05, 9, 2)) * E.ss(1.8, 3.2, r); // wave ripples
    h -= .12 * E.ss(2.2, 1.5, r); // the quicksand hollow (covered by the patch mesh)
    return h;
  }
  function vcolor(geo, f) { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; } geo.setAttribute('color', new T.BufferAttribute(c, 3)); }
  function blobGeo(E, seed, det, flat) { // noise-displaced irregular lump
    const g = new T.IcosahedronGeometry(1, det || 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + E.fbm3(x * 1.5 + seed, y * 1.5, z * 1.5, 4) * .5; p.setXYZ(i, x * n, y * n * (flat || .6), z * n); }
    g.computeVertexNormals(); return g;
  }

  function setup(E) {
    T = E.THREE;
    const g = E.group('flat');
    // sky: warm afternoon -> stormy dusk, with drifting fbm clouds
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { dusk: { value: 0 }, storm: { value: 0 }, time: { value: 0 } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float dusk,storm,time;varying vec3 p;
        float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
        float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        float fb(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(q);q*=2.03;a*=.5;}return s;}
        void main(){vec3 d=normalize(p);float k=smoothstep(-.02,.5,d.y);
          vec3 day=mix(vec3(.93,.86,.74),vec3(.36,.56,.8),k);
          vec3 dk=mix(vec3(.62,.36,.26),vec3(.12,.14,.24),k);
          vec3 c=mix(day,dk,dusk);
          vec2 uv=d.xz/(d.y+.12)*1.6+vec2(time*.02,0.);
          float cl=smoothstep(.45-storm*.25,.85-storm*.2,fb(uv));
          vec3 cc=mix(mix(vec3(1.,.97,.92),vec3(.95,.62,.45),dusk),vec3(.2,.21,.26),storm);
          c=mix(c,cc,cl*smoothstep(-.02,.12,d.y)*(.75+storm*.2));
          c=mix(c,vec3(.17,.18,.22)*(1.-dusk*.4),storm*.45*k);
          gl_FragColor=vec4(c,1.);}` });
    g.add(new T.Mesh(new T.SphereGeometry(1800, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xd9cbb4, 60, 700);
    S.hemi = new T.HemisphereLight(0xfff0dc, 0x5a4a38, .55); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xfff0d6, .9); S.sun.position.set(20, 24, 26); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 120 }); S.sun.shadow.camera.updateProjectionMatrix();
    g.add(S.sun); g.add(S.sun.target);
    S.rim = new T.DirectionalLight(0x9fb4d8, .14); S.rim.position.set(-20, 30, -30); g.add(S.rim);

    // ---- the tidal flat ----
    const sg = new T.PlaneGeometry(320, 270, 300, 250); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, -75);
    { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, SH(E, p.getX(i), p.getZ(i))); sg.computeVertexNormals(); }
    vcolor(sg, (x, y, z) => { const v = E.fbm3(x * .09, z * .09, 5.5, 3), w = E.fbm3(x * .6, z * .6, 8, 2) * .04;
      const wet = E.ss(.25, -.6, y + v * .25), dry = E.ss(.15, .6, y + v * .3);
      let c = [.6 + w, .51 + w, .39 + w];
      c = c.map((q, j) => E.lp(q, [.37, .33, .28][j], wet)); c = c.map((q, j) => E.lp(q, [.76, .67, .53][j], dry * .7));
      const weed = E.ss(.55, .7, E.fbm3(x * .05 + 3, z * .05, 1, 3) + .4) * E.ss(4, 9, Math.hypot(x, z)); // green algae film
      return c.map((q, j) => E.lp(q, [.33, .38, .24][j], weed * .5)); });
    const sandTex = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const s = E.rnd(); c.fillStyle = s < .5 ? `rgba(90,70,50,${E.rnd() * .18})` : `rgba(255,250,240,${E.rnd() * .35})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1 + E.rnd() * 1.5, 1 + E.rnd() * 1.5); }
      for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(80,60,40,${.05 + E.rnd() * .08})`; c.lineWidth = 2; c.beginPath(); const x = E.rnd() * w, y = E.rnd() * h; c.arc(x, y, 3 + E.rnd() * 6, 0, 6.283); c.stroke(); } });
    sandTex.wrapS = sandTex.wrapT = T.RepeatWrapping; sandTex.repeat.set(110, 95);
    S.sand = new T.Mesh(sg, new T.MeshStandardMaterial({ vertexColors: true, map: sandTex, roughness: .88, metalness: 0 })); S.sand.receiveShadow = true; g.add(S.sand);

    // the quicksand patch: glossy, liquefied, rippling when you struggle
    // densify the circle with a polar grid
    const pgg = new T.RingGeometry(.02, 2.1, 128, 40); pgg.rotateX(-Math.PI / 2);
    S.patch = new T.Mesh(pgg, new T.MeshStandardMaterial({ vertexColors: true, map: (() => { const t = sandTex.clone(); t.needsUpdate = true; t.repeat.set(6, 6); return t; })(), roughness: .7, metalness: 0 })); S.patch.receiveShadow = true; g.add(S.patch);
    S.patchBase = pgg.attributes.position.array.slice();
    vcolor(pgg, (x, y, z) => { const r = Math.hypot(x, z), e = E.ss(1.2, 2.05, r), v = E.fbm3(x * 2, z * 2, 3, 3) * .06;
      return [E.lp(.4 + v, .5, e), E.lp(.34 + v, .43, e), E.lp(.27 + v, .33, e)]; });
    // mud heaped round the body at the surface
    const mudM = E.std(0x3e3226, { roughness: .5 });
    S.mud = new T.Group(); g.add(S.mud);
    { const rg = new T.TorusGeometry(.26, .07, 18, 64), p = rg.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + E.fbm3(x * 5, y * 5, z * 5, 4) * .7; p.setXYZ(i, x * (1 + (n - 1) * .25), y * n * .6, z * n); }
      rg.computeVertexNormals(); const m = E.mesh(rg, mudM, S.mud, 0, 0, 0); m.rotation.x = Math.PI / 2; m.scale.set(1, .82, 1); }
    for (let i = 0; i < 14; i++) { const a = E.R2(0, 6.283), d = E.R2(.4, 1.3), s = E.R2(.04, .12); const m = E.mesh(blobGeo(E, i * 2.3, 3, .45), mudM, S.mud, Math.cos(a) * d, .01, Math.sin(a) * d); m.scale.setScalar(s); m.rotation.y = a; }

    // footprints leading to the patch
    const fpG = blobGeo(E, 9, 2, .5), fpM = new T.MeshStandardMaterial({ color: 0x4a3c2d, roughness: .3 });
    for (let i = 0; i < 26; i++) { const x = -2.4 - i * .62, z = (i % 2 ? .14 : -.14) + Math.sin(x * .2) * .3; const m = E.mesh(fpG, fpM, g, x, SH(E, x, z) - .012, z); m.scale.set(.15, .03, .075); m.castShadow = false; }

    // driftwood log with bark texture, stubs and a knot
    const bark = E.canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#8b7a66'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(${50 + E.rnd() * 40},${40 + E.rnd() * 30},30,${.25 + E.rnd() * .4})`; c.lineWidth = 1 + E.rnd() * 3; const x = E.rnd() * w; c.beginPath(); c.moveTo(x, 0); for (let y = 0; y < h; y += 16) c.lineTo(x + Math.sin(y * .03 + x) * 6, y); c.stroke(); }
      for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(230,220,200,${E.rnd() * .25})`; c.fillRect(E.rnd() * w, E.rnd() * h, 3, 8); } });
    const woodM = new T.MeshStandardMaterial({ map: bark, roughness: .9, color: 0xd8cbb8 });
    function log(x, z, len, rad, ry, seed) {
      const lg = new T.Group(); lg.position.set(x, SH(E, x, z) + rad * .6, z); lg.rotation.set(0, ry, .05); g.add(lg);
      const cg = new T.CylinderGeometry(rad * .8, rad, len, 20, 24), p = cg.attributes.position;
      for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), n = 1 + E.fbm3(X * 3 + seed, Y * .8, Z * 3, 3) * .28; p.setXYZ(i, X * n, Y + Math.sin(Y * .8 + seed) * 0, Z * n); }
      cg.computeVertexNormals(); const m = E.mesh(cg, woodM, lg, 0, 0, 0); m.rotation.z = Math.PI / 2;
      [[.3, .7, 1], [-.25, -.9, -1], [.1, .2, 1]].forEach((q, i) => { const b = E.mesh(new T.CylinderGeometry(rad * .15, rad * .3, rad * 2.2, 8), woodM, lg, len * q[0], rad * .4, q[2] * rad * .4); b.rotation.set(q[1], 0, q[2] * .9); });
      E.mesh(new T.TorusGeometry(rad * .2, rad * .07, 8, 16), E.std(0x4a3a2a, { roughness: .9 }), lg, -len * .1, 0, rad * .92);
      // root ball at one end
      for (let k = 0; k < 6; k++) { const r = E.mesh(new T.CylinderGeometry(rad * .06, rad * .18, rad * 2, 6), woodM, lg, -len / 2 - rad * .2, 0, 0); r.rotation.set(k, k * 1.1, 1.2 + k * .3); r.position.y += Math.sin(k) * rad * .4; }
      return lg;
    }
    log(-3.4, 2.2, 2.6, .2, .5, 1); log(9, -6, 4, .3, -.3, 2); log(-14, -10, 3, .24, 1.2, 3);

    // shells: ribbed cockles and striped razor shells, scattered
    const cockTex = E.canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#e8dccb'; c.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? 'rgba(150,120,90,.5)' : 'rgba(255,255,255,.4)'; c.fillRect(i * w / 18, 0, w / 36, h); } for (let y = 0; y < h; y += 12) { c.fillStyle = 'rgba(120,90,60,.25)'; c.fillRect(0, y, w, 2); } });
    const cockG = new T.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), cockM = new T.MeshStandardMaterial({ map: cockTex, roughness: .5 });
    const razTex = E.canvasTex(128, 32, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d9cbb0'); gr.addColorStop(.5, '#8a6a4f'); gr.addColorStop(1, '#5c4a3e'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 7) { c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x, 0, 2, h); } });
    const razG = new T.RoundedBoxGeometry(1, .12, .22, 2, .05), razM = new T.MeshStandardMaterial({ map: razTex, roughness: .35 });
    for (let i = 0; i < 320; i++) { const a = E.R2(0, 6.283), d = E.R2(2.3, 14), x = Math.cos(a) * d, z = Math.sin(a) * d * .9 - 1;
      if (E.rnd() < .65) { const s = E.R2(.035, .06), m = E.mesh(cockG, cockM, g, x, SH(E, x, z) - .005, z); m.scale.set(s, s * .55, s * 1.1); m.rotation.set(E.rnd() < .3 ? Math.PI : 0, E.R2(0, 6), 0); m.castShadow = false; }
      else { const s = E.R2(.12, .2), m = E.mesh(razG, razM, g, x, SH(E, x, z) + .005, z); m.scale.set(s, s, s); m.rotation.y = E.R2(0, 6); m.castShadow = false; } }
    // worm casts: little coils of sand
    const castM = E.std(0x7a6650, { roughness: .9 });
    for (let i = 0; i < 140; i++) { const a = E.R2(0, 6.283), d = E.R2(2.3, 12), x = Math.cos(a) * d, z = Math.sin(a) * d;
      const pts = []; for (let k = 0; k < 40; k++) { const u = k / 40, aa = u * 14 + i; pts.push(new T.Vector3(Math.cos(aa) * (.05 - u * .03), u * .035, Math.sin(aa) * (.05 - u * .03))); }
      const m = E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .012, 5), castM, g, x, SH(E, x, z), z); m.castShadow = false; }
    // bladderwrack seaweed strands with air bladders
    const weedM = E.std(0x4b4a22, { roughness: .35 }), bladM = E.std(0x5b5527, { roughness: .3 });
    for (let i = 0; i < 26; i++) { const a = E.R2(0, 6.283), d = E.R2(3, 13), x0 = Math.cos(a) * d, z0 = Math.sin(a) * d;
      for (let s = 0; s < 4; s++) { const pts = []; let x = x0, z = z0, an = E.R2(0, 6.283);
        for (let k = 0; k < 7; k++) { pts.push(new T.Vector3(x, SH(E, x, z) + .015, z)); an += E.R2(-.6, .6); x += Math.cos(an) * .12; z += Math.sin(an) * .12; }
        E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .018, 5), weedM, g).scale.y = 1;
        for (let k = 1; k < 6; k += 2) { const b = E.mesh(new T.SphereGeometry(.026, 8, 6), bladM, g, pts[k].x, pts[k].y + .01, pts[k].z); b.scale.set(1.3, .7, 1); } } }

    // old fishing stakes receding across the flats (weathered, with barnacles)
    const stakeTex = E.canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#5e5040'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(30,25,20,${E.rnd() * .5})`; c.fillRect(E.rnd() * w, 0, 1 + E.rnd() * 2, h); }
      const gr = c.createLinearGradient(0, h, 0, h * .55); gr.addColorStop(0, 'rgba(40,60,40,.9)'); gr.addColorStop(1, 'rgba(40,60,40,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(220,215,200,${.4 + E.rnd() * .5})`; c.beginPath(); c.arc(E.rnd() * w, h * .65 + E.rnd() * h * .35, 1.5 + E.rnd() * 2.5, 0, 6.283); c.fill(); } });
    const stakeM = new T.MeshStandardMaterial({ map: stakeTex, roughness: .85 });
    for (let i = 0; i < 34; i++) { const x = 6 + i * 1.6 + Math.sin(i * .7) * .4, z = -4 - i * 3.4; const hh = E.R2(1, 1.9);
      const cg = new T.CylinderGeometry(.07, .1, hh, 9, 6), p = cg.attributes.position; for (let k = 0; k < p.count; k++) { const n = 1 + E.fbm3(p.getX(k) * 9 + i, p.getY(k) * 2, p.getZ(k) * 9, 2) * .35; p.setX(k, p.getX(k) * n); p.setZ(k, p.getZ(k) * n); }
      cg.computeVertexNormals(); const m = E.mesh(cg, stakeM, g, x, SH(E, x, z) + hh / 2 - .2, z); m.rotation.set(E.R2(-.12, .12), E.R2(0, 3), E.R2(-.12, .12)); }

    // warning sign: two posts, a weathered board with a painted message, bolts and a lifebuoy-style ring on a hook
    const signTex = E.canvasTex(512, 384, (c, w, h) => { c.fillStyle = '#f3efe4'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c4161c'; c.fillRect(0, 0, w, 110); c.fillStyle = '#fff'; c.font = '900 84px sans-serif'; c.textAlign = 'center'; c.fillText('DANGER', w / 2, 86);
      c.fillStyle = '#1a1a1a'; c.font = '900 50px sans-serif'; c.fillText('QUICKSAND', w / 2, 180); c.fillText('& FAST TIDES', w / 2, 236);
      c.font = '700 30px sans-serif'; c.fillText('Check tide times', w / 2, 300); c.fillText('before walking out', w / 2, 338);
      for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(120,100,70,${E.rnd() * .18})`; c.fillRect(E.rnd() * w, E.rnd() * h, 2 + E.rnd() * 4, 1 + E.rnd() * 2); }
      c.strokeStyle = '#1a1a1a'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); });
    const sign = new T.Group(); sign.position.set(4.2, SH(E, 4.2, 3.6), 3.6); sign.rotation.y = -.75; g.add(sign); S.sign = sign;
    const postM = new T.MeshStandardMaterial({ map: stakeTex, roughness: .85, color: 0xb0a090 });
    [-.6, .6].forEach(x => E.mesh(new T.RoundedBoxGeometry(.11, 2.4, .11, 2, .02), postM, sign, x, 1.0, -.07));
    E.mesh(new T.RoundedBoxGeometry(1.5, 1.1, .05, 2, .015), new T.MeshStandardMaterial({ map: signTex, roughness: .6 }), sign, 0, 1.55, 0);
    E.mesh(new T.RoundedBoxGeometry(1.56, 1.16, .03, 2, .01), E.std(0x2c2a26, { roughness: .7 }), sign, 0, 1.55, -.03);
    [[-.6, 1.9], [.6, 1.9], [-.6, 1.2], [.6, 1.2]].forEach(q => E.mesh(new T.CylinderGeometry(.018, .018, .03, 8), E.std(0x9aa0a6, { metalness: .8, roughness: .3 }), sign, q[0], q[1], .035).rotation.x = Math.PI / 2);
    E.mesh(new T.RoundedBoxGeometry(1.6, .06, .14, 2, .02), postM, sign, 0, 2.14, .0); // little roof cap

    // headland cliffs and a lighthouse with a keeper's cottage
    const cliffG = (seed) => { const cg = new T.SphereGeometry(1, 140, 70, 0, Math.PI * 2, 0, Math.PI / 2), p = cg.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + E.fbm3(x * 2 + seed, y * 3, z * 2, 5) * .45; const top = Math.pow(y, .35); p.setXYZ(i, x * n, top * (1 + E.fbm3(x * 4, seed, z * 4, 3) * .1), z * n); }
      cg.computeVertexNormals(); const nr = cg.attributes.normal;
      vcolor(cg, (x, y, z, i) => { const up = nr.getY(i), grass = E.ss(.55, .8, up) * E.ss(.75, .95, y), v = E.fbm3(x * 8 + seed, y * 12, z * 8, 3) * .08, strata = Math.sin(y * 40 + E.fbm3(x * 3, y, z * 3, 2) * 6) * .04;
        return [E.lp(.52 + v + strata, .34, grass), E.lp(.46 + v + strata, .44, grass), E.lp(.38 + v + strata, .25, grass)]; }); return cg; };
    const cliffM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
    [[-150, -250, 70, 34, 90, 1], [-260, -300, 90, 46, 110, 2], [170, -330, 120, 40, 90, 3], [330, -260, 90, 30, 80, 4], [-60, -420, 200, 55, 120, 5]].forEach(q => {
      const m = E.mesh(cliffG(q[5] * 3.3), cliffM, g, q[0], -3, q[1]); m.scale.set(q[2], q[3], q[4]); m.castShadow = false; });
    const lh = new T.Group(); lh.position.set(-140, 28, -238); g.add(lh); S.lh = lh;
    const stripeTex = E.canvasTex(64, 256, (c, w, h) => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#c8231f' : '#f4f1ea'; c.fillRect(0, i * h / 4, w, h / 4); } for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(0,0,0,${E.rnd() * .08})`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 6); } });
    { const pts = [[0, 2.2], [1, 2.1], [12, 1.5], [13, 1.65]].map(q => new T.Vector2(q[1], q[0])); E.mesh(new T.LatheGeometry(pts, 28), new T.MeshStandardMaterial({ map: stripeTex, roughness: .6 }), lh); }
    E.mesh(new T.CylinderGeometry(2.1, 2.1, .25, 28), E.std(0x2b2b2b), lh, 0, 13.1, 0);
    for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283; E.mesh(new T.CylinderGeometry(.04, .04, .7, 5), E.std(0x2b2b2b), lh, Math.cos(a) * 2, 13.55, Math.sin(a) * 2); }
    E.mesh(new T.TorusGeometry(2, .05, 6, 40), E.std(0x2b2b2b), lh, 0, 13.9, 0).rotation.x = Math.PI / 2;
    S.lamp = new T.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffd780, emissiveIntensity: .4, roughness: .2 });
    E.mesh(new T.CylinderGeometry(1.1, 1.1, 1.6, 16), S.lamp, lh, 0, 14.1, 0);
    E.mesh(new T.ConeGeometry(1.35, 1.1, 16), E.std(0x2b2b2b), lh, 0, 15.45, 0);
    const cot = new T.Group(); cot.position.set(5, -.5, 2); lh.add(cot);
    const winTex = E.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#ece6da'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { c.fillStyle = '#2e3c4c'; c.fillRect(20 + i * 60, 40, 34, 46); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(20 + i * 60, 40, 34, 46); } });
    E.mesh(new T.BoxGeometry(6, 3, 3.5), new T.MeshStandardMaterial({ map: winTex, roughness: .8 }), cot, 0, 1.5, 0);
    { const rf = new T.CylinderGeometry(2.1, 2.1, 6.4, 3); rf.rotateZ(Math.PI / 2); const m = E.mesh(rf, E.std(0x40464f, { roughness: .7 }), cot, 0, 3.5, 0); m.scale.set(1, .55, 1); }
    // lighthouse beam (dusk)
    S.beam = new T.Mesh(new T.ConeGeometry(9, 160, 24, 1, true), new T.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
    S.beam.geometry.translate(0, -80, 0); S.beamPivot = new T.Group(); S.beamPivot.position.set(0, 14.1, 0); lh.add(S.beamPivot); S.beamPivot.add(S.beam);

    // ---- the sea / tide ----
    const wg = new T.PlaneGeometry(130, 150, 170, 190); wg.rotateX(-Math.PI / 2); wg.translate(0, 0, -45);
    S.waterBase = wg.attributes.position.array.slice();
    S.waterSand = new Float32Array(wg.attributes.position.count); for (let i = 0; i < S.waterSand.length; i++) S.waterSand[i] = SH(E, S.waterBase[i * 3], S.waterBase[i * 3 + 2]);
    S.waterNoise = new Float32Array(wg.attributes.position.count); for (let i = 0; i < S.waterNoise.length; i++) S.waterNoise[i] = E.fbm3(S.waterBase[i * 3] * .3, S.waterBase[i * 3 + 2] * .3, 4.4, 3);
    wg.setAttribute('color', new T.BufferAttribute(new Float32Array(wg.attributes.position.count * 3), 3));
    const envTex = (top, mid, hor) => { const t = E.canvasTex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.47, mid); gr.addColorStop(.5, hor); gr.addColorStop(1, '#202428'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(E.rnd() * w, 10 + E.rnd() * 40, 20 + E.rnd() * 30, 4 + E.rnd() * 5, 0, 0, 6.283); c.fill(); } }); t.mapping = T.EquirectangularReflectionMapping; return t; };
    S.envDay = envTex('#4a6f9a', '#9aa6ae', '#aaa594'); S.envDusk = envTex('#1a1e2c', '#3f3a44', '#8a5a48');
    S.water = new T.Mesh(wg, new T.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .15, envMap: S.envDay, envMapIntensity: 1 })); S.water.receiveShadow = true; g.add(S.water);
    S.sea = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.MeshStandardMaterial({ color: 0x546c72, roughness: .15, metalness: .15, envMap: S.envDay })); S.sea.rotation.x = -Math.PI / 2; g.add(S.sea);

    // gulls: lathe body, head, beak, two shaped wings with dark tips, tail
    const wingShape = new T.Shape(); wingShape.moveTo(0, 0); wingShape.bezierCurveTo(.3, .12, .8, .1, 1.1, -.05); wingShape.lineTo(.9, -.12); wingShape.bezierCurveTo(.6, -.1, .3, -.14, 0, -.2); wingShape.closePath();
    const wingG = new T.ShapeGeometry(wingShape, 12); wingG.rotateX(-Math.PI / 2);
    const wingTex = E.canvasTex(128, 32, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#c9ced4'); gr.addColorStop(.7, '#aeb5bd'); gr.addColorStop(.82, '#1c1c1c'); gr.addColorStop(1, '#1c1c1c'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, 0, 1, h); } });
    { const pos = wingG.attributes.position, uv = wingG.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 1.1, .5); }
    const wingM = new T.MeshStandardMaterial({ map: wingTex, side: T.DoubleSide, roughness: .7 }), whiteM = E.std(0xf4f4f2, { roughness: .6 }), beakM = E.std(0xf0b020, { roughness: .4 });
    const bodyG = new T.LatheGeometry([[0, 0], [.05, .06], [.18, .085], [.32, .07], [.45, .03], [.5, 0]].map(q => new T.Vector2(q[1], q[0])), 14); bodyG.rotateX(Math.PI / 2); bodyG.translate(0, 0, -.25);
    S.gulls = [];
    for (let i = 0; i < 7; i++) { const b = new T.Group(); g.add(b); b.scale.setScalar(1.3);
      E.mesh(bodyG, whiteM, b); E.mesh(new T.SphereGeometry(.07, 12, 10), whiteM, b, 0, .03, .27); const bk = E.mesh(new T.ConeGeometry(.018, .09, 6), beakM, b, 0, .02, .37); bk.rotation.x = Math.PI / 2;
      const wl = new T.Group(), wr = new T.Group(); b.add(wl); b.add(wr); E.mesh(wingG, wingM, wl, 0, 0, .05); const r = E.mesh(wingG, wingM, wr, 0, 0, .05); r.scale.x = -1;
      E.mesh(new T.ConeGeometry(.06, .16, 4), E.std(0xe6e8ea), b, 0, 0, -.28).rotation.x = -Math.PI / 2;
      S.gulls.push({ b, wl, wr, ph: i * 1.7, r: E.R2(14, 30), h: E.R2(7, 14), c: [E.R2(-15, 15), E.R2(-30, -8)], sp: E.R2(.12, .22) * (i % 2 ? 1 : -1) }); }

    // the person
    S.p = E.person({ shirt: 0xd9643a, pants: 0x2f4a72, hair: 0x5a3a20, skin: 0xd9a27c, shoes: 0xe8e8e8 });
    g.add(S.p.root);
    // cap and a small backpack strap detail
    const cap = E.mesh(new T.SphereGeometry(.165, 24, 14, 0, Math.PI * 2, 0, Math.PI * .5), E.std(0x23395b, { roughness: .8 }), S.p.head, 0, .04, -.01); cap.scale.set(1, .9, 1.05);
    const brim = E.mesh(new T.CylinderGeometry(.13, .13, .015, 20, 1, false, -Math.PI / 2, Math.PI), E.std(0x23395b, { roughness: .8 }), S.p.head, 0, .06, .08); brim.scale.set(1, 1, 1.1);
    [-1, 1].forEach(s => { const st = E.mesh(new T.BoxGeometry(.045, .5, .02), E.std(0x222222), S.p.spine, s * .1, .28, .18); st.rotation.x = -.08; });

    // particles: mud splash, sweat glints, rain, foam
    S.splash = E.particles(300, { color: 0x4a3a2a, size: .06, opacity: .9 }); g.add(S.splash.pts);
    S.rain = E.particles(2200, { color: 0xdde6f0, size: .05, opacity: .5 }); g.add(S.rain.pts);
    S.foam = E.particles(260, { color: 0xe8eee8, size: .045, opacity: .4 }); g.add(S.foam.pts);
    S.bub = E.particles(40, { color: 0x6b5a46, size: .05, opacity: .8 }); g.add(S.bub.pts);
  }

  /* ---------- per-frame ---------- */
  const B = i => TL.beats[i];
  // tod: 0 bright afternoon -> 1 stormy dusk; lvl: water level; rain 0..1
  function world(E, tod, lvl, rain, agit) {
    E.only('flat'); const t = E.t;
    const dusk = E.ss(.25, 1, tod), storm = E.ss(.45, 1, tod);
    S.sky.uniforms.dusk.value = dusk; S.sky.uniforms.storm.value = storm; S.sky.uniforms.time.value = t;
    E.scene.fog.color.copy(new T.Color(0xd9cbb4).lerp(new T.Color(0x2c2f3a), dusk));
    E.scene.fog.far = 700 - storm * 380; E.scene.fog.near = 60 - storm * 40;
    S.hemi.intensity = .55 - dusk * .1; S.hemi.color.copy(new T.Color(0xfff0dc).lerp(new T.Color(0x8a94b0), dusk));
    S.sun.intensity = .9 - dusk * .4 - storm * .2; S.sun.color.copy(new T.Color(0xfff0d6).lerp(new T.Color(0xff9a5a), Math.min(1, dusk * 1.3)).lerp(new T.Color(0x9aa8c8), storm * .6));
    S.sun.position.set(20 + dusk * 6, 24 - dusk * 13, 26 - dusk * 8); S.sun.target.position.set(0, 0, 0);
    E.tint = [1 + (.04 - storm * .14) * (1 - storm) - storm * .08, 1 - storm * .06, 1 + storm * .1];
    S.lamp.emissiveIntensity = .3 + dusk * 2.2; S.beam.material.opacity = E.ss(.5, 1, tod) * .12; S.beam.rotation.set(Math.PI / 2, 0, 0); S.beamPivot.rotation.y = t * 1.2;
    // water
    const a = S.water.geometry.attributes.position, col = S.water.geometry.attributes.color, b = S.waterBase, amp = .03 + storm * .05;
    const deep = new T.Color(0x3f5a63).lerp(new T.Color(0x29343d), storm), shallow = new T.Color(0x6b7a6a).lerp(new T.Color(0x56625e), storm);
    for (let i = 0; i < a.count; i++) { const x = b[i * 3], z = b[i * 3 + 2];
      const w = Math.sin(x * .9 + t * 1.7 + z * .3) * amp + Math.sin(z * 1.3 - t * 2.1) * amp * .7 + S.waterNoise[i] * amp;
      const y = lvl + w; a.array[i * 3 + 1] = y;
      const d = y - S.waterSand[i], foam = E.ss(.05, .0, d) * (.5 + .5 * Math.sin(S.waterNoise[i] * 20 + t * 2)) * .8 , sh = E.ss(.6, .05, d);
      const r = E.lp(deep.r, shallow.r, sh), gg = E.lp(deep.g, shallow.g, sh), bb = E.lp(deep.b, shallow.b, sh);
      col.array[i * 3] = E.lp(r, .93, foam); col.array[i * 3 + 1] = E.lp(gg, .94, foam); col.array[i * 3 + 2] = E.lp(bb, .92, foam); }
    a.needsUpdate = true; col.needsUpdate = true; S.water.geometry.computeVertexNormals();
    S.water.material.envMap = tod > .5 ? S.envDusk : S.envDay; S.sea.material.envMap = S.water.material.envMap; S.water.material.envMapIntensity = .65 + storm * .2;
    S.sea.position.y = lvl - .09; S.sea.material.color.copy(deep);
    // quicksand patch ripples
    const pa = S.patch.geometry.attributes.position, pb = S.patchBase;
    for (let i = 0; i < pa.count; i++) { const x = pb[i * 3], z = pb[i * 3 + 2], r = Math.hypot(x, z);
      pa.array[i * 3 + 1] = -.03 + Math.sin(r * 9 - t * 7) * .012 * agit * E.ss(1.9, .4, r) + E.ss(1.5, 2.1, r) * .025 + E.fbm3(x * 1.5, z * 1.5, 2, 2) * .012; }
    pa.needsUpdate = true; S.patch.geometry.computeVertexNormals();
    // gulls
    S.gulls.forEach(o => { const an = t * o.sp + o.ph; o.b.position.set(o.c[0] + Math.cos(an) * o.r, o.h + Math.sin(t * .7 + o.ph) * .6, o.c[1] + Math.sin(an) * o.r); o.b.rotation.set(0, -an + (o.sp > 0 ? 0 : Math.PI), (o.sp > 0 ? 1 : -1) * .3);
      const f = Math.sin(t * 7 + o.ph) * .55; o.wl.rotation.z = f; o.wr.rotation.z = -f; });
    // rain
    const c = E.cam.position; S.rain.pts.visible = rain > 0; S.rain.pts.material.opacity = .55 * rain;
    S.rain.set(s => { const y = 14 - ((s[1] * 14 + t * (9 + s[3] * 3)) % 14); return [c.x + (s[0] - .5) * 26 + y * .25, y - 2, c.z - 2 - s[2] * 22]; });
  }
  // depth: how far the person has sunk (0 standing on the sand .. 1 waist deep)
  function person(E, depth, pose, face, rotY, lvl) {
    const y = -.92 * depth; S.p.root.position.set(0, y, 0); S.p.root.rotation.set(0, rotY == null ? .5 : rotY, 0);
    if (pose) S.p.pose(pose, E.t); if (face) S.p.face(face, E.t);
    S.mud.visible = depth > .05; S.mud.position.y = 0; S.mud.scale.setScalar(.7 + depth * .3);
    const t = E.t, wl = lvl == null ? -2 : lvl;
    S.foam.pts.visible = wl > -.05;
    S.foam.set(s => { const a = s[0] * 6.283 + t * (.2 + s[1] * .3), r = .24 + s[2] * s[2] * .7 + Math.sin(t * 2 + s[3] * 9) * .03; return [Math.cos(a) * r, wl + .04 + Math.sin(t * 3 + s[0] * 20) * .02, Math.sin(a) * r * .85]; });
    S.bub.pts.visible = wl < 0;
    S.bub.set(s => { const ph = (t * .6 + s[0]) % 1, a = s[1] * 6.283, r = .35 + s[2] * 1.4; return [Math.cos(a) * r, .01 + Math.sin(ph * 3.14) * .02, Math.sin(a) * r]; });
  }
  function splash(E, k) { S.splash.pts.visible = k > 0; const t = E.t;
    S.splash.set(s => { const per = .9, ph = ((t + s[0] * per) % per) / per, a = s[1] * 6.283, v = .6 + s[2] * 1.2;
      return [Math.cos(a) * (.25 + v * ph * .5), Math.max(0, (1.6 + s[3]) * ph - 3 * ph * ph) * k, Math.sin(a) * (.25 + v * ph * .5)]; }); }
  function blend(E, from, to, bi, dur, face) { const w = E.ss(0, dur || 1.5, E.t - B(bi).t0); S.p.mix([[from, 1 - w], [to, w]], E.t); if (face) S.p.face(face, E.t); }
  const dep = (E, bi, a, b, dur) => E.lp(a, b, E.easeOut(E.cl((E.t - B(bi).t0) / (dur || (B(bi).t1 - B(bi).t0)), 0, 1)));
  const LOW = -.95;
  const lvlAt = (E, bi, a, b) => E.lp(a, b, E.ss(B(bi).t0, B(bi).t1, E.t));

  const beats = [
    [ // hook: walking out across the flats at low tide
      (E, u, s) => { world(E, 0, LOW, 0, 0); const x = -2.4 + u * 1.9; S.p.root.position.set(x, 0, 0); S.p.root.rotation.set(0, Math.PI / 2, 0); S.p.pose('walk', E.t); S.p.face('calm', E.t);
        S.mud.visible = false; S.foam.pts.visible = false; S.bub.pts.visible = false; splash(E, 0);
        E.move([x + 4.8, 1.9, 4.6], [x + 4.2, 1.8, 4.2], [x - .4, 1, 0], [x - .2, 1, 0], E.ease(u), 50); },
      (E, u, s) => { world(E, 0, LOW, 0, .6); const k = E.ss(0, .5, s); S.p.root.position.set(-.5 + k * .5, -.28 * E.easeOut(E.cl(s / 1.6, 0, 1)), 0); S.p.root.rotation.set(0, Math.PI / 2 - k * 1.1, 0);
        S.p.mix([['walk', 1 - k], ['panic', k]], E.t); S.p.face(s > .3 ? 'shock' : 'calm', E.t); S.mud.visible = s > .3; S.mud.scale.setScalar(.7); S.foam.pts.visible = false; S.bub.pts.visible = false; splash(E, E.ss(.2, .6, s) * .5);
        E.move([3.2, 1.3, 3.6], [2.9, 1.2, 3.3], [0, .55, 0], [0, .5, 0], E.ease(u), 50); }
    ],
    [ // seconds: struggling, sinking faster
      (E, u, s) => { world(E, .03, LOW, 0, 1); person(E, dep(E, 1, .3, .7), 'panic', 'scared', .6); splash(E, 1);
        E.move([-2.8, 1.4, 2.9], [-2.4, 1.3, 2.6], [0, .45, 0], [0, .4, 0], E.ease(u), 50); },
      (E, u, s) => { world(E, .04, LOW, 0, 1); person(E, dep(E, 1, .3, .7), 'panic', 'shock', .6); splash(E, .9);
        E.move([2.6, .9, 2.4], [2.9, 1, 2.1], [0, .35, 0], [0, .35, 0], E.ease(u), 50); }
    ],
    [ // 1 minute: stopped at the waist, floating
      (E, u, s) => { world(E, .06, LOW, 0, .4); person(E, dep(E, 2, .7, 1, 1.6), null, 'scared', .5); blend(E, 'panic', 'stand', 2, 1.6, 'scared'); splash(E, E.ss(1, 0, s) * .5);
        E.move([0, 1.5, 4], [.4, 1.4, 3.6], [0, .35, 0], [0, .35, 0], E.ease(u), 50); },
      (E, u, s) => { world(E, .07, LOW, 0, .2); person(E, 1, 'stand', 'scared', .5); splash(E, 0);
        const a = 1.9 + u * .6; E.look(Math.cos(a) * 4.6, 2.4, Math.sin(a) * 4.6, 0, .3, 0, 50); }
    ],
    [ // 5 minutes: pulling a leg out takes the force to lift a car
      (E, u, s) => { world(E, .1, LOW, 0, .8); person(E, 1, null, 'pain', .4); S.p.mix([['panic', .35 + Math.sin(E.t * 4) * .2], ['stand', .65]], E.t); S.p.face('pain', E.t); S.p.root.position.y += Math.max(0, Math.sin(E.t * 4)) * .03; S.p.spine.rotation.x -= .15; splash(E, .25);
        E.move([2.6, 1.2, 2.6], [2.3, 1.1, 2.3], [0, .45, 0], [0, .45, 0], E.ease(u), 50); },
      (E, u, s) => { world(E, .11, LOW, 0, .8); person(E, 1, null, 'pain', .4); S.p.mix([['panic', .35 + Math.sin(E.t * 4) * .2], ['stand', .65]], E.t); S.p.face('pain', E.t); S.p.root.position.y += Math.max(0, Math.sin(E.t * 4)) * .03; S.p.spine.rotation.x -= .15; splash(E, .25);
        E.move([-3.6, 1.9, -1.2], [-3.2, 1.8, -2], [0, .4, 0], [0, .4, 0], E.ease(u), 50); }
    ],
    [ // 2 hours: sun, sunstroke and dehydration
      (E, u, s) => { world(E, .22, LOW, 0, .1); person(E, 1, null, 'tired', .3); blend(E, 'stand', 'slump', 4, 1.5, 'tired'); S.p.tint('hot', .25 + u * .15); splash(E, 0);
        E.move([2.9, 1.5, 2.8], [2.6, 1.4, 2.5], [0, .4, 0], [0, .4, 0], E.ease(u), 50); },
      (E, u, s) => { world(E, .25, LOW, 0, .1); person(E, 1, 'slump', 'tired', .3); S.p.tint('hot', .45); splash(E, 0);
        E.move([-3.4, 2.3, 2.9], [-3, 2.1, 2.6], [0, .4, 0], [0, .4, 0], E.ease(u), 50); }
    ],
    [ // 3 hours: the tide turns and creeps across the flats
      (E, u, s) => { world(E, .42, lvlAt(E, 5, -.2, 0), 0, .05); person(E, 1, null, 'scared', .2, -2); blend(E, 'slump', 'stand', 5, 1.4, 'scared'); S.p.tint('hot', .3); S.p.head.rotation.y = -.9; splash(E, 0);
        E.move([3, 1.3, 4.4], [2.6, 1.2, 4], [-.5, .4, -3], [-.5, .4, -3], E.ease(u), 50); },
      (E, u, s) => { world(E, .45, lvlAt(E, 5, -.2, 0), 0, .05); person(E, 1, 'stand', 'scared', .2, -2); S.p.tint('hot', .2); splash(E, 0);
        E.move([1.2, .7, -9], [1, .75, -7.5], [0, .3, 0], [0, .35, 0], E.ease(u), 50); }
    ],
    [ // 4.5 hours: cold water around the waist
      (E, u, s) => { const l = lvlAt(E, 6, .02, .22); world(E, .62, l, .4, 0); person(E, 1, null, 'cold', .4, l); blend(E, 'stand', 'shiver', 6, 1.4, 'cold'); S.p.tint('cold', .35 + u * .15); splash(E, 0);
        E.move([2.6, 1.1, 2.7], [2.3, 1, 2.4], [0, .5, 0], [0, .5, 0], E.ease(u), 50); },
      (E, u, s) => { const l = lvlAt(E, 6, .02, .22); world(E, .66, l, .5, 0); person(E, 1, 'shiver', 'cold', .4, l); S.p.tint('cold', .55); S.p.tint('frost', .1); splash(E, 0);
        const a = -.6 + u * .5; E.look(Math.cos(a) * 3.8, 1.5, Math.sin(a) * 3.8, 0, .45, 0, 50); }
    ],
    [ // high tide: the water keeps rising, dusk and storm
      (E, u, s) => { const l = lvlAt(E, 7, .26, .46); world(E, .82, l, .8, 0); person(E, 1, null, 'tired', .5, l); blend(E, 'shiver', 'weak', 7, 1.6, 'tired'); S.p.tint('cold', .75); splash(E, 0);
        E.move([-2.6, 1.2, 2.6], [-2.3, 1.1, 2.4], [0, .55, 0], [0, .55, 0], E.ease(u), 50); },
      (E, u, s) => { const l = lvlAt(E, 7, .26, .46); world(E, .9, l, .9, 0); person(E, 1, 'weak', 'sleepy', .5, l); S.p.tint('cold', .9); splash(E, 0);
        E.move([2.4, 1.3, 2.9], [2.9, 1.5, 3.4], [0, .55, 0], [0, .55, 0], E.ease(u), 50); },
      (E, u, s) => { const l = lvlAt(E, 7, .26, .46); world(E, 1, l, 1, 0); person(E, 1, 'weak', 'sleepy', .5, l); S.p.tint('cold', 1); splash(E, 0);
        E.move([4, 2.6, 6], [12, 12, 22], [0, .5, 0], [-4, 0, -10], E.ease(u), 50); }
    ]
  ];
  return { setup, beats };
})();
