"""python mats.py outdir size samples [key ...] : one small studio picture per building material (Blender Cycles, CPU; pip install bpy==4.5.18, Python 3.11).
Needs studio.hdr beside it: https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_08_1k.hdr (CC0). Final size: 320 40.
No key = every material. Writes <key>.png with a transparent background; pack.py puts them on the tile colour and saves webp."""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); R = random.Random(3); S = None; pi = math.pi

# ---------- scene ----------
def reset():
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; R.seed(3)
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree
    e = nt.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(HERE + '/studio.hdr')
    nt.links.new(e.outputs[0], nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value = .75
def mat(col, rough=.5, metal=0., noise=0., scale=8., bump=0., bscale=40., col2=None, trans=0., ior=1.45, coat=0.):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; L = nt.links.new
    p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    p.inputs['Transmission Weight'].default_value = trans; p.inputs['IOR'].default_value = ior; p.inputs['Coat Weight'].default_value = coat
    tc = nt.nodes.new('ShaderNodeTexCoord')
    if noise or col2:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 8; L(tc.outputs['Object'], n.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB'); a, b = r.color_ramp.elements; a.position = .35; b.position = .65
        a.color = (*(col2 or [c * (1 - noise) for c in col]), 1); b.color = (*col, 1); L(n.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color'])
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bscale; n.inputs['Detail'].default_value = 6; L(tc.outputs['Object'], n.inputs['Vector'])
        b = nt.nodes.new('ShaderNodeBump'); b.inputs['Distance'].default_value = bump; L(n.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal'])
    return m
def clear(tint):
    """window glass without noise: see-through plus a mirror reflection"""
    m = bpy.data.materials.new('g'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new; o, x, t, g, f = (nt.nodes.new(k) for k in ('ShaderNodeOutputMaterial', 'ShaderNodeMixShader', 'ShaderNodeBsdfTransparent', 'ShaderNodeBsdfGlossy', 'ShaderNodeFresnel'))
    t.inputs[0].default_value = (*tint, 1); g.inputs['Roughness'].default_value = .02; f.inputs[0].default_value = 1.5; L(f.outputs[0], x.inputs[0]); L(t.outputs[0], x.inputs[1]); L(g.outputs[0], x.inputs[2]); L(x.outputs[0], o.inputs[0]); return m
def terrazzo():
    m = mat((.8, .78, .74), .25); nt = m.node_tree; L = nt.links.new; tc = nt.nodes.new('ShaderNodeTexCoord')
    v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 9; L(tc.outputs['Object'], v.inputs['Vector'])
    s = nt.nodes.new('ShaderNodeSeparateColor'); L(v.outputs['Color'], s.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements; e[0].color = (.75, .7, .62, 1); e[1].position = .3; e[1].color = (.35, .3, .27, 1)
    for q, c in ((.5, (.85, .82, .76)), (.68, (.55, .3, .2)), (.82, (.12, .12, .13))): x = e.new(q); x.color = (*c, 1)
    L(s.outputs[0], r.inputs[0]); v2 = nt.nodes.new('ShaderNodeTexVoronoi'); v2.feature = 'DISTANCE_TO_EDGE'; v2.inputs['Scale'].default_value = 9; L(tc.outputs['Object'], v2.inputs['Vector'])
    g = nt.nodes.new('ShaderNodeMath'); g.operation = 'GREATER_THAN'; g.inputs[1].default_value = .07; L(v2.outputs[0], g.inputs[0])
    x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = (.82, .8, .75, 1); L(g.outputs[0], x.inputs[0]); L(r.outputs[0], x.inputs[7]); L(x.outputs[2], nt.nodes['Principled BSDF'].inputs['Base Color']); return m
def marble(base=(.88, .87, .85), vein=(.4, .36, .33)):
    m = mat(base, .12); nt = m.node_tree; L = nt.links.new; tc = nt.nodes.new('ShaderNodeTexCoord'); w = nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = .55; w.inputs['Distortion'].default_value = 9; w.inputs['Detail'].default_value = 5
    w.bands_direction = 'DIAGONAL'; L(tc.outputs['Object'], w.inputs['Vector']); r = nt.nodes.new('ShaderNodeValToRGB'); a, b = r.color_ramp.elements; a.color = (*vein, 1); b.color = (*base, 1); b.position = .16
    L(w.outputs[0], r.inputs[0]); L(r.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color']); return m

# ---------- geometry ----------
def obj(me, m, smooth=False, at=(0, 0, 0), rot=(0, 0, 0)):
    o = bpy.data.objects.new('o', me); me.materials.append(m); S.collection.objects.link(o); o.location = at; o.rotation_euler = rot
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def mesh(v, f, m, smooth=False, **k):
    me = bpy.data.meshes.new('m'); me.from_pydata(v, [], f); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return obj(me, m, smooth, **k)
def bev(o, w, n=3):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = n; b.limit_method = 'ANGLE'; o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); b.harden_normals = True; return o
def box(m, sx, sy, sz, at=(0, 0, 0), rot=(0, 0, 0), b=.02):
    """box standing on z = at.z"""
    x, y = sx / 2, sy / 2; v = [(i, j, k) for k in (0, sz) for j in (-y, y) for i in (-x, x)]
    o = mesh(v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], m, at=at, rot=rot); return bev(o, b) if b else o
def lathe(m, prof, at=(0, 0, 0), rot=(0, 0, 0), n=64, smooth=True, sx=1, sy=1):
    """prof: (radius, z) points, spun round z"""
    v = [(r * math.cos(2 * pi * i / n) * sx, r * math.sin(2 * pi * i / n) * sy, z) for r, z in prof for i in range(n)]
    f = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(prof) - 1) for i in range(n)] + [tuple(range(n)), tuple(range((len(prof) - 1) * n, len(prof) * n))]
    o = mesh(v, f, m, smooth, at=at, rot=rot); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = .6; return o
def cyl(m, r, h, at=(0, 0, 0), rot=(0, 0, 0), b=.01, n=48): return lathe(m, [(r - b, 0), (r, b), (r, h - b), (r - b, h)], at, rot, n)
def ring(m, r0, r1, h, at=(0, 0, 0), rot=(0, 0, 0), n=72):
    v = [(r * math.cos(2 * pi * i / n), r * math.sin(2 * pi * i / n), z) for r, z in ((r0, 0), (r1, 0), (r1, h), (r0, h)) for i in range(n)]
    o = mesh(v, [(a * n + i, a * n + (i + 1) % n, (a + 1) % 4 * n + (i + 1) % n, (a + 1) % 4 * n + i) for a in range(4) for i in range(n)], m, True, at=at, rot=rot); o.modifiers.new('e', 'EDGE_SPLIT').split_angle = .6; return o
def tube(m, pts, r, res=3, cyc=False, **k):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = cyc; s.use_smooth = True
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    c.materials.append(m); o = bpy.data.objects.new('t', c); S.collection.objects.link(o)
    for a, v in k.items(): setattr(o, a, v)
    return o
def extr(m, loops, h, at=(0, 0, 0), rot=(0, 0, 0), b=0):
    """2D outline with holes (each loop = xy points), pushed up along z by h"""
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = h / 2
    for l in loops:
        s = c.splines.new('POLY'); s.points.add(len(l) - 1); s.use_cyclic_u = True
        for p, q in zip(s.points, l): p.co = (*q, 0, 1)
    o = bpy.data.objects.new('x', c); S.collection.objects.link(o); d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); bpy.data.objects.remove(o); me.transform(Matrix.Translation((0, 0, h / 2)))
    me.materials.clear(); q = obj(me, m, at=at, rot=rot); return bev(q, b, 2) if b else q
def rect(x0, y0, x1, y1, r=0, n=5):
    if not r: return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    return [(cx + r * math.cos(a0 + pi / 2 * i / n), cy + r * math.sin(a0 + pi / 2 * i / n)) for cx, cy, a0 in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, pi / 2), (x0 + r, y0 + r, pi), (x1 - r, y0 + r, 1.5 * pi)) for i in range(n + 1)]
