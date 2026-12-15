/* Jacob builds a lighthouse (build format). Set: the river behind your house (E.buildWorld river: true), dusk/night for beats 0-9, day for 10-12.
   Real reference (US coastal/river lighthouses, NPS Fresnel lens pages): a tapered (conical) masonry tower, whitewashed stone/brick, wide at the base
   for stability, ~25-35 m tall (ours: 26 m to the gallery, base radius 3.4 m, top radius 2.1 m), arched door, small staggered windows up the stair;
   iron gallery deck on corbels with a railing ~1 m high; a polygonal/cylindrical iron LANTERN ROOM (~3.4 m across) with a low iron parapet wall,
   glazing held by astragal bars, a domed roof with a ventilator ball and a lightning rod. Inside: a Fresnel "beehive" lens (second order ~1.4 m
   across, ~2 m tall): rings of glass prisms in a brass frame around the lamp, with bull's-eye panels on the central drum that focus the light into
   beams; the lens turns on a turntable driven by a hand-wound clockwork (gears, governor) so each bull's-eye sweeps past as a flash. Each light has
   its own "characteristic" (e.g. Fl(2) 10s = two flashes every 10 s) printed on charts. Daymark = bold painted pattern so the tower can be told
   apart in daytime. Fishing boats ~8 m with a wheelhouse.
   STAGE CHAIN (one visible change each, on the same spot by the river bank at (LX, LZ)):
     0 aluminium stepladder on the bank + Jacob waving a flashlight  -> boat hits the rocks
     1 + tapered stone tower stacked course by course (gallery deck + railing on top)
     2   Jacob on the gallery with the same flashlight (too dim, a pin-prick from the river)
     3 + iron lantern room (parapet, glazing, astragals, dome, vent ball) dropped on top, big lamp on a pedestal inside -> glow everywhere
     4   (light spills all around, fades with distance)
     5 + Fresnel lens: prism rings + brass frame grow around the lamp, bull's-eye fires ONE beam
     6   (beam only one way: boat on the other side hits the rocks)
     7 + turntable + clockwork drive box with gears, governor and crank under the lens -> beam sweeps around
     8   (a second lighthouse across the bay sweeps the same way)
     9 + second bull's-eye panel next to the first -> double flash Fl(2); chart on the boat
    10   day: plain white tower blends with the clouds
    11 + black daymark bands painted down the tower
    12   hero: Jacob waves at a passing boat */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const LX = -8, LZ = -34, H = 26, RB = 3.4, RT = 2.1, GY = H + .25, LF = H + .3, LY = H + 2.6, RY = -2.2, BZ = -50;
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 12), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const rad = y => E.lp(RB, RT, y / H) + .12 * Math.sin(Math.PI * y / H) * 0;   // straight conical taper
  let M;
  function mats() {
    const stone = (c, dark) => new T.MeshStandardMaterial({ roughness: .9, map: E.canvasTex(512, 512, (x, w, h) => { x.fillStyle = dark; x.fillRect(0, 0, w, h);
      for (let r = 0; r < 16; r++) { const o = r % 2 ? 16 : 0; for (let k = -1; k < 16; k++) { const v = 228 + Math.floor(E.R2(-14, 10)); x.fillStyle = c(v); x.fillRect(k * 32 + o + 1.5, r * 32 + 1.5, 29, 29);
        for (let n = 0; n < 6; n++) { x.fillStyle = `rgba(90,85,75,${E.R2(.03, .09)})`; x.fillRect(k * 32 + o + E.R2(2, 26), r * 32 + E.R2(2, 26), E.R2(2, 6), E.R2(2, 6)); } } }
      for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(80,70,55,${E.R2(.02, .06)})`; x.fillRect(E.R2(0, w), 0, E.R2(2, 8), h); } }),
      bumpMap: null });
    M = {
      stoneW: stone(v => `rgb(${v},${v - 2},${v - 8})`, '#9a958a'),
      iron: K.real('paint', 0x23272c, { dirt: .3 }), ironR: K.real('paint', 0x6e2a22, { dirt: .3 }), dome: K.real('paint', 0x2a2f33, { dirt: .25 }),
      brass: K.real('metal', 0xc0953c), steel: K.real('metal', 0x9aa1a8, { dirt: .2 }), alu: K.real('metal', 0xc9cdd2, { repeat: [1, 4] }),
      glass: new T.MeshStandardMaterial({ color: 0xcfe6f2, roughness: .08, metalness: .2, transparent: true, opacity: .12, envMap: K.env, depthWrite: false, side: T.DoubleSide }),
      prism: new T.MeshStandardMaterial({ color: 0xa9c9d8, roughness: .05, metalness: .55, envMap: K.env, envMapIntensity: 1.1, transparent: true, opacity: .6, emissive: 0x000000 }),
      conc: K.real('concrete', 0xa9a59c, { dirt: .4 }), rock: K.real('concrete', 0x6d6a64, { repeat: [2, 2], dirt: .5 }), wood: K.real('wood', 0x8a6a48, { repeat: [2, 1] }),
      rub: K.real('rubber', 0x1c1d20), black: K.real('paint', 0x1b1d20, { dirt: .15 }), door: K.real('wood', 0x5b3a26, { repeat: [1, 2] }),
      lamp: E.std(0xfff2cf, { emissive: 0xffd890, emissiveIntensity: 1.5 }),
    };
  }

  /* ---------- tower: 10 stacked courses (lathe segments), base plinth, door, windows, gallery ---------- */
  function tower() {
    const g = S.tower = K.prop(new T.Group()); g.position.set(LX, 0, LZ); S.courses = [];
    E.mesh(K.lathe([[0, -1.4], [4.3, -1.4], [4.3, .35], [3.6, .5], [0, .5]], 48), M.conc, g, 0, 0, 0);              // foundation plinth
    const N = 10;
    for (let i = 0; i < N; i++) { const y0 = i * H / N, y1 = (i + 1) * H / N, c = new T.Group(); g.add(c);
      const m = E.mesh(K.lathe([[rad(y0), y0], [rad(y1), y1]], 56), M.stoneW.clone(), c, 0, 0, 0);
      m.material.map = M.stoneW.map.clone(); m.material.map.needsUpdate = true; m.material.map.wrapS = m.material.map.wrapT = T.RepeatWrapping; m.material.map.repeat.set(7, 1.6);
      m.userData.base = m.material.color.clone(); S.courses.push(c); }
    S.towerMats = S.courses.map(c => c.children[0].material);
    // door with stone surround + small windows up the stair (facing the camera side +x/+z)
    const da = Math.PI * .25; const dg = new T.Group(); dg.rotation.y = da; S.courses[0].add(dg);
    box(dg, 1.1, 2.1, .2, .04, M.door, 0, 1.55, RB - .05); box(dg, 1.5, .25, .3, .03, M.conc, 0, 2.72, RB - .02); [-1, 1].forEach(s => box(dg, .22, 2.3, .28, .03, M.conc, s * .66, 1.55, RB - .03));
    E.mesh(new T.SphereGeometry(.05, 12, 8), M.brass, dg, .35, 1.5, RB + .07); box(dg, 1.6, .2, .7, .03, M.conc, 0, .55, RB + .2);
    S.wins = []; [[6, .9], [11, .35], [16, 1.05], [21, .5]].forEach(q => { const wg = new T.Group(); wg.rotation.y = q[1]; S.courses[Math.floor(q[0] / (H / N))].add(wg); const r = rad(q[0]);
      box(wg, .55, .85, .2, .03, M.black, 0, q[0], r - .06); box(wg, .75, .12, .3, .02, M.conc, 0, q[0] - .5, r - .02); box(wg, .75, .12, .25, .02, M.conc, 0, q[0] + .5, r - .04);
      const gl = E.mesh(new T.PlaneGeometry(.45, .75), E.std(0x1c2a38, { roughness: .1, metalness: .4, emissive: 0xffc070, emissiveIntensity: 0 }), wg, 0, q[0], r + .05); S.wins.push(gl.material); });
    // daymark bands (stage 11): black sleeves just outside the masonry
    S.bands = []; [[4.5, 8.2], [11.2, 14.9], [17.9, 21.6]].forEach(q => { const prof = [[rad(q[0]) + .035, q[0]], [rad(q[1]) + .035, q[1]]];
      const m = E.mesh(K.lathe(prof, 56), K.real('paint', 0x17191c, { dirt: .2, side: T.DoubleSide }), g, 0, 0, 0); m.userData.q = q; S.bands.push(m); });
    // gallery: deck on corbels, railing
    const gal = S.gallery = new T.Group(); g.add(gal);
    E.mesh(new T.CylinderGeometry(2.95, 2.95, .25, 48), M.iron, gal, 0, H + .125, 0);
    E.mesh(new T.CylinderGeometry(2.4, 2.4, .02, 48), K.real('metal', 0x50565c, { repeat: [3, 3] }), gal, 0, H + .26, 0);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, c = E.mesh(K.bevelBox(.18, .7, .55, .03), M.iron, gal, Math.cos(a) * 2.35, H - .35, Math.sin(a) * 2.35); c.rotation.y = -a + Math.PI / 2; c.rotation.x = .35; c.rotation.order = 'YXZ'; }
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; tube(gal, [Math.cos(a) * 2.85, H + .25, Math.sin(a) * 2.85], [Math.cos(a) * 2.85, H + 1.25, Math.sin(a) * 2.85], .022, M.iron, 6); }
    [H + 1.25, H + .75].forEach((y, i) => { const r = E.mesh(new T.TorusGeometry(2.85, i ? .018 : .035, 8, 72), M.iron, gal, 0, y, 0); r.rotation.x = Math.PI / 2; });
  }

  /* ---------- lantern room + lamp pedestal (stage 3) ---------- */
  function lantern() {
    const g = S.lant = K.prop(new T.Group()); g.position.set(LX, 0, LZ);
    const room = S.room = new T.Group(); g.add(room);
    E.mesh(new T.CylinderGeometry(1.75, 1.8, .9, 32, 1, true), M.ironR, room, 0, LF + .45, 0).material.side = T.DoubleSide;
    E.mesh(new T.CylinderGeometry(1.8, 1.8, .08, 32), M.iron, room, 0, LF + .92, 0);
    E.mesh(new T.CylinderGeometry(1.72, 1.72, 2.7, 32, 1, true), M.glass, room, 0, LF + 2.3, 0).castShadow = false;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(room, .06, 2.75, .08, .01, M.iron, Math.cos(a) * 1.74, LF + 2.3, Math.sin(a) * 1.74).rotation.y = -a; }
    [LF + 1.6, LF + 2.6].forEach(y => { const r = E.mesh(new T.TorusGeometry(1.74, .025, 6, 48), M.iron, room, 0, y, 0); r.rotation.x = Math.PI / 2; });
    const cor = E.mesh(new T.TorusGeometry(1.82, .09, 10, 48), M.iron, room, 0, LF + 3.68, 0); cor.rotation.x = Math.PI / 2;
    E.mesh(K.lathe([[1.9, 0], [1.85, .15], [1.5, .6], [.9, 1.0], [.35, 1.18], [0, 1.22]], 48), M.dome, room, 0, LF + 3.7, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, rib = E.mesh(new T.TorusGeometry(1.25, .02, 6, 20, 1.15), M.iron, room, 0, LF + 3.72, 0); rib.rotation.set(0, -a, 0); rib.rotation.order = 'YXZ'; rib.rotation.x = 0; rib.scale.set(1.5, .95, 1); rib.visible = false; }
    E.mesh(new T.CylinderGeometry(.14, .2, .35, 16), M.iron, room, 0, LF + 5.05, 0); E.mesh(new T.SphereGeometry(.32, 24, 16), M.dome, room, 0, LF + 5.45, 0);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; E.mesh(new T.CylinderGeometry(.04, .04, .02, 8), M.black, room, Math.cos(a) * .3, LF + 5.45, Math.sin(a) * .3).rotation.set(Math.PI / 2, 0, a); }
    tube(room, [0, LF + 5.7, 0], [0, LF + 7.0, 0], .02, M.brass); E.mesh(new T.ConeGeometry(.05, .15, 8), M.brass, room, 0, LF + 7.05, 0);
    // access door in the parapet + vent holes
    box(room, .55, .7, .05, .01, M.iron, 1.2, LF + .45, 1.2).rotation.y = Math.PI / 4;
    // pedestal (cast iron column) + lamp
    E.mesh(K.lathe([[.0, 0], [.45, 0], [.45, .08], [.3, .14], [.22, .3], [.2, .9], [.28, 1.05], [.4, 1.12], [.4, 1.2], [0, 1.2]], 32), M.iron, g, 0, LF, 0);
    S.lampM = M.lamp; S.lamp = E.mesh(new T.SphereGeometry(.26, 24, 16), M.lamp, g, 0, LY, 0); E.mesh(new T.CylinderGeometry(.16, .22, .45, 24), M.brass, g, 0, LY - .42, 0); E.mesh(new T.CylinderGeometry(.08, .1, .45, 16, 1, true), M.glass, g, 0, LY + .4, 0);
    E.mesh(new T.CylinderGeometry(.04, .04, .9, 10), M.brass, g, 0, LF + 1.6, 0);
    S.glow = new T.Sprite(new T.SpriteMaterial({ map: E._dot, color: 0xffd9a0, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 1 })); S.glow.position.set(0, LY, 0); g.add(S.glow);
    S.pl = new T.PointLight(0xffd59a, 0, 30, 1.6); S.pl.position.set(0, LY, 0); g.add(S.pl);
    // Fresnel lens (stage 5) on a turntable
    const L = S.lens = new T.Group(); L.position.set(0, LY, 0); g.add(L); S.rings = [];
    const prof = y => .82 * Math.sqrt(Math.max(0, 1 - Math.pow(y / 1.15, 2))) + .08;
    const ys = [-1.0, -.86, -.72, -.58, -.44, .44, .58, .72, .86, 1.0];
    ys.forEach((y, i) => { const r = E.mesh(new T.TorusGeometry(prof(y), .055, 6, 56), M.prism, L, 0, y, 0); r.rotation.x = Math.PI / 2; r.scale.z = 1.6; r.userData.k = Math.abs(y); S.rings.push(r); });
    const drum = E.mesh(new T.CylinderGeometry(.86, .86, .62, 56, 1, true), M.prism, L, 0, 0, 0); S.rings.push(drum); drum.userData.k = 0;
    [-.25, -.1, .1, .25].forEach(y => { const r = E.mesh(new T.TorusGeometry(.875, .02, 6, 56), M.prism, L, 0, y, 0); r.rotation.x = Math.PI / 2; r.userData.k = .1; S.rings.push(r); });
    S.bars = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, pts = []; for (let k = 0; k <= 16; k++) { const y = -1.12 + k * 2.24 / 16; pts.push(V3(Math.cos(a) * (prof(y) + .08), y, Math.sin(a) * (prof(y) + .08))); }
      S.bars.push(E.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 32, .018, 6), M.brass, L, 0, 0, 0)); }
    [-1.12, 1.12].forEach(y => { const r = E.mesh(new T.TorusGeometry(.36, .03, 8, 32), M.brass, L, 0, y, 0); r.rotation.x = Math.PI / 2; S.bars.push(r); });
    // bull's-eye panels (concentric rings facing local +x); panel 2 (stage 9) sits 30 degrees around
    const bull = (ang) => { const b = new T.Group(); b.rotation.y = ang; L.add(b); E.mesh(new T.CircleGeometry(.25, 32), M.prism, b, .9, 0, 0).rotation.y = Math.PI / 2;
      [.07, .13, .19, .25].forEach(r => { E.mesh(new T.TorusGeometry(r, .012, 6, 32), M.brass, b, .9, 0, 0).rotation.y = Math.PI / 2; }); return b; };
    S.bull1 = bull(0); S.bull2 = bull(-.5);
    // turntable + clockwork drive (stage 7)
    const cw = S.clock = new T.Group(); g.add(cw);
    E.mesh(new T.CylinderGeometry(.7, .7, .06, 48), M.brass, cw, 0, LF + 1.27, 0); S.tt = E.mesh(new T.TorusGeometry(.62, .03, 8, 48), M.steel, cw, 0, LF + 1.31, 0); S.tt.rotation.x = Math.PI / 2;
    const cb = new T.Group(); cb.position.set(.5, LF + .97, 0); cw.add(cb); S.cbox = cb;
    box(cb, .44, .5, .5, .03, M.iron, 0, 0, 0); box(cb, .02, .44, .44, .005, M.glass, .225, 0, 0);
    S.gears = []; [[.24, .1, .08, .16, 24], [.24, -.1, -.1, .11, 18], [.24, -.05, .14, .08, 14]].forEach(q => { const gg = new T.Group(); gg.position.set(q[0], q[1], q[2]); cb.add(gg);
      E.mesh(new T.CylinderGeometry(q[3], q[3], .02, 32), M.brass, gg, 0, 0, 0).rotation.z = Math.PI / 2;
      for (let i = 0; i < q[4]; i++) { const a = i / q[4] * Math.PI * 2; E.mesh(new T.BoxGeometry(.02, .03, .025), M.brass, gg, 0, Math.cos(a) * (q[3] + .012), Math.sin(a) * (q[3] + .012)).rotation.x = -a; }
      gg.userData.n = q[4]; S.gears.push(gg); });
    const gov = S.gov = new T.Group(); gov.position.set(0, .34, 0); cb.add(gov); tube(gov, [0, 0, 0], [0, .2, 0], .012, M.steel); [-1, 1].forEach(s => { tube(gov, [0, .18, 0], [s * .12, .08, 0], .008, M.steel); E.mesh(new T.SphereGeometry(.035, 12, 10), M.brass, gov, s * .12, .08, 0); });
    const cr = S.crank = new T.Group(); cr.position.set(.26, -.05, 0); cb.add(cr); tube(cr, [0, 0, 0], [.05, 0, 0], .015, M.steel); tube(cr, [.05, 0, 0], [.05, .18, 0], .012, M.steel); tube(cr, [.05, .18, 0], [.15, .18, 0], .018, M.wood);
    const lb = K.decal('BARBIER & BENARD', .3, .05, '#2a2f33', '#d8b866'); lb.position.set(0, .2, .256); cb.add(lb);
    // beams (additive cones), one per bull's-eye
    const beamM = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { k: { value: 1 }, L: { value: 90 } },
      vertexShader: 'varying float d;varying vec3 n;varying vec3 vp;void main(){d=position.x;vec4 mv=modelViewMatrix*vec4(position,1.);vp=mv.xyz;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform float k,L;varying float d;varying vec3 n;varying vec3 vp;void main(){float f=pow(abs(dot(normalize(n),normalize(-vp))),2.);float a=k*pow(1.-clamp(d/L,0.,1.),1.6)*smoothstep(0.,1.2,d)*(.25+.75*f)*.6;gl_FragColor=vec4(vec3(1.,.9,.65)*a,1.);}' });
    const cone = () => { const ge = new T.ConeGeometry(6, 90, 40, 1, true); ge.translate(0, -45, 0); ge.rotateZ(Math.PI / 2); return ge; };
    S.beam1 = new T.Mesh(cone(), beamM()); S.beam1.position.set(0, LY, 0); g.add(S.beam1); S.beam1.renderOrder = 5;
    S.beam2 = new T.Mesh(cone(), beamM()); S.beam2.position.set(0, LY, 0); g.add(S.beam2); S.beam2.renderOrder = 5;
  }

  /* ---------- stepladder, flashlight ---------- */
  function ladder() {
    const g = S.lad = K.prop(new T.Group()); g.position.set(LX, 0, LZ - 1.5);
    [-1, 1].forEach(s => { tube(g, [s * .26, 0, .55], [s * .2, 1.82, .05], .025, M.alu); tube(g, [s * .26, 0, -.6], [s * .2, 1.75, -.05], .022, M.alu);
      E.mesh(new T.BoxGeometry(.07, .04, .09), M.rub, g, s * .26, .02, .55); E.mesh(new T.BoxGeometry(.07, .04, .09), M.rub, g, s * .26, .02, -.6); });
    S.steps = []; [.32, .64, .96, 1.28, 1.6].forEach((y, i) => { const z = E.lp(.55, .05, y / 1.82); box(g, .5 - i * .02, .04, .13, .01, M.alu, 0, y, z); S.steps.push([y + .02, z]); });
    box(g, .5, .08, .3, .02, K.real('plastic', 0xd04a2a), 0, 1.84, 0); [.5, 1.1].forEach(y => tube(g, [-.22, y, -.6 + y * .3], [.22, y, -.6 + y * .3], .012, M.alu));
    tube(g, [0, 1.1, .2], [0, 1.0, -.25], .006, M.steel);
    const dc = K.decal('CAUTION', .2, .06, '#e0a923', '#1b1d22'); dc.position.set(.2, 1.3, .2); dc.rotation.set(-.27, 0, 0); g.add(dc);
    // flashlight in Jacob's right hand (child of his wrist)
    const f = S.flash = new T.Group(); K.j.aR.wr.add(f); f.position.set(0, -.085, .01); f.visible = false;
    E.mesh(new T.CylinderGeometry(.022, .022, .17, 16), K.real('rubber', 0x2a2d31), f, 0, 0, 0); E.mesh(new T.CylinderGeometry(.034, .024, .05, 20), K.real('metal', 0x9aa1a8), f, 0, -.105, 0);
    E.mesh(new T.CircleGeometry(.03, 20), E.std(0xffffff, { emissive: 0xfff2cc, emissiveIntensity: 2 }), f, 0, -.131, 0).rotation.x = Math.PI / 2;
    const fb = new T.ConeGeometry(.9, 7, 24, 1, true); fb.translate(0, -3.5, 0);
    S.fbeam = new T.Mesh(fb, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: 'varying float d;void main(){d=-position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float d;void main(){float a=.16*pow(1.-clamp(d/7.,0.,1.),2.);gl_FragColor=vec4(vec3(1.,.95,.8)*a,1.);}' }));
    S.fbeam.position.set(0, -.13, 0); f.add(S.fbeam);
    S.fglow = new T.Sprite(new T.SpriteMaterial({ map: E._dot, color: 0xfff0c8, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); S.fglow.scale.setScalar(.14); S.fglow.material.opacity = .7; S.fglow.position.set(0, -.14, 0); f.add(S.fglow);
  }

  /* ---------- fishing boats, rocks, second lighthouse, night sky, day clouds ---------- */
  function boat(hullC, name) {
    const g = K.prop(new T.Group());
    const ge = new T.BoxGeometry(8, 1.7, 2.8, 32, 6, 8), p = ge.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const u = (x + 4) / 8;
      const bow = x > 1.2 ? Math.pow((x - 1.2) / 2.8, 1.7) : 0, sternTaper = x < -3.2 ? (-.2 * (-3.2 - x)) : 0;
      let wz = (1 - bow * .96 + sternTaper * .2); const yb = (y + .85) / 1.7; wz *= .45 + .55 * Math.sqrt(Math.max(0, yb));
      z *= wz; y += (y > 0 ? .35 * Math.pow(u, 3) : 0) + (y < 0 ? bow * .6 * (1 - yb) : 0); x += (y > 0 ? bow * .25 : 0); p.setXYZ(i, x, y, z); }
    ge.computeVertexNormals();
    const hull = E.mesh(ge, K.real('paint', hullC, { dirt: .35, repeat: [1, 1] }), g, 0, .55, 0);
    E.mesh(new T.BoxGeometry(7.6, .14, .06), K.real('paint', 0xe9e4d8), g, -.2, .95, 1.32).visible = true; E.mesh(new T.BoxGeometry(7.6, .14, .06), K.real('paint', 0xe9e4d8), g, -.2, .95, -1.32);
    E.mesh(new T.BoxGeometry(7.6, .04, 2.6), M.wood, g, -.4, 1.32, 0).scale.set(.85, 1, .92);
    E.mesh(new T.BoxGeometry(8.2, .12, .1), K.real('paint', 0x8a2b22), g, 0, .12, 0).scale.set(.98, 1, 1);   // boot stripe hint (hidden mostly)
    const wh = new T.Group(); wh.position.set(-.8, 1.34, 0); g.add(wh);
    box(wh, 2.1, 1.75, 2.0, .06, K.real('paint', 0xeeeae0, { dirt: .3 }), 0, .88, 0); box(wh, 2.4, .1, 2.2, .03, K.real('paint', 0x2d4f6b), 0, 1.8, 0);
    [[1.06, 0, Math.PI / 2], [0, 1.01, 0], [0, -1.01, Math.PI]].forEach(q => { for (let k = -1; k <= 1; k += (q[0] ? 1 : 2)) { const wnd = E.mesh(new T.PlaneGeometry(.5, .55), E.std(0x1d2a36, { roughness: .1, metalness: .4, emissive: 0xffc070, emissiveIntensity: 0 }), wh, q[0], 1.15, q[1] + (q[0] ? k * .62 : 0)); wnd.rotation.y = q[2]; if (!q[0]) wnd.position.x = k * .55; g.userData.w = (g.userData.w || []).concat(wnd.material); } });
    tube(g, [1.6, 1.32, 0], [1.6, 5.2, 0], .06, K.real('paint', 0xeeeae0)); tube(g, [1.6, 3.6, 0], [3.3, 2.0, 0], .04, M.steel); tube(g, [1.6, 4.9, 0], [3.9, 1.4, 0], .008, M.steel); tube(g, [1.6, 4.9, 0], [-3.6, 1.4, 0], .008, M.steel);
    E.mesh(new T.SphereGeometry(.07, 12, 8), E.std(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1.5 }), g, 1.6, 5.25, 0);
    E.mesh(new T.SphereGeometry(.06, 12, 8), E.std(0xff2a2a, { emissive: 0xff2a2a, emissiveIntensity: 1.5 }), wh, .4, 1.86, -1.1); E.mesh(new T.SphereGeometry(.06, 12, 8), E.std(0x2aff5a, { emissive: 0x2aff5a, emissiveIntensity: 1.5 }), wh, .4, 1.86, 1.1);
    tube(wh, [-.6, 1.8, .5], [-.6, 2.6, .5], .06, M.black); E.mesh(new T.CylinderGeometry(.18, .18, .06, 20), M.rub, wh, .6, 2.0, 0);
    [-2.6, -1.2, .4, 2.0].forEach(x => [-1, 1].forEach(s => { const t = E.mesh(new T.TorusGeometry(.18, .07, 10, 20), M.rub, g, x, .8, s * 1.38); }));
    E.mesh(new T.BoxGeometry(1.0, .5, .8), K.real('plastic', 0x2f6fa8), g, -3.0, 1.6, .5); E.mesh(new T.BoxGeometry(.8, .5, .8), K.real('plastic', 0xe08a2a), g, -3.0, 1.6, -.5);   // fish crates
    const nm = K.decal(name, 1.1, .22, '#ffffff', '#1b1d22'); nm.position.set(2.2, 1.05, 1.41); nm.rotation.y = -.12; g.add(nm);
    const nm2 = K.decal(name, 1.1, .22, '#ffffff', '#1b1d22'); nm2.position.set(2.2, 1.05, -1.41); nm2.rotation.y = Math.PI + .12; g.add(nm2);
    g.userData.hull = hull; return g;
  }
  function world() {
    const r = S.rocks = K.prop(new T.Group());
    [[-1.5, -47, 2.2], [1.2, -49, 1.6], [-3.6, -50, 1.4], [-15.5, -47.5, 2.0], [-18.2, -49.5, 1.5], [-13, -50.5, 1.2], [3.5, -46, 1.1]].forEach((q, i) => {
      const ge = new T.IcosahedronGeometry(1, 3), p = ge.attributes.position; for (let k = 0; k < p.count; k++) { const v = V3(p.getX(k), p.getY(k), p.getZ(k)), n = 1 + .28 * E.noise.noise3d(v.x * 1.3 + i, v.y * 1.3, v.z * 1.3) + .1 * E.noise.noise3d(v.x * 4, v.y * 4 + i, v.z * 4); p.setXYZ(k, v.x * n, v.y * n * .8, v.z * n); } ge.computeVertexNormals();
      const m = E.mesh(ge, M.rock, r, q[0], RY - .6, q[1]); m.scale.set(q[2] * 1.3, q[2] * 1.2, q[2]); m.rotation.y = i; });
    S.boatA = boat(0x2a5d7c, 'MARY ANN'); S.boatB = boat(0x8b2f26, 'LUCKY 7');
    // a second lighthouse across the bay (far bank)
    const o = S.other = K.prop(new T.Group()); o.position.set(-60, 0, -92);
    E.mesh(K.lathe([[0, -8], [3.2, -8], [2.6, 18], [0, 18]], 32), K.real('paint', 0xd9d4c6, { dirt: .3 }), o, 0, 0, 0); E.mesh(new T.CylinderGeometry(2.6, 2.6, .25, 32), M.iron, o, 0, 18.1, 0);
    E.mesh(new T.CylinderGeometry(1.5, 1.5, 2.2, 24, 1, true), M.glass, o, 0, 19.5, 0); E.mesh(K.lathe([[1.7, 0], [1.2, .6], [0, 1]], 24), M.dome, o, 0, 20.6, 0);
    S.oglow = new T.Sprite(new T.SpriteMaterial({ map: E._dot, color: 0xffe2a8, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); S.oglow.position.set(0, 19.5, 0); S.oglow.scale.setScalar(6); o.add(S.oglow);
    S.obeam = new T.Mesh(S.beam1.geometry, S.beam1.material.clone()); S.obeam.position.set(0, 19.5, 0); o.add(S.obeam);
    E.mesh(new T.BoxGeometry(30, 10, 14), K.real('concrete', 0x5d6a4a), o, 0, -5, 4);   // headland
    // night: sky dome, moon, stars
    const n = S.night = K.prop(new T.Group());
    n.add(new T.Mesh(new T.SphereGeometry(1300, 48, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p;float h(vec3 q){return fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);}void main(){vec3 d=normalize(p);float k=smoothstep(-.02,.55,d.y);vec3 c=mix(vec3(.36,.27,.42),vec3(.03,.06,.17),k);c=mix(c,vec3(.55,.38,.36),smoothstep(.12,0.,d.y)*.6);vec3 q=floor(d*420.);float s=step(.9965,h(q))*smoothstep(.05,.3,d.y);gl_FragColor=vec4(c+vec3(s*.9),1.);}' })));
    const moon = new T.Mesh(new T.CircleGeometry(22, 40), new T.MeshBasicMaterial({ color: 0xf3f0e2, fog: false })); moon.position.set(-420, 380, -900); moon.lookAt(0, 0, 0); n.add(moon);
    S.moonL = new T.DirectionalLight(0x9db4ff, .0); S.moonL.position.set(-30, 60, 50); E.scene.add(S.moonL);
    // day clouds for beat 10 (big soft puffs right behind the tower)
    const cl = S.clouds = K.prop(new T.Group()); const cmm = E.std(0xffffff, { roughness: 1, emissive: 0xffffff, emissiveIntensity: .45 });
    { const c0 = V3(LX + 10, 1.6, LZ + 4.5), dr = V3(LX, 20, LZ).sub(c0).normalize(), sd = V3(-dr.z, 0, dr.x).normalize(), up = V3().crossVectors(sd, dr);
      for (let i = 0; i < 30; i++) { const p = c0.clone().addScaledVector(dr, E.R2(90, 140)).addScaledVector(sd, E.R2(-45, 45)).addScaledVector(up, E.R2(-30, 30)); const m = E.mesh(new T.IcosahedronGeometry(E.R2(9, 16), 2), cmm, cl, p.x, p.y, p.z); m.castShadow = false; } }
    S.capt = E.person({ real: true, shirt: 0x34526e, pants: 0x2c2f36, shoes: 0x3a2a1e, hair: 0x8c8c86, skin: 0xd6a37f }); K.outline(S.capt.root, .008); S.boatA.add(S.capt.root); S.capt.root.position.set(-1.7, 1.34, 1.25); S.capt.root.rotation.y = Math.PI / 2;
    // nautical chart (beat 9) on the boat's hatch
    const ch = S.chart = new T.Mesh(new T.PlaneGeometry(1.0, .7), new T.MeshStandardMaterial({ roughness: .8, map: E.canvasTex(1024, 716, (x, w, h) => {
      x.fillStyle = '#f4efd9'; x.fillRect(0, 0, w, h); x.fillStyle = '#cfe3ea'; x.beginPath(); x.moveTo(0, h * .38); for (let i = 0; i <= 20; i++) x.lineTo(i * w / 20, h * (.38 + .05 * Math.sin(i * 1.3))); x.lineTo(w, h * .7); for (let i = 20; i >= 0; i--) x.lineTo(i * w / 20, h * (.7 + .04 * Math.sin(i * .9))); x.fill();
      x.fillStyle = '#e8d9a6'; x.fillRect(0, 0, w, h * .36); x.fillRect(0, h * .73, w, h * .27); x.strokeStyle = '#8aa'; x.lineWidth = 1; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(i * w / 12, 0); x.lineTo(i * w / 12, h); x.stroke(); }
      const star = (cx, cy, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 10 : 24; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.fill(); x.fillStyle = 'rgba(200,40,140,.8)'; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 60, -.4, .6); x.fill(); };
      star(260, h * .34, '#7a1f6e'); star(780, h * .76, '#7a1f6e');
      x.fillStyle = '#1b1d22'; x.font = '900 54px Mont'; x.fillText('Fl(2) 10s', 140, h * .24); x.fillText('Fl 5s', 690, h * .93); x.font = '800 30px Mont'; x.fillText("JACOB'S LIGHT", 140, h * .12); x.fillText('BAY LIGHT', 690, h * .84);
      x.fillStyle = '#4a6b7a'; x.font = '800 22px Mont'; [[420, 300, '7'], [520, 350, '9'], [600, 300, '12'], [480, 420, '8']].forEach(q => x.fillText(q[2], q[0], q[1])); }) }));
    ch.rotation.x = -Math.PI / 2; ch.position.set(.95, 1.66, 0); S.boatA.add(ch); E.mesh(K.bevelBox(1.15, .2, .85, .02), M.wood, S.boatA, .95, 1.55, 0);
  }

  /* ---------- day / night ---------- */
  function scan() {
    S.hemi = K.yardGroup.children.find(c => c.isHemisphereLight); S.rim = K.yardGroup.children.filter(c => c.isDirectionalLight && c !== K.sun)[0];
    S.cloudM = null; S.sunDisc = null; S.winM = [];
    K.yardGroup.traverse(m => { if (!m.isMesh || !m.material) return; const mt = m.material;
      if (mt.emissive && mt.emissiveIntensity === .25 && mt.color.getHex() === 0xffffff) S.cloudM = mt;
      if (m.geometry && m.geometry.type === 'CircleGeometry') S.sunDisc = m;
      if (mt.color && mt.color.getHex() === 0x3d6a91 && mt.metalness === .4 && !S.winM.includes(mt)) S.winM.push(mt); });
    S.day = { sun: K.sun.intensity, sunC: K.sun.color.getHex(), hemi: S.hemi.intensity, hc: S.hemi.color.getHex(), hg: S.hemi.groundColor.getHex(), fog: K.fog.color.getHex(), fn: K.fog.near, ff: K.fog.far, bt: E.bloom.threshold, bs: E.bloom.strength };
  }
  function setNight(on) {
    S.night.visible = on; S.moonL.intensity = on ? .5 : 0;
    K.sun.intensity = on ? .2 : S.day.sun; K.sun.color.setHex(on ? 0xa7b8ff : S.day.sunC);
    S.hemi.intensity = on ? .55 : S.day.hemi; S.hemi.color.setHex(on ? 0x8796c8 : S.day.hc); S.hemi.groundColor.setHex(on ? 0x2c3a3a : S.day.hg);
    K.fog.color.setHex(on ? 0x1c2340 : S.day.fog); K.fog.near = on ? 70 : S.day.fn; K.fog.far = on ? 520 : S.day.ff;
    if (S.cloudM) { S.cloudM.emissiveIntensity = on ? 0 : .25; S.cloudM.color.setHex(on ? 0x2a3150 : 0xffffff); }
    if (S.sunDisc) S.sunDisc.visible = !on;
    S.winM.forEach(m => { m.emissive = m.emissive || new T.Color(); m.emissive.setHex(0xffc36a); m.emissiveIntensity = on ? .9 : 0; });
    S.wins.forEach(m => m.emissiveIntensity = on ? 1.2 : 0); [S.boatA, S.boatB].forEach(b => (b.userData.w || []).forEach(m => m.emissiveIntensity = on ? 1.0 : 0));
    E.bloom.threshold = on ? .68 : S.day.bt; E.bloom.strength = on ? .45 : S.day.bs;
    if (on) E.tint = [.92, .96, 1.08];
  }

  function build() { mats(); tower(); lantern(); ladder(); world(); scan();
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.wind = Pp(160, { color: 0xffffff, size: .25, opacity: .5 }); S.exh = Pp(120, { color: 0x9a9a9a, size: .5, opacity: .35 }); S.paint = Pp(200, { color: 0x15171a, size: .12, opacity: .9 });
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.06, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .6 }), S.stars, 0, 0, 0);
  }
  function setup() { T = E.THREE; K = E.buildWorld(E, { river: true }); build(); K.riverWater.material.roughness = .45; K.riverWater.material.metalness = .05; }

  /* ---------- state ---------- */
  // st: stage index (see chain). o.courses 0..1 stacking progress, o.lantY drop offset, o.lens 0..1, o.clock 0..1, o.b2 0..1, o.bands 0..1, o.ang beam angle, o.k1/o.k2 beam strengths
  function setL(st, o) {
    o = o || {};
    S.tower.visible = st >= 1; S.lad.visible = st === 0 || o.ladder === true;
    const cp = o.courses == null ? 1 : o.courses;
    S.courses.forEach((c, i) => { const N = S.courses.length, ti = cp * (N + 1.5) - i; const u = E.cl(ti, 0, 1); c.visible = ti > 0; c.position.y = (1 - E.easeOutBack(u, 1.1)) * 6; c.children[0].material.opacity = 1; });
    S.gallery.visible = st >= 1 && (o.courses == null || cp > .96); S.gallery.position.y = o.courses == null ? 0 : (1 - E.easeOutBack(E.cl((cp - .96) * 25, 0, 1))) * 4;
    S.lant.visible = st >= 3; S.room.position.y = o.lantY || 0;
    const night = st <= 9 && !o.day;
    const lit = st >= 3 && night && o.lamp !== false; S.lampM.emissiveIntensity = lit ? 2.2 : .2;
    const lens = st >= 5 ? (o.lens == null ? 1 : o.lens) : 0; S.lens.visible = lens > 0;
    S.rings.forEach(r => { const u = E.cl(lens * 1.6 - r.userData.k * .8, 0, 1); r.visible = u > 0; r.scale.set(Math.max(.01, E.easeOutBack(u)), Math.max(.01, E.easeOutBack(u)), r.geometry.type === 'TorusGeometry' ? 1.6 * Math.max(.01, E.easeOutBack(u)) : 1); });
    S.bars.forEach((b, i) => { b.visible = lens > .55 + i * .02; });
    S.bull1.visible = lens > .85; S.bull1.scale.setScalar(Math.max(.01, E.easeOutBack(E.cl((lens - .85) * 6.7, 0, 1))));
    const b2 = st >= 9 ? (o.b2 == null ? 1 : o.b2) : 0; S.bull2.visible = b2 > 0; S.bull2.position.y = (1 - E.easeOutBack(b2)) * 1.4; S.bull2.scale.setScalar(Math.max(.01, b2 > 0 ? 1 : 0));
    const ck = st >= 7 ? (o.clock == null ? 1 : o.clock) : 0; S.clock.visible = ck > 0; S.cbox.scale.setScalar(Math.max(.01, E.easeOutBack(ck))); S.tt.scale.setScalar(Math.max(.01, E.easeOutBack(ck)));
    const ang = o.ang == null ? .55 : o.ang; S.lens.rotation.y = ang;
    S.gears.forEach((g, i) => g.rotation.x = (o.gear || 0) * (i % 2 ? -1 : 1) * 24 / g.userData.n); S.gov.rotation.y = (o.gear || 0) * 4; S.crank.rotation.x = o.crank || 0;
    // light: glow + point light + beams
    const spill = lit ? (lens > .85 ? .35 : 1) : 0; S.glow.visible = lit; S.glow.scale.setScalar(lit ? (lens > .85 ? 1.8 : 3.0) * (o.glowK == null ? 1 : Math.max(.01, o.glowK)) : 1); S.glow.material.opacity = lit ? .75 : 0;
    S.pl.intensity = lit ? 1.4 * (lens > .85 ? .6 : 1) : 0;
    const beamOn = lit && lens > .85; const k1 = (o.k1 == null ? 1 : o.k1) * (beamOn ? 1 : 0) * E.cl((lens - .85) * 7, 0, 1), k2 = (o.k2 == null ? 1 : o.k2) * (beamOn && b2 > .9 ? 1 : 0);
    S.beam1.visible = k1 > .01; S.beam1.material.uniforms.k.value = k1; S.beam1.rotation.y = ang;
    S.beam2.visible = k2 > .01; S.beam2.material.uniforms.k.value = k2; S.beam2.rotation.y = ang - .5;
    S.bands.forEach((m, i) => { const u = E.cl((o.bands == null ? (st >= 11 ? 1 : 0) : o.bands) * 3.2 - (2 - i) * 1.0, 0, 1); m.visible = u > 0; const q = m.userData.q;
      m.scale.y = Math.max(.001, u); m.position.y = q[1] * (1 - u); });
    setNight(night);
    return S;
  }
  // flashing pattern for the double-flash characteristic: two quick flashes then dark (Fl(2))
  const fl2 = t => { const p = t % 5; return Math.max(Math.exp(-Math.pow((p - .3) / .14, 2)), Math.exp(-Math.pow((p - 1.1) / .14, 2))); };
  const boatAt = (b, x, z, ry, t, tilt) => { b.visible = true; const bob = Math.sin(t * 1.6 + x * .1) * .08; b.position.set(x, RY - .55 + bob, z); b.rotation.set(Math.sin(t * 1.1) * .03 + (tilt ? tilt[0] : 0), ry, Math.sin(t * 1.3) * .025 + (tilt ? tilt[1] : 0)); return b; };
  function exhaust(b, k) { S.exh.pts.visible = k > 0; if (!k) return; b.updateMatrixWorld(true); const p = b.localToWorld(V3(-.8 - .6, 1.34 + 2.6, .5)); S.exh.set(q => { const ph = (q[0] + E.t * .5) % 1; return [p.x + ph * 1.5 + (q[1] - .5) * ph, p.y + ph * 2.2, p.z + (q[2] - .5) * ph]; }); }
  // a boat that chugs from x0 toward the rocks and bonks at time tb (bow tip at xr)
  function bonkBoat(b, x0, xr, z, dir, tb, t) {
    const v = 2.4, d = t - tb; let x, tilt = [0, 0];
    if (d < 0) x = xr - dir * v * (-d) * (1 - Math.exp(d * .3)) - dir * 4 * 0 + 0, x = xr - dir * v * (-d);
    else { x = xr + dir * (.35 * (1 - Math.exp(-d * 6))); tilt = [E.wobble(d, .12, 1.4, 1.6), dir * (-.16 * (1 - Math.exp(-d * 3)) + E.wobble(d, .05, 1.2, 2))]; }
    boatAt(b, x - dir * 4, z, dir > 0 ? 0 : Math.PI, t, tilt); exhaust(b, d < .6 ? 1 : 0);
    if (d > 0 && d < 2.4) K.splash([x, RY + .2, z], d, .8); if (d > 0 && d < .35) E.shake = .1; return d;
  }
  function starsAt(h) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(h.x + Math.cos(a) * .3, h.y + .25 + Math.sin(a * 2) * .04, h.z + Math.sin(a) * .3); m.rotation.y = E.t * 4; }); }
  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const J = (x, y, z, ry, pose, face) => K.jacob(x, z, ry, pose || 'stand', face || 'calm', E.t, y);
  // Jacob on the stepladder: h 0..1 climb progress, wave = flashlight waving on
  function onLadder(h, face, wave) {
    const st = S.steps, k = E.cl(h, 0, 1) * 4, i = Math.floor(Math.min(3.999, k)), f = k - i, lz = LZ - 1.5;
    const y = E.lp(i ? st[i - 1][0] : 0, st[i][0], E.smooth(E.cl(f * 1.6, 0, 1))), zz = E.lp(i ? st[i - 1][1] : .75, st[i][1], E.smooth(f)) + .1;
    const j = J(LX, y + (h >= 1 ? .0 : 0), lz + zz + .0, Math.PI, 'stand', face); j.root.position.y = h >= 1 ? st[3][0] : y;
    const rung = (n) => V3(LX + (n % 2 ? .1 : -.1), lz + 0, 0);
    if (h < 1) { j.legReach('L', V3(LX - .1, (i ? st[i - 1][0] : 0) + .06, lz + (i ? st[i - 1][1] : .75) + .02)); j.legReach('R', V3(LX + .1, st[i][0] + .06 + (f < .5 ? .15 * Math.sin(f * 2 * Math.PI) : 0), lz + st[i][1] + .02));
      j.reach('L', V3(LX - .22, j.root.position.y + 1.05, lz + E.lp(.55, .05, (j.root.position.y + 1.05) / 1.82)), { hand: 'grip' }); }
    else { j.reach('L', V3(LX - .2, 1.86, lz + .05), { hand: 'grip' }); }
    S.flash.visible = true;
    const sh = j.root.position.y + 1.45, sw = wave ? Math.sin(E.t * 4.2) : 0;
    j.reach('R', wave ? V3(LX + .25 + sw * .35, sh + .4, lz - .55) : V3(LX + .3, sh - .7, lz - .2), { hand: 'grip', lock: false });
    return j;
  }
  // Jacob on the gallery at angle a (rad, measured in the world xz plane around the tower), facing outward
  const galPos = (a, r) => [LX + Math.cos(a) * (r || 2.45), LZ + Math.sin(a) * (r || 2.45)];
  function onGal(a, pose, face, r) { const p = galPos(a, r); return J(p[0], GY, p[1], Math.atan2(Math.cos(a), Math.sin(a)), pose, face); }
  const lp = (y) => V3(LX, y, LZ);
  function faceCam(j, d, off) { const h = head(j), ry = j.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(f.z, 0, -f.x); look([h.x + f.x * d + r.x * (off || 0), h.y + .06, h.z + f.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }

  const beats = [
    [ // 0 Your friend Jacob wants to keep boats off the rocks in the river at night.
      (E, u, s) => { setL(0); boatAt(S.boatA, 30, BZ, Math.PI, E.t); exhaust(S.boatA, 1); const j = K.walk(K.j, [LX + 3, LZ + 6], [LX, LZ + .2], s, { speed: 1.1, faceTo: Math.PI }); S.flash.visible = true;
        mv([LX + 16, 6.5, LZ + 10], [LX + 14, 5.5, LZ + 8.5], [LX + 2, 1.2, LZ - 8], [LX + 1, 1.4, LZ - 6], E.smooth(u), 52); },
      // He climbs a stepladder and waves a flashlight. Boom, he has a lighthouse.
      (E, u, s) => { setL(0); const h = E.cl((E.t - W(0, 'climbs')) / 1.1, 0, 1); onLadder(h, h < 1 ? 'focus' : 'happy', E.t > W(0, 'waves'));
        boatAt(S.boatA, 22 - s * 1.6, BZ, Math.PI, E.t); mv([LX + 4.4, 1.7, LZ - .6], [LX + 4.6, 2.1, LZ - .9], [LX - .3, 1.7, LZ - 1.8], [LX - .3, 2.2, LZ - 1.9], E.smooth(u), 50); },
      // A boat chugs past... and bonks right into the rocks.
      (E, u, s) => { setL(0); onLadder(1, E.t > W(0, 'bonks') ? 'shock' : 'happy', true); const d = bonkBoat(S.boatA, 14, -2.6, BZ + 1.2, -1, W(0, 'bonks'), E.t);
        mv([LX + 22, 5, LZ - 2], [LX + 21, 4.6, LZ - 3], [LX + 2, 0, BZ + 2], [LX + 4, -.5, BZ + 2], E.smooth(u), 54); },
      // Jacob. Come on, bro.
      (E, u, s) => { setL(0); const j = onLadder(1, 'tired', false); bonkBoat(S.boatA, 14, -2.6, BZ + 1.2, -1, W(0, 'bonks'), E.t); j.act('facepalm', E.t - W(0, 'Jacob', 1) - .3, { side: 'L' });
        const h = head(j); look([h.x + .55, h.y + .05, h.z - 1.6], [h.x, h.y - .05, h.z], 42); }
    ],
    [ // 1 So he stacks a tall stone tower, wide at the bottom and narrow at the top,
      (E, u, s) => { const t0 = W(1, 'stacks') - .2, c = E.cl((E.t - t0) / 3.2, 0, 1); setL(1, { courses: c }); const j = J(LX + 6.5, 0, LZ + 5.5, -2.3, 'stand', 'focus'); j.act('present', E.t - W(1, 'stacks'), { side: 'R' });
        if (c > .05 && c < .98) { E.shake = .02; K.dust(V3(LX, 0, LZ), .5, E.t); }
        mv([LX + 26, 9, LZ + 6], [LX + 28, 15, LZ + 7], [LX, 9, LZ], [LX, 13, LZ], E.smooth(u), 56); },
      // so the wind can't tip it. This is a tapered tower.
      (E, u, s) => { setL(1); const j = J(LX + 4.6, 0, LZ + 3.0, -2.2, 'stand', 'proud'); j.act('point', E.t - W(1, 'tapered') + .1, { dir: [-.3, .9, .3] });
        S.wind.pts.visible = true; S.wind.set(q => { const ph = (q[0] + E.t * .7) % 1; return [LX + 30 - ph * 60, 2 + q[1] * 24, LZ - 4 + q[2] * 8]; });
        mv([LX + 9, .8, LZ + 9], [LX + 8.5, .9, LZ + 8.5], [LX, 11, LZ], [LX, 12.5, LZ], E.smooth(u), 52); }
    ],
    [ // 2 But his flashlight is way too dim up there.
      (E, u, s) => { setL(2); const j = onGal(-1.2, 'stand', 'focus'); S.flash.visible = true; const h = head(j); j.reach('R', V3(h.x + .15 + Math.sin(E.t * 3) * .2, h.y - .1, h.z - .6), { hand: 'grip', lock: false });
        boatAt(S.boatB, 26, BZ - 6, Math.PI, E.t); mv([LX + 40, 4, BZ - 10], [LX + 39, 4.3, BZ - 10.5], [LX, 20, LZ], [LX, 22, LZ], E.smooth(u), 52); },
      // It's giving birthday candle.
      (E, u, s) => { setL(2); const j = onGal(-1.2, 'stand', 'tired'); S.flash.visible = true; const h0 = head(j); j.reach('R', V3(h0.x + .2, h0.y - .05, h0.z - .5), { hand: 'grip', lock: false });
        const h = head(j); look([h.x + .4, h.y + .1, h.z - 1.7], [h.x, h.y - .1, h.z], 42); }
    ],
    [ // 3 So he builds a glass room on top with a big lamp inside.
      (E, u, s) => { const t0 = W(3, 'builds') - .1, k = E.cl((E.t - t0) / 1.6, 0, 1), on = E.t > W(3, 'lamp') + .2; setL(3, { lantY: (1 - E.easeOutBack(k, 1.2)) * 9, lamp: on, glowK: on ? E.cl((E.t - W(3, 'lamp') - .2) / .4, 0, 1) : 0 });
        if (k > .9 && k < 1) E.shake = .06; const j = onGal(.9, 'stand', k < 1 ? 'focus' : 'happy', 2.55); j.act('present', E.t - W(3, 'room') - .3, { side: 'L' });
        mv([LX + 10, H + 4, LZ + 9], [LX + 9, H + 3, LZ + 8], [LX, H + 2.2, LZ], [LX, H + 2.2, LZ], E.smooth(u), 54); },
      // This is the lantern room.
      (E, u, s) => { setL(3); onGal(.9, 'stand', 'proud', 2.55); mv([LX + 4.3, LF + 2.2, LZ + 3.0], [LX + 4.0, LF + 2.0, LZ + 2.8], [LX, LF + 2.3, LZ], [LX, LF + 2.2, LZ], E.smooth(u), 50); }
    ],
    [ // 4 But the light spills everywhere, and far away it fades to nothing.
      (E, u, s) => { setL(3); onGal(.9, 'stand', 'calm', 2.55); boatAt(S.boatB, 40 - s * .8, BZ - 8, Math.PI, E.t);
        const k = E.smooth(u); look([E.lp(LX + 10, LX + 52, k), E.lp(H + 4, 3, k), E.lp(LZ + 8, BZ - 12, k)], [E.lp(LX, LX + 8, k), E.lp(H + 1, 6, k), E.lp(LZ, LZ - 6, k)], 56); }
    ],
    [ // 5 So he surrounds the lamp with rings of glass prisms that bend the light
      (E, u, s) => { const k = E.cl((E.t - W(5, 'surrounds') + .1) / 3.2, 0, 1); setL(5, { lens: k * .84 }); const j = onGal(.9, 'stand', 'focus', 2.55); j.act('present', E.t - W(5, 'rings'), { side: 'L' });
        mv([LX + 2.6, LF + 2.6, LZ + 3.0], [LX + 2.4, LF + 2.5, LZ + 2.7], [LX, LY, LZ], [LX, LY, LZ], E.smooth(u), 50); },
      // into one strong beam.
      (E, u, s) => { const k = .84 + E.cl((E.t - W(5, 'strong')) / .5, 0, 1) * .16; setL(5, { lens: k }); onGal(.9, 'stand', 'shock', 2.55);
        mv([LX + 30, 14, LZ + 22], [LX + 31, 15, LZ + 23], [LX + 8, H, LZ - 10], [LX + 8, H, LZ - 10], E.smooth(u), 58); },
      // This is a Fresnel lens.
      (E, u, s) => { setL(5); mv([LX + 1.5, LY + .2, LZ + 1.0], [LX + 1.4, LY + .1, LZ + .95], [LX, LY, LZ], [LX, LY, LZ], E.smooth(u), 48); }
    ],
    [ // 6 But the beam only points one way.
      (E, u, s) => { setL(6); boatAt(S.boatB, -40 + s * 2, BZ + 1, 0, E.t); exhaust(S.boatB, 1);
        mv([LX + 4, 34, LZ + 30], [LX + 2, 35, LZ + 29], [LX, 10, LZ - 18], [LX - 2, 9, LZ - 18], E.smooth(u), 58); },
      // A boat on the other side bonks the rocks.
      (E, u, s) => { setL(6); bonkBoat(S.boatB, -36, -13.2, BZ + 2.0, 1, W(6, 'bonks'), E.t);
        mv([LX - 22, 5, LZ - 4], [LX - 21, 4.6, LZ - 4.5], [LX - 6, 0, BZ + 2], [LX - 5, -.5, BZ + 2], E.smooth(u), 54); },
      // That's an L.
      (E, u, s) => { setL(6); bonkBoat(S.boatB, -36, -13.2, BZ + 2.0, 1, W(6, 'bonks'), E.t); const j = onGal(-2.4, 'stand', 'tired'); j.act('facepalm', E.t - W(6, "That's") - .2);
        const h = head(j); const o = V3(Math.cos(-2.4), 0, Math.sin(-2.4)); look([h.x + o.x * 1.7 + .4, h.y + .05, h.z + o.z * 1.7], [h.x, h.y - .05, h.z], 42); }
    ],
    [ // 7 So he sets the lens on a turntable, turned by a wind-up clock motor,
      (E, u, s) => { const k = E.cl((E.t - W(7, 'sets') + .1) / 1.2, 0, 1), cr = Math.max(0, E.t - W(7, 'wind-up')) * 5;
        setL(7, { clock: k, ang: .55 + Math.max(0, E.t - W(7, 'wind-up') - .4) * .25, crank: cr, gear: cr * .6 });
        const j = J(LX + 1.28, LF, LZ + .02, -Math.PI / 2, 'stand', 'focus'); S.cbox.updateMatrixWorld(true);
        if (k >= 1) { const hp = S.crank.localToWorld(V3(.13, .18, 0)); j.act('grip', E.t - W(7, 'wind-up') + .3, { at: [null, hp], hands: 'grip', lean: false }); }
        else j.act('present', E.t - W(7, 'sets') - .5, { side: 'R' });
        mv([LX + .35, LF + 1.6, LZ + 1.5], [LX + .32, LF + 1.55, LZ + 1.42], [LX + 1.0, LF + 1.1, LZ], [LX + 1.0, LF + 1.1, LZ], E.smooth(u), 50); },
      // so the beam sweeps all the way around.
      (E, u, s) => { setL(7, { ang: .55 + (E.t - W(7, 'wind-up') - .4) * .9, gear: E.t * 3 });
        mv([LX + 30, 30, LZ + 28], [LX + 28, 32, LZ + 27], [LX, 14, LZ - 6], [LX, 14, LZ - 6], E.smooth(u), 60); },
      // This is a clockwork drive.
      (E, u, s) => { setL(7, { ang: .55 + (E.t - W(7, 'wind-up') - .4) * .9, gear: E.t * 3 }); const gp = S.cbox.localToWorld(V3(0, 0, 0));
        mv([gp.x + .88, gp.y + .2, gp.z + .38], [gp.x + .82, gp.y + .18, gp.z + .35], [gp.x + .24, gp.y, gp.z], [gp.x + .24, gp.y, gp.z], E.smooth(u), 46); }
    ],
    [ // 8 But from the river, his light looks
      (E, u, s) => { const a = .55 + (E.t - W(7, 'wind-up') - .4) * .9; setL(8, { ang: a }); S.other.visible = true; S.obeam.rotation.y = a + 1.3; S.obeam.visible = true;
        boatAt(S.boatA, 60, BZ - 8, Math.PI, E.t); mv([110, RY + 4, BZ - 12], [108, RY + 4.2, BZ - 12], [-30, 14, -58], [-30, 14, -60], E.smooth(u), 52); },
      // just like the one across the bay.
      (E, u, s) => { const a = .55 + (E.t - W(7, 'wind-up') - .4) * .9; setL(8, { ang: a }); S.other.visible = true; S.obeam.rotation.y = a + 1.3; S.obeam.visible = true;
        const b = boatAt(S.boatA, 18, BZ - 10, Math.PI, E.t); b.updateMatrixWorld(true); const pp = b.localToWorld(V3(-2.6, 1.34, -.4));
        const j = J(pp.x, pp.y, pp.z, Math.PI / 2 - .5, 'stand', 'scared'); j.act('scratchHead', E.t - W(8, 'one') + .2); faceCam(j, 1.7, -.3); }
    ],
    [ // 9 So he gives his light its own pattern of flashes and dark gaps.
      (E, u, s) => { const k = E.cl((E.t - W(9, 'gives')) / .9, 0, 1), on = E.t > W(9, 'pattern'); const f = on ? fl2(E.t - W(9, 'pattern')) : 1; setL(9, { b2: k, ang: -.6, k1: f, k2: f });
        const j = onGal(.9, 'stand', 'focus', 2.55); j.act('point', E.t - W(9, 'gives') - .2, { dir: [-.5, .3, -.8] });
        mv([LX + .4, LY + .4, LZ + 3.3], [LX + .35, LY + .3, LZ + 3.1], [LX, LY - .05, LZ], [LX, LY - .05, LZ], E.smooth(u), 50); },
      // This is the light's characteristic.
      (E, u, s) => { const a = -.6 + (E.t - W(9, 'This')) * .5 + 1.6, f = fl2(E.t - W(9, 'pattern')); setL(9, { ang: a, k1: f, k2: f }); S.other.visible = true; S.obeam.rotation.y = a + 1.3; S.obeam.visible = true;
        mv([LX + 46, 6, BZ - 6], [LX + 45, 6.3, BZ - 6], [LX - 4, 18, LZ - 4], [LX - 2, 18, LZ - 4], E.smooth(u), 56); },
      // Sailors look it up on their charts.
      (E, u, s) => { setL(9, { ang: 1.0 + s * .5, k1: 0, k2: 0 }); const b = boatAt(S.boatA, 18, BZ - 10, Math.PI, E.t); b.updateMatrixWorld(true);
        const pp = b.localToWorld(V3(.95, 1.47, -.85));
        const j = J(pp.x, pp.y, pp.z, b.rotation.y, 'stand', 'focus'); j.act('point', E.t - W(9, 'look') - .2, { dir: [.05, -.65, .75] });
        const c = b.localToWorld(V3(.95, 1.66, -.05)), c0 = b.localToWorld(V3(1.1, 2.75, 1.0)), c1 = b.localToWorld(V3(1.07, 2.65, .92)); mv([c0.x, c0.y, c0.z], [c1.x, c1.y, c1.z], [c.x, c.y, c.z], [c.x, c.y, c.z], E.smooth(u), 46); }
    ],
    [ // 10 But in the daytime, the white tower blends into the clouds.
      (E, u, s) => { setL(10, { day: true }); S.clouds.visible = true; J(LX + 3.5, 0, LZ + 4.5, -2.4, 'stand', 'calm');
        mv([LX + 10, 1.6, LZ + 4.5], [LX + 9.6, 1.7, LZ + 4.2], [LX, 19, LZ], [LX, 20.5, LZ], E.smooth(u), 58); },
      // Bro thought he cooked.
      (E, u, s) => { setL(10, { day: true }); S.clouds.visible = true; const j = J(LX + 3.5, 0, LZ + 4.5, -2.4, 'stand', 'tired'); j.act('shrug', E.t - W(10, 'thought') - .2);
        const h = head(j); look([h.x - 1.2, h.y + .1, h.z - 1.2 + 0], [h.x, h.y - .05, h.z], 44); }
    ],
    [ // 11 So he paints bold stripes on the tower.
      (E, u, s) => { const k = E.cl((E.t - W(11, 'paints') + .1) / 2.5, 0, 1); setL(11, { day: true, bands: k }); const j = onGal(.9, 'stand', 'focus', 2.55); j.act('point', E.t - W(11, 'paints'), { dir: [.6, -.6, .5] });
        S.paint.pts.visible = k > 0 && k < 1; if (S.paint.pts.visible) S.paint.set(q => { const ph = (q[0] + E.t * 1.3) % 1, a = .9 + (q[1] - .5) * .5, y = H - ph * H * k; return [LX + Math.cos(a) * (E.lp(RB, RT, y / H) + .1), y, LZ + Math.sin(a) * (E.lp(RB, RT, y / H) + .1)]; });
        mv([LX + 26, 12, LZ + 8], [LX + 25, 13, LZ + 7], [LX, 12, LZ], [LX, 13, LZ], E.smooth(u), 56); },
      // This is a daymark.
      (E, u, s) => { setL(11, { day: true }); J(LX + 4.5, 0, LZ + 4.5, -2.3, 'stand', 'proud').act('thumbsUp', E.t - W(11, 'daymark'));
        mv([LX + 20, 3, LZ + 4], [LX + 19, 3.5, LZ + 3.5], [LX, 13, LZ], [LX, 14, LZ], E.smooth(u), 56); }
    ],
    [ // 12 He's so locked in, he waves at every boat.
      (E, u, s) => { setL(12, { day: true }); const b = boatAt(S.boatA, 5 - s * 1.2, -43, Math.PI, E.t); exhaust(b, 1); S.capt.pose('wave', E.t); S.capt.face('happy', E.t);
        const j = J(LX + 2.5, 0, LZ - 2.6, Math.PI - .2, 'wave', 'happy'); mv([LX + 13, 2.2, -51], [LX + 12.4, 2.3, -50.6], [LX + 3.5, 2.0, LZ - 3], [LX + 3.2, 2.1, LZ - 3], E.smooth(u), 54); },
      // Great job, Jacob. You built a lighthouse. What should he build next?
      (E, u, s) => { setL(12, { day: true }); const b = boatAt(S.boatA, 1 - s * 1.2, -43, Math.PI, E.t); exhaust(b, 1); S.capt.pose('wave', E.t); S.capt.face('happy', E.t);
        J(LX + 3.2, 0, LZ - 2.6, Math.PI * .75, 'wave', 'happy'); mv([LX + 28, 7, LZ + 6], [LX + 27, 8, LZ + 6.5], [LX + 1, 12, LZ - 4], [LX + 1, 13, LZ - 4], E.smooth(u), 58); }
    ]
  ];
  const cuts = [['climbs', 'boat', 'Jacob'], ['wind'], ['giving'], ['This'], [], ['one', 'This'], ['boat', "That's"], ['sweeps', 'This'], ['one'], ['This', 'Sailors'], ['Bro'], ['daymark'], ['Great']];
  const pre = () => { K.reset(); S.flash.visible = false; S.stars.visible = false; S.wind.pts.visible = S.exh.pts.visible = S.paint.pts.visible = false; S.other.visible = false;
    S.clouds.visible = false; S.room.position.y = 0; S.capt.root.visible = true; S.capt.pose('stand', E.t); S.capt.face('calm', E.t); [S.boatA, S.boatB].forEach(b => b.visible = false); S.rocks.visible = true; };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setL(9, { ang: .9 }); look([LX + 24, 8, LZ + 4], [LX, 14, LZ], 56); },
    (E_, u, s) => { pre(); setL(12, { day: true }); look([LX + 24, 5, LZ + 4], [LX, 14, LZ], 56); },
    (E_, u, s) => { pre(); setL(9, { ang: .9 }); look([LX + 2.7, LY + .1, LZ + 2.0], [LX, LY - .1, LZ], 50); },
    (E_, u, s) => { pre(); setL(12, { day: true }); boatAt(S.boatA, 6, BZ + 1, Math.PI, 3); look([12, 1.5, BZ + 9], [5, -1, BZ + 1], 50); },
    (E_, u, s) => { pre(); setL(12, { day: true }); const j = J(LX + 3.2, 0, LZ - 2.6, Math.PI * .75, 'stand', 'happy'); faceCam(j, 1.5, .3); },
  ];
  return { setup, beats, cuts, heroShots };
})();
