# sprite.py in.png out.png MAXDIM [ncol] [--flip]  -> crop alpha bbox, pixelize so the longer side = MAXDIM
import sys, subprocess, numpy as np
from PIL import Image
a=sys.argv; src,dst,M=a[1],a[2],int(a[3]); ncol=a[4] if len(a)>4 and not a[4].startswith('--') else '40'
im=Image.open(src).convert('RGBA'); A=np.asarray(im); m=A[:,:,3]>40
ys,xs=np.where(m); box=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
w,h=box[2]-box[0],box[3]-box[1]; k=max(w,h)/M; W,H=max(1,round(w/k)),max(1,round(h/k))
crop=','.join(map(str,box))
subprocess.run([sys.executable,'-I',__file__.replace('sprite.py','pixelize.py'),src,dst,str(W),str(H),ncol,'--crop',crop,'--alpha'],check=True)
if '--flip' in a: Image.open(dst).transpose(Image.FLIP_LEFT_RIGHT).save(dst)
