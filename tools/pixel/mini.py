# mini.py src.png dst.png MAXDIM : clean downscale of pixel art (box filter + alpha threshold + palette)
import sys, numpy as np
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGBA'); M=int(sys.argv[3])
k=M/max(im.size); W,H=max(1,round(im.width*k)),max(1,round(im.height*k))
a=np.asarray(im).astype(float); pm=a.copy(); pm[:,:,:3]*=pm[:,:,3:4]/255
s=np.asarray(Image.fromarray(pm.astype(np.uint8),'RGBA').resize((W,H),Image.BOX)).astype(float)
al=s[:,:,3]; rgb=np.where(al[:,:,None]>0,s[:,:,:3]*255/np.maximum(al[:,:,None],1),0)
out=np.dstack([np.clip(rgb,0,255),np.where(al>110,255,0)]).astype(np.uint8)
img=Image.fromarray(out,'RGBA'); q=img.convert('RGB').quantize(24,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).convert('RGB')
r=Image.merge('RGBA',(*q.split(),img.split()[3])); d=np.asarray(r).copy(); d[d[:,:,3]==0]=0
Image.fromarray(d,'RGBA').save(sys.argv[2])
