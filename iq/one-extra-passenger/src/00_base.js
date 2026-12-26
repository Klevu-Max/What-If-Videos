/* What If You Had Infinite IQ on a Plane With One Extra Passenger? (iq style, 16:9, F.person people, engine/flat.js + people.js).
   The trick: he counted PASSENGERS (145) and took the crew number (6) from a printed form. There are five flight attendants, not four: the fifth is
   his mother, the mechanic who was fired for reporting this plane. She is on screen before the reveal: the hand with the woven orange bracelet that
   pulls his belt (beat 2), the uniform that turns away at the curtain (beats 0, 4, 5, 9).
   Built from src/*.js (cat src/*.js > scene.js).
   Shots: B(bi, [cue, fn], ...) cue = word of that beat ('word', 'word#2' = 2nd time after the previous cue, '+0.5' / '-0.2' offset; '+1.2' = that long after the previous cut). */
const SCENE = (() => {
  const c = F.c, cl = F.cl, lp = F.lp, ss = F.ss, ease = F.ease, OL = '#17141f', CY = '#5ff2ff', GO = '#ffd98a', BL = '#7fb4ff', RD = '#ff5a4a', DN = F.PP.down;
  let Y, MO, MU, VO, LE, FA2, FA3, FA4, CA, CO, HA, OF1, OF2, PAX, BABYM;
  const wings = (col) => (H, tx, sy) => { F.poly([[tx + .03 * H, sy + .075 * H], [tx + .058 * H, sy + .066 * H], [tx + .086 * H, sy + .075 * H], [tx + .058 * H, sy + .086 * H]]); F.fill(col || '#e8c55a'); };
  const UNI = { outfit: 'suit', top: '#24396b', under: '#e9edf5', tie: '#d2453c', bottom: '#1c2a4e', shoes: '#1a1a22', badge: wings() };
  function setup() {
    Y = F.person({ age: 'teen', skin: '#e3ac86', hair: '#3b2617', hairStyle: 'messy', outfit: 'hoodie', top: '#2c8f8f', bottom: '#39415a', shoes: '#e9e9ee', build: .92, eye: '#5a3a20', seed: 1 });
    const mom = { age: 'adult', skin: '#dda57e', hair: '#7a3f22', hairStyle: 'bun', lips: '#a85a4c', eye: '#5a3a20', brow: '#5a2f1a', build: .95, seed: 2, h: 1.02 };
    MO = F.person(Object.assign({}, mom, { outfit: 'jacket', top: '#6b7a3e', under: '#d8d2c0', bottom: '#3a4256' }));
    MU = F.person(Object.assign({}, mom, UNI));
    VO = F.person({ age: 'old', skin: '#d3a07c', hair: '#9aa0a8', hairStyle: 'short', beard: '#8d929a', outfit: 'suit', top: '#3a3f4c', under: '#dfe6ee', tie: '#5b4a8a', pocket: '#5b4a8a', bottom: '#2a2e39', build: 1.08, eye: '#5a7a8a', brow: '#6b7078', seed: 3, h: 1.07 });
    LE = F.person(Object.assign({ skin: '#8a5536', hair: '#1d1310', hairStyle: 'bun', lips: '#a03c48', seed: 4 }, UNI));
    FA2 = F.person(Object.assign({ skin: '#f0cba8', hair: '#a8683a', hairStyle: 'short', build: 1.02, seed: 5, h: 1.05 }, UNI));
    FA3 = F.person(Object.assign({ skin: '#c98d62', hair: '#17110e', hairStyle: 'curly', lips: '#a04a50', build: .93, seed: 6 }, UNI));
    FA4 = F.person(Object.assign({ skin: '#6b4128', hair: '#15100d', hairStyle: 'fade', build: 1.06, seed: 7, h: 1.06 }, UNI));
    const pil = { outfit: 'shirt', top: '#e8ecf3', bottom: '#1c2030', badge: (H, tx, sy) => { [-1, 1].forEach(s => { F.box(tx + s * .088 * H - .022 * H, sy + .004 * H, .044 * H, .02 * H, '#1b2036', .003 * H); for (let i = 0; i < 4; i++) F.box(tx + s * .088 * H - .018 * H + i * .0095 * H, sy + .006 * H, .005 * H, .016 * H, '#e8c55a'); }); F.poly([[tx - .012 * H, sy], [tx + .012 * H, sy], [tx + .015 * H, sy + .16 * H], [tx, sy + .18 * H], [tx - .015 * H, sy + .16 * H]]); F.fill('#1b2036'); } };
    CA = F.person(Object.assign({ age: 'old', skin: '#dba985', hair: '#c9ccd2', hairStyle: 'short', brow: '#8f929a', build: 1.1, eye: '#4a6a7a', seed: 8, h: 1.04 }, pil));
    CO = F.person(Object.assign({ skin: '#b5784e', hair: '#1a1210', hairStyle: 'bun', lips: '#9a4048', build: .96, seed: 9 }, pil));
    HA = F.person({ age: 'old', skin: '#e0b08c', hair: '#e3e3e0', hairStyle: 'short', glasses: '#4a3a2a', outfit: 'jacket', top: '#7a5a44', under: '#c9cfd6', bottom: '#4a4a52', brow: '#c4c4c0', build: 1, seed: 10 });
    OF1 = F.person({ skin: '#e8b792', hair: '#2a1d16', hairStyle: 'fade', outfit: 'shirt', top: '#2a3550', bottom: '#1a2030', build: 1.14, seed: 11, h: 1.08, badge: (H, tx, sy) => { F.ell(tx + .06 * H, sy + .08 * H, .016 * H, .019 * H); F.fill('#e8c55a'); } });
    OF2 = F.person({ skin: '#8a5536', hair: '#15100d', hairStyle: 'short', outfit: 'shirt', top: '#2a3550', bottom: '#1a2030', build: 1.05, seed: 12, h: 1.02, badge: (H, tx, sy) => { F.ell(tx + .06 * H, sy + .08 * H, .016 * H, .019 * H); F.fill('#e8c55a'); } });
    PAX = [
      { skin: '#e8b792', hair: '#4a3020', hairStyle: 'short', outfit: 'shirt', top: '#7a3b4a' }, { skin: '#c98d62', hair: '#1b1512', hairStyle: 'bun', outfit: 'tee', top: '#c08a3a' },
      { skin: '#8a5536', hair: '#15100d', hairStyle: 'curly', outfit: 'jacket', top: '#4d6a4a', under: '#e6dfcc' }, { age: 'old', skin: '#f0cba8', hair: '#d6d6d4', hairStyle: 'bun', outfit: 'shirt', top: '#6a5a8a', glasses: '#5a3a3a' },
      { skin: '#d9a47c', hair: '#6a3a1e', hairStyle: 'messy', outfit: 'hoodie', top: '#a8503a', age: 'teen' }, { skin: '#6b4128', hair: '#120d0b', hairStyle: 'fade', outfit: 'shirt', top: '#3d6f8c', build: 1.12 },
      { skin: '#f0cba8', hair: '#c9a05a', hairStyle: 'curly', outfit: 'jacket', top: '#8a3c5c', under: '#f0e8dc' }, { skin: '#e0b592', hair: '#2a2a30', hairStyle: 'bald', outfit: 'suit', top: '#4a5262', under: '#e8ecf0', tie: '#8a3c3c', beard: '#3a2a20', build: 1.12 },
      { skin: '#c98d62', hair: '#2a1a14', hairStyle: 'bun', outfit: 'tee', top: '#2f7a66' }, { skin: '#e8b792', hair: '#8a5a30', hairStyle: 'curly', outfit: 'hoodie', top: '#58607a', age: 'teen' }].map((d, i) => F.person(Object.assign({ bottom: ['#33394c', '#4a4038', '#2c3444'][i % 3], seed: 20 + i }, d)));
    BABYM = F.person({ skin: '#c98d62', hair: '#3a2016', hairStyle: 'bun', outfit: 'shirt', top: '#c46a5a', bottom: '#3a4256', lips: '#a04a50', seed: 40 });
    window.shotStarts = starts;
  }
  /* ---------- shots ---------- */
  const beats = [], CUES = [], ST = {}; let BAKED = false;
  const B = (bi, ...sh) => { CUES[bi] = sh.map(q => q[0]); beats[bi] = sh.map(q => (E, u, s, d) => { if (!BAKED) { BAKED = true; bake(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; F.cam(960, 540, 1); c.fillStyle = '#07060f'; c.fillRect(0, 0, 1920, 1080); q[1](s, u, d); F.cam(960, 540, 1); F.vignette(.24); hud(q[2]); }); };
  const nrm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const PARSE = q => /^([^#+]+?)(?:#(\d+))?([+-][\d.]+)?$/.exec(q);
  const at = (bi, cue) => { const b = TL.beats[bi], m = PARSE(cue); let n = +(m[2] || 1); for (const w of b.words || []) if (nrm(w[0]) === nrm(m[1]) && !--n) return w[1] + (+(m[3] || 0)); return b.t0; };
  const starts = bi => { if (ST[bi]) return ST[bi]; const b = TL.beats[bi], ws = b.words || []; let f = 1, pv = 0; const o = CUES[bi].map((q, i) => pv = (() => { if (!i) return b.t0; if (q[0] === '+') return pv + (+q); const m = PARSE(q); let n = +(m[2] || 1); for (let j = f; j < ws.length; j++) if (nrm(ws[j][0]) === nrm(m[1]) && !--n) { f = j + 1; return ws[j][1] + (+(m[3] || 0)) - .08; } throw new Error('cue not found: beat ' + bi + ' ' + q); })()); o.forEach((x, i) => { if (i && x <= o[i - 1] + .2) throw new Error('cue order: beat ' + bi + ' ' + CUES[bi][i]); }); return (ST[bi] = o); };
  const since = (bi, cue) => E.t - at(bi, cue);
  /* ---------- people ---------- */
  const said = (st, who) => { if (who) { const q = F.speech(who, E.t); st.talk = q.talk; st.nod = (st.nod || 0) + q.nod; st.tilt = (st.tilt || 0) + q.tilt; } return st; };
  const stt = (P, s, keys, o) => said(Object.assign(F.act(s, keys, { seed: P.d.seed, still: o.still }), { s: 640, light: -1, rim: BL }, o), o.who);
  const K = (P, s, keys, o) => { const st = stt(P, s, keys, o); P.draw(st); if (o.after) o.after(st); return st; };
  const cu = (P, s, keys, o) => { o = Object.assign({ hx: 960, hy: 440, s: 1900 }, o); if (!o.keepCam) F.cam(960, 540, o.z || 1); return K(P, s, keys, Object.assign({ x: o.hx, y: o.hy + .905 * o.s * P.d.h }, o)); };
  const walker = (P, s, t0, x0, x1, o) => { const w = F.walk(s, t0, x0, x1, (o.s || 640) * P.d.h, o.v || .75); K(P, s, o.keys || [{ at: 0, turn: w.dir * .62, look: [w.dir * .4, 0], mood: o.mood || 'calm' }], Object.assign({ walk: w.walk, phase: w.phase, dir: w.dir }, o, { x: w.x })); return w; };
  const zwalk = (P, s, t0, A, Bb, v, o) => { const w = F.walkZ(s, t0, A, Bb, v); P.draw(Object.assign({ pose: DN, light: -1, rim: BL, mood: 'calm' }, o, w, o && o.turn != null ? { turn: o.turn } : {})); return w; };
  /* seated, seen from the front: x = middle, y = the floor in front of the seat, s = standing height */
  const lap = (d, x, y, H) => { const hy = y - .275 * H; [-1, 1].forEach(q => { F.poly([[x + q * .02 * H, hy + .06 * H], [x + q * .108 * H, hy + .06 * H], [x + q * .096 * H, y], [x + q * .036 * H, y]]); F.fill(F.shadeCol(d.bottom, .8)); F.stroke(OL, .006 * H); F.rr(x + q * .064 * H - .057 * H, hy - .05 * H, .114 * H, .15 * H, .05 * H); F.fill(F.shadeCol(d.bottom, 1.12)); F.stroke(OL, .0065 * H); F.line(x + q * .064 * H - .03 * H, hy + .062 * H, x + q * .064 * H + .03 * H, hy + .062 * H, F.shadeCol(d.bottom, .8), .005 * H); }); };
  const sit = (P, s, keys, o) => { const H = (o.s || 640) * P.d.h, st = stt(P, s, keys, Object.assign({}, o, { y: o.y + .2 * H })); c.save(); c.beginPath(); c.rect(-4000, -4000, 9000, 4000 + o.y - .262 * H); c.clip(); P.draw(st); c.restore(); if (!o.noLap) lap(P.d, o.x, o.y, H); if (o.after) o.after(st, H); return st; };
  const HP = [[14, -46], [14, -46]];   // hands in the lap
