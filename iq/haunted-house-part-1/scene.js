/* What If You Had Infinite IQ in a Haunted House? Part 1 (iq style, flat 2D, engine/flat.js).
   Sets: night exterior of Maya's old Victorian house + lawn + Mr. Crane's house; living room (stairs, couch, fireplace + portrait, side
   table with candle and water glass, basement door, window, old cast-iron radiator, grandfather clock); hallway with the CO alarm;
   basement stairs (Part 2 tease). Cards: SOLD sign, Vic Tandy's lab (polaroid), infrasound wave chart, old case report + furnace,
   CO card, chirp card, deduction callouts on Mr. Crane, evidence board.
   Facts (checked): Vic Tandy (Coventry), early 1980s lab, felt cold sweat / something in the room, grey shape in peripheral vision;
   cause: a newly installed extractor fan making infrasound around 19 Hz (Tandy & Lawrence, "The Ghost in the Machine", JSPR 1998).
   W.H. Wilmer's case report (about 100 years ago): a family heard footsteps and saw strangers; a faulty furnace was leaking carbon
   monoxide. CO has no colour or smell. A CO alarm chirp means low battery. If CO is suspected: get everyone into fresh air, call for help. */
const SCENE = (() => {
  const W = (bi, w, n) => E.word(bi, w, n);
  const c = F.c, cl = F.cl, lp = F.lp, ss = F.ss;
  let YOU, MAYA, CRANE, DAD, MOM, TANDY;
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
  }
  function star(x, y, r, col) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); F.fill(col); }

  /* ---------------- HUD ---------------- */
  const SPK = { YOU: 'N', MAYA: 'MAYA', CRANE: 'CRANE' };
  function clockText(t) { const T3 = W(6, 'Three'); let m = t < T3 ? 120 + Math.floor(t / T3 * 58) : 180 + Math.floor((t - T3) / 8); const h = Math.floor(m / 60), mm = m % 60; return `${h}:${String(mm).padStart(2, '0')} AM`; }
  function count(list) { return list.filter(x => E.t >= x).length; }
  function popAt(list) { let p = 0; list.forEach(x => { const a = E.t - x; if (a >= 0 && a < .5) p = Math.max(p, Math.sin(a / .5 * Math.PI)); }); return p; }
  function hud(alpha) {
    const t = E.t, clue = [W(2, 'shivering'), W(3, 'infrasound'), W(4, 'carbon'), W(7, 'shoes'), W(7, 'dust'), W(8, 'photos'), W(8, 'key')];
    const bel = [[0, 20], [W(2, 'draft'), 35], [W(3, 'infrasound'), 60], [W(5, 'help'), 85]]; let b = 20; bel.forEach(q => { if (t >= q[0]) b = q[1]; });
    const sunrise = 7 * 60 + 12, cur = clockText(t).split(/[: ]/), mins = +cur[0] * 60 + +cur[1], left = sunrise - mins, secs = 59 - Math.floor((t * 1) % 60);
    const iqPop = Math.max(popAt([W(0, 'infinite'), W(4, 'IQ'), W(7, 'infinite')]), 0);
    F.hud([['IQ:', '\u221E', { pop: iqPop, vc: '#5ff2ff' }], [clockText(t), null]],
      [['SUNRISE IN', `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}:${String(secs).padStart(2, '0')}`, { vc: '#f2f4fa' }], ['GHOST EVIDENCE', 0, { pop: popAt([W(1, 'zero')]) }],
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
  function exterior(t, o) { o = o || {}; sky(t); stars(t); moon(1560, 170, 70);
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
    F.night(.18); F.vignette(.5); if (o.late) o.late(); }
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
  function basement(t, k) { sky(t, '#05060b', '#120d10'); F.cam(960, 540, 1 + k * .12);
    for (let i = 0; i < 11; i++) { const y = 1000 - i * 70, w = 900 - i * 55, sh = 1 - i / 11; F.box(960 - w / 2, y, w, 70, `rgb(${Math.round(60 * sh + 15)},${Math.round(42 * sh + 10)},${Math.round(32 * sh + 10)})`); F.line(960 - w / 2, y, 960 + w / 2, y, '#140d0a', 4); }
    F.poly([[0, 0], [380, 0], [600, 1080], [0, 1080]]); F.fill('#1a1416'); F.poly([[1920, 0], [1540, 0], [1320, 1080], [1920, 1080]]); F.fill('#1a1416');
    const sw = Math.sin(t * 1.6) * .18; F.line(960, 0, 960 + Math.sin(sw) * 260, Math.cos(sw) * 260, '#333', 3); const bx = 960 + Math.sin(sw) * 280, by = Math.cos(sw) * 280;
    F.glow(bx, by, 700, 'rgba(255,200,120,.55)'); F.ell(bx, by, 22, 28); F.fill('#fff1c4');
    // the fan's red glow + hum rings at the bottom
    F.glow(960, 360, 300, 'rgba(255,60,40,.5)', .6 + .4 * Math.sin(t * 4)); c.save(); for (let i = 0; i < 4; i++) { const ph = (t * .5 + i / 4) % 1; c.globalAlpha = (1 - ph) * .5; F.ell(960, 360, 40 + ph * 300, 14 + ph * 100); F.stroke('#ff6a55', 4); } c.restore();
    F.vignette(.7); }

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
    const pins = [[430, 380], [960, 330], [1490, 400], [960, 780]];
    const k = (w, d) => cl((E.t - W(8, w)) / (d || .5), 0, 1);
    c.save(); c.globalAlpha = .9; [[0, 1, 'photos'], [1, 2, 'knocking'], [2, 3, 'key'], [0, 3, 'key']].forEach(q => { const a = pins[q[0]], b = pins[q[1]], u = k(q[2], .8); if (u <= 0) return; F.line(a[0], a[1], lp(a[0], b[0], u), lp(a[1], b[1], u), '#c0392b', 5); }); c.restore();
    F.polaroid(430, 430, 460, 300, -5, (w, h) => { c.fillStyle = wallpaper(); c.fillRect(0, 0, w, h); F.box(0, h * .75, w, h * .25, '#5b3a26'); F.box(w * .55, h * .2, w * .22, h * .55, '#4a3026', 4); F.box(w * .12, h * .45, w * .3, h * .3, '#7c3a3a', 12); F.text('LISTING PHOTO', w * .5, h * .1, 24, '#fff', { weight: 900, stroke: '#000', sw: 6 }); }, 'NO FAN IN PHOTOS', k('fan', .4));
    F.polaroid(960, 380, 440, 280, 4, (w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); F.text('MOVE-IN WEEK', w / 2, h * .25, 34, '#2b2b2b', { weight: 900 }); F.text('KNOCK KNOCK KNOCK', w / 2, h * .62, 34, '#c0392b', { weight: 900 }); }, 'KNOCKS START', k('knocking', .4));
    F.polaroid(1490, 450, 460, 300, -3, (w, h) => { c.fillStyle = '#2d3a52'; c.fillRect(0, 0, w, h); keyIcon(w * .3, h * .5, 1, '#d9b44a'); keyIcon(w * .7, h * .5, 1, '#c3c7ce'); F.text('DAD', w * .3, h * .85, 28, '#fff', { weight: 900 }); F.text('???', w * .7, h * .85, 28, '#fff', { weight: 900 }); }, '2 BASEMENT KEYS', k('key', .4));
    F.polaroid(960, 790, 380, 240, 2, (w, h) => { c.fillStyle = '#1e1a24'; c.fillRect(0, 0, w, h); CRANE.draw({ x: w * .5, y: h * 1.45, s: h * 1.8, mood: 'sly', look: [.3, 0] }); }, 'MR. CRANE', k('man', .4));
    pins.forEach(p => { F.ell(p[0], p[1] - 110, 12, 12); F.fill('#d9342b'); }); }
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
        after: () => { you(1420, 1220, 780, { mood: 'focus', look: [-.9, .1], glint: after(2, 'shivering', .4) }); } }); hud(1); }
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
        late: () => { if (op > .6) F.sfx('NO BATTERY', 1100, 330, Math.min(.5, E.t - W(5, 'No') - .2), '#ff6a55', -4); } }); hud(1); },
      // A chirp means the battery is low. Not, please remove me.
      (E, u, s) => { hallway(E.t, { open: 1, cam: () => F.cam(960, 540, 1.05) }); dim(.55);
        F.card(960, 500, 980, 'CO ALARM CHIRPING?', ['= low battery', 'replace it, never remove it'], F.ss(0, .4, s), { edge: '#5ff2ff', tc: '#5ff2ff' });
        const x = after(5, 'remove', .3); if (x > 0) { c.globalAlpha = x; F.text('PLEASE REMOVE ME', 960, 820, 44, '#fff', { weight: 900 }); F.line(720, 820, 1200, 820, '#ff6a55', 10); c.globalAlpha = 1; } hud(.7); },
      // You wake her parents, get everyone outside into fresh air, and call for help.
      (E, u, s) => { exterior(E.t, { lit: [1, 1, 1, 1, 1, 1], cam: () => F.camMove([640, 600, 1.35], [700, 620, 1.25], u), after: () => {
          const out = ss(0, 1.2, E.t - W(5, 'outside')); you(560 + out * 80, 860, 220, { mood: 'focus', pose: E.t > W(5, 'call') ? F.P.hold : F.P.point, look: [.6, 0],
            hold: E.t > W(5, 'call') ? (hd, H) => { F.box(hd[0] - 12, hd[1] - 30, 24, 44, '#1b1b1b', 5); F.box(hd[0] - 9, hd[1] - 26, 18, 30, '#7fd0ff', 3); } : null });
          if (out > 0) { DAD.draw({ x: 380 + out * 60, y: 870, s: 230, mood: 'tired', talk: 0 }); MOM.draw({ x: 300 + out * 50, y: 875, s: 225, mood: 'tired', talk: 0 }); maya(470 + out * 70, 865, 210, { mood: 'tired' }); } },
        }); if (E.t > W(5, 'call')) { F.screen(); F.box(1440, 220, 380, 120, 'rgba(14,20,36,.9)', 24); F.text('CALLING FOR HELP...', 1630, 280, 30, '#3ee06a', { weight: 900 }); } hud(1); }
    ],
    [ // 6 Three in the morning. Everyone's on the lawn in pajamas.
      (E, u, s) => { exterior(E.t, { lit: [1, 1, 1, 1, 1, 1], cam: () => F.camMove([760, 640, 1.2], [800, 650, 1.28], u), after: () => {
          DAD.draw({ x: 520, y: 900, s: 250, mood: 'tired', talk: 0, pose: F.P.cross }); MOM.draw({ x: 440, y: 905, s: 240, mood: 'tired', talk: 0 }); maya(640, 905, 220, { mood: 'tired', pose: F.P.cross }); you(760, 905, 230, { mood: 'calm' }); } }); hud(1); },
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
        F.screen(); const k = 4 - Math.floor(cl(E.t - W(7, 'four') + .2, 0, 3.9)); F.box(1500, 240, 220, 120, 'rgba(14,20,36,.9)', 24); F.text(`0:0${k}`, 1610, 300, 60, '#5ff2ff', { weight: 900 }); hud(1); },
      // He's in a bathrobe, like he just woke up. But his hair is perfect, his shoes are laced, and there's gray dust on both knees. Basement dust.
      (E, u, s) => { exterior(E.t, { lit: [1, 1, 1, 1, 1, 1], cam: () => F.cam(1040, 700, 1.5), after: () => { crane(1040, 905, 330, { mood: 'happy', look: [-.4, 0], pose: F.P.cross }); },
          late: () => { const cam = (x, y) => [960 + (x - 1040) * 1.5, 540 + (y - 700) * 1.5]; F.screen();
            const pts = [['BATHROBE', 1040, 700, 'bathrobe', -1], ['HAIR: PERFECT', 1040, 540, 'hair', 1], ['SHOES: LACED', 1080, 895, 'shoes', 1], ['DUST ON KNEES', 1000, 815, 'dust', -1]];
            pts.forEach(p => { const q = cam(p[1], p[2]); calloutAt(q[0], q[1], p[0], after(7, p[3], .4) * (E.t > W(7, 'Basement') ? .6 : 1), p[4]); });
            if (E.t > W(7, 'Basement')) F.sfx('BASEMENT DUST', 960, 160, Math.min(.5, E.t - W(7, 'Basement')), '#ffd21f', -4); } }); hud(1); },
      // And he still hasn't asked if anyone is hurt.
      (E, u, s) => { exterior(E.t, { lit: [1, 1, 1, 1, 1, 1], cam: () => F.camMove([1040, 560, 2.3], [1040, 555, 2.45], u), after: () => { crane(1040, 905, 330, { mood: 'sly', look: [-.3, 0], pose: F.P.cross }); } }); hud(1); }
    ],
    [ // 8 The fan wasn't in the house photos. The knocking started the week they moved in. And only two people have a key to that basement. Maya's dad, and the man who sold it.
      (E, u, s) => { evidenceBoard(E.t); F.vignette(.45); hud(1); },
      // Goodnight, kids.
      (E, u, s) => { exterior(E.t, { lit: [0, 0, 1, 0, 1, 1], cam: () => F.camMove([1300, 600, 1.4], [1400, 600, 1.45], u), after: () => {
          const w = F.ease(cl(s / 2.5, 0, 1)); crane(lp(1150, 1480, w), 905, 250, { mood: 'sly', walk: w < 1 ? 1 : 0, phase: s * 8, look: [-1, 0], pose: F.P.down, flip: false }); } }); hud(1); },
      // Part two. You go down to the basement.
      (E, u, s) => { basement(E.t, u); F.screen(); const k = after(8, 'Part', .4); c.globalAlpha = k; F.text('PART 2', 960, 700, 130, '#4CF05A', { weight: 900, stroke: '#0b0b0b', sw: 18 }); c.globalAlpha = 1; hud(.8); }
    ],
  ];
  const cuts = [['Her', 'And'], ['Every', 'houses'], ['candle', 'But'], ['nineteen', 'cause'], ['Your', 'About', 'ghost'], ['chirp', 'wake'], ['neighbor', 'Everything'], ["He's", 'hasn\'t'], ['Goodnight', 'Part']];
  /* ---------------- thumbnail (WHATIF_THUMB) ----------------
     Layout "face + clue split": YOU's face big on the left (calm side-eye, IQ glint), the CO alarm (the real clue) lit on the right,
     3 words of text. Background: the living room, blurred and darkened. */
  function thumbText(lines, x, y, size, fill, accent, maxW) {   // big outlined thumbnail text, one line per entry, left aligned at x, shrunk to fit maxW
    c.save(); F.screen(); c.font = `900 ${size}px Mont`; const wid = Math.max(...lines.map(l => c.measureText(l).width)); if (maxW && wid > maxW) { size = Math.floor(size * maxW / wid); c.font = `900 ${size}px Mont`; } c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    lines.forEach((l, i) => { const yy = y + i * size * .98; c.lineWidth = size * .2; c.strokeStyle = '#0b0b10'; c.strokeText(l, x, yy);
      c.fillStyle = i === lines.length - 1 && accent ? accent : fill; c.fillText(l, x, yy); });
    c.restore(); }
  function thumbnail(E) {
    E.t = 3.3;
    living(E.t, { cam: () => F.cam(1150, 560, 1.25) });
    const bg = F.cache('thumbBg', 1920, 1080, () => {}); const g = bg.getContext('2d'); g.clearRect(0, 0, 1920, 1080); g.drawImage(F.cv, 0, 0);
    F.screen(); c.fillStyle = '#05070d'; c.fillRect(0, 0, 1920, 1080); c.save(); c.filter = 'blur(14px) brightness(.42) saturate(1.1)'; c.drawImage(bg, -40, -40, 2000, 1160); c.restore();
    F.glow(470, 560, 760, 'rgba(95,242,255,.8)', 1);                       // cool rim light behind the face
    F.glow(1340, 830, 460, 'rgba(255,90,70,.9)', 1);                       // warm warning glow behind the clue
    YOU.draw({ x: 470, y: 1990, s: 1800, mood: 'sly', look: [.95, .05], glint: 1, talk: 0, pose: F.P.down });
    F.cam(960, 540, 1); coAlarm(1340, 850, 1.05, 0, E.t, true);
    thumbText(['NOT A', 'GHOST'], 830, 270, 290, '#ffffff', '#ff5a46', 1050);
    F.vignette(.35);
  }
  return { flat: true, setup, beats, cuts, thumbnail };
})();
