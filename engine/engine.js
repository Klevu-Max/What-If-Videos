/* What If engine v2: offline, frame-exact renderer for 1080x1920 escalation shorts.
   The page never plays in real time. render.py sets window.TL (timeline from the narration),
   then calls frame(t) for every frame and reads the composited JPEG.

   A scene file defines SCENE = { setup(E), beats: [[shot, shot], ...] } with one entry per
   timeline beat. Each beat's time is split evenly between its shots (a cut every 1-2 s).
   shot(E, u, s) gets u = 0..1 progress through the shot and s = seconds since the shot started;
   it positions the camera and animates objects, and may return {label, labelSub} to show a big
   counter under the stamp.                                                                    */
const LAND = !!(window.TL && TL.landscape);   // spec "landscape": true -> 1920x1080 frames (iq full videos); default vertical 1080x1920
const W = LAND ? 1920 : 1080, H = LAND ? 1080 : 1920;
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(R.domElement);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(50, W / H, 0.1, 40000);
scene.add(cam);

const composer = new THREE.EffectComposer(R);
composer.addPass(new THREE.RenderPass(scene, cam));
const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.38, 0.45, 0.9);
composer.addPass(bloom);
const grade = new THREE.ShaderPass({
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.42 }, uSat: { value: 1.12 },
    uCon: { value: 1.08 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uGrain: { value: 0.03 },
    uAb: { value: 0.0012 }, uFade: { value: 0 }, uFlash: { value: 0 }
  },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uTime,uVig,uSat,uCon,uGrain,uAb,uFade,uFlash;uniform vec3 uTint;varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec2 d=vUv-.5;float r2=dot(d,d);
      vec3 c=vec3(texture2D(tDiffuse,vUv-d*uAb*8.).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+d*uAb*8.).b);
      c*=uTint;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,uSat);c=(c-.5)*uCon+.5;
      c*=1.-uVig*smoothstep(.08,.55,r2*1.6);c+=(h(vUv*vec2(${W}.,${H}.)+uTime*61.)-.5)*uGrain;
      c=mix(c,vec3(1.),uFlash);c*=1.-uFade;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`
});
composer.addPass(grade);

const oc = document.createElement('canvas'); oc.width = W; oc.height = H;
const g2 = oc.getContext('2d');

/* ---------- helpers given to scenes ---------- */
let _seed = 1234567;
const E = {
  THREE, scene, cam, R, bloom, grade, W, H,
  rnd() { _seed = (_seed * 16807) % 2147483647; return (_seed - 1) / 2147483646; },
  R2(a, b) { return a + E.rnd() * (b - a); },
  pick(a) { return a[Math.floor(E.rnd() * a.length)]; },
  cl: (v, a, b) => Math.min(Math.max(v, a), b),
  lp: (a, b, u) => a + (b - a) * u,
  ss(a, b, x) { const u = E.cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); },
  ease: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
  easeOut: u => 1 - Math.pow(1 - u, 3),
  /* natural-motion helpers (all pure functions of time, so frames render independently):
     E.easeOutBack(u, k)  ease out with a small overshoot (parts snapping into place)
     E.spring(t, f, z)    0 -> 1 step response of a damped spring started at t = 0 (f = Hz, z = damping 0..1): overshoot and settle
     E.wobble(t, amp, f, decay)  a decaying vibration after an impact (thing hits, then rings down)
     E.anticip(u, k)      goes slightly backwards before moving forward (wind-up before a jump, swing or launch)
     E.fallY(t, h0, e, g) height of an object dropped from h0 at t = 0 with real gravity and bounces (restitution e)
     E.smooth(u)          smootherstep (zero velocity and acceleration at both ends) for camera moves */
  easeOutBack: (u, k) => { k = k == null ? 1.4 : k; u = Math.min(Math.max(u, 0), 1) - 1; return 1 + (k + 1) * u * u * u + k * u * u; },
  spring(t, f, z) { if (t <= 0) return 0; f = f || 2.2; z = z == null ? .45 : z; const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t)); },
  wobble(t, amp, f, decay) { return t <= 0 ? 0 : amp * Math.exp(-t * (decay || 5)) * Math.sin(t * (f || 9) * 2 * Math.PI); },
  anticip(u, k) { k = k == null ? .12 : k; u = Math.min(Math.max(u, 0), 1); return u < .25 ? -k * Math.sin(u / .25 * Math.PI / 2) : -k + (1 + k) * (1 - Math.pow(1 - (u - .25) / .75, 3)); },
  fallY(t, h0, e, g) { g = g || 9.81; e = e == null ? .35 : e; if (t <= 0) return h0; let v = Math.sqrt(2 * g * h0), T0 = v / g, tt = t;
    if (tt < T0) return h0 - .5 * g * tt * tt; tt -= T0; v *= e; for (let i = 0; i < 6 && v > .05; i++) { const T1 = 2 * v / g; if (tt < T1) return v * tt - .5 * g * tt * tt; tt -= T1; v *= e; } return 0; },
  smooth: u => { u = Math.min(Math.max(u, 0), 1); return u * u * u * (u * (u * 6 - 15) + 10); },
  groups: {},
  group(name) { const g = new THREE.Group(); g.visible = false; scene.add(g); E.groups[name] = g; return g; },
  only(...names) { for (const k in E.groups) E.groups[k].visible = names.includes(k); },
  look(px, py, pz, tx, ty, tz, fov) { cam.position.set(px, py, pz); cam.lookAt(tx, ty, tz); if (fov) { cam.fov = fov; } },
  lerp3(a, b, u) { return [E.lp(a[0], b[0], u), E.lp(a[1], b[1], u), E.lp(a[2], b[2], u)]; },
  move(a, b, ta, tb, u, fov) { const p = E.lerp3(a, b, u), q = E.lerp3(ta, tb, u); E.look(p[0], p[1], p[2], q[0], q[1], q[2], fov); },
  std(color, o) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .55, metalness: .05 }, o || {})); },
  canvasTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; },
  fbm3(x, y, z, oct, lac, gain) { let a = 1, f = 1, s = 0, n = 0; for (let i = 0; i < (oct || 5); i++) { s += a * E.noise.noise3d(x * f, y * f, z * f); n += a; a *= (gain || .5); f *= (lac || 2); } return s / n; },
  mesh(geo, mat, parent, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = m.receiveShadow = true; (parent || scene).add(m); return m; },
  shake: 0, tint: [1, 1, 1], fade: 0,
};

E.noise = new THREE.SimplexNoise({ random: () => E.rnd() });

/* ---------- caption + stamp overlay ---------- */
function rr(x, y, w, h, r) { g2.beginPath(); g2.moveTo(x + r, y); g2.arcTo(x + w, y, x + w, y + h, r); g2.arcTo(x + w, y + h, x, y + h, r); g2.arcTo(x, y + h, x, y, r); g2.arcTo(x, y, x + w, y, r); g2.closePath(); }
function outlined(text, x, y, fill, stroke, lw) { g2.lineJoin = 'round'; g2.lineWidth = lw; g2.strokeStyle = stroke; g2.strokeText(text, x, y); g2.fillStyle = fill; g2.fillText(text, x, y); }
function groupsOf(words) { // 1-3 words per caption chunk, ~18 characters max
  const out = []; let cur = [];
  for (const w of words) { const len = cur.map(c => c[0]).join(' ').length + w[0].length; if (cur.length && (cur.length >= 3 || len > 18)) { out.push(cur); cur = []; } cur.push(w); }
  if (cur.length) out.push(cur); return out;
}
/* ---------- build style: one big word at a time, colored term labels, follow pop-up ---------- */
const LCOL = { gold: ['#FFC21A', '#1a1200'], red: ['#E5322D', '#fff'], green: ['#22B14C', '#fff'], blue: ['#2F7BFF', '#fff'] };
const norm = w => String(w).toLowerCase().replace(/[^a-z0-9]/g, '');
function drawWord(beat, t) {
  const ws = beat.words || []; let wi = -1;
  for (let i = 0; i < ws.length; i++) if (t >= ws[i][1] - 0.03) wi = i;
  if (wi < 0 || t > ws[wi][2] + 0.35) return;
  const w = ws[wi][0].toUpperCase(), pop = E.cl((t - ws[wi][1] + .03) / .1, 0, 1), sc = .7 + .3 * E.easeOut(pop) + .06 * Math.sin(pop * Math.PI);
  g2.save(); g2.translate(W / 2, H * .63); g2.scale(sc, sc);
  let fs = 132; g2.font = `900 ${fs}px Mont`; const tw = g2.measureText(w).width; if (tw > W * .86) { fs = Math.floor(fs * W * .86 / tw); g2.font = `900 ${fs}px Mont`; }
  g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.shadowColor = 'rgba(0,0,0,.5)'; g2.shadowBlur = 20;
  outlined(w, 0, 0, '#fff', '#000', 20); g2.restore();
}
function drawLabels(beat, t) {
  const L = beat.labels; if (!L) return;
  let cur = null, st = 0;
  for (const l of L) {
    const w = (beat.words || []).find(x => norm(x[0]) === norm(l.word));
    const at = w ? w[1] : beat.t0 + (l.at || 0);
    if (t >= at - .02) { cur = l; st = at; }
  }
  if (!cur) return;
  const age = t - st, k = E.cl(age / .22, 0, 1), sc = k < 1 ? E.easeOut(k) * (1 + .18 * Math.sin(k * Math.PI)) : 1;
  const [bg, fg] = LCOL[cur.color] || LCOL.gold;
  g2.save(); g2.translate(W / 2, H * .2); g2.rotate((cur.color === 'red' ? -.035 : .025) * (1 - .3 * k)); g2.scale(sc, sc);
  let fs = 92; g2.font = `900 ${fs}px Mont`; let tw = g2.measureText(cur.text).width; if (tw > W * .8) { fs = Math.floor(fs * W * .8 / tw); g2.font = `900 ${fs}px Mont`; tw = g2.measureText(cur.text).width; }
  const h = fs * 1.5; g2.shadowColor = 'rgba(0,0,0,.35)'; g2.shadowBlur = 24; g2.shadowOffsetY = 8;
  g2.fillStyle = bg; rr(-tw / 2 - 44, -h / 2, tw + 88, h, h * .3); g2.fill();
  g2.shadowColor = 'transparent'; g2.lineWidth = 7; g2.strokeStyle = 'rgba(0,0,0,.85)'; g2.stroke();
  g2.fillStyle = fg; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(cur.text, 0, fs * .06); g2.restore();
}
function drawFollow(t) {
  if (TL.follow == null) return; const t0 = TL.follow * TL.T, age = t - t0; if (age < 0 || age > 2.6) return;
  const k = E.easeOut(E.cl(age / .25, 0, 1)) * (1 - E.cl((age - 2.3) / .3, 0, 1)), done = age > 1.3;
  g2.save(); g2.globalAlpha = k; g2.translate(W / 2, H * .83 + 60 * (1 - k)); const tap = Math.exp(-Math.pow((age - 1.25) / .08, 2));
  g2.scale(1 - .08 * tap, 1 - .08 * tap);
  g2.shadowColor = 'rgba(0,0,0,.4)'; g2.shadowBlur = 24; g2.fillStyle = done ? '#2b2b2b' : '#FE2C55'; rr(-230, -62, 460, 124, 62); g2.fill(); g2.shadowColor = 'transparent';
  g2.fillStyle = '#fff'; g2.font = '900 60px Mont'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(done ? '\u2713 FOLLOWING' : '+ FOLLOW', 0, 4);
  g2.restore();
}
function drawCaption(beat, t) {
  if (TL.style === 'build') return drawWord(beat, t);
  if (beat.hook || !beat.words || !beat.words.length) return;
  const gs = groupsOf(beat.words); let gi = -1;
  for (let i = 0; i < gs.length; i++) if (t >= gs[i][0][1] - 0.02) gi = i;
  if (gi < 0) return;
  const grp = gs[gi], st = grp[0][1], pop = E.easeOut(E.cl((t - st) / 0.09, 0, 1));
  const y = H * 0.665, size = 84;
  g2.save(); g2.translate(W / 2, y); g2.scale(0.86 + 0.14 * pop, 0.86 + 0.14 * pop);
  g2.font = `900 ${size}px Mont`; g2.textBaseline = 'middle'; g2.textAlign = 'left';
  const words = grp.map(w => w[0].toUpperCase()), widths = words.map(w => g2.measureText(w).width), sp = size * .5;
  const total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  let lines = [[0, words.length]]; // wrap to two lines if too wide
  if (total > W * .86 && words.length > 1) { const half = Math.ceil(words.length / 2); lines = [[0, half], [half, words.length]]; }
  lines.forEach((ln, li) => {
    const ws = words.slice(ln[0], ln[1]), wd = widths.slice(ln[0], ln[1]);
    const lw = wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let x = -lw / 2;
    const ly = (li - (lines.length - 1) / 2) * size * 1.12;
    ws.forEach((w, k) => {
      const idx = ln[0] + k, wt = grp[idx], active = t >= wt[1] && t < wt[2] + .06;
      g2.save(); g2.translate(x + wd[k] / 2, ly); if (active) g2.scale(1.05, 1.05);
      g2.textAlign = 'center'; g2.shadowColor = 'rgba(0,0,0,.55)'; g2.shadowBlur = 18;
      outlined(w, 0, 0, active ? '#FFD21F' : '#FFFFFF', '#000', 16); g2.restore(); x += wd[k] + sp;
    });
  });
  g2.restore();
}
function drawStamp(beat, t, extra) {
  const age = t - beat.t0;
  if (beat.hook) { // the question, big at the top for the whole first beat
    const pop = E.easeOut(E.cl(age / .18, 0, 1));
    g2.save(); g2.translate(W / 2, H * .2); g2.scale(.9 + .1 * pop, .9 + .1 * pop); g2.globalAlpha = pop;
    const lines = beat.hookLines || [beat.text];
    let fs = 92; g2.font = '900 ' + fs + 'px Mont'; // shrink to fit the width
    const widest = Math.max(...lines.map(l => g2.measureText(l.toUpperCase()).width)); if (widest > W * .88) fs = Math.floor(fs * W * .88 / widest);
    g2.font = '900 ' + fs + 'px Mont'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 24;
    lines.forEach((l, i) => outlined(l.toUpperCase(), 0, (i - (lines.length - 1) / 2) * fs * 1.13, i === lines.length - 1 ? '#FFD21F' : '#fff', '#000', 18));
    g2.restore(); return;
  }
  if (!beat.stamp || TL.clock) return;
  const pop = E.easeOut(E.cl(age / .16, 0, 1)), sc = 1.35 - .35 * pop;
  g2.save(); g2.translate(W / 2, H * .17); g2.scale(sc, sc); g2.globalAlpha = E.cl(age / .08, 0, 1);
  g2.font = '128px Anton'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
  const s = beat.stamp.toUpperCase(), tw = g2.measureText(s).width;
  g2.shadowColor = 'rgba(0,0,0,.5)'; g2.shadowBlur = 30; g2.fillStyle = '#E0241B'; rr(-tw / 2 - 40, -88, tw + 80, 168, 26); g2.fill();
  g2.shadowBlur = 0; g2.fillStyle = '#fff'; g2.fillText(s, 0, 6);
  const sub = (extra && extra.label) || beat.sub;
  if (sub) { g2.font = '900 76px Mont'; g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 20; outlined(sub.toUpperCase(), 0, 170, '#FFD21F', '#000', 14); }
  g2.restore();
}

function fmtNum(v, dec) { return v.toLocaleString('en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }); }
function drawMeter(beat, t) {
  const m = beat.meter; if (!m) return;
  const len = beat.t1 - beat.t0, st = beat.t0 + (m.at == null ? .15 : (m.at < 0 ? len + m.at : m.at)), du = m.dur || len * .6;
  const k = E.cl((t - st) / du, 0, 1), v = m.from + (m.to - m.from) * E.easeOut(k);
  const jitter = k > 0 && k < 1 ? 0 : 0;
  const shown = Math.abs(m.to - m.from) >= 20 ? Math.round(v / (m.step || 1)) * (m.step || 1) : v;
  const appear = E.easeOut(E.cl((t - beat.t0) / .2, 0, 1));
  g2.save(); g2.globalAlpha = appear; g2.translate(-40 * (1 - appear), 0);
  const x = 56, y = H * .285, w = 470, h = 236;
  g2.fillStyle = 'rgba(8,12,20,.62)'; rr(x, y, w, h, 22); g2.fill();
  g2.fillStyle = '#FFD21F'; g2.fillRect(x, y + 22, 8, h - 44);
  g2.textAlign = 'left'; g2.textBaseline = 'alphabetic'; g2.fillStyle = '#cfd8e6'; g2.font = '800 34px Mont';
  try { g2.letterSpacing = '4px'; } catch (e) {}
  g2.fillText(m.label.toUpperCase(), x + 34, y + 58);
  try { g2.letterSpacing = '0px'; } catch (e) {}
  g2.fillStyle = '#fff'; g2.font = '112px Anton'; const num = fmtNum(shown, m.dec);
  g2.fillText(num, x + 32, y + 168); const nw = g2.measureText(num).width;
  g2.fillStyle = '#FFD21F'; g2.font = '800 40px Mont'; g2.fillText(m.unit || '', x + 44 + nw, y + 166);
  if (m.note) { g2.fillStyle = '#aab6c8'; g2.font = '800 28px Mont'; g2.fillText(m.note.toUpperCase(), x + 34, y + 212); }
  g2.restore();
}
/* ---------- running clock (spec.clock): time that keeps moving, fast-forwarding to each beat's milestone ---------- */
function fmtClock(s) {
  s = Math.max(0, s); const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = Math.floor(s % 60);
  const p = v => String(v).padStart(2, '0');
  if (d >= 365) { const y = s / 31557600; return { big: (y < 10 ? y.toFixed(1) : fmtNum(Math.floor(y))), unit: 'YEARS' }; }
  if (d >= 2) return { big: 'DAY ' + (d + 1), unit: p(h) + ':' + p(m) };
  return { big: (h + d * 24) + ':' + p(m) + ':' + p(x), unit: '' };
}
function clockAt(t) {
  const B = TL.beats; let bi = B.length - 1;
  for (let i = 0; i < B.length; i++) if (t < B[i].t1) { bi = i; break; }
  const b = B[bi], tv = i => (B[i] && B[i].time != null ? B[i].time : null);
  const cur = tv(bi) != null ? tv(bi) : 0, prev = bi > 0 && tv(bi - 1) != null ? tv(bi - 1) : 0;
  let nxt = null; for (let j = bi + 1; j < B.length; j++) if (tv(j) != null) { nxt = tv(j); break; }
  const age = t - b.t0, len = b.t1 - b.t0, ff = Math.min(1.1, len * .32);
  if (bi === 0 && cur === 0) return TL.clock.mode === 'age' ? 0 : age; // hook: real time from zero (age clocks start at 0)
  let v;
  if (age < ff) { // fast-forward from the previous milestone to this one (log scale so seconds -> days reads smoothly)
    const u = E.easeOut(age / ff), a = Math.log(prev + 1), z = Math.log(cur + 1); v = Math.exp(a + (z - a) * u) - 1;
  } else { // then keep creeping toward the next milestone (or forward in real time at the end)
    const k = (age - ff) / Math.max(.1, len - ff);
    v = nxt != null ? Math.exp(Math.log(cur + 1) + (Math.log(nxt + 1) - Math.log(cur + 1)) * .12 * k) - 1 : cur + (age - ff) * Math.max(1, cur * .002);
  }
  return v;
}
function drawClock(beat, t) {
  const C = TL.clock; if (!C) return false;
  const v = clockAt(t), age = C.mode === 'age', yrs = Math.floor(v);
  const f = beat.timeText ? { big: beat.timeText, unit: '' } : age ? { big: fmtNum(yrs), unit: yrs === 1 ? 'YEAR OLD' : 'YEARS OLD' } : fmtClock(v);
  const x = 56, y = H * .285, w = 500, h = 250;
  g2.save();
  g2.fillStyle = 'rgba(8,12,20,.66)'; rr(x, y, w, h, 22); g2.fill();
  g2.fillStyle = '#FFD21F'; g2.fillRect(x, y + 22, 8, h - 44);
  g2.textAlign = 'left'; g2.textBaseline = 'alphabetic';
  g2.fillStyle = '#cfd8e6'; g2.font = '800 32px Mont'; try { g2.letterSpacing = '4px'; } catch (e) {}
  g2.fillText((C.label || 'Time').toUpperCase(), x + 34, y + 54); try { g2.letterSpacing = '0px'; } catch (e) {}
  g2.fillStyle = '#fff'; g2.font = '108px Anton'; g2.fillText(f.big, x + 32, y + 160);
  if (f.unit) { const nw = g2.measureText(f.big).width; g2.fillStyle = '#FFD21F'; g2.font = '800 40px Mont'; g2.fillText(f.unit, x + 46 + nw, y + 158); }
  const st = beat.stat;
  if (st) {
    let txt = typeof st === 'string' ? st : null;
    if (!txt) { const len = beat.t1 - beat.t0, k = E.cl((t - beat.t0 - .2) / (len * .6), 0, 1), val = st.from + (st.to - st.from) * E.easeOut(k);
      txt = st.label + '  ' + fmtNum(val, st.dec) + (st.unit ? ' ' + st.unit : ''); }
    g2.font = '800 30px Mont'; const tw = Math.min(w - 64, g2.measureText(txt.toUpperCase()).width);
    g2.fillStyle = 'rgba(224,36,27,.95)'; rr(x + 30, y + 186, tw + 28, 44, 10); g2.fill();
    g2.fillStyle = '#fff'; g2.fillText(txt.toUpperCase(), x + 44, y + 219, w - 64);
  }
  g2.restore(); return true;
}
/* ---------- per-frame ---------- */
let lastShot = -1, punch = 0;
/* Shot start times for a beat. Even split by default; SCENE.cuts[bi] = ['word', ...] cuts at those spoken words
   (one per shot after the first, matched in order), so action can land exactly on the narration. */
const _starts = {};
function wordTime(b, word, from) {
  const ws = b.words || [];
  for (let i = from || 0; i < ws.length; i++) if (norm(ws[i][0]) === norm(word)) return [ws[i][1], i];
  return null;
}
E.word = (bi, word, nth) => { const b = TL.beats[bi]; let r = null, f = 0; for (let k = 0; k <= (nth || 0); k++) { r = wordTime(b, word, f); if (!r) return b.t0; f = r[1] + 1; } return r[0]; };
function shotStarts(bi) {
  if (_starts[bi]) return _starts[bi];
  const b = TL.beats[bi], n = SCENE.beats[bi].length, C = SCENE.cuts && SCENE.cuts[bi];
  let st = [];
  if (C && C.length === n - 1) { st = [b.t0]; let f = 0; for (const w of C) { const r = wordTime(b, w, f); if (!r) { st = null; break; } st.push(r[0] - 0.08); f = r[1] + 1; } }
  if (!st || !st.length) { st = []; for (let k = 0; k < n; k++) st.push(b.t0 + k * (b.t1 - b.t0) / n); }
  return (_starts[bi] = st);
}
function cutTimes() { const o = []; TL.beats.forEach((b, i) => shotStarts(i).forEach(x => { if (x > .1) o.push(x); })); return o; }
function shotAt(t) {
  const B = TL.beats; let bi = B.length - 1;
  for (let i = 0; i < B.length; i++) if (t < B[i].t1) { bi = i; break; }
  const b = B[bi], shots = SCENE.beats[bi], st = shotStarts(bi);
  let k = 0; for (let i = 0; i < st.length; i++) if (t >= st[i]) k = i;
  const s0 = st[k], s1 = k + 1 < st.length ? st[k + 1] : b.t1, d = Math.max(.05, s1 - s0);
  return { bi, b, k, fn: shots[k], u: E.cl((t - s0) / d, 0, 1), s: t - s0, id: bi * 10 + k, dur: d };
}
function frame(t) {
  const sh = shotAt(t);
  E.shake = 0; E.drift = 1; E.tint = [1, 1, 1]; E.fade = 0; E.flash = 0; E.beat = sh.bi; E.t = t; E.intensity = sh.bi / Math.max(1, TL.beats.length - 1);
  const extra = sh.fn(E, sh.u, sh.s, sh.dur) || {};
  (E._post || []).forEach(f => f(t, sh));   // per-frame post-steps (natural joint blending on people)
  if (E.noDraw) return null;   // diagnostics (armcheck): pose everything, skip rendering
  if (SCENE.flat) return F.compose(sh, t, oc, g2);   // iq style: the shot drew a flat 2D panel (flat.js); compose the vertical frame there
  // framing guard: never tighter than minFov (videos were coming out too zoomed in), plus a gentle widen
  const fov0 = cam.fov;
  cam.fov = Math.max(cam.fov, E.minFov || 50) * (E.widen || 1.18);
  // cut punch-in: a small zoom settle at every new shot
  const pz = 1 - 0.035 * Math.exp(-sh.s * 9);
  cam.fov *= pz; cam.updateProjectionMatrix();
  // gentle handheld drift: slow and small, makes every shot feel alive
  // as angles (a camera operator's hands), so close-ups and wides move the same amount on screen; a slow breathing float, no jitter
  { const n = E.noise, d = E.drift == null ? 1 : E.drift; cam.rotateY(n.noise(t * .22, 3) * .0045 * d); cam.rotateX(n.noise(t * .19, 9) * .0035 * d); cam.rotation.z += n.noise(t * .17, 21) * .004 * d;
    cam.position.y += n.noise(t * .25, 31) * .008 * d; }
  // camera shake, stronger as things escalate (kept subtle)
  const amp = Math.min(.18, E.shake * .3);
  if (amp > 0) {   // impact shake: rotational, fast noise with a little roll, so it reads like a jolt and not like the world sliding
    const n = E.noise; cam.rotateX(n.noise(t * 14, 1) * amp * .09); cam.rotateY(n.noise(t * 14, 7) * amp * .09); cam.rotation.z += n.noise(t * 11, 13) * amp * .05; cam.position.y += n.noise(t * 12, 17) * amp * .15;
  }
  grade.uniforms.uTime.value = t; grade.uniforms.uTint.value.set(...E.tint);
  const end = E.cl((t - (TL.T - .35)) / .35, 0, 1);
  grade.uniforms.uFade.value = Math.max(E.fade, end, E.cl(1 - t / .12, 0, 1) * 0);
  grade.uniforms.uFlash.value = E.flash * .4 + (sh.bi > 0 && sh.k === 0 ? .18 * Math.exp(-sh.s * 22) : 0);
  composer.render();
  cam.fov = fov0;
  g2.globalAlpha = 1; g2.shadowBlur = 0; g2.drawImage(R.domElement, 0, 0, W, H);
  drawStamp(sh.b, t, extra); if (!drawClock(sh.b, t)) drawMeter(sh.b, t); drawCaption(sh.b, t);
  if (TL.style === 'build') { drawLabels(sh.b, t); drawFollow(t); }
  return oc;
}
function armFrame(t) { E.noDraw = true; const sh = shotAt(t); frame(t); E.noDraw = false; return { bi: sh.bi, k: sh.k, people: (E._people || []).map((p, i) => Object.assign({ i }, p._armState())).filter(p => p.vis) }; }
function frameJPEG(t) { return frame(t).toDataURL('image/jpeg', .92).slice(23); }
function init() { SCENE.setup(E); }
/* thumbnail mode (WHATIF_THUMB): SCENE.thumbnail(E) draws one 1920x1080 panel with F.* (no captions, HUD, title or fades);
   returned as a 1280x720 JPEG */
function thumbJPEG(q) {
  E.t = SCENE.thumbT || 0; E.beat = 0; E.shake = 0;
  const c = F.c; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.shadowBlur = 0; c.filter = 'none';
  c.fillStyle = '#000'; c.fillRect(0, 0, F.PW, F.PH);
  SCENE.thumbnail(E);
  const k = document.createElement('canvas'); k.width = 1280; k.height = 720; const g = k.getContext('2d');
  g.imageSmoothingQuality = 'high'; g.drawImage(F.cv, 0, 0, 1280, 720);
  return k.toDataURL('image/jpeg', q || .9).slice(23);
}
