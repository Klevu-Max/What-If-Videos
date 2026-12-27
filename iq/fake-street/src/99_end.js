  for (let i = 0; i < 24; i++) if (!beats[i]) B(i, [null, () => TEST(i)]);
  return { flat: true, setup, beats, thumbnail: typeof thumbnail === 'function' ? thumbnail : null };
})();
