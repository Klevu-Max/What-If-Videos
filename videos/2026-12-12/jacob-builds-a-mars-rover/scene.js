/* Jacob builds a Mars rover (build format). Tested on a red-sand "Mars yard" in your backyard (NASA JPL has a real Mars Yard for this).
   Real reference (JPL Mars 2020 press kit; JPL "Breaks observed in rover wheel treads"; Planetary Society "Curiosity wheel damage"):
   Perseverance is about 3 m long, 2.7 m wide, 2.2 m tall; six aluminium wheels ~0.5 m across and 0.4 m wide, milled from one block,
   with zigzag (chevron) grousers that bear the weight and give traction; rocker-bogie suspension (rocker carries the front wheel,
   bogie carries the middle and rear wheels, a differential bar links the two sides); ~2.1 m five-joint robotic arm; mast with
   navigation and science cameras; hazard cameras low on the body; hexagonal high-gain antenna on the rear deck; the MMRTG turns heat
   from radioactive decay into electricity (no sunlight needed). Ground clearance ~0.6 m.
   Rover frame: forward +z, centre between the middle wheels, ground y = 0.
   Stages: 0 RC car + taped webcam, 1 body + rocker-bogie + plastic wheels + solar array, 2 aluminium grouser wheels,
   3 + mast cameras, hazcams, computer and arm, 4 solar array replaced by the RTG power pack. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const YX = 0, YZ = 2.5;                    // Mars yard centre
  const RW = .25;                            // wheel radius
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 14), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  let M;
  function mats() {
    M = {
      white: K.real('paint', 0xeceae4, { dirt: .25 }), alu: K.real('metal', 0xc9ced3, { dirt: .2 }), aluD: K.real('metal', 0x9aa1a8, { dirt: .3 }),
      dark: K.real('metal', 0x2c3036), black: K.real('plastic', 0x1d1f23), gold: K.real('metal', 0xc8a050, { repeat: [3, 3] }),
      foil: K.real('fabric', 0xd9b46a, { repeat: [5, 5], metalness: .6 }), carbon: K.real('carbon', 0x222222),
      tan: K.real('paint', 0xd8cdb4, { dirt: .35 }), lens: K.glass(0x1a2a3a), plastW: K.real('plastic', 0xcfcbc0), rub: K.real('rubber', 0x1c1d20, { repeat: [3, 1] }),
      rcRed: K.real('paint', 0xc8332b), tape: K.real('fabric', 0x9aa0a6, { repeat: [2, 1] }), fin: K.real('metal', 0x2a2d31, { repeat: [1, 2] }),
      sand: K.real('concrete', 0xc0663a, { repeat: [10, 10] }), rock: E.std(0x8e4a2c, { roughness: .95, flatShading: true }), rock2: E.std(0x6e3a24, { roughness: .95, flatShading: true }),
    };
    const cells = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#c9ccd0'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const g = c.createLinearGradient(0, y * 64, 0, y * 64 + 64); g.addColorStop(0, '#1d3f7a'); g.addColorStop(1, '#14305f'); c.fillStyle = g; c.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); c.strokeStyle = 'rgba(200,210,230,.35)'; c.lineWidth = 1; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x * 64 + 3 + k * 14.5, y * 64 + 3); c.lineTo(x * 64 + 3 + k * 14.5, y * 64 + 61); c.stroke(); } } });
    cells.wrapS = cells.wrapT = T.RepeatWrapping; cells.repeat.set(3, 2);
    M.solar = new T.MeshPhysicalMaterial({ map: cells, roughness: .25, metalness: .3, clearcoat: 1, clearcoatRoughness: .05, envMap: K.env, envMapIntensity: .8 });
    M.dusty = new T.MeshStandardMaterial({ color: 0xb4683e, roughness: 1 });
  }
  /* ---------- Mars yard set ---------- */
  function yard() {
    const g = S.yard = K.prop(new T.Group());
    const d = E.mesh(new T.CircleGeometry(7, 64), M.sand, g, YX, .015, YZ); d.rotation.x = -Math.PI / 2;
    const rim = E.mesh(new T.RingGeometry(7, 7.25, 64), E.std(0x9a8a74, { roughness: .9 }), g, YX, .02, YZ); rim.rotation.x = -Math.PI / 2;
    S.rocks = [];
    [[-4.5, 4.2, .35], [3.6, 5.6, .28], [-2.0, -1.4, .3], [4.8, .6, .22], [-5.4, 1.0, .25], [1.6, 6.8, .3], [-.6, 7.6, .2], [5.6, 3.6, .3]].forEach((q, i) => { const r = E.mesh(new T.DodecahedronGeometry(q[2], 1), i % 2 ? M.rock : M.rock2, g, YX + q[0], q[2] * .4, YZ + q[1] - 2.5); r.scale.set(1.3, .75, 1.1); r.rotation.y = i; });
    for (let i = 0; i < 40; i++) { const a = E.R2(0, 6.28), rr = E.R2(1, 6.5); const r = E.mesh(new T.DodecahedronGeometry(E.R2(.04, .1), 0), M.rock2, g, YX + Math.cos(a) * rr, .02, YZ + Math.sin(a) * rr); r.rotation.set(i, i * 2, 0); }
    // the climb rock (beat 1) and the steer-around rock (beat 5) and flip rock (beat 0)
    S.climb = E.mesh(new T.DodecahedronGeometry(.32, 1), M.rock, g, YX - .2, .08, YZ + 1.06); S.climb.scale.set(1.4, .7, 1.0);
    S.avoid = E.mesh(new T.DodecahedronGeometry(.45, 1), M.rock2, g, YX + 1.6, .12, YZ); S.avoid.scale.set(1.2, .8, 1.2);
    S.flipRock = E.mesh(new T.DodecahedronGeometry(.07, 0), M.rock, g, YX - 1.0, .03, YZ + .2);
    const sp = new T.Group(); sp.position.set(YX - 5.6, 0, YZ + 4.8); g.add(sp); tube(sp, [0, 0, 0], [0, 1.4, 0], .04, M.aluD); const sg = K.decal('MARS YARD', 1.0, .3, '#b8562f', '#ffffff'); sg.position.set(0, 1.35, .05); sp.add(sg);
    // Jacob's mission-control table: laptop + walkie-talkie
    const tb = S.table = new T.Group(); tb.position.set(YX - 4.2, 0, YZ + 3.4); g.add(tb); tb.rotation.y = .7;
    box(tb, 1.2, .05, .6, .01, K.real('plastic', 0xe4e2dc), 0, .74, 0); [[-.55, -.25], [.55, -.25], [-.55, .25], [.55, .25]].forEach(q => tube(tb, [q[0], 0, q[1]], [q[0], .72, q[1]], .018, M.aluD));
    box(tb, .34, .02, .24, .005, M.dark, 0, .775, .05); const scr = new T.Group(); scr.position.set(0, .78, -.07); scr.rotation.x = -.25; tb.add(scr); box(scr, .34, .23, .015, .005, M.dark, 0, .115, 0);
    S.screen = E.mesh(new T.PlaneGeometry(.31, .2), new T.MeshBasicMaterial({ color: 0xffffff }), scr, 0, .115, .009);
    S.scrTex = []; ['SENDING.', 'SENDING..', 'SENDING...'].forEach((t, i) => { const c = E.canvasTex(256, 160, (x, w, h) => { x.fillStyle = '#0d1b2a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = '700 30px Mont'; x.fillText('CMD: STOP', 16, 50); x.fillStyle = '#ffb340'; x.fillText(t, 16, 92); x.fillStyle = '#25384d'; x.fillRect(16, 112, 224, 18); x.fillStyle = '#ff6b3d'; x.fillRect(16, 112, 30 + i * 12, 18); }); S.scrTex.push(c); });
    S.screen.material.map = S.scrTex[0];
  }
  /* ---------- stage 0: RC buggy with a taped webcam ---------- */
  function rc() {
    const g = S.rc = K.prop(new T.Group()); const inn = S.rcIn = new T.Group(); g.add(inn);
    box(inn, .2, .03, .42, .01, M.black, 0, .07, 0);
    const sh = new T.Shape(); sh.moveTo(-.2, 0); sh.lineTo(-.08, .07); sh.lineTo(.1, .08); sh.lineTo(.22, .03); sh.lineTo(.22, 0); sh.lineTo(-.2, 0);
    const bg = new T.ExtrudeGeometry(sh, { depth: .19, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, curveSegments: 8 }); bg.translate(0, 0, -.095); bg.rotateY(-Math.PI / 2);
    E.mesh(bg, M.rcRed, inn, 0, .085, 0); const dc = K.decal('7', .06, .06, '#ffffff', '#c8332b'); dc.position.set(.112, .12, 0); dc.rotation.y = Math.PI / 2; inn.add(dc);
    box(inn, .24, .012, .06, .004, M.black, 0, .19, -.2); [-.09, .09].forEach(x => box(inn, .01, .06, .05, .003, M.black, x, .16, -.2));       // wing
    tube(inn, [.06, .1, -.15], [.06, .42, -.17], .003, M.black, 6);                                                                         // antenna
    S.rcW = []; [[-1, .14], [1, .14], [-1, -.14], [1, -.14]].forEach(q => { const w = new T.Group(); w.position.set(q[0] * .13, .055, q[1]); inn.add(w);
      const t = E.mesh(new T.CylinderGeometry(.055, .055, .045, 20), M.rub, w, 0, 0, 0); t.rotation.z = Math.PI / 2;
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; E.mesh(new T.BoxGeometry(.05, .012, .012), M.rub, w, 0, Math.cos(a) * .058, Math.sin(a) * .058).rotation.x = a; }
      E.mesh(new T.CylinderGeometry(.03, .03, .047, 12), K.real('plastic', 0xffc21a), w, 0, 0, 0).rotation.z = Math.PI / 2; S.rcW.push(w); });
    const cam = new T.Group(); cam.position.set(0, .18, .07); inn.add(cam); E.mesh(new T.SphereGeometry(.035, 20, 14), M.black, cam, 0, 0, 0); E.mesh(new T.CircleGeometry(.016, 18), M.lens, cam, 0, 0, .036);
    E.mesh(new T.BoxGeometry(.06, .03, .04), M.black, cam, 0, -.035, 0); [-.02, .02].forEach(z => box(inn, .21, .004, .025, .002, M.tape, 0, .155, .07 + z));
    tube(inn, [0, .16, .05], [-.05, .1, -.25], .003, M.black, 6);
  }
  /* ---------- the rover ---------- */
  function wheel(kind) { // kind 'plastic' | 'alu'; axis along x, centre at origin
    const g = new T.Group(), sp = new T.Group(); g.add(sp); g.userData.spin = sp;
    if (kind === 'plastic') {
      const sh = E.mesh(new T.CylinderGeometry(RW * .92, RW * .92, .3, 36, 1, true), M.plastW, sp, 0, 0, 0); sh.rotation.z = Math.PI / 2; sh.material.side = T.DoubleSide;
      [-1, 1].forEach(s => { const d = E.mesh(new T.CylinderGeometry(RW * .92, RW * .92, .015, 36), M.plastW, sp, s * .15, 0, 0); d.rotation.z = Math.PI / 2; });
      E.mesh(new T.CylinderGeometry(.06, .06, .33, 16), M.dark, sp, 0, 0, 0).rotation.z = Math.PI / 2;
      S.tears = S.tears || []; const tear = new T.Group(); sp.add(tear); tear.visible = false; S.tears.push(tear);
      for (let i = 0; i < 6; i++) { const a = i * 1.05; const h = E.mesh(new T.CircleGeometry(.07 + (i % 3) * .015, 5), E.std(0x111111, { side: T.DoubleSide }), tear, .02 * i, Math.cos(a) * RW * .93, Math.sin(a) * RW * .93); h.lookAt(0, 0, 0); h.rotation.z += i; }
    } else {
      const sh = E.mesh(new T.CylinderGeometry(RW - .012, RW - .012, .4, 48, 1, true), M.alu, sp, 0, 0, 0); sh.rotation.z = Math.PI / 2; sh.material.side = T.DoubleSide;
      const n = 24; for (let i = 0; i < n; i++) { const a = new T.Group(); a.rotation.x = i / n * Math.PI * 2; sp.add(a);
        [-1, 1].forEach(s => { const gr = E.mesh(new T.BoxGeometry(.21, .016, .012), M.aluD, a, s * .1, RW - .005, 0); gr.rotation.y = s * .45; }); }   // chevron grousers
      E.mesh(new T.TorusGeometry(RW - .012, .008, 6, 48), M.aluD, sp, .2, 0, 0).rotation.y = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, c = new T.CatmullRomCurve3([V3(.12, Math.cos(a) * .07, Math.sin(a) * .07), V3(.16, Math.cos(a + .35) * .15, Math.sin(a + .35) * .15), V3(.2, Math.cos(a + .2) * (RW - .02), Math.sin(a + .2) * (RW - .02))]);
        E.mesh(new T.TubeGeometry(c, 10, .01, 6), M.aluD, sp, 0, 0, 0); }                                                                                           // curved spokes
      E.mesh(new T.CylinderGeometry(.075, .075, .14, 24), M.dark, sp, .1, 0, 0).rotation.z = Math.PI / 2;
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; E.mesh(new T.CylinderGeometry(.007, .007, .02, 6), M.alu, sp, .17, Math.cos(a) * .05, Math.sin(a) * .05).rotation.z = Math.PI / 2; }
      // small holes (the JPL wheels have odometry holes / damage-tolerant skin) - decorative: Morse-code-like holes
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2; const h = E.mesh(new T.CircleGeometry(.012, 10), M.dark, sp, -.05, Math.cos(a) * (RW - .008), Math.sin(a) * (RW - .008)); h.lookAt(-.05, Math.cos(a) * 2, Math.sin(a) * 2); }
    }
    return g;
  }
  function rover() {
    const R = S.rv = K.prop(new T.Group()); const body = S.body = new T.Group(); R.add(body);
    // warm electronics box: white panels, gold foil band, deck plate
    box(body, 1.1, .5, 1.75, .04, M.white, 0, .87, .05);
    box(body, 1.12, .08, 1.77, .02, M.foil, 0, .64, .05);
    box(body, 1.2, .04, 1.9, .01, M.alu, 0, 1.14, .05);                                                // top deck
    for (let i = 0; i < 4; i++) K.panelLine(body, [.551, .65, -.75 + i * .5], [.551, 1.1, -.75 + i * .5]); for (let i = 0; i < 4; i++) K.panelLine(body, [-.551, .65, -.75 + i * .5], [-.551, 1.1, -.75 + i * .5]);
    K.bolts(body, Array.from({ length: 14 }, (_, i) => [(i % 2 ? .58 : -.58), 1.16, -.8 + Math.floor(i / 2) * .27]), .012);
    const nd = K.decal('NASA  JPL  JACOB', .7, .08, '#eceae4', '#1b1d22'); nd.position.set(.552, .95, .05); nd.rotation.y = Math.PI / 2; body.add(nd);
    const fl = K.decal('USA', .16, .06, '#eceae4', '#2a3f7a'); fl.position.set(-.552, .95, .3); fl.rotation.y = -Math.PI / 2; body.add(fl);
    // front: hazcam pair (stage 3+) and a sample tool box
    S.haz = new T.Group(); body.add(S.haz); [-1, 1].forEach(s => { box(S.haz, .12, .08, .08, .01, M.dark, s * .2, .72, .96); E.mesh(new T.CircleGeometry(.025, 18), M.lens, S.haz, s * .2, .72, 1.001); });
    [-1, 1].forEach(s => { box(S.haz, .12, .08, .08, .01, M.dark, s * .2, .72, -.86); });
    // computer box on deck (stage 3+): rover compute element with a status light
    S.comp = new T.Group(); body.add(S.comp); box(S.comp, .4, .14, .3, .01, M.gold, -.25, 1.23, .45); S.led = E.mesh(new T.SphereGeometry(.015, 10, 8), E.std(0x3cff6a, { emissive: 0x22ff55, emissiveIntensity: 1 }), S.comp, -.05, 1.3, .6);
    const cd = K.decal('RCE', .14, .05, '#c8a050', '#1b1d22'); cd.position.set(-.25, 1.23, .601); S.comp.add(cd);
    // mast (stage 3+): pole + head with navcams, mastcam pair and a big round science lens
    const mast = S.mast = new T.Group(); mast.position.set(.32, 1.16, .62); body.add(mast);
    tube(mast, [0, 0, 0], [0, 1.0, 0], .045, M.white, 16); box(mast, .14, .12, .14, .02, M.dark, 0, .05, 0);
    const hd = S.mastHead = new T.Group(); hd.position.y = 1.05; mast.add(hd);
    box(hd, .42, .18, .2, .02, M.white, 0, 0, 0); box(hd, .2, .16, .18, .02, M.dark, -.05, .16, 0);
    E.mesh(new T.CylinderGeometry(.07, .07, .05, 28), M.dark, hd, .1, .16, .1).rotation.x = Math.PI / 2; E.mesh(new T.CircleGeometry(.055, 28), M.lens, hd, .1, .16, .126);
    [-.17, -.1, .1, .17].forEach((x, i) => { E.mesh(new T.CylinderGeometry(.022, .022, .04, 16), M.dark, hd, x, -.01, .1).rotation.x = Math.PI / 2; E.mesh(new T.CircleGeometry(.016, 16), M.lens, hd, x, -.01, .121); });
    // robotic arm folded at the front (stage 3+): shoulder, upper arm, forearm, turret
    const arm = S.arm = new T.Group(); arm.position.set(-.35, .95, 1.0); body.add(arm);
    box(arm, .12, .14, .14, .02, M.white, 0, 0, 0); tube(arm, [0, 0, .05], [.7, .1, .12], .04, M.white); E.mesh(new T.SphereGeometry(.06, 16, 12), M.dark, arm, .7, .1, .12);
    tube(arm, [.7, .1, .12], [.15, .12, .2], .035, M.white); const tur = new T.Group(); tur.position.set(.12, .05, .22); arm.add(tur); box(tur, .18, .18, .16, .02, M.white, 0, 0, 0);
    tube(tur, [0, -.08, 0], [0, -.22, 0], .02, M.aluD); box(tur, .08, .06, .08, .01, M.gold, .1, -.06, .06); box(tur, .07, .07, .07, .01, M.dark, -.1, -.05, .06);
    // high-gain antenna (hexagon paddle) and UHF antenna on the rear deck
    const hga = new T.Group(); hga.position.set(-.35, 1.32, -.5); body.add(hga); tube(hga, [0, -.18, 0], [0, 0, 0], .025, M.aluD); const hx = E.mesh(new T.CylinderGeometry(.2, .2, .03, 6), M.white, hga, 0, .02, 0); hx.rotation.set(1.2, 0, 0);
    tube(body, [.3, 1.16, -.6], [.3, 1.42, -.6], .02, M.aluD); E.mesh(new T.CylinderGeometry(.04, .04, .06, 16), M.white, body, .3, 1.45, -.6);
    // solar array (stages 1-3): wide panel over the deck
    const so = S.solar = new T.Group(); so.position.set(0, 1.5, -.05); body.add(so);
    box(so, 2.2, .03, 1.7, .01, M.aluD, 0, -.02, 0); S.solarTop = E.mesh(new T.PlaneGeometry(2.14, 1.64), M.solar, so, 0, .0, 0); S.solarTop.rotation.x = -Math.PI / 2;
    [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]].forEach(q => tube(so, [q[0], -.02, q[1]], [q[0] * .6, -.34, q[1] * .6], .02, M.aluD));
    // RTG power pack (stage 4): finned cylinder on the rear, angled
    const rtg = S.rtg = new T.Group(); rtg.position.set(0, 1.05, -1.15); rtg.rotation.x = -.55; body.add(rtg);
    E.mesh(new T.CylinderGeometry(.24, .24, .66, 32), M.dark, rtg, 0, 0, 0);
    for (let i = 0; i < 8; i++) { const a = new T.Group(); a.rotation.y = i / 8 * Math.PI * 2; rtg.add(a); box(a, .02, .62, .22, .005, M.fin, 0, 0, .33); }
    [-.33, .33].forEach(y => E.mesh(new T.CylinderGeometry(.27, .27, .04, 32), M.aluD, rtg, 0, y, 0));
    const rd = K.decal('MMRTG', .2, .06, '#2a2d31', '#e6e6e6'); rd.position.set(0, .0, .25); rtg.add(rd);
    tube(body, [0, .9, -.88], [0, 1.05, -1.0], .04, M.aluD); S.rtgGlow = E.mesh(new T.CylinderGeometry(.245, .245, .5, 32), new T.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: .0, blending: T.AdditiveBlending, depthWrite: false }), rtg, 0, 0, 0);
    // differential bar across the top
    tube(body, [-.75, 1.2, .1], [.75, 1.2, .1], .02, M.aluD); E.mesh(new T.CylinderGeometry(.05, .05, .05, 16), M.dark, body, 0, 1.2, .1);
    // rocker-bogie (per side): rocker pivots on the body at z .25; front wheel on the rocker, middle + rear on the bogie
    S.sides = []; [-1, 1].forEach(s => { const x = s * 1.05;
      const rk = new T.Group(); rk.position.set(x, .85, .25); R.add(rk);
      E.mesh(new T.CylinderGeometry(.06, .06, .5, 20), M.aluD, rk, -s * .25, 0, 0).rotation.z = Math.PI / 2;         // pivot shaft into the body
      tube(rk, [0, 0, 0], [0, -.1, .85], .045, M.white); tube(rk, [0, 0, 0], [0, -.3, -.8], .045, M.white); E.mesh(new T.SphereGeometry(.065, 16, 12), M.white, rk, 0, 0, 0);
      tube(rk, [0, -.1, .85], [0, -.6 + .12, .85], .035, M.aluD); box(rk, .1, .14, .1, .02, M.dark, 0, -.42, .85);      // front steering leg + actuator
      const bg = new T.Group(); bg.position.set(0, -.3, -.8); rk.add(bg);
      tube(bg, [0, 0, 0], [0, -.05, .55], .04, M.white); tube(bg, [0, 0, 0], [0, -.05, -.55], .04, M.white); E.mesh(new T.SphereGeometry(.06, 16, 12), M.white, bg, 0, 0, 0);
      tube(bg, [0, -.05, .55], [0, -.3 + .12, .55], .03, M.aluD); tube(bg, [0, -.05, -.55], [0, -.3 + .12, -.55], .03, M.aluD); box(bg, .1, .14, .1, .02, M.dark, 0, -.12, -.55);
      const hubs = [[rk, 0, -.6, .85], [bg, 0, -.3, .55], [bg, 0, -.3, -.55]].map(q => { const h = new T.Group(); h.position.set(q[1], q[2], q[3]); q[0].add(h);
        const pw = wheel('plastic'), aw = wheel('alu'); h.add(pw); h.add(aw); if (s < 0) { pw.rotation.y = aw.rotation.y = Math.PI; } return { h, pw, aw }; });
      S.sides.push({ s, rk, bg, hubs }); });
    S.drvJ = null;
  }
  function build() { mats(); yard(); rc(); rover();
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.sandP = Pp(400, { color: 0xc8703f, size: .06, opacity: 1 }); S.chips = Pp(250, { color: 0xdfe4ea, size: .03, opacity: 1, additive: false }); S.storm = Pp(1400, { color: 0xc77a48, size: .5, opacity: .45 });
    S.scan = K.prop(new T.Group()); [-1, 1].forEach(s => { const c = E.mesh(new T.ConeGeometry(1.0, 2.4, 24, 1, true), new T.MeshBasicMaterial({ color: 0x3cff8a, transparent: true, opacity: .14, side: T.DoubleSide, depthWrite: false }), S.scan, s * .2, 0, 1.2); c.rotation.x = -Math.PI / 2; });
    S.waves = K.prop(new T.Group()); for (let i = 0; i < 4; i++) { const r = E.mesh(new T.TorusGeometry(.3, .012, 6, 40), new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .8 }), S.waves, 0, 0, 0); }
    S.block = K.prop(new T.Group()); box(S.block, .52, .52, .44, .01, M.alu, 0, 0, 0); S.blockW = wheel('alu'); S.block.add(S.blockW);
    S.stars = K.prop(new T.Group()); for (let i = 0; i < 4; i++) E.mesh(new T.OctahedronGeometry(.06, 0), K.mat(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .5 }), S.stars, 0, 0, 0);
    S.radio = K.prop(new T.Group()); box(S.radio, .07, .16, .04, .01, M.black, 0, 0, 0); tube(S.radio, [.02, .08, 0], [.02, .22, 0], .006, M.black); E.mesh(new T.SphereGeometry(.01, 8, 6), E.std(0xff3020, { emissive: 0xff2010, emissiveIntensity: .8 }), S.radio, -.02, .06, .021);
  }
  function setup() { T = E.THREE; K = E.buildWorld(E); build(); }

  /* ---------- rover pose: path position, heading, wheel heights from rocks ---------- */
  const bumps = [];   // [x, z, radius, height]
  const ground = (x, z) => { let h = 0; bumps.forEach(b => { const d = Math.hypot(x - b[0], z - b[1]); if (d < b[2]) h = Math.max(h, b[3] * Math.cos(d / b[2] * Math.PI / 2)); }); return h; };
  function setR(st, x, z, h, dist, o) {
    o = o || {}; const R = S.rv; R.visible = true; R.position.set(x, 0, z); R.rotation.set(0, h, 0);
    S.solar.visible = st >= 1 && st <= 3 && !o.noSolar; S.rtg.visible = st >= 4; S.mast.visible = st >= 3; S.haz.visible = st >= 3; S.comp.visible = st >= 3; S.arm.visible = st >= 3; S.rtgGlow.material.opacity = 0;
    S.mast.scale.set(1, 1, 1); S.mastHead.rotation.set(0, 0, 0); S.solarTop.material = M.solar; S.led.visible = true; S.rtg.position.set(0, 1.05, -1.15); S.solar.position.set(0, 1.5, -.05);
    const ch = Math.cos(h), sh = Math.sin(h); const wpos = (lx, lz) => [x + lx * ch + lz * sh, z - lx * sh + lz * ch];
    let pys = []; S.sides.forEach(sd => { const xx = sd.s * 1.05;
      const g = [1.1, 0, -1.1].map(lz => { const p = wpos(xx, lz); return ground(p[0], p[1]) + RW; });
      const bh = (g[1] + g[2]) / 2 + .3, tb = Math.atan2(g[1] - g[2], 1.1);
      const tr = Math.atan2(g[0] - bh, 1.65) - Math.atan2(-.3, 1.65);
      const py = bh + .3 * Math.cos(tr) + .8 * Math.sin(tr);
      sd.rk.position.y = py; sd.rk.rotation.x = -tr; sd.bg.rotation.x = -(tb - tr); sd.py = py; pys.push(py);
      sd.hubs.forEach(hb => { hb.pw.visible = st <= 1; hb.aw.visible = st >= 2; hb.pw.userData.spin.rotation.x = hb.aw.userData.spin.rotation.x = (dist || 0) / RW; hb.h.rotation.x = -sd.rk.rotation.x * 0; }); });
    const avg = (pys[0] + pys[1]) / 2; S.body.position.y = avg - .85; S.body.rotation.z = Math.atan2(pys[1] - pys[0], 2.1) * .5;
    S.tears.forEach(t => t.visible = !!o.tears);
  }
  // drive along a straight line from a to b (world xz), d = distance travelled
  function driveLine(st, a, b, d, o) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), k = d / L; const h = Math.atan2(dx, dz); setR(st, a[0] + dx * k, a[1] + dz * k, h, d, o); return { x: a[0] + dx * k, z: a[1] + dz * k, h }; }
  const wp = v => { S.rv.updateMatrixWorld(true); return S.rv.localToWorld(V3(v[0], v[1], v[2])); };
  const camR = (o, o2, t, t2, u, fov) => { const a = wp(E.lerp3(o, o2, u)), b = wp(E.lerp3(t, t2, u)); E.look(a.x, a.y, a.z, b.x, b.y, b.z, fov); };
  function stars(h) { S.stars.visible = true; S.stars.children.forEach((m, i) => { const a = E.t * 3 + i * 1.57; m.position.set(h.x + Math.cos(a) * .3, h.y + .22 + Math.sin(a * 2) * .04, h.z + Math.sin(a) * .3); m.rotation.y = E.t * 4; }); }
  function sandSpray(k) { const ps = []; S.sides.forEach(sd => sd.hubs.forEach(hb => ps.push(hb.h.localToWorld(V3(0, -RW, 0))))); S.sandP.pts.visible = k > 0; if (!k) return;
    S.sandP.set(q => { const o = ps[Math.floor(q[3] * 5.99)], ph = (q[0] + E.t * 1.6) % 1, a = q[1] * 6.283; return [o.x + Math.cos(a) * ph * .5 * k, o.y + ph * (1 - ph) * 1.6 * q[2] * k, o.z + Math.sin(a) * ph * .5 * k]; }); }
  function storm(k) { S.storm.pts.visible = k > 0; S.storm.pts.material.opacity = .45 * k; S.storm.set(q => { const ph = (q[0] + E.t * .35) % 1; return [YX - 12 + ph * 24, q[1] * 4, YZ - 6 + q[2] * 12]; }); }
  function jRadio(j) { S.radio.visible = true; j.aR.sh.rotation.set(-1.1, 0, .25); j.aR.el.rotation.x = -1.3; S.radio.position.copy(j.aR.wr.getWorldPosition(V3())).add(V3(0, .05, 0)); }

  const P0 = [YX - 3.2, YZ], P1 = [YX + 3.6, YZ];   // straight test lane along +x
  const beats = [
    [ // 0 Your friend Jacob tapes a webcam to a remote control car.
      (E, u, s) => { S.yard.visible = true; S.rc.visible = true; S.rc.position.set(YX - 2.2, 0, YZ + 1.4); S.rc.rotation.y = .6; S.rcIn.rotation.set(0, 0, 0); S.rcIn.position.set(0, 0, 0);
        const j = K.jacob(YX - 2.15, YZ + 1.95, Math.PI + .1, 'sit', 'happy', E.t, -.36); j.aR.sh.rotation.set(-1.0, 0, .2); j.aL.sh.rotation.set(-1.0, 0, -.2); j.aR.el.rotation.x = j.aL.el.rotation.x = -.6;
        E.move([YX - 3.3, 1.15, YZ - .3], [YX - 3.2, 1.1, YZ - .15], [YX - 2.2, .5, YZ + 1.55], [YX - 2.2, .5, YZ + 1.55], ease(u), 44); },
      // Boom, he has a Mars rover.
      (E, u, s) => { S.yard.visible = true; S.rc.visible = true; S.rc.position.set(YX - 2.2, 0, YZ + 1.4); S.rc.rotation.y = .6; S.rcIn.rotation.set(0, 0, 0);
        const j = K.jacob(YX - 3.0, YZ + 2.4, .6, 'stand', 'happy', E.t); jRadio(j); j.aL.sh.rotation.set(0, 0, 2.5);
        E.move([YX + .3, 1.3, YZ - .4], [YX + .2, 1.3, YZ - .25], [YX - 2.6, .8, YZ + 1.9], [YX - 2.6, .85, YZ + 1.9], ease(u), 46); },
      // It hits one small rock... and flips onto its back.
      (E, u, s) => { S.yard.visible = true; S.rc.visible = true; const tf = W(0, 'flips') - .3, d = Math.max(0, E.t - tf); const xx = Math.min(YX - 1.05, YX - 2.6 + (E.t - (tf - 1.5)) * 1.0);
        S.rc.position.set(d > 0 ? YX - 1.05 + Math.min(.5, d * .8) : xx, 0, YZ + .2); S.rc.rotation.y = Math.PI / 2; const roll = E.cl(d * 3.5, 0, Math.PI);
        S.rcIn.rotation.z = roll; S.rcIn.position.y = Math.sin(roll) * .25 + (roll >= Math.PI ? .2 : (1 - Math.cos(roll)) * .1); S.rcW.forEach(w => w.rotation.x = E.t * 25);
        const j = K.jacob(YX - 3.4, YZ + 1.6, 1.3, 'stand', d > 0 ? 'shock' : 'happy', E.t); jRadio(j);
        E.look(YX - .7, 1.0, YZ + 2.9, YX - 1.0, .2, YZ + .2, 44); },
      // Jacob. Come on, bro.
      (E, u, s) => { S.yard.visible = true; S.rc.visible = true; S.rc.position.set(YX - .6, 0, YZ + .2); S.rc.rotation.y = Math.PI / 2; S.rcIn.rotation.z = Math.PI; S.rcIn.position.y = .2; S.rcW.forEach(w => w.rotation.x = E.t * 6);
        const j = K.jacob(YX - 1.2, YZ + .9, .8, 'sit', 'tired', E.t, -.36); j.head.rotation.z = Math.sin(E.t * 3) * .12; stars(K.j.head.getWorldPosition(V3()));
        E.move([YX + .3, 1.0, YZ + 2.6], [YX + .25, 1.0, YZ + 2.45], [YX - .9, .5, YZ + .6], [YX - .9, .5, YZ + .6], ease(u), 42); }
    ],
    [ // 1 So he gives it six wheels on linked rocking arms,
      (E, u, s) => { S.yard.visible = true; setR(1, YX - 1.0, YZ - .2, Math.PI / 2, 0); const k = E.easeOut(E.cl(u * 1.5, 0, 1));
        S.sides.forEach(sd => { sd.rk.position.x = sd.s * (1.05 + (1 - k) * 1.4); }); S.solar.position.y = 1.5 + (1 - k) * 1.5;
        const j = K.jacob(YX - 1.0, YZ + 2.0, Math.PI + .3, 'stand', 'happy', E.t); j.aR.sh.rotation.set(-1.4, 0, .1);
        E.move([YX - 5.2, 2.4, YZ + 3.6], [YX - 4.9, 2.3, YZ + 3.4], [YX - 1.0, .8, YZ - .2], [YX - 1.0, .8, YZ - .2], ease(u), 46); },
      // so the wheels climb over rocks while the body stays level.
      (E, u, s) => { S.yard.visible = true; S.climb.visible = true; bumps.length = 0; bumps.push([YX - .2, YZ + 1.06, .45, .32]); const d = s * .55; driveLine(1, [YX - 2.6, YZ], [YX + 3, YZ], d);
        camR([-7.6, 1.5, .4], [-7.4, 1.5, .1], [0, .7, .2], [0, .7, .0], u, 40); },
      // This is a rocker-bogie suspension.
      (E, u, s) => { S.yard.visible = true; S.climb.visible = true; bumps.length = 0; bumps.push([YX - .2, YZ + 1.06, .45, .32]); const d = 1.4 + s * .3; driveLine(1, [YX - 2.6, YZ], [YX + 3, YZ], d);
        camR([-5.2, .9, -.1], [-5.0, .88, -.2], [-1.05, .55, -.05], [-1.05, .55, -.1], u, 40); }
    ],
    [ // 2 But his plastic wheels spin in the sand,
      (E, u, s) => { S.yard.visible = true; setR(1, YX + .5, YZ, Math.PI / 2, E.t * 3); S.body.position.y -= .06; sandSpray(1); S.rv.position.y = -.05;
        camR([-2.0, .5, 1.9], [-1.9, .5, 1.75], [-1.05, .25, .3], [-1.05, .25, .3], u, 42); },
      // and sharp rocks tear them open.
      (E, u, s) => { S.yard.visible = true; const tt = W(2, 'tear') - .1, d = E.t - tt; setR(1, YX + .5, YZ, Math.PI / 2, E.t * 2, { tears: d > 0 });
        if (d > 0 && d < 1) { const p = S.sides[0].hubs[0].h.localToWorld(V3(0, 0, 0)); S.chips.pts.visible = true; S.chips.set(q => { const ph = Math.min(1, d * (1 + q[0])); const a = q[1] * 6.28; return [p.x + Math.cos(a) * ph * .6, p.y + ph * .5 - ph * ph * .7, p.z + Math.sin(a) * ph * .6]; }); if (d < .3) E.shake = .05; }
        camR([-2.5, .65, 2.2], [-2.4, .63, 2.1], [-1.05, .25, 1.1], [-1.05, .25, 1.1], u, 40); },
      // That's an L.
      (E, u, s) => { S.yard.visible = true; setR(1, YX + .5, YZ, Math.PI / 2, 0, { tears: true }); const j = K.jacob(YX - .6, YZ + 1.9, -.4, 'stand', 'tired', E.t); j.aL.sh.rotation.set(0, 0, .3);
        const h = K.j.head.getWorldPosition(V3()); E.move([h.x - .9, h.y + .05, h.z + 1.5], [h.x - .85, h.y + .05, h.z + 1.4], [h.x, h.y - .2, h.z], [h.x, h.y - .2, h.z], ease(u), 40); }
    ],
    [ // 3 So he mills each wheel from one solid block of aluminum, with raised zigzag ridges.
      (E, u, s) => { S.yard.visible = true; S.block.visible = true; S.block.position.set(YX - 3.6, .95, YZ + 3.2); S.block.rotation.y = E.t * .4; const k = E.easeOut(E.cl(u * 1.3 - .1, 0, 1));
        S.block.children[0].scale.setScalar(Math.max(.001, 1 - k)); S.blockW.scale.setScalar(Math.max(.001, k)); S.blockW.userData.spin.rotation.x = E.t * 2;
        S.chips.pts.visible = k < .98; const p = S.block.position; S.chips.set(q => { const ph = (q[0] + E.t * 2) % 1, a = q[1] * 6.283; return [p.x + Math.cos(a) * (.25 + ph * .5), p.y + ph * .3 - ph * ph * .9, p.z + Math.sin(a) * (.25 + ph * .5)]; });
        const tb = S.table; tb.visible = true; const j = K.jacob(YX - 3.0, YZ + 3.9, -2.0, 'stand', 'happy', E.t); j.aL.sh.rotation.set(-1.2, 0, -.2);
        E.move([YX - 2.3, 1.45, YZ + 1.8], [YX - 2.45, 1.4, YZ + 2.0], [YX - 3.6, .95, YZ + 3.2], [YX - 3.6, .95, YZ + 3.2], ease(u), 40); },
      // These are grousers.
      (E, u, s) => { S.yard.visible = true; setR(2, YX + .5, YZ, Math.PI / 2 + .5, E.t * .3); camR([-1.75, .5, 1.75], [-1.68, .48, 1.66], [-1.05, .2, 1.1], [-1.05, .2, 1.1], u, 34); },
      // They carry the weight and grip the sand.
      (E, u, s) => { S.yard.visible = true; bumps.length = 0; const d = s * .9; const p = driveLine(2, [YX - 2.4, YZ - .8], [YX + 3, YZ + .2], d); sandSpray(.3);
        camR([-3.2, 1.2, 2.8], [-3.0, 1.15, 2.6], [0, .7, 0], [0, .7, 0], u, 44); }
    ],
    [ // 4 But Mars is so far away that every command takes minutes to arrive.
      (E, u, s) => { S.yard.visible = true; S.table.visible = true; setR(2, YX + 4.6, YZ - .5, Math.PI / 2 + .3, E.t); const j = K.jacob(YX - 4.6, YZ + 3.0, 2.2, 'stand', 'calm', E.t); jRadio(j);
        S.screen.material.map = S.scrTex[Math.floor(E.t * 2) % 3];
        S.waves.visible = true; const o = S.radio.position; S.waves.children.forEach((r, i) => { const ph = ((E.t * .12 + i / 4) % 1); r.position.set(o.x + ph * 8, o.y + ph * .5, o.z - ph * 3); r.scale.setScalar(1 + ph * 3); r.material.opacity = .9 * (1 - ph); r.lookAt(o.x + 20, o.y, o.z - 7.5); });
        E.move([YX - 1.9, 1.8, YZ + 5.0], [YX - 2.0, 1.85, YZ + 4.8], [YX - 3.9, 1.1, YZ + 2.7], [YX - 3.6, 1.1, YZ + 2.4], ease(u), 46); },
      // He says stop...
      (E, u, s) => { S.yard.visible = true; S.table.visible = true; const j = K.jacob(YX - 4.6, YZ + 3.0, 2.2, 'stand', 'shock', E.t); jRadio(j); j.aL.sh.rotation.set(0, 0, 2.4); S.screen.material.map = S.scrTex[Math.floor(E.t * 2) % 3];
        const h = K.j.head.getWorldPosition(V3()); E.move([h.x + 1.0, h.y + .05, h.z - 1.3], [h.x + .9, h.y + .05, h.z - 1.2], [h.x, h.y - .2, h.z], [h.x, h.y - .2, h.z], ease(u), 40); },
      // and it rolls straight into your neighbor's pool.
      (E, u, s) => { const tp = W(4, 'pool') - .15, a = [13.2, -.6], b = [17.5, -.6], dur = Math.max(.5, tp - (E.t - s)), k = E.cl(s / dur, 0, 1), dd = Math.max(0, E.t - tp);
        setR(2, E.lp(a[0], b[0], k) + dd * .6, a[1], Math.PI / 2, k * 4); S.rv.position.y = dd > 0 ? Math.max(-1.6, -dd * 1.4) : 0; S.rv.rotation.x = dd > 0 ? Math.min(.25, dd * .3) : 0;
        if (dd > 0) { K.splash([18.0, .3, -.6], dd, 1.6); if (dd < .5) E.shake = .12; }
        E.look(15.2, 2.6, 6.2, 17.0, .4, -.6, 46); }
    ],
    [ // 5 So he adds cameras and a small computer,
      (E, u, s) => { S.yard.visible = true; setR(3, YX - 1.5, YZ, Math.PI / 2, 0); const k = E.easeOut(E.cl(u * 1.6, 0, 1)); S.mast.scale.set(1, Math.max(.01, k), 1); S.mastHead.rotation.y = (1 - k) * 2;
        S.comp.position.y = (1 - E.easeOut(E.cl(u * 2.2, 0, 1))) * 1.2; S.led.visible = Math.floor(E.t * 4) % 2 === 0;
        camR([-1.8, 2.4, 2.4], [-1.7, 2.3, 2.25], [.2, 1.6, .5], [.2, 1.7, .5], u, 44); },
      // so it spots rocks and steers around them by itself.
      (E, u, s) => { S.yard.visible = true; const t = s * .55, ang = Math.sin(E.cl(t / 2.4, 0, 1) * Math.PI) * .7; const x = YX - 1.8 + t * 1.6, z = YZ + Math.sin(E.cl(t / 2.4, 0, 1) * Math.PI) * -1.4;
        setR(3, x, z, Math.PI / 2 - ang * (t < 1.2 ? 1 : -1), s); S.avoid.visible = true; S.scan.visible = true; S.scan.position.copy(wp([0, .72, 1.0])); S.scan.rotation.y = S.rv.rotation.y; S.mastHead.rotation.y = Math.sin(E.t * 2) * .4;
        E.move([YX - 3.0, 5.2, YZ + 4.6], [YX - 2.6, 5.4, YZ + 4.6], [YX + .3, 0, YZ - .3], [YX + .6, 0, YZ - .4], ease(u), 48); },
      // This is autonomous navigation.
      (E, u, s) => { S.yard.visible = true; setR(3, YX + 1.0, YZ - 1.4, Math.PI / 2 + .3, s); S.mastHead.rotation.y = Math.sin(E.t * 1.5) * .3;
        camR([-.2, 2.45, 1.9], [-.15, 2.4, 1.75], [.32, 2.2, .62], [.32, 2.2, .62], u, 36); }
    ],
    [ // 6 But a dust storm covers his solar panels, and the battery dies.
      (E, u, s) => { S.yard.visible = true; setR(3, YX, YZ, Math.PI / 2 + .4, 0); storm(E.cl(s * .6, 0, 1)); if (s > 1.2) S.solarTop.material = M.dusty; E.tint = [1.08, .92, .8];
        E.move([YX - 4.6, 3.4, YZ + 4.6], [YX - 4.3, 3.3, YZ + 4.3], [YX, 1.2, YZ], [YX, 1.2, YZ], ease(u), 46); },
      // and the battery dies.
      (E, u, s) => { S.yard.visible = true; setR(3, YX, YZ, Math.PI / 2 + .4, 0); storm(.7); S.solarTop.material = M.dusty; S.led.visible = false; E.tint = [1.05, .92, .82];
        const k = E.easeOut(E.cl(s * 1.2, 0, 1)); S.mastHead.rotation.x = k * .6; camR([-.9, 2.6, 2.4], [-.85, 2.55, 2.25], [.32, 2.0, .62], [.32, 1.9, .62], u, 40); },
      // Bro thought he cooked.
      (E, u, s) => { S.yard.visible = true; setR(3, YX, YZ, Math.PI / 2 + .4, 0); storm(.4); S.solarTop.material = M.dusty; S.led.visible = false; S.mastHead.rotation.x = .6;
        const j = K.jacob(YX - .8, YZ + 2.2, .2, 'stand', 'tired', E.t); j.aL.sh.rotation.set(0, 0, .25); const h = K.j.head.getWorldPosition(V3());
        E.move([h.x - .5, h.y + .1, h.z + 1.7], [h.x - .45, h.y + .1, h.z + 1.6], [h.x, h.y - .25, h.z], [h.x, h.y - .25, h.z], ease(u), 40); }
    ],
    [ // 7 So he swaps the panels for a sealed power pack that turns heat into electricity, day and night.
      (E, u, s) => { S.yard.visible = true; setR(4, YX, YZ, Math.PI / 2 + .4, 0); S.solar.visible = true; const k = E.easeOut(E.cl(u * 1.8, 0, 1)), k2 = E.easeOut(E.cl(u * 1.8 - .5, 0, 1));
        S.solar.position.y = 1.5 + k * 3; S.solarTop.material = M.dusty; S.rtg.position.set(0, 1.05 + (1 - k2) * 1.6, -1.15 - (1 - k2) * .8); S.rtgGlow.material.opacity = .25 * k2;
        camR([-2.6, 2.4, -2.8], [-2.4, 2.3, -2.6], [0, 1.1, -.6], [0, 1.1, -.6], u, 46); },
      // This is a thermoelectric generator.
      (E, u, s) => { S.yard.visible = true; setR(4, YX, YZ, Math.PI / 2 + .4, 0); S.rtgGlow.material.opacity = .18 + .08 * Math.sin(E.t * 4);
        camR([-1.25, 1.55, -2.35], [-1.18, 1.52, -2.25], [0, 1.0, -1.15], [0, 1.0, -1.15], u, 36); },
      // No cap, it never sleeps.
      (E, u, s) => { S.yard.visible = true; const d = s * .9; driveLine(4, [YX - 2.6, YZ + .6], [YX + 3, YZ - .4], d); S.rtgGlow.material.opacity = .15; sandSpray(.2);
        E.tint = [.62, .7, 1.0]; S.led.visible = Math.floor(E.t * 3) % 2 === 0; camR([-3.4, 1.4, 2.6], [-3.2, 1.35, 2.4], [0, .9, 0], [0, .9, 0], u, 44); }
    ],
    [ // 8 Great job, Jacob. You built a Mars rover. What should he build next?
      (E, u, s) => { S.yard.visible = true; setR(4, YX + .2, YZ - .3, Math.PI / 2 + .5, 0); S.mastHead.rotation.y = .4;
        const j = K.jacob(YX - 2.0, YZ + 2.3, .5, 'wave', 'happy', E.t); E.move([YX - 3.8, 1.7, YZ + 5.0], [YX - 4.6, 2.6, YZ + 6.2], [YX - .4, 1.0, YZ], [YX - .4, 1.1, YZ], ease(u), 46); }
    ]
  ];
  const cuts = [['Boom', 'hits', 'Jacob'], ['climb', 'This'], ['sharp', "That's"], ['These', 'They'], ['He', 'rolls'], ['spots', 'This'], ['battery', 'Bro'], ['This', 'No'], []];
  const pre = () => { K.reset(); [S.sandP, S.chips, S.storm].forEach(p => p.pts.visible = false); S.stars.visible = false; S.scan.visible = false; S.waves.visible = false; S.block.visible = false; S.radio.visible = false;
    S.table.visible = false; S.rc.visible = false; S.rv.visible = false; S.rv.rotation.set(0, 0, 0); S.sides.forEach(sd => sd.rk.position.x = sd.s * 1.05); S.comp.position.y = 0; E.tint = [1, 1, 1]; bumps.length = 0; S.climb.visible = false; S.avoid.visible = false; };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); S.yard.visible = true; setR(4, YX, YZ, Math.PI / 2 + .6, 0); camR([-2.6, 1.6, 3.4], [-2.6, 1.6, 3.4], [0, 1.0, .1], [0, 1.0, .1], 0, 42); },
    (E_, u, s) => { pre(); S.yard.visible = true; setR(4, YX, YZ, Math.PI / 2 + .6, 0); camR([2.9, 1.9, -2.6], [2.9, 1.9, -2.6], [0, 1.0, -.2], [0, 1, -.2], 0, 42); },
    (E_, u, s) => { pre(); S.yard.visible = true; setR(2, YX, YZ, Math.PI / 2 + .6, 0); camR([-1.75, .5, 1.75], [-1.75, .5, 1.75], [-1.05, .2, 1.1], [-1.05, .2, 1.1], 0, 34); },
    (E_, u, s) => { pre(); S.yard.visible = true; setR(1, YX, YZ, Math.PI / 2 + .6, 0); camR([-2.9, 1.9, 2.6], [-2.9, 1.9, 2.6], [0, .9, 0], [0, .9, 0], 0, 42); },
  ];
  return { setup, beats, cuts, heroShots };
})();
;(function(){ if (typeof window!=='undefined' && window.__HERO) { const H=SCENE.heroShots; SCENE.beats=SCENE.beats.map((b,i)=>[H[Math.min(i,H.length-1)]]); SCENE.cuts=SCENE.beats.map(()=>[]); } })();
