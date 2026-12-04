/* What if you got stuck in a hot parked car? (running-clock, person-centric format) */
const SCENE = (() => {
  let T; const S = {};
  const B = i => TL.beats[i];
  // car layout: long axis = x (front at +x), driver seat at z = -0.5 (left), roof ~1.95
  const PX = -.32, PY = .3, PZ = -.48, MODELCHECK = false;

  /* ---------- textures ---------- */
  function texes(E) {
    S.asph = E.canvasTex(1024, 1024, (c, w, h) => {
      c.fillStyle = '#4a4b4e'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 26000; i++) { const v = 55 + E.rnd() * 60 | 0; c.fillStyle = `rgba(${v},${v},${v + 3},.55)`; c.fillRect(E.rnd() * w, E.rnd() * h, 1 + E.rnd() * 2.5, 1 + E.rnd() * 2.5); }
      for (let i = 0; i < 9; i++) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 60); g.addColorStop(0, 'rgba(20,20,22,.35)'); g.addColorStop(1, 'rgba(20,20,22,0)'); c.save(); c.translate(E.rnd() * w, E.rnd() * h); c.scale(1, .6 + E.rnd()); c.fillStyle = g; c.fillRect(-60, -60, 120, 120); c.restore(); }
      c.strokeStyle = 'rgba(25,25,27,.8)'; c.lineWidth = 2;
      for (let i = 0; i < 14; i++) { c.beginPath(); let x = E.rnd() * w, y = E.rnd() * h; c.moveTo(x, y); for (let k = 0; k < 14; k++) { x += E.R2(-22, 22); y += E.R2(-6, 26); c.lineTo(x, y); } c.stroke(); }
    });
    S.asph.wrapS = S.asph.wrapT = T.RepeatWrapping; S.asph.repeat.set(30, 30);
    S.paint = E.canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#efeee6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(80,80,80,${E.rnd() * .5})`; c.fillRect(E.rnd() * w, E.rnd() * h, 2 + E.rnd() * 5, 1 + E.rnd() * 3); } });
    S.seatT = E.canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#2b2d31'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 7000; i++) { const v = 30 + E.rnd() * 30 | 0; c.fillStyle = `rgb(${v},${v},${v + 4})`; c.fillRect(E.rnd() * w, E.rnd() * h, 1.5, 1.5); }
      c.fillStyle = '#3c3f45'; for (let x = 18; x < w; x += 56) c.fillRect(x, 0, 30, h);
      c.strokeStyle = '#8a8d94'; c.setLineDash([5, 4]); c.lineWidth = 1.6; for (let x = 18; x < w; x += 56) { [x, x + 30].forEach(xx => { c.beginPath(); c.moveTo(xx, 0); c.lineTo(xx, h); c.stroke(); }); }
    });
    S.dashT = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1e1f22'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 22 + E.rnd() * 22 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 2); } });
    S.grille = E.canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3c40'; for (let y = 4; y < h; y += 10) c.fillRect(0, y, w, 4); c.fillStyle = '#c9ccd2'; c.fillRect(w / 2 - 22, 22, 44, 20); });
    S.plate = E.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1d3d7a'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#1d3d7a'; c.font = '900 22px sans-serif'; c.textAlign = 'center'; c.fillText('SUNSHINE STATE', w / 2, 34); c.font = '900 62px sans-serif'; c.fillStyle = '#222'; c.fillText('HOT 432', w / 2, 102); });
    S.tread = E.canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#1b1b1c'; c.fillRect(0, 0, w, h); c.fillStyle = '#0c0c0d'; for (let x = 0; x < w; x += 12) { c.fillRect(x, 0, 5, h * .45); c.fillRect(x + 6, h * .55, 5, h * .45); } });
    S.tread.wrapS = T.RepeatWrapping; S.tread.repeat.set(6, 1);
    S.facade = E.canvasTex(1024, 256, (c, w, h) => {
      c.fillStyle = '#d9cdb5'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(120,100,80,${E.rnd() * .15})`; c.fillRect(E.rnd() * w, E.rnd() * h, 3, 3); }
      c.fillStyle = '#9b2f26'; c.fillRect(0, 26, w, 54); c.fillStyle = '#fff'; c.font = '900 40px sans-serif'; c.textAlign = 'center'; c.fillText('SUNNY MART  •  GROCERY  •  PHARMACY', w / 2, 68);
      for (let x = 20; x < w - 40; x += 92) { const g = c.createLinearGradient(0, 110, 0, 240); g.addColorStop(0, '#5f7f96'); g.addColorStop(1, '#2c3c4a'); c.fillStyle = g; c.fillRect(x, 110, 80, 130); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 6, 116, 20, 118); c.fillStyle = '#6b6258'; c.fillRect(x - 3, 106, 86, 5); }
    });
    S.bldg = E.canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#b9b6ae'; c.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 16) for (let x = 6; x < w; x += 14) { c.fillStyle = E.rnd() < .3 ? '#7d8d9a' : '#56636e'; c.fillRect(x, y, 9, 10); } });
  }

  /* ---------- the car (SUV-like, sized for the kit person) ---------- */
  function wheel(E, par, x, z, side) {
    const w = new T.Group(); w.position.set(x, .44, z); par.add(w);
    const prof = [[.2, -.13], [.33, -.15], [.41, -.13], [.45, -.06], [.46, 0], [.45, .06], [.41, .13], [.33, .15], [.2, .13]].map(p => new T.Vector2(p[0], p[1]));
    const tyre = E.mesh(new T.LatheGeometry(prof, 36), E.std(0xffffff, { map: S.tread, roughness: .9 }), w); tyre.rotation.x = Math.PI / 2;
    const rim = E.mesh(new T.CylinderGeometry(.3, .3, .2, 32), S.chrome, w); rim.rotation.x = Math.PI / 2;
    const dish = E.mesh(new T.CylinderGeometry(.26, .22, .02, 32), E.std(0x2a2c30, { roughness: .4, metalness: .6 }), w, 0, 0, side * .11); dish.rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) { const s = E.mesh(new T.BoxGeometry(.06, .24, .03), S.chrome, w, 0, 0, side * .125); s.rotation.z = i * 1.2566; s.position.x = Math.sin(i * 1.2566) * .13; s.position.y = Math.cos(i * 1.2566) * .13; }
    const hub = E.mesh(new T.CylinderGeometry(.06, .07, .05, 16), S.chrome, w, 0, 0, side * .13); hub.rotation.x = Math.PI / 2;
    const disc = E.mesh(new T.CylinderGeometry(.2, .2, .03, 24), E.std(0x6d6a66, { roughness: .5, metalness: .7 }), w, 0, 0, side * .02); disc.rotation.x = Math.PI / 2;
    // arch liner above the tyre
    const arch = E.mesh(new T.TorusGeometry(.53, .07, 8, 24, Math.PI), E.std(0x18191b, { roughness: .8 }), w, 0, 0, side * .14);
    return w;
  }
  function makeCar(E, par, col, hero) {
    const c = new T.Group(); par.add(c);
    const paint = E.std(col, { roughness: .6, metalness: .05 });
    const trim = E.std(0x16171a, { roughness: .6 });
    // lower body: extruded side profile with bevels
    const sh = new T.Shape();
    sh.moveTo(-2.55, .32); sh.lineTo(2.5, .32); sh.quadraticCurveTo(2.7, .34, 2.68, .62); sh.lineTo(2.62, .92); sh.quadraticCurveTo(2.55, 1.06, 2.3, 1.1);
    sh.lineTo(1.25, 1.17); sh.lineTo(-2.35, 1.2); sh.quadraticCurveTo(-2.62, 1.18, -2.64, .95); sh.lineTo(-2.66, .45); sh.quadraticCurveTo(-2.65, .32, -2.55, .32);
    // hollow body: two side skins (bevelled extrusions of the profile), plus a solid nose and tail; the cabin stays open for the person
    [-1, 1].forEach(s => { const sg = new T.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: true, bevelThickness: .05, bevelSize: .09, bevelSegments: 4, curveSegments: 16 }); sg.translate(0, 0, s > 0 ? .87 : -.93); E.mesh(sg, paint, c); });
    const nose = new T.Shape(); nose.moveTo(.95, .32); nose.lineTo(2.5, .32); nose.quadraticCurveTo(2.7, .34, 2.68, .62); nose.lineTo(2.62, .92); nose.quadraticCurveTo(2.55, 1.06, 2.3, 1.1); nose.lineTo(1.25, 1.17); nose.lineTo(.95, 1.17); nose.lineTo(.95, .32);
    const ng = new T.ExtrudeGeometry(nose, { depth: 1.8, bevelEnabled: true, bevelThickness: .08, bevelSize: .06, bevelSegments: 3, curveSegments: 16 }); ng.translate(0, 0, -.9); E.mesh(ng, paint, c);
    const tail = new T.Shape(); tail.moveTo(-2.05, .32); tail.lineTo(-2.55, .32); tail.quadraticCurveTo(-2.65, .32, -2.66, .45); tail.lineTo(-2.64, .95); tail.quadraticCurveTo(-2.62, 1.18, -2.35, 1.2); tail.lineTo(-2.05, 1.2); tail.lineTo(-2.05, .32);
    const tg = new T.ExtrudeGeometry(tail, { depth: 1.8, bevelEnabled: true, bevelThickness: .08, bevelSize: .06, bevelSegments: 3, curveSegments: 16 }); tg.translate(0, 0, -.9); E.mesh(tg, paint, c);
    E.mesh(new T.BoxGeometry(3.1, .12, 1.8), paint, c, -.55, .36, 0); // floor pan
    [-1, 1].forEach(s => E.mesh(new T.RoundedBoxGeometry(3.1, .5, .05, 2, .02), E.std(0x3a3b3f, { roughness: .85 }), c, -.55, .95, s * .82)); // inner door trims
    // greenhouse: glass volume, then pillars and roof on top
    const gs = new T.Shape(); gs.moveTo(1.25, 1.17); gs.lineTo(.3, 1.88); gs.lineTo(-2.05, 1.9); gs.lineTo(-2.32, 1.2); gs.lineTo(1.25, 1.17);
    const gg = new T.ExtrudeGeometry(gs, { depth: 1.72, bevelEnabled: true, bevelThickness: .04, bevelSize: .03, bevelSegments: 2 }); gg.translate(0, 0, -.86);
    const glass = new T.MeshStandardMaterial({ color: 0x1a2836, roughness: .06, metalness: .2, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false });
    const gm = E.mesh(gg, glass, c); gm.castShadow = false; gm.renderOrder = 5;
    if (hero) S.glass = glass;
    const roof = E.mesh(new T.RoundedBoxGeometry(2.46, .1, 1.86, 3, .045), paint, c, -.86, 1.94, 0);
    [-1, 1].forEach(s => { // roof rails, pillars, belt trim, mirrors, handles
      E.mesh(new T.RoundedBoxGeometry(2.1, .05, .06, 2, .02), E.std(0x111214, { roughness: .4, metalness: .5 }), c, -.9, 2.02, s * .72);
      const ap = E.mesh(new T.BoxGeometry(.09, 1.2, .08), paint, c, .78, 1.53, s * .89); ap.rotation.z = .92;
      E.mesh(new T.BoxGeometry(.13, .74, .08), trim, c, -.72, 1.55, s * .89);
      const cp = E.mesh(new T.BoxGeometry(.32, .74, .08), paint, c, -2.05, 1.55, s * .89); cp.rotation.z = -.36;
      E.mesh(new T.RoundedBoxGeometry(3.6, .06, .05, 2, .02), E.std(0x0e0f10, { roughness: .3, metalness: .6 }), c, -.55, 1.2, s * .94);
      const m = new T.Group(); m.position.set(.95, 1.28, s * 1.03); c.add(m);
      E.mesh(new T.RoundedBoxGeometry(.12, .06, .14, 2, .02), trim, m, 0, -.02, -s * .06);
      E.mesh(new T.RoundedBoxGeometry(.18, .16, .2, 3, .05), paint, m, -.02, .05, s * .06);
      E.mesh(new T.BoxGeometry(.01, .12, .16), E.std(0x8fa6b8, { roughness: .02, metalness: 1 }), m, -.12, .05, s * .06);
      [.35, -1.05].forEach(x => E.mesh(new T.RoundedBoxGeometry(.24, .05, .04, 2, .018), S.chrome, c, x, 1.02, s * 1.0));
      // door seams
      [.62, -.72, -2.0].forEach(x => E.mesh(new T.BoxGeometry(.012, .78, .012), E.std(0x0a0a0b), c, x, .78, s * 1.025));
      E.mesh(new T.BoxGeometry(3.9, .1, .03), trim, c, -.15, .4, s * 1.0); // rocker trim
      E.mesh(new T.RoundedBoxGeometry(3.7, .07, .04, 2, .02), trim, c, -.2, .68, s * 1.02); // side moulding
      E.mesh(new T.RoundedBoxGeometry(3.6, .012, .02, 1, .005), S.chrome, c, -.2, .72, s * 1.035);
      E.mesh(new T.RoundedBoxGeometry(4.3, .2, .05, 2, .03), E.std(0xffffff, { map: S.dashT, roughness: .8 }), c, -.05, .47, s * 1.0); // textured lower cladding
      E.mesh(new T.RoundedBoxGeometry(3.8, .025, .02, 1, .008), E.std(col, { roughness: .3, metalness: .2, emissive: col, emissiveIntensity: .25 }), c, -.25, .98, s * 1.03); // body crease highlight
      [[1.6, 0], [-1.7, 0]].forEach(q => { const fl = E.mesh(new T.TorusGeometry(.56, .06, 8, 28, Math.PI), E.std(0xffffff, { map: S.dashT, roughness: .8 }), c, q[0], .44, s * 1.0); fl.scale.z = .6; }); // arch flares
      [[.0, .6], [-1.35, .6]].forEach(q => { const dp = E.mesh(new T.RoundedBoxGeometry(1.1, .34, .015, 2, .007), E.std(0x0c0d0e, { roughness: .5, transparent: true, opacity: .35 }), c, q[0], .83, s * 1.03); }); // door panel recesses
    });
    // front: grille, lights, bumper, plate
    E.mesh(new T.RoundedBoxGeometry(.06, .3, 1.1, 2, .02), E.std(0xffffff, { map: S.grille, roughness: .5, metalness: .4 }), c, 2.74, .8, 0);
    E.mesh(new T.RoundedBoxGeometry(.2, .2, 1.96, 3, .07), trim, c, 2.72, .42, 0);
    [-1, 1].forEach(s => {
      E.mesh(new T.RoundedBoxGeometry(.08, .16, .44, 2, .04), S.chrome, c, 2.66, .93, s * .66);
      E.mesh(new T.RoundedBoxGeometry(.06, .11, .38, 2, .03), new T.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xfff1cc, emissiveIntensity: .08, roughness: .1 }), c, 2.71, .93, s * .66);
      E.mesh(new T.RoundedBoxGeometry(.06, .16, .34, 2, .04), new T.MeshStandardMaterial({ color: 0xb3141b, emissive: 0x7a0a0e, emissiveIntensity: .5, roughness: .2 }), c, -2.72, .98, s * .68);
    });
    E.mesh(new T.RoundedBoxGeometry(.2, .2, 1.96, 3, .07), trim, c, -2.7, .45, 0);
    const pl = E.mesh(new T.PlaneGeometry(.52, .26), E.std(0xffffff, { map: S.plate, roughness: .5 }), c, -2.76, .72, 0); pl.rotation.y = -Math.PI / 2;
    const pf = E.mesh(new T.PlaneGeometry(.52, .26), E.std(0xffffff, { map: S.plate, roughness: .5 }), c, 2.79, .5, 0); pf.rotation.y = Math.PI / 2;
    // wheels
    [[1.6, 1], [1.6, -1], [-1.7, 1], [-1.7, -1]].forEach(q => wheel(E, c, q[0], q[1] * .86, q[1]));
    // underbody shadow catcher
    const ub = E.mesh(new T.PlaneGeometry(5, 1.8), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .35, depthWrite: false }), c, 0, .02, 0); ub.rotation.x = -Math.PI / 2; ub.castShadow = false;
    if (hero) interior(E, c);
    return c;
  }
  function interior(E, c) {
    const seat = E.std(0xffffff, { map: S.seatT, roughness: .85 }), dash = E.std(0xffffff, { map: S.dashT, roughness: .7 }), plast = E.std(0x2e3035, { roughness: .6 });
    E.mesh(new T.BoxGeometry(4.6, .06, 1.8), E.std(0x222326, { roughness: .95 }), c, -.6, .42, 0); // floor carpet
    // dashboard: rounded slab + hood + vents + screen
    E.mesh(new T.RoundedBoxGeometry(.6, .32, 1.76, 4, .12), dash, c, 1.0, 1.0, 0);
    E.mesh(new T.RoundedBoxGeometry(.36, .1, 1.7, 3, .05), dash, c, .82, 1.18, 0);
    E.mesh(new T.RoundedBoxGeometry(.14, .12, .36, 2, .03), plast, c, .72, 1.12, PZ);
    E.mesh(new T.RoundedBoxGeometry(.03, .16, .26, 2, .02), new T.MeshStandardMaterial({ color: 0x0d1a26, emissive: 0x1f5a8a, emissiveIntensity: .5, roughness: .1 }), c, .7, 1.02, .02);
    [-.75, -.25, .28, .75].forEach(z => E.mesh(new T.RoundedBoxGeometry(.03, .06, .14, 2, .015), E.std(0x3d4046, { metalness: .6, roughness: .3 }), c, .71, 1.07, z));
    // steering wheel
    const sw = new T.Group(); sw.position.set(.42, 1.08, PZ); sw.rotation.z = -.55; c.add(sw);
    const rimW = E.mesh(new T.TorusGeometry(.19, .025, 12, 40), E.std(0x1a1b1d, { roughness: .5 }), sw); rimW.rotation.y = Math.PI / 2;
    E.mesh(new T.CylinderGeometry(.06, .06, .05, 20), plast, sw).rotation.z = Math.PI / 2;
    [0, 2.1, 4.2].forEach(a => { const s = E.mesh(new T.BoxGeometry(.02, .17, .035), plast, sw, 0, Math.cos(a) * .09, Math.sin(a) * .09); s.rotation.x = -a; });
    const col = E.mesh(new T.CylinderGeometry(.035, .05, .32, 12), plast, c, .56, 1.0, PZ); col.rotation.z = .9;
    // console + gear lever + mirror + visors
    E.mesh(new T.RoundedBoxGeometry(1.1, .28, .3, 3, .06), dash, c, .2, .62, 0);
    E.mesh(new T.CylinderGeometry(.015, .015, .12, 8), S.chrome, c, .45, .82, 0); E.mesh(new T.SphereGeometry(.035, 12, 10), plast, c, .45, .89, 0);
    E.mesh(new T.RoundedBoxGeometry(.04, .07, .26, 2, .02), plast, c, .45, 1.74, 0);
    [-1, 1].forEach(s => { const v = E.mesh(new T.RoundedBoxGeometry(.32, .02, .55, 2, .01), E.std(0x8c8377, { roughness: .9 }), c, .2, 1.83, s * .45); v.rotation.z = .25; });
    // seats: cushion + back + headrest (+ rear bench)
    [PZ, -PZ].forEach(z => {
      E.mesh(new T.RoundedBoxGeometry(.6, .16, .56, 4, .07), seat, c, PX + .05, .68, z);
      E.mesh(new T.RoundedBoxGeometry(.18, .26, .56, 3, .06), plast, c, PX + .05, .52, z);
      const bk = E.mesh(new T.RoundedBoxGeometry(.16, .78, .54, 4, .07), seat, c, PX - .3, 1.12, z); bk.rotation.z = .2;
      E.mesh(new T.RoundedBoxGeometry(.12, .2, .3, 3, .05), seat, c, PX - .42, 1.64, z);
      [-.08, .08].forEach(dz => E.mesh(new T.CylinderGeometry(.008, .008, .12, 6), S.chrome, c, PX - .4, 1.52, z + dz));
    });
    E.mesh(new T.RoundedBoxGeometry(.6, .16, 1.6, 4, .07), seat, c, -1.45, .7, 0);
    const rb = E.mesh(new T.RoundedBoxGeometry(.16, .72, 1.6, 4, .07), seat, c, -1.78, 1.12, 0); rb.rotation.z = .18;
    // seat belt across the driver
    S.belt = E.mesh(new T.BoxGeometry(.02, .78, .06), E.std(0x111111, { roughness: .8 }), c, PX + .13, 1.15, PZ); S.belt.rotation.x = .75;
    S.belt.visible = false;
    // water bottle (empty) on the passenger seat
    const wb = new T.Group(); wb.position.set(PX + .1, .82, -PZ + .05); wb.rotation.set(Math.PI / 2, .3, 0); c.add(wb);
    E.mesh(new T.CylinderGeometry(.04, .04, .2, 16), new T.MeshPhysicalMaterial({ color: 0xcfe8ff, transparent: true, opacity: .45, roughness: .05 }), wb);
    E.mesh(new T.CylinderGeometry(.045, .045, .06, 16), E.std(0x2f7fd0), wb, 0, 0, 0);
    E.mesh(new T.CylinderGeometry(.02, .025, .04, 12), E.std(0x2f7fd0), wb, 0, .12, 0);
  }

  /* ---------- the lot ---------- */
  function tree(E, par, x, z, s) {
    const t = new T.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); par.add(t);
    E.mesh(new T.CylinderGeometry(1.1, 1.2, .3, 20), E.std(0xa8a59c, { roughness: .9 }), t, 0, .15, 0); // planter curb
    E.mesh(new T.CylinderGeometry(1.0, 1.0, .1, 20), E.std(0x4a3524, { roughness: 1 }), t, 0, .28, 0);
    const tr = E.mesh(new T.CylinderGeometry(.12, .2, 3, 8), E.std(0x5d4330, { roughness: .9 }), t, 0, 1.7, 0); tr.rotation.z = .05;
    [[.6, 3.2, .3, .5], [-.5, 3.4, -.2, .4], [.2, 3.3, -.5, .8]].forEach(b => { const br = E.mesh(new T.CylinderGeometry(.04, .07, 1.2, 6), E.std(0x5d4330), t, b[0] * .5, b[1] - .3, b[2] * .5); br.rotation.set(b[2], 0, -b[0] * b[3] * 1.4); });
    for (let k = 0; k < 7; k++) { const m = E.mesh(S.leafG, E.pick(S.leafM), t, E.R2(-1, 1), E.R2(3.6, 4.9), E.R2(-1, 1)); m.scale.set(E.R2(.9, 1.4), E.R2(.7, 1), E.R2(.9, 1.4)); m.rotation.y = E.R2(0, 6); }
  }
  function lamp(E, par, x, z) {
    const l = new T.Group(); l.position.set(x, 0, z); par.add(l);
    E.mesh(new T.CylinderGeometry(.35, .4, .6, 16), E.std(0xb0ada5, { roughness: .9 }), l, 0, .3, 0);
    E.mesh(new T.CylinderGeometry(.09, .13, 9, 12), E.std(0x5a5e63, { roughness: .4, metalness: .6 }), l, 0, 5, 0);
    [-1, 1].forEach(s => { const a = E.mesh(new T.CylinderGeometry(.05, .05, 1.8, 8), E.std(0x5a5e63, { metalness: .6, roughness: .4 }), l, s * .85, 9.3, 0); a.rotation.z = Math.PI / 2;
      E.mesh(new T.RoundedBoxGeometry(.9, .18, .45, 3, .06), E.std(0x4b4f55, { metalness: .5, roughness: .4 }), l, s * 1.75, 9.25, 0);
      E.mesh(new T.BoxGeometry(.7, .02, .3), E.std(0xdfe6ea, { roughness: .2 }), l, s * 1.75, 9.15, 0); });
  }
  function setup(E) {
    T = E.THREE; texes(E);
    const g = E.group('lot');
    // sky: warm haze that gets whiter/redder as it heats
    S.sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { heat: { value: 0 }, sunD: { value: new T.Vector3(.35, .55, .76).normalize() } },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float heat;uniform vec3 sunD;varying vec3 p;void main(){vec3 d=normalize(p);float k=smoothstep(-.02,.5,d.y);vec3 hor=mix(vec3(.78,.8,.78),vec3(.86,.72,.55),heat);vec3 top=mix(vec3(.25,.5,.82),vec3(.55,.55,.6),heat*.7);vec3 c=mix(hor,top,k);float s=max(dot(d,sunD),0.);c+=vec3(1.,.85,.6)*(pow(s,300.)*.3+pow(s,14.)*.06*(1.+heat));gl_FragColor=vec4(c*.92,1.);}' });
    g.add(new T.Mesh(new T.SphereGeometry(900, 32, 16), S.sky));
    E.scene.fog = new T.Fog(0xc9c6bc, 40, 420);
    // env map for paint and glass reflections
    // (no env map: PMREM output washes the materials out in this renderer)
    S.chrome = E.std(0xc9cdd3, { roughness: .25, metalness: .55 });
    S.hemi = new T.HemisphereLight(0xe8eef5, 0x5a5048, .55); g.add(S.hemi);
    S.sun = new T.DirectionalLight(0xfff2dc, .95); S.sun.position.set(14, 22, 30); S.sun.castShadow = true;
    S.sun.shadow.mapSize.set(2048, 2048); Object.assign(S.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 120 }); S.sun.shadow.camera.updateProjectionMatrix(); S.sun.shadow.bias = -.0005;
    g.add(S.sun); g.add(S.sun.target);
    S.cabin = new T.PointLight(0xffd7a8, 1, 5); S.cabin.position.set(-.2, 1.6, .2); g.add(S.cabin);
    // ground + lines + curbs
    const gr = E.mesh(new T.PlaneGeometry(600, 600), E.std(0xffffff, { map: S.asph, roughness: .95 }), g); gr.rotation.x = -Math.PI / 2;
    const lineM = E.std(0xffffff, { map: S.paint, roughness: .8 });
    for (let i = -8; i <= 8; i++) [[-1, 0], [1, 0]].forEach(r => { const ln = E.mesh(new T.PlaneGeometry(5.6, .12), lineM, g, 0, .012, i * 3.1 + 1.55); ln.rotation.x = -Math.PI / 2; ln.position.x = r[0] * 3.3 - (r[0] < 0 ? 0 : 0); ln.receiveShadow = true; });
    // parked neighbours (two rows) and the hero car in the middle slot
    S.leafG = (() => { const geo = new T.IcosahedronGeometry(1, 3), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + E.fbm3(x * 1.8, y * 1.8, z * 1.8, 4) * .45; p.setXYZ(i, x * n, y * n * .8, z * n); } geo.computeVertexNormals(); return geo; })();
    S.leafM = [E.std(0x4d7a35, { roughness: .85, flatShading: true }), E.std(0x5f8c3f, { roughness: .85, flatShading: true }), E.std(0x3e6a2e, { roughness: .85, flatShading: true })];
    const cols = [0xb8bcc2, 0xeeeeee, 0x8a1c1c, 0x23262b, 0x6f7f8c, 0xd9d4c7, 0x2f5d3a, 0xa33b1f];
    S.hero = makeCar(E, g, 0x1d3d7a, true); S.hero.position.set(0, 0, 0);
    // neighbours: same row (along z), opposite row (x = -7.2, facing the other way), and a far row
    [-6.2, 6.2, -9.3, 12.4].forEach((z, i) => { const c = makeCar(E, g, cols[i % cols.length], false); c.position.set(E.R2(-.15, .15), 0, z); c.rotation.y = E.R2(-.03, .03); });
    [-6.2, -3.1, 0, 3.1, 6.2, 12.4].forEach((z, i) => { const c = makeCar(E, g, cols[(i + 3) % cols.length], false); c.position.set(-7.4, 0, z); c.rotation.y = Math.PI + E.R2(-.03, .03); });
    [-4.6, 1.6, 7.8].forEach((z, i) => { const c = makeCar(E, g, cols[(i + 5) % cols.length], false); c.position.set(-17, 0, z); c.rotation.y = E.R2(-.04, .04); });
    // curb islands with trees, lamps
    [[-12, -16], [-12, 16], [6, -20], [-22, 0]].forEach(q => tree(E, g, q[0], q[1], 1.1));
    for (let i = 0; i < 18; i++) tree(E, g, E.R2(-80, 30), E.pick([-1, 1]) * E.R2(28, 60), E.R2(1, 1.6));
    lamp(E, g, -3.7, -14); lamp(E, g, -3.7, 14); lamp(E, g, -26, 2);
    // store (behind the driver side) and skyline
    const st = new T.Group(); st.position.set(-6, 0, -34); g.add(st);
    E.mesh(new T.BoxGeometry(70, 9, 12), E.std(0xffffff, { map: S.facade, roughness: .85 }), st, 0, 4.5, 0);
    E.mesh(new T.BoxGeometry(71, .6, 13), E.std(0x8e8678, { roughness: .8 }), st, 0, 9.2, 0);
    E.mesh(new T.BoxGeometry(70, .25, 3), E.std(0x6d665c), st, 0, 3.6, 7.4);
    for (let x = -34; x <= 34; x += 6) E.mesh(new T.CylinderGeometry(.12, .12, 3.6, 10), E.std(0xcfcac0), st, x, 1.8, 8.6);
    for (let i = 0; i < 6; i++) { const u = E.mesh(new T.RoundedBoxGeometry(2.4, 1.2, 1.6, 2, .15), E.std(0xd0d2d4, { metalness: .4, roughness: .5 }), st, -28 + i * 10, 9.9, -2); }
    for (let i = 0; i < 46; i++) { const a = E.R2(-Math.PI, Math.PI), d = E.R2(150, 260), h = E.R2(14, 60), w = E.R2(10, 26);
      const b = E.mesh(new T.BoxGeometry(w, h, w), E.std(0xffffff, { map: S.bldg, roughness: .8, color: E.pick([0xffffff, 0xe8dfd2, 0xd2dbe2]) }), g, Math.cos(a) * d, h / 2, Math.sin(a) * d); b.castShadow = false; }
    // the person in the driver seat
    S.p = E.person({ shirt: 0x7fc4c8, pants: 0x3b4b66, hair: 0x2a1a10, skin: 0xd9a07a });
    S.hero.add(S.p.root); S.p.root.position.set(PX, PY, PZ); S.p.root.rotation.y = Math.PI / 2; S.p.root.visible = !MODELCHECK;
    // sweat drops, dust motes in the sunbeam, heat shimmer specks
    S.sweat = E.particles(60, { color: 0xdff3ff, size: .035, opacity: .8 }); g.add(S.sweat.pts);
    S.motes = E.particles(220, { color: 0xffe2b0, size: .02, opacity: .5, additive: true }); S.hero.add(S.motes.pts);
    S.shim = E.particles(400, { color: 0xfff4e0, size: .25, opacity: .06, additive: true }); g.add(S.shim.pts);
  }

  /* ---------- per-frame helpers ---------- */
  function mood(E, k) { // k 0..1: heat over the video
    S.sky.uniforms.heat.value = k;
    S.sun.intensity = .95 + k * .25; S.sun.color.setRGB(1, .95 - k * .12, .86 - k * .3);
    S.hemi.intensity = .55 - k * .05; S.hemi.color.setRGB(.91, .93 - k * .1, .96 - k * .25);
    E.scene.fog.color.setRGB(.79 + k * .07, .78 - k * .05, .74 - k * .14);
    S.cabin.intensity = .9 + k * .6; S.glass.opacity = .2 + k * .14; S.glass.color.setRGB(.16 + k * .5, .22 + k * .4, .28 + k * .3);
    E.tint = [1 + k * .08, 1 - k * .03, 1 - k * .12];
    S.motes.set(s => [PX + .3 + (s[0] - .5) * 1.8, 1.0 + ((s[1] + E.t * .02 * (s[3] + .3)) % 1) * .85, (s[2] - .5) * 1.5 + Math.sin(E.t * .5 + s[3] * 9) * .05]);
    S.shim.set(s => { const y = ((s[1] + E.t * .08 * (s[3] + .5)) % 1) * 1.6; return [(s[0] - .5) * 40, .05 + y, (s[2] - .5) * 40 + Math.sin(E.t * 2 + s[3] * 7) * .1]; });
    S.shim.pts.material.opacity = .03 + k * .06;
  }
  // st: slump 0..1 (head drops), lean 0..1 (falls over toward the passenger seat), fan 0..1 (fans face with hand), wheel 0..1 (hands on wheel)
  function person(E, st) {
    const p = S.p, t = E.t;
    p.pose('sit', t);
    const a = p.aL, b = p.aR;
    const wh = st.wheel || 0, fan = st.fan || 0, sl = st.slump || 0, ln = st.lean || 0;
    // hands: on the wheel -> fanning -> limp in the lap
    a.sh.rotation.x = E.lp(-.5, -1.05, wh); a.el.rotation.x = E.lp(-.8, -.55, wh); b.sh.rotation.x = E.lp(-.5, -1.05, wh); b.el.rotation.x = E.lp(-.8, -.55, wh);
    a.sh.rotation.z = -.12 - wh * .1; b.sh.rotation.z = .12 + wh * .1;
    if (fan > 0) { const w = Math.sin(t * 9) * .35; b.sh.rotation.x = E.lp(b.sh.rotation.x, -1.9, fan); b.sh.rotation.z = E.lp(b.sh.rotation.z, .45, fan); b.el.rotation.x = E.lp(b.el.rotation.x, -1.6, fan); b.wr.rotation.z = w * fan; b.wr.rotation.x = .3 * fan; }
    if (sl > 0) { p.spine.rotation.x += .32 * sl; p.head.rotation.x += .5 * sl; a.sh.rotation.x = E.lp(a.sh.rotation.x, -.25, sl); b.sh.rotation.x = E.lp(b.sh.rotation.x, -.25, sl); a.el.rotation.x = E.lp(a.el.rotation.x, -.5, sl); b.el.rotation.x = E.lp(b.el.rotation.x, -.5, sl); }
    if (ln > 0) { p.spine.rotation.z += 1.15 * ln; p.head.rotation.z += .25 * ln; p.head.rotation.x -= .75 * ln; p.spine.rotation.x -= .15 * ln; b.sh.rotation.z += .6 * ln; a.sh.rotation.z -= .2 * ln; }
    p.face(st.face || 'calm', t);
    p.tint('hot', st.hot || 0);
    // sweat: drops running down from the forehead and temples
    const hv = new T.Vector3(); p.head.getWorldPosition(hv);
    S.sweat.pts.visible = (st.sweat || 0) > 0; S.sweat.pts.material.opacity = .75 * Math.min(1, st.sweat || 0);
    const fw = new T.Vector3(1, 0, 0);
    S.sweat.set((s, i) => { if (i > 60 * (st.sweat || 0)) return [0, -50, 0]; const per = .9 + s[3] * .8, ph = ((t + s[0] * 7) % per) / per, ang = (s[1] - .5) * 2.4;
      return [hv.x + Math.cos(ang) * .14 + .03, hv.y + .06 - ph * .3 - (s[2]) * .05, hv.z + Math.sin(ang) * .15]; });
  }
  function blendW(E, bi, d) { return E.ss(0, d || 1.5, E.t - B(bi).t0); }
  const L = (E, k) => { E.only('lot'); mood(E, k); };
  // camera presets (world coords; the car sits at the origin)
  const HEAD = [PX + .05, 1.35, PZ];

  /* ---------- shots ---------- */
  // cabin views of the driver (head + torso fill a third to half of the frame), plus one raised view through the driver window
  const INFRONT = (E, u) => E.move([1.0, 1.62, .62], [.9, 1.6, .52], [PX - .07, 1.26, PZ + .1], [PX - .07, 1.25, PZ + .1], E.ease(u), 50);
  const REAR = (E, u) => E.move([-1.62, 1.86, .52], [-1.48, 1.83, .44], [PX + .02, 1.28, PZ - .19], [PX + .02, 1.27, PZ - .19], E.ease(u), 50);
  const PSEAT = (E, u) => E.move([PX + .75, 1.5, .96], [PX + .55, 1.52, .94], [PX - .2, 1.2, PZ], [PX - .2, 1.19, PZ], E.ease(u), 50);
  const SIDEUP = (E, u) => E.move([PX + .3, 1.62, -2.45], [PX + .05, 1.6, -2.3], [PX + .4, 1.36, PZ], [PX + .4, 1.35, PZ], E.ease(u), 50);
  const beats = [
    [ // hook: through the driver window, then inside the cabin
      (E, u) => { L(E, 0); person(E, { wheel: 1, face: 'calm' }); SIDEUP(E, u); },
      (E, u) => { L(E, .02); person(E, { wheel: 1, face: 'calm' }); PSEAT(E, u); }
    ],
    [ // 10 min: 43 °C, heat building
      (E, u) => { L(E, .12); person(E, { wheel: E.lp(1, .3, E.ss(0, 1, u)), face: 'calm', hot: .15, sweat: .2 }); INFRONT(E, u); },
      (E, u) => { L(E, .15); person(E, { wheel: .3, fan: E.ss(.2, .6, u), face: 'tired', hot: .2, sweat: .3 }); REAR(E, u); }
    ],
    [ // 20 min: heavy sweat, headache
      (E, u) => { L(E, .3); person(E, { fan: 1, face: 'tired', hot: .35, sweat: .6 }); PSEAT(E, u); },
      (E, u) => { L(E, .33); person(E, { fan: 1 - E.ss(.5, 1, u), face: 'pain', hot: .4, sweat: .7 }); SIDEUP(E, u); }
    ],
    [ // 30 min: cracked window barely helps, dizzy
      (E, u) => { L(E, .45); person(E, { slump: E.ss(0, .8, u) * .4, face: 'pain', hot: .5, sweat: .8 }); REAR(E, u); },
      (E, u) => { L(E, .48); person(E, { slump: .4, face: 'tired', hot: .55, sweat: .85 }); INFRONT(E, u); }
    ],
    [ // 1 hour: 56 °C, confused
      (E, u) => { L(E, .72); person(E, { slump: E.lp(.45, .9, E.ss(0, 1, u)), face: 'sleepy', hot: .75, sweat: .8 }); PSEAT(E, u); },
      (E, u) => { L(E, .75); person(E, { slump: .9, face: 'sleepy', hot: .8, sweat: .7 }); REAR(E, u); }
    ],
    [ // 90 minutes: heat stroke, slumping over toward the passenger seat
      (E, u) => { L(E, .86); const w = blendW(E, 5, 2); person(E, { slump: .9, lean: w * .6, face: 'sleepy', hot: .9, sweat: .5 }); INFRONT(E, u); },
      (E, u) => { L(E, .9); person(E, { slump: .9, lean: .55, face: 'sleepy', hot: .95, sweat: .4 }); REAR(E, u); }
    ],
    [ // without help: unconscious; then the one wide shot, pulling up and away over the shimmering lot
      (E, u) => { L(E, .95); person(E, { slump: 1, lean: .75, face: 'sleepy', hot: 1, sweat: .2 }); S.p.face('sleepy', 0); INFRONT(E, u); },
      (E, u) => { L(E, 1); person(E, { slump: 1, lean: .75, face: 'sleepy', hot: 1, sweat: 0 }); S.p.face('sleepy', 0);
        E.move([5, 4, -6], [16, 22, -24], [0, 1, 0], [0, 0, 0], E.ease(u), 50); E.tint = [1.1, .95, .84]; }
    ]
  ];
  return { setup, beats };
})();
