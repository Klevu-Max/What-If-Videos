/* The 2 AM Haunting Wasn't an Accident: the haunted house story as ONE 16:9 video (iq style, flat 2D, engine/flat.js, landscape).
   Beats 0-8 = the pilot (Part 1, same audio and shots, no cliffhanger line); beats 9-21 = the solution.
   New sets: fire truck + dawn lawn + police car, spirit board from above, basement with the coal chute (fan, tapping motor, smart plug),
   cut-open house (pipes / CO alarms), street of empty houses, builder's map, sunrise.
   Facts, first half (checked): Vic Tandy (Coventry) felt cold sweat / a grey shape in his lab; cause: a new extractor fan making infrasound
   around 19 Hz (Tandy & Lawrence 1998). W.H. Wilmer's case report (about 100 years ago): a "haunted" family had a faulty furnace leaking CO.
   CO has no colour or smell. An alarm chirp means low battery.
   Facts, second half (checked): CO suspected = fresh air, call 911 / fire department, do not go back in until responders allow it; alarms on
   every level and outside sleeping areas (CPSC). "Ideomotor": William Benjamin Carpenter, 1852; small unconscious movements, credited for
   spirit boards. Sound: 343 m/s in air, about 5,120 m/s in iron (almost 15 times as fast). Coal trucks emptied coal through a small
   foundation door into the basement. A smart device already on an account refuses to be added to a second one. */
