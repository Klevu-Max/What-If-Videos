  for (let i = 0; i < 23; i++) if (!beats[i]) B(i, [null, () => { sky({}); sea({}); }]);
  return { flat: true, setup, beats, thumbnail: typeof thumbnail === 'function' ? thumbnail : null };
})();
