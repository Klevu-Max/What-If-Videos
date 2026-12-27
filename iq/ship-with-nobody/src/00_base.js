/* What If You Had Infinite IQ on a Ship Found With Nobody Aboard? (iq style, 16:9, F.person people, engine/flat.js + people.js).
   The trick: the crew sits in the ship's hidden safe room; the salvage captain sent them there with a false radio call in his "Coast Guard" voice.
   Clues on screen before the reveal: his voices, the ladder already down, the life jackets still on the hooks, MARIGOLD on the lantern, coffee that is too hot,
   and the cadet in orange standing half hidden behind them in beats 3, 4, 6, 10 and 11 (the replay in beat 20 shows the same places).
   Built from src/*.js (cat src/*.js > scene.js).   Shots: B(bi, [cue, fn, hudOpts], ...) cue = word of that beat ('word', 'word#2', '+0.5' / '-0.2'). */
const SCENE = (() => {
  const c = F.c, cl = F.cl, lp = F.lp, ss = F.ss, ease = F.ease, OL = '#17141f', CY = '#5ff2ff', SF = '#8dffd2', OR = '#ff7a2f', AM = '#ffb84a', RD = '#ff4a3a', DN = F.PP.down;
  let Y, GU, MA, NI, DA, OF, CR = []; let LT = [-1, '#bfe8d8'];
  const suit = (o) => Object.assign({ outfit: 'jacket', top: '#3f6fae', under: '#22262f', bottom: '#3f6fae', shoes: '#1c1a20', badge: stripes('#d8e0e6') }, o);
  const stripes = (col) => (H, tx, sy) => { c.save(); c.globalAlpha = .9; F.box(-.1 * H, sy + .13 * H, .064 * H, .013 * H, col); F.box(.036 * H, sy + .13 * H, .064 * H, .013 * H, col); c.restore(); };
  function setup() {
    Y = F.person({ age: 'teen', skin: '#e3ac86', hair: '#3b2617', hairStyle: 'messy', outfit: 'hoodie', top: '#2c8f8f', bottom: '#39415a', shoes: '#e9e9ee', build: .92, eye: '#5a3a20', seed: 1 });
    GU = F.person({ age: 'old', skin: '#d8957a', hair: '#d9d3c6', hairStyle: 'short', beard: '#d9d3c6', outfit: 'coat', top: '#e3a22b', under: '#27364e', bottom: '#2c323e', shoes: '#26303a', build: 1.2, h: 1.05, eye: '#3f6a7a', seed: 2 });
    MA = F.person({ skin: '#8a5a3c', hair: '#191417', hairStyle: 'bun', lips: '#7a3034', outfit: 'suit', top: '#26365c', under: '#eceae4', tie: '#17203a', bottom: '#1f2a46', shoes: '#15151b', build: .98, eye: '#2f1d12', seed: 3 });
    NI = F.person({ age: 'teen', skin: '#c08a60', hair: '#17131a', hairStyle: 'bun', outfit: 'jacket', top: '#ff6a2a', under: '#2a2a34', bottom: '#ff6a2a', shoes: '#17171d', build: .9, h: .97, eye: '#3a2414', seed: 4, badge: stripes('#fff3c8') });
    DA = F.person({ skin: '#dfa982', hair: '#4a2f1c', hairStyle: 'messy', beard: '#4a2f1c', stubble: 1, outfit: 'shirt', top: '#b8533a', bottom: '#39415a', shoes: '#3a2a20', build: 1.05, h: 1.04, eye: '#5a3a20', seed: 5 });
    OF = F.person({ skin: '#e6b795', hair: '#6a4a30', hairStyle: 'short', outfit: 'jacket', top: '#e8542f', under: '#1d2a48', bottom: '#1d2a48', shoes: '#15151b', build: 1.08, h: 1.05, seed: 6 });
    [['#e6b48c', '#2a1d16', 'short', 1.05, 'adult'], ['#6b4128', '#15110f', 'fade', 1.12, 'adult'], ['#f0c8a4', '#a8622e', 'curly', .95, 'adult'], ['#b9825a', '#8a8a90', 'short', 1.15, 'old'], ['#d9a078', '#3a2618', 'long', .92, 'adult'], ['#8f5b3a', '#17131a', 'curly', 1, 'teen'], ['#e8bd98', '#c9c4be', 'bald', 1.1, 'old'], ['#c98d62', '#221813', 'slick', 1.02, 'adult']].forEach((q, i) => CR.push(F.person(suit({ skin: q[0], hair: q[1], hairStyle: q[2], build: q[3], age: q[4], beard: i === 3 || i === 6 ? q[1] : null, seed: 11 + i }))));
    window.shotStarts = starts; window.SETS = SETS;
  }
  const SETS = {};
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