def circ(x, y, r, n=32): return [(x + r * math.cos(2 * pi * i / n), y + r * math.sin(2 * pi * i / n)) for i in range(n)]
def loft(m, secs, at=(0, 0, 0), rot=(0, 0, 0), n=48, p=2.4, cap=True):
    """sections (z, cx, cy, half-width x, half-length y): rounded sanitary shapes"""
    v = []
    for z, cx, cy, a, b in secs:
        for i in range(n): t = 2 * pi * i / n; c, s = math.cos(t), math.sin(t); v.append((cx + a * math.copysign(abs(c) ** (2 / p), c), cy + b * math.copysign(abs(s) ** (2 / p), s), z))
    f = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(secs) - 1) for i in range(n)] + ([tuple(range(n)), tuple(range((len(secs) - 1) * n, len(secs) * n))] if cap else [])
    o = mesh(v, f, m, True, at=at, rot=rot); o.modifiers.new('e', 'EDGE_SPLIT').split_angle = .9; return o
def text(s, size, m, at, rot, ext=.004):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = ext; c.offset = size * .02; c.materials.append(m); o = bpy.data.objects.new('t', c); S.collection.objects.link(o); o.location = at; o.rotation_euler = rot; return o
def group(objs, at=(0, 0, 0), rot=(0, 0, 0)):
    e = bpy.data.objects.new('e', None); S.collection.objects.link(e); e.location = at; e.rotation_euler = rot
    for o in objs: o.parent = e
    return e

# ---------- colours ----------
steel = lambda: mat((.20, .19, .19), .45, .85, col2=(.17, .10, .07), scale=5, bump=.004)
alu = lambda: mat((.80, .81, .83), .28, 1.)
chrome = lambda: mat((.86, .87, .9), .06, 1.)
white = lambda: mat((.87, .87, .86), .1, coat=.6)
plastic = lambda c=(.86, .86, .85): mat(c, .32)
conc = lambda c=(.42, .41, .39): mat(c, .9, noise=.22, scale=6, bump=.02, bscale=30)

# ---------- materials ----------
def rebar():
    m = steel(); n = 14; L = 5.2; r = .15
    prof = []; z = 0
    while z < L: prof += [(r, z), (r, z + .07), (r * 1.17, z + .095), (r * 1.17, z + .125), (r, z + .15)]; z += .15
    k = 0
    for row, c in enumerate((5, 4, 3)):
        for i in range(c):
            lathe(m, prof, at=((i - (c - 1) / 2) * r * 2.36, R.uniform(-.25, .1), r * 1.17 + row * r * 2.05), rot=(-pi / 2, R.uniform(0, 3), 0), n=20); k += 1
    w = mat((.05, .05, .05), .5, .6)
    for y in (.9, 3.4): tube(w, [(-.88, y, .02), (.88, y, .02), (.4, y, 1.02), (-.4, y, 1.02)], .025, cyc=True)
    return dict(az=32, el=26)
def coil_wire(m, r0=.75, layers=4, turns=9, r=.055, tilt=True, tie=None):
    pts = []
    for l in range(layers):
        for i in range(turns * 40): a = 2 * pi * i / 40; t = i / (turns * 40); t = t if l % 2 == 0 else 1 - t; pts.append(((r0 + l * r * 1.75 + .012 * math.sin(a * 2.3 + l)) * math.cos(a), (r0 + l * r * 1.75) * math.sin(a), t * turns * r * 2.05))
    o = [tube(m, pts, r, 3)]; H = turns * r * 2.05; r1 = r0 + layers * r * 1.75
    if tie:
        for k in range(3):
            a = 2 * pi * k / 3 + .5; c, s = math.cos(a), math.sin(a); q = [(r0 - .08, -.07), (r1 + .03, -.07), (r1 + .03, H + .03), (r0 - .08, H + .03)]; o.append(tube(tie, [(x * c, x * s, z) for x, z in q], .03, cyc=True))
    return o, r1, H
def coils():
    o, r1, H = coil_wire(steel(), .8, 5, 11, .065, tie=mat((.05, .05, .05), .5, .6)); group(o, (0, 0, .06)); return dict(az=25, el=38)
def bag(m, band, label, powder, text_col=(1, 1, 1)):
    n, k = 34, 24; W, H, T = 1.5, 2.1, .52; v = []; f = []
    def th(u, w): e = (max(0, 1 - abs(u) ** 5) * max(0, 1 - abs(w) ** 7)) ** .42; return T / 2 * e * (1 + .05 * math.sin(u * 7 + w * 3) + .04 * math.sin(w * 11))
    for s in (-1, 1):
        for j in range(n + 1):
            for i in range(k + 1): u, w = 2 * i / k - 1, 2 * j / n - 1; v.append((u * W / 2 * (1 - .035 * (1 - w * w)), s * th(u, w), (w + 1) / 2 * H))
    q = (n + 1) * (k + 1)
    for s in (0, 1): f += [tuple(s * q + x for x in (j * (k + 1) + i, j * (k + 1) + i + 1, (j + 1) * (k + 1) + i + 1, (j + 1) * (k + 1) + i)) for j in range(n) for i in range(k)]
    a = mesh(v, f, m, True); a.data.materials.append(band)
    for pl in a.data.polygons:
        z = pl.center.z / H
        if .30 < z < .62 or .90 < z < .94: pl.material_index = 1
    b = text(label, .3, mat(text_col, .6), (0, -T / 2 * 1.06 - .01, .46 * H), (pi / 2, 0, 0), .02); group([a, b], (0, 0, .03), (-.1, 0, 0))
    heap(powder, .62, .34, (.72, -.75, 0), 0); return dict(az=-24, el=16)
