# förstorar en del av en skärmbild: python tools/zoom.py in.png ut.png x0 y0 x1 y1 [gånger]
import sys
from PIL import Image
a = sys.argv
im = Image.open(a[1]).crop(tuple(int(v) for v in a[3:7])); f = int(a[7]) if len(a) > 7 else 2
im.resize((im.width * f, im.height * f), Image.NEAREST).save(a[2])
