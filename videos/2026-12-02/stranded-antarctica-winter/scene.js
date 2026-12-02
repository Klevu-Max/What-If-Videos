/* What if you were stranded in Antarctica in winter? (v2 escalation short) */
const SCENE = (() => {
  const S = {};
  let T;
  const frac = x => x - Math.floor(x);

  /* ================= polar sky: dusk -> night with stars and aurora ================= */
  const skyFS = `uniform float night,aur,time;varying vec3 vWP;
    float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    void main(){vec3 d=normalize(vWP);float k=smoothstep(-.03,.5,d.y);
      vec3 hor=mix(vec3(.96,.62,.45),vec3(.07,.11,.22),night),top=mix(vec3(.25,.42,.7),vec3(.01,.02,.06),night);
      vec3 c=mix(hor,top,k);
      vec3 q=floor(d*420.);float s=h(q);c+=vec3(.9,.95,1.)*step(.9965,s)*night*smoothstep(.02,.2,d.y)*(.6+.4*sin(time*3.+s*90.));
      float band=sin(d.x*5.+time*.4+sin(d.z*7.+time*.3)*1.4)*.5+.5;float y=d.y-.35-.12*sin(d.z*4.+time*.2);
      float a=exp(-y*y*55.)*band*aur;c+=vec3(.15,.95,.55)*a*.55+vec3(.4,.2,.8)*exp(-pow(y-.08,2.)*40.)*band*aur*.2;
      gl_FragColor=vec4(c,1.);}`;

  /* ================= the person ================= */
  function makePerson(E, parent) {
    const p = new T.Group(); parent.add(p);
    S.parka = E.std(0xd8402a, { roughness: .7 }); S.pants = E.std(0x2b2f3a, { roughness: .85 });
    const body = new T.Group(); p.add(body); S.body = body;
    E.mesh(new T.RoundedBoxGeometry(.9, 1.15, .6, 3, .25), S.parka, body, 0, 1.45, 0);
    E.mesh(new T.SphereGeometry(.4, 24, 18), S.parka, body, 0, 2.2, -.02); // hood
    E.mesh(new T.TorusGeometry(.3, .09, 10, 24), E.std(0x8a6e52, { roughness: 1 }), body, 0, 2.2, .2); // fur trim
    E.mesh(new T.SphereGeometry(.24, 18, 14), E.std(0xe0ac69, { roughness: .6 }), body, 0, 2.18, .12); // face (small, never in close-up)
    E.mesh(new T.RoundedBoxGeometry(.46, .14, .1, 2, .04), E.std(0x222222, { roughness: .2, metalness: .5 }), body, 0, 2.24, .33); // goggles
    [-.22, .22].forEach(x => { E.mesh(new T.CylinderGeometry(.15, .14, .9, 12), S.pants, body, x, .5, 0); E.mesh(new T.RoundedBoxGeometry(.3, .22, .48, 2, .08), E.std(0x3a2a20), body, x, .1, .06); });
    S.arms = [-1, 1].map(sd => { const a = new T.Group(); a.position.set(sd * .55, 1.85, 0); body.add(a); E.mesh(new T.CylinderGeometry(.14, .13, .85, 12), S.parka, a, 0, -.42, 0); E.mesh(new T.SphereGeometry(.13, 12, 10), E.std(0x222222), a, 0, -.88, 0); a.rotation.z = sd * .25; return a; });
    E.mesh(new T.RoundedBoxGeometry(.7, .8, .3, 2, .1), E.std(0x3d5a80, { roughness: .8 }), body, 0, 1.5, -.42); // backpack
    S.breath = []; const bm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, depthWrite: false });
    for (let i = 0; i < 8; i++) { const m = E.mesh(new T.SphereGeometry(.08, 10, 8), bm.clone(), body); m.castShadow = false; S.breath.push({ m, ph: i / 8 }); }
    return p;
  }
  function animPerson(E, o) { // o: {frost, shiver, wave, lean}
    const t = E.t, fr = o.frost || 0;
    S.body.rotation.set(-(o.lean || 0), Math.sin(t * .5) * .15, (o.shiver || 0) * Math.sin(t * 40) * .02);
    S.arms[0].rotation.set(0, 0, -.25 - (o.shiver || 0) * .5); S.arms[1].rotation.set(0, 0, o.wave ? Math.PI * .85 + Math.sin(t * 8) * .3 : .25 + (o.shiver || 0) * .5);
    S.parka.color.set(0xd8402a).lerp(new T.Color(0xe6eef6), fr * .6); S.pants.color.set(0x2b2f3a).lerp(new T.Color(0xc8d4e0), fr * .5);
    S.breath.forEach(b => { const k = frac(b.ph + t * .6); b.m.position.set(0, 2.15 + k * .25, .4 + k * .7); b.m.scale.setScalar(.5 + k * 2.2); b.m.material.opacity = .32 * (1 - k); });
  }

  /* ================= the ice ================= */
  function buildIce(E) {
    const g = E.group('ice');
    S.skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { night: { value: 0 }, aur: { value: 0 }, time: { value: 0 } },
      vertexShader: 'varying vec3 vWP;void main(){vWP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: skyFS });
    g.add(new T.Mesh(new T.SphereGeometry(3000, 48, 24), S.skyMat));
    const geo = new T.PlaneGeometry(1600, 1600, 260, 260); geo.rotateX(-Math.PI / 2);
    const pa = geo.attributes.position.array;
    for (let i = 0; i < pa.length; i += 3) { const x = pa[i], z = pa[i + 2]; pa[i + 1] = E.fbm3(x * .02, 0, z * .05, 3) * 1.2 + E.fbm3(x * .004, 5, z * .004, 2) * 6 * E.ss(40, 200, Math.hypot(x, z)); }
    geo.computeVertexNormals();
    const sn = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#d9e3ee'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { c.fillStyle = E.pick(['#e8eef5', '#c9d6e4', '#dfe8f2', '#bccbdc']); c.fillRect(E.rnd() * w, E.rnd() * h, E.R2(2, 8), E.R2(1, 3)); } });
    sn.wrapS = sn.wrapT = T.RepeatWrapping; sn.repeat.set(120, 120);
    S.snowMat = E.std(0xc4d2e2, { map: sn, roughness: .85 });
    const ground = new T.Mesh(geo, S.snowMat); ground.receiveShadow = true; g.add(ground);
    S.person = makePerson(E, g);
    // ceremonial South Pole marker: striped pole + mirror ball, flags around
    const pole = new T.Group(); pole.position.set(-5, 0, -7); g.add(pole);
    for (let i = 0; i < 8; i++) E.mesh(new T.CylinderGeometry(.16, .16, .3, 16), E.std(i % 2 ? 0xffffff : 0xd8202a, { roughness: .4 }), pole, 0, .15 + i * .3, 0);
    E.mesh(new T.SphereGeometry(.55, 32, 24), E.std(0xc8d4e0, { metalness: .35, roughness: .2 }), pole, 0, 2.9, 0);
    const fc = [0x3d5a80, 0xd8202a, 0x2e8b57, 0xf9c80e, 0xffffff, 0x1a237e, 0xe67e22, 0x8e44ad];
    S.flags = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, f = new T.Group(); f.position.set(-5 + Math.cos(a) * 4.5, 0, -7 + Math.sin(a) * 4.5); g.add(f);
      E.mesh(new T.CylinderGeometry(.04, .04, 3, 8), E.std(0x9a9a9a, { metalness: .6 }), f, 0, 1.5, 0);
      const fl = E.mesh(new T.PlaneGeometry(1, .65, 6, 1), E.std(fc[i], { roughness: .7, side: T.DoubleSide }), f, .5, 2.65, 0); S.flags.push({ fl, ph: E.rnd() * 6 }); }
    // tent + crates
    const tent = E.mesh(new T.ConeGeometry(1.6, 2, 4), E.std(0xf28c28, { roughness: .8 }), g, 4.5, 1, -3); tent.rotation.y = .5; tent.scale.set(1.3, 1, 1);
    S.tent = tent;
    E.mesh(new T.RoundedBoxGeometry(1, .7, .8, 2, .08), E.std(0x7a5a3a), g, 3, .35, -1);
    // the station in the distance (lit windows)
    const st = new T.Group(); st.position.set(70, 0, -140); st.rotation.y = -.3; g.add(st);
    E.mesh(new T.RoundedBoxGeometry(60, 9, 14, 3, .8), E.std(0x8c96a2, { roughness: .6 }), st, 0, 9.5, 0);
    for (let x = -26; x <= 26; x += 6.5) E.mesh(new T.CylinderGeometry(.6, .6, 5, 10), E.std(0x55606c), st, x, 2.5, 0);
    S.winMat = new T.MeshBasicMaterial({ color: 0xffcf7a });
    for (let x = -27; x <= 27; x += 3) E.mesh(new T.BoxGeometry(1.4, 1.2, .1), S.winMat, st, x, 10, 7.05);
    // runway and plane
    E.mesh(new T.PlaneGeometry(30, 900), E.std(0xb8c6d4, { roughness: .95 }), g, -28, .2, -300).rotation.x = -Math.PI / 2;
    S.plane = makePlane(E, g);
    // thermometer
    S.thermo = new T.Group(); S.thermo.position.set(1.6, 0, -2.6); S.thermo.scale.setScalar(.75); g.add(S.thermo);
    E.mesh(new T.CylinderGeometry(.05, .05, .8, 8), E.std(0x777777), S.thermo, 0, .4, 0);
    E.mesh(new T.RoundedBoxGeometry(1.1, 4.6, .25, 3, .1), E.std(0xf0f0f0, { roughness: .5 }), S.thermo, 0, 3.1, -.1);
    E.mesh(new T.CylinderGeometry(.17, .17, 4, 16), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .35, roughness: .1 }), S.thermo, 0, 3.3, .12);
    E.mesh(new T.SphereGeometry(.3, 20, 16), E.std(0x2f7de1, { emissive: 0x0a2a66, emissiveIntensity: .6 }), S.thermo, 0, 1.15, .12);
    S.liquid = E.mesh(new T.CylinderGeometry(.1, .1, 1, 12), E.std(0x2f7de1, { emissive: 0x0a2a66, emissiveIntensity: .6 }), S.thermo, 0, 1.3, .12);
    for (let i = 0; i <= 10; i++) E.mesh(new T.BoxGeometry(i % 5 ? .18 : .32, .04, .04), E.std(0x222222), S.thermo, .32, 1.45 + i * .36, .05);
    // blowing snow
    const n = 2600, p = new Float32Array(n * 3); S.drift = [];
    for (let i = 0; i < n; i++) S.drift.push([E.R2(-80, 80), Math.pow(E.rnd(), 2.5) * 14, E.R2(-60, 30), E.R2(.6, 1.5)]);
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(p, 3));
    S.driftPts = new T.Points(dg, new T.PointsMaterial({ color: 0xeef4fb, size: .22, transparent: true, opacity: 0, depthWrite: false })); g.add(S.driftPts);
    S.streak = new T.InstancedMesh(new T.BoxGeometry(3, .03, .03), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), 500); g.add(S.streak);
    S.streakB = []; for (let i = 0; i < 500; i++) S.streakB.push([E.R2(-60, 60), E.R2(.1, 8), E.R2(-40, 25), E.R2(.7, 1.4)]);
  }
  function makePlane(E, parent) {
    const p = new T.Group(); parent.add(p);
    const gray = E.std(0x9aa3ad, { roughness: .5, metalness: .3 }), dark = E.std(0x3a3f45);
    const fus = E.mesh(new T.CylinderGeometry(2.2, 2.2, 26, 24), gray, p, 0, 4, 0); fus.rotation.x = Math.PI / 2;
    E.mesh(new T.SphereGeometry(2.2, 24, 16, 0, 6.283, 0, 1.57), gray, p, 0, 4, -13).rotation.x = -Math.PI / 2;
    const tail = E.mesh(new T.CylinderGeometry(2.2, .6, 8, 24), gray, p, 0, 5, 16.5); tail.rotation.x = Math.PI / 2 + .08;
    E.mesh(new T.RoundedBoxGeometry(40, .5, 4.5, 2, .2), gray, p, 0, 6.3, -2);
    E.mesh(new T.RoundedBoxGeometry(.5, 7, 5, 2, .2), E.std(0xd8202a, { roughness: .5 }), p, 0, 9.5, 18.5);
    E.mesh(new T.RoundedBoxGeometry(14, .4, 3.2, 2, .15), gray, p, 0, 6, 19);
    S.props = [];
    [-14, -8, 8, 14].forEach(x => { E.mesh(new T.CylinderGeometry(.9, .9, 4, 16), dark, p, x, 5.6, -3.5).rotation.x = Math.PI / 2; const pr = new T.Group(); pr.position.set(x, 5.6, -5.7); p.add(pr); for (let b = 0; b < 4; b++) { const bl = E.mesh(new T.BoxGeometry(.3, 3.6, .08), dark, pr); bl.rotation.z = b * Math.PI / 4 * 2; } S.props.push(pr); });
    [-2.2, 2.2].forEach(x => E.mesh(new T.RoundedBoxGeometry(.8, .35, 8, 2, .15), E.std(0x444444), p, x, .3, -4));
    E.mesh(new T.RoundedBoxGeometry(.8, .35, 4, 2, .15), E.std(0x444444), p, 0, .3, -11);
    return p;
  }
  function wind(E, k) {
    const t = E.t, dp = S.driftPts.geometry.attributes.position;
    S.drift.forEach((d, i) => { const x = ((d[0] + t * 30 * d[3] * (k + .1) + 80) % 160 + 160) % 160 - 80; dp.array.set([x, d[1] + Math.sin(t * 3 + i) * .3, d[2]], i * 3); });
    dp.needsUpdate = true; S.driftPts.material.opacity = .85 * k;
    const m = new T.Matrix4(); S.streakB.forEach((b, i) => { const x = ((b[0] + t * 70 * b[3] + 60) % 120 + 120) % 120 - 60; m.makeScale(1 + b[3], 1, 1); m.setPosition(x, b[1], b[2]); S.streak.setMatrixAt(i, m); });
    S.streak.instanceMatrix.needsUpdate = true; S.streak.material.opacity = .4 * k;
    S.flags.forEach(f => { f.fl.rotation.y = Math.sin(t * (4 + k * 14) + f.ph) * (.3 - k * .2); f.fl.scale.y = 1 - k * .1; });
  }
  function thermo(level) { const L = 3.6 * level + .05; S.liquid.scale.y = L; S.liquid.position.y = 1.3 + L / 2; }

  /* ================= space: satellite over Antarctica ================= */
  const VS = `varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;void main(){vUv=uv;vWN=normalize(mat3(modelMatrix)*normal);vec4 wp=modelMatrix*vec4(position,1.);vWP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const globeFS = `uniform sampler2D hmap;uniform float cold,time;varying vec2 vUv;varying vec3 vWN;varying vec3 vWP;
    void main(){vec4 tx=texture2D(hmap,vUv);float h=tx.r,dt=tx.g;float lat=(vUv.y-.5)*180.;
      vec3 col=h<.56?mix(vec3(.04,.2,.36),vec3(.01,.06,.16),clamp((.56-h)*5.,0.,1.)):mix(vec3(.2,.32,.16),vec3(.45,.42,.3),dt);
      float ice=smoothstep(-62.,-66.,lat+(dt-.5)*6.);col=mix(col,vec3(.82,.88,.95),ice);
      float spot=smoothstep(-74.,-84.,lat+(h-.5)*10.)*smoothstep(.35,.6,dt+.1);
      vec3 n=normalize(vWN);float l=.35+.65*max(dot(n,normalize(vec3(.4,-.3,.8))),0.);
      vec3 c=col*l;c=mix(c,mix(vec3(.25,.4,1.),vec3(.55,.2,.95),spot)*(.8+.2*sin(time*4.)),spot*cold*.85);
      gl_FragColor=vec4(c,1.);}`;
  const atmoFS = `varying vec3 vWN;varying vec3 vWP;void main(){vec3 n=normalize(vWN),v=normalize(cameraPosition-vWP);float f=pow(1.-max(dot(n,v),0.),2.6);gl_FragColor=vec4(vec3(.35,.6,1.)*f*.9,f);}`;
  function buildSpace(E) {
    const sp = E.group('space');
    const w = 1024, h = 512, hd = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) { const lat = (y / (h - 1) - .5) * Math.PI; for (let x = 0; x < w; x++) { const lon = x / w * 6.283, cx = Math.cos(lat) * Math.cos(lon), cy = Math.sin(lat), cz = Math.cos(lat) * Math.sin(lon); const i = (y * w + x) * 4;
      hd[i] = Math.round(E.cl((E.fbm3(cx * 1.6 + 3, cy * 1.6, cz * 1.6, 6) * .5 + .5) * 1.15 - .08, 0, 1) * 255); hd[i + 1] = Math.round((E.fbm3(cx * 7, cy * 7 + 9, cz * 7, 3) * .5 + .5) * 255); hd[i + 3] = 255; } }
    const tex = new T.DataTexture(hd, w, h, T.RGBAFormat); tex.wrapS = T.RepeatWrapping; tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true;
    S.globeMat = new T.ShaderMaterial({ uniforms: { hmap: { value: tex }, cold: { value: 0 }, time: { value: 0 } }, vertexShader: VS, fragmentShader: globeFS });
    S.globe = new T.Mesh(new T.SphereGeometry(10, 128, 96), S.globeMat); sp.add(S.globe);
    sp.add(new T.Mesh(new T.SphereGeometry(10.45, 96, 64), new T.ShaderMaterial({ vertexShader: VS, fragmentShader: atmoFS, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
    const n = 4000, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = E.rnd() * 2 - 1, a = E.rnd() * 6.283, s = Math.sqrt(1 - u * u); p.set([Math.cos(a) * s * 3000, u * 3000, Math.sin(a) * s * 3000], i * 3); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(p, 3)); sp.add(new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false })));
    // satellite
    S.sat = new T.Group(); sp.add(S.sat);
    E.mesh(new T.RoundedBoxGeometry(.8, .8, 1.2, 2, .1), E.std(0xd4af37, { metalness: .8, roughness: .3 }), S.sat);
    const pm = E.std(0x1f3a8a, { metalness: .5, roughness: .25, emissive: 0x0a1540, emissiveIntensity: .4 });
    [-1, 1].forEach(sd => E.mesh(new T.BoxGeometry(2.6, .05, .9), pm, S.sat, sd * 1.75, 0, 0));
    E.mesh(new T.CylinderGeometry(.25, .1, .4, 16), E.std(0xcccccc, { metalness: .7 }), S.sat, 0, -.55, 0);
    S.beam = new T.Mesh(new T.ConeGeometry(2.2, 1, 32, 1, true), new T.MeshBasicMaterial({ color: 0x7fb2ff, transparent: true, opacity: .18, depthWrite: false, side: T.DoubleSide })); sp.add(S.beam);
  }
  function satAt(E, a) { // satellite on a polar orbit; returns its position
    const r = 15; const p = new T.Vector3(Math.sin(a) * r * .35, -Math.cos(a) * r, Math.sin(a) * r * .94 + 2); S.sat.position.copy(p); S.sat.lookAt(0, 0, 0);
    const d = p.length() - 10; S.beam.scale.set(1, d, 1); S.beam.position.copy(p.clone().multiplyScalar((10 + d / 2) / p.length())); S.beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p.clone().normalize()); return p;
  }

  /* ================= shots ================= */
  function iceV(E, night, aur) { E.only('ice'); E.scene.background = null; S.skyMat.uniforms.night.value = night; S.skyMat.uniforms.aur.value = aur || 0; S.skyMat.uniforms.time.value = E.t;
    S.sun.intensity = E.lp(.95, .32, night); S.hemi.intensity = E.lp(.5, .42, night); S.sun.color.set(0xffd2a8).lerp(new T.Color(0x9ab4ff), night); S.hemi.color.set(0xd6e8ff).lerp(new T.Color(0x6f86c0), night);
    S.plane.visible = false; }
  function spaceV(E) { E.only('space'); E.scene.background = new T.Color(0x000000); }

  const beats = [
    [ // hook: alone at the Pole as the last light fades
      (E, u, s) => { iceV(E, .25 + u * .1); wind(E, .15); animPerson(E, {}); thermo(.75 - u * .1);
        E.move([10, 4.5, 13], [8, 4.2, 11], [-1, 2.4, -3], [-1, 2.4, -3], E.ease(u), 50); },
      (E, u, s) => { iceV(E, .35 + u * .1); wind(E, .2); animPerson(E, { shiver: .2 }); thermo(.65);
        E.move([-16, 7, 16], [-14, 6.5, 13], [-1, 2.5, -4], [-1, 2.5, -4], E.ease(u), 50); }
    ],
    [ // day 1: the Sun sets for 6 months
      (E, u, s) => { iceV(E, .4 + u * .25); wind(E, .15); animPerson(E, { shiver: .2 }); thermo(.62);
        E.move([6, 3, 12], [4, 3.2, 10], [-6, 4, -30], [-6, 6, -30], E.ease(u), 52); },
      (E, u, s) => { iceV(E, .7 + u * .25, u * .6); wind(E, .15); animPerson(E, { shiver: .3 }); thermo(.6);
        E.move([24, 12, 26], [20, 11, 22], [0, 4, -10], [0, 5, -10], E.ease(u), 50); }
    ],
    [ // day 1: the last plane leaves
      (E, u, s) => { iceV(E, .5, 0); S.plane.visible = true; const z = -40 - u * 110, up = E.ss(.35, 1, u); S.plane.position.set(-28, up * 16, z); S.plane.rotation.x = up * .12; S.props.forEach(p => p.rotation.z = E.t * 40);
        wind(E, .15); animPerson(E, { wave: true }); S.person.rotation.y = -2.4; thermo(.6);
        E.move([8, 4, 14], [7, 4.5, 13], [-20, 6, -60], [-24, 12, -120], E.ease(u), 54); },
      (E, u, s) => { iceV(E, .6 + u * .15, .2); S.plane.visible = true; S.plane.position.set(-28, 16 + u * 30, -150 - u * 160); S.plane.rotation.x = .12; S.props.forEach(p => p.rotation.z = E.t * 40);
        wind(E, .15); animPerson(E, { shiver: .2 }); S.person.rotation.y = -2.4; thermo(.6);
        E.move([-6, 5, 14], [-7, 6, 12], [-26, 18, -160], [-28, 34, -300], E.ease(u), 54); }
    ],
    [ // -60 °C
      (E, u, s) => { iceV(E, .9, .7); S.person.rotation.y = 0; wind(E, .2); animPerson(E, { frost: .3, shiver: .6 }); thermo(.5 - u * .12);
        E.move([7, 3.6, 9], [6, 3.4, 8], [0, 2.4, -1], [0, 2.4, -1], E.ease(u), 50); E.tint = [.92, .97, 1.08]; },
      (E, u, s) => { iceV(E, .95, .9); S.person.rotation.y = 0; wind(E, .25); animPerson(E, { frost: .4, shiver: .7 }); thermo(.38);
        E.move([-20, 10, 18], [-17, 9, 15], [0, 3, -5], [0, 3, -5], E.ease(u), 50); E.tint = [.9, .96, 1.1]; }
    ],
    [ // 100 km/h winds for days
      (E, u, s) => { iceV(E, .95, .5); S.person.rotation.y = 0; wind(E, 1); animPerson(E, { frost: .55, shiver: .8, lean: .25 }); thermo(.38);
        E.move([-12, 3, 10], [-10, 3.3, 9], [2, 2.4, -2], [2, 2.6, -2], E.ease(u), 54); E.tint = [.88, .95, 1.1]; E.shake = .35; },
      (E, u, s) => { iceV(E, .97, .4); S.person.rotation.y = 0; wind(E, 1); animPerson(E, { frost: .6, shiver: .9, lean: .3 }); thermo(.38);
        E.move([14, 8, 16], [12, 7, 13], [-2, 2.5, -4], [-2, 2.5, -4], E.ease(u), 54); E.tint = [.86, .94, 1.12]; E.shake = .45; }
    ],
    [ // -89.2 °C at Vostok
      (E, u, s) => { iceV(E, 1, 1); S.person.rotation.y = 0; wind(E, .3); animPerson(E, { frost: .75, shiver: 1 }); thermo(E.lp(.38, .08, E.easeOut(u)));
        E.move([6, 4.2, 9], [5, 4, 8], [1, 2.8, -2], [1, 2.6, -2], E.ease(u), 50); E.tint = [.84, .93, 1.14]; E.shake = .15; },
      (E, u, s) => { iceV(E, 1, 1); S.person.rotation.y = 0; wind(E, .3); animPerson(E, { frost: .85, shiver: 1 }); thermo(.08);
        E.move([16, 8, 16], [14, 7.5, 14], [0, 3, -3], [0, 3, -3], E.ease(u), 50); E.tint = [.82, .92, 1.15]; }
    ],
    [ // -98 °C seen from space
      (E, u, s) => { spaceV(E); S.globeMat.uniforms.time.value = E.t; S.globeMat.uniforms.cold.value = E.ss(0, .6, u); S.globe.rotation.y = E.t * .03; const p = satAt(E, -.5 + u * .6);
        E.move([0, -58, 22], [6, -54, 26], [0, -6, 0], [0, -6, 0], E.ease(u), 40); E.tint = [.9, .95, 1.1]; },
      (E, u, s) => { spaceV(E); S.globeMat.uniforms.time.value = E.t; S.globeMat.uniforms.cold.value = 1; S.globe.rotation.y = E.t * .03; satAt(E, .2 + u * .4);
        E.move([30, -46, 22], [26, -50, 18], [0, -4, 0], [0, -4, 0], E.ease(u), 40); E.tint = [.86, .93, 1.14]; }
    ]
  ];

  function setup(E) {
    T = E.THREE;
    S.hemi = new T.HemisphereLight(0xd6e8ff, 0x4a5a70, .5); E.scene.add(S.hemi);
    S.sun = new T.DirectionalLight(0xffd2a8, .95); S.sun.position.set(-40, 30, 60); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, far: 300 }); S.sun.shadow.camera.updateProjectionMatrix(); S.sun.shadow.bias = -.0006;
    E.scene.add(S.sun); E.scene.add(S.sun.target);
    buildIce(E); buildSpace(E);
  }
  return { setup, beats };
})();