def heap(m, r, h, at=(0, 0, 0), rough=.03):
    n, k = 60, 26; v = [(0, 0, h)]; f = []; ph = [R.uniform(0, 6) for _ in range(4)]
    for j in range(1, k + 1):
        t = j / k
        for i in range(n): a = 2 * pi * i / n; rr = r * t * (1 + .06 * math.sin(3 * a + ph[0]) + .04 * math.sin(5 * a + ph[1])); z = h * ((1 - t) ** 1.0 * .9 + .1 * (1 - t * t)) * (1 - .06 * math.exp(-20 * t * t)); v.append((rr * math.cos(a), rr * math.sin(a), max(0, z + R.uniform(-1, 1) * rough * h * (1 - t))))
    f = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + j * n + i, 1 + (j + 1) * n + i, 1 + (j + 1) * n + (i + 1) % n, 1 + j * n + (i + 1) % n) for j in range(k - 1) for i in range(n)]
    return mesh(v, f, m, True, at=at)
def cement(): return bag(mat((.52, .40, .27), .8, noise=.12, bump=.01, bscale=12), mat((.05, .16, .32), .6), 'CEMENT', mat((.30, .30, .30), .95, bump=.01))
def cement_white(): return bag(mat((.85, .85, .83), .7, bump=.01, bscale=12), mat((.02, .33, .55), .6), 'WHITE\nCEMENT', mat((.9, .9, .88), .95, bump=.01))
def gypsum(): return bag(mat((.85, .83, .78), .7, bump=.01, bscale=12), mat((.55, .10, .06), .6), 'GYPSUM', mat((.88, .85, .79), .95, bump=.01))
def bricks(L, D, H, cols, rows):
    m = mat((.50, .15, .065), .85, col2=(.36, .10, .045), scale=5, bump=.012, bscale=40); s = .1; L, D, H = L * s, D * s, H * s; t = .1; g = .05
    cw = (D - 2 * t * .8 - (cols - 1) * g) / cols; ch = (H - 2 * t * .8 - (rows - 1) * g) / rows; holes = [rect(-D / 2 + t * .8 + i * (cw + g), t * .8 + j * (ch + g), -D / 2 + t * .8 + i * (cw + g) + cw, t * .8 + j * (ch + g) + ch, .03, 3) for i in range(cols) for j in range(rows)]
    def one(at, rz): return extr(m, [rect(-D / 2, 0, D / 2, H, .03, 3)] + holes, L, at=at, rot=(pi / 2, 0, rz), b=.006)
    one((-D * .54, 0, 0), 0); one((D * .54, .06, 0), .02); one((0, .1, H + .01), -.06); return dict(az=33, el=24)
def brick6(): return bricks(19, 9, 6, 3, 2)
def brick12(): return bricks(19, 9, 12, 2, 3)
def brick25(): return bricks(25, 12, 12, 3, 3)
def panel(m, w, h, x, y, lean=.2, t=.05, rz=0, b=.008): return box(m, w, t, h, at=(x, y, 0), rot=(-lean, 0, rz), b=b)
def tile_wall():
    a = mat((.83, .81, .76), .1, coat=.5); d = mat((.10, .33, .42), .12, coat=.5); e = mat((.86, .85, .81), .1, coat=.5)
    panel(a, 1.1, 2.2, -.35, .35, .2); panel(d, 1.1, 2.2, .35, -.1, .2)
    pt = mat((.86, .84, .78), .15)
    for j in range(5):
        for i in range(3): z = .33 + j * .39; q = extr(pt, [[(0, .16), (.13, 0), (0, -.16), (-.13, 0)]], .012, at=(.35 + (i - 1) * .33, -.1 + math.sin(.2) * z - .028 - .012, z * math.cos(.2)), rot=(pi / 2 - .2, 0, 0))
    return dict(az=-22, el=16)
def tile_floor():
    a = mat((.62, .50, .37), .25, col2=(.50, .39, .28), scale=2.2)
    for i in range(4): box(a, 2, 2, .09, at=(i * .02, i * .01, i * .1), rot=(0, 0, .03 * (i % 2)), b=.012)
    panel(mat((.66, .54, .41), .25, col2=(.54, .43, .31), scale=2.2), 2, 2, 0, .8, .22, .09); return dict(az=-26, el=26)
def porcelain(): m = marble(); panel(m, 1.2, 2.4, -.42, .4, .18); panel(marble((.10, .11, .13), (.75, .72, .66)), 1.2, 2.4, .5, -.05, .18); return dict(az=-20, el=14)
def tile_marble():
    m = terrazzo()
    for i in range(3): box(m, 2, 2, .14, at=(0, 0, i * .15), rot=(0, 0, .02 * i), b=.012)
    panel(m, 2, 2, 0, .85, .24, .14); return dict(az=-26, el=26)
def billets():
    m = mat((.72, .73, .75), .38, 1., bump=.003, bscale=15); r = .36
    for row, c in enumerate((3, 2, 1)):
        for i in range(c): cyl(m, r, 3.2, at=((i - (c - 1) / 2) * 2 * r, R.uniform(-.12, .12), r + row * r * 1.73), rot=(-pi / 2, 0, 0), b=.03)
    return dict(az=32, el=20)
def alu_wire(): o, r1, H = coil_wire(alu(), .75, 4, 9, .075, tie=mat((.03, .12, .3), .5)); group(o, (0, 0, .08)); return dict(az=25, el=38)
def sheetroll(m, r0, r1, h, at, tail=True):
    o = [ring(m, r0, r1, h)]; d = mat((.25, .25, .27), .4, 1.)
    for i in range(6): r = r0 + (r1 - r0) * (i + .7) / 6.4; o.append(tube(d, [(r * math.cos(2 * pi * j / 60), r * math.sin(2 * pi * j / 60), h) for j in range(60)], .006, 1, True))
    return group(o, at, (pi / 2, 0, 0))
def cradle(w, y0, y1):
    m = mat((.42, .26, .13), .8, noise=.3, scale=4)
    for y in (y0, y1):
        box(m, w, .16, .14, at=(0, y, 0)); [box(m, .3, .16, .16, at=(s * w * .36, y, .13), rot=(0, -s * .5, 0)) for s in (-1, 1)]
