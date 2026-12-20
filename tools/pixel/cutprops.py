# cutprops.py gen.png boxes.json outdir  -> per-box sprite at native size with alpha
import sys, json, subprocess, numpy as np
from PIL import Image
from collections import deque
src=Image.open(sys.argv[1]).convert('RGBA'); B=json.load(open(sys.argv[2])); od=sys.argv[3]
print(src.size)
def matte(im):
    a=np.asarray(im).copy(); h,w=a.shape[:2]; rgb=a[:,:,:3].astype(int)
    white=(rgb.min(2)>232)&((rgb.max(2)-rgb.min(2))<20)
    seen=np.zeros((h,w),bool); q=deque()
    for x in range(w):
        for y in (0,h-1):
            if white[y,x] and not seen[y,x]: seen[y,x]=1; q.append((y,x))
    for y in range(h):
        for x in (0,w-1):
            if white[y,x] and not seen[y,x]: seen[y,x]=1; q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<h and 0<=nx<w and white[ny,nx] and not seen[ny,nx]: seen[ny,nx]=1; q.append((ny,nx))
    a[seen,3]=0; return Image.fromarray(a,'RGBA')
for n,(x0,y0,x1,y1,w,h) in B.items():
    p=12; im=src.crop((x0-p,y0-p,x1+p,y1+p)); m=matte(im).crop((p,p,p+x1-x0,p+y1-y0)); m.save(f'{od}/_m_{n}.png')
    subprocess.run([sys.executable,'-I','tools/pixelize.py',f'{od}/_m_{n}.png',f'{od}/{n}.png',str(w),str(h),'32','--alpha'],check=True)
