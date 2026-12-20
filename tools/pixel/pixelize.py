# pixelize.py in.png out.png W H [colors] [--crop x0,y0,x1,y1] [--alpha]
# Snap an AI "pixel art" image to a true W x H pixel grid: each target pixel takes the
# dominant colour of the central part of its source cell (no blending), then palette-quantize.
import sys, numpy as np
from PIL import Image
a=sys.argv; src,dst,W,H=a[1],a[2],int(a[3]),int(a[4])
ncol=int(a[5]) if len(a)>5 and not a[5].startswith('--') else 48
crop=None; alpha='--alpha' in a
for i,s in enumerate(a):
    if s=='--crop': crop=tuple(int(v) for v in a[i+1].split(','))
im=Image.open(src).convert('RGBA')
if crop: im=im.crop(crop)
A=np.asarray(im).astype(np.int32); sh,sw=A.shape[:2]
out=np.zeros((H,W,4),np.uint8)
for y in range(H):
    y0=(y+.25)*sh/H; y1=(y+.75)*sh/H
    for x in range(W):
        x0=(x+.25)*sw/W; x1=(x+.75)*sw/W
        blk=A[int(y0):max(int(y1),int(y0)+1), int(x0):max(int(x1),int(x0)+1)].reshape(-1,4)
        q=(blk[:,:3]>>3); key=(q[:,0]<<10)|(q[:,1]<<5)|q[:,2]
        vals,cnt=np.unique(key,return_counts=True); m=vals[cnt.argmax()]
        sel=blk[key==m]; px=sel.mean(0)
        if alpha: px[3]=255 if np.median(blk[:,3])>127 else 0
        else: px[3]=255
        out[y,x]=px
img=Image.fromarray(out,'RGBA')
rgb=img.convert("RGB").quantize(colors=ncol,method=Image.Quantize.FASTOCTREE,kmeans=3,dither=Image.Dither.NONE).convert('RGB')
res=Image.merge('RGBA',(*rgb.split(),img.split()[3]))
if alpha:
    d=np.asarray(res).copy(); d[d[:,:,3]==0]=0; res=Image.fromarray(d,'RGBA')
res.save(dst)
print('ok',dst,res.size,len(rgb.getcolors(4096)),'colors')
