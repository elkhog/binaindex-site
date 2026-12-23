"""python cost.py out.jpg [w h samples] : a builder's yard with the materials that the price tables cover"""
from kit import *
A = sys.argv[1:]; OUT = A[0]; W, H, SPP = (int(v) for v in (A[1:4] if len(A) > 3 else (1280, 720, 48)))
D = .016; M['steel'] = steel(D); M['cut'] = plain('cut', (.42, .41, .40), .3, .9, bev=0); M['paper'] = paper(); M['ply'] = pbr('ply', 'european_walnut_veneer_04', .7, (.80, .80, .72), .002, 1, sat=.6, vary=.3, bev=.003)
M['ground'] = pbr('ground', 'brushed_concrete', 3, (1.9, 1.84, 1.74), .003, 1, vary=.12, bev=0); M['wall'] = pbr('wall', 'plastered_wall_04', 3, (1.75, 1.66, 1.5), .001, 1, vary=.08, bev=0); M['block'] = pbr('block', 'brushed_concrete_2', 1.1, (1.9, 1.95, 2.05), .006, 1.2, sat=.4, vary=.12, bev=.004)
M['sand'] = pbr('sand', 'clay_plaster', 1.3, (2.9, 2.9, 2.9), .02, 1.4, vary=.12, sat=.75, bev=0); M['alu'] = plain('alu', (.20, .205, .215), .42, .6, bev=.001); M['cable'] = plain('cable', (.02, .02, .022), .45, bev=0); M['reel'] = M['ply']
for x in (-2.55, -1.2): pallet(x, 1.25, 40 if x < -2 else 25)
B, C = bar(D)
for bx in (.35, .85): # rebar, seen from the ends
    r, left = 0, 60
    while left > 0:
        n = min(left, 11 - r)
        for i in range(n): m = Matrix.Translation((bx + (i - (10 - r) / 2) * D * 1.05, -.55 + R.uniform(-.04, .04), .1 + D / 2 + r * D * .91)) @ Matrix.Rotation(R.uniform(0, 6), 4, 'Y'); place(B, m); place(C, m)
        left -= n; r += 1
for y in (-.2, 1.6, 3.4): box('ply', .05, y - .05, 0, 1.15, y + .05, .1)
for i in range(4): # hollow blocks on a pallet
    for j in range(3):
        for k in range(6 if i < 3 else 4):
            x, y, z = 1.65 + i * .41, .85 + j * .21, .12 + k * .203; e = R.uniform(-.006, .006); x += e
            for q in ((0, 0, .4, .03), (0, .17, .4, .2), (0, .03, .035, .17), (.183, .03, .217, .17), (.365, .03, .4, .17)): box('block', x + q[0], y + q[1], z, x + q[2], y + q[3], z + .195)
for a in range(6): box('ply', 1.6, .82 + a * .12, .09, 3.3, .9 + a * .12, .115)
for a in (1.62, 2.4, 3.18): box('ply', a, .8, 0, a + .1, 1.5, .09)
for i in range(9): # aluminium sections leaning on the wall
    x = 1.9 + i * .085; z = 2.9; o = mesh('alu', [(p[0], p[1], q) for q in (0, z) for p in ((-.03, -.02), (.03, -.02), (.03, .02), (-.03, .02))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], 'alu'); o.matrix_world = Matrix.Translation((x, 2.55 + R.uniform(-.03, .02), 0)) @ Matrix.Rotation(-.2, 4, 'X') @ Matrix.Rotation(R.uniform(-.015, .015), 4, 'Y')
n, rad, hgt = 64, 1.25, .8 # sand
vs = [(0, 0, hgt)] + [(rad * t / 14 * (1 + .1 * math.sin(6.2832 * i / n * 3)) * math.cos(6.2832 * i / n), rad * t / 14 * (1 + .1 * math.sin(6.2832 * i / n * 3)) * math.sin(6.2832 * i / n), hgt * (1 - t / 14) ** 1.15 + R.uniform(-.01, .01) - .01) for t in range(1, 15) for i in range(n)]
o = mesh('sand', vs, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + k * n + i, 1 + (k + 1) * n + i, 1 + (k + 1) * n + (i + 1) % n, 1 + k * n + (i + 1) % n) for k in range(13) for i in range(n)], 'sand', True); o.location = (-4.05, 1.6, 0)
def ring(mat, r0, r1, y0, y1, at, seg=72):
    v = [(at[0] + r * math.cos(6.2832 * i / seg), y, at[2] + r * math.sin(6.2832 * i / seg)) for y in (y0, y1) for r in (r0, r1) for i in range(seg)]; f = []
    for i in range(seg): j = (i + 1) % seg; f += [(seg + i, seg + j, 3 * seg + j, 3 * seg + i), (i, j, seg + j, seg + i), (2 * seg + i, 3 * seg + i, 3 * seg + j, 2 * seg + j), (i, 2 * seg + i, 2 * seg + j, j)]
    mesh('ring', v, f, mat)
at = (3.75, 0, .62) # cable drum
for y in (.75, 1.3): ring('ply', .07, .62, y, y + .04, at)
for i in range(15): ring('cable', .3, .47 + .012 * (i % 2), .795 + i * .0335, .826 + i * .0335, at)
box('ground', -40, -20, -.1, 40, 60, 0); box('wall', -14, 3.1, 0, 14, 3.3, 9)
sky('construction_yard', 60, .8); light('SUN', (3.2, -3.6, 3.6), (0, 0, 0), 3.4, (1, .88, .72), .012)
camera((.9, -5.0, 1.6), (-.2, 1.2, .92), 24, 0, 5.6, 8)
render(OUT, W, H, SPP, .15)
