# prep.py guide.png out.png W H [pad#hex]  -> nearest-upscale guide to fit WxH canvas, centered; prints box
import sys
from PIL import Image
src,dst,W,H=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
pad=sys.argv[5] if len(sys.argv)>5 else '#000000'
im=Image.open(src).convert('RGB'); k=min(W/im.width,H/im.height)
nw,nh=int(im.width*k),int(im.height*k); up=im.resize((nw,nh),Image.NEAREST)
cv=Image.new('RGB',(W,H),pad); x,y=(W-nw)//2,(H-nh)//2; cv.paste(up,(x,y)); cv.save(dst)
print(x,y,nw,nh)
