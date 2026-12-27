  for (let i = 0; i < 20; i++) if (!beats[i]) B(i, [null, () => square({ L: ['ad'], R: ['ad', { i: 1 }] })]);
  return { flat: true, setup, beats, dbg: q => eval(q), thumbnail: typeof thumbnail === 'function' ? thumbnail : null };
})();
