  for (let i = 0; i < 25; i++) if (!beats[i]) B(i, [null, () => aisle({})]);
  return { flat: true, setup, beats, thumbnail: typeof thumbnail === 'function' ? thumbnail : null };
})();