const SCENE = (() => {
  const W = (bi, w, n) => E.word(bi, w, n);
  const c = F.c, cl = F.cl, lp = F.lp, ss = F.ss;
  let YOU, MAYA, CRANE, DAD, MOM, TANDY, THEO, FIRE, COP, CARP;
  const OL = '#1c1a22';

  /* ---------------- characters ---------------- */
  function setup() {
    YOU = F.char({ skin: '#e8b08a', hair: '#3b2617', top: '#2c8f8f', bottom: '#3d4560', shoes: '#e9e9ee', hoodie: true, seed: 1,
      hairFront: (r) => { c.beginPath(); c.moveTo(-r * .95, -r * .2); c.quadraticCurveTo(-r * 1.05, -r * 1.15, 0, -r * 1.08); c.quadraticCurveTo(r * 1.05, -r * 1.12, r * .98, -r * .15);
        c.quadraticCurveTo(r * .7, -r * .62, r * .25, -r * .55); c.lineTo(r * .1, -r * .78); c.lineTo(-r * .1, -r * .55); c.lineTo(-r * .35, -r * .72); c.quadraticCurveTo(-r * .7, -r * .55, -r * .95, -r * .2); F.fill('#3b2617'); F.stroke(OL, r * .04); } });
    MAYA = F.char({ skin: '#8a5536', hair: '#1e130d', top: '#9b8cd8', bottom: '#8676c4', shoes: '#f3c6d6', seed: 2, w: .95, eye: '#2a1a10',
      pattern: (H, bob) => { for (let i = 0; i < 7; i++) { const x = (-.12 + (i % 3) * .11 + (i > 2 ? .05 : 0)) * H, y = (-.58 + Math.floor(i / 3) * .1) * H + bob; star(x, y, .014 * H, '#fff3b0'); } },
      backHair: (r) => { [-1, 1].forEach(s => { F.ell(s * r * .95, -r * .75, r * .42, r * .42); F.fill('#1e130d'); F.stroke(OL, r * .04); }); },
      hairFront: (r) => { c.beginPath(); c.moveTo(-r * .98, -r * .1); c.quadraticCurveTo(-r * 1.02, -r * 1.05, 0, -r * 1.06); c.quadraticCurveTo(r * 1.02, -r * 1.05, r * .98, -r * .1); c.quadraticCurveTo(r * .6, -r * .6, 0, -r * .62); c.quadraticCurveTo(-r * .6, -r * .6, -r * .98, -r * .1); F.fill('#1e130d'); F.stroke(OL, r * .04);
        [-1, 1].forEach(s => { F.ell(s * r * .62, -r * .78, r * .1, r * .07); F.fill('#ff8fb8'); }); } });
    CRANE = F.char({ skin: '#f1d2b8', hair: '#b8bcc4', top: '#7a2735', sleeve: '#7a2735', bottom: '#2b2b33', shoes: '#5a3a22', laces: '#efe2c8', robe: '#7a2735', lapel: '#4a1520', belt: '#4a1520', h: 1.12, w: .92, seed: 3, eye: '#41586b',
      mustache: '#9aa0a8', brow: '#8a8f98', dust: .85, collar: '#f4efe6',
      hairFront: (r) => { c.beginPath(); c.moveTo(-r * .97, -r * .05); c.quadraticCurveTo(-r * .95, -r * 1.1, r * .1, -r * 1.08); c.quadraticCurveTo(r * 1.05, -r * 1.0, r * .97, -r * .1); c.quadraticCurveTo(r * .7, -r * .78, -r * .2, -r * .7); c.quadraticCurveTo(-r * .75, -r * .6, -r * .97, -r * .05); F.fill('#c3c7ce'); F.stroke(OL, r * .04);
        for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-r * .6 + i * r * .3, -r * .72 - i * .03 * r); c.quadraticCurveTo(-r * .2 + i * r * .3, -r * 1.0, r * .3 + i * r * .2, -r * .9); F.stroke('#9ea3ab', r * .025); } } });
    DAD = F.char({ skin: '#c98d62', hair: '#2a1d14', top: '#8b939e', bottom: '#4c5f7a', shoes: '#343840', seed: 4, h: 1.08, legStripe: '#6f84a3',
      hairFront: (r) => { c.beginPath(); c.moveTo(-r * .95, -r * .3); c.quadraticCurveTo(-r * .9, -r * 1.08, 0, -r * 1.05); c.quadraticCurveTo(r * .9, -r * 1.08, r * .95, -r * .3); c.quadraticCurveTo(r * .5, -r * .7, 0, -r * .72); c.quadraticCurveTo(-r * .5, -r * .7, -r * .95, -r * .3); F.fill('#2a1d14'); } });
    MOM = F.char({ skin: '#b5785a', hair: '#3a2418', top: '#4f8f6a', bottom: '#4f8f6a', shoes: '#e8d8c8', seed: 5, h: 1.04,
      backHair: (r) => { F.ell(0, -r * 1.02, r * .38, r * .3); F.fill('#3a2418'); },
      hairFront: (r) => { c.beginPath(); c.moveTo(-r * .98, -r * .05); c.quadraticCurveTo(-r, -r * 1.05, 0, -r * 1.05); c.quadraticCurveTo(r, -r * 1.05, r * .98, -r * .05); c.quadraticCurveTo(r * .6, -r * .7, 0, -r * .55); c.quadraticCurveTo(-r * .6, -r * .7, -r * .98, -r * .05); F.fill('#3a2418'); } });
    TANDY = F.char({ skin: '#e7c3a0', hair: '#5a3d26', top: '#f2f2ee', sleeve: '#f2f2ee', bottom: '#4a4f5a', shoes: '#2a2a2a', seed: 6, mustache: '#5a3d26', collar: '#7d9bc1',
      hairFront: (r) => { c.beginPath(); c.moveTo(-r * .97, -r * .15); c.quadraticCurveTo(-r * .9, -r * 1.05, 0, -r * 1.02); c.quadraticCurveTo(r * .9, -r * 1.05, r * .97, -r * .15); c.quadraticCurveTo(r * .5, -r * .6, 0, -r * .62); c.quadraticCurveTo(-r * .5, -r * .6, -r * .97, -r * .15); F.fill('#5a3d26');
        c.beginPath(); c.moveTo(-r * .75, r * .35); c.quadraticCurveTo(0, r * 1.3, r * .75, r * .35); c.quadraticCurveTo(0, r * .8, -r * .75, r * .35); F.fill('#5a3d26'); } });
    THEO = F.char({ skin: '#8a5536', hair: '#1e130d', top: '#d9893a', bottom: '#4a6fa5', shoes: '#e9e9ee', seed: 7, h: .8, eye: '#2a1a10',
      pattern: (H, bob) => { [-.1, .02].forEach(q => F.box(-.16 * H, (-.5 + q) * H + bob, .32 * H, .035 * H, '#f1c48a')); },
      hairFront: (r) => { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * .14); F.ell(Math.cos(a) * r * .82, Math.sin(a) * r * .86, r * .32, r * .3); F.fill('#1e130d'); } F.ell(0, -r * .82, r * .7, r * .3); F.fill('#1e130d'); } });
    const helmet = (col, band) => (r) => { c.beginPath(); c.moveTo(-r * 1.02, -r * .42); c.quadraticCurveTo(-r * 1.0, -r * 1.35, 0, -r * 1.38); c.quadraticCurveTo(r * 1.0, -r * 1.35, r * 1.02, -r * .42); c.closePath(); F.fill(col); F.stroke(OL, r * .05); F.rr(-r * 1.28, -r * .54, r * 2.56, r * .2, r * .1); F.fill(col); F.stroke(OL, r * .05); F.rr(-r * .24, -r * 1.12, r * .48, r * .46, r * .08); F.fill(band); F.stroke(OL, r * .04); };
    FIRE = F.char({ skin: '#d9a07a', hair: '#3a2416', top: '#3b3f4a', bottom: '#3b3f4a', shoes: '#1b1b20', seed: 8, h: 1.08, w: 1.08, pattern: (H, bob) => { F.box(-.172 * H, -.45 * H + bob, .344 * H, .035 * H, '#e8f04a'); F.box(-.172 * H, -.45 * H + bob + .035 * H, .344 * H, .012 * H, '#c9ced4'); }, legStripe: '#e8f04a', hairFront: helmet('#c62f2b', '#ffd21f') });
    COP = F.char({ skin: '#a8714c', hair: '#1c1410', top: '#2f4a7a', bottom: '#223048', shoes: '#15151a', seed: 9, h: 1.05, pattern: (H, bob) => { star(.07 * H, -.52 * H + bob, .032 * H, '#ffd21f'); F.box(-.168 * H, -.33 * H + bob, .336 * H, .035 * H, '#15151a'); }, collar: '#1c2c4c',
      backHair: (r) => { F.ell(r * .1, r * .55, r * .75, r * .6); F.fill('#1c1410'); }, hairFront: (r) => { c.beginPath(); c.moveTo(-r * 1.0, -r * .3); c.quadraticCurveTo(-r * 1.1, -r * 1.25, 0, -r * 1.22); c.quadraticCurveTo(r * 1.1, -r * 1.25, r * 1.0, -r * .3); c.closePath(); F.fill('#223456'); F.stroke(OL, r * .05); F.rr(-r * .85, -r * .5, r * 1.7, r * .2, r * .1); F.fill('#15151a'); star(0, -r * .8, r * .17, '#ffd21f'); } });
    CARP = F.char({ skin: '#ecc9a8', hair: '#d9d5cc', top: '#2f2a2a', sleeve: '#2f2a2a', bottom: '#2f2a2a', seed: 10, collar: '#f4f1e8', brow: '#c9c4b8', eye: '#4a5a6a',
      backHair: (r) => { [-1, 1].forEach(q => { F.ell(q * r * .92, r * .1, r * .3, r * .55); F.fill('#d9d5cc'); F.stroke(OL, r * .04); }); },
      hairFront: (r) => { c.beginPath(); c.moveTo(-r * .97, -r * .2); c.quadraticCurveTo(-r * .85, -r * 1.02, 0, -r * 1.0); c.quadraticCurveTo(r * .85, -r * 1.02, r * .97, -r * .2); c.quadraticCurveTo(r * .55, -r * .8, 0, -r * .8); c.quadraticCurveTo(-r * .55, -r * .8, -r * .97, -r * .2); F.fill('#d9d5cc'); } });
  }
  function star(x, y, r, col) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); F.fill(col); }

  /* ---------------- HUD ---------------- */
  const SPK = { YOU: 'N', MAYA: 'MAYA', CRANE: 'CRANE' };
  function mins(t) { const T3 = W(6, 'Three'); if (t < T3) return 120 + Math.floor(t / T3 * 58); const A = [[T3, 180], [TL.beats[9].t0, 200], [W(11, 'Then'), 230], [W(14, 'Five'), 300], [W(18, 'But'), 345], [W(19, 'Six'), 360], [W(21, 'sun'), 432]]; let q = A[0], nx = 999; A.forEach((x, i) => { if (t >= x[0]) { q = x; nx = A[i + 1] ? A[i + 1][1] - 1 : 999; } }); return Math.min(nx, q[1] + Math.floor((t - q[0]) / 8)); }
  function clockText(t) { const m = mins(t), h = Math.floor(m / 60), mm = m % 60; return `${h}:${String(mm).padStart(2, '0')} AM`; }
  function count(list) { return list.filter(x => E.t >= x).length; }
  function popAt(list) { let p = 0; list.forEach(x => { const a = E.t - x; if (a >= 0 && a < .5) p = Math.max(p, Math.sin(a / .5 * Math.PI)); }); return p; }
  function hud(alpha) {
    const t = E.t, clue = [W(2, 'shivering'), W(3, 'infrasound'), W(4, 'carbon'), W(7, 'shoes'), W(7, 'dust'), W(8, 'photos'), W(8, 'key'), W(11, 'three'), W(13, 'leave'), W(14, 'clean'), W(15, 'fan'), W(16, 'motor'), W(17, 'already'), W(18, 'sign'), W(19, 'chute')];
    const bel = [[0, 20], [W(2, 'draft'), 35], [W(3, 'infrasound'), 60], [W(5, 'help'), 85], [W(12, 'effect'), 92], [W(19, 'told'), 100]]; let b = 20; bel.forEach(q => { if (t >= q[0]) b = q[1]; });
    const left = 432 - mins(t), up = left <= 0, secs = 59 - Math.floor((t * 1) % 60);
    const iqPop = Math.max(popAt([W(0, 'infinite'), W(4, 'IQ'), W(7, 'infinite'), W(10, 'wrong'), W(14, 'clean'), W(21, 'infinite')]), 0);
    F.hud([['IQ:', '\u221E', { pop: iqPop, vc: '#5ff2ff' }], [clockText(t), null]],
      [[up ? 'SUNRISE' : 'SUNRISE IN', up ? 'NOW' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}:${String(secs).padStart(2, '0')}`, { vc: '#f2f4fa' }], ['GHOST EVIDENCE', 0, { pop: popAt([W(1, 'zero'), W(21, 'zero')]) }],
       ['CLUES', count(clue), { pop: popAt(clue), vc: '#5ff2ff' }], ['MAYA BELIEVES YOU', b + '%', { pop: popAt(bel.slice(1).map(q => q[0])), vc: '#ff8fb8' }]], alpha);
  }

  /* ---------------- sets ---------------- */
  function sky(t, top, bot) { F.screen(); c.fillStyle = F.lg(0, 0, 0, 1080, [[0, top || '#0c1530'], [1, bot || '#2a3a6a']]); c.fillRect(0, 0, 1920, 1080); }
  function moon(x, y, r) { F.glow(x, y, r * 4, 'rgba(200,220,255,.35)'); F.ell(x, y, r, r); F.fill('#f3eed8'); [[.3, -.2, .18], [-.25, .25, .12], [.1, .4, .08]].forEach(q => { F.ell(x + q[0] * r, y + q[1] * r, q[2] * r, q[2] * r); F.fill('#ddd5b8'); }); }
  function stars(t) { for (let i = 0; i < 70; i++) { const x = F.rnd(i) * 1920, y = F.rnd(i + 50) * 520, a = .4 + .6 * Math.abs(Math.sin(t * .8 + i)); c.globalAlpha = a; F.ell(x, y, 1.6, 1.6); F.fill('#fff'); } c.globalAlpha = 1; }
  function victorian(x, y, s, lit, t) {   // Maya's old house, front facade (x = centre, y = ground)
    c.save(); c.translate(x, y); c.scale(s, s);
    const wall = F.pattern('siding', 60, 24, (g, w, h) => { g.fillStyle = '#4b3f6b'; g.fillRect(0, 0, w, h); g.fillStyle = '#3d3359'; g.fillRect(0, h - 4, w, 4); g.fillStyle = '#56497a'; g.fillRect(0, 0, w, 3); });
    F.poly([[-430, 0], [-430, -520], [430, -520], [430, 0]]); c.fillStyle = wall; c.fill(); F.stroke(OL, 4);
    F.poly([[-470, -510], [0, -800], [470, -510]]); F.fill('#2b2440'); F.stroke(OL, 4);                                   // main gable roof
    F.poly([[120, -520], [120, -760], [330, -760], [330, -520]]); c.fillStyle = wall; c.fill(); F.stroke(OL, 4);          // tower
    F.poly([[100, -750], [225, -980], [350, -750]]); F.fill('#2b2440'); F.stroke(OL, 4); F.line(225, -980, 225, -1030, '#2b2440', 6);
    F.poly([[-40, -620], [0, -690], [40, -620]]); F.fill('#3d3359');
    const win = (wx, wy, w, h, on) => { F.box(wx - w / 2 - 12, wy - h / 2 - 12, w + 24, h + 24, '#e9e1cf', 4); F.box(wx - w / 2, wy - h / 2, w, h, on ? '#ffd98a' : '#1d2340');
      if (on) F.glow(wx, wy, w * 1.6, 'rgba(255,200,110,.45)'); F.line(wx, wy - h / 2, wx, wy + h / 2, '#e9e1cf', 6); F.line(wx - w / 2, wy, wx + w / 2, wy, '#e9e1cf', 6); };
    win(-280, -390, 110, 150, lit[0]); win(-100, -390, 110, 150, lit[1]); win(225, -650, 90, 120, lit[2]); win(-280, -170, 110, 150, lit[3]); win(225, -390, 110, 150, lit[4]);
    // porch + door
    F.box(-120, -260, 230, 20, '#e9e1cf'); [-110, 100].forEach(px => F.box(px - 8, -245, 16, 245, '#e9e1cf')); F.poly([[-140, -260], [-10, -330], [130, -260]]); F.fill('#2b2440');
    F.box(-60, -220, 110, 220, '#6a2f3a', 6); F.ell(30, -110, 7, 7); F.fill('#d9b44a'); F.box(-150, -10, 290, 14, '#9a8f84');
    // basement window (low, by the ground) - a faint glow
    F.box(270, -60, 120, 46, '#141828', 4); F.stroke('#e9e1cf', 6); if (lit[5]) F.glow(330, -37, 120, 'rgba(255,90,70,.35)');
    c.restore(); }
  function craneHouse(x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); F.box(-260, -360, 520, 360, '#5d6b58'); F.poly([[-300, -350], [0, -560], [300, -350]]); F.fill('#2f3330'); F.stroke(OL, 4);
    F.box(-200, -280, 110, 120, '#1d2340'); F.box(90, -280, 110, 120, '#1d2340'); F.box(-50, -200, 100, 200, '#3a2a20'); c.restore(); }
  function fence(y0, x0, x1, col) { for (let x = x0; x < x1; x += 46) { F.poly([[x, y0], [x, y0 - 110], [x + 15, y0 - 130], [x + 30, y0 - 110], [x + 30, y0]]); F.fill(col || '#d8d2c4'); } F.box(x0, y0 - 90, x1 - x0, 14, col || '#d8d2c4'); F.box(x0, y0 - 40, x1 - x0, 14, col || '#d8d2c4'); }
  function tree(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * .6) * .01); F.poly([[-18, 0], [-10, -260], [10, -260], [18, 0]]); F.fill('#2a2230');
    [[-.7, -200, 160], [.6, -230, 150], [-.3, -300, 120], [.9, -150, 110]].forEach(q => { c.save(); c.translate(0, q[1]); c.rotate(q[0]); F.line(0, 0, 0, -q[2], '#2a2230', 12); F.line(0, -q[2] * .6, 40, -q[2] * .85, '#2a2230', 6); c.restore(); }); c.restore(); }
  function exterior(t, o) { o = o || {}; sky(t, o.top, o.bot); if (o.starA !== 0) stars(t); if (o.sun) { F.glow(1500, o.sunY || 330, 620, 'rgba(255,200,110,.9)'); F.ell(1500, o.sunY || 330, 95, 95); F.fill('#fff0b8'); } else if (!o.top) moon(1560, 170, 70);
    F.cam(960, 540, 1); if (o.cam) o.cam();
    // hills + lawn
    F.poly([[-400, 760], [300, 690], [900, 730], [1500, 680], [2400, 740], [2400, 1400], [-400, 1400]]); F.fill('#1d3b33');
    F.poly([[-400, 820], [2400, 800], [2400, 1400], [-400, 1400]]); F.fill('#2d5a45');
    for (let i = 0; i < 160; i++) { const x = F.rnd(i + 9) * 2600 - 400, y = 840 + F.rnd(i + 3) * 300; F.line(x, y, x + 4, y - 14, '#3b7056', 3); }
    craneHouse(1650, 830, .8); tree(1250, 830, 1.1, t); tree(-60, 840, 1.3, t + 1);
    victorian(620, 830, .78, o.lit || [1, 0, 1, 0, 1, 1], t);
    fence(860, -400, 330); fence(860, 940, 1420);
    F.box(-400, 870, 2800, 26, '#7a6f66'); // path
    if (o.after) o.after();
    F.night(o.dk == null ? .18 : o.dk); F.vignette(o.sun ? .2 : .5); if (o.late) o.late(); }
  function wallpaper() { return F.pattern('damask', 120, 160, (g, w, h) => { g.fillStyle = '#2d5466'; g.fillRect(0, 0, w, h); g.fillStyle = '#366276';
      const m = (cx, cy) => { g.beginPath(); g.ellipse(cx, cy, 16, 28, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx, cy - 46); g.quadraticCurveTo(cx + 26, cy - 20, cx, cy); g.quadraticCurveTo(cx - 26, cy - 20, cx, cy - 46); g.fill(); g.beginPath(); g.moveTo(cx, cy + 46); g.quadraticCurveTo(cx + 22, cy + 22, cx, cy); g.quadraticCurveTo(cx - 22, cy + 22, cx, cy + 46); g.fill(); };
      m(30, 50); m(90, 130); m(90, -30); }); }
  function floorPat() { return F.pattern('floor', 240, 40, (g, w, h) => { g.fillStyle = '#5b3a26'; g.fillRect(0, 0, w, h); g.fillStyle = '#4c3020'; g.fillRect(0, h - 4, w, 4); g.fillRect(150, 0, 4, h); g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, 4, w, 6); }); }
  /* living room: o.candle (lean 0..1), o.glass (shiver 0..1), o.rad (radiator knock age), o.cold (door wisps 0..1), o.hum (rings 0..1) */
  function living(t, o) { o = o || {};
    F.cam(960, 540, 1); if (o.cam) o.cam();
    c.fillStyle = wallpaper(); c.fillRect(-200, -200, 2400, 960);
    F.box(-200, 560, 2400, 200, '#4a2e22'); for (let x = -180; x < 2200; x += 150) { F.rr(x, 585, 120, 150, 6); F.stroke('#3a2219', 5); }   // wainscot
    F.box(-200, 548, 2400, 16, '#6d4632'); F.box(-200, 740, 2400, 22, '#3a2219');
    c.fillStyle = floorPat(); c.fillRect(-200, 760, 2400, 600);
    // stairs (left) going up
    for (let i = 0; i < 9; i++) { F.box(20 + i * 30, 740 - i * 62, 300 - i * 30, 62, i % 2 ? '#5b3a26' : '#64412b'); F.line(20 + i * 30, 740 - i * 62, 320, 740 - i * 62, '#3a2219', 4); }
    F.line(40, 700, 330, 140, '#6d4632', 14); for (let i = 0; i < 9; i++) F.line(60 + i * 30, 690 - i * 62, 60 + i * 30, 620 - i * 62, '#6d4632', 8);
    // window + moon + curtains + radiator
    F.box(1500, 170, 260, 340, '#e2d6bf', 6); c.save(); F.rr(1515, 185, 230, 310, 4); c.clip(); c.fillStyle = F.lg(0, 185, 0, 495, [[0, '#0d1838'], [1, '#2c3f75']]); c.fillRect(1515, 185, 230, 310); moon(1660, 260, 34); tree(1560, 520, .45, t); c.restore();
    F.line(1630, 185, 1630, 495, '#e2d6bf', 8); F.line(1515, 340, 1745, 340, '#e2d6bf', 8);
    [[1470, 1], [1790, -1]].forEach(q => { const sw = Math.sin(t * .7 + q[0]) * 6; F.poly([[q[0] - 40, 150], [q[0] + 40, 150], [q[0] + 30 + sw, 560], [q[0] - 50 + sw, 560]]); F.fill('#7a2632'); F.stroke('#5a1a24', 4); });
    F.box(1440, 140, 390, 18, '#8a6a40', 6);
    const rk = o.rad != null && o.rad >= 0 && o.rad < .35 ? Math.sin(o.rad * 90) * 4 * (1 - o.rad / .35) : 0;
    c.save(); c.translate(rk, 0); for (let i = 0; i < 9; i++) F.box(1515 + i * 26, 600, 20, 140, '#9aa0a6', 8); F.box(1505, 720, 250, 20, '#7d848b', 6); F.box(1745, 690, 30, 20, '#7d848b', 4); F.ell(1790, 700, 14, 14); F.fill('#b33a2e'); c.restore();
    // fireplace + portrait
    F.box(760, 380, 380, 380, '#8a7a6c', 6); F.box(830, 470, 240, 290, '#1a1614', 4); F.box(740, 360, 420, 32, '#5b3a26', 6);
    for (let i = 0; i < 6; i++) { F.line(760, 400 + i * 60, 830, 400 + i * 60, '#74665a', 3); F.line(1070, 400 + i * 60, 1140, 400 + i * 60, '#74665a', 3); }
    F.box(830, 90, 240, 250, '#b08a3a', 8); F.box(848, 108, 204, 214, '#3b4a3a'); F.ell(950, 200, 58, 70); F.fill('#d9c2a0'); F.poly([[880, 322], [890, 260], [950, 245], [1010, 260], [1020, 322]]); F.fill('#2a2a3a');
    F.ell(950, 160, 62, 40); F.fill('#2a2a3a'); const pe = o.portraitEyes || 0; [-1, 1].forEach(s => { F.ell(950 + s * 22 + pe * 6, 200, 9, 6); F.fill('#1a1a1a'); });
    // basement door (with gap + cold air)
    F.box(1250, 300, 200, 460, '#4a3026', 6); F.box(1235, 288, 230, 18, '#6d4632'); [-1, 1].forEach(s => F.box(s < 0 ? 1235 : 1450, 300, 15, 460, '#6d4632'));
    F.rr(1275, 330, 150, 170, 6); F.stroke('#3a2219', 6); F.rr(1275, 530, 150, 190, 6); F.stroke('#3a2219', 6); F.ell(1420, 540, 10, 10); F.fill('#c9a24a');
    F.box(1255, 754, 190, 6, o.hum ? '#c44a3a' : '#2a1a14');
    if (o.cold) { c.save(); c.globalAlpha = .55 * o.cold; for (let i = 0; i < 7; i++) { const ph = (t * .35 + i / 7) % 1, x = 1260 - ph * 260, y = 752 - Math.sin(ph * 3 + i) * 12 - ph * 25; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - 40, y - 12, x - 70, y + 10, x - 110, y - 6); F.stroke('rgba(200,235,255,.9)', 5); } c.restore(); }
    if (o.hum) { c.save(); for (let i = 0; i < 4; i++) { const ph = (t * .5 + i / 4) % 1; c.globalAlpha = o.hum * (1 - ph) * .6; F.ell(1350, 760, 80 + ph * 260, 30 + ph * 90); F.stroke('#ff6a55', 4); } c.restore(); }
    // grandfather clock
    F.box(1830, 240, 130, 520, '#4a2a1c', 8); F.ell(1895, 320, 46, 46); F.fill('#efe6cf'); F.stroke('#b08a3a', 5);
    const mm = (t / 60) * Math.PI * 2; F.line(1895, 320, 1895 + Math.sin(mm) * 34, 320 - Math.cos(mm) * 34, '#222', 4); F.line(1895, 320, 1895 + Math.sin(1.1) * 22, 320 - Math.cos(1.1) * 22, '#222', 5);
    const pa = Math.sin(t * 3.1) * .25; F.box(1850, 400, 90, 300, '#2a1810', 4); F.line(1895, 410, 1895 + Math.sin(pa) * 200, 410 + Math.cos(pa) * 200, '#b08a3a', 4); F.ell(1895 + Math.sin(pa) * 230, 410 + Math.cos(pa) * 230, 26, 26); F.fill('#c9a24a');
    // couch
    F.box(360, 590, 400, 120, '#7c3a3a', 26); F.box(340, 660, 440, 120, '#8c4444', 26); F.box(320, 620, 60, 160, '#6e3232', 24); F.box(740, 620, 60, 160, '#6e3232', 24); F.box(420, 650, 140, 60, '#a85e5e', 18); F.box(580, 650, 140, 60, '#a85e5e', 18);
    // rug
    F.ell(900, 960, 520, 90); F.fill('#6b2f3a'); F.ell(900, 960, 470, 70); F.stroke('#c9a24a', 6);
    // side table with candle + glass (front)
    sideTable(1150, 900, t, o);
    if (o.after) o.after();
    F.night(.28); F.glow(1150 + (o.candle || 0) * 10, 700, 520, 'rgba(255,170,80,.55)', .9); F.glow(1630, 330, 400, 'rgba(150,180,255,.25)'); F.vignette(.55);
    if (o.late) o.late(); }
  function sideTable(x, y, t, o) { F.box(x - 110, y - 180, 220, 24, '#5b3a26', 6); F.line(x - 90, y - 160, x - 100, y, '#4a2e22', 12); F.line(x + 90, y - 160, x + 100, y, '#4a2e22', 12); F.line(x - 95, y - 60, x + 95, y - 60, '#4a2e22', 8);
    // candle
    F.box(x - 65, y - 250, 30, 72, '#f1e6c8', 4); F.ell(x - 50, y - 180, 34, 8); F.fill('#c9a24a'); const lean = (o.candle || 0) * .5 + Math.sin(t * 9) * .04;
    c.save(); c.translate(x - 50, y - 254); c.rotate(lean); F.glow(0, -16, 60, 'rgba(255,190,90,.8)'); F.ell(0, -16, 9, 20); F.fill('#ffb43a'); F.ell(0, -10, 5, 11); F.fill('#fff3c4'); c.restore();
    // glass of water
    const gx = x + 40, gy = y - 182; F.poly([[gx - 26, gy - 80], [gx + 26, gy - 80], [gx + 20, gy], [gx - 20, gy]]); F.fill('rgba(190,225,255,.35)'); F.stroke('rgba(230,245,255,.9)', 3);
    const sh = o.glass || 0, wy = gy - 50 + Math.sin(t * 40) * 1.5 * sh; F.poly([[gx - 22, wy], [gx + 22, wy], [gx + 19, gy - 4], [gx - 19, gy - 4]]); F.fill('rgba(90,170,230,.55)');
    for (let i = 0; i < 3 && sh > 0; i++) { const ph = (t * 3 + i / 3) % 1; c.globalAlpha = sh * (1 - ph); F.ell(gx, wy, 4 + ph * 18, 1 + ph * 3); F.stroke('#e8f6ff', 2); } c.globalAlpha = 1; }
  function hallway(t, o) { o = o || {}; F.cam(960, 540, 1); if (o.cam) o.cam();
    c.fillStyle = F.pattern('stripes', 80, 80, (g, w, h) => { g.fillStyle = '#5b5476'; g.fillRect(0, 0, w, h); g.fillStyle = '#665f84'; g.fillRect(0, 0, 30, h); }); c.fillRect(-200, -200, 2400, 960);
    F.box(-200, 740, 2400, 22, '#3a2219'); c.fillStyle = floorPat(); c.fillRect(-200, 760, 2400, 600);
    // picture frames + moving boxes
    [[300, 260, 160, 200], [520, 300, 120, 150], [1500, 250, 180, 140]].forEach(q => { F.box(q[0], q[1], q[2], q[3], '#b08a3a', 6); F.box(q[0] + 12, q[1] + 12, q[2] - 24, q[3] - 24, '#9fb6c9'); F.ell(q[0] + q[2] / 2, q[1] + q[3] * .45, q[2] * .16, q[2] * .16); F.fill('#7b5b46'); });
    [[200, 760, 240, 170], [420, 760, 180, 130], [1450, 760, 260, 190]].forEach(q => { F.box(q[0], q[1] - q[3], q[2], q[3], '#c49a62', 6); F.box(q[0], q[1] - q[3], q[2], 20, '#b0844f', 4); F.line(q[0] + q[2] / 2, q[1] - q[3], q[0] + q[2] / 2, q[1] - q[3] + 50, '#d9c08a', 10);
      F.text('MOVING', q[0] + q[2] / 2, q[1] - q[3] * .45, 26, '#6b4a2a', { weight: 900 }); });
    // light switch + CO alarm
    F.box(880, 470, 50, 80, '#efe8da', 6); F.box(898, 490, 14, 30, '#d8cfbd', 3);
    coAlarm(1100, 420, 1, o.open || 0, t, o.led);
    if (o.after) o.after(); F.night(.22); F.glow(960, 80, 700, 'rgba(255,210,150,.35)'); F.vignette(.5); if (o.late) o.late(); }
  function coAlarm(x, y, s, open, t, led) { c.save(); c.translate(x, y); c.scale(s, s);
    F.box(-110, -150, 220, 300, '#f4f4f0', 34); F.stroke('#c9c9c2', 5); for (let i = 0; i < 6; i++) F.box(-70, -110 + i * 22, 140, 8, '#d6d6cf', 4);
    F.text('CO', 0, 50, 46, '#c0392b', { weight: 900 }); F.text('ALARM', 0, 92, 26, '#555', { weight: 800 }); F.ell(70, -125, 9, 9); F.fill(led ? (Math.sin(t * 6) > 0 ? '#3ee06a' : '#1d5a2c') : '#5a5a5a');
    if (open > 0) { // battery door swings open: empty compartment
      F.box(-80, 110, 160, 70 * open, '#2a2a2a', 6); c.save(); c.translate(-80, 110 + 70 * open); c.scale(1, -1 + 2 * (1 - open)); F.box(0, 0, 160, 18, '#e8e8e2', 4); c.restore();
      if (open > .8) { F.line(-50, 128, -50, 168, '#c9a24a', 6); F.line(50, 128, 50, 168, '#c9a24a', 6); F.text('+', -30, 150, 24, '#888'); F.text('\u2212', 30, 150, 24, '#888'); } }
    c.restore(); }
  /* ---------------- polaroid / card contents ---------------- */
  function soldSign(w, h, t) { c.fillStyle = F.lg(0, 0, 0, h, [[0, '#1a2a52'], [1, '#2d5a45']]); c.fillRect(0, 0, w, h); F.line(w * .5, h * .35, w * .5, h, '#d8d2c4', 14);
    F.box(w * .18, h * .18, w * .64, h * .36, '#f4efe6', 8); F.text('FOR SALE', w * .5, h * .28, 52, '#c0392b', { weight: 900 }); F.text('$$$$$', w * .5, h * .42, 60, '#2b2b2b', { weight: 900 });
    const k = ss(0, .6, t); if (k > 0) { c.globalAlpha = k; F.line(w * .26, h * .46, w * .74, h * .38, '#c0392b', 12); c.globalAlpha = 1; F.box(w * .52, h * .5, w * .38, h * .2 * k, '#ffd21f', 8); F.text('$', w * .71, h * .6, 70 * k, '#1b1b1b', { weight: 900 }); } }
  function tandyLab(w, h, t, ghostA) { c.fillStyle = '#c9b48f'; c.fillRect(0, 0, w, h); F.box(0, h * .72, w, h * .28, '#8a7458');
    F.box(w * .62, h * .1, w * .24, h * .2, '#6f6250', 6); const a = t * 30; for (let i = 0; i < 3; i++) { c.save(); c.translate(w * .74, h * .2); c.rotate(a + i * 2.09); F.ell(0, -h * .05, w * .02, h * .05); F.fill('#3d352b'); c.restore(); }
    F.box(w * .3, h * .55, w * .45, h * .05, '#5b4a36', 4); F.box(w * .34, h * .6, w * .04, h * .2, '#5b4a36'); F.box(w * .67, h * .6, w * .04, h * .2, '#5b4a36');
    TANDY.draw({ x: w * .52, y: h * .92, s: h * .62, mood: 'scared', look: [-.8, 0], pose: FACE(1), talk: 0 });
    for (let i = 0; i < 3; i++) { const ph = (t * .8 + i / 3) % 1; F.ell(w * .47 + i * 16, h * .34 + ph * 40, 4, 7); c.globalAlpha = 1 - ph; F.fill('#7fc8ff'); c.globalAlpha = 1; }
    if (ghostA > 0) { c.save(); c.globalAlpha = ghostA * .55; F.poly([[w * .02, h * .9], [w * .05, h * .3], [w * .12, h * .22], [w * .19, h * .3], [w * .22, h * .9]]); F.fill('#e8ecf2'); F.ell(w * .1, h * .3, w * .055, h * .07); F.fill('#e8ecf2'); c.restore(); }
    c.fillStyle = 'rgba(120,80,30,.18)'; c.fillRect(0, 0, w, h); }
  function waveCard(x, y, k, t) { if (k <= 0) return; c.save(); c.translate(x, y); const sc = F.back(cl(k, 0, 1), 1.2); c.scale(sc, sc); c.globalAlpha = cl(k * 3, 0, 1);
    F.box(-560, -240, 1120, 480, 'rgba(16,22,40,.95)', 26); F.rr(-560, -240, 1120, 480, 26); F.stroke('#5ff2ff', 4);
    F.text('INFRASOUND', 0, -180, 66, '#5ff2ff', { weight: 900 });
    c.beginPath(); for (let x2 = -500; x2 <= 500; x2 += 4) { const yy = -40 + Math.sin(x2 / 75 - t * 3) * 70; x2 === -500 ? c.moveTo(x2, yy) : c.lineTo(x2, yy); } F.stroke('#ff6a55', 8);
    F.text('about 19 waves per second', 0, 80, 52, '#f2f4fa', { weight: 800 }); F.text('too low to hear \u2014 the body still feels it', 0, 150, 42, '#c9d3e6', { weight: 800 });
     c.restore(); }
  function caseReport(w, h, t) { c.fillStyle = '#e9dfc5'; c.fillRect(0, 0, w, h); F.text('CASE REPORT', w * .5, h * .1, 40, '#5a3d26', { weight: 900 }); F.line(w * .1, h * .17, w * .9, h * .17, '#5a3d26', 3);
    for (let i = 0; i < 4; i++) F.line(w * .1, h * (.24 + i * .06), w * (.9 - (i % 2) * .2), h * (.24 + i * .06), '#a8987a', 5);
    F.box(w * .1, h * .5, w * .8, h * .44, '#d8cdb2', 6); // drawing: family in a doorway, two pale strangers
    const fam = [[.25, '#8a7458'], [.35, '#8a7458'], [.42, '#8a7458']]; fam.forEach(q => { F.ell(w * q[0], h * .7, w * .03, w * .03); F.fill(q[1]); F.box(w * q[0] - w * .03, h * .73, w * .06, h * .16, q[1], 6); });
    [.68, .8].forEach((q, i) => { c.globalAlpha = .45 + .1 * Math.sin(t * 2 + i); F.ell(w * q, h * .66, w * .035, w * .035); F.fill('#9aa4b0'); F.box(w * q - w * .035, h * .69, w * .07, h * .2, '#9aa4b0', 6); c.globalAlpha = 1; });
    F.text('footsteps \u2022 strangers', w * .5, h * .55, 26, '#5a3d26', { weight: 800 }); c.fillStyle = 'rgba(120,80,30,.12)'; c.fillRect(0, 0, w, h); }
  function furnace(x, y, s, t, k) { c.save(); c.translate(x, y); c.scale(s, s);
    F.box(-170, -420, 340, 420, '#6b6f73', 16); F.box(-150, -400, 300, 60, '#585c60', 8); F.box(-100, -300, 200, 160, '#2b2522', 10);
    F.glow(0, -220, 160, 'rgba(255,120,40,.7)', .7 + .3 * Math.sin(t * 7)); for (let i = 0; i < 5; i++) F.ell(-60 + i * 30, -170, 12, 22 + Math.sin(t * 9 + i) * 6); c.globalAlpha = .9; F.fill('#ffb43a'); c.globalAlpha = 1;
    F.box(-40, -560, 80, 150, '#7d8288', 6); // flue pipe with a crack
    F.line(-40, -500, 10, -470, '#1b1b1b', 5); F.line(10, -470, 0, -440, '#1b1b1b', 5);
    // CO leak: gray translucent puffs drifting out (invisible in real life: drawn as a ghostly haze)
    c.save(); for (let i = 0; i < 14; i++) { const ph = (t * .25 + i / 14) % 1; c.globalAlpha = k * .35 * (1 - ph); F.ell(-10 + ph * (i % 2 ? 260 : -240), -470 - ph * 160, 30 + ph * 70, 22 + ph * 50); F.fill('#c3c8d0'); } c.restore();
    c.restore(); }
  function evidenceBoard(t) { F.screen(); c.fillStyle = F.pattern('cork', 64, 64, (g, w, h) => { g.fillStyle = '#9a6b3f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(60,35,15,${Math.random() * .25})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }); c.fillRect(0, 0, 1920, 1080);
    c.translate(960, 330); c.scale(.84, .84); c.translate(-960, -330);
    const pins = [[430, 380], [960, 330], [1490, 400], [960, 780]];
    const k = (w, d) => cl((E.t - W(8, w)) / (d || .5), 0, 1);
    c.save(); c.globalAlpha = .9; [[0, 1, 'photos'], [1, 2, 'knocking'], [2, 3, 'key'], [0, 3, 'key']].forEach(q => { const a = pins[q[0]], b = pins[q[1]], u = k(q[2], .8); if (u <= 0) return; F.line(a[0], a[1], lp(a[0], b[0], u), lp(a[1], b[1], u), '#c0392b', 5); }); c.restore();
    F.polaroid(430, 430, 460, 300, -5, (w, h) => { c.fillStyle = wallpaper(); c.fillRect(0, 0, w, h); F.box(0, h * .75, w, h * .25, '#5b3a26'); F.box(w * .55, h * .2, w * .22, h * .55, '#4a3026', 4); F.box(w * .12, h * .45, w * .3, h * .3, '#7c3a3a', 12); F.text('LISTING PHOTO', w * .5, h * .1, 24, '#fff', { weight: 900, stroke: '#000', sw: 6 }); }, 'NO FAN IN PHOTOS', k('fan', .4));
    F.polaroid(960, 380, 440, 280, 4, (w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); F.text('MOVE-IN WEEK', w / 2, h * .25, 34, '#2b2b2b', { weight: 900 }); F.text('KNOCK KNOCK KNOCK', w / 2, h * .62, 34, '#c0392b', { weight: 900 }); }, 'KNOCKS START', k('knocking', .4));
    F.polaroid(1490, 450, 460, 300, -3, (w, h) => { c.fillStyle = '#2d3a52'; c.fillRect(0, 0, w, h); keyIcon(w * .3, h * .5, 1, '#d9b44a'); keyIcon(w * .7, h * .5, 1, '#c3c7ce'); F.text('DAD', w * .3, h * .85, 28, '#fff', { weight: 900 }); F.text('???', w * .7, h * .85, 28, '#fff', { weight: 900 }); }, '2 BASEMENT KEYS', k('key', .4));
    F.polaroid(960, 790, 380, 240, 2, (w, h) => { c.fillStyle = '#1e1a24'; c.fillRect(0, 0, w, h); CRANE.draw({ x: w * .5, y: h * 1.98, s: h * 1.8, mood: 'sly', look: [.3, 0] }); }, 'MR. CRANE', k('man', .4));
    pins.forEach(p => { F.ell(p[0], p[1] - 110, 12, 12); F.fill('#d9342b'); }); F.screen(); }
  function keyIcon(x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); F.ell(-40, 0, 30, 30); F.stroke(col, 14); F.line(-10, 0, 70, 0, col, 14); F.line(50, 0, 50, 26, col, 12); F.line(68, 0, 68, 20, col, 12); c.restore(); }
  function calloutAt(x, y, label, k, side) { if (k <= 0) return; k = cl(k, 0, 1); c.save(); c.globalAlpha = cl(k * 3, 0, 1); F.ell(x, y, 46 * F.back(k), 46 * F.back(k)); F.stroke('#ffd21f', 6);
    const lx = x + side * 260, ly = y - 40; F.line(x + side * 46, y, lx - side * 10, ly, '#ffd21f', 5); c.font = '900 38px Mont'; const tw = c.measureText(label).width; const bx = side > 0 ? lx : lx - tw - 36;
    F.box(bx, ly - 30, tw + 36, 60, '#ffd21f', 14); F.text(label, bx + 18 + tw / 2, ly + 2, 38, '#16121a', { weight: 900 }); c.restore(); }
  function dim(a) { F.screen(); c.fillStyle = `rgba(6,8,16,${a})`; c.fillRect(0, 0, 1920, 1080); }

  /* ---------------- helpers for people in shots ---------------- */
  const talk = (who) => F.talk(who, E.t);
  const STEPS = () => [.13, .83, 1.41, 2.22].map(x => W(1, 'Did') - 1.0 + x);                       // footstep thuds (sfx/footsteps.mp3 onsets)
  const TEMPLE = (w) => [F.P.down[0], F.reach(1, F.spot('temple', 1), w)];                      // finger on the temple: thinking
  const FACE = (w) => [F.reach(-1, F.spot('face', -1), w), F.reach(1, F.spot('face', 1), w)];   // both hands up beside the face: scared
  const RUB = (w) => [F.P.down[0], F.reach(1, F.rubAt(F.spot('headSide', 1), E.t), w)];          // hand rubbing the side of the head
  const after = (bi, w, d) => cl((E.t - W(bi, w)) / (d || .5), 0, 1);
  const poseAt = (bi, w, from, to, d) => F.mixPose(from, to, after(bi, w, d || .45));
  const you = (x, y, s, o) => YOU.draw(Object.assign({ x, y, s, talk: 0, mood: 'calm', look: [0, 0] }, o));
  const maya = (x, y, s, o) => MAYA.draw(Object.assign({ x, y, s, talk: talk('MAYA'), look: [0, 0] }, o));
  const crane = (x, y, s, o) => CRANE.draw(Object.assign({ x, y, s, talk: talk('CRANE'), look: [0, 0] }, o));

  /* ================= second half: sets and cards ================= */
  // hand of a character onto a point in SET coordinates (same x, y, s as the draw call; h, w = the character's factors)
  const handTo = (x, y, s, h, w, side, px, py) => F.reach(side, [(px - x) / (s * h), (py - y) / (s * h)], w);
  const theo = (x, y, s, o) => THEO.draw(Object.assign({ x, y, s, talk: 0, look: [0, 0] }, o));
  const dad = (x, y, s, o) => DAD.draw(Object.assign({ x, y, s, talk: 0, look: [0, 0] }, o));
  const mom = (x, y, s, o) => MOM.draw(Object.assign({ x, y, s, talk: 0, look: [0, 0] }, o));
  const fire = (x, y, s, o) => FIRE.draw(Object.assign({ x, y, s, talk: 0, look: [0, 0] }, o));
  const cop = (x, y, s, o) => COP.draw(Object.assign({ x, y, s, talk: 0, look: [0, 0] }, o));
  const LIT = [1, 1, 1, 1, 1, 1];
  function flash(x, y, t, a, b) { const k = Math.sin(t * 9); F.glow(x, y, 330, k > 0 ? a : b, .75 * Math.abs(k)); }
  function truck(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s);
    F.box(-300, -230, 420, 190, '#c62f2b', 12); F.stroke(OL, 5); F.box(120, -200, 170, 160, '#d83a35', 16); F.stroke(OL, 5); F.box(170, -180, 100, 70, '#9fd0ea', 8); F.stroke(OL, 4);
    F.box(-300, -110, 590, 20, '#f4f0e6'); F.box(-280, -205, 170, 70, '#8f2320', 6); F.box(-95, -205, 170, 70, '#8f2320', 6);
    F.line(-290, -255, 100, -255, '#d9dde2', 9); F.line(-290, -280, 100, -280, '#d9dde2', 9); for (let i = 0; i < 10; i++) F.line(-280 + i * 41, -280, -280 + i * 41, -255, '#d9dde2', 6);
    F.text('FIRE', -100, -72, 40, '#fff', { weight: 900 }); [-200, 40, 210].forEach(q => { F.ell(q, -26, 40, 40); F.fill('#1b1b20'); F.ell(q, -26, 17, 17); F.fill('#c9ced4'); }); F.box(165, -222, 80, 22, Math.sin(t * 9) > 0 ? '#ff5a4a' : '#ffd0c8', 8); c.restore(); }
  function copCar(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); F.poly([[-120, -95], [-75, -160], [70, -160], [125, -95]]); F.fill('#e9edf2'); F.stroke(OL, 5); F.poly([[-95, -98], [-62, -146], [-6, -146], [-6, -98]]); F.fill('#7fb3d6'); F.poly([[6, -98], [6, -146], [58, -146], [98, -98]]); F.fill('#7fb3d6');
    F.box(-215, -100, 430, 78, '#26344f', 22); F.stroke(OL, 5); F.box(-90, -100, 180, 74, '#f4f6f9'); F.text('POLICE', 0, -62, 38, '#26344f', { weight: 900 }); [-135, 135].forEach(q => { F.ell(q, -22, 36, 36); F.fill('#1b1b20'); F.ell(q, -22, 15, 15); F.fill('#c9ced4'); });
    const k = Math.sin(t * 9) > 0; F.box(-34, -182, 32, 22, k ? '#ff5a4a' : '#7a2a26', 5); F.box(2, -182, 32, 22, k ? '#223a7a' : '#5a8bff', 5); c.restore(); }
  /* knock chart: random pops of cooling pipes vs three evenly spaced knocks (positions = the real 0.88 s gap of the sound effect) */
  function knockChart(k, t) { F.screen(); c.fillStyle = 'rgba(16,22,40,.96)'; F.rr(260, 290, 1400, 560, 28); c.fill(); F.stroke('#ffd21f', 5);
    const row = (y, label, col) => { F.text(label, 310, y - 62, 46, col, { align: 'left', weight: 900 }); F.line(310, y + 50, 1610, y + 50, '#5a6684', 5); };
    row(400, 'COOLING PIPES: RANDOM', '#9fd0ea'); [340, 388, 610, 905, 960, 1015, 1330, 1540].forEach((x, i) => { const a = cl(k * 9 - i, 0, 1); if (a > 0) F.line(x, 450, x, 450 - (30 + (i * 37 % 50)) * a, '#9fd0ea', 12); });
    const k2 = after(11, 'three', .3); if (k2 > 0) { c.globalAlpha = k2; row(640, 'LAST NIGHT: THREE KNOCKS', '#ffd21f'); const xs = [560, 940, 1320]; xs.forEach(x => F.line(x, 690, x, 610, '#ffd21f', 20));
      const k3 = after(11, 'gap', .4); if (k3 > 0) [[560, 940], [940, 1320]].forEach(q => { const m = (q[0] + q[1]) / 2, h = (q[1] - q[0]) / 2 - 24; c.globalAlpha = k3; F.line(m - h * k3, 740, m + h * k3, 740, '#ff6a55', 8); F.line(m - h * k3, 722, m - h * k3, 758, '#ff6a55', 8); F.line(m + h * k3, 722, m + h * k3, 758, '#ff6a55', 8); F.text('SAME GAP', m, 795, 44, '#ff8a75', { weight: 900 }); }); c.globalAlpha = 1; } }
  /* spirit board, seen from above; the planchette slides L-E-A-V-E with Theo's fingers on it */
  const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function boardPos(ch) { const i = ALPHA.indexOf(ch), r = i < 13 ? 0 : 1, j = i % 13, u = (j - 6) / 6; return [960 + u * 560, 420 + r * 150 + u * u * 70]; }
  function boardTop(t, t0, t1) { F.screen(); c.fillStyle = '#1f4636'; c.fillRect(0, 0, 1920, 1080); for (let i = 0; i < 260; i++) { const x = F.rnd(i) * 1920, y = F.rnd(i + 400) * 1080; F.line(x, y, x + 6, y - 20, '#2f6249', 4); }
    F.box(290, 215, 1340, 650, '#8a5a34', 40); F.box(315, 240, 1290, 600, '#d9b27a', 30); F.rr(335, 260, 1250, 560, 22); F.stroke('#7a4a26', 6);
    F.text('YES', 440, 325, 52, '#4a2a16', { weight: 900 }); F.text('NO', 1480, 325, 52, '#4a2a16', { weight: 900 }); star(960, 325, 34, '#7a4a26'); ALPHA.split('').forEach(ch => { const p = boardPos(ch); F.text(ch, p[0], p[1], 72, '#3a2010', { weight: 900 }); });
    const w = 'LEAVE'.split('').map(boardPos), n = w.length, v = cl((t - t0) / (t1 - t0), 0, 1) * n; let p = [960, 720], q = p; const i = Math.floor(v); const a = i === 0 ? [960, 720] : w[i - 1], b = w[Math.min(i, n - 1)], f = F.ease(cl((v - i) / .75, 0, 1));
    p = i >= n ? w[n - 1] : [lp(a[0], b[0], f), lp(a[1], b[1], f)]; const jx = Math.sin(t * 23) * 2; p = [p[0] + jx, p[1]];
    c.save(); c.translate(p[0], p[1]); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 20; c.shadowOffsetY = 10; c.beginPath(); c.moveTo(0, -92); c.bezierCurveTo(90, -70, 100, 60, 62, 150); c.lineTo(-62, 150); c.bezierCurveTo(-100, 60, -90, -70, 0, -92); c.moveTo(48, 0); c.arc(0, 0, 48, 0, Math.PI * 2, true); c.fillStyle = '#6a3a1c'; c.fill('evenodd'); c.shadowColor = 'transparent'; F.stroke(OL, 5); F.ell(0, 0, 48, 48); F.fill('rgba(200,235,255,.25)'); F.stroke('#c9a24a', 7); c.restore();
    // Theo's two hands: sleeves come in from below, fingertips stay ON the planchette
    [[-1, 620], [1, 1300]].forEach(h => { const hx = p[0] + h[0] * 40, hy = p[1] + 118; c.beginPath(); c.moveTo(h[1], 1150); c.quadraticCurveTo(h[1] + (hx - h[1]) * .3, hy + 170, hx, hy + 24); F.stroke(OL, 98); F.stroke('#d9893a', 86); c.beginPath(); c.moveTo(lp(h[1], hx, .8), lp(1150, hy + 40, .8)); c.lineTo(hx, hy + 30); F.stroke('#8a5536', 56);
      F.ell(hx, hy + 20, 40, 36); F.fill('#8a5536'); F.stroke(OL, 5); for (let j = -1; j < 2; j++) F.line(hx + j * 20, hy + 6, hx + j * 17, hy - 24, '#8a5536', 19); });
    // letters found so far
    const got = 'LEAVE'.slice(0, Math.min(n, Math.floor(v + .25))); if (got) { F.box(760, 34, 400, 130, 'rgba(14,20,36,.92)', 26); F.text(got.split('').join(' '), 960, 102, 76, '#ffd21f', { weight: 900 }); } }
  function carpenter(w, h) { c.fillStyle = '#cbb48a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) for (let r = 0; r < 3; r++) F.box(w * .02 + i * w * .11, h * (.06 + r * .28), w * .085, h * .24, ['#6b3f2a', '#3f5a4a', '#7a5a2c', '#4a3f5e'][(i + r) % 4], 4); F.box(0, h * .86, w, h * .14, '#5b3a26');
    CARP.draw({ x: w * .5, y: h * 1.5, s: h * 1.32, mood: 'calm', look: [.2, 0], pose: F.P.down, talk: 0 }); c.fillStyle = 'rgba(120,80,30,.2)'; c.fillRect(0, 0, w, h); }
  function ideoCard(t, s) { F.screen(); F.box(240, 290, 1440, 540, 'rgba(16,22,40,.96)', 28); F.rr(240, 290, 1440, 540, 28); F.stroke('#5ff2ff', 5); F.text('THE IDEOMOTOR EFFECT', 960, 362, 66, '#5ff2ff', { weight: 900 });
    const k1 = ss(0, .5, s), kh = after(12, 'hands', .4), k3 = after(12, 'never', .4);
    c.save(); c.globalAlpha = k1; F.ell(470, 560, 105, 86); F.fill('#ff9fb4'); F.stroke(OL, 6); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(410 + i * 40, 545 + (i % 2) * 30, 28, .4, 3.4); F.stroke('#d86a86', 7); } F.text('you EXPECT it', 470, 710, 46, '#f2f4fa', { weight: 800 }); F.text('to move', 470, 762, 46, '#f2f4fa', { weight: 800 }); c.restore();
    c.save(); c.globalAlpha = kh; F.line(600, 560, 790, 560, '#ffd21f', 12); F.poly([[790, 530], [838, 560], [790, 590]]); F.fill('#ffd21f'); const jx = Math.sin(t * 7) * 10; F.box(870 + jx, 590, 190, 34, '#6a3a1c', 14); F.stroke(OL, 5); F.ell(965 + jx, 548, 52, 38); F.fill('#8a5536'); F.stroke(OL, 5); [-24, 0, 24].forEach(q => F.line(965 + q + jx, 566, 965 + q + jx, 590, '#8a5536', 18)); F.text('hands push', 965, 710, 46, '#f2f4fa', { weight: 800 }); F.text('a tiny bit', 965, 762, 46, '#f2f4fa', { weight: 800 }); c.restore();
    c.save(); c.globalAlpha = k3; F.line(1110, 560, 1270, 560, '#ffd21f', 12); F.poly([[1270, 530], [1318, 560], [1270, 590]]); F.fill('#ffd21f'); F.text('?', 1450, 556, 170, '#ffd21f', { weight: 900 }); F.text('you never', 1450, 710, 46, '#f2f4fa', { weight: 800 }); F.text('notice', 1450, 762, 46, '#f2f4fa', { weight: 800 }); c.restore(); }
  function bubble(x, y, rx, ry, k, tail, fn) { if (k <= 0) return; c.save(); c.translate(x, y); const q = F.back(cl(k, 0, 1)); c.scale(q, q); [[tail * .62, ry * 1.5, 14], [tail * .45, ry * 1.18, 24]].forEach(b => { F.ell(b[0], b[1], b[2], b[2]); F.fill('#fff'); F.stroke(OL, 4); }); F.ell(0, 0, rx, ry); F.fill('#fff'); F.stroke(OL, 5); fn(); c.restore(); }
  function ghostIcon(x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-50, 60); c.lineTo(-50, -10); c.arc(0, -10, 50, Math.PI, 0); c.lineTo(50, 60); c.lineTo(25, 42); c.lineTo(0, 60); c.lineTo(-25, 42); c.closePath(); F.fill('#e8ecf2'); F.stroke(OL, 5); F.ell(-17, -12, 8, 12); F.fill('#222'); F.ell(17, -12, 8, 12); F.fill('#222'); c.restore(); }

  /* basement: stone walls, ceiling pipe + riser, furnace, dusty boxes, iron coal-chute door (o.open), fan (o.fan = angle), motor tapper (o.arm 0..1), power strip + smart plug */
  const DOOR = { x: 1000, y: 360, w: 300, h: 250 }, HANDLE = [1268, 490], PLUG = [860, 640], TAPX = 1560;
  function stone() { return F.pattern('stone', 240, 160, (g, w, h) => { g.fillStyle = '#4a4a55'; g.fillRect(0, 0, w, h); const cs = ['#666773', '#5c5d69', '#70717c', '#61626e']; [[0, 0, 110, 72], [118, 0, 114, 72], [-60, 80, 112, 72], [60, 80, 112, 72], [180, 80, 112, 72]].forEach((q, i) => { g.fillStyle = cs[i % 4]; g.beginPath(); g.roundRect(q[0] + 4, q[1] + 4, q[2], q[3], 14); g.fill(); }); }); }
  function fanBox(x, y, r, ang, shk, t) { c.save(); c.translate(x + Math.sin(t * 47) * 4 * shk, y + Math.cos(t * 41) * 3 * shk); F.box(-r, -r, r * 2, r * 2, '#c9ced4', 16); F.stroke(OL, 5); F.ell(0, 0, r * .86, r * .86); F.fill('#20242c'); F.stroke('#8d949c', 6);
    for (let i = 0; i < 4; i++) { c.save(); c.rotate(ang + i * Math.PI / 2); F.ell(r * .4, 0, r * .4, r * .17, .35); F.fill('#7fb3c9'); F.stroke(OL, 3); c.restore(); } F.ell(0, 0, r * .15, r * .15); F.fill('#e9edf2'); F.stroke(OL, 3);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; F.line(Math.cos(a) * r * .16, Math.sin(a) * r * .16, Math.cos(a) * r * .84, Math.sin(a) * r * .84, 'rgba(220,226,232,.55)', 3); } [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { F.ell(q[0] * r * .86, q[1] * r * .86, 9, 9); F.fill('#555c66'); F.line(q[0] * r * .86 - 5, q[1] * r * .86, q[0] * r * .86 + 5, q[1] * r * .86, '#222', 3); }); c.restore(); }
  function cellar(t, o) { o = o || {}; F.cam(960, 540, 1); if (o.cam) o.cam(); c.fillStyle = stone(); c.fillRect(-300, -300, 2600, 1140); F.box(-300, 820, 2600, 600, '#3b3a40'); for (let i = 0; i < 26; i++) { F.ell(-100 + F.rnd(i) * 2200, 850 + F.rnd(i + 5) * 220, 60 + F.rnd(i + 8) * 70, 9); F.fill('rgba(190,186,176,.16)'); }
    F.box(-300, 60, 2600, 34, '#6b4a30'); for (let x = -200; x < 2200; x += 260) F.box(x, -40, 46, 130, '#54381f');
    // iron water pipe: along the ceiling and down on the right
    F.line(-300, 150, TAPX, 150, OL, 44); F.line(TAPX, 150, TAPX, 1000, OL, 44); F.line(-300, 150, TAPX, 150, '#8a6a55', 34); F.line(TAPX, 150, TAPX, 1000, '#8a6a55', 34); F.line(-300, 143, TAPX - 10, 143, '#b08d74', 7); F.box(TAPX - 32, 122, 64, 58, '#755743', 10); [330, 760, 1200].forEach(x => F.box(x, 124, 34, 54, '#755743', 6)); F.box(TAPX - 30, 700, 60, 32, '#755743', 6);
    furnace(150, 830, .86, t, 0); // repaired furnace: no leak drawn any more
    F.box(96, 380, 110, 46, '#e9e4d4', 6); F.text('FIXING', 151, 404, 24, '#c0392b', { weight: 900 });
    // dusty shelf + boxes
    F.box(370, 560, 300, 18, '#5b3a26'); [[385, 460, 90, 100], [490, 490, 70, 70], [575, 440, 80, 120]].forEach((q, i) => { F.box(q[0], q[1], q[2], q[3], ['#8a6d4a', '#6d7a72', '#94785a'][i], 5); F.box(q[0], q[1] - 4, q[2], 14, '#c9c5ba', 6); }); F.box(370, 552, 300, 12, '#bdb9ae', 5);
    c.save(); c.globalAlpha = .7; [[640, 100], [1780, 100]].forEach(q => { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(q[0] - 60 + i * 12, q[1]); c.quadraticCurveTo(q[0], q[1] + 20 + i * 14, q[0] + 60 - i * 12, q[1]); F.stroke('rgba(230,235,240,.5)', 2); } }); c.restore();
    // chute opening
    const D = DOOR; F.box(D.x - 34, D.y - 34, D.w + 68, D.h + 68, '#2f3138', 12); F.stroke(OL, 5); c.save(); F.rr(D.x, D.y, D.w, D.h, 6); c.clip(); c.fillStyle = '#0b0b0f'; c.fillRect(D.x, D.y, D.w, D.h); F.poly([[D.x + 60, D.y], [D.x + D.w - 60, D.y], [D.x + D.w, D.y + D.h], [D.x, D.y + D.h]]); F.fill('#1b1b22'); if (o.open > 0) fanBox(D.x + D.w / 2, D.y + D.h / 2 + 6, 108, o.fan || 0, o.shk || 0, t); c.restore();
    const op = o.open || 0, dw = D.w * Math.cos(op * 1.9); // the door is hinged on its left edge
    { const x1 = D.x + dw, sk = Math.sin(op * 1.9) * 40; F.poly([[D.x, D.y], [x1, D.y - sk], [x1, D.y + D.h + sk], [D.x, D.y + D.h]]); F.fill('#5a4a44'); F.stroke(OL, 6); if (op < .3) { c.save(); c.globalAlpha = 1 - op * 3; F.rr(D.x + 24, D.y + 24, D.w - 48, D.h - 48, 10); F.stroke('#40332f', 6); F.text('COAL', D.x + 125, D.y + 128, 62, '#3a2e2a', { weight: 900 }); [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(q => { F.ell(D.x + 14 + q[0] * (D.w - 28), D.y + 14 + q[1] * (D.h - 28), 6, 6); F.fill('#8a7a72'); });
        for (let i = 0; i < 12; i++) { F.ell(D.x + 20 + F.rnd(i + 60) * 190, D.y + 20 + F.rnd(i + 70) * 210, 26, 7); F.fill('rgba(200,196,186,.3)'); }
        F.box(HANDLE[0] - 13, HANDLE[1] - 48, 26, 96, '#e9d9a0', 12); F.stroke(OL, 5); F.box(HANDLE[0] - 5, HANDLE[1] - 38, 7, 70, '#fff8dc', 4); c.restore(); } }
    // motor with a metal arm that taps the riser pipe
    if (o.tapper !== false) { const a = o.arm || 0; F.box(1385, 440, 92, 100, '#3d6a8a', 12); F.stroke(OL, 5); F.ell(1431, 490, 26, 26); F.fill('#9fb6c9'); F.stroke(OL, 4); const ex = lp(1522, TAPX - 26, a), ey = lp(445, 490, a); F.line(1431, 490, ex, ey, OL, 20); F.line(1431, 490, ex, ey, '#d3d8de', 12); F.ell(ex, ey, 15, 15); F.fill('#e9edf2'); F.stroke(OL, 4); if (a > .9) { c.save(); for (let i = 0; i < 5; i++) { const g = -1 + i * .5; F.line(TAPX + 30 + Math.cos(g) * 20, 490 + Math.sin(g) * 50, TAPX + 30 + Math.cos(g) * 60, 490 + Math.sin(g) * 100, '#ffd21f', 8); } c.restore(); }
      c.beginPath(); c.moveTo(1431, 540); c.bezierCurveTo(1431, 720, 1100, 740, 940, 700); F.stroke('#15151a', 9); }
    c.beginPath(); c.moveTo(D.x + 20, D.y + D.h); c.bezierCurveTo(990, 700, 960, 700, 930, 670); if (op > .3) F.stroke('#15151a', 9);
    // wall outlet + smart plug (o.pulled 0..1 slides the plug out)
    if (o.plug !== false) { const pl = o.pulled || 0; F.box(800, 585, 120, 110, '#efe8da', 10); F.stroke(OL, 4); F.box(832, 612, 10, 26, '#333'); F.box(862, 612, 10, 26, '#333'); F.box(PLUG[0] - 38 + pl * 60, PLUG[1] - 40 + pl * 26, 76, 80, '#ffffff', 16); F.stroke(OL, 5); F.ell(PLUG[0] + pl * 60, PLUG[1] - 12 + pl * 26, 10, 10); F.fill(pl > .1 ? '#777' : '#3ee06a'); }
    // dusty crates that hide the plug and the motor until the chute is searched
    if (o.crates) [[1340, 610, 190, 210], [1356, 420, 160, 190], [770, 700, 180, 120], [785, 560, 150, 140]].forEach((q, i) => { F.box(q[0], q[1], q[2], q[3], ['#7d6040', '#8a6d4a', '#73593c', '#86694a'][i], 6); F.stroke(OL, 5); F.line(q[0] + 12, q[1] + 26, q[0] + q[2] - 12, q[1] + q[3] - 14, '#5e472e', 9); F.line(q[0] + q[2] - 12, q[1] + 26, q[0] + 12, q[1] + q[3] - 14, '#5e472e', 9); F.box(q[0] - 2, q[1] - 4, q[2] + 4, 18, '#c9c5ba', 7); });
    if (o.after) o.after(); F.night(.2); F.glow(1130, 420, 620, 'rgba(255,215,150,.5)'); F.glow(300, 300, 420, 'rgba(255,190,120,.25)'); F.dust(t, 46, .3); F.vignette(.55); if (o.late) o.late(); }

  /* the house cut open: attic room, two floors, basement. mode 'knock' = pulses run up the pipes; mode 'alarm' = a CO alarm on every floor */
  function cutaway(t, mode, k) { F.screen(); c.fillStyle = mode === 'alarm' ? F.lg(0, 0, 0, 1080, [[0, '#7fb8e6'], [1, '#ffd9a8']]) : F.lg(0, 0, 0, 1080, [[0, '#0c1530'], [1, '#2a3a6a']]); c.fillRect(0, 0, 1920, 1080); F.box(0, 690, 1920, 400, '#4a3a2c'); F.box(0, 676, 1920, 22, '#2d5a45');
    const L = 420, R = 1290, W0 = R - L; F.poly([[L - 50, 232], [(L + R) / 2, 60], [R + 50, 232]]); F.fill('#2b2440'); F.stroke(OL, 6); F.box(L - 14, 226, W0 + 28, 660, '#4b3f6b');
    const fl = [[236, 210, '#3f6a80', '#34596c'], [456, 224, '#6a5a86', '#5a4c74'], [690, 186, '#5c5d69', '#4c4d58']]; fl.forEach(f => { F.box(L, f[0], W0, f[1], f[2]); F.box(L, f[0] + f[1] - 14, W0, 14, '#5b3a26'); }); F.box(L + W0 * .5 - 6, 236, 12, 430, '#4b3f6b');
    // furniture
    [[480, 352], [960, 352]].forEach(q => { F.box(q[0], q[1] + 30, 200, 50, '#e9e1cf', 8); F.box(q[0], q[1] + 40, 200, 44, '#8676c4', 8); F.box(q[0] - 10, q[1], 18, 84, '#5b3a26', 4); }); F.box(480, 590, 190, 66, '#8c4444', 16); F.box(480, 560, 190, 50, '#7c3a3a', 14); F.box(980, 590, 170, 14, '#5b3a26'); F.line(1000, 600, 1000, 664, '#5b3a26', 9); F.line(1130, 600, 1130, 664, '#5b3a26', 9);
    F.box(470, 740, 90, 122, '#6b6f73', 8); F.box(490, 780, 50, 40, '#ff9a4a', 5); if (mode === 'knock') { F.box(900, 740, 90, 80, '#0b0b0f', 5); fanBox(945, 780, 34, t * 20, .4, t); }
    const P = [[1190, 860], [1190, 262], [740, 262]]; [[[1190, 870], [1190, 262]], [[460, 262], [1190, 262]], [[460, 480], [1190, 480]], [[640, 262], [640, 480]]].forEach(q => { F.line(q[0][0], q[0][1], q[1][0], q[1][1], OL, 20); F.line(q[0][0], q[0][1], q[1][0], q[1][1], '#a07a62', 13); });
    if (mode === 'knock') { F.box(1110, 770, 40, 44, '#3d6a8a', 6); const cyc = (t * .9) % 1; F.line(1150, 792, lp(1165, 1182, cyc < .12 ? 1 : 0), 792, '#e9edf2', 10); const run = (pts, d0) => { let d = (cyc * 1900) - d0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d >= 0 && d <= l) { const x = lp(a[0], b[0], d / l), y = lp(a[1], b[1], d / l); F.glow(x, y, 80, 'rgba(255,210,60,1)'); F.ell(x, y, 16, 16); F.fill('#ffd21f'); } d -= l; } };
      run([[1190, 792], [1190, 262], [460, 262]], 0); run([[1190, 480], [460, 480]], 312); [[620, 330, 900], [1040, 330, 640], [620, 540, 860], [1060, 540, 420]].forEach((q, i) => { const g = cyc * 1900 - q[2]; const a = k * cl(1 - Math.abs(g - 260) / 420, 0, 1); if (a > 0) { c.globalAlpha = a; F.text('KNOCK', q[0], q[1], 50, '#ffd21f', { weight: 900, stroke: OL, sw: 12 }); c.globalAlpha = 1; } }); }
    else { [[850 - 90, 318, 0], [850 - 90, 552, .35], [850 - 90, 772, .7]].forEach(q => { const a = cl((k - q[2] * .6) * 3, 0, 1); if (a <= 0) return; coAlarm(q[0] - 10, q[1], .36 * F.back(a), 0, t, true); F.glow(q[0] + 20, q[1] - 40, 120, 'rgba(80,255,130,.7)', .5 + .3 * Math.sin(t * 5)); });
      [['BEDROOMS', 330, 330], ['EVERY FLOOR', 330, 560], ['BASEMENT', 330, 780]].forEach((q, i) => { const a = cl((k - i * .2) * 3, 0, 1); c.globalAlpha = a; F.text(q[0], 385, q[2], 44, '#ffffff', { align: 'right', weight: 900, stroke: OL, sw: 12 }); c.globalAlpha = 1; }); } }
  function soundRace(t, s) { F.screen(); F.box(240, 290, 1440, 540, 'rgba(16,22,40,.96)', 28); F.rr(240, 290, 1440, 540, 28); F.stroke('#ffd21f', 5); F.text('SOUND: IRON vs AIR', 960, 360, 62, '#ffd21f', { weight: 900 });
    const u = cl((s - .5) / 4.2, 0, 1); [['IRON', 490, 1, '#c98d62'], ['AIR', 670, 1 / 15, '#9fd0ea']].forEach(q => { F.text(q[0], 300, q[1], 56, q[3], { align: 'left', weight: 900 }); F.box(500, q[1] - 34, 1110, 68, 'rgba(255,255,255,.08)', 14); const w = 1110 * Math.min(1, u * 1.35 * q[2]); if (w > 4) F.box(500, q[1] - 34, w, 68, q[3], 14); if (w > 4) for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(500 + w - 20 - i * 4, q[1], 20 + i * 16, -.9, .9); F.stroke('#fff', 5); } });
    const k = after(17, 'fifteen', .4); if (k > 0) { c.globalAlpha = k; F.text('about 15\u00d7 faster', 960, 780, 58, '#f2f4fa', { weight: 900 }); c.globalAlpha = 1; } }
  function coalCard(w, h, t) { c.fillStyle = '#cdb88f'; c.fillRect(0, 0, w, h); F.box(0, h * .5, w, h * .5, '#7a5f44'); F.box(0, h * .48, w, h * .03, '#5d7a4a'); F.box(w * .52, h * .06, w * .48, h * .46, '#a8785a'); F.box(w * .52, h * .52, w * .48, h * .42, '#3a3a42'); F.box(w * .66, h * .14, w * .14, h * .2, '#5a4030');
    // truck
    F.box(w * .06, h * .24, w * .26, h * .16, '#5a3a2a', 6); F.stroke(OL, 5); F.ell(w * .19, h * .24, w * .12, h * .06); F.fill('#1b1b20'); F.box(w * .0, h * .28, w * .08, h * .14, '#3f5a4a', 6); [w * .06, w * .27].forEach(x => { F.ell(x, h * .45, w * .035, w * .035); F.fill('#1b1b20'); F.ell(x, h * .45, w * .014, w * .014); F.fill('#d9c08a'); });
    F.line(w * .31, h * .36, w * .56, h * .54, OL, 34); F.line(w * .31, h * .36, w * .56, h * .54, '#8d949c', 24); for (let i = 0; i < 12; i++) { const p = (t * .7 + i / 12) % 1, x = p < .6 ? lp(w * .31, w * .57, p / .6) : lp(w * .57, w * .68, (p - .6) / .4), y = p < .6 ? lp(h * .33, h * .53, p / .6) : lp(h * .53, h * .84, ((p - .6) / .4) ** 2); F.ell(x, y, 13, 11); F.fill('#17171c'); }
    F.ell(w * .72, h * .92, w * .15, h * .12); F.fill('#17171c'); F.text('BASEMENT', w * .82, h * .62, 34, '#e9e4d4', { weight: 900 }); }
  function phone(t) { F.screen(); const k = F.back(after(17, 'tries', .5)); c.save(); c.translate(960, 540 + (1 - k) * 700); F.box(-250, -430, 500, 830, '#16181f', 54); F.stroke('#3a3f4c', 6); F.box(-226, -404, 452, 778, '#f3f6fb', 38); F.text('ADD DEVICE', 0, -330, 46, '#26344f', { weight: 900 }); F.box(-70, -270, 140, 150, '#fff', 30); F.stroke('#26344f', 7); F.ell(0, -215, 16, 16); F.fill('#3ee06a');
    const e = after(17, 'someone', .35); if (e <= 0) { for (let i = 0; i < 3; i++) { F.ell(-50 + i * 50, 0, 14, 14); F.fill(Math.floor(t * 4) % 3 === i ? '#26344f' : '#b8c2d4'); } } else { c.globalAlpha = e; F.box(-214, -80, 428, 330, '#ffe3de', 28); F.stroke('#d9342b', 6); F.text('!', 0, -24, 80, '#d9342b', { weight: 900 }); ['Someone already', 'connected', 'this device.'].forEach((l, i) => F.text(l, 0, 62 + i * 60, 40, '#3a1714', { weight: 900 })); } c.restore(); }
  function lotSign(x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); F.box(-70, -60, 10, 90, '#d8d2c4'); F.box(60, -60, 10, 90, '#d8d2c4'); F.box(-100, -160, 200, 110, '#ffd21f', 10); F.stroke(OL, 5); F.text('SOLD TO', 0, -128, 30, '#16121a', { weight: 900 }); F.text('A BUILDER', 0, -84, 32, '#c0392b', { weight: 900 }); c.restore(); }
  function emptyHouse(x, y, s, col, roof) { c.save(); c.translate(x, y); c.scale(s, s); F.box(-190, -330, 380, 330, col); F.stroke(OL, 4); F.poly([[-230, -320], [0, -500], [230, -320]]); F.fill(roof); F.stroke(OL, 4); [[-130, -250], [50, -250]].forEach(q => { F.box(q[0], q[1], 80, 90, '#141a30'); F.line(q[0], q[1], q[0] + 80, q[1] + 90, '#8a6d4a', 12); F.line(q[0] + 80, q[1], q[0], q[1] + 90, '#8a6d4a', 12); }); F.box(-45, -150, 90, 150, '#3a2a20'); c.restore(); }
  function street(t, u) { sky(t, '#1a2450', '#c97a6a'); stars(t); F.cam(lp(620, 1300, F.ease(u)), 560, 1.05); F.poly([[-600, 760], [2800, 740], [2800, 1400], [-600, 1400]]); F.fill('#2d5a45'); F.box(-600, 900, 3400, 300, '#4a4a55'); F.box(-600, 880, 3400, 26, '#8a8278'); for (let x = -560; x < 2800; x += 200) F.box(x, 1000, 100, 12, '#d8cf9a');
    emptyHouse(130, 820, .95, '#6d6a58', '#33302a'); emptyHouse(560, 820, .95, '#5a6a76', '#2a3036'); victorian(1010, 830, .55, LIT, t); emptyHouse(1470, 820, .95, '#75605a', '#362a28'); emptyHouse(1900, 820, .95, '#5f7064', '#2b332e');
    [130, 560, 1470, 1900].forEach((x, i) => lotSign(x + 120, 880, 1.1)); F.night(.16); F.vignette(.4); }
  function lotMap(t) { F.screen(); c.fillStyle = '#1d3f6e'; c.fillRect(0, 0, 1920, 1080); c.save(); c.globalAlpha = .2; for (let x = 0; x < 1920; x += 60) F.line(x, 0, x, 1080, '#9fd0ea', 2); for (let y = 0; y < 1080; y += 60) F.line(0, y, 1920, y, '#9fd0ea', 2); c.restore();
    F.text("THE BUILDER'S PLAN", 820, 262, 74, '#ffffff', { weight: 900 }); const k = after(18, 'whole', .5), m = after(18, 'middle', .4); for (let i = 0; i < 5; i++) { const x = 230 + i * 298, me = i === 2; F.box(x, 340, 270, 380, me ? (m > 0 ? '#c0392b' : '#31598f') : `rgba(76,190,110,${.25 + .6 * k})`, 10); F.stroke('#ffffff', 6); F.poly([[x + 60, 500], [x + 135, 430], [x + 210, 500], [x + 210, 600], [x + 60, 600]]); F.fill(me ? '#d9c9ff' : '#e9f4ea'); F.stroke(OL, 5); F.text(me ? "MAYA'S" : 'BOUGHT', x + 135, 660, 46, '#fff', { weight: 900 }); if (me) F.text(m > 0 ? 'IN THE WAY' : '?', x + 135, 385, m > 0 ? 38 : 60, '#ffd21f', { weight: 900 }); }
    F.box(200, 760, 1520, 60, '#4a4a55', 8); F.text('ROAD', 960, 791, 36, '#d8cf9a', { weight: 900 }); }
  function calendar(w, h, top, l1, l2, col) { c.fillStyle = '#f6f3ea'; c.fillRect(0, 0, w, h); F.box(0, 0, w, h * .24, col); F.text(top, w / 2, h * .125, 46, '#fff', { weight: 900 }); for (let i = 0; i < 28; i++) F.box(w * .07 + (i % 7) * w * .125, h * .3 + Math.floor(i / 7) * h * .16, w * .105, h * .13, '#e2ddcf', 4); F.box(w * .08, h * .4, w * .84, h * .36, '#fff', 14); F.stroke(col, 7); F.text(l1, w / 2, h * .5, 44, '#16121a', { weight: 900 }); F.text(l2, w / 2, h * .655, 50, col, { weight: 900 }); }
  function dawn(E, o) { exterior(E.t, Object.assign({ lit: LIT, top: '#2a3a78', bot: '#f0a070', dk: .06, starA: .25 }, o)); }
  function sunrise(E, o) { exterior(E.t, Object.assign({ lit: [0, 0, 0, 0, 0, 0], top: '#6fb2ea', bot: '#ffd08a', dk: 0, starA: 0, sun: 1 }, o)); }
  const KN = (bi, w, off) => [off, off + .88, off + 1.76].map(x => W(bi, w) + x);

  const beats = [
    [ // 0 It's two in the morning. You're sleeping over at Maya's new house.
      (E, u, s) => { exterior(E.t, { cam: () => F.camMove([700, 520, 1.0], [640, 470, 1.18], u) }); hud(F.ss(.5, 1.6, s)); },
      // Her parents got it cheap. Suspiciously cheap.
      (E, u, s) => { exterior(E.t, { cam: () => F.cam(640, 520, 1.1), after: () => {} }); dim(.45); F.polaroid(960, 500, 760, 520, -3, (w, h) => soldSign(w, h, E.t - W(0, 'Suspiciously')), 'SOLD... FOR CHEAP', F.ss(0, .35, s)); hud(1); },
      // And you have infinite IQ.
      (E, u, s) => { living(E.t, { cam: () => F.camMove([1000, 560, 1.9], [1000, 545, 2.05], u), after: () => { const up = E.t > STEPS()[0]; you(1000, 1080, 560, { mood: up ? 'shock' : 'focus', pose: F.mixPose(F.P.down, TEMPLE(1), after(0, 'infinite', .6)), glint: after(0, 'infinite', .4), look: up ? [-.2, -1] : [.3, -.2] }); } }); hud(1); }
    ],
    [ // 1 Did you hear that? Someone's walking upstairs.  (footstep thuds through the ceiling, then three knocks on the radiator: real SFX, see spec "sfx")
      (E, u, s) => { const k0 = W(1, 'Every') - 2.75, kt = [k0, k0 + .88, k0 + 1.76], age = Math.min(...kt.map(k => E.t - k).filter(a => a >= 0).concat([9])), pan = F.ease(cl((E.t - (k0 - .7)) / .65, 0, 1));
        living(E.t, { rad: age, cam: () => { F.cam(lp(800, 1640, pan), lp(595, 620, pan), lp(1.2, 2.2, pan)); F.shake(age < .2 ? 3 : 0, E.t); }, after: () => {
            maya(620, 1010, 470, { mood: 'scared', look: [-.6, -.8], pose: F.mixPose(F.P.down, FACE(.95), F.ss(0, .5, s)) }); you(960, 1010, 480, { mood: 'focus', look: pan > .1 ? [1, 0] : [-.6, -.6] }); },
          late: () => { STEPS().forEach((st, i) => F.sfx('thud', 330 + i * 70, 380 - i * 40, (E.t - st) * 1.2, '#e8ecf2', -10 + i * 6)); kt.forEach((k, i) => F.sfx('KNOCK', 1500 + i * 120, 560 - i * 50, E.t - k, '#ffd21f', -8 + i * 8)); } }); hud(1); },
      // Every time the old heater clicks on.
      (E, u, s) => { living(E.t, { rad: E.t - W(1, 'clicks') - .05, cam: () => F.camMove([1640, 620, 2.2], [1660, 630, 2.35], u),
          late: () => { const cl0 = E.t - W(1, 'clicks'); if (cl0 > 0) F.sfx('click', 1790, 650, cl0, '#fff', 6); } }); hud(1); },
      // Old houses creak at night. Wood and pipes shrink as they cool down, and they pop. Ghost evidence: zero.
      (E, u, s) => { living(E.t, { cam: () => F.camMove([600, 420, 1.2], [560, 400, 1.3], u) }); dim(.5);
        F.card(960, 520, 1040, 'OLD HOUSES AT NIGHT', ['air cools \u2192 wood and pipes shrink', 'shrinking joints slip \u2192 POP', 'not footsteps'], F.ss(0, .5, s), {});
        F.sfx('POP!', 1350, 300, E.t - W(1, 'pop'), '#ff6a55', 10); hud(1); }
    ],
    [ // 2 Then why is it so cold right here?
      (E, u, s) => { living(E.t, { cold: .6, cam: () => F.camMove([700, 640, 1.55], [680, 630, 1.65], u), after: () => { maya(680, 1060, 540, { mood: 'scared', pose: F.P.cross, look: [.3, .1] });
        for (let i = 0; i < 3; i++) { const ph = (E.t * .9 + i / 3) % 1; c.globalAlpha = (1 - ph) * .5 * (talk('MAYA') > 0 ? 1 : .3); F.ell(700 + ph * 50, 640 - ph * 40, 14 + ph * 26, 9 + ph * 16); F.fill('#e8f4ff'); c.globalAlpha = 1; } } }); hud(1); },
      // The candle flame leans toward the basement door. Cold air is sliding under it. That's a draft, not a ghost.
      (E, u, s) => { const lean = F.ease(after(2, 'leans', .8)); living(E.t, { candle: lean, cold: after(2, 'Cold', .6), cam: () => F.camMove([1130, 640, 2.2], [1260, 680, 1.6], F.ss(.3, .8, u)) }); hud(1); },
      // But something is off. The water in your glass is shivering. And nobody is touching the table.
      (E, u, s) => { const sh = after(2, 'water', 1.2); living(E.t, { glass: sh, candle: .6, cold: .6, cam: () => F.camMove([1190, 690, 2.8], [1190, 700, 3.1], u),
        after: () => { you(1385, 1150, 520, { mood: 'focus', look: [-.9, .1], glint: after(2, 'shivering', .4) }); } }); hud(1); }
    ],
    [ // 3 I keep seeing a gray shape, in the corner of my eye. It feels like someone's watching us.
      (E, u, s) => { const look = E.t > W(3, 'corner') && E.t < W(3, 'It') ? -1 : 0; living(E.t, { cam: () => F.cam(620, 620, 1.75), after: () => { maya(700, 1060, 560, { mood: 'scared', look: [look, -.1], pose: FACE(.95), tilt: look * 6 }); },
        late: () => { const a = (1 - ss(-.2, .3, look === -1 ? 1 : 0)) * (.35 + .1 * Math.sin(E.t * 3)); c.save(); F.screen(); c.globalAlpha = a; F.poly([[40, 1080], [70, 420], [140, 330], [210, 420], [240, 1080]]); F.fill('#d8dde6'); c.restore(); } }); hud(1); },
      // In the nineteen eighties, an engineer named Vic Tandy felt the exact same thing in his lab. Cold sweat. Something in the room. A gray shape at the edge of his vision.
      (E, u, s) => { living(E.t, { cam: () => F.cam(960, 540, 1.05) }); dim(.6); F.polaroid(960, 480, 900, 560, -2, (w, h) => tandyLab(w, h, E.t, after(3, 'gray', .6)), '1980s \u2022 VIC TANDY\'S LAB', F.ss(0, .35, s)); hud(.6); },
      // The cause? A new fan, humming at about nineteen beats per second. Too low to hear, but your body still feels it. It's called infrasound.
      (E, u, s) => { living(E.t, { cam: () => F.cam(960, 540, 1.05) }); dim(.6);
        if (E.t < W(3, 'humming')) F.polaroid(960, 480, 900, 560, -2, (w, h) => { c.save(); c.translate(-w * .55, -h * .05); c.scale(1.9, 1.9); tandyLab(w, h, E.t, 0); c.restore(); }, 'THE FAN', F.ss(0, .3, s));
        else waveCard(960, 520, after(3, 'humming', .4), E.t);
        F.sfx('INFRASOUND', 960, 150, E.t - W(3, 'infrasound'), '#5ff2ff', -3); hud(.6); }
    ],
    [ // 4 So somewhere in this house, a machine is humming. Then Maya rubs her head. My whole family's had headaches since we moved in.
      (E, u, s) => { living(E.t, { hum: after(4, 'machine', .8), cam: () => F.camMove([980, 600, 1.1], [900, 610, 1.2], u), after: () => {
          you(1080, 1020, 470, { mood: E.t < W(4, 'Maya') ? 'focus' : 'calm', pose: E.t < W(4, 'Maya') ? TEMPLE(1) : F.mixPose(TEMPLE(1), F.P.down, after(4, 'Maya', .5)), look: E.t < W(4, 'Maya') ? [.8, .2] : [-.8, 0], glint: E.t < W(4, 'Maya') ? .8 : 0 });
          maya(640, 1020, 470, { mood: 'tired', pose: F.mixPose(F.P.down, RUB(.95), after(4, 'rubs', .6)), tilt: after(4, 'rubs') * 8 }); } }); hud(1); },
      // Your IQ jumps to the worst possible answer.
      (E, u, s) => { living(E.t, { cam: () => F.camMove([1000, 560, 2.0], [1000, 550, 2.2], u), after: () => { you(1000, 1080, 560, { mood: 'shock', look: [0, 0], glint: 1 }); },
        late: () => { F.screen(); c.fillStyle = `rgba(200,30,30,${.18 + .08 * Math.sin(E.t * 12)})`; c.fillRect(0, 0, 1920, 1080); } }); hud(1); },
      // About a hundred years ago, a doctor wrote up a real family who heard footsteps and saw strangers in their house.
      (E, u, s) => { living(E.t, { cam: () => F.cam(960, 540, 1.05) }); dim(.62); F.polaroid(960, 470, 760, 560, 2, (w, h) => caseReport(w, h, E.t), 'ABOUT 100 YEARS AGO', F.ss(0, .35, s)); hud(.6); },
      // The ghost was their broken furnace, leaking carbon monoxide. A gas you can't see, and can't smell.
      (E, u, s) => { sky(E.t, '#1a1410', '#2a201a'); F.cam(960, 540, 1); c.fillStyle = '#3a2c24'; c.fillRect(0, 760, 1920, 400); furnace(560, 900, 1.15, E.t, after(4, 'leaking', .8)); F.night(.15); F.vignette(.5);
        F.card(1330, 520, 860, 'CARBON MONOXIDE', ['no color', 'no smell', 'headaches \u2022 confusion'], after(4, 'carbon', .5), { edge: '#ff6a55', tc: '#ff8a75' }); hud(.8); }
    ],
    [ // 5 You check the carbon monoxide alarm in the hallway. No battery. Mom took it out. It kept chirping.
      (E, u, s) => { const op = after(5, 'No', .5); hallway(E.t, { open: op, cam: () => F.camMove([980, 560, 1.15], [1080, 500, 1.55], F.ss(0, .5, u)), after: () => {
          you(820, 1060, 520, { mood: op > .5 ? 'shock' : 'focus', pose: F.P.point, look: [1, -.4] }); maya(560, 1060, 500, { mood: 'tired', pose: F.P.down, look: [.8, 0] }); },
        late: () => { if (op > .6) F.sfx('NO BATTERY', 860, 370, Math.min(.5, E.t - W(5, 'No') - .2), '#ff6a55', -4); } }); hud(1); },
      // A chirp means the battery is low. Not, please remove me.
      (E, u, s) => { hallway(E.t, { open: 1, cam: () => F.cam(960, 540, 1.05) }); dim(.55);
        F.card(960, 500, 980, 'CO ALARM CHIRPING?', ['= low battery', 'replace it, never remove it'], F.ss(0, .4, s), { edge: '#5ff2ff', tc: '#5ff2ff' });
        const x = after(5, 'remove', .3); if (x > 0) { c.globalAlpha = x; F.text('PLEASE REMOVE ME', 960, 820, 44, '#fff', { weight: 900 }); F.line(720, 820, 1200, 820, '#ff6a55', 10); c.globalAlpha = 1; } hud(.7); },
      // You wake her parents, get everyone outside into fresh air, and call for help.
      (E, u, s) => { exterior(E.t, { lit: [1, 1, 1, 1, 1, 1], cam: () => F.camMove([640, 600, 1.35], [700, 620, 1.25], u), after: () => {
          const out = ss(0, 1.2, E.t - W(5, 'outside')); you(560 + out * 80, 860, 220, { mood: 'focus', pose: E.t > W(5, 'call') ? F.P.hold : F.P.point, look: [.6, 0],
            hold: E.t > W(5, 'call') ? (hd, H) => { F.box(hd[0] - 12, hd[1] - 30, 24, 44, '#1b1b1b', 5); F.box(hd[0] - 9, hd[1] - 26, 18, 30, '#7fd0ff', 3); } : null });
          if (out > 0) { DAD.draw({ x: 380 + out * 60, y: 870, s: 230, mood: 'tired', talk: 0 }); MOM.draw({ x: 300 + out * 50, y: 875, s: 225, mood: 'tired', talk: 0 }); maya(470 + out * 70, 865, 210, { mood: 'tired' }); theo(235 + out * 50, 878, 205, { mood: 'tired', closed: true }); } },
        }); if (E.t > W(5, 'call')) { F.screen(); F.box(1290, 300, 560, 120, 'rgba(14,20,36,.92)', 24); F.text('CALLING FOR HELP...', 1570, 362, 44, '#3ee06a', { weight: 900 }); } hud(1); }
    ],
    [ // 6 Three in the morning. Everyone's on the lawn in pajamas.
      (E, u, s) => { exterior(E.t, { lit: [1, 1, 1, 1, 1, 1], cam: () => F.camMove([760, 640, 1.2], [800, 650, 1.28], u), after: () => {
          DAD.draw({ x: 520, y: 900, s: 250, mood: 'tired', talk: 0, pose: F.P.cross }); MOM.draw({ x: 440, y: 905, s: 240, mood: 'tired', talk: 0 }); theo(355, 908, 215, { mood: 'tired' }); maya(640, 905, 220, { mood: 'tired', pose: F.P.cross }); you(760, 905, 230, { mood: 'calm' }); } }); hud(1); },
      // And the neighbor walks over. Fast. Mister Crane. The man who sold them the house.
      (E, u, s) => { const w = F.ease(cl(s / 3.4, 0, 1)); exterior(E.t, { lit: [1, 1, 1, 1, 1, 1], cam: () => F.camMove([1100, 640, 1.25], [980, 650, 1.35], u), after: () => {
          you(760, 905, 230, { mood: 'focus', look: [1, 0] }); maya(640, 905, 220, { mood: 'calm', look: [1, 0] });
          crane(lp(1560, 1040, w), 905, 250, { mood: 'happy', walk: w < 1 ? 1 : 0, phase: s * 9, pose: F.P.down, look: [-.6, 0] }); },
        }); if (E.t > W(6, 'Mister')) { F.screen(); const k = after(6, 'Mister', .35); c.globalAlpha = k; F.box(330, 230, 560, 130, 'rgba(14,20,36,.92)', 22); F.text('MR. CRANE', 610, 274, 54, '#9be37a', { weight: 900 }); F.text('sold them the house', 610, 328, 34, '#dfe7f5', { weight: 800 }); c.globalAlpha = 1; } hud(1); },
      // Everything all right, kids? This house has a history. Most families don't last a week. I'd be happy to buy it back.
      (E, u, s) => { exterior(E.t, { lit: [1, 1, 1, 1, 1, 1], cam: () => F.camMove([1050, 560, 2.0], [1040, 550, 2.15], u), after: () => {
          crane(1040, 905, 330, { mood: E.t > W(6, 'buy') ? 'sly' : 'happy', pose: E.t > W(6, 'history') ? F.P.present : F.P.down, look: [-.5, .1] }); } }); hud(1); }
    ],
    [ // 7 With infinite IQ, it takes you four seconds.
      (E, u, s) => { exterior(E.t, { lit: [1, 1, 1, 1, 1, 1], cam: () => F.camMove([760, 600, 2.3], [760, 590, 2.5], u), after: () => { you(760, 905, 300, { mood: 'focus', look: [.8, 0], glint: 1, pose: F.mixPose(F.P.down, TEMPLE(1), F.ss(0, .6, s)) }); } });
        F.screen(); const k = 4 - Math.floor(cl(E.t - W(7, 'four') + .2, 0, 3.9)); F.box(1450, 330, 300, 160, 'rgba(14,20,36,.92)', 28); F.text(`0:0${k}`, 1600, 412, 96, '#5ff2ff', { weight: 900 }); hud(1); },
      // He's in a bathrobe, like he just woke up. But his hair is perfect, his shoes are laced, and there's gray dust on both knees. Basement dust.
      (E, u, s) => { exterior(E.t, { lit: [1, 1, 1, 1, 1, 1], cam: () => F.cam(1040, 700, 1.5), after: () => { crane(1040, 905, 330, { mood: 'happy', look: [-.4, 0], pose: F.P.cross }); },
          late: () => { const cam = (x, y) => [960 + (x - 1040) * 1.5, 540 + (y - 700) * 1.5]; F.screen();
            const pts = [['BATHROBE', 1040, 700, 'bathrobe', 1], ['HAIR: PERFECT', 1040, 540, 'hair', -1], ['SHOES: LACED', 1080, 895, 'shoes', 1], ['DUST ON KNEES', 1000, 815, 'dust', -1]];
            pts.forEach(p => { const q = cam(p[1], p[2]); calloutAt(q[0], q[1], p[0], after(7, p[3], .4) * (E.t > W(7, 'Basement') ? .6 : 1), p[4]); });
            if (E.t > W(7, 'Basement')) F.sfx('BASEMENT DUST', 960, 160, Math.min(.5, E.t - W(7, 'Basement')), '#ffd21f', -4); } }); hud(1); },
      // And he still hasn't asked if anyone is hurt.
      (E, u, s) => { exterior(E.t, { lit: [1, 1, 1, 1, 1, 1], cam: () => F.camMove([1040, 560, 2.3], [1040, 555, 2.45], u), after: () => { crane(1040, 905, 330, { mood: 'sly', look: [-.3, 0], pose: F.P.cross }); } }); hud(1); }
    ],
    [ // 8 The fan wasn't in the house photos. The knocking started the week they moved in. And only two people have a key to that basement. Maya's dad, and the man who sold it.
      (E, u, s) => { evidenceBoard(E.t); F.vignette(.45); hud(1); },
      // Goodnight, kids.
      (E, u, s) => { exterior(E.t, { lit: [0, 0, 1, 0, 1, 1], cam: () => F.camMove([1300, 600, 1.4], [1400, 600, 1.45], u), after: () => {
          const w = F.ease(cl(s / 2.5, 0, 1)); crane(lp(1150, 1480, w), 905, 250, { mood: 'sly', walk: w < 1 ? 1 : 0, phase: s * 8, look: [-1, 0], pose: F.P.down, flip: false }); } }); hud(1); }
    ],
    [ // 9 But you don't go to bed.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.camMove([760, 740, 2.3], [760, 735, 2.45], u), after: () => { you(760, 905, 300, { mood: 'sly', look: [.9, 0], pose: F.P.cross, glint: .8 }); maya(600, 905, 280, { mood: 'tired', look: [.7, 0] }); } }); hud(1); },
      // The fire crew finds it fast.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.camMove([980, 690, 1.45], [900, 690, 1.5], u), after: () => { truck(1290, 900, .95, E.t); const w = F.ease(cl(s / 2, 0, 1)); fire(lp(1010, 800, w), 905, 290, { walk: w < 1 ? 1 : 0, phase: s * 9, mood: 'focus', look: [-.8, 0] }); fire(lp(1130, 930, w), 910, 285, { walk: w < 1 ? 1 : 0, phase: s * 9 + 1.5, mood: 'focus', look: [-.8, 0] }); }, late: () => flash(1480, 690, E.t, 'rgba(255,70,50,1)', 'rgba(255,220,200,1)') }); hud(1); },
      // A crack in the furnace pipe, leaking carbon monoxide.
      (E, u, s) => { sky(E.t, '#1a1410', '#2a201a'); F.camMove([720, 470, 1.35], [720, 430, 1.6], u); c.fillStyle = stone(); c.fillRect(-300, -300, 2600, 1200); F.box(-300, 860, 2600, 400, '#3a2c24'); furnace(700, 900, 1.05, E.t, after(9, 'leaking', .6)); fire(1000, 960, 560, { mood: 'focus', look: [-.9, -.4], pose: [F.P.point[1], F.P.down[1]] });
        F.night(.15); F.glow(660, 400, 300, 'rgba(255,240,190,.5)'); F.vignette(.45); const k = after(9, 'crack', .4), z = lp(1.35, 1.6, F.ease(u)), cy = lp(470, 430, F.ease(u)); F.screen(); calloutAt(960 + (690 - 720) * z, 540 + (405 - cy) * z, 'CRACKED PIPE', k, -1); hud(1); },
      // They shut it down, and nobody goes back inside until they say so.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.cam(960, 640, 1.2) }); dim(.55); F.card(960, 540, 1140, 'CARBON MONOXIDE?', ['get outside to fresh air', 'call 911 or the fire department', 'stay out until they say it is safe'], F.ss(0, .4, s), { edge: '#ff6a55', tc: '#ff8a75' }); hud(.8); },
      // That leak was real. And it was an accident.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.camMove([700, 735, 2.0], [710, 730, 2.1], u), after: () => { dad(560, 905, 300, { mood: 'tired', look: [.6, 0] }); you(740, 905, 290, { mood: 'focus', look: [-.4, 0], pose: TEMPLE(1), glint: after(9, 'accident', .3) }); maya(900, 905, 270, { mood: 'sad', look: [-.8, 0] }); } }); F.sfx('AN ACCIDENT', 960, 330, Math.min(.5, E.t - W(9, 'accident')), '#ff8a75', -4); hud(1); }
    ],
    [ // 10 So it was never a ghost? It was just bad air?
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.camMove([700, 735, 2.3], [690, 735, 2.4], u), after: () => { maya(620, 905, 290, { mood: 'happy', look: [.8, 0], pose: F.P.shrug }); you(800, 905, 300, { mood: 'calm', look: [-.8, 0] }); } }); hud(1); },
      // That's half the answer. Bad air can give you headaches, and even make you see things. But it can't knock.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.cam(960, 640, 1.2) }); dim(.6); F.box(420, 290, 1080, 540, 'rgba(16,22,40,.95)', 26); F.rr(420, 290, 1080, 540, 26); F.stroke('#5ff2ff', 5); F.text('WHAT CAN BAD AIR DO?', 960, 362, 62, '#5ff2ff', { weight: 900 });
        [['headaches', 'headaches', 1], ['seeing things', 'see', 1], ['KNOCK ON A PIPE', 'knock', 0]].forEach((q, i) => { const k = after(10, q[1], .3), y = 475 + i * 120; if (k <= 0) return; c.globalAlpha = k; F.text(q[0], 640, y, 58, '#f2f4fa', { align: 'left', weight: 900 }); if (q[2]) { F.line(510, y, 540, y + 28, '#3ee06a', 16); F.line(540, y + 28, 590, y - 34, '#3ee06a', 16); } else { F.line(515, y - 30, 580, y + 30, '#ff5a46', 16); F.line(580, y - 30, 515, y + 30, '#ff5a46', 16); } c.globalAlpha = 1; }); hud(.8); },
      // And you got something wrong.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.camMove([760, 690, 3.0], [760, 685, 3.3], u), after: () => { you(760, 905, 300, { mood: 'shock', look: [0, -.2], glint: 1, pose: F.mixPose(F.P.down, TEMPLE(1), F.ss(0, .5, s)) }); } }); hud(1); },
      // You blamed the old pipes.  (three knocks replay in the hold)
      (E, u, s) => { const kt = KN(11, 'Cooling', -2.75), age = Math.min(...kt.map(k => E.t - k).filter(a => a >= 0).concat([9])); living(E.t, { rad: age, cam: () => { F.cam(1600, 600, 1.9); F.shake(age < .2 ? 4 : 0, E.t); }, late: () => { kt.forEach((k, i) => F.sfx('KNOCK', 1370 + i * 190, 560 - i * 40, E.t - k, '#ffd21f', -8 + i * 8)); } });
        F.screen(); kt.forEach((k, i) => { if (E.t < k) return; F.ell(810 + i * 150, 800, 46, 46); F.fill('#ffd21f'); F.stroke(OL, 6); F.text(String(i + 1), 810 + i * 150, 803, 56, '#16121a', { weight: 900 }); }); hud(1); }
    ],
    [ // 11 Cooling pipes pop at random. These were three knocks. The same gap, every single time. Old houses can't count.
      (E, u, s) => { living(E.t, { cam: () => F.cam(1200, 540, 1.1) }); dim(.6); knockChart(cl(s / 1.6, 0, 1), E.t); hud(.9); },
      // Then Maya's little brother, Theo, puts a spirit board on the grass.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.camMove([700, 745, 1.9], [690, 750, 2.1], u), after: () => { maya(850, 905, 280, { mood: 'calm', look: [-.8, .5] }); you(990, 905, 300, { mood: 'focus', look: [-.9, .4] }); const dn = after(11, 'puts', .6);
          const by = lp(822, 893, dn), bx = lp(560, 650, dn), rel = cl((dn - .3) / .4, 0, 1); theo(560, 905, 235, { mood: 'happy', look: [.7, .7], pose: F.mixPose([handTo(560, 905, 235, .8, 1, -1, bx - 48, by - 14), handTo(560, 905, 235, .8, 1, 1, bx + 48, by - 14)], F.P.down, rel) }); c.save(); c.translate(bx, by); F.poly([[-72, -16], [72, -16], [92, 16], [-92, 16]]); F.fill('#d9b27a'); F.stroke(OL, 3); F.text('A B C D E F', 0, 0, 16, '#3a2010', { weight: 900 }); c.restore(); } }); hud(1); }
    ],
    [ // 12 It's moving. It spelled, leave. And he swears he isn't pushing it.
      (E, u, s) => { boardTop(E.t, W(12, "It's") - .1, W(12, 'leave') + .5); hud(1); },
      // He's telling the truth.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.camMove([660, 745, 2.4], [660, 742, 2.5], u), after: () => { theo(560, 905, 250, { mood: 'scared', look: [.6, -.4], pose: F.P.shrug }); you(760, 905, 300, { mood: 'calm', look: [-.9, .3], pose: F.P.down }); } }); hud(1); },
      // In eighteen fifty-two, a scientist named William Carpenter gave this a name. The ideomotor effect.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.cam(700, 640, 1.3) }); dim(.6); F.polaroid(960, 500, 760, 470, -2, (w, h) => carpenter(w, h), '1852 \u2022 WILLIAM CARPENTER', F.ss(0, .35, s)); hud(.6); },
      // When you expect something to move, your hands push it a tiny bit, and you never notice.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.cam(700, 640, 1.3) }); dim(.6); ideoCard(E.t, s); hud(.9); }
    ],
    [ // 13 So the board can't tell you what a ghost is thinking.
      (E, u, s) => { boardTop(E.t, -9, -8); dim(.35); bubble(960, 420, 210, 150, F.ss(.3, .8, s), -200, () => ghostIcon(0, 0, 1.5)); const k = after(13, 'ghost', .4); if (k > 0) { F.line(790, 290, lp(790, 1130, k), lp(290, 550, k), '#ff5a46', 24); } hud(1); },
      // Only what Theo is thinking.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.camMove([640, 720, 2.6], [640, 716, 2.75], u), after: () => { theo(560, 905, 280, { mood: 'scared', look: [.5, -.8], pose: F.P.down }); bubble(722, 684, 100, 54, after(13, 'Theo', .4), -110, () => F.text('LEAVE', 0, 2, 52, '#c0392b', { weight: 900 })); } }); hud(1); },
      // And who put the word leave in a six-year-old's head?
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.camMove([780, 690, 2.9], [780, 688, 3.1], u), after: () => { you(780, 905, 300, { mood: 'focus', look: [-.7, .3], pose: TEMPLE(1), glint: 1 }); } }); hud(1); },
      // Theo points across the lawn.
      (E, u, s) => { const k = F.ss(0, .5, s); exterior(E.t, { lit: LIT, cam: () => F.camMove([820, 735, 1.75], [1000, 735, 1.75], F.ss(.2, .9, u)), after: () => { theo(700, 905, 240, { mood: 'calm', look: [1, 0], pose: F.mixPose(F.P.down, F.P.point, k) }); you(840, 905, 295, { mood: 'focus', look: [1, 0] }); crane(1250, 905, 300, { mood: 'calm', look: [-.9, 0] }); } }); hud(1); },
      // I only told the boy a few old stories. Over the fence.
      (E, u, s) => { exterior(E.t, { lit: LIT, cam: () => F.camMove([1160, 700, 2.5], [1160, 698, 2.65], u), after: () => { crane(1160, 905, 320, { mood: 'scared', look: [Math.sin(E.t * 5) > 0 ? -.8 : .6, 0], pose: F.P.shrug }); for (let i = 0; i < 2; i++) { const p = (E.t * .8 + i / 2) % 1; c.globalAlpha = 1 - p; F.ell(1106 + i * 112, 600 + p * 40, 5, 9); F.fill('#7fc8ff'); c.globalAlpha = 1; } } }); hud(1); }
    ],
    [ // 14 Five in the morning. The air is safe again, and the fire crew walks you and Maya's dad down to the basement.
      (E, u, s) => { cellar(E.t, { crates: 1, plug: false, tapper: false, cam: () => F.camMove([760, 560, 1.05], [900, 560, 1.12], u), after: () => { const w = F.ease(cl(s / 5, 0, 1)), wk = w < .98 ? 1 : 0; fire(lp(60, 720, w), 960, 480, { mood: 'calm', look: [.8, -.2], walk: wk, phase: s * 7 }); dad(lp(-120, 520, w), 970, 480, { mood: 'tired', look: [.8, 0], walk: wk, phase: s * 7 + 1 }); you(lp(-300, 330, w), 975, 490, { mood: 'focus', look: [.8, 0], walk: wk, phase: s * 7 + 2 }); } }); hud(1); },
      // There's dust on everything. Except one little iron door.
      (E, u, s) => { const k = F.ease(cl((E.t - W(14, 'Except') + .1) / 1.1, 0, 1)); cellar(E.t, { crates: 1, plug: false, tapper: false, cam: () => F.cam(lp(530, 1150, k), lp(500, 490, k), lp(2.2, 1.9, k)), late: () => { if (k < .3) { F.screen(); calloutAt(960 + (430 - 530) * 2.2, 540 + (462 - 500) * 2.2, 'DUST', after(14, 'dust', .3) * (1 - k * 3), 1); } } }); hud(1); },
      // It's a coal chute. A hundred years ago, trucks poured coal through it, straight into the basement.
      (E, u, s) => { cellar(E.t, { crates: 1, plug: false, tapper: false, cam: () => F.cam(1150, 490, 1.4) }); dim(.6); F.polaroid(960, 500, 860, 500, -2, (w, h) => coalCard(w, h, E.t), 'COAL CHUTE \u2022 100 YEARS AGO', F.ss(0, .35, s)); hud(.6); },
      // Nobody has used it in decades. So why is the handle clean?  (it creaks open in the hold)
      (E, u, s) => { const t0 = W(15, 'Inside') - 1.2, op = F.ease(cl((E.t - t0) / 1.1, 0, 1)), z = F.ease(cl((E.t - W(14, 'handle') + .4) / .8, 0, 1)), re = F.ease(cl((E.t - W(14, 'clean') - .15) / .5, 0, 1)), X = 1400, Y = 900, SZ = 520;
        const on = handTo(X, Y, SZ, 1, 1, -1, HANDLE[0], HANDLE[1] + 10), pose = op > .02 ? F.mixPose([on, F.P.down[1]], F.P.down, cl(op * 2.2, 0, 1)) : F.mixPose(F.P.down, [on, F.P.down[1]], re);
        cellar(E.t, { crates: 1, plug: false, tapper: false, open: op * .98, fan: E.t * 22, shk: 1, cam: () => F.cam(lp(1230, 1250, z), lp(520, 520, z), lp(1.5, 1.85, z)), after: () => { you(X, Y, SZ, { mood: 'focus', look: [-.9, .1], pose, glint: after(14, 'clean', .3) }); if (op < .02) { const g = after(14, 'handle', .4); c.globalAlpha = g; F.ell(HANDLE[0], HANDLE[1], 66, 66); F.stroke('#ffd21f', 7); c.globalAlpha = 1; } } }); hud(1); }
    ],
    [ // 15 Inside, there's a fan. Bolted to the wall, and shaking. There's your hum.
      (E, u, s) => { cellar(E.t, { open: .98, fan: E.t * 22, shk: 1, cam: () => { F.camMove([1150, 490, 2.2], [1150, 490, 2.5], u); F.shake(2, E.t); }, late: () => { const h = after(15, 'hum', .5); if (h > 0) { c.save(); for (let i = 0; i < 5; i++) { const p = (E.t * .6 + i / 5) % 1; c.globalAlpha = h * (1 - p) * .8; F.ell(1150, 490, 110 + p * 260, 110 + p * 200); F.stroke('#ff6a55', 6); } c.restore(); } } }); hud(1); },
      // It's Vic Tandy's lab all over again. Except this time, somebody built it on purpose.
      (E, u, s) => { cellar(E.t, { open: .98, fan: E.t * 22, shk: 1, cam: () => F.cam(1150, 490, 1.4) }); dim(.6); F.polaroid(600, 520, 620, 420, -4, (w, h) => tandyLab(w, h, E.t, .5), "TANDY'S FAN: ACCIDENT", F.ss(0, .35, s)); F.polaroid(1320, 540, 620, 420, 3, (w, h) => { c.save(); c.fillStyle = stone(); c.fillRect(0, 0, w, h); F.box(w * .22, h * .06, w * .56, h * .88, '#0b0b0f', 8); fanBox(w * .5, h * .5, h * .38, E.t * 22, 1, E.t); c.restore(); }, 'THIS FAN: ON PURPOSE', after(15, 'Except', .4)); hud(.6); },
      // Maya's dad pulls the plug.  (click, the fan winds down in the hold)
      (E, u, s) => { const tp = W(16, 'And') - 1.45, pull = F.ease(cl((E.t - tp) / .25, 0, 1)), dt = Math.max(0, E.t - tp), spin = E.t < tp ? E.t * 22 : tp * 22 + 22 * .55 * (1 - Math.exp(-dt / .55)), X = 640, Y = 960, SZ = 560, re = F.ss(0, .6, s);
        cellar(E.t, { open: .98, fan: spin, shk: Math.exp(-dt / .35), pulled: pull, cam: () => F.cam(900, 560, 1.4), after: () => { dad(X, Y, SZ, { mood: pull > .5 ? 'happy' : 'focus', look: [.9, .3], pose: F.mixPose(F.P.down, [F.P.down[0], handTo(X, Y, SZ, 1.08, 1, 1, PLUG[0] - 6 + pull * 60, PLUG[1] + 10 + pull * 26)], re) }); }, late: () => { F.screen(); F.sfx('click', 1010, 480, E.t - tp, '#fff', 6); } }); hud(1); }
    ],
    [ // 16 And upstairs, the water in your glass goes still.
      (E, u, s) => { const g = 1 - F.ss(.6, 2.0, s); living(E.t, { glass: g, candle: .3, cam: () => F.camMove([1190, 690, 2.6], [1190, 690, 2.9], u) }); F.sfx('STILL', 1180, 330, Math.min(.5, E.t - W(16, 'still')), '#5ff2ff', -4); hud(1); },
      // Next to the fan, there's a little motor with a metal arm. It's been tapping the water pipe.  (tap, tap, tap)
      (E, u, s) => { const kt = KN(17, 'Sound', -2.5), a = Math.max(0, ...kt.map(k => { const d = E.t - k; return d < -.12 || d > .3 ? 0 : d < 0 ? 1 + d / .12 : 1 - d / .3; })), age = Math.min(...kt.map(k => E.t - k).filter(x => x >= 0).concat([9]));
        cellar(E.t, { open: .98, fan: 1, arm: age < .1 ? 1 : a, cam: () => { F.camMove([1440, 480, 1.9], [1470, 480, 2.3], u); F.shake(age < .12 ? 4 : 0, E.t); }, late: () => { F.screen(); kt.forEach((k, i) => F.sfx('TAP', 1270 + i * 130, 330 + i * 30, E.t - k, '#ffd21f', -8 + i * 8)); } }); hud(1); }
    ],
    [ // 17 Sound races through iron about fifteen times faster than through air.
      (E, u, s) => { cellar(E.t, { open: .98, fan: 1, cam: () => F.cam(1470, 480, 1.5) }); dim(.6); soundRace(E.t, s); hud(.9); },
      // And pipes run through the whole house. So one small tap down here is a knock in every room.
      (E, u, s) => { cutaway(E.t, 'knock', after(17, 'knock', .3) * .5 + .5); hud(1); },
      // Both machines run on a smart plug, set for two in the morning.
      (E, u, s) => { cellar(E.t, { open: .98, fan: 1, cam: () => F.camMove([900, 600, 2.4], [890, 610, 2.8], u) }); const k = after(17, 'set', .4); if (k > 0) { F.screen(); c.globalAlpha = k; F.box(1130, 330, 560, 230, 'rgba(14,20,36,.95)', 28); F.rr(1130, 330, 560, 230, 28); F.stroke('#3ee06a', 5); F.text('EVERY NIGHT', 1410, 388, 46, '#dfe7f5', { weight: 900 }); F.text('2:00 AM', 1410, 480, 104, '#3ee06a', { weight: 900 }); c.globalAlpha = 1; } hud(1); },
      // Maya's dad tries to add it to his phone. It says someone already connected this device.
      (E, u, s) => { cellar(E.t, { open: .98, fan: 1, cam: () => F.cam(700, 560, 1.3) }); dim(.5); phone(E.t); hud(1); },
      // The company knows who. And soon, so will the police.
      (E, u, s) => { cellar(E.t, { open: .98, fan: 1, cam: () => F.camMove([660, 560, 1.7], [660, 555, 1.8], u), after: () => { dad(500, 960, 540, { mood: 'shock', look: [.8, 0] }); you(800, 970, 520, { mood: 'sly', look: [-.7, 0], pose: F.P.cross, glint: 1 }); } }); hud(1); }
    ],
    [ // 18 But why scare a family out of a house you just sold them?
      (E, u, s) => { dawn(E, { cam: () => F.camMove([1160, 710, 1.9], [1140, 710, 2.0], u), after: () => { crane(1320, 905, 300, { mood: 'smug', look: [-.8, 0], pose: F.P.cross }); you(940, 905, 300, { mood: 'focus', look: [.9, 0], pose: TEMPLE(1) }); } }); hud(1); },
      // Look at the street. Four empty houses, all with the same sign.
      (E, u, s) => { street(E.t, u); hud(1); },
      // A builder is buying the whole row. And Maya's house is right in the middle.
      (E, u, s) => { lotMap(E.t); hud(1); },
      // Mister Crane sold it cheap, one month too early.
      (E, u, s) => { dawn(E, { cam: () => F.cam(960, 640, 1.2) }); dim(.6); F.polaroid(590, 520, 520, 400, -4, (w, h) => calendar(w, h, 'ONE MONTH', 'CRANE SELLS', 'CHEAP', '#c0392b'), 'HE SELLS', F.ss(0, .35, s)); F.polaroid(1330, 540, 520, 400, 3, (w, h) => calendar(w, h, 'THE NEXT MONTH', 'BUILDER PAYS', 'BIG MONEY', '#2f8f4a'), 'TOO LATE', after(18, 'month', .35)); if (after(18, 'month') > 0) { F.line(910, 510, 1010, 510, '#ffd21f', 16); F.poly([[1005, 470], [1055, 510], [1005, 550]]); F.fill('#ffd21f'); } hud(.8); }
    ],
    [ // 19 Six in the morning. You tell the police officer, we found a machine in the basement.
      (E, u, s) => { dawn(E, { cam: () => F.camMove([980, 715, 1.5], [960, 715, 1.6], u), after: () => { copCar(1230, 890, 1, E.t); maya(640, 905, 270, { mood: 'calm', look: [.8, 0] }); you(790, 905, 295, { mood: 'calm', look: [.9, -.1], pose: F.mixPose(F.P.down, F.P.present, after(19, 'found', .5)) }); cop(960, 905, 315, { mood: 'focus', look: [-.8, 0] }); crane(1330, 905, 310, { mood: 'smug', look: [-.8, 0], pose: F.P.cross }); }, late: () => flash(1230, 710, E.t, 'rgba(255,70,50,1)', 'rgba(80,130,255,1)') }); hud(1); },
      // That's all you say.
      (E, u, s) => { dawn(E, { cam: () => F.camMove([790, 690, 3.0], [790, 688, 3.15], u), after: () => you(790, 905, 300, { mood: 'smug', look: [.9, 0], glint: .7 }) }); hud(1); },
      // That's ridiculous! Anybody could have put a fan in that chute.
      (E, u, s) => { dawn(E, { cam: () => F.camMove([1200, 695, 2.5], [1200, 690, 2.75], u), after: () => { crane(1200, 905, 320, { mood: 'shock', look: [-.7, 0], pose: E.t > W(19, 'Anybody') ? F.P.open : F.P.shrug }); } }); hud(1); },
      // Nobody said it was a fan. And nobody said it was in the chute.
      (E, u, s) => { dawn(E, { cam: () => F.camMove([700, 690, 2.6], [710, 688, 2.8], u), after: () => you(700, 905, 300, { mood: 'sly', look: [.9, 0], glint: 1, pose: F.mixPose(F.P.down, F.P.cross, F.ss(0, .5, s)) }) }); F.screen();
        [['"FAN"', 'fan', 400], ['"CHUTE"', 'chute', 610]].forEach(q => { const k = after(19, q[1], .3), hit = E.t - W(19, q[1], 1); if (hit < 0) return; const kk = cl(hit / .3, 0, 1); c.save(); c.translate(1400, q[2]); c.scale(F.back(kk), F.back(kk)); F.box(-230, -82, 460, 164, '#ffd21f', 24); F.stroke(OL, 7); F.text(q[0], 0, 4, 84, '#c0392b', { weight: 900 }); c.restore(); }); hud(1); },
      // He just told on himself.
      (E, u, s) => { dawn(E, { cam: () => F.camMove([1010, 725, 1.75], [1010, 722, 1.85], u), after: () => { copCar(1500, 890, 1, E.t); maya(800, 905, 280, { mood: 'happy', look: [.9, 0], pose: F.mixPose(F.P.down, F.P.point, F.ss(0, .4, s)) }); cop(1010, 905, 320, { mood: 'focus', look: [.9, 0], pose: F.P.hips }); crane(1230, 905, 315, { mood: 'scared', look: [-.8, .2], pose: F.P.down }); }, late: () => flash(1500, 710, E.t, 'rgba(255,70,50,1)', 'rgba(80,130,255,1)') }); hud(1); }
    ],
    [ // 20 And here's the strange part.
      (E, u, s) => { dawn(E, { cam: () => F.camMove([800, 700, 2.6], [800, 698, 2.7], u), after: () => you(800, 905, 300, { mood: 'calm', look: [.2, -.5], pose: TEMPLE(1) }) }); hud(1); },
      // His fake ghost kept everyone awake. That's the only reason you checked the alarm.
      (E, u, s) => { dawn(E, { cam: () => F.cam(960, 640, 1.2) }); dim(.6); const kk = [F.ss(0, .35, s), after(20, 'awake', .35), after(20, 'alarm', .35)];
        F.polaroid(390, 520, 420, 330, -4, (w, h) => { c.fillStyle = '#26304f'; c.fillRect(0, 0, w, h); ghostIcon(w * .5, h * .5, 1.9); }, 'FAKE GHOST', kk[0]); F.polaroid(960, 560, 420, 330, 2, (w, h) => { c.fillStyle = wallpaper(); c.fillRect(0, 0, w, h); you(w * .3, h * 1.5, h * 1.35, { mood: 'shock', look: [.2, -.8] }); MAYA.draw({ x: w * .72, y: h * 1.5, s: h * 1.3, mood: 'scared', look: [-.2, -.8], talk: 0 }); }, 'ALL AWAKE', kk[1]); F.polaroid(1530, 520, 420, 330, -2, (w, h) => { c.fillStyle = '#5b5476'; c.fillRect(0, 0, w, h); coAlarm(w * .5, h * .46, .88, 0, E.t, true); }, 'ALARM CHECKED', kk[2]);
        [[640, kk[1]], [1210, kk[2]]].forEach(q => { c.globalAlpha = q[1]; F.line(q[0], 520, q[0] + 50, 520, '#ffd21f', 16); F.poly([[q[0] + 45, 484], [q[0] + 92, 520], [q[0] + 45, 556]]); F.fill('#ffd21f'); c.globalAlpha = 1; }); hud(.7); },
      // He tried to scare a family out of their home, and he may have saved their lives.
      (E, u, s) => { dawn(E, { cam: () => F.camMove([760, 725, 1.8], [780, 725, 1.95], u), after: () => { mom(560, 905, 300, { mood: 'happy', look: [.7, .3] }); theo(680, 905, 240, { mood: 'happy', look: [0, -.3] }); dad(800, 905, 305, { mood: 'happy', look: [-.6, .3] }); maya(930, 905, 275, { mood: 'happy', look: [-.4, 0] }); } }); hud(1); }
    ],
    [ // 21 The sun comes up.
      (E, u, s) => { sunrise(E, { cam: () => F.camMove([900, 600, 1.0], [880, 580, 1.08], u), sunY: lp(560, 330, F.ease(cl(s / 3, 0, 1))) }); hud(1); },
      // The furnace gets fixed. And there's a new carbon monoxide alarm on every floor, and outside the bedrooms. With batteries.
      (E, u, s) => { cutaway(E.t, 'alarm', after(21, 'alarm', 1.6)); const k = after(21, 'batteries', .3); if (k > 0) { F.screen(); c.save(); c.translate(1540, 560); c.scale(F.back(k), F.back(k)); F.box(-130, -60, 260, 120, '#2f8f4a', 16); F.stroke(OL, 6); F.box(130, -26, 24, 52, '#c9ced4', 6); F.text('+', 84, 2, 74, '#fff', { weight: 900 }); F.text('NEW', -30, 3, 56, '#fff', { weight: 900 }); c.restore(); } hud(1); },
      // So, no ghost at all?
      (E, u, s) => { sunrise(E, { sunY: 330, cam: () => F.camMove([720, 725, 2.2], [720, 722, 2.3], u), after: () => { maya(640, 905, 290, { mood: 'happy', look: [.8, 0] }); you(810, 905, 300, { mood: 'calm', look: [-.8, 0] }); } }); hud(1); },
      // Ghost evidence: still zero.
      (E, u, s) => { sunrise(E, { sunY: 330, cam: () => F.camMove([740, 690, 2.8], [740, 688, 2.95], u), after: () => { you(740, 905, 300, { mood: 'smug', look: [.6, 0], pose: F.P.cross }); } }); const k = after(21, 'zero', .3); if (k > 0) { F.screen(); c.save(); c.translate(1430, 520); c.scale(F.back(k), F.back(k)); ghostIcon(0, 0, 2.2); F.ell(0, 0, 190, 190); F.stroke('#ff5a46', 26); F.line(-134, -134, 134, 134, '#ff5a46', 26); c.restore(); } hud(1); },
      // What should you have infinite IQ in next?
      (E, u, s) => { sunrise(E, { sunY: 330, cam: () => F.camMove([800, 715, 2.0], [800, 712, 2.1], u), after: () => { theo(620, 905, 235, { mood: 'happy', look: [0, 0] }); maya(740, 905, 280, { mood: 'happy', look: [0, 0], pose: F.P.wave }); you(890, 905, 300, { mood: 'happy', look: [0, 0], glint: 1, pose: F.P.down }); } });
        F.screen(); const k = F.ss(.2, .6, s); c.save(); c.translate(1580, 480); c.scale(F.back(k), F.back(k)); F.box(-250, -140, 500, 280, 'rgba(14,20,36,.94)', 34); F.rr(-250, -140, 500, 280, 34); F.stroke('#5ff2ff', 7); F.text('NEXT?', 0, -52, 100, '#ffffff', { weight: 900 }); F.inf(0, 66, 74, '#5ff2ff'); c.restore(); hud(1); }
    ],
  ];
  const cuts = [['Her', 'And'], ['Every', 'houses'], ['candle', 'But'], ['nineteen', 'cause'], ['Your', 'About', 'ghost'], ['chirp', 'wake'], ['neighbor', 'Everything'], ["He's", 'hasn\'t'], ['Goodnight'],
    ['fire', 'crack', 'They', 'That'], ["That's", 'got', 'blamed'], ['Then'], ["He's", 'In', 'When'], ['Only', 'who', 'Theo', 'I'], ["There's", "It's", 'Nobody'], ["It's", "Maya's"], ['Next'], ['And', 'Both', "Maya's", 'company'], ['Look', 'builder', 'Mister'],
    ["That's", "That's", 'Nobody', 'He'], ['His', 'He'], ['And', 'So', 'Ghost', 'What']];
  /* thumbnail (WHATIF_THUMB): face + clue split. YOU's side-eye on the right, the hidden fan in the coal chute on the left. */
  function thumbText(lines, x, y, size, fill, accent, maxW) {   // big outlined thumbnail text, one line per entry, left aligned at x, shrunk to fit maxW
    c.save(); F.screen(); c.font = `900 ${size}px Mont`; const wid = Math.max(...lines.map(l => c.measureText(l).width)); if (maxW && wid > maxW) { size = Math.floor(size * maxW / wid); c.font = `900 ${size}px Mont`; } c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    lines.forEach((l, i) => { const yy = y + i * size * .98; c.lineWidth = size * .2; c.strokeStyle = '#0b0b10'; c.strokeText(l, x, yy);
      c.fillStyle = i === lines.length - 1 && accent ? accent : fill; c.fillText(l, x, yy); });
    c.restore(); }
  function thumbnail(E) {
    E.t = 3.3;
    cellar(E.t, { plug: false, tapper: false, cam: () => F.cam(1000, 480, 1.3) });
    const bg = F.cache('thumbBg', 1920, 1080, () => {}), g = bg.getContext('2d'); g.clearRect(0, 0, 1920, 1080); g.drawImage(F.cv, 0, 0);
    F.screen(); c.fillStyle = '#05070d'; c.fillRect(0, 0, 1920, 1080); c.save(); c.filter = 'blur(14px) brightness(.5) saturate(1.1)'; c.drawImage(bg, -40, -40, 2000, 1160); c.restore();
    c.save(); c.globalAlpha = 1; c.fillStyle = F.rg(500, 690, 60, 760, [[0, 'rgba(255,196,60,.95)'], [.5, 'rgba(230,140,20,.5)'], [1, 'rgba(230,140,20,0)']]); c.fillRect(0, 0, 1920, 1080); c.fillStyle = F.rg(1480, 600, 200, 640, [[0, 'rgba(110,215,255,.95)'], [.5, 'rgba(60,150,230,.5)'], [1, 'rgba(60,150,230,0)']]); c.fillRect(0, 0, 1920, 1080); c.restore();
    // the clue: the fan bolted inside the iron chute frame
    F.box(180, 385, 700, 650, '#3a3d46', 26); F.stroke('#0b0b10', 14); F.box(222, 425, 616, 570, '#0b0b0f', 10); fanBox(530, 710, 262, .5, 0, 0);
    YOU.draw({ x: 1490, y: 2085, s: 1800, mood: 'sly', look: [-.95, .15], glint: 1, talk: 0, pose: F.P.down });
    F.cam(960, 540, 1); thumbText(['FOUND IT'], 66, 268, 300, '#ffd21f', '#ffd21f', 1450);
  }
  return { flat: true, setup, beats, cuts, thumbnail };
})();
