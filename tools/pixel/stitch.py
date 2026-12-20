# stitch.py out.png W H ncol  img1:x:y img2:x:y ...   (native px offsets, raster order)
# Min-error boundary cut (image quilting) in overlaps, then one shared palette.
import sys, numpy as np
from PIL import Image
out,W,H,ncol=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
cv=np.zeros((H,W,3),np.float64); filled=np.zeros((H,W),bool)
def vcut(cost):  # cost h x w -> mask (True = take new) via min vertical path
    h,w=cost.shape; E=cost.copy(); B=np.zeros((h,w),int)
    for y in range(1,h):
        for x in range(w):
            lo,hi=max(0,x-1),min(w,x+2); k=np.argmin(E[y-1,lo:hi])+lo; B[y,x]=k; E[y,x]+=E[y-1,k]
    m=np.zeros((h,w),bool); x=int(np.argmin(E[-1]))
    for y in range(h-1,-1,-1): m[y,x:]=True; x=B[y,x]
    return m
for spec in sys.argv[5:]:
    p,x,y=spec.rsplit(':',2); x=int(x); y=int(y)
    t=np.asarray(Image.open(p).convert('RGB')).astype(np.float64); th,tw=t.shape[:2]
    take=np.ones((th,tw),bool); f=filled[y:y+th,x:x+tw]
    if f.any():
        # left overlap: columns that are filled in the top-middle rows
        ov_l=0
        while ov_l<tw and f[th//2,ov_l]: ov_l+=1
        ov_t=0
        while ov_t<th and f[ov_t,tw//2]: ov_t+=1
        old=cv[y:y+th,x:x+tw]; d=((old-t)**2).sum(2)
        if ov_l: take[:,:ov_l]&=vcut(d[:,:ov_l])
        if ov_t: take[:ov_t,:]&=vcut(d[:ov_t,:].T).T
        take|=~f
    reg=cv[y:y+th,x:x+tw]; reg[take]=t[take]; filled[y:y+th,x:x+tw]=True
img=Image.fromarray(cv.astype(np.uint8))
img=img.quantize(colors=ncol,method=Image.Quantize.FASTOCTREE,kmeans=3,dither=Image.Dither.NONE).convert('RGB')
img.save(out); print('ok',out,img.size)
