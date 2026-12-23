"""python plan.py out.jpg [w h samples] : a furnished flat seen from above with the walls cut, for the card of the house plan generator"""
from kit import *
A = sys.argv[1:]; OUT = A[0]; W, H, SPP = (int(v) for v in (A[1:4] if len(A) > 3 else (1280, 720, 64)))
src = open(HERE + '/room.py').read(); exec(src[src.index('def tile('):src.index("M['white']")]); exec(src[src.index('def bring('):src.index("if LV != 'bare':\n    M['rug']")])
C = 1.55 # the walls are cut here
M['wall'] = paint('wall', (.80, .78, .73)); M['cut'] = plain('cut', (.10, .10, .11), .6); M['frame'] = plain('frame', (.03, .03, .032), .35, .6); M['glass'] = glass('glass', (.9, .97, .98), .9); M['trim'] = plain('trim', (.78, .77, .74), .4)
M['parquet'] = pbr('parquet', 'laminate_floor_02', 2.2, (1.25, 1.15, 1.0), .0006, .9, vary=.05, bev=0); M['marble'] = tile('marble', (.8, .8), (.76, .73, .67), .12, .35, (.56, .53, .48), .003); M['wet'] = tile('wet', (.4, .4), (.42, .50, .52), .2, 0, (.7, .7, .68), .005); M['deck'] = tile('deck', (1.4, .14), (.40, .26, .16), .5, 0, (.08, .05, .03), .006, offset=.5)
M['wood'] = pbr('wood', 'european_walnut_veneer_04', 1.1, (.62, .46, .33), .0008, .9, swap=True, vary=.2, bev=.003); M['black'] = plain('black', (.02, .02, .022), .3); M['counter'] = tile('counter', (9, 9), (.82, .80, .76), .1, .5, (.5, .5, .5), 0); M['chrome'] = plain('chrome', (.8, .8, .8), .12, 1.)
M['rug'] = pbr('rug', 'rough_linen', .5, (2.0, 1.85, 1.6), .004, 1.2, vary=.05, bev=.004, sat=0); M['sheet'] = pbr('sheet', 'cotton_jersey', .6, (2.4, 2.35, 2.25), .003, 1.2, vary=.05, bev=.05, sat=0); M['green'] = pbr('green', 'wool_boucle', .5, (.55, .75, .62), .004, 1.2, vary=.05, bev=.04); M['blue'] = pbr('blue', 'wool_boucle', .5, (.45, .6, .85), .004, 1.2, vary=.05, bev=.04); M['rust'] = pbr('rust', 'wool_boucle', .5, (1.3, .62, .36), .004, 1.2, vary=.05, bev=.04)
M['ceramic'] = plain('ceramic', (.86, .86, .85), .08, bev=.03); M['ground'] = plain('ground', (.60, .57, .52), .9)
def wall(x0, y0, x1, y1, t, holes=()):
    """holes: (from, to, 'd' door | 'w' window | 'o' opening) measured along the wall"""
    h = abs(x1 - x0) > abs(y1 - y0); a, b = (x0, x1) if h else (y0, y1); q = y0 if h else x0
    def seg(m, a, b, z0, z1, k=t): box(m, *((a, q - k / 2, z0, b, q + k / 2, z1) if h else (q - k / 2, a, z0, q + k / 2, b, z1)))
    c = a
    for p, r, k in sorted(holes) + [(b, b, '')]:
        if p > c: seg('wall', c, p, 0, C); seg('cut', c, p, C, C + .012)
        if k == 'w': seg('wall', p, r, 0, .8); seg('trim', p, r, .8, .83, t + .06); seg('glass', p, r, .83, C - .05, .02); seg('frame', p, r, C - .05, C, .07); seg('frame', p, p + .05, .83, C, .07); seg('frame', r - .05, r, .83, C, .07); seg('frame', (p + r) / 2 - .025, (p + r) / 2 + .025, .83, C, .07)
        if k == 'g': seg('glass', p, r, .05, C - .05, .02); [seg('frame', v - .03, v + .03, 0, C, .07) for v in (p + .03, (p + r) / 2, r - .03)]; seg('frame', p, r, 0, .05, .07); seg('frame', p, r, C - .05, C, .07)
        if k == 'c': seg('wood', p, r, 0, C, .06)
        if k == 'd': # leaf standing open at a right angle
            box('wood', *((p, q, .01, p + .04, q + (r - p), C) if h else (q, p, .01, q + (r - p), p + .04, C)))
        c = r
