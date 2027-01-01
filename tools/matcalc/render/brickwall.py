"""python brickwall.py out.jpg red|block low|half|full [w h samples] : a wall going up, every brick its own"""
from kit import *
A = sys.argv[1:]; OUT, KIND, ST = A[:3]; W, H, SPP = (int(v) for v in (A[3:6] if len(A) > 5 else (1280, 720, 40)))
L, T, Hb = (.19, .09, .06) if KIND == 'red' else (.39, .19, .19); J = .01; PX, PZ = L + J, Hb + J
WL, WH = 4.0, 2.6 if KIND == 'red' else 2.6
n = int(WL / PX); rows = {'low': .3, 'half': .62, 'full': 1.0}[ST]; rows = round(WH * rows / PZ)
M['mortar'] = pbr('mortar', 'plastered_wall_04', 1.2, (1.25, 1.22, 1.15), .002, 1.3, vary=.15, bev=0, sat=.3)
M['ground'] = pbr('ground', 'brushed_concrete', 3, (1.75, 1.66, 1.52), .004, 1, vary=.2, bev=0)
M['concrete'] = pbr('concrete', 'brushed_concrete_2', 2.2, (1.7, 1.7, 1.7), .003, 1, vary=.16, sat=.5); M['ply'] = pbr('ply', 'european_walnut_veneer_04', .7, (1.5, 1.35, 1.1), .002, 1, sat=.6, vary=.3, bev=.003)
M['pole'] = plain('pole', (.35, .36, .38), .4, .8); M['hole'] = plain('hole', (.05, .02, .012) if KIND == 'red' else (.07, .07, .07), 1, bev=0); M['bucket'] = plain('bucket', (.03, .03, .035), .6)
def brickmat(k):
    f = R.uniform(.82, 1.15); c = (.31 * f, .098 * f * R.uniform(.9, 1.15), .05 * f) if KIND == 'red' else (.36 * f, .355 * f, .345 * f)
    m, nt, p = base('b%d' % k); g = node(nt, 'ShaderNodeNewGeometry'); no = node(nt, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 60 if KIND == 'red' else 130; no.inputs['Detail'].default_value = 8; nt.links.new(g.outputs['Position'], no.inputs['Vector'])
    mx = node(nt, 'ShaderNodeMix', data_type='RGBA'); mx.inputs[6].default_value = (*[v * .78 for v in c], 1); mx.inputs[7].default_value = (*[min(1, v * 1.25) for v in c], 1); nt.links.new(no.outputs[0], mx.inputs[0]); nt.links.new(mx.outputs[2], p.inputs['Base Color'])
    b = node(nt, 'ShaderNodeBump'); b.inputs['Distance'].default_value = .0025; nt.links.new(no.outputs[0], b.inputs['Height']); bevel(nt, p, .003, b); p.inputs['Roughness'].default_value = .92; return m
mats = ['bm%d' % i for i in range(9)]
for i, k in enumerate(mats): M[k] = brickmat(i)
def one(x, y, z, l=L, t=T, h=Hb, holes=True):
    a = R.uniform(-.0015, .0015); k = R.choice(mats); box(k, x, y + a, z, x + l, y + t + a, z + h)
    if not holes: return
    if KIND == 'red': # two rows of small round-cornered holes through the brick
        for i in range(5):
            for j in range(2): cx, cy = x + l * (i + .5) / 5, y + a + t * (j + .5) / 2; box('hole', cx - .011, cy - .013, z + h, cx + .011, cy + .013, z + h + .0006)
    else:
        for i in range(2): box('hole', x + l * (.07 + .47 * i), y + a + .035, z + h, x + l * (.46 + .47 * i), y + a + t - .035, z + h + .0006)
win = (1.55, 2.6, .95, 2.05); x0 = -WL / 2
for r in range(rows):
    z = r * PZ + J; off = PX / 2 if r % 2 else 0; top = r >= rows - 1
    for i in range(-1, n + 1):
        x = i * PX + off; l = L
        # the unfinished end steps back course by course
        end = WL if ST == 'full' else WL - max(0, r - rows * .45) * PX * .5
        if x < 0: l = L + x; x = 0
        if x + l > end: l = end - x
        if l < .015: continue
        if z + Hb > win[2] and z < win[3]:
            if x + l > win[0] and x < win[1]:
                if x < win[0] - .015: l = win[0] - x
                elif x + l > win[1] + .015: l = x + l - win[1]; x = win[1]
                else: continue
        one(x0 + x, 0, z, l, holes=ST != 'full')
        box('mortar', x0 + x - J, .006, z - J, x0 + x + l - .004, T - .006, z + Hb - .004); 
if ST == 'full': box('concrete', x0 + win[0] - .15, -.004, win[3] - .01, x0 + win[1] + .15, T + .004, win[3] + .14)
# frame: columns on both sides, ground beam, slab edge above when finished
for x in (x0 - .3, -x0): box('concrete', x, -.1, 0, x + .3, .2, 3.1)
box('concrete', x0 - 1.5, -.1, 2.66, -x0 + 1.5, .25, 3.1); box('ground', -30, -20, -.1, 30, 40, 0)
if KIND == 'block': pass
# stack waiting in front, loose ones, mortar pan, scaffold
sx, sy = -1.55, -1.25; nx, ny, nz = (5, 8, 8) if KIND == 'red' else (2, 4, 4)
for k in range(nz):
    for j in range(ny):
        for i in range(nx):
            if k == nz - 1 and (i + j * 2) % 5 > 1: continue
            one(sx + i * (L + .003) + R.uniform(-.004, .004), sy + j * (T + .003), .1 + k * (Hb + .001))
for q in (0, .35, .7): box('ply', sx - .03, sy + q, 0, sx + nx * L + .05, sy + q + .08, .1)
for i in range(7 if KIND == 'red' else 3): one(R.uniform(.1, 1.5), R.uniform(-1.7, -.9), 0)
c = []; K = 28; 
for r_, z in ((.2, .0), (.29, .2), (.275, .2), (.27, .15)): c += [(.75 + r_ * math.cos(6.2832 * k / K), -.62 + r_ * math.sin(6.2832 * k / K), z) for k in range(K)]
add('bucket', c, [(a * K + k, a * K + (k + 1) % K, (a + 1) * K + (k + 1) % K, (a + 1) * K + k) for a in range(3) for k in range(K)]); add('mortar', c[3 * K:], [tuple(range(K))])
if ST != 'low':
    for x in (-1.7, .0, 1.7):
        for y in (.55, 1.35): box('pole', x - .024, y - .024, 0, x + .024, y + .024, 3.4)
        box('pole', x - .02, .5, 1.3, x + .02, 1.4, 1.34)
    for j in range(4): box('ply', -1.95, .58 + j * .19, 1.34, 1.95, .75 + j * .19, 1.38)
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
street(7)
sky('kloofendal_48d_partly_cloudy_puresky', 120, .55); light('SUN', (3.4, -4, 4.2), (0, 0, 0), 3.4, (1, .88, .72), .012)
camera((2.1, -4.7, 1.6), (-.15, 0, 1.22), 31, 0, 5.1, 8)
render(OUT, W, H, SPP, .1)
