/* Rig regression test (Dec 16): Jacob does every action of the p.act library in a medium close-up, plus the cases that used to
   glitch (pointing behind him, switching actions mid-shot, reaching while sitting, pointing while walking).
   Run:  cd engine/rigtest && WHATIF_ALIGN=0 python3 ../armcheck.py spec.json scene.js   (must report 0 problems)
   Look: WHATIF_ALIGN=0 python3 /tmp/.../stills.py-style frames, or render a few consecutive frames with WHATIF_FRAMES.        */
const SCENE = (() => {
  let T, K; const S = {};
  const W = (bi, w) => E.word(bi, w);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const X = 0, Z = 2;
  function setup() { T = E.THREE; K = E.buildWorld(E, {});
    const m = K.real('wood', 0x8a6a48), st = K.real('metal', 0x9aa1a8);
    S.wall = K.prop(new T.Group()); E.mesh(K.bevelBox(1.6, 1.8, .2, .02), m, S.wall, 0, .9, 0);
    S.rope = K.prop(new T.Group()); E.mesh(new T.CylinderGeometry(.02, .02, 3, 8), K.real('fabric', 0xc9b48a), S.rope, 0, 1.5, 0);
    S.bar = K.prop(new T.Group()); E.mesh(new T.CylinderGeometry(.02, .02, .7, 12), st, S.bar, 0, 0, 0).rotation.z = Math.PI / 2; E.mesh(new T.CylinderGeometry(.03, .03, 1.0, 12), st, S.bar, 0, -.5, 0);
    S.box = K.prop(new T.Group()); E.mesh(K.bevelBox(.5, .4, .4, .02), K.real('plastic', 0x2f6fb0), S.box, 0, .2, 0);
    S.nail = K.prop(new T.Group()); E.mesh(K.bevelBox(.6, .5, .4, .02), m, S.nail, 0, .25, 0);
    S.chair = K.prop(new T.Group()); E.mesh(K.bevelBox(.45, .45, .45, .02), m, S.chair, 0, .225, 0); S.table = K.prop(new T.Group()); E.mesh(K.bevelBox(.8, .05, .6, .01), m, S.table, 0, .72, 0); E.mesh(new T.CylinderGeometry(.03, .03, .7, 8), m, S.table, 0, .35, 0);
  }
  const J = (pose, face, ry) => K.jacob(X, Z, ry == null ? .5 : ry, pose || 'stand', face || 'calm', E.t);
  const cam = (d, y) => { const r = .5 + .35; E.look(X + Math.sin(r) * (d || 2.6), y || 1.25, Z + Math.cos(r) * (d || 2.6), X, 1.0, Z, 50); };
  const tau = bi => E.t - W(bi, 'three');
  const fwd = (d, y) => V3(X + Math.sin(.5) * d, y, Z + Math.cos(.5) * d);
  const beats = [
    [(E, u, s) => { K.reset(); J().act('present', tau(0), { side: 'R' }); cam(); }],
    [(E, u, s) => { K.reset(); J().act('point', tau(1), { dir: [.3, .4, .9] }); cam(); }],
    [(E, u, s) => { K.reset(); J().act('point', tau(2), { dir: [-.2, .5, -1] }); cam(); }],
    [(E, u, s) => { K.reset(); J('stand', 'tired').act('facepalm', tau(3), { side: 'L' }); cam(2.0, 1.5); }],
    [(E, u, s) => { K.reset(); J('stand', 'tired').act('shrug', tau(4)); cam(); }],
    [(E, u, s) => { K.reset(); J().act('scratchHead', tau(5)); cam(2.0, 1.5); }],
    [(E, u, s) => { K.reset(); J('stand', 'happy').act('thumbsUp', tau(6)); cam(); }],
    [(E, u, s) => { K.reset(); J('stand', 'shock').act('flinch', tau(7)); cam(); }],
    [(E, u, s) => { K.reset(); J('stand', 'happy').act('clap', tau(8), { period: .5 }); cam(); }],
    [(E, u, s) => { K.reset(); J('stand', 'happy').act('cheer', tau(9)); cam(); }],
    [(E, u, s) => { K.reset(); J('stand', 'happy').act('victory', tau(10)); cam(); }],
    [(E, u, s) => { K.reset(); S.nail.visible = true; const p = fwd(.6, 0); S.nail.position.copy(p); J('stand', 'focus').act('hammer', tau(11), { at: p.clone().add(V3(0, .5, 0)) }); cam(); }],
    [(E, u, s) => { K.reset(); S.wall.visible = true; const p = fwd(.55, 0); S.wall.position.copy(p); S.wall.rotation.y = .5; J('stand', 'pain').act('push', tau(12), { at: [S.wall.localToWorld(V3(-.2, 1.1, -.1)), S.wall.localToWorld(V3(.2, 1.1, -.1))], strain: 1 }); cam(2.8); }],
    [(E, u, s) => { K.reset(); S.rope.visible = true; const p = fwd(.45, 0); S.rope.position.copy(p); J('stand', 'focus').act('pull', tau(13), { at: p.clone().add(V3(0, 1.2, 0)) }); cam(); }],
    [(E, u, s) => { K.reset(); S.bar.visible = true; const p = fwd(.42, 1.05); S.bar.position.copy(p); S.bar.rotation.y = .5; S.bar.updateMatrixWorld(true); J('stand', 'focus').act('grip', tau(14), { at: [S.bar.localToWorld(V3(-.22, 0, 0)), S.bar.localToWorld(V3(.22, 0, 0))] }); cam(); }],
    [(E, u, s) => { K.reset(); S.box.visible = true; const up = E.cl((E.t - W(15, 'four')) / 1.2, 0, 1); const p = fwd(.42, up * .7); S.box.position.copy(p); S.box.rotation.y = .5; S.box.updateMatrixWorld(true);
      J('stand', 'focus').act('lift', tau(15), { at: [S.box.localToWorld(V3(-.27, .2, 0)), S.box.localToWorld(V3(.27, .2, 0))], up }); cam(2.8); }],
    [(E, u, s) => { K.reset(); const j = J('stand', E.t > W(16, 'four') ? 'shock' : 'happy'); if (E.t < W(16, 'four')) j.act('thumbsUp', tau(16)); else j.act('flinch', E.t - W(16, 'four')); cam(); }],
    [(E, u, s) => { K.reset(); S.chair.visible = true; S.chair.position.set(X, 0, Z - .05); S.table.visible = true; const tp = fwd(.55, 0); S.table.position.copy(tp); const j = J('sit', 'focus'); j.root.position.y = .03;
      j.reach('R', tp.clone().add(V3(.15, .76, 0)), { hand: 'flat' }); if (E.t > W(17, 'three')) j.reach('L', tp.clone().add(V3(-.2, .76, -.05)), { hand: 'grip' }); cam(2.4, 1.1); }],
    [(E, u, s) => { K.reset(); const j = K.walk(K.j, [X - 1.5, Z - 1], [X + 1.5, Z + .5], s, { speed: 1.0 }); j.act('point', tau(18), { dir: [-.8, .3, .4] }); const p = j.root.position; E.look(p.x + 1.5, 1.3, p.z + 2.6, p.x, 1.0, p.z, 50); }],
  ];
  return { setup, beats, cuts: beats.map(() => []), heroShots: [] };
})();
