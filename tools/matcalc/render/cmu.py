"""Draws the grey block texture roomt.py needs: python cmu.py <folder> -> cmu_c/h/r.jpg (2 m x 2 m, 40 x 20 cm blocks)"""
import sys, numpy as np
from PIL import Image, ImageFilter
N = 2048; r = np.random.default_rng(4)
def noise(s): return np.asarray(Image.fromarray((r.random((s, s)) * 255).astype('uint8')).resize((N, N), Image.BICUBIC)) / 255 - .5
bw = N / 5; bh = N / 10; j = N / 2 * .005
y, x = np.mgrid[0:N, 0:N]; row = (y // bh).astype(int); xx = (x + (row % 2) * bw / 2) % N; col = (xx // bw).astype(int) % 5
fx = xx % bw; fy = y % bh; joint = (fx < j) | (fx > bw - j) | (fy < j) | (fy > bh - j)
g = .60 + r.normal(0, .045, (10, 5))[row, col] + noise(1024) * .16 + noise(300) * .08 + noise(20) * .08
pits = noise(700) > .40; g = np.where(joint, .70 + noise(600) * .12, np.where(pits, g - .14, g))
h = np.where(joint, .35, .75) + noise(1024) * .1 - np.where(pits, .15, 0)
for a, n in ((g, 'c'), (h, 'h'), (np.full((N, N), .9) + noise(300) * .1, 'r')):
    Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)).convert('RGB').save(f'{sys.argv[1]}/cmu_{n}.jpg', quality=92)
