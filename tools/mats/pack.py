"""python pack.py renders_dir assets/mats : puts each transparent render on the tile colour, 192x192 webp"""
import sys, os
from PIL import Image
src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True)
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'): continue
    a = Image.open(f'{src}/{f}').convert('RGBA').resize((192, 192), Image.LANCZOS); b = Image.new('RGBA', a.size, (228, 226, 220, 255)); b.alpha_composite(a); b.convert('RGB').save(f'{dst}/{f[:-4]}.webp', quality=84, method=6)
