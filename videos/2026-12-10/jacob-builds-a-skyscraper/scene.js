/* Jacob builds a skyscraper (build format). The tower stands in your backyard at TW, 10 floors of 3.5 m, 7.8 m square.
   Floors are separate groups so the tower can sway / whip; stairs on the -x side, glass elevator on the +x side. */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const ease = u => E.ease(u);
  const TW = [-2, 0, -5], H = 3.5, NF = 10, B = 2.6, XS = [-3.9, -1.3, 1.3, 3.9], HT = NF * H;
  const EX = 5.4, CAR_Z = .3, CW_Z = -.75;

  function stick(m, a, b) { const v = new T.Vector3().subVectors(b, a), L = v.length(); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); return m; }
  const unitCyl = r => { const g = new T.CylinderGeometry(r, r, 1, 8); return g; };
  function ibeam(L) { const s = new T.Shape(), w = .16, d = .18, tf = .045, tw = .025;
    s.moveTo(-w, -d); s.lineTo(w, -d); s.lineTo(w, -d + tf); s.lineTo(tw, -d + tf); s.lineTo(tw, d - tf); s.lineTo(w, d - tf); s.lineTo(w, d); s.lineTo(-w, d); s.lineTo(-w, d - tf); s.lineTo(-tw, d - tf); s.lineTo(-tw, -d + tf); s.lineTo(-w, -d + tf); s.lineTo(-w, -d);
    const g = new T.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }); g.translate(0, 0, -L / 2); return g; }

  function boxes() {
    const root = K.prop(new T.Group()); root.position.set(TW[0], 0, TW[2]); S.boxL = [];
    const card = K.mat(0xc49a63, { roughness: .85 }), card2 = K.mat(0xb88a52, { roughness: .85 }), tape = K.mat(0xe2c78f, { roughness: .5 });
    const bg = new T.RoundedBoxGeometry(.68, .68, .68, 2, .03), tg = new T.BoxGeometry(.12, .01, .7), lab = K.decal('FRAGILE', .44, .11, '#c49a63', '#b8322a');
    let parent = root, n = 0;
    for (let i = 0; i < 13; i++) { const L = new T.Group(); L.position.y = i ? .7 : 0; parent.add(L); const inner = new T.Group(); L.add(inner); S.boxL.push({ L, inner });
      const cnt = i < 12 ? 4 : 2;
      for (let k = 0; k < cnt; k++) { const bx = new T.Group(); bx.position.set((k % 2 - .5) * .72 + E.R2(-.04, .04), .34, (Math.floor(k / 2) - .5) * .72 + E.R2(-.04, .04)); bx.rotation.y = E.R2(-.08, .08); inner.add(bx);
        E.mesh(bg, n % 3 ? card : card2, bx, 0, 0, 0); E.mesh(tg, tape, bx, 0, .345, 0); if (n % 3 === 0) { const l = lab.clone(); l.position.set(0, .05, .345); bx.add(l); } n++; }
      parent = L; }
    K.outline(root, .015); return root;
  }
  function crane() {
    const g = K.prop(new T.Group()); g.position.set(-14, 0, -13); const y = K.mat(0xffc21a, { roughness: .45, metalness: .3 }), dk = K.mat(0x2d3137, { metalness: .5 });
    const cyl = unitCyl(.07), cylT = unitCyl(.04), V = (a, b, c) => new T.Vector3(a, b, c);
    const MH = 44, w = 1.0;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => stick(E.mesh(cyl, y, g), V(q[0] * w, 0, q[1] * w), V(q[0] * w, MH, q[1] * w)));
    for (let k = 0; k < MH / 2; k++) { const y0 = k * 2; [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]].forEach((e, j) => {
      const a = V(e[0][0] * w, y0 + (j % 2 ? 2 : 0), e[0][1] * w), b = V(e[1][0] * w, y0 + (j % 2 ? 0 : 2), e[1][1] * w); stick(E.mesh(cylT, y, g), a, b); }); }
    E.mesh(new T.CylinderGeometry(1.4, 1.4, .6, 20), dk, g, 0, MH + .3, 0);
    E.mesh(new T.RoundedBoxGeometry(1.4, 1.5, 1.6, 2, .15), K.mat(0xf4f4f0), g, 1.3, MH + .2, 1.6); E.mesh(new T.BoxGeometry(1.2, .8, .05), K.mat(0x2b4f73, { metalness: .4, roughness: .1 }), g, 1.3, MH + .4, 2.42);
    const JL = 26, CJ = 9, jy = MH + .8;
    [[-1, 0], [1, 0]].forEach(q => stick(E.mesh(cyl, y, g), V(-CJ, jy, q[0] * .6), V(JL, jy, q[0] * .6))); stick(E.mesh(cyl, y, g), V(-2, jy + 1.6, 0), V(JL, jy + .2, 0));
    for (let x = -2; x < JL; x += 1.6) { [-1, 1].forEach(s => stick(E.mesh(cylT, y, g), V(x, jy, s * .6), V(x + .8, jy + 1.6 - (x + 2) / (JL + 2) * 1.4, 0))); }
    E.mesh(new T.CylinderGeometry(.35, .5, 6, 4), y, g, 0, jy + 3, 0); stick(E.mesh(cylT, dk, g), V(0, jy + 6, 0), V(JL * .6, jy + .5, 0)); stick(E.mesh(cylT, dk, g), V(0, jy + 6, 0), V(-CJ, jy + .2, 0));
    for (let i = 0; i < 4; i++) E.mesh(new T.BoxGeometry(1, 1.6, 1.4), K.mat(0x9a9890, { roughness: 1 }), g, -CJ + .6 + i * 1.05, jy - .9, 0);
    S.trolley = new T.Group(); g.add(S.trolley); E.mesh(new T.BoxGeometry(.9, .4, 1.2), dk, S.trolley, 0, jy - .3, 0);
    S.hookLine = E.mesh(unitCyl(.025), dk, S.trolley); S.hook = new T.Group(); S.trolley.add(S.hook);
    E.mesh(new T.RoundedBoxGeometry(.6, .7, .35, 2, .08), K.mat(0xff5a1f), S.hook, 0, 0, 0); E.mesh(new T.TorusGeometry(.18, .05, 8, 16, 4.5), dk, S.hook, 0, -.5, 0);
    S.hookBeam = E.mesh(ibeam(5), K.mat(0xd8532c, { metalness: .4, roughness: .5 }), S.hook, 0, -1.1, 0); S.hookBeam.rotation.y = Math.PI / 2;
    S.craneJY = jy; K.outline(g, .03); return g;
  }
  function tower() {
    const root = S.tw = K.prop(new T.Group()); root.position.set(TW[0], 0, TW[2]);
    const steel = K.mat(0xd8532c, { metalness: .4, roughness: .5 }), conc = K.mat(0xd9d6cf, { roughness: .9 }), glass = K.mat(0x6fb2e6, { metalness: .55, roughness: .08, emissive: 0x123a5a, emissiveIntensity: .25 });
    const white = K.mat(0xf4f4f0, { roughness: .5 }), dk = K.mat(0x39424c, { metalness: .5, roughness: .4 });
    const colG = ibeam(H - .05); colG.rotateX(-Math.PI / 2); colG.translate(0, H / 2, 0);
    const bmG = ibeam(B - .12), capG = new T.BoxGeometry(.44, .05, .44), slabG = new T.BoxGeometry(8.3, .22, 8.3), glG = new T.BoxGeometry(B - .1, H - .55, .06), bandG = new T.BoxGeometry(8.36, .5, .1), mulG = new T.BoxGeometry(.13, H, .13);
    S.F = []; S.frame = []; S.slab = []; S.skin = [];
    for (let i = 0; i < NF; i++) {
      const F = new T.Group(); F.position.y = i * H; root.add(F); S.F.push(F);
      const fr = new T.Group(); F.add(fr); S.frame.push(fr);
      XS.forEach(x => XS.forEach(z => { E.mesh(colG, steel, fr, x, 0, z); E.mesh(capG, dk, fr, x, H - .02, z); }));
      if (i !== 8) XS.forEach(z => { for (let b = 0; b < 3; b++) { E.mesh(bmG, steel, fr, XS[b] + B / 2, H - .2, z).rotation.y = Math.PI / 2; E.mesh(bmG, steel, fr, z, H - .2, XS[b] + B / 2); } });
      const sl = E.mesh(slabG, conc, F, 0, H + .09, 0); S.slab.push(sl); if (i === 8) sl.visible = false;
      const sk = []; for (let sd = 0; sd < 4; sd++) { const g = new T.Group(); F.add(g); sk.push(g); g.rotation.y = [0, Math.PI, Math.PI / 2, -Math.PI / 2][sd];
        for (let b = 0; b < 3; b++) E.mesh(glG, glass, g, XS[b] + B / 2, H / 2 - .05, 4.06);
        E.mesh(bandG, white, g, 0, H - .05, 4.1); XS.forEach(x => E.mesh(mulG, white, g, x, H / 2, 4.12)); }
      S.skin.push(sk);
    }
    // ground floor entrance + sign
    S.entry = new T.Group(); S.F[0].add(S.entry);
    E.mesh(new T.BoxGeometry(2.2, 2.6, .12), K.mat(0x2b3a48, { metalness: .6, roughness: .2 }), S.entry, 0, 1.3, 4.14); E.mesh(new T.BoxGeometry(.05, 2.5, .14), white, S.entry, 0, 1.3, 4.16);
    E.mesh(new T.BoxGeometry(3.4, .18, 1.4), white, S.entry, 0, 2.85, 4.7); const sg = K.decal('JACOB TOWER', 3.2, .5, '#1b1d22', '#ffc21a'); sg.position.set(0, 3.25, 4.2); S.entry.add(sg);
    // roof
    S.roof = new T.Group(); S.roof.position.y = H; S.F[NF - 1].add(S.roof);
    [[0, 4.1, 8.3, .1], [0, -4.1, 8.3, .1], [4.1, 0, .1, 8.3], [-4.1, 0, .1, 8.3]].forEach(q => E.mesh(new T.BoxGeometry(q[2], .7, q[3]), white, S.roof, q[0], .55, q[1]));
    E.mesh(new T.CylinderGeometry(1, 1, 2, 20), K.mat(0x8a5a32, { roughness: .8 }), S.roof, -2.4, 2.6, -2.2); E.mesh(new T.ConeGeometry(1.1, .8, 20), K.mat(0x5a3a22), S.roof, -2.4, 4, -2.2);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => E.mesh(new T.CylinderGeometry(.05, .05, 1.4, 6), dk, S.roof, -2.4 + q[0] * .7, .9, -2.2 + q[1] * .7));
    for (let k = 0; k < 2; k++) [-1, 1].forEach(s => E.mesh(new T.TorusGeometry(1.02, .03, 6, 24), dk, S.roof, -2.4, 2 + k * 1.2, -2.2).rotation.x = Math.PI / 2);
    E.mesh(new T.CylinderGeometry(.08, .14, 7, 8), dk, S.roof, 2.4, 3.6, -2.4); S.beacon = E.mesh(new T.SphereGeometry(.2, 12, 8), K.mat(0xff2a2a, { emissive: 0xff2a2a, emissiveIntensity: 1 }), S.roof, 2.4, 7.2, -2.4);
    const rs = K.decal('JACOB TOWER', 5, 1, '#ffc21a', '#1b1d22'); rs.position.set(0, 2.1, 3.2); S.roof.add(rs); [-2, 2].forEach(x => E.mesh(new T.BoxGeometry(.12, 1.8, .12), dk, S.roof, x, 1.1, 3.15));
    S.rj = K.makeJacob(); S.roof.add(S.rj.root); S.rj.root.position.set(3.1, .2, 2.7);
    S.hat2 = hardHat(S.rj);
    // tuned mass damper inside floors 8-9
    S.tmd = new T.Group(); S.F[8].add(S.tmd);
    S.pend = new T.Group(); S.pend.position.set(0, 2 * H - .1, 0); S.tmd.add(S.pend);
    const gold = K.mat(0xe0b040, { metalness: .35, roughness: .3, emissive: 0x3a2a00, emissiveIntensity: .4 }), cab = unitCyl(.035);
    S.ball = new T.Group(); S.ball.position.y = -4.3; S.pend.add(S.ball);
    E.mesh(new T.SphereGeometry(1.35, 40, 28), gold, S.ball, 0, 0, 0); E.mesh(new T.TorusGeometry(1.36, .08, 10, 40), K.mat(0x8a6a20, { metalness: .8 }), S.ball, 0, 0, 0).rotation.x = Math.PI / 2;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; stick(E.mesh(cab, dk, S.pend), new T.Vector3(Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2), new T.Vector3(Math.cos(a) * .8, -3.3, Math.sin(a) * .8)); }
    E.mesh(new T.BoxGeometry(3.4, .4, 3.4), dk, S.tmd, 0, 2 * H - .1, 0);
    S.damp = []; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; const c = E.mesh(unitCyl(.12), K.mat(0x2f6fd6, { metalness: .5 }), S.tmd); const r = E.mesh(unitCyl(.05), K.mat(0xcfd6dc, { metalness: .9 }), S.tmd); S.damp.push({ a, c, r }); }
    // exterior stairs (-x side)
    S.stairs = new T.Group(); root.add(S.stairs); const stG = new T.BoxGeometry(.7, .06, .32), rail = K.mat(0xffc21a), sm = K.mat(0x6d7782, { metalness: .5, roughness: .5 });
    for (let i = 0; i < NF; i++) { [[-5.0, 2.2, -1.8, 0], [-5.8, -1.8, 2.2, H / 2]].forEach(f => { const y0 = i * H + f[3];
      for (let k = 0; k < 10; k++) E.mesh(stG, sm, S.stairs, f[0], y0 + (k + .5) * H / 20, E.lp(f[1], f[2], (k + .5) / 10));
      stick(E.mesh(unitCyl(.03), rail, S.stairs), new T.Vector3(f[0] - .36, y0 + 1, f[1]), new T.Vector3(f[0] - .36, y0 + 1 + H / 2, f[2]));
      stick(E.mesh(new T.BoxGeometry(.08, 1, .2), sm, S.stairs), new T.Vector3(f[0] + .37, y0, f[1]), new T.Vector3(f[0] + .37, y0 + H / 2, f[2])); });
      E.mesh(new T.BoxGeometry(1.6, .1, .9), sm, S.stairs, -5.4, i * H + H / 2, -2.3); E.mesh(new T.BoxGeometry(1.6, .1, .9), sm, S.stairs, -5.4, i * H + H, 2.7);
      [-2.75, 3.15].forEach(z => E.mesh(new T.CylinderGeometry(.05, .05, H, 6), sm, S.stairs, -6.2, i * H + H / 2, z)); }
    // glass elevator (+x side)
    S.elev = new T.Group(); root.add(S.elev);
    S.shaft = new T.Group(); S.elev.add(S.shaft);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => E.mesh(new T.BoxGeometry(.14, HT + 2, .14), dk, S.shaft, EX + q[0] * 1.05, (HT + 2) / 2, q[1] * 1.15));
    for (let i = 0; i <= NF; i++) [[0, -1.15, 2.1, .1], [0, 1.15, 2.1, .1], [1.05, 0, .1, 2.3]].forEach(q => E.mesh(new T.BoxGeometry(q[2], .1, q[3]), dk, S.shaft, EX + q[0], i * H + .05, q[1]));
    [-.75, .75].forEach(dz => E.mesh(new T.BoxGeometry(.06, HT + 2, .08), K.mat(0xcfd6dc, { metalness: .9 }), S.shaft, EX + .78, (HT + 2) / 2, CAR_Z + dz * .9));
    E.mesh(new T.BoxGeometry(2.4, .2, 2.6), dk, S.shaft, EX, HT + 2, 0);
    S.sheave = new T.Group(); S.sheave.position.set(EX, HT + 2.65, (CAR_Z + CW_Z) / 2); S.shaft.add(S.sheave);
    E.mesh(new T.CylinderGeometry(.53, .53, .3, 28), K.mat(0x8f99a3, { metalness: .8, roughness: .3 }), S.sheave, 0, 0, 0).rotation.z = Math.PI / 2;
    for (let k = 0; k < 5; k++) E.mesh(new T.BoxGeometry(.32, .9, .07), dk, S.sheave, 0, 0, 0).rotation.x = k * .628;
    E.mesh(new T.RoundedBoxGeometry(.8, .7, .7, 2, .08), K.mat(0x2f6fd6, { metalness: .4 }), S.shaft, EX - .7, HT + 2.5, -1.2 + .3); E.mesh(new T.CylinderGeometry(.06, .06, .6, 8), dk, S.shaft, EX - .3, HT + 2.65, (CAR_Z + CW_Z) / 2).rotation.z = Math.PI / 2;
    S.car = new T.Group(); S.elev.add(S.car); const cg = K.mat(0xbfe6ff, { metalness: .3, roughness: .05, transparent: true, opacity: .3, depthWrite: false });
    E.mesh(new T.BoxGeometry(1.5, .14, 1.5), dk, S.car, EX, .07, CAR_Z); E.mesh(new T.BoxGeometry(1.5, .14, 1.5), dk, S.car, EX, 2.43, CAR_Z);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => E.mesh(new T.BoxGeometry(.08, 2.3, .08), K.mat(0xc8a24a, { metalness: .8, roughness: .3 }), S.car, EX + q[0] * .72, 1.25, CAR_Z + q[1] * .72));
    [[.73, 0, .02, 1.4], [0, .73, 1.4, .02], [0, -.73, 1.4, .02]].forEach(q => E.mesh(new T.BoxGeometry(q[2], 2.2, q[3]), cg, S.car, EX + q[0], 1.25, CAR_Z + q[1]));
    E.mesh(new T.SphereGeometry(.09, 10, 8), K.mat(0xfff4c0, { emissive: 0xffe28a, emissiveIntensity: 1 }), S.car, EX, 2.6, CAR_Z);
    E.mesh(new T.BoxGeometry(.5, .25, .3), dk, S.car, EX, 2.65, CAR_Z);
    S.cj = K.makeJacob({ scale: .95 }); S.car.add(S.cj.root); S.cj.root.position.set(EX - .1, .14, CAR_Z); S.cj.root.rotation.y = Math.PI / 2 - .5; hardHat(S.cj);
    S.cw = new T.Group(); S.elev.add(S.cw);
    [-.32, .32].forEach(dx => E.mesh(new T.BoxGeometry(.08, 1.7, .3), dk, S.cw, EX + dx, .85, CW_Z)); E.mesh(new T.BoxGeometry(.72, .1, .3), dk, S.cw, EX, 1.72, CW_Z); E.mesh(new T.BoxGeometry(.72, .1, .3), dk, S.cw, EX, .02, CW_Z);
    for (let k = 0; k < 7; k++) E.mesh(new T.BoxGeometry(.56, .2, .26), K.mat(k % 2 ? 0x4a5058 : 0x5c636c, { metalness: .6, roughness: .45 }), S.cw, EX, .2 + k * .215, CW_Z);
    const cwd = K.decal('WEIGHT', .5, .16, '#ffc21a', '#1b1d22'); cwd.position.set(EX, .9, CW_Z + .135); S.cw.add(cwd);
    S.ropes = []; for (let k = 0; k < 6; k++) S.ropes.push(E.mesh(unitCyl(.02), dk, S.elev));
    K.outline(root, .03);
    // base isolation: foundation slab + rubber pads (in world, under the tower)
    S.iso = K.prop(new T.Group()); S.iso.position.set(TW[0], 0, TW[2]);
    S.found = new T.Group(); S.iso.add(S.found); E.mesh(new T.BoxGeometry(9.6, .4, 9.6), K.mat(0xa9a59c, { roughness: 1 }), S.found, 0, .1, 0);
    S.pads = []; const rub = K.mat(0x26282b, { roughness: .9 }), plate = K.mat(0x9aa3ab, { metalness: .8, roughness: .3 });
    XS.forEach(x => XS.forEach(z => { const g = new T.Group(); g.position.set(x, 0, z); S.iso.add(g); const L = [];
      const bp = E.mesh(new T.BoxGeometry(.95, .07, .95), plate, g, 0, .34, 0); L.push(bp); K.bolts(bp, [[-.4, .04, -.4], [.4, .04, -.4], [-.4, .04, .4], [.4, .04, .4]], .03);
      for (let k = 0; k < 9; k++) L.push(E.mesh(new T.CylinderGeometry(.42, .42, .07, 28), k % 2 ? plate : rub, g, 0, .4 + k * .075, 0));
      const tp = E.mesh(new T.BoxGeometry(.95, .07, .95), plate, g, 0, 1.13, 0); L.push(tp); S.pads.push({ g, L }); }));
    K.outline(S.iso, .02);
  }
  function hardHat(p) { const g = new T.Group(); p.head.add(g); g.position.y = .03;
    E.mesh(new T.SphereGeometry(.168, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), K.mat(0xffc21a, { roughness: .35 }), g, 0, 0, 0); E.mesh(new T.CylinderGeometry(.2, .2, .015, 24), K.mat(0xffc21a, { roughness: .35 }), g, .0, 0, .03);
    E.mesh(new T.BoxGeometry(.03, .04, .33), K.mat(0xffd84a), g, 0, .155, 0); K.outline(g, .008); return g; }

  // ---- state helpers ----
  function towerState(o) {
    o = o || {}; const nf = o.floors == null ? NF : o.floors;
    S.tw.visible = true; S.tw.position.set(TW[0] + (o.dx || 0), o.lift || 0, TW[2]);
    S.F.forEach((F, i) => { F.visible = i < nf; F.position.set(0, i * H, 0); F.rotation.set(0, 0, 0); F.scale.set(1, 1, 1); S.skin[i].forEach(g => g.visible = !!o.skin); });
    S.roof.visible = !!o.roof; S.entry.visible = !!o.skin; S.tmd.visible = !!o.tmd; S.stairs.visible = !!o.stairs; S.elev.visible = !!o.elev;
    S.shaft.scale.y = 1; S.car.visible = S.cw.visible = !!o.elev; S.ropes.forEach(r => r.visible = !!o.elev);
    if (o.cut) [8, 9].forEach(i => { S.skin[i][0].visible = false; S.skin[i][2].visible = false; });
    S.rj.root.visible = !!o.rj; S.pend.rotation.set(0, 0, 0); S.iso.visible = !!o.iso; S.found.position.x = 0; S.pads.forEach(p => p.L.forEach((l, k) => l.position.x = 0));
    S.beacon.material.emissiveIntensity = .5 + .5 * Math.sin(E.t * 4);
    if (o.tmd) damp();
  }
  function sway(A) { S.F.forEach((F, i) => { const k = i / NF, k2 = (i + 1) / NF; F.position.x = A * k * k; F.rotation.z = -A * (k2 * k2 - k * k) / H * .9; }); }
  function damp() { S.pend.updateMatrix(); S.ball.updateMatrix(); const m = S.pend.matrix.clone().multiply(S.ball.matrix);
    S.damp.forEach(d => { const a = new T.Vector3(Math.cos(d.a) * 2.6, .15, Math.sin(d.a) * 2.6), b = new T.Vector3(Math.cos(d.a) * .9, -1.05, Math.sin(d.a) * .9).applyMatrix4(m);
      const mid = a.clone().lerp(b, .55); stick(d.c, a, mid); stick(d.r, mid, b); }); }
  function elev(c) { // c = car floor height (local)
    const cwy = HT - c - 1.2; S.car.position.y = c; S.cw.position.y = cwy; const sy = HT + 2.65, sz = (CAR_Z + CW_Z) / 2;
    S.ropes.forEach((r, k) => { const dx = (k % 3 - 1) * .07; if (k < 3) stick(r, new T.Vector3(EX + dx, c + 2.55, CAR_Z), new T.Vector3(EX + dx, sy, sz + .5)); else stick(r, new T.Vector3(EX + dx, cwy + 1.75, CW_Z), new T.Vector3(EX + dx, sy, sz - .5)); });
    S.sheave.rotation.x = -c * 1.9; }
  const wt = (x, y, z) => [TW[0] + x, y + S.tw.position.y, TW[2] + z];
  const cam = (a, b, ta, tb, u, fov) => E.move(wt(...a), wt(...b), wt(...ta), wt(...tb), ease(u), fov);
  function wind(k) { S.wind.pts.visible = true; S.wind.set(q => { const ph = (q[0] + E.t * .8 * (1 + q[3])) % 1; return [TW[0] - 25 + ph * 50, HT * .45 + q[1] * HT * .75, TW[2] + (q[2] - .5) * 20]; }); S.wind.pts.material.opacity = .6 * k; }
  function quake(t0, amp) { const d = E.t - t0; if (d < 0) return 0; const env = Math.min(1, d * 3) * (amp || 1); return (Math.sin(E.t * 17) * .6 + Math.sin(E.t * 11.3 + 1) * .4) * .35 * env; }

  function setup() {
    T = E.THREE; K = E.buildWorld(E); S.boxes = boxes(); S.crane = crane(); tower();
    S.hat = hardHat(K.j);
    const Pp = (n, o) => { const p = E.particles(n, o); E.scene.add(p.pts); p.pts.visible = false; return p; };
    S.wind = Pp(260, { color: 0xffffff, size: .35, opacity: .6 }); S.sweat = Pp(40, { color: 0x8fd3ff, size: .06, opacity: .9 }); S.shard = Pp(300, { color: 0xbfe6ff, size: .25, opacity: .9 });
    S.headBox = K.prop(new T.Group()); E.mesh(new T.RoundedBoxGeometry(.6, .6, .6, 2, .03), K.mat(0xc49a63, { roughness: .85 }), S.headBox, 0, 0, 0); K.outline(S.headBox, .015);
    S.float = K.prop(new T.Group()); E.mesh(new T.TorusGeometry(.75, .28, 14, 30), K.mat(0xff6fb0, { roughness: .35 }), S.float, 0, 0, 0).rotation.x = Math.PI / 2;
    S.nb = E.person({ shirt: 0xe8902a, pants: 0x3b4b6b, hair: 0x9a9a9a, skin: 0xe2b18c }); S.float.add(S.nb.root); S.nb.root.position.set(0, -.55, 0); K.outline(S.float, .02);
  }
  function boxState(o) { S.boxes.visible = true; S.boxL.forEach((b, i) => { b.L.visible = true; b.L.rotation.set(0, 0, 0); b.L.position.y = i ? .7 : 0; b.inner.scale.y = 1; }); }

  const beats = [
    [ // 0 Your friend Jacob stacks fifty cardboard boxes in your backyard.
      (E, u, s) => { boxState(); const p = u * 1.15 * 13; S.boxL.forEach((b, i) => { b.L.visible = i < p; const k = E.easeOut(E.cl(p - i, 0, 1)); if (i) b.L.position.y = .7 + (1 - k) * 1.2; });
        S.hat.visible = false; K.jacob(TW[0] - 1.5, TW[2] + 1.4, .7, 'stand', 'happy', E.t); E.move([TW[0] + 5, 3, TW[2] + 9], [TW[0] + 4.4, 4.2, TW[2] + 8.4], [TW[0], 2.6, TW[2]], [TW[0], 4.2, TW[2]], ease(u), 50); },
      // Boom, he has a skyscraper.
      (E, u, s) => { boxState(); S.hat.visible = false; K.jacob(TW[0] - 1.3, TW[2] + 1.6, .5, 'wave', 'happy', E.t); E.move([TW[0] + .6, .4, TW[2] + 4.8], [TW[0] + .5, .45, TW[2] + 4.4], [TW[0] - .4, 4.5, TW[2]], [TW[0] - .4, 5, TW[2]], ease(u), 56); },
      // The bottom boxes get crushed, and the whole tower folds over.
      (E, u, s) => { boxState(); S.hat.visible = false; const tc = W(0, 'crushed') - .3, kc = E.easeOut(E.cl((E.t - tc) / .5, 0, 1)); S.boxL[0].inner.scale.y = 1 - .5 * kc; S.boxL[1].L.position.y = .7 - .35 * kc;
        const tf = W(0, 'folds') - .4, kf = E.cl((E.t - tf) / 1.3, 0, 1), a = kf * kf; S.boxL[1].L.rotation.z = -1.35 * a; S.boxL.forEach((b, i) => { if (i > 1) b.L.rotation.z = -.025 * a * (i % 3); });
        if (kf > .9) K.dust(K.V(TW[0] + 4, .2, TW[2]), 1, E.t); K.jacob(TW[0] - 1.6, TW[2] + 1.8, .6, kc > 0 ? 'panic' : 'stand', kc > 0 ? 'shock' : 'happy', E.t);
        if (kf > .95) E.shake = .12; E.look(TW[0] + 3, 3.6, TW[2] + 13, TW[0] + 1.5, 3.2, TW[2], 50); },
      // Jacob. Come on, bro.
      (E, u, s) => { boxState(); S.hat.visible = false; S.boxL[0].inner.scale.y = .5; S.boxL[1].L.position.y = .35; S.boxL[1].L.rotation.z = -1.35; S.boxL.forEach((b, i) => { if (i > 1) b.L.rotation.z = -.025 * (i % 3); });
        const j = K.jacob(TW[0] + 2.2, TW[2] + 2, -.25, 'sit', 'tired', E.t, -.36); S.headBox.visible = true; j.head.updateMatrixWorld(true); const hp = j.head.localToWorld(new T.Vector3(0, .2, 0)); S.headBox.position.set(hp.x, hp.y + .18, hp.z); S.headBox.rotation.set(.15, .3, -.12);
        E.move([TW[0] + 3.3, 1.3, TW[2] + 5.2], [TW[0] + 3.1, 1.25, TW[2] + 4.8], [TW[0] + 2.1, 1, TW[2] + 1.9], [TW[0] + 2.1, 1.05, TW[2] + 1.9], ease(u), 44); }
    ],
    [ // 1 So he builds a grid of steel columns and beams, all bolted together.
      (E, u, s) => { const p = E.cl(u * 1.25, 0, 1) * NF; towerState({ floors: Math.ceil(p) }); S.F.forEach((F, i) => { const k = E.easeOut(E.cl(p - i, 0, 1)); F.scale.y = Math.max(.02, k); });
        S.crane.visible = true; S.trolley.position.x = 14 + Math.sin(E.t * .5) * 2; const hy = S.craneJY - 1 - (6 + 4 * Math.sin(E.t * .7)); S.hook.position.y = hy; stick(S.hookLine, new T.Vector3(0, S.craneJY - .4, 0), new T.Vector3(0, hy + .3, 0));
        K.jacob(TW[0] + 7, TW[2] + 7, -.6, 'stand', 'happy', E.t); E.move([TW[0] + 20, 8, TW[2] + 34], [TW[0] + 18, 10, TW[2] + 32], [TW[0] - 3, 18, TW[2] - 3], [TW[0] - 3, 20, TW[2] - 3], ease(u), 56); },
      // This is a steel frame.
      (E, u, s) => { towerState({}); S.crane.visible = true; S.hook.position.y = S.craneJY - 12; stick(S.hookLine, new T.Vector3(0, S.craneJY - .4, 0), new T.Vector3(0, S.craneJY - 11.7, 0)); S.trolley.position.x = 15;
        K.jacob(TW[0] + 2.7, TW[2] + 2.9, .7, 'wave', 'happy', E.t, 3 * H + .2); cam([7.6, 3 * H + 3.4, 4.6], [7.3, 3 * H + 3.3, 4.4], [3.2, 3 * H + 1.8, 3.2], [3.2, 3 * H + 1.8, 3.2], u, 48); },
      // Now it stands tall.
      (E, u, s) => { towerState({ skin: true, roof: true }); const k = E.easeOut(E.cl(u * 1.6, 0, 1)); S.skin.forEach((sk, i) => sk.forEach(g => g.visible = i < k * NF + .5));
        S.hat.visible = true; K.jacob(TW[0] + 5, TW[2] + 9, -.4, 'wave', 'happy', E.t); E.move([TW[0] + 9, 2, TW[2] + 22], [TW[0] + 8, 2.5, TW[2] + 20], [TW[0], 16, TW[2]], [TW[0], 17, TW[2]], ease(u), 62); }
    ],
    [ // 2 But up top, the wind makes the whole thing sway,
      (E, u, s) => { towerState({ skin: true, roof: true }); const A = Math.sin(E.t * 1.8) * 1.3 * E.cl(u * 2, .3, 1); sway(A); wind(1); E.look(TW[0] + 7, 10, TW[2] + 38, TW[0] + .5, 19, TW[2], 54); },
      // and Jacob gets seasick.
      (E, u, s) => { towerState({ skin: true, roof: true, rj: true }); const A = Math.sin(E.t * 1.8) * 1.3; sway(A); wind(1); S.rj.pose('stand', E.t); S.rj.face('pain', E.t); S.rj.head.rotation.z = Math.sin(E.t * 1.8) * .2; S.rj.spine.rotation.z = Math.sin(E.t * 1.8) * .1; S.rj.tint('cold', .6);
        S.roof.updateMatrixWorld(true); const p = S.roof.localToWorld(new T.Vector3(3.1, 1.6, 2.7)); E.look(p.x + 1.4, p.y + .5, p.z + 2.8, p.x, p.y - .1, p.z, 46); S.rj.tint('cold', .6); }
    ],
    [ // 3 So he hangs a giant heavy ball near the top that swings against the sway.
      (E, u, s) => { towerState({ skin: true, roof: true, tmd: true, cut: true }); const k = E.easeOut(E.cl(u * 1.5, 0, 1)); S.ball.position.y = -4.3 + (1 - k) * 2.6; S.ball.scale.setScalar(.2 + .8 * k); damp();
        const A = Math.sin(E.t * 1.8) * .9; sway(A); S.pend.rotation.z = Math.sin(E.t * 1.8) * .12 * k; damp(); S.F[8].updateMatrixWorld(true); const c = S.F[8].localToWorld(new T.Vector3(0, 2.8, 0)); E.look(c.x + .5, c.y + 1.2, c.z + 6.2, c.x, c.y, c.z, 56); },
      // This is a tuned mass damper.
      (E, u, s) => { towerState({ skin: true, roof: true, tmd: true, cut: true }); const A = Math.sin(E.t * 1.8) * .7; sway(A); S.pend.rotation.z = Math.sin(E.t * 1.8) * .14; damp();
        S.F[8].updateMatrixWorld(true); const c = S.F[8].localToWorld(new T.Vector3(0, 2.6, 0)); E.look(c.x + .4, c.y + .4, c.z + 5.4, c.x, c.y - .1, c.z, 54); },
      // Now the swaying calms down.
      (E, u, s) => { towerState({ skin: true, roof: true }); const A = Math.sin(E.t * 1.8) * .7 * Math.exp(-s * 1.6); sway(A); wind(.6); E.look(TW[0] - 9, 6, TW[2] + 36, TW[0], 19, TW[2], 54); }
    ],
    [ // 4 [dryly] But it takes him an hour to climb
      (E, u, s) => { towerState({ skin: true, roof: true, stairs: true }); S.hat.visible = true; const k = .25 + s * .05; const j = K.jacob(TW[0] - 5.0, TW[2] + E.lp(2.2, -1.8, k), Math.PI, 'walk', 'tired', E.t * .6, H * k / 2 + .05);
        E.move([TW[0] - 20, 2, TW[2] + 9], [TW[0] - 19.5, 2.6, TW[2] + 8.6], [TW[0] - 5, 13, TW[2]], [TW[0] - 5, 15, TW[2]], ease(u), 58); },
      // the stairs.
      (E, u, s) => { towerState({ skin: true, roof: true, stairs: true }); S.hat.visible = true; const y = 4 * H + .05; const j = K.jacob(TW[0] - 5.25, TW[2] + 2.6, 2.24, 'weak', 'tired', E.t, y);
        S.sweat.pts.visible = true; S.sweat.set(q => { const ph = (q[0] + E.t * .9) % 1, a = q[1] * 6.283; return [TW[0] - 5.25 + Math.cos(a) * .25, y + 1.95 - ph * .9, TW[2] + 2.6 + Math.sin(a) * .25]; });
        cam([-8.4, y + 2.2, 5.0], [-8.2, y + 2.1, 4.7], [-5.25, y + 1.3, 2.6], [-5.25, y + 1.3, 2.6], u, 46); }
    ],
    [ // 5 So he adds a box on steel ropes, balanced by a heavy weight on the other side.
      (E, u, s) => { towerState({ skin: true, roof: true, elev: true }); const k = E.easeOut(E.cl(u * 1.8, 0, 1)); S.shaft.scale.y = Math.max(.02, k); const on = u > .5; S.car.visible = S.cw.visible = on; S.ropes.forEach(r => r.visible = on);
        elev(E.lp(1, 6, E.cl(u * 2 - 1, 0, 1))); S.cj.pose('stand', E.t); S.cj.face('happy', E.t); E.move([TW[0] + 21, 7, TW[2] + 22], [TW[0] + 20, 8.5, TW[2] + 21], [TW[0] + 4, 14, TW[2]], [TW[0] + 4, 15, TW[2]], ease(u), 56); },
      // This is an elevator counterweight.
      (E, u, s) => { towerState({ skin: true, roof: true, elev: true }); const c = E.lp(12.5, 19, u); elev(c); S.cj.pose('stand', E.t); S.cj.face('happy', E.t);
        const cwy = HT - c - 1.2; E.look(TW[0] + EX + 2.6, cwy + 1.6, TW[2] + CW_Z + 1.9, TW[0] + EX, cwy + .8, TW[2] + CW_Z, 44); },
      // Now the motor has way less to lift.
      (E, u, s) => { towerState({ skin: true, roof: true, elev: true }); const c = E.lp(HT - 7, HT - 2.7, E.easeOut(u)); elev(c); S.cj.pose('wave', E.t); S.cj.face('happy', E.t);
        cam([EX + 3.2, HT + 3.2, 4.2], [EX + 3, HT + 3, 3.9], [EX, HT + 1.1, -.1], [EX, HT + 1.2, -.1], u, 52); }
    ],
    [ // 6 But then an earthquake hits,
      (E, u, s) => { const g = quake(W(6, 'earthquake') - .2); towerState({ skin: true, roof: true, elev: true, stairs: true, dx: g }); elev(10); sway(g * 2.2 + Math.sin(E.t * 6) * Math.abs(g) * 1.2);
        if (g) { K.dust(K.V(TW[0], .1, TW[2] + 4), 1, E.t); E.shake = .25; } K.jacob(TW[0] + 9, TW[2] + 10, -.5, g ? 'panic' : 'stand', g ? 'shock' : 'calm', E.t); E.look(TW[0] + 10, 7, TW[2] + 40, TW[0] + 1, 17.5, TW[2], 56); },
      // and the ground shakes the whole tower.
      (E, u, s) => { const g = quake(0); towerState({ skin: true, roof: true, elev: true, stairs: true, dx: g }); elev(10); sway(g * 2.2 + Math.sin(E.t * 6) * 1.1);
        K.dust(K.V(TW[0], .1, TW[2] + 4.5), 1, E.t); E.shake = .3; S.shard.pts.visible = true; S.shard.set(q => { const ph = (q[0] + E.t * .5) % 1; return [TW[0] + (q[1] - .5) * 9, 4 + q[2] * 20 - ph * ph * 22, TW[2] + 4.3 + q[3] * 2.5 * ph]; });
        K.jacob(TW[0] + 5.5, TW[2] + 9, -.4, 'panic', 'scared', E.t); E.look(TW[0] + 9, 2, TW[2] + 15, TW[0] + 1, 9, TW[2], 58); }
    ],
    [ // 7 So he sets the building on thick rubber pads, so the ground can shake underneath it.
      (E, u, s) => { const k = E.easeOut(E.cl(u * 1.8, 0, 1)); towerState({ skin: true, roof: true, elev: true, stairs: true, iso: true, lift: 1.165 * k }); elev(5);
        S.pads.forEach((p, i) => { const d = E.easeOut(E.cl(u * 2.2 - .3 - (i % 4) * .08, 0, 1)); p.g.scale.setScalar(Math.max(.01, d)); });
        E.move([TW[0] + 7.5, .9, TW[2] + 8.5], [TW[0] + 7, 1.0, TW[2] + 8], [TW[0] + 3, .9, TW[2] + 3], [TW[0] + 3, 1.0, TW[2] + 3], ease(u), 50); },
      // This is base isolation.
      (E, u, s) => { towerState({ skin: true, roof: true, elev: true, stairs: true, iso: true, lift: 1.165 }); elev(5); S.pads.forEach(p => p.g.scale.setScalar(1)); const g = quake(0) * 1.2; isoShake(g);
        E.look(TW[0] + 3.9 + 1.5, 1.05, TW[2] + 3.9 + 2.3, TW[0] + 3.9, .75, TW[2] + 3.9, 46); },
      // Now the tower barely moves.
      (E, u, s) => { towerState({ skin: true, roof: true, elev: true, stairs: true, iso: true, lift: 1.165 }); elev(5); S.pads.forEach(p => p.g.scale.setScalar(1)); const g = quake(0) * 1.2; isoShake(g); sway(g * .08);
        K.dust(K.V(TW[0], .1, TW[2] + 5), .8, E.t); E.shake = .06; E.look(TW[0] + 10, 6, TW[2] + 39, TW[0], 17.5, TW[2], 56); },
      // Your neighbor's pool, though... [chuckles]
      (E, u, s) => { const P = K.POOL; E.shake = .05; K.water.rotation.z = Math.sin(E.t * 5) * .1; K.water.rotation.x = Math.sin(E.t * 3.7) * .06; K.water.position.y = .32;
        K.splash([P[0] + 4.2 * Math.sign(Math.sin(E.t * 5)), .3, P[2] + 1], (s % 1.1) + .05, 1.1);
        S.float.visible = true; S.float.position.set(P[0] - Math.sin(E.t * 5) * 2.2, .45 + Math.abs(Math.sin(E.t * 5)) * .4, P[2] + .5); S.float.rotation.z = Math.sin(E.t * 5) * .3;
        S.nb.pose('sit', E.t); S.nb.face('shock', E.t); E.look(P[0] + 3, 2.4, P[2] + 6.8, P[0], .5, P[2], 50); }
    ],
    [ // 8 Great job, Jacob. You built a skyscraper.
      (E, u, s) => { towerState({ skin: true, roof: true, elev: true, stairs: true, iso: true, rj: true, lift: 1.165 }); elev(5); S.pads.forEach(p => p.g.scale.setScalar(1)); S.rj.tint('cold', 0); S.rj.pose('wave', E.t); S.rj.face('happy', E.t);
        const top = HT + 1.165; E.move([TW[0] + 4.6, top + 2.3, TW[2] + 6.8], [TW[0] + 16, top - 4, TW[2] + 44], [TW[0] + 3.1, top + 1.3, TW[2] + 2.7], [TW[0], 17, TW[2]], ease(u), 50); }
    ]
  ];
  function isoShake(g) { S.found.position.x = g; S.pads.forEach(p => { const n = p.L.length; p.L.forEach((l, k) => l.position.x = g * (1 - k / (n - 1))); }); }
  const cuts = [['Boom', 'The', 'Jacob'], ['This', 'Now'], ['and'], ['This', 'Now'], ['climb'], ['This', 'Now'], ['and'], ['This', 'Now', 'Your'], []];
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { K.reset(); [S.wind, S.sweat, S.shard].forEach(p => p.pts.visible = false); S.hat.visible = true; S.headBox.visible = false;
    S.ball.position.y = -4.3; S.ball.scale.setScalar(1); S.rj.tint('cold', 0); K.water.rotation.set(0, 0, 0); K.water.position.y = .27; return f(E_, u, s, d); }; }));
  return { setup, beats, cuts };
})();
