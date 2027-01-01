"""python room.py out.jpg econ|mid|high|bare [w h samples] : the reception of a flat at each finishing level, same room and same camera"""
from kit import *
A = sys.argv[1:]; OUT, LV = A[0], A[1]; W, H, SPP = (int(v) for v in (A[2:5] if len(A) > 4 else (1280, 720, 64)))
X, Y, Z = 6.4, 5.0, 2.95
def tile(name, size, col, rough, vein=0., joint=(.5, .47, .42), gap=.0025, offset=0., veincol=(.45, .38, .3), vert=False, grain=False):
    m, nt, p = base(name); L = nt.links.new; g = node(nt, 'ShaderNodeNewGeometry'); vec = g.outputs['Position']
    if vert: s, c, ad = node(nt, 'ShaderNodeSeparateXYZ'), node(nt, 'ShaderNodeCombineXYZ'), node(nt, 'ShaderNodeMath', operation='ADD'); L(vec, s.inputs[0]); L(s.outputs[0], ad.inputs[0]); L(s.outputs[1], ad.inputs[1]); L(ad.outputs[0], c.inputs[0]); L(s.outputs[2], c.inputs[1]); bv = c.outputs[0]
    else: bv = vec
    b = node(nt, 'ShaderNodeTexBrick', offset=offset); b.inputs['Scale'].default_value = 1; b.inputs['Mortar Size'].default_value = gap; b.inputs['Mortar Smooth'].default_value = .1; b.inputs['Brick Width'].default_value = size[0]; b.inputs['Row Height'].default_value = size[1]; L(bv, b.inputs['Vector'])
    b.inputs['Color1'].default_value = (*[v * .96 for v in col], 1); b.inputs['Color2'].default_value = (*[min(1, v * 1.03) for v in col], 1); b.inputs['Mortar'].default_value = (*joint, 1); src = b.outputs[0]
    if vein:
        n = node(nt, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .55; n.inputs['Detail'].default_value = 9; n.inputs['Distortion'].default_value = 2.2; L(vec, n.inputs['Vector'])
        r = node(nt, 'ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .485; e[0].color = (0, 0, 0, 1); e[1].position = .515; e[1].color = (0, 0, 0, 1); q = e.new(.5); q.color = (1, 1, 1, 1); L(n.outputs[0], r.inputs[0])
        k = node(nt, 'ShaderNodeMath', operation='MULTIPLY'); k.inputs[1].default_value = vein; L(r.outputs[0], k.inputs[0]); mx = node(nt, 'ShaderNodeMix', data_type='RGBA'); mx.inputs[7].default_value = (*veincol, 1); L(k.outputs[0], mx.inputs[0]); L(src, mx.inputs[6]); src = mx.outputs[2]
    if grain: # wood: long streaks that start again in every tile, and a tone of its own for each tile
        c = node(nt, 'ShaderNodeTexBrick', offset=offset)
        for k in ('Scale', 'Mortar Size', 'Brick Width', 'Row Height'): c.inputs[k].default_value = b.inputs[k].default_value
        L(bv, c.inputs['Vector']); c.inputs['Color1'].default_value = (0, 0, 0, 1); c.inputs['Color2'].default_value = (1, 1, 1, 1); c.inputs['Mortar'].default_value = (.5, .5, .5, 1)
        st = node(nt, 'ShaderNodeVectorMath', operation='MULTIPLY'); st.inputs[1].default_value = (1.1, 17, 1); L(vec, st.inputs[0]); sh = node(nt, 'ShaderNodeVectorMath', operation='SCALE'); sh.inputs[3].default_value = 37; L(c.outputs[0], sh.inputs[0]); ad = node(nt, 'ShaderNodeVectorMath', operation='ADD'); L(st.outputs[0], ad.inputs[0]); L(sh.outputs[0], ad.inputs[1])
        n = node(nt, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = 7; n.inputs['Roughness'].default_value = .62; n.inputs['Distortion'].default_value = .7; L(ad.outputs[0], n.inputs['Vector'])
        r = node(nt, 'ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .3; e[0].color = (.34, .30, .27, 1); e[1].position = .68; e[1].color = (1.25, 1.22, 1.18, 1); L(n.outputs[0], r.inputs[0])
        t = node(nt, 'ShaderNodeMapRange'); t.inputs[3].default_value = .68; t.inputs[4].default_value = 1.2; L(c.outputs[0], t.inputs[0])
        v1 = node(nt, 'ShaderNodeVectorMath', operation='MULTIPLY'); L(src, v1.inputs[0]); L(r.outputs[0], v1.inputs[1]); v2 = node(nt, 'ShaderNodeVectorMath', operation='SCALE'); L(v1.outputs[0], v2.inputs[0]); L(t.outputs[0], v2.inputs[3]); src = v2.outputs[0]
    L(src, p.inputs['Base Color']); p.inputs['Roughness'].default_value = rough
    bu = node(nt, 'ShaderNodeBump'); bu.inputs['Distance'].default_value = .0015; bu.invert = True; L(b.outputs[1], bu.inputs['Height']); L(bu.outputs[0], p.inputs['Normal']); return m
def paint(name, col, rough=.75): return pbr(name, 'plastered_wall_04', 2.6, tuple(c / .27 for c in col), .0006, rough * 1.4, vary=.015, bev=.004, sat=0)
M['white'] = paint('white', (.80, .79, .76)); M['frame'] = plain('frame', (.55, .56, .57), .35, .9) if LV == 'econ' else plain('frame', (.03, .03, .032), .35, .6)
M['glass'] = glass('glass', (.96, .98, .97), .85); M['cloth'] = cloth(); M['trim'] = plain('trim', (.78, .77, .74), .4); M['lamp'] = glow('lamp', (1, .80, .58), 9); M['spot'] = glow('spot', (1, .84, .64), 30); M['cove'] = glow('cove', (1, .74, .46), 7)
M['wood'] = pbr('wood', 'european_walnut_veneer_04', 1.1, (.50, .37, .27), .0008, .9, swap=True, vary=.2, bev=.003); M['doorw'] = pbr('doorw', 'european_walnut_veneer_04', 1.3, (.95, .82, .66) if LV == 'econ' else (.62, .47, .35), .0006, .9, swap=True, vary=.1, bev=.003); M['black'] = plain('black', (.02, .02, .022), .35); M['brass'] = plain('brass', (.75, .52, .24), .25, 1)
M['brick'] = pbr('brick', 'red_brick', 1.75, (1.9, 1.6, 1.42), .008, 1, vary=.12, bev=0); M['concrete'] = pbr('concrete', 'brushed_concrete_2', 2.2, (1.7, 1.72, 1.8), .003, 1, vary=.16, sat=.5); M['screed'] = pbr('screed', 'concrete_floor_02', 3, (1.45, 1.42, 1.38), .003, 1, vary=.12, bev=0)
if LV == 'econ': M['floor'] = tile('floor', (.4, .4), (.66, .58, .47), .24, 0, (.40, .36, .31), .004); M['wall'] = paint('wall', (.78, .74, .65)); M['feat'] = M['wall']
if LV == 'mid': M['floor'] = tile('floor', (.6, .6), (.70, .66, .59), .12, .22, (.52, .49, .44), .002); M['wall'] = paint('wall', (.76, .73, .67)); M['feat'] = paint('feat', (.40, .42, .36))
if LV == 'high': M['floor'] = tile('floor', (1.2, 1.2), (.80, .77, .72), .05, .55, (.66, .62, .56), .0012); M['wall'] = paint('wall', (.74, .70, .63)); M['feat'] = tile('feat', (1.4, 2.95), (.80, .77, .71), .07, .8, (.5, .46, .4), .001, vert=True)
if LV == 'bare': M['floor'] = M['screed']; M['wall'] = M['feat'] = M['brick']; M['white'] = M['concrete']
TL = os.environ.get('TILE')
if TL:
    lk, sz = TL.split('-'); dm = {'30': (.3, .3), '60': (.6, .6), '120': (1.2, .6)}[sz]
    M['floor'] = {'white': lambda: tile('floor', dm, (.80, .79, .76), .07, .6, (.34, .33, .31), .0035, veincol=(.45, .44, .43)), 'beige': lambda: tile('floor', dm, (.58, .44, .29), .2, .3, (.27, .21, .15), .0035), 'grey': lambda: tile('floor', dm, (.27, .275, .28), .28, .12, (.10, .10, .10), .0035, veincol=(.36, .36, .36)),
        'wood': lambda: tile('floor', (dm[0], dm[1] if sz != '120' else .2), (.38, .235, .135), .34, 0, (.10, .07, .05), .003, offset=.5, grain=True)}[lk]()
WL = os.environ.get('WALLS')
if WL == 'plaster': M['brick'] = pbr('brick', 'plastered_wall_04', 2.4, (1.18, 1.16, 1.12), .0012, 1.3, vary=.16, bev=.004, sat=.25)
if WL == 'splash': # rough cement spatter thrown over the brick: grey lumps, brick showing between them
    m = M['brick']; nt = m.node_tree; p = nt.nodes['Principled BSDF']; g = node(nt, 'ShaderNodeNewGeometry'); no = node(nt, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 26; no.inputs['Detail'].default_value = 9; no.inputs['Roughness'].default_value = .7; nt.links.new(g.outputs['Position'], no.inputs['Vector'])
    r = node(nt, 'ShaderNodeMapRange'); r.inputs[1].default_value = .42; r.inputs[2].default_value = .5; nt.links.new(no.outputs[0], r.inputs[0]); old = p.inputs['Base Color'].links[0].from_socket; mx = node(nt, 'ShaderNodeMix', data_type='RGBA'); mx.inputs[7].default_value = (.21, .205, .195, 1); nt.links.new(old, mx.inputs[6]); nt.links.new(r.outputs[0], mx.inputs[0]); nt.links.new(mx.outputs[2], p.inputs['Base Color'])
    b = node(nt, 'ShaderNodeBump'); b.inputs['Distance'].default_value = .02; nt.links.new(no.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
if WL == 'block': M['brick'] = pbr('brick', 'cmu', 2.0, (.92, .92, .9), .005, 1, vary=.12, bev=0, sat=.5)
if WL: M['wall'] = M['feat'] = M['brick']
# shell: back wall with a wide window, feature wall on the left, door in the right part of the back wall
Bk = Face('front', Y); Lf = Face('right', 0); wn = (1.25, 3.85, .35 if LV != 'high' else .06, 2.5); dr = (4.75, 5.65, 0, 2.15)
Bk.wall('wall', 0, X, 0, Z, [wn, dr], .25); box('feat', -.2, -1.2, 0, 0, Y, Z); box('wall', X, -1.2, 0, X + .2, Y, Z); box('wall', -.2, -1.4, 0, X + .2, -1.2, Z)
box('floor', -.2, -1.4, -.1, X + .2, Y + .25, 0); box('white', -.2, -1.4, Z, X + .2, Y + .3, Z + .15)
if LV == 'bare':
    for x in (0, X - .3): box('concrete', x, Y - .012, 0, x + .3, Y + .1, Z)
    box('concrete', 0, Y - .014, 2.5, X, Y + .1, Z); box('concrete', -.1, -1.2, 2.55, .012, Y, Z)
    M['pipe'] = plain('pipe', (.78, .30, .10), .5)
    for y in (1.2, 3.4): box('pipe', .0, y, .35, .022, y + .022, 2.6); box('black', .0, y - .04, .3, .03, y + .06, .4)
    s = lib('wooden_ladder', lambda n: True) if os.path.exists(HERE + '/a/wooden_ladder') else []
else:
    cur = 0; M_cl = 'cloth'; Bk.window(wn, 2 if LV == 'econ' else 3, 0, sill=LV != 'high', cover=0)
    # curtains hang inside, wall to wall in the best level
    span = {'econ': (1.05, 4.05), 'mid': (.85, 4.25), 'high': (.1, 4.5)}[LV]; zc = {'econ': 2.62, 'mid': 2.78, 'high': Z - .02}[LV]; z0 = .02
    if LV != 'high': box('black' if LV == 'mid' else 'frame', span[0] - .1, Y - .13, zc, span[1] + .1, Y - .105, zc + .025)
    for a, b in ((span[0], span[0] + (span[1] - span[0]) * .24), (span[1] - (span[1] - span[0]) * .24, span[1])):
        n = int((b - a) / .012); vs = []; ph = R.uniform(0, 6)
        for i in range(n + 1): x = a + (b - a) * i / n; o = Y - .12 + .04 * math.sin(x * 52 + ph + math.sin(x * 8)); vs += [(x, o, z0), (x + .004 * math.sin(i), o * .999 + .004, zc)]
        add('cloth', vs, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)])
    # door
    Bk.box('trim' if LV != 'high' else 'doorw', dr[0] - .08, 0, 0, dr[0], .025, dr[3] + .08); Bk.box('trim' if LV != 'high' else 'doorw', dr[1], 0, 0, dr[1] + .08, .025, dr[3] + .08); Bk.box('trim' if LV != 'high' else 'doorw', dr[0], 0, dr[3], dr[1], .025, dr[3] + .08)
    Bk.box('doorw', dr[0], -.08, .005, dr[1], -.035, dr[3]); Bk.box('brass' if LV == 'high' else 'black', dr[0] + .07, -.035, 1.0, dr[0] + .2, .02, 1.02)
    if LV != 'econ':
        for z in (.5, 1.05, 1.6): Bk.box('black' if LV == 'mid' else 'brass', dr[0], -.035, z, dr[1], -.032, z + .008)
    # skirting
    h = {'econ': .08, 'mid': .1, 'high': .12}[LV]; box('floor' if LV == 'econ' else 'trim', 0, Y - .014, 0, dr[0] - .08, Y, h); box('floor' if LV == 'econ' else 'trim', dr[1] + .08, Y - .014, 0, X, Y, h)
    if LV != 'high': box('floor' if LV == 'econ' else 'trim', 0, -1.2, 0, .014, Y, h)
    box('floor' if LV == 'econ' else 'trim', X - .014, -1.2, 0, X, Y, h)
    # ceiling
    if LV == 'econ': box('lamp', 3.0, 2.3, Z - .07, 3.35, 2.65, Z - .01); box('trim', 2.97, 2.27, Z - .03, 3.38, 2.68, Z)
    else:
        dz, b = (.14, .55) if LV == 'mid' else (.2, .75); y1 = Y - (.0 if LV == 'mid' else .28)
        for q in ((0, -1.2, b, y1), (X - b, -1.2, X, y1), (b, -1.2, X - b, -1.2 + b), (b, y1 - b, X - b, y1)): box('white', q[0], q[1], Z - dz, q[2], q[3], Z - dz + .05)
        for q in ((b - .06, -1.2 + b + .001, b - .001, y1 - b - .001), (X - b + .001, -1.2 + b + .001, X - b + .06, y1 - b - .001), (b - .06, y1 - b + .001, X - b + .06, y1 - b + .06), (b - .06, -1.2 + b - .06, X - b + .06, -1.2 + b - .001)): box('white', q[0], q[1], Z - dz + .049, q[2], q[3], Z - dz + .085)
        for q in ((b - .16, -1.2 + b, b - .13, y1 - b), (X - b + .13, -1.2 + b, X - b + .16, y1 - b), (b, y1 - b + .13, X - b, y1 - b + .16)): box('cove', q[0], q[1], Z - dz + .06, q[2], q[3], Z - dz + .07)
        for y in (-.4, .8, 2., 3.2, 4.3 if LV == 'mid' else 4.2):
            for x in (b / 2, X - b / 2):
                box('spot', x - .035, y - .035, Z - dz - .003, x + .035, y + .035, Z - dz + .001); box('trim', x - .05, y - .05, Z - dz - .002, x + .05, y + .05, Z - dz + .002)
                light('SPOT', (x, y, Z - dz - .02), (x + (-.08 if x < 1 else .08), y, 0), 28, (1, .8, .58), .03)
    if LV == 'high': # wood slats on both sides of a marble panel, thin brass lines
        for a, c in ((-1.2, .7), (3.55, Y - .3)):
            box('black', 0, a, 0, .02, c, Z - .2); y = a
            while y < c - .01: box('wood', .02, y, 0, .06, y + .032, Z - .2); y += .05
        for y in (.7, 3.54): box('brass', 0, y, 0, .065, y + .012, Z - .2)
def bring(n, x, y, z, rot=0., s=1.):
    obs = lib(n, lambda k: 'LOD1' not in k and 'LOD2' not in k)
    for o in obs: c = o.copy(); c.parent = None; c.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Diagonal((s, s, s, 1)) @ o.matrix_world; S.collection.objects.link(c)
if LV != 'bare':
    M['rug'] = pbr('rug', 'rough_linen', .5, sat=.0, tint={'econ': (1.3, 1.1, .9), 'mid': (1.5, 1.45, 1.35), 'high': (2.2, 2.0, 1.7)}[LV], bump=.004, rough=1.2, vary=.05, bev=.004)
    if LV != 'econ' and not TL: box('rug', .75, .9, 0, 3.4, 3.5, .014)
    bring({'econ': 'sofa_02', 'mid': 'Sofa_01', 'high': 'sofa_03'}[LV], .62, 2.15, 0, 90)
    bring({'econ': 'side_table_01', 'mid': 'modern_coffee_table_01', 'high': 'modern_coffee_table_02'}[LV], 2.0, 2.15, .014)
    if LV != 'econ': bring('modern_arm_chair_01' if LV == 'mid' else 'mid_century_lounge_chair', 3.2, 3.75, .01, -35); bring('pachira_aquatica_01' if False else 'potted_plant_04', .55, 4.35, 0, 20, 1.25); bring('ceramic_vase_01', 2.0, 2.2, .46)
    if LV == 'high': bring('Chandelier_03', 3.2, 1.9, Z - 0.0)
    if LV != 'high': bring('hanging_picture_frame_01', .02, 2.15, 1.65, 90, 1.3)
sky('suburban_garden', 150, 1.1); light('SUN', (-2.6, 9, 6.), (1.8, 2.6, 0), 3.2, (1, .86, .68), .012); light('AREA', (2.55, Y + .35, 1.5), (2.55, 0, 1.2), 95, (.86, .93, 1), 2.5, 2.1); light('AREA', (3.4, -1.1, 2.3), (2, 3, .8), 22 if LV != 'bare' else 40, (1, .92, .82), 2.6, 1.2)
camera((5.75, -.95, 1.42), (1.55, 3.45, 1.22), 23, 0)
render(OUT, W, H, SPP, .55, bounces=10)
