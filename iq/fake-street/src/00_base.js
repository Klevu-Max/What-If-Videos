/* This Whole Street Is Fake. Infinite IQ Noticed First. (iq style, 16:9, F.person people, engine/flat.js + people.js).
   The trick: the street is a care village for people whose memory is failing; the staff are watching over Grandpa, not guarding him, and Grandpa drew the plans
   himself, for his wife. Clues on screen before the reveal: the visitors' sign (beat 1), the bus sign, nine looks at him and none at the plate, the clips and soft
   shoes, the board with small hearts on it (beat 9), the code printed over the lock (beat 12), the low left side of the wall (every street shot), June's photo.
   Built from src/*.js (python3 mk.py). Shots: B(bi, [cue, fn, hudOpts], ...) cue = 'word' | 'word#2' | 'word-0.2' | '+1.2' (after the previous cut). */
const SCENE = (() => {
  const c = F.c, cl = F.cl, lp = F.lp, ss = F.ss, ease = F.ease, OL = '#17141f', CY = '#5ff2ff', GO = '#ffd23f', RD = '#ff5a48', INK = '#0b3a86', DN = F.PP.down;
  let Y, YA, GP, GC, MA, MN, MO, BA, ML, NB, WC, GD, R1, R2, R3, PH, MNU; const DAY = [-1, '#fff3cf'], DUSK = [1, '#ffb27a'], NIGHT = [1, '#9ab4ff']; let LT = DAY;
  /* staff all wear white soft shoes and a black clip on the belt */
  const clip = (H, tx) => { F.rr(tx + .046 * H, -.462 * H, .024 * H, .04 * H, .005 * H); F.fill('#15151c'); F.stroke('#4a4a58', .003 * H); F.ell(tx + .058 * H, -.452 * H, .0042 * H, .0042 * H); F.fill('#7dff9a'); };
  const both = (...f) => (H, tx, sy) => f.forEach(q => q(H, tx, sy));
  const apron = (col, dk) => (H, tx, sy) => { F.poly([[tx - .05 * H, sy + .06 * H], [tx + .05 * H, sy + .06 * H], [tx + .088 * H, sy + .16 * H], [tx + .1 * H, -.4 * H], [tx - .1 * H, -.4 * H], [tx - .088 * H, sy + .16 * H]]); F.fill(col); F.stroke(OL, .005 * H); [-1, 1].forEach(s => F.line(tx + s * .048 * H, sy + .062 * H, tx + s * .035 * H, sy - .012 * H, col, .011 * H)); F.rr(tx - .04 * H, sy + .2 * H, .08 * H, .05 * H, .01 * H); F.stroke(dk, .004 * H); };
  const pencil = (st, P) => { };
  function setup() {
    const y = { age: 'teen', skin: '#e3ac86', hair: '#3b2617', hairStyle: 'messy', outfit: 'hoodie', top: '#2c8f8f', bottom: '#39415a', shoes: '#e9e9ee', build: .92, eye: '#5a3a20', seed: 1 };
    Y = F.person(y); YA = F.person(Object.assign({}, y, { badge: apron('#f6f0e2', '#c9b48a') }));
    const gp = { age: 'old', skin: '#dda682', hair: '#eeeae2', hairStyle: 'curly', beard: '#eeeae2', brow: '#d8d2c6', build: .98, eye: '#3f6a8a', seed: 2, h: 1.0 };
    GP = F.person(Object.assign({}, gp, { outfit: 'jacket', top: '#8a9a4e', under: '#f7efe0', bottom: '#5b4a3c', shoes: '#6b4630', badge: (H, tx, sy) => { F.line(tx - .072 * H, sy + .075 * H, tx - .066 * H, sy + .025 * H, OL, .013 * H); F.line(tx - .072 * H, sy + .075 * H, tx - .066 * H, sy + .025 * H, '#f2b632', .008 * H); F.rr(tx - .09 * H, sy + .06 * H, .04 * H, .045 * H, .005 * H); F.fill('#7d8c45'); F.stroke(OL, .003 * H); } }));
    GC = F.person(Object.assign({}, gp, { outfit: 'coat', top: '#b98a54', under: '#8a3f3a', bottom: '#5b4a3c', shoes: '#6b4630' }));
    const ma = { skin: '#a56c48', hair: '#85868f', hairStyle: 'bun', lips: '#a23c44', brow: '#4a3f3f', eye: '#2f1d12', build: .96, seed: 3, h: 1.03 };
    MA = F.person(Object.assign({}, ma, { outfit: 'suit', top: '#e0563f', under: '#fff6ea', bottom: '#26304e', shoes: '#f4f4f4', sole: '#7fd6b8', badge: clip }));
    MN = F.person(Object.assign({}, ma, { outfit: 'coat', top: '#7a5fa8', under: '#fff6ea', bottom: '#d8d3ea', shoes: '#f0a3b4', sole: '#c97b90' }));
    MNU = MN;
    MO = F.person({ age: 'adult', skin: '#dda57e', hair: '#7a3f22', hairStyle: 'bun', lips: '#a85a4c', eye: '#5a3a20', brow: '#5a2f1a', build: .95, seed: 4, h: 1.02, outfit: 'jacket', top: '#6b7a3e', under: '#d8d2c0', bottom: '#3a4256' });
    const S = { shoes: '#f4f4f4', sole: '#7fd6b8' };
    BA = F.person(Object.assign({ skin: '#e8b792', hair: '#b0622e', hairStyle: 'short', beard: '#b0622e', outfit: 'shirt', top: '#fbfaf5', bottom: '#4a5068', build: 1.17, h: 1.06, seed: 5, badge: both(apron('#e9d9b4', '#b08f52'), clip) }, S));
    ML = F.person(Object.assign({ skin: '#6b4128', hair: '#15100d', hairStyle: 'fade', outfit: 'shirt', top: '#3d78c4', bottom: '#28395e', build: 1.03, h: 1.05, seed: 6, badge: both((H, tx, sy) => { F.line(tx - .09 * H, sy, tx + .075 * H, -.45 * H, '#8a5a30', .016 * H); }, clip) }, S));
    NB = F.person(Object.assign({ skin: '#f0cba8', hair: '#d99a3a', hairStyle: 'bun', lips: '#c0505a', outfit: 'jacket', top: '#f2c443', under: '#fff', bottom: '#6a86b8', build: .92, seed: 7, badge: clip }, S));
    WC = F.person(Object.assign({ skin: '#c98d62', hair: '#1b1512', hairStyle: 'bun', outfit: 'tee', top: '#4fb0a0', bottom: '#3d4a6a', build: .95, seed: 8, badge: clip }, S));
    GD = F.person(Object.assign({ skin: '#8a5536', hair: '#15100d', hairStyle: 'short', beard: '#15100d', stubble: 1, outfit: 'shirt', top: '#6aa04a', bottom: '#5a4a34', build: 1.08, seed: 9, badge: clip }, S));
    R1 = F.person({ age: 'old', skin: '#f0cba8', hair: '#d9d4cc', hairStyle: 'bun', outfit: 'coat', top: '#c46a9a', under: '#f8eef2', bottom: '#5a4a6a', shoes: '#6a3a4a', build: .95, seed: 10, h: .95 });
    R2 = F.person({ age: 'old', skin: '#6b4128', hair: '#cfcfd2', hairStyle: 'short', glasses: '#c9a24a', outfit: 'suit', top: '#4a6a8a', under: '#f0ead8', tie: '#d99a3a', bottom: '#3a4a5a', shoes: '#2a2420', build: 1.02, seed: 11, h: 1.0 });
    R3 = F.person({ age: 'old', skin: '#e0b592', hair: '#c9c4bc', hairStyle: 'bald', outfit: 'jacket', top: '#a8483f', under: '#e8e0cc', bottom: '#4a4a52', shoes: '#4a3024', build: 1.1, seed: 12, h: .98 });
    window.shotStarts = starts;
  }
  /* ---------- shots ---------- */
  const beats = [], CUES = [], ST = {}; 
  const B = (bi, ...sh) => { CUES[bi] = sh.map(q => q[0]); beats[bi] = sh.map(q => (E, u, s, d) => { if (!SETS.nine) nineImg(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; F.cam(960, 540, 1); LT = DAY; c.fillStyle = '#07060f'; c.fillRect(0, 0, 1920, 1080); q[1](s, u, d); F.cam(960, 540, 1); F.vignette(.16); hud(q[2], bi, s); }); };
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
