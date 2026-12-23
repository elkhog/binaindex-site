"""Shared by all the calculator pictures: materials, boxes, walls with openings, windows, assets, light and render (Blender Cycles, CPU)."""
import bpy, math, random, sys, os
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); R = random.Random(4); M = {}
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

def cloth():
    m, nt, p = base('cloth'); p.inputs['Base Color'].default_value = (.82, .78, .7, 1); p.inputs['Roughness'].default_value = .9
    t = node(nt, 'ShaderNodeBsdfTranslucent'); t.inputs[0].default_value = (.8, .75, .66, 1); mx = node(nt, 'ShaderNodeMixShader'); mx.inputs[0].default_value = .45
    nt.links.new(p.outputs[0], mx.inputs[1]); nt.links.new(t.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes['Material Output'].inputs[0]); return m
def glow(name, col, s):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = node(nt, 'ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = s
    nt.links.new(e.outputs[0], node(nt, 'ShaderNodeOutputMaterial').inputs[0]); return m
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
    def wall(s, mat, a0, a1, z0, z1, holes=(), t=.3):
        zs = sorted({z0, z1, *(v for h in holes for v in h[2:4] if z0 < v < z1)})
        for lo, hi in zip(zs, zs[1:]):
            a = a0
            for h in sorted(h for h in holes if h[2] < hi - 1e-6 and h[3] > lo + 1e-6):
                if h[0] > a: s.box(mat, a, -t, lo, h[0], 0, hi)
                a = max(a, h[1])
            if a < a1: s.box(mat, a, -t, lo, a1, 0, hi)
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

def lib(n, want):
    with bpy.data.libraries.load(f'{HERE}/a/{n}/{n}.blend') as (s, d): d.objects = [o for o in s.objects if want(o)]
    if 'potted' not in n:
        for o in d.objects: o.modifiers.clear() # a modifier would make every copy a separate mesh
    return [o for o in d.objects if o and o.type == 'MESH']
def put(o, x, y, z, s=1., rot=None):
    c = o.copy(); c.parent = None; c.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(R.uniform(0, 6.28) if rot is None else rot, 4, 'Z') @ Matrix.Diagonal((s, s, s * R.uniform(.92, 1.08) if rot is None else s, 1)); S.collection.objects.link(c); return c

def flush():
    for k, (v, f) in geo.items():
        me = bpy.data.meshes.new(k); me.from_pydata(v, [], f); me.materials.append(M[k]); me.update(); S.collection.objects.link(bpy.data.objects.new(k, me))
    geo.clear()
def mesh(name, v, f, mat, smooth=False, link=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(M[mat] if isinstance(mat, str) else mat); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me)
    if link: S.collection.objects.link(o)
    return o
def place(o, m): c = o.copy(); c.parent = None; c.matrix_world = m; S.collection.objects.link(c); return c
def sky(hdr, turn=0, power=1.):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; e = node(nt, 'ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{HERE}/h/{hdr}.hdr')
    mp = node(nt, 'ShaderNodeMapping'); tc = node(nt, 'ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value[2] = math.radians(turn); nt.links.new(tc.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value = power
def light(kind, at, aim, power, col=(1, .9, .78), size=1., size_y=None):
    l = bpy.data.lights.new('l', kind); l.energy = power; l.color = col
    if kind == 'AREA': l.shape = 'RECTANGLE'; l.size = size; l.size_y = size_y or size
    elif kind == 'SUN': l.angle = size
    else: l.shadow_soft_size = size
    o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); return o
def camera(at, aim, lens=35, shift=0, focus=None, fstop=4.):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); S.collection.objects.link(o); S.camera = o; o.location = at; o.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.shift_y = shift; c.clip_start = .02
    if focus: c.dof.use_dof = True; c.dof.focus_distance = focus; c.dof.aperture_fstop = fstop
def render(out, w, h, spp, exposure=0., look='AgX - Medium High Contrast', bounces=8):
    flush(); S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = bounces; c.diffuse_bounces = 5; c.transparent_max_bounces = 24; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False
    S.render.resolution_x, S.render.resolution_y = w, h; S.view_settings.view_transform = 'AgX'; S.view_settings.look = look; S.view_settings.exposure = exposure
    S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 94; S.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)

