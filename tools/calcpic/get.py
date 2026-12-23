import json,urllib.request as U,os,sys,concurrent.futures as C
def j(u): return json.load(U.urlopen(U.Request(u,headers={'User-Agent':'Mozilla/5.0'})))
def dl(u,p):
    if os.path.exists(p): return
    os.makedirs(os.path.dirname(p),exist_ok=True)
    open(p,'wb').write(U.urlopen(U.Request(u,headers={'User-Agent':'Mozilla/5.0'})).read())
jobs=[]
def model(n,r='2k'):
    f=j('https://api.polyhaven.com/files/'+n)['blend'];r=r if r in f else list(f)[0];b=f[r]['blend']
    jobs.append((b['url'],f'a/{n}/{n}.blend'));[jobs.append((v['url'],f'a/{n}/{k}')) for k,v in b['include'].items()]
def tex(n,r='2k'):
    f=j('https://api.polyhaven.com/files/'+n)
    for m,o in (('Diffuse','c'),('Rough','r'),('Displacement','h')):
        if m in f: jobs.append((f[m][r]['jpg']['url'],f't/{n}_{o}.jpg'))
def hdr(n,r='4k'):
    jobs.append((j('https://api.polyhaven.com/files/'+n)['hdri'][r]['hdr']['url'],f'h/{n}.hdr'))
def safe(f,*a):
    try: f(*a)
    except Exception as e: print('X',a,e)
with C.ThreadPoolExecutor(8) as x:
    list(x.map(lambda n:safe(model,n),'jacaranda_tree island_tree_02 tree_small_02 shrub_01 shrub_02 shrub_03 shrub_04 grass_medium_01 grass_medium_02 grass_bermuda_01 potted_plant_01 potted_plant_02 pachira_aquatica_01 planter_box_01 covered_car street_lamp_01 exterior_aircon_unit outdoor_table_chair_set_01 modern_ceiling_lamp_01'.split()))
    list(x.map(lambda n:safe(tex,n),'red_brick_plaster_patch_02 beige_wall_001 clay_plaster asphalt_02 clean_asphalt concrete_pavement_02 concrete_pavers brick_pavement_02 large_sandstone_blocks_01 sandstone_blocks_05 travertine marble_01 european_walnut_veneer_04 brushed_concrete concrete_wall_008 grass_ground leafy_grass white_plaster_02 plastered_wall_04 rough_plaster_brick_02 painted_plaster_wall granite_tile'.split()))
    list(x.map(lambda n:safe(hdr,n),['kloofendal_48d_partly_cloudy_puresky','kloofendal_43d_clear_puresky','qwantani_afternoon_puresky','citrus_orchard_road_puresky']))
    r=list(x.map(lambda t:safe(dl,*t),jobs))
