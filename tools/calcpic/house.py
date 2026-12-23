"""Photographic house pictures for the calculators, rendered offline with Blender Cycles (CPU).
python house.py -- out.jpg floors finish [w h samples] ; finish: hashemi stone paint graffiti marble cladding glass"""
import bpy, math, random, sys, os
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT, FL, FIN = A[0], int(A[1]), A[2]
W, H, SPP = (int(v) for v in (A[3:6] if len(A) > 5 else (1600, 900, 96)))
HERE = os.path.dirname(os.path.abspath(__file__)); R = random.Random(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

# ---------- materials ----------
def node(nt, t, loc=None, **k):
    n = nt.nodes.new(t)
    for a, v in k.items(): setattr(n, a, v)
    return n
def img(name, data=False):
    i = bpy.data.images.load(f'{HERE}/t/{name}.jpg', check_existing=True)
    if data: i.colorspace_settings.name = 'Non-Color'
    return i
def base(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    return m, nt, nt.nodes['Principled BSDF']
def bevel(nt, p, r, bump=None):
    b = node(nt, 'ShaderNodeBevel', samples=3); b.inputs['Radius'].default_value = r
    if bump: nt.links.new(b.outputs[0], bump.inputs['Normal'])
    else: nt.links.new(b.outputs[0], p.inputs['Normal'])
def pbr(name, tex, size, tint=(1, 1, 1), bump=0.004, rough=1.0, swap=False, vary=0.12, bev=0.012, sat=1.0, streak=0.0):
    m, nt, p = base(name); L = nt.links.new
    g = node(nt, 'ShaderNodeNewGeometry'); v = node(nt, 'ShaderNodeVectorMath', operation='SCALE'); v.inputs[3].default_value = 1 / size
    if swap:
        s, c = node(nt, 'ShaderNodeSeparateXYZ'), node(nt, 'ShaderNodeCombineXYZ'); L(g.outputs['Position'], s.inputs[0])
        L(s.outputs[2], c.inputs[0]); L(s.outputs[2], c.inputs[1]); add = node(nt, 'ShaderNodeMath', operation='ADD'); L(s.outputs[0], add.inputs[0]); L(s.outputs[1], add.inputs[1]); L(add.outputs[0], c.inputs[2]); L(c.outputs[0], v.inputs[0])
    else: L(g.outputs['Position'], v.inputs[0])
    def t(suf, data):
        n = node(nt, 'ShaderNodeTexImage', projection='BOX', projection_blend=0.0); n.image = img(f'{tex}_{suf}', data); L(v.outputs[0], n.inputs[0]); return n
    col = t('c', False); hs = node(nt, 'ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; L(col.outputs[0], hs.inputs['Color'])
    mx = node(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mx.inputs[0].default_value = 1; L(hs.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1); mx.clamp_result = False
    last = mx.outputs[2]
    # large soft stains, so that repeats of the picture are not seen; streak = dust that runs down the wall
    no = node(nt, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 0.45; no.inputs['Detail'].default_value = 6
    mp = node(nt, 'ShaderNodeVectorMath', operation='MULTIPLY'); mp.inputs[1].default_value = (1, 1, 1 - streak); L(g.outputs['Position'], mp.inputs[0]); L(mp.outputs[0], no.inputs['Vector'])
    rg = node(nt, 'ShaderNodeMapRange'); rg.inputs[1].default_value = .3; rg.inputs[2].default_value = .7; rg.inputs[3].default_value = 1 - vary; rg.inputs[4].default_value = 1 + vary * .6; L(no.outputs[0], rg.inputs[0])
    m2 = node(nt, 'ShaderNodeVectorMath', operation='SCALE'); L(last, m2.inputs[0]); L(rg.outputs[0], m2.inputs[3]); L(m2.outputs[0], p.inputs['Base Color'])
    r = t('r', True); mr = node(nt, 'ShaderNodeMath', operation='MULTIPLY', use_clamp=True); mr.inputs[1].default_value = rough; L(r.outputs[0], mr.inputs[0]); L(mr.outputs[0], p.inputs['Roughness'])
    h = t('h', True); b = node(nt, 'ShaderNodeBump'); b.inputs['Distance'].default_value = bump; b.inputs['Strength'].default_value = 1; L(h.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal'])
    if bev: bevel(nt, p, bev, b)
    return m
def plain(name, col, rough=.5, metal=0., bev=.004, **k):
    m, nt, p = base(name); p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    for a, v in k.items(): p.inputs[a.replace('_', ' ')].default_value = v
    if bev: bevel(nt, p, bev)
    return m
def glass(name, tint, refl=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    o, mix, tr, gl, fr = (node(nt, t) for t in ('ShaderNodeOutputMaterial', 'ShaderNodeMixShader', 'ShaderNodeBsdfTransparent', 'ShaderNodeBsdfGlossy', 'ShaderNodeFresnel'))
    tr.inputs[0].default_value = (*tint, 1); gl.inputs['Roughness'].default_value = 0.0; fr.inputs[0].default_value = 1.75 * refl
    # panes are never perfectly flat: reflections bend a little
    no = node(nt, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .9; tc = node(nt, 'ShaderNodeNewGeometry'); L(tc.outputs['Position'], no.inputs['Vector']); b = node(nt, 'ShaderNodeBump'); b.inputs['Distance'].default_value = .006; L(no.outputs[0], b.inputs['Height']); L(b.outputs[0], gl.inputs['Normal'])
    L(fr.outputs[0], mix.inputs[0]); L(tr.outputs[0], mix.inputs[1]); L(gl.outputs[0], mix.inputs[2]); L(mix.outputs[0], o.inputs[0]); return m
def leaf(name, col, rough=.45):
    m, nt, p = base(name); p.inputs['Roughness'].default_value = rough; L = nt.links.new
    oi = node(nt, 'ShaderNodeObjectInfo'); no = node(nt, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3
    r = node(nt, 'ShaderNodeMix', data_type='RGBA'); r.inputs[6].default_value = (*col, 1); r.inputs[7].default_value = (col[0] * 1.9, col[1] * 1.45, col[2] * 1.1, 1); L(no.outputs[0], r.inputs[0]); L(r.outputs[2], p.inputs['Base Color'])
    t = node(nt, 'ShaderNodeBsdfTranslucent'); L(r.outputs[2], t.inputs[0]); mx = node(nt, 'ShaderNodeMixShader'); mx.inputs[0].default_value = .3; L(p.outputs[0], mx.inputs[1]); L(t.outputs[0], mx.inputs[2]); L(mx.outputs[0], nt.nodes['Material Output'].inputs[0]); return m

M = {}
FINISH = dict(
    hashemi=lambda: pbr('main', 'marble_01', 1.5, (1.5, 1.44, 1.3), .01, .85, vary=.05, sat=.72),
    stone=lambda: pbr('main', 'sandstone_blocks_05', 1.9, (1.5, 1.36, 1.1), .03, 1, vary=.08),
    paint=lambda: pbr('main', 'plastered_wall_04', 3, (2.15, 2.0, 1.72), .001, 1, vary=.04, streak=.9),
    graffiti=lambda: pbr('main', 'clay_plaster', 1.6, (2.0, 2.1, 2.05), .006, 1.2, vary=.06, sat=.5, streak=.8),
    marble=lambda: pbr('main', 'marble_01', 2.6, (1.75, 1.85, 2.15), .001, .35, vary=.05, sat=.15),
    cladding=lambda: plain('main', (.50, .51, .52), .38, .7),
    glass=lambda: plain('main', (.10, .14, .17), .5, .2))
M['main'] = FINISH.get(FIN, FINISH['paint'])()
M['accent'] = pbr('accent', 'sandstone_blocks_05', 2.0, (1.25, 1.1, .92), .035, 1, vary=.08) if FIN != 'stone' else pbr('accent', 'marble_01', 1.5, (1.5, 1.44, 1.3), .01, .85, vary=.05, sat=.72)
M['trim'] = pbr('trim', 'white_plaster_02', 2.2, (1.9, 1.86, 1.76), .001, 1, vary=.06, streak=.85)
M['render2'] = pbr('render2', 'plastered_wall_04', 3, (1.75, 1.6, 1.36), .001, 1, vary=.05, streak=.9)
M['render3'] = pbr('render3', 'plastered_wall_04', 3, (1.9, 1.58, 1.24), .001, 1, vary=.05, streak=.9)
M['wood'] = pbr('wood', 'european_walnut_veneer_04', 1.1, (.55, .40, .29), .001, .8, swap=True, vary=.25, bev=.003)
M['frame'] = plain('frame', (.022, .022, .024), .38, .3)
M['iron'] = plain('iron', (.03, .03, .032), .42, .5)
M['glass'] = glass('glass', (.80, .86, .85)); M['rail'] = glass('rail', (.93, .97, .96), .85); M['curtain_glass'] = glass('cg', (.30, .46, .56), 1.7)
M['room'] = plain('room', (.62, .56, .48), .9, bev=0); M['floor'] = plain('floor', (.35, .28, .2), .4, bev=0); M['ceil'] = plain('ceil', (.8, .78, .74), .9, bev=0)
M['asphalt'] = pbr('asphalt', 'clean_asphalt', 4, (1.05, 1.02, 1.0), .006, 1, vary=.2, bev=0)
M['paver'] = pbr('paver', 'concrete_pavement_02', 3.2, (1.35, 1.25, 1.12), .008, 1, vary=.15, bev=0)
M['path'] = pbr('path', 'granite_tile', 2.4, (2.6, 2.4, 2.1), .003, .9, vary=.1, bev=0, sat=.4)
M['soil'] = pbr('soil', 'grass_ground', 2.0, (.75, 1.0, .5), .02, 1, vary=.2, bev=0)
M['curb'] = pbr('curb', 'brushed_concrete', 2, (2.1, 2.05, 1.95), .003, 1, vary=.15); M['curbb'] = pbr('curbb', 'brushed_concrete', 2, (.28, .28, .28), .003, 1, vary=.15)
def cloth():
    m, nt, p = base('cloth'); p.inputs['Base Color'].default_value = (.82, .78, .7, 1); p.inputs['Roughness'].default_value = .9
    t = node(nt, 'ShaderNodeBsdfTranslucent'); t.inputs[0].default_value = (.8, .75, .66, 1); mx = node(nt, 'ShaderNodeMixShader'); mx.inputs[0].default_value = .45
    nt.links.new(p.outputs[0], mx.inputs[1]); nt.links.new(t.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes['Material Output'].inputs[0]); return m
M['cloth'] = cloth()
def glow(name, col, s):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = node(nt, 'ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = s
    nt.links.new(e.outputs[0], node(nt, 'ShaderNodeOutputMaterial').inputs[0]); return m
M['lamp'] = glow('lamp', (1, .72, .42), 14); M['wall_lamp'] = glow('wall_lamp', (1, .7, .4), 6)

# ---------- geometry: boxes gathered per material ----------
geo = {}
def add(mat, vs, fs):
    v, f = geo.setdefault(mat, ([], [])); n = len(v); v.extend(vs); f.extend([tuple(i + n for i in q) for q in fs])
def box(mat, x0, y0, z0, x1, y1, z1):
    x0, x1 = sorted((x0, x1)); y0, y1 = sorted((y0, y1)); z0, z1 = sorted((z0, z1))
    if mat in ('trim', 'concrete'): e = [R.uniform(.001, .004) for _ in range(6)]; x0 -= e[0]; y0 -= e[1]; z0 -= e[2]; x1 += e[3]; y1 += e[4]; z1 += e[5] # never two faces in one plane
    add(mat, [(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)], [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)])
class Face:
    """a wall plane: a runs along it, d is the distance outwards, z is up"""
    def __init__(s, kind, pos): s.k, s.p = kind, pos
    def xy(s, a, d): return (a, s.p - d) if s.k == 'front' else (s.p + d, a) if s.k == 'right' else (s.p - d, a) if s.k == 'left' else (a, s.p + d)
    def box(s, mat, a0, d0, z0, a1, d1, z1): box(mat, *s.xy(a0, d0), z0, *s.xy(a1, d1), z1)
    def quad(s, mat, a0, z0, a1, z1, d): add(mat, [(*s.xy(a, d), z) for a, z in ((a0, z0), (a1, z0), (a1, z1), (a0, z1))], [(0, 1, 2, 3)])
    def joints(s, mat, a0, a1, z0, z1): # shadow gaps between metal panels; mullions and panes of a curtain wall
        if mat != 'main' or FIN not in ('cladding', 'glass'): return
        if FIN == 'glass': s.quad('curtain_glass', a0, z0, a1, z1, .07)
        w, h, k, d = (1.18, .8, .006, .0015) if FIN == 'cladding' else (1.18, FH / 2, .028, .1); i = math.ceil(a0 / w)
        while i * w < a1: s.box('frame', i * w - k, 0, z0, i * w + k, d, z1); i += 1
        i = math.ceil((z0 - G0) / h)
        while G0 + i * h < z1: s.box('frame', a0, 0, G0 + i * h - k, a1, d - .001, G0 + i * h + k); i += 1
    def wall(s, mat, a0, a1, z0, z1, holes=(), t=.3):
        zs = sorted({z0, z1, *(v for h in holes for v in h[2:4] if z0 < v < z1)})
        for lo, hi in zip(zs, zs[1:]):
            a = a0
            for h in sorted(h for h in holes if h[2] < hi - 1e-6 and h[3] > lo + 1e-6):
                if h[0] > a: s.box(mat, a, -t, lo, h[0], 0, hi); s.joints(mat, a, h[0], lo, hi)
                a = max(a, h[1])
            if a < a1: s.box(mat, a, -t, lo, a1, 0, hi); s.joints(mat, a, a1, lo, hi)
    def window(s, h, panes=2, top=0., sill=True, cover=None, g='glass', trim=None):
        a0, a1, z0, z1 = h; d = -.17; f = .055
        for x0, y0, x1, y1 in ((a0, z0, a1, z0 + f), (a0, z1 - f, a1, z1), (a0, z0, a0 + f, z1), (a1 - f, z0, a1, z1)): s.box('frame', x0, d - .04, y0, x1, d + .04, y1)
        for i in range(1, panes): x = a0 + (a1 - a0) * i / panes; s.box('frame', x - .035, d - .03, z0 + f, x + .035, d + .035, z1 - f)
        if top: s.box('frame', a0, d - .03, z1 - top - .03, a1, d + .035, z1 - top + .03)
        for i in range(panes):
            w = (a1 - a0) / panes; x0, x1 = a0 + w * i, a0 + w * (i + 1); tilt = R.uniform(-.004, .004)
            add(g, [(*s.xy(x0, d + tilt), z0), (*s.xy(x1, d - tilt), z0), (*s.xy(x1, d - tilt), z1), (*s.xy(x0, d + tilt), z1)], [(0, 1, 2, 3)])
        if sill: s.box('trim', a0 - .08, -.1, z0 - .07, a1 + .08, .07, z0)
        if trim:
            for q in ((a0 - trim, z1, a1 + trim, z1 + trim), (a0 - trim, z0 - (0 if sill else trim), a0, z1), (a1, z0 - (0 if sill else trim), a1 + trim, z1)): s.box('trim', q[0], -.05, q[1], q[2], .04, q[3])
        c = R.uniform(.18, .34) if cover is None else cover
        for lo, hi in ((a0 - .1, a0 + (a1 - a0) * c), (a1 - (a1 - a0) * c * R.uniform(.7, 1.1), a1 + .1)):
            n = max(8, int((hi - lo) / .022)); ph = R.uniform(0, 6); vs = []
            for i in range(n + 1):
                a = lo + (hi - lo) * i / n; o = -.42 + .045 * math.sin(a * 46 + ph + math.sin(a * 9) * 1.2); vs += [(*s.xy(a, o), z0 - .1), (*s.xy(a, o), z1 + .12)]
            add('cloth', vs, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)])

def rail(face, a0, a1, d, z, h=1.05, sides=True, dback=0., kind='glass'):
    runs = [(a0, d, a1, d)] + ([(a0, dback, a0, d), (a1, dback, a1, d)] if sides else [])
    for p in runs:
        x0, y0 = face.xy(p[0], p[1]); x1, y1 = face.xy(p[2], p[3]); L = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L
        def bar(mat, t0, t1, z0, z1, hw): # axis aligned
            X0, Y0, X1, Y1 = x0 + ux * t0, y0 + uy * t0, x0 + ux * t1, y0 + uy * t1
            box(mat, X0 - (hw if abs(ux) < .5 else 0), Y0 - (hw if abs(uy) < .5 else 0), z0, X1 + (hw if abs(ux) < .5 else 0), Y1 + (hw if abs(uy) < .5 else 0), z1)
        if kind == 'glass':
            n = max(1, round(L / 1.3))
            for i in range(n): bar('rail', L * i / n + .015, L * (i + 1) / n - .015, z + .06, z + h - .03, .006)
            bar('frame', 0, L, z + h - .03, z + h, .022); bar('frame', 0, L, z, z + .07, .022)
        else:
            bar('iron', 0, L, z + h - .04, z + h, .025); bar('iron', 0, L, z + .08, z + .11, .015)
            n = max(1, int(L / .11))
            for i in range(n + 1): bar('iron', L * i / n - .008, L * i / n + .008, z + .1, z + h - .03, .008)

def slats(face, a0, a1, z0, z1, d=.0, w=.055, gap=.022, vertical=True):
    face.box('frame', a0, d - .02, z0, a1, d, z1)
    a = a0
    while a < a1 - .01: face.box('wood', a, d, z0, min(a + w, a1), d + .045 + R.uniform(-.002, .002), z1); a += w + gap

FH, G0 = 3.25, .5
def house():
    top = G0 + FL * FH; par = top + .95
    xL, xR, back = -6.6, 6.6, 11.5
    # ground slab, floors, inner walls: something real is seen through the glass
    for f in range(FL + 1):
        z = G0 + f * FH; box('ceil', xL + .3, .3, z - .28, xR - .3, back - .3, z - .02)
        if f < FL:
            box('floor', xL + .3, .02, z - .02, xR - .3, back - .3, z)
            for x in (-1.75, 1.75): box('room', x - .06, .32, z, x + .06, back - .3, z + FH - .28)
            box('room', xL + .3, 4.6, z, xR - .3, 4.72, z + FH - .28)
            for x, y in ((-4.2, 2.2), (0, 2.2), (4.2, 2.2), (5.2, 7.5)):
                if R.random() < .75: box('lamp', x - .3, y - .3, z + FH - .33, x + .3, y + .3, z + FH - .3)
    F, Rt, Lf = Face('front', 0), Face('right', xR), Face('left', xL)
    glassy, flat = FIN == 'glass', FIN in ('glass', 'cladding')
    # left block: stands forward, stone, tall windows in a pale frame
    B = Face('front', -1.1); x0, x1 = xL, -1.9
    B = Face('front', -1.1)
    holes = [(x0 + .95, x1 - .95, G0 + f * FH + (.12 if f else .35), G0 + f * FH + 2.72) for f in range(FL)]
    B.wall('main' if not glassy else 'main', x0, x1, 0, par, holes)
    for i, h in enumerate(holes): B.window(h, 3, .55, sill=False, trim=.12 if not flat else 0)
    for f in range(1, FL): rail(B, holes[f][0] - .05, holes[f][1] + .05, .06, holes[f][2], .95, sides=False, kind='iron')
    box('main', x1 - .3, -.8, 0, x1, .3, par)
    box('ceil', x0 + .3, -.8, top - .28, x1 - .3, .3, top - .02)
    for f in range(FL): z = G0 + f * FH; box('floor', x0 + .3, -.8, z - .02, x1 - .3, .3, z); box('ceil', x0 + .3, -.8, z + FH - .28, x1 - .3, .3, z + FH - .02)
    # entrance slot: wood slats over the full height with a tall stair window, stone pylon beside it
    C = F
    slot0, slot1 = -1.9, 1.35
    stair = [(-.95, .55, G0 + FH + .25, top - .35)] if FL > 1 else []
    door = (-1.15, .75, G0, G0 + 2.75)
    C.wall('main', slot0, slot1, 0, par, [door] + stair)
    zf = G0 + 2.95
    for a, b in ((slot0, -.95), (.55, slot1)): slats(C, a, b, zf, top + .1)
    if stair: C.window(stair[0], 2, 0, sill=False, cover=.0); [C.box('frame', -.95, -.2, G0 + f * FH - .1, .55, -.1, G0 + f * FH + .1) for f in range(2, FL)]
    slats(C, -.95, .55, zf, G0 + FH + .25); slats(C, -.95, .55, top - .35, top + .1)
    # door: a wide pivot leaf in wood with a long steel pull, glass beside it
    C.box('frame', door[0], -.2, G0, door[0] + .07, -.05, door[3]); C.box('frame', door[1] - .07, -.2, G0, door[1], -.05, door[3]); C.box('frame', door[0], -.2, door[3] - .07, door[1], -.05, door[3])
    slats(C, -1.08, .22, G0 + .02, door[3] - .07, -.16, .1, .008); C.box('frame', .22, -.2, G0, .28, -.05, door[3]); C.quad('glass', .28, G0, .68, door[3] - .07, -.13)
    C.box('chrome', .08, -.06, G0 + .45, .115, -.03, G0 + 2.1)
    C.box('accent', slot0, -.02, 0, door[0] - .0, .12, zf); C.box('accent', door[1], -.02, 0, slot1, .12, zf)
    C.box('trim', slot0 - .0, 0, zf, slot1 + .25, 1.75, zf + .22); C.box('wood', slot0 + .05, .05, zf - .02, slot1 + .18, 1.68, zf) # canopy with a wood underside
    for x in (-1.2, -.2, .8): C.box('lamp', x - .05, .8, zf - .03, x + .05, .9, zf - .021)
    P = 1.35 # stone pylon through all floors and above the roof
    box('accent', P, -1.45, 0, P + .62, .3, par + .55)
    box('trim', P - .05, -1.5, par + .55, P + .67, .35, par + .65)
    # right block: deep balconies between the pylon and a corner frame
    r0, r1 = P + .62, xR
    holes = [(r0 + .45, r1 - .95, G0 + f * FH + .02, G0 + f * FH + 2.6) for f in range(FL)]
    F.wall('main', r0, r1, 0, par, holes)
    for f, h in enumerate(holes): F.window(h, 3 if f else 4, 0, sill=False, trim=0)
    for f in range(1, FL):
        z = G0 + f * FH; box('trim', r0, -1.45, z - .3, r1, 0, z - .005); box('path', r0, -1.4, z - .005, r1 - .05, 0, z + .012); box('wood', r0 + .06, -1.4, z - .315, r1 - .06, -.02, z - .3)
        rail(F, r0 + .02, r1 - .03, 1.42, z + .01)
        for x in (3.2, 5.0): box('lamp', x - .05, -.75, z - .322, x + .05, -.65, z - .316)
    if FL > 1: box('trim', r0, -1.45, top - .3, r1 + .0, 0, top - .02); box('wood', r0 + .06, -1.4, top - .315, r1 - .3, -.02, top - .3); box('main', r1 - .3, -1.45, G0 + FH - .3, r1, 0, top - .02)
    # right side
    side = []
    for f in range(FL):
        z = G0 + f * FH; side += [(1.3, 2.5, z + .85, z + 2.6), (4.3, 6.3, z + .85, z + 2.6), (8.3, 9.4, z + 1.35, z + 2.6)]
    Rt.wall('main', .3, back - .3, 0, par, side)
    for i, h in enumerate(side): Rt.window(h, 1 if i % 3 != 1 else 2, 0, trim=.1 if not flat else 0)
    Lf.wall('main', -.8, back - .3, 0, par); Face('back', back).wall('main', xL, xR, 0, par)
    # base course, string courses, coping
    for face, a, b in ((B, x0 - .04, x1 + .04), (F, r0, r1 + .04), (Rt, 0, back)): face.box('accent', a, 0, 0, b, .05, G0 - .06); face.box('trim', a, 0, G0 - .06, b, .08, G0)
    box('ceil', xL + .3, .3, top - .02, xR - .3, back - .3, top)
    for args in ((x0 - .1, -1.2, x1 + .06, -.7), (r0, -.1, xR + .1, .4), (xR - .4, -.1, xR + .1, back + .1), (xL - .1, -1.2, xL + .4, back + .1), (xL - .1, back - .4, xR + .1, back + .1), (slot0, -.08, slot1, .4)): box('trim', args[0], args[1], par, args[2], args[3], par + .1)
    # roof: stair room, wood pergola, water tank, dish
    box('main', -1.9, 3.2, top, 1.8, 8.5, top + 2.7); box('trim', -2.05, 3.05, top + 2.7, 1.95, 8.65, top + 2.85)
    for x in (2.6, 6.2):
        for y in (.7, 4.0): box('wood', x - .07, y - .07, top, x + .07, y + .07, top + 2.45)
    for y in (.7, 4.0): box('wood', 2.2, y - .05, top + 2.45, 6.6, y + .05, top + 2.63)
    for i in range(15): x = 2.3 + i * .3; box('wood', x, .3, top + 2.63, x + .06, 4.4, top + 2.76)
    # outdoor steps
    for i in range(3): box('path', -2.1, -1.7 - .35 * i, 0, 1.3, -1.35 + .0, G0 - .02 - .165 * i)
    box('path', -1.9, -1.4, 0, 1.35, 0, G0)
    # wall lamps by the door
    for x in (-1.55, 1.05): C.box('iron', x - .06, .12, 1.95 + .3, x + .06, .24, 2.6); C.box('wall_lamp', x - .045, .13, 2.2, x + .045, .23, 2.25)
    for face, a, z in ((Rt, 7.4, G0 + FH + .5),): face.box('iron', a, 0, z - .1, a + .8, .06, z - .05)
M['chrome'] = plain('chrome', (.6, .6, .6), .2, 1)

STAGE = os.environ.get('STAGE', '') # brick, frame, found: the same house while it is being built
def raw():
    top = G0 + FL * FH; xL, xR, back = -6.6, 6.6, 11.5; r0 = 1.97; brick, con = 'brick', 'concrete'
    cols = [(xL, -1.1), (-2.2, -1.1), (-2.2, 0), (1.35, 0), (xR - .3, 0), (xL, 3.8), (xR - .3, 3.8), (xL, 7.6), (xR - .3, 7.6), (xL, back - .3), (-2.2, back - .3), (1.35, back - .3), (xR - .3, back - .3), (-2.2, 3.8), (1.35, 3.8), (-2.2, 7.6), (1.35, 7.6)]
    done = {'found': 0, 'frame': FL - 1}.get(STAGE, FL)
    for x, y in cols:
        if STAGE == 'found': box(con, x - .45, y - .45, -.05, x + .75, y + .75, .22)
        zt = G0 + done * FH + (0 if STAGE in ('found',) else 0)
        box(con, x - .012, y - .012, 0, x + .312, y + .312, zt)
        for dx, dy in ((.05, .05), (.25, .05), (.05, .25), (.25, .25), (.15, .05), (.15, .25)):
            e = .75 + R.uniform(-.06, .06); box('rust', x + dx - .009, y + dy - .009, zt - .1, x + dx + .009, y + dy + .009, zt + e)
        for q in (.15, .4, .62): box('rust', x + .03, y + .03, zt + q, x + .27, y + .27, zt + q + .008)
    for a in ((xL, -1.1, -1.9, -.8), (-1.9, 0, xR, .3), (xL, -1.1, xL + .3, back), (xR - .3, 0, xR, back), (xL, back - .3, xR, back), (xL, 3.8, xR, 4.1), (xL, 7.6, xR, 7.9), (-2.2, -1.1, -1.9, back), (1.35, 0, 1.65, back)): box(con, a[0] - .01, a[1] - .01, 0, a[2] + .01, a[3] + .01, G0 - (.02 if STAGE != 'found' else .12))
    for f in range(1, done + 1):
        z = G0 + f * FH
        for a in ((xL, -1.1, -1.9, 0), (xL, 0, xR, back)): box(con, a[0] - .015, a[1] - .015, z - .2, a[2] + .015, a[3] + .015, z)
        for a in ((xL, -1.1, -1.9, -.8), (-1.9, 0, xR, .3), (xR - .3, 0, xR, back), (xL, -1.1, xL + .3, back)): box(con, a[0] - .013, a[1] - .013, z - .6, a[2] + .013, a[3] + .013, z - .1)
        if f <= FL: box(con, r0, -1.45, z - .2, xR, 0, z - .003)
    if STAGE == 'frame': # the top floor is still on its timber: props, bearers, boards
        z0, z1 = G0 + done * FH, G0 + FL * FH - .2
        for x, y in cols: box('ply', x - .03, y - .03, z0 + .02, x + .33, y + .33, z1 - .3)
        for i in range(16):
            for j in range(13):
                x, y = -6.3 + i * .84, -.8 + j * .98
                if x > -1.9 and y < -.1 and x < r0: continue
                if y > back: continue
                q = R.uniform(-.03, .03); box('ply', x - .04 + q, y - .04, z0, x + .04 + q, y + .04, z1 - .12)
        for j in range(13): y = -.8 + j * .98; box('ply', (xL if y < -.1 else xL) - .15, y - .05, z1 - .12, (-1.8 if y < -.1 else xR + .2) if y < back else xL, y + .05, z1 - .03)
        box('ply', xL - .2, -1.3, z1 - .03, -1.8, 0, z1); box('ply', xL - .2, 0, z1 - .03, xR + .2, back + .1, z1)
        for a in ((xL - .2, -1.32, -1.8, -1.28), (-1.8, -.02, xR + .2, .02), (xR + .16, 0, xR + .2, back)): box('ply', a[0], a[1], z1, a[2], a[3], z1 + .24)
    if STAGE == 'brick':
        F, B, Rt = Face('front', -.02), Face('front', -1.08), Face('right', xR - .02); x0, x1 = xL, -1.9; par = top + .95
        for f in range(FL):
            z = G0 + f * FH; hi = z + FH - .55
            h = (x0 + .95, x1 - .95, z + (.12 if f else .35), z + 2.72); B.wall(brick, x0 + .28, x1 - .28, z, hi, [h], .24); B.box(con, h[0] - .2, -.2, h[3], h[1] + .2, .012, h[3] + .16)
            mid = [(-1.15, .75, z, z + 2.75)] if f == 0 else [(-.95, .55, z if f > 1 else z + .25, hi if f < FL - 1 else z + FH - .55)]
            F.wall(brick, -1.9, 1.36, z, hi, mid, .24); h = (r0 + .45, xR - .95, z + .02, z + 2.6); F.wall(brick, 1.63, xR - .28, z, hi, [h], .24); F.box(con, h[0] - .2, -.2, h[3], h[1] + .2, .012, h[3] + .16)
            side = [(1.3, 2.5, z + .85, z + 2.6), (4.3, 6.3, z + .85, z + 2.6), (8.3, 9.4, z + 1.35, z + 2.6)]; Rt.wall(brick, .28, back - .28, z, hi, side, .24)
            for q in side: Rt.box(con, q[0] - .2, -.2, q[3], q[1] + .2, .012, q[3] + .14)
            Face('left', xL + .02).wall(brick, -.8, back - .28, z, hi, (), .24); box(brick, xL + .3, 5.5, z, xR - .3, 5.62, hi); box(brick, -1.8, .3, z, -1.68, 5.5, hi); box(brick, 1.7, 1.5, z, 1.82, 5.5, hi); box(brick, x1 - .26, -.8, z, x1 - .02, 0, hi)
        B.wall(brick, x0, x1, top, par, (), .12); F.wall(brick, -1.9, xR, top, par, (), .12); Rt.wall(brick, 0, back, top, par, (), .12); Face('left', xL + .02).wall(brick, -1, back, top, par, (), .12)
        box(brick, -1.9, 3.2, top, 1.8, 8.5, top + 2.7); box(con, -2.0, 3.1, top + 2.7, 1.9, 8.6, top + 2.85)
def pile(mat, x, y, rad, h, n=56):
    vs = [(x, y, h)]; fs = []
    for k in range(1, 15):
        t = k / 14
        for i in range(n): a = 6.2832 * i / n; q = rad * t * (1 + .13 * math.sin(a * 3 + x) + .05 * math.sin(a * 7)); vs.append((x + q * math.cos(a), y + q * math.sin(a), h * (1 - t) ** 1.15 + R.uniform(-.012, .012) - .01))
    for i in range(n): fs.append((0, 1 + i, 1 + (i + 1) % n))
    for k in range(13):
        for i in range(n): b = 1 + k * n; fs.append((b + i, b + n + i, b + n + (i + 1) % n, b + (i + 1) % n))
    add(mat, vs, fs)
def stack(x, y, nx, ny, nz):
    for i in range(nx):
        for j in range(ny):
            for k in range(nz if R.random() < .85 else nz - 1): e = R.uniform(-.008, .008); box('loose', x + i * .26 + e, y + j * .13 + e, k * .075, x + i * .26 + .25 + e, y + j * .13 + .12 + e, k * .075 + .068)
def site():
    Y = -6.2; box('sand', -8.6, Y, -.2, 8.6, 30, 0); box('soil', -40, Y, -.2, -8.6, 30, 0); box('soil', 8.6, Y, -.2, 40, 30, 0); box('paver', -60, Y - 2.4, -.2, 60, Y, .02)
    for i in range(120): box('curb' if i % 2 else 'curbb', -60 + i + .006, Y - 2.6, -.2, -60 + i + .994, Y - 2.4, .03)
    box('asphalt', -60, Y - 14, -.35, 60, Y - 2.6, -.13)
    if STAGE == 'empty': # the bare plot, set out with stakes and string (card of the land calculator)
        P = [(-7.6, -5.4), (7.6, -5.4), (7.6, 12), (-7.6, 12)]
        for x, y in P + [(0, -5.4), (-7.6, 3), (7.6, 3)]: box('ply', x - .035, y - .035, 0, x + .035, y + .035, .75)
        for (a, b), (c, d) in zip(P, P[1:] + P[:1]): box('trim', a - .008, b - .008, .6, c + .008, d + .008, .616)
        return
    pile('sand', -5.2, -4.0, 1.7, 1.05); pile('gravel', 6.6, -4.3, 1.4, .8); stack(2.0, -4.6, 6, 4, 11); stack(3.9, -4.4, 4, 4, 7)
    for i in range(9): box('ply', -2.4 + R.uniform(-.1, .1), -4.9 + i * .13, .0, 1.2, -4.8 + i * .13, .06 + .05 * (i % 3))
BLOCK = os.environ.get('BLOCK') # a block of flats that the chosen finish covers from end to end (facade calculator)
def block():
    raw_, flat = FIN in ('bare', 'plaster'), FIN in ('glass', 'cladding'); h1 = 3.1; g = .45; X, D = 8.2, 12.; top = g + FL * h1; par = top + 1.0; F, Rt = Face('front', 0), Face('right', X)
    bays = [(-6.9, -5.3), (-4.1, -1.7), (-.75, .75), (1.7, 4.1), (5.3, 6.9)]; hf, kinds = [], []
    for f in range(FL + 1):
        z = g + f * h1; box('ceil', -X + .3, .3, z - .25, X - .3, D - .3, z - .02)
        if f < FL:
            box('floor', -X + .3, .02, z - .02, X - .3, D - .3, z); box('room', -X + .3, 4.6, z, X - .3, 4.72, z + h1 - .25)
            for x in (-4.7, -1.2, 1.2, 4.7): box('room', x - .05, .32, z, x + .05, 4.6, z + h1 - .25)
            if not raw_:
                for x in (-6.4, -2.9, 0, 2.9, 6.4):
                    if R.random() < .6: box('lamp', x - .22, 2.1, z + h1 - .3, x + .22, 2.5, z + h1 - .27)
            for i, (a, b) in enumerate(bays):
                bal = i in (1, 3) and f > 0 and FIN != 'glass'
                if i == 2 and f == 0: hf.append((-1.0, 1.0, g, g + 2.65)); kinds.append('door'); continue
                if FIN == 'glass': continue # a curtain wall has no windows cut into it
                hf.append((a, b, z + (.02 if bal else 1.05 if i == 2 else .9), z + 2.5)); kinds.append('bal' if bal else 'win')
    F.wall('main', -X, X, 0, par, hf); side = [(y, y + 1.4, g + f * h1 + .9, g + f * h1 + 2.5) for f in range(FL) for y in (1.6, 5.2, 8.8) if FIN != 'glass']; Rt.wall('main', .3, D - .3, 0, par, side)
    Face('left', -X).wall('main', .3, D - .3, 0, par); Face('back', D).wall('main', -X, X, 0, par); box('ceil', -X + .3, .3, top - .02, X - .3, D - .3, top)
    t = 0 if flat or raw_ else .13
    for q, k in zip(hf, kinds):
        if raw_: continue
        if k == 'door':
            F.box('frame', -1, -.2, g, -.93, -.05, q[3]); F.box('frame', .93, -.2, g, 1, -.05, q[3]); F.box('frame', -1, -.2, q[3] - .07, 1, -.05, q[3]); F.box('frame', -.035, -.17, g, .035, -.07, q[3]); F.quad('glass', -.93, g, .93, q[3] - .07, -.12); F.box('frame', -.93, -.16, g + .02, .93, -.08, g + .25)
            for x in (-.12, .12): F.box('chrome', x - .015, -.07, g + .8, x + .015, -.03, g + 1.7)
        else: F.window(q, 3 if k == 'bal' else 2, 0, sill=k != 'bal' and not flat, trim=t if k != 'bal' else 0)
    if not raw_: [Rt.window(q, 2, 0, sill=not flat, trim=t) for q in side]
    for f in range(1, FL):
        z = g + f * h1
        if FIN == 'glass': break
        for a, b in ((-4.45, -1.35), (1.35, 4.45)):
            F.box('concrete' if raw_ else 'trim', a, 0, z - .2, b, 1.25, z - .005)
            if not raw_: F.box('path', a + .03, 0, z - .005, b - .03, 1.2, z + .012); rail(F, a + .03, b - .03, 1.21, z + .01, kind='iron' if FIN in ('hashemi', 'stone', 'graffiti') else 'glass'); F.box('lamp', (a + b) / 2 - .05, .55, z - .212, (a + b) / 2 + .05, .65, z - .203)
    if raw_:
        if FIN == 'bare':
            for f in range(FL + 1): z = g + f * h1; F.box('concrete', -X, 0, z - .55, X, .014, z); Rt.box('concrete', 0, 0, z - .55, D, .014, z)
            for x in (-X, -4.95, -1.4, 1.1, 4.65, X - .3): F.box('concrete', x, 0, 0, x + .3, .016, top)
            for y in (0, 3.9, 7.5, D - .3): Rt.box('concrete', y, 0, 0, y + .3, .016, top)
            for q in hf: F.box('concrete', q[0] - .2, -.1, q[3], q[1] + .2, .012, q[3] + .16)
        box('concrete', -1.6, -1.1, 0, 1.6, 0, g - .02)
    else:
        if not flat: # string course, crown cornice
            for lo, hi, d in ((g + h1 - .3, g + h1 - .1, .1), (top - .12, top + .06, .16), (par - .28, par - .14, .16), (par - .14, par, .28), (par, par + .08, .36)): F.box('trim', -X - d + .02, 0, lo, X + d, d, hi); Rt.box('trim', 0, 0, lo, D, d, hi)
        else: F.box('frame', -X - .03, -.3, par, X + .03, .05, par + .06); Rt.box('frame', 0, -.3, par, D, .05, par + .06)
        F.box('accent' if not flat else 'path', -X - .02, 0, 0, -1.7, .05, g); F.box('accent' if not flat else 'path', 1.7, 0, 0, X + .04, .05, g); Rt.box('accent' if not flat else 'path', 0, 0, 0, D, .05, g)
        P = 'accent' if not flat else 'path'
        for a in (-1.65, 1.0): F.box(P, a, 0, 0, a + .65, .35, g + 3.0)
        F.box(P, -1.65, 0, g + 2.65, 1.65, .35, g + 3.0); F.box('trim', -1.85, 0, g + 3.0, 1.85, 1.3, g + 3.18); F.box('lamp', -.06, .7, g + 2.985, .06, .82, g + 2.996)
        for i in range(3): box('path', -1.6 - .25 * i, -.95 - .3 * i, 0, 1.6 + .25 * i, 0, g - .02 - .145 * i)
    box('main', -1.9, 4, top, 1.9, 9, top + 2.9); box('trim' if not raw_ else 'concrete', -2.05, 3.85, top + 2.9, 2.05, 9.15, top + 3.05)
def pavement():
    Y = -6.2; box('paver', -60, Y - 2.4, -.2, 60, 0, .0); box('soil', -40, 0, -.2, -8.3, 30, 0); box('soil', 8.3, 0, -.2, 40, 30, 0)
    for i in range(120): box('curb' if i % 2 else 'curbb', -60 + i + .006, Y - 2.6, -.2, -60 + i + .994, Y - 2.4, .02)
    box('asphalt', -60, Y - 14, -.35, 60, Y - 2.6, -.13)
    if FIN in ('bare', 'plaster'): pile('sand', -5.6, -3.0, 1.5, .95); stack(4.2, -2.9, 6, 4, 9)
    else:
        for x in (-5.4, 5.4): # long planters
            box('curb', x - 1.7, -2.6, 0, x + 1.7, -1.7, .5); box('soil', x - 1.62, -2.52, .5, x + 1.62, -1.78, .505)
def garden():
    Y = -6.2 # boundary
    box('soil', -40, Y, -.2, 40, 30, 0); box('path', -1.9, Y, 0, 1.3, -2.3, .03); box('path', -7.6, Y, 0, -4.2, -1.3, .02)
    # sidewalk, curb, street
    box('paver', -60, Y - 2.4, -.2, 60, Y, .02)
    x = -60
    i = 0
    while x < 60: box('curb' if i % 2 else 'curbb', x + .006, Y - 2.6, -.2, x + .994, Y - 2.4, .03); x += 1; i += 1
    box('asphalt', -60, Y - 14, -.35, 60, Y - 2.6, -.13)
    # low wall: stone piers, pale coping, black slats between
    def run(a, b):
        n = max(1, round((b - a) / 2.9)); w = (b - a) / n
        for k in range(n + 1): c = a + k * w; box('accent', c - .19, Y - .19, 0, c + .19, Y + .19, 1.75); box('trim', c - .23, Y - .23, 1.75, c + .23, Y + .23, 1.83)
        for k in range(n):
            p, q = a + k * w + .19, a + (k + 1) * w - .19; box('main' if FIN not in ('glass',) else 'trim', p, Y - .1, 0, q, Y + .1, .72); box('trim', p, Y - .14, .72, q, Y + .14, .79)
            for j in range(6): z = .87 + j * .135; box('iron', p, Y - .02, z, q, Y + .02, z + .085)
    run(-4.0, -1.95); run(1.4, 8.4); run(-10.2, -7.8)
    for j in range(11): z = .12 + j * .15; box('iron', -7.6, Y - .025, z, -4.2, Y + .025, z + .1) # car gate
    for y0 in (Y,):
        for k in range(8): a, b = Y + .2 + k * 2.6, Y + .2 + (k + 1) * 2.6; box('main' if FIN != 'glass' else 'trim', 8.3, a, 0, 8.5, b, 1.9); box('trim', 8.24, a, 1.9, 8.56, b, 1.98)

def neighbour(x0, y0, w, d, fl, mat, seed):
    r = random.Random(seed); F, Rt, Lf = Face('front', y0), Face('right', x0 + w), Face('left', x0); hF, hS = [], []; top = fl * 3.05 + 1
    n = max(2, round(w / 3.2)); m = max(2, round(d / 3.4))
    for f in range(fl):
        z = .4 + f * 3.05
        for i in range(n): c = x0 + w * (i + .5) / n; q = r.choice((.6, .6, .8, 1.)); hF.append((c - q, c + q, z + (.1 if q == 1. else .95), z + 2.45))
        for i in range(m): c = y0 + d * (i + .5) / m; hS.append((c - .55, c + .55, z + .95, z + 2.45))
        box('ceil', x0 + .3, y0 + .3, z - .3, x0 + w - .3, y0 + d - .3, z - .05); box('room', x0 + .3, y0 + 3.5, z, x0 + w - .3, y0 + 3.6, z + 2.75)
    F.wall(mat, x0, x0 + w, 0, top, hF); Rt.wall(mat, y0 + .3, y0 + d - .3, 0, top, hS); Lf.wall(mat, y0 + .3, y0 + d - .3, 0, top, hS); box(mat, x0, y0 + d - .3, 0, x0 + w, y0 + d, top); box('ceil', x0 + .2, y0 + .2, top - 1.1, x0 + w - .2, y0 + d - .2, top - 1)
    for h in hF:
        F.window(h, 2, 0, trim=.08)
        if h[1] - h[0] > 1.8: F.box('trim', h[0] - .3, 0, h[2] - .2, h[1] + .3, 1.15, h[2]); rail(F, h[0] - .28, h[1] + .28, 1.12, h[2], 1., kind='iron')
    for f_, hs in ((Rt, hS), (Lf, hS)): [f_.window(h, 2, 0) for h in hs]
    box(mat, x0 + w * .3, y0 + d * .4, top - 1, x0 + w * .6, y0 + d * .75, top + 1.9); box('trim', x0 - .06, y0 - .06, top, x0 + w + .06, y0 + .3, top + .08); box('trim', x0 + w - .3, y0, top, x0 + w + .06, y0 + d, top + .08)

if STAGE or BLOCK:
    M['brick'] = pbr('brick', 'red_brick', 1.75, (1.75, 1.45, 1.3), .008, 1, vary=.12, bev=0); M['loose'] = pbr('loose', 'clay_plaster', .8, (3.2, 1.75, 1.6), .004, 1.2, vary=.35, bev=.004)
    M['concrete'] = pbr('concrete', 'brushed_concrete_2', 2.2, (1.6, 1.65, 1.75), .004, 1, vary=.16, streak=.7, sat=.5); M['rust'] = plain('rust', (.13, .06, .035), .8, .3, bev=0)
    M['ply'] = pbr('ply', 'european_walnut_veneer_04', 1.0, (.95, .85, .62), .002, 1, vary=.3, bev=.003); M['sand'] = pbr('sand', 'clay_plaster', 1.3, (2.9, 2.9, 2.9), .02, 1.4, vary=.12, sat=.75, bev=0); M['gravel'] = pbr('gravel', 'clean_asphalt', .8, (3, 2.8, 2.5), .06, 1, vary=.2, bev=0)
    if BLOCK: M['main'] = {'bare': M['brick'], 'plaster': pbr('mortar', 'plastered_wall_04', 3, (1.5, 1.47, 1.4), .002, 1.2, vary=.1, streak=.85, sat=.2)}.get(FIN, M['main']); block(); pavement()
    else: STAGE == 'empty' or raw(); site()
else: house(); garden()
neighbour(-24.5, .5, 12.5, 14, 3, 'render2', 1); neighbour(12.5, 1.2, 13, 13, 3, 'render3', 2); neighbour(-13, 24, 13, 12, 4, 'render3', 5); neighbour(3.5, 25, 15, 12, 4, 'render2', 6); neighbour(-40, 4, 13, 14, 4, 'render3', 7); neighbour(29, 2, 14, 13, 4, 'render2', 8)
for k, (v, f) in geo.items():
    me = bpy.data.meshes.new(k); me.from_pydata(v, [], f); me.materials.append(M[k]); me.update(); S.collection.objects.link(bpy.data.objects.new(k, me))

# ---------- plants ----------
def lib(n, want):
    with bpy.data.libraries.load(f'{HERE}/a/{n}/{n}.blend') as (s, d): d.objects = [o for o in s.objects if want(o)]
    if 'potted' not in n:
        for o in d.objects: o.modifiers.clear() # a modifier would make every copy a separate mesh
    return [o for o in d.objects if o and o.type == 'MESH']
def put(o, x, y, z, s=1., rot=None):
    c = o.copy(); c.parent = None; c.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(R.uniform(0, 6.28) if rot is None else rot, 4, 'Z') @ Matrix.Diagonal((s, s, s * R.uniform(.92, 1.08) if rot is None else s, 1)); S.collection.objects.link(c); return c
gr = lib('grass_bermuda_01', lambda n: 'grass' in n and 'seedling' not in n)
gr += lib('grass_medium_01', lambda n: ('small' in n or 'tiny' in n) and 'LOD0' in n)
gr = [o for o in gr if .015 < max(o.dimensions) < .3 and len(o.data.polygons) < 400 and o.data.materials and any(n.type == 'TEX_IMAGE' for n in o.data.materials[0].node_tree.nodes)]
print('grass', len(gr), [(o.name, [round(v, 2) for v in o.dimensions]) for o in gr][:6])
def lawn(x0, x1, y0, y1, n):
    for _ in range(n): put(R.choice(gr), R.uniform(x0, x1), R.uniform(y0, y1), 0, R.uniform(.7, 1.25))
if BLOCK and FIN not in ('bare', 'plaster'):
    sh = lib('shrub_02', lambda n: n.endswith('LOD0')); s4 = lib('shrub_04', lambda n: n.endswith('LOD0')); s3 = lib('shrub_03', lambda n: n.endswith('LOD0'))
    for x0 in (-5.4, 5.4):
        for i in range(9): put(R.choice(sh), x0 - 1.4 + i * .35, -2.15 + R.uniform(-.12, .12), .45, R.uniform(.55, .8)); put(R.choice(s4), x0 - 1.4 + i * .35, -2.4, .5, R.uniform(1.2, 1.8))
elif STAGE == 'empty': lawn(-8.4, 8.4, -6.0, 13, 900)
elif not STAGE and not BLOCK:
    sh = lib('shrub_02', lambda n: n.endswith('LOD0')); s4 = lib('shrub_04', lambda n: n.endswith('LOD0')); s3 = lib('shrub_03', lambda n: n.endswith('LOD0'))
    lawn(1.45, 8.2, -6.0, -1.0, 9000); lawn(-4.1, -2.0, -6.0, -1.2, 2800); lawn(6.8, 8.2, -1, 6, 1500)
    for x in [v * .62 + 1.9 for v in range(11)]: put(R.choice(sh), x, -5.55 + R.uniform(-.1, .1), 0, R.uniform(1.05, 1.4))
    for x in (-3.7, -3.1, -2.5): put(R.choice(sh), x, -5.5, 0, 1.1)
    for x in [2.2 + .38 * i for i in range(12)]: put(R.choice(s4), x, -.45 + R.uniform(-.15, .1), 0, R.uniform(1.6, 2.3)); put(R.choice(s3), x + .15, -.8, 0, R.uniform(1.2, 1.8))
    for x in [-6.3 + .35 * i for i in range(12)]:
        if x > -4.1 or True: put(R.choice(s4), x, -1.42, 0, R.uniform(1.6, 2.6))
small = lib('tree_small_02', lambda n: n == 'tree_small_02_LOD1'); isl = lib('island_tree_02', lambda n: n == 'island_tree_02_LOD1'); jac = lib('jacaranda_tree', lambda n: n == 'jacaranda_tree_LOD1')
STAGE or BLOCK or put(small[0], 7.2, -4.0, 0, .72, 1.0); put(isl[0], -11.6, -5.0, 0, 1.25, 2.1); put(isl[0], 12.2, -4.4, 0, 1.3, .4); put(jac[0], -10.5, 15, 0, .62, 0.6); put(jac[0], 13.5, 19, 0, .6, 2.2); put(jac[0], -30, -1, 0, .5, 4.); put(small[0], 21, -5.6, 0, 1.3, 3.)
for n, x, y, s in () if STAGE or BLOCK else (('potted_plant_01', -1.7, -1.15, .9), ('potted_plant_01', 1.1, -1.15, .9)):
    for o in lib(n, lambda k: True): put(o, x, y, G0, s, 0)
for f in range(1, 0 if STAGE or BLOCK else FL):
    for o in lib('potted_plant_02', lambda k: True): put(o, 5.9, -.9, G0 + f * FH + .012, .95, f)
    if f == 1:
        for o in lib('outdoor_table_chair_set_01', lambda k: True): c = o.copy(); c.matrix_world = Matrix.Translation((3.3, -.75, G0 + f * FH + .012)) @ o.matrix_world; S.collection.objects.link(c)
for o in lib('covered_car', lambda k: True): c = o.copy(); c.matrix_world = Matrix.Translation((-14.5, -10., -.13)) @ Matrix.Rotation(math.pi / 2, 4, 'Z') @ o.matrix_world; S.collection.objects.link(c)
for o in lib('street_lamp_01', lambda k: True): put(o, 12.6, -8.1, 0, 1.45, 0)

def palm(x, y, h, seed, s=1.):
    r = random.Random(seed); T, Lf = ([], []), ([], []); bend = r.uniform(-.25, .25)
    c = lambda t: Vector((x + bend * t * t, y + .3 * bend * t, h * t)); N, K = int(h * 14), 14
    for i in range(N + 1):
        t = i / N; p = c(t); rad = (.2 - .05 * t + (.09 * (1 - t) ** 8)) * s * (1 + .09 * (i % 3 == 0))
        T[0].extend([(p.x + rad * math.cos(a), p.y + rad * math.sin(a), p.z) for a in (6.2832 * k / K for k in range(K))])
        if i: b = (i - 1) * K; T[1].extend([(b + k, b + (k + 1) % K, b + K + (k + 1) % K, b + K + k) for k in range(K)])
    crown = c(1.)
    for i in range(46):
        az = i * 2.39996 + r.uniform(-.2, .2); up = math.radians(82 - 118 * (i / 46) ** .85 + r.uniform(-6, 6)); L = r.uniform(2.3, 2.9) * s; droop = r.uniform(.9, 1.25)
        pos = crown.copy(); n = 34; side = Vector((-math.sin(az), math.cos(az), 0)); prev = None
        for j in range(n + 1):
            t = j / n; el = up - droop * t ** 1.4; d = Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el))); pos = pos + d * (L / n); nrm = side.cross(d)
            w = .018 * (1 - t) + .004; q = [pos - side * w, pos + side * w]
            if prev: m = len(Lf[0]); Lf[0].extend([*map(tuple, prev), *map(tuple, q)]); Lf[1].append((m, m + 1, m + 3, m + 2))
            prev = q
            if j < 4: continue
            ll = .62 * s * math.sin(math.pi * min(1, .12 + .86 * t)) ** .7
            for sg in (-1, 1):
                for e in (0, .5):
                    q0 = pos + d * (e * L / n); dd = (side * sg * .8 + d * .62 + nrm * r.uniform(.15, .4)).normalized(); tip = q0 + dd * ll * r.uniform(.85, 1.1) - Vector((0, 0, ll * .28)); mid = q0 + dd * ll * .5; wd = d * .017 * s; m = len(Lf[0])
                    Lf[0].extend(map(tuple, (q0 - wd * .5, q0 + wd * .5, mid + wd, mid - wd, tip))); Lf[1].extend([(m, m + 1, m + 2, m + 3), (m + 3, m + 2, m + 4)])
    for nme, (v, f), mt in (('trunk', T, M['trunk']), ('fronds', Lf, M['frond'])):
        me = bpy.data.meshes.new(nme); me.from_pydata(v, [], f); me.materials.append(mt); me.update(); S.collection.objects.link(bpy.data.objects.new(nme, me))
M['trunk'] = pbr('trunk', 'rough_plaster_brick_02', .9, (.95, .85, .72), .03, 1, bev=0, sat=.5); M['frond'] = leaf('frond', (.045, .085, .022))
palm(-10.4 if BLOCK else -9.6 if STAGE else -8.9, -4.2, 6.6, 3); STAGE or BLOCK or palm(7.5, 1.6, 7.6, 8, .95); palm(-15.5, -7.4, 7.2, 5); palm(15.5, -7.4, 7.0, 6)

# ---------- light, camera ----------
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; e = node(nt, 'ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{HERE}/h/kloofendal_48d_partly_cloudy_puresky.hdr')
mp = node(nt, 'ShaderNodeMapping'); tc = node(nt, 'ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value[2] = math.radians(float(os.environ.get('SKY', 200))); nt.links.new(tc.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value = .55
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.6; sun.angle = .012; sun.color = (1, .87, .70); so = bpy.data.objects.new('sun', sun); S.collection.objects.link(so)
so.rotation_euler = Vector((-.62, .80, -.62)).to_track_quat('-Z', 'Y').to_euler() # from the front right, afternoon
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
hh = G0 + FL * FH + (2.2 if BLOCK else 3); dist = max(14.6, hh * 1.55 + 1)
dist = max(dist, 18.5 + (FL > 3)) if BLOCK else dist
eye = Vector((11.5 if BLOCK else 8.6, -dist - 1.5, 1.75)); aim = Vector((.1, 0, 1.75)); co.location = eye; co.rotation_euler = (aim - eye).to_track_quat('-Z', 'Y').to_euler()
cam.sensor_width = 36; cam.lens = 29; cam.shift_y = .5 * (max(3.1, hh * .5) - 1.75) / dist * cam.lens / 18; cam.dof.use_dof = False
S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 8; c.transparent_max_bounces = 24; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False
S.render.resolution_x, S.render.resolution_y = W, H; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = float(os.environ.get('EXP', .75))
S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 94; S.render.filepath = os.path.abspath(OUT)
if os.environ.get('NIGHT'):
    nt.nodes['Background'].inputs[1].default_value = .06; bc = node(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); bc.inputs[0].default_value = 1; bc.inputs[7].default_value = (.45, .62, 1, 1); nt.links.new(e.outputs[0], bc.inputs[6]); nt.links.new(bc.outputs[2], nt.nodes['Background'].inputs[0]); sun.energy = 0
    def spot(x, y, z, aim, p, a=60):
        l = bpy.data.lights.new('s', 'SPOT'); l.energy = p; l.color = (1, .74, .48); l.spot_size = math.radians(a); l.spot_blend = .8; l.shadow_soft_size = .04; o = bpy.data.objects.new('s', l); S.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (Vector(aim) - o.location).to_track_quat('-Z', 'Y').to_euler()
    for x in (-6.2, -2.3): spot(x, -1.75, .1, (x, -1.2, 9), 900)
    for x in (1.66,): spot(x, -2.1, .1, (x, -1.4, 9), 1100)
    for f in range(FL):
        for x in (3.2, 5.0): spot(x, -.7, G0 + (f + 1) * FH - .34, (x, -.6, 0), 110, 110)
    for x in (-1.2, .8): spot(x, .0 - .85, G0 + 2.88, (x, -.85, 0), 40, 100)
    spot(12.6, -7.6, 5.4, (11, -8.5, 0), 1500, 140); spot(-9, -7.8, 6, (-9, -8.5, 0), 1500, 140)
if os.environ.get('CROP'):
    S.render.use_border = S.render.use_crop_to_border = True; S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = map(float, os.environ['CROP'].split(','))
for a in os.environ.get('HIDE', '').split():
    for o in S.collection.objects:
        if o.name.startswith(a): o.hide_render = True
bpy.ops.render.render(write_still=True)