def alu_coil(): sheetroll(alu(), .42, 1.15, 1.5, (0, .75, 1.26)); cradle(1.9, -.45, .45); return dict(az=36, el=18)
def alu_coil6(): sheetroll(mat((.70, .71, .73), .42, 1.), .42, 1.0, .95, (0, .5, 1.1)); cradle(1.8, -.3, .3); panel(mat((.74, .75, .77), .4, 1.), 1.5, 1.6, 1.35, .75, .25, .06, -.2); return dict(az=30, el=18)
def alu_strip():
    for i, (y, r) in enumerate(((.95, 1.1), (.4, 1.1), (-.15, 1.1), (-.7, 1.1))): sheetroll(alu(), .5, r, .26, (0, y, 1.2))
    cradle(1.9, -.6, .6); return dict(az=42, el=18)
def section(m):
    def prof(k):
        if k == 0: return [rect(-.42, -.3, .42, .3), rect(-.36, -.24, -.04, .24), rect(.03, -.24, .36, .24)]
        if k == 1: return [[(-.42, -.3), (.42, -.3), (.42, .3), (.34, .3), (.34, -.22), (.04, -.22), (.04, .2), (-.04, .2), (-.04, -.22), (-.34, -.22), (-.34, .3), (-.42, .3)]]
        return [rect(-.3, -.3, .3, .3), rect(-.235, -.235, .235, .235)]
    for k, (x, z, y) in enumerate(((-.47, .3, 0), (.47, .3, -.35), (0, .905, -.1))): extr(m, prof((k + 0) % 3), 3.4, at=(x, 1.7 + y, z), rot=(pi / 2, 0, 0), b=.006)
    return dict(az=30, el=24)
def alu_section(): return section(alu())
def alu_section_color(): return section(mat((.10, .045, .022), .32, .75))
def window(kind):
    w = plastic(); g = clear((.45, .68, .80)); W, H = 2.2, 2.0; blk = mat((.04, .04, .04), .4)
    def frame(W, H, t, d, x=0, y=0, z=0): return extr(w, [rect(-W / 2, 0, W / 2, H), rect(-W / 2 + t, t, W / 2 - t, H - t)], d, at=(x, y + d / 2, z), rot=(pi / 2, 0, 0), b=.015)
    pane = lambda W, H, x, y, z: box(g, W, .02, H, at=(x, y, z), b=0)
    frame(W, H, .13, .34)
    if kind == 'slide':
        s = W / 2; frame(s, H - .2, .13, .11, -s / 2 + .12, -.06, .1); pane(s - .2, H - .4, -s / 2 + .12, -.06, .2); frame(s, H - .2, .13, .11, s / 2 - .42, .07, .1); pane(s - .2, H - .4, s / 2 - .42, .07, .2); box(blk, .05, .05, .3, at=(.08, -.14, .85))
    else:
        s = W / 2 - .1; frame(s, H - .2, .13, .12, -s / 2, 0, .1); pane(s - .2, H - .4, -s / 2, 0, .2)
        q = [frame(s, H - .2, .13, .12, -s / 2, 0, 0), pane(s - .2, H - .4, -s / 2, 0, .1), box(blk, .05, .06, .34, at=(-s + .07, -.1, .75))]; group(q, (W / 2 - .1, -.1, .1), (0, 0, 1.05))
    return dict(az=-24, el=12)
def upvc_slide(): return window('slide')
def upvc_hinge(): return window('hinge')
def gyp(c, e=(.80, .79, .76)):
    f, core = mat(c, .85, noise=.06), mat((.88, .87, .84), .95)
    for i in range(6): box(core, 2.9, 1.5, .06, at=(R.uniform(-.03, .03), 0, i * .088), b=.006); box(f, 2.9, 1.52, .014, at=(R.uniform(-.03, .03), 0, i * .088 + .062), b=0)
    o = [box(core, 1.5, .07, 2.3, b=.006), box(f, 1.52, .015, 2.3, at=(0, -.045, 0), b=0)]; group(o, (.1, .95, 0), (-.12, 0, 0)); return dict(az=-28, el=22)
def gyp_std(): return gyp((.52, .51, .48))
def gyp_fire(): return gyp((.72, .28, .27))
def gyp_moist(): return gyp((.22, .48, .33))
def foam():
    m = mat((.90, .91, .92), .8, bump=.02, bscale=55)
    for i in range(4): box(m, 2.4, 1.3, .3, at=(R.uniform(-.06, .06), 0, i * .31), rot=(0, 0, R.uniform(-.03, .03)), b=.015)
    panel(m, 1.3, 2.0, 1.0, -.95, -.0, .2, .5); return dict(az=-30, el=24)
def membrane():
    m = mat((.022, .022, .024), .7, bump=.012, bscale=60); g = mat((.05, .05, .055), .5)
    def roll(at, rot):
        pts = [(.10 + .40 * t / 220) for t in range(221)]; o = []
        v = []; n = 220; h = 1.9
        for i in range(n + 1): a = i / n * 2 * pi * 5; r = pts[i]; v += [(r * math.cos(a), r * math.sin(a), 0), (r * math.cos(a), r * math.sin(a), h)]
        q = mesh(v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], m, True); s = q.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05; o.append(q)
        for z in (.3, 1.5): o.append(ring(mat((.75, .28, .03), .5), .505, .52, .16, at=(0, 0, z)))
        return group(o, at, rot)
    roll((-.55, .4, 0), (0, 0, 0)); roll((.52, .5, 0), (0, 0, 1)); roll((1.0, -.75, .52), (0, -pi / 2, .15)); return dict(az=-24, el=30)
def bucket(body, lid, paint, tool=None, open_=True, tag=(.9, .9, .9)):
    b = plastic(body); H = 1.75; lathe(b, [(.62, 0), (.66, .03), (.76, H - .22), (.80, H - .21), (.80, H - .17), (.77, H - .16), (.775, H - .1), (.81, H - .09), (.81, H), (.76, H), (.75, H - .2), (.0001, H - .2)])
    lathe(mat(tag, .5), [(.703, .42), (.711, .42), (.746, 1.12), (.738, 1.12)]); lathe(plastic(lid), [(.7105, .5), (.7165, .5), (.727, .72), (.722, .72)])
    if open_: cyl(mat(paint, .12, coat=.5), .752, .04, at=(0, 0, H - .16)); l = lathe(plastic(lid), [(.0001, 0), (.8, 0), (.83, .02), (.83, .11), (.79, .11), (.78, .06), (.0001, .06)], at=(-.95, .55, .82), rot=(1.25, 0, .5))
    else: lathe(plastic(lid), [(.83, H - .06), (.84, H - .05), (.84, H + .05), (.80, H + .07), (.74, H + .07), (.72, H + .03), (.0001, H + .03)])
    tube(mat((.6, .6, .62), .3, 1.), [(.82 * math.cos(a), -.82 * math.sin(a) * .95 - .02, H - .15 - .62 * math.sin(a)) for a in [pi * i / 24 for i in range(25)]], .018)
    if tool == 'roller':
        o = [cyl(mat(paint, .9, bump=.03, bscale=40), .19, 1.0, at=(-.5, 0, .19), rot=(0, pi / 2, 0), b=.03), tube(mat((.6, .6, .62), .3, 1.), [(.5, 0, .19), (.64, 0, .19), (.64, -.42, .19), (0, -.46, .19), (0, -.75, .19)], .025), cyl(plastic((.75, .22, .03)), .07, .62, at=(0, -.72, .19), rot=(pi / 2, 0, 0), b=.03)]; group(o, (.72, -.95, 0), (0, 0, .75))
    if tool == 'brush':
        o = [box(plastic((.42, .24, .1)), .16, .85, .09, at=(0, -.62, .06), b=.04), box(mat((.75, .72, .65), .3, 1.), .52, .24, .14, at=(0, -.12, .04)), box(mat(paint, .8, bump=.03, bscale=50), .5, .5, .13, at=(0, .24, .045), b=.05)]; group(o, (.8, -.85, 0), (0, 0, .7))
    if tool == 'trowel':
        o = [box(mat((.75, .75, .77), .25, 1.), .5, 1.3, .025, b=.005), tube(alu(), [(0, .35, .02), (0, .35, .2), (0, -.35, .2), (0, -.35, .02)], .03), cyl(plastic((.75, .22, .03)), .075, .62, at=(0, .31, .24), rot=(pi / 2, 0, 0), b=.03)]; group(o, (.85, -.85, 0), (0, 0, .75))
    return dict(az=-10, el=26)
