"""python cement.py out.jpg bags [w h samples] : 50 kg cement bags on pallets"""
from kit import *
A = sys.argv[1:]; OUT, N = A[0], int(A[1]); W, H, SPP = (int(v) for v in (A[2:5] if len(A) > 4 else (1200, 675, 48)))
M['paper'] = paper(); M['ply'] = pbr('ply', 'european_walnut_veneer_04', .7, (.80, .80, .72), .002, 1, sat=.6, vary=.3, bev=.003); M['ground'] = pbr('ground', 'brushed_concrete', 3, (1.9, 1.84, 1.74), .003, 1, vary=.12, bev=0); M['block'] = pbr('block', 'plastered_wall_04', 3, (1.75, 1.66, 1.5), .001, 1, vary=.08, bev=0)
per = 40; full, rest = divmod(N, per); piles = [per] * full + ([rest] if rest else [])
cols = 1 if len(piles) == 1 else 2 if len(piles) <= 4 else 3 if len(piles) <= 9 else 5
piles = piles[::-1] if False else piles
for i, n in enumerate(sorted(piles)): c, r = i % cols, i // cols; pallet((c - (cols - 1) / 2) * -1.38, r * 1.3, n)
box('ground', -40, -20, -.1, 40, 60, 0); back = max(3.2, (math.ceil(len(piles) / cols)) * 1.3 + 1.4); box('block', -14, back, 0, 14, back + .2, 5.5)
sky('construction_yard', 60, .8); light('SUN', (3.2, -3.6, 3.6), (0, 0, 0), 3.4, (1, .88, .72), .012)
high = .12 + min(8, math.ceil(max(piles) / 5)) * BT; wd = cols * 1.38; s = max(1.9, wd * 1.12 + high * .75 + (len(piles) > cols) * .6); eye = Vector((s * .55, -s * 1.0 - .5, .75 + high * .55)); aim = Vector((0, .1, high * .48)); camera(eye, aim, 34, 0, (aim - eye).length - .5, 5.6)
render(OUT, W, H, SPP, .15)
