/* What If You Had Infinite IQ in an Elevator Stuck 99 Floors Up? (iq style, 16:9, F.person people, engine/flat.js + people.js).
   The trick: the "elevator" is a ride on the ground floor. Clues on screen before the reveal: the covered sign over the doors in the lobby (beat 1), the taped
   square with a green light under it and his hand on it (beats 2 on), ears, the coin, the water, Keller's watch, the pen that clicks before every line of the voice.
   Built from src/*.js (cat src/*.js > scene.js).
   Shots: B(bi, [cue, fn, hudOpts], ...) cue = word of that beat ('word', 'word#2', '+0.5' / '-0.2' offset; '+1.2' = that long after the previous cut). */
const SCENE = (() => {
  const c = F.c, cl = F.cl, lp = F.lp, ss = F.ss, ease = F.ease, OL = '#17141f', CY = '#5ff2ff', GO = '#ffd23f', OR = '#ff9a3c', BL = '#9a8cff', RD = '#ff4a3a', GR = '#5dff9b', DN = F.PP.down;
  let Y, KE, IN, TO, DA, CL, KE0, TE, OT, LA; let LT = [-1, '#ffcf8a'];
  function setup() {
    Y = F.person({ age: 'teen', skin: '#e3ac86', hair: '#3b2617', hairStyle: 'messy', outfit: 'hoodie', top: '#2c8f8f', bottom: '#39415a', shoes: '#e9e9ee', build: .92, eye: '#5a3a20', seed: 1 });
    const ke = { age: 'old', skin: '#d99e78', hair: '#8a4a26', hairStyle: 'slick', brow: '#6a3418', build: 1.17, h: 1.07, eye: '#4a6a4a', seed: 2 };
    KE = F.person(Object.assign({ outfit: 'coat', top: '#c08f4c', under: '#f4ecdf', tie: '#7a2438', bottom: '#3c3230', shoes: '#2a1c14' }, ke));
    KE0 = F.person(Object.assign({ outfit: 'shirt', top: '#e9e2d2', bottom: '#3c3230', shoes: '#2a1c14' }, ke));
    IN = F.person({ skin: '#b87c54', hair: '#2a1a18', hairStyle: 'curly', glasses: '#f0c04a', lips: '#8a3040', outfit: 'jacket', top: '#7d3f8c', under: '#f6dcc0', bottom: '#2f2a42', shoes: '#241a2c', build: .94, eye: '#3a2214', seed: 3, h: 1.0 });
    TO = F.person({ skin: '#cf9a74', hair: '#191a20', hairStyle: 'short', beard: '#23222a', stubble: 1, outfit: 'coat', top: '#46536f', under: '#8b8f96', bottom: '#4a4238', shoes: '#7a5636', sole: '#3a2a1c', build: 1.05, h: 1.05, eye: '#3f5a3a', seed: 4,
      badge: (H, tx, sy) => { c.save(); c.translate(tx + .1 * H, sy + .15 * H); c.rotate(.1 + Math.sin(E.t * 2) * .08); F.line(0, -.02 * H, 0, 0, '#ddd', .003 * H); F.box(-.012 * H, 0, .024 * H, .034 * H, '#fff6e0', .003 * H); F.stroke(OL, .003 * H); F.box(-.007 * H, .012 * H, .014 * H, .004 * H, '#d8433e'); c.restore(); } });
    DA = F.person({ skin: '#cf9a74', hair: '#191a20', hairStyle: 'messy', outfit: 'jacket', top: '#ff8a2a', under: '#e8e4d8', bottom: '#3a4258', shoes: '#7a5636', build: 1, h: 1.02, eye: '#3f5a3a', seed: 6 });
    CL = F.person({ age: 'old', skin: '#8a5536', hair: '#c9c4be', hairStyle: 'bun', outfit: 'shirt', top: '#5aa88c', bottom: '#3d4a4a', shoes: '#e9e9ee', build: 1, h: .96, seed: 7 });
    TE = F.person({ skin: '#e0b08c', hair: '#5a3a20', hairStyle: 'short', beard: '#7a5030', outfit: 'jacket', top: '#e2453a', under: '#2a2f45', bottom: '#2a2f45', shoes: '#22222a', build: 1.1, h: 1.06, seed: 9 });
    OT = F.person({ age: 'old', skin: '#d8a684', hair: '#4a3a30', hairStyle: 'short', beard: '#4a3a30', outfit: 'suit', top: '#3a3040', under: '#e8dcc4', tie: '#5a3a2a', bottom: '#4a4048', shoes: '#1a1418', seed: 10 });
    LA = F.person({ skin: '#ecc3a0', hair: '#6a4a30', hairStyle: 'bun', outfit: 'coat', top: '#8a4a5a', under: '#f0e4d0', bottom: '#5a3040', shoes: '#1a1418', build: .93, seed: 11 });
    window.shotStarts = starts;
  }
  /* ---------- shots ---------- */
  const beats = [], CUES = [], ST = {}; 
  const B = (bi, ...sh) => { CUES[bi] = sh.map(q => q[0]); beats[bi] = sh.map(q => (E, u, s, d) => { c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; F.cam(960, 540, 1); c.fillStyle = '#07060f'; c.fillRect(0, 0, 1920, 1080); q[1](s, u, d); F.cam(960, 540, 1); F.vignette(.26); hud(q[2], bi, s); }); };
  const nrm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const PARSE = q => /^([^#+]+?)(?:#(\d+))?([+-][\d.]+)?$/.exec(q);
  const at = (bi, cue) => { if (!TL.beats[bi]) return 1e9; const b = TL.beats[bi], m = PARSE(cue); let n = +(m[2] || 1); for (const w of b.words || []) if (nrm(w[0]) === nrm(m[1]) && !--n) return w[1] + (+(m[3] || 0)); return b.t0; };
  const starts = bi => { if (ST[bi]) return ST[bi]; const b = TL.beats[bi], ws = b.words || []; let f = 1, pv = 0; const o = CUES[bi].map((q, i) => pv = (() => { if (!i) return b.t0; if (q[0] === '+') return pv + (+q); const m = PARSE(q); let n = +(m[2] || 1); for (let j = f; j < ws.length; j++) if (nrm(ws[j][0]) === nrm(m[1]) && !--n) { f = j + 1; return ws[j][1] + (+(m[3] || 0)) - .08; } throw new Error('cue not found: beat ' + bi + ' ' + q); })()); o.forEach((x, i) => { if (i && x <= o[i - 1] + .2) throw new Error('cue order: beat ' + bi + ' ' + CUES[bi][i]); }); return (ST[bi] = o); };
  const since = (bi, cue) => E.t - at(bi, cue);
  /* ---------- people ---------- */
  const said = (st, who) => { if (who) { const q = F.speech(who, E.t); st.talk = q.talk; st.nod = (st.nod || 0) + q.nod; st.tilt = (st.tilt || 0) + q.tilt; } return st; };
  const stt = (P, s, keys, o) => said(Object.assign(F.act(s, keys, { seed: P.d.seed, still: o.still }), { s: 640, light: LT[0], rim: LT[1] }, o), o.who);
  const K = (P, s, keys, o) => { const st = stt(P, s, keys, o); P.draw(st); if (o.after) o.after(st); return st; };
  const cu = (P, s, keys, o) => { o = Object.assign({ hx: 960, hy: 440, s: 1900 }, o); if (!o.keepCam) F.cam(960, 540, o.z || 1); return K(P, s, keys, Object.assign({ x: o.hx, y: o.hy + .905 * o.s * P.d.h }, o)); };
  const walker = (P, s, t0, x0, x1, o) => { const w = F.walk(s, t0, x0, x1, (o.s || 640) * P.d.h, o.v || .75); K(P, s, o.keys || [{ at: 0, turn: w.dir * .62, look: [w.dir * .4, 0], mood: o.mood || 'calm' }], Object.assign({ walk: w.walk, phase: w.phase, dir: w.dir }, o, { x: w.x })); return w; };
  const zwalk = (P, s, t0, A, Bb, v, o) => { const w = F.walkZ(s, t0, A, Bb, v); P.draw(Object.assign({ pose: DN, light: -1, rim: LT[1], mood: 'calm' }, o, w, o && o.turn != null ? { turn: o.turn } : {})); return w; };
  /* seated, seen from the front: x = middle, y = the floor in front of the seat, s = standing height */
  const lap = (d, x, y, H) => { const hy = y - .275 * H; [-1, 1].forEach(q => { F.poly([[x + q * .02 * H, hy + .06 * H], [x + q * .108 * H, hy + .06 * H], [x + q * .096 * H, y], [x + q * .036 * H, y]]); F.fill(F.shadeCol(d.bottom, .8)); F.stroke(OL, .006 * H); F.rr(x + q * .064 * H - .057 * H, hy - .05 * H, .114 * H, .15 * H, .05 * H); F.fill(F.shadeCol(d.bottom, 1.12)); F.stroke(OL, .0065 * H); F.line(x + q * .064 * H - .03 * H, hy + .062 * H, x + q * .064 * H + .03 * H, hy + .062 * H, F.shadeCol(d.bottom, .8), .005 * H); }); };
  const sit = (P, s, keys, o) => { const H = (o.s || 640) * P.d.h, st = stt(P, s, keys, Object.assign({}, o, { y: o.y + .2 * H })); c.save(); c.beginPath(); c.rect(-4000, -4000, 9000, 4000 + o.y - .262 * H); c.clip(); P.draw(st); c.restore(); if (!o.noLap) lap(P.d, o.x, o.y, H); if (o.after) o.after(st, H); return st; };
  const HP = [[14, -46], [14, -46]];