def paint_int(): return bucket((.86, .86, .85), (.05, .25, .5), (.88, .87, .83), 'roller', tag=(.1, .42, .68))
def paint_ext(): return bucket((.86, .86, .85), (.6, .22, .03), (.70, .44, .22), 'brush', tag=(.78, .36, .06))
def paint_tex(): bucket((.86, .86, .85), (.2, .2, .2), (.72, .66, .55), 'trowel', tag=(.42, .33, .22)); return dict(az=-10, el=26)
def paint_thermal(): return bucket((.86, .86, .85), (.65, .06, .04), (.9, .9, .9), 'roller', tag=(.72, .1, .06))
def paint_rubber(): return bucket((.05, .05, .055), (.03, .03, .03), (.02, .02, .022), 'brush', tag=(.03, .30, .5))
def glass(th, n, holes):
    g = clear((.80, .93, .90)); e = mat((.10, .45, .38), .15, trans=.4)
    w = mat((.42, .26, .13), .8, noise=.3, scale=4); box(w, 2.5, 1.3, .12, at=(0, .15, 0)); box(w, .12, .12, 1.7, at=(-.85, .72, .1)); box(w, .12, .12, 1.7, at=(.85, .72, .1))
    for i in range(n):
        x = (i - 1) * .13; o = extr(g, [rect(-.95, 0, .95, 2.0, .12 if holes else .01)] + ([circ(-.7, 1.7, .08), circ(.7, 1.7, .08)] if holes else []), th); f = tube(e, [(a, b, th / 2) for a, b in rect(-.95, 0, .95, 2.0, .12 if holes else .01)], th * .52, 2, True); group([o, f], (x, .42 - i * .2, .13), (pi / 2 - .1, 0, 0))
    return dict(az=-28, el=16)
def glass_clear(): return glass(.05, 3, False)
def glass_tough(): return glass(.09, 2, True)
def ac(c, strip, dark=False):
    m = mat(c, .22, coat=.4); d = mat((.03, .03, .035), .5); p = [(0, 0), (-.50, .02), (-.60, .22), (-.62, .5), (-.58, .82), (-.45, .92), (0, .92)]
    v = []; W = 3.1; n = len(p)
    o = extr(m, [p], W, rot=(pi / 2, 0, pi / 2), at=(-W / 2, 0, 0), b=.05)
    box(d, W - .35, .05, .11, at=(0, -.575, .1), rot=(-.45, 0, 0)); box(m, W - .4, .025, .2, at=(0, -.67, .0), rot=(-1.0, 0, 0), b=.01)
    tube(mat(strip, .3, .8), [(-W / 2 + .06, -.622, .34), (W / 2 - .06, -.622, .34)], .012); box(mat((.02, .25, .1), .3), .16, .02, .05, at=(1.1, -.63, .6), b=0)
    for i in range(16): box(d, .13, .28, .01, at=(-W / 2 + .3 + i * .167, -.24, .918), b=0)
    r = [box(plastic((.85, .85, .85)), .30, .09, .85, b=.03), box(mat((.35, .45, .42), .2), .22, .02, .24, at=(0, -.045, .52), b=.005)] + [box(mat((.3, .5, .7) if j == 0 else (.45, .45, .47), .5), .07, .02, .05, at=(-.055 + .11 * i, -.045, .1 + .11 * j), b=.008) for i in range(2) for j in range(3)]
    group(r, (1.0, -.95, -.95), (-.0, 0, .12)); return dict(az=-24, el=8, wall=True)
def ac_white(): return ac((.86, .87, .87), (.6, .6, .62))
def ac_black(): return ac((.018, .018, .02), (.5, .5, .52))
def wc(at=(0, 0, 0), tank=True, wall=False):
    w = white(); o = []
    if wall: o.append(loft(w, [(.42, 0, .35, .26, .35), (.5, 0, .25, .36, .55), (.72, 0, .12, .47, .78), (.98, 0, .05, .52, .92), (1.06, 0, .05, .52, .92)], p=2.6))
    else: o.append(loft(w, [(0, 0, .32, .36, .62), (.06, 0, .32, .36, .62), (.3, 0, .30, .32, .60), (.6, 0, .18, .40, .75), (.95, 0, .05, .52, .92), (1.06, 0, .05, .52, .92)], p=2.6))
    o.append(loft(w, [(1.07, 0, .03, .53, .93), (1.13, 0, .03, .54, .94), (1.15, 0, .03, .53, .93)], p=2.5)); o.append(loft(w, [(1.165, 0, .03, .53, .93), (1.22, 0, .03, .53, .93), (1.26, 0, .03, .48, .88)], p=2.5))
    if tank: o += [box(w, 1.05, .46, 1.0, at=(0, 1.15, 1.0), b=.07), box(w, 1.12, .52, .09, at=(0, 1.15, 2.0), b=.03), cyl(chrome(), .11, .03, at=(0, 1.15, 2.09)), box(w, .7, .5, .5, at=(0, 1.0, .55), b=.08)]
    if wall:
        t = mat((.30, .42, .46), .3); o += [box(t, 1.9, .1, 2.5, at=(0, 1.08, 0), b=.01), box(chrome(), .62, .04, .4, at=(0, 1.01, 1.75), b=.02), cyl(w, .11, .02, at=(-.13, .99, 1.95), rot=(pi / 2, 0, 0)), cyl(w, .11, .02, at=(.13, .99, 1.95), rot=(pi / 2, 0, 0))]
    return group(o, at, (0, 0, 0))
