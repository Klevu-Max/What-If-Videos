import glob; open('scene.js','w').write(''.join(open(f).read() for f in sorted(glob.glob('src/*.js'))))
