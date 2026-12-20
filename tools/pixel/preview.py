# preview.py out.png scale img1 img2 ... -> side by side on mid-grey, nearest upscaled
import sys
from PIL import Image
out,k=sys.argv[1],int(sys.argv[2]); ims=[Image.open(p).convert('RGBA') for p in sys.argv[3:]]
W=sum(i.width for i in ims)+4*(len(ims)-1); H=max(i.height for i in ims)
cv=Image.new('RGBA',(W,H),(96,112,96,255)); x=0
for i in ims: cv.alpha_composite(i,(x,0)); x+=i.width+4
cv.resize((W*k,H*k),Image.NEAREST).save(out)