def basin(at=(0, 0, 0)):
    w = white(); c = chrome(); o = [loft(w, [(0, 0, .25, .28, .24), (.08, 0, .25, .26, .22), (.9, 0, .25, .19, .17), (1.35, 0, .25, .26, .24)])]
    o.append(loft(w, [(1.25, 0, .22, .3, .25), (1.45, 0, .1, .62, .48), (1.62, 0, .05, .80, .60), (1.72, 0, .05, .82, .62), (1.72, 0, .0, .70, .42), (1.62, 0, .0, .62, .36), (1.5, 0, .0, .35, .2), (1.48, 0, 0, .06, .06)], p=2.8))
    o += [cyl(c, .06, .3, at=(0, .55, 1.72)), tube(c, [(0, .55, 1.95), (0, .3, 1.98), (0, .18, 1.93)], .045), box(c, .06, .3, .03, at=(0, .45, 2.05), rot=(-.2, 0, 0))]; return group(o, at)
def toilet(): wc(); return dict(az=-34, el=20)
def toilet_wall(): wc(wall=True, tank=False); return dict(az=-30, el=16)
def bath_set(): wc((-.8, 0, 0)); basin((.95, .1, 0)); return dict(az=-20, el=20)
def basin_ped(): basin(); return dict(az=-24, el=22)
def flush_plate(m, b, shape='rect'):
    o = [box(m, 2.3, .12, 1.5, b=.06)]
    if shape == 'round': o += [cyl(b, .46, .05, at=(-.25, -.05, .75), rot=(pi / 2, 0, 0), b=.02), cyl(b, .30, .05, at=(.62, -.05, .75), rot=(pi / 2, 0, 0), b=.02)]
    else: o += [box(b, 1.2, .05, .9, at=(-.35, -.07, .3), b=.02), box(b, .6, .05, .9, at=(.62, -.07, .3), b=.02)]
    group(o, (0, 0, .02), (-.18, 0, 0)); return dict(az=-24, el=14)
def plate_white(): return flush_plate(white(), mat((.42, .45, .49), .2, coat=.5), 'round')
def plate_chrome(): return flush_plate(chrome(), mat((.7, .71, .74), .22, 1.))
def cistern():
    f = mat((.02, .10, .30), .4); w = plastic((.80, .81, .82)); d = mat((.05, .05, .05), .4); H = 2.9
    for x in (-.75, .75): box(f, .13, .13, H, at=(x, 0, 0), b=.01); box(f, .3, .42, .05, at=(x, -.1, 0), b=.005)
    for z in (1.15, H - .13): box(f, 1.5, .1, .12, at=(0, 0, z), b=.01)
    box(w, 1.25, .28, 1.15, at=(0, -.05, 1.5), b=.08); box(chrome(), .8, .06, .5, at=(0, -.21, 1.95), b=.02); box(w, .36, .03, .34, at=(-.17, -.25, 2.03), b=.01); box(w, .22, .03, .34, at=(.2, -.25, 2.03), b=.01)
    tube(w, [(0, -.02, 1.5), (0, -.02, .95), (0, -.12, .85), (0, -.35, .85)], .1); tube(d, [(0, .0, 0), (0, 0, .42), (0, -.1, .5), (0, -.32, .5)], .13)
    for x in (-.32, .32): tube(alu(), [(x, .1, .85), (x, -.5, .85)], .035)
    box(f, 1.5, .08, .16, at=(0, .02, .6), b=.01); return dict(az=-26, el=12)
def mixer():
    c = chrome(); cyl(c, .36, .07, b=.03); lathe(c, [(.27, .05), (.25, .3), (.25, 1.35), (.27, 1.42), (.27, 1.6), (.2, 1.68), (.0001, 1.7)]); q = [(0, -.1, .95), (0, -.5, 1.08), (0, -.95, 1.15), (0, -1.2, 1.12), (0, -1.28, 1.0)]
    tube(c, q, .15, 6); cyl(mat((.3, .3, .3), .4), .12, .05, at=(0, -1.29, .93)); o = box(c, .22, 1.0, .07, at=(0, -.42, 1.74), rot=(-.22, 0, 0), b=.03); return dict(az=-58, el=18)
def wire(cols, r=.055, layers=4, turns=10):
    for i, c in enumerate(cols):
        o, r1, H = coil_wire(mat(c, .35), .62, layers, turns, r, tie=mat((.85, .85, .85), .6)); group(o, (i * 1.15 - (len(cols) - 1) * .57, i * .35, .08), (0, 0, i))
    cu = mat((.72, .26, .10), .25, 1.); return cu
def wire_stranded():
    cu = wire([(.62, .02, .02)], .075, 4, 8); m = mat((.62, .02, .02), .35); tube(m, [(1.05, -.4, .1), (1.2, -.9, .1), (.9, -1.35, .1), (.35, -1.5, .1)], .1); group([cyl(cu, .028, .42, at=(.055 * math.cos(a) * k, .055 * math.sin(a) * k, 0), n=12, b=.004) for k in (0, 1) for a in ([0] if k == 0 else [i * pi / 3 for i in range(6)])], (.36, -1.5, .1), (0, -pi / 2, .22)); return dict(az=-20, el=40)
def wire_flex():
    cu = wire([(.02, .13, .55)], .06, 5, 10); m = mat((.02, .13, .55), .35); tube(m, [(1.05, -.4, .1), (1.2, -.9, .1), (.9, -1.35, .1), (.35, -1.5, .1)], .09)
    o = [tube(cu, [(0, 0, 0), (.03 * math.cos(a), .03 * math.sin(a), .1), (s * math.cos(a), s * math.sin(a), .48)], .009, 1) for a, s in [(R.uniform(0, 6.3), R.uniform(.02, .17)) for _ in range(34)]]; group(o, (.36, -1.5, .1), (0, -pi / 2, .22)); return dict(az=-20, el=40)
def cable():
    j = mat((.025, .025, .028), .45); ar = mat((.6, .6, .62), .35, 1.); cu = mat((.72, .26, .10), .25, 1.); cs = [(.55, .02, .02), (.75, .55, .03), (.02, .1, .45), (.02, .3, .08)]
    def one(at, rot, L=2.6):
        o = [cyl(j, .5, L, b=.02), cyl(mat((.35, .35, .36), .6), .42, L + .22, b=.01)]
        for i in range(24): a = 2 * pi * i / 24; o.append(cyl(ar, .045, L + .3, at=(.44 * math.cos(a), .44 * math.sin(a), 0), n=10))
        for i, c in enumerate(cs):
            a = i * pi / 2 + pi / 4; x, y = .215 * math.cos(a), .215 * math.sin(a); o.append(cyl(mat(c, .35), .175, L + .85, at=(x, y, 0)))
            for k in range(7): b = k * pi / 3; q = 0 if k == 6 else .085; o.append(cyl(cu, .044, L + 1.25, at=(x + q * math.cos(b), y + q * math.sin(b), 0), n=12, b=.004))
        return group(o, at, rot)
    one((-.6, 1.9, .5), (pi / 2, 0, 0)); one((.55, 2.4, .5), (pi / 2, 0, .06)); return dict(az=36, el=26)
