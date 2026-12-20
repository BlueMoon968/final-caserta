# gridclean.py gen.png out.png W H [ncol] : white bg -> alpha (flood), then sample a known W x H grid
import sys, numpy as np, subprocess
from PIL import Image
from collections import deque
src,dst,W,H=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); ncol=sys.argv[5] if len(sys.argv)>5 else '20'
im=Image.open(src).convert('RGBA'); a=np.asarray(im).copy(); h,w=a.shape[:2]; rgb=a[:,:,:3].astype(int)
white=(rgb.min(2)>228)&((rgb.max(2)-rgb.min(2))<24)
seen=np.zeros((h,w),bool); q=deque([(0,0),(0,w-1),(h-1,0),(h-1,w-1)])
for p in q: seen[p]=1
while q:
    y,x=q.popleft()
    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
        ny,nx=y+dy,x+dx
        if 0<=ny<h and 0<=nx<w and white[ny,nx] and not seen[ny,nx]: seen[ny,nx]=1; q.append((ny,nx))
# white regions enclosed between sprites (gaps) are also background if large: flood from every big white area touching cell gutters
a[seen,3]=0; tmp=dst+'.m.png'; Image.fromarray(a,'RGBA').save(tmp)
subprocess.run([sys.executable,'-I',__file__.replace('gridclean.py','pixelize.py'),tmp,dst,str(W),str(H),ncol,'--alpha'],check=True)
