/* Jacob builds a trebuchet (build format). Set: the backyard (E.buildWorld, no river). Trebuchet frame centred at (TX, TZ) = (0, -1),
   throwing toward +x (over the fence at x = 12 into the neighbor's pool at x = 19).
   Real reference (How It Works "How did trebuchets work?", USC Illumin "The trebuchet", Science Buddies / Make trebuchet notes,
   arXiv 2502.19442 "The swinging counterweight trebuchet"): a counterweight trebuchet = a raised FRAME (two A-frames on a timber base,
   braced in triangles) carrying an AXLE (the PIVOT) with a long BEAM mounted off centre on it; the long throwing arm is about four times
   the short arm; a heavy COUNTERWEIGHT box on the short arm falls and whips the long arm up; a SLING (two ropes and a pouch) hangs from
   the tip and roughly doubles the throwing radius; before the throw the sling lies in a GUIDE CHUTE (trough) under the frame and is
   dragged along it; a TRIGGER (hook on the arm + pin through a bracket, pulled out with a rope) holds the arm down until release;
   a HINGED counterweight hangs from a pin so it drops more straight down, which wastes less energy and rocks the frame less.
   Our scale (backyard, real proportions): pivot height 3.0 m, oak-coloured 6x6 timbers (0.15 m), base 5.6 x 3.2 m, beam 5.0 m tapered
   (long arm 4.0 m : short arm 1.0 m = 4:1), steel axle 90 mm, counterweight box 0.8 m with rocks, sling 1.8 m, pumpkin 0.42 m.
   STAGE CHAIN (one visible change each):
     0 plank on a log (seesaw), pumpkin on one end                   -> Jacob jumps on, pumpkin pops, rolls back onto his foot
     1 + timber base, two A-frames, axle on top, beam hung on the axle (plank becomes the beam; cup on the tip)
     2   rope on the short end: Jacob yanks, beam barely moves
     3 + box of rocks on the short end (counterweight): drops, long end whips up
     4   Jacob lets go of the cocked arm -> it whips up right past his face
     5 + trigger: bracket with a pin on the base, hook on the arm, pull rope
     6   fire: pumpkin pops straight up out of the cup and lands on the frame (splat)
     7 + sling: two ropes + leather pouch from the tip (cup removed)
     8   fire: sling drags in the grass and tangles on the base, arm stops
     9 + guide chute: smooth trough under the beam; fire, the sling slides along it
    10   fixed box swings in an arc, frame rocks and hops, pumpkin lands short
    11 + hinged counterweight: box re-hung on a pin with iron straps, hangs straight
    12   hero throw: box drops straight, pumpkin over the fence into the neighbor's pool */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w, n) => E.word(bi, w, n);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const RD = d => d * Math.PI / 180;
  const TX = 0, TZ = -1, H = 3.0, LA = 4.0, LS = 1.0, PHI0 = 222.5, LSL = 1.8, PR = .21;
  const POOLT = [19, .32, -1];
  let M;
  const BGU = () => THREE.BufferGeometryUtils;
  function Merger() { const list = []; return {
    bar(a, b, w, d) { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(); const g = new T.BoxGeometry(w, L, d || w);
      g.applyMatrix4(new T.Matrix4().compose(V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), v.normalize()), V3(1, 1, 1))); list.push(g); },
    box(w, h, d, x, y, z) { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); list.push(g); },
    done(parent, mat) { if (!list.length) return null; const U = BGU(); let g = null;
      if (U && U.mergeBufferGeometries) g = U.mergeBufferGeometries(list.map(q => { q = q.index ? q.toNonIndexed() : q; if (q.attributes.uv2) q.deleteAttribute('uv2'); return q; }), false);
      if (!g) { list.forEach(q => E.mesh(q, mat, parent, 0, 0, 0)); return null; } return E.mesh(g, mat, parent, 0, 0, 0); } }; }
  const box = (g, w, h, d, r, mat, x, y, z) => E.mesh(K.bevelBox(w, h, d, r), mat, g, x, y, z);
  const tube = (g, a, b, r, mat, seg) => { const v = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length();
    const m = E.mesh(new T.CylinderGeometry(r, r, L, seg || 12), mat, g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); return m; };
  const setTube = (m, a, b) => { const v = V3(b.x - a.x, b.y - a.y, b.z - a.z), L = Math.max(.001, v.length()); m.visible = true; m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); m.scale.set(1, L, 1); };
  const line = (mat, r) => { const m = new T.Mesh(new T.CylinderGeometry(r || .012, r || .012, 1, 8), mat); m.castShadow = true; E.scene.add(m); m.visible = false; return m; };

  function mats() {
    M = {
      oak: K.real('wood', 0x9a7652, { repeat: [1, 1], dirt: .3 }), oakD: K.real('wood', 0x7a5a3c, { repeat: [1, 1], dirt: .35 }), plank: K.real('wood', 0xb08a60, { repeat: [1, 1], dirt: .2 }),
      iron: K.real('metal', 0x3d4045, { dirt: .3 }), rust: K.real('rust', 0x5a4a40), steel: K.real('metal', 0xa8aeb4, { dirt: .1 }), rope: K.real('fabric', 0xc9b48a, { repeat: [1, 8] }),
      leather: K.real('leather', 0x6b4528), rock: K.real('concrete', 0x8d8a84, { dirt: .4 }), rock2: K.real('concrete', 0x6f6c66, { dirt: .5 }), bark: K.real('wood', 0x5d4430, { repeat: [2, 1], dirt: .5 }),
      pump: new T.MeshStandardMaterial({ roughness: .55, map: E.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#d8741c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { const g = c.createLinearGradient(i * w / 10, 0, (i + 1) * w / 10, 0); g.addColorStop(0, 'rgba(120,50,10,.45)'); g.addColorStop(.5, 'rgba(255,170,70,.25)'); g.addColorStop(1, 'rgba(120,50,10,.45)'); c.fillStyle = g; c.fillRect(i * w / 10, 0, w / 10, h); } for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(250,200,120,${E.R2(0, .15)})`; c.fillRect(E.R2(0, w), E.R2(0, h), 2, E.R2(2, 8)); } }) }),
      stem: K.real('wood', 0x6a6a3a, { repeat: [1, 1] }), gut: E.std(0xe89a3a, { roughness: .7 }),
    };
  }
  /* ---------- pumpkin: ribbed, slightly flattened, curved stem ---------- */
  function pumpkin() {
    const g = new T.Group(); const geo = new T.SphereGeometry(PR, 48, 32), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rib = 1 - .07 * Math.pow(Math.abs(Math.sin(a * 5)), .6), k = rib * (1 - .1 * Math.pow(Math.abs(y / PR), 3));
      p.setXYZ(i, x * k, y * .82 - (y > PR * .75 ? (y - PR * .75) * .9 : 0) + (y < -PR * .8 ? (-PR * .8 - y) * .6 : 0), z * k); }
    geo.computeVertexNormals(); E.mesh(geo, M.pump, g, 0, 0, 0);
    const st = tube(g, [0, PR * .7, 0], [.02, PR * .7 + .09, .015], .022, M.stem, 8); E.mesh(new T.CylinderGeometry(.028, .035, .03, 10), M.stem, g, 0, PR * .7, 0);
    return g;
  }
  /* ---------- counterweight box: plank walls, iron corner straps, rocks heaped on top; origin = the hanging point ---------- */
  function cwBox(drop) {
    const g = new T.Group(), b = new T.Group(); b.position.y = -drop; g.add(b); const s = .8, h = .75;
    { const P = new Merger(); for (let i = 0; i < 5; i++) { const y = -h / 2 + .075 + i * .15; [-1, 1].forEach(q => { P.box(s, .14, .04, 0, y, q * (s / 2 - .02)); P.box(.04, .14, s - .08, q * (s / 2 - .02), y, 0); }); } P.box(s, .04, s, 0, -h / 2 + .02, 0); P.done(b, M.plank); }
    { const P = new Merger(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => P.box(.07, h + .02, .07, q[0] * (s / 2 - .01), 0, q[1] * (s / 2 - .01))); [-.28, .28].forEach(y => { P.box(s + .03, .05, .015, 0, y, s / 2 + .005); P.box(s + .03, .05, .015, 0, y, -s / 2 - .005); P.box(.015, .05, s + .03, s / 2 + .005, y, 0); P.box(.015, .05, s + .03, -s / 2 - .005, y, 0); }); P.done(b, M.iron); }
    const bp = []; [-.28, .28].forEach(y => [-.3, -.1, .1, .3].forEach(x => { bp.push([x, y, s / 2 + .015]); bp.push([x, y, -s / 2 - .015]); })); K.bolts(b, bp, .014);
    for (let i = 0; i < 11; i++) { const r = E.R2(.1, .17); const m = E.mesh(new T.DodecahedronGeometry(r, 0), i % 2 ? M.rock : M.rock2, b, E.R2(-.25, .25), h / 2 - .06 + E.R2(-.02, .06), E.R2(-.25, .25)); m.rotation.set(E.R2(0, 3), E.R2(0, 3), 0); m.scale.y = .8; }
    const lb = K.decal('ROCKS', .3, .1, '#e8dcc4', '#3a2a1a'); lb.position.set(0, .12, s / 2 + .025); b.add(lb);
    // hanging straps up to the hanging point
    [-1, 1].forEach(q => { box(g, .06, drop - h / 2 + .05, .02, .005, M.iron, 0, -(drop - h / 2) / 2 + .02, q * (s / 2 + .03)); E.mesh(new T.TorusGeometry(.05, .015, 8, 16), M.iron, g, 0, 0, q * (s / 2 + .03)).rotation.y = Math.PI / 2; });
    return g;
  }

  function trebuchet() {
    const tre = S.tre = K.prop(new T.Group()); tre.position.set(TX, 0, TZ);
    // base: outer rails, inner sills, cross ties
    const base = S.base = new T.Group(); tre.add(base);
    { const P = new Merger(); [-1.6, 1.6].forEach(z => P.box(5.6, .16, .16, -.4, .08, z)); [-.75, .75].forEach(z => P.box(5.6, .16, .16, -.4, .08, z));
      [-3.12, -2.72, -1.6, 1.6, 2.3].forEach(x => P.box(.16, .14, 3.36, x, .23, 0)); P.done(base, M.oakD); }
    const bb = []; [-3.12, -1.6, 1.6, 2.3].forEach(x => [-1.6, -.75, .75, 1.6].forEach(z => bb.push([x, .305, z]))); K.bolts(base, bb, .022);
    const dc = K.decal('JACOB SIEGE WORKS', 1.5, .13, '#3a2a1a', '#e8d2a8'); dc.position.set(.2, .08, 1.69); base.add(dc);
    // A-frames, side braces, bearing blocks
    const af = S.af = new T.Group(); tre.add(af);
    { const P = new Merger(); [-.75, .75].forEach(z => { P.bar([-1.6, .16, z], [0, H - .12, z], .15); P.bar([1.6, .16, z], [0, H - .12, z], .15); P.bar([-.9, 1.4, z], [.9, 1.4, z], .12, .1); P.bar([-.5, 2.15, z], [.5, 2.15, z], .1, .09); });
      [-1, 1].forEach(s => { P.bar([0, 2.35, s * .75], [0, .16, s * 1.6], .12); P.bar([-1.1, .16, s * 1.6], [-.25, 2.0, s * .75], .1); P.bar([1.1, .16, s * 1.6], [.25, 2.0, s * .75], .1); }); P.done(af, M.oak); }
    const ab = []; [-.75, .75].forEach(z => { [[-.9, 1.4], [.9, 1.4], [-.5, 2.15], [.5, 2.15]].forEach(q => ab.push([q[0], q[1], z + (z > 0 ? .08 : -.08)])); }); K.bolts(af, ab, .022);
    [-.75, .75].forEach(z => { box(af, .34, .24, .26, .02, M.oakD, 0, H - .1, z); box(af, .4, .05, .3, .01, M.iron, 0, H + .045, z); [-1, 1].forEach(s => E.mesh(new T.CylinderGeometry(.03, .03, .07, 6), M.iron, af, s * .15, H + .08, z)); });
    // axle (the pivot)
    const ax = S.axle = new T.Group(); tre.add(ax); { const a = E.mesh(new T.CylinderGeometry(.045, .045, 2.0, 32), M.steel, ax, 0, H, 0); a.rotation.x = Math.PI / 2;
      [-1, 1].forEach(s => { const n = E.mesh(new T.CylinderGeometry(.075, .075, .05, 6), M.iron, ax, 0, H, s * 1.0); n.rotation.x = Math.PI / 2; const w = E.mesh(new T.CylinderGeometry(.1, .1, .015, 24), M.steel, ax, 0, H, s * .96); w.rotation.x = Math.PI / 2; }); }
    // beam: tapered timber, iron bands, tip cap + ring
    const bm = S.bm = new T.Group(); bm.position.set(0, H, 0); tre.add(bm);
    { const g = new T.BoxGeometry(5.0, .26, .2, 40, 1, 1), p = g.attributes.position; g.translate(1.5, 0, 0);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = x > 0 ? E.lp(1, .55, x / 4) : E.lp(1, .85, -x / 1); p.setY(i, p.getY(i) * k); p.setZ(i, p.getZ(i) * (x > 0 ? E.lp(1, .7, x / 4) : 1)); } g.computeVertexNormals(); E.mesh(g, M.oak, bm, 0, 0, 0); }
    [-.85, -.25, .25, 1.4, 2.6, 3.7].forEach(x => { const k = x > 0 ? E.lp(1, .55, x / 4) : E.lp(1, .85, -x), kz = x > 0 ? E.lp(1, .7, x / 4) : 1; box(bm, .07, .26 * k + .02, .2 * kz + .02, .006, M.iron, x, 0, 0); });
    { const bp = []; [-.85, .25, 1.4, 2.6].forEach(x => { bp.push([x, .05, .11]); bp.push([x, -.05, .11]); bp.push([x, .05, -.11]); bp.push([x, -.05, -.11]); }); K.bolts(bm, bp, .016); }
    box(bm, .16, .17, .16, .01, M.iron, 3.93, 0, 0); S.ring = E.mesh(new T.TorusGeometry(.045, .012, 8, 18), M.iron, bm, 4.03, 0, 0);
    E.mesh(new T.CylinderGeometry(.13, .13, .24, 32), M.iron, bm, 0, 0, 0).rotation.x = Math.PI / 2;   // hub around the axle
    // cup on the tip (stages 1-6)
    S.cup = new T.Group(); S.cup.position.set(3.75, .1, 0); bm.add(S.cup);
    { const c = E.mesh(K.lathe([[0, 0], [.16, 0], [.2, .16], [.19, .16], [.15, .02], [0, .02]], 32), M.plank, S.cup, 0, 0, 0); c.material = M.plank; [.04, .12].forEach(y => E.mesh(new T.TorusGeometry(.155 + y * .25, .008, 6, 32), M.iron, S.cup, 0, y, 0).rotation.x = Math.PI / 2); }
    // trigger hook on the beam
    S.hook = new T.Group(); S.hook.position.set(3.55, -.1, 0); bm.add(S.hook); box(S.hook, .1, .08, .06, .01, M.iron, 0, 0, 0); { const h = E.mesh(new T.TorusGeometry(.06, .016, 8, 18, Math.PI * 1.3), M.iron, S.hook, 0, -.09, 0); h.rotation.z = Math.PI * .85; }
    // fixed counterweight (stages 3-10) hangs under the short end
    S.cwF = cwBox(.62); S.cwF.position.set(-LS, 0, 0); bm.add(S.cwF);
    // hinged counterweight (stage 11+) lives in the frame group, placed at the short-end pin every frame
    S.cwH = cwBox(.72); tre.add(S.cwH); { const pin = E.mesh(new T.CylinderGeometry(.03, .03, 1.02, 16), M.steel, S.cwH, 0, 0, 0); pin.rotation.x = Math.PI / 2; [-1, 1].forEach(s => box(S.cwH, .16, .2, .02, .005, M.iron, 0, -.05, s * .45)); }
    // trigger bracket on the base (pin through the hook when cocked)
    S.trig = new T.Group(); tre.add(S.trig);
    { S.bm.rotation.z = RD(PHI0); tre.updateMatrixWorld(true); const hp = tre.worldToLocal(S.hook.localToWorld(V3(0, -.12, 0))); S.trigP = hp; S.trig.position.set(hp.x, 0, 0);
      box(S.trig, .3, .1, .4, .01, M.oakD, 0, .35, 0); [-1, 1].forEach(s => box(S.trig, .12, hp.y - .25, .025, .006, M.iron, 0, (hp.y + .4) / 2, s * .09)); K.bolts(S.trig, [[-.08, .41, .15], [.08, .41, .15], [-.08, .41, -.15], [.08, .41, -.15]], .018);
      S.pin = new T.Group(); S.trig.add(S.pin); S.pin.position.set(0, hp.y, 0); const p = E.mesh(new T.CylinderGeometry(.02, .02, .4, 12), M.steel, S.pin, 0, 0, .05); p.rotation.x = Math.PI / 2; E.mesh(new T.TorusGeometry(.04, .01, 6, 14), M.steel, S.pin, 0, 0, .28);
      const wl = K.decal('PULL', .16, .06, '#d9a51e', '#1b1d22'); wl.position.set(.152, .45, 0); wl.rotation.y = Math.PI / 2; S.trig.add(wl); }
    // guide chute (stage 9+): smooth trough under the beam
    S.chute = new T.Group(); tre.add(S.chute);
    { const L = 3.0, cx = -1.65; box(S.chute, L, .04, .52, .01, M.plank, cx, .33, 0); [-1, 1].forEach(s => box(S.chute, L, .14, .04, .01, M.plank, cx, .39, s * .27)); [-2.72, -1.6, -.6].forEach(x => box(S.chute, .14, .1, .6, .01, M.oakD, x, .26, 0));
      for (let i = 0; i < 9; i++) E.mesh(new T.CylinderGeometry(.008, .008, .01, 6), M.iron, S.chute, cx - L / 2 + .2 + i * .33, .355, (i % 2 ? .2 : -.2)); }
  }
  function props() {
    // seesaw: log + plank (stage 0)
    const ss = S.ss = K.prop(new T.Group()); ss.position.set(TX, 0, TZ);
    { const lg = E.mesh(new T.CylinderGeometry(.18, .19, 1.0, 24), M.bark, ss, 0, .18, 0); lg.rotation.x = Math.PI / 2; [-1, 1].forEach(s => { const e = E.mesh(new T.CircleGeometry(.18, 24), K.real('wood', 0xc9a476), ss, 0, .18, s * .501); e.rotation.y = s > 0 ? 0 : Math.PI; }); }
    S.plank = new T.Group(); S.plank.position.set(0, .385, 0); ss.add(S.plank); box(S.plank, 3.0, .05, .3, .008, M.plank, 0, 0, 0); for (let i = 0; i < 3; i++) box(S.plank, 3.0, .004, .005, .001, M.oakD, 0, .026, -.1 + i * .1);
    S.pk = K.prop(pumpkin()); S.pk2 = K.prop(pumpkin());
    // sling: ropes + pouch
    S.sl = [line(M.rope, .011), line(M.rope, .011)]; S.pouch = K.prop(new T.Group());
    { const g = new T.SphereGeometry(.26, 24, 12, 0, Math.PI * 2, Math.PI * .55, Math.PI * .45); const m = E.mesh(g, M.leather, S.pouch, 0, .12, 0); m.material = M.leather.clone(); m.material.side = T.DoubleSide;
      [-1, 1].forEach(s => E.mesh(new T.TorusGeometry(.03, .008, 6, 12), M.iron, S.pouch, s * .25, .1, 0)); }
    S.rp = line(M.rope, .012); S.tr = line(M.rope, .009);   // hand rope, trigger rope
    const Pp = (n, o) => { const q = E.particles(n, o); E.scene.add(q.pts); q.pts.visible = false; return q; };
    S.chunks = Pp(90, { color: 0xe07a1c, size: .07, opacity: 1 }); S.seeds = Pp(60, { color: 0xf3e2b0, size: .035, opacity: 1 }); S.grass = Pp(80, { color: 0x6aa84a, size: .05, opacity: 1 });
    S.nb = E.person({ real: true, shirt: 0xd96a3a, pants: 0x4a5560, shoes: 0x3a2a1e, hair: 0x9a9a94, skin: 0xd8a985 }); K.outline(S.nb.root, .008); E.scene.add(S.nb.root); S.nb.root.visible = false;
  }
  function setup() { T = E.THREE; K = E.buildWorld(E, {}); mats(); trebuchet(); props(); }

  /* ---------- state ----------
     st stage; o.base/o.af/o.axle/o.beam 0..1 build-in, o.phi beam angle (deg, long arm direction), o.cw fixed box 0..1 (drop-in),
     o.hinge 0..1 (re-hang), o.swing hinged box swing (rad), o.trig 0..1, o.pin 0..1 pulled out, o.chute 0..1, o.rock frame rock (rad), o.hop */
  function setT(st, o) {
    o = o || {}; S.tre.visible = st >= 1; if (!S.tre.visible) return;
    const k = (v) => v == null ? 1 : v;
    S.tre.rotation.z = o.rock || 0; S.tre.position.y = Math.max(0, o.hop || 0);
    const bk = k(o.base); S.base.visible = bk > 0; S.base.position.x = (1 - E.easeOutBack(bk, 1.1)) * -6;
    const ak = k(o.af); S.af.visible = ak > 0; S.af.scale.set(1, Math.max(.01, E.easeOutBack(ak, 1.2)), 1);
    const xk = k(o.axle); S.axle.visible = xk > 0; S.axle.position.y = (1 - E.easeOutBack(xk, 1.3)) * 2.5;
    const mk = k(o.beam); S.bm.visible = mk > 0; S.bm.position.y = H + (1 - E.easeOutBack(mk, 1.2)) * 2.8;
    S.bm.rotation.z = RD(o.phi == null ? PHI0 : o.phi);
    S.cup.visible = st <= 6; S.hook.visible = st >= 5;
    const cw = st >= 3 && st <= 10 ? k(o.cw) : 0; S.cwF.visible = cw > 0; S.cwF.position.y = (1 - E.easeOutBack(cw, 1.2)) * 2.6; S.cwF.rotation.z = 0;
    // fixed box hangs from the beam but keeps hanging roughly downward through a short strap (it swings with the beam angle)
    const ph = RD(o.phi == null ? PHI0 : o.phi); S.cwF.rotation.z = -(ph - Math.PI * 1.5) * .0;
    const hk = st >= 11 ? k(o.hinge) : 0; S.cwH.visible = hk > 0;
    if (hk > 0) { const px = Math.cos(ph + Math.PI) * LS, py = H + Math.sin(ph + Math.PI) * LS; S.cwH.position.set(px, py + (1 - E.easeOutBack(hk, 1.2)) * 2.0, 0); S.cwH.rotation.z = o.swing || 0; }
    const tk = st >= 5 ? k(o.trig) : 0; S.trig.visible = tk > 0; S.trig.scale.setScalar(Math.max(.01, E.easeOutBack(tk, 1.3)));
    S.pin.position.z = (o.pin || 0) * .45;
    const ck = st >= 9 ? k(o.chute) : 0; S.chute.visible = ck > 0; S.chute.position.x = (1 - E.easeOutBack(ck, 1.05)) * -5.5;
    S.tre.updateMatrixWorld(true); return S;
  }
  const tipW = () => S.bm.localToWorld(V3(4.03, 0, 0));
  const shortW = () => S.bm.localToWorld(V3(-LS, 0, 0));
  const local = (x, y, z) => S.tre.localToWorld(V3(x, y, z));
  // full throw: beam angle after release of the trigger at tt = 0 (damped swing toward the counterweight-down rest, phi = 90)
  const swingPhi = (tt, damp, w) => tt <= 0 ? PHI0 : 90 + (PHI0 - 90) * Math.exp(-(damp || 1.0) * tt) * Math.cos((w || 3.4) * tt);
  const relT = (damp, w) => { for (let t = 0; t < 2; t += .005) if (swingPhi(t, damp, w) <= 72) return t; return .6; };
  /* sling + pumpkin during a throw. tt = time since fire; mode 'chute' | 'grass' | 'stuck'; target [x,y,z] landing point; dur flight time */
  function throwSling(tt, mode, target, dur, apex) {
    const tip = tipW(), base = local(0, 0, 0), bed = mode === 'chute' ? .44 : .2, tr = S.tr0;
    const psi0 = 0; let pouch;
    if (mode === 'stuck' && tt > .25) { pouch = local(-3.05, .32, .05); }
    else if (tt < tr) { const by = bed + (mode === 'chute' ? S.tre.position.y : 0), h = tip.y - by;
      if (h < LSL) pouch = V3(tip.x + Math.sqrt(LSL * LSL - h * h), by, tip.z);
      else { let tl = 0; for (let t2 = 0; t2 < tr; t2 += .004) { if (H + Math.sin(RD(swingPhi(t2, S.dmp, S.w))) * 4.03 - bed >= LSL) { tl = t2; break; } }
        const ph = RD(swingPhi(tt, S.dmp, S.w)), psi = E.lp(-Math.PI / 2, ph + RD(10), E.smooth(E.cl((tt - tl) / Math.max(.05, tr - tl), 0, 1)));
        pouch = V3(tip.x + Math.cos(psi) * LSL, Math.max(by, tip.y + Math.sin(psi) * LSL), tip.z); } }
    else { const ph = RD(swingPhi(tt, S.dmp, S.w)), psi = ph + RD(10) - Math.min(1, (tt - tr) * 2) * .5; pouch = V3(tip.x + Math.cos(psi) * LSL, Math.max(.2, tip.y + Math.sin(psi) * LSL), tip.z); }
    S.pouch.visible = true; S.pouch.position.copy(pouch); S.pouch.rotation.set(0, 0, tt > 0 ? Math.atan2(tip.y - pouch.y, tip.x - pouch.x) - Math.PI / 2 : 0);
    [-1, 1].forEach((s, i) => setTube(S.sl[i], tip, pouch.clone().add(V3(0, .1, s * .22))));
    if (mode === 'stuck') { S.pk.visible = true; S.pk.position.copy(pouch).add(V3(0, .18, 0)); return; }
    if (tt < tr) { S.pk.visible = true; S.pk.position.copy(pouch).add(V3(0, .16, 0)); S.pk.rotation.set(0, 0, -tt * 6); return; }
    const ph1 = RD(swingPhi(tr, S.dmp, S.w)), tip1 = local(Math.cos(ph1) * 4.03, H + Math.sin(ph1) * 4.03, 0), ps1 = ph1 + RD(10), p0 = V3(tip1.x + Math.cos(ps1) * LSL, Math.max(.2, tip1.y + Math.sin(ps1) * LSL) + .16, tip1.z);
    const u = E.cl((tt - tr) / dur, 0, 1); S.pk.visible = true;
    S.pk.position.set(E.lp(p0.x, target[0], u), E.lp(p0.y, target[1], u) + apex * 4 * u * (1 - u), E.lp(p0.z, target[2], u)); S.pk.rotation.set(tt * 3, 0, -tt * 9);
    return u;
  }
  function splat(at, age) {   // pumpkin bursts into chunks and seeds
    if (age < 0 || age > 1.6) return; S.chunks.pts.visible = S.seeds.pts.visible = true;
    const f = (q, sc) => { const tt = age * (.7 + q[3] * .5), a = q[0] * 6.283; return [at.x + Math.cos(a) * (1 + q[1] * 2) * tt * sc, Math.max(.02, at.y + (1.5 + q[2] * 3) * tt * sc - 4.9 * tt * tt), at.z + Math.sin(a) * (1 + q[1] * 2) * tt * sc]; };
    S.chunks.set(q => f(q, 1)); S.seeds.set(q => f(q, .8));
  }

  const head = p => p.head.getWorldPosition(V3());
  const look = (p, t, fov) => E.look(p[0], p[1], p[2], t[0], t[1], t[2], fov || 50);
  const mv = (p0, p1, t0, t1, u, fov) => E.move(p0, p1, t0, t1, u, fov || 50);
  const J = (x, z, ry, pose, face, y) => K.jacob(x, z, ry, pose || 'stand', face || 'calm', E.t, y);
  function faceCam(j, d, off, dy) { const h = head(j), ry = j.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), r = V3(f.z, 0, -f.x); look([h.x + f.x * d + r.x * (off || 0), h.y + (dy || .06), h.z + f.z * d + r.z * (off || 0)], [h.x, h.y - .04, h.z], 42); }
  const fwdPt = (x, z, ry, d, y, side) => V3(x + Math.sin(ry) * d + Math.cos(ry) * (side || 0), y, z + Math.cos(ry) * d - Math.sin(ry) * (side || 0));
  // station where Jacob holds the cocked arm by a rope (behind the frame), and the trigger station
  const HOLD = [TX - 4.7, TZ + .6], HRY = Math.PI / 2;
  const TS = [TX - 3.55, TZ + 1.95], TRY = 2.62;
  function holdRope(j, w) { const pL = fwdPt(HOLD[0], HOLD[1], HRY, .42, 1.0, .07), pR = fwdPt(HOLD[0], HOLD[1], HRY, .42, 1.0, -.07); return [pL, pR]; }
  function trigRope(pull) { const pinEnd = local(S.trigP.x, S.trigP.y, .28 + (pull || 0) * .45), hp = fwdPt(TS[0], TS[1], TRY, .44, 1.0); setTube(S.tr, pinEnd, hp); return hp; }
  // seesaw state: plank angle (rad, + = left end down)
  const SS0 = -Math.asin(.36 / 1.5);
  function seesaw(th) { S.ss.visible = true; S.plank.rotation.z = th; S.ss.updateMatrixWorld(true); }
  const plankY = (x, th) => .41 + Math.tan(-th) * 0 + (x - TX) * Math.sin(-th) * -1 * -1;

  const beats = [
    [ // 0 Your friend Jacob wants to throw a pumpkin over the fence. He puts a plank on a log and
      (E, u, s) => { seesaw(SS0); const px = TX + 1.25; S.pk.visible = true; S.pk.position.set(px, .385 + .025 + (1.25) * Math.sin(SS0) + PR * .8, TZ); S.pk.rotation.set(0, 0, 0);
        const j = J(TX - 2.3, TZ + .3, 1.2, 'stand', 'happy'); j.act('point', E.t - W(0, 'fence') + .1, { dir: [.75, .45, .45] });
        mv([TX - 1.0, 1.4, TZ + 6.6], [TX - .7, 1.5, TZ + 6.3], [TX - .4, .8, TZ], [TX - .2, .9, TZ], E.smooth(u), 58); },
      // jumps on one end. Boom, he has a catapult. The pumpkin flops off... and
      (E, u, s) => { const tj = W(0, 'jumps') + .45, tl = tj + .42, tf = tl + .02;
        const th = E.t < tf ? SS0 : E.lp(SS0, -SS0, E.easeOutBack(E.cl((E.t - tf) / .22, 0, 1), .6)) + E.wobble(E.t - tf - .22, .02, 3, 4); seesaw(th);
        // Jacob: crouch, take off, land on the raised left end, ride it down
        const lx = TX - 1.38, endY = (t2) => .41 - 1.38 * Math.sin(t2) + .02, x = E.t < tj ? TX - 2.3 : E.lp(TX - 2.3, lx, E.smooth(E.cl((E.t - tj) / (tl - tj), 0, 1)));
        const y = E.t < tj ? 0 : E.t < tl ? (() => { const v = (E.t - tj) / (tl - tj); return E.lp(0, endY(SS0), v) + .55 * 4 * v * (1 - v); })() : endY(th);
        const j = J(x, TZ, Math.PI / 2, 'stand', E.t > tl + .3 ? 'proud' : 'focus', Math.max(0, y)); j.act('jump', E.t - tj, { land: tl - tj });
        // pumpkin: pops off the rising end, lands back on the plank, starts rolling down toward Jacob
        const tp = tf + .1, pk = S.pk; pk.visible = true; let p;
        if (E.t < tp) p = V3(TX + 1.25, .41 + 1.25 * Math.sin(th) * -1 * -1 + PR * .8, TZ);
        else { const tt = E.t - tp, fly = .62; if (tt < fly) p = V3(TX + 1.25 + tt * .5, .41 + 1.25 * Math.sin(-SS0) + PR * .8 + 2.6 * tt - 4.9 * tt * tt, TZ); else { const rr = Math.min(2.4, .6 * (tt - fly) * (tt - fly) * 1.8); const x2 = TX + 1.56 - rr; p = V3(x2, .41 + (x2 - TX) * Math.sin(-SS0) * -1 * -1 + PR * .8, TZ); pk.rotation.z = rr / PR; } }
        if (E.t >= tp) { const x2 = p.x; p.y = Math.max(p.y, .41 + (x2 - TX) * Math.sin(th) + PR * .8); }
        pk.position.copy(p);
        if (E.t > tf && E.t < tf + .25) E.shake = .05;
        mv([TX - .3, 1.4, TZ + 6.2], [TX - .2, 1.5, TZ + 5.9], [TX - .4, .8, TZ], [TX - .3, .9, TZ], E.smooth(u), 58); },
      // rolls onto his foot. [sighs] Jacob. Come on, bro.
      (E, u, s) => { seesaw(-SS0); const lx = TX - 1.38, yJ = .41 + 1.38 * Math.sin(-SS0) * 0 + .02; const tFoot = W(0, 'foot') - .05;
        // plank: left end down (on the grass), pumpkin rolls down to his foot and stops
        const t0 = W(0, 'rolls') - .2, x2 = E.t < tFoot ? E.lp(TX + .4, lx + .35, E.smooth(E.cl((E.t - t0) / (tFoot - t0), 0, 1))) : lx + .35 + E.wobble(E.t - tFoot, .03, 2, 4);
        S.pk.visible = true; S.pk.position.set(x2, .41 + (x2 - TX) * Math.sin(-SS0) + PR * .8, TZ); S.pk.rotation.set(0, 0, (TX + .4 - x2) / PR);
        const yj = .41 + (lx - TX) * Math.sin(-SS0) + .02;
        const j = J(lx - .05, TZ, Math.PI / 2 + (E.t > W(0, 'Jacob', 1) - .4 ? .9 : 0) * E.smooth(E.cl((E.t - W(0, 'Jacob', 1) + .4) / .5, 0, 1)), 'stand', E.t > tFoot ? (E.t > W(0, 'Jacob', 1) - .3 ? 'tired' : 'pain') : 'calm', Math.max(0, yj));
        if (E.t < W(0, 'Jacob', 1) - .1) { if (E.t > tFoot) j.act('flinch', E.t - tFoot); } else j.act('facepalm', E.t - W(0, 'Come') + .1, { side: 'L' });
        const k = E.smooth(E.cl((E.t - tFoot - .5) / 1.2, 0, 1)), h = head(j);
        look([E.lp(lx + 2.4, h.x + Math.sin(j.root.rotation.y) * 1.7, k), E.lp(1.1, h.y + .05, k), E.lp(TZ + 3.2, h.z + Math.cos(j.root.rotation.y) * 1.7, k)], [E.lp(lx + .3, h.x, k), E.lp(.4, h.y - .04, k), E.lp(TZ, h.z, k)], E.lp(46, 42, k)); }
    ],
    [ // 1 So he builds a tall wooden frame with an axle on top and hangs a long beam on it.
      (E, u, s) => { const tb = W(1, 'builds'), tx = W(1, 'axle'), th = W(1, 'hangs');
        setT(1, { base: E.cl((E.t - tb + .3) / .6, 0, 1), af: E.cl((E.t - tb - .2) / 1.0, 0, 1), axle: E.cl((E.t - tx) / .6, 0, 1), beam: E.cl((E.t - th) / .9, 0, 1), phi: PHI0 + E.wobble(E.t - th - .9, 2.5, 1.2, 2.5) });
        [tb + .3, tb + .8, tx + .6, th + .9].forEach(tl => { if (E.t > tl && E.t < tl + .12) E.shake = .05; });
        if (E.t > th + .9 && E.t < th + 2.0) K.dust(V3(TX - 2.95, 0, TZ), .4, E.t);
        const j = J(TX + 2.0, TZ + 3.0, -2.5, 'stand', 'focus'); j.act('present', E.t - W(1, 'frame'), { side: 'R' });
        mv([TX + .4, 2.3, TZ + 11.0], [TX + .2, 2.6, TZ + 10.5], [TX - .3, 2.2, TZ], [TX - .3, 2.4, TZ], E.smooth(u), 56); },
      // This is the pivot.
      (E, u, s) => { setT(1); const a = local(0, H, .75); const k = E.smooth(u);
        look([a.x + 1.4 - k * .3, a.y + .35, a.z + 1.5 - k * .2], [a.x - .1, a.y, a.z - .3], 44); }
    ],
    [ // 2 But he has to yank the short end down by hand,
      (E, u, s) => { const tp = W(2, 'yank'); const pull = E.cl((E.t - tp) / .9, 0, 1), dphi = -3 * E.smooth(pull) + Math.sin(E.t * 6) * .4 * pull; setT(2, { phi: PHI0 + dphi });
        S.pk.visible = true; S.pk.position.copy(S.cup.localToWorld(V3(0, .12 + PR * .8, 0))); S.pk.rotation.set(0, 0, 0);
        const jx = TX + 2.1, jz = TZ + .55, jry = -Math.PI / 2; const hp = fwdPt(jx, jz, jry, .44, 1.05);
        setTube(S.rp, shortW(), hp); const j = J(jx, jz, jry, 'stand', 'pain'); j.act('pull', E.t - tp + .2, { at: hp });
        mv([TX + 3.0, 1.7, TZ + 6.2], [TX + 2.8, 1.9, TZ + 6.0], [TX + 1.2, 2.0, TZ], [TX + 1.1, 2.3, TZ], E.smooth(u), 56); },
      // and the beam barely moves.
      (E, u, s) => { setT(2, { phi: PHI0 - 3 + Math.sin(E.t * 6) * .4 }); S.pk.visible = true; S.pk.position.copy(S.cup.localToWorld(V3(0, .12 + PR * .8, 0)));
        const jx = TX + 2.1, jz = TZ + .55, jry = -Math.PI / 2; const hp = fwdPt(jx, jz, jry, .44, 1.05); setTube(S.rp, shortW(), hp);
        const j = J(jx, jz, jry, 'stand', 'pain'); j.act('pull', 2, { at: hp, strain: .4 });
        look([TX + .5, 2.4, TZ + 11.5], [TX - .4, 1.9, TZ], 56); }
    ],
    [ // 3 So he hangs a heavy box of rocks on the short end.
      (E, u, s) => { const tc = W(3, 'box'); setT(3, { cw: E.cl((E.t - tc + .2) / .8, 0, 1), phi: PHI0 + E.wobble(E.t - tc - .6, 1.8, 1.5, 3) });
        if (E.t > tc + .55 && E.t < tc + .7) E.shake = .06; const [pL, pR] = holdRope(); setTube(S.rp, tipW(), pL.clone().lerp(pR, .5));
        const j = J(HOLD[0], HOLD[1], HRY, 'stand', 'focus'); j.act('grip', E.t - W(3, 'So') - .5, { at: [pL, pR] });
        mv([TX - 1.0, 2.0, TZ + 9.0], [TX - .6, 2.4, TZ + 8.6], [TX - .4, 2.6, TZ], [TX + .1, 3.0, TZ], E.smooth(u), 56); },
      // This is the counterweight. Gravity pulls it down and the
      (E, u, s) => { const tg = W(3, 'pulls') - .15, tt = E.t - tg; setT(3, { phi: swingPhi(tt) }); const c = S.cwF.localToWorld(V3(0, -.62, 0));
        if (E.t < tg) { const [pL, pR] = holdRope(); setTube(S.rp, tipW(), pL.clone().lerp(pR, .5)); }
        const k = E.smooth(E.cl(tt / .9, 0, 1)), cp = V3(TX + .74 + 1.9, 3.1, TZ + 2.2);
        look([cp.x, E.lp(3.1, 2.2, k), cp.z], [E.lp(c.x, TX + .3, k), E.lp(c.y, 1.6, k), TZ], E.lp(46, 54, k)); },
      // long end whips up.
      (E, u, s) => { const tt = E.t - (W(3, 'pulls') - .15); setT(3, { phi: swingPhi(tt) }); if (tt > .3 && tt < .5) E.shake = .05;
        const j = J(HOLD[0], HOLD[1] + .3, HRY - .5, 'stand', 'shock'); j.act('flinch', E.t - W(3, 'long') + .2);
        mv([TX + 1.2, 3.0, TZ + 14.5], [TX + 1.0, 3.4, TZ + 14.8], [TX - .6, 3.6, TZ], [TX - .6, 3.9, TZ], E.smooth(u), 58); }
    ],
    [ // 4 But the second he lets go of the beam, it fires.
      (E, u, s) => { const tf = W(4, 'go') + .1, tt = E.t - tf; setT(4, { phi: swingPhi(tt) });
        const [pL, pR] = holdRope(); if (tt < 0) setTube(S.rp, tipW(), pL.clone().lerp(pR, .5)); else if (tt < .5) setTube(S.rp, tipW(), tipW().add(V3(-.2, -.6 + tt, 0)));
        const j = J(HOLD[0], HOLD[1], HRY, 'stand', tt > .05 ? 'shock' : 'focus'); if (tt < .05) j.act('grip', E.t - W(4, 'But') - .5, { at: [pL, pR] }); else j.act('flinch', tt - .05);
        if (tt > .25 && tt < .45) E.shake = .07;
        mv([TX - 6.2, 1.8, TZ + 5.2], [TX - 6.4, 2.0, TZ + 5.5], [TX - 3.2, 2.0, TZ], [TX - 3.0, 2.3, TZ], E.smooth(u), 56); },
      // Right past his face. That's an L.
      (E, u, s) => { const tt = E.t - (W(4, 'go') + .1); setT(4, { phi: swingPhi(tt) });
        const sw = W(4, "That's") + .1; const j = J(HOLD[0], HOLD[1], HRY + .5, 'stand', E.t > sw ? 'tired' : 'shock');
        if (E.t < sw) j.act('flinch', E.t - W(4, 'Right') + .3); else j.act('facepalm', E.t - sw - .6, { side: 'L' });
        faceCam(j, 1.7, .25); }
    ],
    [ // 5 So he adds a hook and a pin that hold the beam down
      (E, u, s) => { const th = W(5, 'hook'), tp = W(5, 'pin'); setT(5, { trig: E.cl((E.t - th + .3) / .7, 0, 1), pin: (1 - E.smooth(E.cl((E.t - tp - .1) / .5, 0, 1))) });
        S.hook.scale.setScalar(Math.max(.01, E.easeOutBack(E.cl((E.t - th) / .5, 0, 1))));
        const j = J(TS[0], TS[1], TRY, 'stand', 'focus'); const pe = local(S.trigP.x, S.trigP.y, .3); j.act('point', E.t - W(5, 'pin') + .1, { dir: [.25, -.35, .9] });
        mv([TX - 1.0, 1.1, TZ + 3.4], [TX - 1.2, 1.2, TZ + 3.1], [TX - 2.7, .5, TZ], [TX - 2.7, .55, TZ], E.smooth(u), 48); },
      // until he pulls a rope. This is the trigger.
      (E, u, s) => { setT(5); S.hook.scale.setScalar(1); const hp = trigRope(0); const j = J(TS[0], TS[1], TRY, 'stand', 'proud'); j.act('pull', E.t - W(5, 'pulls') + .2, { at: hp });
        const p = local(S.trigP.x, S.trigP.y, 0), k = E.smooth(u); look([p.x + 1.3 - k * .2, p.y + .5, p.z + 1.6 - k * .15], [p.x, p.y - .02, p.z + .05], 44); }
    ],
    [ // 6 But the pumpkin just pops straight up and lands on the frame.
      (E, u, s) => { const tf = W(6, 'But') + .7, tt = E.t - tf; setT(6, { phi: swingPhi(tt), pin: E.smooth(E.cl((tt + .1) / .15, 0, 1)) }); S.hook.scale.setScalar(1);
        const hp = trigRope(E.cl((tt + .1) / .15, 0, 1)); const j = J(TS[0], TS[1], TRY, 'stand', tt > .3 ? 'shock' : 'focus'); j.act('pull', E.t - tf + .1, { at: hp });
        // pumpkin leaves the cup when the arm is vertical, flies straight up, lands on the bearing block and bursts
        const tr = relT(1.0, 3.4) + .05, top = local(.05, H + .3, .6);
        if (tt < tr) { S.pk.visible = true; S.pk.position.copy(S.cup.localToWorld(V3(0, .12 + PR * .8, 0))); }
        else { const t2 = tt - tr, r1 = RD(swingPhi(tr)), c1 = V3(3.75 * Math.cos(r1) - .3 * Math.sin(r1), H + 3.75 * Math.sin(r1) + .3 * Math.cos(r1), 0); S.p6 = local(c1.x, c1.y, 0);
          const dur = 1.35, uu = E.cl(t2 / dur, 0, 1); if (uu < 1) { S.pk.visible = true; S.pk.position.set(E.lp(S.p6.x, top.x, uu), E.lp(S.p6.y, top.y + PR, uu) + 4 * 4.2 * uu * (1 - uu), E.lp(S.p6.z, top.z, uu)); S.pk.rotation.set(t2 * 2, 0, t2 * 4); }
          else { S.pk.visible = true; S.pk.position.copy(top).add(V3(0, PR * .4, 0)); S.pk.scale.set(1.25, .45, 1.25); splat(top.clone().add(V3(0, .2, 0)), t2 - dur); if (t2 - dur < .2) E.shake = .05; } }
        const k = E.smooth(E.cl((tt - .3) / 1.2, 0, 1)); look([TX - 1.5, E.lp(2.0, 4.0, k), TZ + 9.0], [TX - .8, E.lp(2.4, 4.4, k), TZ], 58); },
      // Bro thought he cooked.
      (E, u, s) => { setT(6, { phi: 90 + E.wobble(E.t - W(6, 'Bro') + 2, 6, .8, 1.5) }); S.pk.visible = true; S.pk.scale.set(1.25, .45, 1.25); S.pk.position.copy(local(.05, H + .3 + PR * .4, .6));
        const j = J(TS[0], TS[1], TRY + .4, 'stand', 'tired'); j.act('shrug', E.t - W(6, 'thought') - .1); faceCam(j, 1.7, -.3); }
    ],
    [ // 7 So he ties a rope pouch to the tip of the beam.
      (E, u, s) => { setT(7); const tt = E.smooth(E.cl((E.t - W(7, 'ties')) / 1.4, 0, 1)), tip = tipW(); const pend = V3(tip.x + LSL * tt, .2, tip.z);
        S.pouch.visible = true; S.pouch.position.copy(pend); S.pouch.scale.setScalar(Math.max(.01, E.easeOutBack(E.cl((E.t - W(7, 'pouch') + .2) / .6, 0, 1))));
        [-1, 1].forEach((s2, i) => setTube(S.sl[i], tip, pend.clone().add(V3(0, .1, s2 * .22))));
        if (E.t > W(7, 'beam') - .1) { S.pk.visible = true; S.pk.position.set(pend.x, .2 + .16 + PR * .8 + Math.max(0, E.fallY(E.t - W(7, 'beam') + .1, .6) ), pend.z); }
        const j = J(TX - 2.35, TZ + 1.55, Math.PI - .2, 'stand', 'focus'); j.act('present', E.t - W(7, 'tip'), { side: 'L' });
        mv([TX - 1.4, 2.3, TZ + 4.2], [TX - 1.6, 2.2, TZ + 4.0], [TX - 2.0, .3, TZ], [TX - 1.8, .3, TZ], E.smooth(u), 52); },
      // This is a sling. It makes the arm longer,
      (E, u, s) => { setT(7); const tip = tipW(), pend = V3(tip.x + LSL, .2, tip.z); S.pouch.visible = true; S.pouch.scale.setScalar(1); S.pouch.position.copy(pend);
        [-1, 1].forEach((s2, i) => setTube(S.sl[i], tip, pend.clone().add(V3(0, .1, s2 * .22)))); S.pk.visible = true; S.pk.position.set(pend.x, .36 + PR * .8, pend.z);
        const k = E.smooth(u); look([pend.x + .3 - k * 1.0, 1.1 + k * .3, pend.z + 2.3], [pend.x - k * 1.0, .3, pend.z], 46); },
      // so the pumpkin whips faster.
      (E, u, s) => { setT(7); const tip = tipW(), pend = V3(tip.x + LSL, .2, tip.z); S.pouch.visible = true; S.pouch.scale.setScalar(1); S.pouch.position.copy(pend);
        [-1, 1].forEach((s2, i) => setTube(S.sl[i], tip, pend.clone().add(V3(0, .1, s2 * .22)))); S.pk.visible = true; S.pk.position.set(pend.x, .36 + PR * .8, pend.z);
        const j = J(TS[0], TS[1], TRY, 'stand', 'happy'); j.act('thumbsUp', E.t - W(7, 'whips'));
        mv([TX - .5, 2.4, TZ + 11.5], [TX - .2, 2.6, TZ + 11.0], [TX - 1.0, 1.8, TZ], [TX - .8, 2.0, TZ], E.smooth(u), 56); }
    ],
    [ // 8 But the sling drags in the grass and gets tangled.
      (E, u, s) => { const tf = W(8, 'But') + .65, tt = E.t - tf; S.dmp = 1.0; S.w = 3.4; S.tr0 = relT(1.0, 3.4);
        const ph = tt < .25 ? swingPhi(tt) : swingPhi(.25) + E.wobble(tt - .25, 5, 3, 3.5);
        setT(8, { phi: ph, pin: E.smooth(E.cl((tt + .1) / .15, 0, 1)) }); const hp = trigRope(E.cl((tt + .1) / .15, 0, 1));
        throwSling(tt, 'stuck'); if (tt > 0 && tt < .25) { S.grass.pts.visible = true; const p = S.pouch.position; S.grass.set(q => { const a = (q[0] + E.t * 1.5) % 1; return [p.x + (q[1] - .5) * .6, .05 + a * .5 * q[2], p.z + (q[3] - .5) * .6]; }); }
        if (tt > .25 && tt < .42) E.shake = .08;
        const j = J(TS[0], TS[1], TRY, 'stand', tt > .3 ? 'shock' : 'focus'); j.act('pull', E.t - tf + .1, { at: hp });
        look([TX - 2.6, 1.6, TZ + 7.5], [TX - 2.0, 1.4, TZ], 54); },
      // It's giving jump rope.
      (E, u, s) => { setT(8, { phi: swingPhi(.25), pin: 1 }); S.tr0 = relT(1.0, 3.4); throwSling(1, 'stuck');
        const j = J(TS[0] + .3, TS[1], TRY + .5, 'stand', 'tired'); j.act('shrug', E.t - W(8, 'rope'));
        const p = local(-3.05, .4, 0); look([p.x + 1.2, 1.2, p.z + 2.6], [p.x + .4, .7, p.z], 48); }
    ],
    [ // 9 So he builds a smooth wooden trough under the beam.
      (E, u, s) => { setT(9, { chute: E.cl((E.t - W(9, 'trough') + .5) / 1.2, 0, 1) }); const tip = tipW(), pend = V3(tip.x + LSL, .44, tip.z);
        S.pouch.visible = true; S.pouch.position.copy(pend); [-1, 1].forEach((s2, i) => setTube(S.sl[i], tip, pend.clone().add(V3(0, .1, s2 * .22)))); S.pk.visible = true; S.pk.position.set(pend.x, .6 + PR * .8, pend.z);
        const j = J(TX - 1.7, TZ + 2.0, Math.PI - .15, 'stand', 'focus'); j.act('present', E.t - W(9, 'smooth'), { side: 'R' });
        mv([TX + 1.5, 2.0, TZ + 6.5], [TX + 1.2, 2.2, TZ + 6.2], [TX - 1.6, .5, TZ], [TX - 1.6, .5, TZ], E.smooth(u), 52); },
      // This is the guide chute. The sling slides along it.
      (E, u, s) => { const tf = W(9, 'slides') - .6, tt = E.t - tf; S.dmp = .8; S.w = 2.6; S.tr0 = relT(.8, 2.6);
        setT(9, { phi: swingPhi(tt, .8, 2.6), pin: E.cl((tt + .1) / .15, 0, 1) }); throwSling(tt, 'chute', [7.5, PR * .8, TZ + 1.2], 1.4, 3);
        const k = E.smooth(u), c = local(-1.6, .4, 0);
        look([c.x + .2 - k * .4, E.lp(1.7, 2.1, k), c.z + 5.6 + k * .6], [c.x - .2 - k * .3, E.lp(.7, 1.2, k), c.z], 52); }
    ],
    [ // 10 But the heavy box swings in an arc, and the whole frame
      (E, u, s) => { const tf = W(9, 'slides') - .6, tt = E.t - tf; S.dmp = .8; S.w = 2.6; S.tr0 = relT(.8, 2.6);
        const rock = E.wobble(tt - .25, .05, 1.1, 1.4), hop = Math.max(0, E.wobble(tt - .3, .07, 1.1, 1.6));
        setT(10, { phi: swingPhi(tt, .8, 2.6), pin: 1, chute: 1, rock, hop }); const lu = throwSling(tt, 'chute', [7.5, PR * .8, TZ + 1.2], 1.4, 3);
        if (lu >= 1) { const at = V3(7.5, .1, TZ + 1.2), age = tt - S.tr0 - 1.4; S.pk.scale.set(1.3, .45, 1.3); splat(at, age); }
        look([TX + 2.5, 2.6, TZ + 15.5], [TX + 2.5, 2.4, TZ], 58); },
      // rocks back and forth.
      (E, u, s) => { const tf = W(9, 'slides') - .6, tt = E.t - tf; S.dmp = .8; S.w = 2.6;
        const rock = E.wobble(tt - .25, .05, 1.1, 1.4) + E.wobble(E.t - W(10, 'rocks') + .2, .035, 1.3, 1.2), hop = Math.max(0, E.wobble(E.t - W(10, 'rocks') + .2, .05, 1.3, 1.2));
        setT(10, { phi: swingPhi(tt, .8, 2.6), pin: 1, chute: 1, rock, hop }); S.cwF.rotation.z = 0;
        if (hop > .01) K.dust(local(-3.0, 0, 1.5), .5, E.t);
        const j = J(TX - 4.3, TZ + 2.8, 1.9, 'stand', 'scared'); j.act('flinch', E.t - W(10, 'rocks') + .1);
        mv([TX - 5.0, 1.0, TZ + 6.5], [TX - 5.3, 1.1, TZ + 6.8], [TX - 1.5, .9, TZ], [TX - 1.5, 1.0, TZ], E.smooth(u), 52); }
    ],
    [ // 11 So he hangs the box on a hinge, so it drops straight down.
      (E, u, s) => { const th = W(11, 'hangs'); const off = E.cl((E.t - th + .2) / .5, 0, 1), on = E.cl((E.t - W(11, 'hinge') + .5) / .9, 0, 1);
        setT(11, { phi: 90, cw: 0, hinge: on, swing: on > .3 ? E.wobble(E.t - W(11, 'hinge') - .3, .35, .8, 1.5) : 0, chute: 1 });
        S.cwF.visible = off < 1 && E.t < W(11, 'hinge') - .5; if (S.cwF.visible) { S.cwF.position.y = E.smooth(off) * 2.4; }
        if (on > .9 && E.t < W(11, 'hinge') + .6) E.shake = .04;
        const j = J(TX + 2.6, TZ + 2.6, -2.2, 'stand', 'focus'); j.act('present', E.t - W(11, 'drops'), { side: 'R' });
        mv([TX + 4.2, 2.3, TZ + 7.2], [TX + 3.9, 2.5, TZ + 6.9], [TX - .7, 1.7, TZ], [TX - .7, 1.8, TZ], E.smooth(u), 52); },
      // This is a hinged counterweight. More energy goes into the throw.
      (E, u, s) => { setT(11, { phi: 90, hinge: 1, swing: E.wobble(E.t - W(11, 'hinge') - .3, .35, .8, 1.5), chute: 1 }); const p = S.cwH.localToWorld(V3(0, 0, 0)), k = E.smooth(E.cl((E.t - W(11, 'More') + .2) / 2.0, 0, 1));
        const j = J(TX + 2.6, TZ + 2.6, -2.4, 'stand', 'proud'); j.act('thumbsUp', E.t - W(11, 'throw'));
        look([E.lp(p.x + 1.4, TX + 3.5, k), E.lp(p.y + .1, 2.3, k), E.lp(p.z + 1.6, TZ + 9.5, k)], [E.lp(p.x, TX + .2, k), E.lp(p.y - .35, 2.2, k), p.z], E.lp(44, 54, k)); }
    ],
    [ // 12 The pumpkin flies over the fence... and into the neighbor's pool.
      (E, u, s) => { const tf = W(12, 'The') + .55, tt = E.t - tf; S.dmp = 1.5; S.w = 3.3; S.tr0 = relT(1.5, 3.3);
        const ph = swingPhi(tt, 1.5, 3.3); const pc = ph * Math.PI / 180;
        setT(12, { phi: ph, hinge: 1, swing: tt > 0 ? -E.cl((RD(ph) - RD(PHI0)), -1, 1) * .15 * Math.exp(-tt) : 0, chute: 1, pin: E.cl((tt + .1) / .15, 0, 1) });
        const hp = trigRope(E.cl((tt + .1) / .15, 0, 1)); const j = J(TS[0], TS[1], TRY, 'stand', tt > .5 ? 'happy' : 'focus'); j.act('pull', E.t - tf + .1, { at: hp });
        const lu = throwSling(tt, 'chute', [POOLT[0], POOLT[1], POOLT[2]], 1.75, 9.5); const land = tf + S.tr0 + 1.75;
        if (E.t > land) { S.pk.visible = false; K.splash([POOLT[0], .3, POOLT[2]], E.t - land, 1.5); if (E.t - land < .25) E.shake = .05; }
        S.nb.root.visible = true; S.nb.root.position.set(22.5, 0, 3.2); S.nb.root.rotation.y = -2.6; S.nb.pose('stand', E.t); S.nb.face(E.t > land ? 'shock' : 'calm', E.t); if (E.t > land) S.nb.act('flinch', E.t - land - .1);
        const k = E.smooth(E.cl((tt - S.tr0 - .1) / 1.6, 0, 1)), pk = S.pk.position;
        look([E.lp(TX + 1.0, 13.5, k), E.lp(2.6, 4.2, k), E.lp(TZ + 10.5, TZ + 15.5, k)], [E.lp(TX - .5, POOLT[0] - 1, k), E.lp(2.6, 1.8, k), TZ], E.lp(60, 56, k)); },
      // Great job, Jacob. You built a trebuchet. What should he build next?
      (E, u, s) => { setT(12, { phi: 90 + E.wobble(E.t - W(12, 'Great') + 2.5, 4, .7, 1.2), hinge: 1, chute: 1, pin: 1, swing: E.wobble(E.t - W(12, 'Great') + 2.5, .08, .7, 1.2) });
        const tip = tipW(), pend = V3(tip.x + Math.cos(RD(80)) * LSL * .2, tip.y - LSL, tip.z); [-1, 1].forEach((s2, i) => setTube(S.sl[i], tip, pend.clone().add(V3(0, .1, s2 * .1)))); S.pouch.visible = true; S.pouch.position.copy(pend);
        S.nb.root.visible = true; S.nb.root.position.set(16.5, 0, 3.0); S.nb.root.rotation.y = -1.2; S.nb.pose('stand', E.t); S.nb.face('tired', E.t); S.nb.act('facepalm', E.t - W(12, 'Great') - .4);
        J(TX + 2.4, TZ + 2.6, .35, 'wave', 'happy');
        mv([TX + 4.8, 2.2, TZ + 9.5], [TX + 4.4, 2.5, TZ + 9.0], [TX + .8, 2.8, TZ], [TX + .8, 3.0, TZ], E.smooth(u), 58); }
    ]
  ];
  const cuts = [['jumps', 'rolls'], ['This'], ['and'], ['This', 'long'], ['Right'], ['until'], ['Bro'], ['This', 'so'], ["It's"], ['This'], ['rocks'], ['This'], ['Great']];
  const pre = () => { K.reset(); S.ss.visible = false; S.pk.scale.set(1, 1, 1); S.pk.rotation.set(0, 0, 0); S.pk2.visible = false; S.pouch.scale.setScalar(1);
    S.sl.concat([S.rp, S.tr]).forEach(m => m.visible = false); [S.chunks, S.seeds, S.grass].forEach(p => p.pts.visible = false); S.nb.root.visible = false;
    if (S.tre) { S.tre.rotation.set(0, 0, 0); S.tre.position.set(TX, 0, TZ); S.hook.scale.setScalar(1); } S.dmp = 1.0; S.w = 3.4; S.tr0 = .6; };
  beats.forEach(b => b.forEach((f, j) => { b[j] = (E_, u, s, d) => { pre(); return f(E_, u, s, d); }; }));
  const heroShots = [
    (E_, u, s) => { pre(); setT(12, { phi: PHI0, hinge: 1, chute: 1, swing: 0 }); S.tr0 = relT(1.5, 3.3); throwSling(0, 'chute', POOLT, 1, 1); trigRope(0); look([TX + 4.2, 2.2, TZ + 7.2], [TX - .6, 1.7, TZ], 54); },
    (E_, u, s) => { pre(); setT(12, { phi: 90, hinge: 1, chute: 1 }); look([TX - 6.5, 3.0, TZ + 6.5], [TX - .5, 3.0, TZ], 52); },
    (E_, u, s) => { pre(); setT(12, { phi: PHI0, hinge: 1, chute: 1 }); throwSling(0, 'chute', POOLT, 1, 1); const p = local(-2.2, .5, 0); look([p.x + 1.2, 1.0, p.z + 1.6], [p.x, .4, p.z], 44); },
    (E_, u, s) => { pre(); const j = J(2, 6, .3, 'stand', 'happy'); faceCam(j, 1.3, .25); },
  ];
  return { setup, beats, cuts, heroShots };
})();