def breaker():
    w = plastic((.85, .85, .85)); g = mat((.25, .26, .27), .4); W = .9
    p = [(0, 0), (-.75, 0), (-.75, .55), (-1.15, .55), (-1.15, 1.6), (-.75, 1.6), (-.75, 2.2), (0, 2.2)]; extr(w, [p], W, rot=(pi / 2, 0, pi / 2), at=(-W / 2, 0, 0), b=.035)
    box(g, .5, .04, .62, at=(0, -1.15, .78), b=.02); box(mat((.03, .03, .03), .35), .34, .34, .2, at=(0, -1.25, 1.08), rot=(.35, 0, 0), b=.04); box(mat((.02, .35, .08), .4), .3, .03, .1, at=(0, -1.17, .66), b=.005)
    for z in (.25, 1.9): cyl(mat((.08, .08, .08), .5), .17, .03, at=(0, -.74, z), rot=(pi / 2, 0, 0)); cyl(chrome(), .13, .04, at=(0, -.745, z), rot=(pi / 2, 0, 0))
    text('C16', .22, mat((.05, .05, .05), .5), (0, -1.155, 1.49), (pi / 2, 0, 0), .003); return dict(az=-38, el=16)
def device(kind):
    w = plastic((.84, .83, .79) if kind == 'socket' else (.86, .86, .86)); d = mat((.02, .02, .02), .6); o = [box(w, 1.8, .14, 1.8, b=.06)]
    if kind == 'socket':
        o += [ring(w, .56, .66, .05, at=(0, -.065, .9), rot=(pi / 2, 0, 0)), cyl(mat((.62, .61, .57), .5), .56, .012, at=(0, -.066, .9), rot=(pi / 2, 0, 0))] + [cyl(d, .085, .03, at=(x, -.07, .9), rot=(pi / 2, 0, 0)) for x in (-.24, .24)]
    else: o += [box(mat((.55, .55, .56), .5), 1.06, .02, 1.26, at=(0, -.068, .27), b=.01), box(w, 1.0, .10, 1.2, at=(0, -.075, .30), rot=(.07, 0, 0), b=.03), box(mat((.75, .22, .03), .4), .06, .02, .16, at=(0, -.10, 1.2), b=.005)]
    group(o, (0, 0, 0), (-.12, 0, 0)); return dict(az=-26, el=12)
def socket(): return device('socket')
def switch(): return device('switch')
def truck():
    w = mat((.85, .85, .85), .3, coat=.4); b = mat((.75, .27, .03), .3, coat=.4); k = mat((.025, .025, .03), .7); g = mat((.05, .08, .1), .05); s = mat((.12, .12, .13), .5, .5)
    box(s, 4.2, .75, .16, at=(.2, 0, .62)); box(w, 1.05, 1.25, 1.35, at=(-1.75, 0, .6), b=.09); box(g, .03, 1.05, .55, at=(-2.275, 0, 1.25), b=.01); box(g, .6, 1.27, .5, at=(-1.78, 0, 1.28), b=.03); box(k, .08, 1.2, .22, at=(-2.28, 0, .55), b=.03)
    for x in (-1.72, .75, 1.5):
        for y in (-.55, .55): cyl(k, .4, .28, at=(x, y + .14, .4), rot=(pi / 2, 0, 0), b=.05); cyl(mat((.7, .7, .7), .4, .6), .19, .3, at=(x, y + .15, .4), rot=(pi / 2, 0, 0))
    a = (0, 1.27, 0); P = (-1.05, 0, 1.35); d = [lathe(w, [(.35, 0), (.62, .12), (.90, .95), (.93, 1.45), (.72, 2.3), (.42, 2.95), (.36, 2.95)])]
    for t in range(2):
        v = []
        for i in range(61):
            q = i / 60; z = .35 + q * 2.3; r = (.62 + (z - .12) * .337 if z < .95 else .90 + (z - .95) * .06 if z < 1.45 else .93 - (z - 1.45) * .247 if z < 2.3 else .72 - (z - 2.3) * .46) + .012; an = q * 2 * pi * 1.1 + t * pi; v += [(r * math.cos(an), r * math.sin(an), z - .11), (r * math.cos(an), r * math.sin(an), z + .11)]
        o = mesh(v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(60)], b, True); o.modifiers.new('s', 'SOLIDIFY').thickness = .02; d.append(o)
    group(d, P, a); box(s, .1, .7, 1.3, at=(1.35, 0, .75)); tube(b, [(1.75, 0, 2.05), (2.0, 0, 1.6), (2.25, 0, 1.15)], .14); return dict(az=-32, el=16)
def conc_cube():
    m = conc()
    box(m, 1.5, 1.5, 1.5, at=(-.55, .3, 0), rot=(0, 0, .1), b=.02); box(m, 1.5, 1.5, 1.5, at=(1.15, .2, 0), rot=(0, 0, -.12), b=.02); box(m, 1.5, 1.5, 1.5, at=(.3, .3, 1.5), rot=(0, 0, .25), b=.02); return dict(az=-26, el=22)
def conc_rc():
    m = conc(); r = mat((.24, .15, .10), .5, .7); H = 2.1; box(m, 1.6, 1.6, H, b=.02)
    for x in (-.55, 0, .55):
        for y in (-.55, 0, .55):
            if x or y: lathe(r, [q for i in range(11) for q in ((.075, i * .1), (.075, i * .1 + .05), (.092, i * .1 + .07), (.075, i * .1 + .095))], at=(x, y, H - .02), n=14)
    for z in (.35, .75): tube(r, [(-.65, -.65, H + z), (.65, -.65, H + z), (.65, .65, H + z), (-.65, .65, H + z)], .04, cyc=True)
    return dict(az=-30, el=22)
def block(m, holes, inner=None, n=2):
    L, W, H = 2.0, 1.0, 1.0; hs = [rect(-.84, -.30, -.08, .30, .06), rect(.08, -.30, .84, .30, .06)] if holes else []
    for i in range(n):
        at, rz = ((0, 0, 0), .0) if i == 0 else ((.12, .1, 1.01), .16); o = [extr(m, [rect(-L / 2, -W / 2, L / 2, W / 2)] + (hs if holes != 'foam' else [rect(-.92, -.2, .92, .2)]), H, b=.012)]
        if holes == 'foam': o.append(box(inner, 1.83, .39, 1.0, b=0))
        group(o, at, (0, 0, rz))
    return dict(az=-32, el=42)
