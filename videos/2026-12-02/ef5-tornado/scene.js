/* What if an EF5 tornado hit your town? (v2 escalation short) */
const SCENE = (() => {
  const S = {};
  let T;
  const frac = x => x - Math.floor(x);

  /* ================= storm sky ================= */
  const skyFS = `uniform float dark;varying vec3 vWP;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 d=normalize(vWP);float k=smoothstep(-.05,.45,d.y);
      vec3 hor=mix(vec3(.62,.66,.58),vec3(.4,.45,.38),dark),top=mix(vec3(.27,.3,.31),vec3(.14,.16,.17),dark);
      vec3 c=mix(hor,top,k);vec2 q=d.xz/(d.y+.25)*3.;float cl=n(q)*.5+n(q*2.3)*.3+n(q*5.1)*.2;
      c*=mix(1.,.75+.4*cl,smoothstep(.02,.3,d.y));gl_FragColor=vec4(c,1.);}`;
  function makeSky(E, parent) { parent.add(new T.Mesh(new T.SphereGeometry(3500, 32, 16), S.skyMat)); }

  /* ================= the tornado ================= */
  const funVS = `varying vec2 vUv;varying vec3 vN;varying vec3 vV;
    void main(){vUv=uv;vec4 wp=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-wp.xyz);gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const funFS = `uniform float time,spd,op;uniform vec3 c1,c2;varying vec2 vUv;varying vec3 vN;varying vec3 vV;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 p=vec2(vUv.x*14.+vUv.y*6.-time*spd,vUv.y*22.);float s=n(p)*.6+n(p*2.7)*.4;
      float st=.5+.5*sin(vUv.x*6.2832*5.+vUv.y*28.-time*spd*1.7);float v=s*.75+st*.25;
      float edge=pow(abs(dot(normalize(vN),vV)),.6);
      vec3 c=mix(c1,c2,v*.8+vUv.y*.25);
      float a=op*(.62+.38*v)*(.5+.5*edge)*smoothstep(0.,.04,vUv.y)*smoothstep(1.,.85,vUv.y);
      gl_FragColor=vec4(c,a);}`;
  function lathe(r0, r1, H, pw) { const pts = []; for (let i = 0; i <= 48; i++) { const y = i / 48; pts.push(new T.Vector2(r0 + (r1 - r0) * Math.pow(y, pw) + Math.sin(y * 9) * .3, y * H)); } return new T.LatheGeometry(pts, 64); }
  function buildTornado(E) {
    const g = E.group('tor'); S.tor = new T.Group(); g.add(S.tor);
    S.layers = [];
    [[5, 28, 2.2, 1.0, 1, 0x2e2c29, 0x625f59], [7.5, 32, 2.0, .7, .6, 0x3d3b37, 0x77746d], [10, 36, 1.8, .5, .35, 0x4d4a44, 0x8a877f]].forEach((L, i) => {
      const m = new T.ShaderMaterial({ uniforms: { time: { value: 0 }, spd: { value: L[3] * 3 }, op: { value: L[4] }, c1: { value: new T.Color(L[5]) }, c2: { value: new T.Color(L[6]) } },
        vertexShader: funVS, fragmentShader: funFS, transparent: true, depthWrite: false, side: T.DoubleSide });
      const mesh = new T.Mesh(lathe(L[0], L[1], 112, L[2]), m); S.tor.add(mesh); S.layers.push(mesh);
    });
    // wall cloud
    const wc = E.std(0x60666a, { roughness: 1, transparent: true, opacity: .9 });
    S.wall = new T.Group(); S.tor.add(S.wall);
    for (let i = 0; i < 26; i++) { const a = E.rnd() * 6.283, r = E.R2(0, 70); const m = E.mesh(new T.IcosahedronGeometry(1, 3), wc, S.wall, Math.cos(a) * r, 114 + E.R2(-3, 6), Math.sin(a) * r); m.scale.set(E.R2(26, 44), E.R2(5, 9), E.R2(26, 44)); m.castShadow = false; }
    // debris cloud: dust points + flying planks
    const n = 3500, p = new Float32Array(n * 3); S.dust = [];
    for (let i = 0; i < n; i++) S.dust.push([E.rnd() * 6.283, E.R2(4, 22), Math.pow(E.rnd(), 1.8) * 30, E.R2(.6, 1.4)]);
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(p, 3));
    S.dustPts = new T.Points(dg, new T.PointsMaterial({ map: S.dot, color: 0x7a6a58, size: 2.6, transparent: true, opacity: .75, depthWrite: false })); S.tor.add(S.dustPts);
    S.planks = new T.InstancedMesh(new T.BoxGeometry(1.6, .25, .5), E.std(0x6b5444, { roughness: .9 }), 320); S.tor.add(S.planks); S.plankB = [];
    for (let i = 0; i < 320; i++) S.plankB.push([E.rnd() * 6.283, E.R2(6, 30), E.R2(1, 70), E.R2(.7, 1.3), E.R2(0, 6)]);
  }
  function torAnim(E, k) { // k: overall intensity 0..1
    const t = E.t;
    S.layers.forEach((l, i) => { l.material.uniforms.time.value = t; l.rotation.y = -t * (1.6 - i * .4); });
    S.wall.rotation.y = -t * .08;
    const dp = S.dustPts.geometry.attributes.position;
    S.dust.forEach((d, i) => { const a = d[0] - t * d[3] * 26 / d[1], y = frac(d[2] / 30 + t * .08 * d[3]) * 30 * (.6 + .4 * k); const r = d[1] * (1 + y / 40); dp.array.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); });
    dp.needsUpdate = true;
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(1, 1, 1), ps = new T.Vector3();
    S.plankB.forEach((b, i) => { const a = b[0] - t * 30 / b[1] * b[3], y = frac(b[2] / 70 + t * .05) * 70; const r = b[1] * (1 + y / 60); ps.set(Math.cos(a) * r, y, Math.sin(a) * r); e.set(t * 3 + b[4], t * 2 + b[4], t * 4); q.setFromEuler(e); m.compose(ps, q, sc); S.planks.setMatrixAt(i, m); });
    S.planks.instanceMatrix.needsUpdate = true;
  }

  /* ================= the town ================= */
  function house(E, parent, x, z, rot, wallC, roofC) {
    const h = new T.Group(); h.position.set(x, 0, z); h.rotation.y = rot; parent.add(h);
    E.mesh(new T.RoundedBoxGeometry(9, 4.6, 7, 3, .25), E.std(wallC, { roughness: .75 }), h, 0, 2.6, 0);
    const roof = E.mesh(new T.CylinderGeometry(4.4, 4.4, 9.8, 3), E.std(roofC, { roughness: .6 }), h, 0, 6.3, 0); roof.rotation.z = Math.PI / 2; roof.scale.set(1, 1, .9);
    const win = E.std(0x26394d, { roughness: .15, metalness: .4 });
    [-2.6, 2.6].forEach(px => E.mesh(new T.BoxGeometry(1.5, 1.3, .1), win, h, px, 3, 3.52));
    E.mesh(new T.BoxGeometry(1.3, 2.4, .1), E.std(0x6b3b24), h, 0, 1.5, 3.52);
    E.mesh(new T.CylinderGeometry(.5, .5, 2.4, 10), E.std(0x8a7f74), h, 2.5, 7.4, -1);
    return h;
  }
  function car(E, parent, col) {
    const c = new T.Group(); parent.add(c);
    E.mesh(new T.RoundedBoxGeometry(4.2, 1.1, 2, 3, .35), E.std(col, { roughness: .3, metalness: .4 }), c, 0, .9, 0);
    E.mesh(new T.RoundedBoxGeometry(2.3, .9, 1.8, 3, .3), E.std(0x1a2533, { roughness: .1, metalness: .6 }), c, -.2, 1.7, 0);
    const wg = new T.CylinderGeometry(.42, .42, .3, 16), ty = E.std(0x111111);
    [[-1.3, .95], [1.3, .95], [-1.3, -.95], [1.3, -.95]].forEach(q => { E.mesh(wg, ty, c, q[0], .42, q[1]).rotation.x = Math.PI / 2; });
    return c;
  }
  function buildTown(E) {
    const g = E.group('town'); makeSky(E, g);
    const grass = E.canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5a7d3e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = E.pick(['#68904a', '#4d6f34', '#729a52', '#55783a']); c.fillRect(E.rnd() * w, E.rnd() * h, 3 + E.rnd() * 6, 3 + E.rnd() * 6); } });
    grass.wrapS = grass.wrapT = T.RepeatWrapping; grass.repeat.set(80, 80);
    E.mesh(new T.PlaneGeometry(4000, 4000), E.std(0xffffff, { map: grass, roughness: .95 }), g).rotation.x = -Math.PI / 2;
    const asphalt = E.canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#3a3d42'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9e2c8'; for (let x = 0; x < w; x += 64) c.fillRect(x, 30, 34, 4); });
    asphalt.wrapS = T.RepeatWrapping; asphalt.repeat.set(40, 1);
    E.mesh(new T.PlaneGeometry(1200, 10), E.std(0xffffff, { map: asphalt, roughness: .85 }), g, 0, .03, 0).rotation.x = -Math.PI / 2;
    const walls = [0xefe3cc, 0xd9c7a7, 0xc8d4dc, 0xe8d9b5, 0xd4c1b0], roofs = [0x8e3b2f, 0x4b4f57, 0x6b4a3a, 0x3d5a80];
    S.houses = [];
    for (let x = -150; x <= 150; x += 19) [-1, 1].forEach(sd => {
      if (x === -17 && sd < 0) return; // hero house slot
      const hz = sd * 15 + E.R2(-1, 1); const hh = house(E, g, x + E.R2(-2, 2), hz, sd < 0 ? 0 : Math.PI, E.pick(walls), E.pick(roofs));
      S.houses.push(hh);
    });
    for (let x = -150; x <= 150; x += 19) [-1, 1].forEach(sd => { for (let k = 0; k < 1; k++) { const r = 42; house(E, g, x + 9 + E.R2(-3, 3), sd * r, sd < 0 ? 0 : Math.PI, E.pick(walls), E.pick(roofs)); } });
    // hero house (lifted off its foundation)
    S.slab = E.mesh(new T.BoxGeometry(10, .5, 8), E.std(0x9a958c, { roughness: .9 }), g, -17, .25, -15);
    S.hero = house(E, g, -17, -15, 0, 0xf2e6c9, 0x9b3b2a); S.heroP = S.hero.position.clone();
    // trees
    S.trees = []; const leaf = [E.std(0x3f7a3a, { roughness: .8 }), E.std(0x4b8a3f, { roughness: .8 })], bark = E.std(0x5b3e28), ico = new T.IcosahedronGeometry(1, 2);
    for (let i = 0; i < 70; i++) { const t = new T.Group(); t.position.set(E.R2(-150, 150), 0, E.pick([-1, 1]) * E.R2(8, 9.5)); g.add(t); E.mesh(new T.CylinderGeometry(.25, .35, 3, 8), bark, t, 0, 1.5, 0); for (let k = 0; k < 3; k++) E.mesh(ico, E.pick(leaf), t, E.R2(-.6, .6), 3.6 + k * .7, E.R2(-.6, .6)).scale.setScalar(E.R2(1.2, 1.8)); S.trees.push({ g: t, r: E.R2(0, 6) }); }
    // cars
    S.cars = []; const cc = [0xd7263d, 0x1b998b, 0xf46036, 0x2e86de, 0xf9c80e, 0xeeeeee, 0x8e44ad];
    for (let i = 0; i < 10; i++) { const c = car(E, g, E.pick(cc)); c.position.set(-60 + i * 13 + E.R2(-3, 3), 0, E.pick([-2.5, 2.5])); S.cars.push({ o: c, p: c.position.clone(), a: E.R2(0, 6.28), r: E.R2(14, 28), sp: E.R2(.7, 1.2), d: E.R2(0, .6) }); }
    // flying shingles / leaves
    const n = 1500, p = new Float32Array(n * 3); S.bits = []; for (let i = 0; i < n; i++) S.bits.push([E.R2(-120, 120), E.R2(0, 40), E.R2(-60, 60), E.R2(.6, 1.5)]);
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(p, 3));
    S.bitPts = new T.Points(bg, new T.PointsMaterial({ color: 0x4a4038, size: .45, transparent: true, opacity: .8, depthWrite: false })); g.add(S.bitPts);
  }
  function townWind(E, k) {
    const t = E.t;
    S.trees.forEach(tr => { tr.g.rotation.z = k * (.25 + .1 * Math.sin(t * 9 + tr.r)); tr.g.rotation.x = k * .08 * Math.sin(t * 7 + tr.r); });
    const bp = S.bitPts.geometry.attributes.position; S.bits.forEach((b, i) => { const x = ((b[0] + t * 60 * b[3] + 120) % 240 + 240) % 240 - 120; bp.array.set([x, b[1] + Math.sin(t * 4 + i) * 2, b[2] + Math.sin(t * 2 + i) * 4], i * 3); }); bp.needsUpdate = true;
    S.bitPts.material.opacity = .85 * k;
  }

  /* ================= plains with a radar truck ================= */
  function buildPlains(E) {
    const g = E.group('plains'); makeSky(E, g);
    const tex = E.canvasTex(1024, 1024, (c, w, h) => { const cols = ['#7d9a4e', '#a89a5c', '#6f8f45', '#b5a468', '#8aa356', '#93844e']; for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { c.fillStyle = E.pick(cols); c.fillRect(x, y, 128, 128); c.strokeStyle = 'rgba(40,40,20,.25)'; c.lineWidth = 3; c.strokeRect(x, y, 128, 128); } for (let i = 0; i < 9000; i++) { c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(E.rnd() * w, E.rnd() * h, 3, 3); } });
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(10, 10);
    S.plainMat = E.std(0xffffff, { map: tex, roughness: 1 });
    E.mesh(new T.PlaneGeometry(8000, 8000), S.plainMat, g).rotation.x = -Math.PI / 2;
    E.mesh(new T.PlaneGeometry(8, 8000), E.std(0x8a7d68, { roughness: 1 }), g, 0, .05, 0).rotation.x = -Math.PI / 2; // dirt road
    // farmsteads and power poles
    for (let i = 0; i < 26; i++) { const x = E.R2(-900, 900), z = E.R2(-1200, -100); const hh = house(E, g, x, z, E.R2(0, 6), 0xe8dcc4, 0x7a3a2c); hh.scale.setScalar(1.4); }
    for (let z = -60; z > -1500; z -= 40) { E.mesh(new T.CylinderGeometry(.25, .3, 12, 8), E.std(0x5a4632), g, 8, 6, z); E.mesh(new T.BoxGeometry(4, .3, .3), E.std(0x5a4632), g, 8, 11.5, z); }
    // Doppler on Wheels style radar truck
    const tr = new T.Group(); tr.position.set(-2, 0, 0); tr.rotation.y = .15; g.add(tr); S.truck = tr;
    E.mesh(new T.RoundedBoxGeometry(3.2, 3, 3, 3, .3), E.std(0xf2f2f2, { roughness: .4 }), tr, 0, 2.3, -4);
    E.mesh(new T.RoundedBoxGeometry(3.2, 2.2, 7, 3, .2), E.std(0xd8dde2, { roughness: .5 }), tr, 0, 1.9, 1.4);
    E.mesh(new T.BoxGeometry(3, 1.2, .1), E.std(0x1a2533, { roughness: .1, metalness: .6 }), tr, 0, 3, -5.52);
    const wg = new T.CylinderGeometry(.75, .75, .5, 18), ty = E.std(0x111111);
    [[-4, 1.5], [-4, -1.5], [2.5, 1.5], [2.5, -1.5], [4.2, 1.5], [4.2, -1.5]].forEach(q => { E.mesh(wg, ty, tr, q[1], .75, q[0]).rotation.z = Math.PI / 2; });
    E.mesh(new T.CylinderGeometry(.35, .5, 1.6, 12), E.std(0x777777, { metalness: .6, roughness: .4 }), tr, 0, 3.8, 2);
    S.dish = new T.Group(); S.dish.position.set(0, 5.2, 2); tr.add(S.dish);
    const dish = E.mesh(new T.SphereGeometry(2.4, 32, 16, 0, 6.283, 0, 1.0), E.std(0xf5f5f5, { roughness: .35, side: T.DoubleSide }), S.dish, 0, 0, 0); dish.rotation.x = -Math.PI / 2 - .25;
    E.mesh(new T.CylinderGeometry(.08, .08, 2, 8), E.std(0x444444), S.dish, 0, 0, -1).rotation.x = Math.PI / 2 - .25;
  }

  /* ================= aerial map: the long damage path ================= */
  function buildMap(E) {
    const g = E.group('map'); makeSky(E, g);
    const tex = E.canvasTex(1024, 1024, (c, w, h) => { const cols = ['#7d9a4e', '#a89a5c', '#6f8f45', '#b5a468', '#8aa356', '#5d7f3e']; for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += E.pick([64, 128])) { c.fillStyle = E.pick(cols); c.fillRect(x, y, 128, 64); } c.strokeStyle = 'rgba(60,50,30,.35)'; c.lineWidth = 2; for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(16, 16);
    E.mesh(new T.PlaneGeometry(12000, 12000), E.std(0xffffff, { map: tex, roughness: 1 }), g).rotation.x = -Math.PI / 2;
    // damage scar: a long ragged brown strip along -z
    const pathTex = E.canvasTex(256, 1024, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const x = w / 2 + (E.rnd() - .5) * w * .7 * (.6 + .4 * Math.sin(i)), y = E.rnd() * h; c.fillStyle = E.pick(['rgba(92,66,44,.55)', 'rgba(120,92,62,.5)', 'rgba(70,52,36,.6)']); c.fillRect(x - 6, y - 6, E.R2(6, 16), E.R2(6, 16)); } });
    pathTex.wrapT = T.RepeatWrapping; pathTex.repeat.set(1, 12);
    S.scar = E.mesh(new T.PlaneGeometry(90, 1), new T.MeshStandardMaterial({ map: pathTex, transparent: true, roughness: 1, depthWrite: false }), g, 0, .3, 0); S.scar.rotation.x = -Math.PI / 2;
    // little towns along the way
    for (let i = 0; i < 160; i++) { const z = E.R2(-5000, 200), x = E.R2(-600, 600); if (Math.abs(x) < 50) continue; const hh = house(E, g, x, z, E.R2(0, 6), 0xe8dcc4, E.pick([0x7a3a2c, 0x4b4f57])); hh.scale.setScalar(2.2); }
    // flattened rubble in the scar
    S.rubble = new T.InstancedMesh(new T.BoxGeometry(3, .6, 2), E.std(0x6b5a4a, { roughness: 1 }), 500); g.add(S.rubble);
    const m = new T.Matrix4(), q = new T.Quaternion(); for (let i = 0; i < 500; i++) { q.setFromEuler(new T.Euler(0, E.rnd() * 6, 0)); m.compose(new T.Vector3(E.R2(-35, 35), .4, -E.rnd() * 5000), q, new T.Vector3(1, 1, 1)); S.rubble.setMatrixAt(i, m); }
  }
  function scarTo(len) { S.scar.scale.y = Math.max(len, 1); S.scar.position.z = -len / 2; S.scar.material.map.repeat.set(1, Math.max(1, len / 400)); }

  /* ================= shots ================= */
  function view(E, g, dark) { E.only(g, 'tor'); S.skyMat.uniforms.dark.value = dark; E.scene.background = null; }
  function torAt(x, z, w, h) { S.tor.position.set(x, 0, z); S.tor.scale.set(w, h, w); }
  function lightning(E, s, at) { const d = s - at; if (d > 0 && d < .25) E.flash = .35 * Math.exp(-d * 18) * (d < .1 || d > .14 ? 1 : .3); }
  function heroLift(E, k, s) { // lift the hero house off its slab and carry it toward the funnel
    const f = S.tor.position, p = S.heroP;
    const a = s * 1.2, y = k * 26, toward = E.ss(.2, 1, k);
    S.hero.position.set(E.lp(p.x, f.x + Math.cos(a) * 18, toward), p.y + y, E.lp(p.z, f.z + Math.sin(a) * 18, toward));
    S.hero.rotation.set(k * .8 * Math.sin(s * 2), k * s * 1.4, k * .6);
  }
  function carsFly(E, k, s) {
    const f = S.tor.position;
    S.cars.forEach((c, i) => { const kk = E.cl(k - c.d * .4, 0, 1); if (kk <= 0) { c.o.position.copy(c.p); c.o.rotation.set(0, 0, 0); return; }
      const a = c.a - s * c.sp * 1.6, r = c.r; const tx = f.x + Math.cos(a) * r, tz = f.z + Math.sin(a) * r;
      c.o.position.set(E.lp(c.p.x, tx, E.ss(0, .6, kk)), kk * (14 + i * 3), E.lp(c.p.z, tz, E.ss(0, .6, kk))); c.o.rotation.set(s * 2.2 + i, s * 1.3, s * 3 + i); });
  }
  function resetTown() { S.hero.position.copy(S.heroP); S.hero.rotation.set(0, 0, 0); S.cars.forEach(c => { c.o.position.copy(c.p); c.o.rotation.set(0, 0, 0); }); }

  const beats = [
    [ // hook: the funnel drops toward the town
      (E, u, s) => { view(E, 'town', .2); resetTown(); torAt(-40, -260 + u * 30, .9, 1); torAnim(E, .6); townWind(E, .3);
        E.move([30, 22, 4], [26, 22, 2], [-36, 40, -200], [-36, 42, -200], E.ease(u), 50); lightning(E, s, .5); },
      (E, u, s) => { view(E, 'town', .3); resetTown(); torAt(-40, -230 + u * 40, .9, 1); torAnim(E, .7); townWind(E, .5);
        E.move([-70, 34, 26], [-64, 32, 22], [-38, 40, -200], [-38, 42, -200], E.ease(u), 50); E.shake = .2; }
    ],
    [ // 0 seconds: 322 km/h winds hit the street
      (E, u, s) => { view(E, 'town', .4); resetTown(); torAt(-30, -150 + u * 50, 1, 1); torAnim(E, .9); townWind(E, .8);
        E.move([36, 17, 3], [30, 17, 3], [-24, 30, -110], [-24, 32, -110], E.ease(u), 54); E.shake = .4; },
      (E, u, s) => { view(E, 'town', .45); resetTown(); torAt(-25, -95 + u * 30, 1, 1); torAnim(E, 1); townWind(E, 1);
        E.move([-90, 30, 60], [-80, 28, 54], [-20, 30, -60], [-20, 30, -60], E.ease(u), 54); E.shake = .5; lightning(E, s, .9); }
    ],
    [ // houses lifted off foundations
      (E, u, s) => { view(E, 'town', .5); torAt(-10, -62, 1, 1); torAnim(E, 1); townWind(E, 1); heroLift(E, E.ss(.15, 1, u) * .5, s);
        E.move([14, 14, 4], [10, 15, 3], [-17, 7, -20], [-17, 10, -22], E.ease(u), 54); E.shake = .6; },
      (E, u, s) => { view(E, 'town', .5); torAt(-10, -62, 1, 1); torAnim(E, 1); townWind(E, 1); heroLift(E, .5 + u * .5, s + 1);
        E.move([30, 18, 4], [26, 22, 2], [-14, 18, -30], [-12, 26, -40], E.ease(u), 54); E.shake = .7; }
    ],
    [ // car-sized debris
      (E, u, s) => { view(E, 'town', .55); S.hero.position.set(0, -50, 0); torAt(-5, -30, 1, 1); torAnim(E, 1); townWind(E, 1); carsFly(E, .3 + u * .7, s);
        E.move([50, 10, 46], [44, 12, 40], [-5, 14, -30], [-5, 18, -30], E.ease(u), 56); E.shake = .8; },
      (E, u, s) => { view(E, 'town', .6); S.hero.position.set(0, -50, 0); torAt(-5, -30, 1, 1); torAnim(E, 1); townWind(E, 1); carsFly(E, 1, s + 1.5);
        E.move([-55, 20, 30], [-50, 24, 24], [-5, 24, -30], [-5, 26, -30], E.ease(u), 56); E.shake = .9; lightning(E, s, .6); }
    ],
    [ // the record: radar truck measuring 517 km/h
      (E, u, s) => { view(E, 'plains', .45); torAt(-20, -420, 1.1, 1.1); torAnim(E, 1); S.dish.rotation.y = Math.sin(s * .8) * .1;
        E.move([-6, 11, 44], [-7, 10, 38], [-10, 8, -220], [-11, 9, -220], E.ease(u), 50); E.shake = .25; },
      (E, u, s) => { view(E, 'plains', .5); torAt(-20, -380, 1.1, 1.1); torAnim(E, 1);
        E.move([-80, 40, 40], [-70, 38, 30], [-20, 50, -380], [-20, 52, -380], E.ease(u), 50); E.shake = .3; lightning(E, s, .4); }
    ],
    [ // widest: El Reno wedge
      (E, u, s) => { view(E, 'plains', .6); torAt(-40, -650, 5.2, 1.25); torAnim(E, 1);
        E.move([30, 14, 60], [20, 14, 40], [-40, 60, -650], [-40, 62, -650], E.ease(u), 50); E.shake = .2; E.tint = [.95, .97, .95]; },
      (E, u, s) => { view(E, 'plains', .65); torAt(-40, -600, 5.2 + u * .4, 1.25); torAnim(E, 1);
        E.move([-260, 90, -120], [-240, 84, -140], [-40, 60, -600], [-40, 60, -600], E.ease(u), 50); E.shake = .3; E.tint = [.94, .96, .94]; lightning(E, s, 1.1); }
    ],
    [ // 3.5 hours, 352 km path
      (E, u, s) => { view(E, 'map', .55); const z = -400 - u * 500; torAt(0, z, 1.6, 1.2); scarTo(-z); torAnim(E, 1);
        E.move([160, 170, z + 380], [150, 170, z + 330], [0, 40, z - 40], [0, 40, z - 40], E.ease(u), 50); E.tint = [.95, .96, .95]; },
      (E, u, s) => { view(E, 'map', .6); const z = -1200 - u * 700; torAt(0, z, 1.6, 1.2); scarTo(-z); torAnim(E, 1);
        E.move([-220, 320, z + 700], [-200, 340, z + 640], [0, 20, z - 100], [0, 20, z - 120], E.ease(u), 50); E.tint = [.93, .94, .93]; E.shake = .2; },
      (E, u, s) => { view(E, 'map', .65); const z = -2200 - u * 900; torAt(0, z, 1.6, 1.2); scarTo(-z); torAnim(E, 1);
        E.move([0, 520, z + 1100], [0, 560, z + 1000], [0, 0, z - 300], [0, 0, z - 300], E.ease(u), 52); E.tint = [.92, .93, .92]; E.shake = .25; }
    ]
  ];

  function setup(E) {
    T = E.THREE;
    E.scene.add(new T.HemisphereLight(0xc8d4dc, 0x3f3a30, .5));
    const sun = new T.DirectionalLight(0xe8ecf0, .95); sun.position.set(80, 120, 90); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -160, right: 160, top: 160, bottom: -160, far: 600 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006;
    E.scene.add(sun); E.scene.add(sun.target);
    E.scene.fog = new T.Fog(0x7d827a, 300, 2600);
    S.dot = E.canvasTex(64, 64, (g, w, h) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
    S.skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { dark: { value: 0 } },
      vertexShader: 'varying vec3 vWP;void main(){vWP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: skyFS });
    buildTornado(E); buildTown(E); buildPlains(E); buildMap(E);
  }
  return { setup, beats };
})();
