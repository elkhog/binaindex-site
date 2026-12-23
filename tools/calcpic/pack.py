from PIL import Image;import glob,os
O='/home/user/binaindex-site/assets/calc/';n=0
for f in glob.glob('/root/r3/set/*.jpg'):
    b=os.path.basename(f)[:-4];o=O+b+'.webp'
    if b=='tmp' or (os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(f)): continue
    Image.open(f).save(o,quality=72,method=6);n+=os.path.getsize(o);
    if b.startswith('house-3-') and b[8:] in 'hashemi paint graffiti stone marble cladding glass'.split(): Image.open(f).crop((392,195,392+34,195+34) if 0 else (382,258,512,388) if 0 else (372,205,452,255)).resize((141,88)).crop((26,0,114,88)).save(O+'mat-'+b[8:]+'.webp',quality=80)
print(n//1024,'KB new',len(glob.glob(O+'*')))
import sys
for f in glob.glob('/root/r3/set3/facade-*.jpg'): # facade calculator
    o=O+os.path.basename(f)[:-4]+'.webp'
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(f): Image.open(f).save(o,quality=74,method=6)
if len(sys.argv)>1:
    for f in glob.glob('/root/r3/set2/*.jpg'):
        b=os.path.basename(f)[:-4];o=O+b+'.webp'
        if b=='tmp' or (os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(f)): continue
        im=Image.open(f);im.save(o,quality=74,method=6)
        if b.startswith('room-') and b!='room-bare': im.resize((156,88)).save(O+'mat-'+b+'.webp',quality=80)
