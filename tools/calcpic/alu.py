"""python alu.py out.jpg shape sashes [w h samples] : an aluminium sliding window or door seen from inside; shape: square, wide, tall, door"""
from kit import *
A = sys.argv[1:]; OUT, SH, N = A[0], A[1], int(A[2]); W, H, SPP = (int(v) for v in (A[3:6] if len(A) > 5 else (1280, 720, 48)))
w, h, sill = dict(square=(1.3, 1.3, .95), wide=(2.2, 1.35, .95), tall=(1.0, 1.6, .75), door=(2.2, 2.2, .0))[SH]
M['alu'] = plain('alu', (.045, .047, .05), .34, .75, bev=.0015); M['rubber'] = plain('rubber', (.012, .012, .012), .7, bev=0); M['steel'] = plain('steel', (.62, .62, .62), .25, 1, bev=.001)
M['wall'] = pbr('wall', 'plastered_wall_04', 2.6, (2.9, 2.8, 2.62), .0006, 1.1, vary=.015, sat=0); M['marble'] = pbr('marble', 'marble_01', 2.2, (1.7, 1.75, 1.95), .0008, .35, vary=.04, sat=.2)
M['floor'] = pbr('floor', 'laminate_floor_02', 1.7, (1.5, 1.42, 1.3), .001, .8, vary=.08, bev=0); M['white'] = plain('white', (.8, .79, .77), .5); M['glass'] = glass('glass', (.95, .98, .97), .9); M['cloth'] = cloth()
F = Face('front', 0); x0, x1, z0, z1 = -w / 2, w / 2, sill, sill + h
F.wall('wall', -4, 4, 0, 2.95, [(x0, x1, z0, z1)], .24); box('floor', -4, -5, -.1, 4, .3, 0); box('white', -4, -.016, 0, x0 - .02 if SH == 'door' else 4, 0, .1)
if SH == 'door': box('white', x1 + .02, -.016, 0, 4, 0, .1)
box('white', -4, -5, 2.95, 4, .3, 3.05); box('wall', -4.2, -5, 0, -4, .3, 3); box('wall', 4, -5, 0, 4.2, .3, 3)
if sill: box('marble', x0 - .06, -.05, z0 - .03, x1 + .06, .24, z0)
# outer frame: a deep channel with two or three tracks
f, tracks = .05, 2 if N < 3 else 3; dp = .045 * tracks + .02; d0 = .10
def fr(mat, a0, a1, b0, b1, y0, y1, t):
    box(mat, a0, y0, b0, a1, y1, b0 + t); box(mat, a0, y0, b1 - t, a1, y1, b1); box(mat, a0, y0, b0 + t, a0 + t, y1, b1 - t); box(mat, a1 - t, y0, b0 + t, a1, y1, b1 - t)
fr('alu', x0, x1, z0, z1, d0, d0 + dp, f)
for k in range(tracks + 1): y = d0 + .008 + k * .045; box('alu', x0 + f, y - .002, z0 + f, x1 - f, y + .002, z0 + f + .012)
fr('alu', x0 - .025, x1 + .025, z0 - (.025 if not sill else 0), z1 + .025, -.006, 0.002, .03) # architrave
iw = w - 2 * f; lap = .05; s = .058
sw = (iw + lap * (N - 1)) / N
if N == 1: # one leaf that opens inwards on hinges
    ang = math.radians(0); fr('alu', x0 + f - .008, x1 - f + .008, z0 + f - .008, z1 - f + .008, d0 - .012, d0 + .045, .07); add('glass', [(q[0], d0 + .014, q[1]) for q in ((x0 + f + .06, z0 + f + .06), (x1 - f - .06, z0 + f + .06), (x1 - f - .06, z1 - f - .06), (x0 + f + .06, z1 - f - .06))], [(0, 1, 2, 3)])
    box('steel', x1 - f - .045, d0 - .03, sill + h * .48, x1 - f - .015, d0 - .012, sill + h * .48 + .07); box('steel', x1 - f - .13, d0 - .042, sill + h * .48 + .022, x1 - f - .018, d0 - .028, sill + h * .48 + .044)
    for z in (z0 + .2, z1 - .3): box('steel', x0 + f - .02, d0 - .022, z, x0 + f + .004, d0 - .004, z + .1)
else:
    for i in range(N):
        a = x0 + f + i * (sw - lap); tr = (i % tracks) if N != 4 else (0, 1, 1, 0)[i]
        if i == N - 1 and N < 4: a -= .16 * iw / N # the last sash stands a little open
        y = d0 + .012 + tr * .045; fr('alu', a, a + sw, z0 + f + .004, z1 - f - .004, y, y + .034, s); box('rubber', a + s - .003, y + .008, z0 + f + s, a + sw - s + .003, y + .010, z0 + f + s + .003)
        add('glass', [(q[0], y + .014, q[1]) for q in ((a + s - .01, z0 + f + s - .01), (a + sw - s + .01, z0 + f + s - .01), (a + sw - s + .01, z1 - f - s + .01), (a + s - .01, z1 - f - s + .01))], [(0, 1, 2, 3)])
        hx = a + (s / 2 if i else sw - s / 2) if N != 4 else a + (sw - s / 2 if i < 2 else s / 2); zz = z0 + h * (.5 if sill else .46)
        if tr == 0 or i in (0, N - 1): box('steel', hx - .011, y - .012, zz - .09, hx + .011, y, zz + .09); box('rubber', hx - .006, y - .014, zz - .06, hx + .006, y - .011, zz + .06)
# curtain at one side, plant and a chair corner give the scale
for a, b in ((-1.55 - (w - 1.3) / 2, -.95 - (w - 1.3) / 2 + .1),):
    n = int((b - a) / .01); vs = []
    for i in range(n + 1): x = a + (b - a) * i / n; o = -.13 + .04 * math.sin(x * 50 + math.sin(x * 8)); vs += [(x, o, .02), (x, o, 2.72)]
    add('cloth', vs, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)])
box('alu', a - .1, -.14, 2.72, x1 + .75, -.115, 2.745)
for o in lib('potted_plant_01', lambda k: True): c = place(o, Matrix.Translation((x1 + .42, -.42, 0)) @ Matrix.Diagonal((1.15, 1.15, 1.15, 1)))
sky('suburban_garden', 150, 1.1); light('SUN', (2.6, 7, 5.5), (0, -1., 0), 3.2, (1, .87, .7), .012); light('AREA', (0, .5, sill + h / 2), (0, -3, 1), 60, (.88, .94, 1), w, h).visible_camera = False; light('AREA', (1.8, -4, 2.4), (0, 0, 1.2), 75, (1, .96, .92), 2.4, 1.6)
dist = max(2.35, w * 1.25 + .55, h * 1.45 + .4); camera((w * .32 + .35, -dist, 1.42), (.06, 0, (sill + h / 2) * .8 + .28), 27)
render(OUT, W, H, SPP, .75, bounces=10)
