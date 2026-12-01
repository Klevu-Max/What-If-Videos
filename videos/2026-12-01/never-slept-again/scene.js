/* What if you never slept again? (v2 escalation short) */
const SCENE = (() => {
  const S = {};
  let T;
  const frac = x => x - Math.floor(x);
  const hash = n => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);

  /* ================= ROOM (stage set: back + left wall) ================= */
  function buildRoom(E) {
    const g = E.group('room');
    const wood = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#9a6b45'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { c.fillStyle = E.pick(['#8c5f3c', '#a77650', '#94653f']); c.fillRect(0, y, w, 30); c.fillStyle = '#5e3e26'; c.fillRect(0, y + 30, w, 2); for (let k = 0; k < 40; k++) { c.fillStyle = 'rgba(60,35,20,.15)'; c.fillRect(E.rnd() * w, y + E.rnd() * 30, E.R2(20, 90), 1); } } });
    wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(3, 3);
    E.mesh(new T.BoxGeometry(14, .2, 12), E.std(0xffffff, { map: wood, roughness: .7 }), g, 0, -.1, 0);
    S.wallMat = E.std(0x5b6f8f, { roughness: .9 });
    E.mesh(new T.BoxGeometry(14, 7, .3), S.wallMat, g, 0, 3.5, -6);
    E.mesh(new T.BoxGeometry(.3, 7, 12), S.wallMat, g, -7, 3.5, 0);
    // window with day/night sky
    S.winMat = new T.MeshBasicMaterial({ color: 0x0a1430 });
    E.mesh(new T.PlaneGeometry(3, 2.2), S.winMat, g, 3, 4, -5.84);
    const frameM = E.std(0xf2efe8, { roughness: .5 });
    [[3, 5.15, 3.3, .14], [3, 2.85, 3.3, .14]].forEach(q => E.mesh(new T.BoxGeometry(q[2], q[3], .12), frameM, g, q[0], q[1], -5.8));
    [[1.45], [4.55], [3]].forEach(q => E.mesh(new T.BoxGeometry(.12, 2.4, .12), frameM, g, q[0], 4, -5.8));
    S.moon = E.mesh(new T.CircleGeometry(.22, 24), new T.MeshBasicMaterial({ color: 0xfff6d8 }), g, 3.8, 4.6, -5.82);
    // wall clock
    S.clock = new T.Group(); S.clock.position.set(-2.2, 5, -5.8); g.add(S.clock);
    E.mesh(new T.CylinderGeometry(.75, .75, .1, 48), E.std(0xfafafa), S.clock, 0, 0, 0).rotation.x = Math.PI / 2;
    E.mesh(new T.TorusGeometry(.75, .07, 10, 48), E.std(0x222222), S.clock, 0, 0, .05);
    for (let i = 0; i < 12; i++) E.mesh(new T.BoxGeometry(.05, .14, .02), E.std(0x222222), S.clock, Math.sin(i * .5236) * .6, Math.cos(i * .5236) * .6, .07).rotation.z = -i * .5236;
    S.hourH = new T.Group(); S.minH = new T.Group(); S.clock.add(S.hourH); S.clock.add(S.minH); S.hourH.position.z = S.minH.position.z = .09;
    E.mesh(new T.BoxGeometry(.07, .38, .02), E.std(0x111111), S.hourH, 0, .17, 0); E.mesh(new T.BoxGeometry(.04, .58, .02), E.std(0xd7263d), S.minH, 0, .27, .01);
    // calendar with a day number
    S.calCanvas = document.createElement('canvas'); S.calCanvas.width = 256; S.calCanvas.height = 300; S.calTex = new T.CanvasTexture(S.calCanvas);
    E.mesh(new T.PlaneGeometry(1.2, 1.4), new T.MeshBasicMaterial({ map: S.calTex }), g, -6.82, 4.2, -2).rotation.y = Math.PI / 2;
    S.calDay = -1;
    // desk, laptop, lamp, chair, mugs
    const deskM = E.std(0xd9c3a0, { roughness: .6 });
    E.mesh(new T.RoundedBoxGeometry(4, .15, 1.8, 2, .05), deskM, g, -1.2, 1.5, -4.6);
    [[-3, -5.3], [.6, -5.3], [-3, -3.9], [.6, -3.9]].forEach(q => E.mesh(new T.CylinderGeometry(.06, .06, 1.5, 8), E.std(0x333333), g, q[0], .75, q[1]));
    E.mesh(new T.RoundedBoxGeometry(1.4, .05, .9, 2, .02), E.std(0x8a8f98, { metalness: .6, roughness: .3 }), g, -1.2, 1.6, -4.7);
    const scr = E.mesh(new T.RoundedBoxGeometry(1.4, .9, .05, 2, .02), E.std(0x8a8f98, { metalness: .6, roughness: .3 }), g, -1.2, 2.05, -5.15); scr.rotation.x = -.15;
    S.screen = E.mesh(new T.PlaneGeometry(1.25, .76), new T.MeshBasicMaterial({ color: 0x8fd0ff }), g, -1.2, 2.06, -5.12); S.screen.rotation.x = -.15;
    E.mesh(new T.CylinderGeometry(.25, .3, .06, 20), E.std(0x222222), g, .3, 1.6, -5); E.mesh(new T.CylinderGeometry(.03, .03, .9, 8), E.std(0x222222), g, .3, 2.05, -5);
    const shade = E.mesh(new T.ConeGeometry(.35, .4, 24, 1, true), E.std(0xffd27a, { emissive: 0xffb040, emissiveIntensity: .6, side: T.DoubleSide }), g, .3, 2.55, -5);
    S.lampLight = new T.PointLight(0xffc27a, .9, 9); S.lampLight.position.set(.3, 2.4, -4.6); g.add(S.lampLight);
    S.mugs = [];
    for (let i = 0; i < 9; i++) {
      const m = new T.Group(); m.position.set(-2.9 + (i % 5) * .32 + E.R2(-.05, .05), 1.58, -4.1 - Math.floor(i / 5) * .35); g.add(m);
      E.mesh(new T.CylinderGeometry(.11, .1, .24, 20), E.std(E.pick([0xffffff, 0xd7263d, 0x2e86de, 0xf9c80e])), m, 0, .12, 0);
      E.mesh(new T.TorusGeometry(.07, .02, 8, 16), E.std(0xffffff), m, .12, .12, 0);
      S.mugs.push(m);
    }
    // chair
    const chairM = E.std(0x2d3e50, { roughness: .6 });
    E.mesh(new T.RoundedBoxGeometry(1, .15, 1, 2, .05), chairM, g, -3.4, 1, -3.1); E.mesh(new T.RoundedBoxGeometry(1, 1.2, .12, 2, .05), chairM, g, -3.4, 1.65, -2.6); E.mesh(new T.CylinderGeometry(.06, .06, 1, 8), E.std(0x333333), g, -3.4, .5, -3.1);
    // a bed, neatly made and unused
    E.mesh(new T.RoundedBoxGeometry(2.4, .6, 4, 3, .15), E.std(0x7a5a3e), g, 4.6, .3, -3.6);
    E.mesh(new T.RoundedBoxGeometry(2.3, .35, 3.9, 3, .15), E.std(0xf2f2f2, { roughness: .9 }), g, 4.6, .78, -3.6);
    E.mesh(new T.RoundedBoxGeometry(2.35, .2, 2.6, 3, .1), E.std(0x3b7dd8, { roughness: .9 }), g, 4.6, .98, -3);
    E.mesh(new T.RoundedBoxGeometry(1.1, .25, .6, 3, .12), E.std(0xffffff, { roughness: .9 }), g, 4.6, 1.05, -5.1);
    E.mesh(new T.RoundedBoxGeometry(2.4, 1.6, .2, 3, .08), E.std(0x7a5a3e), g, 4.6, 1, -5.7);
    // poster
    E.mesh(new T.PlaneGeometry(1.1, 1.5), new T.MeshBasicMaterial({ map: E.canvasTex(128, 180, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff7a59'); gr.addColorStop(1, '#5b2a86'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(64, 70, 30, 0, 6.283); c.fill(); }) }), g, -6.82, 4, 2).rotation.y = Math.PI / 2;
    // the person
    S.p = makePerson(E, g); S.p.position.set(-1.2, 0, -2.4);
    // hallucinations: floating glowing blobs + shadow figures
    S.hallu = new T.Group(); g.add(S.hallu);
    for (let i = 0; i < 16; i++) { const m = E.mesh(new T.IcosahedronGeometry(E.R2(.12, .3), 2), new T.MeshBasicMaterial({ color: E.pick([0xff4fd8, 0x4fffe1, 0xffe14f, 0x8f6bff]), transparent: true, opacity: .8 }), S.hallu); m.userData = { a: E.rnd() * 6.283, r: E.R2(1, 3), y: E.R2(1.5, 4.5), s: E.R2(.3, 1) }; }
    S.shadows = [];
    for (let i = 0; i < 3; i++) { const sh = new T.Group(); const m = new T.MeshBasicMaterial({ color: 0x05030a, transparent: true, opacity: .55 }); E.mesh(new T.CylinderGeometry(.35, .45, 1.6, 16), m, sh, 0, 1.1, 0); E.mesh(new T.SphereGeometry(.32, 16, 12), m, sh, 0, 2.2, 0); sh.position.set(-5 + i * 3.6, 0, -5.2 + (i % 2) * 1.4); g.add(sh); S.shadows.push(sh); }
  }
  function makePerson(E, parent) {
    const p = new T.Group(); parent.add(p);
    const shirt = E.std(0x3a9d6b, { roughness: .7 }), pants = E.std(0x2d3e66, { roughness: .8 }); S.skin = E.std(0xe0ac69, { roughness: .6 });
    S.torso = new T.Group(); S.torso.position.y = 1.1; p.add(S.torso);
    E.mesh(new T.RoundedBoxGeometry(.85, 1, .5, 3, .2), shirt, S.torso, 0, .5, 0);
    S.headG = new T.Group(); S.headG.position.y = 1.2; S.torso.add(S.headG);
    E.mesh(new T.SphereGeometry(.34, 28, 20), S.skin, S.headG, 0, .1, 0);
    E.mesh(new T.SphereGeometry(.355, 24, 12, 0, 6.283, 0, 1.25), E.std(0x2a1d14, { roughness: .9 }), S.headG, 0, .14, -.02);
    S.eyes = []; S.lids = [];
    [-.12, .12].forEach(x => { E.mesh(new T.SphereGeometry(.065, 14, 10), E.std(0xffffff), S.headG, x, .14, .29); E.mesh(new T.SphereGeometry(.035, 10, 8), E.std(0x111111), S.headG, x, .14, .345);
      const lid = E.mesh(new T.SphereGeometry(.07, 14, 10, 0, 6.283, 0, Math.PI / 2), S.skin, S.headG, x, .14, .29); S.lids.push(lid);
      const bag = E.mesh(new T.TorusGeometry(.055, .014, 6, 14, Math.PI), E.std(0x6b4a6e), S.headG, x, .1, .31); bag.rotation.z = Math.PI; S.eyes.push(bag); });
    S.smile = E.mesh(new T.TorusGeometry(.07, .018, 6, 16, Math.PI), E.std(0x7a2a1a), S.headG, 0, -.03, .31); S.smile.rotation.z = Math.PI;
    S.frown = E.mesh(new T.TorusGeometry(.07, .018, 6, 16, Math.PI), E.std(0x7a2a1a), S.headG, 0, -.08, .31);
    S.armsP = [-.52, .52].map((x, i) => { const a = new T.Group(); a.position.set(x, .9, 0); S.torso.add(a); E.mesh(new T.CylinderGeometry(.12, .11, .8, 12), shirt, a, 0, -.4, 0); E.mesh(new T.SphereGeometry(.12, 10, 8), S.skin, a, 0, -.82, 0); return a; });
    [-.2, .2].forEach(x => { E.mesh(new T.CylinderGeometry(.14, .13, 1.05, 12), pants, p, x, .55, 0); E.mesh(new T.RoundedBoxGeometry(.26, .16, .42, 2, .06), E.std(0x222222), p, x, .08, .08); });
    return p;
  }
  function setRoom(E, o) { // o: {hours, lid, sway, mugs, mood, hallu, shadows, day}
    const h = o.hours || 0;
    S.minH.rotation.z = -h * 6.283; S.hourH.rotation.z = -h / 12 * 6.283;
    const dayK = .5 - .5 * Math.cos((h + 2) / 24 * 6.283); // 22:00 start -> night
    S.winMat.color.set(0x0a1430).lerp(new T.Color(0x8fc8ff), dayK); S.moon.visible = dayK < .4;
    S.lampLight.intensity = .9 - dayK * .4;
    S.lids.forEach(l => { l.scale.y = 1; l.rotation.x = -Math.PI / 2 + (o.lid || .1) * Math.PI * .5; });
    const sw = o.sway || 0; S.torso.rotation.z = Math.sin(E.t * 1.3) * .08 * sw; S.torso.rotation.x = Math.sin(E.t * .9) * .05 * sw + (o.nod || 0) * .35;
    S.headG.rotation.x = (o.nod || 0) * .6; S.headG.rotation.z = Math.sin(E.t * 1.7) * .1 * sw;
    S.armsP.forEach((a, i) => a.rotation.z = (i ? -1 : 1) * (.15 + Math.sin(E.t * 2 + i) * .05 * sw));
    S.mugs.forEach((m, i) => m.visible = i < (o.mugs || 1));
    const happy = o.mood == null ? true : o.mood > 0; S.smile.visible = happy; S.frown.visible = !happy;
    S.eyes.forEach(e => e.scale.setScalar(.5 + (o.bags || 0) * 1.2));
    const hk = o.hallu || 0; S.hallu.visible = hk > 0;
    S.hallu.children.forEach((m, i) => { const d = m.userData; m.position.set(-1.2 + Math.cos(d.a + E.t * d.s) * d.r, d.y + Math.sin(E.t * 1.3 + i) * .4, -2.4 + Math.sin(d.a + E.t * d.s) * d.r * .7); m.material.opacity = .85 * hk; m.scale.setScalar(1 + Math.sin(E.t * 3 + i) * .3); });
    S.shadows.forEach((s, i) => { s.visible = (o.shadows || 0) > 0; s.children.forEach(c => c.material.opacity = .55 * (o.shadows || 0) * (.6 + .4 * Math.sin(E.t * 2 + i))); });
    S.wallMat.color.set(0x5b6f8f).lerp(new T.Color(0x6b3f8f), hk * .6);
    S.screen.material.color.set(0x8fd0ff).multiplyScalar(.6 + .4 * Math.sin(E.t * 5) ** 2);
    const day = o.day || 1; if (day !== S.calDay) { S.calDay = day; const c = S.calCanvas.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 300); c.fillStyle = '#E0241B'; c.fillRect(0, 0, 256, 70);
      c.fillStyle = '#fff'; c.font = 'bold 44px Mont, sans-serif'; c.textAlign = 'center'; c.fillText('DAY', 128, 52); c.fillStyle = '#1a1a1a'; c.font = '900 170px Mont, sans-serif'; c.fillText(String(day), 128, 250); S.calTex.needsUpdate = true; }
  }

  /* ================= LAB: rats kept awake ================= */
  function buildLab(E) {
    const g = E.group('lab');
    E.mesh(new T.BoxGeometry(30, .2, 20), E.std(0xd8dde2, { roughness: .4 }), g, 0, -.1, 0);
    E.mesh(new T.BoxGeometry(30, 10, .3), E.std(0xb9c7cf, { roughness: .8 }), g, 0, 5, -5);
    E.mesh(new T.RoundedBoxGeometry(8, .2, 3, 2, .05), E.std(0xf2f4f5, { roughness: .3 }), g, 0, 1.6, -3);
    E.mesh(new T.BoxGeometry(7.6, 1.6, 2.6), E.std(0x9aa7b0, { roughness: .5 }), g, 0, .8, -3);
    // cage
    S.cage = new T.Group(); S.cage.position.set(0, 1.7, -3); g.add(S.cage);
    E.mesh(new T.RoundedBoxGeometry(3, .2, 1.8, 2, .05), E.std(0x4a90c2, { roughness: .4 }), S.cage, 0, .1, 0);
    const wm = E.std(0xc8ccd0, { metalness: .8, roughness: .3 });
    for (let i = 0; i <= 20; i++) { E.mesh(new T.CylinderGeometry(.012, .012, 1.4, 6), wm, S.cage, -1.5 + i * .15, .9, .9); E.mesh(new T.CylinderGeometry(.012, .012, 1.4, 6), wm, S.cage, -1.5 + i * .15, .9, -.9); }
    for (let i = 0; i <= 12; i++) { E.mesh(new T.CylinderGeometry(.012, .012, 1.4, 6), wm, S.cage, -1.5, .9, -.9 + i * .15); E.mesh(new T.CylinderGeometry(.012, .012, 1.4, 6), wm, S.cage, 1.5, .9, -.9 + i * .15); }
    E.mesh(new T.BoxGeometry(3.05, .04, 1.85), wm, S.cage, 0, 1.6, 0);
    // running wheel
    S.wheel = new T.Group(); S.wheel.position.set(.7, .75, 0); S.cage.add(S.wheel);
    E.mesh(new T.TorusGeometry(.55, .03, 8, 40), wm, S.wheel); for (let i = 0; i < 12; i++) { const r = E.mesh(new T.CylinderGeometry(.015, .015, .35, 6), wm, S.wheel, Math.cos(i * .5236) * .55, Math.sin(i * .5236) * .55, 0); r.rotation.x = Math.PI / 2; }
    // rat
    S.rat = new T.Group(); S.rat.position.set(-.6, .32, 0); S.cage.add(S.rat);
    const fur = E.std(0xeeeeea, { roughness: .9 }), pink = E.std(0xf0a8b0, { roughness: .6 });
    E.mesh(new T.SphereGeometry(.22, 20, 14), fur, S.rat).scale.set(1.5, 1, 1);
    E.mesh(new T.SphereGeometry(.14, 16, 12), fur, S.rat, .3, .05, 0).scale.set(1.3, 1, 1);
    [-.07, .07].forEach(z => { E.mesh(new T.SphereGeometry(.06, 12, 8), pink, S.rat, .26, .17, z); E.mesh(new T.SphereGeometry(.025, 8, 6), E.std(0xd01030), S.rat, .42, .09, z * .8); });
    E.mesh(new T.SphereGeometry(.025, 8, 6), pink, S.rat, .49, .04, 0);
    const tail = E.mesh(new T.CylinderGeometry(.012, .025, .6, 8), pink, S.rat, -.55, -.05, 0); tail.rotation.z = 1.35;
    // lab lights
    S.labLamp = E.mesh(new T.BoxGeometry(4, .1, .6), new T.MeshBasicMaterial({ color: 0xffffff }), g, 0, 6, -2);
    S.labCal = E.mesh(new T.PlaneGeometry(1.2, 1.4), new T.MeshBasicMaterial({ map: S.calTex }), g, -3, 4, -4.84);
  }

  /* ================= SHOTS ================= */
  function room(E) { E.only('room'); E.scene.background = new T.Color(0x0b0f1a); }
  const B = i => TL.beats[i];
  const beats = [
    [ // hook: late night, still awake
      (E, u) => { room(E); setRoom(E, { hours: u * 2, lid: .1, mugs: 1 }); E.move([3, 3.2, 5], [2.4, 3, 4.2], [-1.2, 2.2, -3], [-1.2, 2.3, -3], E.ease(u), 50); },
      (E, u) => { room(E); setRoom(E, { hours: 2 + u * 14, lid: .15, mugs: 2 }); E.move([-4, 4.5, 3], [-3.5, 4.3, 2], [-2, 4.2, -5], [-2.2, 4.6, -5.6], E.ease(u), 45); }
    ],
    [ // 17 hours: like a couple of drinks
      (E, u) => { room(E); setRoom(E, { hours: 16 + u, lid: .35, sway: .6, mugs: 3, bags: .3 }); E.move([.5, 2.6, 1.8], [.3, 2.55, 1.4], [-1.2, 2.45, -2.4], [-1.2, 2.45, -2.4], E.ease(u), 45); E.shake = .03; },
      (E, u) => { room(E); setRoom(E, { hours: 17, lid: .4, sway: .8, mugs: 4, bags: .4 }); E.move([4.5, 2.6, 3], [4, 2.8, 2.6], [-1.2, 2.2, -3], [-1.2, 2.4, -3], E.ease(u), 50); E.cam.rotation.z += Math.sin(E.t * 1.2) * .04; },
      (E, u) => { room(E); setRoom(E, { hours: 17.3, lid: .4, sway: .9, mugs: 4, bags: .4 }); E.move([-3.5, 2.2, 1.5], [-3, 2.4, 1], [-1.2, 2.5, -2.4], [-1.2, 2.6, -2.4], E.ease(u), 45); E.cam.rotation.z += Math.sin(E.t * 1.4) * .05; }
    ],
    [ // 24 hours: over the driving limit
      (E, u) => { room(E); setRoom(E, { hours: 23 + u, lid: .55, sway: 1.3, mugs: 6, bags: .6 }); E.move([2.5, 3.5, 4], [2, 3.2, 3.4], [-1.2, 2.4, -2.4], [-1.2, 2.4, -2.4], E.ease(u), 50); E.cam.rotation.z += Math.sin(E.t * 1.6) * .07; E.shake = .05; },
      (E, u) => { room(E); setRoom(E, { hours: 24, lid: .6, sway: 1.5, mugs: 6, bags: .7 }); E.move([.2, 2.6, 1.5], [.1, 2.6, 1.2], [-1.2, 2.45, -2.4], [-1.2, 2.45, -2.4], E.ease(u), 45); E.cam.rotation.z += Math.sin(E.t * 1.8) * .08; E.tint = [1.04, 1, .95]; }
    ],
    [ // 36 hours: mood, temperature, appetite swing
      (E, u, s) => { room(E); setRoom(E, { hours: 35 + u, lid: .6, sway: 1, mugs: 7, bags: .8, mood: Math.sin(s * 5) }); E.move([1.4, 2.7, 1], [1, 2.65, .6], [-1.2, 2.45, -2.4], [-1.2, 2.45, -2.4], E.ease(u), 45); E.tint = s % 1 < .5 ? [1.1, .95, .9] : [.9, .97, 1.1]; },
      (E, u, s) => { room(E); setRoom(E, { hours: 36, lid: .6, sway: 1.1, mugs: 8, bags: .8, mood: Math.sin(s * 6 + 1) }); E.move([5, 5, 6], [4.4, 4.6, 5.2], [-1, 2, -3], [-1, 2, -3], E.ease(u), 50); E.tint = s % .8 < .4 ? [1.08, .96, .9] : [.92, .97, 1.08]; }
    ],
    [ // 48 hours: microsleeps
      (E, u, s) => { room(E); const blink = E.ss(.45, .55, u) * (1 - E.ss(.62, .72, u)); setRoom(E, { hours: 47 + u, lid: .65 + blink * .35, nod: blink, sway: .6, mugs: 9, bags: 1 });
        E.move([.8, 2.65, 1.4], [.5, 2.6, 1.1], [-1.2, 2.45, -2.4], [-1.2, 2.45, -2.4], E.ease(u), 45); E.fade = blink * .95; },
      (E, u, s) => { room(E); const blink = E.ss(.3, .4, u) * (1 - E.ss(.5, .6, u)); setRoom(E, { hours: 48, lid: .7 + blink * .3, nod: blink, sway: .5, mugs: 9, bags: 1 });
        E.move([3.5, 3, 3.5], [3.2, 3, 3.2], [-1.2, 2.4, -2.6], [-1.2, 2.4, -2.6], E.ease(u), 50); E.fade = blink * .97; }
    ],
    [ // 72 hours: hallucinations
      (E, u) => { room(E); setRoom(E, { hours: 70 + u * 2, lid: .6, sway: 1.2, mugs: 9, bags: 1.2, hallu: E.ss(0, .4, u), shadows: E.ss(.3, .9, u), mood: -1 });
        E.move([4, 3.6, 4.5], [3.4, 3.4, 3.8], [-1.2, 2.6, -2.6], [-1.6, 2.6, -2.8], E.ease(u), 52); E.tint = [1.02, .92, 1.1]; E.cam.rotation.z += Math.sin(E.t * 1.1) * .06; },
      (E, u) => { room(E); setRoom(E, { hours: 72, lid: .6, sway: 1.3, mugs: 9, bags: 1.2, hallu: 1, shadows: 1, mood: -1 });
        E.move([-.6, 2.8, 1.2], [-.4, 2.9, .9], [-2.5, 2.8, -5], [-1, 3, -5], E.ease(u), 55); E.tint = [1.04, .9, 1.12]; E.cam.rotation.z += Math.sin(E.t * 1.3) * .08; }
    ],
    [ // day 11: the record
      (E, u) => { room(E); const d = Math.min(11, 3 + Math.floor(E.ease(u) * 9)); setRoom(E, { hours: 72 + u * 192, lid: .6, sway: 1, mugs: 9, bags: 1.4, hallu: .3, mood: -1, day: d });
        E.move([-3.6, 4.3, -.2], [-3.9, 4.25, -.8], [-6.8, 4.2, -2], [-6.8, 4.2, -2], E.ease(u), 50); E.tint = [1, .95, 1.05]; },
      (E, u) => { room(E); setRoom(E, { hours: 264 + u * 3, lid: .7, sway: 1.1, mugs: 9, bags: 1.4, hallu: .3, mood: -1, day: 11 });
        E.move([5.5, 6, 7], [4.6, 5.2, 6], [-1, 2, -3], [-1.2, 2.4, -3], E.ease(u), 50); E.tint = [1, .94, 1.04]; }
    ],
    [ // 2 weeks: lab rats
      (E, u, s) => { E.only('lab'); E.scene.background = new T.Color(0x9fb0bc); setRoom(E, { day: 14 }); S.labLamp.material.color.set(0xffffff);
        S.wheel.rotation.z = -E.t * 3; S.rat.position.set(-.6 + Math.sin(E.t * 2) * .2, .32, Math.cos(E.t * 1.4) * .2); S.rat.rotation.y = Math.sin(E.t) * .6;
        E.move([2.2, 3, 3.2], [1.8, 2.8, 2.7], [0, 2.2, -3], [0, 2.1, -3], E.ease(u), 45); },
      (E, u) => { E.only('lab'); E.scene.background = new T.Color(0x9fb0bc).multiplyScalar(1 - u * .6); setRoom(E, { day: 14 });
        S.wheel.rotation.z = -E.t * 3 * (1 - u); S.rat.position.set(-.6, .3, 0); S.rat.rotation.set(0, -.4, 0);
        S.labLamp.material.color.set(0xffffff).multiplyScalar(1 - u * .7);
        E.move([-.5, 2.6, 0], [-.4, 2.5, -.4], [-.2, 2, -3], [-.4, 2, -3], E.ease(u), 45); E.fade = E.ss(.6, 1, u) * .5; }
    ]
  ];

  function setup(E) {
    T = E.THREE;
    const hemi = new T.HemisphereLight(0xd6e8ff, 0x4a3b2a, .5); E.scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff0d8, .95); sun.position.set(6, 12, 10); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, far: 60 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006;
    E.scene.add(sun); E.scene.add(sun.target);
    buildRoom(E); buildLab(E);
  }
  return { setup, beats };
})();
