"""python rebar.py out.jpg diameter_mm count [w h samples] : a pile of deformed bars on timber in a steel yard"""
from kit import *
A = sys.argv[1:]; OUT, D, N = A[0], float(A[1]) / 1000, int(A[2]); W, H, SPP = (int(v) for v in (A[3:6] if len(A) > 5 else (1200, 675, 48)))
M['steel'] = steel(D); M['cut'] = plain('cut', (.42, .41, .40), .3, .9, bev=0); M['wire'] = plain('wire', (.05, .05, .055), .4, .8, bev=0)
M['ground'] = pbr('ground', 'brushed_concrete', 2.4, (1.9, 1.82, 1.7), .004, 1, vary=.12, bev=0); M['ply'] = pbr('ply', 'european_walnut_veneer_04', .7, (.80, .80, .72), .002, 1, sat=.6, vary=.3, bev=.004)
B, C = bar(D)
P = D * 1.045; zb = .1
# rows of a pile: wide at the bottom, one bar less in every row above
base_n = max(1, math.ceil((math.sqrt(8 * N + 1) - 1) / 2)) if N < 12 else math.ceil(math.sqrt(N) * 1.42); left, row = N, 0
while left > 0:
    n = min(left, base_n - row); 
    for i in range(n):
        x = (i - (n - 1) / 2 if n == base_n - row else i - (base_n - row - 1) / 2) * P + R.uniform(-.02, .02) * D; z = zb + D / 2 + row * P * .866; y = R.uniform(-.05, .05) if N > 1 else 0
        mt = Matrix.Translation((x, y, z)) @ Matrix.Rotation(R.uniform(-.0012, .0012), 4, 'Z') @ Matrix.Rotation(R.uniform(0, 6.28), 4, 'Y'); place(B, mt); place(C, mt)
    left -= n; row += 1
wide = base_n * P
for y in (.32, 2.2, 4.4, 6.8, 9.2, 11.4): box('ply', -max(.42, wide * .75), y - .055, 0, max(.42, wide * .75), y + .055, zb)
if N >= 10: # tie wire around the bundle
    hgt = row * P * .866 + D * .2; tl = (base_n - row + 1) * P / 2 + D * .15; pts = [(-wide / 2 - D * .1, zb - .001), (wide / 2 + D * .1, zb - .001), (tl, zb + hgt), (-tl, zb + hgt)]
    for y in (.75, 3.2, 6.):
        for j in range(3):
            for a, b in zip(pts, pts[1:] + pts[:1]):
                n = Vector((b[1] - a[1], -(b[0] - a[0]))).normalized() * .0022; yy = y + j * .006
                add('wire', [(a[0] - n.x, yy, a[1] - n.y), (b[0] - n.x, yy, b[1] - n.y), (b[0] + n.x, yy, b[1] + n.y), (a[0] + n.x, yy, a[1] + n.y), *[(q[0], yy + .004, q[1]) for q in ((a[0] - n.x, a[1] - n.y), (b[0] - n.x, b[1] - n.y), (b[0] + n.x, b[1] + n.y), (a[0] + n.x, a[1] + n.y))]], [(0, 1, 2, 3), (4, 7, 6, 5), (3, 2, 6, 7), (0, 4, 5, 1)])
# other bundles behind, out of focus
for bx, k in ((-1.15, 26), (1.35, 34), (2.3, 20)):
    r, l, w = 0, k, 8
    while l > 0 and w > r:
        for i in range(min(l, w - r)): place(B, Matrix.Translation((bx + (i - (w - r) / 2) * P, 1.6 + R.uniform(-.1, .1), zb + D / 2 + r * P * .866)))
        l -= w - r; r += 1
    for y in (2.2, 5, 9): box('ply', bx - .35, y - .05, 0, bx + .35, y + .05, zb)
box('ground', -40, -20, -.1, 40, 60, 0)
sky('construction_yard', 60, .75); light('SUN', (3, -2.2, 4), (0, 1, 0), 3.4, (1, .88, .72), .012)
top = zb + row * P; s = max(.44, min(1.15, .34 + wide * 1.5 + top * .4)); eye = Vector((.62 * s, -.78 * s, .42 + .34 * s)); aim = Vector((-.05, .55 * s, zb + row * P * .45)); camera(eye, aim, 32, 0, (Vector((0, .05, top)) - eye).length * 1.08, 5.6)
render(OUT, W, H, SPP, .1)
