"""python pour.py out.jpg slab|beam|column|footing cage|done [w h samples]"""
from kit import *
A = sys.argv[1:]; OUT, KIND, ST = A[:3]; W, H, SPP = (int(v) for v in (A[3:6] if len(A) > 5 else (1280, 720, 40))); DONE = ST == 'done'
M['concrete'] = pbr('concrete', 'brushed_concrete_2', 2.2, (1.7, 1.7, 1.68), .003, 1, vary=.14, sat=.5); M['fresh'] = pbr('fresh', 'brushed_concrete', 2.4, (1.25, 1.25, 1.25), .003, .75, vary=.12, sat=.3, bev=.01)
M['ground'] = pbr('ground', 'brushed_concrete', 3, (1.75, 1.66, 1.52), .004, 1, vary=.2, bev=0); M['earth'] = pbr('earth', 'red_sand', 2.2, (1.15, 1.2, 1.2), .03, 1, vary=.25, bev=0, sat=.5); M['ply'] = pbr('ply', 'european_walnut_veneer_04', .9, (1.25, 1.12, .88), .002, .9, sat=.9, vary=.25, bev=.003)
M['wood'] = pbr('wood', 'european_walnut_veneer_04', .6, (1.15, 1.02, .8), .003, 1, sat=.8, vary=.3, bev=.003); M['pole'] = plain('pole', (.55, .22, .03), .45, .3); M['brickx'] = pbr('brickx', 'red_brick', 1.75, (1.9, 1.6, 1.42), .008, 1, vary=.12, bev=0)
M['cut'] = plain('cut', (.42, .41, .40), .3, .9, bev=0)
import kit; bars = {}
def rod(a, b, D=.014):
    a, b = Vector(a), Vector(b); l = (b - a).length; key = (D, round(l, 2))
    if key not in bars:
        k = 'steel%g' % D
        if k not in M: M[k] = steel(D)
        M['steel'] = M[k]; bars[key] = bar(D, l)[0]
    d = (b - a).normalized(); q = Vector((0, 1, 0)).rotation_difference(d); place(bars[key], Matrix.Translation(a) @ q.to_matrix().to_4x4() @ Matrix.Rotation(R.uniform(0, 6.28), 4, 'Y'))
def cage(x0, y0, z0, x1, y1, z1, step, axis, n=3, D=.016, d=.009, ext=0.):
    """long bars along axis, links around them"""
    lo, hi = Vector((x0, y0, z0)), Vector((x1, y1, z1)); u, v = [i for i in range(3) if i != axis]
    for i in range(n):
        for j in range(n):
            if 0 < i < n - 1 and 0 < j < n - 1: continue
            p = lo.copy(); p[u] = lo[u] + (hi[u] - lo[u]) * i / (n - 1); p[v] = lo[v] + (hi[v] - lo[v]) * j / (n - 1); q = p.copy(); q[axis] = hi[axis] + ext; rod(p, q, D)
    k = lo[axis] + .04
    while k < hi[axis] + ext * .6:
        c = [(lo[u], lo[v]), (hi[u], lo[v]), (hi[u], hi[v]), (lo[u], hi[v])]
        for a, b in zip(c, c[1:] + c[:1]):
            p, q = Vector((0, 0, 0)), Vector((0, 0, 0)); p[axis] = q[axis] = k; p[u], p[v] = a; q[u], q[v] = b; rod(p, q, d)
        k += step
cam = None
if KIND == 'slab':
    Z = 3.0; X, Y = 6, 7; box('ply', -X / 2 - .4, 0, Z - .03, X / 2 + .4, Y, Z)
    for a in ((-X / 2, 0, X / 2, .03), (-X / 2, 0, -X / 2 + .03, Y), (X / 2 - .03, 0, X / 2, Y), (-X / 2, Y - .03, X / 2, Y)): box('wood', a[0], a[1], Z, a[2], a[3], Z + .2)
    if DONE: box('fresh', -X / 2 + .03, .03, Z, X / 2 - .03, Y - .03, Z + .16)
    for lay, z in ((0, Z + .03), (1, Z + .12)):
        if DONE: break
        st = .2
        for i in range(int((X - .1) / st)): rod((-X / 2 + .1 + i * st, .06, z), (-X / 2 + .1 + i * st, Y - .06, z), .012)
        for i in range(int((Y - .1) / st)): rod((-X / 2 + .06, .1 + i * st, z + .013), (X / 2 - .06, .1 + i * st, z + .013), .012)
    for x in (-X / 2 + .25, 0, X / 2 - .25):
        for y in (.25, Y / 2, Y - .25): cage(x - .12, y - .12, Z + (.1 if DONE else 0), x + .12, y + .12, Z + .9, .15, 2, 3, .016, .009, .15)
    for i in range(7):
        for y in (.2, 1.4, 2.6): box('pole', -X / 2 + .2 + i * .93 - .03, y - .03, 0, -X / 2 + .2 + i * .93 + .03, y + .03, Z - .13)
    for y in (.2, 1.4, 2.6): box('wood', -X / 2 - .4, y - .05, Z - .13, X / 2 + .4, y + .05, Z - .03)
    box('ground', -40, -30, -.1, 40, 60, 0); cam = ((3.9, -3.2, 5.1), (-.2, 2.4, 3.0), 28)
