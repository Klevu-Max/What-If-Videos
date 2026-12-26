/* Flat 2D kit for the "iq" style ("What If You Had Infinite IQ in ___?").
   The scene draws a 1920x1080 cartoon panel with F.c (a Canvas2D context); engine.js calls F.compose() which builds the vertical
   1080x1920 frame: blurred copy of the panel as the background, a white title card on top, the panel in the middle, captions with a
   speaker tag inside the panel, and a green "Part N" below.
   A scene sets  SCENE = { flat: true, setup(E), beats: [[shot, ...], ...], cuts }  and each shot(E, u, s) draws the whole panel.

   Stage coordinates: 1920 x 1080 px. F.cam(cx, cy, zoom) looks at (cx, cy); F.camMove(a, b, u) eases between [cx, cy, z] keys.
   Characters: const p = F.char({ skin, hair, style, top, bottom, ... }); p.draw({ x, y, s, mood, look, A, B, talk, walk, flip }) with
   arm poses from F.P (F.mixPose(a, b, u) blends them) and mouth movement from F.talk('MAYA') (who is speaking right now).
   HUD: F.hud(left, right)  Cards: F.polaroid(...), F.card(...)  Light: F.night(k), F.glow(x, y, r, color, a)                          */
(function () {
  const F = window.F = {};
  const PW = F.PW = 1920, PH = F.PH = 1080;
  const cv = F.cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const c = F.c = cv.getContext('2d');
  const cl = (v, a, b) => Math.min(Math.max(v, a), b), lp = (a, b, u) => a + (b - a) * u;
  const ss = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  F.cl = cl; F.lp = lp; F.ss = ss;
  F.ease = u => { u = cl(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
  F.back = (u, k) => { k = k == null ? 1.5 : k; u = cl(u, 0, 1) - 1; return 1 + (k + 1) * u * u * u + k * u * u; };
  F.rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- camera ---------- */
  F.view = [960, 540, 1];
  F.cam = (cx, cy, z) => { z = z || 1; F.view = [cx, cy, z]; c.setTransform(z, 0, 0, z, PW / 2 - cx * z, PH / 2 - cy * z); };
  F.camMove = (a, b, u) => { const k = F.ease(u); F.cam(lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)); };
  F.screen = () => c.setTransform(1, 0, 0, 1, 0, 0);
  F.shake = (amt, t) => { if (!amt) return; const [x, y, z] = F.view; F.cam(x + Math.sin(t * 61) * amt, y + Math.cos(t * 53) * amt, z); };

  /* ---------- shapes ---------- */
  F.rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  F.ell = (x, y, rx, ry, rot) => { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, Math.PI * 2); };
  F.poly = (pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  F.fill = (col) => { c.fillStyle = col; c.fill(); };
  F.stroke = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  F.box = (x, y, w, h, col, r) => { F.rr(x, y, w, h, r || 0); F.fill(col); };
  F.line = (x0, y0, x1, y1, col, w) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); F.stroke(col, w); };
  F.lg = (x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; };
  F.rg = (x, y, r0, r1, stops) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; };
  F.text = (str, x, y, size, col, o) => { o = o || {}; c.font = `${o.weight || 800} ${size}px ${o.font || 'Mont'}`; c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
    if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.sw || size * .18; c.strokeStyle = o.stroke; c.strokeText(str, x, y); } c.fillStyle = col; c.fillText(str, x, y); };
  F.shadeCol = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = cl(Math.round(r * k), 0, 255); g = cl(Math.round(g * k), 0, 255); b = cl(Math.round(b * k), 0, 255); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); };
  // cached pattern canvas (wallpaper, floorboards, bricks ...)
  const PAT = {}; F.pattern = (key, w, h, fn) => { if (!PAT[key]) { const k = document.createElement('canvas'); k.width = w; k.height = h; fn(k.getContext('2d'), w, h); PAT[key] = c.createPattern(k, 'repeat'); } return PAT[key]; };
  const IMG = {}; F.cache = (key, w, h, fn) => { if (!IMG[key]) { const k = document.createElement('canvas'); k.width = w; k.height = h; fn(k.getContext('2d'), w, h); IMG[key] = k; } return IMG[key]; };

  /* ---------- light ---------- */
  F.night = (k, col) => { c.save(); F.screen(); c.globalCompositeOperation = 'multiply'; c.fillStyle = col || `rgba(70,90,150,${k})`; c.globalAlpha = k; c.fillRect(0, 0, PW, PH); c.restore(); };
  F.glow = (x, y, r, col, a) => { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = a == null ? 1 : a; c.fillStyle = F.rg(x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
  F.vignette = (k) => { c.save(); F.screen(); c.fillStyle = F.rg(PW / 2, PH / 2, PH * .35, PH * .95, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${k})`]]); c.fillRect(0, 0, PW, PH); c.restore(); };
  F.dust = (t, n, a) => { c.save(); F.screen(); for (let i = 0; i < (n || 40); i++) { const x = (F.rnd(i) * PW + t * (8 + F.rnd(i + 9) * 14)) % PW, y = (F.rnd(i + 3) * PH + Math.sin(t * .5 + i) * 30) % PH;
    c.globalAlpha = (a || .25) * (.4 + .6 * Math.sin(t * 1.3 + i * 2) ** 2); F.ell(x, y, 2 + F.rnd(i + 7) * 2.5, 2 + F.rnd(i + 7) * 2.5); F.fill('#fff6d8'); } c.restore(); };

  /* ---------- who is speaking ---------- */
  F.wordAt = (t) => { const B = TL.beats; for (let bi = 0; bi < B.length; bi++) { const b = B[bi]; if (t < b.t0 - .05 || t > b.t1 + .05) continue; const ws = b.words || [];
      for (let i = 0; i < ws.length; i++) if (t >= ws[i][1] - .02 && t <= ws[i][2] + .02) return { bi, i, w: ws[i], who: (b.spk || [])[i] || 'N' }; } return null; };
  F.speaker = (t) => { const w = F.wordAt(t); return w ? w.who : null; };
  // mouth openness 0..1 for a character while their own words are being spoken (syllable-ish flap)
  F.talk = (who, t) => { const w = F.wordAt(t); if (!w || w.who !== who) return 0; const d = w.w[2] - w.w[1], u = cl((t - w.w[1]) / Math.max(.05, d), 0, 1), syl = Math.max(1, Math.round(d / .16));
    return .25 + .75 * Math.abs(Math.sin(u * Math.PI * syl)); };

  /* ---------- characters ---------- */
  // arm pose = [upper, fore] angles in degrees: 0 = hanging down, 90 = straight out to the side, 180 = straight up; fore is added at the
  // elbow (negative bends the forearm in, toward the chest/face). A = the arm on screen left, B = on screen right.
  F.P = { down: [[8, 4], [8, 4]], hips: [[38, -112], [38, -112]], think: [[8, 4], [18, -150]], chin: [[8, 4], [14, -158]], point: [[8, 4], [96, 6]], pointUp: [[8, 4], [150, 8]],
    pointL: [[96, 6], [8, 4]], shrug: [[50, -92], [50, -92]], scared: [[28, -148], [28, -148]], hold: [[8, 4], [16, -112]], holdL: [[16, -112], [8, 4]], wave: [[8, 4], [150, 18]],
    cross: [[22, -150], [22, -150]], open: [[40, 10], [40, 10]], present: [[8, 4], [62, -12]], head: [[8, 4], [130, -150]], fist: [[8, 4], [160, -20]], both: [[160, -10], [160, -10]] };
  F.mixPose = (a, b, u) => { u = F.ease(u); return [0, 1].map(i => [lp(a[i][0], b[i][0], u), lp(a[i][1], b[i][1], u)]); };
  /* Contact poses: F.reach(side, [x, y], w) solves the arm (two-bone IK) so the HAND lands exactly on a point given in the character's
     own units (feet at 0,0, height 1, y up is negative; head centre is at [0, -.8], head radius .165). side -1 = screen-left arm (A),
     +1 = screen-right arm (B); w = the character's width factor (d.w). The elbow always bends outward/down like a real arm.
     Points on the body: F.spot(name, side) -> 'headTop', 'headSide', 'temple', 'chin', 'mouth', 'cheek', 'chest', 'hip', 'face'. */
  F.reach = (side, pt, w) => { w = w || 1; const L1 = .17, L2 = .16, sx = .145 * w * side, sy = -.585;
    let dx = (pt[0] - sx) * side, dy = pt[1] - sy; let D = Math.hypot(dx, dy); const Dc = cl(D, Math.abs(L1 - L2) + .01, L1 + L2 - .002);
    const base = Math.atan2(dx, dy), off = Math.acos(cl((L1 * L1 + Dc * Dc - L2 * L2) / (2 * L1 * Dc), -1, 1));
    // two solutions (elbow on either side of the shoulder->hand line): keep the one with the elbow further OUT from the body
    // (then lower), so forearms come up from the outside and never cross the face or chest
    const sol = [base + off, base - off].map(a1 => { const ex = Math.sin(a1) * L1, ey = Math.cos(a1) * L1; return { a1, ex, ey, a2: Math.atan2(dx / D * Dc - ex, dy / D * Dc - ey) }; });
    const q = sol[0].ex - sol[0].ey * .15 >= sol[1].ex - sol[1].ey * .15 ? sol[0] : sol[1];
    let d2 = (q.a2 - q.a1) * 180 / Math.PI; d2 = ((d2 + 540) % 360) - 180;
    return [q.a1 * 180 / Math.PI, d2]; };
  F.spot = (name, side, t) => { const s = side || 1, hy = -.8, r = .165;
    return ({ headTop: [s * r * .35, hy - r * .85], headSide: [s * r * .98, hy - r * .62], temple: [s * r * 1.0, hy - r * .12], chin: [s * r * .08, hy + r * .95],
      mouth: [s * r * .12, hy + r * .55], cheek: [s * r * .7, hy + r * .35], face: [s * r * 1.08, hy + r * .25], chest: [s * .06, -.53], hip: [s * .16, -.34] })[name]; };
  // a hand rubbing a spot: small circles around it (3 per second)
  F.rubAt = (pt, t, amp) => { amp = amp == null ? .012 : amp; return [pt[0] + Math.cos(t * 19) * amp, pt[1] + Math.sin(t * 19) * amp * .7]; };
  const OL = '#1c1a22';
  F.char = function (d) {
    d = Object.assign({ skin: '#e6b08a', hair: '#3a2416', top: '#2f8f9d', bottom: '#3b4252', shoes: '#f1f1f1', eye: '#3b2a1a', style: 'short', h: 1, w: 1, seed: 1 }, d);
    const P = { d };
    function arm(sx, sy, ang, side, H, col, sleeve, handCol) {   // side -1 = screen-left arm, +1 = screen-right
      const a1 = ang[0] * Math.PI / 180, a2 = (ang[0] + ang[1]) * Math.PI / 180, L1 = .17 * H, L2 = .16 * H;
      const ex = sx + Math.sin(a1) * L1 * side, ey = sy + Math.cos(a1) * L1, hx = ex + Math.sin(a2) * L2 * side, hy = ey + Math.cos(a2) * L2;
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(hx, hy); F.stroke(OL, .07 * H); F.stroke(sleeve, .056 * H);
      c.beginPath(); c.moveTo(ex, ey); c.lineTo(hx, hy); F.stroke(handCol, .044 * H);
      F.ell(hx, hy, .034 * H, .034 * H); F.fill(handCol); F.stroke(OL, .006 * H);
      if (d.cuff) { c.beginPath(); c.moveTo(ex + (hx - ex) * .55, ey + (hy - ey) * .55); c.lineTo(ex, ey); F.stroke(d.cuff, .05 * H); }
      return [hx, hy]; }
    P.draw = function (st) {
      const t = E.t, H = (st.s || 460) * d.h, W = d.w, x = st.x, y = st.y, mood = st.mood || 'calm', ang = st.pose || F.P.down;
      const walk = st.walk || 0, ph = walk ? Math.sin(st.phase || 0) : 0, bob = Math.sin(t * 2.1 + d.seed) * .004 * H - (walk ? Math.abs(Math.cos(st.phase || 0)) * .015 * H : 0);
      c.save(); c.translate(x, y); if (st.flip) c.scale(-1, 1); if (st.rot) c.rotate(st.rot);
      // shadow
      F.ell(0, 0, .2 * H * W, .03 * H); F.fill('rgba(0,0,0,.28)');
      // legs + shoes
      const lw = .085 * H * W, hipY = -.31 * H + bob;
      [-1, 1].forEach(s => { const sw = s * ph * .12 * H, fx = s * .065 * H * W + sw * .25, fy = -.02 * H - (walk && s * ph > 0 ? Math.abs(ph) * .03 * H : 0);
        c.beginPath(); c.moveTo(s * .065 * H * W, hipY); c.lineTo(fx, fy); F.stroke(OL, lw + .012 * H); F.stroke(d.bottom, lw);
        if (d.legStripe) { c.beginPath(); c.moveTo(s * .065 * H * W + s * lw * .3, hipY); c.lineTo(fx + s * lw * .3, fy); F.stroke(d.legStripe, lw * .18); }
        F.ell(fx + s * .02 * H, fy + .005 * H, .07 * H, .035 * H); F.fill(d.shoes); F.stroke(OL, .007 * H);
        if (d.laces) { F.line(fx + s * .02 * H - .025 * H, fy - .01 * H, fx + s * .02 * H + .02 * H, fy - .012 * H, d.laces, .006 * H); } });
      if (d.robe) { F.poly([[-.17 * H * W, -.62 * H + bob], [.17 * H * W, -.62 * H + bob], [.2 * H * W, -.17 * H], [-.2 * H * W, -.17 * H]]); F.fill(d.robe); F.stroke(OL, .008 * H);
        if (d.dust) { [-1, 1].forEach(s => { F.ell(s * .08 * H, -.26 * H, .05 * H, .03 * H); c.globalAlpha = d.dust; F.fill('#b9b4a8'); c.globalAlpha = 1; }); } }
      // back arm, torso, front arm
      const shY = -.585 * H + bob, shX = .145 * H * W;
      const torso = () => { F.rr(-.165 * H * W, -.635 * H + bob, .33 * H * W, .35 * H, .09 * H); F.fill(d.top); F.stroke(OL, .008 * H);
        if (d.pattern) d.pattern(H, bob); if (d.hoodie) { F.ell(0, -.62 * H + bob, .12 * H, .035 * H); F.fill(F.shadeCol(d.top, .78)); F.line(-.03 * H, -.6 * H + bob, -.035 * H, -.5 * H + bob, '#eee', .008 * H); F.line(.03 * H, -.6 * H + bob, .035 * H, -.5 * H + bob, '#eee', .008 * H);
          F.rr(-.09 * H, -.42 * H + bob, .18 * H, .07 * H, .02 * H); F.fill(F.shadeCol(d.top, .85)); }
        if (d.robe) { c.beginPath(); c.moveTo(-.1 * H, -.63 * H + bob); c.lineTo(.02 * H, -.4 * H + bob); c.lineTo(.12 * H, -.63 * H + bob); F.stroke(d.lapel || '#4a1520', .035 * H); F.box(-.17 * H, -.39 * H + bob, .34 * H, .035 * H, d.belt || '#4a1520', .01 * H); }
        if (d.collar) { F.poly([[-.06 * H, -.635 * H + bob], [0, -.57 * H + bob], [.06 * H, -.635 * H + bob]]); F.fill(d.collar); } };
      const sleeve = d.sleeve || d.top;
      const hA = arm(-shX, shY, ang[0], -1, H, sleeve, sleeve, d.skin);
      torso();
      const hB = arm(shX, shY, ang[1], 1, H, sleeve, sleeve, d.skin);
      P.handA = [x + (st.flip ? -hA[0] : hA[0]), y + hA[1]]; P.handB = [x + (st.flip ? -hB[0] : hB[0]), y + hB[1]];
      // head
      const hr = .165 * H, hx = 0, hy = -.8 * H + bob + (st.nod || 0) * .01 * H; c.save(); c.translate(hx, hy); c.rotate((st.tilt || 0) * Math.PI / 180);
      if (d.backHair) d.backHair(hr);
      [-1, 1].forEach(s => { F.ell(s * hr * .98, .05 * hr, hr * .16, hr * .22); F.fill(d.skin); F.stroke(OL, .006 * H); });
      F.ell(0, 0, hr, hr * 1.02); F.fill(d.skin); F.stroke(OL, .008 * H);
      F.ell(0, hr * .55, hr * .7, hr * .35); c.globalAlpha = .08; F.fill('#7a3020'); c.globalAlpha = 1;          // soft jaw shade
      [-1, 1].forEach(s => { F.ell(s * hr * .52, hr * .32, hr * .13, hr * .07); c.globalAlpha = .25; F.fill('#ff7a7a'); c.globalAlpha = 1; });   // cheeks
      // eyes
      const lk = st.look || [0, 0], bl = ((t * .6 + d.seed * .37) % 3.7) < .09 || st.closed, glint = st.glint || 0;
      [-1, 1].forEach(s => { const ex = s * hr * .36, ey = -hr * .05, rx = hr * .25, ry = hr * .31;
        if (bl) { c.beginPath(); c.moveTo(ex - rx, ey); c.quadraticCurveTo(ex, ey + ry * .5, ex + rx, ey); F.stroke(OL, .01 * H); return; }
        F.ell(ex, ey, rx, ry); F.fill('#fff'); F.stroke(OL, .007 * H);
        const pr = rx * (mood === 'shock' || mood === 'scared' ? .42 : .55), px = ex + lk[0] * rx * .4, py = ey + lk[1] * ry * .35;
        F.ell(px, py, pr, pr * 1.1); F.fill(d.eye); F.ell(px, py, pr * .55, pr * .6); F.fill('#111');
        F.ell(px - pr * .35, py - pr * .4, pr * .28, pr * .28); F.fill('#fff');
        if (glint > 0) { c.save(); c.globalAlpha = glint; F.ell(px, py, pr * 1.25, pr * 1.35); F.stroke('#5ff2ff', .008 * H); c.restore(); }
        // lids by mood
        const lid = mood === 'tired' || mood === 'smug' ? .45 : mood === 'focus' || mood === 'sly' ? .3 : 0;
        if (lid) { c.save(); F.ell(ex, ey, rx, ry); c.clip(); F.box(ex - rx - 2, ey - ry - 2, rx * 2 + 4, ry * 2 * lid + 2, d.skin); c.restore(); c.beginPath(); c.moveTo(ex - rx, ey - ry + ry * 2 * lid); c.lineTo(ex + rx, ey - ry + ry * 2 * lid); F.stroke(OL, .007 * H); } });
      // brows
      const bro = { calm: [0, 0], happy: [-4, 0], scared: [14, -5], shock: [0, -10], focus: [-10, 2], sly: [-14, 3], smug: [-8, 0], tired: [10, 0], sad: [16, -2] }[mood] || [0, 0];
      [-1, 1].forEach(s => { c.save(); c.translate(s * hr * .37, -hr * .46 + bro[1] * hr * .01); c.rotate(-s * bro[0] * Math.PI / 180 * (mood === 'sly' && s > 0 ? -.6 : 1)); F.rr(-hr * .19, -hr * .045, hr * .38, hr * .09, hr * .04); F.fill(d.brow || d.hair); c.restore(); });
      // nose + mouth
      c.beginPath(); c.moveTo(hr * .02, hr * .1); c.quadraticCurveTo(hr * .1, hr * .25, -hr * .03, hr * .27); F.stroke(F.shadeCol(d.skin.length === 7 ? d.skin : '#e6b08a', .7), .006 * H);
      const tk = st.talk || 0, my = hr * .5;
      if (d.mustache) { c.beginPath(); c.moveTo(-hr * .28, my - hr * .02); c.quadraticCurveTo(0, my - hr * .16, hr * .28, my - hr * .02); c.quadraticCurveTo(0, my - hr * .06, -hr * .28, my - hr * .02); F.fill(d.mustache); }
      if (tk > .05) { F.ell(0, my + hr * .02, hr * (.13 + .03 * tk), hr * (.04 + .11 * tk)); F.fill('#5a1f24'); F.stroke(OL, .006 * H); F.ell(0, my + hr * (.07 + .06 * tk), hr * .08, hr * .035 * tk); F.fill('#e06b72'); }
      else if (mood === 'shock' || mood === 'scared') { F.ell(0, my + hr * .03, hr * .07, hr * .09); F.fill('#5a1f24'); F.stroke(OL, .006 * H); }
      else { c.beginPath(); const sm = { happy: .14, smug: .06, sly: .06, calm: .05, focus: .0, tired: -.03, sad: -.08 }[mood] || .04;
        if (mood === 'smug' || mood === 'sly') { c.moveTo(-hr * .16, my + hr * .02); c.quadraticCurveTo(hr * .05, my + hr * .08, hr * .2, my - hr * .05); }
        else { c.moveTo(-hr * .17, my); c.quadraticCurveTo(0, my + sm * hr * 1.6, hr * .17, my); } F.stroke(OL, .009 * H); }
      if (d.hairFront) d.hairFront(hr, mood);
      if (d.glasses) { [-1, 1].forEach(s => { F.ell(s * hr * .36, -hr * .05, hr * .3, hr * .3); F.stroke(d.glasses, .008 * H); }); F.line(-hr * .07, -hr * .08, hr * .07, -hr * .08, d.glasses, .008 * H); }
      c.restore();
      // a hand that touches the head (rubbing it, a finger on the temple, hands over the face) is drawn again IN FRONT of the head
      [[hA, -1, ang[0], -shX], [hB, 1, ang[1], shX]].forEach(q => { if (Math.hypot(q[0][0] - hx, q[0][1] - hy) < hr * 1.3) arm(q[3], shY, q[2], q[1], H, sleeve, sleeve, d.skin); });
      if (st.hold) st.hold(P.handB, H);
      c.restore();
      return P; };
    return P;
  };

  /* ---------- HUD (panel space, drawn last) ---------- */
  F.pill = (x, y, label, value, o) => { o = o || {}; c.font = `800 ${o.size || 26}px Mont`; const lw = c.measureText(label).width, vw = value != null ? c.measureText(String(value)).width : 0;
    const w = lw + (value != null ? vw + 50 : 0) + 34, h = (o.size || 26) * 1.55, X = o.right ? x - w : x;
    c.save(); c.globalAlpha = o.alpha == null ? 1 : o.alpha; F.rr(X, y, w, h, h / 2); F.fill('rgba(14,20,36,.82)'); F.stroke(o.edge || 'rgba(255,255,255,.35)', 2);
    F.text(label, X + 17, y + h / 2 + 1, o.size || 26, o.lc || '#dfe7f5', { align: 'left' });
    if (value != null) { const pop = o.pop || 0; c.save(); c.translate(X + w - 17 - vw / 2, y + h / 2 + 1); c.scale(1 + pop * .35, 1 + pop * .35); if (value === '\u221E') F.inf(0, 0, (o.size || 26) * .55, o.vc || '#FFD21F'); else F.text(String(value), 0, 0, o.size || 26, o.vc || '#FFD21F', {}); c.restore(); }
    c.restore(); return h; };
  F.inf = (x, y, r, col) => { c.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, d = 1 + Math.sin(a) ** 2; c.lineTo(x + r * Math.cos(a) / d, y + r * Math.sin(a) * Math.cos(a) / d); } F.stroke(col, r * .28); };
  F.hud = (left, right, alpha) => { F.screen(); let y = 24; left.forEach(it => { y += F.pill(28, y, it[0], it[1], Object.assign({ alpha, size: 44 }, it[2] || {})) + 12; });
    y = 24; right.forEach(it => { y += F.pill(PW - 28, y, it[0], it[1], Object.assign({ right: true, size: 34, alpha }, it[2] || {})) + 10; }); };

  /* ---------- infinite IQ mode (the kid's special ability) ----------
     F.iqMode(k, { face, mood, look, targets, links, side, tag }) draws what infinite IQ sees over a finished set: call it AFTER the set and
     characters and BEFORE the HUD. k = 0..1 (ramp it from the word where he switches it on).
     face: the kid's F.char -> round corner inset with glowing eyes (leave out when his face is already big in the shot; give him glint: 1)
     targets: [{ x, y, w, h, label, k, dx, dy, col }] boxes around clues in SET coordinates (the camera is applied; screen: true = panel
     pixels); label = 1-3 words; k = its own 0..1; dx/dy move the label.   links: [[i, j, k]] thought lines between targets i and j. */
  F.toScreen = (x, y) => { const [cx, cy, z] = F.view; return [PW / 2 + (x - cx) * z, PH / 2 + (y - cy) * z]; };
  F.iqMode = (k, o) => { k = cl(k, 0, 1); if (k <= 0) return; o = o || {}; const t = E.t, CY = '#5ff2ff', V = F.view.slice(), z = V[2]; c.save(); F.screen();
    c.fillStyle = `rgba(4,26,48,${.24 * k})`; c.fillRect(0, 0, PW, PH);
    c.globalAlpha = .1 * k; for (let x = 0; x <= PW; x += 96) F.line(x, 0, x, PH, CY, 2); for (let y = 12; y <= PH; y += 96) F.line(0, y, PW, y, CY, 2);
    c.globalAlpha = k; c.fillStyle = F.rg(PW / 2, PH / 2, PH * .55, PH * 1.08, [[0, 'rgba(95,242,255,0)'], [1, 'rgba(95,242,255,.5)']]); c.fillRect(0, 0, PW, PH);
    { const sx = ((t * .45) % 1.2 - .1) * PW; c.fillStyle = F.lg(sx - 150, 0, sx, 0, [[0, 'rgba(95,242,255,0)'], [1, 'rgba(95,242,255,.35)']]); c.fillRect(sx - 150, 0, 150, PH); F.line(sx, 0, sx, PH, 'rgba(190,250,255,.8)', 4); }
    const T = (o.targets || []).map(q => { const p = q.screen ? [q.x, q.y] : F.toScreen(q.x, q.y), m = q.screen ? 1 : z; return { q, x: p[0], y: p[1], w: q.w * m, h: q.h * m, k: cl(q.k == null ? k : q.k, 0, 1) * k }; });
    (o.links || []).forEach(l => { const a = T[l[0]], b = T[l[1]], u = cl(l[2] == null ? 1 : l[2], 0, 1) * Math.min(a.k, b.k); if (u <= 0) return; c.globalAlpha = 1; c.save(); c.setLineDash([22, 14]); c.lineDashOffset = -t * 90; F.line(a.x, a.y, lp(a.x, b.x, u), lp(a.y, b.y, u), '#ffd21f', 7); c.restore(); });
    T.forEach(r => { if (r.k <= 0) return; const e = F.back(r.k), w = r.w * lp(1.7, 1, e) / 2, h = r.h * lp(1.7, 1, e) / 2, L = Math.min(w, h) * .5, col = r.q.col || CY; c.globalAlpha = cl(r.k * 2, 0, 1);
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(g => { const X = r.x + g[0] * w, Y = r.y + g[1] * h; c.beginPath(); c.moveTo(X - g[0] * L, Y); c.lineTo(X, Y); c.lineTo(X, Y - g[1] * L); F.stroke('rgba(6,16,30,.8)', 14); F.stroke(col, 8); });
      if (r.q.label) { c.font = '900 40px Mont'; const tw = c.measureText(r.q.label).width + 40, X = cl(r.x + (r.q.dx || 0), tw / 2 + 24, PW - tw / 2 - 24), Y = cl(r.y - h - 48 + (r.q.dy || 0), 300, PH - F.CAP - 40); F.box(X - tw / 2, Y - 34, tw, 68, 'rgba(6,16,30,.92)', 14); F.rr(X - tw / 2, Y - 34, tw, 68, 14); F.stroke(col, 4); F.text(r.q.label, X, Y + 2, 40, '#ffffff', { weight: 900 }); } });
    if (o.face) { const R = 150, X = o.side === 'right' ? PW - 190 : 190, Y = PH - 300 + (1 - F.back(k)) * 500; c.globalAlpha = 1; F.ell(X, Y, R + 12, R + 12); F.fill('#06101e'); c.save(); F.ell(X, Y, R, R); c.clip(); c.fillStyle = F.rg(X, Y, 20, R, [[0, '#2f7f9a'], [1, '#0c2a44']]); c.fillRect(X - R, Y - R, R * 2, R * 2);
      o.face.draw({ x: X, y: Y + 520, s: 640, mood: o.mood || 'focus', look: o.look || [.5, -.2], glint: 1, talk: 0 }); c.restore(); F.screen(); F.ell(X, Y, R, R); F.stroke(CY, 9); c.globalAlpha = .5 + .5 * Math.sin(t * 6); F.ell(X, Y, R + 14, R + 14); F.stroke(CY, 4); }
    c.globalAlpha = k; const tg = o.tag || 'INFINITE IQ: ON'; c.font = '900 40px Mont'; const gw = c.measureText(tg).width + 48; F.box(PW / 2 - gw / 2, 30, gw, 70, CY, 35); F.text(tg, PW / 2, 67, 40, '#06101e', { weight: 900 });
    c.restore(); F.view = V; };

  /* ---------- cinematic tools (post effects on the panel drawn so far; call them BEFORE the HUD) ----------
     F.blurAll(px, dim)      blur everything drawn so far (then draw the subject on top, sharp = shallow focus)
     F.roll(deg, zoom)       tilt the whole frame (dutch angle)          F.whip(k, dir)  whip-pan smear, k 1 -> 0 at the start of a shot
     F.grade(name, k)        'memory' (gray), 'warm', 'cold', 'danger', 'night'       F.flash(k, col)
     F.blueprint(k)          the world turns into glowing blueprint lines: what infinite IQ sees through walls
     F.odds(x, y, paths, k)  possible futures: glowing lines from a point, each with its chance; { x, y, pct, main }
     F.speedLines(k, x, y)   lines rushing out from a point               F.eyes(o)  extreme close-up of the eyes, the clue reflected in them
     F.mind(k, o)            inside his head: thoughts firing between nodes; o.words lights up clue words                                */
  const T1 = document.createElement('canvas'), T2 = document.createElement('canvas'); [T1, T2].forEach(q => { q.width = PW; q.height = PH; });
  const grab = (tc) => { const g = tc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none'; g.clearRect(0, 0, PW, PH); g.drawImage(cv, 0, 0); return g; };
  const post = (fn) => { const V = F.view.slice(); c.save(); F.screen(); fn(); c.restore(); F.view = V; };
  F.blurAll = (px, dim) => post(() => { grab(T1); c.filter = `blur(${px}px) brightness(${1 - (dim || 0)})`; c.drawImage(T1, -px * 2, -px * 2, PW + px * 4, PH + px * 4); c.filter = 'none'; });
  F.roll = (deg, zoom) => post(() => { grab(T1); const a = deg * Math.PI / 180, z = zoom || (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)) * PW / PH); c.translate(PW / 2, PH / 2); c.rotate(a); c.scale(z, z); c.drawImage(T1, -PW / 2, -PH / 2); });
  F.whip = (k, dir) => { if (k <= .01) return; post(() => { grab(T1); const n = 14, len = 760 * k; for (let i = 0; i < n; i++) { c.globalAlpha = 1 / (i + 1); const dx = (i / (n - 1) - .5) * len + (dir || 1) * len * .4; c.drawImage(T1, dx, 0); if (dx > 0) c.drawImage(T1, dx - PW, 0); else c.drawImage(T1, dx + PW, 0); } }); };
  F.flash = (k, col) => { if (k > 0) post(() => { c.globalAlpha = cl(k, 0, 1); c.fillStyle = col || '#fff'; c.fillRect(0, 0, PW, PH); }); };
  F.grade = (name, k) => { k = k == null ? 1 : k; const G = { memory: ['saturate(.12) contrast(1.05) brightness(1.12)', 'rgba(230,220,200,.12)'], warm: ['saturate(1.15) brightness(1.05)', 'rgba(255,170,80,.2)'], cold: ['saturate(.8)', 'rgba(60,120,255,.22)'], danger: ['saturate(1.2) contrast(1.1)', 'rgba(255,40,30,.24)'], night: ['saturate(.7) brightness(.62)', 'rgba(40,60,170,.28)'] }[name]; if (!G) return;
    post(() => { grab(T1); c.globalAlpha = k; c.filter = G[0]; c.drawImage(T1, 0, 0); c.filter = 'none'; c.fillStyle = G[1]; c.fillRect(0, 0, PW, PH); }); };
  F.blueprint = (k) => { if (k <= 0) return; post(() => { grab(T1); const g = T2.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'grayscale(1)'; g.drawImage(T1, 0, 0); g.globalCompositeOperation = 'difference'; g.drawImage(T1, 3, 3); g.filter = 'none';
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#8fe9ff'; g.fillRect(0, 0, PW, PH); g.globalCompositeOperation = 'source-over';
      c.globalAlpha = k; c.fillStyle = '#071a3a'; c.fillRect(0, 0, PW, PH); c.globalAlpha = k * .16; for (let x = 0; x < PW; x += 80) F.line(x, 0, x, PH, '#5ff2ff', 2); for (let y = 0; y < PH; y += 80) F.line(0, y, PW, y, '#5ff2ff', 2);
      c.globalAlpha = k; c.globalCompositeOperation = 'lighter'; c.filter = 'brightness(3.4) contrast(1.15)'; c.drawImage(T2, 0, 0); c.filter = 'blur(7px) brightness(3)'; c.globalAlpha = k * .7; c.drawImage(T2, 0, 0); }); };
  F.odds = (x, y, paths, k) => post(() => { const t = E.t; c.fillStyle = `rgba(6,10,34,${.45 * cl(k * 2, 0, 1)})`; c.fillRect(0, 0, PW, PH);
    paths.forEach((p, i) => { const u = F.ease(cl(k * 1.5 - i * .1, 0, 1)); if (u <= 0) return; const ex = lp(x, p.x, u), ey = lp(y, p.y, u); c.globalAlpha = p.main ? 1 : .75; c.globalCompositeOperation = 'lighter'; [[p.main ? 46 : 20, .18], [p.main ? 22 : 9, .5], [p.main ? 9 : 4, 1]].forEach(q => { c.globalAlpha = q[1]; F.line(x, y, ex, ey, p.main ? '#7ff6ff' : '#4aa8d8', q[0]); });
      const d = (t * 1.3 + i * .3) % 1; c.globalAlpha = 1; F.ell(lp(x, ex, d), lp(y, ey, d), p.main ? 14 : 7, p.main ? 14 : 7); F.fill('#fff'); c.globalCompositeOperation = 'source-over';
      if (u > .8) { const n = Math.round(p.pct * cl((u - .8) * 5, 0, 1)); F.text(n + '%', lp(x, p.x, .72) + (p.dx || 0), lp(y, p.y, .72) + (p.dy == null ? -50 : p.dy), p.main ? 110 : 62, p.main ? '#ffffff' : '#b9e6f5', { weight: 900, stroke: '#06101e', sw: p.main ? 20 : 12 }); if (p.label) F.text(p.label, lp(x, p.x, .72) + (p.dx || 0), lp(y, p.y, .72) + (p.dy == null ? -50 : p.dy) + (p.main ? 78 : 50), p.main ? 46 : 36, '#ffd21f', { weight: 900, stroke: '#06101e', sw: 10 }); } }); });
  F.speedLines = (k, x, y, col) => { if (k <= 0) return; post(() => { x = x == null ? PW / 2 : x; y = y == null ? PH / 2 : y; c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2 + F.rnd(i) * .1, d = (F.rnd(i + 5) + E.t * 1.7) % 1, r0 = 260 + d * 1000, r1 = r0 + 160 + d * 380; c.globalAlpha = k * d * .9; F.line(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, col || '#8fe9ff', 3 + d * 8); } }); };
  /* o: { skin, eye, brow, k (glow 0..1), look [x, y], squint 0..1, reflect: fn(r) draws the clue, centred at 0,0 inside a circle of radius r } */
  F.eyes = (o) => post(() => { o = o || {}; const t = E.t, k = o.k == null ? 1 : o.k, lk = o.look || [0, 0], sq = o.squint == null ? .25 : o.squint; c.fillStyle = o.skin || '#e8b08a'; c.fillRect(0, 0, PW, PH); c.fillStyle = F.lg(0, 0, 0, PH, [[0, 'rgba(20,10,40,.35)'], [.45, 'rgba(0,0,0,0)'], [1, 'rgba(120,40,30,.28)']]); c.fillRect(0, 0, PW, PH);
    const z = 1 + .03 * Math.sin(t * .9); c.translate(PW / 2, 500); c.scale(z, z); [-1, 1].forEach(s => { const X = s * 470, RX = 340, RY = 350; c.save(); c.translate(X, 0); F.ell(0, 0, RX, RY); F.fill('#fff'); c.save(); F.ell(0, 0, RX, RY); c.clip(); const px = lk[0] * 90, py = lk[1] * 90, R = 232;
        F.ell(px, py, R, R); F.fill(o.eye || '#3b2a1a'); c.save(); F.ell(px, py, R, R); c.clip(); c.translate(px, py); c.globalAlpha = k * .9; for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + t * .15, r0 = 95 + F.rnd(i) * 30, r1 = R * (.8 + .2 * F.rnd(i + 3)); F.line(Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1, i % 3 ? '#1c7fa0' : '#5ff2ff', 5); } c.globalAlpha = 1; F.ell(0, 0, R * .74, R * .74); F.fill('#081522'); if (o.reflect) { c.save(); F.ell(0, 0, R * .72, R * .72); c.clip(); c.globalAlpha = k; o.reflect(R * .72); c.restore(); } c.restore();
        F.ell(px, py, R, R); c.globalAlpha = k; F.stroke('#5ff2ff', 16); c.globalAlpha = k * .4; F.ell(px, py, R + 16, R + 16); F.stroke('#5ff2ff', 18); c.globalAlpha = 1; F.ell(px - 95, py - 110, 42, 52); F.fill('rgba(255,255,255,.92)'); c.fillStyle = o.skin || '#e8b08a'; c.fillRect(-RX - 10, -RY - 10, RX * 2 + 20, RY * 2 * sq + 10); c.restore();
        F.ell(0, 0, RX, RY); F.stroke(OL, 18); F.line(-Math.sqrt(1 - (1 - 2 * sq) ** 2) * RX, -RY + RY * 2 * sq, Math.sqrt(1 - (1 - 2 * sq) ** 2) * RX, -RY + RY * 2 * sq, OL, 22); c.rotate(s * (o.browTilt == null ? .1 : o.browTilt)); F.rr(-250, -RY - 96, 500, 84, 42); F.fill(o.brow || '#3b2617'); c.restore(); }); });
  F.mind = (k, o) => post(() => { o = o || {}; const t = E.t; c.fillStyle = F.rg(PW / 2, 480, 60, 1150, [[0, '#123a6a'], [.55, '#0a1838'], [1, '#04060f']]); c.fillRect(0, 0, PW, PH); const N = 90, P = []; for (let i = 0; i < N; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / N); P.push([PW / 2 + Math.cos(a) * r * 760 + Math.sin(t * .7 + i) * 12, 480 + Math.sin(a) * r * 390 + Math.cos(t * .6 + i * 2) * 12]); }
    c.globalCompositeOperation = 'lighter'; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d > 165) continue; const f = Math.max(0, Math.sin(t * 5 + i * 1.7 + j * .9)) ** 6; c.globalAlpha = k * (.16 + .8 * f); F.line(P[i][0], P[i][1], P[j][0], P[j][1], f > .4 ? '#aef9ff' : '#2f8fc0', 2 + 5 * f); }
    P.forEach((p, i) => { c.globalAlpha = k * (.5 + .5 * Math.sin(t * 3 + i)); F.ell(p[0], p[1], 6, 6); F.fill('#d8fdff'); }); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    const wd = o.words || []; const W = wd.map(w => [w.x, w.y, cl(w.k == null ? 1 : w.k, 0, 1), w.text]); for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i], u = Math.min(a[2], b[2]); if (u > 0) { F.glow(b[0], b[1], 260, 'rgba(95,242,255,.7)', u); F.line(a[0], a[1], lp(a[0], b[0], u), lp(a[1], b[1], u), '#ffd21f', 9); } }
    W.forEach(w => { if (w[2] <= 0) return; c.save(); c.translate(w[0], w[1]); const q = F.back(w[2]); c.scale(q, q); c.font = '900 62px Mont'; const tw = c.measureText(w[3]).width + 60; F.box(-tw / 2, -54, tw, 108, '#06101e', 24); F.rr(-tw / 2, -54, tw, 108, 24); F.stroke('#5ff2ff', 6); F.text(w[3], 0, 3, 62, '#ffffff', { weight: 900 }); c.restore(); }); });

  /* ---------- cards ---------- */
  F.polaroid = (x, y, w, h, rot, drawFn, caption, k) => { if (k <= 0) return; k = cl(k, 0, 1); c.save(); c.translate(x, y); c.rotate(rot * Math.PI / 180); const sc = F.back(k, 1.2); c.scale(sc, sc); c.globalAlpha = cl(k * 3, 0, 1);
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 30; c.shadowOffsetY = 12; F.box(-w / 2 - 22, -h / 2 - 22, w + 44, h + 110, '#f6f3ea', 6); c.shadowColor = 'transparent';
    c.save(); F.rr(-w / 2, -h / 2, w, h, 2); c.clip(); c.translate(-w / 2, -h / 2); drawFn(w, h); c.restore();
    if (caption) F.text(caption, 0, h / 2 + 50, 46, caption.color || '#c0392b', { weight: 900 }); c.restore(); };
  F.card = (x, y, w, title, lines, k, o) => { if (k <= 0) return; o = o || {}; k = cl(k, 0, 1); c.save(); c.translate(x, y); const sc = F.back(k, 1.2); c.scale(sc, sc); c.globalAlpha = cl(k * 3, 0, 1);
    const lh = 72, h = 130 + lines.length * lh; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; F.box(-w / 2, -h / 2, w, h, o.bg || 'rgba(16,22,40,.94)', 22); c.shadowColor = 'transparent';
    F.rr(-w / 2, -h / 2, w, h, 22); F.stroke(o.edge || '#FFD21F', 4); F.text(title, 0, -h / 2 + 64, 60, o.tc || '#FFD21F', { weight: 900 });
    lines.forEach((l, i) => { const show = cl((k - .3 - i * .12) * 4, 0, 1); c.globalAlpha = show; F.text(l, 0, -h / 2 + 148 + i * lh, 48, '#f2f4fa', { weight: 800 }); }); c.restore(); };
  F.sfx = (str, x, y, age, col, rot) => { if (age < 0 || age > .9) return; const k = F.back(cl(age / .15, 0, 1), 2), a = 1 - ss(.6, .9, age); c.save(); c.translate(x, y - age * 30); c.rotate((rot || -8) * Math.PI / 180); c.scale(k, k); c.globalAlpha = a;
    F.text(str, 0, 0, 74, col || '#FFD21F', { weight: 900, stroke: '#1c1a22', sw: 14 }); c.restore(); };

  /* ---------- compose the vertical frame ---------- */
  const Y0 = 656, PHD = 608; const small = document.createElement('canvas'); small.width = 192; small.height = 108; const sctx = small.getContext('2d');   // panel position in the 1080x1920 frame
  F.Y0 = Y0;
  function wrapTitle(g2, s, maxW) { const ws = s.split(' '), lines = []; let cur = ''; ws.forEach(w => { const tryS = cur ? cur + ' ' + w : w; if (g2.measureText(tryS).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tryS; }); if (cur) lines.push(cur); return lines; }
  function caption(g2, t, L) {   // L (landscape): {cx, y, size, tag, lw} in the 1920x1080 frame; default = inside the vertical frame's panel
    const B = TL.beats; let cur = null;
    for (let bi = 0; bi < B.length; bi++) { const b = B[bi], ws = b.words || []; for (let i = 0; i < ws.length; i++) if (t >= ws[i][1] - .03) cur = { bi, i }; else break; if (t < b.t1) break; }
    if (!cur) return; const b = B[cur.bi], ws = b.words, spk = b.spk || [];
    if (t > ws[cur.i][2] + .6) return;
    // chunk: up to 5 words / 30 chars, never across a speaker change or a sentence end
    const chunks = []; let ch = [];
    for (let i = 0; i < ws.length; i++) { const who = spk[i] || 'N', len = ch.map(j => ws[j][0]).join(' ').length + ws[i][0].length;
      if (ch.length && (who !== (spk[ch[0]] || 'N') || ch.length >= 5 || len > 30)) { chunks.push(ch); ch = []; }
      ch.push(i); if (b.ends && b.ends[i]) { chunks.push(ch); ch = []; } }
    if (ch.length) chunks.push(ch);
    const chunk = chunks.find(k => k.includes(cur.i)); if (!chunk) return;
    const who = spk[chunk[0]] || 'N', cast = (TL.cast || {})[who];
    const size = L ? L.size : 46, y = L ? L.y : Y0 + PHD - 64, CX = L ? L.cx : 540; g2.save(); g2.font = `800 ${size}px Mont`; g2.textBaseline = 'middle'; g2.textAlign = 'left';
    const words = chunk.map(j => ws[j][0]), widths = words.map(w => g2.measureText(w).width), sp = size * .3, total = widths.reduce((a, q) => a + q, 0) + sp * (words.length - 1);
    let x = CX - total / 2;
    words.forEach((w, k) => { const j = chunk[k], active = t >= ws[j][1] - .02; g2.lineJoin = 'round'; g2.lineWidth = L ? L.lw : 9; g2.strokeStyle = '#000'; g2.strokeText(w, x, y);
      g2.fillStyle = active && t <= ws[j][2] + .08 ? '#FFD21F' : '#ffffff'; g2.fillText(w, x, y); x += widths[k] + sp; });
    if (cast && who !== 'N') { const ts = L ? L.tag : 22, th = L ? Math.round(ts * 1.55) : 34, pad = L ? Math.round(ts * .72) : 16; g2.font = `900 ${ts}px Mont`; const nw = g2.measureText(cast.name).width; const px = CX - nw / 2 - pad, py = L ? y - size * .55 - th - 10 : y - 52; g2.fillStyle = cast.color || '#FFD21F'; g2.beginPath();
      g2.roundRect ? g2.roundRect(px, py, nw + pad * 2, th, th / 2) : g2.rect(px, py, nw + pad * 2, th); g2.fill(); g2.fillStyle = '#16121a'; g2.textAlign = 'center'; g2.fillText(cast.name, CX, py + (L ? th / 2 + 1 : 18)); }
    g2.restore();
  }
  /* landscape (spec "landscape": true): the panel IS the 1920x1080 frame. Captions at the bottom with the speaker tag, the title as a
     small top-left badge (under the HUD's left column) for the first 4 s and the last 6 s, no "Part N". Keep characters and cards
     out of the bottom ~190 px (caption band) and the top corners (HUD). */
  F.CAP = 190;
  function composeLand(sh, t, oc, g2) {
    g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.shadowBlur = 0; g2.filter = 'none'; g2.fillStyle = '#000'; g2.fillRect(0, 0, 1920, 1080);
    const pz = 1 + .025 * Math.exp(-sh.s * 10); g2.drawImage(cv, 960 - 960 * pz, 540 - 540 * pz, 1920 * pz, 1080 * pz);
    // soft dark band behind the captions so they read on any set
    { const gr = g2.createLinearGradient(0, 1080 - 230, 0, 1080); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.45)'); g2.fillStyle = gr; g2.fillRect(0, 1080 - 230, 1920, 230); }
    caption(g2, t, { cx: 960, y: 1080 - 78, size: 64, tag: 28, lw: 12 });
    if (TL.title) { const a = Math.max(1 - ss(3.4, 4, t), ss(TL.T - 6, TL.T - 5.4, t)); if (a > 0) {
      g2.save(); g2.globalAlpha = a; g2.font = '800 30px Mont'; const tw = g2.measureText(TL.title).width, x0 = 28, y0 = 214, h = 56;
      g2.shadowColor = 'rgba(0,0,0,.35)'; g2.shadowBlur = 16; g2.shadowOffsetY = 4; g2.fillStyle = '#fff'; g2.beginPath(); g2.roundRect(x0, y0, tw + 44, h, 16); g2.fill(); g2.shadowColor = 'transparent';
      g2.fillStyle = '#121212'; g2.textAlign = 'left'; g2.textBaseline = 'middle'; g2.fillText(TL.title, x0 + 22, y0 + h / 2 + 1); g2.restore(); } }
    const end = cl((t - (TL.T - .4)) / .4, 0, 1), st = cl(1 - t / .25, 0, 1); if (end || st) { g2.fillStyle = `rgba(0,0,0,${Math.max(end, st)})`; g2.fillRect(0, 0, 1920, 1080); }
    return oc;
  }
  F.compose = function (sh, t, oc, g2) {
    if (TL.landscape) return composeLand(sh, t, oc, g2);
    g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.shadowBlur = 0; g2.fillStyle = '#000'; g2.fillRect(0, 0, 1080, 1920);
    // blurred background: the panel, zoomed to cover the frame
    sctx.drawImage(cv, 0, 0, 192, 108); const bw = 1920 * 1920 / 1080;   // blur a small copy (fast), then scale it up to cover the frame
    g2.save(); g2.filter = 'blur(10px) brightness(.62) saturate(1.1)'; g2.drawImage(small, 0, 0, 192, 108, 540 - bw / 2 - 60, -60, bw + 120, 2040); g2.restore();
    // panel (cut punch-in: a tiny zoom settle at every new shot)
    const pz = 1 + .025 * Math.exp(-sh.s * 10); g2.save(); g2.beginPath(); g2.rect(0, Y0, 1080, PHD); g2.clip();
    g2.drawImage(cv, 540 - 540 * pz, Y0 + PHD / 2 - PHD / 2 * pz, 1080 * pz, PHD * pz); g2.restore();
    g2.fillStyle = 'rgba(0,0,0,.35)'; g2.fillRect(0, Y0 - 2, 1080, 2); g2.fillRect(0, Y0 + PHD, 1080, 2);
    caption(g2, t);
    // title card
    if (TL.title) { g2.save(); g2.font = '800 54px Mont'; const lines = wrapTitle(g2, TL.title, 820), h = 64 * lines.length + 60, y0 = 400 - h / 2;
      g2.shadowColor = 'rgba(0,0,0,.35)'; g2.shadowBlur = 28; g2.shadowOffsetY = 8; g2.fillStyle = '#fff'; g2.beginPath(); g2.roundRect(80, y0, 920, h, 30); g2.fill(); g2.shadowColor = 'transparent';
      g2.fillStyle = '#121212'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; lines.forEach((l, i) => g2.fillText(l, 540, y0 + 30 + 32 + i * 64)); g2.restore(); }
    // part label
    if (TL.part) { g2.save(); g2.font = '900 128px Mont'; { const pw = g2.measureText(TL.part).width; if (pw > 900) g2.font = `900 ${Math.floor(128 * 900 / pw)}px Mont`; } g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round'; g2.lineWidth = 20; g2.strokeStyle = '#0b0b0b'; g2.strokeText(TL.part, 540, 1545);
      g2.fillStyle = '#4CF05A'; g2.fillText(TL.part, 540, 1545); g2.restore(); }
    // fade in / out
    const end = cl((t - (TL.T - .4)) / .4, 0, 1), st = cl(1 - t / .25, 0, 1); if (end || st) { g2.fillStyle = `rgba(0,0,0,${Math.max(end, st)})`; g2.fillRect(0, 0, 1080, 1920); }
    return oc;
  };
})();