# ---------- building materials ----------
def steel(D):
    m, nt, p = base('steel'); L = nt.links.new; g = node(nt, 'ShaderNodeTexCoord'); oi = node(nt, 'ShaderNodeObjectInfo'); ad = node(nt, 'ShaderNodeVectorMath', operation='ADD'); L(g.outputs['Object'], ad.inputs[0]); L(oi.outputs['Random'], ad.inputs[1])
    n = node(nt, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 14; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .7; L(ad.outputs[0], n.inputs['Vector'])
    r = node(nt, 'ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .42; e[0].color = (.30, .31, .335, 1); e[1].position = .72; e[1].color = (.27, .125, .06, 1); x = e.new(.55); x.color = (.30, .27, .255, 1); L(n.outputs[0], r.inputs[0])
    # the crests of the ribs are rubbed bright, the valleys between them keep the dark mill scale
    sp = node(nt, 'ShaderNodeVectorMath', operation='MULTIPLY'); sp.inputs[1].default_value = (1, 0, 1); ln = node(nt, 'ShaderNodeVectorMath', operation='LENGTH'); L(g.outputs['Object'], sp.inputs[0]); L(sp.outputs[0], ln.inputs[0])
    q = node(nt, 'ShaderNodeMapRange'); q.inputs[1].default_value = D * .468; q.inputs[2].default_value = D * .525; q.inputs[3].default_value = .38; q.inputs[4].default_value = 1.7; L(ln.outputs[1], q.inputs[0]); k = node(nt, 'ShaderNodeVectorMath', operation='SCALE'); L(r.outputs[0], k.inputs[0]); L(q.outputs[0], k.inputs[3]); L(k.outputs[0], p.inputs['Base Color'])
    mr = node(nt, 'ShaderNodeMapRange'); mr.inputs[1].default_value = .4; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = 1.; mr.inputs[4].default_value = .15; L(n.outputs[0], mr.inputs[0]); L(mr.outputs[0], p.inputs['Metallic']); p.inputs['Roughness'].default_value = .42; return m
def bar(D, L=12.):
    r0, K, step = D * .465, 16, D * .16; n = int(L / step); v, f = [], []; pitch = D * .8
    for i in range(n + 1):
        y = i * step
        for k in range(K):
            a = 2 * math.pi * k / K; c, s = math.cos(a), math.sin(a); half = abs(s)
            q = ((y + (1 if s > 0 else -1) * c * D * .55) / pitch) % 1; rib = max(0, 1 - abs(q - .5) / .24) * min(1, half * 2.2); lon = max(0, 1 - half / .2)
            r = r0 + D * .085 * max(rib ** .6 if rib else 0, lon * .9); v.append((r * c, y, r * s))
        if i: b = (i - 1) * K; f += [(b + k, b + (k + 1) % K, b + K + (k + 1) % K, b + K + k) for k in range(K)]
    o = mesh('bar', v, f, 'steel', True, False); m = len(v) - K
    cap = mesh('cap', [(r0 * .99 * math.cos(6.2832 * k / 24), -.0004, r0 * .99 * math.sin(6.2832 * k / 24)) for k in range(24)], [tuple(range(24))], 'cut', link=False); return o, cap
def paper():
    m, nt, p = base('paper'); L = nt.links.new; uv = node(nt, 'ShaderNodeUVMap'); t = node(nt, 'ShaderNodeTexImage', extension='EXTEND'); t.image = bpy.data.images.load(f'{HERE}/t/bag.png'); L(uv.outputs[0], t.inputs[0])
    g = node(nt, 'ShaderNodeTexCoord'); oi = node(nt, 'ShaderNodeObjectInfo'); ad = node(nt, 'ShaderNodeVectorMath', operation='ADD'); L(g.outputs['Object'], ad.inputs[0]); mul = node(nt, 'ShaderNodeMath', operation='MULTIPLY'); mul.inputs[1].default_value = 40; L(oi.outputs['Random'], mul.inputs[0]); L(mul.outputs[0], ad.inputs[1])
    n = node(nt, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 5; n.inputs['Detail'].default_value = 8; L(ad.outputs[0], n.inputs['Vector'])
    mx = node(nt, 'ShaderNodeMix', data_type='RGBA'); mx.inputs[7].default_value = (.52, .49, .44, 1); r = node(nt, 'ShaderNodeMapRange'); r.inputs[1].default_value = .5; r.inputs[2].default_value = .8; r.inputs[4].default_value = .55; L(n.outputs[0], r.inputs[0]); L(r.outputs[0], mx.inputs[0]); L(t.outputs[0], mx.inputs[6]); L(mx.outputs[2], p.inputs['Base Color'])
    n2 = node(nt, 'ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 9; n2.inputs['Detail'].default_value = 5; n2.inputs['Distortion'].default_value = 1.4; L(ad.outputs[0], n2.inputs['Vector']); b = node(nt, 'ShaderNodeBump'); b.inputs['Distance'].default_value = .012; b.inputs['Strength'].default_value = .7; L(n2.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); p.inputs['Roughness'].default_value = .82; return m
BL, BW, BT = .62, .40, .125
def bag(seed):
    r = random.Random(seed); nx, ny = 34, 24; v, uv = [], []; ph = [r.uniform(0, 6) for _ in range(6)]
    def h(a, b): # pillow: full in the middle, pinched at the ends
        e = (1 - abs(a) ** 7) ** .55 * (1 - abs(b) ** 5) ** .5; return e * (1 + .05 * math.sin(a * 5 + ph[0]) * math.cos(b * 4 + ph[1]) + .03 * math.sin(a * 13 + ph[2] + b * 3))
    for s in (1, -1):
        for j in range(ny + 1):
            for i in range(nx + 1):
                a, b = 2 * i / nx - 1, 2 * j / ny - 1; hh = h(a, b); sq = 1 - .05 * b * b * abs(a) ** 3
                v.append((a * BL / 2 * (1 - .02 * b * b) + .004 * math.sin(b * 7 + ph[3]), b * BW / 2 * sq * (1 + .012 * math.sin(a * 9 + ph[4])), BT / 2 + s * BT / 2 * hh * (1 if s > 0 else .96))); uv.append(((a + 1) / 2, (b + 1) / 2))
    f = []; K = (nx + 1) * (ny + 1)
    for j in range(ny):
        for i in range(nx): q = j * (nx + 1) + i; f += [(q, q + 1, q + nx + 2, q + nx + 1), (K + q, K + q + nx + 1, K + q + nx + 2, K + q + 1)]
    o = mesh('bag', v, f, 'paper', True, False); l = o.data.uv_layers.new(); 
    for lp in o.data.loops: l.data[lp.index].uv = uv[lp.vertex_index]
    return o
BAGS = []
def pallet(x, y, n):
    if not BAGS: BAGS.extend(bag(i) for i in range(7))
    for q in (-.52, 0, .52): box('ply', x - .6, y + q - .05, 0, x + .6, y + q + .05, .1)
    for i in range(7): a = x - .6 + i * .183; box('ply', a, y - .57, .1, a + .1, y + .57, .122)
    # five to a layer, turned round on every other layer so that the stack holds
    la = [(-.31, -.42, 0), (-.31, 0, 0), (-.31, .42, 0), (.24, -.315, 1), (.24, .315, 1)]
    for i in range(n):
        l, s = divmod(i, 5); px, py, t = la[s]; 
        if l % 2: px = -px
        rot = (math.pi / 2 if t else 0) + (math.pi if (px > 0) != bool(t) and not t else 0) * 0 + R.uniform(-.03, .03)
        place(R.choice(BAGS), Matrix.Translation((x + px + R.uniform(-.012, .012), y + py + R.uniform(-.012, .012), .122 + l * BT * .93)) @ Matrix.Rotation(rot + (math.pi if False else 0), 4, 'Z') @ Matrix.Rotation(R.uniform(-.012, .012), 4, 'X'))
