/* Jacob builds a submarine (build format). Sets: the yard pool, the deep ocean, the cabin inside, the sea surface. Sub nose points +x. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);

  function sub() {
    const g = K.prop(new T.Group());
    S.hullMat = K.mat(0xffc21a, { roughness: .4, metalness: .2 });
    E.mesh(new T.CylinderGeometry(.9, .9, 2.6, 32), S.hullMat, g, 0, 0, 0).rotation.z = Math.PI / 2;
    E.mesh(new T.SphereGeometry(.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), S.hullMat, g, -1.3, 0, 0).rotation.z = Math.PI / 2;
    S.glass = new T.MeshStandardMaterial({ color: 0x9fdcff, roughness: .05, metalness: .2, transparent: true, opacity: .45, emissive: 0x113344 });
    S.port = E.mesh(new T.SphereGeometry(.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), S.glass, g, 1.3, 0, 0); S.port.rotation.z = -Math.PI / 2;
    E.mesh(new T.CylinderGeometry(.35, .4, .5, 24), S.hullMat, g, -.2, 1.05, 0);                      // hatch tower
    E.mesh(new T.CylinderGeometry(.38, .38, .06, 24), K.mat(0x333333), g, -.2, 1.32, 0);
    E.mesh(new T.CylinderGeometry(.05, .2, .5, 12), K.mat(0x444444), g, -2.35, 0, 0).rotation.z = Math.PI / 2; // prop hub
    S.prop = new T.Group(); S.prop.position.set(-2.55, 0, 0); g.add(S.prop);
    for (let i = 0; i < 3; i++) { const b = E.mesh(new T.BoxGeometry(.04, .55, .16), K.mat(0x444444), S.prop, 0, 0, 0); b.geometry.translate(0, .28, 0); b.rotation.x = i * 2.094; }
    // ballast tanks: clear shell with a blue water fill that scales up
    S.tanks = []; [-1, 1].forEach(s => { const t = new T.Group(); t.position.set(0, -.55, s * .95); g.add(t);
      E.mesh(new T.CylinderGeometry(.34, .34, 2.2, 20, 1, true), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false, side: T.DoubleSide }), t, 0, 0, 0).rotation.z = Math.PI / 2;
      [-1.1, 1.1].forEach(x => E.mesh(new T.CircleGeometry(.34, 20), K.mat(0x888888, { side: T.DoubleSide }), t, x, 0, 0).rotation.y = Math.PI / 2);
      const fill = new T.Group(); t.add(fill); const f = E.mesh(new T.BoxGeometry(2.16, .66, .6), new T.MeshStandardMaterial({ color: 0x2f8fe8, emissive: 0x0c3a80, emissiveIntensity: .6 }), fill, 0, .33, 0); fill.position.y = -.33;
      t.userData.fill = fill; S.tanks.push(t); });
    // floodlights + beams
    S.lights = new T.Group(); g.add(S.lights);
    [-1, 1].forEach(s => { E.mesh(new T.CylinderGeometry(.12, .16, .25, 16), K.mat(0x333333), S.lights, 1.0, .55, s * .55).rotation.z = -Math.PI / 2;
      E.mesh(new T.CircleGeometry(.12, 16), new T.MeshBasicMaterial({ color: 0xfff6d0 }), S.lights, 1.13, .55, s * .55).rotation.y = Math.PI / 2; });
    S.beam = new T.Mesh(new T.ConeGeometry(4, 16, 32, 1, true), new T.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: .2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    S.beam.geometry.translate(0, -8, 0); S.beam.rotation.z = Math.PI / 2; S.beam.position.set(1.15, .4, 0); S.lights.add(S.beam);
    S.spot = new T.SpotLight(0xfff1d0, 3, 40, .45, .5, 1); S.spot.position.set(1.2, .5, 0); S.spot.target.position.set(10, -1, 0); g.add(S.spot); g.add(S.spot.target);
    // the pilot visible through the dome
    S.pilot = E.person({ shirt: 0x2fae57, pants: 0x3a3f4a, shoes: 0xf2f2f2, hair: 0x2a1a10, skin: 0xc98d62, scale: .7 }); g.add(S.pilot.root);
    S.pilot.root.position.set(.55, -.75, 0); S.pilot.root.rotation.y = Math.PI / 2; S.pilot.pose('sit', 0);
    return g;
  }
  function tub() {
    const g = K.prop(new T.Group()), m = K.mat(0xf6f6f2, { roughness: .3 });
    E.mesh(new T.RoundedBoxGeometry(1.8, .6, .9, 3, .2), m, g, 0, 0, 0);
    [[-.7, -.3], [.7, -.3], [-.7, .3], [.7, .3]].forEach(q => E.mesh(new T.SphereGeometry(.07, 10, 8), K.mat(0xd4af37, { metalness: .8, roughness: .3 }), g, q[0], .34, q[1]));
    return g;
  }
  function setSub(stage) { // 1 yellow with tanks, 2 steel, 3 + lights/viewport
    S.sub.visible = true; S.sub.rotation.set(0, 0, 0); S.sub.scale.setScalar(1); S.hullMat.color.setHex(stage >= 2 ? 0x8d969f : 0xffc21a); S.hullMat.metalness = stage >= 2 ? .7 : .2;
    S.lights.visible = stage >= 3; S.spot.visible = stage >= 3; S.glass.opacity = stage >= 3 ? .22 : 0; S.port.visible = true;
    S.tanks.forEach(t => t.userData.fill.scale.y = 1);
  }
  function fill(k) { S.tanks.forEach(t => t.userData.fill.scale.y = Math.max(.01, k)); }

  function ocean(depthK) { // 0 = shallow blue, 1 = pitch black
    E.only('ocean'); E.scene.fog = S.ofog;
    const c = new T.Color(0x1b7fb5).lerp(new T.Color(0x01040a), depthK); E.scene.background = c; S.ofog.color.copy(c); S.ofog.density = .03 + depthK * .05;
    S.oamb.intensity = 1 - depthK * .97; S.osun.intensity = .9 * (1 - depthK); S.shafts.visible = depthK < .3; S.snow.pts.visible = true;
    S.snow.set(q => [ (q[0] - .5) * 60 + E.cam.position.x, ((q[1] * 30 - E.t * .3) % 30 + 30) % 30 - 15 + E.cam.position.y, (q[2] - .5) * 40 + E.cam.position.z ]);
    S.kelp.forEach((k, i) => k.rotation.z = Math.sin(E.t * .8 + i) * .12);
  }
  function fish(on, center) { S.fish.pts.visible = on; if (on) S.fish.set(q => { const a = q[0] * 6.283 + E.t * (.3 + q[1] * .2); return [center.x + Math.cos(a) * (6 + q[2] * 6), center.y + (q[3] - .5) * 5, center.z + Math.sin(a) * (6 + q[2] * 6)]; }); }
  function bubbles(o, k, spread) { S.bub.pts.visible = k > 0; if (k > 0) S.bub.set(q => { const ph = (q[0] + E.t * .7) % 1; return [o.x + (q[1] - .5) * spread, o.y + ph * 10 * k, o.z + (q[2] - .5) * spread]; }); }
  function cabin(face, pose) { E.only('cabin'); E.scene.background = new T.Color(0x20262c); E.scene.fog = null; S.cpilot.pose(pose || 'sit', E.t); S.cpilot.face(face, E.t);
    S.spray.pts.visible = S.co2.pts.visible = false; S.flood.visible = false; S.can.visible = false; }
  function surface() { E.only('surface'); E.scene.background = null; E.scene.fog = K.fog;
    const p = S.sea.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = S.seaBase[i * 3], z = S.seaBase[i * 3 + 2]; p.setY(i, Math.sin(x * .15 + E.t * 1.2) * .25 + Math.sin(z * .2 - E.t) * .2); } p.needsUpdate = true; S.sea.geometry.computeVertexNormals(); }

  function setup() {
    T = E.THREE; K = E.buildWorld(E);
    K.water.material.transparent = true; K.water.material.opacity = .8;
    S.sub = sub(); S.tub = tub();
    // ---- ocean (under water) ----
    const o = E.group('ocean'); S.ofog = new T.FogExp2(0x1b7fb5, .03);
    S.oamb = new T.HemisphereLight(0x9fdcff, 0x0b2a40, 1); o.add(S.oamb);
    S.osun = new T.DirectionalLight(0xcfeeff, .9); S.osun.position.set(10, 40, 10); o.add(S.osun);
    const sg = new T.PlaneGeometry(400, 400, 120, 120); sg.rotateX(-Math.PI / 2); const sp = sg.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.setY(i, E.fbm3(sp.getX(i) * .03, 0, sp.getZ(i) * .03, 4) * 4); sg.computeVertexNormals();
    E.mesh(sg, K.mat(0xd8c08a, { roughness: 1 }), o, 0, -62, 0);
    for (let i = 0; i < 40; i++) { const r = E.mesh(new T.IcosahedronGeometry(E.R2(.8, 3), 1), K.mat(0x6b6f6a, { roughness: 1 }), o, E.R2(-60, 60), -61, E.R2(-40, 20)); r.scale.y = .6; }
    S.kelp = []; for (let i = 0; i < 26; i++) { const k = new T.Group(); k.position.set(E.R2(-40, 40), -61, E.R2(-30, 10)); o.add(k); S.kelp.push(k); E.mesh(new T.BoxGeometry(.25, E.R2(5, 12), .05), K.mat(0x3c8a3a), k, 0, 4, 0).geometry.translate(0, 0, 0); }
    S.shafts = new T.Group(); o.add(S.shafts);
    for (let i = 0; i < 7; i++) { const sh = new T.Mesh(new T.CylinderGeometry(1.2, 3, 60, 16, 1, true), new T.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: .06, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); sh.position.set(E.R2(-30, 30), -10, E.R2(-25, 5)); sh.rotation.z = .2; S.shafts.add(sh); }
    S.snow = E.particles(600, { color: 0xffffff, size: .08, opacity: .5 }); o.add(S.snow.pts);
    S.fish = E.particles(160, { color: 0xff9a2a, size: .5, opacity: 1 }); o.add(S.fish.pts);
    S.bub = E.particles(300, { color: 0xdff6ff, size: .18, opacity: .8 }); E.scene.add(S.bub.pts); S.bub.pts.visible = false;
    // ---- cabin (inside the sub) ----
    const c = E.group('cabin');
    c.add(new T.HemisphereLight(0xffffff, 0x444444, .55)); const cl = new T.PointLight(0xfff0d8, .7, 12); cl.position.set(0, 1.4, 0); c.add(cl);
    E.mesh(new T.SphereGeometry(2.4, 32, 20), K.mat(0x56616b, { side: T.BackSide, metalness: .25, roughness: .7 }), c, 0, .6, 0);
    E.mesh(new T.CircleGeometry(.9, 32), new T.MeshBasicMaterial({ color: 0x06213a }), c, 2.3, .9, 0).rotation.y = -Math.PI / 2;
    E.mesh(new T.BoxGeometry(.5, .6, 1.4), K.mat(0x3a4048), c, 1.4, .1, 0);
    for (let i = 0; i < 6; i++) E.mesh(new T.BoxGeometry(.05, .08, .08), new T.MeshBasicMaterial({ color: E.pick([0xff3b30, 0x34c759, 0xffcc00]) }), c, 1.14, .3, -.5 + i * .2);
    E.mesh(new T.BoxGeometry(3, .1, 3), K.mat(0x4b5158), c, 0, -.8, 0);
    S.cpilot = E.person({ shirt: 0x2fae57, pants: 0x3a3f4a, shoes: 0xf2f2f2, hair: 0x2a1a10, skin: 0xc98d62 }); c.add(S.cpilot.root); S.cpilot.root.position.set(.1, -.4, 0); S.cpilot.root.rotation.y = -Math.PI / 2 + .9;
    S.spray = E.particles(500, { color: 0xbfe8ff, size: .06, opacity: .9 }); c.add(S.spray.pts);
    S.co2 = E.particles(400, { color: 0x9aa3ab, size: .25, opacity: .35 }); c.add(S.co2.pts);
    S.flood = E.mesh(new T.CylinderGeometry(2.3, 2.3, 1, 32), new T.MeshStandardMaterial({ color: 0x2f8fd0, transparent: true, opacity: .55, depthWrite: false }), c, 0, -.8, 0);
    S.can = new T.Group(); c.add(S.can); S.can.position.set(-1.2, .2, -1.1);
    E.mesh(new T.CylinderGeometry(.3, .3, .9, 24), K.mat(0x2e7fe8, { metalness: .4, roughness: .4 }), S.can, 0, 0, 0);
    E.mesh(new T.CylinderGeometry(.31, .31, .12, 24), K.mat(0xdddddd, { metalness: .8 }), S.can, 0, .5, 0);
    S.fan = E.mesh(new T.BoxGeometry(.5, .02, .08), K.mat(0x222222), S.can, 0, .57, 0);
    // ---- sea surface ----
    const s = E.group('surface');
    s.add(new T.Mesh(new T.SphereGeometry(1500, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p;void main(){float k=smoothstep(-.05,.6,normalize(p).y);gl_FragColor=vec4(mix(vec3(.78,.9,1.),vec3(.24,.56,.95),k),1.);}' })));
    s.add(new T.HemisphereLight(0xffffff, 0x2a6a8a, .8)); const sd = new T.DirectionalLight(0xfff3dc, 1.1); sd.position.set(30, 45, 25); s.add(sd);
    const seag = new T.PlaneGeometry(600, 600, 120, 120); seag.rotateX(-Math.PI / 2); S.sea = E.mesh(seag, new T.MeshStandardMaterial({ color: 0x1f86c4, roughness: .15, metalness: .1, emissive: 0x0a3d66, emissiveIntensity: .3 }), s, 0, 0, 0); S.seaBase = seag.attributes.position.array.slice();
    S.boat = new T.Group(); S.boat.position.set(6, 0, -3); S.boat.rotation.y = .5; s.add(S.boat);
    const hp = [[0, .05], [.5, .7], [1, 1.0], [1.3, 1.05]].map(q => new T.Vector2(q[1], q[0])); const hg = new T.LatheGeometry(hp, 24); hg.scale(1, 1, 2.8);
    E.mesh(hg, K.mat(0xf4f4f4), S.boat, 0, -.7, 0); E.mesh(new T.BoxGeometry(1.8, .1, 5.2), K.mat(0x8b6a4a), S.boat, 0, .55, 0);
    E.mesh(new T.CylinderGeometry(.03, .03, 3, 6), K.mat(0x5b3a1e), S.boat, .6, 1.8, 1.8).rotation.x = -.6;
    S.nb = E.person({ shirt: 0xe8902a, pants: 0x3b4b6b, hair: 0x9a9a9a, skin: 0xe2b18c }); S.boat.add(S.nb.root); S.nb.root.position.set(0, .6, .4);
    S.splashS = E.particles(500, { color: 0xffffff, size: .3, opacity: .9 }); s.add(S.splashS.pts);
  }

  const beats = [
    [ // 0 Your friend Jacob flips a bathtub upside down and climbs under it in your neighbor's pool.
      (E, u, s) => { K.reset(); const P = K.POOL; S.tub.visible = true; S.tub.position.set(P[0] - 1.5, .5, P[2]); S.tub.rotation.set(Math.PI, 0, 0);
        K.jacob(P[0] - 3.2, P[2] + 1.6, 1.2, 'stand', 'happy', E.t); E.move([P[0] - 8, 3, P[2] + 9], [P[0] - 7, 2.6, P[2] + 8], [P[0] - 2, .6, P[2]], [P[0] - 2, .6, P[2]], ease(u), 48); },
      // Boom, he has a submarine.
      (E, u, s) => { K.reset(); const P = K.POOL; S.tub.visible = true; S.tub.position.set(P[0], .15 + Math.sin(E.t * 2) * .03, P[2]); S.tub.rotation.set(Math.PI, 0, Math.sin(E.t * 1.6) * .05);
        E.move([P[0] + 3, 1.2, P[2] + 3.8], [P[0] + 2.6, 1.1, P[2] + 3.4], [P[0], .3, P[2]], [P[0], .3, P[2]], ease(u), 44); },
      // It pops right back up and flips over.
      (E, u, s) => { K.reset(); const P = K.POOL, k = E.easeOut(E.cl(s / .8, 0, 1)); S.tub.visible = true; S.tub.position.set(P[0], .15 + Math.sin(k * Math.PI) * 1.6, P[2]); S.tub.rotation.set(Math.PI * (1 - k), 0, 0);
        K.splash([P[0], .2, P[2]], s - .75); K.jacob(P[0] + .4, P[2] + .6, .5, 'tread', 'shock', E.t, -.95); if (s > .75) E.shake = .25 * Math.exp(-(s - .75) * 5);
        E.look(P[0] - 5, 2, P[2] + 6, P[0], .6, P[2], 48); },
      // Jacob. Come on, bro.
      (E, u, s) => { K.reset(); const P = K.POOL; S.tub.visible = true; S.tub.position.set(P[0] - 1.6, .45, P[2] - .5); S.tub.rotation.set(0, .3, 0);
        K.jacob(P[0] + .4, P[2] + .6, -.6, 'tread', 'tired', E.t, -.95); E.move([P[0] + 2.2, 1.3, P[2] + 4], [P[0] + 1.9, 1.2, P[2] + 3.6], [P[0] + .4, .55, P[2] + .6], [P[0] + .4, .55, P[2] + .6], ease(u), 40); }
    ],
    [ // 1 So he adds tanks that fill up with water to make it heavier.
      (E, u, s) => { K.reset(); setSub(1); const P = K.POOL; S.sub.position.set(P[0] - 6.5, 1.25, P[2] + 3); S.sub.scale.setScalar(.8); S.sub.rotation.y = .3; fill(.05); S.pilot.root.visible = false;
        K.jacob(P[0] - 9, P[2] + 4.4, 1.6, 'stand', 'happy', E.t); E.move([P[0] - 1, 3.2, P[2] + 12], [P[0] - 1.6, 3, P[2] + 11.4], [P[0] - 7, 1, P[2] + 3], [P[0] - 7, 1, P[2] + 3], ease(u), 46); },
      // These are ballast tanks.
      (E, u, s) => { K.reset(); setSub(1); const P = K.POOL; S.sub.position.set(P[0], .1, P[2]); S.sub.scale.setScalar(.8); S.pilot.root.visible = true; fill(E.cl(u * 1.2, .05, 1));
        bubbles(K.V(P[0], .2, P[2] + .8), .2, 2); E.move([P[0] + 2.2, 1.6, P[2] + 4], [P[0] + 1.8, 1.3, P[2] + 3.6], [P[0], .1, P[2]], [P[0], .1, P[2]], ease(u), 44); },
      // And finally... it sinks.
      (E, u, s) => { K.reset(); setSub(1); const P = K.POOL, ts = W(1, 'sinks'), k = E.ease(E.cl((E.t - ts + .3) / 1.4, 0, 1)); S.sub.position.set(P[0], .1 - k * 1.6, P[2]); S.sub.scale.setScalar(.8); fill(1); S.pilot.root.visible = true;
        bubbles(K.V(P[0], .3, P[2]), k * .1, 2); K.water.position.y = .27 + .05; E.look(P[0] - 4.5, 2.2, P[2] + 5, P[0], 0, P[2], 46); }
    ],
    [ // 2 But water squeezes in through every gap,
      (E, u, s) => { cabin('scared'); S.spray.pts.visible = true; S.flood.visible = true; S.flood.scale.y = .2 + u * .3;
        S.spray.set(q => { const j = Math.floor(q[0] * 4), ph = (q[1] + E.t * 1.4) % 1, a = j * 1.6 + .4, o = [Math.cos(a) * 2.2, 1 + Math.sin(j) * .6, Math.sin(a) * 2.2]; return [o[0] * (1 - ph * .8) + (q[2] - .5) * ph * .4, o[1] - ph * ph * 1.4, o[2] * (1 - ph * .8) + (q[3] - .5) * ph * .4]; });
        E.move([-1.6, .9, 1.4], [-1.4, .8, 1.2], [.6, .2, 0], [.6, .2, 0], ease(u), 56); },
      // and the inside starts flooding.
      (E, u, s) => { cabin('scared', 'panic'); S.spray.pts.visible = true; S.flood.visible = true; S.flood.scale.y = .5 + u * 1.4; S.flood.position.y = -.8 + (.5 + u * 1.4) * .5 - .5;
        S.spray.set(q => { const j = Math.floor(q[0] * 4), ph = (q[1] + E.t * 1.4) % 1, a = j * 1.6 + .4, o = [Math.cos(a) * 2.2, 1 + Math.sin(j) * .6, Math.sin(a) * 2.2]; return [o[0] * (1 - ph * .8), o[1] - ph * ph * 1.4, o[2] * (1 - ph * .8)]; });
        E.look(-1.8, .5, -1.2, .3, 0, .2, 58); E.shake = .1; }
    ],
    [ // 3 So he builds the whole thing out of thick steel, and takes it out to the ocean.
      (E, u, s) => { ocean(.05); setSub(2); S.pilot.root.visible = true; S.sub.scale.setScalar(1); S.sub.position.set(-4 + u * 3, -12 - u * 2, 0); S.sub.rotation.z = -.08; fish(true, S.sub.position);
        S.prop.rotation.x = E.t * 8; E.look(S.sub.position.x + 3, S.sub.position.y + .8, 7.5, S.sub.position.x, S.sub.position.y, 0, 48); },
      // This is a pressure hull.
      (E, u, s) => { ocean(.25); setSub(2); S.pilot.root.visible = true; S.sub.position.set(0, -30 - u * 3, 0); S.sub.rotation.z = -.15; S.prop.rotation.x = E.t * 8; fish(false);
        E.move([-3.5, -29, 4.5], [-3.8, -30.5, 4.2], [0, -30.3, 0], [0, -32, 0], ease(u), 46); },
      // But down deep, it's pitch black. He can't see a thing.
      (E, u, s) => { ocean(.9); setSub(2); S.pilot.root.visible = true; S.oamb.intensity = .12; S.sub.position.set(0, -55, 0); S.prop.rotation.x = E.t * 3; fish(false); S.pilot.face('scared', E.t);
        E.move([4.5, -54, 5], [4, -54.3, 4.6], [0, -55, 0], [0, -55, 0], ease(u), 46); }
    ],
    [ // 4 So he bolts on floodlights and a round window made of super thick plastic.
      (E, u, s) => { ocean(.97); setSub(3); S.pilot.root.visible = true; S.sub.position.set(0, -55, 0); const on = E.t > W(4, 'floodlights'); S.lights.visible = S.spot.visible = on; S.beam.visible = on;
        fish(on, K.V(8, -55, 0)); S.oamb.intensity = on ? .35 : .1; E.move([-3, -53.6, 7], [-2, -53.8, 7.6], [4, -55, 0], [5, -55.2, 0], ease(u), 50); },
      // This is a viewport.
      (E, u, s) => { ocean(.97); setSub(3); S.pilot.root.visible = true; S.pilot.face('happy', E.t); S.sub.position.set(0, -55, 0); fish(true, K.V(8, -55, 0)); S.oamb.intensity = .25;
        E.move([4.2, -54.6, 2.4], [3.8, -54.6, 2.1], [.9, -55, 0], [.9, -55, 0], ease(u), 46); }
    ],
    [ // 5 But after a while, he gets a headache.
      (E, u, s) => { cabin('pain'); S.cpilot.root.rotation.z = Math.sin(E.t * 1.3) * .05; E.move([1.6, .9, 1.4], [1.4, .8, 1.2], [.1, .5, 0], [.1, .5, 0], ease(u), 48); },
      // Every breath he lets out fills the cabin with carbon dioxide.
      (E, u, s) => { cabin('tired'); S.co2.pts.visible = true; S.co2.pts.material.opacity = .15 + u * .35;
        S.co2.set(q => { const ph = (q[0] + E.t * .12) % 1, a = q[1] * 6.283; return [Math.cos(a) * 1.9 * q[2], -.6 + q[3] * 2.4 + Math.sin(E.t + q[0] * 9) * .1, Math.sin(a) * 1.9 * q[2]]; });
        E.move([-1.8, 1.1, 1.2], [-1.7, 1.2, 1.0], [.1, .5, 0], [.1, .5, 0], ease(u), 56); }
    ],
    [ // 6 So he adds a canister of chemicals that soaks up the carbon dioxide.
      (E, u, s) => { cabin('tired'); S.can.visible = true; S.fan.rotation.y = E.t * 20; S.co2.pts.visible = true; S.co2.pts.material.opacity = .45 * (1 - u * .6);
        S.co2.set(q => { const ph = (q[0] + E.t * .5) % 1, a = q[1] * 6.283, r = 1.9 * q[2] * (1 - ph); return [-1.2 + Math.cos(a) * r, .7 + (q[3] - .5) * 2 * (1 - ph), -1.1 + Math.sin(a) * r]; });
        E.move([.4, 1.2, 1.4], [.2, 1.1, 1.2], [-1.2, .3, -1.1], [-1.2, .3, -1.1], ease(u), 48); },
      // This is a scrubber.
      (E, u, s) => { cabin('calm'); S.can.visible = true; S.fan.rotation.y = E.t * 20; E.move([-.2, .8, .2], [-.3, .7, .1], [-1.2, .2, -1.1], [-1.2, .2, -1.1], ease(u), 44); },
      // Now he can breathe.
      (E, u, s) => { cabin('happy'); S.can.visible = true; S.fan.rotation.y = E.t * 20; E.move([1.6, .9, 1.3], [1.5, .9, 1.1], [.1, .5, 0], [.1, .5, 0], ease(u), 46); }
    ],
    [ // 7 But when he tries to go back up, the pumps can't empty the tanks.
      (E, u, s) => { ocean(.9); setSub(3); S.pilot.root.visible = true; S.pilot.face('scared', E.t); S.oamb.intensity = .25; S.sub.position.set(0, -60.3 + Math.sin(E.t * 9) * .03, 0); S.sub.rotation.z = .05; fill(1);
        fish(true, K.V(8, -55, 0)); E.move([-4.5, -58.8, 5.4], [-4.2, -59, 5], [0, -60, 0], [0, -60, 0], ease(u), 48); }
    ],
    [ // 8 So he blasts high pressure air into the tanks and shoves all the water out.
      (E, u, s) => { ocean(.9); setSub(3); S.pilot.root.visible = true; S.oamb.intensity = .3; S.sub.position.set(0, -60.3, 0); fill(1 - E.ease(u)); bubbles(K.V(0, -60, .95), 1, 2.4);
        E.move([1.4, -59.5, 4.2], [1.2, -59.6, 3.8], [0, -60.8, .95], [0, -60.8, .95], ease(u), 44); },
      // This is an emergency blow.
      (E, u, s) => { ocean(.6); setSub(3); S.pilot.root.visible = true; S.pilot.face('happy', E.t); S.sub.position.set(0, -58 + s * s * 3, 0); S.sub.rotation.z = .45; fill(0); bubbles(S.sub.position, 1.4, 3);
        E.look(5, S.sub.position.y - 1, 7, 0, S.sub.position.y + 1, 0, 50); E.shake = .15; },
      // And the sub shoots back to the surface...
      (E, u, s) => { ocean(.1); setSub(3); S.pilot.root.visible = true; S.sub.position.set(0, -14 + u * 12, 0); S.sub.rotation.z = .6; fill(0); bubbles(S.sub.position, 1.4, 3); fish(true, S.sub.position);
        E.look(4, S.sub.position.y - 4, 8, 0, S.sub.position.y + 2, 0, 52); },
      // right next to your neighbor's fishing boat.
      (E, u, s) => { surface(); setSub(3); S.pilot.root.visible = true; const tb = W(8, 'boat') - .9, a = Math.max(0, E.t - tb); S.sub.position.set(2, Math.min(.2, -3 + a * 9) + (a > .5 ? Math.sin(a * 6) * .3 * Math.exp(-a * 2) : 0), 1); S.sub.rotation.set(0, -.4, .5 * Math.exp(-a * 2));
        S.splashS.pts.visible = a > .25 && a < 2.4; S.splashS.set(q => { const g = a - .25, an = q[0] * 6.283, v = 2 + q[1] * 4, up = 5 + q[2] * 6, tt = g * (.7 + q[3] * .5); return [2 + Math.cos(an) * v * tt, Math.max(0, up * tt - 6 * tt * tt), 1 + Math.sin(an) * v * tt]; });
        S.nb.pose(a > .3 ? 'panic' : 'sit', E.t); S.nb.face(a > .3 ? 'shock' : 'calm', E.t); E.look(-6, 2.6, 12, 4, 1, -1, 52); if (a > .3) E.shake = .25 * Math.exp(-(a - .3) * 4); }
    ],
    [ // 9 Great job, Jacob. You built a submarine.
      (E, u, s) => { surface(); setSub(3); S.pilot.root.visible = false; S.sub.position.set(2, .2 + Math.sin(E.t * 1.5) * .05, 1); S.sub.rotation.set(0, -.4, 0);
        K.j.root.visible = false; S.nb.pose('stand', E.t); S.nb.face('tired', E.t);
        S.hatchJ = S.hatchJ || (() => { const p = E.person({ shirt: 0x2fae57, pants: 0x3a3f4a, shoes: 0xf2f2f2, hair: 0x2a1a10, skin: 0xc98d62, scale: .7 }); S.sub.add(p.root); p.root.position.set(-.2, .55, 0); return p; })();
        S.hatchJ.root.visible = true; S.hatchJ.pose('wave', E.t); S.hatchJ.face('happy', E.t);
        E.move([-3, 2, 9], [-7, 7, 18], [2, 1, 0], [3, .8, -1], ease(u), 46); }
    ]
  ];
  const cuts = [['Boom', 'It', 'Jacob'], ['These', 'And'], ['and'], ['This', 'But'], ['This'], ['Every'], ['This', 'Now'], [], ['This', 'And', 'right'], []];
  // every shot starts clean: no props, no effects, no stray Jacob
  beats.forEach((b, i) => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { if (S.hatchJ) S.hatchJ.root.visible = false; S.splashS.pts.visible = false; S.bub.pts.visible = false;
    S.sub.visible = S.tub.visible = false; S.sub.scale.setScalar(1); K.fx.forEach(p => p.pts.visible = false); K.j.root.visible = false; K.water.position.y = .27; return f(E_, u, s, d); }; }));
  return { setup, beats, cuts };
})();
