/* Shared model kit for What If videos.
   E.person(opts) builds a stylized, smooth, fully jointed character:
     const p = E.person({ skin, shirt, pants, shoes, hair, hairStyle: 'short'|'long'|'bald', jacket: 0xff6a00 (life jacket) | null,
                          suit: false (astronaut suit), scale: 1 })
     scene/group .add(p.root)   (the root sits at the feet; the character is about 1.8 units tall at scale 1)
     p.pose(name, t, amount)    name: 'stand' | 'walk' | 'run' | 'tread' | 'panic' | 'shiver' | 'weak' | 'float' |
                                'sit' | 'lie' | 'slump' | 'wave' | 'fall'   (t = seconds, for the cycle)
     p.face(name, t)            name: 'calm' | 'shock' | 'scared' | 'cold' | 'tired' | 'sleepy' | 'happy' | 'pain'
     p.tint(kind, k)            kind: 'cold' (pale blue) | 'hot' (red) | 'pale' | 'frost' (white hair/eyebrows); k 0..1
   Everything is deterministic from t, so it renders correctly frame by frame.                                   */
(function () {
  const T = THREE;
  const geoCache = {};
  const G = (k, f) => geoCache[k] || (geoCache[k] = f());
  const sph = (r, w, h) => G('s' + r + w + h, () => new T.SphereGeometry(r, w || 24, h || 18));
  function capsule(r, len, mat, parent, down) { // a smooth limb from the joint downward (down=true) or upward
    const g = new T.Group(); parent.add(g);
    const dir = down === false ? 1 : -1;
    const c = new T.Mesh(G('c' + r + len, () => new T.CylinderGeometry(r, r * .92, len, 20, 1, true)), mat); c.position.y = dir * len / 2; g.add(c);
    const a = new T.Mesh(sph(r, 20, 14), mat); g.add(a);
    const b = new T.Mesh(sph(r * .92, 20, 14), mat); b.position.y = dir * len; g.add(b);
    [c, a, b].forEach(m => { m.castShadow = true; m.receiveShadow = true; });
    return g;
  }
  function limb(prof, mat, parent, len) { // realistic tapered limb from the joint downward: prof = [[radius, 0..1 along], ...]
    const g = new T.Group(); parent.add(g); const pts = prof.map(q => new T.Vector2(q[0], -q[1] * len));
    const geo = new T.LatheGeometry(pts.reverse(), 24); const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m);
    const a = new T.Mesh(sph(prof[0][0], 16, 12), mat); a.castShadow = true; g.add(a); return g;
  }
  function M(color, o) { return new T.MeshStandardMaterial(Object.assign({ color, roughness: .62, metalness: .02 }, o || {})); }
  function mesh(geo, mat, parent, x, y, z, sx, sy, sz) {
    const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (sx != null) m.scale.set(sx, sy, sz);
    m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  }
  const lerp = (a, b, u) => a + (b - a) * u;

  let poreTex = null;
  function realSkin(c) {   // skin: soft red sheen (light scattering under the skin) and fine pores
    if (!poreTex) { poreTex = E.canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = 100 + Math.floor(E.rnd() * 60); x.fillStyle = `rgba(${v},${v},${v},.5)`; x.fillRect(E.rnd() * w, E.rnd() * h, 1.5, 1.5); } });
      poreTex.wrapS = poreTex.wrapT = T.RepeatWrapping; poreTex.repeat.set(6, 6); }
    return new T.MeshPhysicalMaterial({ color: c, roughness: .52, metalness: 0, bumpMap: poreTex, bumpScale: .0004, sheen: new T.Color(0x4a2418) });
  }
  E.person = function (o) {
    o = Object.assign({ skin: 0xe0a77d, shirt: 0x2f6fd6, pants: 0x2a3550, shoes: 0x2b2b2b, hair: 0x3b2416, hairStyle: 'short', jacket: null, suit: false, scale: 1 }, o || {});
    const skinM = (o.real && !o.xray) ? realSkin(o.skin) : M(o.skin, { roughness: .55 }), shirtM = M(o.suit ? 0xeef0f4 : o.shirt, { roughness: o.suit ? .5 : .75 }),
      pantsM = M(o.suit ? 0xe6e8ee : o.pants, { roughness: .8 }), shoeM = M(o.suit ? 0x8b93a3 : o.shoes, { roughness: .5 }),
      hairM = M(o.hair, { roughness: .85 }), whiteM = M(0xfbfbfb, { roughness: .25 }), irisM = M(0x3a2a1c, { roughness: .2 }),
      darkM = M(0x111111, { roughness: .3 }), lipM = M(0x9c4b44, { roughness: .5 }), browM = M(o.hair, { roughness: .9 });
    const baseSkin = new T.Color(o.skin), baseHair = new T.Color(o.hair);
    if (o.real && !o.xray) {   // realistic surfaces: skin with soft sheen and fine pores, cotton-knit t-shirt, denim jeans
      const knit = E.canvasTex(256, 256, (c, w, h) => { const b = new T.Color(o.shirt); c.fillStyle = '#' + b.getHexString(); c.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 2) { c.fillStyle = `rgba(0,0,0,${.05 + (y % 4 ? .03 : 0)})`; c.fillRect(0, y, w, 1); } for (let x = 0; x < w; x += 3) { c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(x, 0, 1, h); }
        for (let i = 0; i < 26; i++) { const x = E.rnd() * w; const g = c.createLinearGradient(x - 8, 0, x + 8, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.07)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 8, h * .55 + E.rnd() * h * .3, 16, h * .3); } });
      shirtM.map = knit; shirtM.bumpMap = knit; shirtM.bumpScale = .0006; shirtM.color.set(0xffffff); shirtM.roughness = .85; shirtM.needsUpdate = true;
      const den = E.canvasTex(256, 256, (c, w, h) => { const b = new T.Color(o.pants); c.fillStyle = '#' + b.getHexString(); c.fillRect(0, 0, w, h);
        for (let i = -h; i < w; i += 3) { c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); }
        for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${E.rnd() < .5 ? '255,255,255' : '0,0,0'},.05)`; c.fillRect(E.rnd() * w, E.rnd() * h, 2, 1); } });
      den.wrapS = den.wrapT = T.RepeatWrapping; den.repeat.set(3, 3); pantsM.map = den; pantsM.bumpMap = den; pantsM.bumpScale = .0008; pantsM.color.set(0xffffff); pantsM.roughness = .9; pantsM.needsUpdate = true;
    }
    if (o.xray) { const xm = new T.MeshStandardMaterial({ color: 0x7cc8ff, emissive: 0x1f5d99, emissiveIntensity: .6, transparent: true, opacity: .16, depthWrite: false, roughness: .3 });
      [skinM, shirtM, pantsM, shoeM, hairM, whiteM, irisM, darkM, lipM, browM].forEach(m => { m.copy(xm); }); }
    const seed = ((E._pid = (E._pid || 0) + 1) * .6180339) % 1;   // per-person phase so two people never blink or breathe in sync
    const root = new T.Group(); root.scale.setScalar(o.scale);
    const body = new T.Group(); root.add(body);              // moves for bobbing / falling
    const hips = new T.Group(); hips.position.y = .92; body.add(hips);
    if (o.real) { mesh(G('rpelvis', () => new T.SphereGeometry(.15, 28, 18)), pantsM, hips, 0, .0, 0, 1.0, .72, .68);
      mesh(G('belt', () => new T.TorusGeometry(.15, .016, 8, 40)), M(0x3b2a1c, { roughness: .5 }), hips, 0, .085, 0, 1, 1, .7).rotation.x = Math.PI / 2;
      mesh(G('buckle', () => new T.BoxGeometry(.04, .03, .01)), M(0xc0c4c8, { metalness: .8, roughness: .3 }), hips, 0, .085, .107);
      [-1, 1].forEach(s2 => mesh(G('pock', () => new T.BoxGeometry(.004, .08, .05)), M(new T.Color(o.pants).multiplyScalar(.75).getHex()), hips, s2 * .13, .03, .06).rotation.y = s2 * .5);
      [-1, 1].forEach(s2 => { const bp = mesh(G('bpock', () => new T.BoxGeometry(.07, .075, .006)), pantsM, hips, s2 * .065, -.01, -.1); bp.rotation.x = .25; bp.rotation.y = s2 * .25; });   // back pockets
      mesh(G('fly', () => new T.BoxGeometry(.004, .07, .004)), M(new T.Color(o.pants).multiplyScalar(.7).getHex()), hips, .012, .02, .104);
      [-.11, -.04, .04, .11].forEach(x => mesh(G('loop', () => new T.BoxGeometry(.012, .03, .006)), pantsM, hips, x, .085, Math.sign(x) * 0 + .098 - Math.abs(x) * .3)); }
    else mesh(G('pelvis', () => new T.SphereGeometry(.17, 24, 16)), pantsM, hips, 0, .02, 0, 1.08, .8, .78);
    const spine = new T.Group(); spine.position.y = .06; hips.add(spine);
    // torso: smooth lathe shape (narrow waist, broad chest)
    const torsoG = G('torso', () => { const pts = []; const prof = [[.0, .15], [.08, .17], [.2, .19], [.34, .215], [.44, .2], [.5, .14], [.53, .06], [.535, 0]];
      prof.forEach(p => pts.push(new T.Vector2(p[1], p[0]))); const g = new T.LatheGeometry(pts, 28); g.scale(1, 1, .72); return g; });
    if (o.real && !o.suit) { // athletic teen torso: narrow waist, flat front/back, sloped shoulders, a t-shirt with hem and ribbed collar
      const rt = G('rtorso', () => { const pts = []; [[.0, .142], [.06, .138], [.16, .14], [.26, .158], [.36, .17], [.43, .168], [.48, .14], [.52, .09], [.54, .05], [.545, 0]].forEach(q => pts.push(new T.Vector2(q[1], q[0])));
        const g = new T.LatheGeometry(pts, 32); g.scale(1.18, 1, .64); const p = g.attributes.position;
        for (let k = 0; k < p.count; k++) { const y = p.getY(k), z = p.getZ(k); if (z > 0 && y > .22 && y < .46) p.setZ(k, z * (1 + .1 * Math.sin((y - .22) / .24 * Math.PI))); } // chest
        g.computeVertexNormals(); return g; });
      mesh(rt, shirtM, spine, 0, 0, 0);
      mesh(G('hem', () => new T.TorusGeometry(.162, .01, 6, 40)), shirtM, spine, 0, .01, 0, 1.03, 1, .66).rotation.x = Math.PI / 2;
      mesh(G('rcollar', () => new T.TorusGeometry(.062, .012, 8, 28)), M(new T.Color(o.shirt).multiplyScalar(.82).getHex(), { roughness: .8 }), spine, 0, .535, .008, 1, 1, .85).rotation.x = Math.PI / 2 - .15;
    } else mesh(torsoG, shirtM, spine, 0, 0, 0);
    if (!o.suit && !o.real) mesh(G('collar', () => new T.TorusGeometry(.085, .025, 10, 24)), shirtM, spine, 0, .5, 0).rotation.x = Math.PI / 2;
    if (o.jacket) { // life vest: a padded shell over the chest, a front zip and two straps
      const jm = M(o.jacket, { roughness: .45 }), sm = M(0x1d1d1d, { roughness: .6 });
      const vestG = G('vest', () => { const pts = []; [[.1, .205], [.2, .225], [.3, .245], [.4, .235], [.47, .19], [.5, .13]].forEach(p => pts.push(new T.Vector2(p[1], p[0]))); const g = new T.LatheGeometry(pts, 28); g.scale(1, 1, .8); return g; });
      mesh(vestG, jm, spine, 0, 0, 0);
      mesh(G('zip', () => new T.BoxGeometry(.012, .36, .01)), sm, spine, 0, .3, .197);
      [.17, .27].forEach(y => mesh(G('strap', () => new T.TorusGeometry(1, .06, 8, 40)), sm, spine, 0, y, 0, .205, .205, .2 * .8 / .205 * .205).rotation.x = Math.PI / 2);
      mesh(G('vcol', () => new T.TorusGeometry(.11, .04, 10, 24)), jm, spine, 0, .5, -.01).rotation.x = Math.PI / 2;
    }
    if (o.hood) { // hoodie: hood resting behind the neck + white drawstrings
      mesh(G('hood', () => new T.TorusGeometry(.13, .055, 12, 28, Math.PI * 1.3)), shirtM, spine, 0, .52, -.04, 1, 1, 1.1).rotation.set(Math.PI / 2, 0, Math.PI * .85);
      [-1, 1].forEach(s => mesh(G('str', () => new T.CylinderGeometry(.007, .007, .16, 6)), M(0xf4f4f4), spine, s * .045, .42, .175));
      mesh(G('pocket', () => new T.BoxGeometry(.22, .09, .02)), shirtM, spine, 0, .14, .19);
    }
    if (o.suit) { // backpack + chest panel for a space suit
      mesh(G('pack', () => new T.BoxGeometry(.34, .4, .16)), M(0xd8dbe2), spine, 0, .3, -.2).geometry;
      mesh(G('panel', () => new T.BoxGeometry(.16, .1, .03)), M(0x8b93a3), spine, 0, .32, .15);
      [[-.04, 0xe74c3c], [.04, 0x3fa9f5]].forEach(q => mesh(G('btn', () => new T.SphereGeometry(.015, 8, 6)), M(q[1], { emissive: q[1], emissiveIntensity: .6 }), spine, q[0], .32, .17));
    }
    // neck + head
    const neck = new T.Group(); neck.position.y = .53; spine.add(neck);
    if (o.real) { const nk = capsule(.05, .095, skinM, neck, false); nk.position.y = -.025; } else capsule(.055, .07, skinM, neck, false);
    const head = new T.Group(); head.position.y = .2 + ((o.head || 1) - 1) * .1; head.scale.setScalar(o.head || 1); neck.add(head);
    if (!o.real) {
    mesh(sph(.15, 32, 24), skinM, head, 0, 0, 0, .95, 1.08, 1);
    mesh(sph(.12, 24, 16), skinM, head, 0, -.07, .025, .9, .75, .95); // jaw / cheeks
    [-1, 1].forEach(s => mesh(sph(.035, 12, 10), skinM, head, s * .143, .0, -.005, .55, 1, .8)); // ears
    mesh(sph(.02, 14, 10), skinM, head, 0, -.018, .147, 1, .95, 1.1); // nose
    }
    const eyes = [], lids = [], brows = [];
    let mouth, smile, ohm; const hairG = new T.Group(); head.add(hairG);
    if (!o.real) {
    [-1, 1].forEach(s => {
      const e = new T.Group(); e.position.set(s * .055, .03, .118); e.scale.setScalar(o.eyes || 1); head.add(e);
      mesh(sph(.032, 18, 14), whiteM, e, 0, 0, 0, 1, 1, .7);
      const iris = mesh(sph(.017, 14, 10), irisM, e, 0, 0, .019, 1, 1, .5);
      mesh(sph(.006, 8, 6), whiteM, iris, .005, .006, .012);
      const lid = new T.Group(); e.add(lid);
      mesh(G('lid', () => new T.SphereGeometry(.035, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)), skinM, lid, 0, 0, 0, 1, 1, .75);
      lids.push(lid); eyes.push(iris);
      const b = mesh(G('brow', () => new T.CylinderGeometry(.009, .009, .055, 8)), browM, head, s * .057, .082, .13);
      b.rotation.z = Math.PI / 2; brows.push(b);
    });
    mouth = new T.Group(); mouth.position.set(0, -.07, .128); head.add(mouth);
    smile = mesh(G('smile', () => new T.TorusGeometry(.032, .009, 8, 20, Math.PI)), lipM, mouth, 0, .012, 0); smile.rotation.z = Math.PI;
    ohm = mesh(sph(.022, 14, 10), darkM, mouth, 0, 0, -.004, 1, 1.25, .5); ohm.visible = false;
    // hair
    if (o.hairStyle !== 'bald' && !o.suit) {
      mesh(G('hcap', () => new T.SphereGeometry(.16, 28, 18, 0, Math.PI * 2, 0, Math.PI * .4)), hairM, hairG, 0, .03, -.01, .98, 1.05, 1.04).rotation.x = -.38;
      mesh(sph(.15, 24, 16), hairM, hairG, 0, .02, -.045, .98, 1.02, .82); // back of the head
      mesh(sph(.05, 14, 10), hairM, hairG, -.05, .125, .1, 1.3, .42, .6).rotation.z = .35; // fringe
      mesh(sph(.05, 14, 10), hairM, hairG, .045, .13, .1, 1.2, .38, .6).rotation.z = -.3;
      if (o.hairStyle === 'long') mesh(sph(.15, 20, 14), hairM, hairG, 0, -.1, -.07, 1.02, 1.3, .7);
    }

    } else { // realistic head: one sculpted mesh (skull, brow ridge, eye sockets, cheekbones, nose, lips, chin, jaw) with painted skin tones,
             // layered eyes (textured iris, pupil, wet catchlight, lids, lashes), hair-strand brows, detailed ears and textured hair locks
      const lashM = M(0x1a120c, { roughness: .6 }), skinD = M(new T.Color(o.skin).multiplyScalar(.85).getHex(), { roughness: .6 }), noOl = m => { m.userData.noOutline = true; return m; };
      const lipC = new T.Color(o.skin).lerp(new T.Color(0xb4544c), .5), skC = new T.Color(o.skin);
      // bumps: [cx, cy, cz, rx, ry, amount]  (displacement along the surface normal, metres)
      const BUMPS = [
        [0, .016, .148, .011, .012, .003], [0, -.002, .15, .011, .012, .008], [0, -.019, .151, .012, .012, .0145], [0, -.033, .15, .012, .009, .02],   // nose bridge to tip
        [.015, -.036, .143, .009, .007, .008], [-.015, -.036, .143, .009, .007, .008],                                                            // nostril wings
        [.046, .026, .142, .021, .016, -.011], [-.046, .026, .142, .021, .016, -.011],                                                            // eye sockets
        [.046, .052, .146, .02, .008, .0045], [-.046, .052, .146, .02, .008, .0045], [0, .042, .15, .012, .01, .002],                              // brow ridge, glabella
        [.07, -.008, .126, .024, .018, .0075], [-.07, -.008, .126, .024, .018, .0075], [.055, -.05, .13, .024, .022, .004], [-.055, -.05, .13, .024, .022, .004], // cheekbones, cheeks
        [.031, -.05, .146, .006, .016, -.002], [-.031, -.05, .146, .006, .016, -.002],                                                             // smile lines
        [0, -.061, .147, .022, .006, .0055], [0, -.077, .145, .019, .007, .0065], [0, -.069, .149, .023, .0024, -.0032], [0, -.05, .15, .0045, .008, -.0016], // lips, mouth line, philtrum
        [0, -.106, .128, .022, .016, .008], [.085, -.085, .02, .025, .025, .006], [-.085, -.085, .02, .025, .025, .006],                          // chin, jaw angles
        [.12, .05, .04, .03, .03, -.004], [-.12, .05, .04, .03, .03, -.004], [0, .09, -.11, .08, .06, .006] ];                                      // temples, back of skull
      const hg = G('rhead2', () => { const g = new T.SphereGeometry(.15, 112, 84), p = g.attributes.position, v = new T.Vector3(), n = new T.Vector3(), col = [];
        for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const yn = v.y / .15, low = E.ss(.1, -.9, yn);
          let sx = .86 * (1 - .3 * low), sz = 1 - .08 * low; if (v.z > 0) sz *= 1 + .06 * E.ss(-.2, -.75, yn);
          v.set(v.x * sx, v.y * (v.y < 0 ? 1.12 : 1.0), v.z * sz); n.copy(v).normalize();
          let d = 0; const w = (cx, cy, cz, rx, ry) => Math.exp(-((v.x - cx) ** 2) / (rx * rx) - ((v.y - cy) ** 2) / (ry * ry) - ((v.z - cz) ** 2) / (rx * rx));
          BUMPS.forEach(b => { d += b[5] * w(b[0], b[1], b[2], b[3], b[4]); }); v.addScaledVector(n, d); p.setXYZ(k, v.x, v.y, v.z);
          // painted tones (multipliers on the skin colour): lips, warm cheeks and nose tip, slightly darker sockets and under the nose
          const lipW = Math.min(1, w(0, -.061, .147, .02, .0065) * 1.2 + w(0, -.077, .145, .018, .0075) * 1.2), chk = w(.06, -.03, .13, .025, .022) + w(-.06, -.03, .13, .025, .022), tip = w(0, -.033, .152, .01, .01);
          const sock = w(.046, .02, .142, .02, .02) + w(-.046, .02, .142, .02, .02), un = w(0, -.046, .148, .012, .005);
          const c = new T.Color(1, 1, 1); c.lerp(new T.Color(lipC.r / skC.r, lipC.g / skC.g, lipC.b / skC.b), lipW * .9);
          c.multiply(new T.Color(1 + .07 * (chk + tip), 1 - .03 * (chk + tip), 1 - .03 * (chk + tip))).multiplyScalar(1 - .1 * sock - .1 * un - .05 * low * (v.z < 0 ? 0 : 1) * 0);
          col.push(c.r, c.g, c.b); }
        g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; });
      const headM = skinM.clone(); headM.vertexColors = true; headM.color = skinM.color; mesh(hg, headM, head, 0, .01, 0);
      // ears: rim (helix), bowl (concha), tragus and lobe
      [-1, 1].forEach(s => { const ear = new T.Group(); ear.position.set(s * .124, -.006, -.012); ear.rotation.y = s * .32; head.add(ear);
        mesh(sph(.03, 20, 16), skinM, ear, 0, .002, 0, .3, 1, .66); noOl(mesh(G('helix', () => new T.TorusGeometry(.021, .0042, 8, 24, Math.PI * 1.5)), skinM, ear, s * .006, .004, 0, 1, 1.3, 1)).rotation.set(0, Math.PI / 2, -Math.PI * .25);
        noOl(mesh(sph(.012, 14, 10), skinD, ear, s * .007, -.002, .002, .25, 1.1, .8)); noOl(mesh(sph(.008, 10, 8), skinM, ear, s * .003, -.027, .004, .7, 1, .8)); noOl(mesh(sph(.005, 8, 6), skinM, ear, s * .004, -.006, .014)); });
      [-1, 1].forEach(s => noOl(mesh(sph(.0034, 8, 6), M(0x3a2018), head, s * .0072, -.0455, .1515, 1.6, .55, 1)));                                    // nostrils
      // eyes: eyeball, textured iris disc + pupil, wet catchlight, upper lid with lashes, lower lid, crease
      const irisTex = E.canvasTex(128, 128, (c, w, h) => { const cx = w / 2, base = new T.Color(o.iris || 0x5a3a1e);
        const g2 = c.createRadialGradient(cx, cx, 4, cx, cx, cx); g2.addColorStop(0, '#000'); g2.addColorStop(.28, '#' + base.clone().multiplyScalar(.6).getHexString()); g2.addColorStop(.55, '#' + base.clone().multiplyScalar(1.25).getHexString());
        g2.addColorStop(.86, '#' + base.getHexString()); g2.addColorStop(.94, '#1a120c'); g2.addColorStop(1, '#1a120c'); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = g2; c.beginPath(); c.arc(cx, cx, cx, 0, 7); c.fill();
        for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, r0 = cx * (.3 + E.rnd() * .1), r1 = cx * (.75 + E.rnd() * .12); c.strokeStyle = `rgba(${E.rnd() < .5 ? '255,220,170' : '40,25,10'},${.15 + E.rnd() * .2})`; c.lineWidth = 1; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cx + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cx + Math.sin(a) * r1); c.stroke(); }
        c.fillStyle = '#050505'; c.beginPath(); c.arc(cx, cx, cx * .3, 0, 7); c.fill(); });
      const irisM2 = new T.MeshStandardMaterial({ map: irisTex, roughness: .3, transparent: true, alphaTest: .5 }); irisM2.map.needsUpdate = true;
      const eyeWM = M(0xf4efe8, { roughness: .15 }), wetM = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .8, roughness: .1 });
      [-1, 1].forEach(s => {
        const e = new T.Group(); e.position.set(s * .046, .024, .128); head.add(e);
        noOl(mesh(sph(.02, 28, 20), eyeWM, e, 0, 0, 0, 1.15, .82, .8));
        const iris = new T.Group(); iris.position.z = .0158; iris.userData.z0 = .0158; e.add(iris);
        const ic = noOl(mesh(G('irisdisc', () => new T.CircleGeometry(.0105, 32)), irisM2, iris, 0, 0, 0)); ic.castShadow = false;
        noOl(mesh(sph(.0022, 8, 6), wetM, e, .004, .0045, .0162)).castShadow = false;                                                                // catchlight (stays put as the eye moves)
        const lid = new T.Group(); e.add(lid);
        noOl(mesh(G('rlid', () => new T.SphereGeometry(.0215, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2)), skinM, lid, 0, 0, 0, 1.15, .82, .82));
        const lash = noOl(mesh(G('lash2', () => new T.TorusGeometry(.0215, .0024, 4, 24, Math.PI)), lashM, lid, 0, 0, .001, 1.17, .84, 1.15)); lash.rotation.x = Math.PI / 2 + .25;
        noOl(mesh(G('crease', () => new T.TorusGeometry(.024, .0016, 4, 20, Math.PI)), skinD, e, 0, .007, .004, 1.1, .7, 1)).rotation.x = Math.PI / 2 - .2;
        noOl(mesh(G('rlow', () => new T.SphereGeometry(.0215, 24, 8, 0, Math.PI * 2, Math.PI * .68, Math.PI * .32)), skinM, e, 0, 0, .0005, 1.15, .82, .82));
        lids.push(lid); eyes.push(iris);
        // brow: a row of short hair tufts, thicker at the inner end
        const b = new T.Group(); b.position.set(s * .047, .055, .141); b.scale.x = s; head.add(b);
        for (let i = 0; i < 9; i++) { const k = i / 8, x = -.022 + k * .048, y = .006 * Math.sin(k * Math.PI) - .004 * k, tf = noOl(mesh(sph(.0045, 8, 6), browM, b, x, y, -.004 * k, 1.5, .75 - .3 * k, .6)); tf.rotation.z = -.4 + k * .5; }
        brows.push(b);
      });
      // mouth (expressions): smile line and open mouth, sitting on the sculpted lips
      mouth = new T.Group(); mouth.position.set(0, -.075, .149); head.add(mouth);
      smile = noOl(mesh(G('rsmile', () => new T.TorusGeometry(.024, .0018, 6, 20, Math.PI)), M(0x5a2a26), mouth, 0, .012, .0)); smile.rotation.z = Math.PI;
      ohm = noOl(mesh(sph(.015, 14, 10), M(0x3a1512, { roughness: .8 }), mouth, 0, -.003, .001, 1.05, 1.15, .28)); ohm.visible = false;
      noOl(mesh(sph(.012, 12, 8), M(0xf2ede4), mouth, 0, .005, .0005, 1.2, .35, .3)).visible = false;
      if (o.hairStyle !== 'bald' && !o.suit) {
        // hair: strand-textured cap and short sides, then textured locks swept forward and to one side (side part), darker at the roots
        const hc = new T.Color(o.hair), strand = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#' + hc.getHexString(); c.fillRect(0, 0, w, h);
          for (let i = 0; i < 1400; i++) { const x = E.rnd() * w, y = E.rnd() * h, l = 10 + E.rnd() * 30, lt = E.rnd() < .5; c.strokeStyle = lt ? `rgba(255,220,170,${.06 + E.rnd() * .1})` : `rgba(0,0,0,${.12 + E.rnd() * .18})`;
            c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 3, y + l / 2, x + 1, y + l); c.stroke(); } });
        strand.wrapS = strand.wrapT = T.RepeatWrapping; strand.repeat.set(3, 2);
        const hM = new T.MeshStandardMaterial({ map: strand, bumpMap: strand, bumpScale: .0015, roughness: .7, color: 0xffffff }), hD = new T.MeshStandardMaterial({ map: strand, color: 0xb0a8a0, roughness: .8 });
        mesh(G('rcap', () => new T.SphereGeometry(.153, 40, 24, 0, Math.PI * 2, 0, Math.PI * .42)), hM, hairG, 0, .03, -.006, .9, 1.05, 1.03).rotation.x = -.22;
        mesh(G('rback', () => new T.SphereGeometry(.15, 36, 24, 0, Math.PI * 2, Math.PI * .2, Math.PI * .45)), hD, hairG, 0, .02, -.04, .9, 1.0, .82).rotation.x = .35;   // short back/sides
        [-1, 1].forEach(s => mesh(G('rside', () => new T.SphereGeometry(.15, 24, 16, -Math.PI * .25, Math.PI * .5, Math.PI * .22, Math.PI * .3)), hD, hairG, 0, .012, -.012, .9, 1.0, .92).rotation.y = s * Math.PI / 2);
        const lock = G('lock', () => { const g = new T.SphereGeometry(.03, 12, 10); g.scale(.55, .3, 1.6); return g; });
        for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2 * 1.618 % (Math.PI * 2), rr = .02 + (i % 7) * .011, x = Math.cos(a) * rr * .95 + .012, z = Math.sin(a) * rr - .015;
          const y = .178 - (x * x + z * z) * 3.2, c = noOl(mesh(lock, i % 5 ? hM : hD, hairG, x, y, z)); c.rotation.set(-.15 - z * 4, -.4 + x * 2, x * 3); c.scale.set(.9 + (i % 4) * .08, .7, .9 + (i % 4) * .08); }
        for (let i = 0; i < 11; i++) { const x = -.07 + i * .014, c = noOl(mesh(lock, i % 3 ? hM : hD, hairG, x, .118 - Math.abs(x + .01) * .32, .094 - Math.abs(x) * .3)); c.rotation.set(.5, -.45, .25 + x * 2); c.scale.set(1, 1, .8); } // fringe swept to the side
        [-1, 1].forEach(s => noOl(mesh(G('sburn2', () => new T.BoxGeometry(.005, .022, .012)), hD, hairG, s * .121, .004, .028)));
        if (o.hairStyle === 'long') mesh(sph(.15, 20, 14), hM, hairG, 0, -.1, -.07, .95, 1.3, .7);
      }
    }
    let helmet = null;
    if (o.suit) {
      helmet = mesh(sph(.24, 32, 24), M(0xeef0f4, { roughness: .4 }), head, 0, .02, 0);
      mesh(G('visor', () => new T.SphereGeometry(.2, 28, 20, -Math.PI * .38, Math.PI * .76, Math.PI * .3, Math.PI * .4)), M(0xd4a640, { metalness: .9, roughness: .15, emissive: 0x2a1a00 }), head, 0, .02, .045);
    }
    // arms
    function arm(s) {
      const sh = new T.Group(); sh.position.set(s * .225, .44, 0); spine.add(sh);
      if (o.real) sh.position.set(s * .2, .455, 0);
      mesh(sph(o.real ? .058 : .085, 16, 12), shirtM, sh, 0, 0, 0);
      const up = o.real && !o.suit ? limb([[.05, 0], [.047, .35], [.043, .7], [.036, 1]], skinM, sh, .27) : capsule(o.real ? .052 : .068, .27, shirtM, sh);
      if (o.real && !o.suit) { mesh(G('sleeve', () => new T.CylinderGeometry(.058, .062, .14, 20, 1, true)), shirtM, sh, 0, -.06, 0).material.side = T.DoubleSide; mesh(G('cuff', () => new T.TorusGeometry(.061, .007, 6, 24)), shirtM, sh, 0, -.13, 0).rotation.x = Math.PI / 2; }
      const el = new T.Group(); el.position.y = -.27; up.add(el);
      const fo = o.real && !o.suit ? limb([[.036, 0], [.04, .25], [.034, .7], [.026, 1]], skinM, el, .25) : capsule(o.suit ? .062 : .055, .25, o.suit ? shirtM : skinM, el);
      const wr = new T.Group(); wr.position.y = -.25; fo.add(wr);
      const hand = mesh(sph(.055, 16, 12), o.suit ? M(0xd8dbe2) : skinM, wr, 0, -.045, 0, .8, 1.05, .55);
      mesh(sph(.022, 10, 8), o.suit ? M(0xd8dbe2) : skinM, wr, s * -.04, -.03, .02, .8, 1.4, .8); // thumb
      if (o.real && !o.suit) {   // a real hand: palm, four jointed fingers in a relaxed curl, knuckles, a two-joint thumb and fingernails
        hand.visible = false; wr.children.forEach(ch => { if (ch !== hand && ch.isMesh) ch.visible = false; });
        const palm = mesh(G('palm2', () => { const g = new T.RoundedBoxGeometry(.024, .074, .066, 4, .011); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setZ(k, p.getZ(k) * (1 - .12 * E.cl((y + .037) / .074, 0, 1))); } g.computeVertexNormals(); return g; }), skinM, wr, 0, -.046, .004);
        const nailM = M(0xe8b9a8, { roughness: .3 });
        [[.026, .041, .028, .022], [.009, .045, .03, .024], [-.009, .043, .028, .022], [-.026, .034, .022, .019]].forEach((f, i) => {   // index..little: z, lengths
          const base = new T.Group(); base.position.set(0, -.086, f[0] - .002 + .004); wr.add(base); base.rotation.z = -s * .1; base.rotation.x = (i - 1.5) * -.05;
          const r0 = i === 3 ? .0068 : .0078; let par = base; [f[1], f[2], f[3]].forEach((L, j) => { const seg = capsule(r0 * (1 - j * .12), L * .72, skinM, par); if (j) seg.rotation.z = -s * (.16 + j * .08); par = new T.Group(); par.position.y = -L * .72; seg.add(par);
            if (j === 2) mesh(G('nail', () => new T.SphereGeometry(.005, 8, 6)), nailM, seg, -s * .004, -L * .55, 0, .5, 1.3, 1.1); });
          mesh(sph(.0085, 10, 8), skinM, wr, s * -.002, -.084, f[0] - .002 + .004, 1, .8, 1); });                                                                   // knuckle
        const th = new T.Group(); th.position.set(-s * .009, -.03, .034); th.rotation.set(-.55, 0, -s * .45); wr.add(th);
        const t1 = capsule(.0092, .03, skinM, th), tj = new T.Group(); tj.position.y = -.03; t1.add(tj); tj.rotation.z = -s * .35; const t2 = capsule(.0082, .024, skinM, tj);
        mesh(G('nail', () => new T.SphereGeometry(.005, 8, 6)), nailM, t2, -s * .004, -.018, 0, .5, 1.3, 1.1);
        wr.traverse(m => { m.userData.noOutline = true; });   // fingers are too fine for the cartoon outline
      }
      return { sh, el, wr, up, fo, hand };
    }
    function leg(s) {
      const hp = new T.Group(); hp.position.set(s * .1, -.02, 0); hips.add(hp);
      const th = o.real ? limb([[.078, 0], [.072, .3], [.058, .8], [.048, 1]], pantsM, hp, .42) : capsule(.08, .42, pantsM, hp);
      const kn = new T.Group(); kn.position.y = -.42; th.add(kn);
      const sh = o.real ? limb([[.048, 0], [.052, .3], [.042, .75], [.04, 1]], pantsM, kn, .4) : capsule(.065, .4, pantsM, kn);
      const an = new T.Group(); an.position.y = -.4; sh.add(an);
      if (o.real) { // sneaker: rubber sole, shaped upper, toe cap, laces, heel tab; jeans hem
        const seamM = M(new T.Color(o.pants).multiplyScalar(.7).getHex(), { roughness: .9 }); mesh(G('seam', () => new T.BoxGeometry(.004, .4, .006)), seamM, th, s * .074, -.2, 0); mesh(G('seam2', () => new T.BoxGeometry(.004, .38, .006)), seamM, sh, s * .049, -.19, 0);
        mesh(G('jhem', () => new T.TorusGeometry(.043, .008, 6, 20)), pantsM, an, 0, .02, 0).rotation.x = Math.PI / 2;
        mesh(G('sole', () => new T.RoundedBoxGeometry(.095, .028, .27, 3, .012)), M(0xf4f4f0, { roughness: .6 }), an, 0, -.068, .055);
        mesh(G('upper', () => new T.SphereGeometry(.06, 20, 14)), shoeM, an, 0, -.035, .055, .82, .62, 2.05);
        mesh(G('toe', () => new T.SphereGeometry(.04, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2)), M(0xe6e6e2, { roughness: .5 }), an, 0, -.054, .15, 1.1, .7, 1.1).rotation.x = Math.PI / 2;
        for (let k = 0; k < 4; k++) mesh(G('lace', () => new T.BoxGeometry(.04, .005, .008)), M(0xdedede), an, 0, -.004 - k * .004, .04 + k * .02).rotation.x = -.5;
        mesh(G('swoosh', () => new T.BoxGeometry(.003, .012, .08)), M(new T.Color(o.shirt).getHex()), an, s * .049, -.045, .05);
      } else mesh(G('shoe', () => new T.SphereGeometry(.075, 18, 12)), shoeM, an, 0, -.04, .05, .95, .65, 1.75);
      return { hp, kn, an };
    }
    const L = { aL: arm(-1), aR: arm(1), lL: leg(-1), lR: leg(1) };
    const joints = () => [L.aL.sh, L.aL.el, L.aL.wr, L.aR.sh, L.aR.el, L.aR.wr, L.lL.hp, L.lL.kn, L.lL.an, L.lR.hp, L.lR.kn, L.lR.an, spine, neck, head, body, hips];
    const P = {
      root, body, hips, spine, neck, head, ...L, helmet,
      pose(name, t, k) {
        k = k == null ? 1 : k; t = t || 0;
        const Sb = Math.sin, a = L.aL, b = L.aR, l = L.lL, r = L.lR;
        // reset
        [a, b].forEach(x => { x.sh.rotation.set(0, 0, 0); x.el.rotation.set(0, 0, 0); x.wr.rotation.set(0, 0, 0); });
        [l, r].forEach(x => { x.hp.rotation.set(0, 0, 0); x.kn.rotation.set(0, 0, 0); x.an.rotation.set(0, 0, 0); });
        spine.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); hips.rotation.set(0, 0, 0);
        // breathing: ~15 breaths a minute, chest rises and the shoulders lift a touch on the in-breath
        const bph = t * 1.65 + seed * 3, br = Sb(bph) * .5 + .5; spine.rotation.x = -.012 * br; neck.rotation.x = .01 * br;
        a.sh.rotation.z = -.1 - .015 * br; b.sh.rotation.z = .1 + .015 * br; a.el.rotation.x = -.18; b.el.rotation.x = -.18; a.sh.rotation.x = b.sh.rotation.x = .04;
        a.wr.rotation.x = b.wr.rotation.x = -.08;
        if (name === 'walk' || name === 'run') {   // a real gait cycle: hip flexion, knee bend in swing, ankle roll, pelvis twist and bob, counter-swinging arms
          const run = name === 'run', f = run ? 9.5 : 5.6, A = run ? .78 : .42, ph = t * f, w = Sb(ph), c = Math.cos(ph);
          l.hp.rotation.x = -w * A; r.hp.rotation.x = w * A;
          l.kn.rotation.x = .06 + Math.max(0, Sb(ph + 1.1)) * A * (run ? 2.0 : 1.55); r.kn.rotation.x = .06 + Math.max(0, -Sb(ph + 1.1)) * A * (run ? 2.0 : 1.55);
          l.an.rotation.x = -.15 * Math.max(0, -c) + .2 * Math.max(0, Sb(ph + 2)); r.an.rotation.x = -.15 * Math.max(0, c) + .2 * Math.max(0, -Sb(ph + 2));
          hips.rotation.y = w * (run ? .12 : .09); hips.rotation.z = c * .035; spine.rotation.y = -w * (run ? .16 : .12);
          a.sh.rotation.x = w * A * .75; b.sh.rotation.x = -w * A * .75;
          a.el.rotation.x = -(run ? 1.45 : .25) - Math.max(0, -w) * (run ? .2 : .35); b.el.rotation.x = -(run ? 1.45 : .25) - Math.max(0, w) * (run ? .2 : .35);
          body.position.y = -Math.abs(c) * (run ? .045 : .022) + (run ? .02 : .0); spine.rotation.x = run ? .2 : .04; head.rotation.x = run ? -.12 : -.02; head.rotation.y = w * .06;
        } else if (name === 'tread') { // treading water: sculling arms (figure-eight) and alternating leg kicks, synced bob
          const f = 2.1, w = Sb(t * f), w2 = Sb(t * f * 2 + .6), q = k;
          a.sh.rotation.set(-.45 + w2 * .12 * q, w * .45 * q, -1.05 + w * .22 * q); b.sh.rotation.set(-.45 - w2 * .12 * q, -w * .45 * q, 1.05 - w * .22 * q);
          a.el.rotation.set(-.55 - w * .2 * q, 0, 0); b.el.rotation.set(-.55 + w * .2 * q, 0, 0); a.wr.rotation.z = w * .3 * q; b.wr.rotation.z = -w * .3 * q;
          l.hp.rotation.set(-.35 + w * .35 * q, 0, -.12); r.hp.rotation.set(-.35 - w * .35 * q, 0, .12); l.kn.rotation.x = .75 + Sb(t * f + 1.2) * .35 * q; r.kn.rotation.x = .75 - Sb(t * f + 1.2) * .35 * q;
          body.position.y = Sb(t * f * 2) * .025 * q; spine.rotation.x = .08 + Sb(t * f * 2 + 1) * .03 * q; head.rotation.x = -.12; head.rotation.y = Sb(t * .4) * .25;
        } else if (name === 'panic') {   // flailing driven by layered noise (organic, never a clean sine), shoulders hunched, knees bent
          const N = (f, o2) => E.noise.noise(t * f, seed * 50 + o2), n1 = N(2.6, 1), n2 = N(2.9, 2), n3 = N(3.3, 3), n4 = N(2.2, 4);
          a.sh.rotation.set(-1.9 + n1 * .7, n3 * .3, -.55 + n2 * .35); b.sh.rotation.set(-1.9 + n2 * .7, -n4 * .3, .55 + n1 * .35);
          a.el.rotation.x = -.7 + n3 * .45; b.el.rotation.x = -.7 + n4 * .45; a.wr.rotation.x = n2 * .5; b.wr.rotation.x = n1 * .5;
          l.hp.rotation.x = -.35 + n4 * .45; r.hp.rotation.x = -.35 - n4 * .45; l.kn.rotation.x = .75 + n1 * .25; r.kn.rotation.x = .75 - n1 * .25;
          spine.rotation.x = -.08 + n2 * .06; spine.rotation.z = n3 * .06; head.rotation.x = -.22 + n1 * .08; body.position.y = -.06 + Math.abs(N(4, 5)) * .05;
        } else if (name === 'shiver' || name === 'weak') {
          const sh = name === 'shiver' ? (Sb(t * 61) * .012 + Sb(t * 43 + 1) * .008) * k : 0;
          a.sh.rotation.set(-.9, .4, -.25); b.sh.rotation.set(-.9, -.4, .25); a.el.rotation.set(-1.7, 0, 0); b.el.rotation.set(-1.7, 0, 0); // hugging the chest
          spine.rotation.x = .18 + sh; spine.rotation.z = sh; head.rotation.x = .2 + sh * 2; neck.rotation.z = sh;
          l.hp.rotation.x = r.hp.rotation.x = -.2; l.kn.rotation.x = r.kn.rotation.x = .35;
          if (name === 'weak') { head.rotation.x = .45 + Sb(t * .8) * .05; head.rotation.z = .25 * k; a.sh.rotation.set(-.35, 0, -.5); b.sh.rotation.set(-.35, 0, .5); a.el.rotation.x = b.el.rotation.x = -.3; }
        } else if (name === 'float') {
          a.sh.rotation.set(0, 0, -1.2 + Sb(t) * .1); b.sh.rotation.set(0, 0, 1.2 - Sb(t) * .1); l.hp.rotation.z = -.25; r.hp.rotation.z = .25;
          body.rotation.x = -1.3 * k; head.rotation.x = .4;
        } else if (name === 'sit') {   // relaxed seated: slight slouch, legs a little apart, hands resting on the thighs
          l.hp.rotation.set(-1.5, 0, -.06); r.hp.rotation.set(-1.5, 0, .06); l.kn.rotation.x = 1.45; r.kn.rotation.x = 1.55; l.an.rotation.x = r.an.rotation.x = .05; body.position.y = -.45;
          spine.rotation.x = .1 - .012 * br; neck.rotation.x = .06; a.sh.rotation.set(-.45, .1, -.12); b.sh.rotation.set(-.42, -.1, .12); a.el.rotation.x = -.85; b.el.rotation.x = -.8; a.wr.rotation.x = b.wr.rotation.x = .25;
        } else if (name === 'lie') {
          body.rotation.x = -Math.PI / 2; body.position.set(0, .15, -.9); a.sh.rotation.set(-.1, 0, -.28); b.sh.rotation.set(-.1, 0, .28); a.el.rotation.x = b.el.rotation.x = -.35;
          l.hp.rotation.z = -.05; r.hp.rotation.set(-.15, 0, .05); r.kn.rotation.x = .3; head.rotation.y = .25; spine.rotation.x = -.02 * br;
        } else if (name === 'slump') {
          spine.rotation.x = .5; head.rotation.x = .6; a.sh.rotation.set(.2, 0, -.15); b.sh.rotation.set(.2, 0, .15); l.kn.rotation.x = r.kn.rotation.x = .3;
        } else if (name === 'wave') {   // a friendly wave: raised arm bent at the elbow, forearm swings with the wrist lagging behind (follow-through), weight on one leg
          const sw = Sb(t * 7.5), lag = Sb(t * 7.5 - .9);
          b.sh.rotation.set(-.25, -.2, 2.35 + Sb(t * 7.5 - .3) * .06); b.el.rotation.set(-.15, 0, .55 + sw * .42); b.wr.rotation.set(0, 0, lag * .35);
          a.sh.rotation.set(.05, 0, -.14); a.el.rotation.x = -.22; spine.rotation.z = -.05 + sw * .01; hips.rotation.z = .035; head.rotation.z = .07; head.rotation.x = -.04;
          l.kn.rotation.x = .02; r.kn.rotation.x = .12; r.hp.rotation.x = -.05;
        } else if (name === 'fall') {   // falling: arms reach out for balance (noise, not a loop), legs scramble
          const N = (f, o2) => E.noise.noise(t * f, seed * 50 + o2);
          a.sh.rotation.set(-2.4 + N(2.2, 1) * .5, 0, -.9 + N(2, 2) * .3); b.sh.rotation.set(-2.4 + N(2.4, 3) * .5, 0, .9 + N(2.1, 4) * .3); a.el.rotation.x = -.4 + N(3, 5) * .3; b.el.rotation.x = -.4 + N(3, 6) * .3;
          l.hp.rotation.x = -.6 + N(2.5, 7) * .4; r.hp.rotation.x = .15 + N(2.5, 8) * .4; l.kn.rotation.x = .9 + N(3, 9) * .3; r.kn.rotation.x = .45 + N(3, 10) * .3; head.rotation.x = -.3; spine.rotation.x = -.1;
        } else { // stand: relaxed contrapposto, the weight drifts slowly from one leg to the other
          const ws = E.noise.noise(t * .16, seed * 40) * 1.4, wl = Math.max(0, ws), wr2 = Math.max(0, -ws);
          hips.rotation.z = ws * .045; spine.rotation.z = -ws * .035; body.position.x = ws * .02;
          l.kn.rotation.x = .02 + wr2 * .12; r.kn.rotation.x = .02 + wl * .12; l.hp.rotation.x = -wr2 * .06; r.hp.rotation.x = -wl * .06; l.hp.rotation.z = -.03 - ws * .03; r.hp.rotation.z = .03 - ws * .03;
          a.sh.rotation.x += E.noise.noise(t * .3, seed * 30 + 2) * .05; b.sh.rotation.x += E.noise.noise(t * .3, seed * 30 + 3) * .05;
        }
        // secondary motion: the head looks around in small, held glances (eyes lead, head follows) and the body sways a little
        const life = (name === 'weak' || name === 'lie' || name === 'slump') ? .3 : 1, gl = Math.floor(t * .7 + seed * 5), gk = E.ss(0, .35, (t * .7 + seed * 5) % 1);
        const hr = q => (Math.sin(q * 127.1 + seed * 311.7) * 43758.5453) % 1;
        P._gaze = [E.lp(hr(gl), hr(gl + 1), gk) * .2, E.lp(hr(gl + 9), hr(gl + 10), gk) * .08];
        head.rotation.y += P._gaze[0] * life; head.rotation.x += P._gaze[1] * .5 * life; head.rotation.z += E.noise.noise(t * .25, seed * 20 + 7) * .035 * life;
        spine.rotation.z += E.noise.noise(t * .3, seed * 20 + 8) * .012 * life;
        return P;
      },
      // Blend between poses: p.mix([['panic', 1 - w], ['tread', w]], t, k). Rotations are interpolated per joint.
      mix(list, t, k) {
        const J = joints(), acc = J.map(() => [0, 0, 0, 0, 0, 0]); let tw = 0;
        list.forEach(([name, w]) => { if (w <= 0) return; P.pose(name, t, k); tw += w;
          J.forEach((j, i) => { acc[i][0] += j.rotation.x * w; acc[i][1] += j.rotation.y * w; acc[i][2] += j.rotation.z * w; acc[i][3] += j.position.x * w; acc[i][4] += j.position.y * w; acc[i][5] += j.position.z * w; }); });
        if (tw > 0) J.forEach((j, i) => { const a = acc[i]; j.rotation.set(a[0] / tw, a[1] / tw, a[2] / tw); if (j === body) j.position.set(a[3] / tw, a[4] / tw, a[5] / tw); });
        return P;
      },
      face(name, t) {
        t = t || 0;
        // natural blinks: irregular 2-5 s gaps, quick close (60 ms) and slower open (110 ms), sometimes a double blink
        const hsh = q => { const v = Math.sin(q * 91.7 + seed * 517.3) * 43758.5453; return v - Math.floor(v); };
        let blink = 0; { const iv = 3.4, k0 = Math.floor((t + seed * 7) / iv);
          for (let k = k0 - 1; k <= k0; k++) { const tb = k * iv + hsh(k) * 2.2 - seed * 7; [0, hsh(k + .5) < .2 ? .28 : -9].forEach(off => { const d = t - tb - off;
            if (d >= 0 && d < .17) blink = Math.max(blink, d < .06 ? E.ss(0, .06, d) : 1 - E.ss(.06, .17, d)); }); } }
        let lid = .0, brow = 0, browR = 0, mouthO = 0, smileK = .6, look = 0;
        if (name === 'shock' || name === 'scared') { lid = -.2; brow = .03; browR = name === 'scared' ? .35 : 0; mouthO = 1; }
        else if (name === 'cold') { lid = .25; brow = -.005; browR = .3; smileK = -.5; }
        else if (name === 'tired' || name === 'sleepy') { lid = name === 'sleepy' ? .75 : .5; brow = -.01; smileK = -.2; }
        else if (name === 'pain') { lid = .55; brow = -.01; browR = .45; smileK = -.9; }
        else if (name === 'happy') { lid = .1; brow = .01; smileK = 1; }
        lid = Math.max(lid, blink * .95);
        lids.forEach(l => { l.rotation.x = E.lp(-1.35, 1.45, E.cl(lid, 0, 1)); l.visible = true; });
        brows.forEach((b, i) => { if (o.real) { b.position.y = .055 + brow * .7; b.rotation.z = (i ? -1 : 1) * browR * .6; } else { b.position.y = .082 + brow; b.rotation.z = Math.PI / 2 + (i ? -1 : 1) * browR; } });
        ohm.visible = mouthO > 0; smile.visible = mouthO === 0;
        smile.rotation.z = smileK >= 0 ? Math.PI : 0; smile.scale.set(1, Math.max(.15, Math.abs(smileK)) * (o.real ? .45 : 1), 1); smile.position.y = (smileK >= 0 ? .012 : -.012) * (o.real ? .5 : 1);
        // eyes: small saccades that lead the head's glances, plus micro-movements
        const gz = P._gaze || [0, 0], mx = E.noise.noise(t * 1.7, seed * 60) * .0012;
        eyes.forEach(e => { e.position.x = (look + gz[0] * 2.2) * (o.real ? .0035 : .006) + mx; e.position.y = gz[1] * (o.real ? .012 : .02); if (e.userData.z0) e.position.z = e.userData.z0; });
        return P;
      },
      tint(kind, k) {
        k = E.cl(k, 0, 1);
        const c = baseSkin.clone();
        if (kind === 'cold') c.lerp(new T.Color(0x9fb4c8), k * .75);
        else if (kind === 'hot') c.lerp(new T.Color(0xe0604a), k * .6);
        else if (kind === 'pale') c.lerp(new T.Color(0xe8dcd0), k * .7);
        if (kind !== 'frost') skinM.color.copy(c);
        if (kind === 'frost') { hairM.color.copy(baseHair).lerp(new T.Color(0xf4f8ff), k); browM.color.copy(hairM.color); }
        return P;
      }
    };
    /* Natural transitions: every rendered frame, each joint eases toward the pose the scene set (critically damped, ~0.15 s to
       settle), so switching pose or snapping a limb mid-shot blends instead of popping. Reset on every cut and on stills. */
    { const SJ = joints(); let prev = null, lastT = -9, lastId = -1;
      (E._post = E._post || []).push((t, sh) => {
        let vis = root.visible && !!root.parent; for (let q = root.parent; vis && q; q = q.parent) vis = q.visible;
        const dt = t - lastT, cont = vis && prev && sh.id === lastId && dt > 0 && dt < .1;
        if (cont && !P.noSmooth) { const a = 1 - Math.exp(-dt / .055);
          SJ.forEach((j, i) => { const p = prev[i]; j.rotation.set(p[0] + (j.rotation.x - p[0]) * a, p[1] + (j.rotation.y - p[1]) * a, p[2] + (j.rotation.z - p[2]) * a);
            if (j === body) j.position.set(p[3] + (j.position.x - p[3]) * a, p[4] + (j.position.y - p[4]) * a, p[5] + (j.position.z - p[5]) * a); }); }
        prev = vis ? SJ.map(j => [j.rotation.x, j.rotation.y, j.rotation.z, j.position.x, j.position.y, j.position.z]) : null; lastT = t; lastId = sh.id; }); }
    P.pose('stand', 0); P.face('calm', 0);
    return P;
  };

  /* Breath vapor / splash / snow helpers: simple deterministic particle systems. */
  E.particles = function (n, opts) {
    opts = Object.assign({ color: 0xffffff, size: .08, opacity: .8, additive: false }, opts || {});
    const g = new T.BufferGeometry(), pos = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    if (!E._dot) { E._dot = E.canvasTex(64, 64, (c, w, h) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }); }
    const mat = new T.PointsMaterial({ map: E._dot, color: opts.color, size: opts.size, transparent: true, opacity: opts.opacity, depthWrite: false,
      blending: opts.additive ? T.AdditiveBlending : T.NormalBlending });
    const pts = new T.Points(g, mat); pts.frustumCulled = false;
    const seeds = []; for (let i = 0; i < n; i++) seeds.push([E.rnd(), E.rnd(), E.rnd(), E.rnd()]);
    return { pts, seeds, set(f) { for (let i = 0; i < n; i++) { const p = f(seeds[i], i); pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2]; } g.attributes.position.needsUpdate = true; } };
  };

  /* Max: the channel's recurring character ("you" in the narration). Same look in every video:
     red hoodie, dark jeans, white sneakers, messy brown hair. Pass overrides only when the story needs it
     (a life jacket, a space suit, winter coat colour...). */
  E.max = function (o) {
    return E.person(Object.assign({ shirt: 0xd23a2e, pants: 0x2b3a55, shoes: 0xf0f0f0, hair: 0x5a3418, skin: 0xe8b48f, hairStyle: 'short', hood: true }, o || {}));
  };

  /* X-ray view: a see-through body with working organs, for "inside your body" moments.
     const X = E.xray({ max: true });  group.add(X.root);  each frame: X.pose('stand', E.t); X.update(E.t, {...})
     update options: bpm (heart rate), breath (breaths per minute), lungs (0 healthy .. 1 damaged/grey),
     brain (0 calm .. 1 overloaded glow), stomach (0 empty .. 1 full), temp ('cold'|'hot', k) tint of the organs,
     muscles (0 normal .. 1 weak, dims the limbs).  Bones and organs glow softly through the shell.            */
  E.xray = function (o) {
    o = o || {};
    const p = (o.max === false ? E.person : E.max)(Object.assign({ xray: true, hood: false }, o));
    const om = (c, i) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i == null ? .35 : i, roughness: .4 });
    const boneM = om(0xf2efe6, .25), heartM = om(0xd6283a, .55), lungM = om(0xf08a9a, .3), brainM = om(0xf0a8b8, .35), stomM = om(0xe8a25c, .3), gutM = om(0xd9875a, .25);
    const S = p.spine, H = p.head;
    const vert = []; for (let i = 0; i < 9; i++) vert.push(mesh(sph(.026, 10, 8), boneM, S, 0, .03 + i * .055, -.12));
    for (let i = 0; i < 6; i++) { const r = mesh(G('rib', () => new T.TorusGeometry(.15, .012, 6, 28, Math.PI * 1.55)), boneM, S, 0, .2 + i * .045, -.02, 1, 1, .75); r.rotation.set(Math.PI / 2, 0, -Math.PI * .77 + Math.PI); r.scale.x = 1 - Math.abs(i - 3) * .06; }
    mesh(sph(.13, 20, 16), boneM, H, 0, .01, 0, .9, 1.02, .95).material = om(0xf2efe6, .12); // skull hint
    const skullM = H.children[H.children.length - 1].material; skullM.transparent = true; skullM.opacity = .35; skullM.depthWrite = false;
    const brain = mesh(sph(.105, 24, 18), brainM, H, 0, .045, -.005, 1, .78, 1.1);
    const bp = brain.geometry.attributes.position; // wrinkles
    if (!brain.geometry.userData.w) { brain.geometry = brain.geometry.clone(); const q = brain.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), n = 1 + Math.sin(x * 90) * Math.sin(y * 80) * Math.sin(z * 70) * .06; q.setXYZ(i, x * n, y * n, z * n); } brain.geometry.computeVertexNormals(); brain.geometry.userData.w = 1; }
    const lungs = [-1, 1].map(s => mesh(sph(.085, 20, 16), lungM, S, s * .085, .33, .01, .85, 1.45, .8));
    const heart = new T.Group(); heart.position.set(.035, .3, .07); S.add(heart);
    mesh(sph(.045, 18, 14), heartM, heart, -.018, .01, 0); mesh(sph(.045, 18, 14), heartM, heart, .018, .01, 0);
    mesh(G('hcone', () => new T.ConeGeometry(.058, .09, 18)), heartM, heart, 0, -.04, 0).rotation.z = Math.PI;
    const stom = mesh(sph(.07, 18, 14), stomM, S, .05, .15, .06, 1.2, .8, .8);
    const gut = mesh(G('gut', () => new T.TorusKnotGeometry(.06, .022, 64, 10, 2, 5)), gutM, S, 0, .04, .05, 1.1, .8, .7);
    const X = {
      root: p.root, person: p, heart, lungs, brain, stom, gut,
      pose(name, t, k) { p.pose(name, t, k); p.face('calm', t); return X; },
      mix(list, t, k) { p.mix(list, t, k); return X; },
      update(t, s) {
        s = Object.assign({ bpm: 70, breath: 14, lungs: 0, brain: .2, stomach: .5, muscles: 0 }, s || {});
        const ph = (t * s.bpm / 60) % 1, beat = Math.exp(-ph * 9) + .5 * Math.exp(-Math.max(0, ph - .18) * 12) * (ph > .18 ? 1 : 0);
        heart.scale.setScalar(1 + beat * .14); heartM.emissiveIntensity = .4 + beat * .6;
        const br = .5 + .5 * Math.sin(t * s.breath / 60 * Math.PI * 2);
        lungs.forEach(l => l.scale.set(.85 + br * .12, 1.45 + br * .2, .8 + br * .1));
        lungM.color.set(0xf08a9a).lerp(new T.Color(0x6b6b70), s.lungs); lungM.emissive.copy(lungM.color);
        brainM.emissiveIntensity = .25 + s.brain * (.6 + .4 * Math.sin(t * 9)); brainM.emissive.set(0xf0a8b8).lerp(new T.Color(0xffe070), s.brain * .6);
        stom.scale.set(.9 + s.stomach * .5, .6 + s.stomach * .35, .7 + s.stomach * .3);
        if (s.temp) { const c = s.temp[0] === 'cold' ? 0x6fb6ff : 0xff7a3a; [heartM, lungM, brainM, stomM, gutM].forEach(m => m.emissive.lerp(new T.Color(c), s.temp[1] * .5)); }
        return X;
      }
    };
    p.root.traverse(m => { if (m.isMesh && m.material.transparent) m.castShadow = false; });
    X.pose('stand', 0); X.update(0);
    return X;
  };
})();
