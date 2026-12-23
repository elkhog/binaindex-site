"""Pictures of the cards in the calculators pages, 800x480, from the big renders. python cards.py <site>/assets/calc/"""
import sys, os
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); O = sys.argv[1]
def save(im, n):
    w, h = im.size; c = min(w, h * 5 / 3); im.crop((round((w - c) / 2), 0, round((w + c) / 2), h)).resize((800, 480), Image.LANCZOS).save(f'{O}/card-{n}.webp', quality=76, method=6)
for n, f in dict(plan='set4/plan', house='set/house-3-hashemi', finishing='set2/room-high', facade='set3/facade-4-hashemi', rebar='set2/rebar-16-50', cement='set2/cement-100', aluminium='set2/alu-wide-2').items(): save(Image.open(f'{H}/{f}.jpg'), n)
# the plot before and after: the empty land on one side, the house standing on it on the other
a, b = Image.open(f'{H}/set4/empty.jpg'), Image.open(f'{H}/set/house-3-hashemi.jpg'); x = 610; a.paste(b.crop((x, 0, 1280, 720)), (x, 0))
k = Image.new('L', (4 * 60, 4 * 60)); ImageDraw.Draw(k).ellipse((0, 0, 239, 239), fill=255); k = k.resize((60, 60), Image.LANCZOS); d = ImageDraw.Draw(a); d.rectangle((x - 3, 0, x + 3, 720), fill='white'); a.paste('white', (x - 30, 470), k)
d.polygon([(x - 8, 489), (x - 20, 500), (x - 8, 511)], fill='#C2410C'); d.polygon([(x + 8, 489), (x + 20, 500), (x + 8, 511)], fill='#C2410C'); save(a, 'land')
save(Image.open(f'{H}/set2/cost.jpg').crop((160, 48, 1280, 720)), 'cost')
