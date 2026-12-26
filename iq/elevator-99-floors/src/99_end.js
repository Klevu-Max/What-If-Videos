  for (let i = 0; i < 23; i++) if (!beats[i]) B(i, [null, () => car({})]);
  return { flat: true, setup, beats, thumbnail: typeof thumbnail === 'function' ? thumbnail : null };
})();
