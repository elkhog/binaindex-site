"""Packs the material calculators' pictures: python tools/matcalc/pack.py <folder of jpg renders> (needs Pillow). Renders: tools/matcalc/render/ next to tools/calcpic/kit.py"""
import glob, os, sys
from PIL import Image
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'calc') + '/'; I = sys.argv[1] + '/'
for f in glob.glob(I + '*.jpg'):
    b = os.path.basename(f)[:-4]
    if not b.startswith(('brick-', 'conc-', 'plast-', 'tile-')): continue
    im = Image.open(f); im.save(O + b + '.webp', quality=74, method=6)
    if b.startswith('tile-') and b.endswith('-60'): im.crop((340, 607, 540, 720)).resize((156, 88), Image.LANCZOS).save(O + 'mat-' + b[:-3] + '.webp', quality=80)
for n, b in dict(bricks='brick-red-half', blocks='brick-block-half', concrete='conc-slab-cage', plaster='plast-splash', tiles='tile-beige-60').items():
    if os.path.exists(I + b + '.jpg'): im = Image.open(I + b + '.jpg'); im.crop((40, 0, 1240, 720)).resize((800, 480), Image.LANCZOS).save(O + 'card-' + n + '.webp', quality=76, method=6)
