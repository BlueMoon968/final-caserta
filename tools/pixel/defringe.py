# defringe.py files... : drop near-white edge pixels touching transparency (2 passes)
import sys, numpy as np
from PIL import Image
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('RGBA')).copy(); n=0
    for _ in range(2):
        al=a[:,:,3]>0; rgb=a[:,:,:3].astype(int)
        wh=(rgb.min(2)>200)&((rgb.max(2)-rgb.min(2))<22)&al
        t=np.pad(~al,1,constant_values=True)
        nb=t[:-2,1:-1]|t[2:,1:-1]|t[1:-1,:-2]|t[1:-1,2:]
        k=wh&nb; n+=k.sum(); a[k]=0
    Image.fromarray(a,'RGBA').save(f); print(f,n)