X, Y = 12., 8.4; E, I = .25, .13
box('ground', -40, -40, -.3, 50, 50, -.12); box('trim', -.35, -.35, -.12, X + .35, Y + .35, -.01)
box('marble', 0, 0, -.01, X, 4.9, 0); box('parquet', 0, 4.9, -.01, 4.0, Y, 0); box('wet', 4.0, 5.9, -.01, 6.1, Y, 0); box('marble', 4.0, 4.9, -.01, X, 5.9, 0); box('parquet', 6.1, 5.9, -.01, X, Y, 0); box('parquet', 8.9, 0, -.0, X, 3.9, .004)
box('deck', 1.0, -1.9, -.12, 5.4, -.12, -.02) # terrace
for a in ((1.0, -1.9, 1.04, -.1), (5.36, -1.9, 5.4, -.1), (1.0, -1.9, 5.4, -1.86)): box('glass', a[0], a[1], 0, a[2], a[3], .95); box('frame', a[0] - .01, a[1] - .01, .95, a[2] + .01, a[3] + .01, .99)
wall(0, 0, X, 0, E, [(1.5, 4.9, 'g'), (6.3, 7.7, 'w'), (9.7, 11.3, 'w')]); wall(0, Y, X, Y, E, [(1.1, 2.9, 'w'), (4.7, 5.4, 'w'), (7.0, 8.4, 'w'), (10., 11.2, 'w')]); wall(0, 0, 0, Y, E, [(1.4, 3.0, 'w'), (5.8, 7.2, 'w')]); wall(X, 0, X, Y, E, [(1.2, 2.6, 'w'), (4.45, 5.4, 'c')])
wall(0, 4.9, 4.0, 4.9, I, [(2.95, 3.8, 'd')]); wall(4.0, 4.9, 4.0, Y, I); wall(4.0, 5.9, X, 5.9, I, [(4.3, 5.05, 'd'), (6.4, 7.25, 'd'), (9.4, 10.25, 'd')]); wall(6.1, 5.9, 6.1, Y, I); wall(9.1, 5.9, 9.1, Y, I); wall(8.9, 0, 8.9, 3.9, I); wall(8.9, 3.9, X, 3.9, I, [(9.1, 9.95, 'd')])
# living and dining
box('rug', 1.0, .75, 0, 4.4, 3.35, .015); bring('sofa_03', 2.7, 3.7, 0, 0); bring('modern_coffee_table_02', 2.7, 2.1, .015, 0); bring('mid_century_lounge_chair', .95, 1.9, .015, 70); bring('mid_century_lounge_chair', 4.45, 1.9, .015, -70); bring('ceramic_vase_01', 2.75, 2.1, .39); bring('pachira_aquatica_01', .55, 4.2, 0, 0, .0001)
box('wood', 6.2, 1.0, .72, 7.6, 3.0, .77)
for x in (6.3, 7.5):
    for y in (1.1, 2.9): box('black', x - .03, y - .03, 0, x + .03, y + .03, .72)
for y in (1.4, 2.0, 2.6): bring('dining_chair_02', 5.95, y, 0, 90); bring('dining_chair_02', 7.85, y, 0, -90)
bring('ceramic_vase_02', 6.9, 2.0, .77)
# kitchen along the back of the dining room
for a in ((8.2, .15, 8.82, 3.2),): box('wood', a[0], a[1], .08, a[2], a[3], .86); box('counter', a[0] - .03, a[1], .86, a[2], a[3], .9)
box('black', 8.3, 1.9, .9, 8.75, 2.5, .912); box('chrome', 8.32, .7, .87, 8.72, 1.25, .905); box('black', 8.36, .74, .905, 8.68, 1.21, .908)
def bed(x, y, w, col, rot=0):
    """head against the wall at y, feet towards the camera"""
    L = 2.05; box('wood', x - w / 2 - .08, y - .08, 0, x + w / 2 + .08, y, 1.05); box('wood', x - w / 2 - .04, y - L, .08, x + w / 2 + .04, y - .08, .3); box('sheet', x - w / 2, y - L + .02, .3, x + w / 2, y - .1, .52); box(col, x - w / 2 - .03, y - L - .01, .26, x + w / 2 + .03, y - .85, .57); box('sheet', x - w / 2 - .03, y - .95, .5, x + w / 2 + .03, y - .75, .58)
    for i in range(2 if w > 1.3 else 1): c = x + (i - .5) * w / 2 if w > 1.3 else x; box('sheet', c - .33, y - .58, .5, c + .33, y - .16, .68)
def side(x, y): box('wood', x - .24, y - .42, 0, x + .24, y - .02, .46); bring('ceramic_vase_03', x, y - .2, .46, 0, .7)
bed(2., Y - .14, 1.8, 'green'); side(.75, Y - .14); side(3.25, Y - .14); box('rug', .6, 5.5, 0, 3.0, 6.6, .015)
bed(7.6, Y - .14, 1.6, 'rust'); side(6.45, Y - .14); side(8.72, Y - .14)
bed(10.6, Y - .14, 1.2, 'blue'); side(9.6, Y - .14); box('wood', 11.35, 6.1, 0, 11.86, 7.3, C - .05)
# study / majlis in the front right corner
box('rug', 9.4, .6, .004, 11.5, 3.0, .016); bring('Sofa_01', 11.35, 1.9, .01, -90, .95); bring('modern_coffee_table_01', 10.2, 1.9, .016, 90, .8); box('wood', 9.0, .7, .004, 9.35, 3.1, .5); box('black', 9.08, 1.1, .5, 9.12, 2.7, 1.4)
# bathroom
box('ceramic', 4.12, 7.5, 0, 5.95, 8.24, .55); box('wet', 4.22, 7.6, .5, 5.85, 8.14, .553); box('ceramic', 5.45, 6.45, 0, 6.0, 6.85, .42); box('ceramic', 5.82, 6.4, .4, 6.02, 6.9, .8); box('wood', 4.08, 6.75, .45, 4.55, 7.35, .8); box('ceramic', 4.08, 6.75, .8, 4.55, 7.35, .87)
sky('kloofendal_43d_clear_puresky', 60, .55); light('SUN', (-7, -4, 11), (0, 0, 0), 3.4, (1, .90, .76), .02)
camera((8.3, -5.6, 15.6), (6.05, 3.35, 0), 34)
render(OUT, W, H, SPP, .15, bounces=8)