if KIND == 'column':
    for i, x in enumerate((-1.5, 1.2)):
        y = .0 if i else .9; ok = DONE
        box('concrete', x - .5, y - .5, 0, x + .5, y + .5, .12)
        if ok: box('concrete', x - .2, y - .2, .1, x + .2, y + .2, 3.0); cage(x - .15, y - .15, 2.9, x + .15, y + .15, 3.6, .15, 2, 3, .018, .009)
        else: cage(x - .15, y - .15, .1, x + .15, y + .15, 3.6, .15, 2, 3, .018, .009)
    box('ground', -30, -20, -.1, 30, 40, 0); cam = ((2.6, -4.6, 1.5), (-.1, .3, 1.75), 27)
if KIND == 'beam':
    Z = 1.0; x0, x1 = -2.4, 2.4
    for x in (x0, x1 - .3, x0 + 2.25): box('concrete', x, 0, 0, x + .3, .3, Z)
    if DONE: box('concrete', x0, .02, Z, x1, .28, Z + .55)
    else:
        box('ply', x0, -.02, Z - .03, x1, .32, Z); box('ply', x0, .3, Z, x1, .33, Z + .55); cage(x0 + .04, .05, Z + .04, x1 - .04, .25, Z + .5, .16, 0, 3, .016, .009)
        for i in range(6): box('pole', x0 + .5 + i * .8, .13, 0, x0 + .55 + i * .8, .18, Z - .03)
    for x in (x0 + .15, x0 + 2.4, x1 - .15): cage(x - .11, .05, Z + .1, x + .11, .25, Z + 1.25, .15, 2, 3, .016, .009)
    box('ground', -30, -20, -.1, 30, 40, 0); cam = ((2.5, -3.5, 2.0), (-.1, .2, 1.12), 30)
if KIND == 'footing':
    s = 1.0; D = 1.1; e = 2.4 # a dug pit: four banks around a flat bottom
    box('earth', -12, -12, -D - .2, 12, 12, -D); 
    for q in ((-14, -14, -e, 14), (e, -14, 14, 14), (-e, 2.0, e, 14)): box('earth', q[0], q[1], -D, q[2], q[3], 0)
    box('concrete', -s - .15, -s - .15, -D, s + .15, s + .15, -D + .1); z = -D + .1
    if DONE: box('concrete', -s, -s, z, s, s, z + .5)
    else:
        for i in range(13): a = -s + .05 + i * (2 * s - .1) / 12; rod((a, -s + .03, z + .05), (a, s - .03, z + .05), .016); rod((-s + .03, a, z + .068), (s - .03, a, z + .068), .016); [rod((a, t * (s - .03), z + .05), (a, t * (s - .03), z + .4), .016) for t in (-1, 1)]; [rod((t * (s - .03), a, z + .05), (t * (s - .03), a, z + .4), .016) for t in (-1, 1)]
        for a in ((-s - .03, -s - .03, -s, s + .03), (-s - .03, s, s + .03, s + .03)): box('ply', a[0], a[1], z, a[2], a[3], z + .5)
    cage(-.15, -.15, z + .07, .15, .15, 1.0, .15, 2, 3, .018, .009); cam = ((2.5, -3.9, 1.7), (-.05, 0, -.45), 30)
# a street of brick buildings that are still going up, behind a low wall
M['bwall'] = pbr('bwall', 'plastered_wall_04', 3, (1.5, 1.36, 1.14), .001, 1, vary=.12, bev=0); M['bbrick'] = pbr('bbrick', 'red_brick', 1.75, (1.7, 1.35, 1.15), .008, 1, vary=.15, bev=0); M['bdark'] = plain('bdark', (.03, .03, .035), .6, bev=0); M['bcon'] = pbr('bcon', 'brushed_concrete_2', 2.2, (1.6, 1.6, 1.6), .003, 1, vary=.16, sat=.5)
def street(y, lift=0):
    box('bwall', -30, y, 0, 30, y + .2, 2.3); box('bcon', -30, y - .04, 2.3, 30, y + .24, 2.4)
    for x, w, f, d, mt in ((-17, 8, 4, 9, 'bbrick'), (-8, 7, 5, 6, 'bbrick'), (.5, 8, 3, 8, 'bwall'), (9.5, 7, 5, 7, 'bbrick'), (17.5, 9, 4, 10, 'bbrick')):
        yy = y + d
        box(mt, x, yy, 0, x + w, yy + 6, f * 3.05 + .9)
        for k in range(f):
            box('bcon', x - .25, yy - .25, k * 3.05 + 2.9, x + w + .25, yy + 6, k * 3.05 + 3.12)
            for q in range(3): a = x + w * (q + .5) / 3; box('bdark', a - .6, yy - .02, k * 3.05 + 1.0, a + .6, yy + .1, k * 3.05 + 2.3)
            for q in range(4): a = x + (w - .3) * q / 3; box('bcon', a, yy - .05, k * 3.05, a + .3, yy + .1, k * 3.05 + 3)
street(9)
sky('kloofendal_48d_partly_cloudy_puresky', 120, .55); light('SUN', (3.2, -3.2, 4.6), (0, 0, 0), 3.4, (1, .88, .72), .012); camera(cam[0], cam[1], cam[2])
render(OUT, W, H, SPP, .1)
