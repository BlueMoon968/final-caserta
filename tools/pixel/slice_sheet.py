# slice_sheet.py in.png out.png ROWS COLS CELL TARGET_H [--ncol N] [--k K]
# White/flat background -> alpha (flood from border), find sprites, sort into ROWSxCOLS,
# downsample all with ONE shared factor so the tallest sprite is TARGET_H px, paste bottom-centre in CELLxCELL.
import sys, numpy as np
from PIL import Image
from collections import deque
a=sys.argv; src,dst=a[1],a[2]; R,C,CELL,TH=map(int,a[3:7])
ncol=int(a[a.index('--ncol')+1]) if '--ncol' in a else 24
im=Image.open(src).convert('RGBA'); A=np.asarray(im).astype(np.int32); h,w=A.shape[:2]
bg=A[0,0,:3]
if A[:,:,3].min()<128: fgm=A[:,:,3]>=128
else:
    diff=np.abs(A[:,:,:3]-bg).sum(2); near=diff<60
    vis=np.zeros((h,w),bool); q=deque()
    for x in range(w):
        for y in (0,h-1):
            if near[y,x] and not vis[y,x]: vis[y,x]=1; q.append((y,x))
    for y in range(h):
        for x in (0,w-1):
            if near[y,x] and not vis[y,x]: vis[y,x]=1; q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<h and 0<=nx<w and near[ny,nx] and not vis[ny,nx]: vis[ny,nx]=1; q.append((ny,nx))
    fgm=~vis
# components on a coarse grid (merge nearby blobs)
S=8; gh,gw=(h+S-1)//S,(w+S-1)//S
pad=np.zeros((gh*S,gw*S),bool); pad[:h,:w]=fgm
cg=pad.reshape(gh,S,gw,S).any((1,3))
dg=cg.copy(); dg[1:]|=cg[:-1]; dg[:-1]|=cg[1:]; dg[:,1:]|=cg[:,:-1]; dg[:,:-1]|=cg[:,1:]
lab=np.zeros((gh,gw),int); n=0; boxes=[]
for sy in range(gh):
    for sx in range(gw):
        if dg[sy,sx] and not lab[sy,sx]:
            n+=1; q=deque([(sy,sx)]); lab[sy,sx]=n; ys=[];xs=[];cnt=0
            while q:
                y,x=q.popleft(); ys.append(y); xs.append(x); cnt+=cg[y,x]
                for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
                    ny,nx=y+dy,x+dx
                    if 0<=ny<gh and 0<=nx<gw and dg[ny,nx] and not lab[ny,nx]: lab[ny,nx]=n; q.append((ny,nx))
            if cnt*S*S>2000:
                y0,y1,x0,x1=min(ys)*S,(max(ys)+1)*S,min(xs)*S,(max(xs)+1)*S
                m=fgm[y0:y1,x0:x1]; yy=np.where(m.any(1))[0]; xx=np.where(m.any(0))[0]
                boxes.append((y0+yy[0]-8,x0+xx[0]-8,y0+yy[-1]+9,x0+xx[-1]+9,cnt))
boxes.sort(key=lambda b:-b[4]); boxes=boxes[:R*C]
if len(boxes)<R*C: print('WARN found',len(boxes)); 
boxes.sort(key=lambda b:(b[0]+b[2])/2)
rows=[sorted(boxes[r*C:(r+1)*C],key=lambda b:b[1]) for r in range(R)]
maxh=max(b[2]-b[0] for b in boxes)-16
k=float(a[a.index('--k')+1]) if '--k' in a else maxh/TH
if '--kref' in a:
    ri=int(a[a.index('--kref')+1]); b=[bb for row in rows for bb in row][ri]; k=(b[2]-b[0]-16)/TH
out=Image.new('RGBA',(C*CELL,R*CELL),(0,0,0,0))
for r,row in enumerate(rows):
    for c,(y0,x0,y1,x1,_) in enumerate(row):
        y0+=8;x0+=8;y1-=8;x1-=8
        sub=A[y0:y1,x0:x1].copy(); m=fgm[y0:y1,x0:x1]; sub[~m]=[0,0,0,0]
        tw,th=max(1,round((x1-x0)/k)),max(1,round((y1-y0)/k))
        o=np.zeros((th,tw,4),np.uint8)
        for y in range(th):
            for x in range(tw):
                blk=sub[int((y+.2)*k):max(int((y+.8)*k),int((y+.2)*k)+1), int((x+.2)*k):max(int((x+.8)*k),int((x+.2)*k)+1)].reshape(-1,4)
                if (blk[:,3]>127).mean()<.5: continue
                blk=blk[blk[:,3]>127]; q=blk[:,:3]>>3; key=(q[:,0]<<10)|(q[:,1]<<5)|q[:,2]
                v,cn=np.unique(key,return_counts=True); o[y,x,:3]=blk[key==v[cn.argmax()]][:,:3].mean(0); o[y,x,3]=255
        spr=Image.fromarray(o,'RGBA')
        out.paste(spr,(c*CELL+(CELL-tw)//2, r*CELL+CELL-th-1),spr)
# shared palette
rgb=out.convert('RGB'); al=out.split()[3]
pq=rgb.quantize(colors=ncol,method=Image.Quantize.FASTOCTREE,kmeans=3,dither=Image.Dither.NONE).convert('RGB')
res=Image.merge('RGBA',(*pq.split(),al)); d=np.asarray(res).copy(); d[d[:,:,3]==0]=0
Image.fromarray(d).save(dst); print('ok k=%.2f'%k, dst, out.size)
