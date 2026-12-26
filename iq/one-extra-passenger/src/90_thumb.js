  /* thumbnail: a grey plane full of people, one red figure who should not be there, his face, and the count that changed */
  function thumbnail(E) { E.t = 1.3; bake(); E.t = 1.3;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1920, 1080); PAX[7].draw({ x: 960, y: 1060, s: 1000, pose: [[9, 6], [9, 6]], mood: 'cold', light: -1 }); const k = document.createElement('canvas'); k.width = 1920; k.height = 1080; const g = k.getContext('2d'); g.drawImage(F.cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#16030a'; g.fillRect(0, 0, 1920, 1080);
    const cam = [1020, 445, 1.22]; aisle({ cam, m: 'stare', full: 1, dim: .3, lamps: 0, haze: .02 }); F.grade('memory', 1); F.grade('cold', .55); F.cam(960, 540, 1); c.fillStyle = 'rgba(8,10,26,.42)'; c.fillRect(0, 0, 1920, 1080);
    const fx = 887, fy = 935, h = 700; F.glow(fx, fy - h * .5, 900, 'rgba(255,40,24,1)', 1); F.glow(fx, fy - h * .55, 470, 'rgba(255,120,60,1)', .95); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = F.rg(fx, fy - 340, 60, 620, [[0, 'rgba(255,60,30,.7)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 0, 1920, 1080); c.restore();
    c.save(); c.shadowColor = '#ff5a3a'; c.shadowBlur = 46; for (let i = 0; i < 3; i++) c.drawImage(k, fx - 960 * h / 905, fy - 1060 * h / 905, 1920 * h / 905, 1080 * h / 905); c.restore();
    c.fillStyle = F.lg(1920, 0, 1020, 0, [[0, 'rgba(4,6,20,.72)'], [1, 'rgba(4,6,20,0)']]); c.fillRect(1020, 0, 900, 1080);
    Y.draw({ x: 1470, y: 3790, s: 3450, mood: 'shock', turn: -.45, look: [-.85, .05], glint: 1, light: -1, rim: '#ff7a5a', pose: DN }); F.cam(960, 540, 1);
    F.iqTitle(370, 260, 210, { a: '151', b: '', ca: '#c9d0de', glow: '#000', align: 'center' }); c.save(); c.translate(370, 178); c.rotate(-.12); F.box(-190, -18, 380, 36, '#07060f', 12); F.box(-180, -10, 360, 20, '#ff4a34', 8); c.restore();
    F.iqTitle(385, 685, 420, { a: '152', b: '', ca: '#ff4a34', glow: '#ff2a10', align: 'center' }); }
