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
      // belt: a thin band that follows the torso's oval cross-section (a round torus floated off the front/back and outlined as a ring)
      mesh(G('belt2', () => new T.CylinderGeometry(.1462, .1458, .028, 48, 1, true)), M(0x3b2a1c, { roughness: .5, side: T.DoubleSide }), hips, 0, .085, 0, 1.18, 1, .64).userData.noOutline = true;
      mesh(G('buckle', () => new T.BoxGeometry(.04, .03, .008)), M(0xc0c4c8, { metalness: .8, roughness: .3 }), hips, 0, .085, .095).userData.noOutline = true;
      [-1, 1].forEach(s2 => { const bp = mesh(G('bpock', () => new T.BoxGeometry(.07, .075, .006)), pantsM, hips, s2 * .065, -.01, -.1); bp.rotation.x = .25; bp.rotation.y = s2 * .25; });   // back pockets
      mesh(G('fly', () => new T.BoxGeometry(.004, .07, .004)), M(new T.Color(o.pants).multiplyScalar(.7).getHex()), hips, .012, .02, .104);
      [-.11, -.04, .04, .11].forEach(x => { const lp = mesh(G('loop', () => new T.BoxGeometry(.012, .03, .004)), pantsM, hips, x, .085, .0945 * Math.sqrt(Math.max(0, 1 - (x / .1725) ** 2)) + .002); lp.rotation.y = x * 2.2; lp.userData.noOutline = true; }); }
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
      // shirt hem: a slightly proud band on the same oval as the torso, no outline
      mesh(G('hem2', () => new T.CylinderGeometry(.1445, .1445, .016, 48, 1, true)), shirtM, spine, 0, .012, 0, 1.18, 1, .64).userData.noOutline = true;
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
    const head = new T.Group(); head.position.y = (o.real ? .182 : .2) + ((o.head || 1) - 1) * .1; head.scale.setScalar(o.head || 1); neck.add(head);
    if (!o.real) {
    mesh(sph(.15, 32, 24), skinM, head, 0, 0, 0, .95, 1.08, 1);
    mesh(sph(.12, 24, 16), skinM, head, 0, -.07, .025, .9, .75, .95); // jaw / cheeks
    [-1, 1].forEach(s => mesh(sph(.035, 12, 10), skinM, head, s * .143, .0, -.005, .55, 1, .8)); // ears
    mesh(sph(.02, 14, 10), skinM, head, 0, -.018, .147, 1, .95, 1.1); // nose
    }
    const eyes = [], lids = [], brows = [];
    let mouth, smile, ohm, P_mouth = null; const hairG = new T.Group(); head.add(hairG);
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

    } else { // realistic head (v2, Dec 14): one sculpted skull mesh with a natural jaw and chin, real lips with a rigged mouth
             // (smile / open / grimace / teeth), solid tapered brows, layered eyes, simple real ears, and a hair shell grown from the
             // skull itself (so there are no gaps or hard edges), with soft locks on top and a side-swept fringe.
      const lashM = M(0x1a120c, { roughness: .6 }), skinD = M(new T.Color(o.skin).multiplyScalar(.82).getHex(), { roughness: .6 }), noOl = m => { m.userData.noOutline = true; return m; };
      const skC = new T.Color(o.skin);
      // bumps: [cx, cy, cz, rx, ry, amount]  (displacement along the surface normal, metres) - softer than v1, no wedge nose
      const BUMPS = [
        [0, .014, .147, .009, .012, .0018], [0, -.004, .149, .009, .012, .0048], [0, -.021, .15, .011, .011, .0092], [0, -.034, .149, .012, .009, .0125],   // nose bridge to tip
        [.0145, -.037, .142, .008, .0065, .0055], [-.0145, -.037, .142, .008, .0065, .0055],                                                             // nostril wings
        [.046, .026, .142, .02, .015, -.0085], [-.046, .026, .142, .02, .015, -.0085],                                                                   // eye sockets
        [.046, .05, .146, .021, .008, .0032], [-.046, .05, .146, .021, .008, .0032],                                                                     // brow ridge
        [.068, -.006, .126, .022, .017, .0055], [-.068, -.006, .126, .022, .017, .0055],                                                                 // cheekbones
        [0, -.052, .149, .005, .008, -.0012],                                                                                                             // philtrum
        [0, -.104, .13, .024, .017, .0065], [.074, -.07, .045, .03, .03, .006], [-.074, -.07, .045, .03, .03, .006],                                     // chin, jaw angles
        [.118, .05, .04, .03, .03, -.003], [-.118, .05, .04, .03, .03, -.003], [0, .09, -.11, .08, .06, .006] ];                                           // temples, back of skull
      const sculpt = (v) => { const yn = v.y / .15, low = Math.pow(E.ss(-.3, -1.0, yn), 1.4);   // jaw narrows only below the cheekbones, chin stays round
        let sx = .84 * (1 - .36 * low), sz = 1 - .1 * low; if (v.z > 0) sz *= 1 + .05 * E.ss(-.2, -.75, yn); if (v.z < 0) sz *= 1.03;
        v.set(v.x * sx, v.y * (v.y < 0 ? 1.07 : 1.1), v.z * sz); };
      const W2 = (v, cx, cy, cz, rx, ry) => Math.exp(-((v.x - cx) ** 2) / (rx * rx) - ((v.y - cy) ** 2) / (ry * ry) - ((v.z - cz) ** 2) / (rx * rx));
      const hg = G('rhead3', () => { const g = new T.SphereGeometry(.15, 112, 84), p = g.attributes.position, v = new T.Vector3(), n = new T.Vector3(), col = [];
        for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); sculpt(v); n.copy(v).normalize();
          let d = 0; BUMPS.forEach(b => { d += b[5] * W2(v, b[0], b[1], b[2], b[3], b[4]); }); v.addScaledVector(n, d); p.setXYZ(k, v.x, v.y, v.z);
          const chk = W2(v, .062, -.03, .13, .026, .022) + W2(v, -.062, -.03, .13, .026, .022), tip = W2(v, 0, -.034, .152, .01, .01), sock = W2(v, .046, .024, .142, .018, .016) + W2(v, -.046, .024, .142, .018, .016);
          const c = new T.Color(1 + .06 * (chk + tip), 1 - .025 * (chk + tip), 1 - .03 * (chk + tip)).multiplyScalar(1 - .07 * sock); col.push(c.r, c.g, c.b); }
        g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; });
      const headM = skinM.clone(); headM.vertexColors = true; headM.color = skinM.color; mesh(hg, headM, head, 0, .01, 0);
      // ears: a flattened shell, a darker bowl, a lobe (no separate rim ring)
      [-1, 1].forEach(s => { const ear = new T.Group(); ear.position.set(s * .119, -.004, -.01); ear.rotation.y = s * .28; head.add(ear);
        mesh(sph(.03, 20, 16), skinM, ear, s * .004, .002, 0, .28, 1, .62); noOl(mesh(sph(.017, 14, 10), skinD, ear, s * .009, .001, .002, .22, .82, .55));
        noOl(mesh(sph(.009, 10, 8), skinM, ear, s * .005, -.025, .003, .55, .9, .75)); });
      [-1, 1].forEach(s => noOl(mesh(sph(.0028, 8, 6), M(0x6a3a2a), head, s * .0068, -.0445, .1508, 1.4, .5, .8)));                                     // nostrils (soft, not black dots)
      // eyes: eyeball, textured iris disc + pupil, catchlight, upper lid with lashes, lower lid, crease
      const irisTex = E.canvasTex(128, 128, (c, w, h) => { const cx = w / 2, base = new T.Color(o.iris || 0x5a3a1e);
        const g2 = c.createRadialGradient(cx, cx, 4, cx, cx, cx); g2.addColorStop(0, '#000'); g2.addColorStop(.28, '#' + base.clone().multiplyScalar(.6).getHexString()); g2.addColorStop(.55, '#' + base.clone().multiplyScalar(1.25).getHexString());
        g2.addColorStop(.86, '#' + base.getHexString()); g2.addColorStop(.94, '#1a120c'); g2.addColorStop(1, '#1a120c'); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = g2; c.beginPath(); c.arc(cx, cx, cx, 0, 7); c.fill();
        for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, r0 = cx * (.3 + E.rnd() * .1), r1 = cx * (.75 + E.rnd() * .12); c.strokeStyle = `rgba(${E.rnd() < .5 ? '255,220,170' : '40,25,10'},${.15 + E.rnd() * .2})`; c.lineWidth = 1; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cx + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cx + Math.sin(a) * r1); c.stroke(); }
        c.fillStyle = '#050505'; c.beginPath(); c.arc(cx, cx, cx * .3, 0, 7); c.fill(); });
      const irisM2 = new T.MeshStandardMaterial({ map: irisTex, roughness: .3, transparent: true, alphaTest: .5 }); irisM2.map.needsUpdate = true;
      const lidM = (o.real && !o.xray) ? (() => { const m = realSkin(new T.Color(o.skin).multiplyScalar(.86).getHex()); return m; })() : skinM;
      const eyeWM = M(0xf4efe8, { roughness: .15 }), wetM = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .8, roughness: .1 });
      [-1, 1].forEach(s => {
        const e = new T.Group(); e.position.set(s * .046, .024, .127); head.add(e);
        noOl(mesh(sph(.021, 28, 20), eyeWM, e, 0, 0, 0, 1.12, .84, .8));
        const iris = new T.Group(); iris.position.z = .0163; iris.userData.z0 = .0163; e.add(iris);
        const ic = noOl(mesh(G('irisdisc2', () => new T.CircleGeometry(.0112, 32)), irisM2, iris, 0, 0, 0)); ic.castShadow = false;
        noOl(mesh(sph(.0024, 8, 6), wetM, e, .0045, .005, .0168)).castShadow = false;
        const lid = new T.Group(); e.add(lid);
        noOl(mesh(G('rlid2', () => new T.SphereGeometry(.0218, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2)), lidM, lid, 0, 0, 0, 1.12, .84, .815));
        const lash = noOl(mesh(G('lash3', () => new T.TorusGeometry(.0219, .0016, 4, 24, Math.PI)), lashM, lid, 0, 0, 0, 1.13, .85, .83)); lash.rotation.x = Math.PI / 2;
        noOl(mesh(G('crease2', () => new T.TorusGeometry(.025, .0013, 4, 20, Math.PI)), skinD, e, 0, .008, .004, 1.1, .7, 1)).rotation.x = Math.PI / 2 - .2;
        const low = new T.Group(); e.add(low); noOl(mesh(G('rlow2', () => new T.SphereGeometry(.0225, 24, 8, 0, Math.PI * 2, Math.PI * .7, Math.PI * .3)), skinM, low, 0, 0, .0005, 1.12, .84, .82)); e.userData.low = low;
        lids.push(lid); eyes.push(iris);
        // brow: one solid tapered stroke (thick at the inner end), following the brow ridge
        const b = new T.Group(); b.position.set(s * .046, .056, .146); b.scale.x = s; head.add(b);
        const bs = new T.Shape(); bs.moveTo(-.024, -.0035); bs.quadraticCurveTo(-.002, .0035, .026, -.0005); bs.quadraticCurveTo(.028, .0005, .025, .0012); bs.quadraticCurveTo(-.002, .009, -.025, .0035); bs.lineTo(-.024, -.0035);
        const bgeo = G('brow3', () => { const g = new T.ExtrudeGeometry(bs, { depth: .0025, bevelEnabled: true, bevelSize: .0008, bevelThickness: .0008, bevelSegments: 1, curveSegments: 10 });
          const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) - p.getX(k) * p.getX(k) * 4.2 - p.getX(k) * .05); g.computeVertexNormals(); return g; });
        noOl(mesh(bgeo, M(new T.Color(o.hair).multiplyScalar(.85).getHex(), { roughness: .9 }), b, 0, 0, -.001)); brows.push(b);
      });
      // mouth: lips are tubes along a curve that the expression reshapes (corners up/down/out, jaw open), with a dark interior and teeth
      const lipM2 = M(new T.Color(o.skin).lerp(new T.Color(0xa8443f), .72).getHex(), { roughness: .42 }), mouthInM = M(0x3a1214, { roughness: .9 }), teethM = M(0xf0ebe2, { roughness: .35 });
      mouth = new T.Group(); mouth.position.set(0, -.071, .1445); head.add(mouth);
      const MG = {}; const mgeo = (key, f) => MG[key] || (MG[key] = f());
      const lipU = noOl(mesh(new T.BufferGeometry(), lipM2, mouth, 0, 0, 0)), lipL = noOl(mesh(new T.BufferGeometry(), lipM2, mouth, 0, 0, 0)), inner = noOl(mesh(new T.BufferGeometry(), mouthInM, mouth, 0, 0, -.002));
      const teethU = noOl(mesh(G('teethU', () => { const g = new T.BoxGeometry(.03, .0055, .004); return g; }), teethM, mouth, 0, -.003, -.0015)), teethL = noOl(mesh(G('teethL', () => new T.BoxGeometry(.026, .0045, .004)), teethM, mouth, 0, -.01, -.0025));
      [lipU, lipL, inner, teethU, teethL].forEach(m => { m.castShadow = false; });
      smile = lipU; ohm = inner;   // kept for the shared face() code paths
      const lipZ = x => -x * x * 5.2;   // lips wrap around the face
      const curve3 = pts => new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], lipZ(q[0]) + (q[2] || 0))));
      P_mouth = (sm, op, wd, tee) => {   // sm: -1 frown .. 1 smile, op: 0 closed .. 1 wide open, wd: width multiplier, tee: show teeth 0..1
        const r = q => Math.round(q * 20) / 20; sm = r(sm); op = r(op); wd = r(wd); const key = sm + '|' + op + '|' + wd;
        const hw = .0235 * wd * (1 + .16 * Math.max(0, sm)), cy = .0065 * sm - .002 * op, jaw = op * .026, mid = op * .005;
        const up = [[-hw, cy], [-hw * .55, .0012 + mid * .35 + .0012 * sm], [0, .0022 + mid * .5], [hw * .55, .0012 + mid * .35 + .0012 * sm], [hw, cy]];
        const lo = [[-hw, cy], [-hw * .55, -.0015 - jaw * .8 - .0008 * sm], [0, -.0026 - jaw], [hw * .55, -.0015 - jaw * .8 - .0008 * sm], [hw, cy]];
        const g = mgeo(key, () => { const tu = new T.TubeGeometry(curve3(up.map(q => [q[0], q[1], .0014])), 24, .0034, 8, false), tl = new T.TubeGeometry(curve3(lo.map(q => [q[0], q[1], .002])), 24, .0045, 8, false);
          [tu, tl].forEach(t => { const p = t.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) * (1 - .25 * Math.pow(Math.abs(p.getX(k)) / (hw + .004), 4))); t.computeVertexNormals(); });   // thin at the corners
          const sh = new T.Shape(); sh.moveTo(up[0][0], up[0][1]); for (let x = 1; x <= 20; x++) { const p = curve3(up).getPoint(x / 20); sh.lineTo(p.x, p.y - .0012); } for (let x = 20; x >= 0; x--) { const p = curve3(lo).getPoint(x / 20); sh.lineTo(p.x, p.y + .0012); }
          const ti = new T.ShapeGeometry(sh, 12); const pi = ti.attributes.position; for (let k = 0; k < pi.count; k++) pi.setZ(k, lipZ(pi.getX(k)) - .0015); ti.computeVertexNormals(); return [tu, tl, ti]; });
        lipU.geometry = g[0]; lipL.geometry = g[1]; inner.geometry = g[2]; inner.visible = op > .04 || tee > .2;
        teethU.visible = (op > .04 || tee > .2) && tee > 0; teethU.scale.set(wd * (1 + .2 * Math.max(0, sm)), 1, 1); teethU.position.set(0, .0012 + mid * .3 - .0028, lipZ(0) - .0018);
        teethL.visible = op > .25 && tee > .5; teethL.position.set(0, -jaw - .0002, lipZ(0) - .0028); teethL.scale.set(wd, 1, 1);
      };
      P_mouth(.15, 0, 1, 0);
      if (o.hairStyle !== 'bald' && !o.suit) {
        // hair shell grown from the sculpted skull: keep the triangles above a hairline that runs forehead -> temples -> above the ears
        // -> behind the ears -> nape, push them out by the hair thickness (thicker on top), with a strand texture and soft tip edges
        const hc = new T.Color(o.hair), strand = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#' + hc.getHexString(); c.fillRect(0, 0, w, h);
          for (let i = 0; i < 1600; i++) { const x = E.rnd() * w, y = E.rnd() * h, l = 10 + E.rnd() * 30, lt = E.rnd() < .5; c.strokeStyle = lt ? `rgba(255,220,170,${.05 + E.rnd() * .09})` : `rgba(0,0,0,${.12 + E.rnd() * .18})`;
            c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 3, y + l / 2, x + 1, y + l); c.stroke(); } });
        strand.wrapS = strand.wrapT = T.RepeatWrapping; strand.repeat.set(4, 3);
        const hM = new T.MeshStandardMaterial({ map: strand, bumpMap: strand, bumpScale: .0015, roughness: .72, color: 0xffffff });
        const hairY = (x, z) => { const a = Math.abs(Math.atan2(x, z)); const K2 = [[0, .088], [.4, .085], [.8, .068], [1.08, .03], [1.28, -.012], [1.42, -.01], [1.56, .03], [1.74, -.02], [2.0, -.085], [2.4, -.105], [Math.PI, -.112]];
          for (let i = 1; i < K2.length; i++) if (a <= K2[i][0]) { const u = (a - K2[i - 1][0]) / (K2[i][0] - K2[i - 1][0]); return E.lp(K2[i - 1][1], K2[i][1], u * u * (3 - 2 * u)); } return -.112; };
        const shell = G('hairshell2', () => { const g = new T.SphereGeometry(.15, 180, 130), p = g.attributes.position, v = new T.Vector3(), n = new T.Vector3(), F = new Float32Array(p.count);
          for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); sculpt(v); n.copy(v).normalize(); let d = 0; BUMPS.forEach(b => { d += b[5] * W2(v, b[0], b[1], b[2], b[3], b[4]); }); v.addScaledVector(n, d);
            const hy = hairY(v.x, v.z) + .004 * Math.sin(Math.atan2(v.x, v.z) * 23) * Math.sin(Math.atan2(v.x, v.z) * 9 + 1); F[k] = v.y - (hy - .002); const top = E.ss(-.06, .16, v.y), edge = E.ss(hy - .002, hy + .03, v.y);
            const fr = E.ss(.4, -.05, Math.abs(Math.atan2(v.x, v.z))) * E.ss(.13, .09, v.y); v.addScaledVector(n, .0006 + (.003 + .011 * top + .006 * fr) * (.08 + .92 * edge) + .0016 * Math.sin(v.x * 260) * Math.sin(v.z * 230) * top); p.setXYZ(k, v.x, v.y + .01, v.z); }
          // clip every triangle exactly at the hairline (F = 0) instead of dropping whole triangles, so the edge is a smooth curve, not grid steps
          g.computeVertexNormals(); const N = g.attributes.normal, U = g.attributes.uv, idx = g.index.array, op = [], on = [], ou = [];
          const put = (a, b, t) => { op.push(E.lp(p.getX(a), p.getX(b), t), E.lp(p.getY(a), p.getY(b), t), E.lp(p.getZ(a), p.getZ(b), t)); on.push(E.lp(N.getX(a), N.getX(b), t), E.lp(N.getY(a), N.getY(b), t), E.lp(N.getZ(a), N.getZ(b), t)); ou.push(E.lp(U.getX(a), U.getX(b), t), E.lp(U.getY(a), U.getY(b), t)); };
          const vtx = a => put(a, a, 0), cut = (a, b) => put(a, b, F[a] / (F[a] - F[b]));
          for (let i = 0; i < idx.length; i += 3) { const t3 = [idx[i], idx[i + 1], idx[i + 2]], ins = t3.map(q => F[q] >= 0), nIn = ins.filter(Boolean).length;
            if (nIn === 0) continue; if (nIn === 3) { t3.forEach(vtx); continue; }
            let r = 0; while (ins[r] !== (nIn === 1)) r++; const a = t3[r], b = t3[(r + 1) % 3], c = t3[(r + 2) % 3];   // a is the odd one out, winding kept
            if (nIn === 1) { vtx(a); cut(a, b); cut(a, c); } else { cut(b, a); vtx(b); vtx(c); cut(b, a); vtx(c); cut(c, a); } }
          const o2 = new T.BufferGeometry(); o2.setAttribute('position', new T.Float32BufferAttribute(op, 3)); o2.setAttribute('normal', new T.Float32BufferAttribute(on, 3)); o2.setAttribute('uv', new T.Float32BufferAttribute(ou, 2)); g.dispose(); return o2; });
        mesh(shell, hM, hairG, 0, 0, 0).userData.hairShell = true;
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
      mesh(sph(o.real ? .053 : .085, 16, 12), shirtM, sh, 0, 0, 0);
      const up = o.real && !o.suit ? limb([[.05, 0], [.047, .35], [.043, .7], [.036, 1]], skinM, sh, .27) : capsule(o.real ? .052 : .068, .27, shirtM, sh);
      if (o.real && !o.suit) { mesh(G('sleeve2', () => new T.CylinderGeometry(.054, .058, .14, 20, 1, true)), shirtM, sh, 0, -.06, 0).material.side = T.DoubleSide; mesh(G('cuff2', () => new T.TorusGeometry(.057, .006, 6, 24)), shirtM, sh, 0, -.13, 0).rotation.x = Math.PI / 2; }
      let fing = null, thumb = null, thumbJ = null; const el = new T.Group(); el.position.y = -.27; up.add(el);
      const fo = o.real && !o.suit ? limb([[.036, 0], [.04, .25], [.034, .7], [.026, 1]], skinM, el, .25) : capsule(o.suit ? .062 : .055, .25, o.suit ? shirtM : skinM, el);
      const wr = new T.Group(); wr.position.y = -.25; fo.add(wr);
      const hand = mesh(sph(.055, 16, 12), o.suit ? M(0xd8dbe2) : skinM, wr, 0, -.045, 0, .8, 1.05, .55);
      mesh(sph(.022, 10, 8), o.suit ? M(0xd8dbe2) : skinM, wr, s * -.04, -.03, .02, .8, 1.4, .8); // thumb
      if (o.real && !o.suit) {   // a real hand: palm, four jointed fingers in a relaxed curl, knuckles, a two-joint thumb and fingernails
        hand.visible = false; wr.children.forEach(ch => { if (ch !== hand && ch.isMesh) ch.visible = false; });
        const palm = mesh(G('palm2', () => { const g = new T.RoundedBoxGeometry(.024, .074, .066, 4, .011); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setZ(k, p.getZ(k) * (1 - .12 * E.cl((y + .037) / .074, 0, 1))); } g.computeVertexNormals(); return g; }), skinM, wr, 0, -.046, .004);
        const nailM = M(0xe8b9a8, { roughness: .3 }); fing = [];
        [[.026, .041, .028, .022], [.009, .045, .03, .024], [-.009, .043, .028, .022], [-.026, .034, .022, .019]].forEach((f, i) => {   // index..little: z, lengths
          const base = new T.Group(); base.position.set(0, -.086, f[0] - .002 + .004); wr.add(base); base.rotation.z = -s * .1; base.rotation.x = (i - 1.5) * -.05; const fl = [base]; fing.push(fl);
          const r0 = i === 3 ? .0068 : .0078; let par = base; [f[1], f[2], f[3]].forEach((L, j) => { const seg = capsule(r0 * (1 - j * .12), L * .72, skinM, par); if (j) fl.push(seg); if (j) seg.rotation.z = -s * (.16 + j * .08); par = new T.Group(); par.position.y = -L * .72; seg.add(par);
            if (j === 2) mesh(G('nail', () => new T.SphereGeometry(.005, 8, 6)), nailM, seg, -s * .004, -L * .55, 0, .5, 1.3, 1.1); });
          mesh(sph(.0085, 10, 8), skinM, wr, s * -.002, -.084, f[0] - .002 + .004, 1, .8, 1); });                                                                   // knuckle
        const th = new T.Group(); th.position.set(-s * .009, -.03, .034); th.rotation.set(-.55, 0, -s * .45); wr.add(th);
        thumb = th; const t1 = capsule(.0092, .03, skinM, th), tj = new T.Group(); thumbJ = tj; tj.position.y = -.03; t1.add(tj); tj.rotation.z = -s * .35; const t2 = capsule(.0082, .024, skinM, tj);
        mesh(G('nail', () => new T.SphereGeometry(.005, 8, 6)), nailM, t2, -s * .004, -.018, 0, .5, 1.3, 1.1);
        wr.traverse(m => { m.userData.noOutline = true; });   // fingers are too fine for the cartoon outline
      }
      return { sh, el, wr, up, fo, hand, fing, thumb, thumbJ, s };
    }
    function leg(s) {
      const hp = new T.Group(); hp.position.set(s * .1, -.02, 0); hips.add(hp);
      const th = o.real ? limb([[.078, 0], [.072, .3], [.058, .8], [.048, 1]], pantsM, hp, .42) : capsule(.08, .42, pantsM, hp);
      const kn = new T.Group(); kn.position.y = -.42; th.add(kn);
      const sh = o.real ? limb([[.048, 0], [.052, .3], [.042, .75], [.04, 1]], pantsM, kn, .4) : capsule(.065, .4, pantsM, kn);
      const an = new T.Group(); an.position.y = -.4; sh.add(an);
      if (o.real) { // sneaker: rubber sole, shaped upper, toe cap, laces, heel tab; jeans hem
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
        [a, b].forEach(x => { x.sh.rotation.set(0, 0, 0); x.el.rotation.set(0, 0, 0); x.wr.rotation.set(0, 0, 0); x.sh.position.y = o.real ? .455 : .44; }); if (P.contact) { P.contact.L = P.contact.R = false; if (P.hand) { P.hand('L', 'relaxed'); P.hand('R', 'relaxed'); } }
        [l, r].forEach(x => { x.hp.rotation.set(0, 0, 0); x.kn.rotation.set(0, 0, 0); x.an.rotation.set(0, 0, 0); });
        spine.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); hips.rotation.set(0, 0, 0);
        // breathing: ~15 breaths a minute, chest rises and the shoulders lift a touch on the in-breath
        const bph = t * 1.65 + seed * 3, br = Sb(bph) * .5 + .5; spine.rotation.x = -.012 * br; neck.rotation.x = .01 * br;
        a.sh.rotation.z = -(o.real ? .17 : .1) - .015 * br; b.sh.rotation.z = (o.real ? .17 : .1) + .015 * br; a.el.rotation.x = -.18; b.el.rotation.x = -.18; a.sh.rotation.x = b.sh.rotation.x = .04;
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
          else if (P.reachLocal) { P.reachLocal('L', new T.Vector3(.16, .31 + sh, .15), { hand: 'grip', pole: [.9, -.5, .1], lock: true }); P.reachLocal('R', new T.Vector3(-.16, .29 + sh, .16), { hand: 'grip', pole: [.9, -.5, .1], lock: true }); }
        } else if (name === 'float') {
          a.sh.rotation.set(0, 0, -1.2 + Sb(t) * .1); b.sh.rotation.set(0, 0, 1.2 - Sb(t) * .1); l.hp.rotation.z = -.25; r.hp.rotation.z = .25;
          body.rotation.x = -1.3 * k; head.rotation.x = .4;
        } else if (name === 'sit') {   // relaxed seated: slight slouch, legs a little apart, hands resting on the thighs
          l.hp.rotation.set(-1.5, 0, -.06); r.hp.rotation.set(-1.5, 0, .06); l.kn.rotation.x = 1.45; r.kn.rotation.x = 1.55; l.an.rotation.x = r.an.rotation.x = .05; body.position.y = -.45;
          spine.rotation.x = .1 - .012 * br; neck.rotation.x = .06; a.sh.rotation.set(-.45, .1, -.12); b.sh.rotation.set(-.42, -.1, .12); a.el.rotation.x = -.85; b.el.rotation.x = -.8; a.wr.rotation.x = b.wr.rotation.x = .25;
          if (P.reachLocal) { root.updateMatrixWorld(true); [['L', l], ['R', r]].forEach(([sd, lg]) => { const kp = spine.worldToLocal(lg.kn.getWorldPosition(new T.Vector3())), hp2 = spine.worldToLocal(lg.hp.getWorldPosition(new T.Vector3()));
            P.reachLocal(sd, hp2.lerp(kp, .62).add(new T.Vector3(0, .085, 0)), { hand: 'relaxed', wrist: [.5, 0, 0], pole: [.7, -.4, -.6], lock: true }); }); }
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
        if (o.real && P_mouth) {   // realistic face: every expression moves lids, brows (height + inner tilt) and the rigged mouth, eased over ~0.12 s
          const X = { calm: [-.05, 0, 0, .15, 0, 1, 0], happy: [.06, .003, -.05, .95, .16, 1.08, 1], shock: [-.3, .011, .12, -.05, .85, .74, .6],
            scared: [-.25, .009, .5, -.5, .48, 1.12, 1], tired: [.3, -.002, .22, -.32, 0, .95, 0], sleepy: [.6, -.002, .1, -.1, 0, .95, 0],
            pain: [.45, -.004, -.4, -.45, .32, 1.15, 1], cold: [.15, .002, .38, -.5, .07, .86, 1], focus: [.1, -.003, -.38, -.12, 0, .88, 0],
            proud: [.04, .002, -.05, .72, 0, 1.06, 0] };
          const tgt = X[name] || X.calm, dtF = t - (P._ft == null ? -9 : P._ft); P._ft = t;
          if (!P._fv || dtF <= 0 || dtF > .1) P._fv = tgt.slice(); else { const a = 1 - Math.exp(-dtF / .045); P._fv = P._fv.map((v, i) => v + (tgt[i] - v) * a); }
          const F = P._fv, lidR = Math.max(F[0], blink * .95);
          lids.forEach(l => { l.rotation.x = E.lp(-1.35, 1.45, E.cl(lidR, -.35, 1)); l.visible = true; });
          brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = .056 + F[1]; b.rotation.z = -s * F[2] * .5; });
          P_mouth(F[3], F[4], F[5], F[6]);
          const gz = P._gaze || [0, 0], mx = E.noise.noise(t * 1.7, seed * 60) * .0012;
          eyes.forEach(e => { e.position.x = E.cl(gz[0], -1, 1) * 1.3 * .0035 + mx; e.position.y = E.cl(gz[1], -1, 1) * .006; if (e.userData.z0) e.position.z = e.userData.z0; });
          return P;
        }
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
    /* Natural transitions: every rendered frame, each joint eases toward the pose the scene set (~0.15 s to settle), so switching pose
       or snapping a limb mid-shot blends instead of popping. Reset on every cut and on stills. */
    /* Natural transitions v2 (Dec 16): joints blend in QUATERNION space (Euler blending spun arms the long way round when an angle
       wrapped past 180 deg) and every joint has a top speed, so a sudden change (an action switching, a new target) becomes a fast but
       continuous move instead of a one-frame snap. Caps (deg/s): shoulders 360, elbows 400, wrists 400, spine/neck/head 300, legs 600. */
    { const SJ = joints(), CAP = SJ.map(j => [L.aL.sh, L.aR.sh].includes(j) ? 360 : [L.aL.el, L.aR.el].includes(j) ? 400 : [L.aL.wr, L.aR.wr].includes(j) ? 400 : [spine, neck, head, hips, body].includes(j) ? 300 : 600).map(d => d * Math.PI / 180);
      let prev = null, lastT = -9, lastId = -1; const qa = new T.Quaternion();
      // speed cap plus an acceleration limit: a joint reaches full speed over ~5 frames instead of jumping from still to full speed
      const capTo = (j, i, dt, k) => { const q0 = prev[i].q, mx = Math.min(CAP[i] * dt * k, (prev[i].v || 0) + CAP[i] * dt * .2 * k); if (q0.angleTo(j.quaternion) > mx) { qa.copy(q0).rotateTowards(j.quaternion, mx); j.quaternion.copy(qa); } };
      (E._post = E._post || []).push((t, sh) => {
        let vis = root.visible && !!root.parent; for (let q = root.parent; vis && q; q = q.parent) vis = q.visible;
        const dt = t - lastT, cont = vis && prev && sh.id === lastId && dt > 0 && dt < .1;
        if (cont && !P.noSmooth) { const a = 1 - Math.exp(-dt / .055);
          SJ.forEach((j, i) => { const p = prev[i]; qa.copy(p.q).slerp(j.quaternion, a); j.quaternion.copy(qa); capTo(j, i, dt, 1);
            if (j === body) { j.position.lerpVectors(p.p, j.position, a); const st = j.position.distanceTo(p.p), mx = Math.min(1.5 * dt, (p.pv || 0) + 1.5 * dt * .25); if (st > mx) j.position.lerpVectors(p.p, j.position, mx / st); } }); }
        if (vis && P._guard) P._guard();
        if (cont && !P.noSmooth) SJ.forEach((j, i) => { if (i < 6) capTo(j, i, dt, 1.25); });   // the guard may not snap an arm either
        prev = vis ? SJ.map((j, i) => ({ q: j.quaternion.clone(), p: j.position.clone(), v: cont && prev ? prev[i].q.angleTo(j.quaternion) : 0, pv: cont && prev ? prev[i].p.distanceTo(j.position) : 0 })) : null; lastT = t; lastId = sh.id; }); }
    /* ================= Jacob rig v2 (Dec 14): IK, hand shapes, collision guard, action library =================
       p.reach(side, worldPoint, {pole, hand, palm, lock})   two-bone IK: puts the palm centre exactly on a world point (side 'L' | 'R').
       p.reachLocal(side, spinePoint, opts)                   same, target in the spine's local space.
       p.legReach(side, worldPoint, {pole})                   two-bone IK for a leg (ankle on the point).
       p.hand(side, shape, k)                                 'relaxed' | 'fist' | 'grip' | 'flat' | 'point' | 'thumbsUp' | 'open'.
       p.act(name, tau, o)                                    an action layered on top of the current pose, timed to its key moment:
            tau = E.t - tKey (seconds; the contact / hit / peak happens at tau = 0, wind-up before, follow-through after).
       A collision guard runs every frame after pose blending: it swivels the elbow (keeping the hand where it is) or swings the arm
       outward so no part of an arm passes through the torso, hips or thighs, including mid-motion between poses.               */
    const V = (x, y, z) => new T.Vector3(x, y, z), Q = new T.Quaternion(), M4 = new T.Matrix4();
    const ARM = { L1: .27, L2: .305 }, LEG = { L1: .42, L2: .4 };
    const topUpdate = () => { let r = root; while (r.parent) r = r.parent; r.updateMatrixWorld(true); };
    const armOf = sd => sd === 'L' || sd === -1 ? L.aL : L.aR, legOf = sd => sd === 'L' || sd === -1 ? L.lL : L.lR;
    P.contact = { L: false, R: false };
    // generic analytic two-bone IK in the parent space of `j1`: root at j1.position, bend hinge = local x; bendSign +1: the second bone
    // swings toward local +z (elbow, rotation.x negative), -1: toward local -z (knee, rotation.x positive)
    function twoBone(j1, j2, S, Pt, L1, L2, pole, bendSign) {
      const v = Pt.clone().sub(S); let d = v.length(); const dmax = L1 + L2 - 1e-3, dmin = Math.abs(L1 - L2) + .02; d = E.cl(d, dmin, dmax); const vh = v.normalize();
      const cosE = E.cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1), bend = Math.PI - Math.acos(cosE);
      const cosA = E.cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
      const perp = q => q.clone().sub(vh.clone().multiplyScalar(q.dot(vh)));
      let w = perp(pole); const wl = w.length() / Math.max(1e-6, pole.length());
      if (wl < .35) { const alt = perp(V(bendSign > 0 ? Math.sign(pole.x || 1) : 0, bendSign > 0 ? 0 : -.2, bendSign > 0 ? -.6 : 1)); if (alt.lengthSq() > 1e-8) w.add(alt.normalize().multiplyScalar((.35 - wl) / .35 * Math.max(.05, w.length() + .05))); }
      if (twoBone.mem) { const m = twoBone.mem; if (m.w && E.t - m.t > 0 && E.t - m.t < .1) { const pw = perp(m.w); if (pw.lengthSq() > 1e-6) { pw.normalize(); const wn = w.clone().normalize(); if (wn.dot(pw) < .5) w = pw.lerp(wn, .25); } } }
      if (w.lengthSq() < 1e-8) w = V(0, 0, 1).cross(vh); w.normalize(); if (twoBone.mem) { twoBone.mem.w = w.clone(); twoBone.mem.t = E.t; }
      const u = vh.clone().multiplyScalar(cosA).add(w.clone().multiplyScalar(sinA)).normalize();   // first bone direction
      const Ep = S.clone().add(u.clone().multiplyScalar(L1)), f = S.clone().add(vh.clone().multiplyScalar(d)).sub(Ep).normalize();
      let zw = f.clone().sub(u.clone().multiplyScalar(f.dot(u))); if (zw.lengthSq() < 1e-8) zw = w.clone().negate(); zw.normalize(); if (bendSign < 0) zw.negate();
      const yw = u.clone().negate(), xw = V().crossVectors(yw, zw).normalize(); zw.crossVectors(xw, yw);
      M4.makeBasis(xw, yw, zw); j1.quaternion.setFromRotationMatrix(M4); j2.rotation.set(-bendSign * bend, 0, 0);
    }
    const qPose = new T.Quaternion(), qIK = new T.Quaternion();
    P.reachLocal = (sd, pt, o) => { o = o || {}; const a = armOf(sd), s = a.s, w = o.w == null ? 1 : E.cl(o.w, 0, 1.2);
      if (w <= 0) return P;
      qPose.copy(a.sh.quaternion); const elPose = a.el.rotation.x, wrPose = a.wr.rotation.clone();
      const pole = o.pole ? V(o.pole[0] * s, o.pole[1], o.pole[2]) : V(.55 * s, -.75, -.35);   // elbows point down, out and a little back
      // working space: a low hand may not cross behind or through the torso; a target there is moved to the nearest place the hand
      // can really be (and reported to armcheck when it was a contact). High (head) and in-front targets may cross the midline.
      pt = pt.clone(); const r = pt.clone().sub(a.sh.position), out0 = r.x * s, minOut = r.y > -.05 || r.z > .16 ? -.27 : -.03;
      if (out0 < minOut) { pt.x += (minOut - out0) * s; } if (r.z < -.32 && r.y < .1) pt.z = a.sh.position.z - .32;
      const moved = pt.distanceTo(a.sh.position.clone().add(r)); if (moved > .05 && o.lock !== false && w > .9) (P._warn = P._warn || []).push({ t: E.t, side: s < 0 ? 'L' : 'R', d: +moved.toFixed(3) });
      twoBone.mem = a._mem || (a._mem = {}); twoBone(a.sh, a.el, a.sh.position, pt, ARM.L1, ARM.L2, pole, 1); twoBone.mem = null; qIK.copy(a.sh.quaternion); const elIK = a.el.rotation.x;
      // hand orientation: twist the wrist so the palm (or the thumb) faces a direction given in spine space
      let wy = 0, wx = o.wrist ? o.wrist[0] : 0, wz = o.wrist ? o.wrist[2] * s : 0;
      if (o.palm || o.thumb) { a.wr.rotation.set(0, 0, 0); a.sh.updateMatrix(); a.el.updateMatrix(); const qf = a.sh.quaternion.clone().multiply(a.el.quaternion);
        const d = V(...(o.palm || o.thumb)).normalize().applyQuaternion(qf.invert()), phD = Math.atan2(d.z, d.x), ph0 = o.palm ? Math.atan2(0, -s) : Math.atan2(1, 0); wy = ph0 - phD; }
      else if (o.wrist) wy = o.wrist[1] * s;
      wy = Math.atan2(Math.sin(wy), Math.cos(wy)); wy = E.cl(wy, -1.75, 1.75); wx = E.cl(wx, -1.1, 1.1); wz = E.cl(wz, -.6, .6);   // forearm twist and wrist bend stay in a human range
      if (w >= 1) { a.wr.rotation.set(wx, wy, wz); }
      else { a.sh.quaternion.copy(qPose).slerp(qIK, w); a.el.rotation.x = E.lp(elPose, elIK, w); a.wr.rotation.set(E.lp(wrPose.x, wx, w), E.lp(wrPose.y, wy, w), E.lp(wrPose.z, wz, w)); }
      if (o.hand) P.hand(sd, o.hand, Math.min(1, w)); P.contact[s < 0 ? 'L' : 'R'] = o.lock !== false && w > .9; return P; };
    // bend forward / crouch until the shoulder is within reach of a world point (used by contact actions with low or far targets)
    P.leanTo = (sd, wp, maxBend, k) => { k = k == null ? 1 : k; for (let it = 0; it < 18; it++) { topUpdate(); const sp = armOf(sd).sh.getWorldPosition(V()), d = sp.distanceTo(wp); if (d < .52) break;
        const low = wp.y < sp.y - .25, lt = root.worldToLocal(wp.clone()), ls = root.worldToLocal(sp.clone()), ahead = lt.z - ls.z > .15;
        if (low && spine.rotation.x < (maxBend || .85)) { spine.rotation.x += .07 * k; }
        else if (low && body.position.y > -.32) { body.position.y -= .03 * k; L.lL.hp.rotation.x -= .09 * k; L.lR.hp.rotation.x -= .09 * k; L.lL.kn.rotation.x += .18 * k; L.lR.kn.rotation.x += .18 * k; L.lL.an.rotation.x -= .09 * k; L.lR.an.rotation.x -= .09 * k; }
        else if (ahead && spine.rotation.x < .5) { spine.rotation.x += .05 * k; L.lL.hp.rotation.x -= .025 * k; L.lL.kn.rotation.x += .05 * k; }      // lean in from the hips, front knee bends
        else if (ahead && body.position.z < .14) { body.position.z += .025 * k; L.lR.hp.rotation.x += .03 * k; }                                            // weight onto the front foot
        else break; } return P; };
    // whole-body follow: head turns and tips toward what the hands are working on, chest turns a little with it
    P.lookAt = (wp, w) => { w = w == null ? 1 : w; topUpdate(); const lt = spine.worldToLocal(wp.clone()), hp = spine.worldToLocal(head.getWorldPosition(V())), d = lt.clone().sub(hp);
      const yaw = Math.atan2(d.x, Math.max(.05, d.z)), pitch = Math.atan2(-d.y, Math.hypot(d.x, d.z));
      head.rotation.y += E.cl(yaw, -.8, .8) * .6 * w; head.rotation.x += E.cl(pitch, -.6, .7) * .6 * w; spine.rotation.y += E.cl(yaw, -.8, .8) * .15 * w; return P; };
    P.reach = (sd, wp, o) => { topUpdate(); return P.reachLocal(sd, spine.worldToLocal(wp.clone()), o); };
    P.legReach = (sd, wp, o) => { o = o || {}; topUpdate(); const l = legOf(sd), s = sd === 'L' || sd === -1 ? -1 : 1, pt = hips.worldToLocal(wp.clone());
      const pole = o.pole ? V(o.pole[0] * s, o.pole[1], o.pole[2]) : V(.1 * s, -.3, 1);   // knees forward
      twoBone.mem = l._mem || (l._mem = {}); twoBone(l.hp, l.kn, l.hp.position, pt, LEG.L1, LEG.L2, pole, -1); twoBone.mem = null; return P; };
    // hand shapes: extra curl per finger joint (knuckle, middle, tip) and thumb
    const SHAPES = { relaxed: [[0, 0, 0], [0, 0, 0], 0, 0], fist: [[1.35, 1.5, 1.1], [1.35, 1.5, 1.1], .6, .9], grip: [[1.05, 1.15, .8], [1.05, 1.15, .8], .45, .6],
      flat: [[-.08, -.22, -.3], [-.08, -.22, -.3], -.15, -.3], open: [[-.3, -.22, -.3], [-.3, -.22, -.3], -.35, -.35],
      point: [[-.08, -.22, -.3], [1.35, 1.5, 1.1], .5, .7], thumbsUp: [[1.35, 1.5, 1.1], [1.35, 1.5, 1.1], -1.1, -.3] };
    const BASEC = [.1, .24, .32];
    P.hand = (sd, shape, k) => { const a = armOf(sd); if (!a.fing) return P; k = k == null ? 1 : k; const S = SHAPES[shape] || SHAPES.relaxed, s = a.s;
      a.fing.forEach((fl, i) => { const ex = i === 0 ? S[0] : S[1]; fl.forEach((j, n) => { j.rotation.z = -s * (BASEC[n] + ex[n] * k); }); });
      if (a.thumb) { a.thumb.rotation.set(-.55 + (shape === 'thumbsUp' ? -.9 : 0) * k, 0, -s * (.45 + S[2] * k)); a.thumbJ.rotation.z = -s * (.35 + S[3] * k); }
      return P; };
    // ---------- collision guard ----------
    const TOR = [[0, .142], [.06, .138], [.16, .14], [.26, .158], [.36, .17], [.43, .168], [.48, .14], [.52, .09], [.545, .03]];
    const torR = y => { if (y <= 0) return TOR[0][1]; for (let i = 1; i < TOR.length; i++) if (y <= TOR[i][0]) { const u = (y - TOR[i - 1][0]) / (TOR[i][0] - TOR[i - 1][0]); return E.lp(TOR[i - 1][1], TOR[i][1], u); } return 0; };
    const tmp = V(), tA = V(), tB = V();
    function pen(wp, rad) {   // penetration depth (m) of a sphere at world point wp into the torso, pelvis or thighs (0 = clear)
      tmp.copy(wp); spine.worldToLocal(tmp); let d = 0;
      if (tmp.y > -.06 && tmp.y < .53) { const r = torR(Math.max(0, tmp.y)), rx = r * 1.18 + rad, rz = r * .7 + rad, f = (tmp.x / rx) ** 2 + (tmp.z / rz) ** 2; if (f < 1) d = Math.max(d, (1 - Math.sqrt(f)) * Math.min(rx, rz)); }
      tmp.copy(wp); hips.worldToLocal(tmp); { const rx = .155 + rad, ry = .12 + rad, rz = .11 + rad, f = (tmp.x / rx) ** 2 + (tmp.y / ry) ** 2 + (tmp.z / rz) ** 2; if (f < 1) d = Math.max(d, (1 - Math.sqrt(f)) * Math.min(rx, rz)); }
      tmp.copy(wp); head.worldToLocal(tmp); { const hs = 1 / head.scale.x, rx = .13 + rad * hs, ry = .17 + rad * hs, rz = .155 + rad * hs, f = (tmp.x / rx) ** 2 + ((tmp.y - .01) / ry) ** 2 + (tmp.z / rz) ** 2; if (f < 1) d = Math.max(d, (1 - Math.sqrt(f)) * Math.min(rx, rz) / hs); }
      [L.lL, L.lR].forEach(l => { l.hp.getWorldPosition(tA); l.kn.getWorldPosition(tB); const ab = tB.clone().sub(tA), u = E.cl(wp.clone().sub(tA).dot(ab) / ab.lengthSq(), 0, 1), q = tA.clone().addScaledVector(ab, u), dd = wp.distanceTo(q), R2 = .07 + rad; if (dd < R2) d = Math.max(d, R2 - dd); });
      return d; }
    const SAMP = [['up', .62, .034], ['up', .85, .036], ['el', 0, .036], ['fo', .45, .034], ['wr', 0, .03], ['hd', 0, .032], ['tip', 0, .016]];   // radii ~0.8 of the limb: skin may touch, never sink in
    function armPen(a) { root.updateMatrixWorld(true); let worst = 0, handP = 0;
      SAMP.forEach(([seg, k, r]) => { let p; if (seg === 'up') { a.sh.getWorldPosition(tA); a.el.getWorldPosition(tB); p = tA.lerp(tB, k); } else if (seg === 'el') p = a.el.getWorldPosition(tA); else if (seg === 'fo') { a.el.getWorldPosition(tA); a.wr.getWorldPosition(tB); p = tA.lerp(tB, k); }
        else if (seg === 'wr') p = a.wr.getWorldPosition(tA); else p = a.wr.localToWorld(tA.set(0, seg === 'hd' ? -.05 : -.11, 0));
        const d = pen(p.clone(), r); if (seg === 'hd' || seg === 'tip' || seg === 'wr') handP = Math.max(handP, d); else worst = Math.max(worst, d); });
      return [worst, handP]; }
    function rotSh(a, axisSpine, ang) { Q.setFromAxisAngle(axisSpine, ang); a.sh.quaternion.premultiply(Q); }
    P._guard = () => { if (P.noGuard) return; [L.aL, L.aR].forEach(a => { const s = a.s, locked = P.contact[s < 0 ? 'L' : 'R'];
      for (let it = 0; it < 14; it++) { const [w, h] = armPen(a); if (w < .002 && h < .002) break;
        if (h >= .002 && !locked) { rotSh(a, V(0, 0, 1), s * Math.min(.12, .02 + h * 2.5)); continue; }          // swing the whole arm out (frontal plane)
        // swivel the elbow about the shoulder->wrist line (keeps the hand where it is); pick the direction that clears
        a.sh.updateMatrixWorld(true); const S0 = a.sh.position.clone(), Wl = spine.worldToLocal(a.wr.getWorldPosition(V())), ax = Wl.sub(S0).normalize(), q0 = a.sh.quaternion.clone();
        const step = Math.min(.18, .04 + w * 3); rotSh(a, ax, step); const p1 = armPen(a)[0]; a.sh.quaternion.copy(q0); rotSh(a, ax, -step); const p2 = armPen(a)[0];
        const sd0 = a._sd || 1, pick = (sd0 > 0 ? p2 < p1 - .012 : p1 >= p2 - .012) ? -1 : 1; a._sd = pick; if (pick > 0) { a.sh.quaternion.copy(q0); rotSh(a, ax, step); } if (Math.min(p1, p2) >= w - 1e-4) { a.sh.quaternion.copy(q0); rotSh(a, V(0, 0, 1), s * .06); } } }); };
    // ---------- action library ----------
    // keyframes: kf(tau, [[t, v], ...]) -> smooth (ease in-out) interpolation; values are numbers or arrays.
    // Every arm move blends in JOINT space from whatever pose the scene set (weight w), so the hand never cuts a straight line through
    // the body on its way; anticipation (wind-up) moves the hand a little the other way first; follow-through overshoots and settles.
    const kfE = u => u * u * (3 - 2 * u);
    function kf(tau, K) { if (tau <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (tau <= K[i][0]) { const u = kfE((tau - K[i - 1][0]) / (K[i][0] - K[i - 1][0])), a = K[i - 1][1], b = K[i][1];
      return Array.isArray(a) ? a.map((x, n) => x + (b[n] - x) * u) : a + (b - a) * u; } return K[K.length - 1][1]; }
    const SL = (sd, x, y, z) => { const s = armOf(sd).s; return V(s * x, y, z); };   // a point in spine space, mirrored per side
    const headSp = () => { topUpdate(); return spine.worldToLocal(head.getWorldPosition(V())); };
    const toSp = wp => { topUpdate(); return spine.worldToLocal(wp.clone()); };
    const ptSide = o => o.dir && o.dir[0] < -.15 ? 'L' : 'R';   // spine space: +x is Jacob's right
    const ACT = {
      // open-palm presenting gesture toward what he built (o.dir: spine-space direction, default forward-out); arm draws back, sweeps out, overshoots, settles
      present(tau, o) { const sd = o.side || 'R', w = kf(tau, [[-.6, 0], [0, 1], [.4, 1]]), ov = kf(tau, [[-.6, -.08], [-.25, -.08], [0, .06], [.2, -.02], [.4, 0]]), d = o.dir ? V(...o.dir).normalize() : SL(sd, .85, .12, .55).normalize();
        P.reachLocal(sd, armOf(sd).sh.position.clone().addScaledVector(d, .53 + ov).add(V(0, -.05, 0)), { w, hand: 'flat', palm: [0, 1, .3], pole: [.6, -.8, -.3], lock: false });
        spine.rotation.y += armOf(sd).s * .22 * w; spine.rotation.z -= armOf(sd).s * .05 * w; head.rotation.y += armOf(sd).s * .3 * w; hips.rotation.y += armOf(sd).s * .08 * w; L.lL.kn.rotation.x += .08 * w; body.position.y -= .01 * w; },
      // pointing: index finger, arm almost straight, small overshoot (o.dir in spine space)
      point(tau, o) { const sd = o.side || ptSide(o), w = kf(tau, [[-.55, 0], [0, 1], [.35, 1]]), ov = kf(tau, [[-.55, -.05], [-.15, -.05], [0, .04], [.2, 0]]), d = o.dir ? V(...o.dir).normalize() : SL(sd, .45, .2, .87).normalize();
        if (d.z < .05) { const tw = Math.atan2(d.x, Math.max(.05, d.z)); spine.rotation.y += E.cl(tw, -1, 1) * .35 * w; d.z = Math.max(d.z, -.05); d.x = (Math.abs(d.x) < .3 ? .3 * armOf(sd).s : d.x); d.normalize(); }
        P.reachLocal(sd, armOf(sd).sh.position.clone().addScaledVector(d, .53 + ov), { w, hand: 'point', thumb: [0, 1, 0], pole: [.5, -.8, -.4], lock: false }); spine.rotation.y += Math.atan2(d.x, Math.max(.2, d.z)) * .25 * w; head.rotation.y += Math.atan2(d.x, Math.max(.2, d.z)) * .35 * w; head.rotation.x -= d.y * .3 * w; },
      // fist pump: knees dip and the fist cocks down by the hip (wind-up), punches up past the head at tau 0, overshoots, settles
      cheer(tau, o) { const sd = o.side || 'R', up = kf(tau, [[-.55, 0], [-.28, 0], [0, 1.05], [.14, .95], [.4, 1]]), cock = kf(tau, [[-.55, 0], [-.28, 1], [0, 0]]), dip = cock;
        if (cock > 0) P.reachLocal(sd, SL(sd, .24, -.08, -.05), { w: cock, hand: 'fist', lock: false });
        if (up > 0) P.reachLocal(sd, SL(sd, .27, .84 * Math.min(1, up) + .02 * (up - 1) * 10, .12), { w: Math.min(1, up * 1.3), hand: 'fist', thumb: [-armOf(sd).s, 0, 0], pole: [.4, -1, -.5], lock: false });
        L.lL.kn.rotation.x += dip * .35; L.lR.kn.rotation.x += dip * .35; L.lL.hp.rotation.x -= dip * .18; L.lR.hp.rotation.x -= dip * .18; body.position.y -= dip * .045; spine.rotation.x += dip * .12 - E.cl(up, 0, 1) * .1; head.rotation.x -= E.cl(up, 0, 1) * .15; },
      // both arms up in a V (victory)
      victory(tau, o) { const up = kf(tau, [[-.55, 0], [-.28, 0], [0, 1.05], [.15, .96], [.4, 1]]), dip = kf(tau, [[-.55, 0], [-.28, 1], [0, 0]]);
        ['L', 'R'].forEach(sd => { if (up > 0) P.reachLocal(sd, SL(sd, .45, .76, .1), { w: Math.min(1, up * 1.2), hand: 'fist', pole: [.5, -1, -.3], lock: false }); });
        L.lL.kn.rotation.x += dip * .3; L.lR.kn.rotation.x += dip * .3; body.position.y -= dip * .04; head.rotation.x -= E.cl(up, 0, 1) * .2; },
      // facepalm: palm comes up to the forehead (contact at tau 0), the head drops into it, slow disappointed shake
      facepalm(tau, o) { const sd = o.side || 'R', w = kf(tau, [[-.6, 0], [0, 1]]), dip = kf(tau, [[-.05, 0], [.25, 1]]); const hp = headSp();
        head.rotation.x += dip * .28; head.rotation.y += Math.sin(Math.max(0, tau) * 5) * .07 * dip; neck.rotation.x += dip * .1;
        P.reachLocal(sd, hp.clone().add(V(armOf(sd).s * .015, .055 - dip * .04, .175 - dip * .015)), { w, hand: 'flat', palm: [0, -.1, -1], pole: [.35, -.9, .45], lock: w > .9 }); },
      // shrug: shoulders up, forearms out, palms up, head tilt; peak at tau 0, gone by tau .9
      shrug(tau, o) { const k = kf(tau, [[-.3, 0], [0, 1], [.5, .9], [.9, 0]]); spine.rotation.z += k * .03; head.rotation.z += k * .12;
        ['L', 'R'].forEach(sd => { P.reachLocal(sd, SL(sd, .36, .14, .28), { w: k, hand: 'open', palm: [0, 1, 0], lock: false }); armOf(sd).sh.position.y = .455 + .03 * k; }); },
      // scratching the back of the head (confused): elbow up and out, small scratch cycles
      scratchHead(tau, o) { const sd = o.side || 'R', w = kf(tau, [[-.6, 0], [0, 1]]), hp = headSp(), s = armOf(sd).s;
        P.reachLocal(sd, hp.clone().add(V(s * .1, .135 + Math.sin(tau * 18) * .012 * E.cl(tau, 0, 1), -.07)), { w, hand: 'grip', palm: [-s, 0, -.3], pole: [1, .6, .25], lock: w > .9 }); head.rotation.z -= s * .1 * w; },
      // hammer: o.at = world point struck. Wind-up (fist up past the shoulder), fast strike to contact at tau 0, small rebound, he bends to reach low targets
      hammer(tau, o) { const sd = o.side || 'R', s = armOf(sd).s; if (o.at) P.leanTo(sd, o.at.clone().add(V(0, .3, 0)), .8); const at = o.at ? toSp(o.at) : V(s * .1, -.1, .5);
        topUpdate(); const shW = armOf(sd).sh.getWorldPosition(V()), top = spine.worldToLocal(shW.add(V(0, .36, 0)).add(V(0, 0, 0))).add(V(s * .06, 0, -.04)), k = kf(tau, [[-.6, 0], [-.22, 1], [0, 0], [.12, .22], [.35, .12]]);
        P.reachLocal(sd, at.clone().lerp(top, k), { hand: 'fist', thumb: [0, 0, 1], pole: [.4, -.6, -.6], lock: true }); spine.rotation.x += .12 - k * .1; if (o.at) P.lookAt(o.at, .8); else head.rotation.x += .2; L.lL.kn.rotation.x += .1 * (1 - k); L.lR.kn.rotation.x += .1 * (1 - k); body.position.y -= .015 * (1 - k); if (Math.abs(tau) < .06) body.position.y -= .01; },
      // push: two flat palms on surface points o.at = [wL, wR], leaning in, staggered legs, o.strain 0..1 adds a trembling effort
      push(tau, o) { const w = kf(tau, [[-.5, 0], [0, 1]]), sh = (o.strain || 0) * (Math.sin(E.t * 31) * .004 + Math.sin(E.t * 23) * .003);
        spine.rotation.x += .38 * w; head.rotation.x -= .25 * w; L.lL.hp.rotation.x += -.45 * w; L.lL.kn.rotation.x += .45 * w; L.lR.hp.rotation.x += .35 * w; L.lR.kn.rotation.x += .05 * w; body.position.y -= .03 * w;
        if (o.at) { const mid = o.at[0].clone().add(o.at[1]).multiplyScalar(.5); P.leanTo('R', mid, .7, w); P.lookAt(mid, w * .8); ['L', 'R'].forEach((sd, i) => { P.reachLocal(sd, toSp(o.at[i]).add(V(0, sh, 0)), { w, hand: 'flat', palm: [0, 0, 1], pole: [.8, -.6, -.2], lock: w > .95 }); }); } },
      // pull: hand-over-hand on a rope/handle at world point o.at; one cycle per 0.9 s
      pull(tau, o) { const w = kf(tau, [[-.35, 0], [0, 1]]), ph = (Math.max(0, tau) / .9) % 1; P.leanTo('R', o.at, .6, w); P.lookAt(o.at, w * .7); const heave = Math.sin(ph * Math.PI * 2) * w; spine.rotation.x -= .08 * heave; body.position.y -= .02 * Math.abs(heave); const c = toSp(o.at);
        ['L', 'R'].forEach((sd, i) => { const q = (ph + i * .5) % 1, r = q < .5 ? E.smooth(q / .5) : 1 - E.smooth((q - .5) / .5), p = c.clone().add(V(armOf(sd).s * .02, .15 * r - .08 + (i ? 0 : .07), 0));
          P.reachLocal(sd, p, { w, hand: 'grip', palm: [-armOf(sd).s, 0, 0], pole: [.7, -.7, -.3], lock: true }); }); spine.rotation.x -= .1 * w; L.lL.kn.rotation.x += .25 * w; L.lR.kn.rotation.x += .25 * w; body.position.y -= .02 * w; },
      // grip: hold world points o.at = [wL, wR] (handlebar, wheel, rope, lap bar, lever); o.hands shape, o.palm direction
      grip(tau, o) { const w = kf(tau, [[-.35, 0], [0, 1]]); ['L', 'R'].forEach((sd, i) => { if (!o.at[i]) return; if (o.lean !== false) P.leanTo(sd, o.at[i], .5, .5);
        P.reachLocal(sd, toSp(o.at[i]), { w, hand: o.hands || 'grip', palm: o.palm || [0, -1, 0], pole: o.pole || [.8, -.6, -.3], lock: w > .95 }); }); const tg = o.at[1] || o.at[0]; if (tg && o.look !== false) P.lookAt(tg, w * .6); },
      // lift / carry: squat, hands on the sides of an object (o.at = [wL, wR]), o.up 0..1 = how far he has stood back up
      lift(tau, o) { const g = kf(tau, [[-.5, 0], [0, 1]]), up = o.up == null ? 0 : o.up, sq = g * (1 - up);
        L.lL.hp.rotation.x -= 1.0 * sq; L.lR.hp.rotation.x -= 1.0 * sq; L.lL.kn.rotation.x += 1.6 * sq; L.lR.kn.rotation.x += 1.6 * sq; L.lL.an.rotation.x -= .55 * sq; L.lR.an.rotation.x -= .55 * sq; body.position.y -= .3 * sq; spine.rotation.x += .45 * sq + .1 * up;
        if (o.at) { P.lookAt(o.at[0].clone().add(o.at[1]).multiplyScalar(.5), g * .7); ['L', 'R'].forEach((sd, i) => { P.reachLocal(sd, toSp(o.at[i]), { w: g, hand: 'flat', palm: [-armOf(sd).s, 0, 0], pole: [.9, -.5, -.3], lock: g > .95 }); }); } },
      // flinch / startle at tau 0: step back, lean back, forearms up in front of the face (palms out), then relax by tau 1.4
      flinch(tau, o) { const k = kf(tau, [[-.05, 0], [.2, 1], [.65, .85], [1.5, 0]]); spine.rotation.x -= .22 * k; head.rotation.x -= .15 * k; body.position.z = -.12 * k; L.lL.hp.rotation.x += .3 * k; L.lL.kn.rotation.x += .25 * k; body.position.y -= .03 * k;
        const hp = headSp(); ['L', 'R'].forEach(sd => { P.reachLocal(sd, hp.clone().add(V(armOf(sd).s * .1, -.06, .24)), { w: k, hand: 'open', palm: [0, 0, 1], pole: [.9, -.6, -.1], lock: false }); }); },
      // thumbs up: fist comes up in front of the chest, thumb pops up at tau 0
      thumbsUp(tau, o) { const sd = o.side || 'R', w = kf(tau, [[-.55, 0], [0, 1]]), pop = kf(tau, [[-.1, 0], [.05, 1]]);
        P.reachLocal(sd, SL(sd, .27, .33, .4), { w, hand: pop > .5 ? 'thumbsUp' : 'fist', thumb: [0, 1, 0], pole: [.6, -.9, -.1], lock: false }); head.rotation.z += -armOf(sd).s * .08 * pop; },
      // clap: palms meet at tau 0 (and every o.period s after)
      clap(tau, o) { const per = o.period || .45, w = kf(tau, [[-.4, 0], [-.15, 1]]), ph = tau < 0 ? per * .6 * (1 - E.cl(-tau / .15, 0, 1)) : ((tau % per) + per) % per, open = E.ss(0, per * .5, ph) * (1 - E.ss(per * .5, per, ph)) * 2;
        ['L', 'R'].forEach(sd => P.reachLocal(sd, V(armOf(sd).s * (.035 + .1 * Math.min(1, open)), .24, .32), { w, hand: 'flat', palm: [-armOf(sd).s, 0, 0], pole: [.9, -.6, -.3], lock: w > .9 })); },
      // jump: crouch wind-up (tau -.35..0), take-off at tau 0 (scene moves the root), arms swing up through the air, landing absorb at o.land
      jump(tau, o) { const crouch = kf(tau, [[-.4, 0], [-.05, 1], [.05, 0]]), air = tau > 0 && (o.land == null || tau < o.land) ? 1 : 0, land = o.land != null ? kf(tau - o.land, [[0, 0], [.08, 1], [.4, 0]]) : 0, c = Math.max(crouch, land);
        L.lL.hp.rotation.x -= .9 * c + .4 * air; L.lR.hp.rotation.x -= .9 * c + .2 * air; L.lL.kn.rotation.x += 1.4 * c + .7 * air; L.lR.kn.rotation.x += 1.4 * c + .5 * air; L.lL.an.rotation.x -= .5 * c; L.lR.an.rotation.x -= .5 * c; body.position.y -= .25 * c; spine.rotation.x += .4 * c;
        ['L', 'R'].forEach(sd => P.reachLocal(sd, SL(sd, .27, -.1 + air * .75 - c * .05, .1 - c * .3), { w: Math.max(c, air), hand: 'open', pole: [.6, -.8, -.4], lock: false })); },
    };
    P._pen = () => [armPen(L.aL), armPen(L.aR)];
    P.act = (name, tau, o) => { o = o || {}; const f = ACT[name]; if (f) f(tau, o); return P; };
    // arm diagnostics (engine/armcheck.py): world positions of the arm joints and hand, penetration, elbow bend, per side
    P._armState = () => { root.updateMatrixWorld(true); const out = {};
      [['L', L.aL], ['R', L.aR]].forEach(([k, a]) => { const pe = armPen(a), q = a.sh.getWorldQuaternion(new T.Quaternion()), rq = root.getWorldQuaternion(new T.Quaternion());
        const lq = rq.invert().multiply(q), hd = a.wr.localToWorld(V(0, -.08, 0)), el = a.el.getWorldPosition(V()), wr = a.wr.getWorldPosition(V()), sh = a.sh.getWorldPosition(V());
        const loc = v => root.worldToLocal(v.clone()).toArray().map(x => +x.toFixed(4));
        out[k] = { q: lq.toArray().map(x => +x.toFixed(5)), el: +a.el.rotation.x.toFixed(4), wr: +(2 * Math.acos(Math.min(1, Math.abs(a.wr.quaternion.w)))).toFixed(4), hand: loc(hd), elbow: loc(el), wrist: loc(wr), sh: loc(sh), pen: +pe[0].toFixed(4), penH: +pe[1].toFixed(4), contact: !!P.contact[k] }; });
      out.warn = (P._warn || []).filter(w => Math.abs(w.t - E.t) < 1e-6); P._warn = []; out.vis = (() => { let v = root.visible && !!root.parent; for (let q = root.parent; v && q; q = q.parent) v = q.visible; return v; })(); out.name = o.name || ''; return out; };
    (E._people = E._people || []).push(P);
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
