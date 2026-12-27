/* What If You Had Infinite IQ and an AI Accused You of a Crime? (iq style, 16:9, F.person people, engine/flat.js + people.js).
   The trick: the Forecast does not see the future, it makes it. It says a thing out loud and everybody acts on it. A cell, a van, a train, a bridge: every best move
   leads him into the building it named. It can predict any best move, so he lets a shuffled deck (his sister, on the phone) pick the doors.
   Plants: the empty third chair with the cane, the unopened letters, file number one that he closes too fast. Clock: T = seconds left until 9 PM.
   HIS look: the world loses its colour, only the clue keeps it (lime frames). THE FORECAST's look: orange-red target frames.
   Built from src/*.js (cat src/*.js > scene.js). Shots: B(bi, [cue, fn, hud], ...), cue = a word of that beat ('word', 'word#2', '+0.5'). */
const SCENE = (() => {
  const c = F.c, cl = F.cl, lp = F.lp, ss = F.ss, ease = F.ease, OL = '#17141f', CY = '#5ff2ff', LI = '#d6ff3f', RD = '#ff4b2b', RD2 = '#ff8a4a', GO = '#ffd166', BL = '#ffc48a', DN = F.PP.down;
  let CV, Y, MI, HO, CO, GU, GF, TV, WO;
  function setup() {
    Y = F.person({ age: 'teen', skin: '#e3ac86', hair: '#3b2617', hairStyle: 'messy', outfit: 'hoodie', top: '#2c8f8f', bottom: '#39415a', shoes: '#e9e9ee', build: .92, eye: '#5a3a20', seed: 1 });
    MI = F.person({ age: 'teen', skin: '#e3ac86', hair: '#4a2e1b', hairStyle: 'bun', outfit: 'tee', top: '#f4b52e', bottom: '#4b5aa8', shoes: '#e8584a', build: .9, eye: '#5a3a20', seed: 2, h: .8 });
    HO = F.person({ age: 'adult', skin: '#f0cba8', hair: '#dfe3ea', brow: '#a9adb8', hairStyle: 'slick', glasses: '#1f7f86', lips: '#b4566a', eye: '#3f6a86', outfit: 'suit', top: '#f1ecf6', under: '#26335e', bottom: '#d9d3e2', shoes: '#26335e', build: .94, seed: 3, h: 1.03 });
    CO = F.person({ age: 'adult', skin: '#8a5a3c', hair: '#1c1512', hairStyle: 'fade', beard: '#1c1512', outfit: 'shirt', top: '#4d74ad', bottom: '#22304f', shoes: '#14161f', eye: '#2c1a10', build: 1.2, seed: 4, h: 1.08, badge: (H, tx, sy) => { F.poly([[tx + .035 * H, sy + .06 * H], [tx + .073 * H, sy + .06 * H], [tx + .073 * H, sy + .088 * H], [tx + .054 * H, sy + .108 * H], [tx + .035 * H, sy + .088 * H]]); F.fill('#ffd166'); F.stroke(OL, .004 * H); } });
    const g = { age: 'old', skin: '#dba985', hair: '#f1efe9', hairStyle: 'slick', brow: '#e2dfd6', glasses: '#5a4636', eye: '#5a3a20', build: .98, seed: 5, h: .97 };
    GU = F.person(Object.assign({}, g, { outfit: 'shirt', top: '#e08a3c', bottom: '#b96a2a', shoes: '#efe9df' }));
    GF = F.person(Object.assign({}, g, { outfit: 'jacket', top: '#7a5a3e', under: '#e9dfc6', bottom: '#4a4238', shoes: '#2a2018' }));
    TV = F.person({ skin: '#e8b792', hair: '#6d6a66', hairStyle: 'slick', outfit: 'suit', top: '#7a6a3e', under: '#f3e6c8', tie: '#c2502e', bottom: '#4a4028', seed: 6 });
    WO = F.person({ skin: '#e8b792', hair: '#6a3a1e', hairStyle: 'long', outfit: 'suit', top: '#3f4a72', under: '#f2ead8', lips: '#b05a5a', bottom: '#2a3050', seed: 7 });
    CV = [{ skin: '#e8b792', hair: '#6a3a1e', hairStyle: 'long', outfit: 'coat', top: '#d1603d', under: '#f7e6c4', lips: '#b05a5a' }, { skin: '#6b4128', hair: '#15100d', hairStyle: 'curly', outfit: 'jacket', top: '#3f8f6a', under: '#f0e8dc' }, { age: 'old', skin: '#f0cba8', hair: '#d6d6d4', hairStyle: 'short', glasses: '#4a3a5a', outfit: 'coat', top: '#6f7fae', under: '#cfd6de' }, { age: 'teen', skin: '#c98d62', hair: '#1b1512', hairStyle: 'fade', outfit: 'hoodie', top: '#e0a13a' }, { skin: '#d9a47c', hair: '#c9a05a', hairStyle: 'curly', outfit: 'jacket', top: '#8a4f8f', under: '#2a2a3a', lips: '#b05a5a' }, { skin: '#c98d62', hair: '#2a1a14', hairStyle: 'short', beard: '#2a1a14', outfit: 'tee', top: '#d9d4c8', build: 1.12 }].map((d, i) => F.person(Object.assign({ bottom: '#33384e', seed: 41 + i }, d)));
    window.shotStarts = starts;
  }
