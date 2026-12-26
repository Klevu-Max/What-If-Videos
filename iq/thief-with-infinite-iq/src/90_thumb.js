  /* thumbnail: two equal minds nose to nose, cyan against red, one minute to midnight between them */
  function thumbnail(E) { E.t = 1.3; bake(); E.t = 1.3; F.cam(960, 540, 1); c.fillStyle = F.lg(0, 0, 1920, 0, [[0, '#0b6f8c'], [.42, '#1a1440'], [.58, '#3a0c2c'], [1, '#d0143c']]); c.fillRect(0, 0, 1920, 1080);
    c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; F.poly([[960, 470], [960 + Math.cos(a) * 1700, 470 + Math.sin(a) * 1700], [960 + Math.cos(a + .14) * 1700, 470 + Math.sin(a + .14) * 1700]]); F.fill('rgba(255,220,170,.13)'); } c.restore();
    dial(960, 330, 420, -60, { noSec: 1, glow: 'rgba(255,205,120,1)' });
    Y.draw({ x: 330, y: 3700, s: 3420, mood: 'focus', turn: .72, look: [.95, 0], glint: 1, light: 1, rim: '#ffd98a', pose: DN, lean: .6 });
    TH.draw({ x: 1600, y: 3590, s: 3420, mood: 'smirk', turn: -.72, look: [-.95, 0], glint: 1, light: -1, rim: '#ffd98a', pose: DN, lean: -.6 });
    F.cam(960, 540, 1); [[330, 575, '#5ff2ff', 1], [525, 575, '#5ff2ff', 1], [1400, 578, '#ff2a50', -1], [1590, 572, '#ff2a50', -1]].forEach(q => { F.glow(q[0], q[1], 210, q[2], .5); }); F.glow(960, 640, 520, 'rgba(210,225,255,1)', .75); E.t = .72; gem(960, 640, 400);
    F.iqTitle(960, 1040, 230, { a: '11:59', b: '', ca: '#ffffff', glow: '#ff9a2a', align: 'center' }); }