def block_black(): return block(conc((.13, .13, .135)), True)
def block_hollow(): return block(conc((.45, .44, .42)), True)
def block_solid(): return block(conc((.45, .44, .42)), False)
def block_thermal(): return block(conc((.45, .44, .42)), 'foam', mat((.85, .55, .08), .8, bump=.01, bscale=50))
def stones(m, n, r, h, s0, s1, base=None):
    if base: heap(base, r, h * .93, rough=.05)
    me = []
    for k in range(6):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); q = [Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized() for _ in range(9)]
        for v in bm.verts:
            for c in q:
                d = v.co.dot(c) - .72
                if d > 0: v.co -= c * d
        x = bpy.data.meshes.new('s'); bm.to_mesh(x); bm.free(); x.materials.append(m[k % len(m)]); me.append(x)
    for i in range(n):
        t = math.sqrt(R.random()) * 1.04; a = R.uniform(0, 2 * pi); s = R.uniform(s0, s1); o = bpy.data.objects.new('s', me[i % 6]); S.collection.objects.link(o); o.location = (r * t * math.cos(a), r * t * math.sin(a), max(s * .5, h * (1 - t) + s * .15)); o.rotation_euler = (R.uniform(0, 6), R.uniform(0, 6), R.uniform(0, 6)); o.scale = (s, s * R.uniform(.7, 1), s * R.uniform(.6, .95))
def grain(c, c2=None): return mat(c, .95, col2=c2 or tuple(x * .72 for x in c), scale=60, bump=.03, bscale=70)
def sandheap(c, c2=None, sp=(.9,)):
    heap(grain(c, c2), 1.5, 1.15, rough=.03); m = grain(c, c2); stones([m], 260, 1.55, 1.1, .012, .035); return dict(az=0, el=20)
def sand_white(): return sandheap((.83, .77, .66))
def sand_red(): return sandheap((.62, .24, .09))
def sand_conc(): return sandheap((.62, .46, .27))
def sand_gravel(): stones([mat((.42, .38, .33), .8, noise=.3), mat((.55, .48, .38), .8), mat((.30, .28, .27), .8), mat((.62, .57, .5), .8)], 520, 1.5, 1.1, .06, .14, grain((.60, .46, .29))); return dict(az=0, el=20)
def gab(): return [mat((.10, .105, .115), .7, noise=.4), mat((.16, .165, .175), .7, noise=.4), mat((.07, .073, .08), .7), mat((.22, .22, .225), .7, noise=.3)]
def gabbro_fine(): stones(gab(), 2600, 1.5, 1.05, .018, .05, grain((.13, .135, .145), (.06, .062, .068))); return dict(az=0, el=20)
def gabbro_mix(): stones(gab(), 1300, 1.5, 1.05, .04, .14, grain((.12, .125, .135))); return dict(az=0, el=20)
def gabbro_coarse(): stones(gab(), 700, 1.5, 1.05, .13, .2, gab()[0]); return dict(az=0, el=20)

KEYS = 'rebar coils cement cement_white gypsum brick6 brick12 brick25 tile_wall tile_floor porcelain tile_marble billets alu_wire alu_coil alu_coil6 alu_strip alu_section alu_section_color upvc_slide upvc_hinge gyp_std gyp_fire gyp_moist foam membrane paint_thermal paint_rubber paint_int paint_ext paint_tex glass_clear glass_tough ac_white ac_black bath_set toilet toilet_wall basin_ped cistern plate_white plate_chrome mixer wire_stranded wire_flex cable breaker socket switch truck conc_cube conc_rc block_black block_hollow block_solid block_thermal sand_white sand_red sand_conc sand_gravel gabbro_fine gabbro_mix gabbro_coarse'.split()

def shoot(key, out, size, spp):
    reset(); k = globals()[key](); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); pts = []
    for i in dg.object_instances:
        if i.object.type not in ('MESH', 'CURVE', 'FONT'): continue
        me = i.object.to_mesh() # a curve's own bound_box is not reliable
        if me and me.vertices:
            mw = i.matrix_world.copy(); q = [v.co for v in me.vertices]; b = [(min(p[a] for p in q), max(p[a] for p in q)) for a in range(3)]; pts += [mw @ Vector((x, y, z)) for x in b[0] for y in b[1] for z in b[2]]
        i.object.to_mesh_clear()
    lo = Vector([min(p[a] for p in pts) for a in range(3)]); hi = Vector([max(p[a] for p in pts) for a in range(3)]); mid = (lo + hi) / 2; rad = (hi - lo).length / 2
    az, el = math.radians(k['az']), math.radians(k['el']); d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    c = bpy.data.cameras.new('c'); c.lens = 70; cam = bpy.data.objects.new('c', c); S.collection.objects.link(cam); S.camera = cam; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); cam.location = mid + d * rad * 6
    S.render.resolution_x = S.render.resolution_y = size; bpy.context.view_layer.update(); f = [x for p in pts for x in p]; loc, _ = cam.camera_fit_coords(bpy.context.evaluated_depsgraph_get(), f); cam.location = loc + (loc - mid) * .07
    def light(v, power, sz):
        l = bpy.data.lights.new('l', 'AREA'); l.size = sz * rad; l.energy = power * rad * rad; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = mid + Vector(v) * rad; o.rotation_euler = (-Vector(v)).to_track_quat('-Z', 'Y').to_euler()
    light((-2.2, -2.2, 3.2), 260, 1.6); light((3, -1.2, 1.4), 60, 2.2)
    if not k.get('wall'):
        me = bpy.data.meshes.new('f'); q = 60; me.from_pydata([(-q, -q, 0), (q, -q, 0), (q, q, 0), (-q, q, 0)], [], [(0, 1, 2, 3)]); fl = obj(me, mat((.8, .8, .8), .9)); fl.location.z = lo.z - .002; fl.is_shadow_catcher = True
    r = S.render; r.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = spp; S.cycles.use_denoising = True; S.cycles.max_bounces = 10; S.cycles.transparent_max_bounces = 12; S.cycles.film_transparent_glass = True; r.film_transparent = True
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = -.7; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = f'{out}/{key}.png'; bpy.ops.render.render(write_still=True)

if __name__ == '__main__':
    out, size, spp = os.path.abspath(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3])
    for key in sys.argv[4:] or KEYS:
        try: shoot(key, out, size, spp); print('OK', key, flush=True)
        except Exception as e: import traceback; traceback.print_exc(); print('FAIL', key, e, flush=True)
