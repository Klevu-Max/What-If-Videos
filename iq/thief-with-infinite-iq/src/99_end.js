  for (let i = 0; i < 23; i++) if (!beats[i]) B(i, [null, () => city({ T: -60, dia: 1 })]);
  return { flat: true, setup, beats, thumbnail: typeof thumbnail === "function" ? thumbnail : null };
})();
